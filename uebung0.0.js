// Deutsche Übung 0.0: Testseite
// Follows October2026 site standards, architecture, and DrillAudio session management.

// -------------------------------------------------------------
// 1. Data Model
// -------------------------------------------------------------
const TRANSLATION_STORAGE_KEY = "october2026.translationLanguage";
const TRANSLATION_LANGUAGES = [
    { id: "en", label: "English" }, { id: "ja", label: "Japanese" },
    { id: "it", label: "Italiano" }, { id: "fr", label: "Français" },
    { id: "es", label: "Español" }
];
const D00_TRANSLATIONS = {
    ex_drill1: { DE: { en: "This is a test.", ja: "これはテストです。", it: "Questo è un test.", fr: "C’est un test.", es: "Esto es una prueba." } },
    d1_1: { DE: { en: "I am taking a test.", ja: "テストを受けます。", it: "Sto facendo un test.", fr: "Je passe un test.", es: "Estoy haciendo una prueba." } },
    d1_2: { DE: { en: "I am starting a test.", ja: "テストを始めます。", it: "Sto iniziando un test.", fr: "Je commence un test.", es: "Estoy empezando una prueba." } },
    ex_drill2: {
        DE: { en: "Have you got your mobile phone with you?", ja: "携帯電話を持っていますか？", it: "Hai con te il cellulare?", fr: "As-tu ton téléphone portable avec toi ?", es: "¿Llevas contigo el móvil?" },
        AT: { en: "Have you got your mobile phone with you?", ja: "携帯電話を持っていますか？", it: "Hai con te il cellulare?", fr: "As-tu ton téléphone portable avec toi ?", es: "¿Llevas contigo el móvil?" },
        CH: { en: "Have you got your mobile phone with you?", ja: "携帯電話を持っていますか？", it: "Hai con te il cellulare?", fr: "As-tu ton téléphone portable avec toi ?", es: "¿Llevas contigo el móvil?" }
    },
    d2_1: {
        DE: { en: "Are you buying potatoes today?", ja: "今日、じゃがいもを買いますか？", it: "Compri patate oggi?", fr: "Est-ce que tu achètes des pommes de terre aujourd’hui ?", es: "¿Compras patatas hoy?" },
        AT: { en: "Are you buying potatoes today?", ja: "今日、じゃがいもを買いますか？", it: "Compri patate oggi?", fr: "Est-ce que tu achètes des pommes de terre aujourd’hui ?", es: "¿Compras patatas hoy?" },
        CH: { en: "Are you buying potatoes today?", ja: "今日、じゃがいもを買いますか？", it: "Compri patate oggi?", fr: "Est-ce que tu achètes des pommes de terre aujourd’hui ?", es: "¿Compras patatas hoy?" }
    },
    d2_2: {
        DE: { en: "Would you like an apricot?", ja: "あんずはいかがですか？", it: "Vorresti un’albicocca?", fr: "Voudrais-tu un abricot ?", es: "¿Te gustaría un albaricoque?" },
        AT: { en: "Would you like an apricot?", ja: "あんずはいかがですか？", it: "Vorresti un’albicocca?", fr: "Voudrais-tu un abricot ?", es: "¿Te gustaría un albaricoque?" },
        CH: { en: "Would you like an apricot?", ja: "あんずはいかがですか？", it: "Vorresti un’albicocca?", fr: "Voudrais-tu un abricot ?", es: "¿Te gustaría un albaricoque?" }
    },
    d2_3: {
        DE: { en: "Are you going to work today?", ja: "今日、仕事に行きますか？", it: "Vai al lavoro oggi?", fr: "Est-ce que tu vas au travail aujourd’hui ?", es: "¿Vas al trabajo hoy?" },
        AT: { en: "Are you going to work today?", ja: "今日、仕事に行きますか？", it: "Vai al lavoro oggi?", fr: "Est-ce que tu vas au travail aujourd’hui ?", es: "¿Vas al trabajo hoy?" },
        CH: { en: "Are you going to work today?", ja: "今日、仕事に行きますか？", it: "Vai al lavoro oggi?", fr: "Est-ce que tu vas au travail aujourd’hui ?", es: "¿Vas al lavoro oggi?" }
    }
};
const drillsData = [
    {
        id: "drill1",
        number: 1,
        title: "Drill 1: Test",
        instruction: "Use the cues to form a complete sentence.",
        learningFocus: "Test Sentences",
        example: {
            cue: "Das / sein / e+ Test",
            cueParts: ["Das", "sein", "Test"],
            articleMarkers: [null, null, "e+"],
            hints: ["this", "be", "test"],
            hintGenders: [null, null, "m"],
            model: "Das ist ein Test."
        },
        items: [
            {
                id: "d1_1",
                cue: "Ich / machen / e+ Test",
                cueParts: ["Ich", "machen", "Test"],
                articleMarkers: [null, null, "e+"],
                hints: ["I", "take", "test"],
                hintGenders: [null, null, "m"],
                model: "Ich mache einen Test."
            },
            {
                id: "d1_2",
                cue: "Ich / beginnen / e+ Test",
                cueParts: ["Ich", "beginnen", "Test"],
                articleMarkers: [null, null, "e+"],
                hints: ["I", "start", "test"],
                hintGenders: [null, null, "m"],
                model: "Ich beginne einen Test."
            }
        ]
    },
    {
        id: "drill2",
        number: 2,
        title: "Drill 2: Regional Vocabulary",
        instruction: "Use the cues to ask each question.",
        learningFocus: "Questions and Regional Vocabulary",
        questionCue: true,
        example: {
            cue: "Hast du dein Handy dabei?",
            cueParts: ["Du", "dabei haben", "Handy"],
            articleMarkers: [null, null, "d+"],
            hints: ["you", "have with you", "cell phone"],
            hintGenders: [null, null, "n"],
            regionalCueIndex: 2,
            regionalCuePlaces: { DE: "Handy", AT: "Handy", CH: "Natel" },
            regionalVocabulary: {
                DE: { singular: { form: "das Handy", gender: "n" } },
                AT: { singular: { form: "das Handy", gender: "n" } },
                CH: { singular: { form: "das Natel", gender: "n" } }
            },
            regionalModels: {
                DE: "Hast du dein Handy dabei?",
                AT: "Hast du dein Handy dabei?",
                CH: "Hast du dein Natel dabei?"
            },
            model: "Hast du dein Handy dabei?"
        },
        items: [
            {
                id: "d2_1",
                cue: "Du / kaufen / Kartoffeln / heute",
                cueParts: ["Du", "kaufen", "Kartoffeln", "heute"],
                articleMarkers: [null, null, null, null],
                hints: ["you", "buy", "potatoes", "today"],
                hintGenders: [null, null, "pl", null],
                regionalCueIndex: 2,
                regionalCuePlaces: { DE: "Kartoffeln", AT: "Erdäpfel", CH: "Kartoffeln" },
                regionalVocabulary: {
                    DE: {
                        singular: { form: "die Kartoffel", gender: "f" },
                        plural: { form: "die Kartoffeln", gender: "pl" }
                    },
                    AT: {
                        singular: { form: "der Erdapfel", gender: "m" },
                        plural: { form: "die Erdäpfel", gender: "pl" }
                    },
                    CH: {
                        singular: { form: "die Kartoffel", gender: "f" },
                        plural: { form: "die Kartoffeln", gender: "pl" }
                    }
                },
                regionalModels: {
                    DE: "Kaufst du heute Kartoffeln?",
                    AT: "Kaufst du heute Erdäpfel?",
                    CH: "Kaufst du heute Kartoffeln?"
                },
                model: "Kaufst du heute Kartoffeln?"
            },
            {
                id: "d2_2",
                cue: "Du / möchten / e+ Marille",
                cueParts: ["Du", "möchten", "Marille"],
                articleMarkers: [null, null, "e+"],
                hints: ["you", "want", "apricot"],
                hintGenders: [null, null, "f"],
                regionalCueIndex: 2,
                regionalCuePlaces: { DE: "Aprikose", AT: "Marille", CH: "Aprikose" },
                regionalVocabulary: {
                    DE: { singular: { form: "die Aprikose", gender: "f" } },
                    AT: { singular: { form: "die Marille", gender: "f" } },
                    CH: { singular: { form: "die Aprikose", gender: "f" } }
                },
                regionalModels: {
                    DE: "Möchtest du eine Aprikose?",
                    AT: "Möchtest du eine Marille?",
                    CH: "Möchtest du eine Aprikose?"
                },
                model: "Möchtest du eine Aprikose?"
            },
            {
                id: "d2_3",
                cue: "Du / gehen / heute / Arbeit",
                cueParts: ["Du", "gehen", "heute", "Arbeit"],
                articleMarkers: [null, null, null, "d+"],
                hints: ["you", "go", "today", "work"],
                hintGenders: [null, null, null, "f"],
                regionalVocabulary: {
                    DE: { singular: { form: "die Arbeit", gender: "f" } },
                    AT: { singular: { form: "die Arbeit", gender: "f" } },
                    CH: { singular: { form: "die Arbeit", gender: "f" } }
                },
                regionalModels: {
                    DE: "Gehst du heute zur Arbeit?",
                    AT: "Gehst du heute in die Arbeit?",
                    CH: "Gehst du heute auf die Arbeit?"
                },
                model: "Gehst du heute zur Arbeit?"
            }
        ]
    }
];

function getCueArticlePrefix(item, index) {
    const marker = item?.articleMarkers?.[index];
    return marker === "e+" || marker === "d+" ? marker + " " : "";
}

function formatTooltipHint(hint, gender, displayContext = "tooltip", vocabularyDetail = "") {
    const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
    const genderMarkers = {
        m: "m",
        f: "f",
        n: "n",
        pl: "pl"
    };
    const marker = genderMarkers[gender]
        ? '[<span class="d00-gender-marker d00-gender-marker-' +
            (displayContext === "inline" ? "inline" : "tooltip") + "-" +
            genderMarkers[gender] + '">' + gender + '</span>] '
        : "";
    const detail = vocabularyDetail ? ' <span class="d00-vocabulary-detail">(' + escapeText(vocabularyDetail) + ')</span>' : "";
    return marker + escapeText(hint) + detail;
}

