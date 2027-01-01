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

const EXPECTED_BADGES = {
  past: {
    className: 'tense-badge--past',
    label: 'Past',
    svgPath: 'M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z',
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
  },
  presentState: {
    className: 'tense-badge--present-state',
    label: 'ているPresent',
    svgPath: 'M6 2h12M6 22h12M8 2v4l4 6-4 6v4M16 2v4l-4 6 4 6v4',
    light: {
      bg: 'rgb(191, 219, 254)',
      color: 'rgb(30, 64, 175)',
      borderColor: 'rgb(59, 130, 246)'
    },
    dark: {
      bg: 'rgb(30, 64, 175)',
      color: 'rgb(239, 246, 255)',
      borderColor: 'rgb(96, 165, 250)'
    }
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
      { name: 'light', colorScheme: 'light', bodyDark: false, themeKey: 'light' },
      { name: 'os-dark', colorScheme: 'dark', bodyDark: false, themeKey: 'dark' },
      { name: 'app-dark', colorScheme: 'light', bodyDark: true, themeKey: 'dark' }
    ];

    for (const width of [600, 1440]) {
      for (const mode of modes) {
        const page = await browser.newPage({
          viewport: { width, height: 1100 },
          colorScheme: mode.colorScheme
        });
        const errors = [];
        page.on('pageerror', err => errors.push(err.message));

        await page.goto(`http://127.0.0.1:${server.address().port}/practice7.2.html`, { waitUntil: 'networkidle' });
        if (mode.bodyDark) {
          await page.evaluate(() => document.body.classList.add('dark-mode'));
        }
        await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

        const result = await page.evaluate(() => {
          const badges = [...document.querySelectorAll('.tense-badge')].map(el => {
            const cs = getComputedStyle(el);
            const svgs = [...el.querySelectorAll('svg')];
            const svg = svgs[0];
            const svgRect = svg ? svg.getBoundingClientRect() : null;
            return {
              hasPastClass: el.classList.contains('tense-badge--past'),
              hasPresentStateClass: el.classList.contains('tense-badge--present-state'),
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
              svgPath: svg?.querySelector('path')?.getAttribute('d') || null,
              svgBoxW: svgRect?.width,
              svgBoxH: svgRect?.height
            };
          });
          return {
            badges,
            overflow: document.documentElement.scrollWidth > window.innerWidth
          };
        });

        const pastBadges = result.badges.filter(b => b.hasPastClass);
        const presentStateBadges = result.badges.filter(b => b.hasPresentStateClass);

        assert.ok(pastBadges.length >= 1, `${width}/${mode.name}: expected >= 1 P7.2 Past badge`);
        assert.ok(presentStateBadges.length >= 1, `${width}/${mode.name}: expected >= 1 P7.2 ているPresent badge`);
        assert.equal(
          pastBadges.length + presentStateBadges.length,
          result.badges.length,
          `${width}/${mode.name}: all .tense-badge elements should be Past or ているPresent`
        );
        checks += 3;

        for (const [idx, b] of result.badges.entries()) {
          const spec = b.hasPastClass ? EXPECTED_BADGES.past : EXPECTED_BADGES.presentState;
          const expectedColors = spec[mode.themeKey];
          assert.ok(!(b.hasPastClass && b.hasPresentStateClass), `${width}/${mode.name} badge[${idx}] single kind`);
          assert.equal(b.text, spec.label, `${width}/${mode.name} badge[${idx}] label`);
          assert.ok(['inline-flex', 'flex'].includes(b.display), `${width}/${mode.name} badge[${idx}] flex/inline-flex display`);
          assert.equal(b.svgCount, 1, `${width}/${mode.name} badge[${idx}] has 1 SVG`);
          assert.equal(b.svgAttrW, '14', `${width}/${mode.name} badge[${idx}] SVG width=14`);
          assert.equal(b.svgAttrH, '14', `${width}/${mode.name} badge[${idx}] SVG height=14`);
          assert.equal(b.svgAriaHidden, 'true', `${width}/${mode.name} badge[${idx}] SVG aria-hidden=true`);
          assert.equal(b.svgPath, spec.svgPath, `${width}/${mode.name} badge[${idx}] matching SVG path`);
          assert.equal(Math.round(b.svgBoxW), 14, `${width}/${mode.name} badge[${idx}] rendered SVG width 14px`);
          assert.equal(Math.round(b.svgBoxH), 14, `${width}/${mode.name} badge[${idx}] rendered SVG height 14px`);
          assert.equal(b.borderTopWidth, '2px', `${width}/${mode.name} badge[${idx}] 2px border`);
          assert.equal(b.borderTopStyle, 'solid', `${width}/${mode.name} badge[${idx}] solid border`);
          assert.equal(b.bg, expectedColors.bg, `${width}/${mode.name} badge[${idx}] background color`);
          assert.equal(b.color, expectedColors.color, `${width}/${mode.name} badge[${idx}] text color`);
          assert.equal(b.borderTopColor, expectedColors.borderColor, `${width}/${mode.name} badge[${idx}] border color`);
          checks += 15;
        }

        assert.equal(result.overflow, false, `${width}/${mode.name}: no horizontal overflow`);
        assert.deepEqual(errors, [], `${width}/${mode.name}: no runtime errors`);
        checks += 2;

        await page.close();
      }
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  console.log(`PASS P7.2 tense badges (§15 Past / ているPresent, 14px SVG, Light / OS Dark / body.dark-mode): ${checks} checks`);
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
