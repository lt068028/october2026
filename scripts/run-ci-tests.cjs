#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const TESTS_DIR = path.join(ROOT, 'tests');
const CONFIG_PATH = path.join(TESTS_DIR, 'ci-groups.json');

function usage() {
  console.log([
    'Usage:',
    '  node scripts/run-ci-tests.cjs --check',
    '  node scripts/run-ci-tests.cjs --list',
    '  node scripts/run-ci-tests.cjs --smoke',
    '  node scripts/run-ci-tests.cjs --matrix [--group <group-id>]',
    '  node scripts/run-ci-tests.cjs --group <group-id>',
    '  node scripts/run-ci-tests.cjs --all',
    '',
    'Options:',
    '  --check       Validate the CI manifest against all tests/*.cjs files.',
    '  --list        List smoke and legacy CI groups with their assigned test files.',
    '  --smoke       Run the minimum Push CI smoke tests.',
    '  --matrix      Print the GitHub Actions legacy matrix JSON (optionally filtered by --group ID).',
    '  --group ID    Run every test assigned to one legacy CI group.',
    '  --all         Run every test in all legacy CI groups, sequentially.'
  ].join('\n'));
}

function assertSafeTestPath(file) {
  if (typeof file !== 'string' || !file.startsWith('tests/') || !file.endsWith('.cjs')) {
    throw new Error('Invalid test path in manifest: ' + String(file));
  }
  if (file.includes('\\') || file.split('/').some(part => part === '..' || part === '.')) {
    throw new Error('Non-canonical test path in manifest: ' + file);
  }
  const absolute = path.resolve(ROOT, file);
  if (!absolute.startsWith(TESTS_DIR + path.sep)) {
    throw new Error('Test path escapes tests directory: ' + file);
  }
  if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
    throw new Error('Test file does not exist: ' + file);
  }
}

function loadAndValidateManifest() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error('Missing CI test manifest: tests/ci-groups.json');
  }

  let config;
  try {
    config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (error) {
    throw new Error('Unable to parse tests/ci-groups.json: ' + error.message);
  }

  if (!config || config.schemaVersion !== 1 || !Array.isArray(config.groups) || !Array.isArray(config.excluded) ||
      (config.smoke !== undefined && !Array.isArray(config.smoke)) ||
      (config.unit !== undefined && !Array.isArray(config.unit))) {
    throw new Error('Unsupported or invalid CI test manifest structure.');
  }

  const smoke = [];
  for (const file of (config.smoke || [])) {
    assertSafeTestPath(file);
    smoke.push(file);
  }

  const unit = [];
  for (const file of (config.unit || [])) {
    assertSafeTestPath(file);
    unit.push(file);
  }

  const groupIds = new Set();
  const registered = [];
  for (const group of config.groups) {
    if (!group || typeof group.id !== 'string' || !group.id.trim() ||
        typeof group.name !== 'string' || !group.name.trim() ||
        !Array.isArray(group.tests) || group.tests.length === 0) {
      throw new Error('Invalid group definition in tests/ci-groups.json.');
    }
    if (groupIds.has(group.id)) {
      throw new Error('Duplicate CI group id: ' + group.id);
    }
    groupIds.add(group.id);
    for (const file of group.tests) {
      assertSafeTestPath(file);
      registered.push(file);
    }
  }

  const excluded = [];
  for (const file of config.excluded) {
    assertSafeTestPath(file);
    excluded.push(file);
  }

  const allDeclared = smoke.concat(unit, registered, excluded);
  const declaredSet = new Set(allDeclared);
  if (declaredSet.size !== allDeclared.length) {
    throw new Error('A test file is assigned more than once across smoke, unit, groups, or excluded.');
  }

  const actual = fs.readdirSync(TESTS_DIR, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.cjs'))
    .map(entry => 'tests/' + entry.name)
    .sort();
  const expected = allDeclared.slice().sort();
  const missingFromManifest = actual.filter(file => !declaredSet.has(file));
  const missingFromDisk = expected.filter(file => !actual.includes(file));

  if (missingFromManifest.length || missingFromDisk.length) {
    const details = [];
    if (missingFromManifest.length) details.push('Unclassified test files: ' + missingFromManifest.join(', '));
    if (missingFromDisk.length) details.push('Manifest files missing from disk: ' + missingFromDisk.join(', '));
    throw new Error(details.join('\n'));
  }

  return {
    config,
    smokeCount: smoke.length,
    unitCount: unit.length,
    registeredCount: registered.length,
    excludedCount: excluded.length,
    totalCount: actual.length
  };
}

function printList(config) {
  const smoke = config.smoke || [];
  const unit = config.unit || [];
  console.log('Smoke (Push CI minimum) (' + smoke.length + ' tests)');
  for (const file of smoke) console.log('  ' + file);
  console.log('Unit (Push CI browserless) (' + unit.length + ' tests)');
  for (const file of unit) console.log('  ' + file);
  for (const group of config.groups) {
    console.log('Legacy Group ' + group.id + ': ' + group.name + ' (' + group.tests.length + ' tests)');
    for (const file of group.tests) console.log('  ' + file);
  }
  console.log('Smoke tests (Push CI): ' + smoke.length);
  console.log('Unit tests (Push CI): ' + unit.length);
  console.log('Legacy group tests (manual/acceptance): ' + config.groups.reduce((sum, group) => sum + group.tests.length, 0));
  console.log('CI excluded: ' + config.excluded.length);
}

function resolveChromiumPath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;

  const systemChromiumPath = '/usr/bin/chromium';
  if (fs.existsSync(systemChromiumPath)) return systemChromiumPath;

  try {
    return require('playwright').chromium.executablePath();
  } catch (error) {
    throw new Error('Unable to resolve Chromium executable: ' + error.message);
  }
}

