(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            exampleRootId: 'p91Example',
            containerId: 'drill1Container',
            examples: [
                { id: 'p91-ex1-q', role: 'Q', tips: [['きのう', 'yesterday'], ['ゆき', 'snow']], long: 'きのうは、ゆきでしたか。', informal: 'きのうは、ゆきだったか？', casual: 'きのう、ゆきだった？' },
                { id: 'p91-ex1-y', role: 'A', answer: 'yes', long: 'はい、ゆきでした。', informal: 'ゆきだった。', casual: 'うん、ゆきだったよ。' },
                { id: 'p91-ex1-n', role: 'A', answer: 'no', long: 'いいえ、ゆきじゃなかったです。', informal: 'ゆきじゃなかった。', casual: 'ううん、ゆきじゃなかったよ。' }
            ],
            cards: [
                [
                    { id: 'p91-d1-1-q', role: 'Q', tips: [['先しゅう', 'last week'], ['くもり', 'cloudy']], long: '先しゅうは、くもりでしたか。', informal: '先しゅうは、くもりだったか？', casual: '先しゅう、くもりだった？' },
                    { id: 'p91-d1-1-y', role: 'Y', long: 'はい、くもりでした。', informal: 'くもりだった。', casual: 'うん、くもりだったよ。' },
                    { id: 'p91-d1-1-n', role: 'N', long: 'いいえ、くもりじゃなかったです。', informal: 'くもりじゃなかった。', casual: 'ううん、くもりじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d1-2-q', role: 'Q', tips: [['よる', 'night'], ['コンサート', 'concert']], long: 'よるは、コンサートでしたか。', informal: 'よるは、コンサートだったか？', casual: 'よる、コンサートだった？' },
                    { id: 'p91-d1-2-y', role: 'Y', long: 'はい、コンサートでした。', informal: 'コンサートだった。', casual: 'うん、コンサートだったよ。' },
                    { id: 'p91-d1-2-n', role: 'N', long: 'いいえ、コンサートじゃなかったです。', informal: 'コンサートじゃなかった。', casual: 'ううん、コンサートじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d1-3-q', role: 'Q', tips: [['おととい', 'day before yesterday'], ['火曜日', 'Tuesday']], long: 'おとといは、火曜日でしたか。', informal: 'おとといは、火曜日だったか？', casual: 'おととい、火曜日だった？' },
                    { id: 'p91-d1-3-y', role: 'Y', long: 'はい、火曜日でした。', informal: '火曜日だった。', casual: 'うん、火曜日だったよ。' },
                    { id: 'p91-d1-3-n', role: 'N', long: 'いいえ、火曜日じゃなかったです。', informal: '火曜日じゃなかった。', casual: 'ううん、火曜日じゃなかったよ。' }
                ],
                [
                    { id: 'p91-d1-4-q', role: 'Q', tips: [['それ', 'that'], ['おみやげ', 'souvenir']], long: 'それは、おみやげでしたか。', informal: 'それは、おみやげだったか？', casual: 'それ、おみやげだった？' },
                    { id: 'p91-d1-4-y', role: 'Y', long: 'はい、おみやげでした。', informal: 'おみやげだった。', casual: 'うん、おみやげだったよ。' },
                    { id: 'p91-d1-4-n', role: 'N', long: 'いいえ、おみやげじゃなかったです。', informal: 'おみやげじゃなかった。', casual: 'ううん、おみやげじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d1-5-q', role: 'Q', tips: [['これ', 'this'], ['くすり', 'medicine']], long: 'これは、くすりでしたか。', informal: 'これは、くすりだったか？', casual: 'これ、くすりだった？' },
                    { id: 'p91-d1-5-y', role: 'Y', long: 'はい、くすりでした。', informal: 'くすりだった。', casual: 'うん、くすりだったよ。' },
                    { id: 'p91-d1-5-n', role: 'N', long: 'いいえ、くすりじゃなかったです。', informal: 'くすりじゃなかった。', casual: 'ううん、くすりじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d1-6-q', role: 'Q', tips: [['あそこ', 'over there'], ['ホテル', 'hotel']], long: 'あそこは、ホテルでしたか。', informal: 'あそこは、ホテルだったか？', casual: 'あそこ、ホテルだった？' },
                    { id: 'p91-d1-6-y', role: 'Y', long: 'はい、ホテルでした。', informal: 'ホテルだった。', casual: 'うん、ホテルだったよ。' },
                    { id: 'p91-d1-6-n', role: 'N', long: 'いいえ、ホテルじゃなかったです。', informal: 'ホテルじゃなかった。', casual: 'ううん、ホテルじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d1-7-q', role: 'Q', tips: [['いとこ', 'cousin'], ['学生', 'student']], long: 'いとこは、学生でしたか。', informal: 'いとこは、学生だったか？', casual: 'いとこ、学生だった？' },
                    { id: 'p91-d1-7-y', role: 'Y', long: 'はい、学生でした。', informal: '学生だった。', casual: 'うん、学生だったよ。' },
                    { id: 'p91-d1-7-n', role: 'N', long: 'いいえ、学生じゃなかったです。', informal: '学生じゃなかった。', casual: 'ううん、学生じゃなかったよ。' }
                ]
            ]
        },
        {
            id: 'drill2',
            exampleRootId: 'p91Example2',
            containerId: 'drill2Container',
            examples: [
                { id: 'p91-ex2-q', role: 'Q', tips: [['先月', 'last month'], ['ひま', 'free']], long: '先月は、ひまでしたか。', informal: '先月は、ひまだったか？', casual: '先月、ひまだった？' },
                { id: 'p91-ex2-y', role: 'A', answer: 'yes', long: 'はい、ひまでした。', informal: 'ひまだった。', casual: 'うん、ひまだったよ。' },
                { id: 'p91-ex2-n', role: 'A', answer: 'no', long: 'いいえ、ひまじゃなかったです。', informal: 'ひまじゃなかった。', casual: 'ううん、ひまじゃなかったよ。' }
            ],
            cards: [
                [
                    { id: 'p91-d2-1-q', role: 'Q', tips: [['お父さん', 'father'], ['げんき', 'healthy']], long: 'お父さんは、げんきでしたか。', informal: 'お父さんは、げんきだったか？', casual: 'お父さん、げんきだった？' },
                    { id: 'p91-d2-1-y', role: 'Y', long: 'はい、げんきでした。', informal: 'げんきだった。', casual: 'うん、げんきだったよ。' },
                    { id: 'p91-d2-1-n', role: 'N', long: 'いいえ、げんきじゃなかったです。', informal: 'げんきじゃなかった。', casual: 'ううん、げんきじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d2-2-q', role: 'Q', tips: [['へや', 'room'], ['きれい', 'clean']], long: 'へやは、きれいでしたか。', informal: 'へやは、きれいだったか？', casual: 'へや、きれいだった？' },
                    { id: 'p91-d2-2-y', role: 'Y', long: 'はい、きれいでした。', informal: 'きれいだった。', casual: 'うん、きれいだったよ。' },
                    { id: 'p91-d2-2-n', role: 'N', long: 'いいえ、きれいじゃなかったです。', informal: 'きれいじゃなかった。', casual: 'ううん、きれいじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d2-3-q', role: 'Q', tips: [['アルバイト', 'part-time job'], ['たいへん', 'tough']], long: 'アルバイトは、たいへんでしたか。', informal: 'アルバイトは、たいへんだったか？', casual: 'アルバイト、たいへんだった？' },
                    { id: 'p91-d2-3-y', role: 'Y', long: 'はい、たいへんでした。', informal: 'たいへんだった。', casual: 'うん、たいへんだったよ。' },
                    { id: 'p91-d2-3-n', role: 'N', long: 'いいえ、たいへんじゃなかったです。', informal: 'たいへんじゃなかった。', casual: 'ううん、たいへんじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d2-4-q', role: 'Q', tips: [['おにいちゃん', 'older brother'], ['いじわる', 'mean']], long: 'おにいちゃんは、いじわるでしたか。', informal: 'おにいちゃんは、いじわるだったか？', casual: 'おにいちゃん、いじわるだった？' },
                    { id: 'p91-d2-4-y', role: 'Y', long: 'はい、いじわるでした。', informal: 'いじわるだった。', casual: 'うん、いじわるだったよ。' },
                    { id: 'p91-d2-4-n', role: 'N', long: 'いいえ、いじわるじゃなかったです。', informal: 'いじわるじゃなかった。', casual: 'ううん、いじわるじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d2-5-q', role: 'Q', tips: [['うた', 'song'], ['じょうず', 'good at']], long: 'うたが、じょうずでしたか。', informal: 'うたが、じょうずだったか？', casual: 'うた、じょうずだった？' },
                    { id: 'p91-d2-5-y', role: 'Y', long: 'はい、じょうずでした。', informal: 'じょうずだった。', casual: 'うん、じょうずだったよ。' },
                    { id: 'p91-d2-5-n', role: 'N', long: 'いいえ、じょうずじゃなかったです。', informal: 'じょうずじゃなかった。', casual: 'ううん、じょうずじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d2-6-q', role: 'Q', tips: [['かんじ', 'kanji'], ['へた', 'poor at']], long: 'かんじが、へたでしたか。', informal: 'かんじが、へただったか？', casual: 'かんじ、へただった？' },
                    { id: 'p91-d2-6-y', role: 'Y', long: 'はい、へたでした。', informal: 'へただった。', casual: 'うん、へただったよ。' },
                    { id: 'p91-d2-6-n', role: 'N', long: 'いいえ、へたじゃなかったです。', informal: 'へたじゃなかった。', casual: 'ううん、へたじゃなかったよ。' }
                ],
                [
                    { id: 'p91-d2-7-q', role: 'Q', tips: [['アイスクリーム', 'ice cream'], ['だいすき', 'love']], long: 'アイスクリームが、だいすきでしたか。', informal: 'アイスクリームが、だいすきだったか？', casual: 'アイスクリーム、だいすきだった？' },
                    { id: 'p91-d2-7-y', role: 'Y', long: 'はい、だいすきでした。', informal: 'だいすきだった。', casual: 'うん、だいすきだったよ。' },
                    { id: 'p91-d2-7-n', role: 'N', long: 'いいえ、だいすきじゃなかったです。', informal: 'だいすきじゃなかった。', casual: 'ううん、だいすきじゃなかったよ。' }
                ]
            ]
        },
        {
            id: 'drill3',
            exampleRootId: 'p91Example3',
            containerId: 'drill3Container',
            examples: [
                { id: 'p91-ex3-q', role: 'Q', tips: [['パン', 'bread'], ['おいしい', 'delicious']], long: 'パンは、おいしかったですか。', informal: 'パンは、おいしかったか？', casual: 'パン、おいしかった？' },
                { id: 'p91-ex3-y', role: 'A', answer: 'yes', long: 'はい、おいしかったです。', informal: 'おいしかった。', casual: 'うん、おいしかったよ。' },
                { id: 'p91-ex3-n', role: 'A', answer: 'no', long: 'いいえ、おいしくなかったです。', informal: 'おいしくなかった。', casual: 'ううん、おいしくなかったよ。' }
            ],
            cards: [
                [
                    { id: 'p91-d3-1-q', role: 'Q', tips: [['天気', 'weather'], ['いい', 'good']], long: '天気は、よかったですか。', informal: '天気は、よかったか？', casual: '天気、よかった？' },
                    { id: 'p91-d3-1-y', role: 'Y', long: 'はい、よかったです。', informal: 'よかった。', casual: 'うん、よかったよ。' },
                    { id: 'p91-d3-1-n', role: 'N', long: 'いいえ、よくなかったです。', informal: 'よくなかった。', casual: 'ううん、よくなかったよ。' }
                ],
                [
                    { id: 'p91-d3-2-q', role: 'Q', tips: [['仕事', 'work'], ['むずかしい', 'difficult']], long: '仕事は、むずかしかったですか。', informal: '仕事は、むずかしかったか？', casual: '仕事、むずかしかった？' },
                    { id: 'p91-d3-2-y', role: 'Y', long: 'はい、むずかしかったです。', informal: 'むずかしかった。', casual: 'うん、むずかしかったよ。' },
                    { id: 'p91-d3-2-n', role: 'N', long: 'いいえ、むずかしくなかったです。', informal: 'むずかしくなかった。', casual: 'ううん、むずかしくなかったよ。' }
                ],
                [
                    { id: 'p91-d3-3-q', role: 'Q', tips: [['そのかばん', 'that bag'], ['くろい', 'black']], long: 'そのかばんは、くろかったですか。', informal: 'そのかばんは、くろかったか？', casual: 'そのかばん、くろかった？' },
                    { id: 'p91-d3-3-y', role: 'Y', long: 'はい、くろかったです。', informal: 'くろかった。', casual: 'うん、くろかったよ。' },
                    { id: 'p91-d3-3-n', role: 'N', long: 'いいえ、くろくなかったです。', informal: 'くろくなかった。', casual: 'ううん、くろくなかったよ。' }
                ],
                [
                    { id: 'p91-d3-4-q', role: 'Q', tips: [['おばあちゃん', 'grandmother'], ['わかい', 'young']], long: 'おばあちゃんは、わかかったですか。', informal: 'おばあちゃんは、わかかったか？', casual: 'おばあちゃん、わかかった？' },
                    { id: 'p91-d3-4-y', role: 'Y', long: 'はい、わかかったです。', informal: 'わかかった。', casual: 'うん、わかかったよ。' },
                    { id: 'p91-d3-4-n', role: 'N', long: 'いいえ、わかくなかったです。', informal: 'わかくなかった。', casual: 'ううん、わかくなかったよ。' }
                ],
                [
                    { id: 'p91-d3-5-q', role: 'Q', tips: [['コーヒー', 'coffee'], ['あつい', 'hot']], long: 'コーヒーは、あつかったですか。', informal: 'コーヒーは、あつかったか？', casual: 'コーヒー、あつかった？' },
                    { id: 'p91-d3-5-y', role: 'Y', long: 'はい、あつかったです。', informal: 'あつかった。', casual: 'うん、あつかったよ。' },
                    { id: 'p91-d3-5-n', role: 'N', long: 'いいえ、あつくなかったです。', informal: 'あつくなかった。', casual: 'ううん、あつくなかったよ。' }
                ],
                [
                    { id: 'p91-d3-6-q', role: 'Q', tips: [['一人', 'alone'], ['さびしい', 'lonely']], long: '一人は、さびしかったですか。', informal: '一人は、さびしかったか？', casual: '一人、さびしかった？' },
                    { id: 'p91-d3-6-y', role: 'Y', long: 'はい、さびしかったです。', informal: 'さびしかった。', casual: 'うん、さびしかったよ。' },
                    { id: 'p91-d3-6-n', role: 'N', long: 'いいえ、さびしくなかったです。', informal: 'さびしくなかった。', casual: 'ううん、さびしくなかったよ。' }
                ],
                [
                    { id: 'p91-d3-7-q', role: 'Q', tips: [['その人', 'that person'], ['かっこいい', 'good-looking']], long: 'その人は、かっこよかったですか。', informal: 'その人は、かっこよかったか？', casual: 'その人、かっこよかった？' },
                    { id: 'p91-d3-7-y', role: 'Y', long: 'はい、かっこよかったです。', informal: 'かっこよかった。', casual: 'うん、かっこよかったよ。' },
                    { id: 'p91-d3-7-n', role: 'N', long: 'いいえ、かっこよくなかったです。', informal: 'かっこよくなかった。', casual: 'ううん、かっこよくなかったよ。' }
                ]
            ]
        }
    ];
    const kanjiMap = [
        ['せんしゅう', '先しゅう'], ['かようび', '火曜日'], ['がくせい', '学生'],
        ['せんげつ', '先月'], ['おとうさん', 'お父さん'], ['てんき', '天気'],
        ['しごと', '仕事'], ['ひとり', '一人'], ['ひと', '人']
    ];
    const answerReadingMap = [
        ['昨日', 'きのう'], ['雪', 'ゆき'], ['先週', 'せんしゅう'],
        ['曇り', 'くもり'], ['夜', 'よる'], ['お土産', 'おみやげ'],
        ['薬', 'くすり'], ['従兄弟', 'いとこ'], ['歌', 'うた'],
        ['上手', 'じょうず'], ['漢字', 'かんじ'], ['下手', 'へた'],
        ['暇', 'ひま'], ['元気', 'げんき'], ['部屋', 'へや'],
        ['綺麗', 'きれい'], ['大好き', 'だいすき'], ['大変', 'たいへん'],
        ['お兄ちゃん', 'おにいちゃん'], ['意地悪', 'いじわる'], ['美味しい', 'おいしい'],
        ['良かった', 'よかった'], ['良くなかった', 'よくなかった'], ['難しい', 'むずかしい'],
        ['難しかった', 'むずかしかった'], ['難しくなかった', 'むずかしくなかった'],
        ['黒い', 'くろい'], ['黒かった', 'くろかった'], ['黒くなかった', 'くろくなかった'],
        ['若い', 'わかい'], ['若かった', 'わかかった'], ['若くなかった', 'わかくなかった'],
        ['暑い', 'あつい'], ['暑かった', 'あつかった'], ['暑くなかった', 'あつくなかった'],
        ['熱い', 'あつい'], ['熱かった', 'あつかった'], ['熱くなかった', 'あつくなかった'],
        ['寂しい', 'さびしい'], ['寂しかった', 'さびしかった'], ['寂しくなかった', 'さびしくなかった'],
        ['格好いい', 'かっこいい'], ['格好よかった', 'かっこよかった'], ['格好よくなかった', 'かっこよくなかった']
    ];
    const $ = (selector, root = document) => root.querySelector(selector);
    let scriptMode = 'kanji';
    let speechStyle = 'casual';
    let hintMode = 'hover';
    let manual = false;
    let autoplay = true;
    let activeUtterance = null;
    let activeExButton = null;
    let recordingSession = null;
    let preparing = false;
    let playingAudio = null;
    const saved = new Map();
    const drillViews = new Map();

    const TRANSLATION_STORAGE_KEY = 'october2026.translationLanguage';
    const TRANSLATION_LANGUAGES = [
        { id: 'en', label: 'English' },
        { id: 'de', label: 'Deutsch' },
        { id: 'it', label: 'Italiano' },
        { id: 'fr', label: 'Français' },
        { id: 'es', label: 'Español' }
    ];
    let translationLanguage = 'en';
    const translationControls = new Set();
    const translationEligible = new Set();

    const P91_TRANSLATIONS = {
        'p91-ex1-q': { en: 'Was it snowy yesterday?', de: 'Hat es gestern geschneit?', it: 'Ieri c’era neve?', fr: 'Il a neigé hier ?', es: '¿Nevó ayer?' },
        'p91-ex1-y': { en: 'Yeah, it was snowy.', de: 'Ja, es hat geschneit.', it: 'Sì, c’era neve.', fr: 'Oui, il a neigé.', es: 'Sí, nevó.' },
        'p91-ex1-n': { en: 'No, it was not snowy.', de: 'Nein, es hat nicht geschneit.', it: 'No, non c’era neve.', fr: 'Non, il n’a pas neigé.', es: 'No, no nevó.' },
        'p91-d1-1-q': { en: 'Was it cloudy last week?', de: 'War es letzte Woche bewölkt?', it: 'Era nuvoloso la settimana scorsa?', fr: 'Il faisait nuageux la semaine dernière ?', es: '¿Estuvo nublado la semana pasada?' },
        'p91-d1-1-y': { en: 'Yeah, it was cloudy.', de: 'Ja, es war bewölkt.', it: 'Sì, era nuvoloso.', fr: 'Oui, il faisait nuageux.', es: 'Sí, estuvo nublado.' },
        'p91-d1-1-n': { en: 'No, it was not cloudy.', de: 'Nein, es war nicht bewölkt.', it: 'No, non era nuvoloso.', fr: 'Non, il ne faisait pas nuageux.', es: 'No, no estuvo nublado.' },
        'p91-d1-2-q': { en: 'Was there a concert at night?', de: 'Gab es abends ein Konzert?', it: 'C’era un concerto di sera?', fr: 'Il y avait un concert le soir ?', es: '¿Hubo un concierto por la noche?' },
        'p91-d1-2-y': { en: 'Yeah, it was a concert.', de: 'Ja, es war ein Konzert.', it: 'Sì, era un concerto.', fr: 'Oui, c’était un concert.', es: 'Sí, fue un concierto.' },
        'p91-d1-2-n': { en: 'No, it was not a concert.', de: 'Nein, es war kein Konzert.', it: 'No, non era un concerto.', fr: 'Non, ce n’était pas un concert.', es: 'No, no fue un concierto.' },
        'p91-d1-3-q': { en: 'Was the day before yesterday Tuesday?', de: 'War vorgestern Dienstag?', it: 'L’altro ieri era martedì?', fr: 'Avant-hier, c’était mardi ?', es: '¿Anteayer fue martes?' },
        'p91-d1-3-y': { en: 'Yeah, it was Tuesday.', de: 'Ja, es war Dienstag.', it: 'Sì, era martedì.', fr: 'Oui, c’était mardi.', es: 'Sí, fue martes.' },
        'p91-d1-3-n': { en: 'No, it was not Tuesday.', de: 'Nein, es war nicht Dienstag.', it: 'No, non era martedì.', fr: 'Non, ce n’était pas mardi.', es: 'No, no fue martes.' },
        'p91-d1-4-q': { en: 'Was that a souvenir?', de: 'War das ein Souvenir?', it: 'Quello era un souvenir?', fr: 'C’était un souvenir ?', es: '¿Eso era un recuerdo?' },
        'p91-d1-4-y': { en: 'Yeah, it was a souvenir.', de: 'Ja, es war ein Souvenir.', it: 'Sì, era un souvenir.', fr: 'Oui, c’était un souvenir.', es: 'Sí, era un recuerdo.' },
        'p91-d1-4-n': { en: 'No, it was not a souvenir.', de: 'Nein, es war kein Souvenir.', it: 'No, non era un souvenir.', fr: 'Non, ce n’était pas un souvenir.', es: 'No, no era un recuerdo.' },
        'p91-d1-5-q': { en: 'Was this medicine?', de: 'War das Medizin?', it: 'Questa era medicina?', fr: 'C’était un médicament ?', es: '¿Esto era medicina?' },
        'p91-d1-5-y': { en: 'Yeah, it was medicine.', de: 'Ja, es war Medizin.', it: 'Sì, era medicina.', fr: 'Oui, c’était un médicament.', es: 'Sí, era medicina.' },
        'p91-d1-5-n': { en: 'No, it was not medicine.', de: 'Nein, es war keine Medizin.', it: 'No, non era medicina.', fr: 'Non, ce n’était pas un médicament.', es: 'No, no era medicina.' },
        'p91-d1-6-q': { en: 'Was that place over there a hotel?', de: 'War das dort drüben ein Hotel?', it: 'Quello laggiù era un hotel?', fr: 'Là-bas, c’était un hôtel ?', es: '¿Aquello de allí era un hotel?' },
        'p91-d1-6-y': { en: 'Yeah, it was a hotel.', de: 'Ja, es war ein Hotel.', it: 'Sì, era un hotel.', fr: 'Oui, c’était un hôtel.', es: 'Sí, era un hotel.' },
        'p91-d1-6-n': { en: 'No, it was not a hotel.', de: 'Nein, es war kein Hotel.', it: 'No, non era un hotel.', fr: 'Non, ce n’était pas un hôtel.', es: 'No, no era un hotel.' },
        'p91-d1-7-q': { en: 'Was your cousin a student?', de: 'War dein Cousin Student?', it: 'Tuo cugino era studente?', fr: 'Ton cousin était étudiant ?', es: '¿Tu primo era estudiante?' },
        'p91-d1-7-y': { en: 'Yeah, they were a student.', de: 'Ja, er/sie war Student.', it: 'Sì, era studente.', fr: 'Oui, il/elle était étudiant.', es: 'Sí, era estudiante.' },
        'p91-d1-7-n': { en: 'No, they were not a student.', de: 'Nein, er/sie war kein Student.', it: 'No, non era studente.', fr: 'Non, il/elle n’était pas étudiant.', es: 'No, no era estudiante.' },
        'p91-ex2-q': { en: 'Were you free last month?', de: 'Hattest du letzten Monat frei?', it: 'Eri libero il mese scorso?', fr: 'Tu étais libre le mois dernier ?', es: '¿Estuviste libre el mes pasado?' },
        'p91-ex2-y': { en: 'Yeah, I was free.', de: 'Ja, ich hatte frei.', it: 'Sì, ero libero.', fr: 'Oui, j’étais libre.', es: 'Sí, estuve libre.' },
        'p91-ex2-n': { en: 'No, I was not free.', de: 'Nein, ich hatte nicht frei.', it: 'No, non ero libero.', fr: 'Non, je n’étais pas libre.', es: 'No, no estuve libre.' },
        'p91-d2-1-q': { en: 'Was your father well?', de: 'Ging es deinem Vater gut?', it: 'Tuo padre stava bene?', fr: 'Ton père allait bien ?', es: '¿Tu padre estaba bien?' },
        'p91-d2-1-y': { en: 'Yeah, he was well.', de: 'Ja, es ging ihm gut.', it: 'Sì, stava bene.', fr: 'Oui, il allait bien.', es: 'Sí, estaba bien.' },
        'p91-d2-1-n': { en: 'No, he was not well.', de: 'Nein, es ging ihm nicht gut.', it: 'No, non stava bene.', fr: 'Non, il n’allait pas bien.', es: 'No, no estaba bien.' },
        'p91-d2-2-q': { en: 'Was the room clean?', de: 'War das Zimmer sauber?', it: 'La stanza era pulita?', fr: 'La chambre était propre ?', es: '¿La habitación estaba limpia?' },
        'p91-d2-2-y': { en: 'Yeah, it was clean.', de: 'Ja, es war sauber.', it: 'Sì, era pulita.', fr: 'Oui, elle était propre.', es: 'Sí, estaba limpia.' },
        'p91-d2-2-n': { en: 'No, it was not clean.', de: 'Nein, es war nicht sauber.', it: 'No, non era pulita.', fr: 'Non, elle n’était pas propre.', es: 'No, no estaba limpia.' },
        'p91-d2-3-q': { en: 'Was your part-time job tough?', de: 'War dein Nebenjob anstrengend?', it: 'Il lavoro part-time era duro?', fr: 'Ton petit boulot était dur ?', es: '¿Tu trabajo de medio tiempo era duro?' },
        'p91-d2-3-y': { en: 'Yeah, it was tough.', de: 'Ja, er war anstrengend.', it: 'Sì, era duro.', fr: 'Oui, c’était dur.', es: 'Sí, era duro.' },
        'p91-d2-3-n': { en: 'No, it was not tough.', de: 'Nein, er war nicht anstrengend.', it: 'No, non era duro.', fr: 'Non, ce n’était pas dur.', es: 'No, no era duro.' },
        'p91-d2-4-q': { en: 'Was your older brother mean?', de: 'War dein älterer Bruder gemein?', it: 'Tuo fratello maggiore era cattivo?', fr: 'Ton grand frère était méchant ?', es: '¿Tu hermano mayor era malo?' },
        'p91-d2-4-y': { en: 'Yeah, he was mean.', de: 'Ja, er war gemein.', it: 'Sì, era cattivo.', fr: 'Oui, il était méchant.', es: 'Sí, era malo.' },
        'p91-d2-4-n': { en: 'No, he was not mean.', de: 'Nein, er war nicht gemein.', it: 'No, non era cattivo.', fr: 'Non, il n’était pas méchant.', es: 'No, no era malo.' },
        'p91-d2-5-q': { en: 'Were you good at singing?', de: 'Warst du gut im Singen?', it: 'Eri bravo a cantare?', fr: 'Tu chantais bien ?', es: '¿Eras bueno cantando?' },
        'p91-d2-5-y': { en: 'Yeah, I was good at it.', de: 'Ja, ich war gut darin.', it: 'Sì, ero bravo.', fr: 'Oui, j’étais bon.', es: 'Sí, era bueno.' },
        'p91-d2-5-n': { en: 'No, I was not good at it.', de: 'Nein, ich war nicht gut darin.', it: 'No, non ero bravo.', fr: 'Non, je n’étais pas bon.', es: 'No, no era bueno.' },
        'p91-d2-6-q': { en: 'Were you poor at kanji?', de: 'Warst du schlecht in Kanji?', it: 'Eri scarso con i kanji?', fr: 'Tu étais mauvais en kanji ?', es: '¿Eras malo con los kanji?' },
        'p91-d2-6-y': { en: 'Yeah, I was poor at it.', de: 'Ja, ich war schlecht darin.', it: 'Sì, ero scarso.', fr: 'Oui, j’étais mauvais.', es: 'Sí, era malo.' },
        'p91-d2-6-n': { en: 'No, I was not poor at it.', de: 'Nein, ich war nicht schlecht darin.', it: 'No, non ero scarso.', fr: 'Non, je n’étais pas mauvais.', es: 'No, no era malo.' },
        'p91-d2-7-q': { en: 'Did you love ice cream?', de: 'Mochtest du Eis sehr?', it: 'Ti piaceva molto il gelato?', fr: 'Tu adorais la glace ?', es: '¿Te encantaba el helado?' },
        'p91-d2-7-y': { en: 'Yeah, I loved it.', de: 'Ja, ich mochte es sehr.', it: 'Sì, mi piaceva molto.', fr: 'Oui, j’adorais ça.', es: 'Sí, me encantaba.' },
        'p91-d2-7-n': { en: 'No, I did not love it.', de: 'Nein, ich mochte es nicht sehr.', it: 'No, non mi piaceva molto.', fr: 'Non, je n’adorais pas ça.', es: 'No, no me encantaba.' },
        'p91-ex3-q': { en: 'Was the bread delicious?', de: 'War das Brot lecker?', it: 'Il pane era buono?', fr: 'Le pain était bon ?', es: '¿El pan estaba rico?' },
        'p91-ex3-y': { en: 'Yeah, it was delicious.', de: 'Ja, es war lecker.', it: 'Sì, era buono.', fr: 'Oui, il était bon.', es: 'Sí, estaba rico.' },
        'p91-ex3-n': { en: 'No, it was not delicious.', de: 'Nein, es war nicht lecker.', it: 'No, non era buono.', fr: 'Non, il n’était pas bon.', es: 'No, no estaba rico.' },
        'p91-d3-1-q': { en: 'Was the weather good?', de: 'War das Wetter gut?', it: 'Il tempo era bello?', fr: 'Il faisait beau ?', es: '¿Hacía buen tiempo?' },
        'p91-d3-1-y': { en: 'Yeah, it was good.', de: 'Ja, es war gut.', it: 'Sì, era bello.', fr: 'Oui, il faisait beau.', es: 'Sí, hacía buen tiempo.' },
        'p91-d3-1-n': { en: 'No, it was not good.', de: 'Nein, es war nicht gut.', it: 'No, non era bello.', fr: 'Non, il ne faisait pas beau.', es: 'No, no hacía buen tiempo.' },
        'p91-d3-2-q': { en: 'Was work difficult?', de: 'War die Arbeit schwer?', it: 'Il lavoro era difficile?', fr: 'Le travail était difficile ?', es: '¿El trabajo era difícil?' },
        'p91-d3-2-y': { en: 'Yeah, it was difficult.', de: 'Ja, sie war schwer.', it: 'Sì, era difficile.', fr: 'Oui, c’était difficile.', es: 'Sí, era difícil.' },
        'p91-d3-2-n': { en: 'No, it was not difficult.', de: 'Nein, sie war nicht schwer.', it: 'No, non era difficile.', fr: 'Non, ce n’était pas difficile.', es: 'No, no era difícil.' },
        'p91-d3-3-q': { en: 'Was that bag black?', de: 'War diese Tasche schwarz?', it: 'Quella borsa era nera?', fr: 'Ce sac était noir ?', es: '¿Esa bolsa era negra?' },
        'p91-d3-3-y': { en: 'Yeah, it was black.', de: 'Ja, sie war schwarz.', it: 'Sì, era nera.', fr: 'Oui, il était noir.', es: 'Sí, era negra.' },
        'p91-d3-3-n': { en: 'No, it was not black.', de: 'Nein, sie war nicht schwarz.', it: 'No, non era nera.', fr: 'Non, il n’était pas noir.', es: 'No, no era negra.' },
        'p91-d3-4-q': { en: 'Was your grandmother young?', de: 'War deine Großmutter jung?', it: 'Tua nonna era giovane?', fr: 'Ta grand-mère était jeune ?', es: '¿Tu abuela era joven?' },
        'p91-d3-4-y': { en: 'Yeah, she was young.', de: 'Ja, sie war jung.', it: 'Sì, era giovane.', fr: 'Oui, elle était jeune.', es: 'Sí, era joven.' },
        'p91-d3-4-n': { en: 'No, she was not young.', de: 'Nein, sie war nicht jung.', it: 'No, non era giovane.', fr: 'Non, elle n’était pas jeune.', es: 'No, no era joven.' },
        'p91-d3-5-q': { en: 'Was the coffee hot?', de: 'War der Kaffee heiß?', it: 'Il caffè era caldo?', fr: 'Le café était chaud ?', es: '¿El café estaba caliente?' },
        'p91-d3-5-y': { en: 'Yeah, it was hot.', de: 'Ja, er war heiß.', it: 'Sì, era caldo.', fr: 'Oui, il était chaud.', es: 'Sí, estaba caliente.' },
        'p91-d3-5-n': { en: 'No, it was not hot.', de: 'Nein, er war nicht heiß.', it: 'No, non era caldo.', fr: 'Non, il n’était pas chaud.', es: 'No, no estaba caliente.' },
        'p91-d3-6-q': { en: 'Were you lonely alone?', de: 'Warst du allein einsam?', it: 'Eri solo/triste da solo?', fr: 'Tu te sentais seul(e) ?', es: '¿Te sentías solo?' },
        'p91-d3-6-y': { en: 'Yeah, I was lonely.', de: 'Ja, ich war einsam.', it: 'Sì, ero solo.', fr: 'Oui, je me sentais seul(e).', es: 'Sí, me sentía solo.' },
        'p91-d3-6-n': { en: 'No, I was not lonely.', de: 'Nein, ich war nicht einsam.', it: 'No, non ero solo.', fr: 'Non, je ne me sentais pas seul(e).', es: 'No, no me sentía solo.' },
        'p91-d3-7-q': { en: 'Was that person good-looking?', de: 'War diese Person gutaussehend?', it: 'Quella persona era attraente?', fr: 'Cette personne était belle ?', es: '¿Esa persona era atractiva?' },
        'p91-d3-7-y': { en: 'Yeah, they were good-looking.', de: 'Ja, er/sie war gutaussehend.', it: 'Sì, era attraente.', fr: 'Oui, il/elle était beau/belle.', es: 'Sí, era atractiva.' },
        'p91-d3-7-n': { en: 'No, they were not good-looking.', de: 'Nein, er/sie war nicht gutaussehend.', it: 'No, non era attraente.', fr: 'Non, il/elle n’était pas beau/belle.', es: 'No, no era atractiva.' }
    };

    function selectedTranslationLanguage() {
        try {
            const savedLang = localStorage.getItem(TRANSLATION_STORAGE_KEY);
            if (TRANSLATION_LANGUAGES.some(language => language.id === savedLang)) translationLanguage = savedLang;
        } catch (_) {}
        return translationLanguage;
    }

    function closeTranslationMenus(except = null) {
        translationControls.forEach(control => {
            if (control !== except) {
                control.menu.hidden = true;
                control.trigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    function refreshTranslationControls() {
        translationControls.forEach(control => control.refresh());
    }

    function createTranslationIcon() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.setAttribute('viewBox', '0 -960 960 960');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.classList.add('translation-icon', 'translation-icon-dictionary');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('fill', 'currentColor');
        path.setAttribute('d', 'M160-391h45l23-66h104l24 66h44l-97-258h-46l-97 258Zm81-103 38-107h2l38 107h-78Zm319-70v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-600q-38 0-73 9.5T560-564Zm0 220v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-380q-38 0-73 9t-67 27Zm0-110v-68q33-14 67.5-21t72.5-7q26 0 51 4t49 10v64q-24-9-48.5-13.5T700-490q-38 0-73 9.5T560-454ZM260-320q47 0 91.5 10.5T440-278v-394q-41-24-87-36t-93-12q-36 0-71.5 7T120-692v396q35-12 69.5-18t70.5-6Zm260 42q44-21 88.5-31.5T700-320q36 0 70.5 6t69.5 18v-396q-33-14-68.5-21t-71.5-7q-47 0-93 12t-87 36v394Zm-40 118q-48-38-104-59t-116-21q-42 0-82.5 11T100-198q-21 11-40.5-1T40-234v-482q0-11 5.5-21T62-752q46-24 96-36t102-12q58 0 113.5 15T480-740q51-30 106.5-45T700-800q52 0 102 12t96 36q11 5 16.5 15t5.5 21v482q0 23-19.5 35t-40.5 1q-37-20-77.5-31T700-240q-60 0-116 21t-104 59ZM280-499Z');
        svg.append(path);
        return svg;
    }

    function createTranslationControl(key, getText, visible = true) {
        const parent = node('span', 'translation-control notranslate');
        const host = node('span', 'tooltip-wrap translation-tooltip');
        const trigger = node('span', 'target-word translation-trigger');
        trigger.tabIndex = 0;
        trigger.setAttribute('role', 'button');
        trigger.setAttribute('aria-label', 'Translation');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.dataset.translationIcon = 'dictionary';
        const tipId = `p91-translation-tip-${++createTranslationControl.sequence}`;
        trigger.setAttribute('aria-describedby', tipId);
        trigger.append(createTranslationIcon());
        const tip = node('span', 'tooltip-tip');
        tip.id = tipId;
        tip.setAttribute('role', 'tooltip');
        host.append(trigger, tip);
        const menu = node('span', 'translation-language-menu');
        menu.hidden = true;
        menu.setAttribute('role', 'group');
        menu.setAttribute('aria-label', 'Translation language');
        let eligibilityKey = key;
        const refresh = () => {
            const language = TRANSLATION_LANGUAGES.find(item => item.id === selectedTranslationLanguage()) || TRANSLATION_LANGUAGES[0];
            tip.textContent = String(getText(language.id) || '');
            tip.setAttribute('lang', language.id);
            menu.querySelectorAll('button[data-language]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.language === language.id)));
            host.dataset.translationKey = eligibilityKey;
            parent.hidden = !visible && !translationEligible.has(eligibilityKey);
            window.DrillTooltips?.position(host, tip);
        };
        TRANSLATION_LANGUAGES.forEach(language => {
            const option = node('button', 'translation-language-option', language.label);
            option.type = 'button';
            option.dataset.language = language.id;
            option.dataset.keepPlayback = 'true';
            option.setAttribute('aria-pressed', 'false');
            option.addEventListener('click', event => {
                event.stopPropagation();
                if (recordingSession || preparing) return;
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
            if (recordingSession || preparing) {
                closeTranslationMenus();
                return;
            }
            const open = menu.hidden;
            closeTranslationMenus();
            menu.hidden = !open;
            trigger.setAttribute('aria-expanded', String(open));
        };
        trigger.addEventListener('click', toggleMenu);
        trigger.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                toggleMenu(event);
            } else if (event.key === 'Escape') {
                menu.hidden = true;
                trigger.setAttribute('aria-expanded', 'false');
            }
        });
        parent.append(host, menu);
        parent.setVisible = value => { visible = value; refresh(); };
        parent.setEligibilityKey = value => { eligibilityKey = value; refresh(); };
        parent.refresh = refresh;
        parent.menu = menu;
        parent.trigger = trigger;
        parent.setVisible(visible);
        translationControls.add(parent);
        return parent;
    }
    createTranslationControl.sequence = 0;

    function installTranslationMenuDismissal() {
        if (document.documentElement.dataset.translationDismissReady) return;
        document.documentElement.dataset.translationDismissReady = 'true';
        document.addEventListener('click', () => closeTranslationMenus());
        document.addEventListener('keydown', event => { if (event.key === 'Escape') closeTranslationMenus(); });
    }


    function longFor(row, style = speechStyle) {
        const base = String(row.long || '');
        return style === 'informal' ? base.replace(/^(?:はい、|いいえ、)/, '') : base;
    }

    function modelFor(row, style = speechStyle) {
        return style === 'informal' && row.informal ? row.informal : row.casual;
    }

    function displayText(text) {
        let value = text;
        if (scriptMode === 'hiragana') {
            for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
            return value;
        }
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kana, kanji);
        return value;
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    }

    function renderCueWithTips(el, text, tips) {
        const shown = displayText(text);
        if (!tips || !tips.length) {
            el.textContent = shown;
            return;
        }
        let html = escapeHtml(shown);
        for (const [word, gloss] of tips) {
            const target = escapeHtml(displayText(word));
            const at = html.indexOf(target);
            if (at >= 0) {
                let replacement;
                if (hintMode === 'off') {
                    replacement = '<span class="target-word">' + target + '</span>';
                } else if (hintMode === 'paren') {
                    replacement = '<span class="display-cue-unit"><span class="target-word">' + target + '</span><span class="vocab-inline">(' + escapeHtml(gloss) + ')</span></span>';
                } else {
                    replacement = '<span class="tooltip-wrap" tabindex="0"><span class="target-word">' + target + '</span><span class="tooltip-tip" role="tooltip">' + escapeHtml(gloss) + '</span></span>';
                }
                html = html.slice(0, at) + replacement + html.slice(at + target.length);
            }
        }
        el.innerHTML = html;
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
        utterance.onend = utterance.onerror = event => {
            if (activeUtterance !== utterance) return;
            activeUtterance = null;
            activeExButton?.classList.remove('is-playing');
            activeExButton = null;
            syncControls();
            if (onDone && event?.type !== 'error') onDone();
        };
        window.speechSynthesis.speak(utterance);
        syncControls();
    }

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

    function clearSectionTranslationControls(selector) {
        document.querySelectorAll(`${selector} .translation-control`).forEach(el => translationControls.delete(el));
    }

    const EXAMPLE_HIGHLIGHTS = {
        'p91-ex1-q': { left: 'でしたか', casual: 'だった？', informal: 'だったか？' },
        'p91-ex1-y': { left: 'でした', casual: 'だった', informal: 'だった' },
        'p91-ex1-n': { left: 'じゃなかった', casual: 'じゃなかった', informal: 'じゃなかった' },
        'p91-ex2-q': { left: 'でしたか', casual: 'だった？', informal: 'だったか？' },
        'p91-ex2-y': { left: 'でした', casual: 'だった', informal: 'だった' },
        'p91-ex2-n': { left: 'じゃなかった', casual: 'じゃなかった', informal: 'じゃなかった' },
        'p91-ex3-q': { left: 'おいしかった', casual: 'おいしかった？', informal: 'おいしかった' },
        'p91-ex3-y': { left: 'おいしかった', casual: 'おいしかった', informal: 'おいしかった' },
        'p91-ex3-n': { left: 'おいしくなかった', casual: 'おいしくなかった', informal: 'おいしくなかった' }
    };

    function highlightExampleTerm(el, term) {
        if (!el || !term) return;
        const target = displayText(term);
        for (const child of [...el.childNodes]) {
            if (child.nodeType === 3) {
                const val = child.nodeValue || '';
                const idx = val.indexOf(target);
                if (idx >= 0) {
                    const frag = document.createDocumentFragment();
                    if (idx > 0) frag.append(document.createTextNode(val.slice(0, idx)));
                    frag.append(node('span', 'grammar-highlight', target));
                    const rest = val.slice(idx + target.length);
                    if (rest) frag.append(document.createTextNode(rest));
                    child.replaceWith(frag);
                    return;
                }
            }
        }
    }

    function renderExample() {
        clearSectionTranslationControls('.example-box');
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.exampleRootId);
            if (!root) continue;
            root.replaceChildren();
            for (const row of drill.examples) {
            const hl = EXAMPLE_HIGHLIGHTS[row.id];
            const line = document.createElement('div');
            line.className = 'p81-example-row p84-has-kind';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p91-example-kind';
            role.textContent = row.role;
            const cue = document.createElement('span');
            cue.className = 'p81-example-cue';
            renderCueWithTips(cue, longFor(row), row.tips);
            if (hl?.left) highlightExampleTerm(cue, hl.left);
            const arrow = document.createElement('span');
            arrow.className = 'p81-arrow';
            arrow.append(createExampleArrowSvg());
            const contents = document.createDocumentFragment();
            contents.append(icon('speaker2'));
            const listen = button('ex-audio-btn', `Play Example ${row.answer || 'question'}`, 'speaker2', () => speak(modelFor(row), listen));
            listen.replaceChildren(contents);
            listen.dataset.isExAudio = 'true';
            const model = document.createElement('span');
            model.className = 'p81-model p91-model';
            const modelText = node('span', 'p00-model-text', displayText(modelFor(row)));
            if (hl) highlightExampleTerm(modelText, speechStyle === 'informal' ? hl.informal : hl.casual);
            const translation = createTranslationControl(row.id, language => P91_TRANSLATIONS[row.id]?.[language] || '', true);
            model.append(modelText, translation);
            line.append(role, cue, arrow, listen, model);
            root.append(line);
            }
        }
        window.ConversationDisplay?.format();
    }

    function normalizeAnswer(text) {
        let value = String(text || '').normalize('NFKC');
        if (window.DrillAnswer?.normalizeJapaneseReadings) value = window.DrillAnswer.normalizeJapaneseReadings(value);
        for (const [kanji, kana] of answerReadingMap) value = value.replaceAll(kanji, kana);
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
        return value.replace(/[\s\p{P}\p{Z}]/gu, '');
    }

    function hasDisallowedFinalParticle(raw, style) {
        if (style !== 'informal') return false;
        const s = String(raw || '').normalize('NFKC').replace(/[。．.！!？?\s]/gu, '');
        return /(?:よね|よ|ね)$/u.test(s);
    }

    function hasDisallowedQuestionKa(raw, row, style) {
        if (row.role !== 'Q' || style !== 'casual') return false;
        const actual = normalizeAnswer(raw);
        const base = normalizeAnswer(row.casual);
        return actual.endsWith('か') && (actual === base + 'か' || !base.endsWith('か'));
    }

    function candidatesForRow(row, style = speechStyle) {
        if (style === 'informal') {
            const infModel = modelFor(row, 'informal');
            const expected = normalizeAnswer(infModel);
            const set = new Set([infModel, expected]);
            if (row.role === 'Q') {
                // Informal question accepts both with か and without か
                if (expected.endsWith('か')) set.add(expected.slice(0, -1));
                else set.add(expected + 'か');
                const noParticle = expected.replace(/^([^はが]+)[はが]/u, '$1');
                if (noParticle !== expected) {
                    set.add(noParticle);
                    if (noParticle.endsWith('か')) set.add(noParticle.slice(0, -1));
                }
            }
            const pol = row.role === 'Y' || row.answer === 'yes' ? 'Y' : (row.role === 'N' || row.answer === 'no' ? 'N' : '');
            if (pol === 'Y' || pol === 'N') {
                const bodies = new Set([expected]);
                if (pol === 'N' && expected.endsWith('じゃなかった')) {
                    bodies.add(expected.slice(0, -6) + 'ではなかった');
                }
                const leads = pol === 'Y' ? ['', 'はい', 'うん'] : ['', 'いいえ', 'いや'];
                for (const b of [...bodies]) {
                    for (const lead of leads) set.add(lead + b);
                }
            }
            return [...set].filter(Boolean);
        }

        const expected = normalizeAnswer(row.casual);
        const set = new Set([row.casual, expected]);
        if (row.role === 'Q') {
            const longQ = normalizeAnswer(row.long).replace(/(?:ですか|でしたか)$/u, m => (m === 'でしたか' ? 'だった' : ''));
            if (longQ) set.add(longQ);
                    }
        const isY = row.role === 'Y' || row.answer === 'yes';
        const isN = row.role === 'N' || row.answer === 'no';
        if (isY || isN) {
            const bodies = new Set([expected]);
            if (isY && expected.startsWith('うん')) bodies.add(expected.slice(2));
            if (isN && expected.startsWith('ううん')) {
                const content = expected.slice(3);
                bodies.add(content);
                bodies.add(`いや${content}`);
            }
            for (const b of [...bodies]) {
                const bare = b.endsWith('よ') ? b.slice(0, -1) : b;
                set.add(bare);
                set.add(`${bare}よ`);
                set.add(`${bare}ね`);
                set.add(`${bare}よね`);
            }
        }
        return [...set].filter(Boolean);
    }

    function acceptedAnswer(raw, row, style = speechStyle) {
        if (hasDisallowedFinalParticle(raw, style) || hasDisallowedQuestionKa(raw, row, style)) return false;
        const actual = normalizeAnswer(raw);
        return candidatesForRow(row, style).some(c => normalizeAnswer(c) === actual);
    }

    function evaluateAnswerState(raw, row, style = speechStyle) {
        const actual = normalizeAnswer(raw);
        if (!actual) return 'mismatch';
        if (hasDisallowedFinalParticle(raw, style) || hasDisallowedQuestionKa(raw, row, style)) return 'mismatch';
        const candidates = candidatesForRow(row, style).map(normalizeAnswer).filter(Boolean);
        if (candidates.includes(actual)) return 'accepted';
        const isY = row.role === 'Y' || row.answer === 'yes';
        const isN = row.role === 'N' || row.answer === 'no';
        if ((isY && (actual === 'うん' || actual === 'はい')) || (isN && (actual === 'ううん' || actual === 'いいえ' || actual === 'いや'))) {
            return 'incomplete';
        }
        if (candidates.some(c => c.startsWith(actual) && actual.length > 0 && actual.length < c.length)) {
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

    function node(tag, className = '', text = '') {
        const e = document.createElement(tag);
        e.className = className;
        e.textContent = text;
        return e;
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
        view.translationControl?.setVisible(false);
        updateCopyButtons91();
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
            ? window.STTDisplay.format(text, { mode: scriptMode, anchor: view.result, context: modelFor(view.row, saved.get(view.row.id)?.style || speechStyle), page: '9.1' })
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
            let best = findDiff(displayed, candidatesForRow(view.row, saved.get(view.row.id)?.style || speechStyle));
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
        document.querySelectorAll('#scriptModeControl button, #speechStyleControl button, #hintModeControl button').forEach(control => { control.disabled = playbackLock; });
        const unavailableSpeechStyle = document.querySelector('#speechStyleControl .practice91-speech-style-unavailable');
        if (unavailableSpeechStyle) {
            unavailableSpeechStyle.disabled = true;
            unavailableSpeechStyle.setAttribute('aria-disabled', 'true');
        }
        ['#toggleRecordMode', '#togglePlaybackMode'].forEach(sel => { const el = $(sel); if (el) el.disabled = playbackLock; });
        if (recordingSession || preparing) closeTranslationMenus();
        for (const view of drillViews.values()) {
            view.replay.disabled = !view.audioUrl || (locked && activeExButton !== view.replay);
            const isCurrent = recordingSession?.key === view.row.id;
            view.record.replaceChildren(icon(isCurrent ? 'stop' : 'mic'));
            view.record.classList.toggle('stop-btn-active', isCurrent);
            const rowLabel = view.row.id.replace(/^p91-d(\d+)-(\d+)-.*$/, 'Drill $1-$2');
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : `Record ${rowLabel} ${view.row.role}`);
        }
        updateCopyButtons91();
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
                    const recStyle = speechStyle;
                    const state = evaluateAnswerState(raw, row, recStyle);
                    saved.set(row.id, { raw, url: view.audioUrl, state, style: recStyle });
                    translationEligible.add(row.id);
                    view.replay.disabled = !view.audioUrl;
                    view.replay.hidden = !view.audioUrl;
                    showResult(view, raw, state, result.notice || '');
                    syncControls();
                    if (autoplay && view.audioUrl) {
                        speak(modelFor(row), view.listen, () => {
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
        clearSectionTranslationControls('.recording-table');
        drillViews.clear();
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.containerId);
            if (!root) continue;
            root.replaceChildren();
            drill.cards.forEach((rows, cardIndex) => {
                const card = document.createElement('div');
                card.className = 'drill-row p81-card';
                const table = document.createElement('table');
                table.className = 'recording-table p81-table';
                const body = document.createElement('tbody');
                table.append(body);
                rows.forEach((row, index) => {
            const tr = document.createElement('tr');
            tr.dataset.row = row.id;
            if (index === 0) {
                const number = document.createElement('td');
                number.className = 'drill-number-cell';
                number.rowSpan = rows.length;
                number.textContent = `${cardIndex + 1}.`;
                tr.append(number);
            }
            const cue = document.createElement('td');
            cue.className = 'prompt-label drill-cue-cell';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p91-drill-kind';
            role.textContent = row.role === 'Q' ? 'Q' : 'A';
            const longCue = document.createElement('span');
            longCue.className = 'p81-cue-words';
            renderCueWithTips(longCue, longFor(row), row.tips);
            cue.append(role, longCue);

            const controlsCell = document.createElement('td');
            controlsCell.className = 'p81-controls';
            const controls = document.createElement('div');
            controls.className = 'recording-controls';
            const actions = document.createElement('div');
            actions.className = 'recording-actions';
            const listenContents = document.createDocumentFragment();
            listenContents.append(icon('speaker2'));
            const listen = button('drill-listen-btn', `Play model answer ${row.role}`, 'speaker2', () => speak(modelFor(row), listen));
            listen.replaceChildren(listenContents);
            listen.dataset.audioRole = 'listen';
            const recordLabel = row.id.replace(/^p91-d(\d+)-(\d+)-.*$/, 'Drill $1-$2');
            const record = button('drill-record-btn', `Record ${recordLabel} ${row.role}`, 'mic', () => recordAnswer(view));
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
            const replay = button('play-recording-btn', `Play recorded answer ${row.role}`, 'playCircle', () => playRecorded(view));
            replay.disabled = true;
            replay.hidden = true;
            const translation = createTranslationControl(row.id, language => P91_TRANSLATIONS[row.id]?.[language] || '', false);
            const sttActions = document.createElement('span');
            sttActions.className = 'stt-result-actions';
            sttActions.append(replay, translation);
            const subRow = document.createElement('div');
            subRow.className = 'result-sub-row';
            subRow.hidden = true;
            mainRow.append(sttActions, result);
            resultWrap.append(mainRow, subRow);
            controls.append(actions, resultWrap);
            controlsCell.append(controls);
            tr.append(cue, controlsCell);
            body.append(tr);
            const view = { row, listen, record, result, subRow, replay, translationControl: translation, audioUrl: null };
            const previous = saved.get(row.id);
            if (previous) {
                view.audioUrl = previous.url;
                replay.hidden = !previous.url;
                replay.disabled = !previous.url;
                showResult(view, previous.raw, previous.state);
                translation.setVisible(translationEligible.has(row.id));
            }
            drillViews.set(row.id, view);
            });
            card.append(table);
            root.append(card);
        });
        }
        window.ConversationDisplay?.format();
        mountCopyAreas91();
    }


    /* Practice 8.4: Copy my sentences (ported from P0.0) */
    const COPY91_HEADERS = [
        'Practice 9.1 — Drill 1: Nouns',
        'Practice 9.1 — Drill 2: な-Adjectives',
        'Practice 9.1 — Drill 3: い-Adjectives'
    ];

    function updateSpeechStyleHeadings91() {
        const direction = speechStyle === 'informal' ? 'Polite to Informal' : 'Polite to Casual';
        document.querySelectorAll('#drill1 .info-panel-title, #drill2 .info-panel-title, #drill3 .info-panel-title').forEach(title => {
            title.textContent = title.textContent.replace(/ — Polite to (?:Casual|Informal)$/, '') + ' — ' + direction;
        });
        const descs = speechStyle === 'informal'
            ? {
                drill1: 'Turn each past Polite noun sentence into its Informal Short Form (keep だった).',
                drill2: 'Turn each past Polite な-adjective sentence into its Informal Short Form (keep だった).',
                drill3: 'Turn each past Polite い-adjective sentence into its Informal Short Form.'
            }
            : {
                drill1: 'Turn each past Polite noun sentence into its Casual Short Form (keep だった, no か in questions).',
                drill2: 'Turn each past Polite な-adjective sentence into its Casual Short Form (keep だった, no か in questions).',
                drill3: 'Turn each past Polite い-adjective sentence into its Casual Short Form (no か in questions).'
            };
        Object.entries(descs).forEach(([id, text]) => {
            const desc = document.querySelector(`#${id} .info-panel-desc`);
            if (!desc) return;
            const svg = desc.querySelector('.p82-lightbulb-icon');
            desc.replaceChildren(...(svg ? [svg] : []), document.createTextNode(text));
        });
    }

    function getCopy91Date() {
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

    function entriesFor91(si) {
        const entries = [];
        let rowNum = 0;
        const drill = drillConfigs[si];
        if (!drill) return entries;
        drill.cards.forEach(rows => {
            rows.forEach(row => {
                rowNum += 1;
                const entry = saved.get(row.id);
                const raw = entry?.raw;
                if (typeof raw !== 'string' || !raw.trim()) return;
                const status = entry.state;
                const mark = status === 'accepted' ? '✅ ' : status === 'incomplete' ? '👣 ' : status === 'mismatch' ? '🔥 ' : '';
                const copyRaw = status === 'mismatch'
                    ? copyRawWithMissingMarkers(raw, findDiff(raw, candidatesForRow(row, entry.style || speechStyle)))
                    : raw;
                const label = row.role === 'Q' ? 'Q' : 'A';
                entries.push(rowNum + '. ' + label + ': ' + mark + copyRaw);
            });
        });
        return entries;
    }

    function buildCumulativeCopyText91(targetSi) {
        const dateStr = getCopy91Date();
        const blocks = [];
        for (let i = 0; i <= targetSi; i += 1) {
            const entries = entriesFor91(i);
            if (!entries.length) continue;
            const direction = speechStyle === 'informal' ? 'Polite to Informal' : 'Polite to Casual';
            blocks.push(COPY91_HEADERS[i] + ' — ' + direction + ' — ' + dateStr + '\n' + entries.join('\n'));
        }
        return blocks.join('\n\n');
    }

    function updateCopyButtons91() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const hasOwn = entriesFor91(si).length > 0;
            const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
            const btn = area?.querySelector('.p82-copy-button');
            if (!btn) continue;
            btn.disabled = Boolean(recordingSession || preparing) || !hasOwn;
            btn.style.setProperty('cursor', btn.disabled ? 'default' : 'pointer', 'important');
        }
    }

    function mountCopyAreas91() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const group = document.getElementById(drillConfigs[si].containerId);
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
                    if (recordingSession || preparing) return;
                    const copyText = buildCumulativeCopyText91(si);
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
        updateCopyButtons91();
    }

    function initScriptMode() {
        const anchor = $('#scriptModeControl')?.closest('.control-item');
        if (anchor && !$('#speechStyleControl')) {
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
                ['casual', 'homeFilled', 'Casual', 'Relaxed speech with family and friends.', false]
            ].forEach(([value, iconKind, label, tipText, unavailable]) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'segmented-option custom-tip-wrap' + (unavailable ? ' practice91-speech-style-unavailable' : (value === speechStyle ? ' is-selected' : ''));
                btn.dataset.value = value;
                btn.setAttribute('aria-pressed', String(value === speechStyle));
                if (unavailable) {
                    btn.disabled = true;
                    btn.setAttribute('aria-disabled', 'true');
                }
                if (window.FluentIcons) {
                    btn.append(window.FluentIcons.create(iconKind, 24, 'p82-setting-icon', 'filled'));
                }
                btn.append(document.createTextNode(label));
                const tip = document.createElement('span');
                tip.className = 'custom-tip-box';
                tip.textContent = tipText;
                btn.append(tip);
                control.append(btn);
            });
            item.append(control);
            anchor.after(item);
        }

        [
            ['#scriptModeControl', () => scriptMode, v => { scriptMode = v; }],
            ['#speechStyleControl', () => speechStyle, v => { speechStyle = v; }],
            ['#hintModeControl', () => hintMode, v => { hintMode = v; }]
        ].forEach(([selector, get, set]) => {
            const control = $(selector);
            if (!control) return;
            control.addEventListener('click', event => {
                const buttonElement = event.target.closest('button[data-value]');
                if (!buttonElement || recordingSession || preparing || buttonElement.dataset.value === get()) return;
                stopPlayback();
                set(buttonElement.dataset.value);
                control.querySelectorAll('button[data-value]').forEach(btn => {
                    const selected = btn === buttonElement;
                    btn.classList.toggle('is-selected', selected);
                    btn.setAttribute('aria-pressed', String(selected));
                });
                if (selector === '#speechStyleControl') updateSpeechStyleHeadings91();
                renderExample();
                renderDrill();
            });
        });
        updateSpeechStyleHeadings91();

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

        const acc = $('#unlearnedAccordion');
        if (acc) {
            try { if (sessionStorage.getItem('p84-unlearned-open') === 'true') acc.open = true; } catch (_) {}
            acc.addEventListener('toggle', () => {
                try { sessionStorage.setItem('p84-unlearned-open', String(acc.open)); } catch (_) {}
            });
        }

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

    if (typeof window !== 'undefined') {
        window.__practice91Test = {
            drillConfigs,
            displayText,
            longFor,
            modelFor,
            normalizeAnswer,
            candidatesForRow,
            acceptedAnswer,
            evaluateAnswerState,
            buildCumulativeCopyText91,
            saved,
            setScriptMode: mode => { scriptMode = mode; },
            getScriptMode: () => scriptMode,
            setSpeechStyle: style => { speechStyle = style === 'informal' ? 'informal' : 'casual'; },
            getSpeechStyle: () => speechStyle
        };
    }

    if (document.querySelector('#drill1Container')) {
        selectedTranslationLanguage();
        installTranslationMenuDismissal();
        renderExample();
        document.querySelectorAll('.info-panel-desc').forEach(desc => {
            if (!desc.querySelector('.p82-lightbulb-icon')) desc.prepend(createLightbulbIcon());
        });
        renderDrill();
        initScriptMode();
        initVoices();
    }
})();
