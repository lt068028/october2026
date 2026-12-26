// Practice 8.2: page-local models and recording; shared lifecycle via DrillAudio.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let scriptMode='kanji',hintMode='hover',speechStyle='formal';
let englishCues=false;
const translationManager = window.DrillTranslation
    ? window.DrillTranslation.createManager({
        preset: 'japanese',
        idPrefix: 'p82-translation-tip',
        canToggleMenu: () => !(session || preparing)
    })
    : null;
const P82_TRANSLATIONS = {
    'ex1-0': { en: 'I drink something.', de: 'Ich trinke etwas.', it: 'Bevo qualcosa.', fr: 'Je bois quelque chose.', es: 'Bebo algo.' },
    'ex1-1': { en: 'I drink nothing.', de: 'Ich trinke nichts.', it: 'Non bevo niente.', fr: 'Je ne bois rien.', es: 'No bebo nada.' },
    'ex1-2': { en: 'I drink anything.', de: 'Ich trinke alles.', it: 'Bevo qualsiasi cosa.', fr: 'Je bois n’importe quoi.', es: 'Bebo cualquier cosa.' },
    'something-0': { en: 'I talk about something in class.', de: 'Ich spreche im Unterricht über etwas.', it: 'Parlo di qualcosa a lezione.', fr: 'Je parle de quelque chose en cours.', es: 'Hablo de algo en clase.' },
    'something-1': { en: 'I learn something at school.', de: 'Ich lerne etwas in der Schule.', it: 'Imparo qualcosa a scuola.', fr: 'J’apprends quelque chose à l’école.', es: 'Aprendo algo en la escuela.' },
    'something-2': { en: 'I teach something at college.', de: 'Ich unterrichte etwas an der Universität.', it: 'Insegno qualcosa all’università.', fr: 'J’enseigne quelque chose à l’université.', es: 'Enseño algo en la universidad.' },
    'something-3': { en: 'I ask the teacher something.', de: 'Ich frage den Lehrer etwas.', it: 'Chiedo qualcosa all’insegnante.', fr: 'Je demande quelque chose au professeur.', es: 'Le pregunto algo al profesor.' },
    'ex2-something': { en: 'Do you watch anything?', de: 'Schaust du etwas?', it: 'Guardi qualcosa?', fr: 'Regardes-tu quelque chose ?', es: '¿Ves algo?' },
    'ex2-what': { en: 'What do you watch?', de: 'Was schaust du?', it: 'Cosa guardi?', fr: 'Que regardes-tu ?', es: '¿Qué ves?' },
    'contrast-0-something': { en: 'Do you read anything?', de: 'Liest du etwas?', it: 'Leggi qualcosa?', fr: 'Lis-tu quelque chose ?', es: '¿Lees algo?' },
    'contrast-0-what': { en: 'What do you read?', de: 'Was liest du?', it: 'Cosa leggi?', fr: 'Que lis-tu ?', es: '¿Qué lees?' },
    'contrast-1-something': { en: 'Do you write anything?', de: 'Schreibst du etwas?', it: 'Scrivi qualcosa?', fr: 'Écris-tu quelque chose ?', es: '¿Escribes algo?' },
    'contrast-1-what': { en: 'What do you write?', de: 'Was schreibst du?', it: 'Cosa scrivi?', fr: 'Qu’écris-tu ?', es: '¿Qué escribes?' },
    'contrast-2-something': { en: 'Do you take photos of anything?', de: 'Fotografierst du etwas?', it: 'Fotografi qualcosa?', fr: 'Prends-tu quelque chose en photo ?', es: '¿Fotografías algo?' },
    'contrast-2-what': { en: 'What do you take photos of?', de: 'Was fotografierst du?', it: 'Cosa fotografi?', fr: 'Que prends-tu en photo ?', es: '¿Qué fotografías?' },
    'contrast-3-something': { en: 'Do you cut anything?', de: 'Schneidest du etwas?', it: 'Tagli qualcosa?', fr: 'Coupes-tu quelque chose ?', es: '¿Cortas algo?' },
    'contrast-3-what': { en: 'What do you cut?', de: 'Was schneidest du?', it: 'Cosa tagli?', fr: 'Que coupes-tu ?', es: '¿Qué cortas?' },
    'ex3-q': { en: 'Will you buy anything as a souvenir?', de: 'Kaufst du etwas als Souvenir?', it: 'Compri qualcosa come souvenir?', fr: 'Achètes-tu quelque chose comme souvenir ?', es: '¿Compras algo de recuerdo?' },
    'ex3-yes': { en: 'Yes, I will buy something.', de: 'Ja, ich kaufe etwas.', it: 'Sì, compro qualcosa.', fr: 'Oui, j’achète quelque chose.', es: 'Sí, compro algo.' },
    'ex3-no': { en: 'No, I won’t buy anything.', de: 'Nein, ich kaufe nichts.', it: 'No, non compro niente.', fr: 'Non, je n’achète rien.', es: 'No, no compro nada.' },
    'yn-0-q': { en: 'Will you do anything on your birthday?', de: 'Machst du etwas an deinem Geburtstag?', it: 'Fai qualcosa per il tuo compleanno?', fr: 'Fais-tu quelque chose pour ton anniversaire ?', es: '¿Haces algo en tu cumpleaños?' },
    'yn-0-a:yes': { en: 'Yes, I will do something.', de: 'Ja, ich mache etwas.', it: 'Sì, faccio qualcosa.', fr: 'Oui, je fais quelque chose.', es: 'Sí, hago algo.' },
    'yn-0-a:no': { en: 'No, I won’t do anything.', de: 'Nein, ich mache nichts.', it: 'No, non faccio niente.', fr: 'Non, je ne fais rien.', es: 'No, no hago nada.' },
    'yn-1-q': { en: 'Will you take anything to the party?', de: 'Bringst du etwas zur Party mit?', it: 'Porti qualcosa alla festa?', fr: 'Apportes-tu quelque chose à la fête ?', es: '¿Llevas algo a la fiesta?' },
    'yn-1-a:yes': { en: 'Yes, I will take something.', de: 'Ja, ich bringe etwas mit.', it: 'Sì, porto qualcosa.', fr: 'Oui, j’apporte quelque chose.', es: 'Sí, llevo algo.' },
    'yn-1-a:no': { en: 'No, I won’t take anything.', de: 'Nein, ich bringe nichts mit.', it: 'No, non porto niente.', fr: 'Non, je n’apporte rien.', es: 'No, no llevo nada.' },
    'yn-2-q': { en: 'Do you eat anything for a snack?', de: 'Isst du etwas als Snack?', it: 'Mangi qualcosa per merenda?', fr: 'Manges-tu quelque chose pour le goûter ?', es: '¿Comes algo de merienda?' },
    'yn-2-a:yes': { en: 'Yes, I eat something.', de: 'Ja, ich esse etwas.', it: 'Sì, mangio qualcosa.', fr: 'Oui, je mange quelque chose.', es: 'Sí, como algo.' },
    'yn-2-a:no': { en: 'No, I don’t eat anything.', de: 'Nein, ich esse nichts.', it: 'No, non mangio niente.', fr: 'Non, je ne mange rien.', es: 'No, no como nada.' },
    'yn-3-q': { en: 'Will you borrow anything from a friend?', de: 'Leihst du dir etwas von einem Freund?', it: 'Prendi in prestito qualcosa da un amico?', fr: 'Empruntes-tu quelque chose à un ami ?', es: '¿Pides algo prestado a un amigo?' },
    'yn-3-a:yes': { en: 'Yes, I will borrow something.', de: 'Ja, ich leihe mir etwas.', it: 'Sì, prendo qualcosa in prestito.', fr: 'Oui, j’emprunte quelque chose.', es: 'Sí, pido algo prestado.' },
    'yn-3-a:no': { en: 'No, I won’t borrow anything.', de: 'Nein, ich leihe mir nichts.', it: 'No, non prendo niente in prestito.', fr: 'Non, je n’emprunte rien.', es: 'No, no pido nada prestado.' },
    'yn-4-q': { en: 'Do you attach anything to your smartphone?', de: 'Befestigst du etwas an deinem Smartphone?', it: 'Attacchi qualcosa allo smartphone?', fr: 'Attaches-tu quelque chose à ton smartphone ?', es: '¿Le pones algo a tu smartphone?' },
    'yn-4-a:yes': { en: 'Yes, I attach something.', de: 'Ja, ich befestige etwas.', it: 'Sì, attacco qualcosa.', fr: 'Oui, j’attache quelque chose.', es: 'Sí, le pongo algo.' },
    'yn-4-a:no': { en: 'No, I don’t attach anything.', de: 'Nein, ich befestige nichts.', it: 'No, non attacco niente.', fr: 'Non, je n’attache rien.', es: 'No, no le pongo nada.' },
    'ex4-q': { en: 'What kind of shoes do you wear?', de: 'Was für Schuhe trägst du?', it: 'Che tipo di scarpe indossi?', fr: 'Quel genre de chaussures portes-tu ?', es: '¿Qué tipo de zapatos llevas?' },
    'ex4-a': { en: 'I wear anything.', de: 'Ich trage alles.', it: 'Indosso qualsiasi cosa.', fr: 'Je porte n’importe quoi.', es: 'Llevo cualquier cosa.' },
    'any-0-q': { en: 'What kind of food do you make?', de: 'Was für Gerichte kochst du?', it: 'Che tipo di piatti prepari?', fr: 'Quel genre de plats cuisines-tu ?', es: '¿Qué tipo de comida preparas?' },
    'any-0-a': { en: 'I make anything.', de: 'Ich koche alles.', it: 'Preparo qualsiasi cosa.', fr: 'Je cuisine n’importe quoi.', es: 'Preparo cualquier cosa.' },
    'any-1-q': { en: 'What kind of songs do you sing?', de: 'Was für Lieder singst du?', it: 'Che tipo di canzoni canti?', fr: 'Quel genre de chansons chantes-tu ?', es: '¿Qué tipo de canciones cantas?' },
    'any-1-a': { en: 'I sing anything.', de: 'Ich singe alles.', it: 'Canto qualsiasi cosa.', fr: 'Je chante n’importe quoi.', es: 'Canto cualquier cosa.' },
    'any-2-q': { en: 'What kind of hats do you wear?', de: 'Was für Hüte trägst du?', it: 'Che tipo di cappelli porti?', fr: 'Quel genre de chapeaux portes-tu ?', es: '¿Qué tipo de sombreros llevas?' },
    'any-2-a': { en: 'I wear anything.', de: 'Ich trage alles.', it: 'Porto qualsiasi cosa.', fr: 'Je porte n’importe quoi.', es: 'Llevo cualquier cosa.' }
};
const translationKeyFor = r => (r.mode === 'reply' && !String(r.id).startsWith('ex')) ? `${r.id}:${r.answer}` : r.id;
let isRendering = false;
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null,playButton=null;
const views=new Map(),saved=new Map(),choices=new Map();
const words={};
function W(id,kanji,hira,romaji,meaning,cue,english) {
    words[id]={kanji,hira,romaji,meaning,cue:cue||kanji,english:english||meaning.replace(/^to\s+/,'').split(';')[0].trim()};
    STTDisplay.register(kanji,hira,meaning);
    if(cue&&cue!==kanji)STTDisplay.register(cue,hira,meaning);
}

