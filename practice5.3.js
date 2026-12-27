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
 'p00-ex3-q':{en:'Is the weather good?',de:'Ist das Wetter gut?',it:'Il tempo è bello?',fr:'Fait-il beau ?',es:'¿Hace buen tiempo?'},
 'p00-ex3-a':{en:'No, it is not good.',de:'Nein, es ist nicht gut.',it:'No, non è bello.',fr:'Non, il ne fait pas beau.',es:'No, no hace buen tiempo.'},
 'p00-dr3-1-q':{en:'Is the teacher cool?',de:'Ist der Lehrer cool?',it:'L’insegnante è in gamba?',fr:'Le professeur est-il cool ?',es:'¿Es genial el profesor?'},
 'p00-dr3-1-a':{en:'No, they are not cool.',de:'Nein, er ist nicht cool.',it:'No, non è in gamba.',fr:'Non, il n’est pas cool.',es:'No, no es genial.'},
 'p00-dr3-2-q':{en:'Does the bath feel good?',de:'Ist das Bad angenehm?',it:'Il bagno è piacevole?',fr:'Le bain est-il agréable ?',es:'¿Es agradable el baño?'},
 'p00-dr3-2-a':{en:'No, it does not feel good.',de:'Nein, es ist nicht angenehm.',it:'No, non è piacevole.',fr:'Non, ce n’est pas agréable.',es:'No, no es agradable.'},
 'p00-ex4-1':{en:'I am in a really good mood.',de:'Ich habe richtig gute Laune.',it:'Sono davvero di buon umore.',fr:'Je suis de très bonne humeur.',es:'Estoy de muy buen humor.'},
 'p00-ex4-2':{en:'I am in a very good mood.',de:'Ich habe sehr gute Laune.',it:'Sono di ottimo umore.',fr:'Je suis de fort bonne humeur.',es:'Estoy de muy buen humor.'},
 'p00-ex4-3':{en:'I am in a fairly good mood.',de:'Ich habe ziemlich gute Laune.',it:'Sono di umore abbastanza buono.',fr:'Je suis d’assez bonne humeur.',es:'Estoy de bastante buen humor.'},
 'p00-ex4-4':{en:'I am in a slightly good mood.',de:'Ich habe etwas gute Laune.',it:'Sono di umore un po’ buono.',fr:'Je suis d’humeur un peu bonne.',es:'Estoy de un humor algo bueno.'},
 'p00-ex4-5':{en:'I am not in a very good mood.',de:'Ich habe keine besonders gute Laune.',it:'Non sono di umore molto buono.',fr:'Je ne suis pas de très bonne humeur.',es:'No estoy de muy buen humor.'},
 'p00-ex4-6':{en:'I am not in a good mood at all.',de:'Ich habe überhaupt keine gute Laune.',it:'Non sono affatto di buon umore.',fr:'Je ne suis pas de bonne humeur du tout.',es:'No estoy de buen humor en absoluto.'},
 'p00-ex4-7':{en:'I am in a bad mood.',de:'Ich habe schlechte Laune.',it:'Sono di cattivo umore.',fr:'Je suis de mauvaise humeur.',es:'Estoy de mal humor.'},
 'p00-dr4-1:ocha':{en:'I really like tea.',de:'Ich mag Tee sehr gern.',it:'Mi piace moltissimo il tè.',fr:'J’aime vraiment le thé.',es:'Me gusta mucho el té.'},
 'p00-dr4-2:ocha':{en:'I fairly like tea.',de:'Ich mag Tee ziemlich gern.',it:'Mi piace abbastanza il tè.',fr:'J’aime assez le thé.',es:'Me gusta bastante el té.'},
 'p00-dr4-1:koohii':{en:'I really like coffee.',de:'Ich mag Kaffee sehr gern.',it:'Mi piace moltissimo il caffè.',fr:'J’aime vraiment le café.',es:'Me gusta mucho el café.'},
 'p00-dr4-2:koohii':{en:'I fairly like coffee.',de:'Ich mag Kaffee ziemlich gern.',it:'Mi piace abbastanza il caffè.',fr:'J’aime assez le café.',es:'Me gusta bastante el café.'},
 'p00-dr4-1:koora':{en:'I really like cola.',de:'Ich mag Cola sehr gern.',it:'Mi piace moltissimo la cola.',fr:'J’aime vraiment le cola.',es:'Me gusta mucho la cola.'},
 'p00-dr4-2:koora':{en:'I fairly like cola.',de:'Ich mag Cola ziemlich gern.',it:'Mi piace abbastanza la cola.',fr:'J’aime assez le cola.',es:'Me gusta bastante la cola.'},
 'p00-dr4-1:wain':{en:'I really like wine.',de:'Ich mag Wein sehr gern.',it:'Mi piace moltissimo il vino.',fr:'J’aime vraiment le vin.',es:'Me gusta mucho el vino.'},
 'p00-dr4-2:wain':{en:'I fairly like wine.',de:'Ich mag Wein ziemlich gern.',it:'Mi piace abbastanza il vino.',fr:'J’aime assez le vin.',es:'Me gusta bastante el vino.'},
 'p00-dr4-1:biiru':{en:'I really like beer.',de:'Ich mag Bier sehr gern.',it:'Mi piace moltissimo la birra.',fr:'J’aime vraiment la bière.',es:'Me gusta mucho la cerveza.'},
 'p00-dr4-2:biiru':{en:'I fairly like beer.',de:'Ich mag Bier ziemlich gern.',it:'Mi piace abbastanza la birra.',fr:'J’aime assez la birra.',es:'Me gusta bastante la cerveza.'},
 'p00-dr4-1:omizu':{en:'I really like water.',de:'Ich mag Wasser sehr gern.',it:'Mi piace moltissimo l’acqua.',fr:'J’aime vraiment l’eau.',es:'Me gusta mucho el agua.'},
 'p00-dr4-2:omizu':{en:'I fairly like water.',de:'Ich mag Wasser ziemlich gern.',it:'Mi piace abbastanza l’acqua.',fr:'J’aime assez l’eau.',es:'Me gusta bastante el agua.'},
 'p00-ex5-q':{en:'Have you already made breakfast?',de:'Hast du schon Frühstück gemacht?',it:'Hai già preparato la colazione?',fr:'As-tu déjà préparé le petit-déjeuner ?',es:'¿Ya has preparado el desayuno?'},
 'p00-ex5-a':{en:'No, not yet. I will make it now.',de:'Nein, noch nicht. Ich mache es jetzt.',it:'No, non ancora. Lo preparo adesso.',fr:'Non, pas encore. Je le prépare maintenant.',es:'No, todavía no. Lo preparo ahora.'},
 'p00-dr5-1-q':{en:'Have you already called your friend?',de:'Hast du deinen Freund schon angerufen?',it:'Hai già chiamato il tuo amico?',fr:'As-tu déjà appelé ton ami ?',es:'¿Ya has llamado a tu amigo?'},
 'p00-dr5-1-a':{en:'No, not yet. I will call now.',de:'Nein, noch nicht. Ich rufe jetzt an.',it:'No, non ancora. Chiamo adesso.',fr:'Non, pas encore. J’appelle maintenant.',es:'No, todavía no. Llamo ahora.'},
 'p00-dr5-2-q':{en:'Have you already closed the window?',de:'Hast du das Fenster schon zugemacht?',it:'Hai già chiuso la finestra?',fr:'As-tu déjà fermé la fenêtre ?',es:'¿Ya has cerrado la ventana?'},
 'p00-dr5-2-a':{en:'No, not yet. I will close it now.',de:'Nein, noch nicht. Ich mache es jetzt zu.',it:'No, non ancora. La chiudo adesso.',fr:'Non, pas encore. Je la ferme maintenant.',es:'No, todavía no. La cierro ahora.'},
 'p00-ex6-q-1':{en:'You didn’t drink coffee yesterday, did you?',de:'Du hast gestern keinen Kaffee getrunken, oder?',it:'Ieri non hai bevuto il caffè, vero?',fr:'Tu n’as pas bu de café hier, n’est-ce pas ?',es:'Ayer no tomaste café, ¿verdad?'},
 'p00-ex6-q-2':{en:'Have you already drunk it today?',de:'Hast du ihn heute schon getrunken?',it:'L’hai già bevuto oggi?',fr:'En as-tu déjà bu aujourd’hui ?',es:'¿Ya lo has tomado hoy?'},
 'p00-ex6-a':{en:'No, I haven’t drunk it yet.',de:'Nein, ich habe noch keinen getrunken.',it:'No, non l’ho ancora bevuto.',fr:'Non, je n’en ai pas encore bu.',es:'No, todavía no lo he tomado.'},
 'p00-dr6-1-q1':{en:'You didn’t read the newspaper yesterday, did you?',de:'Du hast gestern keine Zeitung gelesen, oder?',it:'Ieri non hai letto il giornale, vero?',fr:'Tu n’as pas lu le journal hier, n’est-ce pas ?',es:'Ayer no leíste el periódico, ¿verdad?'},
 'p00-dr6-1-q2':{en:'Have you already read it today?',de:'Hast du sie heute schon gelesen?',it:'L’hai già letto oggi?',fr:'L’as-tu déjà lu aujourd’hui ?',es:'¿Ya lo has leído hoy?'},
 'p00-dr6-1-a':{en:'No, I haven’t read it yet.',de:'Nein, ich habe sie noch nicht gelesen.',it:'No, non l’ho ancora letto.',fr:'Non, je ne l’ai pas encore lu.',es:'No, todavía no lo he leído.'},
 'p00-dr6-2-q1':{en:'You didn’t walk the dog yesterday, did you?',de:'Du bist gestern nicht mit dem Hund spazieren gegangen, oder?',it:'Ieri non hai portato a spasso il cane, vero?',fr:'Tu n’as pas promené le chien hier, n’est-ce pas ?',es:'Ayer no paseaste al perro, ¿verdad?'},
 'p00-dr6-2-q2':{en:'Have you already done it today?',de:'Hast du es heute schon gemacht?',it:'L’hai già fatto oggi?',fr:'L’as-tu déjà fait aujourd’hui ?',es:'¿Ya lo has hecho hoy?'},
 'p00-dr6-2-a':{en:'No, I haven’t walked it yet.',de:'Nein, ich bin noch nicht spazieren gegangen.',it:'No, non l’ho ancora portato a spasso.',fr:'Non, je n’ai pas encore promené le chien.',es:'No, todavía no lo he paseado.'},
 'p00-dr7-1:present':{en:'April is not warm.',de:'Der April ist nicht warm.',it:'Aprile non è caldo.',fr:'Avril n’est pas doux.',es:'Abril no es cálido.'},
 'p00-dr7-1:past':{en:'April was not warm.',de:'Der April war nicht warm.',it:'Aprile non era caldo.',fr:'Avril n’était pas doux.',es:'Abril no fue cálido.'},
 'p00-ex8-1':{en:'I am really lonely now.',de:'Ich bin jetzt richtig einsam.',it:'Ora mi sento davvero solo.',fr:'Je me sens vraiment seul maintenant.',es:'Ahora me siento muy solo.'},
 'p00-ex8-2':{en:'I was not lonely.',de:'Ich war nicht einsam.',it:'Non ero solo.',fr:'Je n’étais pas seul.',es:'No estaba solo.'},
 'p00-dr8-1:present':{en:'I am having fun now.',de:'Ich habe jetzt Spaß.',it:'Ora mi sto divertendo.',fr:'Je m’amuse maintenant.',es:'Ahora me divierto.'},
 'p00-dr8-1:past':{en:'I was having fun at that time.',de:'Damals hatte ich Spaß.',it:'Allora mi sono divertito.',fr:'À ce moment-là, je me suis amusé.',es:'En ese momento me divertí.'},
 'p00-ex9-q':{en:'What kind of picture is that?',de:'Was für ein Bild ist das?',it:'Che tipo di quadro è quello?',fr:'Quel genre de tableau est-ce ?',es:'¿Qué tipo de cuadro es ese?'},
 'p00-ex9-a':{en:'It is a bright picture.',de:'Es ist ein helles Bild.',it:'È un quadro luminoso.',fr:'C’est un tableau lumineux.',es:'Es un cuadro luminoso.'},
 'p00-ex9-1':{en:'It is a bright picture.',de:'Es ist ein helles Bild.',it:'È un quadro luminoso.',fr:'C’est un tableau lumineux.',es:'Es un cuadro luminoso.'},
 'p00-ex9-2':{en:'It is a red picture.',de:'Es ist ein rotes Bild.',it:'È un quadro rosso.',fr:'C’est un tableau rouge.',es:'Es un cuadro rojo.'},
 'p00-dr9-1-q:present':{en:'What kind of room is that?',de:'Was für ein Zimmer ist das?',it:'Che tipo di stanza è quella?',fr:'Quel genre de pièce est-ce ?',es:'¿Qué tipo de habitación es esa?'},
 'p00-dr9-1-q:past':{en:'What kind of room was that?',de:'Was für ein Zimmer war das?',it:'Che tipo di stanza era quella?',fr:'Quel genre de pièce était-ce ?',es:'¿Qué tipo de habitación era esa?'},
 'p00-dr9-1-a:kurai:present':{en:'It is a dark room.',de:'Es ist ein dunkles Zimmer.',it:'È una stanza buia.',fr:'C’est une pièce sombre.',es:'Es una habitación oscura.'},
 'p00-dr9-1-a:kurai:past':{en:'It was a dark room.',de:'Es war ein dunkles Zimmer.',it:'Era una stanza buia.',fr:'C’était une pièce sombre.',es:'Era una habitación oscura.'},
 'p00-dr9-1-a:kuroi:present':{en:'It is a black room.',de:'Es ist ein schwarzes Zimmer.',it:'È una stanza nera.',fr:'C’est une pièce noire.',es:'Es una habitación negra.'},
 'p00-dr9-1-a:kuroi:past':{en:'It was a black room.',de:'Es war ein schwarzes Zimmer.',it:'Era una stanza nera.',fr:'C’était une pièce noire.',es:'Era una habitación negra.'},
 'p00-ex10-q':{en:'Is the video fun or boring?',de:'Ist das Video lustig oder langweilig?',it:'Is the video fun or boring?',fr:'Is the video fun or boring?',es:'Is the video fun or boring?'},
 'p00-ex10-y':{en:'It is fun. It is not boring.',de:'Es ist lustig. Es ist nicht langweilig.',it:'It is fun. It is not boring.',fr:'It is fun. It is not boring.',es:'It is fun. It is not boring.'},
 'p00-ex10-n':{en:'It is not fun. It is boring.',de:'Es ist nicht lustig. Es ist langweilig.',it:'It is not fun. It is boring.',fr:'It is not fun. It is boring.',es:'It is not fun. It is boring.'},
 'p00-dr9-2-q:present':{en:'What kind of bicycle is it?',de:'Was für ein Fahrrad ist das?',it:'What kind of bicycle is it?',fr:'What kind of bicycle is it?',es:'What kind of bicycle is it?'},
 'p00-dr9-2-q:past':{en:'What kind of bicycle was it?',de:'Was für ein Fahrrad war das?',it:'What kind of bicycle was it?',fr:'What kind of bicycle was it?',es:'What kind of bicycle was it?'},
 'p00-dr9-2-1:present':{en:'It is a black bicycle.',de:'Es ist ein schwarzes Fahrrad.',it:'It is a black bicycle.',fr:'It is a black bicycle.',es:'It is a black bicycle.'},
 'p00-dr9-2-1:past':{en:'It was a black bicycle.',de:'Es war ein schwarzes Fahrrad.',it:'It was a black bicycle.',fr:'It was a black bicycle.',es:'It was a black bicycle.'},
 'p00-dr9-2-2:present':{en:'It is a light bicycle.',de:'Es ist ein leichtes Fahrrad.',it:'It is a light bicycle.',fr:'It is a light bicycle.',es:'It is a light bicycle.'},
 'p00-dr9-2-2:past':{en:'It was a light bicycle.',de:'Es war ein leichtes Fahrrad.',it:'It was a light bicycle.',fr:'It was a light bicycle.',es:'It was a light bicycle.'},
 'p00-dr10-1-q:present':{en:'Is the problem easy or difficult?',de:'Ist das Problem einfach oder schwierig?',it:'Il problema è facile o difficile?',fr:'Le problème est-il facile ou difficile ?',es:'¿El problema es fácil o difícil?'},
 'p00-dr10-1-q:past':{en:'Was the problem easy or difficult?',de:'War das Problem einfach oder schwierig?',it:'Il problema era facile o difficile?',fr:'Le problème était-il facile ou difficile ?',es:'¿El problema era fácil o difícil?'},
 'p00-dr10-1-a:present:yes':{en:'It is easy. It is not difficult.',de:'Es ist einfach. Es ist nicht schwierig.',it:'È facile. Non è difficile.',fr:'C’est facile. Ce n’est pas difficile.',es:'Es fácil. No es difícil.'},
 'p00-dr10-1-a:present:no':{en:'It is not easy. It is difficult.',de:'Es ist nicht einfach. Es ist schwierig.',it:'Non è facile. È difficile.',fr:'Ce n’est pas facile. C’est difficile.',es:'No es fácil. Es difícil.'},
 'p00-dr10-1-a:past:yes':{en:'It was easy. It was not difficult.',de:'Es war einfach. Es war nicht schwierig.',it:'Era facile. Non era difficile.',fr:'C’était facile. Ce n’était pas difficile.',es:'Era fácil. No era difícil.'},
 'p00-dr10-1-a:past:no':{en:'It was not easy. It was difficult.',de:'Es war nicht einfach. Es war schwierig.',it:'Non era facile. Era difficile.',fr:'Ce n’était pas facile. C’était difficile.',es:'No era fácil. Era difícil.'}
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
W('iie','いいえ','いいえ','iie','no');
W('uun','ううん','ううん','uun','no (casual)');
W('tenki','天気','てんき','tenki','weather');
W('ii','いい','いい','ii','good');
W('sensei','先生','せんせい','sensei','teacher','せんせい');
W('kakkoii','かっこいい','かっこいい','kakkoii','handsome');
W('ofuro','お風呂','おふろ','ofuro','bath','おふろ');
W('kimochiii','きもちいい','きもちいい','kimochiii','feels good');
W('kibun','きぶん','きぶん','kibun','mood');
W('warui','わるい','わるい','warui','bad');
W('ocha','おちゃ','おちゃ','ocha','tea');
W('koohii','コーヒー','コーヒー','kōhī','coffee');
W('koora','コーラ','コーラ','kōra','cola');
W('wain','ワイン','ワイン','wain','wine');
W('biiru','ビール','ビール','bīru','beer');
W('omizu','お水','おみず','omizu','water');
W('suki','すき','すき','suki','like');
W('sugoku','すごく','すごく','sugoku','really');
W('totemo','とても','とても','totemo','very');
W('maamaa','まぁまぁ','まぁまぁ','māmā','so-so');
W('chotto','ちょっと','ちょっと','chotto','a little');
W('amari','あまり','あまり','amari','not very');
W('zenzen','ぜんぜん','ぜんぜん','zenzen','not at all');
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
W('nomu','飲む','のむ','nomu','to drink');
W('shinbun','新聞','しんぶん','shinbun','newspaper');
W('yomu','読む','よむ','yomu','to read');
W('inu_sanpo','いぬのさんぽ','いぬのさんぽ','inu no sanpo','walking the dog');
W('suru','する','する','suru','to do');
W('sanpo_suru','さんぽする','さんぽする','sanpo suru','to take a walk');
W('shigatsu','四月','しがつ','shigatsu','April');
W('atsui','暑い','あつい','atsui','hot','あつい');
W('atatakai','暖かい','あたたかい','atatakai','warm','あたたかい');
W('sonotoki','その時','そのとき','sono toki','at that time');
W('sabishii','さびしい','さびしい','sabishii','lonely','さびしい');
W('tanoshii','たのしい','たのしい','tanoshii','fun; enjoyable','たのしい');
W('sore','それ','それ','sore','that','それ');
W('donna','どんな','どんな','donna','what kind of','どんな');
W('e','絵','え','e','picture','え');
W('akarui','明るい','あかるい','akarui','bright','あかるい');
W('akai','赤い','あかい','akai','red','あかい');
W('heya','部屋','へや','heya','room','へや');
W('kurai','暗い','くらい','kurai','dark','くらい');
W('kuroi','黒い','くろい','kuroi','black','くろい');
W('sono_channel','そのチャンネル','そのちゃんねる','sono channeru','that channel','その チャンネル');
W('yuumei','有名','ゆうめい','yūmei','famous','ゆうめい');
W('mumei','無名','むめい','mumei','unknown','むめい');
W('mondai','問題','もんだい','mondai','problem','もんだい');
W('kantan','簡単','かんたん','kantan','easy','かんたん');
W('muzukashii','難しい','むずかしい','muzukashii','difficult','むずかしい');
W('douga','動画','どうが','dōga','video','どうが');
W('omoshiroi','おもしろい','おもしろい','omoshiroi','interesting; funny','おもしろい');
W('tsumaranai','つまらない','つまらない','tsumaranai','boring','つまらない');
W('jitensha','自転車','じてんしゃ','jitensha','bicycle','じてんしゃ');
W('karui','軽い','かるい','karui','light','かるい');
W('kyuu','九月','くがつ','kugatsu','September','九月');
W('samui','寒い','さむい','samui','cold','さむい');
W('suzushii','涼しい','すずしい','suzushii','cool','すずしい');
W('tsumetai','冷たい','つめたい','tsumetai','cold','つめたい');
W('oniisan','おにいさん','おにいさん','oniisan','older brother','おにいさん','older brother');
W('hito','人','ひと','hito','person','人','person');
W('osake','おさけ','おさけ','osake','sake; alcoholic drink','おさけ','sake');
W('gakusei','学生','がくせい','gakusei','student','がくせい','student');
W('furui','古い','ふるい','furui','old (for things)','ふるい','old');
W('kono_ocha','このおちゃ','このおちゃ','kono ocha','this tea','このおちゃ','this tea');
W('kono_osake','このおさけ','このおさけ','kono osake','this sake','このおさけ','this sake');
W('sono_gakusei','その学生','そのがくせい','sono gakusei','that student','そのがくせい','that student');
W('sono_hito','その人','そのひと','sono hito','that person','その人','that person');
W('sono_tokei','そのとけい','そのとけい','sono tokei','that watch','そのとけい','that watch');
W('kirei','きれい','きれい','kirei','pretty; clean','きれい');
W('kirai','嫌い','きらい','kirai','dislike','きらい');
W('kyoku','曲','きょく','kyoku','song','きょく');
W('inu','犬','いぬ','inu','dog','いぬ');
W('kawaii','かわいい','かわいい','kawaii','cute','かわいい');
W('kowai','こわい','こわい','kowai','scary','こわい');
W('ureshii','うれしい','うれしい','ureshii','happy; glad','うれしい');
W('kanashii','かなしい','かなしい','kanashii','sad','かなしい');
W('hazukashii','はずかしい','はずかしい','hazukashii','embarrassed','はずかしい');
W('kurushii','くるしい','くるしい','kurushii','painful','くるしい');
W('kuyashii','くやしい','くやしい','kuyashii','regretful','くやしい');
W('mondai','問題','もんだい','mondai','problem','もんだい');
W('tosho','図書館','としょかん','toshokan','library','としょかん');
W('shuumatsu','週末','しゅうまつ','shūmatsu','weekend','しゅうまつ');
W('channel','チャンネル','チャンネル','channeru','channel');
W('idea','アイデア','アイデア','aidea','idea');
W('otouto','弟','おとうと','otōto','younger brother','おとうと');
W('bus','バス','バス','basu','bus');
W('pizza','ピザ','ピザ','piza','pizza');
W('kaji','家事','かじ','kaji','housework','かじ');
W('shizuka','静か','しずか','shizuka','quiet','しずか');
W('urusai','うるさい','うるさい','urusai','noisy');
W('hima','暇','ひま','hima','free; not busy','ひま');
W('isogashii','忙しい','いそがしい','isogashii','busy','いそがしい');
W('dame','だめ','だめ','dame','no good');
W('daijoubu','大丈夫','だいじょうぶ','daijōbu','all right','だいじょうぶ');
W('oshare','おしゃれ','おしゃれ','oshare','stylish');
W('dasai','ださい','ださい','dasai','uncool');
W('benri','便利','べんり','benri','convenient','べんり');
W('fuben','不便','ふべん','fuben','inconvenient','ふべん');
W('iya','嫌','いや','iya','unpleasant','いや');
W('taihen','大変','たいへん','taihen','difficult','たいへん');
W('raku','楽','らく','raku','easy','らく');
const DEGREE_ADVERBS=['sugoku','totemo','maamaa','chotto','amari','zenzen'];
const DRINK_IDS=['ocha','koohii','koora','wain','biiru','omizu'];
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
STTDisplay.register('暖かくない','あたたかくない');
STTDisplay.register('暖かくなかった','あたたかくなかった');
STTDisplay.register('楽しい','たのしい');
STTDisplay.register('楽しかった','たのしかった');
STTDisplay.register('楽しくない','たのしくない');
STTDisplay.register('楽しくなかった','たのしくなかった');
STTDisplay.register('難しかった','むずかしかった');
STTDisplay.register('難しくない','むずかしくない');
STTDisplay.register('難しくなかった','むずかしくなかった');
const dictionary=[
 ['これ','これ'],['する','する'],['はじめる','はじめる'],['飲','の'],['住','す'],['2020年','2020ねん'],
 ['天気','てんき'],['先生','せんせい'],['お風呂','おふろ'],['お水','おみず'],['気分','きぶん'],
 ['好き','すき'],['悪い','わるい'],['お茶','おちゃ'],
 ['作る','つくる'],['作','つく'],['今','いま'],['友だち','ともだち'],['電話','でんわ'],['今日','きょう'],['新聞','しんぶん'],['読む','よむ'],['読','よ'],
 ['四月','しがつ'],['暖かい','あたたかい'],['暖かく','あたたかく'],['暖かかった','あたたかかった'],['その時','そのとき'],['寂しい','さびしい'],['寂しかった','さびしかった'],['楽しい','たのしい'],['楽しく','たのしく'],['楽しかった','たのしかった'],
 ['明るい','あかるい'],['赤い','あかい'],['絵','え'],['暗い','くらい'],['黒い','くろい'],['部屋','へや'],
 ['そのチャンネル','そのちゃんねる'],['チャンネル','ちゃんねる'],['有名','ゆうめい'],['無名','むめい'],['問題','もんだい'],['簡単','かんたん'],['難しい','むずかしい'],['難しく','むずかしく'],['難しかった','むずかしかった']
].sort((a,b)=>b[0].length-a[0].length);
const comparisonReadings=[
 ['2020年','2020ねん'],['気持ちいい','きもちいい'],['気持ちよく','きもちよく'],['気持ち良く','きもちよく'],
 ['格好いい','かっこいい'],['格好よく','かっこよく'],['格好良く','かっこよく'],
 ['良い','いい'],['よくない','よくない'],['良くない','よくない'],
 ['気分','きぶん'],['好き','すき'],['悪い','わるい'],['お茶','おちゃ'],['お水','おみず'],['先生','せんせい'],['お風呂','おふろ'],
 ['友達','ともだち'],['友だち','ともだち'],['電話','でんわ'],['新聞','しんぶん'],['読む','よむ'],['読','よ'],['作','つく'],['今','いま'],['今日','きょう'],
 ['四月','しがつ'],['暖かい','あたたかい'],['暖かく','あたたかく'],['温かく','あたたかく'],['温かい','あたたかい'],['暑い','あつい'],['熱い','あつい'],
 ['その時','そのとき'],['寂しい','さびしい'],['楽しい','たのしい'],['楽しく','たのしく'],
 ['明るい','あかるい'],['赤い','あかい'],['絵','え'],['暗い','くらい'],['黒い','くろい'],['部屋','へや'],
 ['チャンネル','ちゃんねる'],['有名','ゆうめい'],['無名','むめい'],['問題','もんだい'],['簡単','かんたん'],['難しい','むずかしい'],['難しく','むずかしく']
].sort((a,b)=>b[0].length-a[0].length);
const JA_FILLER_PREFIX_RE = new RegExp(
 '^(?:(?:'+[...DrillAnswer.SPEECH_FILLERS.ja].sort((a,b)=>b.length-a.length).join('|')+')[、,。.?？!！\\s]*)+'
);
function leadingFillerLength(text){
 const match=String(text??'').normalize('NFKC').match(JA_FILLER_PREFIX_RE);
 return match?Array.from(match[0]).length:0;
}
function displayKana(text){let value=String(text);for(const [k,h] of dictionary)value=value.split(k).join(h);return value;}
function comparisonKana(text){let value=String(text||'').replace(/今日/gu,'きょう');value=DrillAnswer.normalizeJapaneseReadings(value);for(const [k,h] of comparisonReadings)value=value.split(k).join(h);return value;}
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
const P51_ADJ={
 ii:{type:'ii',disp:'いい',tts:'いい'},
 kakkoii:{type:'ii',disp:'かっこいい',tts:'格好いい'},
 kimochiii:{type:'ii',disp:'きもちいい',tts:'気持ちいい'},
 warui:{type:'i',disp:'わるい',tts:'悪い'},
 suki:{type:'na',disp:'すき',tts:'好き'}
};
const P51_SUBJ={
 tenki:{disp:'天気',tts:'天気'},
 sensei:{disp:'せんせい',tts:'先生'},
 ofuro:{disp:'おふろ',tts:'お風呂'},
 kibun:{disp:'きぶん',tts:'気分'},
 ocha:{disp:'おちゃ',tts:'お茶'},
 koohii:{disp:'コーヒー',tts:'コーヒー'},
 koora:{disp:'コーラ',tts:'コーラ'},
 wain:{disp:'ワイン',tts:'ワイン'},
 biiru:{disp:'ビール',tts:'ビール'},
 omizu:{disp:'お水',tts:'お水'}
};
const P51_POS_RESPONSE_BY_STYLE={
 formal:['','はい、'],
 informal:['','はい、','うん、'],
 casual:['','うん、','はい、']
};
const P51_NEG_RESPONSE_BY_STYLE={
 formal:['','いいえ、','いいや、'],
 informal:['','いいえ、','いや、'],
 casual:['','ううん、','いや、']
};
function p51ResponseLeadModel(polarity,style){
 if(style==='informal')return '';
 if(polarity==='yes')return style==='casual'?'うん、':'はい、';
 return style==='casual'?'ううん、':'いいえ、';
}
function p51AdjQuestionClause(adjId,style,forTts=false){
 const a=P51_ADJ[adjId],base=forTts?a.tts:a.disp;
 return style==='formal'?base+'ですか。':style==='informal'?base+'か？':base+'？';
}
function p51AdjPositiveClause(adjId,style,forTts=false){
 const a=P51_ADJ[adjId],base=forTts?a.tts:a.disp;
 if(style==='formal')return base+'です';
 if(a.type==='na')return style==='casual'?base+'だよ':base+'だ';
 return style==='casual'?base+'よ':base;
}
function p51AdjNegativeClause(adjId,style,forTts=false){
 const a=P51_ADJ[adjId],base=forTts?a.tts:a.disp;
 const negCore=a.type==='na'?base+'じゃない':a.type==='ii'?base.slice(0,-2)+'よくない':base.slice(0,-1)+'くない';
 if(style==='formal')return negCore+'です';
 return style==='casual'?negCore+'よ':negCore;
}
function p51AdjPositiveCandidateCores(adjId,style){
 const a=P51_ADJ[adjId],base=a.disp;
 if(style==='formal')return [base+'です'];
 if(a.type==='na')return [base+'だ'];
 return [base];
}
function p51AdjNegativeCandidateCores(adjId,style){
 const a=P51_ADJ[adjId],base=a.disp;
 if(a.type==='na'){
  if(style==='formal')return [base+'じゃないです',base+'じゃありません',base+'ではありません',base+'ではないです'];
  return [base+'じゃない',base+'ではない'];
 }
 const stem=a.type==='ii'?base.slice(0,-2)+'よく':base.slice(0,-1)+'く';
 if(style==='formal')return [stem+'ないです',stem+'ありません'];
 return [stem+'ない'];
}
function buildP51RowContent(spec,style=speechStyle){
 const kind=spec.p51Pattern;
 if(kind==='pred-q'){
  const s=P51_SUBJ[spec.subj];
  const text=`${s.disp}は、${p51AdjQuestionClause(spec.adj,style,false)}`;
  const ttsText=`${s.tts}は、${p51AdjQuestionClause(spec.adj,style,true)}`;
  const base=`${s.disp}は、${P51_ADJ[spec.adj].disp}`;
  const accepted=style==='formal'?[base+'ですか',base+'ですか？']:style==='informal'?[base,base+'？',base+'か',base+'か？']:[base,base+'？'];
  return {text,ttsText,question:true,accepted};
 }
 if(kind==='pred-a'){
  const polarity=spec.polarity,s=P51_SUBJ[spec.subj];
  const lead=p51ResponseLeadModel(polarity,style);
  const dispPred=polarity==='yes'?p51AdjPositiveClause(spec.adj,style,false):p51AdjNegativeClause(spec.adj,style,false);
  const ttsPred=polarity==='yes'?p51AdjPositiveClause(spec.adj,style,true):p51AdjNegativeClause(spec.adj,style,true);
  const text=`${lead}${dispPred}。`,ttsText=`${lead}${ttsPred}。`;
  const cores=polarity==='yes'?p51AdjPositiveCandidateCores(spec.adj,style):p51AdjNegativeCandidateCores(spec.adj,style);
  const leads=polarity==='yes'?P51_POS_RESPONSE_BY_STYLE[style]:P51_NEG_RESPONSE_BY_STYLE[style];
  const subjs=['',`${s.disp}は、`];
  const particles=style==='casual'?['','よ']:[''];
  const accepted=[];
  for(const l of leads)for(const sb of subjs)for(const core of cores)for(const pt of particles)accepted.push(`${l}${sb}${core}${pt}。`);
  return {text,ttsText,question:false,accepted};
 }
 if(kind==='degree'){
  const s=P51_SUBJ[spec.subj];
  const adv=spec.adverb?words[spec.adverb].kanji:'';
  const isNeg=spec.adverb==='amari'||spec.adverb==='zenzen';
  const sep=spec.ex4Comma===false?'':'、';
  const dispPred=isNeg?p51AdjNegativeClause(spec.adj,style,false):p51AdjPositiveClause(spec.adj,style,false);
  const ttsPred=isNeg?p51AdjNegativeClause(spec.adj,style,true):p51AdjPositiveClause(spec.adj,style,true);
  const text=`${s.disp}が、${adv}${spec.adverb?sep:''}${dispPred}。`;
  const ttsText=`${s.tts}が、${adv}${spec.adverb?sep:''}${ttsPred}。`;
  const cores=isNeg?p51AdjNegativeCandidateCores(spec.adj,style):p51AdjPositiveCandidateCores(spec.adj,style);
  const prefixes=spec.allowWatashi?['','私は、']:[''];
  const particles=style==='casual'?['','よ']:[''];
  const accepted=[];
  for(const pf of prefixes)for(const core of cores)for(const pt of particles)accepted.push(`${pf}${s.disp}が、${adv}${core}${pt}。`);
  return {text,ttsText,question:false,accepted};
 }
 return {text:'',ttsText:'',question:false,accepted:[]};
}
function p51FixedNoQaPair(prefix,index,subj,adj){
 const baseId=`${prefix}-${index}`;
 return [
  {id:`${baseId}-q`,kind:'Q',qa:'question',p51Pattern:'pred-q',subj,adj,cueIds:[subj,adj]},
  {id:`${baseId}-a`,kind:'A',qa:'answer',p51Pattern:'pred-a',polarity:'no',subj,adj,cueIds:[adj],negCueAnswer:true}
 ];
}
const EX4_LEVELS=[
 {id:'p00-ex4-1',subj:'kibun',adverb:'sugoku',adj:'ii',cueIds:['kibun','sugoku','ii']},
 {id:'p00-ex4-2',subj:'kibun',adverb:'totemo',adj:'ii',cueIds:['kibun','totemo','ii']},
 {id:'p00-ex4-3',subj:'kibun',adverb:'maamaa',adj:'ii',cueIds:['kibun','maamaa','ii']},
 {id:'p00-ex4-4',subj:'kibun',adverb:'chotto',adj:'ii',cueIds:['kibun','chotto','ii']},
 {id:'p00-ex4-5',subj:'kibun',adverb:'amari',adj:'ii',cueIds:['kibun','amari','ii'],ex4Comma:false},
 {id:'p00-ex4-6',subj:'kibun',adverb:'zenzen',adj:'ii',cueIds:['kibun','zenzen','ii'],ex4Comma:false},
 {id:'p00-ex4-7',subj:'kibun',adverb:null,adj:'warui',cueIds:['kibun','warui']}
];
const DR4_LEVELS=[
 {id:'p00-dr4-1',adverb:'sugoku',adj:'suki',cueIds:['sugoku','suki']},
 {id:'p00-dr4-2',adverb:'maamaa',adj:'suki',cueIds:['maamaa','suki']}
];
const P53_PAGE=true;

