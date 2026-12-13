// First three lessons of 新HSK教程1. New Words and proper nouns are transcribed
// from the supplied PDF; supporting characters and radical drills are separate.
let lessonState={current:1,mode:'lesson',selected:[1],done:{},withPrevious:false},lessonPage=0,collectionLesson='all';
try{lessonState={...lessonState,...JSON.parse(gameStorage.getItem('hanzi-match-hsk-v1')||'{}')}}catch{}
lessonState.current=Math.max(1,Math.min(hskLessons.length,Number(lessonState.current)||1));
lessonState.selected=(Array.isArray(lessonState.selected)?lessonState.selected:[1]).filter(n=>hskLessons.some(l=>l.id===n));
lessonState.done||={};
if(!['lesson','mix','challenge'].includes(lessonState.mode))lessonState.mode='lesson';
const hskAssembly={好:{parts:['女','子'],layout:'horizontal',type:'Hội ý 会意／會意',note:'Theo Thuyết Văn, 好 gồm 女 và 子; nghĩa ghi nhận là đẹp, tốt.'},们:{parts:['亻','门'],layout:'horizontal'},您:{parts:['你','心'],layout:'vertical'},你:{parts:['亻','尔'],layout:'horizontal'},叫:{parts:['口','丩'],layout:'horizontal'},名:{parts:['夕','口'],layout:'vertical'},字:{parts:['宀','子'],layout:'vertical'},忙:{parts:['忄','亡'],layout:'horizontal',type:'Hình thanh 形声／形聲',note:'忄 là dạng của 心, gợi nghĩa; 亡 (wáng) gợi âm. Nghĩa cổ liên quan đến lòng sốt ruột, gấp gáp.'},想:{parts:['相','心'],layout:'vertical',type:'Hình thanh 形声／形聲',note:'心 gợi nghĩa về suy nghĩ, tình cảm; 相 (xiāng) gợi âm.'},她:{parts:['女','也'],layout:'horizontal'},吗:{parts:['口','马'],layout:'horizontal'}};
const componentInfo={女:['nǚ','nữ'],子:['zǐ','con; trẻ'],亻:['rén','dạng bên trái của 人'],门:['mén','cửa','門'],你:['nǐ','bạn'],心:['xīn','tim; lòng'],尔:['ěr','ngươi (cổ)','爾'],口:['kǒu','miệng'],丩:['jiū','quấn, móc vào nhau'],夕:['xī','buổi tối'],宀:['mián','mái nhà'],忄:['xīn','dạng bên trái của 心'],亡:['wáng','mất'],相:['xiāng','nhìn; quan sát'],也:['yě','cũng'],马:['mǎ','ngựa','馬']};
// Every example uses only language introduced by this point in the book.
const hskSentences=[
["我洗了碗。","Wǒ xǐ le wǎn.","Tôi rửa bát rồi.","我洗了碗。",14],
["我有两只小狗，它们都很小。","Wǒ yǒu liǎng zhī xiǎogǒu, tāmen dōu hěn xiǎo.","Tôi có hai chú chó, cả hai đều nhỏ.","我有兩隻小狗，它們都很小。",14],
["他又吃了一碗饭。","Tā yòu chī le yì wǎn fàn.","Cậu ấy lại ăn thêm một bát cơm nữa.","他又吃了一碗飯。",13],
["他又来了。","Tā yòu lái le.","Anh ấy lại đến rồi.","他又來了。",13],
 ['王老师，您好！','Wáng lǎoshī, nín hǎo!','Em chào thầy/cô Vương!','王老師，您好！',1],
 ['很高兴认识你。','Hěn gāoxìng rènshi nǐ.','Rất vui được làm quen với bạn.','很高興認識你。',2],
 ['我很好。','Wǒ hěn hǎo.','Tôi khỏe.','我很好。',2],
 ['我也很高兴。','Wǒ yě hěn gāoxìng.','Tôi cũng rất vui.','我也很高興。',2],
 ['认识你，我很高兴。','Rènshi nǐ, wǒ hěn gāoxìng.','Tôi rất vui được làm quen với bạn.','認識你，我很高興。',2],
 ['一百零一','yì bǎi líng yī','một trăm lẻ một','一百零一',4],
 ['二月','èryuè','tháng hai','二月',4],
 ['一百元','yì bǎi yuán','một trăm tệ','一百元',4],
 ['一千元','yì qiān yuán','một nghìn tệ','一千元',4],
 ...[['一','yí','một'],['三','sān','ba'],['四','sì','bốn'],['五','wǔ','năm'],['六','liù','sáu'],['七','qī','bảy'],['八','bā','tám'],['九','jiǔ','chín'],['十','shí','mười'],['两','liǎng','hai']].map(([h,p,m])=>[h+'个人',p+' ge rén',m+' người',(h==='两'?'兩':h)+'個人',4]),
 ['你好！','Nǐ hǎo!','Xin chào!','你好！',1],['大家好！','Dàjiā hǎo!','Chào mọi người!','大家好！',1],['老师，您好！','Lǎoshī, nín hǎo!','Em chào thầy/cô!','老師，您好！',1],['你们好！','Nǐmen hǎo!','Chào các bạn!','你們好！',1],['谢谢！','Xièxie!','Cảm ơn!','謝謝！',1],['不客气。','Bú kèqi.','Không có gì.','不客氣。',1],['同学们，再见！','Tóngxuémen, zàijiàn!','Tạm biệt các bạn!','同學們，再見！',1],['学生们好！','Xuéshengmen hǎo!','Chào các em học sinh!','學生們好！',1],
 ['请问，你叫什么名字？','Qǐngwèn, nǐ jiào shénme míngzi?','Xin hỏi, bạn tên là gì?','請問，你叫什麼名字？',2],['我叫李文。','Wǒ jiào Lǐ Wén.','Tôi tên là Lý Văn.','我叫李文。',2],['我不是安妮。','Wǒ bú shì Ānnī.','Tôi không phải Annie.','我不是安妮。',2],['对不起！','Duìbuqǐ!','Xin lỗi!','對不起！',2],['没关系！','Méi guānxi!','Không sao!','沒關係！',2],['没事。','Méishì.','Không sao.','沒事。',2],
 ['我是中国人。','Wǒ shì Zhōngguó rén.','Tôi là người Trung Quốc.','我是中國人。',3],['我的中文老师也是中国人。','Wǒ de Zhōngwén lǎoshī yě shì Zhōngguó rén.','Giáo viên tiếng Trung của tôi cũng là người Trung Quốc.','我的中文老師也是中國人。',3],['这是谁？','Zhè shì shéi?','Đây là ai?','這是誰？',3],['这是我女朋友。','Zhè shì wǒ nǚpéngyou.','Đây là bạn gái tôi.','這是我女朋友。',3],['你女朋友是哪国人？','Nǐ nǚpéngyou shì nǎ guó rén?','Bạn gái của bạn là người nước nào?','你女朋友是哪國人？',3],['她也是泰国人。','Tā yě shì Tàiguó rén.','Cô ấy cũng là người Thái Lan.','她也是泰國人。',3],['我是法国人。','Wǒ shì Fǎguó rén.','Tôi là người Pháp.','我是法國人。',3],['喂，姐姐！','Wèi, jiějie!','A lô, chị ơi!','喂，姐姐！',3],['你工作还忙吗？','Nǐ gōngzuò hái máng ma?','Công việc của bạn vẫn bận à?','你工作還忙嗎？',3],['对，我还很忙。','Duì, wǒ hái hěn máng.','Đúng, tôi vẫn rất bận.','對，我還很忙。',3],['我不太忙。','Wǒ bú tài máng.','Tôi không bận lắm.','我不太忙。',3],['我们都很想你。','Wǒmen dōu hěn xiǎng nǐ.','Chúng tôi đều rất nhớ bạn.','我們都很想你。',3]
];
function lessonSaved(){try{gameStorage.setItem('hanzi-match-hsk-v1',JSON.stringify(lessonState))}catch{}}
function lessonComplete(n){return [0,1,2].every(i=>lessonState.done[n]?.[i])}
function unlockedLesson(n){return n===1||lessonComplete(n-1)}
function activeLessonIds(){if(lessonState.mode==='challenge')return [1,2,3];if(lessonState.mode==='mix')return lessonState.selected.filter(unlockedLesson);return lessonState.withPrevious&&lessonState.current>1?[lessonState.current-1,lessonState.current]:[lessonState.current]}
function uniqueCards(a){return a.filter((d,i)=>a.findIndex(x=>cardId(x)===cardId(d))===i)}
function cardFor(h){if(h.startsWith('shape-')&&typeof assemblyShapeCard==='function')return assemblyShapeCard(h.slice(6));if(h.startsWith("component-"))return lessonRadicalCards.get(radicalByForm.get(h.slice(10)))||book[h];if(h.startsWith("radical-"))return lessonRadicalCards.get(h.slice("radical-".length));return hskCards.find(d=>cardId(d)===h)||canonical(h)||hskCards.find(d=>d.h===h)}
function reviewCardFor(id){
 const saved=book[id];
 const entry=saved && lessonCardContexts.get(lessonCardContextKey(saved));
 return entry || cardFor(id);
}
function lessonPool(kind){
 const ids=practice?hskLessons.filter(l=>unlockedLesson(l.id)).map(l=>l.id):activeLessonIds(),ls=hskLessons.filter(l=>ids.includes(l.id));
 let pool=[];
 if(kind==='characters')pool=lessonCharacters(ids);
 if(kind==='radicals')pool=uniqueCards(ls.flatMap(l=>l.radicals.map(h=>lessonRadicalCard(h,l))));
 if(kind==='words')pool=wordsWithPrerequisites(hskCards.filter(d=>ids.includes(d.lesson)&&d.kind==='word'&&!d.support));
 if(kind==='assembly')pool=uniqueCards(ls.flatMap(l=>l.assembly.map(h=>({h,...hskAssembly[h]}))));
 if(kind==='pairs'){
  // A character appears in only one pair in a round. Two items per family.
  const seen=new Set();for(const l of ls)for(const hs of l.pairs){if(hs.some(h=>seen.has(h)))continue;const ds=hs.map(h=>{const card=hskCards.find(c=>c.h===h&&c.lesson===l.id)||cardFor(h);return {...card,lesson:l.id,support:card.lesson!==l.id||card.support}});ds.forEach(d=>seen.add(d.h));pool.push(...ds)}
 }
 if(practice){const legacy=kind==='radicals'?roots:kind==='characters'?familyData:kind==='words'?words:kind==='assembly'?assemblyData:familyData;pool=uniqueCards([...pool,...legacy]);const needed=new Set(reviewPool.map(d=>d.h));if(kind==='pairs')pool=reviewFamilyPool(pool,needed);else pool=pool.filter(d=>needed.has(d.h));}
 if(lessonState.mode==='challenge'&&kind!=='pairs')pool.sort((a,b)=>(book[b.h]?.wrong||0)-(book[a.h]?.wrong||0));
 return pool;
}
function currentKind(){return mode===4?'assembly':mode===3?'words':mode===2?'pairs':progress.faceCategory==='vocabulary'?'characters':'radicals'}
function pageSize(kind){return kind==='words'||kind==='assembly'?6:kind==='pairs'?8:8}
function lessonChunk(kind){const p=lessonPool(kind),size=pageSize(kind);lessonPage=Math.min(lessonPage,Math.max(0,Math.ceil(p.length/size)-1));return p.slice(lessonPage*size,(lessonPage+1)*size)}
function lessonPages(){return Math.max(1,Math.ceil(lessonPool(currentKind()).length/pageSize(currentKind())))}
function lessonLabel(){return lessonState.mode==='challenge'?'Thử thách bài 1–3':lessonState.mode==='mix'?'Trộn bài '+activeLessonIds().join(', '):'Bài '+lessonState.current+' · '+hskLessons[lessonState.current-1].name}
// The navigation controller owns routing and activity progression.
const baseInit=init,baseFinish=finish;
function studyCategoryTag(card){
 return `<span class="summary-meta" data-category="${card.category||''}" style="--detail-tint:${card.bg||'#efe6d2'}">${card.radical?'Bộ thủ':card.pos}</span>`;
}
function studyUse(x){
 if(!x.exampleWord)return '';
 const example=lessonExampleWord(x);
 return '<div class="study-usage">Trong <b lang="zh-CN">'+structureText(x.exampleWord)+'</b>'+(example ? ' · '+escapeText(example.m) : '')+'</div>';
}
// Specific, verified etymologies; other drills are explicitly modern decomposition.
function hskPartsHTML(d){const a=hskAssembly[d.h];if(!a)return '';return '<h3>Cấu tạo chữ</h3><div class="structure-card compact-structure"><div class="structure-branches">'+a.parts.map(glyph=>characterComponentHTML({glyph},d.h)).join('')+'</div></div>'+structureExplanationHTML(d.h,a.parts)}
const wordParts={什么:[['什','shén','Âm đầu của từ hỏi; đọc shén ở đây, không phải shí (mười)'],['么','me','Âm cuối đọc nhẹ; không mang nghĩa riêng trong từ này','麼']],王老师:[['王','Wáng','họ Vương'],['老师','lǎoshī','thầy/cô','老師']],认识:[['认','rèn','nhận ra','認'],['识','shi','nhận biết','識']],高兴:[['高','gāo','cao'],['兴','xìng','hứng thú','興']],女朋友:[['女','nǚ','nữ'],['朋友','péngyou','bạn']],不客气:[['不','bù','không'],['客气','kèqi','khách sáo','客氣']],对不起:[['对','duì','đối với','對'],['不起','buqǐ','thành phần trong lời xin lỗi']],没关系:[['没','méi','không','沒'],['关系','guānxi','quan hệ; liên quan','關係']]};
const charsInWords={大:['dà','lớn'],家:['jiā','nhà'],学:['xué','học','學'],生:['shēng','sinh; người học'],老:['lǎo','già; lâu năm'],师:['shī','thầy','師'],谢:['xiè','cảm ơn','謝'],同:['tóng','cùng'],再:['zài','lại'],见:['jiàn','gặp','見'],请:['qǐng','mời; xin','請'],问:['wèn','hỏi','問'],么:['me','thành phần trong 什么','麼'],没:['méi','không','沒'],事:['shì','việc'],姐:['jiě','chị'],工:['gōng','công; việc'],作:['zuò','làm'],中:['zhōng','giữa; Trung'],法:['fǎ','pháp; Pháp'],文:['wén','văn; ngôn ngữ'],泰:['tài','Thái (trong 泰国)']};
Object.assign(charsInWords,{
 少:['shǎo','ít'],哥:['gē','anh trai'],爸:['bà','ba'],儿:['ér','con','兒'],孩:['hái','trẻ'],今:['jīn','nay'],年:['nián','năm'],天:['tiān','ngày; trời'],星:['xīng','sao'],期:['qī','kỳ; thời hạn'],息:['xī','nghỉ; hơi thở'],饭:['fàn','cơm; bữa ăn','飯'],面:['miàn','mì; bột mì','麵'],条:['tiáo','sợi; dải','條'],饺:['jiǎo','bánh chẻo','餃'],一:['yī','một'],下:['xià','xuống; kết thúc'],班:['bān','ca làm'],电:['diàn','điện','電'],脑:['nǎo','não','腦'],看:['kàn','nhìn'],喜:['xǐ','vui; thích'],欢:['huān','vui','歡'],手:['shǒu','tay'],机:['jī','máy','機'],话:['huà','lời nói','話'],明:['míng','sáng; kế tiếp'],超:['chāo','vượt'],市:['shì','chợ; thành phố'],东:['dōng','đông','東'],西:['xī','tây'],牛:['niú','bò'],晚:['wǎn','tối'],那:['nà','kia'],边:['biān','phía; bên','邊'],包:['bāo','gói'],非:['fēi','phi; ngoài'],常:['cháng','thường'],米:['mǐ','gạo'],怎:['zěn','thế nào'],出:['chū','ra'],租:['zū','thuê'],车:['chē','xe','車'],安:['ān','yên'],店:['diàn','cửa hàng']
});
Object.assign(wordParts,{
 星期日:[['星期','xīngqī','tuần'],['日','rì','ngày; trong tên Chủ nhật']],
 星期天:[['星期','xīngqī','tuần'],['天','tiān','ngày; trong tên Chủ nhật']],
 包子:[['包','bāo','gói; bọc'],['子','zi','hậu tố danh từ, đọc thanh nhẹ']],
 饺子:[['饺','jiǎo','bánh chẻo','餃'],['子','zi','hậu tố danh từ, đọc thanh nhẹ']],
 西安饭店:[['西安','Xī’ān','Tây An (địa danh)'],['饭店','fàndiàn','nhà hàng','飯店']],
 面条儿:[['面条','miàntiáo','mì sợi','麵條'],['儿','r','đuôi uốn lưỡi; đọc liền với 条','兒']],
 哪儿:[['哪','nǎ','nào'],['儿','r','đuôi uốn lưỡi; đọc liền với 哪','兒']],
 东西:[['东','dōng','âm đầu của từ 东西','東'],['西','xi','âm nhẹ trong từ mang nghĩa “đồ vật”']],
 好吃:[['好','hǎo','ngon; tốt'],['吃','chī','ăn']],
 好看:[['好','hǎo','đẹp; tốt'],['看','kàn','nhìn']]
});
Object.assign(wordParts,{
 "学生": [
  [
   "学",
   "xué",
   "học; hoạt động được thực hiện",
   "學"
  ],
  [
   "生",
   "shēng",
   "người theo học; yếu tố chỉ người"
  ]
 ],
 "医生": [
  [
   "医",
   "yī",
   "chữa bệnh; lĩnh vực y tế",
   "醫"
  ],
  [
   "生",
   "shēng",
   "người hành nghề trong danh xưng này"
  ]
 ],
 "生病": [
  [
   "生",
   "shēng",
   "phát sinh, mắc phải"
  ],
  [
   "病",
   "bìng",
   "bệnh"
  ]
 ],
 "老师": [
  [
   "老",
   "lǎo",
   "yếu tố kính trọng; không chỉ tuổi già"
  ],
  [
   "师",
   "shī",
   "người thầy, người truyền dạy",
   "師"
  ]
 ],
 "东西": [
  [
   "东",
   "dōng",
   "âm đầu của từ chỉ đồ vật",
   "東"
  ],
  [
   "西",
   "xi",
   "âm nhẹ; không mang nghĩa hướng tây trong từ này"
  ]
 ],
 "漂亮": [
  [
   "漂",
   "piào",
   "âm piào của từ chỉ vẻ đẹp; khác piāo (nổi)"
  ],
  [
   "亮",
   "liang",
   "sáng, bắt mắt; đọc nhẹ ở đây"
  ]
 ],
 "便宜": [
  [
   "便",
   "pián",
   "âm pián trong từ chỉ giá thấp"
  ],
  [
   "宜",
   "yi",
   "thích hợp; đọc nhẹ ở đây"
  ]
 ],
 "觉得": [
  [
   "觉",
   "jué",
   "cảm nhận, nhận biết",
   "覺"
  ],
  [
   "得",
   "de",
   "âm nhẹ trong động từ chỉ cảm nhận"
  ]
 ],
 "睡觉": [
  [
   "睡",
   "shuì",
   "ngủ"
  ],
  [
   "觉",
   "jiào",
   "giấc ngủ; không đọc jué ở đây",
   "覺"
  ]
 ],
 "怎么": [
  [
   "怎",
   "zěn",
   "hỏi cách thức"
  ],
  [
   "么",
   "me",
   "âm cuối đọc nhẹ của từ hỏi",
   "麼"
  ]
 ],
 "怎么样": [
  [
   "怎么",
   "zěnme",
   "hỏi bằng cách nào",
   "怎麼"
  ],
  [
   "样",
   "yàng",
   "kiểu, dạng, trạng thái",
   "樣"
  ]
 ],
 "孩子": [
  [
   "孩",
   "hái",
   "trẻ nhỏ"
  ],
  [
   "子",
   "zi",
   "hậu tố danh từ đọc nhẹ"
  ]
 ],
 "儿子": [
  [
   "儿",
   "ér",
   "con",
   "兒"
  ],
  [
   "子",
   "zi",
   "yếu tố chỉ con; đọc nhẹ"
  ]
 ],
 "女儿": [
  [
   "女",
   "nǚ",
   "giới tính nữ"
  ],
  [
   "儿",
   "ér",
   "con; đọc thành âm tiết riêng",
   "兒"
  ]
 ],
 "哪里": [
  [
   "哪",
   "nǎ",
   "hỏi lựa chọn chưa biết"
  ],
  [
   "里",
   "li",
   "nơi chốn; đọc nhẹ",
   "裏"
  ]
 ],
 "这里": [
  [
   "这",
   "zhè",
   "gần người nói",
   "這"
  ],
  [
   "里",
   "li",
   "nơi chốn; đọc nhẹ",
   "裏"
  ]
 ],
 "那里": [
  [
   "那",
   "nà",
   "xa người nói"
  ],
  [
   "里",
   "li",
   "nơi chốn; đọc nhẹ",
   "裏"
  ]
 ],
 "有点儿": [
  [
   "有点",
   "yǒudiǎn",
   "có mức độ nhỏ, hơi",
   "有點"
  ],
  [
   "儿",
   "r",
   "đuôi uốn lưỡi, không chỉ con",
   "兒"
  ]
 ],
 "一点儿": [
  [
   "一点",
   "yìdiǎn",
   "một lượng nhỏ",
   "一點"
  ],
  [
   "儿",
   "r",
   "đuôi uốn lưỡi, không chỉ con",
   "兒"
  ]
 ],
 "看见": [
  [
   "看",
   "kàn",
   "hành động nhìn"
  ],
  [
   "见",
   "jiàn",
   "bổ ngữ kết quả: đã nhìn thấy",
   "見"
  ]
 ],
 "听见": [
  [
   "听",
   "tīng",
   "hành động nghe",
   "聽"
  ],
  [
   "见",
   "jiàn",
   "bổ ngữ kết quả: đã nghe thấy",
   "見"
  ]
 ],
 "上班": [
  [
   "上",
   "shàng",
   "bắt đầu hoặc tham gia hoạt động"
  ],
  [
   "班",
   "bān",
   "ca làm; không phải lớp học"
  ]
 ],
 "下班": [
  [
   "下",
   "xià",
   "kết thúc hoạt động"
  ],
  [
   "班",
   "bān",
   "ca làm; không phải lớp học"
  ]
 ],
 "超市": [
  [
   "超",
   "chāo",
   "rút từ 超级 (siêu)"
  ],
  [
   "市",
   "shì",
   "rút từ 市场 (chợ/thị trường)"
  ]
 ],
 "苹果": [
  [
   "苹",
   "píng",
   "yếu tố nhận diện tên quả táo",
   "蘋"
  ],
  [
   "果",
   "guǒ",
   "quả, trái cây"
  ]
 ],
 "可以": [
  [
   "可",
   "kě",
   "có thể, được chấp nhận"
  ],
  [
   "以",
   "yǐ",
   "yếu tố trong động từ năng nguyện cố định"
  ]
 ],
 "现在": [
  [
   "现",
   "xiàn",
   "hiện tại, hiện diện",
   "現"
  ],
  [
   "在",
   "zài",
   "có mặt; trong từ chỉ thời điểm"
  ]
 ],
 "先生": [
  [
   "先",
   "xiān",
   "trước, đi trước"
  ],
  [
   "生",
   "sheng",
   "yếu tố của danh xưng lịch sự, đọc nhẹ"
  ]
 ],
 "大兴": [
  [
   "大",
   "dà",
   "lớn; yếu tố tên riêng"
  ],
  [
   "兴",
   "xīng",
   "hưng thịnh; đọc xīng trong địa danh",
   "興"
  ]
 ],
 "桌子": [
  [
   "桌",
   "zhuō",
   "bàn"
  ],
  [
   "子",
   "zi",
   "hậu tố danh từ, đọc nhẹ"
  ]
 ],
 "椅子": [
  [
   "椅",
   "yǐ",
   "ghế"
  ],
  [
   "子",
   "zi",
   "hậu tố danh từ, đọc nhẹ"
  ]
 ],
 "杯子": [
  [
   "杯",
   "bēi",
   "cốc"
  ],
  [
   "子",
   "zi",
   "hậu tố danh từ, đọc nhẹ"
  ]
 ],
 "这儿": [
  [
   "这",
   "zhè",
   "chỉ gần",
   "這"
  ],
  [
   "儿",
   "r",
   "đuôi uốn lưỡi, không chỉ con",
   "兒"
  ]
 ],
 "那儿": [
  [
   "那",
   "nà",
   "chỉ xa"
  ],
  [
   "儿",
   "r",
   "đuôi uốn lưỡi, không chỉ con",
   "兒"
  ]
 ],
 "姐姐": [
  [
   "姐",
   "jiě",
   "chị gái"
  ],
  [
   "姐",
   "jie",
   "lặp chữ để gọi người thân; đọc nhẹ"
  ]
 ],
 "哥哥": [
  [
   "哥",
   "gē",
   "anh trai"
  ],
  [
   "哥",
   "ge",
   "lặp chữ để gọi người thân; đọc nhẹ"
  ]
 ],
 "爸爸": [
  [
   "爸",
   "bà",
   "ba"
  ],
  [
   "爸",
   "ba",
   "lặp chữ để gọi người thân; đọc nhẹ"
  ]
 ],
 "妈妈": [
  [
   "妈",
   "mā",
   "mẹ",
   "媽"
  ],
  [
   "妈",
   "ma",
   "lặp chữ để gọi người thân; đọc nhẹ",
   "媽"
  ]
 ],
 "妹妹": [
  [
   "妹",
   "mèi",
   "em gái"
  ],
  [
   "妹",
   "mei",
   "lặp chữ để gọi người thân; đọc nhẹ"
  ]
 ],
 "弟弟": [
  [
   "弟",
   "dì",
   "em trai"
  ],
  [
   "弟",
   "di",
   "lặp chữ để gọi người thân; đọc nhẹ"
  ]
 ]
});
Object.assign(radicalInfo,{日:['Nhật',4,['日']]});
Object.assign(hskAssembly,{他:{parts:['亻','也'],layout:'horizontal'},妈:{parts:['女','马'],layout:'horizontal'},妹:{parts:['女','未'],layout:'horizontal'},休:{parts:['亻','木'],layout:'horizontal'},做:{parts:['亻','故'],layout:'horizontal'},吃:{parts:['口','乞'],layout:'horizontal'},奶:{parts:['女','乃'],layout:'horizontal'}});
Object.assign(componentInfo,{未:['wèi','chưa'],木:['mù','cây; gỗ'],故:['gù','cũ; nguyên do'],乞:['qǐ','xin'],乃:['nǎi','bèn (văn cổ)']});
// Teach real two-character words before the longer expressions that use them.
// These occurrence readings follow the existing whole-word pinyin, not the
// independent glyph reading of 上.
Object.assign(wordParts,{
 早上:[['早','zǎo','sớm'],['上','shang','thành phần chỉ buổi trong ngày']],
 晚上:[['晚','wǎn','tối'],['上','shang','thành phần chỉ buổi trong ngày']],
 上课:[['上','shàng','vào; bắt đầu hoạt động học'],['课','kè','tiết học','課']],
 上学:[['上','shàng','đi học; theo học'],['学','xué','học','學']]
});
const wordPrerequisiteText={
 王老师:"老师",
 不客气:'客气', 没关系:'关系', 女朋友:'朋友', 男朋友:'朋友',
 星期日:'星期', 星期天:'星期', 面条儿:'面条', 出租车:'出租', 电影院:'电影',
 胡医生:'医生', 售货员:'售货', 怎么样:'怎么', 大学生:'大学',
 小朋友:'朋友', 有点儿:'有点', 一点儿:'一点', 打电话:'电话',
 服务员:'服务', 中学生:'中学', 小学生:'小学', 好玩儿:'好玩',
 西安饭店:'西安 饭店'
};
const prerequisiteGlosses={
 出租:['chūzū','cho thuê','出租','verb'],
 售货:['shòuhuò','bán hàng','售貨','verb'],
 有点:['yǒudiǎn','hơi; có phần','有點','grammar'],
 一点:['yìdiǎn','một chút','一點','grammar'],
 服务:['fúwù','phục vụ','服務','verb'],
 好玩:['hǎowán','vui; thú vị','好玩','adjective'],
 西安:['Xī’ān','Tây An','西安','noun'],
 饭店:['fàndiàn','nhà hàng; khách sạn','飯店','noun']
};
function sourceWordPrerequisites(card){
 return (wordPrerequisiteText[card.h]||'').split(' ').filter(Boolean).map(h=>{
  const existing=hskCards.find(d=>d.h===h&&d.kind==='word'&&!d.support);
  if(existing)return existing;
  const part=wordParts[card.h]?.find(([part])=>part===h);
  const [p,m,traditional,category='noun']=prerequisiteGlosses[h]||part.slice(1);
  const pos={noun:'Danh từ',verb:'Động từ',adjective:'Tính từ',grammar:'Cụm từ'}[category];
  const bg={noun:'#f4ddd7',verb:'#f8e7ad',adjective:'#ddd0f0',grammar:'#dededc'}[category];
  return {h,p,m,traditional:traditional||h,category,pos,bg,kind:'word',hsk:true,lesson:card.lesson,support:true};
 });
}
function wordPrerequisites(card){
 // Preserve the original resolver for startup, legacy and restored cards.
 const graph=cachedKnowledgeCatalogue, node=graph?.get(knowledgeContextKey(card));
 if(!node||node.card?.kind!=='word')return sourceWordPrerequisites(card);
 return graph.neighbours(node.id,'requires-word').filter(x=>x.outgoing).map(x=>({...x.node.card}));
}
function wordsWithPrerequisites(cards){
 const required=new Set(cards.map(cardId));
 return uniqueCards(cards.flatMap(card=>[
  ...wordPrerequisites(card).map(part=>required.has(cardId(part))?part:{...part,prerequisiteOnly:true}),
  card
 ]));
}
const baseStudyHeader=studyHeader,baseRenderLesson=renderLesson;
studyHeader=function(d,pair){if(!d.hsk)return baseStudyHeader(d,pair);return `<div class="study-top"><span class="study-level">${[d.radical||d.support?'':d.h.length===1?'TỪ ĐƠN':'TỪ VỰNG',d.lesson?'BÀI '+d.lesson:''].filter(Boolean).join(' · ')}</span><button id="listen">Nghe phát âm</button></div><div class="study-summaries ${pair?'paired':''}">${(pair||[d]).map(x=>`<section class="study-summary">${art(x,'',true)}<div class="summary-copy"><div class="summary-name">${studyGlyphs(x)}<span class="study-pinyin">${x.p}</span></div><h2>${x.m}</h2>${(x.radical||x.pos)?studyCategoryTag(x):''}${studyUse(x)}${compactTraditional(x.h,x.traditional||x.h)}</div></section>`).join('')}</div>`};
renderLesson=function(d,pair){
 if(pair && pair.some(x=>!!x.hsk!==!!d.hsk)){
  return pair.map(x=>`<section><h3>Cấu tạo ${x.h}</h3>${renderLesson(x,null)}</section>`).join('');
 }
 if(!d.hsk)return baseRenderLesson(d,pair);const ds=pair||[d];let html='';if(pair)html+=`<p class="shared-family">${ds.map(x=>x.h).join(' và ')} cùng bộ ${cardRadical(d)}${cardRadical(d)==='心'?' · 忄 là dạng bên trái của 心':cardRadical(d)==='人'?' · 亻 là dạng bên trái của 人':''}.</p>`;
 for(const x of ds){
 const displayedRadicalExamples=new Set();
 if(['他','她'].includes(x.h))html+='<p>他 (anh ấy) và 她 (cô ấy) đều đọc là tā. Nhìn bên trái: 他 có 亻, 她 có 女.</p>';
 if(['男朋友','女朋友'].includes(x.h))html+='<p>男朋友 · nánpéngyou · bạn trai<br>女朋友 · nǚpéngyou · bạn gái</p>';
 if(pair)html+=`<h3>${x.h} · ${x.p}</h3>`;
 if(x.wordComponent){
 const words=knowledgeWordHosts(x);
 words.sort((a,b)=>Number(b.h===x.exampleWord)-Number(a.h===x.exampleWord));
 if(words.length)html+=studyExamples(words.map(c=>[c.h,c.p,c.m,c.traditional]),'Đọc trong từ');
 }
 if(x.radical || x.kind==='radical'){
 const note=window.radicalNotes[radicalByForm.get(x.h)||x.h];
 if(note)html+=`<p class="radical-origin">${escapeText(note[1])}</p>`;
 const examples=new Map(radicalExampleRows.get(x.h));
 const members=hskLessons.find(l=>l.id===x.lesson)?.radicalExamples?.get(x.h);
 for(const glyph of members||[]){
  const entry=hskCards.find(c=>c.h===glyph&&!c.radical);
  if(entry && [...glyph].length===1 && glyph!==x.h)examples.set(glyph,entry.p);
 }
 for(const card of hskCards){
  if(card.h!==x.h && [...card.h].length===1 && cardRadical(card)===cardRadical(x) && card.lesson<=Math.max(x.lesson||0,lessonState.current) && !examples.has(card.h))examples.set(card.h,card.p);
 }
 const rows=[...examples].filter(([glyph])=>glyph!==x.h).map(([glyph,reading])=>{
  const entry=hskCards.find(c=>c.h===glyph&&!c.radical&&!c.support);
  return [glyph,entry?.p||reading,entry?.m||radicalExampleMeanings[glyph]||hskCards.find(c=>c.h===glyph&&c.m)?.m,entry?.traditional||glyph,hskAssembly[glyph]?.parts.join(' + ')];
 });
 for(const [glyph] of rows)displayedRadicalExamples.add(glyph);
 html+='<div class="radical-examples">'+studyExamples(rows,'Chữ chứa bộ này',true)+'</div>' ;}
 else if(x.h.length===1){html+=characterStructureHTML(x.h,x);const examples=hskCards.filter(c=>c.h.length>1&&c.h.includes(x.h)&&c.lesson<=Math.max(x.lesson||0,lessonState.current));if(examples.length&&!x.wordComponent)html+=studyExamples(examples.map(c=>[c.h,c.p,c.m,c.traditional]),'Từ / cụm từ');}
 else{const parts=knowledgeWordRows(x)||wordParts[x.h]||[...x.h].map(h=>{const c=hskCards.find(entry=>entry.lesson===x.lesson && entry.h===h && entry.kind==='character') || cardFor(h),v=charsInWords[h];return [h,c?.p||v?.[0]||'',c?.m||v?.[1]||'Thành phần chữ',c?.traditional||v?.[2]]});html+=`<h3>Thành phần của từ</h3><div class="structure-card word-component-boxes"><div class="structure-branches">${parts.map(([h,p,m,t])=>`<div class="structure-part word-component"><div class="part-identity"><b>${h}</b><span>${p}</span></div><p>${m}</p>${t&&t!==h?compactTraditional(h,t):''}</div>`).join('')}</div></div>`;html+=compoundNotesHTML(x.h)+wordCharacterStructuresHTML(x.h,x); }
 const isRadical=x.radical||x.kind==='radical';
 let examples;
 if(x.h==='心' && (isRadical || x.support)){
  // Preserve the established introductory radical examples.
  examples=['老师，您好！','你工作还忙吗？'].map(text=>hskSentences.find(row=>row[0]===text)).filter(Boolean);
 }else if(isRadical){
  const limit=Math.max(x.lesson,...activeLessonIds());
  examples=hskSentences.filter(s=>s[0].includes(x.h)&&s[4]<=limit);
  if(x.lesson>=4||x.example)examples=examples.filter(s=>s[4]===x.lesson);
  if(x.example)examples=examples.filter(s=>s[0]===x.example);
  if(!examples.length)examples=hskSentences.filter(s=>hskCards.some(c=>cardRadical(c)===cardRadical(x)&&s[0].includes(c.h))&&s[4]<=limit);
 }else examples=cardSentenceRows(x);
 if(examples.length)html+=isRadical?sentencesHTML(uniqueStudyExamples(examples).slice(0,2)):sentencesHTML(examples,{expandable:true});
 if(!pair)html+=knowledgeRelationsHTML(x,displayedRadicalExamples);
 }
 return `<div class="lesson-notes visual-lesson compact-lesson">${html}${ds.some(x=>[...x.h].length>1||x.radical||x.kind==='radical')?'':`<details class="lesson-sources"><summary>Nguồn & ghi chú</summary><p>新HSK教程1 · ${[...new Set(ds.map(x=>x.lesson).filter(n=>hskLessons[n-1]))].map(n=>'Bài '+n+' · trang '+hskLessons[n-1].pages).join('; ')}. Hình trên thẻ từ vựng được vẽ riêng theo ngữ cảnh. Câu ví dụ có điều chỉnh ngắn theo từ đang học.</p>${ds.map(x=>`<a href="https://www.zdic.net/hans/${encodeURIComponent(x.h)}" target="_blank" rel="noopener">Tra ${x.h} · Hán Điển</a>`).join(' · ')}<p>Cấu tạo chỉ ghi lục thư khi đã đối chiếu; các ô Trái/Phải/Trên/Dưới mô tả vị trí hiện nay.</p></details>`}</div>`;
};
// Preserve the radical context when the same character also appears as vocabulary.
const baseShowDetail=showDetail;
showDetail=function(d,pair=null){if(!d.hsk)return baseShowDetail(d,pair);$('#detail').style.setProperty('--detail-tint',d.bg||'#efe6d2');$('#detailbody').innerHTML=studyHeader(d,pair)+renderLesson(d,pair);$('#listen').onclick=e=>speakCards(pair||[d],e.currentTarget);bindExampleAudio($('#detail'));bindComponentSounds();if(!$('#detail').open)$('#detail').showModal();$('#detailbody').scrollTop=0;$('#detail').scrollTop=0;};

