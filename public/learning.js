const sourceLink=h=>`https://humanum.arts.cuhk.edu.hk/Lexis/lexi-mf/search.php?word=${encodeURIComponent(h)}`;
const familyLessons={
'氵':{
 shared:'河 và 海 cùng có 氵 (dạng viết bên trái của 水), gợi lĩnh vực nghĩa nước.',
 components:[
 {h:'可',p:'kě',meaning:'có thể; được phép',pos:'Động từ năng nguyện',bg:'#f8e7ad',role:'Trong 河: 可 là thành phần gợi âm. 河 = 氵 gợi nghĩa + 可 gợi âm → hình thanh (形声／形聲).',extra:'Riêng chữ 可: chữ cổ có 口 và 丂. Thuyết Văn ghi 丂 cũng gợi âm; ý nghĩa tạo chữ ban đầu còn có cách giải thích khác nhau.'},
 {h:'每',p:'měi',meaning:'mỗi; từng',pos:'Đại từ chỉ định phân phối',bg:'#e7e9e8',role:'Trong 海: 每 là thành phần gợi âm. 海 = 氵 gợi nghĩa + 每 gợi âm → hình thanh (形声／形聲).',extra:'Riêng chữ 每: Thuyết Văn phân tích 屮 gợi nghĩa + 母 gợi âm. Nghiên cứu chữ cổ của CUHK giải thích hình người nữ có trâm tóc; đây là hai cách giải thích ở các lớp tư liệu khác nhau.'}
 ],
 reminder:'Gợi âm dựa trên lịch sử âm đọc: kě / hé và měi / hǎi ngày nay không cần đọc giống hệt nhau. Không ghép nghĩa thành “nước + có thể” hay “nước + mỗi”.',
 traditional:'河 → 河 · 海 → 海 · 可 → 可 · 每 → 每. Các chữ này không đổi giữa giản thể và phồn thể.',
 examples:[['河水','héshuǐ','nước sông','河水'],['河流','héliú','sông; dòng sông','河流'],['银河系','yínhéxì','Ngân Hà; thiên hà chứa Hệ Mặt Trời','銀河系'],['海水','hǎishuǐ','nước biển','海水'],['海边','hǎibiān','bờ biển; ven biển','海邊'],['海洋馆','hǎiyángguǎn','thủy cung; nơi trưng bày sinh vật biển','海洋館']],
 sources:['河','海','可','每']
},
'木':{
 shared:'林 và 森 cùng có bộ 木, gợi lĩnh vực nghĩa cây cối.',
 components:[
 {h:'木',p:'mù',meaning:'cây; gỗ',pos:'Danh từ',bg:'#fae4e7',role:'Trong 林: hai 木 đặt cạnh nhau gợi cây mọc thành rừng → hội ý (会意／會意), ghép các thành phần theo nghĩa.',extra:''},
 {h:'林',p:'lín',meaning:'rừng; cụm cây',pos:'Danh từ',bg:'#fae4e7',role:'Trong 森: 木 + 林, tức ba 木, gợi nhiều cây mọc dày → hội ý (会意／會意). Không có một phần riêng chỉ dùng để gợi âm.',extra:'Ba cây biểu thị số nhiều; không có nghĩa rừng chỉ gồm đúng ba cây.'}
 ],
 reminder:'林 và 森 ghép theo nghĩa của cây cối. 森 thường gặp trong từ 森林; trong những từ khác nó còn có thể gợi sự dày đặc hoặc âm u.',
 traditional:'木 → 木 · 林 → 林 · 森 → 森. Giản thể và phồn thể giống nhau.',
 examples:[['树林','shùlín','rừng cây; lùm cây','樹林'],['森林','sēnlín','rừng','森林'],['森林区','sēnlínqū','khu rừng','森林區']],
 sources:['林','森']
},
'口':{
 shared:'吃 và 喝 cùng có bộ 口 (kǒu: miệng), gợi hoạt động liên quan đến miệng.',
 components:[
 {h:'乞',p:'qǐ',meaning:'xin; cầu xin',pos:'Động từ',bg:'#f8e7ad',role:'Mặt chữ 吃 hiện nay có 口 + 乞. Theo chữ cổ, thành phần gợi âm là 气; 吃 vốn là chữ hình thanh chỉ nói lắp.',extra:'Nghĩa “ăn” ban đầu viết 喫, về sau thường dùng 吃 thay thế.'},
 {h:'曷',p:'hé',meaning:'gì; sao; khi nào (văn cổ)',pos:'Từ nghi vấn: đại từ / phó từ',bg:'#e7e9e8',role:'Trong 喝: 曷 gợi âm; 口 gợi nghĩa → hình thanh (形声／形聲). Nghĩa cổ liên quan đến khát, về sau có nghĩa uống.',extra:''}
 ],
 reminder:'Đang học 吃 chī = ăn và 喝 hē = uống. Hai chữ còn có cách đọc hoặc nghĩa khác trong ngữ cảnh khác.',
 traditional:'吃 → 吃 · 喝 → 喝. Chữ 喫 cũng gặp với nghĩa “ăn”; không phải cứ chuyển sang phồn thể là bắt buộc đổi 吃 thành 喫.',
 examples:[['吃饭','chī fàn','ăn cơm (cụm động–tân)','吃飯'],['吃水果','chī shuǐguǒ','ăn trái cây (cụm từ)','吃水果'],['喝水','hē shuǐ','uống nước (cụm từ)','喝水'],['喝茶','hē chá','uống trà (cụm từ)','喝茶']],
 sources:['吃','喝','乞','曷']
}
};
function familyLessonFor(d){return Object.entries(familyLessons).find(([key])=>families.find(f=>f.r===key).items.some(item=>item[0]===d.h))?.[1]}