const P53_TRANSLATIONS=(()=>{
 const T={
  'p53-ex2-1':{en:'I feel a little lonely now.',de:'Jetzt fühle ich mich ein wenig einsam.',it:'Ora mi sento un po’ solo.',fr:'Maintenant, je me sens un peu seul.',es:'Ahora me siento un poco solo.'},
  'p53-ex2-2':{en:'At that time, I was not very lonely.',de:'Damals fühlte ich mich nicht sehr einsam.',it:'Allora non mi sentivo molto solo.',fr:'À ce moment-là, je ne me sentais pas très seul.',es:'En ese momento no me sentía muy solo.'},
  'p53-ex3-q':{en:'What kind of room is that?',de:'Was für ein Zimmer ist das?',it:'Che tipo di stanza è quella?',fr:'Quel genre de chambre est-ce ?',es:'¿Qué tipo de habitación es esa?'},
  'p53-ex3-a1':{en:'It is a bright room.',de:'Es ist ein helles Zimmer.',it:'È una stanza luminosa.',fr:'C’est une chambre lumineuse.',es:'Es una habitación luminosa.'},
  'p53-ex3-a2':{en:'It was a red room.',de:'Es war ein rotes Zimmer.',it:'Era una stanza rossa.',fr:'C’était une chambre rouge.',es:'Era una habitación roja.'},
  'p53-ex4-q':{en:'Is the video interesting, or is it boring?',de:'Ist das Video interessant oder langweilig?',it:'Il video è interessante o noioso?',fr:'La vidéo est-elle intéressante ou ennuyeuse ?',es:'¿El video es interesante o aburrido?'},
  'p53-ex4-y':{en:'It is interesting. It is not boring.',de:'Es ist interessant. Es ist nicht langweilig.',it:'È interessante. Non è noioso.',fr:'C’est intéressant. Ce n’est pas ennuyeux.',es:'Es interesante. No es aburrido.'},
  'p53-ex4-n':{en:'It was not interesting. It was boring.',de:'Es war nicht interessant. Es war langweilig.',it:'Non era interessante. Era noioso.',fr:'Ce n’était pas intéressant. C’était ennuyeux.',es:'No era interesante. Era aburrido.'}
 };

 // Drill 1: 4 items x 2 options x 2 tenses = 16
 const d1Months={
  'p53-d1-1':{en:'April',de:'Im April',it:'Ad aprile',fr:'En avril',es:'En abril'},
  'p53-d1-2':{en:'April',de:'Im April',it:'Ad aprile',fr:'En avril',es:'En abril'},
  'p53-d1-3':{en:'September',de:'Im September',it:'A settembre',fr:'En septembre',es:'En septiembre'},
  'p53-d1-4':{en:'September',de:'Im September',it:'A settembre',fr:'En septembre',es:'En septiembre'}
 };
 const d1Adjs={
  samui:{en:'cold',de:'kalt',it:'freddo',fr:'froid',es:'frío'},
  suzushii:{en:'cool',de:'kühl',it:'fresco',fr:'frais',es:'fresco'},
  atsui:{en:'hot',de:'heiß',it:'caldo',fr:'chaud',es:'caluroso'},
  atatakai:{en:'warm',de:'warm',it:'mite',fr:'doux',es:'templado'}
 };
 const d1Opts={'p53-d1-1':['samui','suzushii'],'p53-d1-2':['atsui','atatakai'],'p53-d1-3':['atsui','atatakai'],'p53-d1-4':['samui','suzushii']};
 for(const [id,opts] of Object.entries(d1Opts)){
  for(const opt of opts){
   T[`${id}:present:${opt}`]={
    en:`${d1Months[id].en} is ${d1Adjs[opt].en}.`,
    de:`${d1Months[id].de} ist es ${d1Adjs[opt].de}.`,
    it:`${d1Months[id].it} fa ${d1Adjs[opt].it}.`,
    fr:`${d1Months[id].fr}, il fait ${d1Adjs[opt].fr}.`,
    es:`${d1Months[id].es} hace ${d1Adjs[opt].es}.`
   };
   T[`${id}:past:${opt}`]={
    en:`${d1Months[id].en} was ${d1Adjs[opt].en}.`,
    de:`${d1Months[id].de} war es ${d1Adjs[opt].de}.`,
    it:`${d1Months[id].it} faceva ${d1Adjs[opt].it}.`,
    fr:`${d1Months[id].fr}, il faisait ${d1Adjs[opt].fr}.`,
    es:`${d1Months[id].es} hacía ${d1Adjs[opt].es}.`
   };
  }
 }

 // Drill 1: added same-format Present/Past pairs, 6 items x 2 choices x 2 tenses
 const d1Added={
  'p53-d1-5':{
   samui:{present:['Today is cold.','Heute ist es kalt.','Oggi fa freddo.','Aujourd’hui, il fait froid.','Hoy hace frío.'],past:['Today was cold.','Heute war es kalt.','Oggi faceva freddo.','Aujourd’hui, il faisait froid.','Hoy hacía frío.']},
   tsumetai:{present:['Today feels cold.','Heute fühlt es sich kalt an.','Oggi fa freddo.','Aujourd’hui, il fait froid.','Hoy hace frío.'],past:['It felt cold today.','Heute fühlte es sich kalt an.','Oggi faceva freddo.','Aujourd’hui, il faisait froid.','Hoy hacía frío.']}
  },
  'p53-d1-6':{
   samui:{present:['Your older brother is a cold person.','Dein älterer Bruder ist ein kalter Mensch.','Tuo fratello maggiore è una persona fredda.','Ton grand frère est une personne froide.','Tu hermano mayor es una persona fría.'],past:['Your older brother was a cold person.','Dein älterer Bruder war ein kalter Mensch.','Tuo fratello maggiore era una persona fredda.','Ton grand frère était une personne froide.','Tu hermano mayor era una persona fría.']},
   tsumetai:{present:['Your older brother is a cold person.','Dein älterer Bruder ist ein kalter Mensch.','Tuo fratello maggiore è una persona fredda.','Ton grand frère est une personne froide.','Tu hermano mayor es una persona fría.'],past:['Your older brother was a cold person.','Dein älterer Bruder war ein kalter Mensch.','Tuo fratello maggiore era una persona fredda.','Ton grand frère était une personne froide.','Tu hermano mayor era una persona fría.']}
  },
  'p53-d1-7':{
   samui:{present:['This tea is cold.','Dieser Tee ist kalt.','Questo tè è freddo.','Ce thé est froid.','Este té está frío.'],past:['This tea was cold.','Dieser Tee war kalt.','Questo tè era freddo.','Ce thé était froid.','Este té estaba frío.']},
   tsumetai:{present:['This tea is cold.','Dieser Tee ist kalt.','Questo tè è freddo.','Ce thé est froid.','Este té está frío.'],past:['This tea was cold.','Dieser Tee war kalt.','Questo tè era freddo.','Ce thé était froid.','Este té estaba frío.']}
  },
  'p53-d1-8':{
   suzushii:{present:['This sake is cool.','Dieser Sake ist kühl.','Questo sake è fresco.','Ce saké est frais.','Este sake está fresco.'],past:['This sake was cool.','Dieser Sake war kühl.','Questo sake era fresco.','Ce saké était frais.','Este sake estaba fresco.']},
   tsumetai:{present:['This sake is cold.','Dieser Sake ist kalt.','Questo sake è freddo.','Ce saké est froid.','Este sake está frío.'],past:['This sake was cold.','Dieser Sake war kalt.','Questo sake era freddo.','Ce saké était froid.','Este sake estaba frío.']}
  },
  'p53-d1-9':{
   kakkoii:{present:['That student is cool.','Dieser Student ist cool.','Quello studente è figo.','Cet étudiant est cool.','Ese estudiante es genial.'],past:['That student was cool.','Dieser Student war cool.','Quello studente era figo.','Cet étudiant était cool.','Ese estudiante era genial.']},
   suzushii:{present:['That student is cool in temperature.','Dieser Student ist kühl.','Quello studente è fresco.','Cet étudiant est frais.','Ese estudiante está fresco.'],past:['That student was cool in temperature.','Dieser Student war kühl.','Quello studente era fresco.','Cet étudiant était frais.','Ese estudiante estaba fresco.']}
  },
  'p53-d1-10':{
   sono_hito:{present:['That person is old.','Diese Person ist alt.','Quella persona è vecchia.','Cette personne est vieille.','Esa persona es vieja.'],past:['That person was old.','Diese Person war alt.','Quella persona era vecchia.','Cette personne était vieille.','Esa persona era vieja.']},
   sono_tokei:{present:['That watch is old.','Diese Uhr ist alt.','Quell’orologio è vecchio.','Cette montre est vieille.','Ese reloj es viejo.'],past:['That watch was old.','Diese Uhr war alt.','Quell’orologio era vecchio.','Cette montre était vieille.','Ese reloj era viejo.']}
  }
 };
 const d1Languages=['en','de','it','fr','es'];
 for(const [id,options] of Object.entries(d1Added))for(const [choice,forms] of Object.entries(options))for(const tense of ['present','past']){
  T[`${id}:${tense}:${choice}`]=Object.fromEntries(d1Languages.map((language,index)=>[language,forms[tense][index]]));
 }

 // Drill 2: 6 items x 6 adverbs x 2 tenses = 72
 const d2Adjs=[
  ['p53-d2-1',{en:'fun',de:'schön',it:'divertente',fr:'amusant',es:'divertido'}],
  ['p53-d2-2',{en:'happy',de:'glücklich',it:'felice',fr:'heureux',es:'feliz'}],
  ['p53-d2-3',{en:'sad',de:'traurig',it:'triste',fr:'triste',es:'triste'}],
  ['p53-d2-4',{en:'embarrassed',de:'verlegen',it:'imbarazzato',fr:'gêné',es:'avergonzado'}],
  ['p53-d2-5',{en:'in pain',de:'schmerzhaft',it:'doloroso',fr:'douloureux',es:'doloroso'}],
  ['p53-d2-6',{en:'frustrated',de:'frustriert',it:'frustrato',fr:'frustré',es:'frustrado'}]
 ];
 const d2Advs={
  sugoku:{neg:false,en:'extremely',de:'extrem',it:'estremamente',fr:'extrêmement',es:'extremadamente'},
  totemo:{neg:false,en:'very',de:'sehr',it:'molto',fr:'très',es:'muy'},
  maamaa:{neg:false,en:'fairly',de:'ziemlich',it:'abbastanza',fr:'assez',es:'bastante'},
  chotto:{neg:false,en:'a little',de:'ein bisschen',it:'un po’',fr:'un peu',es:'un poco'},
  amari:{neg:true,en:'not very',de:'nicht sehr',it:'non molto',fr:'pas très',es:'no muy'},
  zenzen:{neg:true,en:'not at all',de:'überhaupt nicht',it:'per niente',fr:'pas du tout',es:'para nada'}
 };
 for(const [id,adj] of d2Adjs){
  for(const [advId,adv] of Object.entries(d2Advs)){
   T[`${id}:present:${advId}`]={
    en:`Right now, I feel ${adv.en} ${adj.en}.`,
    de:`Jetzt fühle ich mich ${adv.de} ${adj.de}.`,
    it:`Adesso mi sento ${adv.it} ${adj.it}.`,
    fr:`Maintenant, je me sens ${adv.fr} ${adj.fr}.`,
    es:`Ahora me siento ${adv.es} ${adj.es}.`
   };
   T[`${id}:past:${advId}`]={
    en:`At that time, I felt ${adv.en} ${adj.en}.`,
    de:`Damals fühlte ich mich ${adv.de} ${adj.de}.`,
    it:`Allora mi sentivo ${adv.it} ${adj.it}.`,
    fr:`À ce moment-là, je me sentais ${adv.fr} ${adj.fr}.`,
    es:`En ese momento me sentía ${adv.es} ${adj.es}.`
   };
  }
 }

 // Drill 3: 5 cards x (Q 2 tenses + A1 2 tenses + A2 2 tenses) = 30
 const d3Cards=[
  ['p53-d3-1',
   {en:'room',de:{art:'ein',n:'Zimmer',g:'n'},it:{art:'una',n:'stanza',g:'f'},fr:{art:'une',n:'chambre',g:'f'},es:{art:'una',n:'habitación',g:'f'}},
   'kurai','kuroi'],
  ['p53-d3-2',
   {en:'bicycle',de:{art:'ein',n:'Fahrrad',g:'n'},it:{art:'una',n:'bicicletta',g:'f'},fr:{art:'un',n:'vélo',g:'m'},es:{art:'una',n:'bicicleta',g:'f'}},
   'kuroi','karui'],
  ['p53-d3-3',
   {en:'teacher',de:{art:'ein',n:'Lehrer',g:'m'},it:{art:'un',n:'insegnante',g:'m'},fr:{art:'un',n:'professeur',g:'m'},es:{art:'un',n:'profesor',g:'m'}},
   'kirei','kirai'],
  ['p53-d3-4',
   {en:'song',de:{art:'ein',n:'Lied',g:'n'},it:{art:'una',n:'canzone',g:'f'},fr:{art:'une',n:'chanson',g:'f'},es:{art:'una',n:'canción',g:'f'}},
   'kurai','kirai'],
  ['p53-d3-5',
   {en:'dog',de:{art:'ein',n:'Hund',g:'m'},it:{art:'un',n:'cane',g:'m'},fr:{art:'un',n:'chien',g:'m'},es:{art:'un',n:'perro',g:'m'}},
   'kawaii','kowai']
 ];
 const d3Adjs={
  kurai:{en:'dark',de:{m:'dunkler',n:'dunkles'},it:{m:'buio',f:'buia'},fr:{m:'sombre',f:'sombre'},es:{m:'oscuro',f:'oscura'}},
  kuroi:{en:'black',de:{m:'schwarzer',n:'schwarzes'},it:{m:'nero',f:'nera'},fr:{m:'noir',f:'noire'},es:{m:'negro',f:'negra'}},
  karui:{en:'light',de:{m:'leichter',n:'leichtes'},it:{m:'leggero',f:'leggera'},fr:{m:'léger',f:'légère'},es:{m:'ligero',f:'ligera'}},
  kirei:{en:'pretty',de:{m:'hübscher',n:'hübsches'},it:{m:'bello',f:'bella'},fr:{m:'joli',f:'jolie'},es:{m:'bonito',f:'bonita'}},
  kirai:{en:'disliked',de:{m:'unbeliebter',n:'unbeliebtes'},it:{m:'antipatico',f:'antipatica'},fr:{m:'détesté',f:'détestée'},es:{m:'antipático',f:'antipática'}},
  kawaii:{en:'cute',de:{m:'süßer',n:'süßes'},it:{m:'carino',f:'carina'},fr:{m:'mignon',f:'mignonne'},es:{m:'lindo',f:'linda'}},
  kowai:{en:'scary',de:{m:'gruseliger',n:'gruseliges'},it:{m:'spaventoso',f:'spaventosa'},fr:{m:'effrayant',f:'effrayante'},es:{m:'aterrador',f:'aterradora'}}
 };
 for(const [cid,noun,a1,a2] of d3Cards){
  T[`${cid}-q:present`]={
   en:`What kind of ${noun.en} is that?`,
   de:`Was für ${noun.de.art} ${noun.de.n} ist das?`,
   it:`Che tipo di ${noun.it.n} è quello?`,
   fr:`Quel genre de ${noun.fr.n} est-ce ?`,
   es:`¿Qué tipo de ${noun.es.n} es ese?`
  };
  T[`${cid}-q:past`]={
   en:`What kind of ${noun.en} was that?`,
   de:`Was für ${noun.de.art} ${noun.de.n} war das?`,
   it:`Che tipo di ${noun.it.n} era quello?`,
   fr:`Quel genre de ${noun.fr.n} était-ce ?`,
   es:`¿Qué tipo de ${noun.es.n} era ese?`
  };
  for(const [suffix,adjId] of [['a1',a1],['a2',a2]]){
   const a=d3Adjs[adjId];
   T[`${cid}-${suffix}:${adjId}:present`]={
    en:`It is a ${a.en} ${noun.en}.`,
    de:`Es ist ${noun.de.art} ${a.de[noun.de.g]} ${noun.de.n}.`,
    it:`È ${noun.it.art} ${noun.it.n} ${a.it[noun.it.g]}.`,
    fr:`C’est ${noun.fr.art} ${noun.fr.n} ${a.fr[noun.fr.g]}.`,
    es:`Es ${noun.es.art} ${noun.es.n} ${a.es[noun.es.g]}.`
   };
   T[`${cid}-${suffix}:${adjId}:past`]={
    en:`It was a ${a.en} ${noun.en}.`,
    de:`Es war ${noun.de.art} ${a.de[noun.de.g]} ${noun.de.n}.`,
    it:`Era ${noun.it.art} ${noun.it.n} ${a.it[noun.it.g]}.`,
    fr:`C’était ${noun.fr.art} ${noun.fr.n} ${a.fr[noun.fr.g]}.`,
    es:`Era ${noun.es.art} ${noun.es.n} ${a.es[noun.es.g]}.`
   };
  }
 }

 // Drill 4: 9 cards x (Q 2 + Yes 2 + No 2) = 54
 const d4Cards=[
  ['p53-d4-1',{en:'the problem',de:'das Problem',it:'Il problema',fr:'Le problème',es:'el problema'},{en:'easy',de:'einfach',it:'facile',fr:'facile',es:'fácil'},{en:'difficult',de:'schwierig',it:'difficile',fr:'difficile',es:'difícil'},false],
  ['p53-d4-2',{en:'the library',de:'die Bibliothek',it:'La biblioteca',fr:'La bibliothèque',es:'la biblioteca'},{en:'quiet',de:'ruhig',it:'silenziosa',fr:'calme',es:'tranquila'},{en:'noisy',de:'laut',it:'rumorosa',fr:'bruyante',es:'ruidosa'},false],
  ['p53-d4-3',{en:'the weekend',de:'das Wochenende',it:'Il fine settimana',fr:'Le week-end',es:'el fin de semana'},{en:'free',de:'frei',it:'libero',fr:'libre',es:'libre'},{en:'busy',de:'beschäftigt',it:'impegnato',fr:'occupé',es:'ocupado'},false],
  ['p53-d4-4',{en:'the channel',de:'der Kanal',it:'Il canale',fr:'La chaîne',es:'el canal'},{en:'famous',de:'bekannt',it:'famoso',fr:'célèbre',es:'famoso'},{en:'unknown',de:'unbekannt',it:'sconosciuto',fr:'inconnu',es:'desconocido'},false],
  ['p53-d4-5',{en:'the idea',de:'die Idee',it:'L’idea',fr:'L’idée',es:'la idea'},{en:'bad',de:'schlecht',it:'cattiva',fr:'mauvaise',es:'mala'},{en:'okay',de:'in Ordnung',it:'buona',fr:'bonne',es:'buena'},false],
  ['p53-d4-6',{en:'my younger brother',de:'mein jüngerer Bruder',it:'Mio fratello minore',fr:'Mon petit frère',es:'mi hermano menor'},{en:'stylish',de:'stilvoll',it:'elegante',fr:'élégant',es:'elegante'},{en:'uncool',de:'uncool',it:'fuori moda',fr:'ringard',es:'pasado de moda'},false],
  ['p53-d4-7',{en:'the bus',de:'der Bus',it:'L’autobus',fr:'Le bus',es:'el autobús'},{en:'convenient',de:'praktisch',it:'comodo',fr:'pratique',es:'cómodo'},{en:'inconvenient',de:'unpraktisch',it:'scomodo',fr:'peu pratique',es:'incómodo'},false],
  ['p53-d4-8',{en:'the pizza',de:'die Pizza',it:'La pizza',fr:'La pizza',es:'la pizza'},{en:'disliked',de:'unbeliebt',it:'sgradita',fr:'détestée',es:'desagradable'},{en:'good',de:'gut',it:'buona',fr:'bonne',es:'buena'},false],
  ['p53-d4-9',{en:'the housework',de:'die Hausarbeit',it:'I lavori domestici',fr:'Les tâches ménagères',es:'las tareas del hogar'},{en:'hard',de:'anstrengend',it:'faticosi',fr:'fatigantes',es:'duras'},{en:'easy',de:'leicht',it:'facili',fr:'faciles',es:'fáciles'},true]
 ];
 for(const [cid,noun,a,b,pl] of d4Cards){
  T[`${cid}-q:present`]={
   en:`Is ${noun.en} ${a.en}, or is it ${b.en}?`,
   de:`Ist ${noun.de} ${a.de} oder ${b.de}?`,
   it:`${noun.it} ${pl?'sono':'è'} ${a.it} o ${b.it}?`,
   fr:`${noun.fr} ${pl?'sont':'est'} ${a.fr} ou ${b.fr} ?`,
   es:`¿${noun.es.charAt(0).toUpperCase()+noun.es.slice(1)} ${pl?'son':'es'} ${a.es} o ${b.es}?`
  };
  T[`${cid}-q:past`]={
   en:`Was ${noun.en} ${a.en}, or was it ${b.en}?`,
   de:`War ${noun.de} ${a.de} oder ${b.de}?`,
   it:`${noun.it} ${pl?'erano':'era'} ${a.it} o ${b.it}?`,
   fr:`${noun.fr} ${pl?'étaient':'était'} ${a.fr} ou ${b.fr} ?`,
   es:`¿${noun.es.charAt(0).toUpperCase()+noun.es.slice(1)} ${pl?'eran':'era'} ${a.es} o ${b.es}?`
  };
  T[`${cid}-a:present:yes`]={
   en:`It is ${a.en}. It is not ${b.en}.`,
   de:`Es ist ${a.de}. Es ist nicht ${b.de}.`,
   it:`${pl?'Sono':'È'} ${a.it}. ${pl?'Non sono':'Non è'} ${b.it}.`,
   fr:`${pl?'Elles sont':'C’est'} ${a.fr}. ${pl?'Elles ne sont pas':'Ce n’est pas'} ${b.fr}.`,
   es:`${pl?'Son':'Es'} ${a.es}. ${pl?'No son':'No es'} ${b.es}.`
  };
  T[`${cid}-a:past:yes`]={
   en:`It was ${a.en}. It was not ${b.en}.`,
   de:`Es war ${a.de}. Es war nicht ${b.de}.`,
   it:`${pl?'Erano':'Era'} ${a.it}. ${pl?'Non erano':'Non era'} ${b.it}.`,
   fr:`${pl?'Elles étaient':'C’était'} ${a.fr}. ${pl?'Elles n’étaient pas':'Ce n’était pas'} ${b.fr}.`,
   es:`${pl?'Eran':'Era'} ${a.es}. ${pl?'No eran':'No era'} ${b.es}.`
  };
  T[`${cid}-a:present:no`]={
   en:`It is not ${a.en}. It is ${b.en}.`,
   de:`Es ist nicht ${a.de}. Es ist ${b.de}.`,
   it:`${pl?'Non sono':'Non è'} ${a.it}. ${pl?'Sono':'È'} ${b.it}.`,
   fr:`${pl?'Elles ne sont pas':'Ce n’est pas'} ${a.fr}. ${pl?'Elles sont':'C’est'} ${b.fr}.`,
   es:`${pl?'No son':'No es'} ${a.es}. ${pl?'Son':'Es'} ${b.es}.`
  };
  T[`${cid}-a:past:no`]={
   en:`It was not ${a.en}. It was ${b.en}.`,
   de:`Es war nicht ${a.de}. Es war ${b.de}.`,
   it:`${pl?'Non erano':'Non era'} ${a.it}. ${pl?'Erano':'Era'} ${b.it}.`,
   fr:`${pl?'Elles n’étaient pas':'Ce n’était pas'} ${a.fr}. ${pl?'Elles étaient':'C’était'} ${b.fr}.`,
   es:`${pl?'No eran':'No era'} ${a.es}. ${pl?'Eran':'Era'} ${b.es}.`
  };
 }
 return T;
})();
function translationFor(key,language,alternateKey){return P53_TRANSLATIONS[key]?.[language]||P53_TRANSLATIONS[alternateKey]?.[language]||P00_TRANSLATIONS[key]?.[language]||P00_TRANSLATIONS[alternateKey]?.[language]||'';}

