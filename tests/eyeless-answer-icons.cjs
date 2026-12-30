// Historical approval: af3e5d7d (preview), f8b06d8f (shared 20px component).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const baseline = process.env.EYELESS_BASELINE_ROOT;
const out = process.env.EYELESS_OUTPUT || '/tmp/eyeless-answer-icons';
let checks = 0;
const failures = [];
const observations = [];

function check(ok, label, data) {
  checks++;
  if (!ok) failures.push({ label, data });
}

const mouths = ['M8 14s1.5 2 4 2 4-2 4-2', 'M8 16s1.5-2 4-2 4 2 4 2'];

// Structural coverage expectations to prevent empty-pass false positives.
const expectedCoverage = {
  '1.2': { groups: 5, exampleButtons: 2 },
  '7.1': { groups: 5, exampleButtons: 2 },
  '7.2': { groups: 5, exampleButtons: 2 },
  '7.3': { groups: 5, exampleButtons: 2 },
  '8.1': { groups: 4, exampleButtons: 2 },
  '8.2': { groups: 5, exampleButtons: 2 },
  '8.3': { groups: 0, exampleButtons: 0 }
};

// UI_LAYOUT_SPEC §8 expected computed RGB colors (frame, divider, unselected icons, selected buttons).
const THEME_COLORS = {
  light: {
    groupBg: 'rgb(226, 232, 240)',
    groupBorder: 'rgb(148, 163, 184)',
    divider: 'rgb(148, 163, 184)',
    unselectedBg: 'rgba(0, 0, 0, 0)',
    unselectedYesIcon: 'rgb(22, 163, 74)',
    unselectedNoIcon: 'rgb(220, 38, 38)',
    selectedYesBg: 'rgb(74, 222, 128)',
    selectedYesIcon: 'rgb(20, 83, 45)',
    selectedNoBg: 'rgb(252, 165, 165)',
    selectedNoIcon: 'rgb(127, 29, 29)'
  },
  dark: {
    groupBg: 'rgb(51, 65, 85)',
    groupBorder: 'rgb(100, 116, 139)',
    divider: 'rgb(100, 116, 139)',
    unselectedBg: 'rgba(0, 0, 0, 0)',
    unselectedYesIcon: 'rgb(74, 222, 128)',
    unselectedNoIcon: 'rgb(248, 113, 113)',
    selectedYesBg: 'rgb(20, 83, 45)',
    selectedYesIcon: 'rgb(187, 247, 208)',
    selectedNoBg: 'rgb(127, 29, 29)',
    selectedNoIcon: 'rgb(254, 202, 202)'
  }
};

async function settle(p) {
  await p.evaluate(async () => {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (document.getAnimations) {
      const finite = document.getAnimations().filter(a => {
        const timing = a.effect?.getComputedTiming?.();
        return !timing || Number.isFinite(timing.iterations);
      });
      await Promise.all(finite.map(a => a.finished.catch(() => {})));
    }
    await new Promise(r => requestAnimationFrame(r));
  });
}

async function open(b, dir, name) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message));
  await p.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'eyeless.test') return r.abort();
    const f = path.join(dir, u.pathname);
    return r.fulfill({
      status: fs.existsSync(f) ? 200 : 404,
      body: fs.existsSync(f) ? fs.readFileSync(f) : '',
      contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html'
    });
  });
  await p.goto(`http://eyeless.test/practice${name}.html`);
  await settle(p);
  return p;
}

