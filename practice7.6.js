// Practice 7.6: lesson data separated from page controls and shared recording lifecycle.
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
const P76_TRANSLATIONS = {
 "title": {"en": "Practice 7.6: ～に行く・来る・帰る — Purpose of Movement with に", "de": "Übung 7.6: ～に行く・来る・帰る — Zweck einer Bewegung mit に", "it": "Esercizio 7.6: ～に行く・来る・帰る — Scopo dello spostamento con に", "fr": "Exercice 7.6 : ～に行く・来る・帰る — But du déplacement avec に", "es": "Práctica 7.6: ～に行く・来る・帰る — Propósito del desplazamiento con に"},
 "d1-heading": {"en": "[Place] に [Noun] に 行きます", "de": "[Ort] に [Nomen] に 行きます", "it": "[Luogo] に [nome] に 行きます", "fr": "[Lieu] に [nom] に 行きます", "es": "[Lugar] に [sustantivo] に 行きます"},
 "d1-instruction": {"en": "Combine the destination and the purpose noun into one sentence. Notice how に is used twice.", "de": "Verwenden Sie dieses Muster. Das zweite に gibt an, zu welchem Zweck man irgendwohin geht.", "it": "Usa questa struttura. Il secondo に indica lo scopo dello spostamento.", "fr": "Utilisez cette structure. Le deuxième に indique le but du déplacement.", "es": "Usa esta estructura. El segundo に indica el propósito del desplazamiento."},
 "d2-heading": {"en": "[Place] に [V-stem] に 行きます", "de": "[Ort] に [Verbstamm] に 行きます", "it": "[Luogo] に [radice del verbo] に 行きます", "fr": "[Lieu] に [radical du verbe] に 行きます", "es": "[Lugar] に [raíz verbal] に 行きます"},
 "d2-instruction": {"en": "Merge the two sentences using [Place] に [V-stem] に 行きます. Use V-stem + に instead of a noun to show the purpose.", "de": "Verwenden Sie anstelle eines Nomens einen Verbstamm mit に, um zu sagen, was man am Zielort tun möchte.", "it": "Usa la radice del verbo seguita da に al posto di un nome per indicare che cosa si va a fare.", "fr": "Remplacez le nom par le radical du verbe suivi de に pour dire ce qu’on va faire à cet endroit.", "es": "Usa la raíz verbal seguida de に en lugar de un sustantivo para indicar qué se va a hacer en ese lugar."},
 "d3-heading": {"en": "Question & Answer with 来る", "de": "Frage und Antwort mit 来る", "it": "Domanda e risposta con 来る", "fr": "Question et réponse avec 来る", "es": "Pregunta y respuesta con 来る"},
 "d3-instruction": {"en": "Practice asking and answering the purpose why someone came to Japan in the past tense using the cues.", "de": "Üben Sie mit den Vorgaben in der Vergangenheitsform, nach dem Zweck der Reise nach Japan zu fragen und darauf zu antworten.", "it": "Esercitati al passato a chiedere e rispondere sullo scopo per cui qualcuno è venuto in Giappone usando i suggerimenti.", "fr": "Entraînez-vous au passé à poser des questions et à répondre sur le but d’un voyage au Japon à l’aide des indices.", "es": "Practica en pasado cómo preguntar y responder sobre el propósito por el que alguien vino a Japón usando las pistas."},
 "d4-heading": {"en": "Common Phrases — ～に 来る / 行く / 帰る", "de": "Alltagsausdrücke mit ～に来る・行く・帰る", "it": "Espressioni di uso quotidiano con ～に来る・行く・帰る", "fr": "Expressions courantes avec ～に来る・行く・帰る", "es": "Expresiones cotidianas con ～に来る・行く・帰る"},
 "d4-instruction": {"en": "Practice common everyday phrases in the past tense.", "de": "Üben Sie gebräuchliche Ausdrücke aus dem Alltag in der Vergangenheitsform.", "it": "Esercitati a usare al passato alcune espressioni della vita quotidiana.", "fr": "Entraînez-vous à employer au passé des expressions de la vie quotidienne.", "es": "Practica el uso en pasado de expresiones habituales de la vida cotidiana."},
 "d1-ex-1": {"en": "I will go to the department store.", "de": "Ich gehe ins Kaufhaus.", "it": "Vado al grande magazzino.", "fr": "Je vais au grand magasin.", "es": "Voy a los grandes almacenes."},
 "d1-ex-2": {"en": "I will go shopping.", "de": "Ich gehe einkaufen.", "it": "Vado a fare acquisti.", "fr": "Je vais faire des achats.", "es": "Voy de compras."},
 "d1-ex-3": {"en": "I will go to the department store to shop.", "de": "Ich gehe ins Kaufhaus einkaufen.", "it": "Vado al grande magazzino a fare shopping.", "fr": "Je vais au grand magasin pour faire des achats.", "es": "Voy a los grandes almacenes de compras."},
 "d1-1-1": {"en": "I will go to Kyoto.", "de": "Ich fahre nach Kyoto.", "it": "Vado a Kyoto.", "fr": "Je vais à Kyoto.", "es": "Voy a Kioto."},
 "d1-1-2": {"en": "I will go on a trip.", "de": "Ich verreise.", "it": "Vado in viaggio.", "fr": "Je pars en voyage.", "es": "Voy de viaje."},
 "d1-1-3": {"en": "I will go on a trip to Kyoto.", "de": "Ich mache eine Reise nach Kyoto.", "it": "Vado in viaggio a Kyoto.", "fr": "Je pars en voyage à Kyoto.", "es": "Voy de viaje a Kioto."},
 "d1-2-1": {"en": "I will go to the beach.", "de": "Ich gehe ans Meer.", "it": "Vado al mare.", "fr": "Je vais à la mer.", "es": "Voy a la playa."},
 "d1-2-2": {"en": "I will go on a date.", "de": "Ich gehe zu einem Date.", "it": "Vado a un appuntamento.", "fr": "Je vais à un rendez-vous amoureux.", "es": "Voy a una cita romántica."},
 "d1-2-3": {"en": "I will go to the beach for a date.", "de": "Ich gehe zu einem Date ans Meer.", "it": "Vado al mare per un appuntamento.", "fr": "Je vais à la mer pour un rendez-vous.", "es": "Voy a la playa para una cita romántica."},
 "d1-3-1": {"en": "I will go to the park.", "de": "Ich gehe in den Park.", "it": "Vado al parco.", "fr": "Je vais au parc.", "es": "Voy al parque."},
 "d1-3-2": {"en": "I will go for a walk.", "de": "Ich gehe spazieren.", "it": "Vado a fare una passeggiata.", "fr": "Je vais faire une promenade.", "es": "Voy a dar un paseo."},
 "d1-3-3": {"en": "I will go to the park for a walk.", "de": "Ich gehe in den Park spazieren.", "it": "Vado al parco a fare una passeggiata.", "fr": "Je vais au parc faire une promenade.", "es": "Voy al parque a dar un paseo."},
 "d1-4-1": {"en": "I will go to the convenience store.", "de": "Ich gehe in den Konbini.", "it": "Vado al minimarket.", "fr": "Je vais à la supérette.", "es": "Voy a la tienda de conveniencia."},
 "d1-4-2": {"en": "I will go to my part-time job.", "de": "Ich gehe zu meinem Nebenjob.", "it": "Vado al mio lavoro part-time.", "fr": "Je vais à mon travail à temps partiel.", "es": "Voy a mi trabajo a tiempo parcial."},
 "d1-4-3": {"en": "I will go to the convenience store for my part-time job.", "de": "Ich gehe in den Konbini, um dort zu arbeiten.", "it": "Vado al minimarket per il mio lavoro part-time.", "fr": "Je vais à la supérette pour mon travail à temps partiel.", "es": "Voy a la tienda de conveniencia, donde trabajo a tiempo parcial."},
 "d1-5-1": {"en": "I will go to town with my younger sister.", "de": "Ich gehe mit meiner jüngeren Schwester in die Stadt.", "it": "Vado in città con mia sorella minore.", "fr": "Je vais en ville avec ma petite sœur.", "es": "Voy a la ciudad con mi hermana menor."},
 "d1-5-2": {"en": "I will go out for a meal with my younger sister.", "de": "Ich gehe mit meiner jüngeren Schwester essen.", "it": "Vado a mangiare con mia sorella minore.", "fr": "Je vais manger avec ma petite sœur.", "es": "Voy a comer fuera con mi hermana menor."},
 "d1-5-3": {"en": "I will go to town with my younger sister to have a meal.", "de": "Ich gehe mit meiner jüngeren Schwester in die Stadt essen.", "it": "Vado in città a mangiare con mia sorella minore.", "fr": "Je vais en ville manger avec ma petite sœur.", "es": "Voy a la ciudad a comer con mi hermana menor."},
 "d2-ex-1": {"en": "I will go to a ramen shop.", "de": "Ich gehe in ein Ramen-Lokal.", "it": "Vado in un ristorante di ramen.", "fr": "Je vais dans un restaurant de ramen.", "es": "Voy a un restaurante de ramen."},
 "d2-ex-2": {"en": "I will eat lunch.", "de": "Ich esse zu Mittag.", "it": "Pranzo.", "fr": "Je déjeune.", "es": "Almuerzo."},
 "d2-ex-3": {"en": "I will go to a ramen shop to eat lunch.", "de": "Ich gehe in ein Ramen-Lokal, um dort zu Mittag zu essen.", "it": "Vado in un ristorante di ramen a pranzare.", "fr": "Je vais dans un restaurant de ramen pour déjeuner.", "es": "Voy a un restaurante de ramen a almorzar."},
 "d2-1-1": {"en": "I will go to a café.", "de": "Ich gehe ins Café.", "it": "Vado al bar.", "fr": "Je vais au café.", "es": "Voy a la cafetería."},
 "d2-1-2": {"en": "I will talk with a friend at a café.", "de": "Ich rede in einem Café mit einer befreundeten Person.", "it": "Parlo con una persona amica al bar.", "fr": "Je parle avec un ami ou une amie dans un café.", "es": "Hablo con una amistad en una cafetería."},
 "d2-1-3": {"en": "I will go to a café to talk with a friend.", "de": "Ich gehe ins Café, um mit einer befreundeten Person zu reden.", "it": "Vado al bar a parlare con una persona amica.", "fr": "Je vais au café parler avec un ami ou une amie.", "es": "Voy a la cafetería a hablar con una amistad."},
 "d2-2-1": {"en": "I will go to the movie theater.", "de": "Ich gehe ins Kino.", "it": "Vado al cinema.", "fr": "Je vais au cinéma.", "es": "Voy al cine."},
 "d2-2-2": {"en": "I will watch a movie at the movie theater.", "de": "Ich sehe mir im Kino einen Film an.", "it": "Guardo un film al cinema.", "fr": "Je regarde un film au cinéma.", "es": "Veo una película en el cine."},
 "d2-2-3": {"en": "I will go to the movie theater to watch a movie.", "de": "Ich gehe ins Kino, um einen Film zu sehen.", "it": "Vado al cinema a vedere un film.", "fr": "Je vais au cinéma voir un film.", "es": "Voy al cine a ver una película."},
 "d2-3-1": {"en": "I will go to the pool.", "de": "Ich gehe ins Schwimmbad.", "it": "Vado in piscina.", "fr": "Je vais à la piscine.", "es": "Voy a la piscina."},
 "d2-3-2": {"en": "I will swim at the pool.", "de": "Ich schwimme im Schwimmbad.", "it": "Nuoto in piscina.", "fr": "Je nage à la piscine.", "es": "Nado en la piscina."},
 "d2-3-3": {"en": "I will go to the pool to swim.", "de": "Ich gehe ins Schwimmbad schwimmen.", "it": "Vado in piscina a nuotare.", "fr": "Je vais à la piscine nager.", "es": "Voy a la piscina a nadar."},
 "d2-4-1": {"en": "I will go to the library.", "de": "Ich gehe in die Bibliothek.", "it": "Vado in biblioteca.", "fr": "Je vais à la bibliothèque.", "es": "Voy a la biblioteca."},
 "d2-4-2": {"en": "I will borrow a book at the library.", "de": "Ich leihe mir in der Bibliothek ein Buch aus.", "it": "Prendo in prestito un libro in biblioteca.", "fr": "J’emprunte un livre à la bibliothèque.", "es": "Pido prestado un libro en la biblioteca."},
 "d2-4-3": {"en": "I will go to the library to borrow a book.", "de": "Ich gehe in die Bibliothek, um ein Buch auszuleihen.", "it": "Vado in biblioteca a prendere in prestito un libro.", "fr": "Je vais à la bibliothèque emprunter un livre.", "es": "Voy a la biblioteca a pedir prestado un libro."},
 "d3-q": {"en": "What did you come to Japan to do?", "de": "Wozu sind Sie nach Japan gekommen?", "it": "Che cosa è venuto/a a fare in Giappone?", "fr": "Qu’êtes-vous venu(e) faire au Japon ?", "es": "¿Qué vino a hacer a Japón?"},
 "d3-ex": {"en": "I came to see my family.", "de": "Ich bin gekommen, um meine Familie zu besuchen.", "it": "Sono venuto/a a trovare la mia famiglia.", "fr": "Je suis venu(e) voir ma famille.", "es": "Vine a ver a mi familia."},
 "d3-1": {"en": "I came to go skiing.", "de": "Ich bin zum Skifahren gekommen.", "it": "Sono venuto/a a sciare.", "fr": "Je suis venu(e) faire du ski.", "es": "Vine a esquiar."},
 "d3-2": {"en": "I came to buy a camera.", "de": "Ich bin gekommen, um eine Kamera zu kaufen.", "it": "Sono venuto/a a comprare una macchina fotografica.", "fr": "Je suis venu(e) acheter un appareil photo.", "es": "Vine a comprar una cámara."},
 "d3-3": {"en": "I came to teach English.", "de": "Ich bin gekommen, um Englisch zu unterrichten.", "it": "Sono venuto/a a insegnare inglese.", "fr": "Je suis venu(e) enseigner l'anglais.", "es": "Vine a enseñar inglés."},
 "d3-4": {"en": "I came to work at a game company.", "de": "Ich bin gekommen, um bei einer Spielefirma zu arbeiten.", "it": "Sono venuto/a a lavorare in un'azienda di videogiochi.", "fr": "Je suis venu(e) travailler dans une entreprise de jeux vidéo.", "es": "Vine a trabajar en una empresa de videojuegos."},
 "d4-ex": {"en": "The father came to the nursery school to pick up his child.", "de": "Der Vater kam zur Kita, um das Kind abzuholen.", "it": "Il padre è venuto all’asilo a prendere suo figlio o sua figlia.", "fr": "Le père est venu chercher l'enfant à la crèche.", "es": "El padre vino a la guardería a recoger a su hijo o a su hija."},
 "d4-1": {"en": "Earlier, a neighbor came to my house to apologize.", "de": "Vorhin kam jemand aus der Nachbarschaft zu mir nach Hause, um sich zu entschuldigen.", "it": "Poco fa una persona del vicinato è venuta a casa mia a scusarsi.", "fr": "Il y a un instant, une personne du voisinage est venue s’excuser chez moi.", "es": "Hace un rato, alguien del vecindario vino a mi casa a disculparse."},
 "d4-2": {"en": "Yesterday, my older sister came to help with the move.", "de": "Gestern kam meine ältere Schwester, um beim Umzug zu helfen.", "it": "Ieri mia sorella maggiore è venuta ad aiutare con il trasloco.", "fr": "Hier, ma grande sœur est venue aider pour le déménagement.", "es": "Ayer mi hermana mayor vino a ayudar con la mudanza."},
 "d4-3": {"en": "The day before yesterday, my younger brother came over for tea.", "de": "Vorgestern kam mein jüngerer Bruder auf einen Tee vorbei.", "it": "Ieri l’altro, mio fratello minore è venuto a prendere un tè.", "fr": "Avant-hier, mon petit frère est venu prendre le thé.", "es": "Anteayer mi hermano menor vino a tomar el té."},
 "d4-4": {"en": "Last weekend, a colleague came over to hang out.", "de": "Letztes Wochenende kam jemand aus meinem Kollegenkreis zu Besuch.", "it": "Lo scorso fine settimana è passata in visita una persona con cui lavoro.", "fr": "Le week-end dernier, une personne avec qui je travaille est passée.", "es": "El fin de semana pasado, alguien del trabajo vino de visita."},
 "d4-5": {"en": "Last week, I went to look for souvenirs.", "de": "Letzte Woche bin ich Souvenirs suchen gegangen.", "it": "La scorsa settimana sono andato/a a cercare dei souvenir.", "fr": "La semaine dernière, je suis allé(e) chercher des souvenirs.", "es": "La semana pasada fui a buscar recuerdos."},
 "d4-6": {"en": "Last night, I went out for drinks with my boss.", "de": "Gestern Abend bin ich mit meiner Führungskraft etwas trinken gegangen.", "it": "Ieri sera sono andato/a a bere qualcosa con chi mi dirige al lavoro.", "fr": "Hier soir, je suis allé(e) boire un verre avec la personne qui me supervise au travail.", "es": "Anoche fui a tomar algo con la persona que me supervisa en el trabajo."},
 "d4-8": {"en": "The day before yesterday, I went to the airport to pick up my older brother.", "de": "Vorgestern bin ich zum Flughafen gefahren, um meinen älteren Bruder abzuholen.", "it": "L’altro ieri sono andato/a all’aeroporto a prendere mio fratello maggiore.", "fr": "Avant-hier, je suis allé(e) à l’aéroport chercher mon frère aîné.", "es": "Anteayer fui al aeropuerto a recoger a mi hermano mayor."},
 "d4-7": {"en": "This morning, I went home to get my smartphone.", "de": "Heute Morgen bin ich nach Hause zurückgekehrt, um mein Smartphone zu holen.", "it": "Stamattina sono tornato/a a casa a prendere il mio smartphone.", "fr": "Ce matin, je suis rentré(e) chez moi chercher mon téléphone.", "es": "Esta mañana volví a casa a buscar mi teléfono."},
};
let translationLanguage='en';
const translationControls=new Set(),translationEligible=new Set();
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null,playButton=null;
const views=new Map(),saved=new Map();
const words = {};
function W(kanji, reading, cue, romaji, english, lesson) {
 words[kanji] = { kanji, reading, cue, romaji, english, lesson };
 STTDisplay.register(kanji, reading, english);
}
W('デパート','デパート','デパート','depāto','department store');
W('買い物','かいもの','かいもの','kaimono','shopping');
W('京都','きょうと','きょうと','Kyōto','Kyoto');
W('旅行','りょこう','りょこう','ryokō','trip');
W('海','うみ','うみ','umi','beach');
W('デート','デート','デート','dēto','date');
W('公園','こうえん','こうえん','kōen','park');
W('散歩','さんぽ','さんぽ','sanpo','walk');
W('散歩する','さんぽする','さんぽする','sanpo suru','take a walk',9);
W('コンビニ','コンビニ','コンビニ','konbini','convenience store');
W('アルバイト','アルバイト','アルバイト','arubaito','part-time job');
W('妹','いもうと','いもうと','imōto','younger sister');
W('町','まち','まち','machi','town');
W('ご飯','ごはん','ごはん','gohan','meal');
W('ラーメン屋','ラーメンや','ラーメンや','rāmen-ya','ramen shop');
W('昼ご飯','ひるごはん','ひるごはん','hirugohan','lunch');
W('食べる','たべる','食べる','taberu','eat');
W('喫茶店','きっさてん','きっさてん','kissaten','café',12);
W('友達','ともだち','ともだち','tomodachi','friend');
W('話す','はなす','はなす','hanasu','talk');
W('映画館','えいがかん','えいがかん','eigakan','movie theater',15);
W('映画','えいが','えいが','eiga','movie');
W('見る','みる','見る','miru','watch');
W('プール','プール','プール','pūru','pool',15);
W('泳ぐ','およぐ','およぐ','oyogu','swim');
W('図書館','としょかん','としょかん','toshokan','library');
W('本','ほん','本','hon','book');
W('借りる','かりる','かりる','kariru','borrow');
W('何','なに','何','nani','what');
W('する','する','する','suru','do');
W('日本','にほん','日本','Nihon','Japan');
W('家族','かぞく','かぞく','kazoku','family');
W('会う','あう','あう','au','see');
W('スキー','スキー','スキー','sukī','skiing',9);
W('カメラ','カメラ','カメラ','kamera','camera',8);
W('買う','かう','かう','kau','buy');
W('英語','えいご','えいご','eigo','English');
W('教える','おしえる','おしえる','oshieru','teach');
W('ゲーム会社','ゲームがいしゃ','ゲーム会社','gēmu gaisha','game company');
W('働く','はたらく','はたらく','hataraku','work',11);
W('お父さん','おとうさん','お父さん','otōsan','father');
W('保育園','ほいくえん','ほいくえん','hoikuen','nursery school','Genki外');
W('子供','こども','子ども','kodomo','child');
W('迎える','むかえる','むかえる','mukaeru','to welcome','Genki外');
W('さっき','さっき','さっき','sakki','earlier');
W('近所','きんじょ','きんじょ','kinjo','neighborhood',11);
W('人','ひと','人','hito','person');
W('うち','うち','うち','uchi','home');
W('家','いえ','いえ','ie','home');
W('謝る','あやまる','あやまる','ayamaru','apologize',18);
W('きのう','きのう','きのう','kinō','yesterday');
W('姉','あね','あね','ane','my older sister');
W('引っ越し','ひっこし','ひっこし','hikkoshi','move',18);
W('手伝う','てつだう','てつだう','tetsudau','help');
W('おととい','おととい','おととい','ototoi','the day before yesterday',19);
W('空港','くうこう','くうこう','kūkō','airport',20);
W('兄','あに','あに','ani','my older brother');
W('弟','おとうと','おとうと','otōto','younger brother');
W('お茶する','おちゃする','おちゃする','ocha suru','have tea','Genki外');
W('先週末','せんしゅうまつ','せんしゅうまつ','senshūmatsu','last weekend');
W('同僚','どうりょう','どうりょう','dōryō','colleague',21);
W('遊ぶ','あそぶ','あそぶ','asobu','hang out');
W('先週','せんしゅう','せんしゅう','senshū','last week');
W('お土産','おみやげ','おみやげ','omiyage','souvenirs');
W('探す','さがす','さがす','sagasu','look for',15);
W('きのうの夜','きのうのよる','きのうのよる','kinō no yoru','last night');
W('上司','じょうし','じょうし','jōshi','boss','Genki外');
W('飲む','のむ','飲む','nomu','drink');
W('けさ','けさ','けさ','kesa','this morning',8);
W('スマホ','スマホ','スマホ','sumaho','smartphone');
W('取る','とる','とる','toru','take',11);
W('行く','いく','行く','iku','go');
W('来る','くる','来る','kuru','come');
W('帰る','かえる','帰る','kaeru','go home');

