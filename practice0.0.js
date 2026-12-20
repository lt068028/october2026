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
 'p00-ex3-1':{en:'Here is a fun town.',de:'Hier ist eine lustige Stadt.',it:'Questa è una città divertente.',fr:'Voici une ville amusante.',es:'Aquí hay una ciudad divertida.'},
 'p00-ex3-2':{en:'Here is a beautiful town.',de:'Hier ist eine schöne Stadt.',it:'Questa è una bella città.',fr:'Voici une belle ville.',es:'Aquí hay una ciudad bonita.'},
 'p00-dr3-1':{en:'This is an interesting book.',de:'Das ist ein interessantes Buch.',it:'Questo è un libro interessante.',fr:'C’est un livre intéressant.',es:'Este es un libro interesante.'},
 'p00-dr3-2':{en:'Here is a nice town.',de:'Hier ist eine schöne Stadt.',it:'Questa è una bella città.',fr:'Voici une jolie ville.',es:'Aquí hay una ciudad agradable.'},
 'p00-ex4-1-q':{en:'Is this town beautiful?',de:'Ist diese Stadt schön?',it:'Questa città è bella?',fr:'Cette ville est-elle belle ?',es:'¿Es bonita esta ciudad?'},
 'p00-ex4-1-y':{en:'Yes, it is beautiful.',de:'Ja, sie ist schön.',it:'Sì, è bella.',fr:'Oui, elle est belle.',es:'Sí, es bonita.'},
 'p00-ex4-1-n':{en:'No, it is not beautiful.',de:'Nein, sie ist nicht schön.',it:'No, non è bella.',fr:'Non, elle n’est pas belle.',es:'No, no es bonita.'},
 'p00-dr4-1-q':{en:'Is that room quiet?',de:'Ist jenes Zimmer ruhig?',it:'Quella stanza è tranquilla?',fr:'Cette pièce est-elle calme ?',es:'¿Es tranquila esa habitación?'},
 'p00-dr4-1-y':{en:'Yes, it is quiet.',de:'Ja, es ist ruhig.',it:'Sì, è tranquilla.',fr:'Oui, elle est calme.',es:'Sí, es tranquila.'},
 'p00-dr4-1-n':{en:'No, it is not quiet.',de:'Nein, es ist nicht ruhig.',it:'No, non è tranquilla.',fr:'Non, elle n’est pas calme.',es:'No, no es tranquila.'},
 'p00-dr4-2-q':{en:'Is that movie interesting?',de:'Ist der Film interessant?',it:'Quel film è interessante?',fr:'Ce film est-il intéressant ?',es:'¿Es interesante esa película?'},
 'p00-dr4-2-y':{en:'Yes, it is interesting.',de:'Ja, er ist interessant.',it:'Sì, è interessante.',fr:'Oui, il est intéressant.',es:'Sí, es interesante.'},
 'p00-dr4-2-n':{en:'No, it is not interesting.',de:'Nein, er ist nicht interessant.',it:'No, non è interessante.',fr:'Non, il n’est pas intéressant.',es:'No, no es interesante.'},
 'p00-ex5-1-q':{en:'Is the bus cheap? Is it expensive?',de:'Ist der Bus billig? Ist er teuer?',it:'L’autobus è economico? È caro?',fr:'Le bus est-il bon marché ? Est-il cher ?',es:'¿Es barato el autobús? ¿Es caro?'},
 'p00-ex5-1-y':{en:'It is cheap. It is not expensive.',de:'Er ist billig. Er ist nicht teuer.',it:'È economico. Non è caro.',fr:'Il est bon marché. Il n’est pas cher.',es:'Es barato. No es caro.'},
 'p00-ex5-1-n':{en:'It is not cheap. It is expensive.',de:'Er ist nicht billig. Er ist teuer.',it:'Non è economico. È caro.',fr:'Il n’est pas bon marché. Il est cher.',es:'No es barato. Es caro.'},
 'p00-dr5-1-q':{en:'Is today’s test easy? Is it difficult?',de:'Ist der heutige Test einfach? Ist er schwer?',it:'Il test di oggi è facile? È difficile?',fr:'Le test d’aujourd’hui est-il facile ? Est-il difficile ?',es:'¿Es fácil el examen de hoy? ¿Es difícil?'},
 'p00-dr5-1-y':{en:'It is easy. It is not difficult.',de:'Er ist einfach. Er ist nicht schwer.',it:'È facile. Non è difficile.',fr:'Il est facile. Il n’est pas difficile.',es:'Es fácil. No es difícil.'},
 'p00-dr5-1-n':{en:'It is not easy. It is difficult.',de:'Er ist nicht einfach. Er ist schwer.',it:'Non è facile. È difficile.',fr:'Il n’est pas facile. Il est difficile.',es:'No es fácil. Es difícil.'},
 'p00-dr5-2-q':{en:'Are you free tomorrow? Are you busy?',de:'Hast du morgen frei? Bist du beschäftigt?',it:'Sei libero domani? Sei impegnato?',fr:'Es-tu libre demain ? Es-tu occupé ?',es:'¿Estás libre mañana? ¿Estás ocupado?'},
 'p00-dr5-2-y':{en:'I am free. I am not busy.',de:'Ich habe frei. Ich bin nicht beschäftigt.',it:'Sono libero. Non sono impegnato.',fr:'Je suis libre. Je ne suis pas occupé.',es:'Estoy libre. No estoy ocupado.'},
 'p00-dr5-2-n':{en:'I am not free. I am busy.',de:'Ich habe nicht frei. Ich bin beschäftigt.',it:'Non sono libero. Sono impegnato.',fr:'Je ne suis pas libre. Je suis occupé.',es:'No estoy libre. Estoy ocupado.'},
 'p00-ex6-1':{en:'I really like coffee.',de:'Ich mag Kaffee wirklich sehr.',it:'Mi piace davvero tanto il caffè.',fr:'J’aime vraiment beaucoup le café.',es:'Me gusta muchísimo el café.'},
 'p00-ex6-2':{en:'I don’t like green tea very much.',de:'Ich mag grünen Tee nicht besonders.',it:'Non mi piace molto il tè verde.',fr:'Je n’aime pas beaucoup le thé vert.',es:'No me gusta mucho el té verde.'},
 'p00-dr6-1-coffee':{en:'I really like coffee.',de:'Ich mag Kaffee wirklich sehr.',it:'Mi piace davvero tanto il caffè.',fr:'J’aime vraiment beaucoup le café.',es:'Me gusta muchísimo el café.'},
 'p00-dr6-1-tea':{en:'I really like green tea.',de:'Ich mag grünen Tee wirklich sehr.',it:'Mi piace davvero tanto il tè verde.',fr:'J’aime vraiment beaucoup le thé vert.',es:'Me gusta muchísimo el té verde.'},
 'p00-dr6-1-water':{en:'I really like water.',de:'Ich mag Wasser wirklich sehr.',it:'Mi piace davvero tanto l’acqua.',fr:'J’aime vraiment beaucoup l’eau.',es:'Me gusta muchísimo el agua.'},
 'p00-dr6-2-coffee':{en:'I don’t like coffee at all.',de:'Ich mag Kaffee überhaupt nicht.',it:'Non mi piace per niente il caffè.',fr:'Je n’aime pas du tout le café.',es:'No me gusta nada el café.'},
 'p00-dr6-2-tea':{en:'I don’t like green tea at all.',de:'Ich mag grünen Tee überhaupt nicht.',it:'Non mi piace per niente il tè verde.',fr:'Je n’aime pas du tout le thé vert.',es:'No me gusta nada el té verde.'},
 'p00-dr6-2-water':{en:'I don’t like water at all.',de:'Ich mag Wasser überhaupt nicht.',it:'Non mi piace per niente l’acqua.',fr:'Je n’aime pas du tout l’eau.',es:'No me gusta nada el agua.'}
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
W('koko','ここ','ここ','koko','here');
W('tanoshii','たのしい','たのしい','tanoshii','fun');
W('kirei','きれい','きれい','kirei','beautiful');
W('machi','まち','まち','machi','town');
W('kore','これ','これ','kore','this');
W('omoshiroi','おもしろい','おもしろい','omoshiroi','interesting');
W('hon','本','ほん','hon','book');
W('suteki','すてき','すてき','suteki','nice');
W('konoMachi','このまち','このまち','kono machi','this town');
W('sonoHeya','そのへや','そのへや','sono heya','that room');
W('shizuka','しずか','しずか','shizuka','quiet');
W('anoEiga','あのえいが','あのえいが','ano eiga','that movie');
W('basu','バス','バス','basu','bus');
W('yasui','やすい','やすい','yasui','cheap');
W('takai','たかい','たかい','takai','expensive');
W('kyouNoTesuto','きょうのテスト','きょうのテスト','kyō no tesuto','today’s test');
W('kantan','かんたん','かんたん','kantan','easy');
W('muzukashii','むずかしい','むずかしい','muzukashii','difficult');
W('ashita','あした','あした','ashita','tomorrow');
W('hima','ひま','ひま','hima','free');
W('isogashii','いそがしい','いそがしい','isogashii','busy');
W('koohii','コーヒー','コーヒー','kōhī','coffee');
W('ocha','おちゃ','おちゃ','ocha','green tea');
W('mizu','みず','みず','mizu','water');
W('sugoku','すごく','すごく','sugoku','really');
W('amari','あまり','あまり','amari','not very');
W('zenzen','ぜんぜん','ぜんぜん','zenzen','not at all');
W('suki','すき','すき','suki','like');
STTDisplay.register('飲みました','のみました');
STTDisplay.register('飲んでいません','のんでいません');
STTDisplay.register('飲んだ','のんだ');
STTDisplay.register('飲んでいない','のんでいない');
STTDisplay.register('飲んでない','のんでない');
STTDisplay.register('住んでいます','すんでいます');
STTDisplay.register('住んでいる','すんでいる');
STTDisplay.register('住んでる','すんでる');
const dictionary=[['これ','これ'],['する','する'],['はじめる','はじめる'],['飲','の'],['住','す'],['2020年','2020ねん']];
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
  id:'drill3',title:'Drill 3: Adjectives + Nouns (Grammar Tooltips & Highlights)',
  instruction:'練習5.1準拠の文法Tooltip・下線・強調色のテスト項目です。',
  examples:[
   {id:'p00-ex3-1',kind:'Ex',cueIds:['koko','tanoshii','machi'],model:'ここは、たのしいまちです。',translationKey:'p00-ex3-1',
    exampleHtml:'ここは、<span class="grammar-highlight">たのし</span><span class="tooltip-wrap optional-particle" tabindex="0">い<span class="tooltip-tip" role="tooltip">A final hiragana い can be a clue that a word may be an い-adjective.</span></span>まちです。'},
   {id:'p00-ex3-2',kind:'Ex',cueIds:['koko','kirei','machi'],model:'ここは、きれいなまちです。',translationKey:'p00-ex3-2',
    exampleHtml:'ここは、<span class="tooltip-wrap optional-particle" tabindex="0"><span class="grammar-highlight">きれい</span><span class="tooltip-tip" role="tooltip">きれい is a な-adjective even though it ends in い.</span></span><span class="p51-na-gap"></span><span class="tooltip-wrap optional-particle" tabindex="0">な<span class="tooltip-tip" role="tooltip">A な-adjective uses な to connect to the noun it describes.</span></span>まちです。'}
  ],
  items:[
   [
    {id:'p00-dr3-1',kind:'S',cueIds:['kore','omoshiroi','hon'],model:'これは、おもしろい本です。',translationKey:'p00-dr3-1',answerRule:{type:'exact',accepted:['これは、おもしろい本です。','これは、おもしろいほんです。']}}
   ],
   [
    {id:'p00-dr3-2',kind:'S',cueIds:['koko','suteki','machi'],model:'ここは、すてきなまちです。',translationKey:'p00-dr3-2',answerRule:{type:'exact',accepted:['ここは、すてきなまちです。']}}
   ]
  ]
 },
 {
  id:'drill4',title:'Drill 4: Y/N Selection & Negative Highlights',
  instruction:'Y/N選択、未選択時ロック、結果保持、否定強調のテスト項目です。',
  examples:[
   {id:'p00-ex4-1-q',kind:'Q',cueIds:['konoMachi','kirei'],model:'このまちは、きれいですか。',question:true,translationKey:'p00-ex4-1-q'},
   {id:'p00-ex4-1-y',kind:'Y',cueIds:['kirei'],model:'はい、きれいです。',translationKey:'p00-ex4-1-y'},
   {id:'p00-ex4-1-n',kind:'N',cueIds:['kirei'],model:'いいえ、きれいじゃないです。',translationKey:'p00-ex4-1-n',
    exampleHtml:'いいえ、<span class="grammar-highlight">きれい</span><span class="degree-negative"><span class="p51-na-highlight">じゃ</span>ない</span>です。'}
  ],
  items:[
   [
    {id:'p00-dr4-1-q',kind:'Q',cueIds:['sonoHeya','shizuka'],model:'そのへやは、しずかですか。',question:true,translationKey:'p00-dr4-1-q',answerRule:{type:'exact',accepted:['そのへやは、しずかですか。']}},
    {id:'p00-dr4-1-a',kind:'A',cueIds:['shizuka'],choiceGroup:true,choices:[
     {choice:'Y',cueIds:['shizuka'],model:'はい、しずかです。',translationKey:'p00-dr4-1-y',answerRule:{type:'exact',accepted:['はい、しずかです。']}},
     {choice:'N',cueIds:['shizuka'],model:'いいえ、しずかじゃないです。',translationKey:'p00-dr4-1-n',answerRule:{type:'exact',accepted:['いいえ、しずかじゃないです。','いいえ、しずかではありません。']}}
    ]}
   ],
   [
    {id:'p00-dr4-2-q',kind:'Q',cueIds:['anoEiga','omoshiroi'],model:'あのえいがは、おもしろいですか。',question:true,translationKey:'p00-dr4-2-q',answerRule:{type:'exact',accepted:['あのえいがは、おもしろいですか。']}},
    {id:'p00-dr4-2-a',kind:'A',cueIds:['omoshiroi'],choiceGroup:true,choices:[
     {choice:'Y',cueIds:['omoshiroi'],model:'はい、おもしろいです。',translationKey:'p00-dr4-2-y',answerRule:{type:'exact',accepted:['はい、おもしろいです。']}},
     {choice:'N',cueIds:['omoshiroi'],model:'いいえ、おもしろくないです。',translationKey:'p00-dr4-2-n',answerRule:{type:'exact',accepted:['いいえ、おもしろくないです。']}}
    ]}
   ]
  ]
 },
 {
  id:'drill5',title:'Drill 5: Multi-Sentence & Y/N Choice',
  instruction:'複数文の表示・録音単位とY/N選択のテスト項目です。',
  examples:[
   {id:'p00-ex5-1-q',kind:'Q',cueIds:['basu','yasui','takai'],model:'バスは、やすいですか。たかいですか。',question:true,translationKey:'p00-ex5-1-q'},
   {id:'p00-ex5-1-y',kind:'Y',cueIds:['yasui','takai'],model:'やすいです。たかくないです。',translationKey:'p00-ex5-1-y'},
   {id:'p00-ex5-1-n',kind:'N',cueIds:['yasui','takai'],model:'やすくないです。たかいです。',translationKey:'p00-ex5-1-n'}
  ],
  items:[
   [
    {id:'p00-dr5-1-q',kind:'Q',cueIds:['kyouNoTesuto','kantan','muzukashii'],model:'きょうのテストは、かんたんですか。むずかしいですか。',question:true,translationKey:'p00-dr5-1-q',answerRule:{type:'exact',accepted:['きょうのテストは、かんたんですか。むずかしいですか。']}},
    {id:'p00-dr5-1-a',kind:'A',cueIds:['kantan','muzukashii'],choiceGroup:true,choices:[
     {choice:'Y',cueIds:['kantan','muzukashii'],model:'かんたんです。むずかしくないです。',translationKey:'p00-dr5-1-y',answerRule:{type:'exact',accepted:['かんたんです。むずかしくないです。']}},
     {choice:'N',cueIds:['kantan','muzukashii'],model:'かんたんじゃないです。むずかしいです。',translationKey:'p00-dr5-1-n',answerRule:{type:'exact',accepted:['かんたんじゃないです。むずかしいです。','かんたんではありません。むずかしいです。']}}
    ]}
   ],
   [
    {id:'p00-dr5-2-q',kind:'Q',cueIds:['ashita','hima','isogashii'],model:'あしたは、ひまですか。いそがしいですか。',question:true,translationKey:'p00-dr5-2-q',answerRule:{type:'exact',accepted:['あしたは、ひまですか。いそがしいですか。']}},
    {id:'p00-dr5-2-a',kind:'A',cueIds:['hima','isogashii'],choiceGroup:true,choices:[
     {choice:'Y',cueIds:['hima','isogashii'],model:'ひまです。いそがしくないです。',translationKey:'p00-dr5-2-y',answerRule:{type:'exact',accepted:['ひまです。いそがしくないです。']}},
     {choice:'N',cueIds:['hima','isogashii'],model:'ひまじゃないです。いそがしいです。',translationKey:'p00-dr5-2-n',answerRule:{type:'exact',accepted:['ひまじゃないです。いそがしいです。','ひまではありません。いそがしいです。']}}
    ]}
   ]
  ]
 },
 {
  id:'drill6',title:'Drill 6: Select Picker & Degree Expressions',
  instruction:'Select候補表示・Tooltip・選択状態保持のテスト項目です。',
  examples:[
   {id:'p00-ex6-1',kind:'Ex',cueIds:['koohii','sugoku','suki'],model:'コーヒーが、すごく、すきです。',translationKey:'p00-ex6-1'},
   {id:'p00-ex6-2',kind:'Ex',cueIds:['ocha','amari','suki'],model:'おちゃは、あまり、すきじゃないです。',translationKey:'p00-ex6-2'}
  ],
  items:[
   [
    {id:'p00-dr6-1',kind:'S',selectDrink:true,cueIds:['sugoku','suki'],model:'コーヒーが、すごく、すきです。',translationKey:'p00-dr6-1-coffee',
     choices:[
      {choice:'koohii',cueIds:['koohii','sugoku','suki'],model:'コーヒーが、すごく、すきです。',translationKey:'p00-dr6-1-coffee',answerRule:{type:'exact',accepted:['コーヒーが、すごく、すきです。','コーヒーが、すごく、好きです。']}},
      {choice:'ocha',cueIds:['ocha','sugoku','suki'],model:'おちゃが、すごく、すきです。',translationKey:'p00-dr6-1-tea',answerRule:{type:'exact',accepted:['おちゃが、すごく、すきです。','お茶が、すごく、好きです。']}},
      {choice:'mizu',cueIds:['mizu','sugoku','suki'],model:'みずが、すごく、すきです。',translationKey:'p00-dr6-1-water',answerRule:{type:'exact',accepted:['みずが、すごく、すきです。','水が、すごく、好きです。']}}
     ]}
   ],
   [
    {id:'p00-dr6-2',kind:'S',selectDrink:true,cueIds:['zenzen','suki'],model:'コーヒーは、ぜんぜん、すきじゃないです。',translationKey:'p00-dr6-2-coffee',
     choices:[
      {choice:'koohii',cueIds:['koohii','zenzen','suki'],model:'コーヒーは、ぜんぜん、すきじゃないです。',translationKey:'p00-dr6-2-coffee',answerRule:{type:'exact',accepted:['コーヒーは、ぜんぜん、すきじゃないです。','コーヒーは、ぜんぜん、好きじゃないです。']}},
      {choice:'ocha',cueIds:['ocha','zenzen','suki'],model:'おちゃは、ぜんぜん、すきじゃないです。',translationKey:'p00-dr6-2-tea',answerRule:{type:'exact',accepted:['おちゃは、ぜんぜん、すきじゃないです。','お茶は、ぜんぜん、好きじゃないです。']}},
      {choice:'mizu',cueIds:['mizu','zenzen','suki'],model:'みずは、ぜんぜん、すきじゃないです。',translationKey:'p00-dr6-2-water',answerRule:{type:'exact',accepted:['みずは、ぜんぜん、すきじゃないです。','水は、ぜんぜん、好きじゃないです。']}}
     ]}
   ]
  ]
 }
];
const P00_PLAIN_ENDINGS=[
 ['飲んでいません','飲んでいない'],['住んでいます','住んでいる'],
 ['飲みました','飲んだ'],['はじめます','はじめる'],['します','する'],
 ['おもしろいです','おもしろい'],['おもしろくないです','おもしろくない'],
 ['やすいです','やすい'],['やすくないです','やすくない'],
 ['たかいです','たかい'],['たかくないです','たかくない'],
 ['むずかしいです','むずかしい'],['むずかしくないです','むずかしくない'],
 ['いそがしいです','いそがしい'],['いそがしくないです','いそがしくない'],
 ['です','だ']
];
function styledModelText(spec,style=speechStyle){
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
function keyFor(r){return r.id+':'+(r.selectDrink?(r.unselected?'unselected':r.selectedChoice):(r.yn?(r.unselected?'unselected':r.answer):'fixed'));}
function word(id,shown,markup){const w=words[id],text=markup??escape(shown??w[scriptMode==='kanji'?'cue':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
function cues(r,isDrill=false){
 let ids=[...(r.cueIds||[])];
 const isInfNeg=speechStyle==='informal'&&r.responsePolarity==='no'&&ids[0]==='iie';
 if(isInfNeg)ids=ids.slice(1);
 const negIdx=isInfNeg?ids.length-1:-1;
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
  modelText.innerHTML=(spec.exampleHtml&&speechStyle==='formal')?spec.exampleHtml:modelHTML(r,{withWordTooltips:false});
  const translation=createTranslationControl(r.id,language=>P00_TRANSLATIONS[r.translationKey]?.[language]||'',true);
  model.append(modelText,translation);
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
function updateDrinkChoice(rowId,value){
 const entry=Array.from(views.entries()).find(([,v])=>v.r.id===rowId);
 if(!entry)return;
 const [oldKey,v]=entry;
 const spec=sections.flatMap(s=>s.cards.flat()).find(item=>item.id===rowId);
 if(!spec)return;
 const ch=(spec.choices||[]).find(c=>c.choice===value);
 choices.set(rowId,value);
 const nextRow=makeRow(rowId,{...spec,...(ch||{}),cueIds:spec.cueIds,selectedChoice:value,unselected:!ch},{selectDrink:true,choices:spec.choices});
 const newKey=keyFor(nextRow);
 v.r=nextRow;
 v.translationControl?.setEligibilityKey(newKey);
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 showResult(newKey);
 sync();
}
function render(){
 translationControls.clear();
 createTranslationControl.sequence=0;
 updateUnlearnedLexicon();
 const root=$('drill1Container');views.clear();
 const frag=document.createDocumentFragment();
 sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);addExample(group,si);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon(),document.createTextNode(scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));panel.append(heading,desc);group.append(panel);
 rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell');if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.mode==='contrast')cue.append(createQuestionMarker());const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
 if(r.yn)for(const value of ['yes','no']){const ynLabel=value==='yes'?'Affirmative response':'Negative response';const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},ynLabel);choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.unselected&&r.answer===value));cue.append(choose);}
 if(r.selectDrink){
  if(r.unselected===undefined)r.unselected=!r.selectedChoice;
  const sel=document.createElement('select');
  sel.className='p00-drink-select p81-base-select';
  sel.setAttribute('aria-label','Select a drink');
  const defOpt=document.createElement('option');defOpt.value='';defOpt.textContent='Select';
  sel.append(defOpt);
  (r.choices||[]).forEach(ch=>{
   const opt=document.createElement('option');
   opt.value=ch.choice;
   const w=words[ch.choice]||{};
   opt.textContent=(scriptMode==='kanji'?(w.cue||w.kanji):w.hira)||ch.choice;
   if(w.meaning)opt.dataset.meaning=w.meaning;
   sel.append(opt);
  });
  sel.value=r.selectedChoice||'';
  sel.addEventListener('change',()=>{if(session||preparing)return;stopPlayback(false,true);updateDrinkChoice(r.id,sel.value);});
  cue.insertBefore(sel,content);
 }
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=createTranslationControl(key,language=>P00_TRANSLATIONS[viewRef.r.translationKey]?.[language]||'',false);const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);ConversationDisplay.format();renderEnglishCuePanel();sync();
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
            entries.push(rowNum + '. ' + (r.kind ? r.kind + ': ' : '') + mark + copyRaw);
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
