(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            exampleRootId: 'p85Example',
            containerId: 'drill1Container',
            examples: [
                { id: 'p85-ex1', longAff: 'します', longNeg: 'しません', aff: 'する', neg: 'しない' }
            ],
            cards: [
                { id: 'p85-d1-1', longAff: 'べんきょうします', longNeg: 'べんきょうしません', aff: 'べんきょうする', neg: 'べんきょうしない' },
                { id: 'p85-d1-2', longAff: 'でんわします', longNeg: 'でんわしません', aff: 'でんわする', neg: 'でんわしない' },
                { id: 'p85-d1-3', longAff: 'きます', longNeg: 'きません', aff: 'くる', neg: 'こない' },
                { id: 'p85-d1-4', longAff: 'もってきます', longNeg: 'もってきません', aff: 'もってくる', neg: 'もってこない' },
                { id: 'p85-d1-5', longAff: 'つれてきます', longNeg: 'つれてきません', aff: 'つれてくる', neg: 'つれてこない' }
            ]
        },
        {
            id: 'drill2',
            exampleRootId: 'p85Example2',
            containerId: 'drill2Container',
            examples: [
                { id: 'p85-ex2', longAff: '食べます', longNeg: '食べません', aff: '食べる', neg: '食べない' }
            ],
            cards: [
                { id: 'p85-d2-1', longAff: '見ます', longNeg: '見ません', aff: '見る', neg: '見ない' },
                { id: 'p85-d2-2', longAff: 'ねます', longNeg: 'ねません', aff: 'ねる', neg: 'ねない' },
                { id: 'p85-d2-3', longAff: 'おきます', longNeg: 'おきません', aff: 'おきる', neg: 'おきない' },
                { id: 'p85-d2-4', longAff: 'あけます', longNeg: 'あけません', aff: 'あける', neg: 'あけない' },
                { id: 'p85-d2-5', longAff: 'わすれます', longNeg: 'わすれません', aff: 'わすれる', neg: 'わすれない' }
            ]
        },
        {
            id: 'drill3',
            exampleRootId: 'p85Example3',
            containerId: 'drill3Container',
            groups: [
                {
                    group: 'く',
                    example: { id: 'p85-ex3-ku', longAff: '行きます', longNeg: '行きません', aff: '行く', neg: '行かない' },
                    cards: [
                        { id: 'p85-d3-1', longAff: '聞きます', longNeg: '聞きません', aff: '聞く', neg: '聞かない' },
                        { id: 'p85-d3-2', longAff: 'かきます', longNeg: 'かきません', aff: 'かく', neg: 'かかない' },
                        { id: 'p85-d3-3', longAff: 'はたらきます', longNeg: 'はたらきません', aff: 'はたらく', neg: 'はたらかない' },
                        { id: 'p85-d3-4', longAff: 'はきます', longNeg: 'はきません', aff: 'はく', neg: 'はかない' },
                        { id: 'p85-d3-5', longAff: 'ひきます', longNeg: 'ひきません', aff: 'ひく', neg: 'ひかない' }
                    ]
                },
                {
                    group: 'ぐ',
                    example: { id: 'p85-ex3-gu', longAff: 'つなぎます', longNeg: 'つなぎません', aff: 'つなぐ', neg: 'つながない' },
                    cards: [
                        { id: 'p85-d3-6', longAff: 'およぎます', longNeg: 'およぎません', aff: 'およぐ', neg: 'およがない' },
                        { id: 'p85-d3-7', longAff: 'いそぎます', longNeg: 'いそぎません', aff: 'いそぐ', neg: 'いそがない' },
                        { id: 'p85-d3-8', longAff: 'ぬぎます', longNeg: 'ぬぎません', aff: 'ぬぐ', neg: 'ぬがない' },
                        { id: 'p85-d3-9', longAff: 'かせぎます', longNeg: 'かせぎません', aff: 'かせぐ', neg: 'かせがない' },
                        { id: 'p85-d3-10', longAff: 'さわぎます', longNeg: 'さわぎません', aff: 'さわぐ', neg: 'さわがない' }
                    ]
                },
                {
                    group: 'す',
                    example: { id: 'p85-ex3-su', longAff: 'はなします', longNeg: 'はなしません', aff: 'はなす', neg: 'はなさない' },
                    cards: [
                        { id: 'p85-d3-11', longAff: 'かえします', longNeg: 'かえしません', aff: 'かえす', neg: 'かえさない' },
                        { id: 'p85-d3-12', longAff: 'けします', longNeg: 'けしません', aff: 'けす', neg: 'けさない' },
                        { id: 'p85-d3-13', longAff: 'さがします', longNeg: 'さがしません', aff: 'さがす', neg: 'さがさない' },
                        { id: 'p85-d3-14', longAff: '出します', longNeg: '出しません', aff: '出す', neg: '出さない' },
                        { id: 'p85-d3-15', longAff: 'かします', longNeg: 'かしません', aff: 'かす', neg: 'かさない' }
                    ]
                },
                {
                    group: 'つ',
                    example: { id: 'p85-ex3-tsu', longAff: 'うちます', longNeg: 'うちません', aff: 'うつ', neg: 'うたない' },
                    cards: [
                        { id: 'p85-d3-16', longAff: 'まちます', longNeg: 'まちません', aff: 'まつ', neg: 'またない' },
                        { id: 'p85-d3-17', longAff: 'たちます', longNeg: 'たちません', aff: 'たつ', neg: 'たたない' },
                        { id: 'p85-d3-18', longAff: 'もちます', longNeg: 'もちません', aff: 'もつ', neg: 'もたない' },
                        { id: 'p85-d3-19', longAff: 'かちます', longNeg: 'かちません', aff: 'かつ', neg: 'かたない' },
                        { id: 'p85-d3-20', longAff: 'そだちます', longNeg: 'そだちません', aff: 'そだつ', neg: 'そだたない' }
                    ]
                },
                {
                    group: 'ぬ／む',
                    example: { id: 'p85-ex3-numu', longAff: 'すみます', longNeg: 'すみません', aff: 'すむ', neg: 'すまない' },
                    cards: [
                        { id: 'p85-d3-21', longAff: '読みます', longNeg: '読みません', aff: '読む', neg: '読まない' },
                        { id: 'p85-d3-22', longAff: '飲みます', longNeg: '飲みません', aff: '飲む', neg: '飲まない' },
                        { id: 'p85-d3-23', longAff: '休みます', longNeg: '休みません', aff: '休む', neg: '休まない' },
                        { id: 'p85-d3-24', longAff: 'たのみます', longNeg: 'たのみません', aff: 'たのむ', neg: 'たのまない' },
                        { id: 'p85-d3-25', longAff: 'しにます', longNeg: 'しにません', aff: 'しぬ', neg: 'しなない' }
                    ]
                },
                {
                    group: 'ぶ',
                    example: { id: 'p85-ex3-bu', longAff: 'よろこびます', longNeg: 'よろこびません', aff: 'よろこぶ', neg: 'よろこばない' },
                    cards: [
                        { id: 'p85-d3-26', longAff: 'あそびます', longNeg: 'あそびません', aff: 'あそぶ', neg: 'あそばない' },
                        { id: 'p85-d3-27', longAff: 'とびます', longNeg: 'とびません', aff: 'とぶ', neg: 'とばない' },
                        { id: 'p85-d3-28', longAff: 'えらびます', longNeg: 'えらびません', aff: 'えらぶ', neg: 'えらばない' },
                        { id: 'p85-d3-29', longAff: 'よびます', longNeg: 'よびません', aff: 'よぶ', neg: 'よばない' },
                        { id: 'p85-d3-30', longAff: 'はこびます', longNeg: 'はこびません', aff: 'はこぶ', neg: 'はこばない' }
                    ]
                },
                {
                    group: 'る',
                    example: { id: 'p85-ex3-ru', longAff: '帰ります', longNeg: '帰りません', aff: '帰る', neg: '帰らない' },
                    cards: [
                        { id: 'p85-d3-31', longAff: 'とります', longNeg: 'とりません', aff: 'とる', neg: 'とらない' },
                        { id: 'p85-d3-32', longAff: 'わかります', longNeg: 'わかりません', aff: 'わかる', neg: 'わからない' },
                        { id: 'p85-d3-33', longAff: 'のります', longNeg: 'のりません', aff: 'のる', neg: 'のらない' },
                        { id: 'p85-d3-34', longAff: 'しります', longNeg: 'しりません', aff: 'しる', neg: 'しらない' },
                        { id: 'p85-d3-35', longAff: 'すわります', longNeg: 'すわりません', aff: 'すわる', neg: 'すわらない' },
                        { id: 'p85-d3-36', longAff: 'あります', longNeg: 'ありません', aff: 'ある', neg: 'ない' }
                    ]
                },
                {
                    group: 'う',
                    example: { id: 'p85-ex3-u', longAff: 'あらいます', longNeg: 'あらいません', aff: 'あらう', neg: 'あらわない' },
                    cards: [
                        { id: 'p85-d3-37', longAff: 'かいます', longNeg: 'かいません', aff: 'かう', neg: 'かわない' },
                        { id: 'p85-d3-38', longAff: '会います', longNeg: '会いません', aff: '会う', neg: '会わない' },
                        { id: 'p85-d3-39', longAff: '(たばこを)すいます', longNeg: 'すいません', aff: 'すう', neg: 'すわない' },
                        { id: 'p85-d3-40', longAff: 'つかいます', longNeg: 'つかいません', aff: 'つかう', neg: 'つかわない' },
                        { id: 'p85-d3-41', longAff: 'てつだいます', longNeg: 'てつだいません', aff: 'てつだう', neg: 'てつだわない' }
                    ]
                }
            ]
        }
    ];

    function drillCards(drill) {
        return drill.groups ? drill.groups.flatMap(g => g.cards) : (drill.cards || []);
    }

    const kanjiMap = [
        ['たべます', '食べます'], ['たべません', '食べません'], ['たべる', '食べる'], ['たべない', '食べない'],
        ['みます', '見ます'], ['みません', '見ません'], ['みる', '見る'], ['みない', '見ない'],
        ['あいます', '会います'], ['あいません', '会いません'], ['あう', '会う'], ['あわない', '会わない'],
        ['ききます', '聞きます'], ['ききません', '聞きません'], ['きく', '聞く'], ['きかない', '聞かない'],
        ['いきます', '行きます'], ['いきません', '行きません'], ['いく', '行く'], ['いかない', '行かない'],
        ['だします', '出します'], ['だしません', '出しません'], ['だす', '出す'], ['ださない', '出さない'],
        ['よみます', '読みます'], ['よみません', '読みません'], ['よむ', '読む'], ['よまない', '読まない'],
        ['のみます', '飲みます'], ['のみません', '飲みません'], ['のむ', '飲む'], ['のまない', '飲まない'],
        ['やすみます', '休みます'], ['やすみません', '休みません'], ['やすむ', '休む'], ['やすまない', '休まない'],
        ['かえります', '帰ります'], ['かえりません', '帰りません'], ['かえる', '帰る'], ['かえらない', '帰らない']
    ];

    const answerReadingMap = [
        ...kanjiMap,
        ['べんきょうします', '勉強します'], ['べんきょうしません', '勉強しません'], ['べんきょうする', '勉強する'], ['べんきょうしない', '勉強しない'],
        ['でんわする', '電話する'], ['でんわしない', '電話しない'],
        ['うんてんする', '運転する'], ['うんてんしない', '運転しない'],
        ['もってくる', '持って来る'], ['もってくる', '持ってくる'], ['もってこない', '持って来ない'], ['もってこない', '持ってこない'],
        ['つれてくる', '連れて来る'], ['つれてくる', '連れてくる'], ['つれてくる', 'つれて来る'],
        ['つれてこない', '連れて来ない'], ['つれてこない', '連れてこない'], ['つれてこない', 'つれて来ない'],
        ['くる', '来る'], ['こない', '来ない'],
        ['ねる', '寝る'], ['ねない', '寝ない'],
        ['おきる', '起きる'], ['おきない', '起きない'],
        ['あける', '開ける'], ['あけない', '開けない'],
        ['わすれる', '忘れる'], ['わすれない', '忘れない'],
        ['はじめる', '始める'], ['はじめない', '始めない'],
        ['かう', '買う'], ['かわない', '買わない'],
        ['たばこをすう', 'タバコを吸う'], ['たばこをすう', 'たばこを吸う'], ['たばこをすわない', 'タバコを吸わない'], ['たばこをすわない', 'たばこを吸わない'],
        ['つかう', '使う'], ['つかわない', '使わない'],
        ['てつだう', '手伝う'], ['てつだわない', '手伝わない'],
        ['あらう', '洗う'], ['あらわない', '洗わない'],
        ['かく', '書く'], ['かかない', '書かない'],
        ['はたらく', '働く'], ['はたらかない', '働かない'],
        ['はく', '履く'], ['はかない', '履かない'], ['はく', '吐く'], ['はかない', '吐かない'],
        ['ひく', '弾く'], ['ひかない', '弾かない'], ['ひく', '引く'], ['ひかない', '引かない'],
        ['つなぐ', '繋ぐ'], ['つながない', '繋がない'],
        ['およぐ', '泳ぐ'], ['およがない', '泳がない'],
        ['いそぐ', '急ぐ'], ['いそがない', '急がない'],
        ['ぬぐ', '脱ぐ'], ['ぬがない', '脱がない'],
        ['かせぐ', '稼ぐ'], ['かせがない', '稼がない'],
        ['さわぐ', '騒ぐ'], ['さわがない', '騒がない'],
        ['はなす', '話す'], ['はなさない', '話さない'],
        ['かえす', '返す'], ['かえさない', '返さない'],
        ['けす', '消す'], ['けさない', '消さない'],
        ['さがす', '探す'], ['さがさない', '探さない'],
        ['かす', '貸す'], ['かさない', '貸さない'],
        ['まつ', '待つ'], ['またない', '待たない'],
        ['たつ', '立つ'], ['たたない', '立たない'],
        ['もつ', '持つ'], ['もたない', '持たない'],
        ['かつ', '勝つ'], ['かたない', '勝たない'],
        ['うつ', '打つ'], ['うたない', '打たない'],
        ['そだつ', '育つ'], ['そだたない', '育たない'],
        ['しぬ', '死ぬ'], ['しなない', '死なない'],
        ['すむ', '住む'], ['すまない', '住まない'],
        ['たのむ', '頼む'], ['たのまない', '頼まない'],
        ['あそぶ', '遊ぶ'], ['あそばない', '遊ばない'],
        ['とぶ', '飛ぶ'], ['とばない', '飛ばない'],
        ['えらぶ', '選ぶ'], ['えらばない', '選ばない'],
        ['よぶ', '呼ぶ'], ['よばない', '呼ばない'],
        ['はこぶ', '運ぶ'], ['はこばない', '運ばない'],
        ['よろこぶ', '喜ぶ'], ['よろこばない', '喜ばない'],
        ['とる', '取る'], ['とらない', '取らない'], ['とる', '撮る'], ['とらない', '撮らない'],
        ['わかる', '分かる'], ['わからない', '分からない'],
        ['のる', '乗る'], ['のらない', '乗らない'],
        ['しる', '知る'], ['しらない', '知らない'],
        ['すわる', '座る'], ['すわらない', '座らない'],
        ['ある', '有る'], ['ない', '無い']
    ];

    const P85_VOCAB_TOOLTIPS = Object.freeze({
        'p85-ex1': 'shimasu, do',
        'p85-ex2': 'tabemasu, eat',
        'p85-ex3-ku': 'ikimasu, go',
        'p85-ex3-gu': 'tsunagimasu, connect',
        'p85-ex3-su': 'hanashimasu, speak',
        'p85-ex3-tsu': 'uchimasu, hit',
        'p85-ex3-numu': 'sumimasu, live',
        'p85-ex3-bu': 'yorokobimasu, be glad',
        'p85-ex3-ru': 'kaerimasu, go home',
        'p85-ex3-u': 'araimasu, wash',
        'p85-d1-1': 'benkyōshimasu, study',
        'p85-d1-2': 'denwashimasu, make a phone call',
        'p85-d1-3': 'kimasu, come',
        'p85-d1-4': 'mottekimasu, bring',
        'p85-d1-5': 'tsuretekimasu, bring someone',
        'p85-d2-1': 'mimasu, see／watch',
        'p85-d2-2': 'nemasu, sleep',
        'p85-d2-3': 'okimasu, wake up／get up',
        'p85-d2-4': 'akemasu, open',
        'p85-d2-5': 'wasuremasu, forget',
        'p85-d3-1': 'kikimasu, listen／ask',
        'p85-d3-2': 'kakimasu, write',
        'p85-d3-3': 'hatarakimasu, work',
        'p85-d3-4': 'hakimasu, wear footwear',
        'p85-d3-5': 'hikimasu, pull',
        'p85-d3-6': 'oyogimasu, swim',
        'p85-d3-7': 'isogimasu, hurry',
        'p85-d3-8': 'nugimasu, take off',
        'p85-d3-9': 'kasegimasu, earn',
        'p85-d3-10': 'sawagimasu, make noise',
        'p85-d3-11': 'kaeshimasu, return something',
        'p85-d3-12': 'keshimasu, erase',
        'p85-d3-13': 'sagashimasu, look for',
        'p85-d3-14': 'dashimasu, take out',
        'p85-d3-15': 'kashimasu, lend',
        'p85-d3-16': 'machimasu, wait',
        'p85-d3-17': 'tachimasu, stand',
        'p85-d3-18': 'mochimasu, hold',
        'p85-d3-19': 'kachimasu, win',
        'p85-d3-20': 'sodachimasu, grow',
        'p85-d3-21': 'yomimasu, read',
        'p85-d3-22': 'nomimasu, drink',
        'p85-d3-23': 'yasumimasu, rest',
        'p85-d3-24': 'tanomimasu, ask',
        'p85-d3-25': 'shinimasu, die',
        'p85-d3-26': 'asobimasu, play',
        'p85-d3-27': 'tobimasu, fly',
        'p85-d3-28': 'erabimasu, choose',
        'p85-d3-29': 'yobimasu, call',
        'p85-d3-30': 'hakobimasu, carry',
        'p85-d3-31': 'torimasu, take',
        'p85-d3-32': 'wakarimasu, understand',
        'p85-d3-33': 'norimasu, ride',
        'p85-d3-34': 'shirimasu, know',
        'p85-d3-35': 'suwarimasu, sit',
        'p85-d3-36': 'arimasu, exist',
        'p85-d3-37': 'kaimasu, buy',
        'p85-d3-38': 'aimasu, meet',
        'p85-d3-39': '(tabako o) suimasu, smoke',
        'p85-d3-40': 'tsukaimasu, use',
        'p85-d3-41': 'tetsudaimasu, help'
    });
    let p85VocabTooltipSequence = 0;

    const $ = (selector, root = document) => root.querySelector(selector);
    let scriptMode = 'kanji';
    let manual = false;
    let autoplay = true;
    let activeUtterance = null;
    let activeExButton = null;
    let recordingSession = null;
    let preparing = false;
    let playingAudio = null;
    const saved = new Map();
    const drillViews = new Map();

    function longText(row) {
        return `${row.longAff}／${row.longNeg}`;
    }

    function modelText(row) {
        return `${row.aff}／${row.neg}`;
    }

    function displayText(text) {
        let value = String(text || '');
        if (scriptMode === 'hiragana') {
            for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
            return value;
        }
        return value;
    }

    function icon(name) {
        if (window.FluentIcons?.create) return window.FluentIcons.create(name, 20);
        const span = document.createElement('span');
        span.textContent = name === 'mic' ? '🎙' : name === 'stop' ? '■' : '🔊';
        return span;
    }

    function button(className, label, iconName, onClick) {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = `example-button ${className}`;
        element.setAttribute('aria-label', label);
        element.dataset.audioRole = className.includes('record') ? 'record' : 'listen';
        element.append(icon(iconName));
        element.addEventListener('click', onClick);
        return element;
    }

    function stopPlayback() {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        activeUtterance = null;
        if (playingAudio) { playingAudio.pause(); playingAudio = null; }
        activeExButton?.classList.remove('is-playing');
        activeExButton = null;
        syncControls();
    }

    function speak(text, buttonElement, onDone = null) {
        if (!window.speechSynthesis || !window.SpeechSynthesisUtterance || recordingSession || preparing) return;
        if (buttonElement && activeExButton === buttonElement && !onDone) return stopPlayback();
        stopPlayback();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'ja-JP';
        utterance.rate = 0.9;
        const voice = $('#voiceSelect')?.selectedOptions[0]?._voice;
        if (voice) utterance.voice = voice;
        activeUtterance = utterance;
        activeExButton = buttonElement;
        buttonElement?.classList.add('is-playing');
        utterance.onend = utterance.onerror = () => {
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            buttonElement?.classList.remove('is-playing');
            if (activeExButton === buttonElement) activeExButton = null;
            syncControls();
            onDone?.();
        };
        syncControls();
        window.speechSynthesis.speak(utterance);
    }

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

    function node(tag, className = '', text = '') {
        const e = document.createElement(tag);
        e.className = className;
        e.textContent = text;
        return e;
    }

    function appendHighlightedPair(container, text, endings) {
        const parts = String(text || '').split('／');
        parts.forEach((part, index) => {
            if (index > 0) container.append(document.createTextNode('／'));
            const ending = endings[index];
            if (ending && part.endsWith(ending)) {
                container.append(
                    document.createTextNode(part.slice(0, -ending.length)),
                    node('span', 'p51-na-highlight', ending)
                );
            } else {
                container.append(document.createTextNode(part));
            }
        });
    }

    function appendEx3RomajiPair(container, text, targets) {
        const parts = String(text || '').split('／');
        parts.forEach((part, index) => {
            if (index > 0) container.append(document.createTextNode('／'));
            const spec = targets[index];
            const pos = spec ? part.indexOf(spec.kana) : -1;
            if (pos !== -1) {
                if (pos > 0) container.append(document.createTextNode(part.slice(0, pos)));
                container.append(node('span', spec.className || 'p51-na-highlight', `${spec.kana}${spec.romaji}`));
                const rest = part.slice(pos + spec.kana.length);
                if (rest) container.append(document.createTextNode(rest));
            } else {
                container.append(document.createTextNode(part));
            }
        });
    }

    function appendDrillCueWithVocabTooltip(container, row) {
        const positive = displayText(row.longAff);
        const negative = displayText(row.longNeg);
        const gloss = P85_VOCAB_TOOLTIPS[row.id];
        if (!gloss) {
            container.textContent = `${positive}／${negative}`;
            return;
        }

        const host = node('span', 'tooltip-wrap');
        host.tabIndex = 0;
        const target = node('span', 'target-word', positive);
        const tip = node('span', 'tooltip-tip', gloss);
        tip.id = `p85-vocab-tooltip-${++p85VocabTooltipSequence}`;
        tip.setAttribute('role', 'tooltip');
        host.setAttribute('aria-describedby', tip.id);
        host.append(target, tip);
        container.append(host, document.createTextNode('／'), document.createTextNode(negative));
    }

    function appendExampleCueWithVocabTooltip(container, row, godanTargets) {
        const gloss = P85_VOCAB_TOOLTIPS[row.id];
        if (!gloss) {
            if (row.id === 'p85-ex2') {
                appendHighlightedPair(container, displayText(longText(row)), ['ます', 'ません']);
            } else if (godanTargets) {
                appendEx3RomajiPair(container, displayText(longText(row)), godanTargets.cue);
            } else {
                container.textContent = displayText(longText(row));
            }
            return;
        }

        const host = node('span', 'tooltip-wrap');
        host.tabIndex = 0;
        const target = node('span', 'target-word');
        const positive = displayText(row.longAff);
        if (row.id === 'p85-ex2') {
            appendHighlightedPair(target, positive, ['ます']);
        } else if (godanTargets) {
            appendEx3RomajiPair(target, positive, godanTargets.cue);
        } else {
            target.textContent = positive;
        }
        const tip = node('span', 'tooltip-tip', gloss);
        tip.id = `p85-vocab-tooltip-${++p85VocabTooltipSequence}`;
        tip.setAttribute('role', 'tooltip');
        host.setAttribute('aria-describedby', tip.id);
        host.append(target, tip);
        container.append(host, document.createTextNode('／'));
        if (row.id === 'p85-ex2') {
            appendHighlightedPair(container, displayText(row.longNeg), ['ません']);
        } else {
            container.append(document.createTextNode(displayText(row.longNeg)));
        }
    }

    const GODAN_EX_ROMAJI_TARGETS = Object.freeze({
        'p85-ex3-ku': {
            cue: [{ kana: 'き', romaji: 'ki' }],
            model: [{ kana: 'く', romaji: 'ku' }, { kana: 'か', romaji: 'ka' }]
        },
        'p85-ex3-gu': {
            cue: [{ kana: 'ぎ', romaji: 'gi' }],
            model: [{ kana: 'ぐ', romaji: 'gu' }, { kana: 'が', romaji: 'ga' }]
        },
        'p85-ex3-su': {
            cue: [{ kana: 'し', romaji: 'shi' }],
            model: [{ kana: 'す', romaji: 'su' }, { kana: 'さ', romaji: 'sa' }]
        },
        'p85-ex3-tsu': {
            cue: [{ kana: 'ち', romaji: 'chi' }],
            model: [{ kana: 'つ', romaji: 'tsu' }, { kana: 'た', romaji: 'ta' }]
        },
        'p85-ex3-numu': {
            cue: [{ kana: 'み', romaji: 'mi' }],
            model: [{ kana: 'む', romaji: 'mu' }, { kana: 'ま', romaji: 'ma' }]
        },
        'p85-ex3-bu': {
            cue: [{ kana: 'び', romaji: 'bi' }],
            model: [{ kana: 'ぶ', romaji: 'bu' }, { kana: 'ば', romaji: 'ba' }]
        },
        'p85-ex3-ru': {
            cue: [{ kana: 'り', romaji: 'ri' }],
            model: [{ kana: 'る', romaji: 'ru' }, { kana: 'ら', romaji: 'ra' }]
        },
        'p85-ex3-u': {
            cue: [{ kana: 'い', romaji: 'i' }],
            model: [{ kana: 'う', romaji: 'u' }, { kana: 'わ', romaji: 'wa', className: 'p85-negative-highlight' }]
        }
    });

    function buildExampleRow(row) {
        const line = document.createElement('div');
        line.className = 'p81-example-row';
        const cue = document.createElement('span');
        cue.className = 'p81-example-cue';
        const godanTargets = GODAN_EX_ROMAJI_TARGETS[row.id];
        appendExampleCueWithVocabTooltip(cue, row, godanTargets);
        const arrow = document.createElement('span');
        arrow.className = 'p81-arrow';
        arrow.append(createExampleArrowSvg());
        const exIcon = node('span', 'ex-audio-icon');
        exIcon.append(icon('speaker2'));
        const listen = button('ex-audio-btn', `Play Example ${row.id}`, 'speaker2', () => speak(modelText(row), listen));
        listen.replaceChildren(exIcon);
        listen.dataset.isExAudio = 'true';
        const model = document.createElement('span');
        model.className = 'p81-model p85-model';
        const modelTextEl = node('span', 'p00-model-text');
        if (row.id === 'p85-ex2') {
            appendHighlightedPair(modelTextEl, displayText(modelText(row)), ['る', 'ない']);
        } else if (godanTargets) {
            appendEx3RomajiPair(modelTextEl, displayText(modelText(row)), godanTargets.model);
        } else {
            modelTextEl.textContent = displayText(modelText(row));
        }
        model.append(modelTextEl);
        line.append(cue, arrow, listen, model);
        return line;
    }

    function renderExample() {
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.exampleRootId);
            if (!root) continue;
            root.replaceChildren();
            const examples = drill.groups ? [drill.groups[0].example] : drill.examples;
            for (const row of examples) {
                root.append(buildExampleRow(row));
            }
        }
    }

    function normalizeAnswer(text) {
        let value = String(text || '').normalize('NFKC');
        if (window.DrillAnswer?.normalizeJapaneseReadings) {
            value = window.DrillAnswer.normalizeJapaneseReadings(value);
        }
        for (const [kana, kanji] of answerReadingMap) value = value.replaceAll(kanji, kana);
        return value.replace(/[\s\p{P}\p{Z}／]/gu, '');
    }

    function candidatesForRow(row) {
        return [modelText(row), normalizeAnswer(modelText(row))];
    }

    function evaluateAnswerState(raw, row) {
        const actual = normalizeAnswer(raw);
        if (!actual) return 'mismatch';
        const affNorm = normalizeAnswer(row.aff);
        const negNorm = normalizeAnswer(row.neg);
        const pairNorm = affNorm + negNorm;
        if (actual === pairNorm) return 'accepted';
        if (
            actual === affNorm ||
            actual === negNorm ||
            (actual.length > 0 && actual.length < pairNorm.length && pairNorm.startsWith(actual))
        ) {
            return 'incomplete';
        }
        return 'mismatch';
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
        for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: '25', height: '25', 'aria-hidden': 'true', focusable: 'false', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) {
            svg.setAttribute(k, v);
        }
        svg.classList.add('p82-incomplete-svg');
        for (const d of FOOTPRINTS_PATHS) {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            svg.append(path);
        }
        return svg;
    }

    function diffTokens(text) {
        const chars = Array.from(String(text || '').normalize('NFKC'));
        const tokens = [];
        for (let i = 0; i < chars.length; i++) {
            const norm = normalizeAnswer(chars[i]);
            for (const c of norm) tokens.push({ value: c, start: i, end: i + 1 });
        }
        return { chars, tokens };
    }

    function findDiff(actual, references) {
        if (!window.DrillAnswer?.computeMismatchDiff) return null;
        const a = diffTokens(actual);
        const candidateTokens = (Array.isArray(references) ? references : [])
            .filter(ref => typeof ref === 'string' && ref.trim())
            .map(ref => diffTokens(ref).tokens)
            .filter(tokens => tokens.length);
        const best = window.DrillAnswer.computeMismatchDiff(a.tokens, candidateTokens);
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

    function showResult(view, text, state = '', notice = '') {
        view.result.classList.remove('not-recorded-yet', 'recording-status');
        view.result.replaceChildren();
        view.result.dataset.state = state;
        if (view.subRow) {
            view.subRow.replaceChildren();
            if (notice) {
                view.subRow.append(node('span', 'result-notice p81-notice', notice));
                view.subRow.hidden = false;
            } else {
                view.subRow.hidden = true;
            }
        }
        updateCopyButtons85();
        if (text === '… Not yet') {
            view.result.classList.add('not-recorded-yet');
            view.result.textContent = text;
            return;
        }
        if (text === 'Recording...') {
            view.result.classList.add('recording-status');
            view.result.textContent = text;
            return;
        }
        if (!state) {
            view.result.textContent = text;
            return;
        }
        const displayed = window.STTDisplay?.format
            ? window.STTDisplay.format(text, { mode: scriptMode, anchor: view.result, context: modelText(view.row), page: '8.5' })
            : displayText(text);
        if (state === 'accepted' && window.FeedbackStatus?.appendAccepted) {
            window.FeedbackStatus.appendAccepted(view.result, displayed);
        } else if (state === 'incomplete') {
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
            view.result.append(mark, document.createTextNode(trailingEllipsis));
        } else if (state === 'mismatch' && window.FeedbackStatus?.createRetry) {
            const retry = window.FeedbackStatus.createRetry();
            const content = node('span', 'p00-mismatch-content');
            const start = node('span', 'p00-mismatch-start');
            const startText = node('span', 'p00-mismatch-start-text');
            start.append(retry, startText);
            const rest = node('span', 'p00-mismatch-rest');
            let best = findDiff(displayed, candidatesForRow(view.row));
            if (best && window.STTDisplay?.projectDiff) best = window.STTDisplay.projectDiff(best, displayed);
            const chars = best?.chars || Array.from(displayed);
            let leadingCount = 0;
            for (let i = 0; i <= chars.length; i++) {
                if (best?.gaps?.has(i)) {
                    const gap = node('span', 'p00-mismatch-missing', '＿');
                    (leadingCount < 2 ? startText : rest).append(gap);
                }
                if (i === chars.length) break;
                const piece = best?.red?.has(i) ? node('span', 'p00-mismatch-error', chars[i]) : document.createTextNode(chars[i]);
                if (leadingCount < 2) { startText.append(piece); leadingCount++; }
                else rest.append(piece);
            }
            content.append(start);
            if (rest.childNodes.length) content.append(rest);
            view.result.append(content);
        } else {
            view.result.textContent = displayed;
        }
    }

    function playRecorded(view) {
        if (!view.audioUrl) return;
        if (recordingSession || preparing) return;
        if (activeExButton === view.replay) return stopPlayback();
        stopPlayback();
        const audio = new Audio(view.audioUrl);
        playingAudio = audio;
        activeExButton = view.replay;
        view.replay.classList.add('is-playing');
        const finish = () => { if (playingAudio === audio) stopPlayback(); };
        audio.onended = audio.onerror = finish;
        syncControls();
        audio.play().catch(finish);
    }

    function syncControls() {
        const locked = Boolean(recordingSession || preparing || activeUtterance || playingAudio);
        document.querySelectorAll('.p81-controls button').forEach(control => {
            const isCurrentMic = control.classList.contains('drill-record-btn') && control.dataset.key === recordingSession?.key;
            control.disabled = locked && !isCurrentMic && control !== activeExButton;
        });
        document.querySelectorAll('.ex-audio-btn').forEach(control => { control.disabled = Boolean(recordingSession || preparing); });
        const playbackLock = Boolean(recordingSession || preparing || activeUtterance || playingAudio);
        const voiceSelect = $('#voiceSelect');
        if (voiceSelect) voiceSelect.disabled = playbackLock;
        document.querySelectorAll('#scriptModeControl button').forEach(control => { control.disabled = playbackLock; });
        ['#toggleRecordMode', '#togglePlaybackMode'].forEach(sel => { const el = $(sel); if (el) el.disabled = playbackLock; });
        for (const view of drillViews.values()) {
            view.replay.disabled = !view.audioUrl || (locked && activeExButton !== view.replay);
            const isCurrent = recordingSession?.key === view.row.id;
            view.record.replaceChildren(icon(isCurrent ? 'stop' : 'mic'));
            view.record.classList.toggle('stop-btn-active', isCurrent);
            const rowLabel = view.row.id.replace(/^p85-d(\d+)-(\d+)$/, 'Drill $1-$2');
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : `Record ${rowLabel}`);
        }
        updateCopyButtons85();
    }

    function recordAnswer(view) {
        const row = view.row;
        if (recordingSession?.key === row.id) return recordingSession.stop();
        if (recordingSession || preparing) return;
        stopPlayback();
        if (!(window.SpeechRecognition || window.webkitSpeechRecognition) || !window.MediaRecorder || !window.DrillAudio?.startRecordingSession) {
            showResult(view, 'Speech recognition or recording is not supported.');
            return;
        }
        preparing = true;
        showResult(view, 'Preparing microphone...');
        syncControls();
        const isValidStt = text => {
            const stripped = window.DrillAnswer?.stripLeadingJapaneseFillers
                ? window.DrillAnswer.stripLeadingJapaneseFillers(String(text || ''))
                : String(text || '');
            return Boolean(normalizeAnswer(stripped));
        };
        window.DrillAudio.startRecordingSession({
            key: row.id,
            manual,
            lang: 'ja-JP',
            protectValidStt5s: true,
            mediaConstraints: { audio: true },
            isValidStt,
            shouldCreateBlob: ({ hasValidStt }) => hasValidStt,
            restartErrorNotice: 'Could not restart recognition.',
            onStart(handle) {
                preparing = false;
                recordingSession = handle;
                showResult(view, 'Recording...');
                syncControls();
            },
            onComplete(result) {
                const wasPreparing = preparing;
                preparing = false;
                recordingSession = null;
                const previous = saved.get(row.id);
                if (result.stopReason === 'aborted') {
                    if (result.url && result.url !== previous?.url) URL.revokeObjectURL(result.url);
                    showResult(view, previous?.raw || '… Not yet', previous?.state || '');
                } else if (wasPreparing || !result.recordingStarted || result.discard) {
                    if (result.url && result.url !== previous?.url) URL.revokeObjectURL(result.url);
                    showResult(view, previous?.raw || '… Not yet', previous?.state || '', result.notice || '');
                } else if (!result.hasValidStt || !String(result.raw || '').trim()) {
                    if (result.url && result.url !== previous?.url) URL.revokeObjectURL(result.url);
                    const notice = result.notice || (result.hasNonEmptyChunks ? 'No transcription available.' : 'Recording error.');
                    showResult(view, previous?.raw || '… Not yet', previous?.state || '', notice);
                } else {
                    const raw = String(result.raw).trim();
                    if (view.audioUrl && view.audioUrl !== result.url) URL.revokeObjectURL(view.audioUrl);
                    view.audioUrl = result.url || null;
                    const state = evaluateAnswerState(raw, row);
                    saved.set(row.id, { raw, url: view.audioUrl, state });
                    view.replay.disabled = !view.audioUrl;
                    view.replay.hidden = !view.audioUrl;
                    showResult(view, raw, state, result.notice || '');
                    syncControls();
                    if (autoplay && view.audioUrl) {
                        speak(modelText(row), view.listen, () => {
                            if (!recordingSession && !preparing) playRecorded(view);
                        });
                    }
                    return;
                }
                syncControls();
            }
        });
    }

    function renderDrill() {
        drillViews.clear();
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.containerId);
            if (!root) continue;
            root.replaceChildren();
            const groups = drill.groups || [{ example: null, cards: drill.cards }];
            let cardIndex = 0;
            groups.forEach((group, gi) => {
                const groupRoot = document.createElement('div');
                groupRoot.className = 'p85-drill-cue-group';
                groupRoot.dataset.contentLayoutGroup = `${drill.id}-${gi}`;
                if (gi > 0 && group.example) {
                    const exBox = document.createElement('div');
                    exBox.className = 'example-box example-text-layout p81-example';
                    exBox.append(buildExampleRow(group.example));
                    groupRoot.append(exBox);
                }
                group.cards.forEach((row) => {
                    const displayIndex = cardIndex;
                    cardIndex += 1;
                    const card = document.createElement('div');
                    card.className = 'drill-row p81-card';
                    const table = document.createElement('table');
                    table.className = 'recording-table p81-table';
                    const body = document.createElement('tbody');
                    table.append(body);

                    const tr = document.createElement('tr');
                    tr.dataset.row = row.id;
                    const number = document.createElement('td');
                    number.className = 'drill-number-cell';
                    number.textContent = `${displayIndex + 1}.`;

                    const cue = document.createElement('td');
                    cue.className = 'prompt-label drill-cue-cell';
                    const longCue = document.createElement('span');
                    longCue.className = 'p81-cue-words';
                    appendDrillCueWithVocabTooltip(longCue, row);
                    cue.append(longCue);

                    const controlsCell = document.createElement('td');
                    controlsCell.className = 'p81-controls';
                    const controls = document.createElement('div');
                    controls.className = 'recording-controls';
                    const actions = document.createElement('div');
                    actions.className = 'recording-actions';
                    const recordLabel = row.id.replace(/^p85-d(\d+)-(\d+)$/, 'Drill $1-$2');
                    const listen = button('drill-listen-btn', `Play model answer for ${recordLabel}`, 'speaker2', () => speak(modelText(row), listen));
                    listen.dataset.audioRole = 'listen';
                    const record = button('drill-record-btn', `Record ${recordLabel}`, 'mic', () => recordAnswer(view));
                    record.dataset.audioRole = 'record';
                    record.dataset.key = row.id;
                    actions.append(listen, record);

                    const resultWrap = document.createElement('span');
                    resultWrap.className = 'recording-result';
                    const mainRow = document.createElement('div');
                    mainRow.className = 'result-main-row';
                    const result = document.createElement('span');
                    result.className = 'result-text not-recorded-yet';
                    result.setAttribute('aria-live', 'polite');
                    result.textContent = '… Not yet';
                    const replay = button('play-recording-btn', `Play recorded answer for ${recordLabel}`, 'playCircle', () => playRecorded(view));
                    replay.disabled = true;
                    replay.hidden = true;
                    const sttActions = document.createElement('span');
                    sttActions.className = 'stt-result-actions';
                    sttActions.append(replay);
                    const subRow = document.createElement('div');
                    subRow.className = 'result-sub-row';
                    subRow.hidden = true;
                    mainRow.append(sttActions, result);
                    resultWrap.append(mainRow, subRow);
                    controls.append(actions, resultWrap);
                    controlsCell.append(controls);
                    tr.append(number, cue, controlsCell);
                    body.append(tr);

                    const view = { row, listen, record, result, subRow, replay, audioUrl: null };
                    const previous = saved.get(row.id);
                    if (previous) {
                        view.audioUrl = previous.url;
                        replay.hidden = !previous.url;
                        replay.disabled = !previous.url;
                        showResult(view, previous.raw, previous.state);
                    }
                    drillViews.set(row.id, view);
                    card.append(table);
                    groupRoot.append(card);
                });
                root.append(groupRoot);
            });
        }
        mountCopyAreas85();
    }

    const COPY85_HEADERS = [
        'Practice 8.5 — Drill 1: Irregular Verbs — Polite to Informal',
        'Practice 8.5 — Drill 2: Ichidan-Verbs — Polite to Informal',
        'Practice 8.5 — Drill 3: Godan-Verbs — Polite to Informal'
    ];

    function getCopy85Date() {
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

    function entriesFor85(si) {
        const entries = [];
        const drill = drillConfigs[si];
        if (!drill) return entries;
        drillCards(drill).forEach((row, index) => {
            const entry = saved.get(row.id);
            const raw = entry?.raw;
            if (typeof raw !== 'string' || !raw.trim()) return;
            const status = entry.state;
            const mark = status === 'accepted' ? '✅ ' : status === 'incomplete' ? '👣 ' : status === 'mismatch' ? '🔥 ' : '';
            const copyRaw = status === 'mismatch'
                ? copyRawWithMissingMarkers(raw, findDiff(raw, candidatesForRow(row)))
                : raw;
            entries.push((index + 1) + '. ' + mark + copyRaw);
        });
        return entries;
    }

    function buildCumulativeCopyText85(targetSi, dateOverride) {
        const dateStr = dateOverride || getCopy85Date();
        const blocks = [];
        for (let i = 0; i <= targetSi; i += 1) {
            const entries = entriesFor85(i);
            if (!entries.length) continue;
            blocks.push(COPY85_HEADERS[i] + ' — ' + dateStr + '\n' + entries.join('\n'));
        }
        return blocks.join('\n\n');
    }

    function updateCopyButtons85() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const hasOwn = entriesFor85(si).length > 0;
            const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
            const btn = area?.querySelector('.p82-copy-button');
            if (!btn) continue;
            btn.disabled = Boolean(recordingSession || preparing) || !hasOwn;
            btn.style.setProperty('cursor', btn.disabled ? 'default' : 'pointer', 'important');
        }
    }

    function mountCopyAreas85() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const group = document.getElementById(drillConfigs[si].containerId);
            if (!group) continue;
            const cards = group.querySelectorAll(':scope > .p85-drill-cue-group > .drill-row');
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
                    if (recordingSession || preparing) return;
                    const copyText = buildCumulativeCopyText85(si);
                    if (!copyText) return;
                    const labelSpan = btn.querySelector('span');
                    try {
                        await navigator.clipboard.writeText(copyText);
                        if (labelSpan) labelSpan.textContent = 'Copied';
                        clearTimeout(timer);
                        timer = setTimeout(() => {
                            if (labelSpan) labelSpan.textContent = 'Copy my sentences';
                        }, 2000);
                    } catch (_) {
                        // Do not change label on failure
                    }
                });
                area.append(btn, help);
            }
            group.querySelectorAll(':scope > .p82-copy-area[data-drill-index="' + si + '"]').forEach(other => {
                if (other !== area) other.remove();
            });
            if (lastCard.nextElementSibling !== area) lastCard.after(area);
        }
        updateCopyButtons85();
    }

    function initSettings() {
        const scriptCtrl = $('#scriptModeControl');
        if (scriptCtrl) {
            scriptCtrl.addEventListener('click', event => {
                const buttonElement = event.target.closest('button[data-value]');
                if (!buttonElement || recordingSession || preparing || buttonElement.dataset.value === scriptMode) return;
                stopPlayback();
                scriptMode = buttonElement.dataset.value;
                scriptCtrl.querySelectorAll('button[data-value]').forEach(btn => {
                    const selected = btn === buttonElement;
                    btn.classList.toggle('is-selected', selected);
                    btn.setAttribute('aria-pressed', String(selected));
                });
                renderExample();
                renderDrill();
            });
        }

        const scriptItem = scriptCtrl?.closest('.control-item');
        if (scriptItem && !$('#speechStyleControl')) {
            const item = document.createElement('div');
            item.className = 'control-item';
            const control = document.createElement('div');
            control.id = 'speechStyleControl';
            control.className = 'segmented-control';
            control.setAttribute('role', 'group');
            control.setAttribute('aria-label', 'Speech style');

            [
                ['formal', 'buildingFilled', 'Formal', 'Polite speech for work or unfamiliar people.', true],
                ['informal', 'editLineHorizontal3Filled', 'Informal', 'Plain forms used in writing.', false],
                ['casual', 'homeFilled', 'Casual', 'Relaxed speech with family and friends.', true]
            ].forEach(([value, iconName, label, tip, unavailable]) => {
                const buttonElement = document.createElement('button');
                buttonElement.type = 'button';
                buttonElement.className = `segmented-option custom-tip-wrap${unavailable ? ' practice85-speech-style-unavailable' : ' is-selected'}`;
                buttonElement.dataset.value = value;
                buttonElement.setAttribute('aria-pressed', String(!unavailable));
                if (unavailable) {
                    buttonElement.disabled = true;
                    buttonElement.setAttribute('aria-disabled', 'true');
                }
                if (window.FluentIcons?.create) {
                    buttonElement.append(window.FluentIcons.create(iconName, 24, 'p82-setting-icon', 'filled'));
                }
                buttonElement.append(document.createTextNode(label));
                const tipElement = document.createElement('span');
                tipElement.className = 'custom-tip-box';
                tipElement.textContent = tip;
                buttonElement.append(tipElement);
                control.append(buttonElement);
            });
            item.append(control);
            scriptItem.after(item);
        }

        [
            ['#toggleRecordMode', '#labelAutoRecord', on => { manual = !on; }],
            ['#togglePlaybackMode', '#labelAutoPlay', on => { autoplay = on; }]
        ].forEach(([inputSel, labelSel, onChange]) => {
            const input = $(inputSel);
            if (!input) return;
            input.checked = true;
            onChange(true);
            input.addEventListener('change', () => {
                onChange(input.checked);
                $(labelSel)?.classList.toggle('active-mode', input.checked);
                $(labelSel)?.classList.toggle('inactive-mode', !input.checked);
            });
        });

        window.DrillTooltips?.initGuideTooltips({
            selector: '.practice82-page .p82-guide-tip-wrap',
            ignoreSelector: '#p82SttGuideBtn, #p82SttGuideClose'
        });
    }

    function initVoices() {
        const select = $('#voiceSelect');
        if (!select || !window.speechSynthesis) return;
        const fill = () => {
            const current = select.value;
            select.replaceChildren();
            for (const voice of window.speechSynthesis.getVoices().filter(item => /^ja(?:-|$)/i.test(item.lang))) {
                const option = document.createElement('option');
                option.value = voice.voiceURI;
                option.textContent = `${voice.name} (${voice.lang})`;
                option._voice = voice;
                select.append(option);
            }
            if ([...select.options].some(option => option.value === current)) select.value = current;
        };
        fill();
        window.speechSynthesis.addEventListener?.('voiceschanged', fill);
        window.speechSynthesis.onvoiceschanged = fill;
    }

    renderExample();
    document.querySelectorAll('.info-panel-desc').forEach(desc => {
        if (!desc.querySelector('.p82-lightbulb-icon')) desc.prepend(createLightbulbIcon());
    });
    renderDrill();
    initSettings();
    initVoices();
})();
