// Practice 5.1: Adjectives — Present Tense (Phase 1: core learning page, P0.0 template).
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let scriptMode = 'kanji', hintMode = 'hover', speechStyle = 'formal';
let englishCues = false;
let manual = false, autoplay = true, session = null, preparing = false;
let playingAudio = null, utterance = null, playButton = null;
const views = new Map(), saved = new Map(), choices = new Map();

// Phase 2 hook: unique translationKey assigned to every Ex/Dr row (including Y/N and 6x6 Dr6 drinks).
// Phase 1 renders zero translation buttons or placeholder triggers.
const TRANSLATIONS_ENABLED = true;
const TRANSLATION_STORAGE_KEY = 'october2026.translationLanguage';
const TRANSLATION_LANGUAGES = [
    { id: 'en', label: 'English' },
    { id: 'de', label: 'Deutsch' },
    { id: 'it', label: 'Italiano' },
    { id: 'fr', label: 'Français' },
    { id: 'es', label: 'Español' }
];
let translationLanguage = 'en';
const translationControls = new Set(), translationEligible = new Set();
function selectedTranslationLanguage() {
    try {
        const saved = localStorage.getItem(TRANSLATION_STORAGE_KEY);
        if (TRANSLATION_LANGUAGES.some(l => l.id === saved)) translationLanguage = saved;
    } catch (_) {}
    return translationLanguage;
}
function closeTranslationMenus(except = null) {
    translationControls.forEach(c => { if (c !== except) { c.menu.hidden = true; c.trigger.setAttribute('aria-expanded', 'false'); } });
}
function refreshTranslationControls() { translationControls.forEach(c => c.refresh()); }
function createTranslationIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'translation-icon translation-icon-dictionary');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('viewBox', '0 -960 960 960');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M160-391h45l23-66h104l24 66h44l-97-258h-46l-97 258Zm81-103 38-107h2l38 107h-78Zm319-70v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-499Z');
    svg.append(path); return svg;
}
function createTranslationControl(key, getText, visible = true) {
    const parent = node('span', 'translation-control notranslate');
    const host = node('span', 'tooltip-wrap translation-tooltip');
    const trigger = node('span', 'target-word translation-trigger');
    trigger.tabIndex = 0; trigger.setAttribute('role', 'button'); trigger.setAttribute('aria-label', 'Translation');
    trigger.setAttribute('aria-expanded', 'false'); trigger.dataset.translationIcon = 'dictionary';
    const tipId = `p51-translation-tip-${++createTranslationControl.sequence}`;
    trigger.setAttribute('aria-describedby', tipId); trigger.append(createTranslationIcon());
    const tip = node('span', 'tooltip-tip'); tip.id = tipId; tip.setAttribute('role', 'tooltip');
    host.append(trigger, tip);
    const menu = node('span', 'translation-language-menu'); menu.hidden = true; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'Translation language');
    let eligibilityKey = key;
    const refresh = () => {
        const language = TRANSLATION_LANGUAGES.find(item => item.id === selectedTranslationLanguage()) || TRANSLATION_LANGUAGES[0];
        tip.textContent = String(getText(language.id) || '');
        tip.setAttribute('lang', language.id);
        menu.querySelectorAll('button[data-language]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.language === language.id)));
        host.dataset.translationKey = eligibilityKey;
        parent.hidden = !visible && !translationEligible.has(eligibilityKey);
    };
    let menuBuilt = false;
    const ensureMenu = () => {
        if (menuBuilt) return;
        menuBuilt = true;
        const curLang = selectedTranslationLanguage();
        TRANSLATION_LANGUAGES.forEach(language => {
            const option = node('button', 'translation-language-option', language.label);
            option.type = 'button'; option.dataset.language = language.id; option.dataset.keepPlayback = 'true'; option.setAttribute('aria-pressed', String(language.id === curLang));
            option.addEventListener('click', event => {
                event.stopPropagation();
                if (session || preparing) return;
                translationLanguage = language.id;
                try { localStorage.setItem(TRANSLATION_STORAGE_KEY, language.id); } catch (_) {}
                closeTranslationMenus(); refreshTranslationControls();
            });
            menu.append(option);
        });
    };
    const toggleMenu = event => { event.preventDefault(); event.stopPropagation(); if (session || preparing) { closeTranslationMenus(); return; } ensureMenu(); const open = menu.hidden; closeTranslationMenus(); menu.hidden = !open; trigger.setAttribute('aria-expanded', String(open)); };
    trigger.addEventListener('click', toggleMenu);
    trigger.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') toggleMenu(event); else if (event.key === 'Escape') { menu.hidden = true; trigger.setAttribute('aria-expanded', 'false'); } });
    parent.append(host, menu);
    parent.setVisible = value => { visible = value; refresh(); };
    parent.setEligibilityKey = value => { eligibilityKey = value; refresh(); };
    parent.refresh = refresh; parent.menu = menu; parent.trigger = trigger;
    parent.setVisible(visible); translationControls.add(parent);
    return parent;
}
createTranslationControl.sequence = 0;
function installTranslationMenuDismissal() {
    if (document.documentElement.dataset.translationDismissReady) return;
    document.documentElement.dataset.translationDismissReady = '1';
    document.addEventListener('click', () => closeTranslationMenus());
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeTranslationMenus(); });
}
const P51_TRANSLATIONS = {
    "ex1-1": {
        "en": "This is a fun town.",
        "de": "Das ist eine schöne Stadt.",
        "it": "Questa è una città divertente.",
        "fr": "C’est une ville agréable.",
        "es": "Esta es una ciudad divertida."
    },
    "ex1-2": {
        "en": "This is a beautiful town.",
        "de": "Das ist eine schöne Stadt.",
        "it": "Questa è una città bella.",
        "fr": "C’est une belle ville.",
        "es": "Esta es una ciudad hermosa."
    },
    "dr1-1": {
        "en": "This is a big town.",
        "de": "Das ist eine große Stadt.",
        "it": "Questa è una città grande.",
        "fr": "C’est une grande ville.",
        "es": "Esta es una ciudad grande."
    },
    "dr1-2": {
        "en": "This is a small town.",
        "de": "Das ist eine kleine Stadt.",
        "it": "Questa è una città piccola.",
        "fr": "C’est une petite ville.",
        "es": "Esta es una ciudad pequeña."
    },
    "dr1-3": {
        "en": "This is a new town.",
        "de": "Das ist eine neue Stadt.",
        "it": "Questa è una città nuova.",
        "fr": "C’est une ville nouvelle.",
        "es": "Esta es una ciudad nueva."
    },
    "dr1-4": {
        "en": "This is an old town.",
        "de": "Das ist eine alte Stadt.",
        "it": "Questa è una città vecchia.",
        "fr": "C’est une vieille ville.",
        "es": "Esta es una ciudad vieja."
    },
    "dr1-5": {
        "en": "This is a nice town.",
        "de": "Das ist eine hübsche Stadt.",
        "it": "Questa è una bella città.",
        "fr": "C’est une jolie ville.",
        "es": "Esta es una ciudad bonita."
    },
    "dr1-6": {
        "en": "This is a quiet town.",
        "de": "Das ist eine ruhige Stadt.",
        "it": "Questa è una città tranquilla.",
        "fr": "C’est une ville calme.",
        "es": "Esta es una ciudad tranquila."
    },
    "dr1-7": {
        "en": "This is a lively town.",
        "de": "Das ist eine lebhafte Stadt.",
        "it": "Questa è una città vivace.",
        "fr": "C’est une ville animée.",
        "es": "Esta es una ciudad animada."
    },
    "dr1-8": {
        "en": "This is a famous town.",
        "de": "Das ist eine berühmte Stadt.",
        "it": "Questa è una città famosa.",
        "fr": "C’est une ville célèbre.",
        "es": "Esta es una ciudad famosa."
    },
    "ex2-1-q": {
        "en": "Is this town fun?",
        "de": "Macht diese Stadt Spaß?",
        "it": "Questa città è divertente?",
        "fr": "Cette ville est-elle agréable ?",
        "es": "¿Es divertida esta ciudad?"
    },
    "ex2-1-yes": {
        "en": "Yes, it is fun.",
        "de": "Ja, sie macht Spaß.",
        "it": "Sì, è divertente.",
        "fr": "Oui, elle est agréable.",
        "es": "Sí, es divertida."
    },
    "ex2-1-no": {
        "en": "No, it is not fun.",
        "de": "Nein, sie macht keinen Spaß.",
        "it": "No, non è divertente.",
        "fr": "Non, elle n’est pas agréable.",
        "es": "No, no es divertida."
    },
    "ex2-2-q": {
        "en": "Is this town beautiful?",
        "de": "Ist diese Stadt schön?",
        "it": "Questa città è bella?",
        "fr": "Cette ville est-elle belle ?",
        "es": "¿Es hermosa esta ciudad?"
    },
    "ex2-2-yes": {
        "en": "Yes, it is beautiful.",
        "de": "Ja, sie ist schön.",
        "it": "Sì, è bella.",
        "fr": "Oui, elle est belle.",
        "es": "Sí, es hermosa."
    },
    "ex2-2-no": {
        "en": "No, it is not beautiful.",
        "de": "Nein, sie ist nicht schön.",
        "it": "No, non è bella.",
        "fr": "Non, elle n’est pas belle.",
        "es": "No, no es hermosa."
    },
    "ex3-q": {
        "en": "Is the weather good?",
        "de": "Ist das Wetter gut?",
        "it": "Il tempo è bello?",
        "fr": "Fait-il beau ?",
        "es": "¿Hace buen tiempo?"
    },
    "ex3-a": {
        "en": "No, it is not good.",
        "de": "Nein, es ist nicht gut.",
        "it": "No, non è bello.",
        "fr": "Non, il ne fait pas beau.",
        "es": "No, no hace buen tiempo."
    },
    "dr3-1-q": {
        "en": "Is the teacher cool?",
        "de": "Ist der Lehrer cool?",
        "it": "L’insegnante è in gamba?",
        "fr": "Le professeur est-il cool ?",
        "es": "¿Es genial el profesor?"
    },
    "dr3-1-a": {
        "en": "No, they are not cool.",
        "de": "Nein, er ist nicht cool.",
        "it": "No, non è in gamba.",
        "fr": "Non, il n’est pas cool.",
        "es": "No, no es genial."
    },
    "dr3-2-q": {
        "en": "Does the bath feel good?",
        "de": "Ist das Bad angenehm?",
        "it": "Il bagno è piacevole?",
        "fr": "Le bain est-il agréable ?",
        "es": "¿Es agradable el baño?"
    },
    "dr3-2-a": {
        "en": "No, it does not feel good.",
        "de": "Nein, es ist nicht angenehm.",
        "it": "No, non è piacevole.",
        "fr": "Non, ce n’est pas agréable.",
        "es": "No, no es agradable."
    },
    "dr3-3-q": {
        "en": "Is that dog smart?",
        "de": "Ist dieser Hund klug?",
        "it": "Quel cane è intelligente?",
        "fr": "Ce chien est-il intelligent ?",
        "es": "¿Es inteligente ese perro?"
    },
    "dr3-3-a": {
        "en": "No, it is not smart.",
        "de": "Nein, er ist nicht klug.",
        "it": "No, non è intelligente.",
        "fr": "Non, il n’est pas intelligent.",
        "es": "No, no es inteligente."
    },
    "ex4-q": {
        "en": "Am I pathetic?",
        "de": "Bin ich erbärmlich?",
        "it": "Sono patetico?",
        "fr": "Suis-je pathétique ?",
        "es": "¿Soy patético?"
    },
    "ex4-a": {
        "en": "No, I am not pathetic.",
        "de": "Nein, ich bin nicht erbärmlich.",
        "it": "No, non sono patetico.",
        "fr": "Non, je ne suis pas pathétique.",
        "es": "No, no soy patético."
    },
    "dr4-1-q": {
        "en": "Is the movie boring?",
        "de": "Ist der Film langweilig?",
        "it": "Il film è noioso?",
        "fr": "Le film est-il ennuyeux ?",
        "es": "¿Es aburrida la película?"
    },
    "dr4-1-a": {
        "en": "No, it is not boring.",
        "de": "Nein, er ist nicht langweilig.",
        "it": "No, non è noioso.",
        "fr": "Non, il n’est pas ennuyeux.",
        "es": "No, no es aburrida."
    },
    "dr4-2-q": {
        "en": "Is the room dirty?",
        "de": "Ist das Zimmer schmutzig?",
        "it": "La stanza è sporca?",
        "fr": "La chambre est-elle sale ?",
        "es": "¿Está sucia la habitación?"
    },
    "dr4-2-a": {
        "en": "No, it is not dirty.",
        "de": "Nein, es ist nicht schmutzig.",
        "it": "No, non è sporca.",
        "fr": "Non, elle n’est pas sale.",
        "es": "No, no está sucia."
    },
    "dr4-3-q": {
        "en": "Is the town dangerous?",
        "de": "Ist die Stadt gefährlich?",
        "it": "La città è pericolosa?",
        "fr": "La ville est-elle dangereuse ?",
        "es": "¿Es peligrosa la ciudad?"
    },
    "dr4-3-a": {
        "en": "No, it is not dangerous.",
        "de": "Nein, sie ist nicht gefährlich.",
        "it": "No, non è pericolosa.",
        "fr": "Non, elle n’est pas dangereuse.",
        "es": "No, no es peligrosa."
    },
    "dr4-4-q": {
        "en": "Are there few friends?",
        "de": "Sind es wenige Freunde?",
        "it": "Gli amici sono pochi?",
        "fr": "Y a-t-il peu d’amis ?",
        "es": "¿Hay pocos amigos?"
    },
    "dr4-4-a": {
        "en": "No, there are not few.",
        "de": "Nein, es sind nicht wenige.",
        "it": "No, non sono pochi.",
        "fr": "Non, il n’y en a pas peu.",
        "es": "No, no son pocos."
    },
    "ex5-q": {
        "en": "Is the bus expensive? Is it cheap?",
        "de": "Ist der Bus teuer? Ist er billig?",
        "it": "L’autobus è caro? È economico?",
        "fr": "Le bus est-il cher ? Est-il bon marché ?",
        "es": "¿Es caro el autobús? ¿Es barato?"
    },
    "ex5-yes": {
        "en": "Yes, it is expensive. It is not cheap.",
        "de": "Ja, er ist teuer. Er ist nicht billig.",
        "it": "Sì, è caro. Non è economico.",
        "fr": "Oui, il est cher. Il n’est pas bon marché.",
        "es": "Sí, es caro. No es barato."
    },
    "ex5-no": {
        "en": "No, it is not expensive. It is cheap.",
        "de": "Nein, er ist nicht teuer. Er ist billig.",
        "it": "No, non è caro. È economico.",
        "fr": "Non, il n’est pas cher. Il est bon marché.",
        "es": "No, no es caro. Es barato."
    },
    "dr5-1-q": {
        "en": "Is this book interesting? Is it boring?",
        "de": "Ist dieses Buch interessant? Ist es langweilig?",
        "it": "Questo libro è interessante? È noioso?",
        "fr": "Ce livre est-il intéressant ? Est-il ennuyeux ?",
        "es": "¿Es interesante este libro? ¿Es aburrido?"
    },
    "dr5-1-a:yes": {
        "en": "Yes, it is interesting. It is not boring.",
        "de": "Ja, es ist interessant. Es ist nicht langweilig.",
        "it": "Sì, è interessante. Non è noioso.",
        "fr": "Oui, il est intéressant. Il n’est pas ennuyeux.",
        "es": "Sí, es interesante. No es aburrido."
    },
    "dr5-1-a:no": {
        "en": "No, it is not interesting. It is boring.",
        "de": "Nein, es ist nicht interessant. Es ist langweilig.",
        "it": "No, non è interessante. È noioso.",
        "fr": "Non, il n’est pas intéressant. Il est ennuyeux.",
        "es": "No, no es interesante. Es aburrido."
    },
    "dr5-2-q": {
        "en": "Is the test difficult? Is it easy?",
        "de": "Ist der Test schwierig? Ist er einfach?",
        "it": "Il test è difficile? È facile?",
        "fr": "Le test est-il difficile ? Est-il facile ?",
        "es": "¿Es difícil el examen? ¿Es fácil?"
    },
    "dr5-2-a:yes": {
        "en": "Yes, it is difficult. It is not easy.",
        "de": "Ja, er ist schwierig. Er ist nicht einfach.",
        "it": "Sì, è difficile. Non è facile.",
        "fr": "Oui, il est difficile. Il n’est pas facile.",
        "es": "Sí, es difícil. No es fácil."
    },
    "dr5-2-a:no": {
        "en": "No, it is not difficult. It is easy.",
        "de": "Nein, er ist nicht schwierig. Er ist einfach.",
        "it": "No, non è difficile. È facile.",
        "fr": "Non, il n’est pas difficile. Il est facile.",
        "es": "No, no es difícil. Es fácil."
    },
    "dr5-3-q": {
        "en": "Is that restaurant quiet? Is it lively?",
        "de": "Ist dieses Restaurant ruhig? Ist es lebhaft?",
        "it": "Quel ristorante è tranquillo? È vivace?",
        "fr": "Ce restaurant est-il calme ? Est-il animé ?",
        "es": "¿Es tranquilo ese restaurante? ¿Es animado?"
    },
    "dr5-3-a:yes": {
        "en": "Yes, it is quiet. It is not lively.",
        "de": "Ja, es ist ruhig. Es ist nicht lebhaft.",
        "it": "Sì, è tranquillo. Non è vivace.",
        "fr": "Oui, il est calme. Il n’est pas animé.",
        "es": "Sí, es tranquilo. No es animado."
    },
    "dr5-3-a:no": {
        "en": "No, it is not quiet. It is lively.",
        "de": "Nein, es ist nicht ruhig. Es ist lebhaft.",
        "it": "No, non è tranquillo. È vivace.",
        "fr": "Non, il n’est pas calme. Il est animé.",
        "es": "No, no es tranquilo. Es animado."
    },
    "dr5-4-q": {
        "en": "Are you busy today? Are you free?",
        "de": "Bist du heute beschäftigt? Hast du frei?",
        "it": "Sei impegnato oggi? Sei libero?",
        "fr": "Es-tu occupé aujourd’hui ? Es-tu libre ?",
        "es": "¿Estás ocupado hoy? ¿Estás libre?"
    },
    "dr5-4-a:yes": {
        "en": "Yes, I am busy. I am not free.",
        "de": "Ja, ich bin beschäftigt. Ich habe nicht frei.",
        "it": "Sì, sono impegnato. Non sono libero.",
        "fr": "Oui, je suis occupé. Je ne suis pas libre.",
        "es": "Sí, estoy ocupado. No estoy libre."
    },
    "dr5-4-a:no": {
        "en": "No, I am not busy. I am free.",
        "de": "Nein, ich bin nicht beschäftigt. Ich habe frei.",
        "it": "No, non sono impegnato. Sono libero.",
        "fr": "Non, je ne suis pas occupé. Je suis libre.",
        "es": "No, no estoy ocupado. Estoy libre."
    },
    "ex6-1": {
        "en": "I am in a really good mood.",
        "de": "Ich habe richtig gute Laune.",
        "it": "Sono davvero di buon umore.",
        "fr": "Je suis de très bonne humeur.",
        "es": "Estoy de muy buen humor."
    },
    "ex6-2": {
        "en": "I am in a very good mood.",
        "de": "Ich habe sehr gute Laune.",
        "it": "Sono di ottimo umore.",
        "fr": "Je suis de fort bonne humeur.",
        "es": "Estoy de muy buen humor."
    },
    "ex6-3": {
        "en": "I am in a fairly good mood.",
        "de": "Ich habe ziemlich gute Laune.",
        "it": "Sono di umore abbastanza buono.",
        "fr": "Je suis d’assez bonne humeur.",
        "es": "Estoy de bastante buen humor."
    },
    "ex6-4": {
        "en": "I am in a slightly good mood.",
        "de": "Ich habe etwas gute Laune.",
        "it": "Sono di umore un po’ buono.",
        "fr": "Je suis d’humeur un peu bonne.",
        "es": "Estoy de un humor algo bueno."
    },
    "ex6-5": {
        "en": "I am not in a very good mood.",
        "de": "Ich habe keine besonders gute Laune.",
        "it": "Non sono di umore molto buono.",
        "fr": "Je ne suis pas de très bonne humeur.",
        "es": "No estoy de muy buen humor."
    },
    "ex6-6": {
        "en": "I am not in a good mood at all.",
        "de": "Ich habe überhaupt keine gute Laune.",
        "it": "Non sono affatto di buon umore.",
        "fr": "Je ne suis pas de bonne humeur du tout.",
        "es": "No estoy de buen humor en absoluto."
    },
    "ex6-7": {
        "en": "I am in a bad mood.",
        "de": "Ich habe schlechte Laune.",
        "it": "Sono di cattivo umore.",
        "fr": "Je suis de mauvaise humeur.",
        "es": "Estoy de mal humor."
    },
    "dr2-1-q": {
        "en": "Is this town big?",
        "de": "Ist diese Stadt groß?",
        "it": "Questa città è grande?",
        "fr": "Cette ville est-elle grande ?",
        "es": "¿Es grande esta ciudad?"
    },
    "dr2-1-a:yes": {
        "en": "Yes, it is big.",
        "de": "Ja, sie ist groß.",
        "it": "Sì, è grande.",
        "fr": "Oui, elle est grande.",
        "es": "Sí, es grande."
    },
    "dr2-1-a:no": {
        "en": "No, it is not big.",
        "de": "Nein, sie ist nicht groß.",
        "it": "No, non è grande.",
        "fr": "Non, elle n’est pas grande.",
        "es": "No, no es grande."
    },
    "dr2-2-q": {
        "en": "Is this town small?",
        "de": "Ist diese Stadt klein?",
        "it": "Questa città è piccola?",
        "fr": "Cette ville est-elle petite ?",
        "es": "¿Es pequeña esta ciudad?"
    },
    "dr2-2-a:yes": {
        "en": "Yes, it is small.",
        "de": "Ja, sie ist klein.",
        "it": "Sì, è piccola.",
        "fr": "Oui, elle est petite.",
        "es": "Sí, es pequeña."
    },
    "dr2-2-a:no": {
        "en": "No, it is not small.",
        "de": "Nein, sie ist nicht klein.",
        "it": "No, non è piccola.",
        "fr": "Non, elle n’est pas petite.",
        "es": "No, no es pequeña."
    },
    "dr2-3-q": {
        "en": "Is this town new?",
        "de": "Ist diese Stadt neu?",
        "it": "Questa città è nuova?",
        "fr": "Cette ville est-elle nouvelle ?",
        "es": "¿Es nueva esta ciudad?"
    },
    "dr2-3-a:yes": {
        "en": "Yes, it is new.",
        "de": "Ja, sie ist neu.",
        "it": "Sì, è nuova.",
        "fr": "Oui, elle est nouvelle.",
        "es": "Sí, es nueva."
    },
    "dr2-3-a:no": {
        "en": "No, it is not new.",
        "de": "Nein, sie ist nicht neu.",
        "it": "No, non è nuova.",
        "fr": "Non, elle n’est pas nouvelle.",
        "es": "No, no es nueva."
    },
    "dr2-4-q": {
        "en": "Is this town old?",
        "de": "Ist diese Stadt alt?",
        "it": "Questa città è vecchia?",
        "fr": "Cette ville est-elle vieille ?",
        "es": "¿Es vieja esta ciudad?"
    },
    "dr2-4-a:yes": {
        "en": "Yes, it is old.",
        "de": "Ja, sie ist alt.",
        "it": "Sì, è vecchia.",
        "fr": "Oui, elle est vieille.",
        "es": "Sí, es vieja."
    },
    "dr2-4-a:no": {
        "en": "No, it is not old.",
        "de": "Nein, sie ist nicht alt.",
        "it": "No, non è vecchia.",
        "fr": "Non, elle n’est pas vieille.",
        "es": "No, no es vieja."
    },
    "dr2-5-q": {
        "en": "Is this town nice?",
        "de": "Ist diese Stadt hübsch?",
        "it": "Questa città è carina?",
        "fr": "Cette ville est-elle jolie ?",
        "es": "¿Es bonita esta ciudad?"
    },
    "dr2-5-a:yes": {
        "en": "Yes, it is nice.",
        "de": "Ja, sie ist hübsch.",
        "it": "Sì, è carina.",
        "fr": "Oui, elle est jolie.",
        "es": "Sí, es bonita."
    },
    "dr2-5-a:no": {
        "en": "No, it is not nice.",
        "de": "Nein, sie ist nicht hübsch.",
        "it": "No, non è carina.",
        "fr": "Non, elle n’est pas jolie.",
        "es": "No, no es bonita."
    },
    "dr2-6-q": {
        "en": "Is this town quiet?",
        "de": "Ist diese Stadt ruhig?",
        "it": "Questa città è tranquilla?",
        "fr": "Cette ville est-elle calme ?",
        "es": "¿Es tranquila esta ciudad?"
    },
    "dr2-6-a:yes": {
        "en": "Yes, it is quiet.",
        "de": "Ja, sie ist ruhig.",
        "it": "Sì, è tranquilla.",
        "fr": "Oui, elle est calme.",
        "es": "Sí, es tranquila."
    },
    "dr2-6-a:no": {
        "en": "No, it is not quiet.",
        "de": "Nein, sie ist nicht ruhig.",
        "it": "No, non è tranquilla.",
        "fr": "Non, elle n’est pas calme.",
        "es": "No, no es tranquila."
    },
    "dr2-7-q": {
        "en": "Is this town lively?",
        "de": "Ist diese Stadt lebhaft?",
        "it": "Questa città è vivace?",
        "fr": "Cette ville est-elle animée ?",
        "es": "¿Es animada esta ciudad?"
    },
    "dr2-7-a:yes": {
        "en": "Yes, it is lively.",
        "de": "Ja, sie ist lebhaft.",
        "it": "Sì, è vivace.",
        "fr": "Oui, elle est animée.",
        "es": "Sí, es animada."
    },
    "dr2-7-a:no": {
        "en": "No, it is not lively.",
        "de": "Nein, sie ist nicht lebhaft.",
        "it": "No, non è vivace.",
        "fr": "Non, elle n’est pas animée.",
        "es": "No, no es animada."
    },
    "dr2-8-q": {
        "en": "Is this town famous?",
        "de": "Ist diese Stadt berühmt?",
        "it": "Questa città è famosa?",
        "fr": "Cette ville est-elle célèbre ?",
        "es": "¿Es famosa esta ciudad?"
    },
    "dr2-8-a:yes": {
        "en": "Yes, it is famous.",
        "de": "Ja, sie ist berühmt.",
        "it": "Sì, è famosa.",
        "fr": "Oui, elle est célèbre.",
        "es": "Sí, es famosa."
    },
    "dr2-8-a:no": {
        "en": "No, it is not famous.",
        "de": "Nein, sie ist nicht berühmt.",
        "it": "No, non è famosa.",
        "fr": "Non, elle n’est pas célèbre.",
        "es": "No, no es famosa."
    },
    "dr6-1:ocha": {
        "en": "I really like tea.",
        "de": "Ich mag Tee sehr gern.",
        "it": "Mi piace moltissimo il tè.",
        "fr": "J’aime vraiment le thé.",
        "es": "Me gusta mucho el té."
    },
    "dr6-2:ocha": {
        "en": "I fairly like tea.",
        "de": "Ich mag Tee ziemlich gern.",
        "it": "Mi piace abbastanza il tè.",
        "fr": "J’aime assez le thé.",
        "es": "Me gusta bastante el té."
    },
    "dr6-3:ocha": {
        "en": "I slightly like tea.",
        "de": "Ich mag Tee ein bisschen.",
        "it": "Mi piace un po’ il tè.",
        "fr": "J’aime un peu le thé.",
        "es": "Me gusta un poco el té."
    },
    "dr6-4:ocha": {
        "en": "I don’t like tea very much.",
        "de": "Ich mag Tee nicht besonders.",
        "it": "Non mi piace molto il tè.",
        "fr": "Je n’aime pas beaucoup le thé.",
        "es": "No me gusta mucho el té."
    },
    "dr6-5:ocha": {
        "en": "I don’t like tea at all.",
        "de": "Ich mag Tee überhaupt nicht.",
        "it": "Non mi piace affatto il tè.",
        "fr": "Je n’aime pas du tout le thé.",
        "es": "No me gusta nada el té."
    },
    "dr6-6:ocha": {
        "en": "I dislike tea.",
        "de": "Ich mag Tee nicht.",
        "it": "Non mi piace il tè.",
        "fr": "Je n’aime pas le thé.",
        "es": "No me gusta el té."
    },
    "dr6-1:koohii": {
        "en": "I really like coffee.",
        "de": "Ich mag Kaffee sehr gern.",
        "it": "Mi piace moltissimo il caffè.",
        "fr": "J’aime vraiment le café.",
        "es": "Me gusta mucho el café."
    },
    "dr6-2:koohii": {
        "en": "I fairly like coffee.",
        "de": "Ich mag Kaffee ziemlich gern.",
        "it": "Mi piace abbastanza il caffè.",
        "fr": "J’aime assez le café.",
        "es": "Me gusta bastante el café."
    },
    "dr6-3:koohii": {
        "en": "I slightly like coffee.",
        "de": "Ich mag Kaffee ein bisschen.",
        "it": "Mi piace un po’ il caffè.",
        "fr": "J’aime un peu le café.",
        "es": "Me gusta un poco el café."
    },
    "dr6-4:koohii": {
        "en": "I don’t like coffee very much.",
        "de": "Ich mag Kaffee nicht besonders.",
        "it": "Non mi piace molto il caffè.",
        "fr": "Je n’aime pas beaucoup le café.",
        "es": "No me gusta mucho el café."
    },
    "dr6-5:koohii": {
        "en": "I don’t like coffee at all.",
        "de": "Ich mag Kaffee überhaupt nicht.",
        "it": "Non mi piace affatto il caffè.",
        "fr": "Je n’aime pas du tout le café.",
        "es": "No me gusta nada el café."
    },
    "dr6-6:koohii": {
        "en": "I dislike coffee.",
        "de": "Ich mag Kaffee nicht.",
        "it": "Non mi piace il caffè.",
        "fr": "Je n’aime pas le café.",
        "es": "No me gusta el café."
    },
    "dr6-1:koora": {
        "en": "I really like cola.",
        "de": "Ich mag Cola sehr gern.",
        "it": "Mi piace moltissimo la cola.",
        "fr": "J’aime vraiment le cola.",
        "es": "Me gusta mucho la cola."
    },
    "dr6-2:koora": {
        "en": "I fairly like cola.",
        "de": "Ich mag Cola ziemlich gern.",
        "it": "Mi piace abbastanza la cola.",
        "fr": "J’aime assez le cola.",
        "es": "Me gusta bastante la cola."
    },
    "dr6-3:koora": {
        "en": "I slightly like cola.",
        "de": "Ich mag Cola ein bisschen.",
        "it": "Mi piace un po’ la cola.",
        "fr": "J’aime un peu le cola.",
        "es": "Me gusta un poco la cola."
    },
    "dr6-4:koora": {
        "en": "I don’t like cola very much.",
        "de": "Ich mag Cola nicht besonders.",
        "it": "Non mi piace molto la cola.",
        "fr": "Je n’aime pas beaucoup le cola.",
        "es": "No me gusta mucho la cola."
    },
    "dr6-5:koora": {
        "en": "I don’t like cola at all.",
        "de": "Ich mag Cola überhaupt nicht.",
        "it": "Non mi piace affatto la cola.",
        "fr": "Je n’aime pas du tout le cola.",
        "es": "No me gusta nada la cola."
    },
    "dr6-6:koora": {
        "en": "I dislike cola.",
        "de": "Ich mag Cola nicht.",
        "it": "Non mi piace la cola.",
        "fr": "Je n’aime pas le cola.",
        "es": "No me gusta la cola."
    },
    "dr6-1:wain": {
        "en": "I really like wine.",
        "de": "Ich mag Wein sehr gern.",
        "it": "Mi piace moltissimo il vino.",
        "fr": "J’aime vraiment le vin.",
        "es": "Me gusta mucho el vino."
    },
    "dr6-2:wain": {
        "en": "I fairly like wine.",
        "de": "Ich mag Wein ziemlich gern.",
        "it": "Mi piace abbastanza il vino.",
        "fr": "J’aime assez le vin.",
        "es": "Me gusta bastante el vino."
    },
    "dr6-3:wain": {
        "en": "I slightly like wine.",
        "de": "Ich mag Wein ein bisschen.",
        "it": "Mi piace un po’ il vino.",
        "fr": "J’aime un peu le vin.",
        "es": "Me gusta un poco el vino."
    },
    "dr6-4:wain": {
        "en": "I don’t like wine very much.",
        "de": "Ich mag Wein nicht besonders.",
        "it": "Non mi piace molto il vino.",
        "fr": "Je n’aime pas beaucoup le vin.",
        "es": "No me gusta mucho el vino."
    },
    "dr6-5:wain": {
        "en": "I don’t like wine at all.",
        "de": "Ich mag Wein überhaupt nicht.",
        "it": "Non mi piace affatto il vino.",
        "fr": "Je n’aime pas du tout le vin.",
        "es": "No me gusta nada el vino."
    },
    "dr6-6:wain": {
        "en": "I dislike wine.",
        "de": "Ich mag Wein nicht.",
        "it": "Non mi piace il vino.",
        "fr": "Je n’aime pas le vin.",
        "es": "No me gusta el vino."
    },
    "dr6-1:biiru": {
        "en": "I really like beer.",
        "de": "Ich mag Bier sehr gern.",
        "it": "Mi piace moltissimo la birra.",
        "fr": "J’aime vraiment la bière.",
        "es": "Me gusta mucho la cerveza."
    },
    "dr6-2:biiru": {
        "en": "I fairly like beer.",
        "de": "Ich mag Bier ziemlich gern.",
        "it": "Mi piace abbastanza la birra.",
        "fr": "J’aime assez la bière.",
        "es": "Me gusta bastante la cerveza."
    },
    "dr6-3:biiru": {
        "en": "I slightly like beer.",
        "de": "Ich mag Bier ein bisschen.",
        "it": "Mi piace un po’ la birra.",
        "fr": "J’aime un peu la bière.",
        "es": "Me gusta un poco la cerveza."
    },
    "dr6-4:biiru": {
        "en": "I don’t like beer very much.",
        "de": "Ich mag Bier nicht besonders.",
        "it": "Non mi piace molto la birra.",
        "fr": "Je n’aime pas beaucoup la bière.",
        "es": "No me gusta mucho la cerveza."
    },
    "dr6-5:biiru": {
        "en": "I don’t like beer at all.",
        "de": "Ich mag Bier überhaupt nicht.",
        "it": "Non mi piace affatto la birra.",
        "fr": "Je n’aime pas du tout la bière.",
        "es": "No me gusta nada la cerveza."
    },
    "dr6-6:biiru": {
        "en": "I dislike beer.",
        "de": "Ich mag Bier nicht.",
        "it": "Non mi piace la birra.",
        "fr": "Je n’aime pas la bière.",
        "es": "No me gusta la cerveza."
    },
    "dr6-1:omizu": {
        "en": "I really like water.",
        "de": "Ich mag Wasser sehr gern.",
        "it": "Mi piace moltissimo l’acqua.",
        "fr": "J’aime vraiment l’eau.",
        "es": "Me gusta mucho el agua."
    },
    "dr6-2:omizu": {
        "en": "I fairly like water.",
        "de": "Ich mag Wasser ziemlich gern.",
        "it": "Mi piace abbastanza l’acqua.",
        "fr": "J’aime assez l’eau.",
        "es": "Me gusta bastante el agua."
    },
    "dr6-3:omizu": {
        "en": "I slightly like water.",
        "de": "Ich mag Wasser ein bisschen.",
        "it": "Mi piace un po’ l’acqua.",
        "fr": "J’aime un peu l’eau.",
        "es": "Me gusta un poco el agua."
    },
    "dr6-4:omizu": {
        "en": "I don’t like water very much.",
        "de": "Ich mag Wasser nicht besonders.",
        "it": "Non mi piace molto l’acqua.",
        "fr": "Je n’aime pas beaucoup l’eau.",
        "es": "No me gusta mucho el agua."
    },
    "dr6-5:omizu": {
        "en": "I don’t like water at all.",
        "de": "Ich mag Wasser überhaupt nicht.",
        "it": "Non mi piace affatto l’acqua.",
        "fr": "Je n’aime pas du tout l’eau.",
        "es": "No me gusta nada el agua."
    },
    "dr6-6:omizu": {
        "en": "I dislike water.",
        "de": "Ich mag Wasser nicht.",
        "it": "Non mi piace l’acqua.",
        "fr": "Je n’aime pas l’eau.",
        "es": "No me gusta el agua."
    }
};

