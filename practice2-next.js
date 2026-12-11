// New Lesson 2 pages inherit the established recorder and settings without changing Practice 2.1.
const PracticeNext = (()=>{
    const places=[
        {hira:'ぎんこう',kanji:'銀行',romaji:'ginkō',meaning:'bank',zone:'A',kind:'place'},
        {hira:'きっさてん',kanji:'喫茶店',romaji:'kissaten',meaning:'cafe',zone:'B',kind:'place'},
        {hira:'としょかん',kanji:'図書館',romaji:'toshokan',meaning:'library',zone:'far',kind:'place'}
    ];
    const cities=[{hira:'とうきょう',kanji:'東京',romaji:'Tōkyō',meaning:'Tokyo',kind:'city',zone:'A'},{hira:'ロンドン',kanji:'ロンドン',romaji:'Rondon',meaning:'London',kind:'city',zone:'B'},{hira:'ニューヨーク',kanji:'ニューヨーク',romaji:'Nyū Yōku',meaning:'New York',kind:'city',zone:'far'}];
    const countries=[
        {hira:'にほん',kanji:'日本',romaji:'Nihon',meaning:'Japan',kind:'country'},
        {hira:'イギリス',kanji:'イギリス',romaji:'Igirisu',meaning:'United Kingdom',kind:'country'},
        {hira:'フランス',kanji:'フランス',romaji:'Furansu',meaning:'France',kind:'country'},
        {hira:'アメリカ',kanji:'アメリカ',romaji:'Amerika',meaning:'United States',kind:'country'}
    ];
    const people=[
        {hira:'メアリー',kanji:'メアリー',romaji:'Mearī',meaning:'Mary',kind:'person-mary'},
        {hira:'たけし',kanji:'たけし',romaji:'Takeshi',meaning:'Takeshi',kind:'person-takeshi'},
        {hira:'ロバート',kanji:'ロバート',romaji:'Robāto',meaning:'Robert',kind:'person-robert'}
    ];
    const readings=[['弟','おとうと'],['友達','ともだち'],['先生','せんせい'],['クラスメイト','クラスメート'],['何曜日','なんようび'],['土曜日','どようび'],['日曜日','にちようび'],['二十二時','にじゅうにじ'],['22時','にじゅうにじ'],['十三時','じゅうさんじ'],['13時','じゅうさんじ'],['六時','ろくじ'],['6時','ろくじ'],['十時','じゅうじ'],['10時','じゅうじ'],['一時','いちじ'],['1時','いちじ'],['朝六時','あさろくじ'],['朝6時','あさろくじ'],['夜十時','よるじゅうじ'],['夜10時','よるじゅうじ'],['百円','ひゃくえん'],['二百円','にひゃくえん'],['午前6時','ごぜんろくじ'],['午後9時','ごごくじ'],['午後5時','ごごごじ'],['午後2時','ごごにじ'],['午前六時','ごぜんろくじ'],['午後九時','ごごくじ'],['午後五時','ごごごじ'],['午後二時','ごごにじ'],['朝','あさ'],['昼','ひる'],['夜','よる'],['夕方','ゆうがた'],['大阪','おおさか'],['果物','くだもの'],['午後10時','ごごじゅうじ'],['午後1時','ごごいちじ'],['午前9時','ごぜんくじ'],['午後十時','ごごじゅうじ'],['午後一時','ごごいちじ'],['午前九時','ごぜんくじ'],['何時','なんじ'],['今','いま'],['何','なに'],['五千円','ごせんえん'],['六千円','ろくせんえん'],['八千円','はっせんえん'],['九千円','きゅうせんえん'],['一万円','いちまんえん'],['弁当','べんとう'],['六百円','ろっぴゃくえん'],['九百円','きゅうひゃくえん'],['四百円','よんひゃくえん'],['帽子','ぼうし'],['四千円','よんせんえん'],['人','ひと'],['誰','だれ'],['私','わたし'],['武','たけし'],['三万円','さんまんえん'],['3万円','さんまんえん'],['3千円','さんぜんえん'],['2千円','にせんえん'],['3百円','さんびゃくえん'],['円','えん'],['30000円','さんまんえん'],['30,000円','さんまんえん'],['三千円','さんぜんえん'],['3000円','さんぜんえん'],['3,000円','さんぜんえん'],['二千円','にせんえん'],['2000円','にせんえん'],['2,000円','にせんえん'],['三百円','さんびゃくえん'],['300円','さんびゃくえん'],['千円','せんえん']];
    return {items:[...Practice21.items,...places,...people,...cities,...countries,{hira:'おおさか',kanji:'大阪',romaji:'Ōsaka',meaning:'Osaka',kind:'city'},{hira:'パリ',kanji:'パリ',romaji:'Pari',meaning:'Paris',kind:'city'},{hira:'ロサンゼルス',kanji:'ロサンゼルス',romaji:'Rosanzerusu',meaning:'Los Angeles',kind:'city'},{hira:'くだもの',kanji:'果物',romaji:'kudamono',meaning:'fruit',kind:'fruit'}],places,people,cities,countries,readings};
})();
// Practice 2.2 / 2.3: visual demonstratives. Recorder/settings derived from Practice 1.2.
let isManualStop = false;
let hintMode = "hover";
let scriptMode = "hiragana";
let isAutoPlay = true;
let activeRecognitionSession = null;

// Keep the proven Practice 1.2 recorder state and lifecycle structure.
const practice2State = {
    customSelects: {},
    audioUrls: {},
    savedResults: {}
};

const P22_TRANSLATIONS = {
    "ex1-hat-x-a": ["This hat is 1,000 yen.", "Dieser Hut hier kostet 1.000 Yen.", "Questo cappello costa 1.000 yen.", "Ce chapeau-ci coûte 1 000 yens.", "Este sombrero cuesta 1.000 yenes."],
    "ex1-hat-x-b": ["That hat is 3,000 yen.", "Dieser Hut da kostet 3.000 Yen.", "Quel cappello costa 3.000 yen.", "Ce chapeau-là coûte 3 000 yens.", "Ese sombrero cuesta 3.000 yenes."],
    "ex1-hat-x-far": ["That hat over there is 4,000 yen.", "Jener Hut dort kostet 4.000 Yen.", "Quel cappello là costa 4.000 yen.", "Ce chapeau là-bas coûte 4 000 yens.", "Aquel sombrero cuesta 4.000 yenes."],
    "ex1-hat-y-a": ["That hat is 1,000 yen.", "Dieser Hut da kostet 1.000 Yen.", "Quel cappello costa 1.000 yen.", "Ce chapeau-là coûte 1 000 yens.", "Ese sombrero cuesta 1.000 yenes."],
    "ex1-hat-y-b": ["This hat is 3,000 yen.", "Dieser Hut hier kostet 3.000 Yen.", "Questo cappello costa 3.000 yen.", "Ce chapeau-ci coûte 3 000 yens.", "Este sombrero cuesta 3.000 yenes."],
    "ex1-hat-y-far": ["That hat over there is 4,000 yen.", "Jener Hut dort kostet 4.000 Yen.", "Quel cappello là costa 4.000 yen.", "Ce chapeau là-bas coûte 4 000 yens.", "Aquel sombrero cuesta 4.000 yenes."],
    "ex2-price-q": ["How much is this watch?", "Wie viel kostet diese Uhr hier?", "Quanto costa questo orologio?", "Combien coûte cette montre-ci ?", "¿Cuánto cuesta este reloj?"],
    "ex2-price-r": ["That watch is 6,000 yen.", "Diese Uhr da kostet 6.000 Yen.", "Quell'orologio costa 6.000 yen.", "Cette montre-là coûte 6 000 yens.", "Ese reloj cuesta 6.000 yenes."],
    "ex3-food-q": ["Which fruit is 300 yen?", "Welches Obst kostet 300 Yen?", "Quale frutto costa 300 yen?", "Quel fruit coûte 300 yens ?", "¿Qué fruta cuesta 300 yenes?"],
    "ex3-food-r": ["It's that fruit.", "Dieses Obst da.", "È quel frutto.", "C'est ce fruit-là.", "Es esa fruta."],
    "p22_statements_s0_B_0": ["That bag is 2,000 yen.", "Diese Tasche da kostet 2.000 Yen.", "Quella borsa costa 2.000 yen.", "Ce sac-là coûte 2 000 yens.", "Ese bolso cuesta 2.000 yenes."],
    "p22_statements_s0_A_1": ["This bag is 2,000 yen.", "Diese Tasche hier kostet 2.000 Yen.", "Questa borsa costa 2.000 yen.", "Ce sac-ci coûte 2 000 yens.", "Este bolso cuesta 2.000 yenes."],
    "p22_statements_s0_B_2": ["That bag over there is 8,000 yen.", "Jene Tasche dort kostet 8.000 Yen.", "Quella borsa là costa 8.000 yen.", "Ce sac là-bas coûte 8 000 yens.", "Aquel bolso cuesta 8.000 yenes."],
    "p22_statements_s1_B_0": ["That watch is 6,000 yen.", "Diese Uhr da kostet 6.000 Yen.", "Quell'orologio costa 6.000 yen.", "Cette montre-là coûte 6 000 yens.", "Ese reloj cuesta 6.000 yenes."],
    "p22_statements_s1_A_1": ["This watch is 6,000 yen.", "Diese Uhr hier kostet 6.000 Yen.", "Questo orologio costa 6.000 yen.", "Cette montre-ci coûte 6 000 yens.", "Este reloj cuesta 6.000 yenes."],
    "p22_statements_s1_B_2": ["That watch over there is 10,000 yen.", "Jene Uhr dort kostet 10.000 Yen.", "Quell'orologio là costa 10.000 yen.", "Cette montre là-bas coûte 10 000 yens.", "Aquel reloj cuesta 10.000 yenes."],
    "p22_price_s0_A_0_q": ["How much is this bag?", "Wie viel kostet diese Tasche hier?", "Quanto costa questa borsa?", "Combien coûte ce sac-ci ?", "¿Cuánto cuesta este bolso?"],
    "p22_price_s0_A_0_r": ["That bag is 2,000 yen.", "Diese Tasche da kostet 2.000 Yen.", "Quella borsa costa 2.000 yen.", "Ce sac-là coûte 2 000 yens.", "Ese bolso cuesta 2.000 yenes."],
    "p22_price_s0_A_1_q": ["How much is that bag?", "Wie viel kostet diese Tasche da?", "Quanto costa quella borsa?", "Combien coûte ce sac-là ?", "¿Cuánto cuesta ese bolso?"],
    "p22_price_s0_A_1_r": ["This bag is 5,000 yen.", "Diese Tasche hier kostet 5.000 Yen.", "Questa borsa costa 5.000 yen.", "Ce sac-ci coûte 5 000 yens.", "Este bolso cuesta 5.000 yenes."],
    "p22_price_s0_A_2_q": ["How much is that bag over there?", "Wie viel kostet jene Tasche dort?", "Quanto costa quella borsa là?", "Combien coûte ce sac là-bas ?", "¿Cuánto cuesta aquel bolso?"],
    "p22_price_s0_A_2_r": ["That bag over there is 8,000 yen.", "Jene Tasche dort kostet 8.000 Yen.", "Quella borsa là costa 8.000 yen.", "Ce sac là-bas coûte 8 000 yens.", "Aquel bolso cuesta 8.000 yenes."],
    "p22_price_s1_A_0_q": ["How much is this watch?", "Wie viel kostet diese Uhr hier?", "Quanto costa questo orologio?", "Combien coûte cette montre-ci ?", "¿Cuánto cuesta este reloj?"],
    "p22_price_s1_A_0_r": ["That watch is 6,000 yen.", "Diese Uhr da kostet 6.000 Yen.", "Quell'orologio costa 6.000 yen.", "Cette montre-là coûte 6 000 yens.", "Ese reloj cuesta 6.000 yenes."],
    "p22_price_s1_A_1_q": ["How much is that watch?", "Wie viel kostet diese Uhr da?", "Quanto costa quell'orologio?", "Combien coûte cette montre-là ?", "¿Cuánto cuesta ese reloj?"],
    "p22_price_s1_A_1_r": ["This watch is 9,000 yen.", "Diese Uhr hier kostet 9.000 Yen.", "Questo orologio costa 9.000 yen.", "Cette montre-ci coûte 9 000 yens.", "Este reloj cuesta 9.000 yenes."],
    "p22_price_s1_A_2_q": ["How much is that watch over there?", "Wie viel kostet jene Uhr dort?", "Quanto costa quell'orologio là?", "Combien coûte cette montre là-bas ?", "¿Cuánto cuesta aquel reloj?"],
    "p22_price_s1_A_2_r": ["That watch over there is 10,000 yen.", "Jene Uhr dort kostet 10.000 Yen.", "Quell'orologio là costa 10.000 yen.", "Cette montre là-bas coûte 10 000 yens.", "Aquel reloj cuesta 10.000 yenes."],
    "p22_food_s0_A_0_q": ["Which onigiri is 300 yen?", "Welches Onigiri kostet 300 Yen?", "Quale onigiri costa 300 yen?", "Quel onigiri coûte 300 yens ?", "¿Qué onigiri cuesta 300 yenes?"],
    "p22_food_s0_A_0_r": ["It's that onigiri.", "Dieses Onigiri da.", "È quell'onigiri.", "C'est cet onigiri-là.", "Es ese onigiri."],
    "p22_food_s0_A_1_q": ["Which onigiri is 600 yen?", "Welches Onigiri kostet 600 Yen?", "Quale onigiri costa 600 yen?", "Quel onigiri coûte 600 yens ?", "¿Qué onigiri cuesta 600 yenes?"],
    "p22_food_s0_A_1_r": ["It's this onigiri.", "Dieses Onigiri hier.", "È questo onigiri.", "C'est cet onigiri-ci.", "Es este onigiri."],
    "p22_food_s0_A_2_q": ["Which onigiri is 900 yen?", "Welches Onigiri kostet 900 Yen?", "Quale onigiri costa 900 yen?", "Quel onigiri coûte 900 yens ?", "¿Qué onigiri cuesta 900 yenes?"],
    "p22_food_s0_A_2_r": ["It's that onigiri over there.", "Jenes Onigiri dort.", "È quell'onigiri là.", "C'est cet onigiri là-bas.", "Es aquel onigiri."],
    "p22_food_s1_A_0_q": ["Which bento is 1,000 yen?", "Welches Bento kostet 1.000 Yen?", "Quale bento costa 1.000 yen?", "Quel bento coûte 1 000 yens ?", "¿Qué bento cuesta 1.000 yenes?"],
    "p22_food_s1_A_0_r": ["It's that bento.", "Dieses Bento da.", "È quel bento.", "C'est ce bento-là.", "Es ese bento."],
    "p22_food_s1_A_1_q": ["Which bento is 2,000 yen?", "Welches Bento kostet 2.000 Yen?", "Quale bento costa 2.000 yen?", "Quel bento coûte 2 000 yens ?", "¿Qué bento cuesta 2.000 yenes?"],
    "p22_food_s1_A_1_r": ["It's this bento.", "Dieses Bento hier.", "È questo bento.", "C'est ce bento-ci.", "Es este bento."],
    "p22_food_s1_A_2_q": ["Which bento is 3,000 yen?", "Welches Bento kostet 3.000 Yen?", "Quale bento costa 3.000 yen?", "Quel bento coûte 3 000 yens ?", "¿Qué bento cuesta 3.000 yenes?"],
    "p22_food_s1_A_2_r": ["It's that bento over there.", "Jenes Bento dort.", "È quel bento là.", "C'est ce bento là-bas.", "Es aquel bento."],
    "p22_people_mixed_q_0": ["Who is that person?", "Wer ist diese Person da?", "Chi è quella persona?", "Qui est cette personne-là ?", "¿Quién es esa persona?"],
    "p22_people_mixed_r_0": ["This person is Takeshi-san.", "Diese Person hier ist Takeshi-san.", "Questa persona è Takeshi-san.", "Cette personne-ci est Takeshi-san.", "Esta persona es Takeshi-san."],
    "p22_people_mixed_q_1": ["Who is that person?", "Wer ist diese Person da?", "Chi è quella persona?", "Qui est cette personne-là ?", "¿Quién es esa persona?"],
    "p22_people_mixed_r_1": ["This person is Mary-san.", "Diese Person hier ist Mary-san.", "Questa persona è Mary-san.", "Cette personne-ci est Mary-san.", "Esta persona es Mary-san."],
    "p22_people_mixed_q_2": ["Who is that person over there?", "Wer ist jene Person dort?", "Chi è quella persona là?", "Qui est cette personne là-bas ?", "¿Quién es aquella persona?"],
    "p22_people_mixed_r_2": ["That person over there is Robert-san.", "Jene Person dort ist Robert-san.", "Quella persona là è Robert-san.", "Cette personne là-bas est Robert-san.", "Aquella persona es Robert-san."],
    "p22_people_relations_q_0": ["Is that person Y-san's classmate?", "Ist diese Person da Y-sans Mitschüler?", "Quella persona è un compagno di classe di Y-san?", "Cette personne-là est-elle un camarade de classe de Y-san ?", "¿Esa persona es compañero de clase de Y-san?"],
    "p22_people_relations_r_0": ["No, this person is my younger brother.", "Nein, diese Person hier ist mein jüngerer Bruder.", "No, questa persona è mio fratello minore.", "Non, cette personne-ci est mon petit frère.", "No, esta persona es mi hermano menor."],
    "p22_people_relations_q_1": ["Is that person X-san's classmate?", "Ist diese Person da X-sans Mitschüler?", "Quella persona è un compagno di classe di X-san?", "Cette personne-là est-elle un camarade de classe de X-san ?", "¿Esa persona es compañero de clase de X-san?"],
    "p22_people_relations_r_1": ["No, this person is my friend.", "Nein, diese Person hier ist mein Freund.", "No, questa persona è un mio amico.", "Non, cette personne-ci est mon ami.", "No, esta persona es mi amigo."],
    "p22_people_classmate_q_2": ["Which person is Y-san's classmate?", "Welche Person ist Y-sans Mitschüler?", "Quale persona è il compagno di classe di Y-san?", "Quelle personne est le camarade de classe de Y-san ?", "¿Qué persona es el compañero de clase de Y-san?"],
    "p22_people_classmate_r_2": ["It's that person over there.", "Jene Person dort.", "È quella persona là.", "C'est cette personne là-bas.", "Es aquella persona."],
    "p22_d5_adjective_0_q": ["Which umbrella is X-san's umbrella?", "Welcher Regenschirm ist X-sans Regenschirm?", "Quale ombrello è l'ombrello di X-san?", "Quel parapluie est le parapluie de X-san ?", "¿Qué paraguas es el paraguas de X-san?"],
    "p22_d5_adjective_0_r": ["It's that umbrella over there.", "Jener Regenschirm dort.", "È quell'ombrello là.", "C'est ce parapluie là-bas.", "Es aquel paraguas."],
    "p22_d5_adjective_1_q": ["Which umbrella is Y-san's umbrella?", "Welcher Regenschirm ist Y-sans Regenschirm?", "Quale ombrello è l'ombrello di Y-san?", "Quel parapluie est le parapluie de Y-san ?", "¿Qué paraguas es el paraguas de Y-san?"],
    "p22_d5_adjective_1_r": ["It's this umbrella.", "Dieser Regenschirm hier.", "È questo ombrello.", "C'est ce parapluie-ci.", "Es este paraguas."],
    "p22_d5_adjective_2_q": ["Which umbrella is the teacher's umbrella?", "Welcher Regenschirm ist der Regenschirm des Lehrers?", "Quale ombrello è l'ombrello dell'insegnante?", "Quel parapluie est le parapluie du professeur ?", "¿Qué paraguas es el paraguas del profesor?"],
    "p22_d5_adjective_2_r": ["It's this umbrella.", "Dieser Regenschirm hier.", "È questo ombrello.", "C'est ce parapluie-ci.", "Es este paraguas."],
    "p22_d5_pronoun_0_q": ["Which one is X-san's umbrella?", "Welcher ist X-sans Regenschirm?", "Qual è l'ombrello di X-san?", "Lequel est le parapluie de X-san ?", "¿Cuál es el paraguas de X-san?"],
    "p22_d5_pronoun_0_r": ["It's that one over there.", "Der dort drüben.", "È quello là.", "C'est celui là-bas.", "Es aquel de allí."],
    "p22_d5_pronoun_1_q": ["Which one is Y-san's umbrella?", "Welcher ist Y-sans Regenschirm?", "Qual è l'ombrello di Y-san?", "Lequel est le parapluie de Y-san ?", "¿Cuál es el paraguas de Y-san?"],
    "p22_d5_pronoun_1_r": ["It's this one.", "Dieser hier.", "È questo.", "C'est celui-ci.", "Es este."],
    "p22_d5_pronoun_2_q": ["Which one is the teacher's umbrella?", "Welcher ist der Regenschirm des Lehrers?", "Qual è l'ombrello dell'insegnante?", "Lequel est le parapluie du professeur ?", "¿Cuál es el paraguas del profesor?"],
    "p22_d5_pronoun_2_r": ["It's this one.", "Dieser hier.", "È questo.", "C'est celui-ci.", "Es este."],
};

