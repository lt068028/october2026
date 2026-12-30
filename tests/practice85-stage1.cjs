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

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = path.resolve(root, `.${pathname}`);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(response);
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH || process.env.CHROME_BIN || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  try {
    for (const width of [600, 1000, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 1000 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/practice8.5.html`);
      await page.waitForSelector('#drill1 .recording-table');

      const reference = await browser.newPage({ viewport: { width, height: 1000 } });
      await reference.goto(`http://127.0.0.1:${server.address().port}/practice8.4.html`);
      await reference.waitForSelector('#drill1 .recording-table');

      const appearance = node => {
        const cs = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        return { height: rect.height, fontSize: cs.fontSize, color: cs.color, display: cs.display, gap: cs.gap, padding: cs.padding };
      };
      for (const value of ['hiragana', 'kanji']) {
        const selector = `#scriptModeControl [data-value="${value}"]`;
        assert.deepEqual(await page.locator(selector).evaluate(appearance), await reference.locator(selector).evaluate(appearance), 'Script button matches P8.4');
      }
      const p00 = await browser.newPage({ viewport: { width, height: 1000 } });
      await p00.goto(`http://127.0.0.1:${server.address().port}/practice0.0.html`);
      await p00.waitForSelector('#drill1 .p81-arrow svg');
      const p00ArrowSvg = await p00.locator('#drill1 .p81-arrow svg').first().evaluate(n => n.outerHTML);
      const p00ExampleMetrics = await p00.locator('#drill1 .p81-example-row').first().evaluate(row => {
        const arrowSvg = row.querySelector('.p81-arrow svg');
        const btn = row.querySelector('.ex-audio-btn');
        const iconWrap = btn?.querySelector(':scope > .ex-audio-icon');
        const iconSvg = iconWrap?.querySelector('svg');
        const br = btn?.getBoundingClientRect();
        const ir = iconSvg?.getBoundingClientRect();
        const ar = arrowSvg?.getBoundingClientRect();
        return {
          hasWrapper: Boolean(iconWrap),
          arrowWidth: ar?.width,
          arrowHeight: ar?.height,
          btnWidth: br ? Math.round(br.width * 10) / 10 : null,
          btnHeight: br ? Math.round(br.height * 10) / 10 : null,
          iconWidth: ir?.width,
          iconHeight: ir?.height
        };
      });
      const p00HighlightStyles = {};
      for (const theme of ['light', 'dark']) {
        await p00.emulateMedia({ colorScheme: theme });
        p00HighlightStyles[theme] = await p00.locator('.p51-na-highlight').first().evaluate(n => {
          const cs = getComputedStyle(n);
          return {
            backgroundColor: cs.backgroundColor,
            color: cs.color,
            borderRadius: cs.borderRadius,
            padding: cs.padding,
            fontWeight: cs.fontWeight
          };
        });
      }
      await p00.emulateMedia({ colorScheme: 'light' });
      await p00.close();

      const p85ArrowSvgs = await page.locator('.p81-arrow svg').evaluateAll(list => list.map(n => n.outerHTML));
      assert.equal(p85ArrowSvgs.length, 10, 'P8.5 has 10 Example arrows (1 + 1 + 8)');
      for (const svgHtml of p85ArrowSvgs) {
        assert.equal(svgHtml, p00ArrowSvg, 'Example arrow SVG matches P0.0');
      }
      const p85ExampleRowsMetrics = await page.locator('.p81-example-row').evaluateAll(rows => rows.map(row => {
        const arrowSvg = row.querySelector('.p81-arrow svg');
        const btn = row.querySelector('.ex-audio-btn');
        const iconWrap = btn?.querySelector(':scope > .ex-audio-icon');
        const iconSvg = iconWrap?.querySelector('svg');
        const br = btn?.getBoundingClientRect();
        const ir = iconSvg?.getBoundingClientRect();
        const ar = arrowSvg?.getBoundingClientRect();
        const arrowCenterY = ar ? ar.top + ar.height / 2 : null;
        const iconCenterY = ir ? ir.top + ir.height / 2 : null;
        return {
          hasWrapper: Boolean(iconWrap),
          arrowWidth: ar?.width,
          arrowHeight: ar?.height,
          btnWidth: br ? Math.round(br.width * 10) / 10 : null,
          btnHeight: br ? Math.round(br.height * 10) / 10 : null,
          iconWidth: ir?.width,
          iconHeight: ir?.height,
          centerDiffY: arrowCenterY !== null && iconCenterY !== null ? Math.abs(arrowCenterY - iconCenterY) : null
        };
      }));
      assert.equal(p85ExampleRowsMetrics.length, 10, 'All 10 Example rows measured');
      for (const m of p85ExampleRowsMetrics) {
        assert.equal(m.hasWrapper, true, 'P8.5 uses .ex-audio-icon wrapper matching P0.0');
        assert.equal(m.iconWidth, p00ExampleMetrics.iconWidth, 'Speaker icon width matches P0.0 (20px)');
        assert.equal(m.iconHeight, p00ExampleMetrics.iconHeight, 'Speaker icon height matches P0.0 (20px)');
        assert.ok(Math.abs(m.btnWidth - p00ExampleMetrics.btnWidth) <= 0.5, `Speaker button width (${m.btnWidth}) matches P0.0 (${p00ExampleMetrics.btnWidth})`);
        assert.ok(Math.abs(m.btnHeight - p00ExampleMetrics.btnHeight) <= 0.5, `Speaker button height (${m.btnHeight}) matches P0.0 (${p00ExampleMetrics.btnHeight})`);
        assert.ok(m.centerDiffY !== null && m.centerDiffY <= 1, `Arrow SVG and speaker icon centers align within 1px (got ${m.centerDiffY}px)`);
      }

      assert.equal(await page.locator('#drill1 .info-panel-desc svg').evaluate(n => n.outerHTML), await reference.locator('#drill1 .info-panel-desc svg').evaluate(n => n.outerHTML), 'Lightbulb matches P8.4 SVG');
      await reference.close();

      // P8.5 is Informal-only: show all labels, but only Informal is applicable.
      const speechStyle = page.locator('#speechStyleControl');
      assert.equal(await speechStyle.count(), 1, 'Speech Style control exists');
      assert.deepEqual(
        await speechStyle.locator('button[data-value]').evaluateAll(buttons => buttons.map(button => ({
          value: button.dataset.value,
          disabled: button.disabled,
          ariaDisabled: button.getAttribute('aria-disabled'),
          pressed: button.getAttribute('aria-pressed'),
          selected: button.classList.contains('is-selected')
        }))),
        [
          { value: 'formal', disabled: true, ariaDisabled: 'true', pressed: 'false', selected: false },
          { value: 'informal', disabled: false, ariaDisabled: null, pressed: 'true', selected: true },
          { value: 'casual', disabled: true, ariaDisabled: 'true', pressed: 'false', selected: false }
        ],
        'P8.5 Speech Style is Informal-only'
      );
      assert.equal(await speechStyle.locator('[data-value="formal"] .p82-setting-icon').count(), 1, 'Formal uses the common SVG icon');
      assert.equal(await speechStyle.locator('[data-value="informal"] .p82-setting-icon').count(), 1, 'Informal uses the common SVG icon');
      assert.equal(await speechStyle.locator('[data-value="casual"] .p82-setting-icon').count(), 1, 'Casual uses the common SVG icon');
      for (const value of ['formal', 'casual']) {
        const appearance = await speechStyle.locator(`[data-value="${value}"]`).evaluate(button => {
          const style = getComputedStyle(button);
          return { opacity: style.opacity, backgroundColor: style.backgroundColor, borderStyle: style.borderStyle, cursor: style.cursor };
        });
        assert.equal(appearance.opacity, '0.55', `${value} is visibly lighter than the common inactive state`);
        assert.equal(appearance.backgroundColor, 'rgba(0, 0, 0, 0)', `${value} has no individual button background`);
        assert.equal(appearance.borderStyle, 'none', `${value} has no individual button border`);
        assert.equal(appearance.cursor, 'default', `${value} is non-applicable, not forbidden`);
      }
      for (const value of ['formal', 'casual']) {
        const button = speechStyle.locator(`[data-value="${value}"]`);
        await button.hover();
        assert.notEqual(
          await button.evaluate(element => getComputedStyle(element, '::after').content),
          'none',
          `${value} has a PC hover-only non-applicable marker`
        );
        assert.equal(await button.evaluate(element => getComputedStyle(element).opacity), '1', `${value} hover marker is not faded by the normal disabled opacity`);
      }
      assert.equal(await page.locator('#hintModeControl').count(), 0, 'No Vocabulary Display toggle in Stage 1');
      assert.equal(await page.locator('#unlearnedAccordion').count(), 0, 'No Beyond section in Stage 1');
      assert.equal(await page.locator('.conversation-role-circle').count(), 0, 'No Q/A bubbles in P8.5 pair structure');
      assert.equal(await page.locator('.yn-segmented-control').count(), 0, 'No Y/N controls in P8.5');
      assert.equal(await page.locator('.translation-control').count(), 0, 'No translation controls in Stage 1');

      // Full Stage 1 Ex and Dr rows (10 Ex + 51 Dr = 61 items)
      assert.match(await page.locator('#drill2 .info-panel-title').innerText(), /Ichidan-Verbs/);
      assert.match(await page.locator('#drill3 .info-panel-title').innerText(), /Godan-Verbs/);
      assert.equal(await page.locator('#p85Example .p81-example-row').count(), 1, 'Ex1 has 1 pair row');
      assert.equal(await page.locator('#p85Example2 .p81-example-row').count(), 1, 'Ex2 has 1 pair row');
      assert.equal(await page.locator('#p85Example3 .p81-example-row').count(), 1, 'Ex3 top has 1 pair row (く group)');
      assert.equal(await page.locator('#drill3Container .p81-example-row').count(), 7, 'Drill 3 container has 7 additional Godan group Examples');
      assert.equal(await page.locator('#drill1 .recording-table tbody > tr').count(), 5, 'Dr1 has 5 rows');
      assert.equal(await page.locator('#drill2 .recording-table tbody > tr').count(), 5, 'Dr2 has 5 rows');
      assert.equal(await page.locator('#drill3 .recording-table tbody > tr').count(), 41, 'Dr3 has 41 rows');
      assert.equal(await page.locator('#drill3Container > .p85-drill-cue-group').count(), 8, 'Dr3 has one cue-width group per godan ending');
      assert.deepEqual(await page.locator('#drill1 .drill-number-cell').allInnerTexts(), ['1.', '2.', '3.', '4.', '5.']);
      assert.deepEqual(await page.locator('#drill2 .drill-number-cell').allInnerTexts(), ['1.', '2.', '3.', '4.', '5.']);
      assert.equal(await page.locator('#drill3 .drill-number-cell').first().innerText(), '1.');
      assert.equal(await page.locator('#drill3 .drill-number-cell').last().innerText(), '41.');
      assert.equal(await page.locator('.p82-copy-button').count(), 3, 'Each drill has a Copy button');

      const p85D3N39 = page.locator('#drill3 .drill-row').nth(38);
      assert.equal(await p85D3N39.locator('.drill-cue-cell').innerText(), '(たばこを)すいます／すいません', 'Dr3-39 cue uses the optional tobacco phrase');
      assert.equal(await p85D3N39.locator('.drill-listen-btn').getAttribute('aria-label'), 'Play model answer for Drill 3-39', 'Dr3-39 model audio control remains present');

      const cueGroups = await page.locator('.p85-drill-cue-group').evaluateAll(groups => groups.map(group => {
        const rows = [...group.querySelectorAll(':scope > .drill-row')];
        const cues = rows.map(row => row.querySelector('.drill-cue-cell')?.getBoundingClientRect());
        const actions = rows.map(row => row.querySelector('.recording-actions')?.getBoundingClientRect());
        return {
          cueWidths: cues.map(rect => rect ? rect.width : null),
          actionLefts: actions.map(rect => rect ? rect.left : null)
        };
      }));
      for (const [index, metrics] of cueGroups.entries()) {
        const widths = metrics.cueWidths.filter(value => value !== null);
        const lefts = metrics.actionLefts.filter(value => value !== null);
        assert.ok(Math.max(...widths) - Math.min(...widths) <= 1, `Cue widths align within Dr3 group ${index + 1}`);
        assert.ok(Math.max(...lefts) - Math.min(...lefts) <= 1, `Speaker/mic action positions align within Dr3 group ${index + 1}`);
      }

      assert.equal(await page.locator('#p85Example .p00-model-text').innerText(), 'する／しない');
      assert.equal(await page.locator('#p85Example2 .p00-model-text').innerText(), '食べる／食べない');
      assert.equal(await page.locator('#p85Example3 .p81-example-cue').innerText(), '行きkiます／行きません');
      assert.equal(await page.locator('#p85Example3 .p00-model-text').innerText(), '行くku／行かkaない');

      // Ex2 ending highlight: only ます, ません, る, ない using P0.0's .p51-na-highlight (stem 食べ/たべ is not highlighted)
      assert.deepEqual(await page.locator('#p85Example2 .p51-na-highlight').allInnerTexts(), ['ます', 'ません', 'る', 'ない']);
      assert.equal(await page.locator('.p85-ending-highlight').count(), 0);

      const vocabTooltips = [
        ['#drill2 .drill-row', 0, '見ます', 'mimasu, see／watch'],
        ['#drill3 .drill-row', 0, '聞きます', 'kikimasu, listen／ask'],
        ['#drill3 .drill-row', 4, 'ひきます', 'hikimasu, pull'],
        ['#drill3 .drill-row', 9, 'さわぎます', 'sawagimasu, make noise'],
        ['#drill3 .drill-row', 10, 'かえします', 'kaeshimasu, return something'],
        ['#drill3 .drill-row', 13, '出します', 'dashimasu, take out'],
        ['#drill3 .drill-row', 15, 'まちます', 'machimasu, wait'],
        ['#drill3 .drill-row', 20, '読みます', 'yomimasu, read'],
        ['#drill3 .drill-row', 35, 'あります', 'arimasu, exist']
      ];
      for (const [rowSelector, rowIndex, cueText, gloss] of vocabTooltips) {
        const row = page.locator(rowSelector).nth(rowIndex);
        const tooltip = row.locator('.tooltip-wrap');
        assert.equal(await tooltip.count(), 1, `${cueText} has one Vocab Tooltip`);
        assert.equal(await tooltip.locator('.target-word').innerText(), cueText, `${cueText} targets the first polite form`);
        assert.equal(await tooltip.locator('.tooltip-tip').textContent(), gloss, `${cueText} uses the approved gloss`);
        assert.equal(await tooltip.getAttribute('aria-describedby') !== null, true, `${cueText} links its tooltip accessibly`);
        assert.equal(await row.locator('.tooltip-wrap .target-word').count(), 1, `${cueText} does not tooltip the negative form`);
      }
      assert.equal(await page.locator('.p81-example-cue .tooltip-wrap').count(), 10, 'All 10 P8.5 Example cues have Vocab Tooltips');
      assert.equal(await page.locator('.p81-cue-words .tooltip-wrap').count(), 51, 'All 51 P8.5 Drill cues have Vocab Tooltips');
      assert.equal(await page.locator('.p00-model-text .tooltip-wrap').count(), 0, 'Dictionary/negative models do not have Vocab Tooltips');

      const firstTipHost = page.locator('#drill1 .p81-cue-words .tooltip-wrap').first();
      await firstTipHost.hover();
      const hoverTipBox = await firstTipHost.locator('.tooltip-tip').evaluate(el => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { visibility: cs.visibility, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      });
      assert.equal(hoverTipBox.visibility, 'visible', `${width}px hover shows tooltip`);
      assert.ok(hoverTipBox.left >= 0 && hoverTipBox.right <= width, `${width}px hover tooltip stays inside viewport`);
      await page.mouse.move(0, 0);
      await firstTipHost.focus();
      assert.equal(await firstTipHost.locator('.tooltip-tip').evaluate(el => getComputedStyle(el).visibility), 'visible', `${width}px keyboard focus shows tooltip`);
      await page.evaluate(() => document.activeElement?.blur?.());

      // Ex3-Ex10 romaji highlights using P0.0's .p51-na-highlight
      assert.deepEqual(await page.locator('#p85Example3 .p51-na-highlight').allInnerTexts(), ['きki', 'くku', 'かka']);
      assert.equal(await page.locator('#p85Example .p51-na-highlight').count(), 0);
      const expectedEx4To10 = [
        { highlights: ['ぎgi', 'ぐgu', 'がga'], cue: 'つなぎgiます／つなぎません', model: 'つなぐgu／つながgaない', hiraCue: 'つなぎgiます／つなぎません', hiraModel: 'つなぐgu／つながgaない' },
        { highlights: ['しshi', 'すsu', 'さsa'], cue: 'はなしshiます／はなしません', model: 'はなすsu／はなさsaない', hiraCue: 'はなしshiます／はなしません', hiraModel: 'はなすsu／はなさsaない' },
        { highlights: ['ちchi', 'つtsu', 'たta'], cue: 'うちchiます／うちません', model: 'うつtsu／うたtaない', hiraCue: 'うちchiます／うちません', hiraModel: 'うつtsu／うたtaない' },
        { highlights: ['みmi', 'むmu', 'まma'], cue: 'すみmiます／すみません', model: 'すむmu／すまmaない', hiraCue: 'すみmiます／すみません', hiraModel: 'すむmu／すまmaない' },
        { highlights: ['びbi', 'ぶbu', 'ばba'], cue: 'よろこびbiます／よろこびません', model: 'よろこぶbu／よろこばbaない', hiraCue: 'よろこびbiます／よろこびません', hiraModel: 'よろこぶbu／よろこばbaない' },
        { highlights: ['りri', 'るru', 'らra'], negHighlights: [], cue: '帰りriます／帰りません', model: '帰るru／帰らraない', hiraCue: 'かえりriます／かえりません', hiraModel: 'かえるru／かえらraない' },
        { highlights: ['いi', 'うu'], negHighlights: ['わwa'], cue: 'あらいiます／あらいません', model: 'あらうu／あらわwaない', hiraCue: 'あらいiます／あらいません', hiraModel: 'あらうu／あらわwaない' }
      ];
      for (let idx = 0; idx < expectedEx4To10.length; idx++) {
        const row = page.locator('#drill3Container .p81-example-row').nth(idx);
        assert.equal(await row.locator('.p81-example-cue').innerText(), expectedEx4To10[idx].cue);
        assert.equal(await row.locator('.p00-model-text').innerText(), expectedEx4To10[idx].model);
        assert.deepEqual(await row.locator('.p51-na-highlight').allInnerTexts(), expectedEx4To10[idx].highlights);
        assert.deepEqual(await row.locator('.p85-negative-highlight').allInnerTexts(), expectedEx4To10[idx].negHighlights || []);
      }
      for (const theme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: theme });
        for (const [label, selector] of [
          ['Ex2', '#p85Example2 .p51-na-highlight'],
          ['Ex3', '#p85Example3 .p51-na-highlight'],
          ['Ex4-Ex10', '#drill3Container .p81-example-row .p51-na-highlight']
        ]) {
          const highlightStyle = await page.locator(selector).first().evaluate(n => {
            const cs = getComputedStyle(n);
            return {
              backgroundColor: cs.backgroundColor,
              color: cs.color,
              borderRadius: cs.borderRadius,
              padding: cs.padding,
              fontWeight: cs.fontWeight
            };
          });
          assert.deepEqual(highlightStyle, p00HighlightStyles[theme], `${label} highlight style matches P0.0 in ${theme} mode`);
        }
        const negStyle = await page.locator('#drill3Container .p85-negative-highlight').first().evaluate(n => {
          const cs = getComputedStyle(n);
          return {
            backgroundColor: cs.backgroundColor,
            color: cs.color,
            borderRadius: cs.borderRadius,
            padding: cs.padding,
            fontWeight: cs.fontWeight
          };
        });
        assert.deepEqual(negStyle, {
          backgroundColor: theme === 'light' ? 'rgba(225, 29, 72, 0.14)' : 'rgba(255, 138, 165, 0.22)',
          color: theme === 'light' ? 'rgb(225, 29, 72)' : 'rgb(255, 138, 165)',
          borderRadius: '4px',
          padding: '0px 3px',
          fontWeight: '700'
        }, `Ex10 negative highlight style matches --semantic-negative-color in ${theme} mode`);
      }
      await page.emulateMedia({ colorScheme: 'light' });

      await page.locator('#scriptModeControl [data-value="hiragana"]').click();
      assert.equal(await page.locator('#p85Example2 .p00-model-text').innerText(), 'たべる／たべない');
      assert.deepEqual(await page.locator('#p85Example2 .p51-na-highlight').allInnerTexts(), ['ます', 'ません', 'る', 'ない']);
      assert.equal(await page.locator('#p85Example3 .p81-example-cue').innerText(), 'いきkiます／いきません');
      assert.equal(await page.locator('#p85Example3 .p00-model-text').innerText(), 'いくku／いかkaない');
      assert.deepEqual(await page.locator('#p85Example3 .p51-na-highlight').allInnerTexts(), ['きki', 'くku', 'かka']);
      for (let idx = 0; idx < expectedEx4To10.length; idx++) {
        const row = page.locator('#drill3Container .p81-example-row').nth(idx);
        assert.equal(await row.locator('.p81-example-cue').innerText(), expectedEx4To10[idx].hiraCue);
        assert.equal(await row.locator('.p00-model-text').innerText(), expectedEx4To10[idx].hiraModel);
        assert.deepEqual(await row.locator('.p51-na-highlight').allInnerTexts(), expectedEx4To10[idx].highlights);
        assert.deepEqual(await row.locator('.p85-negative-highlight').allInnerTexts(), expectedEx4To10[idx].negHighlights || []);
      }
      await page.locator('#scriptModeControl [data-value="kanji"]').click();

      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, `${width}px has no horizontal overflow`);
      assert.deepEqual(errors, [], `${width}px has no page errors`);
      await page.close();
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
  process.stdout.write('PASS: P8.5 Stage 1 full Ex/Dr (10 Ex + 51 Dr), Ex2/Ex3 highlights, P0.0 arrows/speakers, script toggle, and 600/1000/1440px layout.\n');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
