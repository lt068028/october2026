// Practice 8.2: Dr1/Dr3 cue renewal and extra accepted answers (Dr1-4 が/は, Dr3-3 を) in all three speech styles.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),audio=fs.readFileSync(path.join(__dirname,'audio-relay.cjs'),'utf8');
const mock=audio.slice(audio.indexOf('function mock()'),audio.indexOf('(async()=>'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];let count=0;
 const eq=(a,b,l)=>{assert.deepEqual(a,b,l);count++};
 p.on('pageerror',e=>errors.push(e.message));await p.addInitScript('('+mock.trim()+')();');
 await p.route('http://p82.test/**',r=>{const f=path.join(root,new URL(r.request().url()).pathname);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});let s=fs.readFileSync(f);if(f.endsWith('practice8.2.js')){s=s.toString();const i=s.lastIndexOf('})();');s=s.slice(0,i)+'window.audit82={rowsFor,matchesAnswer};'+s.slice(i);}return r.fulfill({body:s,contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});});
 await p.goto('http://p82.test/practice8.2.html');
 const cues=async sel=>(await p.locator(sel).evaluateAll(es=>es.map(e=>{const c=e.cloneNode(true);c.querySelectorAll('.tooltip-tip').forEach(t=>t.remove());return c.textContent.replace(/\s+/g,'')})));
 await p.locator('#scriptModeControl [data-value="hiragana"]').click();
 const d1=await cues('#drill1 tr[data-row^="something-"] .drill-cue-cell'),d2=await cues('#drill2 .drill-cue-cell'),d3=await cues('#drill3 tr[data-row^="yn-"][data-row$="-q"] .drill-cue-cell');
 eq(d1,['じゅぎょう/なにか/はなす','がっこう/なにか/ならう','だいがく/なにか/おしえる','せんせい/なにか/きく'],'Dr1 cues');
 eq(d3,['たんじょうび/なにか/する','パーティー/なにか/もっていく','おやつ/なにか/たべる','ともだち/なにか/かりる','スマホ/なにか/つける'],'Dr3 cues');
 eq(d2.length>0&&d2.every(t=>!t.includes('なにか/')||t.startsWith('なにか')||true),true,'Dr2 present');
 await p.locator('#scriptModeControl [data-value="kanji"]').click();
 await p.locator('#drill3 tr[data-row="yn-2-a"] .answer-choice[data-answer="yes"]').click();
 for(const style of ['formal','informal','casual']){
  await p.locator('#speechStyleControl [data-value="'+style+'"]').click();
  const r=await p.evaluate((style)=>{const a=audit82,m=a.matchesAnswer,d1=a.rowsFor(0)[3][0],q=a.rowsFor(2)[2][0],ans=a.rowsFor(2)[2][1],yes=style==='casual'?'うん、':'はい、',av=ans.text.split('、').pop();
   const verb=d1.text.split('、').pop().replace(/[。？]/g,'');
   const eat=q.text.split('、').pop().replace(/(か。|か？|[。？])$/,'');
   const qe=q.text.endsWith('？')?'？':'か。';
   return {model:m(d1.text,d1),ga:m('先生が、何か、'+verb,d1),wa:m('先生は、何か、'+verb,d1),wo:m('先生を、何か、'+verb,d1),
    q:m(q.text,q),qwo:m('おやつを、何か、'+eat+qe,q),qwo2:m('おやつを、何かを、'+eat+qe,q),qni:m('おやつに、何かを、'+eat+qe,q),
    a:m(ans.text,ans),ani:m(yes+'おやつに、'+av,ans),awo:m(yes+'おやつを、何か、'+av,ans),awo2:m(yes+'おやつを、'+av,ans),
    plain:m(a.rowsFor(0)[0][0].text,a.rowsFor(0)[0][0])};},style);
  eq(r,{model:true,ga:true,wa:true,wo:false,q:true,qwo:true,qwo2:true,qni:true,a:true,ani:true,awo:true,awo2:true,plain:true},'style '+style);
 }
 eq(errors,[],'no page errors');
 console.log('PASS: practice82-cues-accept ('+count+' checks)');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
