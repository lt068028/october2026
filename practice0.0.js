// Practice 0.0: lesson data separated from page controls and shared recording lifecycle.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let scriptMode='kanji',hintMode='hover',speechStyle='formal';
let englishCues=false;
const TRANSLATION_STORAGE_KEY='october2026.translationLanguage';
const TRANSLATION_LANGUAGES=[
 {id:'en',label:'English'}, {id:'de',label:'Deutsch'}, {id:'it',label:'Italiano'},
 {id:'fr',label:'Français'}, {id:'es',label:'Español'}
];
const P00_TRANSLATIONS={
 'example-model':{en:'This is a test.',de:'Das ist ein Test.',it:'Questo è un test.',fr:'C’est un test.',es:'Esto es una prueba.'},
 'drill-1-1':{en:'I take a test.',de:'Ich mache einen Test.',it:'Faccio un test.',fr:'Je passe un test.',es:'Hago una prueba.'},
 'drill-1-2':{en:'I start a test.',de:'Ich beginne einen Test.',it:'Inizio un test.',fr:'Je commence un test.',es:'Empiezo una prueba.'},
 'dr2-1-q':{en:'Have you already had coffee?',de:'Hast du schon Kaffee getrunken?',it:'Hai già bevuto il caffè?',fr:'As-tu déjà pris un café ?',es:'¿Ya has tomado café?'},
 'dr2-1-a-yes':{en:'Yes, I have already had some.',de:'Ja, ich habe schon welchen getrunken.',it:'Sì, ne ho già bevuto.',fr:'Oui, j’en ai déjà bu.',es:'Sí, ya he tomado.'},
 'dr2-1-a-no':{en:'No, not yet.',de:'Nein, noch nicht.',it:'No, non ancora.',fr:'Non, pas encore.',es:'No, todavía no.'},
 'dr2-2-q':{en:'Since when have you lived in Vienna?',de:'Seit wann lebst du in Wien?',it:'Da quando vivi a Vienna?',fr:'Depuis quand habites-tu à Vienne ?',es:'¿Desde cuándo vives en Viena?'},
 'dr2-2-a':{en:'I have lived in Vienna since 2020.',de:'Ich lebe seit 2020 in Wien.',it:'Vivo a Vienna dal 2020.',fr:'J’habite à Vienne depuis 2020.',es:'Vivo en Viena desde 2020.'},
 'p00-ex3-q':{en:'Is the weather good?',de:'Ist das Wetter gut?',it:'Il tempo è bello?',fr:'Le temps est-il beau ?',es:'¿Hace buen tiempo?'},
 'p00-ex3-a':{en:'No, it is not good.',de:'Nein, es ist nicht gut.',it:'No, non è bello.',fr:'Non, il n’est pas beau.',es:'No, no hace buen tiempo.'},
 'p00-dr3-1-q':{en:'Is the teacher handsome?',de:'Ist der Lehrer gutaussehend?',it:'L’insegnante è bello?',fr:'Le professeur est-il beau ?',es:'¿Es guapo el profesor?'},
 'p00-dr3-1-a-yes':{en:'Yes, he is handsome.',de:'Ja, er ist gutaussehend.',it:'Sì, è bello.',fr:'Oui, il est beau.',es:'Sí, es guapo.'},
 'p00-dr3-1-a-no':{en:'No, he is not handsome.',de:'Nein, er ist nicht gutaussehend.',it:'No, non è bello.',fr:'Non, il n’est pas beau.',es:'No, no es guapo.'},
 'p00-dr3-2-q':{en:'Does the bath feel good?',de:'Ist das Bad angenehm?',it:'Il bagno è piacevole?',fr:'Le bain est-il agréable ?',es:'¿Es agradable el baño?'},
 'p00-dr3-2-a-yes':{en:'Yes, it feels good.',de:'Ja, es ist angenehm.',it:'Sì, è piacevole.',fr:'Oui, il est agréable.',es:'Sí, es agradable.'},
 'p00-dr3-2-a-no':{en:'No, it does not feel good.',de:'Nein, es ist nicht angenehm.',it:'No, non è piacevole.',fr:'Non, il n’est pas agréable.',es:'No, no es agradable.'},
 'p00-ex4-1':{en:'I feel really good.',de:'Ich fühle mich richtig gut.',it:'Mi sento davvero bene.',fr:'Je me sens vraiment bien.',es:'Me siento realmente bien.'},
 'p00-ex4-2':{en:'I feel very good.',de:'Ich fühle mich sehr gut.',it:'Mi sento molto bene.',fr:'Je me sens très bien.',es:'Me siento muy bien.'},
 'p00-ex4-3':{en:'I feel so-so.',de:'Ich fühle mich so lala.',it:'Mi sento così così.',fr:'Je me sens comme ci, comme ça.',es:'Me siento más o menos.'},
 'p00-ex4-4':{en:'I feel a little good.',de:'Ich fühle mich ein wenig gut.',it:'Mi sento un po’ bene.',fr:'Je me sens un peu bien.',es:'Me siento un poco bien.'},
 'p00-ex4-5':{en:'I don’t feel very good.',de:'Ich fühle mich nicht besonders gut.',it:'Non mi sento molto bene.',fr:'Je ne me sens pas très bien.',es:'No me siento muy bien.'},
 'p00-ex4-6':{en:'I don’t feel good at all.',de:'Ich fühle mich überhaupt nicht gut.',it:'Non mi sento affatto bene.',fr:'Je ne me sens pas bien du tout.',es:'No me siento nada bien.'},
 'p00-ex4-7':{en:'I feel bad.',de:'Ich fühle mich schlecht.',it:'Mi sento male.',fr:'Je me sens mal.',es:'Me siento mal.'},
 'p00-dr4-1:koohii':{en:'I really like coffee.',de:'Ich mag Kaffee wirklich sehr.',it:'Mi piace davvero tanto il caffè.',fr:'J’aime vraiment beaucoup le café.',es:'Me gusta muchísimo el café.'},
 'p00-dr4-1:ocha':{en:'I really like green tea.',de:'Ich mag grünen Tee wirklich sehr.',it:'Mi piace davvero tanto il tè verde.',fr:'J’aime vraiment beaucoup le thé vert.',es:'Me gusta muchísimo el té verde.'},
 'p00-dr4-1:mizu':{en:'I really like water.',de:'Ich mag Wasser wirklich sehr.',it:'Mi piace davvero tanto l’acqua.',fr:'J’aime vraiment beaucoup l’eau.',es:'Me gusta muchísimo el agua.'},
 'p00-dr4-2:koohii':{en:'I sort of like coffee.',de:'Ich mag Kaffee einigermaßen.',it:'Il caffè mi piace così così.',fr:'J’aime assez le café.',es:'Me gusta más o menos el café.'},
 'p00-dr4-2:ocha':{en:'I sort of like green tea.',de:'Ich mag grünen Tee einigermaßen.',it:'Il tè verde mi piace così così.',fr:'J’aime assez le thé vert.',es:'Me gusta más o menos el té verde.'},
 'p00-dr4-2:mizu':{en:'I sort of like water.',de:'Ich mag Wasser einigermaßen.',it:'L’acqua mi piace così così.',fr:'J’aime assez l’eau.',es:'Me gusta más o menos el agua.'},
 'p00-ex5-q':{en:'Have you already made breakfast?',de:'Hast du schon Frühstück gemacht?',it:'Hai già preparato la colazione?',fr:'As-tu déjà préparé le petit-déjeuner ?',es:'¿Ya preparaste el desayuno?'},
 'p00-ex5-a':{en:'No, not yet. I will make it now.',de:'Nein, noch nicht. Ich mache es jetzt.',it:'No, non ancora. Lo preparo adesso.',fr:'Non, pas encore. Je le prépare maintenant.',es:'No, todavía no. Lo preparo ahora.'},
 'p00-dr5-1-q':{en:'Have you already called your friend?',de:'Hast du deinen Freund schon angerufen?',it:'Hai già chiamato il tuo amico?',fr:'As-tu déjà appelé ton ami ?',es:'¿Ya llamaste a tu amigo?'},
 'p00-dr5-1-a':{en:'No, not yet. I will call now.',de:'Nein, noch nicht. Ich rufe jetzt an.',it:'No, non ancora. Chiamo adesso.',fr:'Non, pas encore. J’appelle maintenant.',es:'No, todavía no. Llamo ahora.'},
 'p00-dr5-2-q':{en:'Have you already closed the window?',de:'Hast du das Fenster schon zugemacht?',it:'Hai già chiuso la finestra?',fr:'As-tu déjà fermé la fenêtre ?',es:'¿Ya cerraste la ventana?'},
 'p00-dr5-2-a':{en:'No, not yet. I will close it now.',de:'Nein, noch nicht. Ich mache es jetzt zu.',it:'No, non ancora. La chiudo adesso.',fr:'Non, pas encore. Je la ferme maintenant.',es:'No, todavía no. La cierro ahora.'},
 'p00-ex6-q-1':{en:'You didn’t drink coffee yesterday, did you?',de:'Du hast gestern keinen Kaffee getrunken, oder?',it:'Ieri non hai bevuto caffè, vero?',fr:'Tu n’as pas bu de café hier, n’est-ce pas ?',es:'Ayer no tomaste café, ¿verdad?'},
 'p00-ex6-q-2':{en:'Have you drunk any yet today?',de:'Hast du heute schon welchen getrunken?',it:'Oggi ne hai già bevuto?',fr:'En as-tu déjà bu aujourd’hui ?',es:'¿Ya tomaste hoy?'},
 'p00-ex6-a':{en:'No, I haven’t drunk any yet.',de:'Nein, ich habe noch keinen getrunken.',it:'No, non ne ho ancora bevuto.',fr:'Non, je n’en ai pas encore bu.',es:'No, todavía no he tomado.'},
 'p00-dr6-1-q1':{en:'You didn’t read the newspaper yesterday, did you?',de:'Du hast gestern die Zeitung nicht gelesen, oder?',it:'Ieri non hai letto il giornale, vero?',fr:'Tu n’as pas lu le journal hier, n’est-ce pas ?',es:'Ayer no leíste el periódico, ¿verdad?'},
 'p00-dr6-1-q2':{en:'Have you read it yet today?',de:'Hast du sie heute schon gelesen?',it:'L’hai già letto oggi?',fr:'L’as-tu déjà lu aujourd’hui ?',es:'¿Ya lo leíste hoy?'},
 'p00-dr6-1-a':{en:'No, I haven’t read it yet.',de:'Nein, ich habe sie noch nicht gelesen.',it:'No, non l’ho ancora letto.',fr:'Non, je ne l’ai pas encore lu.',es:'No, todavía no lo he leído.'},
 'p00-dr6-2-q1':{en:'You didn’t walk the dog yesterday, did you?',de:'Du bist gestern nicht mit dem Hund spazieren gegangen, oder?',it:'Ieri non hai portato a spasso il cane, vero?',fr:'Tu n’as pas promené le chien hier, n’est-ce pas ?',es:'Ayer no paseaste al perro, ¿verdad?'},
 'p00-dr6-2-q2':{en:'Have you done it yet today?',de:'Hast du es heute schon gemacht?',it:'L’hai già fatto oggi?',fr:'L’as-tu déjà fait aujourd’hui ?',es:'¿Ya lo hiciste hoy?'},
 'p00-dr6-2-a':{en:'No, I haven’t walked the dog yet.',de:'Nein, ich bin noch nicht spazieren gegangen.',it:'No, non l’ho ancora portato a spasso.',fr:'Non, je n’ai pas encore promené le chien.',es:'No, todavía no lo he paseado.'}
};
let translationLanguage='en';
const translationControls=new Set(),translationEligible=new Set();
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null,playButton=null;
const views=new Map(),saved=new Map(),choices=new Map();
const words={};
function W(id,kanji,hira,romaji,meaning,cue,english) {
    words[id]={kanji,hira,romaji,meaning,cue:cue||kanji,english:english||meaning.replace(/^to\s+/,'').split(';')[0].trim()};
    STTDisplay.register(kanji,hira,meaning);
    if(cue&&cue!==kanji)STTDisplay.register(cue,hira,meaning);
}

