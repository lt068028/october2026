#!/usr/bin/env node
'use strict';

// Focused browser regression checks for Practice 0.0 Drills 7–10.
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

async function run() {
  const executablePath = resolveChromium();
  const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
  const { server, url } = await startServer();
  let checks = 0;
  const check = (condition, message) => {
    assert.ok(condition, message);
    checks += 1;
  };

  try {
    for (const colorScheme of ['light', 'dark']) {
      for (const width of [600, 800, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 1000 }, colorScheme });
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(`${url}/practice0.0.html`, { waitUntil: 'domcontentloaded' });
        await page.waitForSelector('#drill10 .recording-table tbody tr');

        const structure = await page.evaluate(() => {
          const ids = drill => [...document.querySelectorAll(`#drill${drill} .recording-table tbody tr`)]
            .map(row => row.dataset.row);
          const tenseRows = drill => [...document.querySelectorAll(`#drill${drill} .recording-table tbody tr`)]
            .filter(row => row.querySelectorAll('.p00-tense-btn').length > 0)
            .map(row => row.dataset.row);
          const layout = drill => {
            const rows = [...document.querySelectorAll(`#drill${drill} .recording-table tbody tr`)];
            const cueRects = rows.map(row => row.querySelector('.drill-cue-cell').getBoundingClientRect());
            const actions = rows.map(row => row.querySelector('.recording-actions').getBoundingClientRect());
            const cueRight = Math.max(...cueRects.map(rect => rect.right));
            return {
              cueLefts: cueRects.map(rect => rect.left),
              cueRights: cueRects.map(rect => rect.right),
              cueBottoms: cueRects.map(rect => rect.bottom),
              cueTops: cueRects.map(rect => rect.top),
              actionLefts: actions.map(rect => rect.left),
              actionTops: actions.map(rect => rect.top),
              actionBottoms: actions.map(rect => rect.bottom),
              maxCueRight: cueRight
            };
          };
          const row = id => document.querySelector(`[data-row="${id}"]`);
          const dr10Answer = row('p00-dr10-1-a');
          return {
            ids: { 7: ids(7), 8: ids(8), 9: ids(9), 10: ids(10) },
            tenseRows: { 7: tenseRows(7), 8: tenseRows(8), 9: tenseRows(9), 10: tenseRows(10) },
            dr7Options: [...document.querySelectorAll('#drill7 select.p00-p53-select option')].map(option => option.textContent),
            dr8Options: [...document.querySelectorAll('#drill8 select.p00-p53-select option')].map(option => option.textContent),
            rowAudioCounts: [7, 8, 9, 10].flatMap(drill =>
              [...document.querySelectorAll(`#drill${drill} .recording-table tbody tr`)].map(item => ({
                id: item.dataset.row,
                listen: item.querySelectorAll('.drill-listen-btn').length,
                record: item.querySelectorAll('.drill-record-btn').length
              }))
            ),
            yn: {
              groupCount: dr10Answer.querySelectorAll('.p00-yn-segmented-control').length,
              groupParent: dr10Answer.querySelector('.p00-yn-segmented-control')?.parentElement.className,
              answers: [...dr10Answer.querySelectorAll('.p00-yn-segmented-control .answer-choice')]
                .map(button => button.dataset.answer),
              pressed: [...dr10Answer.querySelectorAll('.p00-yn-segmented-control .answer-choice')]
                .map(button => button.getAttribute('aria-pressed')),
              recorderDisabled: dr10Answer.querySelector('.drill-record-btn')?.disabled
            },
            layout: [7, 8, 9, 10].map(drill => ({ drill, ...layout(drill) })),
            overflow: document.documentElement.scrollWidth > window.innerWidth
          };
        });

        check(JSON.stringify(structure.ids[7]) === JSON.stringify(['p00-dr7-1']), `Dr7 has its approved row only (${width}/${colorScheme})`);
        check(JSON.stringify(structure.ids[8]) === JSON.stringify(['p00-dr8-1']), `Dr8 has its approved row only (${width}/${colorScheme})`);
        check(JSON.stringify(structure.ids[9]) === JSON.stringify(['p00-dr9-2-q', 'p00-dr9-2-1', 'p00-dr9-2-2']), `Dr9 is one Q plus two independent answer rows (${width}/${colorScheme})`);
        check(JSON.stringify(structure.ids[10]) === JSON.stringify(['p00-dr10-1-q', 'p00-dr10-1-a']), `Dr10 is one Q/A pair (${width}/${colorScheme})`);
        check(!structure.ids[9].some(id => id.includes('dr9-1')), `removed Dr9-1 does not return (${width}/${colorScheme})`);

        check(structure.dr7Options.slice(1).some(text => text.includes('あつい⊖')) &&
          structure.dr7Options.slice(1).some(text => text.includes('あたたかい⊖')) &&
          structure.dr7Options.slice(1).every(text => !text.includes(' ⊖')),
        `Dr7 options retain the negative marker without an extra space (${width}/${colorScheme})`);
        check(JSON.stringify(structure.dr8Options.slice(1)) === JSON.stringify(['すごく', 'とても', 'まぁまぁ', 'ちょっと', 'あまり', 'ぜんぜん']),
          `Dr8 intensity options and order are preserved (${width}/${colorScheme})`);

        check(JSON.stringify(structure.tenseRows[7]) === JSON.stringify(['p00-dr7-1']), `Dr7 has tense controls on its only row (${width}/${colorScheme})`);
        check(JSON.stringify(structure.tenseRows[8]) === JSON.stringify(['p00-dr8-1']), `Dr8 has tense controls on its only row (${width}/${colorScheme})`);
        check(JSON.stringify(structure.tenseRows[9]) === JSON.stringify(['p00-dr9-2-q']), `Dr9 has tense controls on Q only (${width}/${colorScheme})`);
        check(JSON.stringify(structure.tenseRows[10]) === JSON.stringify(['p00-dr10-1-q']), `Dr10 has tense controls on Q only (${width}/${colorScheme})`);
        check(structure.rowAudioCounts.every(item => item.listen === 1 && item.record === 1), `every Dr7–Dr10 row keeps one speaker and one mic (${width}/${colorScheme})`);
        check(structure.yn.groupCount === 1 && structure.yn.groupParent.includes('p00-dr10-yn-group') &&
          JSON.stringify(structure.yn.answers) === JSON.stringify(['yes', 'no']) &&
          JSON.stringify(structure.yn.pressed) === JSON.stringify(['false', 'false']) && structure.yn.recorderDisabled,
        `Dr10 answer row has one locked, initially unselected Yes/No group (${width}/${colorScheme})`);

        for (const item of structure.layout) {
          const sharedCue = Math.max(...item.cueRights) - Math.min(...item.cueRights) <= 1;
          check(sharedCue, `Dr${item.drill} rows use one shared cue track (${width}/${colorScheme})`);
          for (let index = 0; index < item.actionLefts.length; index += 1) {
            const cueTop = item.cueTops[index];
            const cueBottom = item.cueBottoms[index];
            const actionTop = item.actionTops[index];
            const actionBottom = item.actionBottoms[index];
            const sameLine = actionTop < cueBottom - 1 && actionBottom > cueTop + 1;
            if (sameLine) {
              check(Math.abs(item.actionLefts[index] - item.maxCueRight - 8) <= 1.5,
                `Dr${item.drill} action slot follows the longest cue track by the specified gap (${width}/${colorScheme}, row ${index + 1})`);
            } else {
              check(actionTop >= cueBottom - 1 || cueTop >= actionBottom - 1,
                `Dr${item.drill} wrapped cue and audio controls do not overlap (${width}/${colorScheme}, row ${index + 1})`);
            }
          }
        }
        check(!structure.overflow, `no horizontal overflow (${width}/${colorScheme})`);

        const tense = page.locator('#drill7 .p00-tense-btn[data-tense="past"]');
        await tense.click();
        check(await tense.getAttribute('aria-pressed') === 'true' &&
          await page.locator('#drill7 .p00-tense-btn[data-tense="present"]').getAttribute('aria-pressed') === 'false',
        `Dr7 Present/Past control changes selection (${width}/${colorScheme})`);

        const yes = page.locator('#drill10 [data-row="p00-dr10-1-a"] .answer-choice[data-answer="yes"]');
        await yes.click();
        check(await yes.getAttribute('aria-pressed') === 'true' &&
          await page.locator('#drill10 [data-row="p00-dr10-1-a"] .drill-record-btn').isEnabled(),
        `Dr10 Y/N selection unlocks its answer recorder (${width}/${colorScheme})`);
        check(errors.length === 0, `no JavaScript page errors (${width}/${colorScheme}): ${errors.join('; ')}`);
        await page.close();
      }
    }
    console.log(`PASS p00-dr7-10-regression: ${checks} checks`);
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch(error => {
  console.error('FAIL p00-dr7-10-regression:', error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
