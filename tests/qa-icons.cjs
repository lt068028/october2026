// Chromium rendering and rerender checks. Audio APIs are mocked, not acoustically tested.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),out=process.env.QA_OUTPUT||'/tmp/qa-icons';fs.mkdirSync(out,{recursive:true});
const source=fs.readFileSync(path.join(__dirname,'audio-relay.cjs'),'utf8'),mock=source.slice(source.indexOf('function mock()'),source.indexOf('(async()=>'));
const names=(process.env.QA_PAGES||'practice1.2 practice2.1 practice2.2 practice2.3 practice7.1 practice7.2 practice7.3 practice8.1 practice8.2 practice8.3').split(/[ ,]+/);
const guideNames=(process.env.QA_GUIDE_PAGES||'practice0.0 practice1.1 practice1.2 practice2.1 practice2.2 practice2.3 practice7.1 practice7.2 practice7.3 practice8.1 practice8.2 practice8.3 composition1 pronunciation2 uebung0.0 uebung1.1').split(/[ ,]+/);
const filledPaths={question:'45ed9a94cd9ec310a0854c13cda744cb8e1e1b7e0a9a05878f3acc33f4c8943c',answer:'9623f63254eddc804a234947b1c5ae9494d16b5d5f6630000ce85f0aa4e2dc36'};
let checks=0;const failures=[],observations=[];function check(ok,label,data){checks++;if(!ok)failures.push({label,data});}
async function settle(p){await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));}
async function open(b,name,dir=root){const p=await b.newPage({viewport:{width:1440,height:1100}});p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));await p.addInitScript('('+mock.trim()+')();Math.random=()=>.3;');await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='qa.test')return r.abort();const f=path.join(dir,u.pathname);return r.fulfill({status:fs.existsSync(f)?200:404,body:fs.existsSync(f)?fs.readFileSync(f):'',contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.png')?'image/png':f.endsWith('.webp')?'image/webp':f.endsWith('.json')?'application/json':'text/html'});});await p.goto('http://qa.test/'+name+'.html');await settle(p);return p;}
async function inspect(p){await settle(p);return p.evaluate(()=>{
 const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
 const roles=[...document.querySelectorAll('.conversation-role-circle')].map(e=>{const s=getComputedStyle(e),i=e.querySelector('svg');return {label:e.getAttribute('aria-label'),text:e.textContent,blank:!!e.closest('.conversation-role-blank'),visibility:s.visibility,rect:rect(e),image:i?{kind:i.classList.contains('fluent-icon-question')?'question':i.classList.contains('fluent-icon-answer')?'answer':'other',hidden:i.getAttribute('aria-hidden'),path:i.querySelector('path')?.getAttribute('d'),stroke:i.querySelector('path')?.getAttribute('stroke-width'),color:getComputedStyle(i).color,rect:rect(i)}:null,border:s.borderWidth,radius:s.borderRadius,background:s.backgroundColor,example:!!e.closest('.example-box')};});
 const indicators=[...document.querySelectorAll('.question-indicator')].map(e=>{const svg=e.querySelector('svg'),path=svg?.querySelector('path'),r=rect(e),b=rect(e.previousElementSibling);return {hidden:e.getAttribute('aria-hidden'),svgHidden:svg?.getAttribute('aria-hidden'),path:path?.getAttribute('d'),stroke:path?.getAttribute('stroke-width'),fill:path?.getAttribute('fill'),color:getComputedStyle(e).color,svgWidth:svg?.getAttribute('width'),svgHeight:svg?.getAttribute('height'),pointer:getComputedStyle(e).pointerEvents,rect:r,stopRect:b,wrap:e.parentElement?.className};});
 const raw=[...document.querySelectorAll('.example-label-title,.drill-cue-cell > strong,.prompt-label > strong,.p21-model-line > strong,.p23-model-speaker')].filter(e=>/^[QA]:?$/.test(e.textContent.trim())&&!e.closest('.conversation-role'));
 const credit=document.querySelector('.qa-icons-credit a');
 return {filled:true,roles,indicators,raw:raw.map(e=>e.outerHTML),overflow:document.documentElement.scrollWidth>innerWidth+10,credit:!!credit&&credit.getAttribute('href')==='https://icons8.com/'&&getComputedStyle(credit).visibility!=='hidden',subtitles:[...document.querySelectorAll('.p83-cat-sub')].map(e=>e.textContent),forms:[...document.querySelectorAll('input,select,textarea')].map(e=>[e.id,e.value,e.checked,e.disabled]),results:[...document.querySelectorAll('.recording-result')].map(e=>e.innerHTML)};
 });}
async function audit(p,key,dark){const a=await inspect(p);check(!a.overflow,key+' page fits');check(!a.credit,key+' no obsolete Icons8 attribution');check(!a.raw.length,key+' no unconverted role text',a.raw);check(a.roles.some(r=>!r.blank),key+' roles present');for(const r of a.roles){if(r.blank){check(!r.image&&r.visibility==='hidden',key+' blank spacer stays empty',r);continue;}check(Boolean(r.image?.path),key+' Fluent path exists',r);check(r.image?.kind===(r.label==='Question'?'question':'answer'),key+' correct Fluent role',r);check(r.image?.stroke===null,key+' Filled has no added outline',r);check(createHash('sha256').update(r.image?.path||'').digest('hex')===filledPaths[r.image?.kind],key+' exact approved Filled path',r);check(r.image?.color===(dark?'rgb(217, 221, 227)':'rgb(113, 131, 154)'),key+' approved Filled theme color',r);check(r.image?.hidden==='true'&&['Question','Answer'].includes(r.label),key+' accessible role with decorative svg',r);check(r.text===''&&r.border==='0px'&&r.radius==='0px'&&r.background==='rgba(0, 0, 0, 0)',key+' no old text or enclosing decoration',r);check(Boolean(r.image?.color),key+' theme-responsive currentColor',r);check(r.rect.x>=-1&&r.rect.right<=p.viewportSize().width+1,key+' role fits viewport',r);check(r.image&&Math.abs(r.rect.w-r.image.rect.w)<1&&Math.abs(r.rect.h-r.image.rect.h)<1,key+' SVG fits allocated role',r);}
 for(const text of a.subtitles)check(['Who','What','Which','Where','When'].includes(text),key+' plain English subtitle',text);
 for(const q of a.indicators){check(createHash('sha256').update(q.path||'').digest('hex')===filledPaths.question,key+' exact Chat Help Filled question indicator',q);check([q.stroke,q.fill,q.svgWidth,q.svgHeight],[undefined,'currentColor','16','16'],key+' 16px Filled indicator without outline',q);check([q.hidden,q.svgHidden,q.pointer,q.wrap],['true','true','none','stop-indicator-wrap'],key+' decorative noninteractive indicator remains wrapped',q);check(Math.abs(q.rect.x-q.stopRect.right-4)<1&&Math.abs(q.rect.y+q.rect.h/2-q.stopRect.y-q.stopRect.h/2)<2,key+' indicator stays beside stop button',q);}
 observations.push({key,roles:a.roles.length,indicators:a.indicators.length,examples:a.roles.filter(r=>r.example&&!r.blank).length,drills:a.roles.filter(r=>!r.example&&!r.blank).length,blanks:a.roles.filter(r=>r.blank).length});return a;}
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});try{for(const name of names){const p=await open(b,name),baseline=process.env.QA_BASELINE?await open(b,name,process.env.QA_BASELINE):null;
 for(const width of [1440,600,375])for(const dark of [false,true]){
  await p.setViewportSize({width,height:1100});await p.emulateMedia({colorScheme:dark?'dark':'light'});if(baseline){await baseline.setViewportSize({width,height:1100});await baseline.emulateMedia({colorScheme:dark?'dark':'light'});}
  for(const mode of ['hiragana','kanji'])for(const hint of ['off','hover','paren']){
   const style=hint==='off'?'formal':hint==='hover'?'informal':'casual';
   for(const q of [p,baseline].filter(Boolean)){await q.evaluate(({mode,hint,style})=>{for(const[id,value]of [['scriptModeControl',mode],['hintModeControl',hint],['speechStyleControl',style]])document.querySelector('#'+id+' [data-value="'+value+'"]')?.click();},{mode,hint,style});await settle(q);}
   const key=[name,width,dark?'dark':'light',mode,hint,style].join('/'),a=await audit(p,key,dark);
   if(baseline){const old=await inspect(baseline);check(a.roles.length===old.roles.length,key+' role count preserved');check(JSON.stringify(a.forms)===JSON.stringify(old.forms),key+' form state unchanged');check(a.roles.every((r,i)=>Math.abs(r.rect.w-old.roles[i].rect.w)<.5&&Math.abs(r.rect.h-old.roles[i].rect.h)<.5),key+' allocated role dimensions unchanged',{now:a.roles.map(r=>r.rect),old:old.roles.map(r=>r.rect)});check(a.roles.every((r,i)=>Math.abs(r.rect.x-old.roles[i].rect.x)<1&&Math.abs(r.rect.y-old.roles[i].rect.y)<1),key+' original role positions retained');}
  }
 }
 for(const selector of ['.p21-set-switcher button','.drill-cue-button']){const count=await p.locator(selector).count();for(let i=0;i<count;i++){const button=p.locator(selector).nth(i);if(await button.isEnabled()){await button.click();await audit(p,name+'/switch/'+selector+'/'+i,true);}}}
 // Real form controls and recorder callbacks create saved state, then resize it.
 await p.evaluate(()=>{for(const s of document.querySelectorAll('.recording-table select')){const o=[...s.options].find(o=>o.value&&!o.disabled);if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));}}for(const i of document.querySelectorAll('.recording-table input[type="text"]')){i.value='がくせい';i.dispatchEvent(new Event('input',{bubbles:true}));}const a=document.querySelector('#togglePlaybackMode'),r=document.querySelector('#toggleRecordMode');if(a?.checked)a.click();if(r?.checked)r.click();t.speaking=true;const button=[...document.querySelectorAll('button')].find(e=>/^(?:🎙️|⏺️)?とる/.test(e.textContent)&&!e.disabled);button?.click();});
 await p.waitForTimeout(400);await p.evaluate(()=>{const r=t.recognitions.at(-1),result=[{transcript:'私は学生です'}];result.isFinal=true;r?.onresult?.({resultIndex:0,results:[result]});r?.onspeechstart?.();});
 const stop=p.locator('.stop-btn-active:not(:disabled)');check(await stop.count()>0,name+' recording fixture started');if(await stop.count()){await stop.first().click();await p.waitForTimeout(150);}
 const state=await inspect(p);check(state.results.some(s=>s.includes('▶')||s.includes('play-recording')||s.includes('recorded-play')),name+' saved recording rendered');for(const width of [1440,600,375,1440]){await p.setViewportSize({width,height:1100});const next=await audit(p,name+'/saved-state/'+width,true);check(JSON.stringify([next.forms,next.results])===JSON.stringify([state.forms,state.results]),name+' input and saved results survive resize '+width);}
 if(['practice8.3','practice2.2'].includes(name)){await p.setViewportSize({width:1440,height:1100});await p.emulateMedia({colorScheme:'light'});await settle(p);await p.locator('.example-box:has(.conversation-role-icon)').first().screenshot({path:path.join(out,name+'-after-desktop.png')});await p.setViewportSize({width:375,height:1100});await p.emulateMedia({colorScheme:'dark'});await settle(p);await p.locator('.example-box:has(.conversation-role-icon)').first().screenshot({path:path.join(out,name+'-after-mobile-dark.png')});}
 check(!p.errors.length,name+' runtime errors',p.errors);await p.close();await baseline?.close();console.log('ICONS',name);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({checks,failures,observations},null,2));
 } for(const guideName of guideNames){
  const guidePage=await open(b,guideName);
  for(const width of [600,1440])for(const theme of ['light','system-dark','body-dark','html-dark']){
   await guidePage.setViewportSize({width,height:1100});
   await guidePage.emulateMedia({colorScheme:theme==='system-dark'?'dark':'light'});
   await guidePage.evaluate(theme=>{
    document.body.classList.remove('dark-mode');
    document.documentElement.removeAttribute('data-theme');
    if(theme==='body-dark')document.body.classList.add('dark-mode');
    if(theme==='html-dark')document.documentElement.dataset.theme='dark';
   },theme);
   const mini=await guidePage.locator('.p82-guide-mini-btn').evaluateAll(elements=>elements.map(element=>{
    const svg=element.querySelector('svg'),path=svg?.querySelector('path');
    return {background:getComputedStyle(element).backgroundColor,color:getComputedStyle(element).color,svgColor:svg?getComputedStyle(svg).color:null,pathFill:path?getComputedStyle(path).fill:null,pathFillAttribute:path?.getAttribute('fill')};
   }));
   check(mini.length===3,guideName+'/'+width+'/'+theme+' all three STT guide mini icons present',mini);
   const expectedColor=theme==='light'?'rgb(51, 51, 51)':'rgb(30, 41, 59)';
   for(let i=0;i<mini.length;i++){
    const item=mini[i],key=guideName+'/'+width+'/'+theme+'/mini-'+(i+1);
    check(item.background==='rgb(255, 255, 255)',key+' white mini-icon surface retained',item);
    check(item.color===expectedColor,key+' mini-icon foreground matches its fixed surface',item);
    check(item.svgColor===expectedColor&&item.pathFill===expectedColor&&item.pathFillAttribute==='currentColor',key+' SVG retains currentColor and follows the visible foreground',item);
   }
  }
  await guidePage.close();
 } }finally{await b.close();}console.log(JSON.stringify({checks,failures:failures.length,first:failures.slice(0,4)},null,2));if(failures.length)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