W('this','これ','これ','kore','this','これ','this');
W('test','テスト','テスト','tesuto','test');
W('do','する','する','suru','to do');
W('begin','はじめる','はじめる','hajimeru','to begin');
W('already','もう','もう','mō','already');
W('coffee','コーヒー','コーヒー','kōhī','coffee');
W('drink','飲む','のむ','nomu','to drink');
W('when','いつ','いつ','itsu','when');
W('vienna','ウィーン','ウィーン','wīn','Vienna');
W('live','住む','すむ','sumu','to live');
W('year2020','2020年','2020ねん','nisen nijūnen','2020');
W('tenki','てんき','てんき','tenki','weather');
W('ii','いい','いい','ii','good');
W('sensei','せんせい','せんせい','sensei','teacher');
W('kakkoii','かっこいい','かっこいい','kakkoii','handsome');
W('ofuro','おふろ','おふろ','ofuro','bath');
W('kimochiii','きもちいい','きもちいい','kimochiii','feels good');
W('kibun','きぶん','きぶん','kibun','mood');
W('sugoku','すごく','すごく','sugoku','really');
W('totemo','とても','とても','totemo','very');
W('maamaa','まぁまぁ','まぁまぁ','māmā','so-so');
W('chotto','ちょっと','ちょっと','chotto','a little');
W('amari','あまり','あまり','amari','not very');
W('zenzen','ぜんぜん','ぜんぜん','zenzen','not at all');
W('warui','わるい','わるい','warui','bad');
W('suki','すき','すき','suki','like');
W('koohii','コーヒー','コーヒー','kōhī','coffee');
W('ocha','おちゃ','おちゃ','ocha','green tea');
W('mizu','みず','みず','mizu','water');
W('iie','いいえ','いいえ','iie','no');
W('mou','もう','もう','mō','already');
W('asagohan','あさごはん','あさごはん','asagohan','breakfast');
W('tsukuru','作る','つくる','tsukuru','to make');
W('mada_notyet','まだ','まだ','mada','not yet');
W('ima','今','いま','ima','now');
W('tomodachi','友だち','ともだち','tomodachi','friend');
W('denwa_suru','電話する','でんわする','denwa suru','to call');
W('mado','まど','まど','mado','window');
W('shimeru','しめる','しめる','shimeru','to close');
W('kinou','きのう','きのう','kinō','yesterday');
W('kyou','今日','きょう','kyō','today');
W('shinbun','新聞','しんぶん','shinbun','newspaper');
W('yomu','読む','よむ','yomu','to read');
W('inu_sanpo','いぬのさんぽ','いぬのさんぽ','inu no sanpo','walking the dog');
W('sanpo_suru','さんぽする','さんぽする','sanpo suru','to take a walk');
W('nomu','飲む','のむ','nomu','to drink');
W('suru','する','する','suru','to do');
STTDisplay.register('飲みました','のみました');
STTDisplay.register('飲んでいません','のんでいません');
STTDisplay.register('飲んだ','のんだ');
STTDisplay.register('飲んでいない','のんでいない');
STTDisplay.register('飲んでない','のんでない');
STTDisplay.register('住んでいます','すんでいます');
STTDisplay.register('住んでいる','すんでいる');
STTDisplay.register('住んでる','すんでる');
STTDisplay.register('作りました','つくりました');
STTDisplay.register('作った','つくった');
STTDisplay.register('電話しました','でんわしました');
STTDisplay.register('電話した','でんわした');
STTDisplay.register('読みませんでした','よみませんでした');
STTDisplay.register('読みました','よみました');
STTDisplay.register('読まなかった','よまなかった');
STTDisplay.register('読んだ','よんだ');
STTDisplay.register('読んでいません','よんでいません');
STTDisplay.register('読んでません','よんでません');
STTDisplay.register('読んでいない','よんでいない');
STTDisplay.register('読んでない','よんでない');
const dictionary=[['これ','これ'],['する','する'],['はじめる','はじめる'],['飲','の'],['住','す'],['2020年','2020ねん'],['作る','つくる'],['作','つく'],['今','いま'],['友だち','ともだち'],['電話','でんわ'],['今日','きょう'],['新聞','しんぶん'],['読む','よむ'],['読','よ']];
const comparisonReadings=[['2020年','2020ねん']];
const JA_FILLER_PREFIX_RE = new RegExp(
 '^(?:(?:'+[...DrillAnswer.SPEECH_FILLERS.ja].sort((a,b)=>b.length-a.length).join('|')+')[、,。.?？!！\\s]*)+'
);
function leadingFillerLength(text){
 const match=String(text??'').normalize('NFKC').match(JA_FILLER_PREFIX_RE);
 return match?Array.from(match[0]).length:0;
}
function displayKana(text){let value=String(text);for(const [k,h] of dictionary)value=value.split(k).join(h);return value;}
function comparisonKana(text){let value=DrillAnswer.normalizeJapaneseReadings(text);for(const [k,h] of comparisonReadings)value=value.split(k).join(h);return value;}
function hira(text){return comparisonKana(String(text).normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text, style) {
 const normalized = DrillAnswer.stripSpeechFillers(hira(text).replace(/(?![?？])[\p{P}\p{Z}\s]/gu, ''), 'ja');
 return style === 'informal' ? normalized : normalized.replace(/(?<!か)(?:よね|よ|ね)(?=[?？]?$)/u, '');
}
function normalize(text){return normalizeToken(text);}
function makeOptionalAnswerCandidates(required, optionalParts) {
 const normalizedRequired=normalizeToken(required);
 const normalizedParts=optionalParts.map(normalizeToken);
 return Array.from({length:1<<normalizedParts.length},(_,mask)=>
  normalizedParts.filter((_,index)=>mask&(1<<index)).join('')+normalizedRequired
 );
}
const sections=[
 {
  title:'Drill 1: Test Sentences',
  instruction:'Use the cues to say each model sentence.',
  copyFocus:'Cue-based model sentence production',
  cards:[
   [{id:'drill-1-1',cueIds:['test','do'],model:'テストを、します。',answerRule:{type:'exact',accepted:['テストを、します。','テストします。']}}],
   [{id:'drill-1-2',cueIds:['test','begin'],model:'テストをはじめます',answerRule:{type:'exact',accepted:['テストをはじめます']}}]
  ]
 },
 {
  title:'Drill 2: Questions & Answers',
  instruction:'Use the cues to ask and answer each question.',
  copyFocus:'Question formation and responses',
  cards:[
   [
    {id:'dr2-1-q',kind:'Q',cueIds:['already','coffee','drink'],model:'もう、コーヒーを、飲みましたか。',question:true,answerRule:{type:'exact',accepted:['もう、コーヒーを、飲みましたか。']}},
    {id:'dr2-1-a',kind:'A',qa:'response',cueIds:[],yn:true,unselected:true,responseRules:{
     yes:{model:'はい、もう、飲みました。',answerRule:{type:'exact',accepted:makeOptionalAnswerCandidates('飲みました',['はい','もう','コーヒーを'])}},
     no:{model:'いいえ、まだ、飲んでいません。',answerRule:{type:'exact',accepted:makeOptionalAnswerCandidates('飲んでいません',['いいえ','まだ','コーヒーを'])}}
    }}
   ],
   [
    {id:'dr2-2-q',kind:'Q',cueIds:['when','vienna','live'],model:'いつから、ウィーンに、住んでいますか。',question:true,answerRule:{type:'exact',accepted:['いつから、ウィーンに、住んでいますか。']}},
    {id:'dr2-2-a',kind:'A',cueIds:['year2020','vienna','live'],model:'2020年から、ウィーンに住んでいます。',answerRule:{type:'exact',accepted:['2020年から、ウィーンに住んでいます。','2020年から住んでいます。','2020年からです。']}}
   ]
  ]
 },
 {
  id:'drill3',title:'Drill 3: Irregular "〜いい" Adjectives (Tooltips, Negatives & Y/N)',
  instruction:'Answer using Y/N buttons. Change いい to よくない for negative answers.',
  copyFocus:'Irregular いい adjectives and Y/N responses',
  examples:[
   {id:'p00-ex3-q',kind:'Q',cueIds:['tenki','ii'],model:'てんきは、いいですか。',question:true,translationKey:'p00-ex3-q',
    styledForms:{formal:'てんきは、いいですか。',informal:'てんきは、いい？',casual:'てんきは、いい？'},
    renderExampleHtml:(text)=>`${escape(text).replace('いい','<strong class="grammar-highlight">いい</strong>')}`},
   {id:'p00-ex3-a',kind:'A',cueIds:['iie','ii'],responsePolarity:'no',model:'いいえ、よくないです。',translationKey:'p00-ex3-a',
    styledForms:{formal:'いいえ、よくないです。',informal:'よくない。',casual:'ううん、よくないよ。'},
    renderExampleHtml:(text)=>{
     const yoTip='Although いい is more commonly used today, its formal base form is よい, which gives the negative form よくない.';
     return escape(text).replace('よくない',`<strong class="grammar-highlight"><span class="tooltip-wrap optional-particle" tabindex="0"><span class="p00-highlight-bg">よ</span><span class="tooltip-tip" role="tooltip">${yoTip}</span></span></strong><strong class="degree-negative">くない</strong>`);
    }}
  ],
  cards:[
   [
    {id:'p00-dr3-1-q',kind:'Q',cueIds:['sensei','kakkoii'],model:'せんせいは、かっこいいですか。',question:true,translationKey:'p00-dr3-1-q',
     styledForms:{formal:'せんせいは、かっこいいですか。',informal:'せんせいは、かっこいい？',casual:'せんせいは、かっこいい？'},
     answerRule:{type:'exact',accepted:['せんせいは、かっこいいですか。']},
     acceptedByStyle:{
      formal:['せんせいは、かっこいいですか。'],
      informal:['せんせいは、かっこいい？','せんせいは、かっこいいか？'],
      casual:['せんせいは、かっこいい？']
     }},
    {id:'p00-dr3-1-a',kind:'A',qa:'response',cueIds:['kakkoii'],yn:true,unselected:true,responseRules:{
     yes:{model:'はい、かっこいいです。',styledForms:{formal:'はい、かっこいいです。',informal:'かっこいい。',casual:'うん、かっこいいよ。'},
      answerRule:{type:'exact',accepted:['はい、かっこいいです。','かっこいいです。']},
      acceptedByStyle:{
       formal:['はい、かっこいいです。','うん、かっこいいです。','かっこいいです。'],
       informal:['かっこいい。','はい、かっこいい。','うん、かっこいい。'],
       casual:['うん、かっこいいよ。','はい、かっこいいよ。','かっこいいよ。','うん、かっこいい。','かっこいい。']
      }},
     no:{model:'いいえ、かっこよくないです。',styledForms:{formal:'いいえ、かっこよくないです。',informal:'かっこよくない。',casual:'ううん、かっこよくないよ。'},
      answerRule:{type:'exact',accepted:['いいえ、かっこよくないです。','かっこよくないです。']},
      acceptedByStyle:{
       formal:['いいえ、かっこよくないです。','いいや、かっこよくないです。','かっこよくないです。'],
       informal:['かっこよくない。','いいえ、かっこよくない。','いや、かっこよくない。'],
       casual:['ううん、かっこよくないよ。','いや、かっこよくないよ。','かっこよくないよ。','ううん、かっこよくない。','かっこよくない。']
      }}
    }}
   ],
   [
    {id:'p00-dr3-2-q',kind:'Q',cueIds:['ofuro','kimochiii'],model:'おふろは、きもちいいですか。',question:true,translationKey:'p00-dr3-2-q',
     styledForms:{formal:'おふろは、きもちいいですか。',informal:'おふろは、きもちいい？',casual:'おふろは、きもちいい？'},
     answerRule:{type:'exact',accepted:['おふろは、きもちいいですか。']},
     acceptedByStyle:{
      formal:['おふろは、きもちいいですか。'],
      informal:['おふろは、きもちいい？','おふろは、きもちいいか？'],
      casual:['おふろは、きもちいい？']
     }},
    {id:'p00-dr3-2-a',kind:'A',qa:'response',cueIds:['kimochiii'],yn:true,unselected:true,responseRules:{
     yes:{model:'はい、きもちいいです。',styledForms:{formal:'はい、きもちいいです。',informal:'きもちいい。',casual:'うん、きもちいいよ。'},
      answerRule:{type:'exact',accepted:['はい、きもちいいです。','きもちいいです。']},
      acceptedByStyle:{
       formal:['はい、きもちいいです。','うん、きもちいいです。','きもちいいです。'],
       informal:['きもちいい。','はい、きもちいい。','うん、きもちいい。'],
       casual:['うん、きもちいいよ。','はい、きもちいいよ。','きもちいいよ。','うん、きもちいい。','きもちいい。']
      }},
     no:{model:'いいえ、きもちよくないです。',styledForms:{formal:'いいえ、きもちよくないです。',informal:'きもちよくない。',casual:'ううん、きもちよくないよ。'},
      answerRule:{type:'exact',accepted:['いいえ、きもちよくないです。','きもちよくないです。']},
      acceptedByStyle:{
       formal:['いいえ、きもちよくないです。','いいや、きもちよくないです。','きもちよくないです。'],
       informal:['きもちよくない。','いいえ、きもちよくない。','いや、きもちよくない。'],
       casual:['ううん、きもちよくないよ。','いや、きもちよくないよ。','きもちよくないよ。','ううん、きもちよくない。','きもちよくない。']
      }}
    }}
   ]
  ]
 },
 {
  id:'drill4',title:'Drill 4: Degree Expressions & Choice Select',
  instruction:'Select a drink from the dropdown, then say how much you like it.',
  copyFocus:'Degree expressions and Select picker',
  examples:[
   {id:'p00-ex4-1',kind:'Ex',cueIds:['kibun','sugoku','ii'],model:'きぶんが、すごく、いいです。',translationKey:'p00-ex4-1',
    styledForms:{formal:'きぶんが、すごく、いいです。',informal:'きぶんが、すごく、いい。',casual:'きぶんが、すごく、いいよ。'},
    renderExampleHtml:(text)=>escape(text).replace('すごく','<strong class="degree-adverb degree-positive">すごく</strong>')},
   {id:'p00-ex4-2',kind:'Ex',cueIds:['kibun','totemo','ii'],model:'きぶんが、とても、いいです。',translationKey:'p00-ex4-2',
    styledForms:{formal:'きぶんが、とても、いいです。',informal:'きぶんが、とても、いい。',casual:'きぶんが、とても、いいよ。'},
    renderExampleHtml:(text)=>escape(text).replace('とても','<strong class="degree-adverb degree-positive">とても</strong>')},
   {id:'p00-ex4-3',kind:'Ex',cueIds:['kibun','maamaa','ii'],model:'きぶんが、まぁまぁ、いいです。',translationKey:'p00-ex4-3',
    styledForms:{formal:'きぶんが、まぁまぁ、いいです。',informal:'きぶんが、まぁまぁ、いい。',casual:'きぶんが、まぁまぁ、いいよ。'},
    renderExampleHtml:(text)=>escape(text).replace('まぁまぁ','<strong class="degree-adverb degree-positive">まぁまぁ</strong>')},
   {id:'p00-ex4-4',kind:'Ex',cueIds:['kibun','chotto','ii'],model:'きぶんが、ちょっと、いいです。',translationKey:'p00-ex4-4',
    styledForms:{formal:'きぶんが、ちょっと、いいです。',informal:'きぶんが、ちょっと、いい。',casual:'きぶんが、ちょっと、いいよ。'},
    renderExampleHtml:(text)=>escape(text).replace('ちょっと','<strong class="degree-adverb degree-positive">ちょっと</strong>')},
   {id:'p00-ex4-5',kind:'Ex',cueIds:['kibun','amari','ii'],model:'きぶんが、あまりよくないです。',translationKey:'p00-ex4-5',
    styledForms:{formal:'きぶんが、あまりよくないです。',informal:'きぶんが、あまりよくない。',casual:'きぶんが、あまりよくないよ。'},
    renderExampleHtml:(text)=>escape(text).replace('あまり','<strong class="degree-adverb degree-negative">あまり</strong>').replace('よくない','よ<strong class="degree-negative">くない</strong>')},
   {id:'p00-ex4-6',kind:'Ex',cueIds:['kibun','zenzen','ii'],model:'きぶんが、ぜんぜんよくないです。',translationKey:'p00-ex4-6',
    styledForms:{formal:'きぶんが、ぜんぜんよくないです。',informal:'きぶんが、ぜんぜんよくない。',casual:'きぶんが、ぜんぜんよくないよ。'},
    renderExampleHtml:(text)=>escape(text).replace('ぜんぜん','<strong class="degree-adverb degree-negative">ぜんぜん</strong>').replace('よくない','よ<strong class="degree-negative">くない</strong>')},
   {id:'p00-ex4-7',kind:'Ex',cueIds:['kibun','warui'],model:'きぶんが、わるいです。',translationKey:'p00-ex4-7',
    styledForms:{formal:'きぶんが、わるいです。',informal:'きぶんが、わるい。',casual:'きぶんが、わるいよ。'}}
  ],
  cards:[
   [
    {id:'p00-dr4-1',kind:'S',selectChoice:true,cueIds:['sugoku','suki'],model:'コーヒーが、すごく、すきです。',translationKey:'p00-dr4-1:koohii',
     choices:[
      {choice:'koohii',model:'コーヒーが、すごく、すきです。',translationKey:'p00-dr4-1:koohii',
       styledForms:{formal:'コーヒーが、すごく、すきです。',informal:'コーヒーが、すごく、すきだ。',casual:'コーヒーが、すごく、すきだよ。'},
       answerRule:{type:'exact',accepted:['コーヒーが、すごく、すきです。','コーヒーが、すごく、好きです。']},
       acceptedByStyle:{
        formal:['コーヒーが、すごく、すきです。','コーヒーが、すごく、好きです。','私は、コーヒーが、すごく、すきです。'],
        informal:['コーヒーが、すごく、すきだ。','コーヒーが、すごく、すき。','コーヒーが、すごく、好きだ。'],
        casual:['コーヒーが、すごく、すきだよ。','コーヒーが、すごく、すきよ。','コーヒーが、すごく、すき。']
       }},
      {choice:'ocha',model:'おちゃが、すごく、すきです。',translationKey:'p00-dr4-1:ocha',
       styledForms:{formal:'おちゃが、すごく、すきです。',informal:'おちゃが、すごく、すきだ。',casual:'おちゃが、すごく、すきだよ。'},
       answerRule:{type:'exact',accepted:['おちゃが、すごく、すきです。','お茶が、すごく、好きです。']},
       acceptedByStyle:{
        formal:['おちゃが、すごく、すきです。','お茶が、すごく、好きです。','私は、おちゃが、すごく、すきです。'],
        informal:['おちゃが、すごく、すきだ。','おちゃが、すごく、すき。','お茶が、すごく、好きだ。'],
        casual:['おちゃが、すごく、すきだよ。','おちゃが、すごく、すきよ。','お茶が、すごく、好きだよ。']
       }},
      {choice:'mizu',model:'みずが、すごく、すきです。',translationKey:'p00-dr4-1:mizu',
       styledForms:{formal:'みずが、すごく、すきです。',informal:'みずが、すごく、すきだ。',casual:'みずが、すごく、すきだよ。'},
       answerRule:{type:'exact',accepted:['みずが、すごく、すきです。','水が、すごく、好きです。']},
       acceptedByStyle:{
        formal:['みずが、すごく、すきです。','水が、すごく、好きです。','私は、みずが、すごく、すきです。'],
        informal:['みずが、すごく、すきだ。','みずが、すごく、すき。','水が、すごく、好きだ。'],
        casual:['みずが、すごく、すきだよ。','みずが、すごく、すきよ。','水が、すごく、好きだよ。']
       }}
     ]}
   ],
   [
    {id:'p00-dr4-2',kind:'S',selectChoice:true,cueIds:['maamaa','suki'],model:'コーヒーが、まぁまぁ、すきです。',translationKey:'p00-dr4-2:koohii',
     choices:[
      {choice:'koohii',model:'コーヒーが、まぁまぁ、すきです。',translationKey:'p00-dr4-2:koohii',
       styledForms:{formal:'コーヒーが、まぁまぁ、すきです。',informal:'コーヒーが、まぁまぁ、すきだ。',casual:'コーヒーが、まぁまぁ、すきだよ。'},
       answerRule:{type:'exact',accepted:['コーヒーが、まぁまぁ、すきです。','コーヒーが、まぁまぁ、好きです。']},
       acceptedByStyle:{
        formal:['コーヒーが、まぁまぁ、すきです。','コーヒーが、まぁまぁ、好きです。','私は、コーヒーが、まぁまぁ、すきです。'],
        informal:['コーヒーが、まぁまぁ、すきだ。','コーヒーが、まぁまぁ、すき。','コーヒーが、まぁまぁ、好きだ。'],
        casual:['コーヒーが、まぁまぁ、すきだよ。','コーヒーが、まぁまぁ、すきよ。','コーヒーが、まぁまぁ、すき。']
       }},
      {choice:'ocha',model:'おちゃが、まぁまぁ、すきです。',translationKey:'p00-dr4-2:ocha',
       styledForms:{formal:'おちゃが、まぁまぁ、すきです。',informal:'おちゃが、まぁまぁ、すきだ。',casual:'おちゃが、まぁまぁ、すきだよ。'},
       answerRule:{type:'exact',accepted:['おちゃが、まぁまぁ、すきです。','お茶が、まぁまぁ、好きです。']},
       acceptedByStyle:{
        formal:['おちゃが、まぁまぁ、すきです。','お茶が、まぁまぁ、好きです。','私は、おちゃが、まぁまぁ、すきです。'],
        informal:['おちゃが、まぁまぁ、すきだ。','おちゃが、まぁまぁ、すき。','お茶が、まぁまぁ、好きだ。'],
        casual:['おちゃが、まぁまぁ、すきだよ。','おちゃが、まぁまぁ、すきよ。','お茶が、まぁまぁ、好きだよ。']
       }},
      {choice:'mizu',model:'みずが、まぁまぁ、すきです。',translationKey:'p00-dr4-2:mizu',
       styledForms:{formal:'みずが、まぁまぁ、すきです。',informal:'みずが、まぁまぁ、すきだ。',casual:'みずが、まぁまぁ、すきだよ。'},
       answerRule:{type:'exact',accepted:['みずが、まぁまぁ、すきです。','水が、まぁまぁ、好きです。']},
       acceptedByStyle:{
        formal:['みずが、まぁまぁ、すきです。','水が、まぁまぁ、好きです。','私は、みずが、まぁまぁ、すきです。'],
        informal:['みずが、まぁまぁ、すきだ。','みずが、まぁまぁ、すき。','水が、まぁまぁ、好きだ。'],
        casual:['みずが、まぁまぁ、すきだよ。','みずが、まぁまぁ、すきよ。','水が、まぁまぁ、好きだよ。']
       }}
     ]}
   ]
  ]
 },
 {
  id:'drill5',title:'Drill 5: もう〜ましたか / まだです (Multi-Sentence)',
  instruction:'Use もう to ask if something is already done. Use まだです to say it is not done yet.',
  copyFocus:'Multi-sentence recording units and result retention',
  examples:[
   {id:'p00-ex5-q',kind:'Q',cueIds:['mou','asagohan','tsukuru'],model:'もう、あさごはんを、作りましたか。',question:true,translationKey:'p00-ex5-q',tense:'past',
    styledForms:{formal:'もう、あさごはんを、作りましたか。',informal:'もう、あさごはんを、作った？',casual:'もう、あさごはん、作った？'}},
   {id:'p00-ex5-a',kind:'A',cueIds:['iie','mada_notyet','ima','tsukuru'],responsePolarity:'no',model:'いいえ、まだです。今、作ります。',translationKey:'p00-ex5-a',tense:'present',
    styledForms:{formal:'いいえ、まだです。今、作ります。',informal:'まだだよ。今、作る。',casual:'ううん、まだだよ。今、作るよ。'}}
  ],
  cards:[
   [
    {id:'p00-dr5-1-q',kind:'Q',cueIds:['mou','tomodachi','denwa_suru'],model:'もう、友だちに、電話しましたか。',question:true,translationKey:'p00-dr5-1-q',
     styledForms:{formal:'もう、友だちに、電話しましたか。',informal:'もう、友だちに、電話した？',casual:'もう、友だちに、電話した？'},
     answerRule:{type:'exact',accepted:['もう、友だちに、電話しましたか。']},
     acceptedByStyle:{
      formal:['もう、友だちに、電話しましたか。'],
      informal:['もう、友だちに、電話した？','もう、友だちに、電話したか？'],
      casual:['もう、友だちに、電話した？']
     }},
    {id:'p00-dr5-1-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','denwa_suru'],responsePolarity:'no',model:'いいえ、まだです。今、電話します。',translationKey:'p00-dr5-1-a',
     styledForms:{formal:'いいえ、まだです。今、電話します。',informal:'まだだよ。今、電話する。',casual:'ううん、まだだよ。今、電話するよ。'},
     answerRule:{type:'exact',accepted:['いいえ、まだです。今、電話します。']},
     acceptedByStyle:{
      formal:['いいえ、まだです。今、電話します。','まだです。今、電話します。'],
      informal:['まだだよ。今、電話する。','いいえ、まだだよ。今、電話する。','まだだ。今、電話する。'],
      casual:['ううん、まだだよ。今、電話するよ。','まだだよ。今、電話するよ。','ううん、まだ。今、電話するよ。']
     }}
   ],
   [
    {id:'p00-dr5-2-q',kind:'Q',cueIds:['mou','mado','shimeru'],model:'もう、まどを、しめましたか。',question:true,translationKey:'p00-dr5-2-q',
     styledForms:{formal:'もう、まどを、しめましたか。',informal:'もう、まどを、しめた？',casual:'もう、まど、しめた？'},
     answerRule:{type:'exact',accepted:['もう、まどを、しめましたか。']},
     acceptedByStyle:{
      formal:['もう、まどを、しめましたか。'],
      informal:['もう、まどを、しめた？','もう、まどを、しめたか？'],
      casual:['もう、まど、しめた？','もう、まどを、しめた？']
     }},
    {id:'p00-dr5-2-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','shimeru'],responsePolarity:'no',model:'いいえ、まだです。今、しめます。',translationKey:'p00-dr5-2-a',
     styledForms:{formal:'いいえ、まだです。今、しめます。',informal:'まだだよ。今、しめる。',casual:'ううん、まだだよ。今、しめるよ。'},
     answerRule:{type:'exact',accepted:['いいえ、まだです。今、しめます。']},
     acceptedByStyle:{
      formal:['いいえ、まだです。今、しめます。','まだです。今、しめます。'],
      informal:['まだだよ。今、しめる。','いいえ、まだだよ。今、しめる。','まだだ。今、しめる。'],
      casual:['ううん、まだだよ。今、しめるよ。','まだだよ。今、しめるよ。','ううん、まだ。今、しめるよ。']
     }}
   ]
  ]
 },
 {
  id:'drill6',title:'Drill 6: Vませんでした (Past) vs Vていません (ているPresent)',
  instruction:'Use Vませんでした for yesterday and まだVていません for something not done today.',
  copyFocus:'Past vs ているPresent, ていません, diff & Copy',
  examples:[
   {id:'p00-ex6-q',kind:'Q',cueIds:['kinou','coffee','nomu','kyou','mou','nomu'],model:'きのう、コーヒーを、飲みませんでしたね。今日は、もう、飲みましたか。',question:true,translationKey:'p00-ex6-q',tenseLines:['past','past'],
    styledForms:{formal:'きのう、コーヒーを、飲みませんでしたね。今日は、もう、飲みましたか。',informal:'きのう、コーヒーを、飲まなかったね。今日は、もう、飲んだ？',casual:'きのう、コーヒー、飲まなかったね。今日は、もう、飲んだ？'}},
   {id:'p00-ex6-a',kind:'A',cueIds:['iie','mada_notyet','nomu'],responsePolarity:'no',model:'いいえ、まだ、飲んでいません。',translationKey:'p00-ex6-a',tense:'presentState',
    styledForms:{formal:'いいえ、まだ、飲んでいません。',informal:'まだ、飲んでいない。',casual:'ううん、まだ、飲んでないよ。'}}
  ],
  cards:[
   [
    {id:'p00-dr6-1-q1',kind:'Q',cueIds:['kinou','shinbun','yomu'],responsePolarity:'no',negCueIndex:2,model:'きのう、新聞を、読みませんでしたね。',question:true,translationKey:'p00-dr6-1-q1',
     styledForms:{formal:'きのう、新聞を、読みませんでしたね。',informal:'きのう、新聞を、読まなかったね。',casual:'きのう、新聞、読まなかったね。'},
     answerRule:{type:'exact',accepted:['きのう、新聞を、読みませんでしたね。']},
     acceptedByStyle:{
      formal:['きのう、新聞を、読みませんでしたね。'],
      informal:['きのう、新聞を、読まなかったね。','きのう、新聞を、読まなかった。'],
      casual:['きのう、新聞、読まなかったね。','きのう、新聞を、読まなかったね。']
     }},
    {id:'p00-dr6-1-q2',kind:'',kindSpacer:'Q',copyKind:'Q',cueIds:['kyou','mou','yomu'],model:'今日は、もう、読みましたか。',question:true,translationKey:'p00-dr6-1-q2',
     styledForms:{formal:'今日は、もう、読みましたか。',informal:'今日は、もう、読んだ？',casual:'今日は、もう、読んだ？'},
     answerRule:{type:'exact',accepted:['今日は、もう、読みましたか。']},
     acceptedByStyle:{
      formal:['今日は、もう、読みましたか。'],
      informal:['今日は、もう、読んだ？','今日は、もう、読んだか？'],
      casual:['今日は、もう、読んだ？']
     }},
    {id:'p00-dr6-1-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','yomu'],responsePolarity:'no',model:'いいえ、まだ、読んでいません。',translationKey:'p00-dr6-1-a',
     styledForms:{formal:'いいえ、まだ、読んでいません。',informal:'まだ、読んでいない。',casual:'ううん、まだ、読んでないよ。'},
     answerRule:{type:'exact',accepted:['いいえ、まだ、読んでいません。','いいえ、まだ、読んでません。','いいえ、まだです。','まだです。']},
     acceptedByStyle:{
      formal:['いいえ、まだ、読んでいません。','いいえ、まだ、読んでません。','まだ、読んでいません。','まだ、読んでません。','いいえ、まだです。','まだです。'],
      informal:['まだ、読んでいない。','まだ、読んでない。','いいえ、まだ、読んでいない。','まだだよ。','まだだ。'],
      casual:['ううん、まだ、読んでないよ。','まだ、読んでないよ。','ううん、まだ、読んでない。','ううん、まだだよ。','まだだよ。']
     }}
   ],
   [
    {id:'p00-dr6-2-q1',kind:'Q',cueIds:['kinou','inu_sanpo','suru'],responsePolarity:'no',negCueIndex:2,model:'きのう、いぬのさんぽを、しませんでしたね。',question:true,translationKey:'p00-dr6-2-q1',
     styledForms:{formal:'きのう、いぬのさんぽを、しませんでしたね。',informal:'きのう、いぬのさんぽを、しなかったね。',casual:'きのう、いぬのさんぽ、しなかったね。'},
     answerRule:{type:'exact',accepted:['きのう、いぬのさんぽを、しませんでしたね。']},
     acceptedByStyle:{
      formal:['きのう、いぬのさんぽを、しませんでしたね。'],
      informal:['きのう、いぬのさんぽを、しなかったね。','きのう、いぬのさんぽを、しなかった。'],
      casual:['きのう、いぬのさんぽ、しなかったね。','きのう、いぬのさんぽを、しなかったね。']
     }},
    {id:'p00-dr6-2-q2',kind:'',kindSpacer:'Q',copyKind:'Q',cueIds:['kyou','mou','suru'],model:'今日は、もう、しましたか。',question:true,translationKey:'p00-dr6-2-q2',
     styledForms:{formal:'今日は、もう、しましたか。',informal:'今日は、もう、した？',casual:'今日は、もう、した？'},
     answerRule:{type:'exact',accepted:['今日は、もう、しましたか。']},
     acceptedByStyle:{
      formal:['今日は、もう、しましたか。'],
      informal:['今日は、もう、した？','今日は、もう、したか？'],
      casual:['今日は、もう、した？']
     }},
    {id:'p00-dr6-2-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','sanpo_suru'],responsePolarity:'no',model:'いいえ、まだ、さんぽしていません。',translationKey:'p00-dr6-2-a',
     styledForms:{formal:'いいえ、まだ、さんぽしていません。',informal:'まだ、さんぽしていない。',casual:'ううん、まだ、さんぽしてないよ。'},
     answerRule:{type:'exact',accepted:['いいえ、まだ、さんぽしていません。','いいえ、まだ、さんぽしてません。','いいえ、まだです。','まだです。']},
     acceptedByStyle:{
      formal:['いいえ、まだ、さんぽしていません。','いいえ、まだ、さんぽしてません。','まだ、さんぽしていません。','まだ、さんぽしてません。','いいえ、まだです。','まだです。'],
      informal:['まだ、さんぽしていない。','まだ、さんぽしてない。','いいえ、まだ、さんぽしていない。','まだだよ。','まだだ。'],
      casual:['ううん、まだ、さんぽしてないよ。','まだ、さんぽしてないよ。','ううん、まだ、さんぽしてない。','ううん、まだだよ。','まだだよ。']
     }}
   ]
  ]
 }
];
const P00_PLAIN_ENDINGS=[
 ['飲んでいません','飲んでいない'],['住んでいます','住んでいる'],
 ['飲みました','飲んだ'],['はじめます','はじめる'],['します','する'],['です','だ']
];
function styledModelText(spec,style=speechStyle){
 if(spec?.styledForms?.[style])return spec.styledForms[style];
 const source=String(spec?.model||'');
 if(style==='formal'||!source)return source;
 let body=source.replace(/[。？！?]+$/u,'');
 const question=Boolean(spec.question);
 if(question)body=body.replace(/か$/u,'');
 const ending=P00_PLAIN_ENDINGS.find(([formal])=>body.endsWith(formal));
 if(ending)body=body.slice(0,-ending[0].length)+ending[1];
 if(style==='casual'){
  body=body.replace(/([てで])い(る|た|なかった|ない)$/u,'$1$2');
  if(spec.responsePolarity){
   body=body.replace(/^(?:はい|いいえ)[、,]?/u,'');
   body=(spec.responsePolarity==='yes'?'うん、':'ううん、')+body;
  }
  body=body.replace(/^これは、/u,'これ、');
  body=body.replace(/(?<!何)を(、?)(?=する|はじめる|飲んだ|飲んで|のんだ|のんで)/u,'$1');
  return body+(question?'？':'よ。');
 }
 if(spec.responsePolarity)body=body.replace(/^(?:はい|いいえ)[、,]?/u,'');
 return body+(question?'？':'。');
}
function styledCandidate(candidate,style,spec){
 let value=String(candidate||'').replace(/[。？！?]+$/u,'');
 if(style==='formal')return String(candidate||'');
 if(spec.question)value=value.replace(/か$/u,'');
 const endings=[
  ['飲んでいません','飲んでいない'],['のんでいません','のんでいない'],
  ['住んでいます','住んでいる'],['すんでいます','すんでいる'],
  ['飲みました','飲んだ'],['のみました','のんだ'],
  ['はじめます','はじめる'],['します','する'],['です','だ']
 ];
 const ending=endings.find(([formal])=>value.endsWith(formal));
 if(ending)value=value.slice(0,-ending[0].length)+ending[1];
 if(style==='casual'){
  value=value.replace(/([てで])い(る|た|なかった|ない)$/u,'$1$2');
  if(!spec.question)value+='よ';
 }
 if(spec.responsePolarity)value=value.replace(/^(?:はい|いいえ)/u,'');
 return value;
}
const NEG_RESPONSE_WORDS = {
 formal: ['いいえ', 'いいや'],
 informal: ['いいえ', 'いや'],
 casual: ['ううん', 'いや']
};
const POS_RESPONSE_WORDS=['はい','うん'];
const LEADING_NEG_RESPONSE_RE=/^(?:いいえ|いいや|ううん|いや|いえ)[、,\s]*/u;
const LEADING_POS_RESPONSE_RE=/^(?:はい|うん)[、,\s]*/u;
function styleAnswerCandidates(spec,style){
 if(spec?.acceptedByStyle?.[style])return [...new Set(spec.acceptedByStyle[style])];
 const baseSource=spec.answerRule?.accepted||[];
 const source=spec.destinationParticles?.length
  ? DrillAnswer.expandDestinationParticles(baseSource,spec.destinationParticles)
  : baseSource;
 let candidates=source.map(candidate=>styledCandidate(candidate,style,spec));
 if(spec.question&&style==='informal')candidates.push(...candidates.map(value=>value+'か'));
 if(style==='casual'){
  candidates.push(...candidates.map(value=>value.replace(/(?<!何)を[、,]?(?=する|はじめる|飲んだ|飲んで|のんだ|のんで)/g,'')));
  candidates.push(...candidates.map(value=>value.replace(/^これは/u,'これ')));
 }
 if(spec.responsePolarity==='yes'||(spec.qa==='answer'&&spec.cueIds?.[0]==='hai')){
  const expanded=[...candidates];
  for(const v of candidates){
   const body=v.replace(LEADING_POS_RESPONSE_RE,'');
   if(!body)continue;
   expanded.push(body);
   for(const rw of POS_RESPONSE_WORDS)expanded.push(rw+'、'+body);
  }
  candidates=expanded;
 }else if(spec.responsePolarity==='no'||(spec.qa==='answer'&&spec.cueIds?.[0]==='iie')){
  candidates=candidates.flatMap(value=>{
   const body=value.replace(LEADING_NEG_RESPONSE_RE,'');
   return body ? [body, ...NEG_RESPONSE_WORDS[style].map(word=>word+'、'+body)] : [];
  });
 }
 return [...new Set(candidates.filter(Boolean))];
}
function sentenceFor(spec,style=speechStyle){return styledModelText(spec,style);}
function makeRow(id,spec,extra={}){
 const r={id,...spec,...extra};
 r.translationKey=spec.translationKey||(spec.responsePolarity?`${spec.id}-${spec.responsePolarity}`:spec.id);
 r.style=speechStyle;
 r.question=Boolean(spec.question);
 r.text=sentenceFor(r,r.style);
 r.hira=displayKana(r.text);
 if(r.answerRule)r.answerRule={...r.answerRule,accepted:styleAnswerCandidates(r,r.style)};
 r.refs=r.text?[r.text,r.hira,...(r.answerRule?.accepted||[])]:[];
 if(r.text)STTDisplay.register(r.text,r.hira);
 return r;
}
function rowsFor(si){return (sections[si]?.cards||[]).map(card=>card.map(spec=>{
 if(spec.selectChoice){
  const selected=choices.get(spec.id)||'';
  const ch=(spec.choices||[]).find(c=>c.choice===selected);
  if(!ch)return makeRow(spec.id,{...spec,model:'',selectedChoice:''},{selectChoice:true,choices:spec.choices,unselected:true});
  return makeRow(spec.id,{...spec,...ch,cueIds:spec.cueIds,selectedChoice:selected},{selectChoice:true,choices:spec.choices,unselected:false});
 }
 if(!spec.yn)return makeRow(spec.id,spec);
 const answer=choices.get(spec.id);
 if(!answer)return makeRow(spec.id,{...spec,model:'',answer:null},{unselected:true});
 return makeRow(spec.id,{...spec,...spec.responseRules[answer],answer,responsePolarity:answer},{kind:'A',qa:'response',yn:true,unselected:false});
}));}
function classifyAnswer(raw,r){
 if(!r||r.unselected||!r.answerRule)return null;
 const rawAccepted=r.answerRule.accepted||[];
 const candidates=r.question
  ?[...new Set(rawAccepted.flatMap(c=>{const base=String(c).replace(/[?？。]+$/u,'');return [c,base,base+'？'];}))]
  :rawAccepted;
 const normalizeForAnswer=text=>{
  const value=normalizeToken(text,r.style);
  if(r.style!=='casual')return value;
  const match=value.match(/^(.*?)([?？]+)$/u);
  return match?DrillAnswer.canonicalizeCasualProgressive(match[1])+match[2]:DrillAnswer.canonicalizeCasualProgressive(value);
 };
 return DrillAnswer.classifyThreeStage(
  raw,
  candidates,
  normalizeForAnswer,
  undefined,
  { japanese: { style: r.style, question: r.question } }
 );
}
function evaluateAnswer(raw,r){return classifyAnswer(raw,r)?.judgment||null;}
function matchesAnswer(raw,r){return evaluateAnswer(raw,r)==='accepted';}
function keyFor(r){return r.id+':'+(r.selectChoice?(r.unselected?'unselected':r.selectedChoice):(r.yn?(r.unselected?'unselected':r.answer):'fixed'));}
function word(id,shown,markup){const w=words[id],text=markup??escape(shown??w[scriptMode==='kanji'?'cue':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
function cues(r,isDrill=false){
 let ids=[...(r.cueIds||[])];
 const isInfNeg=speechStyle==='informal'&&r.responsePolarity==='no'&&ids[0]==='iie';
 if(isInfNeg)ids=ids.slice(1);
 const negIdx=Number.isInteger(r.negCueIndex)?r.negCueIndex:(isInfNeg?ids.length-1:-1);
 const addNeg=(html,idx)=>idx===negIdx?'<span class="cue-neg-unit">'+html+'<span class="p96-neg-symbol">⊖</span></span>':html;
 if(isDrill&&englishCues)return ids.map((id,idx)=>addNeg('<span class="target-word">'+escape(words[id]?.english||id)+'</span>',idx)).join(' / ');
 return ids.map((id,idx)=>{const w=(speechStyle==='casual'&&id==='iie')?word('iie','ううん'):word(id);return addNeg(hintMode==='paren'?'<span class="display-cue-unit">'+w+'</span>':w,idx);}).join(hintMode==='paren'?'':' / ');
}
function modelHTML(r,{withWordTooltips=true}={}) {
 const text=scriptMode==='kanji'?r.text:r.hira;
 const tokens=Object.entries(words).map(([id,w])=>({id,text:w[scriptMode==='kanji'?'kanji':'hira']})).sort((a,b)=>b.text.length-a.text.length);
 let out='',i=0;
 while(i<text.length){const token=tokens.find(t=>t.text&&text.startsWith(t.text,i));if(token){out+=withWordTooltips?word(token.id,token.text):escape(token.text);i+=token.text.length;}else out+=escape(text[i++]);}
 return out;
}
function button(text, fn, tip = '') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'example-button';
    if (typeof text === 'string') {
        b.append(document.createTextNode(text));
    } else if (text instanceof Node) {
        b.append(text);
    }
    b.onclick = fn;

    if (tip) {
        b.classList.add('custom-tip-wrap');

        const t = document.createElement('span');
        t.className = 'custom-tip-box';
        t.textContent = tip;
        b.append(t);
    }

    return b;
}

let activeExButton = null;
let stoppedExButton = null;
let stoppedExTime = 0;
let playbackGen = 0;
let relayKey = null;
const stoppedDrillButtons = new Set();
let stoppedDrillTime = 0;

function restoreDrillButton(b) {
    if (!b) return;
    b.classList.remove('is-playing', 'p82-autoplay-stop');
    if (b._hadCustomTipWrap === false) {
        b.classList.remove('custom-tip-wrap');
    }
    delete b._hadCustomTipWrap;
    if (b._contents) {
        b.replaceChildren(...b._contents);
        delete b._contents;
    }
    if (b._originalAriaLabel !== undefined) {
        if (b._originalAriaLabel === null) b.removeAttribute('aria-label');
        else b.setAttribute('aria-label', b._originalAriaLabel);
        delete b._originalAriaLabel;
    }
}

function stopPlayback(isNaturalFinish = false, skipSync = false) {
    const hadActive = Boolean(utterance || playingAudio || activeExButton || relayKey || playButton);
    playbackGen++;
    if (hadActive) DrillAudio.invalidatePlayback();
    // Detach callbacks before cancel: browsers may deliver an error synchronously.
    if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
    }
    if (playingAudio) {
        playingAudio.onended = null;
        playingAudio.onerror = null;
    }
    if (hadActive) {
        try {
            window.speechSynthesis?.pause();
            window.speechSynthesis?.cancel();
        } catch (e) {}
    }

    if (playingAudio) {
        try {
            playingAudio.pause();
            playingAudio.currentTime = 0;
            playingAudio.src = "";
        } catch (e) {
        }
        playingAudio = null;
    }

    if (activeExButton) {
        if (!isNaturalFinish) {
            stoppedExButton = activeExButton;
            stoppedExTime = performance.now();
        }
        activeExButton.classList.remove('is-playing');
        const iconWrap = activeExButton.querySelector('.ex-audio-icon');
        if (iconWrap && window.FluentIcons) {
            iconWrap.replaceChildren(window.FluentIcons.create('speaker2', 20));
        }
        if (activeExButton._originalAriaLabel !== undefined) {
            if (activeExButton._originalAriaLabel === null) activeExButton.removeAttribute('aria-label');
            else activeExButton.setAttribute('aria-label', activeExButton._originalAriaLabel);
            delete activeExButton._originalAriaLabel;
        }
        activeExButton = null;
    }

    if (relayKey) {
        const v = views.get(relayKey);
        const recPlay = v?.mainRow?.querySelector('.play-recording-btn');
        if (!isNaturalFinish) {
            stoppedDrillButtons.clear();
            if (v?.listen) stoppedDrillButtons.add(v.listen);
            if (recPlay) stoppedDrillButtons.add(recPlay);
            stoppedDrillTime = performance.now();
        }
        restoreDrillButton(v?.listen);
        restoreDrillButton(recPlay);
        relayKey = null;
    }

    if (playButton) {
        if (!isNaturalFinish) {
            stoppedDrillButtons.clear();
            stoppedDrillButtons.add(playButton);
            stoppedDrillTime = performance.now();
        }
        restoreDrillButton(playButton);
        playButton = null;
    }

    utterance = null;
    if (!skipSync && hadActive) sync();
}

function markExPlaying(b) {
    if (!b) return;
    activeExButton = b;
    b.classList.add('is-playing');
    const iconWrap = b.querySelector('.ex-audio-icon');
    if (iconWrap && window.FluentIcons) {
        iconWrap.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular'));
    }
    b._originalAriaLabel = b.getAttribute('aria-label');
    if (b.dataset.answer === 'yes') {
        b.setAttribute('aria-label', '再生を停止（肯定の例）');
    } else if (b.dataset.answer === 'no') {
        b.setAttribute('aria-label', '再生を停止（否定の例）');
    } else {
        b.setAttribute('aria-label', '再生を停止');
    }
    b.disabled = false;
    sync();
}

function setDrillStopIcon(b) {
    if (!b || b.classList.contains('is-playing')) return;
    b._contents = Array.from(b.childNodes);
    b.classList.add('is-playing');
    b.disabled = false;
    b._originalAriaLabel = b.getAttribute('aria-label');
    b.setAttribute('aria-label', '再生を停止');
    if (window.FluentIcons) {
        b.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular'));
    }
}

function markRelayPlaying(key) {
    relayKey = key;
    const v = views.get(key);
    const recPlay = v?.mainRow?.querySelector('.play-recording-btn');
    setDrillStopIcon(v?.listen);
    setDrillStopIcon(recPlay);
    for (const b of [v?.listen, recPlay]) {
        if (!b) continue;
        if (b._hadCustomTipWrap === undefined) {
            b._hadCustomTipWrap = b.classList.contains('custom-tip-wrap');
        }
        b.classList.add('custom-tip-wrap', 'p82-autoplay-stop');
        b.append(node('span', 'custom-tip-box', 'Auto-Compare: ON'));
    }
    sync();
}

function markPlaying(b) {
    if (!b) return;
    if (b.dataset?.isExAudio === 'true') {
        markExPlaying(b);
        return;
    }

    playButton = b;
    setDrillStopIcon(b);
    sync();
}

function speechText(text) { return String(text||'').replace(/^ううん、/,'ううんん、'); }

const VOICE_STORAGE_KEY82 = 'october2026.selectedVoiceName';
let preferredVoice81 = null;
let selectedVoiceName82 = null;

function voicePriorityRank81(v) {
    if (DrillAudio.isChromeJapanese3(v)) return -1;
    const name = (v && v.name) ? v.name : '';
    if (/chrome os/i.test(name)) return 0;
    if (/google/i.test(name)) return 1;
    if (/nanami/i.test(name)) return 2;
    if (/keita/i.test(name)) return 3;
    if (/haruka/i.test(name)) return 4;
    return 5;
}

function setupPreferredVoice82() {
    try {
        const synth = window.speechSynthesis;
        const voices = synth ? synth.getVoices() : [];

        const japanese = (voices || [])
            .filter(v => v && v.lang && /^ja(?:$|[-_])/i.test(v.lang))
            .sort((a, b) => voicePriorityRank81(a) - voicePriorityRank81(b));

        let savedName = null;
        try {
            savedName = localStorage.getItem(VOICE_STORAGE_KEY82);
        } catch (e) {
        }
        if (!savedName) {
            savedName = selectedVoiceName82;
        }

        let selected = savedName
            ? japanese.find(v => v.name === savedName)
            : null;

        if (!selected) {
            selected = japanese[0] || null;
        }

        preferredVoice81 = selected;

        const selectEl = document.getElementById('voiceSelect');
        if (selectEl) {
            selectEl.setAttribute('translate', 'no');
            selectEl.classList.add('notranslate', 'is-enhanced');

            const labelEl = document.querySelector('label[for="voiceSelect"]');
            if (labelEl) {
                labelEl.setAttribute('for', 'voiceDropdownBtn');
            }

            let dropdownEl = document.getElementById('voiceDropdown');
            if (!dropdownEl) {
                dropdownEl = document.createElement('div');
                dropdownEl.id = 'voiceDropdown';
                dropdownEl.className = 'voice-dropdown notranslate';
                dropdownEl.setAttribute('translate', 'no');

                const btn = document.createElement('button');
                btn.type = 'button';
                btn.id = 'voiceDropdownBtn';
                btn.className = 'voice-dropdown-btn notranslate';
                btn.setAttribute('translate', 'no');
                btn.setAttribute('aria-haspopup', 'listbox');
                btn.setAttribute('aria-expanded', 'false');

                const btnLabel = document.createElement('span');
                btnLabel.className = 'voice-dropdown-btn-label';

                const btnArrow = document.createElement('span');
                btnArrow.className = 'voice-dropdown-btn-arrow';
                btnArrow.setAttribute('aria-hidden', 'true');
                btnArrow.textContent = '▾';

                btn.append(btnLabel, btnArrow);

                const menu = document.createElement('ul');
                menu.id = 'voiceDropdownMenu';
                menu.className = 'voice-dropdown-menu notranslate';
                menu.setAttribute('translate', 'no');
                menu.setAttribute('role', 'listbox');
                menu.hidden = true;

                dropdownEl.append(btn, menu);
                selectEl.insertAdjacentElement('afterend', dropdownEl);

                btn.addEventListener('click', event => {
                    event.stopPropagation();
                    if (btn.disabled) return;
                    const willOpen = menu.hidden;
                    menu.hidden = !willOpen;
                    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
                });

                document.addEventListener('click', event => {
                    if (!dropdownEl.contains(event.target)) {
                        menu.hidden = true;
                        btn.setAttribute('aria-expanded', 'false');
                    }
                });

                document.addEventListener('keydown', event => {
                    if (event.key === 'Escape' && !menu.hidden) {
                        menu.hidden = true;
                        btn.setAttribute('aria-expanded', 'false');
                    }
                });
            }

            const btn = document.getElementById('voiceDropdownBtn');
            const btnLabel = dropdownEl.querySelector('.voice-dropdown-btn-label');
            const menu = document.getElementById('voiceDropdownMenu');

            if (!selectEl.dataset.bound) {
                selectEl.dataset.bound = 'true';
                selectEl.addEventListener('change', () => {
                    selectedVoiceName82 = selectEl.value;
                    try {
                        localStorage.setItem(
                            VOICE_STORAGE_KEY82,
                            selectEl.value
                        );
                    } catch (e) {
        }
                    setupPreferredVoice82();
                });
            }

            const signature = japanese.map(v => v.name).join('||');
            if (selectEl.dataset.voicesSignature !== signature) {
                selectEl.dataset.voicesSignature = signature;
                selectEl.replaceChildren();
                if (menu) menu.replaceChildren();

                if (!japanese.length) {
                    const opt = document.createElement('option');
                    opt.value = '';
                    opt.textContent = 'No Japanese voice available';
                    selectEl.append(opt);
                    selectEl.disabled = true;
                    if (btn) btn.disabled = true;
                    if (btnLabel) btnLabel.textContent = 'No Japanese voice available';
                    if (menu) menu.hidden = true;
                } else {
                    const locked = Boolean(session || preparing || activeExButton || playButton || relayKey);
                    selectEl.disabled = locked;
                    if (btn) btn.disabled = locked;
                    japanese.forEach(v => {
                        const opt = document.createElement('option');
                        opt.value = v.name;
                        opt.textContent = v.name;
                        opt.setAttribute('translate', 'no');
                        opt.className = 'notranslate';
                        selectEl.append(opt);

                        if (menu) {
                            const item = document.createElement('li');
                            item.className = 'voice-dropdown-item notranslate';
                            item.setAttribute('translate', 'no');
                            item.setAttribute('role', 'option');
                            item.dataset.voiceName = v.name;
                            item.textContent = v.name;
                            item.addEventListener('click', event => {
                                event.stopPropagation();
                                selectedVoiceName82 = v.name;
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY82, v.name);
                                } catch (e) {
        }
                                menu.hidden = true;
                                if (btn) btn.setAttribute('aria-expanded', 'false');
                                setupPreferredVoice82();
                            });
                            menu.append(item);
                        }
                    });
                }
            }

            if (selected && selectEl.value !== selected.name) {
                selectEl.value = selected.name;
            }
            if (btnLabel && japanese.length) {
                btnLabel.textContent = selected ? selected.name : japanese[0].name;
            }
            if (menu) {
                Array.from(menu.children).forEach(item => {
                    const isSelected = Boolean(
                        selected && item.dataset.voiceName === selected.name
                    );
                    item.classList.toggle('is-selected', isSelected);
                    item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
                });
            }
        }
    } catch (e) {
        console.warn('Voice setup error:', e);
    }
}