const words = {};
function W(id, kanji, hira, romaji, meaning, cue, english) {
    words[id] = {
        kanji,
        hira,
        romaji,
        meaning,
        cue: cue || kanji,
        english: english || meaning
    };
    STTDisplay.register(kanji, hira, meaning);
    if (cue && cue !== kanji) STTDisplay.register(cue, hira, meaning);
}

// Vocabulary: cues & display models strictly obey Genki L3–L5 kanji (43 kanji; 0 unlearned kanji).
W('koko', 'ここ', 'ここ', 'koko', 'here');
W('machi', 'まち', 'まち', 'machi', 'town');
W('konomachi', 'このまち', 'このまち', 'kono machi', 'this town');
W('tanoshii', 'たのしい', 'たのしい', 'tanoshii', 'fun');
W('suteki', 'すてき', 'すてき', 'suteki', 'nice');
W('ookii', 'おおきい', 'おおきい', 'ōkii', 'big');
W('chiisai', 'ちいさい', 'ちいさい', 'chiisai', 'small');
W('atarashii', 'あたらしい', 'あたらしい', 'atarashii', 'new');
W('furui', 'ふるい', 'ふるい', 'furui', 'old');
W('kirei', 'きれい', 'きれい', 'kirei', 'beautiful');
W('shizuka', 'しずか', 'しずか', 'shizuka', 'quiet');
W('nigiyaka', 'にぎやか', 'にぎやか', 'nigiyaka', 'lively');
W('yuumei', 'ゆうめい', 'ゆうめい', 'yūmei', 'famous');
W('tenki', '天気', 'てんき', 'tenki', 'weather');
W('ii', 'いい', 'いい', 'ii', 'good');
W('sensei', 'せんせい', 'せんせい', 'sensei', 'teacher');
W('kakkoii', 'かっこいい', 'かっこいい', 'kakkoii', 'handsome');
W('ofuro', 'おふろ', 'おふろ', 'ofuro', 'bath');
W('kimochiii', 'きもちいい', 'きもちいい', 'kimochiii', 'feel good');
W('sonoinu', 'そのいぬ', 'そのいぬ', 'sono inu', 'that dog');
W('atamagaii', 'あたまがいい', 'あたまがいい', 'atama ga ii', 'smart');
W('watashi', '私', 'わたし', 'watashi', 'I', 'わたし');
W('iie', 'いいえ', 'いいえ', 'iie', 'no');
W('uun', 'ううん', 'ううん', 'uun', 'no');
W('nasakenai', 'なさけない', 'なさけない', 'nasakenai', 'pathetic');
W('eiga', 'えいが', 'えいが', 'eiga', 'movie');
W('tsumaranai', 'つまらない', 'つまらない', 'tsumaranai', 'boring');
W('heya', 'へや', 'へや', 'heya', 'room');
W('kitanai', 'きたない', 'きたない', 'kitanai', 'dirty');
W('abunai', 'あぶない', 'あぶない', 'abunai', 'dangerous');
W('tomodachi', 'ともだち', 'ともだち', 'tomodachi', 'friend');
W('sukunai', 'すくない', 'すくない', 'sukunai', 'few');
W('konotokei', 'このとけい', 'このとけい', 'kono tokei', 'this watch');
W('basu', 'バス', 'バス', 'basu', 'bus');
W('takai', 'たかい', 'たかい', 'takai', 'expensive');
W('yasui', 'やすい', 'やすい', 'yasui', 'cheap');
W('konohon', 'この本', 'このほん', 'kono hon', 'this book');
W('omoshiroi', 'おもしろい', 'おもしろい', 'omoshiroi', 'interesting');
W('tesuto', 'テスト', 'テスト', 'tesuto', 'test');
W('muzukashii', 'むずかしい', 'むずかしい', 'muzukashii', 'difficult');
W('kantan', 'かんたん', 'かんたん', 'kantan', 'easy');
W('sonoresutoran', 'そのレストラン', 'そのレストラン', 'sono resutoran', 'that restaurant');
W('kyou', '今日', 'きょう', 'kyō', 'today', 'きょう');
W('isogashii', 'いそがしい', 'いそがしい', 'isogashii', 'busy');
W('hima', 'ひま', 'ひま', 'hima', 'free');
W('kibun', 'きぶん', 'きぶん', 'kibun', 'mood');
W('warui', 'わるい', 'わるい', 'warui', 'bad');
W('ocha', 'おちゃ', 'おちゃ', 'ocha', 'tea');
W('koohii', 'コーヒー', 'コーヒー', 'kōhī', 'coffee');
W('koora', 'コーラ', 'コーラ', 'kōra', 'cola');
W('wain', 'ワイン', 'ワイン', 'wain', 'wine');
W('biiru', 'ビール', 'ビール', 'bīru', 'beer');
W('omizu', 'お水', 'おみず', 'omizu', 'water');
W('suki', 'すき', 'すき', 'suki', 'like');
W('kirai', 'きらい', 'きらい', 'kirai', 'dislike');
W('sugoku', 'すごく', 'すごく', 'sugoku', 'really');
W('totemo', 'とても', 'とても', 'totemo', 'very');
W('maamaa', 'まぁまぁ', 'まぁまぁ', 'māmā', 'so-so');
W('chotto', 'ちょっと', 'ちょっと', 'chotto', 'a little');
W('amari', 'あまり', 'あまり', 'amari', 'not very');
W('zenzen', 'ぜんぜん', 'ぜんぜん', 'zenzen', 'not at all');

