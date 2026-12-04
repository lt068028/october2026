// Text judgment regression. These tests do not claim microphone recognition accuracy.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const pages=['practice1.1','practice1.2','practice7.1','practice7.2','practice7.3','practice8.1','practice8.2','composition1','pronunciation2'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 let count=0;const check=(actual,expected,label)=>{assert.equal(actual,expected,label);count++};
 for(const name of pages){
  const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],addEventListener(){},cancel(){},speak(){}}});
   window.SpeechSynthesisUtterance=class{};
  });
  await p.route('http://answers.test/**',r=>{
   const file=path.join(root,new URL(r.request().url()).pathname);
   if(!fs.existsSync(file))return r.fulfill({status:404,body:''});
   let s=fs.readFileSync(file,'utf8');
   if(file.endsWith('practice1.2.js'))s=s.replace('    // 保存時だけ判定する。','    window.answerMatch=(a,b)=>matches(a,b,speechStyle);\n    // 保存時だけ判定する。');
   if(file.endsWith('practice7.3.js')){const i=s.lastIndexOf('})();');s=s.slice(0,i)+`window.answerMatch=(a,b)=>matchesAnswer(a,{hira:hira(b)});window.qaMatch=(a,i=0,kind='yes')=>matchesAnswer(a,qa73Model(qa73.items[i],kind));window.answerRows=()=>[...views.values()].map(v=>v.r);window.answerReading=hira;window.answerExamples=()=>sections.flatMap(s=>s.example||[]).map(r=>model(r));window.conversationMatch=(a,s,i)=>matchesAnswer(a,model(sections[s].items[i][1]));window.conversationModel=(s,i)=>model(sections[s].items[i][1]).hira;`+s.slice(i);}
   if(file.endsWith('practice8.1.js')){const i=s.lastIndexOf('})();');s=s.slice(0,i)+`window.p81Test={matchesAnswer,rowsFor,choices};`+s.slice(i);}
   if(file.endsWith('practice8.2.js')){const i=s.lastIndexOf('})();');s=s.slice(0,i)+`window.p82Test={evaluateAnswer,matchesAnswer,rowsFor,choices};`+s.slice(i);}
   return r.fulfill({body:s,contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'});
  });
  await p.goto('http://answers.test/'+name+'.html');
  for(const style of ['formal','informal','casual']){
   const b=p.locator('#speechStyleControl [data-value="'+style+'"]');if(!await b.count()||await b.isDisabled())continue;await b.click();
   const result=await p.evaluate(({name,style})=>{
    let model,judge;
    if(name==='practice1.1'){model=modelSentence('私','学生',false);judge=matchesSentence;}
    if(name==='practice1.2'){model=style==='formal'?'私は学生です':style==='informal'?'私は学生だ':'私学生だよ';judge=answerMatch;}
    if(name==='practice7.1'){model=practice71Data[0].pastSentence;judge=(a,m)=>DrillAnswer.formAllowed(a)&&practice71Normalize(a)===practice71Normalize(m);}
    if(name==='practice7.2'){model=practice7Data[0].pastSentence;judge=(a,m)=>DrillAnswer.formAllowed(a)&&practice7Normalize(a)===practice7Normalize(m);}
    if(name==='practice7.3'){model=answerRows()[0].text;judge=answerMatch;}
    if(name==='practice8.1'){const r=p81Test.rowsFor(0)[0][0];model=r.text;judge=a=>p81Test.matchesAnswer(a,r);}
    if(name==='practice8.2'){const r=p82Test.rowsFor(0)[0][0];model=r.text;judge=a=>p82Test.matchesAnswer(a,r);}
    if(name==='composition1'){model=compositionState.views[0].item.jaKanji;judge=(a,m)=>compositionBestDiff(a,[m]).cost===0;}
    if(name==='pronunciation2'){model=p2.views[0].item.kanji;judge=(a,m)=>p2BestDiff(a,[m]).correct;}
    const base=model.replace(/[。？?]+$/,'').replace(/(?:よね|よ|ね)$/,'');
    return {suffix:['','よ','ね','よね'].map(end=>judge(base+end,model)),quoted:['よ','ね','よね'].map(end=>judge('「'+base+end+'。」',model)),question:judge(base+'？',model),extra:judge(base+'猫',model),model};
   },{name,style});
   result.suffix.forEach((v,i)=>check(v,true,`${name} ${style} suffix ${i}`));
   result.quoted.forEach((v,i)=>check(v,true,`${name} ${style} quoted suffix ${i}`));
   check(result.question,style!=='formal'&&name!=='practice8.2',`${name} ${style} question mark without ka`);
   check(result.extra,false,`${name} ${style} unrelated word`);
  }
  await p.locator('#speechStyleControl [data-value="formal"]').click();
  if(name==='practice7.1'){
   const v=await p.evaluate(()=>({repeated:practice71Normalize('本本を読んでいます')===practice71Normalize('はい本を読んでいます'),habit:practice71Normalize('映画をいつも見ます')===practice71Normalize('いつも映画を見ます'),missing:practice71Normalize('映画を見ます')===practice71Normalize('いつも映画を見ます')}));
   check(v.repeated,true,'p71 self-correction preserved');check(v.habit,true,'p71 reorder preserved');check(v.missing,false,'p71 Habit time required');
  }
  if(name==='practice7.2'){
   for(const a of ['お父さんは太っています','お父さんが太っています','お父さんお父さんは太っています','太っています'])check(await p.evaluate(a=>practice7Normalize(a)===practice7Normalize('はいお父さんは太っています'),a),true,'p72 allowed subject '+a);
   for(const a of ['お父さんを太っています','お父さんに太っています','お父さんは','はい'])check(await p.evaluate(a=>practice7Normalize(a)===practice7Normalize('はいお父さんは太っています'),a),false,'p72 reject '+a);
   for(const a of ['お兄さんはTシャツを着ています','お兄さんがTシャツを着ています','Tシャツを着ています'])check(await p.evaluate(a=>practice7Normalize(a)===practice7Normalize('はいお兄さんはTシャツを着ています'),a),true,'p72 subject and object '+a);
   check(await p.evaluate(()=>practice7Normalize('お兄さんをTシャツを着ています')===practice7Normalize('はいお兄さんはTシャツを着ています')),false,'p72 subject を rejected without blocking object を');
   for(const a of ['電話番号を覚えています','電話番号は覚えています','家の電話番号を覚えています','家の電話番号は覚えています','覚えています'])check(await p.evaluate(a=>practice7Normalize(a)===practice7Normalize('はい家の電話番号を覚えています'),a),true,'p72 phone object '+a);
   for(const a of ['電話番号が覚えています','家の電話番号が覚えています'])check(await p.evaluate(a=>practice7Normalize(a)===practice7Normalize('はい家の電話番号を覚えています'),a),false,'p72 phone が rejected '+a);
   for(const [m,variants] of [ ['夜十時に寝ました',['夜10時に寝ました','夜１０時に寝ました','夜じゅうじに寝ました']],['漢字を五十個覚えました',['漢字を50個覚えました','漢字を５０個覚えました','漢字をごじゅっこ覚えました','漢字をごじっこ覚えました','漢字をごじゅうこ覚えました']],['三年前に結婚しました',['3年前に結婚しました','３年前に結婚しました','さんねんまえに結婚しました']]]){
    for(const a of variants)check(await p.evaluate(({a,m})=>practice7Normalize(a)===practice7Normalize(m),{a,m}),true,'p72 number '+a);
   }
   check(await p.evaluate(()=>practice7Normalize('夜十一時に寝ました')===practice7Normalize('夜十時に寝ました')),false,'different number rejected');
   check(await p.evaluate(()=>practice7Data.every(v=>!/[0-9]+(?:時|個|年前)/.test(v.pastSentence+v.perfectSentence+v.xKanji+v.yKanji))),true,'p72 model kanji numerals');
  }
  if(name==='practice7.3'){
   for(const style of ['formal','informal','casual']){
    await p.locator('#speechStyleControl [data-value="'+style+'"]').click();
    const ending=style==='formal'?'いました':style==='informal'?'いた':'た';
    for(const time of ['今朝','けさ','今日の朝'])check(await p.evaluate(a=>qaMatch(a),time+'友達に会って'+ending),true,'p73 this morning alias '+style+'/'+time);
    for(const time of ['昨夜','昨晩','さくや','さくばん','昨日の晩'])check(await p.evaluate(a=>qaMatch(a,2),time+'出かけて'+ending),true,'p73 last night alias '+style+'/'+time);
    for(const [time,i,verb]of [['先ほど',4,'電話をかけて'],['昨日のお昼',3,'お風呂に入って']])check(await p.evaluate(({a,i})=>qaMatch(a,i),{a:time+verb+ending,i}),true,'p73 English cue synonym '+time);
    check(await p.evaluate(a=>qaMatch(a),'昨夜友達に会って'+ending),false,'p73 night is not morning');
    check(await p.evaluate(a=>qaMatch(a,2),'今朝出かけて'+ending),false,'p73 morning is not night');
   }
   await p.locator('#speechStyleControl [data-value="casual"]').click();
   check(await p.evaluate(a=>qaMatch(a),'会ってた'),true,'p73 Casual contracted past affirmative accepted');
   check(await p.evaluate(a=>qaMatch(a),'会っていた'),true,'p73 Casual non-contracted past affirmative accepted');
   check(await p.evaluate(a=>qaMatch(a,0,'no'),'会ってなかった'),true,'p73 Casual contracted past negative accepted');
   check(await p.evaluate(a=>qaMatch(a,0,'no'),'会っていなかった'),true,'p73 Casual non-contracted past negative accepted');
   await p.locator('#speechStyleControl [data-value="formal"]').click();
   for(const a of ['会っていました','はい会っていました','会ってました','友達と会っていました','今日の午前中友達と会っていました','今日の午前中会っていました','今日の午前中今日の午前中会っていました','友達に友達に会っていました','はいはい会っていました'])check(await p.evaluate(a=>qaMatch(a),a),true,'p73 allowed '+a);
   for(const a of ['今日の午後会っていました','昨日の夜会っていました','今日の午前中昨日の夜会っていました','会っていました？','会っていましたか','はい','えーと、はい、'])check(await p.evaluate(a=>qaMatch(a),a),false,'p73 reject '+a);
   for(const [a,expected] of [['会っていませんでした',true],['会ってませんでした',true],['今日の午前中会っていませんでした',true],['昨日の夜会っていませんでした',false],['はい会っていませんでした',false],['いいえ会っていました',false]])check(await p.evaluate(a=>qaMatch(a,0,'no'),a),expected,'p73 negative '+a);
   for(const [i,time,verb] of [[1,'今日の午後','乗っていました'],[2,'昨日の夜','出かけていました'],[3,'昨日の昼','お風呂に入っていました'],[4,'さっき','電話をかけていました']]){
    check(await p.evaluate(({i,verb})=>qaMatch(verb,i),{i,verb}),true,'p73 row '+i+' omitted time');
    check(await p.evaluate(({i,time,verb})=>qaMatch(time+verb,i),{i,time,verb}),true,'p73 row '+i+' matching time');
    check(await p.evaluate(({i,verb})=>qaMatch('今日の午前中'+verb,i),{i,verb}),false,'p73 row '+i+' wrong time');
   }
   check(await p.evaluate(()=>answerMatch('昨日の午前中何をしていました','昨日の午前中何をしていましたか')),false,'formal question requires ka');
   check(await p.evaluate(()=>answerMatch('昨日の午前中何をしていましたか？','昨日の午前中何をしていましたか。')),true,'formal ka question accepted');
   check(await p.evaluate(()=>answerMatch('昨日の朝じゅうじ手紙を書いていました','昨日の朝十時手紙を書いていました')),true,'p73 numeric kana');
   for(const [a,m]of [['昨日の午前十時手紙を書いていました','昨日の朝十時手紙を書いていました'],['昨日の午後八時歌を歌っていました','昨日の夜八時歌を歌っていました'],['昨日の午後九時漢字を覚えていました','昨日の夜九時漢字を覚えていました']])check(await p.evaluate(({a,m})=>answerMatch(a,m),{a,m}),true,'p73 equivalent am/pm time '+a);
   check(await p.evaluate(()=>answerMatch('昨日の午前九時手紙を書いていました','昨日の朝十時手紙を書いていました')),false,'p73 different hour rejected');

   check(await p.evaluate(()=>answerRows().every(r=>!/[0-9]+(?:時|個|年前)/.test(r.text))),true,'p73 model kanji numerals');
   check(await p.evaluate(()=>answerExamples().every(r=>r.marks.every(m=>!/[0-9]+(?:時|個|年前)/.test(m)))),true,'p73 highlighted model tokens also use kanji numerals');
   // Exercise the real recording-result predicate with row time metadata in every style.
   for(const style of ['informal','casual']){
    await p.locator('#speechStyleControl [data-value="'+style+'"]').click();
    const ending=style==='informal'?'いた':'た';
    check(await p.evaluate(a=>qaMatch(a),'会って'+ending),true,'p73 '+style+' time omitted');
    check(await p.evaluate(a=>qaMatch(a),'昨日の夜会って'+ending),false,'p73 '+style+' wrong time');
   }
  }
  if(name==='practice7.1'){
   check(await p.evaluate(()=>practice71Normalize('はい私は今本を読んでいます')===practice71Normalize('はい読んでいます')),true,'p71 full first-person response');
   check(await p.evaluate(()=>practice71Normalize('はい読んでます')===practice71Normalize('はい読んでいます')),true,'p71 てます omission accepted');
   check(await p.evaluate(()=>practice71Normalize('いいえ読んでません')===practice71Normalize('いいえ読んでいません')),true,'p71 てません omission accepted');
   check(await p.evaluate(()=>practice71Normalize('えーと、はい、')===practice71Normalize('はい読んでいます')),false,'p71 filler + response word only rejected');
   check(await p.evaluate(()=>practice71Normalize('はい読んでいません')===practice71Normalize('はい読んでいます')),false,'p71 polarity contradiction rejected');
   await p.locator('#speechStyleControl [data-value="casual"]').click();
   const canonical = await p.evaluate(() => [
    DrillAnswer.canonicalizeCasualProgressive('読んでる'),
    DrillAnswer.canonicalizeCasualProgressive('泳いでた'),
    DrillAnswer.canonicalizeCasualProgressive('読んでない'),
    DrillAnswer.canonicalizeCasualProgressive('泳いでなかった')
   ]);
   check(canonical.join('|'),'読んでいる|泳いでいた|読んでいない|泳いでいなかった','four Casual progressive contractions share expanded comparison forms');
   check(await p.evaluate(()=>DrillAnswer.canonicalizeCasualProgressive('読んでません')),'読んでません','てません is not contracted by the four-form rule');
   for (const [actual,expanded] of [
    ['はい本を読んでるよ','はい本を読んでいるよ'],
    ['ううん読んでないよ','ううん読んでいないよ']
   ]) check(await p.evaluate(({actual,expanded})=>practice71Normalize(actual)===practice71Normalize(expanded),{actual,expanded}),true,'p71 Casual contracted/non-contracted answer equivalence '+actual);
  }
  if(name==='practice7.2'){
   check(await p.evaluate(()=>practice7Normalize('はい私は家の電話番号を覚えています')===practice7Normalize('はい覚えています')),true,'p72 full first-person response');
   check(await p.evaluate(()=>practice7Normalize('はい太ってます')===practice7Normalize('はいお父さんは太っています')),true,'p72 てます omission accepted');
   check(await p.evaluate(()=>practice7Normalize('いいえ太ってません')===practice7Normalize('いいえお父さんは太っていません')),true,'p72 てません omission accepted');
   check(await p.evaluate(()=>practice7Normalize('えーと、はい、')===practice7Normalize('はいお父さんは太っています')),false,'p72 filler + response word only rejected');
   check(await p.evaluate(()=>practice7Normalize('私を家の電話番号を覚えています')===practice7Normalize('はい覚えています')),false,'p72 self subject を rejected');
   check(await p.evaluate(()=>practice7Normalize('私は太っています')===practice7Normalize('はい太っています')),false,'p72 cannot replace father subject with self');
   await p.locator('#speechStyleControl [data-value="casual"]').click();
   for (const [actual,expanded] of [
    ['うん太ってるよ','うん太っているよ'],
    ['ううん太ってないよ','ううん太っていないよ']
   ]) check(await p.evaluate(({actual,expanded})=>practice7Normalize(actual)===practice7Normalize(expanded),{actual,expanded}),true,'p72 Casual contracted/non-contracted answer equivalence '+actual);
   check(await p.evaluate(()=>practice7Normalize('知ってないよ')===practice7Normalize('知らないよ')),false,'p72 知る negative exception remains');
  }
  if(name==='practice1.2'){
   await p.locator('#speechStyleControl [data-value="formal"]').click();

   // Use the real row callbacks and saved-result predicate, not a synthetic matcher.
   const yes=p.locator('#drill1Container button.answer-choice[data-answer="yes"], #drill1Container button[aria-pressed]').first();
   if(await yes.getAttribute('aria-pressed')!=='true')await yes.click();
   const out=await p.evaluate(()=>{
    isAutoPlay=false;
    const key='p2_drill1_a_0',v=practice2State.views[key];
    const refs=practice2State.replyReferences[key](),full=refs[0],short=refs[1];
    const repeated='はいはい、'+short;
    return [short,full,full.replace('はい','いいえ'),'はい','えーと、はい、'].map(text=>{
     processResult(text,short,()=>short,v.resultSpan,v.correctionBox,v.corrListenBtn,v.corrTextSpan,()=>null,.75,key);
     return [text,practice2State.savedResults[key].isCorrect];
    });
   });
   check(JSON.stringify(out),JSON.stringify(out.map((v,i)=>[v[0],i<2])),'p12 short/full/polarity/response-word-only');
   const select=p.locator('#drill2Container select').first();
   await select.selectOption({index:1});
   const majors=await p.evaluate(()=>{
    const key=Object.keys(practice2State.replyReferences).find(k=>k.startsWith('p2_drill2_'));
    const refs=practice2State.replyReferences[key](),short=refs[0].split('は、').at(-1),v=practice2State.views[key];
    return [short,...refs,'私の専攻は'+short].map(text=>{
     processResult(text,short,()=>short,v.resultSpan,v.correctionBox,v.corrListenBtn,v.corrTextSpan,()=>null,.75,key);
     return practice2State.savedResults[key].isCorrect;
    });
   });
   check(JSON.stringify(majors),JSON.stringify([true,true,true,false]),'p12 major short/full/partial/wrong owner');
   await p.locator('#speechStyleControl [data-value="casual"]').click();
   check(await p.evaluate(()=>{
    const key='p2_drill1_a_0',v=practice2State.views[key],refs=practice2State.replyReferences[key]();
    processResult(refs[3],refs[1],()=>refs[1],v.resultSpan,v.correctionBox,v.corrListenBtn,v.corrTextSpan,()=>null,.75,key);
    return practice2State.savedResults[key].isCorrect;
   }),true,'p12 casual topic particle optional in full response');
  }
  if(name==='practice8.1'){
   await p.locator('#speechStyleControl [data-value="formal"]').click();
   const p81Results=await p.evaluate(()=>{
    p81Test.choices.delete('self-0-response');
    const unselectedRow=p81Test.rowsFor(1)[0][1];
    const unselected=p81Test.matchesAnswer('はい、好きです',unselectedRow);
    p81Test.choices.set('self-0-response','yes');
    const yesRow=p81Test.rowsFor(1)[0][1];
    const yesShort=p81Test.matchesAnswer('はい、好きです',yesRow);
    const yesFull=p81Test.matchesAnswer('はい、コーヒーを飲むのが、好きです',yesRow);
    const yesOmitResp=p81Test.matchesAnswer('好きです',yesRow);
    const yesPolarityMismatch=p81Test.matchesAnswer('いいえ、好きじゃないです',yesRow);
    const yesEuphemism=p81Test.matchesAnswer('はい、きらいじゃないです',yesRow)||p81Test.matchesAnswer('きらいじゃないです',yesRow);
    const yesRespOnly=p81Test.matchesAnswer('はい',yesRow)||p81Test.matchesAnswer('はい、',yesRow)||p81Test.matchesAnswer('えーと、はい',yesRow);
    p81Test.choices.set('self-0-response','no');
    const noRow=p81Test.rowsFor(1)[0][1];
    const noShort=p81Test.matchesAnswer('いいえ、好きじゃないです',noRow);
    return {unselected,yesShort,yesFull,yesOmitResp,yesPolarityMismatch,yesEuphemism,yesRespOnly,noShort};
   });
   check(p81Results.unselected,false,'p81 unselected rejected');
   check(p81Results.yesShort,true,'p81 affirmative model accepted');
   check(p81Results.yesFull,true,'p81 affirmative full-element accepted');
   check(p81Results.yesOmitResp,true,'p81 affirmative omission accepted');
   check(p81Results.yesPolarityMismatch,false,'p81 polarity contradiction rejected');
   check(p81Results.yesEuphemism,false,'p81 euphemistic double negative きらいじゃないです rejected');
   check(p81Results.yesRespOnly,false,'p81 response word only (with punctuation/filler) rejected');
   check(p81Results.noShort,true,'p81 negative model accepted');
  }
  if(name==='practice8.2'){
   await p.locator('#speechStyleControl [data-value="formal"]').click();
   const p82Results=await p.evaluate(()=>{
    p82Test.choices.delete('yn-0-a');
    const unselectedRow=p82Test.rowsFor(2)[0][1];
    const unselected=p82Test.evaluateAnswer('はい、します',unselectedRow);
    p82Test.choices.set('yn-0-a','yes');
    const yesRow=p82Test.rowsFor(2)[0][1];
    const yesAccepted=p82Test.evaluateAnswer('はい、します',yesRow);
    const yesFull=p82Test.evaluateAnswer('はい、誕生日に、何か、します',yesRow);
    const yesPolarityMismatch=p82Test.evaluateAnswer('いいえ、何も、しません',yesRow);
    const yesRespOnly=p82Test.evaluateAnswer('はい',yesRow);
    const yesFillerRespOnly=p82Test.evaluateAnswer('えーと、はい、',yesRow);
    const yesMissingPred=p82Test.evaluateAnswer('はい、誕生日に何か',yesRow);
    p82Test.choices.set('yn-0-a','no');
    const noRow=p82Test.rowsFor(2)[0][1];
    const noAccepted=p82Test.evaluateAnswer('いいえ、何も、しません',noRow);
    const noPolarityMismatch=p82Test.evaluateAnswer('はい、します',noRow);
    const noRespOnly=p82Test.evaluateAnswer('いいえ',noRow);
    const noFillerRespOnly=p82Test.evaluateAnswer('あのう、いいえ。',noRow);
    const noMissingPred=p82Test.evaluateAnswer('いいえ、誕生日に何も',noRow);
    return {unselected,yesAccepted,yesFull,yesPolarityMismatch,yesRespOnly,yesFillerRespOnly,yesMissingPred,noAccepted,noPolarityMismatch,noRespOnly,noFillerRespOnly,noMissingPred};
   });
   check(p82Results.unselected,'accepted','p82 unselected state');
   check(p82Results.yesAccepted,'accepted','p82 affirmative accepted');
   check(p82Results.yesFull,'accepted','p82 affirmative full accepted');
   check(p82Results.yesPolarityMismatch,'mismatch','p82 affirmative polarity contradiction');
   check(p82Results.yesRespOnly,'incomplete','p82 affirmative response word only -> incomplete');
   check(p82Results.yesFillerRespOnly,'incomplete','p82 affirmative filler + punctuation response word only -> incomplete');
   check(p82Results.yesMissingPred,'incomplete','p82 affirmative missing predicate -> incomplete');
   check(p82Results.noAccepted,'accepted','p82 negative accepted');
   check(p82Results.noPolarityMismatch,'mismatch','p82 negative polarity contradiction');
   check(p82Results.noRespOnly,'incomplete','p82 negative response word only -> incomplete');
   check(p82Results.noFillerRespOnly,'incomplete','p82 negative filler + punctuation response word only -> incomplete');
   check(p82Results.noMissingPred,'incomplete','p82 negative missing predicate -> incomplete');
  }
  if(name==='practice7.3'){
   for(const style of ['formal','informal','casual']){
    await p.locator('#speechStyleControl [data-value="'+style+'"]').click();
    const ending=style==='formal'?'いました':style==='informal'?'いた':'た';
    for(const time of ['今朝','けさ','今日の朝'])check(await p.evaluate(a=>qaMatch(a),time+'友達に会って'+ending),true,'p73 this morning alias '+style+'/'+time);
    for(const time of ['昨夜','昨晩','さくや','さくばん','昨日の晩'])check(await p.evaluate(a=>qaMatch(a,2),time+'出かけて'+ending),true,'p73 last night alias '+style+'/'+time);
    for(const [time,i,verb]of [['先ほど',4,'電話をかけて'],['昨日のお昼',3,'お風呂に入って']])check(await p.evaluate(({a,i})=>qaMatch(a,i),{a:time+verb+ending,i}),true,'p73 English cue synonym '+time);
    check(await p.evaluate(a=>qaMatch(a),'昨夜友達に会って'+ending),false,'p73 night is not morning');
    check(await p.evaluate(a=>qaMatch(a,2),'今朝出かけて'+ending),false,'p73 morning is not night');
   }
   await p.locator('#speechStyleControl [data-value="formal"]').click();
   await p.locator('#speechStyleControl [data-value="formal"]').click();
   for(const [text,section,index,want] of [
    ['母を手伝っていました',1,0,true],['昨日の午前中母を手伝っていました',1,0,true],
    ['私は昨日の午前中母を手伝っていました',1,0,true],['昨日の午後母を手伝っていました',1,0,false],
    ['去年まで持っていました',2,0,true],['去年まで車を持っていました',2,0,true],
    ['私は去年まで車を持っていました',2,0,true],['去年まで自転車を持っていました',2,0,false],
    ['去年まで持っています',2,0,false],['持っていました',2,0,false]
   ])check(await p.evaluate(({text,section,index})=>conversationMatch(text,section,index),{text,section,index}),want,'p73 conversation '+text);
   check(await p.evaluate(()=>conversationModel(1,0)),'ははをてつだっていました。','p73 short model');
   for(const style of ['informal','casual']){
    await p.locator('#speechStyleControl [data-value="'+style+'"]').click();
    const end=style==='casual'?'てた':'ていた';
    for(const text of ['去年まで持っ'+end,'去年まで車を持っ'+end,'私は去年まで車を持っ'+end])
     check(await p.evaluate(text=>conversationMatch(text,2,0),text),true,'p73 '+style+' full/short '+text);
   }
  }
  // Symbols are audited, not broadened in this change.
  if(name==='composition1')check(await p.evaluate(()=>compositionBestDiff('天気がいいです【】',['天気がいいです']).cost===0),false,'composition synthetic brackets unchanged');
  if(name==='pronunciation2')check(await p.evaluate(()=>p2BestDiff('天気がいいです【】',['天気がいいです']).correct),true,'p2 brackets already ignored');
  if(name==='practice7.1'){
   check(await p.evaluate(()=>practice71Normalize('いろいろ食べます').replace(/よ$/,'')),'いろいろたべます','reduplicated word いろいろ not collapsed');
   check(await p.evaluate(()=>practice71Normalize('まだまだあります').replace(/よ$/,'')),'まだまだあります','reduplicated word まだまだ not collapsed');
   check(await p.evaluate(()=>practice71Normalize('ますます増えます').replace(/よ$/,'')),'ますます増えます','reduplicated word ますます not collapsed');
  }
  if(name==='practice7.3'){
   check(await p.evaluate(()=>DrillAnswer.isResponseWordOnly('はい')),true,'response word only: はい');
   check(await p.evaluate(()=>DrillAnswer.isResponseWordOnly('はい、')),true,'response word only: はい、');
   check(await p.evaluate(()=>DrillAnswer.isResponseWordOnly('えーと、いいえ。')),true,'response word only: えーと、いいえ。');
   check(await p.evaluate(()=>DrillAnswer.isResponseWordOnly('はい、会っていました')),false,'response word with predicate is not response-word-only');
   check(await p.evaluate(()=>DrillAnswer.expandYnAlternatives('今日の午前中友達と会っていました',['morning','meet_friend']).includes('今朝友達に会っていました')),true,'common Y/N alternatives expansion');
   // Speech filler stripping (ja / de) & isResponseWordOnly unification
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('えーと、あのー、はい、好きです','ja')),'はい、好きです','ja filler strip: multiple leading with punctuation');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('えー、うーん、うん、食べました','ja')),'うん、食べました','ja filler strip: keeps うん');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('ええ、そうです','ja')),'ええ、そうです','ja filler strip: keeps ええ');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('あの人は学生です','ja')),'あの人は学生です','ja filler strip: keeps あの (excluded from fillers)');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('まあまあです','ja')),'まあまあです','ja filler strip: keeps まあ (excluded from fillers)');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('私はえーと学生です','ja')),'私はえーと学生です','ja filler strip: keeps registered filler in mid-sentence');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('えーと学生です','ja')),'学生です','ja filler strip: removes remaining registered filler at start');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('Ähm, ich bin öh nach Hause gegangen.','de')),'ich bin nach Hause gegangen.','de filler strip: leading and mid-sentence');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('Wir wählen, zählen und nähen.','de')),'Wir wählen, zählen und nähen.','de filler strip: does not break wählen/zählen/nähen');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('Hm, also ja genau okay.','de')),'Hm, also ja genau okay.','de filler strip: keeps hm/also/ja/genau/okay');
   check(await p.evaluate(()=>DrillAnswer.stripSpeechFillers('Oh, ich bin oh nach Hause gegangen.','de')),'Oh, ich bin oh nach Hause gegangen.','de filler strip: keeps Oh/oh');
   check(await p.evaluate(()=>DrillAnswer.isResponseWordOnly('あのー、はい')),true,'response word only with あのー');
   check(await p.evaluate(()=>typeof DrillAnswer.collapseAdjacentRepeats),'undefined','collapseAdjacentRepeats removed from DrillAnswer');
   check(await p.evaluate(()=>DrillAnswer.isResponseWordOnly('えー、はい')),true,'response word only with えー');
  }
  assert.deepEqual(errors,[],name+' browser errors');await p.close();
 }
 const p00=await browser.newPage(),p00Errors=[];
 p00.on('pageerror',e=>p00Errors.push(e.message));
 await p00.route('http://answers.test/**',r=>{
  const file=path.join(root,new URL(r.request().url()).pathname);
  if(!fs.existsSync(file))return r.fulfill({status:404,body:''});
  const s=fs.readFileSync(file,'utf8');
  return r.fulfill({body:s,contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html'});
 });
 await p00.addInitScript(()=>{
  window.__p00Spoken=[];window.__p00Revoked=[];
  window.SpeechRecognition=class{};window.MediaRecorder=class{};
  URL.revokeObjectURL=url=>window.__p00Revoked.push(url);
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],addEventListener(){},cancel(){},speak(u){window.__p00Spoken.push(u.text);}}});
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 });
 await p00.goto('http://answers.test/practice0.0.html');
 const p00StyleResults=[];
 for(const style of ['formal','informal','casual']){
  await p00.locator('#speechStyleControl [data-value="'+style+'"]').click();
  const data=await p00.evaluate(style=>{
   const state=window.practice00State;
   const drill1=state.rowsFor(0)[0][0];
   const question=state.rowsFor(1)[0].find(row=>row.id==='dr2-1-q');
   state.updateYnChoice('dr2-1-a','yes');
   const yes=state.rowsFor(1)[0].find(row=>row.id==='dr2-1-a');
   state.updateYnChoice('dr2-1-a','no');
   const no=state.rowsFor(1)[0].find(row=>row.id==='dr2-1-a');
   const example=document.querySelector('.p81-example .p81-model')?.textContent||'';
   return {
    example,drill1:drill1.text,question:question.text,yesText:yes.text,noText:no.text,
    questionPlain:state.evaluateAnswer(style==='formal'?'もう、コーヒーを、飲みました':'もう、コーヒーを、飲んだ',question),
    questionWithKa:state.evaluateAnswer(style==='formal'?'もう、コーヒーを、飲みましたか。':'もう、コーヒーを、飲んだか。',question),
    questionBadEndings:style==='formal'?['かよ','かね','かよね'].map(suffix=>state.evaluateAnswer('もう、コーヒーを、飲みました'+suffix,question)):[],
    drill1Accepted:state.evaluateAnswer(style==='formal'?'テストを、します。':style==='informal'?'テストを、する。':'テスト、するよ。',drill1),
    yesCandidate:state.evaluateAnswer(style==='formal'?'はい、もう、飲みました。':style==='informal'?'うん、もう、飲んだ。':'うん、もう、飲んだよ。',yes),
    yesWithoutResponseWord:state.evaluateAnswer(style==='formal'?'もう、飲みました。':style==='informal'?'もう、飲んだ。':'もう、飲んだよ。',yes),
    noCandidate:state.evaluateAnswer(style==='formal'?'いいえ、まだ、飲んでいません。':style==='informal'?'ううん、まだ、飲んでいない。':'ううん、まだ、飲んでないよ。',no),
    yesHasResponseWord:yes.text.includes('うん')
   };
  },style);
  await p00.locator('.p81-example .ex-audio-btn').click();
  data.tts=await p00.evaluate(()=>window.__p00Spoken.at(-1)||null);
  p00StyleResults.push({style,...data});
 }
 await p00.locator('#speechStyleControl [data-value="casual"]').click();
 const p00SavedSnapshot=await p00.evaluate(()=>{
  const state=window.practice00State,row=state.rowsFor(0)[0][0],key=state.keyFor(row);
  state.saved.set(key,{raw:'テスト、するよ。',modelText:'テスト、するよ。',modelHira:'てすと、するよ。',style:'casual',question:false,answerCandidates:[...row.answerRule.accepted],judgment:'accepted',status:'accepted',url:null});
  const before=state.saved.get(key).judgment;
  document.querySelector('#speechStyleControl [data-value="formal"]').click();
  state.showResult(key);
  return {before,after:state.saved.get(key).judgment,status:state.saved.get(key).status};
 });
 assert.deepEqual(p00StyleResults,[
  {style:'formal',example:'これは、テストです。',drill1:'テストを、します。',question:'もう、コーヒーを、飲みましたか。',yesText:'はい、もう、飲みました。',noText:'いいえ、まだ、飲んでいません。',questionPlain:'incomplete',questionWithKa:'accepted',questionBadEndings:['mismatch','mismatch','mismatch'],drill1Accepted:'accepted',yesCandidate:'accepted',yesWithoutResponseWord:'accepted',noCandidate:'accepted',yesHasResponseWord:false,tts:'これは、テストです。'},
  {style:'informal',example:'これは、テストだ。',drill1:'テストを、する。',question:'もう、コーヒーを、飲んだ？',yesText:'もう、飲んだ。',noText:'まだ、飲んでいない。',questionPlain:'accepted',questionWithKa:'accepted',questionBadEndings:[],drill1Accepted:'accepted',yesCandidate:'accepted',yesWithoutResponseWord:'accepted',noCandidate:'accepted',yesHasResponseWord:false,tts:'これは、テストだ。'},
  {style:'casual',example:'これ、テストだよ。',drill1:'テスト、するよ。',question:'もう、コーヒー、飲んだ？',yesText:'うん、もう、飲んだよ。',noText:'ううん、まだ、飲んでないよ。',questionPlain:'accepted',questionWithKa:'mismatch',questionBadEndings:[],drill1Accepted:'accepted',yesCandidate:'accepted',yesWithoutResponseWord:'accepted',noCandidate:'accepted',yesHasResponseWord:true,tts:'これ、テストだよ。'}
 ],'P0.0 Speech Style must update Example/Drill models, TTS, question forms and learner candidates');
 assert.deepEqual(p00SavedSnapshot,{before:'accepted',after:'accepted',status:'accepted'},'P0.0 saved judgments remain unchanged after Speech Style changes');
 await p00.locator('#speechStyleControl [data-value="casual"]').click();
 const p00RecordingSnapshot=await p00.evaluate(()=>{
  const state=window.practice00State,row=state.rowsFor(0)[0][0],key=state.keyFor(row);
  const toggle=document.querySelector('#togglePlaybackMode');toggle.checked=false;toggle.dispatchEvent(new Event('change',{bubbles:true}));
  state.saved.set(key,{url:'blob:old',raw:'old',modelText:row.text,modelHira:row.hira,style:'casual',question:false,answerCandidates:[...row.answerRule.accepted],judgment:'mismatch',status:'mismatch'});
  window.DrillAudio.startRecordingSession=options=>{
   options.onStart({key:options.key,manual:false,stopping:false});
   options.onComplete({stopReason:'completed',recordingStarted:true,discard:false,hasValidStt:true,hasAudio:false,raw:'テスト、するよ。',url:null,speechStarted:true});
  };
  state.record(key,row);
  const saved=state.saved.get(key);
  document.querySelector('#speechStyleControl [data-value="formal"]').click();
  state.showResult(key);
  return {style:saved.style,judgment:saved.judgment,status:saved.status,url:saved.url,currentStyle:state.getStyle(),revoked:[...window.__p00Revoked]};
 });
 assert.deepEqual(p00RecordingSnapshot,{style:'casual',judgment:'accepted',status:'accepted',url:null,currentStyle:'formal',revoked:['blob:old']},'P0.0 recording stores the recording-time style/judgment and releases replaced audio even when the new result has no URL');
 await p00.locator('#speechStyleControl [data-value="casual"]').click();
 const p00DiscardedRecording=await p00.evaluate(()=>{
  const state=window.practice00State,row=state.rowsFor(0)[0][0],key=state.keyFor(row);
  state.saved.set(key,{url:'blob:keep',raw:'テスト、するよ。',modelText:row.text,modelHira:row.hira,style:'casual',question:false,answerCandidates:[...row.answerRule.accepted],judgment:'accepted',status:'accepted'});
  window.DrillAudio.startRecordingSession=options=>{
   options.onStart({key:options.key,manual:false,stopping:false});
   options.onComplete({stopReason:'completed',recordingStarted:true,discard:true,hasValidStt:false,hasAudio:true,raw:'',url:'blob:discard',speechStarted:true});
  };
  state.record(key,row);
  return {url:state.saved.get(key).url,revoked:[...window.__p00Revoked]};
 });
 assert.deepEqual(p00DiscardedRecording,{url:'blob:keep',revoked:['blob:old','blob:discard']},'P0.0 discarded recording preserves the previous saved URL and releases only the temporary URL');
 await p00.locator('#speechStyleControl [data-value="formal"]').click();
 const p00Judgments=await p00.evaluate(()=>{
  const state=window.practice00State;
  const unselected=state.rowsFor(1)[0].find(row=>row.id==='dr2-1-a');
  state.choices.set('dr2-1-a','yes');
  const rows=state.rowsFor(1)[0];
  const yes=rows.find(row=>row.id==='dr2-1-a');
  const question=rows.find(row=>row.id==='dr2-1-q');
  const exact=DrillAnswer.classifyThreeStage('one two',['one two'],x=>x);
  const partial=DrillAnswer.classifyThreeStage('one tw',['one two'],x=>x);
  const fragment=DrillAnswer.classifyThreeStage('two',['one two'],x=>x);
  const trailing=DrillAnswer.classifyThreeStage('one two three',['one two'],x=>x);
  const format=DrillAnswer.classifyThreeStage('one two',['one two'],x=>x,()=>false);
  return {
   unselected:state.evaluateAnswer('はい',unselected),
   accepted:state.evaluateAnswer('はい、もう、飲みました。',yes),
   partialWord:state.evaluateAnswer('はい、もう、飲み',yes),
   responseOnly:state.evaluateAnswer('はい',yes),
   opposite:state.evaluateAnswer('いいえ、まだ、飲んでいません。',yes),
   extra:state.evaluateAnswer('はい、もう、飲みました、今日',yes),
   internal:state.evaluateAnswer('もう、はい',yes),
   questionFormat:state.evaluateAnswer('もう、コーヒーを飲みました?',question),
   questionExact:state.evaluateAnswer('もう、コーヒーを、飲みましたか？',question),
   helper:{exact:exact.judgment,partial:partial.judgment,fragment:fragment.judgment,trailing:trailing.judgment,format:format.judgment,empty:DrillAnswer.classifyThreeStage('  ',['one two'],x=>x.trim())},
   sharedDiff:{
    replacement:(()=>{const d=DrillAnswer.computeMismatchDiff(['a','x'],[['a','b']]);return [d.cost,[...d.redTokenIndexes],[...d.missingTokenIndexes]];})(),
    missing:(()=>{const d=DrillAnswer.computeMismatchDiff(['a','c'],[['a','b','c']]);return [d.cost,[...d.redTokenIndexes],[...d.missingTokenIndexes]];})(),
    bestCandidate:(()=>{const d=DrillAnswer.computeMismatchDiff(['a','b'],[['a','c','c','c'],['a','b','c']]);return [d.candidateIndex,d.cost,[...d.missingTokenIndexes]];})()
   }
  };
 });
 const expectedP00={
  unselected:'mismatch',accepted:'accepted',partialWord:'incomplete',responseOnly:'incomplete',
  opposite:'mismatch',extra:'mismatch',internal:'mismatch',
  questionFormat:'mismatch',questionExact:'accepted',
  helper:{exact:'accepted',partial:'incomplete',fragment:'mismatch',trailing:'mismatch',format:'mismatch',empty:null},
  sharedDiff:{
   replacement:[1,[1],[]],
   missing:[1,[],[1]],
   bestCandidate:[1,1,[2]]
  }
 };
 assert.deepEqual(p00Judgments,expectedP00,'Practice 0.0 and shared classifier must follow the common three-stage contract');
 const p00Feedback=await p00.evaluate(()=>{
  const state=window.practice00State;
  const save=(row,raw)=>{
   const key=state.keyFor(row);
   state.saved.set(key,{raw,modelText:row.text,modelHira:row.hira,status:null,judgment:null,url:null});
   state.showResult(key);
   return {key,result:document.querySelector('[data-row="'+row.id+'"] .result-text'),status:state.saved.get(key).status};
  };
  const firstModel=state.rowsFor(0)[0][0],secondModel=state.rowsFor(0)[1][0];
  const formatRaw='テストを、します？';
  const formatClassification=state.classifyAnswer(formatRaw,firstModel);
  const formatKey=state.keyFor(firstModel);
  state.saved.set(formatKey,{raw:formatRaw,modelText:firstModel.text,modelHira:firstModel.hira,style:'formal',question:false,answerCandidates:[...firstModel.answerRule.accepted],judgment:'mismatch',reason:formatClassification?.reason,status:'mismatch'});
  state.showResult(formatKey);
  const formatMismatch=document.querySelector('[data-row="'+firstModel.id+'"] .result-text');
  const formatMark=[...formatMismatch.querySelectorAll('.p00-mismatch-error')].map(e=>e.textContent).join('');
  const drill1Accepted=save(firstModel,firstModel.text),drill1Copy=state.entriesFor82(0)[0];
  const secondAccepted=state.evaluateAnswer(secondModel.text,secondModel);
  const firstIncomplete=state.evaluateAnswer('テストをし',firstModel),firstMismatch=state.evaluateAnswer('テストを食べます',firstModel);

  const question=state.rowsFor(1)[0].find(row=>row.id==='dr2-1-q');
  const saveQuestion=raw=>save(question,raw);
  const accepted=saveQuestion(question.text),acceptedCopy=state.entriesFor82(1)[0];
  const incomplete=saveQuestion('もう、コーヒーを'),incompleteCopy=state.entriesFor82(1)[0];
  const incompleteSvg=incomplete.result.querySelector('.p82-incomplete-svg');
  const incompleteStyle=incompleteSvg?getComputedStyle(incompleteSvg):null;
  const mismatchRaw='えーと、もう、コーヒー、食べましたか。';
  const mismatch=saveQuestion(mismatchRaw),mismatchCopy=state.entriesFor82(1)[0];
  const start=mismatch.result.querySelector('.p00-mismatch-start'),rest=mismatch.result.querySelector('.p00-mismatch-rest');
  const fire=mismatch.result.querySelector('.feedback-retry-fire'),keep=mismatch.result.querySelector('.feedback-retry-label .custom-tip-box');
  const content=mismatch.result.querySelector('.p00-mismatch-content');
  const correction=mismatch.result.closest('.recording-result')?.querySelector('.correction-box');
  const before=(a,b)=>Boolean(a&&b&&(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING));
  const mismatchErrorText=[...mismatch.result.querySelectorAll('.p00-mismatch-error')].map(e=>e.textContent).join('');
  const fillerMarked=[...mismatch.result.querySelectorAll('.p00-mismatch-error')].some(e=>e.textContent.includes('えーと'));
  const line=mismatch.result.closest('.recording-controls');
  const oldWidth=line.style.width,oldMaxWidth=line.style.maxWidth;
  line.style.setProperty('width','900px','important');
  line.style.setProperty('max-width','none','important');
  const wideKeep=keep.getBoundingClientRect(),wideStart=start.getBoundingClientRect(),wideRest=[...rest.getClientRects()];
  line.style.setProperty('width','360px','important');
  const narrowKeep=keep.getBoundingClientRect(),narrowRest=[...rest.getClientRects()];
  line.style.width=oldWidth;line.style.maxWidth=oldMaxWidth;

  const leadingGap=saveQuestion('コーヒーを飲みましたか。');
  const leadingGapCopy=state.entriesFor82(1)[0];
  saveQuestion(mismatchRaw);

  state.updateYnChoice('dr2-1-a','yes');
  const response=state.rowsFor(1)[0].find(row=>row.id==='dr2-1-a');
  const responseRaw='はい、もう、コーヒーを、食べました。';
  const responseResult=save(response,responseRaw);
  const responseErrors=[...responseResult.result.querySelectorAll('.p00-mismatch-error')].map(e=>e.textContent).join('');
  const responseCoffeeMarked=[...responseResult.result.querySelectorAll('.p00-mismatch-error')].some(e=>e.textContent.includes('コーヒー'));
  const copyText=state.buildCumulativeCopyText82(1);
  return {
   formatReason:formatClassification?.reason,formatMark,
   drill1Status:drill1Accepted.status,drill1HasCheck:drill1Accepted.result.querySelector('.feedback-status-accepted')!==null,
   drill1Copy,secondAccepted,firstIncomplete,firstMismatch,
   acceptedStatus:accepted.status,acceptedHasCheck:accepted.result.querySelector('.feedback-status-accepted')!==null,acceptedCopy,
   incompleteStatus:incomplete.status,incompleteHasFootprints:Boolean(incompleteSvg),
   footprintsSize:incompleteSvg?[incompleteSvg.getAttribute('width'),incompleteSvg.getAttribute('height'),incompleteStyle.width,incompleteStyle.height]:null,
   incompleteHasMismatch:incomplete.result.querySelector('.p00-mismatch-content,.p00-mismatch-error,.p00-mismatch-missing,.feedback-retry-label')!==null,incompleteCopy,
   mismatchStatus:mismatch.status,mismatchHasError:mismatchErrorText.length>0,mismatchErrorText,mismatchMissing:mismatch.result.querySelector('.p00-mismatch-missing')?.textContent||'',
   fillerMarked,displayKeepsFiller:mismatch.result.textContent.includes('えーと'),
   mismatchOrder:before(fire,rest)&&before(rest,keep),fireMargin:fire?getComputedStyle(fire).marginRight:'',keepMargin:keep?getComputedStyle(keep).marginLeft:'',
   keepNoWrap:keep?getComputedStyle(keep).whiteSpace:'',mismatchRightAlign:content?getComputedStyle(content).textAlign:'',
   wideKeepSameLine:wideRest.length>0&&Math.abs(wideKeep.top-wideRest[0].top)<1&&Math.abs(wideStart.top-wideKeep.top)<1,
   narrowKeepWrapped:narrowRest.length>0&&narrowKeep.top>narrowRest[narrowRest.length-1].top+1,
   correctionHidden:correction?.hidden===true,mismatchCopy,
   leadingGapStatus:leadingGap.status,leadingGapCopy,
   rawPreserved:copyText.replace('＿','').includes(mismatchRaw)&&copyText.includes('＿')&&!copyText.includes('Keep going!'),
   learningFocus:copyText.includes('Question formation and responses'),
   responseStatus:responseResult.status,responseErrorText:responseErrors,responseCoffeeMarked
  };
 });
 const expectedP00Feedback={
  formatReason:'no_candidate_prefix',formatMark:'？',
  drill1Status:'accepted',drill1HasCheck:true,drill1Copy:'1. ✅ テストを、します。',
  secondAccepted:'accepted',firstIncomplete:'incomplete',firstMismatch:'mismatch',
  acceptedStatus:'accepted',acceptedHasCheck:false,acceptedCopy:'1. Q: ✅ もう、コーヒーを、飲みましたか。',
  incompleteStatus:'incomplete',incompleteHasFootprints:true,footprintsSize:['25','25','',''],incompleteHasMismatch:true,incompleteCopy:'1. Q: 👣 もう、コーヒーを',
  mismatchStatus:'mismatch',mismatchHasError:true,mismatchErrorText:'食べ',mismatchMissing:'＿',
  fillerMarked:false,displayKeepsFiller:true,
  mismatchOrder:false,fireMargin:'',keepMargin:'',keepNoWrap:'',mismatchRightAlign:'',
  wideKeepSameLine:false,narrowKeepWrapped:false,correctionHidden:true,
  mismatchCopy:'1. Q: 🔥 えーと、もう、コーヒー、＿食べましたか。',
  leadingGapStatus:'mismatch',leadingGapCopy:'1. Q: 🔥 ＿コーヒーを飲みましたか。',
  rawPreserved:true,learningFocus:true,
  responseStatus:'mismatch',responseErrorText:'食べ',responseCoffeeMarked:false
 };
 assert.deepEqual(p00Feedback,expectedP00Feedback,'Practice 0.0 candidate-aware feedback, leading filler diff, responsive Mismatch layout and Copy must match the common contract');
 count+=1;
 const p00HiraCheck=await p00.evaluate(()=>{
  const a=window.practice00State;
  const styles=['formal','informal','casual'];
  const kanjiRemaining=[];
  for(const style of styles){
   document.querySelector(`#speechStyleControl [data-value="${style}"]`)?.click();
   for(let si=0;si<2;si++){
    for(const card of a.rowsFor(si)){
     for(const r of card){
      if(r.hira&&/[\u4E00-\u9FFF]/.test(r.hira)){
       kanjiRemaining.push({style,id:r.id,hira:r.hira});
      }
     }
    }
   }
  }
  document.querySelector('#speechStyleControl [data-value="formal"]')?.click();
  const keepsTest=a.rowsFor(0)[0][0].hira.includes('テスト');
  const keepsCoffee=a.rowsFor(1)[0][0].hira.includes('コーヒー');
  const keepsVienna=a.rowsFor(1)[1][0].hira.includes('ウィーン');
  document.querySelector('#scriptModeControl [data-value="kanji"]')?.click();
  const row=a.rowsFor(0)[0][0];
  const evalKanji=a.evaluateAnswer('テストをします',row);
  document.querySelector('#scriptModeControl [data-value="hiragana"]')?.click();
  const evalHira=a.evaluateAnswer('テストをします',row);
  return {kanjiRemaining,keepsTest,keepsCoffee,keepsVienna,evalKanji,evalHira};
 });
 assert.deepEqual(p00HiraCheck,{kanjiRemaining:[],keepsTest:true,keepsCoffee:true,keepsVienna:true,evalKanji:'accepted',evalHira:'accepted'},'Practice 0.0 Hiragana Only must have no kanji in r.hira across all styles, preserve katakana, and Script Mode must not alter evaluation');
 count+=1;
 const p00SelfConsistency=await p00.evaluate(()=>{
  const a=window.practice00State;
  const styles=['formal','informal','casual'];
  const failures=[];
  for(const style of styles){
   document.querySelector(`#speechStyleControl [data-value="${style}"]`)?.click();
   for(let si=0;si<2;si++){
    for(const card of a.rowsFor(si)){
     for(const r of card){
      if(r.text&&a.evaluateAnswer(r.text,r)!=='accepted')failures.push({style,id:r.id,input:r.text,got:a.evaluateAnswer(r.text,r)});
      if(r.hira&&a.evaluateAnswer(r.hira,r)!=='accepted')failures.push({style,id:r.id,input:r.hira,got:a.evaluateAnswer(r.hira,r)});
     }
    }
   }
  }
  document.querySelector('#speechStyleControl [data-value="informal"]')?.click();
  const infDrink=a.evaluateAnswer('のんだ',a.rowsFor(1)[0][0]);
  const infNotYet=a.evaluateAnswer('まだのんでいない',a.rowsFor(1)[0][1]);
  const infLive=a.evaluateAnswer('すんでいる',a.rowsFor(1)[1][1]);
  document.querySelector('#speechStyleControl [data-value="casual"]')?.click();
  const casNotYet=a.evaluateAnswer('まだのんでない',a.rowsFor(1)[0][1]);
  const casLive=a.evaluateAnswer('すんでる',a.rowsFor(1)[1][1]);
  const casStart=a.evaluateAnswer('テスト始めるよ',a.rowsFor(0)[1][0]);
  document.querySelector('#speechStyleControl [data-value="informal"]')?.click();
  const infStart=a.evaluateAnswer('テストを始める',a.rowsFor(0)[1][0]);
  document.querySelector('#speechStyleControl [data-value="formal"]')?.click();
  const formStart=a.evaluateAnswer('テストを始めます',a.rowsFor(0)[1][0]);
  return {failures,infDrink,infNotYet,infLive,casNotYet,casLive,casStart,infStart,formStart};
 });
 assert.deepEqual(p00SelfConsistency,{failures:[],infDrink:'mismatch',infNotYet:'mismatch',infLive:'mismatch',casNotYet:'mismatch',casLive:'mismatch',casStart:'accepted',infStart:'accepted',formStart:'accepted'},'Practice 0.0 all models across all styles must self-evaluate as accepted and kanji STT / Informal-Casual forms must pass');
 count+=1;
 const p00ParticleCheck=await p00.evaluate(()=>{
  const a=window.practice00State;
  document.querySelector('#speechStyleControl [data-value="casual"]')?.click();
  document.querySelector('#drill2 .answer-choice[data-response="dr2-1-a"][data-answer="no"]')?.click();
  const r0=a.rowsFor(0)[0][0];
  const r2a=a.rowsFor(1)[0][0];
  const r2b=a.rowsFor(1)[0][1];
  const r3b=a.rowsFor(1)[1][1];
  const results=[
   a.evaluateAnswer('テストする',r0),
   a.evaluateAnswer('テストするよ',r0),
   a.evaluateAnswer('テストするね',r0),
   a.evaluateAnswer('テストするよね',r0),
   a.evaluateAnswer('もうコーヒー飲んだ',r2a),
   a.evaluateAnswer('まだ飲んでない',r2b),
   a.evaluateAnswer('2020年から住んでる',r3b),
  ];
  document.querySelector('#speechStyleControl [data-value="formal"]')?.click();
  return results;
 });
 assert.deepEqual(p00ParticleCheck,Array(7).fill('accepted'),'Practice 0.0 Casual must accept answers with or without よ/ね/よね');
 count+=1;
 global.window=global;require(path.join(root,'drill-answer-rules.js'));global.DrillAnswer=global.window.DrillAnswer;
 const d00=require(path.join(root,'uebung0.0.js'));
 const d00Decl=d00.drillsData[0].items[1];
 const d00Ques=d00.drillsData[0].items[0];
 check(d00.evaluateGermanAnswer(d00Decl.model+'?',d00Decl,'DE').judgment,'mismatch','D0.0 declarative with ? is mismatch');
 check(d00.evaluateGermanAnswer(d00Ques.model,d00Ques,'DE').judgment,'accepted','D0.0 question with ? is accepted');
 check(d00.evaluateGermanAnswer(d00Ques.model.replace(/[?？]+$/,''),d00Ques,'DE').judgment,'accepted','D0.0 question without ? is accepted');
 const d00Reg1=d00.drillsData[1].items[0];
 const d00Reg2=d00.drillsData[1].items[2];
 const d00AtKart=d00.evaluateGermanAnswer('Kaufst du heute Erdäpfel?',d00Reg1,'DE');
 check(d00AtKart.judgment,'accepted','D0.0 Drill 2 accepts AT expression when DE is selected');
 check(d00AtKart.supplement,'🇩🇪 '+d00Reg1.regionalModels.DE,'D0.0 Drill 2 returns DE recommended model as supplement');
 const d00AtOnDe=d00.evaluateGermanAnswer('Gehst du heute in die Arbeit?',d00Reg2,'DE');
 check(d00AtOnDe.judgment,'accepted','D0.0 Drill 2 accepts AT expression when DE is selected');
 check(d00AtOnDe.supplement,'🇩🇪 '+d00Reg2.regionalModels.DE,'D0.0 Drill 2 returns DE recommended model as supplement for AT');
 check(d00Reg2.articleMarkers[3],'d+','D0.0 d2_4 uses d+ article marker for Pattern B');
 check(d00Reg2.regionalCuePlaces,undefined,'D0.0 d2_4 omits regionalCuePlaces for Pattern B');
 check(d00.getRegionalVocabularyDetail(d00Reg2,2,'DE'),'','D0.0 heute tooltip has no Sg./Pl. detail');
 check(d00.getRegionalVocabularyDetail(d00Reg2,3,'DE'),'','D0.0 noun tooltip has no Sg./Pl. detail');
 assert.deepEqual(p00Errors,[],'Practice 0.0 must load without browser errors');
 count+=2;
 await p00.close();
 await browser.close();console.log('PASS answer rules',count);
})().catch(e=>{console.error(e);process.exit(1)});