if (window.speechSynthesis) {
    setupPreferredVoice82();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged =
            setupPreferredVoice82;
    }
}

function speak(text, b, done, relay = false) {
    if (!relay) {
        if (b && stoppedExButton === b && (performance.now() - stoppedExTime) < 150) {
            stoppedExButton = null;
            return;
        }
        if (b && stoppedDrillButtons.has(b) && (performance.now() - stoppedDrillTime) < 150) {
            stoppedDrillButtons.clear();
            return;
        }
        if (playButton === b && b) {
            stopPlayback();
            return;
        }
        stopPlayback(false, true);
    }

    if (!window.speechSynthesis) {
        if (done) done();
        return;
    }

    setupPreferredVoice82();

    const u = new SpeechSynthesisUtterance(
        speechText(text)
    );

    u.lang = 'ja-JP';
    u.rate = 0.9;

    if (preferredVoice81) {
        u.voice = preferredVoice81;
    }

    const gen = playbackGen;
    if (!relay) markPlaying(b);
    try {
        utterance = u;
        let started = false;
        let startTimeoutTimer = setTimeout(() => {
            if (gen !== playbackGen || utterance !== u || started) return;
            DrillAudio.invalidatePlayback();
            stopPlayback(true);
        }, 5000);

        const finish = () => {
            if (startTimeoutTimer) {
                clearTimeout(startTimeoutTimer);
                startTimeoutTimer = null;
            }
            if (gen !== playbackGen || utterance !== u) return;
            if (relay) utterance = null;
            else stopPlayback(true);
            if (done) done();
        };

        if (typeof u.addEventListener === 'function') {
            u.addEventListener('start', () => {
                started = true;
                if (startTimeoutTimer) {
                    clearTimeout(startTimeoutTimer);
                    startTimeoutTimer = null;
                }
            });
        }
        u.onend = finish;
        u.onerror = finish;

        DrillAudio.speak(u);
    } catch (err) {
        stopPlayback(true);
        throw err;
    }
}
function playRecording(key, b) {
    const value = saved.get(key);

    if (!value?.url || session || preparing) return;

    if (b && stoppedDrillButtons.has(b) && (performance.now() - stoppedDrillTime) < 150) {
        stoppedDrillButtons.clear();
        return;
    }

    if (playButton === b) {
        stopPlayback();
        return;
    }

    stopPlayback(false, true);

    const gen = playbackGen;
    playingAudio = new Audio(value.url);
    playingAudio.playbackRate = 1;

    markPlaying(b);

    const onDone = () => {
        if (gen !== playbackGen) return;
        stopPlayback(true);
    };
    playingAudio.onended = onDone;
    playingAudio.onerror = onDone;
    DrillAudio.play(playingAudio, () => {
        if (gen === playbackGen) stopPlayback();
    });
}