const P23_TRANSLATIONS = {
    "ex1-call-x-intro": ["I'm in Japan.", "Ich bin in Japan.", "Io sono in Giappone.", "Moi, je suis au Japon.", "Yo estoy en Japón."],
    "ex1-call-x-period": ["It's morning here.", "Hier ist es Morgen.", "Qui è mattina.", "Ici, c'est le matin.", "Aquí es por la mañana."],
    "ex1-call-y-q": ["Where are you, Y-san?", "Wo bist du, Y-san?", "Dove sei, Y-san?", "Où es-tu, Y-san ?", "¿Dónde estás, Y-san?"],
    "ex1-call-y-r": ["I'm in the UK.", "Ich bin in Großbritannien.", "Io sono nel Regno Unito.", "Moi, je suis au Royaume-Uni.", "Yo estoy en el Reino Unido."],
    "ex1-call-y-period": ["It's night here.", "Hier ist es Nacht.", "Qui è notte.", "Ici, c'est la nuit.", "Aquí es de noche."],
    "ex1-call-z-q": ["Where is Z-san?", "Wo ist Z-san?", "Dov'è Z-san?", "Où est Z-san ?", "¿Dónde está Z-san?"],
    "ex1-call-z-r": ["Z-san is in the US.", "Z-san ist in den USA.", "Z-san è negli Stati Uniti.", "Z-san est aux États-Unis.", "Z-san está en Estados Unidos."],
    "ex1-call-z-period": ["It's evening over there.", "Dort ist es Abend.", "Là è sera.", "Là-bas, c'est le soir.", "Allí es por la tarde."],
    "p23_describe_s0_0": ["Here is Japan.", "Hier ist Japan.", "Qui è il Giappone.", "Ici, c'est le Japon.", "Aquí es Japón."],
    "p23_describe_s0_1": ["There is France.", "Da ist Frankreich.", "Lì è la Francia.", "Là, c'est la France.", "Ahí es Francia."],
    "p23_describe_s0_2": ["Over there is the US.", "Dort sind die USA.", "Là ci sono gli Stati Uniti.", "Là-bas, ce sont les États-Unis.", "Allí es Estados Unidos."],
    "p23_describe_cities_0": ["Here is Osaka.", "Hier ist Osaka.", "Qui è Osaka.", "Ici, c'est Osaka.", "Aquí es Osaka."],
    "p23_describe_cities_1": ["There is Paris.", "Da ist Paris.", "Lì è Parigi.", "Là, c'est Paris.", "Ahí es París."],
    "p23_describe_cities_2": ["Over there is Los Angeles.", "Dort ist Los Angeles.", "Là è Los Angeles.", "Là-bas, c'est Los Angeles.", "Allí es Los Ángeles."],
    "p23_describe_time_0": ["It's 6:00 a.m. here.", "Hier ist es 6 Uhr morgens.", "Qui sono le 6 di mattina.", "Ici, il est 6 heures du matin.", "Aquí son las 6 de la mañana."],
    "p23_describe_time_1": ["It's 10:00 p.m. there.", "Da ist es 22 Uhr abends.", "Lì sono le 10 di sera.", "Là, il est 22 heures.", "Ahí son las 10 de la noche."],
    "p23_describe_time_2": ["It's 1:00 p.m. over there.", "Dort ist es 13 Uhr nachmittags.", "Là è l'una del pomeriggio.", "Là-bas, il est 13 heures.", "Allí es la 1 de la tarde."],
    "p23_where_d1_s0_0_q": ["Where is Y-san?", "Wo ist Y-san?", "Dov'è Y-san?", "Où est Y-san ?", "¿Dónde está Y-san?"],
    "p23_where_d1_s0_0_r": ["Here is a café.", "Hier ist ein Café.", "Qui c'è una caffetteria.", "Ici, c'est un café.", "Aquí es una cafetería."],
    "p23_where_d1_s0_1_q": ["Where is X-san?", "Wo ist X-san?", "Dov'è X-san?", "Où est X-san ?", "¿Dónde está X-san?"],
    "p23_where_d1_s0_1_r": ["Here is a bank.", "Hier ist eine Bank.", "Qui c'è una banca.", "Ici, c'est une banque.", "Aquí es un banco."],
    "p23_where_d1_s0_2_q": ["Where is Z-san?", "Wo ist Z-san?", "Dov'è Z-san?", "Où est Z-san ?", "¿Dónde está Z-san?"],
    "p23_where_d1_s0_2_r": ["Z-san is at the library.", "Z-san ist in der Bibliothek.", "Z-san è in biblioteca.", "Z-san est à la bibliothèque.", "Z-san está en la biblioteca."],
    "p23_where_d1_s1_0_q": ["Where is the bag?", "Wo ist die Tasche?", "Dov'è la borsa?", "Où est le sac ?", "¿Dónde está el bolso?"],
    "p23_where_d1_s1_0_r": ["The bag is here.", "Die Tasche ist hier.", "La borsa è qui.", "Le sac est ici.", "El bolso está aquí."],
    "p23_where_d1_s1_1_q": ["Where is the book?", "Wo ist das Buch?", "Dov'è il libro?", "Où est le livre ?", "¿Dónde está el libro?"],
    "p23_where_d1_s1_1_r": ["The book is over there.", "Das Buch ist dort.", "Il libro è là.", "Le livre est là-bas.", "El libro está allí."],
    "p23_where_d1_s1_2_q": ["Where is the notebook?", "Wo ist das Notizbuch?", "Dov'è il quaderno?", "Où est le cahier ?", "¿Dónde está el cuaderno?"],
    "p23_where_d1_s1_2_r": ["The notebook is over there, too.", "Das Notizbuch ist auch dort.", "Anche il quaderno è là.", "Le cahier est là-bas aussi.", "El cuaderno también está allí."],
    "p23_where_d1_s1_3_q": ["Where is the pen?", "Wo ist der Stift?", "Dov'è la penna?", "Où est le stylo ?", "¿Dónde está el bolígrafo?"],
    "p23_where_d1_s1_3_r": ["The pen is here.", "Der Stift ist hier.", "La penna è qui.", "Le stylo est ici.", "El bolígrafo está aquí."],
    "p23_where_d1_s2_0_q": ["Is the bag over there?", "Ist die Tasche dort?", "La borsa è là?", "Le sac est-il là-bas ?", "¿El bolso está allí?"],
    "p23_where_d1_s2_0_r": ["No, it's not over there. It's here.", "Nein, nicht dort. Sie ist hier.", "No, non è là. È qui.", "Non, pas là-bas. Il est ici.", "No, no está allí. Está aquí."],
    "p23_where_d1_s2_1_q": ["Is the book here?", "Ist das Buch hier?", "Il libro è qui?", "Le livre est-il ici ?", "¿El libro está aquí?"],
    "p23_where_d1_s2_1_r": ["No, it's not there. It's over there.", "Nein, nicht da. Es ist dort.", "No, non è lì. È là.", "Non, pas là. Il est là-bas.", "No, no está ahí. Está allí."],
    "p23_where_d1_s2_2_q": ["Is the notebook there?", "Ist das Notizbuch da?", "Il quaderno è lì?", "Le cahier est-il là ?", "¿El cuaderno está ahí?"],
    "p23_where_d1_s2_2_r": ["No, it's not here. It's over there.", "Nein, nicht hier. Es ist dort.", "No, non è qui. È là.", "Non, pas ici. Il est là-bas.", "No, no está aquí. Está allí."],
    "p23_where_d1_s2_3_q": ["Is the pen over there?", "Ist der Stift dort?", "La penna è là?", "Le stylo est-il là-bas ?", "¿El bolígrafo está allí?"],
    "p23_where_d1_s2_3_r": ["No, it's not over there. It's here.", "Nein, nicht dort. Er ist hier.", "No, non è là. È qui.", "Non, pas là-bas. Il est ici.", "No, no está allí. Está aquí."],
    "p23_dialogue_s0_0_q": ["Where are you there?", "Wo ist es da?", "Dov'è lì?", "Où êtes-vous là ?", "¿Dónde es ahí?"],
    "p23_dialogue_s0_0_r": ["Here is France.", "Hier ist Frankreich.", "Qui è la Francia.", "Ici, c'est la France.", "Aquí es Francia."],
    "p23_dialogue_s0_1_q": ["Where are you there?", "Wo ist es da?", "Dov'è lì?", "Où êtes-vous là ?", "¿Dónde es ahí?"],
    "p23_dialogue_s0_1_r": ["Here is Japan.", "Hier ist Japan.", "Qui è il Giappone.", "Ici, c'est le Japon.", "Aquí es Japón."],
    "p23_dialogue_s0_2_q": ["Where is Z-san?", "Wo ist Z-san?", "Dov'è Z-san?", "Où est Z-san ?", "¿Dónde está Z-san?"],
    "p23_dialogue_s0_2_r": ["Z-san is in the US.", "Z-san ist in den USA.", "Z-san è negli Stati Uniti.", "Z-san est aux États-Unis.", "Z-san está en Estados Unidos."],
    "p23_dialogue_s1_0_q": ["Where in France is that?", "Wo in Frankreich ist das da?", "Dov'è lì in Francia?", "Où est-ce en France ?", "¿En qué parte de Francia es ahí?"],
    "p23_dialogue_s1_0_r": ["Here is Paris.", "Hier ist Paris.", "Qui è Parigi.", "Ici, c'est Paris.", "Aquí es París."],
    "p23_dialogue_s1_1_q": ["Where in Japan is that?", "Wo in Japan ist das da?", "Dov'è lì in Giappone?", "Où est-ce au Japon ?", "¿En qué parte de Japón es ahí?"],
    "p23_dialogue_s1_1_r": ["Here is Osaka.", "Hier ist Osaka.", "Qui è Osaka.", "Ici, c'est Osaka.", "Aquí es Osaka."],
    "p23_dialogue_s1_2_q": ["Where in the US is Z-san?", "Wo in den USA ist Z-san?", "Dov'è Z-san negli Stati Uniti?", "Où est Z-san aux États-Unis ?", "¿En qué parte de Estados Unidos está Z-san?"],
    "p23_dialogue_s1_2_r": ["Over there is Los Angeles.", "Dort ist Los Angeles.", "Là è Los Angeles.", "Là-bas, c'est Los Angeles.", "Allí es Los Ángeles."],
    "p23_dialogue_s2_0_q": ["What time is it there?", "Wie spät ist es da?", "Che ora è lì?", "Quelle heure est-il là ?", "¿Qué hora es ahí?"],
    "p23_dialogue_s2_0_r": ["It's 10:00 p.m. here.", "Hier ist es 22 Uhr abends.", "Qui sono le 10 di sera.", "Ici, il est 22 heures.", "Aquí son las 10 de la noche."],
    "p23_dialogue_s2_1_q": ["What time is it there?", "Wie spät ist es da?", "Che ora è lì?", "Quelle heure est-il là ?", "¿Qué hora es ahí?"],
    "p23_dialogue_s2_1_r": ["It's 6:00 a.m. here.", "Hier ist es 6 Uhr morgens.", "Qui sono le 6 di mattina.", "Ici, il est 6 heures du matin.", "Aquí son las 6 de la mañana."],
    "p23_dialogue_s2_2_q": ["What time is it over there?", "Wie spät ist es dort?", "Che ora è là?", "Quelle heure est-il là-bas ?", "¿Qué hora es allí?"],
    "p23_dialogue_s2_2_r": ["It's 1:00 p.m. over there.", "Dort ist es 13 Uhr nachmittags.", "Là è l'una del pomeriggio.", "Là-bas, il est 13 heures.", "Allí es la 1 de la tarde."],
    "p23_dialogue_s3_0_q": ["What day of the week is it there?", "Welcher Wochentag ist da?", "Che giorno della settimana è lì?", "Quel jour de la semaine est-on là ?", "¿Qué día de la semana es ahí?"],
    "p23_dialogue_s3_0_r": ["It's Saturday here.", "Hier ist Samstag.", "Qui è sabato.", "Ici, c'est samedi.", "Aquí es sábado."],
    "p23_dialogue_s3_1_q": ["What day of the week is it there?", "Welcher Wochentag ist da?", "Che giorno della settimana è lì?", "Quel jour de la semaine est-on là ?", "¿Qué día de la semana es ahí?"],
    "p23_dialogue_s3_1_r": ["It's Sunday here.", "Hier ist Sonntag.", "Qui è domenica.", "Ici, c'est dimanche.", "Aquí es domingo."],
    "p23_dialogue_s3_2_q": ["What day of the week is it over there?", "Welcher Wochentag ist dort?", "Che giorno della settimana è là?", "Quel jour de la semaine est-on là-bas ?", "¿Qué día de la semana es allí?"],
    "p23_dialogue_s3_2_r": ["It's Saturday over there, too.", "Dort ist auch Samstag.", "Anche là è sabato.", "Là-bas aussi, c'est samedi.", "Allí también es sábado."],
};

const lesson2Translations = {
    '2.2': P22_TRANSLATIONS,
    '2.3': P23_TRANSLATIONS
};
const practice2Translations = lesson2Translations[document.body.dataset.practice];
const practice2Translation = practice2Translations && window.DrillTranslation?.createManager({
    idPrefix: 'lesson2-translation',
    canToggleMenu: () => !activeRecognitionSession && !practice2State.startingRow
});
const practice2TranslationLanguages = ['en', 'de', 'it', 'fr', 'es'];

function practice2TranslationControl(key, visible = true) {
    const translations = practice2Translations?.[key];
    return translations && practice2Translation?.createControl(
        key,
        language => translations[practice2TranslationLanguages.indexOf(language)],
        visible
    );
}

function practice2TranslatedModel(key, model) {
    const control = practice2TranslationControl(key);
    if (!control) return model;

    const wrapper = document.createElement('span');
    wrapper.className = 'lesson2-translated-model';
    wrapper.append(model, control);
    return wrapper;
}

const VOICE_STORAGE_KEY = "october2026.selectedVoiceName";
let preferredVoice = null;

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
    try {
        const voices =
            typeof speechSynthesis !== "undefined"
                ? speechSynthesis.getVoices()
                : [];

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
    } catch (e) {
        console.warn("Voice setup error:", e);
    }
}

if (typeof speechSynthesis !== "undefined") {
    setupPreferredVoice();

    if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => setupPreferredVoice();
    }
}

let currentPlayingAudio = null;
let currentPlayTimeoutId = null;
let activePlayButtons = [];
let currentUtteranceRef = null;

function practice2SyncCitySpeaker() {
    if(!document.querySelector('.p23-city-picture'))return;
    const key=activeRecognitionSession?.rowKey||practice2State.startingRow;
    const control=activePlayButtons[0];
    const row=key?[...document.querySelectorAll('tr[data-p23-recording-key]')].find(e=>e.dataset.p23RecordingKey===key):control?.closest('tr');
    const who=row?.dataset.drillSpeaker||control?.dataset.speaker;
    const picture=row?row.closest('[id$="Container"]')?.querySelector(':scope > .p23-city-picture'):control?.closest('.example-box')?.querySelector('.p23-city-picture');
    document.querySelectorAll('.p23-city-person').forEach(e=>e.classList.toggle('is-speaking',['A','B'].includes(who)&&e.closest('.p23-city-picture')===picture&&e.closest('.p23-city-region').dataset.zone===who));
    document.querySelectorAll('.p23-call-note .conversation-person').forEach(e=>e.classList.toggle('is-speaking',['A','B'].includes(who)&&e.closest('.example-box')?.querySelector('.p23-city-picture')===picture&&e.dataset.person===who));
}

function practice2SyncPhotoSpeaker() {
    const key = activeRecognitionSession?.rowKey || practice2State.startingRow;
    const control = activePlayButtons[0];
    const row = key ? [...document.querySelectorAll('tr[data-speaker-recording-key]')].find(e => e.dataset.speakerRecordingKey === key) : control?.closest('tr');
    const scope = row?.closest('.p21-drill1') || row?.closest('[id$="Container"]');
    const picture = row ? scope?.querySelector(':scope > .p21-drill-picture, :scope > .p2x-picture, :scope > .p23-city-picture') : control?.closest('.example-box')?.querySelector('.p21-distance-board, .p21-drill-picture, .p2x-picture, .p23-city-picture');
    const who = row?.dataset.drillSpeaker || control?.dataset.speaker || picture?.dataset.speaker;
    ConversationDisplay.syncSpeaker({key,row,control,picture,who});
    document.querySelectorAll('.p21-distance-person[data-person], .p2x-person[data-person]').forEach(e => {
        const owner = e.closest('.p21-distance-board, .p21-drill-picture, .p2x-picture');
        e.classList.toggle('is-speaking', Boolean(key || control) && owner === picture && ['A','B'].includes(who) && e.dataset.person === who);
    });
}

function setPlayingStateMultiple(buttons, text) {
    stopAllPlayback();
    activePlayButtons = buttons;

    buttons.forEach(btn => {
        if (!btn) return;

        if (!btn.dataset.originalHtml) {
            btn.dataset.originalHtml = btn.innerHTML;
        }

        btn.disabled = true;
        btn.textContent = text;
    });
    practice2SyncCitySpeaker();
    practice2SyncPhotoSpeaker();
}

function restorePlayButtons() {
    activePlayButtons.forEach(btn => {
        if (!btn) return;

        btn.disabled = false;

        if (btn.dataset.originalHtml) {
            btn.innerHTML = btn.dataset.originalHtml;
        } else {
            btn.innerHTML = "Play";
        }
    });

    activePlayButtons = [];
    practice2SyncCitySpeaker();
    practice2SyncPhotoSpeaker();
}

function stopAllPlayback() {
    document.querySelectorAll(".p2x-speaker-guide").forEach(e=>SpeakerGuide.reset(e));
    document.querySelectorAll('.p23-call-note .conversation-person').forEach(e=>e.classList.remove('is-speaking'));
    document.querySelectorAll('.p23-city-region').forEach(e=>e.classList.remove('is-speaking'));
    document.querySelectorAll('.p23-city-person').forEach(e=>e.classList.remove('is-speaking'));
    document.querySelectorAll('.p21-model-line').forEach(e=>{
        e.classList.remove('is-current-model');
        e.querySelectorAll('.conversation-person').forEach(p=>p.classList.remove('is-speaking'));
    });
    DrillAudio.invalidatePlayback();
    // Detach callbacks before cancel: browsers may deliver an error synchronously.
    if (currentUtteranceRef) {
        currentUtteranceRef.onend = null;
        currentUtteranceRef.onerror = null;
    }
    if (currentPlayingAudio) {
        currentPlayingAudio.onended = null;
        currentPlayingAudio.onerror = null;
    }
    if (currentPlayTimeoutId) {
        clearTimeout(currentPlayTimeoutId);
        currentPlayTimeoutId = null;
    }

    try {
        speechSynthesis.pause();
        speechSynthesis.cancel();
    } catch (e) {}

    currentUtteranceRef = null;

    if (currentPlayingAudio) {
        try {
            currentPlayingAudio.pause();
            currentPlayingAudio.currentTime = 0;
            currentPlayingAudio.src = "";
        } catch (e) {}
        currentPlayingAudio = null;
    }

    restorePlayButtons();
}

// このページの語彙の読みを正規化する。
function convertToHiragana(text) {
    let value=SpeakerGuide.readNames(String(text??''));
    value=value.replace(/(\d[\d,]*)(?:円|えん)/g,(full,amount)=>({30000:'さんまんえん',3000:'さんぜんえん',2000:'にせんえん',300:'さんびゃくえん',100:'ひゃくえん',200:'にひゃくえん',1000:'せんえん',4000:'よんせんえん',600:'ろっぴゃくえん',900:'きゅうひゃくえん',5000:'ごせんえん',6000:'ろくせんえん',8000:'はっせんえん',9000:'きゅうせんえん',10000:'いちまんえん'}[Number(amount.replace(/,/g,''))]||full));
    for(const [from,to] of [...PracticeNext.items.map(o=>[o.kanji,o.hira]),...PracticeNext.readings].sort((a,b)=>b[0].length-a[0].length)) value=value.split(from).join(to);
    return value.replace(/鞄/g,'かばん').replace(/何/g,'なに');
}

function speakText(text, rate = 0.75, onEndCallback) {
    setupPreferredVoice();

    const utterance = new SpeechSynthesisUtterance(
        practice2SpeechText(text)
    );

    utterance.lang = "ja-JP";
    utterance.rate = rate;

    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }

    currentUtteranceRef = utterance;

    let completed = false;

    const finish = () => {
        if (
            completed
            || currentUtteranceRef !== utterance
        ) {
            return;
        }

        completed = true;
        currentUtteranceRef = null;

        if (onEndCallback) {
            onEndCallback();
        }
    };

    utterance.onend = finish;

    utterance.onerror = event => {
        if (
            event.error === "canceled"
            || event.error === "interrupted"
        ) {
            completed = true;

            if (currentUtteranceRef === utterance) {
                currentUtteranceRef = null;
            }

            return;
        }

        finish();
    };

    try {
        DrillAudio.speak(utterance);
    } catch (error) {
        finish();
    }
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

function setupFooterGuide() {
    setupPreferredVoice();
}

function formatWord(word, kanji, romaji, meaning) {
    STTDisplay.register(kanji, word, meaning);
    const displayWord =
        (scriptMode === "kanji" && kanji) ? kanji : word;

    const hintStr = romaji === meaning ? romaji : `${romaji}, ${meaning}`;

    // OFF: Japanese word only
    if (hintMode === "off") {
        return `<span class="target-word">${displayWord}</span>`;
    }

    // Vocab Display: Always show vocabulary hints
    if (hintMode === "paren") {
        return `<span class="practice12-cue-unit display-cue-unit"><span class="target-word">${displayWord}</span><span class="vocab-inline">(${hintStr})</span></span>`;
    }

    // Vocab Hover: Show vocabulary hints on hover
    return `<span class="tooltip-wrap"><span class="target-word">${displayWord}</span><span class="tooltip-tip">${hintStr}</span></span>`;
}

