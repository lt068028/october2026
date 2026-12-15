// Practice 8.3: subject-question examples and Drill 1; shared recording lifecycle via DrillAudio.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let scriptMode='kanji',hintMode='hover',speechStyle='formal';
let englishCues=false;
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null;
const playingButtons=new Map();
const views=new Map(),saved=new Map(),choices=new Map();
const P83_TRANSLATIONS={
  "ex1-0-q1": {"en":"Who teaches?","de":"Wer unterrichtet?","it":"Chi insegna?","fr":"Qui enseigne ?","es":"¿Quién enseña?"},
  "ex1-0-q2": {"en":"Which teacher teaches?","de":"Welcher Lehrer unterrichtet?","it":"Quale insegnante insegna?","fr":"Quel professeur enseigne ?","es":"¿Qué profesor enseña?"},
  "ex1-0-a": {"en":"The teacher teaches.","de":"Der Lehrer unterrichtet.","it":"L'insegnante insegna.","fr":"Le professeur enseigne.","es":"El profesor enseña."},
  "ex1-1-q1": {"en":"What is in the kitchen?","de":"Was ist in der Küche?","it":"Cosa c'è in cucina?","fr":"Qu'y a-t-il dans la cuisine ?","es":"¿Qué hay en la cocina?"},
  "ex1-1-q2": {"en":"Which fruit is there?","de":"Welches Obst gibt es?","it":"Quale frutto c'è?","fr":"Quel fruit y a-t-il ?","es":"¿Qué fruta hay?"},
  "ex1-1-a": {"en":"There is an apple.","de":"Es gibt einen Apfel.","it":"C'è una mela.","fr":"Il y a une pomme.","es":"Hay una manzana."},
  "ex2-0-q1": {"en":"Who is kind?","de":"Wer ist freundlich?","it":"Chi è gentile?","fr":"Qui est gentil ?","es":"¿Quién es amable?"},
  "ex2-0-q2": {"en":"Which store's clerk is kind?","de":"Der Verkäufer welches Ladens ist freundlich?","it":"Il commesso di quale negozio è gentile?","fr":"Le vendeur de quel magasin est gentil ?","es":"¿El dependiente de qué tienda es amable?"},
  "ex2-0-a": {"en":"The bookstore clerk is kind.","de":"Der Verkäufer der Buchhandlung ist freundlich.","it":"Il commesso della libreria è gentile.","fr":"Le vendeur de la librairie est gentil.","es":"El dependiente de la librería es amable."},
  "ex2-1-q1": {"en":"What is interesting?","de":"Was ist interessant?","it":"Che cosa è interessante?","fr":"Qu'est-ce qui est intéressant ?","es":"¿Qué es interesante?"},
  "ex2-1-q2": {"en":"Which game is interesting?","de":"Welches Spiel ist interessant?","it":"Quale gioco è interessante?","fr":"Quel jeu est intéressant ?","es":"¿Qué juego es interesante?"},
  "ex2-1-a": {"en":"This RPG is interesting.","de":"Dieses Rollenspiel ist interessant.","it":"Questo RPG è interessante.","fr":"Ce RPG est intéressant.","es":"Este RPG es interesante."},
  "ex3-0-q1": {"en":"Which one is coming?","de":"Welcher kommt?","it":"Quale arriva?","fr":"Lequel arrive ?","es":"¿Cuál viene?"},
  "ex3-0-q2": {"en":"Which bus is coming?","de":"Welcher Bus kommt?","it":"Quale autobus arriva?","fr":"Quel bus arrive ?","es":"¿Qué autobús viene?"},
  "ex3-0-a": {"en":"Number 2 is coming.","de":"Nummer 2 kommt.","it":"Arriva il numero 2.","fr":"Le numéro 2 arrive.","es":"Viene el número 2."},
  "ex3-1-q1": {"en":"Which part don't you understand?","de":"Welche Stelle verstehst du nicht?","it":"Quale parte non capisci?","fr":"Quelle partie ne comprends-tu pas ?","es":"¿Qué parte no entiendes?"},
  "ex3-1-q2": {"en":"Which page don't you understand?","de":"Welche Seite verstehst du nicht?","it":"Quale pagina non capisci?","fr":"Quelle page ne comprends-tu pas ?","es":"¿Qué página no entiendes?"},
  "ex3-1-a": {"en":"I don't understand page 4.","de":"Ich verstehe Seite 4 nicht.","it":"Non capisco la pagina 4.","fr":"Je ne comprends pas la page 4.","es":"No entiendo la página 4."},
  "ex4-0-q1": {"en":"Which one is missing?","de":"Welches fehlt?","it":"Quale manca?","fr":"Lequel manque ?","es":"¿Cuál falta?"},
  "ex4-0-q2": {"en":"Which book is missing?","de":"Welches Buch fehlt?","it":"Quale libro manca?","fr":"Quel livre manque ?","es":"¿Qué libro falta?"},
  "ex4-0-a": {"en":"The Spanish book is missing.","de":"Das Spanischbuch fehlt.","it":"Manca il libro di spagnolo.","fr":"Le livre d'espagnol manque.","es":"Falta el libro de español."},
  "ex4-1-q1": {"en":"Where is quiet?","de":"Wo ist es ruhig?","it":"Dov'è tranquillo?","fr":"Où est-ce calme ?","es":"¿Dónde es tranquilo?"},
  "ex4-1-q2": {"en":"Which room is quiet?","de":"Welches Zimmer ist ruhig?","it":"Quale stanza è tranquilla?","fr":"Quelle pièce est calme ?","es":"¿Qué habitación es tranquila?"},
  "ex4-1-a": {"en":"That room is quiet.","de":"Dieses Zimmer ist ruhig.","it":"Quella stanza è tranquilla.","fr":"Cette pièce est calme.","es":"Esa habitación es tranquila."},
  "ex4-2-q1": {"en":"When are you free?","de":"Wann hast du frei?","it":"Quando sei libero?","fr":"Quand es-tu libre ?","es":"¿Cuándo estás libre?"},
  "ex4-2-q2": {"en":"What day of the week are you free?","de":"An welchem Wochentag hast du frei?","it":"Che giorno della settimana sei libero?","fr":"Quel jour de la semaine es-tu libre ?","es":"¿Qué día de la semana estás libre?"},
  "ex4-2-a": {"en":"Wednesday is free.","de":"Mittwoch ist frei.","it":"Il mercoledì sono libero.","fr":"Mercredi est libre.","es":"El miércoles estoy libre."},
  "d1-0-q1": {"en":"Who helps?","de":"Wer hilft?","it":"Chi aiuta?","fr":"Qui aide ?","es":"¿Quién ayuda?"},
  "d1-0-q2": {"en":"Which student helps?","de":"Welcher Student hilft?","it":"Quale studente aiuta?","fr":"Quel étudiant aide ?","es":"¿Qué estudiante ayuda?"},
  "d1-0-a": {"en":"Yamada-san helps.","de":"Yamada-san hilft.","it":"Yamada-san aiuta.","fr":"Yamada-san aide.","es":"Yamada-san ayuda."},
  "d1-1-q1": {"en":"Who cooks?","de":"Wer kocht?","it":"Chi cucina?","fr":"Qui cuisine ?","es":"¿Quién cocina?"},
  "d1-1-q2": {"en":"Which student cooks?","de":"Welcher Student kocht?","it":"Quale studente cucina?","fr":"Quel étudiant cuisine ?","es":"¿Qué estudiante cocina?"},
  "d1-1-a": {"en":"Tanaka-san cooks.","de":"Tanaka-san kocht.","it":"Tanaka-san cucina.","fr":"Tanaka-san cuisine.","es":"Tanaka-san cocina."},
  "d1-2-q1": {"en":"What is in the park?","de":"Was ist im Park?","it":"Cosa c'è nel parco?","fr":"Qu'y a-t-il dans le parc ?","es":"¿Qué hay en el parque?"},
  "d1-2-q2": {"en":"Which pet is there?","de":"Welches Haustier ist dort?","it":"Quale animale domestico c'è?","fr":"Quel animal de compagnie y a-t-il ?","es":"¿Qué mascota hay?"},
  "d1-2-a": {"en":"There is a dog.","de":"Es gibt einen Hund.","it":"C'è un cane.","fr":"Il y a un chien.","es":"Hay un perro."},
  "d1-3-q1": {"en":"What is swimming in this pond?","de":"Was schwimmt in diesem Teich?","it":"Cosa sta nuotando in questo stagno?","fr":"Qu'est-ce qui nage dans cet étang ?","es":"¿Qué está nadando en este estanque?"},
  "d1-3-q2": {"en":"Which fish is swimming?","de":"Welcher Fisch schwimmt?","it":"Quale pesce sta nuotando?","fr":"Quel poisson nage ?","es":"¿Qué pez está nadando?"},
  "d1-3-a": {"en":"A koi carp is swimming.","de":"Ein Koi schwimmt.","it":"Sta nuotando una carpa koi.","fr":"Une carpe koï nage.","es":"Una carpa koi está nadando."},
  "d2-0-q1": {"en":"Who excels at studying?","de":"Wer ist stark im Lernen?","it":"Chi eccelle nello studio?","fr":"Qui excelle dans les études ?","es":"¿Quién destaca en los estudios?"},
  "d2-0-q2": {"en":"Which person excels at studying?","de":"Welche Person ist stark im Lernen?","it":"Quale persona eccelle nello studio?","fr":"Quelle personne excelle dans les études ?","es":"¿Qué persona destaca en los estudios?"},
  "d2-0-a": {"en":"Yamaguchi-san excels at studying.","de":"Yamaguchi-san ist stark im Lernen.","it":"Yamaguchi-san eccelle nello studio.","fr":"Yamaguchi-san excelle dans les études.","es":"Yamaguchi-san destaca en los estudios."},
  "d2-1-q1": {"en":"Who is good at playing the piano?","de":"Wer kann gut Klavier spielen?","it":"Chi è bravo a suonare il pianoforte?","fr":"Qui sait bien jouer du piano ?","es":"¿A quién se le da bien tocar el piano?"},
  "d2-1-q2": {"en":"Which classmate is good at playing the piano?","de":"Welcher Mitschüler kann gut Klavier spielen?","it":"Quale compagno di classe è bravo a suonare il pianoforte?","fr":"Quel camarade de classe sait bien jouer du piano ?","es":"¿A qué compañero de clase se le da bien tocar el piano?"},
  "d2-1-a": {"en":"Nakayama-san is good at playing the piano.","de":"Nakayama-san kann gut Klavier spielen.","it":"Nakayama-san è bravo a suonare il pianoforte.","fr":"Nakayama-san sait bien jouer du piano.","es":"A Nakayama-san se le da bien tocar el piano."},
  "d2-2-q1": {"en":"Who dislikes singing?","de":"Wer singt ungern?","it":"Chi odia cantare?","fr":"Qui déteste chanter ?","es":"¿A quién no le gusta cantar?"},
  "d2-2-q2": {"en":"Which friend dislikes singing?","de":"Welcher Freund singt ungern?","it":"Quale amico odia cantare?","fr":"Quel ami déteste chanter ?","es":"¿A qué amigo no le gusta cantar?"},
  "d2-2-a": {"en":"Yamamoto-san dislikes singing.","de":"Yamamoto-san singt ungern.","it":"Yamamoto-san odia cantare.","fr":"Yamamoto-san déteste chanter.","es":"A Yamamoto-san no le gusta cantar."},
  "d2-3-q1": {"en":"What is fun?","de":"Was macht Spaß?","it":"Che cosa è divertente?","fr":"Qu'est-ce qui est amusant ?","es":"¿Qué es divertido?"},
  "d2-3-q2": {"en":"Which sport is fun?","de":"Welcher Sport macht Spaß?","it":"Quale sport è divertente?","fr":"Quel sport est amusant ?","es":"¿Qué deporte es divertido?"},
  "d2-3-a": {"en":"Tennis is fun.","de":"Tennis macht Spaß.","it":"Il tennis è divertente.","fr":"Le tennis est amusant.","es":"El tenis es divertido."},
  "d2-4-q1": {"en":"What do you like?","de":"Was magst du?","it":"Cosa ti piace?","fr":"Qu'aimes-tu ?","es":"¿Qué te gusta?"},
  "d2-4-q2": {"en":"Which music do you like?","de":"Welche Musik magst du?","it":"Quale musica ti piace?","fr":"Quelle musique aimes-tu ?","es":"¿Qué música te gusta?"},
  "d2-4-a": {"en":"I like rock.","de":"Ich mag Rock.","it":"Mi piace il rock.","fr":"J'aime le rock.","es":"Me gusta el rock."},
  "d2-5-q1": {"en":"What is difficult?","de":"Was ist schwierig?","it":"Che cosa è difficile?","fr":"Qu'est-ce qui est difficile ?","es":"¿Qué es difícil?"},
  "d2-5-q2": {"en":"Which class is difficult?","de":"Welcher Kurs ist schwierig?","it":"Quale corso è difficile?","fr":"Quel cours est difficile ?","es":"¿Qué clase es difícil?"},
  "d2-5-a": {"en":"The English class is difficult.","de":"Der Englischkurs ist schwierig.","it":"Il corso di inglese è difficile.","fr":"Le cours d'anglais est difficile.","es":"La clase de inglés es difícil."},
  "d3-0-q1": {"en":"Which one has started?","de":"Welcher hat angefangen?","it":"Quale è iniziato?","fr":"Lequel a commencé ?","es":"¿Cuál ha empezado?"},
  "d3-0-q2": {"en":"Which movie has started?","de":"Welcher Film hat angefangen?","it":"Quale film è iniziato?","fr":"Quel film a commencé ?","es":"¿Qué película ha empezado?"},
  "d3-0-a": {"en":"The Italian movie has started.","de":"Der italienische Film hat angefangen.","it":"È iniziato il film italiano.","fr":"Le film italien a commencé.","es":"Ha empezado la película italiana."},
  "d3-1-q1": {"en":"Which one has finished?","de":"Welcher ist zu Ende?","it":"Quale è finito?","fr":"Lequel est terminé ?","es":"¿Cuál ha terminado?"},
  "d3-1-q2": {"en":"Which event has finished?","de":"Welches Event ist zu Ende?","it":"Quale evento è finito?","fr":"Quel événement est terminé ?","es":"¿Qué evento ha terminado?"},
  "d3-1-a": {"en":"The dance event has finished.","de":"Das Tanzevent ist zu Ende.","it":"L'evento di danza è finito.","fr":"L'événement de danse est terminé.","es":"El evento de baile ha terminado."},
  "d3-2-q1": {"en":"Which place makes it?","de":"Welche Stelle stellt es her?","it":"Quale posto lo produce?","fr":"Quel endroit le fabrique ?","es":"¿Qué lugar lo fabrica?"},
  "d3-2-q2": {"en":"Which company makes it?","de":"Welche Firma stellt es her?","it":"Quale azienda lo produce?","fr":"Quelle entreprise le fabrique ?","es":"¿Qué empresa lo fabrica?"},
  "d3-2-a": {"en":"A French company makes it.","de":"Eine französische Firma stellt es her.","it":"Lo produce un'azienda francese.","fr":"Une entreprise française le fabrique.","es":"Lo fabrica una empresa francesa."},
  "d3-3-q1": {"en":"Which group is taking a break?","de":"Wer hat Pause?","it":"Chi fa una pausa?","fr":"Quel groupe fait une pause ?","es":"¿Qué grupo descansa?"},
  "d3-3-q2": {"en":"Which team is taking a break?","de":"Welches Team hat Pause?","it":"Quale squadra fa una pausa?","fr":"Quelle équipe fait une pause ?","es":"¿Qué equipo descansa?"},
  "d3-3-a": {"en":"Tanaka-san's team is taking a break.","de":"Tanaka-sans Team hat Pause.","it":"La squadra di Tanaka-san fa una pausa.","fr":"L'équipe de Tanaka-san fait une pause.","es":"El equipo de Tanaka-san descansa."},
  "d4-0-q1": {"en":"Which one is expensive?","de":"Welches ist teuer?","it":"Quale è costoso?","fr":"Lequel est cher ?","es":"¿Cuál es caro?"},
  "d4-0-q2": {"en":"Which watch is expensive?","de":"Welche Uhr ist teuer?","it":"Quale orologio è costoso?","fr":"Quelle montre est chère ?","es":"¿Qué reloj es caro?"},
  "d4-0-a": {"en":"That watch is expensive.","de":"Jene Uhr ist teuer.","it":"Quell'orologio è costoso.","fr":"Cette montre-là est chère.","es":"Ese reloj es caro."},
  "d4-1-q1": {"en":"Which one is new?","de":"Welcher ist neu?","it":"Quale è nuovo?","fr":"Lequel est neuf ?","es":"¿Cuál es nuevo?"},
  "d4-1-q2": {"en":"Which pen is new?","de":"Welcher Stift ist neu?","it":"Quale penna è nuova?","fr":"Quel stylo est neuf ?","es":"¿Qué bolígrafo es nuevo?"},
  "d4-1-a": {"en":"My younger sister's pen is new.","de":"Der Stift meiner jüngeren Schwester ist neu.","it":"La penna di mia sorella minore è nuova.","fr":"Le stylo de ma petite sœur est neuf.","es":"El bolígrafo de mi hermana menor es nuevo."},
  "d4-2-q1": {"en":"Where is close?","de":"Wo ist es nah?","it":"Quale posto è vicino?","fr":"Quel endroit est proche ?","es":"¿Qué lugar está cerca?"},
  "d4-2-q2": {"en":"Which convenience store is close?","de":"Welcher Convenience Store ist nah?","it":"Quale minimarket è vicino?","fr":"Quel commerce de proximité est proche ?","es":"¿Qué tienda de conveniencia está cerca?"},
  "d4-2-a": {"en":"Lawson is close.","de":"Lawson ist nah.","it":"Lawson è vicino.","fr":"Lawson est proche.","es":"Lawson está cerca."},
  "d4-3-q1": {"en":"Where is clean?","de":"Wo ist es sauber?","it":"Dov'è pulito?","fr":"Quel endroit est propre ?","es":"¿Qué lugar está limpio?"},
  "d4-3-q2": {"en":"Which restroom is clean?","de":"Welche Toilette ist sauber?","it":"Quale bagno è pulito?","fr":"Quelles toilettes sont propres ?","es":"¿Qué baño está limpio?"},
  "d4-3-a": {"en":"The station restroom is clean.","de":"Die Bahnhofstoilette ist sauber.","it":"Il bagno della stazione è pulito.","fr":"Les toilettes de la gare sont propres.","es":"El baño de la estación está limpio."},
  "d4-4-q1": {"en":"When is good?","de":"Wann passt es gut?","it":"Quando va bene?","fr":"Quand est-ce que ça convient ?","es":"¿Cuándo viene bien?"},
  "d4-4-q2": {"en":"Which day is good?","de":"Welcher Tag passt gut?","it":"Quale giorno va bene?","fr":"Quel jour convient ?","es":"¿Qué día viene bien?"},
  "d4-4-a": {"en":"Christmas is good.","de":"Weihnachten passt gut.","it":"Natale va bene.","fr":"Noël convient.","es":"Navidad viene bien."},
  "d4-5-q1": {"en":"When are you busy?","de":"Wann bist du beschäftigt?","it":"Quando sei impegnato?","fr":"Quand es-tu occupé ?","es":"¿Cuándo estás ocupado?"},
  "d4-5-q2": {"en":"Which time is busy?","de":"Welche Zeit ist beschäftigt?","it":"Quale orario è impegnativo?","fr":"Quel créneau est chargé ?","es":"¿Qué horario está ocupado?"},
  "d4-5-a": {"en":"The afternoon is busy.","de":"Der Nachmittag ist voll.","it":"Il pomeriggio è impegnato.","fr":"L'après-midi est chargé.","es":"La tarde está ocupada."}
};
function translationText(tKey, lang) {
    const entry = tKey ? P83_TRANSLATIONS[tKey] : null;
    return entry ? (entry[lang] || entry.en || '') : '';
}
const translationManager = window.DrillTranslation?.createManager({
    preset: 'japanese',
    idPrefix: 'p83-translation-tip',
    canToggleMenu: () => !(session || preparing)
}) || null;
const words={};
function W(id,kanji,hira,romaji,meaning,english) {
    words[id]={kanji,hira,romaji,meaning,english:english||meaning.replace(/^to\s+/,'').split(';')[0].trim()};
    STTDisplay.register(kanji,hira,meaning);
}