const DIFF_TOKEN_UNITS=[...new Set([
 ...dictionary.map(x=>x[0]),
 ...comparisonReadings.map(x=>x[0]),
 ...(DrillAnswer.JAPANESE_READINGS||[]).map(x=>x[0])
])].filter(Boolean).sort((a,b)=>b.length-a.length);
function normalizeDiffChunk(unit){
 return hira(unit).replace(/[\p{P}\p{Z}\s]/gu,'');
}
function diffTokens(text,style=speechStyle) {
 const chars=Array.from(String(text).normalize('NFKC'));
 const tokens=[];
 const skip=leadingFillerLength(chars.join(''));
 for(let i=skip;i<chars.length;){
  const rest=chars.slice(i).join('');
  const unit=DIFF_TOKEN_UNITS.find(w=>rest.startsWith(w))||chars[i];
  const end=i+Array.from(unit).length;
  for(const c of normalizeDiffChunk(unit))tokens.push({value:c,start:i,end});
  i=end;
 }
 if(style!=='informal'){
  const tail=tokens.length;
  if(tail>=2&&tokens[tail-2].value==='よ'&&tokens[tail-1].value==='ね'&&(tail<3||tokens[tail-3].value!=='か')){
   tokens.splice(tail-2,2);
  }else if(tail>=1&&(tokens[tail-1].value==='よ'||tokens[tail-1].value==='ね')&&(tail<2||tokens[tail-2].value!=='か')){
   tokens.splice(tail-1,1);
  }
 }
 if(style==='casual'){
  const joined=tokens.map(t=>t.value).join('');
  const m=joined.match(/([てで])い(なかった|ない|る|た)(か?)$/u);
  if(m){
   const removeAt=tokens.length-Array.from(m[0]).length+1;
   if(tokens[removeAt]?.value==='い')tokens.splice(removeAt,1);
  }
 }
 return {chars,tokens};
}
function findDiff(actual,references,style=speechStyle) {
 const a=diffTokens(actual,style);
 const candidateTokens=(Array.isArray(references)?references:[])
  .filter(ref=>typeof ref==='string'&&ref.trim())
  .map(ref=>diffTokens(ref,style).tokens)
  .filter(tokens=>tokens.length);
 const best=DrillAnswer.computeMismatchDiff(a.tokens,candidateTokens);
 if(!best)return null;
 const red=new Set(),gaps=new Set();
 for(const index of best.redTokenIndexes){
  const token=a.tokens[index];
  if(token)for(let k=token.start;k<token.end;k++)red.add(k);
 }
 for(const index of best.missingTokenIndexes){
  gaps.add(index<a.tokens.length?a.tokens[index].start:a.tokens.length?a.tokens[a.tokens.length-1].end:0);
 }
 return {chars:a.chars,red,gaps,cost:best.cost,candidateIndex:best.candidateIndex};
}

