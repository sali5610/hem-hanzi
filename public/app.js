// Use media volume for lesson audio, including when the iPhone ringer is silent.
try {
 const session = window.navigator?.audioSession;
 if (session) session.type = 'playback';
} catch {
 // Some browsers do not support changing the audio session type.
}

const $=s=>document.querySelector(s);
// Focus follows intentional keyboard navigation, not touch/mouse route changes.
let appKeyboardFocus=false;
document.addEventListener('keydown',event=>{
 if(!event.altKey&&!event.ctrlKey&&!event.metaKey)appKeyboardFocus=true;
},true);
for(const event of ['pointerdown','touchstart','mousedown']){
 document.addEventListener(event,()=>{appKeyboardFocus=false},true);
}
document.addEventListener('click',event=>{
 if(event.isTrusted&&event.detail===0)appKeyboardFocus=true;
},true);
function focusForKeyboard(target){
 if(appKeyboardFocus&&target&&target.isConnected!==false)target.focus({preventScroll:true});
}
function prefersReducedMotion(){return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true;}
function focusGameContinuation(){
 if(!appKeyboardFocus||$('#playpage').hidden||$('#detail').open||$('#complete').open||$('#settings-dialog').open)return;
 if(!$('#round-actions').hidden){
  focusForKeyboard($('#continue-round').hidden?$('#show-results'):$('#continue-round'));return;
 }
 if(mode===4){
  focusForKeyboard(assemblyRevealed?$('#nextassembly'):assemblySlots.includes(null)?document.querySelector('#board [data-piece]:not([disabled])'):$('#checkassembly'));return;
 }
 focusForKeyboard(document.querySelector('#board [data-i]:not([disabled])'));
}

const roots=[['木','mù','cây; gỗ','','木 là bộ Mộc; xuất hiện trong 林 (rừng), 森 (rừng rậm).'],['水','shuǐ','nước','','水 là bộ Thủy. Dạng thường gặp bên trái chữ là 氵, như trong 河.'],['火','huǒ','lửa','','火 là bộ Hỏa; có biến thể 灬 trong nhiều chữ.'],['口','kǒu','miệng','','口 là bộ Khẩu, thường liên quan đến miệng hoặc hoạt động nói, ăn, uống.'],['日','rì','mặt trời; ngày','','日 là bộ Nhật. Đừng nhầm với 目 (mắt), có thêm một nét ngang bên trong.'],['山','shān','núi','','山 là bộ Sơn, liên quan đến núi.']].map(([h,p,m,e,n])=>({h,p,m,e,n,pos:'Danh từ',cat:'Danh từ & Địa điểm',color:'Hồng nhạt',bg:'#fae4e7'}));
const families=[{r:'氵',name:'Thủy',items:[['河','hé','sông',''],['海','hǎi','biển','']],note:'河 và 海 cùng có 氵, dạng của 水. Phần này gợi lĩnh vực nghĩa nước; 可 và 每 là các thành phần còn lại. Cùng bộ không có nghĩa là đọc giống nhau.'},{r:'木',name:'Mộc',items:[['林','lín','rừng',''],['森','sēn','rừng rậm','']],note:'林 gồm hai 木; 森 gồm ba 木. Cả hai tra theo bộ 木, cùng liên quan đến cây và rừng.'},{r:'口',name:'Khẩu',items:[['吃','chī','ăn',''],['喝','hē','uống','']],note:'吃 và 喝 cùng có bộ 口, gợi hoạt động của miệng. Đây là hai chữ khác nhau, không phải hai chữ đồng nghĩa.'}];
const words=[['水果','shuǐguǒ','trái cây','','水 (nước) + 果 (quả) → 水果 (trái cây).'],['火山','huǒshān','núi lửa','','火 (lửa) + 山 (núi) → 火山 (núi lửa).'],['人口','rénkǒu','dân số','','人 (người) + 口 (miệng; cũng dùng để đếm người trong gia đình) → 人口 (dân số).'],['木马','mùmǎ','ngựa gỗ','','木 (gỗ) + 马 (ngựa) → 木马 (ngựa gỗ).'],['火车站','huǒchēzhàn','ga tàu hỏa','','火车 (tàu hỏa) + 站 (trạm, ga) → 火车站.'],['图书馆','túshūguǎn','thư viện','','图书 (sách) + 馆 (cơ sở, tòa nhà) → 图书馆.']].map(([h,p,m,e,n])=>({h,p,m,e,n,pos:'Danh từ',cat:'Danh từ & Địa điểm',color:'Hồng nhạt',bg:'#fae4e7'}));
const illustrations={"木": "tree", "水": "water", "火": "fire", "口": "mouth", "日": "sun", "山": "mountain", "河": "river", "海": "sea", "林": "forest", "森": "dense-forest", "吃": "eat", "喝": "drink", "水果": "fruit", "火山": "volcano", "人口": "population", "木马": "wooden-horse", "火车站": "train-station", "图书馆": "library"};
// Resolve art from today's catalog, including when an old saved card has no image metadata.
const vocabularyArt = new Map();
const componentArt = new Map();
for (const card of hskCards) {
 if (card.support) {
  if (card.h.length === 1 && !illustrations[card.h]) {
   const asset = 'hsk/part-' + card.h.codePointAt(0).toString(16);
   // Retired vocabulary IDs retain exact artwork, but are not generic component art.
   if (!card.legacyAlias) componentArt.set(card.h, asset);
   if (card.componentImage) componentArt.set(cardId(card), 'hsk/' + card.componentImage);
  }
  continue;
 }
 const key = Array.from(card.h, ch => ch.codePointAt(0).toString(16)).join('-');
 const asset = 'hsk/' + (card.image || 'u' + key);
 vocabularyArt.set(cardId(card), asset);
 if (!vocabularyArt.has(card.h)) vocabularyArt.set(card.h, asset);
}

const radicalImages = {"一":1,"丨":2,"丶":3,"丿":4,"乙":5,"亅":6,"二":7,"亠":8,"人":9,"儿":10,"入":11,"八":12,"冂":13,"冖":14,"冫":15,"几":16,"凵":17,"刀":18,"力":19,"勹":20,"匕":21,"匚":22,"匸":23,"十":24,"卜":25,"卩":26,"厂":27,"厶":28,"又":29,"口":30,"囗":31,"土":32,"士":33,"夂":34,"夊":35,"夕":36,"大":37,"女":38,"子":39,"宀":40,"寸":41,"小":42,"尢":43,"尸":44,"屮":45,"山":46,"巛":47,"川":47,"工":48,"己":49,"巾":50,"干":51,"幺":52,"广":53,"廴":54,"廾":55,"弋":56,"弓":57,"彐":58,"彑":58,"彡":59,"彳":60,"心":61,"忄":61,"㣺":61,"戈":62,"戶":63,"户":63,"手":64,"扌":64,"支":65,"攴":66,"攵":66,"文":67,"斗":68,"斤":69,"方":70,"无":71,"旡":71,"日":72,"曰":73,"月":74,"木":75,"欠":76,"止":77,"歹":78,"歺":78,"殳":79,"毋":80,"比":81,"毛":82,"氏":83,"气":84,"水":85,"氵":85,"氺":85,"火":86,"灬":86,"爪":87,"爫":87,"父":88,"爻":89,"爿":90,"丬":90,"片":91,"牙":92,"牛":93,"牜":93,"犬":94,"犭":94,"玄":95,"玉":96,"王":96,"玊":96,"瓜":97,"瓦":98,"甘":99,"生":100,"用":101,"田":102,"疋":103,"疒":104,"癶":105,"白":106,"皮":107,"皿":108,"目":109,"矛":110,"矢":111,"石":112,"示":113,"礻":113,"禾":115,"亻":9,"刂":18,"⺌":42,"禸":114,"穴":116,"立":117,"竹":118,"⺮":118,"米":119,"糸":120,"糹":120,"纟":120,"缶":121,"网":122,"羊":123,"羽":124,"老":125,"而":126,"耒":127,"耳":128,"聿":129,"肉":130,"臣":131,"自":132,"至":133,"臼":134,"舌":135,"舛":136,"舟":137,"艮":138,"色":139,"艸":140,"虍":141,"虫":142,"血":143,"行":144,"衣":145,"襾":146,"見":147,"角":148,"言":149,"讠":149,"谷":150,"豆":151,"豕":152,"豸":153,"貝":154,"赤":155,"走":156,"足":157,"身":158,"車":159,"辛":160,"辰":161,"辵":162,"邑":163,"酉":164,"釆":165,"里":166,"金":167,"長":168,"門":169,"阜":170,"隶":171,"隹":172,"雨":173,"青":174,"非":175,"面":176,"革":177,"韋":178,"韭":179,"音":180,"頁":181,"風":182,"飛":183,"食":184,"首":185,"香":186,"馬":187,"骨":188,"高":189,"髟":190,"鬥":191,"鬯":192,"鬲":193,"鬼":194,"魚":195,"鳥":196,"鹵":197,"鹿":198,"麥":199,"麻":200,"黃":201,"黍":202,"黑":203,"黹":204,"黽":205,"鼎":206,"鼓":207,"鼠":208,"鼻":209,"齊":210,"齒":211,"龍":212,"龜":213,"龠":214,"⺶":123,"耂":125,"肀":129,"⺼":130,"艹":140,"衤":145,"覀":146,"西":146,"见":147,"贝":154,"车":159,"辶":162,"⻏":163,"钅":167,"长":168,"镸":168,"门":169,"⻖":170,"韦":178,"页":181,"风":182,"飞":183,"飠":184,"饣":184,"马":187,"鱼":195,"鸟":196,"卤":197,"麦":199,"黄":201,"黾":205,"齐":210,"齿":211,"龙":212,"龟":213};
// Paper colors sampled from the outer edges of the radical illustrations.
const radicalPaper = {"1":"#faf2e6","2":"#faf2e5","3":"#faf2e5","4":"#faf2e5","5":"#faf2e8","6":"#faf2e5","7":"#faf2e8","8":"#faf2e7","9":"#f9f0e5","10":"#f9f1e7","11":"#f9f0e5","12":"#f9f1e7","13":"#faf2e6","14":"#f9f1e5","15":"#faf3e9","16":"#faf2e7","17":"#faf2e6","18":"#faf2e6","19":"#faf2e5","20":"#faf2e7","21":"#fbf3e7","22":"#f9f1e6","23":"#f9f1e6","24":"#faf1e7","25":"#fbf3e7","26":"#faf1e6","27":"#faf2e8","28":"#f8f0e5","29":"#f9f0e5","30":"#faf2e6","31":"#faf1e5","32":"#faf2e7","33":"#f9f0e5","34":"#f9f1e7","35":"#faf2e7","36":"#f9f1e5","37":"#faf2e7","38":"#fbf2e6","39":"#faf2e8","40":"#f9f1e6","41":"#faf2e7","42":"#fbf2e6","43":"#faf2e7","44":"#faf3e7","45":"#faf2e8","46":"#f9f1e6","47":"#faf2e7","48":"#faf1e6","49":"#faf1e5","50":"#f9f2e7","51":"#f9f1e6","52":"#faf2e7","53":"#faf3e8","54":"#fbf2e5","55":"#f9f2e8","56":"#faf1e6","57":"#faf2e7","58":"#faf1e6","59":"#faf2e7","60":"#faf2e6","61":"#faf2e7","62":"#faf2e7","63":"#faf2e8","64":"#f9f2e7","65":"#faf2e6","66":"#faf2e7","67":"#faf2e7","68":"#f9f1e5","69":"#f9f1e5","70":"#faf2e7","71":"#fbf1e4","72":"#faf1e4","73":"#faf1e5","74":"#faf2e8","75":"#faf3ea","76":"#faf2e6","77":"#faf1e6","78":"#faf2e7","79":"#faf2e6","80":"#f9f1e5","81":"#f9f1e6","82":"#f9f1e6","83":"#fbefe0","84":"#f9f1e7","85":"#f9f1e7","86":"#f9f1e6","87":"#faf2e8","88":"#faefe2","89":"#faf3e8","90":"#faf2e7","91":"#faf2e8","92":"#fbf3e9","93":"#faf2e7","94":"#fbf3e8","95":"#faf1e6","96":"#faf1e6","97":"#f9f1e6","98":"#faf2e6","99":"#faf2e8","100":"#faf1e6","101":"#f9f1e7","102":"#faf2e7","103":"#faf2e8","104":"#faf2e7","105":"#faf1e5","106":"#faf2e9","107":"#faf2e7","108":"#f9f1e7","109":"#faf2e5","110":"#faf1e6","111":"#faf2e7","112":"#f9f1e7","113":"#fbf3e8","114":"#fcf2e2","115":"#faf2e8","116":"#faf2e8","117":"#faf1e5","118":"#f9f2e7","119":"#f9f2e8","120":"#f6eee4","121":"#f9f1e6","122":"#faf1e7","123":"#faf2e7","124":"#faf1e6","125":"#fbf1e5","126":"#faf1e6","127":"#f9f1e6","128":"#f9f1e6","129":"#f9f1e5","130":"#f9f0e4","131":"#f9f0e5","132":"#f9eddd","133":"#faf2e7","134":"#f9f1e6","135":"#faf2e8","136":"#faf1e6","137":"#faf1e6","138":"#f9f0e5","139":"#f9f1e6","140":"#faf1e8","141":"#faf1e7","142":"#fbf1e7","143":"#faf0e6","144":"#fbf2e7","145":"#faf0e5","146":"#faf1e7","147":"#faeedf","148":"#fbf1e6","149":"#faf2e3","150":"#faf1e6","151":"#faf1e7","152":"#fbf7f1","153":"#f8f4ee","154":"#faf6f0","155":"#f8f4ee","156":"#f8f3ec","157":"#f9f6ef","158":"#f8f5ee","159":"#f8f5ee","160":"#f8f5ef","161":"#f9f4ee","162":"#f8ead7","163":"#faefe0","164":"#f9f1e4","165":"#faeedf","166":"#f9eddf","167":"#faf1e5","168":"#f8efe2","169":"#faf2e8","170":"#faf2e5","171":"#f9f0e3","172":"#f8f1e6","173":"#f8f0e7","174":"#f8f1e6","175":"#faf1e4","176":"#faf3e7","177":"#fbf4e8","178":"#f9f2e7","179":"#faf2e6","180":"#f8f1e7","181":"#faf2e6","182":"#fbf1e5","183":"#faf1e5","184":"#faf1e6","185":"#faf1e5","186":"#faf2e6","187":"#faf2e5","188":"#fbf2e4","189":"#faf1e4","190":"#faf1e3","191":"#faf2e5","192":"#fbf1e3","193":"#faf1e5","194":"#fbf1e3","195":"#faf2e6","196":"#faf1e5","197":"#faf1e4","198":"#faf2e5","199":"#faf2e6","200":"#faf2e5","201":"#faf0e2","202":"#faf2e6","203":"#faf1e4","204":"#faf1e5","205":"#faf2e5","206":"#faf1e4","207":"#fbf2e5","208":"#faf2e6","209":"#faf2e5","210":"#fbf2e5","211":"#faf2e6","212":"#faf1e4","213":"#fbf1e4","214":"#faf2e5"};
const prerequisiteArt = {
 客气:'part-5ba2', 关系:'part-7cfb', 面条:'l5-9762-6761-513f',
 出租:'part-79df', 售货:'part-552e', 有点:'l12-6709-70b9-513f',
 一点:'l12-4e00-70b9-513f', 服务:'part-670d-serve', 好玩:'l15-597d-73a9-513f'
};
// These existing part illustrations were checked against the pictured sense.
const reviewedPartGlyphs = new Set(Array.from(
 '一不习书事租可非公些京人今他们休作你出前务北医午半友司同名听员哥哪售商喜场外女奶她妈妹姐字学孩它客少工市师常年床店弟影息我房手打早时星昨晚有朋期机条杯果校桌椅欢没法泰爸牛玩班电男病米系脑蛋衣视认识话语说请读谢货超车边这那钟问院题饭饺高'
));
const contextualParts={
  生:{'người học':'part-751f-student','phát sinh, bắt đầu mắc bệnh':'part-75c5'},
  下:{'lần, lượt (trong 一下)':'part-4e0b-once'},
  现:{'hiện tại, ngay lúc này':'part-65f6'},
  个:{'lượng từ chung':'l4-4e2a','lượng từ chung; đọc nhẹ ge trong 这个':'l4-4e2a'}
 };
const reviewedPartSenses={
  大:['lớn'],小:['nhỏ','nhỏ; tiểu'],包:['gói'],儿:['con, con trai'],子:['con'],
  服:['quần áo; đọc nhẹ fu trong 衣服'],气:['khí; không khí'],看:['nhìn'],
  见:['gặp'],觉:['giấc ngủ trong 睡觉'],起:['dậy, đứng lên'],间:['gian, phòng'],
  面:['mì; bột mì'],家:['nhà, gia đình']
 };