W('something','何か','なにか','nanika','something');
W('nothing','何も','なにも','nanimo','nothing',null,'nothing');
W('anything','何でも','なんでも','nandemo','anything',null,'anything');
W('what','何','なに','nani','what','何');
W('whatkind','どんな','どんな','donna','what kind of');
W('tomorrow','明日','あした','ashita','tomorrow','あした');
W('morning','今朝','けさ','kesa','this morning','けさ');
W('weekend','週末','しゅうまつ','shūmatsu','weekend','しゅうまつ');
W('store','デパート','デパート','depāto','department store');
W('teacher','先生','せんせい','sensei','teacher');
W('friend','友達','ともだち','tomodachi','friend','ともだち');
W('barbecue','バーベキュー','バーベキュー','bābekyū','barbecue');
W('cook','料理','りょうり','ryōri','cooking; cuisine','りょうり','cooking');
W('song','歌','うた','uta','song','うた');
W('hat','帽子','ぼうし','bōshi','hat','ぼうし');
W('shoes','靴','くつ','kutsu','shoes','くつ');
W('party','パーティー','パーティー','pātī','party');
W('home','家','いえ','ie','home; house','家');
W('class','授業','じゅぎょう','jugyō','class; lesson','じゅぎょう');
W('school','学校','がっこう','gakkō','school','学校');
W('convenience','コンビニ','コンビニ','kombini','convenience store');
W('snack','おやつ','おやつ','oyatsu','snack');
W('souvenir','お土産','おみやげ','omiyage','souvenir','おみやげ');
W('college','大学','だいがく','daigaku','college; university','大学');
W('birthday','誕生日','たんじょうび','tanjōbi','birthday','たんじょうび');
W('smartphone','スマホ','スマホ','sumaho','smartphone');
const verbs={};
function V(id,dict,hira,romaji,meaning,forms,cue,english){W(id,dict,hira,romaji,meaning,cue,english);verbs[id]={dict,...forms};}
V('drink','飲む','のむ','nomu','to drink',{masu:'飲みます',past:'飲みました',neg:'飲みません',pastNeg:'飲みませんでした',plainPast:'飲んだ',plainNeg:'飲まない',plainPastNeg:'飲まなかった'});
V('eat','食べる','たべる','taberu','to eat',{masu:'食べます',past:'食べました',neg:'食べません',pastNeg:'食べませんでした',plainPast:'食べた',plainNeg:'食べない',plainPastNeg:'食べなかった'});
V('buy','買う','かう','kau','to buy',{masu:'買います',past:'買いました',neg:'買いません',pastNeg:'買いませんでした',plainPast:'買った',plainNeg:'買わない',plainPastNeg:'買わなかった'},'かう');
V('do','する','する','suru','to do',{masu:'します',past:'しました',neg:'しません',pastNeg:'しませんでした',plainPast:'した',plainNeg:'しない',plainPastNeg:'しなかった'});
V('listen','聞く','きく','kiku','ask',{masu:'聞きます',past:'聞きました',neg:'聞きません',pastNeg:'聞きませんでした',plainPast:'聞いた',plainNeg:'聞かない',plainPastNeg:'聞かなかった'},null,'ask');
V('takealong','持っていく','もっていく','motte iku','to take something along',{masu:'持っていきます',past:'持っていきました',neg:'持っていきません',pastNeg:'持っていきませんでした',plainPast:'持っていった',plainNeg:'持っていかない',plainPastNeg:'持っていかなかった'},'もっていく','take along');
V('discard','捨てる','すてる','suteru','to throw away',{masu:'捨てます',past:'捨てました',neg:'捨てません',pastNeg:'捨てませんでした',plainPast:'捨てた',plainNeg:'捨てない',plainPastNeg:'捨てなかった'},'すてる');
V('wash','洗う','あらう','arau','to wash',{masu:'洗います',past:'洗いました',neg:'洗いません',pastNeg:'洗いませんでした',plainPast:'洗った',plainNeg:'洗わない',plainPastNeg:'洗わなかった'},'あらう');
V('cut','切る','きる','kiru','to cut',{masu:'切ります',past:'切りました',neg:'切りません',pastNeg:'切りませんでした',plainPast:'切った',plainNeg:'切らない',plainPastNeg:'切らなかった'},'きる');
V('make','作る','つくる','tsukuru','to make',{masu:'作ります',past:'作りました',neg:'作りません',pastNeg:'作りませんでした',plainPast:'作った',plainNeg:'作らない',plainPastNeg:'作らなかった'});
V('sing','歌う','うたう','utau','to sing',{masu:'歌います',past:'歌いました',neg:'歌いません',pastNeg:'歌いませんでした',plainPast:'歌った',plainNeg:'歌わない',plainPastNeg:'歌わなかった'},'うたう');
V('cap','かぶる','かぶる','kaburu','to wear a hat',{masu:'かぶります',past:'かぶりました',neg:'かぶりません',pastNeg:'かぶりませんでした',plainPast:'かぶった',plainNeg:'かぶらない',plainPastNeg:'かぶらなかった'},null,'wear');
V('wearshoes','はく','はく','haku','to wear footwear',{masu:'はきます',past:'はきました',neg:'はきません',pastNeg:'はきませんでした',plainPast:'はいた',plainNeg:'はかない',plainPastNeg:'はかなかった'});
V('see','見る','みる','miru','to watch',{masu:'見ます',past:'見ました',neg:'見ません',pastNeg:'見ませんでした',plainPast:'見た',plainNeg:'見ない',plainPastNeg:'見なかった'},'見る','watch');
V('read','読む','よむ','yomu','to read',{masu:'読みます',past:'読みました',neg:'読みません',pastNeg:'読みませんでした',plainPast:'読んだ',plainNeg:'読まない',plainPastNeg:'読まなかった'},'読む');
V('write','書く','かく','kaku','to write',{masu:'書きます',past:'書きました',neg:'書きません',pastNeg:'書きませんでした',plainPast:'書いた',plainNeg:'書かない',plainPastNeg:'書かなかった'},'かく');
V('takephoto','撮る','とる','toru','to take a photo',{masu:'撮ります',past:'撮りました',neg:'撮りません',pastNeg:'撮りませんでした',plainPast:'撮った',plainNeg:'撮らない',plainPastNeg:'撮らなかった'},'とる');
V('borrow','借りる','かりる','kariru','to borrow',{masu:'借ります',past:'借りました',neg:'借りません',pastNeg:'借りませんでした',plainPast:'借りた',plainNeg:'借りない',plainPastNeg:'借りなかった'},'かりる');
V('help','手伝う','てつだう','tetsudau','to help',{masu:'手伝います',past:'手伝いました',neg:'手伝いません',pastNeg:'手伝いませんでした',plainPast:'手伝った',plainNeg:'手伝わない',plainPastNeg:'手伝わなかった'},'てつだう');
V('speak','話す','はなす','hanasu','to speak; to talk',{masu:'話します',past:'話しました',neg:'話しません',pastNeg:'話しませんでした',plainPast:'話した',plainNeg:'話さない',plainPastNeg:'話さなかった'},'はなす');
V('learn','習う','ならう','narau','to learn',{masu:'習います',past:'習いました',neg:'習いません',pastNeg:'習いませんでした',plainPast:'習った',plainNeg:'習わない',plainPastNeg:'習わなかった'},'ならう');
V('teach','教える','おしえる','oshieru','to teach',{masu:'教えます',past:'教えました',neg:'教えません',pastNeg:'教えませんでした',plainPast:'教えた',plainNeg:'教えない',plainPastNeg:'教えなかった'},'おしえる');
V('attach','つける','つける','tsukeru','to put on; to attach',{masu:'つけます',past:'つけました',neg:'つけません',pastNeg:'つけませんでした',plainPast:'つけた',plainNeg:'つけない',plainPastNeg:'つけなかった'},'つける','attach');
// Register complete inflections: a dictionary-form reading alone cannot read 飲みます.
const formReadings=[];
for(const [id,v]of Object.entries(verbs)){
 const w=words[id],suffix=w.kanji.match(/[ぁ-ん]+$/)?.[0]||'';
 const stem=suffix?w.kanji.slice(0,-suffix.length):w.kanji,reading=suffix?w.hira.slice(0,-suffix.length):w.hira;
 for(const text of Object.values(v)){
  const kana=stem?text.replace(stem,reading):text;formReadings.push([text,kana]);
  if(id==='listen')for(const mark of ['聴','訊'])formReadings.push([text.replace('聞',mark),kana]);
  if(id==='takealong')formReadings.push([text.replace('持ってい','持って行'),kana]);
  if(id==='wearshoes')for(const mark of ['履','穿'])formReadings.push([text.replace(/^は/,mark),kana]);
  if(id==='cap')formReadings.push([text.replace(/^かぶ/,'被'),kana]);
  if(id==='attach')for(const mark of ['付','点'])formReadings.push([text.replace(/^つけ/,mark+'け'),kana]);
 }
}
formReadings.forEach(e=>STTDisplay.register(...e));
const dictionary=[...formReadings,...Object.values(words).map(w=>[w.kanji,w.hira]),['私','わたし'],['何','なに'],['聴く','きく'],['訊く','きく'],['友達','ともだち'],['友だち','ともだち'],['付ける','つける'],['点ける','つける']].sort((a,b)=>b[0].length-a[0].length);
[['聴く','きく'],['訊く','きく'],['友達','ともだち'],['友だち','ともだち'],['付ける','つける'],['点ける','つける']].forEach(e=>STTDisplay.register(...e));
function displayKana(text){let value=String(text);for(const [k,h]of dictionary)value=value.split(k).join(h);return value;}
function hira(text){return displayKana(String(text).normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text){return DrillAnswer.stripSpeechFillers(hira(text).replace(/[\(（]を[\)）]/g,'').replace(/なにかを/g,'なにか').replace(/(?![?？])[\p{P}\p{Z}\s]/gu,''),'ja');}
const finalParticle = /(?:よね|よ|ね)$/u;
function normalize(text,style,question){
 const value=normalizeToken(text);
 return style==='informal'||question?value:value.replace(finalParticle,'');
}
const negativeResponseWords={formal:['いいえ','いいや'],informal:['いいえ','いや'],casual:['ううん','いや']};
const sections=[
 {title:'Drill 1: 何か — Affirmative Sentences',instruction:'Place 何か naturally before the verb.'},
 {title:'Drill 2: 何か vs 何を — Questions',instruction:'Use 何か to ask about an unspecified item, or 何を to ask what specifically.'},
 {title:'Drill 3: 何か／何も — Yes/No Questions',instruction:'Ask with 何か (unspecified item). For negative answers, use 何も〜ません (none).'},
 {title:'Drill 4: [Sneak Peek] 何でも — Unlimited Choice',instruction:'何でも means any kind, without restriction (all-inclusive). Ask with どんな (what kind of) and answer with 何でも.'}
];
const statements=[
 {place:'class',verb:'speak'},
 {place:'school',verb:'learn'},
 {place:'college',verb:'teach'},
 {person:'teacher',personParticle:'に',verb:'listen'}
];
const contrastPairs=[
 {verb:'read'},
 {verb:'write'},
 {verb:'takephoto'},
 {verb:'cut'}
];
const conversations=[
 {time:'birthday',timeParticle:'に、',verb:'do'},
 {place:'party',placeParticle:'に、',verb:'takealong'},
 {place:'snack',placeParticle:'に、',verb:'eat'},
 {person:'friend',personParticle:'に',verb:'borrow'},
 {place:'smartphone',placeParticle:'に、',verb:'attach'}
];
const habits=[{object:'cook',verb:'make'},{object:'song',verb:'sing'},{object:'hat',verb:'cap'}];
const habitExample={object:'shoes',verb:'wearshoes'};
function inflect(s,negative=false){const v=verbs[s.verb];return speechStyle==='formal'?v[negative?(s.past?'pastNeg':'neg'):(s.past?'past':'masu')]:negative?v[s.past?'plainPastNeg':'plainNeg']:s.past?v.plainPast:v.dict;}
function context(s){const pP=s.placeParticle?(s.placeParticle.endsWith('、')?s.placeParticle:s.placeParticle+'、'):'で、';const perP=s.personParticle?(s.personParticle.endsWith('、')?s.personParticle:s.personParticle+'、'):'に、';const tP=s.timeParticle?(s.timeParticle.endsWith('、')?s.timeParticle:s.timeParticle+'、'):'、';return (s.time?words[s.time].kanji+tP:'')+(s.place?words[s.place].kanji+pP:'')+(s.person?words[s.person].kanji+perP:'');}
function sentenceFor(s){
 const ending = s.question ? (speechStyle==='formal'?'か。':speechStyle==='informal'?'か？':'？') : (speechStyle==='casual'?'よ。':'。');
 if(s.mode==='wh')return 'どんな'+words[s.object].kanji+(s.objectParticle||'を、')+inflect(s)+ending;
 if(s.mode==='any')return '何でも、'+inflect(s)+ending;
 if(s.mode==='reply'){
  const no=s.answer==='no';
  const response=no?(speechStyle==='informal'?'':negativeResponseWords[speechStyle][0]+'、'):(speechStyle==='casual'?'うん、':'はい、');
  return response+(no?'何も、':'')+inflect(s,no)+ending;
 }
 const target=s.object?words[s.object].kanji+(s.objectParticle||'、')+'何か、':(s.pronoun==='what'?'何を、':(s.withWo?'何か(を)、':(s.pronoun?words[s.pronoun].kanji+'、':'何か、')));
 return context(s)+target+inflect(s,s.pronoun==='nothing')+ending;
}
function makeRow(id,spec,extra={}){
 const r={id,...spec,...extra,style:speechStyle};r.text=sentenceFor(r);r.hira=displayKana(r.text);r.refs=[r.text,r.hira];
 if(r.withWo){r.refs.push(r.text.replace(/[\(（]を[\)）]/g,''),r.text.replace(/[\(（]を[\)）]/g,'を'));}
 if(r.mode==='statement'&&!r.intro){
  const ctx=r.place?words[r.place].kanji+(r.placeParticle||'で')+'、':r.person?words[r.person].kanji+(r.personParticle||'に')+'、':'';
  const vText=inflect(r)+'。';
  if(ctx){
   const alt='何か、'+ctx+vText;
   r.refs.push(alt,displayKana(alt));
   if(r.person==='teacher'){for(const pt of ['が','は']){const alt2=words[r.person].kanji+pt+'、何か、'+vText;r.refs.push(alt2,displayKana(alt2),words[r.person].kanji+pt+'何か、'+vText);}}
  }
 }
 if(r.mode==='reply'){
  const no=r.answer==='no',verb=inflect(r,no)+'。';
  const responseWords=no?negativeResponseWords[speechStyle]:[speechStyle==='casual'?'うん':'はい'];
  const starts=['',...responseWords.map(word=>word+'、')];
  const parts=[r.time?words[r.time].kanji+(r.timeParticle||'、'):'',r.place?words[r.place].kanji+(r.placeParticle||'で'):'',r.person?words[r.person].kanji+(r.personParticle||'に')+'、':''].filter(Boolean);
  const prefixes=parts.reduce((all,part)=>[...all,...all.map(prefix=>prefix+part)],['']);
  for(const prefix of prefixes)for(const object of no?['何も']:['','何か'])for(const start of starts){const part=prefix+object+verb;r.refs.push(start+part,start+'私は、'+part,'私は、'+start+part);}
  const extraContexts=[];
  if(r.time==='birthday')extraContexts.push('誕生日に、','誕生日に','誕生日、','誕生日');
  if(r.place==='party')extraContexts.push('パーティーに、','パーティーに','パーティーへ、','パーティーへ');
  if(r.person==='friend')extraContexts.push('友達に、','友達に','友達から、','友達から');
  if(r.place==='smartphone')extraContexts.push('スマホに、','スマホに','スマホへ、','スマホへ');
  for(const t of extraContexts){
   for(const object of no?['何も']:['','何か'])for(const start of starts){
    const part=t+object+verb;r.refs.push(start+part,start+'私は、'+part,'私は、'+start+part);
   }
  }
 }
 if(r.mode==='contrast'){
  const ending=speechStyle==='formal'?'か。':speechStyle==='informal'?'か？':'？';
  const target=r.pronoun==='what'?'何を':'何か';
  const vText=inflect(r)+ending;
  if(r.person==='friend'){
   for(const p of ['友達から、','友達に、','友達から','友達に']){
    r.refs.push(p+target+vText,'あなたは、'+p+target+vText,'あなたは'+p+target+vText);
    if(r.pronoun==='what')r.refs.push(p+'何'+vText,'あなたは、'+p+'何'+vText,'あなたは'+p+'何'+vText);
   }
  } else {
   r.refs.push('あなたは、'+r.text,'あなたは'+r.text);
   if(r.pronoun==='what')r.refs.push('何'+vText,'あなたは、何'+vText,'あなたは何'+vText);
  }
 }
 if(r.mode==='question'){
  r.refs.push('あなたは、'+r.text,'あなたは'+r.text);
  const ending=speechStyle==='formal'?'か。':speechStyle==='informal'?'か？':'？';
  const vText=inflect(r)+ending;
  const addQ=(prefixes)=>{
   for(const t of prefixes){
    for(const target of ['何か、','何か']){
     const q=t+target+vText;
     r.refs.push(q,'あなたは、'+q,'あなたは'+q);
    }
   }
  };
  if(r.time==='birthday')addQ(['誕生日に、','誕生日に','誕生日、','誕生日']);
  if(r.place==='party')addQ(['パーティーに、','パーティーに','パーティーへ、','パーティーへ']);
  if(r.person==='friend')addQ(['友達に、','友達に','友達から、','友達から']);
  if(r.place==='smartphone')addQ(['スマホに、','スマホに','スマホへ、','スマホへ']);
 }
 if(r.mode==='any')r.refs.push('何でも','何でも、','私は、'+r.text);
 if(r.mode==='statement')r.refs.push('私は、'+r.text);
  if(r.mode==='question'&&r.place==='snack'){const ending=speechStyle==='formal'?'か。':speechStyle==='informal'?'か？':'？',q=inflect(r)+ending;for(const t of ['おやつを、','おやつを'])for(const o of ['何か、','何か','何かを、','何かを'])r.refs.push(t+o+q,'あなたは、'+t+o+q);}
  if(r.mode==='reply'&&r.place==='snack'){const v=inflect(r,r.answer==='no')+'。';const rw=r.answer==='no'?negativeResponseWords[speechStyle]:[speechStyle==='casual'?'うん':'はい'];for(const st of ['',...rw.map(w=>w+'、')])for(const o of r.answer==='no'?['何も、','何も']:['','何か、','何か'])r.refs.push(st+'おやつを、'+o+v,st+'おやつを'+o+v);}
 r.refs=[...new Set(r.refs.flatMap(t=>[t,hira(t)]))];
 if(speechStyle==='casual')r.refs.push(...r.refs.map(t=>t.replace('を','')));
 STTDisplay.register(r.text,r.hira);return r;
}
function rowsFor(si){
 if(si===0)return statements.map((s,i)=>[makeRow('something-'+i,{...s,mode:'statement'})]);
 if(si===1)return contrastPairs.map((s,i)=>[
  makeRow('contrast-'+i+'-something',{...s,pronoun:'something',mode:'contrast',question:true}),
  makeRow('contrast-'+i+'-what',{...s,pronoun:'what',mode:'contrast',question:true})
 ]);
 if(si===2)return conversations.map((s,i)=>{const id='yn-'+i+'-a',answer=choices.get(id);return [makeRow('yn-'+i+'-q',{...s,mode:'question',question:true},{kind:'Q',qa:'question'}),makeRow(id,{...s,mode:'reply',answer:answer||'yes'},{kind:'A',qa:'response',yn:true,unselected:!answer})];});
 return habits.map((s,i)=>[makeRow('any-'+i+'-q',{...s,mode:'wh',question:true},{kind:'Q',qa:'question'}),makeRow('any-'+i+'-a',{...s,mode:'any'},{kind:'A',qa:'response'})]);
}
const INCOMPLETE_TIPS = ['Getting closer!', 'Almost there!', 'Keep it up!', 'Nice flow!', 'Great start!'];
const FOOTPRINTS_PATHS = [
    'M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z',
    'M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z',
    'M16 17h4',
    'M4 13h4'
];
function createFootprintsSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    for (const [key, value] of Object.entries({
        viewBox: '0 0 24 24',
        width: '24',
        height: '24',
        'aria-hidden': 'true',
        focusable: 'false',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
    })) svg.setAttribute(key, value);
    svg.classList.add('p82-incomplete-svg');
    for (const d of FOOTPRINTS_PATHS) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        svg.append(path);
    }
    return svg;
}
function normalizeAnswerInput(raw, r) {
    const value = r.verb === 'listen' ? String(raw).replace(/[聴訊]/g, '聞')
        : r.verb === 'takealong' ? String(raw).replace(/持って行/g, '持ってい')
        : r.verb === 'wearshoes' ? String(raw).replace(/[履穿]/g, 'は')
        : r.verb === 'cap' ? String(raw).replace(/被/g, 'かぶ')
        : r.verb === 'attach' ? String(raw).replace(/^[付点]け/, 'つけ')
        : r.verb === 'takephoto' ? String(raw).replace(/取(ります|りました|りません|りませんでした|った|らない|らなかった|る)/g, '撮$1')
        : raw;
    return normalize(value,r.style,r.question);
}
function classifyAnswer(raw, r) {
    if (!r || r.unselected) return null;
    const candidates = r.question
        ? [...new Set(r.refs.flatMap(t => {
            const base = String(t).replace(/[?？。]+$/, '');
            if(r.style!=='informal')return [t,base,base+'？'];
            const noKaBase=base.replace(/か$/u,'');
            return [t,base,base+'？',noKaBase,noKaBase+'？',noKaBase+'か',noKaBase+'か？'];
        }))]
        : r.refs;
    const acceptedCandidates = candidates.filter(candidate =>
        !DrillAnswer.isResponseWordOnly(candidate) && !DrillAnswer.isResponseWordOnly(candidate, { negativeOnly: true })
    );
    return DrillAnswer.classifyThreeStage(
        raw,
        acceptedCandidates,
        value => normalizeAnswerInput(value, r),
        undefined,
        { japanese: { style: r.style, question: r.question, allowNanikaPrefix: true } }
    );
}
function evaluateAnswer(raw, r) { return classifyAnswer(raw, r)?.judgment || 'mismatch'; }
function matchesAnswer(raw, r) { return evaluateAnswer(raw, r) === 'accepted'; }
function feedback(){return null;}
function keyFor(r){return r.id+':'+(r.yn?(r.unselected?'unselected':r.answer):'fixed');}
function word(id,shown,markup){const w=words[id],text=markup??escape(shown??w[scriptMode==='kanji'?'cue':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
function cues(r,isDrill=false){
 const ids=r.mode==='contrast'
  ?[r.person,r.pronoun,r.verb].filter(Boolean)
  :(r.mode==='reply'?[]:r.mode==='any'?['anything',r.verb]:r.mode==='wh'?['whatkind',r.object,r.verb]:isDrill&&(r.mode==='statement'||r.mode==='question')&&!r.object&&!r.pronoun?[r.time,r.place,r.person,'something',r.verb].filter(Boolean):[r.time,r.place,r.person,r.object,r.verb].filter(Boolean));
 if(isDrill&&englishCues){
  return ids.map(id=>'<span class="target-word">'+escape(words[id]?.english||id)+'</span>').join(' / ');
 }
 return ids.map(id=>hintMode==='paren'?'<span class="display-cue-unit">'+word(id)+'</span>':word(id)).join(hintMode==='paren'?'':'/');
}
// Display-only segmentation: keep cue data, readings, and model/TTS strings intact.
const indefiniteParts={
 '何か':['何','か','something','something'], 'なにか':['なに','か','something','something'],
 '何も':['何','も','nothing','nothing'], 'なにも':['なに','も','nothing','nothing'],
 '何でも':['何','でも','anything','anything'], 'なんでも':['なん','でも','anything','anything'],
 '何を':['何','を','what',null], 'なにを':['なに','を','what',null]
};
function indefiniteHTML(text,withHint=false,withWhatHint=false){
 const [base,suffix,tone,id]=indefiniteParts[text];
 const markup='<span class="p82-indefinite"><span class="p82-indefinite-base">'+(withWhatHint&&tone==='what'?word('what',base):escape(base))+'</span><strong class="p82-indefinite-suffix p82-indefinite-'+tone+'">'+escape(suffix)+'</strong></span>';
 return withHint&&id?word(id,text,markup):markup;
}
function conceptHTML(text){
 const mark=Object.keys(indefiniteParts).find(t=>text.startsWith(t));
 const rest=mark?text.slice(mark.length):text;
 return (mark?indefiniteHTML(mark):'')+escape(rest).replace(/〜(?:ません|ない)/,'<span class="degree-negative">$&</span>').replace(' — ','<span class="p82-concept-separator"> — </span>');
}
function modelHTML(r,{withWordTooltips=true}={}){
 const text=scriptMode==='kanji'?r.text:r.hira;
 const marks=Object.keys(indefiniteParts).sort((a,b)=>b.length-a.length);
 const tokens=Object.entries(words).map(([id,w])=>({id,text:w[scriptMode==='kanji'?'kanji':'hira']}));
 for(const [id,v]of Object.entries(verbs))for(const t of Object.values(v))tokens.push({id,text:scriptMode==='kanji'?t:displayKana(t)});
 tokens.sort((a,b)=>b.text.length-a.text.length);
 let out='',i=0;while(i<text.length){
  const optional=['何か(を)','なにか(を)'].find(t=>text.startsWith(t,i));
  if(optional){out+=indefiniteHTML(optional.slice(0,-3))+'<span class="optional-particle tooltip-wrap" tabindex="0">(<strong class="optional-particle-label">を</strong>)<span class="tooltip-tip">The particle を is optional and usually omitted after '+(scriptMode==='kanji'?'何か':'なにか')+'.</span></span>';i+=optional.length;continue;}
  const mark=marks.find(t=>text.startsWith(t,i));
  if(mark){out+=indefiniteHTML(mark,withWordTooltips,withWordTooltips&&r.id.startsWith('contrast-'));i+=mark.length;continue;}
  // Split negative endings so 何も and the ending stay visibly linked.
  const token=tokens.find(t=>text.startsWith(t.text,i));
  if(token){const neg=r.text.includes('何も')&&['ませんでした','ません','なかった','ない'].find(e=>token.text.endsWith(e));out+=neg?(withWordTooltips?word(token.id,token.text.slice(0,-neg.length)):escape(token.text.slice(0,-neg.length)))+'<strong class="degree-negative">'+escape(neg)+'</strong>':(withWordTooltips?word(token.id,token.text):escape(token.text));i+=token.text.length;}else out+=escape(text[i++]);
 }return out;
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
        } catch (e) {}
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
        b.append(node('span', 'custom-tip-box', 'Autoplay: ON'));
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

function speechText(text) { return text.replace(/^ううん、/,'ううんん、').replace(/[\(（]を[\)）]/g,''); }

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
        } catch (e) {}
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
                    } catch (e) {}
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
                                } catch (e) {}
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