const INCOMPLETE_TIPS = ['Getting closer!', 'Almost there!', 'Keep it up!', 'Nice flow!', 'Great start!'];
const FOOTPRINTS_PATHS = [
 'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z',
 'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z',
 'M16 17h4',
 'M4 13h4'
];
function createFootprintsSvg(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [key,value] of Object.entries({viewBox:'0 0 24 24',width:'25',height:'25','aria-hidden':'true',focusable:'false',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(key,value);
 svg.classList.add('p82-incomplete-svg');
 for(const d of FOOTPRINTS_PATHS){const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);svg.append(path);}
 return svg;
}
function showResult(key,notice='') {
 const v=views.get(key);if(!v)return;const value=saved.get(key);
 v.result.classList.remove('not-recorded-yet','recording-status');v.result.replaceChildren();v.sttActions.querySelectorAll('.play-recording-btn').forEach(button=>button.remove());v.mainRow.replaceChildren(v.sttActions,v.result);
 v.subRow.replaceChildren();v.subRow.hidden=true;v.correction.replaceChildren();v.correction.hidden=true;v.feedback.replaceChildren();v.feedback.hidden=true;
 if(session?.key===key){v.result.classList.add('recording-status');v.result.textContent='Recording...';return;}
 let noticeHandledInMain=false;
 if(value?.raw?.trim()){
  const displayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'0.0'});
  const judgment=value.judgment??evaluateAnswer(value.raw,{...v.r,style:value.style||v.r.style,question:value.question??v.r.question,answerRule:{...v.r.answerRule,accepted:value.answerCandidates||v.r.answerRule?.accepted||[]}});
  if(!value.style){value.judgment=judgment;value.status=judgment;}
  if(judgment==='accepted')FeedbackStatus.appendAccepted(v.result,displayed);
  else if(judgment==='incomplete'){
   const mark=node('span','p82-incomplete-mark custom-tip-wrap');
   mark.tabIndex=0;
   mark.append(createFootprintsSvg());
   const tip=node('span','custom-tip-box',INCOMPLETE_TIPS[Math.floor(Math.random()*INCOMPLETE_TIPS.length)]);
   tip.setAttribute('role','tooltip');
   mark.append(tip);
   const reroll=()=>{tip.textContent=INCOMPLETE_TIPS[Math.floor(Math.random()*INCOMPLETE_TIPS.length)];window.DrillTooltips?.position(mark,tip);};
   mark.addEventListener('mouseenter',reroll);
   mark.addEventListener('focus',reroll);
   const cleanText=displayed.trimEnd();
   const trailingEllipsis=/(?:…|\.\.\.)$/.test(cleanText)?cleanText:cleanText+'…';
   v.result.append(mark,document.createTextNode(trailingEllipsis));
  }
  else if(judgment==='mismatch'){
   const retry=FeedbackStatus.createRetry();
   const content=node('span','p00-mismatch-content');
   const start=node('span','p00-mismatch-start');
   const startText=node('span','p00-mismatch-start-text');
   start.append(retry);
   start.append(startText);
   const rest=node('span','p00-mismatch-rest');
   const candidates=(value.answerCandidates||v.r.answerRule?.accepted||[]).filter(Boolean);
   let best=findDiff(displayed,candidates,value.style||v.r.style);
   if(best)best=STTDisplay.projectDiff(best,displayed);
   const chars=best?.chars||Array.from(displayed);
   let leadingCount=0;
   for(let i=0;i<=chars.length;i++){
    if(best?.gaps?.has(i)){
     const gap=node('span','p00-mismatch-missing','＿');
     (leadingCount<2?startText:rest).append(gap);
    }
    if(i===chars.length)break;
    const piece=best?.red?.has(i)?node('span','p00-mismatch-error',chars[i]):document.createTextNode(chars[i]);
    if(leadingCount<2){startText.append(piece);leadingCount++;}
    else rest.append(piece);
   }
   content.append(start);
   if(rest.childNodes.length)content.append(rest);
   v.result.append(content);
  }
  else{
   v.result.textContent=displayed;
  }
 }
 else if(value?.url||notice==='No transcription available.'){
  v.result.append(node('span','result-notice p81-notice','No transcription available.'));
  if(notice==='No transcription available.')noticeHandledInMain=true;
 }
 else{v.result.textContent='… Not yet';v.result.classList.add('not-recorded-yet');}
 if(value?.url){const icon=window.FluentIcons?window.FluentIcons.create('playCircle',20,'','regular'):document.createTextNode('▶️');const play=button(icon,()=>playRecording(key,play),v.isFirstRow?'Play your recorded voice.':'');play.classList.add('play-recording-btn');play.dataset.audioRole='play';v.sttActions.insertBefore(play,v.translationControl);}
 if(notice&&!noticeHandledInMain){v.subRow.append(node('span','result-notice p81-notice',notice));v.subRow.hidden=false;}
 if(value?.raw?.trim()||value?.url||notice)translationEligible.add(key);
 v.translationControl?.setVisible(false);
}
function node(tag,className='',text=''){const e=document.createElement(tag);e.className=className;e.textContent=text;return e;}