W('something','何か','なにか','nanika','something');
W('nothing','何も','なにも','nanimo','nothing (with a negative ending)');
W('anything','何でも','なんでも','nandemo','anything; no restriction');
W('whatkind','どんな','どんな','donna','what kind of');
W('tomorrow','明日','あした','ashita','tomorrow');
W('morning','今朝','けさ','kesa','this morning');
W('weekend','次の週末','つぎのしゅうまつ','tsugi no shūmatsu','next weekend');
W('store','デパート','デパート','depāto','department store');
W('teacher','先生','せんせい','sensei','teacher');
W('barbecue','バーベキュー','バーベキュー','bābekyū','barbecue');
W('cook','料理','りょうり','ryōri','cooking; cuisine');
W('song','歌','うた','uta','song');
W('hat','帽子','ぼうし','bōshi','hat');
W('shoes','靴','くつ','kutsu','shoes');
const verbs={};
function V(id,dict,hira,romaji,meaning,forms){W(id,dict,hira,romaji,meaning);verbs[id]={dict,...forms};}
V('drink','飲む','のむ','nomu','to drink',{masu:'飲みます',past:'飲みました',neg:'飲みません',pastNeg:'飲みませんでした',plainPast:'飲んだ',plainNeg:'飲まない',plainPastNeg:'飲まなかった'});
V('eat','食べる','たべる','taberu','to eat',{masu:'食べます',past:'食べました',neg:'食べません',pastNeg:'食べませんでした',plainPast:'食べた',plainNeg:'食べない',plainPastNeg:'食べなかった'});
V('buy','買う','かう','kau','to buy',{masu:'買います',past:'買いました',neg:'買いません',pastNeg:'買いませんでした',plainPast:'買った',plainNeg:'買わない',plainPastNeg:'買わなかった'});
V('do','する','する','suru','to do',{masu:'します',past:'しました',neg:'しません',pastNeg:'しませんでした',plainPast:'した',plainNeg:'しない',plainPastNeg:'しなかった'});
V('listen','聞く','きく','kiku','to listen; to ask',{masu:'聞きます',past:'聞きました',neg:'聞きません',pastNeg:'聞きませんでした',plainPast:'聞いた',plainNeg:'聞かない',plainPastNeg:'聞かなかった'});
V('takealong','持っていく','もっていく','motte iku','to take something along',{masu:'持っていきます',past:'持っていきました',neg:'持っていきません',pastNeg:'持っていきませんでした',plainPast:'持っていった',plainNeg:'持っていかない',plainPastNeg:'持っていかなかった'});
V('discard','捨てる','すてる','suteru','to throw away',{masu:'捨てます',past:'捨てました',neg:'捨てません',pastNeg:'捨てませんでした',plainPast:'捨てた',plainNeg:'捨てない',plainPastNeg:'捨てなかった'});
V('wash','洗う','あらう','arau','to wash',{masu:'洗います',past:'洗いました',neg:'洗いません',pastNeg:'洗いませんでした',plainPast:'洗った',plainNeg:'洗わない',plainPastNeg:'洗わなかった'});
V('cut','切る','きる','kiru','to cut',{masu:'切ります',past:'切りました',neg:'切りません',pastNeg:'切りませんでした',plainPast:'切った',plainNeg:'切らない',plainPastNeg:'切らなかった'});
V('make','作る','つくる','tsukuru','to make',{masu:'作ります',past:'作りました',neg:'作りません',pastNeg:'作りませんでした',plainPast:'作った',plainNeg:'作らない',plainPastNeg:'作らなかった'});
V('sing','歌う','うたう','utau','to sing',{masu:'歌います',past:'歌いました',neg:'歌いません',pastNeg:'歌いませんでした',plainPast:'歌った',plainNeg:'歌わない',plainPastNeg:'歌わなかった'});
V('cap','かぶる','かぶる','kaburu','to wear a hat',{masu:'かぶります',past:'かぶりました',neg:'かぶりません',pastNeg:'かぶりませんでした',plainPast:'かぶった',plainNeg:'かぶらない',plainPastNeg:'かぶらなかった'});
V('wearshoes','はく','はく','haku','to wear footwear',{masu:'はきます',past:'はきました',neg:'はきません',pastNeg:'はきませんでした',plainPast:'はいた',plainNeg:'はかない',plainPastNeg:'はかなかった'});
V('teach','教える','おしえる','oshieru','to teach',{masu:'教えます',past:'教えました',neg:'教えません',pastNeg:'教えませんでした',plainPast:'教えた',plainNeg:'教えない',plainPastNeg:'教えなかった'});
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
 }
}
formReadings.forEach(e=>STTDisplay.register(...e));
words['teach'].kanji = 'おしえる';
const dictionary=[...formReadings,...Object.values(words).map(w=>[w.kanji,w.hira]),['犬','いぬ'],['鯉','こい'],['私','わたし'],['何','なに'],['果物','くだもの'],['教える','おしえる'],['教えます','おしえます'],['手伝います','てつだいます'],['冷蔵庫','れいぞうこ'],['聴く','きく'],['訊く','きく'],['映画','えいが'],['日本の映画','にほんのえいが'],['日本','にほん'],['山下先生','やましたせんせい'],['山下','やました'],['山口さん','やまぐちさん'],['山口','やまぐち'],['中山さん','なかやまさん'],['中山','なかやま'],['山本さん','やまもとさん'],['山本','やまもと'],['歌が上手','うたがじょうず'],['歌','うた'],['上手','じょうず'],['友達','ともだち'],['楽しい','たのしい'],['好き','すき'],['音楽','おんがく'],['難しい','むずかしい'],['日本語','にほんご'],['来る','くる'],['来ます','きます'],['始まる','はじまる'],['始まります','はじまります'],['始まっている','はじまっている'],['始まっています','はじまっています'],['終わる','おわる'],['終わります','おわります'],['終わっている','おわっている'],['終わっています','おわっています'],['作る','つくる'],['作ります','つくります'],['休む','やすむ'],['休みます','やすみます'],['会社','かいしゃ'],['店','みせ'],['２番','２ばん'],['２番のバス','にばんのバス'],['４ページ','よんページ'],['イタリアの映画','イタリアのえいが'],['どの映画','どのえいが'],['フランスの会社','フランスのかいしゃ'],['どの会社','どのかいしゃ'],['あの店','あのみせ'],['どの店','どのみせ'],['ダンスのイベント','ダンスのイベント'],['どのイベント','どのイベント'],['英語のクラス','えいごのクラス'],['英語','えいご'],['田中さんのチーム','たなかさんのチーム'],['どのチーム','どのチーム'],['田中','たなか'],['チーム','チーム'],['わからない','わからない'],['スペイン語の本','スペインごのほん'],['どの本','どのほん'],['本','ほん'],['スペイン語','スペインご'],['どの部屋','どのへや'],['その部屋','そのへや'],['部屋','へや'],['静か','しずか'],['何曜日','なんようび'],['水曜日','すいようび'],['暇','ひま'],['どの時計','どのとけい'],['あの時計','あのとけい'],['時計','とけい'],['高い','たかい'],['どのペン','どのペン'],['先生のペン','せんせいのペン'],['妹のペン','いもうとのペン'],['妹','いもうと'],['新しい','あたらしい'],['どのコンビニ','どのコンビニ'],['コンビニ','コンビニ'],['近い','ちかい'],['どのカフェ','どのカフェ'],['駅のカフェ','えきのカフェ'],['どのトイレ','どのトイレ'],['駅のトイレ','えきのトイレ'],['トイレ','トイレ'],['どのクラスメート','どのクラスメート'],['どの学生','どのがくせい'],['どの友達','どのともだち'],['この池','このいけ'],['池','いけ'],['どの魚','どのさかな'],['魚','さかな'],['コイ','コイ'],['泳いでいる','およいでいる'],['泳いでいます','およいでいます'],['泳ぐ','およぐ'],['親切','しんせつ'],['どの店の店員','どのみせのてんいん'],['どの店員','どのてんいん'],['店員','てんいん'],['本屋の店員','ほんやのてんいん'],['本屋','ほんや'],['どのゲーム','どのゲーム'],['ゲーム','ゲーム'],['このRPG','このRPG'],['このアールピージー','このRPG'],['RPG','RPG'],['アールピージー','RPG'],['どの人','どのひと'],['人','ひと'],['駅','えき'],['カフェ','カフェ'],['きれい','きれい'],['どの日','どのひ'],['日','ひ'],['クリスマス','クリスマス'],['どの時間','どのじかん'],['時間','じかん'],['忙しい','いそがしい'],['午後','ごご'],['得意','とくい'],['勉強','べんきょう'],['ピアノをひく','ピアノをひく'],['ピアノ','ピアノ'],['ひく','ひく'],['弾く','ひく'],['歌う','うたう'],['きらい','きらい'],['嫌い','きらい']].sort((a,b)=>b[0].length-a[0].length);
[['犬','いぬ'],['鯉','こい'],['聴く','きく'],['訊く','きく'],['果物','くだもの'],['教える','おしえる'],['教えます','おしえます'],['冷蔵庫','れいぞうこ'],['映画','えいが'],['日本の映画','にほんのえいが'],['日本','にほん'],['山下先生','やましたせんせい'],['山下','やました'],['山口さん','やまぐちさん'],['山口','やまぐち'],['中山さん','なかやまさん'],['中山','なかやま'],['山本さん','やまもとさん'],['山本','やまもと'],['歌が上手','うたがじょうず'],['歌','うた'],['上手','じょうず'],['友達','ともだち'],['楽しい','たのしい'],['好き','すき'],['音楽','おんがく'],['難しい','むずかしい'],['日本語','にほんご'],['来る','くる'],['来ます','きます'],['始まる','はじまる'],['始まります','はじまります'],['始まっている','はじまっている'],['始まっています','はじまっています'],['終わる','おわる'],['終わります','おわります'],['終わっている','おわっている'],['終わっています','おわっています'],['作る','つくる'],['作ります','つくります'],['休む','やすむ'],['休みます','やすみます'],['会社','かいしゃ'],['店','みせ'],['２番','２ばん'],['２番のバス','にばんのバス'],['４ページ','よんページ'],['イタリアの映画','イタリアのえいが'],['どの映画','どのえいが'],['フランスの会社','フランスのかいしゃ'],['どの会社','どのかいしゃ'],['あの店','あのみせ'],['どの店','どのみせ'],['ダンスのイベント','ダンスのイベント'],['どのイベント','どのイベント'],['英語のクラス','えいごのクラス'],['英語','えいご'],['田中さんのチーム','たなかさんのチーム'],['どのチーム','どのチーム'],['田中','たなか'],['チーム','チーム'],['わからない','わからない'],['スペイン語の本','スペインごのほん'],['どの本','どのほん'],['本','ほん'],['スペイン語','スペインご'],['どの部屋','どのへや'],['その部屋','そのへや'],['部屋','へや'],['静か','しずか'],['何曜日','なんようび'],['水曜日','すいようび'],['暇','ひま'],['どの時計','どのとけい'],['あの時計','あのとけい'],['時計','とけい'],['高い','たかい'],['どのペン','どのペン'],['先生のペン','せんせいのペン'],['妹のペン','いもうとのペン'],['妹','いもうと'],['新しい','あたらしい'],['どのコンビニ','どのコンビニ'],['コンビニ','コンビニ'],['近い','ちかい'],['どのカフェ','どのカフェ'],['駅のカフェ','えきのカフェ'],['どのトイレ','どのトイレ'],['駅のトイレ','えきのトイレ'],['トイレ','トイレ'],['どのクラスメート','どのクラスメート'],['どの学生','どのがくせい'],['どの友達','どのともだち'],['この池','このいけ'],['池','いけ'],['どの魚','どのさかな'],['魚','さかな'],['コイ','コイ'],['泳いでいる','およいでいる'],['泳いでいます','およいでいます'],['泳ぐ','およぐ'],['親切','しんせつ'],['どの店の店員','どのみせのてんいん'],['どの店員','どのてんいん'],['店員','てんいん'],['本屋の店員','ほんやのてんいん'],['本屋','ほんや'],['どのゲーム','どのゲーム'],['ゲーム','ゲーム'],['このRPG','このRPG'],['このアールピージー','このRPG'],['RPG','RPG'],['アールピージー','RPG'],['どの人','どのひと'],['人','ひと'],['駅','えき'],['カフェ','カフェ'],['きれい','きれい'],['どの日','どのひ'],['日','ひ'],['クリスマス','クリスマス'],['どの時間','どのじかん'],['時間','じかん'],['忙しい','いそがしい'],['午後','ごご'],['得意','とくい'],['勉強','べんきょう'],['ピアノをひく','ピアノをひく'],['ピアノ','ピアノ'],['ひく','ひく'],['弾く','ひく'],['歌う','うたう'],['きらい','きらい'],['嫌い','きらい']].forEach(e=>STTDisplay.register(...e));
const explicitReadings=[['手伝います','てつだいます']];
function displayKana(text){let value=String(text);for(const [k,h]of explicitReadings)value=value.split(k).join(h);for(const [k,h]of dictionary)value=value.split(k).join(h);for(const w of Object.values(words).sort((a,b)=>b.kanji.length-a.kanji.length)){if(w.kanji!==w.hira)value=value.split(w.kanji).join(w.hira);}return value;}
function hira(text){return displayKana(String(text).normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text){return DrillAnswer.stripSpeechFillers(hira(text).replace(/なにかを/g,'なにか').replace(/(?![?？])[\p{P}\p{Z}\s]/gu,'').replace(/^ううんん|^うんん/,'ううん').replace(/^いえ/,'いいえ'),'ja');}
const finalParticle=/(?:よね|よ|ね)$/u;
function normalize(text,style,question){
 const value=normalizeToken(text);
 return style==='informal'||question?value:value.replace(finalParticle,'');
}
const sections=[
 {title:'Drill 1: Subject Questions — だれ／何 (Verb Predicate)',instruction:'💡 Ask with だれ or 何, then ask a more specific question with a noun before answering.'},
 {title:'Drill 2: Subject Questions — だれ／何 (Adjective Predicate)',instruction:'💡 Ask with だれ or 何 using an adjective predicate, then ask a more specific question with a noun before answering.'},
 {title:'Drill 3: Subject Questions — どれ／どこ (Verb Predicate)',instruction:'💡 Ask with どれ or どこ, then ask a more specific question with a noun before answering.'},
 {title:'Drill 4: Subject Questions — どれ／どこ／いつ (Adjective Predicate)',instruction:'💡 Ask with どれ, どこ, or いつ using an adjective predicate, then ask a more specific question with a noun before answering.'}
];
let currentD1Set=0,currentD2Set=0,currentD3Set=0,currentD4Set=0;
const d1Sets=[
 {
  name:'だれ',
  label:'だれ (Who)',
  items:[
   {q1:'だれが、てつだいますか。',q2:'どの学生が、てつだいますか。',a:'山田さんが、手伝います。',c1:['だれ','てつだう'],c2:['どの','学生','てつだう'],ca:['山田さん']},
   {q1:'だれが、りょうりしますか。',q2:'どの学生が、りょうりしますか。',a:'田中さんが、りょうりします。',acceptQ1:['だれが、りょうりをしますか。'],acceptQ2:['どの学生が、りょうりをしますか。'],accept:['田中さんが、りょうりをします。'],c1:['だれ','りょうりする'],c2:['どの','学生','りょうりする'],ca:['田中さん']}
  ]
 },
 {
  name:'何',
  label:'何 (What)',
  items:[
   {q1:'何が、こうえんにいますか。',q2:'どのペットが、いますか。',a:'いぬが、います。',accept:['いぬが、こうえんにいます。'],c1:['何','こうえん','いる'],c2:['どの','ペット','いる'],ca:['いぬ']},
   {q1:'何が、この池で泳いでいますか。',q2:'どの魚が、泳いでいますか。',a:'コイが、泳いでいます。',accept:['こいが、およいでいます。','コイが泳いでいます。'],c1:['何','このいけ','およいでいる'],c2:['どのさかな','およいでいる'],ca:['コイ']}
  ]
 }
];
const d2Sets=[
 {
  name:'だれ',
  label:'だれ (Who)',
  items:[
   {q1:'だれが、勉強が得意ですか。',q2:'どの人が、勉強が得意ですか。',a:'山口さんが、勉強が得意です。',accept:['やまぐちさんが、べんきょうがとくいです。','やまぐちさんが、勉強が得意です。','山口さんが、勉強が得意です。','やまぐちさんが、勉強がとくいです。','山口さんが、べんきょうがとくいです。','やまぐちさんが、べんきょうが得意です。','山口さんが、べんきょうが得意です。','山口さんが、勉強がとくいです。','山口さんが得意です。'],c1:['だれ','べんきょう','とくい'],c2:['どの人','べんきょう','とくい'],ca:['山口さん']},
   {q1:'だれが、ピアノをひくのが上手ですか。',q2:'どのクラスメートが、ピアノをひくのが上手ですか。',a:'中山さんが、ピアノをひくのが上手です。',accept:['なかやまさんが、ピアノをひくのがじょうずです。','中山さんが、ピアノをひくのが上手です。','なかやまさんが、ピアノを弾くのが上手です。','中山さんが、ピアノを弾くのが上手です。','なかやまさんが、ピアノを弾くのがじょうずです。','中山さんが、ピアノをひくのがじょうずです。','中山さんが、ピアノを弾くのがじょうずです。','中山さんが上手です。'],c1:['だれ','ピアノをひく','じょうず'],c2:['どのクラスメート','ピアノをひく','じょうず'],ca:['中山さん']},
   {q1:'だれが、歌うのがきらいですか。',q2:'どの友達が、歌うのがきらいですか。',a:'山本さんが、歌うのがきらいです。',accept:['やまもとさんが、うたうのがきらいです。','山本さんが、うたうのがきらいです。','やまもとさんが、歌うのが嫌いです。','山本さんが、歌うのが嫌いです。','やまもとさんが、うたうのが嫌いです。','山本さんが、歌うのがきらいです。','やまもとさんが、歌うのがきらいです。','山本さんが嫌いです。','山本さんがきらいです。'],c1:['だれ','うたう','きらい'],c2:['どのともだち','うたう','きらい'],ca:['山本さん']}
  ]
 },
 {
  name:'何',
  label:'何 (What)',
  items:[
   {q1:'何が、楽しいですか。',q2:'どのスポーツが、楽しいですか。',a:'テニスが、楽しいです。',c1:['何','たのしい'],c2:['どの','スポーツ','たのしい'],ca:['テニス']},
   {q1:'何が、好きですか。',q2:'どの音楽が、好きですか。',a:'ロックが、好きです。',c1:['何','すき'],c2:['どの','おんがく','すき'],ca:['ロック']},
   {q1:'何が、難しいですか。',q2:'どのクラスが、難しいですか。',a:'英語のクラスが、難しいです。',accept:['えいごのクラスが、むずかしいです。'],c1:['何','むずかしい'],c2:['どのクラス','むずかしい'],ca:['えいごのクラス']}
  ]
 }
];
const d3Sets=[
 {
  name:'どれ',
  label:'どれ (Which one)',
  items:[
   {q1:'どれが、はじまっていますか。',q2:'どの映画が、はじまっていますか。',a:'イタリアの映画が、はじまっています。',accept:['イタリアの映画が、始まります。','イタリアの映画が、始まっています。','イタリアの映画が、はじまります。','イタリアの映画が、はじまっています。','イタリアのえいがが、はじまっています。','イタリアのえいがが、はじまります。','始まっています','始まります','はじまっています','はじまります'],c1:['どれ','はじまっている'],c2:['どのえいが','はじまっている'],ca:['イタリアのえいが']},
   {q1:'どれが、おわっていますか。',q2:'どのイベントが、おわっていますか。',a:'ダンスのイベントが、おわっています。',accept:['ダンスのイベントが、終わります。','ダンスのイベントが、終わっています。','ダンスのイベントが、おわります。','ダンスのイベントが、おわっています。','終わっています','終わります','おわっています','おわります'],c1:['どれ','おわっている'],c2:['どのイベント','おわっている'],ca:['ダンスのイベント']}
  ]
 },
 {
  name:'どこ',
  label:'どこ (Where)',
  items:[
   {q1:'どこが、作りますか。',q2:'どの会社が、作りますか。',a:'フランスの会社が、作ります。',accept:['フランスのかいしゃが、つくります。'],c1:['どこ','作る'],c2:['どの会社','作る'],ca:['フランスの会社']},
   {q1:'どこが、休みますか。',q2:'どのチームが、休みますか。',a:'田中さんのチームが、休みます。',accept:['たなかさんのチームが、やすみます。'],c1:['どこ','やすむ'],c2:['どのチーム','やすむ'],ca:['田中さんのチーム']}
  ]
 }
];
const d4Sets=[
 {
  name:'どれ',
  label:'どれ (Which one)',
  items:[
   {q1:'どれが、高いですか。',q2:'どの時計が、高いですか。',a:'あの時計が、高いです。',accept:['あのとけいが、たかいです。'],c1:['どれ','たかい'],c2:['どのとけい','たかい'],ca:['あのとけい']},
   {q1:'どれが、新しいですか。',q2:'どのペンが、新しいですか。',a:'妹のペンが、新しいです。',accept:['いもうとのペンが、あたらしいです。'],c1:['どれ','あたらしい'],c2:['どのペン','あたらしい'],ca:['いもうとのペン']}
  ]
 },
 {
  name:'どこ',
  label:'どこ (Where)',
  items:[
   {q1:'どこが、ちかいですか。',q2:'どのコンビニが、ちかいですか。',a:'ローソンが、ちかいです。',accept:['ローソンが、近いです。','ローソンが、ちかいです。'],c1:['どこ','ちかい'],c2:['どのコンビニ','ちかい'],ca:['ローソン']},
   {q1:'どこが、きれいですか。',q2:'どのトイレが、きれいですか。',a:'駅のトイレが、きれいです。',accept:['えきのトイレが、きれいです。'],c1:['どこ','きれい'],c2:['どのトイレ','きれい'],ca:['えきのトイレ']}
  ]
 },
 {
  name:'いつ',
  label:'いつ (When)',
  items:[
   {q1:'いつが、いいですか。',q2:'どの日が、いいですか。',a:'クリスマスが、いいです。',c1:['いつ','いい'],c2:['どの日','いい'],ca:['クリスマス']},
   {q1:'いつが、忙しいですか。',q2:'どの時間が、忙しいですか。',a:'午後が、忙しいです。',accept:['ごごが、いそがしいです。'],c1:['いつ','いそがしい'],c2:['どのじかん','いそがしい'],ca:['ごご']}
  ]
 }
];
const exSets1=[
 {q1:'だれが、教えますか。',q2:'どの先生が、教えますか。',a:'先生が、教えます。',accept:['せんせいが、おしえます。'],c1:['だれ','おしえる'],c2:['どの','先生','おしえる'],ca:['先生']},
 {q1:'何が、キッチンにありますか。',q2:'どの果物が、ありますか。',a:'りんごが、あります。',c1:['何','キッチン','ある'],c2:['どの','くだもの','ある'],ca:['りんご','ある']}
];
const exSets2=[
 {q1:'だれが、親切ですか。',q2:'どの店の店員が、親切ですか。',a:'本屋の店員が、親切です。',accept:['ほんやのてんいんが、しんせつです。'],c1:['だれ','しんせつ'],c2:['どのみせのてんいん','しんせつ'],ca:['ほんやのてんいん']},
 {q1:'何が、おもしろいですか。',q2:'どのゲームが、おもしろいですか。',a:'このRPGが、おもしろいです。',accept:['このアールピージーが、おもしろいです。','このRPGが、おもしろいです。','このアールピージーが、面白いです。','このRPGが、面白いです。','アールピージーが、おもしろいです。'],c1:['何','おもしろい'],c2:['どのゲーム','おもしろい'],ca:['このRPG']}
];
const exSets4=[
 {q1:'どれが、ないですか。',q2:'どの本が、ないですか。',a:'スペイン語の本が、ないです。',accept:['スペインごのほんが、ないです。','スペイン語の本が、ありません。'],c1:['どれ','ない'],c2:['どの本','ない'],ca:['スペイン語の本']},
 {q1:'どこが、静かですか。',q2:'どの部屋が、静かですか。',a:'その部屋が、静かです。',accept:['そのへやが、しずかです。'],c1:['どこ','しずか'],c2:['どのへや','しずか'],ca:['そのへや']},
 {q1:'いつが、ひまですか。',q2:'何曜日が、ひまですか。',a:'水曜日が、ひまです。',accept:['すいようびが、ひまです。','すいようびが、暇です。'],c1:['いつ','ひま'],c2:['何曜日','ひま'],ca:['水曜日']}
];
const exSets3=[
 {q1:'どれが、来ますか。',q2:'どのバスが、来ますか。',a:'２番が、来ます。',accept:['２番のバスが、来ます。','にばんが、きます。','２ばんが、きます。'],c1:['どれ','くる'],c2:['どのバス','くる'],ca:['２ばん']},
 {q1:'どこが、わかりませんか。',q2:'どのページが、わかりませんか。',a:'４ページが、わかりません。',accept:['よんページが、わかりません。'],c1:['どこ','わからない'],c2:['どのページ','わからない'],ca:['４ページ']}
];
[['だれ','who'],['どの','which'],['学生','student'],['クラスメート','classmate'],['先生','teacher'],['おしえる','to teach'],['てつだう','to help'],['りょうりする','to cook'],['何','what'],['こうえん','park'],['ペット','pet'],['いぬ','dog'],['キッチン','kitchen'],['れいぞうこ','refrigerator'],['ある','there is'],['いる','there is'],['やさい','vegetable'],['くだもの','fruit'],['トマト','tomato'],['田中さん','Tanaka'],['来る','to come'],['りんご','apple'],['山田さん','Yamada'],['やさしい','kind'],['山下先生','Prof. Yamashita'],['おもしろい','interesting'],['えいが','movie'],['日本','Japan'],['山口さん','Yamaguchi'],['かっこいい','cool; good-looking'],['中山さん','Nakayama'],['うた','song'],['じょうず','skillful at'],['友達','friend'],['山本さん','Yamamoto'],['たのしい','fun'],['スポーツ','sports'],['テニス','tennis'],['すき','favorite; liked'],['音楽','music'],['ロック','rock music'],['むずかしい','difficult'],['クラス','class'],['日本語','Japanese language'],['どれ','which one'],['どこ','where'],['くる','to come'],['わかる','to understand'],['はじまる','to begin'],['おわる','to end'],['はじまっている','to have started'],['おわっている','to have ended'],['つくる','make'],['やすむ','be absent'],['どのバス','which bus'],['２番','No. 2'],['どのページ','which page'],['４ページ','page 4'],['どの映画','which movie'],['イタリアの映画','Italian movie'],['どのイベント','which event'],['ダンスのイベント','dance event'],['どの会社','which company'],['フランスの会社','French company'],['どの店','which shop'],['あの店','that shop'],['どのチーム','which team'],['田中さんのチーム','Tanaka\'s team'],['英語','English language'],['わからない','to not understand'],['ない','there is not'],['どの本','which book'],['スペイン語の本','Spanish book'],['しずか','quiet'],['どの部屋','which room'],['その部屋','that room'],['いつ','when'],['ひま','free (time)'],['何曜日','what day of the week'],['水曜日','Wednesday'],['たかい','expensive'],['どの時計','which watch'],['あの時計','that watch'],['あたらしい','new'],['どのペン','which pen'],['妹のペン','younger sister\'s pen'],['ちかい','nearby'],['どのコンビニ','which convenience store'],['ローソン','Lawson'],['きれい','clean'],['どのトイレ','which restroom'],['駅のトイレ','station restroom'],['どのクラスメート','which classmate'],['どの学生','which student'],['どの友達','which friend'],['この池','this pond'],['どの魚','which fish'],['コイ','carp'],['およいでいる','be swimming'],['しんせつ','kind'],['どの店員','which store clerk'],['どの店の店員','clerk of which store'],['本屋の店員','bookstore clerk'],['どのゲーム','which game'],['このRPG','this RPG'],['RPG','role-playing game'],['どの人','which person'],['いい','good'],['どの日','which day'],['クリスマス','Christmas'],['いそがしい','busy'],['どの時間','which time'],['午後','afternoon'],['勉強','study'],['とくい','confident in'],['ピアノをひく','to play the piano'],['うたう','to sing'],['きらい','dislike'],['どのクラス','which class'],['英語のクラス','English class'],['作る','make']].forEach(([kanji,meaning],i)=>W('s83w'+i,kanji,({'だれ':'だれ','どの':'どの','学生':'がくせい','クラスメート':'クラスメート','先生':'せんせい','おしえる':'おしえる','てつだう':'てつだう','りょうりする':'りょうりする','何':'なに','こうえん':'こうえん','ペット':'ペット','いぬ':'いぬ','キッチン':'キッチン','れいぞうこ':'れいぞうこ','ある':'ある','いる':'いる','やさい':'やさい','くだもの':'くだもの','トマト':'トマト','田中さん':'たなかさん','来る':'くる','りんご':'りんご','山田さん':'やまださん','やさしい':'やさしい','山下先生':'やましたせんせい','おもしろい':'おもしろい','えいが':'えいが','日本':'にほん','山口さん':'やまぐちさん','かっこいい':'かっこいい','中山さん':'なかやまさん','うた':'うた','じょうず':'じょうず','友達':'ともだち','山本さん':'やまもとさん','たのしい':'たのしい','スポーツ':'スポーツ','テニス':'テニス','すき':'すき','音楽':'おんがく','ロック':'ロック','むずかしい':'むずかしい','クラス':'クラス','日本語':'にほんご','どれ':'どれ','どこ':'どこ','くる':'くる','わかる':'わかる','はじまる':'はじまる','おわる':'おわる','はじまっている':'はじまっている','おわっている':'おわっている','つくる':'つくる','やすむ':'やすむ','どのバス':'どのバス','２番':'２ばん','どのページ':'どのページ','４ページ':'よんページ','どの映画':'どのえいが','イタリアの映画':'イタリアのえいが','どのイベント':'どのイベント','ダンスのイベント':'ダンスのイベント','どの会社':'どのかいしゃ','フランスの会社':'フランスのかいしゃ','どの店':'どのみせ','あの店':'あのみせ','どのチーム':'どのチーム','田中さんのチーム':'たなかさんのチーム','英語':'えいご','わからない':'わからない','ない':'ない','どの本':'どのほん','スペイン語の本':'スペインごのほん','しずか':'しずか','どの部屋':'どのへや','その部屋':'そのへや','いつ':'いつ','ひま':'ひま','何曜日':'なんようび','水曜日':'すいようび','たかい':'たかい','どの時計':'どのとけい','あの時計':'あのとけい','あたらしい':'あたらしい','どのペン':'どのペン','妹のペン':'いもうとのペン','ちかい':'ちかい','どのコンビニ':'どのコンビニ','ローソン':'ローソン','きれい':'きれい','どのトイレ':'どのトイレ','駅のトイレ':'えきのトイレ','どのクラスメート':'どのクラスメート','どの学生':'どのがくせい','どの友達':'どのともだち','この池':'このいけ','どの魚':'どのさかな','コイ':'コイ','およいでいる':'およいでいる','しんせつ':'しんせつ','どの店員':'どのてんいん','どの店の店員':'どのみせのてんいん','本屋の店員':'ほんやのてんいん','どのゲーム':'どのゲーム','このRPG':'このRPG','RPG':'RPG','どの人':'どのひと','いい':'いい','どの日':'どのひ','クリスマス':'クリスマス','いそがしい':'いそがしい','どの時間':'どのじかん','午後':'ごご','勉強':'べんきょう','とくい':'とくい','ピアノをひく':'ピアノをひく','うたう':'うたう','きらい':'きらい','どのクラス':'どのクラス','英語のクラス':'えいごのクラス','作る':'つくる'})[kanji],'',meaning));
Object.assign(words[Object.keys(words).find(k=>words[k].kanji==='とくい')],{english:'confident in'});
Object.assign(words[Object.keys(words).find(k=>words[k].kanji==='じょうず')],{english:'skillful at'});
Object.assign(words[Object.keys(words).find(k=>words[k].kanji==='およいでいる')],{english:'be swimming'});
Object.assign(words[Object.keys(words).find(k=>words[k].kanji==='ちかい')],{english:'nearby'});
Object.assign(words[Object.keys(words).find(k=>words[k].kanji==='どのトイレ')],{english:'which restroom'});
Object.assign(words[Object.keys(words).find(k=>words[k].kanji==='すき')],{english:'like'});
function inflect(s){return s.text;}
function context(s){return '';}
// Source sentences stay in Formal; convert only the final predicate for this page.
const plainPredicateEndings=[
 ['わかりません','わからない'],['ありません','ない'],
 ['てつだいます','てつだう'],['教えます','教える'],['おしえます','おしえる'],
 ['始まります','始まる'],['はじまります','はじまる'],
 ['終わります','終わる'],['おわります','おわる'],
 ['作ります','作る'],['つくります','つくる'],['休みます','休む'],['やすみます','やすむ'],
 ['来ます','来る'],['きます','くる'],['します','する'],['あります','ある'],['います','いる']
].sort((a,b)=>b[0].length-a[0].length);
const naPredicateEnding=/(?:得意|とくい|上手|じょうず|嫌い|きらい|好き|すき|親切|しんせつ|静か|しずか|暇|ひま|きれい)$/u;
function styledSentence(text,style=speechStyle){
 if(style==='formal'||!text)return text;
 let body=text.replace(/[。？?！!]+$/u,'');
 const question=body.endsWith('か');
 if(question)body=body.slice(0,-1);
 if(body.endsWith('です')){
  body=body.slice(0,-2);
  if(!question&&naPredicateEnding.test(body))body+='だ';
 }else{
  const ending=plainPredicateEndings.find(([polite])=>body.endsWith(polite));
  if(ending)body=body.slice(0,-ending[0].length)+ending[1];
 }
 if(style==='casual')body=body.replace(/([てで])い(る|た|なかった|ない)$/u,'$1$2');
 return body+(question?'？':style==='casual'?'よ。':'。');
}
function sentenceFor(s){return styledSentence(s.text||'');}
function makeRow(id,spec,extra={}){
 const r={id,...spec,...extra};
 r.style=speechStyle;
 r.text=sentenceFor(r);r.hira=displayKana(r.text).replaceAll('手伝います','てつだいます');
 r.question=r.id.endsWith('-q1')||r.id.endsWith('-q2')||/[？?]$/.test(r.text);
 const refs=[r.text,r.hira,...(r.accept||[]).flatMap(text=>{
  const styled=styledSentence(text);return [styled,displayKana(styled)];
 })];
 if(speechStyle!=='formal'){
  for(const text of [...refs]){
   // Plain written question with か is accepted in Informal only (excluded in Casual per PROJECT_SPEC §5.1).
   if(speechStyle==='informal'&&text.endsWith('？'))refs.push(text.slice(0,-1)+'か。');
   if(speechStyle==='casual'){
    refs.push(text.replace(/([てで])い(る|た|なかった|ない)(?=よ?[。？?]?$)/u,'$1$2'));
    refs.push(text.replace(/([てで])(る|た|なかった|ない)(?=よ?[。？?]?$)/u,'$1い$2'));
   }
  }
 }
 r.refs=[...new Set(refs)];
 STTDisplay.register(r.text,r.hira);return r;
}
function makeKindBadge(kind){
 // Display policy only: keep source kind for arrows, models and audio.
 kind=kind==='A'?'':'Q';
 const span=node('span','example-label-title p81-kind');
 if(kind==='Q'||kind==='A'){span.textContent=kind;}
 else{span.classList.add('conversation-role','conversation-role-blank');const circle=node('span','conversation-role-circle');circle.textContent='Q';circle.style.visibility='hidden';circle.setAttribute('aria-hidden','true');span.append(circle);}
 return span;
}
function rowsFor(si){
 if(si===0){
  const setDef=d1Sets[currentD1Set],offset=currentD1Set===0?0:d1Sets[0].items.length;
  return setDef.items.map((s,i)=>{
   const globalIndex=offset+i;
   return [
    makeRow('d1-'+globalIndex+'-q1',{text:s.q1,accept:s.acceptQ1||[],cueIds:s.c1},{kind:'Q'}),
    makeRow('d1-'+globalIndex+'-q2',{text:s.q2,accept:s.acceptQ2||[],cueIds:s.c2},{kind:''}),
    makeRow('d1-'+globalIndex+'-a',{text:s.a,accept:s.accept||[],cueIds:s.ca},{kind:'A'})
   ];
  });
 }
 if(si===1){
  const setDef=d2Sets[currentD2Set],offset=currentD2Set===0?0:d2Sets[0].items.length;
  return setDef.items.map((s,i)=>{
   const globalIndex=offset+i;
   return [
    makeRow('d2-'+globalIndex+'-q1',{text:s.q1,cueIds:s.c1},{kind:'Q'}),
    makeRow('d2-'+globalIndex+'-q2',{text:s.q2,cueIds:s.c2},{kind:''}),
    makeRow('d2-'+globalIndex+'-a',{text:s.a,accept:s.accept||[],cueIds:s.ca},{kind:'A'})
   ];
  });
 }
 if(si===3){
  const setDef=d4Sets[currentD4Set];
  const offset=currentD4Set===0?0:(currentD4Set===1?d4Sets[0].items.length:d4Sets[0].items.length+d4Sets[1].items.length);
  return setDef.items.map((s,i)=>{
   const globalIndex=offset+i;
   return [
    makeRow('d4-'+globalIndex+'-q1',{text:s.q1,cueIds:s.c1},{kind:'Q'}),
    makeRow('d4-'+globalIndex+'-q2',{text:s.q2,cueIds:s.c2},{kind:''}),
    makeRow('d4-'+globalIndex+'-a',{text:s.a,accept:s.accept||[],cueIds:s.ca},{kind:'A'})
   ];
  });
 }
 if(si===2){
  const setDef=d3Sets[currentD3Set],offset=currentD3Set===0?0:d3Sets[0].items.length;
  return setDef.items.map((s,i)=>{
   const globalIndex=offset+i;
   return [
    makeRow('d3-'+globalIndex+'-q1',{text:s.q1,cueIds:s.c1},{kind:'Q'}),
    makeRow('d3-'+globalIndex+'-q2',{text:s.q2,cueIds:s.c2},{kind:''}),
    makeRow('d3-'+globalIndex+'-a',{text:s.a,accept:s.accept||[],cueIds:s.ca},{kind:'A'})
   ];
  });
 }
 return [];
}
function normalizeAnswerInput(raw,r){
 const source=r.id==='d1-3-a'?String(raw).replace(/恋/g,'コイ'):raw;
 const value=r.verb==='listen'?String(source).replace(/[聴訊]/g,'聞'):r.verb==='takealong'?String(source).replace(/持って行/g,'持ってい'):r.verb==='wearshoes'?String(source).replace(/[履穿]/g,'は'):r.verb==='cap'?String(source).replace(/被/g,'かぶ'):source;
 return normalize(value,r.style,r.question);
}
function classifyAnswer(raw,r){
 if(!r||r.pending)return null;
 const style=r.style||speechStyle;
 const question=Boolean(r.question);
 const candidates=question
  ?[...new Set((r.refs||[]).flatMap(t=>{
   const base=String(t).replace(/[?？。]+$/,'');
   return style==='informal'?[t,base,base+'？',base+'か',base+'か？']:[t,base,base+'？'];
  }))]
  :(r.refs||[]);
 const acceptedCandidates=candidates.filter(candidate=>
  !DrillAnswer.isResponseWordOnly(candidate)&&!DrillAnswer.isResponseWordOnly(candidate,{negativeOnly:true})
 );
 return DrillAnswer.classifyThreeStage(
  raw,
  acceptedCandidates,
  value=>normalizeAnswerInput(value,r),
  undefined,
  {japanese:{style,question}}
 );
}
function evaluateAnswer(raw,r){return classifyAnswer(raw,r)?.judgment||'mismatch';}
function matchesAnswer(raw,r){return evaluateAnswer(raw,r)==='accepted';}
function feedback(){return null;}
function keyFor(r){return r.id+':'+(r.yn?(r.pending?'unselected':r.answer):'fixed');}
function word(id,shown){const w=words[id],text=escape(shown??w[scriptMode==='kanji'?'kanji':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
const noTipCueIds=new Set(['だれ','どの','どれ','どこ','いつ','何','なに','何曜日','なんようび','どのバス','どのページ','どの映画','どのえいが','どのイベント','どの会社','どのかいしゃ','どの店','どのみせ','どのチーム','どの本','どのほん','どの部屋','どのへや','どの時計','どのとけい','どのペン','どのコンビニ','どのトイレ','どのクラスメート','どの学生','どのがくせい','どの友達','どのともだち','どの魚','どのさかな','どの店員','どのてんいん','どの店の店員','どのみせのてんいん','どのゲーム','どの人','どのひと','どの日','どのひ','どの時間','どのじかん','どのクラス']);
function cues(r,isDrill=false){
 const ids=r.cueIds||[];
 if(isDrill&&englishCues){
  return ids.map(id=>{
   const found=Object.keys(words).find(k=>words[k].kanji===id||words[k].hira===id);
   const text=found?(words[found].english||words[found].meaning):id;
   return '<span class="target-word">'+escape(text)+'</span>';
  }).join(' / ');
 }
 return ids.map(id=>{
  const found=Object.keys(words).find(k=>words[k].kanji===id||words[k].hira===id);
  if(!found||(isDrill&&noTipCueIds.has(id)))return escape(scriptMode==='kanji'?id:displayKana(id));
  const value=word(found,scriptMode==='kanji'?id:displayKana(id));
  return hintMode==='paren'?'<span class="display-cue-unit">'+value+'</span>':value;
 }).join(hintMode==='paren'?'':'/');
}
function modelHTML(r){
 const text=scriptMode==='kanji'?r.text:r.hira;
 // Highlight the subject marker in the same shared grammar-highlight style as other pages.
 return escape(text).replace(/が/g,'<strong class="grammar-highlight">が</strong>');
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

function stopPlayback() {
    DrillAudio.invalidatePlayback();
    // Detach callbacks before cancel: browsers may deliver an error synchronously.
    if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
    }
    if (playingAudio) {
        playingAudio.onended = null;
        playingAudio.onerror = null;
    }
    try {
        window.speechSynthesis?.pause();
        window.speechSynthesis?.cancel();
    } catch (e) {}

    if (playingAudio) {
        try {
            playingAudio.pause();
            playingAudio.currentTime = 0;
            playingAudio.src = "";
        } catch (e) {}
        playingAudio = null;
    }

    for (const [button, {children, label}] of playingButtons) {
        button.replaceChildren(...children);
        button.classList.remove('is-playing');
        button.style.removeProperty('--p83-play-width');
        button.style.removeProperty('--p83-play-height');
        if (label === null) button.removeAttribute('aria-label');
        else button.setAttribute('aria-label', label);
    }
    playingButtons.clear();

    utterance = null;
    sync();
}

function markPlaying(...buttons) {
    const targets = buttons.filter(Boolean);
    if (!targets.length) return;
    const dimensions = targets.map(button => button.getBoundingClientRect());
    targets.forEach((button, index) => {
        playingButtons.set(button, {children: [...button.childNodes], label: button.getAttribute('aria-label')});
        button.replaceChildren(FluentIcons.create('stop', 24, '', 'regular'));
        button.style.setProperty('--p83-play-width', dimensions[index].width + 'px');
        button.style.setProperty('--p83-play-height', dimensions[index].height + 'px');
        button.classList.add('is-playing');
        button.setAttribute('aria-label', 'Stop playback');
    });
    sync();
}

document.addEventListener('click', event => {
    if (!playingButtons.has(event.target.closest('button'))) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    stopPlayback();
}, true);

function speechText(text) { return text.replace(/^ううん、/,'ううんん、'); }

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
                    const locked = Boolean(session || preparing || playButton || utterance || playingAudio);
                    selectEl.disabled = locked;
                    if (btn) btn.disabled = locked;
                    if (locked && menu) {
                        menu.hidden = true;
                        if (btn) btn.setAttribute('aria-expanded', 'false');
                    }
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
    if (!relay) stopPlayback();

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

    utterance = u;
    markPlaying(b);
    if (!b) sync();

    const finish = () => {
        if (utterance !== u) return;
        if (relay) {
            utterance = null;
            sync();
        } else stopPlayback();
        if (done) done();
    };

    u.onend = finish;
    u.onerror = finish;

    DrillAudio.speak(u);
}
function playRecording(key, b) {
    const value = saved.get(key);

    if (!value?.url || session || preparing) return;

    stopPlayback();

    playingAudio = new Audio(value.url);
    playingAudio.playbackRate = 1;

    markPlaying(b);

    playingAudio.onended = stopPlayback;
    playingAudio.onerror = stopPlayback;
    DrillAudio.play(playingAudio, stopPlayback);
}

function diffTokens(text, style = speechStyle, question = false) {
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

        for (const c of normalizeToken(unit)) {
            tokens.push({ c, start: i, end });
        }

        i = end;
    }

    if (style !== 'informal' && !question) {
        while (
            tokens.length &&
            /[よね]/.test(tokens[tokens.length - 1].c)
        ) {
            tokens.pop();
        }
    }

    return { chars, tokens };
}

function findDiff(actual, reference, style = speechStyle, question = false) {
    if (Array.isArray(reference)) {
        const list = reference.length ? reference : [''];
        return list
            .map(ref => findDiff(actual, ref, style, question))
            .sort((a, b) => a.cost - b.cost)[0];
    }
    const a = diffTokens(actual, style, question);
    const b = diffTokens(reference, style, question);
    const n = a.tokens.length;
    const m = b.tokens.length;

    const costs = Array.from(
        { length: n + 1 },
        () => Array(m + 1).fill(0)
    );

    for (let i = 0; i <= n; i++) costs[i][0] = i;
    for (let j = 0; j <= m; j++) costs[0][j] = j;

    for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= m; j++) {
            costs[i][j] = Math.min(
                costs[i - 1][j] + 1,
                costs[i][j - 1] + 1,
                costs[i - 1][j - 1] +
                    (a.tokens[i - 1].c === b.tokens[j - 1].c
                        ? 0 : 1)
            );
        }
    }

    const red = new Set();
    const gaps = new Set();

    const mark = token => {
        for (let k = token.start; k < token.end; k++) {
            red.add(k);
        }
    };

    let i = n;
    let j = m;

    while (i || j) {
        if (
            i && j &&
            costs[i][j] === costs[i - 1][j - 1] +
                (a.tokens[i - 1].c === b.tokens[j - 1].c
                    ? 0 : 1)
        ) {
            if (a.tokens[i - 1].c !== b.tokens[j - 1].c) {
                mark(a.tokens[i - 1]);
            }

            i--;
            j--;
        } else if (
            j &&
            costs[i][j] === costs[i][j - 1] + 1
        ) {
            gaps.add(
                i < n
                    ? a.tokens[i].start
                    : n
                        ? a.tokens[n - 1].end
                        : 0
            );
            j--;
        } else {
            mark(a.tokens[i - 1]);
            i--;
        }
    }

    return {
        chars: a.chars,
        red,
        gaps,
        cost: costs[n][m]
    };
}