const conjugationReadings = [
 ['来ました','きました'],['来ません','きません'],['来ます','きます'],['来た','きた'],
 ['来な','こな'],['来る','くる'],['行','い'],['帰','かえ'],['会','あ'],['話','はな'],
 ['食','た'],['見','み'],['泳','およ'],['借','か'],['買','か'],['教','おし'],['働','はたら'],
 ['迎','むか'],['謝','あやま'],['手伝','てつだ'],['遊','あそ'],['探','さが'],['飲','の'],['取','と'],
 ['お茶','おちゃ'],['夜','よる'],['先','せん'],['週','しゅう'],['一昨日','おととい']
];
const dictionary = [...Object.values(words).map(w=>[w.kanji,w.reading]), ...conjugationReadings]
 .sort(([a],[b])=>b.length-a.length);
const readingPattern = new RegExp(dictionary.filter(([word])=>/\p{Script=Han}/u.test(word)).map(([word])=>word).join('|'),'gu');
const readingByWord = new Map(dictionary);

const JA_FILLER_PREFIX_RE = new RegExp(
 '^(?:(?:'+[...DrillAnswer.SPEECH_FILLERS.ja].sort((a,b)=>b.length-a.length).join('|')+')[、,。.?？!！\\s]*)+'
);
function leadingFillerLength(text){
 const match=String(text??'').normalize('NFKC').match(JA_FILLER_PREFIX_RE);
 return match?Array.from(match[0]).length:0;
}
function replaceKanjiReadings(text){return text.replace(readingPattern, word=>readingByWord.get(word));}
function displayKana(text){return replaceKanjiReadings(String(text));}
function comparisonKana(text){return DrillAnswer.normalizeJapaneseReadings(replaceKanjiReadings(text));}
function hira(text){return comparisonKana(String(text).normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text, style, question) {
 const normalized = DrillAnswer.stripSpeechFillers(hira(text).replace(/(?![?？])[\p{P}\p{Z}\s]/gu, ''), 'ja');
 return style === 'informal' || question ? normalized : normalized.replace(/(?:よね|よ|ね)$/u, '');
}
const models = {
 "d1-ex-1": "デパートに行きます。",
 "d1-ex-2": "かいものに行きます。",
 "d1-ex-3": "デパートに、かいものに行きます。",
 "d1-1-1": "京都に行きます。",
 "d1-1-2": "旅行に行きます。",
 "d1-1-3": "京都に、旅行に行きます。",
 "d1-2-1": "海に行きます。",
 "d1-2-2": "デートに行きます。",
 "d1-2-3": "海に、デートに行きます。",
 "d1-3-1": "公園に行きます。",
 "d1-3-2": "散歩に行きます。",
 "d1-3-3": "公園に、散歩に行きます。",
 "d1-4-1": "コンビニに行きます。",
 "d1-4-2": "アルバイトに行きます。",
 "d1-4-3": "コンビニに、アルバイトに行きます。",
 "d1-5-1": "妹と、町に行きます。",
 "d1-5-2": "妹と、ご飯に行きます。",
 "d1-5-3": "妹と、町に、ご飯に行きます。",
 "d2-ex-1": "ラーメンやに行きます。",
 "d2-ex-2": "ひるごはんを食べます。",
 "d2-ex-3": "ラーメンやに、ひるごはんを食べに行きます。",
 "d2-1-1": "喫茶店に行きます。",
 "d2-1-2": "喫茶店で、友達と話します。",
 "d2-1-3": "喫茶店に、友達と話しに行きます。",
 "d2-2-1": "映画館に行きます。",
 "d2-2-2": "映画館で、映画を見ます。",
 "d2-2-3": "映画館に、映画を見に行きます。",
 "d2-3-1": "プールに行きます。",
 "d2-3-2": "プールで、泳ぎます。",
 "d2-3-3": "プールに、泳ぎに行きます。",
 "d2-4-1": "図書館に行きます。",
 "d2-4-2": "図書館で、本を借ります。",
 "d2-4-3": "図書館に、本を借りに行きます。",
 "d3-q": "何をしに、日本に来ましたか。",
 "d3-ex": "かぞくに、会いに来ました。",
 "d3-1": "スキーをしに、来ました。",
 "d3-2": "カメラを、買いに来ました。",
 "d3-3": "英語を、教えに来ました。",
 "d3-4": "ゲーム会社で、働きに来ました。",
 "d4-ex": "お父さんが、ほいくえんに、こどもをむかえに来ました。",
 "d4-1": "さっき、近所の人が、うちに、謝りに来ました。",
 "d4-2": "きのう、あねが、引っ越しを、手伝いに来ました。",
 "d4-3": "おととい、弟が、お茶をしに来ました。",
 "d4-4": "先週末、同僚が、遊びに来ました。",
 "d4-5": "先週、お土産を、探しに行きました。",
 "d4-6": "きのうの夜、上司と、飲みに行きました。",
 "d4-8": "おととい、くうこうに、あにをむかえにいきました。",
 "d4-7": "けさ、家に、スマホを取りに、帰りました。",
};
const exampleHeadings = [['に-Destination','に-Purpose',''],['に-Destination','Verb-stem','Verb-stem＋に']];
const move = {
 go: { cue:'行く', formal:['行きます','行きました','行きません','行きませんでした'], plain:['行く','行った','行かない','行かなかった'] },
 come: { cue:'来る', formal:['来ます','来ました','来ません','来ませんでした'], plain:['来る','来た','来ない','来なかった'] },
 home: { cue:'帰る', formal:['帰ります','帰りました','帰りません','帰りませんでした'], plain:['帰る','帰った','帰らない','帰らなかった'] }
};
const verbPurposes = {
 '食べる':['食べます','食べる','食べ'], '話す':['話します','話す','話し'],
 '見る':['見ます','見る','見'], '泳ぐ':['泳ぎます','泳ぐ','泳ぎ'], '借りる':['借ります','借りる','借り']
};
const place = text => ({ text, destination:true });
const phrase = text => ({ text });
function stepCard(id, dest, destCues, purpose, purposeCues, action, {companion, activityPlace=false} = {}) {
 const target = place(dest + 'に');
 const cue = purpose === '散歩' ? ['散歩する'] : purposeCues;
 const purposeText = phrase((action ? purpose + verbPurposes[action][2] : purpose) + 'に');
 const companionParts = companion ? [phrase(words[companion].kanji+'と')] : [];
 const companionCue = companion ? [companion] : [];
 const actionParts = activityPlace ? [phrase(dest+'で'),phrase(purpose)] : [phrase(purpose)];
 return [
  {id:id+'-1', step:1, motion:'go', parts:[...companionParts,target], cueIds:[...companionCue,...destCues,'行く'],
   orders:companion?[[1,0]]:[]},
  {id:id+'-2', step:2, motion:action ? null : 'go', action, parts:action?actionParts:[...companionParts,purposeText],
   cueIds:[...companionCue,...(activityPlace?destCues:[]),...cue,action||'行く'], orders:companion?[[1,0]]:[]},
  {id:id+'-3', step:3, motion:'go', parts:[...companionParts,target,purposeText],
   cueIds:[...companionCue,...destCues,...cue,...(action?[action]:[]),'行く'],
   orders:companion?[[0,2,1],[1,0,2]]:[[1,0]]}
 ];
}
const firstCards = [
 stepCard('d1-ex','デパート',['デパート'],'買い物',['買い物']),
 stepCard('d1-1','京都',['京都'],'旅行',['旅行']),
 stepCard('d1-2','海',['海'],'デート',['デート']),
 stepCard('d1-3','公園',['公園'],'散歩',['散歩']),
 stepCard('d1-4','コンビニ',['コンビニ'],'アルバイト',['アルバイト']),
 stepCard('d1-5','町',['町'],'ご飯',['ご飯'],null,{companion:'妹'})
];
const secondCards = [
 stepCard('d2-ex','ラーメン屋',['ラーメン屋'],'昼ご飯を',['昼ご飯'],'食べる'),
 stepCard('d2-1','喫茶店',['喫茶店'],'友達と',['友達'],'話す',{activityPlace:true}),
 stepCard('d2-2','映画館',['映画館'],'映画を',['映画'],'見る',{activityPlace:true}),
 stepCard('d2-3','プール',['プール'],'',[],'泳ぐ',{activityPlace:true}),
 stepCard('d2-4','図書館',['図書館'],'本を',['本'],'借りる',{activityPlace:true})
];
function pastRow(id, motion, parts, cueIds, options = {}) {
 return { id, motion, past:true, parts, cueIds:[...cueIds,move[motion].cue], ...options };
}
const thirdExample = [
 pastRow('d3-q','come',[phrase('何をしに'),place('日本に')],['何','する','日本'], {kind:'Q',question:true,highlight:'しに'}),
 pastRow('d3-ex','come',[phrase('家族に'),phrase('会いに')],['家族','会う'], {kind:'A',addJapan:true,highlight:'会いに'})
];
const thirdCards = [
 pastRow('d3-1','come',[phrase('スキーをしに')],['スキー','する'], {addJapan:true}),
 pastRow('d3-2','come',[phrase('カメラを買いに')],['カメラ','買う'], {addJapan:true}),
 pastRow('d3-3','come',[phrase('英語を教えに')],['英語','教える'], {addJapan:true}),
 pastRow('d3-4','come',[phrase('ゲーム会社で'),phrase('働きに')],['ゲーム会社','働く'], {addJapan:true})
];
const fourthExample = [
 pastRow('d4-ex','come',[phrase('お父さんが'),place('保育園に'),phrase('子供を迎えに')],['お父さん','保育園','子供','迎える'],
  {highlight:'むかえに',orders:[[0,2,1],[1,0,2]]})
];
const fourthCards = [
 pastRow('d4-1','come',[phrase('さっき'),phrase('近所の人が'),{...place('うちに'),alternate:'家に'},phrase('謝りに')],
  ['さっき','近所','人','うち','謝る'],{orders:[[1,0,2,3],[0,1,3,2],[1,0,3,2],[0,2,1,3]]}),
 pastRow('d4-2','come',[phrase('きのう'),phrase('あねが'),phrase('引っ越しを手伝いに')],
  ['きのう','姉','引っ越し','手伝う'],{orders:[[1,0,2]]}),
 pastRow('d4-3','come',[phrase('おととい'),phrase('弟が'),phrase('お茶をしに')],
  ['おととい','弟','お茶する'],{orders:[[1,0,2]]}),
 pastRow('d4-4','come',[phrase('先週末'),phrase('同僚が'),phrase('遊びに')],
  ['先週末','同僚','遊ぶ'],{orders:[[1,0,2]]}),
 pastRow('d4-5','go',[phrase('先週'),phrase('お土産を探しに')],
  ['先週','お土産','探す'],{orders:[[1,0]]}),
 pastRow('d4-6','go',[phrase('きのうの夜'),phrase('上司と'),phrase('飲みに')],
  ['きのうの夜','上司','飲む'],{orders:[[1,0,2]]}),
 // This inserted card uses a new key so the following card keeps its saved results.
 pastRow('d4-8','go',[phrase('おととい'),place('くうこうに'),phrase('あにをむかえに')],
  ['おととい','空港','兄','迎える'],{kanaMotion:true,orders:[[0,2,1],[1,0,2]]}),
 pastRow('d4-7','home',[phrase('けさ'),{...place('家に'),alternate:'うちに'},phrase('スマホを取りに')],
  ['けさ','家','スマホ','取る'],{orders:[[0,2,1],[1,0,2]]})
];
const sections = [
 { examples:firstCards[0], cards:firstCards.slice(1) },
 { examples:secondCards[0], cards:secondCards.slice(1) },
 { examples:thirdExample, cards:thirdCards.map(answer=>[
   {...thirdExample[0],id:answer.id+'-q',modelKey:'d3-q'},
   {...answer,kind:'A'}
 ]) },
 { examples:fourthExample, cards:fourthCards.map(row=>[row]) }
].map((section,index)=>({
 ...section, title:'Drill '+(index+1)+': '+P76_TRANSLATIONS['d'+(index+1)+'-heading'].en,
 instruction:P76_TRANSLATIONS['d'+(index+1)+'-instruction'].en
}));

function rowEnding(spec, style) {
 const index = (spec.negative ? 2 : 0) + (spec.past ? 1 : 0);
 const form = spec.motion
  ? move[spec.motion][style==='formal'?'formal':'plain'][index]
  : verbPurposes[spec.action][style==='formal'?0:1];
 const displayed = spec.kanaMotion ? displayKana(form) : form;
 if (spec.question) return displayed+(style==='formal'?'か。':style==='informal'?'か？':'？');
 return displayed+(style==='casual'?'よ。':'。');
}
function modelFor(spec,style) {
 const model=models[spec.modelKey||spec.id];
 if(style==='formal') return model;
 const formalEnding = rowEnding(spec,'formal');
 return model.slice(0,-formalEnding.length)+rowEnding(spec,style);
}
function partOptions(part, style) {
 const texts = [part.text];
 if(part.alternate) texts.push(part.alternate);
 const variants = part.destination ? texts.flatMap(text=>[text,text.replace(/に$/u,'へ')]) : texts;
 if(style==='casual'&&!part.destination&&part.text.includes('を')&&!part.text.startsWith('何を')) {
  variants.push(part.text.replace('を',''));
 }
 return variants;
}
function answerCandidates(spec,style,model) {
 const ending = rowEnding(spec,style);
 const partOrders = [spec.parts,...(spec.orders||[]).map(order=>order.map(i=>spec.parts[i]))];
 if(spec.addJapan) partOrders.push(...partOrders.map(parts=>[place('日本に'),...parts]));
 const candidates = [model];
 for(const parts of partOrders) {
  const prefixes = parts.reduce((values,part)=>values.flatMap(value=>
   partOptions(part,style).map(text=>[...value,text].filter(Boolean))),[[]]);
  for(const prefix of prefixes) candidates.push(prefix.join('、')+(prefix.length?'、':'')+ending);
 }
 // Approved STT orthography aliases are row-scoped: both forms preserve the
 // same spoken sentence and purpose in these specific prompts.
 if(spec.id==='d2-1-3') candidates.push(...candidates.map(text=>text.replace('話しに','話に')));
 if(spec.id==='d2-2-2') candidates.push(...candidates.map(text=>text.replace(/映画を見(ます|る|た|て|ない|ません|ました)/u,'映画を観$1')));
 if(spec.question) {
  for(const text of [...candidates]) {
   const body = text.replace(/[。？]$/u,'');
   candidates.push(body,body+'？');
   if(style==='informal'){
    const noKaBody=body.replace(/か$/u,'');
    candidates.push(noKaBody,noKaBody+'？');
   }
  }
 }
 return [...new Set(candidates)];
}
function makeRow(spec,style=speechStyle) {
 const text = modelFor(spec,style);
 const hira = displayKana(text);
 STTDisplay.register(text,hira);
 return {...spec,style,text,hira,translationKey:spec.modelKey||spec.id,answerRule:{accepted:answerCandidates(spec,style,text)}};
}
function rowsFor(index) {
 return sections[index].cards.map(card=>card.map(spec=>makeRow(spec)));
}
function classifyAnswer(raw,row) {
 return DrillAnswer.classifyThreeStage(raw,row.answerRule.accepted,
  value=>normalizeToken(value,row.style,row.question),undefined,{japanese:{style:row.style,question:row.question}});
}
function evaluateAnswer(raw,row){return classifyAnswer(raw,row)?.judgment||null;}
function matchesAnswer(raw,row){return evaluateAnswer(raw,row)==='accepted';}
function keyFor(row){return row.id;}
function cues(row,isDrill=false){
 if(isDrill&&englishCues)return row.cueIds.map(id=>'<span class="target-word">'+escape(words[id].english)+'</span>').join(' / ');
 return row.cueIds.map(id=>{
  const word = words[id];
  const label = scriptMode==='kanji' ? word.cue : word.reading;
  const text = escape(label);
  const tip = escape(word.romaji+', '+word.english);
  if(hintMode==='off') return '<span class="target-word">'+text+'</span>';
  if(hintMode==='paren') return '<span class="display-cue-unit"><span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span></span>';
  return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';
 }).join(hintMode==='paren'?'':' / ');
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
        text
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
 ...(DrillAnswer.JAPANESE_READINGS||[]).map(x=>x[0])
])].filter(Boolean).sort((a,b)=>b.length-a.length);
function normalizeDiffChunk(unit){
 return hira(unit).replace(/[\p{P}\p{Z}\s]/gu,'');
}
function diffTokens(text,style=speechStyle,question=false) {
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
 if(style!=='informal'&&!question&&!/[?？]\s*$/u.test(text)){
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
function findDiff(actual,references,style=speechStyle,question=false) {
 const a=diffTokens(actual,style,question);
 const candidateTokens=(Array.isArray(references)?references:[])
  .filter(ref=>typeof ref==='string'&&ref.trim())
  .map(ref=>diffTokens(ref,style,question).tokens)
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
  const displayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'7.6'});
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
   let best=findDiff(displayed,candidates,value.style||v.r.style,value.question??v.r.question);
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
 const tipId=`p76-translation-tip-${++createTranslationControl.sequence}`;
 trigger.setAttribute('aria-describedby',tipId);
 trigger.append(createTranslationIcon());
 const tip=node('span','tooltip-tip');tip.id=tipId;tip.setAttribute('role','tooltip');
 host.append(trigger,tip);
 const menu=node('span','translation-language-menu');menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Translation language');
 const eligibilityKey=key;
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

function highlightGrammar(text) {
 return '<strong class="grammar-highlight">'+escape(text)+'</strong>';
}
function exampleModel(row) {
 const text = scriptMode==='kanji'?row.text:row.hira;
 if(row.id==='d2-ex-3'){
  const stem = scriptMode==='kanji'?'食べ':'たべ';
  const target = stem+'に';
  const index = text.indexOf(target);
  const prefix = escape(text.slice(0,index)).replace('に',highlightGrammar('に'));
  return prefix+' <span class="p76-purpose-form">'+highlightGrammar(stem)+'<del>ます</del>'+highlightGrammar('に')+'</span> '+
   escape(text.slice(index+target.length));
 }
 if(row.id==='d1-ex-3'){
  const first=text.indexOf('に');
  const tip='<span class="optional-particle tooltip-wrap" tabindex="0">'+highlightGrammar('に')+'<span class="tooltip-tip">へ can also mark the destination, but it does not mark the purpose.</span></span>';
  return escape(text.slice(0,first))+tip+escape(text.slice(first+1)).replaceAll('に',highlightGrammar('に'));
 }
 if(row.id.startsWith('d1-ex-')||row.id==='d2-ex-1'){
  return escape(text).replaceAll('に',highlightGrammar('に'));
 }
 if(row.id==='d2-ex-2')return escape(text).replace(/ます(?=。$)/u,highlightGrammar('ます'));
 const target = scriptMode==='kanji'?row.highlight:row.highlight&&displayKana(row.highlight);
 return target?escape(text).replace(escape(target),highlightGrammar(target)):escape(text);
}
function createStepModelProbe(modelText) {
 const probe=node('span','p76-model-probe');
 probe.setAttribute('aria-hidden','true');
 let fragment=node('span');
 const finishFragment=()=>{
  if(fragment.hasChildNodes())probe.append(fragment);
  fragment=node('span');
 };
 for(const part of modelText.childNodes){
  if(part.nodeType!==Node.TEXT_NODE){
   fragment.append(part.cloneNode(true));
   continue;
  }
  for(const piece of part.textContent.split(/([、。！？\s]+)/u)){
   if(!piece)continue;
   if(/^\s+$/u.test(piece))finishFragment();
   else {
    fragment.append(piece);
    if(/[、。！？]/u.test(piece))finishFragment();
   }
  }
 }
 finishFragment();
 return probe;
}
function addExample(root,si){
 const example=node('div','example-box example-text-layout '+(si<2?'p76-steps-example':'p81-example'));
 for(const spec of sections[si].examples){
  const r=makeRow(spec);
  const row=node('div','p81-example-row');
  row.dataset.example=r.id;
  const cue=node('span','p81-example-cue');
  const heading=exampleHeadings[si]?.[r.step-1];
  if(r.kind){
   cue.append(node('span','example-label-title',r.kind+' '));
  }
  if(si===0){
   cue.classList.add('p76-step-cue');
   const leading=node('span');
   leading.innerHTML=cues({...r,cueIds:r.cueIds.slice(0,-1)});
   const tail=node('span','p76-cue-tail');
   tail.innerHTML=(hintMode==='paren'?'':'/ ')+cues({...r,cueIds:r.cueIds.slice(-1)});
   cue.append(leading);
   if(hintMode!=='paren')cue.append(' ');
   cue.append(tail);
  }else if(r.id==='d4-ex'){
   const groups=[r.cueIds.slice(0,2),r.cueIds.slice(2)];
   groups.forEach((cueIds,index)=>{
    if(index&&hintMode!=='paren')cue.append(node('span','p76-cue-divider',' / '));
    const part=node('span','p76-cue-part');
    part.innerHTML=cues({...r,cueIds});
    cue.append(part);
   });
  }else if(r.id==='d2-ex-3'){
   [r.cueIds.slice(0,2),r.cueIds.slice(2)].forEach(cueIds=>{
    const part=node('span','p76-cue-part');
    part.innerHTML=cues({...r,cueIds});
    cue.append(part);
   });
  }else{
   const cueWords=node('span');
   cueWords.innerHTML=cues(r);
   cue.append(cueWords);
  }
  const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
  const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
  const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.text,listen);},'Listen to the example.');
  listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
  const model=node('span','p81-model');
  const modelText=node('span','p00-model-text');
  const markup=exampleModel(r);
  if(r.id==='d4-ex'){
   const split=markup.indexOf('、',markup.indexOf('、')+1)+1;
   for(const fragment of [markup.slice(0,split),markup.slice(split)]){
    const part=node('span','p76-model-part');
    part.innerHTML=fragment;
    modelText.append(part);
   }
  }else modelText.innerHTML=markup;
  const translation=createTranslationControl(r.id,language=>P76_TRANSLATIONS[r.translationKey][language],true);
  model.append(modelText);
  if(heading)model.append(node('span','example-label-title p76-example-heading',heading));
  model.append(translation);
  if(si<2)model.append(createStepModelProbe(modelText));
  row.append(cue,arrow,listen,model);
  example.append(row);
 }
 root.append(example);
}
function exampleLineCount(element) {
 const lines=[];
 const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const text=walker.currentNode;
  if(!text.data.trim()||text.parentElement.closest('.tooltip-tip, .custom-tip-box'))continue;
  const range=document.createRange();
  range.selectNodeContents(text);
  for(const {top,width} of range.getClientRects()){
   if(width>0&&!lines.some(line=>Math.abs(line-top)<6))lines.push(top);
  }
 }
 return lines.length;
}
function balanceExampleFour(row) {
 row.removeAttribute('data-balanced');
 const cue=row.querySelector('.p81-example-cue');
 const model=row.querySelector('.p00-model-text');
 if(exampleLineCount(cue)!==1||exampleLineCount(model)!==3)return;
 const parts=[...cue.querySelectorAll('.p76-cue-part')];
 parts.forEach(part=>part.classList.add('p76-measure-width'));
 const width=Math.ceil(Math.max(...parts.map(part=>part.getBoundingClientRect().width)));
 parts.forEach(part=>part.classList.remove('p76-measure-width'));
 row.style.setProperty('--p76-balanced-cue',width+'px');
 row.setAttribute('data-balanced','');
 if(exampleLineCount(cue)!==2||exampleLineCount(model)!==2)row.removeAttribute('data-balanced');
}