// Approved concept art is shared across lessons and legacy card snapshots.
const sharedCharacterArt=Object.freeze({
 '学':'hsk/modern-classroom-learning',
 // Approved numeral glyphs, not pictures of quantities to count at thumbnail size.
 '零':'hsk/numeral-brush-0','一':'hsk/numeral-brush-1','二':'hsk/numeral-brush-2',
 '三':'hsk/numeral-brush-3','四':'hsk/numeral-brush-4','五':'hsk/numeral-brush-5',
 '六':'hsk/numeral-brush-6','七':'hsk/numeral-brush-7','八':'hsk/numeral-brush-8',
 '九':'hsk/numeral-brush-9','十':'hsk/numeral-brush-10','百':'hsk/numeral-brush-100',
 '千':'hsk/numeral-brush-1000','两':'hsk/numeral-brush-2-classifier'
});
function wordPartImage(d){
 if(sharedCharacterArt[d.h])return sharedCharacterArt[d.h];
 const host=lessonExampleWord(d);
 const hostAsset=host && vocabularyArt.get(cardId(host));
 const exact=d.componentImage && 'hsk/'+d.componentImage;
 if(d.h==='影' && d.m==='hình ảnh')return 'hsk/part-5f71';
 if(exact && exact!==hostAsset)return exact;
 if(d.h==='天' && d.m==='ngày')return 'hsk/l12-5929-day';
 if(d.h==='火' && d.m.startsWith('lửa'))return 'fire';
 if(d.h==='关' && d.m.startsWith('liên quan'))return 'hsk/part-7cfb';
 const contextual=contextualParts[d.h]?.[d.m];
 if(contextual && 'hsk/'+contextual!==hostAsset)return 'hsk/'+contextual;
 const equivalent=hskCards.find(c=>!c.support && c.kind==='character' && c.h===d.h && c.m===d.m && c.p===d.p);
 const sameSense=equivalent && vocabularyArt.get(cardId(equivalent));
 if(sameSense && sameSense!==hostAsset)return sameSense;
 if(reviewedPartGlyphs.has(d.h) || reviewedPartSenses[d.h]?.includes(d.m))
  return 'hsk/part-'+d.h.codePointAt(0).toString(16);
 return '';
}
// Keep the original scene keys for saved plans whose page indices depend on them.
function cardImage(card) {
 if(card.courseKey&&card.image)return card.image;
 const d=currentCardContext(card);
 if(d.wordComponent&&d.h==='胡'&&d.exampleWord==='胡医生')return 'hsk/surname-hu';
 if(d.wordComponent&&d.h==='现'&&d.exampleWord==='现在')return 'hsk/right-now';
 if(d.wordComponent&&d.h==='生'&&d.exampleWord==='生病')return 'hsk/first-symptom';
 if(d.wordComponent&&d.h==='生'&&d.exampleWord==='医生')return 'hsk/professional-badge';
 if(d.wordComponent&&d.h==='关'&&d.exampleWord==='没关系')return 'hsk/related-puzzle';
 if(d.h==='呢'&&d.lesson===7&&!d.radical)return 'hsk/emphasis-umbrella';
 return originalScene(card);
}
function originalScene(card) {
 if(card.componentOnly)return '';
 if(card.radical || card.pos==='Bộ thủ' || cardType(card)==='radical'){
  const number=radicalImages[card.h];
  return number ? 'radicals/'+number : '';
 }
 const d=currentCardContext(card);
 if(sharedCharacterArt[d.h])return sharedCharacterArt[d.h];
 if(d.wordComponent)return wordPartImage(d);
 if(d.support && prerequisiteArt[d.h])return 'hsk/'+prerequisiteArt[d.h];
 const exact=d.support ? d.componentImage : d.image;
 if(exact)return 'hsk/'+exact;
 const basic=componentArt.get(cardId(d)) || illustrations[d.h] || componentArt.get(d.h);
 const vocabulary=vocabularyArt.get(cardId(d)) || vocabularyArt.get(d.h);
 return d.support || !d.hsk ? basic || vocabulary : vocabulary || basic;
}
// Quiz clues are not the study-card explanations: no answer glyphs before a match.
const quizMeaningOverrides = new Map([
 ["bên trong; thường đọc nhẹ li sau danh từ (家里), đọc lǐ trong 里边","bên trong"],
 ["mép, cạnh (danh từ biān); hậu tố chỉ phía, nơi chốn đọc nhẹ bian (前边、外边)","mép, cạnh, phía"],
 ["cốc, ly; trong 一杯 dùng làm lượng từ đếm đồ uống theo cốc","cốc, ly"],
 ["khí; trong 客气 gợi thái độ, cách cư xử","khí, hơi"],
 ["siêu, vượt mức thường; rút từ 超级 trong 超市","siêu, vượt mức thường"],
 ["đông khi đứng riêng; trong 东西 học nguyên từ chỉ đồ vật, không gán nghĩa đồ vật cho 东","phía đông khi đứng riêng"],
 ["tây khi đứng riêng; đọc nhẹ xi trong 东西 chỉ đồ vật, không dịch riêng","phía tây khi đứng riêng"],
 ["thấy; đứng sau 看 để chỉ kết quả đã nhìn thấy","thấy, nhìn thấy"],
 ["người thuộc một nghề hoặc nhóm; trong 医生 chỉ người làm nghề chữa bệnh","người làm nghề chữa bệnh trong từ “bác sĩ”"],
 ["trắng, sáng; trong 白天 gợi phần thời gian có ánh sáng ban ngày","trắng, sáng"],
 ["phía, bên; đọc theo từ chủ 这边 (zhèbiān)","phía, bên"],
 ["đọc pián trong từ cố định 便宜 (rẻ), khác biàn trong 方便","thành phần của từ “rẻ, vừa túi tiền”"],
 ["thương mại, việc buôn bán; trong 商店 chỉ hoạt động kinh doanh","thương mại, buôn bán"],
 ["mốc hoặc khoảng thời gian trong 时候 (shíhou); nghĩa riêng chờ đợi đọc hòu","thời điểm"],
 ["nghĩa riêng: đường, lẽ; trong 知道 là thành phần của động từ cố định chỉ biết thông tin","thành phần của từ “biết”"],
 ["lớn; trong 大学 chỉ bậc học, không phải diện tích trường","lớn, chỉ bậc đại học"],
 ["chỉ nơi chốn, đọc lǐ trong 那里; không nhất thiết ở bên trong vật","chỉ nơi chốn trong “ở đó”"],
 ["chỉ nơi chốn, đọc lǐ trong 这里; không nhất thiết ở bên trong vật","chỉ nơi chốn trong “ở đây”"],
 ["nghĩa riêng: đạt được (dé); trong 觉得 đọc nhẹ de, không dịch riêng là đạt được","thành phần của từ “cảm thấy”"],
 ["nghĩa riêng: dùng, bằng; trong 可以 là thành phần của động từ năng nguyện cố định","thành phần của từ “có thể, được phép”"],
 ["gói, bọc; trong 面包 gợi vật có dạng khối, học nguyên từ bánh mì","gói, bọc"],
 ["trước, trước tiên; trong 先生 là thành phần danh xưng cố định, không dịch từng chữ","trước, trước tiên"],
 ["nghĩa riêng: sinh ra, người; trong 先生 là thành phần danh xưng lịch sự, không chỉ riêng ông/ngài","thành phần của danh xưng “ông, ngài”"],
 ["giữa; trong 中午 chỉ khoảng giữa ngày","ở giữa"],
 ["trợ từ tạo cụm danh từ lược bỏ danh từ đã hiểu; cả 有的 mới chỉ một phần trong nhóm","trợ từ trong cụm “có người, có cái”"],
 ["thấy; đứng sau 听 làm bổ ngữ kết quả, chỉ đã nghe thấy","chỉ kết quả nghe thấy"],
 ["sáng khi đứng riêng; chỉ kỳ kế tiếp trong 明年","kế tiếp, như trong “năm sau”"],
 ["nhỏ; trong 小学 chỉ bậc học đầu tiên, không phải kích thước trường","nhỏ, chỉ bậc tiểu học"],
 ["đi khi đứng riêng; trong 去年 chỉ năm đã qua","đã qua, như trong “năm ngoái”"],
 ["tốt; đứng trước 玩 để đánh giá trải nghiệm chơi","tốt, thú vị"],
 ["phía tây khi đứng riêng; trong 西安 là yếu tố tên riêng Tây An","phía tây, trong tên Tây An"],
 ["bình an khi đứng riêng; trong 西安 là yếu tố tên riêng Tây An","bình an, trong tên Tây An"],
 ["nhỏ khi đứng riêng; 小时 là đơn vị giờ cố định, không phải khoảng thời gian ngắn tùy ý","nhỏ, trong từ chỉ giờ đồng hồ"],
 ["to, lớn khi đứng riêng; trong 大兴机场 là thành phần địa danh 大兴","lớn, trong tên Đại Hưng"],
 ["hưng thịnh, phát triển khi đọc xīng; trong 大兴 là thành phần tên riêng, khác xìng trong 高兴","hưng thịnh, trong tên Đại Hưng"],
 [
  "người học trong 学生; sinh ra",
  "người học; sinh ra"
 ],
 [
  "già; kính xưng trong 老师",
  "già; tiếng gọi kính trọng"
 ],
 [
  "âm shén trong 什么 (cái gì)",
  "âm đầu của từ hỏi “cái gì?”"
 ],
 [
  "thành phần trong 什么",
  "âm cuối của từ hỏi “cái gì?”"
 ],
 [
  "bạn (trong 朋友)",
  "bạn"
 ],
 [
  "pháp; chỉ nước Pháp trong 法国",
  "pháp; chỉ nước Pháp"
 ],
 [
  "Thái (trong 泰国)",
  "Thái, chỉ Thái Lan"
 ],
 [
  "bao nhiêu; đến mức nào (多大)",
  "bao nhiêu; đến mức nào"
 ],
 [
  "tây; đọc nhẹ xi trong 东西",
  "tây; đọc nhẹ trong từ chỉ đồ đạc"
 ],
 [
  "con; trong 桌子 đọc nhẹ zi",
  "con; hậu tố danh từ đọc nhẹ"
 ],
 [
  "âm piào trong 漂亮 (đẹp)",
  "âm đầu của từ chỉ vẻ đẹp"
 ],
 [
  "sáng; trong 漂亮 đọc nhẹ liang",
  "sáng; đọc nhẹ trong từ chỉ vẻ đẹp"
 ],
 [
  "sinh; chữ thứ hai trong 医生 (bác sĩ)",
  "sinh; thành phần chỉ người trong từ bác sĩ"
 ],
 [
  "cạnh, mép; đọc nhẹ trong 前边 và 外边",
  "cạnh, mép; đọc nhẹ khi chỉ phương vị"
 ],
 [
  "con; hậu tố đọc nhẹ trong 椅子",
  "con; hậu tố danh từ đọc nhẹ"
 ],
 [
  "trắng; chỉ ban ngày trong 白天",
  "trắng; chỉ ban ngày"
 ],
 [
  "đuôi uốn lưỡi -r trong 这儿 và 那儿",
  "đuôi uốn lưỡi -r trong từ chỉ nơi chốn"
 ],
 [
  "chữ píng trong 苹果 (quả táo)",
  "âm đầu của từ chỉ quả táo"
 ],
 [
  "đọc pián trong 便宜 (rẻ)",
  "âm đầu của từ chỉ giá rẻ"
 ],
 [
  "thích hợp; đọc nhẹ yi trong 便宜",
  "thích hợp; đọc nhẹ trong từ chỉ giá rẻ"
 ],
 [
  "quần áo; đọc nhẹ fu trong 衣服",
  "quần áo; âm đọc nhẹ"
 ],
 [
  "thành phần trong 怎么",
  "âm cuối của từ hỏi cách làm"
 ],
 [
  "đợi; thời điểm trong 时候",
  "đợi; thời điểm"
 ],
 [
  "đường, lối; chữ thứ hai trong 知道",
  "đường, lối; thành phần của từ chỉ sự hiểu biết"
 ],
 [
  "ngay, đúng lúc trong 正在",
  "ngay, đúng lúc"
 ],
 [
  "người học trong 大学生",
  "người học"
 ],
 [
  "giấc ngủ trong 睡觉",
  "giấc ngủ"
 ],
 [
  "bên trong; chỉ nơi chốn trong 那里, 哪里",
  "bên trong; chỉ nơi chốn"
 ],
 [
  "bạn trong 朋友",
  "bạn"
 ],
 [
  "con; âm đuôi -r trong 有点儿",
  "con; âm đuôi -r"
 ],
 [
  "đạt được; đọc nhẹ de trong 觉得",
  "đạt được; âm nhẹ trong từ chỉ cảm nhận"
 ],
 [
  "dùng; nhờ vào; trong 可以 cả từ có nghĩa “có thể”",
  "dùng; nhờ vào; thành phần của từ chỉ khả năng"
 ],
 [
  "thực hiện cuộc gọi trong 打电话",
  "thực hiện cuộc gọi"
 ],
 [
  "lần, lượt (trong 一下)",
  "lần, lượt"
 ],
 [
  "phục vụ (trong 服务)",
  "phục vụ"
 ],
 [
  "người; dùng trong danh xưng lịch sự như 女士",
  "người; dùng trong danh xưng lịch sự"
 ],
 [
  "lượng từ chung; đọc nhẹ ge trong 这个",
  "lượng từ chung; có thể đọc nhẹ"
 ],
 [
  "gói; thành phần trong 面包 (bánh mì)",
  "gói; thành phần của từ bánh mì"
 ],
 [
  "sinh; đọc nhẹ sheng trong danh xưng 先生",
  "sinh; âm nhẹ trong danh xưng lịch sự"
 ],
 [
  "thay cho người hoặc vật vừa nhắc trong 有的",
  "thay cho người hoặc vật vừa nhắc"
 ],
 [
  "gặp, thấy; nghe được trong 听见",
  "gặp, thấy; nhận ra bằng tai"
 ],
 [
  "muốn; trong 不要 dùng để bảo đừng làm",
  "muốn; dùng trong lời ngăn cản"
 ],
 [
  "kế tiếp trong 明年",
  "kế tiếp"
 ],
 [
  "người học trong 学生",
  "người học"
 ],
 [
  "lên; đi học trong 上学",
  "lên; đi học"
 ],
 [
  "đi; đã qua trong 去年",
  "đi; đã qua"
 ],
 [
  "con; âm đuôi -r trong 好玩儿",
  "con; âm đuôi -r"
 ],
 [
  "học cùng 么: 什么 nghĩa là “cái gì?”",
  "âm shén trong từ hỏi “cái gì?”"
 ],
 [
  "ghép với 什 để hỏi “cái gì?”",
  "âm nhẹ me trong từ hỏi “cái gì?”"
 ],
 [
  "ghép với 西 (xi đọc nhẹ): đồ đạc, vật dụng",
  "âm đầu của từ chỉ đồ đạc, vật dụng"
 ],
 [
  "đọc nhẹ xi khi 东西 có nghĩa “đồ đạc”",
  "âm nhẹ trong từ chỉ đồ đạc"
 ],
 [
  "ghép với 怎 để hỏi cách làm: “làm thế nào?”",
  "âm nhẹ me trong từ hỏi “làm thế nào?”"
 ],
 [
  "yên ổn, bình an; 西安 là tên thành phố Tây An",
  "yên ổn, bình an; thành phần của địa danh Tây An"
 ],
 [
  "đọc piào khi ghép với 亮 thành “xinh đẹp”",
  "âm piào trong từ chỉ vẻ đẹp"
 ],
 [
  "sáng; trong 漂亮 đọc nhẹ liang, cả từ nghĩa là “đẹp”",
  "sáng; âm nhẹ trong từ chỉ vẻ đẹp"
 ],
 [
  "医生 chỉ người khám và chữa bệnh: bác sĩ",
  "thành phần chỉ người trong từ bác sĩ"
 ],
 [
  "ghép với 果 thành 苹果: quả táo",
  "âm píng trong từ chỉ quả táo"
 ],
 [
  "đọc pián trong 便宜: giá rẻ, ít tốn tiền",
  "âm pián trong từ chỉ giá rẻ"
 ],
 [
  "thích hợp, vừa vặn; trong 便宜 đọc nhẹ yi, cả từ nghĩa là “rẻ”",
  "thích hợp, vừa vặn; âm nhẹ trong từ chỉ giá rẻ"
 ],
 [
  "怎么样 dùng để hỏi ý kiến: “thấy thế nào?”",
  "âm nhẹ me trong từ hỏi ý kiến “thấy thế nào?”"
 ],
 [
  "đường, lối đi; 知道 nghĩa là “biết”",
  "đường, lối đi; thành phần của từ chỉ sự hiểu biết"
 ],
 [
  "đọc nhẹ de trong 觉得: cảm thấy, cho rằng",
  "âm nhẹ de trong từ chỉ cảm nhận, ý kiến"
 ],
 [
  "ghép với 可 thành 可以: có thể, được phép",
  "thành phần của từ chỉ khả năng, sự cho phép"
 ],
 [
  "gói, bọc; 面包 nghĩa là “bánh mì”",
  "gói, bọc; thành phần của từ bánh mì"
 ],
 [
  "trước, trước tiên; 先生 là cách gọi “ông, ngài”",
  "trước, trước tiên; dùng trong danh xưng lịch sự"
 ],
 [
  "先生 dùng để gọi một người đàn ông một cách lịch sự",
  "thành phần của danh xưng lịch sự dành cho nam"
 ],
 [
  "phía tây; 西安 là tên thành phố Tây An",
  "phía tây; thành phần của địa danh Tây An"
 ],
 [
  "bình an; 西安 là tên thành phố Tây An",
  "bình an; thành phần của địa danh Tây An"
 ],
 [
  "nhỏ, bé; 小时 là đơn vị giờ",
  "nhỏ, bé; thành phần của đơn vị giờ"
 ],
 [
  "to, lớn; 大兴 là địa danh Đại Hưng",
  "to, lớn; thành phần của địa danh Đại Hưng"
 ],
 [
  "hưng thịnh, phát triển; 大兴 đọc là Dàxīng",
  "hưng thịnh, phát triển; thành phần của địa danh Đại Hưng"
 ],
 [
  "thành phần trong 什么 (gì)",
  "âm shén trong từ hỏi “cái gì?”"
 ],
 [
  "Chủ nhật (cũng gọi là 星期日)",
  "Chủ nhật"
 ],
 [
  "đồng; tệ (cách nói thường ngày của 元)",
  "đồng; tệ (cách nói thường ngày)"
 ],
 [
  "thìa cổ; dao găm (trong 匕首)",
  "thìa cổ; dao găm"
 ],
 [
  "rắn trong nghĩa cổ của chữ 虫; sâu bọ, côn trùng trong tiếng hiện đại",
  "rắn (nghĩa cổ); sâu bọ, côn trùng"
 ],
 [
  "thung lũng; ngũ cốc (giản thể của 穀)",
  "thung lũng; ngũ cốc"
 ],
 [
  "làng xóm; dặm Trung Quốc; bên trong (giản thể của 裏, 裡)",
  "làng xóm; dặm Trung Quốc; bên trong"
 ],
 [
  "đuổi kịp, bắt lấy (cổ); lệ thuộc, người hầu (giản thể của 隸); lối chữ lệ",
  "đuổi kịp, bắt lấy (cổ); lệ thuộc, người hầu; lối chữ lệ"
 ],
 [
  "mặt người; bề mặt; phía; bột mì, mì sợi (giản thể của 麵)",
  "mặt người; bề mặt; phía; bột mì, mì sợi"
 ],
 [
  "mũi; khởi đầu (trong 鼻祖)",
  "mũi; khởi đầu"
 ],
 [
  "rùa; mai rùa dùng để bói (cổ); nứt nẻ (đọc jūn trong 龜裂)",
  "rùa; mai rùa dùng để bói (cổ); nứt nẻ"
 ]
]);
function quizMeaning(card) {
 const d=currentCardContext(card), meaning=String(d?.m||'');
 if(meaning && !/\p{Script=Han}/u.test(meaning))return meaning;
 const known=quizMeaningOverrides.get(meaning);
 if(known)return known;
 // Fail closed for new or old cached explanations that include Chinese glyphs.
 const host=lessonExampleWord(d);
 if(host?.m && !/\p{Script=Han}/u.test(host.m))
  return 'Thành phần của từ “'+host.m+'”';
 return 'Nghĩa theo ngữ cảnh';
}