function diffTokens(text, style, question) {
    const chars = Array.from(
        String(text).normalize('NFKC')
    );
    const tokens = [];

    const units = dictionary.map(x => x[0])
        .sort((a, b) => b.length - a.length);

    for (let i = 0; i < chars.length;) {
        const rest = chars.slice(i).join('');
        const unit = units.find(w => rest.startsWith(w))
            || chars[i];
        const end = i + Array.from(unit).length;

        // 語の途中の「よ・ね」は削除しない（文末の「よ・ね」はトークン化完了後に末尾から除外する）。
        for (const c of normalizeToken(unit)) {
            tokens.push({ c, start: i, end });
        }

        i = end;
    }

    if (style === undefined && !question) {
        // Older saved results were rendered with no style-specific diff policy.
        while (tokens.length && /[よね]/.test(tokens[tokens.length - 1].c)) tokens.pop();
    } else if (style !== 'informal' && !question) {
        const tail = tokens.map(token => token.c).join('');
        const ending = finalParticle.exec(tail);
        if (ending) tokens.splice(ending.index, ending[0].length);
    }

    return { chars, tokens };
}

function findDiff(actual, references, style, question) {
    const a = diffTokens(actual, style, question);
    const candidateTokens = (Array.isArray(references) ? references : [references])
        .filter(ref => typeof ref === 'string' && ref.trim())
        .map(ref => diffTokens(ref, style, question).tokens)
        .filter(tokens => tokens.length);
    const best = DrillAnswer.computeMismatchDiff(a.tokens, candidateTokens);
    if (!best) return null;
    const red = new Set();
    const gaps = new Set();
    for (const index of best.redTokenIndexes) {
        const token = a.tokens[index];
        if (token) for (let k = token.start; k < token.end; k++) red.add(k);
    }
    for (const index of best.missingTokenIndexes) {
        gaps.add(index < a.tokens.length ? a.tokens[index].start :
            a.tokens.length ? a.tokens[a.tokens.length - 1].end : 0);
    }
    return { chars: a.chars, red, gaps, cost: best.cost, candidateIndex: best.candidateIndex };
}

