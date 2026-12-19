// Practice 7.6: Ex1 destination-particle へ tooltip and destination に/へ vs purpose に acceptance across all drills.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),audio=fs.readFileSync(path.join(__dirname,'audio-relay.cjs'),'utf8');
const mock=audio.slice(audio.indexOf('function mock()'),audio.indexOf('(async()=>'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];let count=0;
 const eq=(a,b,l)=>{assert.deepEqual(a,b,l);count++};
 p.on('pageerror',e=>errors.push(e.message));await p.addInitScript('('+mock.trim()+')();');
 await p.route('http://p76.test/**',r=>{const f=path.join(root,new URL(r.request().url()).pathname);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});let s=fs.readFileSync(f);if(f.endsWith('practice7.6.js')){s=s.toString();const i=s.lastIndexOf('})();');s=s.slice(0,i)+'window.audit76={rowsFor,evaluateAnswer};'+s.slice(i);}return r.fulfill({body:s,contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html'});});
 await p.goto('http://p76.test/practice7.6.html');
 const ex1Tips=await p.locator('[data-example="d1-ex-3"]').first().locator('.optional-particle.tooltip-wrap').evaluateAll(es=>es.map(e=>({
  text:e.childNodes[0]?.textContent,
  tip:e.querySelector('.tooltip-tip')?.textContent
 })));
 eq(ex1Tips.length>=1&&ex1Tips.every(t=>t.text==='に'&&t.tip==='へ can also mark the destination, but it does not mark the purpose.'),true,'Ex1 has optional-particle tooltip on first に');
 for(const style of ['formal','informal','casual']){
  await p.locator('#speechStyleControl [data-value="'+style+'"]').click();
  const res=await p.evaluate(()=>{
   const a=audit76,out=[];
   for(let si=0;si<4;si++){
    for(const card of a.rowsFor(si)){
     for(const r of card){
      if(!r.parts)continue;
      const dest=r.parts.find(pt=>pt.destination);
      const purp=r.parts.find(pt=>!pt.destination&&pt.text.endsWith('に'));
      if(dest){
       const heModel=r.text.replace(dest.text,dest.text.replace(/に$/u,'へ'));
       out.push({id:r.id,kind:'dest-he',ok:a.evaluateAnswer(heModel,r)==='accepted'});
      }
      if(purp&&r.text.includes(purp.text)){
       const badPurp=r.text.replace(purp.text,purp.text.replace(/に$/u,'へ'));
       out.push({id:r.id,kind:'purp-he-rejected',ok:a.evaluateAnswer(badPurp,r)!=='accepted'});
      }
     }
    }
   }
   return out;
  });
  eq(res.length>0&&res.every(x=>x.ok),true,'style '+style+' destination へ accepted & purpose へ rejected');
 }
 eq(errors,[],'no page errors');
 console.log('PASS: practice76-destination-particle ('+count+' checks)');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
