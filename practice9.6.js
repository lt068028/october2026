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
const P96_TRANSLATIONS={
 'dr1-ex-q':{en:'It is already eight o’clock. Please wake up.',de:'Es ist schon acht Uhr. Bitte wach auf.',it:'Sono già le otto. Per favore, svegliati.',fr:'Il est déjà huit heures. Réveille-toi, s’il te plaît.',es:'Ya son las ocho. Por favor, despierta.'},
 'dr1-ex-a':{en:'It is still eight o’clock. I will sleep a little longer.',de:'Es ist erst acht Uhr. Ich schlafe noch ein bisschen.',it:'Sono ancora le otto. Dormo ancora un po’.',fr:'Il n’est encore que huit heures. Je vais dormir encore un peu.',es:'Todavía son las ocho. Dormiré un poco más.'},
 'dr1-1-q':{en:'It is already eight-thirty. Please go out.',de:'Es ist schon halb neun. Bitte geh los.',it:'Sono già le otto e mezza. Per favore, esci.',fr:'Il est déjà huit heures et demie. Sors, s’il te plaît.',es:'Ya son las ocho y media. Por favor, sal.'},
 'dr1-1-a':{en:'It is still eight-thirty. I will stay home a little longer.',de:'Es ist erst halb neun. Ich bleibe noch ein bisschen zu Hause.',it:'Sono ancora le otto e mezza. Resto ancora un po’ a casa.',fr:'Il n’est encore que huit heures et demie. Je reste encore un peu à la maison.',es:'Todavía son las ocho y media. Me quedaré en casa un poco más.'},
 'dr1-2-q':{en:'It is already twelve o’clock. Please eat lunch.',de:'Es ist schon zwölf Uhr. Bitte iss zu Mittag.',it:'È già mezzogiorno. Per favore, pranza.',fr:'Il est déjà midi. Mange ton déjeuner, s’il te plaît.',es:'Ya son las doce. Por favor, almuerza.'},
 'dr1-2-a':{en:'It is still twelve o’clock. I will work a little longer.',de:'Es ist erst zwölf Uhr. Ich arbeite noch ein bisschen.',it:'È ancora mezzogiorno. Lavoro ancora un po’.',fr:'Il n’est encore que midi. Je travaille encore un peu.',es:'Todavía son las doce. Trabajaré un poco más.'},
 'dr1-3-q':{en:'It is already five p.m. Please go home.',de:'Es ist schon siebzehn Uhr. Bitte geh nach Hause.',it:'Sono già le diciassette. Per favore, torna a casa.',fr:'Il est déjà dix-sept heures. Rentre à la maison, s’il te plaît.',es:'Ya son las cinco de la tarde. Por favor, vuelve a casa.'},
 'dr1-3-a':{en:'It is still five p.m. I will play a little longer.',de:'Es ist erst siebzehn Uhr. Ich spiele noch ein bisschen.',it:'Sono ancora le diciassette. Gioco ancora un po’.',fr:'Il n’est encore que dix-sept heures. Je joue encore un peu.',es:'Todavía son las cinco de la tarde. Jugaré un poco más.'},
 'dr1-4-q':{en:'It is already nine p.m. Please take a bath.',de:'Es ist schon einundzwanzig Uhr. Bitte geh baden.',it:'Sono già le ventuno. Per favore, fai il bagno.',fr:'Il est déjà vingt-et-une heures. Prends un bain, s’il te plaît.',es:'Ya son las nueve de la noche. Por favor, báñate.'},
 'dr1-4-a':{en:'It is still nine p.m. I will study a little longer.',de:'Es ist erst einundzwanzig Uhr. Ich lerne noch ein bisschen.',it:'Sono ancora le ventuno. Studio ancora un po’.',fr:'Il n’est encore que vingt-et-une heures. J’étudie encore un peu.',es:'Todavía son las nueve de la noche. Estudiaré un poco más.'},
 'dr2-ex-q':{en:'Have you already made breakfast?',de:'Hast du schon Frühstück gemacht?',it:'Hai già preparato la colazione?',fr:'As-tu déjà préparé le petit-déjeuner ?',es:'¿Ya has preparado el desayuno?'},
 'dr2-ex-a':{en:'No, not yet. I will make it now.',de:'Nein, noch nicht. Ich mache es jetzt.',it:'No, non ancora. Lo preparo adesso.',fr:'Non, pas encore. Je le prépare maintenant.',es:'No, todavía no. Lo preparo ahora.'},
 'dr2-1-q':{en:'Have you already called your friend?',de:'Hast du deinen Freund schon angerufen?',it:'Hai già chiamato il tuo amico?',fr:'As-tu déjà appelé ton ami ?',es:'¿Ya has llamado a tu amigo?'},
 'dr2-1-a':{en:'No, not yet. I will call now.',de:'Nein, noch nicht. Ich rufe jetzt an.',it:'No, non ancora. Chiamo adesso.',fr:'Non, pas encore. J’appelle maintenant.',es:'No, todavía no. Llamo ahora.'},
 'dr2-2-q':{en:'Have you already closed the window?',de:'Hast du das Fenster schon zugemacht?',it:'Hai già chiuso la finestra?',fr:'As-tu déjà fermé la fenêtre ?',es:'¿Ya has cerrado la ventana?'},
 'dr2-2-a':{en:'No, not yet. I will close it now.',de:'Nein, noch nicht. Ich mache es jetzt zu.',it:'No, non ancora. La chiudo adesso.',fr:'Non, pas encore. Je la ferme maintenant.',es:'No, todavía no. La cierro ahora.'},
 'dr2-3-q':{en:'Have you already returned the library book?',de:'Hast du das Buch aus der Bibliothek schon zurückgegeben?',it:'Hai già restituito il libro della biblioteca?',fr:'As-tu déjà rendu le livre de la bibliothèque ?',es:'¿Ya has devuelto el libro de la biblioteca?'},
 'dr2-3-a':{en:'No, not yet. I am going to return it now.',de:'Nein, noch nicht. Ich gehe es jetzt zurückgeben.',it:'No, non ancora. Vado a restituirlo adesso.',fr:'Non, pas encore. Je vais le rendre maintenant.',es:'No, todavía no. Voy a devolverlo ahora.'},
 'dr2-4-q':{en:'Have you already borrowed your classmate’s notebook?',de:'Hast du dir das Heft deines Mitschülers schon geliehen?',it:'Hai già preso in prestito il quaderno del tuo compagno?',fr:'As-tu déjà emprunté le cahier de ton camarade ?',es:'¿Ya has pedido prestado el cuaderno de tu compañero?'},
 'dr2-4-a':{en:'No, not yet. I am going to borrow it now.',de:'Nein, noch nicht. Ich gehe es mir jetzt ausleihen.',it:'No, non ancora. Vado a prenderlo in prestito adesso.',fr:'Non, pas encore. Je vais l’emprunter maintenant.',es:'No, todavía no. Voy a pedirlo prestado ahora.'},
 'dr3-ex-q-1':{en:'You didn’t drink coffee yesterday, did you?',de:'Du hast gestern keinen Kaffee getrunken, oder?',it:'Ieri non hai bevuto il caffè, vero?',fr:'Tu n’as pas bu de café hier, n’est-ce pas ?',es:'Ayer no tomaste café, ¿verdad?'},
 'dr3-ex-q-2':{en:'Have you already drunk it today?',de:'Hast du ihn heute schon getrunken?',it:'L’hai già bevuto oggi?',fr:'En as-tu déjà bu aujourd’hui ?',es:'¿Ya lo has tomado hoy?'},
 'dr3-ex-a':{en:'No, I haven’t drunk it yet.',de:'Nein, ich habe noch keinen getrunken.',it:'No, non l’ho ancora bevuto.',fr:'Non, je n’en ai pas encore bu.',es:'No, todavía no lo he tomado.'},
 'dr3-1-q1':{en:'You didn’t read the newspaper yesterday, did you?',de:'Du hast gestern keine Zeitung gelesen, oder?',it:'Ieri non hai letto il giornale, vero?',fr:'Tu n’as pas lu le journal hier, n’est-ce pas ?',es:'Ayer no leíste el periódico, ¿verdad?'},
 'dr3-1-q2':{en:'Have you already read it today?',de:'Hast du sie heute schon gelesen?',it:'L’hai già letto oggi?',fr:'L’as-tu déjà lu aujourd’hui ?',es:'¿Ya lo has leído hoy?'},
 'dr3-1-a':{en:'No, I haven’t read it yet.',de:'Nein, ich habe sie noch nicht gelesen.',it:'No, non l’ho ancora letto.',fr:'Non, je ne l’ai pas encore lu.',es:'No, todavía no lo he leído.'},
 'dr3-2-q1':{en:'You didn’t walk the dog yesterday, did you?',de:'Du bist gestern nicht mit dem Hund spazieren gegangen, oder?',it:'Ieri non hai portato a spasso il cane, vero?',fr:'Tu n’as pas promené le chien hier, n’est-ce pas ?',es:'Ayer no paseaste al perro, ¿verdad?'},
 'dr3-2-q2':{en:'Have you already done it today?',de:'Hast du es heute schon gemacht?',it:'L’hai già fatto oggi?',fr:'L’as-tu déjà fait aujourd’hui ?',es:'¿Ya lo has hecho hoy?'},
 'dr3-2-a':{en:'No, I haven’t walked it yet.',de:'Nein, ich bin noch nicht spazieren gegangen.',it:'No, non l’ho ancora portato a spasso.',fr:'Non, je ne l’ai pas encore promené.',es:'No, todavía no lo he paseado.'},
 'dr3-3-q1':{en:'You didn’t exercise at the gym yesterday, did you?',de:'Du hast gestern im Fitnessstudio keinen Sport gemacht, oder?',it:'Ieri non ti sei allenato in palestra, vero?',fr:'Tu n’as pas fait de sport à la salle hier, n’est-ce pas ?',es:'Ayer no hiciste ejercicio en el gimnasio, ¿verdad?'},
 'dr3-3-q2':{en:'Have you already done it today?',de:'Hast du es heute schon gemacht?',it:'L’hai già fatto oggi?',fr:'En as-tu déjà fait aujourd’hui ?',es:'¿Ya lo has hecho hoy?'},
 'dr3-3-a':{en:'No, I haven’t exercised yet.',de:'Nein, ich habe noch keinen Sport gemacht.',it:'No, non mi sono ancora allenato.',fr:'Non, je n’en ai pas encore fait.',es:'No, todavía no he hecho ejercicio.'},
 'dr3-4-q1':{en:'You didn’t talk with your family yesterday, did you?',de:'Du hast gestern nicht mit deiner Familie gesprochen, oder?',it:'Ieri non hai parlato con la tua famiglia, vero?',fr:'Tu n’as pas parlé avec ta famille hier, n’est-ce pas ?',es:'Ayer no hablaste con tu familia, ¿verdad?'},
 'dr3-4-q2':{en:'Have you already talked today?',de:'Hast du heute schon gesprochen?',it:'Hai già parlato oggi?',fr:'As-tu déjà parlé aujourd’hui ?',es:'¿Ya has hablado hoy?'},
 'dr3-4-a':{en:'No, I haven’t talked yet.',de:'Nein, ich habe noch nicht gesprochen.',it:'No, non ho ancora parlato.',fr:'Non, je n’ai pas encore parlé.',es:'No, todavía no he hablado.'},
 'dr4-ex-q':{en:'Have you already cleaned your room?',de:'Hast du dein Zimmer schon aufgeräumt?',it:'Hai già pulito la tua stanza?',fr:'As-tu déjà rangé ta chambre ?',es:'¿Ya has limpiado tu habitación?'},
 'dr4-ex-a':{en:'No, I haven’t cleaned it yet.',de:'Nein, ich habe es noch nicht aufgeräumt.',it:'No, non l’ho ancora pulita.',fr:'Non, je ne l’ai pas encore rangée.',es:'No, todavía no la he limpiado.'},
 'dr4-1-q':{en:'Have you already written the report?',de:'Hast du den Bericht schon geschrieben?',it:'Hai già scritto la relazione?',fr:'As-tu déjà écrit le rapport ?',es:'¿Ya has escrito el informe?'},
 'dr4-1-a':{en:'No, I haven’t written it yet.',de:'Nein, ich habe ihn noch nicht geschrieben.',it:'No, non l’ho ancora scritta.',fr:'Non, je ne l’ai pas encore écrit.',es:'No, todavía no lo he escrito.'},
 'dr4-2-q':{en:'Have you already washed the T-shirt?',de:'Hast du das T-Shirt schon gewaschen?',it:'Hai già lavato la maglietta?',fr:'As-tu déjà lavé le t-shirt ?',es:'¿Ya has lavado la camiseta?'},
 'dr4-2-a':{en:'No, I haven’t washed it yet.',de:'Nein, ich habe es noch nicht gewaschen.',it:'No, non l’ho ancora lavata.',fr:'Non, je ne l’ai pas encore lavé.',es:'No, todavía no la he lavado.'},
 'dr4-3-q':{en:'Have you already memorized katakana?',de:'Hast du Katakana schon auswendig gelernt?',it:'Hai già imparato i katakana?',fr:'As-tu déjà mémorisé les katakana ?',es:'¿Ya has memorizado los katakana?'},
 'dr4-3-a':{en:'No, I haven’t memorized them yet.',de:'Nein, ich habe sie noch nicht auswendig gelernt.',it:'No, non li ho ancora imparati.',fr:'Non, je ne les ai pas encore mémorisés.',es:'No, todavía no los he memorizado.'},
 'dr4-4-q':{en:'Have you already started your homework?',de:'Hast du schon mit den Hausaufgaben angefangen?',it:'Hai già iniziato i compiti?',fr:'As-tu déjà commencé tes devoirs ?',es:'¿Ya has empezado los deberes?'},
 'dr4-4-a':{en:'No, I haven’t started it yet.',de:'Nein, ich habe noch nicht damit angefangen.',it:'No, non li ho ancora iniziati.',fr:'Non, je ne les ai pas encore commencés.',es:'No, todavía no los he empezado.'},
 'dr5-ex-q':{en:'Did you see that movie?',de:'Hast du diesen Film gesehen?',it:'Hai visto quel film?',fr:'As-tu vu ce film ?',es:'¿Viste esa película?'},
 'dr5-ex-a':{en:'No, I haven’t seen it.',de:'Nein, ich habe ihn nicht gesehen.',it:'No, non l’ho visto.',fr:'Non, je ne l’ai pas vu.',es:'No, no la he visto.'},
 'dr5-1-q':{en:'Did you cut your hair?',de:'Hast du dir die Haare geschnitten?',it:'Ti sei tagliato i capelli?',fr:'T’es-tu coupé les cheveux ?',es:'¿Te cortaste el pelo?'},
 'dr5-1-a':{en:'No, I haven’t cut it.',de:'Nein, ich habe sie nicht geschnitten.',it:'No, non li ho tagliati.',fr:'Non, je ne me les suis pas coupés.',es:'No, no me lo he cortado.'},
 'dr5-2-q':{en:'Did you forget the test day?',de:'Hast du den Prüfungstag vergessen?',it:'Hai dimenticato il giorno dell’esame?',fr:'As-tu oublié le jour de l’examen ?',es:'¿Olvidaste el día del examen?'},
 'dr5-2-a':{en:'No, I haven’t forgotten it.',de:'Nein, ich habe ihn nicht vergessen.',it:'No, non l’ho dimenticato.',fr:'Non, je ne l’ai pas oublié.',es:'No, no lo he olvidado.'},
 'dr5-3-q':{en:'Did you buy the concert ticket?',de:'Hast du das Konzertticket gekauft?',it:'Hai comprato il biglietto del concerto?',fr:'As-tu acheté le billet de concert ?',es:'¿Compraste la entrada del concierto?'},
 'dr5-3-a':{en:'No, I haven’t bought it.',de:'Nein, ich habe es nicht gekauft.',it:'No, non l’ho comprato.',fr:'Non, je ne l’ai pas acheté.',es:'No, no la he comprado.'},
 'dr5-4-q':{en:'Did you bring your textbook to school today?',de:'Hast du heute dein Lehrbuch mit in die Schule gebracht?',it:'Hai portato il libro di testo a scuola oggi?',fr:'As-tu apporté ton manuel à l’école aujourd’hui ?',es:'¿Trajiste tu libro de texto a la escuela hoy?'},
 'dr5-4-a':{en:'No, I haven’t brought it.',de:'Nein, ich habe es nicht mitgebracht.',it:'No, non l’ho portato.',fr:'Non, je ne l’ai pas apporté.',es:'No, no lo he traído.'}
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


W('this','これ','これ','kore','this');
W('test','テスト','テスト','tesuto','test');
W('mou','もう','もう','mō','already');
W('mada_still','まだ','まだ','mada','only');
W('mada_notyet','まだ','まだ','mada','not yet');
W('mouchotto','もうちょっと','もうちょっと','mō chotto','a little longer');
W('ima','今','いま','ima','now');
W('kinou','きのう','きのう','kinō','yesterday');
W('kyou','今日','きょう','kyō','today');
W('iie','いいえ','いいえ','iie','no');
W('ano','あの','あの','ano','that');
W('hachiji','八時','はちじ','hachiji','8 o\'clock');
W('hachijihan','八時半','はちじはん','hachijihan','8:30');
W('juuniji','十二時','じゅうにじ','jūniji','12 o\'clock');
W('juushichiji','五時','ごじ','goji','5 p.m.');
W('nijuuichiji','九時','くじ','kuji','9 p.m.');
W('hirugohan','ひるごはん','ひるごはん','hirugohan','lunch');
W('uchi','うち','うち','uchi','home');
W('ofuro','おふろ','おふろ','ofuro','bath');
W('asagohan','あさごはん','あさごはん','asagohan','breakfast');
W('tomodachi','友だち','ともだち','tomodachi','friend');
W('mado','まど','まど','mado','window');
W('toshokan_book','としょかんの本','としょかんのほん','toshokan no hon','library book');
W('classmate_note','クラスメートのノート','クラスメートのノート','kurasumēto no nōto','classmate\'s notebook');
W('coffee','コーヒー','コーヒー','kōhī','coffee');
W('shinbun','新聞','しんぶん','shinbun','newspaper');
W('inu_sanpo','いぬのさんぽ','いぬのさんぽ','inu no sanpo','dog walk');
W('gym','ジム','ジム','jimu','gym');
W('undou_n','うんどう','うんどう','undō','exercise');
W('kazoku','かぞく','かぞく','kazoku','family');
W('heya','へや','へや','heya','room');
W('report','レポート','レポート','repōto','report');
W('tshirt','Ｔシャツ','Ｔシャツ','tīshatsu','T-shirt');
W('katakana','カタカナ','カタカナ','katakana','katakana');
W('shukudai','しゅくだい','しゅくだい','shukudai','homework');
W('eiga','えいが','えいが','eiga','movie');
W('ano_eiga','あのえいが','あのえいが','ano eiga','that movie');
W('kami','かみ','かみ','kami','hair');
W('test_day','テストの日','テストのひ','tesuto no hi','test day');
W('concert_ticket','コンサートのチケット','コンサートのチケット','konsāto no chiketto','concert ticket');
W('gakkou','学校','がっこう','gakkō','school');
W('kyoukasho','きょうかしょ','きょうかしょ','kyōkasho','textbook');
W('okiru','おきる','おきる','okiru','wake up');
W('neru','ねる','ねる','neru','sleep');
W('dekakeru','出かける','でかける','dekakeru','go out');
W('ie_ni_iru','家にいる','いえにいる','ie ni iru','stay home');
W('taberu','食べる','たべる','taberu','eat');
W('shigoto_suru','仕事する','しごとする','shigoto suru','work');
W('kaeru','帰る','かえる','kaeru','go home');
W('asobu','あそぶ','あそぶ','asobu','hang out');
W('hairu','入る','はいる','hairu','enter');
W('benkyou_suru','勉強する','べんきょうする','benkyō suru','study');
W('tsukuru','作る','つくる','tsukuru','make');
W('denwa_suru','電話する','でんわする','denwa suru','make a call');
W('shimeru','しめる','しめる','shimeru','close');
W('kaesu','かえす','かえす','kaesu','return');
W('iku','行く','いく','iku','go');
W('kariru','かりる','かりる','kariru','borrow');
W('nomu','飲む','のむ','nomu','drink');
W('yomu','読む','よむ','yomu','read');
W('suru','する','する','suru','do');
W('sanpo_suru','さんぽする','さんぽする','sanpo suru','take a walk');
W('undou_suru','うんどうする','うんどうする','undō suru','do exercise');
W('hanasu','話す','はなす','hanasu','talk');
W('souji_suru','そうじする','そうじする','sōji suru','clean');
W('kaku','書く','かく','kaku','write');
W('sentaku_suru','せんたくする','せんたくする','sentaku suru','do laundry');
W('oboeru','おぼえる','おぼえる','oboeru','memorize');
W('hajimeru','はじめる','はじめる','hajimeru','start');
W('miru','見る','みる','miru','watch');
W('kiru','きる','きる','kiru','cut');
W('wasureru','わすれる','わすれる','wasureru','forget');
W('kau','かう','かう','kau','buy');
W('mottekuru','もってくる','もってくる','motte kuru','bring');

const dictionary=[
 ['八時半','はちじはん'],['八時','はちじ'],['十二時','じゅうにじ'],['五時','ごじ'],['九時','くじ'],
 ['出かける','でかける'],['出かけ','でかけ'],['家にいる','いえにいる'],['家にいま','いえにいま'],
 ['食べる','たべる'],['食べ','たべ'],['仕事する','しごとする'],['仕事し','しごとし'],
 ['帰る','かえる'],['帰っ','かえっ'],['帰り','かえり'],['入る','はいる'],['入っ','はいっ'],['入り','はいり'],
 ['勉強する','べんきょうする'],['勉強し','べんきょうし'],['作る','つくる'],['作っ','つくっ'],['作り','つくり'],
 ['電話する','でんわする'],['電話し','でんわし'],['行く','いく'],['行っ','いっ'],['行き','いき'],
 ['飲む','のむ'],['飲ん','のん'],['飲み','のみ'],['飲ま','のま'],
 ['読む','よむ'],['読ん','よん'],['読み','よみ'],['読ま','よま'],
 ['話す','はなす'],['話し','はなし'],['話さ','はなさ'],['書く','かく'],['書い','かい'],['書き','かき'],['書か','かか'],
 ['見る','みる'],['見','み'],['友だち','ともだち'],['新聞','しんぶん'],['の本','のほん'],['の日','のひ'],['今日','きょう'],['今','いま'],['学校','がっこう']
];
const JA_FILLER_PREFIX_RE = new RegExp(
 '^(?:(?:'+[...DrillAnswer.SPEECH_FILLERS.ja].sort((a,b)=>b.length-a.length).join('|')+')[、,。.?？!！\s]*)+'
);
function leadingFillerLength(text){
 const match=String(text??'').normalize('NFKC').match(JA_FILLER_PREFIX_RE);
 return match?Array.from(match[0]).length:0;
}
function displayKana(text){let value=String(text);for(const [k,h] of dictionary)value=value.split(k).join(h);return value;}
const comparisonReadings=[
 ['八時半','8じはん'],['八時','8じ'],['十二時','12じ'],['五時','17じ'],['十七時','17じ'],['九時','21じ'],['二十一時','21じ'],
 ['8時半','8じはん'],['8時','8じ'],['12時','12じ'],['5時','17じ'],['17時','17じ'],['9時','21じ'],['21時','21じ'],
 ['はちじはん','8じはん'],['はちじ','8じ'],['じゅうにじ','12じ'],['ごじ','17じ'],['じゅうしちじ','17じ'],['くじ','21じ'],['にじゅういちじ','21じ'],
 ['時','じ'],['半','はん'],
 ['出かけ','でかけ'],['仕事','しごと'],['勉強','べんきょう'],['電話','でんわ'],
 ['作っ','つくっ'],['作り','つくり'],['作る','つくる'],
 ['読ま','よま'],['読み','よみ'],['読ん','よん'],['読む','よむ'],
 ['話さ','はなさ'],['話し','はなし'],['話す','はなす'],
 ['書か','かか'],['書き','かき'],['書い','かい'],['書く','かく'],
 ['食べ','たべ'],['食べる','たべる'],
 ['見','み'],['入っ','はいっ'],['入り','はいり'],['入る','はいる'],['家に','うちに'],['家へ','うちへ'],['行っ','いっ'],['行き','いき'],['行く','いく'],
 ['の本','のほん'],['の日','のひ'],['今日','きょう'],['今','いま'],['学校','がっこう'],['新聞','しんぶん'],['友だち','ともだち'],
 ['クラスメイト','くらすめーと'],['ティーシャツ','Tシャツ'],['紙','かみ'],['片仮名','かたかな']
];
const DR23A_KAISHI_RE=/開始に(?=[\s、,]*?(?:行|い)(?:き|く|っ|け|か))/gu;
const DR42_SENTAKU_RE=/選択/gu;
function normalizeRowSttDisplay(text,rowId){
 const value=String(text??'');
 if(rowId==='dr2-3-a')return value.replace(DR23A_KAISHI_RE,'かえしに');
 if(rowId==='dr4-2-q'||rowId==='dr4-2-a')return value.replace(DR42_SENTAKU_RE,'せんたく');
 return value;
}
function comparisonKana(text){let value=DrillAnswer.normalizeJapaneseReadings(text);for(const [k,h] of comparisonReadings)value=value.split(k).join(h);return value;}
function hira(text){return comparisonKana(String(text).normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text,style){
 const value=DrillAnswer.stripSpeechFillers(hira(text).replace(/[\[\]⊖]/g,'').replace(/(?![?？])[\p{P}\p{Z}\s]/gu,''),'ja');
 return style==='informal'?value:value.replace(/(?<!か)(?:よね|よ|ね)(?=[?？]?$)/u,'');
}
function normalizeAnswerToken(text,r){
 let value=normalizeRowSttDisplay(text,r?.id);
 if(r?.style==='formal'&&String(r.id||'').startsWith('dr1-'))value=value.replace(/ですよ/gu,'です').replace(/(ます|だ|る|た)よ(?=[、,。．.!！?？\s]|$)/gu,'$1');
 return normalizeToken(value,r?.style);
}
function normalize(text){return normalizeToken(text);}

const sections=[
 {
  title:'Drill 1: もう vs まだ — Already vs. Still Only',
  instruction:'Use もう for already at the time, and まだ for still only at that time.',
  example:[
    {id:'dr1-ex-q',kind:'Q',qa:'question',cueIds:['mou','hachiji','okiru'],cueMarkup:'[もう] / 八時 / おきる',model:'[もう]、八時ですよ。おきてください。',answerRule:{type:'exact',accepted:['もう、八時ですよ。おきてください。','もう、八時です。おきてください。']}},
    {id:'dr1-ex-a',kind:'A',qa:'answer',cueIds:['mada_still','hachiji','mouchotto','neru'],cueMarkup:'[まだ] / 八時 / もうちょっと / ねる',model:'[まだ]、八時です。もうちょっと、ねます。',answerRule:{type:'exact',accepted:['まだ、八時です。もうちょっと、ねます。']}}
   ],
  cards:[
   [
    {id:'dr1-1-q',kind:'Q',qa:'question',cueIds:['mou','hachijihan','dekakeru'],model:'もう、八時半ですよ。出かけてください。',answerRule:{type:'exact',accepted:['もう、八時半ですよ。出かけてください。','もう、八時半です。出かけてください。']}},
    {id:'dr1-1-a',kind:'A',qa:'answer',cueIds:['mada_still','hachijihan','mouchotto','ie_ni_iru'],model:'まだ、八時半です。もうちょっと、家にいます。',answerRule:{type:'exact',accepted:['まだ、八時半です。もうちょっと、家にいます。','まだ、八時半です。もうちょっと、いえにいます。']}}
   ],
   [
    {id:'dr1-2-q',kind:'Q',qa:'question',cueIds:['mou','juuniji','hirugohan','taberu'],model:'もう、十二時ですよ。ひるごはんを、食べてください。',answerRule:{type:'exact',accepted:['もう、十二時ですよ。ひるごはんを、食べてください。','もう、十二時です。ひるごはんを、食べてください。']}},
    {id:'dr1-2-a',kind:'A',qa:'answer',cueIds:['mada_still','juuniji','mouchotto','shigoto_suru'],model:'まだ、十二時です。もうちょっと、仕事します。',answerRule:{type:'exact',accepted:['まだ、十二時です。もうちょっと、仕事します。']}}
   ],
   [
    {id:'dr1-3-q',kind:'Q',qa:'question',cueIds:['mou','juushichiji','uchi','kaeru'],destinationParticles:['うちに'],model:'もう、五時ですよ。うちに、帰ってください。',answerRule:{type:'exact',accepted:['もう、五時ですよ。うちに、帰ってください。','もう、五時です。うちに、帰ってください。']}},
    {id:'dr1-3-a',kind:'A',qa:'answer',cueIds:['mada_still','juushichiji','mouchotto','asobu'],model:'まだ、五時です。もうちょっと、あそびます。',answerRule:{type:'exact',accepted:['まだ、五時です。もうちょっと、あそびます。']}}
   ],
   [
    {id:'dr1-4-q',kind:'Q',qa:'question',cueIds:['mou','nijuuichiji','ofuro','hairu'],model:'もう、九時ですよ。おふろに、入ってください。',answerRule:{type:'exact',accepted:['もう、九時ですよ。おふろに、入ってください。','もう、九時です。おふろに、入ってください。']}},
    {id:'dr1-4-a',kind:'A',qa:'answer',cueIds:['mada_still','nijuuichiji','mouchotto','benkyou_suru'],model:'まだ、九時です。もうちょっと、勉強します。',answerRule:{type:'exact',accepted:['まだ、九時です。もうちょっと、勉強します。']}}
   ]
  ]
 },
 {
  title:'Drill 2: もう〜ましたか / まだです',
  instruction:'Use もう to ask if something is already done. Use まだです to say it is not done yet.',
  example:[
    {id:'dr2-ex-q',kind:'Q',qa:'question',question:true,cueIds:['mou','asagohan','tsukuru'],cueMarkup:'[もう] / あさごはん / 作る',model:'[もう]、あさごはんを、作りましたか。',answerRule:{type:'exact',accepted:['もう、あさごはんを、作りましたか。']}},
    {id:'dr2-ex-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','tsukuru'],cueMarkup:'いいえ / [まだ] / 今 / 作る',model:'いいえ、[まだです]。今、作ります。',answerRule:{type:'exact',accepted:['いいえ、まだです。今、作ります。']}}
   ],
  cards:[
   [
    {id:'dr2-1-q',kind:'Q',qa:'question',question:true,cueIds:['mou','tomodachi','denwa_suru'],model:'もう、友だちに、電話しましたか。',answerRule:{type:'exact',accepted:['もう、友だちに、電話しましたか。']}},
    {id:'dr2-1-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','denwa_suru'],model:'いいえ、まだです。今、電話します。',answerRule:{type:'exact',accepted:['いいえ、まだです。今、電話します。']}}
   ],
   [
    {id:'dr2-2-q',kind:'Q',qa:'question',question:true,cueIds:['mou','mado','shimeru'],model:'もう、まどを、しめましたか。',answerRule:{type:'exact',accepted:['もう、まどを、しめましたか。']}},
    {id:'dr2-2-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','shimeru'],model:'いいえ、まだです。今、しめます。',answerRule:{type:'exact',accepted:['いいえ、まだです。今、しめます。']}}
   ],
   [
    {id:'dr2-3-q',kind:'Q',qa:'question',question:true,cueIds:['mou','toshokan_book','kaesu'],model:'もう、としょかんの本を、かえしましたか。',answerRule:{type:'exact',accepted:['もう、としょかんの本を、かえしましたか。']}},
    {id:'dr2-3-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','kaesu','iku'],model:'いいえ、まだです。今、かえしに行きます。',answerRule:{type:'exact',accepted:['いいえ、まだです。今、かえしに行きます。']}}
   ],
   [
    {id:'dr2-4-q',kind:'Q',qa:'question',question:true,cueIds:['mou','classmate_note','kariru'],model:'もう、クラスメートのノートを、かりましたか。',answerRule:{type:'exact',accepted:['もう、クラスメートのノートを、かりましたか。']}},
    {id:'dr2-4-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','ima','kariru','iku'],model:'いいえ、まだです。今、かりに行きます。',answerRule:{type:'exact',accepted:['いいえ、まだです。今、かりに行きます。']}}
   ]
  ]
 },
 {
  title:'Drill 3: Vませんでした (Past) vs Vていません (ているPresent)',
  instruction:'Use Vませんでした for yesterday and まだVていません for something not done today.',
  example:[
    {id:'dr3-ex-q',kind:'Q',qa:'question',question:true,clauseKinds:['confirmation','question'],compactSep:true,negCueIndex:2,cueIds:['kinou','coffee','nomu','kyou','mou','nomu'],cueMarkup:'きのう/コーヒー/飲む[⊖]/今日/[もう]/飲む',model:'きのう、コーヒーを、飲み[ませんでした]ね。今日は、[もう]、飲みましたか。',answerRule:{type:'exact',accepted:['きのう、コーヒーを、飲みませんでしたね。今日は、もう、飲みましたか。']}},
    {id:'dr3-ex-a',kind:'A',qa:'answer',compactSep:true,negCueLast:true,cueIds:['iie','mada_notyet','nomu'],cueMarkup:'いいえ/[まだ]/飲む[⊖]',model:'いいえ、[まだ]、飲ん[でいません]。',answerRule:{type:'exact',accepted:['いいえ、まだ、飲んでいません。','いいえ、まだ、飲んでません。','いいえ、まだです。','まだです。']}}
   ],
  cards:[
   [
    {id:'dr3-1-q1',kind:'Q',qa:'question',question:true,confirmation:true,compactSep:true,negCueIndex:2,cueIds:['kinou','shinbun','yomu'],cueMarkup:'きのう/新聞/読む⊖',model:'きのう、新聞を、読みませんでしたね。',answerRule:{type:'exact',accepted:['きのう、新聞を、読みませんでしたね。']}},
    {id:'dr3-1-q2',kind:'',kindSpacer:'Q',copyKind:'Q',qa:'question',question:true,compactSep:true,cueIds:['kyou','mou','yomu'],cueMarkup:'今日/もう/読む',model:'今日は、もう、読みましたか。',answerRule:{type:'exact',accepted:['今日は、もう、読みましたか。']}},
    {id:'dr3-1-a',kind:'A',qa:'answer',compactSep:true,negCueLast:true,cueIds:['iie','mada_notyet','yomu'],cueMarkup:'いいえ/まだ/読む⊖',model:'いいえ、まだ、読んでいません。',answerRule:{type:'exact',accepted:['いいえ、まだ、読んでいません。','いいえ、まだ、読んでません。','いいえ、まだです。','まだです。']}}
   ],
   [
    {id:'dr3-2-q1',kind:'Q',qa:'question',question:true,confirmation:true,compactSep:true,negCueIndex:2,cueIds:['kinou','inu_sanpo','suru'],cueMarkup:'きのう/いぬのさんぽ/する⊖',model:'きのう、いぬのさんぽを、しませんでしたね。',answerRule:{type:'exact',accepted:['きのう、いぬのさんぽを、しませんでしたね。']}},
    {id:'dr3-2-q2',kind:'',kindSpacer:'Q',copyKind:'Q',qa:'question',question:true,compactSep:true,cueIds:['kyou','mou','suru'],cueMarkup:'今日/もう/する',model:'今日は、もう、しましたか。',answerRule:{type:'exact',accepted:['今日は、もう、しましたか。']}},
    {id:'dr3-2-a',kind:'A',qa:'answer',compactSep:true,negCueLast:true,cueIds:['iie','mada_notyet','sanpo_suru'],cueMarkup:'いいえ/まだ/さんぽする⊖',model:'いいえ、まだ、さんぽしていません。',answerRule:{type:'exact',accepted:['いいえ、まだ、さんぽしていません。','いいえ、まだ、さんぽしてません。','いいえ、まだです。','まだです。']}}
   ],
   [
    {id:'dr3-3-q1',kind:'Q',qa:'question',question:true,confirmation:true,compactSep:true,negCueIndex:2,cueIds:['kinou','gym','undou_suru'],cueMarkup:'きのう/ジム/うんどうする⊖',model:'きのう、ジムで、うんどうしませんでしたね。',answerRule:{type:'exact',accepted:['きのう、ジムで、うんどうしませんでしたね。','きのう、ジムで、うんどうを、しませんでしたね。']}},
    {id:'dr3-3-q2',kind:'',kindSpacer:'Q',copyKind:'Q',qa:'question',question:true,compactSep:true,cueIds:['kyou','mou','suru'],cueMarkup:'今日/もう/する',model:'今日は、もう、しましたか。',answerRule:{type:'exact',accepted:['今日は、もう、しましたか。']}},
    {id:'dr3-3-a',kind:'A',qa:'answer',compactSep:true,negCueLast:true,cueIds:['iie','mada_notyet','undou_suru'],cueMarkup:'いいえ/まだ/うんどうする⊖',model:'いいえ、まだ、うんどうしていません。',answerRule:{type:'exact',accepted:['いいえ、まだ、うんどうしていません。','いいえ、まだ、うんどうをしていません。','いいえ、まだ、うんどうしてません。','いいえ、まだ、うんどうをしてません。','いいえ、まだです。','まだです。']}}
   ],
   [
    {id:'dr3-4-q1',kind:'Q',qa:'question',question:true,confirmation:true,compactSep:true,negCueIndex:2,cueIds:['kinou','kazoku','hanasu'],cueMarkup:'きのう/かぞく/話す⊖',model:'きのう、かぞくと、話しませんでしたね。',answerRule:{type:'exact',accepted:['きのう、かぞくと、話しませんでしたね。']}},
    {id:'dr3-4-q2',kind:'',kindSpacer:'Q',copyKind:'Q',qa:'question',question:true,compactSep:true,cueIds:['kyou','mou','hanasu'],cueMarkup:'今日/もう/話す',model:'今日は、もう、話しましたか。',answerRule:{type:'exact',accepted:['今日は、もう、話しましたか。']}},
    {id:'dr3-4-a',kind:'A',qa:'answer',compactSep:true,negCueLast:true,cueIds:['iie','mada_notyet','hanasu'],cueMarkup:'いいえ/まだ/話す⊖',model:'いいえ、まだ、話していません。',answerRule:{type:'exact',accepted:['いいえ、まだ、話していません。','いいえ、まだ、話してません。','いいえ、まだです。','まだです。']}}
   ]
  ]
 },
 {
  title:'Drill 4: Vましたか？ / まだVていません',
  instruction:'Ask if someone has done something. Answer まだVていません if they have not done it yet.',
  example:[
    {id:'dr4-ex-q',kind:'Q',qa:'question',question:true,cueIds:['mou','heya','souji_suru'],cueMarkup:'[もう] / へや / そうじする',model:'[もう]、へやを、そうじしましたか。',answerRule:{type:'exact',accepted:['もう、へやを、そうじしましたか。']}},
    {id:'dr4-ex-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','souji_suru'],cueMarkup:'いいえ / [まだ] / そうじする',model:'いいえ、[まだ]、そうじし[ていません]。',answerRule:{type:'exact',accepted:['いいえ、まだ、そうじしていません。','いいえ、まだ、そうじしてません。','いいえ、まだです。','まだです。']}}
   ],
  cards:[
   [
    {id:'dr4-1-q',kind:'Q',qa:'question',question:true,cueIds:['mou','report','kaku'],model:'もう、レポートを、書きましたか。',answerRule:{type:'exact',accepted:['もう、レポートを、書きましたか。']}},
    {id:'dr4-1-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','kaku'],model:'いいえ、まだ、書いていません。',answerRule:{type:'exact',accepted:['いいえ、まだ、書いていません。','いいえ、まだ、書いてません。','いいえ、まだです。','まだです。']}}
   ],
   [
    {id:'dr4-2-q',kind:'Q',qa:'question',question:true,cueIds:['mou','tshirt','sentaku_suru'],model:'もう、Ｔシャツを、せんたくしましたか。',answerRule:{type:'exact',accepted:['もう、Ｔシャツを、せんたくしましたか。']}},
    {id:'dr4-2-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','sentaku_suru'],model:'いいえ、まだ、せんたくしていません。',answerRule:{type:'exact',accepted:['いいえ、まだ、せんたくしていません。','いいえ、まだ、せんたくしてません。','いいえ、まだです。','まだです。']}}
   ],
   [
    {id:'dr4-3-q',kind:'Q',qa:'question',question:true,cueIds:['mou','katakana','oboeru'],model:'もう、カタカナを、おぼえましたか。',answerRule:{type:'exact',accepted:['もう、カタカナを、おぼえましたか。']}},
    {id:'dr4-3-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','oboeru'],model:'いいえ、まだ、おぼえていません。',answerRule:{type:'exact',accepted:['いいえ、まだ、おぼえていません。','いいえ、まだ、おぼえてません。','いいえ、まだです。','まだです。']}}
   ],
   [
    {id:'dr4-4-q',kind:'Q',qa:'question',question:true,cueIds:['mou','shukudai','hajimeru'],model:'もう、しゅくだいを、はじめましたか。',answerRule:{type:'exact',accepted:['もう、しゅくだいを、はじめましたか。']}},
    {id:'dr4-4-a',kind:'A',qa:'answer',cueIds:['iie','mada_notyet','hajimeru'],model:'いいえ、まだ、はじめていません。',answerRule:{type:'exact',accepted:['いいえ、まだ、はじめていません。','いいえ、まだ、はじめてません。','いいえ、まだです。','まだです。']}}
   ]
  ]
 },
 {
  title:'Drill 5: Without もう / まだ',
  instruction:'Use 〜ていません to describe something that has not happened or is still not the case.',
  example:[
    {id:'dr5-ex-q',kind:'Q',qa:'question',question:true,cueIds:['ano_eiga','miru'],model:'あのえいがを、見ましたか。',answerRule:{type:'exact',accepted:['あのえいがを、見ましたか。']}},
    {id:'dr5-ex-a',kind:'A',qa:'answer',cueIds:['iie','miru'],model:'いいえ、見[ていません]。',answerRule:{type:'exact',accepted:['いいえ、見ていません。','いいえ、見てません。']}}
   ],
  cards:[
   [
    {id:'dr5-1-q',kind:'Q',qa:'question',question:true,cueIds:['kami','kiru'],model:'かみを、きりましたか。',answerRule:{type:'exact',accepted:['かみを、きりましたか。']}},
    {id:'dr5-1-a',kind:'A',qa:'answer',cueIds:['iie','kiru'],model:'いいえ、きっていません。',answerRule:{type:'exact',accepted:['いいえ、きっていません。','きっていません。','切っていません。','いいえ、きってません。','きってません。','切ってません。']}}
   ],
   [
    {id:'dr5-2-q',kind:'Q',qa:'question',question:true,cueIds:['test_day','wasureru'],model:'テストの日を、わすれましたか。',answerRule:{type:'exact',accepted:['テストの日を、わすれましたか。']}},
    {id:'dr5-2-a',kind:'A',qa:'answer',cueIds:['iie','wasureru'],model:'いいえ、わすれていません。',answerRule:{type:'exact',accepted:['いいえ、わすれていません。','わすれていません。','忘れていません。','いいえ、わすれてません。','わすれてません。','忘れてません。']}}
   ],
   [
    {id:'dr5-3-q',kind:'Q',qa:'question',question:true,cueIds:['concert_ticket','kau'],model:'コンサートの、チケットを、かいましたか。',answerRule:{type:'exact',accepted:['コンサートの、チケットを、かいましたか。']}},
    {id:'dr5-3-a',kind:'A',qa:'answer',cueIds:['iie','kau'],model:'いいえ、かっていません。',answerRule:{type:'exact',accepted:['いいえ、かっていません。','かっていません。','買っていません。','まだ買っていません。','まだかっていません。','いいえ、まだ買っていません。','いいえ、かってません。','かってません。','買ってません。','まだ買ってません。','まだかってません。','いいえ、まだ買ってません。']}}
   ],
   [
    {id:'dr5-4-q',kind:'Q',qa:'question',question:true,cueIds:['kyou','gakkou','kyoukasho','mottekuru'],destinationParticles:['学校に'],model:'今日、学校に、きょうかしょを、もってきましたか。',answerRule:{type:'exact',accepted:['今日、学校に、きょうかしょを、もってきましたか。']}},
    {id:'dr5-4-a',kind:'A',qa:'answer',cueIds:['iie','mottekuru'],model:'いいえ、もってきていません。',answerRule:{type:'exact',accepted:['いいえ、もってきていません。','もってきていません。','持ってきていません。','いいえ、もってきてません。','もってきてません。','持ってきてません。']}}
   ]
  ]
 }
];