const timeArtwork=new Set('l7-70b9 l7-5206 part-949f l15-65f6-95f4 l7-73b0-5728 l7-5206-949f modern-approved-morning modern-sundial modern-approved-afternoon modern-am part-5348 modern-pm part-65e9 l7-65e9-4e0a l15-65e9 part-65f6 part-95f4-interval right-now'.split(' ').map(name=>'hsk/'+name));
const medicalArtwork=new Set('l11-533b l7-533b-9662 l8-533b-751f l8-80e1-533b-751f l8-75c5-4eba l12-770b-75c5 modern-examine l12-751f-75c5 l12-75c5'.split(' ').map(name=>'hsk/'+name));
const schoolArtwork=new Set('u5b66-751f u8001-5e08 u540c-5b66 l8-5b66-6821 l7-4e0a-8bfe l7-4e0b-8bfe l9-5b66-4e60 l9-8bfb-4e66 l14-5199 l14-5c0f-5b66 l14-4e2d-5b66 l11-5927-5b66 part-6821 part-8bfb part-4e60 part-751f-student part-9662'.split(' ').map(name=>'hsk/'+name));
const foodArtwork=new Set('part-7c73 l8-996d l6-7c73-996d part-997a l5-997a-5b50 l6-5305-5b50 part-9762 l5-9762-6761-513f part-996d'.split(' ').map(name=>'hsk/'+name));
const marketArtwork=new Set('l10-82f9-679c l10-6c34-679c part-679c l8-591a l10-5c11 l10-65a4 l6-4e70 l13-5356 l10-94b1'.split(' ').map(name=>'hsk/'+name));
const transportArtwork=new Set('l11-8f66 l6-51fa-79df-8f66 l11-5f00-8f66 l6-5750 l13-5750 l14-706b-8f66 l15-98de-673a l15-673a-573a l15-5927-5174-673a-573a'.split(' ').map(name=>'hsk/'+name));
const calendarArtwork=new Set('approved-yesterday approved-today approved-tomorrow l5-661f-671f modern-approved-month part-671f modern-approved-last-year part-4eca modern-approved-next-year'.split(' ').map(name=>'hsk/'+name));
function distinctApprovedArt(a,b){
 const left=cardImage(a);
 const group=timeArtwork.has(left)?timeArtwork:schoolArtwork.has(left)?schoolArtwork:foodArtwork.has(left)?foodArtwork:marketArtwork.has(left)?marketArtwork:transportArtwork.has(left)?transportArtwork:calendarArtwork.has(left)?calendarArtwork:medicalArtwork;
 if(!group.has(left))return false;
 const right=cardImage(b);
 return left!==right&&group.has(right);
}
function art(card, cls = '', study = false) {
 const d=currentCardContext(card);
 if(d.componentOnly)return '<span class="tile-hanzi" lang="zh-CN">'+escapeText(d.h)+'</span>';
 if(d.courseKey&&d.image)return '<img class="word-art '+cls+'" src="'+escapeText(d.image)+'" alt="" decoding="async">';
 const asset=cardImage(d);
 const quiz=cls==='tile-art'||cls==='prompt-art';
 if(!asset)return artClue(d,quiz);
 if(asset.startsWith('radicals/')){
  const number=radicalImages[d.h];
  return `<img class="word-art ${cls}" style="object-fit:contain;background:${radicalPaper[number]}" src="assets/${asset}.webp?v=notion-radicals-214" alt="${quiz?escapeText(quizMeaning(d)):escapeText('Minh họa bộ '+d.h)}">`;
 }
 const example=lessonExampleWord(d);
 const meaning=quiz?quizMeaning(d):example && cardImage(example)===asset ? example.m : d.m;
 const src=`assets/${asset}.webp?v=${timeArtwork.has(asset)?'time-20261228':medicalArtwork.has(asset)?'medical-20261228':schoolArtwork.has(asset)?'school-20261228':foodArtwork.has(asset)?'food-20261228':marketArtwork.has(asset)?'market-20261228':transportArtwork.has(asset)?'transport-20261228':calendarArtwork.has(asset)?'calendar-20261228':(asset==='hsk/part-5c0f'||asset==='hsk/modern-feel')?'leaf-opinion-1':asset==='hsk/l9-524d-8fb9'?'front-cat-1':/^hsk\/modern-approved-scene-(rise|facing|belongings)$/.test(asset)?'scene-crop-1':'card-media-2'}`;
 const attrs=`src="${src}" alt="Minh họa: ${escapeText(meaning)}"${study?' draggable="false"':''}`;
 // These three square exports have a vertically elongated sun. Keep the
 // original URLs and apply the correction after resolving the saved context.
 const sunPath=asset==='hsk/modern-am'||asset==='hsk/modern-pm';
 if(sunPath||asset==='hsk/part-5348'){
  const sky=sunPath?`<img src="${src}" alt="" draggable="false" aria-hidden="true">`:'';
  return `<span class="word-art sun-art ${cls} ${sunPath?'sun-path':'sun-noon'}"><span><img ${attrs}>${sky}</span></span>`;
 }
 return `<img class="word-art ${cls}" ${attrs}>`;
}
function artClue(card,quiz=false){
 return `<span class="radical-clue">${escapeText(quiz?quizMeaning(card):currentCardContext(card).m)}</span>`;
}
// A restored board can contain two identical Vietnamese clues. Only the
// ambiguous pair needs its reading, and only after the face is revealed.
function boardClue(tile){
 const asset=cardImage(tile.d);
 if(asset==='hsk/first-symptom')return 'bắt đầu mắc bệnh';
 if(asset==='hsk/right-now')return 'hiện tại';
 if(asset==='hsk/professional-badge')return 'người làm nghề';
 if(asset==='hsk/related-puzzle')return 'liên quan';
 if(asset==='hsk/emphasis-umbrella')return 'đấy, cơ';
 const meaning=quizMeaning(tile.d);
 const normalize=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const same=tiles.some(other=>other.image && other.key!==tile.key &&
  normalize(quizMeaning(other.d))===normalize(meaning) && (visualConflict(tile.d,other.d)||similarTileScenes(tile.d,other.d)));
 const reading=same?String(currentCardContext(tile.d).p||'').trim():'';
 return reading&&!/\p{Script=Han}/u.test(reading)?meaning+' · '+reading:meaning;
}
// Render-only groups: changing planner conflicts would move saved board indices.
const captionScenes=[
 ['approved-today','approved-yesterday','approved-tomorrow','modern-approved-date','modern-approved-month','l5-65e5','l5-661f-671f','part-671f','part-4eca','part-6628','modern-next','part-660e-next','modern-approved-next-year','modern-approved-last-year'],
 ['modern-am','modern-pm','part-5348','part-65e9','modern-sundial','modern-approved-morning','modern-approved-afternoon','l7-65e9-4e0a','l15-65e9'],
 ['l7-5206-949f','l7-5206','l7-70b9','part-949f','part-65f6'],
 ['l9-5b66-4e60','l9-8bfb-4e66','part-8bfb','part-4e60','u5b66-751f','part-751f-student','l14-5199'],
 ['part-6821','l8-5b66-6821','l14-4e2d-5b66','l14-5c0f-5b66','l11-5927-5b66','part-9662'],
 ['modern-approved-scene-apple','part-679c','l10-6c34-679c','l10-82f9-679c','l10-65a4','l8-591a','l10-5c11'],
 ['part-7c73','part-996d','l8-996d','l6-7c73-996d'],
 ['part-997a','l5-997a-5b50','l6-5305-5b50'],
 ['part-9762','part-6761','l5-9762-6761-513f'],
 ['surname-hu','professional-badge','l11-533b','part-533b','l8-533b-751f','l8-80e1-533b-751f','l7-533b-9662','modern-examine','l12-770b-75c5'],
 ['first-symptom','l12-75c5','part-75c5','l12-751f-75c5'],
 ['l7-70b9','l7-5206','part-949f','part-65f6','part-95f4-interval','right-now','l7-73b0-5728','l15-65f6-95f4']
].map(names=>new Set(names.map(name=>'hsk/'+name)));
const shortSceneCues=new Map([
 ['modern-am','trước trưa'],['modern-pm','sau trưa'],['modern-next','ngày mai'],
 ['part-660e-next','năm sau'],['modern-approved-scene-apple','trong từ táo'],
 ['modern-garment-unit','đếm quần áo'],['modern-approved-general-counter','lượng từ chung'],
 ['modern-small-degree','một chút'],['part-95f4-interval','khoảng thời gian'],
 ['part-751f-student','người học'],['l14-4e0a-school','theo học'],
 ['modern-suffix','hậu tố'],['modern-animal-count','đếm con vật']
].map(([name,cue])=>['hsk/'+name,cue]));
function similarTileScenes(a,b){
 const left=cardImage(a),right=cardImage(b);
 return captionScenes.some(group=>group.has(left)&&group.has(right));
}
// Exact senses only. Keep full boardClue labels for assistive technology.
const compactBoardMeanings=new Map([
 ["ngài; ông; bà; thầy/cô (kính ngữ)", "ngài (kính ngữ)"],
 ["không sao; không có việc gì", "không sao"],
 ["chúng tôi; chúng ta", "chúng tôi, ta"],
 ["lượng từ chung cho người và vật", "đếm người, vật"],
 ["còn… thì sao? (hỏi tiếp)", "còn… thì sao?"],
 ["lượng từ đếm người trong gia đình", "đếm người nhà"],
 ["ngày (trong cách ghi ngày tháng)", "ngày ghi lịch"],
 ["nó (chỉ vật hoặc con vật)", "nó (vật, thú)"],
 ["điện thoại; cuộc gọi", "điện thoại"],
 ["đồ đạc; thứ; món đồ", "đồ đạc"],
 ["một ít; một số (lượng từ)", "một ít"],
 ["đi bằng; ngồi (phương tiện)", "đi bằng xe"],
 ["giờ (khi nói mấy giờ)", "giờ trên đồng hồ"],
 ["buổi sáng (trước trưa)", "buổi sáng"],
 ["vào học; học trên lớp", "vào học"],
 ["lớp học (nhóm học sinh)", "lớp học"],
 ["phút (đơn vị đo khoảng thời gian)", "phút"],
 ["con (lượng từ đếm động vật)", "đếm con vật"],
 ["ở, tại (giới thiệu nơi làm việc gì)", "ở, tại"],
 ["to, lớn (kích thước)", "to, lớn"],
 ["lượng từ đếm cửa hàng, doanh nghiệp hoặc hộ gia đình", "đếm cửa hàng"],
 ["trên (sau danh từ thường đọc nhẹ); phía trên", "phía trên"],
 ["cuốn, quyển (đếm sách)", "đếm sách"],
 ["làm (một việc hoặc hoạt động)", "làm một việc"],
 ["hay, êm tai (âm thanh hoặc giọng hát)", "êm tai"],
 ["đồng; tệ (cách nói thường ngày)", "tệ (khẩu ngữ)"],
 ["cân Trung Quốc (500 g ở Trung Quốc đại lục)", "cân (500 g)"],
 ["lượng từ đếm từng món quần áo", "đếm áo quần"],
 ["nhân dân tệ (đơn vị tiền)", "nhân dân tệ"],
 ["nam; thuộc giới nam", "nam"],
 ["biết (một thông tin)", "biết"],
 ["đang (việc đang diễn ra)", "đang diễn ra"],
 ["xe, phương tiện có bánh", "xe"],
 ["đang (đứng trước hành động)", "đang làm"],
 ["theo học (một cấp học)", "theo học"],
 ["thức dậy, ra khỏi giường", "thức dậy"],
 ["rồi (báo tình hình đã thay đổi)", "đổi rồi"],
 ["cảm thấy; thấy rằng", "cảm thấy"],
 ["rơi; đổ xuống (mưa, tuyết)", "mưa rơi"],
 ["đi khám bệnh (góc nhìn người bệnh)", "đi khám bệnh"],
 ["một chút; một ít (chỉ lượng)", "một chút"],
 ["ngày (đơn vị đếm thời lượng)", "đếm số ngày"],
 ["rồi mới; sau đó (hành động kế tiếp)", "rồi mới"],
 ["bạn trai (người yêu)", "bạn trai"],
 ["lại (việc đã xảy ra thêm lần nữa)", "lại lần nữa"],
 ["lại; lại một lần nữa (việc đã lặp lại)", "lại lần nữa"],
 ["ông; ngài (cách xưng hô lịch sự)", "ông, ngài"],
 ["lên, bước lên (tàu, xe)", "lên xe"],
 ["khởi hành, chạy (tàu, xe)", "khởi hành"],
 ["một số (người hoặc vật)", "một số"],
 ["đánh dấu hành động đã xảy ra hoặc được hoàn tất; không tự xác định thì quá khứ", "đã xảy ra"],
 ["tiếng Hán, tiếng Trung", "tiếng Trung"],
 ["vào học, theo học (một cấp học)", "vào học"],
 ["họ (nhóm nam hoặc nhóm có cả nam và nữ)", "họ (có nam)"],
 ["chúng (đồ vật hoặc con vật)", "chúng (vật)"],
 ["thích; rất thích làm gì", "rất thích"],
 ["cái nào; người nào (chọn trong một nhóm)", "cái nào?"],
 ["vui; thú vị (khi chơi hoặc đi tham quan)", "chơi vui"],
 ["Bắc Kinh (thủ đô Trung Quốc)", "Bắc Kinh"],
 ["giờ; tiếng đồng hồ (khoảng thời gian)", "tiếng đồng hồ"],
 ["người nhà; thành viên gia đình", "người nhà"],
 ["thời gian; thời gian rảnh", "thời gian"],
 ["sân bay Đại Hưng (ở Bắc Kinh)", "sân bay Đại Hưng"],
 ["hai (trước lượng từ)", "hai khi đếm"],
 ["to, lớn; trong từ chỉ mọi người, gợi phạm vi cả nhóm", "cả nhóm"],
 ["nhà, gia đình; trong từ chỉ mọi người, không chỉ nhà riêng", "nhà, gia đình"],
 ["yếu tố kính trọng trong danh xưng thầy, cô; không chỉ tuổi tác", "kính gọi thầy cô"],
 ["Âm qì trong từ “không có gì”", "âm qì"],
 ["hướng tới người chịu ảnh hưởng; thành phần của lời xin lỗi cố định", "đối với"],
 ["niềm vui, hứng khởi", "hứng khởi"],
 ["Trung, chỉ Trung Quốc", "Trung Quốc"],
 ["pháp; chỉ nước Pháp", "nước Pháp"],
 ["hậu tố danh từ, đọc nhẹ zi", "đuôi nhẹ zi"],
 ["tốt; đứng trước động từ để đánh giá trải nghiệm nhìn", "nhìn đẹp"],
 ["sáng khi đứng riêng; chỉ thời điểm kế tiếp trong từ ngày mai", "mai (ngày tới)"],
 ["Âm dōng trong từ “đồ đạc; thứ; món đồ”", "âm dōng"],
 ["tốt; đứng trước động từ để đánh giá trải nghiệm ăn", "ăn ngon"],
 ["bình an khi đứng riêng; trong tên thành phố Tây An là yếu tố tên riêng", "An ở Tây An"],
 ["phần trước trong một khoảng thời gian", "phần trước"],
 ["phần sau trong một khoảng thời gian", "phần sau"],
 ["tốt; đứng trước động từ để đánh giá trải nghiệm nghe", "nghe hay"],
 ["nhân viên; thành viên", "thành viên"],
 ["thành phần nhận diện tên quả táo; không dùng riêng với nghĩa quả táo", "trong quả táo"],
 ["Âm pián trong từ “rẻ; vừa túi tiền”", "âm pián"],
 ["Âm shāng trong từ “cửa hàng”", "âm shāng"],
 ["quần áo; âm đọc nhẹ", "quần áo"],
 ["âm nhẹ me trong từ hỏi ý kiến “thấy thế nào?”", "âm nhẹ me"],
 ["Âm dà trong từ “trường đại học”", "âm dà"],
 ["chỉ người theo học trong danh xưng; không phải nghĩa sinh ra", "người học"],
 ["một chút, mức độ nhẹ", "chút ít"],
 ["người; dùng trong danh xưng lịch sự", "trong danh xưng"],
 ["lượng từ chung; có thể đọc nhẹ", "đếm (âm nhẹ)"],
 ["Âm zhōng trong từ “buổi trưa”", "âm zhōng"],
 ["Âm jiàn trong từ “nghe thấy”", "âm jiàn"],
 ["Âm míng trong từ “năm sau”", "âm míng"],
 ["Âm xiǎo trong từ “trường tiểu học”", "tiểu học"],
 ["hậu tố chỉ số nhiều", "chỉ số nhiều"],
 ["nó (vật hoặc con vật)", "nó (vật, thú)"],
 ["Âm hǎo trong từ “vui; thú vị (khi chơi hoặc đi tham quan)”", "âm hǎo"],
 ["Âm xī trong từ “Tây An (thành phố)”", "Tây ở Tây An"],
 ["Âm xiǎo trong từ “giờ; tiếng đồng hồ (khoảng thời gian)”", "giờ đồng hồ"],
 ["khoảng; khoảng cách", "khoảng cách"],
]);
function compactBoardClue(tile,label){
 const cue=compactBoardMeanings.get(label);
 if(!cue)return label;
 const collision=tiles.some(other=>{
  if(!other.image||other.key===tile.key)return false;
  const full=boardClue(other);
  return full!==label&&(compactBoardMeanings.get(full)||full)===cue;
 });
 return collision?label:cue;
}
function boardArt(tile,label=undefined){
 if(tile.d.componentOnly)return tileTextFace(tile.d.h);
 if(typeof playSession!=='undefined'&&playSession?.characterBoardVersion&&activeActivity()?.key==='characters'){
  const picture=art(tile.d,'tile-art');
  const close=tiles.some(other=>other.image&&other.key!==tile.key&&!distinctApprovedArt(tile.d,other.d)&&(pictureHintNeeded(tile.d,other.d)||similarTileScenes(tile.d,other.d)));
  if(!close)return picture;
  const d=currentCardContext(tile.d);
  const short={日:'ngày · viết',号:'ngày · nói',杯:'cốc',二:'số hai',两:'hai · đếm'};
  const cue=shortSceneCues.get(cardImage(d))||(d.h==='号'&&!d.m.startsWith('ngày')?'số':short[d.h])||String(label??boardClue(tile)).split(/[;(]/)[0].trim();
  return picture+'<span class="scene-caption">'+escapeText(cue.length<=18?cue:currentCardContext(tile.d).p)+'</span>';
 }
 // Older saved boards can contain distractors the current planner separates.
 const shared=tiles.some(other=>other.image && other.key!==tile.key && !distinctApprovedArt(tile.d,other.d) && (visualConflict(tile.d,other.d)||similarTileScenes(tile.d,other.d)));
 return shared ? '<span class="radical-clue">'+escapeText(compactBoardClue(tile,label??boardClue(tile)))+'</span>' : art(tile.d,'tile-art');
}

const modes=[['木','Nhớ mặt chữ','Ghép chữ giống nhau'],['画','Chữ & hình','Ghép chữ với tranh'],['氵','Cùng một bộ','Ghép chữ chung bộ thủ'],['拼','Ghép thành từ','Ráp 2–3 chữ']];
const stages=[{name:'Nhận mặt bộ thủ',tag:'Bộ thủ',mode:0,variant:'open'},{name:'Cấu tạo chữ',tag:'Cấu tạo chữ',mode:2,variant:'open'},{name:'Ghép thành từ',tag:'Từ vựng',mode:3,variant:'open'}];
let book={},progress={completed:{},current:0,sound:true,autoDetail:true},mode=0,stage=0,variant='open',tiles=[],selected=[],matched=0,tries=0,locked=false,round=0,wordIndex=0,reviewPool=null,practice=false,practiceDone={},activeWords=words,returnStage=0,hints=3,roundHits=[],roundHinted=new Set(),lastMatch=null,bookFilter='all';
try{book=JSON.parse(gameStorage.getItem('hanzi-garden-v1')||'{}');progress={...progress,...JSON.parse(gameStorage.getItem('hanzi-garden-progress-v2')||'{}')}}catch{}
// Migrate the old four/six-stage route once; preserve collection and completion.
progress.faceDown||={};
if(progress.routeVersion!==3){
const old=progress.completed,previous=progress.current||0;
progress.completed={0:Math.max(old[0]||0,old[1]||0,old[4]||0,old[5]||0),1:old[2]||0,2:old[3]||0};
progress.matchMode=previous===1||previous===5?'image':'text';
progress.faceDown={0:!!progress.faceDown[previous===1||previous===5?1:0]||previous===4||previous===5};
progress.current=previous===2?1:previous===3?2:0;progress.routeVersion=3;
try{gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify(progress))}catch{}
}
function selectedMode(i){return i===0?(progress.matchMode==='image'?1:0):i===1&&progress.structureMode==='assemble'?4:stages[i].mode}
const shuffle=a=>a.map(x=>({x,k:Math.random()})).sort((a,b)=>a.k-b.k).map(o=>o.x);
const familyData=families.flatMap(f=>f.items.map(([h,p,m])=>({h,p,m,n:f.note,pos:f.r==='口'?'Động từ':'Danh từ',bg:f.r==='口'?'#f8e7ad':'#fae4e7',family:f.r})));
const allData=[...hskCards,...roots,...familyData,...words].filter((d,i,a)=>a.findIndex(x=>cardId(x)===cardId(d))===i);
const canonical=h=>allData.find(d=>cardId(d)===h)||book[h]||allData.find(d=>d.h===h);
const acquired=()=>Object.values(book).filter(d=>d.seen>0||d.cleanRounds>0);
function mastery(d){
 if(typeof SRS_ACTIVE!=='undefined'&&SRS_ACTIVE){
  const status=srsMemoryStatus(d,d).status;
  return status==='secure'?'known':status==='unassessed'?'new':'learning';
 }
 return d.tier===3&&!d.needsReview?'known':d.tier>0||d.wrong>0||d.seen>1?'learning':'new';
}
function persist(){const write=()=>{gameStorage.setItem('hanzi-garden-v1',JSON.stringify(book));gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify(progress))};try{if(gameStorage.batchWrites)gameStorage.batchWrites(write);else write()}catch(error){if(gameStorage.atomicActions)throw error}updateGarden()}
function record(d,success,assisted=false){if(!d.componentOnly)rewardRecord(d,success,assisted)}
let roundToken='',pendingFinish=0,queuedTransition=null,pendingMatchPreview=null;
function queueTransition(kind, fn, ms) {
 const entry = {kind, fn};
 queuedTransition = entry;
 setTimeout(() => {
  if (queuedTransition === entry) settleTransition();
 }, ms);
 if (typeof savePlayState === 'function') savePlayState();
}
function settleTransition() {
 const entry = queuedTransition;
 if (!entry) return;
 queuedTransition = null;
 entry.fn();
 if (typeof savePlayState === 'function') savePlayState();
}
function showMatchedDetail(card, pair = null, explicit = false) {
 if ((!explicit && !progress.autoDetail) || $('#detail').open) return;
 try {
  showDetail(card, pair);
 } catch (error) {
  if ($('#detail').open) $('#detail').close();
  console.error('Could not open matched card', error);
 }
}