function widestStepCueLine(example) {
 return Math.max(...[...example.querySelectorAll('.p81-example-row .p81-example-cue')].map(cue=>{
  const left=cue.getBoundingClientRect().left;
  let right=left;
  const walker=document.createTreeWalker(cue,NodeFilter.SHOW_TEXT);
  const range=document.createRange();
  while(walker.nextNode()){
   const text=walker.currentNode;
   if(!text.data.trim()||text.parentElement.closest('.tooltip-tip'))continue;
   range.selectNodeContents(text);
   for(const box of range.getClientRects())right=Math.max(right,box.right);
  }
  return right-left;
 }));
}

function positionStepModels(example) {
 example.removeAttribute('data-model-below');
 example.style.removeProperty('--p76-wrapped-cue-width');
 const rows=[...example.querySelectorAll('.p81-example-row')];
 rows.forEach(row=>row.removeAttribute('data-model-below'));
 // Judge every row on its own so one long sentence does not push fitting rows down.
 const belowRows=rows.filter(row=>{
  const model=row.querySelector('.p81-model');
  const fragments=[...model.querySelector('.p76-model-probe').children];
  const bodyWidth=Math.max(...fragments.map(fragment=>fragment.getBoundingClientRect().width));
  const controls=[...model.querySelectorAll(':scope > .p76-example-heading, :scope > .translation-control')];
  const gap=parseFloat(getComputedStyle(model).columnGap)||0;
  const reserved=controls.reduce((width,control)=>width+control.getBoundingClientRect().width+gap,0);
  return bodyWidth+reserved>model.getBoundingClientRect().width+1;
 });
 if(!belowRows.length)return;
 belowRows.forEach(row=>row.setAttribute('data-model-below',''));
 // The example-level flag keeps the cue/arrow/audio tracks shared by all rows.
 example.setAttribute('data-model-below','');
 // When cues wrap, size the shared track to the widest occupied line.
 const cueWidth=example.querySelector('.p81-example-cue').getBoundingClientRect().width;
 const occupiedWidth=Math.ceil(widestStepCueLine(example));
 if(occupiedWidth>0&&occupiedWidth<cueWidth){
  example.style.setProperty('--p76-wrapped-cue-width',occupiedWidth+'px');
 }
}

