// Comparison rules only. Never rewrite the saved recognition transcript.
window.DrillAnswer = (() => {
    const readings = new Map();
    const digits = ['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
    for (let n = 1; n < 100; n++) {
        const tens = Math.floor(n / 10), ones = n % 10;
        const reading = (tens ? (tens === 1 ? '' : digits[tens]) + 'じゅう' : '') + digits[ones];
        readings.set(reading, String(n));
        if (tens && !ones) {
            readings.set(reading.replace(/じゅう$/, 'じゅっ'), String(n));
            readings.set(reading.replace(/じゅう$/, 'じっ'), String(n));
        }
    }
    readings.set('しち', '7');
    const kanaNumbers = new RegExp('(?:' + [...readings.keys()].sort((a,b) => b.length-a.length).join('|') + ')(?=じ|こ|ねんまえ|時|個|年前)', 'g');
    const kanjiDigits = '〇一二三四五六七八九';
    function fromKanji(value) {
        if (/^\d+$/.test(value)) return Number(value);
        if (value.includes('十')) {
            const [a,b] = value.split('十');
            if (value.split('十').length !== 2) return null;
            const tens = a ? kanjiDigits.indexOf(a) : 1;
            const ones = b ? kanjiDigits.indexOf(b) : 0;
            return tens > 0 && ones >= 0 ? tens * 10 + ones : null;
        }
        const result = [...value].map(c => c === '零' ? 0 : kanjiDigits.indexOf(c));
        return result.every(n => n >= 0) ? Number(result.join('')) : null;
    }
    function numbers(text) {
        return String(text ?? '').normalize('NFKC')
            .replace(/[〇零一二三四五六七八九十\d]+(?=じ|こ|ねんまえ|時|個|年前)/g, value => {
                const n = fromKanji(value);
                return n === null ? value : String(n);
            })
            .replace(kanaNumbers, value => readings.get(value))
            .replace(/よ(?=じ|時)/g, '4').replace(/く(?=じ|時)/g, '9');
    }
    function kanjiNumbers(text) {
        return String(text ?? '').replace(/\d+(?=時|個|年前)/g, value => {
            const n = Number(value);
            if (n < 1 || n >= 100) return value;
            const tens = Math.floor(n/10), ones = n%10;
            return (tens ? (tens === 1 ? '' : kanjiDigits[tens]) + '十' : '') + (ones ? kanjiDigits[ones] : '');
        });
    }
    function formAllowed(text, style = document.querySelector('#speechStyleControl [aria-pressed="true"]')?.dataset.value || 'formal', japanese) {
        if (japanese) {
            const { question, candidates, normalize, normalizedInput, confirmation, allowNanikaPrefix } = japanese;
            if (style === 'formal' && confirmation === true) return true;
            if (style === 'casual' && question) {
                return !/か[?？]*$/.test(normalizedInput)
                    || candidates.some(candidate => {
                        const value = normalize(candidate);
                        return value === normalizedInput || (
                            allowNanikaPrefix === true && /(?:何か|なにか)$/.test(normalizedInput) &&
                            value.startsWith(normalizedInput)
                        );
                    });
            }
            if (style === 'informal') {
                return !hasInformalFinalParticle(text, normalizedInput, candidates, normalize);
            }
        }
        if (style !== 'formal' || !/[?？]/.test(String(text))) return true;
        const body = String(text).normalize('NFKC')
            .replace(/[\p{P}\p{Z}\s]/gu, '').replace(/(?:よね|よ|ね)$/, '');
        return body.endsWith('か');
    }

    function hasInformalFinalParticle(text, input, candidates, normalize) {
        // Keep punctuation boundaries before comparison normalization removes them.
        const boundary = /([\p{P}]+)/u;
        const splitBoundaries = value => String(value).normalize('NFKC').split(boundary);
        const particle = /(?:よね|よ|ね)$/u;
        const explicitEnds = new Set();
        const inputBoundaries = new Set();
        let inputPrefix = '';
        const inputParts = splitBoundaries(text);
        for (let i = 0; i + 1 < inputParts.length; i += 2) {
            const part = normalize(inputParts[i]);
            const withoutParticle = part.replace(particle, '');
            if (withoutParticle && withoutParticle !== part) explicitEnds.add(inputPrefix + withoutParticle);
            inputPrefix += part;
            inputBoundaries.add(inputPrefix);
        }

        const isCandidatePrefix = candidates.some(candidate => normalize(candidate).startsWith(input));
        return candidates.some(candidate => {
            const parts = splitBoundaries(candidate);
            const clauses = parts.filter((_, index) => index % 2 === 0).map(normalize);
            let prefix = '';
            return clauses.some((clause, index) => {
                if (!clause) return false;
                prefix += clause;
                if (explicitEnds.has(prefix)) return true;
                if (inputBoundaries.has(prefix) || !input.startsWith(prefix)) return false;

                const tail = input.slice(prefix.length);
                const suffix = /^(?:よね|よ|ね)/u.exec(tail)?.[0];
                if (!suffix) return false;
                const rest = tail.slice(suffix.length);
                const remainingCandidate = clauses.slice(index + 1).join('');
                const separator = parts[index * 2 + 1] || '';
                const commaOnly = /^[、,]+$/u.test(separator);
                // A bare particle after a complete sentence can look like the start
                // of the next word. A comma alone does not establish that boundary.
                if (!rest || /^[?？]+$/u.test(rest)) return !isCandidatePrefix || !commaOnly;
                // Infer an unpunctuated boundary only when removing the particle
                // restores a matching continuation, avoiding lexical よ/ね.
                return !isCandidatePrefix && remainingCandidate.startsWith(rest);
            });
        });
    }
    // Comparison-only canonical form for the four Casual progressive contractions.
    // Call only in Casual after punctuation and sentence-final particles are normalized.
    function canonicalizeCasualProgressive(text) {
        return String(text ?? '').replace(/([てで])(なかった|ない|る|た)(?=か?$)/u, '$1い$2');
    }
    const SPEECH_FILLERS = {
        ja: ['えーと', 'えっと', 'あのう', 'あのー', 'うーん', 'えー'],
        de: ['ähm', 'öhm', 'äh', 'öh'],
    };
    const JA_FILLER_RE = new RegExp('^(?:(?:' + SPEECH_FILLERS.ja.join('|') + ')[、,。.?？!！\\s]*)+');
    const DE_FILLER_RE = new RegExp('(?<![\\p{L}\\p{N}])(?:' + SPEECH_FILLERS.de.join('|') + ')(?![\\p{L}\\p{N}])', 'giu');
    function stripSpeechFillers(text, lang) {
        const s = String(text ?? '').normalize('NFKC');
        if (lang === 'ja') {
            return s.replace(JA_FILLER_RE, '').trim();
        }
        if (lang === 'de') {
            return s
                .replace(DE_FILLER_RE, ' ')
                .replace(/\s+([,.;:!?])/g, '$1')
                .replace(/^[\s,.;:!?]+/, '')
                .replace(/\s{2,}/g, ' ')
                .trim();
        }
        return String(text ?? '');
    }
    function isResponseWordOnly(text, { negativeOnly = false } = {}) {
        const cleaned = stripSpeechFillers(text, 'ja')
            .replace(/[\p{P}\p{Z}\s]/gu, '');
        if (negativeOnly) {
            const kana = cleaned.replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 96));
            return /^(?:いいえ|いいや|いや|ううん)$/.test(kana);
        }
        return /^(?:はい|いいえ|うん|ううん)+$/.test(cleaned);
    }
    const COMMON_YN_ALTERNATIVES = {
        morning: [['今日の午前中', '今朝'], ['きょうのごぜんちゅう', 'けさ']],
        meet_friend: [['友達と', '友達に'], ['ともだちと', 'ともだちにあう'.slice(0, 5)]],
    };
    function expandYnAlternatives(text, keys = []) {
        const base = String(text ?? '');
        const results = new Set([base]);
        for (const key of keys) {
            const groups = COMMON_YN_ALTERNATIVES[key] || [];
            for (const pair of groups) {
                for (const src of pair) {
                    for (const current of [...results]) {
                        if (current.includes(src)) {
                            for (const dst of pair) results.add(current.replace(src, dst));
                        }
                    }
                }
            }
        }
        return [...results];
    }
    // Opt-in destination/direction particle (に⇄へ) candidate expansion.
    // Call only for explicit destination phrases (e.g., ['うちに'], ['学校に']) so
    // static location (家にいる), recipient (友だちに電話), and purpose (かえしに行く) are unaffected.
    function expandDestinationParticles(candidates, targets = []) {
        const list = Array.isArray(candidates) ? candidates : [];
        const phraseList = (Array.isArray(targets) ? targets : [targets])
            .map(target => String(target ?? ''))
            .filter(target => target.endsWith('に') || target.endsWith('へ'));
        if (!phraseList.length) return [...list];
        const results = new Set(list);
        for (const target of phraseList) {
            const stem = target.slice(0, -1);
            const pair = [stem + 'に', stem + 'へ'];
            for (const current of [...results]) {
                for (const src of pair) {
                    if (!current.includes(src)) continue;
                    for (const dst of pair) {
                        if (src !== dst) results.add(current.split(src).join(dst));
                    }
                }
            }
        }
        return [...results];
    }
    // Shared mismatch diff: pages supply normalized display-aligned tokens, while
    // this function owns edit-distance alignment, best-candidate selection, and the
    // distinction between incorrect input tokens and missing candidate tokens.
    function computeMismatchDiff(actualTokens, candidateTokenLists) {
        if (!Array.isArray(actualTokens) || !Array.isArray(candidateTokenLists)) {
            throw new TypeError('computeMismatchDiff requires token arrays.');
        }
        const actual = actualTokens.map(token => String(typeof token === 'string' ? token : token?.value ?? token?.c ?? ''));
        let best = null;
        candidateTokenLists.forEach((candidateList, candidateIndex) => {
            if (!Array.isArray(candidateList)) return;
            const candidate = candidateList.map(token => String(typeof token === 'string' ? token : token?.value ?? token?.c ?? ''));
            const n = actual.length, m = candidate.length;
            const costs = Array.from({length:n+1}, () => Array(m+1).fill(0));
            for (let i=0;i<=n;i++) costs[i][0]=i;
            for (let j=0;j<=m;j++) costs[0][j]=j;
            for (let i=1;i<=n;i++) for (let j=1;j<=m;j++) {
                costs[i][j]=Math.min(costs[i-1][j]+1,costs[i][j-1]+1,costs[i-1][j-1]+(actual[i-1]===candidate[j-1]?0:1));
            }
            if (best && costs[n][m] >= best.cost) return;
            const redTokenIndexes=new Set(), missingTokenIndexes=new Set();
            let matchedTokenCount=0;
            let i=n,j=m;
            while(i||j) {
                if(i&&j&&costs[i][j]===costs[i-1][j-1]+(actual[i-1]===candidate[j-1]?0:1)) {
                    if(actual[i-1]!==candidate[j-1]) redTokenIndexes.add(i-1);
                    else matchedTokenCount++;
                    i--;j--;
                } else if(j&&costs[i][j]===costs[i][j-1]+1) {
                    missingTokenIndexes.add(i);j--;
                } else if(i) {
                    redTokenIndexes.add(i-1);i--;
                } else break;
            }
            best={candidateIndex,cost:costs[n][m],redTokenIndexes,missingTokenIndexes,matchedTokenCount};
        });
        return best;
    }

    // The single three-state classifier. Pages supply their accepted candidates and
    // comparison normalizer; optional mandatory-format validation runs before matching.
    function classifyThreeStage(raw, candidates, normalize, isFormatAllowed, { japanese } = {}) {
        if (typeof normalize !== 'function') {
            throw new TypeError('classifyThreeStage requires a comparison normalizer.');
        }
        const normalizedInput = normalize(raw);
        if (!normalizedInput) return null;
        if (typeof isFormatAllowed === 'function' && !isFormatAllowed(raw)) {
            return { judgment: 'mismatch', reason: 'format_constraint' };
        }
        const candidateList = Array.isArray(candidates) ? candidates : [];
        if (japanese) {
            const { style, question, confirmation, allowNanikaPrefix } = japanese;
            if (isResponseWordOnly(raw, { negativeOnly: true })) {
                return { judgment: 'incomplete', reason: 'response_word_only' };
            }
            if (!formAllowed(raw, style, { question, confirmation, allowNanikaPrefix, candidates: candidateList, normalize, normalizedInput })) {
                return { judgment: 'mismatch', reason: 'format_constraint' };
            }
        }
        const normalizedCandidates = candidateList
            .map(candidate => normalize(candidate))
            .filter(Boolean);
        if (normalizedCandidates.includes(normalizedInput)) {
            return { judgment: 'accepted', reason: 'exact_match' };
        }
        if (normalizedCandidates.some(candidate => candidate.startsWith(normalizedInput))) {
            return { judgment: 'incomplete', reason: 'string_prefix' };
        }
        return { judgment: 'mismatch', reason: 'no_candidate_prefix' };
    }
    const JAPANESE_READINGS = Object.freeze([
        ['始め', 'はじめ'], ['初め', 'はじめ'],
        ['飲み', 'のみ'], ['飲ん', 'のん'], ['飲ま', 'のま'], ['飲む', 'のむ'], ['飲め', 'のめ'],
        ['住み', 'すみ'], ['住ん', 'すん'], ['住ま', 'すま'], ['住む', 'すむ'], ['住め', 'すめ'],
        ['起き', 'おき'], ['寝', 'ね'], ['閉め', 'しめ'], ['締め', 'しめ'],
        ['返し', 'かえし'], ['返さ', 'かえさ'], ['返す', 'かえす'], ['返せ', 'かえせ'], ['帰し', 'かえし'],
        ['帰り', 'かえり'], ['帰っ', 'かえっ'], ['帰る', 'かえる'], ['帰ら', 'かえら'], ['帰れ', 'かえれ'],
        ['借り', 'かり'], ['切り', 'きり'], ['切っ', 'きっ'], ['切る', 'きる'], ['切ら', 'きら'], ['切れ', 'きれ'],
        ['忘れ', 'わすれ'], ['買い', 'かい'], ['買っ', 'かっ'], ['買う', 'かう'], ['買わ', 'かわ'], ['買え', 'かえ'],
        ['持って来ない', 'もってこない'], ['持って来る', 'もってくる'], ['持って来い', 'もってこい'],
        ['持ってき', 'もってき'], ['持って来', 'もってき'], ['持ってく', 'もってく'], ['持ってこ', 'もってこ'],
        ['遊び', 'あそび'], ['遊ん', 'あそん'], ['遊ぶ', 'あそぶ'], ['遊ば', 'あそば'], ['遊べ', 'あそべ'], ['覚え', 'おぼえ'],
        ['作ら', 'つくら'], ['作れ', 'つくれ'], ['読め', 'よめ'], ['話せ', 'はなせ'], ['書け', 'かけ'],
        ['入ら', 'はいら'], ['行か', 'いか'], ['行け', 'いけ'],
        ['下さい', 'ください'], ['居ます', 'います'], ['居ません', 'いません'], ['居ない', 'いない'], ['居る', 'いる'],
        ['出掛け', 'でかけ'], ['友達', 'ともだち'], ['昨日', 'きのう'],
        ['朝ご飯', 'あさごはん'], ['朝ごはん', 'あさごはん'], ['朝御飯', 'あさごはん'],
        ['昼ご飯', 'ひるごはん'], ['昼ごはん', 'ひるごはん'], ['昼御飯', 'ひるごはん'],
        ['図書館', 'としょかん'], ['散歩', 'さんぽ'], ['運動', 'うんどう'],
        ['掃除', 'そうじ'], ['洗濯', 'せんたく'], ['宿題', 'しゅくだい'],
        ['教科書', 'きょうかしょ'], ['家族', 'かぞく'],
        ['自転車', 'じてんしゃ'], ['今朝', 'けさ'], ['街', 'まち'], ['軽い', 'かるい'],
        ['お風呂', 'おふろ'], ['御風呂', 'おふろ'], ['風呂', 'ふろ'],
        ['部屋', 'へや'], ['窓', 'まど'], ['髪', 'かみ'], ['映画', 'えいが'], ['犬', 'いぬ'],
    ].sort((a, b) => b[0].length - a[0].length).map(pair => Object.freeze(pair)));
    function normalizeJapaneseReadings(text) {
        let value = String(text ?? '');
        // Month names are a closed, unambiguous context. Convert only complete
        // numeric/kanji month tokens; do not generalize to numbers or 月 alone.
        const monthReadings = [
            ['12月', 'じゅうにがつ'], ['11月', 'じゅういちがつ'], ['10月', 'じゅうがつ'],
            ['1月', 'いちがつ'], ['2月', 'にがつ'], ['3月', 'さんがつ'], ['4月', 'しがつ'],
            ['5月', 'ごがつ'], ['6月', 'ろくがつ'], ['7月', 'しちがつ'], ['8月', 'はちがつ'], ['9月', 'くがつ'],
            ['十二月', 'じゅうにがつ'], ['十一月', 'じゅういちがつ'], ['十月', 'じゅうがつ'],
            ['一月', 'いちがつ'], ['二月', 'にがつ'], ['三月', 'さんがつ'], ['四月', 'しがつ'],
            ['五月', 'ごがつ'], ['六月', 'ろくがつ'], ['七月', 'しちがつ'], ['八月', 'はちがつ'], ['九月', 'くがつ'],
        ].sort((a, b) => b[0].length - a[0].length);
        // Normalize only full-width digits immediately attached to 月. Keep
        // punctuation, spaces, and other raw characters out of this rewrite.
        value = value.replace(/[０-９]{1,2}月/gu, month => month.normalize('NFKC'));
        for (const [month, reading] of monthReadings) value = value.split(month).join(reading);
        for (const [kanji, reading] of JAPANESE_READINGS) {
            value = value.split(kanji).join(reading);
        }
        return value;
    }
    return {
        numbers,
        kanjiNumbers,
        formAllowed,
        canonicalizeCasualProgressive,
        SPEECH_FILLERS,
        stripSpeechFillers,
        isResponseWordOnly,
        COMMON_YN_ALTERNATIVES,
        expandYnAlternatives,
        expandDestinationParticles,
        JAPANESE_READINGS,
        normalizeJapaneseReadings,
        computeMismatchDiff,
        classifyThreeStage,
    };
})();