function showResult(key,notice='') {
    const v=views.get(key);if(!v)return;
    const value=saved.get(key);
    let noticeHandledInMain=false;
    v.result.classList.remove('not-recorded-yet');
    v.result.classList.remove('recording-status');
    v.result.replaceChildren();
    if(v.sttActions){
        v.sttActions.replaceChildren();
        if(v.translationControl)v.sttActions.append(v.translationControl);
        v.mainRow.replaceChildren(v.sttActions,v.result);
    }else{
        v.mainRow.replaceChildren(v.result);
    }
    v.subRow.replaceChildren();v.subRow.hidden=true;
    v.correction.replaceChildren();v.correction.hidden=true;
    v.feedback.replaceChildren();v.feedback.hidden=true;
    if(session?.key===key){
        v.result.classList.add('recording-status');
        v.result.textContent='Recording...';
        v.translationControl?.setVisible(false);
        return;
    }
    if(value?.raw) {
        const displayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'8.2'});
        const status=value.status||(typeof value.correct==='boolean'?(value.correct?'accepted':'mismatch'):evaluateAnswer(value.raw,v.r));
        if(status==='accepted')FeedbackStatus.appendAccepted(v.result,displayed);
        else if(status==='incomplete') {
            const mark=node('span','p82-incomplete-mark custom-tip-wrap');
            mark.tabIndex=0;
            mark.append(createFootprintsSvg());
            const tip=node('span','custom-tip-box',INCOMPLETE_TIPS[Math.floor(Math.random()*INCOMPLETE_TIPS.length)]);
            tip.setAttribute('role','tooltip');
            mark.append(tip);
            const reroll=()=>{
                tip.textContent=INCOMPLETE_TIPS[Math.floor(Math.random()*INCOMPLETE_TIPS.length)];
                window.DrillTooltips?.position(mark,tip);
            };
            mark.addEventListener('mouseenter',reroll);
            mark.addEventListener('focus',reroll);
            const cleanText=displayed.trimEnd();
            const trailingEllipsis=/(?:…|\.\.\.)$/.test(cleanText)?cleanText:cleanText+'…';
            v.result.append(mark,document.createTextNode(trailingEllipsis));
        }
        else {
            FeedbackStatus.setMismatch(v.correction);
            const retryUnit=v.correction.firstElementChild||v.correction;
            v.result.append(retryUnit);
            const red=text=>{const span=document.createElement('span');span.style.color='var(--semantic-negative-color, var(--error-text, #be123c))';span.style.fontWeight='400';span.textContent=text;v.result.append(span);};
            const rawDiff = Array.isArray(value.refs) && value.refs.length
                ? findDiff(displayed, value.refs, value.style, value.question ?? v.r.question)
                : null;
            const best = rawDiff ? STTDisplay.projectDiff(rawDiff, displayed) : null;
            if(best){
                if(best.red.size===0&&best.gaps.size===0){
                    v.result.append(document.createTextNode(displayed));
                }else{
                    for(let i=0;i<=best.chars.length;i++) {
                        if(best.gaps.has(i))red('＿');if(i===best.chars.length)break;
                        if(best.red.has(i))red(best.chars[i]);else v.result.append(document.createTextNode(best.chars[i]));
                    }
                }
            }else{
                v.result.append(document.createTextNode(displayed));
            }
        }
        if(value.feedback&&!v.r.comparison) {
            v.feedback.textContent=value.feedback.label;v.feedback.dataset.tone=value.feedback.tone;v.feedback.hidden=false;
        }
    }else if(value?.url || notice === 'No transcription available.') {
        v.result.append(node('span','result-notice p81-notice','No transcription available.'));
        if(notice === 'No transcription available.')noticeHandledInMain=true;
    }else {
        v.result.textContent='… Not yet';
        v.result.classList.add('not-recorded-yet');
    }
    if(value?.url) {
        const playIcon = window.FluentIcons ? window.FluentIcons.create('playCircle', 20, '', 'regular') : document.createTextNode('▶️');
        const play=button(playIcon,()=>playRecording(key,play),v.isFirstRow?'Play your recorded voice.':'');
        play.classList.add('play-recording-btn');
        play.dataset.audioRole = 'play';
        if(v.sttActions){
            if(v.translationControl)v.sttActions.insertBefore(play,v.translationControl);
            else v.sttActions.append(play);
        }else{
            v.mainRow.append(play);
        }
    }
    if(notice && !noticeHandledInMain){
        v.subRow.append(node('span','result-notice p81-notice',notice));
        v.subRow.hidden=false;
    }
    if(value?.raw?.trim() || value?.url || notice)translationManager?.markEligible(key);
    v.translationControl?.setVisible(false);
}
function node(tag,className='',text=''){const e=document.createElement(tag);e.className=className;e.textContent=text;return e;}

