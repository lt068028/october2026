const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const EXPECTED_PAST_COLORS = {
  light: {
    bg: 'rgb(255, 247, 237)',
    color: 'rgb(194, 65, 12)',
    borderColor: 'rgb(234, 88, 12)'
  },
  dark: {
    bg: 'rgb(67, 20, 7)',
    color: 'rgb(255, 237, 213)',
    borderColor: 'rgb(251, 146, 60)'
  }
};

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || process.env.CHROME_BIN || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  let checks = 0;
  try {
    const modes = [
      { name: 'light', colorScheme: 'light', bodyDark: false, expected: EXPECTED_PAST_COLORS.light },
      { name: 'os-dark', colorScheme: 'dark', bodyDark: false, expected: EXPECTED_PAST_COLORS.dark },
      { name: 'app-dark', colorScheme: 'light', bodyDark: true, expected: EXPECTED_PAST_COLORS.dark }
    ];

    for (const width of [600, 1440]) {
      for (const mode of modes) {
        const page = await browser.newPage({
          viewport: { width, height: 1100 },
          colorScheme: mode.colorScheme
        });
        const errors = [];
        page.on('pageerror', err => errors.push(err.message));

        await page.goto(`http://127.0.0.1:${server.address().port}/practice7.3.html`, { waitUntil: 'networkidle' });
        if (mode.bodyDark) {
          await page.evaluate(() => document.body.classList.add('dark-mode'));
        }
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

        const result = await page.evaluate(() => {
          const pastBadges = [...document.querySelectorAll('#drill1Container .tense-badge.tense-badge--past.p73-tense')].map(el => {
            const cs = getComputedStyle(el);
            const svgs = [...el.querySelectorAll('svg')];
            const svg = svgs[0];
            const svgRect = svg ? svg.getBoundingClientRect() : null;
            return {
              text: el.textContent.trim(),
              display: cs.display,
              bg: cs.backgroundColor,
              color: cs.color,
              borderTopWidth: cs.borderTopWidth,
              borderTopStyle: cs.borderTopStyle,
              borderTopColor: cs.borderTopColor,
              svgCount: svgs.length,
              svgAttrW: svg?.getAttribute('width'),
              svgAttrH: svg?.getAttribute('height'),
              svgAriaHidden: svg?.getAttribute('aria-hidden'),
              svgBoxW: svgRect?.width,
              svgBoxH: svgRect?.height
            };
          });
          const ongoing = [...document.querySelectorAll('#drill1Container .p73-tense.p73-ongoing')].map(el => ({
            text: el.textContent.trim(),
            hasTenseBadgeClass: el.classList.contains('tense-badge')
          }));
          const state = [...document.querySelectorAll('#drill1Container .p73-tense.p73-state')].map(el => ({
            text: el.textContent.trim(),
            hasTenseBadgeClass: el.classList.contains('tense-badge')
          }));
          return {
            pastBadges,
            ongoing,
            state,
            overflow: document.documentElement.scrollWidth > window.innerWidth
          };
        });

        assert.ok(result.pastBadges.length >= 1, `${width}/${mode.name}: expected >= 1 P7.3 Past badge`);
        checks++;
        for (const [idx, b] of result.pastBadges.entries()) {
          assert.equal(b.text, 'Past', `${width}/${mode.name} badge[${idx}] text`);
          assert.equal(b.display, 'inline-flex', `${width}/${mode.name} badge[${idx}] display inline-flex`);
          assert.equal(b.svgCount, 1, `${width}/${mode.name} badge[${idx}] has 1 SVG`);
          assert.equal(b.svgAttrW, '14', `${width}/${mode.name} badge[${idx}] SVG width=14`);
          assert.equal(b.svgAttrH, '14', `${width}/${mode.name} badge[${idx}] SVG height=14`);
          assert.equal(b.svgAriaHidden, 'true', `${width}/${mode.name} badge[${idx}] SVG aria-hidden=true`);
          assert.equal(Math.round(b.svgBoxW), 14, `${width}/${mode.name} badge[${idx}] rendered SVG width 14px`);
          assert.equal(Math.round(b.svgBoxH), 14, `${width}/${mode.name} badge[${idx}] rendered SVG height 14px`);
          assert.equal(b.borderTopWidth, '2px', `${width}/${mode.name} badge[${idx}] 2px border`);
          assert.equal(b.borderTopStyle, 'solid', `${width}/${mode.name} badge[${idx}] solid border`);
          assert.equal(b.bg, mode.expected.bg, `${width}/${mode.name} badge[${idx}] background color`);
          assert.equal(b.color, mode.expected.color, `${width}/${mode.name} badge[${idx}] text color`);
          assert.equal(b.borderTopColor, mode.expected.borderColor, `${width}/${mode.name} badge[${idx}] border color`);
          checks += 13;
        }

        assert.ok(result.ongoing.length >= 1, `${width}/${mode.name}: Past Ongoing preserved`);
        assert.ok(result.ongoing.every(x => x.text === '◀️Past Ongoing' && !x.hasTenseBadgeClass), `${width}/${mode.name}: Past Ongoing unchanged`);
        assert.ok(result.state.length >= 1, `${width}/${mode.name}: Past State preserved`);
        assert.ok(result.state.every(x => x.text === '⏳Past State' && !x.hasTenseBadgeClass), `${width}/${mode.name}: Past State unchanged`);
        assert.equal(result.overflow, false, `${width}/${mode.name}: no horizontal overflow`);
        assert.deepEqual(errors, [], `${width}/${mode.name}: no runtime errors`);
        checks += 6;

        await page.close();
      }
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  console.log(`PASS P7.3 Past badge (§15 inline-flex, 14px SVG, Light / OS Dark / body.dark-mode): ${checks} checks`);
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
