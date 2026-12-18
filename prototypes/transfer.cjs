// Run from repository root. Outputs an isolated review artifact only.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
const read=f=>fs.readFileSync('public/'+f,'utf8')
const s=read('hsk-data.js'),nav=read('navigation.js'),css=read('town-theme.css')
const maps=vm.runInNewContext(s.slice(s.indexOf('const lessonPatternGroups'),s.indexOf('for (const lesson of hskLessons)'))+';lessonPatternLexical')
const lex={}
for(const line of `我 wǒ đại_từ tôi
他 tā đại_từ anh_ấy
她 tā đại_từ cô_ấy
是 shì động_từ là
老师 lǎoshī danh_từ giáo_viên
学生 xuésheng danh_từ học_sinh
有 yǒu động_từ có
两 liǎng số_từ hai
三 sān số_từ ba
四 sì số_từ bốn
五 wǔ số_từ năm
六 liù số_từ sáu
个 ge lượng_từ đơn_vị_đếm_người
哥哥 gēge danh_từ anh_trai
妹妹 mèimei danh_từ em_gái
下午 xiàwǔ danh_từ_thời_gian buổi_chiều
点 diǎn lượng_từ giờ
上课 shàngkè động_từ vào_học
下班 xiàbān động_từ tan_làm
要 yào động_từ muốn_lấy
斤 jīn lượng_từ nửa_ký
苹果 píngguǒ danh_từ táo
请 qǐng từ_lịch_sự vui_lòng
给 gěi động_từ đưa_cho
杯 bēi lượng_từ ly
茶 chá danh_từ trà
牛奶 niúnǎi danh_từ sữa_bò
坐 zuò động_từ đi_bằng
出租车 chūzūchē danh_từ taxi
去 qù động_từ đi_đến
学校 xuéxiào danh_từ trường_học
医院 yīyuàn danh_từ bệnh_viện
在 zài giới_từ ở
家 jiā danh_từ nhà
看 kàn động_từ xem
书 shū danh_từ sách
上午 shàngwǔ danh_từ_thời_gian buổi_sáng
电视 diànshì danh_từ ti_vi
书店 shūdiàn danh_từ nhà_sách
前 qián danh_từ_phương_vị phía_trước
你 nǐ đại_từ bạn
买 mǎi động_từ mua
的 de trợ_từ nối_phần_mô_tả_với_danh_từ
不客气 bú_kèqi cụm_cố_định không_có_gì
妈妈 māma danh_từ mẹ
也 yě phó_từ cũng
工作 gōngzuò động_từ làm_việc`.split('\n')){
 const [h,...parts]=line.split(' ');lex[h]=parts.map(v=>v.replaceAll('_',' '))
}
// Pattern, source, replacements, layout, prompt, answers, translation, explanation.
const rows=[
['3/grammar-1-1','他是学生。','我 老师','Tin nhắn','Người nhắn làm nghề gì?','Dạy học|Đi học','Tôi là giáo viên.','是 nối người nói với nghề nghiệp.'],
['4/grammar-1-1','我有两个孩子。','哥哥','Gia đình','Ai xuất hiện trong gia đình này?','Hai anh trai|Hai em gái','Tôi có hai anh trai.','两 đứng trước lượng từ 个. Đổi người thân ở cuối câu.'],
['7/text-2-2','我下午两点上课。','三','Lịch','Đặt nhắc giờ học lúc nào?','15:00|14:00','Tôi vào học lúc ba giờ chiều.','下午 giúp chọn buổi, 三点 cho biết giờ.'],
['10/text-2-1','我要两斤苹果。','三','Quầy trái cây','Cân mấy phần táo, mỗi phần một 斤?','3|2','Tôi lấy một ký rưỡi táo.','Một 斤 ở Trung Quốc đại lục bằng 500 g.'],
['13/text-3-3','请给我两杯牛奶。','茶','Thực đơn','Chọn đúng dòng để gọi món.','茶 × 2|牛奶 × 2','Cho tôi hai ly trà.','给 có hai tân ngữ. 我 là người nhận, 两杯茶 là món được đưa.'],
['7/text-3-1','我晚上七点下班。','下午 六','Tin nhắn','Mấy giờ người này xong việc?','18:00|16:00','Tôi tan làm lúc sáu giờ chiều.','下班 là kết thúc ca làm. Thời gian đứng trước hành động.'],
['6/grammar-2-2','他坐出租车去超市。','医院','Biển chỉ đường','Tài xế cần rẽ hướng nào?','← 医院|学校 →','Anh ấy đi taxi đến bệnh viện.','坐出租车 cho biết phương tiện, sau 去 là điểm đến.'],
['9/grammar-2-1','我下午在家看电视。','上午','Sinh hoạt','Chọn đồ cần dùng.','📺 Ti vi|📖 Sách','Buổi sáng tôi xem ti vi ở nhà.','在家 cho biết nơi diễn ra hành động. 看 đi với 电视 mang nghĩa xem.'],
['8/grammar-1-1','书店前','','Biển hiệu','Đợi ở đâu?','Trước nhà sách|Trong nhà sách','Phía trước nhà sách','前 đứng sau địa điểm. Đây là cụm chỉ vị trí.'],
['9/text-3-3','你买的书','','Nhãn đồ vật','Ai mua cuốn này?','Bạn|Tôi','Cuốn sách bạn mua','你买的 bổ nghĩa cho 书.'],
['1/text-3-2','不客气！','','Tin nhắn','Tin trước đó có thể là gì?','谢谢！|再见！','Không có gì!','Lời đáp khi được cảm ơn. Giữ nguyên cả cụm.'],
['8/text-3-2','我妈妈也在医院工作。','','Suy luận','Nếu chưa học 妈, thử đoán người được nhắc tới.','Mẹ|Anh trai','Mẹ tôi cũng làm việc ở bệnh viện.','女 gợi nghĩa liên quan đến nữ giới. 马 (mǎ) gợi âm gần mā, khác thanh. Cả câu cho biết nơi làm việc, riêng nơi làm chưa đủ để đoán quan hệ.'],
['4/grammar-1-1','我有两个孩子。','妹妹','Gia đình','Ai xuất hiện trong gia đình này?','Hai em gái|Hai anh trai','Tôi có hai em gái.','Đổi danh từ cuối cụm số lượng.'],
['7/text-2-2','我下午两点上课。','四','Lịch','Đặt nhắc giờ học lúc nào?','16:00|15:00','Tôi vào học lúc bốn giờ chiều.','四点 là bốn giờ.'],
['6/grammar-2-2','他坐出租车去超市。','学校','Biển chỉ đường','Tài xế cần rẽ hướng nào?','学校 →|← 医院','Anh ấy đi taxi đến trường.','Điểm đến đứng sau 去.']
]
const changes=[[0,2],[4],[2],[2],[5],[1,2],[4],[1],[],[],[],[],[4],[2],[4]]
const data=rows.map(([id,base,swap,scene,q,a,m,n],i)=>{
 const t=structuredClone(maps[id][base])
 changes[i].forEach((j,k)=>t[j][0]=swap.split(' ')[k])
 const h=t.map(x=>x[0]).join('')
 for(const [w,c] of t)if(c)assert(lex[w],w)
 const fresh=!!swap&&![s,read('context-data.js')].some(src=>src.includes(h.replace(/。$/,'')))
 console.log(i,h,fresh)
 return {id,t,h,scene,q,a:a.split('|'),m,n,fresh,kind:i===11?'Suy luận':i===10?'Cụm giao tiếp cố định':i===8||i===9?'Cụm từ':'Mẫu câu'}
})
const renderer=nav.slice(nav.indexOf('// Formula-first learning.'),nav.indexOf('function renderLessonPatterns('))
const styles=css.replace(/\{[^{}]*\}/g,b=>b.replace(/\n/g,' ')).split('\n').filter(l=>(l.includes('.sentence-hanzi')||l.includes('.pattern-clause-divider'))&&l.includes('}')).join('\n')
const template=fs.readFileSync('prototypes/transfer.html','utf8')
fs.writeFileSync('Hem-Hanzi-Phase6.html',template.replace('/*CSS*/',()=>styles).replace('/*JS*/',()=>renderer+'\nconst data='+JSON.stringify(data)+',lex='+JSON.stringify(lex)+';'))