hskSentences.push(
["你家有多少个孩子？", "Nǐ jiā yǒu duōshao ge háizi?", "Nhà bạn có bao nhiêu đứa con?", "你家有多少個孩子？", 4],
["我有哥哥，你呢？", "Wǒ yǒu gēge, nǐ ne?", "Tôi có anh trai, còn bạn thì sao?", "我有哥哥，你呢？", 4],
["我没有妹妹。", "Wǒ méiyǒu mèimei.", "Tôi không có em gái.", "我沒有妹妹。", 4],
["你家有几口人？", "Nǐ jiā yǒu jǐ kǒu rén?", "Nhà bạn có mấy người?", "你家有幾口人？", 4],
["这是我爸爸和妈妈。", "Zhè shì wǒ bàba hé māma.", "Đây là ba và mẹ tôi.", "這是我爸爸和媽媽。", 4],
["他是我的儿子。", "Tā shì wǒ de érzi.", "Đó là con trai tôi.", "他是我的兒子。", 4],
["你女儿今年多大？", "Nǐ nǚ’ér jīnnián duō dà?", "Con gái bạn năm nay bao nhiêu tuổi?", "你女兒今年多大？", 4],
["她今年五岁。", "Tā jīnnián wǔ suì.", "Năm nay bé năm tuổi.", "她今年五歲。", 4],
["今天是五月三号。", "Jīntiān shì wǔ yuè sān hào.", "Hôm nay là ngày 3 tháng 5.", "今天是五月三號。", 5],
["五月三日是星期几？", "Wǔ yuè sān rì shì xīngqī jǐ?", "Ngày 3 tháng 5 là thứ mấy?", "五月三日是星期幾？", 5],
["我星期日休息。", "Wǒ xīngqīrì xiūxi.", "Tôi nghỉ vào Chủ nhật.", "我星期日休息。", 5],
["星期天我在家做饭。", "Xīngqītiān wǒ zài jiā zuò fàn.", "Chủ nhật tôi nấu ăn ở nhà.", "星期天我在家做飯。", 5],
["我会做面条儿。", "Wǒ huì zuò miàntiáor.", "Tôi biết làm mì.", "我會做麵條兒。", 5],
["妈妈做了一些饺子。", "Māma zuò le yìxiē jiǎozi.", "Mẹ làm một ít sủi cảo.", "媽媽做了一些餃子。", 5],
["你喜欢什么菜？", "Nǐ xǐhuan shénme cài?", "Bạn thích món gì?", "你喜歡什麼菜？", 5],
["爸爸下班了。", "Bàba xiàbān le.", "Ba tan làm rồi.", "爸爸下班了。", 5],
["这是我的新电脑。", "Zhè shì wǒ de xīn diànnǎo.", "Đây là máy tính mới của tôi.", "這是我的新電腦。", 5],
["它真好看！", "Tā zhēn hǎokàn!", "Nó đẹp thật!", "它真好看！", 5],
["你的手机号是多少？", "Nǐ de shǒujīhào shì duōshao?", "Số di động của bạn là bao nhiêu?", "你的手機號是多少？", 6],
["这是我的电话。", "Zhè shì wǒ de diànhuà.", "Đây là điện thoại của tôi.", "這是我的電話。", 6],
["明天你想去哪儿？", "Míngtiān nǐ xiǎng qù nǎr?", "Ngày mai bạn muốn đi đâu?", "明天你想去哪兒？", 6],
["我去超市买些东西。", "Wǒ qù chāoshì mǎi xiē dōngxi.", "Tôi đi siêu thị mua ít đồ.", "我去超市買些東西。", 6],
["我想买牛奶。", "Wǒ xiǎng mǎi niúnǎi.", "Tôi muốn mua sữa bò.", "我想買牛奶。", 6],
["我们去那边吃晚饭。", "Wǒmen qù nàbiān chī wǎnfàn.", "Tụi mình qua kia ăn tối.", "我們去那邊吃晚飯。", 6],
["包子非常好吃。", "Bāozi fēicháng hǎochī.", "Bánh bao ngon lắm.", "包子非常好吃。", 6],
["我想吃米饭。", "Wǒ xiǎng chī mǐfàn.", "Tôi muốn ăn cơm.", "我想吃米飯。", 6],
["我们怎么去西安饭店？", "Wǒmen zěnme qù Xī’ān Fàndiàn?", "Tụi mình tới nhà hàng Tây An bằng cách nào?", "我們怎麼去西安飯店？", 6],
["我们坐出租车去。", "Wǒmen zuò chūzūchē qù.", "Tụi mình đi bằng taxi.", "我們坐出租車去。", 6]
);

