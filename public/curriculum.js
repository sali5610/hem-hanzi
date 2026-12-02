// Each entry follows its learning level: radical → characters → sentences;
// character → words → sentences; word → sentences.
const hanziOrigins={
木:['木','Tượng hình 象形','Hình một cây với thân, cành và rễ.'],
水:['水','Tượng hình 象形','Hình dòng nước chảy, có các dòng nhỏ hai bên.'],
火:['火','Tượng hình 象形','Hình ngọn lửa với các tia lửa hai bên.'],
口:['口','Tượng hình 象形','Hình cái miệng mở.'],
日:['日','Tượng hình 象形','Hình mặt trời; nét bên trong là dấu của hình mặt trời cổ.'],
山:['山','Tượng hình 象形','Hình các đỉnh núi nhô lên.'],
果:['果','Tượng hình 象形','Hình quả mọc trên cây. Phần trên ngày nay giống 田 vốn biểu thị quả.'],
人:['人','Tượng hình 象形','Hình người nhìn nghiêng, đứng với tay và chân.'],
马:['馬','Tượng hình 象形','馬 mô phỏng con ngựa với đầu, bờm, thân và chân; 马 là dạng giản hóa.'],
车:['車','Tượng hình 象形','車 mô phỏng một cỗ xe; 车 là dạng giản hóa.'],
站:['站','Hình thanh 形声／形聲','立 (đứng) gợi nghĩa + 占 (zhān / zhàn) gợi âm; nghĩa gốc liên quan đến đứng.'],
图:['圖','Hội ý 会意／會意 — theo cách phân tích 囗 + 啚','圖 gồm 囗 và 啚, được giải thích bằng hình thành ấp và vùng đất xung quanh, gắn với bản đồ/lãnh thổ. 图 là dạng giản hóa.'],
书:['書','Hình thanh 形声／形聲 — theo Thuyết Văn và CUHK','聿 (hình tay cầm bút) gợi nghĩa + 者 gợi âm, về sau phần 者 biến đổi; nghĩa gốc là viết. 书 là dạng giản hóa.'],
馆:['館','Hình thanh 形声／形聲','食 / 饣 gợi nghĩa + 官 (guān) gợi âm; nghĩa ban đầu là nơi cung cấp chỗ ăn ở cho khách.'],
河:['河','Hình thanh 形声／形聲','氵 (nước) gợi nghĩa + 可 (kě) gợi âm.'],
海:['海','Hình thanh 形声／形聲','氵 (nước) gợi nghĩa + 每 (měi) gợi âm.'],
林:['林','Hội ý 会意／會意','Hai 木 (cây) đặt cạnh nhau gợi cây mọc thành rừng.'],
森:['森','Hội ý 会意／會意','Ba 木 (cây), cũng có thể tách 木 + 林, gợi nhiều cây mọc dày.'],
吃:['吃','Hình thanh 形声／形聲 — xét nguồn gốc','口 gợi nghĩa; thành phần gợi âm cổ là 气, mặt chữ hiện nay có 乞. Nghĩa cổ là nói lắp; nghĩa “ăn” từng viết 喫, sau thường dùng 吃.'],
喝:['喝','Hình thanh 形声／形聲','口 (miệng) gợi nghĩa + 曷 (hé) gợi âm; nghĩa cổ liên quan đến khát, về sau dùng cho uống.']
};
const radicalLessons={
木:{chars:[['林','lín','rừng','林','木 + 木 → 林 · hội ý'],['森','sēn','rừng rậm','森','木 + 林 → 森 · hội ý']],sentences:[['森林很大。','Sēnlín hěn dà.','Khu rừng rất lớn.','森林很大。']]},
水:{chars:[['河','hé','sông','河','氵 gợi nghĩa + 可 gợi âm → 河 · hình thanh'],['海','hǎi','biển','海','氵 gợi nghĩa + 每 gợi âm → 海 · hình thanh']],sentences:[['海水很蓝。','Hǎishuǐ hěn lán.','Nước biển rất xanh.','海水很藍。']]},
火:{chars:[['炎','yán','nóng; cháy rực','炎','火 + 火 → 炎 · hội ý']],sentences:[['夏天很炎热。','Xiàtiān hěn yánrè.','Mùa hè rất nóng.','夏天很炎熱。']]},
口:{chars:[['喝','hē','uống','喝','口 gợi nghĩa + 曷 gợi âm → 喝 · hình thanh']],sentences:[['我喝水。','Wǒ hē shuǐ.','Tôi uống nước.','我喝水。']]},
日:{chars:[['明','míng','sáng','明','日 + 月 → 明 · hội ý theo dạng chữ日–月']],sentences:[['月亮很明亮。','Yuèliang hěn míngliàng.','Mặt trăng rất sáng.','月亮很明亮。']]},
山:{chars:[['岩','yán','đá; khối đá','岩','山 + 石 → 岩 · hội ý; với nghĩa đá, phồn thể cũng dùng 岩']],sentences:[['这里有很多岩石。','Zhèlǐ yǒu hěn duō yánshí.','Ở đây có rất nhiều đá.','這裡有很多岩石。']]}
};
const characterSentences={
河:[['河水很清。','Héshuǐ hěn qīng.','Nước sông rất trong.','河水很清。']],
海:[['我想去海边。','Wǒ xiǎng qù hǎibiān.','Tôi muốn đến bờ biển.','我想去海邊。']],
林:[['这里有一片树林。','Zhèlǐ yǒu yí piàn shùlín.','Ở đây có một khu rừng cây.','這裡有一片樹林。']],
森:[['森林很安静。','Sēnlín hěn ānjìng.','Khu rừng rất yên tĩnh.','森林很安靜。']],
吃:[['我喜欢吃水果。','Wǒ xǐhuan chī shuǐguǒ.','Tôi thích ăn trái cây.','我喜歡吃水果。']],
喝:[['你想喝茶吗？','Nǐ xiǎng hē chá ma?','Bạn muốn uống trà không?','你想喝茶嗎？']]
};
const wordLessons={
水果:{traditional:'水果',parts:'水 (shuǐ: nước) + 果 (guǒ: quả) → 水果 (shuǐguǒ: trái cây).',sentences:[['我喜欢吃水果。','Wǒ xǐhuan chī shuǐguǒ.','Tôi thích ăn trái cây.','我喜歡吃水果。'],['你想买什么水果？','Nǐ xiǎng mǎi shénme shuǐguǒ?','Bạn muốn mua trái cây gì?','你想買什麼水果？']]},
火山:{traditional:'火山',parts:'火 (huǒ: lửa) + 山 (shān: núi) → 火山 (huǒshān: núi lửa).',sentences:[['这是一座火山。','Zhè shì yí zuò huǒshān.','Đây là một ngọn núi lửa.','這是一座火山。'],['我想去看火山。','Wǒ xiǎng qù kàn huǒshān.','Tôi muốn đi xem núi lửa.','我想去看火山。']]},
人口:{traditional:'人口',parts:'人 (rén: người) + 口 (kǒu: miệng; cũng dùng đếm người trong gia đình) → 人口 (rénkǒu: dân số).',sentences:[['这个城市的人口很多。','Zhège chéngshì de rénkǒu hěn duō.','Thành phố này có dân số đông.','這個城市的人口很多。'],['这里的人口不多。','Zhèlǐ de rénkǒu bù duō.','Dân số ở đây không đông.','這裡的人口不多。']]},
木马:{traditional:'木馬',parts:'木 (mù: gỗ) + 马／馬 (mǎ: ngựa) → 木马／木馬 (mùmǎ: ngựa gỗ).',sentences:[['孩子在玩木马。','Háizi zài wán mùmǎ.','Đứa trẻ đang chơi ngựa gỗ.','孩子在玩木馬。'],['这个木马很小。','Zhège mùmǎ hěn xiǎo.','Con ngựa gỗ này rất nhỏ.','這個木馬很小。']]},
火车站:{traditional:'火車站',parts:'火车／火車 (huǒchē: tàu hỏa) + 站 (zhàn: ga, trạm) → 火车站／火車站 (huǒchēzhàn: ga tàu hỏa).',sentences:[['火车站在哪里？','Huǒchēzhàn zài nǎlǐ?','Ga tàu hỏa ở đâu?','火車站在哪裡？'],['我去火车站。','Wǒ qù huǒchēzhàn.','Tôi đi đến ga tàu hỏa.','我去火車站。']]},
图书馆:{traditional:'圖書館',parts:'图书／圖書 (túshū: sách) + 馆／館 (guǎn: cơ sở, tòa nhà) → 图书馆／圖書館 (túshūguǎn: thư viện).',sentences:[['我在图书馆看书。','Wǒ zài túshūguǎn kàn shū.','Tôi đọc sách ở thư viện.','我在圖書館看書。'],['图书馆很安静。','Túshūguǎn hěn ānjìng.','Thư viện rất yên tĩnh.','圖書館很安靜。']]}
};
function traditionalLine(h,t){return `<p class="traditional-line"><strong>Phồn thể:</strong> <span lang="zh-TW">${t}</span>${h===t?' <span class="same-form">· giống giản thể</span>':''}</p>`}
function originRows(chars){return `<h3>Lục thư · cấu tạo chữ</h3><ul class="explanation-list">${[...new Set(chars)].map(h=>{const [t,type,desc]=hanziOrigins[h];return `<li><strong>${h}${h!==t?' / '+t:''} — ${type}</strong><p>${desc}</p></li>`}).join('')}</ul>`}
function examplesHTML(rows,title){return `<h3>${title}</h3><div class="word-examples">${rows.map(([h,p,m,t,n])=>`<article class="word-example"><b lang="zh-CN">${h}</b><span class="example-pinyin">${p}</span><p>${m}</p>${n?`<p class="composition">${n}</p>`:''}${traditionalLine(h,t)}<button type="button" data-example="${h}" aria-label="Nghe ${h}">Nghe</button></article>`).join('')}</div>`}
function sentencesHTML(rows){return `<h3>Đặt thành câu</h3><div class="sentence-examples">${rows.map(([h,p,m,t])=>`<article class="sentence-example"><div class="sentence-hanzi" lang="zh-CN">${h}</div><p class="example-pinyin">${p}</p><p>${m}</p>${traditionalLine(h,t)}<button type="button" data-example="${h}" aria-label="Nghe ${h}">Nghe câu</button></article>`).join('')}</div>`}
function sourcesHTML(chars){return `<details class="lesson-sources"><summary>Nguồn tra cứu chữ</summary><p>CUHK · 漢語多功能字庫 / Hán Điển</p>${[...new Set(chars)].map(h=>`<a href="${sourceLink(hanziOrigins[h]?.[0]||h)}" target="_blank" rel="noopener noreferrer">${h}</a>`).join(' · ')}<p><a href="https://www.zdic.net/" target="_blank" rel="noopener noreferrer">Hán Điển</a></p></details>`}
function renderLesson(d,pair){
 const radical=radicalLessons[d.h], word=wordLessons[d.h], family=familyLessonFor(d);
 if(radical)return `<div class="lesson-notes"><div class="level-label">BỘ THỦ → CHỮ → CÂU</div>${traditionalLine(d.h,hanziOrigins[d.h][0])}${originRows([d.h])}${examplesHTML(radical.chars,'Ghép bộ thủ thành chữ')}${sentencesHTML(radical.sentences)}${sourcesHTML([d.h,...radical.chars.map(r=>r[0])])}</div>`;
 if(word)return `<div class="lesson-notes"><div class="level-label">TỪ → CÂU</div>${traditionalLine(d.h,word.traditional)}<div class="note">${word.parts}</div>${originRows([...d.h])}${sentencesHTML(word.sentences)}${sourcesHTML([...d.h])}</div>`;
 if(family){const chars=pair?pair.map(x=>x.h):[d.h];return `<div class="lesson-notes"><div class="level-label">CHỮ → TỪ → CÂU</div><h3>Lục thư · thành phần chữ</h3><ul class="explanation-list"><li>${family.shared}</li>${family.components.map(c=>`<li><strong class="component-title">${c.h} <span>${c.p}</span></strong> — ${c.meaning}.<div class="component-pos" style="background:${c.bg}">${c.pos}</div><p>${c.role}</p>${c.extra?`<details><summary>Nguồn gốc chữ</summary><p>${c.extra}</p></details>`:''}</li>`).join('')}<li><strong>Phồn thể</strong><p>${family.traditional}</p></li></ul>${examplesHTML(family.examples.filter(r=>chars.some(h=>r[0].includes(h))),'Ghép chữ thành từ / cụm từ')}${sentencesHTML(chars.flatMap(h=>characterSentences[h]))}${sourcesHTML(family.sources)}</div>`}
 return `<div class="note">${d.n}</div>`;
}