function getRegionalVocabularyDetail() {
    return "";
}
function normalizeGerman(text) {
    if (!text) return "";
    const stripped = typeof DrillAnswer !== "undefined" && typeof DrillAnswer.stripSpeechFillers === "function"
        ? DrillAnswer.stripSpeechFillers(text, "de")
        : String(text);
    return stripped
        .toLowerCase()
        .replace(/？/g, "?")
        .replace(/[.,/#!$%^&*;:{}=\-_`~()"'„“…]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function getModel(item, variety = (typeof currentVariety !== "undefined" ? currentVariety : "DE")) {
    if (item.regionalModels) {
        return item.regionalModels[variety] || item.regionalModels.DE;
    }
    return item.model;
}

function buildGermanMismatchDiff(raw, candidates) {
    const rawDisplayTokens = String(raw).trim().split(/\s+/).filter(Boolean);
    const evalTokens = [];
    const fillerTokens = [];
    rawDisplayTokens.forEach((display, origIdx) => {
        const norm = normalizeGerman(display);
        if (norm) evalTokens.push({ display, norm, origIdx });
        else fillerTokens.push({ text: display, status: "correct", origIdx });
    });
    const candidateTokenLists = candidates
        .map(candidate => normalizeGerman(candidate).split(" ").filter(Boolean))
        .filter(tokens => tokens.length);
    const best = DrillAnswer.computeMismatchDiff(evalTokens.map(token => token.norm), candidateTokenLists);
    if (!best) return rawDisplayTokens.map(text => ({ text, status: "incorrect" }));
    const diffTokens = [];
    let fillerIndex = 0;
    for (let i = 0; i <= evalTokens.length; i++) {
        if (best.missingTokenIndexes.has(i)) diffTokens.push({ text: "＿", status: "missing" });
        if (i === evalTokens.length) break;
        while (fillerIndex < fillerTokens.length && fillerTokens[fillerIndex].origIdx < evalTokens[i].origIdx) {
            diffTokens.push({ text: fillerTokens[fillerIndex].text, status: "correct" });
            fillerIndex++;
        }
        diffTokens.push({
            text: evalTokens[i].display,
            status: best.redTokenIndexes.has(i) ? "incorrect" : "correct"
        });
    }
    while (fillerIndex < fillerTokens.length) {
        diffTokens.push({ text: fillerTokens[fillerIndex].text, status: "correct" });
        fillerIndex++;
    }
    return diffTokens;
}

function copyRawWithMissingMarkers(raw, diffTokens) {
    if (!Array.isArray(diffTokens) || !diffTokens.some(token => token?.status === "missing")) return raw;
    const source = String(raw);
    const positions = [];
    let cursor = 0;
    for (let index = 0; index < diffTokens.length; index += 1) {
        const token = diffTokens[index];
        if (token?.status === "missing") {
            const nextToken = diffTokens.slice(index + 1).find(next => next?.status !== "missing" && next?.text);
            if (nextToken) {
                const nextPosition = source.indexOf(nextToken.text, cursor);
                positions.push(nextPosition >= 0 ? nextPosition : cursor);
            } else {
                positions.push(source.trimEnd().length);
            }
            continue;
        }
        if (!token?.text) continue;
        const position = source.indexOf(token.text, cursor);
        if (position >= 0) cursor = position + token.text.length;
    }
    const uniquePositions = positions.sort((a, b) => a - b);
    let output = "";
    let last = 0;
    for (const position of uniquePositions) {
        output += source.slice(last, position);
        if (position >= source.trimEnd().length) {
            if (output && !/\s$/.test(output)) output += " ";
            output += "＿";
        } else {
            output += "＿ ";
        }
        last = position;
    }
    return output + source.slice(last);
}
function evaluateGermanAnswer(raw, item, variety = "DE") {
    const normRaw = normalizeGerman(raw);
    if (!normRaw) {
        return { judgment: "empty", redPart: null, supplement: null, reason: "empty", diffTokens: null };
    }
    const model = getModel(item, variety);
    const rawCandidates = [
        model,
        ...Object.values(item.regionalModels || {}),
        ...(Array.isArray(item.allowedAnswers) ? item.allowedAnswers : [])
    ].filter(Boolean);
    const candidates = [...new Set(rawCandidates.flatMap(c => (
        /[?？]\s*$/.test(c) ? [c, c.replace(/[?？]+\s*$/, "")] : [c]
    )))];
    const classification = DrillAnswer.classifyThreeStage(raw, candidates, normalizeGerman);
    const normModel = normalizeGerman(model);
    const normModelNoQ = normalizeGerman(model.replace(/[?？]+\s*$/, ""));
    const isSelectedModel = normRaw === normModel || (/[?？]\s*$/.test(model) && normRaw === normModelNoQ);
    const flag = variety === "AT" ? "🇦🇹" : variety === "CH" ? "🇨🇭" : "🇩🇪";
    const supplement = classification.judgment === "accepted" && !isSelectedModel
        ? `${flag} ${model}`
        : null;
    const diffTokens = classification.judgment === "mismatch"
        ? buildGermanMismatchDiff(raw, candidates)
        : null;
    return {
        judgment: classification.judgment,
        redPart: null,
        supplement,
        reason: classification.reason,
        diffTokens
    };
}

function initSttGuideD00() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.uebung00-page .p82-guide-tip-wrap',
    });
}