function p53ExampleText(spec,style=speechStyle){
 const model=String(spec.model||'');
 if(style==='formal')return model;
 if(spec.p53Ex==='dr8-fixed'){
  const informal=model.replace(/です。$/u,'。');
  return style==='casual'?informal.replace(/。$/u,'よ。'):informal;
 }
 if(spec.p53Ex==='dr9-fixed'){
  if(spec.id==='p53-ex3-q')return style==='casual'?'それ、どんなへや？':'それは、どんなへやか？';
  if(spec.id==='p53-ex3-a1')return style==='casual'?'あかるいへやだよ。':'あかるいへやだ。';
  if(spec.id==='p53-ex3-a2')return style==='casual'?'あかいへやだったよ。':'あかいへやだった。';
 }
 if(spec.p53Ex==='dr10-fixed'){
  if(spec.id==='p53-ex4-q')return style==='casual'?'どうがは、おもしろい？つまらない？':'どうがは、おもしろいか？つまらないか？';
  const informal=model.replace(/です。/gu,'。');
  return style==='casual'?informal.replace(/。/gu,'よ。'):informal;
 }
 return model;
}

const P53_D10_NA_ADJ_IDS=new Set(['kantan','shizuka','hima','yuumei','mumei','dame','daijoubu','oshare','benri','fuben','iya','taihen','raku']);
function p53CasualSentenceVariants(sentence){
 const stem=String(sentence||'').replace(/(?:よね|よ|ね)?。$/u,'');
 return [`${stem}。`,`${stem}よ。`,`${stem}ね。`,`${stem}よね。`];
}

