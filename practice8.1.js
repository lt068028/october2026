// Practice 8.1: page-local models and recording; shared lifecycle via DrillAudio.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let scriptMode='kanji',hintMode='hover',speechStyle='formal';
let englishCues=false;
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null,playButton=null;
const views=new Map(),saved=new Map(),choices=new Map(),comparisonOptionOrder=new Map();
const P81_TRANSLATIONS={
  "ex1-noun": {"en":"I like travel.","de":"Ich mag Reisen.","it":"Mi piace viaggiare.","fr":"J'aime les voyages.","es":"Me gusta viajar."},
  "ex1-action": {"en":"I like traveling.","de":"Ich reise gern.","it":"Mi piace fare viaggi.","fr":"J'aime voyager.","es":"Me gusta ir de viaje."},
  "ex2-q": {"en":"Do you like taking walks?","de":"Gehst du gern spazieren?","it":"Ti piace fare passeggiate?","fr":"Aimes-tu te promener ?","es":"¿Te gusta dar paseos?"},
  "ex2-a": {"en":"Yes, I do.","de":"Ja, sehr gern.","it":"Sì, mi piace.","fr":"Oui, j'aime ça.","es":"Sí, me gusta."},
  "ex2-no": {"en":"No, I don't.","de":"Nein, nicht gern.","it":"No, non mi piace.","fr":"Non, je n'aime pas ça.","es":"No, no me gusta."},
  "ex3-good": {"en":"My younger sister is good at taking photos.","de":"Meine jüngere Schwester kann gut fotografieren.","it":"Mia sorella minore è brava a fare foto.","fr":"Ma petite sœur sait bien prendre des photos.","es":"A mi hermana menor se le da bien hacer fotos."},
  "ex3-difficult": {"en":"My younger sister is not good at taking photos.","de":"Meine jüngere Schwester tut sich schwer damit, Fotos zu machen.","it":"Mia sorella minore fa fatica a fare foto.","fr":"Ma petite sœur a du mal à prendre des photos.","es":"A mi hermana menor le cuesta hacer fotos."},
  "ex4-0": {"en":"I don't like watching anime at all.","de":"Ich schaue überhaupt nicht gern Anime.","it":"Non mi piace affatto guardare anime.","fr":"Je n'aime pas du tout regarder des animés.","es":"No me gusta nada ver anime."},
  "ex4-1": {"en":"I don't really like watching anime.","de":"Ich schaue nicht so gern Anime.","it":"Non mi piace molto guardare anime.","fr":"Je n'aime pas trop regarder des animés.","es":"No me gusta mucho ver anime."},
  "ex4-2": {"en":"I kind of like watching anime.","de":"Ich schaue ein bisschen gern Anime.","it":"Mi piace un po' guardare anime.","fr":"J'aime un peu regarder des animés.","es":"Me gusta un poco ver anime."},
  "ex4-3": {"en":"I somewhat like watching anime.","de":"Ich schaue einigermaßen gern Anime.","it":"Mi piace abbastanza guardare anime.","fr":"J'aime assez regarder des animés.","es":"Me gusta bastante ver anime."},
  "ex4-4": {"en":"I like watching anime very much.","de":"Ich schaue sehr gern Anime.","it":"Mi piace molto guardare anime.","fr":"J'aime beaucoup regarder des animés.","es":"Me gusta mucho ver anime."},
  "ex4-5": {"en":"I really love watching anime.","de":"Ich schaue wahnsinnig gern Anime.","it":"Mi piace tantissimo guardare anime.","fr":"J'adore vraiment regarder des animés.","es":"Me encanta muchísimo ver anime."},
  "ex5-skill": {"en":"My older sister is good at playing the guitar.","de":"Meine ältere Schwester kann gut Gitarre spielen.","it":"Mia sorella maggiore è brava a suonare la chitarra.","fr":"Ma grande sœur sait bien jouer de la guitare.","es":"A mi hermana mayor se le da bien tocar la guitarra."},
  "ex5-perception": {"en":"My older sister excels at playing the guitar.","de":"Meine ältere Schwester ist besonders stark im Gitarrespielen.","it":"Mia sorella maggiore eccelle nel suonare la chitarra.","fr":"Ma grande sœur excelle à la guitare.","es":"A mi hermana mayor se le da de maravilla tocar la guitarra."},
  "compare-0-noun": {"en":"I like books.","de":"Ich mag Bücher.","it":"Mi piacciono i libri.","fr":"J'aime les livres.","es":"Me gustan los libros."},
  "compare-0-action": {"en":"I like reading books.","de":"Ich lese gern Bücher.","it":"Mi piace leggere libri.","fr":"J'aime lire des livres.","es":"Me gusta leer libros."},
  "compare-1-noun": {"en":"I like music.","de":"Ich mag Musik.","it":"Mi piace la musica.","fr":"J'aime la musique.","es":"Me gusta la música."},
  "compare-1-action": {"en":"I like listening to music.","de":"Ich höre gern Musik.","it":"Mi piace ascoltare la musica.","fr":"J'aime écouter de la musique.","es":"Me gusta escuchar música."},
  "compare-2-noun": {"en":"I like bicycles.","de":"Ich mag Fahrräder.","it":"Mi piacciono le biciclette.","fr":"J'aime les vélos.","es":"Me gustan las bicicletas."},
  "compare-2-action": {"en":"I like riding a bicycle.","de":"Ich fahre gern Fahrrad.","it":"Mi piace andare in bicicletta.","fr":"J'aime faire du vélo.","es":"Me gusta montar en bicicleta."},
  "self-0-question": {"en":"Do you like drinking coffee?","de":"Trinkst du gern Kaffee?","it":"Ti piace bere il caffè?","fr":"Aimes-tu boire du café ?","es":"¿Te gusta beber café?"},
  "self-0-response:yes": {"en":"Yes, I like it.","de":"Ja, ich mag es.","it":"Sì, mi piace.","fr":"Oui, j'aime ça.","es":"Sí, me gusta."},
  "self-0-response:no": {"en":"No, I don't like it.","de":"Nein, ich mag es nicht.","it":"No, non mi piace.","fr":"Non, je n'aime pas ça.","es":"No, no me gusta."},
  "self-1-question": {"en":"Do you dislike doing laundry?","de":"Wäschst du ungern Wäsche?","it":"Ti dispiace fare il bucato?","fr":"Détestes-tu faire la lessive ?","es":"¿No te gusta hacer la colada?"},
  "self-1-response:yes": {"en":"Yes, I dislike it.","de":"Ja, ich mag es nicht.","it":"Sì, non mi piace.","fr":"Oui, je déteste ça.","es":"Sí, no me gusta."},
  "self-1-response:no": {"en":"No, I don't dislike it.","de":"Nein, ich habe nichts dagegen.","it":"No, non mi dispiace.","fr":"Non, je ne déteste pas ça.","es":"No, no me disgusta."},
  "self-2-question": {"en":"Do you like eating breakfast?","de":"Isst du gern Frühstück?","it":"Ti piace fare colazione?","fr":"Aimes-tu prendre le petit-déjeuner ?","es":"¿Te gusta desayunar?"},
  "self-2-response:yes": {"en":"Yes, I like it.","de":"Ja, ich mag es.","it":"Sì, mi piace.","fr":"Oui, j'aime ça.","es":"Sí, me gusta."},
  "self-2-response:no": {"en":"No, I don't like it.","de":"Nein, ich mag es nicht.","it":"No, non mi piace.","fr":"Non, je n'aime pas ça.","es":"No, no me gusta."},
  "self-3-question": {"en":"Do you dislike buying clothes?","de":"Kaufst du ungern Kleidung?","it":"Ti dispiace comprare vestiti?","fr":"Détestes-tu acheter des vêtements ?","es":"¿No te gusta comprar ropa?"},
  "self-3-response:yes": {"en":"Yes, I dislike it.","de":"Ja, ich mag es nicht.","it":"Sì, non mi piace.","fr":"Oui, je déteste ça.","es":"Sí, no me gusta."},
  "self-3-response:no": {"en":"No, I don't dislike it.","de":"Nein, ich habe nichts dagegen.","it":"No, non mi dispiace.","fr":"Non, je ne déteste pas ça.","es":"No, no me disgusta."},
  "people-0:good": {"en":"My classmate is good at taking notes.","de":"Mein Mitschüler kann gut Mitschriften machen.","it":"Il mio compagno di classe è bravo a prendere appunti.","fr":"Mon camarade de classe sait bien prendre des notes.","es":"A mi compañero de clase se le da bien tomar apuntes."},
  "people-0:difficult": {"en":"My classmate is not good at taking notes.","de":"Mein Mitschüler tut sich schwer beim Mitschreiben.","it":"Il mio compagno di classe fa fatica a prendere appunti.","fr":"Mon camarade de classe a du mal à prendre des notes.","es":"A mi compañero de clase le cuesta tomar apuntes."},
  "people-1:good": {"en":"My grandmother is good at swimming in the sea.","de":"Meine Großmutter kann gut im Meer schwimmen.","it":"Mia nonna è brava a nuotare in mare.","fr":"Ma grand-mère sait bien nager dans la mer.","es":"A mi abuela se le da bien nadar en el mar."},
  "people-1:difficult": {"en":"My grandmother is not good at swimming in the sea.","de":"Meine Großmutter tut sich schwer damit, im Meer zu schwimmen.","it":"Mia nonna fa fatica a nuotare in mare.","fr":"Ma grand-mère a du mal à nager dans la mer.","es":"A mi abuela le cuesta nadar en el mar."},
  "people-2:good": {"en":"Children are good at memorizing katakana.","de":"Kinder können sich Katakana gut merken.","it":"I bambini sono bravi a memorizzare il katakana.","fr":"Les enfants savent bien mémoriser les katakanas.","es":"A los niños se les da bien memorizar el katakana."},
  "people-2:difficult": {"en":"Children are not good at memorizing katakana.","de":"Kinder tun sich schwer damit, Katakana zu lernen.","it":"I bambini fanno fatica a memorizzare il katakana.","fr":"Les enfants ont du mal à mémoriser les katakanas.","es":"A los niños les cuesta memorizar el katakana."},
  "people-3:good": {"en":"My siblings are good at riding a motorbike.","de":"Meine Geschwister können gut Motorrad fahren.","it":"I miei fratelli sono bravi a guidare la moto.","fr":"Mes frères et sœurs savent bien conduire une moto.","es":"A mis hermanos se les da bien conducir una moto."},
  "people-3:difficult": {"en":"My siblings are not good at riding a motorbike.","de":"Meine Geschwister tun sich schwer beim Motorradfahren.","it":"I miei fratelli fanno fatica a guidare la moto.","fr":"Mes frères et sœurs ont du mal à conduire une moto.","es":"A mis hermanos les cuesta conducir una moto."},
  "degree-0:washDish": {"en":"I like washing dishes.","de":"Ich spüle gern Geschirr.","it":"Mi piace lavare i piatti.","fr":"J'aime faire la vaisselle.","es":"Me gusta lavar los platos."},
  "degree-1:washDish": {"en":"I don't dislike washing dishes at all.","de":"Ich spüle überhaupt nicht ungern Geschirr.","it":"Non mi dispiace affatto lavare i piatti.","fr":"Je ne déteste pas du tout faire la vaisselle.","es":"No me disgusta nada lavar los platos."},
  "degree-2:washDish": {"en":"I don't really dislike washing dishes.","de":"Ich spüle nicht besonders ungern Geschirr.","it":"Non mi dispiace molto lavare i piatti.","fr":"Je ne déteste pas vraiment faire la vaisselle.","es":"No me disgusta mucho lavar los platos."},
  "degree-3:washDish": {"en":"I dislike washing dishes a little.","de":"Ich spüle ein bisschen ungern Geschirr.","it":"Non mi piace molto lavare i piatti.","fr":"Je n'aime pas trop faire la vaisselle.","es":"Me disgusta un poco lavar los platos."},
  "degree-4:washDish": {"en":"I somewhat dislike washing dishes.","de":"Ich spüle ziemlich ungern Geschirr.","it":"Mi dispiace abbastanza lavare i piatti.","fr":"Je n'aime vraiment pas beaucoup faire la vaisselle.","es":"Me disgusta bastante lavar los platos."},
  "degree-5:washDish": {"en":"I really dislike washing dishes.","de":"Ich spüle wahnsinnig ungern Geschirr.","it":"Odio proprio lavare i piatti.","fr":"Je déteste vraiment faire la vaisselle.","es":"Me disgusta muchísimo lavar los platos."},
  "degree-0:discardThing": {"en":"I like throwing things away.","de":"Ich werfe gern Dinge weg.","it":"Mi piace buttare via le cose.","fr":"J'aime jeter des choses.","es":"Me gusta tirar cosas."},
  "degree-1:discardThing": {"en":"I don't dislike throwing things away at all.","de":"Ich werfe überhaupt nicht ungern Dinge weg.","it":"Non mi dispiace affatto buttare via le cose.","fr":"Je ne déteste pas du tout jeter des choses.","es":"No me disgusta nada tirar cosas."},
  "degree-2:discardThing": {"en":"I don't really dislike throwing things away.","de":"Ich werfe nicht besonders ungern Dinge weg.","it":"Non mi dispiace molto buttare via le cose.","fr":"Je ne déteste pas vraiment jeter des choses.","es":"No me disgusta mucho tirar cosas."},
  "degree-3:discardThing": {"en":"I dislike throwing things away a little.","de":"Ich werfe ein bisschen ungern Dinge weg.","it":"Non mi piace molto buttare via le cose.","fr":"Je n'aime pas trop jeter des choses.","es":"Me disgusta un poco tirar cosas."},
  "degree-4:discardThing": {"en":"I somewhat dislike throwing things away.","de":"Ich werfe ziemlich ungern Dinge weg.","it":"Mi dispiace abbastanza buttare via le cose.","fr":"Je n'aime vraiment pas beaucoup jeter des choses.","es":"Me disgusta bastante tirar cosas."},
  "degree-5:discardThing": {"en":"I really dislike throwing things away.","de":"Ich werfe wahnsinnig ungern Dinge weg.","it":"Odio proprio buttare via le cose.","fr":"Je déteste vraiment jeter des choses.","es":"Me disgusta muchísimo tirar cosas."},
  "degree-0:useSmartphone": {"en":"I like using my smartphone.","de":"Ich benutze gern mein Smartphone.","it":"Mi piace usare lo smartphone.","fr":"J'aime utiliser mon smartphone.","es":"Me gusta usar el smartphone."},
  "degree-1:useSmartphone": {"en":"I don't dislike using my smartphone at all.","de":"Ich benutze mein Smartphone überhaupt nicht ungern.","it":"Non mi dispiace affatto usare lo smartphone.","fr":"Je ne déteste pas du tout utiliser mon smartphone.","es":"No me disgusta nada usar el smartphone."},
  "degree-2:useSmartphone": {"en":"I don't really dislike using my smartphone.","de":"Ich benutze mein Smartphone nicht besonders ungern.","it":"Non mi dispiace molto usare lo smartphone.","fr":"Je ne déteste pas vraiment utiliser mon smartphone.","es":"No me disgusta mucho usar el smartphone."},
  "degree-3:useSmartphone": {"en":"I dislike using my smartphone a little.","de":"Ich benutze mein Smartphone ein bisschen ungern.","it":"Non mi piace molto usare lo smartphone.","fr":"Je n'aime pas trop utiliser mon smartphone.","es":"Me disgusta un poco usar el smartphone."},
  "degree-4:useSmartphone": {"en":"I somewhat dislike using my smartphone.","de":"Ich benutze mein Smartphone ziemlich ungern.","it":"Mi dispiace abbastanza usare lo smartphone.","fr":"Je n'aime vraiment pas beaucoup utiliser mon smartphone.","es":"Me disgusta bastante usar el smartphone."},
  "degree-5:useSmartphone": {"en":"I really dislike using my smartphone.","de":"Ich benutze mein Smartphone wahnsinnig ungern.","it":"Odio proprio usare lo smartphone.","fr":"Je déteste vraiment utiliser mon smartphone.","es":"Me disgusta muchísimo usar el smartphone."},
  "degree-0:cutHair": {"en":"I like cutting hair.","de":"Ich schneide gern Haare.","it":"Mi piace tagliare i capelli.","fr":"J'aime couper les cheveux.","es":"Me gusta cortar el pelo."},
  "degree-1:cutHair": {"en":"I don't dislike cutting hair at all.","de":"Ich schneide überhaupt nicht ungern Haare.","it":"Non mi dispiace affatto tagliare i capelli.","fr":"Je ne déteste pas du tout couper les cheveux.","es":"No me disgusta nada cortar el pelo."},
  "degree-2:cutHair": {"en":"I don't really dislike cutting hair.","de":"Ich schneide nicht besonders ungern Haare.","it":"Non mi dispiace molto tagliare i capelli.","fr":"Je ne déteste pas vraiment couper les cheveux.","es":"No me disgusta mucho cortar el pelo."},
  "degree-3:cutHair": {"en":"I dislike cutting hair a little.","de":"Ich schneide ein bisschen ungern Haare.","it":"Non mi piace molto tagliare i capelli.","fr":"Je n'aime pas trop couper les cheveux.","es":"Me disgusta un poco cortar el pelo."},
  "degree-4:cutHair": {"en":"I somewhat dislike cutting hair.","de":"Ich schneide ziemlich ungern Haare.","it":"Mi dispiace abbastanza tagliare i capelli.","fr":"Je n'aime vraiment pas beaucoup couper les cheveux.","es":"Me disgusta bastante cortar el pelo."},
  "degree-5:cutHair": {"en":"I really dislike cutting hair.","de":"Ich schneide wahnsinnig ungern Haare.","it":"Odio proprio tagliare i capelli.","fr":"Je déteste vraiment couper les cheveux.","es":"Me disgusta muchísimo cortar el pelo."},
  "degree-0:carryBag": {"en":"I like carrying a bag.","de":"Ich trage gern eine Tasche.","it":"Mi piace portare la borsa.","fr":"J'aime porter un sac.","es":"Me gusta llevar bolso."},
  "degree-1:carryBag": {"en":"I don't dislike carrying a bag at all.","de":"Ich trage überhaupt nicht ungern eine Tasche.","it":"Non mi dispiace affatto portare la borsa.","fr":"Je ne déteste pas du tout porter un sac.","es":"No me disgusta nada llevar bolso."},
  "degree-2:carryBag": {"en":"I don't really dislike carrying a bag.","de":"Ich trage nicht besonders ungern eine Tasche.","it":"Non mi dispiace molto portare la borsa.","fr":"Je ne déteste pas vraiment porter un sac.","es":"No me disgusta mucho llevar bolso."},
  "degree-3:carryBag": {"en":"I dislike carrying a bag a little.","de":"Ich trage ein bisschen ungern eine Tasche.","it":"Non mi piace molto portare la borsa.","fr":"Je n'aime pas trop porter un sac.","es":"Me disgusta un poco llevar bolso."},
  "degree-4:carryBag": {"en":"I somewhat dislike carrying a bag.","de":"Ich trage ziemlich ungern eine Tasche.","it":"Mi dispiace abbastanza portare la borsa.","fr":"Je n'aime vraiment pas beaucoup porter un sac.","es":"Me disgusta bastante llevar bolso."},
  "degree-5:carryBag": {"en":"I really dislike carrying a bag.","de":"Ich trage wahnsinnig ungern eine Tasche.","it":"Odio proprio portare la borsa.","fr":"Je déteste vraiment porter un sac.","es":"Me disgusta muchísimo llevar bolso."},
  "degree-0:beginStudy": {"en":"I like starting to study.","de":"Ich fange gern an zu lernen.","it":"Mi piace iniziare a studiare.","fr":"J'aime commencer à étudier.","es":"Me gusta empezar a estudiar."},
  "degree-1:beginStudy": {"en":"I don't dislike starting to study at all.","de":"Ich fange überhaupt nicht ungern an zu lernen.","it":"Non mi dispiace affatto iniziare a studiare.","fr":"Je ne déteste pas du tout commencer à étudier.","es":"No me disgusta nada empezar a estudiar."},
  "degree-2:beginStudy": {"en":"I don't really dislike starting to study.","de":"Ich fange nicht besonders ungern an zu lernen.","it":"Non mi dispiace molto iniziare a studiare.","fr":"Je ne déteste pas vraiment commencer à étudier.","es":"No me disgusta mucho empezar a estudiar."},
  "degree-3:beginStudy": {"en":"I dislike starting to study a little.","de":"Ich fange ein bisschen ungern an zu lernen.","it":"Non mi piace molto iniziare a studiare.","fr":"Je n'aime pas trop commencer à étudier.","es":"Me disgusta un poco empezar a estudiar."},
  "degree-4:beginStudy": {"en":"I somewhat dislike starting to study.","de":"Ich fange ziemlich ungern an zu lernen.","it":"Mi dispiace abbastanza iniziare a studiare.","fr":"Je n'aime vraiment pas beaucoup commencer à étudier.","es":"Me disgusta bastante empezar a estudiar."},
  "degree-5:beginStudy": {"en":"I really dislike starting to study.","de":"Ich fange wahnsinnig ungern an zu lernen.","it":"Odio proprio iniziare a studiare.","fr":"Je déteste vraiment commencer à étudier.","es":"Me disgusta muchísimo empezar a estudiar."},
  "comparison-1-bad": {"en":"I am bad at speaking English.","de":"Ich spreche schlecht Englisch.","it":"Parlo male inglese.","fr":"Je parle mal anglais.","es":"Hablo mal inglés."},
  "comparison-1-difficult": {"en":"I struggle with speaking English.","de":"Ich tue mich schwer damit, Englisch zu sprechen.","it":"Faccio fatica a parlare inglese.","fr":"J'ai du mal à parler anglais.","es":"Me cuesta hablar inglés."},
  "comparison-2-difficult": {"en":"I struggle with waking up early.","de":"Ich tue mich schwer damit, früh aufzustehen.","it":"Faccio fatica a svegliarmi presto.","fr":"J'ai du mal à me lever tôt.","es":"Me cuesta despertarme temprano."},
  "comparison-2-bad": {"en":"I am bad at waking up early.","de":"Ich bin schlecht darin, früh aufzustehen.","it":"Non ho proprio capacità di svegliarmi presto.","fr":"Je suis mauvais pour me lever tôt.","es":"Se me da mal despertarme temprano."},
  "comparison-3-strong": {"en":"I excel at cleaning.","de":"Meine Stärke ist das Putzen.","it":"Eccello nel fare le pulizie.","fr":"J'excelle dans le ménage.","es":"Se me da de maravilla limpiar."},
  "comparison-3-good": {"en":"I am good at cleaning.","de":"Ich kann gut putzen.","it":"Me la cavo bene a fare le pulizie.","fr":"Je sais bien faire le ménage.","es":"Se me da bien limpiar."},
  "comparison-0-good": {"en":"My father is good at cooking.","de":"Mein Vater kann gut kochen.","it":"Mio padre è bravo a cucinare.","fr":"Mon père sait bien cuisiner.","es":"A mi padre se le da bien cocinar."},
  "comparison-0-strong": {"en":"My father excels at cooking.","de":"Mein Vater ist besonders stark im Kochen.","it":"Mio padre eccelle in cucina.","fr":"Mon père excelle en cuisine.","es":"A mi padre se le da de maravilla cocinar."},
  "comparison-4-good": {"en":"My exchange student friend is good at writing kanji.","de":"Mein Freund aus dem Austausch kann gut Kanji schreiben.","it":"Il mio amico studente straniero è bravo a scrivere i kanji.","fr":"Mon ami étudiant étranger sait bien écrire les kanjis.","es":"A mi amigo estudiante de intercambio se le da bien escribir kanji."},
  "comparison-4-strong": {"en":"My exchange student friend excels at writing kanji.","de":"Mein Freund aus dem Austausch hat eine Stärke im Kanjischreiben.","it":"Il mio amico studente straniero eccelle nello scrivere i kanji.","fr":"Mon ami étudiant étranger excelle dans l'écriture des kanjis.","es":"A mi amigo estudiante de intercambio se le da de maravilla escribir kanji."},
  "comparison-5-difficult": {"en":"My older brother struggles with singing at karaoke.","de":"Mein älterer Bruder tut sich schwer damit, beim Karaoke zu singen.","it":"Mio fratello maggiore fa fatica a cantare al karaoke.","fr":"Mon grand frère a du mal à chanter au karaoké.","es":"A mi hermano mayor le cuesta cantar en el karaoke."},
  "comparison-5-bad": {"en":"My older brother is bad at singing at karaoke.","de":"Mein älterer Bruder singt schlecht beim Karaoke.","it":"Mio fratello maggiore canta male al karaoke.","fr":"Mon grand frère chante mal au karaoké.","es":"Mi hermano mayor canta mal en el karaoke."},
  "comparison-6-good": {"en":"The Japanese teacher is good at speaking Japanese.","de":"Der Japanischlehrer kann gut Japanisch sprechen.","it":"L'insegnante di giapponese è bravo a parlare giapponese.","fr":"Le professeur de japonais sait bien parler japonais.","es":"El profesor de japonés habla bien japonés."},
  "comparison-6-strong": {"en":"The Japanese teacher excels at speaking Japanese.","de":"Der Japanischlehrer ist besonders stark im Japanischsprechen.","it":"L'insegnante di giapponese eccelle nel parlare giapponese.","fr":"Le professeur de japonais excelle à l'oral en japonais.","es":"Al profesor de japonés se le da de maravilla hablar japonés."}
};
function translationKeyFor(r) {
    if (!r) return '';
    if (r.id.startsWith('ex')) return r.id;
    if (r.qa === 'response') return r.pending || !r.answer ? '' : `${r.id}:${r.answer}`;
    if (r.selectKind === 'ability') return r.pending || !r.adjective ? '' : `${r.id}:${r.adjective}`;
    if (r.selectKind === 'activity') {
        const act = choices.get(r.id) || r.activity || '';
        return act ? `${r.id}:${act}` : '';
    }
    return r.id;
}
function createTranslationControl(key,getText,visible){
    const control=translationManager.createControl(key,getText,visible);
    for(const element of [control,control.trigger,...control.querySelectorAll('.translation-language-option')]){
        element.dataset.keepPlayback='true';
    }
    return control;
}
function translationText(tKey, lang) {
    const entry = tKey ? P81_TRANSLATIONS[tKey] : null;
    return entry ? (entry[lang] || entry.en || '') : '';
}
const translationManager = window.DrillTranslation?.createManager({
    preset: 'japanese',
    idPrefix: 'p81-translation-tip',
    canToggleMenu: () => !(session || preparing)
}) || null;
const words={};
function W(id,kanji,hira,romaji,meaning,english) {
    words[id]={kanji,hira,romaji,meaning,english:english||meaning.replace(/^to\s+/,'').split(';')[0].trim()};
    STTDisplay.register(kanji,hira,meaning);
}
W("you","あなた","あなた","anata","you");
W("i","私","わたし","watashi","I");
W("book","本","ほん","hon","book");
W("travel","旅行","りょこう","ryokō","travel");
W("walk","散歩","さんぽ","sanpo","taking a walk");
W("anime","アニメ","あにめ","anime","anime");
W("television","テレビ","てれび","terebi","television");
W("watch","見る","みる","miru","to watch");
W("cycling","自転車","じてんしゃ","jitensha","bicycle");
W("ride","乗る","のる","noru","to ride");
W("coffee","コーヒー","コーヒー","kōhī","coffee");
W("drink","飲む","のむ","nomu","to drink");
W("clothes","服","ふく","fuku","clothes");
W("buy","買う","かう","kau","to buy");
W("guitar","ギター","ギター","gitā","guitar");
W("play","弾く","ひく","hiku","to play an instrument");
W("teach","教える","おしえる","oshieru","to teach");
W("rest","休む","やすむ","yasumu","to rest");
W("letter","手紙","てがみ","tegami","letter");
W("grammar","文法","ぶんぽう","bunpō","grammar");
W("question","質問","しつもん","shitsumon","question");
W("answer","答える","こたえる","kotaeru","to answer");
W("motorcycle","バイク","バイク","baiku","motorcycle");
W("father","父","ちち","chichi","my father");
W("olderSister","姉","あね","ane","my older sister");
W("youngerBrother","弟","おとうと","otōto","younger brother");
W("youngerSister","妹","いもうと","imōto","younger sister");
W("grandmother","祖母","そぼ","sobo","my grandmother");
W("olderBrother","兄","あに","ani","my older brother");
W("computer","パソコン","ぱそこん","pasokon","computer");
W("use","使う","つかう","tsukau","to use");
W("dish","お皿","おさら","osara","plate; dish");
W("thing","もの","もの","mono","thing");
W("smartphone","スマホ","スマホ","sumaho","smartphone");
W("hair","髪","かみ","kami","hair");
W("bag","カバン","かばん","kaban","bag");
W("luggage","荷物","にもつ","nimotsu","luggage");
W("carry","持つ","もつ","motsu","to hold; to carry");
W("homework","宿題","しゅくだい","shukudai","homework");
W("music","音楽","おんがく","ongaku","music");
W("photo","写真","しゃしん","shashin","photograph");
W("read","読む","よむ","yomu","to read");
W("listen","聞く","きく","kiku","to listen");
W("take","撮る","とる","toru","to take photographs");
W("notebook","ノート","ノート","nōto","notebook; notes");
W("takeNotes","取る","とる","toru","to take");
W("room","部屋","へや","heya","room");
W("clean","掃除する","そうじする","sōji suru","to clean");
W("cleaning","掃除","そうじ","sōji","cleaning");
W("laundry","洗濯","せんたく","sentaku","laundry");
W("do","する","する","suru","to do");
// Cue-only compounds: keep the model/STT vocabulary and object/verb data unchanged.
const compoundCueMeanings={travel:'to travel',walk:'to take a walk',laundry:'to do laundry',cleaning:'to clean',cook:'to cook'};
W("friend","友達","ともだち","tomodachi","friend");
W("classmate","クラスメート","クラスメート","kurasumēto","classmate");
W("senior","先輩","せんぱい","senpai","senior student or colleague");
W("mountain","山","やま","yama","mountain");
W("climb","登る","のぼる","noboru","to climb");
W("teacher","先生","せんせい","sensei","teacher");
W("student","留学生","りゅうがくせい","ryūgakusei","international student");
W("child","子ども","こども","kodomo","child");
W("person","この人","このひと","kono hito","this person");
W("siblings","兄弟","きょうだい","kyōdai","sibling");
W("write","書く","かく","kaku","to write");
W("kanji","漢字","かんじ","kanji","kanji");
W("katakana","カタカナ","カタカナ","katakana","katakana");
W("cook","料理","りょうり","ryōri","cooking");
W("sing","歌う","うたう","utau","to sing");
W("song","歌","うた","uta","song");
W("karaoke","カラオケ","カラオケ","karaoke","karaoke");
W("shower","シャワー","シャワー","shawā","shower");
W("bathe","浴びる","あびる","abiru","to take a shower");
W("sea","海","うみ","umi","sea");
W("swim","泳ぐ","およぐ","oyogu","to swim");
W("car","車","くるま","kuruma","car");
W("drive","運転する","うんてんする","unten suru","to drive");
W("remember","覚える","おぼえる","oboeru","to memorize");
W('speak','話す','はなす','hanasu','to speak');
W("english","英語","えいご","eigo","English");
W("make","作る","つくる","tsukuru","to make");
W("wash","洗う","あらう","arau","to wash");
W("cut","切る","きる","kiru","to cut");
W("tomato","トマト","トマト","tomato","tomato");
W("breakfast","朝ご飯","あさごはん","asagohan","breakfast");
W("eat","食べる","たべる","taberu","to eat");
W("oldmag","古い雑誌","ふるいざっし","furui zasshi","old magazine");
W("discard","捨てる","すてる","suteru","to throw away");
W("study","勉強","べんきょう","benkyō","studying");
W("begin","始める","はじめる","hajimeru","to begin");
W("like","好き","すき","suki","like");
W("dislike","きらい","きらい","kirai","dislike");
W("good","上手","じょうず","jōzu","skillful");
W("bad","下手","へた","heta","Bad at");
W("strong","得意","とくい","tokui","Comfortable and confident");
W("difficult","苦手","にがて","nigate","not comfortable");
W("totemo","とても","とても","totemo","very");
W("sugoku","すごく","すごく","sugoku","very; really");
W("maamaa","まぁまぁ","まぁまぁ","māmā","So-so");
W("chotto","ちょっと","ちょっと","chotto","a little");
W("amari","あまり","あまり","amari","not very");
W("zenzen","ぜんぜん","ぜんぜん","zenzen","not at all");
W('japaneseTeacher','日本語の先生','にほんごのせんせい','nihongo no sensei','Japanese teacher');
W('japanese','日本語','にほんご','nihongo','Japanese');
const adjectives=['good','bad','strong','difficult'];
const adverbs=['zenzen','amari','chotto','maamaa','totemo','sugoku'];
W('studentFriend','留学生の友達','りゅうがくせいのともだち','ryūgakusei no tomodachi','an international-student friend');
W('mother','母','はは','haha','my mother');
W('flower','花','はな','hana','flower');
W('grow','育てる','そだてる','sodateru','to grow');
W('early','早く','はやく','hayaku','early');
W('wake','起きる','おきる','okiru','to get up');
const dictionary=[...Object.values(words).map(w=>[w.kanji,w.hira]),['まあまあ','まぁまぁ'],['子供','こども'],['嫌い','きらい'],['友だち','ともだち'],['私','わたし'],['料理する','りょうりする'],['掃除する','そうじする'],['洗濯する','せんたくする'],['全然','ぜんぜん'],['凄く','すごく'],['余り','あまり'],['音楽を聴く','おんがくをきく'],['聴く','きく'],['鞄','かばん'],['物を','ものを'],['物','もの'],['朝ごはん','あさごはん'],['朝御飯','あさごはん'],['クラスメイト','くらすめーと'],['片仮名','かたかな'],['速く','はやく']].sort((a,b)=>b[0].length-a[0].length);
dictionary.forEach(([k,h])=>STTDisplay.register(k,h));
function hira(text) {
    let value=String(text).normalize('NFKC');
    for(const [from,to] of dictionary)value=value.split(from).join(to);
    return value.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
}
const finalParticle = /(?:よね|よ|ね)$/u;
const ignoredAnswerCharacters = /(?!\?)[\p{P}\p{Z}\s]/gu;
function normalizedSpelling(text) {
    return hira(text).replace(/(?:ではありません|じゃありません|ではないです)/g,'じゃないです');
}
function normalize(text, style=speechStyle, question=false) {
    const value=normalizedSpelling(DrillAnswer.stripSpeechFillers(String(text).normalize('NFKC').trimStart(),'ja'))
        .replace(ignoredAnswerCharacters,'');
    if (!value.replace(/\?/g,'')) return '';
    return style==='informal'||question||/[?？]\s*$/u.test(text)?value:value.replace(finalParticle,'');
}
const negativeResponses={formal:['いいえ','いいや'],informal:['いいえ','いや'],casual:['ううん','いや']};
const action=(object,verb,particle=verb==='do'?'':'を')=>({object,verb,particle});
const compareActions=[action('book','read'),action('music','listen'),action('cycling','ride','に')];
const selfActions=[action('coffee','drink'),action('laundry','do'),action('breakfast','eat'),action('clothes','buy')];
const people=[
    {subject:'classmate',...action('notebook','takeNotes'),adjective:'good'},
    {subject:'grandmother',...action('sea','swim','で'),adjective:'good'},
    {subject:'child',...action('katakana','remember'),adjective:'difficult'},
    {subject:'siblings',...action('motorcycle','drive'),adjective:'difficult'}
];
const degreeActions=[
    {actionId:'washDish',...action('dish','wash')},
    {actionId:'discardThing',...action('thing','discard')},
    {actionId:'useSmartphone',...action('smartphone','use')},
    {actionId:'cutHair',...action('hair','cut')},
    {actionId:'carryBag',...action('bag','carry')},
    {actionId:'beginStudy',...action('study','begin')}
];
const activityMeanings={
    washDish:'wash dishes',
    discardThing:'throw things away',
    useSmartphone:'use a smartphone',
    cutHair:'cut hair',
    carryBag:'carry a bag',
    beginStudy:'start studying'
};
const degreeLevels=[
    {adjective:'like',degree:'like',tone:'positive'},
    {adjective:'dislike',adverb:'zenzen',degree:'zenzen',tone:'negative'},
    {adjective:'dislike',adverb:'amari',degree:'amari',tone:'negative'},
    {adjective:'dislike',adverb:'chotto',degree:'chotto',tone:'positive'},
    {adjective:'dislike',adverb:'maamaa',degree:'maamaa',tone:'positive'},
    {adjective:'dislike',adverb:'sugoku',degree:'sugoku',tone:'positive'}
];
const exampleDegreeLevels=['zenzen','amari','chotto','maamaa','totemo','sugoku'].map(adverb=>({adjective:'like',adverb,degree:adverb,tone:['zenzen','amari'].includes(adverb)?'negative':'positive'}));
// Meaning first, then context-dependent interpersonal impressions.
const comparisons=[
 {subject:'father',...action('cook','do'),compoundCue:true,options:['good','strong'],labels:['Skillful','Inferred'],impressions:{
  good:'The speaker judges that the subject has high skill.',
  strong:'The speaker infers that the subject sees the activity as their own strength.'
 }},
 {subject:'i',...action('english','speak'),options:['bad','difficult'],labels:['Poor','Uncomfortable'],impressions:{
  bad:'The speaker judges that the subject’s skill is low.',
  difficult:'The speaker feels uncomfortable or not fond of the activity, regardless of actual skill.'
 }},
 {subject:'i',...action('early','wake',''),options:['difficult','bad'],labels:['Natural','Unnatural'],impressions:{
  difficult:'Sounds natural because 苦手 expresses that waking up early is hard for the speaker.',
  bad:'Sounds unnatural because 下手 evaluates skill, rather than difficulty with a daily habit.'
 }},
 {subject:'i',...action('cleaning','do'),compoundCue:true,options:['strong','good'],labels:['Natural','Boastful'],impressions:{
  strong:'Describing the activity as something the speaker feels confident in sounds natural.',
  good:'Praising the speaker’s own skill directly can sound boastful.'
 }},
 {subject:'studentFriend',...action('kanji','write'),options:['good','strong'],labels:['Praise','Inferred'],impressions:{
  good:'The speaker directly praises a skill they have observed.',
  strong:'The speaker infers that the subject feels confident in the activity.'
 }},
 {subject:'olderBrother',...action('karaoke','sing','で'),options:['difficult','bad'],labels:['Tactful','Blunt'],impressions:{
  difficult:'Describing the activity as difficult for the subject sounds gentler.',
  bad:'Directly judging the subject’s lack of skill can sound blunt or hurtful.'
 }},
 {subject:'japaneseTeacher',...action('japanese','speak'),joinedActionCue:true,options:['good','strong'],labels:['Presumptuous','Overstepping'],impressions:{
  good:'Calling your own teacher 上手 can sound presumptuous because it places the student in the position of evaluating the teacher’s skill.',
  strong:'Inferring a teacher’s personal strengths can overstep the boundaries of the student–teacher relationship.'
 }}
];
comparisons.forEach(spec=>{
 spec.impressionWords=Object.fromEntries(spec.options.map((id,i)=>[id,spec.labels[i]]));
});
const comparisonOrder=[1,2,3,0,4,5,6];
const sections=[
    {title:'Drill 1: Nounが、すき↔️Verbのが、すき',instruction:'💡Say what you like and what you like doing.'},
    {title:'Drill 2: Verbのが、すき↔️きらい？',instruction:'💡Ask and answer about likes and dislikes.'},
    {title:'Drill 3: Verbのが、じょうず↔️にがて',instruction:'💡Describe what other people are good at or struggle with.'},
    {title:'Drill 4: Degrees of Intensity',instruction:'💡Express different degrees of intensity using different actions.'},
    {title:'Drill 5: Compare じょうず・とくい・へた・にがて',instruction:'💡Choose the adjective that matches each label. Consider its meaning and how it sounds.'}
];
function selected(id,initial){return choices.get(id)||initial;}
function sentenceFor(spec,style=speechStyle,kanji=true,adjective=spec.adjective) {
    const get=id=>words[id][kanji?'kanji':'hira'];
    let prefix=spec.subject?get(spec.subject)+'は、':'';
    prefix+=(spec.object?get(spec.object):'')+(spec.noun?'が、':(spec.object?spec.particle:'')+get(spec.verb)+'のが、');
    const negative=['amari','zenzen'].includes(spec.adverb)||spec.answer==='no';
    const ending=style==='formal'?(negative?'じゃないです。':'です。'):(negative?(style==='casual'?'じゃないよ。':'じゃない。'):style==='casual'?'だよ。':'だ。');
    if(spec.qa==='question')return prefix+get(adjective)+(style==='formal'?'ですか。':'？');
    const body=(spec.short?'':prefix)+(spec.adverb?get(spec.adverb):'')+get(adjective)+ending;
    if(spec.qa==='response')return (spec.answer==='no'?(style==='casual'?'ううん、':style==='informal'?'':'いいえ、'):(style==='casual'?'うん、':'はい、'))+body;
    return body;
}
function makeRow(id,spec,extra={}) {
    const r={...spec,...extra,id};
    r.style=speechStyle;
    r.question=r.qa==='question';
    r.text=sentenceFor(r,speechStyle,true);r.hira=sentenceFor(r,speechStyle,false);
    r.refs=[];
    const possible=[r.adjective];
    const subjectVariants=(!r.subject||r.subject==='i')?[null,r.qa==='question'?'you':'i']:[r.subject];
    for(const a of possible)for(const subj of subjectVariants) {
        const variant={...r,subject:subj};
        for(const kanji of [true,false]) {
            const full=sentenceFor(variant,speechStyle,kanji,a);
            r.refs.push(full);
            // する nouns permit both forms (without を as model, with を as accepted); keep のが mandatory in action rows.
            if(r.verb==='do'){
                const obj=kanji?words[r.object].kanji:words[r.object].hira;
                r.refs.push(full.includes(obj+'をする')?full.replace(obj+'をする',obj+'する'):full.replace(obj+'する',obj+'をする'));
            }
        }
    }
    if(r.qa==='response') {
        for(const kanji of [true,false])for(const subject of [null,'i']) {
            const full=sentenceFor({...r,short:false,subject},speechStyle,kanji);
            r.refs.push(full,full.replace(/^(?:はい|いいえ|うん|ううん)、/,''));
            if(r.verb==='do'){
                const obj=kanji?words[r.object].kanji:words[r.object].hira;
                const alt=full.includes(obj+'をする')?full.replace(obj+'をする',obj+'する'):full.replace(obj+'する',obj+'をする');
                r.refs.push(alt,alt.replace(/^(?:はい|いいえ|うん|ううん)、/,''));
            }
        }
        r.refs.push(r.text.replace(/^(?:はい|いいえ|うん|ううん)、/,''),r.hira.replace(/^(?:はい|いいえ|うん|ううん)、/,''));
    }
    if(r.qa==='response'&&r.answer==='no'){
        r.refs=r.refs.flatMap(ref=>{
            const body=ref.replace(/^(?:いいえ|ううん)、/u,'');
            return [body,...negativeResponses[r.style].map(word=>word+'、'+body)];
        });
    }
    if(r.question){
        if(r.style==='informal')r.refs.push(...r.refs.map(ref=>ref.replace(/？$/u,'か？')));
        r.refs.push(...r.refs.flatMap(ref=>{
            const body=ref.replace(/[。？?]$/u,'');
            return [body,body+'？'];
        }));
    }
    r.refs=[...new Set(r.refs)];
    STTDisplay.register(r.text,r.hira);
    return r;
}
function rowsFor(si) {
    if(si===0)return compareActions.map((a,i)=>[
        makeRow(`compare-${i}-noun`,{...a,noun:true,adjective:'like'}),
        makeRow(`compare-${i}-action`,{...a,adjective:'like'})]);
    if(si===1)return selfActions.map((a,i)=>{
        const adjective=i%2?'dislike':'like',id=`self-${i}`,answer=choices.get(id+'-response');
        return [makeRow(id+'-question',{...a,adjective,qa:'question'},{kind:'Q',compoundCue:a.object==='laundry'}),makeRow(id+'-response',{...a,adjective,qa:'response',short:true,answer:answer||'yes'},{kind:'A',pending:!answer})];
    });
    if(si===2)return people.map((s,i)=>{const id=`people-${i}`;return [makeRow(id,{...s,adjective:selected(id,s.adjective)},{selectKind:'ability'})];});
    if(si===3)return degreeLevels.map((level,i)=>{
        const id=`degree-${i}`,activity=choices.get(id),selectedAction=degreeActions.find(a=>a.actionId===activity)||degreeActions[0];
        const row=makeRow(id,{...selectedAction,...level},{selectKind:'activity',activity,pending:!activity,degreeLevel:level});
        return [row];
    });
    return comparisonOrder.map(i=>{const spec=comparisons[i],abilityGroup=i>=1&&i<=3?'Own ability':"Others' ability";return spec.options.map(adjective=>{const id=`comparison-${i}-${adjective}`,choice=choices.get(id);return makeRow(id,{...spec,adjective},{comparison:true,comparisonBase:`comparison-${i}`,kind:spec.impressionWords[adjective],abilityGroup,selectKind:'comparison',pending:choice!==adjective,quizChoice:choice});});});
}
function classifyAnswer(raw,r) {
    if(r.pending)return null;
    const {style,question}=r;
    const normalizeForRow=value=>{
        const normalized=normalize(value,style,question);
        return r.qa==='response'&&r.answer==='yes'&&style==='casual'&&normalized==='はい'?'うん':normalized;
    };
    return DrillAnswer.classifyThreeStage(raw,r.refs,normalizeForRow,undefined,{japanese:{style,question}});
}
function matchesAnswer(raw,r) {
    return classifyAnswer(raw,r)?.judgment==='accepted';
}
function recordedAdjective(raw) {
    const n=normalize(raw,'casual');
    return adjectives.find(key=>n.endsWith(words[key].hira+'です')||n.endsWith(words[key].hira+'だ')||n.endsWith(words[key].hira));
}
function feedback(r,raw) {
    const adjective=recordedAdjective(raw);
    return adjective?r.impressions?.[adjective]||null:null;
}
function keyFor(r){if(r.comparison)return r.id+':'+(r.quizChoice||'unselected');return r.id+':' +(r.qa==='response'?(r.pending?'unselected':r.answer):r.selectKind==='activity'?(r.activity||'unselected'):r.selectKind==='adverb'?r.adverb:r.selectKind?(r.pending?'unselected':r.adjective):'fixed');}

