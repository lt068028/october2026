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
const translationControls=new Set(),translationEligible=new Set();
let manual=false,autoplay=true,session=null,preparing=false;
let playingAudio=null,utterance=null,playButton=null;
const views=new Map(),saved=new Map(),choices=new Map();

const dictionary=[
 ['大きい','おおきい'],
 ['高い','たかい'],
 ['日本語','にほんご']
];
const comparisonReadings=[
 ['日本語','にほんご'],
 ['大きい','おおきい'],
 ['高い','たかい'],
 ['長い','ながい'],
 ['好き','すき'],
 ['象','ぞう'],
 ['鼻','はな'],
 ['耳','みみ'],
 ['背','せ'],
 ['髪','かみ']
].sort((a,b)=>b[0].length-a[0].length);

const sections=[
 {
  id:'drill1',
  title:'Drill 1: Structural Shift',
  instruction:'Convert each sentence from N₁のN₂はAdjです to N₁はN₂がAdjです.',
  exampleRootId:'p74Example',
  copyHeader:'Practice 7.4 — Drill 1: Structural Shift',
  examples:[
   {id:'p74-ex1',left:'ぞうのはなは、ながいです。',leftEn:'“The elephant’s trunk is long.”',model:'ぞうは、はながながいです。',modelEn:'“As for the elephant, its trunk is long.”',tts:'象は、鼻が長いです。'}
  ],
  cards:[
   [{id:'p74-d1-1',num:1,left:'ぞうのみみは、大きいです。',model:'ぞうは、みみが大きいです。',tts:'象は、耳が大きいです。'}]
  ]
 },
 {
  id:'drill2',
  title:'Drill 2: Common Collocations',
  instruction:'Make a sentence using N₁はN₂がAdjです from each cue.\nNotice how N₂＋が specifies the exact meaning of the adjective.',
  exampleRootId:'p74Example2',
  copyHeader:'Practice 7.4 — Drill 2: Common Collocations',
  examples:[
   {id:'p74-ex2',left:'たけしさん / せ / 高い',model:'たけしさんは、せが高いです。',tts:'たけしさんは、背が高いです。'}
  ],
  cards:[
   [{id:'p74-d2-1',num:1,left:'ともこさん / かみ / ながい',model:'ともこさんは、かみがながいです。',tts:'ともこさんは、髪が長いです。'}]
  ]
 },
 {
  id:'drill3',
  title:'Drill 3: Target-Taking Adjectives',
  instruction:'Make a sentence using N₁はN₂がAdjです from each cue. Adjectives like すき take が to mark the target that is an object in English.',
  exampleRootId:'p74Example3',
  copyHeader:'Practice 7.4 — Drill 3: Target-Taking Adjectives',
  examples:[
   {id:'p74-ex3',left:'メアリーさん / 日本語 / すき',model:'メアリーさんは、日本語がすきです。',tts:'メアリーさんは、日本語が好きです。'}
  ],
  cards:[
   [{id:'p74-d3-1',num:1,left:'たけしさん / コーヒー / すき',model:'たけしさんは、コーヒーがすきです。',tts:'たけしさんは、コーヒーが好きです。'}]
  ]
 }
];

function displayKana(text){let value=String(text??'');for(const [k,h] of dictionary)value=value.split(k).join(h);return value;}
function displayText(text){
 let value=String(text??'');
 if(scriptMode==='hiragana')return displayKana(value);
 for(const [k,h] of dictionary)value=value.split(h).join(k);
 return value;
}
const leftText=r=>displayText(r.left);
const modelText=r=>displayText(r.model||r.text);
const ttsText=r=>String(r.tts||r.ttsText||r.text||r.model||'');

