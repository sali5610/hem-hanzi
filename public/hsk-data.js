const hskLessons=[{"id": 1, "title": "AI小语，你好！", "pinyin": "AI Xiǎoyǔ, nǐ hǎo!", "name": "Chào hỏi", "pages": "1–4", "pdfPages": "15–18", "radicals": ["人", "女", "子", "心"], "assembly": ["好", "们", "您"], "pairs": [["你", "们"]], "sentence": ["老师，您好！", "Lǎoshī, nín hǎo!", "Em chào thầy/cô!", "老師，您好！"]}, {"id": 2, "title": "我叫李文", "pinyin": "Wǒ jiào Lǐ Wén", "name": "Giới thiệu tên", "pages": "5–9", "pdfPages": "19–23", "radicals": ["口", "宀", "水"], "assembly": ["你", "叫", "名", "字"], "pairs": [["你", "什"], ["叫", "名"]], "sentence": ["请问，你叫什么名字？", "Qǐngwèn, nǐ jiào shénme míngzi?", "Xin hỏi, bạn tên là gì?", "請問，你叫什麼名字？"]}, {"id": 3, "title": "我是中国人", "pinyin": "Wǒ shì Zhōngguó rén", "name": "Quốc tịch & người thân", "pages": "10–16", "pdfPages": "24–30", "radicals": ["言", "囗", "木"], "assembly": ["忙", "想", "她", "吗"], "pairs": [["忙", "想"], ["吗", "哪"]], "sentence": ["我很想你们。", "Wǒ hěn xiǎng nǐmen.", "Tôi rất nhớ các bạn.", "我很想你們。"]}];
const hskCards=[{"h": "你好", "p": "nǐ hǎo", "m": "xin chào", "pos": "Cụm giao tiếp", "category": "grammar", "bg": "#dededc", "traditional": "你好", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "大家", "p": "dàjiā", "m": "mọi người", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "大家", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "好", "p": "hǎo", "m": "tốt; khỏe", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "好", "lesson": 1, "hsk": true, "kind": "character", "proper": false, "family": "女"}, {"h": "学生", "p": "xuéshēng", "m": "học sinh", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "學生", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "们", "p": "men", "m": "hậu tố số nhiều", "pos": "Hậu tố", "category": "grammar", "bg": "#dededc", "traditional": "們", "lesson": 1, "hsk": true, "kind": "character", "proper": false, "family": "人"}, {"h": "老师", "p": "lǎoshī", "m": "thầy; cô giáo", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "老師", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "您", "p": "nín", "m": "ngài; ông; bà; thầy/cô (kính ngữ)", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "您", "lesson": 1, "hsk": true, "kind": "character", "proper": false, "family": "心"}, {"h": "你们", "p": "nǐmen", "m": "các bạn", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "你們", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "谢谢", "p": "xièxie", "m": "cảm ơn", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "謝謝", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "不客气", "p": "bú kèqi", "m": "không có gì", "pos": "Cụm giao tiếp", "category": "grammar", "bg": "#dededc", "traditional": "不客氣", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "同学", "p": "tóngxué", "m": "bạn học", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "同學", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "再见", "p": "zàijiàn", "m": "tạm biệt", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "再見", "lesson": 1, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "请问", "p": "qǐngwèn", "m": "xin hỏi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "請問", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "你", "p": "nǐ", "m": "bạn", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "你", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": "人"}, {"h": "叫", "p": "jiào", "m": "gọi; tên là", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "叫", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "什么", "p": "shénme", "m": "gì; cái gì", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "什麼", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "名字", "p": "míngzi", "m": "tên", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "名字", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "我", "p": "wǒ", "m": "tôi", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "我", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "不", "p": "bù", "m": "không", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "不", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "是", "p": "shì", "m": "là", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "是", "lesson": 2, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "对不起", "p": "duìbuqǐ", "m": "xin lỗi", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "對不起", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "没关系", "p": "méi guānxi", "m": "không sao", "pos": "Cụm giao tiếp", "category": "grammar", "bg": "#dededc", "traditional": "沒關係", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "没事", "p": "méishì", "m": "không sao; không có việc gì", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "沒事", "lesson": 2, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "人", "p": "rén", "m": "người", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "人", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "人"}, {"h": "的", "p": "de", "m": "trợ từ chỉ quan hệ sở hữu/bổ nghĩa", "pos": "Trợ từ", "category": "grammar", "bg": "#dededc", "traditional": "的", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "这", "p": "zhè", "m": "đây; này", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "這", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "谁", "p": "shéi / shuí", "m": "ai", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "誰", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "言"}, {"h": "女朋友", "p": "nǚpéngyou", "m": "bạn gái", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "女朋友", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "哪", "p": "nǎ", "m": "nào", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "哪", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "国", "p": "guó", "m": "nước; quốc gia", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "國", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "囗"}, {"h": "她", "p": "tā", "m": "cô ấy", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "她", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "女"}, {"h": "喂", "p": "wèi", "m": "a lô; này", "pos": "Thán từ", "category": "grammar", "bg": "#dededc", "traditional": "喂", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "姐姐", "p": "jiějie", "m": "chị gái", "pos": "Danh từ", "category": "people", "bg": "#f4b6c3", "traditional": "姐姐", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "工作", "p": "gōngzuò", "m": "công việc", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "工作", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "还", "image": "u8fd8-arrow", "p": "hái", "m": "vẫn; còn", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "還", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "忙", "p": "máng", "m": "bận", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "忙", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "心"}, {"h": "吗", "p": "ma", "m": "trợ từ nghi vấn", "pos": "Trợ từ", "category": "grammar", "bg": "#dededc", "traditional": "嗎", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "口"}, {"h": "对", "p": "duì", "m": "đúng", "pos": "Tính từ", "category": "adjective", "bg": "#ddd0f0", "traditional": "對", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "太", "p": "tài", "m": "quá", "pos": "Phó từ", "category": "grammar", "bg": "#dededc", "traditional": "太", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": ""}, {"h": "我们", "p": "wǒmen", "m": "chúng tôi; chúng ta", "pos": "Đại từ", "category": "people", "bg": "#f4b6c3", "traditional": "我們", "lesson": 3, "hsk": true, "kind": "word", "proper": false, "family": ""}, {"h": "想", "p": "xiǎng", "m": "nhớ", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "想", "lesson": 3, "hsk": true, "kind": "character", "proper": false, "family": "心"}, {"h": "中国", "p": "Zhōngguó", "m": "Trung Quốc", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "中國", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "法国", "p": "Fǎguó", "m": "Pháp", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "法國", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "中文", "p": "Zhōngwén", "m": "tiếng Trung", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "中文", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "泰国", "p": "Tàiguó", "m": "Thái Lan", "pos": "Danh từ riêng", "category": "noun", "bg": "#fae4e7", "traditional": "泰國", "lesson": 3, "hsk": true, "kind": "word", "proper": true, "family": ""}, {"h": "女", "p": "nǚ", "m": "nữ", "lesson": 1, "traditional": "女", "family": "女", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "子", "p": "zǐ", "m": "con; trẻ", "lesson": 1, "traditional": "子", "family": "子", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "心", "p": "xīn", "m": "tim; lòng", "lesson": 1, "traditional": "心", "family": "心", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "什", "p": "shén", "m": "thành phần trong 什么 (gì)", "lesson": 2, "traditional": "什", "family": "人", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "名", "p": "míng", "m": "tên", "lesson": 2, "traditional": "名", "family": "口", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "字", "p": "zì", "m": "chữ", "lesson": 2, "traditional": "字", "family": "子", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "宀", "p": "mián", "m": "mái nhà", "lesson": 2, "traditional": "宀", "family": "宀", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "口", "p": "kǒu", "m": "miệng", "lesson": 2, "traditional": "口", "family": "口", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "水", "p": "shuǐ", "m": "nước", "lesson": 2, "traditional": "水", "family": "水", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "言", "p": "yán", "m": "lời nói", "lesson": 3, "traditional": "言", "family": "言", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "囗", "p": "wéi", "m": "vây quanh", "lesson": 3, "traditional": "囗", "family": "囗", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "木", "p": "mù", "m": "cây; gỗ", "lesson": 3, "traditional": "木", "family": "木", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "学", "p": "xué", "m": "học", "lesson": 1, "family": "子", "traditional": "學", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "家", "p": "jiā", "m": "nhà", "lesson": 1, "family": "宀", "traditional": "家", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "没", "p": "méi", "m": "không", "lesson": 2, "family": "水", "traditional": "沒", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}, {"h": "相", "p": "xiàng", "m": "nhìn; quan sát", "lesson": 3, "family": "木", "traditional": "相", "hsk": true, "support": true, "pos": "Thành phần chữ", "category": "grammar", "bg": "#dededc", "kind": "character"}];

hskLessons.push(
{"id": 4, "patterns": [["有 + số lượng + danh từ", "我有两个孩子。", "Wǒ yǒu liǎng ge háizi.", "Tôi có hai đứa con. Dùng 没有 khi nói mình không có."], ["几口人 · đếm người trong nhà", "你家有几口人？", "Nǐ jiā yǒu jǐ kǒu rén?", "Nhà bạn có mấy người? 口 ở đây là lượng từ dành cho thành viên gia đình."], ["多大 · hỏi tuổi", "你女儿多大？", "Nǐ nǚ’ér duō dà?", "Con gái bạn bao nhiêu tuổi? Có thể đáp 她五岁 — Bé năm tuổi."]], "title": "我有两个孩子", "pinyin": "Wǒ yǒu liǎng ge háizi", "name": "Gia đình và tuổi", "pages": "18–26", "pdfPages": "32–40", "radicals": ["人", "口", "女"], "assembly": ["他", "妈", "妹"], "pairs": [["妈", "妹"]], "sentence": ["我家有四口人。", "Wǒ jiā yǒu sì kǒu rén.", "Nhà tôi có bốn người.", "我家有四口人。"]},
{"id": 5, "patterns": [["Thứ tự ngày tháng", "今天五月三号。", "Jīntiān wǔ yuè sān hào.", "Hôm nay là ngày 3 tháng 5. Tiếng Trung đặt tháng trước ngày."], ["星期几 · hỏi thứ", "今天星期几？", "Jīntiān xīngqī jǐ?", "Hôm nay là thứ mấy? 星期一 là thứ Hai. 星期日 và 星期天 đều là Chủ nhật."], ["会 + động từ · kỹ năng đã học", "我会做饭。", "Wǒ huì zuò fàn.", "Tôi biết nấu ăn. Đổi 会 thành 不会 để nói mình chưa biết làm."]], "title": "今天我休息", "pinyin": "Jīntiān wǒ xiūxi", "name": "Ngày tháng và sinh hoạt", "pages": "27–34", "pdfPages": "41–48", "radicals": ["人", "日", "木"], "assembly": ["休", "做"], "pairs": [["休", "做"]], "sentence": ["我会做饭。", "Wǒ huì zuò fàn.", "Tôi biết nấu ăn.", "我會做飯。"]},
{"id": 6, "patterns": [["手机号 · đọc từng chữ số", "你的手机号是多少？", "Nǐ de shǒujīhào shì duōshao?", "Số di động của bạn là bao nhiêu? Khi đọc số điện thoại, số 1 thường đọc là yāo."], ["想 + động từ · nói điều muốn làm", "我想买牛奶。", "Wǒ xiǎng mǎi niúnǎi.", "Tôi muốn mua sữa bò. Sau 想 là hành động dự định làm."], ["去 + địa điểm + hành động", "我去超市买东西。", "Wǒ qù chāoshì mǎi dōngxi.", "Tôi đi siêu thị mua đồ. Hành động thứ hai cho biết mục đích của chuyến đi."], ["怎么去 · hỏi cách đi", "我们怎么去？", "Wǒmen zěnme qù?", "Tụi mình đi bằng cách nào? Có thể đáp 坐出租车去 — Đi bằng taxi."]], "title": "你的手机号是多少？", "pinyin": "Nǐ de shǒujīhào shì duōshao?", "name": "Số điện thoại, mua sắm và đi lại", "pages": "35–43", "pdfPages": "49–57", "radicals": ["口", "女", "子"], "assembly": ["吃", "奶"], "pairs": [["吃", "哪"]], "sentence": ["我想去超市买牛奶。", "Wǒ xiǎng qù chāoshì mǎi niúnǎi.", "Tôi muốn đi siêu thị mua sữa.", "我想去超市買牛奶。"]}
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
{"h": "号", "p": "hào", "m": "ngày (trong tháng)", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "號", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-53f7"},
{"h": "月", "p": "yuè", "m": "tháng", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "月", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-6708"},
{"h": "日", "p": "rì", "m": "ngày (trong cách ghi ngày tháng)", "pos": "Danh từ thời gian", "category": "time", "bg": "#dceef8", "traditional": "日", "lesson": 5, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l5-65e5", "senseId": "日-5"},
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
{"id": 7, "title": "我晚上六点半下班", "pinyin": "Wǒ wǎnshang liù diǎn bàn xiàbān", "name": "Giờ giấc và lịch sinh hoạt", "pages": "45–53", "pdfPages": "59–67", "radicals": ["口", "言", "宀"], "assembly": ["吧", "呢", "课"], "pairs": [["吧", "呢"]], "sentence": ["我们下午三点见吧！", "Wǒmen xiàwǔ sān diǎn jiàn ba!", "Ba giờ chiều mình gặp nhau nha!", "我們下午三點見吧！"], "patterns": [["几点 · hỏi mấy giờ", "现在几点？", "Xiànzài jǐ diǎn?", "Bây giờ là mấy giờ?"], ["点半 · giờ rưỡi", "我们十点半下课。", "Wǒmen shí diǎn bàn xiàkè.", "Tụi tôi tan học lúc mười giờ rưỡi."], ["吧 · rủ nhau làm gì", "我们下午三点见吧！", "Wǒmen xiàwǔ sān diǎn jiàn ba!", "Ba giờ chiều mình gặp nhau nha!"], ["Khoảng thời gian + 后", "十分钟后见！", "Shí fēnzhōng hòu jiàn!", "Mười phút nữa gặp nha!"]]},
{"id": 8, "name": "Vị trí, nơi làm việc và hẹn gặp", "title": "我爸爸也在医院工作", "pinyin": "Wǒ bàba yě zài yīyuàn gōngzuò", "pages": "54–60", "pdfPages": "68–74", "radicals": ["口", "水", "木"], "assembly": ["校", "漂"], "pairs": [["校", "桌"]], "sentence": ["我爸爸也在医院工作。", "Wǒ bàba yě zài yīyuàn gōngzuò.", "Ba tôi cũng làm việc ở bệnh viện.", "我爸爸也在醫院工作。"], "patterns": [["Danh từ + 外 / 下 / 前", "房间外有一只小猫。", "Fángjiān wài yǒu yì zhī xiǎo māo.", "Có một con mèo nhỏ ở ngoài phòng. Đặt từ chỉ vị trí ngay sau vật làm mốc."], ["没 + động từ", "我没看见桌子下的小猫。", "Wǒ méi kànjiàn zhuōzi xià de xiǎo māo.", "Tôi chưa thấy con mèo nhỏ dưới bàn. 没 đặt trước 看见 để phủ định việc đã nhìn thấy."], ["在 + nơi chốn + động từ", "我在学校吃午饭。", "Wǒ zài xuéxiào chī wǔfàn.", "Tôi ăn trưa ở trường. Cụm 在学校 đứng trước hành động 吃午饭."], ["能 + động từ", "你下午两点能到吗？", "Nǐ xiàwǔ liǎng diǎn néng dào ma?", "Hai giờ chiều bạn đến được không? 能到 hỏi liệu người nghe có thể tới vào thời điểm đó."]]},
{"id": 9, "title": "我明天上午在学校学习", "pinyin": "Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí", "name": "Vị trí, học tập và giải trí", "pages": "61–69", "pdfPages": "75–83", "radicals": ["口", "木", "人"], "assembly": ["唱", "和", "做"], "pairs": [["唱", "和"]], "sentence": ["我明天上午在学校学习。", "Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.", "Sáng mai tôi học ở trường.", "我明天上午在學校學習。"], "patterns": [["Vị trí + 有 + sự vật", "椅子上有两本书。", "Yǐzi shang yǒu liǎng běn shū.", "Trên ghế có hai quyển sách."], ["第 + số · nói thứ tự", "那是我的第三本书。", "Nà shì wǒ de dì-sān běn shū.", "Đó là quyển sách thứ ba của tôi."], ["和 + người · cùng ai làm gì", "明天我和朋友在学校学习。", "Míngtiān wǒ hé péngyou zài xuéxiào xuéxí.", "Ngày mai tôi học cùng bạn ở trường."], ["的 · mô tả một danh từ", "你唱的歌很好听。", "Nǐ chàng de gē hěn hǎotīng.", "Bài bạn hát nghe rất hay."]]}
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
{"h": "呢", "p": "ne", "m": "đấy (cuối câu, nhấn mạnh việc đang diễn ra)", "pos": "Trợ từ ngữ khí", "category": "grammar", "bg": "#dededc", "traditional": "呢", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "口", "image": "context-class-ongoing", "senseId": "呢-7", "example": "她在上课呢。", "exampleWord": "上课呢"},
{"h": "半", "p": "bàn", "m": "một nửa; rưỡi", "pos": "Số từ", "category": "number", "bg": "#317455", "traditional": "半", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-534a", "senseId": "半-7", "example": "我们十点半下课。"},
{"h": "下课", "p": "xiàkè", "m": "tan học; hết tiết", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "下課", "lesson": 7, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l7-4e0b-8bfe", "senseId": "下课-7", "example": "我们十点半下课。"},
{"h": "在", "p": "zài", "m": "ở; có mặt tại", "pos": "Động từ", "category": "verb", "bg": "#f8e7ad", "traditional": "在", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-at-home", "senseId": "在-7", "example": "我在家里。", "exampleWord": "在家里"},
{"h": "家", "p": "jiā", "m": "nhà; chỗ ở", "pos": "Danh từ", "category": "noun", "bg": "#fae4e7", "traditional": "家", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "宀", "image": "l7-5bb6", "senseId": "家-7", "example": "我在家里。"},
{"h": "里", "p": "li / lǐ", "m": "bên trong", "pos": "Danh từ phương vị", "category": "noun", "bg": "#fae4e7", "traditional": "裡", "lesson": 7, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l7-91cc", "senseId": "里-7", "example": "我在家里。"},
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
{"h": "边", "p": "bian / biān", "m": "mép, cạnh; đứng sau danh từ để chỉ vị trí", "pos": "Hậu tố / danh từ", "category": "grammar", "bg": "#dededc", "traditional": "邊", "lesson": 9, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "context-table-edge", "senseId": "边-9", "example": "苹果在桌子边。", "exampleWord": "桌子边"},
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
{"id": 10, "title": "这儿的苹果真便宜！", "pinyin": "Zhèr de píngguǒ zhēn piányi!", "name": "Mua sắm, hỏi giá và chọn quần áo", "pages": "70–77", "pdfPages": "84–91", "radicals": ["木", "人", "女"], "assembly": ["杯", "件", "男"], "pairs": [["杯", "样"]], "sentence": ["这儿的苹果真便宜！", "Zhèr de píngguǒ zhēn piányi!", "Táo ở đây rẻ thiệt!", "這兒的蘋果真便宜！"], "patterns": [["多少钱？ · hỏi giá", "这个杯子多少钱？", "Zhège bēizi duōshao qián?", "Cái ly này bao nhiêu tiền? Đặt 多少钱 ngay sau món hàng."], ["Số lượng + đơn vị + danh từ", "我要两斤苹果。", "Wǒ yào liǎng jīn píngguǒ.", "Tôi muốn mua hai cân táo. Đơn vị 斤 đứng giữa số lượng và 苹果."], ["这些 / 那些 + danh từ", "那些衣服很贵。", "Nàxiē yīfu hěn guì.", "Mấy bộ quần áo kia mắc lắm. 那些 chỉ một nhóm ở xa, 这些 chỉ một nhóm ở gần."], ["Danh từ + 很 + tính từ", "水果很便宜。", "Shuǐguǒ hěn piányi.", "Trái cây rẻ. Tính từ có thể làm vị ngữ trực tiếp với 很."], ["怎么样？ · hỏi ý kiến", "这件衣服怎么样？", "Zhè jiàn yīfu zěnmeyàng?", "Cái áo này thế nào? Đặt 怎么样 cuối câu để hỏi nhận xét."]]},
{"id": 11, "name": "Đang làm gì và định làm gì", "title": "我读大学呢", "pinyin": "Wǒ dú dàxué ne", "pages": "78–85", "pdfPages": "92–99", "radicals": ["言", "口", "子"], "assembly": ["找", "说"], "pairs": [["读", "说"]], "sentence": ["我读大学呢。", "Wǒ dú dàxué ne.", "Tôi đang học đại học.", "我讀大學呢。"], "patterns": [["Hỏi hai khả năng với V 不 V", "你知不知道那家饭店在哪里？", "Nǐ zhī bu zhīdào nà jiā fàndiàn zài nǎlǐ?", "Bạn có biết nhà hàng đó ở đâu không? Với 知道, có thể rút 知道不知道 thành 知不知道."], ["在 / 正在 + hành động (+ 呢)", "我在开车呢。", "Wǒ zài kāichē ne.", "Tôi đang lái xe. Ở đây 在 đứng trước 开车 để báo hành động đang diễn ra."], ["Chỉ dùng 呢 sau hành động", "我读大学呢。", "Wǒ dú dàxué ne.", "Tôi đang học đại học. Khi ngữ cảnh rõ, có thể dùng động từ cùng 呢 để nói về việc đang diễn ra."], ["要 + động từ · nói dự định", "我今天要去饭店。", "Wǒ jīntiān yào qù fàndiàn.", "Hôm nay tôi định đi nhà hàng. 要 đứng ngay trước việc mình định làm."]]},
{"id": 12, "title": "昨天下雪了", "pinyin": "Zuótiān xià xuě le", "name": "Thời tiết và sức khỏe", "pages": "86–94", "pdfPages": "100–108", "radicals": ["雨", "口", "囗"], "assembly": ["喝", "冷"], "pairs": [["雨", "雪"]], "sentence": ["昨天下雪了。", "Zuótiān xià xuě le.", "Hôm qua trời có tuyết rơi.", "昨天下雪了。"], "patterns": [["…了", "天冷了。", "Tiān lěng le.", "Trời trở lạnh rồi. Đặt 了 cuối câu để báo một tình hình mới."], ["太 + tính từ + 了", "这杯水太热了！", "Zhè bēi shuǐ tài rè le!", "Ly nước này nóng quá! Cảm thán về mức độ cao của một tính chất."], ["Câu chỉ hiện tượng", "下雨了！", "Xià yǔ le!", "Trời bắt đầu mưa rồi! Khi nói về thời tiết, có thể bắt đầu ngay bằng 下雨 hoặc 下雪."]]}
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
function practisedIn(card, ids) {
 return ids.includes(card.lesson) || card.alsoPractisedIn?.some(n => ids.includes(n));
}
hskLessons.push(
{"id": 13, "title": "请给我一杯茶", "pinyin": "Qǐng gěi wǒ yì bēi chá", "name": "Gọi món, mời và xin phép", "pages": "95–102", "pdfPages": "109–116", "radicals": ["言", "口", "木"], "assembly": ["请", "给", "杯"], "pairs": [["请", "话"]], "sentence": ["请给我一杯茶。", "Qǐng gěi wǒ yì bēi chá.", "Cho tôi một tách trà nhé.", "請給我一杯茶。"], "patterns": [["可以 + động từ + 吗？ · xin phép", "我可以坐这儿吗？", "Wǒ kěyǐ zuò zhèr ma?", "Tôi ngồi đây được không? Đặt 可以 trước hành động muốn xin phép."], ["Động từ + 一下 · làm thử, làm một chút", "我想看一下。", "Wǒ xiǎng kàn yíxià.", "Tôi muốn xem thử một chút. 一下 đặt sau 看."], ["给 + người nhận + món đồ", "请给我一杯茶。", "Qǐng gěi wǒ yì bēi chá.", "Cho tôi một tách trà nhé. Sau 给 là người nhận 我, rồi đến 一杯茶."], ["问 + người được hỏi + câu hỏi", "我想问你一个问题。", "Wǒ xiǎng wèn nǐ yí ge wèntí.", "Tôi muốn hỏi bạn một câu. Người được hỏi đứng ngay sau 问."]]},
{"id": 14, "name": "Việc đã làm và chuyện đến trường", "title": "我看了一个电影", "pinyin": "Wǒ kàn le yí ge diànyǐng", "pages": "103–111", "pdfPages": "117–125", "radicals": ["口", "言", "日"], "assembly": ["听", "晚"], "pairs": [["说", "话"]], "sentence": ["我看了一个电影。", "Wǒ kàn le yí ge diànyǐng.", "Tôi đã xem một bộ phim.", "我看了一個電影。"], "patterns": [["Động từ + 了 + tân ngữ", "我看了一个电影。", "Wǒ kàn le yí ge diànyǐng.", "Tôi đã xem một bộ phim. 了 ngay sau 看 đánh dấu việc xem đã diễn ra trọn vẹn."], ["Từ ly hợp · 了 chen vào giữa", "我下午上了两节课。", "Wǒ xiàwǔ shàng le liǎng jié kè.", "Tôi học hai tiết chiều nay. 上课 tách thành 上 + 了两节 + 课."], ["Nhóm người + 都 + vị ngữ", "我和姐姐都会写汉字。", "Wǒ hé jiějie dōu huì xiě Hànzì.", "Tôi và chị đều biết viết chữ Hán. Đặt nhóm người trước 都 và điều đúng với cả nhóm sau 都."], ["有的……有的……", "有的在看书，有的在听歌。", "Yǒude zài kàn shū, yǒude zài tīng gē.", "Có người đang đọc sách, có người đang nghe nhạc. Hai cụm 有的 chia nhóm đang nói tới thành các phần."]]},
{"id": 15, "title": "大兴机场见！", "pinyin": "Dàxīng Jīchǎng jiàn!", "name": "Du lịch và hẹn đón ở sân bay", "pages": "112–121", "pdfPages": "126–135", "radicals": ["人", "日", "木"], "assembly": ["住", "早"], "pairs": [["住", "他"]], "sentence": ["大兴机场见！", "Dàxīng Jīchǎng jiàn!", "Hẹn gặp ở sân bay Đại Hưng!", "大興機場見！"], "patterns": [["…, 也 + động từ…", "我爱吃包子，也爱吃饺子。", "Wǒ ài chī bāozi, yě ài chī jiǎozi.", "Tôi thích ăn bánh bao, cũng thích ăn sủi cảo. 也 đứng trước động từ ở vế sau để thêm một ý song song."], ["…, 还 + động từ…", "我姐姐会说中文，还会写汉字。", "Wǒ jiějie huì shuō Zhōngwén, hái huì xiě Hànzì.", "Chị tôi nói được tiếng Trung, còn viết được chữ Hán nữa. 还 đứng trước động từ ở vế sau, thêm ý “còn… nữa”."]]}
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
{"h": "杯", "p": "bēi", "m": "cốc; ly (đếm đồ uống theo cốc)", "pos": "Lượng từ khi đếm theo cốc; danh từ khi chỉ cái cốc", "category": "measure", "bg": "#dcebbd", "traditional": "杯", "lesson": 13, "hsk": true, "kind": "character", "proper": false, "family": "木", "image": "l13-676f", "senseId": "杯-13", "example": "我喝了一杯牛奶。"},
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
{"h": "有些", "p": "yǒuxiē", "m": "một số (người hoặc vật)", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "有些", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-6709-4e9b", "senseId": "有些-14", "example": "有些同学在看书，有的在写字。"},
{"h": "有的", "p": "yǒude", "m": "có người, có cái (trong một nhóm)", "pos": "Đại từ chỉ định", "category": "people", "bg": "#f4b6c3", "traditional": "有的", "lesson": 14, "hsk": true, "kind": "word", "proper": false, "family": "", "image": "l14-6709-7684", "senseId": "有的-14", "example": "有些同学在看书，有的在写字。"},
{"h": "了", "p": "le", "m": "đánh dấu hành động đã hoàn tất", "pos": "Trợ từ động thái", "category": "grammar", "bg": "#dededc", "traditional": "了", "lesson": 14, "hsk": true, "kind": "character", "proper": false, "family": "", "image": "l14-4e86-arrow", "senseId": "了-14", "example": "我洗了碗。", "exampleWord": "洗了碗"},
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
Object.assign(lessonReadings, {"13": {"可": ["kě", "có thể; được"], "以": ["yǐ", "dùng; nhờ vào; trong 可以 cả từ có nghĩa “có thể”"], "问": ["wèn", "hỏi", "問"], "题": ["tí", "đề; câu hỏi", "題"], "打": ["dǎ", "thực hiện cuộc gọi trong 打电话"], "电": ["diàn", "điện", "電"], "话": ["huà", "lời nói", "話"], "一": ["yī", "một"], "下": ["xià", "lần, lượt (trong 一下)", "下", "part-4e0b-once"], "服": ["fú", "phục vụ (trong 服务)", "服", "part-670d-serve"], "务": ["wù", "việc; nhiệm vụ", "務"], "员": ["yuán", "nhân viên; thành viên", "員"], "女": ["nǚ", "nữ"], "士": ["shì", "người; dùng trong danh xưng lịch sự như 女士"], "早": ["zǎo", "sớm; buổi sáng"], "饭": ["fàn", "cơm; bữa ăn", "飯"], "这": ["zhè", "này", "這"], "个": ["gè", "lượng từ chung; đọc nhẹ ge trong 这个", "個"], "面": ["miàn", "bột mì", "麵", "part-9762-flour"], "包": ["bāo", "gói; thành phần trong 面包 (bánh mì)"], "鸡": ["jī", "gà", "雞"], "蛋": ["dàn", "trứng"], "先": ["xiān", "trước; đầu tiên"], "生": ["shēng", "sinh; đọc nhẹ sheng trong danh xưng 先生"], "半": ["bàn", "nửa"]}, "14": {"火": ["huǒ", "lửa"], "车": ["chē", "xe", "車"], "中": ["zhōng", "giữa; trung"], "午": ["wǔ", "buổi trưa"], "有": ["yǒu", "có"], "些": ["xiē", "một số, một ít"], "的": ["de", "thay cho người hoặc vật vừa nhắc trong 有的"], "听": ["tīng", "nghe", "聽"], "见": ["jiàn", "gặp, thấy; nghe được trong 听见", "見", "part-89c1-hear"], "不": ["bù", "không"], "要": ["yào", "muốn; trong 不要 dùng để bảo đừng làm"], "说": ["shuō", "nói", "說"], "话": ["huà", "lời nói", "話"], "哪": ["nǎ", "nào"], "汉": ["hàn", "Hán, thuộc về người Hán", "漢"], "语": ["yǔ", "ngôn ngữ", "語"], "字": ["zì", "chữ"], "明": ["míng", "kế tiếp trong 明年", "明", "part-660e-next"], "年": ["nián", "năm"], "学": ["xué", "học", "學"], "小": ["xiǎo", "nhỏ; tiểu"], "生": ["shēng", "người học trong 学生", "生", "part-751f-student"], "上": ["shàng", "lên; đi học trong 上学"], "他": ["tā", "anh ấy, ông ấy"], "她": ["tā", "cô ấy, bà ấy"], "它": ["tā", "nó (vật hoặc con vật)"], "们": ["men", "hậu tố chỉ số nhiều", "們"]}, "15": {"哪": ["nǎ", "nào"], "个": ["gè", "lượng từ chung", "個"], "去": ["qù", "đi; đã qua trong 去年", "去", "part-53bb-past"], "年": ["nián", "năm"], "男": ["nán", "nam; đàn ông"], "朋": ["péng", "bạn"], "友": ["yǒu", "bạn"], "好": ["hǎo", "tốt; hay"], "玩": ["wán", "chơi"], "儿": ["ér", "con; âm đuôi -r trong 好玩儿", "兒"], "西": ["xī", "phía tây"], "安": ["ān", "bình yên"], "北": ["běi", "phía bắc"], "京": ["jīng", "kinh đô"], "飞": ["fēi", "bay", "飛"], "机": ["jī", "máy", "機"], "小": ["xiǎo", "nhỏ"], "时": ["shí", "thời gian", "時"], "家": ["jiā", "nhà; gia đình"], "人": ["rén", "người"], "间": ["jiān", "khoảng; khoảng cách", "間", "part-95f4-interval"], "场": ["chǎng", "nơi; bãi", "場"], "大": ["dà", "lớn"], "兴": ["xīng", "hưng thịnh; phát triển", "興"]}});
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
  大:['to, lớn','大家','u5927-5bb6'],
  家:['nhà, gia đình','大家','u5927-5bb6'],
  生:['người học','学生','u5b66-751f'],
  老:['tiếng gọi kính trọng','老师','u8001-5e08'],
  气:['hơi, khí','不客气','u4e0d-5ba2-6c14'],
  再:['lại, lần sau','再见','u518d-89c1']
 },
 2:{
  什:['học cùng 么: 什么 nghĩa là “cái gì?”','什么','u4ec0-4e48'],
  么:['ghép với 什 để hỏi “cái gì?”','什么','u4ec0-4e48'],
  对:['đối diện, hướng về phía nhau','对不起','u5bf9-4e0d-8d77'],
  起:['đứng dậy, trỗi lên','对不起','u5bf9-4e0d-8d77'],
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
  好:['dễ chịu khi nhìn, đẹp','好看','l5-597d-770b'],
  看:['nhìn','好看','l5-597d-770b']
 },
 6:{
  儿:['đuôi uốn lưỡi -r','哪儿','l6-54ea-513f'],
  东:['ghép với 西 (xi đọc nhẹ): đồ đạc, vật dụng','东西','l6-4e1c-897f'],
  西:['đọc nhẹ xi khi 东西 có nghĩa “đồ đạc”','东西','l6-4e1c-897f'],
  机:['máy, thiết bị','手机','l6-624b-673a'],
  子:['hậu tố danh từ, đọc nhẹ zi','包子','l6-5305-5b50'],
  好:['ngon, dễ ăn','好吃','l6-597d-5403'],
  么:['ghép với 怎 để hỏi cách làm: “làm thế nào?”','怎么','l6-600e-4e48'],
  安:['yên ổn, bình an; 西安 là tên thành phố Tây An','西安饭店','l6-897f-5b89-996d-5e97']
 },
 7:{
  现:['hiện tại, ngay lúc này','现在','l7-73b0-5728'],
  上:['phần trước trong một khoảng thời gian','上午','l7-4e0a-5348'],
  下:['phần sau trong một khoảng thời gian','下午','l7-4e0b-5348'],
  影:['hình ảnh','电影院','l7-7535-5f71'],
  院:['cơ sở, nơi chốn','电影院','l7-7535-5f71-9662']
 },
 8:{
  见:['thấy, nhận ra bằng mắt','看见','context-see-cat'],
  看:['nhìn','看见','context-see-cat'],
  子:['hậu tố danh từ, đọc nhẹ zi','桌子','l8-684c-5b50'],
  漂:['đọc piào khi ghép với 亮 thành “xinh đẹp”','漂亮','l8-6f02-4eae'],
  亮:['sáng; trong 漂亮 đọc nhẹ liang, cả từ nghĩa là “đẹp”','漂亮','l8-6f02-4eae'],
  生:['医生 chỉ người khám và chữa bệnh: bác sĩ','医生','l8-533b-751f']
 },
 9:{
  子:['hậu tố danh từ, đọc nhẹ zi','椅子','l9-6905-5b50'],
  白:['chỉ phần ban ngày','白天','l9-767d-5929'],
  好:['hay, dễ nghe','好听','l9-597d-542c']
 },
 10:{
  苹:['ghép với 果 thành 苹果: quả táo','苹果','l10-82f9-679c'],
  子:['hậu tố danh từ, đọc nhẹ zi','杯子','l10-676f-5b50'],
  儿:['đuôi uốn lưỡi -r','这儿','l10-8fd9-513f'],
  便:['đọc pián trong 便宜: giá rẻ, ít tốn tiền','便宜','l10-4fbf-5b9c'],
  宜:['thích hợp, vừa vặn; trong 便宜 đọc nhẹ yi, cả từ nghĩa là “rẻ”','便宜','l10-4fbf-5b9c'],
  么:['怎么样 dùng để hỏi ý kiến: “thấy thế nào?”','怎么样','l10-600e-4e48-6837']
 },
 11:{
  生:['người học','大学生','l11-5927-5b66-751f'],
  道:['đường, lối đi; 知道 nghĩa là “biết”','知道','l11-77e5-9053'],
  正:['đúng lúc, ngay lúc việc diễn ra','正在','zhengzai-braiding'],
  开:['lái, điều khiển xe','开车','l11-5f00-8f66'],
  里:['chữ chỉ nơi chốn','那里','l11-90a3-91cc']
 },
 12:{
  里:['chữ chỉ nơi chốn','这里','l12-8fd9-91cc'],
  点:['một chút, mức độ nhẹ','有点儿','l12-6709-70b9-513f'],
  儿:['đuôi uốn lưỡi -r','有点儿','l12-6709-70b9-513f'],
  得:['đọc nhẹ de trong 觉得: cảm thấy, cho rằng','觉得','l12-89c9-5f97'],
  生:['phát sinh, bắt đầu mắc bệnh','生病','l12-751f-75c5']
 },
 13:{
  以:['ghép với 可 thành 可以: có thể, được phép','可以','l13-53ef-4ee5'],
  包:['gói, bọc; 面包 nghĩa là “bánh mì”','面包','l13-9762-5305'],
  先:['trước, trước tiên; 先生 là cách gọi “ông, ngài”','先生','l13-5148-751f'],
  生:['先生 dùng để gọi một người đàn ông một cách lịch sự','先生','l13-5148-751f'],
  鸡:['gà, chỉ loại trứng','鸡蛋','l13-9e21-86cb']
 },
 14:{
  火:['lửa, gợi đầu máy hơi nước','火车','l14-706b-8f66'],
  车:['xe, phương tiện','火车','l14-706b-8f66'],
  中:['giữa ngày','中午','l14-4e2d-5348'],
  见:['nhận ra bằng tai','听见','part-89c1-hear']
 },
 15:{
  好:['hay, thú vị khi chơi','好玩儿','l15-597d-73a9-513f'],
  儿:['đuôi uốn lưỡi -r','好玩儿','l15-597d-73a9-513f'],
  西:['phía tây; 西安 là tên thành phố Tây An','西安','l15-897f-5b89'],
  安:['bình an; 西安 là tên thành phố Tây An','西安','l15-897f-5b89'],
  飞:['bay','飞机','l15-98de-673a'],
  机:['máy, thiết bị','飞机','l15-98de-673a'],
  小:['nhỏ, bé; 小时 là đơn vị giờ','小时','l15-5c0f-65f6'],
  家:['nhà, gia đình','家人','family-household'],
  大:['to, lớn; 大兴 là địa danh Đại Hưng','大兴机场','l15-5927-5174-673a-573a'],
  兴:['hưng thịnh, phát triển; 大兴 đọc là Dàxīng','大兴机场','l15-5927-5174-673a-573a']
 }
};
// Keep official vocabulary counts intact while making every word playable from its own lesson.
// The meaning on a component card can have a different class from its host word.
const componentClassGroups = [
 ['Hậu tố','grammar','饺子:子 包子:子 桌子:子 椅子:子 杯子:子'],
 ['Hậu tố uốn lưỡi','grammar','面条儿:儿 哪儿:儿 这儿:儿 有点儿:儿 好玩儿:儿'],
 ['Danh từ','noun','高兴:兴 不客气:客 工作:工 中文:文 星期:星 病人:病 分钟:钟 售货员:货 起床:床 睡觉:觉 打电话:电 打电话:话 说话:话 服务员:务 怎么样:样 汉语:语 北京:京'],
 ['Động từ','verb','工作:作 出租车:出 出租车:租 售货员:售 下班:下 电视:视 飞机:飞 服务员:服 公司:司'],
 ['Danh từ chỉ thời gian','time','晚饭:晚 晚上:晚 早饭:早 午饭:午'],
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
 else if (scene) card[card.wordComponent ? 'componentImage' : 'image'] = 'modern-' + scene;
}

// Saved boards and collected cards can carry older definitions and artwork.
const lessonCardContexts = new Map(hskCards.map(card => [lessonCardContextKey(card), card]));
function lessonCardContextKey(card) {
 return JSON.stringify([card.h, cardId(card), card.lesson, card.kind]);
}
function currentCardContext(card) {
 if (!card) return card;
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
