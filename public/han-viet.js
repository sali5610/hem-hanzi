// Character readings, separate from the modern Vietnamese meaning of a word.
// Uncommon colloquial characters cross-checked against hvdic.thivien.net.
const hanVietCharacters=Object.fromEntries(`
王:vương 也:dã 二:nhị 三:tam 五:ngũ 六:lục 七:thất 八:bát 九:cửu 十:thập 认:nhận 识:thức 很:ngận 零:linh 高:cao 两:lưỡng 百:bách 千:thiên 四:tứ 你:nhĩ 好:hảo 大:đại 家:gia 学:học 生:sinh 们:môn 老:lão 师:sư 您:nâm 谢:tạ 不:bất 客:khách 气:khí 同:đồng 又:hựu 再:tái 见:kiến 请:thỉnh 问:vấn 叫:khiếu 什:thập 么:ma 名:danh 字:tự 我:ngã 是:thị 对:đối 起:khởi 没:một 关:quan 系:hệ 事:sự 人:nhân 的:đích 这:giá 谁:thùy 女:nữ 朋:bằng 友:hữu 哪:nả 国:quốc 她:tha 喂:ủy 姐:tỷ 工:công 作:tác 还:hoàn 忙:mang 吗:ma 太:thái 想:tưởng 中:trung 法:pháp 文:văn 泰:thái 子:tử 心:tâm 宀:miên 口:khẩu 水:thủy 言:ngôn 囗:vi 木:mộc 相:tương 有:hữu 多:đa 少:thiểu 个:cá 哥:ca 呢:ni 几:kỷ 爸:ba 妈:ma 妹:muội 和:hòa 儿:nhi 孩:hài 岁:tuế 他:tha 今:kim 年:niên 天:thiên 号:hiệu 月:nguyệt 日:nhật 星:tinh 期:kỳ 休:hưu 息:tức 会:hội 做:tố 饭:phạn 面:diện 条:điều 饺:giảo 一:nhất 些:ta 菜:thái 下:hạ 班:ban 新:tân 电:điện 脑:não 真:chân 看:khán 喜:hỉ 欢:hoan 它:tha 手:thủ 机:cơ 话:thoại 明:minh 去:khứ 超:siêu 市:thị 买:mãi 东:đông 西:tây 牛:ngưu 奶:nãi 吃:cật 晚:vãn 那:na 边:biên 包:bao 非:phi 常:thường 米:mễ 怎:chẩm 坐:tọa 出:xuất 租:tô 车:xa 安:an 店:điếm 现:hiện 在:tại 点:điểm 早:tảo 上:thượng 午:ngọ 分:phân 课:khóa 吧:ba 影:ảnh 院:viện 半:bán 里:lý 医:y 钟:chung 后:hậu 房:phòng 间:gian 外:ngoại 只:chỉ 小:tiểu 猫:miêu 桌:trác 漂:phiêu 亮:lượng 校:hiệu 书:thư 前:tiền 能:năng 到:đáo 病:bệnh 胡:hồ 椅:ỷ 本:bản 第:đệ 习:tập 白:bạch 读:độc 唱:xướng 歌:ca 听:thính 视:thị 狗:cẩu 玩:ngoạn 杯:bôi 售:thụ 货:hóa 员:viên 钱:tiền 块:khối 果:quả 斤:cân 苹:bình 便:tiện 宜:nghi 商:thương 衣:y 服:phục 件:kiện 元:nguyên 样:dạng 贵:quý 穿:xuyên 男:nam 时:thời 候:hậu 知:tri 道:đạo 正:chính 找:trảo 开:khai 弟:đệ 床:sàng 睡:thụy 觉:giác 昨:tạc 说:thuyết 要:yếu 雨:vũ 了:liễu 得:đắc 冷:lãnh 雪:tuyết 来:lai 公:công 司:ty 药:dược 回:hồi 喝:hát 热:nhiệt 可:khả 以:dĩ 题:đề 卖:mại 打:đả 务:vụ 士:sĩ 给:cấp 鸡:kê 蛋:đản 先:tiên 茶:trà 火:hỏa 写:tả 都:đô 汉:hán 语:ngữ 爱:ái 北:bắc 京:kinh 飞:phi 场:trường 接:tiếp 住:trụ 兴:hưng 山:sơn 河:hà 海:hải 林:lâm 森:sâm 马:mã 站:trạm 图:đồ 馆:quán
`.trim().split(/\s+/).map(entry=>entry.split(':')));
// Word-specific readings take priority over character defaults.
const hanVietWords={'漂亮':'phiếu lượng','睡觉':'thụy giáo','睡覺':'thụy giáo','什么':'thậm ma','什麼':'thậm ma','苹果':'bình quả','便宜':'tiện nghi','高兴':'cao hứng','高興':'cao hứng','面包':'miến bao','麵包':'miến bao','面条':'miến điều','麵條':'miến điều','面条儿':'miến điều nhi','麵條兒':'miến điều nhi','大兴机场':'đại hưng cơ trường','大興機場':'đại hưng cơ trường'};
const radicalReadings=Object.fromEntries(`
一:nhất 丨:cổn 丶:chủ 丿:phiệt 乙:ất 亅:quyết 二:nhị 亠:đầu 人:nhân 儿:nhi 入:nhập 八:bát
冂:quynh 冖:mịch 冫:băng 几:kỷ 凵:khảm 刀:đao 力:lực 勹:bao 匕:chủy 匚:phương 匸:hễ 十:thập
卜:bốc 卩:tiết 厂:hán 厶:tư 又:hựu 口:khẩu 囗:vi 土:thổ 士:sĩ 夂:truy 夊:tuy 夕:tịch
大:đại 女:nữ 子:tử 宀:miên 寸:thốn 小:tiểu 尢:uông 尸:thi 屮:triệt 山:sơn 巛:xuyên 工:công
己:kỷ 巾:cân 干:can 幺:yêu 广:nghiễm 廴:dẫn 廾:củng 弋:dặc 弓:cung 彐:kệ 彡:sam 彳:xích
心:tâm 戈:qua 戶:hộ 手:thủ 支:chi 攴:phộc 文:văn 斗:đẩu 斤:cân 方:phương 无:vô 日:nhật
曰:viết 月:nguyệt 木:mộc 欠:khiếm 止:chỉ 歹:đãi 殳:thù 毋:vô 比:tỷ 毛:mao 氏:thị 气:khí
水:thủy 火:hỏa 爪:trảo 父:phụ 爻:hào 爿:tường 片:phiến 牙:nha 牛:ngưu 犬:khuyển 玄:huyền 玉:ngọc
瓜:qua 瓦:ngõa 甘:cam 生:sinh 用:dụng 田:điền 疋:thất 疒:nạch 癶:bát 白:bạch 皮:bì 皿:mãnh
目:mục 矛:mâu 矢:thỉ 石:thạch 示:thị 禸:nhựu 禾:hòa 穴:huyệt 立:lập 竹:trúc 米:mễ 糸:mịch
缶:phẫu 网:võng 羊:dương 羽:vũ 老:lão 而:nhi 耒:lỗi 耳:nhĩ 聿:duật 肉:nhục 臣:thần 自:tự
至:chí 臼:cữu 舌:thiệt 舛:suyễn 舟:chu 艮:cấn 色:sắc 艸:thảo 虍:hô 虫:trùng 血:huyết 行:hành
衣:y 襾:á 見:kiến 角:giác 言:ngôn 谷:cốc 豆:đậu 豕:thỉ 豸:trãi 貝:bối 赤:xích 走:tẩu
足:túc 身:thân 車:xa 辛:tân 辰:thần 辵:sước 邑:ấp 酉:dậu 釆:biện 里:lý 金:kim 長:trường
門:môn 阜:phụ 隶:đãi 隹:chuy 雨:vũ 青:thanh 非:phi 面:diện 革:cách 韋:vi 韭:cửu 音:âm
頁:hiệt 風:phong 飛:phi 食:thực 首:thủ 香:hương 馬:mã 骨:cốt 高:cao 髟:bưu 鬥:đấu 鬯:sưởng
鬲:cách 鬼:quỷ 魚:ngư 鳥:điểu 鹵:lỗ 鹿:lộc 麥:mạch 麻:ma 黃:hoàng 黍:thử 黑:hắc 黹:chỉ
黽:mãnh 鼎:đỉnh 鼓:cổ 鼠:thử 鼻:tỵ 齊:tề 齒:xỉ 龍:long 龜:quy 龠:dược
`.trim().split(/\s+/).map(entry=>entry.split(':')));
function radicalReading(h){return radicalReadings[radicalByForm.get(h)||h]}
function hanVietReading(d){
 if(d.radical || d.kind==='radical' || d.pos==='Bộ thủ')return radicalReading(d.h)||'chưa đối chiếu';
 if(d.h==='只'&&(d.p==='zhī'||d.category==='measure'))return 'chích';
 if(d.h==='相'&&d.p==='xiàng')return 'tướng';
 if(d.h==='觉'&&d.p==='jiào')return 'giáo';
 if(d.h==='什'&&d.p==='shén')return 'thậm';
 // Trần Văn Chánh lists piàoliang as phiếu lượng; retain phiêu for piāo.
 if(d.h==='漂'&&(d.p==='piào'||d.exampleWord==='漂亮'))return 'phiếu';
 // A merged simplified character can represent different traditional identities.
 // 面 is diện for face/side, but 麵 is miến for flour/noodles.
 if(d.h==='麵'||(d.h==='面'&&(d.traditional==='麵'||['面包','面条','面条儿','麵包','麵條','麵條兒'].includes(d.exampleWord))))return 'miến';
 if(d.h==='興'||d.h==='兴')return d.p==='xìng'||['高兴','高興'].includes(d.exampleWord)?'hứng':'hưng';
 if(hanVietWords[d.h])return hanVietWords[d.h];
 return [...d.h].map(h=>hanVietCharacters[h]||radicalReading(h)||'chưa đối chiếu').join(' ');
}
function hanVietHTML(d){return `<div class="han-viet"><span>Hán Việt:</span> <b>${hanVietReading(d)}</b></div>`}
const hanVietStudyHeader=studyHeader;
studyHeader=function(d,pair){
 let index=0;const cards=pair||[d];
 const html=hanVietStudyHeader(d,pair).replace(/(<h2>[^]*?<\/h2>)/g,match=>match+hanVietHTML(cards[index++]||d));
 if(pair && pair.length>1)return html;
 const split=html.indexOf('<div class="study-summaries');
 const toolbar=html.slice(0,split);
 return html.slice(split).replace('<div class="summary-copy">','<div class="summary-copy">'+toolbar);

};