const sections=[
 {title:'Drill 1: Temperature Adjectives — Absolute and Relative',instruction:'Choose an adjective that fits the season and make a Present or Past sentence.',copyFocus:'Temperature adjectives and tense',cards:[
  [{id:'p53-d1-1',cardId:'p53-d1-1',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['shigatsu'],prompt:'四月',options:['samui','suzushii'],correct:'samui',polarity:'positive',invalidNotes:{suzushii:'すずしい describes a relative temperature and is used in contrast to あつい. April can be cold but not hot, so choose さむい.'}}],
  [{id:'p53-d1-2',cardId:'p53-d1-2',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['shigatsu'],prompt:'四月',options:['atsui','atatakai'],correct:'atatakai',polarity:'negative',invalidNotes:{atsui:'あつい describes an absolute temperature. April is warm but not hot, so use あたたかい in contrast to さむい.'}}],
  [{id:'p53-d1-3',cardId:'p53-d1-3',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['kyuu'],prompt:'九月',options:['atsui','atatakai'],correct:'atsui',polarity:'positive',invalidNotes:{atatakai:'あたたかい describes a relative temperature and is used in contrast to さむい. September is hot but not merely warm, so choose あつい.'}}],
  [{id:'p53-d1-4',cardId:'p53-d1-4',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['kyuu'],prompt:'九月',options:['samui','suzushii'],correct:'suzushii',polarity:'negative',invalidNotes:{samui:'さむい describes an absolute temperature. September is cool but not cold, so use すずしい in contrast to あつい.'}}],
  [{id:'p53-d1-5',cardId:'p53-d1-5',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['kyou'],prompt:'今日',options:['samui','tsumetai'],correct:'samui',polarity:'positive',invalidNotes:{tsumetai:'つめたい describes things you touch or drink, not weather or air temperature. Today\'s weather is cold but not hot, so choose さむい.'}}],
  [{id:'p53-d1-6',cardId:'p53-d1-6',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['oniisan'],cueSuffixIds:['hito'],prompt:'おにいさん',nounSuffix:'人',options:['samui','tsumetai'],correct:'tsumetai',polarity:'positive',invalidNotes:{samui:'さむい describes cold weather or air temperature, not a person\'s personality.'}}],
  [{id:'p53-d1-7',cardId:'p53-d1-7',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['kono_ocha'],prompt:'このお茶',options:['samui','tsumetai'],correct:'tsumetai',polarity:'positive',invalidNotes:{samui:'さむい describes cold weather or air temperature, not food or drinks.'}}],
  [{id:'p53-d1-8',cardId:'p53-d1-8',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['kono_osake'],prompt:'このお酒',options:['suzushii','tsumetai'],correct:'tsumetai',polarity:'positive',invalidNotes:{suzushii:'すずしい describes pleasant, cool air or weather, not drinks.'}}],
  [{id:'p53-d1-9',cardId:'p53-d1-9',p53:'dr7',hasSelect:true,showTenseSelect:true,cueIds:['sono_gakusei'],prompt:'そのがくせい',options:['kakkoii','suzushii'],correct:'kakkoii',polarity:'positive',invalidNotes:{suzushii:'すずしい means "cool" in terms of air temperature, not stylish or attractive.'}}],
  [{id:'p53-d1-10',cardId:'p53-d1-10',p53:'dr7',hasSelect:true,showTenseSelect:true,selectBeforeCue:true,nounSelect:true,fixedAdjective:'furui',cueIds:['furui'],options:['sono_hito','sono_tokei'],correct:'sono_tokei',polarity:'positive',invalidNotes:{sono_hito:'ふるい means "old" for things or objects, not for people.'}}]
 ]},
 {title:'Drill 2: Feelings (〜しい) with Degree Adverbs',instruction:'Choose a degree adverb and tense. あまり and ぜんぜん use the negative form.',copyFocus:'Degree adverb, polarity and tense',examples:[
  {id:'p53-ex2-1',p53Ex:'dr8-fixed',tense:'present',cueIds:['ima','chotto','sabishii'],model:'今、ちょっとさびしいです。'},
  {id:'p53-ex2-2',p53Ex:'dr8-fixed',tense:'past',cueIds:['sonotoki','amari','sabishii'],model:'その時、あまりさびしくなかったです。'}
 ],cards:[['tanoshii','たのしい','楽しい'],['ureshii','うれしい','嬉しい'],['kanashii','かなしい','悲しい'],['hazukashii','はずかしい','恥ずかしい'],['kurushii','くるしい','苦しい'],['kuyashii','くやしい','悔しい']].map(([id,hira,kanji],i)=>[{id:`p53-d2-${i+1}`,cardId:`p53-d2-${i+1}`,p53:'dr8',hasSelect:true,showTenseSelect:true,cueIds:['ima',id],adjectiveKanji:kanji,adjectiveHira:hira}])},
 {title:'Drill 3: Tricky Adjective Pairs',instruction:'Choose Present or Past and describe each noun with the selected adjective.',copyFocus:'Adjective pair and tense',examples:[
  {id:'p53-ex3-q',p53Ex:'dr9-fixed',kind:'Q',qa:'question',cueIds:['sore','donna','heya'],model:'それは、どんなへやですか。'},
  {id:'p53-ex3-a1',p53Ex:'dr9-fixed',kind:'A',qa:'answer',tense:'present',cueIds:['akarui','heya'],model:'あかるいへやです。'},
  {id:'p53-ex3-a2',p53Ex:'dr9-fixed',kind:'A',qa:'answer',tense:'past',cueIds:['akai','heya'],model:'あかいへやでした。'}
 ],cards:[
  ['heya','部屋','へや',['kurai','kuroi']],['e','絵','え',['akarui','akai']],['jitensha','自転車','じてんしゃ',['kuroi','karui']],['sensei','先生','せんせい',['kirei','kirai']],['kyoku','曲','きょく',['kurai','kirai']],['inu','犬','いぬ',['kawaii','kowai']]
 ].filter(([nounId])=>nounId!=='e').map(([nounId,noun,nounHira,options],i)=>[
  {id:`p53-d3-${i+1}-q`,cardId:`p53-d3-${i+1}`,kind:'Q',qa:'question',question:true,p53:'dr9-q',showTenseSelect:true,cueIds:['sore','donna',nounId],noun,nounHira},
  {id:`p53-d3-${i+1}-a1`,cardId:`p53-d3-${i+1}`,kind:'A',qa:'answer',p53:'dr9-a-fixed',adj:options[0],cueIds:[options[0],nounId],noun,nounId,nounHira},
  {id:`p53-d3-${i+1}-a2`,cardId:`p53-d3-${i+1}`,kindSpacer:'A',qa:'answer',p53:'dr9-a-fixed',adj:options[1],cueIds:[options[1],nounId],noun,nounId,nounHira}
 ])},
 {title:'Drill 4: Contrasting Opposites',instruction:'Choose Present or Past, then answer the two-choice question with Yes or No.',copyFocus:'Opposite adjectives and Y/N responses',examples:[
  {id:'p53-ex4-q',p53Ex:'dr10-fixed',kind:'Q',qa:'question',cueIds:['douga','omoshiroi','tsumaranai'],model:'どうがは、おもしろいですか。つまらないですか。'},
  {id:'p53-ex4-y',p53Ex:'dr10-fixed',kind:'A',qa:'response',answer:'yes',tense:'present',model:'おもしろいです。つまらなくないです。'},
  {id:'p53-ex4-n',p53Ex:'dr10-fixed',kind:'A',qa:'response',answer:'no',tense:'past',model:'おもしろくなかったです。つまらなかったです。'}
 ],cards:[
  ['mondai','問題','kantan','簡単','muzukashii','難しい'],['tosho','図書館','shizuka','静か','urusai','うるさい'],['shuumatsu','週末','hima','暇','isogashii','忙しい'],['channel','チャンネル','yuumei','有名','mumei','無名'],['idea','アイデア','dame','だめ','daijoubu','大丈夫'],['otouto','弟','oshare','おしゃれ','dasai','ださい'],['bus','バス','benri','便利','fuben','不便'],['pizza','ピザ','iya','嫌','ii','いい'],['kaji','家事','taihen','大変','raku','楽']
 ].map(([nounId,noun,aId,a,bId,b],i)=>{
  const forms={aId,bId,a,b,aNeg:a==='簡単'?'簡単じゃない':a==='静か'?'静かじゃない':a==='暇'?'暇じゃない':a==='有名'?'有名じゃない':a==='だめ'?'だめじゃない':a==='おしゃれ'?'おしゃれじゃない':a==='便利'?'便利じゃない':a==='嫌'?'嫌じゃない':'大変じゃない',bNeg:b==='難しい'?'難しくない':b==='うるさい'?'うるさくない':b==='忙しい'?'忙しくない':b==='無名'?'無名じゃない':b==='大丈夫'?'大丈夫じゃない':b==='ださい'?'ださくない':b==='不便'?'不便じゃない':b==='いい'?'よくない':'楽じゃない'};
  forms.aPast=a==='簡単'?'簡単でした':a==='静か'?'静かでした':a==='暇'?'暇でした':a==='有名'?'有名でした':a==='だめ'?'だめでした':a==='おしゃれ'?'おしゃれでした':a==='便利'?'便利でした':a==='嫌'?'嫌でした':'大変でした';
  forms.bPast=b==='難しい'?'難しかった':b==='うるさい'?'うるさかった':b==='忙しい'?'忙しかった':b==='無名'?'無名でした':b==='大丈夫'?'大丈夫でした':b==='ださい'?'ださかった':b==='不便'?'不便でした':b==='いい'?'よかった':'楽でした';
  forms.aPastNeg=forms.a==='簡単'?'簡単じゃなかった':forms.a==='静か'?'静かじゃなかった':forms.a==='暇'?'暇じゃなかった':forms.a==='有名'?'有名じゃなかった':forms.a==='だめ'?'だめじゃなかった':forms.a==='おしゃれ'?'おしゃれじゃなかった':forms.a==='便利'?'便利じゃなかった':forms.a==='嫌'?'嫌じゃなかった':'大変じゃなかった';
  forms.bPastNeg=forms.b==='難しい'?'難しくなかった':forms.b==='うるさい'?'うるさくなかった':forms.b==='忙しい'?'忙しくなかった':forms.b==='無名'?'無名じゃなかった':forms.b==='大丈夫'?'大丈夫じゃなかった':forms.b==='ださい'?'ださくなかった':forms.b==='不便'?'不便じゃなかった':forms.b==='いい'?'よくなかった':'楽じゃなかった';
  return [
  {id:`p53-d4-${i+1}-q`,cardId:`p53-d4-${i+1}`,kind:'Q',qa:'question',question:true,p53:'dr10-q',showTenseSelect:true,cueIds:[nounId,aId,bId],noun,...forms},
  {id:`p53-d4-${i+1}-a`,cardId:`p53-d4-${i+1}`,kind:'A',qa:'response',p53:'dr10-a',yn:true,unselected:true,noun,...forms}
  ];
 })}
];
const P96_PLAIN_REPLACEMENTS=[
 ['飲みませんでしたね。','飲まなかった。'],['飲み[ませんでした]ね。','飲まなかった。'],['読みませんでしたね。','読まなかった。'],['しませんでしたね。','しなかった。'],
 ['飲みましたか。','飲んだ？'],['読みましたか。','読んだ？'],['しましたか。','した？'],
 ['作りましたか。','作った？'],['電話しましたか。','電話した？'],['しめましたか。','しめた？'],
 ['作ります。','作る。'],['電話します。','電話する。'],['しめます。','しめる。'],
 ['飲んでいません。','飲んでいない。'],['飲ん[でいません]。','飲ん[でいない]。'],['読んでいません。','読んでいない。'],['さんぽしていません。','さんぽしていない。'],
 ['ていません。','ていない。'],['でいません。','でいない。'],
 ['[まだです]。','[まだだ]。'],['まだです。','まだだ。']
];
function p96ApplyPlainReplacements(text){
 let v=String(text||'');
 for(const [a,b] of P96_PLAIN_REPLACEMENTS)v=v.split(a).join(b);
 return v;
}
function p96ApplyCasualEndParticles(spec,body){
 if(spec?.p96Group==='dr2'&&!spec.question&&spec.qa==='answer'){
  body=body.replace(/\[?まだだ\]?。/u,'まだだよ。');
  body=body.replace(/今、([^。]+)。$/u,'今、$1ね。');
 }
 return body;
}
function p96StyledModelText(spec,style=speechStyle){
 const source=String(spec?.model||'');
 if(style==='formal'||!source)return source;
 let body=p96ApplyPlainReplacements(source);
 if(style==='casual'){
  body=body.replace(/(?:飲ま|読ま|し)なかった。/u,m=>m.slice(0,-1)+'ね。');
  body=body.replace(/([てで])(\[?)い(ない|る|た|なかった)/u,'$1$2$3');
  body=body.replace(/^いいえ[、,]?/u,'ううん、');
  body=body.replace(/(?<!何)を(、?)(?=作|しめ|飲|読|し)/u,'$1');
  body=p96ApplyCasualEndParticles(spec,body);
  if(!spec.question&&!body.endsWith('ね。'))body=body.replace(/。$/u,'よ。');
  return body;
 }
 body=body.replace(/^いいえ[、,]?/u,'');
 if(spec.question&&!spec.confirmation&&style==='informal')body=body.replace(/(?<!か)(?=？)/gu,'か');
 return body;
}
function p96StyledCandidate(candidate,style,spec){
 let value=String(candidate||'');
 if(style==='formal')return value;
 value=p96ApplyPlainReplacements(value);
 if(style==='casual'){
  value=value.replace(/(?:飲ま|読ま|し)なかった。/u,m=>m.slice(0,-1)+'ね。');
  value=value.replace(/([てで])い(ない|る|た|なかった)([。？]?)/u,'$1$2$3');
  value=value.replace(/^いいえ[、,]?/u,'ううん、');
  value=p96ApplyCasualEndParticles(spec,value);
  if(!spec.question&&!value.endsWith('ね。'))value=value.replace(/。$/u,'よ。');
  return value;
 }
 value=value.replace(/^いいえ[、,]?/u,'');
 return value;
}
function p96StyleAnswerCandidates(spec,style){
 const source=spec.answerRule?.accepted||[];
 let candidates=source.map(candidate=>p96StyledCandidate(candidate,style,spec));
 if(spec.question&&!spec.confirmation&&style==='informal'){
  candidates.push(...candidates.map(v=>v.replace(/？$/u,'か？')));
 }
 if(style==='formal'&&spec.p96Group==='dr2'&&spec.qa==='answer'){
  candidates=candidates.flatMap(value=>{
   const firstClause=value.match(/^([^。]+です)(?:よね|よ|ね)?(。.+)$/u);
   if(!firstClause)return [value];
   return ['','よ','ね','よね'].map(particle=>firstClause[1]+particle+firstClause[2]);
  });
 }
 if(spec.p96Group==='dr2'&&spec.qa==='answer'&&style!=='formal'){
  const expanded=[];
  for(const v of candidates){
   expanded.push(v);
   if(/まだ(?:だよ|だ)?。/u.test(v)){
    const firstClauses=style==='informal'?['まだ。','まだだ。']:['まだ。','まだだ。','まだだよ。'];
    for(const first of firstClauses)expanded.push(v.replace(/まだ(?:だよ|だ)?。/u,first));
   }
  }
  candidates=expanded;
 }
 if(style==='casual'){
  candidates.push(...candidates.map(v=>v.replace(/(?<!何)を[、,]?(?=作|しめ|飲|読|し)/gu,'')));
 }
 if(spec.qa==='answer'&&spec.cueIds?.[0]==='iie'){
  candidates=candidates.flatMap(value=>{
   const body=value.replace(LEADING_NEG_RESPONSE_RE,'');
   return body?[body,...NEG_RESPONSE_WORDS[style].map(word=>word+'、'+body)]:[];
  });
 }
 return [...new Set(candidates.filter(Boolean))];
}
const P00_PLAIN_ENDINGS=[
 ['飲んでいません','飲んでいない'],['住んでいます','住んでいる'],
 ['飲みました','飲んだ'],['はじめます','はじめる'],['します','する'],['です','だ']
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
 return body+(question?(style==='informal'?'か？':'？'):'。');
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
function p53TenseFor(cardId){return choices.get('tense:'+cardId)==='past'?'past':'present';}
function p53SelectFor(cardId){return choices.get('select:'+cardId)||'';}
function buildP53RowContent(r,style=speechStyle){
 const tense=r.tense||'present',past=(tense==='past');
 if(r.p53==='dr7'){
  const adjective=words[r.nounSelect?r.fixedAdjective:r.selectedChoice]?.kanji||'';
  const stem=adjective.endsWith('い')?adjective.slice(0,-1):adjective;
  const iiStem=adjective.endsWith('いい')?adjective.slice(0,-2):null;
  const negative=r.polarity==='negative';
  const core=negative?(past?(iiStem!==null?`${iiStem}よくなかった`:`${stem}くなかった`):(iiStem!==null?`${iiStem}よくない`:`${stem}くない`)):(past?(iiStem!==null?`${iiStem}よかった`:`${stem}かった`):adjective);
  if(r.nounSuffix){
   const copula=style==='formal'?(past?'でした':'です'):style==='casual'?(past?'だったよ':'だよ'):(past?'だった':'だ');
   const phrase=`${adjective}${r.nounSuffix}${copula}`;
   const text=`${r.prompt}は、${phrase}。`;
   return {text,question:false,accepted:style==='casual'?p53CasualSentenceVariants(text):[text],translationKey:`${r.id}:${tense}:${r.selectedChoice}`};
  }
  const predicate=style==='formal'?`${core}です`:style==='casual'?`${core}よ`:core;
  const prompt=r.nounSelect?(words[r.selectedChoice]?.kanji||''):r.prompt;
  const text=`${prompt}は、${predicate}。`;
  return {text,question:false,accepted:style==='casual'?p53CasualSentenceVariants(text):[text],translationKey:`${r.id}:${tense}:${r.selectedChoice}`};
 }
 if(r.p53==='dr8'){
  const adv=words[r.selectedChoice]?.kanji||'';
  const isNeg=(r.selectedChoice==='amari'||r.selectedChoice==='zenzen');
  const time=past?'その時':'今';
  const adjective=scriptMode==='kanji'?(r.adjectiveKanji||''):String(r.adjectiveHira||'');
  const stem=adjective.endsWith('い')?adjective.slice(0,-1):adjective;
  const core=isNeg?(past?`${stem}くなかった`:`${stem}くない`):(past?`${stem}かった`:adjective);
  const pred=style==='formal'?`${core}です`:style==='casual'?`${core}よ`:core;
  const text=`${time}、${adv}${pred}。`;
  const altPreds=style==='formal'?(isNeg?[`${core}です`,past?'楽しくありませんでした':'楽しくありません']:[`${core}です`]):style==='casual'?[`${core}よ`,core]:[core];
  const accepted=style==='casual'
   ?[...p53CasualSentenceVariants(text),...p53CasualSentenceVariants(`${adv}${core}よ。`)]
   :altPreds.flatMap(p=>[`${time}、${adv}${p}。`,`${adv}${p}。`]);
  return {text,question:false,accepted,translationKey:`${r.id}:${tense}:${r.selectedChoice}`};
 }
 if(r.p53==='dr9-q-bike'){
  const subj=style==='casual'?'それ':'それは';
  const pred=style==='formal'?(past?'どんな自転車でしたか。':'どんな自転車ですか。'):style==='informal'?(past?'どんな自転車だったか？':'どんな自転車か？'):(past?'どんな自転車だった？':'どんな自転車？');
  const text=`${subj}、${pred}`;
  const noKaPred=style==='informal'?pred.replace(/か(?=？)/u,''):pred;
  const accepted=style==='formal'
   ?[`それは、${pred}`,`それ、${pred}`,pred]
   :[`それは、${pred}`,`それ、${pred}`,pred,...(style==='informal'?[`それは、${noKaPred}`,`それ、${noKaPred}`,noKaPred]:[])];
  return {text,question:true,accepted,translationKey:`${r.id}:${tense}`};
 }
 if(r.p53==='dr9-a-bike'){
  const adj=r.adj==='karui'?'軽い':'黒い';
  const pred=style==='formal'?(past?'自転車でした':'自転車です'):style==='casual'?(past?'自転車だったよ':'自転車だよ'):(past?'自転車だった':'自転車だ');
  const text=`${adj}${pred}。`;
  const accepted=[`${adj}${pred}。`,`それは、${adj}${pred}。`,`それ、${adj}${pred}。`];
  return {text,question:false,accepted,translationKey:`${r.id}:${tense}`};
 }
 if(r.p53==='dr9-q'){
  const subj=style==='casual'?'それ':'それは';
  const pred=style==='formal'?(past?`どんな${r.noun}でしたか。`:`どんな${r.noun}ですか。`):style==='informal'?(past?`どんな${r.noun}だったか？`:`どんな${r.noun}か？`):(past?`どんな${r.noun}だった？`:`どんな${r.noun}？`);
  const text=`${subj}、${pred}`;
  const noKaPred=style==='informal'?pred.replace(/か(?=？)/u,''):pred;
  const accepted=style==='formal'
   ?[`それは、${pred}`,`それ、${pred}`,pred]
   :[`それは、${pred}`,`それ、${pred}`,pred,...(style==='informal'?[`それは、${noKaPred}`,`それ、${noKaPred}`,noKaPred]:[])];
  return {text,question:true,accepted,translationKey:P53_PAGE?`${r.id}:${tense}`:`p00-dr9-1-q:${tense}`};
 }
 if(r.p53==='dr9-a'){
  const adj=words[r.selectedChoice]?.kanji||'';
  const buildA=(a)=>{
   const pred=style==='formal'?(past?`${r.noun}でした`:`${r.noun}です`):style==='casual'?(past?`${r.noun}だったよ`:`${r.noun}だよ`):(past?`${r.noun}だった`:`${r.noun}だ`);
   return `${a}${pred}。`;
  };
  const text=buildA(adj);
  const tail=(a)=>style==='formal'?[`${a}${r.noun}${past?'でした':'です'}`]:style==='casual'?[`${a}${r.noun}${past?'だったよ':'だよ'}`,`${a}${r.noun}${past?'だった':'だ'}`]:[`${a}${r.noun}${past?'だった':'だ'}`];
  const accepted=tail(adj).flatMap(v=>[`${v}。`,`それは、${v}。`,`それ、${v}。`]);
  return {text,question:false,accepted,translationKey:`${r.id}:${r.selectedChoice}:${tense}`};
 }
 if(r.p53==='dr9-a-fixed'){
  const adjective=words[r.adj]?.kanji||'';
  const attributive=['kirei','kirai'].includes(r.adj)?`${adjective}な`:adjective;
  const predicate=style==='formal'?(past?'でした':'です'):style==='casual'?(past?'だったよ':'だよ'):(past?'だった':'だ');
  const text=`${attributive}${r.noun}${predicate}。`;
  const forms=style==='formal'?[`${attributive}${r.noun}${past?'でした':'です'}`]:style==='casual'?[`${attributive}${r.noun}${past?'だったよ':'だよ'}`]:[`${attributive}${r.noun}${past?'だった':'だ'}`];
  const accepted=forms.flatMap(form=>{
   const sentences=style==='casual'?p53CasualSentenceVariants(`${form}。`):[`${form}。`];
   return sentences.flatMap(sentence=>[sentence,`それは、${sentence}`,`それ、${sentence}`]);
  });
  return {text,question:false,accepted,translationKey:`${r.id}:${r.adj}:${tense}`};
 }
 if(r.p53==='dr10-q'){
  const subj=style==='casual'?r.noun:`${r.noun}は`;
  const rawA=past?(r.aPast||r.a):(r.aPresent||r.a),rawB=past?(r.bPast||r.b):(r.bPresent||r.b);
  const informalQuestionValue=(value,id)=>(style==='informal'||style==='casual')&&past&&P53_D10_NA_ADJ_IDS.has(id)?value.replace(/でした$/u,'だった'):value;
  const a=informalQuestionValue(rawA,r.aId),b=informalQuestionValue(rawB,r.bId);
  const form=value=>style==='formal'?(value.endsWith('です')||value.endsWith('でした')?value:`${value}です`):value;
  const p1=style==='formal'?`${form(a)}か。`:style==='informal'?`${a}か？`:`${a}？`;
  const p2=style==='formal'?`${form(b)}か。`:style==='informal'?`${b}か？`:`${b}？`;
  const text=`${subj}、${p1}${p2}`;
  const accepted=[text,text.replace(/[。？?]+$/u,''),`${r.noun}、${p1}${p2}`,`${p1}${p2}`];
  if(style==='informal'||style==='casual'){
   const noKa1=p1.replace(/か(?=？)/u,''),noKa2=p2.replace(/か(?=？)/u,'');
   for(const a of [p1,noKa1])for(const b of [p2,noKa2])accepted.push(`${r.noun}は、${a}${b}`,`${r.noun}、${a}${b}`,`${a}${b}`);
  }
  return {text,question:true,accepted,translationKey:P53_PAGE?`${r.id}:${tense}`:`p00-dr10-1-q:${tense}`};
 }
 if(r.p53==='dr10-a'){
  const isYes=(r.answer==='yes');
  let c1=isYes?(past?(r.aPast||r.a):(r.aPresent||r.a)):(past?(r.aPastNeg||r.aNeg):(r.aPresentNeg||r.aNeg));
  let c2=isYes?(past?(r.bPastNeg||r.bNeg):(r.bPresentNeg||r.bNeg)):(past?(r.bPast||r.b):(r.bPresent||r.b));
  if(style==='informal'||style==='casual'){
   const inflect=(value,id,positive)=>{
    if(!P53_D10_NA_ADJ_IDS.has(id))return value;
    if(past)return value.replace(/でした$/u,'だった');
    return positive?`${value}だ`:value;
   };
   c1=inflect(c1,r.aId,isYes);
   c2=inflect(c2,r.bId,!isYes);
  }
  const formalize=value=>value.endsWith('です')||value.endsWith('でした')?value:`${value}です`;
  const p1=style==='formal'?formalize(c1):style==='casual'?`${c1}よ`:c1;
  const p2=style==='formal'?formalize(c2):style==='casual'?`${c2}よ`:c2;
  const text=`${p1}。${p2}。`;
  const leads=style==='casual'
   ?(isYes?['','うん、']:['','ううん、','いや、'])
   :(isYes?P51_POS_RESPONSE_BY_STYLE[style]:P51_NEG_RESPONSE_BY_STYLE[style]);
  const p1Alts=style==='formal'?[c1]:style==='casual'?[p1,p1.replace(/よ$/,'')]:[p1];
  const p2Alts=style==='formal'?[c2]:style==='casual'?[p2,p2.replace(/よ$/,'')]:[p2];
  const accepted=[];
  if(style==='casual'){
   const clause1=p53CasualSentenceVariants(`${c1}。`).map(value=>value.slice(0,-1));
   const clause2=p53CasualSentenceVariants(`${c2}。`).map(value=>value.slice(0,-1));
   for(const l of leads)for(const a of clause1)for(const b of clause2)accepted.push(`${l}${a}。${b}。`);
  }else{
   for(const l of leads)for(const a of p1Alts)for(const b of p2Alts)accepted.push(`${l}${a}。${b}。`);
  }
  return {text,question:false,accepted,translationKey:P53_PAGE?`${r.id}:${tense}:${r.answer}`:`p00-dr10-1-a:${tense}:${r.answer}`};
 }
 return {text:'',question:false,accepted:[],translationKey:r.id};
}
function makeRow(id,spec,extra={}){
 const r={id,...spec,...extra};
 r.style=speechStyle;
 if(r.p53){
  if(r.unselected||r.invalidChoice){
   r.question=Boolean(spec.question);
   r.text='';
   r.hira='';
   r.ttsText='';
   r.translationKey='';
   r.answerRule=null;
   r.refs=[];
   return r;
  }
  const built=buildP53RowContent(r,r.style);
  r.question=built.question;
  r.text=built.text;
  r.hira=displayKana(r.text);
  r.translationKey=built.translationKey;
  r.answerRule={type:'exact',accepted:built.accepted};
  r.refs=r.text?[r.text,r.hira,...built.accepted]:[];
  if(r.text)STTDisplay.register(r.text,r.hira);
  return r;
 }
 if(r.p96){
  r.translationKey=spec.translationKey||spec.id;
  r.question=Boolean(spec.question);
  r.text=p96StyledModelText(r,r.style);
  r.hira=displayKana(r.text);
  if(r.answerRule)r.answerRule={...r.answerRule,accepted:p96StyleAnswerCandidates(r,r.style)};
  r.refs=r.text?[r.text,r.hira,...(r.answerRule?.accepted||[])]:[];
  const plainText=r.text.replace(/[[\]]/g,'');
  if(plainText)STTDisplay.register(plainText,displayKana(plainText));
  return r;
 }
 if(r.p51Pattern||r.selectDrink){
  if(r.unselected){
   r.question=false;
   r.text='';
   r.hira='';
   r.ttsText='';
   r.translationKey='';
   r.answerRule=null;
   r.refs=[];
   return r;
  }
  const built=buildP51RowContent(r,r.style);
  r.question=built.question;
  r.text=built.text;
  r.hira=displayKana(r.text);
  r.ttsText=built.ttsText;
  r.translationKey=r.selectDrink?`${r.id}:${r.drinkId}`:r.id;
  r.answerRule={type:'exact',accepted:built.accepted};
  r.refs=r.text?[r.text,r.hira,...built.accepted]:[];
  if(r.text)STTDisplay.register(r.text,r.hira);
  return r;
 }
 r.translationKey=spec.translationKey||(spec.responsePolarity?`${spec.id}-${spec.responsePolarity}`:spec.id);
 r.question=Boolean(spec.question);
 r.text=sentenceFor(r,r.style);
 r.hira=displayKana(r.text);
 if(r.answerRule)r.answerRule={...r.answerRule,accepted:styleAnswerCandidates(r,r.style)};
 r.refs=r.text?[r.text,r.hira,...(r.answerRule?.accepted||[])]:[];
 if(r.text)STTDisplay.register(r.text,r.hira);
 return r;
}
function rowsFor(si){return (sections[si]?.cards||[]).map(card=>card.map(spec=>{
 if(spec.p53){
  const tense=p53TenseFor(spec.cardId);
  const selectedChoice=spec.hasSelect?p53SelectFor(spec.cardId):'';
  const cueIds=spec.p53==='dr8'?[tense==='past'?'sonotoki':'ima',spec.cueIds?.[1]]:spec.cueIds;
  if(spec.yn){
   const answer=choices.get(spec.id)||'';
   if(!answer)return makeRow(spec.id,{...spec,cueIds,tense,answer:null},{unselected:true});
   return makeRow(spec.id,{...spec,cueIds,tense,answer,responsePolarity:answer},{unselected:false});
  }
  if(spec.hasSelect){
   if(!selectedChoice)return makeRow(spec.id,{...spec,cueIds,tense,selectedChoice:''},{unselected:true,invalidChoice:false});
   if(spec.correct&&selectedChoice!==spec.correct){
    return makeRow(spec.id,{...spec,cueIds,tense,selectedChoice},{
     unselected:false,
     invalidChoice:true,
     invalidNote:spec.invalidNotes?.[selectedChoice]||''
    });
   }
   return makeRow(spec.id,{...spec,cueIds,tense,selectedChoice},{unselected:false,invalidChoice:false});
  }
  return makeRow(spec.id,{...spec,cueIds,tense},{unselected:false,invalidChoice:false});
 }
 if(spec.selectDrink){
  const drinkId=choices.get(spec.id)||'';
  if(!drinkId)return makeRow(spec.id,spec,{drinkId:'',unselected:true});
  return makeRow(spec.id,{...spec,p51Pattern:'degree',subj:drinkId,drinkId,allowWatashi:true},{unselected:false});
 }
 if(!spec.yn)return makeRow(spec.id,spec);
 const answer=choices.get(spec.id);
 if(!answer)return makeRow(spec.id,{...spec,model:'',answer:null},{unselected:true});
 return makeRow(spec.id,{...spec,...spec.responseRules[answer],answer,responsePolarity:answer},{kind:'A',qa:'response',yn:true,unselected:false});
}));}
function classifyAnswer(raw,r){
 if(!r||r.unselected||r.invalidChoice||!r.answerRule)return null;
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
function keyFor(r){
 if(r.p53){
  const tense=p53TenseFor(r.cardId);
  const sel=r.hasSelect?(p53SelectFor(r.cardId)||'unselected'):'none';
  const yn=r.yn?(choices.get(r.id)||'unselected'):'none';
  return `${r.id}:${tense}:${sel}:${yn}`;
 }
 if(r.yn)return r.id+':'+(r.unselected?'unselected':r.answer);
 if(r.selectDrink)return r.id+':'+(r.unselected?'unselected':r.drinkId);
 return r.id+':fixed';
}
function word(id,shown,markup){
 const w=words[id],baseText=shown??w[scriptMode==='kanji'?'cue':'hira'];
 const isAdv=DEGREE_ADVERBS.includes(id);
 const tone=(id==='amari'||id==='zenzen')?'negative':'positive';
 const inner=markup??(isAdv?`<strong class="degree-adverb degree-${tone}">${escape(baseText)}</strong>`:escape(baseText));
 const tip=escape(w.romaji+', '+w.meaning);
 if(hintMode==='off')return '<span class="target-word">'+inner+'</span>';
 if(hintMode==='paren')return '<span class="target-word">'+inner+'</span><span class="vocab-inline">('+tip+')</span>';
 return '<span class="tooltip-wrap"><span class="target-word">'+inner+'</span><span class="tooltip-tip">'+tip+'</span></span>';
}
function cues(r,isDrill=false){
 let ids=[...(r.cueIds||[])];
 if(r.p96){
  const isInfDropIie=speechStyle==='informal'&&r.qa==='answer'&&ids[0]==='iie';
  if(isInfDropIie)ids=ids.slice(1);
  const sep=r.compactSep?'/':' / ';
  const negIdx=r.negCueLast?ids.length-1:(Number.isInteger(r.negCueIndex)?r.negCueIndex:-1);
  const addNeg=(html,idx)=>idx===negIdx?'<span class="cue-neg-unit">'+html+'<span class="p96-neg-symbol">⊖</span></span>':html;
  const joinCues=(arr,j)=>r.id==='p00-ex6-q'?'<span class="p96-ex3-cue-line">'+arr.slice(0,3).join(j)+'</span><span class="p96-ex3-cue-line">'+arr.slice(3).join(j)+'</span>':arr.join(j);
  if(isDrill&&englishCues)return joinCues(ids.map((id,idx)=>addNeg('<span class="target-word">'+escape(words[id]?.english||id)+'</span>',idx)),sep);
  return joinCues(ids.map((id,idx)=>{const w=(speechStyle==='casual'&&id==='iie')?word('iie','ううん'):word(id);return addNeg(hintMode==='paren'?'<span class="display-cue-unit">'+w+'</span>':w,idx);}),hintMode==='paren'?'':sep);
 }
 if(r.negCueAnswer){
  if(speechStyle==='formal')ids=['iie',r.adj];
  else if(speechStyle==='casual')ids=['uun',r.adj];
  else ids=[r.adj];
  const negSuffix=speechStyle==='informal'?'<span class="p51-neg-mark">⊖</span>':'';
  if(isDrill&&englishCues)return ids.map(id=>'<span class="target-word">'+escape(words[id]?.english||id)+'</span>').join(' / ')+negSuffix;
  return ids.map(id=>{const w=word(id);return hintMode==='paren'?'<span class="display-cue-unit">'+w+'</span>':w;}).join(hintMode==='paren'?'':'/')+negSuffix;
 }
 const isInfNeg=speechStyle==='informal'&&r.responsePolarity==='no'&&ids[0]==='iie';
 if(isInfNeg)ids=ids.slice(1);
 const negIdx=isInfNeg?ids.length-1:-1;
 const addNeg=(html,idx)=>idx===negIdx?'<span class="cue-neg-unit">'+html+'<span class="p96-neg-symbol">⊖</span></span>':html;
 if(isDrill&&englishCues)return ids.map((id,idx)=>{
  const eng=escape(words[id]?.english||id);
  if(DEGREE_ADVERBS.includes(id)){
   const tone=(id==='amari'||id==='zenzen')?'negative':'positive';
   return addNeg(`<span class="target-word"><strong class="degree-adverb degree-${tone}">${eng}</strong></span>`,idx);
  }
  return addNeg('<span class="target-word">'+eng+'</span>',idx);
 }).join(' / ');
 return ids.map((id,idx)=>{const w=(speechStyle==='casual'&&id==='iie')?word('iie','ううん'):word(id);return addNeg(hintMode==='paren'?'<span class="display-cue-unit">'+w+'</span>':w,idx);}).join(hintMode==='paren'?'':' / ');
}
function p51ExampleModelHTML(r){
 const text=scriptMode==='kanji'?r.text:r.hira;
 const kind=r.highlightKind;
 const tipSpan=(inner,tip,extraClass='')=>'<span class="tooltip-wrap optional-particle'+(extraClass?' '+extraClass:'')+'" tabindex="0">'+inner+'<span class="tooltip-tip" role="tooltip">'+escape(tip)+'</span></span>';
 if(kind==='ex3-ii'){
  return escape(text).replace('いい','<strong class="grammar-highlight">いい</strong>');
 }
 if(kind==='ex3-yo'){
  const yoTip='Although いい is more commonly used today, its formal base form is よい, which gives the negative form よくない.';
  return escape(text).replace('よくない',`<strong class="grammar-highlight">${tipSpan('<span class="p51-na-highlight">よ</span>',yoTip)}</strong><strong class="degree-negative">くない</strong>`);
 }
 if(kind==='ex6-degree'){
  let html=escape(text);
  if(r.adverb){
   const advText=escape(words[r.adverb].kanji);
   const tone=(r.adverb==='amari'||r.adverb==='zenzen')?'negative':'positive';
   html=html.replace(advText,`<strong class="degree-adverb degree-${tone}">${advText}</strong>`);
   if(tone==='negative'){
    html=html.replace('よくない','よ<strong class="degree-negative">くない</strong>');
   }
  }
  return html;
 }
 return escape(text);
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
 if(P53_PAGE && v.r.p53==='dr7'){
  const noteKey='p53-dr7-note:'+v.r.cardId;
  const alternateChoice=(v.r.options||[]).find(id=>id!==v.r.selectedChoice);
  if(v.r.invalidChoice&&v.r.invalidNote)choices.set(noteKey,v.r.invalidNote);
  const savedNote=choices.get(noteKey)||'';
  const correctChoiceNote=!v.r.unselected&&!v.r.invalidChoice&&value?.raw?.trim()?v.r.invalidNotes?.[alternateChoice]||'':'';
  if(!savedNote&&correctChoiceNote)choices.set(noteKey,correctChoiceNote);
  const noteText=savedNote||correctChoiceNote||v.r.invalidNote||'';
  const showNote=Boolean(v.r.invalidChoice||savedNote||correctChoiceNote);
  if(noteText&&showNote){
   v.feedback.dataset.tone='caution';
   v.feedback.classList.add('p00-p53-note');
   v.feedback.innerHTML='<span class="p00-p53-note-label">NOTE</span><span>'+escape(noteText)+'</span>';
   v.feedback.hidden=false;
  }
 }
 if(!P53_PAGE && v.r.p53==='dr7' && !v.r.invalidChoice && !v.r.unselected && value?.raw?.trim())
  choices.set('dr7-note:'+v.r.cardId,true);
 const keepDr7Note = !P53_PAGE && v.r.p53==='dr7' && Boolean(choices.get('dr7-note:'+v.r.cardId));
 if(keepDr7Note){
  v.feedback.dataset.tone='caution';
  v.feedback.classList.add('p00-p53-note');
  v.feedback.innerHTML='<span class="p00-p53-note-label">NOTE</span><span>あつい describes an absolute temperature. April is warm, but not hot, so use あたたかい in contrast to さむい.</span>';
  v.feedback.hidden=false;
 }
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

function p96TenseBadgeHtml(kind){
 const clock='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
 const hourglass='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2h12M6 22h12M8 2v4l4 6-4 6v4M16 2v4l-4 6 4 6v4"/></svg>';
 const rewind='<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>';
 if(kind==='present')return '<span class="tense-badge tense-badge--present">'+clock+'Present</span>';
 if(kind==='past')return '<span class="tense-badge tense-badge--past">'+rewind+'Past</span>';
 if(kind==='pastState'||kind==='past-state')return '<span class="tense-badge tense-badge--past-state">'+hourglass+'ているPast</span>';
 return '<span class="tense-badge tense-badge--present-state">'+hourglass+'ているPresent</span>';
}
function addExample(root,si){
 if(si===0&&!P53_PAGE){
  const ex=node('div','example-box example-text-layout p81-example');
  const r=makeRow('example-model',{cueIds:['this','test'],model:'これは、テストです。',translationKey:'example-model'});
  const row=node('div','p81-example-row');
  const cue=node('span','p81-example-cue');cue.innerHTML=cues(r);
  const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
  const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
  const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.text,listen);},'Listen to the example.');
  listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
  const model=node('span','p81-model');
  const modelText=node('span','p00-model-text');modelText.innerHTML=modelHTML(r,{withWordTooltips:false});
  const translation=createTranslationControl(r.id,language=>translationFor(r.translationKey,language,r.id),true);
  model.append(modelText,translation);
  row.append(cue,arrow,listen,model);ex.append(row);root.append(ex);
  return;
 }
 const exSpecs=sections[si]?.examples;
 if(!Array.isArray(exSpecs)||!exSpecs.length)return;
 const ex=node('div','example-box example-text-layout p81-example');
 const hasKinds=exSpecs.some(spec=>spec.kind||spec.qa);
 exSpecs.forEach(spec=>{
  if(spec.p53Ex==='dr10-fixed'){
   const exampleText=p53ExampleText(spec,speechStyle);
   const row=node('div','p81-example-row p51-has-kind');
   row.append(node('span','example-label-title p81-kind',spec.kind?spec.kind+':':''));
   const cue=node('span','p81-example-cue');
   if(spec.cueIds?.length)cue.innerHTML=cues({cueIds:spec.cueIds},false);
   const arrow=node('span','p81-arrow');if(!spec.answer)arrow.append(createExampleArrowSvg());
   const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
   const frag=document.createDocumentFragment();frag.append(icon);
   if(spec.answer&&window.AnswerIcons)frag.append(window.AnswerIcons.create(spec.answer,true));
   const listen=button(frag,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(exampleText,listen);},'Listen to the model sentence.');
   listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';
   if(spec.answer){listen.dataset.answer=spec.answer;listen.setAttribute('aria-label',spec.answer==='yes'?'Listen to affirmative model.':'Listen to negative model.');}
   else listen.setAttribute('aria-label','Listen to the model sentence.');
   const model=node('span','p81-model');const modelText=node('span','p00-model-text');
   const line=node('span','p96-ex3-model-line');
   line.append(document.createTextNode(scriptMode==='kanji'?exampleText:displayKana(exampleText)));
   if(spec.tense)line.insertAdjacentHTML('beforeend',p96TenseBadgeHtml(spec.tense));
   modelText.append(line);
   const translationKey=spec.translationKey||spec.id;
   model.append(modelText,createTranslationControl(translationKey,language=>translationFor(translationKey,language,spec.id),true));
   row.append(cue,arrow,listen,model);ex.append(row);
   return;
  }
  if(spec.p53Ex){
   const exampleText=p53ExampleText(spec,speechStyle);
   const row=node('div','p81-example-row'+(hasKinds?' p51-has-kind':' p81-no-kind'));
   if(hasKinds){
    const kindText=spec.kind?(spec.kind+(spec.qa?':':'')):'';
    row.append(node('span','example-label-title p81-kind',kindText));
   }
   const cue=node('span','p81-example-cue');
   if(spec.cueIds?.length){
    cue.innerHTML=cues({cueIds:spec.cueIds},false);
   }
   const arrow=node('span','p81-arrow');
   arrow.append(createExampleArrowSvg());
   const speakSrc=exampleText;
   const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
   const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(speakSrc,listen);},'Listen to the model sentence.');
   listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
   const model=node('span','p81-model');
   const modelText=node('span','p00-model-text');
   const shown=scriptMode==='kanji'?exampleText:displayKana(exampleText);
   const line=node('span','p96-ex3-model-line');
   line.append(document.createTextNode(shown));
   if(spec.tense)line.insertAdjacentHTML('beforeend',p96TenseBadgeHtml(spec.tense));
   modelText.append(line);
   const translationKey=spec.translationKey||spec.id;
   model.append(modelText,createTranslationControl(translationKey,language=>translationFor(translationKey,language,spec.id),true));
   row.append(cue,arrow,listen,model);ex.append(row);
   return;
  }
  const r=makeRow(spec.id,spec);
  const row=node('div','p81-example-row'+(hasKinds?' p51-has-kind':' p81-no-kind'));
  if(hasKinds){
   const kindText=r.kind?(r.kind+(r.qa?':':'')):'';
   row.append(node('span','example-label-title p81-kind',kindText));
  }
  const cue=node('span','p81-example-cue');
  if(si===3){
   const ids=['kibun',...(r.adverb?[r.adverb]:[]),r.adj];
   cue.classList.add('p51-ex6-singleline-cue');
   cue.innerHTML=ids.map(id=>hintMode==='paren'?'<span class="display-cue-unit">'+word(id)+'</span>':word(id)).join(hintMode==='paren'?'':'/');
  }else{
   cue.innerHTML=cues(r,false);
  }
  const arrow=node('span','p81-arrow');
  if(!r.replyRow)arrow.append(createExampleArrowSvg());
  const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
  const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.ttsText||r.text,listen);},'Listen to the model sentence.');
  listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
  const model=node('span','p81-model');
  const modelText=node('span','p00-model-text');
  if(r.p96){
   const rawM=scriptMode==='kanji'?r.text:r.hira;
   const brM=r.tenseLines?.length?String(rawM||'').replace(/。(?=今日は|きょうは)/,'。<br>'):String(rawM||'');
   const styledM=brM.replace(/\[([^\]]+)\]/g,(_,m)=>/^(?:ませんでした|なかった|でいません|ていません|でいない|ていない|てない|でない|⊖)$/.test(m)?'<span class="p96-neg-highlight">'+escape(m)+'</span>':'<span class="grammar-highlight">'+escape(m)+'</span>');
   const addTenseLine=(textHtml,kind,tKey)=>{
    const line=node('span','p96-ex3-model-line');
    const txt=node('span');txt.innerHTML=textHtml;
    line.append(txt);
    line.insertAdjacentHTML('beforeend',p96TenseBadgeHtml(kind));
    line.append(createTranslationControl(tKey,language=>translationFor(tKey,language),true));
    modelText.append(line);
   };
   if(r.tenseLines?.length){
    styledM.split('<br>').forEach((part,idx)=>addTenseLine(part,r.tenseLines[idx]||'past',`${r.id}-${idx+1}`));
   }else if(r.tense){
    addTenseLine(styledM,r.tense,r.id);
   }else{
    modelText.innerHTML=styledM;
   }
   model.append(modelText);
   if(!modelText.querySelector('.p96-ex3-model-line'))model.append(createTranslationControl(r.id,language=>translationFor(r.id,language),true));
  }else{
   modelText.innerHTML=p51ExampleModelHTML(r);
   const translation=createTranslationControl(r.id,language=>translationFor(r.id,language,r.translationKey),true);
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
 if(spec?.p53){
  if(value!=='yes'&&value!=='no')return;
  choices.set(rowId,value);
  const tense=p53TenseFor(spec.cardId);
  const nextRow=makeRow(rowId,{...spec,tense,answer:value,responsePolarity:value},{unselected:false});
  const newKey=keyFor(nextRow);
  v.r=nextRow;
  v.translationControl?.setEligibilityKey(newKey);
  if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
  (v.qaChoiceSlot||v.cue)?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
  showResult(newKey);
  sync();
  return;
 }
 const response=spec?.responseRules?.[value];
 if(!response)return;
 choices.set(rowId,value);
 const nextRow=makeRow(rowId,{...spec,...response,answer:value,responsePolarity:value},{kind:'A',qa:'response',yn:true,unselected:false});
 const newKey=keyFor(nextRow);
 v.r=nextRow;
 v.translationControl?.setEligibilityKey(newKey);
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 (v.qaChoiceSlot||v.cue)?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
 showResult(newKey);
 sync();
}
function addP53Select(cueCell,r){
 const current=p53SelectFor(r.cardId);
 const select=node('select','custom-select p81-select p00-p53-select');
 select.setAttribute('aria-label','Select');
 select.dataset.p53Card=r.cardId;
 const emptyOpt=node('option','','Select');
 emptyOpt.value='';
 select.append(emptyOpt);
 if(r.p53==='dr9-a'){
  const noun=words[r.nounId]||words.heya;
  for(const id of r.options||[]){
   const w=words[id];
   const label=englishCues?`${w.english} ${noun.english}`:(scriptMode==='kanji'?`${w.cue} ${noun.cue}`:`${w.hira} ${noun.hira}`);
   const opt=node('option','',label);
   opt.value=id;
   opt.title=`${w.romaji}, ${w.meaning}`;
   opt.setAttribute('aria-label',`${label} — ${w.romaji}, ${w.meaning}`);
   select.append(opt);
  }
 }else if(r.options?.length){
  for(const id of r.options){
   const w=words[id];
   const label=(englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira))+(r.polarity==='negative'?'⊖':'');
   const opt=node('option','',label);
   opt.value=id;
   if(r.p53!=='dr7')opt.title=`${w.romaji}, ${w.meaning}`;
   opt.setAttribute('aria-label',r.p53==='dr7'?label:`${label} — ${w.romaji}, ${w.meaning}`);
   select.append(opt);
  }
 }else if(r.p53==='dr8'){
  for(const id of DEGREE_ADVERBS){
   const w=words[id];
   const label=englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira);
   const opt=node('option','',label);
   opt.value=id;
   select.append(opt);
  }
 }
 select.value=current;
 cueCell.append(select);
 select.addEventListener('change',()=>{
  if(session||preparing)return;
  stopPlayback();
  if(select.value)choices.set('select:'+r.cardId,select.value);
  else choices.delete('select:'+r.cardId);
  render();
  document.querySelector(`.p00-p53-select[data-p53-card="${r.cardId}"]`)?.focus({preventScroll:true});
 });
}
function addP53TenseSelect(cueCell,r){
 if(!r.showTenseSelect)return;
 const current=p53TenseFor(r.cardId);
 const group=node('span','p00-tense-select');
 group.setAttribute('role','group');
 group.setAttribute('aria-label','Tense');
 for(const [val,label] of [['present','Present'],['past','Past']]){
  const btn=node('button','p00-tense-btn',label);
  btn.type='button';
  btn.dataset.tense=val;
  btn.dataset.p53Card=r.cardId;
  btn.setAttribute('aria-pressed',String(current===val));
  btn.onclick=()=>{
   if(session||preparing)return;
   stopPlayback();
   choices.set('tense:'+r.cardId,val);
   render();
   document.querySelector(`.p00-tense-btn[data-p53-card="${r.cardId}"][data-tense="${val}"]`)?.focus({preventScroll:true});
  };
  group.append(btn);
 }
 cueCell.append(group);
}
function addDrinkSelect(cueCell,r){
 const currentDrink=choices.get(r.id)||'';
 const usedDrinks=new Set(DR4_LEVELS.map(l=>choices.get(l.id)).filter(Boolean));
 const availableDrinks=DRINK_IDS.filter(id=>!usedDrinks.has(id)||id===currentDrink);
 const select=node('select','custom-select p81-select p81-activity-select p51-drink-select');
 select.setAttribute('aria-label','Select');
 select.dataset.choice=r.id;
 const emptyOpt=node('option','','Select');
 emptyOpt.value='';
 select.append(emptyOpt);
 for(const id of availableDrinks){
  const w=words[id];
  const labelText=englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira);
  const opt=node('option','',labelText);
  opt.value=id;
  select.append(opt);
 }
 select.value=currentDrink;
 const selectSlot=node('span','p51-drink-select-slot');
 if(!englishCues&&currentDrink&&hintMode!=='off'){
  const w=words[currentDrink];
  const tipText=w.romaji+', '+w.meaning;
  if(hintMode==='hover'){
   const host=node('span','tooltip-wrap');
   const tip=node('span','tooltip-tip',tipText);
   host.append(select,tip);
   selectSlot.append(host);
  }else{
   const unit=node('span','display-cue-unit');
   unit.append(select,node('span','vocab-inline','('+tipText+')'));
   selectSlot.append(unit);
  }
 }else{
  selectSlot.append(select);
 }
 cueCell.append(selectSlot);
 select.addEventListener('change',()=>{
  if(session||preparing)return;
  stopPlayback();
  if(select.value)choices.set(r.id,select.value);
  else choices.delete(r.id);
  render();
  document.querySelector(`#drill4 select[data-choice="${r.id}"]`)?.focus({preventScroll:true});
 });
}
const drinkPickerSupported=typeof CSS!=='undefined'&&CSS.supports('appearance','base-select')&&CSS.supports('selector(::picker(select))');
function fitDrinkPicker(select){
 const rect=select.getBoundingClientRect();
 const available=Math.max(rect.top-12,innerHeight-rect.bottom-12);
 select.style.setProperty('--p51-picker-height',Math.max(0,Math.min(480,available))+'px');
}
function enhanceDrinkSelects(){
 if(!drinkPickerSupported)return;
 const selects=[...document.querySelectorAll('#drill4 select.p51-drink-select')];
 if(!selects.length)return;
 selects.forEach(select=>{
  const value=select.value;
  const btn=node('button');
  btn.type='button';
  btn.append(document.createElement('selectedcontent'));
  select.prepend(btn);
  for(const option of select.options){
   const label=option.textContent;
   const jp=node('span','p81-option-japanese',label);
   option.replaceChildren(jp);
   const w=option.value?words[option.value]:null;
   if(!englishCues&&w&&hintMode!=='off'){
    const en=node('span','p81-option-english',w.meaning);
    option.append(en);
    option.setAttribute('aria-label',`${label} — ${w.meaning}`);
   }
  }
  select.classList.add('p81-base-select');
  select.dataset.vocab=englishCues?'off':hintMode;
  select.value=value;
  select.addEventListener('pointerdown',()=>fitDrinkPicker(select));
  select.addEventListener('keydown',()=>fitDrinkPicker(select));
 });
}
const p53PickerSupported=typeof CSS!=='undefined'&&CSS.supports('appearance','base-select')&&CSS.supports('selector(::picker(select))');
function fitDr7Picker(select){
 const rect=select.getBoundingClientRect();
 const available=Math.max(rect.top-12,innerHeight-rect.bottom-12);
 select.style.setProperty('--p00-dr7-picker-height',Math.max(0,Math.min(480,available))+'px');
}
function enhanceDr7Selects(){
 const selects=[...document.querySelectorAll('.practice53-page select.p00-p53-select')];
 if(!selects.length)return;
 if(p53PickerSupported){
  selects.forEach(select=>{
   const value=select.value;
   const button=node('button');button.type='button';button.append(document.createElement('selectedcontent'));select.prepend(button);
   for(const option of select.options){
    const raw=option.textContent.trim();
    if(option.value){
     const id=option.value,w=words[id],negative=raw.endsWith('⊖'),label=raw.replace(/\s*⊖$/,'');
     const japanese=node('span','p00-option-japanese');
     japanese.append(node('span','p00-option-label',label));
     if(negative)japanese.append(node('span','p00-option-neg','⊖'));
     const pieces=[japanese];
     const hasSelectHint=!select.closest('#drill2');
     if(w&&hasSelectHint&&!englishCues)pieces.push(node('span','p00-option-meaning',w.meaning));
     option.replaceChildren(...pieces);
     option.setAttribute('aria-label',`${label}${negative?' — negative form':''}${w&&hasSelectHint?` — ${w.meaning}`:''}`);
    }else option.replaceChildren(node('span','p00-option-japanese',raw));
   }
   select.classList.add('p00-base-select');select.dataset.vocab=englishCues?'off':hintMode;select.value=value;
   select.addEventListener('pointerdown',()=>fitDr7Picker(select));
   select.addEventListener('keydown',()=>fitDr7Picker(select));
  });
 }
 const drill=document.querySelector('#drill1');if(!drill)return;
 const probe=document.createElement('div');probe.className='prompt-label drill-cue-cell';
 probe.style.cssText='position:fixed;left:-9999px;top:0;visibility:hidden;display:block;width:max-content;white-space:nowrap;';
 const measure=node('select','custom-select p81-select p00-p53-select');measure.style.cssText='width:auto;min-width:0;max-width:none;';
 const labels=['Select',...['samui','suzushii','atsui','atatakai'].flatMap(id=>{
  const w=words[id],label=englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira);return [label,label+'⊖'];
 })];
 labels.forEach(label=>measure.append(node('option','',label)));
 probe.append(measure);drill.append(probe);
 let width=0;
 for(const option of measure.options){measure.value=option.value;width=Math.max(width,measure.getBoundingClientRect().width);}
 width=Math.ceil(width);probe.remove();
 drill.style.setProperty('--p00-dr7-select-width',width+'px');
}
let dr4MeasureRaf=0;
const dr4ProbeCache=new Map();
function scheduleDrinkGridMeasure(){
 if(dr4MeasureRaf)return;
 dr4MeasureRaf=requestAnimationFrame(()=>{dr4MeasureRaf=0;measureDrinkGrid();});
}
function measureDrinkGrid(){
 const drill4=document.getElementById('drill4');
 if(!drill4)return;
 const tables=[...drill4.querySelectorAll('.p81-card table.recording-table')];
 if(!tables.length)return;
 const firstCueCell=drill4.querySelector('.p51-drink-cue-cell');
 if(!firstCueCell)return;
 const probeKey=`${englishCues?1:0}|${scriptMode}|${hintMode}`;
 let cached=dr4ProbeCache.get(probeKey);
 if(!cached){
  const probe=document.createElement('div');
  probe.className='prompt-label drill-cue-cell p51-drink-cue-cell';
  probe.style.cssText='position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;display:inline-block !important;width:max-content;white-space:nowrap;';
  const probeSelect=node('select','custom-select p81-select p81-activity-select p51-drink-select');
  probeSelect.style.width='auto';
  probeSelect.append(node('option','','Select'));
  for(const id of DRINK_IDS){
   const w=words[id];
   probeSelect.append(node('option','',englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira)));
  }
  probe.append(probeSelect);
  let maxVocabW=0;
  const vocabNodes=[];
  if(!englishCues&&hintMode==='paren'){
   for(const id of DRINK_IDS){
    const w=words[id];
    const v=node('span','vocab-inline','('+w.romaji+', '+w.meaning+')');
    v.style.display='inline-block';
    v.style.marginLeft='0';
    probe.append(v);
    vocabNodes.push(v);
   }
  }
  drill4.append(probe);
  const selectWidth=Math.ceil(probeSelect.getBoundingClientRect().width);
  for(const v of vocabNodes){
   const vw=Math.ceil(v.getBoundingClientRect().width);
   if(vw>maxVocabW)maxVocabW=vw;
  }
  probe.remove();
  cached={selectWidth,slotWidth:Math.max(selectWidth,maxVocabW)};
  dr4ProbeCache.set(probeKey,cached);
 }
 const {selectWidth,slotWidth}=cached;
 drill4.style.setProperty('--p51-dr6-words-width','max-content');
 const wordsEls=[...drill4.querySelectorAll('.p51-drink-cue-cell .p81-cue-words')];
 let wordsWidth=0;
 for(const el of wordsEls){
  const w=Math.ceil(el.getBoundingClientRect().width);
  if(w>wordsWidth)wordsWidth=w;
 }
 const colGap=parseFloat(getComputedStyle(firstCueCell).columnGap)||10;
 const cueWidth=Math.ceil(slotWidth+colGap+wordsWidth);
 drill4.style.setProperty('--p51-dr6-select-width',selectWidth+'px');
 drill4.style.setProperty('--p51-dr6-slot-width',slotWidth+'px');
 drill4.style.setProperty('--p51-dr6-words-width',wordsWidth+'px');
 drill4.style.setProperty('--p51-dr6-cue-width',cueWidth+'px');
 const available=Math.min(...tables.map(t=>t.clientWidth));
 const tableGap=Math.max(...tables.map(t=>parseFloat(getComputedStyle(t).columnGap)||4));
 const numberWidth=Math.max(...tables.map(t=>{
  const num=t.querySelector('.drill-number-cell');
  return num?Math.ceil(num.getBoundingClientRect().width):0;
 }));
 const controlsPadLeft=12;
 let maxControlsNeeded=0;
 for(const t of tables){
  const actions=t.querySelector('.recording-actions');
  const recControls=t.querySelector('.recording-controls');
  const sttActions=t.querySelector('.stt-result-actions');
  const actW=actions?Math.ceil(actions.getBoundingClientRect().width):96;
  const cGap=recControls?(parseFloat(getComputedStyle(recControls).columnGap)||10):10;
  const sttActW=sttActions?Math.ceil(sttActions.getBoundingClientRect().width):0;
  const resultMin=Math.max(84,sttActW+56);
  const needed=controlsPadLeft+actW+cGap+resultMin;
  if(needed>maxControlsNeeded)maxControlsNeeded=needed;
 }
 const totalInlineNeeded=numberWidth+2*tableGap+cueWidth+maxControlsNeeded;
 const layout=totalInlineNeeded<=available+0.25?'inline':'stacked';
 for(const t of tables)t.dataset.p51Dr6Layout=layout;
}
window.addEventListener('resize',scheduleDrinkGridMeasure);
function addDegreeScale(root){
 const scale=node('div','p81-degree-scale');
 scale.setAttribute('aria-label','Degree guide: strong affirmative to negative forms');
 const groups=[
  ['sugoku','＋＋＋','positive'],
  ['maamaa','＋＋','positive'],
  ['chotto','＋','positive'],
  ['amari','−','negative'],
  ['zenzen','−−−','negative']
 ];
 groups.forEach(([id,marks,sign])=>{
  const point=node('div','p81-degree-point degree-'+sign);
  const mark=node('span','p81-degree-marks',marks);
  mark.setAttribute('aria-hidden','true');
  const label=node('span','p81-degree-label');
  if(id==='sugoku'){
   label.innerHTML=word('sugoku')+'<span class="semantic-punctuation">・</span>'+word('totemo');
  }else if(id==='amari'||id==='zenzen'){
   label.innerHTML=word(id)+'<strong class="degree-negative">〜ない</strong>';
  }else{
   label.innerHTML=word(id);
  }
  point.append(mark,label);
  scale.append(point);
 });
 root.append(scale);
}
function render(){
 translationControls.clear();
 createTranslationControl.sequence=0;
 updateUnlearnedLexicon();
 const root=$('drill1Container');views.clear();
 const frag=document.createDocumentFragment();
 sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon(),document.createTextNode(scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));panel.append(heading,desc);if(si===3&&!P53_PAGE){group.append(panel);addDegreeScale(group);addExample(group,si);}else{addExample(group,si);group.append(panel);if(P53_PAGE&&si===1)addDegreeScale(group);}
 rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell'+(r.selectDrink?' p51-drink-cue-cell':''));if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.kindSpacer){const sp=node('span','example-label-title p81-kind p96-kind-spacer',r.kindSpacer);sp.setAttribute('aria-hidden','true');cue.append(sp);}else if(r.mode==='contrast')cue.append(createQuestionMarker());if(r.selectDrink)addDrinkSelect(cue,r);
 if(r.p53==='dr7'){
  const w0=node('span','p81-cue-words');w0.innerHTML=cues({cueIds:r.cueIds},true);
  if(r.selectBeforeCue){addP53Select(cue,r);cue.append(document.createTextNode(' / '),w0);}
  else {
   cue.append(w0,document.createTextNode(' / '));
   addP53Select(cue,r);
   if(r.cueSuffixIds?.length){const suffix=node('span','p81-cue-words');suffix.innerHTML=cues({cueIds:r.cueSuffixIds},true);cue.append(document.createTextNode(' / '),suffix);}
  }
  addP53TenseSelect(cue,r);
 }else if(r.p53==='dr8'){
  const w0=node('span','p81-cue-words');w0.innerHTML=cues({cueIds:[r.cueIds[0]]},true);
  const w1=node('span','p81-cue-words');w1.innerHTML=cues({cueIds:[r.cueIds[1]]},true);
  cue.append(w0,document.createTextNode(' / '));addP53Select(cue,r);cue.append(document.createTextNode(' / '),w1);addP53TenseSelect(cue,r);
 }else if(r.p53==='dr9-q'){
  const bodyCue=node('span','p53-qa-cue-body');
  const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);bodyCue.append(content);
  if(r.showTenseSelect)addP53TenseSelect(bodyCue,r);
  cue.append(bodyCue);
 }else if(r.p53==='dr9-a'||r.p53==='dr9-a-fixed'){
  const bodyCue=node('span','p53-qa-cue-body');
  if(r.p53==='dr9-a'){
   addP53Select(bodyCue,r);
   const nounCue=node('span','p81-cue-words');nounCue.innerHTML=cues({cueIds:[r.nounId]},true);
   bodyCue.append(document.createTextNode(' / '),nounCue);
  }else{
   const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);bodyCue.append(content);
  }
  cue.append(bodyCue);
 }else{
  const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
  if(r.showTenseSelect)addP53TenseSelect(cue,r);
 }
 if(r.p96&&r.p96Group==='dr3'&&r.tense&&!String(r.id).startsWith('p00-dr6-')){const badgeWrap=node('span','p00-dr6-tense-wrap');badgeWrap.innerHTML=p96TenseBadgeHtml(r.tense);const b=badgeWrap.firstElementChild;if(b){b.classList.add('p00-dr6-tense');cue.append(b);}}
 if(r.yn)for(const value of ['yes','no']){const ynLabel=value==='yes'?'Affirmative response':'Negative response';const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},ynLabel);choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.unselected&&r.answer===value));cue.append(choose);}
 if(r.id==='dr2-1-a'){const ynControl=node('span','p00-yn-segmented-control yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');cue.querySelectorAll('.answer-choice').forEach(btn=>ynControl.append(btn));cue.append(ynControl);}
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.ttsText||viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=createTranslationControl(key,language=>translationFor(viewRef.r.translationKey,language,viewRef.r.id),false);const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');const tenseSelect=cue.querySelector('.p00-tense-select');const qaSlotCard=r.cardId==='p00-dr9-2'||r.cardId==='p00-dr10-1'||(P53_PAGE&&(String(r.cardId||'').startsWith('p53-d3-')||String(r.cardId||'').startsWith('p53-d4-')));let qaChoiceSlot=null;if(qaSlotCard){qaChoiceSlot=node('span','p00-qa-choice-slot');if(tenseSelect)qaChoiceSlot.append(tenseSelect);if(r.p53==='dr10-a'||(P53_PAGE&&r.yn)){const ynGroup=node('span','p00-dr10-yn-group'),ynControl=node('span','p00-yn-segmented-control yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');cue.querySelectorAll('.answer-choice').forEach(btn=>ynControl.append(btn));ynGroup.append(ynControl);qaChoiceSlot.append(ynGroup);}actions.append(qaChoiceSlot);}else if(tenseSelect)actions.append(tenseSelect);actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');if(translation)sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{qaChoiceSlot,rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);ConversationDisplay.format();enhanceDrinkSelects();enhanceDr7Selects();measureDrinkGrid();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 const cueDesc=node('span','info-panel-desc drill-cue-description');
 cueDesc.append(createLightbulbIcon(),document.createTextNode('Use English cues for all drills.'));
 copy.append(node('span','info-panel-title drill-cue-title','Practice with English cues'),cueDesc);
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
    document.querySelectorAll('#drill1Container select,.drill-cue-button,#drill1Container .answer-choice,#drill1Container .p00-tense-btn').forEach(e => e.disabled = recBusy);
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
        const rowLocked = Boolean(v.r.unselected || v.r.invalidChoice);
        if (rowLocked) {
            for (const b of [v.listen, v.rec]) {
                b.disabled = true;
                b.dataset.selectionHelp = v.r.invalidChoice ? 'Choose the appropriate adjective first.' : v.r.qa === 'response' ? 'Choose Yes/No first.' : v.r.comparison ? 'Choose an adjective that matches the label.' : 'Choose an expression first.';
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
            v.rec.disabled = Boolean(recBusy || exPlaying || drPlaying || rowLocked);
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

        if (!rowLocked) {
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
 if(session||preparing||r.unselected||r.invalidChoice)return;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition||!window.MediaRecorder){showResult(key,'Speech recognition or recording is not supported.');return;}
 stopPlayback();preparing=true;sync();const targetResult=views.get(key)?.result;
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
const COPY82_HEADERS = sections.map(section => 'Practice 5.3 — ' + section.title + (section.copyFocus ? ' — ' + section.copyFocus : ''));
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