function cueText(id,mode=scriptMode) {
    const w=words[id];if(!w)return '';
    if(mode!=='kanji')return w.hira;
    return /[^本読聞見飲食休子父私日語先生行上下中大小人母学校車大学何\P{Script=Han}]/u.test(w.kanji)?w.hira:w.kanji;
}
function word(id,model=false,compound=false) {
    const w=words[id],compoundMeaning=compound&&!model?compoundCueMeanings[id]:null;
    const text=escape(compoundMeaning?cueText(id)+cueText('do'):model?w[scriptMode==='kanji'?'kanji':'hira']:cueText(id));
    const tip=escape(w.romaji+(compoundMeaning?' '+words.do.romaji:'')+', '+(compoundMeaning||w.meaning));
    const wordClass='target-word'+(compoundMeaning?' p81-compound-word':'');
    const display=adverbs.includes(id)?`<strong class="degree-adverb degree-${['amari','zenzen'].includes(id)?'negative':'positive'}">${text}</strong>`:text;
    if(hintMode==='off')return `<span class="${wordClass}">${display}</span>`;
    if(hintMode==='paren')return `<span class="${wordClass}">${display}</span><span class="vocab-inline">(${tip})</span>`;
    return `<span class="tooltip-wrap"><span class="${wordClass}">${display}</span><span class="tooltip-tip">${tip}</span></span>`;
}
function actionText(a,mode=scriptMode) {
    const get=id=>cueText(id,mode);
    return get(a.object)+(a.particle||'を')+get(a.verb);
}
function actionEnglishText(a) {
    if(!a)return '';
    if(activityMeanings[a.actionId])return activityMeanings[a.actionId];
    const objEng = words[a.object]?.english || words[a.object]?.meaning || a.object;
    const verbEng = (words[a.verb]?.english || words[a.verb]?.meaning || a.verb).replace(/^to\s+/, '');
    return `${verbEng} ${objEng}`;
}
function degreePhraseHTML(level) {
    return level.adverb?word(level.adverb):word(level.adjective);
}
function cues(r,visibleIds,isDrill=false) {
    if(r.qa==='response')return '';
    if(isDrill&&englishCues){
        if(r.joinedActionCue&&!visibleIds){
            const objEng = words[r.object]?.english || r.object;
            const verbEng = words[r.verb]?.english || r.verb;
            const subjEng = words[r.subject]?.english || r.subject;
            return `<span class="target-word">${escape(subjEng)}</span> / <span class="target-word">${escape(verbEng)}</span> / <span class="target-word">${escape(objEng)}</span>`;
        }
        const ids=visibleIds||[r.subject,r.object,...(r.noun?[]:[r.verb]),...(r.adverb&&!r.selectKind?[r.adverb]:[]),...(r.selectKind==='ability'||r.selectKind==='adverb'||r.selectKind==='comparison'?[]:[r.adjective])].filter(Boolean);
        const compound=!visibleIds&&r.compoundCue&&r.verb==='do'&&!r.noun&&compoundCueMeanings[r.object];
        return ids.filter(id=>!compound||id!==r.verb).map(id=>{
            let text = (compound&&id===r.object)?compoundCueMeanings[id]:(words[id]?.english||id);
            if(r.comparison&&compound&&id===r.object)text=text.replace(/^to\s+/,'');
            return '<span class="target-word">'+escape(text)+'</span>';
        }).join(' / ');
    }
    if(r.joinedActionCue&&!visibleIds){
        const phrase=word(r.object)+escape(r.particle)+word(r.verb);
        return word(r.subject)+(hintMode==='paren'?'':'/')+phrase;
    }
    const ids=visibleIds||[r.subject,r.object,...(r.noun?[]:[r.verb]),...(r.adverb&&!r.selectKind?[r.adverb]:[]),...(r.selectKind==='ability'||r.selectKind==='adverb'||r.selectKind==='comparison'?[]:[r.adjective])].filter(Boolean);
    const wrap=html=>hintMode==='paren'?`<span class="display-cue-unit">${html}</span>`:html;
    const compound=!visibleIds&&r.compoundCue&&r.verb==='do'&&!r.noun&&compoundCueMeanings[r.object];
    return ids.filter(id=>!compound||id!==r.verb).map(id=>wrap(word(id,false,Boolean(compound&&id===r.object)))).join(hintMode==='paren'?'':'/');
}