const DEGREE_ADVERBS = ['sugoku', 'totemo', 'maamaa', 'chotto', 'amari', 'zenzen'];
const DRINK_IDS = ['ocha', 'koohii', 'koora', 'wain', 'biiru', 'omizu'];

// Register STT kanji readings so Hiragana-mode STT display & comparison normalizer handle browser STT kanji.
const comparisonReadings = [
    ['気持ちいい', 'きもちいい'], ['気持ちよく', 'きもちよく'], ['気持ち良く', 'きもちよく'],
    ['頭がいい', 'あたまがいい'], ['頭が良い', 'あたまがいい'], ['頭がよく', 'あたまがよく'], ['頭が良く', 'あたまがよく'],
    ['情けない', 'なさけない'], ['情けなく', 'なさけなく'],
    ['面白い', 'おもしろい'], ['面白く', 'おもしろく'],
    ['難しい', 'むずかしい'], ['難しく', 'むずかしく'],
    ['忙しい', 'いそがしい'], ['忙しく', 'いそがしく'],
    ['新しい', 'あたらしい'], ['新しく', 'あたらしく'],
    ['楽しい', 'たのしい'], ['楽しく', 'たのしく'],
    ['大きい', 'おおきい'], ['大きく', 'おおきく'],
    ['小さい', 'ちいさい'], ['小さく', 'ちいさく'],
    ['汚い', 'きたない'], ['汚く', 'きたなく'],
    ['危ない', 'あぶない'], ['危なく', 'あぶなく'],
    ['少ない', 'すくない'], ['少なく', 'すくなく'],
    ['古い', 'ふるい'], ['古く', 'ふるく'],
    ['高い', 'たかい'], ['高く', 'たかく'],
    ['安い', 'やすい'], ['安く', 'やすく'],
    ['悪い', 'わるい'], ['悪く', 'わるく'],
    ['良い', 'いい'], ['良く', 'よく'],
    ['静か', 'しずか'], ['有名', 'ゆうめい'], ['綺麗', 'きれい'], ['素敵', 'すてき'], ['賑やか', 'にぎやか'],
    ['簡単', 'かんたん'], ['暇', 'ひま'], ['気分', 'きぶん'], ['好き', 'すき'], ['嫌い', 'きらい'],
    ['凄く', 'すごく'], ['全然', 'ぜんぜん'], ['余り', 'あまり'], ['まあまあ', 'まぁまぁ'],
    ['この町', 'このまち'], ['この街', 'このまち'], ['町', 'まち'], ['街', 'まち'],
    ['天気', 'てんき'], ['先生', 'せんせい'], ['お風呂', 'おふろ'], ['御風呂', 'おふろ'],
    ['その犬', 'そのいぬ'], ['犬', 'いぬ'], ['頭', 'あたま'],
    ['映画', 'えいが'], ['部屋', 'へや'], ['友達', 'ともだち'], ['友だち', 'ともだち'],
    ['時計', 'とけい'], ['この本', 'このほん'], ['本', 'ほん'],
    ['お茶', 'おちゃ'], ['御茶', 'おちゃ'], ['お水', 'おみず'], ['御水', 'おみず'], ['水', 'みず'],
    ['今日', 'きょう'], ['私', 'わたし']
].sort((a, b) => b[0].length - a[0].length);

for (const [k, h] of comparisonReadings) {
    STTDisplay.register(k, h);
}

// Display-only kanji -> hiragana conversion for Script Mode (preserves Katakana).
const displayDictionary = [
    ['天気', 'てんき'],
    ['この本', 'このほん'],
    ['この本', 'このほん'],
    ['お水', 'おみず'],
    ['今日', 'きょう'],
    ['私', 'わたし']
];
function displayKana(text) {
    let value = String(text ?? '');
    for (const [k, h] of displayDictionary) value = value.split(k).join(h);
    return value;
}

