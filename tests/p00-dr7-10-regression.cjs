#!/usr/bin/env node
'use strict';

// Focused, manual browser regression checks for Practice 0.0 Drills 7–10.
// Structure and interaction are checked once; responsive layout is checked at
// each supported width/theme without reopening the page.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};
const VIEWPORTS = [600, 800, 1440];
const THEMES = ['light', 'dark'];

function startServer() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
      const file = path.resolve(ROOT, '.' + (pathname === '/' ? '/practice0.0.html' : pathname));
      if (!file.startsWith(ROOT + path.sep)) {
        res.writeHead(403).end();
        return;
      }
      fs.readFile(file, (error, data) => {
        if (error) {
          res.writeHead(404).end();
          return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' }).end(data);
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

function resolveChromium() {
  const candidates = [process.env.CHROMIUM_PATH, '/usr/bin/chromium', '/usr/bin/google-chrome'];
  return candidates.find(candidate => candidate && fs.existsSync(candidate)) || chromium.executablePath();
}

async function settleLayout(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function run() {
  const startedAt = Date.now();
  const browser = await chromium.launch({
    executablePath: resolveChromium(),
    headless: true,
    args: ['--no-sandbox']
  });
  const { server, url } = await startServer();
  let checks = 0;
  const check = (condition, message) => {
    assert.ok(condition, message);
    checks += 1;
  };

  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      colorScheme: 'light'
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${url}/practice0.0.html`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#drill10 .recording-table tbody tr');
    await settleLayout(page);

    const structure = await page.evaluate(() => {
      const rows = drill => [...document.querySelectorAll(`#drill${drill} .recording-table tbody tr`)];
      const ids = drill => rows(drill).map(row => row.dataset.row);
      const tenseRows = drill => rows(drill)
        .filter(row => row.querySelectorAll('.p00-tense-btn').length > 0)
        .map(row => row.dataset.row);
      const dr10Answer = document.querySelector('[data-row="p00-dr10-1-a"]');
      return {
        ids: { 7: ids(7), 8: ids(8), 9: ids(9), 10: ids(10) },
        tenseRows: { 7: tenseRows(7), 8: tenseRows(8), 9: tenseRows(9), 10: tenseRows(10) },
        dr7Options: [...document.querySelectorAll('#drill7 select.p00-p53-select option')].map(option => option.textContent),
        dr8Options: [...document.querySelectorAll('#drill8 select.p00-p53-select option')].map(option => option.textContent),
        rowAudioCounts: [7, 8, 9, 10].flatMap(drill => rows(drill).map(row => ({
          id: row.dataset.row,
          listen: row.querySelectorAll('.drill-listen-btn').length,
          record: row.querySelectorAll('.drill-record-btn').length
        }))),
        yn: {
          groupCount: dr10Answer.querySelectorAll('.p00-yn-segmented-control').length,
          groupParent: dr10Answer.querySelector('.p00-yn-segmented-control')?.parentElement.className,
          answers: [...dr10Answer.querySelectorAll('.p00-yn-segmented-control .answer-choice')]
            .map(button => button.dataset.answer),
          pressed: [...dr10Answer.querySelectorAll('.p00-yn-segmented-control .answer-choice')]
            .map(button => button.getAttribute('aria-pressed')),
          recorderDisabled: dr10Answer.querySelector('.drill-record-btn')?.disabled
        }
      };
    });

    check(JSON.stringify(structure.ids[7]) === JSON.stringify(['p00-dr7-1']), 'Dr7 has its approved row only');
    check(JSON.stringify(structure.ids[8]) === JSON.stringify(['p00-dr8-1']), 'Dr8 has its approved row only');
    check(JSON.stringify(structure.ids[9]) === JSON.stringify(['p00-dr9-2-q', 'p00-dr9-2-1', 'p00-dr9-2-2']),
      'Dr9 is one Q plus two independent answer rows');
    check(JSON.stringify(structure.ids[10]) === JSON.stringify(['p00-dr10-1-q', 'p00-dr10-1-a']), 'Dr10 is one Q/A pair');
    check(!structure.ids[9].some(id => id.includes('dr9-1')), 'removed Dr9-1 does not return');
    check(structure.dr7Options.slice(1).some(text => text.includes('あつい⊖')) &&
      structure.dr7Options.slice(1).some(text => text.includes('あたたかい⊖')) &&
      structure.dr7Options.slice(1).every(text => !text.includes(' ⊖')),
    'Dr7 options retain the negative marker without an extra space');
    check(JSON.stringify(structure.dr8Options.slice(1)) === JSON.stringify(['すごく', 'とても', 'まぁまぁ', 'ちょっと', 'あまり', 'ぜんぜん']),
      'Dr8 intensity options and order are preserved');
    for (const drill of [7, 8]) {
      check(JSON.stringify(structure.tenseRows[drill]) === JSON.stringify([`p00-dr${drill}-1`]), `Dr${drill} has tense controls on its only row`);
    }
    check(JSON.stringify(structure.tenseRows[9]) === JSON.stringify(['p00-dr9-2-q']), 'Dr9 has tense controls on Q only');
    check(JSON.stringify(structure.tenseRows[10]) === JSON.stringify(['p00-dr10-1-q']), 'Dr10 has tense controls on Q only');
    check(structure.rowAudioCounts.every(item => item.listen === 1 && item.record === 1),
      'every Dr7–Dr10 row keeps one speaker and one mic');
    check(structure.yn.groupCount === 1 && structure.yn.groupParent?.includes('p00-dr10-yn-group') &&
      JSON.stringify(structure.yn.answers) === JSON.stringify(['yes', 'no']) &&
      JSON.stringify(structure.yn.pressed) === JSON.stringify(['false', 'false']) && structure.yn.recorderDisabled,
    'Dr10 answer row has one locked, initially unselected Yes/No group');

    const tense = page.locator('#drill7 .p00-tense-btn[data-tense="past"]');
    await tense.click();
    check(await tense.getAttribute('aria-pressed') === 'true' &&
      await page.locator('#drill7 .p00-tense-btn[data-tense="present"]').getAttribute('aria-pressed') === 'false',
    'Dr7 Present/Past control changes selection');
    const yes = page.locator('#drill10 [data-row="p00-dr10-1-a"] .answer-choice[data-answer="yes"]');
    await yes.click();
    check(await yes.getAttribute('aria-pressed') === 'true' &&
      await page.locator('#drill10 [data-row="p00-dr10-1-a"] .drill-record-btn').isEnabled(),
    'Dr10 Y/N selection unlocks its answer recorder');

    for (const colorScheme of THEMES) {
      await page.emulateMedia({ colorScheme });
      for (const width of VIEWPORTS) {
        await page.setViewportSize({ width, height: 1000 });
        await settleLayout(page);
        const layouts = await page.evaluate(() => [7, 8, 9, 10].map(drill => {
          const rows = [...document.querySelectorAll(`#drill${drill} .recording-table tbody tr`)];
          const cueRects = rows.map(row => row.querySelector('.drill-cue-cell').getBoundingClientRect());
          const actionRects = rows.map(row => row.querySelector('.recording-actions').getBoundingClientRect());
          return {
            drill,
            cueLefts: cueRects.map(rect => rect.left),
            cueRights: cueRects.map(rect => rect.right),
            cueTops: cueRects.map(rect => rect.top),
            cueBottoms: cueRects.map(rect => rect.bottom),
            actions: actionRects.map(rect => ({ left: rect.left, top: rect.top, bottom: rect.bottom })),
            overflow: document.documentElement.scrollWidth > window.innerWidth
          };
        }));

        for (const item of layouts) {
          const sharedCue = Math.max(...item.cueRights) - Math.min(...item.cueRights) <= 1;
          check(sharedCue, `Dr${item.drill} rows use one shared cue track (${width}/${colorScheme})`);
          const maxCueRight = Math.max(...item.cueRights);
          for (let index = 0; index < item.actions.length; index += 1) {
            const cueTop = item.cueTops[index];
            const cueBottom = item.cueBottoms[index];
            const action = item.actions[index];
            const sameLine = action.top < cueBottom - 1 && action.bottom > cueTop + 1;
            if (sameLine) {
              check(Math.abs(action.left - maxCueRight - 8) <= 1.5,
                `Dr${item.drill} controls follow the longest cue by the specified gap (${width}/${colorScheme}, row ${index + 1})`);
            } else {
              check(action.top >= cueBottom - 1 || cueTop >= action.bottom - 1,
                `Dr${item.drill} wrapped cue and controls do not overlap (${width}/${colorScheme}, row ${index + 1})`);
            }
          }
          check(!item.overflow, `Dr${item.drill} has no horizontal overflow (${width}/${colorScheme})`);
        }
      }
    }

    check(errors.length === 0, `no JavaScript page errors: ${errors.join('; ')}`);
    console.log(`PASS p00-dr7-10-regression: ${checks} checks (${((Date.now() - startedAt) / 1000).toFixed(1)}s)`);
    await page.close();
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch(error => {
  console.error('FAIL p00-dr7-10-regression:', error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