function exampleTranslation(text,className){
 const wrap=node('span',className);
 wrap.append(node('span','p82-translation-text'+(className==='p82-model-translation'?' vocab-inline':''),text));return wrap;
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
 const ex=node('div','example-box example-text-layout p81-example');
 let samples;
 if(si===0)samples=['something','nothing','anything'].map((pronoun,i)=>makeRow('ex1-'+i,{verb:'drink',mode:pronoun==='anything'?'any':'statement',pronoun},{kind:['何か',speechStyle==='formal'?'何も〜ません':'何も〜ない','何でも'][i],englishLabel:['Unspecified','None','All-inclusive'][i],translation:['— I drink something.','— I drink nothing.','— I drink anything.'][i],intro:true}));
 else if(si===1)samples=[
  makeRow('ex2-something',{verb:'see',pronoun:'something',mode:'contrast',question:true,withWo:true},{kind:'何か',englishLabel:'Unspecified',translation:'— Do you watch anything?'}),
  makeRow('ex2-what',{verb:'see',pronoun:'what',mode:'contrast',question:true},{kind:'何を',englishLabel:'Specific',translation:'— What do you watch?'})
 ];
 else if(si===2)samples=[makeRow('ex3-q',{object:'souvenir',objectParticle:'に、',verb:'buy',mode:'question',question:true},{kind:'Q',qa:'question'}),makeRow('ex3-yes',{verb:'buy',mode:'reply',answer:'yes'},{kind:'A',qa:'response'}),makeRow('ex3-no',{verb:'buy',mode:'reply',answer:'no'},{qa:'response'})];
 else samples=[makeRow('ex4-q',{...habitExample,mode:'wh',question:true},{kind:'Q',qa:'question'}),makeRow('ex4-a',{...habitExample,mode:'any'},{kind:'A',qa:'response'})];
 samples.forEach((r, ri) => {
  const row=node('div','p81-example-row'),kind=node('span','example-label-title p81-kind');
  if(r.kind){
   const rawKind=(scriptMode==='kanji'?r.kind:displayKana(r.kind))+(r.qa?':':'');
   kind.innerHTML=conceptHTML(rawKind);
   if(si===0||si===1){
    kind.classList.add('p82-concept-label');
    const ja=node('span','p82-concept-japanese');
    ja.innerHTML=kind.innerHTML;
    kind.replaceChildren(ja,exampleTranslation(r.englishLabel,'p82-concept-english'));
   }
  }
  const cue=node('span','p81-example-cue');
  cue.innerHTML=r.intro?word(r.pronoun)+'/'+word(r.verb):cues(r);
  const arrow=node('span','p81-arrow');
  if(r.mode!=='reply'){
   arrow.append(createExampleArrowSvg());
  }
  const iconSpan=node('span','ex-audio-icon');
  if(window.FluentIcons){iconSpan.append(window.FluentIcons.create('speaker2',20));}
  const frag=document.createDocumentFragment();
  frag.append(iconSpan);
  if(r.answer&&window.AnswerIcons){
   frag.append(window.AnswerIcons.create(r.answer,true));
  }
  const exTip=(si===0&&ri===0)?'Listen to the example.':(si===2&&r.answer?(r.answer==='yes'?'Listen to the affirmative model.':'Listen to the negative model.'):'');
  const listen=button(frag,()=>{
   if(session||preparing)return;
   if(stoppedExButton===listen&&(performance.now()-stoppedExTime)<150){
    stoppedExButton=null;
    return;
   }
   if(activeExButton===listen){
    stopPlayback();
    return;
   }
   speak(r.text,listen);
  },exTip);
  listen.classList.add('ex-audio-btn');
  listen.dataset.isExAudio='true';
  listen.dataset.audioRole='listen';
  if(r.answer){
   listen.dataset.answer=r.answer;
   listen.setAttribute('aria-label',r.answer==='yes'?'Listen to affirmative model.':'Listen to negative model.');
  }else{
   listen.setAttribute('aria-label','例を聞く');
  }
  const text=node('span','p81-model');
  const translation=translationManager?.createControl(r.id,language=>P82_TRANSLATIONS[r.id]?.[language]||'',true);
  if(si<2){
   const japanese=node('span','p82-model-japanese');
   japanese.innerHTML=modelHTML(r,{withWordTooltips:false});
   text.append(japanese);
   if(r.translation)text.append(exampleTranslation(r.translation,'p82-model-translation'));
   if(translation)text.append(translation);
  }else{
   const modelText=node('span','p00-model-text');
   modelText.innerHTML=modelHTML(r,{withWordTooltips:false});
   text.append(modelText);
   if(translation)text.append(translation);
  }
  row.append(kind,cue,arrow,listen,text);
  ex.append(row);
 });
 root.append(ex);
}
function updateUnlearnedLexicon(){
 const kanjiGroup=$('unlearnedKanjiGroup'),counts=$('unlearnedCounts'),isKanji=scriptMode==='kanji';
 document.querySelectorAll('.unlearned-vocab-group code[data-beyond-kanji]').forEach(el=>{
  el.textContent=isKanji?el.dataset.beyondKanji:el.dataset.beyondHiragana;
 });
 if(kanjiGroup)kanjiGroup.style.display=isKanji?'block':'none';
 const wordCount=document.querySelectorAll('.unlearned-vocab-group li').length;
 let kanjiCount=0;
 if(kanjiGroup){
  const unique=new Set();
  kanjiGroup.querySelectorAll('.unlearned-kanji-phrase code').forEach(c=>{
   for(const ch of c.textContent){
    if(/\p{Script=Han}/u.test(ch))unique.add(ch);
   }
  });
  kanjiCount=unique.size;
 }
 if(counts)counts.textContent='ことば('+wordCount+'語)'+(isKanji?' 漢字('+kanjiCount+'字)':'');
}
function setupUnlearnedAccordion(){
 const acc=$('unlearnedAccordion');
 if(!acc)return;
 try{if(sessionStorage.getItem('p82-unlearned-open')==='true')acc.open=true;}catch(_){}
 acc.addEventListener('toggle',()=>{
  try{sessionStorage.setItem('p82-unlearned-open',String(acc.open));}catch(_){}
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
 const spec=conversations.find((c,i)=>'yn-'+i+'-a'===rowId);
 if(!spec)return;
 choices.set(rowId,value);
 const nextRow=makeRow(rowId,{...spec,mode:'reply',answer:value},{kind:'A',qa:'response',yn:true,unselected:false});
 const newKey=keyFor(nextRow);
 v.r=nextRow;
 v.translationControl?.setEligibilityKey(newKey);
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 v.cue?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
 showResult(newKey);
 sync();
}
function render(){
 isRendering=true;
 try{
  translationManager?.clearControls();
  updateUnlearnedLexicon();
  const root=$('drill1Container');views.clear();
  const frag=document.createDocumentFragment();
  sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);addExample(group,si);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');if(si===3){const title=scriptMode==='kanji'?section.title:displayKana(section.title);const parts=title.split('[Sneak Peek]');heading.append(document.createTextNode(parts[0]),node('span','p82-sneak-peek','SNEAK PEEK'),document.createTextNode(parts[1]||''));}else heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon());if(si===2){desc.append(document.createTextNode('Ask with '+(scriptMode==='kanji'?'何か':'なにか')+' (unspecified item). For '),window.AnswerIcons.create('no',true),document.createTextNode(' (Negative), use '+(scriptMode==='kanji'?(speechStyle==='formal'?'何も〜ません':'何も〜ない'):(speechStyle==='formal'?'なにも〜ません':'なにも〜ない'))+' (none).'));}else desc.append(document.createTextNode(scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));panel.append(heading,desc);group.append(panel);
  rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
  rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell');if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.mode==='contrast')cue.append(createQuestionMarker());const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
  if(r.yn){const ynControl=node('span','yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');for(const value of ['yes','no']){const ynLabel=(si===2&&index===0)?(value==='yes'?'Yes':'No'):(value==='yes'?'Affirmative response':'Negative response');const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},(si===2&&index===0)?ynLabel:'');choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.unselected&&r.answer===value));ynControl.append(choose);}cue.append(ynControl);}
  const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=translationManager?.createControl(key,language=>P82_TRANSLATIONS[translationKeyFor(viewRef.r)]?.[language]||'',false)||null;const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');if(translation)sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
  });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);ConversationDisplay.format();measureCues();renderEnglishCuePanel();sync();
 }finally{
  isRendering=false;
 }
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 const cueDesc=node('span','info-panel-desc drill-cue-description');
 cueDesc.append(createLightbulbIcon(),document.createTextNode('Use English cues for Drills 1–4.'));
 copy.append(node('span','info-panel-title drill-cue-title','Drill 5: Practice with English cues'),cueDesc);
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
function measureExampleColumns(){
 // Measure uncropped content in a single batched layout pass to avoid per-element forced reflows.
 const panels=[];
 const targets=new Set();
 for(const [drillId,widthVar,anchorIndex] of [['drill1','--p82-ex1-concept-width',1],['drill2','--p82-ex2-concept-width',0]]){
  const intro=document.querySelector('#'+drillId+' .example-box');if(!intro)continue;
  const labels=[...intro.querySelectorAll('.p82-concept-label')];
  // Ex1 uses row 2 (〜ません/〜ない + None) and Ex2 uses row 1 (何か + Unspecified) as the 6px anchor.
  const anchor=labels[anchorIndex];if(!anchor)continue;
  const modelRows=[...intro.querySelectorAll('.p81-model')].map(row=>({
   ja:row.querySelector('.p82-model-japanese'),
   trans:row.querySelector('.p82-model-translation'),
   btn:row.querySelector(':scope > .translation-control')
  }));
  const panel={
   intro,widthVar,labels,anchor,
   cues:[...intro.querySelectorAll('.p81-example-cue')],
   arrows:[...intro.querySelectorAll('.p81-arrow')],
   buttons:[...intro.querySelectorAll('.p81-example-row > button')],
   modelRows,
   anchorJa:anchor.querySelector('.p82-concept-japanese'),
   anchorEn:anchor.querySelector('.p82-concept-english'),
   modelTrans:intro.querySelector('.p82-model-translation')
  };
  panels.push(panel);
  for(const label of labels){const ja=label.querySelector('.p82-concept-japanese');if(ja)targets.add(ja);}
  if(panel.anchorJa)targets.add(panel.anchorJa);
  if(panel.anchorEn)targets.add(panel.anchorEn);
  for(const el of [...panel.cues,...panel.arrows,...panel.buttons])targets.add(el);
  for(const r of modelRows){
   if(r.ja)targets.add(r.ja);
   if(r.trans)targets.add(r.trans);
   if(r.btn)targets.add(r.btn);
  }
 }
 if(!panels.length)return;
 // Phase 1 (READ): snapshot computed styles and container metrics before mutating DOM.
 const panelMetrics=panels.map(panel=>{
  const style=getComputedStyle(panel.intro);
  const available=panel.intro.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  const gap=parseFloat(style.columnGap);
  const englishStyle=getComputedStyle(panel.anchorEn);
  const englishMinimum=parseFloat(englishStyle.fontSize)*1.5+['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((sum,key)=>sum+parseFloat(englishStyle[key]),0);
  const transFontSize=parseFloat(getComputedStyle(panel.modelTrans).fontSize);
  return {panel,available,gap,englishMinimum,transFontSize};
 });
 const clones=[];
 for(const element of targets){
  const isButton=element.matches('button'),comp=getComputedStyle(element);
  const copy=element.cloneNode(true);
  copy.querySelectorAll('.tooltip-tip,.custom-tip-box,.translation-language-menu').forEach(t=>t.remove());
  Object.assign(copy.style,{position:'absolute',visibility:'hidden',display:isButton&&comp.display.includes('flex')?'inline-flex':'inline-block',alignItems:comp.alignItems,justifyContent:comp.justifyContent,padding:comp.padding,border:comp.border,boxSizing:comp.boxSizing,width:'max-content',minWidth:isButton?(comp.minWidth!=='0px'&&comp.minWidth!=='auto'?comp.minWidth:'46.8px'):'0',maxWidth:'none',whiteSpace:'nowrap',transform:'none'});
  clones.push({element,copy,isButton,parent:element.parentElement});
 }
 // Phase 2 (WRITE): append all clones together.
 for(const item of clones)item.parent.append(item.copy);
 // Phase 3 (READ): measure all widths in one layout pass.
 const widths=new Map();
 for(const item of clones){
  let width=item.copy.getBoundingClientRect().width;
  if(item.isButton)width=Math.max(width,46.8);
  widths.set(item.element,width);
 }
 // Phase 4 (WRITE): remove clones and write CSS custom properties & layout attributes.
 for(const item of clones)item.copy.remove();
 const intrinsic=el=>widths.get(el)||0;
 for(const {panel,available,gap,englishMinimum,transFontSize} of panelMetrics){
  const {intro,widthVar,labels,anchorJa,anchorEn}=panel;
  let japaneseWidth=0;
  for(const label of labels){const width=intrinsic(label.querySelector('.p82-concept-japanese'));label.style.setProperty('--p82-japanese-width',width+'px');japaneseWidth=Math.max(japaneseWidth,width);}
  const natural=intrinsic(anchorJa)+intrinsic(anchorEn)+6;
  intro.style.setProperty(widthVar,natural+'px');intro.style.setProperty('--p82-concept-natural',natural+'px');
  const maxOf=els=>els.length?Math.max(...els.map(intrinsic)):0;
  const cue=maxOf(panel.cues),arrow=maxOf(panel.arrows),button=Math.max(maxOf(panel.buttons),46.8);
  // Require full uncropped Japanese + inline English + Dictionary button width before staying inline.
  const minimumLabel=japaneseWidth+6+englishMinimum;
  const requiredModelWidth=panel.modelRows.reduce((maxW,r)=>{
   const rowJa=r.ja?intrinsic(r.ja):0;
   const rowTrans=r.trans?Math.max(transFontSize*1.5,intrinsic(r.trans)):0;
   const rowBtn=r.btn?intrinsic(r.btn):0;
   const rowFull=rowJa+rowTrans+(rowBtn>0?rowBtn+16:4)+2;
   return Math.max(maxW,rowFull);
  },0);
  const fixed=cue+arrow+button;
  const inline=available>=minimumLabel+fixed+4*gap+requiredModelWidth;
  const grouped=available>=minimumLabel+fixed+3*gap;
  intro.dataset.layout=inline?'inline':grouped?'model-below':'compact';
  const room=available-fixed-(inline?4*gap+requiredModelWidth:3*gap);
  intro.style.setProperty('--p82-concept-track',Math.min(natural,Math.max(minimumLabel,room))+'px');
  intro.style.setProperty('--p82-example-cue-width',cue+'px');
  intro.style.setProperty('--p82-example-arrow-width',arrow+'px');intro.style.setProperty('--p82-example-button-width',button+'px');
 }
}
function measureCues(){
 measureExampleColumns();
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
    if (recBusy) translationManager?.closeMenus();
    document.querySelectorAll('.translation-language-option').forEach(option => {
        option.disabled = recBusy;
        option.dataset.keepPlayback = 'true';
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
function record(key, r) {
    if (session || preparing || r.unselected) return;

    const Recognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!Recognition || !window.MediaRecorder) {
        showResult(
            key,
            "Speech recognition or recording is not supported."
        );
        return;
    }

    stopPlayback(false, true);
    preparing = true;
    sync();

    const targetResult = views.get(key)?.result;
    if (targetResult) {
        targetResult.classList.remove('not-recorded-yet');
        targetResult.classList.add('recording-status');
        targetResult.textContent = "Preparing microphone...";
    }

    const hasValidSttText = text => {
        const raw = String(text || "").trim();
        if (!raw) return false;
        return Boolean(normalizeToken(raw).replace(/[\p{S}]/gu, ""));
    };

    DrillAudio.startRecordingSession({
        key,
        manual,
        lang: "ja-JP",
        protectValidStt5s: true,
        mediaConstraints: {
            audio: true,
            skipSpeechWait: true
        },
        isValidStt: hasValidSttText,
        shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
        restartErrorNotice: "Could not restart recognition.",
        onStart(handle) {
            preparing = false;
            session = handle;
            showResult(key);
            sync();
        },
        onStopRequested() {
            sync();
        },
        onComplete(res) {
            const wasPreparing = preparing;
            preparing = false;
            session = null;
            const previous = saved.get(key) || {};
            const releaseTemporaryUrl = () => {
                if (res.url && res.url !== previous.url) {
                    try { URL.revokeObjectURL(res.url); } catch (_) {}
                }
            };

            if (res.stopReason === "aborted") {
                releaseTemporaryUrl();
                showResult(key);
                sync();
                return;
            }

            if (wasPreparing || !res.recordingStarted) {
                releaseTemporaryUrl();
                showResult(key, res.notice);
                sync();
                return;
            }

            const hasNormRaw = res.hasValidStt;

            if (
                !res.discard &&
                hasNormRaw
            ) {
                if (previous.url) {
                    try { URL.revokeObjectURL(previous.url); } catch (_) {}
                }

                const status = res.raw.trim() ? evaluateAnswer(res.raw, r) : 'mismatch';
                saved.set(key, {
                    url: res.url,
                    raw: res.raw,
                    modelText: r.text,
                    modelHira: r.hira,
                    refs: [...r.refs],
                    style: r.style,
                    question: r.question,
                    feedback: r.comparison && status === 'accepted' ? feedback(r, res.raw) : null,
                    status,
                    correct: status === 'accepted'
                });
            }

            showResult(
                key,
                res.notice ||
                (!res.discard && res.speechStarted && !hasNormRaw ? "No transcription available." : (!res.raw.trim() && !saved.get(key)?.url ? "No speech recognized." : ""))
            );

            sync();

            if (
                autoplay &&
                !res.discard &&
                hasNormRaw
            ) {
                const view = views.get(key);
                DrillAudio.playRelay({
                    recordButton: view.rec,
                    result: view.mainRow,
                    speak: done => speak(r.text, null, () => { if (relayKey === key) done(); }, true),
                    url: () => saved.get(key)?.url,
                    keepButtons: true
                });
                markRelayPlaying(key);
            }
        }
    });
}

// Settings and footer
function init() {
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


/* Practice 8.2: Copy my sentences */
const COPY82_HEADERS = [
    'Practice 8.2 — Drill 1: 何か — Affirmative Sentences',
    'Practice 8.2 — Drill 2: 何を vs 何か — Specific / Unspecified',
    'Practice 8.2 — Drill 3: 何か／何も — Yes/No questions',
    'Practice 8.2 — Drill 4: 何でも — Unlimited Choice'
];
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
            const status = entry.status || (entry.correct ? 'accepted' : 'mismatch');
            const mark = (status === 'accepted' ? '✅' : status === 'incomplete' ? '👣' : status === 'mismatch' ? '🔥' : FeedbackStatus.clipboardMarker(entry)) + ' ';
            const role = r.kind ? r.kind + ': ' : '';
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, entry.refs || r.refs || [], entry.style, entry.question ?? r.question))
                : raw;
            entries.push(rowNum + '. ' + role + mark + copyRaw);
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
    if (isRendering) return;
    const busy = Boolean(session || preparing);
    const hasBySection = [false, false, false, false];
    if (saved.size > 0) {
        views.forEach((v, key) => {
            if (v.r.unselected || hasBySection[v.si]) return;
            const raw = saved.get(key)?.raw;
            if (typeof raw === 'string' && raw.trim()) hasBySection[v.si] = true;
        });
    }
    for (let si = 0; si < 4; si += 1) {
        const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
        const button = area?.querySelector('.p82-copy-button');
        if (!button) continue;
        button.disabled = busy || !hasBySection[si];
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    }
}
function mountCopyAreas82() {
    for (let si = 0; si < 4; si += 1) {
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
window.practice82State = { saved, choices, rowsFor, keyFor, entriesFor82, copyRawWithMissingMarkers, findDiff, sync, render };

function initSttGuide82() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose',
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide82);
else initSttGuide82();


if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
DrillAudio.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;const s=session||DrillAudio.getActiveRecordingSession?.();session=null;if(s)s.abort();}});
window.addEventListener('resize',()=>{if(!session&&!preparing)measureCues();else measureExampleColumns();});
document.fonts.ready.then(measureCues);
})();