Object.assign(hskAssembly, {"吧": {"parts": ["口", "巴"], "layout": "horizontal"}, "呢": {"parts": ["口", "尼"], "layout": "horizontal"}, "课": {"parts": ["讠", "果"], "layout": "horizontal"}, "校": {"parts": ["木", "交"], "layout": "horizontal"}, "漂": {"parts": ["氵", "票"], "layout": "horizontal"}, "唱": {"parts": ["口", "昌"], "layout": "horizontal"}, "和": {"parts": ["禾", "口"], "layout": "horizontal"}});
Object.assign(componentInfo, {"巴": ["bā", "bám; thành phần gợi âm trong 吧"], "尼": ["ní", "ni cô; thành phần gợi âm trong 呢"], "果": ["guǒ", "quả"], "讠": ["yán", "dạng bên trái của 言", "訁"], "木": ["mù", "cây, gỗ"], "交": ["jiāo", "giao, kết giao"], "氵": ["shuǐ", "dạng bên trái của 水"], "票": ["piào", "vé"], "昌": ["chāng", "hưng thịnh"], "禾": ["hé", "cây lúa"]});
hskSentences.push(
["现在几点？", "Xiànzài jǐ diǎn?", "Bây giờ là mấy giờ?", "現在幾點？", 7],
["现在是上午九点十分。", "Xiànzài shì shàngwǔ jiǔ diǎn shí fēn.", "Bây giờ là chín giờ mười phút sáng.", "現在是上午九點十分。", 7],
["我们班有十个学生。","Wǒmen bān yǒu shí ge xuéshēng.","Lớp tụi mình có mười học sinh.","我們班有十個學生。",7],
["妈妈早上七点去上班。", "Māma zǎoshang qī diǎn qù shàngbān.", "Mẹ đi làm lúc bảy giờ sáng.", "媽媽早上七點去上班。", 7],
["我们下午有课。", "Wǒmen xiàwǔ yǒu kè.", "Chiều nay tụi mình có tiết học.", "我們下午有課。", 7],
["我们下午三点见吧！", "Wǒmen xiàwǔ sān diǎn jiàn ba!", "Ba giờ chiều mình gặp nhau nha!", "我們下午三點見吧！", 7],
["我想去电影院看电影。", "Wǒ xiǎng qù diànyǐngyuàn kàn diànyǐng.", "Tôi muốn đến rạp xem phim.", "我想去電影院看電影。", 7],
["我下午有事。", "Wǒ xiàwǔ yǒu shì.", "Buổi chiều tôi có việc.", "我下午有事。", 7],
["她在上课呢。", "Tā zài shàngkè ne.", "Cô ấy đang học trên lớp đấy.", "她在上課呢。", 7],
["我们十点半下课。", "Wǒmen shí diǎn bàn xiàkè.", "Tụi tôi tan học lúc mười giờ rưỡi.", "我們十點半下課。", 7],
["我在家里。", "Wǒ zài jiā li.", "Tôi đang ở nhà.", "我在家裡。", 7],
["爸爸晚上在医院上班。", "Bàba wǎnshang zài yīyuàn shàngbān.", "Buổi tối ba làm việc ở bệnh viện.", "爸爸晚上在醫院上班。", 7],
["这家店有菜。", "Zhè jiā diàn yǒu cài.", "Tiệm này có rau.", "這家店有菜。", 7],
["十分钟后见！", "Shí fēnzhōng hòu jiàn!", "Mười phút nữa gặp nha!", "十分鐘後見！", 7],
["房间外有一只小猫。", "Fángjiān wài yǒu yì zhī xiǎo māo.", "Có một con mèo nhỏ ở ngoài phòng.", "房間外有一隻小貓。", 8],
["我看见桌子下的小猫了。","Wǒ kànjiàn zhuōzi xià de xiǎomāo le.","Tôi thấy con mèo nhỏ dưới bàn rồi.","我看見桌子下的小貓了。",8],
["我没看见桌子下的小猫。", "Wǒ méi kànjiàn zhuōzi xià de xiǎo māo.", "Tôi chưa thấy con mèo nhỏ dưới bàn.", "我沒看見桌子下的小貓。", 8],
["你的猫很漂亮。", "Nǐ de māo hěn piàoliang.", "Mèo của bạn đẹp lắm.", "你的貓很漂亮。", 8],
["我们在书店前见。", "Wǒmen zài shūdiàn qián jiàn.", "Tụi mình gặp nhau trước nhà sách nha.", "我們在書店前見。", 8],
["你下午两点能到吗？", "Nǐ xiàwǔ liǎng diǎn néng dào ma?", "Hai giờ chiều bạn đến được không?", "你下午兩點能到嗎？", 8],
["我在学校吃午饭。", "Wǒ zài xuéxiào chī wǔfàn.", "Tôi ăn trưa ở trường.", "我在學校吃午飯。", 8],
["你吃饭了吗？", "Nǐ chī fàn le ma?", "Bạn ăn cơm chưa?", "你吃飯了嗎？", 8],
["这家医院很大，病人很多。", "Zhè jiā yīyuàn hěn dà, bìngrén hěn duō.", "Bệnh viện này lớn lắm, người bệnh rất đông.", "這家醫院很大，病人很多。", 8],
["胡医生在医院工作。", "Hú yīshēng zài yīyuàn gōngzuò.", "Bác sĩ Hồ làm việc ở bệnh viện.", "胡醫生在醫院工作。", 8],
["我爸爸也在医院工作。", "Wǒ bàba yě zài yīyuàn gōngzuò.", "Ba tôi cũng làm việc ở bệnh viện.", "我爸爸也在醫院工作。", 8],
["学校前边有一家饭店。", "Xuéxiào qiánbian yǒu yì jiā fàndiàn.", "Phía trước trường có một nhà hàng.", "學校前邊有一家飯店。", 9],
["那个学生是我的朋友。", "Nàge xuéshēng shì wǒ de péngyou.", "Bạn học sinh kia là bạn của tôi.", "那個學生是我的朋友。", 9],
["小狗在外边玩。", "Xiǎogǒu zài wàibian wán.", "Chú chó nhỏ chơi ở bên ngoài.", "小狗在外邊玩。", 9],
["椅子上有两本书。", "Yǐzi shang yǒu liǎng běn shū.", "Trên ghế có hai quyển sách.", "椅子上有兩本書。", 9],
["苹果在桌子边。","Píngguǒ zài zhuōzi biān.","Quả táo ở mép bàn.","蘋果在桌子邊。",9],
["那是我的第三本书。", "Nà shì wǒ de dì-sān běn shū.", "Đó là quyển sách thứ ba của tôi.", "那是我的第三本書。", 9],
["明天我和朋友在学校学习。", "Míngtiān wǒ hé péngyou zài xuéxiào xuéxí.", "Ngày mai tôi học cùng bạn ở trường.", "明天我和朋友在學校學習。", 9],
["你白天做什么？", "Nǐ báitiān zuò shénme?", "Ban ngày bạn làm gì?", "你白天做什麼？", 9],
["我白天读书，晚上看电视。", "Wǒ báitiān dúshū, wǎnshang kàn diànshì.", "Ban ngày tôi đọc sách, buổi tối tôi xem ti vi.", "我白天讀書，晚上看電視。", 9],
["你唱的歌很好听。", "Nǐ chàng de gē hěn hǎotīng.", "Bài bạn hát nghe rất hay.", "你唱的歌很好聽。", 9]
);