const gameSounds = new Map();
const cueNames = ['tap','paper','select','place','navigate','drawer','hint','wrong','round','finish'];
const audioChannels = ['music','effects','speech'];
// Account progress is authoritative. Import old per-account browser values once,
// only for preferences that do not yet exist in the synchronized save.
function migrateAudioPreferences(){
 const prefs={...progress.audioPreferences};let changed=false;
 for(const key of ['musicEnabled',...audioChannels]){
  if(Object.hasOwn(prefs,key))continue;
  try{
   const raw=localStorage.getItem(scoped(key==='musicEnabled'?'lane-audio':'volume-'+key));
   if(key==='musicEnabled'&&(raw==='on'||raw==='off')){prefs[key]=raw==='on';changed=true;}
   else if(key!=='musicEnabled'&&raw!==null&&raw!==undefined&&raw!==''&&Number.isFinite(Number(raw))){prefs[key]=Math.max(0,Math.min(1,Number(raw)));changed=true;}
  }catch{}
 }
 if(changed){progress.audioPreferences=prefs;try{gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify(progress))}catch(error){if(gameStorage.atomicActions)throw error}}
}
migrateAudioPreferences();
function saveAudioPreference(key,value){
 progress.audioPreferences={...progress.audioPreferences,[key]:value};
 gameStorage.setItem('hanzi-garden-progress-v2',JSON.stringify(progress));
}
function audioLevel(channel) {
 const saved=progress.audioPreferences?.[channel];
 if(typeof saved==='number'&&Number.isFinite(saved))return Math.max(0,Math.min(1,saved));
 try {
  const stored = localStorage.getItem(scoped('volume-'+channel));
  if (stored !== null && stored !== undefined && stored !== '' && Number.isFinite(Number(stored))) return Math.max(0,Math.min(1,Number(stored)));
 } catch {}
 return 1;
}
const mixerLevels = Object.fromEntries(audioChannels.map(channel=>[channel,audioLevel(channel)]));
const mediaGains = new WeakMap();
const nativeAudioOnly = new WeakSet();
function mediaRouteUnavailable(audio){const route=mediaGains.get(audio);return !!route&&(route.context!==audioContext||route.context.state!=='running');}
function discardMedia(audio){try{audio.pause();}catch{}releaseSpeechMedia(audio);}
// Reserve output headroom; never amplify quiet speech or alter its pitch.
const SPEECH_PEAK_CEILING = Math.pow(10,-3/20);
const speechAudioHooks = {pauseMusic:null,resumeMusic:null,renewMusic:null};
let speechMusicResumeTimer=null, audioPageInactive=false;
// Correct the measured DC bias without changing timing, tone, or source MP3.
// A first-order 20 Hz DC blocker is far below Mandarin's pitch range.
const RECORDING_DC_THRESHOLD=.01, RECORDING_DC_HZ=20;
function conditionRecordingBuffer(buffer){
 if(!buffer||typeof buffer.getChannelData!=='function'||!(buffer.sampleRate>0))return buffer;
 const a=Math.exp(-2*Math.PI*RECORDING_DC_HZ/buffer.sampleRate);
 for(let channel=0;channel<buffer.numberOfChannels;channel++){
  const samples=buffer.getChannelData(channel);
  if(!samples.length)continue;
  let sum=0;for(let i=0;i<samples.length;i++)sum+=samples[i];
  if(Math.abs(sum/samples.length)<RECORDING_DC_THRESHOLD)continue;
  let previousInput=samples[0],previousOutput=0;
  for(let i=0;i<samples.length;i++){
   const input=samples[i],output=a*(previousOutput+input-previousInput);
   samples[i]=output;previousInput=input;previousOutput=output;
  }
 }
 return buffer;
}
function recordingOutputScale(buffer){
 if(!buffer || typeof buffer.getChannelData!=='function')return SPEECH_PEAK_CEILING;
 let peak=0;
 for(let channel=0;channel<buffer.numberOfChannels;channel++){
  const samples=buffer.getChannelData(channel);
  for(let i=0;i<samples.length;i++){const amplitude=Math.abs(samples[i]);if(Number.isFinite(amplitude)&&amplitude>peak)peak=amplitude;}
 }
 return peak>SPEECH_PEAK_CEILING?SPEECH_PEAK_CEILING/peak:1;
}
// If iOS leaves the graph suspended after decoding, play corrected PCM as
// a transient lossless WAV rather than returning to the uncorrected MP3.
function recordingWaveURL(buffer,scale){
 if(!buffer||typeof buffer.getChannelData!=='function'||!(buffer.sampleRate>0)||
  typeof Blob==='undefined'||typeof URL==='undefined'||typeof URL.createObjectURL!=='function')return null;
 const channels=buffer.numberOfChannels,frames=buffer.length;
 if(!Number.isInteger(frames)||frames<=0||!channels)return null;
 const bytes=new ArrayBuffer(44+frames*channels*2),view=new DataView(bytes);
 const label=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i));};
 label(0,'RIFF');view.setUint32(4,bytes.byteLength-8,true);label(8,'WAVE');label(12,'fmt ');
 view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);
 view.setUint32(24,buffer.sampleRate,true);view.setUint32(28,buffer.sampleRate*channels*2,true);
 view.setUint16(32,channels*2,true);view.setUint16(34,16,true);label(36,'data');
 view.setUint32(40,bytes.byteLength-44,true);
 const samples=Array.from({length:channels},(_,i)=>buffer.getChannelData(i));
 for(let i=0;i<frames;i++)for(let c=0;c<channels;c++){
  const x=Math.max(-1,Math.min(1,samples[c][i]*scale));
  view.setInt16(44+(i*channels+c)*2,Math.round(x*(x<0?32768:32767)),true);
 }
 return URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
}
function releaseRecordingWave(request){
 if(!request.audioObjectURL)return;
 try{URL.revokeObjectURL(request.audioObjectURL);}catch{}
 request.audioObjectURL=null;
}
function beginSpeech(request){
 clearTimeout(speechMusicResumeTimer);speechMusicResumeTimer=null;
 stopGameSounds();activeSpeech=request;
 try{speechAudioHooks.pauseMusic?.();}catch{}
}
function resumeMusicAfterSpeech(){
 clearTimeout(speechMusicResumeTimer);
 speechMusicResumeTimer=setTimeout(()=>{
  speechMusicResumeTimer=null;
  if(!activeSpeech&&!document.hidden&&!audioPageInactive)speechAudioHooks.resumeMusic?.();
 },150);
}
function releaseSpeechMedia(audio){
 const route=mediaGains.get(audio);
 if(!route)return;
 try{route.source.disconnect();route.gain.disconnect();}catch{}
 mediaGains.delete(audio);
}
let audioContext = null, effectGain = null, currentCue = null;
const cueBuffers = new Map();
let audioResumePending=null,audioGraphStale=false;
function ensureAudioGraph(){
 if(audioContext&&audioContext.state!=='closed')return;
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context||typeof fetch!=='function')return;
 try{
  const context=new Context({latencyHint:'interactive'}),gain=context.createGain();
  gain.gain.value=mixerLevels.effects;gain.connect(context.destination);
  audioContext=context;effectGain=gain;audioResumePending=null;
  context.onstatechange=()=>{
   if(audioContext!==context)return;
   // Music routed through the graph does not restart by itself after an iOS interruption ends.
   if(context.state==='running'){speechAudioHooks.renewMusic?.();return;}
   if(context.state==='interrupted')audioGraphStale=true;
   // A source interrupted mid-word must not be replayed from the beginning.
   if(activeSpeech?.source||activeSpeech?.audio&&mediaRouteUnavailable(activeSpeech.audio))stopSpeech('interrupted');
   stopGameSounds();
  };
 }catch{audioContext=null;effectGain=null;}
}
function reapAbandonedSpeech(){
 const button=activeSpeech?.button;
 if(button&&(button.isConnected===false||button.closest?.('[hidden]')||button.closest?.('dialog:not([open])'))){
  stopSpeech('interrupted');
 }
}
// iOS can leave a context interrupted or silently suspended after a call, Siri, a notification or a route
// change. Closing it and building a fresh graph inside the next tap is the only reliable recovery.
function renewAudioGraph(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 const old=audioContext;
 if(activeSpeech?.source||activeSpeech?.audio&&mediaGains.has(activeSpeech.audio))stopSpeech('interrupted');
 stopGameSounds();
 // Decoded cue buffers are not bound to a context, so the first tap after renewal still has its sound.
 audioContext=null;effectGain=null;audioResumePending=null;audioGraphStale=false;
 try{old?.close?.()?.catch?.(()=>{});}catch{}
 ensureAudioGraph();
 speechAudioHooks.renewMusic?.();
}
function unlockAudio() {
 if(document.hidden||audioPageInactive)return;
 if(audioContext&&(audioGraphStale||audioContext.state==='interrupted'))renewAudioGraph();
 ensureAudioGraph();
 try{const session=window.navigator?.audioSession;if(session&&session.type!=='playback')session.type='playback';}catch{}
 const context=audioContext;
 if(!context||context.state==='running'||context.state==='closed'||audioResumePending?.context===context)return;
 const attempt={context};audioResumePending=attempt;
 const clear=()=>{if(audioResumePending===attempt)audioResumePending=null;};
 try{Promise.resolve(context.resume()).catch(()=>{}).finally(clear);}catch{clear();}
 // A late completion from an old resume attempt must not clear a newer one.
 // A resume that never reaches running marks the graph stale; the next tap rebuilds it.
 setTimeout(()=>{if(audioContext===context&&context.state!=='running'&&!document.hidden&&!audioPageInactive)audioGraphStale=true;clear();},750);
}
function audioForeground(){
 if(document.hidden)return;
 audioPageInactive=false;
 unlockAudio();
}
function audioBackground(){
 audioPageInactive=true;
 if(speechMusicResumeTimer!==null)clearTimeout(speechMusicResumeTimer);speechMusicResumeTimer=null;
 audioResumePending=null;stopGameSounds();stopSpeech();
 // Explicitly pause the graph before iOS suspends the process. Do not await
 // this operation in a lifecycle callback or replay a previous cue.
 try{if(audioContext?.state==='running')audioContext.suspend?.()?.catch(()=>{});}catch{}
}
function setMediaVolume(audio, channel, scale=1, nativeOnly=false) {
 if (!audio) return;
 const level = mixerLevels[channel]*scale;
 if(nativeOnly)nativeAudioOnly.add(audio);
 // iOS may ignore HTMLMediaElement.volume; use a same-origin media gain
 // unless this player is deliberately independent of a broken graph.
 try {
  let route=mediaGains.get(audio);
  if (!route && !nativeAudioOnly.has(audio) && audioContext?.state==='running' && typeof audioContext.createMediaElementSource === 'function') {
   const gain=audioContext.createGain();
   const source=audioContext.createMediaElementSource(audio);
   source.connect(gain);gain.connect(audioContext.destination);
   route={source,gain,context:audioContext};mediaGains.set(audio,route);
  }
  // Once routed into WebAudio, HTML volume is not an independent fallback.
  if(route){audio.volume=1;route.gain.gain.value=level;audio.muted=level===0;return;}
 } catch {}
 audio.volume=level;audio.muted=level===0;
}
function setAudioLevel(channel, value) {
 if (!audioChannels.includes(channel) || !Number.isFinite(Number(value))) return;
 mixerLevels[channel]=Math.max(0,Math.min(1,Number(value)));
 try { saveAudioPreference(channel,mixerLevels[channel]); } catch(error) { if(gameStorage.atomicActions)throw error; }
 if(channel==='effects'){
  if(effectGain)effectGain.gain.value=mixerLevels.effects;
  for(const audio of gameSounds.values())setMediaVolume(audio,'effects');
  if(mixerLevels.effects===0)stopGameSounds();
  if(typeof catVoice!=='undefined' && catVoice)setMediaVolume(catVoice,'effects',.17);
 }
 if(channel==='speech' && activeSpeech){
  if(activeSpeech.audio)setMediaVolume(activeSpeech.audio,'speech',activeSpeech.outputScale??SPEECH_PEAK_CEILING);
  if(activeSpeech.gain)activeSpeech.gain.gain.value=mixerLevels.speech*(activeSpeech.outputScale??SPEECH_PEAK_CEILING);
  if(mixerLevels.speech===0)stopSpeech();
 }
}
function preloadGameSounds() {
 if (typeof Audio === 'undefined') return;
 ensureAudioGraph();
 for(const cue of cueNames){
  const url='assets/audio/warm-'+cue+'.wav?v=1';
  if(audioContext){
   const context=audioContext;
   fetch(url).then(r=>{if(!r.ok)throw Error('cue');return r.arrayBuffer()})
    .then(bytes=>context.decodeAudioData(bytes)).then(buffer=>cueBuffers.set(cue,buffer)).catch(()=>{cueBuffers.set(cue,null);});
  }else{
   try {const audio=new Audio(url);audio.preload='auto';gameSounds.set(cue,audio);audio.load?.();}catch{}
  }
 }
}
function stopGameSounds() {
 if(currentCue){try{currentCue.onended=null;currentCue.stop();}catch{}try{currentCue.disconnect?.();}catch{}currentCue=null;}
 for(const sound of gameSounds.values()) if(sound.paused===false)try{sound.pause();}catch{}
 if(typeof catVoice!=='undefined' && catVoice)try{catVoice.pause();}catch{}
}
// Original tile impacts and pentatonic rewards. One buffer per gesture
// keeps interruption, mixer routing and speech priority identical to WAV cues.
const tileScores={
 opening:['navigate',0,0,0,587,880],
 right:['place',0,988],
 clear:['round',587,740,880],
 perfect:['finish',587,740,880,1175,1480]
};
function tileBuffer(kind){
 if(cueBuffers.has(kind))return cueBuffers.get(kind);
 const [, ...notes]=tileScores[kind],rate=24000;
 const buffer=audioContext.createBuffer(1,Math.ceil(rate*(notes.length*.065+.12)),rate);
 const data=buffer.getChannelData(0);
 notes.forEach((note,i)=>{
  const offset=i*1560,base=note||1120+130*i;
  for(let j=0;j<4080;j++){
   const t=j/rate,x=2*Math.PI*base*t;
   const attack=Math.min(1,j/9);
   const impact=.16*Math.exp(-115*t)*(Math.sin(x)+.55*Math.sin(2.73*x)+.33*Math.sin(4.21*x));
   const ring=note ? .095*Math.exp(-26*t)*Math.sin(x):0;
   data[offset+j]+=attack*(impact+ring)*Math.min(1,(4080-j)/240);
  }
 });
 cueBuffers.set(kind,buffer);
 return buffer;
}
function scoreCue(right,total){
 return total>0&&right===total?'perfect':right>0&&right/total>=.8?'clear':right>0?'round':'paper';
}
function gameTone(kind) {
 const custom=Object.hasOwn(tileScores,kind);
 const fallback=custom?tileScores[kind][0]:kind;
 reapAbandonedSpeech();
 if (progress.sound === false || mixerLevels.effects===0 || document.hidden || audioPageInactive || activeSpeech || !cueNames.includes(fallback)) return;
 try {
  if(audioContext){
   unlockAudio();
   const buffer=custom?tileBuffer(kind):cueBuffers.get(kind);
   // Never enqueue a cold or locked sound to surprise the learner later.
   if(!buffer){if(cueBuffers.has(kind)||audioContext.state!=='running')return playFallbackCue(fallback);return Promise.resolve(false);}
   if(audioContext.state!=='running')return playFallbackCue(fallback);
   stopGameSounds();
   const source=audioContext.createBufferSource();source.buffer=buffer;source.connect(effectGain);
   currentCue=source;source.onended=()=>{try{source.disconnect?.();}catch{}if(currentCue===source)currentCue=null;};source.start();
   return Promise.resolve(true);
  }
  return playFallbackCue(fallback);
 } catch {stopGameSounds();return playFallbackCue(fallback);}
}
function playFallbackCue(kind){
 let sound=gameSounds.get(kind);
 if(sound&&mediaRouteUnavailable(sound)){discardMedia(sound);gameSounds.delete(kind);sound=null;}
 if(!sound&&typeof Audio!=='undefined'){
  // A suspended graph must not swallow all future cues. Prime a plain
  // media element for the next tap; never schedule a delayed stale cue.
  try{sound=new Audio('assets/audio/warm-'+kind+'.wav?v=1');sound.preload='auto';gameSounds.set(kind,sound);sound.load?.();}catch{return Promise.resolve(false)}
 }
 if(!sound||(typeof sound.readyState==='number'&&sound.readyState<2))return Promise.resolve(false);
 stopGameSounds();setMediaVolume(sound,'effects',1,!!audioContext&&audioContext.state!=='running');sound.currentTime=0;
 try{return Promise.resolve(sound.play()).then(()=>true).catch(()=>false);}catch{return Promise.resolve(false);}
}
function recoverAudioOnGesture(){
 reapAbandonedSpeech();
 if(activeSpeech?.source&&audioContext?.state!=='running')stopSpeech('interrupted');
 unlockAudio();
}
document.addEventListener('pointerdown',recoverAudioOnGesture,true);
document.addEventListener('touchend',recoverAudioOnGesture,true);
document.addEventListener('click',recoverAudioOnGesture,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)audioBackground();else audioForeground();});
window.addEventListener?.('pagehide',audioBackground);
window.addEventListener?.('pageshow',audioForeground);
window.addEventListener?.('focus',audioForeground);
preloadGameSounds();
function soundEffect(ok){if(!ok)return gameTone('wrong');
 if(mixerLevels.speech===0)return gameTone('right');
 stopGameSounds();}
