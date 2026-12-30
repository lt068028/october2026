const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const expected = {
  '0.0': 2, '1.2': 5, '5.1': 12, '5.2': 13, '7.1': 5, '7.2': 5,
  '7.3': 5, '8.1': 4, '8.2': 5, '8.3': 0, '9.6': 0
};
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  let checks = 0;
  try {
    for (const [pageName, expectedGroups] of Object.entries(expected)) {
      for (const theme of ['light', 'dark']) {
        for (const width of [600, 800, 1440]) {
          const page = await browser.newPage({ viewport: { width, height: 1100 }, colorScheme: theme });
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          await page.goto(`http://127.0.0.1:${server.address().port}/practice${pageName}.html`, { waitUntil: 'networkidle' });
          if (expectedGroups > 0) {
            await page.waitForSelector('.yn-segmented-control');
          } else {
            await page.waitForSelector('#drill1Container .recording-table, #drill1Container .drill-row');
          }
          await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
          const result = await page.evaluate(() => {
            const groups = [...document.querySelectorAll('.yn-segmented-control')];
            const rect = e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
            return {
              groups: groups.map(group => {
                const buttons = [...group.querySelectorAll(':scope > .answer-choice')];
                const row = group.closest('tr');
                const audio = row?.querySelector('.drill-listen-btn');
                const gr = rect(group), ar = audio ? rect(audio) : null;
                const gcs = getComputedStyle(group);
                return {
                  answers: buttons.map(button => button.dataset.answer),
                  pressed: buttons.map(button => button.getAttribute('aria-pressed')),
                  labels: buttons.map(button => button.getAttribute('aria-label')),
                  role: group.getAttribute('role'), label: group.getAttribute('aria-label'),
                  box: gr, audio: ar,
                  buttonBoxes: buttons.map(rect),
                  centerDelta: ar ? Math.abs((gr.y + gr.h / 2) - (ar.y + ar.h / 2)) : null,
                  cue: !!group.closest('.drill-cue-cell, .prompt-label'),
                  width: gcs.width,
                  height: gcs.height,
                  flexWrap: gcs.flexWrap,
                  gap: gcs.gap
                };
              }),
              looseButtons: [...document.querySelectorAll('.answer-choice')].filter(button => !button.closest('.yn-segmented-control')).length,
              overflow: document.documentElement.scrollWidth > innerWidth
            };
          });
          assert.equal(result.groups.length, expectedGroups, `${pageName} ${theme} ${width}: active group count`); checks++;
          assert.equal(result.looseButtons, 0, `${pageName} ${theme} ${width}: no loose Y/N buttons`); checks++;
          for (const [index, group] of result.groups.entries()) {
            assert.deepEqual(group.answers, ['yes', 'no'], `${pageName} group ${index}: Yes then No`); checks++;
            assert.deepEqual(group.pressed, ['false', 'false'], `${pageName} group ${index}: initially unselected`); checks++;
            assert.equal(group.role, 'group', `${pageName} group ${index}: role`); checks++;
            assert.equal(group.label, 'Yes or no response', `${pageName} group ${index}: accessible label`); checks++;
            assert(group.labels.every(Boolean), `${pageName} group ${index}: button accessible names`); checks++;
            assert.equal(group.width, '96px', `${pageName} group ${index}: width`); checks++;
            assert.equal(group.height, '34px', `${pageName} group ${index}: height`); checks++;
            assert.equal(group.flexWrap, 'nowrap', `${pageName} group ${index}: flex-wrap nowrap`); checks++;
            assert.equal(group.gap, '0px', `${pageName} group ${index}: gap 0px`); checks++;
            assert.equal(group.buttonBoxes.length, 2, `${pageName} group ${index}: 2 button boxes`); checks++;
            const [yesBox, noBox] = group.buttonBoxes;
            for (const [btnLabel, btnBox] of [['yes', yesBox], ['no', noBox]]) {
              assert(btnBox.w >= 46 && btnBox.w <= 48, `${pageName} group ${index} ${btnLabel}: button width ~47px (${btnBox.w})`); checks++;
              assert(btnBox.h >= 31 && btnBox.h <= 33, `${pageName} group ${index} ${btnLabel}: button height ~32px (${btnBox.h})`); checks++;
              assert(btnBox.x >= group.box.x - 0.5 && btnBox.x + btnBox.w <= group.box.x + group.box.w + 0.5, `${pageName} group ${index} ${btnLabel}: horizontally inside outer box`); checks++;
              assert(btnBox.y >= group.box.y - 0.5 && btnBox.y + btnBox.h <= group.box.y + group.box.h + 0.5, `${pageName} group ${index} ${btnLabel}: vertically inside outer box`); checks++;
            }
            assert(Math.abs(yesBox.y - noBox.y) <= 1, `${pageName} group ${index}: Yes and No on same row (${yesBox.y} vs ${noBox.y})`); checks++;
            assert(noBox.x >= yesBox.x + yesBox.w - 1, `${pageName} group ${index}: No sits to the right of Yes (${yesBox.x}+${yesBox.w} vs ${noBox.x})`); checks++;
            if (pageName !== '0.0' && pageName !== '8.3' && pageName !== '9.6') {
              assert(group.cue, `${pageName} group ${index}: in response cue`); checks++;
              if (width >= 800) assert(group.centerDelta <= 1, `${pageName} group ${index}: vertical center within 1px`), checks++;
            }
            if (pageName === '0.0' && width >= 800) assert(group.centerDelta <= 1, `P0.0 group ${index}: vertical center within 1px`), checks++;
          }
          assert.equal(result.overflow, false, `${pageName} ${theme} ${width}: no horizontal overflow`); checks++;
          assert.deepEqual(errors, [], `${pageName} ${theme} ${width}: no JS errors`); checks++;

          if (result.groups.length) {
            const first = page.locator('.yn-segmented-control').first();
            const yesBtn = first.locator('[data-answer="yes"]');
            const noBtn = first.locator('[data-answer="no"]');
            const expectedDividerColor = theme === 'light' ? 'rgb(148, 163, 184)' : 'rgb(100, 116, 139)';
            const readStyle = loc => loc.evaluate(b => {
              const cs = getComputedStyle(b);
              return {
                bg: cs.backgroundColor,
                outlineWidth: cs.outlineWidth,
                outlineStyle: cs.outlineStyle,
                outlineOffset: cs.outlineOffset,
                borderLeftWidth: cs.borderLeftWidth,
                borderLeftColor: cs.borderLeftColor
              };
            });

            await yesBtn.click();
            await page.mouse.move(0, 0);
            await page.evaluate(() => document.activeElement?.blur?.());
            assert.equal(await yesBtn.getAttribute('aria-pressed'), 'true', `${pageName}: selecting Yes`); checks++;
            assert.equal(await noBtn.getAttribute('aria-pressed'), 'false', `${pageName}: selecting Yes keeps No false`); checks++;
            const yesSelected = await readStyle(yesBtn);
            assert(yesSelected.outlineStyle === 'none' || yesSelected.outlineWidth === '0px', `${pageName} ${theme} ${width}: selected Yes has no outer outline`); checks++;
            await yesBtn.hover();
            const yesHovered = await readStyle(yesBtn);
            assert.equal(yesHovered.bg, yesSelected.bg, `${pageName} ${theme} ${width}: selected Yes keeps background on hover`); checks++;

            await noBtn.click();
            await page.mouse.move(0, 0);
            await page.evaluate(() => document.activeElement?.blur?.());
            assert.equal(await yesBtn.getAttribute('aria-pressed'), 'false', `${pageName}: switching to No clears Yes`); checks++;
            assert.equal(await noBtn.getAttribute('aria-pressed'), 'true', `${pageName}: selecting No`); checks++;
            const noSelected = await readStyle(noBtn);
            assert(noSelected.outlineStyle === 'none' || noSelected.outlineWidth === '0px', `${pageName} ${theme} ${width}: selected No has no outer outline`); checks++;
            assert.equal(noSelected.borderLeftWidth, '1px', `${pageName} ${theme} ${width}: center divider width remains 1px`); checks++;
            assert.equal(noSelected.borderLeftColor, expectedDividerColor, `${pageName} ${theme} ${width}: center divider stays gray when No is selected`); checks++;
            await noBtn.hover();
            const noHovered = await readStyle(noBtn);
            assert.equal(noHovered.bg, noSelected.bg, `${pageName} ${theme} ${width}: selected No keeps background on hover`); checks++;

            await page.mouse.move(0, 0);
            await yesBtn.focus();
            await page.keyboard.press('Tab');
            const noFocused = await readStyle(noBtn);
            assert.equal(noFocused.outlineWidth, '2px', `${pageName} ${theme} ${width}: keyboard focus shows 2px outline`); checks++;
            assert.equal(noFocused.outlineOffset, '-3px', `${pageName} ${theme} ${width}: keyboard focus outline sits inside segment`); checks++;
          }
          await page.close();
        }
      }
      console.log(`PASS P${pageName}: ${expectedGroups} active groups`);
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  console.log(`PASS Y/N segmented control regression: ${checks} checks`);
})().catch(error => { console.error(error); process.exitCode = 1; });
