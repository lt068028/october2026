// Practice 0.0: lesson data separated from page controls and shared recording lifecycle.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let scriptMode='kanji',hintMode='hover',speechStyle='formal';
let englishCues=false;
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
W('test','テスト','てすと','tesuto','test');
W('do','する','する','suru','to do');
W('begin','はじめる','はじめる','hajimeru','to begin');
W('already','もう','もう','mō','already');
W('coffee','コーヒー','こーひー','kōhī','coffee');
W('drink','飲む','のむ','nomu','to drink');
W('when','いつ','いつ','itsu','when');
W('vienna','ウィーン','うぃーん','vīn','Vienna');
W('live','住む','すむ','sumu','to live');
W('year2020','2020年','2020ねん','2020-nen','2020');
STTDisplay.register('飲みました','のみました');
STTDisplay.register('飲んでいません','のんでいません');
STTDisplay.register('住んでいます','すんでいます');
const dictionary=[['これ','これ'],['テスト','てすと'],['する','する'],['はじめる','はじめる'],['コーヒー','こーひー'],['飲みました','のみました'],['飲んでいません','のんでいません'],['ウィーン','うぃーん'],['住んでいます','すんでいます'],['2020年','2020ねん']];
function displayKana(text){let value=String(text);for(const [k,h] of dictionary)value=value.split(k).join(h);return value;}
function hira(text){return displayKana(String(text).normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text){return DrillAnswer.stripSpeechFillers(hira(DrillAnswer.collapseAdjacentRepeats(text)).replace(/[\p{P}\p{Z}\s]/gu,''),'ja');}
function normalize(text){return normalizeToken(text);}
const sections=[
 {title:'Drill 1: Test Sentences',instruction:'Use the cues to say each model sentence.'},
 {title:'Drill 2: Questions & Answers',instruction:'Use the cues to ask and answer each question.'}
];
const drillSets=[
 [
  [{id:'drill-1-1',cueIds:['test','do'],model:'テストをします'}],
  [{id:'drill-1-2',cueIds:['test','begin'],model:'テストをはじめます'}]
 ],
 [
  [
   {id:'dr2-1-q',kind:'Q',cueIds:['already','coffee','drink'],model:'もう、コーヒーを、飲みましたか。',answerRule:{type:'exact',accepted:['もう、コーヒーを、飲みましたか。']}},
   {id:'dr2-1-a',kind:'A',qa:'response',cueIds:[],yn:true,pending:true,responseRules:{
    yes:{model:'はい、もう、飲みました。',answerRule:{type:'optional-prefix',required:'飲みました',optional:['はい','もう','コーヒーを']}},
    no:{model:'いいえ、まだ、飲んでいません。',answerRule:{type:'optional-prefix',required:'飲んでいません',optional:['いいえ','まだ','コーヒーを']}}
   }}
  ],
  [
   {id:'dr2-2-q',kind:'Q',cueIds:['when','vienna','live'],model:'いつから、ウィーンに、住んでいますか。',answerRule:{type:'exact',accepted:['いつから、ウィーンに、住んでいますか。']}},
   {id:'dr2-2-a',kind:'A',cueIds:['year2020','vienna','live'],model:'2020年から、ウィーンに住んでいます。',answerRule:{type:'exact',accepted:['2020年から、ウィーンに住んでいます。','2020年からです。']}}
  ]
 ]
];
function makeRow(id,spec,extra={}){const r={id,...spec,...extra};r.text=r.model||'';r.hira=displayKana(r.text);r.refs=r.text?[r.text,r.hira]:[];if(r.text)STTDisplay.register(r.text,r.hira);return r;}
function sentenceFor(spec){return spec.model;}
function rowsFor(si){return (drillSets[si]||[]).map(card=>card.map(spec=>{
 if(!spec.yn)return makeRow(spec.id,spec);
 const answer=choices.get(spec.id);
 if(!answer)return makeRow(spec.id,{...spec,model:'',answer:null},{pending:true});
 return makeRow(spec.id,{...spec,...spec.responseRules[answer],answer},{kind:'A',qa:'response',yn:true,pending:false});
}));}
function mismatchReasonFor(raw,r){
 if(r?.pending)return 'pending';
 if(!DrillAnswer.formAllowed(raw,speechStyle))return 'form';
 return 'text';
}
function evaluateAnswer(raw,r){
 if(!r||r.pending||!r.answerRule)return 'pending';
 const value=normalizeToken(raw);
 if(!value||!DrillAnswer.formAllowed(raw,speechStyle))return 'mismatch';
 const rule=r.answerRule;
 if(rule.type==='exact')return rule.accepted.some(answer=>normalizeToken(answer)===value)?'accepted':'mismatch';
 if(rule.type==='optional-prefix'){
  const prefix=rule.optional.map(token=>'(?:'+normalizeToken(token)+')?').join('');
  return new RegExp('^'+prefix+normalizeToken(rule.required)+'
function word(id,shown,markup){const w=words[id],text=markup??escape(shown??w[scriptMode==='kanji'?'cue':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
function cues(r,isDrill=false){
 const ids=r.cueIds||[];
 if(isDrill&&englishCues)return ids.map(id=>'<span class="target-word">'+escape(words[id]?.english||id)+'</span>').join(' / ');
 return ids.map(id=>hintMode==='paren'?'<span class="display-cue-unit">'+word(id)+'</span>':word(id)).join(hintMode==='paren'?'':' / ');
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
    playbackGen++;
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
        } catch (e) {
            s.stop("Recording error.", true);
            return;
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
    sync();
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
    if (b.classList.contains('play-recording-btn') || b.classList.contains('drill-listen-btn')) {
        setDrillStopIcon(b);
        sync();
        return;
    }

    b._contents = Array.from(b.childNodes);
    b.disabled = true;
    b.textContent = 'Playing...';
    sync();
}

function speechText(text) { return text.replace(/^ううん、/,'ううんん、').replace(/[\(（]を[\)）]/g,''); }

const VOICE_STORAGE_KEY82 = 'october2026.selectedVoiceName';
let preferredVoice81 = null;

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
            s.stop("Recording error.", true);
            return;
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
                    try {
                        localStorage.setItem(
                            VOICE_STORAGE_KEY82,
                            selectEl.value
                        );
                    } catch (e) {
            s.stop("Recording error.", true);
            return;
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
                    selectEl.disabled = false;
                    if (btn) btn.disabled = false;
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
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY82, v.name);
                                } catch (e) {
            s.stop("Recording error.", true);
            return;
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
        if (b && stoppedDrillButtons.has(b) && (performance.now() - stoppedDrillTime) < 150) {
            stoppedDrillButtons.clear();
            return;
        }
        if (playButton === b && b) {
            stopPlayback();
            return;
        }
        stopPlayback();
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

    stopPlayback();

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

function diffTokens(text) {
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

    while (
        tokens.length &&
        /[よね]/.test(tokens[tokens.length - 1].c)
    ) {
        tokens.pop();
    }

    return { chars, tokens };
}

function findDiff(actual, reference) {
    const a = diffTokens(actual);
    const b = diffTokens(reference);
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
 const v=views.get(key);if(!v)return;const value=saved.get(key);
 v.result.classList.remove('not-recorded-yet','recording-status');v.result.replaceChildren();v.mainRow.replaceChildren(v.result);
 v.subRow.replaceChildren();v.subRow.hidden=true;v.correction.replaceChildren();v.correction.hidden=true;v.feedback.replaceChildren();v.feedback.hidden=true;
 if(session?.key===key){v.result.classList.add('recording-status');v.result.textContent='Recording...';return;}
 if(value?.raw?.trim()){
  const displayed=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'0.0'});
  const judgment=evaluateAnswer(value.raw,v.r);
  value.judgment=judgment;
  if(judgment==='accepted')FeedbackStatus.appendAccepted(v.result,displayed);
  else{
   v.result.textContent=displayed;
   if(judgment==='mismatch'){
    FeedbackStatus.setMismatch(v.correction);
    v.correction.hidden=false;
   }
  }
 }
 else if(value?.url||notice==='No transcription available.')v.result.textContent='No transcription available.';
 else{v.result.textContent='… Not yet';v.result.classList.add('not-recorded-yet');}
 if(value?.url){const icon=window.FluentIcons?window.FluentIcons.create('playCircle',20,'','regular'):document.createTextNode('▶️');const play=button(icon,()=>playRecording(key,play),v.isFirstRow?'Play your recorded voice.':'');play.classList.add('play-recording-btn');play.dataset.audioRole='play';v.mainRow.append(play);}
 if(notice&&notice!=='No transcription available.'){const note=document.createElement('span');note.className='p81-notice';note.textContent=notice;v.subRow.append(note);v.subRow.hidden=false;}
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
 if(si!==0)return;
 const ex=node('div','example-box example-text-layout p81-example');
 const r=makeRow('example-model',{cueIds:['this','test'],model:'これは、テストです。'});
 const row=node('div','p81-example-row');
 const cue=node('span','p81-example-cue');cue.innerHTML=cues(r);
 const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
 const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
 const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.text,listen);},'Listen to the example.');
 listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
 const model=node('span','p81-model');model.innerHTML=modelHTML(r,{withWordTooltips:false});
 row.append(cue,arrow,listen,model);ex.append(row);root.append(ex);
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
 if(sessionStorage.getItem('p00-unlearned-open')==='true')acc.open=true;
 acc.addEventListener('toggle',()=>{
  sessionStorage.setItem('p00-unlearned-open',String(acc.open));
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
 const spec=drillSets.flat(2).find(item=>item.id===rowId);
 const response=spec?.responseRules?.[value];
 if(!response)return;
 choices.set(rowId,value);
 const nextRow=makeRow(rowId,{...spec,...response,answer:value},{kind:'A',qa:'response',yn:true,pending:false});
 const newKey=keyFor(nextRow);
 v.r=nextRow;
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 v.cue?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
 showResult(newKey);
 sync();
}
function render(){
 updateUnlearnedLexicon();
 const root=$('drill1Container');root.replaceChildren();views.clear();
 sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);addExample(group,si);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');if(si===3){const title=scriptMode==='kanji'?section.title:displayKana(section.title);const parts=title.split('[Sneak Peek]');heading.append(document.createTextNode(parts[0]),node('span','p82-sneak-peek','SNEAK PEEK'),document.createTextNode(parts[1]||''));}else heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon());if(si===2){desc.append(document.createTextNode('Ask with '+(scriptMode==='kanji'?'何か':'なにか')+' (unspecified item). For '),window.AnswerIcons.create('no',true),document.createTextNode(' (Negative), use '+(scriptMode==='kanji'?(speechStyle==='formal'?'何も〜ません':'何も〜ない'):(speechStyle==='formal'?'なにも〜ません':'なにも〜ない'))+' (none).'));}else desc.append(document.createTextNode(scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));panel.append(heading,desc);group.append(panel);
 rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell');if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.mode==='contrast')cue.append(createQuestionMarker());const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
 if(r.yn)for(const value of ['yes','no']){const ynLabel=(si===2&&index===0)?(value==='yes'?'Yes':'No'):(value==='yes'?'Affirmative response':'Negative response');const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},(si===2&&index===0)?ynLabel:'');choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.pending&&r.answer===value));cue.append(choose);}
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',23):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});root.append(group);});ConversationDisplay.format();measureCues();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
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
    document.querySelectorAll('.compact-settings button,.compact-settings input,#voiceSelect').forEach(e => e.disabled = settingsLocked);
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
        if (v.r.pending) {
            for (const b of [v.listen, v.rec]) {
                b.disabled = true;
                b.dataset.selectionHelp = v.r.qa === 'response' ? 'Choose Yes/No first.' : v.r.comparison ? 'Choose an adjective that matches the label.' : 'Choose an expression first.';
            }
        }
        const isCurrentRecording = session?.key === key;
        const canStop = isCurrentRecording && session.manual && !session.stopping;
        if (canStop) {
            v.rec.disabled = false;
            v.rec.classList.add('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '録音を停止');
            if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular')); }
        } else {
            v.rec.classList.remove('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '音声を録音する');
            if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('mic', 23)); }
            if (v.rec.dataset.introTip && !isCurrentRecording) {
                v.rec.classList.add('custom-tip-wrap');
                v.rec.append(node('span', 'custom-tip-box', v.rec.dataset.introTip));
            } else {
                v.rec.classList.remove('custom-tip-wrap');
            }
            v.rec.disabled = Boolean(recBusy || exPlaying || drPlaying || v.r.pending);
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

        if (!v.r.pending) {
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
 if(session||preparing||r.pending)return;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition||!window.MediaRecorder){showResult(key,'Speech recognition or recording is not supported.');return;}
 stopPlayback();preparing=true;sync();const targetResult=views.get(key)?.result;
 if(targetResult){targetResult.classList.remove('not-recorded-yet');targetResult.classList.add('recording-status');targetResult.textContent='Preparing microphone...';}
 const hasValidSttText=text=>{const raw=String(text||'').trim();return Boolean(raw&&normalizeToken(raw).replace(/[\p{S}]/gu,''));};
 DrillAudio.startRecordingSession({
  key,manual,lang:'ja-JP',mediaConstraints:{audio:true,skipSpeechWait:true},isValidStt:hasValidSttText,
  shouldCreateBlob:({speechStarted,hasValidStt})=>speechStarted||hasValidStt,
  restartErrorNotice:'Could not restart recognition.',
  onStart(handle){preparing=false;session=handle;showResult(key);sync();},
  onStopRequested(){sync();},
  onComplete(res){
   const wasPreparing=preparing;preparing=false;session=null;
   if(res.stopReason==='aborted'){sync();return;}
   if(wasPreparing||!res.recordingStarted){showResult(key,res.notice);sync();return;}
   const previous=saved.get(key)||{};
   if(!res.discard&&(res.hasValidStt||res.hasAudio)){
    if(res.url&&previous.url&&previous.url!==res.url){try{URL.revokeObjectURL(previous.url);}catch(_){}}
    saved.set(key,{url:res.url||previous.url||null,raw:String(res.raw??''),modelText:r.text,modelHira:r.hira,judgment:'pending'});
   }
   showResult(key,res.notice||(!res.hasValidStt&&res.speechStarted?'No transcription available.':''));
   sync();
   if(autoplay&&!res.discard&&res.hasAudio){
    const view=views.get(key);
    DrillAudio.playRelay({recordButton:view.rec,result:view.mainRow,speak:done=>speak(r.text,null,()=>{if(relayKey===key)done();},true),url:()=>saved.get(key)?.url,keepButtons:true});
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


/* Practice 0.0: Copy my sentences */
const COPY82_HEADERS = ['Practice 0.0 — Drill 1: Test Sentences','Practice 0.0 — Drill 2: Questions & Answers'];
function getCopy82Date() {
    const now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}
function entriesFor82(si) {
    const entries = [];
    let rowNum = 0;
    rowsFor(si).forEach(rows => {
        rows.forEach(r => {
            rowNum += 1;
            if (r.pending) return;
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            entries.push(rowNum + '. ' + raw);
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
window.practice00State = { saved, choices, rowsFor, keyFor, entriesFor82, buildCumulativeCopyText82, matchesAnswer, evaluateAnswer, updateYnChoice, showResult, sync, render };

function initSttGuide00() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose',
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide00);
else initSttGuide00();


if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
DrillAudio.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;if(session){const s=session;session=null;s.abort();}}});
window.addEventListener('resize',()=>{if(!session&&!preparing)measureCues();else measureExampleColumns();});
document.fonts.ready.then(measureCues);
})();
,'u').test(value)?'accepted':'mismatch';
 }
 return 'mismatch';
}
function matchesAnswer(raw,r){return evaluateAnswer(raw,r)==='accepted';}
function keyFor(r){return r.id+':'+(r.yn?(r.pending?'unselected':r.answer):'fixed');}
function word(id,shown,markup){const w=words[id],text=markup??escape(shown??w[scriptMode==='kanji'?'cue':'hira']),tip=escape(w.romaji+', '+w.meaning);if(hintMode==='off')return '<span class="target-word">'+text+'</span>';if(hintMode==='paren')return '<span class="target-word">'+text+'</span><span class="vocab-inline">('+tip+')</span>';return '<span class="tooltip-wrap"><span class="target-word">'+text+'</span><span class="tooltip-tip">'+tip+'</span></span>';}
function cues(r,isDrill=false){
 const ids=r.cueIds||[];
 if(isDrill&&englishCues)return ids.map(id=>'<span class="target-word">'+escape(words[id]?.english||id)+'</span>').join(' / ');
 return ids.map(id=>hintMode==='paren'?'<span class="display-cue-unit">'+word(id)+'</span>':word(id)).join(hintMode==='paren'?'':' / ');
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
    playbackGen++;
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
        } catch (e) {
            s.stop("Recording error.", true);
            return;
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
    sync();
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
    if (b.classList.contains('play-recording-btn') || b.classList.contains('drill-listen-btn')) {
        setDrillStopIcon(b);
        sync();
        return;
    }

    b._contents = Array.from(b.childNodes);
    b.disabled = true;
    b.textContent = 'Playing...';
    sync();
}

function speechText(text) { return text.replace(/^ううん、/,'ううんん、').replace(/[\(（]を[\)）]/g,''); }

const VOICE_STORAGE_KEY82 = 'october2026.selectedVoiceName';
let preferredVoice81 = null;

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
            s.stop("Recording error.", true);
            return;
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
                    try {
                        localStorage.setItem(
                            VOICE_STORAGE_KEY82,
                            selectEl.value
                        );
                    } catch (e) {
            s.stop("Recording error.", true);
            return;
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
                    selectEl.disabled = false;
                    if (btn) btn.disabled = false;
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
                                try {
                                    localStorage.setItem(VOICE_STORAGE_KEY82, v.name);
                                } catch (e) {
            s.stop("Recording error.", true);
            return;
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
        if (b && stoppedDrillButtons.has(b) && (performance.now() - stoppedDrillTime) < 150) {
            stoppedDrillButtons.clear();
            return;
        }
        if (playButton === b && b) {
            stopPlayback();
            return;
        }
        stopPlayback();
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

    stopPlayback();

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

function diffTokens(text) {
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

    while (
        tokens.length &&
        /[よね]/.test(tokens[tokens.length - 1].c)
    ) {
        tokens.pop();
    }

    return { chars, tokens };
}

function findDiff(actual, reference) {
    const a = diffTokens(actual);
    const b = diffTokens(reference);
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
 const v=views.get(key);if(!v)return;const value=saved.get(key);
 v.result.classList.remove('not-recorded-yet','recording-status');v.result.replaceChildren();v.mainRow.replaceChildren(v.result);
 v.subRow.replaceChildren();v.subRow.hidden=true;v.correction.replaceChildren();v.correction.hidden=true;v.feedback.replaceChildren();v.feedback.hidden=true;
 if(session?.key===key){v.result.classList.add('recording-status');v.result.textContent='Recording...';return;}
 if(value?.raw?.trim())v.result.textContent=STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'0.0'});
 else if(value?.url||notice==='No transcription available.')v.result.textContent='No transcription available.';
 else{v.result.textContent='… Not yet';v.result.classList.add('not-recorded-yet');}
 if(value?.url){const icon=window.FluentIcons?window.FluentIcons.create('playCircle',20,'','regular'):document.createTextNode('▶️');const play=button(icon,()=>playRecording(key,play),v.isFirstRow?'Play your recorded voice.':'');play.classList.add('play-recording-btn');play.dataset.audioRole='play';v.mainRow.append(play);}
 if(notice&&notice!=='No transcription available.'){const note=document.createElement('span');note.className='p81-notice';note.textContent=notice;v.subRow.append(note);v.subRow.hidden=false;}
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
 if(si!==0)return;
 const ex=node('div','example-box example-text-layout p81-example');
 const r=makeRow('example-model',{cueIds:['this','test'],model:'これは、テストです。'});
 const row=node('div','p81-example-row');
 const cue=node('span','p81-example-cue');cue.innerHTML=cues(r);
 const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
 const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
 const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(r.text,listen);},'Listen to the example.');
 listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
 const model=node('span','p81-model');model.innerHTML=modelHTML(r,{withWordTooltips:false});
 row.append(cue,arrow,listen,model);ex.append(row);root.append(ex);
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
 if(sessionStorage.getItem('p00-unlearned-open')==='true')acc.open=true;
 acc.addEventListener('toggle',()=>{
  sessionStorage.setItem('p00-unlearned-open',String(acc.open));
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
 const nextRow=makeRow(rowId,{...spec,mode:'reply',answer:value},{kind:'A',qa:'response',yn:true,pending:false});
 const newKey=keyFor(nextRow);
 v.r=nextRow;
 if(oldKey!==newKey){views.delete(oldKey);views.set(newKey,v);}
 v.cue?.querySelectorAll('.answer-choice').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.answer===value)));
 showResult(newKey);
 sync();
}
function render(){
 updateUnlearnedLexicon();
 const root=$('drill1Container');root.replaceChildren();views.clear();
 sections.forEach((section,si)=>{const group=node('section','p81-section');group.id='drill'+(si+1);addExample(group,si);const panel=node('div','info-panel info-panel-task1');const heading=node('span','info-panel-title');if(si===3){const title=scriptMode==='kanji'?section.title:displayKana(section.title);const parts=title.split('[Sneak Peek]');heading.append(document.createTextNode(parts[0]),node('span','p82-sneak-peek','SNEAK PEEK'),document.createTextNode(parts[1]||''));}else heading.textContent=scriptMode==='kanji'?section.title:displayKana(section.title);const desc=node('span','info-panel-desc');desc.append(createLightbulbIcon());if(si===2){desc.append(document.createTextNode('Ask with '+(scriptMode==='kanji'?'何か':'なにか')+' (unspecified item). For '),window.AnswerIcons.create('no',true),document.createTextNode(' (Negative), use '+(scriptMode==='kanji'?(speechStyle==='formal'?'何も〜ません':'何も〜ない'):(speechStyle==='formal'?'なにも〜ません':'なにも〜ない'))+' (none).'));}else desc.append(document.createTextNode(scriptMode==='kanji'?section.instruction:displayKana(section.instruction)));panel.append(heading,desc);group.append(panel);
 rowsFor(si).forEach((rows,index)=>{const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
 rows.forEach((r,ri)=>{const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}const cue=node('td','prompt-label drill-cue-cell');if(r.kind)cue.append(node('span','example-label-title p81-kind',r.kind));else if(r.mode==='contrast')cue.append(createQuestionMarker());const content=node('span','p81-cue-words');content.innerHTML=cues(r,true);cue.append(content);
 if(r.yn)for(const value of ['yes','no']){const ynLabel=(si===2&&index===0)?(value==='yes'?'Yes':'No'):(value==='yes'?'Affirmative response':'Negative response');const choose=button(window.AnswerIcons.create(value),()=>{if(session||preparing)return;stopPlayback(false,true);updateYnChoice(r.id,value);},(si===2&&index===0)?ynLabel:'');choose.classList.add('answer-choice');choose.dataset.answer=value;choose.dataset.response=r.id;choose.setAttribute('aria-label',ynLabel);choose.setAttribute('aria-pressed',String(!r.pending&&r.answer===value));cue.append(choose);}
 const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');const isFirstRow=(si===0&&index===0&&ri===0);const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');const recIcon=window.FluentIcons?window.FluentIcons.create('mic',23):document.createTextNode('🎙️');const viewRef={r,si,isFirstRow,cue};const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(viewRef.r.text,listen);},isFirstRow?'Listen to the model answer.':'');listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');if(isFirstRow)rec.dataset.introTip='Record your answer.';rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');actions.append(listen,rec);const autostopHost=node('span','p82-autostop-tip-host');const stopUnit=rec.closest('.stop-indicator-wrap')||rec;stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);Object.assign(viewRef,{rec,listen,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});views.set(key,viewRef);showResult(key);
 });card.append(table);group.append(card);});root.append(group);});ConversationDisplay.format();measureCues();renderEnglishCuePanel();sync();
}
function renderEnglishCuePanel(){
 const container=$('drill5Container');
 if(!container)return;
 container.replaceChildren();
 const panel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
 const cueDesc=node('span','info-panel-desc drill-cue-description');
 cueDesc.append(createLightbulbIcon(),document.createTextNode('Use English cues for Drill 1.'));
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
    document.querySelectorAll('.compact-settings button,.compact-settings input,#voiceSelect').forEach(e => e.disabled = settingsLocked);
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
        if (v.r.pending) {
            for (const b of [v.listen, v.rec]) {
                b.disabled = true;
                b.dataset.selectionHelp = v.r.qa === 'response' ? 'Choose Yes/No first.' : v.r.comparison ? 'Choose an adjective that matches the label.' : 'Choose an expression first.';
            }
        }
        const isCurrentRecording = session?.key === key;
        const canStop = isCurrentRecording && session.manual && !session.stopping;
        if (canStop) {
            v.rec.disabled = false;
            v.rec.classList.add('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '録音を停止');
            if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('stop', 20, '', 'regular')); }
        } else {
            v.rec.classList.remove('stop-btn-active');
            v.rec.removeAttribute('title');
            v.rec.setAttribute('aria-label', '音声を録音する');
            if (window.FluentIcons) { v.rec.replaceChildren(window.FluentIcons.create('mic', 23)); }
            if (v.rec.dataset.introTip && !isCurrentRecording) {
                v.rec.classList.add('custom-tip-wrap');
                v.rec.append(node('span', 'custom-tip-box', v.rec.dataset.introTip));
            } else {
                v.rec.classList.remove('custom-tip-wrap');
            }
            v.rec.disabled = Boolean(recBusy || exPlaying || drPlaying || v.r.pending);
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

        if (!v.r.pending) {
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
 if(session||preparing||r.pending)return;
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition||!window.MediaRecorder){showResult(key,'Speech recognition or recording is not supported.');return;}
 stopPlayback();preparing=true;sync();const targetResult=views.get(key)?.result;
 if(targetResult){targetResult.classList.remove('not-recorded-yet');targetResult.classList.add('recording-status');targetResult.textContent='Preparing microphone...';}
 const hasValidSttText=text=>{const raw=String(text||'').trim();return Boolean(raw&&normalizeToken(raw).replace(/[\p{S}]/gu,''));};
 DrillAudio.startRecordingSession({
  key,manual,lang:'ja-JP',mediaConstraints:{audio:true,skipSpeechWait:true},isValidStt:hasValidSttText,
  shouldCreateBlob:({speechStarted,hasValidStt})=>speechStarted||hasValidStt,
  restartErrorNotice:'Could not restart recognition.',
  onStart(handle){preparing=false;session=handle;showResult(key);sync();},
  onStopRequested(){sync();},
  onComplete(res){
   const wasPreparing=preparing;preparing=false;session=null;
   if(res.stopReason==='aborted'){sync();return;}
   if(wasPreparing||!res.recordingStarted){showResult(key,res.notice);sync();return;}
   const previous=saved.get(key)||{};
   if(!res.discard&&(res.hasValidStt||res.hasAudio)){
    if(res.url&&previous.url&&previous.url!==res.url){try{URL.revokeObjectURL(previous.url);}catch(_){}}
    saved.set(key,{url:res.url||previous.url||null,raw:String(res.raw??''),modelText:r.text,modelHira:r.hira,judgment:'pending'});
   }
   showResult(key,res.notice||(!res.hasValidStt&&res.speechStarted?'No transcription available.':''));
   sync();
   if(autoplay&&!res.discard&&res.hasAudio){
    const view=views.get(key);
    DrillAudio.playRelay({recordButton:view.rec,result:view.mainRow,speak:done=>speak(r.text,null,()=>{if(relayKey===key)done();},true),url:()=>saved.get(key)?.url,keepButtons:true});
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


/* Practice 0.0: Copy my sentences */
const COPY82_HEADERS = ['Practice 0.0 — Drill 1: Test Sentences'];
function getCopy82Date() {
    const now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}
function entriesFor82(si) {
    const entries = [];
    let rowNum = 0;
    rowsFor(si).forEach(rows => {
        rows.forEach(r => {
            rowNum += 1;
            if (r.pending) return;
            const entry = saved.get(keyFor(r));
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            entries.push(rowNum + '. ' + raw);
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
    for (let si = 0; si < 1; si += 1) {
        const hasOwn = entriesFor82(si).length > 0;
        const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
        const button = area?.querySelector('.p82-copy-button');
        if (!button) continue;
        button.disabled = Boolean(session || preparing) || !hasOwn;
        button.style.setProperty('cursor', button.disabled ? 'default' : 'pointer', 'important');
    }
}
function mountCopyAreas82() {
    for (let si = 0; si < 1; si += 1) {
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
window.practice00State = { saved, choices, rowsFor, keyFor, entriesFor82, sync, render };

function initSttGuide00() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose',
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide00);
else initSttGuide00();


if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
DrillAudio.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;if(session){const s=session;session=null;s.abort();}}});
window.addEventListener('resize',()=>{if(!session&&!preparing)measureCues();else measureExampleColumns();});
document.fonts.ready.then(measureCues);
})();
