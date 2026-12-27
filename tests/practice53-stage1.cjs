const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const pagePath = path.join(root, 'practice5.3.html');
const executablePath = process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)
  ? process.env.CHROMIUM_PATH
  : chromium.executablePath();

const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent((request.url || '/').split('?')[0]);
  const filePath = path.resolve(root, `.${pathname}`);
  if (!filePath.startsWith(root + path.sep) && filePath !== root) {
    response.writeHead(403).end();
    return;
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404).end();
      return;
    }
    const type = filePath.endsWith('.html') ? 'text/html'
      : filePath.endsWith('.js') ? 'text/javascript'
        : filePath.endsWith('.css') ? 'text/css' : 'application/octet-stream';
    response.writeHead(200, { 'content-type': type });
    response.end(data);
  });
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/practice5.3.html`);
    await page.waitForSelector('#drill4 .recording-table');

    assert.equal(await page.locator('.p81-section').count(), 4, 'four drills');
    assert.deepEqual(await page.locator('.p81-section').evaluateAll(nodes => nodes.map(node => node.querySelectorAll(':scope > .example-box .p81-example-row').length)), [0, 2, 3, 3], 'example row counts');
    assert.deepEqual(await page.locator('.p81-section').evaluateAll(nodes => nodes.map(node => node.querySelectorAll('.p81-card').length)), [10, 6, 5, 9], 'drill card counts (Drill 1 has ten items and Drill 3 excludes its Example pair)');
    assert.deepEqual(await page.locator('#speechStyleControl button[data-value]').evaluateAll(nodes => nodes.map(node => node.dataset.value)), ['formal', 'informal', 'casual'], 'P5.3 exposes all three implemented speech styles');
    assert.equal(await page.locator('#drill2 .p81-degree-scale').count(), 1, 'Drill 2 shows the degree intensity guide');
    assert.equal(await page.locator('#drill2 .p81-degree-scale .tooltip-wrap').count() > 0, true, 'Drill 2 degree table retains its vocabulary tooltips');
    assert.equal(await page.locator('.drill-cue-title').innerText(), 'Practice with English cues', 'the global cue panel does not show a placeholder Drill number');
    for (const tooltip of ['raku, easy', 'kurushii, painful', 'kyoku, song', 'iya, unpleasant', 'kuyashii, regretful', 'taihen, difficult']) {
      assert.equal(await page.locator('.tooltip-tip').getByText(tooltip, { exact: true }).count() > 0, true, `Tooltip uses the canonical English gloss: ${tooltip}`);
    }
    await page.locator('.drill-cue-button').click();
    const englishCueText = await page.locator('.drill-cue-cell').allTextContents();
    for (const cue of ['easy', 'painful', 'song', 'unpleasant', 'regretful', 'difficult']) {
      assert.equal(englishCueText.some(text => text.includes(cue)), true, `English Cues use the canonical gloss: ${cue}`);
    }
    await page.locator('.drill-cue-button').click();
    assert.equal(await page.locator('#drill2 .p00-p53-select .p00-option-meaning').count(), 0, 'Drill 2 adverb Select has no duplicate vocabulary tooltip');
    assert.equal(await page.locator('#drill2 .p00-p53-select option[title]').count(), 0, 'Drill 2 adverb Select options have no native title tooltip');
    assert.equal(await page.locator('#drill2 .p00-p53-select option[value="sugoku"]').first().getAttribute('aria-label'), 'すごく', 'Drill 2 adverb option does not repeat the table tooltip in its accessible label');
    assert.deepEqual(await page.evaluate(() => [1, 2].map(n => {
      const select = document.querySelector(`#drill${n} .p00-p53-select`);
      const button = select.querySelector(':scope > button');
      const selected = select.querySelector('selectedcontent');
      return { value: select.value, selectAlign: getComputedStyle(select).textAlign, buttonAlign: button ? getComputedStyle(button).textAlign : null, selectedAlign: selected ? getComputedStyle(selected).textAlign : null };
    })), [
      { value: '', selectAlign: 'left', buttonAlign: 'left', selectedAlign: 'left' },
      { value: '', selectAlign: 'left', buttonAlign: 'left', selectedAlign: 'left' }
    ], 'Drill 1 and Drill 2 Selects start empty and use the same left alignment');
    assert.equal(await page.locator('#drill1 .p00-p53-select option[title]').count(), 0, 'Drill 1 Select choices do not expose readings in native titles');
    assert.equal(await page.locator('#drill2 .p00-p53-select option[title]').count(), 0, 'Drill 2 Select choices do not expose readings in native titles');
    assert.deepEqual(await page.locator('#drill1 .p00-p53-select').first().locator('option .p00-option-japanese').evaluateAll(nodes => nodes.map(node => node.innerText)), ['Select', 'さむい', 'すずしい'], 'Drill 1 Select shows Japanese options without readings');
    assert.deepEqual(await page.locator('#drill1 .p00-p53-select').nth(1).locator('option .p00-option-japanese').evaluateAll(nodes => nodes.map(node => node.innerText)), ['Select', 'あつい⊖', 'あたたかい⊖'], 'Drill 1 keeps ⊖ adjacent to each negative choice without whitespace');
    assert.equal(await page.locator('#drill1 .p00-p53-select option .p00-option-neg').count(), 4, 'Drill 1 negative options mark ⊖ separately for negative coloring');
    assert.equal(await page.evaluate(() => {
      const marker = document.querySelector('#drill1 .p00-p53-select option .p00-option-neg');
      const probe = document.createElement('span'); probe.style.color = 'var(--semantic-negative-color, #e11d48)'; document.body.append(probe);
      const expected = getComputedStyle(probe).color; probe.remove();
      return getComputedStyle(marker).color === expected;
    }), true, 'Drill 1 ⊖ uses the semantic negative color');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').first().isDisabled(), true, 'Drill 1 speaker is disabled until its Select is chosen');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-record-btn').first().isDisabled(), true, 'Drill 1 microphone is disabled until its Select is chosen');
    assert.equal(await page.locator('#drill2 .p81-controls .drill-listen-btn').first().isDisabled(), true, 'Drill 2 speaker is disabled until its Select is chosen');
    assert.equal(await page.locator('#drill2 .p81-controls .drill-record-btn').first().isDisabled(), true, 'Drill 2 microphone is disabled until its Select is chosen');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').first().evaluate(node => Number(getComputedStyle(node).opacity) < 1), true, 'Drill 1 disabled speaker is visually greyed out');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-record-btn').first().evaluate(node => Number(getComputedStyle(node).opacity) < 1), true, 'Drill 1 disabled microphone is visually greyed out');
    const dr1OptionLabel = await page.locator('#drill1 .p00-p53-select option[value="samui"]').first().getAttribute('aria-label');
    assert.equal(dr1OptionLabel, 'さむい — cold', 'Drill 1 Select accessible label uses the L5-controlled kana cue and meaning without pronunciation');
    assert.equal(await page.locator('#drill1 .p00-p53-select option[value="tsumetai"]').first().getAttribute('aria-label'), 'つめたい — cold', 'つめたい uses the same base gloss as Tooltip and English Cues; the Note carries the usage distinction');
    if (await page.evaluate(() => CSS.supports('appearance', 'base-select') && CSS.supports('selector(::picker(select))'))) {
      assert.equal(await page.locator('.p00-p53-select:open').count(), 0, 'Select pickers are closed on initial display');
      assert.equal(await page.locator('#drill1 .p00-p53-select').evaluateAll(nodes => nodes.every(node => getComputedStyle(node, '::picker(select)').display === 'none')), true, 'Drill 1 picker display is suppressed until opened');
      assert.equal(await page.locator('.p00-p53-select').first().getAttribute('data-vocab'), 'hover', 'Select choices use hover-only meanings');
      const hint = page.locator('#drill1 .p00-p53-select option[value="samui"] .p00-option-meaning').first();
      assert.equal(await hint.textContent(), 'cold', 'Select choice shows meaning without pronunciation');
      assert.equal(await hint.evaluate(node => getComputedStyle(node).visibility), 'hidden', 'Select meaning is hidden until its choice is hovered');
      const closedSelection = page.locator('#drill1 .p00-p53-select').first().locator('button selectedcontent');
      assert.equal(await closedSelection.innerText(), 'Select', 'Unselected closed Select shows no English meaning');
      await page.locator('#hintModeControl [data-value="paren"]').click();
      assert.equal(await page.locator('#drill1 .p00-p53-select').first().getAttribute('data-vocab'), 'paren', 'Select follows the global vocabulary display mode like P0.0 Dr4');
      assert.equal(await hint.evaluate(node => getComputedStyle(node).visibility), 'visible', 'Display mode reveals Select meanings like P0.0 Dr4');
      await page.locator('#hintModeControl [data-value="hover"]').click();
      const select = page.locator('#drill1 .p00-p53-select').first();
      await select.click();
      assert.equal(await select.evaluate(node => getComputedStyle(node, '::picker(select)').display), 'grid', 'Drill 1 opens a styled picker like P0.0 Dr4');
      assert.equal(await select.evaluate(node => getComputedStyle(node, '::picker(select)').gridTemplateColumns.split(' ').length), 2, 'Drill 1 picker separates Japanese and meaning into two columns like P0.0 Dr4');
      assert.deepEqual(await select.locator('option[value="samui"]').evaluate(node => {
        const japanese = node.querySelector('.p00-option-japanese');
        const meaning = node.querySelector('.p00-option-meaning');
        return [getComputedStyle(node).display, getComputedStyle(node, '::checkmark').display, getComputedStyle(japanese).gridColumnStart, getComputedStyle(meaning).gridColumnStart];
      }), ['grid', 'none', '1', '2'], 'Drill 1 choices use the two-column layout without a native checkmark');
      const optionHints = select.locator('option .p00-option-meaning');
      assert.deepEqual(await optionHints.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).visibility)), ['hidden', 'hidden'], 'Opening Select does not expose every meaning through focus-visible');
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('DOM.enable');
      await cdp.send('CSS.enable');
      const { root } = await cdp.send('DOM.getDocument');
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#drill1 .p00-p53-select option[value="samui"]' });
      await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] });
      assert.equal(await hint.evaluate(node => getComputedStyle(node).visibility), 'visible', 'Hovered Select choice reveals only its meaning');
      assert.deepEqual(await optionHints.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).visibility)), ['visible', 'hidden'], 'Only the hovered Select choice reveals its meaning');
      await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
      await cdp.detach();
      await page.keyboard.press('Escape');
    }

    await page.locator('#drill2 .p81-example-row').nth(0).waitFor();
    assert.deepEqual(await page.locator('#drill2 .p81-example-row').evaluateAll(rows => rows.map(row => [...row.querySelector('.p96-ex3-model-line').childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('').trim())), [
      '今、ちょっとさびしいです。', 'その時、あまりさびしくなかったです。'
    ], 'Drill 2 example models');
    assert.equal(await page.locator('#drill2 > .example-box .p00-tense-select').count(), 0, 'fixed examples use badges instead of controls');
    assert.deepEqual(await page.locator('#drill3 > .example-box .p96-ex3-model-line').evaluateAll(nodes => nodes.map(node => [...node.childNodes].filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent).join('').trim())), ['それは、どんなへやですか。', 'あかるいへやです。', 'あかいへやでした。'], 'Drill 3 example completed models keep non-L5 kanji in kana');
    assert.equal(await page.locator('#drill4 > .example-box .p96-ex3-model-line').first().evaluate(node => [...node.childNodes].filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent).join('').trim()), 'どうがは、おもしろいですか。つまらないですか。', 'Drill 4 example completed question keeps non-L5 kanji in kana');
    assert.deepEqual(await page.locator('#drill4 > .example-box .p96-ex3-model-line .tense-badge').evaluateAll(nodes => nodes.map(node => node.textContent.trim())), ['Present', 'Past'], 'Drill 4 example Y/N model rows show their tense badges');
    assert.equal(await page.locator('#drill2 > .example-box .translation-control:not([hidden])').count(), 2, 'both fixed Drill 2 Example rows expose their translations');
    assert.equal(await page.locator('#drill2 .recording-table .translation-control:not([hidden])').count(), 0, 'Drill translation controls remain hidden until an STT result is available');
    assert.deepEqual(await page.locator('#drill2 > .example-box .tense-badge').evaluateAll(nodes => nodes.map(node => node.textContent.trim())), ['Present', 'Past'], 'Drill 2 example rows have tense badges');

    assert.equal(await page.locator('#drill1 .p00-p53-select').evaluateAll(nodes => nodes.length === 10 && nodes.every(node => getComputedStyle(node).textAlign === 'left' && getComputedStyle(node).textAlignLast === 'left')), true, 'all ten Drill 1 Select labels and selected values are left-aligned');
    await page.selectOption('#drill1 .p00-p53-select', 'suzushii');
    assert.equal(await page.locator('#drill1 .p00-p53-select').first().evaluate(node => getComputedStyle(node).textAlignLast), 'left', 'Drill 1 selected value remains left-aligned');
    assert.equal(await page.locator('#drill1 .p00-p53-note').isVisible(), true, 'wrong temperature choice shows its explanation');
    assert.equal((await page.locator('#drill1 .p00-p53-note').textContent()).replace(/^NOTE\s*/u, ''), 'すずしい describes a relative temperature and is used in contrast to あつい. April can be cold but not hot, so choose さむい.', 'Drill 1 item 1 shows the approved relative-temperature note');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').first().isDisabled(), true, 'wrong temperature choice cannot be recorded as a model answer');
    await page.selectOption('#drill1 .p00-p53-select', 'samui');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').first().isDisabled(), false, 'Drill 1 speaker activates after a valid Select choice');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-record-btn').first().isDisabled(), false, 'Drill 1 microphone activates after a valid Select choice');
    assert.equal(await page.locator('#drill1 .p00-p53-note').isVisible(), true, 'Drill 1 Note remains visible after switching from a wrong choice to the correct choice');
    assert.ok((await page.locator('#drill1 .p00-p53-note').textContent()).includes('relative temperature'), 'Drill 1 keeps the explanation for the previously wrong choice');
    const wrongChoices = [
      ['atsui', 'あつい describes an absolute temperature. April is warm but not hot, so use あたたかい in contrast to さむい.'],
      ['atatakai', 'あたたかい describes a relative temperature and is used in contrast to さむい. September is hot but not merely warm, so choose あつい.'],
      ['samui', 'さむい describes an absolute temperature. September is cool but not cold, so use すずしい in contrast to あつい.']
    ];
    for (const [offset, [choice, expectedNote]] of wrongChoices.entries()) {
      const item = offset + 1;
      await page.locator('#drill1 .p00-p53-select').nth(item).selectOption(choice);
      assert.equal((await page.locator('#drill1 .p00-p53-note').nth(item).textContent()).replace(/^NOTE\s*/u, ''), expectedNote, `Drill 1 item ${item + 1} shows its approved Note text`);
    }
    const correctChoiceNote = await page.evaluate(() => {
      const state = window.practice00State;
      state.choices.delete('p53-dr7-note:p53-d1-1');
      const row = state.rowsFor(0)[0][0];
      state.showResult(state.keyFor(row));
      const hiddenBeforeStt = document.querySelector('#drill1 .p00-p53-note')?.hidden !== false;
      const key = state.keyFor(row);
      state.saved.set(key, { raw: '4月は、寒いです。' });
      state.showResult(key);
      const out = { hiddenBeforeStt, accepted: state.evaluateAnswer('4月は、寒いです。', row), noteVisible: (() => { const note = document.querySelector('#drill1 .p00-p53-note'); return Boolean(note && !note.hidden && note.getClientRects().length); })(), noteText: document.querySelector('#drill1 .p00-p53-note')?.textContent || '', renderedResult: document.querySelector('#drill1 .result-text')?.textContent || '' };
      state.saved.delete(key);
      state.showResult(key);
      return out;
    });
    assert.equal(correctChoiceNote.hiddenBeforeStt, true, 'Drill 1 initially correct choice keeps Note hidden before STT');
    assert.equal(correctChoiceNote.accepted, 'accepted', 'Drill 1 accepts the numeric month STT form');
    assert.match(correctChoiceNote.renderedResult, /寒いです/u, 'Drill 1 displays the accepted STT result');
    assert.equal(correctChoiceNote.noteVisible, true, 'Drill 1 correct choice shows Note when STT exists');
    assert.ok(correctChoiceNote.noteText.includes('relative temperature'), 'Drill 1 correct-choice Note explains the adjective contrast');
    assert.equal(await page.locator('#drill1 .p81-controls .drill-listen-btn').first().evaluate(node => Number(getComputedStyle(node).opacity) === 1), true, 'Drill 1 active speaker returns to normal opacity');
    await page.locator('#hintModeControl [data-value="paren"]').click();
    assert.equal(await page.locator('#drill1 .p00-p53-select').first().inputValue(), 'samui', 'Drill 1 selection persists when vocabulary display mode changes');
    await page.locator('#hintModeControl [data-value="hover"]').click();
    await page.click('#drill1 .p00-tense-btn[data-tense="past"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(0)[0][0].text), '四月は、寒かったです。', 'Drill 1 selected Past sentence');
    await page.locator('#drill1 .p00-p53-select').nth(1).selectOption('atatakai');
    await page.locator('#drill1 .p00-tense-btn[data-tense="past"]').nth(1).click();
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(0)[1][0].text), '四月は、暖かくなかったです。', 'negative choice creates negative model');

    assert.equal(await page.locator('#drill1 .p81-card').count(), 10, 'Drill 1 contains the original four items plus six matching Present/Past items');
    assert.equal(await page.locator('#drill1 .p00-p53-select').count(), 10, 'all ten Drill 1 items have a Select');
    assert.equal(await page.locator('#drill1 .p00-tense-btn').count(), 20, 'all ten Drill 1 items have Present/Past controls');
    const addedDr1 = [
      { options: ['samui', 'tsumetai'], correct: 'samui', wrong: 'tsumetai', note: "つめたい describes things you touch or drink, not weather or air temperature. Today's weather is cold but not hot, so choose さむい.", present: '今日は、寒いです。', past: '今日は、寒かったです。' },
      { options: ['samui', 'tsumetai'], correct: 'tsumetai', wrong: 'samui', note: "さむい describes cold weather or air temperature, not a person's personality.", present: 'おにいさんは、冷たい人です。', past: 'おにいさんは、冷たい人でした。' },
      { options: ['samui', 'tsumetai'], correct: 'tsumetai', wrong: 'samui', note: 'さむい describes cold weather or air temperature, not food or drinks.', present: 'このお茶は、冷たいです。', past: 'このお茶は、冷たかったです。' },
      { options: ['suzushii', 'tsumetai'], correct: 'tsumetai', wrong: 'suzushii', note: 'すずしい describes pleasant, cool air or weather, not drinks.', present: 'このお酒は、冷たいです。', past: 'このお酒は、冷たかったです。' },
      { options: ['kakkoii', 'suzushii'], correct: 'kakkoii', wrong: 'suzushii', note: 'すずしい means "cool" in terms of air temperature, not stylish or attractive.', present: 'そのがくせいは、かっこいいです。', past: 'そのがくせいは、かっこよかったです。' },
      { options: ['sono_hito', 'sono_tokei'], correct: 'sono_tokei', wrong: 'sono_hito', note: 'ふるい means "old" for things or objects, not for people.', present: 'そのとけいは、古いです。', past: 'そのとけいは、古かったです。' }
    ];
    for (const [offset, item] of addedDr1.entries()) {
      const index = offset + 4;
      const select = page.locator('#drill1 .p00-p53-select').nth(index);
      assert.deepEqual(await select.locator('option').evaluateAll(nodes => nodes.slice(1).map(node => node.value)), item.options, `Drill 1 item ${index + 1} has the specified Select options`);
      await select.selectOption(item.wrong);
      assert.equal((await page.locator('#drill1 .p00-p53-note').nth(index).textContent()).replace(/^NOTE\s*/u, ''), item.note, `Drill 1 item ${index + 1} displays its exact wrong-choice Note`);
      await select.selectOption(item.correct);
      assert.equal(await page.locator('#drill1 .p00-p53-note').nth(index).isVisible(), true, `Drill 1 item ${index + 1} retains its Note after selecting the correct choice`);
      await page.locator('#drill1 .p00-tense-btn[data-tense="present"]').nth(index).click();
      assert.equal(await page.evaluate(i => window.practice00State.rowsFor(0)[i][0].text, index), item.present, `Drill 1 item ${index + 1} builds its Present model`);
      await page.locator('#drill1 .p00-tense-btn[data-tense="past"]').nth(index).click();
      assert.equal(await page.evaluate(i => window.practice00State.rowsFor(0)[i][0].text, index), item.past, `Drill 1 item ${index + 1} builds its Past model`);
      const judgment = await page.evaluate(i => { const row=window.practice00State.rowsFor(0)[i][0]; return window.practice00State.evaluateAnswer(row.text,row); }, index);
      assert.equal(judgment, 'accepted', `Drill 1 item ${index + 1} accepts its generated Past model`);
    }

    assert.equal(await page.locator('#drill2 .p00-p53-select').first().locator('option').count(), 7, 'Drill 2 has six adverbs plus placeholder');
    await page.selectOption('#drill2 .p00-p53-select', 'amari');
    assert.equal(await page.locator('#drill2 .p81-controls .drill-listen-btn').first().isDisabled(), false, 'Drill 2 speaker activates after a Select choice');
    assert.equal(await page.locator('#drill2 .p81-controls .drill-record-btn').first().isDisabled(), false, 'Drill 2 microphone activates after a Select choice');
    await page.click('#drill2 .p00-tense-btn[data-tense="past"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(1)[0][0].text), 'その時、あまり楽しくなかったです。', 'Drill 2 negative adverb selects negative past');
    await page.selectOption('#drill2 .p00-p53-select', 'totemo');
    await page.click('#drill2 .p00-tense-btn[data-tense="present"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(1)[0][0].text), '今、とても楽しいです。', 'Drill 2 positive adverb selects present affirmative');

    assert.deepEqual(await page.locator('#drill3 .p81-example-row .tense-badge').evaluateAll(nodes => nodes.map(node => node.textContent.trim())), ['Present', 'Past'], 'Drill 3 example A rows have tense badges');
    assert.equal(await page.locator('#drill3 .p00-p53-select').count(), 0, 'Drill 3 has no adjective Select');
    assert.equal(await page.locator('#drill3 .p81-card').count(), 5, 'Drill 3 excludes the Ex3 picture pair and has five remaining practice pairs');
    assert.equal(await page.locator('#drill3 .p81-card .drill-cue-cell').evaluateAll(nodes => nodes.some(node => node.innerText.includes('え'))), false, 'Drill 3 does not repeat the Ex3 picture cue');
    assert.equal(await page.locator('#drill3 .p81-card').first().locator('.recording-table tr').count(), 3, 'Drill 3 uses one Q row and two independent A rows like P0.0 Dr9');
    assert.deepEqual(await page.locator('#drill3 .p81-card').first().locator('.drill-cue-cell').evaluateAll(nodes => nodes.map(node => node.innerText.replace(/\s+/g, ' ').trim())), ['それ / どんな / へや', 'くらい / へや', 'くろい / へや'], 'Drill 3 displays both similar adjective cues in separate fixed rows using L5-controlled kana');
    await page.click('#drill3 .p00-tense-btn[data-tense="past"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(2)[0][1].text), '暗い部屋でした。', 'Drill 3 first fixed answer uses selected tense');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(2)[0][2].text), '黒い部屋でした。', 'Drill 3 second fixed answer uses same selected tense');
    assert.equal(await page.evaluate(() => { const state=window.practice00State; return state.matchesAnswer('暗い部屋でした。',state.rowsFor(2)[0][1])&&state.matchesAnswer('黒い部屋でした。',state.rowsFor(2)[0][2]); }), true, 'Drill 3 accepts each model in its own answer row');
    assert.equal(await page.locator('#drill3 .drill-cue-cell .tooltip-wrap').count() > 0, true, 'Drill 3 noun cue has tooltip');
    const qaStarts = await page.locator('#drill3 .p81-card').first().locator('.p53-qa-cue-body').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().left)));
    assert.equal(qaStarts.length, 3, 'Drill 3 Q and both A rows have cue bodies');
    assert.equal(new Set(qaStarts).size, 1, 'Drill 3 Q and both A cue bodies start in the same column');
    assert.equal(await page.locator('#drill3 .p81-card').first().locator('.p81-controls .p00-qa-choice-slot').count(), 3, 'Drill 3 reserves the P0.0 Dr9 action slot on Q and both A rows');
    const dr3SpeakerStarts = await page.locator('#drill3 .p81-card').first().locator('.drill-listen-btn').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().left)));
    assert.equal(dr3SpeakerStarts.length, 3, 'Drill 3 has a speaker on Q and both A rows');
    assert.equal(new Set(dr3SpeakerStarts).size, 1, 'Drill 3 Q and both A speakers align like P0.0 Dr9');

    const unsupportedCueKanji = await page.evaluate(() => {
      const allowed = new Set([...`一二三四五六七八九十百千万円時日本人月火水木金土曜上下中半山川元気天私今田女男見行食飲`]);
      const visibleJapanese = [...document.querySelectorAll('.practice53-page .drill-cue-cell, .practice53-page .p81-example-row .p81-model')].map(node => node.innerText);
      return [...new Set(visibleJapanese.join('').match(/[\u3400-\u9fff]/gu)||[])].filter(char => !allowed.has(char));
    });
    assert.deepEqual(unsupportedCueKanji, [], 'P5.3 cues and completed Example models use only the approved L5 kanji set');

    assert.equal(await page.locator('#drill4 .p81-card').first().locator('.recording-table tr').count(), 2, 'Drill 4 exercise has Q and Y/N response rows');
    assert.equal(await page.locator('#drill4 .p81-card').first().locator('.p81-controls .p00-qa-choice-slot').count(), 2, 'Drill 4 places tense and Y/N controls in the recording action column like P0.0 Dr10');
    assert.equal(await page.locator('#drill4 .p81-card').first().locator('.drill-cue-cell .answer-choice').count(), 0, 'Drill 4 Y/N buttons do not remain in the cue column');
    const dr4ControlStarts = await page.locator('#drill4 .p81-card').first().locator('.p00-qa-choice-slot').evaluateAll(nodes => nodes.map(node => Math.round(node.getBoundingClientRect().left)));
    assert.equal(dr4ControlStarts.length, 2, 'Drill 4 question and response have aligned control slots');
    assert.equal(dr4ControlStarts[0], dr4ControlStarts[1], 'Drill 4 question tense and response Y/N controls start together like P0.0 Dr10');
    assert.equal(await page.locator('#drill4 .yn-segmented-control').count(), 9, 'Drill 4 has one Y/N segment per item');
    assert.equal(await page.locator('#drill4 .drill-cue-cell .tooltip-wrap').count() > 0, true, 'Drill 4 cue words have vocabulary tooltips');
    await page.click('#drill4 .p81-card .answer-choice[data-answer="yes"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(3)[0][1].text), '簡単です。難しくないです。', 'Drill 4 affirmative response');
    await page.click('#drill4 .p81-card .answer-choice[data-answer="no"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(3)[0][1].text), '簡単じゃないです。難しいです。', 'Drill 4 negative response');
    await page.click('#drill4 .p81-card .p00-tense-btn[data-tense="past"]');
    assert.equal(await page.evaluate(() => window.practice00State.rowsFor(3)[0][1].text), '簡単じゃなかったです。難しかったです。', 'Drill 4 Past response');

    for (const width of [600, 1000, 1440]) {
      for (const colorScheme of ['light', 'dark']) {
        await page.setViewportSize({ width, height: 1000 });
        await page.emulateMedia({ colorScheme });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert.ok(overflow <= 0, `${colorScheme}/${width}px horizontal overflow: ${overflow}px`);
      }
    }
    assert.deepEqual(errors, [], 'no JavaScript page errors');
    console.log('PASS: practice53-stage1 (content, tense, select, Y/N, tooltip, and responsive checks)');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