async function inspect(p) {
  await settle(p);
  return p.evaluate(() => {
    const box = e => {
      const r = e.getBoundingClientRect();
      return [r.x, r.y, r.width, r.height];
    };
    return {
      icons: [...document.querySelectorAll('.yn-answer-icon')].map(e => ({
        shape: [...e.children].map(n => [n.localName, [...n.attributes].map(a => [a.name, a.value])]),
        box: box(e),
        color: getComputedStyle(e).color,
        viewBox: e.getAttribute('viewBox'),
        fill: e.getAttribute('fill'),
        stroke: e.getAttribute('stroke'),
        strokeWidth: e.getAttribute('stroke-width'),
        cap: e.getAttribute('stroke-linecap'),
        join: e.getAttribute('stroke-linejoin'),
        hidden: e.getAttribute('aria-hidden')
      })),
      ynGroups: [...document.querySelectorAll('.yn-segmented-control')].map(group => {
        const gs = getComputedStyle(group);
        const yesBtn = group.querySelector(':scope > .answer-choice[data-answer="yes"]');
        const noBtn = group.querySelector(':scope > .answer-choice[data-answer="no"]');
        const readBtn = btn => {
          if (!btn) return null;
          const bs = getComputedStyle(btn);
          const icon = btn.querySelector('.yn-answer-icon');
          return {
            pressed: btn.getAttribute('aria-pressed'),
            iconCount: btn.querySelectorAll('.yn-answer-icon').length,
            bg: bs.backgroundColor,
            borderTopWidth: bs.borderTopWidth,
            borderRightWidth: bs.borderRightWidth,
            borderBottomWidth: bs.borderBottomWidth,
            borderLeftWidth: bs.borderLeftWidth,
            borderLeftColor: bs.borderLeftColor,
            iconColor: icon ? getComputedStyle(icon).color : null
          };
        };
        return {
          bg: gs.backgroundColor,
          borderColor: gs.borderTopColor,
          yes: readBtn(yesBtn),
          no: readBtn(noBtn)
        };
      }),
      exampleButtons: [...document.querySelectorAll('.example-box button[data-answer="yes"], .example-box button[data-answer="no"]')].map(btn => ({
        answer: btn.dataset.answer,
        iconCount: btn.querySelectorAll('.yn-answer-icon').length
      })),
      roles: [...document.querySelectorAll('.conversation-role-circle')].map(e => e.outerHTML),
      indicators: [...document.querySelectorAll('.question-indicator')].map(e => e.outerHTML),
      overlap: [...document.querySelectorAll('tr,.p81-example-row')].filter(e => e.querySelector('.yn-answer-icon') && e.querySelector('.conversation-role-circle[aria-label="Answer"]')).length,
      scrollWidth: document.documentElement.scrollWidth,
      width: innerWidth
    };
  });
}