function selectedTranslationLanguage(){
 try{const saved=localStorage.getItem(TRANSLATION_STORAGE_KEY);if(TRANSLATION_LANGUAGES.some(language=>language.id===saved))translationLanguage=saved;}catch(_){}
 return translationLanguage;
}
function closeTranslationMenus(except=null){
 translationControls.forEach(control=>{if(control!==except){control.menu.hidden=true;control.trigger.setAttribute('aria-expanded','false');}});
}
function refreshTranslationControls(){
 translationControls.forEach(control=>control.refresh());
}
// Google Material Symbols Dictionary (Outlined, 24px, weight 400; Apache-2.0).
function createTranslationIcon(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('width','20');svg.setAttribute('height','20');svg.setAttribute('viewBox','0 -960 960 960');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 svg.classList.add('translation-icon','translation-icon-dictionary');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('fill','currentColor');
 path.setAttribute('d','M160-391h45l23-66h104l24 66h44l-97-258h-46l-97 258Zm81-103 38-107h2l38 107h-78Zm319-70v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-499Z');
 svg.append(path);
 return svg;
}
function createTranslationControl(key,getText,visible=true){
 const parent=node('span','translation-control notranslate');
 const host=node('span','tooltip-wrap translation-tooltip');
 const trigger=node('span','target-word translation-trigger');
 trigger.tabIndex=0;trigger.setAttribute('role','button');trigger.setAttribute('aria-label','Translation');
 trigger.setAttribute('aria-expanded','false');
 trigger.dataset.translationIcon='dictionary';
 const tipId=`p00-translation-tip-${++createTranslationControl.sequence}`;
 trigger.setAttribute('aria-describedby',tipId);
 trigger.append(createTranslationIcon());
 const tip=node('span','tooltip-tip');tip.id=tipId;tip.setAttribute('role','tooltip');
 host.append(trigger,tip);
 const menu=node('span','translation-language-menu');menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Translation language');
 let eligibilityKey=key;
 const refresh=()=>{
  const language=TRANSLATION_LANGUAGES.find(item=>item.id===selectedTranslationLanguage())||TRANSLATION_LANGUAGES[0];
  tip.textContent=String(getText(language.id)||'');
  tip.setAttribute('lang',language.id);
  menu.querySelectorAll('button[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language.id)));
  host.dataset.translationKey=eligibilityKey;
  parent.hidden=!visible&&!translationEligible.has(eligibilityKey);
  window.DrillTooltips?.position(host,tip);
 };
 TRANSLATION_LANGUAGES.forEach(language=>{
  const option=node('button','translation-language-option',language.label);option.type='button';option.dataset.language=language.id;option.dataset.keepPlayback='true';option.setAttribute('aria-pressed','false');
  option.addEventListener('click',event=>{
   event.stopPropagation();
   if(session||preparing)return;
   translationLanguage=language.id;
   try{localStorage.setItem(TRANSLATION_STORAGE_KEY,language.id);}catch(_){}
   closeTranslationMenus();refreshTranslationControls();
  });menu.append(option);
 });
 const toggleMenu=event=>{event.preventDefault();event.stopPropagation();if(session||preparing){closeTranslationMenus();return;}const open=menu.hidden;closeTranslationMenus();menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));};
 trigger.addEventListener('click',toggleMenu);
 trigger.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){toggleMenu(event);}else if(event.key==='Escape'){menu.hidden=true;trigger.setAttribute('aria-expanded','false');}});
 parent.append(host,menu);parent.setVisible=value=>{visible=value;refresh();};parent.setEligibilityKey=value=>{eligibilityKey=value;refresh();};parent.refresh=refresh;parent.menu=menu;parent.trigger=trigger;
 parent.setVisible(visible);translationControls.add(parent);return parent;
}
createTranslationControl.sequence=0;
function installTranslationMenuDismissal(){
 if(document.documentElement.dataset.translationDismissReady)return;
 document.documentElement.dataset.translationDismissReady='true';
 document.addEventListener('click',()=>closeTranslationMenus());
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeTranslationMenus();});
}

window.__enableDrillTooltipEscapeDismiss=true;window.DrillTooltips?.enableEscapeDismiss();

function createExampleArrowSvg(){
 const NS='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('width','28');
 svg.setAttribute('height','28');
 svg.setAttribute('viewBox','0 0 28 28');
 svg.setAttribute('fill','#F28C28');
 svg.setAttribute('stroke','#F28C28');
 svg.setAttribute('stroke-width','1');
 svg.setAttribute('stroke-linejoin','round');
 svg.setAttribute('aria-hidden','true');
 svg.style.display='inline-block';
 svg.style.verticalAlign='middle';
 const path=document.createElementNS(NS,'path');
 path.setAttribute('d','M15.7048 4.28868C15.312 3.9005 14.6788 3.90428 14.2906 4.29713C13.9025 4.68998 13.9062 5.32313 14.2991 5.71132L21.6753 13H4C3.44772 13 3 13.4477 3 14C3 14.5523 3.44772 15 4 15H21.673L14.2991 22.2864C13.9062 22.6746 13.9025 23.3078 14.2906 23.7006C14.6788 24.0935 15.312 24.0972 15.7048 23.7091L24.6318 14.888C25.127 14.3987 25.127 13.5991 24.6318 13.1097L15.7048 4.28868Z');
 path.setAttribute('fill','#F28C28');
 path.setAttribute('stroke','#F28C28');
 path.setAttribute('stroke-width','1');
 path.setAttribute('stroke-linejoin','round');
 svg.append(path);
 return svg;
}