function modelHTML(r,repeatPrefix=false,{withWordTooltips=true}={}) {
    const fullText=scriptMode==='kanji'?r.text:r.hira;
    const nogaIndex=repeatPrefix?fullText.indexOf('のが'):-1;
    const text=nogaIndex>=0?fullText.slice(nogaIndex):fullText;
    const omittedText=nogaIndex>=0?fullText.slice(0,nogaIndex):'';
    const tokens=[...Object.values(words)].map(w=>w[scriptMode==='kanji'?'kanji':'hira']).sort((a,b)=>b.length-a.length);
    let out=repeatPrefix?`<span class="p81-model-repeat-spacer"></span><span class="p81-ditto" role="img" aria-label="${escape(omittedText)}">〃</span><span class="p81-model-repeat-after-spacer"></span>`:'',i=0;
    while(i<text.length) {
        const responseMark=r.qa==='response'?(i===0?text.match(/^(はい|いいえ|うん|ううん)/)?.[0]:text.slice(i).match(/^(じゃないです|じゃない|です|だよ|だ)/)?.[0]):null;
        const gold=responseMark||(r.qa==='question'&&text.startsWith('ですか',i)?'ですか':text.startsWith('のが',i)?'のが':r.noun&&text[i]==='が'?'が':r.highlightTopic&&r.subject&&i===words[r.subject][scriptMode==='kanji'?'kanji':'hira'].length&&text[i]==='は'?'は':null);
        if(gold){out+=`<strong class="p81-gold grammar-highlight">${gold}</strong>`;i+=gold.length;continue;}
        if(r.degreeLevel&&['zenzen','amari'].includes(r.adverb)&&text.startsWith('ない',i)){out+='<span class="degree-negative">ない</span>';i+=2;continue;}
        const token=tokens.find(t=>text.startsWith(t,i));
        const id=token&&Object.keys(words).find(k=>words[k][scriptMode==='kanji'?'kanji':'hira']===token);
        if(id){out+=withWordTooltips?word(id,true):escape(token);i+=token.length;}else{out+=escape(text[i]);i++;}
    }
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

    for(const button of playbackButtons){
        button.replaceChildren(...button._contents);
        button.classList.remove('is-playing','p82-autoplay-stop');
        if(!button._originalTip)button.classList.remove('custom-tip-wrap');
        if(button._originalLabel===null)button.removeAttribute('aria-label');
        else button.setAttribute('aria-label',button._originalLabel);
    }
    playbackButtons.clear();
    playButton=null;
    relayKey=null;
    utterance=null;
    sync();
}