Object.assign(hskAssembly, {"杯": {"parts": ["木", "不"], "layout": "horizontal"}, "件": {"parts": ["亻", "牛"], "layout": "horizontal"}, "男": {"parts": ["田", "力"], "layout": "vertical"}, "找": {"parts": ["扌", "戈"], "layout": "horizontal"}, "说": {"parts": ["讠", "兑"], "layout": "horizontal"}, "喝": {"parts": ["口", "曷"], "layout": "horizontal"}, "冷": {"parts": ["冫", "令"], "layout": "horizontal"}});
Object.assign(componentInfo, {"木": ["mù", "gỗ; cây"], "不": ["bù", "không"], "亻": ["rén", "dạng bên trái của 人"], "牛": ["niú", "bò"], "田": ["tián", "ruộng"], "力": ["lì", "sức lực"], "扌": ["shǒu", "dạng bên trái của 手"], "戈": ["gē", "cây qua, binh khí cổ"], "讠": ["yán", "dạng bên trái của 言", "訁"], "兑": ["duì", "đổi", "兌"], "冫": ["bīng", "băng; bộ Băng"], "令": ["lìng", "mệnh lệnh"], "曷": ["hé", "sao; tại sao (văn cổ)"]});
Object.assign(radicalInfo, {"雨": ["Vũ", 8, ["雨"]]});
hskSentences.push(
["这个杯子是我的。", "Zhège bēizi shì wǒ de.", "Cái ly này là của tôi.", "這個杯子是我的。", 10],
["她是商店的售货员。", "Tā shì shāngdiàn de shòuhuòyuán.", "Cô ấy là nhân viên bán hàng của cửa tiệm.", "她是商店的售貨員。", 10],
["请来这边看。", "Qǐng lái zhèbiān kàn.", "Mời bạn qua bên này xem.", "請來這邊看。", 10],
["你有多少钱？", "Nǐ yǒu duōshao qián?", "Bạn có bao nhiêu tiền?", "你有多少錢？", 10],
["这些杯子很好看。", "Zhèxiē bēizi hěn hǎokàn.", "Mấy cái ly này đẹp lắm.", "這些杯子很好看。", 10],
["这个苹果三块钱。", "Zhège píngguǒ sān kuài qián.", "Quả táo này giá ba tệ.", "這個蘋果三塊錢。", 10],
["那些衣服是谁的？", "Nàxiē yīfu shì shéi de?", "Mấy bộ quần áo kia là của ai?", "那些衣服是誰的？", 10],
["我在这儿。", "Wǒ zài zhèr.", "Tôi ở đây.", "我在這兒。", 10],
["你喜欢吃什么水果？", "Nǐ xǐhuan chī shénme shuǐguǒ?", "Bạn thích ăn trái cây gì?", "你喜歡吃什麼水果？", 10],
["今天店里的人很少。", "Jīntiān diàn li de rén hěn shǎo.", "Hôm nay trong tiệm ít người lắm.", "今天店裡的人很少。", 10],
["我要两斤苹果。", "Wǒ yào liǎng jīn píngguǒ.", "Tôi muốn mua hai cân táo (1 kg).", "我要兩斤蘋果。", 10],
["我想吃一个苹果。", "Wǒ xiǎng chī yí ge píngguǒ.", "Tôi muốn ăn một quả táo.", "我想吃一個蘋果。", 10],
["这儿的水果很便宜。", "Zhèr de shuǐguǒ hěn piányi.", "Trái cây ở đây rẻ lắm.", "這兒的水果很便宜。", 10],
["学校前边有一家商店。", "Xuéxiào qiánbian yǒu yì jiā shāngdiàn.", "Phía trước trường có một cửa hàng.", "學校前邊有一家商店。", 10],
["我想买衣服。", "Wǒ xiǎng mǎi yīfu.", "Tôi muốn mua quần áo.", "我想買衣服。", 10],
["她买了两件衣服。", "Tā mǎi le liǎng jiàn yīfu.", "Cô ấy mua hai món quần áo.", "她買了兩件衣服。", 10],
["这个杯子十元。", "Zhège bēizi shí yuán.", "Cái ly này giá mười tệ.", "這個杯子十元。", 10],
["你觉得这件衣服怎么样？", "Nǐ juéde zhè jiàn yīfu zěnmeyàng?", "Bạn thấy cái áo này thế nào?", "你覺得這件衣服怎麼樣？", 10],
["那个杯子太贵了。", "Nàge bēizi tài guì le.", "Cái ly kia mắc quá.", "那個杯子太貴了。", 10],
["我今天穿新衣服。", "Wǒ jīntiān chuān xīn yīfu.", "Hôm nay tôi mặc đồ mới.", "我今天穿新衣服。", 10],
["她是一位女老师。", "Tā shì yí wèi nǚ lǎoshī.", "Cô ấy là giáo viên nữ.", "她是一位女老師。", 10],
["那位男老师姓王。", "Nà wèi nán lǎoshī xìng Wáng.", "Thầy giáo kia họ Vương.", "那位男老師姓王。", 10],
["我的杯子在那儿。", "Wǒ de bēizi zài nàr.", "Cái ly của tôi ở đằng kia.", "我的杯子在那兒。", 10],
["你什么时候去饭店？", "Nǐ shénme shíhou qù fàndiàn?", "Bạn đi nhà hàng lúc nào?", "你什麼時候去飯店？", 11],
["你知不知道那家饭店在哪里？", "Nǐ zhī bu zhīdào nà jiā fàndiàn zài nǎlǐ?", "Bạn có biết nhà hàng đó ở đâu không?", "你知不知道那家飯店在哪裡？", 11],
["爸爸正在找车。", "Bàba zhèngzài zhǎo chē.", "Ba đang tìm xe.", "爸爸正在找車。", 11],
["我在开车呢。", "Wǒ zài kāichē ne.", "Tôi đang lái xe.", "我在開車呢。", 11],
["我读大学呢。", "Wǒ dú dàxué ne.", "Tôi đang học đại học.", "我讀大學呢。", 11],
["姐姐是大学生，她在大学学医。", "Jiějie shì dàxuéshēng, tā zài dàxué xué yī.", "Chị tôi là sinh viên, chị học ngành y ở trường đại học.", "姐姐是大學生，她在大學學醫。", 11],
["弟弟起床了没有？", "Dìdi qǐchuáng le méiyǒu?", "Em trai dậy chưa?", "弟弟起床了沒有？", 11],
["他没起床，还在睡觉呢。", "Tā méi qǐchuáng, hái zài shuìjiào ne.", "Em ấy chưa dậy, vẫn đang ngủ.", "他沒起床，還在睡覺呢。", 11],
["弟弟每天九点睡。", "Dìdi měitiān jiǔ diǎn shuì.", "Mỗi ngày em trai tôi ngủ lúc chín giờ.", "弟弟每天九點睡。", 11],
["我昨天去那里了。", "Wǒ zuótiān qù nàlǐ le.", "Hôm qua tôi đã tới đó.", "我昨天去那裡了。", 11],
["你问谁？", "Nǐ wèn shéi?", "Bạn hỏi ai vậy?", "你問誰？", 11],
["他对我说：「我今天要和小朋友玩。」", "Tā duì wǒ shuō: “Wǒ jīntiān yào hé xiǎopéngyǒu wán.”", "Em ấy nói với tôi “Hôm nay em định chơi với các bạn nhỏ.”", "他對我說：「我今天要和小朋友玩。」", 11],
["这里的天气怎么样？", "Zhèlǐ de tiānqì zěnmeyàng?", "Thời tiết ở đây thế nào?", "這裡的天氣怎麼樣？", 12],
["天冷了。", "Tiān lěng le.", "Trời trở lạnh rồi.", "天冷了。", 12],
["下雨了！", "Xià yǔ le!", "Trời bắt đầu mưa rồi!", "下雨了！", 12],
["今天的雨很大。", "Jīntiān de yǔ hěn dà.", "Hôm nay mưa to.", "今天的雨很大。", 12],
["我觉得有点儿冷。", "Wǒ juéde yǒudiǎnr lěng.", "Tôi thấy hơi lạnh.", "我覺得有點兒冷。", 12],
["昨天没下雪。", "Zuótiān méi xià xuě.", "Hôm qua trời không có tuyết rơi.", "昨天沒下雪。", 12],
["你明天来公司吗？", "Nǐ míngtiān lái gōngsī ma?", "Ngày mai bạn có tới công ty không?", "你明天來公司嗎？", 12],
["哥哥生病了，要去医院看病。", "Gēge shēngbìng le, yào qù yīyuàn kànbìng.", "Anh tôi bị bệnh rồi, phải đến bệnh viện khám.", "哥哥生病了，要去醫院看病。", 12],
["我病了，在家休息。", "Wǒ bìng le, zài jiā xiūxi.", "Tôi bị ốm rồi, đang nghỉ ở nhà.", "我病了，在家休息。", 12],
["这是我的药。", "Zhè shì wǒ de yào.", "Đây là thuốc của tôi.", "這是我的藥。", 12],
["我想喝一点儿水。", "Wǒ xiǎng hē yìdiǎnr shuǐ.", "Tôi muốn uống một chút nước.", "我想喝一點兒水。", 12],
["我想在家休息两天。", "Wǒ xiǎng zài jiā xiūxi liǎng tiān.", "Tôi muốn nghỉ ở nhà hai ngày.", "我想在家休息兩天。", 12],
["我先回家，再吃饭。", "Wǒ xiān huí jiā, zài chī fàn.", "Tôi về nhà trước, rồi mới ăn cơm.", "我先回家，再吃飯。", 12],
["这杯水太热了！", "Zhè bēi shuǐ tài rè le!", "Ly nước này nóng quá!", "這杯水太熱了！", 12]
);