const P96_PLAIN_REPLACEMENTS = [
 ['飲みませんでしたね。','飲まなかった。'],['飲み[ませんでした]ね。','飲まなかった。'],['読みませんでしたね。','読まなかった。'],['話しませんでしたね。','話さなかった。'],['しませんでしたね。','しなかった。'],
 ['飲みましたか。','飲んだ？'],['読みましたか。','読んだ？'],['しましたか。','した？'],['話しましたか。','話した？'],
 ['作りましたか。','作った？'],['電話しましたか。','電話した？'],['しめましたか。','しめた？'],['かえしましたか。','かえした？'],['かりましたか。','かりた？'],
 ['そうじしましたか。','そうじした？'],['書きましたか。','書いた？'],['せんたくしましたか。','せんたくした？'],['おぼえましたか。','おぼえた？'],['はじめましたか。','はじめた？'],
 ['見ましたか。','見た？'],['きりましたか。','きった？'],['わすれましたか。','わすれた？'],['かいましたか。','かった？'],['もってきましたか。','もってきた？'],
 ['おきてください。','おきて。'],['出かけてください。','出かけて。'],['食べてください。','食べて。'],['帰ってください。','帰って。'],['入ってください。','入って。'],
 ['ねます。','ねる。'],['家にいます。','家にいる。'],['いえにいます。','いえにいる。'],['仕事します。','仕事する。'],['あそびます。','あそぶ。'],['勉強します。','勉強する。'],
 ['作ります。','作る。'],['電話します。','電話する。'],['しめます。','しめる。'],['かえしに行きます。','かえしに行く。'],['かりに行きます。','かりに行く。'],
 ['飲んでいません。','飲んでいない。'],['飲ん[でいません]。','飲ん[でいない]。'],['読んでいません。','読んでいない。'],['さんぽしていません。','さんぽしていない。'],
 ['うんどうしていません。','うんどうしていない。'],['話していません。','話していない。'],['そうじし[ていません]。','そうじし[ていない]。'],['書いていません。','書いていない。'],
 ['せんたくしていません。','せんたくしていない。'],['おぼえていません。','おぼえていない。'],['はじめていません。','はじめていない。'],
 ['見[ていません]。','見[ていない]。'],['きっていません。','きっていない。'],['わすれていません。','わすれていない。'],['かっていません。','かっていない。'],['もってきていません。','もってきていない。'],['ていません。','ていない。'],['でいません。','でいない。'],
 ['八時ですよ。','八時だ。'],['八時です。','八時だ。'],['八時半ですよ。','八時半だ。'],['八時半です。','八時半だ。'],['十二時ですよ。','十二時だ。'],['十二時です。','十二時だ。'],['五時ですよ。','五時だ。'],['五時です。','五時だ。'],['九時ですよ。','九時だ。'],['九時です。','九時だ。'],
 ['[まだです]。','[まだだ]。'],['まだです。','まだだ。']
];