const JA_FILLER_PREFIX_RE = new RegExp(
    '^(?:(?:' + [...DrillAnswer.SPEECH_FILLERS.ja].sort((a, b) => b.length - a.length).join('|') + ')[、,。.?？!！\\s]*)+'
);
function leadingFillerLength(text) {
    const match = String(text ?? '').normalize('NFKC').match(JA_FILLER_PREFIX_RE);
    return match ? Array.from(match[0]).length : 0;
}
function comparisonKana(text) {
    let value = DrillAnswer.normalizeJapaneseReadings(text);
    for (const [k, h] of comparisonReadings) value = value.split(k).join(h);
    return value;
}
function hira(text) {
    return comparisonKana(String(text ?? '').normalize('NFKC'))
        .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
}
function normalizeToken(text, style) {
    const normalized = DrillAnswer.stripSpeechFillers(
        hira(text).replace(/[\[\]]/g, '').replace(/(?![?？])[\p{P}\p{Z}\s]/gu, ''),
        'ja'
    );
    return style === 'informal' ? normalized : normalized.replace(/(?<!か)(?:よね|よ|ね)(?=[?？]?$)/u, '');
}

// Adjective table: disp has 0 unlearned kanji; tts has natural kanji for TTS only.
const ADJ = {
    tanoshii:   { type: 'i',  disp: 'たのしい',     tts: '楽しい' },
    suteki:     { type: 'na', disp: 'すてき',       tts: 'すてき' },
    ookii:      { type: 'i',  disp: 'おおきい',     tts: '大きい' },
    chiisai:    { type: 'i',  disp: 'ちいさい',     tts: '小さい' },
    atarashii:  { type: 'i',  disp: 'あたらしい',   tts: '新しい' },
    furui:      { type: 'i',  disp: 'ふるい',       tts: '古い' },
    kirei:      { type: 'na', disp: 'きれい',       tts: 'きれい' },
    shizuka:    { type: 'na', disp: 'しずか',       tts: '静か' },
    nigiyaka:   { type: 'na', disp: 'にぎやか',     tts: 'にぎやか' },
    yuumei:     { type: 'na', disp: 'ゆうめい',     tts: '有名' },
    ii:         { type: 'ii', disp: 'いい',         tts: 'いい' },
    kakkoii:    { type: 'ii', disp: 'かっこいい',   tts: 'かっこいい' },
    kimochiii:  { type: 'ii', disp: 'きもちいい',   tts: '気持ちいい' },
    atamagaii:  { type: 'ii', disp: 'あたまがいい', tts: '頭がいい' },
    nasakenai:  { type: 'i',  disp: 'なさけない',   tts: '情けない' },
    tsumaranai: { type: 'i',  disp: 'つまらない',   tts: 'つまらない' },
    kitanai:    { type: 'i',  disp: 'きたない',     tts: '汚い' },
    abunai:     { type: 'i',  disp: 'あぶない',     tts: '危ない' },
    sukunai:    { type: 'i',  disp: 'すくない',     tts: '少ない' },
    takai:      { type: 'i',  disp: 'たかい',       tts: '高い' },
    yasui:      { type: 'i',  disp: 'やすい',       tts: '安い' },
    omoshiroi:  { type: 'i',  disp: 'おもしろい',   tts: '面白い' },
    muzukashii: { type: 'i',  disp: 'むずかしい',   tts: '難しい' },
    kantan:     { type: 'na', disp: 'かんたん',     tts: '簡単' },
    isogashii:  { type: 'i',  disp: 'いそがしい',   tts: '忙しい' },
    hima:       { type: 'na', disp: 'ひま',         tts: '暇' },
    warui:      { type: 'i',  disp: 'わるい',       tts: '悪い' },
    suki:       { type: 'na', disp: 'すき',         tts: '好き' },
    kirai:      { type: 'na', disp: 'きらい',       tts: '嫌い' }
};

const SUBJ = {
    koko:          { disp: 'ここ',           tts: 'ここ' },
    konomachi:     { disp: 'このまち',       tts: 'この町' },
    tenki:         { disp: '天気',           tts: '天気' },
    sensei:        { disp: 'せんせい',       tts: '先生' },
    ofuro:         { disp: 'おふろ',         tts: 'お風呂' },
    sonoinu:       { disp: 'そのいぬ',       tts: 'その犬' },
    watashi:       { disp: '私',             tts: '私' },
    eiga:          { disp: 'えいが',         tts: '映画' },
    heya:          { disp: 'へや',           tts: '部屋' },
    machi:         { disp: 'まち',           tts: '町' },
    tomodachi:     { disp: 'ともだち',       tts: '友達' },
    konotokei:     { disp: 'このとけい',     tts: 'この時計' },
    basu:          { disp: 'バス',           tts: 'バス' },
    konohon:       { disp: 'この本',         tts: 'この本' },
    tesuto:        { disp: 'テスト',         tts: 'テスト' },
    sonoresutoran: { disp: 'そのレストラン', tts: 'そのレストラン' },
    kyou:          { disp: '今日',           tts: '今日' },
    kibun:         { disp: 'きぶん',         tts: '気分' },
    ocha:          { disp: 'おちゃ',         tts: 'お茶' },
    koohii:        { disp: 'コーヒー',       tts: 'コーヒー' },
    koora:         { disp: 'コーラ',         tts: 'コーラ' },
    wain:          { disp: 'ワイン',         tts: 'ワイン' },
    biiru:         { disp: 'ビール',         tts: 'ビール' },
    omizu:         { disp: 'お水',           tts: 'お水' }
};

function adjModify(adjId, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    return a.type === 'na' ? base + 'な' : base;
}
function adjQuestionClause(adjId, style, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    return style === 'formal' ? base + 'ですか。' : style === 'informal' ? base + 'か？' : base + '？';
}
function adjPositiveClause(adjId, style, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    if (style === 'formal') return base + 'です';
    if (a.type === 'na') return style === 'casual' ? base + 'だよ' : base + 'だ';
    return style === 'casual' ? base + 'よ' : base;
}
function adjNegativeClause(adjId, style, forTts = false) {
    const a = ADJ[adjId];
    const base = forTts ? a.tts : a.disp;
    let negCore;
    if (a.type === 'na') {
        negCore = base + 'じゃない';
    } else if (a.type === 'ii') {
        negCore = base.slice(0, -2) + 'よくない';
    } else {
        negCore = base.slice(0, -1) + 'くない';
    }
    if (style === 'formal') return negCore + 'です';
    return style === 'casual' ? negCore + 'よ' : negCore;
}
function adjPositiveCandidateCores(adjId, style) {
    const a = ADJ[adjId];
    const base = a.disp;
    if (style === 'formal') return [base + 'です'];
    if (a.type === 'na') return [base + 'だ'];
    return [base];
}
function adjNegativeCandidateCores(adjId, style) {
    const a = ADJ[adjId];
    const base = a.disp;
    if (a.type === 'na') {
        if (style === 'formal') return [base + 'じゃないです', base + 'じゃありません', base + 'ではありません', base + 'ではないです'];
        return [base + 'じゃない', base + 'ではない'];
    }
    const stem = a.type === 'ii' ? base.slice(0, -2) + 'よく' : base.slice(0, -1) + 'く';
    if (style === 'formal') return [stem + 'ないです', stem + 'ありません'];
    return [stem + 'ない'];
}

const POS_RESPONSE_BY_STYLE = {
    formal: ['', 'はい、'],
    informal: ['', 'はい、'],
    casual: ['', 'うん、', 'はい、']
};
const NEG_RESPONSE_BY_STYLE = {
    formal: ['', 'いいえ、', 'いいや、'],
    informal: ['', 'いいえ、', 'いや、'],
    casual: ['', 'ううん、', 'いや、']
};
function responseLeadModel(polarity, style) {
    if (style === 'informal') return '';
    if (polarity === 'yes') return style === 'casual' ? 'うん、' : 'はい、';
    return style === 'casual' ? 'ううん、' : 'いいえ、';
}

// Build display model (0 unlearned kanji), TTS model (natural kanji), and accepted candidates for any row spec.
function buildRowContent(spec, style = speechStyle) {
    const kind = spec.pattern;
    if (kind === 'modify') {
        const ending = style === 'formal' ? 'です。' : style === 'casual' ? 'だよ。' : 'だ。';
        const dispMod = adjModify(spec.adj, false);
        const ttsMod = adjModify(spec.adj, true);
        const text = `ここは、${dispMod}まち${ending}`;
        const ttsText = `ここは、${ttsMod}町${ending}`;
        const baseCore = `ここは、${dispMod}まち${style === 'formal' ? 'です' : 'だ'}`;
        const accepted = style === 'casual' ? [baseCore + '。', baseCore + 'よ。'] : [baseCore + '。'];
        return { text, ttsText, question: false, accepted };
    }
    if (kind === 'pred-q') {
        const s = SUBJ[spec.subj];
        const text = `${s.disp}は、${adjQuestionClause(spec.adj, style, false)}`;
        const ttsText = `${s.tts}は、${adjQuestionClause(spec.adj, style, true)}`;
        const base = `${s.disp}は、${ADJ[spec.adj].disp}`;
        const accepted = style === 'formal'
            ? [base + 'ですか', base + 'ですか？']
            : style === 'informal'
                ? [base, base + '？', base + 'か', base + 'か？']
                : [base, base + '？'];
        return { text, ttsText, question: true, accepted };
    }
    if (kind === 'pred-a') {
        const polarity = spec.polarity;
        const s = SUBJ[spec.subj];
        const lead = responseLeadModel(polarity, style);
        const dispPred = polarity === 'yes' ? adjPositiveClause(spec.adj, style, false) : adjNegativeClause(spec.adj, style, false);
        const ttsPred = polarity === 'yes' ? adjPositiveClause(spec.adj, style, true) : adjNegativeClause(spec.adj, style, true);
        const text = `${lead}${dispPred}。`;
        const ttsText = `${lead}${ttsPred}。`;
        const cores = polarity === 'yes' ? adjPositiveCandidateCores(spec.adj, style) : adjNegativeCandidateCores(spec.adj, style);
        const leads = polarity === 'yes' ? POS_RESPONSE_BY_STYLE[style] : NEG_RESPONSE_BY_STYLE[style];
        const subjs = ['', `${s.disp}は、`];
        const particles = style === 'casual' ? ['', 'よ'] : [''];
        const accepted = [];
        for (const l of leads) {
            for (const sb of subjs) {
                for (const core of cores) {
                    for (const pt of particles) {
                        accepted.push(`${l}${sb}${core}${pt}。`);
                    }
                }
            }
        }
        return { text, ttsText, question: false, accepted };
    }
    if (kind === 'opp-q') {
        const s = SUBJ[spec.subj];
        const text = `${s.disp}は、${adjQuestionClause(spec.adj1, style, false)}${adjQuestionClause(spec.adj2, style, false)}`;
        const ttsText = `${s.tts}は、${adjQuestionClause(spec.adj1, style, true)}${adjQuestionClause(spec.adj2, style, true)}`;
        const b1 = `${s.disp}は、${ADJ[spec.adj1].disp}`;
        const b2 = ADJ[spec.adj2].disp;
        const ends = style === 'formal'
            ? ['ですか', 'ですか？']
            : style === 'informal'
                ? ['', '？', 'か', 'か？']
                : ['', '？'];
        const accepted = [];
        for (const e1 of ends) {
            for (const e2 of ends) {
                accepted.push(`${b1}${e1}${b2}${e2}`);
            }
        }
        return { text, ttsText, question: true, accepted };
    }
    if (kind === 'opp-a') {
        const polarity = spec.polarity;
        const s = SUBJ[spec.subj];
        const c1Disp = polarity === 'yes' ? adjPositiveClause(spec.adj1, style, false) : adjNegativeClause(spec.adj1, style, false);
        const c2Disp = polarity === 'yes' ? adjNegativeClause(spec.adj2, style, false) : adjPositiveClause(spec.adj2, style, false);
        const c1Tts = polarity === 'yes' ? adjPositiveClause(spec.adj1, style, true) : adjNegativeClause(spec.adj1, style, true);
        const c2Tts = polarity === 'yes' ? adjNegativeClause(spec.adj2, style, true) : adjPositiveClause(spec.adj2, style, true);
        const text = `${c1Disp}。${c2Disp}。`;
        const ttsText = `${c1Tts}。${c2Tts}。`;
        const cores1 = polarity === 'yes' ? adjPositiveCandidateCores(spec.adj1, style) : adjNegativeCandidateCores(spec.adj1, style);
        const cores2 = polarity === 'yes' ? adjNegativeCandidateCores(spec.adj2, style) : adjPositiveCandidateCores(spec.adj2, style);
        const leads = polarity === 'yes' ? POS_RESPONSE_BY_STYLE[style] : NEG_RESPONSE_BY_STYLE[style];
        const subjs = ['', `${s.disp}は、`];
        const p1List = style === 'informal' ? [''] : ['', 'よ', 'ね', 'よね'];
        const p2List = style === 'casual' ? ['', 'よ'] : [''];
        const accepted = [];
        for (const l of leads) {
            for (const sb of subjs) {
                for (const k1 of cores1) {
                    for (const p1 of p1List) {
                        for (const k2 of cores2) {
                            for (const p2 of p2List) {
                                accepted.push(`${l}${sb}${k1}${p1}。${k2}${p2}。`);
                            }
                        }
                    }
                }
            }
        }
        return { text, ttsText, question: false, accepted };
    }
    if (kind === 'degree') {
        const s = SUBJ[spec.subj];
        const adv = spec.adverb ? words[spec.adverb].kanji : '';
        const isNeg = spec.adverb === 'amari' || spec.adverb === 'zenzen';
        const dispPred = isNeg ? adjNegativeClause(spec.adj, style, false) : adjPositiveClause(spec.adj, style, false);
        const ttsPred = isNeg ? adjNegativeClause(spec.adj, style, true) : adjPositiveClause(spec.adj, style, true);
        const text = `${s.disp}が、${adv}${dispPred}。`;
        const ttsText = `${s.tts}が、${adv}${ttsPred}。`;
        const cores = isNeg ? adjNegativeCandidateCores(spec.adj, style) : adjPositiveCandidateCores(spec.adj, style);
        const prefixes = spec.allowWatashi ? ['', '私は、'] : [''];
        const particles = style === 'casual' ? ['', 'よ'] : [''];
        const accepted = [];
        for (const pf of prefixes) {
            for (const core of cores) {
                for (const pt of particles) {
                    accepted.push(`${pf}${s.disp}が、${adv}${core}${pt}。`);
                }
            }
        }
        return { text, ttsText, question: false, accepted };
    }
    return { text: '', ttsText: '', question: false, accepted: [] };
}

function qaPair(prefix, index, subj, adj, { yn = false } = {}) {
    const baseId = `${prefix}-${index}`;
    const qSpec = {
        id: `${baseId}-q`,
        kind: 'Q',
        qa: 'question',
        pattern: 'pred-q',
        subj,
        adj,
        cueIds: [subj, adj]
    };
    const aSpec = yn
        ? {
            id: `${baseId}-a`,
            kind: 'A',
            qa: 'response',
            yn: true,
            subj,
            adj,
            cueIds: []
        }
        : {
            id: `${baseId}-a`,
            kind: 'A',
            qa: 'answer',
            pattern: 'pred-a',
            polarity: 'no',
            subj,
            adj,
            cueIds: [adj],
            negCueAnswer: true
        };
    return [qSpec, aSpec];
}

function oppPair(prefix, index, subj, adj1, adj2) {
    const baseId = `${prefix}-${index}`;
    return [
        {
            id: `${baseId}-q`,
            kind: 'Q',
            qa: 'question',
            pattern: 'opp-q',
            subj,
            adj1,
            adj2,
            cueIds: [subj, adj1, adj2]
        },
        {
            id: `${baseId}-a`,
            kind: 'A',
            qa: 'response',
            yn: true,
            opp: true,
            subj,
            adj1,
            adj2,
            cueIds: []
        }
    ];
}