const playbackButtons=new Set();
let relayKey=null;
function markPlaying(b,relay=false) {
    if(!b||playbackButtons.has(b))return;
    if(!relay)playButton=b;
    playbackButtons.add(b);
    b._contents=Array.from(b.childNodes);
    b._originalLabel=b.getAttribute('aria-label');
    b._originalTip=b.classList.contains('custom-tip-wrap');
    b.classList.add('is-playing');
    b.setAttribute('aria-label','再生を停止');
    b.replaceChildren(window.FluentIcons.create('stop',24,'','regular'));
    if(relay){
        b.classList.add('custom-tip-wrap','p82-autoplay-stop');
        b.append(node('span','custom-tip-box','Auto-Compare: ON'));
    }
    b.disabled=false;
    sync();
}

function speechText(text) { return text.replace(/^ううん、/,'ううんん、'); }

const VOICE_STORAGE_KEY81 = 'october2026.selectedVoiceName';
let preferredVoice81 = null;
let selectedVoiceName81 = null;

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

function setupPreferredVoice81() {
    try {
        const synth = window.speechSynthesis;
        const voices = synth ? synth.getVoices() : [];

        const japanese = (voices || [])
            .filter(v => v && v.lang && /^ja(?:$|[-_])/i.test(v.lang))
            .sort((a, b) => voicePriorityRank81(a) - voicePriorityRank81(b));

        let savedName = null;
        try {
            savedName = localStorage.getItem(VOICE_STORAGE_KEY81);
        } catch (e) {}
        if (!savedName) {
            savedName = selectedVoiceName81;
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
                    selectedVoiceName81 = selectEl.value;
                    try {
                        localStorage.setItem(
                            VOICE_STORAGE_KEY81,
                            selectEl.value
                        );
                    } catch (e) {}
                    setupPreferredVoice81();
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
                    const locked = Boolean(session || preparing || playButton || utterance || playingAudio || relayKey);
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
                                selectedVoiceName81 = v.name;
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY81, v.name);
                                } catch (e) {}
                                menu.hidden = true;
                                if (btn) btn.setAttribute('aria-expanded', 'false');
                                setupPreferredVoice81();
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
    setupPreferredVoice81();

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged =
            setupPreferredVoice81;
    }
}