let exampleObserver;
const measuredExampleWidths=new WeakMap();
function observeExamples(root) {
 if(typeof ResizeObserver==='undefined')return;
 if(!exampleObserver)exampleObserver=new ResizeObserver(entries=>{
  for(const {target,contentRect:{width}} of entries){
   if(width===measuredExampleWidths.get(target))continue;
   measuredExampleWidths.set(target,width);
   requestAnimationFrame(()=>{
    if(!target.isConnected)return;
    const row=target.querySelector('[data-example="d4-ex"]');
    if(row)balanceExampleFour(row);
    else positionStepModels(target);
   });
  }
 });
 exampleObserver.disconnect();
 for(const example of root.querySelectorAll('.p76-steps-example, #drill4 .example-box'))exampleObserver.observe(example);
}
function updateUnlearnedLexicon(){
 const list=document.querySelector('.unlearned-vocab-group .unlearned-list');
 const beyond=Object.values(words).filter(word=>word.lesson!==undefined);
 list.replaceChildren(...beyond.map(word=>{
  const item=node('li');
  item.append(node('code','',scriptMode==='kanji'?word.cue:word.reading),
   (typeof word.lesson==='number'?'【L'+word.lesson+'】':'【'+word.lesson+'】')+word.english);
  return item;
 }));
 $('unlearnedCounts').textContent='ことば('+beyond.length+'語)・漢字(2字)';
}