const EX6_LEVELS = [
    { id: 'ex6-1', subj: 'kibun', adverb: 'sugoku', adj: 'ii', cueIds: ['kibun', 'sugoku', 'ii'] },
    { id: 'ex6-2', subj: 'kibun', adverb: 'totemo', adj: 'ii', cueIds: ['kibun', 'totemo', 'ii'] },
    { id: 'ex6-3', subj: 'kibun', adverb: 'maamaa', adj: 'ii', cueIds: ['kibun', 'maamaa', 'ii'] },
    { id: 'ex6-4', subj: 'kibun', adverb: 'chotto', adj: 'ii', cueIds: ['kibun', 'chotto', 'ii'] },
    { id: 'ex6-5', subj: 'kibun', adverb: 'amari',  adj: 'ii', cueIds: ['kibun', 'amari', 'ii'] },
    { id: 'ex6-6', subj: 'kibun', adverb: 'zenzen', adj: 'ii', cueIds: ['kibun', 'zenzen', 'ii'] },
    { id: 'ex6-7', subj: 'kibun', adverb: null,     adj: 'warui', cueIds: ['kibun', 'warui'] }
];

const DR6_LEVELS = [
    { id: 'dr6-1', adverb: 'sugoku', adj: 'suki',  cueIds: ['sugoku', 'suki'] },
    { id: 'dr6-2', adverb: 'maamaa', adj: 'suki',  cueIds: ['maamaa', 'suki'] },
    { id: 'dr6-3', adverb: 'chotto', adj: 'suki',  cueIds: ['chotto', 'suki'] },
    { id: 'dr6-4', adverb: 'amari',  adj: 'suki',  cueIds: ['amari', 'suki'] },
    { id: 'dr6-5', adverb: 'zenzen', adj: 'suki',  cueIds: ['zenzen', 'suki'] },
    { id: 'dr6-6', adverb: null,     adj: 'kirai', cueIds: ['kirai'] }
];

const sections = [
    {
        title: 'Drill 1: Describe a Noun with Adjectives',
        instruction: 'Describe your town using い- and な-adjectives.',
        examples: [
            { id: 'ex1-1', pattern: 'modify', adj: 'tanoshii', cueIds: ['koko', 'tanoshii', 'machi'], highlightKind: 'ex1-i' },
            { id: 'ex1-2', pattern: 'modify', adj: 'kirei',    cueIds: ['koko', 'kirei', 'machi'],    highlightKind: 'ex1-na' }
        ],
        cards: ['ookii', 'chiisai', 'atarashii', 'furui', 'suteki', 'shizuka', 'nigiyaka', 'yuumei'].map((adj, i) => [
            { id: `dr1-${i + 1}`, pattern: 'modify', adj, cueIds: ['koko', adj, 'machi'] }
        ])
    },
    {
        title: 'Drill 2: Predicate; Subjectは Adjective',
        instruction: 'Use the Y/N buttons to practice both affirmative and negative answers about the town.',
        examples: [
            { id: 'ex2-1-q',   kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'konomachi', adj: 'tanoshii', cueIds: ['konomachi', 'tanoshii'], highlightKind: 'ex2-tanoshii' },
            { id: 'ex2-1-yes', kind: 'A', qa: 'response', pattern: 'pred-a', polarity: 'yes', answer: 'yes', subj: 'konomachi', adj: 'tanoshii', cueIds: [], replyRow: true, highlightKind: 'ex2-tanoshii' },
            { id: 'ex2-1-no',  kind: '',  qa: 'response', pattern: 'pred-a', polarity: 'no',  answer: 'no',  subj: 'konomachi', adj: 'tanoshii', cueIds: [], replyRow: true, highlightKind: 'ex2-ku' },
            { id: 'ex2-2-q',   kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'konomachi', adj: 'kirei',    cueIds: ['konomachi', 'kirei'], highlightKind: 'ex2-pred-kirei' },
            { id: 'ex2-2-yes', kind: 'A', qa: 'response', pattern: 'pred-a', polarity: 'yes', answer: 'yes', subj: 'konomachi', adj: 'kirei',    cueIds: [], replyRow: true, highlightKind: 'ex2-kirei' },
            { id: 'ex2-2-no',  kind: '',  qa: 'response', pattern: 'pred-a', polarity: 'no',  answer: 'no',  subj: 'konomachi', adj: 'kirei',    cueIds: [], replyRow: true, highlightKind: 'ex2-ja' }
        ],
        cards: ['ookii', 'chiisai', 'atarashii', 'furui', 'suteki', 'shizuka', 'nigiyaka', 'yuumei'].map((adj, i) =>
            qaPair('dr2', i + 1, 'konomachi', adj, { yn: true })
        )
    },
    {
        title: 'Drill 3: Irregular "〜いい" Adjectives',
        instruction: 'Answer "No" to every question—change いい to よくない.',
        examples: [
            { id: 'ex3-q', kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'tenki', adj: 'ii', cueIds: ['tenki', 'ii'], highlightKind: 'ex3-ii' },
            { id: 'ex3-a', kind: 'A', qa: 'answer',   pattern: 'pred-a', polarity: 'no', subj: 'tenki', adj: 'ii', cueIds: ['ii'], negCueAnswer: true, replyRow: true, highlightKind: 'ex3-yo' }
        ],
        cards: [
            ['sensei', 'kakkoii'],
            ['ofuro', 'kimochiii'],
            ['sonoinu', 'atamagaii']
        ].map(([subj, adj], i) => qaPair('dr3', i + 1, subj, adj, { yn: false }))
    },
    {
        title: 'Drill 4: Tricky "〜ない" い-Adjectives',
        instruction: 'Answer “No” to every question. These adjectives end in ない. Replace the final い with くない.',
        examples: [
            { id: 'ex4-q', kind: 'Q', qa: 'question', pattern: 'pred-q', subj: 'watashi', adj: 'nasakenai', cueIds: ['watashi', 'nasakenai'], highlightKind: 'ex4-nasakenai' },
            { id: 'ex4-a', kind: 'A', qa: 'answer',   pattern: 'pred-a', polarity: 'no', subj: 'watashi', adj: 'nasakenai', cueIds: ['nasakenai'], negCueAnswer: true, replyRow: true, highlightKind: 'ex4-nakunai' }
        ],
        cards: [
            ['eiga', 'tsumaranai'],
            ['heya', 'kitanai'],
            ['machi', 'abunai'],
            ['tomodachi', 'sukunai']
        ].map(([subj, adj], i) => qaPair('dr4', i + 1, subj, adj, { yn: false }))
    },
    {
        title: 'Drill 5: Opposite Adjective Pairs',
        instruction: 'Use the Y/N buttons to choose which one is true, then answer in two sentences.',
        examples: [
            { id: 'ex5-q',   kind: 'Q', qa: 'question', pattern: 'opp-q', subj: 'basu', adj1: 'yasui', adj2: 'takai', cueIds: ['basu', 'yasui', 'takai'] },
            { id: 'ex5-yes', kind: 'A', qa: 'response', pattern: 'opp-a', polarity: 'yes', answer: 'yes', subj: 'basu', adj1: 'yasui', adj2: 'takai', cueIds: [], replyRow: true },
            { id: 'ex5-no',  kind: '',  qa: 'response', pattern: 'opp-a', polarity: 'no',  answer: 'no',  subj: 'basu', adj1: 'yasui', adj2: 'takai', cueIds: [], replyRow: true }
        ],
        cards: [
            ['konohon', 'omoshiroi', 'tsumaranai'],
            ['tesuto', 'kantan', 'muzukashii'],
            ['sonoresutoran', 'nigiyaka', 'shizuka'],
            ['kyou', 'hima', 'isogashii']
        ].map(([subj, adj1, adj2], i) => oppPair('dr5', i + 1, subj, adj1, adj2))
    },
    {
        title: 'Drill 6: Degrees of Intensity',
        instruction: 'Select an item and express different levels of feeling or preference.',
        examples: EX6_LEVELS.map(level => ({
            ...level,
            pattern: 'degree',
            highlightKind: 'ex6-degree'
        })),
        cards: DR6_LEVELS.map(level => [
            { ...level, selectDrink: true }
        ])
    }
];

function makeRow(id, spec, extra = {}) {
    const r = { id, ...spec, ...extra };
    r.style = speechStyle;
    if (r.unselected) {
        r.question = false;
        r.text = '';
        r.hira = '';
        r.ttsText = '';
        r.translationKey = '';
        r.answerRule = null;
        r.refs = [];
        return r;
    }
    const built = buildRowContent(r, r.style);
    r.question = built.question;
    r.text = built.text;
    r.hira = displayKana(r.text);
    r.ttsText = built.ttsText;
    r.translationKey = r.selectDrink
        ? `${r.id}:${r.drinkId}`
        : r.yn
            ? `${r.id}:${r.answer}`
            : (r.answer ? `${r.id}:${r.answer}` : r.id);
    r.answerRule = { type: 'exact', accepted: built.accepted };
    r.refs = r.text ? [r.text, r.hira, ...built.accepted] : [];
    if (r.text) STTDisplay.register(r.text, r.hira);
    return r;
}

function rowsFor(si) {
    return (sections[si]?.cards || []).map(card => card.map(spec => {
        if (spec.yn) {
            const answer = choices.get(spec.id);
            if (!answer) {
                return makeRow(spec.id, spec, { unselected: true });
            }
            const pattern = spec.opp ? 'opp-a' : 'pred-a';
            return makeRow(spec.id, { ...spec, pattern, polarity: answer, answer, responsePolarity: answer }, { unselected: false });
        }
        if (spec.selectDrink) {
            const drinkId = choices.get(spec.id) || '';
            if (!drinkId) {
                return makeRow(spec.id, spec, { drinkId: '', unselected: true });
            }
            return makeRow(spec.id, { ...spec, pattern: 'degree', subj: drinkId, drinkId, allowWatashi: true }, { unselected: false });
        }
        return makeRow(spec.id, spec);
    }));
}

function styledModelText(spec, style = speechStyle) {
    return buildRowContent(spec, style).text;
}
function styledTtsText(spec, style = speechStyle) {
    return buildRowContent(spec, style).ttsText;
}
function styleAnswerCandidates(spec, style = speechStyle) {
    return buildRowContent(spec, style).accepted;
}

function classifyAnswer(raw, r) {
    if (!r || r.unselected || !r.answerRule) return null;
    const rawAccepted = r.answerRule.accepted || [];
    const candidates = r.question
        ? [...new Set(rawAccepted.flatMap(c => {
            const base = String(c).replace(/[?？。]+$/u, '');
            return [c, base, base + '？'];
        }))]
        : rawAccepted;
    const normalizeForAnswer = text => normalizeToken(text, r.style);
    return DrillAnswer.classifyThreeStage(
        raw,
        candidates,
        normalizeForAnswer,
        undefined,
        { japanese: { style: r.style, question: r.question } }
    );
}
function evaluateAnswer(raw, r) { return classifyAnswer(raw, r)?.judgment || null; }
function matchesAnswer(raw, r) { return evaluateAnswer(raw, r) === 'accepted'; }

function keyFor(r) {
    if (r.yn) return `${r.id}:${r.unselected ? 'unselected' : r.answer}`;
    if (r.selectDrink) return `${r.id}:${r.unselected ? 'unselected' : r.drinkId}`;
    return `${r.id}:fixed`;
}

function word(id, shown, markup) {
    const w = words[id];
    const baseText = shown ?? w[scriptMode === 'kanji' ? 'cue' : 'hira'];
    const isAdv = DEGREE_ADVERBS.includes(id);
    const tone = (id === 'amari' || id === 'zenzen') ? 'negative' : 'positive';
    const inner = markup ?? (isAdv
        ? `<strong class="degree-adverb degree-${tone}">${escape(baseText)}</strong>`
        : escape(baseText));
    const tip = escape(w.romaji + ', ' + w.meaning);
    if (hintMode === 'off') return '<span class="target-word">' + inner + '</span>';
    if (hintMode === 'paren') return '<span class="target-word">' + inner + '</span><span class="vocab-inline">(' + tip + ')</span>';
    return '<span class="tooltip-wrap"><span class="target-word">' + inner + '</span><span class="tooltip-tip">' + tip + '</span></span>';
}

function cues(r, isDrill = false) {
    let ids = [...(r.cueIds || [])];
    if (!ids.length) return '';
    if (r.negCueAnswer) {
        if (speechStyle === 'formal') ids = ['iie', r.adj];
        else if (speechStyle === 'casual') ids = ['uun', r.adj];
        else ids = [r.adj];
    }
    const negSuffix = (r.negCueAnswer && speechStyle === 'informal') ? '<span class="p51-neg-mark">⊖</span>' : '';
    if (isDrill && englishCues) {
        return ids.map(id => {
            const eng = escape(words[id]?.english || id);
            if (DEGREE_ADVERBS.includes(id)) {
                const tone = (id === 'amari' || id === 'zenzen') ? 'negative' : 'positive';
                return `<span class="target-word"><strong class="degree-adverb degree-${tone}">${eng}</strong></span>`;
            }
            return '<span class="target-word">' + eng + '</span>';
        }).join(' / ') + negSuffix;
    }
    return ids.map(id => {
        const w = word(id);
        return hintMode === 'paren' ? '<span class="display-cue-unit">' + w + '</span>' : w;
    }).join(hintMode === 'paren' ? '' : '/') + negSuffix;
}

