// Representative model paths: script display must not change TTS text. No acoustic claim.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
 let count=0;
 for(const name of ['practice1.1','practice1.2','practice2.1','practice2.2','practice2.3','practice7.1','practice7.2','practice7.3','composition1','pronunciation1','pronunciation2']) {
  const p=await browser.newPage();
  await p.addInitScript(()=>{
   window.ttsAudit=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],addEventListener(){},cancel(){},speak(u){ttsAudit.push(u)}}});
  });
  await p.route('http://audit.test/**',r=>{
   const f=path.join(root,new URL(r.request().url()).pathname);
   if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
   return r.fulfill({body:fs.readFileSync(f),contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.png')?'image/png':'text/html'});
  });
  await p.goto('http://audit.test/'+name+'.html');
  const texts=[];
  for(const mode of ['hiragana','kanji']) {
   await p.evaluate(mode=>document.querySelector(`#scriptModeControl [data-value="${mode}"]`)?.click(),mode);
   const selector=name==='practice2.1'?'.p21-item-audio [data-speaker="A"][data-object="1"]':(name==='practice2.2'||name==='practice2.3')?'.p2x-example [data-speaker="A"][data-zone="A"]':null;
   const button=selector?p.locator(selector).first():p.locator('button').filter({hasText:/^🔊きく/}).first();
   await button.click();texts.push(await p.evaluate(()=>{const u=ttsAudit.at(-1);if(!u)throw Error('No TTS model');const text=u.text;u.onend?.();return text;}));
  }
  assert.equal(texts[0],texts[1],name+' display-independent TTS');count++;
  assert.match(texts[0],/\p{Script=Han}/u,name+' canonical model contains kanji');count++;
  if(name==='practice1.2') {
   const styleQuestions={formal:'ですか？',informal:'か？',casual:'？'};
   for(const style of ['formal','informal','casual']) {
    await p.click(`#speechStyleControl [data-value="${style}"]`);
    await p.locator('#drill1Container .practice12-example-model button').first().click();
    const text=await p.evaluate(()=>ttsAudit.at(-1)?.text);
    assert.ok(text,`practice1.2 ${style}: question TTS captured`);count++;
    assert.ok(text.endsWith(styleQuestions[style]),`practice1.2 ${style}: question TTS uses the expected ending (${text})`);count++;
    const visibleModel=await p.locator('#drill1Container .practice12-example-model').first().evaluate(cell=>cell.lastElementChild.textContent);
    assert.equal(visibleModel,text,`practice1.2 ${style}: displayed question matches TTS text`);count++;
    const judged=await p.evaluate(({style,text})=>{
     const answer=preparePractice2Answer('p2_drill1_q_0',text,text);
     const withoutKa=text.replace(/か(?=？$)/u,'');
     return {
      question:answer.question,
      model:classifyAnswer(text,answer)?.judgment,
      withoutKa:classifyAnswer(withoutKa,answer)?.judgment,
      withKa:classifyAnswer(text.endsWith('？')&&!text.endsWith('か？')?text.replace(/？$/u,'か？'):text,answer)?.judgment
     };
    },{style,text});
    assert.equal(judged.question,true,`practice1.2 ${style}: question metadata is explicit`);count++;
    assert.equal(judged.model,'accepted',`practice1.2 ${style}: model answer accepted`);count++;
    if(style==='informal') {
     assert.equal(judged.withoutKa,'accepted','practice1.2 Informal: answer without terminal か accepted');count++;
    } else if(style==='formal') {
     assert.equal(judged.withoutKa,'mismatch','practice1.2 Formal: answer without required か rejected');count++;
    } else {
     assert.equal(judged.withKa,'mismatch','practice1.2 Casual: terminal か answer rejected');count++;
    }
   }
  }
  if(name==='practice2.1') {
   const styleQuestions={formal:'ですか？',informal:'か？',casual:'？'};
   for(const style of ['formal','informal','casual']) {
    await p.click(`#speechStyleControl [data-value="${style}"]`);
    const captured=await p.evaluate(()=>{
     const [key,view]=Object.entries(practice2State.views).find(([,item])=>item.question&&item.listenBtn)||[];
     if(!view)throw Error('No P2.1 question row available');
     view.listenBtn.click();
     const utterance=ttsAudit.at(-1);
     const value=utterance?.text;
     utterance?.onend?.();
     return {key,text:value};
    });
    const {key,text}=captured;
    assert.ok(text,`practice2.1 ${style}: question TTS captured`);count++;
    assert.ok(text.endsWith(styleQuestions[style]),`practice2.1 ${style}: question TTS uses the expected ending (${text})`);count++;
    const judged=await p.evaluate(({text,key})=>{
     const answer=preparePractice2Answer(key,text,text);
     const classify=typeof classifyPractice2Answer==='function'?classifyPractice2Answer:classifyAnswer;
     const withoutKa=text.replace(/か(?=？$)/u,'');
     return {
      question:answer.question,
      model:classify(text,answer)?.judgment,
      withoutKa:classify(withoutKa,answer)?.judgment,
      withKa:!text.endsWith('か？')?classify(text.replace(/？$/u,'か？'),answer)?.judgment:null
     };
    },{text,key});
    assert.equal(judged.question,true,`practice2.1 ${style}: question metadata is explicit`);count++;
    assert.equal(judged.model,'accepted',`practice2.1 ${style}: model answer accepted`);count++;
    if(style==='informal') {
     assert.equal(judged.withoutKa,'accepted','practice2.1 Informal: answer without terminal か accepted');count++;
    } else if(style==='formal') {
     assert.equal(judged.withoutKa,'mismatch','practice2.1 Formal: answer without required か rejected');count++;
    } else {
     assert.equal(judged.withKa,'mismatch','practice2.1 Casual: terminal か answer rejected');count++;
    }
   }
  }
  if(name==='practice2.2'||name==='practice2.3') {
   const styleQuestions={formal:'ですか？',informal:'か？',casual:'？'};
   for(const style of ['formal','informal','casual']) {
    await p.click(`#speechStyleControl [data-value="${style}"]`);
    const captured=await p.evaluate(()=>{
     const [key,view]=Object.entries(practice2State.views).find(([,item])=>item.question&&item.listenBtn)||[];
     if(!view)throw Error('No P2.2/P2.3 question row available');
     view.listenBtn.click();
     const utterance=ttsAudit.at(-1);
     const text=utterance?.text;
     utterance?.onend?.();
     return {key,text};
    });
    const {key,text}=captured;
    assert.ok(text,`${name} ${style}: question TTS captured`);count++;
    assert.ok(text.endsWith(styleQuestions[style]),`${name} ${style}: question TTS uses the expected ending (${text})`);count++;
    const judged=await p.evaluate(({text,key})=>{
     const answer=preparePractice2Answer(key,text,text);
     const withoutKa=text.replace(/か(?=？$)/u,'');
     return {
      question:answer.question,
      model:classifyAnswer(text,answer)?.judgment,
      withoutKa:classifyAnswer(withoutKa,answer)?.judgment,
      withKa:!text.endsWith('か？')?classifyAnswer(text.replace(/？$/u,'か？'),answer)?.judgment:null
     };
    },{text,key});
    assert.equal(judged.question,true,`${name} ${style}: question metadata is explicit`);count++;
    assert.equal(judged.model,'accepted',`${name} ${style}: model answer accepted`);count++;
    if(style==='informal') {
     assert.equal(judged.withoutKa,'accepted',`${name} Informal: answer without terminal か accepted`);count++;
    } else if(style==='formal') {
     assert.equal(judged.withoutKa,'mismatch',`${name} Formal: answer without required か rejected`);count++;
    } else {
     assert.equal(judged.withKa,'mismatch',`${name} Casual: terminal か answer rejected`);count++;
    }
   }
  }
  console.log(name+': '+texts[0]);await p.close();
 }
 await browser.close();console.log('PASS TTS model script',count);
})().catch(e=>{console.error(e);process.exit(1)});