function setupUnlearnedAccordion(){
 const acc=$('unlearnedAccordion');
 if(!acc)return;
 try{if(sessionStorage.getItem('p76-unlearned-open')==='true')acc.open=true;}catch(_){}
 acc.addEventListener('toggle',()=>{
  try{sessionStorage.setItem('p76-unlearned-open',String(acc.open));}catch(_){}
 });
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
function render(){
 translationControls.clear();
 createTranslationControl.sequence=0;
 updateUnlearnedLexicon();
 const title=$('practiceTitle');
 title.replaceChildren(P76_TRANSLATIONS.title.en, ' ', createTranslationControl('title', language=>P76_TRANSLATIONS.title[language]));
 const root=$('drill1Container');views.clear();
 const frag=document.createDocumentFragment();
 sections.forEach((section,si)=>{
  const group=node('section','p81-section');
  group.id='drill'+(si+1);
  addExample(group,si);
  const panel=node('div','info-panel info-panel-task1');
  const title=scriptMode==='kanji'?section.title:displayKana(section.title);
  const instruction=scriptMode==='kanji'?section.instruction:displayKana(section.instruction);
  const heading=node('span','info-panel-title',title);
  const desc=node('span','info-panel-desc');
  desc.append(createLightbulbIcon(),document.createTextNode(instruction));
  panel.append(heading,desc);
  group.append(panel);
 rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;
 tr.dataset.step=r.step||'';if(!ri){const n=node('td','drill-number-cell',(index + 1) + '.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell');if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=createTranslationControl(key,language=>P76_TRANSLATIONS[viewRef.r.translationKey]?.[language]||'',false);const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);observeExamples(root);ConversationDisplay.format();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 const cueDesc=node('span','info-panel-desc drill-cue-description');
 cueDesc.append(createLightbulbIcon(),document.createTextNode('Use English cues for all drills.'));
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


/* Practice 7.6: Copy my sentences */
const COPY82_HEADERS = sections.map(section => 'Practice 7.6 — ' + section.title + (section.copyFocus ? ' — ' + section.copyFocus : ''));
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
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            const status=entry.judgment||entry.status;
            const mark=status==='accepted'?'✅ ':status==='incomplete'?'👣 ':status==='mismatch'?'🔥 ':'';
            const candidates=Array.isArray(entry.answerCandidates)?entry.answerCandidates:(r.answerRule?.accepted||[]);
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidates, entry.style || r.style, entry.question ?? r.question))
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
window.practice76State = { saved, rowsFor, keyFor, entriesFor82, buildCumulativeCopyText82, matchesAnswer, evaluateAnswer, classifyAnswer, copyRawWithMissingMarkers, findDiff, showResult, sync, render, record };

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