function exampleModelHTML(r) {
    let text = scriptMode === 'kanji' ? r.text : r.hira;
    const kind = r.highlightKind;
    const tipSpan = (inner, tip, extraClass = '') =>
        `<span class="optional-particle tooltip-wrap${extraClass ? ' ' + extraClass : ''}" tabindex="0">${inner}<span class="tooltip-tip">${escape(tip)}</span></span>`;
    if (kind === 'ex1-i') {
        const tip = 'A final hiragana い can be a clue that a word may be an い-adjective.';
        return escape(text).replace('たのしい', `<strong class="grammar-highlight">たのし${tipSpan('<span class="p51-na-highlight">い</span>', tip)}</strong>`);
    }
    if (kind === 'ex1-na') {
        const kireiTip = 'きれい can be written in kanji as 綺麗. The final い is part of the word, not an い-adjective ending.';
        const naTip = 'A な-adjective uses な to connect to the noun it describes.';
        return escape(text).replace('きれいな', `<strong class="grammar-highlight">${tipSpan('きれい', kireiTip)}${tipSpan('<span class="p51-na-highlight">な</span>', naTip, 'p51-na-gap')}</strong>`);
    }
    if (kind === 'ex2-tanoshii') {
        return escape(text).replace('たのしい', '<strong class="grammar-highlight">たのしい</strong>');
    }
    if (kind === 'ex2-ku') {
        const kuTip = 'For an い-adjective, the い ending changes to くない in a negative sentence.';
        return escape(text).replace('たのしくない', `<strong class="grammar-highlight">たのし</strong><strong class="degree-negative">${tipSpan('く', kuTip)}ない</strong>`);
    }
    if (kind === 'ex2-pred-kirei') {
        const tip = 'In a predicate, a な-adjective appears without な. A word’s form alone may not show whether it is a な-adjective or a noun, so learn its word class with its meaning.';
        return escape(text).replace('きれい', `<strong class="grammar-highlight">${tipSpan('きれい', tip)}</strong>`);
    }
    if (kind === 'ex2-kirei') {
        return escape(text).replace('きれい', '<strong class="grammar-highlight">きれい</strong>');
    }
    if (kind === 'ex2-ja') {
        const jaTip = 'A な-adjective uses じゃない in a negative sentence.';
        return escape(text).replace('きれいじゃない', `<strong class="grammar-highlight">きれい</strong><strong class="degree-negative">${tipSpan('じゃ', jaTip)}ない</strong>`);
    }
    if (kind === 'ex3-ii') {
        return escape(text).replace('いい', '<strong class="grammar-highlight">いい</strong>');
    }
    if (kind === 'ex3-yo') {
        const yoTip = 'Although いい is more commonly used today, its formal base form is よい, which gives the negative form よくない.';
        return escape(text).replace('よくない', `<strong class="grammar-highlight">${tipSpan('<span class="p51-na-highlight">よ</span>', yoTip)}</strong><strong class="degree-negative">くない</strong>`);
    }
    if (kind === 'ex4-nasakenai') {
        return escape(text).replace('なさけない', '<strong class="grammar-highlight">なさけない</strong>');
    }
    if (kind === 'ex4-nakunai') {
        return escape(text).replace('なさけなくない', '<strong class="grammar-highlight">なさけ<span class="p51-na-highlight">な</span></strong><strong class="degree-negative">くない</strong>');
    }
    if (kind === 'ex6-degree') {
        let html = escape(text);
        if (r.adverb) {
            const advText = escape(words[r.adverb].kanji);
            const tone = (r.adverb === 'amari' || r.adverb === 'zenzen') ? 'negative' : 'positive';
            html = html.replace(advText, `<strong class="degree-adverb degree-${tone}">${advText}</strong>`);
            if (tone === 'negative') {
                html = html.replace('よくない', 'よ<strong class="degree-negative">くない</strong>');
            }
        }
        return html;
    }
    return escape(text);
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
            playingAudio.src = '';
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

function speechText(text) { return String(text || '').replace(/^ううん、/, 'ううんん、'); }

const VOICE_STORAGE_KEY = 'october2026.selectedVoiceName';
let preferredVoice = null;
let selectedVoiceName = null;

function voicePriorityRank(v) {
    if (DrillAudio.isChromeJapanese3(v)) return -1;
    const name = (v && v.name) ? v.name : '';
    if (/chrome os/i.test(name)) return 0;
    if (/google/i.test(name)) return 1;
    if (/nanami/i.test(name)) return 2;
    if (/keita/i.test(name)) return 3;
    if (/haruka/i.test(name)) return 4;
    return 5;
}

function setupPreferredVoice() {
    try {
        const synth = window.speechSynthesis;
        const voices = synth ? synth.getVoices() : [];
        const japanese = (voices || [])
            .filter(v => v && v.lang && /^ja(?:$|[-_])/i.test(v.lang))
            .sort((a, b) => voicePriorityRank(a) - voicePriorityRank(b));

        let savedName = null;
        try {
            savedName = localStorage.getItem(VOICE_STORAGE_KEY);
        } catch (e) {}
        if (!savedName) savedName = selectedVoiceName;

        let selected = savedName ? japanese.find(v => v.name === savedName) : null;
        if (!selected) selected = japanese[0] || null;
        preferredVoice = selected;

        const selectEl = document.getElementById('voiceSelect');
        if (selectEl) {
            selectEl.setAttribute('translate', 'no');
            selectEl.classList.add('notranslate', 'is-enhanced');

            const labelEl = document.querySelector('label[for="voiceSelect"]');
            if (labelEl) labelEl.setAttribute('for', 'voiceDropdownBtn');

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
                    selectedVoiceName = selectEl.value;
                    try {
                        localStorage.setItem(VOICE_STORAGE_KEY, selectEl.value);
                    } catch (e) {}
                    setupPreferredVoice();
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
                                selectedVoiceName = v.name;
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY, v.name);
                                } catch (e) {}
                                menu.hidden = true;
                                if (btn) btn.setAttribute('aria-expanded', 'false');
                                setupPreferredVoice();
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
                    const isSelected = Boolean(selected && item.dataset.voiceName === selected.name);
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
    setupPreferredVoice();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = setupPreferredVoice;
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

    setupPreferredVoice();

    const u = new SpeechSynthesisUtterance(speechText(text));
    u.lang = 'ja-JP';
    u.rate = 0.9;
    if (preferredVoice) u.voice = preferredVoice;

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

const DIFF_TOKEN_UNITS = [...new Set([
    ...displayDictionary.map(x => x[0]),
    ...comparisonReadings.map(x => x[0]),
    ...(DrillAnswer.JAPANESE_READINGS || []).map(x => x[0])
])].filter(Boolean).sort((a, b) => b.length - a.length);

function normalizeDiffChunk(unit) {
    return hira(unit).replace(/[\p{P}\p{Z}\s]/gu, '');
}
function diffTokens(text, style = speechStyle) {
    const chars = Array.from(String(text ?? '').normalize('NFKC'));
    const tokens = [];
    const skip = leadingFillerLength(chars.join(''));
    for (let i = skip; i < chars.length;) {
        const rest = chars.slice(i).join('');
        const unit = DIFF_TOKEN_UNITS.find(w => rest.startsWith(w)) || chars[i];
        const end = i + Array.from(unit).length;
        for (const c of normalizeDiffChunk(unit)) tokens.push({ value: c, start: i, end });
        i = end;
    }
    if (style !== 'informal') {
        const tail = tokens.length;
        if (tail >= 2 && tokens[tail - 2].value === 'よ' && tokens[tail - 1].value === 'ね' && (tail < 3 || tokens[tail - 3].value !== 'か')) {
            tokens.splice(tail - 2, 2);
        } else if (tail >= 1 && (tokens[tail - 1].value === 'よ' || tokens[tail - 1].value === 'ね') && (tail < 2 || tokens[tail - 2].value !== 'か')) {
            tokens.splice(tail - 1, 1);
        }
    }
    return { chars, tokens };
}
function findDiff(actual, references, style = speechStyle) {
    const a = diffTokens(actual, style);
    const candidateTokens = (Array.isArray(references) ? references : [])
        .filter(ref => typeof ref === 'string' && ref.trim())
        .map(ref => diffTokens(ref, style).tokens)
        .filter(tokens => tokens.length);
    const best = DrillAnswer.computeMismatchDiff(a.tokens, candidateTokens);
    if (!best) return null;
    const red = new Set(), gaps = new Set();
    for (const index of best.redTokenIndexes) {
        const token = a.tokens[index];
        if (token) for (let k = token.start; k < token.end; k++) red.add(k);
    }
    for (const index of best.missingTokenIndexes) {
        gaps.add(index < a.tokens.length ? a.tokens[index].start : a.tokens.length ? a.tokens[a.tokens.length - 1].end : 0);
    }
    return { chars: a.chars, red, gaps, cost: best.cost, candidateIndex: best.candidateIndex };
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
    for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: '25', height: '25', 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) {
        svg.setAttribute(key, value);
    }
    svg.classList.add('p82-incomplete-svg');
    for (const d of FOOTPRINTS_PATHS) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        svg.append(path);
    }
    return svg;
}

function showResult(key, notice = '') {
    const v = views.get(key);
    if (!v) return;
    const value = saved.get(key);
    v.result.classList.remove('not-recorded-yet', 'recording-status');
    v.result.replaceChildren();
    v.sttActions.querySelectorAll('.play-recording-btn').forEach(btn => btn.remove());
    v.mainRow.replaceChildren(v.sttActions, v.result);
    v.subRow.replaceChildren();
    v.subRow.hidden = true;
    v.correction.replaceChildren();
    v.correction.hidden = true;
    v.feedback.replaceChildren();
    v.feedback.hidden = true;
    if (session?.key === key) {
        v.result.classList.add('recording-status');
        v.result.textContent = 'Recording...';
        return;
    }
    let noticeHandledInMain = false;
    if (value?.raw?.trim()) {
        const displayed = STTDisplay.format(value.raw, {
            mode: scriptMode,
            anchor: v.result,
            context: value.modelText || v.r.text,
            page: '5.1'
        });
        const judgment = value.judgment ?? evaluateAnswer(value.raw, {
            ...v.r,
            style: value.style || v.r.style,
            question: value.question ?? v.r.question,
            answerRule: { ...v.r.answerRule, accepted: value.answerCandidates || v.r.answerRule?.accepted || [] }
        });
        if (!value.style) {
            value.judgment = judgment;
            value.status = judgment;
        }
        if (judgment === 'accepted') {
            FeedbackStatus.appendAccepted(v.result, displayed);
        } else if (judgment === 'incomplete') {
            const mark = node('span', 'p82-incomplete-mark custom-tip-wrap');
            mark.tabIndex = 0;
            mark.append(createFootprintsSvg());
            const tip = node('span', 'custom-tip-box', INCOMPLETE_TIPS[Math.floor(Math.random() * INCOMPLETE_TIPS.length)]);
            tip.setAttribute('role', 'tooltip');
            mark.append(tip);
            const reroll = () => {
                tip.textContent = INCOMPLETE_TIPS[Math.floor(Math.random() * INCOMPLETE_TIPS.length)];
                window.DrillTooltips?.position(mark, tip);
            };
            mark.addEventListener('mouseenter', reroll);
            mark.addEventListener('focus', reroll);
            const cleanText = displayed.trimEnd();
            const trailingEllipsis = /(?:…|\.\.\.)$/.test(cleanText) ? cleanText : cleanText + '…';
            v.result.append(mark, document.createTextNode(trailingEllipsis));
        } else if (judgment === 'mismatch') {
            const retry = FeedbackStatus.createRetry();
            const content = node('span', 'p00-mismatch-content');
            const start = node('span', 'p00-mismatch-start');
            const startText = node('span', 'p00-mismatch-start-text');
            start.append(retry, startText);
            const rest = node('span', 'p00-mismatch-rest');
            const candidates = (value.answerCandidates || v.r.answerRule?.accepted || []).filter(Boolean);
            let best = findDiff(displayed, candidates, value.style || v.r.style);
            if (best) best = STTDisplay.projectDiff(best, displayed);
            const chars = best?.chars || Array.from(displayed);
            let leadingCount = 0;
            for (let i = 0; i <= chars.length; i++) {
                if (best?.gaps?.has(i)) {
                    const gap = node('span', 'p00-mismatch-missing', '＿');
                    (leadingCount < 2 ? startText : rest).append(gap);
                }
                if (i === chars.length) break;
                const piece = best?.red?.has(i) ? node('span', 'p00-mismatch-error', chars[i]) : document.createTextNode(chars[i]);
                if (leadingCount < 2) {
                    startText.append(piece);
                    leadingCount++;
                } else {
                    rest.append(piece);
                }
            }
            content.append(start);
            if (rest.childNodes.length) content.append(rest);
            v.result.append(content);
        } else {
            v.result.textContent = displayed;
        }
    } else if (value?.url || notice === 'No transcription available.') {
        v.result.append(node('span', 'result-notice p81-notice', 'No transcription available.'));
        if (notice === 'No transcription available.') noticeHandledInMain = true;
    } else {
        v.result.textContent = '… Not yet';
        v.result.classList.add('not-recorded-yet');
    }
    if (value?.url) {
        const icon = window.FluentIcons ? window.FluentIcons.create('playCircle', 20, '', 'regular') : document.createTextNode('▶️');
        const play = button(icon, () => playRecording(key, play), v.isFirstRow ? 'Play your recorded voice.' : '');
        play.classList.add('play-recording-btn');
        play.dataset.audioRole = 'play';
        v.sttActions.prepend(play);
    }
    if (notice && !noticeHandledInMain) {
        v.subRow.append(node('span', 'result-notice p81-notice', notice));
        v.subRow.hidden = false;
    }
    if (value?.raw?.trim() || value?.url || notice) translationEligible.add(key);
    v.translationControl?.setEligibilityKey(key);
    v.translationControl?.setVisible(false);
    if (v.r.selectDrink) scheduleDrinkGridMeasure();
}

function node(tag, className = '', text = '') {
    const e = document.createElement(tag);
    e.className = className;
    e.textContent = text;
    return e;
}

window.__enableDrillTooltipEscapeDismiss = true;
window.DrillTooltips?.enableEscapeDismiss();

function createExampleArrowSvg() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '28');
    svg.setAttribute('height', '28');
    svg.setAttribute('viewBox', '0 0 28 28');
    svg.setAttribute('fill', '#F28C28');
    svg.setAttribute('stroke', '#F28C28');
    svg.setAttribute('stroke-width', '1');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.display = 'inline-block';
    svg.style.verticalAlign = 'middle';
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M15.7048 4.28868C15.312 3.9005 14.6788 3.90428 14.2906 4.29713C13.9025 4.68998 13.9062 5.32313 14.2991 5.71132L21.6753 13H4C3.44772 13 3 13.4477 3 14C3 14.5523 3.44772 15 4 15H21.673L14.2991 22.2864C13.9062 22.6746 13.9025 23.3078 14.2906 23.7006C14.6788 24.0935 15.312 24.0972 15.7048 23.7091L24.6318 14.888C25.127 14.3987 25.127 13.5991 24.6318 13.1097L15.7048 4.28868Z');
    path.setAttribute('fill', '#F28C28');
    path.setAttribute('stroke', '#F28C28');
    path.setAttribute('stroke-width', '1');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
    return svg;
}

function addExample(root, si) {
    const exSpecs = sections[si]?.examples;
    if (!Array.isArray(exSpecs) || !exSpecs.length) return;
    const ex = node('div', 'example-box example-text-layout p81-example');
    const hasKinds = exSpecs.some(spec => spec.kind || spec.qa);
    exSpecs.forEach((spec, ei) => {
        const r = makeRow(spec.id, spec);
        const row = node('div', 'p81-example-row' + (hasKinds ? ' p51-has-kind' : ' p81-no-kind'));
        if (hasKinds) {
            const kindText = r.kind ? (r.kind + (r.qa ? ':' : '')) : '';
            const kindEl = node('span', 'example-label-title p81-kind', kindText);
            row.append(kindEl);
        }
        const cue = node('span', 'p81-example-cue');
        if (si === 5) {
            const ids = ['kibun', ...(r.adverb ? [r.adverb] : []), r.adj];
            cue.classList.add('p51-ex6-singleline-cue');
            cue.innerHTML = ids.map(id => hintMode === 'paren' ? '<span class="display-cue-unit">' + word(id) + '</span>' : word(id)).join(hintMode === 'paren' ? '' : '/');
        } else {
            cue.innerHTML = cues(r, false);
        }

        const arrow = node('span', 'p81-arrow');
        if (!r.replyRow) {
            arrow.append(createExampleArrowSvg());
        }

        const iconSpan = node('span', 'ex-audio-icon');
        if (window.FluentIcons) iconSpan.append(window.FluentIcons.create('speaker2', 20));
        const btnContent = document.createDocumentFragment();
        btnContent.append(iconSpan);
        if (r.answer && window.AnswerIcons) {
            btnContent.append(window.AnswerIcons.create(r.answer, true));
        }
        const exTip = (si === 0 && ei === 0)
            ? 'Listen to the example.'
            : (r.answer ? (r.answer === 'yes' ? 'Listen to the affirmative model.' : 'Listen to the negative model.') : '');
        const listen = button(btnContent, () => {
            if (session || preparing) return;
            if (stoppedExButton === listen && (performance.now() - stoppedExTime) < 150) {
                stoppedExButton = null;
                return;
            }
            if (activeExButton === listen) {
                stopPlayback();
                return;
            }
            speak(r.ttsText, listen);
        }, exTip);
        listen.classList.add('ex-audio-btn');
        listen.dataset.isExAudio = 'true';
        listen.dataset.audioRole = 'listen';
        if (r.answer) {
            listen.dataset.answer = r.answer;
            listen.setAttribute('aria-label', r.answer === 'yes' ? 'Listen to affirmative model.' : 'Listen to negative model.');
        } else {
            listen.setAttribute('aria-label', 'Listen to the model sentence.');
        }

        const model = node('span', 'p81-model');
        const modelText = node('span', 'p00-model-text');
        modelText.innerHTML = exampleModelHTML(r);
        const translation = createTranslationControl(r.id, language => P51_TRANSLATIONS[r.id]?.[language] || P51_TRANSLATIONS[r.translationKey]?.[language] || '', true);
        model.append(modelText, translation);

        row.append(cue, arrow, listen, model);
        ex.append(row);
    });
    root.append(ex);
}