hskSentences.push(['他是我的男朋友。','Tā shì wǒ de nánpéngyou.','Anh ấy là bạn trai tôi.','他是我的男朋友。',3]);

Object.assign(hskAssembly, {"请": {"parts": ["讠", "青"], "layout": "horizontal"}, "给": {"parts": ["纟", "合"], "layout": "horizontal"}, "杯": {"parts": ["木", "不"], "layout": "horizontal"}, "听": {"parts": ["口", "斤"], "layout": "horizontal"}, "晚": {"parts": ["日", "免"], "layout": "horizontal"}, "住": {"parts": ["亻", "主"], "layout": "horizontal"}, "早": {"parts": ["日", "十"], "layout": "vertical"}});
Object.assign(componentInfo, {"讠": ["yán", "dạng bên trái của 言", "訁"], "青": ["qīng", "xanh"], "纟": ["sī", "dạng bên trái của 糸 (tơ)", "糹"], "合": ["hé", "hợp; gộp"], "木": ["mù", "gỗ; cây"], "不": ["bù", "không"], "口": ["kǒu", "miệng"], "斤": ["jīn", "cân (đơn vị khối lượng)"], "日": ["rì", "mặt trời; ngày"], "免": ["miǎn", "tránh, miễn"], "亻": ["rén", "dạng bên trái của 人"], "主": ["zhǔ", "chủ"], "十": ["shí", "mười"]});
hskSentences.push(
["我可以坐这儿吗？", "Wǒ kěyǐ zuò zhèr ma?", "Tôi ngồi đây được không?", "我可以坐這兒嗎？", 13],
["请再说一次。", "Qǐng zài shuō yí cì.", "Bạn nói lại một lần nữa nha.", "請再說一次。", 13],
["我想问你一个问题。", "Wǒ xiǎng wèn nǐ yí ge wèntí.", "Tôi muốn hỏi bạn một câu.", "我想問你一個問題。", 13],
["这家店卖水果。", "Zhè jiā diàn mài shuǐguǒ.", "Tiệm này bán trái cây.", "這家店賣水果。", 13],
["我晚上给妈妈打电话。", "Wǒ wǎnshang gěi māma dǎ diànhuà.", "Tối tôi gọi điện cho mẹ.", "我晚上給媽媽打電話。", 13],
["我想看一下。", "Wǒ xiǎng kàn yíxià.", "Tôi muốn xem thử một chút.", "我想看一下。", 13],
["他是这家饭店的服务员。", "Tā shì zhè jiā fàndiàn de fúwùyuán.", "Anh ấy là nhân viên phục vụ của nhà hàng này.", "他是這家飯店的服務員。", 13],
["王女士，您好！", "Wáng nǚshì, nín hǎo!", "Chào bà Vương!", "王女士，您好！", 13],
["请进。", "Qǐng jìn.", "Mời vào.", "請進。", 13],
["请坐这儿。", "Qǐng zuò zhèr.", "Mời ngồi đây.", "請坐這兒。", 13],
["妈妈给我一个苹果。", "Māma gěi wǒ yí ge píngguǒ.", "Mẹ đưa cho tôi một quả táo.", "媽媽給我一個蘋果。", 13],
["我喝了一杯牛奶。", "Wǒ hē le yì bēi niúnǎi.", "Tôi uống một ly sữa.", "我喝了一杯牛奶。", 13],
["我要这个。", "Wǒ yào zhège.", "Tôi lấy cái này.", "我要這個。", 13],
["你几点吃早饭？", "Nǐ jǐ diǎn chī zǎofàn?", "Bạn ăn sáng lúc mấy giờ?", "你幾點吃早飯？", 13],
["这个多少钱？", "Zhège duōshao qián?", "Cái này bao nhiêu tiền?", "這個多少錢？", 13],
["我早上喜欢吃面包。", "Wǒ zǎoshang xǐhuan chī miànbāo.", "Buổi sáng tôi thích ăn bánh mì.", "我早上喜歡吃麵包。", 13],
["我想吃两个鸡蛋。", "Wǒ xiǎng chī liǎng ge jīdàn.", "Tôi muốn ăn hai quả trứng gà.", "我想吃兩個雞蛋。", 13],
["李先生，请坐。", "Lǐ xiānsheng, qǐng zuò.", "Ông Lý, mời ông ngồi.", "李先生，請坐。", 13],
["这个苹果，我们一人一半。", "Zhège píngguǒ, wǒmen yì rén yíbàn.", "Quả táo này, tụi mình mỗi người một nửa.", "這個蘋果，我們一人一半。", 13],
["我想喝茶。", "Wǒ xiǎng hē chá.", "Tôi muốn uống trà.", "我想喝茶。", 13],
["我上了火车。", "Wǒ shàng le huǒchē.", "Tôi đã lên tàu hỏa.", "我上了火車。", 14],
["火车中午十二点开。", "Huǒchē zhōngwǔ shí’èr diǎn kāi.", "Tàu khởi hành lúc mười hai giờ trưa.", "火車中午十二點開。", 14],
["有些同学在看书，有的在写字。", "Yǒuxiē tóngxué zài kàn shū, yǒude zài xiě zì.", "Một số bạn đang đọc sách, một số bạn đang viết chữ.", "有些同學在看書，有的在寫字。", 14],
["我看了一个电影。", "Wǒ kàn le yí ge diànyǐng.", "Tôi đã xem một bộ phim.", "我看了一個電影。", 14],
["今天我写了三个汉字。", "Jīntiān wǒ xiě le sān ge Hànzì.", "Hôm nay tôi viết được ba chữ Hán.", "今天我寫了三個漢字。", 14],
["我和姐姐都会写汉字。", "Wǒ hé jiějie dōu huì xiě Hànzì.", "Tôi và chị đều biết viết chữ Hán.", "我和姐姐都會寫漢字。", 14],
["你听见老师说话了吗？", "Nǐ tīngjiàn lǎoshī shuōhuà le ma?", "Bạn có nghe thấy thầy nói không?", "你聽見老師說話了嗎？", 14],
["上课的时候，不要说话。", "Shàngkè de shíhou, búyào shuōhuà.", "Trong giờ học, đừng nói chuyện.", "上課的時候，不要說話。", 14],
["我喜欢听老师说汉语。", "Wǒ xǐhuan tīng lǎoshī shuō Hànyǔ.", "Tôi thích nghe cô giáo nói tiếng Trung.", "我喜歡聽老師說漢語。", 14],
["你会写哪些汉字？", "Nǐ huì xiě nǎxiē Hànzì?", "Bạn biết viết những chữ Hán nào?", "你會寫哪些漢字？", 14],
["这个字怎么读？", "Zhège zì zěnme dú?", "Chữ này đọc thế nào?", "這個字怎麼讀？", 14],
["我女儿明年上中学。", "Wǒ nǚ’ér míngnián shàng zhōngxué.", "Con gái tôi năm sau vào học trung học.", "我女兒明年上中學。", 14],
["我弟弟在这所小学上学。", "Wǒ dìdi zài zhè suǒ xiǎoxué shàngxué.", "Em trai tôi học ở trường tiểu học này.", "我弟弟在這所小學上學。", 14],
["哥哥是中学生，妹妹是小学生。", "Gēge shì zhōngxuéshēng, mèimei shì xiǎoxuéshēng.", "Anh trai là học sinh trung học, em gái là học sinh tiểu học.", "哥哥是中學生，妹妹是小學生。", 14],
["哥哥和弟弟一起去上学，他们都很高兴。", "Gēge hé dìdi yìqǐ qù shàngxué, tāmen dōu hěn gāoxìng.", "Anh trai và em trai cùng đi học, cả hai đều rất vui.", "哥哥和弟弟一起去上學，他們都很高興。", 14],
["姐姐和妹妹在家，她们在学汉语。", "Jiějie hé mèimei zài jiā, tāmen zài xué Hànyǔ.", "Chị gái và em gái ở nhà, hai chị em đang học tiếng Trung.", "姐姐和妹妹在家，她們在學漢語。", 14],
["我有两只猫，它们都很小。", "Wǒ yǒu liǎng zhī māo, tāmen dōu hěn xiǎo.", "Tôi có hai con mèo, chúng đều còn nhỏ.", "我有兩隻貓，它們都很小。", 14],
["现在去学校太晚了。", "Xiànzài qù xuéxiào tài wǎn le.", "Giờ mà đi đến trường thì trễ quá rồi.", "現在去學校太晚了。", 14],
["你爱吃哪个菜？", "Nǐ ài chī nǎge cài?", "Bạn thích ăn món nào?", "你愛吃哪個菜？", 15],
["去年我和男朋友去了西安。", "Qùnián wǒ hé nánpéngyou qù le Xī’ān.", "Năm ngoái tôi đi Tây An cùng bạn trai.", "去年我和男朋友去了西安。", 15],
["我在北京住了几年。", "Wǒ zài Běijīng zhù le jǐ nián.", "Tôi đã sống ở Bắc Kinh vài năm.", "我在北京住了幾年。", 15],
["这个地方很好玩儿。", "Zhège dìfang hěn hǎowánr.", "Chỗ này chơi vui lắm.", "這個地方很好玩兒。", 15],
["坐飞机去北京要两个小时。", "Zuò fēijī qù Běijīng yào liǎng ge xiǎoshí.", "Đi máy bay tới Bắc Kinh mất hai tiếng.", "坐飛機去北京要兩個小時。", 15],
["我和家人住在西安。", "Wǒ hé jiārén zhù zài Xī’ān.", "Tôi sống cùng gia đình ở Tây An.", "我和家人住在西安。", 15],
["我明天下午有时间。", "Wǒ míngtiān xiàwǔ yǒu shíjiān.", "Chiều mai tôi có thời gian rảnh.", "我明天下午有時間。", 15],
["爸爸去机场接我。", "Bàba qù jīchǎng jiē wǒ.", "Ba ra sân bay đón tôi.", "爸爸去機場接我。", 15],
["现在去机场太早了。", "Xiànzài qù jīchǎng tài zǎo le.", "Bây giờ ra sân bay thì sớm quá.", "現在去機場太早了。", 15],
["你上午有课？那我们下午见吧。", "Nǐ shàngwǔ yǒu kè? Nà wǒmen xiàwǔ jiàn ba.", "Buổi sáng bạn có tiết hả? Vậy mình gặp nhau buổi chiều nha.", "你上午有課？那我們下午見吧。", 15],
["我们在大兴机场见吧。", "Wǒmen zài Dàxīng Jīchǎng jiàn ba.", "Mình gặp nhau ở sân bay Đại Hưng nha.", "我們在大興機場見吧。", 15],
["我爱吃包子，也爱吃饺子。", "Wǒ ài chī bāozi, yě ài chī jiǎozi.", "Tôi thích ăn bánh bao, cũng thích ăn sủi cảo.", "我愛吃包子，也愛吃餃子。", 15],
["我姐姐会说中文，还会写汉字。", "Wǒ jiějie huì shuō Zhōngwén, hái huì xiě Hànzì.", "Chị tôi nói được tiếng Trung, còn viết được chữ Hán nữa.", "我姐姐會說中文，還會寫漢字。", 15]
);


