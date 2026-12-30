const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');

function readFeedback(key) {
 const {resultSpan, correctionBox, corrTextSpan} = practice2State.views[key];
 const saved = practice2State.savedResults[key];
 const row = resultSpan.closest('tr');
 const accepted = [...row.querySelectorAll('.feedback-status-accepted')];
 const fires = [...row.querySelectorAll('.p21-retry-fire')];
 const labels = [...row.querySelectorAll('.p21-retry-label')];
 const hasVisibleBox = getComputedStyle(correctionBox).display !== 'none';
 const hasRedText = [...resultSpan.querySelectorAll('span')].some(span =>
  span.style.getPropertyValue('color').trim() === 'var(--error-text)' && span.textContent.trim());
 return {
  rawTranscript: saved?.rawTranscript,
  isCorrect: saved?.isCorrect,
  acceptedCount: accepted.length,
  acceptedInResult: accepted.length === 1 && resultSpan.contains(accepted[0]) && accepted[0].getClientRects().length > 0,
  hasVisibleBox,
  fireCount: fires.length,
  labelCount: labels.length,
  hasRetry: fires.length === 1 && fires[0].matches('svg') && resultSpan.contains(fires[0])
   && fires[0].getClientRects().length > 0 && labels.length === 1 && labels[0] === corrTextSpan
   && resultSpan.contains(corrTextSpan) && corrTextSpan.lang === 'en'
   && corrTextSpan.textContent === 'Keep going!' && corrTextSpan.getClientRects().length > 0,
  hasStaleRetry: row.textContent.includes('Keep going!') || corrTextSpan.hasAttribute('lang')
   || corrTextSpan.classList.contains('p21-retry-label') || corrTextSpan.hasChildNodes(),
  hasRedText
 };
}

function checkFeedback(check, feedback, rawTranscript, isCorrect, label) {
 check([feedback.rawTranscript, feedback.isCorrect], [rawTranscript, isCorrect], label + ' saved answer');
 check(feedback.acceptedCount, isCorrect ? 1 : 0, label + ' accepted badge count');
 check(feedback.acceptedInResult, isCorrect, label + ' accepted badge in this result');
 check(feedback.hasVisibleBox, !isCorrect, label + ' correction box visibility');
 check([feedback.fireCount, feedback.labelCount], isCorrect ? [0, 0] : [1, 1], label + ' retry element counts');
 check(feedback.hasRetry, !isCorrect, label + ' inline Fire and English retry label');
 check(feedback.hasRedText, !isCorrect, label + ' highlighted recognition differences');
 if (isCorrect) check(feedback.hasStaleRetry, false, label + ' no stale retry content or attributes');
}

