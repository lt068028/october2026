// Browser coverage of the Practice 7.3 clipboard and saved-result contract.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
let checks = 0;
function eq(actual, expected, label) {
  assert.deepEqual(actual, expected, label);
  checks++;
}
async function settle(page) {
  await page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
const copy = (page, drill) => page.locator(`.p73-copy-area[data-drill-index="${drill}"] .p73-copy-button`);

(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  try {
    const context = await b.newContext({timezoneId:'America/Los_Angeles'});
    const p = await context.newPage({viewport:{width:1440,height:1100}});
    const errors = [];
    p.on('pageerror', error => errors.push(error.message));
    await p.addInitScript(() => {
      window.copied = [];
      window.denyCopy = false;
      Object.defineProperty(navigator, 'clipboard', {value:{
        async writeText(text) {
          if (window.denyCopy) throw Error('Denied');
          window.copied.push(text);
        }
      }});
    });
    const types = {'.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.html':'text/html'};
    await p.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.hostname !== 'copy.test') return route.abort();
      const file = path.join(root, url.pathname);
      return fs.existsSync(file)
        ? route.fulfill({path:file, contentType:types[path.extname(file)]})
        : route.fulfill({status:404, body:''});
    });
    await p.goto('http://copy.test/practice7.3.html');
    await settle(p);
    await p.clock.setFixedTime(new Date('2026-11-09T00:30:00Z'));
 eq(await p.locator('.p73-copy-area').count(),4,'one Copy per recorded drill');
 for (const drill of [0,1,2,3]) eq(await copy(p,drill).isDisabled(),true,'empty drill '+drill);
 await p.evaluate(()=>{
   const {saved,render}=window.practice73State;
   const entry=(raw,status,acceptedTexts=[])=>({raw,status,acceptedTexts});
   saved.set('0-0-0',entry('えーと、私は読みます。','mismatch',['私は本を読みます。']));
   saved.set('0-0-1',entry('えーと、','mismatch'));
   saved.set('p73-qa-0-q',entry('質問？','accepted'));
   saved.set('p73-qa-0-yes',entry('はい、途中','incomplete'));
   saved.set('p73-qa-0-no',entry('いいえ、返答','accepted'));
   saved.set('1-0-0',entry('三番の質問？','accepted'));
   saved.set('2-0-0',entry('四番の質問？','accepted'));
   render();
 });await settle(p);
 const latest=()=>p.evaluate(()=>copied.at(-1));
 await copy(p,0).click();let text=await latest();
 eq(text.includes('えーと、私は＿読みます。'),true,'missing marker in raw STT');
 eq(text.includes('Drill 2:'),false,'D1 excludes later drills');
 await copy(p,1).click();text=await latest();
 eq(text.includes('質問？'),true,'D2 includes saved question');
 eq(/はい、途中|いいえ、返答/u.test(text),false,'D2 excludes unselected replies');
 eq(text.includes('Drill 1:'),true,'D2 includes D1 results');
 const choice=answer=>p.locator('#practice73QuestionSection .p73-question-card').first().locator('.answer-choice[data-answer="'+answer+'"]');
 for(const answer of ['yes','no']){
   await choice(answer).click();await settle(p);await copy(p,1).click();text=await latest();
   eq(text.includes(answer==='yes'?'👣 はい、途中':'✅ いいえ、返答'),true,'selected reply '+answer);
   eq(text.includes(answer==='yes'?'いいえ、返答':'はい、途中'),false,'hidden reply '+answer);
 }
 await copy(p,3).click();text=await latest();
 eq([...text.matchAll(/Practice 7\.3 — Drill (\d):/g)].map(match=>match[1]),['1','2','3','4'],'cumulative ordering');
 eq([...text.matchAll(/2026-11-08/g)].length,4,'same local date');
 for(const width of [600,1440])for(const theme of ['light','dark']){
   await p.setViewportSize({width,height:900});await p.emulateMedia({colorScheme:theme});await settle(p);
   for(const drill of [0,1,2,3]){
     const geometry=await copy(p,drill).evaluate(button=>{
       const area=button.parentElement, rect=button.getBoundingClientRect();
       return area.previousElementSibling.matches('.drill-row')&&rect.right<=innerWidth&&Math.abs(rect.right-area.getBoundingClientRect().right)<1;
     });
     eq(geometry,true,'Copy aligned '+drill+'/'+width+'/'+theme);
   }
 }
 await p.locator('#speechStyleControl [data-value="informal"]').click();await settle(p);
 eq(await p.locator('#practice73QuestionSection .example-response-row').evaluateAll(rows=>rows.map(row=>row.lastElementChild.textContent.trim())),['勉強していた。','勉強していなかった。'],'Informal models omit response words');
 eq(await p.locator('.p73-copy-area').count(),4,'rerender keeps exactly four Copy areas');
 await p.evaluate(()=>{denyCopy=true;});await copy(p,2).click();
 eq(await copy(p,2).locator('span').textContent(),'Copy my sentences','clipboard rejection leaves label');
 eq(errors,[],'no runtime errors');
 console.log('PASS Copy 7.3',checks);
  } finally {
    await b.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