// Vocabulary sentences are indexed by reviewed lexical sense, never by a
// substring of the displayed glyph. Both study resources read the same
// lesson.patternGroups entries; legacy rows and card-only practice supplement them.
function sentenceContentKey(h){
 return h.normalize('NFKC').trim().replace(/[。！？，.!?,\s]+$/g,'');
}
function buildCardSentenceIndex(){
 const records=new Map(),traditional=new Map();
 for(const [h,p,m,t] of hskSentences)if(t)traditional.set(sentenceContentKey(h),t);
 function add(lesson,row,targets,priority){
  if(!targets?.length)return;
  const [h,p,m,t]=row;
  const key=lesson+'|'+sentenceContentKey(h);
  const prior=records.get(key);
  const next={lesson,row:[h,p,m,t||traditional.get(sentenceContentKey(h))||''],targets:new Set([...(prior?.targets||[]),...targets]),priority};
  if(prior&&prior.priority>priority){prior.targets=next.targets;return;}
  if(!next.row[3]&&prior?.row[3])next.row[3]=prior.row[3];
  records.set(key,next);
 }
 for(const row of hskSentences)add(row[4],row,cardSentenceTargets[row[4]+'|'+row[0]],1);
 for(const lesson of hskLessons)for(const group of lesson.patternGroups||[])for(const row of group.examples){
  add(lesson.id,row,cardSentenceTargets[lesson.id+'|'+row[0]],2);
 }
 for(const extra of cardExtraSentenceRows)add(extra.lesson,extra.row,extra.targets,3);
 const index=new Map();
 for(const record of records.values())for(const id of record.targets){
  if(!index.has(id))index.set(id,[]);
  index.get(id).push(record);
 }
 return index;
}
const cardSentenceIndex=buildCardSentenceIndex();
// Historical component cards predate wordComponent/exampleWord. Only map a
// known semantic host or equivalent sense, rather than guessing from the glyph.
const legacyPartSentenceTargets={
 '1:女':'女-10','1:子':'孩子','2:什':'什么','2:名':'名字','2:字':'名字',
 '2:水':'水-12','1:学':'学-11','1:家':'家-7','2:没':'没-8',
 '4:妈':'妈妈','4:妹':'妹妹','5:休':'休息','6:奶':'牛奶'
};
function sentenceCardContext(card){
 const x=currentCardContext(card);
 if(x.radical||x.kind==='radical'||x.pos==='Bộ thủ')return x;
 const candidates=hskCards.filter(c=>cardId(c)===cardId(x)&&
  (!x.lesson||c.lesson===x.lesson)&&(!x.exampleWord||c.exampleWord===x.exampleWord));
 if(candidates.length===1)return {...x,...candidates[0]};
 const exact=candidates.filter(c=>c.p===x.p&&c.m===x.m);
 return exact.length===1?{...x,...exact[0]}:x;
}
function cardSentenceTarget(card){
 const x=sentenceCardContext(card);
 if(x.radical||x.kind==='radical'||x.pos==='Bộ thủ')return null;
 if(cardId(x)==='又-repeat-13')return '又-13';
 if(x.wordComponent){
  const host=lessonExampleWord(x);
  return host?cardId(host):null;
 }
 if(x.support&&x.kind==='word')return 'support:'+x.h;
 if(x.support){
  const known=legacyPartSentenceTargets[x.lesson+':'+x.h];
  if(known)return known;
  const contextual=hskCards.find(c=>c.wordComponent&&c.lesson===x.lesson&&c.h===x.h&&c.p===x.p&&c.m===x.m);
  return contextual?cardSentenceTarget(contextual):null;
 }
 return cardId(x);
}
function cardSentenceRows(card){
 const x=sentenceCardContext(card),id=cardSentenceTarget(x);
 const graph=cachedKnowledgeCatalogue,node=graph?.get(knowledgeContextKey(x));
 const projected=node?graph.neighbours(node.id,'sense-example').filter(v=>v.outgoing).map(v=>v.node.record):null;
 const records=[...(projected||cardSentenceIndex.get(id)||[])];
 // The original context and its explicit example come first; further
 // reviewed uses from other lessons are accessible without a hard cap.
 const anchor=x.example?sentenceContentKey(x.example):null;
 records.sort((a,b)=>
  Number(b.lesson===x.lesson&&sentenceContentKey(b.row[0])===anchor)-Number(a.lesson===x.lesson&&sentenceContentKey(a.row[0])===anchor)||
  Number(b.lesson===x.lesson)-Number(a.lesson===x.lesson)||a.lesson-b.lesson||b.priority-a.priority);
 const seen=new Set();
 return records.filter(record=>{
  const key=sentenceContentKey(record.row[0]);
  if(seen.has(key))return false;
  seen.add(key);return true;
 }).map(record=>record.row);
}


