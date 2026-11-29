// Practice 9.6 Drill 3: models, speech styles, answer contract, state and audio.
const {chromium}=require('playwright');
const fs=require('fs');
const path=require('path');
const assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const audio=fs.readFileSync(path.join(__dirname,'audio-relay.cjs'),'utf8');
const mock=audio.slice(audio.indexOf('function mock()'),audio.indexOf('(async()=>'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];let checks=0;
 const eq=(actual,expected,label)=>{assert.deepEqual(actual,expected,label);checks++;};
 page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript('('+mock.trim()+')();');
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.copiedText=text;}}}));
 await page.emulateMedia({colorScheme:'light'});
 await page.route('http://p96.test/**',route=>{
  const file=path.join(root,new URL(route.request().url()).pathname);
  if(!fs.existsSync(file))return route.fulfill({status:404,body:''});
  const body=fs.readFileSync(file);
  const type=file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html';
  return route.fulfill({body,contentType:type});
 });
 await page.goto('http://p96.test/practice9.6.html');
 eq(errors,[],'no initial runtime errors');
 eq(await page.locator('h1').textContent(),'Practice 9.6','page title');
 eq(await page.locator('#drill3 .p96-card').count(),4,'four Drill 3 cue sets');
 eq(await page.locator('.p96-example-section .p96-model-text').allTextContents(),[
  'きのう、コーヒーを、飲みませんでしたね。今日は、もう、飲みましたか。',
  'いいえ、まだ、飲んでいません。'
 ],'Example displays the exact supplied Formal model');
 eq(await page.locator('#drill3 .p96-negative-marker').count(),8,'each Q/A cue has one negative SVG marker');
 eq(await page.locator('.p96-example-section .p96-negative-marker').count(),2,'Example Q/A negative marker positions');
 eq(await page.locator('#drill3 [data-row="d3-q"] .p96-negative-marker').count(),1,'Drill 3 Q cue has one marker at the first negative verb');
 eq(await page.locator('#drill3 [data-row="d3-a"] .p96-negative-marker').count(),1,'Drill 3 A cue has one marker after its verb');
 const markerColor=await page.locator('#drill3 [data-row="d3-q"] .p96-negative-marker path').first().evaluate(el=>getComputedStyle(el).stroke);
 eq(markerColor,'rgb(225, 29, 72)','negative SVG marker uses the existing semantic-negative color token');
 eq(await page.locator('.p96-model-text').evaluateAll(es=>es.every(el=>!/[\[\]]/.test(el.textContent))),true,'highlight brackets are not printed');
 eq(await page.locator('#drill3 [data-row="d3-q"] .p96-cue-words').textContent(), 'きのう / ジム / うんどう / する / 今日 / もう / する','Drill 3 Q cue order is retained without printing the marker glyph');
 eq(await page.locator('#drill3 [data-row="d3-a"] .p96-cue-words').textContent(), 'いいえ / まだ / うんどうする','Drill 3 A cue order is retained');
 eq(await page.locator('#drill3 .drill-record-btn').count(),8,'only the four Drill 3 Q/A pairs have recording controls');
 eq(await page.locator('.p96-example-section .drill-record-btn').count(),0,'Example is model/TTS only');

 const formalListen=page.locator('.p96-example-section [data-row="ex-a"] .drill-listen-btn');
 await formalListen.click();
 eq(await page.evaluate(()=>t.spoken.at(-1)?.text),'いいえ、まだ、飲んでいません。','Formal model TTS matches the supplied model');
 await page.evaluate(()=>t.spoken.at(-1).onend?.());
 const formalChecks=await page.evaluate(()=>{
  const s=window.practice96State,d1=s.drills[0],d2=s.drills[1];
  return [
   s.evaluateAnswer('まだです。',d1,'a'),
   s.evaluateAnswer('いいえ、まだ、飲んでいません。',d1,'a'),
   s.evaluateAnswer('いいえ。',d1,'a'),
   s.evaluateAnswer('いいえ、まだ、飲んで',d1,'a'),
   s.evaluateAnswer('はい、もう、飲みました。',d1,'a'),
   s.evaluateAnswer('まだ、さんぽしていません。',d2,'a'),
   s.evaluateAnswer('きのう、コーヒーを、飲みませんでしたね。今日は、もう、飲みましたか。',s.example,'q'),
   s.evaluateAnswer('きのう、コーヒーを、飲みませんでしたね。今日は、もう',s.example,'q'),
   s.evaluateAnswer('きのう、コーヒーを、飲みましたね。今日は、もう、飲みましたか。',s.example,'q')
  ];
 });
 eq(formalChecks,['accepted','accepted','incomplete','incomplete','mismatch','accepted','accepted','incomplete','mismatch'],'Formal answer contract distinguishes Accepted / Incomplete / Mismatch for Q and A');

 await page.locator('#speechStyleControl [data-value="informal"]').click();
 eq(await page.locator('.p96-example-section .p96-model-text').allTextContents(),[
  'きのう、コーヒーを、飲まなかったね。今日は、もう、飲んだ？',
  'ううん、まだ、飲んでいない。'
 ],'Informal model uses ううん and plain forms');
 const informal=await page.evaluate(()=>{
  const s=window.practice96State,d1=s.drills[0];
  return [s.evaluateAnswer('まだです。',d1,'a'),s.evaluateAnswer('ううん、まだ、飲んでいない。',d1,'a'),s.evaluateAnswer('いいえ、まだ、飲んでいません。',d1,'a')];
 });
 eq(informal,['accepted','accepted','mismatch'],'Informal accepts the registered short and style-matched full answers only');
 const informalListen=page.locator('.p96-example-section [data-row="ex-a"] .drill-listen-btn');
 await informalListen.click();
 eq(await page.evaluate(()=>t.spoken.at(-1)?.text),'ううん、まだ、飲んでいない。','Informal model TTS matches the Informal display');
 await page.evaluate(()=>t.spoken.at(-1).onend?.());

 await page.locator('#speechStyleControl [data-value="casual"]').click();
 eq(await page.locator('.p96-example-section .p96-model-text').allTextContents(),[
  'きのう、コーヒーを、飲まなかったね。今日は、もう、飲んだ？',
  'ううん、まだ、飲んでないよ。'
 ],'Casual model uses ううん, contracted progressive and よ');
 const casual=await page.evaluate(()=>{
  const s=window.practice96State,d2=s.drills[1];
  return [s.evaluateAnswer('まださんぽしてないよ。',d2,'a'),s.evaluateAnswer('まださんぽしていない。',d2,'a'),s.evaluateAnswer('まだ、さんぽして',d2,'a')];
 });
 eq(casual,['accepted','accepted','incomplete'],'Casual accepts contracted and uncontracted matching progressive forms');

 const colors=await page.evaluate(()=>{
  const q=document.querySelector('.p96-example-section [data-row="ex-q"] .semantic-negative');
  const a=document.querySelector('.p96-example-section [data-row="ex-a"] .grammar-highlight');
  const n=document.querySelector('.p96-example-section [data-row="ex-a"] .semantic-negative');
  const probe=document.createElement('span');
  probe.style.color='var(--semantic-negative-color)';document.body.append(probe);
  const negativeToken=getComputedStyle(probe).color;
  probe.style.color='var(--grammar-highlight-color)';
  const grammarToken=getComputedStyle(probe).color;
  probe.remove();
  return {negativeToken,grammarToken,
   qText:q?.textContent,qColor:q?getComputedStyle(q).color:'',qWeight:q?getComputedStyle(q).fontWeight:'',
   aText:a?.textContent,aColor:a?getComputedStyle(a).color:'',aWeight:a?getComputedStyle(a).fontWeight:'',
   nText:n?.textContent,nColor:n?getComputedStyle(n).color:'',nWeight:n?getComputedStyle(n).fontWeight:''
  };
 });
 eq(colors,{
  negativeToken:'rgb(225, 29, 72)',grammarToken:'rgb(245, 127, 23)',
  qText:'なかった',qColor:'rgb(225, 29, 72)',qWeight:'700',
  aText:'まだ',aColor:'rgb(245, 127, 23)',aWeight:'700',
  nText:'でない',nColor:'rgb(225, 29, 72)',nWeight:'700'
 },'highlight classes use the existing semantic color tokens and bold weight');
 await page.emulateMedia({colorScheme:'dark'});
 const darkTokenMatch=await page.evaluate(()=>{
  const q=document.querySelector('.p96-example-section [data-row="ex-q"] .semantic-negative');
  const a=document.querySelector('.p96-example-section [data-row="ex-a"] .grammar-highlight');
  const probe=document.createElement('span');document.body.append(probe);
  probe.style.color='var(--semantic-negative-color)';const negative=getComputedStyle(probe).color;
  probe.style.color='var(--grammar-highlight-color)';const grammar=getComputedStyle(probe).color;probe.remove();
  return getComputedStyle(q).color===negative&&getComputedStyle(a).color===grammar;
 });
 eq(darkTokenMatch,true,'dark theme emphasis follows the existing color tokens');
 await page.emulateMedia({colorScheme:'light'});

 // The model TTS text is the displayed model text for the selected style.
 const casualListen=page.locator('.p96-example-section [data-row="ex-a"] .drill-listen-btn');
 await casualListen.click();
 eq(await page.evaluate(()=>t.spoken.at(-1)?.text),'ううん、まだ、飲んでないよ。','Casual model TTS matches the model display');
 await page.evaluate(()=>t.spoken.at(-1).onend?.());

 // Record a Q and an A with the mocked browser audio APIs, preserving their raw STT.
 await page.locator('#toggleRecordMode').uncheck();
 await page.locator('#togglePlaybackMode').uncheck();
 const record = async (key, transcript) => {
  const count=await page.evaluate(()=>t.recognitions.length);
  await page.locator('[data-row="'+key+'"] .drill-record-btn').click();
  await page.waitForFunction(n=>t.recognitions.length>n,count);
  await page.waitForTimeout(350);
  await page.evaluate(text=>{
   const result=[{transcript:text}];result.isFinal=true;
   t.recognitions.at(-1).onresult({resultIndex:0,results:[result]});
  },transcript);
  await page.locator('[data-row="'+key+'"] .stop-btn-active').click();
  await page.waitForFunction(k=>window.practice96State.saved.has(k),key);
 };
 const rawQ='  きのう、コーヒーを、飲まなかったね。今日は、もう、飲んだ？  ';
 const rawA='  まだです。  ';
 await record('d1-q',rawQ);
 await record('d1-a',rawA);
 eq(await page.evaluate(()=>['d1-q','d1-a'].map(k=>window.practice96State.saved.get(k).status)),['accepted','accepted'],'Q and A recording results are graded');
 eq(await page.evaluate(()=>['d1-q','d1-a'].map(k=>window.practice96State.saved.get(k).raw)),[rawQ,rawA],'raw STT is stored unchanged');

 const before=await page.evaluate(()=>JSON.stringify(['d1-q','d1-a'].map(k=>window.practice96State.saved.get(k))));
 await page.locator('#scriptModeControl [data-value="hiragana"]').click();
 await page.locator('#speechStyleControl [data-value="formal"]').click();
 eq(await page.evaluate(()=>JSON.stringify(['d1-q','d1-a'].map(k=>window.practice96State.saved.get(k)))),before,'Script Mode and Speech Style changes preserve raw STT and saved judgement data');

 await page.locator('#copy96Button').click();
 await page.waitForFunction(()=>Boolean(window.copiedText));
 const copied=await page.evaluate(()=>window.copiedText);
 eq(copied.includes(rawQ)&&copied.includes(rawA),true,'Copy includes the saved raw STT');
 eq(copied.includes('きのう / コーヒー'),false,'Copy excludes cue text');
 eq(copied.includes('1. ✅ Q:')&&copied.includes('2. ✅ A:'),true,'Copy prefixes each saved Q/A item with its saved judgment marker');
 eq(await page.locator('#copy96Button').isEnabled(),true,'Copy is enabled when this Drill has saved STT');
 const modelButton=page.locator('#drill3 [data-row="d1-q"] .drill-listen-btn');
 await modelButton.click();
 await page.locator('#copy96Button').click();
 eq(await modelButton.evaluate(el=>el.classList.contains('is-playing')),true,'Copy does not stop or reset model playback');
 await page.evaluate(()=>t.spoken.at(-1).onend?.());

 const audioCount=await page.evaluate(()=>t.audios.length);
 await page.locator('[data-row="d1-a"] .play-recording-btn').click();
 await page.waitForFunction(n=>t.audios.length>n,audioCount);
 eq(await page.locator('[data-row="d1-a"] .play-recording-btn').evaluate(el=>el.classList.contains('is-playing')),true,'saved STT recording audio plays');
 await page.evaluate(()=>t.audios.at(-1).onended?.());
 await page.waitForFunction(()=>!document.querySelector('[data-row="d1-a"] .play-recording-btn')?.classList.contains('is-playing'));

 for (const width of [600,900,1440]) {
  await page.setViewportSize({width,height:1000});
  await page.waitForTimeout(100);
  const layout=await page.evaluate(()=>({
   width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
   cards:[...document.querySelectorAll('.p96-card')].map(card=>card.scrollWidth<=card.clientWidth+2)
  }));
  eq(layout.scrollWidth<=layout.width+2&&layout.cards.every(Boolean),true,'PC/tablet layout fits at '+width+'px');
 }
 await page.setViewportSize({width:1440,height:1000});

 // Hover and keyboard-focus behavior; Escape closes only the focus-opened tooltip.
 const vocab=page.locator('#drill3 [data-row="d1-q"] .tooltip-wrap').first();
 eq(await vocab.locator('.tooltip-tip .p96-tip-ja').textContent(),'きのう','Tooltip Japanese is on the upper line');
 eq(await vocab.locator('.tooltip-tip .p96-tip-en').textContent(),'yesterday','Tooltip English is on the lower line');
 await vocab.hover();
 eq(await vocab.locator('.tooltip-tip').evaluate(el=>getComputedStyle(el).visibility),'visible','Mouse Hover opens the vocabulary tooltip');
 await page.keyboard.press('Escape');
 eq(await vocab.locator('.tooltip-tip').evaluate(el=>getComputedStyle(el).visibility),'visible','Escape does not close a Mouse Hover tooltip');
 await page.mouse.move(0,0);
 await vocab.focus();
 await page.keyboard.press('Shift+Tab');
 await page.keyboard.press('Tab');
 eq(await vocab.evaluate(el=>el===document.activeElement),true,'Tab key focuses the vocabulary tooltip target');
 await page.keyboard.press('Escape');
 eq(await vocab.evaluate(el=>el.getAttribute('data-tip-suppressed')),'true','Escape suppresses a Tab-Focus tooltip');
 await vocab.evaluate(el=>el.blur());

 const touch=await browser.newPage({viewport:{width:900,height:1000},hasTouch:true,isMobile:true});
 await touch.addInitScript('('+mock.trim()+')();');
 await touch.route('http://p96touch.test/**',route=>{
  const file=path.join(root,new URL(route.request().url()).pathname);
  if(!fs.existsSync(file))return route.fulfill({status:404,body:''});
  return route.fulfill({body:fs.readFileSync(file),contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'});
 });
 await touch.goto('http://p96touch.test/practice9.6.html');
 const touchTip=touch.locator('#drill3 .p96-cue-words .tooltip-wrap').first();
 await touchTip.tap();
 eq(await touchTip.evaluate(el=>el.classList.contains('tap-tip-open')) ,true,'Touch opens a vocabulary tooltip');
 await touchTip.tap();
 eq(await touchTip.evaluate(el=>el.classList.contains('tap-tip-open')),false,'Touch retap closes the same vocabulary tooltip');

 eq(errors,[],'desktop runtime errors');
 await touch.close();
 await browser.close();
 console.log('PASS Practice 9.6 Drill 3:',checks,'checks');
})().catch(error=>{console.error(error.stack||error);process.exit(1);});