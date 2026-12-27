// Representative model paths: script display must not change TTS text. No acoustic claim.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
 let count=0;
 for(const name of ['practice1.1','practice1.2','practice2.1','practice2.2','practice2.3','practice7.1','practice7.2','practice7.3','practice8.1','practice8.3','composition1','pronunciation1','pronunciation2']) {
  const p=await browser.newPage();
  await p.addInitScript(()=>{
   window.ttsAudit=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],addEventListener(){},cancel(){},speak(u){ttsAudit.push(u)}}});
  });
  await p.route('http://audit.test/**',r=>{
   const f=path.join(root,new URL(r.request().url()).pathname);
   if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
   let body=fs.readFileSync(f,'utf8');
   if(f.endsWith('practice7.3.js')) {
    const i=body.lastIndexOf('})();');
    body=body.slice(0,i)+`window.__c9P73={makeTarget:qa73Model,makeContext:answerContext73,classify:classifyAnswer73,example:qa73.example,model,sections};`+body.slice(i);
   }
   if(f.endsWith('practice8.1.js')) {
    const i=body.lastIndexOf('})();');
    body=body.slice(0,i)+`window.__c9P81={makeRow,action,classifyAnswer};`+body.slice(i);
   }
   if(f.endsWith('practice8.3.js')) {
    const i=body.lastIndexOf('})();');
    body=body.slice(0,i)+`window.__c9P83={makeRow,classifyAnswer};`+body.slice(i);
   }
   return r.fulfill({body,contentType:f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':f.endsWith('.png')?'image/png':'text/html'});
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
  if(name==='practice8.1') {
   const styleQuestions={formal:'ですか。',informal:'か？',casual:'？'};
   for(const style of ['formal','informal','casual']) {
    await p.click(`#speechStyleControl [data-value="${style}"]`);
    const captured=await p.evaluate(()=>{
     const row=[...document.querySelectorAll('.p81-example-row')].find(item=>item.querySelector('.conversation-role-circle[aria-label="Question"]'));
     if(!row)throw Error('P8.1 example question row unavailable');
     row.querySelector('.ex-audio-btn')?.click();
     const text=ttsAudit.at(-1)?.text;
     const visible=row.querySelector('.p81-model')?.textContent;
     return {text,visible};
    });
    assert.ok(captured.text,`practice8.1 ${style}: question TTS captured`);count++;
    assert.ok(captured.text.endsWith(styleQuestions[style]),`practice8.1 ${style}: question TTS uses the expected ending (${captured.text})`);count++;
    assert.equal(captured.visible,captured.text,`practice8.1 ${style}: displayed question matches TTS text`);count++;
    const judged=await p.evaluate(({style,text})=>{
     const row=__c9P81.makeRow('ex2-q',{...__c9P81.action('walk','do'),adjective:'like',qa:'question'});
     const judge=value=>__c9P81.classifyAnswer(value,row)?.judgment;
     const withoutKa=text.replace(/か(?=[？?。]?$)/u,'');
     const withKa=style==='casual'?text.replace(/[？?。]$/u,'か？'):null;
     return {question:row.question,model:judge(text),withoutKaAccepted:judge(withoutKa)==='accepted',withKaAccepted:withKa?judge(withKa)==='accepted':null};
    },{style,text:captured.text});
    assert.equal(judged.question,true,`practice8.1 ${style}: question metadata is explicit`);count++;
    assert.equal(judged.model,'accepted',`practice8.1 ${style}: model answer accepted`);count++;
    if(style==='informal') {
     assert.equal(judged.withoutKaAccepted,true,'practice8.1 Informal: answer without terminal か accepted');count++;
    } else if(style==='formal') {
     assert.equal(judged.withoutKaAccepted,false,'practice8.1 Formal: answer without required か rejected');count++;
    } else {
     assert.equal(judged.withKaAccepted,false,'practice8.1 Casual: terminal か answer rejected');count++;
    }
   }
  }
  if(name==='practice8.3') {
   const styleQuestions={formal:'ますか。',informal:'か？',casual:'？'};
   for(const style of ['formal','informal','casual']) {
    await p.click(`#speechStyleControl [data-value="${style}"]`);
    const captured=await p.evaluate(()=>{
     const row=[...document.querySelectorAll('.p81-example-row')].find(item=>item.querySelector('.p81-kind .conversation-role-circle[aria-label="Question"]'));
     if(!row)throw Error('P8.3 example question row unavailable');
     row.querySelector('button')?.click();
     return {text:ttsAudit.at(-1)?.text,visible:row.querySelector('.p81-model')?.textContent};
    });
    assert.ok(captured.text,`practice8.3 ${style}: question TTS captured`);count++;
    assert.ok(captured.text.endsWith(styleQuestions[style]),`practice8.3 ${style}: question TTS uses the expected ending (${captured.text})`);count++;
    assert.equal(captured.visible,captured.text,`practice8.3 ${style}: displayed question matches TTS text`);count++;
    const judged=await p.evaluate(({style,text})=>{
     const row=__c9P83.makeRow('c9-p83-question',{text:'だれが、教えますか。'},{kind:'Q',question:true});
     const judge=value=>__c9P83.classifyAnswer(value,row)?.judgment;
     const withoutKa=text.replace(/か(?=[？?。]?$)/u,'');
     const withKa=style==='casual'?text.replace(/[？?。]$/u,'か？'):null;
     return {question:row.question,model:judge(text),withoutKaAccepted:judge(withoutKa)==='accepted',withKaAccepted:withKa?judge(withKa)==='accepted':null};
    },{style,text:captured.text});
    assert.equal(judged.question,true,`practice8.3 ${style}: question metadata is explicit`);count++;
    assert.equal(judged.model,'accepted',`practice8.3 ${style}: model answer accepted`);count++;
    if(style==='informal') {
     assert.equal(judged.withoutKaAccepted,true,'practice8.3 Informal: answer without terminal か accepted');count++;
    } else if(style==='formal') {
     assert.equal(judged.withoutKaAccepted,false,'practice8.3 Formal: answer without required か rejected');count++;
    } else {
     assert.equal(judged.withKaAccepted,false,'practice8.3 Casual: terminal か answer rejected');count++;
    }
   }
  }
  if(name==='practice7.1'||name==='practice7.2'||name==='practice7.3') {
   const styleQuestions=name==='practice7.3'
    ? {formal:'いましたか。',informal:'いたか？',casual:'た？'}
    : {formal:'いますか。',informal:'いるか？',casual:'る？'};
   for(const style of ['formal','informal','casual']) {
    await p.click(`#speechStyleControl [data-value="${style}"]`);
    const captured=await p.evaluate(name=>{
     const selector=name==='practice7.3'?'.p73-example tr':'.example-box tr';
     const row=[...document.querySelectorAll(selector)].find(tr=>!tr.closest('#practice73QuestionSection')&&tr.querySelector('.conversation-role-circle[aria-label="Question"]'));
     if(!row)throw Error(`${name}: no example question row available`);
     row.querySelector('button')?.click();
     const text=ttsAudit.at(-1)?.text;
     const visible=row.lastElementChild.textContent;
     ttsAudit.at(-1)?.onend?.();
     return {text,visible};
    },name);
    assert.ok(captured.text,`${name} ${style}: question TTS captured`);count++;
    assert.ok(captured.text.endsWith(styleQuestions[style]),`${name} ${style}: question TTS uses the expected ending (${captured.text})`);count++;
    assert.equal(captured.visible.replace(/、/gu,''),captured.text.replace(/、/gu,''),`${name} ${style}: displayed question matches TTS text apart from speech pauses`);count++;
    const judged=await p.evaluate(({name,style,text})=>{
     const withoutKa=text.replace(/か(?=[？?。]?$)/u,'');
     let context,judge;
     if(name==='practice7.1') {
      context=practice71AnswerContext('p71_d2_0_q',text,text,{kind:'q',stem:'読んで',object:'本を'},style);
      judge=value=>classifyPractice71Answer(value,context)?.judgment;
     } else if(name==='practice7.2') {
      context=practice72AnswerContext('p72_d2_0_q',text,text,style);
      judge=value=>classifyPractice72Answer(value,context)?.judgment;
     } else {
      const target=__c9P73.sections.flatMap(section=>section.example||[]).map(__c9P73.model)
       .find(item=>item.question&&item.text.replace(/、/gu,'')===text.replace(/、/gu,''));
      if(!target)throw Error('P7.3 converted question model not found');
      context=__c9P73.makeContext(target,style);
      judge=value=>__c9P73.classify(value,context)?.judgment;
     }
     const casualWithKa=style==='casual'?text.replace(/[？?。]$/u,'か？'):null;
     if(name!=='practice7.3')return {question:context.question,model:judge(text),withoutKaAccepted:judge(withoutKa)==='accepted',withKaAccepted:casualWithKa?judge(casualWithKa)==='accepted':null};
     const custom=__c9P73.makeTarget(__c9P73.example,'q');
     const customContext=__c9P73.makeContext(custom,style);
     const customJudge=value=>__c9P73.classify(value,customContext)?.judgment;
     const customWithoutKa=custom.text.replace(/か(?=[？?。]?$)/u,'');
     const customWithKa=style==='casual'?custom.text.replace(/[？?。]$/u,'か？'):null;
     return {question:context.question,model:judge(text),withoutKaAccepted:judge(withoutKa)==='accepted',withKaAccepted:casualWithKa?judge(casualWithKa)==='accepted':null,
      customText:custom.text,customModelAccepted:customJudge(custom.text)==='accepted',customWithoutKaAccepted:customJudge(customWithoutKa)==='accepted',customWithKaAccepted:customWithKa?customJudge(customWithKa)==='accepted':null};
    },{name,style,text:captured.text});
    assert.equal(judged.question,true,`${name} ${style}: question metadata is explicit`);count++;
    assert.equal(judged.model,'accepted',`${name} ${style}: model answer accepted`);count++;
    if(style==='informal') {
     assert.equal(judged.withoutKaAccepted,true,`${name} Informal: answer without terminal か accepted`);count++;
    } else if(style==='formal') {
     assert.equal(judged.withoutKaAccepted,false,`${name} Formal: answer without required か rejected`);count++;
    } else {
     assert.equal(judged.withKaAccepted,false,`${name} Casual: terminal か answer rejected`);count++;
    }
    if(name==='practice7.3') {
     assert.ok(judged.customText.endsWith(styleQuestions[style]),`practice7.3 ${style}: generated Q/A model uses the expected ending (${judged.customText})`);count++;
     assert.equal(judged.customModelAccepted,true,`practice7.3 ${style}: generated model answer accepted`);count++;
     const accepted=style==='informal'?true:false;
     const boundary=style==='casual'?judged.customWithKaAccepted:judged.customWithoutKaAccepted;
     assert.equal(boundary,accepted,`practice7.3 ${style}: generated model preserves the か boundary`);count++;
    }
   }
  }
  console.log(name+': '+texts[0]);await p.close();
 }
 await browser.close();console.log('PASS TTS model script',count);
})().catch(e=>{console.error(e);process.exit(1)});
