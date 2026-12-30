// Focused real-browser Copy tests. Recorder events are mocked; no acoustic claims.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const audio=fs.readFileSync(path.join(__dirname,'audio-relay.cjs'),'utf8');const mock=audio.slice(audio.indexOf('function mock()'),audio.indexOf('(async()=>'));
let checks=0;function eq(actual,expected,label){assert.deepEqual(actual,expected,label);checks++;}
async function settle(p){await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));}
const copy=(p,kind)=>p.locator('.p72-copy-area[data-copy-kind="'+kind+'"] .p72-copy-button');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});try{
 const c=await b.newContext({timezoneId:'America/Los_Angeles'}),p=await c.newPage({viewport:{width:1440,height:1100}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript('('+mock.trim()+')();');await p.addInitScript(()=>{window.copied=[];window.denyCopy=false;Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.denyCopy)throw Error('Denied');window.copied.push(text);}}});});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='copy.test')return r.abort();const f=path.join(root,u.pathname);return r.fulfill({status:fs.existsSync(f)?200:404,body:fs.existsSync(f)?fs.readFileSync(f):'',contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.png')?'image/png':'text/html'});});
 await p.goto('http://copy.test/practice7.2.html');await settle(p);await p.clock.setFixedTime(new Date('2026-11-09T00:30:00Z'));
 eq(await p.locator('.p72-copy-area').count(),2,'only two recording Drills get Copy');eq(await copy(p,'main').isDisabled(),true,'main empty');eq(await copy(p,'qa').isDisabled(),true,'QA empty');
 await p.locator('#speechStyleControl [data-value="informal"]').click();
 const models=await p.locator('.example-response-row').evaluateAll(rows=>rows.map(row=>row.lastElementChild.textContent.trim()));
 eq(models.length===2 && models.every(text=>text&&!/^(はい|いいえ)、/u.test(text)),true,'Informal examples omit response words');
 const answerCases=await p.evaluate(()=>{
   const yes=practice72AnswerContext('p72_d2_0_yes','着ている。','','informal');
   const no=practice72AnswerContext('p72_d2_0_no','着ていない。','','informal');
   const know=practice72AnswerContext('p72_d2_4_no','知りません。','','formal');
   const phone=practice72AnswerContext('p72_d2_3_yes','はい、覚えています。','','formal');
   return [
     ['はい、着ている。',yes], ['いいえ、着ている。',yes], ['いや、着ていない。',no],
     ['はい、着ていない。',no], ['いいえ、知りません。',know], ['いいえ、知らない。',know], ['知っていません。',know],
     ['私は家の電話番号は覚えています。',phone], ['家の電話番号が覚えています。',phone]
   ].map(([raw,context])=>classifyPractice72Answer(raw,context).judgment);
 });
 eq(answerCases,['accepted','mismatch','accepted','mismatch','accepted','mismatch','mismatch','accepted','mismatch'],'real P7.2 candidate generation and particles');
 await p.locator('#speechStyleControl [data-value="formal"]').click();
 for(const width of [1440,375])for(const theme of ['light','dark']){await p.setViewportSize({width,height:1100});await p.emulateMedia({colorScheme:theme});await settle(p);
 const data=await p.locator('.p72-copy-area').evaluateAll(es=>es.map(e=>{const b=e.querySelector('button'),s=e.querySelector('svg'),r=e.getBoundingClientRect(),v=b.getBoundingClientRect();return {outside:!e.closest('.drill-row'),last:e.previousElementSibling===[...e.parentElement.querySelectorAll(':scope > .drill-row')].at(-1),right:Math.abs(v.right-r.right)<1,fits:v.x>=0&&v.right<=innerWidth+1,label:b.textContent,helper:e.querySelector('.p72-copy-help').textContent,svg:[s.getAttribute('width'),s.getAttribute('height'),s.getAttribute('viewBox'),s.getAttribute('aria-hidden'),s.querySelector('path')?.getAttribute('fill'),s.classList.contains('fluent-icon-clipboard')]};}));
 for(const a of data){eq(a.outside&&a.last&&a.right&&a.fits,true,'outside last card/right aligned '+width+'/'+theme);eq(a.label,'Copy my sentences','label');eq(a.helper,'Copy your drill results to review or share.','helper');eq(a.svg,['20','20','0 0 24 24','true','currentColor',true],'Microsoft Fluent clipboard SVG and decoration');}
 }
 await p.evaluate(()=>{const result=(raw,isCorrect)=>({rawTranscript:raw,modelText:'モデルです。',expectedText:'モデルです。',isCorrect});Object.assign(practice7State.savedResults,{
 p7_drill_past_0:{rawTranscript:'  誤答、そのまま？  ',isCorrect:false},p7_drill_perf_0:result('状態　原文。',true),p7_drill_past_1:result(' \t ',false),
 p72_d2_0_q:result('質問　原文？',true),p72_d2_0_yes:{...result('はい　原文。',false),status:'incomplete'},p72_d2_0_no:result('いいえ　原文。',true),p72_d2_1_no:result('非表示の答え',true),outside_drill:result('他のDrillの原文',true)});renderAll();});await settle(p);
 eq(await copy(p,'main').isEnabled(),true,'main transcripts enable');eq(await copy(p,'qa').isEnabled(),true,'question alone enables QA');
 await copy(p,'main').click();let text=await p.evaluate(()=>copied.at(-1));eq(text,'Practice 7.2 — Drill 1: Compare Past & Present State — ～ました／～から～ています — 2026-11-08\n1. Past: 🔥   誤答、そのまま？  \n1. Present State: ✅ 状態　原文。','raw STT/markers/order/local date and Drill boundary');
 await copy(p,'qa').click();eq(await p.evaluate(()=>copied.at(-1)),text+'\n\nPractice 7.2 — Drill 2: Ask and answer — Present State — ～ていますか — 2026-11-08\n1. Q: ✅ 質問　原文？','no unselected answers');
 const choose=answer=>p.locator('#practice72QuestionSection > .drill-row').first().locator('.answer-choice[data-answer="'+answer+'"]');
 for(const answer of ['yes','no','yes']){await choose(answer).click();await settle(p);await copy(p,'qa').click();text=await p.evaluate(()=>copied.at(-1));eq(text.endsWith(answer==='yes'?'1. A: 👣 はい　原文。':'1. A: ✅ いいえ　原文。'),true,'only displayed '+answer+' answer');eq(text.includes(answer==='yes'?'いいえ　原文。':'はい　原文。'),false,'hidden answer excluded');}
 await p.evaluate(()=>{ practice7State.views.p72_d2_0_no = practice7State.views.p72_d2_0_yes; });
 eq(await p.evaluate(()=>!!practice7State.views.p72_d2_0_yes&&!!practice7State.views.p72_d2_0_no),true,'stale view registry fixture exercises selection filtering');
 const saved=await p.evaluate(()=>JSON.stringify(practice7State.savedResults));
 for(const [id,value]of [['scriptModeControl','hiragana'],['hintModeControl','paren'],['speechStyleControl','casual'],['scriptModeControl','kanji'],['speechStyleControl','formal']]){await p.locator('#'+id+' [data-value="'+value+'"]').click();await settle(p);eq(await p.locator('.p72-copy-area').count(),2,'no duplicate controls after '+id);await copy(p,'main').click();eq(await p.evaluate(()=>copied.at(-1)), 'Practice 7.2 — Drill 1: Compare Past & Present State — ～ました／～から～ています — 2026-11-08\n1. Past: 🔥   誤答、そのまま？  \n1. Present State: ✅ 状態　原文。','display mode never changes raw copy');}
 await p.locator('#practice7EnglishCueButton').click();await settle(p);eq(await p.locator('.p72-copy-area').count(),2,'English cue toggle has no third Copy');eq(await p.evaluate(()=>JSON.stringify(practice7State.savedResults)),saved,'rerenders preserve saved results');
 await p.evaluate(()=>{practice7State.startingRow='pending';practice7SyncRecordingUI();});eq(await copy(p,'main').isDisabled(),true,'pending microphone locks main');eq(await copy(p,'qa').isDisabled(),true,'pending microphone locks QA');
 const count=await p.evaluate(()=>copied.length);await p.evaluate(()=>document.querySelector('.p72-copy-button').dispatchEvent(new MouseEvent('click',{bubbles:true})));eq(await p.evaluate(()=>copied.length),count,'handler rejects busy dispatch');await p.evaluate(()=>{practice7State.startingRow=null;practice7SyncRecordingUI();});
 // Exercise the recorder's own start/stop and processResult hooks.
 await p.evaluate(()=>{const a=document.querySelector('#togglePlaybackMode'),r=document.querySelector('#toggleRecordMode');if(a.checked)a.click();if(r.checked)r.click();t.speaking=true;[...document.querySelectorAll('#drill1List button')].find(b=>/^(?:🎙️|⏺️)?とる/.test(b.textContent)&&!b.disabled).click();});await p.waitForTimeout(350);
 eq(await copy(p,'main').isDisabled(),true,'active recording locks main');eq(await copy(p,'qa').isDisabled(),true,'active recording locks QA');await p.evaluate(()=>{const r=t.recognitions.at(-1),result=[{transcript:'録音の原文です。'}];result.isFinal=true;r.onresult?.({resultIndex:0,results:[result]});r.onspeechstart?.();});await p.locator('.stop-btn-active:not(:disabled)').click();await p.waitForFunction(()=>!document.querySelector('.p72-copy-area[data-copy-kind="main"] .p72-copy-button')?.disabled,{timeout:5000});await settle(p);
 eq(await copy(p,'main').isEnabled(),true,'recorder completion refreshes Copy');await copy(p,'main').click();eq((await p.evaluate(()=>copied.at(-1))).replaceAll('＿','').includes('録音の原文です。'),true,'new recorder raw transcript copied');
 eq(await p.locator('.p72-copy-status').count(),0,'independent status element retired');
 eq(await copy(p,'main').locator('span').textContent(),'Copied','main button becomes Copied');
 eq(await copy(p,'qa').locator('span').textContent(),'Copy my sentences','qa button unaffected');
 await p.clock.fastForward(2100);
 eq(await copy(p,'main').locator('span').textContent(),'Copy my sentences','main button reverts after 2s');
 await copy(p,'main').click();
 await p.clock.fastForward(1000);
 eq(await copy(p,'main').locator('span').textContent(),'Copied','main button still Copied at 1s');
 await copy(p,'main').click();
 await p.clock.fastForward(1500);
 eq(await copy(p,'main').locator('span').textContent(),'Copied','main button still Copied 1.5s after consecutive click');
 await p.clock.fastForward(600);
 eq(await copy(p,'main').locator('span').textContent(),'Copy my sentences','main button reverts 2.1s after consecutive click');
 await p.evaluate(()=>denyCopy=true);await copy(p,'main').click();eq(await copy(p,'main').locator('span').textContent(),'Copy my sentences','clipboard failure keeps button label');
 await p.evaluate(()=>{denyCopy=false;practice7State.savedResults={};renderAll();});await settle(p);eq(await copy(p,'main').isDisabled(),true,'clearing results disables main');eq(await copy(p,'qa').isDisabled(),true,'clearing results disables QA');
 await p.evaluate(()=>{
   practice7State.savedResults.p7_drill_past_0={rawTranscript:'えーと、',isCorrect:false};
   renderAll();
 });await settle(p);
 eq(await copy(p,'main').isDisabled(),true,'legacy filler-only row cannot enable Copy');
 await p.evaluate(()=>{
   practice7State.savedResults.p7_drill_perf_0={
     rawTranscript:'えーと、私は読みます。',status:'mismatch',style:'formal',acceptedTexts:['私は本を読みます。']
   };
   renderAll();
 });await settle(p);
 await copy(p,'main').click();
 text=await p.evaluate(()=>copied.at(-1));
 eq(text.split('\n').at(-1),'1. Present State: 🔥 えーと、私は＿読みます。','Copy projects missing position into raw STT');
 eq(errors,[],'no runtime errors');await p.locator('.p72-copy-area').first().screenshot({path:'/tmp/copy72-mobile.png'});console.log('PASS Copy 7.2',checks);
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
