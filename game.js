(() => {
    "use strict";

    // =========================================
    // 1. ASSETS & SPRITE / BACKGROUND CONFIG
    // =========================================
    const SPRITES = {
        normal: "assets/streamer_normal.png",
        happy: "assets/streamer_happy.png",
        angry: "assets/streamer_angry.png",
        sorry: "assets/streamer_sorry.png"
    };

    const BACKGROUNDS = {
        aaa: "assets/bg_aaa.jpg",
        indie: "assets/bg_indie.jpg",
        talk: "assets/bg_talk.jpg",
        rider: "assets/bg_rider.jpg"
    };

    // Preload sprites & backgrounds
    [...Object.values(SPRITES), ...Object.values(BACKGROUNDS)].forEach((src) => {
        const img = new Image();
        img.src = src;
    });

    // =========================================
    // 2. GAME DATA (ACTIVITIES, EVENTS, CHAT)
    // =========================================
    // นิสัยพี่ปุ๋ย: ผู้ใหญ่มีวุฒิภาวะ คนดูให้เกียรติ ชอบคุย ชอบมาสค์ไรเดอร์ เล่นเกมไปทั่วตามใจฉัน
    // - นั่งคุย = คนดูชอบสุด (basePassive สูงสุด)
    // - มาสค์ไรเดอร์ = ของโปรดพี่ปุ๋ย คนดูสายไรเดอร์ชอบมาก
    // - เกมตามใจฉัน (นอกกระแส) = ถึงไม่ตามกระแส คนดูก็ยังชอบนิสัยแก ยอดขึ้นเยอะเกือบเท่าตามกระแส
    // - เกมกระแส AAA = ถ้าตรงอีเวนต์พุ่งสุด แต่ถ้าเล่นเกมเดิมติดกันนานๆ คนดูจะเริ่มเบื่อและลดลง!
    const ACTIVITIES = [
        {
            id: "talk",
            name: "นั่งคุยสัพเพเหระ / คุยกับคนดู",
            emoji: "💬",
            type: "talk",
            bg: BACKGROUNDS.talk,
            desc: "จุดแข็งพี่ปุ๋ย! คนดูชอบฟังแกคุยมากกว่าเล่นเกม ยอดคนดูขึ้นดีสม่ำเสมอ",
            basePassive: 62,
            extraTrollRate: 0.08
        },
        {
            id: "rider",
            name: "คุยมาสค์ไรเดอร์ / ดูคลิปรีแอค",
            emoji: "🦗",
            type: "talk",
            bg: BACKGROUNDS.rider,
            desc: "ของโปรดพี่ปุ๋ย! เปิดประเด็นไรเดอร์และคลิปที่แกสนใจ แฟนคลับสายเดียวกันเพียบ",
            basePassive: 58,
            extraTrollRate: 0.04
        },
        {
            id: "indie",
            name: "เล่นเกมไปทั่วตามใจฉัน (นอกกระแส)",
            emoji: "🕹️",
            type: "game",
            bg: BACKGROUNDS.indie,
            desc: "ไม่สนกระแส เล่นเกมที่แกอยากเล่นเอง คนดูชอบความอินดี้ของพี่ปุ๋ย ยอดขึ้นดีใช้ได้",
            basePassive: 52,
            ignoreTrendPenalty: true // ถึงไม่ตามกระแส คนดูก็ยังชอบแก ไม่โดนหักหนัก
        },
        {
            id: "aaa",
            name: "เล่นเกมกระแส / เกมออกใหม่",
            emoji: "🎮",
            type: "game",
            bg: BACKGROUNDS.aaa,
            desc: "ลุยเกม ARPG / AAA ที่คนกำลังพูดถึง ถ้าตรงอีเวนต์ยอดพุ่งแรง แต่เล่นติดกันนานๆ คนดูเบื่อ",
            basePassive: 48
        }
    ];

    const DAILY_EVENTS = [
        {
            id: "event_drama",
            name: "ดราม่าเดือดวงการสตรีม",
            desc: "คนทั้งโซเชียลกำลังตามเรื่อง! \"นั่งคุยสัพเพเหระ\" ยอดคนดูพุ่งสูงมาก (แต่เกรียนเกิดถี่ขึ้น) ส่วนเกมตามใจฉันก็ยังไปได้เรื่อยๆ",
            boostActivity: "talk",
            boostMult: 1.75,
            otherMult: 0.82,
            chatSpeedMult: 1.15,
            trollBonus: 0.12
        },
        {
            id: "event_aaa",
            name: "เกม AAA / ARPG แพตช์ใหม่เข้าวันนี้",
            desc: "แพตช์ใหญ่เพิ่งเปิดเซิฟ! \"เล่นเกมกระแส / เกมออกใหม่\" ยอดคนดูพุ่งแรงสุด แต่ระวังอย่าเล่นติดกันหลายรอบจนคนดูเบื่อ",
            boostActivity: "aaa",
            boostMult: 1.95,
            otherMult: 0.8,
            chatSpeedMult: 1.08,
            trollBonus: 0.05
        },
        {
            id: "event_rider",
            name: "มาสค์ไรเดอร์ตอนใหม่เพิ่งฉาย!",
            desc: "ตอนล่าสุดโคตรเดือด! \"คุยมาสค์ไรเดอร์ / ดูคลิปรีแอค\" ยอดคนดูพุ่งกระฉูด คนดูสายไรเดอร์แห่มาคุยเต็มแชท",
            boostActivity: "rider",
            boostMult: 1.85,
            otherMult: 0.82,
            chatSpeedMult: 1.1,
            trollBonus: 0.03
        },
        {
            id: "event_weekend",
            name: "คืนวันศุกร์-เสาร์ คนดูว่างยาว",
            desc: "คนดูเลิกงานมานั่งเฝ้าหน้าจอกันเต็ม! แชทไหลเร็วขึ้น 1.4 เท่า ทุกคอนเทนต์คนดูขึ้นดี คอมโบด่าเกรียนปั้นยอดไวสุดๆ",
            boostActivity: null,
            boostMult: 1.25,
            otherMult: 1.25,
            chatSpeedMult: 1.4,
            trollBonus: 0.08
        },
        {
            id: "event_chill",
            name: "วันชิลๆ ไม่มีกระแสอะไรเป็นพิเศษ",
            desc: "วันนี้ไม่มีเกมใหญ่เข้า คนดูแค่อยากมาเปิดฟังพี่ปุ๋ยคุยกับเล่นเกมตามใจฉันไปเรื่อยๆ",
            boostActivity: "indie",
            boostMult: 1.55,
            otherMult: 1.0,
            chatSpeedMult: 1.0,
            trollBonus: 0.02
        }
    ];

    // คนดูประจำ (VIP/Regulars) — จะไม่คอมเมนต์แย่ๆ เด็ดขาด!
    const REGULAR_VIEWERS = [
        { name: "Yoyoyuyo", color: "#4cd137", badges: ["f"] },
        { name: "Yalloyy", color: "#ff6b81", badges: ["cup", "f"] },
        { name: "Rockyjob", color: "#7bed9f", badges: ["f"] },
        { name: "Jilgamaash", color: "#e84118", badges: ["cup"] },
        { name: "kekyxd", color: "#f1c40f", badges: ["f"] },
        { name: "sukunasun", color: "#ff7f50", badges: ["cup", "f"] },
        { name: "realfifatargrean", color: "#70a1ff", badges: ["f"] },
        { name: "wintersoyder", color: "#7bed9f", badges: ["f"] },
        { name: "G17kim", color: "#ff9ff3", badges: ["cup"] },
        { name: "dintouki", color: "#1dd1a1", badges: ["f"] },
        { name: "MusicHFXweiwei", color: "#dfe4ea", badges: ["f"] },
        { name: "proiproi", color: "#f1c40f", badges: ["cup", "f"] },
        { name: "Zarlust", color: "#7bed9f", badges: ["f"] },
        { name: "FakerG2", color: "#4cd137", badges: ["f"] }
    ];

    // ชื่อสุ่มทั่วไป (สามารถเป็นได้ทั้งคนดูปกติและเกรียน)
    const RANDOM_NAME_POOL = [
        "MaximarkTH", "M2K111", "shesale", "pleumtep", "Titlekurog",
        "SweetEgg", "tokumaya", "YaMeRoTH", "astaros1114", "mafiar25425",
        "mckro77", "ssgspon", "nutlove1234", "imurart12", "Soulx",
        "chat001", "beam_gg", "somchai_th", "dark_knight", "hater99",
        "ice_za007", "boss_ez", "toxic_boy", "xX_Sniper_Xx", "ohm_gamer", "zarcuz"
    ];

    const RANDOM_PREFIXES = [
        "nong", "p", "za", "gg", "th", "ice", "bank", "ohm", "boss", "dark", "kai", "mint", "beam", "art", "nut"
    ];
    const RANDOM_SUFFIXES = [
        "TH", "99", "007", "123", "xd", "gg", "88", "za", "111", "ch", "2542", "pro", "ez"
    ];

    const NAME_COLORS = [
        "#f1c40f", "#70a1ff", "#7bed9f", "#ff9ff3", "#ffa502", "#1dd1a1", "#ff6b81", "#dfe4ea", "#ffffff"
    ];

    function pickViewer(isToxic) {
        if (!isToxic && Math.random() < 0.45) {
            const reg = pickRandom(REGULAR_VIEWERS);
            return { name: reg.name, color: reg.color, badges: reg.badges, isRegular: true };
        }
        let name;
        if (Math.random() < 0.65) {
            name = pickRandom(RANDOM_NAME_POOL);
        } else {
            name = `${pickRandom(RANDOM_PREFIXES)}${pickRandom(RANDOM_SUFFIXES)}`;
        }
        return { name, color: pickRandom(NAME_COLORS), badges: [], isRegular: false };
    }

    // แชททั่วไป (ใช้ได้กับทุกคอนเทนต์และช่วงพัก) — โทนผู้ใหญ่ นิ่งๆ หลากหลาย
    const SAFE_GENERAL = [
        "ดีครับพี่ปุ๋ย",
        "88",
        "นิ่งๆ",
        "โลกแคบเนอะ",
        "พ่อหนุ่มไฟแรงไป",
        "ขอรู้ด้วยครับพี่ปุ๋ย",
        "555555555",
        "น้ะ",
        "เปิดทิ้งไว้ฟังตอนทำงานครับพี่",
        "เพิ่งเลิกงานมาเปิดฟังพี่ปุ๋ยคุย",
        "เมื่อวานหลับคาไลฟ์เลยพี่55",
        "วันนี้มาดึกจังครับพี่ปุ๋ย",
        "ทรงนี้ยาวๆ ครับพี่ปุ๋ย",
        "แวะมาตอกบัตรครับพี่ปุ๋ย",
        "เสียงชัดเจนดีครับพี่",
        "วันนี้กินไรยังครับพี่ปุ๋ย",
        "ฝนตกเน็ตเริ่มแปลกๆ ละบ้านผม",
        "เปิดฟังเป็นเพื่อนตอนปั่นงานครับพี่",
        "มาช้าแต่มานะครับพี่ปุ๋ย",
        "เออ จริงของพี่ปุ๋ย",
        "นั่งฟังเพลินๆ ครับคืนนี้"
    ];

    // แชทแยกตามคอนเทนต์ (toxic ทุกข้อความมี replyType เพื่อให้พี่ปุ๋ยด่าสวนได้ตรงประเด็น!)
    const ACTIVITY_CHATS = {
        talk: {
            safe: [
                "เออจริงพี่ เห็นด้วยเลย",
                "ประเด็นนี้ผมก็คิดเหมือนพี่ปุ๋ย",
                "เรื่องปกติเป็นทุกวัน เวลานี้",
                "ถ้าค่ายแดงเดี๋ยวนี้ชอบมีปัญหา ต้อง vpn ไม่ก็ cloudflare",
                "คุยเพลินดีครับพี่ปุ๋ย",
                "ฟังพี่ปุ๋ยวิเคราะห์แล้วเห็นภาพเลย",
                "วงการนี้มันก็งี้แหละพี่",
                "ขอฟังมุมมองพี่ปุ๋ยหน่อยครับ",
                "จริงครับพี่ วุฒิภาวะสำคัญสุด",
                "เรื่องนี้มันมีสองมุมจริงๆ แหละพี่",
                "ผมก็เพิ่งอ่านข่าวนี้เมื่อเย็นเลย",
                "พี่ปุ๋ยพูดโคตรตรงจุด55",
                "อันนี้เห็นด้วยร้อยเปอร์เซ็นต์ครับ",
                "เดี๋ยวนี้โซเชียลมันไหลไวจัด",
                "คุยเรื่องนี้ยาวๆ เลยครับพี่ กำลังมันส์"
            ],
            decoy: [
                "พี่ปุ๋ยเริ่มออกทะเลแล้วนะ555",
                "คุยยาวแบบนี้วันนี้จะได้นอนกี่โมงครับพี่55",
                "อาการหนักแล้วนะพี่ปุ๋ย555",
                "พี่ปุ๋ยพูดซะผมอยากรู้ต่อเลย",
                "เข้าเรื่องเกือบไม่ทัน555",
                "นึกว่าพี่ปุ๋ยจะลืมหัวข้อไปแล้ว55",
                "แวะข้างทางนานไปหน่อยนะพี่ปุ๋ย55",
                "พูดซะผมเคลิ้มตามเลยพี่"
            ],
            toxic: [
                { text: "คุยไรไร้สาระว่ะ ไปเล่นเกมได้ยัง", replyType: "go_play_game" },
                { text: "พูดมากฉิบหาย น่าเบื่อว่ะ", replyType: "talk_boring" },
                { text: "โม้เก่งจังวะ ปิดไลฟ์ไปนอนเหอะ", replyType: "brag_close" },
                { text: "มีแต่พูดน้ำๆ ไม่มีเนื้อเลยว่ะ", replyType: "talk_boring" },
                { text: "ฟังแล้วง่วงฉิบหาย เลิกคุยเหอะ", replyType: "sleepy" },
                { text: "ขี้อวดจังวะ ทำตัวเป็นผู้รู้", replyType: "know_it_all" },
                { text: "ยืดเยื้อฉิบหาย ใครจะมานั่งฟัง", replyType: "talk_boring" },
                { text: "มั่วแล้วพี่ ไม่รู้จริงอย่าพูดดิ๊", replyType: "know_it_all" },
                { text: "เปิดสตรีมมานั่งบ่นเหรอวะ น่าเบื่อ", replyType: "talk_boring" },
                { text: "เมื่อไหร่จะเล่นเกมวะ รำคาญเสียงพูด", replyType: "go_play_game" }
            ],
            toxicSpam: [
                { text: "ไปเล่นเกมๆๆๆๆๆๆๆๆๆๆๆๆ", replyType: "go_play_game" },
                { text: "น่าเบื่อโว้ยยยยยย พูดมากจังวะ", replyType: "spam_repeat" },
                { text: "ขายรหัสราคาถูก ทักแชทมาเลยจ้าาาา!!!", replyType: "spam_ad" },
                { text: "สแปมจ้า สแปมจ้า รกจอไหมล่ะ 55555555", replyType: "spam_repeat" },
                { text: "เว็บตรงแตกง่าย แอดไลน์มาเลยจ้าาา", replyType: "spam_ad" }
            ],
            toxicEng: [
                { text: "Stop yapping bro", replyType: "eng_yap" },
                { text: "Boring talk zzz", replyType: "eng_insult" },
                { text: "Nobody cares lol", replyType: "eng_insult" },
                { text: "Go sleep bro", replyType: "eng_sleep" },
                { text: "Worst stream ever zzz", replyType: "eng_insult" },
                { text: "Bro talks too much omg", replyType: "eng_yap" }
            ]
        },
        rider: {
            safe: [
                "มีดูไรเดอร์ตอนใหม่ไหมครับพี่ปุ๋ย",
                "ไรเดอร์ภาคนี้ดีจริงพี่",
                "เข็มขัดตัวใหม่เข้าไทยยังครับพี่ปุ๋ย",
                "ฉากแปลงร่างโคตรเท่พี่",
                "ภาคนี้บทเขียนดีจัดเลยครับพี่ปุ๋ย",
                "ผมชอบร่างสุดท้ายภาคนี้สุดละ",
                "เพลงเปิดภาคนี้ติดหูมากพี่",
                "เออ คลิปนี้ผมก็เพิ่งดูเมื่อกี้",
                "ดีไซน์ชุดโคตรสวยเลยครับพี่ปุ๋ย",
                "ตัวร้ายภาคนี้เท่กว่าพระเอกอีกพี่55",
                "คูกะกับไฟซ์ยังขึ้นหิ้งอยู่เลยครับพี่",
                "รอเก็บ CSM อยู่เหมือนกันครับพี่ปุ๋ย",
                "ตอนหน้าเหมือนจะมีฟอร์มใหม่โผล่นะพี่",
                "ซาวด์เข็มขัดภาคนี้ทำถึงจริง",
                "ดูไรเดอร์กับพี่ปุ๋ยแล้วคิดถึงตอนเด็กเลย"
            ],
            decoy: [
                "พี่ปุ๋ยอินจัด เดี๋ยวพรุ่งนี้สั่งเข็มขัดอีกเส้น55",
                "อาการหนักแล้วนะพี่ปุ๋ย คุยไรเดอร์ตาเป็นประกายเลย55",
                "ทรงนี้คุยเรื่องไรเดอร์ยันเช้าแน่พี่55",
                "พี่ปุ๋ยป้ายยาอีกแล้ว กระเป๋าตังค์สั่นเลย",
                "ระวังโดนคนที่บ้านเช็คบิลของเล่นนะพี่55",
                "คุยไรเดอร์ทีไรพี่ปุ๋ยลืมเวลาทุกที55",
                "อันนี้พี่ปุ๋ยอวยเกินจริงไปนิดนะ55 ล้อเล่นครับ"
            ],
            toxic: [
                { text: "โตจนป่านนี้ยังดูการ์ตูนเด็กอีกเหรอวะ", replyType: "rider_kids" },
                { text: "ไรเดอร์ปัญญาอ่อนจะตาย เปิดคลิปไรเนี่ย", replyType: "rider_kids" },
                { text: "น่าเบื่อว่ะ ดูไรของมึง ไปเล่นเกมเหอะ", replyType: "go_play_game" },
                { text: "คลิปโคตรจืด รีแอคก็ไม่สนุก", replyType: "clip_boring" },
                { text: "เด็กน้อยจัด มานั่งดูของเล่น", replyType: "rider_kids" },
                { text: "เปลี่ยนคอนเทนต์ได้ยัง ง่วงฉิบหาย", replyType: "sleepy" },
                { text: "ขยะว่ะ ดูไอ้มดแดงอะไรไร้สาระ", replyType: "rider_kids" },
                { text: "รีแอคแข็งเป็นหินเลยว่ะ ปิดไปเหอะ", replyType: "clip_boring" },
                { text: "โตเป็นควายแล้วยังเล่นเข็มขัดอีกเหรอ", replyType: "rider_kids" }
            ],
            toxicSpam: [
                { text: "การ์ตูนเด็กๆๆๆๆๆๆๆๆๆ", replyType: "rider_kids" },
                { text: "เบื่อโว้ยยยย เปลี่ยนคลิปดิ๊", replyType: "clip_boring" },
                { text: "ขายรหัสราคาถูก ทักแชทมาเลยจ้าาาา!!!", replyType: "spam_ad" },
                { text: "สแปมจ้า สแปมจ้า รกจอไหมล่ะ 55555555", replyType: "spam_repeat" },
                { text: "เว็บตรงแตกง่าย แอดไลน์มาเลยจ้าาา", replyType: "spam_ad" }
            ],
            toxicEng: [
                { text: "Kids show lol", replyType: "rider_kids" },
                { text: "Cringe reaction zzz", replyType: "clip_boring" },
                { text: "Boring clip skip pls", replyType: "clip_boring" },
                { text: "Go sleep kid", replyType: "eng_sleep" },
                { text: "Worst stream ever zzz", replyType: "eng_insult" },
                { text: "Grow up bro watching toys", replyType: "rider_kids" }
            ]
        },
        indie: {
            safe: [
                "เกมนี้ระบบมันลึกดีนะพี่",
                "เป็นไงบ้างพี่ปุ๋ยสนุกไหม",
                "เกมนี้ชื่ออะไรครับพี่ปุ๋ย น่าเล่นดี",
                "ภาพพิกเซลสวยดีนะครับพี่",
                "พี่ปุ๋ยขุดเกมแปลกๆ มาเล่นอีกแล้ว",
                "บิลด์นี้ดูเข้าท่าดีนะพี่",
                "ด่านนี้เพลงประกอบดีจังพี่ปุ๋ย",
                "เกมอินดี้เดี๋ยวนี้ทำดีกว่าเกมใหญ่อีก",
                "ใน Steam ลดราคาอยู่ป่ะครับเกมนี้",
                "แมคคานิคเกมนี้โคตรสร้างสรรค์เลยพี่",
                "ชอบเวลาพี่ปุ๋ยหาเกมแปลกๆ มาลองครับ",
                "ดูเพลินดีครับเกมนี้ ไม่ต้องรีบ",
                "ไอเทมชิ้นนั้นเหมือนจะโกงนะพี่ปุ๋ย",
                "ทางลับตรงมุมซ้ายป่ะครับพี่"
            ],
            decoy: [
                "เกมนี้ยากจริง ขนาดพี่ปุ๋ยยังตึงมือ",
                "เกือบได้แล้วพี่ปุ๋ย อีกนิดเดียว55",
                "เหมือนจะรอดแต่ไม่รอด555",
                "ดูทรงแล้ววันนี้ไม่น่าจบด่านนี้55",
                "แวะคุยยาวเลยพี่ เกมพักก่อนก็ได้55",
                "บอสตัวนี้หน้าตาตลกแต่ตีแรงฉิบ55",
                "พี่ปุ๋ยเดินผ่านกล่องสมบัติเฉยเลย55"
            ],
            toxic: [
                { text: "เกมขยะไรวะ ไม่เห็นรู้จักเลย เปลี่ยนเกมเหอะ", replyType: "indie_trash" },
                { text: "เล่นกากจัด แค่นี้ก็ตาย", replyType: "skill" },
                { text: "เกมภาพกากจังวะ ไปเล่นเกมดังๆ เหอะ", replyType: "indie_trash" },
                { text: "ไก่ขนาดนี้ยังกล้าสตรีม", replyType: "skill" },
                { text: "ฝีมือแค่นี้ปิดสตรีมไปนอนเหอะ", replyType: "sleepy" },
                { text: "เล่นไม่เป็นก็ไม่ต้องเล่น เสียเวลาดู", replyType: "skill" },
                { text: "ไปเล่นเกมอื่นเถอะ เกมนี้โคตรน่าเบื่อ", replyType: "change_game" },
                { text: "มึนฉิบหาย เล่นยังไงให้ตายโง่ๆ แบบนั้น", replyType: "skill" },
                { text: "เกมกากๆ แบบนี้ใครเขาดูกันวะ", replyType: "indie_trash" }
            ],
            toxicSpam: [
                { text: "เปลี่ยนเกมๆๆๆๆๆๆๆๆๆๆๆๆๆๆๆๆ", replyType: "change_game" },
                { text: "กากกกกกกกกกกกก ปิดไลฟ์ไป๊", replyType: "skill" },
                { text: "ขายรหัสราคาถูก ทักแชทมาเลยจ้าาาา!!!", replyType: "spam_ad" },
                { text: "เบื่อโว้ยยยยยยยยยยยยยยยยย", replyType: "spam_repeat" },
                { text: "เว็บตรงแตกง่าย แอดไลน์มาเลยจ้าาา", replyType: "spam_ad" }
            ],
            toxicEng: [
                { text: "Trash game", replyType: "indie_trash" },
                { text: "Trash player", replyType: "eng_skill" },
                { text: "Noob streamer", replyType: "eng_skill" },
                { text: "So bad lol uninstall pls", replyType: "eng_skill" },
                { text: "Skill issue bro quit now", replyType: "eng_skill" },
                { text: "Change game zzz", replyType: "change_game" }
            ]
        },
        aaa: {
            safe: [
                "ปิง",
                "หน้าล็อคอิน",
                "เปลี่ยนเซิฟ",
                "โต้คลื่น",
                "ตัวนี้มันเนิร์ฟไปรอบก่อนแล้วพี่",
                "ถ้าค่ายแดงเดี๋ยวนี้ชอบมีปัญหา ต้อง vpn ไม่ก็ cloudflare",
                "เป็นไงบ้างพี่ปุ๋ยสนุกไหม",
                "แพตช์นี้บอสโหดขึ้นเยอะเลยพี่",
                "พี่ปุ๋ยลองบิลด์นี้ยังครับ",
                "ของดรอปเรตแพตช์นี้เค็มจัดเลยพี่",
                "เซิฟสิงคโปร์ช่วงหัวค่ำชอบปิงครับ",
                "สกิลนั้นคูลดาวน์นานไปหน่อยนะพี่",
                "ดาเมจเริ่มมาแล้วครับพี่ปุ๋ย",
                "ฉากนี้เอฟเฟกต์อลังจัด การ์ดจอแทบร้อง"
            ],
            decoy: [
                "พี่ปุ๋ยปิงขึ้นป่ะเมื่อกี้ โต้คลื่นเลย",
                "ทรงนี้ได้รีบิลด์ใหม่แน่พี่ปุ๋ย55",
                "เกมนี้ยากจริง ขนาดพี่ปุ๋ยยังตึงมือ",
                "เกือบได้แล้วพี่ปุ๋ย อีกนิดเดียว55",
                "จังหวะเมื่อกี้เกือบขิต แต่รอดเฉย",
                "บอสตัวนี้ผมก็ติดอยู่สองชั่วโมงเหมือนกันพี่55",
                "หลบเกือบพ้นแล้วนะพี่ อีกมิลเดียว55"
            ],
            toxic: [
                { text: "เล่นกากจัด แพ้บอสตัวแค่นี้", replyType: "skill" },
                { text: "ไก่ขนาดนี้ยังกล้าสตรีม", replyType: "skill" },
                { text: "เปลี่ยนเกมได้ยัง น่าเบื่อว่ะ", replyType: "change_game" },
                { text: "ฝีมือแค่นี้ปิดสตรีมไปนอนเหอะ", replyType: "sleepy" },
                { text: "เล่นไม่เป็นก็ไม่ต้องเล่น เสียเวลาดู", replyType: "skill" },
                { text: "บิลด์ขยะจัด ไปก๊อปคนอื่นมาเหอะ", replyType: "build" },
                { text: "หลบแค่นี้ก็ไม่ได้ มือแข็งเหรอวะ", replyType: "skill" },
                { text: "เลิกเล่นเหอะพี่ปุ๋ย ดูแล้วหงุดหงิดว่ะ", replyType: "change_game" },
                { text: "อัปสกิลมั่วฉิบหาย เล่นไม่เป็นก็อย่าฝืน", replyType: "build" }
            ],
            toxicSpam: [
                { text: "เปลี่ยนเกมๆๆๆๆๆๆๆๆๆๆๆๆๆๆๆๆ", replyType: "change_game" },
                { text: "กากกกกกกกกกกกก ปิดไลฟ์ไป๊", replyType: "skill" },
                { text: "ขายรหัสราคาถูก ทักแชทมาเลยจ้าาาา!!!", replyType: "spam_ad" },
                { text: "เบื่อโว้ยยยยยยยยยยยยยยยยย", replyType: "spam_repeat" },
                { text: "เว็บตรงแตกง่าย แอดไลน์มาเลยจ้าาา", replyType: "spam_ad" }
            ],
            toxicEng: [
                { text: "Trash player", replyType: "eng_skill" },
                { text: "Noob streamer", replyType: "eng_skill" },
                { text: "Go sleep kid", replyType: "eng_sleep" },
                { text: "So bad lol uninstall pls", replyType: "eng_skill" },
                { text: "Skill issue bro quit now", replyType: "eng_skill" },
                { text: "Garbage build lol", replyType: "build" }
            ]
        }
    };

    // แชทภาษาเกาหลี (เริ่มโผล่ตั้งแต่ Day 2 เป็นต้นไป ความถี่ไม่มากนัก — ปลดล็อกตัวแปลหลังจบ Day 2!)
    const KOREAN_USERNAMES = [
        "kim_minsu", "seoul_gamer", "hyeon99", "park_gg",
        "jimin_kr", "tae_kr", "busan_boy", "kr_viewer77", "minji_02", "junho_play"
    ];

    const KOREAN_SAFE_CHATS = [
        { text: "안녕하세요 형님!", th: "สวัสดีครับพี่ชาย!", anyContext: true },
        { text: "오늘 방송 재밌네요 ㅋㅋㅋ", th: "ไลฟ์วันนี้สนุกจังครับ 555", anyContext: true },
        { text: "형님 화이팅!", th: "สู้ๆ ครับพี่!", anyContext: true },
        { text: "목소리 좋으시네요", th: "เสียงดีจังเลยครับ", anyContext: true },
        { text: "한국에서 보고 있어요!", th: "ดูจากเกาหลีอยู่ครับ!", anyContext: true },
        { text: "ㅋㅋㅋ 너무 웃겨요", th: "555 ตลกมากครับ", anyContext: true },
        { text: "와 대박 잘하시네요", th: "ว้าว เก่งสุดยอดเลยครับ", gameOnly: true },
        { text: "게임 재밌어 보이네요", th: "เกมดูน่าเล่นจังครับ", gameOnly: true }
    ];

    const KOREAN_TOXIC_CHATS = [
        { text: "너무 지루해 나가야지", th: "น่าเบื่อฉิบหาย ออกดีกว่า", replyType: "kr_boring", anyContext: true },
        { text: "방종하고 자라", th: "ปิดไลฟ์ไปนอนเถอะ", replyType: "kr_sleep", anyContext: true },
        { text: "말만 많네 재미없어", th: "ดีแต่พูด น่าเบื่อว่ะ", replyType: "kr_boring", talkOnly: true },
        { text: "노잼이네 딴 거 해라", th: "โคตรน่าเบื่อ ไปทำอย่างอื่นเหอะ", replyType: "kr_boring", anyContext: true },
        { text: "게임 진짜 못하네 ㅋㅋ", th: "เล่นเกมกากจัดเลยว่ะ 55", replyType: "kr_skill", gameOnly: true },
        { text: "노잼이네 딴 게임 해라", th: "โคตรน่าเบื่อ ไปเล่นเกมอื่นไป", replyType: "kr_boring", gameOnly: true },
        { text: "실력 쓰레기네 ㅉㅉ", th: "ฝีมืออย่างขยะ เหอะๆ", replyType: "kr_skill", gameOnly: true }
    ];

    // แชทตอนคนดูเริ่มเบื่อเพราะเล่นเกมเดิมติดกันนานๆ (ยังเป็นแชทปกติ ห้ามด่า!)
    const SAFE_BORED = [
        "พี่ปุ๋ยเล่นเกมนี้นานแล้วนะ",
        "เริ่มง่วงแล้วพี่ สลับมาคุยหน่อย",
        "เกมเดิมอีกแล้วเหรอพี่ปุ๋ย55",
        "แวะพักคุยเรื่องไรเดอร์ก่อนไหมพี่",
        "ดูมาหลายรอบละ เริ่มตาปรือแล้วครับพี่55",
        "เปลี่ยนบรรยากาศมานั่งคุยกันไหมครับพี่ปุ๋ย"
    ];

    // คำด่าสวนแบบตรงประเด็นตามข้อความที่เกรียนส่งมา!
    const ROAST_BY_REPLY_TYPE = {
        change_game: [
            "กูไม่เล่นแล้วเป็นควยไรหล่ะ กูจะเล่นเกมนี้!",
            "เปลี่ยนเกมเหี้ยไร กูจะเล่นเกมนี้ มึงไม่ชอบก็ไสหัวไป!",
            "มึงเป็นเจ้าของช่องกูเหรอวะ มาสั่งให้เปลี่ยนเกม ไอ้ควาย!",
            "เบื่อก็กดปิดไปดิวะ ใครเอาปืนจี้หัวให้มึงดูไอ้สัส!"
        ],
        go_play_game: [
            "กูจะคุยของกู ยังไม่เล่นเกมแล้วเป็นควยไรหล่ะ!",
            "อยากดูเกมก็ไปเปิดช่องอื่นดูดิวะ ไอ้ห่า มาสั่งอยู่ได้!",
            "ช่องกู กูอยากคุยก็เรื่องของกู เสือกไรวะไอ้ควาย!"
        ],
        skill: [
            "กูเล่นกากแล้วหนักหัวมึงตรงไหนวะไอ้เหี้ย!",
            "เก่งนักก็ไปเปิดช่องเล่นโชว์เองดิวะ ไอ้ควาย!",
            "กูเล่นเอาสนุก ไม่ได้ไปแข่งชิงแชมป์โลก ไอ้สัส!",
            "มึงนี่เก่งแต่ปากนะไอ้ห่า แน่จริงมาจับจอยเล่นเองดิ๊!"
        ],
        build: [
            "บิลด์กู กูจะอัปของกูแบบนี้ เป็นควยไรหล่ะ!",
            "กูไม่ชอบก๊อปใครเว้ย ไอ้ควาย มีสมองคิดเองได้!",
            "เสือกเรื่องบิลด์กูอีกนะมึง แบนแม่มเลยดีไหมไอ้สัส!"
        ],
        indie_trash: [
            "เกมนอกกระแสแล้วมันไปหนักหัวมึงตรงไหนวะไอ้เหี้ย!",
            "ไม่รู้จักก็หัดเปิดกะลาดูโลกบ้างนะไอ้ควาย!",
            "กูชอบเล่นของกูแบบนี้ ไม่ชอบก็ไสหัวไปช่องอื่นไป๊!"
        ],
        talk_boring: [
            "ไม่อยากฟังก็ปิดเสียงไปดิวะ ไอ้สัส มานั่งบ่นหาพระแสงอะไร!",
            "กูจะพูดของกู มึงเป็นควยไรหล่ะ รำคาญก็กดออก!",
            "สมองมึงรับเนื้อหาไม่ได้เองล่ะสิไอ้ควาย ถึงได้ว่าง่วง!"
        ],
        brag_close: [
            "โม้เหี้ยไร กูเล่าประสบการณ์จริง มึงอิจฉาเหรอวะไอ้สัส!",
            "กูจะปิดเมื่อไหร่ก็เรื่องของกู มึงนั่นแหละไปนอนก่อนไป ไอ้ควาย!"
        ],
        know_it_all: [
            "นี่มึงไม่ฉลาดสินะไอควาย ฟังให้จบก่อนค่อยเสือก!",
            "รู้ดีกว่ากูนักก็ไปเปิดช่องวิเคราะห์เองดิวะ ไอ้เหี้ย!",
            "อย่ามาทำตัวเสร่อสอนกูในช่องกู ไสหัวไปเลยไป!"
        ],
        rider_kids: [
            "การ์ตูนเด็กแล้วหนักหัวมึงตรงไหนวะไอ้ควาย กูชอบของกู!",
            "โตแล้วมีตังค์ซื้อเข็มขัดเองได้ มึงอิจฉาเหรอวะไอ้สัส!",
            "ของโปรดกู มึงไม่ดูก็ไสหัวออกไปช่องอื่นเลยไป ไอ้ห่า!",
            "ไรเดอร์มันเท่จะตาย สมองมึงเข้าไม่ถึงเองล่ะสิไอ้ควาย!"
        ],
        clip_boring: [
            "คลิปจืดหรือหน้ามึงจืดวะไอ้เหี้ย ไม่ชอบก็กดปิดไปดิ!",
            "กูจะรีแอคของกูแบบนี้ เป็นควยไรหล่ะ ไอ้สัส!"
        ],
        sleepy: [
            "ง่วงก็ไปนอนดิวะ ใครล่ามโซ่มึงไว้หน้าจอ ไอ้ควาย!",
            "จะนอนก็ไปนอนเงียบๆ ไม่ต้องมาเสร่อพิมพ์บอก ไอ้ห่า!"
        ],
        spam_ad: [
            "มาขายของหาพระแสงอะไรในช่องกู แบนแม่มถาวร!!",
            "ไอ้สแปมขยะ! มึงมาผิดช่องแล้วไอ้สัส บินไป๊!",
            "เว็บเหี้ยไรของมึง อย่ามาแปะในช่องกู แบนแม่ม!"
        ],
        spam_repeat: [
            "สแปมเพื่อ?! คีย์บอร์ดค้างเหรอวะไอ้ควาย แบนแม่ม!",
            "พิมพ์ซ้ำๆ หาพระแสงอะไร รกแชทฉิบหาย ไอ้เหี้ย!",
            "อยากเรียกร้องความสนใจเหรอไอ้สัส เดี๋ยวจัดแบนให้!"
        ],
        eng_skill: [
            "Noob เหี้ยไร มึงนั่นแหละกาก ไอ้สัส ออกไป๊!",
            "Skill issue อะไรของมึง เก่งนักก็มาเล่นเองดิไอ้ควาย!",
            "Trash บ้านมึงดิ อย่ามาทำตัวเสร่อในช่องกู!"
        ],
        eng_yap: [
            "Yapping อะไรของมึง ช่องคุยเว้ยไอ้ควาย ไม่อยากฟังก็ปิดไป!",
            "กูจะคุยของกู มึงเป็นควยไรหล่ะไอ้สัส!"
        ],
        eng_sleep: [
            "มึงนั่นแหละไปนอนก่อนเลยไอ้ห่า เสือกไรกับเวลานอนกู!",
            "Go sleep ตัวเองก่อนเถอะไอ้ควาย มานั่งป่วนอยู่ได้!"
        ],
        eng_insult: [
            "พิมพ์อังกฤษแล้วเท่เหรอวะไอ้ควาย ไสหัวไปช่องอื่นไป๊!",
            "ไม่ชอบก็กดปิดไปดิ๊ไอ้สัส มานั่งพิมพ์ zzz หาพระแสงอะไร!"
        ],
        kr_skill: [
            "กูแปลออกนะเว้ยไอ้ควาย มาด่ากูกาก เกาหลีแล้วไงวะ ไสหัวไป!",
            "ฝีมือขยะบ้านมึงดิ! กูเล่นของกูแบบนี้ หนักหัวมึงเหรอวะไอ้สัส!"
        ],
        kr_boring: [
            "โนแจมบ้านมึงดิ! ไม่ชอบก็กดปิดไปช่องเกาหลีโน่นไป๊ ไอ้ควาย!",
            "มาพิมพ์เกาหลีป่วนช่องกูหาพระแสงอะไร แบนแม่มเลยไอ้เหี้ย!"
        ],
        kr_sleep: [
            "มึงนั่นแหละไปนอนก่อนเลยไอ้ห่า มาสั่งกูปิดไลฟ์!"
        ]
    };

    // คำด่าทั่วไป (ใช้ผสมเพื่อความหลากหลายไม่จำเจ)
    const ROAST_COMMON = [
        "นี่มึงไม่ฉลาดสินะไอควาย",
        "เสือกไรวะ ช่องกู กูจะทำอะไรก็เรื่องของกู!",
        "สมองมึงมีแค่นี้ยังกล้าพิมพ์อีกเหรอวะไอ้สัส",
        "ไม่ชอบก็ไสหัวออกไปสิวะ มานั่งบ่นหาพระแสงอะไร",
        "แบนแม่ม! พิมพ์อะไรปัญญาอ่อนฉิบหาย",
        "อย่ามาทำตัวเสร่อในช่องกู ไสหัวไปเลยไป",
        "ชีวิตว่างมากเหรอวะ ถึงมานั่งป่วนแชทคนอื่น ไอ้เหี้ย",
        "มึงมีปมอะไรในชีวิตป่ะเนี่ย มาหาเรื่องคนอื่นอยู่ได้ ไอ้ห่า",
        "ออกช่องกูไป๊! เกะกะลูกตาคนดูดีๆ เขาหมดไอ้สัส",
        "พิมพ์แต่ละอย่าง เหมือนไม่ได้ผ่านสมองเลยนะไอ้ควาย"
    ];

    const recentChatTexts = [];
    let lastRoastText = "";

    function pickNonRepeating(arr, recentList, maxHistory = 8) {
        if (!arr || arr.length === 0) return null;
        const filtered = arr.filter((item) => {
            const key = typeof item === "string" ? item : item.text;
            return !recentList.includes(key);
        });
        const chosen = filtered.length > 0 ? pickRandom(filtered) : pickRandom(arr);
        const key = typeof chosen === "string" ? chosen : chosen.text;
        recentList.push(key);
        if (recentList.length > maxHistory) recentList.shift();
        return chosen;
    }

    function pickRoastLine(replyType) {
        const targeted = ROAST_BY_REPLY_TYPE[replyType];
        const useTargeted = targeted && targeted.length > 0 && Math.random() < 0.78;
        const pool = useTargeted ? targeted : ROAST_COMMON;
        const filtered = pool.filter((line) => line !== lastRoastText);
        const chosen = filtered.length > 0 ? pickRandom(filtered) : pickRandom(pool);
        lastRoastText = chosen;
        return chosen;
    }

    const APOLOGY_LINES = [
        "เฮ้ย โทษทีครับคนดู พี่ปุ๋ยอ่านผิดนึกว่าเกรียน 🙏",
        "ขอโทษครับพี่ มือลั่นไปด่าคนดีเฉยเลย",
        "อ้าว แซวเล่นเหรอ โทษทีๆ พี่ปุ๋ยใจร้อนไปหน่อยครับ",
        "ขออภัยครับคนดู อ่านผ่านๆ นึกว่ามันมาป่วน"
    ];

    const HAPPY_LINES = [
        "รอบนี้ชิลดี คนดูคุยกันเพลินเลยครับ",
        "สตรีมราบรื่นไม่มีเกรียนกวนใจ ดีจัดครับ",
        "บรรยากาศดีแบบนี้ค่อยน่าคุยหน่อยครับ"
    ];

    // แชทหัวเราะตอนด่าเกรียน / ด่าผิด / จบรอบ / ลูกสาวตื่น
    const LAUGH_ON_ROAST = [
        "555555555",
        "55555 ลั่นเลยพี่ปุ๋ย",
        "8888888",
        "เอาเรื่องว่ะพี่ปุ๋ย5555",
        "โดนพี่ปุ๋ยสวดยับ55555",
        "สมน้ำหน้ามัน5555",
        "พ่อหนุ่มไฟแรงจัด555",
        "พี่ปุ๋ยเดือดจัด 55555",
        "บินไปดิ 5555555"
    ];

    const LAUGH_ON_WRONG = [
        "555555 พี่ปุ๋ยยิงพวกเดียวกัน",
        "อ้าว555555 ขอโทษไวเลยพี่ปุ๋ย",
        "ใจเย็นพี่ปุ๋ย55555",
        "ลั่นเลย ชาวบ้านโดนลูกหลง555",
        "พี่ปุ๋ยตาฝาด55555"
    ];

    const LAUGH_ON_ROUND_END = [
        "888888",
        "88",
        "555555555",
        "สุดจัดพี่ปุ๋ย555",
        "รอบนี้เพลินดีพี่ปุ๋ย",
        "8888 ชิลจัดเลยพี่ปุ๋ย",
        "55555 ฮาไม่ไหวรอบนี้"
    ];

    const CHAT_ON_BABY_WAKE = [
        "ไปดูลูกก่อนเลยครับพี่ปุ๋ย",
        "พ่อบ้านดีเด่น5555",
        "ลูกสาวตื่นอีกแล้ว5555",
        "รอได้ครับพี่ปุ๋ย ไปกล่อมลูกก่อน",
        "88 ไปดูตัวเล็กก่อนเลยพี่"
    ];

    // =========================================
    // 3. SYNTHESIZED SOUND EFFECTS (Web Audio)
    // =========================================
    class SoundFX {
        constructor() {
            this.enabled = true;
            this.ctx = null;
            this.bgmInterval = null;
            this.bgmStep = 0;
            this.bgmMaster = null;
        }

        ensureCtx() {
            if (!this.enabled) return null;
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === "suspended") {
                this.ctx.resume();
            }
            if (this.ctx && this.enabled && !this.bgmInterval) {
                this.startBgm();
            }
            return this.ctx;
        }

        // เพลงประกอบคลอเบาๆ สไตล์ Chill Upbeat Groove (~108 BPM) สนุกไม่ชวนหลับแต่ไม่แรงเกินไป
        startBgm() {
            if (!this.enabled || this.bgmInterval) return;
            const ctx = this.ctx;
            if (!ctx) return;

            if (!this.bgmMaster) {
                this.bgmMaster = ctx.createGain();
                this.bgmMaster.gain.setValueAtTime(0.28, ctx.currentTime);
                const lp = ctx.createBiquadFilter();
                lp.type = "lowpass";
                lp.frequency.setValueAtTime(1750, ctx.currentTime);
                this.bgmMaster.connect(lp);
                lp.connect(ctx.destination);
            }

            // 4-bar chord progression: Cmaj7 -> Am7 -> Dm7 -> G7 (8 eighth-notes per bar = 32 steps)
            const chords = [
                [261.63, 329.63, 392.00, 493.88], // Cmaj7
                [220.00, 261.63, 329.63, 392.00], // Am7
                [293.66, 349.23, 440.00, 523.25], // Dm7
                [196.00, 246.94, 293.66, 349.23]  // G7
            ];
            const bassNotes = [130.81, 110.00, 146.83, 98.00];
            // Upbeat playful pentatonic melody (null = rest)
            const melody = [
                523.25, null, 659.25, 587.33, 523.25, null, 392.00, null,
                440.00, null, 523.25, 659.25, 587.33, null, 523.25, null,
                587.33, null, 659.25, 783.99, 659.25, null, 587.33, 523.25,
                587.33, null, 493.88, 392.00, 440.00, null, 493.88, null
            ];

            const stepMs = 278; // ~108 BPM eighth-note groove
            const playNote = (freq, type, dur, vol) => {
                if (!this.ctx || !this.bgmMaster || !this.enabled) return;
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, now);
                g.gain.setValueAtTime(0.001, now);
                g.gain.linearRampToValueAtTime(vol, now + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, now + dur);
                osc.connect(g);
                g.connect(this.bgmMaster);
                osc.start(now);
                osc.stop(now + dur + 0.02);
            };

            const tick = () => {
                if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
                const step = this.bgmStep % 32;
                const bar = Math.floor(step / 8);
                const beatInBar = step % 8;

                // Soft warm chord pad on beat 1 & gentle bounce on beat 5
                if (beatInBar === 0) {
                    chords[bar].forEach((f) => playNote(f, "triangle", 1.15, 0.042));
                    playNote(bassNotes[bar], "sine", 0.52, 0.085);
                } else if (beatInBar === 4) {
                    playNote(bassNotes[bar] * 1.5, "sine", 0.35, 0.055);
                }

                // Light bouncy melody pluck
                const mNote = melody[step];
                if (mNote) {
                    playNote(mNote, "triangle", 0.24, 0.058);
                }

                // Subtle soft percussive pulse (not loud/harsh)
                if (beatInBar === 0 || beatInBar === 4) {
                    playNote(95, "sine", 0.09, 0.075);
                } else if (beatInBar === 2 || beatInBar === 6) {
                    playNote(1800, "triangle", 0.03, 0.015);
                }

                this.bgmStep = (this.bgmStep + 1) % 32;
            };

            this.bgmInterval = setInterval(tick, stepMs);
        }

        stopBgm() {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }

        setEnabled(val) {
            this.enabled = val;
            if (val) {
                this.ensureCtx();
            } else {
                this.stopBgm();
            }
        }

        playTone(freq, type, duration, gainVal = 0.14, freqEnd = null) {
            const ctx = this.ensureCtx();
            if (!ctx) return;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            if (freqEnd !== null) {
                osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);
            }
            gain.gain.setValueAtTime(gainVal, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + duration);
        }

        playRoast() {
            this.playTone(180, "sawtooth", 0.12, 0.16, 480);
            setTimeout(() => this.playTone(520, "square", 0.14, 0.12, 760), 70);
        }

        playWrong() {
            this.playTone(260, "triangle", 0.18, 0.16, 150);
            setTimeout(() => this.playTone(150, "sawtooth", 0.24, 0.12, 95), 140);
        }

        playChatPop() {
            this.playTone(620, "sine", 0.045, 0.035, 700);
        }

        playRoundClear() {
            this.playTone(440, "triangle", 0.12, 0.12);
            setTimeout(() => this.playTone(554, "triangle", 0.12, 0.12), 90);
            setTimeout(() => this.playTone(659, "triangle", 0.22, 0.14), 180);
        }

        // เสียงเด็กร้อง "แง้~ แง้~" สังเคราะห์ด้วย Web Audio API
        playBabyCry() {
            const ctx = this.ensureCtx();
            if (!ctx) return;
            const cryBurst = (startOffset, dur) => {
                const now = ctx.currentTime + startOffset;
                const osc = ctx.createOscillator();
                const lfo = ctx.createOscillator();
                const lfoGain = ctx.createGain();
                const gain = ctx.createGain();

                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(520, now);
                osc.frequency.linearRampToValueAtTime(760, now + dur * 0.25);
                osc.frequency.linearRampToValueAtTime(640, now + dur * 0.7);
                osc.frequency.linearRampToValueAtTime(440, now + dur);

                // Vibrato ให้คล้ายเสียงร้องไห้
                lfo.frequency.setValueAtTime(11, now);
                lfoGain.gain.setValueAtTime(28, now);
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                // Filter ให้นุ่มขึ้นคล้ายเสียงร้องทารก
                const filter = ctx.createBiquadFilter();
                filter.type = "bandpass";
                filter.frequency.setValueAtTime(1100, now);
                filter.Q.setValueAtTime(2.2, now);

                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(0.18, now + 0.08);
                gain.gain.setValueAtTime(0.16, now + dur * 0.75);
                gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                lfo.start(now);
                osc.stop(now + dur);
                lfo.stop(now + dur);
            };

            cryBurst(0.0, 0.55);
            cryBurst(0.68, 0.65);
            cryBurst(1.45, 0.5);
        }

        playVictory() {
            [523, 659, 784, 1046].forEach((f, idx) => {
                setTimeout(() => this.playTone(f, "triangle", 0.2, 0.14), idx * 110);
            });
        }

        playDonate() {
            this.playTone(880, "sine", 0.12, 0.16);
            setTimeout(() => this.playTone(1174, "sine", 0.14, 0.16), 95);
            setTimeout(() => this.playTone(1568, "triangle", 0.24, 0.15), 190);
        }

        playCash() {
            this.playTone(1046, "triangle", 0.09, 0.14);
            setTimeout(() => this.playTone(1318, "triangle", 0.18, 0.15), 85);
        }

        playFail() {
            [330, 293, 261, 196].forEach((f, idx) => {
                setTimeout(() => this.playTone(f, "sawtooth", 0.22, 0.1), idx * 140);
            });
        }
    }

    const sfx = new SoundFX();

    // =========================================
    // 3.5 UPGRADES, DONATIONS & DAILY NEWS DATA
    // =========================================
    const UPGRADE_TIERS = {
        pc: [
            { name: "ไมค์คอนเดนเซอร์เสียงนุ่ม", cost: 250, bonusMult: 0.15, desc: "เสียงชัดน่าฟัง อัตราคนดูเพิ่มต่อรอบ +15%" },
            { name: "การ์ดจอตัวใหม่ ภาพลื่น 60FPS", cost: 500, bonusMult: 0.30, desc: "ภาพคมกริบไม่กระตุก อัตราคนดูเพิ่มต่อรอบ +30%" },
            { name: "อัปคอมสเปกเทพ + จอคู่", cost: 900, bonusMult: 0.50, desc: "สตรีมลื่นหัวแตก อัตราคนดูเพิ่มต่อรอบ +50%" },
            { name: "สตูดิโอพี่ปุ๋ยเต็มระบบ", cost: 1500, bonusMult: 0.75, desc: "คุณภาพระดับโปร อัตราคนดูเพิ่มต่อรอบ +75%" }
        ],
        games: [
            { name: "ซื้อเกมใหม่เข้าคลัง (ชุดที่ 1)", cost: 300, gameBonus: 0.20, extraStreak: 1, desc: "คนดูตอนเล่นเกม +20% และเล่นเกมเดิมได้นานขึ้นอีก 1 รอบก่อนคนดูเบื่อ" },
            { name: "ซื้อเกมใหม่เข้าคลัง (ชุดที่ 2)", cost: 650, gameBonus: 0.40, extraStreak: 1, desc: "คนดูตอนเล่นเกม +40% มีเกมหลากหลายให้หยิบมาเล่นไม่ซ้ำ" },
            { name: "คลังเกม AAA + อินดี้ระดับตำนาน", cost: 1100, gameBonus: 0.65, extraStreak: 2, desc: "คนดูตอนเล่นเกม +65% และเล่นติดกันได้นานขึ้นอีก 2 รอบก่อนเบื่อ" }
        ],
        mod: [
            { name: "จ้างมอดฝึกหัด (Yoyoyuyo)", cost: 350, ptsPerTroll: 8, maxPerRound: 2, modName: "Yoyoyuyo", desc: "หลังจบรอบ มอดแบนเกรียนที่ข้ามไปอัตโนมัติ (สูงสุด 2 ราย/รอบ ได้ +8 คนดู/ราย)" },
            { name: "ทีมมอดมืออาชีพ (+Rockyjob)", cost: 750, ptsPerTroll: 12, maxPerRound: 4, modName: "Rockyjob", desc: "หลังจบรอบ มอดแบนเกรียนที่ข้ามไปอัตโนมัติ (สูงสุด 4 ราย/รอบ ได้ +12 คนดู/ราย)" },
            { name: "หน่วยปราบเกรียนเต็มทีม (+FakerG2)", cost: 1250, ptsPerTroll: 16, maxPerRound: 6, modName: "FakerG2", desc: "หลังจบรอบ มอดเก็บกวาดเกรียนที่หลุดไป (สูงสุด 6 ราย/รอบ ได้ +16 คนดู/ราย)" }
        ]
    };

    // ทักษะสตรีมเมอร์ (ปลดล็อกตามค่าคนดูเฉลี่ยที่ทำได้!)
    const SKILL_TIERS = {
        comedy: [
            { name: "ตลกธรรมชาติ Lv.1", reqAvg: 350, cost: 200, critChance: 0.16, critBonus: 35, desc: "ระหว่างไลฟ์มีโอกาสติด ✨CRIT (16%) ได้คนดูพิเศษ +35 ทันที" },
            { name: "ตลกธรรมชาติ Lv.2", reqAvg: 650, cost: 450, critChance: 0.26, critBonus: 55, desc: "ระหว่างไลฟ์มีโอกาสติด ✨CRIT (26%) ได้คนดูพิเศษ +55 ทันที" },
            { name: "ตลกธรรมชาติ Lv.3", reqAvg: 950, cost: 800, critChance: 0.38, critBonus: 80, desc: "ระหว่างไลฟ์มีโอกาสติด ✨CRIT (38%) ได้คนดูพิเศษ +80 ทันที!" }
        ],
        veteran: [
            { name: "รุ่นใหญ่ Lv.1", reqAvg: 450, cost: 250, roastBonus: 4, desc: "เวลาด่าเกรียนถูก ได้คนดูเพิ่มอีก +4 ต่อครั้ง" },
            { name: "รุ่นใหญ่ Lv.2", reqAvg: 750, cost: 500, roastBonus: 8, desc: "เวลาด่าเกรียนถูก ได้คนดูเพิ่มอีก +8 ต่อครั้ง" },
            { name: "รุ่นใหญ่ Lv.3", reqAvg: 1050, cost: 850, roastBonus: 12, desc: "เวลาด่าเกรียนถูก ได้คนดูเพิ่มอีก +12 ต่อครั้ง (บารมีพี่ปุ๋ย)" }
        ],
        entertainer: [
            { name: "เอนเตอร์เทรนเนอร์ Lv.1", reqAvg: 550, cost: 250, boredomDamp: 0.30, desc: "เล่นเกมเดิมซ้ำๆ อัตราคนดูลดลง/นิ่งเบาลง 30%" },
            { name: "เอนเตอร์เทรนเนอร์ Lv.2", reqAvg: 850, cost: 550, boredomDamp: 0.55, desc: "เล่นเกมเดิมซ้ำๆ อัตราคนดูลดลง/นิ่งเบาลง 55%" },
            { name: "เอนเตอร์เทรนเนอร์ Lv.3", reqAvg: 1150, cost: 900, boredomDamp: 0.80, desc: "เล่นเกมเดิมซ้ำๆ อัตราคนดูลดลง/นิ่งเบาลงถึง 80%!" }
        ]
    };

    const DONATE_AMOUNTS = [50, 100, 150, 200, 300, 500];
    const DONATE_MESSAGES = [
        "เอาไปซื้อเข็มขัดไรเดอร์ครับพี่ปุ๋ย",
        "ค่านมลูกสาวครับพี่",
        "ค่ากาแฟตอนดึกครับพี่ปุ๋ย",
        "ฝากด่าเกรียนให้ทีครับ555",
        "เปิดฟังตอนปั่นงาน เพลินจัดครับพี่",
        "สมทบทุนอัปคอมใหม่ครับพี่ปุ๋ย",
        "8888 ให้กำลังใจพ่อบ้านดีเด่นครับ"
    ];

    const CHAT_ON_DONATE_THANK = [
        "ป๋าจัด5555",
        "88888 ขอบคุณแทนพี่ปุ๋ยครับ",
        "ค่านมลูกสาวเข้าแล้ว555",
        "เสี่ยมาว่ะ 8888",
        "โอนไวจัดครับพี่55"
    ];

    // =========================================
    // 3.6 MONTHLY CALENDAR — 6 SPECIAL EVENTS (1/สัปดาห์)
    // =========================================
    const CALENDAR_EVENT_TEMPLATES = [
        {
            id: "cal_franchise",
            icon: "🎮",
            shortName: "เกมยักษ์เปิดตัว",
            name: "🎮 เกมแฟรนไชส์ยักษ์เปิดตัว!",
            desc: "เกมภาคต่อระดับตำนานวางขายวันแรก! ต้องมีคลังเกมใหม่พร้อมเล่นถึงจะได้โบนัสอีเวนต์",
            reqType: "games",
            reqBaseLevel: 1,
            reqLabel: (lv) => `คลังเกมใหม่ Lv.${lv}+`,
            boostActivity: "aaa",
            viewerMult: 2.35,
            budgetBonus: 350,
            donateChanceBonus: 0.12,
            bonusSummary: "เล่น 🎮 เกมกระแส คนดูพุ่ง x2.35 + ไม่เบื่อทั้งวัน + โบนัสงบสตรีม +350฿"
        },
        {
            id: "cal_hd_night",
            icon: "🖥️",
            shortName: "ไลฟ์ 4K คมชัด",
            name: "🖥️ คืนไลฟ์มาราธอน 4K โชว์ภาพคมชัด",
            desc: "แพลตฟอร์มดันช่องที่ภาพและเสียงระดับโปรขึ้นหน้าแรก! ต้องอัปเกรดคอมและอุปกรณ์ให้ถึงเป้า",
            reqType: "pc",
            reqBaseLevel: 1,
            reqLabel: (lv) => `คอม & อุปกรณ์ Lv.${lv}+`,
            boostActivity: null, // ทุกคอนเทนต์ได้โบนัส!
            viewerMult: 1.55,
            budgetBonus: 300,
            donateChanceBonus: 0.18,
            bonusSummary: "ทุกคอนเทนต์คนดูพุ่ง +55% + โอกาสโดเนทสูงขึ้น + โบนัสงบสตรีม +300฿"
        },
        {
            id: "cal_mega_drama",
            icon: "🔥",
            shortName: "ดราม่าแห่งเดือน",
            name: "🔥 มหกรรมดราม่าแห่งเดือน",
            desc: "ดราม่าใหญ่สะเทือนวงการ แชทเดือดเกรียนบุกหนัก! ต้องจ้างมอดมาช่วยคุมแชทถึงจะได้โบนัสเต็มๆ",
            reqType: "mod",
            reqBaseLevel: 1,
            reqLabel: (lv) => `จ้างมอดดูแลแชท Lv.${lv}+`,
            boostActivity: "talk",
            viewerMult: 2.3,
            budgetBonus: 300,
            donateChanceBonus: 0.08,
            modBonusMult: 2,
            bonusSummary: "💬 นั่งคุยคนดูพุ่ง x2.3 + มอดเก็บเกรียนได้คะแนน x2 + โบนัสงบสตรีม +300฿"
        },
        {
            id: "cal_rider_anniv",
            icon: "🦗",
            shortName: "ครบรอบไรเดอร์",
            name: "🦗 มหกรรมมาสค์ไรเดอร์ครบรอบพิเศษ",
            desc: "ฉายตอนพิเศษครบรอบ! แฟนไรเดอร์รอฟังพี่ปุ๋ยรีแอคเพียบ ต้องอัปคอม/ไมค์ให้พร้อมรับแขก",
            reqType: "pc",
            reqBaseLevel: 1,
            reqLabel: (lv) => `คอม & อุปกรณ์ Lv.${lv}+`,
            boostActivity: "rider",
            viewerMult: 2.4,
            budgetBonus: 280,
            donateChanceBonus: 0.22,
            bonusSummary: "🦗 คุยมาสค์ไรเดอร์ คนดูพุ่ง x2.4 + โดเนทเข้าถี่ขึ้น + โบนัสงบสตรีม +280฿"
        },
        {
            id: "cal_kr_raid",
            icon: "🇰🇷",
            shortName: "คนดูเกาหลีบุก",
            name: "🇰🇷 คืนบุกของคนดูเกาหลี (KR Raid)",
            desc: "คลิปพี่ปุ๋ยไวรัลในเกาหลี! คนดูเกาหลีแห่เข้าแชทเพียบ ต้องปลดล็อกตัวแปลแชท (หลัง Day 2) เพื่อรับโบนัส",
            reqType: "translator",
            reqBaseLevel: 1,
            reqLabel: () => "ปลดล็อก 🌐 แปลแชท (หลัง Day 2)",
            boostActivity: null,
            viewerMult: 1.45,
            budgetBonus: 320,
            donateChanceBonus: 0.1,
            krRateOverride: 0.45,
            bonusSummary: "แชทเกาหลีบุก ~45% • ทุกคอนเทนต์ +45% + โบนัสงบสตรีม +320฿"
        },
        {
            id: "cal_indie_fest",
            icon: "🕹️",
            shortName: "เทศกาลอินดี้",
            name: "🕹️ เทศกาลเกมอินดี้นอกกระแส",
            desc: "สัปดาห์รวมเกมอินดี้สายลึกของโปรดพี่ปุ๋ย! ต้องมีคลังเกมใหม่ให้พร้อมหยิบมาโชว์",
            reqType: "games",
            reqBaseLevel: 1,
            reqLabel: (lv) => `คลังเกมใหม่ Lv.${lv}+`,
            boostActivity: "indie",
            viewerMult: 2.3,
            budgetBonus: 280,
            donateChanceBonus: 0.1,
            bonusSummary: "🕹️ เกมตามใจฉัน คนดูพุ่ง x2.3 + ไม่เบื่อทั้งวัน + โบนัสงบสตรีม +280฿"
        }
    ];

    // =========================================
    // 4. GAME STATE & DOM ELEMENTS
    // =========================================
    const MAX_ROUNDS = 7;
    const ROUND_DURATION_SEC = 15;
    const WIN_VIEWERS = 900;

    const state = {
        day: 1,
        round: 1,
        viewers: 100,
        peakViewers: 100,
        // งบสตรีม & อัปเกรด & ทักษะสตรีมเมอร์ (สะสมข้ามวัน!)
        budget: 0,
        upgrades: { pc: 0, games: 0, mod: 0 },
        skills: { comedy: 0, veteran: 0, entertainer: 0 },
        shopSubTab: "gear", // "gear" | "skills"
        allTimePeakViewers: 100,
        completedDaysViewers: [], // เก็บยอดคนดูจบวันแต่ละวันเพื่อหาค่าเฉลี่ย!
        // ตัวแปลแชทภาษาเกาหลี (ปลดล็อกหลังจบ Day 2 -> ใช้ได้ตั้งแต่ Day 3+)
        translatorUnlocked: false,
        translatorEnabled: false,
        newsReadToday: false,
        dayDonateEarned: 0,
        dayDonateCount: 0,
        currentEvent: null,
        currentActivity: null,
        phase: "briefing", // briefing | news | shop | action | live | baby_event | round_end | summary
        timeLeft: ROUND_DURATION_SEC,
        combo: 0,
        maxCombo: 0,
        totalHits: 0,
        totalMisses: 0,
        // Stale game tracking (เล่นเกมเดิมติดกันนานๆ คนดูเบื่อ — ยกเว้นเกมที่กระแสดี/คนดูติดใจ!)
        consecutiveGameId: null,
        consecutiveGameCount: 0,
        isBoredRound: false,
        fanFavoriteGameId: null,
        fanFavoriteDiscovered: false,
        // Baby event (โอกาส 1/8, สูงสุด 1 ครั้งต่อวัน)
        babyEventTriggeredToday: false,
        // Donation state per round
        activeDonation: null,
        donateSpawnTimeout: null,
        donateTickInterval: null,
        // Per-round stats
        roundStartViewers: 100,
        roundHits: 0,
        roundMisses: 0,
        roundTrollsSpawned: 0,
        activityStats: {},
        // ปฏิทินอีเวนต์ประจำเดือน (28 วัน / 4 สัปดาห์, สัปดาห์ละ 1 อีเวนต์พิเศษ)
        calendarMonth: 0,
        calendarEvents: {}, // { absoluteDay: { template, reqLevel } }
        selectedCalendarDay: null,
        calendarReturnPhase: null,
        // Tutorial mode (2 rounds before real game)
        inTutorial: false,
        tutorialRound: 0,
        tutorialDone: false,
        tutorialPausedFor: null, // null | "troll" | "donate"
        tutorialStepQueue: [],
        savedBudgetBeforeTutorial: 0,
        savedEventBeforeTutorial: null,
        tutorialTimeouts: [],
        // Chat scroll & hover-freeze state
        chatPinnedToBottom: true,
        isHoveringChat: false,
        // Timers
        liveInterval: null,
        chatTimeout: null,
        ambientChatTimeout: null,
        expressionTimeout: null,
        bubbleTimeout: null
    };

    const dom = {
        streamArea: document.getElementById("stream-area"),
        hudDay: document.getElementById("hud-day"),
        hudRound: document.getElementById("hud-round"),
        hudEventName: document.getElementById("hud-event-name"),
        budgetAmount: document.getElementById("budget-amount"),
        btnHudCalendar: document.getElementById("btn-hud-calendar"),
        viewerCounterWrap: document.querySelector(".viewer-counter"),
        viewerCount: document.getElementById("viewer-count"),
        timerContainer: document.getElementById("timer-container"),
        timerActivityLabel: document.getElementById("timer-activity-label"),
        timerSeconds: document.getElementById("timer-seconds"),
        timerFill: document.getElementById("timer-fill"),
        // Full-bleed pixel art background
        streamBgImg: document.getElementById("stream-bg-img"),
        streamBgVignette: document.getElementById("stream-bg-vignette"),
        activityNowPlaying: document.getElementById("activity-now-playing"),
        activityTitleBar: document.getElementById("activity-title-bar"),
        activityMatchTag: document.getElementById("activity-match-tag"),
        streamerSprite: document.getElementById("streamer-sprite"),
        speechBubble: document.getElementById("speech-bubble"),
        speechText: document.getElementById("speech-text"),
        floatingPopups: document.getElementById("floating-popups"),
        // Live Donation Alert
        donateAlert: document.getElementById("donate-alert"),
        donateSender: document.getElementById("donate-sender"),
        donateAmount: document.getElementById("donate-amount"),
        donateMsg: document.getElementById("donate-msg"),
        donateTimerFill: document.getElementById("donate-timer-fill"),
        btnThankDonate: document.getElementById("btn-thank-donate"),
        donateTutorialArrow: document.getElementById("donate-tutorial-arrow"),
        // Tutorial UI
        tutorialCoach: document.getElementById("tutorial-coach"),
        tutorialCoachBadge: document.getElementById("tutorial-coach-badge"),
        tutorialCoachText: document.getElementById("tutorial-coach-text"),
        overlayTutorial: document.getElementById("overlay-tutorial"),
        tutorialCardTag: document.getElementById("tutorial-card-tag"),
        tutorialCardTitle: document.getElementById("tutorial-card-title"),
        tutorialCardDesc: document.getElementById("tutorial-card-desc"),
        tutorialCardSteps: document.getElementById("tutorial-card-steps"),
        btnTutorialSkip: document.getElementById("btn-tutorial-skip"),
        btnTutorialStart: document.getElementById("btn-tutorial-start"),
        // Main Menu (Inside Stream Area)
        mainMenuScreen: document.getElementById("main-menu-screen"),
        menuNameplateDay: document.getElementById("menu-nameplate-day"),
        tabPlay: document.getElementById("tab-play"),
        tabNews: document.getElementById("tab-news"),
        tabCalendar: document.getElementById("tab-calendar"),
        tabShop: document.getElementById("tab-shop"),
        tabTutorial: document.getElementById("tab-tutorial"),
        btnMenuSound: document.getElementById("btn-menu-sound"),
        menuViewPlay: document.getElementById("menu-view-play"),
        menuViewNews: document.getElementById("menu-view-news"),
        menuViewShop: document.getElementById("menu-view-shop"),
        menuViewCalendar: document.getElementById("menu-view-calendar"),
        calendarMonthTag: document.getElementById("calendar-month-tag"),
        calendarGrid: document.getElementById("calendar-grid"),
        calendarDetailBox: document.getElementById("calendar-detail-box"),
        btnCalShop: document.getElementById("btn-cal-shop"),
        btnCalBack: document.getElementById("btn-cal-back"),

        homeBudgetVal: document.getElementById("home-budget-val"),
        chipPc: document.getElementById("chip-pc"),
        chipGame: document.getElementById("chip-game"),
        chipMod: document.getElementById("chip-mod"),
        newsStatusTag: document.getElementById("news-status-tag"),
        btnStartDay: document.getElementById("btn-start-day"),
        btnOpenNews: document.getElementById("btn-open-news"),
        btnOpenShop: document.getElementById("btn-open-shop"),

        newsHeadline: document.getElementById("news-headline"),
        briefingEventName: document.getElementById("briefing-event-name"),
        briefingEventDesc: document.getElementById("briefing-event-desc"),
        newsExtraBullets: document.getElementById("news-extra-bullets"),
        btnNewsBack: document.getElementById("btn-news-back"),
        btnNewsStart: document.getElementById("btn-news-start"),

        shopBudgetVal: document.getElementById("shop-budget-val"),
        shopTabGear: document.getElementById("shop-tab-gear"),
        shopTabSkills: document.getElementById("shop-tab-skills"),
        shopCareerBar: document.getElementById("shop-career-bar"),
        careerAvgViewers: document.getElementById("career-avg-viewers"),
        careerPeakViewers: document.getElementById("career-peak-viewers"),
        careerStartViewers: document.getElementById("career-start-viewers"),
        shopItemsList: document.getElementById("shop-items-list"),
        btnShopBack: document.getElementById("btn-shop-back"),

        overlayAction: document.getElementById("overlay-action"),
        actionRoundTag: document.getElementById("action-round-tag"),
        actionEventReminder: document.getElementById("action-event-reminder"),
        actionGrid: document.getElementById("action-grid"),

        overlayRoundEnd: document.getElementById("overlay-round-end"),
        roundEndTag: document.getElementById("round-end-tag"),
        roundEndTitle: document.getElementById("round-end-title"),
        roundEndDesc: document.getElementById("round-end-desc"),
        roundEndDelta: document.getElementById("round-end-delta"),
        roundEndHits: document.getElementById("round-end-hits"),
        roundEndMisses: document.getElementById("round-end-misses"),
        btnNextRound: document.getElementById("btn-next-round"),

        overlayBabyEvent: document.getElementById("overlay-baby-event"),
        babyEventDesc: document.getElementById("baby-event-desc"),
        btnBabyContinue: document.getElementById("btn-baby-continue"),

        overlaySummary: document.getElementById("overlay-summary"),
        summaryBadge: document.getElementById("summary-badge"),
        summaryTitle: document.getElementById("summary-title"),
        summarySubtitle: document.getElementById("summary-subtitle"),
        sumFinalViewers: document.getElementById("sum-final-viewers"),
        sumPeakViewers: document.getElementById("sum-peak-viewers"),
        sumCorrect: document.getElementById("sum-correct"),
        sumWrong: document.getElementById("sum-wrong"),
        sumBestActivity: document.getElementById("sum-best-activity"),
        sumBudgetEarned: document.getElementById("sum-budget-earned"),
        btnNextDay: document.getElementById("btn-next-day"),
        btnRetryDay: document.getElementById("btn-retry-day"),

        // Chat
        chatFeed: document.getElementById("chat-feed"),
        btnScrollBottom: document.getElementById("btn-scroll-bottom"),
        btnTranslate: document.getElementById("btn-translate"),
        chatModeHint: document.getElementById("chat-mode-hint"),
        comboBadge: document.getElementById("combo-badge"),
        btnSound: document.getElementById("btn-sound")
    };

    // =========================================
    // 5. HELPER FUNCTIONS
    // =========================================
    function pickRandom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function hideAllOverlays() {
        dom.overlayTutorial.classList.add("hidden");
        dom.overlayAction.classList.add("hidden");
        dom.overlayRoundEnd.classList.add("hidden");
        dom.overlayBabyEvent.classList.add("hidden");
        dom.overlaySummary.classList.add("hidden");
    }

    function setActiveMenuTab(tabName) {
        dom.tabPlay.classList.toggle("active", tabName === "play");
        dom.tabNews.classList.toggle("active", tabName === "news");
        dom.tabCalendar.classList.toggle("active", tabName === "calendar");
        dom.tabShop.classList.toggle("active", tabName === "shop");

        dom.menuViewPlay.classList.toggle("hidden", tabName !== "play");
        dom.menuViewNews.classList.toggle("hidden", tabName !== "news");
        dom.menuViewCalendar.classList.toggle("hidden", tabName !== "calendar");
        dom.menuViewShop.classList.toggle("hidden", tabName !== "shop");
    }

    function showStreamBackground(bgSrc) {
        dom.streamBgImg.src = bgSrc;
        dom.streamBgImg.classList.remove("hidden");
        dom.streamBgVignette.classList.remove("hidden");
        dom.activityNowPlaying.classList.remove("hidden");
    }

    function hideStreamBackground() {
        dom.streamBgImg.classList.add("hidden");
        dom.streamBgVignette.classList.add("hidden");
        dom.activityNowPlaying.classList.add("hidden");
    }

    function setExpression(mood, durationMs = 0) {
        clearTimeout(state.expressionTimeout);
        const targetSrc = SPRITES[mood] || SPRITES.normal;
        if (!dom.streamerSprite.src.endsWith(targetSrc)) {
            dom.streamerSprite.src = targetSrc;
        }
        dom.streamerSprite.classList.remove("pop");
        void dom.streamerSprite.offsetWidth;
        dom.streamerSprite.classList.add("pop");

        if (durationMs > 0) {
            state.expressionTimeout = setTimeout(() => {
                if (state.phase === "live") {
                    dom.streamerSprite.src = SPRITES.normal;
                }
            }, durationMs);
        }
    }

    function showSpeech(text, styleClass = "", durationMs = 1500) {
        clearTimeout(state.bubbleTimeout);
        dom.speechText.textContent = text;
        dom.speechBubble.className = "speech-bubble";
        if (styleClass) dom.speechBubble.classList.add(styleClass);
        dom.speechBubble.classList.remove("hidden");

        if (durationMs > 0) {
            state.bubbleTimeout = setTimeout(() => {
                dom.speechBubble.classList.add("hidden");
            }, durationMs);
        }
    }

    function hideSpeech() {
        clearTimeout(state.bubbleTimeout);
        dom.speechBubble.classList.add("hidden");
    }

    function triggerStreamEffect(effectClass) {
        dom.streamArea.classList.remove("shake", "flash-red", "flash-green");
        void dom.streamArea.offsetWidth;
        dom.streamArea.classList.add(effectClass);
    }

    function spawnFloatingDelta(delta, customLabel = "", extraClass = "") {
        if (delta === 0 && !customLabel) return;
        const el = document.createElement("div");
        el.className = `float-delta ${delta > 0 ? "plus" : "minus"} ${extraClass}`.trim();
        el.textContent = customLabel || (delta > 0 ? `+${delta}` : `${delta}`);
        el.style.right = `${26 + Math.random() * 48}px`;
        el.style.top = `${56 + Math.random() * 24}px`;
        dom.floatingPopups.appendChild(el);
        setTimeout(() => el.remove(), 1100);
    }

    function updateViewers(delta, showPopup = true, customLabel = "", extraClass = "") {
        const prev = state.viewers;
        state.viewers = Math.max(0, Math.round(state.viewers + delta));
        if (state.viewers > state.peakViewers) {
            state.peakViewers = state.viewers;
        }
        if (!state.inTutorial && state.viewers > state.allTimePeakViewers) {
            state.allTimePeakViewers = state.viewers;
        }
        dom.viewerCount.textContent = state.viewers.toLocaleString("en-US");

        const actualDelta = state.viewers - prev;
        if (showPopup && (actualDelta !== 0 || customLabel)) {
            spawnFloatingDelta(actualDelta, customLabel, extraClass);
            dom.viewerCounterWrap.classList.remove("bump-up", "bump-down");
            void dom.viewerCounterWrap.offsetWidth;
            dom.viewerCounterWrap.classList.add(actualDelta >= 0 ? "bump-up" : "bump-down");
            setTimeout(() => dom.viewerCounterWrap.classList.remove("bump-up", "bump-down"), 180);
        }
    }

    function updateComboUI() {
        if (state.combo >= 2) {
            dom.comboBadge.textContent = `COMBO x${state.combo}`;
            dom.comboBadge.classList.remove("hidden");
        } else {
            dom.comboBadge.classList.add("hidden");
        }
    }

    function updateHud() {
        if (state.inTutorial) {
            dom.hudDay.textContent = "TUTORIAL";
            dom.hudRound.textContent = `รอบฝึก ${state.tutorialRound} / 2`;
            dom.hudEventName.textContent = state.tutorialRound === 1
                ? "บทเรียนที่ 1: จับเกรียนในแชท"
                : "บทเรียนที่ 2: กระแส & โดเนท";
        } else {
            dom.hudDay.textContent = `DAY ${state.day}`;
            dom.hudRound.textContent = `ROUND ${state.round} / ${MAX_ROUNDS}`;
            dom.hudEventName.textContent = state.newsReadToday && state.currentEvent
                ? state.currentEvent.name
                : "ยังไม่ดูข่าววันนี้";
        }
        dom.viewerCount.textContent = state.viewers.toLocaleString("en-US");
        dom.budgetAmount.textContent = state.budget.toLocaleString("en-US");
    }

    function clearLiveTimers() {
        clearInterval(state.liveInterval);
        clearTimeout(state.chatTimeout);
        clearTimeout(state.donateSpawnTimeout);
        clearInterval(state.donateTickInterval);
        state.tutorialTimeouts.forEach((t) => clearTimeout(t));
        state.tutorialTimeouts = [];
        state.liveInterval = null;
        state.chatTimeout = null;
        state.donateSpawnTimeout = null;
        state.donateTickInterval = null;
        state.activeDonation = null;
        state.tutorialPausedFor = null;
        state.tutorialStepQueue = [];
        dom.donateAlert.classList.add("hidden");
        dom.donateAlert.classList.remove("tutorial-paused");
        dom.donateTutorialArrow.classList.add("hidden");
        dom.tutorialCoach.classList.add("hidden");
    }

    function stopAmbientChat() {
        clearTimeout(state.ambientChatTimeout);
        state.ambientChatTimeout = null;
    }

    function startAmbientChat() {
        stopAmbientChat();
        const scheduleNext = () => {
            if (state.phase === "live") return;
            const delay = 1400 + Math.random() * 1900;
            state.ambientChatTimeout = setTimeout(() => {
                if (state.phase === "live") return;
                const viewer = pickViewer(false);
                const text = pickRandom(SAFE_GENERAL);
                appendChatElement(viewer, text, { clickable: false, isToxic: false });
                scheduleNext();
            }, delay);
        };
        scheduleNext();
    }

    function buildBadgeSpan(badgeType) {
        const span = document.createElement("span");
        if (badgeType === "f") {
            span.className = "chat-badge badge-f";
            span.textContent = "F";
            span.title = "ผู้ติดตามประจำ";
        } else if (badgeType === "cup") {
            span.className = "chat-badge badge-cup";
            span.textContent = "☕";
            span.title = "สมาชิกช่องพี่ปุ๋ย";
        } else if (badgeType === "mod") {
            span.className = "chat-badge badge-mod";
            span.textContent = "MOD";
            span.title = "มอดดูแลแชท";
        }
        return span;
    }

    function isFeedNearBottom() {
        const gap = dom.chatFeed.scrollHeight - dom.chatFeed.scrollTop - dom.chatFeed.clientHeight;
        return gap <= 48;
    }

    function scrollChatToBottom() {
        dom.chatFeed.scrollTop = dom.chatFeed.scrollHeight;
        state.chatPinnedToBottom = true;
        dom.btnScrollBottom.classList.add("hidden");
    }

    function shouldAutoScrollChat() {
        // หยุดเลื่อนอัตโนมัติถ้าผู้เล่นเลื่อนแชทขึ้น หรือกำลังชี้เมาส์อยู่ในแชทช่วง 15 วิ (จะได้กดง่ายไม่หนีมือ!)
        if (!state.chatPinnedToBottom) return false;
        if (state.phase === "live" && state.isHoveringChat) return false;
        return true;
    }

    function appendChatElement(viewer, text, { clickable = false, isToxic = false, replyType = "", translation = "", extraClass = "" } = {}) {
        const autoScroll = shouldAutoScrollChat();

        const msgEl = document.createElement("div");
        msgEl.className = "chat-msg";
        if (clickable) msgEl.classList.add("clickable");
        if (extraClass) msgEl.classList.add(extraClass);
        msgEl.dataset.toxic = isToxic ? "1" : "0";
        msgEl.dataset.replyType = replyType || "";
        msgEl.dataset.handled = clickable ? "0" : "1";

        if (viewer.badges && viewer.badges.length > 0) {
            viewer.badges.forEach((b) => msgEl.appendChild(buildBadgeSpan(b)));
        }

        const userSpan = document.createElement("span");
        userSpan.className = "chat-user";
        userSpan.style.color = viewer.color;
        userSpan.textContent = `${viewer.name}:`;

        const textSpan = document.createElement("span");
        textSpan.className = "chat-text";
        textSpan.textContent = text;

        msgEl.appendChild(userSpan);
        msgEl.appendChild(textSpan);

        if (translation) {
            const trSpan = document.createElement("span");
            trSpan.className = `chat-translation${state.translatorEnabled ? "" : " hidden"}`;
            trSpan.textContent = `🌐 แปล: ${translation}`;
            msgEl.appendChild(trSpan);
        }

        if (clickable) {
            // ใช้ pointerdown แทน click เพื่อตอบสนองทันทีที่กด ไม่พลาดแม้แชทกำลังขยับ
            msgEl.addEventListener("pointerdown", (e) => {
                if (e.button !== 0 && e.pointerType === "mouse") return;
                e.preventDefault();
                handleChatClick(msgEl);
            });
        }

        dom.chatFeed.appendChild(msgEl);

        if (autoScroll) {
            trimChatFeed();
            dom.chatFeed.scrollTop = dom.chatFeed.scrollHeight;
            dom.btnScrollBottom.classList.add("hidden");
        } else {
            // แสดงปุ่มเลื่อนลงล่างสุดแทนที่จะกระชากหน้าจอลง
            if (!isFeedNearBottom()) {
                dom.btnScrollBottom.classList.remove("hidden");
            }
        }
        return msgEl;
    }

    function triggerChatLaughBurst(type) {
        let pool = LAUGH_ON_ROUND_END;
        let count = 4;
        if (type === "roast") {
            pool = LAUGH_ON_ROAST;
            count = 3;
        } else if (type === "wrong") {
            pool = LAUGH_ON_WRONG;
            count = 3;
        } else if (type === "baby") {
            pool = CHAT_ON_BABY_WAKE;
            count = 4;
        } else if (type === "donate") {
            pool = CHAT_ON_DONATE_THANK;
            count = 3;
        }

        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const viewer = pickViewer(false);
                const text = pickRandom(pool);
                appendChatElement(viewer, text, {
                    clickable: false,
                    isToxic: false,
                    extraClass: "laugh-msg"
                });
            }, 160 + i * 260);
        }
    }

    function trimChatFeed() {
        while (dom.chatFeed.children.length > 120) {
            dom.chatFeed.removeChild(dom.chatFeed.firstChild);
        }
    }

    // =========================================
    // 6. STEP 1: HOME HUB, DAILY NEWS, CALENDAR & SHOP
    // =========================================
    function ensureMonthCalendar(day) {
        const monthIndex = Math.floor((day - 1) / 28) + 1;
        if (state.calendarMonth === monthIndex && Object.keys(state.calendarEvents).length > 0) {
            return;
        }
        state.calendarMonth = monthIndex;
        state.calendarEvents = {};
        const monthStartDay = (monthIndex - 1) * 28 + 1;

        // สัปดาห์ละ 1 อีเวนต์พิเศษ (4 สัปดาห์: วันที่ 4-6, 11-13, 18-20, 25-27 ของเดือน)
        const shuffled = [...CALENDAR_EVENT_TEMPLATES].sort(() => Math.random() - 0.5);
        const weekOffsets = [
            3 + Math.floor(Math.random() * 3),  // สัปดาห์ 1 (วันที่ 4-6)
            10 + Math.floor(Math.random() * 3), // สัปดาห์ 2 (วันที่ 11-13)
            17 + Math.floor(Math.random() * 3), // สัปดาห์ 3 (วันที่ 18-20)
            24 + Math.floor(Math.random() * 3)  // สัปดาห์ 4 (วันที่ 25-27)
        ];

        weekOffsets.forEach((offset, weekIdx) => {
            const tpl = shuffled[weekIdx % shuffled.length];
            const absDay = monthStartDay + offset;
            // สัปดาห์หลังๆ (สัปดาห์ 3-4 หรือเดือนถัดไป) อาจต้องการอัปเกรดสูงขึ้นเป็น Lv.2
            let reqLevel = tpl.reqBaseLevel;
            if (tpl.reqType !== "translator" && (weekIdx >= 2 || monthIndex > 1)) {
                reqLevel = Math.min(2, UPGRADE_TIERS[tpl.reqType].length);
            }
            state.calendarEvents[absDay] = { template: tpl, reqLevel };
        });
    }

    function getScheduledEventForDay(day) {
        ensureMonthCalendar(day);
        return state.calendarEvents[day] || null;
    }

    function isScheduledEventReady(calEntry) {
        if (!calEntry) return false;
        const { template, reqLevel } = calEntry;
        if (template.reqType === "translator") {
            return state.translatorUnlocked;
        }
        return (state.upgrades[template.reqType] || 0) >= reqLevel;
    }

    function getNextScheduledEventInfo() {
        ensureMonthCalendar(state.day);
        const upcomingDays = Object.keys(state.calendarEvents)
            .map(Number)
            .filter((d) => d >= state.day)
            .sort((a, b) => a - b);
        if (upcomingDays.length === 0) return null;
        const d = upcomingDays[0];
        return { day: d, entry: state.calendarEvents[d] };
    }

    function renderCalendarDetail(day) {
        const entry = state.calendarEvents[day];
        if (!entry) {
            dom.calendarDetailBox.innerHTML = `<strong>วันที่ ${day}</strong> — วันสตรีมปกติ (สุ่ม Daily Event รายวัน) • เตรียมเก็บงบสตรีมไว้อัปเกรดสำหรับวันอีเวนต์ใหญ่!`;
            return;
        }
        const { template, reqLevel } = entry;
        const ready = isScheduledEventReady(entry);
        const reqText = template.reqLabel(reqLevel);
        const statusHtml = ready
            ? `<span class="cal-req-ok">✅ พร้อมแล้ว! (${reqText})</span>`
            : `<span class="cal-req-miss">⚠️ ยังไม่พร้อม — ต้องการ ${reqText} (ถ้าไม่ถึงเกณฑ์ยังสตรีมอย่างอื่นได้ แต่ไม่ได้โบนัสอีเวนต์)</span>`;

        dom.calendarDetailBox.innerHTML = `
            <div><strong>วันที่ ${day}: ${template.name}</strong></div>
            <div>${template.desc}</div>
            <div>🎁 <strong>โบนัสเมื่อพร้อม:</strong> ${template.bonusSummary}</div>
            <div>📋 <strong>สถานะเตรียมตัว:</strong> ${statusHtml}</div>
        `;
    }

    function openCalendarModal(fromInGame = false) {
        if (fromInGame && state.phase !== "calendar") {
            state.calendarReturnPhase = state.phase;
        } else if (!fromInGame) {
            state.calendarReturnPhase = null;
        }
        state.phase = "calendar";
        ensureMonthCalendar(state.day);
        const monthStartDay = (state.calendarMonth - 1) * 28 + 1;
        dom.calendarMonthTag.textContent = `📅 ปฏิทินอีเวนต์ เดือนที่ ${state.calendarMonth} (วันที่ ${monthStartDay} - ${monthStartDay + 27})`;

        const nextInfo = getNextScheduledEventInfo();
        if (!state.selectedCalendarDay || state.selectedCalendarDay < monthStartDay || state.selectedCalendarDay > monthStartDay + 27) {
            state.selectedCalendarDay = nextInfo ? nextInfo.day : state.day;
        }

        dom.calendarGrid.innerHTML = "";
        for (let i = 0; i < 28; i++) {
            const absDay = monthStartDay + i;
            const entry = state.calendarEvents[absDay];
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "cal-cell";

            if (absDay < state.day) cell.classList.add("past");
            if (absDay === state.day) cell.classList.add("today");
            if (absDay === state.selectedCalendarDay) cell.classList.add("selected");

            let eventHtml = "";
            if (entry) {
                const ready = isScheduledEventReady(entry);
                cell.classList.add("has-event");
                if (ready) cell.classList.add("ready");
                eventHtml = `<div class="cal-event-mini">${entry.template.icon} ${entry.template.shortName}</div>`;
            }

            const dayBadge = absDay === state.day ? "วันนี้" : (entry ? "⭐" : "");
            cell.innerHTML = `
                <div class="cal-day-num"><span>D${absDay}</span><span>${dayBadge}</span></div>
                ${eventHtml}
            `;

            cell.addEventListener("click", () => {
                state.selectedCalendarDay = absDay;
                openCalendarModal(Boolean(state.calendarReturnPhase));
            });
            dom.calendarGrid.appendChild(cell);
        }

        renderCalendarDetail(state.selectedCalendarDay);
        const inGameMode = Boolean(state.calendarReturnPhase);
        dom.btnCalBack.textContent = inGameMode ? "← กลับไปสตรีมต่อ" : "← กลับหน้า PLAY";
        dom.btnCalShop.classList.toggle("hidden", inGameMode);
        document.querySelector(".menu-tabs").classList.toggle("hidden", inGameMode);
        dom.mainMenuScreen.classList.remove("hidden");
        setActiveMenuTab("calendar");
    }

    function closeCalendarModal() {
        document.querySelector(".menu-tabs").classList.remove("hidden");
        if (state.calendarReturnPhase) {
            const prevPhase = state.calendarReturnPhase;
            state.calendarReturnPhase = null;
            state.phase = prevPhase;
            dom.mainMenuScreen.classList.add("hidden");
            return;
        }
        openHomeHub();
    }

    function getPcViewerMult() {
        if (state.upgrades.pc <= 0) return 1.0;
        return 1.0 + UPGRADE_TIERS.pc[state.upgrades.pc - 1].bonusMult;
    }

    function getGamesBonus() {
        if (state.upgrades.games <= 0) return { mult: 1.0, extraStreak: 0 };
        const tier = UPGRADE_TIERS.games[state.upgrades.games - 1];
        return { mult: 1.0 + tier.gameBonus, extraStreak: tier.extraStreak };
    }

    function getModConfig() {
        if (state.upgrades.mod <= 0) return null;
        return UPGRADE_TIERS.mod[state.upgrades.mod - 1];
    }

    function addBudget(amount) {
        state.budget = Math.max(0, Math.round(state.budget + amount));
        updateHud();
        dom.homeBudgetVal.textContent = state.budget.toLocaleString("en-US");
        dom.shopBudgetVal.textContent = state.budget.toLocaleString("en-US");
    }

    function refreshHomeHubUI() {
        dom.menuNameplateDay.textContent = `DAY ${state.day}`;
        dom.homeBudgetVal.textContent = state.budget.toLocaleString("en-US");

        const pcLv = state.upgrades.pc;
        const gameLv = state.upgrades.games;
        const modLv = state.upgrades.mod;

        dom.chipPc.textContent = pcLv > 0
            ? `Lv.${pcLv} (+${Math.round(UPGRADE_TIERS.pc[pcLv - 1].bonusMult * 100)}%)`
            : "พื้นฐาน";
        dom.chipPc.classList.toggle("active", pcLv > 0);

        dom.chipGame.textContent = gameLv > 0
            ? `Lv.${gameLv} (+${Math.round(UPGRADE_TIERS.games[gameLv - 1].gameBonus * 100)}%)`
            : "Lv.0";
        dom.chipGame.classList.toggle("active", gameLv > 0);

        dom.chipMod.textContent = modLv > 0
            ? `Lv.${modLv} (แบนออโต้)`
            : "ยังไม่จ้าง";
        dom.chipMod.classList.toggle("active", modLv > 0);

        const todayCal = getScheduledEventForDay(state.day);
        const nextCal = getNextScheduledEventInfo();
        if (todayCal) {
            const ready = isScheduledEventReady(todayCal);
            dom.newsStatusTag.textContent = ready
                ? `⭐ วันนี้: ${todayCal.template.shortName} (พร้อม!)`
                : `⭐ วันนี้: ${todayCal.template.shortName} (ยังไม่ถึงเกณฑ์)`;
        } else if (state.newsReadToday) {
            dom.newsStatusTag.textContent = state.currentEvent.name;
        } else if (nextCal) {
            dom.newsStatusTag.textContent = `อีก ${nextCal.day - state.day} วัน: ${nextCal.entry.template.icon} ${nextCal.entry.template.shortName}`;
        } else {
            dom.newsStatusTag.textContent = "กดเพื่อเช็กกระแสก่อนเริ่มสตรีม";
        }
    }

    function openHomeHub() {
        state.phase = "briefing";
        refreshHomeHubUI();
        updateHud();
        hideAllOverlays();
        dom.mainMenuScreen.classList.remove("hidden");
        setActiveMenuTab("play");
    }

    function openNewsModal() {
        state.phase = "news";
        state.newsReadToday = true;
        updateHud();
        refreshHomeHubUI();

        const ev = state.currentEvent;
        dom.newsHeadline.textContent = `สรุปกระแสโซเชียล ประจำวันที่ ${state.day}`;
        dom.briefingEventName.textContent = ev.name;
        dom.briefingEventDesc.textContent = ev.desc;

        const hintActivity = ev.boostActivity
            ? ACTIVITIES.find((a) => a.id === ev.boostActivity)
            : null;

        const todayCal = getScheduledEventForDay(state.day);
        const calBannerHtml = todayCal
            ? `<div>⭐ <strong>อีเวนต์พิเศษวันนี้ (${todayCal.template.name}):</strong> ${
                isScheduledEventReady(todayCal)
                    ? `<span class="cal-req-ok">พร้อมรับโบนัสแล้ว! (${todayCal.template.bonusSummary})</span>`
                    : `<span class="cal-req-miss">ต้องการ ${todayCal.template.reqLabel(todayCal.reqLevel)} — ไปอัปเกรดที่ร้านค้าก่อน หรือสตรีมปกติแบบไม่รับโบนัสอีเวนต์ได้</span>`
            }</div>`
            : "";

        dom.newsExtraBullets.innerHTML = `
            ${calBannerHtml}
            <div>🔥 <strong>คอนเทนต์มาแรงวันนี้:</strong> ${hintActivity ? `${hintActivity.emoji} ${hintActivity.name}` : "ทุกคอนเทนต์ขึ้นดีหมด (เน้นคอมโบด่าเกรียน!)"}</div>
            <div>💬 <strong>สไตล์พี่ปุ๋ย:</strong> นั่งคุย/มาสค์ไรเดอร์ และเกมตามใจฉันยังมีฐานคนดูประจำเหนียวแน่น แต่อย่าเล่นเกมเดิมติดกันนานเกินไป</div>
            <div>📅 <strong>วางแผนล่วงหน้า:</strong> กดแท็บ <strong>ปฏิทิน</strong> เพื่อดูวันอีเวนต์พิเศษประจำสัปดาห์และเตรียมอัปเกรดอุปกรณ์ให้ทัน!</div>
        `;

        dom.mainMenuScreen.classList.remove("hidden");
        setActiveMenuTab("news");
    }

    function getAverageViewers() {
        if (state.completedDaysViewers.length === 0) return 0;
        const sum = state.completedDaysViewers.reduce((acc, v) => acc + v, 0);
        return Math.round(sum / state.completedDaysViewers.length);
    }

    // คนดูเริ่มต้นวัน = อย่างน้อย 100 หรือ 20% ของยอดสูงสุดที่เคยทำได้!
    function getStartingViewers() {
        return Math.max(100, Math.round(state.allTimePeakViewers * 0.2));
    }

    function getSkillConfig(skillKey) {
        const lv = state.skills[skillKey] || 0;
        if (lv <= 0) return null;
        return SKILL_TIERS[skillKey][lv - 1];
    }

    function openShopModal(subTab = null) {
        if (subTab) state.shopSubTab = subTab;
        state.phase = "shop";
        dom.shopBudgetVal.textContent = state.budget.toLocaleString("en-US");
        dom.shopTabGear.classList.toggle("active", state.shopSubTab === "gear");
        dom.shopTabSkills.classList.toggle("active", state.shopSubTab === "skills");

        const avgV = getAverageViewers();
        dom.careerAvgViewers.textContent = avgV.toLocaleString("en-US");
        dom.careerPeakViewers.textContent = state.allTimePeakViewers.toLocaleString("en-US");
        dom.careerStartViewers.textContent = getStartingViewers().toLocaleString("en-US");
        dom.shopCareerBar.classList.toggle("hidden", state.shopSubTab !== "skills");

        dom.shopItemsList.innerHTML = "";

        if (state.shopSubTab === "gear") {
            const categories = [
                { key: "pc", icon: "🖥️", label: "อัปเกรดคอม & อุปกรณ์สตรีม" },
                { key: "games", icon: "🎮", label: "ซื้อเกมใหม่เข้าคลัง" },
                { key: "mod", icon: "🛡️", label: "จ้างมอดดูแลแชท (แบนออโต้)" }
            ];

            categories.forEach((cat) => {
                const tiers = UPGRADE_TIERS[cat.key];
                const currentLv = state.upgrades[cat.key];
                const isMax = currentLv >= tiers.length;
                const nextTier = isMax ? null : tiers[currentLv];

                const row = document.createElement("div");
                row.className = "shop-item";

                const titleText = isMax
                    ? `${cat.icon} ${cat.label} <span class="shop-item-lv">MAX (Lv.${currentLv})</span>`
                    : `${cat.icon} ${nextTier.name} <span class="shop-item-lv">Lv.${currentLv} → Lv.${currentLv + 1}</span>`;

                const descText = isMax
                    ? `อัปเกรดเต็มขั้นแล้ว! (${tiers[tiers.length - 1].desc})`
                    : nextTier.desc;

                row.innerHTML = `
                    <div class="shop-item-info">
                        <div class="shop-item-title">${titleText}</div>
                        <div class="shop-item-desc">${descText}</div>
                    </div>
                `;

                const btn = document.createElement("button");
                btn.className = "btn-buy";
                btn.type = "button";
                if (isMax) {
                    btn.textContent = "เต็มขั้นแล้ว ✓";
                    btn.disabled = true;
                } else {
                    btn.textContent = `ซื้อ ${nextTier.cost.toLocaleString()}฿`;
                    btn.disabled = state.budget < nextTier.cost;
                    btn.addEventListener("click", () => {
                        if (state.budget < nextTier.cost) return;
                        addBudget(-nextTier.cost);
                        state.upgrades[cat.key]++;
                        sfx.playCash();
                        openShopModal("gear");
                        refreshHomeHubUI();
                    });
                }

                row.appendChild(btn);
                dom.shopItemsList.appendChild(row);
            });
        } else {
            // ทักษะสตรีมเมอร์ (ปลดล็อกตามค่าคนดูเฉลี่ย!)
            const skillCats = [
                { key: "comedy", icon: "😂", label: "ตลกธรรมชาติ" },
                { key: "veteran", icon: "😎", label: "รุ่นใหญ่" },
                { key: "entertainer", icon: "🎭", label: "เอนเตอร์เทรนเนอร์" }
            ];

            skillCats.forEach((cat) => {
                const tiers = SKILL_TIERS[cat.key];
                const currentLv = state.skills[cat.key];
                const isMax = currentLv >= tiers.length;
                const nextTier = isMax ? null : tiers[currentLv];

                const row = document.createElement("div");
                row.className = "shop-item";

                const titleText = isMax
                    ? `${cat.icon} ${cat.label} <span class="shop-item-lv">MAX (Lv.${currentLv})</span>`
                    : `${cat.icon} ${nextTier.name} <span class="shop-item-lv">Lv.${currentLv} → Lv.${currentLv + 1}</span>`;

                const descText = isMax
                    ? `อัปเกรดเต็มขั้นแล้ว! (${tiers[tiers.length - 1].desc})`
                    : nextTier.desc;

                const avgMet = !isMax && avgV >= nextTier.reqAvg;
                const reqHtml = isMax
                    ? ""
                    : `<div class="skill-req-tag ${avgMet ? "ok" : "locked"}">${
                        avgMet
                            ? `🔓 ปลดล็อกแล้ว! (คนดูเฉลี่ย ${avgV} / ${nextTier.reqAvg})`
                            : `🔒 ต้องทำคนดูเฉลี่ย ${nextTier.reqAvg}+ (ตอนนี้ ${avgV})`
                    }</div>`;

                row.innerHTML = `
                    <div class="shop-item-info">
                        <div class="shop-item-title">${titleText}</div>
                        <div class="shop-item-desc">${descText}</div>
                        ${reqHtml}
                    </div>
                `;

                const btn = document.createElement("button");
                btn.className = "btn-buy";
                btn.type = "button";
                if (isMax) {
                    btn.textContent = "เต็มขั้นแล้ว ✓";
                    btn.disabled = true;
                } else if (!avgMet) {
                    btn.textContent = `🔒 เฉลี่ย ${nextTier.reqAvg}+`;
                    btn.disabled = true;
                } else {
                    btn.textContent = `อัป ${nextTier.cost.toLocaleString()}฿`;
                    btn.disabled = state.budget < nextTier.cost;
                    btn.addEventListener("click", () => {
                        if (state.budget < nextTier.cost || getAverageViewers() < nextTier.reqAvg) return;
                        addBudget(-nextTier.cost);
                        state.skills[cat.key]++;
                        sfx.playCash();
                        openShopModal("skills");
                        refreshHomeHubUI();
                    });
                }

                row.appendChild(btn);
                dom.shopItemsList.appendChild(row);
            });
        }

        dom.mainMenuScreen.classList.remove("hidden");
        setActiveMenuTab("shop");
    }

    function syncTranslatorUI() {
        if (!state.translatorUnlocked) {
            dom.btnTranslate.className = "btn-translate locked";
            dom.btnTranslate.textContent = "🔒 แปลแชท (Day 3+)";
            dom.btnTranslate.title = "ปลดล็อกหลังจบ Day 2";
        } else {
            dom.btnTranslate.className = `btn-translate${state.translatorEnabled ? " active" : ""}`;
            dom.btnTranslate.textContent = state.translatorEnabled ? "🌐 แปลแชท: เปิด" : "🌐 แปลแชท: ปิด";
            dom.btnTranslate.title = "เปิด/ปิดการแปลแชทภาษาเกาหลีเป็นภาษาไทย";
        }
        dom.chatFeed.querySelectorAll(".chat-translation").forEach((el) => {
            el.classList.toggle("hidden", !state.translatorEnabled);
        });
    }

    function startDay(sameEvent = false) {
        clearLiveTimers();
        hideSpeech();

        if (state.day >= 3) {
            state.translatorUnlocked = true;
        }
        ensureMonthCalendar(state.day);
        syncTranslatorUI();

        state.round = 1;
        const startV = getStartingViewers();
        state.viewers = startV;
        state.peakViewers = startV;
        state.combo = 0;
        state.maxCombo = 0;
        state.totalHits = 0;
        state.totalMisses = 0;
        state.consecutiveGameId = null;
        state.consecutiveGameCount = 0;
        state.isBoredRound = false;
        // สุ่มโอกาส 40% ต่อวันที่จะมี 1 เกมที่คนดูติดใจเป็นพิเศษ เล่นต่อเนื่องได้โดยไม่เบื่อ
        state.fanFavoriteGameId = Math.random() < 0.4 ? pickRandom(["aaa", "indie"]) : null;
        state.fanFavoriteDiscovered = false;
        state.babyEventTriggeredToday = false;
        state.newsReadToday = sameEvent ? state.newsReadToday : false;
        state.dayDonateEarned = 0;
        state.dayDonateCount = 0;
        state.activityStats = {};
        state.phase = "briefing";

        if (!sameEvent || !state.currentEvent) {
            const pool = DAILY_EVENTS.filter((e) => !state.currentEvent || e.id !== state.currentEvent.id);
            state.currentEvent = pickRandom(pool);
        }

        hideStreamBackground();
        dom.timerContainer.classList.add("hidden");
        setExpression("normal");
        updateComboUI();
        updateHud();

        dom.chatFeed.innerHTML = "";
        appendChatElement({ name: "chat001", color: "#f1c40f", badges: [] }, "พี่ปุ๋ยฮะๆ");
        dom.chatModeHint.textContent = "เช็กข่าว อัปเกรด หรือกดเริ่มสตรีมได้เลย";
        startAmbientChat();

        openHomeHub();
    }

    // =========================================
    // 7. STEP 2: ACTION SELECTION
    // =========================================
    function isGameImmuneToBoredom(actId) {
        const todayCal = !state.inTutorial ? getScheduledEventForDay(state.day) : null;
        if (todayCal && isScheduledEventReady(todayCal) && (todayCal.template.boostActivity === actId || todayCal.template.boostActivity === null)) {
            return true;
        }
        if (state.currentEvent && state.currentEvent.boostActivity === actId) return true;
        if (state.fanFavoriteGameId === actId) return true;
        return false;
    }

    function openActionSelection() {
        dom.mainMenuScreen.classList.add("hidden");
        clearLiveTimers();
        hideSpeech();
        state.phase = "action";
        setExpression("normal");
        dom.timerContainer.classList.add("hidden");
        hideStreamBackground();
        updateHud();

        const todayCal = !state.inTutorial ? getScheduledEventForDay(state.day) : null;
        const todayCalReady = todayCal && isScheduledEventReady(todayCal);
        const calBoostAct = todayCalReady ? todayCal.template.boostActivity : null;

        dom.actionRoundTag.textContent = `ROUND ${state.round} / ${MAX_ROUNDS} — เลือกคอนเทนต์`;
        if (todayCal) {
            dom.actionEventReminder.textContent = todayCalReady
                ? `⭐ ${todayCal.template.name} (พร้อมรับโบนัส!)`
                : `⭐ ${todayCal.template.name} (อุปกรณ์ไม่ถึงเกณฑ์ — สตรีมปกติได้แต่ไม่ได้โบนัสอีเวนต์)`;
        } else {
            dom.actionEventReminder.textContent = state.newsReadToday
                ? state.currentEvent.name
                : "ไม่ได้ดูข่าววันนี้ (เดาเทรนด์เอาเอง!)";
        }
        dom.chatModeHint.textContent = "เลือกกิจกรรมเพื่อเริ่มสตรีมรอบนี้";

        const gameBonusInfo = getGamesBonus();
        const boredThreshold = 3 + gameBonusInfo.extraStreak;

        dom.actionGrid.innerHTML = "";
        ACTIVITIES.forEach((act) => {
            const btn = document.createElement("button");
            btn.className = "action-btn";

            const isCalBoosted = todayCalReady && (calBoostAct === null || calBoostAct === act.id);
            const isBoosted = isCalBoosted || (state.newsReadToday && state.currentEvent.boostActivity === act.id);
            const isWeekend = state.newsReadToday && state.currentEvent.boostActivity === null;
            const isFanFavKnown = state.fanFavoriteDiscovered && state.fanFavoriteGameId === act.id;
            const immuneToBoredom = act.type === "game" && (
                isCalBoosted || (state.currentEvent.boostActivity === act.id) || isFanFavKnown
            );
            const nextStreak = (act.type === "game" && state.consecutiveGameId === act.id)
                ? state.consecutiveGameCount + 1
                : (act.type === "game" ? 1 : 0);

            let tagHtml = `<span class="act-tag">กระแสปกติ</span>`;
            if (isCalBoosted) {
                tagHtml = `<span class="act-tag hot">⭐ โบนัสอีเวนต์พิเศษวันนี้!</span>`;
            } else if (act.type === "game" && immuneToBoredom && nextStreak >= 2) {
                tagHtml = `<span class="act-tag hot">💖 เกมนี้คนดูชอบมาก! เล่นต่อได้ไม่เบื่อ</span>`;
            } else if (act.type === "game" && !immuneToBoredom && nextStreak >= boredThreshold) {
                tagHtml = `<span class="act-tag bored">😴 เล่นเกมเดิมติดกัน ${nextStreak} รอบ — คนดูเบื่อ! ยอดจะลด</span>`;
            } else if (act.type === "game" && !immuneToBoredom && nextStreak === boredThreshold - 1) {
                tagHtml = `<span class="act-tag warn">⚠️ เล่นเกมเดิมติดกัน ${nextStreak} รอบ (คนดูเริ่มนิ่ง)</span>`;
            } else if (isBoosted) {
                tagHtml = `<span class="act-tag hot">🔥 ตรงกระแสวันนี้! (เล่นต่อได้ไม่เบื่อ)</span>`;
            } else if (isFanFavKnown) {
                tagHtml = `<span class="act-tag hot">💖 คนดูติดใจเกมนี้! เล่นต่อได้ไม่เบื่อ</span>`;
            } else if (act.type === "talk") {
                tagHtml = `<span class="act-tag hot">💬 คนดูชอบฟังพี่ปุ๋ยคุย!</span>`;
            } else if (act.ignoreTrendPenalty) {
                tagHtml = `<span class="act-tag">😎 สไตล์พี่ปุ๋ย คนดูยังชอบ</span>`;
            } else if (isWeekend) {
                tagHtml = `<span class="act-tag hot">⚡ แชทไว คอมโบแรง</span>`;
            }

            btn.innerHTML = `
                <div class="act-head">
                    <span>${act.emoji} ${act.name}</span>
                </div>
                <div class="act-desc">${act.desc}</div>
                ${tagHtml}
            `;

            btn.addEventListener("click", () => handleActivityChosen(act));
            dom.actionGrid.appendChild(btn);
        });

        hideAllOverlays();
        dom.overlayAction.classList.remove("hidden");
    }

    // ตรวจสอบอีเวนต์ลูกสาวตื่น (โอกาส 1 ใน 8, เกิดได้ 1 ครั้งต่อวันเท่านั้น — ไม่เกิดในโหมด Tutorial)
    function handleActivityChosen(activity) {
        if (!state.inTutorial && !state.babyEventTriggeredToday && Math.random() < 1 / 8) {
            triggerBabyWakeEvent();
            return;
        }
        startLiveRound(activity);
    }

    // =========================================
    // 7.5 INTERACTIVE 2-ROUND TUTORIAL
    // =========================================
    function openTutorialIntro() {
        clearLiveTimers();
        hideSpeech();
        dom.mainMenuScreen.classList.add("hidden");
        state.phase = "tutorial_intro";

        dom.tutorialCardTag.textContent = "📖 โหมดฝึกซ้อม (2 รอบ)";
        dom.tutorialCardTitle.textContent = "ซ้อมมือก่อนเปิดไลฟ์จริง!";
        dom.tutorialCardDesc.textContent = "ลองสตรีมสั้นๆ 2 รอบเพื่อเรียนรู้ระบบหลัก: การจับเกรียน, การเลือกคอนเทนต์ตามกระแส และการกดขอบคุณโดเนท";
        dom.tutorialCardSteps.innerHTML = `
            <div class="rule-item">1️⃣ <strong>รอบฝึกที่ 1:</strong> เอาเมาส์ชี้ในแชท (แชทจะหยุดเลื่อน) แล้วคลิก <strong>ข้อความเกรียน</strong> เพื่อด่ากลับ — ห้ามคลิกคนดูประจำ (ป้าย F / ☕) หรือแชทปกติ!</div>
            <div class="rule-item">2️⃣ <strong>รอบฝึกที่ 2:</strong> เลือกคอนเทนต์ให้ตรงกระแส และรีบกด <strong>🙏 ขอบคุณโดเนท</strong> ให้ทันเพื่อรับโบนัส +20%</div>
        `;
        dom.btnTutorialSkip.classList.remove("hidden");
        dom.btnTutorialSkip.textContent = "ข้ามไปเล่นจริงเลย";
        dom.btnTutorialStart.textContent = "เริ่มฝึกซ้อม (รอบ 1/2) →";
        dom.btnTutorialStart.dataset.action = "start_t1";

        hideAllOverlays();
        dom.overlayTutorial.classList.remove("hidden");
    }

    function beginTutorialMode() {
        state.inTutorial = true;
        state.tutorialRound = 1;
        state.savedBudgetBeforeTutorial = state.budget;
        state.savedEventBeforeTutorial = state.currentEvent;
        state.viewers = 100;
        state.combo = 0;
        updateComboUI();
        updateHud();

        // รอบฝึกที่ 1: เข้าสู่ "นั่งคุยสัพเพเหระ" ทันทีเพื่อฝึกคลิกจับเกรียน
        const talkAct = ACTIVITIES.find((a) => a.id === "talk");
        startLiveRound(talkAct);
    }

    function startTutorialRound2Select() {
        state.tutorialRound = 2;
        // ใช้ Event มาสค์ไรเดอร์เป็นโจทย์ฝึกซ้อมรอบ 2
        const riderEvent = DAILY_EVENTS.find((e) => e.id === "event_rider") || DAILY_EVENTS[0];
        state.currentEvent = riderEvent;
        state.newsReadToday = true;
        openActionSelection();
        dom.actionRoundTag.textContent = "📖 TUTORIAL รอบ 2 / 2 — ลองเลือกคอนเทนต์ให้ตรงกระแส!";
        dom.actionEventReminder.textContent = `${riderEvent.name} (แนะนำ: 🦗 คุยมาสค์ไรเดอร์)`;
    }

    function showTutorialComplete() {
        clearLiveTimers();
        hideSpeech();
        hideStreamBackground();
        dom.timerContainer.classList.add("hidden");
        setExpression("happy");
        sfx.playVictory();

        dom.tutorialCardTag.textContent = "🎓 ผ่านการฝึกซ้อมแล้ว!";
        dom.tutorialCardTitle.textContent = "พร้อมเปิดไลฟ์จริงแล้วครับพี่ปุ๋ย!";
        dom.tutorialCardDesc.textContent = "คุณรู้พื้นฐานครบแล้ว! ต่อไปคือของจริง 7 รอบ/วัน ปั้นยอดคนดูจาก 100 → 900+ ให้ได้!";
        dom.tutorialCardSteps.innerHTML = `
            <div class="rule-item">📰 <strong>เช็กข่าวกระแส:</strong> อ่านข่าวก่อนเริ่มวันเพื่อเลือกคอนเทนต์ให้ปัง และอย่าแช่เกมเดิมนาน (ยกเว้นเกมกระแสดี/คนดูติดใจ)</div>
            <div class="rule-item">💰 <strong>งบสตรีม & ร้านค้า:</strong> จบวันได้เงินไปอัปคอม ซื้อเกมใหม่ หรือจ้างมอดแบนเกรียนออโต้</div>
            <div class="rule-item">👶 <strong>ระวังอีเวนต์พิเศษ:</strong> โอกาส 1 ใน 8 ที่ลูกสาวพี่ปุ๋ยจะตื่นกลางไลฟ์ (เสียรอบฟรี 1 รอบ)</div>
        `;
        dom.btnTutorialSkip.classList.add("hidden");
        dom.btnTutorialStart.textContent = "เข้าสู่สตรีมจริง (Day 1) 🔴";
        dom.btnTutorialStart.dataset.action = "finish_tutorial";

        hideAllOverlays();
        dom.overlayTutorial.classList.remove("hidden");
    }

    function exitTutorialToRealGame() {
        clearLiveTimers();
        state.inTutorial = false;
        state.tutorialRound = 0;
        state.tutorialDone = true;
        // คืนค่างบสตรีม + อีเวนต์จริง และรีเซ็ตคนดูเป็น 100 สำหรับเริ่มเล่นจริง
        state.budget = state.savedBudgetBeforeTutorial;
        if (state.savedEventBeforeTutorial) {
            state.currentEvent = state.savedEventBeforeTutorial;
        }
        const startV = getStartingViewers();
        state.viewers = startV;
        state.peakViewers = startV;
        state.combo = 0;
        state.maxCombo = 0;
        state.totalHits = 0;
        state.totalMisses = 0;
        state.round = 1;
        state.consecutiveGameId = null;
        state.consecutiveGameCount = 0;
        state.dayDonateEarned = 0;
        state.dayDonateCount = 0;
        state.activityStats = {};
        updateComboUI();
        updateHud();

        dom.chatFeed.innerHTML = "";
        appendChatElement({ name: "chat001", color: "#f1c40f", badges: [] }, "พี่ปุ๋ยฮะๆ");
        openActionSelection();
    }

    function spawnTutorialTroll(viewer, text, replyType, coachHint) {
        state.roundTrollsSpawned++;
        const el = appendChatElement(viewer, text, {
            clickable: true,
            isToxic: true,
            replyType,
            extraClass: "tutorial-hint"
        });
        const hint = document.createElement("span");
        hint.className = "chat-hint-pill";
        hint.textContent = "⬅️ คลิกด่าเกรียนนี้!";
        el.appendChild(hint);
        // เลื่อนลงให้เห็นข้อความเกรียนที่ต้องกดทันที
        scrollChatToBottom();
        sfx.playChatPop();

        // หยุดเวลาชั่วคราวใน Tutorial จนกว่าผู้เล่นจะกดด่าเกรียน!
        state.tutorialPausedFor = "troll";
        dom.tutorialCoachBadge.textContent = `⏸️ หยุดเวลา (TUTORIAL ${state.tutorialRound}/2)`;
        dom.tutorialCoachText.innerHTML = coachHint;
    }

    function advanceTutorialQueue() {
        if (!state.inTutorial || state.phase !== "live") return;
        if (state.tutorialPausedFor) return;
        if (state.tutorialStepQueue.length === 0) return;

        const nextStep = state.tutorialStepQueue.shift();
        const id = setTimeout(() => {
            if (!state.inTutorial || state.phase !== "live" || state.tutorialPausedFor) return;
            nextStep.run();
            if (!state.tutorialPausedFor) {
                advanceTutorialQueue();
            }
        }, nextStep.delay);
        state.tutorialTimeouts.push(id);
    }

    function resumeTutorialAfterAction(actionType) {
        if (!state.inTutorial || state.tutorialPausedFor !== actionType) return;
        state.tutorialPausedFor = null;
        dom.tutorialCoachBadge.textContent = `TUTORIAL ${state.tutorialRound}/2`;
        dom.tutorialCoachText.innerHTML = state.tutorialRound === 1
            ? "เยี่ยมมาก! สังเกตแชทต่อไป — ห้ามคลิกคนดูประจำ (ป้าย F / ☕) หรือแชทปกติเด็ดขาด"
            : "สุดยอด! ดูแชทต่อไปแล้วเก็บเกรียนให้ครบนะ!";
        advanceTutorialQueue();
    }

    function runTutorialRoundScript() {
        state.tutorialPausedFor = null;
        state.tutorialStepQueue = [];

        if (state.tutorialRound === 1) {
            dom.tutorialCoachBadge.textContent = "TUTORIAL 1/2";
            dom.tutorialCoachText.innerHTML = "ดูแชทฝั่งขวา — <strong>คนดูประจำ (ป้าย F / ☕)</strong> และแชทปกติห้ามกดด่านะ รอเกรียนโผล่!";
            dom.tutorialCoach.classList.remove("hidden");

            state.tutorialStepQueue = [
                {
                    delay: 600,
                    run: () => {
                        appendChatElement(REGULAR_VIEWERS[0], "ดีครับพี่ปุ๋ย", { clickable: true, isToxic: false });
                        sfx.playChatPop();
                    }
                },
                {
                    delay: 1400,
                    run: () => {
                        spawnTutorialTroll(
                            { name: "toxic_boy", color: "#ff6b81", badges: [] },
                            "พูดมากฉิบหาย น่าเบื่อว่ะ",
                            "talk_boring",
                            "มีเกรียนโผล่แล้ว! <strong>คลิกข้อความที่มีลูกศร ⬅️</strong> เพื่อด่ากลับได้เลย (หยุดเวลาไว้ให้แล้ว)"
                        );
                    }
                },
                {
                    delay: 1300,
                    run: () => {
                        appendChatElement(REGULAR_VIEWERS[2], "เออจริงพี่ เห็นด้วยเลย", { clickable: true, isToxic: false });
                        sfx.playChatPop();
                    }
                },
                {
                    delay: 1500,
                    run: () => {
                        appendChatElement(
                            { name: "SweetEgg", color: "#70a1ff", badges: [] },
                            "พี่ปุ๋ยเริ่มออกทะเลแล้วนะ555",
                            { clickable: true, isToxic: false }
                        );
                        sfx.playChatPop();
                        dom.tutorialCoachText.innerHTML = "อันนี้เป็น <strong>แชทแซวขำๆ (ตัวหลอก)</strong> ห้ามกดด่านะครับ! รอเกรียนตัวจริงโผล่";
                    }
                },
                {
                    delay: 1800,
                    run: () => {
                        spawnTutorialTroll(
                            { name: "hater99", color: "#ffa502", badges: [] },
                            "คุยไรไร้สาระว่ะ ไปเล่นเกมได้ยัง",
                            "go_play_game",
                            "เกรียนมาอีกคนแล้ว! <strong>คลิกข้อความที่มีลูกศร ⬅️</strong> เพื่อทำ Combo x2!"
                        );
                    }
                },
                {
                    delay: 1400,
                    run: () => {
                        appendChatElement(REGULAR_VIEWERS[4], "555555555", { clickable: true, isToxic: false });
                        sfx.playChatPop();
                    }
                }
            ];
            advanceTutorialQueue();
        } else if (state.tutorialRound === 2) {
            dom.tutorialCoachBadge.textContent = "TUTORIAL 2/2";
            dom.tutorialCoachText.innerHTML = "รอบนี้มาฝึกจับเกรียน + <strong>รับโดเนท!</strong> ถ้ามีโดเนทเด้งขึ้นมาให้รีบกดขอบคุณทันที";
            dom.tutorialCoach.classList.remove("hidden");

            state.tutorialStepQueue = [
                {
                    delay: 700,
                    run: () => {
                        appendChatElement(REGULAR_VIEWERS[1], "ไรเดอร์ภาคนี้ดีจริงพี่", { clickable: true, isToxic: false });
                        sfx.playChatPop();
                    }
                },
                {
                    delay: 1400,
                    run: () => {
                        spawnTutorialTroll(
                            { name: "dark_knight", color: "#dfe4ea", badges: [] },
                            "โตจนป่านนี้ยังดูการ์ตูนเด็กอีกเหรอวะ",
                            "rider_kids",
                            "เกรียนแซะไรเดอร์มาแล้ว! <strong>คลิกข้อความที่มีลูกศร ⬅️</strong> เพื่อด่าสวนเลย!"
                        );
                    }
                },
                {
                    delay: 1300,
                    run: () => {
                        state.tutorialPausedFor = "donate";
                        triggerDonationAlert({
                            donorName: "Yalloyy",
                            amount: 100,
                            msg: "เอาไปซื้อเข็มขัดไรเดอร์ครับพี่ปุ๋ย",
                            durationSec: 5.5,
                            pauseInTutorial: true
                        });
                        dom.tutorialCoachBadge.textContent = "⏸️ หยุดเวลา (TUTORIAL 2/2)";
                        dom.tutorialCoachText.innerHTML = "มีโดเนทเด้งเข้ามาแล้ว! <strong>กดปุ่มสีเขียว 🙏 ขอบคุณโดเนท!</strong> ตามลูกศรชี้เพื่อรับโบนัส +20% และคนดูเพิ่ม!";
                    }
                },
                {
                    delay: 1600,
                    run: () => {
                        appendChatElement(REGULAR_VIEWERS[13], "ฉากแปลงร่างโคตรเท่พี่", { clickable: true, isToxic: false });
                        sfx.playChatPop();
                    }
                },
                {
                    delay: 1500,
                    run: () => {
                        spawnTutorialTroll(
                            { name: "xX_Sniper_Xx", color: "#ff9ff3", badges: [] },
                            "Kids show lol",
                            "rider_kids",
                            "เกรียนพิมพ์อังกฤษมาอีกคน! <strong>คลิกข้อความที่มีลูกศร ⬅️</strong> เพื่อเก็บให้เรียบ!"
                        );
                    }
                }
            ];
            advanceTutorialQueue();
        }
    }

    function triggerBabyWakeEvent() {
        state.babyEventTriggeredToday = true;
        state.phase = "baby_event";
        clearLiveTimers();
        hideAllOverlays();
        hideStreamBackground();
        dom.timerContainer.classList.add("hidden");

        setExpression("sorry");
        sfx.playBabyCry();
        showSpeech("เฮ้ย! แป๊บนะคนดู ลูกสาวตื่นแล้ว ขอไปกล่อมลูกก่อน!! 👶", "sorry", 4500);
        triggerChatLaughBurst("baby");

        const daughterText = Math.random() < 0.5 ? "ลูกสาวคนโต" : "ลูกสาวคนเล็ก";
        dom.babyEventDesc.textContent = `${daughterText}ของพี่ปุ๋ยเผลอตื่นขึ้นมาร้องไห้กลางสตรีม! พี่ปุ๋ยต้องรีบลุกไปดูแลลูก ทำให้เสียรอบที่ ${state.round} ไปฟรีๆ 1 รอบ`;
        dom.btnBabyContinue.textContent = state.round >= MAX_ROUNDS
            ? "กล่อมลูกเสร็จแล้ว ไปดูสรุปผลประจำวัน 📊"
            : `กล่อมลูกเสร็จแล้ว ไปรอบที่ ${state.round + 1} / ${MAX_ROUNDS} →`;

        dom.chatModeHint.textContent = "👶 พี่ปุ๋ยไปดูลูกสาวแป๊บนึง...";
        dom.overlayBabyEvent.classList.remove("hidden");
    }

    // =========================================
    // 8. STEP 3: 15-SECOND LIVE PHASE
    // =========================================
    function getRoundDifficulty(round) {
        if (round <= 2) {
            return {
                intervalMin: 1450,
                intervalMax: 2150,
                trollChance: round === 1 ? 0.24 : 0.34,
                decoyChance: 0.14,
                doubleTrollChance: 0.0,
                allowSpam: false,
                allowEng: false
            };
        }
        if (round <= 5) {
            return {
                intervalMin: 950,
                intervalMax: 1550,
                trollChance: 0.42,
                decoyChance: 0.34,
                doubleTrollChance: 0.12,
                allowSpam: true,
                allowEng: round === 5
            };
        }
        return {
            intervalMin: 680,
            intervalMax: 1150,
            trollChance: 0.52,
            decoyChance: 0.38,
            doubleTrollChance: 0.36,
            allowSpam: true,
            allowEng: true
        };
    }

    function startLiveRound(activity) {
        stopAmbientChat();
        hideAllOverlays();
        hideSpeech();
        state.phase = "live";
        state.currentActivity = activity;
        const roundDuration = state.inTutorial ? 12 : ROUND_DURATION_SEC;
        state.timeLeft = roundDuration;
        state.roundStartViewers = state.viewers;
        state.roundHits = 0;
        state.roundMisses = 0;
        state.roundTrollsSpawned = 0;

        // อัปเดตสถิติเล่นเกมเดิมติดกัน (ถ้าสลับไปคุย/ไรเดอร์/เกมอื่น จะรีเซ็ตทันที)
        if (activity.type === "game") {
            if (state.consecutiveGameId === activity.id) {
                state.consecutiveGameCount++;
            } else {
                state.consecutiveGameId = activity.id;
                state.consecutiveGameCount = 1;
            }
        } else {
            state.consecutiveGameId = null;
            state.consecutiveGameCount = 0;
        }

        const gameBonusInfo = getGamesBonus();
        const boredThreshold = 3 + gameBonusInfo.extraStreak;
        const gameImmune = activity.type === "game" && isGameImmuneToBoredom(activity.id);
        if (activity.type === "game" && state.fanFavoriteGameId === activity.id) {
            state.fanFavoriteDiscovered = true;
        }
        state.isBoredRound = (activity.type === "game" && !gameImmune && state.consecutiveGameCount >= boredThreshold);

        setExpression("normal");

        // คำนวณตัวคูณยอดคนดู (รวมผลอีเวนต์ปฏิทิน + อัปเกรดคอม + คลังเกมใหม่!)
        const todayCal = !state.inTutorial ? getScheduledEventForDay(state.day) : null;
        const todayCalReady = Boolean(todayCal && isScheduledEventReady(todayCal));
        const isCalBoosted = todayCalReady && (todayCal.template.boostActivity === null || todayCal.template.boostActivity === activity.id);

        const ev = state.currentEvent;
        const isBoosted = isCalBoosted || (ev.boostActivity === activity.id);
        let mult;
        if (isCalBoosted) {
            mult = todayCal.template.viewerMult;
        } else if (ev.boostActivity === null) {
            mult = ev.boostMult;
        } else if (ev.boostActivity === activity.id) {
            mult = ev.boostMult;
        } else if (activity.ignoreTrendPenalty) {
            mult = 1.22;
        } else {
            mult = ev.otherMult;
        }

        // ถ้าเกมเป็นขวัญใจคนดูวันนี้ ได้โบนัสเพิ่มเติมด้วย!
        if (activity.type === "game" && state.fanFavoriteGameId === activity.id && !isBoosted) {
            mult = Math.max(mult, 1.38);
        }

        const pcMult = getPcViewerMult();
        const gameUpgradeMult = activity.type === "game" ? gameBonusInfo.mult : 1.0;

        let totalPassiveForRound = activity.basePassive * mult * pcMult * gameUpgradeMult;
        let matchClass = "normal";
        let matchText = "📈 กระแสดี";

        const entertainerCfg = getSkillConfig("entertainer");
        const boredomDamp = entertainerCfg ? entertainerCfg.boredomDamp : 0;

        if (state.isBoredRound) {
            const rawDrop = -(32 + (state.consecutiveGameCount - boredThreshold) * 14);
            totalPassiveForRound = Math.round(rawDrop * (1 - boredomDamp));
            matchClass = "bored";
            matchText = boredomDamp > 0
                ? "🎭 เอนเตอร์เทรนช่วยพยุง! คนดูเบื่อลดลงน้อยลง"
                : "😴 คนดูเบื่อเกมเดิม! ยอดคนดูลดลง";
        } else if (activity.type === "game" && gameImmune && state.consecutiveGameCount >= 2) {
            matchClass = "hot";
            matchText = "💖 เกมนี้คนดูติดใจ! เล่นยาวได้ไม่เบื่อ";
        } else if (activity.type === "game" && !gameImmune && state.consecutiveGameCount === boredThreshold - 1) {
            const staleMult = 0.55 + 0.45 * boredomDamp;
            totalPassiveForRound = totalPassiveForRound * staleMult;
            matchClass = "cold";
            matchText = boredomDamp > 0
                ? "🎭 เอนเตอร์เทรนช่วยไว้! คนดูยังเพลินอยู่"
                : "⚠️ เล่นเกมเดิมติดกัน คนดูเริ่มนิ่ง";
        } else if (mult >= 1.5) {
            matchClass = "hot";
            matchText = "🔥 ตรงกระแสสุดๆ!";
        } else if (activity.type === "game" && state.fanFavoriteGameId === activity.id) {
            matchClass = "hot";
            matchText = "💖 คนดูชอบเกมนี้มาก! เล่นต่อได้ไม่เบื่อ";
        } else if (activity.type === "talk") {
            matchClass = "hot";
            matchText = "💬 คนดูชอบฟังพี่ปุ๋ยคุย";
        } else if (activity.ignoreTrendPenalty) {
            matchClass = "normal";
            matchText = "😎 เล่นตามใจฉัน คนดูก็ยังชอบ";
        }

        // แสดงภาพ Pixel Art เกมเต็มจอพื้นหลัง
        dom.activityTitleBar.textContent = `${activity.emoji} ${activity.name}`;
        dom.activityMatchTag.textContent = matchText;
        dom.activityMatchTag.className = `act-match-tag ${matchClass}`;
        showStreamBackground(activity.bg);

        // Timer UI
        dom.timerActivityLabel.textContent = state.inTutorial
            ? `📖 TUTORIAL ${state.tutorialRound}/2: ${activity.name}`
            : `🔴 LIVE: ${activity.name}`;
        dom.timerSeconds.textContent = `${roundDuration.toFixed(1)}s`;
        dom.timerSeconds.classList.remove("urgent");
        dom.timerFill.classList.remove("urgent");
        dom.timerFill.style.width = "100%";
        dom.timerContainer.classList.remove("hidden");

        dom.chatModeHint.textContent = "คลิกแชทเกรียน (Toxic) เพื่อด่ากลับ!";
        scrollChatToBottom();

        const passivePerSecond = totalPassiveForRound / roundDuration;
        let passiveAccumulator = 0;
        let comedyTickCounter = 0;

        const tickMs = 100;
        state.liveInterval = setInterval(() => {
            // ในโหมด Tutorial ถ้าหยุดเวลาไว้ให้กดเกรียนหรือโดเนท ให้ค้างเวลาไว้ก่อน
            if (state.inTutorial && state.tutorialPausedFor) {
                dom.timerSeconds.textContent = `⏸️ ${state.timeLeft.toFixed(1)}s`;
                return;
            }

            state.timeLeft = Math.max(0, state.timeLeft - tickMs / 1000);
            dom.timerSeconds.textContent = `${state.timeLeft.toFixed(1)}s`;
            dom.timerFill.style.width = `${(state.timeLeft / roundDuration) * 100}%`;

            if (state.timeLeft <= 4.0) {
                dom.timerSeconds.classList.add("urgent");
                dom.timerFill.classList.add("urgent");
            }

            passiveAccumulator += passivePerSecond * (tickMs / 1000);
            if (Math.abs(passiveAccumulator) >= 4) {
                const whole = passiveAccumulator > 0
                    ? Math.floor(passiveAccumulator)
                    : Math.ceil(passiveAccumulator);
                passiveAccumulator -= whole;
                updateViewers(whole, state.isBoredRound);
            }

            // ทักษะ 1: ตลกธรรมชาติ — ทุก 3.5 วิ มีโอกาสติด CRIT ได้คะแนนพิเศษระหว่างไลฟ์!
            comedyTickCounter += tickMs;
            if (!state.inTutorial && comedyTickCounter >= 3500) {
                comedyTickCounter = 0;
                const comedyCfg = getSkillConfig("comedy");
                if (comedyCfg && Math.random() < comedyCfg.critChance) {
                    updateViewers(comedyCfg.critBonus, true, `✨ CRIT! +${comedyCfg.critBonus}`, "crit");
                    sfx.playCash();
                    triggerChatLaughBurst("roast");
                }
            }

            if (state.timeLeft <= 0) {
                endLiveRound();
            }
        }, tickMs);

        if (state.inTutorial) {
            runTutorialRoundScript();
        } else {
            scheduleNextChat(350);
            scheduleDonationForRound();
        }
    }

    // =========================================
    // 8.5 LIVE DONATION SYSTEM (นานๆ ทีจะเข้ามา!)
    // =========================================
    function scheduleDonationForRound() {
        const todayCal = getScheduledEventForDay(state.day);
        const extraChance = (todayCal && isScheduledEventReady(todayCal))
            ? (todayCal.template.donateChanceBonus || 0)
            : 0;
        // โอกาส ~38% ต่อรอบ (+ โบนัสจากอีเวนต์พิเศษถ้าพร้อม)
        if (Math.random() > 0.38 + extraChance) return;
        const delayMs = 3200 + Math.random() * 6800; // เด้งช่วงวินาทีที่ 3.2 - 10.0
        state.donateSpawnTimeout = setTimeout(() => {
            if (state.phase !== "live" || state.timeLeft < 2.2) return;
            triggerDonationAlert();
        }, delayMs);
    }

    function triggerDonationAlert(custom = null) {
        const donor = custom ? { name: custom.donorName } : pickViewer(false);
        const amount = custom ? custom.amount : pickRandom(DONATE_AMOUNTS);
        const msg = custom ? custom.msg : pickRandom(DONATE_MESSAGES);
        const durationSec = custom ? custom.durationSec : 4.2;

        state.activeDonation = {
            donorName: donor.name,
            amount,
            msg,
            timeLeft: durationSec,
            duration: durationSec
        };

        dom.donateSender.textContent = donor.name;
        dom.donateAmount.textContent = `${amount}฿`;
        dom.donateMsg.textContent = `"${msg}"`;
        dom.donateTimerFill.style.width = "100%";
        dom.donateAlert.classList.remove("hidden");

        const isTutorialPause = Boolean(custom && custom.pauseInTutorial && state.inTutorial);
        dom.donateAlert.classList.toggle("tutorial-paused", isTutorialPause);
        dom.donateTutorialArrow.classList.toggle("hidden", !isTutorialPause);
        sfx.playDonate();

        clearInterval(state.donateTickInterval);
        state.donateTickInterval = setInterval(() => {
            if (!state.activeDonation || state.phase !== "live") {
                clearInterval(state.donateTickInterval);
                return;
            }
            // ใน Tutorial หยุดแถบเวลาโดเนทไว้ให้กดทันแน่นอน
            if (state.inTutorial && state.tutorialPausedFor === "donate") {
                return;
            }
            state.activeDonation.timeLeft = Math.max(0, state.activeDonation.timeLeft - 0.1);
            const pct = (state.activeDonation.timeLeft / state.activeDonation.duration) * 100;
            dom.donateTimerFill.style.width = `${pct}%`;

            if (state.activeDonation.timeLeft <= 0) {
                expireActiveDonation();
            }
        }, 100);
    }

    function thankActiveDonation() {
        if (!state.activeDonation || state.phase !== "live") return;
        const d = state.activeDonation;
        clearInterval(state.donateTickInterval);
        state.activeDonation = null;
        dom.donateAlert.classList.add("hidden");
        dom.donateAlert.classList.remove("tutorial-paused");
        dom.donateTutorialArrow.classList.add("hidden");

        // ได้ยอดโดเนท + โบนัส 20% + คนดูเพิ่ม!
        const bonusCash = Math.round(d.amount * 0.2);
        const totalCash = d.amount + bonusCash;
        const viewerBonus = Math.min(60, 24 + Math.round(d.amount / 12));

        addBudget(totalCash);
        state.dayDonateEarned += totalCash;
        state.dayDonateCount++;
        updateViewers(viewerBonus, true);

        setExpression("happy", 1400);
        showSpeech(`ขอบคุณคุณ ${d.donorName} สำหรับโดเนท ${d.amount}฿ (+โบนัส ${bonusCash}฿) ด้วยนะครับ! 🙏`, "happy", 1800);
        triggerStreamEffect("flash-green");
        sfx.playCash();
        triggerChatLaughBurst("donate");
        resumeTutorialAfterAction("donate");
    }

    function expireActiveDonation() {
        if (!state.activeDonation) return;
        const d = state.activeDonation;
        clearInterval(state.donateTickInterval);
        state.activeDonation = null;
        dom.donateAlert.classList.add("hidden");

        // กดขอบคุณไม่ทัน: ยังได้ยอดโดเนทปกติ แต่ไม่ได้โบนัส +20% และไม่ได้โบนัสคนดู
        addBudget(d.amount);
        state.dayDonateEarned += d.amount;
        state.dayDonateCount++;
    }

    function scheduleNextChat(customDelay = null) {
        if (state.phase !== "live") return;
        const diff = getRoundDifficulty(state.round);
        const speedMult = state.currentEvent.chatSpeedMult || 1;
        const rawDelay = customDelay !== null
            ? customDelay
            : (diff.intervalMin + Math.random() * (diff.intervalMax - diff.intervalMin)) / speedMult;

        state.chatTimeout = setTimeout(() => {
            if (state.phase !== "live") return;
            spawnChatBatch(diff);
            scheduleNextChat();
        }, rawDelay);
    }

    function spawnChatBatch(diff) {
        const extraTroll = (state.currentEvent.trollBonus || 0) + (state.currentActivity.extraTrollRate || 0);
        const effectiveTrollChance = Math.min(0.72, diff.trollChance + extraTroll);
        const isToxic = Math.random() < effectiveTrollChance;

        spawnSingleChat(isToxic, diff);

        if (isToxic && Math.random() < diff.doubleTrollChance && state.timeLeft > 1.8) {
            setTimeout(() => {
                if (state.phase === "live") {
                    spawnSingleChat(true, diff);
                }
            }, 260);
        }
    }

    function spawnSingleChat(isToxic, diff) {
        const todayCal = !state.inTutorial ? getScheduledEventForDay(state.day) : null;
        const krRate = (todayCal && todayCal.template.krRateOverride) ? todayCal.template.krRateOverride : 0.16;
        // ตั้งแต่ Day 2 เป็นต้นไป (หรือคืน Korean Raid) มีโอกาสเป็นแชทภาษาเกาหลี
        if (!state.inTutorial && (state.day >= 2 || krRate > 0.2) && Math.random() < krRate) {
            const isGame = state.currentActivity && state.currentActivity.type === "game";
            const krSource = isToxic ? KOREAN_TOXIC_CHATS : KOREAN_SAFE_CHATS;
            const filteredKr = krSource.filter((item) => {
                if (item.gameOnly && !isGame) return false;
                if (item.talkOnly && isGame) return false;
                return true;
            });
            const chosenKr = pickNonRepeating(filteredKr.length ? filteredKr : krSource, recentChatTexts, 10);
            const krViewer = {
                name: pickRandom(KOREAN_USERNAMES),
                color: pickRandom(NAME_COLORS),
                badges: [],
                isRegular: false
            };
            appendChatElement(krViewer, chosenKr.text, {
                clickable: true,
                isToxic,
                replyType: isToxic ? (chosenKr.replyType || "kr_boring") : "",
                translation: chosenKr.th
            });
            sfx.playChatPop();
            return;
        }

        const ctxPool = ACTIVITY_CHATS[state.currentActivity.id] || ACTIVITY_CHATS.talk;
        let text = "";
        let replyType = "";

        if (isToxic) {
            state.roundTrollsSpawned++;
            const pool = [...ctxPool.toxic];
            if (diff.allowSpam) pool.push(...ctxPool.toxicSpam);
            if (diff.allowEng) pool.push(...ctxPool.toxicEng);
            const chosen = pickNonRepeating(pool, recentChatTexts, 10);
            text = chosen.text;
            replyType = chosen.replyType || "";
        } else {
            if (state.isBoredRound && Math.random() < 0.45) {
                text = pickNonRepeating(SAFE_BORED, recentChatTexts, 10);
            } else {
                const useDecoy = Math.random() < diff.decoyChance;
                if (useDecoy) {
                    text = pickNonRepeating(ctxPool.decoy, recentChatTexts, 10);
                } else {
                    const safePool = Math.random() < 0.72 ? ctxPool.safe : SAFE_GENERAL;
                    text = pickNonRepeating(safePool, recentChatTexts, 10);
                }
            }
        }

        const viewer = pickViewer(isToxic);
        appendChatElement(viewer, text, { clickable: true, isToxic, replyType });
        sfx.playChatPop();
    }

    function handleChatClick(msgEl) {
        if (state.phase !== "live") return;
        if (msgEl.dataset.handled === "1") return;

        msgEl.dataset.handled = "1";
        msgEl.classList.remove("clickable");

        const isToxic = msgEl.dataset.toxic === "1";

        if (isToxic) {
            state.combo++;
            if (state.combo > state.maxCombo) state.maxCombo = state.combo;
            state.roundHits++;
            state.totalHits++;

            const comboBonus = Math.min(25, (state.combo - 1) * 5);
            const veteranCfg = !state.inTutorial ? getSkillConfig("veteran") : null;
            const veteranBonus = veteranCfg ? veteranCfg.roastBonus : 0;
            const gain = 26 + comboBonus + state.round * 2 + veteranBonus;
            updateViewers(gain, true);
            updateComboUI();

            msgEl.classList.remove("tutorial-hint");
            const hintPill = msgEl.querySelector(".chat-hint-pill");
            if (hintPill) hintPill.remove();

            msgEl.classList.add("clicked-hit");
            const tag = document.createElement("span");
            tag.className = "chat-result-tag hit";
            tag.textContent = `ด่าถูก! +${gain}`;
            msgEl.appendChild(tag);

            const roastText = pickRoastLine(msgEl.dataset.replyType);
            setExpression("angry", 1150);
            showSpeech(roastText, "angry", 1600);
            triggerStreamEffect("shake");
            sfx.playRoast();
            triggerChatLaughBurst("roast");
            resumeTutorialAfterAction("troll");
        } else {
            state.combo = 0;
            state.roundMisses++;
            state.totalMisses++;

            const penalty = -(30 + state.round * 2);
            updateViewers(penalty, true);
            updateComboUI();

            msgEl.classList.add("clicked-miss");
            const tag = document.createElement("span");
            tag.className = "chat-result-tag miss";
            tag.textContent = `ด่าผิด! ${penalty}`;
            msgEl.appendChild(tag);

            setExpression("sorry", 1400);
            showSpeech(pickRandom(APOLOGY_LINES), "sorry", 1500);
            triggerStreamEffect("flash-red");
            sfx.playWrong();
            triggerChatLaughBurst("wrong");
        }
    }

    // =========================================
    // 9. END OF ROUND (Sprite #2 Happy Check!)
    // =========================================
    function endLiveRound() {
        // ถ้ามีโดเนทค้างอยู่ตอนหมดเวลา ให้รับยอดปกติไปก่อน
        if (state.activeDonation) {
            expireActiveDonation();
        }
        clearLiveTimers();
        state.phase = "round_end";

        // นับเกรียนที่ผู้เล่นข้ามไป/ไม่ได้กดด่า เพื่อให้มอดช่วยแบนอัตโนมัติ!
        const unhandledTrolls = [];
        dom.chatFeed.querySelectorAll(".chat-msg.clickable").forEach((el) => {
            if (el.dataset.toxic === "1" && el.dataset.handled === "0") {
                unhandledTrolls.push(el);
            }
            el.classList.remove("clickable");
        });

        let modBannedCount = 0;
        let modBonusViewers = 0;
        const modCfg = getModConfig();
        const todayCalEnd = !state.inTutorial ? getScheduledEventForDay(state.day) : null;
        const modEventMult = (todayCalEnd && isScheduledEventReady(todayCalEnd) && todayCalEnd.template.modBonusMult)
            ? todayCalEnd.template.modBonusMult
            : 1;
        if (modCfg && unhandledTrolls.length > 0) {
            modBannedCount = Math.min(unhandledTrolls.length, modCfg.maxPerRound);
            const ptsEach = modCfg.ptsPerTroll * modEventMult;
            modBonusViewers = modBannedCount * ptsEach;
            for (let i = 0; i < modBannedCount; i++) {
                const el = unhandledTrolls[i];
                el.dataset.handled = "1";
                el.classList.add("clicked-hit");
                const tag = document.createElement("span");
                tag.className = "chat-result-tag hit";
                tag.textContent = `MOD แบน +${ptsEach}`;
                el.appendChild(tag);
            }
            updateViewers(modBonusViewers, true);
            appendChatElement(
                { name: modCfg.modName, color: "#00a8ff", badges: ["mod"] },
                `แบนเกรียนที่หลุดไป ${modBannedCount} รายเรียบร้อยครับพี่ปุ๋ย (+${modBonusViewers} คนดู)`,
                { clickable: false, isToxic: false, extraClass: "mod-msg" }
            );
        }

        const roundDelta = state.viewers - state.roundStartViewers;
        const actId = state.currentActivity.id;
        state.activityStats[actId] = (state.activityStats[actId] || 0) + Math.max(0, roundDelta);

        dom.chatModeHint.textContent = "จบรอบแล้ว!";
        sfx.playRoundClear();
        triggerChatLaughBurst("round_end");
        startAmbientChat();

        const peacefulRound = (state.roundHits === 0 && state.roundMisses === 0) || state.roundTrollsSpawned === 0;
        const modSummaryNote = modBannedCount > 0
            ? ` (🛡️ มอดช่วยแบนเกรียนที่หลุดไปอีก ${modBannedCount} ราย +${modBonusViewers} คนดู)`
            : "";

        if (state.isBoredRound) {
            setExpression("sorry");
            dom.roundEndTitle.textContent = "คนดูเริ่มเบื่อเกมเดิมแล้ว! 😴";
            dom.roundEndDesc.textContent = `เล่นเกมเดิมติดกันหลายรอบ คนดูเริ่มทยอยออก ลองสลับมานั่งคุย คุยไรเดอร์ หรือเปลี่ยนเกมดูครับ${modSummaryNote}`;
        } else if (peacefulRound) {
            setExpression("happy");
            showSpeech(pickRandom(HAPPY_LINES), "happy", 2800);
            dom.roundEndTitle.textContent = "รอบนี้สงบสุข ยิ้มแฉ่งเลย! 😄";
            dom.roundEndDesc.textContent = (state.roundTrollsSpawned === 0
                ? "ไม่มีเกรียนโผล่มากวนใจเลยตลอด 15 วินาที บรรยากาศช่องดีจัด!"
                : "จบรอบโดยไม่มีการด่ากัน บรรยากาศช่องอบอุ่นมาก!") + modSummaryNote;
        } else if (state.roundMisses === 0) {
            setExpression("happy");
            dom.roundEndTitle.textContent = "เก็บเกรียนเรียบ กระแสพุ่ง! 🔥";
            dom.roundEndDesc.textContent = `ด่าเกรียนเข้าเป้า ${state.roundHits} ครั้งแบบไม่พลาดเลย แชทฮากันลั่น!${modSummaryNote}`;
        } else {
            setExpression("sorry");
            dom.roundEndTitle.textContent = "จบรอบแบบมีเสียวเล็กน้อย 😅";
            dom.roundEndDesc.textContent = `เผลอไปด่าคนดูดีๆ ${state.roundMisses} ครั้ง ระวังข้อความแซวตัวหลอกในรอบหน้านะ!${modSummaryNote}`;
        }

        if (state.inTutorial) {
            dom.roundEndTag.textContent = `📖 จบรอบฝึกซ้อมที่ ${state.tutorialRound} / 2`;
            dom.roundEndDelta.textContent = roundDelta >= 0 ? `+${roundDelta}` : `${roundDelta}`;
            dom.roundEndDelta.className = `val ${roundDelta >= 0 ? "good" : "bad"}`;
            dom.roundEndHits.textContent = state.roundHits;
            dom.roundEndMisses.textContent = state.roundMisses;
            dom.btnNextRound.textContent = state.tutorialRound === 1
                ? "ไปรอบฝึกที่ 2 / 2 (เลือกคอนเทนต์ & โดเนท) →"
                : "จบการฝึกซ้อม! ดูสรุปก่อนลุยจริง 🎓";
        } else {
            dom.roundEndTag.textContent = `จบรอบที่ ${state.round} / ${MAX_ROUNDS}`;
            dom.roundEndDelta.textContent = roundDelta >= 0 ? `+${roundDelta}` : `${roundDelta}`;
            dom.roundEndDelta.className = `val ${roundDelta >= 0 ? "good" : "bad"}`;
            dom.roundEndHits.textContent = state.roundHits;
            dom.roundEndMisses.textContent = state.roundMisses;
            dom.btnNextRound.textContent = state.round >= MAX_ROUNDS
                ? "ดูสรุปผลประจำวัน 📊"
                : `ไปรอบที่ ${state.round + 1} / ${MAX_ROUNDS} →`;
        }

        hideAllOverlays();
        dom.overlayRoundEnd.classList.remove("hidden");
    }

    // =========================================
    // 10. STEP 4: END OF DAY SUMMARY (After Round 7)
    // =========================================
    function showDaySummary() {
        clearLiveTimers();
        hideSpeech();
        state.phase = "summary";
        dom.timerContainer.classList.add("hidden");

        const won = state.viewers >= WIN_VIEWERS;
        if (won) {
            setExpression("happy");
            sfx.playVictory();
            dom.summaryBadge.textContent = "🎉 ผ่านด่าน! (900+ VIEWERS)";
            dom.summaryBadge.className = "summary-badge win";
            dom.summaryTitle.textContent = "ช่องแตกแล้วพี่ปุ๋ย!! สุดยอดสตรีมเมอร์!";
            dom.summarySubtitle.textContent = `วันนี้ปั้นยอดคนดูทะลุเป้าถึง ${state.viewers.toLocaleString()} คน!`;
        } else {
            setExpression("sorry");
            sfx.playFail();
            dom.summaryBadge.textContent = "😢 ยังไม่ถึงเป้า (ต้องการ 900+)";
            dom.summaryBadge.className = "summary-badge lose";
            dom.summaryTitle.textContent = "วันนี้ยอดคนดูยังไม่ถึง 900...";
            dom.summarySubtitle.textContent = "ลองสลับนั่งคุยกับคนดู คุยมาสค์ไรเดอร์ อย่าแช่เกมเดิมนาน และเก็บคอมโบด่าเกรียนให้ไวขึ้นนะ!";
        }

        let bestActText = "—";
        let bestGain = -1;
        Object.entries(state.activityStats).forEach(([actId, gain]) => {
            if (gain > bestGain) {
                bestGain = gain;
                const found = ACTIVITIES.find((a) => a.id === actId);
                if (found) {
                    bestActText = `${found.emoji} ${found.name} (+${gain} คนดู)`;
                }
            }
        });

        // บันทึกสถิติคนดูเฉลี่ย + สูงสุดตลอดกาล (เริ่มวันใหม่ที่ 20% ของสูงสุด!)
        state.completedDaysViewers.push(state.viewers);
        if (state.peakViewers > state.allTimePeakViewers) {
            state.allTimePeakViewers = state.peakViewers;
        }
        const newAvg = getAverageViewers();
        const nextStartViewers = getStartingViewers();

        // คำนวณรายได้เข้า "งบสตรีม" ประจำวัน (+ โบนัสอีเวนต์พิเศษประจำปฏิทินถ้าเตรียมอุปกรณ์พร้อม!)
        const todayCal = getScheduledEventForDay(state.day);
        const calCashBonus = (todayCal && isScheduledEventReady(todayCal))
            ? (todayCal.template.budgetBonus || 0)
            : 0;
        const streamPayout = Math.round(state.viewers * 0.5) + (won ? 250 : 0) + calCashBonus;
        addBudget(streamPayout);
        const totalEarnedToday = streamPayout + state.dayDonateEarned;

        // หลังจบ Day 2 ปลดล็อกฟีเจอร์แปลแชทภาษาเกาหลี!
        let unlockNote = ` 📊 คนดูเฉลี่ยสะสม: ${newAvg.toLocaleString()} | เริ่มวันถัดไปที่ ${nextStartViewers.toLocaleString()} คน (20% ของสูงสุด)`;
        if (state.day === 2 && !state.translatorUnlocked) {
            state.translatorUnlocked = true;
            syncTranslatorUI();
            unlockNote += " 🔓 ปลดล็อกฟังก์ชันใหม่: 🌐 แปลแชท!";
        }
        if (calCashBonus > 0) {
            unlockNote += ` ⭐ รับโบนัสอีเวนต์พิเศษ +${calCashBonus}฿!`;
        }

        dom.sumFinalViewers.textContent = state.viewers.toLocaleString();
        dom.sumPeakViewers.textContent = state.peakViewers.toLocaleString();
        dom.sumCorrect.textContent = `${state.totalHits} ครั้ง (คอมโบสูงสุด x${state.maxCombo})`;
        dom.sumWrong.textContent = `${state.totalMisses} ครั้ง`;
        dom.sumBestActivity.textContent = bestActText;
        dom.sumBudgetEarned.textContent = `+${totalEarnedToday.toLocaleString()}฿ (ไลฟ์ ${streamPayout}฿ + โดเนท ${state.dayDonateEarned}฿) • คงเหลือ ${state.budget.toLocaleString()}฿`;
        if (unlockNote) {
            dom.summarySubtitle.textContent += unlockNote;
        }

        hideAllOverlays();
        dom.overlaySummary.classList.remove("hidden");
    }

    // =========================================
    // 11. EVENT LISTENERS & BOOT
    // =========================================
    function handleStartStreamClicked() {
        sfx.ensureCtx();
        if (!state.tutorialDone && state.day === 1) {
            openTutorialIntro();
        } else {
            openActionSelection();
        }
    }

    dom.btnStartDay.addEventListener("click", handleStartStreamClicked);

    dom.btnOpenNews.addEventListener("click", () => {
        sfx.ensureCtx();
        openNewsModal();
    });

    dom.btnNewsBack.addEventListener("click", openHomeHub);
    dom.btnNewsStart.addEventListener("click", handleStartStreamClicked);

    dom.tabTutorial.addEventListener("click", () => {
        sfx.ensureCtx();
        openTutorialIntro();
    });

    dom.btnTutorialSkip.addEventListener("click", () => {
        sfx.ensureCtx();
        state.tutorialDone = true;
        openActionSelection();
    });

    dom.btnTutorialStart.addEventListener("click", () => {
        sfx.ensureCtx();
        if (dom.btnTutorialStart.dataset.action === "finish_tutorial") {
            exitTutorialToRealGame();
        } else {
            beginTutorialMode();
        }
    });

    dom.btnOpenShop.addEventListener("click", () => {
        sfx.ensureCtx();
        openShopModal();
    });

    dom.btnShopBack.addEventListener("click", openHomeHub);
    dom.shopTabGear.addEventListener("click", () => {
        sfx.ensureCtx();
        openShopModal("gear");
    });
    dom.shopTabSkills.addEventListener("click", () => {
        sfx.ensureCtx();
        openShopModal("skills");
    });

    dom.btnThankDonate.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        e.preventDefault();
        thankActiveDonation();
    });

    function advanceRoundOrFinish() {
        if (state.inTutorial) {
            if (state.tutorialRound === 1) {
                startTutorialRound2Select();
            } else {
                showTutorialComplete();
            }
            return;
        }
        if (state.round >= MAX_ROUNDS) {
            showDaySummary();
        } else {
            state.round++;
            openActionSelection();
        }
    }

    dom.btnNextRound.addEventListener("click", advanceRoundOrFinish);
    dom.btnBabyContinue.addEventListener("click", advanceRoundOrFinish);

    dom.btnNextDay.addEventListener("click", () => {
        state.day++;
        startDay(false);
    });

    dom.btnRetryDay.addEventListener("click", () => {
        startDay(true);
    });

    dom.tabPlay.addEventListener("click", () => {
        sfx.ensureCtx();
        openHomeHub();
    });

    dom.tabNews.addEventListener("click", () => {
        sfx.ensureCtx();
        openNewsModal();
    });

    dom.tabCalendar.addEventListener("click", () => {
        sfx.ensureCtx();
        openCalendarModal(false);
    });

    dom.btnHudCalendar.addEventListener("click", () => {
        if (state.phase === "live") return; // ระหว่างจับเวลา 15 วิ ไม่ให้เปิดบังหน้าจอ
        sfx.ensureCtx();
        openCalendarModal(true);
    });

    dom.btnCalBack.addEventListener("click", closeCalendarModal);
    dom.btnCalShop.addEventListener("click", () => {
        sfx.ensureCtx();
        openShopModal();
    });

    dom.tabShop.addEventListener("click", () => {
        sfx.ensureCtx();
        openShopModal();
    });

    function syncSoundButtons() {
        dom.btnSound.textContent = sfx.enabled ? "🔊 เสียง: เปิด" : "🔇 เสียง: ปิด";
        dom.btnMenuSound.textContent = sfx.enabled ? "🔊" : "🔇";
    }

    dom.btnMenuSound.addEventListener("click", () => {
        sfx.setEnabled(!sfx.enabled);
        syncSoundButtons();
    });

    dom.btnSound.addEventListener("click", () => {
        sfx.setEnabled(!sfx.enabled);
        syncSoundButtons();
    });

    dom.btnTranslate.addEventListener("click", () => {
        if (!state.translatorUnlocked) return;
        sfx.ensureCtx();
        state.translatorEnabled = !state.translatorEnabled;
        syncTranslatorUI();
    });

    // เริ่มเพลง BGM อัตโนมัติเมื่อผู้เล่นคลิกครั้งแรกบนหน้าเว็บ
    document.addEventListener("pointerdown", () => {
        if (sfx.enabled) sfx.ensureCtx();
    }, { once: true });

    // จัดการเลื่อนแชทเอง + หยุดเลื่อนชั่วคราวเมื่อชี้เมาส์ในแชทช่วงสตรีมสด
    dom.chatFeed.addEventListener("scroll", () => {
        const nearBottom = isFeedNearBottom();
        state.chatPinnedToBottom = nearBottom;
        if (nearBottom) {
            dom.btnScrollBottom.classList.add("hidden");
        }
    });

    dom.chatFeed.addEventListener("mouseenter", () => {
        state.isHoveringChat = true;
        if (state.phase === "live") {
            dom.chatModeHint.textContent = "⏸️ หยุดเลื่อนแชทชั่วคราว — คลิกเกรียนได้เลย!";
        }
    });

    dom.chatFeed.addEventListener("mouseleave", () => {
        state.isHoveringChat = false;
        if (state.phase === "live") {
            dom.chatModeHint.textContent = "คลิกแชทเกรียน (Toxic) เพื่อด่ากลับ!";
            if (state.chatPinnedToBottom) {
                scrollChatToBottom();
            }
        }
    });

    dom.btnScrollBottom.addEventListener("click", () => {
        scrollChatToBottom();
    });

    // Boot Game
    startDay(false);
})();