function showResult(key,notice='') {
    const v=views.get(key);if(!v)return;
    const value=saved.get(key);
    if(v.sttActions)v.sttActions.querySelectorAll('.play-recording-btn').forEach(b=>b.remove());
    v.result.classList.remove('not-recorded-yet');
    v.result.replaceChildren();v.correction.replaceChildren();v.correction.hidden=true;
    v.feedback.replaceChildren();v.feedback.hidden=true;
    if(session?.key===key){if(v.translation)v.translation.hidden=true;v.result.textContent='Recording...';return;}
    if(value?.raw) {
        const displayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'8.3'});
        const status=value.status||value.judgment||(value.correct===true?'accepted':'mismatch');
        if(status==='accepted')FeedbackStatus.appendAccepted(v.result,displayed);
        else if(status==='incomplete')FeedbackStatus.appendUndetermined(v.result,displayed);
        else {
            const refs=value.refs||v.r.refs||[];
            const style=value.style??v.r.style;
            const question=value.question??v.r.question;
            let best=findDiff(displayed,refs,style,question);
            best=STTDisplay.projectDiff(best,displayed);
            const red=text=>{const span=document.createElement('span');span.style.color='var(--error-text)';span.textContent=text;v.result.append(span);};
            for(let i=0;i<=best.chars.length;i++) {
                if(best.gaps.has(i))red('＿');if(i===best.chars.length)break;
                if(best.red.has(i))red(best.chars[i]);else v.result.append(document.createTextNode(best.chars[i]));
            }
            FeedbackStatus.setMismatch(v.correction);v.correction.hidden=false;
        }
        if(value.feedback&&!v.r.comparison) {
            v.feedback.textContent=value.feedback.label;v.feedback.dataset.tone=value.feedback.tone;v.feedback.hidden=false;
        }
    }else {v.result.textContent='… Not yet';v.result.classList.add('not-recorded-yet');}
    if(value?.url) {
        const play=button('▶️',()=>playRecording(key,play),'Play your recorded voice');
        play.classList.add('play-recording-btn');
        if(v.sttActions)v.sttActions.prepend(play);
        else v.result.append(play);
    }
    if(v.translation) {
        if(value?.raw?.trim()||value?.url||notice)translationManager?.markEligible(key);
        v.translation.refresh();
    }
    if(notice){const note=document.createElement('span');note.className='p81-notice';note.textContent=notice;v.result.append(note);}
}
function node(tag,className='',text=''){const e=document.createElement(tag);e.className=className;e.textContent=text;return e;}