// Completion is tied to the finished board, not to a particular result button.
// Wait for the learner's current pronunciation rather than interrupting it.
let completionCue = null;
function prepareCompletionCue(kind, restored=false) {
 if (completionCue?.epoch === round) return;
 completionCue = {epoch:round, kind, played:restored, deadline:Date.now()+6000, timer:null};
 playCompletionCue();
}
function playCompletionCue() {
 const cue = completionCue;
 if (!cue || cue.epoch !== round || cue.played || progress.sound === false || document.hidden || audioPageInactive) return;
 clearTimeout(cue.timer);
 if (activeSpeech) {
  if (Date.now()<cue.deadline) cue.timer=setTimeout(playCompletionCue,120);
  return;
 }
 cue.played=true;
 const played=gameTone(cue.kind);
 played?.then?.(ok=>{if(ok===false && completionCue===cue)cue.played=false});
}
function googleChinaVoice(voices) {
 return voices.find(voice =>
  /google/i.test(voice.name + ' ' + voice.voiceURI) &&
  /^(zh|cmn)(-hans)?-cn$/i.test(voice.lang.replace(/_/g, '-'))
 );
}
// Prime the voice list as some browsers populate it asynchronously.
try { window.speechSynthesis?.getVoices(); } catch {}
let activeSpeech = null;
function stopSpeech(reason='interrupted') {
 const synthesis = window.speechSynthesis;
 const request = activeSpeech;
 activeSpeech = null;
 if (request) {
  clearTimeout(request.timer);
  clearTimeout(request.hardTimer);
  if (request.audio) {
   request.audio.onended = request.audio.onerror = request.audio.onplaying = request.audio.onwaiting = request.audio.onstalled = request.audio.onpause = null;
   try{request.audio.pause();}catch{}
   releaseSpeechMedia(request.audio);
  }
  releaseRecordingWave(request);
  if (request.source) {
   request.source.onended = null;
   try {request.source.stop()} catch {}
   try{request.source.disconnect();}catch{}
  }
  try{request.gain?.disconnect();}catch{}
  if (request.button) request.button.textContent = request.label;
 }
 try {
  if (synthesis && (request?.utterance || synthesis.speaking || synthesis.pending)) synthesis.cancel();
 } catch {}
 if(request)resumeMusicAfterSpeech();
 if(reason)request?.onInterrupt?.(reason);
}
// Guide the browser for standalone forms whose default reading can differ
// from the card. Keep whole words and sentences intact for contextual reading.
const standaloneSpeech = {
 // Only guide isolated syllables when no recording is available. Keep phrases intact.
 '冄': {rǎn:'染'}, '占': {zhān:'沾'}, '睘': {qióng:'穷'}, '雔': {chóu:'愁'},
 '攸': {yōu:'优'}, '亥': {hài:'害'}, '令': {lìng:'另'}, '丁': {dīng:'叮'},
 '采': {cǎi:'彩'}, '丙': {bǐng:'饼'},
 '句': {gōu:'勾'}, '丂': {kǎo:'考'}, '豭': {jiā:'家'}, '殹': {yī:'衣'},
 '矦': {hóu:'猴'}, '埶': {yì:'艺'}, '羕': {yàng:'样'}, '戠': {zhí:'直'}, '帀': {zā:'匝'}, '樂': {yuè:'月'},
 '宀': {mián:'棉'}, '囗': {wéi:'围'}, '什': {shén:'神'},
 '便': {pián:'骈'}, '只': {zhī:'之'}, '子': {zǐ:'紫'},
 '漂': {piào:'票'}, '觉': {jiào:'叫', jué:'决'},
 '相': {xiàng:'像'}, '得': {dé:'德'}, '还': {hái:'孩'}, '兴': {xīng:'星', xìng:'幸'}, '识': {shí:'时'}, '一': {yī:'衣'},
};
// Recordings use numbered pinyin for a single syllable and the complete word for phrases.
const courseAudio=new Map();
for(const c of hskCards)if(c.courseKey&&c.audio){
 const k='course/'+cardId(c);
 courseAudio.set(k,c.audio);
 recordedMandarin.add(k);
}
function recordingKey(card) {
 if(card.courseKey&&card.audio)return 'course/'+cardId(card);
 const {h} = card;
 const radical = card.radical || card.kind === 'radical' || card.pos === 'Bộ thủ';
 const p = (radical && lessonRadicalCards.get(h)?.p) || card.p;
 if (!h || !p) return null;
 if ([...h].length === 1) {
  const readings = p.toLowerCase().split(/\s*\/\s*/);
  const marks = ['\u0304','\u0301','\u030c','\u0300'];
  for (const reading of readings) {
   const syllable = reading.normalize('NFD');
   const index = marks.findIndex(mark => syllable.includes(mark));
   if (index >= 0) return syllable.replace(marks[index],'').normalize('NFC') + (index + 1);
  }
 }
 return Array.from(h, c => c.codePointAt(0).toString(16)).join('-');
}
const preparedRecordings = new Map();
const RECORDING_LOAD_LIMIT=2500, MEDIA_START_LIMIT=3500, MEDIA_TOTAL_LIMIT=20000;
function recordingURL(key) {
 if(courseAudio.has(key))return courseAudio.get(key);
 return 'assets/mandarin/' + encodeURIComponent(key) + '.mp3?v=voice-aishell-5';
}
function recordingBuffer(key) {
 if (!audioContext?.decodeAudioData || audioContext.state==='closed' || typeof fetch !== 'function') return null;
 if (preparedRecordings.has(key)) return preparedRecordings.get(key);
 const context = audioContext;
 const controller=typeof AbortController!=='undefined'?new AbortController():null;
 let deadline;
 const expiry=new Promise(resolve=>{deadline=setTimeout(()=>{resolve(null);controller?.abort();},RECORDING_LOAD_LIMIT);});
 const decoded=Promise.resolve().then(()=>fetch(recordingURL(key),controller?{signal:controller.signal}:undefined)).then(response => {
  if (!response.ok) throw Error('Recording unavailable');
  return response.arrayBuffer();
 }).then(bytes => context.decodeAudioData(bytes)).then(conditionRecordingBuffer).catch(()=>null);
 const loading=Promise.race([decoded,expiry]).then(buffer=>{
  clearTimeout(deadline);
  if(!buffer&&preparedRecordings.get(key)===loading)preparedRecordings.delete(key);
  if(buffer)loading.decoded=buffer;
  return buffer;
 });
 preparedRecordings.set(key,loading);
 if (preparedRecordings.size > 24) preparedRecordings.delete(preparedRecordings.keys().next().value);
 return loading;
}
function prepareRecording(card) {
 if (!card||card.componentOnly) return;
 const key = recordingKey(card);
 if (recordedMandarin.has(key)) recordingBuffer(key);
}
function playCardRecordings(keys, button, onEnd, onInterrupt) {
 if(document.hidden||audioPageInactive){onInterrupt?.('interrupted');return;}
 if(mixerLevels.speech===0){if(onInterrupt)onInterrupt('muted');else onEnd?.();return;}
 stopSpeech();
 if (button) button.dataset.speechLabel ||= button.textContent;
 const request = {button,label:button?.dataset.speechLabel,onInterrupt,outputScale:SPEECH_PEAK_CEILING};
 beginSpeech(request);
 unlockAudio();

 function failed() {
  if (activeSpeech !== request) return;
  stopSpeech('failed');
  if (button) button.textContent = 'Thử nghe lại';
  $('#status').textContent = 'Chưa tải được âm. Chạm để thử lại.';
 }

 function playMedia(key, done, outputScale=SPEECH_PEAK_CEILING, buffer=null) {
  if(activeSpeech!==request)return;
  if(document.hidden||audioPageInactive){stopSpeech('interrupted');return;}
  request.outputScale=outputScale;
  const audio = new Audio();
  try{request.audioObjectURL=recordingWaveURL(buffer,outputScale);}catch{}
  audio.src = request.audioObjectURL || recordingURL(key);
  if(request.audioObjectURL)request.outputScale=1; // headroom is already baked into the transient PCM
  request.audio = audio;
  const isCurrent=()=>activeSpeech===request&&request.audio===audio;
  const mediaFailed = () => {if (isCurrent()) failed()};
  const arm=ms=>{clearTimeout(request.timer);request.timer=setTimeout(mediaFailed,ms);};
  audio.onerror = mediaFailed;
  const startedAt=Date.now();
  let hardBudget=Math.max(MEDIA_TOTAL_LIMIT,Number.isFinite(buffer?.duration)?buffer.duration*1000+10000:0),durationMeasured=false;
  audio.onplaying=()=>{
   if(!isCurrent())return;
   // Native metadata may become available only once playback starts. Allow
   // a genuinely long clip its duration, once, from the original start.
   if(!durationMeasured&&Number.isFinite(audio.duration)&&audio.duration>0){
    durationMeasured=true;
    const budget=Math.max(hardBudget,audio.duration*1000+10000);
    if(budget>hardBudget){hardBudget=budget;clearTimeout(request.hardTimer);request.hardTimer=setTimeout(mediaFailed,Math.max(0,startedAt+hardBudget-Date.now()));}
   }
   arm(Number.isFinite(audio.duration)?Math.max(3500,audio.duration*1000+2500):10000);
  };
  audio.onwaiting=()=>{if(isCurrent())arm(MEDIA_START_LIMIT);};
  audio.onstalled=()=>{if(isCurrent()&&audio.readyState<3)arm(MEDIA_START_LIMIT);};
  audio.onpause=()=>{if(isCurrent()&&!audio.ended&&audio.paused)mediaFailed();};
  audio.onended = () => {
   if(activeSpeech!==request||request.audio!==audio)return;
   audio.onerror = audio.onended = audio.onplaying = audio.onwaiting = audio.onstalled = audio.onpause = null;
   clearTimeout(request.hardTimer);
   releaseSpeechMedia(audio);
   releaseRecordingWave(request);
   request.audio = null;
   done();
  };
  if (button) button.textContent = 'Đang đọc…';
  setMediaVolume(audio,'speech',request.outputScale,!!audioContext&&audioContext.state!=='running');
  arm(MEDIA_START_LIMIT);
  // Repeated waiting/stalled events may extend the soft timer, but never
  // keep the listening control locked forever. This deadline is per clip.
  request.hardTimer=setTimeout(mediaFailed,hardBudget);
  try {Promise.resolve(audio.play()).then(()=>{if(!isCurrent())try{audio.pause()}catch{}}).catch(mediaFailed)} catch {mediaFailed()}
 }

 function next(index) {
  if (activeSpeech !== request) return;
  if(document.hidden||audioPageInactive){stopSpeech('interrupted');return;}
  clearTimeout(request.timer);
  if (index === keys.length) {stopSpeech(null);onEnd?.();return}
  request.timer=setTimeout(failed,20000);
  const key = keys[index];
  const done = () => next(index + 1);
  const loading = recordingBuffer(key);
  if (!loading) {playMedia(key, done);return}
  // A suspended graph can leave asynchronous media.play outside the original
  // iOS tap. Use the trusted activation immediately when available.
  if(audioContext?.state!=='running'&&window.navigator?.userActivation?.isActive){
   const buffer=loading.decoded||null;
   playMedia(key,done,recordingOutputScale(buffer),buffer);return;
  }
  if (button) button.textContent = 'Đang tải…';
  loading.then(buffer => {
   if (activeSpeech !== request) return;
   if(document.hidden||audioPageInactive){stopSpeech('interrupted');return;}
   const outputScale=recordingOutputScale(buffer);
   if (!buffer || audioContext?.state !== 'running') {playMedia(key, done, outputScale,buffer);return}
   request.outputScale=outputScale;
   let source;
   try{
    source=audioContext.createBufferSource();
    if (!request.gain) {
     request.gain = audioContext.createGain();
     request.gain.connect(audioContext.destination);
    }
    request.gain.gain.value=mixerLevels.speech*request.outputScale;
    source.buffer=buffer;source.connect(request.gain);request.source=source;
    source.onended=()=>{
     if(activeSpeech!==request||request.source!==source)return;
     try{source.disconnect();}catch{}
     request.source=null;done();
    };
    if (button) button.textContent = 'Đang đọc…';
    source.start();
    clearTimeout(request.timer);
    request.timer=setTimeout(failed,Number.isFinite(buffer.duration)?Math.max(3500,buffer.duration*1000+2500):10000);
   }catch{
    if(source){source.onended=null;try{source.disconnect();}catch{}}
    request.source=null;
    if(activeSpeech===request)playMedia(key,done,outputScale,buffer);
   }
  }).catch(failed);
 }

 try {next(0)} catch {failed()}
}
function speakCards(cards, button = null) {
 cards=cards.filter(card=>!card.componentOnly);if(!cards.length)return;
 reapAbandonedSpeech();
 if(mixerLevels.speech===0||document.hidden||audioPageInactive)return;
 // A game-triggered reading must finish after a learner presses Listen.
 if (!button && activeSpeech?.button) return;
 const groups = [];
 for (const card of cards) {
  const key = recordingKey(card);
  const recorded = typeof Audio !== 'undefined' && recordedMandarin.has(key);
  if (!groups.length || groups.at(-1).recorded !== recorded) groups.push({recorded,items:[]});
  groups.at(-1).items.push(recorded ? key : standaloneSpeech[card.h]?.[card.p] ?? card.h);
 }
 // The matched card appears while its automatic reading is still playing.
 // A repeated request for that reading should leave the current audio alone.
 const reading = JSON.stringify(groups);
 if (activeSpeech?.cardReading === reading && (!button || !activeSpeech.button)) return;
 function play(index) {
  const group = groups[index];
  if (!group) return;
  const next = () => play(index + 1);
  if (group.recorded) playCardRecordings(group.items, button, next);
  else speak(group.items.join('，'), button, next);
  if (activeSpeech) activeSpeech.cardReading = reading;
 }
 play(0);
}
function speak(h, button = null, onEnd = null, onInterrupt = null) {
 if(document.hidden||audioPageInactive){onInterrupt?.('interrupted');return;}
 if(mixerLevels.speech===0){if(onInterrupt)onInterrupt('muted');else onEnd?.();return;}
 const synthesis = window.speechSynthesis;
 stopSpeech();
 if (button) button.dataset.speechLabel ||= button.textContent;
 const request = {button, label:button?.dataset.speechLabel, timer:null, utterance:null,onInterrupt};
 beginSpeech(request);
 function finish(failed) {
  if (activeSpeech !== request) return;
  activeSpeech = null;
  clearTimeout(request.timer);
  resumeMusicAfterSpeech();
  if (button) button.textContent = failed ? 'Thử nghe lại' : request.label;
  if (failed) {try {synthesis?.cancel()} catch {} $('#status').textContent = 'Chưa phát được âm. Chạm để thử lại.';onInterrupt?.('failed');}
  else onEnd?.();
 }
 if (!synthesis || typeof SpeechSynthesisUtterance === 'undefined') {finish(true);return}
 if (button) button.textContent = 'Đang tải…';
 try {
  const voices = synthesis.getVoices();
  const mandarin = voices.filter(v => /^(zh-(CN|Hans|SG|TW)|cmn)(-|$)/i.test(v.lang.replace(/_/g,'-')));
  const mainland = mandarin.filter(v => /^(zh-(CN|Hans|SG)|cmn(?!.*TW))/i.test(v.lang.replace(/_/g,'-')));
  const preferred = mainland.length ? mainland : mandarin;
  if (voices.length && !preferred.length) {finish(true);return}
  const local = preferred.filter(v => v.localService);
  const voice = googleChinaVoice(local) || local.find(v=>/CN|Hans/i.test(v.lang))
   || local[0] || googleChinaVoice(preferred) || preferred[0];
  // For the standalone radical, use a common homophone so the system
  // voice reads mián instead of substituting the name of the radical.
  const speechText = h.split('，').map(part => part === '宀' ? '棉' : part).join('，');
  const utterance = new SpeechSynthesisUtterance(speechText);
  request.utterance = utterance;
  if (voice) utterance.voice = voice;
  utterance.lang = utterance.voice?.lang || 'zh-CN';
  utterance.rate = .72;
  utterance.pitch = 1;
  utterance.volume = mixerLevels.speech*SPEECH_PEAK_CEILING;
  const failed = () => {
   if (activeSpeech !== request) return;
   finish(true);
  };
  utterance.onstart = () => {
   if (activeSpeech !== request) return;
   clearTimeout(request.timer);
   request.timer=setTimeout(failed,30000);
   if (button) button.textContent = 'Đang đọc…';
  };
  utterance.onend = () => finish(false);
  utterance.onerror = failed;
  request.timer = setTimeout(()=>{
   failed();
  },5000);
  // Submit during the original tap, including when interrupting another utterance.
  if (synthesis.paused) synthesis.resume();
  synthesis.speak(utterance);
 } catch {finish(true)}
}
function renderPath(){const completed=practice?practiceDone:progress.completed;$('#stagepath').innerHTML=stages.map((s,i)=>`<button data-stage="${i}" class="path-step ${stage===i?'active':''} ${completed[i]?'complete':''}" aria-current="${stage===i?'step':'false'}"><span class="step-number">${String(i+1).padStart(2,'0')}</span><span><b>${s.name}</b><small>${completed[i]?'Đã hoàn thành':practice?practiceCount(i)+' mục ôn':s.tag}</small></span><span class="step-dot"></span></button>`).join('');document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>startStage(+b.dataset.stage))}
function startStage(i){lessonPage=0;stage=i;mode=selectedMode(i);if(!practice)progress.current=i;persist();init()}
function total(){return mode===4?assemblyWords.length:mode===3?activeWords.length:tiles.length/2}
function init(){$('.last-match').hidden=true;$('#round-actions').hidden=true;$('#board').hidden=false;$('#prompt').hidden=false;$('#continue-round').hidden=true;$('#show-results').classList.add('primary');dismissQuickPopup();renderHskPanel();variant=mode===0?'memory':'open';round++;pendingFinish=0;pendingMatchPreview=null;roundToken=Date.now()+'-'+round;selected=[];matched=0;tries=0;locked=false;wordIndex=0;hints=lessonState.mode==='challenge'?1:3;roundHits=[];roundHinted=new Set();lastMatch=null;$('#detail').close();hideRoundResults();$('#sound').checked=progress.sound!==false;$('#autodetail').checked=progress.autoDetail===true;$('#matchtype').hidden=mode>1;$('#matchtype').textContent=mode===1?'Ngửa · Chữ – hình':mode===0?'Úp · Chữ – chữ':'';$('#lesson').textContent=practice?'LUYỆN TẬP · VÒNG '+(stage+1)+' / 03':stage>=0?'MÀN '+String(stage+1).padStart(2,'0')+' / 03':'LUYỆN TỰ DO';$('#title').textContent=stage>=0?stages[stage].name:modes[mode][1];$('#difficulty').textContent=variant==='memory'?'TRÚC XANH':'';$('#instruction').textContent=['Lật hai thẻ để tìm chữ giống nhau.','Ghép chữ với tranh, nghĩa hoặc chỗ trống trong câu.','Ghép hai chữ khác nhau có cùng bộ thủ.','Chọn các chữ theo thứ tự để tạo từ.','Chọn mảnh chữ, rồi chạm vào vị trí của mảnh trong chữ.'][mode];$('#status').textContent='Chọn ô đầu tiên.';$('#prompt').innerHTML='';$('#quickcard').innerHTML='<div class="empty-quick"><span>字</span><p>Ghép một cặp để xem<br>nghĩa và phát âm tại đây.</p></div>';renderModeControls();renderPractice();renderPath();if(mode===4){initAssembly();return}activeWords=lessonChunk('words');if(mode===3){if(activeWords.length)newWord();else emptyPractice();return}const pool=lessonChunk(progress.faceCategory==='vocabulary'?'characters':'radicals');if(mode<2)tiles=shuffle(pool.flatMap((d,i)=>[{d,key:i,text:d.h},{d,key:i,text:mode===1?d.m:d.h,image:mode===1}]));else tiles=shuffle(lessonChunk('pairs').map(d=>({d,key:cardRadical(d),text:d.h})));if(!tiles.length){emptyPractice();return}if(mode===1&&pool.some(d=>d.componentOnly))$('#instruction').textContent='Ghép bộ thủ với tranh hoặc nghĩa; ghép các hình thành phần giống nhau.';render()}
function updateHUD(){
 const count=total();
 $('#count').textContent=`${matched} / ${count}`;$('#hintsleft').textContent=hints;$('#hint').disabled=locked||hints<=0||matched===count;
 $('#hint').title=hints<=0?'Đã hết gợi ý':matched===count?'Đã xong bàn':locked?'Chờ kết quả':'Gợi ý';
 $('#restart').disabled=!!locked;
 $('#progressfill').style.width=(count?100*matched/count:0)+'%';
 const meter=$('#board-progress');
 if(meter){const attrs={'aria-valuemax':String(count||1),'aria-valuenow':String(matched),'aria-valuetext':count?matched+' / '+count+' mục':'Chưa có mục luyện'};
  for(const [key,value] of Object.entries(attrs))if(meter.getAttribute?.(key)!==value)meter.setAttribute(key,value);
 }
}
// Each row contains answers for which one illustration could reasonably fit either word.
const visualFamilies = [
 '小 猫 前边', 
 '读 读书', '说 说话', '卖 售', '哥 哥哥', '弟 弟弟', '蛋 鸡蛋', '写 字 汉字', '课 上课',
 '半 一半', '星期日 星期天', '睡 睡觉 觉', '病 生病 病人', '店 商店', '那儿 那里 那边',
 '这儿 这里 这边', '哪儿 哪里', '中文 汉语', '听 听见 好听', '看 看见',
 '中学 小学 学校 大学', '学生 中学生 小学生 大学生', '朋友 男朋友 女朋友 姐姐 姐 妹妹 妹',
 '前 前边', '外 外边', '少 少量 一点儿 一些 些', '唱 歌', '问 请问 问题',
 '早 早上 上午', '饭 米饭 米', '下雨 雨 雪 下', '他们 她们 我们 你们 大家 们',
 '今天 昨天 明天', '今年 去年 明年', '上午 中午 下午', '日 月',
 '这里 那里 哪里 这儿 那儿 哪儿 这边 那边', '书 本', '杯 杯子', '口 家 家人',
 '在 正在 呢', '吗 呢 吧', '了 还 再 又', '个 只 件', '再 又', '学 学习 习', '做 工作 作 工', '出租车 车 开车', '机场 大兴机场', '手机 打电话', '打电话 打', '点 分 分钟 小时 钟 时间',
 '那个 哪个 这个', '他 男 先生', '她 女 女士', '只 猫 它', '儿 孩 孩子 小朋友'
].map(row => new Set(row.split(' ')));
// Bind scene distractors to the illustration so other senses of 上/下 stay available.
// Index by resolved image, keeping unrelated senses and indirect neighbours separate.
const pictureScenes=new Map();
for(const names of [
 // Single-character scenes and compound illustrations. Keep overlaps pairwise.
 ['part-751f-student','u5b66-751f'],
 ['part-751f-student','l9-5b66-4e60'],
 ['part-751f-student','part-4e60'],
 ['u5b66-751f','part-4e60'],
 ['modern-respect','u8c22-8c22'],
 ['part-8c22','modern-approved-sorry'],
 ['modern-approved-scene-breath','part-606f'],
 ['modern-approved-scene-breath','l12-51b7'],
 ['part-606f','l12-51b7'],
 ['modern-joy','l14-5c0f-5b66-751f'],
 ['modern-joy','u9ad8-5174'],
 ['modern-china','u4e2d-56fd'],
 ['part-6cd5','u6cd5-56fd'],
 ['part-6cf0','u6cf0-56fd'],
 ['part-54e5','l15-597d-73a9-513f'],
 ['family-mother','l11-5f1f-5f1f'],
 ['part-513f','part-7238'],
 ['part-4eca','part-671f'],
 ['part-4eca','l4-4eca-5e74'],
 ['part-671f','l4-4eca-5e74'],
 ['part-997a','l5-997a-5b50'],
 ['modern-suffix','l13-9e21-86cb'],
 ['modern-suffix','part-86cb'],
 ['modern-looks-good','modern-shape'],
 ['part-770b','modern-noon'],
 ['part-6b22','l9-73a9'],
 ['part-8bdd','part-8bed'],
 ['part-8bdd','l14-6c49-8bed'],
 ['part-8bed','l14-6c49-8bed'],
 ['part-5e02','l6-8d85-5e02'],
 ['part-5e02','l10-5546-5e97'],
 ['part-5e02','modern-approved-scene-cheap'],
 ['l6-8d85-5e02','l10-5546-5e97'],
 ['modern-approved-scene-belongings','l6-4e1c-897f'],
 ['part-975e','u4e0d'],
 ['modern-tastes-good','l6-597d-5403'],
 ['modern-tastes-good','part-996d'],
 ['modern-tastes-good','l6-7c73-996d'],
 ['modern-tastes-good','l8-996d'],
 ['part-51fa','part-5916'],
 ['modern-approved-scene-peaceful','l11-7761-89c9'],
 ['modern-approved-scene-peaceful','part-89c9'],
 ['part-65f6','part-949f'],
 ['part-65f6','l15-65f6-95f4'],
 ['part-533b','l12-770b-75c5'],
 ['part-533b','modern-approved-scene-doctor'],
 ['l12-770b-75c5','modern-approved-scene-doctor'],
 ['part-623f','part-95f4'],
 ['part-95f4','l15-4f4f'],
 ['part-75c5','l12-75c5'],
 ['part-75c5','l12-751f-75c5'],
 ['part-4e60','l14-5199'],
 ['part-4e60','l14-6c49-5b57'],
 ['part-8bfb','modern-book-unit'],
 ['modern-book-unit','l11-8bfb'],
 ['modern-sounds-good','l9-597d-542c'],
 ['part-552e','part-5546'],
 ['part-552e','l10-552e-8d27-5458'],
 ['part-5546','l10-552e-8d27-5458'],
 ['part-5458','l13-670d-52a1-5458'],
 ['modern-approved-scene-apple','l10-82f9-679c'],
 ['part-8863','l10-7a7f'],
 ['l10-8863-670d','l10-7a7f'],
 ['part-670d','modern-approved-scene-opinion'],
 ['l10-7a7f','modern-approved-scene-opinion'],
 ['modern-understand','l11-77e5-9053'],
 ['part-8d77','l11-8d77-5e8a'],
 ['part-5e8a','l11-7761-89c9'],
 ['part-6628','part-671f'],
 ['part-670d-serve','l13-670d-52a1-5458'],
 ['l13-670d-52a1-5458','l10-552e-8d27-5458'],
 ['modern-title','l13-5973-58eb'],
 ['part-9762-flour','l13-9762-5305'],
 ['modern-fun','part-73a9'],
 ['modern-fun','l15-597d-73a9-513f'],
 ['modern-approved-scene-west','part-5e38'],
 ['part-4eac','l15-5317-4eac'],
 ['part-95f4-interval','l15-65f6-95f4'],
 // Quantity, weather and pointing cues at thumbnail size.
 ['numeral-brush-2','numeral-brush-2-classifier'],
 ['l6-4e9b','l14-6709-4e9b','l10-8fd9-4e9b','l8-591a'],
 ['l6-4e9b','l13-8fd9-4e2a'],
 ['l10-8fd9-4e9b','l13-8fd9-4e2a'],
 ['l10-8fd9-4e9b','l14-54ea-4e9b'],
 ['l13-8fd9-4e2a','l7-91cc'],
 ['modern-approved-general-counter','l10-82f9-679c'],
 ['modern-approved-really','l8-5927'],
 ['modern-basket-big','modern-approved-scene-small'],
 ['modern-review-extremely','l12-70ed'],
 ['l12-51b7','part-6c14','l12-96ea'],
 ['u592a','l6-597d-5403'],
 ['l7-665a-4e0a','part-665a'],
 ['l7-665a-4e0a','l14-665a'],
 ['part-90a3','modern-there'],
 ['part-8fd9','l13-8fd9-4e2a'],
 ['part-6ca1','l10-94b1'],
 ['context-those-clothes','modern-garment-unit'],
 ['u5f88','l12-70ed'],
 ['u5f88','l12-5929-6c14'],
 ['modern-feel','l8-6f02-4eae'],
 ['modern-feel','l5-597d-770b'],
 ['modern-feel','l5-559c-6b22'],
 ['modern-feel','u60f3'],
 ['modern-feel','l6-60f3'],
 // Greetings, name tags, pointing and listening gestures at tile size.
 ['u4f60-597d','modern-approved-sorry'],
 ['u4f60-597d','modern-approved-okay'],
 ['u4f60-597d','modern-approved-scene-facing'],
 ['u4f60-597d','u8bf7-95ee'],
 ['u60a8','modern-approved-sorry'],
 ['u60a8','u4f60-597d'],
 ['u4f60-4eec','u4f60'],
 ['u518d-89c1','l7-89c1'],
 ['u8bf7-95ee','modern-approved-okay'],
 ['u8bf7-95ee','modern-approved-scene-facing'],
 ['u540d-5b57','part-540d','u6211'],
 ['modern-approved-okay','modern-approved-scene-facing'],
 ['u5979','l4-4ed6'],
 ['l14-542c','part-89c1-hear'],
 ['part-542c','part-89c1-hear'],
 ['context-that-book','l14-5979-4eec'],
 ['u8c22-8c22','modern-approved-welcome','part-8c22'], // 谢谢 不客气 谢
 ['modern-approved-sorry','modern-approved-okay','modern-approved-fine'], // 对不起 没关系 没事
 ['u6211-4eec','part-670b','l9-670b-53cb'], // 我们 朋 朋友
 ['l4-54e5-54e5','part-54e5','part-73a9'], // 哥哥 哥 玩
 ['family-son','part-513f'], // 儿子 儿
 ['family-children','l9-73a9'], // 孩子 玩
 ['part-5b50','l11-5f1f-5f1f','part-5988'], // 子 弟弟 妈
 ['family-father','part-7238'], // 爸爸 爸
 ['l5-4f11-606f','part-4f11'], // 休息 休
 ['modern-animal-count','l9-72d7','l14-5b83-4eec'], // 只 狗 它们
 ['l8-5c0f','l14-5b83-4eec'], // 小 它们
 ['part-5bb6','l7-5bb6','part-623f'], // 家 家 房
 ['l8-623f-95f4','part-5e8a','l15-4f4f'], // 房间 床 住
 ['l8-684c-5b50','part-684c'], // 桌子 桌
 ['l9-6905-5b50','part-6905'], // 椅子 椅
 ['l6-7535-8bdd','l13-6253-7535-8bdd','l6-624b-673a'], // 电话 打电话 手机
 ['l7-7535-5f71-9662','l7-7535-5f71'], // 电影院 电影
 ['u8001-5e08','u738b-8001-5e08','part-5e08'], // 老师 王老师 师
 ['u8001-5e08','l7-8bfe','l7-4e0a-8bfe','context-class-ongoing'], // 老师 课 上课 班
 ['u738b-8001-5e08','l7-8bfe','l7-4e0a-8bfe','context-class-ongoing'], // 王老师 课 上课 班
 ['u540c-5b66','l9-5b66-4e60','l9-8bfb-4e66'], // 同学 学习 读书
 ['u5b66-751f','l9-5b66-4e60'], // 学生 学习
 ['modern-classroom-learning','l7-4e0a-8bfe'], // 学 上课
 ['modern-book-unit','l9-5b66-4e60','l9-8bfb-4e66'], // 本 学习 读书
 ['l9-8bfb-4e66','l9-4e66'], // 读书 书
 ['l14-4e2d-5b66','l14-4e0a-5b66','part-6821'], // 中学 上学 校
 ['l8-5b66-6821','part-6821'], // 学校 校
 ['l11-5927-5b66','l11-5927-5b66-751f'], // 大学 大学生
 ['l14-5c0f-5b66','l14-5c0f-5b66-751f'], // 小学 小学生
 ['l8-4e66-5e97','l10-5546-5e97'], // 书店 商店
 ['l6-8d85-5e02','l6-4e70'], // 超市 买
 ['l6-4e70','l13-5356','l10-4fbf-5b9c'], // 买 卖 便宜
 ['l7-5e97','modern-shop-count','l10-5546-5e97','part-5e97'], // 店 家 商店 店
 ['l10-552e-8d27-5458','l13-5356'], // 售货员 卖
 ['l10-94b1','l10-5757','l10-5143'], // 钱 块 元
 ['l10-8863-670d','modern-garment-unit','part-8863'], // 衣服 件 衣
 ['modern-garment-unit','l10-7a7f','part-670d'], // 件 穿 服
 ['l8-533b-751f','l8-80e1-533b-751f','l11-533b'], // 医生 胡医生 医
 ['l8-80e1-533b-751f','l12-770b-75c5','modern-examine'], // 胡医生 看病 看
 ['l11-8d77-5e8a','part-5e8a'], // 起床 床
 ['l12-5929-6c14','l12-70ed'], // 天气 热
 ['l14-542c-89c1','part-8bdd'], // 听见 话
 ['l14-542c','part-8bdd'], // 听 话
 ['l9-73a9','l15-597d-73a9-513f'], // 玩 好玩儿
 ['l15-597d-73a9-513f','part-73a9'], // 好玩儿 玩
 ['l5-5b83','l14-5b83-4eec'], // 它 它们
 ['l5-5b83','l15-7231'], // 它 爱
 ['l14-4ed6-4eec','l14-5979-4eec','l14-5b83-4eec'], // 他们 她们 它们
 ['u738b-8001-5e08','u8001-5e08'], // 王老师 老师
 ['l7-533b-9662','l8-533b-751f'], // 医院 医生
 ['l12-770b-75c5','l8-533b-751f'], // 看病 医生
 ['l12-770b-75c5','l11-533b'], // 看病 医
 ['l10-4fbf-5b9c','l10-82f9-679c'], // 便宜 苹果
 ['l10-65a4','l10-82f9-679c'], // 斤 苹果
 ['l6-4e70','l10-552e-8d27-5458'], // 买 售货员
 ['l14-4e0a','l14-706b-8f66','l14-5f00'],
 ['l6-5750','l6-51fa-79df-8f66','l11-8f66','part-8f66','l11-5f00-8f66','modern-drive'],
 ['l15-98de-673a','l15-673a-573a'],
 ['l15-63a5','l15-673a-573a'],
 ['l6-53bb','part-51fa'],
 ['l14-4e0a-school','l14-4e0a-5b66','l7-4e0a-8bfe'],
 ['l8-5230','l12-56de'],
 ['l5-4e0b-73ed','modern-finish'],
 ['l6-725b-5976','part-5976'],
 ['l6-5403','l6-597d-5403','l5-9762-6761-513f'],
 ['l5-9762-6761-513f','part-9762'],
 ['l6-665a-996d','l8-5348-996d','l11-996d-5e97'],
 ['l10-6c34-679c','part-679c','l10-82f9-679c'],
 ['modern-cup-unit','l13-8336'],
 ['l6-897f-5b89-996d-5e97','l11-996d-5e97'],
 ['modern-approved-date','modern-approved-month','l5-65e5'],
 ['modern-approved-date','approved-today','approved-tomorrow','approved-yesterday'],
 ['l5-65e5','l12-5929-day','l9-767d-5929'],
 ['l5-661f-671f','l5-661f-671f-65e5','l5-661f-671f-5929'],
 ['l7-73b0-5728','l15-65f6-95f4','l11-65f6-5019'],
 ['l7-73b0-5728','l7-70b9']
]){
 for(const name of names){
  const key='hsk/'+name;
  if(!pictureScenes.has(key))pictureScenes.set(key,new Set());
  for(const other of names)if(other!==name)pictureScenes.get(key).add('hsk/'+other);
 }
}
const sceneDistractors=new Map([
 ['hsk/l12-559d',['水']],
 ['hsk/l8-4e0b',['猫','桌子','小','前边','它']],
 ['hsk/context-books-on-chair',['椅子','书']],
 ['hsk/l8-5916',['雨','下雨']],
 ['hsk/l9-5916-8fb9',['玩']],
 ['hsk/l7-91cc',['水果']],
 ['hsk/l9-524d-8fb9',['它']]
]);
function visualConflict(a,b){
 const image=originalScene(a);
 const other=originalScene(b);
 return sceneConflict(a,b,image,other);
}
function pictureHintNeeded(a,b){return sceneConflict(a,b,cardImage(a),cardImage(b))}
function sceneConflict(a,b,image,other){
 if(pictureScenes.get(image)?.has(other))return true;
 if(sceneDistractors.get(image)?.includes(b.h)||sceneDistractors.get(other)?.includes(a.h))return true;
 // Keep classroom scenes apart without grouping the work-shift sense of 班.
 if((image==='hsk/context-class-ongoing' && ['课','上课'].includes(b.h)) ||
    (other==='hsk/context-class-ongoing' && ['课','上课'].includes(a.h)))return true;
 return a.h===b.h || (!!image && image===other) || visualFamilies.some(group=>group.has(a.h)&&group.has(b.h));
}
// Reuse tile DOM and face markup while the same board is active. Rebuilding
// every tile on a tap restarts image layout/decoding and delays the visible flip.
let paintedBoard=null;
function tileTextFace(text){return '<span class="tile-hanzi">'+escapeText(text)+'</span>';}
const matchMotionMs=200;
// A semantic tint belongs to a vocabulary sense, not to a radical or a quiz answer.
function vocabularyTint(card){
 const d=currentCardContext(card);
 if(!d||d.radical||d.kind==='radical'||!d.pos||/^(Bộ thủ|Thành phần chữ)$/.test(d.pos))return '';
 return ['time','people','verb','noun','number','measure','adjective','grammar'].includes(d.category)?' vocab-tint vocab-'+d.category:'';
}
function matchVocabularyTint(tile){
 // Keep semantic tint on the meaning face only, even in new lessons.
 // A matching color on the glyph would allow pairing without reading it.
 if(mode!==1||variant!=='open'||progress.faceCategory!=='vocabulary'||!tile.image)return '';
 return vocabularyTint(tile.d);
}
function visibleTileLabel(t,imageLabel){return t.d.componentOnly?t.d.h:t.image?(imageLabel??boardClue(t)):t.text;}
function visibleTileLang(t){return !t.image&&/\p{Script=Han}/u.test(t.text)?'zh-CN':'vi';}
function tileAppearance(t,i,imageLabel){
 const hide=mode<2&&variant==='memory'&&!selected.includes(i)&&!t.done;
 return {hide,cls:'tile '+(!hide&&t.text.length>1&&!t.image?'long-text ':'')+(hide?'hidden ':'')+(t.done?'done ':'')+(selected.includes(i)?'selected':'')+(!hide&&!t.done?matchVocabularyTint(t):''),
  pressed:String(selected.includes(i)),label:hide?'Ô úp '+(i+1):visibleTileLabel(t,imageLabel),
  lang:hide?'vi':visibleTileLang(t)};
}
function render(){
 if(mode===4){paintedBoard=null;renderAssembly();return}
 const board=$('#board');
 board.classList.remove('assembly-board');updateHUD();
 board.classList.toggle('word-board',mode===3);board.classList.toggle('image-board',mode===1);
 const nodes=paintedBoard?.nodes||[];
 const reuse=paintedBoard?.tiles===tiles&&paintedBoard.mode===mode&&paintedBoard.variant===variant&&nodes.length===tiles.length&&nodes.every(node=>node.parentElement===board);
 if(!reuse){
  if(mode===3)prepareRecording(activeWords[wordIndex]);else tiles.forEach(tile=>prepareRecording(tile.d));
  const labels=tiles.map(t=>t.image?boardClue(t):'');
  const faces=tiles.map((t,i)=>t.image?boardArt(t,labels[i]):tileTextFace(t.text));
  const states=tiles.map((t,i)=>tileAppearance(t,i,labels[i]));
  board.innerHTML=tiles.map((t,i)=>{
   const s=states[i];return `<button class="${s.cls}" data-i="${i}" ${t.done?'disabled':''} aria-label="${escapeText(s.label)}" lang="${s.lang}" aria-pressed="${s.pressed}"><span class="tile-face">${s.hide?'<span class="tile-back">漢</span>':faces[i]}</span></button>`;
  }).join('');
  const buttons=[...board.querySelectorAll('[data-i]')];
  paintedBoard={tiles,mode,variant,nodes:buttons,faces,states,labels};
  buttons.forEach(b=>b.onclick=()=>{
   if(b.isConnected===false||paintedBoard?.nodes!==buttons||locked||b.disabled)return;
   pick(+b.dataset.i);
  });
  return;
 }
 tiles.forEach((t,i)=>{
  const b=nodes[i],old=paintedBoard.states[i],s=tileAppearance(t,i,paintedBoard.labels?.[i]);
  const hinted=b.classList.contains('hinted');
  if(b.className!==s.cls)b.className=s.cls;
  if(b.disabled!==!!t.done)b.disabled=!!t.done;
  if(old.pressed!==s.pressed)b.setAttribute('aria-pressed',s.pressed);
  if(old.label!==s.label||hinted)b.setAttribute('aria-label',s.label);
  if(old.lang!==s.lang||hinted)b.setAttribute('lang',s.lang);
  if(old.hide!==s.hide||hinted)b.querySelector('.tile-face').innerHTML=s.hide?'<span class="tile-back">漢</span>':paintedBoard.faces[i];
  paintedBoard.states[i]=s;
 });
}
function animateMatch(ids){
 const els=ids.map(i=>document.querySelector(`[data-i="${i}"]`)).filter(Boolean);
 // Reduced motion is an immediate state change, without layout reads or a
 // decorative 200ms wait; keep the same queued acknowledgement/checkpoint.
 if(prefersReducedMotion()){els.forEach(e=>e.classList.add('matching'));return;}
 if(!els.length)return;
 const rects=els.map(e=>e.getBoundingClientRect()),x=rects.reduce((n,r)=>n+r.left+r.width/2,0)/rects.length,y=rects.reduce((n,r)=>n+r.top+r.height/2,0)/rects.length;
 els.forEach((e,i)=>{e.style.setProperty('--merge-x',x-rects[i].left-rects[i].width/2+'px');e.style.setProperty('--merge-y',y-rects[i].top-rects[i].height/2+'px');e.classList.add('matching')});
}
function isHiddenMemoryBoard() {
 return mode < 2 && variant === 'memory';
}
// Saved boards may carry older pair keys. Judge same-radical play by the characters.
const playableFamilies = new Map();
for(const card of [...hskCards,...familyData]){
 if(card.family && !playableFamilies.has(card.h))playableFamilies.set(card.h,card.family);
}
const standardRadicals=new Map();
for(const [standard,{variants}] of Object.entries(radicalMeta)){
 for(const variant of variants)standardRadicals.set(variant,standard);
}
for(const [standard,[,,variants]] of Object.entries(radicalInfo)){
 for(const variant of variants)standardRadicals.set(variant,standard);
}
function cardRadical(card){
 const raw=card.radical || cardType(card)==='radical' ? card.h : playableFamilies.get(card.h)||card.family;
 return standardRadicals.get(raw)||raw||'';
}
function reviewFamilyPool(pool,needed){
 const families=new Set(pool.filter(card=>needed.has(cardId(card))).map(cardRadical).filter(Boolean));
 return pool.filter(card=>families.has(cardRadical(card)));
}
function matchingTiles(first,second){
 if(mode!==2)return first.key===second.key;
 const radical=cardRadical(first.d);
 return !!radical && first.d.h!==second.d.h && radical===cardRadical(second.d);
}
function pick(i){if(locked||matched>=total()||!Number.isInteger(i)||!tiles[i]||tiles[i].done)return;if(selected.includes(i)){selected=selected.filter(n=>n!==i);render();if(mode===3)$('#answer').textContent=selected.map(n=>tiles[n].text).join('');return}selected.push(i);const completesSelection=selected.length>=(mode===3?wordTiles(activeWords[wordIndex]).length:2);if(!completesSelection)gameTone(mode===3?'select':variant==='memory'?'paper':'tap');render();document.querySelector(`[data-i="${i}"]`)?.classList.add('just-flipped');if(mode===3){$('#answer').textContent=selected.map(n=>tiles[n].text).join('');if(selected.length<wordTiles(activeWords[wordIndex]).length)return}else if(selected.length<2)return;tries++;locked=true;updateHUD();const ids=[...selected],epoch=round;const ok=mode===3?ids.map(n=>tiles[n].text).join('')===activeWords[wordIndex].h:matchingTiles(tiles[ids[0]],tiles[ids[1]]);if(!ok){if(mode===3&&typeof srsCaptureWordFailure==='function')srsCaptureWordFailure(activeWords[wordIndex]);if(mode===1 && typeof rememberReviewMiss==='function')ids.forEach(i=>rememberReviewMiss(tiles[i].d));soundEffect(false);if (!isHiddenMemoryBoard()) [...new Map(ids.map(n=>[tiles[n].d.h,tiles[n].d])).values()].forEach(d=>record(d,false));ids.forEach(n=>document.querySelector(`[data-i="${n}"]`).classList.add('wrong'));$('#status').textContent=mode===3?wordCorrection(activeWords[wordIndex],ids.map(n=>tiles[n].text)):'Chưa khớp. Chọn lại các ô.';updateHUD();queueTransition('wrong',()=>{if(epoch!==round)return;selected=[];locked=false;render();if(mode===3)$('#answer').textContent=''},650);return}
const d=mode===3?activeWords[wordIndex]:tiles[ids[0]].d,pair=mode===2?ids.map(n=>tiles[n].d):null;const assisted=roundHinted.has(d.h)||ids.some(n=>roundHinted.has(tiles[n].d.h));matched++;const learned=pair||[d];learned.forEach(item=>{record(item,true,assisted || isHiddenMemoryBoard());if(!roundHits.some(x=>cardId(x)===cardId(item)))roundHits.push(item)});lastMatch={d,pair};pendingMatchPreview=lastMatch;updateQuick(d,pair);animateMatch(ids);$('#status').textContent='Ghép đúng · '+matchRewardLabel(learned);updateHUD();queueTransition('match',()=>{if(epoch!==round)return;ids.forEach(n=>tiles[n].done=true);selected=[];locked=false;if(mode===3){wordIndex++;if(wordIndex<activeWords.length)newWord();else render()}else render();showMatchedDetail(d,pair);if(matched===total()){if($('#detail').open)pendingFinish=round;else finish()}else if(!$('#detail').open)focusGameContinuation()},prefersReducedMotion()?0:matchMotionMs);soundEffect(true);if(mixerLevels.speech>0)speakCards(pair||[d]);}
// Distinguish an ordering mistake from selecting a different piece, without
// revealing the correct answer or changing the existing scoring/hint contract.
function wordCorrection(card,selected){
 const expected=wordTiles(card);
 return selected.length===expected.length&&JSON.stringify([...selected].sort())===JSON.stringify([...expected].sort())
  ?'Đủ mảnh rồi. Xem lại thứ tự ghép từ.'
  :'Có mảnh chưa phù hợp. Chọn lại các mảnh.';
}
function wordTiles(card){
 const parts=wordPrerequisites(card).map(d=>d.h);
 const tiles=[];
 for(let offset=0;offset<card.h.length;){
  const piece=parts.find(h=>card.h.startsWith(h,offset))||card.h[offset];
  tiles.push(piece);
  offset+=piece.length;
 }
 return tiles;
}
// Rank only eligible, already learned alternatives; the comparison catalog is shared with Bắt mạch.
function confusionRank(candidate,targets,kind){
 const groups=typeof usageGroups==='undefined'?[]:usageGroups;
 const base=h=>kind==='assembly'?(radicalByForm.get(h)||h):h;
 const matches=(w,h)=>w.h===h||(kind==='assembly'&&base(w.h)===base(h));
 let score=0;
 for(const group of groups){
  if(kind==='assembly'&&group.kind!=='shape')continue;
  if(group.words.some(w=>matches(w,candidate))&&targets.some(h=>group.words.some(w=>matches(w,h)))){
   score=Math.max(score,group.kind==='shape'?100:80);
  }
 }
 return score;
}
// Structural fallback is weaker than a reviewed confusion, shared sound or real substitution.
// Use only modern shape data, excluding isolated strokes; never create new eligible pieces.
const distractorShapeFeatures=new Map();
function distractorFeatures(h){
 if(!distractorShapeFeatures.has(h)){
  const parts=componentMapFor(h).branches.get(h)||[];
  distractorShapeFeatures.set(h,new Set([h,...parts.map(p=>p.glyph)].filter(g=>/^\p{Script=Han}$/u.test(g)&&radicalInfo[radicalByForm.get(g)||g]?.[1]!==1)));
 }
 return distractorShapeFeatures.get(h);
}
function structuralDistractorRank(candidate,targets){
 const chars=[...candidate];
 let best=0;
 for(const target of targets){
  const other=[...target];
  if(chars.length!==other.length||candidate===target)continue;
  let score=0;
  for(let i=0;i<chars.length;i++){
   if(chars[i]===other[i]){score+=15;continue}
   const a=distractorFeatures(chars[i]),b=distractorFeatures(other[i]);
   const shared=[...a].filter(h=>b.has(h)).length;
   if(shared)score+=Math.min(12,shared*6);
  }
  best=Math.max(best,Math.min(30,score));
 }
 return best;
}
// Shared phonetic keys: preserve ü and tone marks, normalize spelling/spacing.
function soundReadings(p){
 return [...new Set(String(p||'').toLowerCase().normalize('NFC').split(/\s*\/\s*/).map(s=>s.replace(/[\s'’·-]/g,'')).filter(s=>s && /^[a-züê]+$/u.test(s.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC'))))];
}
// Citation readings remain on structural cards; use reviewed host pinyin for sound practice.
// null represents erhua, not an independently pronounced syllable.
const soundHostReadings={"不客气":{"不":"bú","气":"qi"},"名字":{"字":"zi"},"没关系":{"系":"xi"},"认识":{"识":"shi"},"女朋友":{"友":"you"},"男朋友":{"友":"you"},"朋友":{"友":"you"},"多少":{"少":"shao"},"儿子":{"子":"zi"},"孩子":{"子":"zi"},"休息":{"息":"xi"},"饺子":{"子":"zi"},"一些":{"一":"yì"},"东西":{"西":"xi"},"包子":{"子":"zi"},"喜欢":{"欢":"huan"},"早上":{"上":"shang"},"晚上":{"上":"shang"},"桌子":{"子":"zi"},"漂亮":{"亮":"liang"},"前边":{"边":"bian"},"外边":{"边":"bian"},"那个":{"个":"ge"},"椅子":{"子":"zi"},"杯子":{"子":"zi"},"便宜":{"宜":"yi"},"衣服":{"服":"fu"},"时候":{"候":"hou"},"觉得":{"得":"de"},"一点儿":{"一":"yì","儿":null},"一下":{"一":"yí"},"这个":{"个":"ge"},"先生":{"生":"sheng"},"不要":{"不":"bú"},"哪个":{"个":"ge"},"面条儿":{"儿":null},"哪儿":{"儿":null},"这儿":{"儿":null},"有点儿":{"儿":null},"好玩儿":{"儿":null}};
function soundCardReadings(card){
 const host=card.wordComponent&&soundHostReadings[card.exampleWord];
 if(host&&Object.prototype.hasOwnProperty.call(host,card.h))return host[card.h]===null?[]:[host[card.h]];
 return soundReadings(card.p);
}
function soundBase(p){return p.normalize('NFD').replace(/[\u0304\u0301\u030c\u0300]/g,'').normalize('NFC')}
function soundTone(p){
 const marks=['\u0304','\u0301','\u030c','\u0300'];
 return marks.findIndex(m=>p.normalize('NFD').includes(m))+1;
}
function soundNear(a,b){
 const x=soundBase(a),y=soundBase(b);
 if(x===y)return true;
 // Restrict near pairs to one common Mandarin initial/final contrast, same tone.
 if(soundTone(a)!==soundTone(b)||!soundTone(a))return false;
 return [['zh','z'],['ch','c'],['sh','s'],['n','l'],['f','h']].some(([m,n])=>
  (x.startsWith(m)&&n+x.slice(m.length)===y)||(y.startsWith(m)&&n+y.slice(m.length)===x))
  ||[['ang','an'],['eng','en'],['ing','in']].some(([m,n])=>
  (x.endsWith(m)&&x.slice(0,-m.length)+n===y)||(y.endsWith(m)&&y.slice(0,-m.length)+n===x));
}
function wordDistractors(card,parts=wordTiles(card)){
 const known=acquired().filter(d=>!d.radical && d.h && !d.legacyAlias);
 const knownByForm=new Map(known.map(d=>[d.h,d]));
 const lengths=new Set(parts.map(h=>h.length));
 const candidates=shuffle([...knownByForm.keys()].filter(h=>!parts.includes(h)&&h!==card.h&&lengths.has(h.length)));
 const readingsByForm=new Map();
 for(const d of hskCards)if(!d.legacyAlias){const entries=readingsByForm.get(d.h)||[];entries.push(...soundCardReadings(d));readingsByForm.set(d.h,entries)}
 const readings=h=>readingsByForm.get(h)||[];
 const targets=parts.flatMap(readings);
 const wordCatalog=new Set(hskCards.filter(d=>d.kind==='word'&&!d.support).map(d=>d.h));
 const offsets=parts.map((_,i)=>parts.slice(0,i).join('').length);
 const scores=new Map(candidates.map(h=>{
  let score=Math.max(confusionRank(h,parts,'word'),structuralDistractorRank(h,parts));
  const candidateReadings=readings(h);
  if(candidateReadings.some(p=>targets.includes(p)))score=Math.max(score,85);
  else if(h.length===1&&candidateReadings.some(p=>targets.some(t=>soundNear(p,t))))score=Math.max(score,75);
  // A real word formed by replacing one tile is an especially plausible alternative.
  if(parts.some((p,i)=>p.length===h.length&&wordCatalog.has(card.h.slice(0,offsets[i])+h+card.h.slice(offsets[i]+p.length))))score=Math.max(score,110);
  return [h,score];
 }));
 return candidates.sort((a,b)=>scores.get(b)-scores.get(a)).slice(0,3);
}
function newWord(){selected=[];const d=activeWords[wordIndex],parts=wordTiles(d);tiles=shuffle([...parts,...wordDistractors(d,parts)].map(h=>({text:h,d,done:false})));paintWordPrompt();render()}
function wordContext(d){
 const contexts={'听见':'外面太吵，我没＿你的话。','汉语':'她会说＿。','汉字':'这个＿怎么写？','中学':'小学毕业以后，我上＿。','小学':'弟弟六岁了，今年上＿一年级。','男朋友':'她说：“他是我的＿。”','女朋友':'他说：“她是我的＿。”'};
 return contexts[d.h] || '';
}
function paintWordPrompt(){const d=activeWords[Math.min(wordIndex,activeWords.length-1)];if(!d)return;$('#prompt').innerHTML=`${art(d,'prompt-art')}<div><small>GHÉP ${d.h.length} CHỮ</small><strong>${escapeText(quizMeaning(d))}</strong>${wordContext(d)?'<span lang="zh-CN">'+wordContext(d)+'</span>':''}<span id="answer" class="answer-slots"></span></div>`;}
let quickPopupTimer;
let quickTouch = null;
const quickPanel = $('.last-match');
quickPanel.addEventListener('touchstart', e => {
 quickTouch = quickPopupTimer !== undefined && e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
quickPanel.addEventListener('touchcancel', () => { quickTouch = null; });
function quickSwipeDistance(touch) {
 if (!quickTouch || !touch || touch.identifier !== quickTouch.identifier) return 0;
 const dx = Math.abs(touch.clientX - quickTouch.clientX);
 const up = quickTouch.clientY - touch.clientY;
 return dx > Math.abs(up) * 1.4 ? dx : up;
}
quickPanel.addEventListener('touchmove', e => {
 if (e.touches.length !== 1) quickTouch = null;
 if (e.cancelable && quickSwipeDistance(e.touches[0]) > 8) e.preventDefault();
}, {passive:false});
quickPanel.addEventListener('touchend', e => {
 const distance = quickSwipeDistance(e.changedTouches[0]);
 quickTouch = null;
 if (distance < 40) return;
 if (e.cancelable) e.preventDefault();
 dismissQuickPopup();
}, {passive:false});
function dismissQuickPopup() {
 quickTouch = null;
 if (quickPopupTimer !== undefined) clearTimeout(quickPopupTimer);
 quickPopupTimer = undefined;
 $('.last-match').classList.remove('popup-visible');
}
function showQuickPopup() {
 if (!window.matchMedia?.('(max-width: 680px)').matches) return;
 dismissQuickPopup();
 $('.last-match').classList.add('popup-visible');
 quickPopupTimer = setTimeout(dismissQuickPopup, 5000);
}
function updateQuick(d,pair,notify=true){$('.last-match').hidden=false;d=currentCardContext(d);if(pair)pair=pair.map(currentCardContext);if(notify)showQuickPopup();$('#quickcard').innerHTML=`<div class="quick-content" style="background:${d.bg}"><button id="quickdetail" class="quick-card-open" aria-label="Xem cấu tạo ${(pair||[d]).map(x=>x.h).join(' · ')}"><span class="quick-points">${matchRewardLabel(pair||[d])}</span><div class="quick-art ${pair?'pair':''}">${(pair||[d]).map(x=>art(x)).join('')}</div><strong class="quick-hanzi" lang="zh-CN">${(pair||[d]).map(x=>x.h+(radicalVariants(x).length?' <span class="quick-variants">'+radicalVariants(x).join(' ')+'</span>':'')).join(' · ')}</strong><span class="quick-pinyin">${(pair||[d]).map(x=>x.p).join(' · ')}</span><p>${(pair||[d]).map(x=>x.m).join(' · ')}</p><span class="quick-open-label">Xem cấu tạo →</span></button><div class="quick-actions"><button id="quicklisten">Nghe</button></div></div>`;$('#quicklisten').hidden=!!d.componentOnly;$('#quicklisten').onclick=e=>speakCards(pair||[d],e.currentTarget);$('#quickdetail').onclick=()=>{if(typeof currentView!=='undefined'&&currentView==='play'){if(queuedTransition?.kind==='match')settleTransition();if($('#detail').open)return;if(mode===4&&assemblyRevealed&&cardId(assemblyCard(assemblyWords[assemblyIndex]))===cardId(d)){continueAssembly();return}if(pendingMatchPreview&&cardId(pendingMatchPreview.d)===cardId(d)){showMatchedDetail(d,pair,true);return}}showDetail(d,pair)}}
function showDetail(d,pair=null){if(d.componentOnly){$('#detail').style.setProperty('--detail-tint',d.bg||'#efe6d2');$('#detailbody').innerHTML='<div class="study-top"><span class="study-level">THÀNH PHẦN CHỮ</span></div><div class="study-summary"><div class="summary-copy"><div class="summary-name"><b class="study-hanzi" lang="zh-CN">'+escapeText(d.h)+'</b></div><h2>Nhận diện hình dạng</h2><p>Thành phần này được luyện để ráp chữ, không phải một thẻ từ mới.</p><p>Gặp trong: '+escapeText(assemblyShapeExamples(d.h).join(' · '))+'</p></div></div>';$('#detail').showModal();$('#detailbody').scrollTop=0;$('#detail').scrollTop=0;return}d=canonical(cardId(d))||d;$('#detail').style.setProperty('--detail-tint',d.bg||'#efe6d2');$('#detailbody').innerHTML=studyHeader(d,pair)+renderLesson(d,pair);$('#listen').onclick=e=>speakCards(pair||[d],e.currentTarget);bindExampleAudio($('#detail'));bindComponentSounds();$('#detail').showModal();$('#detailbody').scrollTop=0;$('#detail').scrollTop=0}
function finish(){if(practice)practiceDone[stage]=true;else if(stage>=0)progress.completed[stage]=true;persist();renderPath();$('#complete-title').textContent=stage>=0?stages[stage].name:'Lượt ôn tập';$('#roundcards').innerHTML=roundHits.map(d=>`<button data-roundcard="${d.h}"><span lang="zh-CN">${d.h}</span><small lang="zh-Latn">${d.p}</small></button>`).join('');document.querySelectorAll('[data-roundcard]').forEach(b=>b.onclick=()=>showDetail(roundHits.find(d=>d.h===b.dataset.roundcard)||canonical(b.dataset.roundcard)));$('#nextstage').textContent=stage>=0&&stage<stages.length-1?'Vòng tiếp theo →':practice?'Kết thúc luyện tập':'Ôn thẻ cần luyện';$('#board').hidden=true;$('#prompt').hidden=true;$('#round-actions').hidden=false;$('#status').textContent='Đã hoàn thành lượt.'}
let gardenCatalogCount=null,gardenPileView=null;
function updateGarden(){
 const cards=groupedCollectionCards(acquired()),n=cards.length;
 if(gardenCatalogCount===null)gardenCatalogCount=groupedCollectionCards(allData).length;
 $('#saved').textContent=n;$('#garden-count').textContent=n+' / '+gardenCatalogCount;
 $('#garden-caption').textContent=n?'Thêm một thẻ sau mỗi chữ mới ghép đúng.':'Ghép đúng để nhận thẻ đầu tiên.';
 $('#garden').style.setProperty('--growth',Math.min(n,18));
 const pile=$('#cardpile');
 if(!pile.getClientRects||pile.getClientRects().length){
  const markup=n?cards.map((d,i)=>{const col=i%6,row=Math.floor(i/6);return `<span class="pile-card" style="--x:${16+col*34+(row%2)*8}px;--y:${30+row*29}px;--r:${((i*17)%29)-14}deg;--z:${i};--card-color:${d.bg||'#fae4e7'}">${art(d)}<b>${d.h}</b></span>`}).join(''):'<span class="pile-empty">字</span>';
  if(gardenPileView?.node!==pile||gardenPileView.markup!==markup||!pile.firstChild){pile.innerHTML=markup;gardenPileView={node:pile,markup};}
 }else{if(pile.firstChild)pile.replaceChildren();gardenPileView=null;}
 const counts={new:0,learning:0,known:0};
 for(const card of cards)counts[mastery(card)]++;
 for(const [key,count] of Object.entries(counts))$('#'+key+'-count').textContent=count;
}
const collectionCategories=[
 ['time','Thời gian','Xanh dương nhạt','#dceef8'],['people','Người & đại từ','Đỏ / hồng','#f4b6c3'],['verb','Động từ','Vàng','#f8e7ad'],['noun','Danh từ & địa điểm','Hồng nhạt','#fae4e7'],['number','Số từ','Xanh lá đậm','#317455'],['measure','Lượng từ','Xanh lá nhạt','#dcebbd'],['adjective','Tính từ & trạng thái','Tím','#ddd0f0'],['grammar','Ngữ pháp & hư từ','Xám','#dededc']
];
const collectionCategoryOptions=[['all','Tất cả loại từ'],...collectionCategories];
function categoryLabel(label,hex){
 return `${hex?`<i class="category-swatch" style="--swatch:${hex}" aria-hidden="true"></i>`:''}<span class="category-label">${label}</span>`;
}
let collectionQuery='',collectionCategory='all',collectionType='all',collectionRadical='all',collectionSort='newest',collectionScroll=0;
function cardType(d){if(d.kind)return d.kind;return roots.some(x=>x.h===d.h)?'radical':d.h.length===1?'character':'word'}
function cardCategory(d){if(d.category)return d.category;if(d.wordComponent&&!d.pos)return '';const p=d.pos||'';if(/đại từ|tên người/i.test(p))return 'people';if(/động từ/i.test(p))return 'verb';if(/số từ/i.test(p))return 'number';if(/lượng từ/i.test(p))return 'measure';if(/tính từ|trạng thái/i.test(p))return 'adjective';if(/thời gian/i.test(p))return 'time';if(/danh từ/i.test(p))return 'noun';return 'grammar'}
function normalizeSearch(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ').trim()}
function collectionMatches(d,omit=''){if(collectionLesson!=='all'&&String(d.firstLesson||d.lesson)!==collectionLesson)return false;const q=normalizeSearch(collectionQuery);return (!q||normalizeSearch([d.h,d.p,d.m,hanziOrigins[d.h]?.[0],wordLessons[d.h]?.traditional].filter(Boolean).join(' ')).includes(q))&&(omit==='status'||bookFilter==='all'||String(d.tier||0)===bookFilter)&&(omit==='category'||collectionCategory==='all'||cardCategory(d)===collectionCategory)&&(collectionType==='all'||cardType(d)===collectionType)&&(collectionRadical==='all'||cardRadical(d)===collectionRadical)}
function openCollection(filter='all'){bookFilter=filter;collectionScroll=window.scrollY;renderCollection();$('#book').hidden=false;document.body.classList.add('collection-open');window.scrollTo(0,0);focusForKeyboard($('#closebook'))}
function closeCollection(){if($('#book').hidden)return;$('#book').hidden=true;document.body.classList.remove('collection-open');window.scrollTo(0,collectionScroll);focusForKeyboard($('#notebook'))}
function renderCollection(keepRows=false){
 $('#collectionfilters').innerHTML=`<div class="archive-search"><label for="cardsearch">Tìm trong hộp thẻ</label><input id="cardsearch" type="search" placeholder="Chữ Hán, pinyin hoặc nghĩa…" autocomplete="off"></div><details class="archive-advanced" ${window.innerWidth>600?'open':''}><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18l-6 7v7l-6 3V11z"/></svg>Bộ lọc</summary><div class="archive-selects"><div class="archive-picker-field"><span id="category-label">Loại từ · màu thẻ</span><details id="category-picker"><summary aria-labelledby="category-label category-value"><span id="category-value"></span></summary><div class="archive-picker-dropdown archive-category-dropdown" role="group" aria-label="Các loại từ">${collectionCategoryOptions.map(([id,label,color,hex])=>`<button type="button" data-category="${id}" aria-label="${color?label+' — '+color:label}">${categoryLabel(label,hex)}<span class="category-count"></span></button>`).join('')}</div></details></div><label>Loại thẻ<select id="cardtype"><option value="all">Tất cả loại thẻ</option><option value="radical">Bộ thủ</option><option value="character">Chữ đơn</option><option value="word">Từ ghép</option></select></label><div class="archive-picker-field"><span id="radical-label">Bộ thủ của chữ</span><details id="radical-picker"><summary aria-labelledby="radical-label radical-value"><span id="radical-value"></span></summary><div class="archive-picker-dropdown"><input id="radical-search" type="search" aria-label="Tìm bộ thủ" placeholder="Tìm bộ thủ…" autocomplete="off"><div id="radical-options" role="group" aria-label="Các bộ thủ"></div><p id="radical-empty" role="status" hidden>Không tìm thấy bộ thủ.</p></div></details></div><label>Bài học<select id="cardlesson"><option value="all">Tất cả bài</option>${hskLessons.map(l=>`<option value="${l.id}">Bài ${l.id} · ${l.name}</option>`).join('')}</select></label></div></details><div class="archive-status" role="group" aria-label="Lọc theo cấp thẻ">${[0,1,2,3].map(id=>`<button data-filter="${id}">Cấp ${id+1} <span></span></button>`).join('')}</div>`;
 $('#cardlesson').value=collectionLesson;$('#cardlesson').onchange=e=>{collectionLesson=e.target.value;renderCollectionResults()};$('#cardsearch').value=collectionQuery;$('#cardtype').value=collectionType;bindCollectionRadicals();$('#cardsort').value=collectionSort;
 $('#cardsearch').oninput=e=>{collectionQuery=e.target.value;renderCollectionResults()};
 $('#cardtype').onchange=e=>{collectionType=e.target.value;renderCollectionResults()};$('#cardsort').onchange=e=>{collectionSort=e.target.value;renderCollectionResults()};
 const categoryPicker=$('#category-picker');
 bindCollectionPicker(categoryPicker);
 const categorySummary=categoryPicker.querySelector('summary');
 document.querySelectorAll('#category-picker button[data-category]').forEach(button=>button.onclick=()=>{
  collectionCategory=button.dataset.category;
  categoryPicker.open=false;
  renderCollectionResults();
  focusForKeyboard(categorySummary);
 });
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{bookFilter=bookFilter===b.dataset.filter?'all':b.dataset.filter;renderCollectionResults()});$('#clearfilters').onclick=clearCollectionFilters;renderCollectionResults(keepRows);
}
function bindCollectionRadicals(){
 const picker=$('#radical-picker');
 const summary=picker.querySelector('summary');
 const search=$('#radical-search');
 const options=$('#radical-options');
 const radicals=new Map([['all','Tất cả bộ']]);
 for(const [hanzi,data] of Object.entries(radicalMeta)) radicals.set(hanzi,`${hanzi} · ${radicalInfo[hanzi]?.[0]||data.name}`);
 for(const [hanzi,[name]] of Object.entries(radicalInfo)) radicals.set(hanzi,`${hanzi} · ${name}`);

 $('#radical-value').textContent=radicals.get(collectionRadical)??radicals.get('all');
 for(const [value,label] of radicals){
  const option=document.createElement('button');
  option.type='button';
  option.textContent=label;
  option.setAttribute('aria-pressed',String(value===collectionRadical));
  option.onclick=()=>{
   options.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
   option.setAttribute('aria-pressed','true');
   collectionRadical=value;
   $('#radical-value').textContent=label;
   picker.open=false;
   focusForKeyboard(summary);
   renderCollectionResults();
  };
  options.append(option);
 }

 const filterOptions=()=>{
  const query=normalizeSearch(search.value);
  let visible=0;
  for(const option of options.children){
   option.hidden=!normalizeSearch(option.textContent).includes(query);
   if(!option.hidden) visible++;
  }
  $('#radical-empty').hidden=visible>0;
 };
 search.oninput=filterOptions;
 summary.onclick=()=>{
  if(picker.open) return;
  search.value='';
  filterOptions();
  options.scrollTop=0;
 };
 bindCollectionPicker(picker);
}
function bindCollectionPicker(picker){
 picker.onkeydown=event=>{
  if(event.key==='Escape'&&picker.open){
   event.preventDefault();
   picker.open=false;
   focusForKeyboard(picker.querySelector('summary'));
  }
 };
}
document.addEventListener('click',event=>{
 for(const id of ['#category-picker','#radical-picker']){
  const picker=$(id);
  if(picker?.open&&!picker.contains(event.target)) picker.open=false;
 }
});
function clearCollectionFilters(){
 const filtersOpen=$('.archive-advanced').open;
 collectionLesson='all';
 collectionQuery='';
 collectionCategory=collectionType=collectionRadical=bookFilter='all';
 renderCollection();
 $('.archive-advanced').open=filtersOpen;
}
const collectionPageRows = 7;
let collectionRows = collectionPageRows;
let renderedColumns = 0;
const collectionGrid = $('#booklist');
const collectionMore = $('#collection-more');
function collectionColumns() {
 return Number(getComputedStyle(collectionGrid).getPropertyValue('--archive-columns'));
}
collectionMore.onclick = () => {
 const previousCount = collectionGrid.childElementCount;
 collectionRows += collectionPageRows;
 renderCollectionResults(true);
 focusForKeyboard(collectionGrid.children[previousCount]);
};
new ResizeObserver(() => {
 if (collectionGrid.clientWidth && renderedColumns !== collectionColumns()) renderCollectionResults(true);
}).observe(collectionGrid);
// One visible vocabulary card per written word. Keep radical study cards separate.
// Filter individual contexts first, so every lesson/meaning remains discoverable.
function groupedCollectionCards(cards){
 const groups=new Map();
 for(const d of cards){
  const key=(d.radical||cardType(d)==='radical'?'radical:':'word:')+d.h.normalize('NFC');
  const old=groups.get(key);
  if(!old || (old.support&&!d.support) || (!!old.support===!!d.support&&(d.tier||0)<(old.tier||0)))groups.set(key,d);
 }
 return [...groups.values()];
}
function sortCollectionCards(cards, mode) {
 const byPinyin = mode === 'pinyin' || mode === 'pinyin-desc';
 cards.sort((a, b) => byPinyin
  ? normalizeSearch(a.p || '').localeCompare(normalizeSearch(b.p || ''), 'en')
  : (a.collectedAt || 0) - (b.collectedAt || 0));
 if (mode === 'newest' || mode === 'pinyin-desc') cards.reverse();
}
function renderCollectionResults(keepRows = false){
 if (!keepRows) collectionRows = collectionPageRows;
 renderedColumns = collectionColumns();
$('#collection-today').innerHTML=dailyRewards();$('#collectionrules').innerHTML=collectionRules();const cards=acquired().map(d=>currentCardContext(d.hsk?({...canonical(cardId(d)),...d}):d));const grouped=groupedCollectionCards(cards);const visible=groupedCollectionCards(cards.filter(d=>collectionMatches(d)));sortCollectionCards(visible, collectionSort);

 const [,label,,hex]=collectionCategoryOptions.find(([id])=>id===collectionCategory)||collectionCategoryOptions[0];
 const categoryValue=$('#category-value');
 if(categoryValue) categoryValue.innerHTML=categoryLabel(label,hex);
 const categoryCards=cards.filter(card=>collectionMatches(card,'category'));
 document.querySelectorAll('#category-picker button[data-category]').forEach(button=>{
  const id=button.dataset.category;
  button.setAttribute('aria-pressed',String(collectionCategory===id));
  const matching=id==='all'?categoryCards:categoryCards.filter(card=>cardCategory(card)===id);
  button.querySelector('.category-count').textContent=groupedCollectionCards(matching).length;
 });
 document.querySelectorAll('[data-filter]').forEach(b=>{const k=b.dataset.filter;b.setAttribute('aria-pressed',String(bookFilter===k));b.querySelector('span').textContent=groupedCollectionCards(cards.filter(d=>collectionMatches(d,'status')&&String(d.tier||0)===k)).length});
 $('#collectioncount').textContent=`${visible.length} / ${grouped.length} thẻ`;$('#archive-total').textContent=grouped.length+' THẺ ĐÃ THU THẬP';$('#clearfilters').disabled=!(collectionLesson!=='all'||collectionQuery||collectionCategory!=='all'||collectionType!=='all'||collectionRadical!=='all'||bookFilter!=='all');
 const limit = collectionRows * renderedColumns;
 collectionMore.hidden = visible.length <= limit;
 collectionGrid.innerHTML=visible.slice(0, limit).map(d=>`<button class="collection-card archive-card tier-${d.tier||0}" data-card="${cardId(d)}" style="--card-tint:${d.bg||'#fae4e7'}">${tierOrnaments(d)}${art(d)}<span class="archive-reading"><b>${d.h}</b> <span>${d.p}</span></span><small>${d.m}</small>${d.pos?`<span class="card-pos" data-category="${d.category||''}">${d.pos}</span>`:''}<em class="tier-caption">${tierCaption(d)}</em></button>`).join('')||`<div class="archive-empty"><h3>${cards.length?'Không có thẻ khớp bộ lọc':'Hộp thẻ còn trống'}</h3><p>${cards.length?'Thử đổi bộ lọc hoặc tìm bằng từ khác.':'Chơi một màn để thu thập những thẻ đầu tiên.'}</p>${cards.length?`<button type="button" id="emptyclear" class="archive-icon-control" aria-label="Xóa bộ lọc" title="Xóa bộ lọc">${$('#clearfilters').innerHTML}</button>`:''}</div>`;
 $('#emptyclear')?.addEventListener('click',clearCollectionFilters);document.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>showDetail(visible.find(d=>cardId(d)===b.dataset.card)||canonical(b.dataset.card)));
}
function needsReview(){if(typeof SRS_ACTIVE!=='undefined'&&SRS_ACTIVE)return acquired().filter(d=>canonical(cardId(d))&&(srsCardStatus(d).due<=Date.now()||srsHasMistake(d))).sort((a,b)=>srsCardStatus(a).due-srsCardStatus(b).due).map(d=>reviewCardFor(cardId(d)));return acquired().filter(d=>canonical(cardId(d))&&(!d.nextReviewAt||d.nextReviewAt<=Date.now()||d.needsReview)).sort((a,b)=>(a.nextReviewAt||0)-(b.nextReviewAt||0)).map(d=>reviewCardFor(cardId(d)))}
function practiceFamilies(){return reviewFamilyPool(familyData,new Set(reviewPool.map(cardId)))}
function practiceCount(i){return i===0?reviewPool.length:i===1?(progress.structureMode==='assemble'?assemblyData.filter(x=>reviewPool.some(d=>d.h===x.h)).length:practiceFamilies().length/2):words.filter(d=>reviewPool.some(x=>x.h===d.h)).length}
function renderPractice(){document.body.classList.toggle('practice-mode',practice);$('#practicebar').hidden=!practice;$('#enterpractice').hidden=practice;$('#journeylabel').textContent=practice?'LUYỆN TẬP':'LỘ TRÌNH';$('#journeytitle').textContent=practice?'Ôn chữ cần luyện':'Luyện nhớ chữ Hán';if(practice){$('#practicecount').textContent=reviewPool.length+' thẻ cần ôn · 3 vòng';$('#instruction').textContent+=mode===2?' Các cặp có chữ cần ôn; chữ cùng bộ được giữ để ghép.':''}}
function emptyPractice(){tiles=[];render();$('#board').innerHTML='<div class="practice-empty"><h3>Chưa có cặp phù hợp trong phạm vi đang chọn</h3><p>Chọn kiểu chơi khác hoặc trộn thêm bài đã mở.</p></div>';$('#status').textContent='';$('#hint').disabled=true}
function startReview(){if(!practice)returnStage=stage;practice=true;practiceDone={};reviewPool=needsReview();closeCollection();hideRoundResults();startStage(0)}
function exitPractice(){practice=false;reviewPool=null;practiceDone={};closeCollection();startStage(returnStage)}
$('#enterpractice').onclick=startReview;$('#exitpractice').onclick=exitPractice;

$('#hint').onclick=()=>{if(mode===4){hintAssembly();return}if(locked||hints<=0||matched===total())return;hints--;let ids=[];if(mode===3){const need=wordTiles(activeWords[wordIndex])[selected.length];ids=[tiles.findIndex((t,i)=>!selected.includes(i)&&t.text===need)]}else{const a=selected.length?selected[0]:tiles.findIndex(t=>!t.done);if(a<0)return;ids=[a,tiles.findIndex((t,i)=>i!==a&&!t.done&&matchingTiles(t,tiles[a]))]}const epoch=round;ids=ids.filter(i=>i>=0);if(mode===3&&ids.length&&typeof srsCaptureWordFailure==='function'){roundHinted.add(activeWords[wordIndex].h);srsCaptureWordFailure(activeWords[wordIndex],true)}const hintedChars=new Set();ids.forEach(i=>{roundHinted.add(tiles[i].d.h);if(!hintedChars.has(tiles[i].d.h)){if (!isHiddenMemoryBoard()) record(tiles[i].d,false,true);hintedChars.add(tiles[i].d.h)}const el=document.querySelector(`[data-i="${i}"]`);el.classList.add('hinted');if(variant==='memory'){el.querySelector('.tile-face').innerHTML=tiles[i].image?art(tiles[i].d,'tile-art'):tileTextFace(tiles[i].text);el.classList.toggle('long-text',!tiles[i].image&&tiles[i].text.length>1);el.setAttribute('aria-label',visibleTileLabel(tiles[i]));el.setAttribute('lang',visibleTileLang(tiles[i]))}});updateHUD();$('#status').textContent='Gợi ý đang sáng · cặp này cần ôn lại.';if(typeof savePlayState==='function')savePlayState();setTimeout(()=>{if(epoch===round&&!locked)render()},1500)};

let roundResultsReturnY=0;
function showRoundResults(){
 const panel=$('#complete');
 if(panel.open || $('#detail').open)return;
 dismissQuickPopup();
 roundResultsReturnY=window.scrollY||0;
 panel.open=true;
 playCompletionCue();
 $('#playpage').hidden=true;
 window.scrollTo(0,0);
 const heading=$('#complete-title');
 heading.setAttribute?.('tabindex','-1');
 focusForKeyboard(heading);
}
function hideRoundResults(){
 const panel=$('#complete');
 if(!panel.open)return;
 panel.open=false;
 $('#playpage').hidden=false;
 window.scrollTo(0,roundResultsReturnY);
}
$('#show-results').onclick=()=>showRoundResults();
$('#autodetail').onchange=()=>{progress.autoDetail=$('#autodetail').checked;persist()};$('#detail').addEventListener('close',()=>{if(pendingFinish===round&&!$('#detail').open){pendingFinish=0;finish()}});$('#restart').onclick=init;$('#sound').checked=progress.sound!==false;$('#sound').onchange=()=>{progress.sound=$('#sound').checked;if(!progress.sound){stopGameSounds()}persist()};$('#continue').onclick=()=>$('#detail').close();$('#notebook').onclick=()=>openCollection();$('#garden').onclick=()=>openCollection();$('#closebook').onclick=()=>closeCollection();$('#closecomplete').onclick=()=>hideRoundResults();$('#replaycomplete').onclick=init;$('#nextstage').onclick=()=>stage>=0&&stage<stages.length-1?startStage(stage+1):practice?exitPractice():startReview();
const assemblyData=[{h:'河',parts:['氵','可'],layout:'horizontal'},{h:'海',parts:['氵','每'],layout:'horizontal'},{h:'林',parts:['木','木'],layout:'horizontal'},{h:'森',parts:['木','林'],layout:'vertical'},{h:'喝',parts:['口','曷'],layout:'horizontal'}];
let assemblyWords=[],assemblyIndex=0,assemblyPieces=[],assemblySlots=[],chosenPiece=null,assemblyRevealed=false;
function renderModeControls(){
 const choices=stage===0?[['radicals','Bộ thủ'],['vocabulary','Từ vựng']]:stage===1?[['family','Tìm cùng bộ'],['assemble','Ráp thành chữ']]:[];
 const current=stage===0?(progress.faceCategory||'radicals'):(progress.structureMode||'family');
 $('#gamechoices').hidden=!choices.length;$('#gamechoices').innerHTML=choices.map(([k,t])=>`<button data-gamechoice="${k}" aria-pressed="${k===current}">${t}</button>`).join('');
 document.querySelectorAll('[data-gamechoice]').forEach(b=>b.onclick=()=>{lessonPage=0;if(stage===0)progress.faceCategory=b.dataset.gamechoice;else progress.structureMode=b.dataset.gamechoice;mode=selectedMode(stage);persist();init()});
 if(stage===1)$('#instruction').textContent=mode===4?'Chọn thành phần, rồi chạm vào vị trí để tạo chữ. Có thể kéo và thả.':'Ghép hai chữ có chung bộ thủ.';
}
function assemblyCard(task){
 const entry=lessonCardContexts.get(lessonCardContextKey(task));
 if(entry)return entry;
 if(task.senseId)return cardFor(task.senseId)||task;
 return reviewPool?.find(card=>card.h===task.h)
  || hskCards.find(card=>card.h===task.h&&card.lesson===lessonState.current)
  || canonical(task.h)||task;
}
function initAssembly(){assemblyIndex=0;assemblyWords=lessonChunk('assembly');tiles=[];if(!assemblyWords.length){emptyPractice();return}newAssembly()}
const similarAssemblyForms=['日目曰','土士','木本禾','口囗','人大入','刀力','山凵','己已巳','月肉','彳亻','冖宀','冰水','手毛'];
function assemblyDistractors(task){
 const family=h=>radicalByForm.get(h)||h;
 const excluded=new Set([task.h,...task.parts].map(family));
 const learned=acquired();
 const knownRadicals=new Set(learned.filter(card=>card.radical).map(card=>family(card.h)));
 const componentGlyphs=new Set(lessonPath(hskLessons.map(l=>l.id)).tasks.flatMap(t=>t.parts));
 const knownChars=new Set(learned.filter(card=>!card.radical && componentGlyphs.has(card.h)).map(card=>card.h));
 const groups=typeof usageGroups==='undefined'?[]:usageGroups.filter(g=>g.kind==='shape');
 const eligible=h=>!excluded.has(family(h))&&!singleStrokeAssemblyForms.has(h)&&radicalInfo[family(h)]?.[1]!==1&&
  (knownRadicals.has(family(h))||knownChars.has(h));
 // Include the actual variant from a shape group when its base radical is already learned.
 const nearForms=groups.filter(g=>g.words.some(w=>task.parts.some(part=>w.h===part||family(w.h)===family(part))))
  .flatMap(g=>g.words.map(w=>w.h));
 const candidates=shuffle([...new Set([...knownRadicals,...knownChars,...nearForms])]).filter(eligible);
 const scores=new Map(candidates.map(h=>{
  const direct=groups.some(g=>g.words.some(w=>w.h===h)&&task.parts.some(part=>g.words.some(w=>w.h===part)));
  const legacy=similarAssemblyForms.some(group=>group.includes(h)&&task.parts.some(part=>group.includes(part)));
  return [h,confusionRank(h,task.parts,'assembly')+(direct?10:0)+(legacy?1:0)+structuralDistractorRank(h,task.parts)/100];
 }));
 const result=[];
 for(const h of candidates.sort((a,b)=>scores.get(b)-scores.get(a))){
  if(excluded.has(family(h)))continue;
  result.push(h);excluded.add(family(h));
  if(result.length+task.parts.length>=12)break;
 }
 return result;
}
function newAssembly(){
 assemblyRevealed=false;chosenPiece=null;
 const task=assemblyWords[assemblyIndex];
 assemblySlots=task.parts.map(()=>null);
 assemblyPieces=shuffle([...task.parts,...assemblyDistractors(task)].map((h,id)=>({h,id})));
 $('#status').textContent='Chọn thành phần để ráp chữ.';
 renderAssembly();
}
function assemblyCorrection(task,selected){
 const remaining=[...task.parts];
 for(const h of selected){
  const i=remaining.indexOf(h);
  if(i<0)return task.parts.includes(h)
   ? `Mảnh ${h} bị dùng thừa. Chạm vào ô để chọn lại.`
   : `Mảnh ${h} chưa phù hợp với chữ này. Chạm vào ô để chọn lại.`;
  remaining.splice(i,1);
 }
 const wrong=selected.findIndex((h,i)=>h!==task.parts[i]);
 const labels=task.slotLabels||(task.layout==='vertical'?['trên','dưới']:['trái','phải']);
 return `Đủ mảnh rồi. Xem lại vị trí ${(labels[wrong]||String(wrong+1)).toLowerCase()}.`;
}
// FLIP the actual glyphs from their last placed positions into the solved layout.
function animateAssemblyReveal(board, positions){
 if(!positions.length)return;
 const glyphs=board.querySelectorAll('.assembly-solved-slot .part-identity b');
 glyphs.forEach((glyph,i)=>{
  const before=positions[i],after=glyph.getBoundingClientRect();
  if(!before||!after.width||!after.height||typeof glyph.animate!=='function')return;
  const x=before.left+before.width/2-after.left-after.width/2;
  const y=before.top+before.height/2-after.top-after.height/2;
  const scale=Math.max(.5,Math.min(2,before.height/after.height));
  glyph.animate([{transform:'translate('+x+'px,'+y+'px) scale('+scale+')'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.75,.25,1)'});
 });
 board.querySelectorAll('.assembly-result > header, .assembly-solved-slot small, .assembly-solved-slot .part-role, .assembly-solved-slot .part-pinyin, .assembly-solved-slot p, .assembly-solved-slot .component-listen, .assembly-result > .structure-note, #nextassembly').forEach(el=>{
  el.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220,delay:90,easing:'ease-out',fill:'backwards'});
 });
}
let paintedAssembly=null;
function updateAssemblyControls(view,labels){
 view.slots.forEach(slot=>{
  const i=Number(slot.dataset.slot),id=assemblySlots[i],filled=id!==null,part=filled?assemblyPieces.find(p=>p.id===id):null;
  slot.classList.toggle('filled',filled);
  const label='Vị trí '+labels[i].toLowerCase()+(filled?': '+part.h:'');
  if(slot.getAttribute('aria-label')!==label)slot.setAttribute('aria-label',label);
  const glyph=slot.querySelector('b'),value=filled?part.h:'＋';
  if(glyph.textContent!==value)glyph.textContent=value;
 });
 view.pieces.forEach(piece=>{
  const id=Number(piece.dataset.piece),disabled=assemblySlots.includes(id)||locked,pressed=String(chosenPiece===id);
  if(piece.disabled!==disabled)piece.disabled=disabled;
  if(piece.getAttribute('aria-pressed')!==pressed)piece.setAttribute('aria-pressed',pressed);
 });
 const note=chosenPiece!==null?'Chạm vào ô cần đặt thành phần.':'Chọn một thành phần bên dưới.';
 if(view.help.textContent!==note)view.help.textContent=note;
 const disabled=assemblySlots.includes(null)||locked;
 if(view.check.disabled!==disabled)view.check.disabled=disabled;
}
function renderAssembly(){
 updateHUD();const board=$('#board');board.classList.remove('word-board','image-board');board.classList.add('assembly-board');
 if(!assemblyWords.length){paintedAssembly=null;return;}
 const task=assemblyWords[assemblyIndex],labels=task.slotLabels||(task.layout==='vertical'?['Trên','Dưới']:['Trái','Phải']);
 const view=paintedAssembly;
 const reuse=!assemblyRevealed&&view?.task===task&&view.source===assemblyPieces&&view.board===board&&
  view.slots.length===assemblySlots.length&&view.pieces.length===assemblyPieces.length&&board.contains?.(view.check)&&board.contains(view.help)&&
  [...view.slots,...view.pieces].every(node=>board.contains(node));
 if(reuse){updateAssemblyControls(view,labels);return;}
 paintedAssembly=null;
 const d=assemblyCard(task);prepareRecording(d);
 $('#prompt').innerHTML=`<div class="assembly-prompt"><small>RÁP CHỮ ${assemblyIndex+1} / ${assemblyWords.length}</small><strong>${escapeText(assemblyRevealed?d.m:quizMeaning(d))}</strong><span>${escapeText(d.p)}</span></div>`;
 if(assemblyRevealed){
  // A restored answer has no source positions and must not replay the reveal.
  const positions=!prefersReducedMotion()&&!hydrating?[...board.querySelectorAll('.assembly-slot.filled b')].map(el=>el.getBoundingClientRect()):[];
  board.innerHTML=assemblyResultHTML(task,d);
  bindComponentSounds(board);
  $('#nextassembly').onclick=continueAssembly;
  if(positions.length===task.parts.length && board.querySelectorAll('.assembly-solved-slot .part-identity b').length===positions.length)animateAssemblyReveal(board,positions);
  if(!hydrating)focusForKeyboard($('#nextassembly'));
  return;
 }
 board.innerHTML=`<div class="assembly-target ${task.layout}" role="group" aria-label="Vị trí thành phần">${assemblySlotLayout(task,assemblySlots.map((id,i)=>`<button class="assembly-slot ${id!==null?'filled':''}" data-slot="${i}" aria-label="Vị trí ${labels[i].toLowerCase()}${id!==null?': '+assemblyPieces.find(p=>p.id===id).h:''}"><small>${labels[i]}</small><b lang="zh-CN">${id!==null?assemblyGlyphHTML(assemblyPieces.find(p=>p.id===id).h):'＋'}</b></button>`))}</div><p class="assembly-help">${chosenPiece!==null?'Chạm vào ô cần đặt thành phần.':'Chọn một thành phần bên dưới.'}</p><div class="assembly-pieces">${assemblyPieces.map(p=>`<button draggable="true" data-piece="${p.id}" ${assemblySlots.includes(p.id)||locked?'disabled':''} aria-pressed="${chosenPiece===p.id}" aria-label="Thành phần ${p.h}">${assemblyGlyphHTML(p.h)}</button>`).join('')}</div><button id="checkassembly" class="primary" ${assemblySlots.includes(null)||locked?'disabled':''}>Kiểm tra</button>`;
 const slots=[...board.querySelectorAll('[data-slot]')],pieces=[...board.querySelectorAll('[data-piece]')];
 paintedAssembly={board,task,source:assemblyPieces,slots,pieces,help:board.querySelector('.assembly-help'),check:$('#checkassembly')};
 // Bind the existing controls once, rather than replacing focus and DOM on every tap.
 pieces.forEach(b=>{b.onclick=()=>{
  if(locked||b.disabled)return;
  chosenPiece=chosenPiece===+b.dataset.piece?null:+b.dataset.piece;gameTone('select');renderAssembly();
  if(chosenPiece!==null){const empty=assemblySlots.indexOf(null);focusForKeyboard(document.querySelector('#board [data-slot="'+Math.max(0,empty)+'"]'));}
 };b.ondragstart=e=>{if(locked||b.disabled)return;chosenPiece=+b.dataset.piece;e.dataTransfer.setData('text/plain',b.dataset.piece)}});
 slots.forEach(b=>{b.onclick=()=>placeAssembly(+b.dataset.slot);b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));if(assemblyPieces.some(p=>p.id===id)&&!assemblySlots.includes(id)){chosenPiece=id;placeAssembly(+b.dataset.slot)}}});
 $('#checkassembly').onclick=checkAssembly;
}
function placeAssembly(i){
 if(locked||!Number.isInteger(i)||i<0||i>=assemblySlots.length)return;
 const placing=chosenPiece!==null;
 if(chosenPiece===null){
  if(assemblySlots[i]===null)return;
  assemblySlots[i]=null;gameTone('select');
 }else{
  if(!assemblyPieces.some(p=>p.id===chosenPiece)||assemblySlots.includes(chosenPiece))return;
  assemblySlots[i]=chosenPiece;chosenPiece=null;gameTone('place');
 }
 $('#status').textContent=assemblySlots.includes(null)?'Chọn thành phần để ráp chữ.':'Đã đủ mảnh. Chạm Kiểm tra.';
 renderAssembly();
 if(placing)focusForKeyboard(assemblySlots.includes(null)?document.querySelector('#board [data-piece]:not([disabled])'):$('#checkassembly'));
 else focusForKeyboard(document.querySelector('#board [data-slot="'+i+'"]'));
}
function checkAssembly(){if(locked||matched>=total()||assemblySlots.includes(null))return;tries++;const task=assemblyWords[assemblyIndex],d=assemblyCard(task);const ok=assemblySlots.every((id,i)=>assemblyPieces.find(p=>p.id===id).h===task.parts[i]);if(!ok){
 const previousTier=book[cardId(d)]?.tier||0;

 record(d,false);
 const chosen=assemblySlots.map(id=>assemblyPieces.find(piece=>piece.id===id).h);
 rememberAssemblyAttempt(d,[...chosen].sort().join() === [...task.parts].sort().join()?'position':'piece');
 soundEffect(false);
 const current=book[cardId(d)];
 const selection=assemblySlots.map(id=>assemblyPieces.find(piece=>piece.id===id).h);
 $('#status').textContent=assemblyCorrection(task,selection)+(current.tier<previousTier?' Thẻ xuống cấp '+(current.tier+1)+'.':'');
 renderAssembly();
 savePlayState();
 return;
}
 locked=true;assemblyRevealed=true;chosenPiece=null;matched++;const assisted=roundHinted.has(d.h);record(d,true,assisted);rememberAssemblyAttempt(d,assisted?'assisted':'independent');roundHits.push(d);lastMatch={d,pair:null};updateQuick(d,null,false);$('#status').textContent=`Ráp đúng ${d.h} · ${matchRewardLabel([d])}`;
 renderAssembly();soundEffect(true);if(mixerLevels.speech>0)speakCards([d]);
}
function continueAssembly(){
 if(mode!==4||!assemblyRevealed)return;
 const d=assemblyCard(assemblyWords[assemblyIndex]);
 showMatchedDetail(d,null,true);
 if(!$('#detail').open)return;
 assemblyRevealed=false;
 if(matched===total()){
  if($('#detail').open){pendingFinish=round;savePlayState();}else finish();
 }else{assemblyIndex++;locked=false;newAssembly();}
}

function hintAssembly(){if(locked||matched>=total()||hints<=0||!assemblyWords.length)return;hints--;const task=assemblyWords[assemblyIndex],d=assemblyCard(task);roundHinted.add(d.h);record(d,false,true);rememberAssemblyAttempt(d,'assisted');const i=assemblySlots.findIndex((id,j)=>id===null||assemblyPieces.find(p=>p.id===id).h!==task.parts[j]);if(i>=0){const p=assemblyPieces.find(p=>p.h===task.parts[i]&&!assemblySlots.some((id,j)=>j!==i&&id===p.id&&assemblyPieces.find(x=>x.id===id).h===task.parts[j]));assemblySlots=assemblySlots.map(id=>id===p.id?null:id);assemblySlots[i]=p.id}chosenPiece=null;renderAssembly();$('#status').textContent='Đã đặt một thành phần đúng · chữ này cần ôn lại.';if(typeof savePlayState==='function')savePlayState()}

