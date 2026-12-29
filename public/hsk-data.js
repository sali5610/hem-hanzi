const hskLessons=[{"id": 1, "title": "AI小语，你好！", "pinyin": "AI Xiǎoyǔ, nǐ hǎo!", "name": "Chào hỏi", "pages": "1–4", "pdfPages": "15–18", "radicals": ["人", "女", "子", "心"], "assembly": ["好", "们", "您"], "pairs": [["你", "们"]], "sentence": ["老师，您好！", "Lǎoshī, nín hǎo!", "Em chào thầy/cô!", "老師，您好！"]}, {"id": 2, "title": "我叫李文", "pinyin": "Wǒ jiào Lǐ Wén", "name": "Giới thiệu tên", "pages": "5–9", "pdfPages": "19–23", "radicals": ["口", "宀", "水"], "assembly": ["你", "叫", "名", "字"], "pairs": [["你", "什"], ["叫", "名"]], "sentence": ["请问，你叫什么名字？", "Qǐngwèn, nǐ jiào shénme míngzi?", "Xin hỏi, bạn tên là gì?", "請問，你叫什麼名字？"]}, {"id": 3, "title": "我是中国人", "pinyin": "Wǒ shì Zhōngguó rén", "name": "Quốc tịch & người thân", "pages": "10–17", "pdfPages": "24–31", "radicals": ["言", "囗", "木"], "assembly": ["忙", "想", "她", "吗"], "pairs": [["忙", "想"], ["吗", "哪"]], "sentence": ["我很想你们。", "Wǒ hěn xiǎng nǐmen.", "Tôi rất nhớ các bạn.", "我很想你們。"]}];
const hskCards=[{"h": "你好", "p": "nǐ hǎo", "m": "xin chào", "pos": "Cụm giao tiếp", "category": "grammar", "bg": "#dededc", "traditional": "你好", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "大家", "p": "dàjiā", "m": "mọi người", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "大家", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "好", "p": "hǎo", "m": "tốt; khỏe", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "好", "lesson": 1, "hsk": true, "kind": "character", "proper": false, "family": "女"}, {"h": "学生", "p": "xuéshēng", "m": "học sinh", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "學生", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "们", "p": "men", "m": "hậu tố số nhiều", "pos": "Hậu tố", "category": "grammar", "bg": "#dededc", "traditional": "們", "lesson": 1, "hsk": true, "kind": "character", "proper": false, "family": "人"}, {"h": "老师", "p": "lǎoshī", "m": "thầy; cô giáo", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "老師", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "您", "p": "nín", "m": "ngài; ông; bà; thầy/cô (kính ngữ)", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "您", "lesson": 1, "hsk": true, "kind": "character", "proper": false, "family": "心"}, {"h": "你们", "p": "nǐmen", "m": "các bạn", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "你們", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "谢谢", "p": "xièxie", "m": "cảm ơn", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "謝謝", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "不客气", "p": "bú kèqi", "m": "không có gì", "pos": "Cụm giao tiếp", "category": "grammar", "bg": "#dededc", "traditional": "不客氣", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "同学", "p": "tóngxué", "m": "bạn học", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "同學", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "再见", "p": "zàijiàn", "m": "tạm biệt", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "再見", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "请问", "p": "qǐngwèn", "m": "xin hỏi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "請問", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "你", "p": "nǐ", "m": "bạn", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "你", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": "人"}, {"h": "叫", "p": "jiào", "m": "gọi; tên là", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "叫", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "什么", "p": "shénme", "m": "gì; cái gì", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "什麼", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "名字", "p": "míngzi", "m": "tên", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "名字", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "我", "p": "wǒ", "m": "tôi", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "我", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "不", "p": "bù", "m": "không", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "不", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "是", "p": "shì", "m": "là", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "是", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "对不起", "p": "duìbuqǐ", "m": "xin lỗi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "對不起", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "没关系", "p": "méi guānxi", "m": "không sao", "pos": "Cụm giao tiếp", "category": "grammar", "bg": "#dededc", "traditional": "沒關係", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "没事", "p": "méishì", "m": "không sao; không có việc gì", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "沒事", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "人", "p": "rén", "m": "người", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "人", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "人"}, {"h": "的", "p": "de", "m": "trợ từ chỉ quan hệ sở hữu/bổ nghĩa", "pos": "Trợ từ", "category": "grammar", "bg": "#dededc", "traditional": "的", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "这", "p": "zhè", "m": "đây; này", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "這", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "谁", "p": "shéi / shuí", "m": "ai", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "誰", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "言"}, {"h": "女朋友", "p": "nǚpéngyou", "m": "bạn gái", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "女朋友", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "哪", "p": "nǎ", "m": "nào", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "哪", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "国", "p": "guó", "m": "nước; quốc gia", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "國", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "囗"}, {"h": "她", "p": "tā", "m": "cô ấy", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "她", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "女"}, {"h": "喂", "p": "wèi", "m": "a lô; này", "pos": "Thán từ", "category": "grammar", "bg": "#dededc", "traditional": "喂", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "姐姐", "p": "jiějie", "m": "chị gái", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "姐姐", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "工作", "p": "gōngzuò", "m": "công việc", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "工作", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "还", "image": "u8fd8-arrow", "p": "hái", "m": "vẫn; còn", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "還", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "忙", "p": "máng", "m": "bận", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "忙", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "心"}, {"h": "吗", "p": "ma", "m": "trợ từ nghi vấn", "pos": "Trợ từ", "category": "grammar", "bg": "#dededc", "traditional": "嗎", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "对", "p": "duì", "m": "đúng", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "對", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "太", "p": "tài", "m": "quá", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "太", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "我们", "p": "wǒmen", "m": "chúng tôi; chúng ta", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "我們", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "想", "p": "xiǎng", "m": "nhớ", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "想", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "心"}, {"h": "中国", "p": "Zhōngguó", "m": "Trung Quốc", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "中國", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "法国", "p": "Fǎguó", "m": "Pháp", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "法國", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "中文", "p": "Zhōngwén", "m": "tiếng Trung", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "中文", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "泰国", "p": "Tàiguó", "m": "Thái Lan", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "泰國", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "女", "p": "nǚ", "m": "nữ", "lesson": 1, "traditional": "女", "family": "女", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "子", "p": "zǐ", "m": "con; trẻ", "lesson": 1, "traditional": "子", "family": "子", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "心", "p": "xīn", "m": "tim; lòng", "lesson": 1, "traditional": "心", "family": "心", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "什", "p": "shén", "m": "thành phần trong 什么 (gì)", "lesson": 2, "traditional": "什", "family": "人", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "名", "p": "míng", "m": "tên", "lesson": 2, "traditional": "名", "family": "口", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "字", "p": "zì", "m": "chữ", "lesson": 2, "traditional": "字", "family": "子", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "宀", "p": "mián", "m": "mái nhà", "lesson": 2, "traditional": "宀", "family": "宀", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "口", "p": "kǒu", "m": "miệng", "lesson": 2, "traditional": "口", "family": "口", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "水", "p": "shuǐ", "m": "nước", "lesson": 2, "traditional": "水", "family": "水", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "言", "p": "yán", "m": "lời nói", "lesson": 3, "traditional": "言", "family": "言", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "囗", "p": "wéi", "m": "vây quanh", "lesson": 3, "traditional": "囗", "family": "囗", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "木", "p": "mù", "m": "cây; gỗ", "lesson": 3, "traditional": "木", "family": "木", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "学", "p": "xué", "m": "học", "lesson": 1, "family": "子", "traditional": "學", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "家", "p": "jiā", "m": "nhà", "lesson": 1, "family": "宀", "traditional": "家", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "没", "p": "méi", "m": "không", "lesson": 2, "family": "水", "traditional": "沒", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "相", "p": "xiàng", "m": "nhìn; quan sát", "lesson": 3, "family": "木", "traditional": "相", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}];

hskLessons.push(
{"id":4,"title":"我有两个孩子","pinyin":"Wǒ yǒu liǎng ge háizi","name":"Gia đình và tuổi","pages":"18–26","pdfPages":"32–40","radicals":["人","口","女"],"assembly":["他","妈","妹"],"pairs":[["妈","妹"]],"sentence":["我家有四口人。","Wǒ jiā yǒu sì kǒu rén.","Nhà tôi có bốn người.","我家有四口人。"]},
{"id":5,"title":"今天我休息","pinyin":"Jīntiān wǒ xiūxi","name":"Ngày tháng và sinh hoạt","pages":"27–34","pdfPages":"41–48","radicals":["人","日","木"],"assembly":["休","做"],"pairs":[["休","做"]],"sentence":["我会做饭。","Wǒ huì zuò fàn.","Tôi biết nấu ăn.","我會做飯。"]},
{"id":6,"title":"你的手机号是多少？","pinyin":"Nǐ de shǒujīhào shì duōshao?","name":"Số điện thoại, mua sắm và đi lại","pages":"35–44","pdfPages":"49–58","radicals":["口","女","子"],"assembly":["吃","奶"],"pairs":[["吃","哪"]],"sentence":["我想去超市买牛奶。","Wǒ xiǎng qù chāoshì mǎi niúnǎi.","Tôi muốn đi siêu thị mua sữa.","我想去超市買牛奶。"]}
);
hskCards.push(
{"h": "有", "p": "yǒu", "m": "có", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "有", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-6709"},
{"h": "多少", "p": "duōshao", "m": "bao nhiêu", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "多少", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l4-591a-5c11"},
{"h": "个", "p": "gè", "m": "lượng từ chung cho người và vật", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "個", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-4e2a"},
{"h": "哥哥", "p": "gēge", "m": "anh trai", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "哥哥", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l4-54e5-54e5"},
{"h": "呢", "p": "ne", "m": "còn… thì sao? (hỏi tiếp)", "pos": "Trợ từ", "category": "grammar", "bg": "#dededc", "traditional": "呢", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l4-5462-painted"},
{"h": "没有", "p": "méiyǒu", "m": "không có", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "沒有", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l4-6ca1-6709"},
{"h": "家", "p": "jiā", "m": "gia đình", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "家", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "宀", "image": "l4-5bb6", "senseId": "家-4"},
{"h": "几", "p": "jǐ", "m": "mấy; bao nhiêu", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "幾", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-51e0"},
{"h": "口", "p": "kǒu", "m": "lượng từ đếm người trong gia đình", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "口", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l4-53e3", "senseId": "口-4"},
{"h": "爸爸", "p": "bàba", "m": "ba; bố", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "爸爸", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "family-father"},
{"h": "妈妈", "p": "māma", "m": "mẹ", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "媽媽", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "family-mother"},
{"h": "妹妹", "p": "mèimei", "m": "em gái", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "妹妹", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l4-59b9-59b9"},
{"h": "和", "p": "hé", "m": "và", "pos": "Liên từ", "category": "grammar", "bg": "#dededc", "traditional": "和", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-548c"},
{"h": "儿子", "p": "érzi", "m": "con trai", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "兒子", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "family-son"},
{"h": "孩子", "p": "háizi", "m": "con; trẻ em", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "孩子", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "family-children"},
{"h": "女儿", "p": "nǚ’ér", "m": "con gái", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "女兒", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "family-daughter"},
{"h": "岁", "p": "suì", "m": "tuổi (đơn vị đếm tuổi)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "歲", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-5c81"},
{"h": "他", "p": "tā", "m": "anh ấy; cậu ấy", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "他", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "人", "image": "l4-4ed6"},
{"h": "今年", "p": "jīnnián", "m": "năm nay", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "今年", "lesson": 4, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l4-4eca-5e74"},
{"h": "多", "p": "duō", "m": "bao nhiêu; đến mức nào (多大)", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "多", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-591a"},
{"h": "大", "p": "dà", "m": "lớn; nhiều tuổi", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "大", "lesson": 4, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l4-5927"},
{"h": "今天", "p": "jīntiān", "m": "hôm nay", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "今天", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "approved-today"},
{"h": "号", "p": "hào", "m": "ngày (trong tháng)", "pos": "Lượng từ chỉ ngày tháng", "category": "time", "bg": "#dceef8", "traditional": "號", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-53f7"},
{"h": "月", "p": "yuè", "m": "tháng", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "月", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-6708"},
{"h": "日", "p": "rì", "m": "ngày (trong cách ghi ngày tháng)", "pos": "Lượng từ chỉ ngày tháng", "category": "time", "bg": "#dceef8", "traditional": "日", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-65e5", "senseId": "日-5"},
{"h": "星期", "p": "xīngqī", "m": "tuần", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "星期", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-661f-671f"},
{"h": "星期日", "p": "xīngqīrì", "m": "Chủ nhật", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "星期日", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-661f-671f-65e5"},
{"h": "星期天", "p": "xīngqītiān", "m": "Chủ nhật (cũng gọi là 星期日)", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "星期天", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-661f-671f-5929"},
{"h": "休息", "p": "xiūxi", "m": "nghỉ ngơi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "休息", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-4f11-606f"},
{"h": "会", "p": "huì", "m": "biết làm; có khả năng đã học được", "pos": "Động từ năng nguyện", "category": "verb", "bg": "#f8e7ad", "traditional": "會", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-4f1a"},
{"h": "做饭", "p": "zuò fàn", "m": "nấu cơm; nấu ăn", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "做飯", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-505a-996d"},
{"h": "做", "p": "zuò", "m": "làm; chế tạo", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "做", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "人", "image": "l5-505a"},
{"h": "面条儿", "p": "miàntiáor", "m": "mì sợi", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "麵條兒", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-9762-6761-513f"},
{"h": "饺子", "p": "jiǎozi", "m": "bánh chẻo; sủi cảo", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "餃子", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-997a-5b50"},
{"h": "一些", "p": "yìxiē", "m": "một ít; một số", "pos": "Cụm số lượng", "category": "number", "bg": "#317455", "traditional": "一些", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-4e00-4e9b"},
{"h": "菜", "p": "cài", "m": "món ăn", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "菜", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-83dc"},
{"h": "下班", "p": "xiàbān", "m": "tan làm", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "下班", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-4e0b-73ed"},
{"h": "新", "p": "xīn", "m": "mới", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "新", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-65b0"},
{"h": "电脑", "p": "diànnǎo", "m": "máy tính", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "電腦", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-7535-8111"},
{"h": "真", "p": "zhēn", "m": "thật; quả thật", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "真", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-771f"},
{"h": "好看", "p": "hǎokàn", "m": "đẹp; ưa nhìn", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "好看", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-597d-770b"},
{"h": "喜欢", "p": "xǐhuan", "m": "thích", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "喜歡", "lesson": 5, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l5-559c-6b22"},
{"h": "它", "p": "tā", "m": "nó (chỉ vật hoặc con vật)", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "它", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "宀", "image": "l5-5b83"},
{"h": "手机", "p": "shǒujī", "m": "điện thoại di động", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "手機", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-624b-673a"},
{"h": "电话", "p": "diànhuà", "m": "điện thoại; cuộc gọi", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "電話", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-7535-8bdd"},
{"h": "号", "p": "hào", "m": "số (trong số điện thoại)", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "號", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l6-53f7", "senseId": "号-6"},
{"h": "明天", "p": "míngtiān", "m": "ngày mai", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "明天", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "approved-tomorrow"},
{"h": "去", "p": "qù", "m": "đi; đi đến", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "去", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l6-53bb"},
{"h": "哪儿", "p": "nǎr", "m": "ở đâu; chỗ nào", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "哪兒", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-54ea-513f"},
{"h": "想", "p": "xiǎng", "m": "muốn; định làm gì", "pos": "Động từ năng nguyện", "category": "verb", "bg": "#f8e7ad", "traditional": "想", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "心", "image": "l6-60f3", "senseId": "想-6"},
{"h": "超市", "p": "chāoshì", "m": "siêu thị", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "超市", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-8d85-5e02"},
{"h": "买", "p": "mǎi", "m": "mua", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "買", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l6-4e70"},
{"h": "东西", "p": "dōngxi", "m": "đồ đạc; thứ; món đồ", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "東西", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-4e1c-897f"},
{"h": "些", "p": "xiē", "m": "một ít; một số (lượng từ)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "些", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l6-4e9b"},
{"h": "牛奶", "p": "niúnǎi", "m": "sữa bò", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "牛奶", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-725b-5976"},
{"h": "吃", "p": "chī", "m": "ăn", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "吃", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l6-5403", "senseId": "吃-6"},
{"h": "晚饭", "p": "wǎnfàn", "m": "bữa tối", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "晚飯", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-665a-996d"},
{"h": "那边", "p": "nàbiān", "m": "đằng kia", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "那邊", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-90a3-8fb9"},
{"h": "包子", "p": "bāozi", "m": "bánh bao", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "包子", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-5305-5b50"},
{"h": "非常", "p": "fēicháng", "m": "vô cùng; rất", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "非常", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-975e-5e38"},
{"h": "好吃", "p": "hǎochī", "m": "ngon", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "好吃", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-597d-5403"},
{"h": "米饭", "p": "mǐfàn", "m": "cơm", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "米飯", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-7c73-996d"},
{"h": "怎么", "p": "zěnme", "m": "thế nào; bằng cách nào", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "怎麼", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-600e-4e48"},
{"h": "坐", "p": "zuò", "m": "đi bằng; ngồi (phương tiện)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "坐", "lesson": 6, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l6-5750"},
{"h": "出租车", "p": "chūzūchē", "m": "taxi", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "出租車", "lesson": 6, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l6-51fa-79df-8f66"},
{"h": "西安饭店", "p": "Xī’ān Fàndiàn", "m": "nhà hàng Tây An", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "西安飯店", "lesson": 6, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l6-897f-5b89-996d-5e97"},
{"h": "妈", "p": "mā", "m": "mẹ", "componentImage": "family-mother", "traditional": "媽", "lesson": 4, "family": "女", "support": true, "hsk": true, "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "kind": "character"},
{"h": "妹", "p": "mèi", "m": "em gái", "traditional": "妹", "lesson": 4, "family": "女", "support": true, "hsk": true, "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "kind": "character"},
{"h": "休", "p": "xiū", "m": "nghỉ", "traditional": "休", "lesson": 5, "family": "人", "support": true, "hsk": true, "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "kind": "character"},
{"h": "奶", "p": "nǎi", "m": "sữa", "traditional": "奶", "lesson": 6, "family": "女", "support": true, "hsk": true, "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "kind": "character"}
);
function cardId(card){return card.senseId || card.h}

const componentReadings={
 "你": ["nǐ","bạn","你"],
 "好": ["hǎo","tốt; khỏe","好"],
 "大": ["dà","lớn"],
 "家": ["jiā","nhà"],
 "学": ["xué","học","學"],
 "生": ["shēng","người học trong 学生; sinh ra"],
 "老": ["lǎo","già; kính xưng trong 老师"],
 "师": ["shī","thầy","師"],
 "们": ["men","hậu tố số nhiều","們"],
 "谢": ["xiè","cảm ơn","謝"],
 "不": ["bù","không","不"],
 "客": ["kè","khách"],
 "气": ["qì","khí; hơi","氣"],
 "同": ["tóng","cùng"],
 "再": ["zài","lại"],
 "见": ["jiàn","gặp","見"],
 "请": ["qǐng","mời; xin","請"],
 "问": ["wèn","hỏi","問"],
 "什": ["shén","âm shén trong 什么 (cái gì)"],
 "么": ["me","thành phần trong 什么","麼"],
 "名": ["míng","tên"],
 "字": ["zì","chữ"],
 "对": ["duì","đúng; đối với","對"],
 "起": ["qǐ","dậy; lên"],
 "没": ["méi","không","沒"],
 "关": ["guān","liên quan; đóng","關"],
 "系": ["xì","liên hệ; gắn kết","係"],
 "事": ["shì","việc"],
 "女": ["nǚ","nữ","女"],
 "朋": ["péng","bạn (trong 朋友)"],
 "友": ["yǒu","bạn"],
 "姐": ["jiě","chị"],
 "工": ["gōng","công; việc"],
 "作": ["zuò","làm"],
 "我": ["wǒ","tôi","我"],
 "中": ["zhōng","giữa; Trung"],
 "国": ["guó","nước; quốc gia","國"],
 "法": ["fǎ","pháp; chỉ nước Pháp trong 法国"],
 "文": ["wén","văn; ngôn ngữ"],
 "泰": ["tài","Thái (trong 泰国)"],
 "多": ["duō","bao nhiêu; đến mức nào (多大)","多"],
 "少": ["shǎo","ít"],
 "哥": ["gē","anh trai"],
 "有": ["yǒu","có","有"],
 "爸": ["bà","ba"],
 "妈": ["mā","mẹ","媽"],
 "妹": ["mèi","em gái"],
 "儿": ["ér","con; cũng làm đuôi uốn lưỡi -r","兒"],
 "子": ["zǐ","con; đọc nhẹ zi khi làm hậu tố"],
 "孩": ["hái","trẻ"],
 "今": ["jīn","nay"],
 "年": ["nián","năm"],
 "天": ["tiān","ngày; trời"],
 "星": ["xīng","sao"],
 "期": ["qī","kỳ; thời hạn"],
 "日": ["rì","ngày (trong cách ghi ngày tháng)","日"],
 "休": ["xiū","nghỉ"],
 "息": ["xī","nghỉ; hơi thở"],
 "做": ["zuò","làm; chế tạo","做"],
 "饭": ["fàn","cơm; bữa ăn","飯"],
 "面": ["miàn","mì; bột mì","麵"],
 "条": ["tiáo","sợi; dải","條"],
 "饺": ["jiǎo","bánh chẻo","餃"],
 "一": ["yī","một"],
 "些": ["xiē","một ít; một số (lượng từ)","些"],
 "下": ["xià","xuống; kết thúc"],
 "班": ["bān","ca làm","班","l5-4e0b-73ed"],
 "电": ["diàn","điện","電"],
 "脑": ["nǎo","não","腦"],
 "看": ["kàn","nhìn"],
 "喜": ["xǐ","vui; thích"],
 "欢": ["huān","vui","歡"],
 "手": ["shǒu","tay"],
 "机": ["jī","máy","機"],
 "话": ["huà","lời nói","話"],
 "明": ["míng","sáng; kế tiếp"],
 "哪": ["nǎ","nào","哪"],
 "超": ["chāo","vượt"],
 "市": ["shì","chợ; thành phố"],
 "东": ["dōng","đông","東"],
 "西": ["xī","tây; đọc nhẹ xi trong 东西"],
 "牛": ["niú","bò"],
 "奶": ["nǎi","sữa"],
 "晚": ["wǎn","tối"],
 "那": ["nà","kia"],
 "边": ["biān","phía; bên","邊"],
 "包": ["bāo","gói"],
 "非": ["fēi","phi; ngoài"],
 "常": ["cháng","thường"],
 "吃": ["chī","ăn","吃"],
 "米": ["mǐ","gạo"],
 "怎": ["zěn","thế nào"],
 "出": ["chū","ra"],
 "租": ["zū","thuê"],
 "车": ["chē","xe","車"],
 "安": ["ān","yên"],
 "店": ["diàn","cửa hàng"]
};
hskLessons.push(
{"id":7,"title":"我晚上六点半下班","pinyin":"Wǒ wǎnshang liù diǎn bàn xiàbān","name":"Giờ giấc và lịch sinh hoạt","pages":"45–53","pdfPages":"59–67","radicals":["口","言","宀"],"assembly":["吧","呢","课"],"pairs":[["吧","呢"]],"sentence":["我们下午三点见吧！","Wǒmen xiàwǔ sān diǎn jiàn ba!","Ba giờ chiều mình gặp nhau nha!","我們下午三點見吧！"]},
{"id":8,"name":"Vị trí, nơi làm việc và hẹn gặp","title":"我爸爸也在医院工作","pinyin":"Wǒ bàba yě zài yīyuàn gōngzuò","pages":"54–60","pdfPages":"68–74","radicals":["口","水","木"],"assembly":["校","漂"],"pairs":[["校","桌"]],"sentence":["我爸爸也在医院工作。","Wǒ bàba yě zài yīyuàn gōngzuò.","Ba tôi cũng làm việc ở bệnh viện.","我爸爸也在醫院工作。"]},
{"id":9,"title":"我明天上午在学校学习","pinyin":"Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí","name":"Vị trí, học tập và giải trí","pages":"61–69","pdfPages":"75–83","radicals":["口","木","人"],"assembly":["唱","和","做"],"pairs":[["唱","和"]],"sentence":["我明天上午在学校学习。","Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.","Sáng mai tôi học ở trường.","我明天上午在學校學習。"]}
);
hskCards.push(
{"h": "现在", "p": "xiànzài", "m": "bây giờ", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "現在", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-73b0-5728", "senseId": "现在-7", "example": "现在几点？"},
{"h": "点", "p": "diǎn", "m": "giờ (khi nói mấy giờ)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "點", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-70b9", "senseId": "点-7", "example": "现在几点？"},
{"h": "早上", "p": "zǎoshang", "m": "sáng sớm", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "早上", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-65e9-4e0a", "senseId": "早上-7", "example": "妈妈早上七点去上班。"},
{"h": "上午", "p": "shàngwǔ", "m": "buổi sáng (trước trưa)", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "上午", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-4e0a-5348", "senseId": "上午-7", "example": "现在是上午九点十分。"},
{"h": "分", "p": "fēn", "m": "phút (khi đọc giờ)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "分", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-5206", "senseId": "分-7", "example": "现在是上午九点十分。"},
{"h": "课", "p": "kè", "m": "tiết học; bài học", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "課", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "言", "image": "l7-8bfe", "senseId": "课-7", "example": "我们下午有课。"},
{"h": "下午", "p": "xiàwǔ", "m": "buổi chiều", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "下午", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-4e0b-5348", "senseId": "下午-7", "example": "我们下午三点见吧！"},
{"h": "见", "p": "jiàn", "m": "gặp", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "見", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-89c1", "senseId": "见-7", "example": "我们下午三点见吧！"},
{"h": "吧", "p": "ba", "m": "nhé (gợi ý, rủ rê)", "pos": "Trợ từ ngữ khí", "category": "grammar", "bg": "#dededc", "traditional": "吧", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l7-5427", "senseId": "吧-7", "example": "我们下午三点见吧！"},
{"h": "电影院", "p": "diànyǐngyuàn", "m": "rạp chiếu phim", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "電影院", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-7535-5f71-9662", "senseId": "电影院-7", "example": "我想去电影院看电影。"},
{"h": "看", "p": "kàn", "m": "xem", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "看", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-7535-5f71", "senseId": "看-7", "exampleWord": "看电影", "example": "我想去电影院看电影。"},
{"h": "电影", "p": "diànyǐng", "m": "phim", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "電影", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-7535-5f71", "senseId": "电影-7", "example": "我想去电影院看电影。"},
{"h": "事", "p": "shì", "m": "việc; chuyện", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "事", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-4e8b-painted", "senseId": "事-7", "example": "我下午有事。"},
{"h": "上课", "p": "shàngkè", "m": "vào học; học trên lớp", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "上課", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-4e0a-8bfe", "senseId": "上课-7", "example": "她在上课呢。"},
{"h": "呢", "p": "ne", "m": "đấy; cơ (cuối câu trần thuật, nhấn mạnh hoặc làm rõ sự việc; không luôn chỉ đang diễn ra)", "pos": "Trợ từ ngữ khí", "category": "grammar", "bg": "#dededc", "traditional": "呢", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "context-class-ongoing", "senseId": "呢-7", "example": "她在上课呢。", "exampleWord": "上课呢"},
{"h": "半", "p": "bàn", "m": "một nửa; rưỡi", "pos": "Số từ", "category": "number", "bg": "#317455", "traditional": "半", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-534a", "senseId": "半-7", "example": "我们十点半下课。"},
{"h": "下课", "p": "xiàkè", "m": "tan học; hết tiết", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "下課", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-4e0b-8bfe", "senseId": "下课-7", "example": "我们十点半下课。"},
{"h": "在", "p": "zài", "m": "ở; có mặt tại", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "在", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-at-home", "senseId": "在-7", "example": "我在家里。", "exampleWord": "在家里"},
{"h": "家", "p": "jiā", "m": "nhà; chỗ ở", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "家", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "宀", "image": "l7-5bb6", "senseId": "家-7", "example": "我在家里。"},
{"h": "里", "p": "li / lǐ", "m": "bên trong; thường đọc nhẹ li sau danh từ (家里), đọc lǐ trong 里边", "pos": "Danh từ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "裡", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-91cc", "senseId": "里-7", "example": "我在家里。"},
{"h": "晚上", "p": "wǎnshang", "m": "buổi tối", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "晚上", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-665a-4e0a", "senseId": "晚上-7", "example": "爸爸晚上在医院上班。"},
{"h": "医院", "p": "yīyuàn", "m": "bệnh viện", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "醫院", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-533b-9662", "senseId": "医院-7", "example": "爸爸晚上在医院上班。"},
{"h":"班","p":"bān","m":"lớp học (nhóm học sinh)","pos":"Danh từ","category":"noun","bg":"#fae4e7","traditional":"班","lesson":7,"hsk":true,"kind":"character","proper":false,"family":"","image":"context-class-ongoing","distinctComponentSense":true,"senseId":"班-class-7","example":"我们班有十个学生。"},
{"h": "上班", "p": "shàngbān", "m": "đi làm; vào ca", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "上班", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-4e0a-73ed", "senseId": "上班-7", "example": "妈妈早上七点去上班。"},
{"h": "店", "p": "diàn", "m": "cửa hàng; tiệm", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "店", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-5e97", "senseId": "店-7", "example": "这家店有菜。"},
{"h": "菜", "p": "cài", "m": "rau; rau xanh", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "菜", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-83dc", "senseId": "菜-7", "example": "这家店有菜。"},
{"h": "分钟", "p": "fēnzhōng", "m": "phút (đơn vị đo khoảng thời gian)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "分鐘", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-5206-949f", "senseId": "分钟-7", "example": "十分钟后见！"},
{"h": "后", "p": "hòu", "m": "sau; sau đó", "pos": "Danh từ phương vị (chỉ thời gian)", "category": "time", "bg": "#dceef8", "traditional": "後", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-540e", "senseId": "后-7", "example": "十分钟后见！"},
{"h": "房间", "p": "fángjiān", "m": "căn phòng", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "房間", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-623f-95f4", "senseId": "房间-8", "example": "房间外有一只小猫。"},
{"h": "外", "p": "wài", "m": "bên ngoài", "pos": "Danh từ chỉ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "外", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-5916", "senseId": "外-8", "example": "房间外有一只小猫。"},
{"h": "只", "p": "zhī", "m": "con (lượng từ đếm động vật)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "隻", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l8-53ea", "senseId": "只-8", "example": "房间外有一只小猫。"},
{"h": "小", "p": "xiǎo", "m": "nhỏ, bé", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "小", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-5c0f", "senseId": "小-8", "example": "房间外有一只小猫。"},
{"h": "猫", "p": "māo", "m": "con mèo", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "貓", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-732b", "senseId": "猫-8", "example": "你的猫很漂亮。"},
{"h": "没", "p": "méi", "m": "chưa, đã không (phủ định hành động)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "沒", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "水", "image": "l8-6ca1", "senseId": "没-8", "example": "我没看见桌子下的小猫。"},
{"h": "看见", "p": "kànjiàn", "m": "nhìn thấy", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "看見", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "context-see-cat", "senseId": "看见-8", "example": "我看见桌子下的小猫了。", "exampleWord": "看见小猫"},
{"h": "桌子", "p": "zhuōzi", "m": "cái bàn", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "桌子", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-684c-5b50", "senseId": "桌子-8", "example": "我没看见桌子下的小猫。"},
{"h": "下", "p": "xià", "m": "phía dưới", "pos": "Danh từ chỉ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "下", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-4e0b", "senseId": "下-8", "example": "我没看见桌子下的小猫。"},
{"h": "漂亮", "p": "piàoliang", "m": "đẹp, xinh", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "漂亮", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-6f02-4eae", "senseId": "漂亮-8", "example": "你的猫很漂亮。"},
{"h": "在", "p": "zài", "m": "ở, tại (giới thiệu nơi làm việc gì)", "pos": "Giới từ", "category": "grammar", "bg": "#dededc", "traditional": "在", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "zai-location", "senseId": "在-8", "example": "我在学校吃午饭。", "exampleWord": "在学校"},
{"h": "学校", "p": "xuéxiào", "m": "trường học", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "學校", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-5b66-6821", "senseId": "学校-8", "example": "我在学校吃午饭。"},
{"h": "书店", "p": "shūdiàn", "m": "nhà sách", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "書店", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-4e66-5e97", "senseId": "书店-8", "example": "我们在书店前见。"},
{"h": "前", "p": "qián", "m": "phía trước", "pos": "Danh từ chỉ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "前", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-524d", "senseId": "前-8", "example": "我们在书店前见。"},
{"h": "能", "p": "néng", "m": "có thể, có khả năng", "pos": "Động từ năng nguyện", "category": "verb", "bg": "#f8e7ad", "traditional": "能", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "approved-able", "senseId": "能-8", "example": "你下午两点能到吗？"},
{"h": "到", "p": "dào", "m": "đến, tới nơi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "到", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-5230", "senseId": "到-8", "example": "你下午两点能到吗？"},
{"h": "午饭", "p": "wǔfàn", "m": "bữa trưa", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "午飯", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-5348-996d", "senseId": "午饭-8", "example": "我在学校吃午饭。"},
{"h": "饭", "p": "fàn", "m": "bữa ăn, cơm", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "飯", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-996d", "senseId": "饭-8", "example": "你吃饭了吗？"},
{"h": "大", "p": "dà", "m": "to, lớn (kích thước)", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "大", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-5927", "senseId": "大-8", "example": "这家医院很大，病人很多。"},
{"h": "病人", "p": "bìngrén", "m": "người bệnh", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "病人", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-75c5-4eba", "senseId": "病人-8", "example": "这家医院很大，病人很多。"},
{"h": "多", "p": "duō", "m": "nhiều, đông", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "多", "lesson": 8, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l8-591a", "senseId": "多-8", "example": "这家医院很大，病人很多。"},
{"h": "医生", "p": "yīshēng", "m": "bác sĩ", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "醫生", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-533b-751f", "senseId": "医生-8", "example": "胡医生在医院工作。"},
{"h": "工作", "p": "gōngzuò", "m": "làm việc", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "工作", "lesson": 8, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l8-5de5-4f5c", "senseId": "工作-8", "example": "胡医生在医院工作。"},
{"h": "胡医生", "p": "Hú yīshēng", "m": "bác sĩ Hồ", "pos": "Danh xưng có họ riêng", "category": "people", "bg": "#f4b6c3", "traditional": "胡醫生", "lesson": 8, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l8-80e1-533b-751f", "senseId": "胡医生-8", "example": "胡医生在医院工作。"},
{"h": "前边", "p": "qiánbian", "m": "phía trước", "pos": "Danh từ chỉ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "前邊", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-524d-8fb9", "senseId": "前边-9", "example": "学校前边有一家饭店。"},
{"h": "边", "p": "bian / biān", "m": "mép, cạnh (danh từ biān); hậu tố chỉ phía, nơi chốn đọc nhẹ bian (前边、外边)", "pos": "Hậu tố / danh từ", "category": "grammar", "bg": "#dededc", "traditional": "邊", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-table-edge", "senseId": "边-9", "example": "苹果在桌子边。", "exampleWord": "桌子边"},
{"h": "家", "p": "jiā", "m": "lượng từ đếm cửa hàng, doanh nghiệp hoặc hộ gia đình", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "家", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "宀", "image": "l9-5bb6", "senseId": "家-9", "example": "学校前边有一家饭店。"},
{"h": "那个", "p": "nàge", "m": "cái kia; người kia", "pos": "Đại từ chỉ thị", "category": "people", "bg": "#f4b6c3", "traditional": "那個", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-90a3-4e2a", "senseId": "那个-9", "example": "那个学生是我的朋友。"},
{"h": "外边", "p": "wàibian", "m": "bên ngoài", "pos": "Danh từ chỉ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "外邊", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-5916-8fb9", "senseId": "外边-9", "example": "小狗在外边玩。"},
{"h": "椅子", "p": "yǐzi", "m": "cái ghế", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "椅子", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-6905-5b50", "senseId": "椅子-9", "example": "椅子上有两本书。"},
{"h": "上", "p": "shang / shàng", "m": "trên (sau danh từ thường đọc nhẹ); phía trên", "pos": "Danh từ chỉ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "上", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-books-on-chair", "senseId": "上-9", "example": "椅子上有两本书。", "exampleWord": "椅子上"},
{"h": "本", "p": "běn", "m": "cuốn, quyển (đếm sách)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "本", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "木", "image": "l9-672c", "senseId": "本-9", "example": "椅子上有两本书。"},
{"h": "书", "p": "shū", "m": "sách", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "書", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l9-4e66", "senseId": "书-9", "example": "椅子上有两本书。"},
{"h": "那", "p": "nà", "m": "kia; đó", "pos": "Đại từ chỉ thị", "category": "people", "bg": "#f4b6c3", "traditional": "那", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-that-book", "senseId": "那-9", "example": "那是我的第三本书。", "exampleWord": "那本书"},
{"h": "第", "p": "dì", "m": "thứ… (đặt trước số để chỉ thứ tự)", "pos": "Tiền tố chỉ thứ tự", "category": "grammar", "bg": "#dededc", "traditional": "第", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l9-7b2c", "senseId": "第-9", "example": "那是我的第三本书。"},
{"h": "学习", "p": "xuéxí", "m": "học; học tập", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "學習", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-5b66-4e60", "senseId": "学习-9", "example": "明天我和朋友在学校学习。"},
{"h": "做", "p": "zuò", "m": "làm (một việc hoặc hoạt động)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "做", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "人", "image": "l9-505a", "senseId": "做-9", "example": "你白天做什么？"},
{"h": "白天", "p": "báitiān", "m": "ban ngày", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "白天", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-767d-5929", "senseId": "白天-9", "example": "你白天做什么？"},
{"h": "读书", "p": "dúshū", "m": "đọc sách", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "讀書", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-8bfb-4e66", "senseId": "读书-9", "example": "我白天读书，晚上看电视。"},
{"h": "和", "p": "hé", "m": "cùng với (chỉ người cùng thực hiện hành động)", "pos": "Giới từ", "category": "grammar", "bg": "#dededc", "traditional": "和", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l9-548c", "senseId": "和-9", "example": "明天我和朋友在学校学习。"},
{"h": "朋友", "p": "péngyou", "m": "bạn bè; người bạn", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "朋友", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-670b-53cb", "senseId": "朋友-9", "example": "明天我和朋友在学校学习。"},
{"h": "唱", "p": "chàng", "m": "hát", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "唱", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l9-5531", "senseId": "唱-9", "example": "你唱的歌很好听。"},
{"h": "歌", "p": "gē", "m": "bài hát", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "歌", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l9-6b4c", "senseId": "歌-9", "example": "你唱的歌很好听。"},
{"h": "好听", "p": "hǎotīng", "m": "hay, êm tai (âm thanh hoặc giọng hát)", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "好聽", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-597d-542c", "senseId": "好听-9", "example": "你唱的歌很好听。"},
{"h": "电视", "p": "diànshì", "m": "ti vi; truyền hình", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "電視", "lesson": 9, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l9-7535-89c6", "senseId": "电视-9", "example": "我白天读书，晚上看电视。"},
{"h": "狗", "p": "gǒu", "m": "chó", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "狗", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l9-72d7", "senseId": "狗-9", "example": "小狗在外边玩。"},
{"h": "玩", "p": "wán", "m": "chơi; vui chơi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "玩", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l9-73a9", "senseId": "玩-9", "example": "小狗在外边玩。"}
);
const lessonReadings = {"7": {"现": ["xiàn", "hiện tại; hiện ra", "現"], "在": ["zài", "ở; hiện có"], "早": ["zǎo", "sớm"], "上": ["shàng", "trên; lên; bắt đầu"], "午": ["wǔ", "trưa"], "下": ["xià", "dưới; xuống; kết thúc"], "电": ["diàn", "điện", "電"], "影": ["yǐng", "bóng; hình ảnh"], "院": ["yuàn", "viện; cơ sở"], "课": ["kè", "tiết học", "課"], "晚": ["wǎn", "muộn; tối"], "医": ["yī", "y; chữa bệnh", "醫"], "班": ["bān", "ca làm", "班", "part-73ed"], "分": ["fēn", "phút"], "钟": ["zhōng", "đồng hồ", "鐘"]}, "8": {"房": ["fáng", "nhà, phòng"], "间": ["jiān", "gian, phòng", "間"], "看": ["kàn", "nhìn", "看", "l8-770b-89c1"], "见": ["jiàn", "thấy, gặp", "見"], "桌": ["zhuō", "bàn"], "子": ["zǐ", "con; trong 桌子 đọc nhẹ zi"], "漂": ["piào", "âm piào trong 漂亮 (đẹp)"], "亮": ["liàng", "sáng; trong 漂亮 đọc nhẹ liang"], "学": ["xué", "học", "學"], "校": ["xiào", "trường"], "书": ["shū", "sách", "書"], "店": ["diàn", "cửa hàng"], "午": ["wǔ", "buổi trưa"], "饭": ["fàn", "cơm, bữa ăn", "飯"], "病": ["bìng", "bệnh"], "人": ["rén", "người"], "医": ["yī", "y, chữa bệnh", "醫"], "生": ["shēng", "sinh; chữ thứ hai trong 医生 (bác sĩ)"], "工": ["gōng", "công, việc"], "作": ["zuò", "làm"], "胡": ["hú", "họ Hồ"]}, "9": {"前": ["qián", "phía trước"], "边": ["biān", "cạnh, mép; đọc nhẹ trong 前边 và 外边", "邊"], "那": ["nà", "kia"], "个": ["gè", "lượng từ chung", "個"], "外": ["wài", "ngoài"], "椅": ["yǐ", "ghế"], "子": ["zǐ", "con; hậu tố đọc nhẹ trong 椅子"], "学": ["xué", "học", "學"], "习": ["xí", "luyện tập", "習"], "白": ["bái", "trắng; chỉ ban ngày trong 白天"], "天": ["tiān", "trời; ngày"], "读": ["dú", "đọc", "讀"], "书": ["shū", "sách", "書"], "朋": ["péng", "bạn"], "友": ["yǒu", "bạn"], "好": ["hǎo", "tốt; hay"], "听": ["tīng", "nghe", "聽"], "电": ["diàn", "điện", "電"], "视": ["shì", "nhìn", "視"]}};
const componentFamilies = {"校": "木", "桌": "木", "漂": "水"};
hskLessons.push(
{"id":10,"title":"这儿的苹果真便宜！","pinyin":"Zhèr de píngguǒ zhēn piányi!","name":"Mua sắm, hỏi giá và chọn quần áo","pages":"70–77","pdfPages":"84–91","radicals":["木","人","女"],"assembly":["杯","件","男"],"pairs":[["杯","样"]],"sentence":["这儿的苹果真便宜！","Zhèr de píngguǒ zhēn piányi!","Táo ở đây rẻ thiệt!","這兒的蘋果真便宜！"]},
{"id":11,"name":"Đang làm gì và định làm gì","title":"我读大学呢","pinyin":"Wǒ dú dàxué ne","pages":"78–85","pdfPages":"92–99","radicals":["言","口","子"],"assembly":["找","说"],"pairs":[["读","说"]],"sentence":["我读大学呢。","Wǒ dú dàxué ne.","Tôi đang học đại học.","我讀大學呢。"]},
{"id":12,"title":"昨天下雪了","pinyin":"Zuótiān xià xuě le","name":"Thời tiết và sức khỏe","pages":"86–94","pdfPages":"100–108","radicals":["雨","口","囗"],"assembly":["喝","冷"],"pairs":[["雨","雪"]],"sentence":["昨天下雪了。","Zuótiān xià xuě le.","Hôm qua trời có tuyết rơi.","昨天下雪了。"]}
);
hskCards.push(
{"h": "杯子", "p": "bēizi", "m": "cái cốc; cái ly", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "杯子", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-676f-5b50", "senseId": "杯子-10", "example": "这个杯子是我的。"},
{"h": "售货员", "p": "shòuhuòyuán", "m": "nhân viên bán hàng", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "售貨員", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-552e-8d27-5458", "senseId": "售货员-10", "example": "她是商店的售货员。"},
{"h": "这边", "p": "zhèbiān", "m": "phía này; bên này", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "這邊", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-8fd9-8fb9", "senseId": "这边-10", "example": "请来这边看。"},
{"h": "钱", "p": "qián", "m": "tiền", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "錢", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-94b1", "senseId": "钱-10", "example": "你有多少钱？"},
{"h": "这些", "p": "zhèxiē", "m": "những … này", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "這些", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-8fd9-4e9b", "senseId": "这些-10", "example": "这些杯子很好看。"},
{"h": "块", "p": "kuài", "m": "đồng; tệ (cách nói thường ngày của 元)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "塊", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-5757", "senseId": "块-10", "example": "这个苹果三块钱。"},
{"h": "那些", "p": "nàxiē", "m": "những … kia", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "那些", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "context-those-clothes", "senseId": "那些-10", "example": "那些衣服是谁的？", "exampleWord": "那些衣服"},
{"h": "这儿", "p": "zhèr", "m": "ở đây; chỗ này", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "這兒", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-8fd9-513f", "senseId": "这儿-10", "example": "我在这儿。"},
{"h": "水果", "p": "shuǐguǒ", "m": "trái cây", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "水果", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-6c34-679c", "senseId": "水果-10", "example": "你喜欢吃什么水果？"},
{"h": "少", "p": "shǎo", "m": "ít", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "少", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-5c11", "senseId": "少-10", "example": "今天店里的人很少。"},
{"h": "斤", "p": "jīn", "m": "cân Trung Quốc (500 g ở Trung Quốc đại lục)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "斤", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-65a4", "senseId": "斤-10", "example": "我要两斤苹果。"},
{"h": "苹果", "p": "píngguǒ", "m": "quả táo", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "蘋果", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-82f9-679c", "senseId": "苹果-10", "example": "我想吃一个苹果。"},
{"h": "便宜", "p": "piányi", "m": "rẻ; vừa túi tiền", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "便宜", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-4fbf-5b9c", "senseId": "便宜-10", "example": "这儿的水果很便宜。"},
{"h": "商店", "p": "shāngdiàn", "m": "cửa hàng", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "商店", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-5546-5e97", "senseId": "商店-10", "example": "学校前边有一家商店。"},
{"h": "衣服", "p": "yīfu", "m": "quần áo", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "衣服", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-8863-670d", "senseId": "衣服-10", "example": "我想买衣服。"},
{"h": "件", "p": "jiàn", "m": "lượng từ đếm từng món quần áo", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "件", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "人", "image": "l10-4ef6", "senseId": "件-10", "example": "她买了两件衣服。"},
{"h": "元", "p": "yuán", "m": "nhân dân tệ (đơn vị tiền)", "pos": "Lượng từ", "category": "measure", "bg": "#dcebbd", "traditional": "元", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-5143", "senseId": "元-10", "example": "这个杯子十元。"},
{"h": "怎么样", "p": "zěnmeyàng", "m": "thế nào? (hỏi nhận xét, tình hình)", "pos": "Đại từ nghi vấn", "category": "people", "bg": "#f4b6c3", "traditional": "怎麼樣", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-600e-4e48-6837", "senseId": "怎么样-10", "example": "你觉得这件衣服怎么样？"},
{"h": "贵", "p": "guì", "m": "đắt; mắc", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "貴", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-8d35", "senseId": "贵-10", "example": "那个杯子太贵了。"},
{"h": "穿", "p": "chuān", "m": "mặc (quần áo)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "穿", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "穴", "image": "l10-7a7f", "senseId": "穿-10", "example": "我今天穿新衣服。"},
{"h": "女", "p": "nǚ", "m": "nữ; thuộc giới nữ", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "女", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "女", "image": "l10-5973", "senseId": "女-10", "example": "她是一位女老师。"},
{"h": "男", "p": "nán", "m": "nam; thuộc giới nam", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "男", "lesson": 10, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l10-7537", "senseId": "男-10", "example": "那位男老师姓王。"},
{"h": "那儿", "p": "nàr", "m": "ở đó; chỗ kia", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "那兒", "lesson": 10, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l10-90a3-513f", "senseId": "那儿-10", "example": "我的杯子在那儿。"},
{"h": "时候", "p": "shíhou", "m": "lúc, thời điểm", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "時候", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-65f6-5019", "senseId": "时候-11", "example": "你什么时候去饭店？"},
{"h": "饭店", "p": "fàndiàn", "m": "nhà hàng, quán ăn", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "飯店", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-996d-5e97", "senseId": "饭店-11", "example": "你什么时候去饭店？"},
{"h": "知道", "p": "zhīdào", "m": "biết (một thông tin)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "知道", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-77e5-9053", "senseId": "知道-11", "example": "你知不知道那家饭店在哪里？"},
{"h": "正在", "p": "zhèngzài", "m": "đang (việc đang diễn ra)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "正在", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "zhengzai-braiding", "senseId": "正在-11", "example": "爸爸正在找车。"},
{"h": "找", "p": "zhǎo", "m": "tìm, kiếm", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "找", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "手", "image": "l11-627e", "senseId": "找-11", "example": "爸爸正在找车。"},
{"h": "开车", "p": "kāichē", "m": "lái xe", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "開車", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-5f00-8f66", "senseId": "开车-11", "example": "我在开车呢。"},
{"h": "车", "p": "chē", "m": "xe, phương tiện có bánh", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "車", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l11-8f66", "senseId": "车-11", "example": "爸爸正在找车。"},
{"h": "在", "p": "zài", "m": "đang (đứng trước hành động)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "在", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l11-5f00-8f66", "senseId": "在-11", "example": "我在开车呢。", "exampleWord": "在开车"},
{"h": "读", "p": "dú", "m": "theo học (một cấp học)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "讀", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "言", "image": "l11-8bfb", "senseId": "读-11", "example": "我读大学呢。"},
{"h": "大学", "p": "dàxué", "m": "trường đại học", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "大學", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-5927-5b66", "senseId": "大学-11", "example": "我读大学呢。"},
{"h": "大学生", "p": "dàxuéshēng", "m": "sinh viên đại học", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "大學生", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-5927-5b66-751f", "senseId": "大学生-11", "example": "姐姐是大学生，她在大学学医。"},
{"h": "学", "p": "xué", "m": "học", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "學", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "子", "image": "l11-5b66", "senseId": "学-11", "example": "姐姐是大学生，她在大学学医。"},
{"h": "医", "p": "yī", "m": "ngành y, y học", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "醫", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l11-533b", "senseId": "医-11", "example": "姐姐是大学生，她在大学学医。"},
{"h": "弟弟", "p": "dìdi", "m": "em trai", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "弟弟", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-5f1f-5f1f", "senseId": "弟弟-11", "example": "弟弟起床了没有？"},
{"h": "起床", "p": "qǐchuáng", "m": "thức dậy, ra khỏi giường", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "起床", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-8d77-5e8a", "senseId": "起床-11", "example": "弟弟起床了没有？"},
{"h": "睡觉", "p": "shuìjiào", "m": "ngủ, đi ngủ", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "睡覺", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-7761-89c9", "senseId": "睡觉-11", "example": "他没起床，还在睡觉呢。"},
{"h": "睡", "p": "shuì", "m": "ngủ", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "睡", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "目", "image": "l11-7761-89c9", "senseId": "睡-11", "example": "弟弟每天九点睡。", "exampleWord": "九点睡"},
{"h": "那里", "p": "nàlǐ", "m": "ở đó, chỗ kia", "pos": "Đại từ chỉ nơi chốn", "category": "people", "bg": "#f4b6c3", "traditional": "那裡", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-90a3-91cc", "senseId": "那里-11", "example": "我昨天去那里了。"},
{"h": "哪里", "p": "nǎlǐ", "m": "ở đâu, chỗ nào", "pos": "Đại từ nghi vấn", "category": "people", "bg": "#f4b6c3", "traditional": "哪裡", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-54ea-91cc", "senseId": "哪里-11", "example": "你知不知道那家饭店在哪里？"},
{"h": "昨天", "p": "zuótiān", "m": "hôm qua", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "昨天", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "approved-yesterday", "senseId": "昨天-11", "example": "我昨天去那里了。"},
{"h": "问", "p": "wèn", "m": "hỏi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "問", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l11-95ee", "senseId": "问-11", "example": "你问谁？"},
{"h": "对", "p": "duì", "m": "với, hướng về (người nghe)", "pos": "Giới từ", "category": "grammar", "bg": "#dededc", "traditional": "對", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l11-5bf9", "senseId": "对-11", "example": "他对我说：「我今天要和小朋友玩。」"},
{"h": "说", "p": "shuō", "m": "nói", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "說", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "言", "image": "l11-8bf4", "senseId": "说-11", "example": "他对我说：「我今天要和小朋友玩。」"},
{"h": "要", "p": "yào", "m": "muốn, định làm", "pos": "Động từ năng nguyện", "category": "verb", "bg": "#f8e7ad", "traditional": "要", "lesson": 11, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l11-8981", "senseId": "要-11", "example": "他对我说：「我今天要和小朋友玩。」"},
{"h": "小朋友", "p": "xiǎopéngyǒu", "m": "trẻ nhỏ, bạn nhỏ", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "小朋友", "lesson": 11, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l11-5c0f-670b-53cb", "senseId": "小朋友-11", "example": "他对我说：「我今天要和小朋友玩。」"},
{"h": "天气", "p": "tiānqì", "m": "thời tiết", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "天氣", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-5929-6c14", "senseId": "天气-12", "example": "这里的天气怎么样？"},
{"h": "这里", "p": "zhèlǐ", "m": "ở đây; chỗ này", "pos": "Đại từ chỉ thị (nơi chốn)", "category": "people", "bg": "#f4b6c3", "traditional": "這裡", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-8fd9-91cc", "senseId": "这里-12", "example": "这里的天气怎么样？"},
{"h": "天", "p": "tiān", "m": "trời; thời tiết", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "天", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-5929", "senseId": "天-12", "example": "天冷了。", "coverageId": "天-12"},
{"h": "下雨", "p": "xià yǔ", "m": "trời mưa; mưa rơi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "下雨", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-4e0b-96e8", "senseId": "下雨-12", "example": "下雨了！"},
{"h": "了", "p": "le", "m": "rồi (báo tình hình đã thay đổi)", "pos": "Trợ từ ngữ khí", "category": "grammar", "bg": "#dededc", "traditional": "了", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-4e86-arrow", "senseId": "了-12", "example": "下雨了！", "exampleWord": "下雨了"},
{"h": "雨", "p": "yǔ", "m": "mưa; nước mưa", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "雨", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "雨", "image": "l12-96e8", "senseId": "雨-12", "example": "今天的雨很大。"},
{"h": "有点儿", "p": "yǒudiǎnr", "m": "hơi; có phần (đứng trước từ chỉ trạng thái)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "有點兒", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-6709-70b9-513f", "senseId": "有点儿-12", "example": "我觉得有点儿冷。"},
{"h": "觉得", "p": "juéde", "m": "cảm thấy; thấy rằng", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "覺得", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-89c9-5f97", "senseId": "觉得-12", "example": "我觉得有点儿冷。"},
{"h": "冷", "p": "lěng", "m": "lạnh", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "冷", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "冫", "image": "l12-51b7", "senseId": "冷-12", "example": "我觉得有点儿冷。"},
{"h": "下", "p": "xià", "m": "rơi; đổ xuống (mưa, tuyết)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "下", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-4e0b", "senseId": "下-12", "example": "昨天没下雪。"},
{"h": "雪", "p": "xuě", "m": "tuyết", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "雪", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "雨", "image": "l12-96ea", "senseId": "雪-12", "example": "昨天没下雪。"},
{"h": "来", "p": "lái", "m": "đến; tới", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "來", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-6765", "senseId": "来-12", "example": "你明天来公司吗？"},
{"h": "公司", "p": "gōngsī", "m": "công ty", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "公司", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-516c-53f8", "senseId": "公司-12", "example": "你明天来公司吗？"},
{"h": "生病", "p": "shēngbìng", "m": "bị bệnh; đổ bệnh", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "生病", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-751f-75c5", "senseId": "生病-12", "example": "哥哥生病了，要去医院看病。"},
{"h": "看病", "p": "kànbìng", "m": "đi khám bệnh (góc nhìn người bệnh)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "看病", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-770b-75c5", "senseId": "看病-12", "example": "哥哥生病了，要去医院看病。"},
{"h": "病", "p": "bìng", "m": "bị bệnh; bị ốm", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "病", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-75c5", "senseId": "病-12", "example": "我病了，在家休息。"},
{"h": "一点儿", "p": "yìdiǎnr", "m": "một chút; một ít (chỉ lượng)", "pos": "Cụm số lượng", "category": "number", "bg": "#317455", "traditional": "一點兒", "lesson": 12, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l12-4e00-70b9-513f", "senseId": "一点儿-12", "example": "我想喝一点儿水。"},
{"h": "药", "p": "yào", "m": "thuốc", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "藥", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-836f", "senseId": "药-12", "example": "这是我的药。"},
{"h": "天", "p": "tiān", "m": "ngày (đơn vị đếm thời lượng)", "pos": "Lượng từ chỉ thời gian", "category": "measure", "bg": "#dcebbd", "traditional": "天", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-5929-day", "senseId": "天-12-day", "example": "我想在家休息两天。", "coverageId": "天-12-day"},
{"h": "回", "p": "huí", "m": "trở về; quay lại", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "回", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "囗", "image": "l12-56de", "senseId": "回-12", "example": "我先回家，再吃饭。"},
{"h": "再", "p": "zài", "m": "rồi mới; sau đó (hành động kế tiếp)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "再", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-then-dinner", "senseId": "再-12", "example": "我先回家，再吃饭。", "exampleWord": "先回家，再吃饭"},
{"h": "喝", "p": "hē", "m": "uống", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "喝", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l12-559d", "senseId": "喝-12", "example": "我想喝一点儿水。"},
{"h": "热", "p": "rè", "m": "nóng; ấm nóng", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "熱", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l12-70ed", "senseId": "热-12", "example": "这杯水太热了！"},
{"h": "水", "p": "shuǐ", "m": "nước", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "水", "lesson": 12, "hsk": true, "kind": "character", "proper": false, "family": "水", "image": "l12-6c34", "senseId": "水-12", "example": "我想喝一点儿水。"}
);
Object.assign(lessonReadings, {"10": {"杯": ["bēi", "cốc; ly"], "子": ["zǐ", "con; đọc nhẹ zi khi làm hậu tố"], "售": ["shòu", "bán"], "货": ["huò", "hàng hóa", "貨"], "员": ["yuán", "nhân viên; thành viên", "員"], "这": ["zhè", "này", "這"], "边": ["biān", "phía; bên", "邊"], "些": ["xiē", "một số"], "那": ["nà", "kia"], "儿": ["ér", "đuôi uốn lưỡi -r trong 这儿 và 那儿", "兒"], "水": ["shuǐ", "nước"], "果": ["guǒ", "quả; trái"], "苹": ["píng", "chữ píng trong 苹果 (quả táo)", "蘋"], "便": ["pián", "đọc pián trong 便宜 (rẻ)"], "宜": ["yí", "thích hợp; đọc nhẹ yi trong 便宜"], "商": ["shāng", "buôn bán"], "店": ["diàn", "cửa tiệm"], "衣": ["yī", "áo; trang phục"], "服": ["fú", "quần áo; đọc nhẹ fu trong 衣服"], "怎": ["zěn", "thế nào"], "么": ["me", "thành phần trong 怎么", "麼"], "样": ["yàng", "dáng; kiểu", "樣"]}, "11": {"时": ["shí", "giờ; thời gian", "時"], "候": ["hòu", "đợi; thời điểm trong 时候"], "饭": ["fàn", "cơm, bữa ăn", "飯"], "店": ["diàn", "cửa hàng, quán"], "知": ["zhī", "biết"], "道": ["dào", "đường, lối; chữ thứ hai trong 知道"], "正": ["zhèng", "ngay, đúng lúc trong 正在"], "在": ["zài", "đang; ở, tại"], "开": ["kāi", "mở; điều khiển xe", "開"], "车": ["chē", "xe", "車"], "大": ["dà", "lớn"], "学": ["xué", "học", "學"], "生": ["shēng", "người học trong 大学生"], "弟": ["dì", "em trai"], "起": ["qǐ", "dậy, đứng lên"], "床": ["chuáng", "giường"], "睡": ["shuì", "ngủ"], "觉": ["jiào", "giấc ngủ trong 睡觉", "覺"], "那": ["nà", "kia, đó"], "里": ["lǐ", "bên trong; chỉ nơi chốn trong 那里, 哪里", "裡"], "哪": ["nǎ", "nào"], "昨": ["zuó", "hôm qua"], "天": ["tiān", "ngày"], "小": ["xiǎo", "nhỏ"], "朋": ["péng", "bạn trong 朋友"], "友": ["yǒu", "bạn"]}, "12": {"天": ["tiān", "trời; ngày"], "气": ["qì", "khí; không khí", "氣"], "这": ["zhè", "này", "這"], "里": ["lǐ", "trong; nơi chốn", "裡"], "下": ["xià", "xuống; rơi xuống"], "雨": ["yǔ", "mưa"], "有": ["yǒu", "có"], "点": ["diǎn", "chấm; một chút", "點"], "儿": ["ér", "con; âm đuôi -r trong 有点儿", "兒"], "觉": ["jué", "cảm nhận", "覺", "part-89c9-jue"], "得": ["dé", "đạt được; đọc nhẹ de trong 觉得"], "公": ["gōng", "công; chung"], "司": ["sī", "quản lý; phụ trách"], "生": ["shēng", "sinh; phát sinh"], "病": ["bìng", "bệnh"], "看": ["kàn", "khám", "看", "l12-770b-75c5"], "一": ["yī", "một"]}});
Object.assign(componentFamilies, {"杯": "木", "样": "木", "件": "人", "找": "手", "读": "言", "说": "言", "睡": "目", "学": "子", "问": "口"});
// Read the two pronouns together in lesson 3 and introduce 男 before 男朋友.
for (const h of ['他', '男']) {
 const card = hskCards.find(d => d.h === h && !d.support);
 card.alsoPractisedIn = [3];
}
hskCards.push({
 h:'男朋友', p:'nánpéngyou', m:'bạn trai (người yêu)', traditional:'男朋友',
 lesson:3, hsk:true, kind:'word', proper:false, family:'', supplemental:true,
 pos:'Danh từ chỉ người', category:'people', bg:'#f4b6c3',
 image:'boyfriend', example:'他是我的男朋友。'
});
var curriculumRuntime;
function practisedIn(card, ids) {
 return ids.includes(card.lesson) || card.alsoPractisedIn?.some(n => ids.includes(n)) || curriculumRuntime?.includes(card,ids);
}
hskLessons.push(
{"id":13,"title":"请给我一杯茶","pinyin":"Qǐng gěi wǒ yì bēi chá","name":"Gọi món, mời và xin phép","pages":"95–102","pdfPages":"109–116","radicals":["言","口","木"],"assembly":["请","给","杯"],"pairs":[["请","话"]],"sentence":["请给我一杯茶。","Qǐng gěi wǒ yì bēi chá.","Cho tôi một tách trà nhé.","請給我一杯茶。"]},
{"id":14,"name":"Việc đã làm và chuyện đến trường","title":"我看了一个电影","pinyin":"Wǒ kàn le yí ge diànyǐng","pages":"103–111","pdfPages":"117–125","radicals":["口","言","日"],"assembly":["听","晚"],"pairs":[["说","话"]],"sentence":["我看了一个电影。","Wǒ kàn le yí ge diànyǐng.","Tôi đã xem một bộ phim.","我看了一個電影。"]},
{"id":15,"title":"大兴机场见！","pinyin":"Dàxīng Jīchǎng jiàn!","name":"Du lịch và hẹn đón ở sân bay","pages":"112–121","pdfPages":"126–135","radicals":["人","日","木"],"assembly":["住","早"],"pairs":[["住","他"]],"sentence":["大兴机场见！","Dàxīng Jīchǎng jiàn!","Hẹn gặp ở sân bay Đại Hưng!","大興機場見！"]}
);
hskCards.push(
{"h": "可以", "p": "kěyǐ", "m": "có thể; được phép", "pos": "Động từ năng nguyện", "category": "verb", "bg": "#f8e7ad", "traditional": "可以", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-53ef-4ee5", "senseId": "可以-13", "example": "我可以坐这儿吗？"},
{"h": "再", "p": "zài", "m": "lại; thêm lần nữa", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "再", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l13-518d-arrow", "senseId": "再-13", "example": "请再说一次。"},
{"h":"又","p":"yòu","m":"lại (việc đã xảy ra thêm lần nữa)","pos":"Phó từ","category":"grammar","bg":"#dededc","traditional":"又","lesson":13,"hsk":true,"supplemental":true,"kind":"character","proper":false,"family":"又","image":"u53c8-repeat-approved","senseId":"又-13","example":"他又来了。"},
{"h": "又", "p": "yòu", "m": "lại; lại một lần nữa (việc đã lặp lại)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "又", "lesson": 13, "hsk": true, "supplemental": true, "support": true, "legacyAlias": true, "componentImage": "u53c8-repeat-approved", "kind": "character", "proper": false, "family": "又", "image": "u53c8-repeat-approved", "senseId": "又-repeat-13", "example": "他又吃了一碗饭。"},
{"h": "问题", "p": "wèntí", "m": "câu hỏi; vấn đề", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "問題", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-95ee-9898", "senseId": "问题-13", "example": "我想问你一个问题。"},
{"h": "卖", "p": "mài", "m": "bán", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "賣", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l13-5356", "senseId": "卖-13", "example": "这家店卖水果。"},
{"h": "打电话", "p": "dǎ diànhuà", "m": "gọi điện thoại", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "打電話", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-6253-7535-8bdd", "senseId": "打电话-13", "example": "我晚上给妈妈打电话。"},
{"h": "一下", "p": "yíxià", "m": "một chút; thử làm một lần", "pos": "Cụm số lượng (bổ ngữ động lượng)", "category": "measure", "bg": "#dcebbd", "traditional": "一下", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-4e00-4e0b", "senseId": "一下-13", "example": "我想看一下。"},
{"h": "服务员", "p": "fúwùyuán", "m": "nhân viên phục vụ", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "服務員", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-670d-52a1-5458", "senseId": "服务员-13", "example": "他是这家饭店的服务员。"},
{"h": "女士", "p": "nǚshì", "m": "quý bà; quý cô", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "女士", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-5973-58eb", "senseId": "女士-13", "example": "王女士，您好！"},
{"h": "请", "p": "qǐng", "m": "mời; xin mời (lịch sự)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "請", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "言", "image": "l13-8bf7", "senseId": "请-13", "example": "请进。"},
{"h": "坐", "p": "zuò", "m": "ngồi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "坐", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l13-5750", "senseId": "坐-13", "example": "请坐这儿。"},
{"h": "给", "p": "gěi", "m": "đưa; cho", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "給", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "糸", "image": "l13-7ed9", "senseId": "给-13", "example": "妈妈给我一个苹果。"},
{"h": "杯", "p": "bēi", "m": "cốc, ly; trong 一杯 dùng làm lượng từ đếm đồ uống theo cốc", "pos": "Danh từ (giáo trình); lượng từ trong 一杯", "category": "measure", "bg": "#dcebbd", "traditional": "杯", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "木", "image": "l13-676f", "senseId": "杯-13", "example": "我喝了一杯牛奶。"},
{"h": "要", "p": "yào", "m": "muốn lấy; gọi (món)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "要", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l13-8981", "senseId": "要-13", "example": "我要这个。"},
{"h": "早饭", "p": "zǎofàn", "m": "bữa sáng", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "早飯", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-65e9-996d", "senseId": "早饭-13", "example": "你几点吃早饭？"},
{"h": "这个", "p": "zhège", "m": "cái này", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "這個", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-8fd9-4e2a", "senseId": "这个-13", "example": "这个多少钱？"},
{"h": "面包", "p": "miànbāo", "m": "bánh mì", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "麵包", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-9762-5305", "senseId": "面包-13", "example": "我早上喜欢吃面包。"},
{"h": "鸡蛋", "p": "jīdàn", "m": "trứng gà", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "雞蛋", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-9e21-86cb", "senseId": "鸡蛋-13", "example": "我想吃两个鸡蛋。"},
{"h": "先生", "p": "xiānsheng", "m": "ông; ngài (cách xưng hô lịch sự)", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "先生", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-5148-751f", "senseId": "先生-13", "example": "李先生，请坐。"},
{"h": "一半", "p": "yíbàn", "m": "một nửa", "pos": "Số từ", "category": "number", "bg": "#317455", "traditional": "一半", "lesson": 13, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l13-4e00-534a", "senseId": "一半-13", "example": "这个苹果，我们一人一半。"},
{"h": "茶", "p": "chá", "m": "trà", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "茶", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l13-8336", "senseId": "茶-13", "example": "我想喝茶。"},
{"h": "上", "p": "shàng", "m": "lên, bước lên (tàu, xe)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "上", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-4e0a", "senseId": "上-14-board", "example": "我上了火车。", "coverageId": "上-14-board"},
{"h": "火车", "p": "huǒchē", "m": "tàu hỏa", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "火車", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-706b-8f66", "senseId": "火车-14", "example": "我上了火车。"},
{"h": "中午", "p": "zhōngwǔ", "m": "buổi trưa", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "中午", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-4e2d-5348", "senseId": "中午-14", "example": "火车中午十二点开。"},
{"h": "开", "p": "kāi", "m": "khởi hành, chạy (tàu, xe)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "開", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-5f00", "senseId": "开-14", "example": "火车中午十二点开。"},
{"h": "有些", "p": "yǒuxiē", "m": "một số (người hoặc vật)", "pos": "Đại từ chỉ một phần không xác định", "category": "people", "bg": "#f4b6c3", "traditional": "有些", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-6709-4e9b", "senseId": "有些-14", "example": "有些同学在看书，有的在写字。"},
{"h": "有的", "p": "yǒude", "m": "có người, có cái (trong một nhóm)", "pos": "Đại từ chỉ một phần không xác định", "category": "people", "bg": "#f4b6c3", "traditional": "有的", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-6709-7684", "senseId": "有的-14", "example": "有些同学在看书，有的在写字。"},
{"h": "了", "p": "le", "m": "đánh dấu hành động đã xảy ra hoặc được hoàn tất; không tự xác định thì quá khứ", "pos": "Trợ từ động thái", "category": "grammar", "bg": "#dededc", "traditional": "了", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-4e86-arrow", "senseId": "了-14", "example": "我洗了碗。", "exampleWord": "洗了碗"},
{"h": "写", "p": "xiě", "m": "viết", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "寫", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-5199", "senseId": "写-14", "example": "今天我写了三个汉字。"},
{"h": "都", "p": "dōu", "m": "đều, tất cả đều", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "都", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-90fd", "senseId": "都-14", "example": "我和姐姐都会写汉字。"},
{"h": "听见", "p": "tīngjiàn", "m": "nghe thấy", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "聽見", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-542c-89c1", "senseId": "听见-14", "example": "你听见老师说话了吗？"},
{"h": "不要", "p": "búyào", "m": "đừng, chớ (lời yêu cầu)", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "不要", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-4e0d-8981", "senseId": "不要-14", "example": "上课的时候，不要说话。"},
{"h": "说话", "p": "shuōhuà", "m": "nói chuyện", "pos": "Động từ ly hợp", "category": "verb", "bg": "#f8e7ad", "traditional": "說話", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-8bf4-8bdd", "senseId": "说话-14", "example": "上课的时候，不要说话。"},
{"h": "听", "p": "tīng", "m": "nghe, lắng nghe", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "聽", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "l14-542c", "senseId": "听-14", "example": "我喜欢听老师说汉语。"},
{"h": "哪些", "p": "nǎxiē", "m": "những … nào", "pos": "Đại từ nghi vấn", "category": "people", "bg": "#f4b6c3", "traditional": "哪些", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-54ea-4e9b", "senseId": "哪些-14", "example": "你会写哪些汉字？", "exampleWord": "哪些汉字"},
{"h": "字", "p": "zì", "m": "chữ, ký tự", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "字", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "子", "image": "l14-5b57", "senseId": "字-14", "example": "这个字怎么读？"},
{"h": "汉语", "p": "Hànyǔ", "m": "tiếng Hán, tiếng Trung", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "漢語", "lesson": 14, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l14-6c49-8bed", "senseId": "汉语-14", "example": "我喜欢听老师说汉语。"},
{"h": "汉字", "p": "Hànzì", "m": "chữ Hán", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "漢字", "lesson": 14, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l14-6c49-5b57", "senseId": "汉字-14", "example": "你会写哪些汉字？"},
{"h": "明年", "p": "míngnián", "m": "năm sau", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "明年", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-660e-5e74", "senseId": "明年-14", "example": "我女儿明年上中学。"},
{"h": "上", "p": "shàng", "m": "vào học, theo học (một cấp học)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "上", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-4e0a-school", "senseId": "上-14-school", "example": "我女儿明年上中学。", "coverageId": "上-14-school"},
{"h": "中学", "p": "zhōngxué", "m": "trường trung học", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "中學", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-4e2d-5b66", "senseId": "中学-14", "example": "我女儿明年上中学。"},
{"h": "小学", "p": "xiǎoxué", "m": "trường tiểu học", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "小學", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-5c0f-5b66", "senseId": "小学-14", "example": "我弟弟在这所小学上学。"},
{"h": "中学生", "p": "zhōngxuéshēng", "m": "học sinh trung học", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "中學生", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-4e2d-5b66-751f", "senseId": "中学生-14", "example": "哥哥是中学生，妹妹是小学生。"},
{"h": "小学生", "p": "xiǎoxuéshēng", "m": "học sinh tiểu học", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "小學生", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-5c0f-5b66-751f", "senseId": "小学生-14", "example": "哥哥是中学生，妹妹是小学生。"},
{"h": "上学", "p": "shàngxué", "m": "đi học, đến trường", "pos": "Động từ ly hợp", "category": "verb", "bg": "#f8e7ad", "traditional": "上學", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-4e0a-5b66", "senseId": "上学-14", "example": "哥哥和弟弟一起去上学，他们都很高兴。"},
{"h": "他们", "p": "tāmen", "m": "họ (nhóm nam hoặc nhóm có cả nam và nữ)", "pos": "Đại từ nhân xưng", "category": "people", "bg": "#f4b6c3", "traditional": "他們", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-4ed6-4eec", "senseId": "他们-14", "example": "哥哥和弟弟一起去上学，他们都很高兴。"},
{"h": "她们", "p": "tāmen", "m": "họ (nhóm toàn nữ)", "pos": "Đại từ nhân xưng", "category": "people", "bg": "#f4b6c3", "traditional": "她們", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-5979-4eec", "senseId": "她们-14", "example": "姐姐和妹妹在家，她们在学汉语。"},
{"h": "它们", "p": "tāmen", "m": "chúng (đồ vật hoặc con vật)", "pos": "Đại từ nhân xưng", "category": "people", "bg": "#f4b6c3", "traditional": "它們", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-5b83-4eec", "senseId": "它们-14", "example": "我有两只小狗，它们都很小。", "exampleWord": "它们都很小"},
{"h": "晚", "p": "wǎn", "m": "muộn, trễ", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "晚", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "日", "image": "l14-665a", "senseId": "晚-14", "example": "现在去学校太晚了。"},
{"h": "爱", "p": "ài", "m": "thích; rất thích làm gì", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "愛", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l15-7231", "senseId": "爱-15", "example": "你爱吃哪个菜？"},
{"h": "哪个", "p": "nǎge", "m": "cái nào; người nào (chọn trong một nhóm)", "pos": "Đại từ nghi vấn", "category": "people", "bg": "#f4b6c3", "traditional": "哪個", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-54ea-4e2a", "senseId": "哪个-15", "example": "你爱吃哪个菜？"},
{"h": "去年", "p": "qùnián", "m": "năm ngoái", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "去年", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-53bb-5e74", "senseId": "去年-15", "example": "去年我和男朋友去了西安。"},
{"h": "男朋友", "p": "nánpéngyou", "m": "bạn trai (người yêu)", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "男朋友", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-7537-670b-53cb", "senseId": "男朋友-15", "example": "去年我和男朋友去了西安。"},
{"h": "几", "p": "jǐ", "m": "vài; mấy (số lượng ít, ước chừng)", "pos": "Số từ chỉ lượng ước chừng", "category": "number", "bg": "#317455", "traditional": "幾", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l15-51e0", "senseId": "几-15", "example": "我在北京住了几年。"},
{"h": "年", "p": "nián", "m": "năm", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "年", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l15-5e74", "senseId": "年-15", "example": "我在北京住了几年。"},
{"h": "好玩儿", "p": "hǎowánr", "m": "vui; thú vị (khi chơi hoặc đi tham quan)", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "好玩兒", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-597d-73a9-513f", "senseId": "好玩儿-15", "example": "这个地方很好玩儿。"},
{"h": "西安", "p": "Xī’ān", "m": "Tây An (thành phố)", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "西安", "lesson": 15, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l15-897f-5b89", "senseId": "西安-15", "example": "去年我和男朋友去了西安。"},
{"h": "北京", "p": "Běijīng", "m": "Bắc Kinh (thủ đô Trung Quốc)", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "北京", "lesson": 15, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l15-5317-4eac", "senseId": "北京-15", "example": "我在北京住了几年。"},
{"h": "飞机", "p": "fēijī", "m": "máy bay", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "飛機", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-98de-673a", "senseId": "飞机-15", "example": "坐飞机去北京要两个小时。"},
{"h": "要", "p": "yào", "m": "cần; mất (bao nhiêu thời gian)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "要", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l15-8981", "senseId": "要-15", "example": "坐飞机去北京要两个小时。"},
{"h": "小时", "p": "xiǎoshí", "m": "giờ; tiếng đồng hồ (khoảng thời gian)", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "小時", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-5c0f-65f6", "senseId": "小时-15", "example": "坐飞机去北京要两个小时。"},
{"h": "家人", "p": "jiārén", "m": "người nhà; thành viên gia đình", "pos": "Danh từ chỉ người", "category": "people", "bg": "#f4b6c3", "traditional": "家人", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "family-household", "senseId": "家人-15", "example": "我和家人住在西安。"},
{"h": "时间", "p": "shíjiān", "m": "thời gian; thời gian rảnh", "pos": "Danh từ chỉ thời gian", "category": "time", "bg": "#dceef8", "traditional": "時間", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-65f6-95f4", "senseId": "时间-15", "example": "我明天下午有时间。"},
{"h": "机场", "p": "jīchǎng", "m": "sân bay", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "機場", "lesson": 15, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l15-673a-573a", "senseId": "机场-15", "example": "爸爸去机场接我。"},
{"h": "接", "p": "jiē", "m": "đón (người đến)", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "接", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "手", "image": "l15-63a5", "senseId": "接-15", "example": "爸爸去机场接我。"},
{"h": "住", "p": "zhù", "m": "sống; ở lại", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "住", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "人", "image": "l15-4f4f", "senseId": "住-15", "example": "我和家人住在西安。"},
{"h": "早", "p": "zǎo", "m": "sớm", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "早", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "日", "image": "l15-65e9", "senseId": "早-15", "example": "现在去机场太早了。"},
{"h": "那", "p": "nà", "m": "vậy thì; thế thì (dẫn vào kết luận hoặc đề nghị)", "pos": "Liên từ", "category": "grammar", "bg": "#dededc", "traditional": "那", "lesson": 15, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l15-90a3", "senseId": "那-15", "example": "你上午有课？那我们下午见吧。"},
{"h": "大兴机场", "p": "Dàxīng Jīchǎng", "m": "sân bay Đại Hưng (ở Bắc Kinh)", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "大興機場", "lesson": 15, "hsk": true, "kind": "word", "proper": true, "family": "", "image": "l15-5927-5174-673a-573a", "senseId": "大兴机场-15", "example": "我们在大兴机场见吧。"}
);
Object.assign(lessonReadings, {"13": {"可": ["kě", "có thể; được"], "以": ["yǐ", "dùng; nhờ vào; trong 可以 cả từ có nghĩa “có thể”"], "问": ["wèn", "hỏi", "問"], "题": ["tí", "đề; câu hỏi", "題"], "打": ["dǎ", "thực hiện cuộc gọi trong 打电话"], "电": ["diàn", "điện", "電"], "话": ["huà", "lời nói", "話"], "一": ["yī", "một"], "下": ["xià", "lần, lượt (trong 一下)", "下", "part-4e0b-once"], "服": ["fú", "phục vụ (trong 服务)", "服", "part-670d-serve"], "务": ["wù", "việc; nhiệm vụ", "務"], "员": ["yuán", "nhân viên; thành viên", "員"], "女": ["nǚ", "nữ"], "士": ["shì", "người; dùng trong danh xưng lịch sự như 女士"], "早": ["zǎo", "sớm; buổi sáng"], "饭": ["fàn", "cơm; bữa ăn", "飯"], "这": ["zhè", "này", "這"], "个": ["gè", "lượng từ chung; đọc nhẹ ge trong 这个", "個"], "面": ["miàn", "bột mì", "麵", "part-9762-flour"], "包": ["bāo", "gói; thành phần trong 面包 (bánh mì)"], "鸡": ["jī", "gà", "雞"], "蛋": ["dàn", "trứng"], "先": ["xiān", "trước; đầu tiên"], "生": ["shēng", "sinh; đọc nhẹ sheng trong danh xưng 先生"], "半": ["bàn", "nửa"]}, "14": {"火": ["huǒ", "lửa"], "车": ["chē", "xe", "車"], "中": ["zhōng", "giữa; trung"], "午": ["wǔ", "buổi trưa"], "有": ["yǒu", "có"], "些": ["xiē", "một số, một ít"], "的": ["de", "trợ từ tạo cụm danh từ lược bỏ danh từ đã hiểu; cả 有的 mới chỉ một phần trong nhóm"], "听": ["tīng", "nghe", "聽"], "见": ["jiàn", "gặp, thấy; nghe được trong 听见", "見", "part-89c1-hear"], "不": ["bù", "không"], "要": ["yào", "muốn; trong 不要 dùng để bảo đừng làm"], "说": ["shuō", "nói", "說"], "话": ["huà", "lời nói", "話"], "哪": ["nǎ", "nào"], "汉": ["hàn", "Hán, thuộc về người Hán", "漢"], "语": ["yǔ", "ngôn ngữ", "語"], "字": ["zì", "chữ"], "明": ["míng", "kế tiếp trong 明年", "明", "part-660e-next"], "年": ["nián", "năm"], "学": ["xué", "học", "學"], "小": ["xiǎo", "nhỏ; tiểu"], "生": ["shēng", "người học trong 学生", "生", "part-751f-student"], "上": ["shàng", "lên; đi học trong 上学"], "他": ["tā", "anh ấy, ông ấy"], "她": ["tā", "cô ấy, bà ấy"], "它": ["tā", "nó (vật hoặc con vật)"], "们": ["men", "hậu tố chỉ số nhiều", "們"]}, "15": {"哪": ["nǎ", "nào"], "个": ["gè", "lượng từ chung", "個"], "去": ["qù", "đi; đã qua trong 去年", "去", "part-53bb-past"], "年": ["nián", "năm"], "男": ["nán", "nam; đàn ông"], "朋": ["péng", "bạn"], "友": ["yǒu", "bạn"], "好": ["hǎo", "tốt; hay"], "玩": ["wán", "chơi"], "儿": ["ér", "con; âm đuôi -r trong 好玩儿", "兒"], "西": ["xī", "phía tây"], "安": ["ān", "bình yên"], "北": ["běi", "phía bắc"], "京": ["jīng", "kinh đô"], "飞": ["fēi", "bay", "飛"], "机": ["jī", "máy", "機"], "小": ["xiǎo", "nhỏ"], "时": ["shí", "thời gian", "時"], "家": ["jiā", "nhà; gia đình"], "人": ["rén", "người"], "间": ["jiān", "khoảng; khoảng cách", "間", "part-95f4-interval"], "场": ["chǎng", "nơi; bãi", "場"], "大": ["dà", "lớn"], "兴": ["xīng", "hưng thịnh; phát triển", "興"]}});
Object.assign(componentFamilies, {"请": "言", "话": "言", "杯": "木", "听": "口", "哪": "口", "说": "言", "晚": "日", "字": "子", "学": "子", "她": "女", "他": "人", "们": "人", "它": "宀", "明": "日", "语": "言", "汉": "水", "时": "日", "机": "木"});
hskCards.push(
{"h": "王老师", "p": "Wáng lǎoshī", "m": "thầy/cô Vương", "lesson": 1, "category": "people", "pos": "Danh từ riêng", "traditional": "王老師", "hsk": true, "kind": "word", "proper": true, "family": "", "example": "王老师，您好！", "bg": "#f4b6c3"},
{"h": "认识", "p": "rènshi", "m": "quen biết, nhận ra", "lesson": 2, "category": "verb", "pos": "Động từ", "traditional": "認識", "hsk": true, "kind": "word", "proper": false, "family": "", "example": "很高兴认识你。", "bg": "#f8e7ad"},
{"h": "很", "p": "hěn", "m": "rất", "lesson": 2, "category": "grammar", "pos": "Phó từ", "traditional": "很", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "我很好。", "bg": "#dededc"},
{"h": "也", "p": "yě", "m": "cũng", "lesson": 2, "category": "grammar", "pos": "Phó từ", "traditional": "也", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "我也很高兴。", "bg": "#dededc"},
{"h": "高兴", "p": "gāoxìng", "m": "vui, vui mừng", "lesson": 2, "category": "adjective", "pos": "Tính từ", "traditional": "高興", "hsk": true, "kind": "word", "proper": false, "family": "", "example": "认识你，我很高兴。", "bg": "#ddd0f0"},
{"h": "零", "p": "líng", "m": "không", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "零", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "一百零一", "bg": "#317455"},
{"h": "一", "p": "yī", "m": "một", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "一", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "一个人", "bg": "#317455"},
{"h": "二", "p": "èr", "m": "hai", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "二", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "二月", "bg": "#317455"},
{"h": "三", "p": "sān", "m": "ba", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "三", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "三个人", "bg": "#317455"},
{"h": "四", "p": "sì", "m": "bốn", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "四", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "四个人", "bg": "#317455"},
{"h": "五", "p": "wǔ", "m": "năm", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "五", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "五个人", "bg": "#317455"},
{"h": "六", "p": "liù", "m": "sáu", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "六", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "六个人", "bg": "#317455"},
{"h": "七", "p": "qī", "m": "bảy", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "七", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "七个人", "bg": "#317455"},
{"h": "八", "p": "bā", "m": "tám", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "八", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "八个人", "bg": "#317455"},
{"h": "九", "p": "jiǔ", "m": "chín", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "九", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "九个人", "bg": "#317455"},
{"h": "十", "p": "shí", "m": "mười", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "十", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "十个人", "bg": "#317455"},
{"h": "百", "p": "bǎi", "m": "trăm", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "百", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "一百元", "bg": "#317455"},
{"h": "千", "p": "qiān", "m": "nghìn", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "千", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "一千元", "bg": "#317455"},
{"h": "两", "p": "liǎng", "m": "hai (trước lượng từ)", "lesson": 4, "category": "number", "pos": "Số từ", "traditional": "兩", "hsk": true, "kind": "character", "proper": false, "family": "", "example": "两个人", "bg": "#317455"}
);
Object.assign(componentReadings,{王:["wáng","họ Vương"],认:["rèn","nhận ra","認"],识:["shí","biết, nhận biết","識"],高:["gāo","cao"],兴:["xìng","hứng thú","興"]});
// Choose an illustration deliberately where a compound uses a character in a
// different sense. A missing image keeps the character's own illustration.
const componentUses={
 1:{
  大:['to, lớn; trong từ chỉ mọi người, gợi phạm vi cả nhóm','大家','u5927-5bb6'],
  家:['nhà, gia đình; trong từ chỉ mọi người, không chỉ nhà riêng','大家','u5927-5bb6'],
  生:['người học','学生','u5b66-751f'],
  老:['yếu tố kính trọng trong danh xưng thầy, cô; không chỉ tuổi tác','老师','u8001-5e08'],
  气:['khí; trong 客气 gợi thái độ, cách cư xử','不客气','u4e0d-5ba2-6c14'],
  再:['lại, lần sau','再见','u518d-89c1']
 },
 2:{
  什:['học cùng 么: 什么 nghĩa là “cái gì?”','什么','u4ec0-4e48'],
  么:['ghép với 什 để hỏi “cái gì?”','什么','u4ec0-4e48'],
  对:['hướng tới người chịu ảnh hưởng; thành phần của lời xin lỗi cố định','对不起','u5bf9-4e0d-8d77'],
  起:['nghĩa riêng: đứng dậy; trong lời xin lỗi là thành phần cố định, không dịch là đứng dậy','对不起','u5bf9-4e0d-8d77'],
  关:['liên quan, có quan hệ','没关系','part-7cfb'],
  兴:['niềm vui, hứng khởi','高兴','u9ad8-5174']
 },
 3:{
  中:['Trung, chỉ Trung Quốc','中国','u4e2d-56fd'],
  文:['tiếng, ngôn ngữ','中文','u4e2d-6587']
 },
 4:{
  儿:['con, con trai','儿子','family-son'],
  子:['con','儿子','family-son']
 },
 5:{
  儿:['đuôi uốn lưỡi -r','面条儿','l5-9762-6761-513f'],
  子:['hậu tố danh từ, đọc nhẹ zi','饺子','l5-997a-5b50'],
  下:['kết thúc ca làm','下班','l5-4e0b-73ed'],
  条:['sợi, dải dài','面条儿','l5-9762-6761-513f'],
  好:['tốt; đứng trước động từ để đánh giá trải nghiệm nhìn','好看','l5-597d-770b'],
  看:['nhìn','好看','l5-597d-770b']
 },
 6:{
  儿:['đuôi uốn lưỡi -r','哪儿','l6-54ea-513f'],
  东:['đông khi đứng riêng; trong 东西 học nguyên từ chỉ đồ vật, không gán nghĩa đồ vật cho 东','东西','l6-4e1c-897f'],
  西:['tây khi đứng riêng; đọc nhẹ xi trong 东西 chỉ đồ vật, không dịch riêng','东西','l6-4e1c-897f'],
  超:['siêu, vượt mức thường; rút từ 超级 trong 超市','超市'],
  机:['máy, thiết bị','手机','l6-624b-673a'],
  子:['hậu tố danh từ, đọc nhẹ zi','包子','l6-5305-5b50'],
  好:['tốt; đứng trước động từ để đánh giá trải nghiệm ăn','好吃','l6-597d-5403'],
  么:['ghép với 怎 để hỏi cách làm: “làm thế nào?”','怎么','l6-600e-4e48'],
  包:['gói, bọc; gợi cách làm món bánh gói nhân','包子'],
  明:['sáng khi đứng riêng; chỉ thời điểm kế tiếp trong từ ngày mai','明天'],
  安:['bình an khi đứng riêng; trong tên thành phố Tây An là yếu tố tên riêng','西安饭店','l6-897f-5b89-996d-5e97']
 },
 7:{
  现:['hiện tại, ngay lúc này','现在','l7-73b0-5728'],
  上:['phần trước trong một khoảng thời gian','上午','l7-4e0a-5348'],
  下:['phần sau trong một khoảng thời gian','下午','l7-4e0b-5348'],
  影:['hình ảnh','电影院','l7-7535-5f71'],
  院:['cơ sở, nơi chốn','电影院','l7-7535-5f71-9662']
 },
 8:{
  见:['thấy; đứng sau 看 để chỉ kết quả đã nhìn thấy','看见','context-see-cat'],
  看:['nhìn','看见','context-see-cat'],
  子:['hậu tố danh từ, đọc nhẹ zi','桌子','l8-684c-5b50'],
  漂:['đọc piào khi ghép với 亮 thành “xinh đẹp”','漂亮','l8-6f02-4eae'],
  亮:['sáng; trong 漂亮 đọc nhẹ liang, cả từ nghĩa là “đẹp”','漂亮','l8-6f02-4eae'],
  生:['người thuộc một nghề hoặc nhóm; trong 医生 chỉ người làm nghề chữa bệnh','医生','l8-533b-751f']
 },
 9:{
  子:['hậu tố danh từ, đọc nhẹ zi','椅子','l9-6905-5b50'],
  白:['trắng, sáng; trong 白天 gợi phần thời gian có ánh sáng ban ngày','白天','l9-767d-5929'],
  好:['tốt; đứng trước động từ để đánh giá trải nghiệm nghe','好听','l9-597d-542c']
 },
 10:{
  商:['thương mại, việc buôn bán; trong 商店 chỉ hoạt động kinh doanh','商店'],
  边:['phía, bên; đọc theo từ chủ 这边 (zhèbiān)','这边'],
  苹:['thành phần nhận diện tên quả táo; không dùng riêng với nghĩa quả táo','苹果','l10-82f9-679c'],
  子:['hậu tố danh từ, đọc nhẹ zi','杯子','l10-676f-5b50'],
  儿:['đuôi uốn lưỡi -r','这儿','l10-8fd9-513f'],
  便:['đọc pián trong từ cố định 便宜 (rẻ), khác biàn trong 方便','便宜','l10-4fbf-5b9c'],
  宜:['thích hợp, vừa vặn; trong 便宜 đọc nhẹ yi, cả từ nghĩa là “rẻ”','便宜','l10-4fbf-5b9c'],
  么:['怎么样 dùng để hỏi ý kiến: “thấy thế nào?”','怎么样','l10-600e-4e48-6837']
 },
 11:{
  候:['mốc hoặc khoảng thời gian trong 时候 (shíhou); nghĩa riêng chờ đợi đọc hòu','时候'],
  大:['lớn; trong 大学 chỉ bậc học, không phải diện tích trường','大学'],
  生:['chỉ người theo học trong danh xưng; không phải nghĩa sinh ra','大学生','l11-5927-5b66-751f'],
  道:['nghĩa riêng: đường, lẽ; trong 知道 là thành phần của động từ cố định chỉ biết thông tin','知道','l11-77e5-9053'],
  正:['đúng lúc, ngay lúc việc diễn ra','正在','zhengzai-braiding'],
  开:['lái, điều khiển xe','开车','l11-5f00-8f66'],
  里:['chỉ nơi chốn, đọc lǐ trong 那里; không nhất thiết ở bên trong vật','那里','l11-90a3-91cc']
 },
 12:{
  里:['chỉ nơi chốn, đọc lǐ trong 这里; không nhất thiết ở bên trong vật','这里','l12-8fd9-91cc'],
  点:['một chút, mức độ nhẹ','有点儿','l12-6709-70b9-513f'],
  儿:['đuôi uốn lưỡi -r','有点儿','l12-6709-70b9-513f'],
  得:['nghĩa riêng: đạt được (dé); trong 觉得 đọc nhẹ de, không dịch riêng là đạt được','觉得','l12-89c9-5f97'],
  生:['phát sinh, bắt đầu mắc bệnh','生病','l12-751f-75c5']
 },
 13:{
  以:['nghĩa riêng: dùng, bằng; trong 可以 là thành phần của động từ năng nguyện cố định','可以','l13-53ef-4ee5'],
  包:['gói, bọc; trong 面包 gợi vật có dạng khối, học nguyên từ bánh mì','面包','l13-9762-5305'],
  先:['trước, trước tiên; trong 先生 là thành phần danh xưng cố định, không dịch từng chữ','先生','l13-5148-751f'],
  生:['nghĩa riêng: sinh ra, người; trong 先生 là thành phần danh xưng lịch sự, không chỉ riêng ông/ngài','先生','l13-5148-751f'],
  鸡:['gà, chỉ loại trứng','鸡蛋','l13-9e21-86cb']
 },
 14:{
  明:['sáng khi đứng riêng; chỉ kỳ kế tiếp trong 明年','明年','part-660e-next'],
  小:['nhỏ; trong 小学 chỉ bậc học đầu tiên, không phải kích thước trường','小学'],
  火:['lửa, gợi đầu máy hơi nước','火车','l14-706b-8f66'],
  车:['xe, phương tiện','火车','l14-706b-8f66'],
  中:['giữa; trong 中午 chỉ khoảng giữa ngày','中午','l14-4e2d-5348'],
  见:['thấy; đứng sau 听 làm bổ ngữ kết quả, chỉ đã nghe thấy','听见','part-89c1-hear']
 },
 15:{
  去:['đi khi đứng riêng; trong 去年 chỉ năm đã qua','去年','part-53bb-past'],
  好:['tốt; đứng trước 玩 để đánh giá trải nghiệm chơi','好玩儿','l15-597d-73a9-513f'],
  儿:['đuôi uốn lưỡi -r','好玩儿','l15-597d-73a9-513f'],
  西:['phía tây khi đứng riêng; trong 西安 là yếu tố tên riêng Tây An','西安','l15-897f-5b89'],
  安:['bình an khi đứng riêng; trong 西安 là yếu tố tên riêng Tây An','西安','l15-897f-5b89'],
  飞:['bay','飞机','l15-98de-673a'],
  机:['máy, thiết bị','飞机','l15-98de-673a'],
  小:['nhỏ khi đứng riêng; 小时 là đơn vị giờ cố định, không phải khoảng thời gian ngắn tùy ý','小时','l15-5c0f-65f6'],
  家:['nhà, gia đình','家人','family-household'],
  大:['to, lớn khi đứng riêng; trong 大兴机场 là thành phần địa danh 大兴','大兴机场','l15-5927-5174-673a-573a'],
  兴:['hưng thịnh, phát triển khi đọc xīng; trong 大兴 là thành phần tên riêng, khác xìng trong 高兴','大兴机场','l15-5927-5174-673a-573a']
 }
};
// Keep official vocabulary counts intact while making every word playable from its own lesson.
// The meaning on a component card can have a different class from its host word.
const componentClassGroups = [
 ['Hình vị trong từ cố định','grammar','可以:以 先生:生'],
 ['Hình vị chỉ thời gian','time','明年:明 去年:去 中午:中'],
 ['Thành phần tên riêng','noun','西安:西 西安:安 大兴机场:大 大兴机场:兴'],
 ['Tính từ','adjective','小学:小 小时:小'],
 ['Hình vị trong từ cố định','grammar','觉得:得'],
 ['Hình vị chỉ thời gian','time','时候:候'],
 ['Danh từ','noun','苹果:苹 商店:商'],
 ['Tính từ','adjective','大学:大'],
 ['Danh từ phương vị','noun','那里:里 这里:里'],
 ['Hình vị chỉ thời gian','time','上午:上 下午:下'],
 ['Tính từ','adjective','白天:白'],
 ['Động từ','verb','医院:医 医生:医'],
 // Bound roles and lexical classes are independent of the host word's class.
 ['Yếu tố xưng hô','grammar','老师:老'],
 ['Hình vị trong cụm cố định','grammar','对不起:对 对不起:起'],
 ['Động từ','verb','包子:包'],
 ['Hình vị chỉ thời gian','time','明天:明'],
 ['Thành phần tên riêng','noun','西安饭店:安'],
 ['Hậu tố','grammar','饺子:子 包子:子 桌子:子 椅子:子 杯子:子'],
 ['Hậu tố uốn lưỡi','grammar','面条儿:儿 哪儿:儿 这儿:儿 有点儿:儿 好玩儿:儿'],
 ['Danh từ','noun','高兴:兴 不客气:客 工作:工 中文:文 星期:星 病人:病 分钟:钟 售货员:货 起床:床 睡觉:觉 打电话:电 打电话:话 说话:话 服务员:务 怎么样:样 汉语:语 北京:京'],
 ['Động từ','verb','工作:作 出租车:出 出租车:租 售货员:售 下班:下 电视:视 飞机:飞 服务员:服 公司:司'],
 ['Danh từ chỉ thời gian','time','晚饭:晚 晚上:晚 早饭:早 午饭:午'],
 // Context-specific morphemes must not inherit the whole compound's
 // grammatical class. The compound card itself keeps its approved label.
 ['Hình vị nghi vấn','grammar','什么:什 什么:么 怎么:么 怎么样:么'],
 ['Tiền tố','grammar','超市:超'],
 ['Danh từ','noun','不客气:气 知道:道'],
 ['Tính từ','adjective','同学:同'],
 ['Động từ','verb','没关系:关 没关系:系'],
 ['Phó từ','grammar','先生:先'],
 ['Danh từ riêng','people','胡医生:胡'],
 ['Lượng từ','measure','一下:下']
];
const componentClasses = new Map();
for(const [pos,category,contexts] of componentClassGroups){
 const bg=hskCards.find(card=>card.category===category).bg;
 for(const context of contexts.split(' '))componentClasses.set(context,{pos,category,bg});
}
for(const lesson of hskLessons){
 const words=hskCards.filter(d=>d.lesson===lesson.id && d.kind==='word' && !d.support);
 const characters=new Set(hskCards.filter(d=>practisedIn(d,[lesson.id]) && !d.distinctComponentSense && d.kind==='character' && !d.support).map(d=>d.h));
 for(const word of words)for(const h of word.h){
  if(characters.has(h))continue;
  characters.add(h);
  const [p,meaning,traditional,image]=lessonReadings[lesson.id]?.[h] || componentReadings[h];
  const [m,exampleWord,componentImage]=componentUses[lesson.id]?.[h] || [meaning,word.h,image];
  const familiar=hskCards.find(d=>d.h===h && !d.support && d.kind==='character');
  const host=words.find(candidate=>candidate.h===exampleWord) || word;
  const calendarDay=h==='天' && ['今天','明天','昨天','白天'].includes(exampleWord);
  const namesCup=h==='杯' && exampleWord==='杯子';
  const classification=componentClasses.get(exampleWord+':'+h) ||
   (calendarDay || namesCup || !familiar?.pos ? host : familiar);
  const directImage=(h==='水'||h==='书') && familiar?.p===p && familiar.m===m ? familiar.image : undefined;
  const contextualImage=calendarDay
   ? host.image || 'u'+Array.from(host.h,ch=>ch.codePointAt(0).toString(16)).join('-')
   : componentImage || directImage;
  hskCards.push({h,p,m:calendarDay?'ngày':m,traditional:traditional||h,lesson:lesson.id,hsk:true,kind:'character',
   support:true,wordComponent:true,componentImage:contextualImage,senseId:lesson.id>=7?'part-'+lesson.id+'-'+h:'part-'+h,exampleWord,
   pos:classification.pos,category:classification.category,bg:classification.bg,posWord:classification===host?host.h:'',family:componentFamilies[h]||familiar?.family||''});
 }
}
function lessonCharacters(ids){
 const cards=hskCards.filter(d=>practisedIn(d,ids) && d.kind==='character' && (!d.support || d.wordComponent));
 return cards.filter((d,i)=>cards.findIndex(x=>cardId(x)===cardId(d))===i);
}

// Approved illustrations are keyed by lesson and meaning for repeated characters.
const approvedPartScenes = {
 "1:学:学生": "classroom-learning",
 "1:大:大家": "basket-big",
 "1:家:大家": "family-home",
 "1:老:老师": "respect",
 "1:气:不客气": "approved-scene-breath",
 "1:再:再见": "farewell",
 "1:王:王老师": "surname",
 "2:什:什么": "approved-scene-parcel",
 "2:么:什么": "approved-scene-question",
 "2:对:对不起": "approved-scene-facing",
 "2:起:对不起": "approved-scene-rise",
 "2:兴:高兴": "joy",
 "3:中:中国": "china",
 "3:文:中文": "language",
 "5:儿:面条儿": "erhua",
 "5:子:饺子": "suffix",
 "5:下:下班": "finish",
 "5:好:好看": "looks-good",
 "6:明:明天": "next",
 "6:儿:哪儿": "erhua",
 "6:东:东西": "approved-scene-belongings",
 "6:西:东西": "approved-scene-shelf",
 "6:子:包子": "suffix",
 "6:包:包子": "approved-scene-wrap",
 "11:大:大学": "basket-big",
 "14:小:小学": "approved-scene-small",
 "6:好:好吃": "tastes-good",
 "6:怎:怎么": "how",
 "6:么:怎么": "approved-scene-laces",
 "6:安:西安饭店": "approved-scene-peaceful",
 "7:上:上午": "am",
 "7:下:下午": "pm",
 "8:见:看见": "spot",
 "8:子:桌子": "suffix",
 "8:漂:漂亮": "approved-scene-vase",
 "8:亮:漂亮": "approved-scene-lantern",
 "8:生:医生": "approved-scene-doctor",
 "8:胡:胡医生": "surname",
 "9:子:椅子": "suffix",
 "9:白:白天": "approved-daylight",
 "9:好:好听": "sounds-good",
 "10:子:杯子": "suffix",
 "10:儿:这儿": "erhua",
 "10:苹:苹果": "approved-scene-apple",
 "10:便:便宜": "approved-scene-cheap",
 "10:宜:便宜": "approved-scene-fit",
 "10:怎:怎么样": "how",
 "10:么:怎么样": "approved-scene-opinion",
 "10:样:怎么样": "shape",
 "11:候:时候": "wait",
 "11:知:知道": "understand",
 "11:道:知道": "approved-scene-road",
 "11:正:正在": "ongoing",
 "11:开:开车": "drive",
 "11:里:那里": "place",
 "12:里:这里": "place",
 "12:点:有点儿": "small-degree",
 "12:儿:有点儿": "erhua",
 "12:得:觉得": "approved-scene-tasting",
 "12:看:看病": "examine",
 "13:以:可以": "approved-scene-permission",
 "13:士:女士": "title",
 "13:包:面包": "approved-scene-wrap",
 "13:鸡:鸡蛋": "approved-chicken",
 "13:先:先生": "approved-scene-first",
 "13:生:先生": "approved-scene-gentleman",
 "14:中:中午": "noon",
 "14:的:有的": "reference",
 "14:要:不要": "want",
 "14:汉:汉语": "han",
 "15:好:好玩儿": "fun",
 "15:儿:好玩儿": "erhua",
 "15:西:西安": "approved-scene-west",
 "15:安:西安": "approved-scene-xian",
 "15:飞:飞机": "fly",
 "15:小:小时": "approved-scene-small",
 "15:大:大兴机场": "approved-scene-big",
 "15:兴:大兴机场": "approved-scene-flourish"
};
const approvedVocabularyScenes = {
 "事-7": "approved-matter",
 "不客气": "approved-welcome",
 "上午-7": "approved-morning",
 "下午-7": "approved-afternoon",
 "个": "approved-general-counter",
 "真": "approved-really",
 "在-11": "approved-ongoing-drive",
 "再-13": "approved-again",
 "对不起": "approved-sorry",
 "没关系": "approved-okay",
 "没事": "approved-fine",
 "去年-15": "approved-last-year",
 "明年-14": "approved-next-year",
 "号": "approved-date",
 "月": "approved-month",
 "第-9": "review-ordinal",
 "都-14": "review-all",
 "非常": "review-extremely",
 "那-15": "review-therefore",
 "这里-12": "here",
 "这儿-10": "here",
 "那里-11": "there",
 "那儿-10": "there",
 "哪里-11": "where",
 "哪儿": "where",
 "本-9": "book-unit",
 "件-10": "garment-unit",
 "杯-13": "cup-unit",
 "口-4": "family-count",
 "只-8": "animal-count",
 "家-9": "shop-count",
 "会": "learned",
 "可以-13": "allowed",
 "们": "approved-scene-plural",
 "吗": "yes-no",
 "吧-7": "invite",
 "一下-13": "once",
 "觉得-12": "feel",
 "要-15": "duration",
 "有点儿-12": "small-amount",
 "中午-14": "sundial"
};
for (const card of hskCards) {
 const scene = card.wordComponent
  ? approvedPartScenes[[card.lesson, card.h, card.exampleWord].join(':')]
  : approvedVocabularyScenes[cardId(card)];
 if (card.h === '学' && !card.radical) card[card.support ? 'componentImage' : 'image'] = 'modern-classroom-learning';
 else if (card.wordComponent && card.lesson===11 && card.h==='生' && card.exampleWord==='大学生') card.componentImage = 'part-751f-student';
 else if (scene) card[card.wordComponent ? 'componentImage' : 'image'] = 'modern-' + scene;
}

// Saved boards and collected cards can carry older definitions and artwork.
const lessonCardContexts = new Map(hskCards.map(card => [lessonCardContextKey(card), card]));
function lessonCardContextKey(card) {
 return JSON.stringify([card.h, cardId(card), card.lesson, card.kind]);
}
function currentCardContext(card) {
 if (!card||card.componentOnly) return card;
 if (card.radical || card.kind === 'radical' || card.pos === 'Bộ thủ') {
  const key=card.senseId?.startsWith('radical-') ? card.senseId.slice(8) : card.h;
  const entry=window.radicalNotes?.[key];
  return entry && card.m!==entry[0] ? {...card,m:entry[0]} : card;
 }
 const current = lessonCardContexts.get(lessonCardContextKey(card));
 if (!current || current === card) return card;
 return {...card, ...current, pos:current.pos, category:current.category, bg:current.bg, m:current.m, image:current.image, componentImage:current.componentImage,
  example:current.example, exampleWord:current.exampleWord};
}
function lessonExampleWord(card) {
 if (!card.wordComponent || !card.exampleWord) return null;
 return hskCards.find(word => word.h === card.exampleWord && word.lesson === card.lesson &&
  word.kind === 'word' && !word.support) || null;
}

// Sentence practice authored for Hẻm Hanzi, aligned to 新HSK教程1 (printed pages).
// Three 课文 contexts per lesson; 小语讲堂 groups follow textbook order.
// Examples are practice sentences, not a verbatim transcript of the textbook.
const lessonPatternGroups = [
 [
  {
   "title": "Chào AI và người đối diện",
   "pages": "1",
   "note": "Tên hoặc cách xưng hô có thể đứng trước lời chào.",
   "examples": [
    [
     "小语，你好！",
     "Xiǎoyǔ, nǐ hǎo!",
     "Tiểu Ngữ, chào bạn!"
    ],
    [
     "王老师，您好！",
     "Wáng lǎoshī, nín hǎo!",
     "Em chào cô/thầy Vương!"
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Chào người đối diện",
     "forms": [
      [
       {
        "text": "(Cách xưng hô)",
        "category": "people"
       },
       {
        "text": "你好／您好",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence",
     "note": "Có thể gọi người nghe trước lời chào; 您好 lịch sự hơn 你好."
    }
   ]
  },
  {
   "title": "Chào cả lớp",
   "pages": "2",
   "note": "大家 chỉ mọi người; 你们 chỉ nhiều người nghe. 您 là cách gọi lịch sự.",
   "examples": [
    [
     "大家好！",
     "Dàjiā hǎo!",
     "Chào mọi người!"
    ],
    [
     "同学们，你们好！",
     "Tóngxuémen, nǐmen hǎo!",
     "Chào các bạn học!"
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Chào tập thể",
     "forms": [
      [
       {
        "text": "Người nghe",
        "category": "people",
        "syntaxRole": "subject"
       },
       {
        "text": "好",
        "category": "adjective",
        "syntaxRole": "predicate"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Cảm ơn, đáp lời và tạm biệt",
   "pages": "3",
   "note": "谢谢 để cảm ơn; 不客气 đáp lại lời cảm ơn; 再见 khi chia tay.",
   "examples": [
    [
     "谢谢老师！",
     "Xièxie lǎoshī!",
     "Em cảm ơn thầy/cô!"
    ],
    [
     "不客气！",
     "Bú kèqi!",
     "Không có gì!"
    ],
    [
     "老师，再见！",
     "Lǎoshī, zàijiàn!",
     "Em chào thầy/cô, hẹn gặp lại!"
    ],
    [
     "谢谢你！",
     "Xièxie nǐ!",
     "Cảm ơn bạn!"
    ],
    [
     "谢谢！不客气！",
     "Xièxie! Bú kèqi!",
     "Cảm ơn! Không có gì!"
    ],
    [
     "同学们，再见！",
     "Tóngxuémen, zàijiàn!",
     "Tạm biệt các bạn học!"
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Cảm ơn",
     "forms": [
      [
       {
        "text": "谢谢",
        "category": "verb"
       },
       {
        "text": "Người được cảm ơn",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Đáp lời cảm ơn",
     "forms": [],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "expression",
     "note": "不客气 là lời đáp khi được cảm ơn; học nguyên cụm."
    },
    {
     "id": "text-3-3",
     "title": "Tạm biệt",
     "forms": [
      [
       {
        "text": "(Cách xưng hô)",
        "category": "people"
       },
       {
        "text": "再见",
        "category": "verb",
        "syntaxRole": "predicate"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence",
     "note": "Có thể nói 再见 riêng hoặc gọi người nghe trước."
    }
   ]
  }
 ],
 [
  {
   "title": "Hỏi và giới thiệu tên",
   "pages": "5–6",
   "note": "请问 mở đầu câu hỏi lịch sự; 叫 + tên để tự giới thiệu.",
   "examples": [
    [
     "请问，你叫什么名字？",
     "Qǐngwèn, nǐ jiào shénme míngzi?",
     "Xin hỏi, bạn tên gì?"
    ],
    [
     "我叫王明。",
     "Wǒ jiào Wáng Míng.",
     "Tôi tên Vương Minh."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi và nói tên",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "叫",
        "category": "verb"
       },
       {
        "text": "Tên",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "(请问)",
        "category": "grammar"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "叫",
        "category": "verb"
       },
       {
        "text": "什么",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "名字",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence",
     "note": "请问 mở đầu lời hỏi lịch sự; đặt 什么 ở vị trí thông tin cần hỏi."
    }
   ]
  },
  {
   "title": "Nhận nhầm người và xin lỗi",
   "pages": "7",
   "note": "对不起 dùng để xin lỗi; 没关系 hoặc 没事 là lời đáp khi việc không nghiêm trọng.",
   "examples": [
    [
     "我不是李文。",
     "Wǒ bú shì Lǐ Wén.",
     "Tôi không phải Lý Văn."
    ],
    [
     "对不起！",
     "Duìbuqǐ!",
     "Xin lỗi!"
    ],
    [
     "没关系。",
     "Méi guānxi.",
     "Không sao."
    ],
    [
     "他不是王老师。",
     "Tā bú shì Wáng lǎoshī.",
     "Anh ấy không phải thầy Vương."
    ],
    [
     "老师，对不起！",
     "Lǎoshī, duìbuqǐ!",
     "Thưa thầy/cô, em xin lỗi!"
    ],
    [
     "对不起！没关系。",
     "Duìbuqǐ! Méi guānxi.",
     "Xin lỗi! Không sao."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Phủ định danh tính",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "Danh từ / tên",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Xin lỗi",
     "forms": [],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "expression",
     "note": "对不起 là lời xin lỗi cố định; có thể gọi người nghe trước lời xin lỗi."
    },
    {
     "id": "text-2-3",
     "title": "Đáp lời xin lỗi",
     "forms": [],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "expression",
     "note": "没关系 là lời đáp lịch sự khi người khác xin lỗi."
    }
   ]
  },
  {
   "title": "Làm quen",
   "pages": "8–9",
   "note": "很高兴认识… là lời nói khi gặp và làm quen; 也 thêm ý tương tự.",
   "examples": [
    [
     "很高兴认识你！",
     "Hěn gāoxìng rènshi nǐ!",
     "Rất vui được làm quen với bạn!"
    ],
    [
     "我也很高兴。",
     "Wǒ yě hěn gāoxìng.",
     "Tôi cũng rất vui."
    ],
    [
     "很高兴认识您！",
     "Hěn gāoxìng rènshi nín!",
     "Rất vui được làm quen với thầy/cô!"
    ],
    [
     "老师也很高兴。",
     "Lǎoshī yě hěn gāoxìng.",
     "Thầy/cô cũng rất vui."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Lời làm quen",
     "forms": [
      [
       {
        "text": "很",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "高兴",
        "category": "adjective"
       },
       {
        "text": "认识",
        "category": "verb"
       },
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Đáp lại ý tương tự",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "很",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "高兴",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Trật tự câu cơ bản · Chủ ngữ + vị ngữ (+ tân ngữ)",
   "pages": "8",
   "note": "Với câu có động từ mang tân ngữ, thường đặt chủ ngữ trước, động từ ở giữa, tân ngữ sau; 什么 giữ vị trí của phần cần hỏi. 不 đứng trước động từ hoặc 是.",
   "examples": [
    [
     "我叫小林。",
     "Wǒ jiào Xiǎolín.",
     "Tôi tên Tiểu Lâm."
    ],
    [
     "我认识王老师。",
     "Wǒ rènshi Wáng lǎoshī.",
     "Tôi quen cô/thầy Vương."
    ],
    [
     "你叫什么？",
     "Nǐ jiào shénme?",
     "Bạn tên gì?"
    ],
    [
     "我不认识你。",
     "Wǒ bú rènshi nǐ.",
     "Tôi không quen bạn."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Câu động từ cơ bản",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "Từ để hỏi",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  }
 ],
 [
  {
   "title": "Giới thiệu quốc tịch và ngôn ngữ",
   "pages": "10–11",
   "note": "Tên nước + 人 chỉ người nước đó; 中文 là tiếng Trung.",
   "examples": [
    [
     "我是法国人。",
     "Wǒ shì Fǎguó rén.",
     "Tôi là người Pháp."
    ],
    [
     "她的中文老师是中国人。",
     "Tā de Zhōngwén lǎoshī shì Zhōngguó rén.",
     "Giáo viên tiếng Trung của cô ấy là người Trung Quốc."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Nói quốc tịch",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "Tên nước",
        "category": "noun",
        "syntaxRole": "attribute"
       },
       {
        "text": "人",
        "category": "people"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi danh tính và quốc tịch",
   "pages": "12–13",
   "note": "谁 hỏi ai; 哪国人 hỏi người nước nào; 这 giới thiệu người hoặc vật ở gần.",
   "examples": [
    [
     "这是谁？",
     "Zhè shì shéi?",
     "Đây là ai?"
    ],
    [
     "你女朋友是哪国人？",
     "Nǐ nǚpéngyou shì nǎ guó rén?",
     "Bạn gái bạn là người nước nào?"
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi danh tính hoặc quốc tịch",
     "forms": [
      [
       {
        "text": "这",
        "category": "people",
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "谁",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "哪",
        "category": "people"
       },
       {
        "text": "国",
        "category": "noun"
       },
       {
        "text": "人",
        "category": "people"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Gọi điện, hỏi thăm",
   "pages": "14",
   "note": "还 diễn tả vẫn còn; 想 + người diễn tả nhớ ai trong ngữ cảnh này.",
   "examples": [
    [
     "喂，姐姐，你还忙吗？",
     "Wèi, jiějie, nǐ hái máng ma?",
     "A lô, chị vẫn bận à?"
    ],
    [
     "我也想你。",
     "Wǒ yě xiǎng nǐ.",
     "Em cũng nhớ chị."
    ],
    [
     "你还好吗？",
     "Nǐ hái hǎo ma?",
     "Bạn vẫn khỏe chứ?"
    ],
    [
     "我也想姐姐。",
     "Wǒ yě xiǎng jiějie.",
     "Tôi cũng nhớ chị gái."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Hỏi còn bận không",
     "forms": [
      [
       {
        "text": "(Cách xưng hô)",
        "category": "people"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "还",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence",
     "note": "还 hỏi tình trạng còn tiếp diễn không; có thể gọi người nghe trước câu hỏi."
    },
    {
     "id": "text-3-2",
     "title": "Nói nhớ ai, thêm ý tương tự",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Câu với 是",
   "pages": "11",
   "note": "Chủ ngữ + 是 + danh từ/cụm danh từ; phủ định dùng 不是. Không dùng 是 như từ bắt buộc trước tính từ.",
   "examples": [
    [
     "他是学生。",
     "Tā shì xuéshēng.",
     "Anh ấy là học sinh/sinh viên."
    ],
    [
     "我不是老师。",
     "Wǒ bú shì lǎoshī.",
     "Tôi không phải giáo viên."
    ],
    [
     "这是谁的老师？",
     "Zhè shì shéi de lǎoshī?",
     "Đây là giáo viên của ai?"
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Câu định danh",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "Cụm danh từ",
        "category": "noun",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "Cụm danh từ",
        "category": "noun",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "谁",
        "category": "people"
       },
       {
        "text": "的",
        "category": "grammar"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Trợ từ kết cấu 的",
   "pages": "11–12",
   "note": "A + 的 + B: A bổ nghĩa cho B. Khi chỉ người thân hoặc quan hệ gần gũi, 的 đôi khi được lược bỏ.",
   "examples": [
    [
     "这是我的同学。",
     "Zhè shì wǒ de tóngxué.",
     "Đây là bạn học của tôi."
    ],
    [
     "她是我姐姐。",
     "Tā shì wǒ jiějie.",
     "Cô ấy là chị tôi."
    ],
    [
     "那是谁的名字？",
     "Nà shì shéi de míngzi?",
     "Đó là tên của ai?"
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Cụm sở hữu và quan hệ",
     "forms": [
      [
       {
        "text": "Người",
        "category": "people"
       },
       {
        "text": "的",
        "category": "grammar"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "Người thân",
        "category": "people"
       }
      ],
      [
       {
        "text": "谁",
        "category": "people"
       },
       {
        "text": "的",
        "category": "grammar"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "的 nối phần sở hữu với danh từ; có thể lược 的 khi nói quan hệ thân thuộc.",
     "kind": "phrase",
     "phraseExamples": [
      [
       "我的同学",
       "wǒ de tóngxué",
       "bạn học của tôi"
      ],
      [
       "我姐姐",
       "wǒ jiějie",
       "chị gái tôi"
      ],
      [
       "谁的名字",
       "shéi de míngzi",
       "tên của ai"
      ]
     ]
    }
   ]
  },
  {
   "title": "Câu hỏi có/không với 吗",
   "pages": "14–15",
   "note": "Thêm 吗 vào cuối câu trần thuật để hỏi có/không. Câu đã có 谁, 什么, 哪 để hỏi thông tin thường không cần 吗.",
   "examples": [
    [
     "你是中国人吗？",
     "Nǐ shì Zhōngguó rén ma?",
     "Bạn là người Trung Quốc phải không?"
    ],
    [
     "你忙吗？",
     "Nǐ máng ma?",
     "Bạn bận không?"
    ],
    [
     "我不忙。",
     "Wǒ bù máng.",
     "Tôi không bận."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Hỏi có/không và đáp phủ định",
     "forms": [
      [
       {
        "text": "Câu trần thuật",
        "category": null
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  }
 ],
 [
  {
   "title": "Hỏi số học sinh",
   "pages": "19",
   "note": "多少 hỏi số lượng, không giới hạn ở số nhỏ.",
   "examples": [
    [
     "你有多少个学生？",
     "Nǐ yǒu duōshao ge xuéshēng?",
     "Bạn có bao nhiêu học sinh?"
    ],
    [
     "我有三十个学生。",
     "Wǒ yǒu sānshí ge xuéshēng.",
     "Tôi có ba mươi học sinh."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi và đáp số lượng",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "多少",
        "category": "people"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "Số từ",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi số người trong gia đình",
   "pages": "21–22",
   "note": "口 dùng để đếm số thành viên gia đình; 和 nối danh từ hoặc người.",
   "examples": [
    [
     "你家有几口人？",
     "Nǐ jiā yǒu jǐ kǒu rén?",
     "Nhà bạn có mấy người?"
    ],
    [
     "我家有三口人：爸爸、妈妈和我。",
     "Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.",
     "Nhà tôi có ba người: ba, mẹ và tôi."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Đếm thành viên gia đình",
     "forms": [
      [
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "家",
        "category": "noun"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "口",
        "category": "measure"
       },
       {
        "text": "人",
        "category": "people"
       }
      ],
      [
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "家",
        "category": "noun"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "口",
        "category": "measure"
       },
       {
        "text": "人",
        "category": "people"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi con cái và tuổi",
   "pages": "24–25",
   "note": "几岁 thường dùng để hỏi tuổi trẻ nhỏ; 多大 có phạm vi hỏi tuổi rộng hơn.",
   "examples": [
    [
     "你女儿多大？",
     "Nǐ nǚ’ér duō dà?",
     "Con gái bạn bao nhiêu tuổi?"
    ],
    [
     "我儿子今年六岁。",
     "Wǒ érzi jīnnián liù suì.",
     "Con trai tôi năm nay sáu tuổi."
    ],
    [
     "你有几个孩子？",
     "Nǐ yǒu jǐ ge háizi?",
     "Bạn có mấy đứa con?"
    ],
    [
     "她有几个哥哥？",
     "Tā yǒu jǐ ge gēge?",
     "Cô ấy có mấy anh trai?"
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Hỏi và nói tuổi",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "多",
        "category": "people",
        "syntaxRole": "adverbial"
       },
       {
        "text": "大",
        "category": "adjective"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(今年)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "岁",
        "category": "measure"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence",
     "note": "多大 hỏi tuổi; 今年 có thể lược nếu ngữ cảnh rõ."
    },
    {
     "id": "text-3-2",
     "title": "Hỏi số con",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "个",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Câu với 有 · Sở hữu",
   "pages": "19",
   "note": "Chủ ngữ + 有 + đối tượng sở hữu; phủ định là 没有, không phải 不有.",
   "examples": [
    [
     "我有两个孩子。",
     "Wǒ yǒu liǎng ge háizi.",
     "Tôi có hai đứa con."
    ],
    [
     "她没有妹妹。",
     "Tā méiyǒu mèimei.",
     "Cô ấy không có em gái."
    ],
    [
     "你有哥哥吗？",
     "Nǐ yǒu gēge ma?",
     "Bạn có anh trai không?"
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Sở hữu",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "没有",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Cách nói số · 二 và 两",
   "pages": "20–21",
   "note": "Dùng 二 khi đọc số đếm thông thường như 二十, 十二 (số thứ tự dùng 第 trước số); 两 thường trước lượng từ và có thể đứng trước 百、千. Dùng 零 cho vị trí số bị khuyết khi cần.",
   "examples": [
    [
     "我有二十个学生。",
     "Wǒ yǒu èrshí ge xuéshēng.",
     "Tôi có hai mươi học sinh."
    ],
    [
     "他有两个哥哥。",
     "Tā yǒu liǎng ge gēge.",
     "Anh ấy có hai anh trai."
    ],
    [
     "一百零五。",
     "Yì bǎi líng wǔ.",
     "Một trăm lẻ năm."
    ],
    [
     "两千三百。",
     "Liǎng qiān sān bǎi.",
     "Hai nghìn ba trăm."
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "二 và 两 trước số hoặc lượng từ",
     "forms": [
      [
       {
        "text": "二",
        "category": "number"
       },
       {
        "text": "十",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "两",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "二十个学生",
       "èrshí ge xuéshēng",
       "hai mươi học sinh"
      ],
      [
       "两个哥哥",
       "liǎng ge gēge",
       "hai anh trai"
      ]
     ],
     "note": "Dùng 二 trong 二十; dùng 两 trước lượng từ trong 两个."
    },
    {
     "id": "grammar-2-2",
     "title": "Đọc số hàng trăm, nghìn",
     "forms": [
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "百",
        "category": "number"
       },
       {
        "text": "零",
        "category": "number"
       },
       {
        "text": "Số",
        "category": "number"
       }
      ],
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "千",
        "category": "number"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "百",
        "category": "number"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "一百零五",
       "yì bǎi líng wǔ",
       "một trăm lẻ năm"
      ],
      [
       "两千三百",
       "liǎng qiān sān bǎi",
       "hai nghìn ba trăm"
      ]
     ],
     "note": "一百零五 có hàng chục bằng 0 nên thêm 零; 两千三百 không có hàng nhỏ hơn phía sau nên không thêm 零."
    }
   ]
  },
  {
   "title": "Trợ từ 呢 · Hỏi lại",
   "pages": "23",
   "note": "Nêu một người hoặc chủ đề rồi thêm 呢 để hỏi về phần tương ứng; dựa vào ngữ cảnh trước đó.",
   "examples": [
    [
     "我有一个妹妹，你呢？",
     "Wǒ yǒu yí ge mèimei, nǐ ne?",
     "Tôi có một em gái, còn bạn?"
    ],
    [
     "我是学生，她呢？",
     "Wǒ shì xuéshēng, tā ne?",
     "Tôi là sinh viên, còn cô ấy thì sao?"
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Hỏi lại theo chủ đề",
     "forms": [
      [
       {
        "text": "Câu trước，",
        "category": null
       },
       {
        "text": "Chủ đề mới",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Số + lượng từ (+ danh từ)",
   "pages": "23",
   "note": "Khi đếm sự vật, thường phải dùng lượng từ giữa số và danh từ. Có thể bỏ danh từ khi đã rõ đối tượng.",
   "examples": [
    [
     "我有三个哥哥。",
     "Wǒ yǒu sān ge gēge.",
     "Tôi có ba anh trai."
    ],
    [
     "她家有五口人。",
     "Tā jiā yǒu wǔ kǒu rén.",
     "Nhà cô ấy có năm người."
    ],
    [
     "你有几个学生？我有十个。",
     "Nǐ yǒu jǐ ge xuéshēng? Wǒ yǒu shí ge.",
     "Bạn có mấy học sinh? Tôi có mười."
    ]
   ],
   "id": "grammar-4",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-4-1",
     "title": "Cụm số lượng",
     "forms": [
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "三个哥哥",
       "sān ge gēge",
       "ba anh trai"
      ],
      [
       "五口人",
       "wǔ kǒu rén",
       "năm thành viên gia đình"
      ],
      [
       "几个学生",
       "jǐ ge xuéshēng",
       "mấy học sinh"
      ],
      [
       "十个",
       "shí ge",
       "mười người/cái (đã rõ đối tượng)"
      ]
     ],
     "note": "Danh từ có thể lược khi đã rõ đối tượng."
    }
   ]
  }
 ],
 [
  {
   "title": "Hỏi ngày và thứ",
   "pages": "28",
   "note": "Hỏi ngày bằng 几号; hỏi thứ bằng 星期几. Có thể nói 星期日 hoặc 星期天.",
   "examples": [
    [
     "今天几号？",
     "Jīntiān jǐ hào?",
     "Hôm nay ngày mấy?"
    ],
    [
     "今天五月三号。",
     "Jīntiān wǔ yuè sān hào.",
     "Hôm nay là ngày 3 tháng 5."
    ],
    [
     "今天星期几？",
     "Jīntiān xīngqī jǐ?",
     "Hôm nay thứ mấy?"
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi và đáp ngày, thứ",
     "forms": [
      [
       {
        "text": "今天",
        "category": "time",
        "syntaxRole": "subject"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "号",
        "category": "measure"
       }
      ],
      [
       {
        "text": "今天",
        "category": "time",
        "syntaxRole": "subject"
       },
       {
        "text": "Tháng ngày",
        "category": "time",
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "今天",
        "category": "time",
        "syntaxRole": "subject"
       },
       {
        "text": "星期",
        "category": "time"
       },
       {
        "text": "几",
        "category": "people"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Nói về khả năng nấu ăn",
   "pages": "30–31",
   "note": "会 hỏi kỹ năng đã học; 什么 đặt ở vị trí món ăn cần hỏi.",
   "examples": [
    [
     "你会做什么菜？",
     "Nǐ huì zuò shénme cài?",
     "Bạn biết nấu món gì?"
    ],
    [
     "我会做面条儿。",
     "Wǒ huì zuò miàntiáor.",
     "Tôi biết làm mì."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi kỹ năng cụ thể",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "什么",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Tan làm và khen đồ vật",
   "pages": "32",
   "note": "真 + tính từ thể hiện lời khen hoặc cảm thán; 喜欢 + đối tượng mình thích.",
   "examples": [
    [
     "你的新电脑真好看！",
     "Nǐ de xīn diànnǎo zhēn hǎokàn!",
     "Máy tính mới của bạn đẹp thật!"
    ],
    [
     "我也喜欢它。",
     "Wǒ yě xǐhuan tā.",
     "Tôi cũng thích nó."
    ],
    [
     "你的电脑真新！",
     "Nǐ de diànnǎo zhēn xīn!",
     "Máy tính của bạn mới thật!"
    ],
    [
     "我也喜欢做饭。",
     "Wǒ yě xǐhuan zuò fàn.",
     "Tôi cũng thích nấu ăn."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Khen bằng 真",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "真",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Thêm sở thích tương tự",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "喜欢",
        "category": "verb"
       },
       {
        "text": "Đối tượng / hành động",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Cách diễn đạt thời gian · Năm, tháng, ngày, thứ",
   "pages": "29",
   "note": "Thứ tự từ lớn đến nhỏ: năm → tháng → ngày → thứ. Năm thường đọc từng chữ số; 日 trang trọng hơn 号 trong cách nói ngày.",
   "examples": [
    [
     "二零二六年十二月六号。",
     "Èr líng èr liù nián shí’èr yuè liù hào.",
     "Ngày 6 tháng 12 năm 2026."
    ],
    [
     "今天星期日。",
     "Jīntiān xīngqīrì.",
     "Hôm nay là Chủ nhật."
    ],
    [
     "今天六月二号。",
     "Jīntiān liù yuè èr hào.",
     "Hôm nay là ngày 2 tháng 6."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Cụm ngày tháng và thứ",
     "forms": [
      [
       {
        "text": "Năm",
        "category": "number"
       },
       {
        "text": "年",
        "category": "time"
       },
       {
        "text": "Tháng",
        "category": "number"
       },
       {
        "text": "月",
        "category": "time"
       },
       {
        "text": "Ngày",
        "category": "number"
       },
       {
        "text": "日／号",
        "category": "time"
       }
      ],
      [
       {
        "text": "Tháng",
        "category": "number"
       },
       {
        "text": "月",
        "category": "time"
       },
       {
        "text": "Ngày",
        "category": "number"
       },
       {
        "text": "日／号",
        "category": "time"
       }
      ],
      [
       {
        "text": "星期",
        "category": "time"
       },
       {
        "text": "Số／日／天",
        "category": null
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "二零二六年十二月六号",
       "èr líng èr liù nián shí’èr yuè liù hào",
       "ngày 6 tháng 12 năm 2026"
      ],
      [
       "星期日",
       "xīngqīrì",
       "chủ nhật"
      ],
      [
       "六月二号",
       "liù yuè èr hào",
       "ngày 2 tháng 6"
      ]
     ],
     "note": "Nói theo thứ tự năm, tháng, ngày; có thể bỏ cả phần năm."
    }
   ]
  },
  {
   "title": "Câu vị ngữ danh từ",
   "pages": "29–30",
   "note": "Trong câu xác định thời gian, ngày tháng hoặc tuổi, danh từ/cụm danh từ có thể trực tiếp làm vị ngữ, không cần 是.",
   "examples": [
    [
     "今天星期一。",
     "Jīntiān xīngqīyī.",
     "Hôm nay là thứ Hai."
    ],
    [
     "我妹妹十二岁。",
     "Wǒ mèimei shí’èr suì.",
     "Em gái tôi mười hai tuổi."
    ],
    [
     "今天几月几号？",
     "Jīntiān jǐ yuè jǐ hào?",
     "Hôm nay ngày mấy tháng mấy?"
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Vị ngữ danh từ: ngày hoặc tuổi",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Ngày／thứ",
        "category": "time",
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "岁",
        "category": "measure"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "月",
        "category": "time"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "号",
        "category": "time"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence",
     "note": "Ngày, thứ và tuổi có thể làm vị ngữ trực tiếp, không cần 是."
    }
   ]
  },
  {
   "title": "Động từ năng nguyện 会",
   "pages": "31",
   "note": "会 + động từ nói về kỹ năng đã học; 不会 là chưa biết làm; 会…吗 dùng để hỏi khả năng.",
   "examples": [
    [
     "我会做饭。",
     "Wǒ huì zuò fàn.",
     "Tôi biết nấu ăn."
    ],
    [
     "我不会做饺子。",
     "Wǒ bú huì zuò jiǎozi.",
     "Tôi không biết làm sủi cảo."
    ],
    [
     "你会做面条儿吗？",
     "Nǐ huì zuò miàntiáor ma?",
     "Bạn biết làm mì không?"
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Kỹ năng đã học",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  }
 ],
 [
  {
   "title": "Xin số điện thoại",
   "pages": "36",
   "note": "多少 hỏi số; trong số điện thoại, 一 thường được đọc yāo và các chữ số đọc riêng.",
   "examples": [
    [
     "你的手机号是多少？",
     "Nǐ de shǒujīhào shì duōshao?",
     "Số di động của bạn là bao nhiêu?"
    ],
    [
     "我的手机号是一三八……。",
     "Wǒ de shǒujīhào shì yāo sān bā…",
     "Số di động của tôi bắt đầu bằng 138…"
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi và nói số điện thoại",
     "forms": [
      [
       {
        "text": "手机号",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "多少",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "手机号",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "Chuỗi chữ số",
        "category": "number",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Đi siêu thị mua đồ",
   "pages": "37",
   "note": "去 + địa điểm; 买 + thứ muốn mua; 哪儿 hỏi nơi đến.",
   "examples": [
    [
     "明天你去哪儿？",
     "Míngtiān nǐ qù nǎr?",
     "Ngày mai bạn đi đâu?"
    ],
    [
     "我想去超市买牛奶。",
     "Wǒ xiǎng qù chāoshì mǎi niúnǎi.",
     "Tôi muốn đi siêu thị mua sữa."
    ],
    [
     "今天你去哪儿？",
     "Jīntiān nǐ qù nǎr?",
     "Hôm nay bạn đi đâu?"
    ],
    [
     "我想去饭店吃包子。",
     "Wǒ xiǎng qù fàndiàn chī bāozi.",
     "Tôi muốn đến quán ăn ăn bánh bao."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi nơi đến",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "哪儿",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Nói mục đích đi đâu",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Ăn tối và chọn phương tiện",
   "pages": "39",
   "note": "吃晚饭 là ăn tối; 非常 đứng trước tính từ, 怎么 hỏi phương thức.",
   "examples": [
    [
     "我们去哪儿吃晚饭？",
     "Wǒmen qù nǎr chī wǎnfàn?",
     "Chúng ta đi đâu ăn tối?"
    ],
    [
     "那边的包子非常好吃。",
     "Nàbiān de bāozi fēicháng hǎochī.",
     "Bánh bao bên đó rất ngon."
    ],
    [
     "我们坐出租车去。",
     "Wǒmen zuò chūzūchē qù.",
     "Chúng ta đi bằng taxi."
    ],
    [
     "你们去哪儿买东西？",
     "Nǐmen qù nǎr mǎi dōngxi?",
     "Các bạn đi đâu mua đồ?"
    ],
    [
     "米饭非常好吃。",
     "Mǐfàn fēicháng hǎochī.",
     "Cơm rất ngon."
    ],
    [
     "姐姐坐出租车去。",
     "Jiějie zuò chūzūchē qù.",
     "Chị gái đi bằng taxi."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Hỏi nơi thực hiện hành động",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "哪儿",
        "category": "people",
        "syntaxRole": "object"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Nhấn mạnh tính chất",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "非常",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-3",
     "title": "Nói phương tiện",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "坐",
        "category": "verb"
       },
       {
        "text": "Phương tiện",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "去",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Động từ năng nguyện 想",
   "pages": "38",
   "note": "想 + động từ biểu thị ý muốn hoặc dự định; 不想 là không muốn. Khác 想 + người (nhớ ai).",
   "examples": [
    [
     "我想买牛奶。",
     "Wǒ xiǎng mǎi niúnǎi.",
     "Tôi muốn mua sữa bò."
    ],
    [
     "我不想吃米饭。",
     "Wǒ bù xiǎng chī mǐfàn.",
     "Tôi không muốn ăn cơm."
    ],
    [
     "你想去哪儿？",
     "Nǐ xiǎng qù nǎr?",
     "Bạn muốn đi đâu?"
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Ý muốn hoặc dự định",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "哪儿",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Câu liên động · Mục đích và phương thức",
   "pages": "40",
   "note": "Hai cụm động từ nối tiếp có cùng chủ ngữ. 去 + nơi chốn + hành động chỉ mục đích; 坐 + phương tiện + 去 chỉ cách di chuyển.",
   "examples": [
    [
     "我去超市买东西。",
     "Wǒ qù chāoshì mǎi dōngxi.",
     "Tôi đi siêu thị mua đồ."
    ],
    [
     "我们去那边吃包子。",
     "Wǒmen qù nàbiān chī bāozi.",
     "Chúng ta qua bên đó ăn bánh bao."
    ],
    [
     "他坐出租车去超市。",
     "Tā zuò chūzūchē qù chāoshì.",
     "Anh ấy đi taxi đến siêu thị."
    ],
    [
     "我坐出租车去饭店。",
     "Wǒ zuò chūzūchē qù fàndiàn.",
     "Tôi đi taxi đến quán ăn."
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Liên động chỉ mục đích",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "note": "Đi đến đâu trước, làm gì tại đó sau. Cụm hành động thứ hai cho biết mục đích.",
     "kind": "sentence"
    },
    {
     "id": "grammar-2-2",
     "title": "Liên động chỉ phương thức",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "坐",
        "category": "verb"
       },
       {
        "text": "Phương tiện",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "note": "坐 + phương tiện đứng trước 去 để nói cách đến nơi.",
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Đại từ nghi vấn 怎么",
   "pages": "41",
   "note": "怎么 đứng trước động từ để hỏi cách thực hiện; khác 什么 dùng để hỏi đối tượng.",
   "examples": [
    [
     "我们怎么去？",
     "Wǒmen zěnme qù?",
     "Chúng ta đi bằng cách nào?"
    ],
    [
     "这个菜怎么做？",
     "Zhège cài zěnme zuò?",
     "Món này làm thế nào?"
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Hỏi cách thực hiện",
     "forms": [
      [
       {
        "text": "Chủ ngữ / chủ đề",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "怎么",
        "category": "people",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence",
     "note": "怎么 đứng trước hành động để hỏi cách thực hiện; chủ đề có thể là đối tượng được làm."
    }
   ]
  }
 ],
 [
  {
   "title": "Hỏi giờ và hẹn gặp",
   "pages": "46",
   "note": "几点 hỏi giờ; 见 dùng khi hẹn gặp.",
   "examples": [
    [
     "现在几点？",
     "Xiànzài jǐ diǎn?",
     "Bây giờ mấy giờ?"
    ],
    [
     "我们下午三点见吧！",
     "Wǒmen xiàwǔ sān diǎn jiàn ba!",
     "Ba giờ chiều mình gặp nhau nha!"
    ],
    [
     "现在几点了？",
     "Xiànzài jǐ diǎn le?",
     "Bây giờ mấy giờ rồi?"
    ],
    [
     "我们上午九点见吧！",
     "Wǒmen shàngwǔ jiǔ diǎn jiàn ba!",
     "Chín giờ sáng chúng ta gặp nhé!"
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi giờ",
     "forms": [
      [
       {
        "text": "现在",
        "category": "time",
        "syntaxRole": "subject"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "点",
        "category": "measure"
       }
      ],
      [
       {
        "text": "现在",
        "category": "time",
        "syntaxRole": "subject"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "点",
        "category": "measure"
       },
       {
        "text": "了",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Hẹn gặp",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "见",
        "category": "verb"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hẹn đi xem phim và lịch học",
   "pages": "49",
   "note": "有事 nói có việc; 上课、下课 chỉ bắt đầu hoặc kết thúc buổi học.",
   "examples": [
    [
     "你下午有事吗？",
     "Nǐ xiàwǔ yǒu shì ma?",
     "Chiều bạn có việc không?"
    ],
    [
     "我下午两点上课。",
     "Wǒ xiàwǔ liǎng diǎn shàngkè.",
     "Tôi học lúc hai giờ chiều."
    ],
    [
     "明天去看电影吧！",
     "Míngtiān qù kàn diànyǐng ba!",
     "Mai đi xem phim nha!"
    ],
    [
     "你晚上有事吗？",
     "Nǐ wǎnshang yǒu shì ma?",
     "Tối nay bạn có việc không?"
    ],
    [
     "我上午八点上课。",
     "Wǒ shàngwǔ bā diǎn shàngkè.",
     "Tôi vào học lúc tám giờ sáng."
    ],
    [
     "晚上去吃晚饭吧！",
     "Wǎnshang qù chī wǎnfàn ba!",
     "Tối đi ăn cơm nhé!"
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi có việc không",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "事",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Nói lịch học",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-3",
     "title": "Rủ đi đâu",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Giờ làm và việc nhà",
   "pages": "52",
   "note": "在家 nói ở nhà; khoảng thời gian + 后 nói sau bao lâu.",
   "examples": [
    [
     "我晚上七点下班。",
     "Wǒ wǎnshang qī diǎn xiàbān.",
     "Tôi tan làm lúc bảy giờ tối."
    ],
    [
     "十分钟后见！",
     "Shí fēnzhōng hòu jiàn!",
     "Mười phút nữa gặp nha!"
    ],
    [
     "我下午五点下班。",
     "Wǒ xiàwǔ wǔ diǎn xiàbān.",
     "Tôi tan làm lúc năm giờ chiều."
    ],
    [
     "五分钟后见！",
     "Wǔ fēnzhōng hòu jiàn!",
     "Năm phút nữa gặp nhé!"
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Nói giờ làm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Cụm thời gian sau bao lâu",
     "forms": [
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Đơn vị thời gian",
        "category": "time"
       },
       {
        "text": "后",
        "category": "time"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "十分钟后",
       "shí fēnzhōng hòu",
       "mười phút sau"
      ],
      [
       "五分钟后",
       "wǔ fēnzhōng hòu",
       "năm phút sau"
      ]
     ],
     "note": "Đặt 后 sau khoảng thời gian. Cả cụm chỉ mốc thời gian sau đó."
    }
   ]
  },
  {
   "title": "Cách diễn đạt giờ · 点、分、半",
   "pages": "47",
   "note": "Phần ngày + giờ + phút. 两点 là hai giờ; 半 là 30 phút. 分 có thể lược khi số phút rõ, nhưng giữ khi cần tránh nhầm.",
   "examples": [
    [
     "现在上午八点四十分。",
     "Xiànzài shàngwǔ bā diǎn sìshí fēn.",
     "Bây giờ là 8 giờ 40 sáng."
    ],
    [
     "我们十点半下课。",
     "Wǒmen shí diǎn bàn xiàkè.",
     "Chúng tôi tan học lúc mười giờ rưỡi."
    ],
    [
     "晚上九点零五分。",
     "Wǎnshang jiǔ diǎn líng wǔ fēn.",
     "9 giờ 05 tối."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Cụm giờ, phút hoặc nửa giờ",
     "forms": [
      [
       {
        "text": "Buổi (nếu có)",
        "category": "time"
       },
       {
        "text": "Giờ",
        "category": "number"
       },
       {
        "text": "点",
        "category": "measure"
       },
       {
        "text": "Phút",
        "category": "number"
       },
       {
        "text": "分",
        "category": "measure"
       }
      ],
      [
       {
        "text": "Giờ",
        "category": "number"
       },
       {
        "text": "点",
        "category": "measure"
       },
       {
        "text": "半",
        "category": "number"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "上午八点四十分",
       "shàngwǔ bā diǎn sìshí fēn",
       "8 giờ 40 sáng"
      ],
      [
       "十点半",
       "shí diǎn bàn",
       "10 giờ rưỡi"
      ],
      [
       "晚上九点零五分",
       "wǎnshang jiǔ diǎn líng wǔ fēn",
       "9 giờ 05 tối"
      ]
     ],
     "note": "两点 là hai giờ; 半 là nửa giờ."
    }
   ]
  },
  {
   "title": "Trợ từ 吧 · Đề nghị",
   "pages": "47–48",
   "note": "Đặt 吧 cuối câu để rủ, đề nghị hoặc làm mềm lời yêu cầu; không phải trợ từ hỏi có/không như 吗.",
   "examples": [
    [
     "我们去电影院吧！",
     "Wǒmen qù diànyǐngyuàn ba!",
     "Mình đi rạp phim nhé!"
    ],
    [
     "下午两点见吧。",
     "Xiàwǔ liǎng diǎn jiàn ba.",
     "Hai giờ chiều gặp nhé."
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Đề nghị hoặc rủ rê",
     "forms": [
      [
       {
        "text": "(Chủ ngữ)",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Vị trí trạng ngữ thời gian và phó từ",
   "pages": "49–50",
   "note": "Thời gian thường đứng trước hoặc sau chủ ngữ nhưng trước vị ngữ. Phó từ 不、也… thường đứng trước động từ/tính từ.",
   "examples": [
    [
     "明天我不上班。",
     "Míngtiān wǒ bú shàngbān.",
     "Ngày mai tôi không đi làm."
    ],
    [
     "我上午也有课。",
     "Wǒ shàngwǔ yě yǒu kè.",
     "Buổi sáng tôi cũng có tiết học."
    ],
    [
     "她下午四点下课。",
     "Tā xiàwǔ sì diǎn xiàkè.",
     "Cô ấy tan học lúc bốn giờ chiều."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Trạng ngữ đứng trước vị ngữ",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Trợ từ 呢 · Câu trần thuật",
   "pages": "50",
   "note": "呢 cuối câu trần thuật làm nổi bật sự việc đang được nói tới hoặc sắc thái nhấn mạnh; không phải lúc nào cũng mang nghĩa đang.",
   "examples": [
    [
     "我下午还有课呢。",
     "Wǒ xiàwǔ hái yǒu kè ne.",
     "Chiều tôi vẫn còn tiết học đấy."
    ],
    [
     "他晚上有事呢。",
     "Tā wǎnshang yǒu shì ne.",
     "Tối anh ấy có việc đấy."
    ]
   ],
   "id": "grammar-4",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-4-1",
     "title": "Nhấn mạnh tình hình",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "(还)",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence",
     "note": "呢 cuối câu nhấn mạnh tình hình hiện tại, không nhất thiết chỉ hành động đang diễn ra."
    }
   ]
  }
 ],
 [
  {
   "title": "Tìm mèo và mô tả vị trí",
   "pages": "55",
   "note": "Dùng 哪儿 hỏi vị trí; 看见 nói đã nhìn thấy, 没看见 nói chưa nhìn thấy.",
   "examples": [
    [
     "小猫在哪儿？",
     "Xiǎomāo zài nǎr?",
     "Mèo con ở đâu?"
    ],
    [
     "它在桌子下。",
     "Tā zài zhuōzi xià.",
     "Nó ở dưới bàn."
    ],
    [
     "我没看见它。",
     "Wǒ méi kànjiàn tā.",
     "Tôi không nhìn thấy nó."
    ],
    [
     "我没看见小猫。",
     "Wǒ méi kànjiàn xiǎomāo.",
     "Tôi không nhìn thấy mèo con."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi và nói vị trí",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "verb"
       },
       {
        "text": "哪儿",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "verb"
       },
       {
        "text": "Vật mốc",
        "category": "noun"
       },
       {
        "text": "Phương vị",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Phủ định việc nhìn thấy",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "没",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "看见",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hẹn ở trường",
   "pages": "57",
   "note": "Ở đâu làm gì: 在 + địa điểm + hành động. 能 hỏi khả năng đến đúng giờ.",
   "examples": [
    [
     "我们在学校书店前见吧。",
     "Wǒmen zài xuéxiào shūdiàn qián jiàn ba.",
     "Mình gặp trước hiệu sách của trường nhé."
    ],
    [
     "你下午两点能到吗？",
     "Nǐ xiàwǔ liǎng diǎn néng dào ma?",
     "Hai giờ chiều bạn tới được không?"
    ],
    [
     "我们在医院前见吧。",
     "Wǒmen zài yīyuàn qián jiàn ba.",
     "Chúng ta gặp trước bệnh viện nhé."
    ],
    [
     "你上午十点能到吗？",
     "Nǐ shàngwǔ shí diǎn néng dào ma?",
     "Bạn có thể đến lúc mười giờ sáng không?"
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hẹn ở một nơi",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "见",
        "category": "verb"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Hỏi khả năng theo thời điểm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "能",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Nói về công việc và ăn trưa",
   "pages": "59",
   "note": "没吃饭 nói chưa ăn; 也 đứng trước vị ngữ để thêm thông tin tương tự.",
   "examples": [
    [
     "你吃午饭了吗？",
     "Nǐ chī wǔfàn le ma?",
     "Bạn ăn trưa chưa?"
    ],
    [
     "还没吃呢。",
     "Hái méi chī ne.",
     "Vẫn chưa ăn."
    ],
    [
     "我妈妈也在医院工作。",
     "Wǒ māma yě zài yīyuàn gōngzuò.",
     "Mẹ tôi cũng làm việc ở bệnh viện."
    ],
    [
     "我哥哥也在学校工作。",
     "Wǒ gēge yě zài xuéxiào gōngzuò.",
     "Anh trai tôi cũng làm việc ở trường."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Hỏi đã làm chưa",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "还",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "没",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Thêm địa điểm làm việc",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Từ chỉ phương vị",
   "pages": "56",
   "note": "Danh từ + phương vị: 上、下、里、外、前、后… chỉ vị trí so với vật mốc.",
   "examples": [
    [
     "房间外有一只小猫。",
     "Fángjiān wài yǒu yì zhī xiǎomāo.",
     "Có một con mèo nhỏ ở ngoài phòng."
    ],
    [
     "我没看见桌子下的小猫。",
     "Wǒ méi kànjiàn zhuōzi xià de xiǎomāo.",
     "Tôi không nhìn thấy con mèo nhỏ dưới bàn."
    ],
    [
     "他在书店前。",
     "Tā zài shūdiàn qián.",
     "Anh ấy ở trước hiệu sách."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Cụm chỉ vị trí tương đối",
     "forms": [
      [
       {
        "text": "Vật mốc",
        "category": "noun"
       },
       {
        "text": "Phương vị",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Vật mốc",
        "category": "noun"
       },
       {
        "text": "Phương vị",
        "category": "noun"
       },
       {
        "text": "的",
        "category": "grammar"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "房间外",
       "fángjiān wài",
       "bên ngoài phòng"
      ],
      [
       "桌子下的小猫",
       "zhuōzi xià de xiǎomāo",
       "mèo con dưới bàn"
      ],
      [
       "书店前",
       "shūdiàn qián",
       "trước hiệu sách"
      ]
     ],
     "note": "Phương vị đứng sau vật mốc; thêm 的 để bổ nghĩa danh từ."
    }
   ]
  },
  {
   "title": "Giới từ 在 · Địa điểm + hành động",
   "pages": "57",
   "note": "Chủ ngữ + 在 + địa điểm + động từ. Nếu chỉ nói ai/vật ở đâu, 在 tự làm vị ngữ.",
   "examples": [
    [
     "我在学校吃午饭。",
     "Wǒ zài xuéxiào chī wǔfàn.",
     "Tôi ăn trưa ở trường."
    ],
    [
     "爸爸不在医院工作。",
     "Bàba bú zài yīyuàn gōngzuò.",
     "Ba không làm việc ở bệnh viện."
    ],
    [
     "你在哪儿工作？",
     "Nǐ zài nǎr gōngzuò?",
     "Bạn làm việc ở đâu?"
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Nơi thực hiện hành động",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "哪儿",
        "category": "people"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Động từ năng nguyện 能",
   "pages": "58",
   "note": "能 + động từ biểu thị khả năng hoặc điều kiện thực tế; 不能 nói không thể. Không đồng nhất mọi trường hợp với 会.",
   "examples": [
    [
     "我今天能去学校。",
     "Wǒ jīntiān néng qù xuéxiào.",
     "Hôm nay tôi có thể đến trường."
    ],
    [
     "我下午不能到。",
     "Wǒ xiàwǔ bù néng dào.",
     "Chiều tôi không thể tới."
    ],
    [
     "你能去书店吗？",
     "Nǐ néng qù shūdiàn ma?",
     "Bạn có thể đến hiệu sách không?"
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Khả năng hoặc điều kiện thực tế",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "能",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "能",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time"
       },
       {
        "text": "能",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence",
     "note": "Thời gian nếu có đứng trước 能／不能. 能 nói khả năng hoặc điều kiện thực tế."
    }
   ]
  }
 ],
 [
  {
   "title": "Hẹn trước rạp chiếu phim",
   "pages": "62",
   "note": "Hỏi điểm hẹn, dùng 前边、外边 để xác định vị trí.",
   "examples": [
    [
     "学校前边有一家电影院。",
     "Xuéxiào qiánbian yǒu yì jiā diànyǐngyuàn.",
     "Trước trường có một rạp chiếu phim."
    ],
    [
     "我们晚上在电影院外边见吧。",
     "Wǒmen wǎnshang zài diànyǐngyuàn wàibian jiàn ba.",
     "Tối mình gặp ngoài rạp nhé."
    ],
    [
     "书店前边有一只小狗。",
     "Shūdiàn qiánbian yǒu yì zhī xiǎogǒu.",
     "Trước hiệu sách có một chú chó con."
    ],
    [
     "我们下午在学校外边见吧。",
     "Wǒmen xiàwǔ zài xuéxiào wàibian jiàn ba.",
     "Chiều chúng ta gặp bên ngoài trường nhé."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Nói vật tồn tại ở đâu",
     "forms": [
      [
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Hẹn ở một nơi vào một lúc",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "见",
        "category": "verb"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi sách của ai và lịch học",
   "pages": "64–65",
   "note": "本 đếm sách; 谁的 hỏi của ai; 第 đánh dấu thứ tự.",
   "examples": [
    [
     "这本书是谁的？",
     "Zhè běn shū shì shéi de?",
     "Cuốn sách này của ai?"
    ],
    [
     "那是我的第三本书。",
     "Nà shì wǒ de dì sān běn shū.",
     "Đó là cuốn sách thứ ba của tôi."
    ],
    [
     "明天上午你在哪儿学习？",
     "Míngtiān shàngwǔ nǐ zài nǎr xuéxí?",
     "Sáng mai bạn học ở đâu?"
    ],
    [
     "这个电脑是谁的？",
     "Zhège diànnǎo shì shéi de?",
     "Máy tính này là của ai?"
    ],
    [
     "这是我的第二本书。",
     "Zhè shì wǒ de dì èr běn shū.",
     "Đây là quyển sách thứ hai của tôi."
    ],
    [
     "今天下午你在哪儿看书？",
     "Jīntiān xiàwǔ nǐ zài nǎr kàn shū?",
     "Chiều nay bạn đọc sách ở đâu?"
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi đồ vật của ai",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "谁",
        "category": "people"
       },
       {
        "text": "的",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Cụm sở hữu có số thứ tự",
     "forms": [
      [
       {
        "text": "Người",
        "category": "people"
       },
       {
        "text": "的",
        "category": "grammar"
       },
       {
        "text": "第",
        "category": "grammar"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "我的第三本书",
       "wǒ de dì sān běn shū",
       "quyển sách thứ ba của tôi"
      ],
      [
       "我的第二本书",
       "wǒ de dì èr běn shū",
       "quyển sách thứ hai của tôi"
      ]
     ],
     "note": "Phần sở hữu đứng trước cụm số thứ tự."
    },
    {
     "id": "text-2-3",
     "title": "Hỏi nơi học vào một thời điểm",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "哪儿",
        "category": "people"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hoạt động cuối tuần",
   "pages": "66",
   "note": "和 + người chỉ người cùng làm; các hoạt động có thể nối tiếp theo thời gian.",
   "examples": [
    [
     "我白天在家读书。",
     "Wǒ báitiān zài jiā dú shū.",
     "Ban ngày tôi đọc sách ở nhà."
    ],
    [
     "晚上我和朋友唱歌。",
     "Wǎnshang wǒ hé péngyou chàng gē.",
     "Buổi tối tôi hát cùng bạn."
    ],
    [
     "你唱的歌很好听。",
     "Nǐ chàng de gē hěn hǎotīng.",
     "Bài hát bạn hát nghe rất hay."
    ],
    [
     "我晚上在家唱歌。",
     "Wǒ wǎnshang zài jiā chàng gē.",
     "Tối tôi hát ở nhà."
    ],
    [
     "我和朋友读书。",
     "Wǒ hé péngyou dú shū.",
     "Tôi đọc sách cùng bạn."
    ],
    [
     "你买的书很好看。",
     "Nǐ mǎi de shū hěn hǎokàn.",
     "Quyển sách bạn mua rất hay."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Nói hoạt động theo thời gian và nơi chốn",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Cùng ai làm gì",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "和",
        "category": "grammar"
       },
       {
        "text": "Người",
        "category": "people"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "和",
        "category": "grammar"
       },
       {
        "text": "Người",
        "category": "people"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "note": "和 + người chỉ người cùng làm; có thể thêm thời gian hoặc nơi chốn trước hành động.",
     "kind": "sentence"
    },
    {
     "id": "text-3-3",
     "title": "Cụm động từ bổ nghĩa danh từ",
     "forms": [
      [
       {
        "text": "Chủ ngữ của cụm bổ nghĩa",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "的",
        "category": "grammar"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "note": "Phần mô tả đứng trước 的, danh từ trung tâm đứng sau.",
     "kind": "phrase",
     "phraseExamples": [
      [
       "你唱的歌",
       "nǐ chàng de gē",
       "bài hát bạn hát"
      ],
      [
       "你买的书",
       "nǐ mǎi de shū",
       "quyển sách bạn mua"
      ]
     ]
    }
   ]
  },
  {
   "title": "Câu tồn hiện · Nơi chốn + 有／是",
   "pages": "63",
   "note": "Đặt nơi chốn trước. 有 giới thiệu người/vật tồn tại; 是 nhận diện thứ ở vị trí đó. Phủ định 有 là 没有.",
   "examples": [
    [
     "椅子上有两本书。",
     "Yǐzi shang yǒu liǎng běn shū.",
     "Trên ghế có hai cuốn sách."
    ],
    [
     "学校前边是一家书店。",
     "Xuéxiào qiánbian shì yì jiā shūdiàn.",
     "Phía trước trường là một hiệu sách."
    ],
    [
     "桌子上没有书。",
     "Zhuōzi shang méiyǒu shū.",
     "Trên bàn không có sách."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Câu tồn hiện và nhận diện",
     "forms": [
      [
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "有",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "是",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "没有",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "有 giới thiệu sự tồn tại; 是 nhận diện thứ ở vị trí ấy; 没有 phủ định sự tồn tại.",
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Thứ tự trạng ngữ thời gian và nơi chốn",
   "pages": "63",
   "note": "Khi cùng xuất hiện trước động từ, thời gian thường đứng trước cụm nơi chốn.",
   "examples": [
    [
     "明天我和朋友在学校学习。",
     "Míngtiān wǒ hé péngyou zài xuéxiào xuéxí.",
     "Ngày mai tôi học cùng bạn ở trường."
    ],
    [
     "我下午在家看电视。",
     "Wǒ xiàwǔ zài jiā kàn diànshì.",
     "Buổi chiều tôi xem tivi ở nhà."
    ],
    [
     "你今天在哪儿读书？",
     "Nǐ jīntiān zài nǎr dú shū?",
     "Hôm nay bạn đọc sách ở đâu?"
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Thời gian trước nơi chốn",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(和 + người)",
        "category": null,
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "哪儿",
        "category": "people"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "Thời gian có thể trước hoặc sau chủ ngữ nhưng đứng trước cụm 在 + địa điểm. 和 + người là thành phần đi cùng, không bắt buộc.",
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Số thứ tự với 第",
   "pages": "65",
   "note": "第 + số + lượng từ (+ danh từ), hoặc 第 + số khi không cần danh từ.",
   "examples": [
    [
     "这是第一本书。",
     "Zhè shì dì yī běn shū.",
     "Đây là cuốn sách thứ nhất."
    ],
    [
     "她是第二个学生。",
     "Tā shì dì èr ge xuéshēng.",
     "Cô ấy là học sinh thứ hai."
    ],
    [
     "你要第几个？",
     "Nǐ yào dì jǐ ge?",
     "Bạn muốn cái thứ mấy?"
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Cụm số thứ tự",
     "forms": [
      [
       {
        "text": "第",
        "category": "grammar"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "第",
        "category": "grammar"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       }
      ],
      [
       {
        "text": "第",
        "category": "grammar"
       },
       {
        "text": "Số",
        "category": "number"
       }
      ],
      [
       {
        "text": "第",
        "category": "grammar"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "第 đứng trước số. Có thể lược danh từ hoặc cả lượng từ khi phù hợp.",
     "kind": "phrase",
     "phraseExamples": [
      [
       "第一本书",
       "dì yī běn shū",
       "quyển sách thứ nhất"
      ],
      [
       "第二个学生",
       "dì èr ge xuéshēng",
       "học sinh thứ hai"
      ],
      [
       "第几个",
       "dì jǐ ge",
       "cái thứ mấy"
      ],
      [
       "第三",
       "dì sān",
       "thứ ba"
      ],
      [
       "第三本",
       "dì sān běn",
       "quyển thứ ba"
      ]
     ]
    }
   ]
  }
 ],
 [
  {
   "title": "Mua cốc và hỏi giá",
   "pages": "71",
   "note": "多少钱 hỏi giá; 这些、那些 chỉ những vật gần và xa.",
   "examples": [
    [
     "这个杯子多少钱？",
     "Zhège bēizi duōshao qián?",
     "Cái ly này giá bao nhiêu?"
    ],
    [
     "这些五块一个。",
     "Zhèxiē wǔ kuài yí ge.",
     "Mấy cái này năm tệ một cái."
    ],
    [
     "我要这个。",
     "Wǒ yào zhège.",
     "Tôi lấy cái này."
    ],
    [
     "我要那个。",
     "Wǒ yào nàge.",
     "Tôi lấy cái kia."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi và đáp giá theo món",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "多少",
        "category": "people"
       },
       {
        "text": "钱",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Đơn vị tiền",
        "category": "measure"
       },
       {
        "text": "一",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Chọn vật muốn lấy",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "这个／那个",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Mua trái cây",
   "pages": "73",
   "note": "斤 ở Trung Quốc đại lục bằng 500 g. Số lượng đứng trước đơn vị.",
   "examples": [
    [
     "我要两斤苹果。",
     "Wǒ yào liǎng jīn píngguǒ.",
     "Tôi muốn mua một ký táo (hai 斤)."
    ],
    [
     "苹果多少钱一斤？",
     "Píngguǒ duōshao qián yì jīn?",
     "Táo bao nhiêu tiền mỗi 500 g?"
    ],
    [
     "水果很便宜。",
     "Shuǐguǒ hěn piányi.",
     "Trái cây rẻ."
    ],
    [
     "这个苹果很便宜。",
     "Zhège píngguǒ hěn piányi.",
     "Quả táo này rất rẻ."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Mua theo khối lượng",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "斤",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ],
      [
       {
        "text": "Danh từ",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "多少",
        "category": "people"
       },
       {
        "text": "钱",
        "category": "noun"
       },
       {
        "text": "一",
        "category": "number"
       },
       {
        "text": "斤",
        "category": "measure"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Nhận xét giá",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "很",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Chọn quần áo",
   "pages": "75–76",
   "note": "件 đếm quần áo; 穿 nói mặc, 怎么样 hỏi ý kiến.",
   "examples": [
    [
     "这件衣服怎么样？",
     "Zhè jiàn yīfu zěnmeyàng?",
     "Bộ đồ này thế nào?"
    ],
    [
     "那些衣服很贵。",
     "Nàxiē yīfu hěn guì.",
     "Mấy bộ đồ kia đắt lắm."
    ],
    [
     "你能穿这件吗？",
     "Nǐ néng chuān zhè jiàn ma?",
     "Bạn mặc được bộ này không?"
    ],
    [
     "你能穿那件衣服吗？",
     "Nǐ néng chuān nà jiàn yīfu ma?",
     "Bạn mặc được bộ quần áo kia không?"
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Hỏi và đáp nhận xét",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "怎么样",
        "category": "people",
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "很",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Hỏi khả năng mặc",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "能",
        "category": "verb"
       },
       {
        "text": "穿",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      2,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Cách nói số tiền · 元、角、分",
   "pages": "72",
   "note": "Tiền Trung Quốc: 1 元 = 10 角 = 100 分. Khẩu ngữ dùng 块 thay 元, 毛 thay 角; đơn vị nhỏ cuối có thể được lược khi ngữ cảnh rõ.",
   "examples": [
    [
     "三块五毛。",
     "Sān kuài wǔ máo.",
     "3,5 tệ."
    ],
    [
     "六块零两分。",
     "Liù kuài líng liǎng fēn.",
     "6,02 tệ."
    ],
    [
     "这件衣服一百二十元。",
     "Zhè jiàn yīfu yì bǎi èrshí yuán.",
     "Bộ đồ này 120 tệ."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Cụm chỉ số tiền",
     "forms": [
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "元／块",
        "category": "measure"
       }
      ],
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "元／块",
        "category": "measure"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "角／毛",
        "category": "measure"
       }
      ],
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "元／块",
        "category": "measure"
       },
       {
        "text": "零",
        "category": "number"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "分",
        "category": "measure"
       }
      ],
      [
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "元／块",
        "category": "measure"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "角／毛",
        "category": "measure"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "分",
        "category": "measure"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "三块五毛",
       "sān kuài wǔ máo",
       "3 tệ 5 hào"
      ],
      [
       "六块零两分",
       "liù kuài líng liǎng fēn",
       "6 tệ 2 xu"
      ],
      [
       "一百二十元",
       "yì bǎi èrshí yuán",
       "120 tệ"
      ]
     ],
     "note": "元、角、分 theo thứ tự giảm dần; 块、毛 là cách gọi khẩu ngữ. Nếu không có hàng hào nhưng còn xu, có thể dùng 零 như 六块零两分."
    }
   ]
  },
  {
   "title": "Câu vị ngữ tính từ",
   "pages": "74",
   "note": "Tính từ có thể làm vị ngữ trực tiếp, thường có 很 hoặc phó từ mức độ; phủ định dùng 不 + tính từ, không dùng 不是 như quy tắc chung.",
   "examples": [
    [
     "这个苹果很大。",
     "Zhège píngguǒ hěn dà.",
     "Quả táo này to."
    ],
    [
     "这件衣服不贵。",
     "Zhè jiàn yīfu bú guì.",
     "Bộ đồ này không đắt."
    ],
    [
     "这儿的水果真便宜！",
     "Zhèr de shuǐguǒ zhēn piányi!",
     "Trái cây ở đây rẻ thật!"
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Vị ngữ tính từ",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "很／真",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Đại từ nghi vấn 怎么样",
   "pages": "76",
   "note": "Chủ đề + 怎么样 hỏi tình trạng hoặc nhận xét; có thể trả lời bằng tính từ.",
   "examples": [
    [
     "这个杯子怎么样？",
     "Zhège bēizi zěnmeyàng?",
     "Cái ly này thế nào?"
    ],
    [
     "很好看，也不贵。",
     "Hěn hǎokàn, yě bú guì.",
     "Rất đẹp mà cũng không đắt."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Hỏi tình trạng hoặc ý kiến",
     "forms": [
      [
       {
        "text": "Chủ đề",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "怎么样",
        "category": "people",
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "Phó từ mức độ",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1
     ],
     "kind": "sentence"
    }
   ]
  }
 ],
 [
  {
   "title": "Tìm đường đến nhà hàng",
   "pages": "79",
   "note": "什么时候 hỏi thời điểm; 正在 + hành động nói việc đang diễn ra.",
   "examples": [
    [
     "你什么时候能到饭店？",
     "Nǐ shénme shíhou néng dào fàndiàn?",
     "Khi nào bạn có thể tới nhà hàng?"
    ],
    [
     "我正在找饭店呢。",
     "Wǒ zhèngzài zhǎo fàndiàn ne.",
     "Tôi đang tìm nhà hàng."
    ],
    [
     "你知不知道那家饭店在哪里？",
     "Nǐ zhī bu zhīdào nà jiā fàndiàn zài nǎlǐ?",
     "Bạn có biết nhà hàng đó ở đâu không?"
    ],
    [
     "你什么时候能到学校？",
     "Nǐ shénme shíhou néng dào xuéxiào?",
     "Khi nào bạn có thể đến trường?"
    ],
    [
     "我正在找手机呢。",
     "Wǒ zhèngzài zhǎo shǒujī ne.",
     "Tôi đang tìm điện thoại."
    ],
    [
     "你知不知道书店在哪里？",
     "Nǐ zhī bu zhīdào shūdiàn zài nǎlǐ?",
     "Bạn có biết hiệu sách ở đâu không?"
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi thời điểm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "什么",
        "category": "people"
       },
       {
        "text": "时候",
        "category": "time"
       },
       {
        "text": "能",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Hành động đang diễn ra",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "正在",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-3",
     "title": "Hỏi có biết thông tin không",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "知不知道",
        "category": "verb"
       },
       {
        "text": "Câu hỏi gián tiếp",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi việc học đại học",
   "pages": "81",
   "note": "读大学 là học đại học; 学医 là học ngành y.",
   "examples": [
    [
     "你还在读大学吗？",
     "Nǐ hái zài dú dàxué ma?",
     "Bạn vẫn đang học đại học à?"
    ],
    [
     "我学医，课很多。",
     "Wǒ xué yī, kè hěn duō.",
     "Tôi học ngành y, có nhiều tiết học."
    ],
    [
     "你还在上课吗？",
     "Nǐ hái zài shàngkè ma?",
     "Bạn vẫn đang học trên lớp à?"
    ],
    [
     "我在大学学中文。",
     "Wǒ zài dàxué xué Zhōngwén.",
     "Tôi học tiếng Trung ở đại học."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi còn đang học không",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "还",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Nói ngành học",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(在 + địa điểm)",
        "category": null,
        "syntaxRole": "adverbial"
       },
       {
        "text": "学",
        "category": "verb"
       },
       {
        "text": "Ngành học / môn học",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence",
     "note": "学 đi với môn/ngành học; nơi học có thể đặt trước động từ bằng 在 + địa điểm."
    }
   ]
  },
  {
   "title": "Hỏi em trai và dự định hôm nay",
   "pages": "83",
   "note": "起床 là thức dậy; 睡觉 là ngủ; 要 chỉ dự định sắp thực hiện.",
   "examples": [
    [
     "弟弟还在睡觉呢。",
     "Dìdi hái zài shuìjiào ne.",
     "Em trai vẫn đang ngủ."
    ],
    [
     "他今天要去哪儿？",
     "Tā jīntiān yào qù nǎr?",
     "Hôm nay em ấy định đi đâu?"
    ],
    [
     "他要和小朋友玩。",
     "Tā yào hé xiǎopéngyou wán.",
     "Em ấy định chơi với các bạn nhỏ."
    ],
    [
     "姐姐还在看电视呢。",
     "Jiějie hái zài kàn diànshì ne.",
     "Chị gái vẫn đang xem tivi."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Vẫn đang làm gì",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "还",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Hỏi và nói dự định",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "哪儿",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "和",
        "category": "grammar"
       },
       {
        "text": "Người",
        "category": "people"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Câu hỏi chính phản",
   "pages": "80",
   "note": "Động từ/tính từ + 不 + động từ/tính từ; khi hỏi việc đã xảy ra dùng V + 没 + V. Không thêm 吗 vào mẫu chính phản thông thường.",
   "examples": [
    [
     "你是不是学生？",
     "Nǐ shì bu shì xuéshēng?",
     "Bạn có phải sinh viên không?"
    ],
    [
     "你忙不忙？",
     "Nǐ máng bu máng?",
     "Bạn có bận không?"
    ],
    [
     "你昨天去没去学校？",
     "Nǐ zuótiān qù méi qù xuéxiào?",
     "Hôm qua bạn có đến trường không?"
    ],
    [
     "他知道不知道？",
     "Tā zhīdào bu zhīdào?",
     "Anh ấy có biết không?"
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Câu hỏi chính phản",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "不",
        "category": "grammar"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "(Tân ngữ)",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       },
       {
        "text": "不",
        "category": "grammar"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "没",
        "category": "grammar"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "(Tân ngữ)",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2,
      3
     ],
     "kind": "sentence",
     "note": "Lặp động từ hoặc tính từ qua 不; dùng 没 để hỏi việc đã xảy ra. Với động từ hai âm tiết có thể lặp âm đầu như 知不知道. Không thêm 吗."
    }
   ]
  },
  {
   "title": "Phó từ thời gian 在／正在",
   "pages": "82",
   "note": "Ba cách nói việc đang diễn ra: 在/正在 + động từ, 在/正在 + động từ + 呢, hoặc động từ + 呢 khi ngữ cảnh rõ. Phủ định hành động đang diễn ra thường dùng 没(有)在 + động từ.",
   "examples": [
    [
     "我在开车呢。",
     "Wǒ zài kāichē ne.",
     "Tôi đang lái xe."
    ],
    [
     "她正在读书。",
     "Tā zhèngzài dú shū.",
     "Cô ấy đang đọc sách."
    ],
    [
     "我读大学呢。",
     "Wǒ dú dàxué ne.",
     "Tôi đang học đại học."
    ],
    [
     "他没在睡觉。",
     "Tā méi zài shuìjiào.",
     "Anh ấy không đang ngủ."
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Hành động đang diễn ra",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在／正在",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在／正在",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "呢",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "没(有)",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "在",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2,
      3
     ],
     "note": "在／正在 trước hành động; 呢 cuối câu có thể đi cùng hoặc đứng riêng. 没(有)在 phủ định hành động đang diễn ra.",
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Động từ năng nguyện 要",
   "pages": "84",
   "note": "要 + động từ nói điều muốn hoặc dự định làm; 不想 hoặc 不打算 diễn tả không muốn/không định, còn 不要 thường là đừng làm hoặc không muốn nhận.",
   "examples": [
    [
     "我今天要去饭店。",
     "Wǒ jīntiān yào qù fàndiàn.",
     "Hôm nay tôi định đến nhà hàng."
    ],
    [
     "你明天要做什么？",
     "Nǐ míngtiān yào zuò shénme?",
     "Ngày mai bạn định làm gì?"
    ],
    [
     "我今天不想开车。",
     "Wǒ jīntiān bù xiǎng kāichē.",
     "Hôm nay tôi không muốn lái xe."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Dự định hoặc mong muốn",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "做",
        "category": "verb"
       },
       {
        "text": "什么",
        "category": "people",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence",
     "note": "要 diễn đạt dự định/ý muốn; 不想 là không muốn làm. Không tự động coi 不要 là phủ định tương đương vì nó thường là lời cấm/khuyên đừng làm."
    }
   ]
  }
 ],
 [
  {
   "title": "Hỏi thời tiết",
   "pages": "87",
   "note": "有点儿 trước tính từ thường diễn tả mức độ nhẹ, nhất là điều không như ý; 觉得 chỉ cảm nhận.",
   "examples": [
    [
     "今天天气怎么样？",
     "Jīntiān tiānqì zěnmeyàng?",
     "Hôm nay thời tiết thế nào?"
    ],
    [
     "我觉得有点儿冷。",
     "Wǒ juéde yǒudiǎnr lěng.",
     "Tôi thấy hơi lạnh."
    ],
    [
     "今天雨大吗？",
     "Jīntiān yǔ dà ma?",
     "Hôm nay mưa lớn không?"
    ],
    [
     "我觉得有点儿热。",
     "Wǒ juéde yǒudiǎnr rè.",
     "Tôi thấy hơi nóng."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi thời tiết",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "天气",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "怎么样",
        "category": "people",
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "雨",
        "category": "noun",
        "syntaxRole": "subject"
       },
       {
        "text": "大",
        "category": "adjective",
        "syntaxRole": "predicate"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Nói cảm nhận hơi khó chịu",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "觉得",
        "category": "verb"
       },
       {
        "text": "有点儿",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi thăm người bị ốm",
   "pages": "89",
   "note": "生病 là bị bệnh; 看病 là đi khám bệnh; 没来 nói đã không đến.",
   "examples": [
    [
     "你昨天怎么没来公司？",
     "Nǐ zuótiān zěnme méi lái gōngsī?",
     "Sao hôm qua bạn không đến công ty?"
    ],
    [
     "我生病了。",
     "Wǒ shēngbìng le.",
     "Tôi bị bệnh rồi."
    ],
    [
     "我去医院看病。",
     "Wǒ qù yīyuàn kànbìng.",
     "Tôi đi bệnh viện khám bệnh."
    ],
    [
     "你昨天怎么没去学校？",
     "Nǐ zuótiān zěnme méi qù xuéxiào?",
     "Sao hôm qua bạn không đến trường?"
    ],
    [
     "妈妈生病了。",
     "Māma shēngbìng le.",
     "Mẹ bị bệnh rồi."
    ],
    [
     "我去超市买苹果。",
     "Wǒ qù chāoshì mǎi píngguǒ.",
     "Tôi đi siêu thị mua táo."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi vì sao không làm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "怎么",
        "category": "people",
        "syntaxRole": "adverbial"
       },
       {
        "text": "没",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Báo tình trạng mới",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "生病",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "了",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-3",
     "title": "Đi đâu để làm gì",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Nói với bác sĩ và lời dặn",
   "pages": "91",
   "note": "一点儿 + danh từ chỉ một ít; 再 chỉ hành động tiếp theo.",
   "examples": [
    [
     "医生，我觉得很冷。",
     "Yīshēng, wǒ juéde hěn lěng.",
     "Bác sĩ ơi, tôi thấy rất lạnh."
    ],
    [
     "你先休息，再喝一点儿热水。",
     "Nǐ xiān xiūxi, zài hē yìdiǎnr rè shuǐ.",
     "Bạn nghỉ trước, rồi uống một ít nước ấm."
    ],
    [
     "我觉得很热。",
     "Wǒ juéde hěn rè.",
     "Tôi thấy rất nóng."
    ],
    [
     "我先回家，再吃饭。",
     "Wǒ xiān huí jiā, zài chī fàn.",
     "Tôi về nhà trước, rồi ăn cơm."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Nói cảm nhận",
     "forms": [
      [
       {
        "text": "(Cách xưng hô)",
        "category": "people"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "觉得",
        "category": "verb"
       },
       {
        "text": "很",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence",
     "note": "觉得 giới thiệu cảm nhận của người nói; có thể gọi người nghe ở đầu câu."
    },
    {
     "id": "text-3-2",
     "title": "Trình tự trước, sau",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "先",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động，",
        "category": "verb"
       },
       {
        "text": "再",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Câu phi chủ vị",
   "pages": "88",
   "note": "Một số lời chào, lời đáp, mệnh lệnh hoặc hiện tượng thời tiết có thể tạo thành câu không có cặp chủ ngữ–vị ngữ đầy đủ.",
   "examples": [
    [
     "下雨了！",
     "Xià yǔ le!",
     "Trời mưa rồi!"
    ],
    [
     "谢谢！",
     "Xièxie!",
     "Cảm ơn!"
    ],
    [
     "请坐！",
     "Qǐng zuò!",
     "Mời ngồi!"
    ],
    [
     "下雪了！",
     "Xià xuě le!",
     "Trời có tuyết rồi!"
    ],
    [
     "不客气！",
     "Bú kèqi!",
     "Không có gì!"
    ],
    [
     "请休息！",
     "Qǐng xiūxi!",
     "Mời nghỉ ngơi!"
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Câu thời tiết không chủ ngữ",
     "forms": [
      [
       {
        "text": "Hiện tượng thời tiết",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "grammar-1-2",
     "title": "Cụm giao tiếp độc lập",
     "forms": [],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "expression",
     "note": "谢谢 và 不客气 có thể tự đứng thành lượt lời; không cần thêm chủ ngữ hay tân ngữ."
    },
    {
     "id": "grammar-1-3",
     "title": "Lời mời không nêu chủ ngữ",
     "forms": [
      [
       {
        "text": "请",
        "category": "grammar"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Trợ từ ngữ khí 了 · Tình hình mới",
   "pages": "88",
   "note": "了 ở cuối câu báo sự thay đổi hoặc tình hình mới. Không phải dấu hiệu thì quá khứ. Phủ định việc chưa xảy ra thường dùng 没(有) và bỏ 了 trong mẫu đơn giản.",
   "examples": [
    [
     "天冷了。",
     "Tiān lěng le.",
     "Trời trở lạnh rồi."
    ],
    [
     "他起床了。",
     "Tā qǐchuáng le.",
     "Anh ấy dậy rồi."
    ],
    [
     "他还没起床。",
     "Tā hái méi qǐchuáng.",
     "Anh ấy vẫn chưa dậy."
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Tình hình mới với 了",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Tính từ",
        "category": "adjective",
        "syntaxRole": "predicate"
       },
       {
        "text": "了",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "了",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "还",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "没",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "了 cuối câu báo tình hình mới, không phải dấu hiệu thì quá khứ. Phân biệt 了 sau động từ ở bài 14.",
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Cấu trúc 太……了",
   "pages": "90",
   "note": "太 + tính từ + 了 nhấn mạnh mức độ cao, có thể là lời than hoặc lời khen tùy ngữ cảnh.",
   "examples": [
    [
     "这杯水太热了！",
     "Zhè bēi shuǐ tài rè le!",
     "Ly nước này nóng quá!"
    ],
    [
     "太好了！",
     "Tài hǎo le!",
     "Tốt quá!"
    ],
    [
     "今天太冷了。",
     "Jīntiān tài lěng le.",
     "Hôm nay lạnh quá."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Cảm thán mức độ cao",
     "forms": [
      [
       {
        "text": "(Chủ ngữ)",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "太",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       },
       {
        "text": "了",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  }
 ],
 [
  {
   "title": "Xin phép hỏi và nhờ gọi điện",
   "pages": "96",
   "note": "可以…吗 dùng để xin phép; 再 nói làm thêm một lần hoặc tiếp theo.",
   "examples": [
    [
     "老师，我可以问您一个问题吗？",
     "Lǎoshī, wǒ kěyǐ wèn nín yí ge wèntí ma?",
     "Thưa thầy/cô, em có thể hỏi một câu không?"
    ],
    [
     "你可以打电话问一下。",
     "Nǐ kěyǐ dǎ diànhuà wèn yíxià.",
     "Bạn có thể gọi điện hỏi thử."
    ],
    [
     "我可以问你两个问题吗？",
     "Wǒ kěyǐ wèn nǐ liǎng ge wèntí ma?",
     "Tôi có thể hỏi bạn hai câu không?"
    ],
    [
     "你可以看一下。",
     "Nǐ kěyǐ kàn yíxià.",
     "Bạn có thể xem thử."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Xin phép hỏi",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "可以",
        "category": "verb"
       },
       {
        "text": "问",
        "category": "verb"
       },
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "object"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Gợi ý làm thử",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "可以",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "一下",
        "category": "grammar",
        "syntaxRole": "complement"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Gọi bữa sáng",
   "pages": "98",
   "note": "女士、先生 là cách xưng hô lịch sự; 还要… hỏi khách có muốn thêm gì không.",
   "examples": [
    [
     "您好，您喝什么？",
     "Nín hǎo, nín hē shénme?",
     "Xin chào, quý khách uống gì?"
    ],
    [
     "我想喝牛奶，还要一个鸡蛋。",
     "Wǒ xiǎng hē niúnǎi, hái yào yí ge jīdàn.",
     "Tôi muốn uống sữa, thêm một quả trứng."
    ],
    [
     "请给我一个面包。",
     "Qǐng gěi wǒ yí ge miànbāo.",
     "Cho tôi một cái bánh mì nhé."
    ],
    [
     "先生，您喝什么？",
     "Xiānsheng, nín hē shénme?",
     "Thưa ông, ông uống gì?"
    ],
    [
     "我想喝茶，还要一个包子。",
     "Wǒ xiǎng hē chá, hái yào yí ge bāozi.",
     "Tôi muốn uống trà, thêm một cái bánh bao."
    ],
    [
     "请给我两个鸡蛋。",
     "Qǐng gěi wǒ liǎng ge jīdàn.",
     "Xin cho tôi hai quả trứng."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi muốn uống gì",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "喝",
        "category": "verb"
       },
       {
        "text": "什么",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Gọi thêm món",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "Hành động，",
        "category": "verb"
       },
       {
        "text": "还",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-3",
     "title": "Yêu cầu đưa món",
     "forms": [
      [
       {
        "text": "请",
        "category": "grammar"
       },
       {
        "text": "给",
        "category": "verb"
       },
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "object"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Gọi món và điều chỉnh số lượng",
   "pages": "100",
   "note": "一半 chỉ một nửa; 太多了 diễn tả số lượng quá nhiều.",
   "examples": [
    [
     "我想要一斤饺子。",
     "Wǒ xiǎng yào yì jīn jiǎozi.",
     "Tôi muốn 500 g sủi cảo."
    ],
    [
     "太多了，我要一半吧。",
     "Tài duō le, wǒ yào yíbàn ba.",
     "Nhiều quá, tôi lấy một nửa thôi."
    ],
    [
     "请给我一杯茶。",
     "Qǐng gěi wǒ yì bēi chá.",
     "Cho tôi một tách trà nhé."
    ],
    [
     "我想要两斤苹果。",
     "Wǒ xiǎng yào liǎng jīn píngguǒ.",
     "Tôi muốn một ký táo."
    ],
    [
     "太多了，我要一斤吧。",
     "Tài duō le, wǒ yào yì jīn ba.",
     "Nhiều quá, tôi lấy nửa ký nhé."
    ],
    [
     "请给我两杯牛奶。",
     "Qǐng gěi wǒ liǎng bēi niúnǎi.",
     "Xin cho tôi hai ly sữa."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Gọi món theo lượng",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "想要",
        "category": "verb"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Điều chỉnh lượng",
     "forms": [
      [
       {
        "text": "太",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "多",
        "category": "adjective"
       },
       {
        "text": "了，",
        "category": "grammar"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "Lượng mong muốn",
        "category": null,
        "syntaxRole": "object"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-3",
     "title": "Gọi đồ uống",
     "forms": [
      [
       {
        "text": "请",
        "category": "grammar"
       },
       {
        "text": "给",
        "category": "verb"
       },
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "object"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Động từ năng nguyện 可以",
   "pages": "97",
   "note": "可以 + động từ biểu thị khả năng hoặc sự cho phép; 不可以 khi không được phép.",
   "examples": [
    [
     "我可以坐这儿吗？",
     "Wǒ kěyǐ zuò zhèr ma?",
     "Tôi có thể ngồi đây không?"
    ],
    [
     "你可以坐那儿。",
     "Nǐ kěyǐ zuò nàr.",
     "Bạn có thể ngồi chỗ kia."
    ],
    [
     "这里不可以吃饭。",
     "Zhèlǐ bù kěyǐ chī fàn.",
     "Ở đây không được ăn cơm."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Khả năng hoặc cho phép",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "可以",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "吗",
        "category": "grammar"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "可以",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ],
      [
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "adverbial"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "可以",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Động từ + 一下",
   "pages": "97",
   "note": "一下 đứng sau động từ để diễn tả làm thử, làm một chút hoặc làm trong thời gian ngắn; thường làm mềm yêu cầu.",
   "examples": [
    [
     "我想看一下。",
     "Wǒ xiǎng kàn yíxià.",
     "Tôi muốn xem thử một chút."
    ],
    [
     "请休息一下。",
     "Qǐng xiūxi yíxià.",
     "Mời nghỉ một chút."
    ],
    [
     "我可以问一下吗？",
     "Wǒ kěyǐ wèn yíxià ma?",
     "Tôi có thể hỏi một chút không?"
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Cụm động từ + 一下",
     "forms": [
      [
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "一下",
        "category": "grammar",
        "syntaxRole": "complement"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "phrase",
     "phraseExamples": [
      [
       "看一下",
       "kàn yíxià",
       "xem thử một chút"
      ],
      [
       "休息一下",
       "xiūxi yíxià",
       "nghỉ một chút"
      ],
      [
       "问一下",
       "wèn yíxià",
       "hỏi thử"
      ]
     ],
     "note": "一下 đứng sau động từ để làm nhẹ yêu cầu hoặc chỉ hành động ngắn."
    }
   ]
  },
  {
   "title": "Câu hai tân ngữ · 给／问",
   "pages": "99",
   "note": "Một số động từ nhận hai tân ngữ: người nhận/được hỏi trước, vật hoặc nội dung sau. Không áp dụng cho mọi động từ.",
   "examples": [
    [
     "我想问你一个问题。",
     "Wǒ xiǎng wèn nǐ yí ge wèntí.",
     "Tôi muốn hỏi bạn một câu."
    ],
    [
     "请给他一杯水。",
     "Qǐng gěi tā yì bēi shuǐ.",
     "Cho anh ấy một ly nước nhé."
    ],
    [
     "我给妈妈一个苹果。",
     "Wǒ gěi māma yí ge píngguǒ.",
     "Tôi đưa mẹ một quả táo."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Hai tân ngữ",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(想)",
        "category": "verb"
       },
       {
        "text": "问",
        "category": "verb"
       },
       {
        "text": "Người được hỏi",
        "category": "people",
        "syntaxRole": "object"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "(Chủ ngữ)",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(请)",
        "category": "grammar"
       },
       {
        "text": "给",
        "category": "verb"
       },
       {
        "text": "Người nhận",
        "category": "people",
        "syntaxRole": "object"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence",
     "note": "问 và 给 đặt người trước, nội dung hoặc vật sau. 想／请 có thể thêm theo ngữ cảnh."
    }
   ]
  }
 ],
 [
  {
   "title": "Kể lại chuyến đi và việc đã làm",
   "pages": "104",
   "note": "有的……有的…… chia nhóm người thành các nhóm nhỏ. 没 + động từ phủ định việc đã xảy ra.",
   "examples": [
    [
     "有的在看书，有的在听歌。",
     "Yǒude zài kàn shū, yǒude zài tīng gē.",
     "Có người đang đọc sách, có người đang nghe nhạc."
    ],
    [
     "我没看见王老师。",
     "Wǒ méi kànjiàn Wáng lǎoshī.",
     "Tôi đã không nhìn thấy thầy/cô Vương."
    ],
    [
     "我看了一个电影。",
     "Wǒ kàn le yí ge diànyǐng.",
     "Tôi đã xem một bộ phim."
    ],
    [
     "有的在写字，有的在读书。",
     "Yǒude zài xiě zì, yǒude zài dú shū.",
     "Có người đang viết chữ, có người đang đọc sách."
    ],
    [
     "我没看见李文。",
     "Wǒ méi kànjiàn Lǐ Wén.",
     "Tôi không nhìn thấy Lý Văn."
    ],
    [
     "我买了一个杯子。",
     "Wǒ mǎi le yí ge bēizi.",
     "Tôi đã mua một cái ly."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Chia các nhóm người",
     "forms": [
      [
       {
        "text": "有的",
        "category": "people",
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động，",
        "category": "verb",
        "syntaxRole": "predicate"
       },
       {
        "text": "有的",
        "category": "people",
        "syntaxRole": "subject"
       },
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "predicate"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Phủ định việc đã xảy ra",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "没",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-3",
     "title": "Kể việc đã làm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Nói về việc học tiếng Trung",
   "pages": "108",
   "note": "哪些 hỏi những cái nào; 不要 + động từ là lời yêu cầu đừng làm.",
   "examples": [
    [
     "你们会写哪些汉字？",
     "Nǐmen huì xiě nǎxiē Hànzì?",
     "Các bạn biết viết những chữ Hán nào?"
    ],
    [
     "我们都会说汉语。",
     "Wǒmen dōu huì shuō Hànyǔ.",
     "Chúng tôi đều biết nói tiếng Trung."
    ],
    [
     "请不要说话。",
     "Qǐng bú yào shuōhuà.",
     "Xin đừng nói chuyện."
    ],
    [
     "你会读哪些汉字？",
     "Nǐ huì dú nǎxiē Hànzì?",
     "Bạn biết đọc những chữ Hán nào?"
    ],
    [
     "他们都会写汉字。",
     "Tāmen dōu huì xiě Hànzì.",
     "Họ đều biết viết chữ Hán."
    ],
    [
     "请不要看手机。",
     "Qǐng bú yào kàn shǒujī.",
     "Xin đừng xem điện thoại."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Hỏi những thứ nào",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "哪些",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Nói tất cả đều biết",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "都",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "会",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-3",
     "title": "Yêu cầu đừng làm",
     "forms": [
      [
       {
        "text": "请",
        "category": "grammar"
       },
       {
        "text": "不要",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Chuyện đi học của con cái",
   "pages": "109",
   "note": "明年 chỉ năm sau; 上中学、上小学 nói cấp học; 他们、她们 dùng cho nhóm người.",
   "examples": [
    [
     "我女儿明年上中学。",
     "Wǒ nǚ’ér míngnián shàng zhōngxué.",
     "Con gái tôi năm sau học trung học."
    ],
    [
     "我儿子也要上小学。",
     "Wǒ érzi yě yào shàng xiǎoxué.",
     "Con trai tôi cũng sắp học tiểu học."
    ],
    [
     "我弟弟明年上小学。",
     "Wǒ dìdi míngnián shàng xiǎoxué.",
     "Em trai tôi năm sau vào tiểu học."
    ],
    [
     "我妹妹也要上中学。",
     "Wǒ mèimei yě yào shàng zhōngxué.",
     "Em gái tôi cũng sắp vào trung học."
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Nói cấp học và thời điểm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "上",
        "category": "verb"
       },
       {
        "text": "Cấp học",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      2
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Thêm dự định tương tự",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "上",
        "category": "verb"
       },
       {
        "text": "Cấp học",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      3
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Trợ từ động thái 了 · Sau động từ",
   "pages": "105",
   "note": "Động từ + 了 biểu thị hành động đã xảy ra hoặc được hoàn tất trong ngữ cảnh; không tự nó xác định thì quá khứ hay việc đã đạt mục đích. Phủ định đơn giản dùng 没(有) + động từ, bỏ 了.",
   "examples": [
    [
     "我昨天买了两本书。",
     "Wǒ zuótiān mǎi le liǎng běn shū.",
     "Hôm qua tôi đã mua hai cuốn sách."
    ],
    [
     "我昨天没看电影。",
     "Wǒ zuótiān méi kàn diànyǐng.",
     "Hôm qua tôi không xem phim."
    ],
    [
     "你买了什么？",
     "Nǐ mǎi le shénme?",
     "Bạn đã mua gì?"
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Hành động đã xảy ra với 了",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "Tân ngữ",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "没",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "(Tân ngữ)",
        "category": null,
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "(Thời gian)",
        "category": "time"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "什么",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence",
     "note": "Thời gian là thành phần tùy chọn. 了 sau động từ đánh dấu sự kiện đã xảy ra; phủ định thường dùng 没 và bỏ 了."
    }
   ]
  },
  {
   "title": "Từ ly hợp",
   "pages": "105–106",
   "note": "Một số từ động–tân như 上课、睡觉、吃饭、说话 có thể tách để chèn 了, số lượng hoặc phần bổ nghĩa phù hợp. Không tách mọi từ ghép.",
   "examples": [
    [
     "我下午上了两节课。",
     "Wǒ xiàwǔ shàng le liǎng jié kè.",
     "Tôi đã học hai tiết chiều nay."
    ],
    [
     "他吃了饭。",
     "Tā chī le fàn.",
     "Anh ấy đã ăn cơm."
    ],
    [
     "她睡了一觉。",
     "Tā shuì le yí jiào.",
     "Cô ấy đã ngủ một giấc."
    ]
   ],
   "id": "grammar-2",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-2-1",
     "title": "Cụm từ ly hợp có 了",
     "forms": [
      [
       {
        "text": "Phần động từ",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "Phần tân ngữ",
        "category": "noun",
        "syntaxRole": "object"
       }
      ],
      [
       {
        "text": "Phần động từ",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "Số",
        "category": "number"
       },
       {
        "text": "Lượng từ",
        "category": "measure"
       },
       {
        "text": "Phần tân ngữ",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "Chèn 了 và lượng vào giữa phần động từ và phần tân ngữ; chỉ áp dụng với từ ly hợp phù hợp.",
     "kind": "phrase",
     "phraseExamples": [
      [
       "上了两节课",
       "shàng le liǎng jié kè",
       "đã học hai tiết"
      ],
      [
       "吃了饭",
       "chī le fàn",
       "đã ăn cơm"
      ],
      [
       "睡了一觉",
       "shuì le yì jiào",
       "đã ngủ một giấc"
      ]
     ]
    }
   ]
  },
  {
   "title": "Phó từ phạm vi 都",
   "pages": "108",
   "note": "Đặt 都 sau chủ ngữ số nhiều, trước vị ngữ để nói đều/tất cả. 都不 = tất cả đều không; 不都 = không phải tất cả.",
   "examples": [
    [
     "我和姐姐都会写汉字。",
     "Wǒ hé jiějie dōu huì xiě Hànzì.",
     "Tôi và chị đều biết viết chữ Hán."
    ],
    [
     "他们都不是老师。",
     "Tāmen dōu bú shì lǎoshī.",
     "Họ đều không phải giáo viên."
    ],
    [
     "他们不都是学生。",
     "Tāmen bù dōu shì xuéshēng.",
     "Không phải tất cả họ đều là sinh viên."
    ]
   ],
   "id": "grammar-3",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-3-1",
     "title": "Phạm vi 都 và phủ định",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "都",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Vị ngữ",
        "category": null,
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "都",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Vị ngữ",
        "category": null,
        "syntaxRole": "predicate"
       }
      ],
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "不",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "都",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Vị ngữ",
        "category": null,
        "syntaxRole": "predicate"
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "note": "都不 nghĩa là tất cả đều không; 不都 nghĩa là không phải tất cả.",
     "kind": "sentence"
    }
   ]
  }
 ],
 [
  {
   "title": "Mời ăn và nói sở thích",
   "pages": "113–114",
   "note": "哪个 hỏi lựa chọn; 多吃一点儿 là lời mời ăn thêm trong bữa.",
   "examples": [
    [
     "你最喜欢哪个菜？",
     "Nǐ zuì xǐhuan nǎge cài?",
     "Bạn thích món nào nhất?"
    ],
    [
     "我爱吃包子，也爱吃饺子。",
     "Wǒ ài chī bāozi, yě ài chī jiǎozi.",
     "Tôi thích ăn bánh bao, cũng thích ăn sủi cảo."
    ],
    [
     "大家多吃一点儿。",
     "Dàjiā duō chī yìdiǎnr.",
     "Mọi người ăn thêm chút nhé."
    ],
    [
     "你最喜欢哪个电影？",
     "Nǐ zuì xǐhuan nǎge diànyǐng?",
     "Bạn thích bộ phim nào nhất?"
    ],
    [
     "我爱读书，也爱看电影。",
     "Wǒ ài dú shū, yě ài kàn diànyǐng.",
     "Tôi thích đọc sách, cũng thích xem phim."
    ],
    [
     "您多喝一点儿水。",
     "Nín duō hē yìdiǎnr shuǐ.",
     "Ông/bà uống thêm chút nước nhé."
    ]
   ],
   "id": "text-1",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-1-1",
     "title": "Hỏi món thích nhất",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "最",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "喜欢",
        "category": "verb"
       },
       {
        "text": "哪个",
        "category": "people",
        "syntaxRole": "attribute"
       },
       {
        "text": "Danh từ",
        "category": "noun"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-2",
     "title": "Nói thêm sở thích",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "爱",
        "category": "verb"
       },
       {
        "text": "Hành động，",
        "category": "verb"
       },
       {
        "text": "也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "爱",
        "category": "verb"
       },
       {
        "text": "Hành động",
        "category": "verb"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-1-3",
     "title": "Mời làm thêm một ít",
     "forms": [
      [
       {
        "text": "(Người nghe)",
        "category": "people"
       },
       {
        "text": "多",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Động từ",
        "category": "verb"
       },
       {
        "text": "一点儿",
        "category": "number"
       },
       {
        "text": "(Tân ngữ)",
        "category": null,
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence",
     "note": "多 + động từ + 一点儿 mời hoặc khuyên làm thêm chút; tân ngữ có thể đứng sau 一点儿."
    }
   ]
  },
  {
   "title": "Kể chuyến du lịch và dự định",
   "pages": "115",
   "note": "去年 chỉ năm ngoái; 几年前 chỉ vài năm trước; 想 + 去 + nơi chốn nói dự định.",
   "examples": [
    [
     "去年我和男朋友去了西安。",
     "Qùnián wǒ hé nánpéngyou qù le Xī’ān.",
     "Năm ngoái tôi đi Tây An với bạn trai."
    ],
    [
     "我今年想去北京。",
     "Wǒ jīnnián xiǎng qù Běijīng.",
     "Năm nay tôi muốn đi Bắc Kinh."
    ],
    [
     "北京很好玩儿。",
     "Běijīng hěn hǎowánr.",
     "Bắc Kinh rất thú vị."
    ],
    [
     "去年我和朋友去了北京。",
     "Qùnián wǒ hé péngyou qù le Běijīng.",
     "Năm ngoái tôi đi Bắc Kinh với bạn."
    ],
    [
     "我明年想去西安。",
     "Wǒ míngnián xiǎng qù Xī’ān.",
     "Năm sau tôi muốn đi Tây An."
    ],
    [
     "西安很好玩儿。",
     "Xī’ān hěn hǎowánr.",
     "Tây An rất thú vị."
    ]
   ],
   "id": "text-2",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-2-1",
     "title": "Kể chuyến đi đã xảy ra",
     "forms": [
      [
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "和",
        "category": "grammar"
       },
       {
        "text": "Người",
        "category": "people"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "了",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-2",
     "title": "Nói dự định du lịch",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "Thời gian",
        "category": "time",
        "syntaxRole": "adverbial"
       },
       {
        "text": "想",
        "category": "verb"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-2-3",
     "title": "Nhận xét địa điểm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "很",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Tính từ",
        "category": "adjective"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Hỏi thời gian bay và đón ở sân bay",
   "pages": "117",
   "note": "要 + khoảng thời gian ở đây nghĩa là cần/mất bao lâu; 接 + người là đón ai.",
   "examples": [
    [
     "坐飞机要几个小时？",
     "Zuò fēijī yào jǐ ge xiǎoshí?",
     "Đi máy bay mất mấy tiếng?"
    ],
    [
     "我要去机场接家人。",
     "Wǒ yào qù jīchǎng jiē jiārén.",
     "Tôi định đến sân bay đón người nhà."
    ],
    [
     "我们在大兴机场见吧！",
     "Wǒmen zài Dàxīng Jīchǎng jiàn ba!",
     "Mình gặp ở sân bay Đại Hưng nhé!"
    ],
    [
     "坐火车要几个小时？",
     "Zuò huǒchē yào jǐ ge xiǎoshí?",
     "Đi tàu hỏa mất mấy tiếng?"
    ],
    [
     "我要去机场接妈妈。",
     "Wǒ yào qù jīchǎng jiē māma.",
     "Tôi định đến sân bay đón mẹ."
    ],
    [
     "我们在机场外边见吧！",
     "Wǒmen zài jīchǎng wàibian jiàn ba!",
     "Chúng ta gặp bên ngoài sân bay nhé!"
    ]
   ],
   "id": "text-3",
   "kind": "dialogue",
   "structures": [
    {
     "id": "text-3-1",
     "title": "Hỏi thời lượng cần thiết",
     "forms": [
      [
       {
        "text": "Hành động",
        "category": "verb",
        "syntaxRole": "subject"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "几",
        "category": "people"
       },
       {
        "text": "个",
        "category": "measure"
       },
       {
        "text": "小时",
        "category": "time"
       }
      ]
     ],
     "exampleIndices": [
      0,
      3
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-2",
     "title": "Đi đón người",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "要",
        "category": "verb"
       },
       {
        "text": "去",
        "category": "verb"
       },
       {
        "text": "Địa điểm",
        "category": "noun",
        "syntaxRole": "object"
       },
       {
        "text": "接",
        "category": "verb"
       },
       {
        "text": "Người",
        "category": "people",
        "syntaxRole": "object"
       }
      ]
     ],
     "exampleIndices": [
      1,
      4
     ],
     "kind": "sentence"
    },
    {
     "id": "text-3-3",
     "title": "Hẹn gặp ở địa điểm",
     "forms": [
      [
       {
        "text": "Chủ ngữ",
        "category": null,
        "syntaxRole": "subject"
       },
       {
        "text": "在",
        "category": "grammar"
       },
       {
        "text": "Địa điểm",
        "category": "noun"
       },
       {
        "text": "见",
        "category": "verb"
       },
       {
        "text": "吧",
        "category": "grammar"
       }
      ]
     ],
     "exampleIndices": [
      2,
      5
     ],
     "kind": "sentence"
    }
   ]
  },
  {
   "title": "Câu ghép song song · ……，还／也……",
   "pages": "114",
   "note": "Hai vế cùng triển khai ý ngang hàng; 也 thêm ý tương tự, 还 bổ sung thông tin khác. Chủ ngữ chung có thể không lặp lại ở vế sau.",
   "examples": [
    [
     "我姐姐会说中文，还会写汉字。",
     "Wǒ jiějie huì shuō Zhōngwén, hái huì xiě Hànzì.",
     "Chị tôi biết nói tiếng Trung, còn biết viết chữ Hán."
    ],
    [
     "这家饭店的菜很好吃，也不贵。",
     "Zhè jiā fàndiàn de cài hěn hǎochī, yě bú guì.",
     "Món ở nhà hàng này ngon, cũng không đắt."
    ],
    [
     "我想去北京，还想去西安。",
     "Wǒ xiǎng qù Běijīng, hái xiǎng qù Xī’ān.",
     "Tôi muốn đi Bắc Kinh, còn muốn đi Tây An."
    ]
   ],
   "id": "grammar-1",
   "kind": "grammar",
   "structures": [
    {
     "id": "grammar-1-1",
     "title": "Hai vế bổ sung song song",
     "forms": [
      [
       {
        "text": "Vế thứ nhất，",
        "category": null
       },
       {
        "text": "还／也",
        "category": "grammar",
        "syntaxRole": "adverbial"
       },
       {
        "text": "Vế bổ sung",
        "category": null
       }
      ]
     ],
     "exampleIndices": [
      0,
      1,
      2
     ],
     "kind": "sentence"
    }
   ]
  }
 ]
];
// Reviewed formula-to-example alignment; keys include lesson, structure and exact Hanzi.
// Each value selects the matching form and its ordered literal spans (null = omitted slot); optional third value is the first search offset for repeated text.
const lessonPatternHighlights = {
 "1/text-1-1":{"小语，你好！":[0,["小语","你好"]],"王老师，您好！":[0,["王老师","您好"]]},
 "1/text-2-1":{"大家好！":[0,["大家","好"]],"同学们，你们好！":[0,["你们","好"]]},
 "1/text-3-1":{"谢谢老师！":[0,["谢谢","老师"]],"谢谢你！":[0,["谢谢","你"]]},
 "1/text-3-3":{"老师，再见！":[0,["老师","再见"]],"同学们，再见！":[0,["同学们","再见"]]},
 "2/text-1-1":{"请问，你叫什么名字？":[1,["请问","你","叫","什么","名字"]],"我叫王明。":[0,["我","叫","王明"]]},
 "2/text-2-1":{"我不是李文。":[0,["我","不","是","李文"]],"他不是王老师。":[0,["他","不","是","王老师"]]},
 "2/text-3-1":{"很高兴认识你！":[0,["很","高兴","认识","你"]],"很高兴认识您！":[0,["很","高兴","认识","您"]]},
 "2/text-3-2":{"我也很高兴。":[0,["我","也","很","高兴"]],"老师也很高兴。":[0,["老师","也","很","高兴"]]},
 "2/grammar-1-1":{"我叫小林。":[0,["我","叫","小林"]],"我认识王老师。":[0,["我","认识","王老师"]],"你叫什么？":[1,["你","叫","什么"]],"我不认识你。":[2,["我","不","认识","你"]]},
 "3/text-1-1":{"我是法国人。":[0,["我","是","法国","人"]],"她的中文老师是中国人。":[0,["她的中文老师","是","中国","人"]]},
 "3/text-2-1":{"这是谁？":[0,["这","是","谁"]],"你女朋友是哪国人？":[1,["你女朋友","是","哪","国","人"]]},
 "3/text-3-1":{"喂，姐姐，你还忙吗？":[0,["姐姐","你","还","忙","吗"]],"你还好吗？":[0,[null,"你","还","好","吗"]]},
 "3/text-3-2":{"我也想你。":[0,["我","也","想","你"]],"我也想姐姐。":[0,["我","也","想","姐姐"]]},
 "3/grammar-1-1":{"他是学生。":[0,["他","是","学生"]],"我不是老师。":[1,["我","不","是","老师"]],"这是谁的老师？":[2,["这","是","谁","的","老师"]]},
 "3/grammar-2-1":{"我的同学":[0,["我","的","同学"]],"我姐姐":[1,["我","姐姐"]],"谁的名字":[2,["谁","的","名字"]]},
 "3/grammar-3-1":{"你是中国人吗？":[0,["你是中国人","吗"]],"你忙吗？":[0,["你忙","吗"]],"我不忙。":[1,["我","不","忙"]]},
 "4/text-1-1":{"你有多少个学生？":[0,["你","有","多少","个","学生"]],"我有三十个学生。":[1,["我","有","三十","个","学生"]]},
 "4/text-2-1":{"你家有几口人？":[0,["你","家","有","几","口","人"]],"我家有三口人：爸爸、妈妈和我。":[1,["我","家","有","三","口","人"]]},
 "4/text-3-1":{"你女儿多大？":[0,["你女儿","多","大"]],"我儿子今年六岁。":[1,["我儿子","今年","六","岁"]]},
 "4/text-3-2":{"你有几个孩子？":[0,["你","有","几","个","孩子"]],"她有几个哥哥？":[0,["她","有","几","个","哥哥"]]},
 "4/grammar-1-1":{"我有两个孩子。":[0,["我","有","两个孩子"]],"她没有妹妹。":[1,["她","没有","妹妹"]],"你有哥哥吗？":[2,["你","有","哥哥","吗"]]},
 "4/grammar-2-1":{"二十个学生":[0,["二","十","个","学生"]],"两个哥哥":[1,["两","个","哥哥"]]},
 "4/grammar-2-2":{"一百零五":[0,["一","百","零","五"]],"两千三百":[1,["两","千","三","百"]]},
 "4/grammar-3-1":{"我有一个妹妹，你呢？":[0,["我有一个妹妹","你","呢"]],"我是学生，她呢？":[0,["我是学生","她","呢"]]},
 "4/grammar-4-1":{"三个哥哥":[0,["三","个","哥哥"]],"五口人":[0,["五","口","人"]],"几个学生":[1,["几","个","学生"]],"十个":[2,["十","个"]]},
 "5/text-1-1":{"今天几号？":[0,["今天","几","号"]],"今天五月三号。":[1,["今天","五月三号"]],"今天星期几？":[2,["今天","星期","几"]]},
 "5/text-2-1":{"你会做什么菜？":[0,["你","会","做","什么","菜"]],"我会做面条儿。":[1,["我","会","做","面条儿"]]},
 "5/text-3-1":{"你的新电脑真好看！":[0,["你的新电脑","真","好看"]],"你的电脑真新！":[0,["你的电脑","真","新"]]},
 "5/text-3-2":{"我也喜欢它。":[0,["我","也","喜欢","它"]],"我也喜欢做饭。":[0,["我","也","喜欢","做饭"]]},
 "5/grammar-1-1":{"二零二六年十二月六号":[0,["二零二六","年","十二","月","六","号"]],"星期日":[2,["星期","日"]],"六月二号":[1,["六","月","二","号"]]},
 "5/grammar-2-1":{"今天星期一。":[0,["今天","星期一"]],"我妹妹十二岁。":[1,["我妹妹","十二","岁"]],"今天几月几号？":[2,["今天","几","月","几","号"]]},
 "5/grammar-3-1":{"我会做饭。":[0,["我","会","做饭"]],"我不会做饺子。":[1,["我","不","会","做饺子"]],"你会做面条儿吗？":[2,["你","会","做面条儿","吗"]]},
 "6/text-1-1":{"你的手机号是多少？":[0,["你的手机号","是","多少"]],"我的手机号是一三八……。":[1,["我的手机号","是","一三八"]]},
 "6/text-2-1":{"明天你去哪儿？":[0,["明天","你","去","哪儿"]],"今天你去哪儿？":[0,["今天","你","去","哪儿"]]},
 "6/text-2-2":{"我想去超市买牛奶。":[0,["我","想","去","超市","买牛奶"]],"我想去饭店吃包子。":[0,["我","想","去","饭店","吃包子"]]},
 "6/text-3-1":{"我们去哪儿吃晚饭？":[0,["我们","去","哪儿","吃晚饭"]],"你们去哪儿买东西？":[0,["你们","去","哪儿","买东西"]]},
 "6/text-3-2":{"那边的包子非常好吃。":[0,["那边的包子","非常","好吃"]],"米饭非常好吃。":[0,["米饭","非常","好吃"]]},
 "6/text-3-3":{"我们坐出租车去。":[0,["我们","坐","出租车","去"]],"姐姐坐出租车去。":[0,["姐姐","坐","出租车","去"]]},
 "6/grammar-1-1":{"我想买牛奶。":[0,["我","想","买牛奶"]],"我不想吃米饭。":[1,["我","不","想","吃米饭"]],"你想去哪儿？":[2,["你","想","去","哪儿"]]},
 "6/grammar-2-1":{"我去超市买东西。":[0,["我","去","超市","买东西"]],"我们去那边吃包子。":[0,["我们","去","那边","吃包子"]]},
 "6/grammar-2-2":{"他坐出租车去超市。":[0,["他","坐","出租车","去","超市"]],"我坐出租车去饭店。":[0,["我","坐","出租车","去","饭店"]]},
 "6/grammar-3-1":{"我们怎么去？":[0,["我们","怎么","去"]],"这个菜怎么做？":[0,["这个菜","怎么","做"]]},
 "7/text-1-1":{"现在几点？":[0,["现在","几","点"]],"现在几点了？":[1,["现在","几","点","了"]]},
 "7/text-1-2":{"我们下午三点见吧！":[0,["我们","下午三点","见","吧"]],"我们上午九点见吧！":[0,["我们","上午九点","见","吧"]]},
 "7/text-2-1":{"你下午有事吗？":[0,["你","下午","有","事","吗"]],"你晚上有事吗？":[0,["你","晚上","有","事","吗"]]},
 "7/text-2-2":{"我下午两点上课。":[0,["我","下午两点","上课"]],"我上午八点上课。":[0,["我","上午八点","上课"]]},
 "7/text-2-3":{"明天去看电影吧！":[0,["明天","去","看电影","吧"]],"晚上去吃晚饭吧！":[0,["晚上","去","吃晚饭","吧"]]},
 "7/text-3-1":{"我晚上七点下班。":[0,["我","晚上七点","下班"]],"我下午五点下班。":[0,["我","下午五点","下班"]]},
 "7/text-3-2":{"十分钟后":[0,["十","分钟","后"]],"五分钟后":[0,["五","分钟","后"]]},
 "7/grammar-1-1":{"上午八点四十分":[0,["上午","八","点","四十","分"]],"十点半":[1,["十","点","半"]],"晚上九点零五分":[0,["晚上","九","点","零五","分"]]},
 "7/grammar-2-1":{"我们去电影院吧！":[0,["我们","去电影院","吧"]],"下午两点见吧。":[1,["下午两点","见","吧"]]},
 "7/grammar-3-1":{"明天我不上班。":[0,["明天","我","不","上班"]],"我上午也有课。":[1,["我","上午","也","有课"]],"她下午四点下课。":[2,["她","下午四点","下课"]]},
 "7/grammar-4-1":{"我下午还有课呢。":[0,["我","下午","还","有课","呢"]],"他晚上有事呢。":[0,["他","晚上",null,"有事","呢"]]},
 "8/text-1-1":{"小猫在哪儿？":[0,["小猫","在","哪儿"]],"它在桌子下。":[1,["它","在","桌子","下"]]},
 "8/text-1-2":{"我没看见它。":[0,["我","没","看见","它"]],"我没看见小猫。":[0,["我","没","看见","小猫"]]},
 "8/text-2-1":{"我们在学校书店前见吧。":[0,["我们","在","学校书店前","见","吧"]],"我们在医院前见吧。":[0,["我们","在","医院前","见","吧"]]},
 "8/text-2-2":{"你下午两点能到吗？":[0,["你","下午两点","能","到","吗"]],"你上午十点能到吗？":[0,["你","上午十点","能","到","吗"]]},
 "8/text-3-1":{"你吃午饭了吗？":[0,["你","吃午饭","了","吗"]],"还没吃呢。":[1,["还","没","吃","呢"]]},
 "8/text-3-2":{"我妈妈也在医院工作。":[0,["我妈妈","也","在","医院","工作"]],"我哥哥也在学校工作。":[0,["我哥哥","也","在","学校","工作"]]},
 "8/grammar-1-1":{"房间外":[0,["房间","外"]],"桌子下的小猫":[1,["桌子","下","的","小猫"]],"书店前":[0,["书店","前"]]},
 "8/grammar-2-1":{"我在学校吃午饭。":[0,["我","在","学校","吃午饭"]],"爸爸不在医院工作。":[1,["爸爸","不","在","医院","工作"]],"你在哪儿工作？":[2,["你","在","哪儿","工作"]]},
 "8/grammar-3-1":{"我今天能去学校。":[0,["我","今天","能","去学校"]],"我下午不能到。":[1,["我","下午","不","能","到"]],"你能去书店吗？":[2,["你",null,"能","去书店","吗"]]},
 "9/text-1-1":{"学校前边有一家电影院。":[0,["学校前边","有","一","家","电影院"]],"书店前边有一只小狗。":[0,["书店前边","有","一","只","小狗"]]},
 "9/text-1-2":{"我们晚上在电影院外边见吧。":[0,["我们","晚上","在","电影院外边","见","吧"]],"我们下午在学校外边见吧。":[0,["我们","下午","在","学校外边","见","吧"]]},
 "9/text-2-1":{"这本书是谁的？":[0,["这本书","是","谁","的"]],"这个电脑是谁的？":[0,["这个电脑","是","谁","的"]]},
 "9/text-2-2":{"我的第三本书":[0,["我","的","第","三","本","书"]],"我的第二本书":[0,["我","的","第","二","本","书"]]},
 "9/text-2-3":{"明天上午你在哪儿学习？":[0,["明天上午","你","在","哪儿","学习"]],"今天下午你在哪儿看书？":[0,["今天下午","你","在","哪儿","看书"]]},
 "9/text-3-1":{"我白天在家读书。":[0,["我","白天","在","家","读书"]],"我晚上在家唱歌。":[0,["我","晚上","在","家","唱歌"]]},
 "9/text-3-2":{"晚上我和朋友唱歌。":[0,["晚上","我","和","朋友","唱歌"]],"我和朋友读书。":[1,["我","和","朋友","读书"]]},
 "9/text-3-3":{"你唱的歌":[0,["你","唱","的","歌"]],"你买的书":[0,["你","买","的","书"]]},
 "9/grammar-1-1":{"椅子上有两本书。":[0,["椅子上","有","两本书"]],"学校前边是一家书店。":[1,["学校前边","是","一家书店"]],"桌子上没有书。":[2,["桌子上","没有","书"]]},
 "9/grammar-2-1":{"明天我和朋友在学校学习。":[0,["明天","我","和朋友","在","学校","学习"]],"我下午在家看电视。":[1,["我","下午","在","家","看电视"]],"你今天在哪儿读书？":[2,["你","今天","在","哪儿","读书"]]},
 "9/grammar-3-1":{"第一本书":[0,["第","一","本","书"]],"第二个学生":[0,["第","二","个","学生"]],"第几个":[1,["第","几","个"]],"第三":[2,["第","三"]],"第三本":[3,["第","三","本"]]},
 "10/text-1-1":{"这个杯子多少钱？":[0,["这个杯子","多少","钱"]],"这些五块一个。":[1,["这些","五","块","一","个"]]},
 "10/text-1-2":{"我要这个。":[0,["我","要","这个"]],"我要那个。":[0,["我","要","那个"]]},
 "10/text-2-1":{"我要两斤苹果。":[0,["我","要","两","斤","苹果"]],"苹果多少钱一斤？":[1,["苹果","多少","钱","一","斤"]]},
 "10/text-2-2":{"水果很便宜。":[0,["水果","很","便宜"]],"这个苹果很便宜。":[0,["这个苹果","很","便宜"]]},
 "10/text-3-1":{"这件衣服怎么样？":[0,["这件衣服","怎么样"]],"那些衣服很贵。":[1,["那些衣服","很","贵"]]},
 "10/text-3-2":{"你能穿这件吗？":[0,["你","能","穿","这件","吗"]],"你能穿那件衣服吗？":[0,["你","能","穿","那件衣服","吗"]]},
 "10/grammar-1-1":{"三块五毛":[1,["三","块","五","毛"]],"六块零两分":[2,["六","块","零","两","分"]],"一百二十元":[0,["一百二十","元"]]},
 "10/grammar-2-1":{"这个苹果很大。":[0,["这个苹果","很","大"]],"这件衣服不贵。":[1,["这件衣服","不","贵"]],"这儿的水果真便宜！":[0,["这儿的水果","真","便宜"]]},
 "10/grammar-3-1":{"这个杯子怎么样？":[0,["这个杯子","怎么样"]],"很好看，也不贵。":[1,["很","好看"]]},
 "11/text-1-1":{"你什么时候能到饭店？":[0,["你","什么","时候","能","到饭店"]],"你什么时候能到学校？":[0,["你","什么","时候","能","到学校"]]},
 "11/text-1-2":{"我正在找饭店呢。":[0,["我","正在","找饭店","呢"]],"我正在找手机呢。":[0,["我","正在","找手机","呢"]]},
 "11/text-1-3":{"你知不知道那家饭店在哪里？":[0,["你","知不知道","那家饭店在哪里"]],"你知不知道书店在哪里？":[0,["你","知不知道","书店在哪里"]]},
 "11/text-2-1":{"你还在读大学吗？":[0,["你","还","在","读大学","吗"]],"你还在上课吗？":[0,["你","还","在","上课","吗"]]},
 "11/text-2-2":{"我学医，课很多。":[0,["我",null,"学","医"]],"我在大学学中文。":[0,["我","在大学","学","中文"]]},
 "11/text-3-1":{"弟弟还在睡觉呢。":[0,["弟弟","还","在","睡觉","呢"]],"姐姐还在看电视呢。":[0,["姐姐","还","在","看电视","呢"]]},
 "11/text-3-2":{"他今天要去哪儿？":[0,["他","今天","要","去","哪儿"]],"他要和小朋友玩。":[1,["他","要","和","小朋友","玩"]]},
 "11/grammar-1-1":{"你是不是学生？":[0,["你","是","不","是","学生"]],"你忙不忙？":[1,["你","忙","不","忙"]],"你昨天去没去学校？":[2,["你","昨天","去","没","去","学校"]],"他知道不知道？":[0,["他","知道","不","知道",null]]},
 "11/grammar-2-1":{"我在开车呢。":[1,["我","在","开车","呢"]],"她正在读书。":[0,["她","正在","读书"]],"我读大学呢。":[2,["我","读大学","呢"]],"他没在睡觉。":[3,["他","没","在","睡觉"]]},
 "11/grammar-3-1":{"我今天要去饭店。":[0,["我","今天","要","去饭店"]],"你明天要做什么？":[1,["你","明天","要","做","什么"]],"我今天不想开车。":[2,["我","今天","不","想","开车"]]},
 "12/text-1-1":{"今天天气怎么样？":[0,["今天","天气","怎么样"]],"今天雨大吗？":[1,["今天","雨","大","吗"]]},
 "12/text-1-2":{"我觉得有点儿冷。":[0,["我","觉得","有点儿","冷"]],"我觉得有点儿热。":[0,["我","觉得","有点儿","热"]]},
 "12/text-2-1":{"你昨天怎么没来公司？":[0,["你","昨天","怎么","没","来公司"]],"你昨天怎么没去学校？":[0,["你","昨天","怎么","没","去学校"]]},
 "12/text-2-2":{"我生病了。":[0,["我","生病","了"]],"妈妈生病了。":[0,["妈妈","生病","了"]]},
 "12/text-2-3":{"我去医院看病。":[0,["我","去","医院","看病"]],"我去超市买苹果。":[0,["我","去","超市","买苹果"]]},
 "12/text-3-1":{"医生，我觉得很冷。":[0,["医生","我","觉得","很","冷"]],"我觉得很热。":[0,[null,"我","觉得","很","热"]]},
 "12/text-3-2":{"你先休息，再喝一点儿热水。":[0,["你","先","休息","再","喝一点儿热水"]],"我先回家，再吃饭。":[0,["我","先","回家","再","吃饭"]]},
 "12/grammar-1-1":{"下雨了！":[0,["下雨","了"]],"下雪了！":[0,["下雪","了"]]},
 "12/grammar-1-3":{"请坐！":[0,["请","坐"]],"请休息！":[0,["请","休息"]]},
 "12/grammar-2-1":{"天冷了。":[0,["天","冷","了"]],"他起床了。":[1,["他","起床","了"]],"他还没起床。":[2,["他","还","没","起床"]]},
 "12/grammar-3-1":{"这杯水太热了！":[0,["这杯水","太","热","了"]],"太好了！":[0,[null,"太","好","了"]],"今天太冷了。":[0,["今天","太","冷","了"]]},
 "13/text-1-1":{"老师，我可以问您一个问题吗？":[0,["我","可以","问","您","一个问题","吗"]],"我可以问你两个问题吗？":[0,["我","可以","问","你","两个问题","吗"]]},
 "13/text-1-2":{"你可以打电话问一下。":[0,["你","可以","打电话问","一下"]],"你可以看一下。":[0,["你","可以","看","一下"]]},
 "13/text-2-1":{"您好，您喝什么？":[0,["您","喝","什么"],3],"先生，您喝什么？":[0,["您","喝","什么"]]},
 "13/text-2-2":{"我想喝牛奶，还要一个鸡蛋。":[0,["我","想","喝牛奶","还","要","一个鸡蛋"]],"我想喝茶，还要一个包子。":[0,["我","想","喝茶","还","要","一个包子"]]},
 "13/text-2-3":{"请给我一个面包。":[0,["请","给","我","一个面包"]],"请给我两个鸡蛋。":[0,["请","给","我","两个鸡蛋"]]},
 "13/text-3-1":{"我想要一斤饺子。":[0,["我","想要","一","斤","饺子"]],"我想要两斤苹果。":[0,["我","想要","两","斤","苹果"]]},
 "13/text-3-2":{"太多了，我要一半吧。":[0,["太","多","了","我","要","一半","吧"]],"太多了，我要一斤吧。":[0,["太","多","了","我","要","一斤","吧"]]},
 "13/text-3-3":{"请给我一杯茶。":[0,["请","给","我","一","杯","茶"]],"请给我两杯牛奶。":[0,["请","给","我","两","杯","牛奶"]]},
 "13/grammar-1-1":{"我可以坐这儿吗？":[0,["我","可以","坐这儿","吗"]],"你可以坐那儿。":[1,["你","可以","坐那儿"]],"这里不可以吃饭。":[2,["这里","不","可以","吃饭"]]},
 "13/grammar-2-1":{"看一下":[0,["看","一下"]],"休息一下":[0,["休息","一下"]],"问一下":[0,["问","一下"]]},
 "13/grammar-3-1":{"我想问你一个问题。":[0,["我","想","问","你","一个问题"]],"请给他一杯水。":[1,[null,"请","给","他","一杯水"]],"我给妈妈一个苹果。":[1,["我",null,"给","妈妈","一个苹果"]]},
 "14/text-1-1":{"有的在看书，有的在听歌。":[0,["有的","在看书","有的","在听歌"]],"有的在写字，有的在读书。":[0,["有的","在写字","有的","在读书"]]},
 "14/text-1-2":{"我没看见王老师。":[0,["我","没","看见","王老师"]],"我没看见李文。":[0,["我","没","看见","李文"]]},
 "14/text-1-3":{"我看了一个电影。":[0,["我","看","了","一个电影"]],"我买了一个杯子。":[0,["我","买","了","一个杯子"]]},
 "14/text-2-1":{"你们会写哪些汉字？":[0,["你们","会","写","哪些","汉字"]],"你会读哪些汉字？":[0,["你","会","读","哪些","汉字"]]},
 "14/text-2-2":{"我们都会说汉语。":[0,["我们","都","会","说汉语"]],"他们都会写汉字。":[0,["他们","都","会","写汉字"]]},
 "14/text-2-3":{"请不要说话。":[0,["请","不要","说话"]],"请不要看手机。":[0,["请","不要","看手机"]]},
 "14/text-3-1":{"我女儿明年上中学。":[0,["我女儿","明年","上","中学"]],"我弟弟明年上小学。":[0,["我弟弟","明年","上","小学"]]},
 "14/text-3-2":{"我儿子也要上小学。":[0,["我儿子","也","要","上","小学"]],"我妹妹也要上中学。":[0,["我妹妹","也","要","上","中学"]]},
 "14/grammar-1-1":{"我昨天买了两本书。":[0,["我","昨天","买","了","两本书"]],"我昨天没看电影。":[1,["我","昨天","没","看","电影"]],"你买了什么？":[2,["你",null,"买","了","什么"]]},
 "14/grammar-2-1":{"上了两节课":[1,["上","了","两","节","课"]],"吃了饭":[0,["吃","了","饭"]],"睡了一觉":[1,["睡","了","一",null,"觉"]]},
 "14/grammar-3-1":{"我和姐姐都会写汉字。":[0,["我和姐姐","都","会写汉字"]],"他们都不是老师。":[1,["他们","都","不","是老师"]],"他们不都是学生。":[2,["他们","不","都","是学生"]]},
 "15/text-1-1":{"你最喜欢哪个菜？":[0,["你","最","喜欢","哪个","菜"]],"你最喜欢哪个电影？":[0,["你","最","喜欢","哪个","电影"]]},
 "15/text-1-2":{"我爱吃包子，也爱吃饺子。":[0,["我","爱","吃包子","也","爱","吃饺子"]],"我爱读书，也爱看电影。":[0,["我","爱","读书","也","爱","看电影"]]},
 "15/text-1-3":{"大家多吃一点儿。":[0,["大家","多","吃","一点儿",null]],"您多喝一点儿水。":[0,["您","多","喝","一点儿","水"]]},
 "15/text-2-1":{"去年我和男朋友去了西安。":[0,["去年","我","和","男朋友","去","了","西安"]],"去年我和朋友去了北京。":[0,["去年","我","和","朋友","去","了","北京"]]},
 "15/text-2-2":{"我今年想去北京。":[0,["我","今年","想","去","北京"]],"我明年想去西安。":[0,["我","明年","想","去","西安"]]},
 "15/text-2-3":{"北京很好玩儿。":[0,["北京","很","好玩儿"]],"西安很好玩儿。":[0,["西安","很","好玩儿"]]},
 "15/text-3-1":{"坐飞机要几个小时？":[0,["坐飞机","要","几","个","小时"]],"坐火车要几个小时？":[0,["坐火车","要","几","个","小时"]]},
 "15/text-3-2":{"我要去机场接家人。":[0,["我","要","去","机场","接","家人"]],"我要去机场接妈妈。":[0,["我","要","去","机场","接","妈妈"]]},
 "15/text-3-3":{"我们在大兴机场见吧！":[0,["我们","在","大兴机场","见","吧"]],"我们在机场外边见吧！":[0,["我们","在","机场外边","见","吧"]]},
 "15/grammar-1-1":{"我姐姐会说中文，还会写汉字。":[0,["我姐姐会说中文","还","会写汉字"]],"这家饭店的菜很好吃，也不贵。":[0,["这家饭店的菜很好吃","也","不贵"]],"我想去北京，还想去西安。":[0,["我想去北京","还","想去西安"]]}
};
// Lexical colour and syntactic subject are independent. Each tuple is [word, vocabulary category, subject span ID (0 = outside)]. Punctuation has no category.
const lessonPatternLexical = {
 "1/text-1-1":{"小语，你好！":[["小语","people",0],["，",null,0],["你好","grammar",0],["！",null,0]],"王老师，您好！":[["王老师","people",0],["，",null,0],["您好","grammar",0],["！",null,0]]},
 "1/text-2-1":{"大家好！":[["大家","people",1],["好","adjective",0,0,1],["！",null,0]],"同学们，你们好！":[["同学们","people",0],["，",null,0],["你们","people",1],["好","adjective",0,0,1],["！",null,0]]},
 "1/text-3-1":{"谢谢老师！":[["谢谢","verb",0,0,1],["老师","people",0,1,1],["！",null,0]],"谢谢你！":[["谢谢","verb",0,0,1],["你","people",0,1,1],["！",null,0]]},
 "1/text-3-2":{"不客气！":[["不客气","grammar",0],["！",null,0]],"谢谢！不客气！":[["谢谢","verb",0],["！",null,0],["不客气","grammar",0],["！",null,0]]},
 "1/text-3-3":{"老师，再见！":[["老师","people",0],["，",null,0],["再见","verb",0,0,1],["！",null,0]],"同学们，再见！":[["同学们","people",0],["，",null,0],["再见","verb",0,0,1],["！",null,0]]},
 "2/text-1-1":{"请问，你叫什么名字？":[["请问","grammar",0],["，",null,0],["你","people",1],["叫","verb",0,0,1],["什么","people",0,1,1,0,1],["名字","noun",0,1,1],["？",null,0]],"我叫王明。":[["我","people",1],["叫","verb",0,0,1],["王明","people",0,1,1],["。",null,0]]},
 "2/text-2-1":{"我不是李文。":[["我","people",1],["不","grammar",0,0,1,1],["是","verb",0,0,1],["李文","people",0,1,1],["。",null,0]],"他不是王老师。":[["他","people",1],["不","grammar",0,0,1,1],["是","verb",0,0,1],["王老师","people",0,1,1],["。",null,0]]},
 "2/text-2-2":{"对不起！":[["对不起","grammar",0],["！",null,0]],"老师，对不起！":[["老师","people",0],["，",null,0],["对不起","grammar",0],["！",null,0]]},
 "2/text-2-3":{"没关系。":[["没关系","grammar",0],["。",null,0]],"对不起！没关系。":[["对不起","grammar",0],["！",null,0],["没关系","grammar",0],["。",null,0]]},
 "2/text-3-1":{"很高兴认识你！":[["很","grammar",0,0,1,1],["高兴","adjective",0,0,1],["认识","verb",0,0,1],["你","people",0,1,1],["！",null,0]],"很高兴认识您！":[["很","grammar",0,0,1,1],["高兴","adjective",0,0,1],["认识","verb",0,0,1],["您","people",0,1,1],["！",null,0]]},
 "2/text-3-2":{"我也很高兴。":[["我","people",1],["也","grammar",0,0,1,1],["很","grammar",0,0,1,2],["高兴","adjective",0,0,1],["。",null,0]],"老师也很高兴。":[["老师","people",1],["也","grammar",0,0,1,1],["很","grammar",0,0,1,2],["高兴","adjective",0,0,1],["。",null,0]]},
 "2/grammar-1-1":{"我叫小林。":[["我","people",1],["叫","verb",0,0,1],["小林","people",0,1,1],["。",null,0]],"我认识王老师。":[["我","people",1],["认识","verb",0,0,1],["王老师","people",0,1,1],["。",null,0]],"你叫什么？":[["你","people",1],["叫","verb",0,0,1],["什么","people",0,1,1],["？",null,0]],"我不认识你。":[["我","people",1],["不","grammar",0,0,1,1],["认识","verb",0,0,1],["你","people",0,1,1],["。",null,0]]},
 "3/text-1-1":{"我是法国人。":[["我","people",1],["是","verb",0,0,1],["法国","noun",0,1,1,0,1],["人","people",0,1,1],["。",null,0]],"她的中文老师是中国人。":[["她","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["中文","noun",1,0,0,0,2],["老师","people",1],["是","verb",0,0,1],["中国","noun",0,1,1,0,3],["人","people",0,1,1],["。",null,0]]},
 "3/text-2-1":{"这是谁？":[["这","people",1],["是","verb",0,0,1],["谁","people",0,1,1],["？",null,0]],"你女朋友是哪国人？":[["你","people",1,0,0,0,1],["女朋友","people",1],["是","verb",0,0,1],["哪","people",0,1,1,0,2],["国","noun",0,1,1,0,2],["人","people",0,1,1],["？",null,0]]},
 "3/text-3-1":{"喂，姐姐，你还忙吗？":[["喂","grammar",0],["，",null,0],["姐姐","people",0],["，",null,0],["你","people",1],["还","grammar",0,0,1,1],["忙","adjective",0,0,1],["吗","grammar",0],["？",null,0]],"你还好吗？":[["你","people",1],["还","grammar",0,0,1,1],["好","adjective",0,0,1],["吗","grammar",0],["？",null,0]]},
 "3/text-3-2":{"我也想你。":[["我","people",1],["也","grammar",0,0,1,1],["想","verb",0,0,1],["你","people",0,1,1],["。",null,0]],"我也想姐姐。":[["我","people",1],["也","grammar",0,0,1,1],["想","verb",0,0,1],["姐姐","people",0,1,1],["。",null,0]]},
 "3/grammar-1-1":{"他是学生。":[["他","people",1],["是","verb",0,0,1],["学生","people",0,1,1],["。",null,0]],"我不是老师。":[["我","people",1],["不","grammar",0,0,1,1],["是","verb",0,0,1],["老师","people",0,1,1],["。",null,0]],"这是谁的老师？":[["这","people",1],["是","verb",0,0,1],["谁","people",0,1,1,0,1],["的","grammar",0,1,1,0,1],["老师","people",0,1,1],["？",null,0]]},
 "3/grammar-2-1":{"我的同学":[["我","people",0,0,0,0,1],["的","grammar",0,0,0,0,1],["同学","people",0]],"我姐姐":[["我","people",0,0,0,0,1],["姐姐","people",0]],"谁的名字":[["谁","people",0,0,0,0,1],["的","grammar",0,0,0,0,1],["名字","noun",0]]},
 "3/grammar-3-1":{"你是中国人吗？":[["你","people",1],["是","verb",0,0,1],["中国","noun",0,1,1,0,1],["人","people",0,1,1],["吗","grammar",0],["？",null,0]],"你忙吗？":[["你","people",1],["忙","adjective",0,0,1],["吗","grammar",0],["？",null,0]],"我不忙。":[["我","people",1],["不","grammar",0,0,1,1],["忙","adjective",0,0,1],["。",null,0]]},
 "4/text-1-1":{"你有多少个学生？":[["你","people",1],["有","verb",0,0,1],["多少","people",0,1,1,0,1],["个","measure",0,1,1,0,1],["学生","people",0,1,1],["？",null,0]],"我有三十个学生。":[["我","people",1],["有","verb",0,0,1],["三十","number",0,1,1,0,1],["个","measure",0,1,1,0,1],["学生","people",0,1,1],["。",null,0]]},
 "4/text-2-1":{"你家有几口人？":[["你","people",1,0,0,0,1],["家","noun",1],["有","verb",0,0,1],["几","people",0,1,1,0,2],["口","measure",0,1,1,0,2],["人","people",0,1,1],["？",null,0]],"我家有三口人：爸爸、妈妈和我。":[["我","people",1,0,0,0,1],["家","noun",1],["有","verb",0,0,1],["三","number",0,1,1,0,2],["口","measure",0,1,1,0,2],["人","people",0,1,1],["：",null,0],["爸爸","people",0],["、",null,0],["妈妈","people",0],["和","grammar",0],["我","people",0],["。",null,0]]},
 "4/text-3-1":{"你女儿多大？":[["你","people",1,0,0,0,1],["女儿","people",1],["多","people",0,0,1,1],["大","adjective",0,0,1],["？",null,0]],"我儿子今年六岁。":[["我","people",1,0,0,0,1],["儿子","people",1],["今年","time",0,0,1,1],["六","number",0,0,1],["岁","measure",0,0,1],["。",null,0]]},
 "4/text-3-2":{"你有几个孩子？":[["你","people",1],["有","verb",0,0,1],["几","people",0,1,1,0,1],["个","measure",0,1,1,0,1],["孩子","people",0,1,1],["？",null,0]],"她有几个哥哥？":[["她","people",1],["有","verb",0,0,1],["几","people",0,1,1,0,1],["个","measure",0,1,1,0,1],["哥哥","people",0,1,1],["？",null,0]]},
 "4/grammar-1-1":{"我有两个孩子。":[["我","people",1],["有","verb",0,0,1],["两","number",0,1,1,0,1],["个","measure",0,1,1,0,1],["孩子","people",0,1,1],["。",null,0]],"她没有妹妹。":[["她","people",1],["没有","verb",0,0,1],["妹妹","people",0,1,1],["。",null,0]],"你有哥哥吗？":[["你","people",1],["有","verb",0,0,1],["哥哥","people",0,1,1],["吗","grammar",0],["？",null,0]]},
 "4/grammar-2-1":{"二十个学生":[["二十","number",0,0,0,0,1],["个","measure",0,0,0,0,1],["学生","people",0]],"两个哥哥":[["两","number",0,0,0,0,1],["个","measure",0,0,0,0,1],["哥哥","people",0]]},
 "4/grammar-2-2":{"一百零五":[["一百零五","number",0]],"两千三百":[["两千三百","number",0]]},
 "4/grammar-3-1":{"我有一个妹妹，你呢？":[["我","people",1],["有","verb",0,0,1],["一","number",0,1,1,0,1],["个","measure",0,1,1,0,1],["妹妹","people",0,1,1],["，",null,0],["你","people",2],["呢","grammar",0],["？",null,0]],"我是学生，她呢？":[["我","people",1],["是","verb",0,0,1],["学生","people",0,1,1],["，",null,0],["她","people",2],["呢","grammar",0],["？",null,0]]},
 "4/grammar-4-1":{"三个哥哥":[["三","number",0,0,0,0,1],["个","measure",0,0,0,0,1],["哥哥","people",0]],"五口人":[["五","number",0,0,0,0,1],["口","measure",0,0,0,0,1],["人","people",0]],"几个学生":[["几","people",0,0,0,0,1],["个","measure",0,0,0,0,1],["学生","people",0]],"十个":[["十","number",0],["个","measure",0]]},
 "5/text-1-1":{"今天几号？":[["今天","time",1],["几","people",0,0,1],["号","measure",0,0,1],["？",null,0]],"今天五月三号。":[["今天","time",1],["五","number",0,0,1],["月","time",0,0,1],["三","number",0,0,1],["号","time",0,0,1],["。",null,0]],"今天星期几？":[["今天","time",1],["星期","time",0,0,1],["几","people",0,0,1],["？",null,0]]},
 "5/text-2-1":{"你会做什么菜？":[["你","people",1],["会","verb",0,0,1],["做","verb",0,0,1],["什么","people",0,1,1,0,1],["菜","noun",0,1,1],["？",null,0]],"我会做面条儿。":[["我","people",1],["会","verb",0,0,1],["做","verb",0,0,1],["面条儿","noun",0,1,1],["。",null,0]]},
 "5/text-3-1":{"你的新电脑真好看！":[["你","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["新","adjective",1,0,0,0,2],["电脑","noun",1],["真","grammar",0,0,1,1],["好看","adjective",0,0,1],["！",null,0]],"你的电脑真新！":[["你","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["电脑","noun",1],["真","grammar",0,0,1,1],["新","adjective",0,0,1],["！",null,0]]},
 "5/text-3-2":{"我也喜欢它。":[["我","people",1],["也","grammar",0,0,1,1],["喜欢","verb",0,0,1],["它","people",0,1,1],["。",null,0]],"我也喜欢做饭。":[["我","people",1],["也","grammar",0,0,1,1],["喜欢","verb",0,0,1],["做饭","verb",0,1,1],["。",null,0]]},
 "5/grammar-1-1":{"二零二六年十二月六号":[["二零二六","number",0],["年","time",0],["十二","number",0],["月","time",0],["六","number",0],["号","time",0]],"星期日":[["星期","time",0],["日","time",0]],"六月二号":[["六","number",0],["月","time",0],["二","number",0],["号","time",0]]},
 "5/grammar-2-1":{"今天星期一。":[["今天","time",1],["星期","time",0,0,1],["一","number",0,0,1],["。",null,0]],"我妹妹十二岁。":[["我","people",1,0,0,0,1],["妹妹","people",1],["十二","number",0,0,1],["岁","measure",0,0,1],["。",null,0]],"今天几月几号？":[["今天","time",1],["几","people",0,0,1],["月","time",0,0,1],["几","people",0,0,1],["号","time",0,0,1],["？",null,0]]},
 "5/grammar-3-1":{"我会做饭。":[["我","people",1],["会","verb",0,0,1],["做饭","verb",0,0,1],["。",null,0]],"我不会做饺子。":[["我","people",1],["不","grammar",0,0,1,1],["会","verb",0,0,1],["做","verb",0,0,1],["饺子","noun",0,1,1],["。",null,0]],"你会做面条儿吗？":[["你","people",1],["会","verb",0,0,1],["做","verb",0,0,1],["面条儿","noun",0,1,1],["吗","grammar",0],["？",null,0]]},
 "6/text-1-1":{"你的手机号是多少？":[["你","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["手机号","noun",1],["是","verb",0,0,1],["多少","people",0,1,1],["？",null,0]],"我的手机号是一三八……。":[["我","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["手机号","noun",1],["是","verb",0,0,1],["一三八","number",0,1,1],["…",null,0],["…",null,0],["。",null,0]]},
 "6/text-2-1":{"明天你去哪儿？":[["明天","time",0,0,0,1],["你","people",1],["去","verb",0,0,1],["哪儿","people",0,1,1],["？",null,0]],"今天你去哪儿？":[["今天","time",0,0,0,1],["你","people",1],["去","verb",0,0,1],["哪儿","people",0,1,1],["？",null,0]]},
 "6/text-2-2":{"我想去超市买牛奶。":[["我","people",1],["想","verb",0,0,1],["去","verb",0,0,1],["超市","noun",0,1,1],["买","verb",0,0,1],["牛奶","noun",0,2,1],["。",null,0]],"我想去饭店吃包子。":[["我","people",1],["想","verb",0,0,1],["去","verb",0,0,1],["饭店","noun",0,1,1],["吃","verb",0,0,1],["包子","noun",0,2,1],["。",null,0]]},
 "6/text-3-1":{"我们去哪儿吃晚饭？":[["我们","people",1],["去","verb",0,0,1],["哪儿","people",0,1,1],["吃","verb",0,0,1],["晚饭","noun",0,2,1],["？",null,0]],"你们去哪儿买东西？":[["你们","people",1],["去","verb",0,0,1],["哪儿","people",0,1,1],["买","verb",0,0,1],["东西","noun",0,2,1],["？",null,0]]},
 "6/text-3-2":{"那边的包子非常好吃。":[["那边","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["包子","noun",1],["非常","grammar",0,0,1,1],["好吃","adjective",0,0,1],["。",null,0]],"米饭非常好吃。":[["米饭","noun",1],["非常","grammar",0,0,1,1],["好吃","adjective",0,0,1],["。",null,0]]},
 "6/text-3-3":{"我们坐出租车去。":[["我们","people",1],["坐","verb",0,0,1],["出租车","noun",0,1,1],["去","verb",0,0,1],["。",null,0]],"姐姐坐出租车去。":[["姐姐","people",1],["坐","verb",0,0,1],["出租车","noun",0,1,1],["去","verb",0,0,1],["。",null,0]]},
 "6/grammar-1-1":{"我想买牛奶。":[["我","people",1],["想","verb",0,0,1],["买","verb",0,0,1],["牛奶","noun",0,1,1],["。",null,0]],"我不想吃米饭。":[["我","people",1],["不","grammar",0,0,1,1],["想","verb",0,0,1],["吃","verb",0,0,1],["米饭","noun",0,1,1],["。",null,0]],"你想去哪儿？":[["你","people",1],["想","verb",0,0,1],["去","verb",0,0,1],["哪儿","people",0,1,1],["？",null,0]]},
 "6/grammar-2-1":{"我去超市买东西。":[["我","people",1],["去","verb",0,0,1],["超市","noun",0,1,1],["买","verb",0,0,1],["东西","noun",0,2,1],["。",null,0]],"我们去那边吃包子。":[["我们","people",1],["去","verb",0,0,1],["那边","people",0,1,1],["吃","verb",0,0,1],["包子","noun",0,2,1],["。",null,0]]},
 "6/grammar-2-2":{"他坐出租车去超市。":[["他","people",1],["坐","verb",0,0,1],["出租车","noun",0,1,1],["去","verb",0,0,1],["超市","noun",0,2,1],["。",null,0]],"我坐出租车去饭店。":[["我","people",1],["坐","verb",0,0,1],["出租车","noun",0,1,1],["去","verb",0,0,1],["饭店","noun",0,2,1],["。",null,0]]},
 "6/grammar-3-1":{"我们怎么去？":[["我们","people",1],["怎么","people",0,0,1,1],["去","verb",0,0,1],["？",null,0]],"这个菜怎么做？":[["这","people",1,0,0,0,1],["个","measure",1,0,0,0,1],["菜","noun",1],["怎么","people",0,0,1,1],["做","verb",0,0,1],["？",null,0]]},
 "7/text-1-1":{"现在几点？":[["现在","time",1],["几","people",0,0,1],["点","measure",0,0,1],["？",null,0]],"现在几点了？":[["现在","time",1],["几","people",0,0,1],["点","measure",0,0,1],["了","grammar",0],["？",null,0]]},
 "7/text-1-2":{"我们下午三点见吧！":[["我们","people",1],["下午","time",0,0,1,1],["三","number",0,0,1,1],["点","measure",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["！",null,0]],"我们上午九点见吧！":[["我们","people",1],["上午","time",0,0,1,1],["九","number",0,0,1,1],["点","measure",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["！",null,0]]},
 "7/text-2-1":{"你下午有事吗？":[["你","people",1],["下午","time",0,0,1,1],["有","verb",0,0,1],["事","noun",0,1,1],["吗","grammar",0],["？",null,0]],"你晚上有事吗？":[["你","people",1],["晚上","time",0,0,1,1],["有","verb",0,0,1],["事","noun",0,1,1],["吗","grammar",0],["？",null,0]]},
 "7/text-2-2":{"我下午两点上课。":[["我","people",1],["下午","time",0,0,1,1],["两","number",0,0,1,1],["点","measure",0,0,1,1],["上课","verb",0,0,1],["。",null,0]],"我上午八点上课。":[["我","people",1],["上午","time",0,0,1,1],["八","number",0,0,1,1],["点","measure",0,0,1,1],["上课","verb",0,0,1],["。",null,0]]},
 "7/text-2-3":{"明天去看电影吧！":[["明天","time",0,0,1,1],["去","verb",0,0,1],["看","verb",0,0,1],["电影","noun",0,1,1],["吧","grammar",0],["！",null,0]],"晚上去吃晚饭吧！":[["晚上","time",0,0,1,1],["去","verb",0,0,1],["吃","verb",0,0,1],["晚饭","noun",0,1,1],["吧","grammar",0],["！",null,0]]},
 "7/text-3-1":{"我晚上七点下班。":[["我","people",1],["晚上","time",0,0,1,1],["七","number",0,0,1,1],["点","measure",0,0,1,1],["下班","verb",0,0,1],["。",null,0]],"我下午五点下班。":[["我","people",1],["下午","time",0,0,1,1],["五","number",0,0,1,1],["点","measure",0,0,1,1],["下班","verb",0,0,1],["。",null,0]]},
 "7/text-3-2":{"十分钟后":[["十","number",0],["分钟","time",0],["后","time",0]],"五分钟后":[["五","number",0],["分钟","time",0],["后","time",0]]},
 "7/grammar-1-1":{"上午八点四十分":[["上午","time",0],["八","number",0],["点","measure",0],["四十","number",0],["分","measure",0]],"十点半":[["十","number",0],["点","measure",0],["半","number",0]],"晚上九点零五分":[["晚上","time",0],["九","number",0],["点","measure",0],["零五","number",0],["分","measure",0]]},
 "7/grammar-2-1":{"我们去电影院吧！":[["我们","people",1],["去","verb",0,0,1],["电影院","noun",0,1,1],["吧","grammar",0],["！",null,0]],"下午两点见吧。":[["下午","time",0,0,1,1],["两","number",0,0,1,1],["点","measure",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["。",null,0]]},
 "7/grammar-3-1":{"明天我不上班。":[["明天","time",0,0,0,1],["我","people",1],["不","grammar",0,0,1,2],["上班","verb",0,0,1],["。",null,0]],"我上午也有课。":[["我","people",1],["上午","time",0,0,1,1],["也","grammar",0,0,1,2],["有","verb",0,0,1],["课","noun",0,1,1],["。",null,0]],"她下午四点下课。":[["她","people",1],["下午","time",0,0,1,1],["四","number",0,0,1,1],["点","measure",0,0,1,1],["下课","verb",0,0,1],["。",null,0]]},
 "7/grammar-4-1":{"我下午还有课呢。":[["我","people",1],["下午","time",0,0,1,1],["还","grammar",0,0,1,2],["有","verb",0,0,1],["课","noun",0,1,1],["呢","grammar",0],["。",null,0]],"他晚上有事呢。":[["他","people",1],["晚上","time",0,0,1,1],["有","verb",0,0,1],["事","noun",0,1,1],["呢","grammar",0],["。",null,0]]},
 "8/text-1-1":{"小猫在哪儿？":[["小猫","noun",1],["在","verb",0,0,1],["哪儿","people",0,1,1],["？",null,0]],"它在桌子下。":[["它","people",1],["在","verb",0,0,1],["桌子","noun",0,1,1],["下","noun",0,1,1],["。",null,0]]},
 "8/text-1-2":{"我没看见它。":[["我","people",1],["没","grammar",0,0,1,1],["看见","verb",0,0,1],["它","people",0,1,1],["。",null,0]],"我没看见小猫。":[["我","people",1],["没","grammar",0,0,1,1],["看见","verb",0,0,1],["小猫","noun",0,1,1],["。",null,0]]},
 "8/text-2-1":{"我们在学校书店前见吧。":[["我们","people",1],["在","grammar",0,0,1,1],["学校","noun",0,0,1,1],["书店","noun",0,0,1,1],["前","noun",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["。",null,0]],"我们在医院前见吧。":[["我们","people",1],["在","grammar",0,0,1,1],["医院","noun",0,0,1,1],["前","noun",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["。",null,0]]},
 "8/text-2-2":{"你下午两点能到吗？":[["你","people",1],["下午","time",0,0,1,1],["两","number",0,0,1,1],["点","measure",0,0,1,1],["能","verb",0,0,1],["到","verb",0,0,1],["吗","grammar",0],["？",null,0]],"你上午十点能到吗？":[["你","people",1],["上午","time",0,0,1,1],["十","number",0,0,1,1],["点","measure",0,0,1,1],["能","verb",0,0,1],["到","verb",0,0,1],["吗","grammar",0],["？",null,0]]},
 "8/text-3-1":{"你吃午饭了吗？":[["你","people",1],["吃","verb",0,0,1],["午饭","noun",0,1,1],["了","grammar",0],["吗","grammar",0],["？",null,0]],"还没吃呢。":[["还","grammar",0,0,1,1],["没","grammar",0,0,1,2],["吃","verb",0,0,1],["呢","grammar",0],["。",null,0]]},
 "8/text-3-2":{"我妈妈也在医院工作。":[["我","people",1,0,0,0,1],["妈妈","people",1],["也","grammar",0,0,1,1],["在","grammar",0,0,1,2],["医院","noun",0,0,1,2],["工作","verb",0,0,1],["。",null,0]],"我哥哥也在学校工作。":[["我","people",1,0,0,0,1],["哥哥","people",1],["也","grammar",0,0,1,1],["在","grammar",0,0,1,2],["学校","noun",0,0,1,2],["工作","verb",0,0,1],["。",null,0]]},
 "8/grammar-1-1":{"房间外":[["房间","noun",0],["外","noun",0]],"桌子下的小猫":[["桌子","noun",0,0,0,0,1],["下","noun",0,0,0,0,1],["的","grammar",0,0,0,0,1],["小猫","noun",0]],"书店前":[["书店","noun",0],["前","noun",0]]},
 "8/grammar-2-1":{"我在学校吃午饭。":[["我","people",1],["在","grammar",0,0,1,1],["学校","noun",0,0,1,1],["吃","verb",0,0,1],["午饭","noun",0,1,1],["。",null,0]],"爸爸不在医院工作。":[["爸爸","people",1],["不","grammar",0,0,1,1],["在","grammar",0,0,1,2],["医院","noun",0,0,1,2],["工作","verb",0,0,1],["。",null,0]],"你在哪儿工作？":[["你","people",1],["在","grammar",0,0,1,1],["哪儿","people",0,0,1,1],["工作","verb",0,0,1],["？",null,0]]},
 "8/grammar-3-1":{"我今天能去学校。":[["我","people",1],["今天","time",0,0,1,1],["能","verb",0,0,1],["去","verb",0,0,1],["学校","noun",0,1,1],["。",null,0]],"我下午不能到。":[["我","people",1],["下午","time",0,0,1,1],["不","grammar",0,0,1,2],["能","verb",0,0,1],["到","verb",0,0,1],["。",null,0]],"你能去书店吗？":[["你","people",1],["能","verb",0,0,1],["去","verb",0,0,1],["书店","noun",0,1,1],["吗","grammar",0],["？",null,0]]},
 "9/text-1-1":{"学校前边有一家电影院。":[["学校","noun",1],["前边","noun",1],["有","verb",0,0,1],["一","number",0,1,1,0,1],["家","measure",0,1,1,0,1],["电影院","noun",0,1,1],["。",null,0]],"书店前边有一只小狗。":[["书店","noun",1],["前边","noun",1],["有","verb",0,0,1],["一","number",0,1,1,0,1],["只","measure",0,1,1,0,1],["小狗","noun",0,1,1],["。",null,0]]},
 "9/text-1-2":{"我们晚上在电影院外边见吧。":[["我们","people",1],["晚上","time",0,0,1,1],["在","grammar",0,0,1,2],["电影院","noun",0,0,1,2],["外边","noun",0,0,1,2],["见","verb",0,0,1],["吧","grammar",0],["。",null,0]],"我们下午在学校外边见吧。":[["我们","people",1],["下午","time",0,0,1,1],["在","grammar",0,0,1,2],["学校","noun",0,0,1,2],["外边","noun",0,0,1,2],["见","verb",0,0,1],["吧","grammar",0],["。",null,0]]},
 "9/text-2-1":{"这本书是谁的？":[["这","people",1,0,0,0,1],["本","measure",1,0,0,0,1],["书","noun",1],["是","verb",0,0,1],["谁","people",0,1,1],["的","grammar",0,1,1],["？",null,0]],"这个电脑是谁的？":[["这","people",1,0,0,0,1],["个","measure",1,0,0,0,1],["电脑","noun",1],["是","verb",0,0,1],["谁","people",0,1,1],["的","grammar",0,1,1],["？",null,0]]},
 "9/text-2-2":{"我的第三本书":[["我","people",0,0,0,0,1],["的","grammar",0,0,0,0,1],["第","grammar",0,0,0,0,2],["三","number",0,0,0,0,2],["本","measure",0,0,0,0,2],["书","noun",0]],"我的第二本书":[["我","people",0,0,0,0,1],["的","grammar",0,0,0,0,1],["第","grammar",0,0,0,0,2],["二","number",0,0,0,0,2],["本","measure",0,0,0,0,2],["书","noun",0]]},
 "9/text-2-3":{"明天上午你在哪儿学习？":[["明天","time",0,0,0,1],["上午","time",0,0,0,1],["你","people",1],["在","grammar",0,0,1,2],["哪儿","people",0,0,1,2],["学习","verb",0,0,1],["？",null,0]],"今天下午你在哪儿看书？":[["今天","time",0,0,0,1],["下午","time",0,0,0,1],["你","people",1],["在","grammar",0,0,1,2],["哪儿","people",0,0,1,2],["看书","verb",0,0,1],["？",null,0]]},
 "9/text-3-1":{"我白天在家读书。":[["我","people",1],["白天","time",0,0,1,1],["在","grammar",0,0,1,2],["家","noun",0,0,1,2],["读书","verb",0,0,1],["。",null,0]],"我晚上在家唱歌。":[["我","people",1],["晚上","time",0,0,1,1],["在","grammar",0,0,1,2],["家","noun",0,0,1,2],["唱歌","verb",0,0,1],["。",null,0]]},
 "9/text-3-2":{"晚上我和朋友唱歌。":[["晚上","time",0,0,0,1],["我","people",1],["和","grammar",0,0,1,2],["朋友","people",0,0,1,2],["唱歌","verb",0,0,1],["。",null,0]],"我和朋友读书。":[["我","people",1],["和","grammar",0,0,1,1],["朋友","people",0,0,1,1],["读书","verb",0,0,1],["。",null,0]]},
 "9/text-3-3":{"你唱的歌":[["你","people",1,0,0,0,1],["唱","verb",0,0,1,0,1],["的","grammar",0,0,0,0,1],["歌","noun",0]],"你买的书":[["你","people",1,0,0,0,1],["买","verb",0,0,1,0,1],["的","grammar",0,0,0,0,1],["书","noun",0]]},
 "9/grammar-1-1":{"椅子上有两本书。":[["椅子","noun",1],["上","noun",1],["有","verb",0,0,1],["两","number",0,1,1,0,1],["本","measure",0,1,1,0,1],["书","noun",0,1,1],["。",null,0]],"学校前边是一家书店。":[["学校","noun",1],["前边","noun",1],["是","verb",0,0,1],["一","number",0,1,1,0,1],["家","measure",0,1,1,0,1],["书店","noun",0,1,1],["。",null,0]],"桌子上没有书。":[["桌子","noun",1],["上","noun",1],["没有","verb",0,0,1],["书","noun",0,1,1],["。",null,0]]},
 "9/grammar-2-1":{"明天我和朋友在学校学习。":[["明天","time",0,0,0,1],["我","people",1],["和","grammar",0,0,1,2],["朋友","people",0,0,1,2],["在","grammar",0,0,1,3],["学校","noun",0,0,1,3],["学习","verb",0,0,1],["。",null,0]],"我下午在家看电视。":[["我","people",1],["下午","time",0,0,1,1],["在","grammar",0,0,1,2],["家","noun",0,0,1,2],["看","verb",0,0,1],["电视","noun",0,1,1],["。",null,0]],"你今天在哪儿读书？":[["你","people",1],["今天","time",0,0,1,1],["在","grammar",0,0,1,2],["哪儿","people",0,0,1,2],["读书","verb",0,0,1],["？",null,0]]},
 "9/grammar-3-1":{"第一本书":[["第","grammar",0,0,0,0,1],["一","number",0,0,0,0,1],["本","measure",0,0,0,0,1],["书","noun",0]],"第二个学生":[["第","grammar",0,0,0,0,1],["二","number",0,0,0,0,1],["个","measure",0,0,0,0,1],["学生","people",0]],"第几个":[["第","grammar",0],["几","people",0],["个","measure",0]],"第三":[["第","grammar",0],["三","number",0]],"第三本":[["第","grammar",0],["三","number",0],["本","measure",0]]},
 "10/text-1-1":{"这个杯子多少钱？":[["这","people",1,0,0,0,1],["个","measure",1,0,0,0,1],["杯子","noun",1],["多少","people",0,0,1],["钱","noun",0,0,1],["？",null,0]],"这些五块一个。":[["这些","people",1],["五","number",0,0,1],["块","measure",0,0,1],["一","number",0,0,1],["个","measure",0,0,1],["。",null,0]]},
 "10/text-1-2":{"我要这个。":[["我","people",1],["要","verb",0,0,1],["这个","people",0,1,1],["。",null,0]],"我要那个。":[["我","people",1],["要","verb",0,0,1],["那个","people",0,1,1],["。",null,0]]},
 "10/text-2-1":{"我要两斤苹果。":[["我","people",1],["要","verb",0,0,1],["两","number",0,1,1,0,1],["斤","measure",0,1,1,0,1],["苹果","noun",0,1,1],["。",null,0]],"苹果多少钱一斤？":[["苹果","noun",1],["多少","people",0,0,1],["钱","noun",0,0,1],["一","number",0,0,1],["斤","measure",0,0,1],["？",null,0]]},
 "10/text-2-2":{"水果很便宜。":[["水果","noun",1],["很","grammar",0,0,1,1],["便宜","adjective",0,0,1],["。",null,0]],"这个苹果很便宜。":[["这","people",1,0,0,0,1],["个","measure",1,0,0,0,1],["苹果","noun",1],["很","grammar",0,0,1,1],["便宜","adjective",0,0,1],["。",null,0]]},
 "10/text-3-1":{"这件衣服怎么样？":[["这","people",1,0,0,0,1],["件","measure",1,0,0,0,1],["衣服","noun",1],["怎么样","people",0,0,1],["？",null,0]],"那些衣服很贵。":[["那些","people",1,0,0,0,1],["衣服","noun",1],["很","grammar",0,0,1,1],["贵","adjective",0,0,1],["。",null,0]]},
 "10/text-3-2":{"你能穿这件吗？":[["你","people",1],["能","verb",0,0,1],["穿","verb",0,0,1],["这","people",0,1,1],["件","measure",0,1,1],["吗","grammar",0],["？",null,0]],"你能穿那件衣服吗？":[["你","people",1],["能","verb",0,0,1],["穿","verb",0,0,1],["那","people",0,1,1,0,1],["件","measure",0,1,1,0,1],["衣服","noun",0,1,1],["吗","grammar",0],["？",null,0]]},
 "10/grammar-1-1":{"三块五毛":[["三","number",0],["块","measure",0],["五","number",0],["毛","measure",0]],"六块零两分":[["六","number",0],["块","measure",0],["零两","number",0],["分","measure",0]],"一百二十元":[["一百二十","number",0],["元","measure",0]]},
 "10/grammar-2-1":{"这个苹果很大。":[["这","people",1,0,0,0,1],["个","measure",1,0,0,0,1],["苹果","noun",1],["很","grammar",0,0,1,1],["大","adjective",0,0,1],["。",null,0]],"这件衣服不贵。":[["这","people",1,0,0,0,1],["件","measure",1,0,0,0,1],["衣服","noun",1],["不","grammar",0,0,1,1],["贵","adjective",0,0,1],["。",null,0]],"这儿的水果真便宜！":[["这儿","people",1,0,0,0,1],["的","grammar",1,0,0,0,1],["水果","noun",1],["真","grammar",0,0,1,1],["便宜","adjective",0,0,1],["！",null,0]]},
 "10/grammar-3-1":{"这个杯子怎么样？":[["这","people",1,0,0,0,1],["个","measure",1,0,0,0,1],["杯子","noun",1],["怎么样","people",0,0,1],["？",null,0]],"很好看，也不贵。":[["很","grammar",0,0,1,1],["好看","adjective",0,0,1],["，",null,0],["也","grammar",0,0,2,2],["不","grammar",0,0,2,3],["贵","adjective",0,0,2],["。",null,0]]},
 "11/text-1-1":{"你什么时候能到饭店？":[["你","people",1],["什么","people",0,0,1,1],["时候","time",0,0,1,1],["能","verb",0,0,1],["到","verb",0,0,1],["饭店","noun",0,1,1],["？",null,0]],"你什么时候能到学校？":[["你","people",1],["什么","people",0,0,1,1],["时候","time",0,0,1,1],["能","verb",0,0,1],["到","verb",0,0,1],["学校","noun",0,1,1],["？",null,0]]},
 "11/text-1-2":{"我正在找饭店呢。":[["我","people",1],["正在","grammar",0,0,1,1],["找","verb",0,0,1],["饭店","noun",0,1,1],["呢","grammar",0],["。",null,0]],"我正在找手机呢。":[["我","people",1],["正在","grammar",0,0,1,1],["找","verb",0,0,1],["手机","noun",0,1,1],["呢","grammar",0],["。",null,0]]},
 "11/text-1-3":{"你知不知道那家饭店在哪里？":[["你","people",1],["知","verb",0,0,1],["不","grammar",0,0,1],["知道","verb",0,0,1],["那","people",2,1,1,0,1],["家","noun",2,1,1,0,1],["饭店","noun",2,1,1],["在","verb",0,1,1],["哪里","people",0,1,1],["？",null,0]],"你知不知道书店在哪里？":[["你","people",1],["知","verb",0,0,1],["不","grammar",0,0,1],["知道","verb",0,0,1],["书店","noun",2,1,1],["在","verb",0,1,1],["哪里","people",0,1,1],["？",null,0]]},
 "11/text-2-1":{"你还在读大学吗？":[["你","people",1],["还","grammar",0,0,1,1],["在","grammar",0,0,1,2],["读","verb",0,0,1],["大学","noun",0,1,1],["吗","grammar",0],["？",null,0]],"你还在上课吗？":[["你","people",1],["还","grammar",0,0,1,1],["在","grammar",0,0,1,2],["上课","verb",0,0,1],["吗","grammar",0],["？",null,0]]},
 "11/text-2-2":{"我学医，课很多。":[["我","people",1],["学","verb",0,0,1],["医","noun",0,1,1],["，",null,0],["课","noun",2],["很","grammar",0,0,2,1],["多","adjective",0,0,2],["。",null,0]],"我在大学学中文。":[["我","people",1],["在","grammar",0,0,1,1],["大学","noun",0,0,1,1],["学","verb",0,0,1],["中文","noun",0,1,1],["。",null,0]]},
 "11/text-3-1":{"弟弟还在睡觉呢。":[["弟弟","people",1],["还","grammar",0,0,1,1],["在","grammar",0,0,1,2],["睡觉","verb",0,0,1],["呢","grammar",0],["。",null,0]],"姐姐还在看电视呢。":[["姐姐","people",1],["还","grammar",0,0,1,1],["在","grammar",0,0,1,2],["看","verb",0,0,1],["电视","noun",0,1,1],["呢","grammar",0],["。",null,0]]},
 "11/text-3-2":{"他今天要去哪儿？":[["他","people",1],["今天","time",0,0,1,1],["要","verb",0,0,1],["去","verb",0,0,1],["哪儿","people",0,1,1],["？",null,0]],"他要和小朋友玩。":[["他","people",1],["要","verb",0,0,1],["和","grammar",0,0,1,1],["小朋友","people",0,0,1,1],["玩","verb",0,0,1],["。",null,0]]},
 "11/grammar-1-1":{"你是不是学生？":[["你","people",1],["是","verb",0,0,1],["不","grammar",0,0,1],["是","verb",0,0,1],["学生","people",0,1,1],["？",null,0]],"你忙不忙？":[["你","people",1],["忙","adjective",0,0,1],["不","grammar",0,0,1],["忙","adjective",0,0,1],["？",null,0]],"你昨天去没去学校？":[["你","people",1],["昨天","time",0,0,1,1],["去","verb",0,0,1],["没","grammar",0,0,1],["去","verb",0,0,1],["学校","noun",0,1,1],["？",null,0]],"他知道不知道？":[["他","people",1],["知道","verb",0,0,1],["不","grammar",0,0,1],["知道","verb",0,0,1],["？",null,0]]},
 "11/grammar-2-1":{"我在开车呢。":[["我","people",1],["在","grammar",0,0,1,1],["开车","verb",0,0,1],["呢","grammar",0],["。",null,0]],"她正在读书。":[["她","people",1],["正在","grammar",0,0,1,1],["读书","verb",0,0,1],["。",null,0]],"我读大学呢。":[["我","people",1],["读","verb",0,0,1],["大学","noun",0,1,1],["呢","grammar",0],["。",null,0]],"他没在睡觉。":[["他","people",1],["没","grammar",0,0,1,1],["在","grammar",0,0,1,2],["睡觉","verb",0,0,1],["。",null,0]]},
 "11/grammar-3-1":{"我今天要去饭店。":[["我","people",1],["今天","time",0,0,1,1],["要","verb",0,0,1],["去","verb",0,0,1],["饭店","noun",0,1,1],["。",null,0]],"你明天要做什么？":[["你","people",1],["明天","time",0,0,1,1],["要","verb",0,0,1],["做","verb",0,0,1],["什么","people",0,1,1],["？",null,0]],"我今天不想开车。":[["我","people",1],["今天","time",0,0,1,1],["不","grammar",0,0,1,2],["想","verb",0,0,1],["开车","verb",0,0,1],["。",null,0]]},
 "12/text-1-1":{"今天天气怎么样？":[["今天","time",0,0,0,1],["天气","noun",1],["怎么样","people",0,0,1],["？",null,0]],"今天雨大吗？":[["今天","time",0,0,0,1],["雨","noun",1],["大","adjective",0,0,1],["吗","grammar",0],["？",null,0]]},
 "12/text-1-2":{"我觉得有点儿冷。":[["我","people",1],["觉得","verb",0,0,1],["有点儿","grammar",0,1,1,1],["冷","adjective",0,1,1],["。",null,0]],"我觉得有点儿热。":[["我","people",1],["觉得","verb",0,0,1],["有点儿","grammar",0,1,1,1],["热","adjective",0,1,1],["。",null,0]]},
 "12/text-2-1":{"你昨天怎么没来公司？":[["你","people",1],["昨天","time",0,0,1,1],["怎么","people",0,0,1,2],["没","grammar",0,0,1,3],["来","verb",0,0,1],["公司","noun",0,1,1],["？",null,0]],"你昨天怎么没去学校？":[["你","people",1],["昨天","time",0,0,1,1],["怎么","people",0,0,1,2],["没","grammar",0,0,1,3],["去","verb",0,0,1],["学校","noun",0,1,1],["？",null,0]]},
 "12/text-2-2":{"我生病了。":[["我","people",1],["生病","verb",0,0,1],["了","grammar",0],["。",null,0]],"妈妈生病了。":[["妈妈","people",1],["生病","verb",0,0,1],["了","grammar",0],["。",null,0]]},
 "12/text-2-3":{"我去医院看病。":[["我","people",1],["去","verb",0,0,1],["医院","noun",0,1,1],["看病","verb",0,0,1],["。",null,0]],"我去超市买苹果。":[["我","people",1],["去","verb",0,0,1],["超市","noun",0,1,1],["买","verb",0,0,1],["苹果","noun",0,2,1],["。",null,0]]},
 "12/text-3-1":{"医生，我觉得很冷。":[["医生","people",0],["，",null,0],["我","people",1],["觉得","verb",0,0,1],["很","grammar",0,1,1,1],["冷","adjective",0,1,1],["。",null,0]],"我觉得很热。":[["我","people",1],["觉得","verb",0,0,1],["很","grammar",0,1,1,1],["热","adjective",0,1,1],["。",null,0]]},
 "12/text-3-2":{"你先休息，再喝一点儿热水。":[["你","people",1],["先","grammar",0,0,1,1],["休息","verb",0,0,1],["，",null,0],["再","grammar",0,0,2,2],["喝","verb",0,0,2],["一点儿","number",0,1,2,0,1],["热水","noun",0,1,2],["。",null,0]],"我先回家，再吃饭。":[["我","people",1],["先","grammar",0,0,1,1],["回","verb",0,0,1],["家","noun",0,1,1],["，",null,0],["再","grammar",0,0,2,2],["吃","verb",0,0,2],["饭","noun",0,2,2],["。",null,0]]},
 "12/grammar-1-1":{"下雨了！":[["下雨","verb",0],["了","grammar",0],["！",null,0]],"下雪了！":[["下雪","verb",0],["了","grammar",0],["！",null,0]]},
 "12/grammar-1-2":{"谢谢！":[["谢谢","verb",0],["！",null,0]],"不客气！":[["不客气","grammar",0],["！",null,0]]},
 "12/grammar-1-3":{"请坐！":[["请","grammar",0,0,1],["坐","verb",0,0,1],["！",null,0]],"请休息！":[["请","grammar",0,0,1],["休息","verb",0,0,1],["！",null,0]]},
 "12/grammar-2-1":{"天冷了。":[["天","noun",1],["冷","adjective",0,0,1],["了","grammar",0],["。",null,0]],"他起床了。":[["他","people",1],["起床","verb",0,0,1],["了","grammar",0],["。",null,0]],"他还没起床。":[["他","people",1],["还","grammar",0,0,1,1],["没","grammar",0,0,1,2],["起床","verb",0,0,1],["。",null,0]]},
 "12/grammar-3-1":{"这杯水太热了！":[["这","people",1,0,0,0,1],["杯","measure",1,0,0,0,1],["水","noun",1],["太","grammar",0,0,1,1],["热","adjective",0,0,1],["了","grammar",0],["！",null,0]],"太好了！":[["太","grammar",0,0,1,1],["好","adjective",0,0,1],["了","grammar",0],["！",null,0]],"今天太冷了。":[["今天","time",0,0,1,1],["太","grammar",0,0,1,2],["冷","adjective",0,0,1],["了","grammar",0],["。",null,0]]},
 "13/text-1-1":{"老师，我可以问您一个问题吗？":[["老师","people",0],["，",null,0],["我","people",1],["可以","verb",0,0,1],["问","verb",0,0,1],["您","people",0,1,1],["一","number",0,2,1,0,1],["个","measure",0,2,1,0,1],["问题","noun",0,2,1],["吗","grammar",0],["？",null,0]],"我可以问你两个问题吗？":[["我","people",1],["可以","verb",0,0,1],["问","verb",0,0,1],["你","people",0,1,1],["两","number",0,2,1,0,1],["个","measure",0,2,1,0,1],["问题","noun",0,2,1],["吗","grammar",0],["？",null,0]]},
 "13/text-1-2":{"你可以打电话问一下。":[["你","people",1],["可以","verb",0,0,1],["打电话","verb",0,0,1],["问","verb",0,0,1],["一下","grammar",0,0,1,0,0,1],["。",null,0]],"你可以看一下。":[["你","people",1],["可以","verb",0,0,1],["看","verb",0,0,1],["一下","grammar",0,0,1,0,0,1],["。",null,0]]},
 "13/text-2-1":{"您好，您喝什么？":[["您好","grammar",0],["，",null,0],["您","people",1],["喝","verb",0,0,1],["什么","people",0,1,1],["？",null,0]],"先生，您喝什么？":[["先生","people",0],["，",null,0],["您","people",1],["喝","verb",0,0,1],["什么","people",0,1,1],["？",null,0]]},
 "13/text-2-2":{"我想喝牛奶，还要一个鸡蛋。":[["我","people",1],["想","verb",0,0,1],["喝","verb",0,0,1],["牛奶","noun",0,1,1],["，",null,0],["还","grammar",0,0,2,1],["要","verb",0,0,2],["一","number",0,2,2,0,1],["个","measure",0,2,2,0,1],["鸡蛋","noun",0,2,2],["。",null,0]],"我想喝茶，还要一个包子。":[["我","people",1],["想","verb",0,0,1],["喝","verb",0,0,1],["茶","noun",0,1,1],["，",null,0],["还","grammar",0,0,2,1],["要","verb",0,0,2],["一","number",0,2,2,0,1],["个","measure",0,2,2,0,1],["包子","noun",0,2,2],["。",null,0]]},
 "13/text-2-3":{"请给我一个面包。":[["请","grammar",0,0,1],["给","verb",0,0,1],["我","people",0,1,1],["一","number",0,2,1,0,1],["个","measure",0,2,1,0,1],["面包","noun",0,2,1],["。",null,0]],"请给我两个鸡蛋。":[["请","grammar",0,0,1],["给","verb",0,0,1],["我","people",0,1,1],["两","number",0,2,1,0,1],["个","measure",0,2,1,0,1],["鸡蛋","noun",0,2,1],["。",null,0]]},
 "13/text-3-1":{"我想要一斤饺子。":[["我","people",1],["想要","verb",0,0,1],["一","number",0,1,1,0,1],["斤","measure",0,1,1,0,1],["饺子","noun",0,1,1],["。",null,0]],"我想要两斤苹果。":[["我","people",1],["想要","verb",0,0,1],["两","number",0,1,1,0,1],["斤","measure",0,1,1,0,1],["苹果","noun",0,1,1],["。",null,0]]},
 "13/text-3-2":{"太多了，我要一半吧。":[["太","grammar",0,0,1,1],["多","adjective",0,0,1],["了","grammar",0],["，",null,0],["我","people",1],["要","verb",0,0,2],["一半","number",0,1,2],["吧","grammar",0],["。",null,0]],"太多了，我要一斤吧。":[["太","grammar",0,0,1,1],["多","adjective",0,0,1],["了","grammar",0],["，",null,0],["我","people",1],["要","verb",0,0,2],["一","number",0,1,2],["斤","measure",0,1,2],["吧","grammar",0],["。",null,0]]},
 "13/text-3-3":{"请给我一杯茶。":[["请","grammar",0,0,1],["给","verb",0,0,1],["我","people",0,1,1],["一","number",0,2,1,0,1],["杯","measure",0,2,1,0,1],["茶","noun",0,2,1],["。",null,0]],"请给我两杯牛奶。":[["请","grammar",0,0,1],["给","verb",0,0,1],["我","people",0,1,1],["两","number",0,2,1,0,1],["杯","measure",0,2,1,0,1],["牛奶","noun",0,2,1],["。",null,0]]},
 "13/grammar-1-1":{"我可以坐这儿吗？":[["我","people",1],["可以","verb",0,0,1],["坐","verb",0,0,1],["这儿","people",0,1,1],["吗","grammar",0],["？",null,0]],"你可以坐那儿。":[["你","people",1],["可以","verb",0,0,1],["坐","verb",0,0,1],["那儿","people",0,1,1],["。",null,0]],"这里不可以吃饭。":[["这里","people",0,0,1,1],["不","grammar",0,0,1,2],["可以","verb",0,0,1],["吃","verb",0,0,1],["饭","noun",0,1,1],["。",null,0]]},
 "13/grammar-2-1":{"看一下":[["看","verb",0],["一下","grammar",0,0,0,0,0,1]],"休息一下":[["休息","verb",0],["一下","grammar",0,0,0,0,0,1]],"问一下":[["问","verb",0],["一下","grammar",0,0,0,0,0,1]]},
 "13/grammar-3-1":{"我想问你一个问题。":[["我","people",1],["想","verb",0,0,1],["问","verb",0,0,1],["你","people",0,1,1],["一","number",0,2,1,0,1],["个","measure",0,2,1,0,1],["问题","noun",0,2,1],["。",null,0]],"请给他一杯水。":[["请","grammar",0,0,1],["给","verb",0,0,1],["他","people",0,1,1],["一","number",0,2,1,0,1],["杯","measure",0,2,1,0,1],["水","noun",0,2,1],["。",null,0]],"我给妈妈一个苹果。":[["我","people",1],["给","verb",0,0,1],["妈妈","people",0,1,1],["一","number",0,2,1,0,1],["个","measure",0,2,1,0,1],["苹果","noun",0,2,1],["。",null,0]]},
 "14/text-1-1":{"有的在看书，有的在听歌。":[["有的","people",1],["在","grammar",0,0,1,1],["看书","verb",0,0,1],["，",null,0],["有的","people",2],["在","grammar",0,0,2,2],["听","verb",0,0,2],["歌","noun",0,1,2],["。",null,0]],"有的在写字，有的在读书。":[["有的","people",1],["在","grammar",0,0,1,1],["写","verb",0,0,1],["字","noun",0,1,1],["，",null,0],["有的","people",2],["在","grammar",0,0,2,2],["读书","verb",0,0,2],["。",null,0]]},
 "14/text-1-2":{"我没看见王老师。":[["我","people",1],["没","grammar",0,0,1,1],["看见","verb",0,0,1],["王老师","people",0,1,1],["。",null,0]],"我没看见李文。":[["我","people",1],["没","grammar",0,0,1,1],["看见","verb",0,0,1],["李文","people",0,1,1],["。",null,0]]},
 "14/text-1-3":{"我看了一个电影。":[["我","people",1],["看","verb",0,0,1],["了","grammar",0,0,1],["一","number",0,1,1,0,1],["个","measure",0,1,1,0,1],["电影","noun",0,1,1],["。",null,0]],"我买了一个杯子。":[["我","people",1],["买","verb",0,0,1],["了","grammar",0,0,1],["一","number",0,1,1,0,1],["个","measure",0,1,1,0,1],["杯子","noun",0,1,1],["。",null,0]]},
 "14/text-2-1":{"你们会写哪些汉字？":[["你们","people",1],["会","verb",0,0,1],["写","verb",0,0,1],["哪些","people",0,1,1,0,1],["汉字","noun",0,1,1],["？",null,0]],"你会读哪些汉字？":[["你","people",1],["会","verb",0,0,1],["读","verb",0,0,1],["哪些","people",0,1,1,0,1],["汉字","noun",0,1,1],["？",null,0]]},
 "14/text-2-2":{"我们都会说汉语。":[["我们","people",1],["都","grammar",0,0,1,1],["会","verb",0,0,1],["说","verb",0,0,1],["汉语","noun",0,1,1],["。",null,0]],"他们都会写汉字。":[["他们","people",1],["都","grammar",0,0,1,1],["会","verb",0,0,1],["写","verb",0,0,1],["汉字","noun",0,1,1],["。",null,0]]},
 "14/text-2-3":{"请不要说话。":[["请","grammar",0,0,1],["不要","grammar",0,0,1,1],["说话","verb",0,0,1],["。",null,0]],"请不要看手机。":[["请","grammar",0,0,1],["不要","grammar",0,0,1,1],["看","verb",0,0,1],["手机","noun",0,1,1],["。",null,0]]},
 "14/text-3-1":{"我女儿明年上中学。":[["我","people",1,0,0,0,1],["女儿","people",1],["明年","time",0,0,1,1],["上","verb",0,0,1],["中学","noun",0,1,1],["。",null,0]],"我弟弟明年上小学。":[["我","people",1,0,0,0,1],["弟弟","people",1],["明年","time",0,0,1,1],["上","verb",0,0,1],["小学","noun",0,1,1],["。",null,0]]},
 "14/text-3-2":{"我儿子也要上小学。":[["我","people",1,0,0,0,1],["儿子","people",1],["也","grammar",0,0,1,1],["要","verb",0,0,1],["上","verb",0,0,1],["小学","noun",0,1,1],["。",null,0]],"我妹妹也要上中学。":[["我","people",1,0,0,0,1],["妹妹","people",1],["也","grammar",0,0,1,1],["要","verb",0,0,1],["上","verb",0,0,1],["中学","noun",0,1,1],["。",null,0]]},
 "14/grammar-1-1":{"我昨天买了两本书。":[["我","people",1],["昨天","time",0,0,1,1],["买","verb",0,0,1],["了","grammar",0,0,1],["两","number",0,1,1,0,1],["本","measure",0,1,1,0,1],["书","noun",0,1,1],["。",null,0]],"我昨天没看电影。":[["我","people",1],["昨天","time",0,0,1,1],["没","grammar",0,0,1,2],["看","verb",0,0,1],["电影","noun",0,1,1],["。",null,0]],"你买了什么？":[["你","people",1],["买","verb",0,0,1],["了","grammar",0,0,1],["什么","people",0,1,1],["？",null,0]]},
 "14/grammar-2-1":{"上了两节课":[["上","verb",0],["了","grammar",0],["两","number",0,1,0,0,1],["节","measure",0,1,0,0,1],["课","noun",0,1]],"吃了饭":[["吃","verb",0],["了","grammar",0],["饭","noun",0,1]],"睡了一觉":[["睡","verb",0],["了","grammar",0],["一","number",0,1,0,0,1],["觉","noun",0,1]]},
 "14/grammar-3-1":{"我和姐姐都会写汉字。":[["我","people",1],["和","grammar",1],["姐姐","people",1],["都","grammar",0,0,1,1],["会","verb",0,0,1],["写","verb",0,0,1],["汉字","noun",0,1,1],["。",null,0]],"他们都不是老师。":[["他们","people",1],["都","grammar",0,0,1,1],["不","grammar",0,0,1,2],["是","verb",0,0,1],["老师","people",0,1,1],["。",null,0]],"他们不都是学生。":[["他们","people",1],["不","grammar",0,0,1,1],["都","grammar",0,0,1,2],["是","verb",0,0,1],["学生","people",0,1,1],["。",null,0]]},
 "15/text-1-1":{"你最喜欢哪个菜？":[["你","people",1],["最","grammar",0,0,1,1],["喜欢","verb",0,0,1],["哪个","people",0,1,1,0,1],["菜","noun",0,1,1],["？",null,0]],"你最喜欢哪个电影？":[["你","people",1],["最","grammar",0,0,1,1],["喜欢","verb",0,0,1],["哪个","people",0,1,1,0,1],["电影","noun",0,1,1],["？",null,0]]},
 "15/text-1-2":{"我爱吃包子，也爱吃饺子。":[["我","people",1],["爱","verb",0,0,1],["吃","verb",0,0,1],["包子","noun",0,1,1],["，",null,0],["也","grammar",0,0,2,1],["爱","verb",0,0,2],["吃","verb",0,0,2],["饺子","noun",0,2,2],["。",null,0]],"我爱读书，也爱看电影。":[["我","people",1],["爱","verb",0,0,1],["读书","verb",0,0,1],["，",null,0],["也","grammar",0,0,2,1],["爱","verb",0,0,2],["看","verb",0,0,2],["电影","noun",0,1,2],["。",null,0]]},
 "15/text-1-3":{"大家多吃一点儿。":[["大家","people",1],["多","grammar",0,0,1,1],["吃","verb",0,0,1],["一点儿","number",0,1,1],["。",null,0]],"您多喝一点儿水。":[["您","people",0],["多","grammar",0,0,1,1],["喝","verb",0,0,1],["一点儿","number",0,1,1,0,1],["水","noun",0,1,1],["。",null,0]]},
 "15/text-2-1":{"去年我和男朋友去了西安。":[["去年","time",0,0,0,1],["我","people",1],["和","grammar",1],["男朋友","people",1],["去","verb",0,0,1],["了","grammar",0,0,1],["西安","noun",0,1,1],["。",null,0]],"去年我和朋友去了北京。":[["去年","time",0,0,0,1],["我","people",1],["和","grammar",1],["朋友","people",1],["去","verb",0,0,1],["了","grammar",0,0,1],["北京","noun",0,1,1],["。",null,0]]},
 "15/text-2-2":{"我今年想去北京。":[["我","people",1],["今年","time",0,0,1,1],["想","verb",0,0,1],["去","verb",0,0,1],["北京","noun",0,1,1],["。",null,0]],"我明年想去西安。":[["我","people",1],["明年","time",0,0,1,1],["想","verb",0,0,1],["去","verb",0,0,1],["西安","noun",0,1,1],["。",null,0]]},
 "15/text-2-3":{"北京很好玩儿。":[["北京","noun",1],["很","grammar",0,0,1,1],["好玩儿","adjective",0,0,1],["。",null,0]],"西安很好玩儿。":[["西安","noun",1],["很","grammar",0,0,1,1],["好玩儿","adjective",0,0,1],["。",null,0]]},
 "15/text-3-1":{"坐飞机要几个小时？":[["坐","verb",1],["飞机","noun",1,1],["要","verb",0,0,1],["几","people",0,2,1,0,1],["个","measure",0,2,1,0,1],["小时","time",0,2,1],["？",null,0]],"坐火车要几个小时？":[["坐","verb",1],["火车","noun",1,1],["要","verb",0,0,1],["几","people",0,2,1,0,1],["个","measure",0,2,1,0,1],["小时","time",0,2,1],["？",null,0]]},
 "15/text-3-2":{"我要去机场接家人。":[["我","people",1],["要","verb",0,0,1],["去","verb",0,0,1],["机场","noun",0,1,1],["接","verb",0,0,1],["家人","people",0,2,1],["。",null,0]],"我要去机场接妈妈。":[["我","people",1],["要","verb",0,0,1],["去","verb",0,0,1],["机场","noun",0,1,1],["接","verb",0,0,1],["妈妈","people",0,2,1],["。",null,0]]},
 "15/text-3-3":{"我们在大兴机场见吧！":[["我们","people",1],["在","grammar",0,0,1,1],["大兴机场","noun",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["！",null,0]],"我们在机场外边见吧！":[["我们","people",1],["在","grammar",0,0,1,1],["机场","noun",0,0,1,1],["外边","noun",0,0,1,1],["见","verb",0,0,1],["吧","grammar",0],["！",null,0]]},
 "15/grammar-1-1":{"我姐姐会说中文，还会写汉字。":[["我","people",1,0,0,0,1],["姐姐","people",1],["会","verb",0,0,1],["说","verb",0,0,1],["中文","noun",0,1,1],["，",null,0],["还","grammar",0,0,2,1],["会","verb",0,0,2],["写","verb",0,0,2],["汉字","noun",0,2,2],["。",null,0]],"这家饭店的菜很好吃，也不贵。":[["这","people",1,0,0,0,1],["家","noun",1,0,0,0,1],["饭店","noun",1,0,0,0,1],["的","grammar",1,0,0,0,1],["菜","noun",1],["很","grammar",0,0,1,1],["好吃","adjective",0,0,1],["，",null,0],["也","grammar",0,0,2,2],["不","grammar",0,0,2,3],["贵","adjective",0,0,2],["。",null,0]],"我想去北京，还想去西安。":[["我","people",1],["想","verb",0,0,1],["去","verb",0,0,1],["北京","noun",0,1,1],["，",null,0],["还","grammar",0,0,2,1],["想","verb",0,0,2],["去","verb",0,0,2],["西安","noun",0,2,2],["。",null,0]]}
};
const lessonPatternLexicalByText = Object.create(null);
const ambiguousPatternLexical = new Set();
for(const examples of Object.values(lessonPatternLexical))for(const [h,tokens] of Object.entries(examples)){
 if(lessonPatternLexicalByText[h]&&JSON.stringify(lessonPatternLexicalByText[h])!==JSON.stringify(tokens))ambiguousPatternLexical.add(h);
 else lessonPatternLexicalByText[h]=tokens;
}
for(const h of ambiguousPatternLexical)delete lessonPatternLexicalByText[h];

for (const lesson of hskLessons) {
 lesson.patternGroups = lessonPatternGroups[lesson.id-1];
 for(const group of lesson.patternGroups)for(const pattern of group.structures){pattern.exampleHighlights=lessonPatternHighlights[lesson.id+'/'+pattern.id]||{};pattern.exampleLexical=lessonPatternLexical[lesson.id+'/'+pattern.id]||{};}
 lesson.patterns = lesson.patternGroups.flatMap(group => group.examples.map(([h,p,m]) => [group.title,h,p,m]));
}

// Explicit editorial lexical/sense targets, shared by lesson and card examples.
const cardSentenceTargets = {
 "1|王老师，您好！": [
  "王老师",
  "老师",
  "您",
  "好"
 ],
 "1|你好！": [
  "你好"
 ],
 "1|大家好！": [
  "大家",
  "好"
 ],
 "1|老师，您好！": [
  "老师",
  "您",
  "好"
 ],
 "1|你们好！": [
  "你们",
  "们",
  "好"
 ],
 "1|谢谢！": [
  "谢谢"
 ],
 "1|不客气。": [
  "不客气"
 ],
 "1|同学们，再见！": [
  "同学",
  "们",
  "再见"
 ],
 "1|学生们好！": [
  "学生",
  "们",
  "好"
 ],
 "1|小语，你好！": [
  "你好"
 ],
 "1|同学们，你们好！": [
  "同学",
  "们",
  "你们",
  "好"
 ],
 "1|谢谢老师！": [
  "谢谢",
  "老师"
 ],
 "1|不客气！": [
  "不客气"
 ],
 "1|老师，再见！": [
  "老师",
  "再见"
 ],
 "2|很高兴认识你。": [
  "很",
  "高兴",
  "认识",
  "你"
 ],
 "2|我很好。": [
  "我",
  "很",
  "好"
 ],
 "2|我也很高兴。": [
  "我",
  "也",
  "很",
  "高兴"
 ],
 "2|认识你，我很高兴。": [
  "认识",
  "你",
  "我",
  "很",
  "高兴"
 ],
 "2|请问，你叫什么名字？": [
  "请问",
  "你",
  "叫",
  "什么",
  "名字"
 ],
 "2|我叫李文。": [
  "我",
  "叫"
 ],
 "2|我不是安妮。": [
  "我",
  "不",
  "是"
 ],
 "2|对不起！": [
  "对不起"
 ],
 "2|没关系！": [
  "没关系"
 ],
 "2|没事。": [
  "没事"
 ],
 "2|我叫王明。": [
  "我",
  "叫"
 ],
 "2|我不是李文。": [
  "我",
  "不",
  "是"
 ],
 "2|没关系。": [
  "没关系"
 ],
 "2|很高兴认识你！": [
  "很",
  "高兴",
  "认识",
  "你"
 ],
 "2|我叫小林。": [
  "我",
  "叫"
 ],
 "2|我认识王老师。": [
  "我",
  "认识",
  "王老师",
  "老师"
 ],
 "2|你叫什么？": [
  "你",
  "叫",
  "什么"
 ],
 "2|我不认识你。": [
  "我",
  "不",
  "认识",
  "你"
 ],
 "3|我是中国人。": [
  "我",
  "是",
  "中国",
  "人"
 ],
 "3|我的中文老师也是中国人。": [
  "我",
  "的",
  "中文",
  "老师",
  "也",
  "是",
  "中国",
  "人"
 ],
 "3|这是谁？": [
  "这",
  "是",
  "谁"
 ],
 "3|这是我女朋友。": [
  "这",
  "是",
  "我",
  "女朋友"
 ],
 "3|你女朋友是哪国人？": [
  "你",
  "女朋友",
  "是",
  "哪",
  "国",
  "人"
 ],
 "3|她也是泰国人。": [
  "她",
  "也",
  "是",
  "泰国",
  "人"
 ],
 "3|我是法国人。": [
  "我",
  "是",
  "法国",
  "人"
 ],
 "3|喂，姐姐！": [
  "喂",
  "姐姐"
 ],
 "3|你工作还忙吗？": [
  "你",
  "工作",
  "还",
  "忙",
  "吗"
 ],
 "3|对，我还很忙。": [
  "对",
  "我",
  "还",
  "很",
  "忙"
 ],
 "3|我不太忙。": [
  "我",
  "不",
  "太",
  "忙"
 ],
 "3|我们都很想你。": [
  "我们",
  "们",
  "都-14",
  "很",
  "想",
  "你"
 ],
 "3|他是我的男朋友。": [
  "他",
  "是",
  "我",
  "的",
  "男朋友",
  "男朋友-15"
 ],
 "3|她的中文老师是中国人。": [
  "她",
  "的",
  "中文",
  "老师",
  "是",
  "中国",
  "人"
 ],
 "3|喂，姐姐，你还忙吗？": [
  "喂",
  "姐姐",
  "你",
  "还",
  "忙",
  "吗"
 ],
 "3|我也想你。": [
  "我",
  "也",
  "想",
  "你"
 ],
 "3|他是学生。": [
  "他",
  "是",
  "学生"
 ],
 "3|我不是老师。": [
  "我",
  "不",
  "是",
  "老师"
 ],
 "3|这是谁的老师？": [
  "这",
  "是",
  "谁",
  "的",
  "老师"
 ],
 "3|这是我的同学。": [
  "这",
  "是",
  "我",
  "的",
  "同学"
 ],
 "3|她是我姐姐。": [
  "她",
  "是",
  "我",
  "姐姐"
 ],
 "3|那是谁的名字？": [
  "那-9",
  "是",
  "谁",
  "的",
  "名字"
 ],
 "3|你是中国人吗？": [
  "你",
  "是",
  "中国",
  "人",
  "吗"
 ],
 "3|你忙吗？": [
  "你",
  "忙",
  "吗"
 ],
 "3|我不忙。": [
  "我",
  "不",
  "忙"
 ],
 "4|一百零一": [
  "一",
  "百",
  "零"
 ],
 "4|二月": [
  "二",
  "月"
 ],
 "4|一百元": [
  "一",
  "百",
  "元-10"
 ],
 "4|一千元": [
  "一",
  "千",
  "元-10"
 ],
 "4|一个人": [
  "一",
  "个",
  "人"
 ],
 "4|三个人": [
  "三",
  "个",
  "人"
 ],
 "4|四个人": [
  "四",
  "个",
  "人"
 ],
 "4|五个人": [
  "五",
  "个",
  "人"
 ],
 "4|六个人": [
  "六",
  "个",
  "人"
 ],
 "4|七个人": [
  "七",
  "个",
  "人"
 ],
 "4|八个人": [
  "八",
  "个",
  "人"
 ],
 "4|九个人": [
  "九",
  "个",
  "人"
 ],
 "4|十个人": [
  "十",
  "个",
  "人"
 ],
 "4|两个人": [
  "两",
  "个",
  "人"
 ],
 "4|你家有多少个孩子？": [
  "你",
  "家-4",
  "有",
  "多少",
  "个",
  "孩子"
 ],
 "4|我有哥哥，你呢？": [
  "我",
  "有",
  "哥哥",
  "你",
  "呢"
 ],
 "4|我没有妹妹。": [
  "我",
  "没有",
  "妹妹"
 ],
 "4|你家有几口人？": [
  "你",
  "家-4",
  "有",
  "几",
  "口-4",
  "人"
 ],
 "4|这是我爸爸和妈妈。": [
  "这",
  "是",
  "我",
  "爸爸",
  "和",
  "妈妈"
 ],
 "4|他是我的儿子。": [
  "他",
  "是",
  "我",
  "的",
  "儿子"
 ],
 "4|你女儿今年多大？": [
  "你",
  "女儿",
  "今年",
  "多",
  "大"
 ],
 "4|她今年五岁。": [
  "她",
  "今年",
  "五",
  "岁"
 ],
 "4|你有多少个学生？": [
  "你",
  "有",
  "多少",
  "个",
  "学生"
 ],
 "4|我有三十个学生。": [
  "我",
  "有",
  "三",
  "十",
  "个",
  "学生"
 ],
 "4|我家有三口人：爸爸、妈妈和我。": [
  "我",
  "家-4",
  "有",
  "三",
  "口-4",
  "人",
  "爸爸",
  "妈妈",
  "和"
 ],
 "4|你女儿多大？": [
  "你",
  "女儿",
  "多",
  "大"
 ],
 "4|我儿子今年六岁。": [
  "我",
  "儿子",
  "今年",
  "六",
  "岁"
 ],
 "4|你有几个孩子？": [
  "你",
  "有",
  "几",
  "个",
  "孩子"
 ],
 "4|我有两个孩子。": [
  "我",
  "有",
  "两",
  "个",
  "孩子"
 ],
 "4|她没有妹妹。": [
  "她",
  "没有",
  "妹妹"
 ],
 "4|你有哥哥吗？": [
  "你",
  "有",
  "哥哥",
  "吗"
 ],
 "4|我有二十个学生。": [
  "我",
  "有",
  "二",
  "十",
  "个",
  "学生"
 ],
 "4|他有两个哥哥。": [
  "他",
  "有",
  "两",
  "个",
  "哥哥"
 ],
 "4|一百零五。": [
  "一",
  "百",
  "零",
  "五"
 ],
 "4|两千三百。": [
  "两",
  "千",
  "三",
  "百"
 ],
 "4|我有一个妹妹，你呢？": [
  "我",
  "有",
  "一",
  "个",
  "妹妹",
  "你",
  "呢"
 ],
 "4|我是学生，她呢？": [
  "我",
  "是",
  "学生",
  "她",
  "呢"
 ],
 "4|我有三个哥哥。": [
  "我",
  "有",
  "三",
  "个",
  "哥哥"
 ],
 "4|她家有五口人。": [
  "她",
  "家-4",
  "有",
  "五",
  "口-4",
  "人"
 ],
 "4|你有几个学生？我有十个。": [
  "你",
  "有",
  "几",
  "个",
  "学生",
  "我",
  "十"
 ],
 "5|今天是五月三号。": [
  "今天",
  "是",
  "五",
  "月",
  "三",
  "号"
 ],
 "5|五月三日是星期几？": [
  "五",
  "月",
  "三",
  "日-5",
  "是",
  "星期",
  "几"
 ],
 "5|我星期日休息。": [
  "我",
  "星期日",
  "休息"
 ],
 "5|星期天我在家做饭。": [
  "星期天",
  "我",
  "在-8",
  "家-7",
  "做饭",
  "做"
 ],
 "5|我会做面条儿。": [
  "我",
  "会",
  "做",
  "面条儿"
 ],
 "5|妈妈做了一些饺子。": [
  "妈妈",
  "做",
  "了-14",
  "一些",
  "饺子"
 ],
 "5|你喜欢什么菜？": [
  "你",
  "喜欢",
  "什么",
  "菜"
 ],
 "5|爸爸下班了。": [
  "爸爸",
  "下班",
  "了-12"
 ],
 "5|这是我的新电脑。": [
  "这",
  "是",
  "我",
  "的",
  "新",
  "电脑"
 ],
 "5|它真好看！": [
  "它",
  "真",
  "好看"
 ],
 "5|今天几号？": [
  "今天",
  "几",
  "号"
 ],
 "5|今天五月三号。": [
  "今天",
  "五",
  "月",
  "三",
  "号"
 ],
 "5|今天星期几？": [
  "今天",
  "星期",
  "几"
 ],
 "5|你会做什么菜？": [
  "你",
  "会",
  "做",
  "什么",
  "菜"
 ],
 "5|你的新电脑真好看！": [
  "你",
  "的",
  "新",
  "电脑",
  "真",
  "好看"
 ],
 "5|我也喜欢它。": [
  "我",
  "也",
  "喜欢",
  "它"
 ],
 "5|二零二六年十二月六号。": [
  "二",
  "零",
  "六",
  "年-15",
  "十",
  "月",
  "号"
 ],
 "5|今天星期日。": [
  "今天",
  "星期日"
 ],
 "5|今天六月二号。": [
  "今天",
  "六",
  "月",
  "二",
  "号"
 ],
 "5|今天星期一。": [
  "今天",
  "星期",
  "一"
 ],
 "5|我妹妹十二岁。": [
  "我",
  "妹妹",
  "十",
  "二",
  "岁"
 ],
 "5|今天几月几号？": [
  "今天",
  "几",
  "月",
  "号"
 ],
 "5|我会做饭。": [
  "我",
  "会",
  "做饭",
  "做"
 ],
 "5|我不会做饺子。": [
  "我",
  "不",
  "会",
  "做",
  "饺子"
 ],
 "5|你会做面条儿吗？": [
  "你",
  "会",
  "做",
  "面条儿",
  "吗"
 ],
 "6|你的手机号是多少？": [
  "你",
  "的",
  "手机",
  "号-6",
  "是",
  "多少"
 ],
 "6|这是我的电话。": [
  "这",
  "是",
  "我",
  "的",
  "电话"
 ],
 "6|明天你想去哪儿？": [
  "明天",
  "你",
  "想-6",
  "去",
  "哪儿"
 ],
 "6|我去超市买些东西。": [
  "我",
  "去",
  "超市",
  "买",
  "些",
  "东西"
 ],
 "6|我想买牛奶。": [
  "我",
  "想-6",
  "买",
  "牛奶"
 ],
 "6|我们去那边吃晚饭。": [
  "我们",
  "去",
  "那边",
  "吃-6",
  "晚饭"
 ],
 "6|包子非常好吃。": [
  "包子",
  "非常",
  "好吃"
 ],
 "6|我想吃米饭。": [
  "我",
  "想-6",
  "吃-6",
  "米饭"
 ],
 "6|我们怎么去西安饭店？": [
  "我们",
  "怎么",
  "去",
  "西安饭店"
 ],
 "6|我们坐出租车去。": [
  "我们",
  "坐",
  "出租车",
  "去"
 ],
 "6|我的手机号是一三八……。": [
  "我",
  "的",
  "手机",
  "号-6",
  "是",
  "一",
  "三",
  "八"
 ],
 "6|明天你去哪儿？": [
  "明天",
  "你",
  "去",
  "哪儿"
 ],
 "6|我想去超市买牛奶。": [
  "我",
  "想-6",
  "去",
  "超市",
  "买",
  "牛奶"
 ],
 "6|我们去哪儿吃晚饭？": [
  "我们",
  "去",
  "哪儿",
  "吃-6",
  "晚饭"
 ],
 "6|那边的包子非常好吃。": [
  "那边",
  "的",
  "包子",
  "非常",
  "好吃"
 ],
 "6|我不想吃米饭。": [
  "我",
  "不",
  "想-6",
  "吃-6",
  "米饭"
 ],
 "6|你想去哪儿？": [
  "你",
  "想-6",
  "去",
  "哪儿"
 ],
 "6|我去超市买东西。": [
  "我",
  "去",
  "超市",
  "买",
  "东西"
 ],
 "6|我们去那边吃包子。": [
  "我们",
  "去",
  "那边",
  "吃-6",
  "包子"
 ],
 "6|他坐出租车去超市。": [
  "他",
  "坐",
  "出租车",
  "去",
  "超市"
 ],
 "6|我们怎么去？": [
  "我们",
  "怎么",
  "去"
 ],
 "6|这个菜怎么做？": [
  "这个-13",
  "菜",
  "怎么",
  "做"
 ],
 "7|现在几点？": [
  "现在-7",
  "几",
  "点-7"
 ],
 "7|现在是上午九点十分。": [
  "现在-7",
  "是",
  "上午-7",
  "九",
  "点-7",
  "十",
  "分-7"
 ],
 "7|我们班有十个学生。": [
  "我们",
  "班-class-7",
  "有",
  "十",
  "个",
  "学生"
 ],
 "7|妈妈早上七点去上班。": [
  "妈妈",
  "早上-7",
  "七",
  "点-7",
  "去",
  "上班-7"
 ],
 "7|我们下午有课。": [
  "我们",
  "下午-7",
  "有",
  "课-7"
 ],
 "7|我们下午三点见吧！": [
  "我们",
  "下午-7",
  "三",
  "点-7",
  "见-7",
  "吧-7"
 ],
 "7|我想去电影院看电影。": [
  "我",
  "想-6",
  "去",
  "电影院-7",
  "看-7",
  "电影-7"
 ],
 "7|我下午有事。": [
  "我",
  "下午-7",
  "有",
  "事-7"
 ],
 "7|她在上课呢。": [
  "她",
  "在-11",
  "上课-7",
  "呢-7"
 ],
 "7|我们十点半下课。": [
  "我们",
  "十",
  "点-7",
  "半-7",
  "下课-7"
 ],
 "7|我在家里。": [
  "我",
  "在-7",
  "家-7",
  "里-7"
 ],
 "7|爸爸晚上在医院上班。": [
  "爸爸",
  "晚上-7",
  "在-8",
  "医院-7",
  "上班-7"
 ],
 "7|这家店有菜。": [
  "这",
  "家-9",
  "店-7",
  "有",
  "菜-7"
 ],
 "7|十分钟后见！": [
  "十",
  "分钟-7",
  "后-7",
  "见-7"
 ],
 "7|你下午有事吗？": [
  "你",
  "下午-7",
  "有",
  "事-7",
  "吗"
 ],
 "7|我下午两点上课。": [
  "我",
  "下午-7",
  "两",
  "点-7",
  "上课-7"
 ],
 "7|明天去看电影吧！": [
  "明天",
  "去",
  "看-7",
  "电影-7",
  "吧-7"
 ],
 "7|我晚上七点下班。": [
  "我",
  "晚上-7",
  "七",
  "点-7",
  "下班"
 ],
 "7|现在上午八点四十分。": [
  "现在-7",
  "上午-7",
  "八",
  "点-7",
  "四",
  "十",
  "分-7"
 ],
 "7|晚上九点零五分。": [
  "晚上-7",
  "九",
  "点-7",
  "零",
  "五",
  "分-7"
 ],
 "7|我们去电影院吧！": [
  "我们",
  "去",
  "电影院-7",
  "吧-7"
 ],
 "7|下午两点见吧。": [
  "下午-7",
  "两",
  "点-7",
  "见-7",
  "吧-7"
 ],
 "7|明天我不上班。": [
  "明天",
  "我",
  "不",
  "上班-7"
 ],
 "7|我上午也有课。": [
  "我",
  "上午-7",
  "也",
  "有",
  "课-7"
 ],
 "7|她下午四点下课。": [
  "她",
  "下午-7",
  "四",
  "点-7",
  "下课-7"
 ],
 "7|我下午还有课呢。": [
  "我",
  "下午-7",
  "还",
  "有",
  "课-7",
  "呢-7"
 ],
 "7|他晚上有事呢。": [
  "他",
  "晚上-7",
  "有",
  "事-7",
  "呢-7"
 ],
 "8|房间外有一只小猫。": [
  "房间-8",
  "外-8",
  "有",
  "一",
  "只-8",
  "小-8",
  "猫-8"
 ],
 "8|我看见桌子下的小猫了。": [
  "我",
  "看见-8",
  "桌子-8",
  "下-8",
  "的",
  "小-8",
  "猫-8",
  "了-12"
 ],
 "8|我没看见桌子下的小猫。": [
  "我",
  "没-8",
  "看见-8",
  "桌子-8",
  "下-8",
  "的",
  "小-8",
  "猫-8"
 ],
 "8|你的猫很漂亮。": [
  "你",
  "的",
  "猫-8",
  "很",
  "漂亮-8"
 ],
 "8|我们在书店前见。": [
  "我们",
  "在-8",
  "书店-8",
  "前-8",
  "见-7"
 ],
 "8|你下午两点能到吗？": [
  "你",
  "下午-7",
  "两",
  "点-7",
  "能-8",
  "到-8",
  "吗"
 ],
 "8|我在学校吃午饭。": [
  "我",
  "在-8",
  "学校-8",
  "吃-6",
  "午饭-8"
 ],
 "8|你吃饭了吗？": [
  "你",
  "吃-6",
  "饭-8",
  "了-12",
  "吗"
 ],
 "8|这家医院很大，病人很多。": [
  "这",
  "家-9",
  "医院-7",
  "很",
  "大-8",
  "病人-8",
  "多-8"
 ],
 "8|胡医生在医院工作。": [
  "胡医生-8",
  "医生-8",
  "在-8",
  "医院-7",
  "工作-8"
 ],
 "8|我爸爸也在医院工作。": [
  "我",
  "爸爸",
  "也",
  "在-8",
  "医院-7",
  "工作-8"
 ],
 "8|小猫在哪儿？": [
  "小-8",
  "猫-8",
  "在-7",
  "哪儿"
 ],
 "8|它在桌子下。": [
  "它",
  "在-7",
  "桌子-8",
  "下-8"
 ],
 "8|我没看见它。": [
  "我",
  "没-8",
  "看见-8",
  "它"
 ],
 "8|我们在学校书店前见吧。": [
  "我们",
  "在-8",
  "学校-8",
  "书店-8",
  "前-8",
  "见-7",
  "吧-7"
 ],
 "8|你吃午饭了吗？": [
  "你",
  "吃-6",
  "午饭-8",
  "了-12",
  "吗"
 ],
 "8|还没吃呢。": [
  "还",
  "没-8",
  "吃-6",
  "呢-7"
 ],
 "8|我妈妈也在医院工作。": [
  "我",
  "妈妈",
  "也",
  "在-8",
  "医院-7",
  "工作-8"
 ],
 "8|他在书店前。": [
  "他",
  "在-7",
  "书店-8",
  "前-8"
 ],
 "8|爸爸不在医院工作。": [
  "爸爸",
  "不",
  "在-8",
  "医院-7",
  "工作-8"
 ],
 "8|你在哪儿工作？": [
  "你",
  "在-8",
  "哪儿",
  "工作-8"
 ],
 "8|我今天能去学校。": [
  "我",
  "今天",
  "能-8",
  "去",
  "学校-8"
 ],
 "8|我下午不能到。": [
  "我",
  "下午-7",
  "不",
  "能-8",
  "到-8"
 ],
 "8|你能去书店吗？": [
  "你",
  "能-8",
  "去",
  "书店-8",
  "吗"
 ],
 "9|学校前边有一家饭店。": [
  "学校-8",
  "前边-9",
  "有",
  "一",
  "家-9",
  "饭店-11"
 ],
 "9|那个学生是我的朋友。": [
  "那个-9",
  "学生",
  "是",
  "我",
  "的",
  "朋友-9"
 ],
 "9|小狗在外边玩。": [
  "小-8",
  "狗-9",
  "在-8",
  "外边-9",
  "玩-9"
 ],
 "9|椅子上有两本书。": [
  "椅子-9",
  "上-9",
  "有",
  "两",
  "本-9",
  "书-9"
 ],
 "9|苹果在桌子边。": [
  "苹果-10",
  "在-7",
  "桌子-8",
  "边-9"
 ],
 "9|那是我的第三本书。": [
  "那-9",
  "是",
  "我",
  "的",
  "第-9",
  "三",
  "本-9",
  "书-9"
 ],
 "9|明天我和朋友在学校学习。": [
  "明天",
  "我",
  "和-9",
  "朋友-9",
  "在-8",
  "学校-8",
  "学习-9"
 ],
 "9|你白天做什么？": [
  "你",
  "白天-9",
  "做-9",
  "什么"
 ],
 "9|我白天读书，晚上看电视。": [
  "我",
  "白天-9",
  "读书-9",
  "晚上-7",
  "看-7",
  "电视-9"
 ],
 "9|你唱的歌很好听。": [
  "你",
  "唱-9",
  "的",
  "歌-9",
  "很",
  "好听-9"
 ],
 "9|学校前边有一家电影院。": [
  "学校-8",
  "前边-9",
  "有",
  "一",
  "家-9",
  "电影院-7"
 ],
 "9|我们晚上在电影院外边见吧。": [
  "我们",
  "晚上-7",
  "在-8",
  "电影院-7",
  "外边-9",
  "见-7",
  "吧-7"
 ],
 "9|这本书是谁的？": [
  "这",
  "本-9",
  "书-9",
  "是",
  "谁",
  "的"
 ],
 "9|明天上午你在哪儿学习？": [
  "明天",
  "上午-7",
  "你",
  "在-8",
  "哪儿",
  "学习-9"
 ],
 "9|我白天在家读书。": [
  "我",
  "白天-9",
  "在-8",
  "家-7",
  "读书-9"
 ],
 "9|晚上我和朋友唱歌。": [
  "晚上-7",
  "我",
  "和-9",
  "朋友-9",
  "唱-9",
  "歌-9"
 ],
 "9|学校前边是一家书店。": [
  "学校-8",
  "前边-9",
  "是",
  "一",
  "家-9",
  "书店-8"
 ],
 "9|桌子上没有书。": [
  "桌子-8",
  "上-9",
  "没有",
  "书-9"
 ],
 "9|我下午在家看电视。": [
  "我",
  "下午-7",
  "在-8",
  "家-7",
  "看-7",
  "电视-9"
 ],
 "9|你今天在哪儿读书？": [
  "你",
  "今天",
  "在-8",
  "哪儿",
  "读书-9"
 ],
 "9|这是第一本书。": [
  "这",
  "是",
  "第-9",
  "一",
  "本-9",
  "书-9"
 ],
 "9|她是第二个学生。": [
  "她",
  "是",
  "第-9",
  "二",
  "个",
  "学生"
 ],
 "9|你要第几个？": [
  "你",
  "要-13",
  "第-9",
  "几",
  "个"
 ],
 "10|这个杯子是我的。": [
  "这个-13",
  "杯子-10",
  "是",
  "我",
  "的"
 ],
 "10|她是商店的售货员。": [
  "她",
  "是",
  "商店-10",
  "的",
  "售货员-10"
 ],
 "10|请来这边看。": [
  "请-13",
  "来-12",
  "这边-10",
  "看-7"
 ],
 "10|你有多少钱？": [
  "你",
  "有",
  "多少",
  "钱-10"
 ],
 "10|这些杯子很好看。": [
  "这些-10",
  "杯子-10",
  "很",
  "好看"
 ],
 "10|这个苹果三块钱。": [
  "这个-13",
  "苹果-10",
  "三",
  "块-10",
  "钱-10"
 ],
 "10|那些衣服是谁的？": [
  "那些-10",
  "衣服-10",
  "是",
  "谁",
  "的"
 ],
 "10|我在这儿。": [
  "我",
  "在-7",
  "这儿-10"
 ],
 "10|你喜欢吃什么水果？": [
  "你",
  "喜欢",
  "吃-6",
  "什么",
  "水果-10"
 ],
 "10|今天店里的人很少。": [
  "今天",
  "店-7",
  "里-7",
  "的",
  "人",
  "很",
  "少-10"
 ],
 "10|我要两斤苹果。": [
  "我",
  "要-13",
  "两",
  "斤-10",
  "苹果-10"
 ],
 "10|我想吃一个苹果。": [
  "我",
  "想-6",
  "吃-6",
  "一",
  "个",
  "苹果-10"
 ],
 "10|这儿的水果很便宜。": [
  "这儿-10",
  "的",
  "水果-10",
  "很",
  "便宜-10"
 ],
 "10|学校前边有一家商店。": [
  "学校-8",
  "前边-9",
  "有",
  "一",
  "家-9",
  "商店-10"
 ],
 "10|我想买衣服。": [
  "我",
  "想-6",
  "买",
  "衣服-10"
 ],
 "10|她买了两件衣服。": [
  "她",
  "买",
  "了-14",
  "两",
  "件-10",
  "衣服-10"
 ],
 "10|这个杯子十元。": [
  "这个-13",
  "杯子-10",
  "十",
  "元-10"
 ],
 "10|你觉得这件衣服怎么样？": [
  "你",
  "觉得-12",
  "这",
  "件-10",
  "衣服-10",
  "怎么样-10"
 ],
 "10|那个杯子太贵了。": [
  "那个-9",
  "杯子-10",
  "太",
  "贵-10",
  "了-12"
 ],
 "10|我今天穿新衣服。": [
  "我",
  "今天",
  "穿-10",
  "新",
  "衣服-10"
 ],
 "10|她是一位女老师。": [
  "她",
  "是",
  "一",
  "女-10",
  "老师"
 ],
 "10|那位男老师姓王。": [
  "那-9",
  "男-10",
  "老师"
 ],
 "10|我的杯子在那儿。": [
  "我",
  "的",
  "杯子-10",
  "在-7",
  "那儿-10"
 ],
 "10|这个杯子多少钱？": [
  "这个-13",
  "杯子-10",
  "多少",
  "钱-10"
 ],
 "10|这些五块一个。": [
  "这些-10",
  "五",
  "块-10",
  "一",
  "个"
 ],
 "10|我要这个。": [
  "我",
  "要-13",
  "这个-13"
 ],
 "10|苹果多少钱一斤？": [
  "苹果-10",
  "多少",
  "钱-10",
  "一",
  "斤-10"
 ],
 "10|水果很便宜。": [
  "水果-10",
  "很",
  "便宜-10"
 ],
 "10|这件衣服怎么样？": [
  "这",
  "件-10",
  "衣服-10",
  "怎么样-10"
 ],
 "10|那些衣服很贵。": [
  "那些-10",
  "衣服-10",
  "很",
  "贵-10"
 ],
 "10|你能穿这件吗？": [
  "你",
  "能-8",
  "穿-10",
  "这",
  "件-10",
  "吗"
 ],
 "10|三块五毛。": [
  "三",
  "块-10",
  "五"
 ],
 "10|六块零两分。": [
  "六",
  "块-10",
  "零",
  "两"
 ],
 "10|这件衣服一百二十元。": [
  "这",
  "件-10",
  "衣服-10",
  "一",
  "百",
  "二",
  "十",
  "元-10"
 ],
 "10|这个苹果很大。": [
  "这个-13",
  "苹果-10",
  "很",
  "大-8"
 ],
 "10|这件衣服不贵。": [
  "这",
  "件-10",
  "衣服-10",
  "不",
  "贵-10"
 ],
 "10|这儿的水果真便宜！": [
  "这儿-10",
  "的",
  "水果-10",
  "真",
  "便宜-10"
 ],
 "10|这个杯子怎么样？": [
  "这个-13",
  "杯子-10",
  "怎么样-10"
 ],
 "10|很好看，也不贵。": [
  "很",
  "好看",
  "也",
  "不",
  "贵-10"
 ],
 "11|你什么时候去饭店？": [
  "你",
  "什么",
  "时候-11",
  "去",
  "饭店-11"
 ],
 "11|你知不知道那家饭店在哪里？": [
  "你",
  "知道-11",
  "那-9",
  "家-9",
  "饭店-11",
  "在-7",
  "哪里-11"
 ],
 "11|爸爸正在找车。": [
  "爸爸",
  "正在-11",
  "找-11",
  "车-11"
 ],
 "11|我在开车呢。": [
  "我",
  "在-11",
  "开车-11",
  "呢-7"
 ],
 "11|我读大学呢。": [
  "我",
  "读-11",
  "大学-11",
  "呢-7"
 ],
 "11|姐姐是大学生，她在大学学医。": [
  "姐姐",
  "是",
  "大学生-11",
  "她",
  "在-8",
  "大学-11",
  "学-11",
  "医-11"
 ],
 "11|弟弟起床了没有？": [
  "弟弟-11",
  "起床-11",
  "了-12",
  "没有"
 ],
 "11|他没起床，还在睡觉呢。": [
  "他",
  "没-8",
  "起床-11",
  "还",
  "在-11",
  "睡觉-11",
  "呢-7"
 ],
 "11|弟弟每天九点睡。": [
  "弟弟-11",
  "九",
  "点-7",
  "睡-11"
 ],
 "11|我昨天去那里了。": [
  "我",
  "昨天-11",
  "去",
  "那里-11",
  "了-12"
 ],
 "11|你问谁？": [
  "你",
  "问-11",
  "谁"
 ],
 "11|他对我说：「我今天要和小朋友玩。」": [
  "他",
  "对-11",
  "我",
  "说-11",
  "今天",
  "要-11",
  "和-9",
  "小朋友-11",
  "玩-9"
 ],
 "11|你什么时候能到饭店？": [
  "你",
  "什么",
  "时候-11",
  "能-8",
  "到-8",
  "饭店-11"
 ],
 "11|我正在找饭店呢。": [
  "我",
  "正在-11",
  "找-11",
  "饭店-11",
  "呢-7"
 ],
 "11|你还在读大学吗？": [
  "你",
  "还",
  "在-11",
  "读-11",
  "大学-11",
  "吗"
 ],
 "11|我学医，课很多。": [
  "我",
  "学-11",
  "医-11",
  "课-7",
  "很",
  "多-8"
 ],
 "11|弟弟还在睡觉呢。": [
  "弟弟-11",
  "还",
  "在-11",
  "睡觉-11",
  "呢-7"
 ],
 "11|他今天要去哪儿？": [
  "他",
  "今天",
  "要-11",
  "去",
  "哪儿"
 ],
 "11|他要和小朋友玩。": [
  "他",
  "要-11",
  "和-9",
  "小朋友-11",
  "玩-9"
 ],
 "11|你是不是学生？": [
  "你",
  "是",
  "不",
  "学生"
 ],
 "11|你忙不忙？": [
  "你",
  "忙",
  "不"
 ],
 "11|你昨天去没去学校？": [
  "你",
  "昨天-11",
  "去",
  "没-8",
  "学校-8"
 ],
 "11|他知道不知道？": [
  "他",
  "知道-11",
  "不"
 ],
 "11|她正在读书。": [
  "她",
  "正在-11",
  "读书-9"
 ],
 "11|他没在睡觉。": [
  "他",
  "没-8",
  "在-11",
  "睡觉-11"
 ],
 "11|我今天要去饭店。": [
  "我",
  "今天",
  "要-11",
  "去",
  "饭店-11"
 ],
 "11|你明天要做什么？": [
  "你",
  "明天",
  "要-11",
  "做-9",
  "什么"
 ],
 "11|我今天不想开车。": [
  "我",
  "今天",
  "不",
  "想-6",
  "开车-11"
 ],
 "12|这里的天气怎么样？": [
  "这里-12",
  "的",
  "天气-12",
  "怎么样-10"
 ],
 "12|天冷了。": [
  "天-12",
  "冷-12",
  "了-12"
 ],
 "12|下雨了！": [
  "下雨-12",
  "下-12",
  "雨-12",
  "了-12"
 ],
 "12|今天的雨很大。": [
  "今天",
  "的",
  "雨-12",
  "很"
 ],
 "12|我觉得有点儿冷。": [
  "我",
  "觉得-12",
  "有点儿-12",
  "冷-12"
 ],
 "12|昨天没下雪。": [
  "昨天-11",
  "没-8",
  "下-12",
  "雪-12"
 ],
 "12|你明天来公司吗？": [
  "你",
  "明天",
  "来-12",
  "公司-12",
  "吗"
 ],
 "12|哥哥生病了，要去医院看病。": [
  "哥哥",
  "生病-12",
  "了-12",
  "要-11",
  "去",
  "医院-7",
  "看病-12"
 ],
 "12|我病了，在家休息。": [
  "我",
  "病-12",
  "了-12",
  "在-8",
  "家-7",
  "休息"
 ],
 "12|这是我的药。": [
  "这",
  "是",
  "我",
  "的",
  "药-12"
 ],
 "12|我想喝一点儿水。": [
  "我",
  "想-6",
  "喝-12",
  "一点儿-12",
  "水-12"
 ],
 "12|我想在家休息两天。": [
  "我",
  "想-6",
  "在-8",
  "家-7",
  "休息",
  "两",
  "天-12-day"
 ],
 "12|我先回家，再吃饭。": [
  "我",
  "回-12",
  "家-7",
  "再-12",
  "吃-6",
  "饭-8"
 ],
 "12|这杯水太热了！": [
  "这",
  "杯-13",
  "水-12",
  "太",
  "热-12",
  "了-12"
 ],
 "12|今天天气怎么样？": [
  "今天",
  "天气-12",
  "怎么样-10"
 ],
 "12|今天雨大吗？": [
  "今天",
  "雨-12",
  "吗"
 ],
 "12|你昨天怎么没来公司？": [
  "你",
  "昨天-11",
  "怎么",
  "没-8",
  "来-12",
  "公司-12"
 ],
 "12|我生病了。": [
  "我",
  "生病-12",
  "了-12"
 ],
 "12|我去医院看病。": [
  "我",
  "去",
  "医院-7",
  "看病-12"
 ],
 "12|医生，我觉得很冷。": [
  "医生-8",
  "我",
  "觉得-12",
  "很",
  "冷-12"
 ],
 "12|你先休息，再喝一点儿热水。": [
  "你",
  "休息",
  "再-12",
  "喝-12",
  "一点儿-12",
  "热-12",
  "水-12"
 ],
 "12|谢谢！": [
  "谢谢"
 ],
 "12|请坐！": [
  "请-13",
  "坐-13"
 ],
 "12|他起床了。": [
  "他",
  "起床-11",
  "了-12"
 ],
 "12|他还没起床。": [
  "他",
  "还",
  "没-8",
  "起床-11"
 ],
 "12|太好了！": [
  "太",
  "好",
  "了-12"
 ],
 "12|今天太冷了。": [
  "今天",
  "太",
  "冷-12",
  "了-12"
 ],
 "13|他又吃了一碗饭。": [
  "他",
  "又-13",
  "吃-6",
  "了-14",
  "一",
  "饭-8"
 ],
 "13|他又来了。": [
  "他",
  "又-13",
  "来-12",
  "了-12"
 ],
 "13|我可以坐这儿吗？": [
  "我",
  "可以-13",
  "坐-13",
  "这儿-10",
  "吗"
 ],
 "13|请再说一次。": [
  "请-13",
  "再-13",
  "说-11",
  "一"
 ],
 "13|我想问你一个问题。": [
  "我",
  "想-6",
  "问-11",
  "你",
  "一",
  "个",
  "问题-13"
 ],
 "13|这家店卖水果。": [
  "这",
  "家-9",
  "店-7",
  "卖-13",
  "水果-10"
 ],
 "13|我晚上给妈妈打电话。": [
  "我",
  "晚上-7",
  "妈妈",
  "打电话-13"
 ],
 "13|我想看一下。": [
  "我",
  "想-6",
  "看-7",
  "一下-13"
 ],
 "13|他是这家饭店的服务员。": [
  "他",
  "是",
  "这",
  "家-9",
  "饭店-11",
  "的",
  "服务员-13"
 ],
 "13|王女士，您好！": [
  "女士-13",
  "您",
  "好"
 ],
 "13|请进。": [
  "请-13"
 ],
 "13|请坐这儿。": [
  "请-13",
  "坐-13",
  "这儿-10"
 ],
 "13|妈妈给我一个苹果。": [
  "妈妈",
  "给-13",
  "我",
  "一",
  "个",
  "苹果-10"
 ],
 "13|我喝了一杯牛奶。": [
  "我",
  "喝-12",
  "了-14",
  "一",
  "杯-13",
  "牛奶"
 ],
 "13|我要这个。": [
  "我",
  "要-13",
  "这个-13"
 ],
 "13|你几点吃早饭？": [
  "你",
  "几",
  "点-7",
  "吃-6",
  "早饭-13"
 ],
 "13|这个多少钱？": [
  "这个-13",
  "多少",
  "钱-10"
 ],
 "13|我早上喜欢吃面包。": [
  "我",
  "早上-7",
  "喜欢",
  "吃-6",
  "面包-13"
 ],
 "13|我想吃两个鸡蛋。": [
  "我",
  "想-6",
  "吃-6",
  "两",
  "个",
  "鸡蛋-13"
 ],
 "13|李先生，请坐。": [
  "先生-13",
  "请-13",
  "坐-13"
 ],
 "13|这个苹果，我们一人一半。": [
  "这个-13",
  "苹果-10",
  "我们",
  "一",
  "人",
  "一半-13"
 ],
 "13|我想喝茶。": [
  "我",
  "想-6",
  "喝-12",
  "茶-13"
 ],
 "13|老师，我可以问您一个问题吗？": [
  "老师",
  "我",
  "可以-13",
  "问-11",
  "您",
  "一",
  "个",
  "问题-13",
  "吗"
 ],
 "13|你可以打电话问一下。": [
  "你",
  "可以-13",
  "打电话-13",
  "问-11",
  "一下-13"
 ],
 "13|您好，您喝什么？": [
  "您",
  "好",
  "喝-12",
  "什么"
 ],
 "13|我想喝牛奶，还要一个鸡蛋。": [
  "我",
  "想-6",
  "喝-12",
  "牛奶",
  "还",
  "要-13",
  "一",
  "个",
  "鸡蛋-13"
 ],
 "13|请给我一个面包。": [
  "请-13",
  "给-13",
  "我",
  "一",
  "个",
  "面包-13"
 ],
 "13|我想要一斤饺子。": [
  "我",
  "想-6",
  "要-13",
  "一",
  "斤-10",
  "饺子"
 ],
 "13|太多了，我要一半吧。": [
  "太",
  "多-8",
  "了-12",
  "我",
  "要-13",
  "一半-13",
  "吧-7"
 ],
 "13|请给我一杯茶。": [
  "请-13",
  "给-13",
  "我",
  "一",
  "杯-13",
  "茶-13"
 ],
 "13|你可以坐那儿。": [
  "你",
  "可以-13",
  "坐-13",
  "那儿-10"
 ],
 "13|这里不可以吃饭。": [
  "这里-12",
  "不",
  "可以-13",
  "吃-6",
  "饭-8"
 ],
 "13|请休息一下。": [
  "请-13",
  "休息",
  "一下-13"
 ],
 "13|我可以问一下吗？": [
  "我",
  "可以-13",
  "问-11",
  "一下-13",
  "吗"
 ],
 "13|请给他一杯水。": [
  "请-13",
  "给-13",
  "他",
  "一",
  "杯-13",
  "水-12"
 ],
 "13|我给妈妈一个苹果。": [
  "我",
  "给-13",
  "妈妈",
  "一",
  "个",
  "苹果-10"
 ],
 "14|我洗了碗。": [
  "我",
  "了-14"
 ],
 "14|我有两只小狗，它们都很小。": [
  "我",
  "有",
  "两",
  "只-8",
  "小-8",
  "狗-9",
  "它们-14",
  "们",
  "都-14",
  "很"
 ],
 "14|我上了火车。": [
  "我",
  "上-14-board",
  "了-14",
  "火车-14"
 ],
 "14|火车中午十二点开。": [
  "火车-14",
  "中午-14",
  "十",
  "二",
  "点-7",
  "开-14"
 ],
 "14|有些同学在看书，有的在写字。": [
  "有些-14",
  "同学",
  "在-11",
  "看-7",
  "书-9",
  "有的-14",
  "写-14",
  "字-14"
 ],
 "14|我看了一个电影。": [
  "我",
  "看-7",
  "了-14",
  "一",
  "个",
  "电影-7"
 ],
 "14|今天我写了三个汉字。": [
  "今天",
  "我",
  "写-14",
  "了-14",
  "三",
  "个",
  "汉字-14"
 ],
 "14|我和姐姐都会写汉字。": [
  "我",
  "和",
  "姐姐",
  "都-14",
  "会",
  "写-14",
  "汉字-14"
 ],
 "14|你听见老师说话了吗？": [
  "你",
  "听见-14",
  "老师",
  "说话-14",
  "了-12",
  "吗"
 ],
 "14|上课的时候，不要说话。": [
  "上课-7",
  "的",
  "时候-11",
  "不要-14",
  "说话-14"
 ],
 "14|我喜欢听老师说汉语。": [
  "我",
  "喜欢",
  "听-14",
  "老师",
  "说-11",
  "汉语-14"
 ],
 "14|你会写哪些汉字？": [
  "你",
  "会",
  "写-14",
  "哪些-14",
  "汉字-14"
 ],
 "14|这个字怎么读？": [
  "这个-13",
  "字-14",
  "怎么"
 ],
 "14|我女儿明年上中学。": [
  "我",
  "女儿",
  "明年-14",
  "上-14-school",
  "中学-14"
 ],
 "14|我弟弟在这所小学上学。": [
  "我",
  "弟弟-11",
  "在-8",
  "小学-14",
  "上学-14"
 ],
 "14|哥哥是中学生，妹妹是小学生。": [
  "哥哥",
  "是",
  "中学生-14",
  "妹妹",
  "小学生-14"
 ],
 "14|哥哥和弟弟一起去上学，他们都很高兴。": [
  "哥哥",
  "和",
  "弟弟-11",
  "去",
  "上学-14",
  "他们-14",
  "们",
  "都-14",
  "很",
  "高兴"
 ],
 "14|姐姐和妹妹在家，她们在学汉语。": [
  "姐姐",
  "和",
  "妹妹",
  "在-7",
  "家-7",
  "她们-14",
  "们",
  "在-11",
  "学-11",
  "汉语-14"
 ],
 "14|我有两只猫，它们都很小。": [
  "我",
  "有",
  "两",
  "只-8",
  "猫-8",
  "它们-14",
  "们",
  "都-14",
  "很",
  "小-8"
 ],
 "14|现在去学校太晚了。": [
  "现在-7",
  "去",
  "学校-8",
  "太",
  "晚-14",
  "了-12"
 ],
 "14|有的在看书，有的在听歌。": [
  "有的-14",
  "在-11",
  "看-7",
  "书-9",
  "听-14",
  "歌-9"
 ],
 "14|我没看见王老师。": [
  "我",
  "没-8",
  "看见-8",
  "王老师",
  "老师"
 ],
 "14|你们会写哪些汉字？": [
  "你们",
  "们",
  "会",
  "写-14",
  "哪些-14",
  "汉字-14"
 ],
 "14|我们都会说汉语。": [
  "我们",
  "们",
  "都-14",
  "会",
  "说-11",
  "汉语-14"
 ],
 "14|请不要说话。": [
  "请-13",
  "不要-14",
  "说话-14"
 ],
 "14|我儿子也要上小学。": [
  "我",
  "儿子",
  "也",
  "要-11",
  "上-14-school",
  "小学-14"
 ],
 "14|我昨天买了两本书。": [
  "我",
  "昨天-11",
  "买",
  "了-14",
  "两",
  "本-9",
  "书-9"
 ],
 "14|我昨天没看电影。": [
  "我",
  "昨天-11",
  "没-8",
  "看-7",
  "电影-7"
 ],
 "14|你买了什么？": [
  "你",
  "买",
  "了-14",
  "什么"
 ],
 "14|我下午上了两节课。": [
  "我",
  "下午-7",
  "了-14",
  "两",
  "课-7",
  "上课-7"
 ],
 "14|他吃了饭。": [
  "他",
  "吃-6",
  "了-14",
  "饭-8"
 ],
 "14|她睡了一觉。": [
  "她",
  "睡-11",
  "了-14",
  "一",
  "睡觉-11"
 ],
 "14|他们都不是老师。": [
  "他们-14",
  "们",
  "都-14",
  "不",
  "是",
  "老师"
 ],
 "14|他们不都是学生。": [
  "他们-14",
  "们",
  "不",
  "都-14",
  "是",
  "学生"
 ],
 "15|你爱吃哪个菜？": [
  "你",
  "爱-15",
  "吃-6",
  "哪个-15",
  "菜"
 ],
 "15|去年我和男朋友去了西安。": [
  "去年-15",
  "我",
  "和-9",
  "男朋友-15",
  "去",
  "了-14",
  "西安-15",
  "男朋友"
 ],
 "15|我在北京住了几年。": [
  "我",
  "在-8",
  "北京-15",
  "住-15",
  "了-14",
  "几-15",
  "年-15"
 ],
 "15|这个地方很好玩儿。": [
  "这个-13",
  "很",
  "好玩儿-15"
 ],
 "15|坐飞机去北京要两个小时。": [
  "坐",
  "飞机-15",
  "去",
  "北京-15",
  "要-15",
  "两",
  "个",
  "小时-15"
 ],
 "15|我和家人住在西安。": [
  "我",
  "和",
  "家人-15",
  "住-15",
  "西安-15"
 ],
 "15|我明天下午有时间。": [
  "我",
  "明天",
  "下午-7",
  "有",
  "时间-15"
 ],
 "15|爸爸去机场接我。": [
  "爸爸",
  "去",
  "机场-15",
  "接-15",
  "我"
 ],
 "15|现在去机场太早了。": [
  "现在-7",
  "去",
  "机场-15",
  "太",
  "早-15",
  "了-12"
 ],
 "15|你上午有课？那我们下午见吧。": [
  "你",
  "上午-7",
  "有",
  "课-7",
  "那-15",
  "我们",
  "下午-7",
  "见-7",
  "吧-7"
 ],
 "15|我们在大兴机场见吧。": [
  "我们",
  "在-8",
  "大兴机场-15",
  "见-7",
  "吧-7"
 ],
 "15|我爱吃包子，也爱吃饺子。": [
  "我",
  "爱-15",
  "吃-6",
  "包子",
  "也",
  "饺子"
 ],
 "15|我姐姐会说中文，还会写汉字。": [
  "我",
  "姐姐",
  "会",
  "说-11",
  "中文",
  "还",
  "写-14",
  "汉字-14"
 ],
 "15|你最喜欢哪个菜？": [
  "你",
  "喜欢",
  "哪个-15",
  "菜"
 ],
 "15|大家多吃一点儿。": [
  "大家",
  "吃-6",
  "一点儿-12"
 ],
 "15|我今年想去北京。": [
  "我",
  "今年",
  "想-6",
  "去",
  "北京-15"
 ],
 "15|北京很好玩儿。": [
  "北京-15",
  "很",
  "好玩儿-15"
 ],
 "15|坐飞机要几个小时？": [
  "坐",
  "飞机-15",
  "要-15",
  "几-15",
  "个",
  "小时-15"
 ],
 "15|我要去机场接家人。": [
  "我",
  "要-11",
  "去",
  "机场-15",
  "接-15",
  "家人-15"
 ],
 "15|我们在大兴机场见吧！": [
  "我们",
  "在-8",
  "大兴机场-15",
  "见-7",
  "吧-7"
 ],
 "15|这家饭店的菜很好吃，也不贵。": [
  "这",
  "家-9",
  "饭店-11",
  "的",
  "菜",
  "很",
  "好吃",
  "也",
  "不",
  "贵-10"
 ],
 "15|我想去北京，还想去西安。": [
  "我",
  "想-6",
  "去",
  "北京-15",
  "还",
  "西安-15"
 ],
 "1|谢谢你！": [
  "谢谢"
 ],
 "1|谢谢！不客气！": [
  "不客气"
 ],
 "2|他不是王老师。": [
  "不",
  "是"
 ],
 "2|老师，对不起！": [
  "对不起"
 ],
 "2|对不起！没关系。": [
  "没关系"
 ],
 "2|很高兴认识您！": [
  "高兴",
  "认识"
 ],
 "2|老师也很高兴。": [
  "也",
  "高兴"
 ],
 "3|你还好吗？": [
  "还",
  "吗"
 ],
 "3|我也想姐姐。": [
  "也",
  "想"
 ],
 "4|她有几个哥哥？": [
  "有",
  "几",
  "个"
 ],
 "5|你的电脑真新！": [
  "真",
  "电脑",
  "新"
 ],
 "5|我也喜欢做饭。": [
  "也",
  "喜欢"
 ],
 "6|今天你去哪儿？": [
  "去",
  "哪儿"
 ],
 "6|我想去饭店吃包子。": [
  "想-6",
  "去",
  "吃-6"
 ],
 "6|你们去哪儿买东西？": [
  "去",
  "哪儿"
 ],
 "6|米饭非常好吃。": [
  "非常",
  "好吃"
 ],
 "6|姐姐坐出租车去。": [
  "坐",
  "出租车",
  "去"
 ],
 "6|我坐出租车去饭店。": [
  "坐",
  "出租车",
  "去"
 ],
 "7|现在几点了？": [
  "现在-7",
  "几",
  "点-7"
 ],
 "7|我们上午九点见吧！": [
  "见-7",
  "吧-7"
 ],
 "7|你晚上有事吗？": [
  "事-7",
  "有",
  "吗"
 ],
 "7|我上午八点上课。": [
  "点-7",
  "上课-7"
 ],
 "7|晚上去吃晚饭吧！": [
  "去",
  "吧-7"
 ],
 "7|我下午五点下班。": [
  "点-7",
  "下班"
 ],
 "7|五分钟后见！": [
  "分钟-7",
  "后-7",
  "见-7"
 ],
 "8|我没看见小猫。": [
  "没-8",
  "看见-8"
 ],
 "8|我们在医院前见吧。": [
  "在-8",
  "前-8",
  "见-7",
  "吧-7"
 ],
 "8|你上午十点能到吗？": [
  "能-8",
  "到-8",
  "吗"
 ],
 "8|我哥哥也在学校工作。": [
  "也",
  "在-8",
  "工作-8"
 ],
 "9|书店前边有一只小狗。": [
  "前边-9",
  "有"
 ],
 "9|我们下午在学校外边见吧。": [
  "在-8",
  "外边-9",
  "见-7",
  "吧-7"
 ],
 "9|这个电脑是谁的？": [
  "谁",
  "的"
 ],
 "9|这是我的第二本书。": [
  "第-9",
  "本-9",
  "书-9"
 ],
 "9|今天下午你在哪儿看书？": [
  "在-8",
  "哪儿"
 ],
 "9|我晚上在家唱歌。": [
  "在-8",
  "家-7",
  "唱-9"
 ],
 "9|我和朋友读书。": [
  "和-9",
  "朋友-9"
 ],
 "9|你买的书很好看。": [
  "的",
  "书-9"
 ],
 "10|我要那个。": [
  "要-13"
 ],
 "10|这个苹果很便宜。": [
  "便宜-10"
 ],
 "10|你能穿那件衣服吗？": [
  "能-8",
  "穿-10",
  "件-10"
 ],
 "11|你什么时候能到学校？": [
  "时候-11",
  "能-8",
  "到-8"
 ],
 "11|我正在找手机呢。": [
  "正在-11",
  "找-11"
 ],
 "11|你知不知道书店在哪里？": [
  "知道-11",
  "哪里-11",
  "在-7"
 ],
 "11|你还在上课吗？": [
  "还",
  "在-11",
  "吗"
 ],
 "11|我在大学学中文。": [
  "学-11"
 ],
 "11|姐姐还在看电视呢。": [
  "还",
  "在-11",
  "呢-7"
 ],
 "12|我觉得有点儿热。": [
  "觉得-12",
  "有点儿-12"
 ],
 "12|你昨天怎么没去学校？": [
  "怎么",
  "没-8"
 ],
 "12|妈妈生病了。": [
  "生病-12",
  "了-12"
 ],
 "12|我去超市买苹果。": [
  "去"
 ],
 "12|我觉得很热。": [
  "觉得-12",
  "很"
 ],
 "12|下雪了！": [
  "了-12"
 ],
 "12|不客气！": [
  "不客气"
 ],
 "12|请休息！": [
  "请-13"
 ],
 "13|我可以问你两个问题吗？": [
  "可以-13",
  "问-11",
  "问题-13",
  "吗"
 ],
 "13|你可以看一下。": [
  "可以-13",
  "一下-13"
 ],
 "13|先生，您喝什么？": [
  "喝-12",
  "什么"
 ],
 "13|我想喝茶，还要一个包子。": [
  "想-6",
  "还",
  "要-13"
 ],
 "13|请给我两个鸡蛋。": [
  "请-13",
  "给-13",
  "鸡蛋-13"
 ],
 "13|我想要两斤苹果。": [
  "想-6",
  "要-13",
  "斤-10"
 ],
 "13|太多了，我要一斤吧。": [
  "太",
  "了-12",
  "要-13",
  "吧-7"
 ],
 "13|请给我两杯牛奶。": [
  "请-13",
  "给-13",
  "杯-13"
 ],
 "14|有的在写字，有的在读书。": [
  "有的-14",
  "在-11"
 ],
 "14|我没看见李文。": [
  "没-8",
  "看见-8"
 ],
 "14|我买了一个杯子。": [
  "了-14"
 ],
 "14|你会读哪些汉字？": [
  "会",
  "哪些-14",
  "汉字-14"
 ],
 "14|他们都会写汉字。": [
  "都-14",
  "会"
 ],
 "14|请不要看手机。": [
  "请-13",
  "不要-14"
 ],
 "14|我弟弟明年上小学。": [
  "明年-14",
  "上-14-school"
 ],
 "14|我妹妹也要上中学。": [
  "也",
  "要-11",
  "上-14-school"
 ],
 "15|你最喜欢哪个电影？": [
  "喜欢",
  "哪个-15"
 ],
 "15|我爱读书，也爱看电影。": [
  "爱-15",
  "也"
 ],
 "15|您多喝一点儿水。": [
  "一点儿-12"
 ],
 "15|去年我和朋友去了北京。": [
  "去年-15",
  "和-9",
  "了-14"
 ],
 "15|我明年想去西安。": [
  "想-6",
  "去"
 ],
 "15|西安很好玩儿。": [
  "好玩儿-15"
 ],
 "15|坐火车要几个小时？": [
  "要-15",
  "几-15",
  "小时-15"
 ],
 "15|我要去机场接妈妈。": [
  "要-11",
  "机场-15",
  "接-15"
 ],
 "15|我们在机场外边见吧！": [
  "在-8",
  "见-7",
  "吧-7"
 ]
};
// Additional original practice sentences for sparse senses and intermediate words.
const cardExtraSentenceRows = [
 {
  "lesson": 1,
  "targets": [
   "不客气",
   "谢谢"
  ],
  "row": [
   "谢谢你！不客气。",
   "Xièxie nǐ! Bú kèqi.",
   "Cảm ơn bạn! Không có gì.",
   "謝謝你！不客氣。"
  ]
 },
 {
  "lesson": 2,
  "targets": [
   "请问"
  ],
  "row": [
   "请问，您是王老师吗？",
   "Qǐngwèn, nín shì Wáng lǎoshī ma?",
   "Xin hỏi, thầy/cô có phải là thầy/cô Vương không?",
   "請問，您是王老師嗎？"
  ]
 },
 {
  "lesson": 2,
  "targets": [
   "对不起",
   "没关系"
  ],
  "row": [
   "对不起！没关系。",
   "Duìbuqǐ! Méi guānxi.",
   "Xin lỗi! Không sao.",
   "對不起！沒關係。"
  ]
 },
 {
  "lesson": 2,
  "targets": [
   "没事"
  ],
  "row": [
   "没事，你坐吧。",
   "Méishì, nǐ zuò ba.",
   "Không sao, bạn ngồi đi.",
   "沒事，你坐吧。"
  ]
 },
 {
  "lesson": 3,
  "targets": [
   "哪",
   "国"
  ],
  "row": [
   "你是哪国人？",
   "Nǐ shì nǎ guó rén?",
   "Bạn là người nước nào?",
   "你是哪國人？"
  ]
 },
 {
  "lesson": 3,
  "targets": [
   "工作"
  ],
  "row": [
   "我今天有很多工作。",
   "Wǒ jīntiān yǒu hěn duō gōngzuò.",
   "Hôm nay tôi có nhiều việc phải làm.",
   "我今天有很多工作。"
  ]
 },
 {
  "lesson": 3,
  "targets": [
   "对"
  ],
  "row": [
   "对，我是学生。",
   "Duì, wǒ shì xuéshēng.",
   "Đúng, tôi là sinh viên.",
   "對，我是學生。"
  ]
 },
 {
  "lesson": 3,
  "targets": [
   "法国",
   "泰国"
  ],
  "row": [
   "她是泰国人，不是法国人。",
   "Tā shì Tàiguó rén, bú shì Fǎguó rén.",
   "Cô ấy là người Thái Lan, không phải người Pháp.",
   "她是泰國人，不是法國人。"
  ]
 },
 {
  "lesson": 3,
  "targets": [
   "男朋友",
   "男朋友-15"
  ],
  "row": [
   "这是我的男朋友。",
   "Zhè shì wǒ de nánpéngyou.",
   "Đây là bạn trai tôi.",
   "這是我的男朋友。"
  ]
 },
 {
  "lesson": 5,
  "targets": [
   "日-5"
  ],
  "row": [
   "今天是二月十日。",
   "Jīntiān shì èr yuè shí rì.",
   "Hôm nay là ngày 10 tháng 2.",
   "今天是二月十日。"
  ]
 },
 {
  "lesson": 5,
  "targets": [
   "星期天"
  ],
  "row": [
   "我星期天休息。",
   "Wǒ xīngqītiān xiūxi.",
   "Tôi nghỉ vào Chủ nhật.",
   "我星期天休息。"
  ]
 },
 {
  "lesson": 5,
  "targets": [
   "一些"
  ],
  "row": [
   "妈妈做了一些菜。",
   "Māma zuò le yìxiē cài.",
   "Mẹ đã làm một số món ăn.",
   "媽媽做了一些菜。"
  ]
 },
 {
  "lesson": 6,
  "targets": [
   "电话"
  ],
  "row": [
   "你的电话号码是多少？",
   "Nǐ de diànhuà hàomǎ shì duōshao?",
   "Số điện thoại của bạn là bao nhiêu?",
   "你的電話號碼是多少？"
  ]
 },
 {
  "lesson": 6,
  "targets": [
   "些"
  ],
  "row": [
   "我想买些东西。",
   "Wǒ xiǎng mǎi xiē dōngxi.",
   "Tôi muốn mua ít đồ.",
   "我想買些東西。"
  ]
 },
 {
  "lesson": 6,
  "targets": [
   "西安饭店"
  ],
  "row": [
   "我们去西安饭店吃晚饭。",
   "Wǒmen qù Xī’ān Fàndiàn chī wǎnfàn.",
   "Chúng ta đến nhà hàng Tây An ăn tối.",
   "我們去西安飯店吃晚飯。"
  ]
 },
 {
  "lesson": 7,
  "targets": [
   "半-7"
  ],
  "row": [
   "我早上八点半上班。",
   "Wǒ zǎoshang bā diǎn bàn shàngbān.",
   "Tôi đi làm lúc tám giờ rưỡi sáng.",
   "我早上八點半上班。"
  ]
 },
 {
  "lesson": 7,
  "targets": [
   "班-class-7"
  ],
  "row": [
   "我们班的学生都很好。",
   "Wǒmen bān de xuéshēng dōu hěn hǎo.",
   "Học sinh lớp chúng tôi đều rất tốt.",
   "我們班的學生都很好。"
  ]
 },
 {
  "lesson": 7,
  "targets": [
   "菜-7"
  ],
  "row": [
   "我想买一斤菜。",
   "Wǒ xiǎng mǎi yì jīn cài.",
   "Tôi muốn mua nửa ký rau.",
   "我想買一斤菜。"
  ]
 },
 {
  "lesson": 7,
  "targets": [
   "分钟-7",
   "后-7"
  ],
  "row": [
   "五分钟后下课。",
   "Wǔ fēnzhōng hòu xiàkè.",
   "Năm phút nữa tan học.",
   "五分鐘後下課。"
  ]
 },
 {
  "lesson": 8,
  "targets": [
   "房间-8",
   "外-8"
  ],
  "row": [
   "我在房间外。",
   "Wǒ zài fángjiān wài.",
   "Tôi ở ngoài phòng.",
   "我在房間外。"
  ]
 },
 {
  "lesson": 8,
  "targets": [
   "漂亮-8"
  ],
  "row": [
   "这只猫真漂亮！",
   "Zhè zhī māo zhēn piàoliang!",
   "Con mèo này đẹp thật!",
   "這隻貓真漂亮！"
  ]
 },
 {
  "lesson": 8,
  "targets": [
   "病人-8",
   "胡医生-8"
  ],
  "row": [
   "胡医生今天有很多病人。",
   "Hú yīshēng jīntiān yǒu hěn duō bìngrén.",
   "Bác sĩ Hồ hôm nay có nhiều bệnh nhân.",
   "胡醫生今天有很多病人。"
  ]
 },
 {
  "lesson": 9,
  "targets": [
   "边-9",
   "椅子-9"
  ],
  "row": [
   "我在椅子边。",
   "Wǒ zài yǐzi biān.",
   "Tôi ở cạnh ghế.",
   "我在椅子邊。"
  ]
 },
 {
  "lesson": 9,
  "targets": [
   "好听-9"
  ],
  "row": [
   "这首歌很好听。",
   "Zhè shǒu gē hěn hǎotīng.",
   "Bài hát này rất hay.",
   "這首歌很好聽。"
  ]
 },
 {
  "lesson": 10,
  "targets": [
   "售货员-10",
   "男-10"
  ],
  "row": [
   "这个男售货员很忙。",
   "Zhège nán shòuhuòyuán hěn máng.",
   "Nhân viên bán hàng nam này rất bận.",
   "這個男售貨員很忙。"
  ]
 },
 {
  "lesson": 10,
  "targets": [
   "这边-10",
   "女-10"
  ],
  "row": [
   "这边是女式衣服。",
   "Zhèbiān shì nǚshì yīfu.",
   "Phía này là quần áo nữ.",
   "這邊是女式衣服。"
  ]
 },
 {
  "lesson": 10,
  "targets": [
   "少-10"
  ],
  "row": [
   "今天商店里的人很少。",
   "Jīntiān shāngdiàn li de rén hěn shǎo.",
   "Hôm nay trong cửa hàng có ít người.",
   "今天商店裡的人很少。"
  ]
 },
 {
  "lesson": 11,
  "targets": [
   "车-11",
   "哪里-11"
  ],
  "row": [
   "我的车在哪里？",
   "Wǒ de chē zài nǎlǐ?",
   "Xe của tôi ở đâu?",
   "我的車在哪裡？"
  ]
 },
 {
  "lesson": 11,
  "targets": [
   "大学生-11"
  ],
  "row": [
   "我弟弟是大学生。",
   "Wǒ dìdi shì dàxuéshēng.",
   "Em trai tôi là sinh viên đại học.",
   "我弟弟是大學生。"
  ]
 },
 {
  "lesson": 11,
  "targets": [
   "那里-11"
  ],
  "row": [
   "那里有一家饭店。",
   "Nàlǐ yǒu yì jiā fàndiàn.",
   "Ở đó có một nhà hàng.",
   "那裡有一家飯店。"
  ]
 },
 {
  "lesson": 11,
  "targets": [
   "对-11"
  ],
  "row": [
   "老师对我说：“你真好！”",
   "Lǎoshī duì wǒ shuō: “Nǐ zhēn hǎo!”",
   "Thầy/cô nói với tôi: “Em giỏi thật!”",
   "老師對我說：“你真好！”"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "天-12",
   "有点儿-12"
  ],
  "row": [
   "天有点儿冷。",
   "Tiān yǒudiǎnr lěng.",
   "Trời hơi lạnh.",
   "天有點兒冷。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "下雨-12"
  ],
  "row": [
   "昨天晚上下雨了。",
   "Zuótiān wǎnshang xià yǔ le.",
   "Tối hôm qua trời mưa.",
   "昨天晚上下雨了。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "雪-12"
  ],
  "row": [
   "今天北京下雪了。",
   "Jīntiān Běijīng xià xuě le.",
   "Hôm nay Bắc Kinh có tuyết rơi.",
   "今天北京下雪了。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "病-12",
   "药-12"
  ],
  "row": [
   "我病了，医生给了我一些药。",
   "Wǒ bìng le, yīshēng gěi le wǒ yìxiē yào.",
   "Tôi bị ốm, bác sĩ đã cho tôi một ít thuốc.",
   "我病了，醫生給了我一些藥。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "天-12-day",
   "回-12"
  ],
  "row": [
   "三天后我回家。",
   "Sān tiān hòu wǒ huí jiā.",
   "Ba ngày nữa tôi về nhà.",
   "三天後我回家。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "再-13"
  ],
  "row": [
   "请再看一下。",
   "Qǐng zài kàn yíxià.",
   "Xin xem lại một chút.",
   "請再看一下。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "卖-13"
  ],
  "row": [
   "这家店卖面包。",
   "Zhè jiā diàn mài miànbāo.",
   "Cửa hàng này bán bánh mì.",
   "這家店賣麵包。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "服务员-13"
  ],
  "row": [
   "服务员，请给我一杯茶。",
   "Fúwùyuán, qǐng gěi wǒ yì bēi chá.",
   "Bạn phục vụ ơi, cho tôi một tách trà.",
   "服務員，請給我一杯茶。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "女士-13",
   "先生-13"
  ],
  "row": [
   "这位女士和那位先生是老师。",
   "Zhè wèi nǚshì hé nà wèi xiānsheng shì lǎoshī.",
   "Bà này và ông kia là giáo viên.",
   "這位女士和那位先生是老師。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "早饭-13"
  ],
  "row": [
   "我早饭吃鸡蛋。",
   "Wǒ zǎofàn chī jīdàn.",
   "Bữa sáng tôi ăn trứng.",
   "我早飯吃雞蛋。"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "上-14-board"
  ],
  "row": [
   "我们现在上火车吧。",
   "Wǒmen xiànzài shàng huǒchē ba.",
   "Bây giờ chúng ta lên tàu nhé.",
   "我們現在上火車吧。"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "中午-14",
   "开-14"
  ],
  "row": [
   "火车今天中午开吗？",
   "Huǒchē jīntiān zhōngwǔ kāi ma?",
   "Tàu hôm nay khởi hành lúc trưa phải không?",
   "火車今天中午開嗎？"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "有些-14",
   "她们-14"
  ],
  "row": [
   "她们中有些人在读书，有些人在写字。",
   "Tāmen zhōng yǒuxiē rén zài dú shū, yǒuxiē rén zài xiě zì.",
   "Trong nhóm các cô ấy, một số người đang đọc sách, một số đang viết chữ.",
   "她們中有些人在讀書，有些人在寫字。"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "听见-14"
  ],
  "row": [
   "我听见你说话了。",
   "Wǒ tīngjiàn nǐ shuōhuà le.",
   "Tôi nghe thấy bạn nói chuyện rồi.",
   "我聽見你說話了。"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "明年-14",
   "中学-14",
   "中学生-14",
   "小学生-14"
  ],
  "row": [
   "他现在是小学生，明年上中学，就是中学生了。",
   "Tā xiànzài shì xiǎoxuéshēng, míngnián shàng zhōngxué, jiù shì zhōngxuéshēng le.",
   "Hiện giờ em ấy là học sinh tiểu học; năm sau lên trung học, sẽ là học sinh trung học.",
   "他現在是小學生，明年上中學，就是中學生了。"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "晚-14"
  ],
  "row": [
   "我今天下班很晚。",
   "Wǒ jīntiān xiàbān hěn wǎn.",
   "Hôm nay tôi tan làm rất muộn.",
   "我今天下班很晚。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "去年-15",
   "男朋友-15",
   "男朋友"
  ],
  "row": [
   "去年我和男朋友去了北京。",
   "Qùnián wǒ hé nánpéngyou qù le Běijīng.",
   "Năm ngoái tôi đi Bắc Kinh cùng bạn trai.",
   "去年我和男朋友去了北京。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "时间-15",
   "早-15"
  ],
  "row": [
   "时间还早。",
   "Shíjiān hái zǎo.",
   "Vẫn còn sớm.",
   "時間還早。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "那-15"
  ],
  "row": [
   "你没时间？那我们明天见吧。",
   "Nǐ méi shíjiān? Nà wǒmen míngtiān jiàn ba.",
   "Bạn không có thời gian à? Vậy ngày mai mình gặp nhé.",
   "你沒時間？那我們明天見吧。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "大兴机场-15"
  ],
  "row": [
   "我下午去大兴机场接你。",
   "Wǒ xiàwǔ qù Dàxīng Jīchǎng jiē nǐ.",
   "Chiều tôi tới sân bay Đại Hưng đón bạn.",
   "我下午去大興機場接你。"
  ]
 },
 {
  "lesson": 4,
  "targets": [
   "零",
   "一",
   "百",
   "五"
  ],
  "row": [
   "我有一百零五块钱。",
   "Wǒ yǒu yì bǎi líng wǔ kuài qián.",
   "Tôi có 105 tệ.",
   "我有一百零五塊錢。"
  ]
 },
 {
  "lesson": 4,
  "targets": [
   "一",
   "二",
   "三",
   "四",
   "五",
   "六",
   "七",
   "八",
   "九",
   "十"
  ],
  "row": [
   "我们从一数到十：一、二、三、四、五、六、七、八、九、十。",
   "Wǒmen cóng yī shǔ dào shí: yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí.",
   "Chúng ta đếm từ một đến mười: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.",
   "我們從一數到十：一、二、三、四、五、六、七、八、九、十。"
  ]
 },
 {
  "lesson": 4,
  "targets": [
   "千",
   "百",
   "两"
  ],
  "row": [
   "我有两千三百元。",
   "Wǒ yǒu liǎng qiān sān bǎi yuán.",
   "Tôi có 2.300 tệ.",
   "我有兩千三百元。"
  ]
 },
 {
  "lesson": 7,
  "targets": [
   "在-7"
  ],
  "row": [
   "我在学校。",
   "Wǒ zài xuéxiào.",
   "Tôi đang ở trường.",
   "我在學校。"
  ]
 },
 {
  "lesson": 8,
  "targets": [
   "在-8"
  ],
  "row": [
   "她在医院上班。",
   "Tā zài yīyuàn shàngbān.",
   "Cô ấy làm việc ở bệnh viện.",
   "她在醫院上班。"
  ]
 },
 {
  "lesson": 11,
  "targets": [
   "在-11"
  ],
  "row": [
   "他在看电视。",
   "Tā zài kàn diànshì.",
   "Anh ấy đang xem tivi.",
   "他在看電視。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "了-12"
  ],
  "row": [
   "天气热了。",
   "Tiānqì rè le.",
   "Thời tiết nóng lên rồi.",
   "天氣熱了。"
  ]
 },
 {
  "lesson": 14,
  "targets": [
   "了-14"
  ],
  "row": [
   "我吃了两个鸡蛋。",
   "Wǒ chī le liǎng ge jīdàn.",
   "Tôi đã ăn hai quả trứng.",
   "我吃了兩個雞蛋。"
  ]
 },
 {
  "lesson": 3,
  "targets": [
   "想"
  ],
  "row": [
   "我很想妈妈。",
   "Wǒ hěn xiǎng māma.",
   "Tôi rất nhớ mẹ.",
   "我很想媽媽。"
  ]
 },
 {
  "lesson": 6,
  "targets": [
   "想-6"
  ],
  "row": [
   "我想学中文。",
   "Wǒ xiǎng xué Zhōngwén.",
   "Tôi muốn học tiếng Trung.",
   "我想學中文。"
  ]
 },
 {
  "lesson": 11,
  "targets": [
   "要-11"
  ],
  "row": [
   "明天我要上班。",
   "Míngtiān wǒ yào shàngbān.",
   "Ngày mai tôi định đi làm.",
   "明天我要上班。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "要-13"
  ],
  "row": [
   "我要一杯水。",
   "Wǒ yào yì bēi shuǐ.",
   "Tôi muốn gọi một ly nước.",
   "我要一杯水。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "要-15"
  ],
  "row": [
   "去北京要三个小时。",
   "Qù Běijīng yào sān ge xiǎoshí.",
   "Đi Bắc Kinh mất ba tiếng.",
   "去北京要三個小時。"
  ]
 },
 {
  "lesson": 2,
  "targets": [
   "support:关系"
  ],
  "row": [
   "我们的关系很好。",
   "Wǒmen de guānxi hěn hǎo.",
   "Quan hệ của chúng tôi rất tốt.",
   "我們的關係很好。"
  ]
 },
 {
  "lesson": 2,
  "targets": [
   "support:关系"
  ],
  "row": [
   "他和我的关系很好。",
   "Tā hé wǒ de guānxi hěn hǎo.",
   "Quan hệ giữa anh ấy và tôi rất tốt.",
   "他和我的關係很好。"
  ]
 },
 {
  "lesson": 1,
  "targets": [
   "support:客气"
  ],
  "row": [
   "你太客气了。",
   "Nǐ tài kèqi le.",
   "Bạn khách sáo quá.",
   "你太客氣了。"
  ]
 },
 {
  "lesson": 1,
  "targets": [
   "support:客气"
  ],
  "row": [
   "老师很客气。",
   "Lǎoshī hěn kèqi.",
   "Thầy/cô rất lịch sự.",
   "老師很客氣。"
  ]
 },
 {
  "lesson": 5,
  "targets": [
   "support:面条"
  ],
  "row": [
   "我会做面条。",
   "Wǒ huì zuò miàntiáo.",
   "Tôi biết làm mì.",
   "我會做麵條。"
  ]
 },
 {
  "lesson": 5,
  "targets": [
   "support:面条"
  ],
  "row": [
   "我喜欢吃面条。",
   "Wǒ xǐhuan chī miàntiáo.",
   "Tôi thích ăn mì.",
   "我喜歡吃麵條。"
  ]
 },
 {
  "lesson": 6,
  "targets": [
   "support:出租"
  ],
  "row": [
   "这辆车出租吗？",
   "Zhè liàng chē chūzū ma?",
   "Xe này có cho thuê không?",
   "這輛車出租嗎？"
  ]
 },
 {
  "lesson": 6,
  "targets": [
   "support:出租"
  ],
  "row": [
   "他出租房子。",
   "Tā chūzū fángzi.",
   "Anh ấy cho thuê nhà.",
   "他出租房子。"
  ]
 },
 {
  "lesson": 10,
  "targets": [
   "support:售货"
  ],
  "row": [
   "他在商店售货。",
   "Tā zài shāngdiàn shòuhuò.",
   "Anh ấy bán hàng ở cửa hàng.",
   "他在商店售貨。"
  ]
 },
 {
  "lesson": 10,
  "targets": [
   "support:售货"
  ],
  "row": [
   "她在这里售货。",
   "Tā zài zhèlǐ shòuhuò.",
   "Cô ấy bán hàng ở đây.",
   "她在這裡售貨。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "support:有点"
  ],
  "row": [
   "我有点累。",
   "Wǒ yǒudiǎn lèi.",
   "Tôi hơi mệt.",
   "我有點累。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "support:有点"
  ],
  "row": [
   "今天有点冷。",
   "Jīntiān yǒudiǎn lěng.",
   "Hôm nay hơi lạnh.",
   "今天有點冷。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "support:一点"
  ],
  "row": [
   "我想喝一点水。",
   "Wǒ xiǎng hē yìdiǎn shuǐ.",
   "Tôi muốn uống một ít nước.",
   "我想喝一點水。"
  ]
 },
 {
  "lesson": 12,
  "targets": [
   "support:一点"
  ],
  "row": [
   "请给我一点茶。",
   "Qǐng gěi wǒ yìdiǎn chá.",
   "Xin cho tôi một ít trà.",
   "請給我一點茶。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "support:服务"
  ],
  "row": [
   "服务员为客人服务。",
   "Fúwùyuán wèi kèrén fúwù.",
   "Nhân viên phục vụ khách.",
   "服務員為客人服務。"
  ]
 },
 {
  "lesson": 13,
  "targets": [
   "support:服务"
  ],
  "row": [
   "他为客人服务。",
   "Tā wèi kèrén fúwù.",
   "Anh ấy phục vụ khách.",
   "他為客人服務。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "support:好玩"
  ],
  "row": [
   "这个地方很好玩。",
   "Zhège dìfang hěn hǎowán.",
   "Chỗ này rất vui.",
   "這個地方很好玩。"
  ]
 },
 {
  "lesson": 15,
  "targets": [
   "support:好玩"
  ],
  "row": [
   "这里好玩吗？",
   "Zhèlǐ hǎowán ma?",
   "Ở đây có vui không?",
   "這裡好玩嗎？"
  ]
 }
];

// Append-only course order keeps existing numeric session IDs stable.
function mountCurriculum(data) {
 const byId=new Map(), slots=new Map(), extra=new Map();
 for(const c of hskCards){
  const k=cardId(c);
  if(!byId.has(k)||byId.get(k).support&&!c.support)byId.set(k,c);
 }
 for(const l of hskLessons)slots.set('hsk1/'+l.id,l.id);
 const lessons=data.lessons.map((l,i)=>{
  if(slots.has(l.id))throw Error('Duplicate lesson '+l.id);
  const id=hskLessons.length+i+1;
  slots.set(l.id,id);
  const first=l.practice.easy[0];
  return {...l,id,courseKey:l.id,course:l.id.split('/')[0],
   radicals:l.radicals??[],assembly:l.assembly??[],pairs:l.pairs??[],
   sentence:[first.text,first.pinyin,first.translation,first.traditional||first.text]};
 });
 for(const c of data.cards){
  if(byId.has(c.senseId)||!slots.has(c.lesson))throw Error('Invalid card '+c.senseId);
  const card={...c,hsk:true,courseKey:c.lesson,lesson:slots.get(c.lesson),alsoPractisedIn:[]};
  extra.set(c.senseId,card);
  byId.set(c.senseId,card);
 }
 const memberships=new Map();
 for(const l of lessons)for(const k of l.targets){
  const c=byId.get(k);
  if(!c||c.lesson>l.id)throw Error('Invalid target '+k);
  if(!memberships.has(c))memberships.set(c,new Set());
  memberships.get(c).add(l.id);
 }
 hskLessons.push(...lessons);
 hskCards.push(...extra.values());
 return {
  slot:key=>slots.get(key),
  card:key=>byId.get(key),
  key:n=>hskLessons[n-1]?.courseKey||(hskLessons[n-1]?'hsk1/'+n:undefined),
  includes:(card,ids)=>membershipMatch(card,ids),
  review:(key,skill)=>extra.get(key)?.review[skill],
  practice:(n,level)=>hskLessons[n-1]?.practice?.[level]??[]
 };
 function membershipMatch(card,ids){
  const set=memberships.get(card);
  return !!set && ids.some(id=>set.has(id));
 }
}
function curriculumMember(card,ids){
 return ids.includes(card.lesson)||curriculumRuntime.includes(card,ids);
}
// BEGIN compiled curriculum
curriculumRuntime=mountCurriculum({"version":1,"lessons":[],"cards":[]});
// END compiled curriculum