async function audit(p, old, key, name, theme) {
  const d = await inspect(p);
  const prior = old ? await inspect(old) : null;
  const cov = expectedCoverage[name];
  if (cov) {
    check(d.ynGroups.length === cov.groups, `${key} expected Y/N group count (${cov.groups})`, { actual: d.ynGroups.length });
    check(d.exampleButtons.length === cov.exampleButtons, `${key} expected Example Y/N button count (${cov.exampleButtons})`, { actual: d.exampleButtons.length });
    for (const [gi, group] of d.ynGroups.entries()) {
      check(group.yes?.iconCount === 1 && group.no?.iconCount === 1, `${key} group ${gi} has 1 SVG per Yes/No button`, group);
      const palette = THEME_COLORS[theme];
      if (palette && group.yes && group.no) {
        check(group.bg === palette.groupBg && group.borderColor === palette.groupBorder, `${key} group ${gi} frame colors (${theme})`, { bg: group.bg, borderColor: group.borderColor });
        check(group.no.borderLeftWidth === '1px' && group.no.borderLeftColor === palette.divider, `${key} group ${gi} center divider color (${theme})`, { width: group.no.borderLeftWidth, divider: group.no.borderLeftColor });
        check(group.yes.borderTopWidth === '0px' && group.yes.borderRightWidth === '0px' && group.yes.borderBottomWidth === '0px' && group.yes.borderLeftWidth === '0px', `${key} group ${gi} Yes inner borders remain 0px`, group.yes);
        check(group.no.borderTopWidth === '0px' && group.no.borderRightWidth === '0px' && group.no.borderBottomWidth === '0px', `${key} group ${gi} No non-divider inner borders remain 0px`, group.no);
        if (group.yes.pressed === 'true') {
          check(group.yes.bg === palette.selectedYesBg && group.yes.iconColor === palette.selectedYesIcon, `${key} group ${gi} selected Yes colors (${theme})`, group.yes);
        } else {
          check(group.yes.bg === palette.unselectedBg && group.yes.iconColor === palette.unselectedYesIcon, `${key} group ${gi} unselected Yes colors (${theme})`, group.yes);
        }
        if (group.no.pressed === 'true') {
          check(group.no.bg === palette.selectedNoBg && group.no.iconColor === palette.selectedNoIcon, `${key} group ${gi} selected No colors (${theme})`, group.no);
        } else {
          check(group.no.bg === palette.unselectedBg && group.no.iconColor === palette.unselectedNoIcon, `${key} group ${gi} unselected No colors (${theme})`, group.no);
        }
      }
    }
    for (const [bi, exBtn] of d.exampleButtons.entries()) {
      check(exBtn.iconCount === 1, `${key} Example button ${bi} (${exBtn.answer}) has 1 SVG`, exBtn);
    }
  }
  for (const icon of d.icons) {
    const shape = icon.shape;
    check(
      shape.length === 2 &&
      shape[0][0] === 'circle' &&
      JSON.stringify(shape[0][1]) === JSON.stringify([['cx', '12'], ['cy', '12'], ['r', '10']]) &&
      shape[1][0] === 'path' &&
      shape[1][1].length === 1 &&
      shape[1][1][0][0] === 'd' &&
      mouths.includes(shape[1][1][0][1]),
      key + ' exact approved circle and mouth, no eyes',
      icon
    );
    check(
      icon.viewBox === '0 0 24 24' &&
      icon.fill === 'none' &&
      icon.stroke === 'currentColor' &&
      icon.strokeWidth === '2' &&
      icon.cap === 'round' &&
      icon.join === 'round' &&
      icon.hidden === 'true',
      key + ' approved SVG contract',
      icon
    );
    check(icon.box[2] === 20 && icon.box[3] === 20, key + ' 20px display', icon);
  }
  check(d.overlap === 0, key + ' no A on Smile/Frown response');
  if (prior) {
    check(d.icons.length === prior.icons.length, key + ' icon count unchanged');
    for (let i = 0; i < d.icons.length; i++) {
      check(d.icons[i].color === prior.icons[i].color, key + ' existing state/theme color ' + i);
      check(d.icons[i].box.every((v, j) => Math.abs(v - prior.icons[i].box[j]) < 1), key + ' existing size/position ' + i, { now: d.icons[i].box, old: prior.icons[i].box });
    }
    check(JSON.stringify(d.roles) === JSON.stringify(prior.roles), key + ' QA markup unchanged');
    check(JSON.stringify(d.indicators) === JSON.stringify(prior.indicators), key + ' question markers unchanged');
    check(d.scrollWidth <= Math.max(d.width, prior.scrollWidth), key + ' no additional overflow');
  }
  observations.push({ key, count: d.icons.length, groups: d.ynGroups.length, exampleButtons: d.exampleButtons.length, scrollWidth: d.scrollWidth, width: d.width });
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  try {
    for (const name of ['1.2', '7.1', '7.2', '7.3', '8.1', '8.2', '8.3']) {
      const p = await open(b, root, name);
      const old = baseline ? await open(b, baseline, name) : null;
      const q = [p, old].filter(Boolean);
      const api = await p.evaluate(() => Object.values(AnswerIcons.SVGS));
      check(api.length === 2 && api.every(s => s.includes('<circle') && s.includes('stroke-width="2"')), 'both historical API variants restored');
      for (const width of [375, 600, 1440]) {
        for (const theme of ['light', 'dark']) {
          for (const page of q) {
            await page.setViewportSize({ width, height: 1100 });
            await page.emulateMedia({ colorScheme: theme });
          }
          const key = `${name}/${width}/${theme}`;
          await audit(p, old, key, name, theme);
          if (name === '7.1') {
            for (const [label, page] of [['after', p], ['before', old]].filter(x => x[1])) {
              await page.locator('#practice71QuestionSection .example-box').screenshot({ path: path.join(out, `${label}-${width}-${theme}.png`) });
            }
          }
          for (const value of ['yes', 'no']) {
            for (const page of q) {
              const buttons = page.locator(`.answer-choice[data-answer="${value}"]`);
              if (await buttons.count()) {
                await buttons.first().click();
                await page.mouse.move(0, 0);
                await page.evaluate(() => document.activeElement?.blur?.());
              }
            }
            await audit(p, old, key + '/select-' + value, name, theme);
          }
          for (let i = 0; i < await p.locator('.p21-set-switcher button').count(); i++) {
            for (const page of q) {
              await page.locator('.p21-set-switcher button').nth(i).click();
              await page.mouse.move(0, 0);
            }
            await audit(p, old, key + '/set-' + i, name, theme);
          }
        }
      }
      check(p.errors.length === 0, name + ' no runtime errors', p.errors);
      await p.close();
      await old?.close();
      console.log('EYELESS', name);
    }
  } finally {
    await b.close();
  }
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify({ checks, failures, observations }, null, 2));
  console.log(JSON.stringify({ checks, failures: failures.length, first: failures.slice(0, 8) }, null, 2));
  if (failures.length) process.exitCode = 1;
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
