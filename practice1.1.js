// ============================================================================
// Practice 1.1: N₁はN₂です
// ============================================================================

const taskData = [
    { x: "わたし", xKanji: "私", y: "がくせい", yKanji: "学生", yRomaji: "gakusei", yMeaning: "student", isNeg: false },
    { x: "わたし", xKanji: "私", y: "せんせい", yKanji: "先生", yRomaji: "sensei", yMeaning: "teacher", isNeg: true },
    { x: "わたし", xKanji: "私", y: "にほんじん", yKanji: "日本人", yRomaji: "nihonjin", yMeaning: "Japanese", isNeg: false },
    { x: "わたし", xKanji: "私", y: "りゅうがくせい", yKanji: "留学生", yRomaji: "ryūgakusei", yMeaning: "international student", isNeg: true },
    { x: "ともだち", xKanji: "友達", y: "がくせい", yKanji: "学生", yRomaji: "gakusei", yMeaning: "student", isNeg: false },
    { x: "ともだち", xKanji: "友達", y: "しゅふ", yKanji: "主婦", yRomaji: "shufu", yMeaning: "home maker", isNeg: true },
    { x: "ともだち", xKanji: "友達", y: "アメリカじん", yKanji: "アメリカ人", yRomaji: "amerikajin", yMeaning: "American", isNeg: false }
];

const customDict = {
    "i": { hira: "わたし", kanji: "私", romaji: "watashi", meaning: "I" },
    "friend": { hira: "ともだち", kanji: "友達", romaji: "tomodachi", meaning: "friend" },
    "family": { hira: "かぞく", kanji: "家族", romaji: "kazoku", meaning: "family" },
    "colleague": { hira: "どうりょう", kanji: "同僚", romaji: "dōryō", meaning: "colleague" },
    "boss": { hira: "じょうし", kanji: "上司", romaji: "jōshi", meaning: "boss" },
    "partner": { hira: "パートナー", kanji: "パートナー", romaji: "pātonā", meaning: "partner" },
    "Bf/Gf": { hira: "こいびと", kanji: "恋人", romaji: "koibito", meaning: "Bf/Gf" },
    "best friend": { hira: "しんゆう", kanji: "親友", romaji: "shinyū", meaning: "best friend" },
    "child": { hira: "こども", kanji: "子供", romaji: "kodomo", meaning: "child" },
    "grandchild": { hira: "まご", kanji: "孫", romaji: "mago", meaning: "grandchild" },
    "sibling": { hira: "きょうだい", kanji: "兄弟", romaji: "kyōdai", meaning: "sibling" },
    "foreigner": { hira: "がいこくじん", kanji: "外国人", romaji: "gaikokujin", meaning: "foreigner" },
    "doctor": { hira: "いしゃ", kanji: "医者", romaji: "isha", meaning: "doctor" },
    "engineer": { hira: "エンジニア", kanji: "エンジニア", romaji: "enjinia", meaning: "engineer" },
    "researcher": { hira: "けんきゅうしゃ", kanji: "研究者", romaji: "kenkyūsha", meaning: "researcher" },
    "designer": { hira: "デザイナー", kanji: "デザイナー", romaji: "dezainā", meaning: "designer" },
    "store staff": { hira: "てんいん", kanji: "店員", romaji: "tenin", meaning: "store staff" },
    "self-employed": { hira: "じえいぎょう", kanji: "自営業", romaji: "jiēgyō", meaning: "self-employed" },
    "civil servant": { hira: "こうむいん", kanji: "公務員", romaji: "kōmuin", meaning: "civil servant" },
    "nurse": { hira: "かんごし", kanji: "看護師", romaji: "kangoshi", meaning: "nurse" },
    "part-time worker": { hira: "アルバイト", kanji: "アルバイト", romaji: "arubaito", meaning: "part-time worker" },
    "international student": { hira: "りゅうがくせい", kanji: "留学生", romaji: "ryūgakusei", meaning: "international student" },
    "home maker": { hira: "しゅふ", kanji: "主婦", romaji: "shufu", meaning: "home maker" }
};

// ============================================================================
// 文字正規化
// ============================================================================