function initGermanDrill() {
    window.__enableDrillTooltipEscapeDismiss = true;
    window.DrillTooltips?.enableEscapeDismiss();
    initSttGuideD00();

    // -------------------------------------------------------------
    // 2. Global State
    // -------------------------------------------------------------
    let currentVariety = "DE"; // 'DE', 'AT', 'CH'
    let hintMode = "hover"; // 'off', 'hover', 'paren'
    let englishCues = false;
    let translationLanguage = "en";
    let manual = false; // true = manual stop, false = autostop ON
    let autoplay = true; // true = relay model + user voice

    let session = null;
    let preparing = false;
    let activeAudio = null;
    let playingButton = null;
    let currentUtterance = null;

    const saved = new Map(); // key -> { url, raw, correct, modelText, supplement, variety }
    const views = new Map(); // key -> { item, rec, listen, result, correction }
    const translationControls = new Set();
    const translationEligible = new Set();

    const VOICE_STORAGE_KEY = "october2026.german.selectedVoiceName.v2";
    let preferredVoiceName = localStorage.getItem(VOICE_STORAGE_KEY) || null;
    const INCOMPLETE_TIPS = ["Getting closer!", "Almost there!", "Keep it up!", "Nice flow!", "Great start!"];

    // -------------------------------------------------------------
    // 3. Helper Functions
    // -------------------------------------------------------------
    function node(tag, className = "", content = "") {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (typeof content === "string") {
            if (content) el.textContent = content;
        } else if (content instanceof Node) {
            el.append(content);
        }
        return el;
    }

    try {
        const storedLanguage = localStorage.getItem(TRANSLATION_STORAGE_KEY);
        if (TRANSLATION_LANGUAGES.some(language => language.id === storedLanguage)) translationLanguage = storedLanguage;
    } catch (_) {}

    function closeTranslationMenus() {
        translationControls.forEach(control => {
            control.menu.hidden = true;
            control.trigger.setAttribute("aria-expanded", "false");
        });
    }

    function refreshTranslationControls() {
        translationControls.forEach(control => control.refresh());
    }

    function createTranslationIcon(variant = "languages") {
        if (variant === "translate" && window.FluentIcons) {
            return window.FluentIcons.create("translate", 20, "translation-icon translation-icon-translate");
        }
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("xmlns", NS);
        svg.setAttribute("width", "20");
        svg.setAttribute("height", "20");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "2");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("class", "translation-icon translation-icon-languages");
        ["m5 8 6 6", "m4 14 6-6 2-3", "M2 5h12", "M7 2h1", "m22 22-5-10-5 10", "M14 18h6"].forEach(d => {
            const path = document.createElementNS(NS, "path");
            path.setAttribute("d", d);
            svg.append(path);
        });
        return svg;
    }

    function createTranslationControl(key, getText, visible = true, iconVariant = "languages") {
        const parent = node("span", "translation-control notranslate");
        const host = node("span", "tooltip-wrap translation-tooltip");
        const trigger = node("span", "target-word translation-trigger");
        trigger.tabIndex = 0;
        trigger.setAttribute("role", "button");
        trigger.setAttribute("aria-label", "Translation");
        trigger.setAttribute("aria-expanded", "false");
        trigger.dataset.translationIcon = iconVariant;
        const tipId = `d00-translation-tip-${++createTranslationControl.sequence}`;
        trigger.setAttribute("aria-describedby", tipId);
        trigger.append(createTranslationIcon(iconVariant));
        const tip = node("span", "tooltip-tip");
        tip.id = tipId;
        tip.setAttribute("role", "tooltip");
        host.append(trigger, tip);
        const menu = node("span", "translation-language-menu");
        menu.hidden = true;
        menu.setAttribute("role", "group");
        menu.setAttribute("aria-label", "Translation language");
        const refresh = () => {
            const language = TRANSLATION_LANGUAGES.find(item => item.id === translationLanguage) || TRANSLATION_LANGUAGES[0];
            tip.textContent = String(getText(language.id) || "");
            tip.setAttribute("lang", language.id);
            menu.querySelectorAll("button[data-language]").forEach(option => option.setAttribute("aria-pressed", String(option.dataset.language === language.id)));
            host.dataset.translationKey = key;
            parent.hidden = !visible && !translationEligible.has(key);
            window.DrillTooltips?.position(host, tip);
        };
        TRANSLATION_LANGUAGES.forEach(language => {
            const option = node("button", "translation-language-option", language.label);
            option.type = "button";
            option.dataset.language = language.id;
            option.setAttribute("aria-pressed", "false");
            option.addEventListener("click", event => {
                event.stopPropagation();
                translationLanguage = language.id;
                try { localStorage.setItem(TRANSLATION_STORAGE_KEY, language.id); } catch (_) {}
                closeTranslationMenus();
                refreshTranslationControls();
            });
            menu.append(option);
        });
        const toggleMenu = event => {
            event.preventDefault();
            event.stopPropagation();
            const open = menu.hidden;
            closeTranslationMenus();
            menu.hidden = !open;
            trigger.setAttribute("aria-expanded", String(open));
        };
        trigger.addEventListener("click", toggleMenu);
        trigger.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") toggleMenu(event);
            else if (event.key === "Escape") closeTranslationMenus();
        });
        parent.append(host, menu);
        parent.menu = menu;
        parent.trigger = trigger;
        parent.refresh = refresh;
        parent.setVisible = value => { visible = value; refresh(); };
        translationControls.add(parent);
        parent.refresh();
        return parent;
    }
    createTranslationControl.sequence = 0;
    document.addEventListener("click", () => closeTranslationMenus());
    document.addEventListener("keydown", event => { if (event.key === "Escape") closeTranslationMenus(); });

    function createExampleArrowSvg() {
        const NS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("width", "28");
        svg.setAttribute("height", "28");
        svg.setAttribute("viewBox", "0 0 28 28");
        svg.setAttribute("fill", "#F28C28");
        svg.setAttribute("stroke", "#F28C28");
        svg.setAttribute("stroke-width", "1");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");
        svg.style.display = "inline-block";
        svg.style.verticalAlign = "middle";
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", "M15.7048 4.28868C15.312 3.9005 14.6788 3.90428 14.2906 4.29713C13.9025 4.68998 13.9062 5.32313 14.2991 5.71132L21.6753 13H4C3.44772 13 3 13.4477 3 14C3 14.5523 3.44772 15 4 15H21.673L14.2991 22.2864C13.9062 22.6746 13.9025 23.3078 14.2906 23.7006C14.6788 24.0935 15.312 24.0972 15.7048 23.7091L24.6318 14.888C25.127 14.3987 25.127 13.5991 24.6318 13.1097L15.7048 4.28868Z");
        path.setAttribute("fill", "#F28C28");
        path.setAttribute("stroke", "#F28C28");
        path.setAttribute("stroke-width", "1");
        path.setAttribute("stroke-linejoin", "round");
        svg.append(path);
        return svg;
    }

    function button(label, tip, click) {
        const hasTip = Boolean(tip);
        const b = node("button", "example-button" + (hasTip ? " custom-tip-wrap" : ""));
        b.type = "button";
        if (typeof label === "string") {
            b.append(document.createTextNode(label));
        } else if (label instanceof Node) {
            b.append(label);
        }
        if (hasTip) {
            b.append(node("span", "custom-tip-box", tip));
        }
        b.onclick = () => {
            if (DrillAudio.leaving) return;
            click?.();
        };
        return b;
    }

    function highlightRedPart(rawText, redPart) {
        if (!redPart) return [document.createTextNode(rawText)];
        const escaped = redPart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const rx = new RegExp(`(^|\\s|[.,!?;:])(${escaped})($|\\s|[.,!?;:])`, "i");
        const match = rx.exec(rawText);
        if (match) {
            const prefix = match[1];
            const matchStart = match.index + prefix.length;
            const matchStr = rawText.slice(matchStart, matchStart + redPart.length);
            const before = rawText.slice(0, matchStart);
            const after = rawText.slice(matchStart + redPart.length);
            const nodes = [];
            if (before) nodes.push(document.createTextNode(before));
            const mark = node("span", "result-incorrect", matchStr);
            mark.style.color = "var(--semantic-negative-color, var(--error-text, #be123c))";
            mark.style.fontWeight = "400";
            nodes.push(mark);
            if (after) nodes.push(document.createTextNode(after));
            return nodes;
        }
        const idx = rawText.toLowerCase().indexOf(redPart.toLowerCase());
        if (idx !== -1) {
            const before = rawText.slice(0, idx);
            const matchStr = rawText.slice(idx, idx + redPart.length);
            const after = rawText.slice(idx + redPart.length);
            const nodes = [];
            if (before) nodes.push(document.createTextNode(before));
            const mark = node("span", "result-incorrect", matchStr);
            mark.style.color = "var(--semantic-negative-color, #E11D48)";
            mark.style.fontWeight = "700";
            nodes.push(mark);
            if (after) nodes.push(document.createTextNode(after));
            return nodes;
        }
        return [document.createTextNode(rawText)];
    }

    function highlightGrammar(text) {
        return text
            .replace(/\b(nach)\b/g, '<strong class="grammar-highlight">$1</strong>')
            .replace(/\b(in die|in den)\b/g, '<strong class="grammar-highlight">$1</strong>')
            .replace(/\b(zum|zur)\b/g, '<strong class="grammar-highlight">$1</strong>');
    }

    function createFlagSvgMarkup(variety) {
        if (variety === "AT") {
            return '<svg class="uebung-flag-svg" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect width="16" height="4" y="0" fill="#ED2939"/><rect width="16" height="4" y="4" fill="#FFFFFF"/><rect width="16" height="4" y="8" fill="#ED2939"/></svg>';
        }
        if (variety === "CH") {
            return '<svg class="uebung-flag-svg" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect width="12" height="12" fill="#D52B1E"/><rect x="5" y="2.2" width="2" height="7.6" fill="#FFFFFF"/><rect x="2.2" y="5" width="7.6" height="2" fill="#FFFFFF"/></svg>';
        }
        return '<svg class="uebung-flag-svg" width="16" height="12" viewBox="0 0 16 12" aria-hidden="true"><rect width="16" height="4" y="0" fill="#000000"/><rect width="16" height="4" y="4" fill="#DD0000"/><rect width="16" height="4" y="8" fill="#FFCE00"/></svg>';
    }

    function createFlagSvgElement(variety) {
        const wrap = document.createElement("span");
        wrap.className = "uebung-flag-icon";
        wrap.innerHTML = createFlagSvgMarkup(variety);
        return wrap.firstElementChild;
    }

    function createQuestionCueMarker() {
        const wrap = node("span", "uebung00-question-marker");
        wrap.setAttribute("aria-hidden", "true");
        const icon = node("span", "uebung00-question-marker-icon");
        if (window.FluentIcons) {
            icon.append(window.FluentIcons.create("question", 24, "uebung00-question-marker-svg", "filled"));
        }
        wrap.append(icon);
        return wrap;
    }

    function formatCue(item, isDrill = true) {
        if (
            isDrill &&
            englishCues &&
            Array.isArray(item.hints) &&
            Array.isArray(item.cueParts) &&
            item.cueParts.length === item.hints.length
        ) {
            const escapeCueText = value => String(value).replace(/[&<>"']/g, ch => ({
                "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
            })[ch]);
            return item.hints.map((hint, idx) => {
                const articlePrefix = getCueArticlePrefix(item, idx);
                return '<span class="target-word">' + escapeCueText(articlePrefix + hint) + '</span>';
            }).join(" / ");
        }
        if (item.cueParts && item.hints && item.cueParts.length === item.hints.length) {
            const parts = item.cueParts.map((rawPart, idx) => {
                const regionalIndex = Number.isInteger(item.regionalCueIndex) ? item.regionalCueIndex : 2;
                const isRegionalPlace = idx === regionalIndex && Boolean(item.regionalCuePlaces);
                const part = isRegionalPlace
                    ? (item.regionalCuePlaces[currentVariety] || rawPart)
                    : rawPart;
                const vocabularyDetail = getRegionalVocabularyDetail(item, idx, currentVariety);
                let partHtml;
                if (hintMode === "off") {
                    partHtml = part;
                } else {
                    const hint = item.hints[idx];
                    if (!hint) {
                        partHtml = part;
                    } else if (hintMode === "paren") {
                        partHtml = part + ' <span class="vocab-inline">(' + formatTooltipHint(hint, item.hintGenders?.[idx], "inline", vocabularyDetail) + ')</span>';
                    } else {
                        partHtml = '<span class="tooltip-wrap" tabindex="0"><span class="target-word">' + part + '</span><span class="tooltip-tip">' + formatTooltipHint(hint, item.hintGenders?.[idx], "tooltip", vocabularyDetail) + '</span></span>';
                    }
                }
                const partWithPrefix = getCueArticlePrefix(item, idx) + partHtml;
                if (isRegionalPlace && item.regionalVocabulary) {
                    const currentForm = item.regionalVocabulary[currentVariety]?.singular?.form;
                    const altGroups = [];
                    for (const v of ["DE", "AT", "CH"]) {
                        if (v === currentVariety) continue;
                        const form = item.regionalVocabulary[v]?.singular?.form;
                        if (!form || form === currentForm) continue;
                        const existing = altGroups.find(g => g.form === form);
                        if (existing) existing.flags.push(v);
                        else altGroups.push({ form, flags: [v] });
                    }
                    if (altGroups.length) {
                        const altHtml = altGroups.map(g =>
                            `<span class="uebung-cue-alt-line"><span class="uebung-cue-alt-flags">${g.flags.map(createFlagSvgMarkup).join("")}</span><span class="uebung-cue-alt-text">${g.form}</span></span>`
                        ).join("");
                        return `<span class="uebung-cue-place-stack">${partWithPrefix}${altHtml}</span>`;
                    }
                }
                return partWithPrefix;
            });
            return parts.join(" / ");
        }
        return item.cue;
    }

    function wrapAudioIcon(iconNode) {
        const span = node("span", "ex-audio-icon");
        if (iconNode) span.append(iconNode);
        return span;
    }

    function setButtonAudioIcon(btn, iconName, variant = "regular") {
        if (!btn || !window.FluentIcons) return;
        const icon = window.FluentIcons.create(iconName, 20, "", variant);
        const iconWrap = btn.querySelector(".ex-audio-icon");
        if (iconWrap) {
            iconWrap.replaceChildren(icon);
        } else {
            btn.prepend(wrapAudioIcon(icon));
        }
    }

    function sync() {
        const busy = Boolean(session || preparing);
        const playing = Boolean(playingButton || activeExButton || relayKey);
        const locked = busy || playing;
        const relayView = relayKey ? views.get(relayKey) : null;
        const relayPlayBtn = relayView?.mainRow?.querySelector(".play-recording-btn");

        document.querySelectorAll(
            ".compact-settings button, .compact-settings input, #voiceSelect"
        ).forEach(el => {
            el.disabled = locked;
        });

        document.querySelectorAll("#drill5Container .drill-cue-button").forEach(el => {
            el.disabled = busy;
        });

        document.querySelectorAll(
            "#drillsContainer button:not(.uebung-copy-button)"
        ).forEach(el => {
            const isCurrentPlaybackStop =
                el === playingButton ||
                el === activeExButton ||
                (relayView && (el === relayView.listen || el === relayPlayBtn));
            el.disabled = isCurrentPlaybackStop ? busy : locked;
        });

        views.forEach((v, key) => {
            const isRecordingTarget = session?.key === key;
            const canManualStop = isRecordingTarget && session.manual && !session.stopping;
            v.rec.classList.toggle("stop-btn-active", canManualStop);
            setButtonAudioIcon(v.rec, isRecordingTarget ? "stop" : "mic", "regular");
            v.rec.setAttribute(
                "aria-label",
                isRecordingTarget ? (canManualStop ? "Aufnahme stoppen" : "Aufnahme läuft") : "Antwort aufnehmen"
            );
            v.rec.disabled = isRecordingTarget ? !canManualStop : locked;

            const showAutostop = isRecordingTarget && Boolean(session?.recordingStarted && !session.manual && !session.stopping);
            if (v.autostopHost) {
                const wasOpen = v.autostopHost.classList.contains("p82-autostop-open");
                if (showAutostop) {
                    if (!wasOpen) {
                        v.autostopHost.classList.add("custom-tip-wrap", "p82-autostop-open");
                        window.DrillTooltips?.position(v.autostopHost, v.autostopTip);
                    }
                } else {
                    v.autostopHost.classList.remove("custom-tip-wrap", "p82-autostop-open");
                }
            }

            if (v.rec.dataset.introTip && !isRecordingTarget) {
                let tip = v.rec.querySelector(".custom-tip-box");
                if (!tip) {
                    tip = node("span", "custom-tip-box", v.rec.dataset.introTip);
                    v.rec.append(tip);
                } else if (tip.textContent !== v.rec.dataset.introTip) {
                    tip.textContent = v.rec.dataset.introTip;
                }
                v.rec.classList.add("custom-tip-wrap");
            } else {
                v.rec.querySelector(".custom-tip-box")?.remove();
                v.rec.classList.remove("custom-tip-wrap");
            }
        });

        updateCopyButtons();
    }

    // -------------------------------------------------------------
    // 4. Audio & Speech Synthesis
    // -------------------------------------------------------------
    let activeExButton = null;
    let stoppedExButton = null;
    let stoppedExTime = 0;
    let playbackGeneration = 0;
    let relayKey = null;
    let suppressRelayPreStop = false;

    function applyRelayTip(btn, text) {
        if (!btn) return;
        let tip = btn.querySelector(".custom-tip-box");
        if (text) {
            if (!tip) {
                btn.classList.add("custom-tip-wrap");
                tip = node("span", "custom-tip-box", text);
                btn.append(tip);
            } else {
                tip.textContent = text;
                delete tip.dataset.viewportTip;
                tip.style.removeProperty("--tip-left");
                tip.style.removeProperty("--tip-top");
            }
        } else if (tip) {
            tip.remove();
            btn.classList.remove("custom-tip-wrap");
        }
    }

    function clearRelayState(expectedGen) {
        if (expectedGen !== undefined && expectedGen !== playbackGeneration) return;
        if (!relayKey) return;
        const keyToClear = relayKey;
        relayKey = null;
        const rv = views.get(keyToClear);
        if (!rv) return;
        const playBtn = rv.mainRow?.querySelector(".play-recording-btn");
        if (rv.listen) {
            setButtonAudioIcon(rv.listen, "speaker2", "regular");
        }
        if (playBtn) {
            setButtonAudioIcon(playBtn, "playCircle", "regular");
        }
        [rv.listen, playBtn].forEach(b => {
            if (!b) return;
            b.classList.remove("is-playing", "p82-autoplay-stop");
            delete b.dataset.keepPlayback;
            if (b._relayAriaLabel !== undefined) {
                if (b._relayAriaLabel === null) b.removeAttribute("aria-label");
                else b.setAttribute("aria-label", b._relayAriaLabel);
                delete b._relayAriaLabel;
            }
            if (b._relayTipText !== undefined) {
                applyRelayTip(b, b._relayTipText);
                delete b._relayTipText;
            }
            if (b.matches(":hover") || b.matches(":focus-visible") || Boolean(b.querySelector(":focus-visible"))) {
                b.setAttribute("data-tip-action-suppressed", "true");
            }
        });
    }

    function stopPlayback(isNaturalFinish = false) {
        playbackGeneration++;
        if (!suppressRelayPreStop) clearRelayState();
        if (currentUtterance) {
            currentUtterance.onend = null;
            currentUtterance.onerror = null;
            currentUtterance = null;
        }
        if (activeAudio) {
            activeAudio.onended = null;
            activeAudio.onerror = null;
            try {
                activeAudio.pause();
                activeAudio.currentTime = 0;
                activeAudio.src = "";
            } catch (_) {}
            activeAudio = null;
        }
        if (window.speechSynthesis) {
            try {
                window.speechSynthesis.pause();
                window.speechSynthesis.cancel();
            } catch (_) {}
        }
        if (!isNaturalFinish) {
            cancelActivePlaybackToken(true);
        }
        if (activeExButton) {
            if (!isNaturalFinish) {
                stoppedExButton = activeExButton;
                stoppedExTime = performance.now();
            }
            activeExButton.classList.remove("is-playing");
            delete activeExButton.dataset.keepPlayback;
            setButtonAudioIcon(activeExButton, "speaker2", "regular");
            if (activeExButton._originalAriaLabel !== undefined) {
                if (activeExButton._originalAriaLabel === null) activeExButton.removeAttribute("aria-label");
                else activeExButton.setAttribute("aria-label", activeExButton._originalAriaLabel);
                delete activeExButton._originalAriaLabel;
            }
            activeExButton = null;
        }
        if (playingButton) {
            const restoredName = playingButton.classList.contains("play-recording-btn") ? "playCircle" : "speaker2";
            setButtonAudioIcon(playingButton, restoredName, "regular");
            delete playingButton.dataset.keepPlayback;
            if (playingButton._originalAriaLabel !== undefined) {
                if (playingButton._originalAriaLabel === null) playingButton.removeAttribute("aria-label");
                else playingButton.setAttribute("aria-label", playingButton._originalAriaLabel);
                delete playingButton._originalAriaLabel;
            }
            playingButton.classList.remove("is-playing");
            if (playingButton._savedTipText !== undefined) {
                applyRelayTip(playingButton, playingButton._savedTipText);
                delete playingButton._savedTipText;
            }
            if (playingButton.matches(":hover") || playingButton.matches(":focus-visible") || Boolean(playingButton.querySelector(":focus-visible"))) {
                playingButton.setAttribute("data-tip-action-suppressed", "true");
            }
            playingButton = null;
        }
        sync();
    }

    function cancelActivePlaybackToken(intentional = true) {
        if (activePlaybackToken) {
            if (intentional) {
                activePlaybackToken.userCancelled = true;
            }
            if (activePlaybackToken.startTimeoutTimer) {
                clearTimeout(activePlaybackToken.startTimeoutTimer);
                activePlaybackToken.startTimeoutTimer = null;
            }
            activePlaybackToken = null;
        }
    }

    function stopAllPlayback() {
        DrillAudio.invalidatePlayback();
        stopPlayback();
    }

    function markExPlaying(b) {
        if (!b) return;
        activeExButton = b;
        b.classList.add("is-playing");
        b.dataset.keepPlayback = "true";
        setButtonAudioIcon(b, "stop", "regular");
        b._originalAriaLabel = b.getAttribute("aria-label");
        b.setAttribute("aria-label", "Wiedergabe stoppen");
        b.disabled = false;
        sync();
    }

    function markPlaying(b) {
        if (!b) return;
        if (b.dataset?.isExAudio === "true") {
            markExPlaying(b);
            return;
        }
        playingButton = b;
        const existingTip = b.querySelector(".custom-tip-box");
        if (existingTip) {
            b._savedTipText = existingTip.textContent;
            existingTip.remove();
            b.classList.remove("custom-tip-wrap");
        }
        b.classList.add("is-playing");
        b.dataset.keepPlayback = "true";
        b.disabled = false;
        b._originalAriaLabel = b.getAttribute("aria-label");
        b.setAttribute("aria-label", "Wiedergabe stoppen");
        setButtonAudioIcon(b, "stop", "regular");
        sync();
    }

    // -------------------------------------------------------------
    // German TTS Notice Banner Controller
    // -------------------------------------------------------------
    let currentNoticeKind = null; // 'startup' | 'playback' | null

    function showGermanTtsNotice({ type = "warning", title, message, isStartup = false }) {
        const banner = document.getElementById("germanTtsNotice");
        if (!banner) return;

        const iconEl = banner.querySelector(".german-tts-notice-icon");
        const titleEl = banner.querySelector(".german-tts-notice-title");
        const msgEl = banner.querySelector(".german-tts-notice-message");

        if (iconEl && window.FluentIcons) {
            const iconName = type === "error" ? "errorCircleFilled" : "warningFilled";
            iconEl.replaceChildren(window.FluentIcons.create(iconName, 20, "uebung-warning-svg", "filled"));
        }
        if (titleEl) titleEl.textContent = title;
        if (msgEl) msgEl.textContent = message;

        banner.classList.toggle("is-error", type === "error");
        banner.setAttribute("role", type === "error" ? "alert" : "status");
        banner.setAttribute("aria-live", type === "error" ? "assertive" : "polite");

        currentNoticeKind = isStartup ? "startup" : "playback";
        banner.hidden = false;
    }

    function hideGermanTtsNotice(force = false) {
        const banner = document.getElementById("germanTtsNotice");
        if (!banner) return;
        banner.hidden = true;
        currentNoticeKind = null;
    }

    function setupGermanTtsNoticeEvents() {
        const closeBtn = document.getElementById("germanTtsNoticeClose");
        if (closeBtn) {
            closeBtn.addEventListener("click", () => {
                hideGermanTtsNotice(true);
            });
        }
    }

    // -------------------------------------------------------------
    // German TTS Startup Diagnostics
    // -------------------------------------------------------------
    let ttsStartupStatus = "unknown"; // 'available' | 'unavailable' | 'unknown' | 'unsupported'
    let startupDiagnosticsTimer = null;

    function diagnoseTtsStartup(isDelayedCheck = false) {
        if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
            ttsStartupStatus = "unsupported";
            showGermanTtsNotice({
                type: "error",
                title: "German audio is not supported",
                message: "Your browser does not support speech synthesis. Please try a compatible browser.",
                isStartup: true
            });
            return ttsStartupStatus;
        }

        const germanVoices = getGermanVoices();
        if (germanVoices.length > 0) {
            ttsStartupStatus = "available";
            if (isDelayedCheck) {
                updateVoiceSelector();
            }
            if (currentNoticeKind === "startup") {
                hideGermanTtsNotice();
            }
            if (startupDiagnosticsTimer) {
                clearTimeout(startupDiagnosticsTimer);
                startupDiagnosticsTimer = null;
            }
            return ttsStartupStatus;
        }

        // Check if voices array has loaded at all
        const allVoices = window.speechSynthesis.getVoices?.() || [];
        if (allVoices.length === 0 && !isDelayedCheck) {
            // Voices still loading asynchronously (common in Chromium/Chrome OS)
            ttsStartupStatus = "unknown";
            if (!startupDiagnosticsTimer) {
                startupDiagnosticsTimer = setTimeout(() => {
                    startupDiagnosticsTimer = null;
                    diagnoseTtsStartup(true);
                }, 1000);
            }
            return ttsStartupStatus;
        }

        // Either voices loaded and 0 are German, or delayed timeout elapsed with no German voices
        ttsStartupStatus = "unavailable";
        showGermanTtsNotice({
            type: "warning",
            title: "German voice not detected",
            message: "Your browser could not find a German voice. Model audio may not work on this device. Please check your browser or system speech settings.",
            isStartup: true
        });
        return ttsStartupStatus;
    }

    function normalizeLang(lang) {
        return (lang || "").toLowerCase().replace(/_/g, "-");
    }

    function targetLocaleForVariety(variety) {
        return variety === "AT" ? "de-AT" : (variety === "CH" ? "de-CH" : "de-DE");
    }

    function getGermanVoices() {
        if (!window.speechSynthesis) return [];
        return window.speechSynthesis.getVoices().filter(v =>
            normalizeLang(v.lang).startsWith("de")
        );
    }

    function selectVoiceForVariety(variety) {
        const targetLoc = targetLocaleForVariety(currentVariety).toLowerCase();
        const germanVoiceTier = v => {
            const name = v?.name || "";
            const isExact = (v?.lang || "").toLowerCase().replace("_", "-") === targetLoc;
            const isHighQuality = !/-local|-language/i.test(name) &&
                (v?.localService === false || /-network|natural|neural|online|google/i.test(name));
            if (isExact && isHighQuality) return 0;
            if (isHighQuality) return 1;
            if (isExact) return 2;
            return 3;
        };
        const voices = getGermanVoices().slice().sort((a, b) => germanVoiceTier(a) - germanVoiceTier(b));
        if (!voices.length) return null;

        if (preferredVoiceName) {
            const found = voices.find(v => v.name === preferredVoiceName);
            if (found) return found;
        }

        const targetLocale = normalizeLang(targetLocaleForVariety(variety));
        const localeMatch = voices.find(v => normalizeLang(v.lang) === targetLocale);
        if (localeMatch) return localeMatch;

        const startsMatch = voices.find(v => normalizeLang(v.lang).startsWith(targetLocale));
        if (startsMatch) return startsMatch;

        const deMatch = voices.find(v => normalizeLang(v.lang).startsWith("de-de"));
        if (deMatch) return deMatch;

        return voices[0];
    }

    function updateVoiceSelector() {
        const select = document.getElementById("voiceSelect");
        const notice = document.getElementById("voiceRegionNotice");
        if (!select) return;

        const targetLoc = targetLocaleForVariety(currentVariety).toLowerCase();
        const germanVoiceTier = v => {
            const name = v?.name || "";
            const isExact = (v?.lang || "").toLowerCase().replace("_", "-") === targetLoc;
            const isHighQuality = !/-local|-language/i.test(name) &&
                (v?.localService === false || /-network|natural|neural|online|google/i.test(name));
            if (isExact && isHighQuality) return 0;
            if (isHighQuality) return 1;
            if (isExact) return 2;
            return 3;
        };
        const voices = getGermanVoices().slice().sort((a, b) => germanVoiceTier(a) - germanVoiceTier(b));
        select.replaceChildren();

        if (!voices.length) {
            const opt = node("option", "", "No German Voice Detected");
            opt.value = "";
            select.append(opt);
        } else {
            voices.forEach(v => {
                const opt = node("option", "", `${v.name} (${v.lang})`);
                opt.value = v.name;
                select.append(opt);
            });
        }

        const chosen = selectVoiceForVariety(currentVariety);
        if (chosen) {
            select.value = chosen.name;
        }

        const targetLocale = normalizeLang(targetLocaleForVariety(currentVariety));
        const hasDirectLocale = voices.some(v => normalizeLang(v.lang) === targetLocale);

        if (notice) {
            const setInfoNotice = (msg) => {
                notice.replaceChildren();
                if (window.FluentIcons) {
                    notice.append(window.FluentIcons.create("info", 20, "uebung-info-svg", "regular"), document.createTextNode(" " + msg));
                } else {
                    notice.textContent = msg;
                }
                notice.setAttribute("role", "status");
                notice.setAttribute("aria-live", "polite");
                notice.hidden = false;
            };
            if (!voices.length) {
                notice.replaceChildren();
                notice.hidden = true;
            } else if (!hasDirectLocale) {
                const label = currentVariety === "AT" ? "de-AT (Austria)" : (currentVariety === "CH" ? "de-CH (Switzerland)" : "de-DE (Germany)");
                setInfoNotice(`No native ${label} voice detected on this device. Using ${chosen ? chosen.name : "system voice"} with ${targetLocaleForVariety(currentVariety)} tag.`);
            } else {
                notice.replaceChildren();
                notice.hidden = true;
            }
        }
    }

    // Active playback token tracking
    let activePlaybackToken = null;
    let playbackTokenSeq = 0;

    function speakModel(text, btn = null, onDone = null, isRelay = false) {
        if ((session || preparing) && !isRelay) return;
        if (!isRelay) {
            stopAllPlayback();
            if (btn) markPlaying(btn);
        }

        if (!("speechSynthesis" in window)) {
            showGermanTtsNotice({
                type: "error",
                title: "German audio is not supported",
                message: "Your browser does not support speech synthesis. Please try a compatible browser.",
                isStartup: false
            });
            if (!isRelay) stopPlayback(true);
            onDone?.();
            return;
        }

        // Resume if stalled/paused by browser bug
        if (window.speechSynthesis.paused) {
            try { window.speechSynthesis.resume(); } catch (_) {}
        }

        const u = new SpeechSynthesisUtterance(text);
        const locale = targetLocaleForVariety(currentVariety);
        u.lang = locale;
        u.rate = 0.85;

        const voice = selectVoiceForVariety(currentVariety);
        if (voice) {
            u.voice = voice;
        }

        const playGen = playbackGeneration;
        const token = {
            id: ++playbackTokenSeq,
            playGen,
            text,
            btn,
            started: false,
            ended: false,
            userCancelled: false,
            startTimeoutTimer: null,
            startTime: 0,
            requestTime: performance.now(),
            handled: false
        };
        activePlaybackToken = token;
        currentUtterance = u;

        const handlePlaybackError = (errorEvent) => {
            if (token.startTimeoutTimer) {
                clearTimeout(token.startTimeoutTimer);
                token.startTimeoutTimer = null;
            }
            if (token.userCancelled || activePlaybackToken !== token) {
                return;
            }
            const errCode = errorEvent?.error;
            if (errCode === "canceled" || errCode === "interrupted") {
                if (token.userCancelled) return;
            }

            const errorDetail = errCode ? ` (${errCode})` : "";
            showGermanTtsNotice({
                type: "error",
                title: "German audio could not be played",
                message: `The speech service reported an error${errorDetail}. Try another German voice, check your speech settings, or reload the page.`,
                isStartup: false
            });
        };

        const handlePlaybackStart = () => {
            if (token.userCancelled || activePlaybackToken !== token) return;
            token.started = true;
            token.startTime = performance.now();
            if (token.startTimeoutTimer) {
                clearTimeout(token.startTimeoutTimer);
                token.startTimeoutTimer = null;
            }
        };

        const handlePlaybackEnd = () => {
            if (token.startTimeoutTimer) {
                clearTimeout(token.startTimeoutTimer);
                token.startTimeoutTimer = null;
            }
            if (token.userCancelled || activePlaybackToken !== token) return;
            token.ended = true;

            const duration = performance.now() - (token.startTime || token.requestTime);
            // B3. Short duration end check:
            // Do not treat unconditionally as error. Only warn if substantial text (>= 10 chars)
            // finishes suspiciously fast (< 150ms).
            if (text.trim().length >= 10 && duration < 150) {
                showGermanTtsNotice({
                    type: "warning",
                    title: "Can't hear the audio?",
                    message: "Check your device volume, mute settings, and audio output. You can also try another German voice.",
                    isStartup: false
                });
            } else {
                // Normal playback succeeded! Clear any stale playback failure notice.
                if (currentNoticeKind === "playback") {
                    hideGermanTtsNotice();
                }
            }
        };

        // B2. Start timeout watchdog (5000ms)
        token.startTimeoutTimer = setTimeout(() => {
            if (activePlaybackToken === token && token.playGen === playbackGeneration && !token.started && !token.userCancelled) {
                token.userCancelled = true;
                if (currentUtterance === u) currentUtterance = null;
                activePlaybackToken = null;
                DrillAudio.invalidatePlayback();
                stopPlayback(true);
                showGermanTtsNotice({
                    type: "error",
                    title: "German audio did not start",
                    message: "The speech service did not respond in time. Please try again or reload the page.",
                    isStartup: false
                });
            }
        }, 5000);

        // Attach listeners directly to u to guarantee event arrival regardless of guardUtterance
        if (typeof u.addEventListener === "function") {
            u.addEventListener("start", handlePlaybackStart);
            u.addEventListener("error", handlePlaybackError);
            u.addEventListener("end", handlePlaybackEnd);
        }

        const finish = (errorEvent = null) => {
            if (token.startTimeoutTimer) {
                clearTimeout(token.startTimeoutTimer);
                token.startTimeoutTimer = null;
            }
            if (token.handled) return;
            if (token.playGen !== playbackGeneration || activePlaybackToken !== token || currentUtterance !== u) return;
            token.handled = true;

            currentUtterance = null;
            activePlaybackToken = null;

            if (!isRelay) {
                stopPlayback(true);
            }

            if (errorEvent) {
                handlePlaybackError(errorEvent);
            }

            onDone?.();
        };

        // Attach callbacks BEFORE DrillAudio.speak so guardUtterance can wrap them
        u.onend = () => finish();
        u.onerror = (e) => finish(e);

        try {
            DrillAudio.speak(u);
        } catch (err) {
            console.error("DrillAudio.speak execution error:", err);
            handlePlaybackError(err);
            finish(err);
        }
    }

    function playRecording(key, btn) {
        if (session || preparing) return;
        if (relayKey === key || playingButton === btn) {
            stopAllPlayback();
            return;
        }
        stopAllPlayback();

        const entry = saved.get(key);
        if (!entry?.url) return;

        if (btn) markPlaying(btn);
        const gen = playbackGeneration;
        const audio = new Audio(entry.url);
        activeAudio = audio;

        let cleaned = false;

        const cleanup = () => {
            if (cleaned || gen !== playbackGeneration || activeAudio !== audio) return;
            cleaned = true;
            stopPlayback(true);
        };

        audio.onended = cleanup;
        audio.onerror = cleanup;

        DrillAudio.play(audio, cleanup);
    }

    // -------------------------------------------------------------
    // 5. Recording & STT Evaluation
    // -------------------------------------------------------------
    function record(key, item) {
        if (session || preparing) return;
        const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Recognition && !window.MediaRecorder) { showResult(key, "Speech recognition and recording are not supported in this browser."); return; }
        if (!Recognition) { showResult(key, "Speech recognition is not supported in this browser."); return; }
        if (!window.MediaRecorder) { showResult(key, "Recording is not supported in this browser."); return; }

        stopAllPlayback();
        preparing = true;
        sync();
        const v = views.get(key);
        if (v) {
            v.mainRow.replaceChildren(v.result);
            v.subRow.replaceChildren();
            v.subRow.hidden = true;
            v.result.classList.remove("not-recorded-yet");
            v.result.classList.add("recording-status");
            v.result.textContent = "Preparing microphone...";
        }

        const autoRecEl = document.getElementById("toggleRecordMode");
        const isManual = autoRecEl ? !autoRecEl.checked : manual;
        manual = isManual;
        const hasValidSttText = text => {
            const cleaned = normalizeGerman(text || "").replace(/[\p{P}\p{S}\s]/gu, "");
            return Boolean(cleaned);
        };

        const handle = DrillAudio.startRecordingSession({
            key,
            manual: isManual,
            lang: targetLocaleForVariety(currentVariety),
            mediaConstraints: { audio: true },
            restartRecognitionOnEnd: false,
            isValidStt: hasValidSttText,
            shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
            onPreparing: preparingHandle => { session = preparingHandle; preparing = true; sync(); },
            onStart: recordingHandle => { session = recordingHandle; preparing = false; showResult(key); sync(); },
            onStopRequested: () => { sync(); },
            onComplete: res => {
                const wasPreparing = preparing;
                preparing = false;
                session = null;
                const recModel = getModel(item, currentVariety);

                if (res.stopReason === "aborted") {
                    showResult(key);
                    sync();
                    return;
                }
                if (wasPreparing || !res.recordingStarted) {
                    showResult(key, res.notice);
                    sync();
                    return;
                }
                if (res.discard) {
                    showResult(key, res.notice);
                    sync();
                    return;
                }

                if (res.hasValidStt) {
                    const previous = saved.get(key) || {};
                    if (previous.url) { try { URL.revokeObjectURL(previous.url); } catch (_) {} }
                    const evalResult = evaluateGermanAnswer(res.raw.trim(), item, currentVariety);
                    saved.set(key, {
                        url: res.url || "",
                        raw: res.raw,
                        correct: evalResult.judgment === "accepted",
                        judgment: evalResult.judgment,
                        redPart: evalResult.redPart,
                        diffTokens: evalResult.diffTokens,
                        modelText: recModel,
                        supplement: evalResult.supplement,
                        variety: currentVariety
                    });
                    showResult(key, res.notice);
                    sync();

                    if (autoplay && !res.discard && res.hasValidStt && res.url) {
                        stopAllPlayback();
                        const currentView = views.get(key);
                        const playBtn = currentView?.mainRow?.querySelector(".play-recording-btn");
                        relayKey = key;
                        [currentView?.listen, playBtn].forEach(b => {
                            if (!b) return;
                            b._relayAriaLabel = b.getAttribute("aria-label");
                            const existingTip = b.querySelector(".custom-tip-box");
                            b._relayTipText = existingTip ? existingTip.textContent : null;
                            b.classList.add("is-playing", "p82-autoplay-stop");
                            b.removeAttribute("data-tip-action-suppressed");
                            b.dataset.keepPlayback = "true";
                            b.disabled = false;
                            b.setAttribute("aria-label", "Wiedergabe stoppen");
                            setButtonAudioIcon(b, "stop", "regular");
                            applyRelayTip(b, "Auto-Compare: ON");
                        });
                        sync();
                        suppressRelayPreStop = true;
                        try {
                            DrillAudio.playRelay({
                                recordButton: currentView.rec,
                                result: currentView.mainRow,
                                keepButtons: true,
                                speak: done => {
                                    suppressRelayPreStop = false;
                                    speakModel(recModel, null, done, true);
                                },
                                url: () => saved.get(key)?.url
                            });
                        } finally { suppressRelayPreStop = false; }
                    }
                    return;
                }

                showResult(key, res.notice || (res.hasNonEmptyChunks ? "No transcription available." : "Recording error."));
                sync();
            }
        });
        session = handle;
    }
    function showResult(key, notice = "") {
        const v = views.get(key);
        if (!v) return;

        const val = saved.get(key);
        v.result.classList.remove("recording-status");
        v.result.classList.remove("not-recorded-yet");
        v.result.replaceChildren();
        v.mainRow.replaceChildren(v.result);
        v.subRow.replaceChildren();
        v.subRow.hidden = true;
        v.correction.replaceChildren();
        v.correction.hidden = true;

        if (session?.key === key) {
            v.result.classList.remove("not-recorded-yet");
            v.result.classList.add("recording-status");
            v.result.textContent = "Recording...";
            return;
        }

        let noticeHandledInMain = false;

        if (val?.raw && val.judgment !== "empty") {
            const judgment = val.judgment || (val.correct ? "accepted" : "mismatch");

            if (judgment === "accepted") {
                FeedbackStatus.appendAccepted(v.result, val.raw);
                v.correction.hidden = true;
            } else if (judgment === "incomplete") {
                const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                svg.setAttribute("viewBox", "0 0 24 24");
                svg.setAttribute("width", "25");
                svg.setAttribute("height", "25");
                svg.setAttribute("fill", "none");
                svg.setAttribute("stroke", "currentColor");
                svg.setAttribute("stroke-width", "2");
                svg.setAttribute("stroke-linecap", "round");
                svg.setAttribute("stroke-linejoin", "round");
                svg.setAttribute("aria-hidden", "true");
                svg.classList.add("uebung-incomplete-svg");
                [
                    "M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z",
                    "M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z",
                    "M16 17h4",
                    "M4 13h4"
                ].forEach(d => {
                    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
                    path.setAttribute("d", d);
                    svg.appendChild(path);
                });
                const tipWrap = node("span", "custom-tip-wrap uebung-incomplete-wrap");
                tipWrap.tabIndex = 0;
                const tip = node("span", "custom-tip-box", INCOMPLETE_TIPS[Math.floor(Math.random() * INCOMPLETE_TIPS.length)]);
                tip.setAttribute("role", "tooltip");
                tipWrap.append(svg, tip);
                const reroll = () => {
                    tip.textContent = INCOMPLETE_TIPS[Math.floor(Math.random() * INCOMPLETE_TIPS.length)];
                    window.DrillTooltips?.position(tipWrap, tip);
                };
                tipWrap.addEventListener("mouseenter", reroll);
                tipWrap.addEventListener("focus", reroll);
                const cleanText = val.raw.trimEnd();
                const trailingEllipsis = /(?:…|\.\.\.)$/.test(cleanText) ? cleanText : cleanText + "…";
                v.result.append(tipWrap, document.createTextNode(trailingEllipsis));
                v.correction.hidden = true;
            } else if (judgment === "mismatch") {
                FeedbackStatus.setMismatch(v.correction);
                const retryUnit = v.correction.firstElementChild || v.correction;
                v.result.append(retryUnit);

                if (Array.isArray(val.diffTokens) && val.diffTokens.length > 0) {
                    val.diffTokens.forEach((tok, idx) => {
                        if (idx > 0) v.result.append(document.createTextNode(" "));
                        if (tok.status === "missing") {
                            v.result.append(node("span", "result-missing", tok.text));
                        } else if (tok.status === "incorrect") {
                            v.result.append(node("span", "result-incorrect", tok.text));
                        } else {
                            v.result.append(document.createTextNode(tok.text));
                        }
                    });
                } else if (val.redPart) {
                    const nodes = highlightRedPart(val.raw, val.redPart);
                    v.result.append(...nodes);
                } else {
                    v.result.append(document.createTextNode(val.raw));
                }

                v.correction.hidden = true;
            }
        } else if (val?.judgment === "empty" || notice === "No transcription available.") {
            v.result.append(node("span", "result-notice", "No transcription available."));
            if (notice === "No transcription available.") {
                noticeHandledInMain = true;
            }
        } else {
            v.result.classList.add("not-recorded-yet");
            v.result.textContent = "… Not yet";
        }

        if (val?.url) {
            const playIcon = wrapAudioIcon(window.FluentIcons.create("playCircle", 20));
            const playTip = key === "d1_1" ? "Play your recorded voice." : "";
            const play = button(playIcon, playTip, () => {
                playRecording(key, play);
            });
            play.classList.add("play-recording-btn");
            play.dataset.audioRole = "play";
            v.mainRow.append(play);
        }

        if (val?.raw && val.judgment === "accepted" && val.supplement) {
            const noteText = val.supplement.replace(/^(?:🇩🇪|🇦🇹|🇨🇭)\s*/, "");
            const noteVariety = val.supplement.startsWith("🇦🇹") ? "AT" : (val.supplement.startsWith("🇨🇭") ? "CH" : "DE");
            const supp = node("span", "uebung-regional-note");
            supp.append(createFlagSvgElement(noteVariety), document.createTextNode(" " + noteText));
            v.subRow.append(supp);
        }

        if (notice && !noticeHandledInMain) {
            v.subRow.append(node("span", "result-notice", notice));
        }

        v.subRow.hidden = v.subRow.childElementCount === 0;
        if (val?.raw?.trim() || val?.url || notice) translationEligible.add(v.item.id);
        v.translationControl?.setVisible(false);
    }

    // -------------------------------------------------------------
    // 6. Copy My Sentences
    // -------------------------------------------------------------
    function buildDrillCopyBlock(drill, dateStr) {
        const entries = [];
        drill.items.forEach((item, idx) => {
            const entry = saved.get(item.id);
            if (entry?.raw && entry.judgment !== "empty") {
                const marker = entry.judgment === "accepted" ? "✅" : (entry.judgment === "incomplete" ? "👣" : (entry.judgment === "mismatch" ? "🔥" : ""));
                const copyRaw = entry.judgment === "mismatch"
                    ? copyRawWithMissingMarkers(entry.raw, entry.diffTokens)
                    : entry.raw;
                entries.push(`${idx + 1}. ${marker ? marker + " " : ""}${copyRaw}`);
            }
        });
        if (!entries.length) return "";
        const cleanTitle = drill.title.replace(/^Drill \d+:\s*/, "").split(/\s*—\s*/)[0].trim();
        const header = `Deutsche Übung 0.0 — Drill ${drill.number}: ${cleanTitle} — ${drill.learningFocus} — ${dateStr}`;
        return `${header}\n${entries.join("\n")}`;
    }

    function updateCopyButtons() {
        drillsData.forEach(drill => {
            const hasDrillRecordings = drill.items.some(item => {
                const s = saved.get(item.id);
                return Boolean(s?.raw && s.judgment !== "empty");
            });

            const area = document.querySelector(`.uebung-copy-area[data-drill="${drill.number}"]`);
            if (!area) return;
            const btn = area.querySelector(".uebung-copy-button");
            if (!btn) return;

            btn.disabled = Boolean(session || preparing || !hasDrillRecordings);
            btn.style.setProperty("cursor", btn.disabled ? "default" : "pointer", "important");
        });
    }

    function setupCopyArea(drill, container) {
        const area = node("div", "uebung-copy-area");
        area.dataset.drill = String(drill.number);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "example-button uebung-copy-button";
        btn.dataset.keepPlayback = "true";
        btn.disabled = true;

        btn.innerHTML = window.FluentIcons.markup('clipboard', 20, 'uebung-copy-icon') + '<span class="uebung-copy-label">Copy my sentences</span>';

        const help = node("span", "uebung-copy-help", "Copy your drill results to review or share.");

        let copyTimer = null;

        btn.onclick = async () => {
            if (session || preparing) return;
            const now = new Date();
            const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
            const targetIdx = drillsData.indexOf(drill);
            const blocks = drillsData
                .slice(0, targetIdx >= 0 ? targetIdx + 1 : drillsData.length)
                .map(d => buildDrillCopyBlock(d, dateStr))
                .filter(Boolean);
            if (!blocks.length) return;
            const fullText = blocks.join("\n\n");

            try {
                await navigator.clipboard.writeText(fullText);
                const labelEl = btn.querySelector(".uebung-copy-label");
                if (labelEl) labelEl.textContent = "Copied";
                if (copyTimer) clearTimeout(copyTimer);
                copyTimer = setTimeout(() => {
                    if (labelEl) labelEl.textContent = "Copy my sentences";
                    copyTimer = null;
                }, 2000);
            } catch (_) {
                // Keep label unchanged on failure
            }
        };

        area.append(btn, help);
        container.append(area);
    }

    const lastRowWidths = new WeakMap();

    function alignDrillCues(force = true) {
        const measureIntrinsicWidth = (target, host, displayMode = "inline-block") => {
            const copy = target.cloneNode(true);
            copy.querySelectorAll(".tooltip-tip, .custom-tip-box").forEach(t => t.remove());
            Object.assign(copy.style, {
                position: "absolute",
                visibility: "hidden",
                display: displayMode,
                width: "max-content",
                minWidth: "0",
                maxWidth: "none",
                whiteSpace: "nowrap",
                transform: "none"
            });
            host.append(copy);
            const w = copy.getBoundingClientRect().width;
            copy.remove();
            return w;
        };

        ["drill1", "drill2", "drill3", "drill4"].forEach(drillId => {
            const section = document.getElementById(drillId);
            if (!section) return;
            const rows = [...section.querySelectorAll(".drill-row")];
            if (!rows.length) return;

            const widthChanged = force || rows.some(row => {
                const style = getComputedStyle(row);
                const pad = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
                const available = row.clientWidth - pad;
                const prev = lastRowWidths.get(row);
                return prev === undefined || Math.abs(available - prev) >= 0.25;
            });
            if (!widthChanged) return;

            const measureCueCellWidth = cell => {
                const content = document.createElement("span");
                content.className = "drill-cue-measure-content";
                cell.childNodes.forEach(child => content.append(child.cloneNode(true)));
                return measureIntrinsicWidth(content, cell, "inline-block");
            };

            const cues = section.querySelectorAll(".drill-row .drill-cue-cell");
            let max = 0;
            cues.forEach(cell => {
                const w = measureCueCellWidth(cell);
                if (w > max) max = w;
            });
            const cueWidth = max > 0 ? Math.ceil(max) + 8 : 0;
            if (cueWidth > 0) {
                section.style.setProperty("--drill-cue-width", `${cueWidth}px`);
            }

            const minResultWidth = 120;
            rows.forEach(row => {
                const table = row.querySelector(".recording-table");
                const actions = row.querySelector(".recording-actions");
                if (!table || !actions) return;

                const style = getComputedStyle(row);
                const pad = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
                const available = row.clientWidth - pad;
                if (available <= 0) return;

                lastRowWidths.set(row, available);

                const actionsWidth = Math.ceil(measureIntrinsicWidth(actions, row, "inline-flex"));
                const maxCueAllowed = Math.max(0, Math.floor(available - 34 - 16 - actionsWidth - minResultWidth));
                table.style.setProperty("--drill-cue-max-width", `${maxCueAllowed}px`);

                const needed = 34 + 16 + cueWidth + actionsWidth + minResultWidth;
                const currentLayout = table.dataset.controlsLayout || "";
                const nextLayout = !currentLayout
                    ? (needed <= available + 0.25 ? "inline" : "stacked")
                    : (needed <= available - 25
                        ? "inline"
                        : (needed > available + 0.25 ? "stacked" : currentLayout));
                table.dataset.controlsLayout = nextLayout;
            });
        });
    }

    function alignDrill1Cues(force = true) {
        alignDrillCues(force);
    }

    // -------------------------------------------------------------
    // 7. Render All Drills
    // -------------------------------------------------------------
    function renderAll() {
        const container = document.getElementById("drillsContainer");
        if (!container) return;
        container.replaceChildren();
        views.clear();
        translationControls.clear();

        drillsData.forEach(drill => {
            const isDrill1 = drill.number === 1;
            const section = node("section", "drill-section");
            section.id = drill.id;

            // Info Panel
            const panel = node("div", "info-panel info-panel-task1");
            const desc = node("span", "info-panel-desc instruction-steps");
            const bulb = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            bulb.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            bulb.setAttribute("width", "20");
            bulb.setAttribute("height", "20");
            bulb.setAttribute("viewBox", "0 0 24 24");
            bulb.setAttribute("fill", "none");
            bulb.setAttribute("aria-hidden", "true");
            bulb.setAttribute("class", "p82-lightbulb-icon uebung-instruction-bulb fluent-icon fluent-icon-lightbulb");
            const bulbPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
            bulbPath.setAttribute("d", "M12 2a7.25 7.25 0 0 1 4.48 12.94c-.28.22-.48.54-.55.89l-.45 2.17H8.52l-.45-2.17a1.75 1.75 0 0 0-.55-.89A7.25 7.25 0 0 1 12 2Zm0 1.5a5.75 5.75 0 0 0-3.55 10.27c.59.46 1 1.12 1.15 1.85l.15.73h4.5l.15-.73c.15-.73.56-1.39 1.15-1.85A5.75 5.75 0 0 0 12 3.5ZM8.76 19h6.48l-.24 1.15A2.25 2.25 0 0 1 12.8 22h-1.6a2.25 2.25 0 0 1-2.2-1.85L8.76 19Zm1.83 1.5c.14.3.44.5.81.5h1.2c.37 0 .67-.2.81-.5h-2.82Z");
            bulbPath.setAttribute("fill", "currentColor");
            bulb.append(bulbPath);
            desc.append(bulb, document.createTextNode(drill.instruction));
            panel.append(
                node("span", "info-panel-title", drill.title),
                desc
            );

            // Example Box
            const exBox = node("div", "example-box example-text-layout");
            const exTable = node("table", "drill-example-table");
            const exBody = node("tbody");
            const exRow = node("tr");

            // Ex cue
            const exCueTd = node("td", "prompt-label drill-cue-cell");
            const exCueSpan = node("span", "cue-content");
            exCueSpan.innerHTML = formatCue(drill.example, false);
            if (drill.questionCue) exCueTd.append(createQuestionCueMarker());
            exCueTd.append(exCueSpan);

            // Arrow
            const exArrowTd = node("td", "example-arrow-cell");
            exArrowTd.append(createExampleArrowSvg());
            exArrowTd.style.width = "28px";
            exArrowTd.style.textAlign = "center";

            // Listen button
            const exAudioTd = node("td", "example-audio-cell");
            const exModelSentence = getModel(drill.example, currentVariety);
            const exListenTip = drill.number === 1 ? "Listen to the example." : "";
            const iconSpan = node("span", "ex-audio-icon");
            if (window.FluentIcons) {
                iconSpan.append(window.FluentIcons.create("speaker2", 20));
            }
            const frag = document.createDocumentFragment();
            frag.append(iconSpan);
            const exListenBtn = button(frag, exListenTip, () => {
                if (session || preparing) return;
                if (stoppedExButton === exListenBtn && (performance.now() - stoppedExTime) < 150) {
                    stoppedExButton = null;
                    return;
                }
                if (activeExButton === exListenBtn) {
                    stopAllPlayback();
                    return;
                }
                speakModel(getModel(drill.example, currentVariety), exListenBtn);
            });
            exListenBtn.classList.add("ex-audio-btn");
            exListenBtn.dataset.isExAudio = "true";
            exListenBtn.dataset.audioRole = "listen";
            exListenBtn.setAttribute("aria-label", "Beispiel anhören");
            exAudioTd.append(exListenBtn);

            const translationIconVariant = drill.number === 1 ? "languages" : "translate";
            const exTranslation = createTranslationControl(
                `example-${drill.id}`,
                language => (D00_TRANSLATIONS[`ex_${drill.id}`]?.[currentVariety] || D00_TRANSLATIONS[`ex_${drill.id}`]?.DE)?.[language] || "",
                true,
                translationIconVariant
            );

            // Model text
            const exModelTd = node("td", "example-model-cell");
            const exModelSpan = node("span", "model-text");
            exModelSpan.innerHTML = highlightGrammar(exModelSentence);
            exModelTd.append(exModelSpan, exTranslation);

            exRow.append(exCueTd, exArrowTd, exAudioTd, exModelTd);
            exBody.append(exRow);
            exTable.append(exBody);
            exBox.append(exTable);
            section.append(exBox);
            section.append(panel);

            // Drill Cards
            drill.items.forEach((item, index) => {
                const card = node("div", "drill-row");
                const table = node("table", "recording-table");
                const cols = node("colgroup");
                const colNum = node("col");
                colNum.style.width = "34px";
                cols.append(colNum, node("col"), node("col"));
                table.append(cols);

                const body = node("tbody");
                const tr = node("tr");

                // Number
                const numTd = node("td", "drill-number-cell", `${index + 1}.`);

                // Cue
                const cueTd = node("td", "prompt-label drill-cue-cell");
                const cueSpan = node("span", "cue-content");
                cueSpan.innerHTML = formatCue(item, true);
                if (drill.questionCue) cueTd.append(createQuestionCueMarker());
                cueTd.append(cueSpan);

                // Controls
                const ctrlTd = node("td", "recording-controls-cell");
                const layout = node("div", "recording-controls");
                const actions = node("div", "recording-actions");

                const isFirstItemOfDrill1 = drill.number === 1 && index === 0;

                const listenTip = isFirstItemOfDrill1 ? "Listen to the model answer." : "";
                const listenIcon = wrapAudioIcon(window.FluentIcons.create("speaker2", 20));
                const listenBtn = button(listenIcon, listenTip, () => {
                    if (session || preparing) return;
                    if (relayKey === item.id || playingButton === listenBtn) {
                        stopAllPlayback();
                        return;
                    }
                    speakModel(getModel(item, currentVariety), listenBtn);
                });
                listenBtn.classList.add("drill-listen-btn");
                listenBtn.dataset.audioRole = "listen";
                listenBtn.setAttribute("aria-label", "Modellantwort anhören");
                const translationControl = createTranslationControl(
                    item.id,
                    language => (D00_TRANSLATIONS[item.id]?.[currentVariety] || D00_TRANSLATIONS[item.id]?.DE)?.[language] || "",
                    false,
                    translationIconVariant
                );

                const recTip = isFirstItemOfDrill1 ? "Record your answer." : "";
                const recIcon = wrapAudioIcon(window.FluentIcons.create("mic", 20));
                const recBtn = button(recIcon, recTip, () => {
                    if (session?.key === item.id) {
                        if (session.manual && !session.stopping) {
                            session.stop("", false, "manual");
                        }
                        return;
                    }
                    if (session || preparing) return;
                    if (playingButton || activeExButton || relayKey) return;
                    record(item.id, item);
                });
                if (isFirstItemOfDrill1) {
                    recBtn.dataset.introTip = recTip;
                }
                recBtn.classList.add("drill-record-btn");
                recBtn.dataset.audioRole = "record";
                recBtn.setAttribute("aria-label", "Antwort aufnehmen");

                const autostopHost = node("span", "p82-autostop-tip-host");
                const autostopTip = node("span", "custom-tip-box", "Autostop: ON");
                autostopTip.setAttribute("role", "tooltip");
                autostopHost.append(recBtn, autostopTip);

                actions.append(listenBtn, autostopHost);

                const wrap = node("span", "recording-result");
                const mainRow = node("div", "result-main-row");
                const result = node("span", "result-text");
                mainRow.append(result);
                const subRow = node("div", "result-sub-row");
                subRow.hidden = true;
                const correction = node("div", "correction-box");
                correction.hidden = true;
                wrap.append(mainRow, subRow, correction);
                layout.append(actions, wrap, translationControl);

                ctrlTd.append(layout);
                tr.append(numTd, cueTd, ctrlTd);
                body.append(tr);
                table.append(body);
                card.append(table);
                section.append(card);

                views.set(item.id, {
                    item,
                    rec: recBtn,
                    listen: listenBtn,
                    translationControl,
                    result,
                    mainRow,
                    subRow,
                    autostopHost,
                    autostopTip,
                    correction
                });

                showResult(item.id);
            });

            // Copy Area (positioned after the last card, outside the card)
            setupCopyArea(drill, section);

            container.append(section);
        });

        alignDrill1Cues(true);
        renderEnglishCuePanel();
        sync();
    }

    function createEnglishCueLightbulb() {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        svg.setAttribute("width", "20");
        svg.setAttribute("height", "20");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("class", "p82-lightbulb-icon fluent-icon fluent-icon-lightbulb");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", "M12 2a7.25 7.25 0 0 1 4.48 12.94c-.28.22-.48.54-.55.89l-.45 2.17H8.52l-.45-2.17a1.75 1.75 0 0 0-.55-.89A7.25 7.25 0 0 1 12 2Zm0 1.5a5.75 5.75 0 0 0-3.55 10.27c.59.46 1 1.12 1.15 1.85l.15.73h4.5l.15-.73c.15-.73.56-1.39 1.15-1.85A5.75 5.75 0 0 0 12 3.5ZM8.76 19h6.48l-.24 1.15A2.25 2.25 0 0 1 12.8 22h-1.6a2.25 2.25 0 0 1-2.2-1.85L8.76 19Zm1.83 1.5c.14.3.44.5.81.5h1.2c.37 0 .67-.2.81-.5h-2.82Z");
        path.setAttribute("fill", "currentColor");
        svg.append(path);
        return svg;
    }

    function renderEnglishCuePanel() {
        const container = document.getElementById("drill5Container");
        if (!container) return;
        container.replaceChildren();

        const panel = node("section", "info-panel info-panel-task1 drill-cue-panel");
        const copy = node("div", "drill-cue-copy");
        const description = node("span", "info-panel-desc drill-cue-description");
        description.append(createEnglishCueLightbulb(), document.createTextNode("Use English cues for all drills."));
        copy.append(
            node("span", "info-panel-title drill-cue-title", "Drill X: Practice with English cues"),
            description
        );

        const toggle = node("button", "drill-cue-button", englishCues ? "Display German Cues" : "Display English Cues");
        toggle.type = "button";
        toggle.classList.toggle("is-english", Boolean(englishCues));
        toggle.setAttribute("aria-pressed", String(Boolean(englishCues)));
        toggle.disabled = Boolean(session || preparing);
        toggle.onclick = () => {
            if (session || preparing) return;
            stopAllPlayback();
            englishCues = !englishCues;
            renderAll();
            requestAnimationFrame(() => {
                const target = document.querySelector("#drillsContainer .info-panel:not(.drill-cue-panel)");
                if (!target) return;
                const style = getComputedStyle(target);
                const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
                window.scrollTo({
                    top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - line),
                    behavior: "smooth"
                });
            });
        };
        panel.append(copy, toggle);
        container.append(panel);
    }

    // -------------------------------------------------------------
    // 8. Event Listeners & Global Controls
    // -------------------------------------------------------------
    // German Variety Control
    const varietyButtons = document.querySelectorAll("#germanVarietyControl .segmented-option");
    varietyButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            if (session || preparing) return;
            stopAllPlayback();
            varietyButtons.forEach(b => {
                b.classList.remove("is-selected");
                b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("is-selected");
            btn.setAttribute("aria-pressed", "true");
            currentVariety = btn.dataset.value;

            updateVoiceSelector();
            renderAll();
        });
    });

    // Hint Mode Control
    const hintButtons = document.querySelectorAll("#hintModeControl .segmented-option");
    hintButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            if (session || preparing) return;
            hintButtons.forEach(b => {
                b.classList.remove("is-selected");
                b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("is-selected");
            btn.setAttribute("aria-pressed", "true");
            hintMode = btn.dataset.value;
            renderAll();
        });
    });

    // Autostop Switch
    const autoRecInput = document.getElementById("toggleRecordMode");
    const autoRecLabel = document.getElementById("labelAutoRecord");
    if (autoRecInput) {
        manual = !autoRecInput.checked;
        autoRecInput.addEventListener("change", () => {
            manual = !autoRecInput.checked;
            autoRecLabel?.classList.toggle("active-mode", autoRecInput.checked);
            sync();
        });
    }

    // Autoplay Switch
    const autoPlayInput = document.getElementById("togglePlaybackMode");
    const autoPlayLabel = document.getElementById("labelAutoPlay");
    if (autoPlayInput) {
        autoPlayInput.addEventListener("change", () => {
            autoplay = autoPlayInput.checked;
            autoPlayLabel?.classList.toggle("active-mode", autoPlayInput.checked);
        });
    }

    // Voice Selector
    const voiceSelect = document.getElementById("voiceSelect");
    if (voiceSelect) {
        voiceSelect.addEventListener("change", () => {
            stopAllPlayback();
            preferredVoiceName = voiceSelect.value;
            if (preferredVoiceName) {
                localStorage.setItem(VOICE_STORAGE_KEY, preferredVoiceName);
            } else {
                localStorage.removeItem(VOICE_STORAGE_KEY);
            }
            updateVoiceSelector();
        });
    }

    if (window.speechSynthesis) {
        const handleVoicesChanged = () => {
            updateVoiceSelector();
            diagnoseTtsStartup();
        };
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
        }
        window.speechSynthesis.addEventListener?.("voiceschanged", handleVoicesChanged);
    }

    // -------------------------------------------------------------
    // 9. DrillAudio Registration
    // -------------------------------------------------------------
    DrillAudio.configure({
        busy: () => Boolean(session || preparing),
        sync,
        stop: stopAllPlayback,
        cancel: () => {
            preparing = false;
            session?.abort();
        }
    });

    window.addEventListener("resize", () => {
        alignDrill1Cues(false);
    });

    const cleanupOnLeave = () => {
        stopAllPlayback();
        preparing = false;
        session?.abort();
    };
    window.addEventListener("pagehide", cleanupOnLeave);
    window.addEventListener("beforeunload", cleanupOnLeave);

    // Initial setup and render
    setupGermanTtsNoticeEvents();
    updateVoiceSelector();
    diagnoseTtsStartup();
    renderAll();
    document.fonts?.ready?.then(() => {
        alignDrill1Cues(true);
    });
}

if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", initGermanDrill);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        drillsData,
        evaluateGermanAnswer,
        normalizeGerman,
        getModel,
        getCueArticlePrefix,
        formatTooltipHint,
        getRegionalVocabularyDetail,
        copyRawWithMissingMarkers
    };
}