function addDegreeScale(root) {
    const scale = node('div', 'p81-degree-scale');
    scale.setAttribute('aria-label', 'Degree guide: strong affirmative to negative forms');
    const groups = [
        ['sugoku', '＋＋＋', 'positive'],
        ['maamaa', '＋＋',   'positive'],
        ['chotto', '＋',     'positive'],
        ['amari',  '−',      'negative'],
        ['zenzen', '−−−',    'negative']
    ];
    groups.forEach(([id, marks, sign]) => {
        const point = node('div', 'p81-degree-point degree-' + sign);
        const mark = node('span', 'p81-degree-marks', marks);
        mark.setAttribute('aria-hidden', 'true');
        const label = node('span', 'p81-degree-label');
        if (id === 'sugoku') {
            label.innerHTML = word('sugoku') + '<span class="semantic-punctuation">・</span>' + word('totemo');
        } else if (id === 'amari' || id === 'zenzen') {
            label.innerHTML = word(id) + '<strong class="degree-negative">〜ない</strong>';
        } else {
            label.innerHTML = word(id);
        }
        point.append(mark, label);
        scale.append(point);
    });
    root.append(scale);
}

function addDrinkSelect(cueCell, r) {
    const currentDrink = choices.get(r.id) || '';
    const usedDrinks = new Set(DR6_LEVELS.map(l => choices.get(l.id)).filter(Boolean));
    const availableDrinks = DRINK_IDS.filter(id => !usedDrinks.has(id) || id === currentDrink);

    const select = node('select', 'custom-select p81-select p81-activity-select p51-drink-select');
    select.setAttribute('aria-label', 'Select');
    select.dataset.choice = r.id;

    const emptyOpt = node('option', '', 'Select');
    emptyOpt.value = '';
    select.append(emptyOpt);

    for (const id of availableDrinks) {
        const w = words[id];
        const labelText = englishCues ? w.english : (scriptMode === 'kanji' ? w.cue : w.hira);
        const opt = node('option', '', labelText);
        opt.value = id;
        select.append(opt);
    }
    select.value = currentDrink;

    const selectSlot = node('span', 'p51-drink-select-slot');
    if (!englishCues && currentDrink && hintMode !== 'off') {
        const w = words[currentDrink];
        const tipText = w.romaji + ', ' + w.meaning;
        if (hintMode === 'hover') {
            const host = node('span', 'tooltip-wrap');
            const tip = node('span', 'tooltip-tip', tipText);
            host.append(select, tip);
            selectSlot.append(host);
        } else {
            const unit = node('span', 'display-cue-unit');
            unit.append(select, node('span', 'vocab-inline', '(' + tipText + ')'));
            selectSlot.append(unit);
        }
    } else {
        selectSlot.append(select);
    }
    cueCell.append(selectSlot);

    select.addEventListener('change', () => {
        if (session || preparing) return;
        stopPlayback();
        if (select.value) choices.set(r.id, select.value);
        else choices.delete(r.id);
        render();
        document.querySelector(`select[data-choice="${r.id}"]`)?.focus({ preventScroll: true });
    });
}

function updateUnlearnedLexicon() {
    const counts = $('unlearnedCounts'), isKanji = scriptMode === 'kanji';
    document.querySelectorAll('.unlearned-vocab-group code[data-beyond-kanji]').forEach(el => {
        el.textContent = isKanji ? el.dataset.beyondKanji : el.dataset.beyondHiragana;
    });
    const wordCount = document.querySelectorAll('.unlearned-vocab-group li').length;
    if (counts) counts.textContent = 'ことば(' + wordCount + '語)';
}

function setupUnlearnedAccordion() {
    const acc = $('unlearnedAccordion');
    if (!acc) return;
    try { if (sessionStorage.getItem('p51-unlearned-open') === 'true') acc.open = true; } catch (_) {}
    acc.addEventListener('toggle', () => {
        try { sessionStorage.setItem('p51-unlearned-open', String(acc.open)); } catch (_) {}
    });
}

function createLightbulbIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'p82-lightbulb-icon fluent-icon fluent-icon-lightbulb');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M12 2a7.25 7.25 0 0 1 4.48 12.94c-.28.22-.48.54-.55.89l-.45 2.17H8.52l-.45-2.17a1.75 1.75 0 0 0-.55-.89A7.25 7.25 0 0 1 12 2Zm0 1.5a5.75 5.75 0 0 0-3.55 10.27c.59.46 1 1.12 1.15 1.85l.15.73h4.5l.15-.73c.15-.73.56-1.39 1.15-1.85A5.75 5.75 0 0 0 12 3.5ZM8.76 19h6.48l-.24 1.15A2.25 2.25 0 0 1 12.8 22h-1.6a2.25 2.25 0 0 1-2.2-1.85L8.76 19Zm1.83 1.5c.14.3.44.5.81.5h1.2c.37 0 .67-.2.81-.5h-2.82Z');
    path.setAttribute('fill', 'currentColor');
    svg.append(path);
    return svg;
}

function updateYnChoice(rowId, value) {
    const entry = [...views.entries()].find(([, v]) => v.r.id === rowId);
    if (!entry) return;
    const [oldKey, v] = entry;
    const spec = sections.flatMap(section => section.cards || []).flat().find(item => item.id === rowId);
    if (!spec) return;
    choices.set(rowId, value);
    const pattern = spec.opp ? 'opp-a' : 'pred-a';
    const nextRow = makeRow(rowId, { ...spec, pattern, polarity: value, answer: value, responsePolarity: value }, { unselected: false });
    const newKey = keyFor(nextRow);
    v.r = nextRow;
    if (oldKey !== newKey) {
        views.delete(oldKey);
        views.set(newKey, v);
    }
    v.cue?.querySelectorAll('.answer-choice').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.answer === value)));
    showResult(newKey);
    sync();
}

function render() {
    updateUnlearnedLexicon();
    const root = $('drill1Container');
    views.clear();
    translationControls.clear();
    createTranslationControl.sequence = 0;
    installTranslationMenuDismissal();
    const frag = document.createDocumentFragment();
    sections.forEach((section, si) => {
        const group = node('section', 'p81-section');
        group.id = 'drill' + (si + 1);
        addExample(group, si);

        const panel = node('div', 'info-panel info-panel-task1');
        const heading = node('span', 'info-panel-title', section.title);
        const desc = node('span', 'info-panel-desc');
        desc.append(createLightbulbIcon(), document.createTextNode(section.instruction));
        panel.append(heading, desc);
        group.append(panel);

        if (si === 5) addDegreeScale(group);

        rowsFor(si).forEach((rows, index) => {
            const card = node('div', 'drill-row p81-card');
            const table = node('table', 'recording-table p81-table');
            const body = node('tbody');
            table.append(body);

            rows.forEach((r, ri) => {
                const key = keyFor(r);
                const tr = node('tr');
                tr.dataset.row = r.id;
                if (!ri) {
                    const n = node('td', 'drill-number-cell', (index + 1) + '.');
                    n.rowSpan = rows.length;
                    tr.append(n);
                }

                const cue = node('td', 'prompt-label drill-cue-cell' + (r.selectDrink ? ' p51-drink-cue-cell' : ''));
                if (r.kind) cue.append(node('span', 'example-label-title p81-kind', r.kind));

                if (r.selectDrink) {
                    addDrinkSelect(cue, r);
                }
                const content = node('span', 'p81-cue-words');
                content.innerHTML = cues(r, true);
                cue.append(content);

                if (r.yn) {
                    const ynControl = node('span', 'yn-segmented-control');
                    ynControl.setAttribute('role', 'group');
                    ynControl.setAttribute('aria-label', 'Yes or no response');
                    for (const value of ['yes', 'no']) {
                        const ynLabel = value === 'yes' ? 'Affirmative response' : 'Negative response';
                        const choose = button(window.AnswerIcons.create(value), () => {
                            if (session || preparing) return;
                            stopPlayback(false, true);
                            updateYnChoice(r.id, value);
                        }, ynLabel);
                        choose.classList.add('answer-choice');
                        choose.dataset.answer = value;
                        choose.dataset.response = r.id;
                        choose.setAttribute('aria-label', ynLabel);
                        choose.setAttribute('aria-pressed', String(!r.unselected && r.answer === value));
                        ynControl.append(choose);
                    }
                    cue.append(ynControl);
                }

                const cell = node('td', 'p81-controls');
                const line = node('div', 'recording-controls');
                const actions = node('div', 'recording-actions');
                const isFirstRow = (si === 0 && index === 0 && ri === 0);
                const listenIcon = window.FluentIcons ? window.FluentIcons.create('speaker2', 20) : document.createTextNode('🔊');
                const recIcon = window.FluentIcons ? window.FluentIcons.create('mic', 20) : document.createTextNode('🎙️');
                const viewRef = { r, si, isFirstRow, cue };

                const listen = button(listenIcon, () => {
                    if (session || preparing || viewRef.r.unselected) return;
                    if (playButton === listen) { stopPlayback(); return; }
                    speak(viewRef.r.ttsText, listen);
                }, isFirstRow ? 'Listen to the model answer.' : '');
                listen.classList.add('drill-listen-btn');
                listen.dataset.audioRole = 'listen';
                listen.setAttribute('aria-label', 'モデル音声を聞く');

                const rec = button(recIcon, () => {
                    const curKey = keyFor(viewRef.r);
                    if (session?.key === curKey) { session.stop(); return; }
                    record(curKey, viewRef.r);
                }, isFirstRow ? 'Record your answer.' : '');
                if (isFirstRow) rec.dataset.introTip = 'Record your answer.';
                rec.dataset.recVisualState = isFirstRow ? 'mic-tip' : 'mic';
                rec.classList.add('drill-record-btn');
                rec.dataset.audioRole = 'record';
                rec.setAttribute('aria-label', '音声を録音する');

                actions.append(listen, rec);
                const autostopHost = node('span', 'p82-autostop-tip-host');
                const stopUnit = rec.closest('.stop-indicator-wrap') || rec;
                stopUnit.replaceWith(autostopHost);
                autostopHost.append(stopUnit);
                const autostopTip = node('span', 'custom-tip-box', 'Autostop: ON');
                autostopTip.setAttribute('role', 'tooltip');
                autostopHost.append(autostopTip);

                const wrap = node('span', 'recording-result');
                const mainRow = node('div', 'result-main-row');
                const result = node('span', 'result-text');
                const sttActions = node('span', 'stt-result-actions');
                const translation = createTranslationControl(key, language => P51_TRANSLATIONS[viewRef.r.translationKey]?.[language] || '', false);
                sttActions.append(translation);
                const subRow = node('div', 'result-sub-row');
                const correction = node('div', 'correction-box');
                const feeling = node('div', 'p81-feedback');
                subRow.hidden = true;
                correction.hidden = true;
                feeling.hidden = true;
                mainRow.append(sttActions, result);
                wrap.append(mainRow, subRow, correction);
                line.append(actions, wrap);
                cell.append(line, feeling);
                tr.append(cue, cell);
                body.append(tr);

                Object.assign(viewRef, { rec, listen, translationControl: translation, sttActions, mainRow, result, subRow, correction, feedback: feeling, autostopHost, autostopTip });
                views.set(key, viewRef);
                showResult(key);
            });
            card.append(table);
            group.append(card);
        });
        frag.append(group);
    });
    root.replaceChildren(frag);
    ConversationDisplay.format();
    enhanceDrinkSelects();
    scheduleDrinkGridMeasure();
    renderEnglishCuePanel();
    sync();
}

const drinkPickerSupported = typeof CSS !== 'undefined' &&
    CSS.supports('appearance', 'base-select') &&
    CSS.supports('selector(::picker(select))');

function fitDrinkPicker(select) {
    const rect = select.getBoundingClientRect();
    const available = Math.max(rect.top - 12, innerHeight - rect.bottom - 12);
    select.style.setProperty('--p51-picker-height', Math.max(0, Math.min(480, available)) + 'px');
}

function fitDrinkPickers() {
    document.querySelectorAll('#drill6 .p51-drink-select.p81-base-select').forEach(fitDrinkPicker);
}

function enhanceDrinkSelects() {
    if (!drinkPickerSupported) return;
    const selects = [...document.querySelectorAll('#drill6 select.p51-drink-select')];
    if (!selects.length) return;
    selects.forEach(select => {
        const value = select.value;
        const btn = node('button');
        btn.type = 'button';
        btn.append(document.createElement('selectedcontent'));
        select.prepend(btn);
        for (const option of select.options) {
            const label = option.textContent;
            const jp = node('span', 'p81-option-japanese', label);
            option.replaceChildren(jp);
            const w = option.value ? words[option.value] : null;
            if (!englishCues && w && hintMode !== 'off') {
                const en = node('span', 'p81-option-english', w.meaning);
                option.append(en);
                option.setAttribute('aria-label', `${label} — ${w.meaning}`);
            }
        }
        select.classList.add('p81-base-select');
        select.dataset.vocab = englishCues ? 'off' : hintMode;
        select.value = value;
        select.addEventListener('pointerdown', () => fitDrinkPicker(select));
        select.addEventListener('keydown', () => fitDrinkPicker(select));
    });
}

let dr6MeasureRaf = 0;
const dr6ProbeCache = new Map();
function scheduleDrinkGridMeasure() {
    if (dr6MeasureRaf) return;
    dr6MeasureRaf = requestAnimationFrame(() => {
        dr6MeasureRaf = 0;
        measureDrinkGrid();
    });
}