function tenseBadgeHtml(kind){
 if(kind==='past')return '<span class="tense-badge tense-badge--past"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>Past</span>';
 if(kind==='present')return '<span class="tense-badge tense-badge--present"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Present</span>';
 return '<span class="tense-badge tense-badge--present-state"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2h12M6 22h12M8 2v4l4 6-4 6v4M16 2v4l-4 6 4 6v4"/></svg>ているPresent</span>';
}
function addExample(root,si){
 const sec=sections[si];
 const list=sec?.examples?.length?sec.examples:(si===0?[{id:'example-model',cueIds:['this','test'],model:'これは、テストです。',translationKey:'example-model'}]:[]);
 if(!list.length)return;
 const ex=node('div','example-box example-text-layout p81-example');
 list.forEach(spec=>{
  const r=makeRow(spec.id,{...spec,model:styledModelText(spec)});
  const row=node('div','p81-example-row');
  const cue=node('span','p81-example-cue');cue.innerHTML=cues(r);
  const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
  const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
  const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.text,listen);},'Listen to the example.');
  listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
  const model=node('span','p81-model');
  const modelText=node('span','p00-model-text');
  const rawText=scriptMode==='kanji'?r.text:r.hira;
  if(spec.tenseLines?.length){
   const parts=String(rawText).split(/(?<=。)(?=今日は|きょうは)/u).filter(Boolean);
   parts.forEach((part,idx)=>{
    const line=node('span','p00-ex-model-line');
    const txt=node('span','',part);
    line.append(txt);
    line.insertAdjacentHTML('beforeend',tenseBadgeHtml(spec.tenseLines[idx]||'past'));
    const tKey=`${spec.translationKey}-${idx+1}`;
    line.append(createTranslationControl(tKey,language=>P00_TRANSLATIONS[tKey]?.[language]||'',true));
    modelText.append(line);
   });
   model.append(modelText);
  }else if(spec.tense){
   const line=node('span','p00-ex-model-line');
   const txt=node('span');
   txt.innerHTML=spec.renderExampleHtml?spec.renderExampleHtml(rawText):modelHTML(r,{withWordTooltips:false});
   line.append(txt);
   line.insertAdjacentHTML('beforeend',tenseBadgeHtml(spec.tense));
   line.append(createTranslationControl(r.id,language=>P00_TRANSLATIONS[r.translationKey]?.[language]||'',true));
   modelText.append(line);
   model.append(modelText);
  }else{
   modelText.innerHTML=spec.renderExampleHtml?spec.renderExampleHtml(rawText):modelHTML(r,{withWordTooltips:false});
   const translation=createTranslationControl(r.id,language=>P00_TRANSLATIONS[r.translationKey]?.[language]||'',true);
   model.append(modelText,translation);
  }
  row.append(cue,arrow,listen,model);ex.append(row);
 });
 root.append(ex);
}
function updateUnlearnedLexicon(){
 const counts=$('unlearnedCounts'),isKanji=scriptMode==='kanji';
 document.querySelectorAll('.unlearned-vocab-group code[data-beyond-kanji]').forEach(el=>{
  el.textContent=isKanji?el.dataset.beyondKanji:el.dataset.beyondHiragana;
 });
 const wordCount=document.querySelectorAll('.unlearned-vocab-group li').length;
 if(counts)counts.textContent='ことば('+wordCount+'語)';
}
function setupUnlearnedAccordion(){
 const acc=$('unlearnedAccordion');
 if(!acc)return;
 try{if(sessionStorage.getItem('p00-unlearned-open')==='true')acc.open=true;}catch(_){}
 acc.addEventListener('toggle',()=>{
  try{sessionStorage.setItem('p00-unlearned-open',String(acc.open));}catch(_){}
 });
}
function createQuestionMarker(){
 const wrap=node('span','p82-question-marker');
 wrap.setAttribute('aria-hidden','true');
 const icon=node('span','p82-question-marker-icon');
 if(window.FluentIcons){
  icon.append(window.FluentIcons.create('question',24,'p82-question-marker-svg','filled'));
 }
 wrap.append(icon);
 return wrap;
}
function createLightbulbIcon(){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
 svg.setAttribute('width','20');
 svg.setAttribute('height','20');
 svg.setAttribute('viewBox','0 0 24 24');
 svg.setAttribute('fill','none');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','p82-lightbulb-icon fluent-icon fluent-icon-lightbulb');
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d','M12 2a7.25 7.25 0 0 1 4.48 12.94c-.28.22-.48.54-.55.89l-.45 2.17H8.52l-.45-2.17a1.75 1.75 0 0 0-.55-.89A7.25 7.25 0 0 1 12 2Zm0 1.5a5.75 5.75 0 0 0-3.55 10.27c.59.46 1 1.12 1.15 1.85l.15.73h4.5l.15-.73c.15-.73.56-1.39 1.15-1.85A5.75 5.75 0 0 0 12 3.5ZM8.76 19h6.48l-.24 1.15A2.25 2.25 0 0 1 12.8 22h-1.6a2.25 2.25 0 0 1-2.2-1.85L8.76 19Zm1.83 1.5c.14.3.44.5.81.5h1.2c.37 0 .67-.2.81-.5h-2.82Z');
 path.setAttribute('fill','currentColor');
 svg.append(path);
 return svg;
}
function updateYnChoice(rowId, value) {
 const entry=[...views.entries()].find(([,v])=>v.r.id===rowId);
 if(!entry)return;
 const [oldKey,v]=entry;
 const spec=sections.flatMap(section=>section.cards||[]).flat().find(item=>item.id===rowId);
 const response=spec?.responseRules?.[value];
 if(!response)return;
 choices.set(rowId,value);
 const nextRow=makeRow(rowId,{...spec,...response,answer:value,responsePolarity:value},{kind:'A',qa:'response',yn:true,unselected:false});
 const newKey=keyFor(nextRow);
 v.r=nextRow;
 v.translationControl?.setEligibilityKey(newKey);
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 v.cue?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
 showResult(newKey);
 sync();
}
const choicePickerSupported = typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('appearance: base-select') && CSS.supports('selector(::picker(select))');
function fitChoicePicker(select){
 if(!choicePickerSupported||!select)return;
 select.dataset.vocab=hintMode;
 select.classList.add('p81-base-select');
}
function fitChoicePickers(){
 document.querySelectorAll('#drill4 .p00-choice-select').forEach(fitChoicePicker);
}
function enhanceChoiceSelects(){
 if(!choicePickerSupported)return;
 document.querySelectorAll('#drill4 select.p00-choice-select').forEach(select=>{
  if(select.dataset.enhanced==='true')return;
  select.dataset.enhanced='true';
  fitChoicePicker(select);
  if(!select.querySelector(':scope > button')){
   const btn=document.createElement('button');
   const sc=document.createElement('selectedcontent');
   btn.append(sc);
   select.prepend(btn);
  }
  [...select.options].forEach(opt=>{
   if(!opt.value)return;
   const jp=opt.dataset.jp||opt.textContent;
   const en=opt.dataset.en||'';
   opt.replaceChildren();
   const sJp=node('span','p81-option-japanese',jp);
   const sEn=node('span','p81-option-english',en);
   opt.append(sJp,sEn);
  });
  select.addEventListener('pointerdown',()=>fitChoicePicker(select));
  select.addEventListener('keydown',()=>fitChoicePicker(select));
 });
}
function updateChoiceSelect(rowId,value){
 stopPlayback(false,true);
 if(value)choices.set(rowId,value);
 else choices.delete(rowId);
 render();
 document.querySelector(`#drill4 select[data-choice="${rowId}"]`)?.focus({preventScroll:true});
}
function render(){
 translationControls.clear();
 createTranslationControl.sequence=0;
 updateUnlearnedLexicon();
 const root=$('drill1Container');views.clear();
 const frag=document.createDocumentFragment();
 sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);addExample(group,si);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon(),document.createTextNode(scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));panel.append(heading,desc);group.append(panel);
 const sectionRows=rowsFor(si);
 const takenChoices=new Map();
 sectionRows.flat().forEach(row=>{if(row.selectChoice&&row.selectedChoice)takenChoices.set(row.id,row.selectedChoice);});
 sectionRows.forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell'+(r.selectChoice?' p00-choice-cue-cell':''));if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.kindSpacer){const sp=node('span','example-label-title p81-kind p00-kind-spacer',r.kindSpacer);sp.setAttribute('aria-hidden','true');cue.append(sp);}else if(r.mode==='contrast')cue.append(createQuestionMarker());
 if(r.selectChoice){
  const slot=node('span','p00-choice-select-slot');
  const sel=document.createElement('select');
  sel.className='custom-select p81-select p00-choice-select';
  sel.dataset.choice=r.id;
  sel.setAttribute('aria-label','Select an option');
  const defOpt=document.createElement('option');defOpt.value='';defOpt.textContent='Select';
  sel.append(defOpt);
  (r.choices||[]).forEach(ch=>{
   const usedElsewhere=[...takenChoices.entries()].some(([otherId,val])=>otherId!==r.id&&val===ch.choice);
   if(usedElsewhere)return;
   const opt=document.createElement('option');
   opt.value=ch.choice;
   const w=words[ch.choice]||{};
   const jp=(englishCues?w.english:(scriptMode==='kanji'?(w.cue||w.kanji):w.hira))||ch.choice;
   const en=w.romaji&&w.meaning?`${w.romaji}, ${w.meaning}`:(w.meaning||'');
   opt.textContent=jp;
   opt.dataset.jp=jp;
   opt.dataset.en=en;
   sel.append(opt);
  });
  sel.value=r.selectedChoice||'';
  sel.addEventListener('change',()=>{if(session||preparing)return;updateChoiceSelect(r.id,sel.value);});
  const selectedWord=r.selectedChoice?words[r.selectedChoice]:null;
  const tipText=selectedWord?`${selectedWord.romaji}, ${selectedWord.meaning}`:'';
  if(selectedWord&&!englishCues&&hintMode==='hover'){
   const tipWrap=node('span','tooltip-wrap');
   const tipBox=node('span','tooltip-tip',tipText);
   tipWrap.append(sel,tipBox);
   slot.append(tipWrap);
  }else if(selectedWord&&!englishCues&&hintMode==='paren'){
   const unit=node('span','display-cue-unit');
   unit.append(sel,node('span','vocab-inline',`(${tipText})`));
   slot.append(unit);
  }else{
   slot.append(sel);
  }
  cue.append(slot);
 }
 const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
 if(r.yn)for(const value of ['yes','no']){const ynLabel=value==='yes'?'Affirmative response':'Negative response';const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},ynLabel);choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.unselected&&r.answer===value));cue.append(choose);}
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=createTranslationControl(key,language=>P00_TRANSLATIONS[viewRef.r.translationKey]?.[language]||'',false);const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);ConversationDisplay.format();enhanceChoiceSelects();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 const cueDesc=node('span','info-panel-desc drill-cue-description');
 cueDesc.append(createLightbulbIcon(),document.createTextNode('Use English cues for all drills.'));
 copy.append(node('span','info-panel-title drill-cue-title','Drill X: Practice with English cues'),cueDesc);
 const toggle=node('button','drill-cue-button',englishCues?'Display Japanese Cues':'Display English Cues');
 toggle.type='button';
 toggle.classList.toggle('is-english',Boolean(englishCues));
 toggle.setAttribute('aria-pressed',String(Boolean(englishCues)));
 toggle.disabled=Boolean(session||preparing);
 toggle.onclick=()=>{
  if(session||preparing)return;
  stopPlayback();
  englishCues=!englishCues;
  render();
  requestAnimationFrame(()=>{
   const example=document.querySelector('#drill1Container .info-panel:not(.drill-cue-panel)');
   if(!example)return;
   const style=getComputedStyle(example),line=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.5;
   window.scrollTo({top:Math.max(0,window.scrollY+example.getBoundingClientRect().top-line),behavior:'smooth'});
  });
 };
 panel.append(copy,toggle);
 container.append(panel);
}
function sync() {
    const recBusy = Boolean(session || preparing);
    const exPlaying = Boolean(activeExButton);
    const drPlaying = Boolean(playButton || relayKey);
    const settingsLocked = recBusy || exPlaying || drPlaying;
    document.querySelectorAll('.compact-settings button,.compact-settings input').forEach(e => e.disabled = settingsLocked);
    const voiceLocked = settingsLocked || !preferredVoice81;
    document.querySelectorAll('#voiceSelect,#voiceDropdownBtn').forEach(e => e.disabled = voiceLocked);
    if (settingsLocked) {
        const voiceMenu = $('voiceDropdownMenu');
        if (voiceMenu && !voiceMenu.hidden) voiceMenu.hidden = true;
        const voiceBtn = $('voiceDropdownBtn');
        if (voiceBtn) voiceBtn.setAttribute('aria-expanded', 'false');
    }
    if (recBusy) closeTranslationMenus();
    document.querySelectorAll('.translation-language-option').forEach(option => {
        option.disabled = recBusy;
    });
    document.querySelectorAll('#drill1Container select,.drill-cue-button,#drill1Container .answer-choice').forEach(e => e.disabled = recBusy);
    document.querySelectorAll('.ex-audio-btn').forEach(b => {
        if (recBusy || drPlaying) {
            b.disabled = true;
        } else if (exPlaying) {
            b.disabled = (b !== activeExButton);
        } else {
            b.disabled = false;
        }
    });
    views.forEach((v, key) => {
        if (v.r.unselected) {
            for (const b of [v.listen, v.rec]) {
                b.disabled = true;
                b.dataset.selectionHelp = v.r.qa === 'response' ? 'Choose Yes/No first.' : v.r.comparison ? 'Choose an adjective that matches the label.' : 'Choose an expression first.';
            }
        } else {
            for (const b of [v.listen, v.rec]) {
                delete b.dataset.selectionHelp;
            }
        }
        const isCurrentRecording = session?.key === key;
        const canStop = isCurrentRecording && session.manual && !session.stopping;
        const nextRecVisual = canStop ? 'stop' : (v.rec.dataset.introTip && !isCurrentRecording ? 'mic-tip' : 'mic');
        if (canStop) {
            v.rec.disabled = false;
            v.rec.classList.add('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '録音を停止');
            if (v.rec.dataset.recVisualState !== nextRecVisual) {
                v.rec.dataset.recVisualState = nextRecVisual;
                v.rec.classList.remove('custom-tip-wrap');
                if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular')); }
            }
        } else {
            v.rec.classList.remove('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '音声を録音する');
            if (v.rec.dataset.recVisualState !== nextRecVisual) {
                v.rec.dataset.recVisualState = nextRecVisual;
                if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('mic', 20)); }
                if (nextRecVisual === 'mic-tip') {
                    v.rec.classList.add('custom-tip-wrap');
                    v.rec.append(node('span', 'custom-tip-box', v.rec.dataset.introTip));
                } else {
                    v.rec.classList.remove('custom-tip-wrap');
                }
            }
            v.rec.disabled = Boolean(recBusy || exPlaying || drPlaying || v.r.unselected);
        }

        const showAutostop = isCurrentRecording && Boolean(session?.recordingStarted && !session.manual && !session.stopping);
        const wasAutostopOpen = v.autostopHost.classList.contains('p82-autostop-open');
        if (showAutostop) {
            if (!wasAutostopOpen) {
                v.autostopHost.classList.add('custom-tip-wrap', 'p82-autostop-open');
                window.DrillTooltips?.position(v.autostopHost, v.autostopTip);
            }
        } else {
            v.autostopHost.classList.remove('custom-tip-wrap', 'p82-autostop-open');
        }

        if (!v.r.unselected) {
            if (recBusy || exPlaying) {
                v.listen.disabled = true;
            } else if (drPlaying) {
                v.listen.disabled = !(relayKey === key || playButton === v.listen);
            } else {
                v.listen.disabled = false;
            }
        }

        const recPlay = v.mainRow?.querySelector('.play-recording-btn');
        if (recPlay) {
            if (recBusy || exPlaying) {
                recPlay.disabled = true;
            } else if (drPlaying) {
                recPlay.disabled = !(relayKey === key || playButton === recPlay);
            } else {
                recPlay.disabled = false;
            }
        }
    });
}
function record(key,r) {
 if(session||preparing||r.unselected)return;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition||!window.MediaRecorder){showResult(key,'Speech recognition or recording is not supported.');return;}
 stopPlayback();preparing=true;sync();const targetResult=views.get(key)?.result;
 if(targetResult){targetResult.classList.remove('not-recorded-yet');targetResult.classList.add('recording-status');targetResult.textContent='Preparing microphone...';}
 const hasValidSttText=text=>{const raw=String(text||'').trim();return Boolean(raw&&normalizeToken(raw).replace(/[\p{S}]/gu,''));};
 DrillAudio.startRecordingSession({
  key,manual,lang:'ja-JP',mediaConstraints:{audio:true,skipSpeechWait:true},isValidStt:hasValidSttText,
  shouldCreateBlob:({hasValidStt})=>hasValidStt,
  restartErrorNotice:'Could not restart recognition.',
  onStart(handle){preparing=false;session=handle;showResult(key);sync();},
  onStopRequested(){sync();},
  onComplete(res){
   const wasPreparing=preparing;preparing=false;session=null;
   const previous=saved.get(key)||{};
   const releaseTemporaryUrl=()=>{
    if(res.url&&res.url!==previous.url){try{URL.revokeObjectURL(res.url);}catch(_){}}
   };
   if(res.stopReason==='aborted'){releaseTemporaryUrl();showResult(key);sync();return;}
   if(wasPreparing||!res.recordingStarted||res.discard){releaseTemporaryUrl();showResult(key,res.notice);sync();return;}
   if(res.hasValidStt){
    const nextUrl=res.url||null;
    if(previous.url&&previous.url!==nextUrl){try{URL.revokeObjectURL(previous.url);}catch(_){}}
    const raw=String(res.raw??'');
    const classification=raw.trim()?classifyAnswer(raw,r):null;
    const judgment=classification?.judgment||null;
    saved.set(key,{url:nextUrl,raw,modelText:r.text,modelHira:r.hira,style:r.style,question:r.question,answerCandidates:[...(r.answerRule?.accepted||[])],judgment,reason:classification?.reason||null,status:judgment});
    showResult(key,res.notice);
    sync();
    if(autoplay&&res.hasAudio){
     const view=views.get(key);
     DrillAudio.playRelay({recordButton:view.rec,result:view.mainRow,speak:done=>speak(r.text,null,()=>{if(relayKey===key)done();},true),url:()=>saved.get(key)?.url,keepButtons:true});
     markRelayPlaying(key);
    }
    return;
   }
   releaseTemporaryUrl();
   showResult(key,res.notice||(res.hasNonEmptyChunks?'No transcription available.':'Recording error.'));
   sync();
  }
 });
}
// Settings and footer
function init() {
 selectedTranslationLanguage();
 installTranslationMenuDismissal();
    const anchor = $('scriptModeControl')
        ?.closest('.control-item');

    if (anchor) {
        const item = document.createElement('div');
        item.className = 'control-item';

        const control = document.createElement('div');
        control.id = 'speechStyleControl';
        control.className = 'segmented-control';
        control.setAttribute('role', 'group');
        control.setAttribute('aria-label', 'Speech style');

        [
            [
                'formal',
                'buildingFilled',
                'filled',
                24,
                'Formal',
                'Polite speech for work or unfamiliar people.'
            ],
            [
                'informal',
                'editLineHorizontal3Filled',
                'filled',
                24,
                'Informal',
                'Plain forms used in writing.'
            ],
            [
                'casual',
                'homeFilled',
                'filled',
                24,
                'Casual',
                'Relaxed speech with family and friends.'
            ]
        ].forEach(([value, iconKind, iconVariant, iconSize, label, tip]) => {
            const frag = document.createDocumentFragment();
            if (window.FluentIcons) {
                frag.append(window.FluentIcons.create(iconKind, iconSize, 'p82-setting-icon', iconVariant));
            }
            frag.append(document.createTextNode(label));
            const b = button(frag, () => {}, tip);
            b.classList.add('segmented-option');
            b.dataset.value = value;
            control.append(b);
        });

        item.append(control);
        anchor.after(item);
    }

    [
        [
            'scriptModeControl',
            () => scriptMode,
            v => scriptMode = v
        ],
        [
            'speechStyleControl',
            () => speechStyle,
            v => speechStyle = v
        ],
        [
            'hintModeControl',
            () => hintMode,
            v => hintMode = v
        ]
    ].forEach(([id, get, set]) => {
        const control = $(id);
        if (!control) return;

        const update = () => {
            control.querySelectorAll('button[data-value]')
                .forEach(b => {
                    const selected = b.dataset.value === get();

                    b.classList.toggle('is-selected', selected);
                    b.setAttribute(
                        'aria-pressed',
                        String(selected)
                    );
                });
        };

        update();

        control.addEventListener('click', e => {
            const b = e.target.closest('button[data-value]');

            if (
                session ||
                preparing ||
                !b ||
                !control.contains(b) ||
                b.dataset.value === get()
            ) return;

            stopPlayback();
            set(b.dataset.value);
            update();
            render();
        });
    });

    [
        [
            'toggleRecordMode',
            'labelAutoRecord',
            on => manual = !on
        ],
        [
            'togglePlaybackMode',
            'labelAutoPlay',
            on => autoplay = on
        ]
    ].forEach(([id, label, change]) => {
        const input = $(id);
        if (!input) return;

        input.checked = true;

        input.addEventListener('change', () => {
            change(input.checked);

            $(label)?.classList.toggle(
                'active-mode',
                input.checked
            );
            $(label)?.classList.toggle(
                'inactive-mode',
                !input.checked
            );
        });
    });

    setupPreferredVoice82();
    setupUnlearnedAccordion();

    render();
}


