const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const audio = fs.readFileSync(path.join(__dirname, 'audio-relay.cjs'), 'utf8');
const mock = audio.slice(audio.indexOf('function mock()'), audio.indexOf('(async()=>'));

let checks = 0;
function eq(actual, expected, label) {
    assert.deepEqual(actual, expected, label);
    checks++;
}
function ok(val, label) {
    assert.ok(val, label);
    checks++;
}

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
        args: ['--no-sandbox']
    });
    try {
        const context = await browser.newContext({ timezoneId: 'America/Los_Angeles' });
        const page = await context.newPage({ viewport: { width: 1440, height: 1100 } });
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));

        await page.addInitScript('(' + mock.trim() + ')();');
        await page.addInitScript(() => {
            window.copied = [];
            window.denyCopy = false;
            Object.defineProperty(navigator, 'clipboard', {
                value: {
                    writeText: async (text) => {
                        if (window.denyCopy) throw new Error('Denied');
                        window.copied.push(text);
                    }
                }
            });
        });

        await page.route('**/*', route => {
            const u = new URL(route.request().url());
            if (u.hostname !== 'copy22.test') return route.abort();
            const f = path.join(root, u.pathname);
            return route.fulfill({
                status: fs.existsSync(f) ? 200 : 404,
                body: fs.existsSync(f) ? fs.readFileSync(f) : '',
                contentType: f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.png') ? 'image/png' : 'text/html'
            });
        });

        await page.goto('http://copy22.test/practice2.2.html');
        await page.waitForFunction(() => document.readyState === 'complete');
        await page.clock.setFixedTime(new Date('2026-11-16T03:00:00Z'));

        const copyButtons = page.locator('.p22-copy-button');
        eq(await copyButtons.count(), 5, 'One Copy button for each of Drills 1–5');
        const drill5 = page.locator('#drill5Container');
        const drill5Button = drill5.locator('.p22-copy-button');
        const checkDrill5Placement = async () => {
            eq(await drill5Button.count(), 1, 'Drill 5 has one Copy button');
            const siblings = await drill5Button.evaluate(button => {
                const area = button.parentElement;
                return [area.previousElementSibling?.matches('.drill-row'), area.nextElementSibling?.matches('.drill-cue-panel')];
            });
            eq(siblings, [true, true], 'Drill 5 Copy sits between the last question card and the cue panel');
        };
        await checkDrill5Placement();
        for (const mode of ['Pronouns', 'Adjectives']) {
            await drill5.getByRole('button', { name: mode, exact: true }).click();
            await checkDrill5Placement();
        }

        // 説明文・ヘルプテキスト
        const helpTexts = await page.locator('.p22-copy-help').allTextContents();
        eq(helpTexts.length, 5, 'Five Copy help elements');
        helpTexts.forEach((text, i) => {
            eq(text, 'Copy your drill results to review or share.', `help text for Drill ${i + 1}`);
        });

        // 初期状態で disabled であること
        for (let i = 0; i < 5; i++) {
            eq(await copyButtons.nth(i).isDisabled(), true, `Drill ${i + 1} button disabled initially`);
        }

        // 結果未入力の状態でクリックしてもクリップボードAPIが呼ばれないこと
        await copyButtons.first().click({ force: true });
        const copiedInitial = await page.evaluate(() => window.copied.length);
        eq(copiedInitial, 0, 'No clipboard write when clicked while disabled');

        // 結果を投入
        await page.evaluate(() => {
            practice2State.describeSet = 0; // Drill 1 Set 1
            practice2State.savedResults['p22_statements_s0_B_0'] = {
                rawTranscript: 'そのかばんは三千円です',
                isCorrect: true,
                audioOnly: false
            };
            practice2State.savedResults['p22_statements_s0_A_1'] = {
                rawTranscript: 'このかばんは千円です',
                isCorrect: true,
                audioOnly: false
            };
            practice2State.savedResults['p22_statements_s0_B_2'] = {
                rawTranscript: 'あのかばんは四千円です',
                isCorrect: false,
                audioOnly: false
            };

            practice2State.priceDialogueSet = 0; // Drill 2 Set 1
            practice2State.savedResults['p22_price_s0_A_0_q'] = {
                rawTranscript: 'このかばんはいくらですか',
                isCorrect: true,
                audioOnly: false
            };
            practice2State.savedResults['p22_price_s0_A_0_r'] = {
                rawTranscript: 'そのかばんは千円です',
                isCorrect: true,
                audioOnly: false
            };

            practice2State.choosingSet = 0; // Drill 3 Set 1
            practice2State.savedResults['p22_food_s0_A_0_q'] = {
                rawTranscript: 'どのおにぎりが百円ですか',
                isCorrect: true,
                audioOnly: false
            };
            practice2State.savedResults['p22_food_s0_A_0_r'] = {
                rawTranscript: 'そのおにぎりです',
                isCorrect: true,
                audioOnly: false
            };

            practice2State.peopleConversationSet = 0; // Drill 4 Set 1
            practice2State.savedResults['p22_people_mixed_q_0'] = {
                rawTranscript: 'その人はだれですか',
                isCorrect: true,
                audioOnly: false
            };
            practice2State.savedResults['p22_people_mixed_r_0'] = {
                rawTranscript: 'メアリーさんです',
                isCorrect: true,
                audioOnly: false
            };

            for (const [key, rawTranscript] of [
                ['p22_statements_s1_B_0', 'その時計は三千円です'],
                ['p22_price_s1_A_0_q', 'この時計はいくらですか'],
                ['p22_food_s1_A_0_q', 'どのお弁当が百円ですか'],
                ['p22_people_relations_q_0', 'その人はだれの先生ですか'],
                ['p22_people_classmate_r_2', 'スーさんのクラスメートです']
            ]) {
                practice2State.savedResults[key] = { rawTranscript, isCorrect: true };
            }
            renderAll();
        });
        await page.waitForTimeout(100);

        // ボタンが有効化されたか確認
        for (let i = 0; i < 4; i++) {
            eq(await copyButtons.nth(i).isEnabled(), true, `Drill ${i + 1} button enabled with results`);
        }

        eq(await drill5Button.isDisabled(), true, 'Drill 5 remains disabled when only Drills 1–4 have results');

        await page.evaluate(() => {
            practice2State.savedResults.p22_d5_adjective_1_q = { rawTranscript: '　 ', isCorrect: true };
            practice2State.savedResults.p22_d5_pronoun_2_r = { rawTranscript: 'Audio-only transcript', audioOnly: true };
            practice2SyncRecordingUI();
        });
        eq(await drill5Button.isDisabled(), true, 'Blank and audio-only results do not enable Drill 5');
        await page.evaluate(() => {
            Object.assign(practice2State.savedResults, {
                p22_d5_adjective_0_q: { rawTranscript: 'えーと Xさんの傘は、どの傘ですか？', isCorrect: true },
                p22_d5_adjective_0_r: { rawTranscript: '　 あの傘です。  ', isCorrect: true },
                p22_d5_pronoun_1_q: { rawTranscript: 'Yさんの傘はどれですか。', isCorrect: true },
                p22_d5_pronoun_1_r: { rawTranscript: 'それです', isCorrect: false }
            });
            renderAll();
        });
        eq(await drill5Button.isEnabled(), true, 'Drill 5 enables with saved STT');
        await drill5.getByRole('button', { name: 'Pronouns', exact: true }).click();
        await checkDrill5Placement();
        eq(await drill5Button.isEnabled(), true, 'Drill 5 stays enabled after mode switch');

        // アイコン要素が含まれていること
        const iconInfo = await copyButtons.first().evaluate(btn => {
            const svg = btn.querySelector('svg');
            return { hasSvg: Boolean(svg), className: svg?.getAttribute('class') };
        });
        ok(iconInfo.hasSvg, 'Copy button has svg icon');
        ok(iconInfo.className.includes('p22-copy-icon'), 'Copy icon has p22-copy-icon class');

        // Drill 1 のコピー実行
        await copyButtons.nth(0).click();
        const copiedTexts = await page.evaluate(() => window.copied);
        eq(copiedTexts.length, 1, '1 text copied');
        const expectedHeader1 = 'Practice 2.2 — Drill 1: この・その・あの＋Noun — この・その・あの・どの — 2026-11-15';
        ok(copiedTexts[0].startsWith(expectedHeader1), 'Drill 1 header correct');
        ok(copiedTexts[0].includes('1. Y: ✅ そのかばんは三千円です'), 'Drill 1 entry 1 correct with Y speaker');
        ok(copiedTexts[0].includes('2. X: ✅ このかばんは千円です'), 'Drill 1 entry 2 correct with X speaker');
        ok(copiedTexts[0].includes('3. Y: 🔥 あのかばんは四千円です'), 'Drill 1 entry 3 correct with Y speaker and cross mark');
        ok(copiedTexts[0].endsWith('1. Y: ✅ その時計は三千円です'), 'Drill 1 includes the nonselected set');
        eq(copiedTexts[0].split('\n').length, 5, 'Drill 1 includes both sets once');

        // クリック直後にラベルが Copied になること
        eq(await copyButtons.nth(0).locator('span').textContent(), 'Copied', 'Label changed to Copied');
        eq(await copyButtons.nth(1).locator('span').textContent(), 'Copy my sentences', 'Drill 2 label unchanged');

        // 2秒タイマーの検証
        await page.clock.fastForward(1000);
        eq(await copyButtons.nth(0).locator('span').textContent(), 'Copied', 'Still Copied at 1.0s');
        await page.clock.fastForward(1100);
        eq(await copyButtons.nth(0).locator('span').textContent(), 'Copy my sentences', 'Reverted to Copy my sentences at 2.1s');

        // 連続クリックとタイマーリセットの検証
        await copyButtons.nth(0).click();
        await page.clock.fastForward(1000);
        eq(await copyButtons.nth(0).locator('span').textContent(), 'Copied', 'Copied at 1s');
        await copyButtons.nth(0).click();
        await page.clock.fastForward(1500);
        eq(await copyButtons.nth(0).locator('span').textContent(), 'Copied', 'Still Copied after reset');
        await page.clock.fastForward(600);
        eq(await copyButtons.nth(0).locator('span').textContent(), 'Copy my sentences', 'Reverted after 2s from second click');

        const expectedBlocks = [
            copiedTexts[0],
            ['Practice 2.2 — Drill 2: いくらですか — この・その・あの・どの — 2026-11-15',
                '1. Q: ✅ このかばんはいくらですか', '1. A: ✅ そのかばんは千円です', '1. Q: ✅ この時計はいくらですか'].join('\n'),
            ['Practice 2.2 — Drill 3: どの＋Noun — この・その・あの・どの — 2026-11-15',
                '1. Q: ✅ どのおにぎりが百円ですか', '1. A: ✅ そのおにぎりです', '1. Q: ✅ どのお弁当が百円ですか'].join('\n'),
            ['Practice 2.2 — Drill 4: だれ for people, instead of どれ for object — この・その・あの・どの — 2026-11-15',
                '1. Q: ✅ その人はだれですか', '1. A: ✅ メアリーさんです', '1. Q: ✅ その人はだれの先生ですか', '3. A: ✅ スーさんのクラスメートです'].join('\n'),
            ['Practice 2.2 — Drill 5: どの＋Noun / どれ for objects — この・その・あの・どの — 2026-11-15',
                'Adjectives', '1. Q: ✅ えーと Xさんの傘は、どの傘ですか？', '1. A: ✅ あの傘です。',
                'Pronouns', '2. Q: ✅ Yさんの傘はどれですか。', '2. A: 🔥 それです'].join('\n')
        ];
        for (let drill = 2; drill <= 5; drill++) {
            await copyButtons.nth(drill - 1).click();
            const copied = await page.evaluate(() => window.copied.at(-1));
            eq(copied, expectedBlocks.slice(0, drill).join('\n\n'),
                `Drill ${drill} copies cumulative local-date blocks in order, including nonselected sets and excluding later drills and ineligible rows`);
        }

        await page.evaluate(() => {
            practice2State.priceDialogueSet = 1;
            delete practice2State.savedResults.p22_price_s1_A_0_q;
            renderAll();
        });
        eq(await copyButtons.nth(1).isEnabled(), true, 'Drill 2 enables with its own results in the nonselected set');
        await page.evaluate(() => {
            delete practice2State.savedResults.p22_price_s0_A_0_q;
            delete practice2State.savedResults.p22_price_s0_A_0_r;
            renderAll();
        });
        eq(await copyButtons.nth(1).isDisabled(), true, 'Drill 2 stays disabled when only other drills have results');
        await drill5Button.click();
        eq(await page.evaluate(() => window.copied.at(-1)),
            expectedBlocks.filter((_, index) => index !== 1).join('\n\n'),
            'Drill 5 omits the empty Drill 2 block and retains the saved source text without translations');

        await page.evaluate(() => {
            practice2State.startingRow = 'p22_statements_s0_B_0';
            practice2SyncRecordingUI();
        });
        eq(await drill5Button.isDisabled(), true, 'Drill 5 disabled while preparing to record');
        await page.evaluate(() => {
            activeRecognitionSession = { rowKey: 'p22_statements_s0_B_0', manual: false };
            practice2State.startingRow = null;
            practice2SyncRecordingUI();
        });
        eq(await drill5Button.isDisabled(), true, 'Drill 5 disabled while recording');
        await page.evaluate(() => {
            activeRecognitionSession = null;
            practice2SyncRecordingUI();
        });
        eq(await drill5Button.isEnabled(), true, 'Drill 5 re-enabled after recording');

        eq(errors.length, 0, 'No page errors');
        console.log(`tests/copy22.cjs passed (${checks} checks)`);
    } finally {
        await browser.close();
    }
})();
