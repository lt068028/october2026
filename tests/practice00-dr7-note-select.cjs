#!/usr/bin/env node
'use strict';

// Focused regression checks for P0.0 Drill 7 note retention and negative Select.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const { chromium } = require('playwright');
const MIME = {'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};

function server() {
 return new Promise(resolve=>{
  const s=http.createServer((req,res)=>{
   const pathname=decodeURIComponent((req.url||'/').split('?')[0]);
   const file=path.resolve(ROOT,'.'+(pathname==='/'?'/practice0.0.html':pathname));
   if(!file.startsWith(ROOT+path.sep)){res.writeHead(403).end();return;}
   fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':MIME[path.extname(file)]||'application/octet-stream'}).end(data);});
  });
  s.listen(0,'127.0.0.1',()=>resolve({s,url:`http://127.0.0.1:${s.address().port}`}));
 });
}
function check(value,label){assert.ok(value,label);}

(async()=>{
 const executablePath=process.env.CHROMIUM_PATH||'/usr/bin/chromium';
 const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
 const {s,url}=await server();let count=0;
 try{
  for(const pickerMode of ['native-or-base','forced-fallback']){
   for(const colorScheme of ['light','dark']){
    for(const width of [600,800,1440]){
     const context=await browser.newContext({viewport:{width,height:900},colorScheme});
     if(pickerMode==='forced-fallback')await context.addInitScript(()=>{const original=CSS.supports.bind(CSS);CSS.supports=(...args)=>args[0]==='appearance'&&args[1]==='base-select'?false:original(...args);});
     const page=await context.newPage(),errors=[];
     page.setDefaultTimeout(5000);
     console.log(`checking ${pickerMode}/${colorScheme}/${width}`);
     page.on('pageerror',e=>errors.push(e.message));
     await page.goto(`${url}/practice0.0.html`,{waitUntil:'domcontentloaded'});
     const select=page.locator('#drill7 select.p00-p53-select');
     await select.waitFor();
     const picker=await select.evaluate(e=>e.classList.contains('p00-base-select'));
     if(pickerMode==='forced-fallback')check(!picker,`fallback enhancement absent ${colorScheme}/${width}`);
     else check(picker===await page.evaluate(()=>CSS.supports('appearance','base-select')&&CSS.supports('selector(::picker(select))')),`enhancement matches feature support ${colorScheme}/${width}`);
     const optionTexts=await select.locator('option').allTextContents();
     check(optionTexts[1].includes('⊖')&&optionTexts[2].includes('⊖'),`both options include negative marker ${pickerMode}/${colorScheme}/${width}`);count++;
     const outside=await page.locator('#drill7 .p96-neg-symbol').count();check(outside===0,`no duplicate external negative glyph ${pickerMode}/${colorScheme}/${width}`);count++;
     const widths=await select.evaluate(e=>({width:e.getBoundingClientRect().width,scroll:e.scrollWidth,client:e.clientWidth,selected:e.selectedOptions[0]?.textContent,tip:e.getAttribute('aria-describedby')}));
     check(widths.width>0&&widths.width+1>=widths.scroll,`Select fits its content ${pickerMode}/${colorScheme}/${width}: ${JSON.stringify(widths)}`);count++;
     const help=page.locator('#drill7 .p00-dr7-neg-trigger'),tip=page.locator('#p00-dr7-neg-tip');
     await help.hover();check(await tip.isVisible(),`tooltip visible on hover ${pickerMode}/${colorScheme}/${width}`);count++;
     await page.mouse.move(0,0);await help.focus();check(await tip.isVisible(),`tooltip visible on focus ${pickerMode}/${colorScheme}/${width}`);count++;
     await help.click();check(await tip.isVisible()&&await help.evaluate(e=>e.parentElement.classList.contains('p00-tip-open')),`tooltip toggles for touch/click ${pickerMode}/${colorScheme}/${width}`);count++;

     await select.selectOption('atsui');check(await page.locator('#drill7 .p00-p53-note').isVisible(),`atsui immediately shows note ${pickerMode}/${colorScheme}/${width}`);count++;
     await page.locator('#drill7 select.p00-p53-select').selectOption('atatakai');check(await page.locator('#drill7 .p00-p53-note').isVisible(),`note persists after valid selection ${pickerMode}/${colorScheme}/${width}`);count++;
     const align=await page.evaluate(()=>{const a=document.querySelector('#drill7 .recording-result').getBoundingClientRect(),n=document.querySelector('#drill7 .p00-p53-note').getBoundingClientRect();return Math.abs(a.left-n.left)<1;});
     check(align,`note aligned with result region ${pickerMode}/${colorScheme}/${width}`);count++;
     check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`no horizontal overflow ${pickerMode}/${colorScheme}/${width}`);count++;

     // Reload to establish the initially valid-selection path without a preexisting note.
     await page.reload({waitUntil:'domcontentloaded'});
     await page.locator('#drill7 select.p00-p53-select').selectOption('atatakai');
     check(await page.locator('#drill7 .p00-p53-note').count()===0,`valid selection alone does not show note ${pickerMode}/${colorScheme}/${width}`);count++;
     await page.locator('#drill7 .drill-listen-btn').click();
     check(await page.locator('#drill7 .p00-p53-note').count()===0,`model playback alone does not show note ${pickerMode}/${colorScheme}/${width}`);count++;
     const save=await page.evaluate(()=>{const a=window.practice00State,r=a.rowsFor(6)[0][0],key=a.keyFor(r);a.saved.set(key,{raw:'   ',url:null,modelText:r.text,style:r.style,question:r.question,answerCandidates:[...(r.answerRule?.accepted||[])]});a.showResult(key);return {key,raw:a.saved.get(key).raw};});
     check(save.raw==='   '&&await page.locator('#drill7 .p00-p53-note').count()===0,`empty STT stays hidden and raw preserved ${pickerMode}/${colorScheme}/${width}`);count++;
     const raw='四月は、暖かくないです';
     const savedRaw=await page.evaluate(raw=>{const a=window.practice00State,r=a.rowsFor(6)[0][0],key=a.keyFor(r);a.saved.set(key,{raw,url:null,modelText:r.text,style:r.style,question:r.question,answerCandidates:[...(r.answerRule?.accepted||[])]});a.showResult(key);return a.saved.get(key).raw;},raw);
     check(savedRaw===raw&&await page.locator('#drill7 .p00-p53-note').isVisible(),`nonempty raw STT shows note and preserves raw ${pickerMode}/${colorScheme}/${width}`);count++;
     for(const mode of ['hiragana','kanji']){
      await page.locator(`#scriptModeControl [data-value="${mode}"]`).click();
      check(await page.locator('#drill7 .p00-p53-note').isVisible(),`note retained after ${mode} rerender ${pickerMode}/${colorScheme}/${width}`);count++;
      const currentTexts=await page.locator('#drill7 select.p00-p53-select option').allTextContents();
      check(currentTexts[2].includes('⊖'),`complete ${mode} option remains ${pickerMode}/${colorScheme}/${width}`);count++;
     }
     await page.locator('#drill5Container .drill-cue-button').click();
     check(await page.locator('#drill7 select.p00-p53-select option').nth(2).textContent().then(t=>t.includes('⊖')),`English cue option retains marker ${pickerMode}/${colorScheme}/${width}`);count++;
     check(errors.length===0,`no page errors ${pickerMode}/${colorScheme}/${width}: ${errors.join('; ')}`);count++;
     await context.close();
    }
   }
  }
  console.log(`PASS practice00-dr7-note-select: ${count} checks`);
 }finally{await browser.close();s.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