function speak(text, b, done, relay = false) {
    if(playbackButtons.has(b)){stopPlayback();return;}
    if (!relay) stopPlayback();

    if (!window.speechSynthesis) {
        if (done) done();
        return;
    }

    setupPreferredVoice81();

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
    if(playbackButtons.has(b)){stopPlayback();return;}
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

const diffUnits=[...new Set([...dictionary.map(([word])=>word),'ではありません','じゃありません','ではないです'])]
    .sort((a,b)=>b.length-a.length);
function diffTokens(text, style, question) {
    const chars=Array.from(String(text).normalize('NFKC'));
    const tokens=[];
    const raw=chars.join('').trimEnd();
    const stripped=DrillAnswer.stripSpeechFillers(raw.trimStart(),'ja');
    const start=raw.endsWith(stripped)?chars.length-Array.from(stripped).length:0;
    for(let i=start;i<chars.length;){
        const rest=chars.slice(i).join('');
        const unit=diffUnits.find(word=>rest.startsWith(word))||chars[i];
        const end=i+Array.from(unit).length;
        for(const c of normalizedSpelling(unit).replace(ignoredAnswerCharacters,'')) tokens.push({c,start:i,end});
        i=end;
    }
    if(style!=='informal'&&!question&&!/[?？]\s*$/u.test(text)){
        const ending=finalParticle.exec(tokens.map(token=>token.c).join(''));
        if(ending)tokens.splice(ending.index);
    }
    return {chars,tokens};
}
function findDiff(actual, refs, style, question) {
    const {chars,tokens}=diffTokens(actual,style,question);
    const candidates=refs.filter(ref=>typeof ref==='string'&&ref.trim()).map(ref=>diffTokens(ref,style,question).tokens);
    const best=DrillAnswer.computeMismatchDiff(tokens,candidates);
    if(!best)return null;
    const red=new Set();
    for(const index of best.redTokenIndexes){
        const {start,end}=tokens[index];
        for(let i=start;i<end;i++)red.add(i);
    }
    const gaps=new Set([...best.missingTokenIndexes].map(index=>tokens[index]?.start??tokens.at(-1)?.end??0));
    return {chars,red,gaps,cost:best.cost};
}
function savedStatus(value) {
    return value.status||(value.correct?'accepted':'mismatch');
}
function showResult(key,notice='') {
    const v=views.get(key);if(!v)return;
    const value=saved.get(key);
    if(v.notYet)v.notYet.hidden=Boolean(value?.raw||value?.url||session?.key===key);
    if(v.nuance){const pairHasRecording=[...views.entries()].some(([pairKey,pairView])=>pairView.r.comparisonBase===v.r.comparisonBase&&Boolean(saved.get(pairKey)?.url));views.forEach(pairView=>{if(pairView.r.comparisonBase===v.r.comparisonBase&&pairView.nuance)pairView.nuance.hidden=!pairHasRecording;});}
    if(v.sttActions)v.sttActions.querySelectorAll('.play-recording-btn').forEach(b=>b.remove());
    v.result.classList.remove('not-recorded-yet');
    v.result.replaceChildren();v.correction.replaceChildren();v.correction.hidden=true;
    v.feedback.replaceChildren();v.feedback.hidden=true;
    if(session?.key===key){if(v.notYet)v.notYet.hidden=true;if(v.translation)v.translation.hidden=true;v.result.textContent='Recording...';return;}
    if(value?.raw?.trim()) {
        const displayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'8.1'});
        const status=savedStatus(value);
        if(status==='accepted')FeedbackStatus.appendAccepted(v.result,displayed);
        else if(status==='incomplete'){
            FeedbackStatus.appendIncomplete(v.result,displayed);
            v.correction.hidden=true;
        }
        else {
            const diff=findDiff(displayed,value.refs||[],value.style,value.question??v.r.question);
            const best=diff?STTDisplay.projectDiff(diff,displayed):{chars:Array.from(displayed),red:new Set(),gaps:new Set()};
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
    }else if(!v.r.comparison){v.result.textContent='… Not yet';v.result.classList.add('not-recorded-yet');}
    if(value?.url) {
        const play=button(window.FluentIcons.create('playCircle',24,'','regular'),()=>playRecording(key,play),v.isFirstRow?'Play your recorded voice':'');
        play.setAttribute('aria-label','Play your recorded voice');
        play.dataset.audioRole='play';
        play.classList.add('play-recording-btn');
        play.dataset.keepPlayback='true';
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
// Approved 91ba544 customizable-select interaction, scoped to Drill 4 activities.
const activityPickerSupported = CSS.supports('appearance', 'base-select') &&
    CSS.supports('selector(::picker(select))');
function fitActivityPicker(select) {
    const rect=select.getBoundingClientRect();
    const available=Math.max(rect.top-12,innerHeight-rect.bottom-12);
    select.style.setProperty('--p81-picker-height',Math.max(0,Math.min(480,available))+'px');
}
function fitActivityPickers() {
    document.querySelectorAll('#drill4 .p81-base-select').forEach(fitActivityPicker);
}
function enhanceActivitySelects() {
    if(!activityPickerSupported)return; // Conventional native select in older browsers.
    const selects=[...document.querySelectorAll('#drill4 select.p81-activity-select')];
    if(!selects.length)return;
    const rects=selects.map(select=>select.getBoundingClientRect());
    selects.forEach((select,i)=>{
        const value=select.value;
        const rect=rects[i];
        const nativeWidth=Math.ceil(rect.width)+'px';
        select.style.setProperty('--p81-select-width',nativeWidth);
        select.style.removeProperty('width');
        const button=node('button');button.type='button';
        button.append(document.createElement('selectedcontent'));select.prepend(button);
        for(const option of select.options){
            if(englishCues){
                const english=node('span','p81-option-japanese',option.textContent);
                option.replaceChildren(english);
                if(hintMode!=='off')option.setAttribute('aria-label',english.textContent);
            }else{
                const japanese=node('span','p81-option-japanese',option.textContent);
                option.replaceChildren(japanese);
                if(activityMeanings[option.value]){
                    const english=node('span','p81-option-english',activityMeanings[option.value]);
                    option.append(english);
                    if(hintMode!=='off')option.setAttribute('aria-label',japanese.textContent+' — '+english.textContent);
                }
            }
        }
        select.classList.add('p81-base-select');select.dataset.vocab=hintMode;
        select.value=value;
        select.addEventListener('pointerdown',()=>fitActivityPicker(select));
        select.addEventListener('keydown',()=>fitActivityPicker(select));
        const available=Math.max(rect.top-12,innerHeight-rect.bottom-12);
        select.style.setProperty('--p81-picker-height',Math.max(0,Math.min(480,available))+'px');
    });
}
function addSelect(cue,r,key) {
    if(!r.selectKind)return;
    const select=node('select','custom-select p81-select'+(r.selectKind==='activity'?' p81-activity-select':''));
    const isActivity=r.selectKind==='activity',activity=choices.get(r.id)||'';
    const usedActivities=new Set(degreeLevels.map((_,i)=>choices.get(`degree-${i}`)).filter(Boolean));
    const activityOptions=degreeActions.filter(a=>!usedActivities.has(a.actionId)||a.actionId===activity);
    if(r.selectKind==='comparison'&&!comparisonOptionOrder.has(r.id)){
        const opts=[...r.options];
        if(Math.random()<0.5)opts.reverse();
        comparisonOptionOrder.set(r.id,opts);
    }
    const ids=isActivity?activityOptions.map(a=>a.actionId):r.selectKind==='comparison'?comparisonOptionOrder.get(r.id):r.selectKind==='preference'?['like','dislike']:r.selectKind==='adverb'?adverbs:r.selectKind==='ability'?['good','difficult']:adjectives;
    select.setAttribute('aria-label',isActivity?'Select':r.selectKind==='adverb'?'Degree adverb':r.selectKind==='preference'?'Like or dislike':r.selectKind==='ability'?'Skill or difficulty':'Choice of words');
    select.dataset.choice=r.id;
    if(r.selectKind==='comparison'||isActivity){const empty=node('option','',isActivity?'Select':'Adj');empty.value='';select.append(empty);}
    for(const id of ids){
        const action=degreeActions.find(a=>a.actionId===id);
        const labelText=isActivity?(englishCues?actionEnglishText(action):actionText(action)):cueText(id);
        const opt=node('option','',labelText);
        opt.value=id;
        if(r.selectKind==='adverb')opt.classList.add('degree-'+(['amari','zenzen'].includes(id)?'negative':'positive'));
        select.append(opt);
    }
    // Native auto sizing includes both candidate labels, so each pair fits its longest word.
    if(r.selectKind==='comparison'){select.style.width='auto';select.style.minWidth='0';}
    select.value=isActivity?activity:r.selectKind==='comparison'?(r.quizChoice||''):r.pending?'':r.selectKind==='adverb'?r.adverb:r.adjective;
    if(r.selectKind==='adverb')select.classList.add('degree-adverb','degree-'+(['amari','zenzen'].includes(r.adverb)?'negative':'positive'));
    if(!isActivity&&['adverb','ability','comparison'].includes(r.selectKind)&&hintMode!=='paren')cue.append(document.createTextNode('/'));
    const hint=node('span','p81-selection-hint');
    const selectedActivity=isActivity?degreeActions.find(a=>a.actionId===activity):null;
    hint.textContent=hintMode==='off'?'':selectedActivity?[words[selectedActivity.object].romaji,words[selectedActivity.verb].romaji].join(' + ')+'; '+(activityMeanings[selectedActivity.actionId]||words[selectedActivity.verb].meaning):select.value?words[select.value].romaji+', '+words[select.value].meaning:isActivity?'':'Choose an expression first.';
    if(hintMode==='hover'&&(!isActivity||activity)){hint.className='tooltip-tip';const host=node('span','tooltip-wrap');host.append(select,hint);cue.append(host);}
    else {cue.append(select);if(hintMode==='paren'&&hint.textContent)cue.append(node('span','vocab-inline','('+hint.textContent+')'));}
    select.onchange=()=>{
        if(session||preparing)return;
        stopPlayback();choices.set(r.id,select.value);
        if(isActivity){
            renderDrill4(r.id);
        }else{
            render();
            document.querySelector(`[data-choice="${r.id}"]`)?.focus({preventScroll:true});
        }
    };
}
function addExample(root,si) {
    const ex=node('div','example-box example-text-layout p81-example');if(si===3)ex.classList.add('p81-degree-example');if(si===4)ex.classList.add('p81-meaning-example');
    const samples=[
        [makeRow('ex1-noun',{...action('travel','do'),noun:true,adjective:'like'},{kind:'Noun'}),makeRow('ex1-action',{...action('travel','do'),adjective:'like'},{kind:'Verb＋の',compoundCue:true})],
        [makeRow('ex2-q',{...action('walk','do'),adjective:'like',qa:'question'},{kind:'Q',compoundCue:true}),makeRow('ex2-a',{...action('walk','do'),adjective:'like',qa:'response',short:true,answer:'yes'},{kind:'A',listenLabel:window.AnswerIcons.createExampleLabel('yes')}),makeRow('ex2-no',{...action('walk','do'),adjective:'like',qa:'response',short:true,answer:'no'},{listenLabel:window.AnswerIcons.createExampleLabel('no')})],
        [makeRow('ex3-good',{subject:'youngerSister',...action('photo','take'),adjective:'good',highlightTopic:true}),makeRow('ex3-difficult',{subject:'youngerSister',...action('photo','take'),adjective:'difficult',highlightTopic:true})],
        exampleDegreeLevels.map((level,i)=>makeRow('ex4-'+i,{...action('anime','watch'),...level,degreeLevel:level})),
        [makeRow('ex5-skill',{subject:'olderSister',...action('guitar','play'),adjective:'good',highlightTopic:true},{kind:'Skillful'}),makeRow('ex5-perception',{subject:'olderSister',...action('guitar','play'),adjective:'strong',highlightTopic:true},{kind:'Observed'})]
    ][si];
    const hasKinds=samples.some(r=>r.kind);
    for(const [index,r] of samples.entries()) {
        const repeatPrefix=(si===2||si===3||si===4)&&index>0;
        const row=node('div','p81-example-row');
        const kind=node('span',r.qa?'example-label-title':'example-label-title p81-kind',r.kind?r.kind+(r.qa?':':''):'');
        const cue=node('span','p81-example-cue');
        if(si===3){
            const prefix=node('span','p81-degree-cue-prefix'+(repeatPrefix?' p81-degree-cue-repeat':''));
            if(repeatPrefix){
                prefix.dataset.repeatCue='3';
                const spacer=node('span','p81-repeat-spacer');
                const mark=node('span','p81-repeat-mark','〃');mark.setAttribute('role','img');mark.setAttribute('aria-label',actionText(r));prefix.append(spacer,mark);
            }else {
                prefix.dataset.repeatAnchor='3';prefix.dataset.repeatStart=r.object;prefix.dataset.repeatEnd=r.verb;
                prefix.innerHTML=cues(r,[r.object,r.verb]);
            }
            if(hintMode!=='paren'&&!repeatPrefix)prefix.append(document.createTextNode('/'));
            cue.append(prefix);
            const tail=node('span','p81-degree-cue-tail');tail.innerHTML=degreePhraseHTML(r.degreeLevel)+(r.adverb?'/'+word('like'):'');cue.append(tail);
        }else if((si===2||si===4)&&index===1){
            cue.dataset.repeatCue=String(si);
            const spacer=node('span','p81-repeat-spacer');
            cue.append(spacer,node('span','p81-repeat-mark','〃'));
            cue.append(node('span','p81-repeat-separator-spacer'));if(hintMode!=='paren')cue.append(document.createTextNode('/'));
            const adjective=node('span','p81-repeat-adjective');adjective.innerHTML=word(r.adjective);cue.append(adjective);
        }else {
            cue.innerHTML=cues(r);
            if(si===2||si===4){cue.dataset.repeatAnchor=String(si);cue.dataset.repeatStart=r.subject||r.object;cue.dataset.repeatEnd=r.verb;cue.dataset.repeatVerb=r.verb;}
        }
        const arrow=node('span','p81-arrow',r.qa==='response'?'':'👉️');
        const listen=button(r.listenLabel||'🔊きく',()=>{if(!session&&!preparing)speak(r.text,listen);});
        listen.classList.add('ex-audio-btn');listen.dataset.keepPlayback='true';
        if(r.answer){listen.dataset.answer=r.answer;listen.setAttribute('aria-label',r.answer==='yes'?'Listen to affirmative model.':'Listen to negative model.');}
        const text=node('span','p81-model');text.innerHTML=modelHTML(r,repeatPrefix,{withWordTooltips:false});SemanticDisplay.exampleNegatives(text);
        if(si===2||si===3||si===4){
            if(index===0)text.dataset.repeatModelAnchor=String(si);
            else text.dataset.repeatModelCue=String(si);
        }
        const tKey=translationKeyFor(r);
        const transCtrl=(translationManager&&tKey&&P81_TRANSLATIONS[tKey])
            ? createTranslationControl(r.id,lang=>translationText(tKey,lang),true)
            : null;
        let modelNode=text;
        if(transCtrl){
            modelNode=node('span','p81-model-cell');
            modelNode.append(text,transCtrl);
        }
        if(hasKinds)row.append(kind);else row.classList.add('p81-no-kind');
        row.append(cue,arrow,listen,modelNode);ex.append(row);
    }
    root.append(ex);
}
function addScale(root) {
    const scale=node('div','p81-degree-scale');scale.setAttribute('aria-label','Degree guide: negative and affirmative forms, approximate strength');
    const groups=[['zenzen','−−−','negative'],['amari','−','negative'],['chotto','＋','positive'],['maamaa','＋＋','positive'],['totemo','＋＋＋','positive']];
    groups.forEach(([id,marks,sign])=>{
        const point=node('div','p81-degree-point degree-'+sign);
        const mark=node('span','p81-degree-marks',marks);mark.setAttribute('aria-hidden','true');
        const label=node('span','p81-degree-label');
        label.innerHTML=id==='totemo'?word('totemo')+'<span class="semantic-punctuation">/</span>'+word('sugoku'):word(id)+(['zenzen','amari'].includes(id)?'<strong class="degree-negative">〜ない</strong>':'');
        point.append(mark,label);scale.append(point);
    });
    root.append(scale);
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
 const acc=$('unlearnedAccordion');if(!acc)return;
 try{acc.open=sessionStorage.getItem('p81-unlearned-open')==='true';}catch(_){}
 acc.addEventListener('toggle',()=>{try{sessionStorage.setItem('p81-unlearned-open',String(acc.open));}catch(_){}});
}
function buildCard(rows,index,si) {
    const card=node('div','drill-row p81-card');card.dataset.item=String(index+1);
    if(rows[0].abilityGroup){const scenario=node('p','p81-scenario');scenario.append(node('span','p81-scenario-number',(index+1)+'.'),document.createTextNode(' '+rows[0].abilityGroup));card.append(scenario);}
    if(rows[0].comparison)card.classList.add('p81-comparison-card');
    const table=node('table','recording-table p81-table');const body=node('tbody');table.append(body);
    let pairNotice=null;if(rows[0].comparison){pairNotice=node('div','p81-nuance-note');pairNotice.hidden=true;pairNotice.setAttribute('role','note');pairNotice.append(node('div','p81-nuance-note-title','✨Notice the difference:'));rows.forEach(item=>{const noteLine=node('div','p81-nuance-note-text');noteLine.append(node('strong','p81-nuance-adjective',cueText(item.adjective)+'：'),document.createTextNode(item.impressions[item.adjective].replace(/上手|下手|得意|苦手/g,t=>({'上手':'じょうず','下手':'へた','得意':'とくい','苦手':'にがて'}[t]))));pairNotice.append(noteLine);});}
    rows.forEach((r,ri)=>{
        const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;
        if(!ri&&si!==4){const number=node('td','drill-number-cell',(index+1)+'.');number.rowSpan=rows.length;tr.append(number);}
        const cue=node('td','prompt-label drill-cue-cell');
        if(r.kind)cue.append(node('span','example-label-title p81-kind'+(r.comparison?' p81-concept-badge':''),r.kind));
        const cueBody=r.comparison?node('span','p81-cue-body'):cue;if(r.comparison)cue.append(cueBody);
        const listen=button('🔊きく',()=>{if(!session&&!preparing&&!r.pending&&!(r.selectKind==='activity'&&!choices.get(r.id)))speak(r.text,listen);});
        listen.classList.add('drill-listen-btn');listen.dataset.keepPlayback='true';listen.dataset.audioRole='listen';
        const rec=button('🎙️とる',()=>record(key,r));
        const stop=button('⏹️',()=>{if(session?.key===key)session.stop();});stop.classList.add('stop-record-btn');stop.disabled=true;stop.setAttribute('aria-disabled','true');
        const content=node('span','p81-cue-words');
        if(r.selectKind==='activity'){
            addSelect(cueBody,r,key);
            cueBody.append(document.createTextNode(englishCues?' / ':'/'));
            const target=node('span','p81-degree-target');
            if(englishCues){
                if(r.degreeLevel.adverb){
                    const adv=r.degreeLevel.adverb;
                    const eng=escape(words[adv]?.english||words[adv]?.meaning||adv);
                    const tone=['amari','zenzen'].includes(adv)?'negative':'positive';
                    target.innerHTML=`<span class="target-word"><strong class="degree-adverb degree-${tone}">${eng}</strong></span>`;
                }else{
                    const adj=r.degreeLevel.adjective;
                    const eng=escape(words[adj]?.english||words[adj]?.meaning||adj);
                    target.innerHTML=`<span class="target-word">${eng}</span>`;
                }
            }else{
                target.innerHTML=degreePhraseHTML(r.degreeLevel);
            }
            cueBody.append(target);
            if(r.adverb){
                cueBody.append(document.createTextNode(englishCues?' / ':'/'));
                const adjective=node('span','p81-degree-target');
                adjective.innerHTML=englishCues?`<span class="target-word">${escape(words.dislike.english||words.dislike.meaning)}</span>`:word('dislike');
                cueBody.append(adjective);
            }
        }else{
            if(r.comparison&&ri>0){content.dataset.repeatCue='true';content.append(node('span','p81-drill-repeat-spacer'),node('span','p81-repeat-mark','〃'),node('span','p81-drill-repeat-after-spacer'));}
            else{content.innerHTML=cues(r,null,true);if(r.comparison){content.dataset.repeatAnchor=r.verb;content.dataset.repeatStart=r.subject||r.object;content.dataset.repeatEnd=r.verb;}}
            cueBody.append(content);addSelect(cueBody,r,key);
        }
        if(r.comparison)listen.classList.add('p81-cue-listen');
        if(r.selectKind==='adverb'){
            cueBody.append(document.createTextNode(englishCues?' / ':(hintMode==='paren'?'':'/')));
            const tail=node('span',hintMode==='paren'?'display-cue-unit':'p81-adjective');
            tail.innerHTML=englishCues?`<span class="target-word">${escape(words[r.adjective]?.english||words[r.adjective]?.meaning||r.adjective)}</span>`:word(r.adjective);
            cueBody.append(tail);
        }
        if(r.qa==='response')for(const value of ['yes','no']){
            const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback();choices.set(r.id,value);render();});choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',value==='yes'?'Affirmative response':'Negative response');choose.setAttribute('aria-pressed',String(!r.pending&&r.answer===value));cueBody.append(choose);
        }
        const cell=node('td','p81-controls');const line=node('div','recording-controls');const actions=node(r.comparison?'span':'div','recording-actions');let notYet=null;
        if(r.comparison){const buttonGroup=node('span','p81-cue-button-group');buttonGroup.append(listen,rec,stop);notYet=node('span','not-recorded-yet','… Not yet');notYet.hidden=false;actions.classList.add('p81-cue-actions');actions.append(buttonGroup,notYet);cueBody.append(actions);}
        else actions.append(listen,rec,stop);
        if(window.QuestionIndicator&&typeof window.QuestionIndicator.attach==='function'){
            window.QuestionIndicator.attach(stop,r.qa==='question');
        }
        const wrap=node('span','recording-result');
        const mainRow=node('div','result-main-row');
        const sttActions=node('span','stt-result-actions');
        const result=node('span','result-text');
        const tKey=translationKeyFor(r);
        const translation=(translationManager&&tKey&&P81_TRANSLATIONS[tKey])
            ? createTranslationControl(key,lang=>translationText(tKey,lang),false)
            : null;
        if(translation)sttActions.append(translation);
        mainRow.append(sttActions,result);
        wrap.append(mainRow);
        if(!r.comparison)line.append(actions);
        line.append(wrap);
        const correction=node('div','correction-box');correction.hidden=true;
        const feeling=node('div','p81-feedback');feeling.setAttribute('role','status');feeling.hidden=true;
        cell.append(line,correction,feeling);tr.append(cue,cell);body.append(tr);
        views.set(key,{r,rec,listen,stop,result,sttActions,translation,correction,feedback:feeling,notYet,nuance:pairNotice,isFirstRow:si===0&&index===0&&ri===0});showResult(key);
    });
    card.append(table);if(pairNotice)card.append(pairNotice);
    return card;
}
function renderDrill4(changedId) {
    const group=document.getElementById('drill4');
    if(!group){render();return;}
    for(let i=0;i<degreeLevels.length;i++){
        const id=`degree-${i}`;
        for(const k of Array.from(views.keys())){
            if(k.startsWith(id+':')){
                const oldView=views.get(k);
                if(oldView?.translation)translationManager?.removeControl(oldView.translation);
                views.delete(k);
            }
        }
    }
    const oldCards=group.querySelectorAll(':scope > .p81-card');
    const newCards=rowsFor(3).map((rows,index)=>buildCard(rows,index,3));
    if(oldCards.length>0){
        oldCards[0].before(...newCards);
        oldCards.forEach(c=>c.remove());
    }else{
        group.append(...newCards);
    }
    measureSectionCues(group);
    enhanceActivitySelects();
    sync();
    if(changedId){
        document.querySelector(`[data-choice="${changedId}"]`)?.focus({preventScroll:true});
    }
}
function render() {
    updateUnlearnedLexicon();
    translationManager?.clearControls();
    const root=$('drill1Container');root.replaceChildren();views.clear();
    sections.forEach((section,si)=>{
        const group=node('section','p81-section');group.id='drill'+(si+1);
        addExample(group,si);
        const panel=node('div','info-panel info-panel-task1');
        const title=node('span','info-panel-title');
        if(si===4){
            const parts=section.title.split('へた');
            title.append(document.createTextNode(parts[0]));
            const hover=node('span','tooltip-wrap');
            hover.append(node('span','target-word','へた'),node('span','tooltip-tip',words.bad.romaji+', '+words.bad.meaning));
            title.append(hover,document.createTextNode(parts[1]));
        }else title.textContent=section.title;
        panel.append(title);if(section.instruction)panel.append(node('span','info-panel-desc',section.instruction));group.append(panel);
        if(si===3)addScale(group);
        rowsFor(si).forEach((rows,index)=>{
            group.append(buildCard(rows,index,si));
        });
        root.append(group);
    });
    ConversationDisplay.format();measureCues();enhanceActivitySelects();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
    const container=$('drill6Container');
    if(!container)return;
    container.replaceChildren();
    const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
    copy.append(node('span','info-panel-title drill-cue-title','Drill 6: Practice with English cues'),node('span','info-panel-desc drill-cue-description','💡Use English cues for Drills 1–5.'));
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
function measureExampleCues() {
    document.querySelectorAll('.p81-example :is(.p81-repeat-spacer,.p81-repeat-separator-spacer,.p81-model-repeat-spacer,.p81-model-repeat-after-spacer)').forEach(e=>{e.style.width='0px';});
    const degreeBatch=[];
    document.querySelectorAll('.p81-degree-example').forEach(ex=>{
        const copies=[...ex.querySelectorAll('.p81-degree-cue-tail')].map(e=>{
            const copy=e.cloneNode(true);
            copy.querySelectorAll('.tooltip-tip').forEach(t=>t.remove());
            Object.assign(copy.style,{position:'absolute',visibility:'hidden',display:'block',width:'max-content',maxWidth:'none'});
            ex.append(copy);
            return copy;
        });
        degreeBatch.push({ex,copies});
    });
    const degreeWidths=degreeBatch.map(({copies})=>Math.max(0,...copies.map(c=>c.getBoundingClientRect().width)));
    degreeBatch.forEach(({ex,copies},i)=>{
        copies.forEach(c=>c.remove());
        ex.style.setProperty('--degree-tail-width',degreeWidths[i]+'px');
    });

    const repeatCues=[];
    document.querySelectorAll('.p81-example-cue[data-repeat-cue], .p81-degree-cue-prefix[data-repeat-cue]').forEach(cue=>{
        const anchor=cue.closest('.p81-example')?.querySelector('.p81-example-cue[data-repeat-anchor], .p81-degree-cue-prefix[data-repeat-anchor]');
        const mark=cue.querySelector('.p81-repeat-mark'),spacer=cue.querySelector('.p81-repeat-spacer');
        const firstText=cueText(anchor?.dataset.repeatStart),lastText=cueText(anchor?.dataset.repeatEnd);
        let first=null,last=null;
        if(anchor&&mark&&spacer&&firstText&&lastText){
            const targets=[...anchor.querySelectorAll('.target-word')];
            first=targets.find(e=>e.textContent.includes(firstText))||null;
            last=[...targets].reverse().find(e=>e.textContent.includes(lastText))||null;
        }
        const separator=cue.querySelector('.p81-repeat-separator-spacer');
        let slashRange=null;
        if(separator&&anchor&&mark){
            const adjective=[...anchor.querySelectorAll('.target-word')].at(-1);
            let adjectiveUnit=adjective;
            while(adjectiveUnit&&adjectiveUnit.parentElement!==anchor)adjectiveUnit=adjectiveUnit.parentElement;
            const slash=adjectiveUnit?.previousSibling;
            if(slash?.nodeType===Node.TEXT_NODE){
                let slashIndex=slash.textContent.indexOf('/');
                if(slashIndex<0)slashIndex=slash.textContent.indexOf('／');
                if(slashIndex>=0){
                    slashRange=document.createRange();
                    slashRange.setStart(slash,slashIndex);
                    slashRange.setEnd(slash,slashIndex+1);
                }
            }
        }
        repeatCues.push({anchor,mark,spacer,first,last,separator,slashRange});
    });

    const repeatModels=[];
    document.querySelectorAll('.p81-model[data-repeat-model-cue]').forEach(target=>{
        const ex=target.closest('.p81-example');
        const anchor=ex?.querySelector('.p81-model[data-repeat-model-anchor]');
        const anchorNoga=[...(anchor?.querySelectorAll('.p81-gold')||[])].find(e=>e.textContent==='のが');
        const targetNoga=[...(target.querySelectorAll('.p81-gold')||[])].find(e=>e.textContent==='のが');
        const spacer=target.querySelector('.p81-model-repeat-spacer');
        const afterSpacer=target.querySelector('.p81-model-repeat-after-spacer');
        const mark=target.querySelector('.p81-ditto');
        if(!anchor||!anchorNoga||!targetNoga||!spacer||!afterSpacer||!mark)return;
        repeatModels.push({anchor,firstWord:anchor.querySelector('.target-word'),anchorNoga,target,targetNoga,spacer,afterSpacer,mark});
    });

    // Single read pass for all ditto spacer, separator, and after-spacer widths (with spacers reset to 0px)
    const cuePlans=repeatCues.map(item=>{
        let spacerW=null;
        let markRight0=null;
        if(item.first&&item.last){
            const firstRect=item.first.getBoundingClientRect(),lastRect=item.last.getBoundingClientRect();
            const cueRect=item.anchor.getBoundingClientRect(),markRect=item.mark.getBoundingClientRect();
            spacerW=Math.max(0,firstRect.left-cueRect.left+(lastRect.right-firstRect.left-markRect.width)/2);
            markRight0=markRect.right;
        }
        let sepW=null;
        if(item.slashRange){
            const baseRight=markRight0!==null?markRight0:item.mark.getBoundingClientRect().right;
            sepW=Math.max(0,item.slashRange.getBoundingClientRect().left-(baseRight+(spacerW||0)));
        }
        return {spacerW,sepW};
    });
    const modelPlans=repeatModels.map(item=>{
        const startX=(item.firstWord||item.anchor).getBoundingClientRect().left;
        const nogaX=item.anchorNoga.getBoundingClientRect().left;
        const targetX=item.target.getBoundingClientRect().left;
        const markWidth=item.mark.getBoundingClientRect().width;
        const targetNogaX0=item.targetNoga.getBoundingClientRect().left;
        const emptyWidth=Math.max(0,nogaX-startX);
        const leftWidth=Math.max(0,startX-targetX+(emptyWidth-markWidth)/2);
        const afterWidth=Math.max(0,nogaX-(targetNogaX0+leftWidth));
        return {leftWidth,afterWidth};
    });

    // Single write pass for all Example spacers
    repeatCues.forEach((item,i)=>{
        if(cuePlans[i].spacerW!==null)item.spacer.style.width=cuePlans[i].spacerW+'px';
        if(cuePlans[i].sepW!==null)item.separator.style.width=cuePlans[i].sepW+'px';
    });
    repeatModels.forEach((item,i)=>{
        item.spacer.style.width=modelPlans[i].leftWidth+'px';
        item.afterSpacer.style.width=modelPlans[i].afterWidth+'px';
    });
}
document.addEventListener('content-layout',measureExampleCues);
function measureSectionsBatch(groups) {
    const groupList=[...groups];
    if(!groupList.length)return;
    const sectionProbes=[];
    const compProbes=[];
    for(const group of groupList){
        group.style.removeProperty('--p81-kind-width');
        const cards=[...group.querySelectorAll('.p81-card')];
        const copies=[...group.querySelectorAll('.p81-card .prompt-label')].map(cell=>{
            const copy=cell.cloneNode(true);
            copy.querySelectorAll('.tooltip-tip').forEach(e=>e.remove());
            Object.assign(copy.style,{position:'absolute',visibility:'hidden',display:'block',width:'max-content',maxWidth:'none',whiteSpace:'nowrap'});
            group.append(copy);
            return copy;
        });
        sectionProbes.push({group,cards,copies});
        group.querySelectorAll('.p81-comparison-card').forEach(card=>{
            card.style.removeProperty('--p81-kind-width');
            const promptCells=[...card.querySelectorAll('.prompt-label:has(> .p81-cue-body)')];
            promptCells.forEach(c=>c.style.removeProperty('--p81-kind-width'));
            const labels=promptCells.map(c=>c.querySelector(':scope > .p81-kind'));
            if(labels.length!==2||!labels[0]||!labels[1])return;
            const labelCopies=labels.map(label=>{
                const copy=label.cloneNode(true);
                Object.assign(copy.style,{position:'absolute',visibility:'hidden',width:'max-content',maxWidth:'none'});
                card.append(copy);
                return copy;
            });
            compProbes.push({card,promptCells,labels,labelCopies});
        });
    }

    // Single reflow to measure all section cues & comparison labels
    const sectionWidths=sectionProbes.map(({copies})=>copies.reduce((max,c)=>Math.max(max,Math.ceil(c.getBoundingClientRect().width)),0));
    const compLabelWidths=compProbes.map(({labelCopies})=>labelCopies.map(c=>c.getBoundingClientRect().width));

    // Remove all clones and write --p81-cue-width & --p81-kind-width
    sectionProbes.forEach(({cards,copies},i)=>{
        copies.forEach(c=>c.remove());
        for(const card of cards)card.style.setProperty('--p81-cue-width',(sectionWidths[i]+8)+'px');
    });
    const compActive=[];
    compProbes.forEach((item,i)=>{
        item.labelCopies.forEach(c=>c.remove());
        const anchor=item.card.querySelector('.p81-cue-words[data-repeat-anchor]'),target=item.card.querySelector('.p81-cue-words[data-repeat-cue]');
        const spacer=target?.querySelector('.p81-drill-repeat-spacer'),mark=target?.querySelector('.p81-repeat-mark'),afterSpacer=target?.querySelector('.p81-drill-repeat-after-spacer');
        const targets=[...(anchor?.querySelectorAll('.target-word')||[])];
        let first=null,last=null;
        if(englishCues){
            first=targets[0]||null;
            last=targets[targets.length-1]||null;
        }else{
            const firstText=cueText(anchor?.dataset.repeatStart),lastText=cueText(anchor?.dataset.repeatEnd);
            first=targets.find(e=>e.textContent.includes(firstText||'\u0000'))||(targets[0]||null);
            last=[...targets].reverse().find(e=>e.textContent.includes(lastText||'\u0000'))||(targets[targets.length-1]||null);
        }
        if(!anchor||!target||!spacer||!mark||!first||!last)return;
        item.promptCells[0].style.setProperty('--p81-kind-width',compLabelWidths[i][0]+'px');
        item.promptCells[1].style.setProperty('--p81-kind-width',compLabelWidths[i][1]+'px');
        compActive.push({...item,anchor,target,spacer,mark,afterSpacer,first,last});
    });

    if(!compActive.length)return;

    // Comparison Phase 1: batched reads for spacer & initial afterSpacer widths
    const compPhase1=compActive.map(item=>{
        const firstRect=item.first.getBoundingClientRect(),lastRect=item.last.getBoundingClientRect();
        const targetRect=item.target.getBoundingClientRect(),markRect=item.mark.getBoundingClientRect();
        const anchorRect=item.anchor.getBoundingClientRect();
        let centerX=(firstRect.left+lastRect.right)/2;
        if(item.labels.some(l=>l.textContent.includes('Uncomfortable'))){
            if(englishCues){
                centerX=(lastRect.left+lastRect.right)/2;
            }else{
                const text=item.last.textContent;
                const idx=text.indexOf('話')!==-1?text.indexOf('話'):text.indexOf('は');
                let found=false;
                if(idx!==-1&&item.last.firstChild){
                    try{
                        const range=document.createRange();
                        range.setStart(item.last.firstChild,idx);
                        range.setEnd(item.last.firstChild,idx+1);
                        const r=range.getBoundingClientRect();
                        if(r.width>0){centerX=(r.left+r.right)/2;found=true;}
                    }catch(_){}
                }
                if(!found)centerX=lastRect.left+markRect.width/2;
            }
        }
        const spacerW=Math.max(0,centerX-markRect.width/2-targetRect.left);
        const afterW=item.afterSpacer?Math.max(0,Math.max(anchorRect.right,lastRect.right)-(markRect.right+spacerW)):null;
        return {firstRect,spacerW,afterW};
    });
    compActive.forEach((item,i)=>{
        item.spacer.style.width=compPhase1[i].spacerW+'px';
        if(item.afterSpacer&&compPhase1[i].afterW!==null)item.afterSpacer.style.width=compPhase1[i].afterW+'px';
    });

    // Comparison Phase 2: batched reads for select alignment fine-tuning
    const compPhase2=compActive.map((item,i)=>{
        if(!item.afterSpacer||compPhase1[i].afterW===null)return null;
        const selects=[...item.card.querySelectorAll('select.p81-select')];
        if(selects.length===2){
            const s0=selects[0].getBoundingClientRect(),s1=selects[1].getBoundingClientRect();
            if(Math.abs(s0.top-compPhase1[i].firstRect.top)<8){
                const delta=s0.left-s1.left;
                if(Math.abs(delta)>0.1)return Math.max(0,compPhase1[i].afterW+delta);
            }
        }
        return null;
    });
    compActive.forEach((item,i)=>{if(compPhase2[i]!==null)item.afterSpacer.style.width=compPhase2[i]+'px';});
}
function measureSectionCues(group) {
    measureSectionsBatch([group]);
}
function measureCues() {
    document.querySelectorAll('.p81-drill-repeat-spacer,.p81-drill-repeat-after-spacer').forEach(e=>{e.style.width='0px';});
    measureExampleCues();
    measureSectionsBatch(document.querySelectorAll('.p81-section'));
}
function sync() {
    const recBusy=Boolean(session||preparing);
    const playing=Boolean(playButton||utterance||playingAudio||relayKey);
    const settingsLocked=recBusy||playing;
    document.querySelectorAll('#drill1Container button:not(.stop-record-btn):not(select > button),#drill1Container select,#drill6Container button').forEach(e=>e.disabled=recBusy);
    document.querySelectorAll('.compact-settings button,.compact-settings input').forEach(e=>e.disabled=settingsLocked);
    const voiceLocked=settingsLocked||!preferredVoice81;
    document.querySelectorAll('#voiceSelect,#voiceDropdownBtn').forEach(e=>e.disabled=voiceLocked);
    if(settingsLocked){
        const voiceMenu=$('voiceDropdownMenu');
        if(voiceMenu&&!voiceMenu.hidden)voiceMenu.hidden=true;
        const voiceBtn=$('voiceDropdownBtn');
        if(voiceBtn)voiceBtn.setAttribute('aria-expanded','false');

    }
    if(recBusy)translationManager?.closeMenus();
    document.querySelectorAll('.translation-language-option').forEach(option=>option.disabled=recBusy);
    document.querySelectorAll('#drill1Container .stop-record-btn').forEach(b=>{b.disabled=true;b.setAttribute('aria-disabled','true');b.classList.remove('stop-btn-active');});
    views.forEach(v=>{
        const activitySelect=v.r.selectKind==='activity'?document.querySelector('[data-choice="'+v.r.id+'"]'):null;
        const activitySelected=Boolean(activitySelect?.value||choices.get(v.r.id));
        const pending=v.r.selectKind==='activity'?!activitySelected:Boolean(v.r.pending);
        const locked=recBusy||pending;
        for(const b of [v.listen,v.rec]){
            const disabled=locked||(b===v.listen&&playing&&!playbackButtons.has(b));
            b.disabled=disabled;
            b.setAttribute('aria-disabled',String(disabled));
            b.classList.toggle('is-selection-locked',pending);
            if(pending)b.dataset.selectionHelp=v.r.qa==='response'?'Choose Yes/No first.':v.r.comparison?'Choose an adjective that matches the label.':v.r.selectKind==='activity'?'Select first.':'Choose an expression first.';
            else delete b.dataset.selectionHelp;
        }
        const canStop=Boolean(session&&session.key===keyFor(v.r)&&session.manual&&manual&&!session.stopping);
        v.stop.disabled=!canStop;
        v.stop.setAttribute('aria-disabled',String(!canStop));
        v.stop.classList.toggle('stop-btn-active',canStop);
    });
    document.querySelectorAll('.ex-audio-btn,.play-recording-btn').forEach(button=>{
        button.disabled=recBusy||(playing&&!playbackButtons.has(button));
    });
}
async function record(key, r) {
    if (session || preparing || r.pending || (r.selectKind==='activity'&&!choices.get(r.id))) return;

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

        const status = s.discard ? null : classifyAnswer(s.raw,r)?.judgment;
        const previous = saved.get(key);

        if (
            status &&
            s.heard &&
            s.chunks.length
        ) {
            const url = URL.createObjectURL(
                new Blob(s.chunks, {
                    type: s.recorder.mimeType || "audio/webm"
                })
            );

            if (previous?.url) {
                URL.revokeObjectURL(previous.url);
            }

            saved.set(key, {
                url, raw:s.raw, modelText:r.text, modelHira:r.hira, refs:[...r.refs],
                style:r.style, question:r.question, status, correct:status==='accepted',
                feedback:r.comparison&&status==='accepted'?feedback(r,s.raw):null
            });
        }

        s.chunks = [];

        showResult(
            key,
            s.notice ||
            (!status && !normalize(s.raw,r.style,r.question) ? "No speech recognized." : "")
        );

        sync();

        if (autoplay && status && saved.get(key)?.url && saved.get(key)!==previous) {
            const view = views.get(key);
            DrillAudio.playRelay({
                recordButton: view.rec,
                result: view.sttActions,
                speak: done => {
                    relayKey=key;
                    markPlaying(view.listen,true);
                    markPlaying(view.sttActions.querySelector('.play-recording-btn'),true);
                    speak(r.text,null,done,true);
                },
                url: () => saved.get(key)?.url,
                keepButtons:true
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

        // 発話開始前の無音5秒：Autostop ON 時のみ適用（Manual時は20秒上限のみ）
        if (!s.manual) {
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
        }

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
            sync();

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

    setupPreferredVoice81();
    setupUnlearnedAccordion();

    render();
    if (document.querySelector('.stt-guide-standalone .p82-guide-tip-wrap')) {
        window.DrillTooltips?.initGuideTooltips({ selector: '.stt-guide-standalone .p82-guide-tip-wrap' });
    }
}

// Practice 8.1 Copy: page-owned recording keys and results.
const headers81 = {
    0: 'Practice 8.1 — Drill 1: Nounが、すき ↔ Verbのが、すき — Noun vs. Verb＋の',
    1: 'Practice 8.1 — Drill 2: Verbのが、すき ↔ きらい？ — すき／きらい',
    2: 'Practice 8.1 — Drill 3: Verbのが、じょうず ↔ にがて — じょうず／にがて',
    3: 'Practice 8.1 — Drill 4: Degrees of Intensity — ぜんぜん～すき',
    4: 'Practice 8.1 — Drill 5: Compare じょうず・とくい・へた・にがて — じょうず／とくい／へた／にがて'
};

const copyRows81 = [
    compareActions.map((_,i)=>['noun','action'].map(part=>({id:`compare-${i}-${part}`}))),
    selfActions.map((_,i)=>[
        {id:`self-${i}-question`,question:true,kind:'Q'},
        ...['yes','no'].map(answer=>({id:`self-${i}-response`,qa:'response',answer,kind:'A'}))
    ]),
    people.map((_,i)=>['good','difficult'].map(adjective=>({id:`people-${i}`,selectKind:'ability',adjective}))),
    degreeLevels.map((_,i)=>degreeActions.map(({actionId:activity})=>({id:`degree-${i}`,selectKind:'activity',activity}))),
    comparisonOrder.map(i=>comparisons[i].options.map(adjective=>({
        id:`comparison-${i}-${adjective}`, comparison:true, quizChoice:adjective, kind:comparisons[i].impressionWords[adjective]
    })))
].map(cards=>cards.flatMap((rows,index)=>rows.map(row=>({...row,key:keyFor(row),number:index+1}))));
function savedTranscript(entry) {
    // Check content independently of the selected or stored speech style.
    return !entry?.audioOnly&&typeof entry?.raw==='string'&&normalize(entry.raw,'informal',true)?entry.raw:'';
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
function entriesFor81(si) {
    const entries=[];
    for(const row of copyRows81[si]){
        const entry=saved.get(row.key);
        const raw=savedTranscript(entry);
        if(!raw)continue;
        const status=savedStatus(entry);
        const mark={accepted:'✅',incomplete:'👣',mismatch:'🔥'}[status];
        const diff=status==='mismatch'?findDiff(raw,entry.refs||[],entry.style,entry.question??row.question):null;
        const prefix=row.kind?row.kind+': ':'';
        entries.push(`${row.number}. ${prefix}${mark} ${copyRawWithMissingMarkers(raw,diff)}`);
    }
    return entries;
}

function updateCopyButtons81() {
    document.querySelectorAll('.p81-copy-area').forEach(area => {
        const button = area.querySelector('.p81-copy-button');
        if (!button) return;
        const si = Number(area.dataset.drillIndex);
        const hasOwnResult = copyRows81[si].some(row=>savedTranscript(saved.get(row.key)));
        const busy = Boolean(session || preparing);
        button.disabled = busy || !hasOwnResult;
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    });
}

function mountCopyAreas81() {
    const root = $('drill1Container');
    if (!root) return;

    [0, 1, 2, 3, 4].forEach(si => {
        const group = document.getElementById('drill' + (si + 1));
        if (!group) return;
        const cards = group.querySelectorAll(':scope > .drill-row');
        const lastCard = [...cards].at(-1);
        if (!lastCard) return;

        let area = group.querySelector(`:scope > .p81-copy-area[data-drill-index="${si}"]`);
        if (!area) {
            area = document.createElement('div');
            area.className = 'p81-copy-area';
            area.dataset.drillIndex = String(si);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'example-button p81-copy-button';
            button.dataset.keepPlayback='true';
            button.innerHTML = window.FluentIcons.markup('clipboard', 20, 'p81-copy-icon') + '<span>Copy my sentences</span>';

            const help = document.createElement('span');
            help.className = 'p81-copy-help';
            help.textContent = 'Copy your drill results to review or share.';

            let timer = null;
            button.addEventListener('click', async () => {
                if (session || preparing) return;
                const entries = entriesFor81(si);
                if (!entries.length) return;
                const now = new Date();
                const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const blocks=[];
                for(let index=0;index<=si;index++){
                    const rows=index===si?entries:entriesFor81(index);
                    if(rows.length)blocks.push(headers81[index]+' — '+date+'\n'+rows.join('\n'));
                }
                const labelSpan = button.querySelector('span');
                try {
                    await navigator.clipboard.writeText(blocks.join('\n\n'));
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

        group.querySelectorAll(`:scope > .p81-copy-area[data-drill-index="${si}"]`).forEach(other => {
            if (other !== area) other.remove();
        });

        if (lastCard.nextElementSibling !== area) {
            lastCard.after(area);
        }
    });

    updateCopyButtons81();
}

const p81BaseRender = render;
render = function(...args) {
    const result = p81BaseRender.apply(this, args);
    mountCopyAreas81();
    return result;
};

const p81BaseSync = sync;
sync = function(...args) {
    const result = p81BaseSync.apply(this, args);
    updateCopyButtons81();
    return result;
};

const p81BaseShowResult = showResult;
showResult = function(...args) {
    const result = p81BaseShowResult.apply(this, args);
    updateCopyButtons81();
    return result;
};

window.practice81State = { saved, sections, sync, render, choices, P81_TRANSLATIONS, translationKeyFor, translationManager };

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
DrillAudio.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;if(session){session.discard=true;session.stop('',true);}}});
window.addEventListener('resize',()=>{if(!session&&!preparing)measureCues();fitActivityPickers();});
document.addEventListener('scroll',fitActivityPickers,{capture:true,passive:true});
document.fonts.ready.then(measureCues);
})();
