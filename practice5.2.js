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
// P5.2 sentence translations: [key, English, German, Italian, French, Spanish].
const P52_TRANSLATIONS=Object.fromEntries([
 ['p52-ex1-present','Today, there is no time.','Heute habe ich keine Zeit.','Oggi non ho tempo.','Aujourd’hui, je n’ai pas le temps.','Hoy no tengo tiempo.'],
 ['p52-ex1-past','Yesterday, too, there was no time.','Gestern hatte ich auch keine Zeit.','Anche ieri non ho avuto tempo.','Hier non plus, je n’avais pas le temps.','Ayer tampoco tuve tiempo.'],
 ['p52-ex2-q','Was the ramen delicious?','War die Ramen-Suppe lecker?','Il ramen era buono?','Les ramen étaient-ils bons ?','¿Estaba rico el ramen?'],
 ['p52-ex2-y','Yes, it was delicious.','Ja, es war lecker.','Sì, era buono.','Oui, c’était bon.','Sí, estaba rico.'],
 ['p52-ex2-n','No, it was not delicious.','Nein, es war nicht lecker.','No, non era buono.','Non, ce n’était pas bon.','No, no estaba rico.'],
 ['p52-ex3-present','I am bad at cooking.','Ich kann nicht gut kochen.','Non sono bravo a cucinare.','Je ne suis pas doué pour cuisiner.','No se me da bien cocinar.'],
 ['p52-ex3-past','When I was a child, I was bad at cooking.','Als Kind konnte ich nicht gut kochen.','Da bambino non ero bravo a cucinare.','Quand j’étais enfant, je n’étais pas doué pour cuisiner.','De niño no se me daba bien cocinar.'],
 ['p52-ex4-q','Were you bad at video games as a child?','Warst du als Kind schlecht in Videospielen?','Da bambino eri scarso ai videogiochi?','Tu étais mauvais aux jeux vidéo quand tu étais enfant ?','¿Se te daban mal los videojuegos de niño?'],
 ['p52-ex4-y','Yes, I was.','Ja, das war ich.','Sì, lo ero.','Oui, je l’étais.','Sí, se me daban mal.'],
 ['p52-ex4-n','No, I was not.','Nein, das war ich nicht.','No, non lo ero.','Non, je ne l’étais pas.','No, no se me daban mal.'],
 ['p52-ex5','That bread was not bad. It was delicious.','Das Brot war nicht schlecht. Es war lecker.','Quel pane non era cattivo. Era buono.','Ce pain n’était pas mauvais. Il était bon.','Ese pan no estaba malo. Estaba rico.'],
 ['p52-ex6-q','Was the park beautiful?','War der Park schön?','Il parco era bello?','Le parc était-il beau ?','¿Era bonito el parque?'],
 ['p52-ex6-y','Yes, it was.','Ja, das war er.','Sì, lo era.','Oui, il l’était.','Sí, lo era.'],
 ['p52-ex6-n','No, it was not.','Nein, das war er nicht.','No, non lo era.','Non, il ne l’était pas.','No, no lo era.'],
 ['p52-d1-1a','The weather is good today.','Heute ist das Wetter schön.','Oggi il tempo è bello.','Aujourd’hui, il fait beau.','Hoy hace buen tiempo.'],
 ['p52-d1-1b','The weather was good yesterday.','Gestern war das Wetter schön.','Ieri il tempo era bello.','Hier, il faisait beau.','Ayer hizo buen tiempo.'],
 ['p52-d1-2a','I want a new smartphone now.','Ich möchte jetzt ein neues Smartphone.','Adesso voglio un nuovo smartphone.','Je veux un nouveau smartphone maintenant.','Ahora quiero un teléfono nuevo.'],
 ['p52-d1-2b','I wanted a new computer last year.','Letztes Jahr wollte ich einen neuen Computer.','L’anno scorso volevo un nuovo computer.','L’année dernière, je voulais un nouvel ordinateur.','El año pasado quería un ordenador nuevo.'],
 ['p52-d1-3a','There are many people at Christmas.','Zu Weihnachten sind viele Leute da.','A Natale ci sono molte persone.','À Noël, il y a beaucoup de monde.','En Navidad hay mucha gente.'],
 ['p52-d1-3b','There were many people last year, too.','Letztes Jahr waren auch viele Leute da.','Anche l’anno scorso c’erano molte persone.','L’année dernière aussi, il y avait beaucoup de monde.','El año pasado también había mucha gente.'],
 ['p52-d1-4a','There are few days off this month.','Diesen Monat gibt es nur wenige freie Tage.','Questo mese ci sono pochi giorni liberi.','Ce mois-ci, il y a peu de jours de congé.','Este mes hay pocos días libres.'],
 ['p52-d1-4b','There were few days off last month.','Letzten Monat gab es nur wenige freie Tage.','Il mese scorso ci sono stati pochi giorni liberi.','Le mois dernier, il y avait peu de jours de congé.','El mes pasado hubo pocos días libres.'],
 ['p52-d1-5a','There are no classes this week.','Diese Woche gibt es keinen Unterricht.','Questa settimana non ci sono lezioni.','Cette semaine, il n’y a pas cours.','Esta semana no hay clases.'],
 ['p52-d1-5b','There were no classes last week.','Letzte Woche gab es keinen Unterricht.','La settimana scorsa non ci sono state lezioni.','La semaine dernière, il n’y avait pas cours.','La semana pasada no hubo clases.'],
 ['p52-d2-1-q','Was March cold?','War es im März kalt?','A marzo faceva freddo?','Est-ce qu’il faisait froid en mars ?','¿Hizo frío en marzo?'],
 ['p52-d2-1-a-yes','Yes, it was cold.','Ja, es war kalt.','Sì, faceva freddo.','Oui, il faisait froid.','Sí, hizo frío.'],
 ['p52-d2-1-a-no','No, it was not cold.','Nein, es war nicht kalt.','No, non faceva freddo.','Non, il ne faisait pas froid.','No, no hizo frío.'],
 ['p52-d2-2-q','Was April warm?','War es im April warm?','Ad aprile faceva caldo?','Est-ce qu’il faisait doux en avril ?','¿Hizo calor en abril?'],
 ['p52-d2-2-a-yes','Yes, it was warm.','Ja, es war warm.','Sì, faceva caldo.','Oui, il faisait doux.','Sí, hizo calor.'],
 ['p52-d2-2-a-no','No, it was not warm.','Nein, es war nicht warm.','No, non faceva caldo.','Non, il ne faisait pas doux.','No, no hizo calor.'],
 ['p52-d2-3-q','Was August hot?','War es im August heiß?','Ad agosto faceva caldo?','Est-ce qu’il faisait chaud en août ?','¿Hizo calor en agosto?'],
 ['p52-d2-3-a-yes','Yes, it was hot.','Ja, es war heiß.','Sì, faceva caldo.','Oui, il faisait chaud.','Sí, hizo calor.'],
 ['p52-d2-3-a-no','No, it was not hot.','Nein, es war nicht heiß.','No, non faceva caldo.','Non, il ne faisait pas chaud.','No, no hizo calor.'],
 ['p52-d2-4-q','Was September cool?','War es im September kühl?','A settembre era fresco?','Est-ce qu’il faisait frais en septembre ?','¿Hizo fresco en septiembre?'],
 ['p52-d2-4-a-yes','Yes, it was cool.','Ja, es war kühl.','Sì, era fresco.','Oui, il faisait frais.','Sí, hizo fresco.'],
 ['p52-d2-4-a-no','No, it was not cool.','Nein, es war nicht kühl.','No, non era fresco.','Non, il ne faisait pas frais.','No, no hizo fresco.'],
 ['p52-d3-1a','I feel confident in cleaning.','Beim Putzen fühle ich mich sicher.','Mi sento sicuro nelle pulizie.','Je me sens à l’aise pour faire le ménage.','Me siento seguro limpiando.'],
 ['p52-d3-1b','When I was a child, I felt confident in cleaning.','Als Kind fühlte ich mich beim Putzen sicher.','Da bambino mi sentivo sicuro nelle pulizie.','Quand j’étais enfant, je me sentais à l’aise pour faire le ménage.','De niño me sentía seguro limpiando.'],
 ['p52-d3-2a','I am not comfortable with exercise.','Ich fühle mich beim Sport nicht sicher.','Non mi sento a mio agio con l’esercizio fisico.','Je ne suis pas à l’aise avec le sport.','No me siento cómodo haciendo ejercicio.'],
 ['p52-d3-2b','When I was a child, I was not comfortable with exercise.','Als Kind fühlte ich mich beim Sport nicht sicher.','Da bambino non mi sentivo a mio agio con l’esercizio fisico.','Quand j’étais enfant, je n’étais pas à l’aise avec le sport.','De niño no me sentía cómodo haciendo ejercicio.'],
 ['p52-d3-3a','I dislike studying.','Ich lerne nicht gern.','Non mi piace studiare.','Je n’aime pas étudier.','No me gusta estudiar.'],
 ['p52-d3-3b','When I was a child, I disliked studying.','Als Kind lernte ich nicht gern.','Da bambino non mi piaceva studiare.','Quand j’étais enfant, je n’aimais pas étudier.','De niño no me gustaba estudiar.'],
 ['p52-d3-4a','I like homework.','Ich mache gern Hausaufgaben.','Mi piacciono i compiti.','J’aime les devoirs.','Me gustan los deberes.'],
 ['p52-d3-4b','When I was a child, I liked homework.','Als Kind machte ich gern Hausaufgaben.','Da bambino mi piacevano i compiti.','Quand j’étais enfant, j’aimais les devoirs.','De niño me gustaban los deberes.'],
 ['p52-d4-1-q','Were you confident in tests as a child?','Warst du als Kind selbstbewusst bei Tests?','Da bambino ti sentivi sicuro durante i test?','Tu étais confiant pendant les tests quand tu étais enfant ?','¿Tenías confianza en los exámenes de niño?'],
 ['p52-d4-1-a-yes','Yes, I was confident.','Ja, ich war selbstbewusst.','Sì, mi sentivo sicuro.','Oui, j’étais confiant.','Sí, tenía confianza.'],
 ['p52-d4-1-a-no','No, I was not confident.','Nein, ich war nicht selbstbewusst.','No, non mi sentivo sicuro.','Non, je n’étais pas confiant.','No, no tenía confianza.'],
 ['p52-d4-2-q','Were you comfortable with sports as a child?','Fühltest du dich als Kind beim Sport wohl?','Da bambino ti sentivi a tuo agio con lo sport?','Tu étais à l’aise avec le sport quand tu étais enfant ?','¿Te sentías cómodo con los deportes de niño?'],
 ['p52-d4-2-a-yes','Yes, I was comfortable with them.','Ja, ich fühlte mich damit wohl.','Sì, mi sentivo a mio agio.','Oui, j’étais à l’aise.','Sí, me sentía cómodo.'],
 ['p52-d4-2-a-no','No, I was not comfortable with them.','Nein, ich fühlte mich damit nicht wohl.','No, non mi sentivo a mio agio.','Non, je n’étais pas à l’aise.','No, no me sentía cómodo.'],
 ['p52-d4-3-q','Did you dislike vegetables as a child?','Mochtest du als Kind kein Gemüse?','Da bambino non ti piacevano le verdure?','Tu n’aimais pas les légumes quand tu étais enfant ?','¿No te gustaban las verduras de niño?'],
 ['p52-d4-3-a-yes','Yes, I disliked them.','Ja, ich mochte sie nicht.','Sì, non mi piacevano.','Oui, je ne les aimais pas.','Sí, no me gustaban.'],
 ['p52-d4-3-a-no','No, I did not dislike them.','Nein, ich mochte sie.','No, mi piacevano.','Non, je les aimais bien.','No, sí me gustaban.'],
 ['p52-d4-4-q','Did you like cola as a child?','Mochtest du als Kind Cola?','Da bambino ti piaceva la cola?','Tu aimais le cola quand tu étais enfant ?','¿Te gustaba la cola de niño?'],
 ['p52-d4-4-a-yes','Yes, I liked it.','Ja, ich mochte sie.','Sì, mi piaceva.','Oui, je l’aimais bien.','Sí, me gustaba.'],
 ['p52-d4-4-a-no','No, I did not like it.','Nein, ich mochte sie nicht.','No, non mi piaceva.','Non, je ne l’aimais pas.','No, no me gustaba.'],
 ['p52-d5-1','That coffee was not sweet. It was bitter.','Der Kaffee war nicht süß. Er war bitter.','Quel caffè non era dolce. Era amaro.','Ce café n’était pas sucré. Il était amer.','Ese café no estaba dulce. Estaba amargo.'],
 ['p52-d5-2','That curry was not spicy. It was sweet.','Das Curry war nicht scharf. Es war süß.','Quel curry non era piccante. Era dolce.','Ce curry n’était pas épicé. Il était sucré.','Ese curry no estaba picante. Estaba dulce.'],
 ['p52-d5-3','That apple was not delicious. It was sour.','Der Apfel war nicht lecker. Er war sauer.','Quella mela non era buona. Era aspra.','Cette pomme n’était pas bonne. Elle était acide.','Esa manzana no estaba rica. Estaba ácida.'],
 ['p52-d5-4','The rice cracker was not sweet. It was salty.','Der Reiscracker war nicht süß. Er war salzig.','Quel cracker di riso non era dolce. Era salato.','Ce cracker de riz n’était pas sucré. Il était salé.','Esa galleta de arroz no estaba dulce. Estaba salada.'],
 ['p52-d6-1-q','Was that company famous?','War diese Firma berühmt?','Quell’azienda era famosa?','Cette entreprise était-elle célèbre ?','¿Era famosa esa empresa?'],
 ['p52-d6-1-a-yes','Yes, it was famous.','Ja, sie war berühmt.','Sì, era famosa.','Oui, elle était célèbre.','Sí, era famosa.'],
 ['p52-d6-1-a-no','No, it was not famous.','Nein, sie war nicht berühmt.','No, non era famosa.','Non, elle n’était pas célèbre.','No, no era famosa.'],
 ['p52-d6-2-q','Was the explanation polite?','War die Erklärung höflich?','La spiegazione era cortese?','L’explication était-elle polie ?','¿Fue educada la explicación?'],
 ['p52-d6-2-a-yes','Yes, it was polite.','Ja, sie war höflich.','Sì, era cortese.','Oui, elle était polie.','Sí, fue educada.'],
 ['p52-d6-2-a-no','No, it was not polite.','Nein, sie war nicht höflich.','No, non era cortese.','Non, elle n’était pas polie.','No, no fue educada.'],
 ['p52-d6-3-q','Was the shop clerk rude?','War der Verkäufer unhöflich?','Il commesso era scortese?','Le vendeur était-il impoli ?','¿Fue grosero el dependiente?'],
 ['p52-d6-3-a-yes','Yes, the clerk was rude.','Ja, der Verkäufer war unhöflich.','Sì, il commesso era scortese.','Oui, le vendeur était impoli.','Sí, el dependiente fue grosero.'],
 ['p52-d6-3-a-no','No, the clerk was not rude.','Nein, der Verkäufer war nicht unhöflich.','No, il commesso non era scortese.','Non, le vendeur n’était pas impoli.','No, el dependiente no fue grosero.'],
 ['p52-d6-4-q','Did you dislike fish?','Mochtest du keinen Fisch?','Non ti piaceva il pesce?','Tu n’aimais pas le poisson ?','¿No te gustaba el pescado?'],
 ['p52-d6-4-a-yes','Yes, I disliked fish.','Ja, ich mochte Fisch nicht.','Sì, non mi piaceva il pesce.','Oui, je n’aimais pas le poisson.','Sí, no me gustaba el pescado.'],
 ['p52-d6-4-a-no','No, I did not dislike fish.','Nein, ich mochte Fisch.','No, mi piaceva il pesce.','Non, j’aimais le poisson.','No, sí me gustaba el pescado.'],
 ['p52-d6-5-q','Were you confident in kanji?','Warst du sicher im Umgang mit Kanji?','Ti sentivi sicuro con i kanji?','Tu étais confiant en kanji ?','¿Tenías confianza con los kanji?'],
 ['p52-d6-5-a-yes','Yes, I was confident in kanji.','Ja, ich war sicher im Umgang mit Kanji.','Sì, mi sentivo sicuro con i kanji.','Oui, j’étais confiant en kanji.','Sí, tenía confianza con los kanji.'],
 ['p52-d6-5-a-no','No, I was not confident in kanji.','Nein, ich war nicht sicher im Umgang mit Kanji.','No, non mi sentivo sicuro con i kanji.','Non, je n’étais pas confiant en kanji.','No, no tenía confianza con los kanji.']
].map(([key,en,de,it,fr,es])=>[key,{en,de,it,fr,es}]));
function translationFor(key,language,alternateKey){return P52_TRANSLATIONS[key]?.[language]||P52_TRANSLATIONS[alternateKey]?.[language]||P00_TRANSLATIONS[key]?.[language]||P00_TRANSLATIONS[alternateKey]?.[language]||'';}
let translationLanguage='en';
const translationControls=new Set(),translationEligible=new Set();
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null,playButton=null;
const views=new Map(),saved=new Map(),choices=new Map();
const words={};
function W(id,kanji,hira,romaji,meaning,cue,english,suffix='') {
    words[id]={kanji,hira,romaji,meaning,cue:cue||kanji,english:english||meaning.replace(/^to\s+/,'').split(';')[0].trim(),suffix};
    STTDisplay.register(kanji,hira,meaning);
    if(cue&&cue!==kanji)STTDisplay.register(cue,hira,meaning);
    if(suffix)STTDisplay.register(kanji+suffix,hira+suffix,meaning);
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
W('atsui','あつい','あつい','atsui','hot');
W('atatakai','あたたかい','あたたかい','atatakai','warm');
W('sonotoki','その時','そのとき','sono toki','at that time');
W('sabishii','さびしい','さびしい','sabishii','lonely');
W('tanoshii','たのしい','たのしい','tanoshii','fun; enjoyable');
W('sore','それ','それ','sore','that');
W('donna','どんな','どんな','donna','what kind of');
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
W('omoshiroi','おもしろい','おもしろい','omoshiroi','interesting; funny');
W('tsumaranai','つまらない','つまらない','tsumaranai','boring');
W('jitensha','自転車','じてんしゃ','jitensha','bicycle','じてんしゃ');
W('karui','軽い','かるい','karui','light','かるい');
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
 ['一月','いちがつ'],['二月','にがつ'],['三月','さんがつ'],['四月','しがつ'],['五月','ごがつ'],['六月','ろくがつ'],['七月','しちがつ'],['八月','はちがつ'],['九月','くがつ'],['十月','じゅうがつ'],['十一月','じゅういちがつ'],['十二月','じゅうにがつ'],['昨日','きのう'],['先月','せんげつ'],['先週','せんしゅう'],['今週','こんしゅう'],['今月','こんげつ'],['時間','じかん'],['授業','じゅぎょう'],['新しい','あたらしい'],['去年','きょねん'],['天気','てんき'],['子供','こども'],['料理','りょうり'],['掃除','そうじ'],['得意','とくい'],['運動','うんどう'],['苦手','にがて'],['勉強','べんきょう'],['嫌い','きらい'],['宿題','しゅくだい'],['好き','すき'],['寒くなかった','さむくなかった'],['寒かった','さむかった'],['寒い','さむい'],['暖かくなかった','あたたかくなかった'],['暖かかった','あたたかかった'],['温かかった','あたたかかった'],['暖かい','あたたかい'],['暑くなかった','あつくなかった'],['暑かった','あつかった'],['暑い','あつい'],['涼しくなかった','すずしくなかった'],['涼しかった','すずしかった'],['涼しい','すずしい'],['甘くなかった','あまくなかった'],['甘かった','あまかった'],['甘く','あまく'],['苦かった','にがかった'],['辛くなかった','からくなかった'],['辛かった','からかった'],['辛く','からく'],['おいしくなかった','おいしくなかった'],['酸っぱかった','すっぱかった'],['しょっぱかった','しょっぱかった'],['下手','へた'],['野菜','やさい'],['会社','かいしゃ'],['有名','ゆうめい'],['説明','せつめい'],['丁寧','ていねい'],['店員さん','てんいんさん'],['失礼','しつれい'],['漢字','かんじ'],['公園','こうえん'],['きれい','きれい'],['酸っぱい','すっぱい'],['甘い','あまい'],['苦い','にがい'],['辛い','からい'],['しょっぱい','しょっぱい'],['多い','おおい'],['少ない','すくない'],['人','ひと'],['休み','やすみ'],['今','いま'],['今日','きょう'],['スマホ','すまほ'],['パソコン','ぱそこん'],['ラーメン','らーめん'],['コーヒー','こーひー'],['リンゴ','りんご'],['コーラ','こーら'],['パン','ぱん'],['ビデオゲーム','びでおげーむ'],['テスト','てすと'],['スポーツ','すぽーつ'],['せんべい','せんべい'],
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
W('p52-kyou','今日','きょう','kyō','today');
W('p52-kinou','昨日','きのう','kinō','yesterday','きのう');
W('p52-tenki','天気','てんき','tenki','weather');
W('p52-ii','いい','いい','ii','good');
W('p52-ima','今','いま','ima','now','いま');
W('p52-atarashii','新しい','あたらしい','atarashii','new','あたらしい');
W('p52-sumaho','スマホ','すまほ','sumaho','smartphone');
W('p52-new-sumaho','新しいスマホ','あたらしいすまほ','atarashii sumaho','new smartphone','あたらしい スマホ');
W('p52-new-pasokon','新しいパソコン','あたらしいぱそこん','atarashii pasokon','new computer','あたらしい パソコン');
W('p52-kyonen','去年','きょねん','kyonen','last year','きょねん');
W('p52-pasokon','パソコン','ぱそこん','pasokon','computer');
W('p52-hoshii','ほしい','ほしい','hoshii','want');
W('p52-christmas','クリスマス','くりすます','kurisumasu','Christmas');
W('p52-hito','人','ひと','hito','person');
W('p52-ooi','多い','おおい','ōi','many','おおい');
W('p52-kongetsu','今月','こんげつ','kongetsu','this month');
W('p52-jikan','時間','じかん','jikan','time','じかん');
W('p52-sengetsu','先月','せんげつ','sengetsu','last month','せんげつ');
W('p52-sakana','魚','さかな','sakana','fish','さかな');
W('p52-yasumi','休み','やすみ','yasumi','day off','やすみ');
W('p52-sukunai','少ない','すくない','sukunai','few','すくない');
W('p52-konshuu','今週','こんしゅう','konshū','this week','こんしゅう');
W('p52-senshuu','先週','せんしゅう','senshū','last week','せんしゅう');
W('p52-jugyou','授業','じゅぎょう','jugyō','class','じゅぎょう');
W('p52-nai','ない','ない','nai','there is not');
W('p52-march','三月','さんがつ','sangatsu','March');
W('p52-april','四月','しがつ','shigatsu','April');
W('p52-august','八月','はちがつ','hachigatsu','August');
W('p52-september','九月','くがつ','kugatsu','September');
W('p52-samui','寒い','さむい','samui','cold','さむい');
W('p52-atatakai','暖かい','あたたかい','atatakai','warm','あたたかい');
W('p52-atsui','暑い','あつい','atsui','hot','あつい');
W('p52-suzushii','涼しい','すずしい','suzushii','cool','すずしい');
W('p52-ramen','ラーメン','らーめん','rāmen','ramen');
W('p52-oishii','おいしい','おいしい','oishii','delicious');
W('p52-ryouri','料理','りょうり','ryōri','cooking','りょうり');
W('p52-heta','下手','へた','heta','poor at','へた');
W('p52-kodomo','子供','こども','kodomo','child','こども');
W('p52-kodomo-koro','子供のころ','こどものころ','kodomo no koro','childhood','こどものころ');
W('p52-koro','ころ','ころ','koro','time/period');
W('p52-souji','掃除','そうじ','sōji','cleaning','そうじ');
W('p52-tokui','得意','とくい','tokui','confident in','とくい','confident in');
W('p52-undou','運動','うんどう','undō','exercise','うんどう');
W('p52-nigate','苦手','にがて','nigate','not comfortable','にがて','not comfortable');
W('p52-benkyou','勉強','べんきょう','benkyō','study','べんきょう');
W('p52-kirai','嫌い','きらい','kirai','dislike','きらい');
W('p52-shukudai','宿題','しゅくだい','shukudai','homework','しゅくだい');
W('p52-suki','好き','すき','suki','like','すき');
W('p52-game','ビデオゲーム','びでおげーむ','bideo gēmu','video game');
W('p52-test','テスト','テスト','tesuto','test','テスト');
W('p52-sports','スポーツ','スポーツ','supōtsu','sports','スポーツ');
W('p52-yasai','野菜','やさい','yasai','vegetables','やさい');
W('p52-cola','コーラ','こーら','kōra','cola');
W('p52-bread','パン','ぱん','pan','bread');
W('p52-mazui','まずい','まずい','mazui','bad-tasting');
W('p52-coffee','コーヒー','こーひー','kōhī','coffee');
W('p52-amai','甘い','あまい','amai','sweet');
W('p52-nigai','苦い','にがい','nigai','bitter');
W('p52-curry','カレー','かれー','karē','curry');
W('p52-karai','辛い','からい','karai','spicy');
W('p52-apple','リンゴ','りんご','ringo','apple');
W('p52-suppai','酸っぱい','すっぱい','suppai','sour');
W('p52-senbei','せんべい','せんべい','senbei','rice cracker');
W('p52-shoppai','しょっぱい','しょっぱい','shoppai','salty');
W('p52-park','公園','こうえん','kōen','park','こうえん');
W('p52-kirei','きれい','きれい','kirei','beautiful/clean');
W('p52-company','会社','かいしゃ','kaisha','company','かいしゃ');
W('p52-sono','その','その','sono','that','その');
W('p52-sono-company','その会社','そのかいしゃ','sono kaisha','that company','そのかいしゃ');
W('p52-yuumei','有名','ゆうめい','yūmei','famous','ゆうめい');
W('p52-setsumei','説明','せつめい','setsumei','explanation','せつめい');
W('p52-teinei','丁寧','ていねい','teinei','polite','ていねい');
W('p52-tenin','店員','てんいん','tenin','shop clerk','てんいん','shop clerk','さん');
W('p52-shitsurei','失礼','しつれい','shitsurei','rude','しつれい');
W('p52-kanji','漢字','かんじ','kanji','kanji','かんじ');

const P52_MODE=true;
function p52InformalModel(spec,source=spec?.model){
 let text=String(source||'');
 if(!text)return text;
 const question=Boolean(spec?.question||spec?.qa==='question');
 if(question){
  text=text.replace(/でしたか[。？]?$/u,'だったか？').replace(/ですか[。？]?$/u,'か？');
 }else{
  text=text.replace(/じゃなかったです。/gu,'じゃなかった。').replace(/でした。/gu,'だった。');
  if(spec?.id==='p52-ex3-present'||/^p52-d3-\d+a$/u.test(spec?.id||''))text=text.replace(/です。/gu,'だ。');
  else text=text.replace(/です。/gu,'。');
 }
 if(spec?.responsePolarity||spec?.answer==='yes'||spec?.answer==='no')text=text.replace(/^(?:はい|いいえ)、/u,'');
 return text;
}
function p52CasualModel(spec,source=spec?.model){
 let text=p52InformalModel(spec,source);
 if(!text)return text;
 if(spec?.question||spec?.qa==='question')return text.replace(/か(?=？)/gu,'');
 text=text.replace(/。/gu,'よ。');
 const polarity=spec?.responsePolarity||(spec?.answer==='yes'?'yes':spec?.answer==='no'?'no':'');
 if(polarity)text=(polarity==='yes'?'うん、':'ううん、')+text;
 return text;
}
function p52CasualAnswerCandidates(spec,source){
 const transformed=source.map(candidate=>p52CasualModel(spec,candidate));
 if(spec.question)return [...new Set(transformed.filter(Boolean))];
 const particleVariants=text=>{
  let variants=[''];
  for(const clause of text.match(/[^。]*。|[^。]+$/gu)||[]){
   const ending=clause.endsWith('よ。');
   const body=ending?clause.slice(0,-2):clause;
   const endings=ending?['','よ','ね','よね']:[''];
   variants=variants.flatMap(prefix=>endings.map(particle=>prefix+body+particle+(clause.endsWith('。')?'。':'')));
  }
  return variants;
 };
 const responses=spec.responsePolarity==='yes'||spec.answer==='yes'?['','うん、']:
  spec.responsePolarity==='no'||spec.answer==='no'?['','ううん、','いや、']:[''];
 return [...new Set(transformed.flatMap(text=>particleVariants(text).flatMap(body=>responses.map(lead=>lead+body))).filter(Boolean))];
}
const sections=[
 {title:'Drill 1: い-Adjectives — Past Affirmative',instruction:'Notice how 〜い changes to 〜かった, and pay attention to using が before these adjectives.',examples:[
  {id:'p52-ex1-present',p53Ex:'dr8-fixed',tense:'present',cueIds:['p52-kyou','p52-jikan','p52-nai'],model:'今日は、時間がないです。',highlight:'ない',gaTip:'Certain い-adjectives that express existence, quantity, or desire use が instead of は.'},
  {id:'p52-ex1-past',p53Ex:'dr8-fixed',tense:'past',cueIds:['p52-kinou','p52-jikan','p52-nai'],model:'昨日も、時間がなかったです。',highlight:'なかった',gaTip:'Certain い-adjectives that express existence, quantity, or desire use が instead of は.'}],cards:[
  [{id:'p52-d1-1a',cueIds:['p52-kyou','p52-tenki','p52-ii'],model:'今日は、天気がいいです。',answerRule:{type:'exact',accepted:['今日は、天気がいいです。']}},{id:'p52-d1-1b',cueIds:['p52-kinou','p52-tenki','p52-ii'],model:'昨日は、天気がよかったです。',answerRule:{type:'exact',accepted:['昨日は、天気がよかったです。']}}],
  [{id:'p52-d1-2a',cueIds:['p52-ima','p52-new-sumaho','p52-hoshii'],model:'今、新しいスマホがほしいです。',answerRule:{type:'exact',accepted:['今、新しいスマホがほしいです。']}},{id:'p52-d1-2b',cueIds:['p52-kyonen','p52-new-pasokon','p52-hoshii'],model:'去年、新しいパソコンがほしかったです。',answerRule:{type:'exact',accepted:['去年、新しいパソコンがほしかったです。']}}],
  [{id:'p52-d1-3a',cueIds:['p52-christmas','p52-hito','p52-ooi'],model:'クリスマスは、人が多いです。',answerRule:{type:'exact',accepted:['クリスマスは、人が多いです。']}},{id:'p52-d1-3b',cueIds:['p52-kyonen','p52-hito','p52-ooi'],model:'去年も、人が多かったです。',answerRule:{type:'exact',accepted:['去年も、人が多かったです。']}}],
  [{id:'p52-d1-4a',cueIds:['p52-kongetsu','p52-yasumi','p52-sukunai'],model:'今月は、休みが少ないです。',answerRule:{type:'exact',accepted:['今月は、休みが少ないです。']}},{id:'p52-d1-4b',cueIds:['p52-sengetsu','p52-yasumi','p52-sukunai'],model:'先月は、休みが少なかったです。',answerRule:{type:'exact',accepted:['先月は、休みが少なかったです。']}}],
  [{id:'p52-d1-5a',cueIds:['p52-konshuu','p52-jugyou','p52-nai'],model:'今週は、授業がないです。',answerRule:{type:'exact',accepted:['今週は、授業がないです。']}},{id:'p52-d1-5b',cueIds:['p52-senshuu','p52-jugyou','p52-nai'],model:'先週は、授業がなかったです。',answerRule:{type:'exact',accepted:['先週は、授業がなかったです。']}}]
 ]},
 {title:'Drill 2: い-Adjectives — Past Affirmative and Negative',instruction:'Notice how 〜い changes to 〜かった in both affirmative and negative.',examples:[
  {id:'p52-ex2-q',p53Ex:'dr10-fixed',kind:'Q',qa:'question',question:true,cueIds:['p52-ramen','p52-oishii'],model:'ラーメンは、おいしかったですか。',highlight:'かった'},
  {id:'p52-ex2-y',p53Ex:'dr10-fixed',kind:'A',qa:'response',answer:'yes',model:'はい、おいしかったです。',highlight:'かった'},
  {id:'p52-ex2-n',p53Ex:'dr10-fixed',kind:'',qa:'response',answer:'no',model:'いいえ、おいしくなかったです。',highlight:'なかった'}],cards:[
  ['三月','さんがつ','寒い','さむい','寒かった','寒くなかった'],['四月','しがつ','暖かい','あたたかい','暖かかった','暖かくなかった'],['八月','はちがつ','暑い','あつい','暑かった','暑くなかった'],['九月','くがつ','涼しい','すずしい','涼しかった','涼しくなかった']
 ].map(([month,reading,adj,adjHira,past,negative],i)=>[{id:`p52-d2-${i+1}-q`,kind:'Q',qa:'question',question:true,cueText:`${month} / ${adjHira}`,model:`${month}は、${past}ですか。`,answerRule:{type:'exact',accepted:[`${month}は、${past}ですか。`,...(month==='三月'?[`3月は、${past}ですか。`]:[]),...(month==='四月'?[`4月は、${past}ですか。`,`しがつは、あたたかかったですか。`,`四月は、温かかったですか。`]:[]),...(month==='八月'?[`8月は、${past}ですか。`]:[]),...(month==='九月'?[`9月は、${past}ですか。`]:[]),`${reading}は、${past=== '暖かかった'?'あたたかかった':past=== '寒かった'?'さむかった':past=== '暑かった'?'あつかった':'すずしかった'}ですか。`]}},{id:`p52-d2-${i+1}-a`,kind:'A',qa:'response',yn:true,unselected:true,responseRules:{yes:{model:`はい、${past}です。`,responsePolarity:'yes',answerRule:{type:'exact',accepted:[`はい、${past}です。`,`${past}です。`]}},no:{model:`いいえ、${negative}です。`,responsePolarity:'no',answerRule:{type:'exact',accepted:[`いいえ、${negative}です。`,`${negative}です。`]}}}}])},
 {title:'Drill 3: な-Adjectives — Past Affirmative',instruction:'Notice how the present です changes to the past でした, and pay attention to using が before these adjectives.',examples:[
  {id:'p52-ex3-present',p53Ex:'dr8-fixed',tense:'present',cueIds:['p52-ryouri','p52-heta'],model:'料理が、下手です。',gaTip:'Certain な-adjectives that express ability or preference use が instead of は.'},
  {id:'p52-ex3-past',p53Ex:'dr8-fixed',tense:'past',cueIds:['p52-kodomo-koro','p52-ryouri','p52-heta'],model:'子供のころ、料理が下手でした。',highlight:'でした',gaTip:'Certain な-adjectives that express ability or preference use が instead of は.'}],cards:[
  ['p52-souji','p52-tokui','掃除が、得意です。','子供のころ、掃除が得意でした。'],['p52-undou','p52-nigate','運動が、苦手です。','子供のころ、運動が苦手でした。'],['p52-benkyou','p52-kirai','勉強が、嫌いです。','子供のころ、勉強が嫌いでした。'],['p52-shukudai','p52-suki','宿題が、好きです。','子供のころ、宿題が好きでした。']
 ].map(([noun,adj,pres,past],i)=>[{id:`p52-d3-${i+1}a`,cueIds:[noun,adj],model:pres,answerRule:{type:'exact',accepted:[pres]}},{id:`p52-d3-${i+1}b`,cueIds:['p52-kodomo-koro',noun,adj],model:past,answerRule:{type:'exact',accepted:[past]}}])},
 {title:'Drill 4: な-Adjectives — Past Affirmative and Negative',instruction:'Notice that the affirmative uses でした and the past negative uses じゃなかったです.',examples:[
  {id:'p52-ex4-q',p53Ex:'dr10-fixed',kind:'Q',qa:'question',question:true,cueIds:['p52-kodomo-koro','p52-game','p52-heta'],model:'子供のころ、ビデオゲームが下手でしたか。',highlight:'でした'},
  {id:'p52-ex4-y',p53Ex:'dr10-fixed',kind:'A',qa:'response',answer:'yes',model:'はい、下手でした。',highlight:'でした'},
  {id:'p52-ex4-n',p53Ex:'dr10-fixed',kind:'',qa:'response',answer:'no',model:'いいえ、下手じゃなかったです。',highlight:'なかった'}],cards:[
  ['p52-test','p52-tokui','テスト','得意'],['p52-sports','p52-nigate','スポーツ','苦手'],['p52-yasai','p52-kirai','野菜','嫌い'],['p52-cola','p52-suki','コーラ','好き']
 ].map(([noun,adj,nounText,adjText],i)=>[{id:`p52-d4-${i+1}-q`,kind:'Q',qa:'question',question:true,cueIds:['p52-kodomo-koro',noun,adj],model:`子供のころ、${nounText}が${adjText}でしたか。`,answerRule:{type:'exact',accepted:[`子供のころ、${nounText}が${adjText}でしたか。`]}},{id:`p52-d4-${i+1}-a`,kind:'A',qa:'response',yn:true,unselected:true,responseRules:{yes:{model:`はい、${adjText}でした。`,responsePolarity:'yes',answerRule:{type:'exact',accepted:[`はい、${adjText}でした。`,`${adjText}でした。`]}},no:{model:`いいえ、${adjText}じゃなかったです。`,responsePolarity:'no',answerRule:{type:'exact',accepted:[`いいえ、${adjText}じゃなかったです。`,`${adjText}じゃなかったです。`]}}}}])},
 {title:'Drill 5: Opposite Taste Pairs',instruction:'Deny the first taste (⊖), then confirm the second in two past-tense sentences.',examples:[{id:'p52-ex5',cueText:'そのパン / まずい⊖ / おいしい',model:'そのパンは、まずくなかったです。おいしかったです。'}],cards:[
  ['p52-coffee','p52-amai','p52-nigai','そのコーヒー','あまい','にがい','あまく','にがかった'],['p52-curry','p52-karai','p52-amai','そのカレー','からい','あまい','からく','あまかった'],['p52-apple','p52-oishii','p52-suppai','そのリンゴ','おいしい','すっぱい','おいしく','すっぱかった'],['p52-senbei','p52-amai','p52-shoppai','せんべい','あまい','しょっぱい','あまく','しょっぱかった']
 ].map(([noun,first,second,nounText,firstText,secondText,negativeStem,pastSecond],i)=>[{id:`p52-d5-${i+1}`,cueText:`${nounText} / ${firstText}⊖ / ${secondText}`,model:`${nounText.replace(' ','')}は、${negativeStem}なかったです。${pastSecond}です。`,answerRule:{type:'exact',accepted:[`${nounText}は、${negativeStem}なかったです。${pastSecond}です。`]}}])},
 {title:'Drill 6: な-Adjectives Ending in い',instruction:'These adjectives end in い but are な-adjectives. Use でした and じゃなかったです, and choose between は and が depending on the adjective.',examples:[
  {id:'p52-ex6-q',p53Ex:'dr10-fixed',kind:'Q',qa:'question',question:true,cueIds:['p52-park','p52-kirei'],model:'公園は、きれいでしたか。'},
  {id:'p52-ex6-y',p53Ex:'dr10-fixed',kind:'A',qa:'response',answer:'yes',model:'はい、きれいでした。'},
  {id:'p52-ex6-n',p53Ex:'dr10-fixed',kind:'',qa:'response',answer:'no',model:'いいえ、きれいじゃなかったです。'}],cards:[
  ['p52-sono-company','p52-yuumei','その会社','有名'],['p52-setsumei','p52-teinei','説明','丁寧'],['p52-tenin','p52-shitsurei','店員さん','失礼'],['p52-sakana','p52-kirai','魚','嫌い'],['p52-kanji','p52-tokui','漢字','得意']
 ].map(([noun,adj,nounText,adjText],i)=>[{id:`p52-d6-${i+1}-q`,kind:'Q',qa:'question',question:true,cueIds:[noun,adj],model:`${nounText}${['p52-sakana','p52-kanji'].includes(noun)?'が':'は'}、${adjText}でしたか。`,answerRule:{type:'exact',accepted:[`${nounText}${['p52-sakana','p52-kanji'].includes(noun)?'が':'は'}、${adjText}でしたか。`]}},{id:`p52-d6-${i+1}-a`,kind:'A',qa:'response',yn:true,unselected:true,responseRules:{yes:{model:`はい、${adjText}でした。`,responsePolarity:'yes',answerRule:{type:'exact',accepted:[`はい、${adjText}でした。`,`${adjText}でした。`]}},no:{model:`いいえ、${adjText}じゃなかったです。`,responsePolarity:'no',answerRule:{type:'exact',accepted:[`いいえ、${adjText}じゃなかったです。`,`${adjText}じゃなかったです。`]}}}}])}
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
 if(P52_MODE&&style==='informal')return p52InformalModel(spec,source);
 if(P52_MODE&&style==='casual')return p52CasualModel(spec,source);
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
 if(P52_MODE&&style==='informal')return p52InformalModel(spec,String(candidate||''));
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
 if(P52_MODE&&style==='casual')return p52CasualAnswerCandidates(spec,source);
 let candidates=source.map(candidate=>styledCandidate(candidate,style,spec));
 if(spec.question&&style==='informal')candidates.push(...candidates.map(value=>P52_MODE?value.replace(/か？$/u,'？'):value+'か'));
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
  const neg=past?'暖かくなかった':'暖かくない';
  const text=style==='formal'?`四月は、${neg}です。`:style==='casual'?`四月は、${neg}よ。`:`四月は、${neg}。`;
  const altNeg=past?'暖かくありませんでした':'暖かくありません';
  const cores=style==='formal'?[`${neg}です`,altNeg]:style==='casual'?[`${neg}よ`,neg]:[neg];
  const accepted=cores.flatMap(c=>[`四月は、${c}。`,`${c}。`]);
  return {text,question:false,accepted,translationKey:`p00-dr7-1:${tense}`};
 }
 if(r.p53==='dr8'){
  const adv=words[r.selectedChoice]?.kanji||'';
  const isNeg=(r.selectedChoice==='amari'||r.selectedChoice==='zenzen');
  const time=past?'その時':'今';
  const core=isNeg?(past?'楽しくなかった':'楽しくない'):(past?'楽しかった':'楽しい');
  const pred=style==='formal'?`${core}です`:style==='casual'?`${core}よ`:core;
  const text=`${time}、${adv}${pred}。`;
  const altPreds=style==='formal'?(isNeg?[`${core}です`,past?'楽しくありませんでした':'楽しくありません']:[`${core}です`]):style==='casual'?[`${core}よ`,core]:[core];
  const accepted=altPreds.flatMap(p=>[`${time}、${adv}${p}。`,`${adv}${p}。`]);
  return {text,question:false,accepted,translationKey:`p00-dr8-1:${tense}`};
 }
 if(r.p53==='dr9-q-bike'){
  const subj=style==='casual'?'それ':'それは';
  const pred=style==='formal'?(past?'どんな自転車でしたか。':'どんな自転車ですか。'):style==='informal'?(past?'どんな自転車だったか？':'どんな自転車か？'):(past?'どんな自転車だった？':'どんな自転車？');
  const text=`${subj}、${pred}`;
  const accepted=style==='formal'
   ?[`それは、${pred}`,`それ、${pred}`,pred]
   :[`それは、${pred}`,`それ、${pred}`,pred,...(style==='informal'?[`それは、${pred.replace(/か(?=？)/u,'')}`,`それ、${pred.replace(/か(?=？)/u,'')}`,pred.replace(/か(?=？)/u,'')]:[])];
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
  const pred=style==='formal'?(past?'どんな部屋でしたか。':'どんな部屋ですか。'):style==='informal'?(past?'どんな部屋だったか？':'どんな部屋か？'):(past?'どんな部屋だった？':'どんな部屋？');
  const text=`${subj}、${pred}`;
  const accepted=style==='formal'
   ?[`それは、${pred}`,`それ、${pred}`,pred]
   :[`それは、${pred}`,`それ、${pred}`,pred,...(style==='informal'?[`それは、${pred.replace(/か(?=？)/u,'')}`,`それ、${pred.replace(/か(?=？)/u,'')}`,pred.replace(/か(?=？)/u,'')]:[])];
  return {text,question:true,accepted,translationKey:`p00-dr9-1-q:${tense}`};
 }
 if(r.p53==='dr9-a'){
  const adj=r.selectedChoice==='kuroi'?'黒い':'暗い';
  const other=r.selectedChoice==='kuroi'?'暗い':'黒い';
  const buildA=(a)=>{
   const pred=style==='formal'?(past?'部屋でした':'部屋です'):style==='casual'?(past?'部屋だったよ':'部屋だよ'):(past?'部屋だった':'部屋だ');
   return `${a}${pred}。`;
  };
  const text=buildA(adj);
  const tail=(a)=>style==='formal'?[`${a}${past?'部屋でした':'部屋です'}`]:style==='casual'?[`${a}${past?'部屋だったよ':'部屋だよ'}`,`${a}${past?'部屋だった':'部屋だ'}`]:[`${a}${past?'部屋だった':'部屋だ'}`];
  const accepted=[...tail(adj),...tail(other)].flatMap(v=>[`${v}。`,`それは、${v}。`,`それ、${v}。`]);
  return {text,question:false,accepted,translationKey:`p00-dr9-1-a:${r.selectedChoice}:${tense}`};
 }
 if(r.p53==='dr10-q'){
  const subj=style==='casual'?'問題':'問題は';
  const p1=style==='formal'?(past?'簡単でしたか。':'簡単ですか。'):style==='informal'?(past?'簡単だったか？':'簡単か？'):(past?'簡単だった？':'簡単？');
  const p2=style==='formal'?(past?'難しかったですか。':'難しいですか。'):style==='informal'?(past?'難しかったか？':'難しいか？'):(past?'難しかった？':'難しい？');
  const text=`${subj}、${p1}${p2}`;
  const accepted=[`問題は、${p1}${p2}`,`問題、${p1}${p2}`,`${p1}${p2}`];
  if(style==='informal'){
   const q1=p1.replace(/か(?=？)/u,''),q2=p2.replace(/か(?=？)/u,'');
   for(const a of [p1,q1])for(const b of [p2,q2])accepted.push(`問題は、${a}${b}`,`問題、${a}${b}`,`${a}${b}`);
  }
  return {text,question:true,accepted,translationKey:`p00-dr10-1-q:${tense}`};
 }
 if(r.p53==='dr10-a'){
  const isYes=(r.answer==='yes');
  const c1=isYes?(past?'簡単でした':'簡単です'):(past?'簡単じゃなかったです':'簡単じゃないです');
  const c2=isYes?(past?'難しくなかったです':'難しくないです'):(past?'難しかったです':'難しいです');
  const p1=style==='formal'?c1:style==='casual'?(isYes?(past?'簡単だったよ':'簡単だよ'):(past?'簡単じゃなかったよ':'簡単じゃないよ')):(isYes?(past?'簡単だった':'簡単だ'):(past?'簡単じゃなかった':'簡単じゃない'));
  const p2=style==='formal'?c2:style==='casual'?(isYes?(past?'難しくなかったよ':'難しくないよ'):(past?'難しかったよ':'難しいよ')):(isYes?(past?'難しくなかった':'難しくない'):(past?'難しかった':'難しい'));
  const text=`${p1}。${p2}。`;
  const leads=isYes?P51_POS_RESPONSE_BY_STYLE[style]:P51_NEG_RESPONSE_BY_STYLE[style];
  const p1Alts=style==='formal'?[c1]:style==='casual'?[p1,p1.replace(/よ$/,'')]:[p1];
  const p2Alts=style==='formal'?[c2]:style==='casual'?[p2,p2.replace(/よ$/,'')]:[p2];
  const accepted=[];
  for(const l of leads)for(const a of p1Alts)for(const b of p2Alts)accepted.push(`${l}${a}。${b}。`);
  return {text,question:false,accepted,translationKey:`p00-dr10-1-a:${tense}:${r.answer}`};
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
 if(r.answerRule){const accepted=styleAnswerCandidates(r,r.style);r.answerRule={...r.answerRule,accepted:P52_MODE?[...new Set(accepted.flatMap(v=>[v,displayKana(v)]))]:accepted};}
 r.refs=r.text?[r.text,r.hira,...(r.answerRule?.accepted||[])]:[];
 if(r.text)STTDisplay.register(r.text,r.hira);
 return r;
}
function rowsFor(si){return (sections[si]?.cards||[]).map(card=>card.map(spec=>{
 if(spec.p53){
  const tense=p53TenseFor(spec.cardId);
  const selectedChoice=spec.hasSelect?p53SelectFor(spec.cardId):'';
  const cueIds=spec.p53==='dr8'?[tense==='past'?'sonotoki':'ima','tanoshii']:spec.cueIds;
  if(spec.yn){
   const answer=choices.get(spec.id)||'';
   if(!answer)return makeRow(spec.id,{...spec,cueIds,tense,answer:null},{unselected:true});
   return makeRow(spec.id,{...spec,cueIds,tense,answer,responsePolarity:answer},{unselected:false});
  }
  if(spec.hasSelect){
   if(!selectedChoice)return makeRow(spec.id,{...spec,cueIds,tense,selectedChoice:''},{unselected:true,invalidChoice:false});
   if(spec.p53==='dr7'&&selectedChoice==='atsui'){
    choices.set('dr7-note:'+spec.cardId,true);
    return makeRow(spec.id,{...spec,cueIds,tense,selectedChoice},{
     unselected:false,
     invalidChoice:true,
     invalidNote:'あつい describes an absolute temperature. April is warm, but not hot, so use あたたかい in contrast to さむい.'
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
 const tip=escape(w.romaji+', '+w.meaning),suffix=escape(w.suffix||'');
 if(hintMode==='off')return '<span class="target-word">'+inner+'</span>'+suffix;
 if(hintMode==='paren')return '<span class="target-word">'+inner+'</span>'+suffix+'<span class="vocab-inline">('+tip+')</span>';
 return '<span class="tooltip-wrap"><span class="target-word">'+inner+'</span><span class="tooltip-tip">'+tip+'</span></span>'+suffix;
}
function cues(r,isDrill=false){
 let ids=[...(r.cueIds||[])];
 if(r.cueText){
  const text=scriptMode==='kanji'?r.cueText:displayKana(r.cueText);
  const candidates=Object.entries(words).filter(([id])=>id.startsWith('p52-')).flatMap(([id,w])=>{
   const preferred=scriptMode==='kanji'?(w.cue||w.kanji):w.hira;
   return [...new Set([preferred,w.cue,w.kanji,w.hira].filter(Boolean))].map(text=>({id,text,preferred:text===preferred}));
  }).sort((a,b)=>b.text.length-a.text.length||Number(b.preferred)-Number(a.preferred));
  let out='';
  for(let i=0;i<text.length;){
   if(text.startsWith('⊖',i)){out+='<span class="'+(P52_MODE?'p52-neg-cue':'p96-neg-symbol')+'">⊖</span>';i++;continue;}
   const match=candidates.find(item=>text.startsWith(item.text,i));
   if(match){out+=word(match.id,match.text);i+=match.text.length;continue;}
   out+=escape(text[i++]);
  }
  return out;
 }
 if(r.p96){
  const isInfDropIie=speechStyle==='informal'&&r.qa==='answer'&&ids[0]==='iie';
  if(isInfDropIie)ids=ids.slice(1);
  const sep=r.compactSep?'/':' / ';
  const negIdx=r.negCueLast?ids.length-1:(Number.isInteger(r.negCueIndex)?r.negCueIndex:-1);
  const addNeg=(html,idx)=>idx===negIdx?'<span class="cue-neg-unit">'+html+'<span class="'+(P52_MODE?'p52-neg-cue':'p96-neg-symbol')+'">⊖</span></span>':html;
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
 const addNeg=(html,idx)=>idx===negIdx?'<span class="cue-neg-unit">'+html+'<span class="'+(P52_MODE?'p52-neg-cue':'p96-neg-symbol')+'">⊖</span></span>':html;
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
 if(v.r.p53==='dr7' && !v.r.invalidChoice && !v.r.unselected && value?.raw?.trim())
  choices.set('dr7-note:'+v.r.cardId,true);
 const keepDr7Note = v.r.p53==='dr7' && Boolean(choices.get('dr7-note:'+v.r.cardId));
 if(keepDr7Note){
  v.feedback.dataset.tone='caution';
  v.feedback.classList.add('p00-p53-note');
  v.feedback.innerHTML='<span class="p00-p53-note-label">NOTE</span><span>あつい describes an absolute temperature. April is warm, but not hot, so use あたたかい in contrast to さむい.</span>';
  v.feedback.hidden=false;
 }
 v.translationControl?.setVisible(false);
}
function node(tag,className='',text=''){const e=document.createElement(tag);e.className=className;e.textContent=text;return e;}
function appendInstructionText(desc,text,si){
 if(!P52_MODE||![0,2,5].includes(si)){desc.append(document.createTextNode(text));return;}
 const pattern=/(は|が)/g;let last=0,match;
 while((match=pattern.exec(text))){
  if(match.index>last)desc.append(document.createTextNode(text.slice(last,match.index)));
  const mark=node('span','grammar-highlight',match[0]);desc.append(mark);last=pattern.lastIndex;
 }
 if(last<text.length)desc.append(document.createTextNode(text.slice(last)));
}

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
 if(si===0&&!P52_MODE){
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
   const exampleModel=styledModelText(spec,speechStyle);
   const row=node('div','p81-example-row p51-has-kind');
   row.append(node('span','example-label-title p81-kind',spec.kind?spec.kind+':':''));
   const cue=node('span','p81-example-cue');
   if(spec.cueIds?.length)cue.innerHTML=cues({cueIds:spec.cueIds},false);
   const arrow=node('span','p81-arrow');if(!spec.answer)arrow.append(createExampleArrowSvg());
   const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
   const frag=document.createDocumentFragment();frag.append(icon);
   if(spec.answer&&window.AnswerIcons)frag.append(window.AnswerIcons.create(spec.answer,true));
   const listen=button(frag,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(exampleModel,listen);},'Listen to the model sentence.');
   listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';
   if(spec.answer){listen.dataset.answer=spec.answer;listen.setAttribute('aria-label',spec.answer==='yes'?'Listen to affirmative model.':'Listen to negative model.');}
   else listen.setAttribute('aria-label','Listen to the model sentence.');
   const model=node('span','p81-model');const modelText=node('span','p00-model-text');
   const line=node('span','p96-ex3-model-line');
   line.append(document.createTextNode(scriptMode==='kanji'?exampleModel:displayKana(exampleModel)));
   line.append(createTranslationControl(spec.id,language=>translationFor(spec.id,language),true));
   modelText.append(line);model.append(modelText);
   row.append(cue,arrow,listen,model);ex.append(row);
   return;
  }
  if(spec.p53Ex){
   const exampleModel=styledModelText(spec,speechStyle);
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
   const speakSrc=exampleModel||'';
   const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
   const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(speakSrc,listen);},'Listen to the model sentence.');
   listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
   const model=node('span','p81-model');
   const modelText=node('span','p00-model-text');
   const shown=scriptMode==='kanji'?exampleModel:displayKana(exampleModel);
   const line=node('span','p96-ex3-model-line');
   const highlight=speechStyle==='informal'&&spec.highlight==='でした'?'だった':spec.highlight;
   if(P52_MODE&&(highlight||spec.gaTip)){let html=escape(shown);if(highlight){const hl=escape(highlight);const at=html.indexOf(hl);if(at>=0)html=html.slice(0,at)+'<strong class="grammar-highlight">'+hl+'</strong>'+html.slice(at+hl.length);}if(spec.gaTip){const gaAt=html.indexOf('が');if(gaAt>=0)html=html.slice(0,gaAt)+'<strong class="grammar-highlight"><span class="tooltip-wrap optional-particle" tabindex="0"><span class="p51-na-highlight">が</span><span class="tooltip-tip" role="tooltip">'+escape(spec.gaTip)+'</span></span></strong>'+html.slice(gaAt+1);}const focus=node('span');focus.innerHTML=html;line.append(focus);}else line.append(document.createTextNode(shown));
   if(spec.tense)line.insertAdjacentHTML('beforeend',p96TenseBadgeHtml(spec.tense));
   line.append(createTranslationControl(spec.id,language=>translationFor(spec.id,language),true));
   modelText.append(line);
   model.append(modelText);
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
 if(r.p53==='dr7'){
  for(const id of ['atsui','atatakai']){
   const w=words[id];
   const lbl=(englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira))+'⊖';
   const opt=node('option','',lbl);
   opt.value=id;
   select.append(opt);
  }
 }else if(r.p53==='dr8'){
  for(const id of DEGREE_ADVERBS){
   const w=words[id];
   const lbl=englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira);
   const opt=node('option','',lbl);
   opt.value=id;
   select.append(opt);
  }
 }else if(r.p53==='dr9-a'){
  for(const id of ['kurai','kuroi']){
   const w=words[id],n=words['heya'];
   const lbl=englishCues?`${w.english} / ${n.english}`:(scriptMode==='kanji'?`${w.cue} / ${n.cue}`:`${w.hira} / ${n.hira}`);
   const opt=node('option','',lbl);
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
 const selects=[...document.querySelectorAll('#drill7 select.p00-p53-select')];
 if(!selects.length)return;
 if(p53PickerSupported){
  selects.forEach(select=>{
   const value=select.value;
   const button=node('button');button.type='button';button.append(document.createElement('selectedcontent'));select.prepend(button);
   for(const option of select.options){
    const raw=option.textContent.trim();
    if(option.value){
     const label=raw.replace(/\s*⊖$/,'');
     option.replaceChildren(node('span','p00-option-label',label),node('span','p00-option-neg','⊖'));
     option.setAttribute('aria-label',label+' — negative form');
    }else option.replaceChildren(node('span','p00-option-label',raw));
   }
   select.classList.add('p00-base-select');select.value=value;
   select.addEventListener('pointerdown',()=>fitDr7Picker(select));
   select.addEventListener('keydown',()=>fitDr7Picker(select));
  });
 }
 const drill=document.querySelector('#drill7');if(!drill)return;
 const probe=document.createElement('div');probe.className='prompt-label drill-cue-cell';
 probe.style.cssText='position:fixed;left:-9999px;top:0;visibility:hidden;display:block;width:max-content;white-space:nowrap;';
 const measure=node('select','custom-select p81-select p00-p53-select');measure.style.cssText='width:auto;min-width:0;max-width:none;';
 const labels=['Select',...['atsui','atatakai'].map(id=>{
  const w=words[id],label=englishCues?w.english:(scriptMode==='kanji'?w.cue:w.hira);return label+' ⊖';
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
 sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon());appendInstructionText(desc,scriptMode==='kanji'?section.instruction:displayKana(section.instruction),si);panel.append(heading,desc);if(P52_MODE){addExample(group,si);group.append(panel);}else if(si===3){group.append(panel);addDegreeScale(group);addExample(group,si);}else{addExample(group,si);group.append(panel);}
 rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell'+(r.selectDrink?' p51-drink-cue-cell':''));if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.kindSpacer){const sp=node('span','example-label-title p81-kind p96-kind-spacer',r.kindSpacer);sp.setAttribute('aria-hidden','true');cue.append(sp);}else if(r.mode==='contrast')cue.append(createQuestionMarker());if(r.selectDrink)addDrinkSelect(cue,r);
 if(r.p53==='dr7'){
  const w0=node('span','p81-cue-words');w0.innerHTML=cues({cueIds:r.cueIds},true);cue.append(w0,document.createTextNode(' / '));addP53Select(cue,r);addP53TenseSelect(cue,r);
 }else if(r.p53==='dr8'){
  const w0=node('span','p81-cue-words');w0.innerHTML=cues({cueIds:[r.cueIds[0]]},true);
  const w1=node('span','p81-cue-words');w1.innerHTML=cues({cueIds:[r.cueIds[1]]},true);
  cue.append(w0,document.createTextNode(' / '));addP53Select(cue,r);cue.append(document.createTextNode(' / '),w1);addP53TenseSelect(cue,r);
 }else if(r.p53==='dr9-a'){
  addP53Select(cue,r);
 }else{
  const content=node('span','p81-cue-words');content.innerHTML=r.cueText?cues(r,true):cues(r,true);cue.append(content);
  if(r.showTenseSelect)addP53TenseSelect(cue,r);
 }
 if(r.p96&&r.p96Group==='dr3'&&r.tense&&!String(r.id).startsWith('p00-dr6-')){const badgeWrap=node('span','p00-dr6-tense-wrap');badgeWrap.innerHTML=p96TenseBadgeHtml(r.tense);const b=badgeWrap.firstElementChild;if(b){b.classList.add('p00-dr6-tense');cue.append(b);}}
 if(r.yn)for(const value of ['yes','no']){const ynLabel=value==='yes'?'Affirmative response':'Negative response';const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},ynLabel);choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.unselected&&r.answer===value));cue.append(choose);}if(P52_MODE&&r.yn){const ynControl=node('span','yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');cue.querySelectorAll('.answer-choice').forEach(btn=>ynControl.append(btn));cue.append(ynControl);}
 if(r.id==='dr2-1-a'){const ynControl=node('span','p00-yn-segmented-control yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');cue.querySelectorAll('.answer-choice').forEach(btn=>ynControl.append(btn));cue.append(ynControl);}
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.ttsText||viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const translation=createTranslationControl(key,language=>translationFor(viewRef.r.translationKey,language,viewRef.r.id),false);const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');const tenseSelect=cue.querySelector('.p00-tense-select');const qaSlotCard=r.cardId==='p00-dr9-2'||r.cardId==='p00-dr10-1';let qaChoiceSlot=null;if(qaSlotCard){qaChoiceSlot=node('span','p00-qa-choice-slot');if(tenseSelect)qaChoiceSlot.append(tenseSelect);if(r.p53==='dr10-a'){const ynGroup=node('span','p00-dr10-yn-group'),ynControl=node('span','p00-yn-segmented-control yn-segmented-control');ynControl.setAttribute('role','group');ynControl.setAttribute('aria-label','Yes or no response');cue.querySelectorAll('.answer-choice').forEach(btn=>ynControl.append(btn));ynGroup.append(ynControl);qaChoiceSlot.append(ynGroup);}actions.append(qaChoiceSlot);}else if(tenseSelect)actions.append(tenseSelect);actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');sttActions.append(translation);subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{qaChoiceSlot,rec,listen,translationControl:translation,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});frag.append(group);});root.replaceChildren(frag);ConversationDisplay.format();enhanceDrinkSelects();enhanceDr7Selects();measureDrinkGrid();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 if(P52_MODE)return;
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
    document.querySelectorAll('#speechStyleControl').forEach(el=>el.closest('.control-item')?.remove());

    if (anchor) {
        const item = document.createElement('div');
        item.className = 'control-item';

        const control = document.createElement('div');
        control.id = 'speechStyleControl';
        control.className = 'segmented-control';
        control.setAttribute('role', 'group');
        control.setAttribute('aria-label', 'Speech style');

        const speechStyleOptions=[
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
        ];
        speechStyleOptions.forEach(([value, iconKind, iconVariant, iconSize, label, tip]) => {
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
const COPY82_HEADERS = sections.map(section => 'Practice 5.2 — ' + section.title + (section.copyFocus ? ' — ' + section.copyFocus : ''));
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