function comparisonKana(text){
 let value=String(text||'');
 if(window.DrillAnswer?.normalizeJapaneseReadings)value=DrillAnswer.normalizeJapaneseReadings(value);
 for(const [k,h] of comparisonReadings)value=value.split(k).join(h);
 return value;
}
function hira(text){return comparisonKana(String(text??'').normalize('NFKC')).replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));}
function normalizeToken(text){
 const body=hira(text).replace(/(?![?？])[\p{P}\p{Z}\s]/gu,'');
 return window.DrillAnswer?.stripSpeechFillers?DrillAnswer.stripSpeechFillers(body,'ja'):body;
}
function normalize(text){return normalizeToken(text);}
function rowsFor(si){
 return (sections[si]?.cards||[]).map(card=>card.map(spec=>({
  ...spec,
  text:spec.model,
  hira:displayKana(spec.model),
  ttsText:spec.tts,
  style:'formal',
  question:false,
  answerRule:{accepted:[spec.model,spec.tts]}
 })));
}
function keyFor(r){return r.id;}
function classifyAnswer(raw,r){
 const actual=normalize(raw);
 if(!actual)return {judgment:'mismatch',reason:'empty'};
 const refs=(r.answerRule?.accepted||[r.text,r.ttsText].filter(Boolean)).map(normalize).filter(Boolean);
 if(refs.includes(actual))return {judgment:'accepted',reason:null};
 const minPrefix=Math.min(4,...refs.map(x=>x.length));
 if(actual.length>=minPrefix&&refs.some(x=>x.startsWith(actual)&&actual.length<x.length)){
  return {judgment:'incomplete',reason:'partial'};
 }
 return {judgment:'mismatch',reason:'mismatch'};
}
function evaluateAnswer(raw,r){return classifyAnswer(raw,r)?.judgment||null;}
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
  const displayed=window.STTDisplay?.format?STTDisplay.format(value.raw,{mode:scriptMode,anchor:v.result,context:value.modelText||v.r.text,page:'7.4'}):displayText(value.raw);
  const judgment=value.judgment??evaluateAnswer(value.raw,{...v.r,style:value.style||v.r.style,question:value.question??v.r.question,answerRule:{...v.r.answerRule,accepted:value.answerCandidates||v.r.answerRule?.accepted||[]}});
  if(!value.style){value.judgment=judgment;value.status=judgment;}
  if(judgment==='accepted'){if(window.FeedbackStatus?.appendAccepted)FeedbackStatus.appendAccepted(v.result,displayed);else v.result.textContent='✅ '+displayed;}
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
   const retry=window.FeedbackStatus?.createRetry?FeedbackStatus.createRetry():node('span','','🔥');
   const content=node('span','p00-mismatch-content');
   const start=node('span','p00-mismatch-start');
   const startText=node('span','p00-mismatch-start-text');
   start.append(retry);
   start.append(startText);
   const rest=node('span','p00-mismatch-rest');
   const candidates=(value.answerCandidates||v.r.answerRule?.accepted||[]).filter(Boolean);
   let best=findDiff(displayed,candidates,value.style||v.r.style);
   if(best&&window.STTDisplay?.projectDiff)best=STTDisplay.projectDiff(best,displayed);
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
 if(value?.url){const icon=window.FluentIcons?window.FluentIcons.create('playCircle',20,'','regular'):document.createTextNode('▶️');const play=button(icon,()=>playRecording(key,play),v.isFirstRow?'Play your recorded voice.':'');play.classList.add('play-recording-btn');play.dataset.audioRole='play';v.sttActions.insertBefore(play,v.translationControl||null);}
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
function addExample(root,si){
 const sec=sections[si];
 const exSpecs=sec?.examples;
 if(!Array.isArray(exSpecs)||!exSpecs.length)return;
 const ex=node('div','example-box example-text-layout p81-example');
 if(sec.exampleRootId)ex.id=sec.exampleRootId;
 ex.setAttribute('aria-label','Example '+(si+1));
 exSpecs.forEach(r=>{
  const row=node('div','p81-example-row p81-no-kind');
  const cue=node('span','p81-example-cue');
  cue.append(node('span','p74-ex1-cue-ja',leftText(r)));
  if(r.leftEn){
   const en=node('span','p82-translation-text vocab-inline p74-ex1-translation',r.leftEn);
   en.setAttribute('lang','en');
   cue.append(en);
  }
  const arrow=node('span','p81-arrow');arrow.append(createExampleArrowSvg());
  const icon=node('span','ex-audio-icon');if(window.FluentIcons)icon.append(window.FluentIcons.create('speaker2',20));
  const listen=button(icon,()=>{if(session||preparing)return;if(activeExButton===listen){stopPlayback();return;}speak(ttsText(r),listen);},'Listen to the example.');
  listen.classList.add('ex-audio-btn');listen.dataset.isExAudio='true';listen.dataset.audioRole='listen';listen.setAttribute('aria-label','Listen to the model sentence.');
  const model=node('span','p81-model');
  const modelTextEl=node('span','p00-model-text',modelText(r));
  model.append(modelTextEl);
  if(r.modelEn){
   const en=node('span','p82-translation-text vocab-inline p74-ex1-translation',r.modelEn);
   en.setAttribute('lang','en');
   model.append(en);
  }
  row.append(cue,arrow,listen,model);ex.append(row);
 });
 if(si===0){
  const leftNote=node('div','p00-p53-note p74-ex1-left-note');
  leftNote.setAttribute('lang','en');
  leftNote.innerHTML='<span class="p00-p53-note-label">NOTE</span><span>Here, <strong>N₁’s N₂</strong> is the topic; the adjective describes that part.</span>';
  const rightNote=node('div','p00-p53-note');
  rightNote.id='p74Ex1Note';
  rightNote.setAttribute('lang','en');
  rightNote.innerHTML='<span class="p00-p53-note-label">NOTE</span><span><strong>N₁</strong> is the topic; <strong>が</strong> singles out <strong>N₂</strong> as the feature being described.</span>';
  ex.append(leftNote,rightNote);
 }
 root.append(ex);
}
function render(){
 const root=$('drill1Container');if(!root)return;views.clear();
 const frag=document.createDocumentFragment();
 sections.forEach((section,si)=>{
  const group=node('section','p81-section');group.id='drill'+(si+1);
  addExample(group,si);
  const panel=node('div','info-panel info-panel-task1');
  const heading=node('span','info-panel-title',section.title);
  const desc=node('span','info-panel-desc');
  desc.append(createLightbulbIcon());
  String(section.instruction||'').split('\n').forEach((part,idx)=>{
   if(idx>0)desc.append(document.createElement('br'));
   desc.append(document.createTextNode(part));
  });
  panel.append(heading,desc);group.append(panel);
  rowsFor(si).forEach((rows,index)=>{
   const card=node('div','drill-row p81-card'),table=node('table','recording-table p81-table'),body=node('tbody');table.append(body);
   rows.forEach((r,ri)=>{
    const key=keyFor(r),tr=node('tr');tr.dataset.row=r.id;
    if(!ri){const n=node('td','drill-number-cell',(index+1)+'.');n.rowSpan=rows.length;tr.append(n);}
    const cue=node('td','prompt-label drill-cue-cell');
    cue.append(node('span','p81-cue-words',leftText(r)));
    const cell=node('td','p81-controls'),line=node('div','recording-controls'),actions=node('div','recording-actions');
    const isFirstRow=(si===0&&index===0&&ri===0);
    const listenIcon=window.FluentIcons?window.FluentIcons.create('speaker2',20):document.createTextNode('🔊');
    const recIcon=window.FluentIcons?window.FluentIcons.create('mic',20):document.createTextNode('🎙️');
    const viewRef={r,si,isFirstRow,cue};
    const listen=button(listenIcon,()=>{if(session||preparing)return;if(playButton===listen){stopPlayback();return;}speak(ttsText(viewRef.r),listen);},isFirstRow?'Listen to the model answer.':'');
    listen.classList.add('drill-listen-btn');listen.dataset.audioRole='listen';listen.setAttribute('aria-label','モデル音声を聞く');
    const rec=button(recIcon,()=>{const curKey=keyFor(viewRef.r);if(session?.key===curKey){session.stop();return;}record(curKey,viewRef.r);},isFirstRow?'Record your answer.':'');
    if(isFirstRow)rec.dataset.introTip='Record your answer.';
    rec.dataset.recVisualState=isFirstRow?'mic-tip':'mic';
    rec.classList.add('drill-record-btn');rec.dataset.audioRole='record';rec.setAttribute('aria-label','音声を録音する');
    actions.append(listen,rec);
    const autostopHost=node('span','p82-autostop-tip-host');
    const stopUnit=rec.closest?.('.stop-indicator-wrap')||rec;
    if(stopUnit.replaceWith){stopUnit.replaceWith(autostopHost);autostopHost.append(stopUnit);}
    else{actions.replaceChildren(listen,autostopHost);autostopHost.append(stopUnit);}
    const autostopTip=node('span','custom-tip-box','Autostop: ON');autostopTip.setAttribute('role','tooltip');autostopHost.append(autostopTip);
    const wrap=node('span','recording-result'),mainRow=node('div','result-main-row'),result=node('span','result-text'),sttActions=node('span','stt-result-actions'),subRow=node('div','result-sub-row'),correction=node('div','correction-box'),feeling=node('div','p81-feedback');
    subRow.hidden=true;correction.hidden=true;feeling.hidden=true;mainRow.append(sttActions,result);wrap.append(mainRow,subRow,correction);line.append(actions,wrap);cell.append(line,feeling);tr.append(cue,cell);body.append(tr);
    Object.assign(viewRef,{rec,listen,sttActions,mainRow,result,subRow,correction,feedback:feeling,autostopHost,autostopTip});
    views.set(key,viewRef);showResult(key);
   });card.append(table);group.append(card);
  });frag.append(group);
 });root.replaceChildren(frag);sync();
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
    [
        [
            'scriptModeControl',
            () => scriptMode,
            v => scriptMode = v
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

    render();
}


/* Practice 7.4: Copy my sentences */
const COPY82_HEADERS = sections.map(section => section.copyHeader + ' — Formal');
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
            const status = entry.judgment || entry.status || evaluateAnswer(raw, r);
            const mark = status === 'accepted' ? '✅ ' : status === 'incomplete' ? '👣 ' : status === 'mismatch' ? '🔥 ' : '';
            const candidates = Array.isArray(entry.answerCandidates) ? entry.answerCandidates : (r.answerRule?.accepted || []);
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidates))
                : raw;
            entries.push(rowNum + '. ' + leftText(r) + ' → ' + mark + displayText(copyRaw));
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

window.__practice74Test = Object.freeze({
    sections,
    rowsFor,
    leftText,
    modelText,
    ttsText,
    displayText,
    normalizeAnswer: normalize,
    evaluateAnswerState: evaluateAnswer,
    getScriptMode: () => scriptMode,
    setScriptMode: mode => {
        if (mode !== 'kanji' && mode !== 'hiragana') return;
        scriptMode = mode;
        render();
    },
    saved,
    buildCumulativeCopyText74: buildCumulativeCopyText82
});

function initSttGuide74() {
    window.DrillTooltips?.initGuideTooltips({
        selector: '.practice82-page .p82-guide-tip-wrap',
        ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose',
    });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSttGuide74);
else initSttGuide74();

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.DrillAudio?.configure({busy:()=>Boolean(session||preparing),sync,stop:stopPlayback,cancel:()=>{preparing=false;const s=session||DrillAudio.getActiveRecordingSession?.();session=null;if(s)s.abort();}});
})();