function initSettingsPanel() {
    const scriptControl =
        document.getElementById("scriptModeControl");

    const hintControl =
        document.getElementById("hintModeControl");

    function updateSegmentedSelection(control, selectedValue) {
        if (!control) return;

        control.querySelectorAll("button[data-value]").forEach(button => {
            const selected = button.dataset.value === selectedValue;

            button.classList.toggle("is-selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        });
    }

    // ==========================================
    // Hiragana Only / With漢字
    // ==========================================

    if (scriptControl) {
        updateSegmentedSelection(scriptControl, scriptMode);

        scriptControl.addEventListener("click", event => {
            const button = event.target.closest("button[data-value]");

            if (!button || !scriptControl.contains(button)) return;

            const nextMode = button.dataset.value;

            if (!["hiragana", "kanji"].includes(nextMode)) return;
            if (nextMode === scriptMode) return;

            scriptMode = nextMode;

            updateSegmentedSelection(scriptControl, scriptMode);
            renderAll();
        });
    }

    // ==========================================
    // OFF / Vocab Hover / Vocab Display
    // ==========================================

    if (hintControl) {
        updateSegmentedSelection(hintControl, hintMode);

        hintControl.addEventListener("click", event => {
            const button = event.target.closest("button[data-value]");

            if (!button || !hintControl.contains(button)) return;

            const nextMode = button.dataset.value;

            if (!["off", "hover", "paren"].includes(nextMode)) return;
            if (nextMode === hintMode) return;

            hintMode = nextMode;

            updateSegmentedSelection(hintControl, hintMode);
            renderAll();
        });
    }

    // ==========================================
    // Autostop: checked = ON
    // ==========================================

    const toggleRecordMode =
        document.getElementById("toggleRecordMode");

    const labelAutoRecord =
        document.getElementById("labelAutoRecord");

    if (toggleRecordMode) {
        toggleRecordMode.checked = !isManualStop;

        updateToggleLabelStyle(labelAutoRecord, !isManualStop);

        toggleRecordMode.addEventListener("change", event => {
            isManualStop = !event.target.checked;

            updateToggleLabelStyle(labelAutoRecord, !isManualStop);
        });
    }

    // ==========================================
    // Autoplay: checked = ON
    // ==========================================

    const togglePlaybackMode =
        document.getElementById("togglePlaybackMode");

    const labelAutoPlay =
        document.getElementById("labelAutoPlay");

    if (togglePlaybackMode) {
        togglePlaybackMode.checked = isAutoPlay;

        updateToggleLabelStyle(labelAutoPlay, isAutoPlay);

        togglePlaybackMode.addEventListener("change", event => {
            isAutoPlay = event.target.checked;

            updateToggleLabelStyle(labelAutoPlay, isAutoPlay);
        });
    }
}
function updateToggleLabelStyle(labelEl, isActive) {
    if (!labelEl) return;

    labelEl.className =
        `mode-label ${isActive ? "active-mode" : "inactive-mode"} custom-tip-wrap`;

    const emoji = labelEl.querySelector(".icon-emoji");

    if (emoji) {
        if (isActive) {
            emoji.style.filter = "none";
            emoji.style.opacity = "1";
        } else {
            emoji.style.filter = "grayscale(100%)";
            emoji.style.opacity = "0.55";
        }
    }
}


let renderAll;
function practice2SyncRecordingUI() {
    const blocked = Boolean(
        activeRecognitionSession
        || practice2State.startingRow
    );

    practice2State.lockedControls ??= new Map();

    const locked = practice2State.lockedControls;

    const controls = document.querySelectorAll(
        "#drill1Container button, #drill1Container select, " +
        "#drill2Container button, #drill2Container select, #drill3Container button, #drill4Container button, #drill5Container button"
    );

    if (blocked) {
        // 各操作部品の元の有効・無効状態を保存する。
        controls.forEach(control => {
            if (!locked.has(control)) {
                locked.set(
                    control,
                    control.disabled
                );
            }

            control.disabled = true;
        });

        const session = activeRecognitionSession;

        const view = session
            ? practice2State.views?.[session.rowKey]
            : null;

        if (view) {
            const canStop =
                session.manual
                && !session.stopRequested;

            view.stopBtn.disabled = !canStop;

            view.stopBtn.classList.toggle(
                "stop-btn-active",
                canStop
            );
        }

    } else {
        // 終了後は、選択前・選択後それぞれの元の状態へ戻す。
        locked.forEach((disabled, control) => {
            if (control.isConnected) {
                control.disabled = disabled;
            }
        });

        locked.clear();
    }

    controls.forEach(control => {
        control.style.setProperty(
            "cursor",
            control.disabled
                ? "not-allowed"
                : "pointer",
            "important"
        );
    });
}

function practice2ShowNotice(resultSpan, message) {
    if (!message) return;

    const notice = document.createElement("span");
    notice.className = "lesson2-recording-notice";

    notice.textContent = message + " ";
    notice.style.color = "var(--text-secondary)";

    resultSpan.prepend(notice);
}

// Practice 2.2 / 2.3：共通UI・文体・判定
(() => {
    let speechStyle = "formal";
    const speakerName = who => SpeakerGuide.name(who);

    const busy = () => Boolean(
        activeRecognitionSession || practice2State.startingRow
    );

    const negativeForms = [
        "じゃないです",
        "ではないです",
        "じゃありません",
        "ではありません",
        "じゃない",
        "ではない"
    ];

    const word = (hira, kanji) =>
        scriptMode === "kanji" ? kanji : hira;

    const node = (tag, className = "", text = "") => {
        const element = document.createElement(tag);
        element.className = className;
        element.textContent = text;
        return element;
    };

    const button = (label, tip, action) => {
        const element = node(
            "button",
            "example-button custom-tip-wrap",
            label
        );

        element.type = "button";
        element.append(node("span", "custom-tip-box", tip));

        element.onclick = () => {
            if (!busy()) action?.();
        };

        return element;
    };

    const question = (subject, predicate) => {
        const topic = "は、";
        const ending = speechStyle === "formal" ? "ですか？" : "？";

        return `${subject}${topic}${predicate}${ending}`;
    };

    const statement = (subject, predicate) => {
        const topic = "は、";

        const ending = {
            formal: "です。",
            informal: "だ。",
            casual: "だよ。"
        }[speechStyle];

        return `${subject}${topic}${predicate}${ending}`;
    };

    const response = (predicate, yes) => {
        const prefix = speechStyle === "casual"
            ? (yes ? "うん、" : "ううん、")
            : (yes ? "はい、" : "いいえ、");

        const ending = yes
            ? {
                formal: "です。",
                informal: "だ。",
                casual: "だよ。"
            }[speechStyle]
            : {
                formal: "じゃないです。",
                informal: "じゃない。",
                casual: "じゃないよ。"
            }[speechStyle];

        return prefix + predicate + ending;
    };

    // 比較専用。表示文・録音データは変更しない。
    const normalize = text =>
        practice2Normalize(text)
            .replace(/なん(?=ですか$|$)/, "なに");

    function references(text, style) {
        const value = normalize(text);

        const ending = negativeForms.find(form =>
            value.endsWith(form)
        );

        let values = ending
            ? negativeForms
                .slice(0, style === "formal" ? 4 : 6)
                .map(form =>
                    value.slice(0, -ending.length) + form
                )
            : [value];

        if (style === "casual") {
            values = values.flatMap(value => [
                value,
                value
                    .replace(/^ううん/, "いいえ")
                    .replace(/^うん/, "はい")
            ]);

            const subjects = ['これ','それ','あれ',
                ...PracticeNext.items.flatMap(o=>['あなたの'+o.hira,'あなたの'+o.kanji])];

            values = values.flatMap(value => {
                const subject = subjects
                    .map(normalize)
                    .find(subject => value.startsWith(subject));

                if (!subject) return [value];

                const rest = value
                    .slice(subject.length)
                    .replace(/^は/, "");

                return [
                    subject + rest,
                    subject + "は" + rest
                ];
            });
        }

        return [...new Set(values)];
    }

    const matches = (actual, expected, style) => {
        const value = normalize(actual);

        return DrillAnswer.formAllowed(actual, style) && value.length > 0
            && references(expected, style).includes(value);
    };

    // 保存時だけ判定する。
    // 設定変更時に、保存済み録音の判定をやり直さない。
    processResult = function(
        rawTranscript,
        expectedText,
        getModel,
        resultSpan,
        correctionBox,
        corrListenBtn,
        corrTextSpan,
        getUrl,
        rate,
        key
    ) {
        const modelText = getModel();

        const acceptedTexts=[...new Set([expectedText,modelText,...(practice2State.replyReferences?.[key]?.()||[])])];
        const saved = {
            acceptedTexts,
            rawTranscript: String(rawTranscript ?? ""),
            expectedText,
            modelText,
            speechStyle,
            isCorrect:
                acceptedTexts.some(text=>matches(rawTranscript,text,speechStyle))
        };

        practice2State.savedResults[key] = saved;

        practice2ShowResult(
            {
                stopBtn: practice2State.views[key].stopBtn,
                resultSpan,
                correctionBox,
                corrListenBtn,
                corrTextSpan
            },
            saved,
            key,
            rate
        );

        if (isAutoPlay) {
            DrillAudio.playRelay({
                recordButton: practice2State.views[key].recordBtn,
                result: resultSpan,
                speak: done => speakText(practice2SpeechText(modelText), rate, done),
                url: getUrl
            });
        }
    };

    practice2ShowResult = function(view, saved, key, rate) {
        view.resultSpan.classList.remove("not-recorded-yet");
        const displayed = STTDisplay.format(saved.rawTranscript, {mode:scriptMode, anchor:view.resultSpan, context:[saved.expectedText,saved.modelText].filter(Boolean).join(' ')});

        view.resultSpan.replaceChildren();
        view.resultSpan.style.color = "var(--text-primary)";

        if (saved.isCorrect) {
            FeedbackStatus.appendAccepted(view.resultSpan, displayed);
        } else {
            const candidates = [
                saved.expectedText,
                saved.modelText,
                ...(saved.acceptedTexts||[])
            ]
                .filter(Boolean)
                .flatMap(text =>
                    references(
                        text,
                        saved.speechStyle || "formal"
                    )
                )
                .flatMap(text => [
                    text,
                    text.replace(/なに(?=ですか$|$)/, "なん")
                ]);

            let best = null;

            for (const reference of candidates) {
                const diff = practice2FindDiff(
                    displayed,
                    reference
                );

                if (!best || diff.cost < best.cost) {
                    best = diff;
                }
            }

            best = STTDisplay.projectDiff(best, displayed);
            if (!best) {
                view.resultSpan.append(
                    document.createTextNode(displayed)
                );
            } else {
                const red = text => {
                    const span = node("span", "", text);
                    span.style.color = "var(--error-text)";
                    view.resultSpan.append(span);
                };

                for (let i = 0; i <= best.chars.length; i++) {
                    if (best.gaps.has(i)) red("＿");

                    if (i === best.chars.length) break;

                    if (best.redIndexes.has(i)) {
                        red(best.chars[i]);
                    } else {
                        view.resultSpan.append(
                            document.createTextNode(
                                best.chars[i]
                            )
                        );
                    }
                }
            }

            view.resultSpan.append(
                document.createTextNode(" ")
            );
        }

        if (practice2State.audioUrls[key]) {
            appendPersistedPlayButton(
                view.resultSpan,
                key,
                rate
            );
        }

        view.corrListenBtn.hidden = true;
        view.corrListenBtn.style.display = "none";

        const status = FeedbackStatus.resolve(saved);
        view.correctionBox.style.display =
            status === 'mismatch' ? "inline" : "none";

        FeedbackStatus.setMismatch(view.corrTextSpan, {layout: 'inline', status});
        practice21UpdateRetryWrap(view);
        requestAnimationFrame(() => practice21UpdateRetryWrap(view));
    };

    function listen(getText, label = "🔊きく", onPlay) {
        const element = button(
            label,
            "Listen to the model sentence.",
            () => {
                const text = getText();
                if (!text) return;

                setPlayingStateMultiple(
                    [element],
                    "Playing..."
                );

                onPlay?.();
                practice2SyncPhotoSpeaker();
                speakText(
                    practice2SpeechText(text),
                    0.75,
                    () => stopAllPlayback()
                );
            }
        );

        return element;
    }

    let imageHintSerial=0;
    function imageHint(anchor,o) {
        if(hintMode==='off')return;
        anchor.classList.add('p21-image-hint');anchor.tabIndex=0;
        const tipText=o.hintText||`${o.colorName?o.colorName+" ":""}${noun(o)} (${o.romaji===o.meaning?o.romaji:o.romaji+", "+o.meaning})`;
        anchor.setAttribute('aria-label',o.hintText?`${anchor.textContent}: ${tipText}`:tipText);
        let host=null;
        function close() {
            if(anchor.matches(':hover, :focus'))return;
            host?.remove();host=null;delete anchor.dataset.portalTip;anchor.removeAttribute('aria-describedby');
        }
        function show() {
            if(host)return;
            host=node('span','tooltip-wrap p21-image-tip-host');
            const tip=node('span','tooltip-tip',tipText);
            tip.id=`p21-image-tip-${++imageHintSerial}`;tip.setAttribute('role','tooltip');host.append(tip);
            anchor.dataset.portalTip=tip.id;anchor.setAttribute('aria-describedby',tip.id);
            document.body.append(host);window.DrillTooltips.position(anchor,tip);
        }
        anchor.addEventListener('pointerenter',show);anchor.addEventListener('focus',show);
        anchor.addEventListener('pointerleave',close);anchor.addEventListener('blur',close);
    }

    function modelText(getText, object, placesOnly = false, { withWordTooltips = true } = {}) {
        const span = node("span");
        const text = getText();

        const pattern = placesOnly ? /(あそこ|ここ|そこ|どこ)/g : /(この|その|あの|どの|ここ|そこ|あそこ|どこ|だれ|誰|ですか|ですね|だよね|だね|だよ|です|だ|は、|が、|いくら|の)/g;

        let position = 0;
        const protectedWord=object?noun(object):'';
        const protectedStarts=[];
        if(protectedWord)for(let at=text.indexOf(protectedWord);at!==-1;at=text.indexOf(protectedWord,at+protectedWord.length))protectedStarts.push(at);

        for (const match of text.matchAll(pattern)) {
            if(protectedStarts.some(at=>match.index>=at&&match.index<at+protectedWord.length))continue;
            span.append(
                document.createTextNode(
                    text.slice(position, match.index)
                )
            );

            span.insertAdjacentHTML("beforeend", SemanticDisplay.highlightHTML(match[0]));
            position = match.index + match[0].length;
        }

        span.append(
            document.createTextNode(text.slice(position))
        );

        if(withWordTooltips&&object&&hintMode==='hover') {
            const walker=document.createTreeWalker(span,NodeFilter.SHOW_TEXT),texts=[];
            while(walker.nextNode())texts.push(walker.currentNode);
            for(const textNode of texts) {
                const value=noun(object),parts=textNode.textContent.split(value);
                if(parts.length<2)continue;
                const fragment=document.createDocumentFragment();
                parts.forEach((part,i)=>{if(i){const wordNode=node('span');wordNode.innerHTML=formatWord(object.hira,object.kanji,object.romaji,object.meaning);fragment.append(...wordNode.childNodes);}fragment.append(document.createTextNode(part));});
                textNode.replaceWith(fragment);
            }
        }
        return span;
    }

    function example(container, lines, { responseCue = false } = {}) {
        const box = node("div", "example-box");
        const table = node("table", "drill-example-table");
        const body = node("tbody");

        let responseCell = null;

        for (const [label, cue, getText, buttonLabel] of lines) {
            if (label === "A:" && !responseCue) {
                if (!responseCell) {
                    const row = node("tr");
                    const labelCell = node("td");

                    labelCell.append(
                        node("strong", "example-label-title", label)
                    );

                    responseCell = node("td");
                    responseCell.colSpan = 4;

                    row.append(labelCell, responseCell);
                    body.append(row);
                }

                const answer = node("span", "practice12-example-answer");
                if (responseCell.childElementCount) {
                    const separator = node("span", "practice12-answer-separator", "↔️");
                    separator.setAttribute("aria-hidden", "true");
                    answer.append(separator);
                }
                answer.append(listen(getText, buttonLabel), modelText(getText));
                responseCell.append(answer);

                continue;
            }

            const row = node("tr");

            const labelCell = node("td");
            labelCell.append(
                node("strong", "example-label-title", label)
            );

            const cueCell = node("td");
            cueCell.innerHTML = cue;

            const arrowCell = node("td", "practice12-example-arrow", "👉");

            const listenCell = node("td", "practice12-empty-listen-cell");
            const textCell = node("td", "practice12-example-model");
            textCell.append(listen(getText, buttonLabel), modelText(getText));

            row.append(
                labelCell,
                cueCell,
                arrowCell,
                listenCell,
                textCell
            );

            body.append(row);
        }

        table.append(body);
        box.append(table);
        container.append(box);
    }

    function card(container, number) {
        const box = node("div", "drill-row");
        const table = node("table", "recording-table");
        const columns = node("colgroup");

        columns.append(
            node("col"),
            node("col"),
            node("col")
        );

        columns.children[0].style.width = "34px";

        const body = node("tbody");
        table.append(columns, body);
        box.append(table);
        container.append(box);

        return {body, number};
    }

    function recordingRow(
        card,
        part,
        cue,
        key,
        getText,
        enabled = true,
        isInterrogative = false
    ) {
        const row = node("tr");
        row.dataset.speakerRecordingKey = key;

        const numberCell = node(
            "td",
            "drill-number-cell",
            part === "q" ? card.number : ""
        );

        const cueCell = node("td", "drill-cue-cell");

        if (typeof cue === "string") {
            cueCell.innerHTML = cue;
        } else {
            cueCell.append(cue);
        }

        const cell = node("td");
        const controls = node("div", "recording-controls");
        const actions = node("div", "recording-actions");

        const listenBtn = listen(getText);

        const recordBtn = button(
            "🎙️とる",
            "Record your voice."
        );

        const stopBtn = button(
            "⏹️",
            "Stop recording."
        );

        listenBtn.disabled = !enabled;
        recordBtn.disabled = !enabled;
        stopBtn.disabled = true;

        const resultSpan = node(
            "span",
            "result-text not-recorded-yet",
            "… Not yet"
        );

        const result = node("span", "recording-result");
        result.append(resultSpan);

        actions.append(
            listenBtn,
            recordBtn,
            stopBtn
        );

        if (window.QuestionIndicator && typeof window.QuestionIndicator.attach === "function") {
            window.QuestionIndicator.attach(stopBtn, isInterrogative);
        }

        controls.append(actions, result);

        const correctionBox = node(
            "span",
            "correction-box p21-inline-feedback"
        );

        const corrListenBtn = node("button");
        corrListenBtn.hidden = true;

        const corrTextSpan = node("span");

        correctionBox.append(
            corrListenBtn,
            corrTextSpan
        );

        result.prepend(correctionBox);
        cell.append(controls);

        row.append(
            numberCell,
            cueCell,
            cell
        );

        card.body.append(row);

        bindRecorderEvents(
            recordBtn,
            stopBtn,
            resultSpan,
            correctionBox,
            corrListenBtn,
            corrTextSpan,
            getText,
            getText,
            0.75,
            key
        );

        return {
            row,
            actions,
            cueCell,
            controls,
            listenBtn,
            recordBtn
        };
    }

    function section(id, title, instruction) {
        const container = document.getElementById(id);
        container.replaceChildren();

        const panel = node(
            "div",
            "info-panel info-panel-task1"
        );

        panel.append(
            node("span", "info-panel-title", title),
            node("span", "info-panel-desc instruction-steps", instruction)
        );

        return {container, panel};
    }

    const is22 = document.body.dataset.practice === '2.2';
    const pageKey = is22 ? 'p22' : 'p23';
    const noun=o=>word(o.hira,o.kanji);
    const sound=(speaker,zone)=>zone==='far'?'あ':speaker===zone?'こ':'そ';
    const demonstrative=(speaker,o)=>is22?sound(speaker,o.zone)+'の':o.zone==='far'?'あそこ':speaker===o.zone?'ここ':'そこ';
    const ending=()=>({formal:'です。',informal:'だ。',casual:'だよ。'}[speechStyle]);
    const short=text=>text+ending();
    const adnominal=(speaker,o)=>demonstrative(speaker,o)+noun(o);
    const price=o=>word(o.priceHira,o.priceKanji);
    const priceCue=o=>{
        const text=price(o);
        if(hintMode==='off'||scriptMode==='hiragana')return `<span class="p22-price-cue">${text}</span>`;
        if(hintMode==='paren')return `<span class="practice12-cue-unit display-cue-unit"><span class="target-word">${text}</span><span class="vocab-inline">(${o.priceHira})</span></span>`;
        return `<span class="tooltip-wrap"><span class="target-word">${text}</span><span class="tooltip-tip">${o.priceHira}</span></span>`;
    };
    const describe=(speaker,o)=>is22?statement(adnominal(speaker,o),price(o)):statement(demonstrative(speaker,o),noun(o));
    const vocabulary=o=>formatWord(o.hira,o.kanji,o.romaji,o.meaning);
    const itemsFor=kinds=>kinds.map((kind,i)=>{
        const prices={phone:['さんまんえん','三万円',30000],dictionary:['さんぜんえん','三千円',3000],wallet:['にせんえん','二千円',2000],notebook:['さんびゃくえん','三百円',300]};
        const [priceHira,priceKanji,priceNumber]=prices[kind];
        return {...PracticeNext.items.find(o=>o.kind===kind),zone:['A','B','far'][i],priceHira,priceKanji,priceNumber};
    });
    const merchandise=(kind)=>{
        const base={fruit:['くだもの','果物','kudamono','fruit'],bag:['かばん','カバン','kaban','bag'],clock:['とけい','時計','tokei','clock'],onigiri:['おにぎり','おにぎり','onigiri','rice ball'],bento:['おべんとう','お弁当','obentō','bento']}[kind];
        const values=kind==='fruit'?[300,100,200]:kind==='onigiri'?[300,600,900]:kind==='bento'?[1000,2000,3000]:kind==='clock'?[6000,9000,10000]:[2000,5000,8000];
        const names={100:['ひゃくえん','百円'],200:['にひゃくえん','二百円'],5000:['ごせんえん','五千円'],6000:['ろくせんえん','六千円'],8000:['はっせんえん','八千円'],9000:['きゅうせんえん','九千円'],10000:['いちまんえん','一万円'],300:['さんびゃくえん','三百円'],600:['ろっぴゃくえん','六百円'],900:['きゅうひゃくえん','九百円'],1000:['せんえん','千円'],2000:['にせんえん','二千円'],3000:['さんぜんえん','三千円'],4000:['よんせんえん','四千円']};
        return values.map((priceNumber,i)=>({kind,hira:base[0],kanji:base[1],romaji:base[2],meaning:base[3],zone:['A','B','far'][i],photoKind:kind,priceNumber,priceHira:names[priceNumber][0],priceKanji:names[priceNumber][1]}));
    };
    const places=()=>PracticeNext.places.map(o=>({...o}));
    function panel(container,title,instruction) {
        const p=node('div','info-panel info-panel-task1');
        p.append(node('span','info-panel-title',title),node('span','info-panel-desc',instruction));container.append(p);
    }
    function setButtons(container,labels,property) {
        const index=practice2State[property]??0;
        const isLatin=labels.some(l=>/[A-Za-z]/.test(typeof l==='string'?l:l?.textContent||''));
        const group=node('div','p21-set-switcher'+(isLatin?' p21-set-switcher-latin':''));group.dataset.setState=property;group.setAttribute('role','group');group.setAttribute('aria-label','Practice set');
        labels.forEach((label,i)=>{
            const b=node('button','example-button',label);b.type='button';b.setAttribute('aria-pressed',String(i===index));
            b.onclick=()=>{
                if(busy()||i===index)return;
                const top=b.getBoundingClientRect().top;practice2State[property]=i;renderAll();
                const next=document.querySelector(`[data-set-state="${property}"] button:nth-child(${i+1})`);
                next.focus({preventScroll:true});window.scrollBy(0,next.getBoundingClientRect().top-top);
            };group.append(b);
        });container.append(group);return index;
    }
    function emphasize(context) {SpeakerGuide.play(context,context.dataset.nextSpeaker);}
    const shopAudioCleanups=[];
    function scene(container,objects,{example=false,people=false,which=false,model=false,speakerGuide=example||model}={}) {
        const shop=is22&&!people;
        const hats=shop&&(example||Boolean(objects[0]?.photoKind));
        const photoKind=objects[0]?.photoKind;
        // Coordinates refer to the photographed products, not the surrounding shelf.
        const shopGeometry={
            hats:{centers:[[27,54],[74,54],[50,24]],tops:[47,46,17]},
            bag:{centers:[[27,51],[73,52],[50,23]],tops:[41,43,14.5]},
            clock:{centers:[[27.5,51],[72.5,54],[50,23]],tops:[42,49,15]},
            fruit:{centers:[[27.5,52],[72.5,53],[50,24]],tops:[46,48,19]},
            onigiri:{centers:[[27.5,54],[72.5,54],[50,25]],tops:[49,49,20]},
            bento:{centers:[[30,57],[73,57],[50,28]],tops:[50,50,19]}
        }[photoKind||'hats'];
        const picture=node('div','p21-drill-picture p2x-picture');
        picture.classList.toggle('p2x-shop-picture',shop);picture.classList.toggle('p2x-cropped-picture',shop);
        picture.classList.toggle('p2x-hat-picture',hats);
        picture.classList.toggle('p2x-example-picture',example);picture.classList.toggle('p2x-model-picture',model);picture.classList.toggle('p2x-floor-picture',!is22);
        picture.classList.toggle('p2x-people-picture',people);
        const stage=node('div','p2x-stage');
        const image=node('img','p2x-photo');
        image.src=!is22?'assets/practice23-floors.webp':people?'assets/practice22-people.webp':hats?(photoKind?`assets/practice22-${photoKind}.webp`:'assets/practice22-hats.webp'):'assets/practice22-shelves.webp';
        image.alt=!is22?'Three comic panels: X is on the first floor at the bank, Y on the second floor at the cafe, and neither is on the third floor at the library.':people?'X and Mary stand together in the left foreground, seen from behind and facing the pair on the right. Takeshi, with long dreadlocks, black-framed glasses and a mustard yellow shirt, and Y, in his original navy shirt without glasses, stand farther back on the right and face X and Mary across a clear gap. Robert sits at the back reading a book, far from both pairs.':hats?'Rear view of X on the left and Y on the right, with a baseball cap near X, a sun hat near Y, and a fedora on the upper central shelf.':'X stands on the left beside a nearby shelf, Y stands on the right beside another nearby shelf, and a third shelf is far from both at the back of the shop.';
        if(photoKind)image.alt=`X stands on the left and Y on the right, seen from behind. ${photoKind==='fruit'?'Apples, bananas, and mandarins':photoKind==='onigiri'?'Three groups of two rice balls':photoKind==='bento'?'Three groups of two boxed lunches':photoKind==='bag'?'Three differently shaped bags':'Three differently shaped clocks and watches'}: one near X, one near Y, and one on the upper shelf far from both.`;
        image.width=shop?1774:is22?1536:2172;image.height=shop?887:is22?1024:724;stage.append(image);
        if(is22&&example&&!people) {
            for(const zone of ['A','B','far']) {
                const reach=node('div','p2x-reach');reach.dataset.reach=zone;reach.setAttribute('aria-hidden','true');stage.append(reach);
                const foreground=node('img','p2x-photo p2x-reach-foreground');foreground.src=image.src;foreground.alt='';foreground.dataset.zone=zone;foreground.setAttribute('aria-hidden','true');stage.append(foreground);
            }
        }
        if(!is22) {
            PracticeNext.places.forEach((place,i)=>{
                const label=node('div','p2x-floor-label');label.dataset.zone=place.zone;
                label.append(node('strong','',`${i+1}F · `));
                const name=node('span');name.innerHTML=example&&hintMode==='paren'?noun(place):vocabulary(place);label.append(name);stage.append(label);
            });
        }
        const context=node('p','p21-photo-context p2x-speaker-guide');
        SpeakerGuide.init(context);
        const peoplePositions=hats?{A:[11,78],B:[88,78]}:people?{A:[3,64],B:[85,64]}:is22?{A:[2,4],B:[94,4]}:{A:[6,17],B:[60,17]};
        for(const person of ['A','B']) {
            const label=node('strong','p2x-person',speakerName(person));label.dataset.person=person;
            label.style.left=peoplePositions[person][0]+'%';label.style.top=peoplePositions[person][1]+'%';stage.append(label);
        }
        const audioGrid=node('div','p2x-audio-grid');
        for(const [i,o] of objects.entries()) {
            const position=hats?shopGeometry.centers[['A','B','far'].indexOf(o.zone)]:!is22?{A:[20,84],B:[51,84],far:[84,76]}[o.zone]:people?{A:[35,56],B:[65,56],far:[50,52]}[o.zone]:{A:[25,52],B:[73,53],far:[50,23.5]}[o.zone];
            const target=node('div',people?'p2x-person-target':'p2x-object');target.dataset.zone=o.zone;target.dataset.kind=o.kind;target.dataset.color=o.colorName||'';
            target.style.left=position[0]+'%';target.style.top=position[1]+'%';
            if(photoKind==='clock'){target.style.width=(o.zone==='A'?11:10)+'%';target.style.aspectRatio=o.zone==='B'?'1.8':'1';}
            if(!people) {
                const sprite=node('span','p2x-sprite');
                if(o.kind==='hat'||o.photoKind) {sprite.style.background='none';}
                else if(o.kind==='place') {sprite.classList.add('p2x-place-target');}
                else if(o.kind==='notebook') {sprite.style.backgroundImage="url('assets/practice21-items.webp')";sprite.style.backgroundSize='300% 200%';sprite.style.backgroundPosition='0% 100%';}
                else {sprite.style.backgroundPosition=`${{red:0,blue:50,green:100}[o.colorName||'blue']}% ${{phone:0,dictionary:50,wallet:100}[o.kind]}%`;}
                target.append(sprite);
                if(is22&&(!which||photoKind)) {
                    const tag=node('span','p2x-price',`¥${o.priceNumber.toLocaleString('en-US')}`);
                    if(!example&&!model){tag.classList.add('p2x-price-hint');imageHint(tag,{...o,hintText:o.priceHira});}
                    if(hats) {
                        tag.style.left=position[0]+'%';
                        const itemTop=shopGeometry.tops[['A','B','far'].indexOf(o.zone)];
                        tag.style.top=`calc(${itemTop}% - 3px)`;tag.style.transform='translate(-50%,-100%)';tag.style.bottom='auto';stage.append(tag);
                    }
                    else target.append(tag);
                }
            }
            imageHint(target,people?{...o,hintText:noun(o)}:photoKind==='fruit'?{...o,hintText:['りんご (ringo, apple)','バナナ (banana)','みかん (mikan, mandarin)'][i]}:o);
            if(people)target.setAttribute('aria-label',noun(o));
            stage.append(target);
            if(example) {
                const region=node('div','p2x-distance-label');region.dataset.zone=o.zone;
                region.style.left=(hats?{A:30,B:70,far:68}[o.zone]:position[0])+'%';region.style.top=(hats?(o.zone==='far'?9:57):is22?position[1]+20:39)+'%';
                region.append(node('strong','p21-area-sound'),node('span','p21-area-description'));stage.append(region);
                const buttons=node('div','p21-item-audio p2x-audio');buttons.dataset.zone=o.zone;
                buttons.style.left=(!is22?[17,50,83][i]:position[0])+'%';buttons.style.top=(is22?position[1]+27:73)+'%';
                for(const speaker of ['A','B']) {
                    const b=listen(()=>{select(speaker,o.zone);return describe(speaker,o);},`${speakerName(speaker)}🔊きく`,()=>emphasize(context));
                    b.dataset.speaker=speaker;b.dataset.zone=o.zone;buttons.append(b);
                }
                buttons.style.order=(!is22?['A','B','far']:['A','far','B']).indexOf(o.zone);
                if(hats) {
                    buttons.style.left={A:39,B:61,far:36}[o.zone]+'%';
                    buttons.style.top=(o.zone==='far'?3:37)+'%';
                    stage.append(buttons);
                } else {const heading=node('strong','p2x-audio-heading',noun(o));buttons.prepend(heading);audioGrid.append(buttons);}
            }
        }
        if(which) {
            if(is22) {
                const guide=node('div','p21-which-guide');
                const heading=node('strong');heading.append(node('span','p21-question-sound','ど'),node('span','p21-question-description','Asking about the unknown'));heading.lastElementChild.innerHTML='Asking about <br>the unknown';guide.append(heading);
                guide.insertAdjacentHTML('afterbegin','<svg class="p21-thought-cloud" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true"><path d="M35 20C35 7 65 2 82 12C96-1 130-1 145 10C165-1 197 1 208 13C230 5 261 13 261 28C286 30 295 50 279 62C291 78 270 92 248 87C231 101 200 96 189 87C170 99 139 99 124 88C102 99 72 96 62 85C34 91 12 78 21 61C4 45 10 26 35 20Z"/></svg>');
                const dots=node('span','p21-thought-dots');dots.setAttribute('aria-hidden','true');guide.append(dots);stage.append(guide);
            } else {
                const guide=node('div','p2x-unknown-guide');guide.append(node('strong','','ど：'),node('span','','Asking about the unknown'));picture.append(guide);
            }
        }
        if(shop){const canvas=node('div','p2x-scene-canvas');while(stage.firstChild)canvas.append(stage.firstChild);stage.append(canvas);}
        picture.append(stage);if(example&&!hats)picture.append(audioGrid);
        if(hats&&example){
            const tray=node('div','p2x-compact-audio');tray.setAttribute('aria-label','Model audio: left item, upper item, right item');picture.append(tray);
            const media=matchMedia('(max-width:700px)');
            const moveAudio=()=>{const compact=media.matches;picture.dataset.audioLayout=compact?'tray':'overlay';tray.hidden=!compact;for(const controls of picture.querySelectorAll('.p2x-audio'))(compact?tray:stage.querySelector('.p2x-scene-canvas')).append(controls);};
            moveAudio();media.addEventListener('change',moveAudio);shopAudioCleanups.push(()=>media.removeEventListener('change',moveAudio));
        }
        container.append(picture);
        function select(speaker,zone) {
            picture.dataset.speaker=speaker;picture.dataset.target=zone||'';
            context.dataset.nextSpeaker=speaker;
            stage.querySelectorAll('[data-person]').forEach(e=>e.classList.toggle('is-speaker',e.dataset.person===speaker&&Boolean(context.dataset.speaker)));
            stage.querySelectorAll('.p2x-distance-label').forEach(e=>{
                const value=sound(speaker,e.dataset.zone);e.dataset.sound=value;
                e.querySelector('strong').textContent=value;
                e.querySelector('span').textContent=value==='こ'?'Near the speaker':value==='そ'?'Near the listener':'Far from both';
            });
            stage.querySelectorAll('.p2x-object,.p2x-person-target').forEach(e=>e.classList.toggle('is-target',e.dataset.zone===zone));
            container.querySelectorAll('.p21-model-line').forEach(e=>{
                const selected=e.dataset.modelSpeaker===speaker&&e.dataset.zone===zone;
                e.classList.toggle('is-current-model',selected);if(selected)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current');
            });
        }
        select.announce=speaker=>SpeakerGuide.play(context,speaker);select('A');return select;
    }
    function attach(view,speaker,o,select) {
        view.row.dataset.drillSpeaker=speaker;view.row.dataset.zone=o.zone;
        for(const control of [view.listenBtn,view.recordBtn])for(const event of ['click','focus'])control.addEventListener(event,()=>select(speaker,view.row.dataset.targetPolicy?(event==='focus'||view.row.dataset.targetPolicy==='question'?null:o.zone):o.zone));
    }
    const cityObjects=(drill=false)=>{
        const data=drill?[
            ['おおさか','大阪','Ōsaka','Osaka','あさ','朝','ごぜんろくじ','午前六時','06:00'],
            ['パリ','パリ','Pari','Paris','よる','夜','ごごじゅうじ','午後十時','22:00'],
            ['ロサンゼルス','ロサンゼルス','Rosanzerusu','Los Angeles','ひる','昼','ごごにじ','午後二時','14:00']
        ]:[
            ['とうきょう','東京','Tōkyō','Tokyo','あさ','朝','ごぜんろくじ','午前六時','06:00'],
            ['ロンドン','ロンドン','Rondon','London','よる','夜','ごごくじ','午後九時','21:00'],
            ['ニューヨーク','ニューヨーク','Nyū Yōku','New York','ゆうがた','夕方','ごごごじ','午後五時','17:00']
        ];
        return data.map(([hira,kanji,romaji,meaning,periodHira,periodKanji,timeHira,timeKanji,clock],i)=>({hira,kanji,romaji,meaning,periodHira,periodKanji,timeHira,timeKanji,clock,zone:['A','B','far'][i],kind:'city'}));
    };
    function phoneIcon() {
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
        for(const [key,value] of Object.entries({class:'p23-phone-icon','aria-hidden':'true',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(key,value);
        svg.innerHTML='<path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 18a19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.91-8.67A2 2 0 0 1 3.26 1h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.79a2 2 0 0 1-.45 2.11L7.24 8.89a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.89.34 1.83.58 2.79.7A2 2 0 0 1 22 16.92z"/>';
        return svg;
    }
    function cityScene(container,{example=false,times=false,cityLabels=false,objects=cityObjects(),drill=false,indoor=false,call=false,placeHints=true}={}) {
        const picture=node('div','p21-drill-picture p2x-picture p23-city-picture'+(example?' p2x-example-picture':''));
        picture.classList.toggle('p23-indoor-picture',indoor);picture.classList.toggle('p23-practice-picture',!example);
        const context=node('p','p21-photo-context p2x-speaker-guide');
        if(call){
            context.classList.add('p23-call-note');
            picture.classList.add('p23-call-example');
            const xPerson=node('span','conversation-person','X');xPerson.dataset.person='A';
            const yPerson=node('span','conversation-person','Y');yPerson.dataset.person='B';
            context.append(phoneIcon(),xPerson,node('span','p23-call-arrow',' ↔ '),yPerson);
        } else {
            SpeakerGuide.init(context);
        }
        if(example&&!call){const link=node('p','p23-call-link');link.append(phoneIcon(),node('span','','X ↔ Y'));picture.append(link);}
        const stage=node('div','p23-city-stage'),photo=node('img','p23-city-photo');
        photo.src=indoor?'assets/practice23-places.webp':drill?'assets/practice23-drill-cities.webp':'assets/practice23-cities.webp';photo.width=2172;photo.height=724;
        photo.alt=indoor?'X at the bank and Y at the cafe are on a phone call. Z reads quietly at the library.':'X and Y are on a phone call in different cities. Z is seated having a drink in a third city, not in their conversation.';stage.append(photo);
        for(const [i,o]of objects.entries()) {
            const region=node('div','p23-city-region');region.dataset.zone=o.zone;region.dataset.regionIndex=String(i);region.style.left=(i*100/3)+'%';
            if(example){const caption=node('div','p2x-distance-label');caption.dataset.zone=o.zone;caption.append(node('strong','p21-area-sound'),node('span','p21-area-description'));region.append(caption);}
            if(placeHints){const hint=node('span','p23-city-hint');imageHint(hint,o);region.append(hint);}
            region.append(node('strong','p23-city-person',speakerName(['A','B','C'][i])));
            if(times&&!call){const clock=node('span','p23-city-time',o.clock);imageHint(clock,{...o,hintText:o.timeHira});region.append(clock);}
            if(cityLabels){const label=node('span','p23-city-time p23-city-name',noun(o));imageHint(label,o);region.append(label);}
            stage.append(region);
        }
        picture.append(stage);
        if(example&&call)picture.append(context);
        container.append(picture);
        function select(speaker,zone){
            picture.dataset.speaker=speaker;picture.dataset.target=zone||'';context.dataset.nextSpeaker=speaker;
            picture.querySelectorAll('.p23-city-region').forEach(e=>{const value=sound(speaker,e.dataset.zone);e.dataset.sound=value;e.classList.toggle('is-speaking',Boolean(activePlayButtons.length)&&e.dataset.zone===speaker);e.classList.toggle('is-target',e.dataset.zone===zone);const caption=e.querySelector('.p2x-distance-label');if(caption){caption.querySelector('.p21-area-sound').textContent=value;caption.querySelector('.p21-area-description').textContent=value==='こ'?'Near the speaker':value==='そ'?'Near the listener':'Far from both';}});
            if(example)container.querySelectorAll('.p21-model-line').forEach(e=>e.classList.toggle('is-current-model',e.dataset.modelSpeaker===speaker&&e.dataset.zone===zone));
        }
        select.placeButton=(button,o)=>{const holder=node('div','p23-in-scene-audio');holder.dataset.zone=o.zone;holder.append(button);stage.querySelector(`.p23-city-region[data-zone="${o.zone}"]`).append(holder);};
        select.announce=speaker=>SpeakerGuide.play(context,speaker);select('A');return select;
    }
    const englishCue=(view,parts)=>{
        if(!practice2State.englishCues)return;
        const role=view.cueCell.querySelector('strong')?.cloneNode(true);
        view.cueCell.replaceChildren(...(role?[role,document.createTextNode(' ')]:[]),document.createTextNode(parts.join(' / ')));
    };
    const zoneLabel=zone=>({A:'near X',B:'near Y',far:'far from X & Y'}[zone]);
    const englishDemonstrative=(speaker,o)=>{
        const d=demonstrative(speaker,o);
        if(d==='この')return 'this';
        return `${{'その':'that','あの':'that'}[d]||'which'} (${zoneLabel(o.zone)})`;
    };
    const englishPersonCue=(speaker,o)=>{
        const d=demonstrative(speaker,o);
        if(d==='この')return 'this person';
        return `${{'その':'that person','あの':'that person'}[d]||'which person'} (${zoneLabel(o.zone)})`;
    };
    function renderCitySections(){
        practice2State.exampleCueObserver?.disconnect();
        const attachCity=(view,speaker,o,select)=>{view.row.dataset.drillSpeaker=speaker;view.row.dataset.zone=o.zone;for(const control of [view.listenBtn,view.recordBtn])control.addEventListener('click',()=>select(speaker,o.zone));};
        const identifySpeaker=(view,key)=>{view.row.dataset.p23RecordingKey=key;};
        const p23ZoneLabel=zone=>({A:'near X',B:'near Y',far:"Z's location; far from X & Y"}[zone]);
        const englishPlace=(place,zone)=>{const base={'ここ':'here','そこ':'there','あそこ':'there','Zさん':'Z','Yさん':'Y','Xさん':'X'}[place]||place;return (place==='そこ'||place==='あそこ')?`${base} (${p23ZoneLabel(zone)})`:base;};
        const cs=cityObjects(),whereContainer=document.getElementById('drill2Container'),describeContainer=document.getElementById('drill1Container'),d3=document.getElementById('drill3Container');
        const period=o=>word(o.periodHira,o.periodKanji),time=o=>word(o.timeHira,o.timeKanji);
        const e1=node('section','example-box p2x-example');e1.append(node('h2','p21-distance-heading','ここ・そこ・あそこ・どこ'));
        const countries=cs.map((o,i)=>({...o,...PracticeNext.countries.find(c=>c.hira===['にほん','イギリス','アメリカ'][i])}));
        const selectEx=cityScene(e1,{example:true,times:true,call:true,objects:countries}),list=node('div','p21-model-list p23-speaking-models');
        const header=node('div','p23-example-header');header.append(e1.querySelector('.p21-distance-heading'),e1.querySelector('.p23-call-note'));e1.prepend(header);
        const unknown=node('div','p21-which-guide p23-unknown-guide');
        const unknownHeading=node('strong');unknownHeading.append(node('span','p21-question-sound','ど'),node('span','p21-question-description'));
        unknownHeading.lastElementChild.innerHTML='Asking about<br>the unknown';unknown.append(unknownHeading);
        unknown.insertAdjacentHTML('afterbegin','<svg class="p21-thought-cloud" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true"><path d="M35 20C35 7 65 2 82 12C96-1 130-1 145 10C165-1 197 1 208 13C230 5 261 13 261 28C286 30 295 50 279 62C291 78 270 92 248 87C231 101 200 96 189 87C170 99 139 99 124 88C102 99 72 96 62 85C34 91 12 78 21 61C4 45 10 26 35 20Z"/></svg>');
        const dots=node('span','p21-thought-dots');dots.setAttribute('aria-hidden','true');unknown.append(dots);e1.querySelector('.p23-city-stage').append(unknown);
        list.classList.add('p23-conversation-models');
        const periodCue=o=>formatWord(o.periodHira,o.periodKanji,...{あさ:['asa','morning'],よる:['yoru','night'],ゆうがた:['yūgata','evening']}[o.periodHira]);
        const sentences=[
            {who:'A',object:countries[0],intro:()=>statement(word('わたし','私'),noun(countries[0])),cue:()=>`ここ/${periodCue(countries[0])}`,text:()=>statement('ここ',period(countries[0]))},
            {who:'A',role:'question',object:countries[1],cue:()=>'Yさん/どこ',text:()=>question('Yさん','どこ')},
            {who:'B',role:'answer',object:countries[1],intro:()=>statement(word('わたし','私'),noun(countries[1]))},
            {who:'B',label:'',object:countries[1],cue:()=>`ここ/${periodCue(countries[1])}`,text:()=>statement('ここ',period(countries[1]))},
            {who:'A',role:'question',object:countries[2],cue:()=>'Zさん/どこ',text:()=>question('Zさん','どこ')},
            {who:'B',role:'answer',object:countries[2],intro:()=>statement('Zさん',noun(countries[2]))},
            {who:'B',label:'',object:countries[2],cue:()=>`あそこ/${periodCue(countries[2])}`,text:()=>statement('あそこ',period(countries[2]))}
        ];
        function exampleCueAudio({who,object:o,text}) {
            const audio=node('span','p23-example-audio'),b=listen(()=>{selectEx(who,o.zone);return text();},'🔊きく',()=>selectEx.announce(who));
            b.dataset.speaker=who;b.dataset.zone=o.zone;audio.append(node('span','','👉️'),b);return audio;
        }
        const displayModel=({text,object:o})=>modelText(()=>speechStyle==='formal'?text().replace(/？/g,'。'):text(),o,true);
        const callKeys = [
            ['ex1-call-x-intro', 'ex1-call-x-period'],
            [null, 'ex1-call-y-q'],
            ['ex1-call-y-r'],
            [null, 'ex1-call-y-period'],
            [null, 'ex1-call-z-q'],
            ['ex1-call-z-r'],
            [null, 'ex1-call-z-period']
        ];
        sentences.forEach((sentence, index)=>{
            const [introKey, answerKey] = callKeys[index];
            const {who,object:o,intro,cue,label}=sentence,line=node('div','p21-model-line');line.dataset.modelSpeaker=who;line.dataset.zone=o.zone;if(sentence.role)line.dataset.conversationRole=sentence.role;
            const introduction=node('span','p23-model-intro');if(intro)introduction.append(practice2TranslatedModel(introKey, modelText(intro,o,true)));
            line.append(node('strong','p23-model-speaker',label??speakerName(who)+':'),introduction);
            if(cue){const prompt=node('span','p23-example-cue');prompt.innerHTML=cue();const answer=node('span','p23-model-answer');answer.append(practice2TranslatedModel(answerKey, displayModel(sentence)));line.append(prompt,exampleCueAudio(sentence),answer);}
            list.append(line);
        });
        const dialogueAudio=node('span','p23-dialogue-audio');
        const dialogueButton=button('🔊きく','Play the full X and Y dialogue in sequence.',()=>{
            const playback=[
                {who:'A',object:countries[0],lineIndex:0,getText:sentences[0].intro},
                {who:'A',object:countries[0],lineIndex:0,getText:sentences[0].text},
                {who:'A',object:countries[1],lineIndex:1,getText:sentences[1].text},
                {who:'B',object:countries[1],lineIndex:2,getText:sentences[2].intro},
                {who:'B',object:countries[1],lineIndex:3,getText:sentences[3].text},
                {who:'A',object:countries[2],lineIndex:4,getText:sentences[4].text},
                {who:'B',object:countries[2],lineIndex:5,getText:sentences[5].intro},
                {who:'B',object:countries[2],lineIndex:6,getText:sentences[6].text}
            ].filter(item=>typeof item.getText==='function'&&item.getText());
            if(!playback.length)return;
            let index=0;
            setPlayingStateMultiple([dialogueButton],'Playing...');
            const modelLines=list.querySelectorAll('.p21-model-line');
            const playNext=()=>{
                if(index>=playback.length){
                    stopAllPlayback();
                    selectEx('A');
                    return;
                }
                const item=playback[index++];
                dialogueButton.dataset.speaker=item.who;
                dialogueButton.dataset.zone=item.object.zone;
                selectEx(item.who,item.object.zone);
                practice2SyncCitySpeaker();
                header.querySelectorAll('.conversation-person').forEach(e=>e.classList.toggle('is-speaking',e.dataset.person===item.who));
                modelLines.forEach((l,i)=>{
                    l.classList.toggle('is-current-model',i===item.lineIndex);
                    l.querySelectorAll('.conversation-person').forEach(p=>p.classList.toggle('is-speaking',i===item.lineIndex&&p.dataset.person===item.who));
                });
                const text=speechStyle==='formal'?item.getText().replace(/？/g,'。'):item.getText();
                speakText(practice2SpeechText(text),0.75,playNext);
            };
            playNext();
        });
        dialogueButton.classList.add('p23-dialogue-play-button');
        dialogueAudio.append(dialogueButton);
        header.append(dialogueAudio);
        e1.append(list);describeContainer.append(e1);ConversationDisplay.format();
        const unknownOffset={x:0,y:0};
        function alignExampleCues() {
            if(!list.isConnected)return;
            let width=0;
            list.querySelectorAll('.p21-model-line > .p23-example-cue').forEach(cue=>{
                const measure=cue.cloneNode(true);measure.style.cssText='position:absolute;display:inline-block;width:max-content;max-width:none;white-space:normal;visibility:hidden;';list.append(measure);width=Math.max(width,measure.getBoundingClientRect().width);measure.remove();
            });
            const gap=parseFloat(getComputedStyle(list).columnGap)||0;
            const role=Math.max(...[...list.querySelectorAll('.p23-model-speaker')].map(e=>e.getBoundingClientRect().width));
            const audio=list.querySelector('.p23-example-audio')?.getBoundingClientRect().width||0;
            const available=list.clientWidth-role-audio-gap*3;
            const value=Math.max(0,Math.min(width,available))+'px';
            if(list.style.getPropertyValue('--p23-example-cue-width')!==value)list.style.setProperty('--p23-example-cue-width',value);
            // The SVG cloud extends beyond its label: align its visible contour.
            const frame=unknown.closest('.p23-city-stage').getBoundingClientRect();
            const contour=unknown.querySelector('path').getBoundingClientRect();
            const dx=frame.left+frame.width/3-4-contour.right,dy=frame.bottom-4-contour.bottom;
            if(Math.abs(dx)>.1||Math.abs(dy)>.1){unknownOffset.x+=dx;unknownOffset.y+=dy;unknown.style.translate=`${unknownOffset.x}px ${unknownOffset.y}px`;}

        }
        practice2State.exampleCueObserver=new ResizeObserver(alignExampleCues);practice2State.exampleCueObserver.observe(list);practice2State.exampleCueObserver.observe(unknown.closest('.p23-city-stage'));alignExampleCues();
        // D2 builds location conversations, after the simpler D1 statements.
        const whereSet=[0,1,2].includes(practice2State.whereDrillSet)?practice2State.whereDrillSet:0;practice2State.whereDrillSet=whereSet;
        panel(whereContainer,'Drill 2: Where?',whereSet===0?'💡Ask where each person is. Answer with the place.':whereSet===2?'💡Check the location. Say no and give the correct location.':'💡Ask where each framed item is. Answer with ');
        if(whereSet===1){const instruction=whereContainer.lastElementChild.querySelector('.info-panel-desc');instruction.append(node('span','p23-locative-options','ここ／そこ／あそこ'),document.createTextNode('.'));}
        setButtons(whereContainer,['People','Item1','Item2'],'whereDrillSet');
        const wherePlaces=PracticeNext.places.map(o=>({...o}));
        const selectWhere=cityScene(whereContainer,{indoor:true,objects:wherePlaces,placeHints:whereSet===0});
        const wherePicture=whereContainer.querySelector(':scope > .p23-city-picture');wherePicture.classList.add('p23-where-picture');
        const objectKinds=['bag','book','notebook','pen'];
        const whereObjects=whereSet===0?[]:objectKinds.map((kind,i)=>({...PracticeNext.items.find(o=>o.kind===kind),zone:['A','far','far','B'][i]}));
        const counters={A:0,B:0,far:0};
        whereObjects.forEach(o=>{
            const target=node('span','p23-where-item');target.dataset.kind=o.kind;target.dataset.zone=o.zone;
            const slot=counters[o.zone]++;
            target.style.right='4px';target.style.top=`calc(4px + ${slot} * (28cqw + 4px))`;
            const sprite=node('span','p23-where-sprite');sprite.style.backgroundPosition={bag:'0% 0%',book:'100% 0%',notebook:'0% 100%',pen:'100% 100%'}[o.kind];target.append(sprite);imageHint(target,o);
            wherePicture.querySelector(`.p23-city-region[data-zone="${o.zone}"]`).append(target);
        });
        const whereConversations=whereSet===0?[
            {ask:'A',reply:'B',object:wherePlaces[1],subject:()=>'Yさん'},
            {ask:'B',reply:'A',object:wherePlaces[0],subject:()=>'Xさん'},
            {ask:'B',reply:'A',object:wherePlaces[2],subject:()=>'Zさん'}
        ]:whereObjects.map((o,i)=>({ask:i===3?'A':'B',reply:i===3?'B':'A',object:o,subject:()=>noun(o)}));
        whereConversations.forEach(({ask,reply,object:o,subject},i)=>{
            const c=card(whereContainer,String(i+1)),prefix=`p23_where_d1_s${whereSet}_${i}`,loc=demonstrative(reply,o);
            const replySubject=()=>whereSet===0?(subject()==='Zさん'?'Zさん':'ここ'):noun(o);
            const wrongPlace={zone:['far','B','A','far'][i]},wrongQuestion=demonstrative(ask,wrongPlace),wrongReply=demonstrative(reply,wrongPlace);
            const correct=()=>statement(replySubject(),whereSet===0?noun(o):loc);
            const answer=()=>whereSet===2?response(wrongReply,false)+short(loc):whereSet===1&&i===2?correct().replace(replySubject()+'は、',replySubject()+'も、'):correct();
            practice2State.replyReferences[prefix+'_r']=()=>whereSet===2?(()=>{
                const clause1Negatives=negativeForms.slice(0,speechStyle==='formal'?4:6).flatMap(form=>['','よ','ね','よね'].map(p=>form+p));
                const moCorrect=i===2?correct().replace(replySubject()+'は、',replySubject()+'も、'):null;
                const noPrefix=speechStyle==='casual'?'ううん、':'いいえ、';
                return [
                    correct(),short(loc),
                    ...(moCorrect?[moCorrect,response(wrongReply,false)+moCorrect]:[]),
                    response(wrongReply,false)+short(loc),
                    ...clause1Negatives.flatMap(negative=>[
                        wrongReply+negative+'。'+correct(),
                        wrongReply+negative+'。'+short(loc),
                        ...(moCorrect?[wrongReply+negative+'。'+moCorrect]:[])
                    ]).flatMap(text=>[text,noPrefix+text]),
                    noPrefix+correct(),noPrefix+short(loc)
                ];
            })():whereSet===0?[short(noun(o)),statement(loc,noun(o)),statement(subject()==='Zさん'?'Zさん':word('わたし','私'),noun(o)),...(o.hira==='きっさてん'?[short('カフェ'),statement(loc,'カフェ'),statement(word('わたし','私'),'カフェ')]:[])]:[short(loc),statement(noun(o),loc)];
            const cue=whereSet===0?subject():vocabulary(o);
            const q=recordingRow(c,'q',`<strong>${speakerName(ask)} · Q:</strong> ${cue}/${whereSet===2?wrongQuestion:'どこ'}`,prefix+'_q',()=>question(subject(),whereSet===2?wrongQuestion:'どこ'),true,true);
            const replyCue=whereSet===0?replySubject():vocabulary(o);
            const r=recordingRow(c,'a',`<strong>${speakerName(reply)} · A:</strong> ${whereSet===2?wrongReply+'/'+loc:replyCue+(whereSet===0?'/'+vocabulary(o):i===3?'/'+loc:'')}`,prefix+'_r',answer,true,false);
            identifySpeaker(q,prefix+'_q');identifySpeaker(r,prefix+'_r');
            englishCue(q,[whereSet===0?englishPlace(subject(),o.zone):o.meaning,whereSet===2?englishPlace(wrongQuestion,wrongPlace.zone):'where']);
            englishCue(r,whereSet===2?[englishPlace(wrongReply,wrongPlace.zone),englishPlace(loc,o.zone)]:whereSet===0?[replySubject()==='Zさん'?'Z':'here',o.meaning]:[o.meaning,...(i===3?[englishPlace(loc,o.zone)]:[])]);
            if(whereSet===2)r.actions.append(node('span','p21-response-lead',speechStyle==='casual'?'ううん…':'いいえ…'));
            const select=(who,zone)=>{selectWhere(who,zone);wherePicture.querySelectorAll('.p23-where-item').forEach(e=>e.classList.toggle('is-target',e.dataset.kind===o.kind));};
            attachCity(q,ask,o,select);attachCity(r,reply,o,select);
        });
        panel(describeContainer,'Drill 1: From X’s point of view','💡You are A. Make each sentence using ここ, そこ, or あそこ.');
        const set1=setButtons(describeContainer,['Country','Cities','Time'],'cityDrillSet');
        // D1 and D3 share the same locations and simultaneous winter-standard times.
        const ds=cityObjects(true).map((o,i)=>({...o,country:PracticeNext.countries.find(c=>c.hira===['にほん','フランス','アメリカ'][i]),clock:['6:00','22:00','13:00'][i],timeHira:['あさろくじ','よるじゅうじ','ごごいちじ'][i],timeKanji:['朝六時','夜十時','午後一時'][i]}));
        const drillClockPlaces=ds.map(o=>set1===1?o:{...o,...o.country});
        const timeHints=[['asa rokuji','6 a.m.'],['yoru jūji','10 p.m.'],['gogo ichiji','1 p.m.']];
        const hintPlaces=drillClockPlaces.map((o,i)=>set1===2?{...o,hira:o.timeHira,kanji:o.timeKanji,romaji:timeHints[i][0],meaning:timeHints[i][1]}:o);
        const select1=cityScene(describeContainer,{objects:hintPlaces,drill:true,times:set1===2,cityLabels:set1===1});
        describeContainer.querySelector(':scope > .p23-city-picture').classList.add('p23-describe-picture');
        drillClockPlaces.forEach((o,i)=>{
            const c=card(describeContainer,String(i+1));
            const model=()=>statement(demonstrative('A',o),set1===2?time(o):noun(o));
            const cue=set1===2?formatWord(o.timeHira,o.timeKanji,...timeHints[i]):vocabulary(o);
            const key=set1===1?`p23_describe_cities_${i}`:set1===2?`p23_describe_time_${i}`:`p23_describe_s${set1}_${i}`;
            const r=recordingRow(c,'q',cue,key,model,true,false);attachCity(r,'A',o,select1);identifySpeaker(r,key);englishCue(r,[set1===2?timeHints[i][1]:o.meaning]);
        });
        // D3 reuses the D1 settings and scene for real question/response turns.
        panel(d3,'Drill 3: Ask and answer','💡Ask your partner. Answer from the speaker’s point of view.');
        const dialogueMode=setButtons(d3,['Country','Cities','Time','Day'],'cityDialogueSet');
        const days=[{hira:'にちようび',kanji:'日曜日',romaji:'nichiyōbi',meaning:'Sunday'},{hira:'どようび',kanji:'土曜日',romaji:'doyōbi',meaning:'Saturday'},{hira:'どようび',kanji:'土曜日',romaji:'doyōbi',meaning:'Saturday'}];
        const locations=ds;
        const dialogueHints=locations.map((o,i)=>dialogueMode===3?{...o,...days[i],clock:i===0?'Sun.':'Sat.',timeHira:days[i].hira}:dialogueMode===0?{...o,...o.country}:dialogueMode===2?{...o,hira:o.timeHira,kanji:o.timeKanji,romaji:timeHints[i][0],meaning:timeHints[i][1]}:o);
        const selectDialogue=cityScene(d3,{objects:dialogueHints,drill:true,times:dialogueMode===2||dialogueMode===3,cityLabels:dialogueMode===1});
        d3.querySelector('.p23-city-picture').classList.add('p23-describe-picture','p23-dialogue-picture');
        const turns=dialogueMode===0?[
            {ask:'A',reply:'B',index:1,qsubject:'そこ',rsubject:'ここ'},
            {ask:'B',reply:'A',index:0,qsubject:'そこ',rsubject:'ここ'},
            {ask:'B',reply:'A',index:2,qsubject:'Zさん',rsubject:'Zさん'}
        ]:dialogueMode===1?[
            {ask:'A',reply:'B',index:1,qsubject:'そこ',rsubject:'ここ'},
            {ask:'B',reply:'A',index:0,qsubject:'そこ',rsubject:'ここ'},
            {ask:'A',reply:'B',index:2,qsubject:'Zさん',rsubject:'Zさん'}
        ]:[
            {ask:'A',reply:'B',index:1,qsubject:'そこ',rsubject:'ここ'},
            {ask:'B',reply:'A',index:0,qsubject:'そこ',rsubject:'ここ'},
            {ask:'A',reply:'B',index:2,qsubject:'あそこ',rsubject:'あそこ'}
        ];
        turns.forEach(({ask,reply,index,qsubject,rsubject},i)=>{
            const o=locations[index],c=card(d3,String(i+1)),prefix=`p23_dialogue_s${dialogueMode}_${i}`;
            const cityPhrase=()=>noun(o.country)+'の'+noun(o);
            const qpredicate=()=>dialogueMode===3?word('なんようび','何曜日'):dialogueMode===0?'どこ':dialogueMode===1?noun(o.country)+'のどこ':word('なんじ','何時');
            const rpredicate=()=>dialogueMode===3?word(days[index].hira,days[index].kanji):dialogueMode===0?noun(o.country):dialogueMode===1?cityPhrase():time(o);
            const whereCue=()=>formatWord(o.country.hira+'のどこ',o.country.kanji+'のどこ',o.country.romaji+' no doko','where in '+o.country.meaning);
            const qcue=dialogueMode===3?formatWord('なんようび','何曜日',"nan'yōbi",'what day of the week'):dialogueMode===0?'どこ':dialogueMode===1?whereCue():word('なんじ','何時');
            const rcue=dialogueMode===3?vocabulary(days[index]):dialogueMode===0?vocabulary(o.country):dialogueMode===1?vocabulary(o):formatWord(o.timeHira,o.timeKanji,...timeHints[index]);
            const q=recordingRow(c,'q',`<strong>${speakerName(ask)} · Q:</strong> ${qsubject}/${qcue}`,prefix+'_q',()=>question(qsubject,qpredicate()),true,true);
            const responseSubject=dialogueMode===1?(index===2?'あそこ':'ここ'):rsubject;
            const r=recordingRow(c,'a',`<strong>${speakerName(reply)} · A:</strong> ${responseSubject}/${rcue}`,prefix+'_r',()=>{const text=statement(responseSubject,dialogueMode===1?noun(o):rpredicate());return dialogueMode===3&&i===2?text.replace(responseSubject+'は、',responseSubject+'も、'):text;},true,false);
            practice2State.replyReferences[prefix+'_r']=()=>{
                const alternatives=[short(rpredicate())];
                if(dialogueMode===0)alternatives.push(statement(index===2?'あそこ':word('わたし','私'),rpredicate()));
                if(dialogueMode===1)alternatives.push(short(noun(o)),short(cityPhrase()),statement(rsubject,cityPhrase()),statement(rsubject,noun(o)),statement(index===2?'あそこ':word('わたし','私'),cityPhrase()),statement(index===2?'あそこ':word('わたし','私'),noun(o)));
                if(dialogueMode===3)alternatives.push(statement(rsubject,rpredicate()));
                if(dialogueMode===2)for(const variant of [['朝六時','午前六時','六時'],['夜十時','午後十時','二十二時','十時'],['午後一時','十三時','一時']][index])alternatives.push(short(variant),statement(rsubject,variant),statement(noun(o),variant),statement(noun(o.country),variant));
                return alternatives;
            };
            attachCity(q,ask,o,selectDialogue);attachCity(r,reply,o,selectDialogue);identifySpeaker(q,prefix+'_q');identifySpeaker(r,prefix+'_r');
            englishCue(q,[englishPlace(qsubject,o.zone),dialogueMode===0?'where':dialogueMode===1?'where in '+o.country.meaning:dialogueMode===2?'what time':'what day of the week']);
            englishCue(r,[englishPlace(responseSubject,o.zone),dialogueMode===0?o.country.meaning:dialogueMode===1?o.meaning:dialogueMode===2?timeHints[index][1]:days[index].meaning]);
        });
        const d4=document.getElementById('drill4Container'),cuePanel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
        copy.append(node('span','info-panel-title drill-cue-title','Drill 4: Practice with English cues'),node('span','info-panel-desc drill-cue-description','💡Use English cues for Drills 1–3.'));
        const toggle=node('button','drill-cue-button',practice2State.englishCues?'Display Japanese Cues':'Display English Cues');toggle.type='button';
        toggle.classList.toggle('is-english',Boolean(practice2State.englishCues));toggle.setAttribute('aria-pressed',String(Boolean(practice2State.englishCues)));
        toggle.onclick=()=>{
            if(busy())return;
            practice2State.englishCues=!practice2State.englishCues;renderAll();
            requestAnimationFrame(()=>{const example=document.querySelector('#drill1Container .info-panel:not(.drill-cue-panel)');if(!example)return;const style=getComputedStyle(example),line=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.5;window.scrollTo({top:Math.max(0,window.scrollY+example.getBoundingClientRect().top-line),behavior:'smooth'});});
        };
        cuePanel.append(copy,toggle);d4.append(cuePanel);
    }

    function formatConversationRoles() { ConversationDisplay.format(); }

    function renderSections() {
        shopAudioCleanups.splice(0).forEach(cleanup=>cleanup());
        for(const id of ['drill1Container','drill2Container','drill3Container','drill4Container','drill5Container']){const c=document.getElementById(id);if(c){c.replaceChildren();c.hidden=false;}}
        if(!is22){renderCitySections();return;}
        const d1=document.getElementById('drill1Container');
        const exObjects=is22?[['A','せんえん','千円',1000],['B','さんぜんえん','三千円',3000],['far','よんせんえん','四千円',4000]].map(([zone,priceHira,priceKanji,priceNumber])=>({kind:'hat',hira:'ぼうし',kanji:'帽子',romaji:'bōshi',meaning:'hat',zone,priceHira,priceKanji,priceNumber})):places();
        const box=node('section','example-box p2x-example');
        box.append(node('h2','p21-distance-heading',is22?'この・その・あの + noun':'ここ・そこ・あそこ: three places, three floors'));
        const selectExample=scene(box,exObjects,{example:true});
        const list=node('div','p21-model-list');
        if(is22) {
            list.classList.add('p2x-speaker-models');
            for(const speaker of ['A','B']) {
                const group=node('section','p21-model-group');group.classList.add('p2x-speaker-group');group.append(node('h3','',speakerName(speaker)));
                const sentences=node('div','p2x-speaker-sentences');
                for(const o of exObjects) {
                    const row=node('p','p21-model-line');row.dataset.modelSpeaker=speaker;row.dataset.zone=o.zone;
                    const key = `ex1-hat-${speaker === 'A' ? 'x' : 'y'}-${o.zone.toLowerCase()}`;
                    row.append(practice2TranslatedModel(key, modelText(()=>describe(speaker,o),o)));sentences.append(row);
                }group.append(sentences);list.append(group);
            }
        } else {
            for(const o of exObjects) {
                const group=node('section','p21-model-group'),heading=node('h3');heading.innerHTML=vocabulary(o);group.append(heading);
                for(const speaker of ['A','B']) {
                    const row=node('p','p21-model-line');row.dataset.modelSpeaker=speaker;row.dataset.zone=o.zone;
                    row.append(node('strong','',`${speakerName(speaker)}：`),modelText(()=>describe(speaker,o),o));group.append(row);
                }list.append(group);
            }
        }
        box.append(list);d1.append(box);selectExample('A');
        if(is22)renderPriceStatements(d1);
        else {
        panel(d1,is22?'Drill 1: この・その・あの + noun':'Drill 1: Describe each place',is22?'💡X, then Y: Name each object and say its price.':(practice2State.describeSet===1?'💡X, then Y: Say where each object is.':'💡X, then Y: Name the three places.'));
        const set1=setButtons(d1,['Set 1','Set 2'],'describeSet');
        const objects=is22?itemsFor(set1===0?['phone','wallet','dictionary']:['notebook','dictionary','wallet']):places();
        if(!is22&&set1===1)objects.splice(0,objects.length,...itemsFor(['phone','dictionary','wallet']));
        const select1=scene(d1,objects);
        for(const speaker of ['A','B']) {
            const order=[...objects].sort((a,b)=>['こ','そ','あ'].indexOf(sound(speaker,a.zone))-['こ','そ','あ'].indexOf(sound(speaker,b.zone)));
            order.forEach((o,i)=>{
                const current=card(d1,`${speakerName(speaker)}${i+1}`),cue=`<strong>${speakerName(speaker)}:</strong> ${demonstrative(speaker,o)}${is22?'/'+vocabulary(o)+'/'+price(o):'/'+vocabulary(o)}`;
                const row=recordingRow(current,'q',cue,`${pageKey}_d1_s${set1}_${speaker}_${i}`,()=>!is22&&set1===1?statement(noun(o),demonstrative(speaker,o)):describe(speaker,o),true,false);attach(row,speaker,o,select1);
            });
        }
        }
        if(is22){renderPriceDialogue(document.getElementById('drill2Container'));renderFoodChoosing(document.getElementById('drill3Container'));renderPeopleChoosing(document.getElementById('drill4Container'));renderUmbrellaComparison(document.getElementById('drill5Container'));renderEnglishCuePanel(document.getElementById('drill5Container'));}
        else {renderDialogue();renderChoosing();}
    }
    function renderPriceStatements(container) {
        panel(container,'Drill 1: この・その・あの＋Noun','💡Name the item and say its price.');
        const set=setButtons(container,[word('かばん','カバン'),word('とけい','時計')],'describeSet'),objects=merchandise(set===0?'bag':'clock'),select=scene(container,objects,{speakerGuide:false});
        [['B',objects[0]],['A',objects[0]],['B',objects[2]]].forEach(([speaker,o],i)=>{
            const current=card(container,String(i+1));
            const row=recordingRow(current,'q',`<strong>${speakerName(speaker)}:</strong> ${demonstrative(speaker,o)}/${vocabulary(o)}/Price`,`p22_statements_s${set}_${speaker}_${i}`,()=>describe(speaker,o),true,false);
            englishCue(row,[englishDemonstrative(speaker,o),o.meaning,'price']);
            attach(row,speaker,o,select);
        });
        select('B');
    }

    function exampleCue(html) {
        const cue=node('span','p22-example-cue');cue.innerHTML=html;
        const group=node('span','p22-cue-arrow');group.append(cue,node('span','p22-example-arrow','👉️'));
        return group;
    }
    function priceConversationExample(container) {
        const objects=merchandise('clock');objects[1]={...objects[1],priceNumber:4000,priceHira:'よんせんえん',priceKanji:'四千円'};
        const sample=objects[0],box=node('section','example-box p2x-dialogue-example p2x-price-example');
        const select=scene(box,objects,{model:true}),q=node('p','example-text-layout p22-conversation-line'),r=node('p','example-text-layout p22-conversation-line');
        q.append(node('strong','','X · Q: '),exampleCue(`${demonstrative('A',sample)}/${vocabulary(sample)}/${formatWord('いくら','いくら','ikura','how much')}`),listen(()=>{select('A','A');return question(adnominal('A',sample),'いくら');},'🔊きく',()=>select.announce('A')),practice2TranslatedModel('ex2-price-q', modelText(()=>question(adnominal('A',sample),'いくら'),sample,false,{withWordTooltips:false})));
        r.append(node('strong','','Y · A: '),exampleCue(`${demonstrative('B',sample)}/${vocabulary(sample)}/${priceCue(sample)}`),listen(()=>{select('B','A');return statement(adnominal('B',sample),price(sample));},'🔊きく',()=>select.announce('B')),practice2TranslatedModel('ex2-price-r', modelText(()=>statement(adnominal('B',sample),price(sample)),sample,false,{withWordTooltips:false})));for (const line of [q, r]) line.append(line.querySelector(':scope > button'));
        box.append(q,r);container.append(box);
    }
    function renderPriceDialogue(container) {
        priceConversationExample(container);
        panel(container,'Drill 2: いくらですか','💡X: Ask the price and answer.');
        const set=setButtons(container,[word('かばん','カバン'),word('とけい','時計')],'priceDialogueSet'),objects=merchandise(set===0?'bag':'clock'),select=scene(container,objects);
        objects.forEach((o,i)=>{
            const current=card(container,String(i+1)),prefix=`p22_price_s${set}_A_${i}`;
            const q=recordingRow(current,'q',`<strong>X · Q:</strong> ${demonstrative('A',o)}/${vocabulary(o)}/${formatWord('いくら','いくら','ikura','how much')}`,prefix+'_q',()=>question(adnominal('A',o),'いくら'),true,true);
            const r=recordingRow(current,'a',`<strong>Y · A:</strong> ${practice2State.englishCues?'adjective / '+o.meaning:'…の/'+vocabulary(o)}`,prefix+'_r',()=>statement(adnominal('B',o),price(o)),true,false);
            englishCue(q,[englishDemonstrative('A',o),o.meaning,'how much']);
            englishCue(r,['adjective',o.meaning]);
            attach(q,'A',o,select);attach(r,'B',o,select);
        });
    }
    function renderFoodChoosing(container) {
        const exampleObjects=merchandise('fruit'),sample=exampleObjects[0],box=node('section','example-box p2x-dialogue-example p2x-food-example');
        const selectExample=scene(box,exampleObjects,{which:true,model:true});
        box.querySelector('.p2x-picture').dataset.whTargets='true';
        const qText=o=>'どの'+noun(o)+'が、'+price(o)+(speechStyle==='formal'?'ですか？':'？');
        const q=node('p','example-text-layout p22-conversation-line'),r=node('p','example-text-layout p22-conversation-line');
        q.append(node('strong','','X · Q: '),exampleCue(`どの/${vocabulary(sample)}/${priceCue(sample)}`),listen(()=>{selectExample('A',null);return qText(sample);},'🔊きく',()=>selectExample.announce('A')),practice2TranslatedModel('ex3-food-q', modelText(()=>qText(sample),sample,false,{withWordTooltips:false})));
        r.append(node('strong','','Y · A: '),exampleCue(`${demonstrative('B',sample)}/${vocabulary(sample)}`),listen(()=>{selectExample('B',sample.zone);return short(adnominal('B',sample));},'🔊きく',()=>selectExample.announce('B')),practice2TranslatedModel('ex3-food-r', modelText(()=>short(adnominal('B',sample)),sample,false,{withWordTooltips:false})));for(const [line,policy]of [[q,'question'],[r,'answer']]){const b=line.querySelector('button');b.dataset.targetPolicy=policy;b.dataset.targetZone=sample.zone;}
        for (const line of [q, r]) line.append(line.querySelector(':scope > button'));
        box.append(q,r);container.append(box);
        panel(container,'Drill 3: どの＋Noun','💡Ask with どの＋noun.');
        const set=setButtons(container,['おにぎり',word('おべんとう','お弁当')],'choosingSet'),objects=merchandise(set===0?'onigiri':'bento'),select=scene(container,objects,{which:false,speakerGuide:false});
        container.querySelector(':scope > .p2x-picture').dataset.whTargets='true';
        objects.forEach((o,i)=>{
            const current=card(container,String(i+1)),prefix=`p22_food_s${set}_A_${i}`;
            const q=recordingRow(current,'q',`<strong>X · Q:</strong> どの/${vocabulary(o)}/${priceCue(o)}`,prefix+'_q',()=>qText(o),true,true);
            practice2State.replyReferences[prefix+'_r']=()=>[adnominal('B',o)+'が、'+price(o)+ending(),statement(adnominal('B',o),price(o))];
            const r=recordingRow(current,'a',`<strong>Y · A:</strong> ${practice2State.englishCues?'adjective / '+o.meaning:'…の/'+vocabulary(o)}`,prefix+'_r',()=>short(adnominal('B',o)),true,false);
            q.row.dataset.targetPolicy='question';r.row.dataset.targetPolicy='answer';
            englishCue(q,['which',o.meaning,o.priceNumber+' yen']);
            englishCue(r,['adjective',o.meaning]);
            attach(q,'A',o,select);attach(r,'B',o,select);
        });
    }
    function renderPeopleChoosing(container) {
        const relationshipSet=practice2State.peopleConversationSet===1;
        const objects=PracticeNext.people.map((o,i)=>({...o,zone:['A','B','far'][i]}));
        panel(container,'Drill 4: どの＋Noun / だれ for people','');
        const instruction=container.lastElementChild.querySelector('.info-panel-desc');
        instruction.append(document.createTextNode('💡Use '),node('strong','grammar-highlight','だれ'),document.createTextNode(' to ask who a person is.'));
        setButtons(container,['Set 1','Set 2'],'peopleConversationSet');
        const select=scene(container,objects,{people:true,speakerGuide:false});
        const turns=[{asker:'A',answerer:'B',object:objects[1],full:true},{asker:'B',answerer:'A',object:objects[0],full:true},{asker:'A',answerer:'B',object:objects[2],full:true}];
        turns.forEach(({asker,answerer,object:o,full},i)=>{
            const c=card(container,String(i+1)),prefix=relationshipSet?'p22_people_relations':'p22_people_mixed';
            const subject=speaker=>demonstrative(speaker,o)+word('ひと','人');
            const personCue=speaker=>demonstrative(speaker,o)+word('ひと','人');
            const neutralPersonCue = '…の' + (scriptMode === 'kanji' ? '人' : 'ひと');
            if(relationshipSet){
                if(i===2){
                    const key='p22_people_classmate';
                    const mine=()=>word('わたし','私')+'のクラスメート';
                    const which=()=>word('どのひと','どの人');
                    const q=recordingRow(c,'q',`<strong>${speakerName(asker)} · Q:</strong> ${formatWord('Yさんのクラスメート','Yさんのクラスメート','Y-san no kurasumēto','Y’s classmate')}/${which()}`,key+'_q_2',()=>question('Yさんのクラスメート',which()),true,true);
                    practice2State.replyReferences[key+'_r_2']=()=>[short(subject(answerer)),statement(mine(),subject(answerer))];
                    const r=recordingRow(c,'a',`<strong>${speakerName(answerer)} · A:</strong> ${neutralPersonCue}`,key+'_r_2',()=>short(subject(answerer)),true,false);
                    q.row.dataset.targetPolicy='question';r.row.dataset.targetPolicy='answer';
                    englishCue(q,["Y's classmate",'which person']);
                    englishCue(r,['… person']);
                    container.querySelector(':scope > .p2x-picture').dataset.whTargets='true';
                    attach(q,asker,o,select);attach(r,answerer,o,select);return;
                }
                const relation=[{hira:'おとうと',kanji:'弟',romaji:'otōto',meaning:'younger brother'},{hira:'ともだち',kanji:'友達',romaji:'tomodachi',meaning:'friend'}][i];
                const predicate=()=>word('わたし','私')+'の'+noun(relation);
                const correct=()=>statement(subject(answerer),predicate());
                const no=()=>speechStyle==='casual'?'ううん、':'いいえ、';
                const classmate=()=>speakerName(answerer)+'さんのクラスメート';
                const q=recordingRow(c,'q',`<strong>${speakerName(asker)} · Q:</strong> ${personCue(asker)}/${formatWord(speakerName(answerer)+'さんのクラスメート',speakerName(answerer)+'さんのクラスメート',speakerName(answerer)+'-san no kurasumēto',speakerName(answerer)+"’s classmate")}`,`${prefix}_q_${i}`,()=>question(subject(asker),classmate()),true,true);
                const key=`${prefix}_r_${i}`;
                practice2State.replyReferences[key]=()=>[no()+correct(),no()+short(predicate()),no()+short(noun(relation)),response(word('わたし','私')+'のクラスメート',false)+correct(),response(word('わたし','私')+'のクラスメート',false)+short(predicate()),response(word('わたし','私')+'のクラスメート',false)+short(noun(relation))].flatMap(text=>[text,text.replace(/^(?:いいえ|ううん)、/,'')]);
                const r=recordingRow(c,'a',`<strong>${speakerName(answerer)} · A:</strong> ${neutralPersonCue}/${formatWord('わたしの'+relation.hira,'私の'+relation.kanji,'watashi no '+relation.romaji,'my '+relation.meaning)}`,key,()=>no()+correct(),true,false);
                r.actions.append(node('span','p21-response-lead',speechStyle==='casual'?'ううん…':'いいえ…'));
                englishCue(q,[englishPersonCue(asker,o),speakerName(answerer)+"'s classmate"]);
                englishCue(r,['… person','my '+relation.meaning]);
                attach(q,asker,o,select);attach(r,answerer,o,select);return;
            }
            const q=recordingRow(c,'q',`<strong>${speakerName(asker)} · Q:</strong> ${personCue(asker)}/${word('だれ','誰')}`,`${prefix}_q_${i}`,()=>question(subject(asker),word('だれ','誰')),true,true);
            const key=`${prefix}_r_${i}`;
            practice2State.replyReferences[key]=()=>[short(noun(o)+'さん'),short(noun(o)),statement(subject(answerer),noun(o)+'さん'),statement(subject(answerer),noun(o))];
            const cue=(full?neutralPersonCue+'/':'')+vocabulary(o);
            const r=recordingRow(c,'a',`<strong>${speakerName(answerer)} · A:</strong> ${cue}`,key,()=>full?statement(subject(answerer),noun(o)+'さん'):short(noun(o)+'さん'),true,false);
            englishCue(q,[englishPersonCue(asker,o),'who']);
            englishCue(r,full?['… person',o.meaning]:[o.meaning]);
            attach(q,asker,o,select);attach(r,answerer,o,select);
        });select('A');
    }

    function renderEnglishCuePanel(container) {
        const cuePanel=node('section','info-panel info-panel-task1 drill-cue-panel'),copy=node('div','drill-cue-copy');
        copy.append(node('span','info-panel-title drill-cue-title','Drill 5: Practice with English cues'),node('span','info-panel-desc drill-cue-description','💡Use English cues for Drills 1–4.'));
        const toggle=node('button','drill-cue-button',practice2State.englishCues?'Display Japanese Cues':'Display English Cues');toggle.type='button';
        toggle.classList.toggle('is-english',Boolean(practice2State.englishCues));toggle.setAttribute('aria-pressed',String(Boolean(practice2State.englishCues)));
        toggle.onclick=()=>{
            if(busy())return;
            practice2State.englishCues=!practice2State.englishCues;renderAll();
            requestAnimationFrame(()=>{const example=document.querySelector('#drill1Container .info-panel:not(.drill-cue-panel)');if(!example)return;const style=getComputedStyle(example),line=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.5;window.scrollTo({top:Math.max(0,window.scrollY+example.getBoundingClientRect().top-line),behavior:'smooth'});});
        };
        cuePanel.append(copy,toggle);container.append(cuePanel);
    }

    function renderUmbrellaComparison(container) {
        panel(container,'Drill 5: どの＋Noun / どれ for objects','💡Identify a specific item by asking with どの＋Noun or どれ.');
        const mode=setButtons(container,['Adjectives','Pronouns'],'umbrellaModeSet')===1?'pronoun':'adjective';
        const picture=node('div','p2x-picture p2x-umbrella-picture'),stage=node('div','p2x-stage');
        const photo=node('img','p2x-photo');photo.src='assets/practice22-umbrellas.webp';photo.width=2135;photo.height=736;
        photo.alt='X stands at the left and B at the right of a long umbrella rack. The teacher’s red umbrella is near X, Y’s blue umbrella is near Y, and X’s yellow umbrella is far from both.';stage.append(photo);
        for(const who of ['A','B']){const label=node('strong','p2x-person',speakerName(who));label.dataset.person=who;stage.append(label);}
        const umbrellas=[{owner:'A',zone:'far',x:46.6,label:'Xさんの'},{owner:'B',zone:'B',x:80.7,label:'Yさんの'},{owner:'teacher',zone:'A',x:17.7,label:word('せんせいの','先生の')}];
        for(const o of umbrellas){const target=node('span','p2x-umbrella-target');target.dataset.owner=o.owner;target.style.left=o.x+'%';imageHint(target,{hintText:o.label+word('かさ','傘')});target.setAttribute('aria-label',o.label+word('かさ','傘'));stage.append(target);}
        picture.dataset.whTargets='true';picture.append(stage);container.append(picture);
        const select=(who,owner)=>{picture.dataset.speaker=who;stage.querySelectorAll('.p2x-umbrella-target').forEach(e=>e.classList.toggle('is-target',e.dataset.owner===owner));};
        const turns=[{asker:'B',answerer:'A',o:umbrellas[0],adj:'あの',pro:'あれ'},{asker:'A',answerer:'B',o:umbrellas[1],adj:'この',pro:'これ'},{asker:'B',answerer:'A',o:umbrellas[2],adj:'この',pro:'これ'}];
        const umbrella=()=>word('かさ','傘');
        turns.forEach(({asker,answerer,o,adj,pro},i)=>{
            const current=card(container,String(i+1));
            {
                const prefix=`p22_d5_${mode}_${i}`;
                const owner=()=>o.owner==='teacher'?word('せんせいの','先生の'):speakerName(o.owner)+'さんの';
                const subject=()=>owner()+umbrella();
                const wh=()=>mode==='adjective'?word('どのかさ','どの傘'):'どれ';
                const answer=()=>mode==='adjective'?adj+umbrella():pro;
                const ownerCue=formatWord((o.owner==='teacher'?'せんせいの':speakerName(o.owner)+'さんの')+'かさ',(o.owner==='teacher'?'先生の':speakerName(o.owner)+'さんの')+'傘',(o.owner==='teacher'?'sensei no':speakerName(o.owner)+'-san no')+' kasa',(o.owner==='teacher'?'the teacher':speakerName(o.owner))+'’s umbrella');
                const whCue=wh();
                const q=recordingRow(current,'q',`<strong>${speakerName(asker)} · Q:</strong> ${ownerCue}/${whCue}`,prefix+'_q',()=>question(subject(),wh()),true,true);
                const replyCue=['🟡','🔵','🔴'][i];
                practice2State.replyReferences[prefix+'_r']=()=>[short(answer()),statement(subject(),answer())];
                const r=recordingRow(current,'a',`<strong>${speakerName(answerer)} · A:</strong> ${replyCue}`,prefix+'_r',()=>short(answer()),true,false);
                englishCue(q,[(o.owner==='teacher'?'the teacher':speakerName(o.owner))+"'s umbrella",mode==='adjective'?'which umbrella':'which one']);
                for(const [view,who]of [[q,asker],[r,answerer]]){view.row.dataset.drillSpeaker=who;view.row.dataset.exerciseMode=mode;view.row.dataset.targetPolicy=view===q?'question':'answer';view.row.dataset.targetOwner=o.owner;for(const control of [view.listenBtn,view.recordBtn])control.addEventListener('click',()=>select(who,view===q?null:o.owner));}
            }
        });
    }

    function renderDialogue() {
        const d2=document.getElementById(is22?'peopleContainer':'drill2Container');
        panel(d2,is22?'この人はだれですか — Under review':'Drill 2: Where is it?',is22?'💡X: Ask who each person is. Y: Answer with the name.':'💡X: Ask where each object is. Y: Answer with ここ／そこ／あそこ.');
        if(is22)d2.append(node('p','p2x-context-note','どれ = which one? · だれ = who?'));
        const set=setButtons(d2,['Set 1','Set 2'],'dialogueSet');
        const objects=is22?PracticeNext.people.map((o,i)=>({...o,zone:['A','B','far'][i]})):itemsFor(set===0?['phone','wallet','dictionary']:['notebook','dictionary','wallet']);
        // The photographed people stay in the same positions; Set 2 reverses the speakers.
        const select=scene(d2,objects,{people:is22});
        const asker=is22&&set===1?'B':'A',answerer=asker==='A'?'B':'A';
        if(is22) {
            const sample=objects[0],exampleBox=node('section','example-box p2x-dialogue-example');
            const q=node('p');q.append(node('strong','',`${speakerName(asker)} · Q: `),listen(()=>{select(asker,sample.zone);return question(demonstrative(asker,sample)+word('ひと','人'),word('だれ','誰'));}),modelText(()=>question(demonstrative(asker,sample)+word('ひと','人'),word('だれ','誰'))));
            const r=node('p');r.append(node('strong','',`${speakerName(answerer)} · A: `),listen(()=>{select(answerer,sample.zone);return short(noun(sample)+'さん');}),modelText(()=>short(noun(sample)+'さん')));exampleBox.append(q,r);d2.append(exampleBox);
        }
        objects.forEach((o,i)=>{
            const current=card(d2,String(i+1));
            const subject=()=>is22?demonstrative(asker,o)+word('ひと','人'):noun(o);
            const cue=`<strong>${speakerName(asker)} · Q:</strong> ${is22?demonstrative(asker,o)+'/'+formatWord('ひと','人','hito','person')+'/'+formatWord('だれ','誰','dare','who'):vocabulary(o)+'/どこ'}`;
            const q=recordingRow(current,'q',cue,`${pageKey}_d2_s${set}_q_${i}`,()=>question(subject(),is22?word('だれ','誰'):'どこ'),true,true);
            const reply=()=>is22?short(noun(o)+'さん'):short(demonstrative(answerer,o));
            const key=`${pageKey}_d2_s${set}_r_${i}`;
            practice2State.replyReferences[key]=()=>is22?[short(noun(o)),statement(demonstrative(answerer,o)+word('ひと','人'),noun(o)+'さん'),statement(demonstrative(answerer,o)+word('ひと','人'),noun(o))]:[statement(noun(o),demonstrative(answerer,o))];
            const r=recordingRow(current,'a',`<strong>${speakerName(answerer)} · A:</strong> …`,key,reply,true,false);
            attach(q,asker,o,select);attach(r,answerer,o,select);
        });
        select(asker);
    }
    function renderChoosing() {
        const d3=document.getElementById('drill3Container');
        if(is22){renderFoodChoosing(d3);return;}
        panel(d3,is22?'Drill 3: どの＋Noun':'Drill 3: Where is yours?',is22?'💡Take turns asking. Use この／その／あの + noun for the color shown.':'💡Take turns asking. Use ここ／そこ／あそこ for the color shown.');
        const set=setButtons(d3,['スマホ',word('じしょ','辞書'),word('さいふ','財布')],'choosingSet');
        const source=PracticeNext.items.find(o=>o.kind===['phone','dictionary','wallet'][set]);
        const objects=['red','blue','green'].map((colorName,i)=>({...source,colorName,zone:['A','B','far'][i]}));
        const select=scene(d3,objects,{which:true});
        const targets=[[0,1],[1,2],[2,0]][set];
        targets.forEach((target,i)=>{
            const o=objects[target],asker=i===0?'A':'B',answerer=asker==='A'?'B':'A',current=card(d3,String(i+1));
            const qText=()=>is22?question('あなたの','どの'+noun(o)):question('あなたの'+noun(o),'どこ');
            const cue=`<strong>${speakerName(asker)} · Q:</strong> ${formatWord('あなた','あなた','anata','you')}/${vocabulary(o)}/${is22?'どの':'どこ'}`;
            const qKey=`${pageKey}_d3_s${set}_q_${i}`;
            if(is22)practice2State.replyReferences[qKey]=()=>[question('あなたの'+noun(o),'どの'+noun(o))];
            const q=recordingRow(current,'q',cue,qKey,qText,true,true);
            const key=`${pageKey}_d3_s${set}_r_${i}`,answer=()=>short(is22?adnominal(answerer,o):demonstrative(answerer,o));
            practice2State.replyReferences[key]=()=>is22?[statement(word('わたしの','私の')+noun(o),adnominal(answerer,o)),statement(word('わたしの','私の'),adnominal(answerer,o)),statement(adnominal(answerer,o),word('わたしの','私の')),adnominal(answerer,o)+'が'+word('わたしの','私の')+ending()]:[statement(word('わたしの','私の')+noun(o),demonstrative(answerer,o)),statement(noun(o),demonstrative(answerer,o))];
            const response=node('span');response.innerHTML=`<strong>${speakerName(answerer)} · A:</strong> `;const color=node('span','p21-color-cue',o.colorName);color.dataset.color=o.colorName;response.append(color);
            const r=recordingRow(current,'a',response,key,answer,true,false);attach(q,asker,o,select);attach(r,answerer,o,select);
        });
    }

    function installSettings() {
        const anchor = document
            .getElementById("scriptModeControl")
            ?.closest(".control-item");

        if (
            anchor
            && !document.getElementById("speechStyleControl")
        ) {
            const item = node("div", "control-item");
            const control = node(
                "div",
                "segmented-control"
            );

            control.id = "speechStyleControl";
            control.setAttribute("role", "group");
            control.setAttribute(
                "aria-label",
                "Speech Style"
            );

            for (const [value, label, tip] of [
                [
                    "formal",
                    "👔Formal",
                    "Polite speech for work or unfamiliar people."
                ],
                [
                    "informal",
                    "✏️Informal",
                    "Plain forms used in writing"
                ],
                [
                    "casual",
                    "💬Casual",
                    "Relaxed speech with family and friends."
                ]
            ]) {
                const option = node(
                    "button",
                    "segmented-option custom-tip-wrap",
                    label
                );

                option.type = "button";
                option.dataset.value = value;

                option.append(
                    node("span", "custom-tip-box", tip)
                );

                option.onclick = () => {
                    if (busy() || speechStyle === value) {
                        return;
                    }

                    speechStyle = value;
                    renderAll();
                };

                control.append(option);
            }

            item.append(control);
            anchor.after(item);
        }

        document.querySelectorAll(
            "#speechStyleControl button"
        ).forEach(option => {
            const selected =
                option.dataset.value === speechStyle;

            option.classList.toggle(
                "is-selected",
                selected
            );

            option.setAttribute(
                "aria-pressed",
                String(selected)
            );
        });

        for (const [value, label] of [
            ["hover", "🔎Hover"],
            ["paren", "🔡Display"]
        ]) {
            const option = document.querySelector(
                `#hintModeControl [data-value="${value}"]`
            );

            if (!option) continue;

            const tip = option.querySelector(
                ".custom-tip-box"
            );

            option.replaceChildren(
                document.createTextNode(label)
            );

            if (tip) option.append(tip);
        }

        const tip = document.querySelector(
            "#labelAutoRecord > .custom-tip-box"
        );

        if (tip) {
            tip.textContent =
                "ON: Stop after 2 seconds of silence following speech. OFF: Use the stop button. All recordings stop after 20 seconds.";
        }
    }

    function alignColumns() {
        for (const id of [
            "drill1Container",
            "drill2Container", "drill3Container", "drill4Container", "drill5Container"
        ]) {
            const tables = [
                ...document.querySelectorAll(
                    `#${id} .recording-table`
                )
            ];

            let width = 0;

            for (const table of tables) {
                for (
                    const cell
                    of table.querySelectorAll(
                        ".drill-cue-cell"
                    )
                ) {
                    const measure = node("span");

                    cell.childNodes.forEach(child =>
                        measure.append(
                            child.cloneNode(true)
                        )
                    );

                    measure.querySelectorAll(
                        ".tooltip-tip, .custom-tip-box"
                    ).forEach(tip => tip.remove());

                    // 内容幅の測定専用。固定の外観は共通CSSを使用。
                    Object.assign(measure.style, {
                        position: "absolute",
                        visibility: "hidden",
                        display: "inline-block",
                        width: "max-content",
                        whiteSpace: "nowrap",
                        font: "inherit"
                    });

                    cell.append(measure);

                    width = Math.max(
                        width,
                        Math.ceil(
                            measure
                                .getBoundingClientRect()
                                .width
                        )
                    );

                    measure.remove();
                }
            }

            tables.forEach(table => {
                table.style.setProperty("--practice12-cue-width", `${width + 8}px`);
                table.querySelector(
                    "colgroup"
                ).children[1].style.width =
                    `${width + 8}px`;
            });
        }
    }

    const originalSync = practice2SyncRecordingUI;

    practice2SyncRecordingUI = function() {
        originalSync();
        practice2Translation?.closeMenus();
        for (const [key, view] of Object.entries(practice2State.views || {})) {
            if (!view.translation) continue;
            const saved = practice2State.savedResults[key];
            const notice = view.resultSpan.querySelector('.lesson2-recording-notice');
            const visible = Boolean(saved?.rawTranscript?.trim() || practice2State.audioUrls[key] || notice);
            if (view.translation.hidden === visible) view.translation.setVisible(visible);
        }
        practice2SyncPhotoSpeaker();
        practice2SyncCitySpeaker();

        document.querySelectorAll(
            ".compact-settings .segmented-option, " +
            ".compact-settings input"
        ).forEach(control => {
            control.disabled = busy();
        });

        if (typeof updateCopyButtonsNext === "function") {
            updateCopyButtonsNext();
        }
    };

    document.addEventListener("click", event => {
        if (
            busy()
            && event.target.closest(
                ".compact-settings .segmented-option"
            )
        ) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, true);

    renderAll = function() {
        if (busy()) return;

        stopAllPlayback();

        document.querySelectorAll(".p21-image-tip-host").forEach(e=>e.remove());
        practice2Translation?.clearControls();
        practice2State.views = {};
        practice2State.replyReferences = {};

        installSettings();
        renderSections();
        formatConversationRoles();
        alignColumns();
        if (typeof mountCopyAreasNext === "function") {
            mountCopyAreasNext();
        }
        practice2SyncRecordingUI();

    };
})();

// ============================================================================
// Practice 2.2 / 2.3: Result conversion, matching and recording
// ============================================================================

function practice2ToHiragana(text) {
    let value = String(text ?? "").normalize("NFKC");

    // このページの語彙を判定用の読みへ変換する。
    value = convertToHiragana(value.replace(/[Tt]シャツ/g, "ティーシャツ"));

    // このページの問題データに登録された語句を追加変換する。
    const pairs = PracticeNext.items.map(o => [o.kanji,o.hira]);

    for (const [from, to] of pairs) {
        if (from) value = value.split(from).join(to);
    }

    return value.replace(/[ァ-ヶ]/g, character =>
        String.fromCharCode(character.charCodeAt(0) - 96)
    );
}

function practice2Normalize(text) {
    return practice2ToHiragana(text)
        .toLowerCase()
        .replace(/[\s、。,.!?！？「」『』・]/g, "")
        .replace(/(?:よね|よ|ね)$/, "").replace(/^ううんん?/, "ううん");
}

// 読み上げ専用。表示・判定用の文は変更しない。
function practice2SpeechText(text) {
    let value = String(text ?? "").trim().replace(/^ううん、/, "ううんん、");
    const pairs=[...PracticeNext.items.filter(o=>o.hira!==o.kanji).map(o=>[o.hira,o.kanji]),...PracticeNext.readings.filter(([kanji])=>/^[\p{Script=Han}]+$/u.test(kanji)&&kanji!=='武').map(([kanji,hira])=>[hira,kanji])].sort((a,b)=>b[0].length-a[0].length);
    for(const [from,to]of pairs)value=value.split(from).join(to);
    value=value.replace(/(?:なん|なに)(?=ですか|[？?。]|$)/g,'何');
    let prefix = "";

    // 「はい」の「は」を助詞として処理しない。
    const response = value.match(/^(はい|いいえ)[、,\s]*/);

    if (response) {
        prefix = response[1] + "、";
        value = value.slice(response[0].length);
    }

    // このページの文型「N₁はN₂です」の区切り。
    value = value.replace(/は[、,\s]*/, "は、");

    // 否定文の読み上げ用の区切り。
    value = value.replace(
        /じゃ[、,\s]*ないです/g,
        "じゃ、ないです"
    );

    return SpeakerGuide.readNames(prefix + value);
}// 比較用の読みを作る。
// 文末専用の「わ→は」が単語の途中に適用されることを防ぐ。
function practice2DiffReading(text) {
    return practice2ToHiragana(String(text ?? "") + "\uE000")
        .replace(/\uE000$/, "")
        .toLowerCase()
        .replace(/[\s、。,.!?！？「」『』・]/g, "");
}

function practice2DiffTokens(text) {
    const chars = Array.from(
        String(text ?? "").normalize("NFKC")
    );

    const tokens = chars
        .map((char, index) => ({char, index}))
        .filter(token =>
            practice2DiffReading(token.char) !== ""
        );

    // 元の正規化処理にある文末の「わ→は」を維持する。
    if (
        tokens.length
        && tokens[tokens.length - 1].char === "わ"
    ) {
        tokens[tokens.length - 1] = {
            ...tokens[tokens.length - 1],
            char: "は"
        };
    }

    // 終助詞は表示に残し、比較対象からだけ外す。
    const joined = tokens
        .map(token => token.char)
        .join("");

    const suffix = joined.match(/(?:よね|よ|ね)$/);

    if (suffix) {
        tokens.splice(
            tokens.length - suffix[0].length
        );
    }

    return {chars, tokens};
}

function practice2FindDiff(actual, reference) {
    const a = practice2DiffTokens(actual);
    const b = practice2DiffTokens(reference);

    const n = a.tokens.length;
    const m = b.tokens.length;

    function spans(tokens) {
        return tokens.map((_, start) => {
            const readings = new Map();
            let text = "";

            for (
                let end = start + 1;
                end <= tokens.length;
                end++
            ) {
                text += tokens[end - 1].char;

                const reading =
                    practice2DiffReading(text);

                if (!reading) continue;

                if (!readings.has(reading)) {
                    readings.set(reading, []);
                }

                readings.get(reading).push(end);
            }

            return readings;
        });
    }

    const aSpans = spans(a.tokens);
    const bSpans = spans(b.tokens);

    const costs = Array.from(
        {length: n + 1},
        () => Array(m + 1).fill(Infinity)
    );

    const steps = Array.from(
        {length: n + 1},
        () => Array(m + 1).fill(null)
    );

    costs[0][0] = 0;

    function update(i, j, nextI, nextJ, extra, red) {
        const cost = costs[i][j] + extra;

        if (cost < costs[nextI][nextJ]) {
            costs[nextI][nextJ] = cost;
            steps[nextI][nextJ] = {i, j, red};
        }
    }

    for (let i = 0; i <= n; i++) {
        for (let j = 0; j <= m; j++) {
            if (!Number.isFinite(costs[i][j])) {
                continue;
            }

            if (i < n && j < m) {
                const same =
                    a.tokens[i].char === b.tokens[j].char;

                update(
                    i,
                    j,
                    i + 1,
                    j + 1,
                    same ? 0 : 1,
                    !same
                );

                // 漢字と読みなど、登録済み表記差は一致扱い。
                for (
                    const [reading, endsA]
                    of aSpans[i]
                ) {
                    const endsB =
                        bSpans[j].get(reading);

                    if (!endsB) continue;

                    for (const endA of endsA) {
                        for (const endB of endsB) {
                            update(
                                i,
                                j,
                                endA,
                                endB,
                                0,
                                false
                            );
                        }
                    }
                }
            }

            // 抽出文に余分な文字がある場合は、その文字を着色。
            if (i < n) {
                update(i, j, i + 1, j, 1, true);
            }

            // 不足文字は存在しないため、代わりの文字を着色しない。
            if (j < m) {
                update(i, j, i, j + 1, 1, false);
            }
        }
    }

    const redIndexes = new Set();
    const gaps = new Set();

    let i = n;
    let j = m;

    while (i || j) {
        const step = steps[i][j];

        if (!step) break;

        if (step.red) {
            for (let k = step.i; k < i; k++) {
                redIndexes.add(a.tokens[k].index);
            }
        }

        // 正解側だけに文字がある場合、その位置に不足印を置く。
        // 連続した不足は同じ位置の「＿」一つにまとめる。
        if (step.i === i && step.j < j) {
            const position = i < a.tokens.length
                ? a.tokens[i].index
                : a.tokens.length
                    ? a.tokens[a.tokens.length - 1].index + 1
                    : 0;

            gaps.add(position);
        }

        i = step.i;
        j = step.j;
    }


    return {
        cost: costs[n][m],
        chars: a.chars,
        redIndexes,
        gaps
    };
}

function practice21UpdateRetryWrap(view) {
    const resultSpan = view.resultSpan;
    const result = resultSpan.parentElement;
    if (!result || !result.classList.contains('recording-result')) return;
    const controls = result.parentElement;
    const actions = controls?.querySelector('.recording-actions');
    const feedback = view.correctionBox;
    const label = view.corrTextSpan;
    const hasFire =
        Boolean(label.querySelector('.p21-retry-fire'))
        || Boolean(resultSpan.querySelector('.p21-feedback-transcript-group > .p21-retry-fire'));
    const showingMismatch =
        feedback.style.display !== 'none'
        && label.textContent.trim() === 'Keep going!'
        && label.classList.contains('p21-retry-label')
        && hasFire;

    result.classList.remove('p21-transcript-own-line');

    if (!showingMismatch) {
        controls?.classList.remove('p21-flowing-feedback', 'p23-feedback-next-line', 'p21-feedback-next-line', 'p21-feedback-inline-wrap', 'p21-feedback-fallback', 'p21-feedback-after-wrapped-stop');
        controls?.style.removeProperty('--p23-feedback-start');
        controls?.style.removeProperty('--p21-feedback-start');
        controls?.style.removeProperty('--p21-wrapped-stop-left');
        controls?.style.removeProperty('--p21-wrapped-stop-overlap');
        result.style.removeProperty('padding-bottom');
        label.style.removeProperty('transform');
        return;
    }

    const existingGroup = resultSpan.querySelector('.p21-feedback-transcript-group');
    if (!existingGroup) {
        const fire = label.querySelector('.p21-retry-fire');
        const transcript = document.createElement('span');
        transcript.className = 'p21-recognized-text';
        const group = document.createElement('span');
        group.className = 'p21-feedback-transcript-group';

        let nodes = Array.from(resultSpan.childNodes).filter(
            child => !child.matches?.('.play-recording-btn')
        );
        const last = nodes.at(-1);
        if (last?.nodeType === Node.TEXT_NODE && last.textContent === ' ') {
            last.remove();
            nodes = nodes.slice(0, -1);
        }
        nodes.forEach(child => transcript.appendChild(child));

        fire.remove();
        group.append(fire, transcript);

        const recordedPlayback = resultSpan.querySelector('.play-recording-btn');
        resultSpan.replaceChildren(group, label);
        if (recordedPlayback) resultSpan.appendChild(recordedPlayback);
    } else {
        const recordedPlayback = resultSpan.querySelector('.play-recording-btn');
        const ordered = [existingGroup, label, recordedPlayback].filter(Boolean);
        const current = Array.from(resultSpan.children);
        if (current.length !== ordered.length || current.some((el, i) => el !== ordered[i])) {
            resultSpan.replaceChildren(...ordered);
        }
    }

    if (!actions) return;

    controls.classList.remove('p21-flowing-feedback', 'p21-feedback-next-line', 'p23-feedback-next-line');
    controls.style.removeProperty('--p21-feedback-start');
    controls.style.removeProperty('--p23-feedback-start');
    controls.classList.remove('p21-feedback-after-wrapped-stop', 'p21-feedback-fallback');
    controls.style.removeProperty('--p21-wrapped-stop-left');
    controls.style.removeProperty('--p21-wrapped-stop-overlap');
    controls.classList.add('p21-feedback-inline-wrap');
    result.style.removeProperty('padding-bottom');
    label.style.removeProperty('transform');

    // Match Practice 2.1: the complete transcript must never force a new row.
    // Only an unusably narrow first fragment triggers a right-aligned fallback.
    const transcript = resultSpan.querySelector('.p21-recognized-text');
    const fire = resultSpan.querySelector('.p21-retry-fire');
    if (!transcript || !fire) return;
    const text = transcript.textContent.trimStart();
    const graphemes = typeof Intl.Segmenter === 'function'
        ? [...new Intl.Segmenter('ja', {granularity:'grapheme'}).segment(text)].slice(0, 2).map(part => part.segment).join('')
        : Array.from(text).slice(0, 2).join('');
    const context = document.createElement('canvas').getContext('2d');
    context.font = getComputedStyle(transcript).font;
    const minimumWidth = fire.getBoundingClientRect().width + 4 + context.measureText(graphemes).width;
    const controlsRect = controls.getBoundingClientRect();
    const initialActionsRect = actions.getBoundingClientRect();
    const controlsStyle = getComputedStyle(controls);
    const rightPadding = parseFloat(controlsStyle.paddingRight) || 0;
    const normalWidth = Math.max(0, controlsRect.right - rightPadding - initialActionsRect.right - 8);
    let canShareStopRow = false;
    if (normalWidth + 0.5 < minimumWidth) {
        // A max-content action row hides space on a subsequent wrapped Stop
        // line. First measure the physically constrained button layout.
        controls.classList.add('p21-feedback-fallback');
        const actionsRect = actions.getBoundingClientRect();
        const stopRect = view.stopBtn.getBoundingClientRect();
        const stopCenterY = (stopRect.top + stopRect.bottom) / 2;
        const itemsOnStopRow = [...actions.children].map(item => item.getBoundingClientRect())
            .filter(rect => rect.width && rect.height && rect.top <= stopCenterY && rect.bottom >= stopCenterY);
        const stopRowEnd = Math.max(stopRect.right, ...itemsOnStopRow.map(rect => rect.right));
        const stopRowWidth = Math.max(0, controlsRect.right - rightPadding - stopRowEnd - 8);
        if (stopRect.top > actionsRect.top + 2
            && actionsRect.bottom <= stopRect.bottom + 1.5
            && stopRowWidth + 0.5 >= minimumWidth) {
            canShareStopRow = true;
            controls.style.setProperty('--p21-wrapped-stop-left', `${stopRowEnd - controlsRect.left + 8}px`);
            controls.style.setProperty('--p21-wrapped-stop-overlap', `${actionsRect.bottom - stopRect.top + 6}px`);
        }
    }
    controls.classList.toggle('p21-feedback-after-wrapped-stop', canShareStopRow);
    controls.classList.toggle('p21-feedback-fallback', normalWidth + 0.5 < minimumWidth && !canShareStopRow);

    // The atomic retry phrase may need more room than the fragment beside
    // Stop. Keep Fire+transcript on that first line, but align the phrase
    // with the far right edge below the action row if it cannot fit there.
    const resultRect = result.getBoundingClientRect();
    const actionsRect = actions.getBoundingClientRect();
    const labelRect = label.getBoundingClientRect();
    const excess = labelRect.right - resultRect.right;
    if (excess > 0.5) {
        const clearActions = Math.max(0, actionsRect.bottom + 6 - labelRect.top);
        label.style.transform = `translate(${-excess}px, ${clearActions}px)`;
        if (clearActions > 0) result.style.paddingBottom = `${clearActions}px`;
    }
}

function practice2ShowResult(view, saved, rowKey, playRate) {
    view.resultSpan.classList.remove("not-recorded-yet");
    const displayed = STTDisplay.format(saved.rawTranscript, {mode:scriptMode, anchor:view.resultSpan, context:[saved.expectedText,saved.modelText].filter(Boolean).join(' ')});

    view.resultSpan.textContent = "";
    view.resultSpan.style.color = "var(--text-primary)";

    if (saved.isCorrect) {
        FeedbackStatus.appendAccepted(view.resultSpan, displayed);

    } else {
        const references = [...new Set(
            [saved.expectedText, saved.modelText]
                .filter(text =>
                    typeof text === "string"
                    && text.length > 0
                )
                .flatMap(text => [
                    text,
                    practice2ToHiragana(text)
                ])
        )];

        let best = null;

        for (const reference of references) {
            const diff = practice2FindDiff(
                displayed,
                reference
            );

            if (!best || diff.cost < best.cost) {
                best = diff;
            }
        }

        best = STTDisplay.projectDiff(best, displayed);
        if (!best) {
            view.resultSpan.appendChild(
                document.createTextNode(displayed)
            );

        } else {
            const appendRed = text => {
                const span = document.createElement("span");

                span.textContent = text;
                span.style.color = "var(--error-text)";

                view.resultSpan.appendChild(span);
            };

            // 末尾の不足も含めて表示する。
            for (
                let index = 0;
                index <= best.chars.length;
                index++
            ) {
                if (best.gaps.has(index)) {
                    appendRed("＿");
                }

                if (index === best.chars.length) {
                    break;
                }

                const char = best.chars[index];

                if (best.redIndexes.has(index)) {
                    appendRed(char);
                } else {
                    view.resultSpan.appendChild(
                        document.createTextNode(char)
                    );
                }
            }
        }

        view.resultSpan.appendChild(
            document.createTextNode(" ")
        );
    }

    if (practice2State.audioUrls[rowKey]) {
        appendPersistedPlayButton(
            view.resultSpan,
            rowKey,
            playRate
        );
    }

    view.corrListenBtn.hidden = true;
    view.corrListenBtn.style.display = "none";
    const status = FeedbackStatus.resolve(saved);
    view.correctionBox.style.display =
        status === 'mismatch' ? "inline" : "none";

    FeedbackStatus.setMismatch(view.corrTextSpan, {layout: 'inline', status});
    practice21UpdateRetryWrap(view);
    requestAnimationFrame(() => practice21UpdateRetryWrap(view));
}

function appendPersistedPlayButton(resultSpan, rowKey, playRate) {
    if (resultSpan.querySelector(".play-recording-btn")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className =
        "example-button play-recording-btn custom-tip-wrap";
    button.style.marginLeft = "8px";
    button.innerHTML =
        '▶️<span class="custom-tip-box">Play your recorded voice</span>';

    button.onclick = () => {
        if (activeRecognitionSession ||
            practice2State.startingRow) return;

        const url = practice2State.audioUrls[rowKey];
        if (!url) return;

        stopAllPlayback();
        setPlayingStateMultiple([button], "Playing...");

        const audio = new Audio(url);
        currentPlayingAudio = audio;
        audio.playbackRate = 1.0;
        audio.onended = () => stopAllPlayback();
        DrillAudio.play(audio, () => stopAllPlayback());
    };

    resultSpan.appendChild(button);
}

function bindRecorderEvents(
    recordBtn,
    stopBtn,
    resultSpan,
    correctionBox,
    corrListenBtn,
    corrTextSpan,
    getExpectedTextFn,
    getExpectedKanjiFn,
    playRate,
    rowKey
) {
    if (!rowKey) {
        practice2State.generatedKeyIndex ??= 0;
        rowKey = `p21_generated_${practice2State.generatedKeyIndex++}`;
    }

    practice2State.views ??= {};

    const view = {
        recordBtn,
        stopBtn,
        resultSpan,
        correctionBox,
        corrListenBtn,
        corrTextSpan
    };

    practice2State.views[rowKey] = view;
    view.translation = practice2TranslationControl(rowKey, false);
    if (view.translation) resultSpan.after(view.translation);
    if (typeof ResizeObserver !== 'undefined') {
        const controls = resultSpan.closest('.recording-controls');
        if (controls) new ResizeObserver(() => requestAnimationFrame(() => practice21UpdateRetryWrap(view))).observe(controls);
    }

    const currentView = () =>
        practice2State.views[rowKey] || view;

    const saved = practice2State.savedResults[rowKey];
    resultSpan.classList.remove("not-recorded-yet");

    if (saved?.rawTranscript !== undefined) {
        practice2ShowResult(
            view, saved, rowKey, playRate
        );
    } else if (saved) {
        resultSpan.textContent =
            saved.text ?? saved.html ?? "";

        resultSpan.style.color =
            saved.color || "var(--text-primary)";
    } else {
        resultSpan.textContent = "… Not yet";
        resultSpan.classList.add("not-recorded-yet");
        resultSpan.style.color = "var(--text-secondary)";
    }

    if (practice2State.audioUrls[rowKey]) {
        appendPersistedPlayButton(
            resultSpan, rowKey, playRate
        );
    }

    if (activeRecognitionSession?.rowKey === rowKey) {
        resultSpan.classList.remove("not-recorded-yet");
        resultSpan.textContent = "Recording...";
        resultSpan.style.color = "var(--accent-color)";
        correctionBox.style.display = "none";
        practice21UpdateRetryWrap(view);
    } else if (practice2State.startingRow === rowKey) {
        resultSpan.classList.remove("not-recorded-yet");
        resultSpan.textContent = "Preparing microphone...";
    }

    recordBtn.addEventListener("click", async () => {
        if (
            recordBtn.disabled
            || activeRecognitionSession
            || practice2State.startingRow
        ) {
            return;
        }

        const Recognition =
            window.SpeechRecognition
            || window.webkitSpeechRecognition;

        if (!Recognition) {
            practice2ShowNotice(
                currentView().resultSpan,
                "Speech recognition is not supported."
            );
            return;
        }

        // 録音開始時点の選択と設定を固定する。
        const expectedText = getExpectedTextFn();
        const modelText = getExpectedKanjiFn();
        const manual = isManualStop;

        stopAllPlayback();

        practice2State.startingRow = rowKey;
        practice2SyncRecordingUI();

        let stream;

        try {
            stream = await DrillAudio.getUserMedia({
                audio: true
            });
        } catch (error) {
            practice2State.startingRow = null;
            practice2SyncRecordingUI();
            if (error.name === "AbortError") return;

            practice2ShowNotice(
                currentView().resultSpan,
                DrillAudio.microphoneError(error)
            );
            return;
        }

        practice2State.startingRow = null;

        const session = {
            rowKey,
            manual,
            stopRequested: false,
            finished: false,
            speechStarted: false,
            recognitionDone: false,
            recorderDone: false,
            discard: false,
            transcript: "",
            message: "",
            chunks: [],
            timers: [],
            context: null,
            recognition: null,
            recorder: null,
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
                || !session.recognitionDone
                || !session.recorderDone
            ) {
                return;
            }

            session.finished = true;
            clearMonitoring();

            stream.getTracks().forEach(track => track.stop());

            if (session.recognition) {
                session.recognition.onend = null;
                session.recognition.onresult = null;
                session.recognition.onerror = null;
                session.recognition.onspeechstart = null;

                try {
                    session.recognition.abort();
                } catch (error) {
                stop("Recording error.", true);
                return;
            }
            }

            if (activeRecognitionSession === session) {
                activeRecognitionSession = null;
            }

            const v = currentView();

            v.stopBtn.classList.remove("stop-btn-active");
            practice2SyncRecordingUI();

            // 無音・失敗時は前の録音を置き換えない。
            if (
                !session.discard
                && session.speechStarted
                && session.chunks.length
            ) {
                const blob = new Blob(session.chunks, {
                    type:
                        session.recorder.mimeType
                        || "audio/webm"
                });

                const oldUrl =
                    practice2State.audioUrls[rowKey];

                practice2State.audioUrls[rowKey] =
                    URL.createObjectURL(blob);

                if (oldUrl) {
                    URL.revokeObjectURL(oldUrl);
                }
            }

            session.chunks = [];

            if (
                !session.discard
                && session.transcript.trim()
            ) {
                processResult(
                    session.transcript,
                    expectedText,
                    () => modelText,
                    v.resultSpan,
                    v.correctionBox,
                    v.corrListenBtn,
                    v.corrTextSpan,
                    () => practice2State.audioUrls[rowKey],
                    playRate,
                    rowKey
                );

                // 文の一致・不一致とは別の色で停止理由を表示する。
                practice2ShowNotice(
                    v.resultSpan,
                    session.message
                );

            } else {
                const previous =
                    practice2State.savedResults[rowKey];

                if (previous?.rawTranscript !== undefined) {
                    practice2ShowResult(
                        v,
                        previous,
                        rowKey,
                        playRate
                    );
                } else {
                    v.resultSpan.textContent = previous
                        ? previous.text ?? previous.html ?? ""
                        : "";

                    v.resultSpan.style.color =
                        "var(--text-secondary)";

                    v.correctionBox.style.display = "none";

                    if (practice2State.audioUrls[rowKey]) {
                        appendPersistedPlayButton(
                            v.resultSpan,
                            rowKey,
                            playRate
                        );
                    }
                }

                practice2ShowNotice(
                    v.resultSpan,
                    session.message || "No speech recognized."
                );
            }

            practice2SyncRecordingUI();
        }

        function stop(message = "", discard = false) {
            if (
                session.finished
                || session.stopRequested
            ) {
                return;
            }

            session.stopRequested = true;
            session.message = message;

            session.discard =
                discard || !session.speechStarted;

            clearMonitoring();
            practice2SyncRecordingUI();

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

            // 終了通知が届かない場合もマイクを解放する。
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

                session.recognitionDone = true;

                if (session.stopRequested) {
                    finish();
                    return;
                }

                try {
                    recognition.start();
                    session.recognitionDone = false;
                    return;
                } catch (error) {
                    // Manualでは録音を継続する。
                    if (manual) return;

                    stop(
                        "Could not restart recognition.",
                        true
                    );
                    return;
                }
            };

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

            const v = currentView();

            v.resultSpan.classList.remove("not-recorded-yet");
            v.resultSpan.textContent = "Recording...";
            v.resultSpan.style.color = "var(--accent-color)";
            v.correctionBox.style.display = "none";

            practice2SyncRecordingUI();

            recorder.start();
            recognition.start();

            try {
                const AudioContextClass =
                    window.AudioContext
                    || window.webkitAudioContext;

                const context = new AudioContextClass();

                session.context = context;

                const source =
                    context.createMediaStreamSource(stream);

                const analyser = context.createAnalyser();

                analyser.fftSize = 1024;
                source.connect(analyser);

                const samples = new Float32Array(
                    analyser.fftSize
                );

                let soundFrames = 0;

                context.resume().catch(() => {
                    if (!session.finished && !session.stopping) stop("Recording error.", true);
                });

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

                        const sound = volume > 0.015;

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
                        "Auto-stopped after 20 seconds."
                    );
                }, 20000)
            );

        } catch (error) {
            session.recognitionDone = true;
            stop("Could not start recording.", true);
        }
    });

    stopBtn.addEventListener("click", () => {
        const session = activeRecognitionSession;

        if (session?.rowKey === rowKey) {
            stopAllPlayback();
            session.stop();
        }
    });
}

function processResult(
    rawTranscript,
    expectedText,
    getExpectedKanjiFn,
    resultSpan,
    correctionBox,
    corrListenBtn,
    corrTextSpan,
    getUrlFn,
    playRate,
    rowKey
) {
    const transcript = String(rawTranscript ?? "");
    const modelText = getExpectedKanjiFn();
    const normalized = practice2Normalize(transcript);

    const isCorrect = normalized.length > 0 && (
        normalized === practice2Normalize(expectedText) ||
        normalized === practice2Normalize(modelText)
    );

    const saved = {
        rawTranscript: transcript,
        expectedText,
        modelText,
        isCorrect
    };
    practice2State.savedResults[rowKey] = saved;

    practice2ShowResult(
        {
            stopBtn: practice2State.views[rowKey].stopBtn,
            resultSpan, correctionBox,
            corrListenBtn, corrTextSpan
        },
        saved,
        rowKey,
        playRate
    );

    if (isAutoPlay) {
        DrillAudio.playRelay({
            recordButton: practice2State.views[rowKey].recordBtn,
            result: resultSpan,
            speak: done => speakText(practice2SpeechText(modelText), playRate, done),
            url: getUrlFn
        });
    }
}


// Keep lifecycle and Voice locks aligned with this page's existing recorder.
DrillAudio.configure({
    busy: () => Boolean(activeRecognitionSession || practice2State.startingRow),
    sync: () => practice2SyncRecordingUI(),
    stop: () => stopAllPlayback(),
    cancel: () => {
        practice2State.startingRow = null;
        const capture = activeRecognitionSession;
        if (capture) {
            capture.discard = true;
            capture.stop?.("", true);
        }
    }
});

// ============================================================================
// Practice 2.2 & 2.3: Copy my sentences
// ============================================================================

const headers22 = {
    1: 'Practice 2.2 — Drill 1: この・その・あの＋Noun — この・その・あの・どの',
    2: 'Practice 2.2 — Drill 2: いくらですか — この・その・あの・どの',
    3: 'Practice 2.2 — Drill 3: どの＋Noun — この・その・あの・どの',
    4: 'Practice 2.2 — Drill 4: どの人ですか？だれですか？ — この・その・あの・どの',
    5: 'Practice 2.2 — Drill 5: どの＋Noun / どれ for objects — この・その・あの・どの'
};

const headers23 = {
    1: 'Practice 2.3 — Drill 1: From X’s point of view — ここ・そこ・あそこ・どこ',
    2: 'Practice 2.3 — Drill 2: Where? — ここ・そこ・あそこ・どこ',
    3: 'Practice 2.3 — Drill 3: Ask and answer — ここ・そこ・あそこ・どこ'
};

function entriesFor22(drillNum) {
    const entries = [];
    if (drillNum === 1) {
        const set = practice2State.describeSet || 0;
        [0, 1, 2].forEach(i => {
            const speakerKey = i === 1 ? 'A' : 'B';
            const speakerLabel = i === 1 ? 'X' : 'Y';
            const key = `p22_statements_s${set}_${speakerKey}_${i}`;
            const res = practice2State.savedResults[key];
            if (!res || res.audioOnly) return;
            const text = (res.rawTranscript || res.userTranscript || '').trim();
            if (!text) return;
            const mark = res.isCorrect ? '✅ ' : '❌ ';
            entries.push(`${i + 1}. ${speakerLabel}: ${mark}${text}`);
        });
    } else if (drillNum === 2) {
        const set = practice2State.priceDialogueSet || 0;
        [0, 1, 2].forEach(i => {
            const prefix = `p22_price_s${set}_A_${i}`;
            const qRes = practice2State.savedResults[`${prefix}_q`];
            const aRes = practice2State.savedResults[`${prefix}_r`];
            if (qRes && !qRes.audioOnly) {
                const text = (qRes.rawTranscript || qRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. Q: ${qRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
            if (aRes && !aRes.audioOnly) {
                const text = (aRes.rawTranscript || aRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. A: ${aRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
        });
    } else if (drillNum === 3) {
        const set = practice2State.choosingSet || 0;
        [0, 1, 2].forEach(i => {
            const prefix = `p22_food_s${set}_A_${i}`;
            const qRes = practice2State.savedResults[`${prefix}_q`];
            const aRes = practice2State.savedResults[`${prefix}_r`];
            if (qRes && !qRes.audioOnly) {
                const text = (qRes.rawTranscript || qRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. Q: ${qRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
            if (aRes && !aRes.audioOnly) {
                const text = (aRes.rawTranscript || aRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. A: ${aRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
        });
    } else if (drillNum === 4) {
        const set = practice2State.peopleConversationSet || 0;
        const relationshipSet = (set === 1);
        [0, 1, 2].forEach(i => {
            let qKey, aKey;
            if (relationshipSet && i === 2) {
                qKey = 'p22_people_classmate_q_2';
                aKey = 'p22_people_classmate_r_2';
            } else {
                const prefix = relationshipSet ? 'p22_people_relations' : 'p22_people_mixed';
                qKey = `${prefix}_q_${i}`;
                aKey = `${prefix}_r_${i}`;
            }
            const qRes = practice2State.savedResults[qKey];
            const aRes = practice2State.savedResults[aKey];
            if (qRes && !qRes.audioOnly) {
                const text = (qRes.rawTranscript || qRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. Q: ${qRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
            if (aRes && !aRes.audioOnly) {
                const text = (aRes.rawTranscript || aRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. A: ${aRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
        });
    } else if (drillNum === 5) {
        for (const [mode, label] of [['adjective', 'Adjectives'], ['pronoun', 'Pronouns']]) {
            const rows = [];
            for (let index = 0; index < 3; index++) {
                for (const [part, role] of [['q', 'Q'], ['r', 'A']]) {
                    const result = practice2State.savedResults[`p22_d5_${mode}_${index}_${part}`];
                    if (!result || result.audioOnly) continue;
                    const raw = result.rawTranscript || result.userTranscript || '';
                    if (!raw.trim()) continue;
                    rows.push(`${index + 1}. ${role}: ${result.isCorrect ? '✅' : '❌'} ${raw}`);
                }
            }
            if (rows.length) entries.push(label, ...rows);
        }
    }
    return entries;
}

function entriesFor23(drillNum) {
    const entries = [];
    if (drillNum === 1) {
        const set1 = practice2State.cityDrillSet || 0;
        [0, 1, 2].forEach(i => {
            const key = set1 === 1 ? `p23_describe_cities_${i}` : set1 === 2 ? `p23_describe_time_${i}` : `p23_describe_s${set1}_${i}`;
            const res = practice2State.savedResults[key];
            if (!res || res.audioOnly) return;
            const text = (res.rawTranscript || res.userTranscript || '').trim();
            if (!text) return;
            const mark = res.isCorrect ? '✅ ' : '❌ ';
            entries.push(`${i + 1}. ${mark}${text}`);
        });
    } else if (drillNum === 2) {
        const whereSet = [0, 1, 2].includes(practice2State.whereDrillSet) ? practice2State.whereDrillSet : 0;
        const count = whereSet === 0 ? 3 : 4;
        for (let i = 0; i < count; i++) {
            const prefix = `p23_where_d1_s${whereSet}_${i}`;
            const qRes = practice2State.savedResults[`${prefix}_q`];
            const aRes = practice2State.savedResults[`${prefix}_r`];
            if (qRes && !qRes.audioOnly) {
                const text = (qRes.rawTranscript || qRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. Q: ${qRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
            if (aRes && !aRes.audioOnly) {
                const text = (aRes.rawTranscript || aRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. A: ${aRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
        }
    } else if (drillNum === 3) {
        const dialogueMode = practice2State.cityDialogueSet || 0;
        [0, 1, 2].forEach(i => {
            const prefix = `p23_dialogue_s${dialogueMode}_${i}`;
            const qRes = practice2State.savedResults[`${prefix}_q`];
            const aRes = practice2State.savedResults[`${prefix}_r`];
            if (qRes && !qRes.audioOnly) {
                const text = (qRes.rawTranscript || qRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. Q: ${qRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
            if (aRes && !aRes.audioOnly) {
                const text = (aRes.rawTranscript || aRes.userTranscript || '').trim();
                if (text) entries.push(`${i + 1}. A: ${aRes.isCorrect ? '✅ ' : '❌ '}${text}`);
            }
        });
    }
    return entries;
}

function updateCopyButtonsNext() {
    const isP22 = document.body.dataset.practice === '2.2';
    const prefix = isP22 ? 'p22' : 'p23';
    document.querySelectorAll(`.${prefix}-copy-area`).forEach(area => {
        const button = area.querySelector(`.${prefix}-copy-button`);
        if (!button) return;
        const drillNum = Number(area.dataset.drillIndex);
        const count = isP22 ? entriesFor22(drillNum).length : entriesFor23(drillNum).length;
        const isBusy = Boolean(typeof busy === 'function' ? busy() : (activeRecognitionSession || practice2State.startingRow));
        button.disabled = isBusy || count === 0;
        button.style.setProperty('cursor', button.disabled ? (isP22 ? 'default' : 'not-allowed') : 'pointer', 'important');
    });
}

function mountCopyAreasNext() {
    if (!window.FluentIcons?.markup) return;
    const isP22 = document.body.dataset.practice === '2.2';
    const prefix = isP22 ? 'p22' : 'p23';
    const drills = isP22 ? [1, 2, 3, 4, 5] : [1, 2, 3];
    const headers = isP22 ? headers22 : headers23;
    const getEntries = isP22 ? entriesFor22 : entriesFor23;

    drills.forEach(drillNum => {
        const container = document.getElementById(`drill${drillNum}Container`);
        if (!container) return;

        const nextPanel = isP22 && drillNum === 5 ? container.querySelector(':scope > .drill-cue-panel') : null;
        let area = container.querySelector(`.${prefix}-copy-area[data-drill-index="${drillNum}"]`);
        if (!area) {
            area = document.createElement('div');
            area.className = `${prefix}-copy-area`;
            area.dataset.drillIndex = String(drillNum);

            const button = document.createElement('button');
            button.type = 'button';
            button.className = `example-button ${prefix}-copy-button`;
            if (isP22) button.dataset.keepPlayback = 'true';
            button.innerHTML = window.FluentIcons.markup('clipboard', 20, `${prefix}-copy-icon`) + '<span>Copy my sentences</span>';

            const help = document.createElement('span');
            help.className = `${prefix}-copy-help`;
            help.textContent = 'Copy your drill results to review or share.';

            let timer = null;
            button.addEventListener('click', async () => {
                const isBusy = Boolean(typeof busy === 'function' ? busy() : (activeRecognitionSession || practice2State.startingRow));
                if (isBusy) return;
                const entries = getEntries(drillNum);
                if (!entries.length) return;
                const now = new Date();
                const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const sections = [];
                const firstDrill = isP22 ? 1 : drillNum;
                for (let number = firstDrill; number <= drillNum; number++) {
                    const rows = number === drillNum ? entries : getEntries(number);
                    if (rows.length) sections.push([`${headers[number]} — ${date}`, ...rows].join('\n'));
                }
                const labelSpan = button.querySelector('span');
                try {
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
            container.insertBefore(area, nextPanel);
        } else if (nextPanel ? area.nextElementSibling !== nextPanel : container.lastElementChild !== area) {
            container.insertBefore(area, nextPanel);
        }
    });

    updateCopyButtonsNext();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountCopyAreasNext);
} else {
    mountCopyAreasNext();
}