function addExample(root,si){
 if(si!==0&&si!==1&&si!==2&&si!==3)return;
 const ex=node('div','example-box example-text-layout p81-example');
 const headerRow=node('div','p83-example-header-row');
 const spacer1=node('span','p83-header-spacer-col1');
 const spacer2=node('span','p83-header-spacer-col2');
 const headerCue=node('div','p83-example-header-cue');
 const prefixSpacer=node('span','p83-header-prefix',(si===2||si===3)?'どれ／':'だれ／');
 prefixSpacer.setAttribute('aria-hidden','true');
 const headerTitle=(si===1||si===3)?'Adjective':'Verb';
 const badge=node('span','p83-header-badge',headerTitle);
 headerCue.append(prefixSpacer,badge);
 headerRow.append(spacer1,spacer2,headerCue);
 ex.append(headerRow);
 const currentExSets=si===0?exSets1:(si===1?exSets2:(si===2?exSets3:exSets4));
 const catLabels=si===3?[{main:'どれ',sub:'Which'},{main:'どこ',sub:'Where'},{main:'いつ',sub:'When'}]:(si===2?[{main:'どれ',sub:'Which'},{main:'どこ',sub:'Where'}]:[{main:'だれ',sub:'Who'},{main:'何',sub:'What'}]);
 currentExSets.forEach((s,index)=>{
  if(index>0)ex.append(node('div','p83-example-divider'));
  const cat=node('div','p83-example-category');
  const catDef=catLabels[index]||{main:'',sub:''};
  const catMain=node('span','p83-cat-main',scriptMode==='kanji'?catDef.main:displayKana(catDef.main));
  const catSub=node('span','p83-cat-sub',catDef.sub);
  cat.append(catMain,catSub);
  ex.append(cat);
  const rows=[
   makeRow('ex'+(si+1)+'-'+index+'-q1',{text:s.q1,cueIds:s.c1},{kind:'Q'}),
   makeRow('ex'+(si+1)+'-'+index+'-q2',{text:s.q2,cueIds:s.c2},{kind:''}),
   makeRow('ex'+(si+1)+'-'+index+'-a',{text:s.a,cueIds:s.ca},{kind:'A'})
  ];
  rows.forEach(r=>{
   const row=node('div','p81-example-row'),kind=makeKindBadge(r.kind),cue=node('span','p81-example-cue');
   cue.innerHTML=cues(r);
   const arrow=node('span','p81-arrow',r.kind==='A'?'':'👉️'),listen=button('🔊きく',()=>{if(!session&&!preparing)speak(r.text,listen);}),text=node('span','p81-model');
   text.innerHTML=modelHTML(r);
   const transCtrl=(translationManager&&P83_TRANSLATIONS[r.id])
    ? translationManager.createControl(r.id,lang=>translationText(r.id,lang),true)
    : null;
   let modelNode=text;
   if(transCtrl){
    modelNode=node('span','p81-model-cell');
    modelNode.append(text,transCtrl);
   }
   row.append(kind,cue,arrow,listen,modelNode);
   ex.append(row);
  });
 });
 root.append(ex);
}
function openCuesDrawer(){
 const drawer=$('behindTheCuesDrawer');
 if(!drawer)return;
 drawer.hidden=false;
 requestAnimationFrame(()=>{
  drawer.classList.add('is-open');
  drawer.querySelector('.cues-drawer-close')?.focus();
 });
 const btn=$('behindTheCuesBtn');
 if(btn)btn.setAttribute('aria-expanded','true');
 document.addEventListener('keydown',handleDrawerKeydown);
}
function closeCuesDrawer(){
 const drawer=$('behindTheCuesDrawer');
 if(!drawer)return;
 drawer.classList.remove('is-open');
 const btn=$('behindTheCuesBtn');
 if(btn)btn.setAttribute('aria-expanded','false');
 document.removeEventListener('keydown',handleDrawerKeydown);
 setTimeout(()=>{
  if(!drawer.classList.contains('is-open')){
   drawer.hidden=true;
   btn?.focus();
  }
 },250);
}
function handleDrawerKeydown(e){
 if(e.key==='Escape'){
  e.preventDefault();
  closeCuesDrawer();
 }
}
function initDrawerEvents(){
 const drawer=$('behindTheCuesDrawer');
 if(!drawer||drawer.dataset.bound)return;
 drawer.dataset.bound='true';
 drawer.querySelectorAll('[data-action="close"]').forEach(el=>{
  el.addEventListener('click',closeCuesDrawer);
 });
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
 try{if(sessionStorage.getItem('p83-unlearned-open')==='true')acc.open=true;}catch(_){}
 acc.addEventListener('toggle',()=>{
  try{sessionStorage.setItem('p83-unlearned-open',String(acc.open));}catch(_){}
 });
}
function render(){
 updateUnlearnedLexicon();
 translationManager?.clearControls();
 const root=$('drill1Container');root.replaceChildren();views.clear();
 sections.forEach((section,si)=>{
  const group=node('section','p81-section');group.id='drill'+(si+1);addExample(group,si);
  const panel=node('div','info-panel info-panel-task1');
  panel.append(node('span','info-panel-title',scriptMode==='kanji'?section.title:displayKana(section.title)));
  panel.append(node('span','info-panel-desc',scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));
  if(si===2){
   const actions=node('div','info-panel-actions');
   const noteBtn=button('🧩 Behind the Cues',openCuesDrawer);
   noteBtn.className='behind-the-cues-btn';
   noteBtn.id='behindTheCuesBtn';
   noteBtn.setAttribute('aria-haspopup','dialog');
   const drawer=$('behindTheCuesDrawer');
   const isOpen=Boolean(drawer&&drawer.classList.contains('is-open'));
   noteBtn.setAttribute('aria-expanded',String(isOpen));
   actions.append(noteBtn);
   panel.append(actions);
  }
  group.append(panel);
  const isD1=si===0,isD2=si===1,isD3=si===2;
  const sets=isD1?d1Sets:(isD2?d2Sets:(isD3?d3Sets:d4Sets));
  const currentSet=isD1?currentD1Set:(isD2?currentD2Set:(isD3?currentD3Set:currentD4Set));
  const switcher=node('div','p21-set-switcher p21-set-switcher-latin');switcher.setAttribute('role','group');switcher.setAttribute('aria-label',`Drill ${si+1} Practice Set`);
  sets.forEach((setDef,setIdx)=>{
   const b=node('button','example-button',setDef.label);b.type='button';b.setAttribute('aria-pressed',String(setIdx===currentSet));
   b.onclick=()=>{if(session||preparing||setIdx===currentSet)return;stopPlayback();if(isD1)currentD1Set=setIdx;else if(isD2)currentD2Set=setIdx;else if(isD3)currentD3Set=setIdx;else currentD4Set=setIdx;render();};
   switcher.append(b);
  });
  group.append(switcher);
  rowsFor(si).forEach((rows,index)=>{
   const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
   rows.forEach((r,ri)=>{
    const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;
    if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}
    const cue=node('td','prompt-label drill-cue-cell');
    cue.append(makeKindBadge(r.kind));
    const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
    if(r.yn)for(const value of ['yes','no']){const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback();choices.set(r.id,value);render();});choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',value==='yes'?'Affirmative response':'Negative response');choose.setAttribute('aria-pressed',String(!r.pending&&r.answer===value));cue.append(choose);}
    const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions'),listen=button('🔊きく',()=>{if(!session&&!preparing)speak(r.text,listen);}),rec=button('🎙️とる',()=>record(key,r)),stop=button('⏹️',()=>{if(session?.key===key)session.stop();});stop.disabled=true;actions.append(listen,rec,stop);if(window.QuestionIndicator&&typeof window.QuestionIndicator.attach==='function'){window.QuestionIndicator.attach(stop,r.id.endsWith('-q1')||r.id.endsWith('-q2'));}const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),sttActions=node('span','stt-result-actions'),result=node('span','result-text');const translation=(translationManager&&P83_TRANSLATIONS[r.id])?translationManager.createControl(key,lang=>translationText(r.id,lang),false):null;if(translation)sttActions.append(translation);mainRow.append(sttActions,result);wrap.append(mainRow);line.append(actions,wrap);const correction=node('div','correction-box'),feeling=node('div','p81-feedback');correction.hidden=true;feeling.hidden=true;cell.append(line,correction,feeling);tr.append(cue,cell);body.append(tr);views.set(key,{r,rec,listen,stop,result,sttActions,translation,correction,feedback:feeling});showResult(key);
   });card.append(table);group.append(card);
  });root.append(group);
 });ConversationDisplay.format();measureCues();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 copy.append(node('span','info-panel-title drill-cue-title','Drill 5: Practice with English cues'),node('span','info-panel-desc drill-cue-description','💡Use English cues for Drills 1–4.'));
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
function measureCues(){
 const intro=document.querySelector('#drill1 .example-box');
 if(intro){
  intro.style.removeProperty('--p82-concept-factor');
  const labels=[...intro.querySelectorAll('.p81-kind')];
  const natural=Math.max(0,...labels.map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width;}));
  if(natural)intro.style.setProperty('--p82-concept-factor',parseFloat(getComputedStyle(labels[0]).fontSize)/natural);
 }
 const sectionsList=[...document.querySelectorAll('.p81-section')];
 const batch=[];
 for(const group of sectionsList){
  const copies=[];
  for(const cell of group.querySelectorAll('.p81-card .prompt-label')){
   const copy=cell.cloneNode(true);
   copy.querySelectorAll('.tooltip-tip').forEach(t=>t.remove());
   Object.assign(copy.style,{position:'absolute',visibility:'hidden',display:'block',width:'max-content',maxWidth:'none',whiteSpace:'nowrap'});
   group.append(copy);
   copies.push(copy);
  }
  batch.push({group,copies});
 }
 const widths=batch.map(({copies})=>copies.reduce((max,c)=>Math.max(max,Math.ceil(c.getBoundingClientRect().width)),0));
 batch.forEach(({group,copies},idx)=>{
  copies.forEach(c=>c.remove());
  for(const card of group.querySelectorAll('.p81-card'))card.style.setProperty('--p81-cue-width',(widths[idx]+8)+'px');
 });
}
function sync() {
    const recBusy=Boolean(session||preparing);
    const playing=Boolean(playingButtons.size||utterance||playingAudio);
    const settingsLocked=recBusy||playing;
    document.querySelectorAll('#drill1Container button,#drill1Container select,#drill5Container button').forEach(e=>e.disabled=recBusy);
    document.querySelectorAll('.compact-settings button,.compact-settings input').forEach(e=>e.disabled=settingsLocked);
    const voiceLocked=settingsLocked||!preferredVoice81;
    document.querySelectorAll('#voiceSelect,#voiceDropdownBtn').forEach(e=>e.disabled=voiceLocked);
    if(settingsLocked){
        const voiceMenu=$('voiceDropdownMenu');
        if(voiceMenu&&!voiceMenu.hidden)voiceMenu.hidden=true;
        const voiceBtn=$('voiceDropdownBtn');
        if(voiceBtn)voiceBtn.setAttribute('aria-expanded','false');
        translationManager?.closeMenus();
    }
    views.forEach(v=>{if(v.r.pending){for(const b of [v.listen,v.rec]){b.disabled=true;b.dataset.selectionHelp=v.r.qa==='response'?'Choose Yes/No first.':v.r.comparison?'Choose an adjective that matches the label.':'Choose an expression first.';}}
        const canStop=session?.key===keyFor(v.r)&&session.manual&&!session.stopping;v.stop.disabled=!canStop;v.stop.classList.toggle('stop-btn-active',Boolean(canStop));});
}
async function record(key, r) {
    if (session || preparing || r.pending) return;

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

    stopPlayback();
    preparing = true;
    sync();

    views.get(key).result.textContent =
        "Preparing microphone...";

    let stream;

    try {
        stream = await DrillAudio.getUserMedia({
            audio: true
        });
    } catch (e) {
        preparing = false;
        sync();
        if (e.name === "AbortError") return;
        showResult(key, DrillAudio.microphoneError(e));
        sync();
        return;
    }

    preparing = false;

    const s = {
        key,
        manual,
        stopping: false,
        finished: false,
        heard: false,
        raw: "",
        interim: "",
        chunks: [],
        timers: [],
        recognitionDone: false,
        recorderDone: false,
        discard: false,
        notice: "",
        context: null
    };

    session = s;

    const clear = () => {
        s.timers.forEach(id => {
            clearTimeout(id);
            clearInterval(id);
        });

        s.timers = [];

        if (s.context) {
            s.context.close().catch(() => {});
            s.context = null;
        }
    };

    const finish = () => {
        if (
            s.finished ||
            !s.recognitionDone ||
            !s.recorderDone
        ) {
            return;
        }

        s.finished = true;
        clear();

        stream.getTracks().forEach(t => t.stop());

        if (s.recognition) {
            s.recognition.onend = null;
            s.recognition.onresult = null;
            s.recognition.onerror = null;

            try {
                s.recognition.abort();
            } catch (e) {
            s.stop("Recording error.", true);
            return;
        }
        }

        session = null;

        if (s.interim?.trim()) {
            s.raw += s.interim;
        }

        const spoken = DrillAnswer.stripSpeechFillers(s.raw.trim(), 'ja');
        const hasSpeech = Boolean(spoken);
        const previous = saved.get(key) || {};

        if (
            !s.discard &&
            s.heard &&
            s.chunks.length &&
            hasSpeech
        ) {
            const url = URL.createObjectURL(
                new Blob(s.chunks, {
                    type: s.recorder.mimeType || "audio/webm"
                })
            );

            if (previous.url) {
                URL.revokeObjectURL(previous.url);
            }

            const classification = classifyAnswer(s.raw, r);
            const judgment = classification?.judgment || 'mismatch';

            saved.set(key, {
                url,
                raw: s.raw,
                modelText: r.text,
                modelHira: r.hira,
                refs: [...r.refs],
                style: r.style,
                question: r.question,
                judgment,
                status: judgment,
                feedback: r.comparison && judgment === 'accepted' ? feedback(r, s.raw) : null,
                correct: judgment === 'accepted'
            });
        }

        s.chunks = [];

        showResult(
            key,
            s.notice ||
            (!hasSpeech ? "No speech recognized." : "")
        );

        sync();

        if (
            autoplay &&
            !s.discard &&
            hasSpeech
        ) {
            const view = views.get(key);
            const playBtn = view.sttActions?.querySelector('.play-recording-btn') || view.result.querySelector('.play-recording-btn');
            DrillAudio.playRelay({
                recordButton: view.rec,
                result: view.result,
                speak: done => speak(r.text, null, done, true),
                url: () => saved.get(key)?.url,
                onStart: () => markPlaying(view.listen, playBtn),
                onEnd: () => stopPlayback()
            });
        }
    };

    s.stop = (notice = "", discard = false) => {
        if (s.stopping || s.finished) return;

        s.stopping = true;
        s.notice = notice;
        s.discard = discard || !s.heard;

        clear();
        sync();

        try {
            s.recognition.stop();
        } catch (e) {
            s.recognitionDone = true;
        }

        if (
            !s.recorder ||
            s.recorder.state === "inactive"
        ) {
            s.recorderDone = true;
        } else {
            try {
                s.recorder.stop();
            } catch (e) {
                s.recorderDone = true;
                s.discard = true;
            }
        }

        s.timers.push(
            setTimeout(() => {
                s.recognitionDone = true;

                if (!s.recorderDone) {
                    s.recorderDone = true;
                    s.discard = true;
                }

                finish();
            }, 2500)
        );

        finish();
    };

    try {
        const recognition = new Recognition();
        s.recognition = recognition;

        recognition.lang = "ja-JP";
        recognition.continuous = true;
        recognition.interimResults = true;

        let interim = "";
        let lastSound = Date.now();

        const heard = () => {
            s.heard = true;
            lastSound = Date.now();
        };

        recognition.onresult = e => {
            if (s.finished || s.discard) return;

            interim = "";

            for (
                let i = e.resultIndex;
                i < e.results.length;
                i++
            ) {
                const text = e.results[i][0].transcript;

                if (e.results[i].isFinal) {
                    s.raw += text;
                } else {
                    interim += text;
                }
            }

            s.interim = interim;
        };

        recognition.onerror = e => {
            if (
                s.stopping ||
                e.error === "no-speech"
            ) {
                return;
            }

            s.recognitionDone = true;
            s.stop("Recognition error.", true);
        };

        recognition.onend = () => {
            s.recognitionDone = true;

            if (s.stopping) {
                finish();
                return;
            }

            try {
                recognition.start();
                s.recognitionDone = false;
            } catch (e) {
                s.stop(
                    "Could not restart recognition.",
                    true
                );
            }
        };

        const recorder = new MediaRecorder(stream);
        s.recorder = recorder;

        recorder.ondataavailable = e => {
            if (!s.finished && e.data.size) {
                s.chunks.push(e.data);
            }
        };

        recorder.onstop = () => {
            s.recorderDone = true;

            if (!s.stopping) {
                s.stop("Recording stopped.");
            }

            finish();
        };

        recorder.onerror = () => {
            s.stop("Recording error.", true);
        };

        showResult(key);
        sync();

        recorder.start();
        recognition.start();

        try {
            const Context =
                window.AudioContext ||
                window.webkitAudioContext;

            const context = new Context();
            s.context = context;

            context.resume().catch(() => {
                if (!s.finished && !s.stopping) s.stop("Recording error.", true);
            });

            const analyser = context.createAnalyser();
            analyser.fftSize = 1024;

            context
                .createMediaStreamSource(stream)
                .connect(analyser);

            const samples = new Float32Array(
                analyser.fftSize
            );

            let frames = 0;

            s.timers.push(
                setInterval(() => {
                    if (s.stopping) return;

                    analyser.getFloatTimeDomainData(samples);

                    let sum = 0;

                    for (const n of samples) {
                        sum += n * n;
                    }

                    const sound =
                        Math.sqrt(sum / samples.length) > 0.015;

                    frames = sound ? frames + 1 : 0;

                    if (sound && s.heard) {
                        lastSound = Date.now();
                    }

                    if (frames >= 3) heard();
                }, 100)
            );
        } catch (e) {
            s.stop("Recording error.", true);
            return;
        }

        // Autostop：発話後の無音2秒
        s.timers.push(
            setInterval(() => {
                if (
                    !s.manual &&
                    s.heard &&
                    Date.now() - lastSound >= 2000
                ) {
                    s.stop();
                }
            }, 100)
        );

        // 発話開始前の無音5秒：新しい録音を保存しない
        s.timers.push(
            setTimeout(() => {
                if (!s.heard) {
                    s.stop(
                        "No speech detected within 5 seconds.",
                        true
                    );
                }
            }, 5000)
        );

        // Autostop・手動停止の共通上限
        s.timers.push(
            setTimeout(() => {
                s.stop("Auto-stopped after 20 seconds.");
            }, 20000)
        );
    } catch (e) {
        s.recognitionDone = true;
        s.stop("Could not start recording.", true);
    }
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
                '👔Formal',
                'Polite speech for work or unfamiliar people.'
            ],
            [
                'informal',
                '✏️Informal',
                'Plain forms used in writing'
            ],
            [
                'casual',
                '💬Casual',
                'Relaxed speech with family and friends.'
            ]
        ].forEach(([value, label, tip]) => {
            const b = button(label, () => {}, tip);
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
    initDrawerEvents();
    setupUnlearnedAccordion();

    rowsFor(0, currentD1Set);
    render();
    if (document.querySelector('.stt-guide-standalone .p82-guide-tip-wrap')) {
        window.DrillTooltips?.initGuideTooltips({ selector: '.stt-guide-standalone .p82-guide-tip-wrap' });
    }
}




/* Practice 8.3: Copy my sentences */
const COPY83_HEADERS = [
    'Practice 8.3 — Drill 1: Subject Questions — だれ／何 (Verb Predicate)',
    'Practice 8.3 — Drill 2: Subject Questions — だれ／何 (Adjective Predicate)',
    'Practice 8.3 — Drill 3: Subject Questions — どれ／どこ (Verb Predicate)',
    'Practice 8.3 — Drill 4: Subject Questions — どれ／どこ／いつ (Adjective Predicate)'
];
const COPY83_CLIPBOARD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="p83-copy-icon" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>';
function getCopy83Date() {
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
function entriesFor83(si) {
    const entries = [];
    rowsFor(si).forEach((rows, index) => {
        rows.forEach(r => {
            if (r.pending) return;
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim() || !DrillAnswer.stripSpeechFillers(raw.trim(), 'ja')) return;
            const status = entry.status || entry.judgment || (entry.correct ? 'accepted' : 'mismatch');
            const mark = (status === 'accepted' ? '✅' : status === 'incomplete' ? '👣' : status === 'mismatch' ? '🔥' : FeedbackStatus.clipboardMarker(entry)) + ' ';
            const role = r.kind ? r.kind + ': ' : '';
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, entry.refs || r.refs || [], entry.style ?? r.style, entry.question ?? r.question))
                : raw;
            entries.push((index + 1) + '. ' + role + mark + copyRaw);
        });
    });
    return entries;
}
function updateCopyButtons83() {
    document.querySelectorAll('.p83-copy-area').forEach(area => {
        const button = area.querySelector('.p83-copy-button');
        if (!button) return;
        const si = Number(area.dataset.drillIndex);
        button.disabled = Boolean(session || preparing) || entriesFor83(si).length === 0;
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    });
}
function mountCopyAreas83() {
    for (let si = 0; si < 4; si += 1) {
        const group = document.getElementById('drill' + (si + 1));
        if (!group) continue;
        const cards = group.querySelectorAll(':scope > .p81-card');
        const lastCard = [...cards].at(-1);
        if (!lastCard) continue;
        let area = group.querySelector(':scope > .p83-copy-area[data-drill-index="' + si + '"]');
        if (!area) {
            area = document.createElement('div');
            area.className = 'p83-copy-area';
            area.style.display = 'flex';
            area.style.flexDirection = 'column';
            area.style.alignItems = 'flex-end';
            area.style.textAlign = 'right';
            area.dataset.drillIndex = String(si);
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'example-button p83-copy-button';
            button.innerHTML = COPY83_CLIPBOARD_SVG + '<span>Copy my sentences</span>';
            const help = document.createElement('span');
            help.className = 'p83-copy-help';
            help.textContent = 'Copy your drill results to review or share.';
            let timer = null;
            button.addEventListener('click', async () => {
                if (session || preparing) return;
                const entries = entriesFor83(si);
                if (!entries.length) return;
                const labelSpan = button.querySelector('span');
                try {
                    await navigator.clipboard.writeText(COPY83_HEADERS[si] + ' — ' + getCopy83Date() + '\n' + entries.join('\n'));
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
        group.querySelectorAll(':scope > .p83-copy-area[data-drill-index="' + si + '"]').forEach(other => {
            if (other !== area) other.remove();
        });
        if (lastCard.nextElementSibling !== area) lastCard.after(area);
    }
    updateCopyButtons83();
}
const copy83BaseRender = render;
render = function(...args) {
    const result = copy83BaseRender.apply(this, args);
    mountCopyAreas83();
    return result;
};
const copy83BaseSync = sync;
sync = function(...args) {
    const result = copy83BaseSync.apply(this, args);
    updateCopyButtons83();
    return result;
};
const copy83BaseShowResult = showResult;
showResult = function(...args) {
    const result = copy83BaseShowResult.apply(this, args);
    updateCopyButtons83();
    return result;
};
window.practice83State = {
    saved, choices, rowsFor, keyFor, entriesFor83, matchesAnswer, classifyAnswer,
    findDiff, copyRawWithMissingMarkers, sync, render,
    showResult, P83_TRANSLATIONS, translationManager,
    busy: () => Boolean(session || preparing)
};


if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
DrillAudio.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;if(session){session.discard=true;session.stop('',true);}}});

window.addEventListener('resize',()=>{if(!session&&!preparing)measureCues();});
document.fonts.ready.then(measureCues);
})();