/* Practice 0.0: Copy my sentences */
const COPY82_HEADERS = sections.map(section => 'Practice 0.0 — ' + section.title + (section.copyFocus ? ' — ' + section.copyFocus : ''));
function getCopy82Date() {
    const now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}
function copyRawWithMissingMarkers(raw, diff) {
    if (!diff || !diff.gaps || !diff.gaps.size) return raw;
    const rawChars = Array.from(String(raw));
    const normalizedLengths = rawChars.map(char => Array.from(char.normalize('NFKC')).length);
    const insertions = new Set();
    for (const gap of diff.gaps) {
        let normalizedIndex = 0;
        let rawIndex = 0;
        while (rawIndex < rawChars.length && normalizedIndex < gap) {
            normalizedIndex += normalizedLengths[rawIndex];
            rawIndex += 1;
        }
        insertions.add(rawIndex);
    }
    let output = '';
    for (let index = 0; index <= rawChars.length; index += 1) {
        if (insertions.has(index)) output += '＿';
        if (index < rawChars.length) output += rawChars[index];
    }
    return output;
}
function entriesFor82(si) {
    const entries = [];
    let rowNum = 0;
    rowsFor(si).forEach(rows => {
        rows.forEach(r => {
            rowNum += 1;
            if (r.unselected) return;
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            const status=entry.judgment||entry.status;
            const mark=status==='accepted'?'✅ ':status==='incomplete'?'👣 ':status==='mismatch'?'🔥 ':'';
            const candidates=Array.isArray(entry.answerCandidates)?entry.answerCandidates:(r.answerRule?.accepted||[]);
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidates, entry.style || r.style))
                : raw;
            const label = r.copyKind || r.kind;
            entries.push(rowNum + '. ' + (label ? label + ': ' : '') + mark + copyRaw);
        });
    });
    return entries;
}
function buildCumulativeCopyText82(targetSi) {
    const dateStr = getCopy82Date();
    const blocks = [];
    for (let i = 0; i <= targetSi; i += 1) {
        const entries = entriesFor82(i);
        if (!entries.length) continue;
        blocks.push(COPY82_HEADERS[i] + ' — ' + dateStr + '\n' + entries.join('\n'));
    }
    return blocks.join('\n\n');
}
function updateCopyButtons82() {
    for (let si = 0; si < sections.length; si += 1) {
        const hasOwn = entriesFor82(si).length > 0;
        const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
        const button = area?.querySelector('.p82-copy-button');
        if (!button) continue;
        button.disabled = Boolean(session || preparing) || !hasOwn;
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    }
}
function mountCopyAreas82() {
    for (let si = 0; si < sections.length; si += 1) {
        const group = document.getElementById('drill' + (si + 1));
        if (!group) continue;
        const cards = group.querySelectorAll(':scope > .drill-row');
        const lastCard = [...cards].at(-1);
        if (!lastCard) continue;
        let area = group.querySelector(':scope > .p82-copy-area[data-drill-index="' + si + '"]');
        if (!area) {
            area = document.createElement('div');
            area.className = 'p82-copy-area';
            area.style.display = 'flex';
            area.style.flexDirection = 'column';
            area.style.alignItems = 'flex-end';
            area.style.textAlign = 'right';
            area.dataset.drillIndex = String(si);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'example-button p82-copy-button';
            button.dataset.keepPlayback = 'true';
            if (window.FluentIcons) {
                button.append(window.FluentIcons.create('clipboard', 20, 'p82-copy-icon'));
            }
            button.append(node('span', '', 'Copy my sentences'));
            const help = document.createElement('span');
            help.className = 'p82-copy-help';
            help.textContent = 'Copy your drill results to review or share.';
            let timer = null;
            button.addEventListener('click', async () => {
                if (session || preparing) return;
                const text = buildCumulativeCopyText82(si);
                if (!text) return;
                const labelSpan = button.querySelector('span');
                try {
                    await navigator.clipboard.writeText(text);
                    if (labelSpan) labelSpan.textContent = 'Copied';
                    clearTimeout(timer);
                    timer = setTimeout(() => {
                        if (labelSpan) labelSpan.textContent = 'Copy my sentences';
                    }, 2000);
                } catch (error) {
                    // Do not change label on failure
                }
            });
            area.append(button, help);
        }
        group.querySelectorAll(':scope > .p82-copy-area[data-drill-index="' + si + '"]').forEach(other => {
            if (other !== area) other.remove();
        });
        if (lastCard.nextElementSibling !== area) lastCard.after(area);
    }
    updateCopyButtons82();
}
const copy82BaseRender = render;
render = function(...args) {
    const result = copy82BaseRender.apply(this, args);
    mountCopyAreas82();
    return result;
};
const copy82BaseSync = sync;
sync = function(...args) {
    const result = copy82BaseSync.apply(this, args);
    updateCopyButtons82();
    return result;
};
const copy82BaseShowResult = showResult;
showResult = function(...args) {
    const result = copy82BaseShowResult.apply(this, args);
    updateCopyButtons82();
    return result;
};
window.practice00State = { saved, choices, rowsFor, keyFor, entriesFor82, buildCumulativeCopyText82, matchesAnswer, evaluateAnswer, classifyAnswer, updateYnChoice, copyRawWithMissingMarkers, findDiff, showResult, sync, render, record, styledModelText, styleAnswerCandidates, getStyle:()=>speechStyle };

function initSttGuide00() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose',
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide00);
else initSttGuide00();


if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
DrillAudio.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;const s=session||DrillAudio.getActiveRecordingSession?.();session=null;if(s)s.abort();}});
})();
