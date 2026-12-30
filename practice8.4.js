(() => {
    'use strict';

    const drillConfigs = [
        {
            id: 'drill1',
            exampleRootId: 'p84Example',
            containerId: 'drill1Container',
            examples: [
                { id: 'p84-ex1-q', role: 'Q', tips: [['今日', 'today'], ['日曜日', 'Sunday']], long: '今日は、日曜日ですか。', informal: '今日は、日曜日か？', casual: '今日、日曜日？' },
                { id: 'p84-ex1-y', role: 'A', answer: 'yes', long: 'はい、日曜日です。', informal: '日曜日だ。', casual: 'うん、日曜日だよ。' },
                { id: 'p84-ex1-n', role: 'A', answer: 'no', long: 'いいえ、日曜日じゃないです。', informal: '日曜日じゃない。', casual: 'ううん、日曜日じゃないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d1-1-q', role: 'Q', tips: [['おとうと', 'younger brother'], ['大学生', 'college student']], long: 'おとうとは、大学生ですか。', informal: 'おとうとは、大学生か？', casual: 'おとうと、大学生？' },
                    { id: 'p84-d1-1-y', role: 'Y', long: 'はい、大学生です。', informal: '大学生だ。', casual: 'うん、大学生だよ。' },
                    { id: 'p84-d1-1-n', role: 'N', long: 'いいえ、大学生じゃないです。', informal: '大学生じゃない。', casual: 'ううん、大学生じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-2-q', role: 'Q', tips: [['いもうと', 'younger sister'], ['会社員', 'office worker']], long: 'いもうとは、会社員ですか。', informal: 'いもうとは、会社員か？', casual: 'いもうと、会社員？' },
                    { id: 'p84-d1-2-y', role: 'Y', long: 'はい、会社員です。', informal: '会社員だ。', casual: 'うん、会社員だよ。' },
                    { id: 'p84-d1-2-n', role: 'N', long: 'いいえ、会社員じゃないです。', informal: '会社員じゃない。', casual: 'ううん、会社員じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-3-q', role: 'Q', tips: [['あそこ', 'over there'], ['びょういん', 'hospital']], long: 'あそこは、びょういんですか。', informal: 'あそこは、びょういんか？', casual: 'あそこ、びょういん？' },
                    { id: 'p84-d1-3-y', role: 'Y', long: 'はい、びょういんです。', informal: 'びょういんだ。', casual: 'うん、びょういんだよ。' },
                    { id: 'p84-d1-3-n', role: 'N', long: 'いいえ、びょういんじゃないです。', informal: 'びょういんじゃない。', casual: 'ううん、びょういんじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-4-q', role: 'Q', tips: [['ここ', 'here'], ['本や', 'bookstore']], long: 'ここは、本やですか。', informal: 'ここは、本やか？', casual: 'ここ、本や？' },
                    { id: 'p84-d1-4-y', role: 'Y', long: 'はい、本やです。', informal: '本やだ。', casual: 'うん、本やだよ。' },
                    { id: 'p84-d1-4-n', role: 'N', long: 'いいえ、本やじゃないです。', informal: '本やじゃない。', casual: 'ううん、本やじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-5-q', role: 'Q', tips: [['あした', 'tomorrow'], ['木曜日', 'Thursday']], long: 'あしたは、木曜日ですか。', informal: 'あしたは、木曜日か？', casual: 'あした、木曜日？' },
                    { id: 'p84-d1-5-y', role: 'Y', long: 'はい、木曜日です。', informal: '木曜日だ。', casual: 'うん、木曜日だよ。' },
                    { id: 'p84-d1-5-n', role: 'N', long: 'いいえ、木曜日じゃないです。', informal: '木曜日じゃない。', casual: 'ううん、木曜日じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-6-q', role: 'Q', tips: [['らい月', 'next month'], ['四月', 'April']], long: 'らい月は、四月ですか。', informal: 'らい月は、四月か？', casual: 'らい月、四月？' },
                    { id: 'p84-d1-6-y', role: 'Y', long: 'はい、四月です。', informal: '四月だ。', casual: 'うん、四月だよ。' },
                    { id: 'p84-d1-6-n', role: 'N', long: 'いいえ、四月じゃないです。', informal: '四月じゃない。', casual: 'ううん、四月じゃないよ。' }
                ],
                [
                    { id: 'p84-d1-7-q', role: 'Q', tips: [['これ', 'this one'], ['きょうかしょ', 'textbook']], long: 'これは、きょうかしょですか。', informal: 'これは、きょうかしょか？', casual: 'これ、きょうかしょ？' },
                    { id: 'p84-d1-7-y', role: 'Y', long: 'はい、きょうかしょです。', informal: 'きょうかしょだ。', casual: 'うん、きょうかしょだよ。' },
                    { id: 'p84-d1-7-n', role: 'N', long: 'いいえ、きょうかしょじゃないです。', informal: 'きょうかしょじゃない。', casual: 'ううん、きょうかしょじゃないよ。' }
                ],
                [
                    { id: 'p84-d1-8-q', role: 'Q', tips: [['それ', 'that one'], ['日本語', 'Japanese']], long: 'それは、日本語ですか。', informal: 'それは、日本語か？', casual: 'それ、日本語？' },
                    { id: 'p84-d1-8-y', role: 'Y', long: 'はい、日本語です。', informal: '日本語だ。', casual: 'うん、日本語だよ。' },
                    { id: 'p84-d1-8-n', role: 'N', long: 'いいえ、日本語じゃないです。', informal: '日本語じゃない。', casual: 'ううん、日本語じゃないよ。' }
                ]
            ]
        },
        {
            id: 'drill2',
            exampleRootId: 'p84Example2',
            containerId: 'drill2Container',
            examples: [
                { id: 'p84-ex2-q', role: 'Q', tips: [['今日', 'today'], ['ひま', 'free']], long: '今日は、ひまですか。', informal: '今日は、ひまか？', casual: '今日、ひま？' },
                { id: 'p84-ex2-y', role: 'A', answer: 'yes', long: 'はい、ひまです。', informal: 'ひまだ。', casual: 'うん、ひまだよ。' },
                { id: 'p84-ex2-n', role: 'A', answer: 'no', long: 'いいえ、ひまじゃないです。', informal: 'ひまじゃない。', casual: 'ううん、ひまじゃないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d2-1-q', role: 'Q', tips: [['さかな', 'fish'], ['すき', 'like']], long: 'さかなが、すきですか。', informal: 'さかなが、すきか？', casual: 'さかな、すき？' },
                    { id: 'p84-d2-1-y', role: 'Y', long: 'はい、すきです。', informal: 'すきだ。', casual: 'うん、すきだよ。' },
                    { id: 'p84-d2-1-n', role: 'N', long: 'いいえ、すきじゃないです。', informal: 'すきじゃない。', casual: 'ううん、すきじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-2-q', role: 'Q', tips: [['にく', 'meat'], ['きらい', 'dislike']], long: 'にくが、きらいですか。', informal: 'にくが、きらいか？', casual: 'にく、きらい？' },
                    { id: 'p84-d2-2-y', role: 'Y', long: 'はい、きらいです。', informal: 'きらいだ。', casual: 'うん、きらいだよ。' },
                    { id: 'p84-d2-2-n', role: 'N', long: 'いいえ、きらいじゃないです。', informal: 'きらいじゃない。', casual: 'ううん、きらいじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-3-q', role: 'Q', tips: [['しゅくだい', 'homework'], ['たいへん', 'tough']], long: 'しゅくだいは、たいへんですか。', informal: 'しゅくだいは、たいへんか？', casual: 'しゅくだい、たいへん？' },
                    { id: 'p84-d2-3-y', role: 'Y', long: 'はい、たいへんです。', informal: 'たいへんだ。', casual: 'うん、たいへんだよ。' },
                    { id: 'p84-d2-3-n', role: 'N', long: 'いいえ、たいへんじゃないです。', informal: 'たいへんじゃない。', casual: 'ううん、たいへんじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-4-q', role: 'Q', tips: [['先生', 'teacher'], ['しんせつ', 'kind']], long: '先生は、しんせつですか。', informal: '先生は、しんせつか？', casual: '先生、しんせつ？' },
                    { id: 'p84-d2-4-y', role: 'Y', long: 'はい、しんせつです。', informal: 'しんせつだ。', casual: 'うん、しんせつだよ。' },
                    { id: 'p84-d2-4-n', role: 'N', long: 'いいえ、しんせつじゃないです。', informal: 'しんせつじゃない。', casual: 'ううん、しんせつじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-5-q', role: 'Q', tips: [['スマホ', 'smartphone'], ['べんり', 'convenient']], long: 'スマホは、べんりですか。', informal: 'スマホは、べんりか？', casual: 'スマホ、べんり？' },
                    { id: 'p84-d2-5-y', role: 'Y', long: 'はい、べんりです。', informal: 'べんりだ。', casual: 'うん、べんりだよ。' },
                    { id: 'p84-d2-5-n', role: 'N', long: 'いいえ、べんりじゃないです。', informal: 'べんりじゃない。', casual: 'ううん、べんりじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-6-q', role: 'Q', tips: [['スポーツ', 'sport'], ['ゆうめい', 'famous']], long: 'そのスポーツは、ゆうめいですか。', informal: 'そのスポーツは、ゆうめいか？', casual: 'そのスポーツ、ゆうめい？' },
                    { id: 'p84-d2-6-y', role: 'Y', long: 'はい、ゆうめいです。', informal: 'ゆうめいだ。', casual: 'うん、ゆうめいだよ。' },
                    { id: 'p84-d2-6-n', role: 'N', long: 'いいえ、ゆうめいじゃないです。', informal: 'ゆうめいじゃない。', casual: 'ううん、ゆうめいじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-7-q', role: 'Q', tips: [['まち', 'town'], ['にぎやか', 'lively']], long: 'このまちは、にぎやかですか。', informal: 'このまちは、にぎやかか？', casual: 'このまち、にぎやか？' },
                    { id: 'p84-d2-7-y', role: 'Y', long: 'はい、にぎやかです。', informal: 'にぎやかだ。', casual: 'うん、にぎやかだよ。' },
                    { id: 'p84-d2-7-n', role: 'N', long: 'いいえ、にぎやかじゃないです。', informal: 'にぎやかじゃない。', casual: 'ううん、にぎやかじゃないよ。' }
                ],
                [
                    { id: 'p84-d2-8-q', role: 'Q', tips: [['こうえん', 'park'], ['しずか', 'quiet']], long: 'このこうえんは、しずかですか。', informal: 'このこうえんは、しずかか？', casual: 'このこうえん、しずか？' },
                    { id: 'p84-d2-8-y', role: 'Y', long: 'はい、しずかです。', informal: 'しずかだ。', casual: 'うん、しずかだよ。' },
                    { id: 'p84-d2-8-n', role: 'N', long: 'いいえ、しずかじゃないです。', informal: 'しずかじゃない。', casual: 'ううん、しずかじゃないよ。' }
                ]
            ]
        },
        {
            id: 'drill3',
            exampleRootId: 'p84Example3',
            containerId: 'drill3Container',
            examples: [
                { id: 'p84-ex3-q', role: 'Q', tips: [['天気', 'weather'], ['いい', 'good']], long: '天気は、いいですか。', informal: '天気は、いいか？', casual: '天気、いい？' },
                { id: 'p84-ex3-y', role: 'A', answer: 'yes', long: 'はい、いいです。', informal: 'いい。', casual: 'うん、いいよ。' },
                { id: 'p84-ex3-n', role: 'A', answer: 'no', long: 'いいえ、よくないです。', informal: 'よくない。', casual: 'ううん、よくないよ。' }
            ],
            cards: [
                [
                    { id: 'p84-d3-1-q', role: 'Q', tips: [['車', 'car'], ['はやい', 'fast']], long: '車は、はやいですか。', informal: '車は、はやいか？', casual: '車、はやい？' },
                    { id: 'p84-d3-1-y', role: 'Y', long: 'はい、はやいです。', informal: 'はやい。', casual: 'うん、はやいよ。' },
                    { id: 'p84-d3-1-n', role: 'N', long: 'いいえ、はやくないです。', informal: 'はやくない。', casual: 'ううん、はやくないよ。' }
                ],
                [
                    { id: 'p84-d3-2-q', role: 'Q', tips: [['バス', 'bus'], ['やすい', 'inexpensive']], long: 'バスは、やすいですか。', informal: 'バスは、やすいか？', casual: 'バス、やすい？' },
                    { id: 'p84-d3-2-y', role: 'Y', long: 'はい、やすいです。', informal: 'やすい。', casual: 'うん、やすいよ。' },
                    { id: 'p84-d3-2-n', role: 'N', long: 'いいえ、やすくないです。', informal: 'やすくない。', casual: 'ううん、やすくないよ。' }
                ],
                [
                    { id: 'p84-d3-3-q', role: 'Q', tips: [['テスト', 'test'], ['ながい', 'long']], long: 'テストは、ながいですか。', informal: 'テストは、ながいか？', casual: 'テスト、ながい？' },
                    { id: 'p84-d3-3-y', role: 'Y', long: 'はい、ながいです。', informal: 'ながい。', casual: 'うん、ながいよ。' },
                    { id: 'p84-d3-3-n', role: 'N', long: 'いいえ、ながくないです。', informal: 'ながくない。', casual: 'ううん、ながくないよ。' }
                ],
                [
                    { id: 'p84-d3-4-q', role: 'Q', tips: [['パーティー', 'party'], ['みじかい', 'short']], long: 'パーティーは、みじかいですか。', informal: 'パーティーは、みじかいか？', casual: 'パーティー、みじかい？' },
                    { id: 'p84-d3-4-y', role: 'Y', long: 'はい、みじかいです。', informal: 'みじかい。', casual: 'うん、みじかいよ。' },
                    { id: 'p84-d3-4-n', role: 'N', long: 'いいえ、みじかくないです。', informal: 'みじかくない。', casual: 'ううん、みじかくないよ。' }
                ],
                [
                    { id: 'p84-d3-5-q', role: 'Q', tips: [['ねこ', 'cat'], ['かわいい', 'cute']], long: 'ねこは、かわいいですか。', informal: 'ねこは、かわいいか？', casual: 'ねこ、かわいい？' },
                    { id: 'p84-d3-5-y', role: 'Y', long: 'はい、かわいいです。', informal: 'かわいい。', casual: 'うん、かわいいよ。' },
                    { id: 'p84-d3-5-n', role: 'N', long: 'いいえ、かわいくないです。', informal: 'かわいくない。', casual: 'ううん、かわいくないよ。' }
                ],
                [
                    { id: 'p84-d3-6-q', role: 'Q', tips: [['本', 'book'], ['こわい', 'scary']], long: 'その本は、こわいですか。', informal: 'その本は、こわいか？', casual: 'その本、こわい？' },
                    { id: 'p84-d3-6-y', role: 'Y', long: 'はい、こわいです。', informal: 'こわい。', casual: 'うん、こわいよ。' },
                    { id: 'p84-d3-6-n', role: 'N', long: 'いいえ、こわくないです。', informal: 'こわくない。', casual: 'ううん、こわくないよ。' }
                ],
                [
                    { id: 'p84-d3-7-q', role: 'Q', tips: [['りょこう', 'trip'], ['つまらない', 'boring']], long: 'りょこうは、つまらないですか。', informal: 'りょこうは、つまらないか？', casual: 'りょこう、つまらない？' },
                    { id: 'p84-d3-7-y', role: 'Y', long: 'はい、つまらないです。', informal: 'つまらない。', casual: 'うん、つまらないよ。' },
                    { id: 'p84-d3-7-n', role: 'N', long: 'いいえ、つまらなくないです。', informal: 'つまらなくない。', casual: 'ううん、つまらなくないよ。' }
                ],
                [
                    { id: 'p84-d3-8-q', role: 'Q', tips: [['しゅうまつ', 'weekend'], ['いそがしい', 'busy']], long: 'しゅうまつは、いそがしいですか。', informal: 'しゅうまつは、いそがしいか？', casual: 'しゅうまつ、いそがしい？' },
                    { id: 'p84-d3-8-y', role: 'Y', long: 'はい、いそがしいです。', informal: 'いそがしい。', casual: 'うん、いそがしいよ。' },
                    { id: 'p84-d3-8-n', role: 'N', long: 'いいえ、いそがしくないです。', informal: 'いそがしくない。', casual: 'ううん、いそがしくないよ。' }
                ]
            ]
        }
    ];
    const kanjiMap = [
        ['きょう', '今日'], ['にちようび', '日曜日'], ['だいがくせい', '大学生'],
        ['かいしゃいん', '会社員'], ['ほん', '本'], ['もくようび', '木曜日'],
        ['がつ', '月'], ['しがつ', '四月'], ['にほんご', '日本語'],
        ['せんせい', '先生'], ['てんき', '天気'], ['くるま', '車']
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

    const P84_TRANSLATIONS = {
        // Ex 1: Nouns
        'p84-ex1-q': { en: 'Is today Sunday?', de: 'Ist heute Sonntag?', it: 'Oggi è domenica?', fr: 'Aujourd’hui, c’est dimanche ?', es: '¿Hoy es domingo?' },
        'p84-ex1-y': { en: 'Yeah, it is Sunday.', de: 'Ja, es ist Sonntag.', it: 'Sì, è domenica.', fr: 'Oui, c’est dimanche.', es: 'Sí, es domingo.' },
        'p84-ex1-n': { en: 'No, it is not Sunday.', de: 'Nein, es ist nicht Sonntag.', it: 'No, non è domenica.', fr: 'Non, ce n’est pas dimanche.', es: 'No, no es domingo.' },
        // Ex 2: な-Adjectives
        'p84-ex2-q': { en: 'Are you free today?', de: 'Hast du heute frei?', it: 'Sei libero oggi?', fr: 'Tu es libre aujourd’hui ?', es: '¿Estás libre hoy?' },
        'p84-ex2-y': { en: 'Yeah, I am free.', de: 'Ja, ich habe frei.', it: 'Sì, sono libero.', fr: 'Oui, je suis libre.', es: 'Sí, estoy libre.' },
        'p84-ex2-n': { en: 'No, I am not free.', de: 'Nein, ich habe nicht frei.', it: 'No, non sono libero.', fr: 'Non, je ne suis pas libre.', es: 'No, no estoy libre.' },
        // Ex 3: い-Adjectives
        'p84-ex3-q': { en: 'Is the weather good?', de: 'Ist das Wetter gut?', it: 'Il tempo è bello?', fr: 'Il fait beau ?', es: '¿Hace buen tiempo?' },
        'p84-ex3-y': { en: 'Yeah, it is good.', de: 'Ja, es ist gut.', it: 'Sì, è bello.', fr: 'Oui, il fait beau.', es: 'Sí, hace buen tiempo.' },
        'p84-ex3-n': { en: 'No, it is not good.', de: 'Nein, es ist nicht gut.', it: 'No, non è bello.', fr: 'Non, il ne fait pas beau.', es: 'No, no hace buen tiempo.' },

        // Drill 1: Nouns (8 x 3 = 24)
        'p84-d1-1-q': { en: 'Is your younger brother a college student?', de: 'Ist dein jüngerer Bruder Student?', it: 'Tuo fratello minore è uno studente universitario?', fr: 'Ton petit frère est étudiant ?', es: '¿Tu hermano menor es estudiante universitario?' },
        'p84-d1-1-y': { en: 'Yeah, he is a college student.', de: 'Ja, er ist Student.', it: 'Sì, è uno studente universitario.', fr: 'Oui, il est étudiant.', es: 'Sí, es estudiante universitario.' },
        'p84-d1-1-n': { en: 'No, he is not a college student.', de: 'Nein, er ist kein Student.', it: 'No, non è uno studente universitario.', fr: 'Non, il n’est pas étudiant.', es: 'No, no es estudiante universitario.' },

        'p84-d1-2-q': { en: 'Is your younger sister an office worker?', de: 'Ist deine jüngere Schwester Büroangestellte?', it: 'Tua sorella minore è un’impiegata?', fr: 'Ta petite sœur est employée de bureau ?', es: '¿Tu hermana menor es empleada de oficina?' },
        'p84-d1-2-y': { en: 'Yeah, she is an office worker.', de: 'Ja, sie ist Büroangestellte.', it: 'Sì, è un’impiegata.', fr: 'Oui, elle est employée de bureau.', es: 'Sí, es empleada de oficina.' },
        'p84-d1-2-n': { en: 'No, she is not an office worker.', de: 'Nein, sie ist keine Büroangestellte.', it: 'No, non è un’impiegata.', fr: 'Non, elle n’est pas employée de bureau.', es: 'No, no es empleada de oficina.' },

        'p84-d1-3-q': { en: 'Is that place over there a hospital?', de: 'Ist das dort drüben ein Krankenhaus?', it: 'Quello laggiù è un ospedale?', fr: 'Là-bas, c’est un hôpital ?', es: '¿Aquello de allí es un hospital?' },
        'p84-d1-3-y': { en: 'Yeah, it is a hospital.', de: 'Ja, es ist ein Krankenhaus.', it: 'Sì, è un ospedale.', fr: 'Oui, c’est un hôpital.', es: 'Sí, es un hospital.' },
        'p84-d1-3-n': { en: 'No, it is not a hospital.', de: 'Nein, es ist kein Krankenhaus.', it: 'No, non è un ospedale.', fr: 'Non, ce n’est pas un hôpital.', es: 'No, no es un hospital.' },

        'p84-d1-4-q': { en: 'Is this place a bookstore?', de: 'Ist das hier eine Buchhandlung?', it: 'Questo posto è una libreria?', fr: 'Ici, c’est une librairie ?', es: '¿Este lugar es una librería?' },
        'p84-d1-4-y': { en: 'Yeah, it is a bookstore.', de: 'Ja, es ist eine Buchhandlung.', it: 'Sì, è una libreria.', fr: 'Oui, c’est une librairie.', es: 'Sí, es una librería.' },
        'p84-d1-4-n': { en: 'No, it is not a bookstore.', de: 'Nein, es ist keine Buchhandlung.', it: 'No, non è una libreria.', fr: 'Non, ce n’est pas une librairie.', es: 'No, no es una librería.' },

        'p84-d1-5-q': { en: 'Is tomorrow Thursday?', de: 'Ist morgen Donnerstag?', it: 'Domani è giovedì?', fr: 'Demain, c’est jeudi ?', es: '¿Mañana es jueves?' },
        'p84-d1-5-y': { en: 'Yeah, it is Thursday.', de: 'Ja, es ist Donnerstag.', it: 'Sì, è giovedì.', fr: 'Oui, c’est jeudi.', es: 'Sí, es jueves.' },
        'p84-d1-5-n': { en: 'No, it is not Thursday.', de: 'Nein, es ist nicht Donnerstag.', it: 'No, non è giovedì.', fr: 'Non, ce n’est pas jeudi.', es: 'No, no es jueves.' },

        'p84-d1-6-q': { en: 'Is next month April?', de: 'Ist nächsten Monat April?', it: 'Il mese prossimo è aprile?', fr: 'Le mois prochain, c’est avril ?', es: '¿El mes que viene es abril?' },
        'p84-d1-6-y': { en: 'Yeah, it is April.', de: 'Ja, es ist April.', it: 'Sì, è aprile.', fr: 'Oui, c’est avril.', es: 'Sí, es abril.' },
        'p84-d1-6-n': { en: 'No, it is not April.', de: 'Nein, es ist nicht April.', it: 'No, non è aprile.', fr: 'Non, ce n’est pas avril.', es: 'No, no es abril.' },

        'p84-d1-7-q': { en: 'Is this a textbook?', de: 'Ist das ein Lehrbuch?', it: 'Questo è un libro di testo?', fr: 'Ça, c’est un manuel ?', es: '¿Esto es un libro de texto?' },
        'p84-d1-7-y': { en: 'Yeah, it is a textbook.', de: 'Ja, es ist ein Lehrbuch.', it: 'Sì, è un libro di testo.', fr: 'Oui, c’est un manuel.', es: 'Sí, es un libro de texto.' },
        'p84-d1-7-n': { en: 'No, it is not a textbook.', de: 'Nein, es ist kein Lehrbuch.', it: 'No, non è un libro di testo.', fr: 'Non, ce n’est pas un manuel.', es: 'No, no es un libro de texto.' },

        'p84-d1-8-q': { en: 'Is that Japanese?', de: 'Ist das Japanisch?', it: 'Quello è giapponese?', fr: 'Ça, c’est du japonais ?', es: '¿Eso es japonés?' },
        'p84-d1-8-y': { en: 'Yeah, it is Japanese.', de: 'Ja, es ist Japanisch.', it: 'Sì, è giapponese.', fr: 'Oui, c’est du japonais.', es: 'Sí, es japonés.' },
        'p84-d1-8-n': { en: 'No, it is not Japanese.', de: 'Nein, es ist kein Japanisch.', it: 'No, non è giapponese.', fr: 'Non, ce n’est pas du japonais.', es: 'No, no es japonés.' },

        // Drill 2: な-Adjectives (8 x 3 = 24)
        'p84-d2-1-q': { en: 'Do you like fish?', de: 'Magst du Fisch?', it: 'Ti piace il pesce?', fr: 'Tu aimes le poisson ?', es: '¿Te gusta el pescado?' },
        'p84-d2-1-y': { en: 'Yeah, I like it.', de: 'Ja, ich mag es.', it: 'Sì, mi piace.', fr: 'Oui, j’aime ça.', es: 'Sí, me gusta.' },
        'p84-d2-1-n': { en: 'No, I do not like it.', de: 'Nein, ich mag es nicht.', it: 'No, non mi piace.', fr: 'Non, je n’aime pas ça.', es: 'No, no me gusta.' },

        'p84-d2-2-q': { en: 'Do you dislike meat?', de: 'Magst du Fleisch nicht?', it: 'Non ti piace la carne?', fr: 'Tu n’aimes pas la viande ?', es: '¿No te gusta la carne?' },
        'p84-d2-2-y': { en: 'Yeah, I dislike it.', de: 'Ja, ich mag es nicht.', it: 'Sì, non mi piace.', fr: 'Oui, je n’aime pas ça.', es: 'Sí, me disgusta.' },
        'p84-d2-2-n': { en: 'No, I do not dislike it.', de: 'Nein, ich habe nichts dagegen.', it: 'No, non mi dispiace.', fr: 'Non, je ne déteste pas ça.', es: 'No, no me disgusta.' },

        'p84-d2-3-q': { en: 'Is the homework tough?', de: 'Sind die Hausaufgaben schwer?', it: 'I compiti sono difficili?', fr: 'Les devoirs sont durs ?', es: '¿La tarea es difícil?' },
        'p84-d2-3-y': { en: 'Yeah, it is tough.', de: 'Ja, sie sind schwer.', it: 'Sì, sono difficili.', fr: 'Oui, ils sont durs.', es: 'Sí, es difícil.' },
        'p84-d2-3-n': { en: 'No, it is not tough.', de: 'Nein, sie sind nicht schwer.', it: 'No, non sono difficili.', fr: 'Non, ils ne sont pas durs.', es: 'No, no es difícil.' },

        'p84-d2-4-q': { en: 'Is the teacher kind?', de: 'Ist der Lehrer nett?', it: 'L’insegnante è gentile?', fr: 'Le professeur est gentil ?', es: '¿El profesor es amable?' },
        'p84-d2-4-y': { en: 'Yeah, they are kind.', de: 'Ja, er ist nett.', it: 'Sì, è gentile.', fr: 'Oui, il est gentil.', es: 'Sí, es amable.' },
        'p84-d2-4-n': { en: 'No, they are not kind.', de: 'Nein, er ist nicht nett.', it: 'No, non è gentile.', fr: 'Non, il n’est pas gentil.', es: 'No, no es amable.' },

        'p84-d2-5-q': { en: 'Are smartphones convenient?', de: 'Sind Smartphones praktisch?', it: 'Gli smartphone sono comodi?', fr: 'Les smartphones sont pratiques ?', es: '¿Los teléfonos inteligentes son prácticos?' },
        'p84-d2-5-y': { en: 'Yeah, they are convenient.', de: 'Ja, sie sind praktisch.', it: 'Sì, sono comodi.', fr: 'Oui, ils sont pratiques.', es: 'Sí, son prácticos.' },
        'p84-d2-5-n': { en: 'No, they are not convenient.', de: 'Nein, sie sind nicht praktisch.', it: 'No, non sono comodi.', fr: 'Non, ils ne sont pas pratiques.', es: 'No, no son prácticos.' },

        'p84-d2-6-q': { en: 'Is that sport famous?', de: 'Ist dieser Sport berühmt?', it: 'Quello sport è famoso?', fr: 'Ce sport est célèbre ?', es: '¿Ese deporte es famoso?' },
        'p84-d2-6-y': { en: 'Yeah, it is famous.', de: 'Ja, er ist berühmt.', it: 'Sì, è famoso.', fr: 'Oui, il est célèbre.', es: 'Sí, es famoso.' },
        'p84-d2-6-n': { en: 'No, it is not famous.', de: 'Nein, er ist nicht berühmt.', it: 'No, non è famoso.', fr: 'Non, il n’est pas célèbre.', es: 'No, no es famoso.' },

        'p84-d2-7-q': { en: 'Is this town lively?', de: 'Ist diese Stadt lebhaft?', it: 'Questa città è vivace?', fr: 'Cette ville est animée ?', es: '¿Esta ciudad es animada?' },
        'p84-d2-7-y': { en: 'Yeah, it is lively.', de: 'Ja, sie ist lebhaft.', it: 'Sì, è vivace.', fr: 'Oui, elle est animée.', es: 'Sí, es animada.' },
        'p84-d2-7-n': { en: 'No, it is not lively.', de: 'Nein, sie ist nicht lebhaft.', it: 'No, non è vivace.', fr: 'Non, elle n’est pas animée.', es: 'No, no es animada.' },

        'p84-d2-8-q': { en: 'Is this park quiet?', de: 'Ist dieser Park ruhig?', it: 'Questo parco è tranquillo?', fr: 'Ce parc est calme ?', es: '¿Este parque es tranquilo?' },
        'p84-d2-8-y': { en: 'Yeah, it is quiet.', de: 'Ja, er ist ruhig.', it: 'Sì, è tranquillo.', fr: 'Oui, il est calme.', es: 'Sí, es tranquilo.' },
        'p84-d2-8-n': { en: 'No, it is not quiet.', de: 'Nein, er ist nicht ruhig.', it: 'No, non è tranquillo.', fr: 'Non, il n’est pas calme.', es: 'No, no es tranquilo.' },

        // Drill 3: い-Adjectives (8 x 3 = 24)
        'p84-d3-1-q': { en: 'Are cars fast?', de: 'Sind Autos schnell?', it: 'Le macchine sono veloci?', fr: 'Les voitures sont rapides ?', es: '¿Los coches son rápidos?' },
        'p84-d3-1-y': { en: 'Yeah, they are fast.', de: 'Ja, sie sind schnell.', it: 'Sì, sono veloci.', fr: 'Oui, elles sont rapides.', es: 'Sí, son rápidos.' },
        'p84-d3-1-n': { en: 'No, they are not fast.', de: 'Nein, sie sind nicht schnell.', it: 'No, non sono veloci.', fr: 'Non, elles ne sont pas rapides.', es: 'No, no son rápidos.' },

        'p84-d3-2-q': { en: 'Are buses inexpensive?', de: 'Sind Busse günstig?', it: 'Gli autobus sono economici?', fr: 'Les bus sont bon marché ?', es: '¿Los autobuses son baratos?' },
        'p84-d3-2-y': { en: 'Yeah, they are inexpensive.', de: 'Ja, sie sind günstig.', it: 'Sì, sono economici.', fr: 'Oui, ils sont bon marché.', es: 'Sí, son baratos.' },
        'p84-d3-2-n': { en: 'No, they are not inexpensive.', de: 'Nein, sie sind nicht günstig.', it: 'No, non sono economici.', fr: 'Non, ils ne sont pas bon marché.', es: 'No, no son baratos.' },

        'p84-d3-3-q': { en: 'Is the test long?', de: 'Ist der Test lang?', it: 'Il test è lungo?', fr: 'Le test est long ?', es: '¿El examen es largo?' },
        'p84-d3-3-y': { en: 'Yeah, it is long.', de: 'Ja, er ist lang.', it: 'Sì, è lungo.', fr: 'Oui, il est long.', es: 'Sí, es largo.' },
        'p84-d3-3-n': { en: 'No, it is not long.', de: 'Nein, er ist nicht lang.', it: 'No, non è lungo.', fr: 'Non, il n’est pas long.', es: 'No, no es largo.' },

        'p84-d3-4-q': { en: 'Is the party short?', de: 'Ist die Party kurz?', it: 'La festa è breve?', fr: 'La fête est courte ?', es: '¿La fiesta es corta?' },
        'p84-d3-4-y': { en: 'Yeah, it is short.', de: 'Ja, sie ist kurz.', it: 'Sì, è breve.', fr: 'Oui, elle est courte.', es: 'Sí, es corta.' },
        'p84-d3-4-n': { en: 'No, it is not short.', de: 'Nein, sie ist nicht kurz.', it: 'No, non è breve.', fr: 'Non, elle n’est pas courte.', es: 'No, no es corta.' },

        'p84-d3-5-q': { en: 'Are cats cute?', de: 'Sind Katzen süß?', it: 'I gatti sono carini?', fr: 'Les chats sont mignons ?', es: '¿Los gatos son lindos?' },
        'p84-d3-5-y': { en: 'Yeah, they are cute.', de: 'Ja, sie sind süß.', it: 'Sì, sono carini.', fr: 'Oui, ils sont mignons.', es: 'Sí, son lindos.' },
        'p84-d3-5-n': { en: 'No, they are not cute.', de: 'Nein, sie sind nicht süß.', it: 'No, non sono carini.', fr: 'Non, ils ne sont pas mignons.', es: 'No, no son lindos.' },

        'p84-d3-6-q': { en: 'Is that book scary?', de: 'Ist dieses Buch gruselig?', it: 'Quel libro fa paura?', fr: 'Ce livre fait peur ?', es: '¿Ese libro da miedo?' },
        'p84-d3-6-y': { en: 'Yeah, it is scary.', de: 'Ja, es ist gruselig.', it: 'Sì, fa paura.', fr: 'Oui, il fait peur.', es: 'Sí, da miedo.' },
        'p84-d3-6-n': { en: 'No, it is not scary.', de: 'Nein, es ist nicht gruselig.', it: 'No, non fa paura.', fr: 'Non, il ne fait pas peur.', es: 'No, no da miedo.' },

        'p84-d3-7-q': { en: 'Is traveling boring?', de: 'Ist Reisen langweilig?', it: 'Viaggiare è noioso?', fr: 'Voyager est ennuyeux ?', es: '¿Viajar es aburrido?' },
        'p84-d3-7-y': { en: 'Yeah, it is boring.', de: 'Ja, es ist langweilig.', it: 'Sì, è noioso.', fr: 'Oui, c’est ennuyeux.', es: 'Sí, es aburrido.' },
        'p84-d3-7-n': { en: 'No, it is not boring.', de: 'Nein, es ist nicht langweilig.', it: 'No, non è noioso.', fr: 'Non, ce n’est pas ennuyeux.', es: 'No, no es aburrido.' },

        'p84-d3-8-q': { en: 'Are weekends busy?', de: 'Sind Wochenenden beschäftigt?', it: 'I fine settimana sono impegnativi?', fr: 'Les week-ends sont chargés ?', es: '¿Los fines de semana son ocupados?' },
        'p84-d3-8-y': { en: 'Yeah, they are busy.', de: 'Ja, sie sind beschäftigt.', it: 'Sì, sono impegnativi.', fr: 'Oui, ils sont chargés.', es: 'Sí, son ocupados.' },
        'p84-d3-8-n': { en: 'No, they are not busy.', de: 'Nein, sie sind nicht beschäftigt.', it: 'No, non sono impegnativi.', fr: 'Non, ils ne sont pas chargés.', es: 'No, no son ocupados.' }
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
        const tipId = `p84-translation-tip-${++createTranslationControl.sequence}`;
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
        value = value.replaceAll('きょうかしょ', '__P84_KYOUKASHO__');
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kana, kanji);
        return value.replaceAll('__P84_KYOUKASHO__', 'きょうかしょ');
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

    function renderExample() {
        clearSectionTranslationControls('.example-box');
        for (const drill of drillConfigs) {
            const root = document.getElementById(drill.exampleRootId);
            if (!root) continue;
            root.replaceChildren();
            for (const row of drill.examples) {
            const line = document.createElement('div');
            line.className = 'p81-example-row p84-has-kind';
            const role = document.createElement('span');
            role.className = 'example-label-title p81-kind p84-example-kind';
            role.textContent = row.role;
            const cue = document.createElement('span');
            cue.className = 'p81-example-cue';
            renderCueWithTips(cue, longFor(row), row.tips);
            const arrow = document.createElement('span');
            arrow.className = 'p81-arrow';
            arrow.append(createExampleArrowSvg());
            const contents = document.createDocumentFragment();
            contents.append(icon('speaker2'));
            const listen = button('ex-audio-btn', `Play Example ${row.answer || 'question'}`, 'speaker2', () => speak(modelFor(row), listen));
            listen.replaceChildren(contents);
            listen.dataset.isExAudio = 'true';
            const model = document.createElement('span');
            model.className = 'p81-model p84-model';
            const modelText = node('span', 'p00-model-text', displayText(modelFor(row)));
            const translation = createTranslationControl(row.id, language => P84_TRANSLATIONS[row.id]?.[language] || '', true);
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
        for (const [kana, kanji] of kanjiMap) value = value.replaceAll(kanji, kana);
        return value.replace(/弟/gu, 'おとうと').replace(/[\s\p{P}\p{Z}]/gu, '');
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
                if (pol === 'N' && expected.endsWith('じゃない')) {
                    bodies.add(expected.slice(0, -4) + 'ではない');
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
            if (row.id === 'p84-d2-1-q') set.add('さかながすき');
            if (row.id === 'p84-d2-2-q') set.add('にくがきらい');
        }
        if (row.role === 'Y' || row.role === 'N') {
            const bodies = new Set([expected]);
            if (row.role === 'Y' && expected.startsWith('うん')) bodies.add(expected.slice(2));
            if (row.role === 'N' && expected.startsWith('ううん')) {
                const content = expected.slice(3);
                bodies.add(content);
                bodies.add(`いや${content}`);
            }
            for (const b of [...bodies]) {
                set.add(b);
                if (b.endsWith('よ')) {
                    const bare = b.slice(0, -1);
                    set.add(bare);
                    set.add(`${bare}ね`);
                    set.add(`${bare}よね`);
                    if (bare.endsWith('だ')) set.add(bare.slice(0, -1));
                }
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
        if ((row.role === 'Y' && (actual === 'うん' || actual === 'はい')) || (row.role === 'N' && (actual === 'ううん' || actual === 'いいえ' || actual === 'いや'))) {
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
        updateCopyButtons84();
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
            ? window.STTDisplay.format(text, { mode: scriptMode, anchor: view.result, context: modelFor(view.row, saved.get(view.row.id)?.style || speechStyle), page: '8.4' })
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
        const unavailableSpeechStyle = document.querySelector('#speechStyleControl .practice84-speech-style-unavailable');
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
            const rowLabel = view.row.id.replace(/^p84-d(\d+)-(\d+)-.*$/, 'Drill $1-$2');
            view.record.setAttribute('aria-label', isCurrent ? 'Stop recording' : `Record ${rowLabel} ${view.row.role}`);
        }
        updateCopyButtons84();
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
            role.className = 'example-label-title p81-kind p84-drill-kind';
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
            const recordLabel = row.id.replace(/^p84-d(\d+)-(\d+)-.*$/, 'Drill $1-$2');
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
            const translation = createTranslationControl(row.id, language => P84_TRANSLATIONS[row.id]?.[language] || '', false);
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
        mountCopyAreas84();
    }


    /* Practice 8.4: Copy my sentences (ported from P0.0) */
    const COPY84_HEADERS = [
        'Practice 8.4 — Drill 1: Nouns',
        'Practice 8.4 — Drill 2: な-Adjectives',
        'Practice 8.4 — Drill 3: い-Adjectives'
    ];

    function updateSpeechStyleHeadings84() {
        const direction = speechStyle === 'informal' ? 'Polite to Informal' : 'Polite to Casual';
        document.querySelectorAll('#drill1 .info-panel-title, #drill2 .info-panel-title, #drill3 .info-panel-title').forEach(title => {
            title.textContent = title.textContent.replace(/ — Polite to (?:Casual|Informal)$/, '') + ' — ' + direction;
        });
    }

    function getCopy84Date() {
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

    function entriesFor84(si) {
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

    function buildCumulativeCopyText84(targetSi) {
        const dateStr = getCopy84Date();
        const blocks = [];
        for (let i = 0; i <= targetSi; i += 1) {
            const entries = entriesFor84(i);
            if (!entries.length) continue;
            const direction = speechStyle === 'informal' ? 'Polite to Informal' : 'Polite to Casual';
            blocks.push(COPY84_HEADERS[i] + ' — ' + direction + ' — ' + dateStr + '\n' + entries.join('\n'));
        }
        return blocks.join('\n\n');
    }

    function updateCopyButtons84() {
        for (let si = 0; si < drillConfigs.length; si += 1) {
            const hasOwn = entriesFor84(si).length > 0;
            const area = document.querySelector('.p82-copy-area[data-drill-index="' + si + '"]');
            const btn = area?.querySelector('.p82-copy-button');
            if (!btn) continue;
            btn.disabled = Boolean(recordingSession || preparing) || !hasOwn;
            btn.style.setProperty('cursor', btn.disabled ? 'default' : 'pointer', 'important');
        }
    }

    function mountCopyAreas84() {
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
                    const copyText = buildCumulativeCopyText84(si);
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
        updateCopyButtons84();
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
                btn.className = 'segmented-option custom-tip-wrap' + (unavailable ? ' practice84-speech-style-unavailable' : (value === speechStyle ? ' is-selected' : ''));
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
                if (selector === '#speechStyleControl') updateSpeechStyleHeadings84();
                renderExample();
                renderDrill();
            });
        });
        updateSpeechStyleHeadings84();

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

    selectedTranslationLanguage();
    installTranslationMenuDismissal();
    document.querySelector('#drill1 .info-panel-desc').prepend(createLightbulbIcon());
    renderExample();
    document.querySelectorAll('.info-panel-desc').forEach(desc => {
        if (!desc.querySelector('.p82-lightbulb-icon')) desc.prepend(createLightbulbIcon());
    });
    renderDrill();
    initScriptMode();
    initVoices();
})();