// Phase 2: a read-only projection of the existing curriculum. These keys are
// knowledge keys, never acquisition IDs or persistence keys.
const knowledgeNamespace='hsk:fltrp-2026:1:';
let cachedKnowledgeCatalogue;
let knowledgeGroups=[];
function registerKnowledgeComparisonGroups(groups){
 knowledgeGroups=groups.slice();cachedKnowledgeCatalogue=undefined;
}

function knowledgeContextKey(card){
 return knowledgeNamespace+'context:'+lessonCardContextKey(card);
}
function knowledgeGlyphKey(h){return knowledgeNamespace+'glyph:'+h;}
function knowledgeRadicalKey(h){return knowledgeNamespace+'radical:'+h;}
function knowledgeWordKey(h){return knowledgeNamespace+'word:'+h;}
function buildKnowledgeCatalogue(){
 const nodes=new Map(),edges=[],adj=new Map(),seen=new Set(),targetIndex=new Map(),byGlyph=new Map(),issues=[];
 function node(id,value){
  if(!nodes.has(id)){nodes.set(id,Object.freeze({id,...value}));adj.set(id,[]);}
  return id;
 }
 function link(from,to,type,meta={}){
  if(!nodes.has(from)||!nodes.has(to)){issues.push(['missing endpoint',from,to,type]);return;}
  if(from===to){issues.push(['self link',from,type]);return;}
  const key=JSON.stringify([from,to,type,meta]);
  if(seen.has(key))return;seen.add(key);
  const edge=Object.freeze({from,to,type,...meta});edges.push(edge);adj.get(from).push(edge);adj.get(to).push(edge);
 }
 function glyph(h){return node(knowledgeGlyphKey(h),{kind:'glyph',h});}
 function word(h){return node(knowledgeWordKey(h),{kind:'word-form',h});}
 function lesson(n){
  const l=hskLessons.find(x=>x.id===n);
  return node(knowledgeNamespace+'lesson:'+n,{kind:'lesson',lesson:n,h:l?.name||String(n),pages:l?.pages||''});
 }
 function context(card,intermediate=false){
  const key=knowledgeContextKey(card);
  const existed=nodes.has(key);
  const value={kind:intermediate?'intermediate':'context',h:card.h,lesson:card.lesson,acquisitionId:cardId(card),card:Object.freeze({...card,...(card.alsoPractisedIn?{alsoPractisedIn:Object.freeze([...card.alsoPractisedIn])}:{})})};
  node(key,value);
  if(existed)return key;
  const form=card.kind==='word'?word(card.h):glyph(card.h);
  link(key,form,'form');link(key,lesson(card.lesson),'in-lesson');
  if(!byGlyph.has(card.h))byGlyph.set(card.h,[]);
  byGlyph.get(card.h).push(key);
  const target=cardSentenceTarget(card);
  if(target){if(!targetIndex.has(target))targetIndex.set(target,[]);targetIndex.get(target).push(key);}
  if(card.traditional&&card.traditional!==card.h){
   const traditional=card.kind==='word'?word(card.traditional):glyph(card.traditional);
   link(form,traditional,'traditional-form',{context:key});
  }
  return key;
 }
 for(const l of hskLessons)lesson(l.id);
 for(const c of hskCards)context(c);
 for(const [h,c] of lessonRadicalCards){
  const key=node(knowledgeRadicalKey(h),{kind:'radical',h,card:Object.freeze({...c})});
  link(glyph(h),key,'radical-form');
 }
 for(const [form,base] of radicalByForm){
  if(form===base||!lessonRadicalCards.has(base))continue;
  link(glyph(form),knowledgeRadicalKey(base),'radical-variant');
 }
 // The same printed 阝 has two different positional radical identities.
 for(const [base,position] of [['阜','Trái'],['邑','Phải']]){
  if(lessonRadicalCards.has(base))link(glyph('阝'),knowledgeRadicalKey(base),'radical-variant',{position});
 }
 const lexicalGlyphs=new Set(hskCards.flatMap(c=>[...c.h]));
 for(const h of lexicalGlyphs){
  const root=glyph(h),map=componentMapFor(h);
  const indexed=radicalByForm.get(characterStructures[h]?.radical);
  if(indexed&&lessonRadicalCards.has(indexed))link(root,knowledgeRadicalKey(indexed),'dictionary-radical');
  for(const r of map.radicals)if(lessonRadicalCards.has(r))link(root,knowledgeRadicalKey(r),'contains-radical');
  for(const [parent] of map.branches){
   const tree=parseCharacterStructure(characterStructures[parent]?.decomposition||'');
   function visit(part,path=[],container=null,index=0){
    if(!part)return;
    if(part.children){part.children.forEach((child,i)=>visit(child,[...path,idsLayouts[part.layout]?.[i]||String(i)],part,i));return;}
    const g=part.glyph;
    if(!g||g==='？'||g===parent)return;
    let r=radicalByForm.get(g);
    if(g==='阝'&&container?.layout==='⿰')r=index===0?'阜':'邑';
    // A modern graphic part is not automatically an etymological component.
    link(glyph(parent),glyph(g),'contains-component',{position:path.join(' · '),radical:r||''});
   }
   visit(tree);
  }
 }
 // Register existing runtime prerequisite words first; these are not new cards.
 for(const c of hskCards){
  const key=knowledgeContextKey(c);
  if(c.wordComponent){
   const host=lessonExampleWord(c);
   if(host)link(key,knowledgeContextKey(host),'example-host');
   else issues.push(['missing host',key]);
  }
  if(c.kind!=='word')continue;
  for(const p of sourceWordPrerequisites(c)){
   const target=knowledgeContextKey(p);
   if(!nodes.has(target))context(p,true);
   link(key,target,'requires-word');
  }
 }
 for(const n of [...nodes.values()].filter(n=>n.card?.kind==='word')){
  const c=n.card,key=n.id;
  function contextFor(h){
   const local=(byGlyph.get(h)||[]).map(id=>nodes.get(id)).filter(n=>n.kind==='context'&&n.card.kind==='character'&&practisedIn(n.card,[c.lesson]));
   const exact=local.filter(n=>n.lesson===c.lesson&&n.card.exampleWord===c.h);
   const candidates=exact.length?exact:local.filter(n=>!n.card.wordComponent);
   return candidates.length===1?candidates[0]:null;
  }
  [...c.h].forEach((h,index)=>{
   link(key,glyph(h),'contains-character',{index});
   const candidate=contextFor(h);
   if(candidate)link(key,candidate.id,'contains-context',{index});
  });
  // Use authored segmentation first; fallback to the existing glyph/prerequisite
  // data. Do not manufacture a reading for a compound from its individual glyphs.
  const explicit=wordParts[c.h];
  const prerequisites=sourceWordPrerequisites(c);
  const units=explicit||(()=>{
   const result=[],chars=[...c.h];
   for(let i=0;i<chars.length;){
    const rest=chars.slice(i).join('');
    const p=prerequisites.find(p=>rest.startsWith(p.h));
    if(p){result.push([p.h,p.p,p.m,p.traditional]);i+=[...p.h].length;continue;}
    const h=chars[i++],local=contextFor(h)?.card,v=lessonReadings[c.lesson]?.[h]||componentReadings[h]||charsInWords[h];
    const reading=h==='儿'&&local?.pos==='Hậu tố uốn lưỡi'?'r':h==='子'&&local?.pos==='Hậu tố'?'zi':local?.p||v?.[0]||'';
    result.push([h,reading,local?.m||v?.[1]||'',local?.traditional||v?.[2]||h]);
   }
   return result;
  })();
  if(units.map(r=>r[0]).join('')!==c.h){issues.push(['word unit reconstruction',key]);continue;}
  units.forEach(([h,p,m,t],index)=>{
   const local=[...h].length===1?contextFor(h)?.card:null;
   // Authored occurrence readings take priority (e.g. zi, r). Preserve
   // repeated occurrence explanations, but use the revised exact host gloss
   // for non-repeated glyphs.
   const exact=local?.exampleWord===c.h&&[...c.h].filter(ch=>ch===h).length===1;
   const meaning=exact?local.m:m;
   const host=typeof soundHostReadings!=='undefined'?soundHostReadings[c.h]:null;
   const hostReading=host&&Object.prototype.hasOwnProperty.call(host,h);
   const reading=hostReading?(host[h]===null?'r':host[h]):p;
   link(key,[...h].length===1?glyph(h):word(h),'word-unit',{
    index,reading:reading||'',meaning:meaning||'',traditional:t||local?.traditional||h,
    readingBasis:hostReading?'reviewed-host-reading':explicit?'authored-unit':'existing-card-or-prerequisite'
   });
  });
 }
 // Explicit authored sentence links, including generated intermediate words
 // and legacy component aliases, use the same resolver as the card reader.
 for(const [target,records] of cardSentenceIndex){
  const contexts=targetIndex.get(target)||[];
  if(!contexts.length)issues.push(['unresolved sentence target',target]);
  for(const record of records){
   const id=node(knowledgeNamespace+'sentence:'+record.lesson+'|'+sentenceContentKey(record.row[0]),{
    kind:'sentence',lesson:record.lesson,h:record.row[0],row:Object.freeze([...record.row]),record:Object.freeze({lesson:record.lesson,row:Object.freeze([...record.row]),priority:record.priority})
   });
   link(id,lesson(record.lesson),'in-lesson');
   for(const key of contexts)link(key,id,'sense-example',{target});
  }
 }
 // Historical analyses are context-specific, separate from modern IDS.
 // Existing source references are recorded, not independently verified here.
 if(typeof characterReview==='function'){
  for(const n of [...nodes.values()].filter(n=>n.card&&!n.card.radical)){
   const c=n.card;
   for(const [index,h] of [...c.h].entries()){
    const review=characterReview(h,c);
    const reviewSources=Object.freeze([...(review?.sources||[])]);
    const evidence=typeof learnerOriginEvidence!=='undefined'?learnerOriginEvidence[review?.form]||learnerOriginEvidence[h]:null;
    const noteEvidence=evidence?Object.freeze({...evidence}):null;
    const sources=Object.freeze([...new Set([...reviewSources,...(noteEvidence?[noteEvidence.url]:[])])]);
    const type=characterLiushu(h,c);
    const parts=Object.freeze((review?.parts||[]).map(p=>Object.freeze({...p,...(p.sound?{sound:Object.freeze({...p.sound})}:{})})));
    const id=node(n.id+':analysis:'+index,{kind:'origin-analysis',h,index,type,form:review?.form||h,review:review?Object.freeze({...review,parts,sources:reviewSources}):null,
     sources,noteEvidence,sourceStatus:sources.length?'recorded-reference':'not-independently-verified',
     learningNote:typeof learnerReadingNotes!=='undefined'?(learnerReadingNotes[review?.form]||learnerReadingNotes[h]||''):''
    });
    link(n.id,id,'origin-analysis',{index});
    for(const [partIndex,p] of parts.entries()){
     if(p.glyph&&p.glyph!=='？')link(id,glyph(p.glyph),'analysis-part',{index:partIndex,role:p.kind||'component'});
    }
   }
  }
 }
 // Comparison groups are hyperedges: preserve authored group IDs, kind and
 // exact matching predicates instead of conflating glyphs or making new senses.
 for(const group of knowledgeGroups){
  const key=node(knowledgeNamespace+'comparison:'+group.id,{kind:'comparison',h:group.title||group.id,groupId:group.id,comparisonKind:group.kind||'usage',soundMode:group.soundMode||''});
  for(const n of [...nodes.values()].filter(n=>n.kind==='context'||n.kind==='radical')){
   if(knowledgeComparisonMatches(n.card,group))link(n.id,key,'confusable-with',{kind:group.kind||'usage'});
  }
 }
 const frozenNodes=Object.freeze([...nodes.values()]),frozenEdges=Object.freeze(edges);
 return Object.freeze({
  nodes:frozenNodes,edges:frozenEdges,issues:Object.freeze(issues.map(Object.freeze)),
  get:id=>nodes.get(id),
  neighbours:(id,type)=>Object.freeze((adj.get(id)||[]).filter(e=>!type||e.type===type).map(e=>Object.freeze({edge:e,node:nodes.get(e.from===id?e.to:e.from),outgoing:e.from===id}))),
  contexts:h=>Object.freeze((byGlyph.get(h)||[]).map(id=>nodes.get(id))),
  sentenceTargets:id=>Object.freeze((targetIndex.get(id)||[]).map(key=>nodes.get(key)))
 });
}
function knowledgeCatalogue(){return cachedKnowledgeCatalogue||=(buildKnowledgeCatalogue());}
function knowledgeWordHosts(card){
 const g=knowledgeCatalogue();
 const host=g.neighbours(knowledgeContextKey(card),'example-host').filter(x=>x.outgoing).map(x=>x.node.card);
 const others=g.neighbours(knowledgeGlyphKey(card.h),'contains-character').filter(x=>!x.outgoing&&x.node.lesson===card.lesson&&x.node.kind==='context').map(x=>x.node.card);
 return [...new Map([...host,...others].map(c=>[knowledgeContextKey(c),c])).values()];
}
function knowledgeWordRows(card){
 const g=knowledgeCatalogue(),n=knowledgeCardNode(card);
 if(!n||n.card?.kind!=='word')return null;
 return g.neighbours(n.id,'word-unit').filter(x=>x.outgoing).sort((a,b)=>a.edge.index-b.edge.index).map(({node,edge})=>[node.h,edge.reading,edge.meaning,edge.traditional]);
}
function knowledgeCardNode(card){
 if(!card)return null;
 const g=knowledgeCatalogue();
 if(card.radical||card.kind==='radical'||card.pos==='Bộ thủ')return g.get(knowledgeRadicalKey(radicalByForm.get(card.h)||card.h))||null;
 return g.get(knowledgeContextKey(currentCardContext(card)))||g.get(knowledgeContextKey(sentenceCardContext(card)))||null;
}
// This is a local, read-only disclosure in the existing detail reader, not
// an answer hint, new route, game, or acquisition action.
function knowledgeRelationsHTML(card,displayedRadicalExamples=new Set()){
 const g=knowledgeCatalogue(),center=knowledgeCardNode(card);
 if(!center)return '';
 const limit=Math.max(card.lesson||0,typeof lessonState==='undefined'?0:lessonState.current||0);
 const groups=[];
 const describe=n=>n.card?[n.h,n.card.p,n.card.m]:[n.h,'',''];
 function add(title,list){
  const seen=new Set(),rows=[];
  for(const n of list){
   if(!n||n.id===center.id||seen.has(n.id))continue;
   seen.add(n.id);rows.push(describe(n));
  }
  if(rows.length)groups.push('<section class="study-examples"><h3>'+structureText(title)+'</h3><div class="example-chips">'+rows.map(([h,p,m])=>'<details class="example-chip"><summary><b lang="zh-CN">'+structureText(h)+'</b>'+(p?'<span>'+structureText(p)+'</span>':'')+'</summary><p>'+structureText(m||h)+'</p></details>').join('')+'</div></section>');
 }
 const related=(id,type,direction)=>g.neighbours(id,type).filter(x=>direction===undefined||x.outgoing===direction).map(x=>x.node);
 if(center.kind==='radical'){
  const variants=related(center.id,'radical-variant',false);
  add('Dạng chữ của bộ',variants);
  // Keep dictionary-radical identity in the graph, but avoid self examples,
  // repeated glyphs across contextual cards and already rendered examples.
  const shown=new Set([center.h,card.h,...displayedRadicalExamples,...variants.map(n=>n.h)]);
  const containing=[];
  for(const n of related(center.id,'contains-radical',false)){
   if(shown.has(n.h))continue;
   const eligible=g.contexts(n.h).filter(c=>c.lesson<=limit&&c.card.kind==='character');
   if(!eligible.length)continue;
   const example=eligible.find(c=>!c.card.support)||eligible[0];
   shown.add(n.h);containing.push(example);
  }
  add('Chữ chứa bộ',containing);
 }else{
  if(card.kind==='word'){
   add('Từ cần biết trước',related(center.id,'requires-word',true));
   add('Chữ trong từ',related(center.id,'contains-context',true));
  }else{
   const form=knowledgeGlyphKey(card.h);
   add('Bộ thủ liên quan',related(form,'contains-radical',true));
   add('Thành phần chữ',related(form,'contains-component',true));
   add('Từ có chữ này',related(form,'contains-character',false).filter(n=>n.lesson<=limit));
   add('Từ chủ của thẻ',related(center.id,'example-host',true));
  }
  add('Từ ghép dùng từ này',related(center.id,'requires-word',false).filter(n=>n.lesson<=limit));
 }
 return groups.length?'<details class="nested-components knowledge-relations"><summary>Liên kết kiến thức</summary>'+groups.join('')+'</details>':'';
}
// Shared comparison relation adapter: keeps the authored practice predicates
// and distinct shape/usage/sound semantics intact.
function knowledgeComparisonMatches(entry,group){
 return group.kind==='sound'
  ?group.words.some(word=>soundCardMatch(word,entry))
  :(group.kind==='shape'||!entry.radical)&&group.words.some(word=>word.h===entry.h||
    (group.kind==='shape'&&entry.radical&&word.radical===(radicalByForm.get(entry.h)||entry.h)));
}
function knowledgeComparisonGroups(cards,groups){
 const graph=knowledgeCatalogue(),ids=new Set(),unresolved=[];
 for(const card of cards){
  const n=knowledgeCardNode(card);
  // Legacy cards or projected snapshots with different readings retain
  // their original predicate; a glyph match must not change their sense.
  if(!n||n.card?.p!==card.p||n.card?.exampleWord!==card.exampleWord){unresolved.push(card);continue;}
  for(const x of graph.neighbours(n.id,'confusable-with'))ids.add(x.node.groupId);
 }
 const registered=new Set(knowledgeGroups.map(g=>g.id));
 return groups.filter(group=>registered.has(group.id)
  ?ids.has(group.id)||unresolved.some(c=>knowledgeComparisonMatches(c,group))
  :cards.some(c=>knowledgeComparisonMatches(c,group)));
}
function knowledgeComponentMap(h){
 const source=componentMapFor(h),graph=cachedKnowledgeCatalogue;
 if(!graph?.get(knowledgeGlyphKey(h)))return source;
 const projected=graph.neighbours(knowledgeGlyphKey(h),'contains-radical').filter(x=>x.outgoing).map(x=>x.node.h);
 // Non-curriculum shapes may only exist as nested or historical forms.
 // Keep the original modern structure and ordered radical resolver.
 return projected.length===source.radicals.size&&projected.every(r=>source.radicals.has(r))
  ?{radicals:new Set(projected),branches:source.branches}:source;
}
function knowledgeLessonComparisonGroups(lesson,groups){
 if(!lesson)return groups;
 const cards=hskCards.filter(c=>c.lesson===lesson);
 const matched=new Set(knowledgeComparisonGroups(cards,groups).map(g=>g.id));
 const radicals=hskLessons.find(l=>l.id===lesson)?.radicals||[];
 return groups.filter(group=>matched.has(group.id)||(group.kind==='shape'&&group.words.some(w=>radicals.includes(w.radical||w.h))));
}
function knowledgeOriginAnalysis(h,card){
 if(!card)return null;
 const node=knowledgeCardNode(card);
 if(!node)return null;
 return knowledgeCatalogue().neighbours(node.id,'origin-analysis').find(x=>x.node.h===h)?.node||null;
}