function measureDrinkGrid() {
    const drill6 = document.getElementById('drill6');
    if (!drill6) return;
    const tables = [...drill6.querySelectorAll('.p81-card table.recording-table')];
    if (!tables.length) return;
    const firstCueCell = drill6.querySelector('.p51-drink-cue-cell');
    if (!firstCueCell) return;

    // 1. Measure Select width stably across all 6 drinks + 'Select' in current mode (cached per mode)
    const probeKey = `${englishCues ? 1 : 0}|${scriptMode}|${hintMode}`;
    let cached = dr6ProbeCache.get(probeKey);
    if (!cached) {
        const probe = document.createElement('div');
        probe.className = 'prompt-label drill-cue-cell p51-drink-cue-cell';
        probe.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;pointer-events:none;display:inline-block !important;width:max-content;white-space:nowrap;';
        const probeSelect = node('select', 'custom-select p81-select p81-activity-select p51-drink-select');
        probeSelect.style.width = 'auto';
        const emptyOpt = node('option', '', 'Select');
        probeSelect.append(emptyOpt);
        for (const id of DRINK_IDS) {
            const w = words[id];
            const label = englishCues ? w.english : (scriptMode === 'kanji' ? w.cue : w.hira);
            probeSelect.append(node('option', '', label));
        }
        probe.append(probeSelect);

        let maxVocabW = 0;
        const vocabNodes = [];
        if (!englishCues && hintMode === 'paren') {
            for (const id of DRINK_IDS) {
                const w = words[id];
                const v = node('span', 'vocab-inline', '(' + w.romaji + ', ' + w.meaning + ')');
                v.style.display = 'inline-block';
                v.style.marginLeft = '0';
                probe.append(v);
                vocabNodes.push(v);
            }
        }
        drill6.append(probe);
        const selectWidth = Math.ceil(probeSelect.getBoundingClientRect().width);
        for (const v of vocabNodes) {
            const vw = Math.ceil(v.getBoundingClientRect().width);
            if (vw > maxVocabW) maxVocabW = vw;
        }
        probe.remove();
        cached = { selectWidth, slotWidth: Math.max(selectWidth, maxVocabW) };
        dr6ProbeCache.set(probeKey, cached);
    }
    const { selectWidth, slotWidth } = cached;

    // 2. Measure natural single-line width of all 6 fixed cue word spans
    drill6.style.setProperty('--p51-dr6-words-width', 'max-content');
    const wordsEls = [...drill6.querySelectorAll('.p51-drink-cue-cell .p81-cue-words')];
    let wordsWidth = 0;
    for (const el of wordsEls) {
        const w = Math.ceil(el.getBoundingClientRect().width);
        if (w > wordsWidth) wordsWidth = w;
    }

    const colGap = parseFloat(getComputedStyle(firstCueCell).columnGap) || 10;
    const cueWidth = Math.ceil(slotWidth + colGap + wordsWidth);

    drill6.style.setProperty('--p51-dr6-select-width', selectWidth + 'px');
    drill6.style.setProperty('--p51-dr6-slot-width', slotWidth + 'px');
    drill6.style.setProperty('--p51-dr6-words-width', wordsWidth + 'px');
    drill6.style.setProperty('--p51-dr6-cue-width', cueWidth + 'px');

    // 3. Decide inline vs stacked from measured required width vs available width (shared across all 6 rows)
    const available = Math.min(...tables.map(t => t.clientWidth));
    const tableGap = Math.max(...tables.map(t => parseFloat(getComputedStyle(t).columnGap) || 4));
    const numberWidth = Math.max(...tables.map(t => {
        const num = t.querySelector('.drill-number-cell');
        return num ? Math.ceil(num.getBoundingClientRect().width) : 0;
    }));
    const controlsPadLeft = 12;
    let maxControlsNeeded = 0;
    for (const t of tables) {
        const actions = t.querySelector('.recording-actions');
        const recControls = t.querySelector('.recording-controls');
        const sttActions = t.querySelector('.stt-result-actions');
        const actW = actions ? Math.ceil(actions.getBoundingClientRect().width) : 96;
        const cGap = recControls ? (parseFloat(getComputedStyle(recControls).columnGap) || 10) : 10;
        const sttActW = sttActions ? Math.ceil(sttActions.getBoundingClientRect().width) : 0;
        const resultMin = Math.max(84, sttActW + 56);
        const needed = controlsPadLeft + actW + cGap + resultMin;
        if (needed > maxControlsNeeded) maxControlsNeeded = needed;
    }
    const totalInlineNeeded = numberWidth + 2 * tableGap + cueWidth + maxControlsNeeded;
    const layout = totalInlineNeeded <= available + 0.25 ? 'inline' : 'stacked';
    for (const t of tables) {
        t.dataset.p51Dr6Layout = layout;
    }
}

function renderEnglishCuePanel() {
    const container = $('drill5Container');
    if (!container) return;
    container.replaceChildren();
    const panel = node('section', 'info-panel info-panel-task1 drill-cue-panel');
    const copy = node('div', 'drill-cue-copy');
    const cueDesc = node('span', 'info-panel-desc drill-cue-description');
    cueDesc.append(createLightbulbIcon(), document.createTextNode('Use English cues for Drills 1–6.'));
    copy.append(node('span', 'info-panel-title drill-cue-title', 'Drill 7: Practice with English cues'), cueDesc);
    const toggle = node('button', 'drill-cue-button', englishCues ? 'Display Japanese Cues' : 'Display English Cues');
    toggle.type = 'button';
    toggle.classList.toggle('is-english', Boolean(englishCues));
    toggle.setAttribute('aria-pressed', String(Boolean(englishCues)));
    toggle.disabled = Boolean(session || preparing);
    toggle.onclick = () => {
        if (session || preparing) return;
        stopPlayback();
        englishCues = !englishCues;
        render();
        requestAnimationFrame(() => {
            const firstPanel = document.querySelector('#drill1Container .info-panel:not(.drill-cue-panel)');
            if (!firstPanel) return;
            const style = getComputedStyle(firstPanel);
            const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
            window.scrollTo({ top: Math.max(0, window.scrollY + firstPanel.getBoundingClientRect().top - line), behavior: 'smooth' });
        });
    };
    panel.append(copy, toggle);
    container.append(panel);
}

function sync() {
    const recBusy = Boolean(session || preparing);
    if (recBusy) closeTranslationMenus();
    const exPlaying = Boolean(activeExButton);
    const drPlaying = Boolean(playButton || relayKey);
    const settingsLocked = recBusy || exPlaying || drPlaying;
    document.querySelectorAll('.compact-settings button,.compact-settings input').forEach(e => { e.disabled = settingsLocked; });
    const voiceLocked = settingsLocked || !preferredVoice;
    document.querySelectorAll('#voiceSelect,#voiceDropdownBtn').forEach(e => { e.disabled = voiceLocked; });
    if (settingsLocked) {
        const voiceMenu = $('voiceDropdownMenu');
        if (voiceMenu && !voiceMenu.hidden) voiceMenu.hidden = true;
        const voiceBtn = $('voiceDropdownBtn');
        if (voiceBtn) voiceBtn.setAttribute('aria-expanded', 'false');
    }
    document.querySelectorAll('#drill1Container select,.drill-cue-button,#drill1Container .answer-choice').forEach(e => {
        e.disabled = recBusy;
    });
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
            const helpMsg = v.r.yn ? 'Choose Yes/No first.' : 'Choose an item first.';
            for (const b of [v.listen, v.rec]) {
                b.disabled = true;
                b.dataset.selectionHelp = helpMsg;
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
                if (window.FluentIcons) v.rec.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular'));
            }
        } else {
            v.rec.classList.remove('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '音声を録音する');
            if (v.rec.dataset.recVisualState !== nextRecVisual) {
                v.rec.dataset.recVisualState = nextRecVisual;
                if (window.FluentIcons) v.rec.replaceChildren(window.FluentIcons.create('mic', 20));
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
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition || !window.MediaRecorder) {
        showResult(key, 'Speech recognition or recording is not supported.');
        return;
    }
    stopPlayback();
    preparing = true;
    sync();
    const targetResult = views.get(key)?.result;
    if (targetResult) {
        targetResult.classList.remove('not-recorded-yet');
        targetResult.classList.add('recording-status');
        targetResult.textContent = 'Preparing microphone...';
    }
    const hasValidSttText = text => {
        const raw = String(text || '').trim();
        return Boolean(raw && normalizeToken(raw).replace(/[\p{S}]/gu, ''));
    };
    DrillAudio.startRecordingSession({
        key,
        manual,
        lang: 'ja-JP',
        mediaConstraints: { audio: true },
        isValidStt: hasValidSttText,
        shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
        restartErrorNotice: 'Could not restart recognition.',
        onStart(handle) { preparing = false; session = handle; showResult(key); sync(); },
        onStopRequested() { sync(); },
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
            if (res.stopReason === 'aborted') { releaseTemporaryUrl(); showResult(key); sync(); return; }
            if (wasPreparing || !res.recordingStarted || res.discard) { releaseTemporaryUrl(); showResult(key, res.notice); sync(); return; }
            if (res.hasValidStt) {
                const nextUrl = res.url || null;
                if (previous.url && previous.url !== nextUrl) {
                    try { URL.revokeObjectURL(previous.url); } catch (_) {}
                }
                const raw = String(res.raw ?? '');
                const classification = raw.trim() ? classifyAnswer(raw, r) : null;
                const judgment = classification?.judgment || null;
                saved.set(key, {
                    url: nextUrl,
                    raw,
                    modelText: r.text,
                    modelHira: r.hira,
                    style: r.style,
                    question: r.question,
                    answerCandidates: [...(r.answerRule?.accepted || [])],
                    judgment,
                    reason: classification?.reason || null,
                    status: judgment
                });
                showResult(key, res.notice);
                sync();
                if (autoplay && res.hasAudio) {
                    const view = views.get(key);
                    DrillAudio.playRelay({
                        recordButton: view.rec,
                        result: view.mainRow,
                        speak: done => speak(r.ttsText, null, () => { if (relayKey === key) done(); }, true),
                        url: () => saved.get(key)?.url,
                        keepButtons: true
                    });
                    markRelayPlaying(key);
                }
                return;
            }
            releaseTemporaryUrl();
            showResult(key, res.notice || (res.hasNonEmptyChunks ? 'No transcription available.' : 'Recording error.'));
            sync();
        }
    });
}

function init() {
    const anchor = $('scriptModeControl')?.closest('.control-item');
    if (anchor) {
        const item = document.createElement('div');
        item.className = 'control-item';

        const control = document.createElement('div');
        control.id = 'speechStyleControl';
        control.className = 'segmented-control';
        control.setAttribute('role', 'group');
        control.setAttribute('aria-label', 'Speech style');

        [
            ['formal',   'buildingFilled',            'filled', 24, 'Formal',   'Polite speech for work or unfamiliar people.'],
            ['informal', 'editLineHorizontal3Filled', 'filled', 24, 'Informal', 'Plain forms used in writing.'],
            ['casual',   'homeFilled',                'filled', 24, 'Casual',   'Relaxed speech with family and friends.']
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
        ['scriptModeControl',  () => scriptMode,  v => { scriptMode = v; }],
        ['speechStyleControl', () => speechStyle, v => { speechStyle = v; }],
        ['hintModeControl',    () => hintMode,    v => { hintMode = v; }]
    ].forEach(([id, get, set]) => {
        const control = $(id);
        if (!control) return;
        const update = () => {
            control.querySelectorAll('button[data-value]').forEach(b => {
                const selected = b.dataset.value === get();
                b.classList.toggle('is-selected', selected);
                b.setAttribute('aria-pressed', String(selected));
            });
        };
        update();
        control.addEventListener('click', e => {
            const b = e.target.closest('button[data-value]');
            if (session || preparing || !b || !control.contains(b) || b.dataset.value === get()) return;
            stopPlayback();
            set(b.dataset.value);
            update();
            render();
        });
    });

    [
        ['toggleRecordMode',   'labelAutoRecord', on => { manual = !on; }],
        ['togglePlaybackMode', 'labelAutoPlay',   on => { autoplay = on; }]
    ].forEach(([id, label, change]) => {
        const input = $(id);
        if (!input) return;
        input.checked = true;
        input.addEventListener('change', () => {
            change(input.checked);
            $(label)?.classList.toggle('active-mode', input.checked);
            $(label)?.classList.toggle('inactive-mode', !input.checked);
        });
    });

    setupPreferredVoice();
    setupUnlearnedAccordion();
    render();
}

/* Practice 5.1: Copy my sentences */
const COPY51_HEADERS = sections.map(section => 'Practice 5.1 — ' + section.title);
function getCopyDate() {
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
function entriesFor51(si) {
    if (!saved.size) return [];
    const entries = [];
    let rowNum = 0;
    rowsFor(si).forEach(rows => {
        rows.forEach(r => {
            rowNum += 1;
            if (r.unselected) return;
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            const status = entry.judgment || entry.status;
            const mark = status === 'accepted' ? '✅ ' : status === 'incomplete' ? '👣 ' : status === 'mismatch' ? '🔥 ' : '';
            const candidates = Array.isArray(entry.answerCandidates) ? entry.answerCandidates : (r.answerRule?.accepted || []);
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidates, entry.style || r.style))
                : raw;
            entries.push(rowNum + '. ' + (r.kind ? r.kind + ': ' : '') + mark + copyRaw);
        });
    });
    return entries;
}
function buildCumulativeCopyText51(targetSi) {
    const dateStr = getCopyDate();
    const blocks = [];
    for (let i = 0; i <= targetSi; i += 1) {
        const entries = entriesFor51(i);
        if (!entries.length) continue;
        blocks.push(COPY51_HEADERS[i] + ' — ' + dateStr + '\n' + entries.join('\n'));
    }
    return blocks.join('\n\n');
}
let inRender51 = false;
function updateCopyButtons51() {
    if (inRender51) return;
    for (let si = 0; si < sections.length; si += 1) {
        const hasOwn = entriesFor51(si).length > 0;
        const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
        const btn = area?.querySelector('.p82-copy-button');
        if (!btn) continue;
        btn.disabled = Boolean(session || preparing) || !hasOwn;
        btn.style.setProperty('cursor', btn.disabled ? 'default' : 'pointer', 'important');
    }
}
function mountCopyAreas51() {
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
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'example-button p82-copy-button';
            btn.dataset.keepPlayback = 'true';
            if (window.FluentIcons) {
                btn.append(window.FluentIcons.create('clipboard', 20, 'p82-copy-icon'));
            }
            btn.append(node('span', '', 'Copy my sentences'));
            const help = document.createElement('span');
            help.className = 'p82-copy-help';
            help.textContent = 'Copy your drill results to review or share.';
            let timer = null;
            btn.addEventListener('click', async () => {
                if (session || preparing) return;
                const text = buildCumulativeCopyText51(si);
                if (!text) return;
                const labelSpan = btn.querySelector('span');
                try {
                    await navigator.clipboard.writeText(text);
                    if (labelSpan) labelSpan.textContent = 'Copied';
                    clearTimeout(timer);
                    timer = setTimeout(() => {
                        if (labelSpan) labelSpan.textContent = 'Copy my sentences';
                    }, 2000);
                } catch (_) {}
            });
            area.append(btn, help);
        }
        group.querySelectorAll(':scope > .p82-copy-area[data-drill-index="' + si + '"]').forEach(other => {
            if (other !== area) other.remove();
        });
        if (lastCard.nextElementSibling !== area) lastCard.after(area);
    }
    updateCopyButtons51();
}

const baseRender = render;
render = function (...args) {
    inRender51 = true;
    try {
        return baseRender.apply(this, args);
    } finally {
        inRender51 = false;
        mountCopyAreas51();
    }
};
const baseSync = sync;
sync = function (...args) {
    const result = baseSync.apply(this, args);
    updateCopyButtons51();
    return result;
};
const baseShowResult = showResult;
showResult = function (...args) {
    const result = baseShowResult.apply(this, args);
    updateCopyButtons51();
    return result;
};

window.practice51State = {
    saved,
    choices,
    sections,
    words,
    DRINK_IDS,
    TRANSLATIONS_ENABLED,
    P51_TRANSLATIONS,
    rowsFor,
    keyFor,
    entriesFor51,
    buildCumulativeCopyText51,
    matchesAnswer,
    evaluateAnswer,
    classifyAnswer,
    updateYnChoice,
    copyRawWithMissingMarkers,
    findDiff,
    showResult,
    sync,
    render,
    record,
    styledModelText,
    styledTtsText,
    styleAnswerCandidates,
    getStyle: () => speechStyle,
    getScriptMode: () => scriptMode,
    getEnglishCues: () => englishCues
};

function initSttGuide51() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose'
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide51);
else initSttGuide51();

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
window.addEventListener('resize', scheduleDrinkGridMeasure);
document.fonts?.ready?.then(scheduleDrinkGridMeasure);

DrillAudio.configure({
    busy: () => Boolean(session || preparing),
    sync,
    stop: stopPlayback,
    cancel: () => {
        preparing = false;
        const s = session || DrillAudio.getActiveRecordingSession?.();
        session = null;
        if (s) s.abort();
    }
});
})();