function removeRecognitionPunctuation(text) {
    return String(text || "")
        .normalize("NFKC")
        .replace(
            /[\s.,\/#!$%\^&\*;:{}=\-_`~()（）「」『』【】［］〔〕〈〉《》、。.,．．！？!?：；…・"'“”‘’]/g,
            ""
        );
}

function normalizeHiraganaTranscript(text) {
    if (!text) return "";

    let cleaned = removeRecognitionPunctuation(text);

    const dict = {
        "私": "わたし",
        "学生": "がくせい",
        "先生": "せんせい",
        "日本人": "にほんじん",
        "会社員": "かいしゃいん",
        "友達": "ともだち",
        "友だち": "ともだち",
        "家族": "かぞく",
        "同僚": "どうりょう",
        "上司": "じょうし",
        "パートナー": "ぱーとなー",
        "恋人": "こいびと",
        "親友": "しんゆう",
        "子供": "こども",
        "子ども": "こども",
        "孫": "まご",
        "兄弟": "きょうだい",
        "姉妹": "しまい",
        "外国人": "がいこくじん",
        "医師": "いし",
        "医者": "いしゃ",
        "エンジニア": "えんじにあ",
        "研究者": "けんきゅうしゃ",
        "デザイナー": "でざいなー",
        "店員": "てんいん",
        "自営業": "じえいぎょう",
        "公務員": "こうむいん",
        "看護師": "かんごし",
        "看護婦": "かんごし",
        "アルバイト": "あるばいと",
        "留学生": "りゅうがくせい",
        "留学せい": "りゅうがくせい",
        "留がくせい": "りゅうがくせい",
        "主婦": "しゅふ",
        "アメリカ人": "あめりかじん",
        "アメリカじん": "あめりかじん"
    };

    const keys = Object.keys(dict).sort(
        (a, b) => b.length - a.length
    );

    for (const key of keys) {
        cleaned = cleaned.split(key).join(dict[key]);
    }

    cleaned = cleaned.replace(/[\u30A1-\u30F6]/g, match =>
        String.fromCharCode(match.charCodeAt(0) - 0x60)
    );

    return cleaned;
}

function normalizeKanjiTranscript(text) {
    return removeRecognitionPunctuation(text);
}

function convertToHiragana(text) {
    return normalizeHiraganaTranscript(text);
}

// ============================================================================
// 設定・ページ内保存
// ============================================================================

let scriptMode = "hiragana";
let speechStyle = "formal";
let hintMode = "hover";
let isManualStop = false;
let isAutoPlay = true;
let activeRecognitionSession = null;

const practice1State = {
    customSelects: {},
    audioUrls: {},
    savedResults: {},
    views: {},
    startingRow: null,
    englishCues: false
};

const AUDIO_ONLY_MESSAGE = "🐣Only Hiragana:🎙️Audio only";

let preferredVoice = null;
let currentPlayingAudio = null;
let currentUtteranceRef = null;
let playbackVersion = 0;
let activePlayButtons = [];

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

const practice1NegativeEndings = [
    'じゃないです', 'ではないです', 'じゃありません', 'ではありません', 'じゃない', 'ではない'
];

function practice1Normalize(text, style = speechStyle) {
    const speech = DrillAnswer.stripSpeechFillers(String(text ?? '').trimStart(), 'ja');
    let value = speech.split('?').map(normalizeHiraganaTranscript).join('?').toLowerCase();
    if (!value.replace(/\?/g, '')) return '';
    if (style !== 'informal') value = value.replace(/(?:よね|よ|ね)$/u, '');
    return value;
}

function practice1Candidates(expected, model, {style, negative, topic}) {
    const candidates = [model, expected].filter(Boolean).flatMap(text => {
        const accepted = [text];
        const plain = text.replace(/[。.]$/u, '').replace(/(?:よね|よ|ね)$/u, '');
        const ending = practice1NegativeEndings.find(form => plain.endsWith(form));
        if (negative && ending) {
            const endings = style === 'formal' ? practice1NegativeEndings.slice(0, 4) : practice1NegativeEndings;
            accepted.push(...endings.map(form => plain.slice(0, -ending.length) + form + '。'));
        }
        return accepted;
    });
    if (style !== 'casual' || !topic) return [...new Set(candidates)];
    return [...new Set(candidates.flatMap(text => {
        if (!text.startsWith(topic)) return [text];
        const predicate = text.slice(topic.length).replace(/^は?[、,]?/u, '');
        return [text, topic + 'は、' + predicate, topic + '、' + predicate];
    }))];
}

function classifyPractice1Answer(raw, context) {
    const {style, question, freeInput, negative, acceptedTexts} = context;
    const validFreeSentence = freeInput && matchesFreeSentence(raw, negative, style);
    const candidates = validFreeSentence ? [raw, ...acceptedTexts] : acceptedTexts;
    const result = DrillAnswer.classifyThreeStage(raw, candidates,
        text => practice1Normalize(text, style), undefined, {japanese: {style, question}});
    if (!result) return null;
    const diffCandidates = freeInput && result.judgment === 'mismatch'
        ? practice1FreeDiffCandidates(raw, context)
        : null;
    return {...result, acceptedTexts: candidates, diffCandidates};
}

function modelSentence(x, y, negative) {
    return negative
        ? `${x}は、${y}じゃ、ないです。`
        : `${x}は、${y}です。`;
}

function expectedSentence(x, y, negative) {
    return negative
        ? `${x}は${y}じゃないです`
        : `${x}は${y}です`;
}

function busy() {
    return Boolean(
        activeRecognitionSession || practice1State.startingRow
    );
}

// ============================================================================
// 再生
// ============================================================================

const VOICE_STORAGE_KEY = "october2026.selectedVoiceName";

function voicePriorityRank(v) {
    if (DrillAudio.isChromeJapanese3(v)) return -1;
    const name = (v && v.name) ? v.name : "";
    if (/chrome os/i.test(name)) return 0;
    if (/google/i.test(name)) return 1;
    if (/nanami/i.test(name)) return 2;
    if (/keita/i.test(name)) return 3;
    if (/haruka/i.test(name)) return 4;
    return 5;
}

function setupPreferredVoice() {
    if (!("speechSynthesis" in window)) return;

    const voices = window.speechSynthesis.getVoices();
    const japanese = (voices || [])
        .filter(v => v && v.lang && /^ja(?:$|[-_])/i.test(v.lang))
        .sort((a, b) => voicePriorityRank(a) - voicePriorityRank(b));

    let savedName = null;
    try {
        savedName = localStorage.getItem(VOICE_STORAGE_KEY);
    } catch (e) {}

    let selected = savedName
        ? japanese.find(v => v.name === savedName)
        : null;

    if (!selected) {
        selected = japanese[0] || null;
    }

    preferredVoice = selected;

    const selectEl = document.getElementById("voiceSelect");
    if (selectEl) {
        selectEl.setAttribute("translate", "no");
        selectEl.classList.add("notranslate", "is-enhanced");

        const labelEl = document.querySelector('label[for="voiceSelect"]');
        if (labelEl) {
            labelEl.setAttribute("for", "voiceDropdownBtn");
        }

        let dropdownEl = document.getElementById("voiceDropdown");
        if (!dropdownEl) {
            dropdownEl = document.createElement("div");
            dropdownEl.id = "voiceDropdown";
            dropdownEl.className = "voice-dropdown notranslate";
            dropdownEl.setAttribute("translate", "no");

            const btn = document.createElement("button");
            btn.type = "button";
            btn.id = "voiceDropdownBtn";
            btn.className = "voice-dropdown-btn notranslate";
            btn.setAttribute("translate", "no");
            btn.setAttribute("aria-haspopup", "listbox");
            btn.setAttribute("aria-expanded", "false");

            const btnLabel = document.createElement("span");
            btnLabel.className = "voice-dropdown-btn-label";

            const btnArrow = document.createElement("span");
            btnArrow.className = "voice-dropdown-btn-arrow";
            btnArrow.setAttribute("aria-hidden", "true");
            btnArrow.textContent = "▾";

            btn.append(btnLabel, btnArrow);

            const menu = document.createElement("ul");
            menu.id = "voiceDropdownMenu";
            menu.className = "voice-dropdown-menu notranslate";
            menu.setAttribute("translate", "no");
            menu.setAttribute("role", "listbox");
            menu.hidden = true;

            dropdownEl.append(btn, menu);
            selectEl.insertAdjacentElement("afterend", dropdownEl);

            btn.addEventListener("click", event => {
                event.stopPropagation();
                if (btn.disabled) return;
                const willOpen = menu.hidden;
                menu.hidden = !willOpen;
                btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
            });

            document.addEventListener("click", event => {
                if (!dropdownEl.contains(event.target)) {
                    menu.hidden = true;
                    btn.setAttribute("aria-expanded", "false");
                }
            });

            document.addEventListener("keydown", event => {
                if (event.key === "Escape" && !menu.hidden) {
                    menu.hidden = true;
                    btn.setAttribute("aria-expanded", "false");
                }
            });
        }

        const btn = document.getElementById("voiceDropdownBtn");
        const btnLabel = dropdownEl.querySelector(".voice-dropdown-btn-label");
        const menu = document.getElementById("voiceDropdownMenu");

        if (!selectEl.dataset.bound) {
            selectEl.dataset.bound = "true";
            selectEl.addEventListener("change", () => {
                try {
                    localStorage.setItem(
                        VOICE_STORAGE_KEY,
                        selectEl.value
                    );
                } catch (e) {}
                setupPreferredVoice();
            });
        }

        const signature = japanese.map(v => v.name).join("||");
        if (selectEl.dataset.voicesSignature !== signature) {
            selectEl.dataset.voicesSignature = signature;
            selectEl.replaceChildren();
            if (menu) menu.replaceChildren();

            if (!japanese.length) {
                const opt = document.createElement("option");
                opt.value = "";
                opt.textContent = "No Japanese voice available";
                selectEl.append(opt);
                selectEl.disabled = true;
                if (btn) btn.disabled = true;
                if (btnLabel) btnLabel.textContent = "No Japanese voice available";
                if (menu) menu.hidden = true;
            } else {
                selectEl.disabled = false;
                if (btn) btn.disabled = false;
                japanese.forEach(v => {
                    const opt = document.createElement("option");
                    opt.value = v.name;
                    opt.textContent = v.name;
                    opt.setAttribute("translate", "no");
                    opt.className = "notranslate";
                    selectEl.append(opt);

                    if (menu) {
                        const item = document.createElement("li");
                        item.className = "voice-dropdown-item notranslate";
                        item.setAttribute("translate", "no");
                        item.setAttribute("role", "option");
                        item.dataset.voiceName = v.name;
                        item.textContent = v.name;
                        item.addEventListener("click", event => {
                            event.stopPropagation();
                            try {
                                localStorage.setItem(VOICE_STORAGE_KEY, v.name);
                            } catch (e) {}
                            menu.hidden = true;
                            if (btn) btn.setAttribute("aria-expanded", "false");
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
                const isSelected = Boolean(
                    selected && item.dataset.voiceName === selected.name
                );
                item.classList.toggle("is-selected", isSelected);
                item.setAttribute("aria-selected", isSelected ? "true" : "false");
            });
        }
    }
}

function stopAllPlayback() {
    DrillAudio.invalidatePlayback();
    playbackVersion++;

    if (currentUtteranceRef) {
        currentUtteranceRef.onend = null;
        currentUtteranceRef.onerror = null;
    }

    currentUtteranceRef = null;

    if ("speechSynthesis" in window) {
        try {
            window.speechSynthesis.pause();
            window.speechSynthesis.cancel();
        } catch (_) {}
    }

    if (currentPlayingAudio) {
        currentPlayingAudio.onended = null;
        currentPlayingAudio.onerror = null;
        try {
            currentPlayingAudio.pause();
            currentPlayingAudio.currentTime = 0;
            currentPlayingAudio.src = "";
        } catch (_) {}
        currentPlayingAudio = null;
    }

    activePlayButtons.forEach(({ button, html, disabled, label }) => {
        button.replaceChildren(...html);
        button.classList.remove('is-playing');
        button.style.removeProperty('--p11-play-width');
        button.style.removeProperty('--p11-play-height');
        if (label === null) button.removeAttribute('aria-label');
        else button.setAttribute('aria-label', label);
        button.disabled = disabled;
    });

    activePlayButtons = [];
    syncRecordingButtons();
}

function markPlaying(button, relay = false) {
    if (!button) return;
    const {width, height} = button.getBoundingClientRect();
    activePlayButtons.push({
        button, html: [...button.childNodes], disabled: button.disabled,
        label: button.getAttribute('aria-label')
    });
    button.style.setProperty('--p11-play-width', width + 'px');
    button.style.setProperty('--p11-play-height', height + 'px');
    button.classList.add('is-playing');
    button.setAttribute('aria-label', 'Stop playback');
    button.replaceChildren(FluentIcons.create('stop', 24, '', 'regular'));
    if (relay) button.append(makeElement('span', 'custom-tip-box', 'Auto-Compare: ON'));
}

function isPlaying(button) {
    return activePlayButtons.some(entry => entry.button === button);
}

function speakText(text, rate = 0.75, done = () => {}) {
    if (!("speechSynthesis" in window)) {
        done();
        return;
    }

    setupPreferredVoice();

    const version = playbackVersion;
    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "ja-JP";
    utterance.rate = rate;

    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }

    currentUtteranceRef = utterance;

    const finish = () => {
        if (version !== playbackVersion) return;

        utterance.onend = null;
        utterance.onerror = null;
        currentUtteranceRef = null;
        done();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    try {
        DrillAudio.speak(utterance);
    } catch (error) {
        finish();
    }
}

function playAudio(url) {
    if (!url || busy()) {
        stopAllPlayback();
        return;
    }

    const version = playbackVersion;
    const audio = new Audio(url);

    currentPlayingAudio = audio;
    audio.playbackRate = 1;

    const finish = () => {
        if (version === playbackVersion) {
            stopAllPlayback();
        }
    };

    audio.onended = finish;
    audio.onerror = finish;
    DrillAudio.play(audio, finish);
}

function playModel(text, button) {
    if (busy()) return;
    if (isPlaying(button)) { stopAllPlayback(); return; }

    button.dataset.keepPlayback = "true";
    button.dataset.audioRole = "listen";
    stopAllPlayback();
    markPlaying(button);
    syncRecordingButtons();
    speakText(text, 0.75, stopAllPlayback);
}

function appendPersistedPlayButton(resultSpan, rowKey) {
    resultSpan.querySelector(".recorded-play-button")?.remove();

    if (!practice1State.audioUrls[rowKey]) return;

    const button = document.createElement("button");

    button.type = "button";
    button.className = "example-button recorded-play-button";
    button.append(FluentIcons.create("playCircle", 24, "", "regular"));
    button.dataset.audioRole = "play";
    button.dataset.keepPlayback = "true";
    button.setAttribute("aria-label", "Play your recording");
    button.style.marginLeft = "8px";

    button.onclick = () => {
        if (busy()) return;
        if (isPlaying(button)) { stopAllPlayback(); return; }

        stopAllPlayback();
        markPlaying(button);
        syncRecordingButtons();
        playAudio(practice1State.audioUrls[rowKey]);
    };

    resultSpan.appendChild(button);
}

// ============================================================================
// 設定パネル
// ============================================================================

function updateToggleLabelStyle(label, active) {
    if (!label) return;

    label.classList.toggle("active-mode", active);
    label.classList.toggle("inactive-mode", !active);
}

function initSettingsPanel() {
    function bindSegments(id, getValue, setValue) {
        const control = document.getElementById(id);
        if (!control) return;

        const buttons = [
            ...control.querySelectorAll(".segmented-option")
        ];

        const sync = () => {
            buttons.forEach(button => {
                const selected =
                    button.dataset.value === getValue();

                button.classList.toggle("is-selected", selected);
                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );
            });
        };

        buttons.forEach(button => {
            button.addEventListener("click", () => {
                setValue(button.dataset.value);
                sync();
                renderAll();
            });
        });

        sync();
    }

    bindSegments(
        "scriptModeControl",
        () => scriptMode,
        value => {
            scriptMode = value;
        }
    );

    bindSegments(
        "hintModeControl",
        () => hintMode,
        value => {
            hintMode = value;
        }
    );

    const record =
        document.getElementById("toggleRecordMode");

    const playback =
        document.getElementById("togglePlaybackMode");

    if (record) {
        const sync = () => {
            record.checked = !isManualStop;

            updateToggleLabelStyle(
                document.getElementById("labelAutoRecord"),
                !isManualStop
            );
        };

        record.addEventListener("change", () => {
            isManualStop = !record.checked;
            sync();
        });

        sync();
    }

    if (playback) {
        const sync = () => {
            playback.checked = isAutoPlay;

            updateToggleLabelStyle(
                document.getElementById("labelAutoPlay"),
                isAutoPlay
            );
        };

        playback.addEventListener("change", () => {
            isAutoPlay = playback.checked;
            sync();
        });

        sync();
    }
}

function formatWord(word, kanji, romaji, meaning) {
    STTDisplay.register(kanji, word, meaning);
    const text = escapeHtml(
        scriptMode === "kanji" && kanji ? kanji : word
    );

    const hint = escapeHtml(`${romaji}, ${meaning}`);

    if (hintMode === "off") {
        return `<span class="target-word">${text}</span>`;
    }

    if (hintMode === "paren") {
        return `<span class="display-cue-unit"><span class="target-word">${text}</span><span class="vocab-inline"> (${hint})</span></span>`;
    }

    return `
        <span class="tooltip-wrap">
            <span class="target-word">${text}</span>
            <span class="tooltip-tip">${hint}</span>
        </span>
    `;
}

function renderAll() {
    stopAllPlayback();

    practice1State.views = {};

    renderExampleSection();
    renderTask1();
    renderTask2();
    renderTask3();
    renderEnglishCuePanel();
}

// ============================================================================
// Example
// ============================================================================

function renderExampleSection() {
    const container =
        document.getElementById("exampleSectionContainer");

    if (!container) return;

    const x = formatWord("わたし", "私", "watashi", "I");

    const student = formatWord(
        "がくせい", "学生", "gakusei", "student"
    );

    const teacher = formatWord(
        "せんせい", "先生", "sensei", "teacher"
    );

    const subject =
        scriptMode === "kanji" ? "私" : "わたし";

    const noun1 =
        scriptMode === "kanji" ? "学生" : "がくせい";

    const noun2 =
        scriptMode === "kanji" ? "先生" : "せんせい";

    container.innerHTML = `
        <div class="example-box">
            <div
                class="flex-row-center"
                style="margin-top:3px;"
            >
                <span class="example-label-title p11-concept-badge">
                    🟢 Affirmative
                </span>
                ${x}${hintMode === "paren" ? "" : " / "}${student}
                <span>👉</span>
                <button
                    type="button"
                    id="ex1Listen"
                    class="example-button"
                >🔊きく</button>
                <span>${subject}${SemanticDisplay.highlightHTML('は、')}${noun1}${SemanticDisplay.highlightHTML('です。')}</span>
            </div>

            <div
                class="flex-row-center"
                style="margin-top:12px;padding-top:12px;"
            >
                <span class="example-label-title p11-concept-badge">
                    🔴 Negative
                </span>
                ${x}${hintMode === "paren" ? "" : " / "}${teacher}
                <span>👉</span>
                <button
                    type="button"
                    id="ex2Listen"
                    class="example-button"
                >🔊きく</button>
                <span>${subject}${SemanticDisplay.highlightHTML('は、')}${noun2}${SemanticDisplay.exampleNegativeHTML(SemanticDisplay.highlightHTML('じゃないです。'))}</span>
            </div>
        </div>
    `;

    const positive = document.getElementById("ex1Listen");
    const negative = document.getElementById("ex2Listen");

    positive.onclick = () => {
        playModel(
            modelSentence("私", "学生", false),
            positive
        );
    };

    negative.onclick = () => {
        playModel(
            modelSentence("私", "先生", true),
            negative
        );
    };
}

// ============================================================================
// 行の共通部品・結果復元
// ============================================================================

function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    if (tag === "button") {
        element.type = "button";
    }

    return element;
}

function makeRow(
    container,
    rowKey,
    number,
    negative,
    freeInput,
    getWords
) {
    const row = makeElement("div", "drill-row");
    const top = makeElement("div", "top-row");

    const listen = makeElement(
        "button", "example-button", "🔊きく"
    );

    const index = makeElement(
        "span", "", `${number}.`
    );

    const prompts = makeElement(
        "span", "prompt-label prompt-content"
    );

    prompts.style.display = "contents";

    const type = makeElement(
        "span",
        "custom-tip-wrap",
        negative ? "🔴" : "🟢"
    );

    type.title = negative ? "Negative" : "Affirmative";

    const record = makeElement(
        "button", "example-button", "⏺️とる"
    );

    const stop = makeElement(
        "button", "example-button", "⏹️"
    );

    stop.disabled = true;

    const result = makeElement(
        "span", "result-text"
    );

    const correction = makeElement(
        "div", "correction-box"
    );

    const correctionListen = makeElement(
        "button", "example-button", "🔊きく"
    );

    correctionListen.style.marginRight = "8px";

    const correctionText = makeElement("span");

    correction.append(
        correctionListen,
        correctionText
    );

    top.append(
        listen,
        index,
        prompts,
        type,
        record,
        stop,
        result
    );

    row.append(top, correction);
    container.appendChild(row);

    const view = {
        rowKey,
        row,
        prompts,
        listen,
        record,
        stop,
        result,
        correction,
        correctionListen,
        correctionText,
        freeInput,
        negative,
        getWords,

        ready: () => {
            const words = getWords();

            return Boolean(
                words.x.trim() && words.y.trim()
            );
        }
    };

    practice1State.views[rowKey] = view;

    listen.onclick = () => {
        const words = getWords();

        if (view.ready()) {
            playModel(
                modelSentence(
                    words.kanjiX || words.x,
                    words.kanjiY || words.y,
                    negative,
                    /^task[23]_/.test(rowKey)
                ),
                listen
            );
        }
    };

    record.onclick = () => startRecording(view);

    stop.onclick = () => {
        if (activeRecognitionSession?.rowKey === rowKey) {
            activeRecognitionSession.stop();
        }
    };

    return view;
}

function syncRecordingButtons() {
    const blocked = busy();
    const session = activeRecognitionSession;

    const playing = new Set(
        activePlayButtons.map(item => item.button)
    );

    Object.values(practice1State.views).forEach(view => {
        const running =
            session?.rowKey === view.rowKey;

        const starting =
            practice1State.startingRow === view.rowKey;

        const canStop = Boolean(
            running
            && session.manual
            && !session.stopRequested
        );

        // 録音中・マイク許可待ちは、全行の再生と録音を無効化する。
        view.listen.disabled =
            blocked
            || !view.ready()
            || (playing.size > 0 && !playing.has(view.listen));

        view.record.disabled =
            blocked || !view.ready();

        const prerequisite = !view.ready()
            ? view.rowKey.startsWith('task2_') ? 'Select N₁ and N₂ first.'
                : view.rowKey.startsWith('task3_') ? 'Enter N₁ and N₂ first.' : ''
            : '';
        [view.listen, view.record].forEach(button => {
            if (prerequisite) {
                if (button.dataset.selectionHelp !== prerequisite) button.dataset.selectionHelp = prerequisite;
            } else if (button.hasAttribute('data-selection-help')) {
                delete button.dataset.selectionHelp;
            }
        });

        // Manualでは録音中の行の停止ボタンだけを有効にする。
        view.stop.disabled = !canStop;

        view.stop.classList.toggle(
            "stop-btn-active",
            canStop
        );

        view.correctionListen.disabled =
            blocked
            || (playing.size > 0 && !playing.has(view.correctionListen));

        view.result
            .querySelectorAll(".recorded-play-button")
            .forEach(button => {
                button.disabled =
                    blocked || (playing.size > 0 && !playing.has(button));
            });

        // 録音対象のX・Yは、終了するまで変更できないようにする。
        view.row.querySelectorAll("input, select")
            .forEach(input => {
                input.disabled = running || starting;
            });
    });

    // Exampleのモデル再生も無効化する。
    ["ex1Listen", "ex2Listen"].forEach(id => {
        const button = document.getElementById(id);

        if (button) {
            button.disabled =
                blocked || (playing.size > 0 && !playing.has(button));
        }
    });

    // 無効なボタンには通常のカーソルを使用する。
    document.querySelectorAll(".example-button")
        .forEach(button => {
            button.style.setProperty(
                "cursor",
                button.disabled
                    ? "default"
                    : "pointer",
                "important"
            );
        });

    if (typeof updateCopyButtons11 === "function") {
        updateCopyButtons11();
    }
}

function refreshRow(view) {
    const session = activeRecognitionSession;

    const running =
        session?.rowKey === view.rowKey;

    const starting =
        practice1State.startingRow === view.rowKey;

    if (running || starting) {
        view.result.textContent = starting
            ? "Preparing microphone..."
            : session.audioOnly
                ? `Recording...(${AUDIO_ONLY_MESSAGE})`
                : "Recording...";

        view.result.style.color = "var(--accent-color)";
        view.correction.style.display = "none";

        syncRecordingButtons();
        return;
    }

    displayResult(view);
}

function practice1DiffReading(text) {
    return String(text).normalize('NFKC').split('?').map(normalizeHiraganaTranscript).join('?').toLowerCase();
}

function practice1DiffTokens(text, style, question) {
    const normalized = String(text ?? "").normalize("NFKC");
    const chars = Array.from(normalized);
    // Keep transcript coordinates while omitting leading fillers from the diff.
    const speech = DrillAnswer.stripSpeechFillers(normalized.trimStart(), "ja");
    const speechOffset = Array.from(normalized.trimEnd()).length - Array.from(speech).length;
    const words = [...taskData.flatMap(item=>[item.xKanji,item.yKanji]), ...Object.values(customDict).map(item=>item.kanji)]
        .filter(Boolean).sort((a,b)=>b.length-a.length);
    const tokens = [];
    for (let start=speechOffset; start<chars.length;) {
        const tail = chars.slice(start).join('');
        const speakerName = !/[A-Za-z]/u.test(chars[start-1] ?? '') && tail.match(/^[XYZ]さん/iu)?.[0];
        const unit = speakerName || words.find(word=>tail.startsWith(word)) || chars[start];
        const end = start + Array.from(unit).length;
        for (const value of practice1DiffReading(unit)) tokens.push({value,start,end});
        start = end;
    }
    if (tokens.at(-1)?.value === 'わ') tokens.at(-1).value = 'は';
    if (style !== 'informal' && !question && !/[?？]\s*$/u.test(text)) {
        const particle = tokens.map(token=>token.value).join('').match(/(?:よね|よ|ね)$/u);
        if (particle) tokens.splice(particle.index);
    }
    return {chars,tokens};
}

function practice1SavedStatus(saved) {
    if (!saved || saved.audioOnly || saved.unrecognized) return null;
    return saved.status ?? saved.judgment ?? FeedbackStatus.resolve(saved);
}

function practice1SavedDiff(text, saved) {
    const style = saved.style ?? saved.speechStyle;
    const refs = saved.diffCandidates ?? (saved.acceptedTexts?.length ? saved.acceptedTexts : [saved.modelText,saved.expectedText].filter(Boolean));
    const {chars,tokens} = practice1DiffTokens(text, style, saved.question);
    const best = DrillAnswer.computeMismatchDiff(tokens, refs.map(ref=>practice1DiffTokens(ref,style,saved.question).tokens));
    if (!best) return null;
    const redIndexes = new Set();
    for (const index of best.redTokenIndexes) {
        const {start,end} = tokens[index];
        for (let i=start; i<end; i++) redIndexes.add(i);
    }
    const gaps = new Set([...best.missingTokenIndexes].map(index=>tokens[index]?.start ?? tokens.at(-1)?.end ?? 0));
    return {chars,redIndexes,gaps};
}

function appendPractice1Incomplete(container, text) {
    const badge = document.createElement('span');
    badge.className = 'p82-incomplete-mark p11-incomplete-mark';
    badge.setAttribute('role','img');
    badge.setAttribute('aria-label','Incomplete');
    const icon = document.querySelector('.p82-trio-incomplete').cloneNode(true);
    icon.classList.remove('p82-trio-icon','p82-trio-incomplete');
    icon.setAttribute('width','25');
    icon.setAttribute('height','25');
    icon.setAttribute('aria-hidden','true');
    badge.append(icon);
    container.append(badge,document.createTextNode(text));
}

function displayResult(view, message = "") {
    view.result.classList.remove("not-recorded-yet");
    const saved =
        practice1State.savedResults[view.rowKey];

    view.correction.style.display = "none";
    view.result.style.color = "var(--text-secondary)";

    if (saved?.audioOnly) {
        view.result.textContent = AUDIO_ONLY_MESSAGE;

    } else if (saved?.rawTranscript !== undefined) {
        const displayed = STTDisplay.format(saved.rawTranscript, {mode:scriptMode, anchor:view.result, context:[saved.expectedText,saved.modelText].filter(Boolean).join(' ')});

        view.result.textContent = "";
        view.result.style.color = "var(--text-primary)";

        const status = practice1SavedStatus(saved);
        if (status === "accepted") {
            FeedbackStatus.appendAccepted(view.result, displayed);

        } else if (status === "incomplete") {
            appendPractice1Incomplete(view.result, displayed);
        } else if (status === "mismatch") {
            let diff = practice1SavedDiff(displayed, saved);
            diff = STTDisplay.projectDiff(diff, displayed);
            const red = text => {
                const span = document.createElement("span");

                span.textContent = text;
                span.style.color = "var(--error-text)";

                view.result.appendChild(span);
            };

            if (!diff) {
                view.result.appendChild(
                    document.createTextNode(displayed)
                );
            } else {
                for (
                    let index = 0;
                    index <= diff.chars.length;
                    index++
                ) {
                    if (diff.gaps.has(index)) {
                        red("＿");
                    }

                    if (index === diff.chars.length) {
                        break;
                    }

                    if (diff.redIndexes.has(index)) {
                        red(diff.chars[index]);
                    } else {
                        view.result.appendChild(
                            document.createTextNode(
                                diff.chars[index]
                            )
                        );
                    }
                }
            }

            view.correction.style.display = "block";

            FeedbackStatus.setMismatch(view.correctionText);

            view.correctionListen.style.display =
                "inline-block";

            view.correctionListen.onclick = () => {
                playModel(
                    saved.modelText,
                    view.correctionListen
                );
            };
        } else {
            view.result.append(document.createTextNode(displayed));
        }

    } else if (saved?.unrecognized) {
        view.result.textContent = "(Recorded)";

    } else {
        if (view.freeInput && scriptMode === "hiragana") {
            view.result.textContent = AUDIO_ONLY_MESSAGE;
        } else {
            view.result.textContent = "… Not yet";
            view.result.classList.add("not-recorded-yet");
        }
    }

    if (message) {
        const notice = document.createElement("span");

        notice.textContent = message + " ";
        notice.style.color = "var(--text-secondary)";

        view.result.prepend(notice);
    }

    appendPersistedPlayButton(
        view.result,
        view.rowKey
    );

    syncRecordingButtons();
}

// ============================================================================
// Drill 3専用：入力したX・Yとの内容一致は求めず、指定の文型を判定する。
// 句読点・空白は判定から除外し、文末のよ／ね／よねを許容する。
// ============================================================================

function splitFreeSubject(body, style) {
    const candidates = [...new Set([
        ...taskData.flatMap(item => [
            item.x, item.xKanji
        ]),
        ...Object.values(customDict).flatMap(item => [
            item.hira, item.kanji
        ])
    ].filter(Boolean).map(text => practice1Normalize(text, style)))]
        .sort((a, b) => b.length - a.length);

    const known = candidates.find(x =>
        body.startsWith(x) && body.length > x.length
    );

    if (known) return known;

    if (
        typeof Intl !== 'undefined' &&
        Intl.Segmenter
    ) {
        const parts = [
            ...new Intl.Segmenter('ja', {
                granularity: 'word'
            }).segment(body)
        ].filter(part => part.isWordLike);

        if (parts.length >= 2) {
            return parts[0].segment;
        }
    }

    return '';
}

function practice1FreeDiffCandidates(raw, {style, negative}) {
    const normalized = practice1Normalize(raw, style).replace(/[?]+$/u, '');
    const suffix = normalized.match(/(?:じゃないです|ではないです|じゃありません|ではありません|じゃない|ではない|でした|だった|です|だ)$/u);
    let body = suffix ? normalized.slice(0, -suffix[0].length) : normalized;
    if (!/^.+は.+$/u.test(body)) {
        const subject = splitFreeSubject(body, style);
        if (!subject || body.length <= subject.length) return null;
        if (style !== 'casual') body = subject + 'は' + body.slice(subject.length);
    }
    const endings = negative
        ? (style === 'formal' ? practice1NegativeEndings.slice(0, 4) : practice1NegativeEndings)
        : [style === 'formal' ? 'です' : 'だ'];
    return endings.map(ending => body + ending);
}

function matchesFreeSentence(transcript, negative, style) {
    const text = practice1Normalize(transcript, style);
    if (text.includes('?')) return false;
    const endings = style === 'formal' ? practice1NegativeEndings.slice(0, 4) : practice1NegativeEndings;
    const ending = negative
        ? endings.find(form => text.endsWith(form))
        : style === 'formal' ? 'です' : 'だ';
    if (!ending || !text.endsWith(ending)
        || (!negative && practice1NegativeEndings.some(form => text.endsWith(form)))) return false;
    const body = text.slice(0, -ending.length);
    if (!negative && /(?:じゃない|ではない)$/u.test(body)) return false;
    return /^.+は.+$/u.test(body) || (style === 'casual' && Boolean(splitFreeSubject(body, style)));
}

function section(
    containerId,
    title,
    instruction,
    className,
    margin
) {
    const container =
        document.getElementById(containerId);

    if (!container) return null;

    container.innerHTML = `
        <div
            class="info-panel ${className}"
            style="margin-top:var(${margin});"
        >
            <span class="info-panel-title">${title}</span>
            <span class="info-panel-desc instruction-steps">${instruction}</span>
        </div>
    `;

    const list = makeElement("div");
    container.appendChild(list);

    return list;
}

// ============================================================================
// Drill 1: Basic Sentences
// ============================================================================

function renderTask1() {
    const list = section(
        "task1Container",
        "Drill 1: Basic Sentences",
        "💡Make 🟢 affirmative and 🔴 negative sentences.",
        "info-panel-task1",
        "--example-drill-gap"
    );

    if (!list) return;

    taskData.forEach((item, index) => {
        const view = makeRow(
            list,
            `task1_${index}`,
            index + 1,
            item.isNeg,
            false,
            () => ({
                x: item.x,
                y: item.y,
                kanjiX: item.xKanji,
                kanjiY: item.yKanji
            })
        );

        if (practice1State.englishCues) {
            const xEng = item.x === "わたし" ? "I" : "friend";
            const yEng = item.yMeaning;
            view.prompts.textContent = `${xEng} / ${yEng}`;
        } else {
            const formattedX = formatWord(
                item.x,
                item.xKanji,
                item.x === "わたし" ? "watashi" : "tomodachi",
                item.x === "わたし" ? "I" : "friend"
            );

            const formattedY = formatWord(
                item.y,
                item.yKanji,
                item.yRomaji,
                item.yMeaning
            );

            view.prompts.innerHTML =
                formattedX + (hintMode === "paren" ? "" : " / ") + formattedY;
        }

        refreshRow(view);
    });
}

// ============================================================================
// Drill 2: Selectable Practice
// ============================================================================

const optionsX = [
    "friend",
    "family",
    "colleague",
    "boss",
    "partner",
    "Bf/Gf",
    "best friend",
    "child",
    "grandchild",
    "sibling"
];

const optionsY = [
    "foreigner",
    "doctor",
    "engineer",
    "researcher",
    "designer",
    "store staff",
    "self-employed",
    "civil servant",
    "nurse",
    "part-time worker"
];

function makeSelect(keys, label, value) {
    const select = makeElement(
        "select", "custom-select"
    );

    select.setAttribute("aria-label", label);

    const placeholder = makeElement(
        "option",
        "",
        `-- Choose ${label} --`
    );

    placeholder.value = "";
    placeholder.disabled = true;

    select.appendChild(placeholder);

    keys.forEach(key => {
        const entry = customDict[key];

        const option = makeElement(
            "option",
            "",
            key.charAt(0).toUpperCase() + key.slice(1)
        );

        option.value = entry.hira;
        select.appendChild(option);
    });

    select.value = value || "";

    return select;
}

function renderTask2() {
    const list = section(
        "task2Container",
        "Drill 2: Selectable Practice",
        "💡Choose N₁ and N₂, then make a sentence.",
        "info-panel-task2",
        "--practice-section-gap"
    );

    if (!list) return;

    for (let i = 1; i <= 3; i++) {
        const key = `task2_${i}`;

        const old =
            practice1State.customSelects[key] || {};

        const selectX = makeSelect(
            optionsX, "N₁", old.x
        );

        const selectY = makeSelect(
            optionsY, "N₂", old.y
        );

        const getEntry = (keys, value) => {
            return keys
                .map(k => customDict[k])
                .find(entry => entry.hira === value);
        };

        const getWords = () => ({
            x: selectX.value,
            y: selectY.value,

            kanjiX:
                getEntry(optionsX, selectX.value)?.kanji
                || "",

            kanjiY:
                getEntry(optionsY, selectY.value)?.kanji
                || ""
        });

        const view = makeRow(
            list,
            key,
            taskData.length + i,
            i === 2,
            false,
            getWords
        );

        const previewX = makeElement(
            "span", "translation-preview"
        );

        const previewY = makeElement(
            "span", "translation-preview"
        );

        view.prompts.append(
            selectX,
            previewX,
            makeElement("span", "", "は"),
            selectY,
            previewY
        );

        const update = () => {
            practice1State.customSelects[key] = {
                x: selectX.value,
                y: selectY.value
            };

            const previews = [
                [
                    previewX,
                    getEntry(optionsX, selectX.value)
                ],
                [
                    previewY,
                    getEntry(optionsY, selectY.value)
                ]
            ];

            previews.forEach(([preview, entry]) => {
                preview.innerHTML = entry
                    ? formatWord(
                        entry.hira,
                        entry.kanji,
                        entry.romaji,
                        entry.meaning
                    )
                    : "";
            });

            refreshRow(view);
        };

        selectX.addEventListener("change", update);
        selectY.addEventListener("change", update);

        update();
    }
}

// ============================================================================
// Drill 3: Free Practice
// ============================================================================

function renderTask3() {
    const list = section(
        "task3Container",
        "Drill 3: Free Practice",
        "💡Enter N₁ and N₂.\nMake a 🟢 affirmative or 🔴 negative sentence.",
        "info-panel-task3",
        "--practice-section-gap"
    );

    if (!list) return;

    for (let i = 1; i <= 3; i++) {
        const key = `task3_${i}`;

        const old =
            practice1State.customSelects[key] || {};

        const inputX = makeElement(
            "input", "custom-input"
        );

        const inputY = makeElement(
            "input", "custom-input"
        );

        [inputX, inputY].forEach((input, index) => {
            input.type = "text";
            input.placeholder = index === 0 ? "N₁" : "N₂";

            input.setAttribute(
                "aria-label",
                input.placeholder
            );

            input.style.width = "120px";
        });

        inputX.value = old.x || "";
        inputY.value = old.y || "";

        const view = makeRow(
            list,
            key,
            taskData.length + 3 + i,
            i === 2,
            true,
            () => ({
                x: inputX.value.trim(),
                y: inputY.value.trim()
            })
        );

        view.prompts.append(
            inputX,
            makeElement("span", "", "は"),
            inputY
        );

        const update = () => {
            practice1State.customSelects[key] = {
                x: inputX.value,
                y: inputY.value
            };

            refreshRow(view);
        };

        inputX.addEventListener("input", update);
        inputY.addEventListener("input", update);

        update();
    }
}

// ============================================================================
// Drill 4: English Cues Panel
// ============================================================================

function renderEnglishCuePanel() {
    const container = document.getElementById("task4Container");
    if (!container) return;
    container.innerHTML = "";
    container.hidden = false;

    const panel = makeElement("section", "info-panel info-panel-task1 drill-cue-panel");
    const copy = makeElement("div", "drill-cue-copy");
    copy.append(
        makeElement("span", "info-panel-title drill-cue-title", "Drill 4: Practice with English cues"),
        makeElement("span", "info-panel-desc drill-cue-description", "💡Use English cues for Drill 1.")
    );

    const toggle = makeElement(
        "button",
        "drill-cue-button",
        practice1State.englishCues ? "Display Japanese Cues" : "Display English Cues"
    );
    toggle.type = "button";
    toggle.disabled = busy();
    toggle.classList.toggle("is-english", Boolean(practice1State.englishCues));
    toggle.setAttribute("aria-pressed", String(Boolean(practice1State.englishCues)));

    toggle.onclick = () => {
        if (busy()) return;
        practice1State.englishCues = !practice1State.englishCues;
        renderAll();
        requestAnimationFrame(() => {
            const target = document.querySelector("#task1Container .info-panel:not(.drill-cue-panel)") || document.querySelector("#drill1Container .info-panel:not(.drill-cue-panel)");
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

// ============================================================================
// 録音・音声認識
//
// Drill 1・2：両方の表示モードでテキスト抽出・判定
// Drill 3：Hiragana OnlyではAudio only
// 発話開始前の無音：5秒
// 録音全体：20秒（Autostop・Manual共通）
// ============================================================================

async function startRecording(initialView) {
    if (busy() || !initialView.ready()) return;

    const rowKey = initialView.rowKey;

    const currentView = () =>
        practice1State.views[rowKey] || initialView;

    const audioOnly =
        initialView.freeInput && scriptMode === "hiragana";

    const Recognition =
        window.SpeechRecognition
        || window.webkitSpeechRecognition;

    if (
        !navigator.mediaDevices?.getUserMedia
        || !("MediaRecorder" in window)
    ) {
        displayResult(
            currentView(),
            "Recording is not supported."
        );
        return;
    }

    if (!audioOnly && !Recognition) {
        displayResult(
            currentView(),
            "Speech recognition is not supported."
        );
        return;
    }

    // 録音開始時点の入力・文型・設定を固定する。
    const words = initialView.getWords();

    const expected = expectedSentence(
        words.x,
        words.y,
        initialView.negative
    );

    const model = modelSentence(
        words.kanjiX || words.x,
        words.kanjiY || words.y,
        initialView.negative,
        /^task[23]_/.test(rowKey)
    );

    const context = {
        style: speechStyle, question: false, scriptMode,
        freeInput: initialView.freeInput, negative: initialView.negative
    };
    context.acceptedTexts = practice1Candidates(expected, model, {...context, topic: words.x});
    const manual = isManualStop;

    stopAllPlayback();

    practice1State.startingRow = rowKey;
    refreshRow(currentView());

    let stream;

    try {
        stream = await DrillAudio.getUserMedia({
            audio: true
        });
    } catch (error) {
        practice1State.startingRow = null;
        refreshRow(currentView());
        if (error.name === "AbortError") return;

        displayResult(
            currentView(),
            DrillAudio.microphoneError(error)
        );

        return;
    }

    practice1State.startingRow = null;

    const session = {
        rowKey,
        audioOnly,
        manual,
        stream,

        recorder: null,
        recognition: null,
        context: null,

        timers: [],
        chunks: [],
        transcript: "",

        speechStarted: false,
        lastSoundAt: 0,

        stopRequested: false,
        finished: false,
        discard: false,

        recognitionDone: audioOnly,
        recorderDone: false,

        message: "",
        stop: null
    };

    activeRecognitionSession = session;

    function clearMonitoring() {
        session.timers.forEach(id => {
            clearTimeout(id);
            clearInterval(id);
        });

        session.timers = [];

        if (session.context) {
            session.context.close().catch(() => {});
            session.context = null;
        }
    }

    function finish() {
        if (
            session.finished
            || !session.recorderDone
            || !session.recognitionDone
        ) {
            return;
        }

        session.finished = true;

        clearMonitoring();

        stream.getTracks().forEach(track => {
            track.stop();
        });

        if (session.recognition) {
            session.recognition.onend = null;
            session.recognition.onresult = null;
            session.recognition.onerror = null;
            session.recognition.onspeechstart = null;

            try {
                session.recognition.abort();
            } catch (error) {}
        }

        if (activeRecognitionSession === session) {
            activeRecognitionSession = null;
        }

        const hasTranscript = Boolean(session.transcript.trim());
        const classification = !audioOnly && hasTranscript && classifyPractice1Answer(session.transcript, context);
        const valid =
            !session.discard
            && session.speechStarted
            && (audioOnly || !hasTranscript || classification)
            && session.chunks.some(chunk => chunk.size > 0);

        // 有効な新録音だけで前の録音を置き換える。
        // 無音タイムアウト・失敗時は前の録音と抽出結果を残す。
        if (valid) {
            const blob = new Blob(session.chunks, {
                type:
                    session.recorder.mimeType
                    || "audio/webm"
            });

            const oldUrl =
                practice1State.audioUrls[rowKey];

            practice1State.audioUrls[rowKey] =
                URL.createObjectURL(blob);

            if (oldUrl) {
                URL.revokeObjectURL(oldUrl);
            }

            if (audioOnly) {
                practice1State.savedResults[rowKey] = {
                    audioOnly: true,
                    ...context,
                    modelText: model
                };

            } else if (classification) {
                practice1State.savedResults[rowKey] = {
                    audioOnly: false,
                    freeInput: initialView.freeInput,
                    rawTranscript: session.transcript,
                    expectedText: expected,
                    modelText: model,

                    ...context,
                    acceptedTexts: classification.acceptedTexts,
                    diffCandidates: classification.diffCandidates,
                    status: classification.judgment,
                    judgment: classification.judgment,
                    isCorrect: classification.judgment === 'accepted'
                };

            } else {
                practice1State.savedResults[rowKey] = {
                    audioOnly: false,
                    freeInput: initialView.freeInput,
                    unrecognized: true
                };
            }
        }

        session.chunks = [];

        const view = currentView();

        refreshRow(view);

        const noTranscript =
            valid
            && !audioOnly
            && !session.transcript.trim();

        const message = session.message || (
            !valid || noTranscript
                ? "No speech recognized."
                : ""
        );

        displayResult(view, message);

        if (valid && isAutoPlay) {
            DrillAudio.playRelay({
                recordButton: view.record,
                result: view.result,
                keepButtons: true,
                speak: done => {
                    markPlaying(view.listen, true);
                    markPlaying(view.result.querySelector('.recorded-play-button'), true);
                    syncRecordingButtons();
                    speakText(model, 0.75, done);
                },
                url: () => practice1State.audioUrls[rowKey]
            });
        }
    }

    function stop(message = "", discard = false) {
        if (session.finished || session.stopRequested) {
            return;
        }

        session.stopRequested = true;
        session.message = message;

        session.discard =
            discard || !session.speechStarted;

        clearMonitoring();
        refreshRow(currentView());

        if (
            session.recognition
            && !session.recognitionDone
        ) {
            try {
                session.recognition.stop();
            } catch (error) {
                session.recognitionDone = true;
            }
        }

        if (
            !session.recorder
            || session.recorder.state === "inactive"
        ) {
            session.recorderDone = true;

        } else {
            try {
                session.recorder.stop();
            } catch (error) {
                session.recorderDone = true;
                session.discard = true;
            }
        }

        // APIの終了通知が届かない場合にもマイクを解放する。
        session.timers.push(
            setTimeout(() => {
                session.recognitionDone = true;

                if (!session.recorderDone) {
                    session.discard = true;
                    session.recorderDone = true;
                }

                finish();
            }, 2500)
        );

        finish();
    }

    session.stop = stop;

    try {
        const recorder = new MediaRecorder(stream);

        session.recorder = recorder;

        recorder.ondataavailable = event => {
            if (
                !session.finished
                && event.data.size
            ) {
                session.chunks.push(event.data);
            }
        };

        recorder.onstop = () => {
            session.recorderDone = true;

            if (!session.stopRequested) {
                stop("Recording stopped.");
            }

            finish();
        };

        recorder.onerror = () => {
            stop("Recording error.", true);
        };

        if (!audioOnly) {
            const recognition = new Recognition();

            session.recognition = recognition;

            recognition.lang = "ja-JP";
            recognition.interimResults = true;
            recognition.continuous = true;

            recognition.onresult = event => {
                if (
                    session.finished
                    || session.discard
                ) {
                    return;
                }

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {
                    const result = event.results[i];

                    if (result.isFinal) {
                        session.transcript +=
                            result[0].transcript;
                    }
                }
            };

            recognition.onerror = event => {
                if (
                    session.finished
                    || session.stopRequested
                    || event.error === "no-speech"
                ) {
                    return;
                }

                session.recognitionDone = true;
                stop("Recognition error.", true);
            };

            recognition.onend = () => {
                if (session.finished) return;

                if (session.stopRequested) {
                    session.recognitionDone = true;
                    finish();
                    return;
                }

                try {
                    recognition.start();
                    session.recognitionDone = false;
                    return;

                } catch (error) {
                    // Manualでは録音を続ける。
                    // 停止ボタンまたは20秒制限で終了する。
                    if (manual) return;

                    session.recognitionDone = true;
                    stop(
                        "Could not restart recognition.",
                        true
                    );

                    return;
                }
            };
        }

        refreshRow(currentView());

        recorder.start();
        session.recognition?.start();

        try {
            const AudioContextClass =
                window.AudioContext
                || window.webkitAudioContext;

            const context = new AudioContextClass();

            session.context = context;

            const source =
                context.createMediaStreamSource(stream);

            const analyser = context.createAnalyser();

            analyser.fftSize = 2048;

            source.connect(analyser);
            context.resume().catch(() => {
                if (!session.finished && !session.stopping) stop("Recording error.", true);
            });

            const samples = new Float32Array(
                analyser.fftSize
            );

            let soundFrames = 0;

            session.timers.push(
                setInterval(() => {
                    if (
                        session.stopRequested
                        || session.finished
                    ) {
                        return;
                    }

                    analyser.getFloatTimeDomainData(samples);

                    let sum = 0;

                    for (const sample of samples) {
                        sum += sample * sample;
                    }

                    const volume = Math.sqrt(
                        sum / samples.length
                    );

                    const sound = volume > 0.025;
                    soundFrames = sound
                        ? soundFrames + 1
                        : 0;

                    if (sound && session.speechStarted) {
                        session.lastSoundAt = Date.now();
                    }

                    if (soundFrames >= 3) {
                        session.speechStarted = true;
                        session.lastSoundAt = Date.now();
                    }

                    // Autostop: 発話後2.0秒の無音で自動停止
                    if (
                        !manual
                        && session.speechStarted
                        && session.lastSoundAt
                        && Date.now() - session.lastSoundAt >= 2000
                    ) {
                        stop();
                    }
                }, 100)
            );

        } catch (error) {
            if (audioOnly) {
                stop(
                    "Audio monitoring is not supported.",
                    true
                );
                return;
            }
            stop("Recording error.", true);
            return;
        }

        session.timers.push(
            setTimeout(() => {
                if (!session.speechStarted) {
                    stop(
                        "No speech detected within 5 seconds.",
                        true
                    );
                }
            }, 5000)
        );

        session.timers.push(
            setTimeout(() => {
                stop(
                    "Auto-stopped after 20 seconds."                );
            }, 20000)
        );

    } catch (error) {
        session.recognitionDone = true;
        stop("Could not start recording.", true);
    }
}

// ============================================================================
// 初期化・終了処理
// ============================================================================

function setupFooterGuide() {
    setupPreferredVoice();
}

if ("speechSynthesis" in window) {
    setupPreferredVoice();

    window.speechSynthesis.addEventListener(
        "voiceschanged",
        setupPreferredVoice
    );
}

document.addEventListener("DOMContentLoaded", () => {
    initSettingsPanel();
    renderAll();
    if (document.querySelector('.stt-guide-standalone .p82-guide-tip-wrap')) {
        window.DrillTooltips?.initGuideTooltips({
            selector: '.stt-guide-standalone .p82-guide-tip-wrap',
        });
    }
    setupFooterGuide();
});

window.addEventListener("pagehide", () => {
    stopAllPlayback();

    const session = activeRecognitionSession;

    if (session) {
        session.stop("", true);

        session.stream.getTracks().forEach(track => {
            track.stop();
        });
    }

    Object.values(practice1State.audioUrls)
        .forEach(url => {
            URL.revokeObjectURL(url);
        });

    practice1State.audioUrls = {};
});
// 共通仕様：文体・判定・列配置
(() => {

    modelSentence = function (x, y, negative, retainTopic = false) {
        const topic = speechStyle === 'casual' && !retainTopic ? '、' : 'は、';

        const end = negative
            ? speechStyle === 'formal'
                ? 'じゃないです'
                : speechStyle === 'informal'
                    ? 'じゃない'
                    : 'じゃないよ'
            : speechStyle === 'formal'
                ? 'です'
                : speechStyle === 'informal'
                    ? 'だ'
                    : 'だよ';

        return `${x}${topic}${y}${end}。`;
    };

    expectedSentence = (x, y, negative) =>
        modelSentence(x, y, negative);

    const originalMakeRow = makeRow;

    makeRow = function (...args) {
        const view = originalMakeRow(...args);
        const old = view.row.querySelector('.top-row');

        const number = old.children[1];
        const type = old.children[3];

        const table = makeElement(
            'table', 'recording-table'
        );

        const columns = document.createElement('colgroup');

        for (let i = 0; i < 3; i++) {
            columns.append(document.createElement('col'));
        }

        columns.children[0].style.width = '34px';
        table.append(columns);

        const body = document.createElement('tbody');
        const tr = document.createElement('tr');
        tr.dataset.p11RecordingKey = view.rowKey;

        const numberCell = makeElement(
            'td', 'drill-number-cell'
        );
        numberCell.append(number);

        const cue = makeElement(
            'td', 'drill-cue-cell prompt-label'
        );

        // 🔴🟢はキューの直後に置く。
        cue.append(
            view.prompts,
            document.createTextNode(' '),
            type
        );

        const controls = document.createElement('td');

        const layout = makeElement(
            'div', 'recording-controls'
        );

        const actions = makeElement(
            'div', 'recording-actions'
        );

        actions.append(
            view.listen,
            view.record,
            view.stop
        );

        const result = makeElement(
            'span', 'recording-result'
        );
        result.append(view.result);

        layout.append(actions, result);
        controls.append(layout);

        tr.append(numberCell, cue, controls);
        body.append(tr);
        table.append(body);

        view.row.replaceChildren(
            table,
            view.correction
        );

        view.record.textContent = '🎙️とる';
        view.correctionListen.style.display = 'none';

        return view;
    };

    const originalDisplay = displayResult;

    displayResult = function (view, message = '') {
        originalDisplay(view, message);

        view.correctionListen.style.display = 'none';

        const play = view.result.querySelector(
            '.recorded-play-button'
        );

        if (play) {
            play.classList.add(
                'play-recording-btn',
                'custom-tip-wrap'
            );

            const tip = makeElement(
                'span',
                'custom-tip-box',
                'Play your recorded voice'
            );

            play.append(tip);
        }
    };

    const originalSync = syncRecordingButtons;

    syncRecordingButtons = function () {
        originalSync();

        document.querySelectorAll(
            '.compact-settings .segmented-option, .drill-cue-button'
        ).forEach(button => {
            button.disabled = busy();
        });
    };

    function installSpeechStyle() {
        const anchor = document.getElementById(
            'scriptModeControl'
        )?.closest('.control-item');

        if (!anchor) return;

        let item = document.getElementById(
            'speechStyleControl'
        )?.closest('.control-item');

        if (!item) {
            item = makeElement('div', 'control-item');

            const control = makeElement(
                'div', 'segmented-control'
            );

            control.id = 'speechStyleControl';
            control.setAttribute('role', 'group');
            control.setAttribute(
                'aria-label', 'Speech style'
            );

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
            ].forEach(([value, label, description]) => {
                const button = makeElement(
                    'button',
                    'segmented-option custom-tip-wrap',
                    label
                );

                button.dataset.value = value;

                button.append(
                    makeElement(
                        'span',
                        'custom-tip-box',
                        description
                    )
                );

                button.onclick = () => {
                    if (
                        busy() ||
                        speechStyle === value
                    ) return;

                    speechStyle = value;
                    renderAll();
                };

                control.append(button);
            });

            item.append(control);
        }

        anchor.after(item);

        item.querySelectorAll('button[data-value]')
            .forEach(button => {
                const selected =
                    button.dataset.value === speechStyle;

                button.classList.toggle(
                    'is-selected', selected
                );

                button.setAttribute(
                    'aria-pressed',
                    String(selected)
                );
            });
    }

    function updateExample() {
        const subject = scriptMode === 'kanji'
            ? '私'
            : 'わたし';

        const nouns = scriptMode === 'kanji'
            ? ['学生', '先生']
            : ['がくせい', 'せんせい'];

        const example = document.querySelector(
            '#exampleSectionContainer .example-box'
        );

        if (!example) return;

        const table = makeElement(
            'table', 'drill-example-table'
        );

        const body = document.createElement('tbody');
        table.append(body);

        ['ex1Listen', 'ex2Listen'].forEach((id, index) => {
            const listen = document.getElementById(id);
            const line = listen?.parentElement;

            if (!line) return;

            const label = line.firstElementChild;
            const arrow = listen.previousElementSibling;
            const sentence = line.lastElementChild;

            const text = modelSentence(
                subject,
                nouns[index],
                Boolean(index)
            );

            const end = text.slice(
                text.indexOf(nouns[index]) +
                nouns[index].length
            );

            sentence.innerHTML =
                escapeHtml(subject) +
                SemanticDisplay.highlightHTML(speechStyle === 'casual' ? '、' : 'は、') +
                escapeHtml(nouns[index]) +
                SemanticDisplay.exampleNegativeHTML(SemanticDisplay.highlightHTML(end));

            const cueNodes = [];

            for (
                let node = label.nextSibling;
                node && node !== arrow;
                node = node.nextSibling
            ) {
                cueNodes.push(node);
            }

            const tr = document.createElement('tr');

            const cells = Array.from(
                { length: 5 },
                () => document.createElement('td')
            );

            cells[0].append(label);
            cells[1].append(...cueNodes);
            cells[2].append(arrow);
            cells[3].append(listen);
            cells[4].append(sentence);

            tr.append(...cells);
            body.append(tr);
        });

        example.replaceChildren(table);
    }

    document.addEventListener('click', event => {
        if (
            busy() &&
            event.target.closest?.(
                '.compact-settings .segmented-option, .drill-cue-button'
            )
        ) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, true);

    const originalRender = renderAll;

    renderAll = function () {
        originalRender();
        installSpeechStyle();
        updateExample();
        mountCopyAreas11();
        syncRecordingButtons();
    };
})();

// ============================================================================
// Practice 1.1: Copy my sentences
// ============================================================================

const headers11 = {
    1: 'Practice 1.1 — Task 1: Basic Sentences — N₁はN₂です',
    2: 'Practice 1.1 — Task 2: Selectable Practice — N₁はN₂です',
    3: 'Practice 1.1 — Task 3: Free Practice — N₁はN₂です'
};

function copyText11(raw, saved) {
    if (practice1SavedStatus(saved) !== 'mismatch') return raw;
    const diff = practice1SavedDiff(raw,saved);
    if (!diff?.gaps.size) return raw;
    const gaps = [...diff.gaps];
    let offset = 0;
    let result = '';
    for (const {segment} of new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(raw)) {
        const end = offset + Array.from(segment.normalize('NFKC')).length;
        if (gaps.some(gap=>gap>=offset && gap<end)) result += '＿';
        result += segment;
        offset = end;
    }
    return result + (diff.gaps.has(offset) ? '＿' : '');
}

function entriesFor11(taskNum) {
    const marks = {accepted: '✅ ', incomplete: '👣 ', mismatch: '🔥 '};
    const keys = taskNum === 1 ? taskData.map((_, index) => `task1_${index}`)
        : [1, 2, 3].map(index => `task${taskNum}_${index}`);
    return keys.flatMap((key, index) => {
        const saved = practice1State.savedResults[key];
        if (!saved || saved.audioOnly || saved.unrecognized) return [];
        const raw = (saved.rawTranscript ?? saved.userTranscript ?? '').trim();
        if (!practice1Normalize(raw, 'informal')) return [];
        return `${index + 1}. ${marks[practice1SavedStatus(saved)] ?? ''}${copyText11(raw, saved)}`;
    });
}

function updateCopyButtons11() {
    document.querySelectorAll('.p11-copy-area').forEach(area => {
        const button = area.querySelector('.p11-copy-button');
        if (!button) return;
        const taskNum = Number(area.dataset.drillIndex);
        const count = entriesFor11(taskNum).length;
        const isBusy = Boolean(typeof busy === 'function' ? busy() : false);
        button.disabled = isBusy || count === 0;
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    });
}

function mountCopyAreas11() {
    if (!window.FluentIcons?.markup) return;
    [1, 2, 3].forEach(taskNum => {
        const container = document.getElementById(`task${taskNum}Container`);
        if (!container) return;

        let area = container.querySelector(`.p11-copy-area[data-drill-index="${taskNum}"]`);
        if (!area) {
            area = document.createElement('div');
            area.className = 'p11-copy-area';
            area.dataset.drillIndex = String(taskNum);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'example-button p11-copy-button';
            button.dataset.keepPlayback = 'true';
            button.innerHTML = window.FluentIcons.markup('clipboard', 20, 'p11-copy-icon') + '<span>Copy my sentences</span>';

            const help = document.createElement('span');
            help.className = 'p11-copy-help';
            help.textContent = 'Copy your drill results to review or share.';

            let timer = null;
            button.addEventListener('click', async () => {
                if (typeof busy === 'function' && busy()) return;
                const entries = entriesFor11(taskNum);
                if (!entries.length) return;
                const now = new Date();
                const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const labelSpan = button.querySelector('span');
                try {
                    const sections = [];
                    for (let task = 1; task <= taskNum; task++) {
                        const rows = task === taskNum ? entries : entriesFor11(task);
                        if (rows.length) sections.push([headers11[task] + ' — ' + date, ...rows].join('\n'));
                    }
                    await navigator.clipboard.writeText(sections.join('\n\n'));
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
            container.appendChild(area);
        } else if (container.lastElementChild !== area) {
            container.appendChild(area);
        }
    });

    updateCopyButtons11();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountCopyAreas11);
} else {
    mountCopyAreas11();
}


// Keep lifecycle and Voice locks aligned with this page's existing recorder.
DrillAudio.configure({
    busy: () => busy(),
    sync: () => syncRecordingButtons(),
    stop: () => stopAllPlayback(),
    cancel: () => {
        practice1State.startingRow = null;
        const capture = activeRecognitionSession;
        if (capture) {
            capture.discard = true;
            capture.stop?.("", true);
        }
    }
});