function appendStepSummary(group, results, durationMs) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;

  const passed = results.filter(result => result.status === 'PASS').length;
  const failed = results.length - passed;
  const lines = [
    '### Group ' + group.id + ': ' + group.name,
    '',
    '| # | Test File | Result | Duration |',
    '|---:|---|:---:|---:|'
  ];

  results.forEach((result, index) => {
    const icon = result.status === 'PASS' ? ':white_check_mark:' : ':x:';
    lines.push('| ' + (index + 1) + ' | `' + result.file + '` | ' + icon + ' ' + result.status + ' | ' + result.durationSeconds + 's |');
  });

  lines.push(
    '',
    '**Group ' + group.id + ' Summary**: Total: ' + results.length +
      ' | Passed: ' + passed + ' | Failed: ' + failed +
      ' | Duration: ' + (durationMs / 1000).toFixed(1) + 's',
    ''
  );

  try {
    fs.appendFileSync(summaryPath, lines.join('\n') + '\n', 'utf8');
  } catch (error) {
    console.error('Warning: unable to write GitHub Step Summary: ' + error.message);
  }
}

function runOneTest(file, childEnv) {
  return new Promise(resolve => {
    const started = Date.now();
    const absolute = path.resolve(ROOT, file);
    let child;
    let spawnError = null;

    try {
      child = spawn(process.execPath, [absolute], {
        cwd: ROOT,
        env: childEnv,
        stdio: 'inherit'
      });
    } catch (error) {
      resolve({
        file,
        status: 'FAIL',
        exitCode: null,
        signal: null,
        error: error.message,
        durationSeconds: ((Date.now() - started) / 1000).toFixed(1)
      });
      return;
    }

    child.on('error', error => {
      spawnError = error;
    });

    child.on('close', (code, signal) => {
      const passed = code === 0 && !spawnError;
      resolve({
        file,
        status: passed ? 'PASS' : 'FAIL',
        exitCode: code,
        signal: signal || null,
        error: spawnError ? spawnError.message : null,
        durationSeconds: ((Date.now() - started) / 1000).toFixed(1)
      });
    });
  });
}