function applyPlainReplacements(text){
 let v=String(text||'');
 for(const [a,b] of P96_PLAIN_REPLACEMENTS) v=v.split(a).join(b);
 return v;
}
function applyCasualEndParticles(spec,body){
 const id=String(spec?.id||'');
 if(id.startsWith('dr1-')){
  body=body.replace(/(\[(?:もう|まだ)\]|(?:もう|まだ))、([^。]*?だ)。/u,'$1、$2よ。');
 }else if(id.startsWith('dr2-')&&!spec.question&&spec.qa==='answer'){
  body=body.replace(/\[?まだだ\]?。/u,'まだだよ。');
  body=body.replace(/今、([^。]+)。$/u,'今、$1ね。');
 }
 return body;
}
function styledModelText(spec,style=speechStyle){
 const source=String(spec?.model||'');
 if(style==='formal'||!source)return source;
 let body=applyPlainReplacements(source);
 if(style==='casual'){
  body=body.replace(/(?:飲ま|読ま|し|話さ)なかった。/u,m=>m.slice(0,-1)+'ね。');
  body=body.replace(/([てで])(\[?)い(ない|る|た|なかった)/u,'$1$2$3');
  body=body.replace(/^いいえ[、,]?/u,'ううん、');
  body=body.replace(/(?<!何)を(、?)(?=食べ|作|しめ|かえし|かり|飲|読|し|そうじ|書|せんたく|おぼえ|はじめ|見|きっ|わすれ|かっ|もって)/u,'$1');
  body=applyCasualEndParticles(spec,body);
  if(!spec.question && !/(?:おきて|出かけて|食べて|帰って|入って)。$/u.test(body) && !body.endsWith('ね。')){
   body=body.replace(/。$/u,'よ。');
  }
  return body;
 }
 body=body.replace(/^いいえ[、,]?/u,String(spec?.id||'').startsWith('dr5-')?'いや、':'');
 if(spec.question&&!spec.confirmation&&style==='informal')body=body.replace(/(?<!か)(?=？)/gu,'か');
 return body;
}
function styledCandidate(candidate,style,spec){
 let value=String(candidate||'');
 if(style==='formal')return value;
 value=applyPlainReplacements(value);
 if(style==='casual'){
  value=value.replace(/(?:飲ま|読ま|し|話さ)なかった。/u,m=>m.slice(0,-1)+'ね。');
  value=value.replace(/([てで])い(ない|る|た|なかった)([。？]?)/u,'$1$2$3');
  value=value.replace(/^いいえ[、,]?/u,'ううん、');
  value=applyCasualEndParticles(spec,value);
  if(!spec.question && !/(?:おきて|出かけて|食べて|帰って|入って)。$/u.test(value) && !value.endsWith('ね。')){
   value=value.replace(/。$/u,'よ。');
  }
  return value;
 }
 value=value.replace(/^いいえ[、,]?/u,String(spec?.id||'').startsWith('dr5-')?'いや、':'');
 return value;
}
const NEG_RESPONSE_WORDS={formal:['いいえ','いいや'],informal:['いいえ','いや'],casual:['ううん','いや']};
const POS_RESPONSE_WORDS=['はい','うん'];
const LEADING_NEG_RESPONSE_RE=/^(?:いいえ|いいや|いえ|ううん|いや)[、,\s]*/u;
const LEADING_POS_RESPONSE_RE=/^(?:はい|うん)[、,\s]*/u;
function styleAnswerCandidates(spec,style){
 const baseSource=spec.answerRule?.accepted||[];
 const source=spec.destinationParticles?.length
  ? DrillAnswer.expandDestinationParticles(baseSource,spec.destinationParticles)
  : baseSource;
 let candidates=source.map(candidate=>styledCandidate(candidate,style,spec));
 if(spec.question&&!spec.confirmation&&style==='informal'){
  candidates.push(...candidates.map(v=>v.replace(/？$/u,'か？')));
 }
 if(style==='formal'&&(/^dr1-/u.test(spec.id)||(/^dr2-/u.test(spec.id)&&spec.qa==='answer'))){
  candidates=candidates.flatMap(value=>{
   const firstClause=value.match(/^([^。]+です)(?:よね|よ|ね)?(。.+)$/u);
   if(!firstClause)return [value];
   return ['','よ','ね','よね'].map(particle=>firstClause[1]+particle+firstClause[2]);
  });
 }
 if(String(spec.id||'').startsWith('dr1-')&&style==='casual'){
  const expanded=[];
  for(const v of candidates){
   expanded.push(v);
   if(/(?:時|時半)だ(?:よね|よ|ね)?。/u.test(v)){
    for(const end of ['だ。','だよ。','だね。','だよね。']){
     expanded.push(v.replace(/((?:時|時半))だ(?:よね|よ|ね)?。/u,'$1'+end));
    }
   }
  }
  candidates=expanded;
 }
 if(String(spec.id||'').startsWith('dr2-')&&spec.qa==='answer'&&style!=='formal'){
  const expanded=[];
  for(const v of candidates){
   expanded.push(v);
   if(/まだ(?:だよ|だ)?。/u.test(v)){
    const firstClauses=style==='informal'?['まだ。','まだだ。']:['まだ。','まだだ。','まだだよ。'];
    for(const first of firstClauses){
     expanded.push(v.replace(/まだ(?:だよ|だ)?。/u,first));
    }
   }
  }
  candidates=expanded;
 }
 if(style==='casual'){
  candidates.push(...candidates.map(v=>v.replace(/(?<!何)を[、,]?(?=食べ|作|しめ|かえし|かり|飲|読|し|そうじ|書|せんたく|おぼえ|はじめ|見|きっ|わすれ|かっ|もって)/gu,'')));
 }
 if(spec.qa==='answer'&&spec.cueIds?.[0]==='iie'){
  candidates=candidates.flatMap(value=>{
   const body=value.replace(LEADING_NEG_RESPONSE_RE,'');
   return body?[body,...NEG_RESPONSE_WORDS[style].map(word=>word+'、'+body)]:[];
  });
 }else if(spec.qa==='answer'&&spec.cueIds?.[0]==='hai'){
  const expanded=[...candidates];
  for(const v of candidates){
   const body=v.replace(LEADING_POS_RESPONSE_RE,'');
   if(!body)continue;
   expanded.push(body);
   for(const rw of POS_RESPONSE_WORDS)expanded.push(rw+'、'+body);
  }
  candidates=expanded;
 }
 return [...new Set(candidates.filter(Boolean))];
}
function sentenceFor(spec,style=speechStyle){return styledModelText(spec,style);}
function makeRow(id,spec,extra={}){
 const r={id,...spec,...extra};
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
 const registered=(r.answerRule.accepted||[]).filter(c=>r.style==='formal'||!/(?:て|で)ません(?:よ|ね|よね)?[。]?$/u.test(c));
 const rawAccepted=r.style==='formal'&&r.clauseKinds?.[0]==='confirmation'&&r.clauseKinds?.[1]==='question'
  ?registered.flatMap(candidate=>[candidate,candidate.replace('。','？')])
  :registered;
 const candidates=r.question
  ?[...new Set(rawAccepted.flatMap(c=>{const base=String(c).replace(/[?？。]+$/u,'');return [c,base,base+'？'];}))]
  :rawAccepted;
 const normalizeForAnswer=text=>{
  const value=normalizeAnswerToken(text,r);
  if(r.style!=='casual')return value;
  const match=value.match(/^(.*?)([?？]+)$/u);
  return match?DrillAnswer.canonicalizeCasualProgressive(match[1])+match[2]:DrillAnswer.canonicalizeCasualProgressive(value);
 };
 return DrillAnswer.classifyThreeStage(
  raw,
  candidates,
  normalizeForAnswer,
  undefined,
  {japanese:{style:r.style,question:r.question,confirmation:r.confirmation}}
 );
}
function evaluateAnswer(raw,r){return classifyAnswer(raw,r)?.judgment||null;}
function matchesAnswer(raw,r){return evaluateAnswer(raw,r)==='accepted';}
function keyFor(r){return r.id+':'+(r.yn?(r.unselected?'unselected':r.answer):'fixed');}
function word(id,shown,markup){const w=words[id],text=markup??escape(shown??w[scriptMode==='kanji'?'cue':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
function cues(r,isDrill=false){
 let ids=r.cueIds||[];
 const isInfNeg=speechStyle==='informal'&&ids[0]==='iie';
 const isDr2=String(r.id||'').startsWith('dr2-');
 const isDr5=String(r.id||'').startsWith('dr5-');
 if(isInfNeg&&!isDr5)ids=ids.slice(1);
 const sep=r.compactSep?'/':(hintMode==='paren'?'':' / ');
 const negIdx=Number.isInteger(r.negCueIndex)?r.negCueIndex:(r.negCueLast?ids.length-1:((isInfNeg&&!isDr2)?ids.length-1:-1));
 const addNeg=(html,idx)=>idx===negIdx?'<span class="p96-cue-neg-unit">'+html+'<span class="p96-neg-symbol">⊖</span></span>':html;
 const joinCues=(arr,j)=>r.id==='dr3-ex-q'?'<span class="p96-ex3-cue-line">'+arr.slice(0,3).join(j)+'</span><span class="p96-ex3-cue-line">'+arr.slice(3).join(j)+'</span>':arr.join(j);
 if(isDrill&&englishCues)return joinCues(ids.map((id,idx)=>addNeg('<span class="target-word">'+escape(words[id]?.english||id)+'</span>',idx)),r.compactSep?'/':' / ');
 return joinCues(ids.map((id,idx)=>{const w=(speechStyle==='casual'&&id==='iie')?word('iie','ううん'):(speechStyle==='informal'&&isDr5&&id==='iie')?word('iie','いや'):word(id);return addNeg(hintMode==='paren'?'<span class="display-cue-unit">'+w+'</span>':w,idx);}),sep);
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
    const hasActivePlayback = Boolean(
        utterance || playingAudio || activeExButton || relayKey || playButton ||
        window.speechSynthesis?.speaking || window.speechSynthesis?.pending
    );
    playbackGen++;
    if (!hasActivePlayback) {
        return;
    }
    // Detach callbacks before cancel: browsers may deliver an error synchronously.
    if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
    }
    if (playingAudio) {
        playingAudio.onended = null;
        playingAudio.onerror = null;
    }
    DrillAudio.invalidatePlayback();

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
    if (!skipSync) sync();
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

const TTS_KANJI_MAP=[
 ['おきて','起きて'],['ねます','寝ます'],['ねる','寝る'],['しめ','閉め'],['かえし','返し'],['かり','借り'],
 ['きって','切って'],['きりました','切りました'],['きった','切った'],
 ['わすれて','忘れて'],['わすれました','忘れました'],['わすれた','忘れた'],
 ['かって','買って'],['かいました','買いました'],['かった','買った'],
 ['もってきて','持ってきて'],['もってきました','持ってきました'],['もってきた','持ってきた'],
 ['あそび','遊び'],['あそぶ','遊ぶ'],['おぼえ','覚え'],['はじめ','始め'],
 ['あさごはん','朝ご飯'],['ひるごはん','昼ご飯'],['としょかん','図書館'],['きょうかしょ','教科書'],
 ['しゅくだい','宿題'],['さんぽ','散歩'],['うんどう','運動'],['そうじ','掃除'],['せんたく','洗濯'],
 ['まど','窓'],['へや','部屋'],['かみ','髪'],['えいが','映画'],['いぬ','犬'],['かぞく','家族'],['おふろ','お風呂'],['ともだち','友達']
];
function speechText(text){
 let out=String(text||'').replace(/[\[\]⊖]/g,'');
 for(const [h,k] of TTS_KANJI_MAP) out=out.split(h).join(k);
 return out.replace(/^ううん、/,'ううんん、');
}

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
 return hira(unit).replace(/[\[\]⊖]/g,'').replace(/[\p{P}\p{Z}\s]/gu,'');
}
function diffTokens(text,style=speechStyle,rowId='') {
 const chars=Array.from(String(text).normalize('NFKC'));
 const tokens=[];
 const skip=leadingFillerLength(chars.join(''));
 for(let i=skip;i<chars.length;){
  const rest=chars.slice(i).join('');
  if(rowId==='dr2-3-a'&&/^開始に(?=[\s、,]*?(?:行|い)(?:き|く|っ|け|か))/u.test(rest)){
   const end=i+3;
   for(const c of 'かえしに')tokens.push({value:c,start:i,end});
   i=end;
   continue;
  }
  if((rowId==='dr4-2-q'||rowId==='dr4-2-a')&&rest.startsWith('選択')){
   const end=i+2;
   for(const c of 'せんたく')tokens.push({value:c,start:i,end});
   i=end;
   continue;
  }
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
function findDiff(actual,references,style=speechStyle,rowId='') {
 const a=diffTokens(actual,style,rowId);
 const candidateTokens=(Array.isArray(references)?references:[])
  .filter(ref=>typeof ref==='string'&&ref.trim())
  .map(ref=>diffTokens(ref,style,rowId).tokens)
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
  const rawDisplayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'9.6'});
  const displayed=normalizeRowSttDisplay(rawDisplayed,v.r.id);
  const judgment=value.judgment??evaluateAnswer(value.raw,{...v.r,style:value.style||v.r.style,question:value.question??v.r.question,confirmation:value.confirmation??v.r.confirmation,clauseKinds:value.clauseKinds??v.r.clauseKinds,answerRule:{...v.r.answerRule,accepted:value.answerCandidates||v.r.answerRule?.accepted||[]}});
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
   let best=findDiff(displayed,candidates,value.style||v.r.style,v.r.id);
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
 const tipId=`p96-translation-tip-${++createTranslationControl.sequence}`;
 trigger.setAttribute('aria-describedby',tipId);
 trigger.append(createTranslationIcon());
 const tip=node('span','tooltip-tip');tip.id=tipId;tip.setAttribute('role','tooltip');
 host.append(trigger,tip);
 const menu=node('span','translation-language-menu');menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Translation language');
 const refresh=()=>{
  const language=TRANSLATION_LANGUAGES.find(item=>item.id===selectedTranslationLanguage())||TRANSLATION_LANGUAGES[0];
  tip.textContent=String(getText(language.id)||'');
  tip.setAttribute('lang',language.id);
  menu.querySelectorAll('button[data-language]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.language===language.id)));
  host.dataset.translationKey=key;
  parent.hidden=!visible&&!translationEligible.has(key);
  if(!parent.hidden&&host.isConnected)window.DrillTooltips?.position(host,tip);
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
 parent.append(host,menu);parent.setVisible=value=>{visible=value;refresh();};parent.refresh=refresh;parent.menu=menu;parent.trigger=trigger;
 parent.setVisible(visible);translationControls.add(parent);return parent;
}
createTranslationControl.sequence=0;
function installTranslationMenuDismissal(){
 if(document.documentElement.dataset.translationDismissReady)return;
 document.documentElement.dataset.translationDismissReady='true';
 document.addEventListener('click',()=>closeTranslationMenus());
 document.addEventListener('keydown',event=>{if(event.key==='Escape')closeTranslationMenus();});
}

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
 const exSpecs=sections[si]?.example;
 if(!Array.isArray(exSpecs)||!exSpecs.length)return;
 const ex=node('div','example-box example-text-layout p81-example');
 exSpecs.forEach((spec,ei)=>{
  const r=makeRow(spec.id||'ex-'+si+'-'+ei,spec);
  const row=node('div','p81-example-row');
  const cue=node('span','p81-example-cue');cue.innerHTML=cues(r);
  const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
  const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
  const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.text,listen);},'Listen to the example.');
  listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
  const tenseBadgeHtml=(kind)=>{
   if(kind==='past')return '<span class="tense-badge tense-badge--past"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>Past</span>';
   if(kind==='pastState')return '<span class="tense-badge tense-badge--past-state"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2h12M6 22h12M8 2v4l4 6-4 6v4M16 2v4l-4 6 4 6v4"/></svg>ているPast</span>';
   if(kind==='present')return '<span class="tense-badge tense-badge--present"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Present</span>';
   return '<span class="tense-badge tense-badge--present-state"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2h12M6 22h12M8 2v4l4 6-4 6v4M16 2v4l-4 6 4 6v4"/></svg>ているPresent</span>';
  };
  const model=node('span','p81-model');const modelText=node('span','p00-model-text');const rawM=scriptMode==='kanji'?r.text:r.hira;const brM=(r.id==='dr3-ex-q')?String(rawM||'').replace(/。(?=今日は|きょうは)/,'。<br>'):String(rawM||'');const styledM=brM.replace(/\[([^\]]+)\]/g,(_,m)=>/^(?:ませんでした|なかった|でいません|ていません|でいない|ていない|てない|でない|⊖)$/.test(m)?'<span class="p96-neg-highlight">'+escape(m)+'</span>':'<span class="grammar-highlight">'+escape(m)+'</span>');
  const addTenseLine=(textHtml,kind,translationKey)=>{const line=node('span','p96-ex3-model-line');const text=node('span');text.innerHTML=textHtml;line.append(text);line.insertAdjacentHTML('beforeend',tenseBadgeHtml(kind));line.append(createTranslationControl(translationKey,language=>P96_TRANSLATIONS[translationKey]?.[language]||'',true));modelText.append(line);};
  if(r.id==='dr3-ex-q'){const parts=styledM.split('<br>');parts.forEach((part,index)=>addTenseLine(part,'past',`dr3-ex-q-${index+1}`));}
  else if(r.id==='dr2-ex-q'||r.id==='dr4-ex-q'||r.id==='dr5-ex-q')addTenseLine(styledM,'past',r.id);
  else if(r.id==='dr2-ex-a')addTenseLine(styledM,'present',r.id);
  else if(r.id==='dr3-ex-a'||r.id==='dr4-ex-a'||r.id==='dr5-ex-a')addTenseLine(styledM,'presentState',r.id);
  else modelText.innerHTML=styledM;
  model.append(modelText);
  if(!modelText.querySelector('.p96-ex3-model-line'))model.append(createTranslationControl(r.id,language=>P96_TRANSLATIONS[r.id]?.[language]||'',true));
  row.append(cue,arrow,listen,model);ex.append(row);
 });
 root.append(ex);
}
function updateUnlearnedLexicon(){
 const kanjiGroup=$('unlearnedKanjiGroup')||document.querySelector('.unlearned-kanji-group'),counts=$('unlearnedCounts'),isKanji=scriptMode==='kanji';
 document.querySelectorAll('.unlearned-vocab-group code[data-beyond-kanji]').forEach(el=>{
  el.textContent=isKanji?el.dataset.beyondKanji:el.dataset.beyondHiragana;
 });
 if(kanjiGroup)kanjiGroup.style.display=isKanji?'block':'none';
 const wordCount=document.querySelectorAll('.unlearned-vocab-group li').length;
 let kanjiCount=0;
 if(kanjiGroup){
  const unique=new Set();
  kanjiGroup.querySelectorAll('.unlearned-kanji-phrase code, li code').forEach(c=>{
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
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 v.cue?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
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
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell');if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.kindSpacer){const spacer=node('span','example-label-title p81-kind conversation-role-blank p96-kind-spacer',r.kindSpacer);spacer.setAttribute('aria-hidden','true');cue.append(spacer);}else if(r.mode==='contrast')cue.append(createQuestionMarker());const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
 if(r.yn){const ynControl=node('span','yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');for(const value of ['yes','no']){const ynLabel=(si===2&&index===0)?(value==='yes'?'Yes':'No'):(value==='yes'?'Affirmative response':'Negative response');const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},(si===2&&index===0)?ynLabel:'');choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.unselected&&r.answer===value));ynControl.append(choose);}cue.append(ynControl);}
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=createTranslationControl(key,language=>P96_TRANSLATIONS[viewRef.r.id]?.[language]||'',false);const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);ConversationDisplay.format();measureCues();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 const cueDesc=node('span','info-panel-desc drill-cue-description');
 cueDesc.append(createLightbulbIcon(),document.createTextNode('Use English cues for all drills.'));
 copy.append(node('span','info-panel-title drill-cue-title','Drill 6: Practice with English cues'),cueDesc);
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
 // Measure uncropped content, not the result of the previous layout pass.
 function intrinsic(element){const copy=element.cloneNode(true);copy.querySelectorAll('.tooltip-tip,.custom-tip-box').forEach(t=>t.remove());const isButton=element.matches('button'),comp=getComputedStyle(element);Object.assign(copy.style,{position:'absolute',visibility:'hidden',display:isButton&&comp.display.includes('flex')?'inline-flex':'inline-block',alignItems:comp.alignItems,justifyContent:comp.justifyContent,padding:comp.padding,border:comp.border,boxSizing:comp.boxSizing,width:'max-content',minWidth:isButton?(comp.minWidth!=='0px'&&comp.minWidth!=='auto'?comp.minWidth:'46.8px'):'0',maxWidth:'none',whiteSpace:'nowrap',transform:'none'});element.parentElement.append(copy);let width=copy.getBoundingClientRect().width;if(isButton)width=Math.max(width,46.8);copy.remove();return width;}
 for(const [drillId,widthVar,anchorIndex] of [['drill1','--p82-ex1-concept-width',1],['drill2','--p82-ex2-concept-width',0]]){
  const intro=document.querySelector('#'+drillId+' .example-box');if(!intro)continue;
  const labels=[...intro.querySelectorAll('.p82-concept-label')];
  // Ex1 uses row 2 (〜ません/〜ない + None) and Ex2 uses row 1 (何か + Unspecified) as the 6px anchor.
  const anchor=labels[anchorIndex];if(!anchor)continue;
  let japaneseWidth=0;
  for(const label of labels){const width=intrinsic(label.querySelector('.p82-concept-japanese'));label.style.setProperty('--p82-japanese-width',width+'px');japaneseWidth=Math.max(japaneseWidth,width);}
  const natural=intrinsic(anchor.querySelector('.p82-concept-japanese'))+intrinsic(anchor.querySelector('.p82-concept-english'))+6;
  intro.style.setProperty(widthVar,natural+'px');intro.style.setProperty('--p82-concept-natural',natural+'px');
  const style=getComputedStyle(intro),available=intro.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),gap=parseFloat(style.columnGap);
  const max=selector=>Math.max(...[...intro.querySelectorAll(selector)].map(e=>intrinsic(e)));
  const cue=max('.p81-example-cue'),arrow=max('.p81-arrow'),button=Math.max(max('.p81-example-row > button'),46.8),model=max('.p82-model-japanese');
  // Retain an ellipsis-sized, focusable English target before moving a model.
  const englishStyle=getComputedStyle(anchor.querySelector('.p82-concept-english'));
  const englishMinimum=parseFloat(englishStyle.fontSize)*1.5+['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((sum,key)=>sum+parseFloat(englishStyle[key]),0);
  const minimumLabel=japaneseWidth+6+englishMinimum;
  const translationMinimum=parseFloat(getComputedStyle(intro.querySelector('.p82-model-translation')).fontSize)*1.5+4;
  const fixed=cue+arrow+button;
  const inline=available>=minimumLabel+fixed+4*gap+model+translationMinimum;
  const grouped=available>=minimumLabel+fixed+3*gap;
  intro.dataset.layout=inline?'inline':grouped?'model-below':'compact';
  const room=available-fixed-(inline?4*gap+model+translationMinimum:3*gap);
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
        }
        const isCurrentRecording = session?.key === key;
        const canStop = isCurrentRecording && session.manual && !session.stopping;
        const nextRecState = canStop ? 'stop' : (v.rec.dataset.introTip && !isCurrentRecording ? 'mic-tip' : 'mic');
        if (canStop) {
            v.rec.disabled = false;
            v.rec.classList.add('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '録音を停止');
            if (v.rec.dataset.recVisualState !== nextRecState) {
                v.rec.dataset.recVisualState = nextRecState;
                if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular')); }
            }
        } else {
            v.rec.classList.remove('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '音声を録音する');
            if (v.rec.dataset.recVisualState !== nextRecState) {
                v.rec.dataset.recVisualState = nextRecState;
                if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('mic', 20)); }
                if (v.rec.dataset.introTip && !isCurrentRecording) {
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
 stopPlayback(false,true);preparing=true;sync();const targetResult=views.get(key)?.result;
 if(targetResult){targetResult.classList.remove('not-recorded-yet');targetResult.classList.add('recording-status');targetResult.textContent='Preparing microphone...';}
 const hasValidSttText=text=>{const raw=String(text||'').trim();return Boolean(raw&&normalizeToken(raw).replace(/[\p{S}]/gu,''));};
 DrillAudio.startRecordingSession({
  key,manual,lang:'ja-JP',protectValidStt5s:true,mediaConstraints:{audio:true,skipSpeechWait:true},isValidStt:hasValidSttText,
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
    saved.set(key,{url:nextUrl,raw,modelText:r.text,modelHira:r.hira,style:r.style,question:r.question,confirmation:r.confirmation,clauseKinds:r.clauseKinds,answerCandidates:[...(r.answerRule?.accepted||[])],judgment,reason:classification?.reason||null,status:judgment});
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


/* Practice 9.6: Copy my sentences */
const COPY82_HEADERS = sections.map(section => 'Practice 9.6 — ' + section.title + (section.copyFocus ? ' — ' + section.copyFocus : ''));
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
            const displayRaw = normalizeRowSttDisplay(raw, r.id);
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(displayRaw, findDiff(displayRaw, candidates, entry.style || r.style, r.id))
                : displayRaw;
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
window.addEventListener('resize',()=>{if(!session&&!preparing)measureCues();else measureExampleColumns();});
document.fonts.ready.then(measureCues);
})();