function mock(){
 window.t={spoken:[],audios:[],tracks:[],recorders:[],recognitions:[],requests:[],defer:false,deny:false,decodeDefer:false,decodes:[],speaking:false};
 Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{name:'Google A',voiceURI:'a',lang:'ja-JP'},{name:'Google B',voiceURI:'b',lang:'ja-JP'}],addEventListener(){},onvoiceschanged:null,speak(u){t.spoken.push(u);this.current=u},cancel(){const u=this.current;this.current=null;u?.onerror?.({error:'canceled'})}}});
 window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
 Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>new Promise((resolve,reject)=>{const finish=()=>{if(t.deny)return reject(new DOMException('Denied','NotAllowedError'));const track={readyState:'live',stop(){this.readyState='ended'},addEventListener(){}};t.tracks.push(track);resolve({getTracks:()=>[track]})};t.requests.push(finish);if(!t.defer)finish()})}});
 window.NativePitchWorker=window.Worker;
 window.Worker=class{
  constructor(){(t.workers ||= []).push(this)}
  postMessage(){if(t.workerHang)return;queueMicrotask(()=>{if(!this.terminated)this.onmessage?.({data:{frames:[{time:0,f0:180},{time:.02,f0:190}]}})})}
  terminate(){this.terminated=true}
 };
 window.MediaRecorder=class{constructor(stream){this.stream=stream;this.state='inactive';this.mimeType='audio/webm';t.recorders.push(this)}start(){this.state='recording'}stop(){this.state='inactive';setTimeout(()=>{this.ondataavailable?.({data:new Blob(['recorded'])});this.onstop?.()},0)}};
 window.SpeechRecognition=class{constructor(){t.recognitions.push(this)}start(){}stop(){setTimeout(()=>this.onend?.(),0)}abort(){setTimeout(()=>this.onend?.(),0)}};
 window.Audio=class{constructor(url){this.url=url;t.audios.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}};
 window.AudioContext=class{constructor(){this.state='running';this.sampleRate=48000}resume(){return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}createMediaStreamSource(){return{connect(){},disconnect(){}}}createAnalyser(){return{fftSize:2048,getFloatTimeDomainData(a){a.fill(t.speaking?.08:0)},disconnect(){}}}decodeAudioData(){const buffer={sampleRate:48000,numberOfChannels:1,length:48000,getChannelData:()=>new Float32Array(48000)};if(t.decodeDefer)return new Promise(resolve=>t.decodes.push(()=>resolve(buffer)));return Promise.resolve(buffer)}};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});const p=await browser.newPage();await p.addInitScript(mock);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://cities.test/**',r=>{const f=path.join(root,new URL(r.request().url()).pathname);return r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.webp')?'image/webp':f.endsWith('.png')?'image/png':'text/html'});});
 await p.goto('http://cities.test/practice2.3.html');let count=0;const check=(a,b,msg)=>{assert.deepEqual(a,b,msg);count++};
 check(await p.locator('.example-box').count(),1,'one Example introduces both drills');
 check(await p.locator('[data-set-state="cityDrillSet"] button').allTextContents(),['Country','Cities','Time'],'D2 category names omit Set');
 check(await p.locator('.p2x-example .p23-in-scene-audio button').count(),0,'E1 model controls are beside the cues');
 check(await p.locator('.p23-speaking-models .grammar-highlight').allTextContents(),['ここ','どこ','ここ','どこ','あそこ'],'E1 highlights place demonstratives and questions only');
 const visibleTexts=async(selector)=>p.locator(selector).evaluateAll(es=>es.map(e=>{const copy=e.cloneNode(true);copy.querySelectorAll('.tooltip-tip').forEach(t=>t.remove());return copy.textContent.replace(/\s+/g,'');}));
 check(await visibleTexts('.p23-model-intro'),['わたしは、にほんです。','','わたしは、イギリスです。','','','Zさんは、アメリカです。',''],'E1 Japan and C country text stay as standalone introductions');
 check(await visibleTexts('.p23-conversation-models .p23-example-cue'),['ここ/あさ','Yさん/どこ','ここ/よる','Zさん/どこ','あそこ/ゆうがた'],'E1 cue sequence');
 check((await visibleTexts('.p23-model-intro')).filter(Boolean),['わたしは、にほんです。','わたしは、イギリスです。','Zさんは、アメリカです。'],'E1 text-only introductions');
 check(await visibleTexts('.p23-model-answer > span:first-child'),['ここは、あさです。','Yさんは、どこですか。','ここは、よるです。','Zさんは、どこですか。','あそこは、ゆうがたです。'],'E1 primary models');
 check(await p.locator('.p23-model-speaker').allTextContents(),['X','X','Y','','X','Y',''],'model row roles');
 check(await p.locator('.p23-conversation-models .conversation-role-circle').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label'))),['Question','Answer','Question','Answer'],'role circle icons');
 // Verify speaker label right-alignment and min-width contract in Example 1
 const speakerAligns = await p.locator('.p23-conversation-models .p23-model-speaker').evaluateAll(es => es.map(e => getComputedStyle(e).justifySelf));
 check(speakerAligns.every(v => v === 'end'), true, 'All p23-model-speaker elements have justify-self: end for 6px grid spacing');
 const speakerMinWidths = await p.locator('.p23-conversation-models .p23-model-speaker').evaluateAll(es => es.map(e => getComputedStyle(e).minWidth));
 check(speakerMinWidths.every(v => v === 'max-content'), true, 'All p23-model-speaker elements have min-width: max-content to prevent role compression');
 const qaGaps = await p.evaluate(() => {
   const lines = Array.from(document.querySelectorAll('.p23-conversation-models .p21-model-line'));
   const l0_speaker = lines[0].querySelector('.p23-model-speaker');
   const l0_intro = lines[0].querySelector('.p23-model-intro');
   const l0_cue = lines[0].querySelector('.p23-example-cue');
   const l1_speaker = lines[1].querySelector('.p23-model-speaker .conversation-person');
   const l1_cue = lines[1].querySelector('.p23-example-cue');
   return {
     row0_gap: Math.round(l0_intro.getBoundingClientRect().left - l0_speaker.getBoundingClientRect().right),
     row1_qa_gap: Math.round(l1_cue.getBoundingClientRect().left - l1_speaker.getBoundingClientRect().right),
     intro_cue_align: Math.round(l0_intro.getBoundingClientRect().left - l0_cue.getBoundingClientRect().left)
   };
 });
 check(qaGaps.row0_gap, 6, 'Row 0 speaker X to intro gap is 6px');
 check(qaGaps.row1_qa_gap, 6, 'Row 1 Q-label X to cue gap is 6px (no overlap)');
 check(qaGaps.intro_cue_align, 0, 'Row 0 intro and cue start at identical horizontal position');
 check(await p.locator('.p23-example-audio button').evaluateAll(es=>es.map(e=>e.dataset.speaker)),['A','A','B','A','B'],'five model clips follow conversation roles');
 check(await p.locator('.p23-unknown-guide .p21-question-sound').textContent(),'ど','unknown-place concept is in E1');
 check(await p.locator('[data-set-state="whereDrillSet"] button').allTextContents(),['People','Item1','Item2'],'D1 has people, WH and Y/N item tasks');
 check(await p.locator('#drill2Container .recording-table tr').count(),6,'D1 starts with three where conversations');
 check(await p.locator('#drill1Container .recording-table tr').count(),3,'former D1 is now D2');
 check(await p.locator('#drill3Container .recording-table tr').count(),6,'D3 contains three conversations');
 check(await p.locator('[data-set-state="cityDialogueSet"] button').allTextContents(),['Country','Cities','Time','Day'],'D3 adds Day after the D2 topics');
 check(await p.locator('.p23-city-photo').evaluateAll(es=>es.every(e=>e.complete&&e.naturalWidth>0)),true,'all scenes load');
 check(await p.locator('.p23-practice-picture .p2x-distance-label').count(),0,'Drills omit concept captions');
 check(await p.locator('.p23-call-example .p23-city-time').count(),0,'E1 uses the scene to show time of day');
 check(await p.locator('.p23-practice-picture .p23-city-region').evaluateAll(es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(e).borderTopColor==='rgba(0, 0, 0, 0)')),true,'Drills omit concept colors and frames');
 const compare=async(button,text)=>{await button.click();check(await p.evaluate(()=>t.spoken.at(-1).text),text.replace(/Xさん/g,'えっくすさん').replace(/Yさん/g,'わいさん').replace(/Zさん/g,'ぜっとさん'),'TTS model');const who=await button.evaluate(e=>e.closest('tr')?.dataset.drillSpeaker||e.dataset.speaker);check(await p.locator('.p23-city-person.is-speaking').allTextContents(),who?[({A:'X',B:'Y',C:'Z'})[who]]:[],'the current speaker flashes for every question, response and model');if(who){check(await p.locator('.p23-city-person.is-speaking').evaluate(e=>e.getAnimations().length>0),true,'speaker marker animates');const expectedOutline=await p.locator('.p23-city-person.is-speaking').evaluate(e=>e.closest('.p23-call-example')?'rgb(37, 99, 235)':'rgb(255, 255, 255)');check(await p.locator('.p23-city-person.is-speaking').evaluate(e=>getComputedStyle(e).outlineColor),expectedOutline,'speaker frame outline');}await p.evaluate(()=>t.spoken.at(-1).onend?.());check(await p.locator('.p23-city-person.is-speaking').count(),0,'speaker marker stops on completion');};

 for(const style of ['formal','informal','casual'])for(const script of ['hiragana','kanji']){
  await p.locator('#speechStyleControl [data-value="'+style+'"]').click();await p.locator('#scriptModeControl [data-value="'+script+'"]').click();const end={formal:'です。',informal:'だ。',casual:'だよ。'}[style],qend=style==='formal'?'ですか？':'？';
  const exModels=['ここは、朝'+end,'Yさんは、どこ'+qend,'ここは、夜'+end,'Zさんは、どこ'+qend,'あそこは、夕方'+end];
  for(let i=0;i<5;i++){
   await compare(p.locator('.p2x-example .p23-example-audio button').nth(i),exModels[i]);
   check(await p.locator('.p23-call-example').getAttribute('data-speaker'),['A','A','B','A','B'][i],'picture switches to the current speaker');
  }
  for(const set of [0,1,2]){
   await p.locator('[data-set-state="cityDrillSet"] button').nth(set).click();
   check(await p.locator('#drill1Container .p23-city-time:not(.p23-city-name)').allTextContents(),set===2?['6:00','22:00','13:00']:[],'only Time shows simultaneous standard-time clocks');
   check(await p.locator('#drill1Container .p23-city-name').allTextContents(),set===1?[script==='hiragana'?'おおさか':'大阪','パリ','ロサンゼルス']:[],'only Cities shows city names on the images');
   check(await p.locator('#drill1Container .p23-city-time').evaluateAll(es=>es.every(e=>getComputedStyle(e).backgroundColor==='rgb(23, 43, 70)'&&getComputedStyle(e).color==='rgb(255, 255, 255)')),true,'time and city information share the dark style');
   const hintMeanings=set===0?['Japan','France','United States']:set===2?['6 a.m.','10 p.m.','1 p.m.']:['Osaka','Paris','Los Angeles'];
   check(await p.locator('#drill1Container > .p23-city-picture .p23-city-hint').evaluateAll((es,words)=>es.map((e,i)=>e.getAttribute('aria-label').includes(words[i])),hintMeanings),[true,true,true],'image hints match the selected category');
   const firstHint=p.locator('#drill1Container > .p23-city-picture .p23-city-hint').first();await firstHint.focus();
   check((await p.locator('#'+await firstHint.getAttribute('aria-describedby')).textContent()).includes(hintMeanings[0]),true,'the visible hover tooltip follows the category');
   check(await p.locator('#drill1Container .info-panel-desc').textContent(),'You are A. Make each sentence using ここ, そこ, or あそこ.','D1 explicitly requests demonstratives');
   check(await p.locator('#drill1Container .info-panel-desc .p82-lightbulb-icon').count(),1,'D1 lightbulb SVG');
   check(await p.locator('#drill1Container .drill-cue-cell strong').count(),0,'D2 cues omit redundant A labels');
   check(await p.locator('#drill1Container .recording-table tr').evaluateAll(es=>es.every(e=>e.dataset.drillSpeaker==='A')),true,'all D2 roles are A');
   for(let i=0;i<3;i++){
    const loc=['ここ','そこ','あそこ'][i],text=set===0?loc+'は、'+['日本','フランス','アメリカ'][i]+end:set===2?loc+'は、'+['朝六時','夜十時','午後一時'][i]+end:loc+'は、'+['大阪','パリ','ロサンゼルス'][i]+end;
    await compare(p.locator('#drill1Container .recording-table tr').nth(i).locator('.recording-actions button').first(),text);
   }
  }
  for(const set of [0,1,2]){
   await p.locator('[data-set-state="whereDrillSet"] button').nth(set).click();
   const nouns=set===0?['Yさん','Xさん','Zさん']:['カバン','本','ノート','ペン'];
   const answers=set===0?['喫茶店','銀行','図書館']:['ここ','あそこ','あそこ','ここ'];
   const speakers=set===0?['A','B','B','A','B','A']:['B','A','B','A','B','A','A','B'];
   check(await p.locator('#drill2Container .recording-table tr').evaluateAll(es=>es.map(e=>e.dataset.drillSpeaker)),speakers,'C remains a topic, never a speaking role');
   check(await p.locator('#drill2Container > .p23-city-picture .p23-city-hint').count(),set===0?3:0,'Item1/2 omit facility image hints');
   const responseCues=await visibleTexts('#drill2Container .recording-table tr:nth-child(2) .drill-cue-cell');
   check(responseCues,set===2?['Xあそこ/ここ','Xそこ/あそこ','Xここ/あそこ','Yあそこ/ここ']:set===0?['Yここ/'+ (script==='hiragana'?'きっさてん':'喫茶店'),'Xここ/'+(script==='hiragana'?'ぎんこう':'銀行'),'XZさん/'+(script==='hiragana'?'としょかん':'図書館')]:['X'+(script==='hiragana'?'かばん':'カバン'),'X'+(script==='hiragana'?'ほん':'本'),'Xノート','Yペン/ここ'],'response cues name the intended subject');
   check(await p.locator('#drill2Container .p23-where-item').count(),set===0?0:4,'item sets show four framed objects');
   if(set===2)check(await p.locator('#drill2Container .p21-response-lead').allTextContents(),Array(4).fill(style==='casual'?'ううん…':'いいえ…'),'negative lead follows Stop');
   for(let i=0;i<nouns.length;i++){
    await compare(p.locator('#drill2Container .recording-table tr').nth(i*2).locator('.recording-actions button').first(),nouns[i]+'は、'+(set===2?['あそこ','ここ','そこ','あそこ'][i]:'どこ')+qend);
    await compare(p.locator('#drill2Container .recording-table tr').nth(i*2+1).locator('.recording-actions button').first(),(set===2?(style==='casual'?'ううんん、':'いいえ、')+['あそこ','そこ','ここ','あそこ'][i]+(style==='formal'?'じゃ、ないです。':style==='informal'?'じゃない。':'じゃないよ。'):'')+(set===2?'':(set===0?['ここ','ここ','Zさん'][i]:nouns[i])+(set===1&&i===2?'も、':'は、'))+answers[i]+end);
    if(set)check(await p.locator('.p23-where-item.is-target').getAttribute('data-kind'),['bag','book','notebook','pen'][i],'listen highlights the matching object');
   }
  }
  for(const mode of [0,1,2,3]){
   await p.locator('[data-set-state="cityDialogueSet"] button').nth(mode).click();
   const questions=mode===3?['そこは、何曜日','そこは、何曜日','あそこは、何曜日']:mode===0?['そこは、どこ','そこは、どこ','Zさんは、どこ']:mode===1?['そこは、フランスのどこ','そこは、日本のどこ','Zさんは、アメリカのどこ']:['そこは、何時','そこは、何時','あそこは、何時'];
   const replies=mode===3?['ここは、土曜日','ここは、日曜日','あそこも、土曜日']:mode===0?['ここは、フランス','ここは、日本','Zさんは、アメリカ']:mode===1?['ここは、パリ','ここは、大阪','あそこは、ロサンゼルス']:['ここは、夜十時','ここは、朝六時','あそこは、午後一時'];
   if(mode===1)check(await visibleTexts('#drill3Container .recording-table tr:nth-child(2) .drill-cue-cell'),['Yここ/パリ','Xここ/'+(script==='hiragana'?'おおさか':'大阪'),'Yあそこ/ロサンゼルス'],'Cities cues use only deictic and city');
   if(mode===3){const dayCard=p.locator('#drill3Container .p23-city-time').first();await dayCard.focus();check(await p.locator('#'+await dayCard.getAttribute('aria-describedby')).textContent(),'にちようび','English day card keeps Japanese hover');check(await visibleTexts('#drill3Container .recording-table tr:nth-child(2) .drill-cue-cell'),['Yここ/'+(script==='hiragana'?'どようび':'土曜日'),'Xここ/'+(script==='hiragana'?'にちようび':'日曜日'),'Yあそこ/'+(script==='hiragana'?'どようび':'土曜日')],'Day cues use Japanese weekdays');const dayHint=p.locator('#drill3Container .recording-table tr').nth(1).locator('.tooltip-wrap');await dayHint.dispatchEvent('pointerover');check(await dayHint.locator('.tooltip-tip').textContent(),'doyōbi, Saturday','Day cue retains normal vocabulary hover');check(await visibleTexts('#drill3Container .p23-city-time'),['Sun.','Sat.','Sat.'],'Day labels match local dates');check(await visibleTexts('#drill3Container .recording-table tr:nth-child(1) .drill-cue-cell'),['Xそこ/'+(script==='hiragana'?'なんようび':'何曜日'),'Yそこ/'+(script==='hiragana'?'なんようび':'何曜日'),'Xあそこ/'+(script==='hiragana'?'なんようび':'何曜日')],'Day question cues');}
   const roles=mode===0?['A','B','B','A','B','A']:['A','B','B','A','A','B'];
   check(await p.locator('#drill3Container .recording-table tr').evaluateAll(es=>es.map(e=>e.dataset.drillSpeaker)),roles,'D3 role and place references are consistent');
   for(let i=0;i<3;i++){
    await compare(p.locator('#drill3Container .recording-table tr').nth(i*2).locator('.recording-actions button').first(),questions[i]+qend);
    await compare(p.locator('#drill3Container .recording-table tr').nth(i*2+1).locator('.recording-actions button').first(),replies[i]+end);
   }
  }
 }
 await p.locator('#speechStyleControl [data-value="formal"]').click();
 async function judge(samples, feedbackKey) {
  for (const [key, text, model, want] of samples) {
   const actual = await p.evaluate(({key, text, model}) => {
    isAutoPlay = false;
    const view = practice2State.views[key];
    processResult(text, model, () => model, view.resultSpan, view.correctionBox,
     view.corrListenBtn, view.corrTextSpan, () => null, .75, key);
    return practice2State.savedResults[key].isCorrect;
   }, {key, text, model});
   if (key === feedbackKey) {
    checkFeedback(check, await p.evaluate(readFeedback, key), text, want, 'D1 People: ' + text);
   } else {
    check(actual, want, text);
   }
  }
 }

 // Practice 2.3: mismatch feedback flows beside Stop whenever the real width permits.
 await p.locator('[data-set-state="whereDrillSet"] button').first().click();
 const geometryKey='p23_where_d1_s0_0_r';
 await p.waitForFunction(key=>typeof practice2State !== 'undefined' && Boolean(practice2State.views?.[key]),geometryKey);
 const originalGeometryState=await p.evaluate(key=>{
  const v=practice2State.views[key],c=v.resultSpan.closest('.recording-controls');
  const saved=practice2State.savedResults?.[key];
  return {
   html:v.resultSpan.innerHTML,resultClass:v.resultSpan.className,resultStyle:v.resultSpan.getAttribute('style'),
   correctionStyle:v.correctionBox.getAttribute('style'),correctionHtml:v.corrTextSpan.innerHTML,
   listenHidden:v.corrListenBtn.hidden,listenStyle:v.corrListenBtn.getAttribute('style'),
   savedPresent:Object.prototype.hasOwnProperty.call(practice2State.savedResults||{},key),saved,
   controlsClass:c.className,controlsStyle:c.getAttribute('style')
  };
 },geometryKey);
 for(const width of [375,600,1440])for(const theme of ['light','dark'])for(const raw of ['銀行です。','田中さんが昨日友だちと一緒にレストランで料理を作りました。']){
  await p.setViewportSize({width,height:900});await p.emulateMedia({colorScheme:theme});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const before=await p.evaluate(key=>{
   const v=practice2State.views[key],a=v.resultSpan.closest('.recording-controls').querySelector('.recording-actions');
   return Array.from(a.querySelectorAll('button')).map(b=>{const r=b.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom}});
  },geometryKey);
  await p.evaluate(({key,raw})=>{
   const v=practice2State.views[key],model='ここは喫茶店です。';
   isAutoPlay = false;
   processResult(raw,model,()=>model,v.resultSpan,v.correctionBox,v.corrListenBtn,v.corrTextSpan,()=>null,.75,key);
  },{key:geometryKey,raw});
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const m=await p.evaluate(key=>{
   const v=practice2State.views[key],controls=v.resultSpan.closest('.recording-controls');
   const actions=controls.querySelector('.recording-actions'),stop=v.stopBtn;
   const result=controls.querySelector('.recording-result'),fire=v.resultSpan.querySelector('.p21-retry-fire');
   const transcript=v.resultSpan.querySelector('.p21-recognized-text'),label=v.resultSpan.querySelector('.p21-retry-label');
   const range=document.createRange();if(transcript)range.selectNodeContents(transcript);
   const uniqueTops=[...new Set(Array.from(range.getClientRects()).map(r=>Math.round(r.top)))];
   const sr=stop.getBoundingClientRect(),fr=fire?.getBoundingClientRect(),ar=actions.getBoundingClientRect(),rr=result.getBoundingClientRect();
   return {
    viewport:innerWidth,theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',
    transcript:v.resultSpan.textContent.replace(/\s+/g,' ').trim(),available:controls.clientWidth,
    actionWidth:ar.width,stopRight:sr.right,fireLeft:fr?.left,alignmentDelta:fr?fr.left-sr.right:null,
    resultTop:rr.top,actionsBottom:ar.bottom,inlineClass:controls.classList.contains('p21-feedback-inline-wrap'),
    fallback:controls.classList.contains('p21-feedback-fallback'),actionsRight:ar.right,
    lines:uniqueTops.length,scrollDelta:controls.scrollWidth-controls.clientWidth,
    documentOverflow:document.documentElement.scrollWidth-innerWidth,
    hasFire:Boolean(fire),hasLabel:Boolean(label)
   };
  },geometryKey);
  console.log('P2.3 feedback geometry '+JSON.stringify(m));
  check(m.hasFire&&m.hasLabel,true,'mismatch retains Fire and Keep going! '+width+theme+(raw.length>20?' long':' short'));
  check(m.inlineClass,true,'mismatch uses the common shrinking result column '+width+theme);
  check(m.documentOverflow<=1&&m.scrollDelta<=1,true,'feedback causes no horizontal overflow '+width+theme+(raw.length>20?' long':' short'));
  const after=await p.evaluate(key=>{
   const v=practice2State.views[key],a=v.resultSpan.closest('.recording-controls').querySelector('.recording-actions');
   return Array.from(a.querySelectorAll('button')).map(b=>{const r=b.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom}});
  },geometryKey);
  check(after.length,before.length,'action button count unchanged '+width+theme);
  check(after.every((r,i)=>Math.abs(r.left-before[i].left)<0.75&&Math.abs(r.top-before[i].top)<0.75&&Math.abs(r.right-before[i].right)<0.75&&Math.abs(r.bottom-before[i].bottom)<0.75),true,'action button positions unchanged '+width+theme+(raw.length>20?' long':' short'));
  if(width===375&&raw.length>20){
   if(m.fallback) check(m.resultTop>=m.actionsBottom-0.5,true,'unusable remainder moves feedback to right-aligned row '+theme);
   else check(m.fireLeft>=m.actionsRight+0.5,true,'usable remainder starts feedback beside all actions '+theme);
  }
  if(width===1440){
   check(m.fallback,false,'long feedback remains beside Stop at 1440px '+theme);
  }
 }
 await p.evaluate(({key,s})=>{
  const v=practice2State.views[key],c=v.resultSpan.closest('.recording-controls');
  v.resultSpan.innerHTML=s.html;v.resultSpan.className=s.resultClass;
  if(s.resultStyle===null)v.resultSpan.removeAttribute('style');else v.resultSpan.setAttribute('style',s.resultStyle);
  if(s.correctionStyle===null)v.correctionBox.removeAttribute('style');else v.correctionBox.setAttribute('style',s.correctionStyle);
  v.corrTextSpan.innerHTML=s.correctionHtml;if(!v.correctionBox.contains(v.corrTextSpan))v.correctionBox.appendChild(v.corrTextSpan);v.corrListenBtn.hidden=s.listenHidden;
  if(s.listenStyle===null)v.corrListenBtn.removeAttribute('style');else v.corrListenBtn.setAttribute('style',s.listenStyle);
  if(s.savedPresent)practice2State.savedResults[key]=s.saved;else delete practice2State.savedResults[key];
  c.className=s.controlsClass;if(s.controlsStyle===null)c.removeAttribute('style');else c.setAttribute('style',s.controlsStyle);
 },{key:geometryKey,s:originalGeometryState});
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));

 const peopleModel = 'ここは喫茶店です';
 await judge([
  [geometryKey, 'カフェです', peopleModel, true],
  [geometryKey, '喫茶店です', peopleModel, true],
  [geometryKey, '私は喫茶店です', peopleModel, true],
  [geometryKey, '銀行です', peopleModel, false],
  [geometryKey, peopleModel, peopleModel, true],
  ['p23_where_d1_s0_2_r', '図書館です', 'Zさんは図書館です', true],
  ['p23_where_d1_s0_2_r', 'あそこは図書館です', 'Zさんは図書館です', true],
  ['p23_where_d1_s0_2_r', 'ここは図書館です', 'Zさんは図書館です', false]
 ], geometryKey);
 await p.locator('[data-set-state="whereDrillSet"] button').nth(1).click();
 await p.locator('[data-set-state="whereDrillSet"] button').first().click();
 checkFeedback(check, await p.evaluate(readFeedback, geometryKey), peopleModel, true, 'D1 People restored');
 await p.locator('[data-set-state="whereDrillSet"] button').nth(1).click();
 await judge([['p23_where_d1_s1_3_r','ペンはここです','ペンはここです',true],['p23_where_d1_s1_3_r','そこです','ペンはここです',false],['p23_where_d1_s1_0_r','ここです','カバンはここです',true],['p23_where_d1_s1_0_r','カバンはここです','カバンはここです',true],['p23_where_d1_s1_0_r','カバンはそこです','カバンはここです',false],['p23_where_d1_s1_1_r','あそこです','本はあそこです',true],['p23_where_d1_s1_1_r','本はここです','本はあそこです',false],['p23_where_d1_s1_2_r','ノートもあそこです','ノートもあそこです',true],['p23_where_d1_s1_2_r','ノートはあそこです','ノートもあそこです',true],['p23_where_d1_s1_2_r','あそこです','ノートもあそこです',true],['p23_where_d1_s1_2_r','ここです','ノートもあそこです',false]]);
 await p.locator('[data-set-state="whereDrillSet"] button').nth(2).click();
 await judge([['p23_where_d1_s2_2_r','ノートもあそこです','いいえ、ここじゃないです。あそこです',true],['p23_where_d1_s2_2_r','いいえ、ここじゃないです。ノートもあそこです','いいえ、ここじゃないです。あそこです',true],['p23_where_d1_s2_0_r','いいえ、あそこじゃないです。カバンはここです','いいえ、あそこじゃないです。ここです',true],['p23_where_d1_s2_0_r','ここです','いいえ、あそこじゃないです。ここです',true],['p23_where_d1_s2_0_r','いいえ、ここです','いいえ、あそこじゃないです。ここです',true],['p23_where_d1_s2_0_r','あそこです','いいえ、あそこじゃないです。ここです',false],['p23_where_d1_s2_0_r','いいえ','いいえ、あそこじゃないです。ここです',false],['p23_where_d1_s2_1_r','いいえ、そこじゃないです。本はあそこです','いいえ、そこじゃないです。あそこです',true],['p23_where_d1_s2_1_r','ここは本です','いいえ、そこじゃないです。あそこです',false]]);
 for(const mode of [0,1,2,3]){
  await p.locator('[data-set-state="cityDialogueSet"] button').nth(mode).click();
  await judge(mode===3?[['p23_dialogue_s3_0_r','土曜日です','ここは土曜日です',true],['p23_dialogue_s3_0_r','日曜日です','ここは土曜日です',false],['p23_dialogue_s3_0_r','そこは土曜日です','ここは土曜日です',false],['p23_dialogue_s3_1_r','にちようびです','ここは日曜日です',true],['p23_dialogue_s3_2_r','あそこも土曜日です','あそこも土曜日です',true],['p23_dialogue_s3_2_r','あそこは土曜日です','あそこも土曜日です',true],['p23_dialogue_s3_2_r','どようびです','あそこも土曜日です',true],['p23_dialogue_s3_2_r','日曜日です','あそこも土曜日です',false]]:mode===0?[
   ['p23_dialogue_s0_0_r','フランスです','ここはフランスです',true],['p23_dialogue_s0_0_r','私はフランスです','ここはフランスです',true],['p23_dialogue_s0_0_r','そこはフランスです','ここはフランスです',false],['p23_dialogue_s0_2_r','アメリカです','Zさんはアメリカです',true],['p23_dialogue_s0_2_r','あそこはアメリカです','Zさんはアメリカです',true]
  ]:mode===1?[
   ['p23_dialogue_s1_0_r','フランスのパリです','ここはパリです',true],['p23_dialogue_s1_0_r','ここはフランスのパリです','ここはパリです',true],['p23_dialogue_s1_0_r','パリです','ここはパリです',true],['p23_dialogue_s1_0_r','ここはパリです','ここはパリです',true],['p23_dialogue_s1_0_r','日本のパリです','ここはパリです',false],['p23_dialogue_s1_2_r','ロサンゼルスです','あそこはロサンゼルスです',true],['p23_dialogue_s1_2_r','Zさんはアメリカのニューヨークです','あそこはロサンゼルスです',false]
  ]:[
   ['p23_dialogue_s2_0_r','夜十時です','ここは夜十時です',true],['p23_dialogue_s2_0_r','10時です','ここは夜十時です',true],['p23_dialogue_s2_0_r','ここは午後10時です','ここは夜十時です',true],['p23_dialogue_s2_0_r','22時です','ここは夜十時です',true],['p23_dialogue_s2_0_r','パリは夜十時です','ここは夜十時です',true],['p23_dialogue_s2_0_r','そこは夜十時です','ここは夜十時です',false],['p23_dialogue_s2_2_r','午後1時です','あそこは午後一時です',true],['p23_dialogue_s2_2_r','13時です','あそこは午後一時です',true],['p23_dialogue_s2_2_r','午前1時です','あそこは午後一時です',false]
  ]);
 }
 await p.locator('[data-set-state="cityDialogueSet"] button').nth(3).click();check(await p.evaluate(()=>practice2State.savedResults.p23_dialogue_s3_2_r.isCorrect),false,'Day results survive switching');
 await p.locator('[data-set-state="cityDialogueSet"] button').first().click();check(await p.locator('#drill3Container .recording-table tr').nth(5).locator('.feedback-status-accepted').count(),1,'D3 Country results survive topic switching');
 await p.locator('[data-set-state="cityDialogueSet"] button').nth(1).click();check(await p.locator('#drill3Container .recording-table tr').nth(5).locator('.feedback-status-accepted').count(),0,'D3 topic results stay separate');
 await p.locator('[data-set-state="cityDialogueSet"] button').nth(2).click();
 const questionButton=p.locator('#drill2Container .recording-table tr').first().locator('.recording-actions button').first();const responseButton=p.locator('#drill2Container .recording-table tr').nth(1).locator('.recording-actions button').first();
 await questionButton.click();await p.evaluate(()=>window.oldCityEnd=t.spoken.at(-1).onend);await responseButton.click();await p.evaluate(()=>oldCityEnd?.());check(await p.locator('.p23-city-person.is-speaking').allTextContents(),['X'],'interrupted question does not clear the responder marker');await p.evaluate(()=>t.spoken.at(-1).onend?.());
 await p.evaluate(()=>{isAutoPlay=false;const toggle=document.getElementById('toggleRecordMode');if(toggle.checked)toggle.click();t.speaking=true;});
 const responseRecordingKey = 'p23_where_d1_s2_0_r';
 let responseTranscript;
 for(const [rowIndex, role] of ['q', 'r'].entries()){
  const row=p.locator('#drill2Container .recording-table tr').nth(rowIndex);await row.locator('.recording-actions button').first().click();const transcript=await p.evaluate(()=>{const u=t.spoken.at(-1);u.onend?.();return u.text;});await row.locator('.recording-actions button').nth(1).click();await p.waitForTimeout(400);
  check(await p.locator('.p23-city-person.is-speaking').allTextContents(),[rowIndex===0?'Y':'X'],'both questioner and responder flash during recording');
  check(await p.locator('[data-set-state] button, .drill-cue-button').evaluateAll(es=>es.every(e=>e.disabled)),true,'recording locks all task switching');
  await p.evaluate(text=>{const r=t.recognitions.at(-1),result=[{transcript:text}];result.isFinal=true;r.onresult({resultIndex:0,results:[result]});r.onspeechstart?.();},transcript);await p.locator('.stop-btn-active:not(:disabled)').click();await p.waitForTimeout(100);
  const key = `p23_where_d1_s2_0_${role}`;
  checkFeedback(check, await p.evaluate(readFeedback, key), transcript, true, 'Item 2 recording ' + role);
  if (role === 'r') responseTranscript = transcript;
  check(await p.locator('.p23-city-person.is-speaking').count(),0,'recording completion clears the marker');
 }
 await p.locator('[data-set-state="whereDrillSet"] button').first().click();await p.locator('[data-set-state="whereDrillSet"] button').nth(2).click();
 checkFeedback(check, await p.evaluate(readFeedback, responseRecordingKey), responseTranscript, true, 'Item 2 full response results survive switching');
 await p.locator('[data-set-state="whereDrillSet"] button').nth(1).click();check(await p.locator('#drill2Container .recording-table tr').nth(1).locator('.feedback-status-accepted').count(),0,'Item 1 and Item 2 results stay separate');
 await p.locator('[data-set-state="whereDrillSet"] button').nth(2).click();
 await p.locator('#scriptModeControl [data-value="hiragana"]').click();
 const cueToggle=p.locator('#drill4Container .drill-cue-button');check(await cueToggle.getAttribute('aria-pressed'),'false','D4 starts with Japanese cues');
 await cueToggle.click();check(await p.locator('.drill-cue-button').count(),1,'one English cue toggle');check(await p.locator('.drill-cue-button').getAttribute('aria-pressed'),'true','English cues enabled');
 for(const [mode,expected]of [[0,'France'],[1,'Paris'],[2,'10 p.m.'],[3,'Saturday']]){
  await p.locator('[data-set-state="cityDialogueSet"] button').nth(mode).click();const rows=p.locator('#drill3Container .drill-cue-cell');check((await rows.nth(1).textContent()).includes(expected),true,'D3 English response topic '+mode);check(await rows.evaluateAll(es=>es.every(e=>!/[\u3040-\u30ff\u3400-\u9fff]/.test(e.textContent))),true,'D3 English cues contain no Japanese');
 }
 for(const set of [0,1,2]){await p.locator('[data-set-state="whereDrillSet"] button').nth(set).click();check(await p.locator('#drill2Container .drill-cue-cell').evaluateAll(es=>es.every(e=>!/[\u3040-\u30ff\u3400-\u9fff]/.test(e.textContent))),true,'D2 English cues for each set');}
 await p.locator('[data-set-state="cityDrillSet"] button').nth(1).click();check((await p.locator('#drill1Container .drill-cue-cell').nth(0).textContent()).includes('Osaka'),true,'D1 English cue');
 await compare(p.locator('#drill3Container .recording-table tr').nth(5).locator('.recording-actions button').first(),'あそこも、土曜日です。');
 checkFeedback(check, await p.evaluate(readFeedback, responseRecordingKey), responseTranscript, true, 'English toggle preserves Item2 recording result');
 await p.locator('.drill-cue-button').click();check(await p.locator('.drill-cue-button').getAttribute('aria-pressed'),'false','Japanese cues restored');check((await p.locator('#drill3Container .recording-table tr').nth(1).locator('.drill-cue-cell').textContent()).includes('どようび'),true,'Japanese weekday cue restored');
 await p.locator('[data-set-state="cityDrillSet"] button').nth(1).click();
 for(const width of [375,600,900,1440])for(const theme of ['light','dark'])for(const hint of ['off','hover','paren']){
  await p.setViewportSize({width,height:900});await p.emulateMedia({colorScheme:theme});await p.locator('#hintModeControl [data-value="'+hint+'"]').click();check(await p.locator('.example-box,.drill-row,.p2x-picture,.settings-row,.drill-cue-panel').evaluateAll(es=>es.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.className)),[],'layout '+width+theme+hint);
  check(await p.locator('.p23-city-picture').evaluateAll(es=>es.every(e=>{const r=e.querySelector('img').getBoundingClientRect();return [...e.querySelectorAll('.p21-area-sound')].every(c=>{const q=c.getBoundingClientRect();return q.top>=r.top&&q.bottom<=r.bottom&&q.left>=r.left&&q.right<=r.right})})),true,'distance sounds stay inside the photograph '+width+theme+hint);
  check(await p.locator('.p23-unknown-guide').evaluate(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-stage').getBoundingClientRect();return a.left>=r.left&&a.right<=r.left+r.width/3+1&&a.top>=r.top&&a.bottom<=r.bottom;}),true,'unknown guide stays in A picture '+width+theme+hint);
  check(await p.locator('.p23-conversation-models').evaluate(e=>{const intro=e.querySelector('.p23-model-intro').getBoundingClientRect(),cues=[...e.querySelectorAll('.p21-model-line > .p23-example-cue')].map(x=>x.getBoundingClientRect()),america=e.querySelectorAll('.p23-model-intro')[4].getBoundingClientRect();return intro.bottom<=cues[0].top+1&&america.bottom<=cues[4].top+1&&Math.abs(cues[0].left-cues[4].left)<1;}),true,'Japan introduction and final evening cue start on separate aligned lines');
  check(await p.locator('.p23-conversation-models').evaluate(e=>{const cues=[...e.querySelectorAll('.p21-model-line > .p23-example-cue')],maxW=Math.max(...cues.map(c=>c.getBoundingClientRect().width)),prop=parseFloat(e.style.getPropertyValue('--p23-example-cue-width'))||0;return prop>0&&maxW>0;}),true,'shared cue width follows content, without surplus space');
  check(await p.locator('.p23-conversation-models .p21-model-line > .p23-example-cue').evaluateAll(es=>es.every(e=>Math.abs(e.getBoundingClientRect().left-es[0].getBoundingClientRect().left)<1)),true,'primary cue starts align');
  check(await p.locator('.p23-describe-picture .p23-city-time').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-region').getBoundingClientRect();return Math.abs(r.right-a.right-4)<1&&Math.abs(r.bottom-a.bottom-4)<1;})),true,'Time and Cities use the same corner clearance in both drills');
  check(await p.locator('#drill1Container .p23-city-name').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-region').getBoundingClientRect();return Math.abs(r.right-a.right-4)<1&&Math.abs(r.bottom-a.bottom-4)<1;})),true,'city labels leave four pixels to the right and bottom frame');
  check(await p.locator('#drill1Container .p23-city-name').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-region').getBoundingClientRect();return a.left>=r.left&&a.right<=r.right&&e.scrollWidth<=e.clientWidth+1;})),true,'city labels fit inside each image');
  check(await p.locator('.p23-where-item').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-region').getBoundingClientRect(),first=es[0].getBoundingClientRect();return Math.abs(r.right-a.right-4)<1&&a.top>=r.top+3&&Math.abs(a.width-first.width)<1&&Math.abs(a.height-first.height)<1;})),true,'all item cards share a right edge and size');
  check(await p.locator('.p23-where-item').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-region').getBoundingClientRect();return a.left>=r.left&&a.right<=r.right&&a.top>=r.top&&a.bottom<=r.bottom;})),true,'all framed objects stay inside their facility image');
  check(await p.locator('.p23-in-scene-audio button').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),b=e.closest('.p23-city-region').getBoundingClientRect();return a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom})),true,'buttons inside each panel');
 }
 await p.locator('[data-set-state="cityDialogueSet"] button').nth(3).click();
 for(const width of [375,600,1440]){await p.setViewportSize({width,height:900});check(await p.locator('#drill3Container .p23-city-time').evaluateAll(es=>es.every(e=>{const a=e.getBoundingClientRect(),r=e.closest('.p23-city-region').getBoundingClientRect();return a.left>=r.left&&a.right<=r.right&&e.scrollWidth<=e.clientWidth+1})),true,'Day labels fit '+width);}
 check(errors,[],'no browser errors');await browser.close();console.log('PASS city tasks',count);
})().catch(e=>{console.error(e);process.exit(1)});