async function runGroup(group) {
  console.log('');
  console.log('============================================================');
  console.log('Group ' + group.id + ': ' + group.name);
  console.log('Scheduled tests: ' + group.tests.length);
  console.log('============================================================');

  const started = Date.now();
  const childEnv = {
    ...process.env,
    CHROMIUM_PATH: resolveChromiumPath()
  };

  const results = [];
  for (let index = 0; index < group.tests.length; index += 1) {
    const file = group.tests[index];
    console.log('');
    console.log('------------------------------------------------------------');
    console.log('Running [' + (index + 1) + '/' + group.tests.length + ']: ' + file);
    console.log('------------------------------------------------------------');
    const result = await runOneTest(file, childEnv);
    results.push(result);

    const details = result.status === 'PASS'
      ? ''
      : ' (exit=' + String(result.exitCode) + (result.signal ? ', signal=' + result.signal : '') +
        (result.error ? ', error=' + result.error : '') + ')';
    console.log('>>> [' + result.status + ']: ' + file + ' (' + result.durationSeconds + 's)' + details);
  }

  const durationMs = Date.now() - started;
  const passed = results.filter(result => result.status === 'PASS').length;
  const failed = results.length - passed;

  console.log('');
  console.log('============================================================');
  console.log('Group ' + group.id + ' Summary: ' + group.name);
  console.log('Scheduled: ' + group.tests.length);
  console.log('Executed:  ' + results.length);
  console.log('Passed:    ' + passed);
  console.log('Failed:    ' + failed);
  console.log('Duration:  ' + (durationMs / 1000).toFixed(1) + 's');
  if (failed) {
    console.log('Failed test files:');
    for (const result of results.filter(item => item.status === 'FAIL')) {
      console.log('  - ' + result.file);
    }
  }
  console.log('============================================================');

  appendStepSummary(group, results, durationMs);
  return { group, results, durationMs, passed, failed };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    usage();
    return;
  }

  const { config, smokeCount, unitCount, registeredCount, excludedCount, totalCount } = loadAndValidateManifest();

  if (args.length === 1 && args[0] === '--check') {
    console.log('CI test manifest is valid.');
    console.log('Smoke tests (Push CI): ' + smokeCount);
    console.log('Unit tests (Push CI): ' + unitCount);
    console.log('Legacy groups: ' + config.groups.length);
    console.log('Legacy group tests: ' + registeredCount);
    console.log('CI-excluded tests: ' + excludedCount);
    console.log('Total tests/*.cjs files: ' + totalCount);
    return;
  }

  if (args.length === 1 && args[0] === '--list') {
    printList(config);
    return;
  }

  if (args[0] === '--matrix') {
    let matrixGroups = config.groups;
    if (args.length === 3 && args[1] === '--group') {
      const target = config.groups.find(item => item.id === args[2]);
      if (!target) throw new Error('Unknown group id: ' + args[2]);
      matrixGroups = [target];
    } else if (args.length !== 1) {
      usage();
      throw new Error('Invalid --matrix command arguments.');
    }
    const matrix = {
      include: matrixGroups.map(group => ({ group: group.id, name: group.name }))
    };
    process.stdout.write(JSON.stringify(matrix));
    return;
  }

  let selectedGroups;
  if (args.length === 1 && args[0] === '--smoke') {
    const smokeTests = config.smoke || [];
    if (!smokeTests.length) throw new Error('No smoke tests defined in tests/ci-groups.json.');
    selectedGroups = [{ id: 'smoke', name: 'Minimum Smoke (P0.0 & D0.0)', tests: smokeTests }];
  } else if (args.length === 1 && args[0] === '--all') {
    selectedGroups = config.groups;
  } else if (args.length === 2 && args[0] === '--group') {
    const group = config.groups.find(item => item.id === args[1]);
    if (!group) throw new Error('Unknown group id: ' + args[1]);
    selectedGroups = [group];
  } else {
    usage();
    throw new Error('Invalid command arguments.');
  }

  const overallStarted = Date.now();
  const groupResults = [];
  for (const group of selectedGroups) {
    groupResults.push(await runGroup(group));
  }

  const totalTests = groupResults.reduce((sum, item) => sum + item.results.length, 0);
  const passed = groupResults.reduce((sum, item) => sum + item.passed, 0);
  const failed = groupResults.reduce((sum, item) => sum + item.failed, 0);

  console.log('');
  console.log('================ CI TEST SUMMARY ================');
  console.log('Groups executed: ' + groupResults.length);
  console.log('Tests executed:  ' + totalTests);
  console.log('Passed:          ' + passed);
  console.log('Failed:          ' + failed);
  console.log('Duration:        ' + ((Date.now() - overallStarted) / 1000).toFixed(1) + 's');
  console.log('==================================================');

  if (failed > 0) process.exitCode = 1;
}

main().catch(error => {
  console.error('[run-ci-tests] ' + error.message);
  process.exitCode = 2;
});
