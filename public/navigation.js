const TRANSFER_GROUP_SIZE=6,TRANSFER_GROUPS_SHOWN=6
const readingLevels=['Dễ','Trung bình','Khó']
let readingLevel=0
/* Navigation, activity coverage and durable play sessions. No server is required. */
// One group per punctuation-delimited clause. Codes follow the reviewed segmentation,
// including elided subjects. Never use a word's colour to infer its syntax.
// s subject, S attributive inside subject, p predicate, a adverbial in predicate,
// t fronted adverbial, o object, d attribute inside object, i indirect object,
// x particle, v vocative, g fixed expression, f standalone object continuation.
const readingFrames={
 1:{
 'lớp':'sapo spo','làm quen':'spo sapo','quốc tịch':'spdo spdo','bận':'sap SSsap',
 'gia đình':'spddo po','tuổi':'Sspp Sspp','món':'sppo appo','điểm đến':'sapo apo',
 'giờ':'saaap aaap','sách':'sspddo sspo',
 'đọc':'sap sapo',
 'sở thích':'sppo sppo','đơn hàng':'ppiddo fff','nghề':'spo spo',
 'phương tiện':'spopo sppo','mua sắm':'sppo apo',
 'nơi gặp':'aaaap aaaap','tặng sách':'spiddo',
 'bài 1':'v g v g','bài 2':'spo apo','bài 3':'SSsap SSsap','bài 4':'spddo spddo',
 'bài 5':'sppo sppo','bài 6':'sappopo sppo','bài 7':'saaap saaap','bài 8':'saaap saap',
 'bài 9':'SSspoo SSspoo','bài 10':'saapddo spoo','bài 11':'saapo sapo',
 'bài 12':'sapoo sppdo','bài 13':'sppddo sppddo','bài 14':'sssappo sappo','bài 15':'sappo sppo'
 },
 2:{
 'giáo viên':'spo sapo spddo','người quen':'spo spo sapo','chị gái':'spdo spddo spdo',
 'quan hệ':'spddo sapddo sapddo','gia đình':'spddo spddo po','lớp học':'saaap saaap saaap',
 'hẹn':'saaapx saapp aaapx','món ăn':'sppo appo sappo ppo','công việc':'saap saaap saaap',
 'sách':'sspddo sspddo spddo','kế hoạch':'sappo tsapo tsppo','điểm hẹn':'saaapx sappo saaapx',
 'đổi điểm':'sppo sappo ppo sssppo','chọn món':'sppo appo sappo ppo','gộp đơn':'spddo spddo spddo',
 'tìm người':'saap saap saaap','chuyển quà':'spiddo spiddo',
 'nghỉ làm':'saap saap saaap','chênh lệch':'sppddo sppddo sapo','tuyến đi':'sappo aaap appo',
 'biết làm':'sppo sappo ppo sappo',
 'bài 1':'v g g v g v g','bài 2':'spo sapo sapo spo','bài 3':'SSspdo SSspdo spddox',
 'bài 4':'spddo po spddo apddo','bài 5':'spo appo sppo aap','bài 6':'sappopo sapp saap apopo',
 'bài 7':'saaap saaap spaapoppo','bài 8':'saap saap ttspppddddo',
 'bài 9':'sssapopo SSSSSspoo SSSSspoo','bài 10':'sap sapo saaaaapddddo',
 'bài 11':'sappo aaapo saapo pop','bài 12':'sapx apo spoo appop',
 'bài 13':'ppiddo piddo sapoo ppdo','bài 14':'sssappo spp appo saaapo',
 'bài 15':'sssapo sappo spooo aappo'
 }
}
// Independent prompts, with the clause roles next to the reviewed word boundaries.
// Each row belongs to its own family. Eligibility still comes from the actual cards.
const readingContrasts={1:[],2:[]}
for(const [level,source] of [[1,`1|v g g|老师 ， 谢谢 ！ 不客气 ！|Ai được cảm ơn?|老师|Cảm ơn thầy! Không có gì!|不客气 đáp lại lời cảm ơn.
1|v g v g g|同学 ， 你好 ！ 老师 ， 再见 ！ 再见 ！|Ai được chào lúc gặp mặt?|同学|Chào bạn! Tạm biệt thầy! Tạm biệt!|你好 dùng khi gặp mặt.
2|spo spo|你 是 老师 ？ 我 是 学生 。|Người trả lời giữ vai trò gì?|学生|Bạn là giáo viên à? Tôi là học sinh.|Câu sau cho biết vai trò thật.
2|appo saap|很 高兴 认识 你 ， 我 也 很 高兴 。|Từ nào diễn tả cảm xúc chung?|高兴|Rất vui được biết bạn. Tôi cũng rất vui.|也 nối hai cảm xúc giống nhau.
3|spddo spddo|这 是 谁 的 姐姐 ？ 她 是 我 的 姐姐 。|Người được giới thiệu là ai trong gia đình?|姐姐|Đây là chị của ai? Chị ấy là chị tôi.|谁的 hỏi về quan hệ.
3|SSsap spox|我 的 老师 很 忙 ， 你 认识 她 吗 ？|她 chỉ ai?|老师|Cô giáo tôi rất bận, bạn biết cô ấy không?|她 thay cho người nhắc ở vế đầu.
4|spddo pddo|你 有 几 个 孩子 ？ 有 两 个 女儿 。|Các con của người trả lời là trai hay gái? Gõ từ chỉ quan hệ.|女儿|Bạn có mấy con? Tôi có hai con gái.|几个 hỏi số lượng.
4|Ssapp sx|我 妹妹 今年 八 岁 ， 你 呢 ？|Từ nào cho biết tuổi tính theo năm nay?|今年|Em gái tôi năm nay tám tuổi, còn bạn?|呢 chuyển câu hỏi sang người nghe.
5|sppox sap|你 会 做 饺子 吗 ？ 我 不 会 。|Món nào người trả lời chưa biết làm?|饺子|Bạn biết làm sủi cảo không? Tôi không biết.|不会 lược hành động đã hỏi.
5|SSSsap|姐姐 的 新 电脑 真 好看 ！|Vật gì được khen đẹp?|电脑|Máy tính mới của chị đẹp thật!|新 bổ nghĩa cho 电脑, 真 nhấn mạnh lời khen.
6|sppo sppo|你 想 买 什么 ？ 我 想 买 牛奶 。|Người trả lời định mua gì?|牛奶|Bạn muốn mua gì? Tôi muốn mua sữa.|什么 hỏi vật cần mua.
6|tspopo|明天 我们 坐 出租车 去 超市 。|Đi siêu thị bằng gì?|出租车|Mai chúng tôi đi taxi đến siêu thị.|坐 đứng trước phương tiện.
7|saap aaapx|我们 几 点 见 ？ 下午 三 点 见 吧 ！|Họ đề nghị gặp vào buổi nào?|下午|Mấy giờ mình gặp? Ba giờ chiều nhé!|吧 đánh dấu lời đề nghị.
7|tspppo|晚上 我 想 去 看 电影 。|Người nói muốn xem gì?|电影|Tối nay tôi muốn đi xem phim.|想 diễn tả dự định.
8|spo spo|你 在 哪儿 ？ 我 在 书店 。|Người trả lời đang ở đâu?|书店|Bạn ở đâu? Tôi ở nhà sách.|在 đứng trước địa điểm.
8|saapddo|我 在 学校 看见 你 的 老师 。|Tôi gặp giáo viên ở đâu?|学校|Tôi thấy giáo viên của bạn ở trường.|在学校 bổ nghĩa cho 看见.
9|sspddo pddo|桌子 上 有 几 本 书 ？ 有 三 本 书 。|Có mấy cuốn sách?|三|Trên bàn có mấy cuốn sách? Có ba cuốn.|本 đếm sách.
9|SSspo poo|那 本 书 在 哪儿 ？ 在 椅子 上 。|Sách nằm trên vật gì?|椅子|Cuốn sách kia ở đâu? Trên ghế.|Câu trả lời lược 那本书.
10|SSsap spx|那 件 衣服 很 贵 ， 你 买 吗 ？|Vật gì bị chê đắt?|衣服|Bộ đồ kia đắt quá, bạn mua không?|件 đếm quần áo.
10|sappddo|我 今天 想 买 两 斤 水果 。|Người nói muốn mua loại thực phẩm nào?|水果|Hôm nay tôi muốn mua hai cân trái cây.|两斤 chỉ khối lượng.
11|sapo sapo|你 正在 做 什么 ？ 我 正在 看 电视 。|Người trả lời đang xem gì?|电视|Bạn đang làm gì? Tôi đang xem ti vi.|正在 đánh dấu hành động đang diễn ra.
11|tsappo|昨天 弟弟 没 开车 去 学校 。|Hôm qua ai không lái xe đến trường?|弟弟|Hôm qua em trai không lái xe đến trường.|没 phủ định hành động trong quá khứ.
12|spx appop|妈妈 生病 了 ， 今天 想 去 医院 看病 。|Mẹ muốn đi đâu?|医院|Mẹ bị bệnh rồi, hôm nay muốn đến bệnh viện khám.|看病 nêu mục đích.
12|sap sppdo|天 有点儿 热 ， 我 想 喝 一点儿 水 。|Người nói muốn uống gì?|水|Trời hơi nóng, tôi muốn uống chút nước.|有点儿 chỉ mức độ, 一点儿 chỉ lượng.
13|sppo ppiddo|你 想 喝 什么 ？ 请 给 我 一 杯 茶 。|Khách gọi đồ uống gì?|茶|Bạn muốn uống gì? Cho tôi một ly trà.|请 mở đầu lời yêu cầu.
13|sppiddox|我 可以 问 您 一 个 问题 吗 ？|Người nói muốn xin phép làm gì? Gõ động từ chính.|问|Tôi có thể hỏi ông một câu không?|可以…吗 dùng để xin phép.
14|apo sap|不要 看 电视 ， 妹妹 正在 读书 。|Ai đang đọc sách?|妹妹|Đừng xem ti vi, em gái đang đọc sách.|不要 đứng trước việc cần tránh.
14|saapdo|他们 不 都 是 中文 老师 。|Từ nào đứng sau 不 để diễn tả không phải tất cả?|都|Không phải tất cả họ đều là giáo viên tiếng Trung.|不都 khác với 都不.
15|spoox ap|你 觉得 北京 好玩儿 吗 ？ 很 好玩儿 ！|Thành phố nào được khen thú vị?|北京|Bạn thấy Bắc Kinh vui không? Vui lắm!|觉得 mở đầu nhận xét.
15|tsssppo|明年 我 和 姐姐 想 去 西安 。|Hai người định đi đâu?|西安|Năm sau tôi và chị muốn đi Tây An.|明年 đặt thời gian lên đầu câu.`],[2,`1|g v g g v g|你好 ！ 同学 ， 谢谢 ！ 不客气 ！ 大家 ， 再见 ！|Ai được cảm ơn trước khi cả nhóm được chào tạm biệt?|同学|Xin chào! Cảm ơn bạn! Không có gì! Tạm biệt mọi người!|Phân biệt lời cảm ơn và lời tạm biệt.
1|v g g g v g g|老师 ， 你好 ！ 你好 ！ 谢谢 ！ 老师 ， 再见 ！ 再见 ！|Người được gọi cả lúc gặp và lúc chia tay là ai?|老师|Chào thầy! Xin chào! Cảm ơn! Tạm biệt thầy! Tạm biệt!|Cách gọi lặp lại ở hai lượt thoại.
2|sapo spo sapo|我 不 是 老师 ， 我 是 学生 。 你 也 是 学生 ？|Người nói phủ nhận nghề nào?|老师|Tôi không phải giáo viên, tôi là học sinh. Bạn cũng là học sinh à?|不是 phủ định vai trò đầu.
2|g spo sapo appo|对不起 ， 你 认识 我 ？ 我 不 认识 你 。 很 高兴 认识 你 ！|Cụm nào mở đầu khi bắt chuyện?|对不起|Xin lỗi, bạn biết tôi à? Tôi không biết bạn. Rất vui được làm quen!|Phân biệt cách mở lời và lời làm quen cuối.
3|spddo spddo apdo|她 是 哪 国 人 ？ 她 是 我 的 老师 ， 也 是 中国 人 。|Cô giáo là người nước nào?|中国|Cô ấy là người nước nào? Cô ấy là giáo viên của tôi, cũng là người Trung Quốc.|也 bổ sung quốc tịch.
3|spo spddo sapx|你 认识 谁 ？ 我 认识 你 的 姐姐 。 她 很 忙 吗 ？|Người được hỏi có bận không là ai?|姐姐|Bạn biết ai? Tôi biết chị bạn. Chị ấy có bận không?|Theo dõi người mà 她 thay thế.
4|spddo spddo sx spo|你 有 几 个 孩子 ？ 我 有 两 个 女儿 。 你 呢 ？ 我 没有 孩子 。|Người trả lời đầu tiên có mấy con?|两|Bạn có mấy con? Tôi có hai con gái. Còn bạn? Tôi chưa có con.|你呢 đổi người trả lời.
4|Ssapp Ssapp Sspp|我 哥哥 今年 十 岁 ， 我 妹妹 今年 六 岁 。 你 妹妹 几 岁 ？|Ai trong nhà người kể nhỏ tuổi hơn?|妹妹|Anh tôi năm nay mười tuổi, em gái sáu tuổi. Em gái bạn mấy tuổi?|Phân biệt 我 với 你.
5|sppox sap aappo|你 会 做 面条儿 吗 ？ 我 不 会 ， 也 不 会 做 饺子 。|Món thứ hai người nói không biết làm là gì?|饺子|Bạn biết làm mì không? Không, tôi cũng không biết làm sủi cảo.|也不 thêm một phủ định.
5|tsap sppx Ssp|今天 妈妈 很 忙 。 你 会 做饭 吗 ？ 我 哥哥 会 。|Ai có thể nấu thay mẹ?|哥哥|Hôm nay mẹ rất bận. Bạn biết nấu ăn không? Anh tôi biết.|会 ở cuối lược 做饭.
6|sapo popo sx sppddo|你 明天 去 哪儿 ？ 去 超市 买 东西 。 你 呢 ？ 我 想 买 两 个 包子 。|Người cuối muốn mua món gì?|包子|Mai bạn đi đâu? Đi siêu thị mua đồ. Còn bạn? Tôi muốn mua hai cái bánh bao.|Sau 你呢 là kế hoạch của người khác.
6|SSsap sppx sapp spo|这 个 手机 真 好看 ！ 你 想 买 吗 ？ 我 不 想 买 ， 我 有 手机 。|Vật được khen nhưng không mua là gì?|手机|Điện thoại này đẹp thật! Bạn muốn mua không? Tôi không muốn mua, tôi có điện thoại rồi.|Khen đẹp không đồng nghĩa muốn mua.
7|tsap sapox aaapx|今天 我 下午 上课 。 你 晚上 有 事 吗 ？ 六 点 半 见 吧 ！|Họ hẹn gặp vào buổi nào?|晚上|Hôm nay tôi học buổi chiều. Tối bạn bận không? Sáu rưỡi gặp nhé!|Giờ hẹn gắn với buổi vừa hỏi.
7|saap aaap spppo|你 几 点 下班 ？ 下午 五 点 下班 。 我 想 去 看 电影 。|Sau giờ làm người trả lời muốn xem gì?|电影|Bạn mấy giờ tan làm? Năm giờ chiều. Tôi muốn đi xem phim.|下班 được nhắc lại trước dự định.
8|sappx sapp aaapx|你 上午 能 到 吗 ？ 我 不 能 到 。 下午 在 学校 见 吧 ！|Địa điểm đề xuất sau khi lỡ buổi sáng là đâu?|学校|Sáng bạn đến được không? Tôi không đến được. Chiều gặp ở trường nhé!|不能 phủ định khả năng đến buổi sáng.
8|tspo sapo saap|今天 你 在 哪儿 ？ 我 没 看见 你 。 我 在 医院 工作 。|Người nói làm việc ở đâu?|医院|Hôm nay bạn ở đâu? Tôi không thấy bạn. Tôi làm ở bệnh viện.|Địa điểm đứng giữa 在 và 工作.
9|SSsx sspddo spddox|我 的 书 呢 ？ 桌子 上 有 一 本 书 。 那 是 你 的 书 吗 ？|Người kia thấy sách trên vật gì?|桌子|Sách của tôi đâu? Trên bàn có một cuốn sách. Đó có phải sách của bạn không?|Có sách trên bàn chưa xác nhận chủ sở hữu.
9|saapox sapo saap|你 在 家 看 电视 吗 ？ 我 没 看 电视 ， 我 在 家 读书 。|Người ở nhà đang làm gì?|读书|Bạn xem ti vi ở nhà à? Tôi không xem, tôi đọc sách ở nhà.|Phân biệt hoạt động bị phủ nhận và hoạt động có thật.
10|SSspp Ssap appdo|这 件 衣服 多少 钱 ？ 这 件 很 贵 ， 不 想 买 这 件 。|Người nói không muốn mua thứ gì?|衣服|Bộ đồ này bao nhiêu tiền? Bộ này đắt quá, tôi không muốn mua.|这件 thay thế danh từ phía trước.
10|sppox sap sppddo|你 想 买 苹果 吗 ？ 苹果 很 便宜 ， 我 想 买 三 斤 苹果 。|Người nói chọn bao nhiêu cân?|三|Bạn muốn mua táo không? Táo rẻ lắm, tôi muốn mua ba cân.|斤 đứng sau số lượng.
11|saaap saap aappp|你 昨天 几 点 起床 ？ 我 六 点 起床 ， 八 点 开车 去 上班 。|Người trả lời làm gì lúc sáu giờ?|起床|Hôm qua bạn mấy giờ dậy? Tôi dậy lúc sáu giờ, tám giờ lái xe đi làm.|Mốc đầu chỉ lúc thức dậy.
11|Sspox sap saap|你 弟弟 是 大学生 吗 ？ 他 不 是 ， 他 在 医院 工作 。|Em trai làm việc ở đâu?|医院|Em trai bạn là sinh viên à? Không, em ấy làm ở bệnh viện.|不是 bác bỏ phỏng đoán.
12|sapx sap ppddo|你 今天 冷 吗 ？ 我 有点儿 冷 ， 想 喝 一点儿 热 水 。|Người trả lời muốn uống gì?|水|Hôm nay bạn lạnh không? Tôi hơi lạnh, muốn uống chút nước nóng.|热 bổ nghĩa cho 水.
12|Sspxx sapx aapo|你 妈妈 生病 了 吗 ？ 她 昨天 生病 了 ， 今天 没 去 公司 。|Hôm nay mẹ không đến đâu?|公司|Mẹ bạn ốm à? Hôm qua mẹ bị ốm, hôm nay không đến công ty.|昨天 và 今天 tách hai sự việc.
13|spppx p ppidddo|我 可以 问 一下 吗 ？ 可以 。 请 给 我 两 杯 热 茶 。|Khách gọi mấy ly trà?|两|Tôi hỏi chút được không? Được. Cho tôi hai ly trà nóng.|两杯 chỉ số ly.
13|sppox sapo ppiddo|您 要 喝 茶 吗 ？ 我 不 喝 茶 ， 请 给 我 一 杯 水 。|Sau khi từ chối trà, khách gọi gì?|水|Ông uống trà không? Tôi không uống trà, cho tôi một ly nước.|Đọc yêu cầu sau lời từ chối.
14|sappox aap Ssappo|他们 都 会 写 汉字 吗 ？ 不 都 会 。 我 妹妹 也 会 说 中文 。|Ai được nhắc là biết nói tiếng Trung?|妹妹|Họ đều biết viết chữ Hán à? Không phải tất cả. Em gái tôi cũng biết nói tiếng Trung.|不都 phủ định toàn bộ nhóm cùng biết viết.
14|spooo sssaaap sapo|老师 说 不要 看 电视 ， 我 和 妹妹 都 在 家 读书 。 我们 明天 写 汉字 。|Ngày mai họ dự định viết gì?|汉字|Thầy bảo đừng xem ti vi, tôi và em gái đều đọc sách ở nhà. Mai chúng tôi viết chữ Hán.|明天 xác định việc tiếp theo.
15|sapox saap tsssppo|你 今年 去 北京 吗 ？ 我 今年 不 去 ， 明年 我 和 妈妈 想 去 北京 。|Người nói định đi với ai?|妈妈|Năm nay bạn đi Bắc Kinh à? Năm nay tôi không đi, năm sau muốn đi cùng mẹ.|明年 nói về tương lai.
15|spx spoo saappx|西安 好玩儿 吗 ？ 我 觉得 很 好玩儿 。 你 明年 也 想 去 吗 ？|Hai người đang nói về thành phố nào?|西安|Tây An vui không? Tôi thấy rất vui. Năm sau bạn cũng muốn đi à?|也 liên kết hai người.`]]){
 for(const line of source.split('\n')){
  const [unit,frame,zh,q,answer,meaning,note]=line.split('|')
  const topic='cảnh '+unit+'-'+readingContrasts[level].length
  readingFrames[level][topic]=frame
  readingContrasts[level].push([topic,zh,q+' Gõ chữ Hán.',answer,meaning,note])
 }
}
Object.assign(readingFrames[2],{
 'hỏi giờ':'sapox saapo apo','gọi nước':'sppo sapo ppiddo',
 'hỏi nghề':'spox sapo Sspo','mượn sách':'spddox pddo pddo'
})
// One authored example per construction. Retain original sentence keys for history.
const readingExamples={1:[
 ["sở thích","哥哥 喜欢 吃 包子 ， 妹妹 喜欢 吃 面包 。","妹妹 thích ăn món gì?","bánh mì|bánh bao|Cả hai món","Anh trai thích ăn bánh bao, em gái thích ăn bánh mì.","Đọc món sau 喜欢吃 của 妹妹."],
 ["đơn hàng","请 给 我 三 杯 茶 ， 四 杯 水 。","Điền số lượng vào phiếu gọi món “茶 ___ 杯”.","三|3","Cho tôi 3 ly trà và 4 ly nước.","茶 là trà, 水 là nước.",true],
 ["nghề","弟弟 是 老师 ， 妈妈 是 医生 。","Ai là bác sĩ? Gõ cách gọi trong câu.","妈妈","Em trai là giáo viên, mẹ là bác sĩ.","老师 dạy học, 医生 khám bệnh."],
 ["phương tiện","妈妈 坐 出租车 去 学校 ， 爸爸 开车 去 书店 。","Người đi taxi đi đâu?","trường|nhà sách|bệnh viện","Mẹ đi taxi đến trường, ba lái xe đến nhà sách.","坐出租车 là đi taxi, 开车 là lái xe."],
 ["mua sắm","爸爸 买 了 包子 ， 没 买 米饭 。","Món nào không được mua? Gõ tên món.","米饭","Ba đã mua bánh bao, không mua cơm.","没买 phủ định hành động mua."],
 ["nơi gặp","上午 在 学校 前 见 ， 下午 在 超市 外边 见 。","Buổi sáng gặp ở đâu?","Trước trường|Bên ngoài siêu thị|Trước siêu thị","Sáng gặp trước trường, chiều gặp bên ngoài siêu thị.","前 chỉ phía trước, 外边 chỉ bên ngoài."],
 ["tặng sách","弟弟 给 爸爸 两 本 书 。","Ai nhận sách? Gõ cách gọi trong câu.","爸爸","Em trai tặng ba 2 quyển sách.","Người đứng sau 给 nhận sách."],
 ["bài 1","同学 ， 再见 ！ 老师 ， 谢谢 ！","Người nói cảm ơn ai?","thầy|bạn học|Cả hai","Chào tạm biệt bạn học! Cảm ơn thầy!","Xem cách gọi ngay trước 谢谢."],
 ["bài 2","我 认识 你 ， 不 认识 学生 。","Tôi không biết ai?","học sinh|bạn|Cả hai","Tôi biết bạn, không biết học sinh.","不 phủ định vế sau."],
 ["bài 3","我 的 姐姐 很 忙 ， 我 的 老师 不 忙 。","Ai không bận? Gõ đúng từ trong câu.","老师","Chị của tôi rất bận, thầy của tôi không bận.","Tìm người đứng trước 不忙."],
 ["bài 4","同学 有 两 个 孩子 ， 姐姐 有 三 个 孩子 。","Ai có hai con? Gõ đúng từ trong câu.","同学","Bạn học có hai con, chị có ba con.","三个孩子 là ba đứa con."],
 ["bài 5","妹妹 会 做 饺子 ， 妈妈 会 做 面条儿 。","Ai biết làm mì? Gõ đúng từ trong câu.","妈妈","Em biết làm sủi cảo, mẹ biết làm mì.","会做 chỉ khả năng làm món ăn."],
 ["bài 6","妈妈 今天 想 去 超市 买 牛奶 ， 爸爸 想 买 包子 。","Ai muốn mua bánh bao?","ba|mẹ|Cả hai","Hôm nay mẹ muốn đi siêu thị mua sữa, ba muốn mua bánh bao.","买 sau 去超市 nêu mục đích."],
 ["bài 7","爸爸 上午 八 点 上班 ， 姐姐 下午 五 点 下班 。","Ai tan làm lúc năm giờ?","chị|ba|Cả hai","Ba đi làm lúc tám giờ sáng, chị tan làm lúc năm giờ chiều.","下班 là tan làm."],
 ["bài 8","姐姐 今天 在 医院 工作 ， 妹妹 在 学校 工作 。","Ai làm ở bệnh viện?","chị|em|Cả hai","Hôm nay chị làm ở bệnh viện, em làm ở trường.","在 đứng trước nơi làm việc."],
 ["bài 9","姐姐 的 书 在 桌子 上 ， 哥哥 的 书 在 椅子 上 。","Sách của ai trên ghế? Gõ đúng từ trong câu.","哥哥","Sách của chị trên bàn, sách của anh trên ghế.","的 chỉ chủ sở hữu."],
 ["bài 10","哥哥 在 超市 买 两 斤 苹果 ， 妹妹 买 三 斤 。","Ai mua hai cân táo? Gõ đúng từ trong câu.","哥哥","Anh mua hai cân táo ở siêu thị, em mua ba cân.","Vế sau lược bỏ 苹果."],
 ["bài 11","妹妹 在 家 看 电视 ， 妈妈 正在 买 书 。","Ai đang mua sách? Gõ đúng từ trong câu.","妈妈","Em đang xem ti vi ở nhà, mẹ đang mua sách.","看电视 và 买书 là hai hoạt động khác nhau."],
 ["bài 12","妈妈 今天 觉得 有点儿 冷 ， 爸爸 想 喝 一点儿 水 。","Ai hơi lạnh?","mẹ|ba|Cả hai","Hôm nay mẹ hơi lạnh, ba muốn uống chút nước.","一点儿 chỉ lượng nước."],
 ["bài 13","爸爸 想 喝 两 杯 茶 ， 姐姐 想 喝 一 杯 水 。","Ai muốn uống nước?","chị|ba|Cả hai","Ba muốn uống hai ly trà, chị muốn uống một ly nước.","一杯水 là một ly nước."],
 ["bài 14","姐姐 和 妹妹 都 会 说 中文 ， 妹妹 也 会 写 汉字 。","Ngoài em, ai cũng biết nói tiếng Trung? Gõ đúng từ trong câu.","姐姐","Chị và em đều biết nói tiếng Trung, em còn biết viết chữ Hán.","都 áp dụng cho cả hai, 也 thêm một kỹ năng."],
 ["bài 15","姐姐 明年 想 去 北京 ， 哥哥 想 去 西安 。","Ai muốn đi Tây An? Gõ đúng từ trong câu.","哥哥","Sang năm chị muốn đi Bắc Kinh, anh muốn đi Tây An.","Ghép từng người với địa điểm sau 想去."]
],2:[
 ["hỏi giờ","你 今天 去 学校 吗 ？ 我 今天 不 去 学校 ， 明天 去 学校 。","Bạn cần ghi ngày đi học vào lịch. Gõ ngày được xác nhận.","明天","Hôm nay bạn đi học à? Hôm nay tôi không đến trường, mai tôi đến trường.","不去 bác bỏ hôm nay. 明天 mở đầu lịch mới."],
 ["gọi nước","你 想 喝 什么 ？ 我 不 喝 茶 ， 请 给 我 两 杯 水 。","Gõ tên đồ uống cần mang ra.","水","Bạn muốn uống gì? Tôi không uống trà, cho tôi hai ly nước.","Lời gọi món nằm sau 请给我."],
 ["hỏi nghề","你 是 医生 吗 ？ 我 不 是 医生 ， 我 姐姐 是 医生 。","Ai là bác sĩ? Gõ từ chỉ quan hệ.","姐姐","Bạn là bác sĩ à? Tôi không phải bác sĩ, chị tôi là bác sĩ.","不是 phủ định nghề của người trả lời."],
 ["mượn sách","你 有 三 本 书 吗 ？ 有 两 本 书 ， 没有 三 本 书 。","Gõ số sách thực có bằng chữ Hán.","两|二|2","Bạn có ba quyển sách không? Tôi có hai quyển, không có ba quyển.","三 là số trong câu hỏi, 两 là số được xác nhận.",true],
 ["đổi điểm","姐姐 想 去 学校 。 哥哥 不 想 去 学校 ， 想 去 医院 。 姐姐 和 哥哥 去 了 医院 。","Hai người cuối cùng đi đâu? Gõ địa điểm.","医院","Chị gái muốn đi trường. Anh trai muốn đi bệnh viện thay vì trường. Cả hai đã đi bệnh viện.","想 chỉ mong muốn. 去了 cho biết chuyến đi đã diễn ra."],
 ["chọn món","哥哥 爱 吃 包子 ， 也 爱 吃 面包 。 妹妹 不 爱 吃 包子 ， 爱 吃 面包 。","Nếu muốn chọn món cả hai đều thích, nên chọn gì?","bánh mì|bánh bao|Không có món chung","Anh trai thích cả bánh bao và bánh mì. Em gái không thích bánh bao nhưng thích bánh mì.","Loại món sau 不爱吃."],
 ["gộp đơn","哥哥 要 两 杯 茶 。 妹妹 要 三 杯 茶 。 妈妈 要 一 杯 水 。","Cần chuẩn bị tổng cộng mấy ly trà? Gõ số.","五|5","Anh trai gọi 2 ly trà, em gái gọi 3 ly trà, mẹ gọi một ly nước.","Chỉ cộng trà của anh trai và em gái, bỏ ly nước.",true],
 ["tìm người","妈妈 在 学校 工作 。 爸爸 在 书店 工作 。 哥哥 也 在 书店 工作 。","Ai làm khác nơi với hai người kia?","mẹ|ba|anh trai","Mẹ làm ở trường, ba và anh trai làm ở nhà sách.","也 cho biết anh trai làm cùng nơi với ba."],
 ["chuyển quà","爸爸 给 姐姐 一 本 书 。 姐姐 给 妹妹 一 个 苹果 。","Ai vừa nhận sách vừa tặng trái cây? Gõ cách gọi trong đoạn.","姐姐","Ba tặng chị gái một quyển sách. Chị gái tặng em gái một quả táo.","Tìm người đứng sau 给 lần đầu và trước 给 lần sau."],
 ["nghỉ làm","姐姐 今天 不 上班 。 妹妹 明天 不 上班 。 弟弟 今天 也 不 上班 。","Chỉ ai được nói rõ là nghỉ ngày mai?","em gái|chị gái|em trai","Chị gái nghỉ hôm nay, em gái nghỉ mai, em trai cũng nghỉ hôm nay.","也 nối hai người nghỉ hôm nay. Chỉ em gái được nhắc cùng 明天."],
 ["chênh lệch","哥哥 买 了 四 本 书 。 弟弟 买 了 两 本 书 。 妈妈 没 买 书 。","Hai người đã mua sách chênh nhau mấy quyển? Gõ số.","二|2","Anh trai mua 4 quyển, em trai mua 2 quyển, mẹ không mua.","Lấy 4 trừ 2.",true],
 ["tuyến đi","妹妹 昨天 去 了 学校 ， 今天 在 超市 工作 ， 明天 想 去 医院 。","Nơi nào mới chỉ nằm trong dự định?","bệnh viện|trường|siêu thị","Em gái hôm qua đi trường, hôm nay làm ở siêu thị, mai muốn đi bệnh viện.","明天想去 đánh dấu dự định ngày mai."],
 ["biết làm","弟弟 会 做 包子 。 爸爸 不 会 做 包子 ， 会 做 饺子 。 姐姐 也 会 做 包子 。","Ai được nói rõ là biết làm sủi cảo nhưng không biết làm bánh bao? Gõ cách gọi trong đoạn.","爸爸","Em trai biết làm bánh bao. Ba không biết làm bánh bao nhưng biết làm sủi cảo. Chị gái cũng biết làm bánh bao.","Cần thỏa cả hai điều kiện 不会做 và 会做."],
 ["bài 1","同学 ， 谢谢 ！ 不客气 ！ 老师 ， 再见 ！ 同学 ， 再见 ！","Ai vừa được cảm ơn vừa được chào tạm biệt?","bạn học|thầy|Cả hai","Cảm ơn bạn học! Không có gì! Tạm biệt thầy! Tạm biệt bạn học!","Tìm cách gọi lặp lại trước 谢谢 và 再见."],
 ["bài 2","我 认识 你 ， 你 也 认识 我 。 我 不 认识 学生 ， 学生 认识 我 。","Tôi và ai biết nhau?","bạn|học sinh|Cả hai","Tôi và bạn biết nhau. Tôi không biết học sinh, nhưng học sinh biết tôi.","Đối chiếu chủ ngữ trước 认识 ở hai vế cuối."],
 ["bài 3","我 的 姐姐 是 中国 人 ， 我 的 老师 是 泰国 人 。 你 认识 我 的 姐姐 吗 ？","Người được hỏi đến ở cuối là người nước nào? Gõ đúng từ trong câu.","中国","Chị của tôi là người Trung Quốc, thầy của tôi là người Thái. Bạn có biết chị của tôi không?","Nối người trong câu hỏi với quốc tịch ở đầu."],
 ["bài 4","同学 有 两 个 女儿 ， 没有 哥哥 。 姐姐 有 一 个 哥哥 ， 也 有 三 个 女儿 。","Ai có con gái nhưng không có anh trai? Gõ đúng từ trong câu.","同学","Bạn học có hai con gái, không có anh trai. Chị có một anh trai và ba con gái.","So sánh 两个 và 三个 trước 女儿."],
 ["bài 5","妹妹 喜欢 饺子 ， 不 会 做 饺子 。 妈妈 会 做 饺子 ， 今天 很 忙 。","Ai biết làm sủi cảo nhưng đang bận? Gõ đúng từ trong câu.","妈妈","Em thích sủi cảo nhưng không biết làm. Mẹ biết làm nhưng hôm nay rất bận.","Phân biệt sở thích và khả năng."],
 ["bài 6","妈妈 今天 想 去 超市 买 牛奶 ， 爸爸 也 想 去 。 爸爸 今天 很 忙 ， 明天 坐 出租车 去 超市 。","Ai muốn đi siêu thị để mua sữa hôm nay?","mẹ|ba|Cả hai","Hôm nay mẹ muốn đi siêu thị mua sữa. Ba cũng muốn đi nhưng hôm nay bận, mai mới đi taxi đến siêu thị.","Nối 也想去 với lịch ngày mai."],
 ["bài 7","爸爸 下午 五 点 下班 ， 姐姐 六 点 半 下班 。 我 想 六 点 坐 出租车 去 看 电影 。","Theo lịch, ai đã tan làm trước lúc tôi đi?","ba|chị|Cả hai","Ba tan làm lúc năm giờ chiều, chị lúc sáu rưỡi. Tôi muốn đi taxi xem phim lúc sáu giờ.","So sánh 五点 và 六点半 với 六点."],
 ["bài 8","姐姐 在 医院 工作 ， 妹妹 在 学校 工作 。 今天 下午 我 想 去 看 在 医院 工作 的 人 。","Ai làm ở nơi khác với người tôi muốn thăm?","em|chị|Cả hai","Chị làm ở bệnh viện, em làm ở trường. Chiều nay tôi muốn thăm người làm ở bệnh viện.","在医院工作的 bổ nghĩa cho 人."],
 ["bài 9","姐姐 和 哥哥 上午 去 书店 买 书 。 姐姐 买 的 两 本 书 在 桌子 上 ， 哥哥 买 的 那 本 在 椅子 上 。","Ai mua cuốn duy nhất nằm trên ghế? Gõ đúng từ trong câu.","哥哥","Sáng nay chị và anh đi nhà sách mua sách. Hai cuốn chị mua ở trên bàn, cuốn anh mua ở trên ghế.","那本 thay cho 那本书. Tìm người đứng trước 买的."],
 ["bài 10","苹果 很 贵 ， 哥哥 没 买 苹果 。 妹妹 在 学校 外边 的 超市 买 三 斤 便宜 的 苹果 。","Ai không mua táo vì giá cao? Gõ đúng từ trong câu.","哥哥","Táo đắt, anh không mua. Em mua ba cân táo rẻ ở siêu thị ngoài trường.","没买 phủ định việc mua của người đầu."],
 ["bài 11","妹妹 昨天 开车 去 医院 ， 今天 在 家 看 电视 。 妈妈 今天 也 去 医院 ， 坐 出租车 去 。","Ai đến bệnh viện sau và không tự lái xe? Gõ đúng từ trong câu.","妈妈","Hôm qua em lái xe đến bệnh viện, hôm nay đang xem ti vi ở nhà. Hôm nay mẹ cũng đến bệnh viện bằng taxi.","Đối chiếu 昨天 với 今天 và 开车 với 坐出租车."],
 ["bài 12","妈妈 昨天 生病 了 ， 今天 在 家 。 爸爸 觉得 有点儿 冷 ， 下午 想 去 医院 看病 。","Ai mới định đi khám chiều nay?","ba|mẹ|Cả hai","Hôm qua mẹ bị ốm, hôm nay ở nhà. Ba thấy hơi lạnh, chiều muốn đến bệnh viện khám.","生病了 cho biết sự thay đổi, 想 chỉ ý định."],
 ["bài 13","请 给 爸爸 一 杯 茶 ， 给 姐姐 两 杯 水 。 爸爸 今天 觉得 有点儿 冷 ， 想 喝 热 茶 。","Ai được gọi ít ly hơn và muốn đồ nóng?","ba|chị|Cả hai","Xin cho ba một ly trà và chị hai ly nước. Hôm nay ba hơi lạnh, muốn uống trà nóng.","So số ly sau mỗi cụm 给 rồi kiểm tra 热茶."],
 ["bài 14","姐姐 和 妹妹 都 会 说 中文 。 姐姐 会 读书 ， 不 会 写 汉字 。 妹妹 正在 给 老师 写 汉字 。","Ai đang viết cho giáo viên? Gõ đúng từ trong câu.","妹妹","Chị và em đều biết nói tiếng Trung. Chị biết đọc nhưng không biết viết chữ Hán. Em đang viết chữ Hán cho giáo viên.","Phân biệt khả năng chung sau 都 với phủ định sau đó."],
 ["bài 15","姐姐 和 哥哥 都 爱 北京 。 姐姐 明年 想 去 西安 ， 哥哥 觉得 北京 很 好玩儿 ， 明年 还 想 去 北京 。","Ai yêu Bắc Kinh nhưng dự định đi thành phố khác? Gõ đúng từ trong câu.","姐姐","Chị và anh đều yêu Bắc Kinh. Sang năm chị muốn đi Tây An, anh thấy Bắc Kinh rất vui nên muốn đi Bắc Kinh nữa.","都爱 nói về sở thích chung, 想去 nói về kế hoạch riêng."]
]}
const ACTIVITY_DEFS=[
 {key:'radicals',name:'Nhận mặt bộ thủ',group:0,stage:0,desc:'Nhớ hình dáng các bộ xuất hiện trong bài'},
 {key:'assembly',name:'Ráp thành chữ',group:1,stage:1,desc:'Đặt các thành phần vào đúng vị trí'},
 {key:'characters',name:'Nhớ chữ đơn',group:1,stage:1,desc:'Lật thẻ và ghép chữ đơn với hình'},
 {key:'words',name:'Ghép thành từ',group:2,stage:2,desc:'Ghép chữ thành từ và cụm giao tiếp'}
];
const REVIEW_BOARD_LIMIT=12;
const NAV_KEY='hanzi-match-navigation-v1';
let navigationData={version:1,coverage:{},sessions:{},lastSession:null,unlocked:1},playSession=null,hydrating=false,currentView='',cardHistory=false,cardClosing=false;
try{const saved=JSON.parse(gameStorage.getItem(NAV_KEY)||'null');if(saved?.version===1)navigationData=saved;else {for(let i=1;i<=3;i++)if(i===1||lessonState.done[i-1]&&[0,1,2].every(k=>lessonState.done[i-1][k]))navigationData.unlocked=i;}}catch{}
navigationData.coverage||={};navigationData.sessions||={};navigationData.unlocked=Math.max(1,Math.min(hskLessons.length,navigationData.unlocked||1));
function navPersist(serialized){try{gameStorage.setItem(NAV_KEY,serialized??JSON.stringify(navigationData));$('#appnotice').textContent='';return true}catch(error){if(gameStorage.atomicActions)throw error;$('#appnotice').textContent='Chưa lưu được tiến độ trên thiết bị. Đừng đóng trang lúc đang chơi.';return false}}
// Build the component and assembly boards from the same target characters.
function characterPath(cards){
 const tasks=[],pieces=[],visited=new Set();
 function visit(card){
  if(!card||visited.has(card.h))return;
  visited.add(card.h);
  const h=card.h;
  const whole=lessonRadicalCards.get(radicalByForm.get(h));
  if(whole){pieces.push(whole);return}
  const map=knowledgeComponentMap(h);
  for(const radical of map.radicals)pieces.push(lessonRadicalCards.get(radical));
  const tree=parseCharacterStructure(characterStructures[h]?.decomposition||'');
  const parts=[],slotLabels=[];
  function collect(node,position){
   if(node?.children){
    node.children.forEach((child,i)=>collect(child,[...position,idsLayouts[node.layout][i]]));
   }else{
    parts.push(node?.glyph);
    slotLabels.push(position.join(' · '));
   }
  }
  if(tree?.children)collect(tree,[]);
  const usable=glyph=>glyph && /^\p{Script=Han}$/u.test(glyph) && glyph!==h &&
   radicalInfo[radicalByForm.get(glyph)]?.[1]!==1;
  let task=hskAssembly[h]||assemblyData.find(t=>t.h===h);
  if(parts.length>=2 && parts.every(usable)){
   task={...task,parts,slotLabels,slotTree:tree,layout:'structured'};
  }
  if(!task?.parts || task.parts.length<2 || !task.parts.every(usable))return;
  for(const glyph of task.parts){
   const radical=map.branches.get(h)?.find(p=>p.glyph===glyph)?.radical||radicalByForm.get(glyph);
   if(radical)pieces.push(lessonRadicalCards.get(radical));
  }
  tasks.push({...card,...task,h});
 }
 cards.forEach(visit);
 return {tasks,pieces:uniqueCards(pieces.filter(Boolean))};
}
// A shape-only prerequisite is a session item, never an acquisition/SRS card.
// The modern IDS may use a one-stroke CJK glyph even when it is not a Kangxi radical.
const singleStrokeAssemblyForms=new Set(['乛','𠃌','乁','乀','𠃊','𠃍','𠃋','𠄌','𠄎','㇀','㇉','㇇']);
function playableAssemblyTask(task){
 return task.parts.every(h=>!singleStrokeAssemblyForms.has(h)&&radicalInfo[radicalByForm.get(h)]?.[1]!==1);
}
function assemblyPartRadical(task,index){
 const h=task.parts[index],branch=knowledgeComponentMap(task.h).branches.get(task.h)||[];
 const part=branch[index]?.glyph===h?branch[index]:branch.find(p=>p.glyph===h);
 return part?.radical||radicalByForm.get(h);
}
function assemblyShapeCard(h){
 if(!/^\p{Script=Han}$/u.test(h)||singleStrokeAssemblyForms.has(h)||radicalByForm.has(h))return null;
 return {h,p:'',m:'Thành phần cấu tạo',pos:'Thành phần chữ',kind:'component',componentOnly:true,support:true,bg:'#efe6d2',senseId:'shape-'+h};
}
function knownAssemblyShapes(){
 const known=new Set(acquired().filter(d=>!d.radical&&!d.componentOnly&&/^\p{Script=Han}$/u.test(d.h)).map(d=>d.h));
 for(const s of Object.values(navigationData.sessions))for(const h of sessionKnownShapes(s))known.add(h);
 return known;
}
// Shapes acknowledged in both text and image format within one session; compacted sessions keep the result.
function sessionKnownShapes(s){
 if(s.compacted)return s.compacted.shapes||[];
 const known=[];
 if(!s.componentPlanVersion)return known;
 const i=s.activities.findIndex(a=>a.key==='radicals');
 if(i<0)return known;
 const seen=new Map();
 // Acknowledged matches remain evidence even if due reconciliation
 // replaces the unfinished part of their original board.
 const collect=(key,b)=>{
  if(!key.startsWith(i+':')||!b||b.reviewSkipped||!['text','image'].includes(b.format))return;
  const pending=b.pendingMatchPreview?.d||(b.pending==='match'?b.lastMatch?.d:null);
  for(const d of b.roundHits||[])if(d.componentOnly&&cardId(d)!==(pending&&cardId(pending))&&
   (b.complete||(b.tiles||[]).filter(t=>t.done&&t.d&&cardId(t.d)===cardId(d)).length>=2)){
   const modes=seen.get(d.h)||new Set();modes.add(b.format);seen.set(d.h,modes);
  }
 };
 for(const [key,b] of Object.entries(s.boards))collect(key,b);
 for(const [key,history] of Object.entries(s.reviewReplacedBoards||{}))for(const b of history)collect(key,b);
 for(const [h,modes] of seen)if(modes.has('text')&&modes.has('image'))known.push(h);
 return known;
}
function assemblyShapePrerequisites(tasks,known=knownAssemblyShapes()){
 const required=new Map();
 for(const task of tasks)for(const [i,h] of task.parts.entries()){
  if(assemblyPartRadical(task,i)||known.has(h))continue;
  const card=assemblyShapeCard(h);
  if(card&&!required.has(h))required.set(h,card);
 }
 return [...required.values()];
}
function assemblyShapeExamples(h){
 return [...new Set(hskLessons.flatMap(l=>lessonPath([l.id]).tasks.filter(t=>t.parts.includes(h)).map(t=>t.h)))].slice(0,8);
}
const pathsByLesson=new Map();
function lessonPath(ids){
 const key=ids.join(',');
 if(!pathsByLesson.has(key))pathsByLesson.set(key,characterPath(lessonCharacters(ids)));
 return pathsByLesson.get(key);
}
function poolFor(kind,ctx){
 const ids=ctx.ids,lessons=hskLessons.filter(l=>ids.includes(l.id));let pool=[];
 if(kind==='characters')pool=lessonCharacters(ids);
 if(kind==='radicals')pool=uniqueCards([...lessons.flatMap(l=>l.radicals.map(h=>lessonRadicalCard(h,l)).filter(Boolean)),...lessonPath(ids).pieces]);
 if(kind==='words')pool=wordsWithPrerequisites(hskCards.filter(d=>curriculumMember(d,ids)&&d.kind==='word'&&!d.support));
 if(kind==='assembly')pool=lessonPath(ids).tasks;
 if(kind==='pairs'){const used=new Set();for(const l of lessons)for(const pair of l.pairs){if(pair.some(h=>used.has(h)))continue;for(const h of pair){used.add(h);const card=hskCards.find(d=>d.h===h&&d.lesson===l.id)||cardFor(h);pool.push({...card,lesson:l.id,support:card.lesson!==l.id||card.support})}}}
 if(ctx.type==='review'){
  if(kind==='assembly'){
   return characterPath((ctx.reviewIds||needsReview().map(cardId)).map(reviewCardFor).filter(Boolean)).tasks;
  }
  const legacy=kind==='radicals'?roots:kind==='characters'?familyData:kind==='words'?words:kind==='assembly'?assemblyData:familyData;
  pool=uniqueCards([...pool,...legacy]);const needed=new Set(ctx.reviewIds||needsReview().map(cardId));
  pool=kind==='pairs'?reviewFamilyPool(pool,needed):pool.filter(d=>needed.has(cardId(d)));
 }
 if(['review','challenge'].includes(ctx.type)&&kind!=='pairs'&&kind!=='words')pool.sort((a,b)=>(book[cardId(b)]?.wrong||0)-(book[cardId(a)]?.wrong||0));
 return pool;
}
function lessonContext(n){return {type:'lesson',lesson:n,ids:[n],origin:'#lesson/'+n}}
// Same-lesson homographs require independent recognition coverage. The
// historical 班 key cannot distinguish class from the component in 上班/下班.
// Use stable sense IDs even for restored pre-fix card snapshots. Assembly
// remains a single glyph task; do not split its shape-learning coverage.
const splitRecognitionCoverage=new Map([['班-class-7','班'],['part-7-班','班']]);
function coverageKey(card,activity){
 const id=cardId(card),glyph=splitRecognitionCoverage.get(id);
 if(glyph)return activity==='assembly'?glyph:id;
 return card.coverageId || card.h;
}
function targetsFor(n,k){return poolFor(k,lessonContext(n)).filter(card=>(k!=='words'||!card.prerequisiteOnly)&&(k!=='assembly'||playableAssemblyTask(card))).map(card=>coverageKey(card,k))}
function lessonCoverageSet(n,k){
 const covered=new Set(navigationData.coverage[n]?.[k]||[]);
 // Preserve the previous completion contract for historical ambiguous keys
 // without rewriting saves or claiming a specific sense was mastered.
 if(n===7&&k==='characters')for(const [id,glyph] of splitRecognitionCoverage)if(covered.has(glyph))covered.add(id);
 return covered;
}
function activityComplete(n,k){const target=targetsFor(n,k),covered=lessonCoverageSet(n,k);return target.length===0||target.every(h=>covered.has(h))}
lessonComplete=function(n){return ACTIVITY_DEFS.every(a=>activityComplete(n,a.key))};
unlockedLesson = n => hskLessons.some(lesson => lesson.id === n);
function studiedLesson(n) {
 const covered = Object.values(navigationData.coverage[n] || {}).some(items => items.length > 0);
 return covered || Object.values(lessonState.done[n] || {}).some(Boolean);
}
function studiedCards() {
 return new Set(hskLessons.filter(l=>studiedLesson(l.id)).flatMap(l=>ACTIVITY_DEFS.flatMap(a=>targetsFor(l.id,a.key))));
}
function lessonCount(n){return ACTIVITY_DEFS.filter(a=>targetsFor(n,a.key).length&&activityComplete(n,a.key)).length}
function lessonActivityCount(n){return ACTIVITY_DEFS.filter(a=>targetsFor(n,a.key).length).length}
function lessonGroupComplete(n,g){return ACTIVITY_DEFS.filter(a=>a.group===g).every(a=>activityComplete(n,a.key))}
function sessionTitle(s){return s.context.type==='lesson'?'Bài '+s.context.lesson+' · '+hskLessons[s.context.lesson-1].name:s.context.type==='review'?'Ôn chữ cần luyện':s.context.type==='challenge'?'Tổng ôn bài '+s.context.ids[0]+'–'+s.context.ids.at(-1):'Trộn bài '+s.context.ids.join(', ')}
function activeActivity(){return playSession?.activities[playSession.index]}
function boardKey(s=playSession){return s.index+':'+s.page}
function getSession(id){return navigationData.sessions[id]}
function sessionLink(s){return '#play/'+encodeURIComponent(s.id)}
// The same group/page mapping drives the lesson rows and the street progress.
function activityGroupPages(session,activity){
 const groups=groupsForSession(session),key=activity.key,paired=recognition(key);
 const rounds=groups[key]||[];
 const batches=groups.batchNumbers?.[key]||rounds.map((_,i)=>i+1);
 return [...new Set(batches)].map(number=>{
  const indices=batches.flatMap((n,i)=>n===number?[i]:[]);
  return {number,rounds:indices,pages:indices.flatMap(i=>paired?[2*i,2*i+1]:[i])};
 });
}
function activityGroupDone(session,index,pages){
 return pages.length>0&&pages.every(p=>!!session.boards[index+':'+p]?.complete);
}
function lessonActivityProgress(n){
 const session=getSession('lesson-'+n);
 return ACTIVITY_DEFS.flatMap(a=>{
  const targets=targetsFor(n,a.key);
  if(!targets.length)return [];
  const index=session?.activities.findIndex(x=>x.key===a.key)??-1;
  if(session?.groupedCurriculum&&index>=0){
   const groups=activityGroupPages(session,session.activities[index]);
   if(groups.length){
    const done=groups.filter(g=>activityGroupDone(session,index,g.pages)).length;
    const progress=groups.reduce((sum,g)=>{
     const fraction=g.pages.reduce((count,p)=>{
      const b=session.boards[index+':'+p];
      if(b?.complete)return count+1;
      const size=groupsForSession(session)[a.key][recognition(a.key)?Math.floor(p/2):p]?.length||1;
      return count+Math.min(.99,Math.max(0,(b?.matched||0)/size));
     },0)/g.pages.length;
     return sum+fraction;
    },0)/groups.length;
    return [{key:a.key,name:a.name,done,total:groups.length,progress,unit:'nhóm'}];
   }
  }
  // Historical lessons without a grouped checkpoint retain their recorded coverage.
  const covered=lessonCoverageSet(n,a.key);
  const done=targets.filter(h=>covered.has(h)).length;
  return [{key:a.key,name:a.name,done,total:targets.length,progress:done/targets.length,unit:'mục'}];
 });
}
function streetProgressText(progress){
 return progress.map(a=>a.name+': '+a.done+'/'+a.total+' '+a.unit).join(' · ');
}

function completionText(n){const p=lessonActivityProgress(n);if(p.length&&p.every(a=>a.unit==='nhóm'))return p.reduce((sum,a)=>sum+a.done,0)+' / '+p.reduce((sum,a)=>sum+a.total,0)+' nhóm hoạt động';return lessonCount(n)+' / '+lessonActivityCount(n)+' hoạt động'}
function escapeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

function streetGateStatus(ready,stamped,active){
 return !ready?(stamped?'Đã vượt qua · Hoàn thành ba bài để mở lại':'Hoàn thành ba bài để mở'):stamped?(active?'Đã vượt qua · Có lượt đang dở':'Đã vượt qua'):active?'Có lượt đang dở':'Đã mở';
}
function streetGate(ids){
 const key=ids.join('-'), ready=ids.every(lessonComplete);
 const session=getSession('challenge-'+key+'-all');
 const stamped=navigationData.streetStamps?.[key] || session?.finished;
 const lit=ready && (!stamped || (session && !session.finished && navigationData.lastSession===session.id));
 return `<button class="street-gate${lit?' gate-lit':''}" data-challenge="${ids.join(',')}" ${ready?'':'disabled'} aria-label="Tổng ôn bài ${ids[0]}–${ids.at(-1)} · ${streetGateStatus(ready,stamped,session&&!session.finished)}"><img class="gate-art" src="assets/pho/gate.webp" alt=""><span class="gate-plaque"><strong>Tổng ôn</strong><small>Bài ${ids[0]}–${ids.at(-1)}</small></span>${stamped?'<b class="red-seal">Đã qua</b>':ready?'':'<i class="gate-lock" aria-hidden="true"></i>'}</button>`;
}
function yardProp(id,viewBox,kind,art){
 const baseline=kind==='chess'?72:Number(viewBox.split(' ')[1])+Number(viewBox.split(' ')[3])-2;
 return `<svg class="street-prop ${kind}" viewBox="${viewBox}" aria-hidden="true"><defs><g id="yard-art-${id}">${art}</g><filter id="yard-ink-${id}" x="-30%" y="-50%" width="170%" height="220%"><feColorMatrix type="matrix" values="0 0 0 0 .33  0 0 0 0 .23  0 0 0 0 .15  0 0 0 .36 0"/><feGaussianBlur stdDeviation=".65 1.6"/></filter></defs><use href="#yard-art-${id}" transform="translate(0 ${baseline}) matrix(1 0 -.24 -.19 0 0) translate(0 -${baseline})" filter="url(#yard-ink-${id})"/><use href="#yard-art-${id}"/></svg>`;
}
function laneStillLife(id) {
 const cut=(file,frame,shape,key)=>`<svg viewBox="${frame}" overflow="visible"><defs><clipPath id="cut-${id}-${key}"><path clip-rule="evenodd" d="${shape}"/></clipPath></defs><image href="assets/${file}.webp" width="180" height="180" clip-path="url(#cut-${id}-${key})"/></svg>`;
 if ([2,5,8,11,14].includes(id)) {
  const chair=(key,x,y)=>`<g transform="translate(${x} ${y}) scale(.27)"><svg width="180" height="180">${cut('hsk/l9-6905-5b50','0 0 180 180','M50 85L83 73 87 14Q88 8 94 9L145 11 147 16 139 79 143 148 136 149 132 106 119 111 118 165 109 167 108 139 61 133 57 157 50 158 52 98Z M61 101L107 104 107 128 62 123Z M92 24L88 65 93 65 99 24Z M104 24L100 65 106 65 112 24Z M117 24L113 66 119 66 125 24Z M129 24L125 66 131 67 137 24Z',key)}</svg></g>`;
  const table=cut('hsk/part-684c','0 0 180 180','M9 57L65 31 166 41 167 46 159 50 158 130 151 132 149 112 125 136 124 161 115 164 114 111 70 105 29 130 28 146 19 149 18 65 9 62Z M30 78L63 80 63 99 30 119Z M72 81L113 87 113 103 72 97Z M126 80L149 62 149 102 126 126Z','table');
  return yardProp(id,'0 0 120 75','chess',`${chair('far',2,0)}<svg x="22" y="4" width="76" height="76">${table}</svg><g transform="matrix(.91 .095 -.57 .33 52 22)"><rect width="30" height="26" fill="#dfba82" stroke="#815e42"/><path d="M5 0v26m5 0V0m5 0v26m5 0V0m5 0v26M0 5h30M0 10h30M0 15h30M0 20h30" fill="none" stroke="#815e42" stroke-width=".7"/><circle cx="10" cy="10" r="2.3" fill="#45392b"/><circle cx="20" cy="15" r="2.3" fill="#f0e5cc"/></g>${chair('near',80,26)}`);
 }
 const vase=id%2===0;
 const frame=vase?'267 245 48 87':'15 246 86 84';
 const shape=vase?'M280 247L304 247 301 262 295 266 306 271Q320 286 301 325Q291 332 279 325Q261 294 274 277L284 269 279 265Z':'M18 253Q25 245 44 252L41 258Q51 269 43 283L47 284Q43 273 51 259L50 252 70 252 68 260Q78 271 69 284L78 284Q72 270 80 261L79 256 95 256 93 262Q103 274 95 284L102 286 101 293 96 296 96 327 89 328 87 317 29 318 28 328 18 328 18 298 12 294 12 288 24 284Q14 274 23 259Z M29 298L87 298 86 311 29 311Z';
 return yardProp(id,frame,'pottery',`<defs><clipPath id="pot-${id}"><path clip-rule="evenodd" d="${shape}"/></clipPath></defs><image href="assets/pho/shop-11.webp" width="400" height="353" clip-path="url(#pot-${id})"/>`);
}

// Pick one doorstep per block on load. Keep the layout stable while navigating.
const catStops = new Set();
const streetCatArt = shuffle(['lane-tabby','cat-sitting','cat-curled','cat-stretch','cat-loaf']);
// Positions are measured from the shop-side edge and its doorstep baseline.
const catNooks=[
 {x:9,y:-27}, {x:30,y:-33}, {x:39,y:-28}, {x:18,y:-39}, {x:34,y:-42}
];
const occupiedNooks=shuffle(catNooks);
let previousStops = [];
try { previousStops = JSON.parse(sessionStorage.getItem('lane-cat-stops') || '[]'); } catch {}
for(let i=0;i<hskLessons.length;i+=3){
 const block=hskLessons.slice(i,i+3).map(l=>l.id);
 const options=block.filter(id=>!Array.isArray(previousStops)||!previousStops.includes(id));
 catStops.add(shuffle(options.length?options:block)[0]);
}
try { sessionStorage.setItem('lane-cat-stops',JSON.stringify([...catStops])); } catch {}
const catCalls = ['cat-meow', 'cat-chirp', 'cat-mew', 'cat-trill', 'cat-double'];
let lastCatCall;
let catVoice;
const catAudio = new Map();
if(typeof Audio!=='undefined') for(const name of catCalls){try{const a=new Audio('assets/audio/'+name+'.mp3');a.preload='auto';a.load?.();catAudio.set(name,a)}catch{}}
function playCatVoice(){
 if(progress.sound===false || mixerLevels.effects===0 || document.hidden || activeSpeech)return;
 const choices=catCalls.filter(call=>call!==lastCatCall);
 lastCatCall=choices[Math.floor(Math.random()*choices.length)];
 catVoice?.pause();
 catVoice=catAudio.get(lastCatCall);
 if(catVoice&&mediaRouteUnavailable(catVoice)){
  discardMedia(catVoice);try{catVoice=new Audio('assets/audio/'+lastCatCall+'.mp3');catVoice.preload='auto';catAudio.set(lastCatCall,catVoice);catVoice.load?.();}catch{return;}
 }
 if(!catVoice || (typeof catVoice.readyState==='number' && catVoice.readyState<2))return;
 unlockAudio();setMediaVolume(catVoice,'effects',.17,!!audioContext&&audioContext.state!=='running');
 catVoice.currentTime=0;
 catVoice.play().catch(()=>{});
}
function catCardPool(){
 const learned=acquired().filter(d=>!d.radical&&!d.support);
 // The cat is an optional card encounter, never the scheduler. Gold cards
 // still have their real SRS due dates, but remain excluded from cat prompts.
 return {learned:learned.length>0,pool:learned.length?learned.filter(d=>(d.tier||0)<3):hskCards.filter(d=>d.lesson===1&&!d.radical&&!d.support)};
}
const paperwoodCatNooks=[[342,520],[848,840],[73,1068]];
function moveStreetCat(button){
 const oldStop=Number(button.dataset.catQuiz);
 if(!catStops.has(oldStop))return;
 const blockStart=Math.floor((oldStop-1)/3)*3,block=blockStart/3;
 const stops=hskLessons.slice(blockStart,blockStart+3).map(l=>l.id);
 const nextStop=shuffle(stops.filter(id=>id!==oldStop))[0];
 if(!nextStop)return;
 const slot=stops.indexOf(nextStop);
 if(button.classList.contains('pw-cat')){
  // The opt-in paperwood pilot uses absolute stage coordinates.
  const [x,y]=paperwoodCatNooks[slot];
  button.style.left=x/941*100+'%';button.style.top=y/1672*100+'%';
 }else{
  const next=document.querySelector('[data-street-stop="'+nextStop+'"]');
  if(!next)return; // Don't remove a visible cat if its destination isn't mounted.
  const nook=shuffle(catNooks.filter(n=>n!==occupiedNooks[block]))[0];
  occupiedNooks[block]=nook;
  button.style.setProperty('--cat-x',nook.x+'%');
  button.style.setProperty('--cat-y',(slot===1?Math.abs(nook.y)-19:nook.y)+'%');
  next.prepend(button);
 }
 button.dataset.catQuiz=String(nextStop);
 catStops.delete(oldStop);catStops.add(nextStop);
 try { sessionStorage.setItem('lane-cat-stops',JSON.stringify([...catStops])); } catch {}
}
function catReview(event){
 const button=event.currentTarget;
 if($('#detail').open||!catStops.has(Number(button.dataset.catQuiz)))return;
 const {learned,pool}=catCardPool();
 const card=pool[Math.floor(Math.random()*pool.length)];
 playCatVoice();
 const portrait=button.querySelector('img').cloneNode();
 moveStreetCat(button);
 if(!card){
  document.querySelector('.cat-praise')?.remove();
  const note=document.createElement('div');
  note.className='cat-praise';
  note.setAttribute('role','status');
  note.textContent=learned?'Miao~ các thẻ từ đã học đều có khung vàng!':'Miao~ chưa có thẻ từ phù hợp.';
  document.body.append(note);
  setTimeout(()=>note.remove(),3000);
  return;
 }
 showDetail(canonical(cardId(card))||card);
 if(!$('#detail').open)return;
 const greeting=document.createElement('p');
 greeting.className='cat-greeting';
 greeting.append(portrait,document.createTextNode(learned?'Miao~ xem lại từ này nha!':'Miao~ làm quen với chữ này nha!'));
 $('#detailbody').prepend(greeting);
 $('#detail').scrollTop=0;
}
function streetLesson(lesson,slot,catId){
 const id=lesson.id, session=getSession('lesson-'+id), done=lessonComplete(id), active=session&&!session.finished;
 const progress=lessonActivityProgress(id),summary=streetProgressText(progress);
 const status=(done?'Đã hoàn thành bài · ':'')+(active?'Có lượt đang dở · ':'');
 const dots=progress.map(a=>{
  const percent=a.progress>=1?100:a.progress<=0?0:Math.min(99,Math.max(1,Math.round(a.progress*100)));
  return '<i class="'+(percent===100?'filled':percent>0?'partial':'')+'" data-activity="'+a.key+'" style="--dot-progress:'+percent+'%" title="'+escapeText(a.name+': '+a.done+'/'+a.total+' '+a.unit)+'"></i>';
 }).join('');
 const catArt=streetCatArt[Math.floor((id-1)/3)%streetCatArt.length];
 const nook=occupiedNooks[Math.floor((id-1)/3)%occupiedNooks.length];
 const stray=catStops.has(id)?`<button type="button" class="lane-stray" style="--cat-x:${nook.x}%;--cat-y:${slot===1?Math.abs(nook.y)-19:nook.y}%" data-cat-quiz="${id}" aria-label="Mở thẻ từ cùng mèo"><img src="assets/pho/${catArt}.webp" alt="" decoding="async"></button>`:'';

 return `<div class="street-stop stop-${slot}${catId===id?' shop-lit':''}" data-street-stop="${id}">${stray}<a class="shop-front" href="#lesson/${id}" aria-hidden="true" tabindex="-1"><img class="lesson-shop" src="assets/pho/shop-${(id-1)%15+1}.webp" alt="" decoding="async" ${id>3?'loading="lazy"':''}></a><a class="shop-sign" href="#lesson/${id}" aria-label="Bài ${id} · ${lesson.name} · ${status}${escapeText(summary)}"><i class="sign-paint" aria-hidden="true"></i><span class="sign-number">${lesson.courseKey?lesson.course.toUpperCase()+" · "+lesson.number:"Bài "+id}</span><span class="sign-name">${lesson.name}</span><span class="sign-progress" title="${escapeText(summary)}" aria-hidden="true">${dots}</span>${done?'<b class="sign-check">✓</b>':''}</a>${active?`<a class="street-resume" aria-label="Tiếp tục bài ${id} · ${escapeText(session.activities[session.index]?.name||lesson.name)}" href="${sessionLink(session)}">Tiếp tục</a>`:''}</div>`;
}
// Private development feasibility pilot. Existing gameplay and storage remain the source of truth.
function paperwoodPilotEnabled(){return /(?:^\?|&)paperwoodPilot=1(?:&|$)/.test(location.search||'')}
function paperwoodPilotScene(group){
 const W=941,H=1672,root='assets/paperwood-pilot/';
 const pos=(x,y,w,h)=>'left:'+(x/W*100)+'%;top:'+(y/H*100)+'%;width:'+(w/W*100)+'%;height:'+(h/H*100)+'%';
 const img=(key,cls,x,y,w,h)=>'<img class="pw-layer '+cls+'" src="'+root+key+'.webp" alt="" style="'+pos(x,y,w,h)+'" decoding="async">';
 const progress=group.map(l=>lessonActivityProgress(l.id));
 const done=group.map(l=>lessonComplete(l.id));
 const active=group.map((l,i)=>{const s=getSession('lesson-'+l.id);return done[i]||studiedLesson(l.id)||progress[i].some(a=>a.progress>0)||!!(s&&!s.finished)});
 const rows=[[['teacher',102,350,77,190],['girl',262,397,61,151],['boy',333,397,53,153]],[['boytalk',595,624,95,215],['girltalk',729,628,90,211]],[['visitor',35,898,62,174]]];
 let art=img('environment','pw-background',0,0,W,H);
 rows.forEach((row,i)=>{if(active[i])row.forEach(([k,x,y,w,h])=>{art+=img(k,'pw-actor',x,y,w,h)})});
 art+=img('desk2','pw-occluder',557,706,319,162)+img('desk3','pw-occluder',19,983,371,109);
 ['flag-cn','flag-th','flag-fr'].forEach((key,i)=>{const x=246+i*36;art+=img('flag-stand','pw-flag',x,917,27,55)+img(key,'pw-flag',x+13,919,34,24)});
 const ids=group.map(l=>l.id),key=ids.join('-'),ready=done.every(Boolean),review=getSession('challenge-'+key+'-all'),stamped=!!(navigationData.streetStamps?.[key]||review?.finished);
 [[22,278,43,107,0],[875,536,42,105,1],[23,783,42,105,2],[283,1178,44,109,3],[708,1178,44,109,3]].forEach(([x,y,w,h,i])=>{art+=img('lamp','pw-lamp'+((i===3?ready:active[i])?' lit':''),x,y,w,h)});
 const catIndex=group.findIndex(l=>catStops.has(l.id));
 if(catIndex>=0){const [x,y]=paperwoodCatNooks[catIndex];art+='<button class="pw-cat" type="button" data-cat-quiz="'+ids[catIndex]+'" style="'+pos(x,y,44,50)+'" aria-label="Mở thẻ từ cùng mèo"><img src="'+root+'cat.webp" alt=""></button>'}
 const signPositions=[[235,205],[738,452],[224,715]];
 let signs=group.map((l,i)=>{
  const [x,y]=signPositions[i],summary=streetProgressText(progress[i]),s=getSession('lesson-'+l.id);
  const dots=progress[i].map(a=>{const percent=Math.max(0,Math.min(100,a.progress*100));return '<i class="pw-dot" data-activity="'+escapeText(a.key)+'" style="--pw-fill:'+percent+'%" title="'+escapeText(a.name+': '+a.done+'/'+a.total+' '+a.unit)+'"></i>'}).join('');
  return '<div class="pw-sign-slot" style="left:'+x/W*100+'%;top:'+y/H*100+'%"><a class="pw-sign" href="#lesson/'+l.id+'" aria-label="Bài '+l.id+' · '+escapeText(l.name)+' · '+(done[i]?'Đã hoàn thành bài · ':s&&!s.finished?'Có lượt đang dở · ':'')+escapeText(summary)+'"><strong>Bài '+l.id+(done[i]?' <span class="pw-check">✓</span>':'')+'</strong><span>'+escapeText(l.name)+'</span><span class="pw-dots" aria-hidden="true">'+dots+'</span></a>'+(s&&!s.finished&&!done[i]?'<a class="pw-resume" href="'+escapeText(sessionLink(s))+'">Tiếp tục</a>':'')+'</div>';
 }).join('');
 signs+='<button type="button" class="pw-sign pw-gate" data-challenge="'+ids.join(',')+'" '+(ready?'':'disabled')+' aria-label="Tổng ôn bài '+ids[0]+'–'+ids.at(-1)+' · '+streetGateStatus(ready,stamped,review&&!review.finished)+'"><strong>Tổng ôn 1'+(stamped?' ✓':'')+'</strong><span>'+(stamped?'Đã hoàn thành':ready?'Sẵn sàng':'Bài 1–3')+'</span></button>';
 return '<section class="pw-pilot" aria-label="Bản thử cảnh Bài 1 đến 3"><div class="pw-scene">'+art+signs+'</div></section><p class="pw-boundary">Bản thử Bài 1–3 · Bài 4–15 giữ giao diện hiện tại</p>';
}

// Living World is an opt-in navigation pilot, never a second learning engine.
let livingWorldBypassed=false,livingWorldViewState=null;
function livingWorldPilotEnabled(){return !livingWorldBypassed&&new URLSearchParams(location.search).get('livingWorld')==='1'}
function renderLivingWorldPilot(){
 const page=$('#learnpage');
 page.innerHTML='<section class="living-world-pilot" aria-label="Dạo hẻm"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0"><strong>Dạo hẻm · HSK 1</strong><button type="button" id="living-world-fallback" style="min-height:44px">Bản đồ cũ</button></div><p id="living-world-status" role="status">Đang mở bản đồ…</p><iframe id="living-world-frame" title="Bản đồ Living World HSK 1" referrerpolicy="no-referrer" style="display:block;width:100%;height:calc(100dvh - 156px);min-height:300px;border:0;border-radius:14px;background:#a4cddb"></iframe></section>';
 const frame=page.querySelector('#living-world-frame'),status=page.querySelector('#living-world-status');
 page.querySelector('#living-world-fallback').onclick=()=>{livingWorldBypassed=true;renderLearn()};
 frame.src='/assets/living-world/scene.html';
 // A network-only pilot may fail offline; the existing map remains one tap away.
 frame.addEventListener('error',()=>{status.textContent='Không tải được Living World. Dùng Bản đồ cũ để tiếp tục học.'});
}
window.addEventListener('message',e=>{
 if(!livingWorldPilotEnabled()||currentView!=='learn'||gameStorage.fenced||e.origin!==location.origin)return;
 const frame=document.getElementById('living-world-frame');if(!frame||e.source!==frame.contentWindow)return;
 const d=e.data;if(!d||typeof d!=='object')return;
 const status=document.getElementById('living-world-status');
 if(d.type==='paperwood:ready'){
  if(!d.ok){status.textContent='Không tải đủ tranh. Dùng Bản đồ cũ để tiếp tục học.';return}
  status.hidden=true;
  const gates={},names={},progress={};for(const l of hskLessons){names['h'+l.id]=l.name;progress['h'+l.id]={complete:lessonComplete(l.id)}}
  for(let i=0;i<5;i++)gates['g'+(i+1)]=[i*3+1,i*3+2,i*3+3].every(lessonComplete);
  frame.contentWindow.postMessage({type:'paperwood:init',gates,names,progress,state:livingWorldViewState},location.origin);return
 }
 if(d.type!=='paperwood:enter'||!['quick','walk'].includes(d.source)||typeof d.id!=='string')return;
 const lesson=/^h([1-9]|1[0-5])$/.exec(d.id),gate=/^g([1-5])$/.exec(d.id);
 if(!lesson&&!gate)return;
 const n=Number((lesson||gate)[1]),ids=gate?[n*3-2,n*3-1,n*3]:null;
 if(gate&&!ids.every(lessonComplete))return;
 const p=d.state;if(p&&Array.isArray(p.pos)&&p.pos.length===2&&p.pos.every(Number.isFinite)&&Array.isArray(p.scroll)&&p.scroll.length===2&&p.scroll.every(Number.isFinite)&&Number.isFinite(p.zoom))livingWorldViewState={pos:p.pos.slice(),scroll:p.scroll.slice(),zoom:p.zoom,follow:p.follow===true,facing:p.facing===-1?-1:1};
 if(lesson&&hskLessons.some(l=>l.id===n))go('#lesson/'+n);
 else if(gate)startContext({type:'challenge',ids,origin:'#learn',returnToStreet:true});
});
function renderLearn(){
 if(livingWorldPilotEnabled()){renderLivingWorldPilot();return}
 const last=getSession(navigationData.lastSession);
 const recent=last?.context.type==='lesson'&&!last.finished&&!lessonComplete(last.context.lesson)?last:null;
 const scenes=[];
 for(let i=0;i<hskLessons.length;i+=3){
  const group=hskLessons.slice(i,i+3);
  if(i===0&&group.length===3&&paperwoodPilotEnabled()){scenes.push(paperwoodPilotScene(group));continue}
  scenes.push(`<section class="street-scene" style="z-index:${hskLessons.length-i}" aria-label="Bài ${group[0].id} đến ${group.at(-1).id}"><div class="street-route">${group.map((l,k)=>streetLesson(l,k,recent?.context.lesson)).join('')}${group.map((lesson,slot)=>`<div class="lane-yard yard-${slot}" aria-hidden="true">${laneStillLife(lesson.id)}</div>`).join('')}${group.length===3?streetGate(group.map(l=>l.id)):''}</div></section>`);
 }
 $('#learnpage').innerHTML='<section class="alley-heading" aria-labelledby="alley-title"><div class="alley-heading-inner"><svg class="alley-ink" viewBox="0 0 683 210" aria-hidden="true"><defs><filter id="paper-key" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -2 -3 0 0 4.47"/></filter><clipPath id="header-art"><path clip-rule="evenodd" d="M0 0H683V210H540V137H145V210H0Z M215 40H470V112H215Z"/></clipPath></defs><image href="assets/pho/alley-banner.webp" width="683" height="210" clip-path="url(#header-art)" filter="url(#paper-key)"/></svg><h1 id="alley-title">Hẻm Hanzi</h1><p>Ghép Hán tự theo bài HSK 1</p></div></section>'+ '<div class="village-map">'+scenes.join('')+'</div>';
 $('#learnpage').querySelectorAll('[data-cat-quiz]').forEach(button=>button.onclick=catReview);
 $('#learnpage').querySelectorAll('[data-challenge]').forEach(button=>{
  const ids=button.dataset.challenge.split(',').map(Number);
  button.onclick=()=>{
   if(ids.every(lessonComplete))startContext({type:'challenge',ids,origin:'#learn',returnToStreet:true});
  };
 });
}
// Ask about the visible shape. For overlapping strokes, name the other part as a cue.
const layoutPracticeTargets={
 国:'玉',回:'口',问:'口',间:'日',房:'方',床:'木',店:'占',病:'丙',包:'巳',
 这:'文',还:'不',边:'力',道:'首',起:'己',超:'召',本:'一',中:'丨',坐:'土'
};
function componentQuestions(lesson){
 const questions=new Map();
 for(const card of hskCards.filter(c=>practisedIn(c,[lesson]) && !c.radical)){
  for(const h of card.h){
   const tree=parseCharacterStructure(characterStructures[h]?.decomposition||'？');
   if(!tree.children || !tree.children.every(n=>n?.glyph && n.glyph!=='？'))continue;
   const parts=tree.children.map(n=>n.glyph);
   if(!['⿰','⿱'].includes(tree.layout)){
    const part=layoutPracticeTargets[h];
    if(!part || !parts.includes(part))continue;
    const cue=tree.layout==='⿻'?'phần nào đan nét với '+parts.find(glyph=>glyph!==part):'phần nào nằm trong khung '+parts[0];
    const key=h+'-'+part;
    questions.set(key,{h,part,key,cue,parts});
    continue;
   }
   for(const [index,node] of tree.children.entries()){
    const part=node.glyph;
    if(part==='阝'||radicalByForm.has(part)||questions.has(part))continue;
    const position=idsLayouts[tree.layout][index].toLowerCase();
    questions.set(part,{h,part,key:part,cue:'phần nào nằm bên '+position,parts});
   }
  }
 }
 const covered=new Set([...questions.values()].map(q=>q.part));
 for(const card of hskCards.filter(c=>practisedIn(c,[lesson]) && !c.radical)){
  for(const character of card.h){
   for(const [h,branch] of componentMapFor(character).branches){
    const parts=branch.map(p=>p.glyph).filter(g=>g!=='phần nét khác');
    for(const {glyph:part,radical} of branch){
     if(!parts.includes(part))continue;
     const identity=part==='阝'?part+(radical||h):part;
     if(covered.has(identity))continue;
     covered.add(identity);
     const key='shape-'+identity;
     const info=lessonRadicalCards.get(radical);
     const explanation=info?part+' là '+(part===radical?'bộ '+part:'dạng của bộ '+radical)+' ('+info.m+').':'';
     questions.set(key,{h,part,key,identity,parts,cue:'thành phần nào xuất hiện',explanation});
    }
   }
  }
 }
 return [...questions.values()];
}
function bindComponentPractice(lesson){
 const box=document.querySelector('[data-component-practice]');
 if(!box)return;
 const questions=componentQuestions(lesson);
 if(!questions.length){box.hidden=true;return;}
 const body=box.querySelector('[data-question]');
 const progress=navigationData.componentPractice ||= {};
 function draw(){
  const done=new Set(progress[lesson]||[]);
  const q=questions.find(item=>!done.has(item.key));
  if(!q){
   body.innerHTML='<p>Đã nhận ra đủ '+questions.length+' thành phần.</p><button type="button">Luyện lại</button>';
   body.querySelector('button').onclick=()=>{progress[lesson]=[];navPersist();draw();};
   return;
  }
  const excluded=new Set(q.parts);
  for(const branch of componentMapFor(q.h).branches.values())for(const item of branch)excluded.add(item.glyph);
  const other=[...new Set([...questions.map(item=>item.part),'也','尔','未','巴'])].filter(h=>!excluded.has(h)&&h!==q.h);
  const choices=[q.part,...other.slice(0,2)];
  const slot=q.h.codePointAt(0)%choices.length;
  [choices[0],choices[slot]]=[choices[slot],choices[0]];
  body.innerHTML='<p>'+questions.filter(item=>done.has(item.key)).length+' / '+questions.length+' thành phần</p><p>Trong chữ <strong lang="zh">'+q.h+'</strong>, '+q.cue+'?</p><div>'+choices.map(h=>'<button type="button" data-part="'+h+'" lang="zh">'+h+'</button>').join(' ')+'</div><p aria-live="polite"></p><button type="button" data-continue hidden>Tiếp →</button>';
  const feedback=body.querySelector('[aria-live]'),next=body.querySelector('[data-continue]');
  for(const button of body.querySelectorAll('[data-part]'))button.onclick=()=>{
   if(button.dataset.part!==q.part){button.disabled=true;feedback.textContent='Thử nhìn lại chữ '+q.h+' rồi chọn lần nữa nhé.';return;}
   done.add(q.key);progress[lesson]=[...done];navPersist();
   feedback.textContent=(q.explanation?q.explanation+' ':'')+'Những phần nhận diện được trong '+q.h+' gồm '+q.parts.join(' + ')+'.';
   for(const choice of body.querySelectorAll('[data-part]'))choice.disabled=true;
   next.hidden=false;next.onclick=draw;
  };
 }
 box.ontoggle=()=>{if(box.open&&!body.firstChild)draw();};
}

function pendingLessonPrerequisite(n,key){
 const index=ACTIVITY_DEFS.findIndex(activity=>activity.key===key);
 return ACTIVITY_DEFS.slice(0,index).find(activity=>!activityComplete(n,activity.key));
}
function groupChoiceHTML(activity,page,number,cards,status,done,ready){
 return `<button class="activity-row group-choice" data-complete="${!!done}" data-activity="${activity.key}" ${ready?'':'disabled'} data-page="${page}"><span class="activity-copy"><span class="activity-heading"><b>Nhóm ${number}</b><span class="activity-meta">${status}</span></span><small lang="zh-CN">${cards.map(d=>d.h).join(' · ')}</small></span></button>`;
}
function lessonGroupChoices(session,activity){
 const index=session.activities.findIndex(a=>a.key===activity.key);
 if(index<0)return '';
 if(session.context.adaptiveSrs){
  return activity.plan.map((plan,page)=>{
   const cards=reviewBoardCards(session,index,page);
   if(!cards.length)return '';
   const snap=session.boards[index+':'+page],done=!!snap?.complete;
   const ready=groupAvailable(session,activity.key,page);
   const status=done?'Đã học':!ready?'Chưa mở':snap?.matched?'Còn '+Math.max(0,cards.length-snap.matched)+' mục':cards.length+' mục';
   return groupChoiceHTML(activity,page,page+1,cards,SRS_LABELS[plan.skill]+' · '+status,done,ready);
  }).join('');
 }
 const paired=recognition(activity.key);
 const groups=groupsForSession(session);
 if(groups.batchNumbers){
  return activityGroupPages(session,activity).map(({number:batch,rounds,pages})=>{
   const page=pages.find(p=>!session.boards[index+':'+p]?.complete)??pages.at(-1);
   const done=activityGroupDone(session,index,pages);
   const ready=groupAvailable(session,activity.key,page);
   const cards=session.reviewBoardOverrides?uniqueCards(pages.flatMap(p=>reviewBoardCards(session,index,p))):rounds.flatMap(i=>groups[activity.key][i]);
   if(!cards.length)return '';
   const remaining=rounds.reduce((sum,i)=>{
    const last=paired?2*i+1:i;
    const snap=session.boards[index+':'+last];
    return sum+(snap?.complete?0:Math.max(0,(session.reviewBoardOverrides?reviewBoardCards(session,index,last):groups[activity.key][i]).length-(snap?.matched||0)));
   },0);
   const started=pages.some(p=>session.boards[index+':'+p]?.complete||session.boards[index+':'+p]?.matched>0);
   const status=done?'Đã học':!ready?'Chưa mở':started?'Còn '+remaining+' mục':cards.length+' mục';
   return groupChoiceHTML(activity,page,batch,cards,status,done,ready);
  }).join('');
 }
 return groups[activity.key].map((cards,number)=>{
  const first=paired?2*number:number;
  const page=paired&&session.boards[index+':'+first]?.complete?first+1:first;
  const done=activityGroupDone(session,index,paired?[first,first+1]:[first]);
  const ready=groupAvailable(session,activity.key,page);
  const remaining=cards.length-(session.boards[index+':'+page]?.matched||0);
  const started=paired&&page>first||remaining<cards.length;
  const status=done?'Đã học':!ready?'Chưa mở':started?'Còn '+remaining+' mục':cards.length+' mục';
  return groupChoiceHTML(activity,page,groups.batchNumbers?.[activity.key]?.[number]??number+1,cards,status,done,ready);
 }).join('');
}
function groupPicker(session,activity){
 const choices=lessonGroupChoices(session,activity);
 const locked=choices.includes(' disabled');
 const reason=locked&&session.context.type==='lesson'?({radicals:'Hoàn thành bàn nhận mặt trước khi ghép hình.',assembly:'Học các bộ thủ cần dùng trước khi ráp chữ.',characters:'Ráp xong chữ rồi hoàn thành lần lượt hai bàn nhận mặt.',words:'Học các chữ và từ thành phần trước khi ghép từ.'})[activity.key]:'';
 return choices?`<details class="group-picker"><summary>${activity.name}</summary>${reason?'<small>'+reason+'</small>':''}${choices}</details>`:'';
}
// Formula-first learning. Roles without a single lexical category stay neutral.
const patternColors={time:'#d4e9f9',people:'#f4b6c3',verb:'#f8e7ad',noun:'#fae4e7',number:'#306447',measure:'#dcebbd',adjective:'#ddd0f0',grammar:'#dededc'};
const patternSyntaxRoles={subject:['Chủ ngữ','Người/vật được nói đến.'],object:['Tân ngữ','Đối tượng hoặc nội dung của động từ.'],predicate:['Vị ngữ','Nói gì về chủ ngữ; có thể chứa các vai trò khác.'],adverbial:['Trạng ngữ','Thời gian, nơi chốn, cách thức, mức độ hoặc phủ định.'],attribute:['Định ngữ','Bổ nghĩa cho danh từ.'],complement:['Bổ ngữ','Bổ sung kết quả, hướng, mức độ hoặc số lần cho hành động.']};
function renderPatternSlot(slot,value,exampleIndex=null){
 const category=slot.category||'neutral';
 return `<span class="pattern-slot${exampleIndex===null?'':' pattern-example-slot'}" data-category="${escapeText(category)}"${exampleIndex===null?'':` data-slot-index="${exampleIndex}"`}${patternColors[category]?` style="--pattern-color:${patternColors[category]}"`:''}>${escapeText(value)}</span>`;
}
const patternClauseDivider='<span class="pattern-clause-divider" aria-hidden="true"></span>';
function patternFormulaRole(slot){
 return Object.hasOwn(patternSyntaxRoles,slot.syntaxRole)?slot.syntaxRole:({'Chủ ngữ':'subject','Tân ngữ':'object','Vị ngữ':'predicate','Trạng ngữ':'adverbial','Định ngữ':'attribute','Bổ ngữ':'complement'})[slot.text]||'';
}
function renderPatternFormula(form){
 return '<div class="pattern-formula">'+form.map((slot,i)=>{
  const role=patternFormulaRole(slot);
  const html=renderPatternSlot(slot,slot.text);
  const divider=i&&patternFormulaRole(form[i-1])==='subject'&&role!=='subject'&&!/^(吗|呢|吧|了|[，。！？、])$/.test(slot.text);
  const cell=role?html.replace('class="pattern-slot"','class="pattern-slot pattern-formula-'+role+'"'):html;
  return divider?'<span class="pattern-formula-boundary">'+patternClauseDivider+cell+'</span>':(i?'<span class="pattern-plus" aria-hidden="true">+</span>':'')+cell;
 }).join('')+'</div>';
}
function renderAnnotatedHanzi(h,tokens){
 if(!Array.isArray(tokens)||tokens.map(t=>t[0]).join('')!==h)return escapeText(h);
 if(tokens.some(t=>!t[0]||(t[1]!==null&&!Object.hasOwn(patternColors,t[1]))||!Number.isInteger(t[2])||t[2]<0||t.slice(3).some(id=>!Number.isInteger(id)||id<0)||(t[1]===null&&t.slice(2).some(Boolean))))return escapeText(h);
 const ranges=[];
 for(const [index,role] of Object.keys(patternSyntaxRoles).entries()){
  let current=null;
  for(let i=0;i<tokens.length;i++){
   const group=tokens[i][index+2]||0;
   if(!group||current?.group!==group){current=null;if(group){current={role,group,start:i,end:i};ranges.push(current);}}
   else current.end=i;
  }
 }
 // Ranges may be nested (a clause as object, or a verb phrase as subject),
 // but must never cross. Each range opens and closes exactly once.
 for(const x of ranges)for(const y of ranges)if(x.start<y.start&&y.start<=x.end&&x.end<y.end)return escapeText(h);
 let html='',stack=[];
 for(let i=0;i<tokens.length;i++){
  const opening=ranges.filter(r=>r.start===i).sort((x,y)=>y.end-x.end||Object.keys(patternSyntaxRoles).indexOf(x.role)-Object.keys(patternSyntaxRoles).indexOf(y.role));
  for(const r of opening){
   html+='<span class="pattern-'+r.role+'" data-'+r.role+'="'+r.group+'">';
   // A decorative boundary is shown only for adjacent annotated S/P ranges.
   if(r.role==='predicate'&&ranges.some(s=>s.role==='subject'&&s.end===i-1))html+=patternClauseDivider;
   stack.push(r);
  }
  const [word,category]=tokens[i];
  html+=category?renderPatternSlot({category},word,0):escapeText(word);
  while(stack.length&&stack[stack.length-1].end===i){stack.pop();html+='</span>';}
 }
 return html;
}
function renderPatternExampleHanzi(h,pattern){
 return renderAnnotatedHanzi(h,pattern.exampleLexical?.[h]);
}
// Pattern exposure is measured, not inferred from lesson completion: the first time a learner opens the lesson's
// pattern panel, plays a pattern example or sees it as a card example sentence. Strongest source wins.
const patternIdsByText=new Map();
function patternIdsFor(h){
 if(!patternIdsByText.size)for(const [id,examples] of Object.entries(lessonPatternLexical))for(const base of Object.keys(examples))(patternIdsByText.get(base)||patternIdsByText.set(base,[]).get(base)).push(id);
 return patternIdsByText.get(h)||[];
}
function notePatternSeen(ids,via){
 const rank={card:1,panel:2,audio:3},seen=navigationData.patternSeen||={},now=Date.now();
 let changed=false;
 for(const id of ids){const old=seen[id];if(!old){seen[id]={at:now,via};changed=true}else if(rank[via]>rank[old.via]){seen[id]={...old,via};changed=true}}
 if(changed&&!gameStorage.fenced)navPersist();
 return changed;
}
function sentenceStructureControl(h, tokens){
 const markup=renderAnnotatedHanzi(h,tokens);
 if(markup===escapeText(h))return '';
 return `<button type="button" class="sentence-toggle" aria-label="Cấu trúc câu · ${escapeText(h)}" aria-pressed="false" title="Cấu trúc câu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 4H3v16h4m10-16h4v16h-4M8 9h8m-8 6h5"/></svg></button><template>${markup}</template>`;
}
function toggleSentenceStructure(button){
 const line=button.closest('.sentence-example')?.querySelector('.sentence-hanzi');
 const frame=button.nextElementSibling?.content;
 if(!line||!frame)return;
 const open=button.getAttribute('aria-pressed')==='true';
 if(open)line.textContent=line.textContent;
 else line.replaceChildren(frame.cloneNode(true));
 button.setAttribute('aria-pressed',String(!open));
}
function renderLessonPatterns(lesson){
 const groups=lesson.patternGroups||[];
 if(!groups.length)return '';
 const example=([h,p,m],pattern)=>`<article class="sentence-example"><div class="sentence-hanzi" lang="zh-CN">${escapeText(h)}</div><p class="example-pinyin">${escapeText(p)}</p><p>${escapeText(m)}</p><span class="sentence-actions">${sentenceStructureControl(h,pattern.exampleLexical?.[h])}<button type="button" data-pattern="${escapeText(h)}">${pattern.kind==='phrase'?'Nghe cụm từ':pattern.kind==='expression'?'Nghe' :'Nghe câu'}</button></span></article>`;
 return `<details class="lesson-vocabulary lesson-pattern-section"><summary>Mẫu câu trong bài<button type="button" class="pattern-help-button" data-pattern-help aria-label="Hướng dẫn học mẫu câu" aria-controls="pattern-help" aria-expanded="false" title="Hướng dẫn học mẫu câu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.1 1.9c-1 .8-1.6 1.3-1.6 2.6M12 16.5h.01"/></svg></button></summary><p id="pattern-help" class="pattern-help" hidden><span class="pattern-help-heading">Màu nền · Nhóm từ vựng</span><span class="pattern-help-legend">${Object.entries({time:'Thời gian',people:'Người & đại từ',verb:'Động từ',noun:'Danh từ & địa điểm',number:'Số từ',measure:'Lượng từ',adjective:'Tính từ & trạng thái',grammar:'Từ ngữ pháp'}).map(([category,label])=>renderPatternSlot({category},label)).join('')}</span><span class="pattern-help-heading">Vạch chủ–vị và màu viền</span><span class="pattern-help-legend pattern-help-clause"><span class="pattern-slot" data-category="neutral">Chủ ngữ</span>${patternClauseDivider}<span class="pattern-slot" data-category="neutral">Vị ngữ</span></span><span>Vạch đứng ngăn chủ ngữ và vị ngữ khi cả hai xuất hiện liền nhau. Chủ ngữ là phần được nói đến; vị ngữ là điều được nói về chủ ngữ.</span><span class="pattern-help-roles">${Object.entries(patternSyntaxRoles).filter(([role])=>role!=='subject'&&role!=='predicate').map(([role,[label,description]])=>`<span class="pattern-help-role"><span class="pattern-slot pattern-formula-${role}" data-category="neutral">${label}</span><span>${description}</span></span>`).join('')}</span><span>Bốn màu viền bao cả cụm tân ngữ, trạng ngữ, định ngữ và bổ ngữ; có thể lồng nhau. Mỗi từ giữ màu nền riêng. Cùng một từ có thể đổi vai trò theo câu. Không phải câu nào cũng có đủ sáu vai trò; thành phần trong ngoặc có thể lược khi phù hợp.</span></p><div class="lesson-pattern-groups">${[...groups].sort((a,b)=>Number(b.kind==='grammar')-Number(a.kind==='grammar')).map(group=>`<section class="sentence-pattern-group" data-pattern-group="${escapeText(group.id)}"><h3>${group.kind==='dialogue'?'Hội thoại '+group.id.slice(5):'Ngữ pháp '+group.id.slice(8)} · ${escapeText(group.title)}</h3><p>${escapeText(group.note)}</p>${group.structures.map(pattern=>`<article class="pattern-card" data-structure="${escapeText(pattern.id)}" data-pattern-kind="${escapeText(pattern.kind||'sentence')}"><h4>${escapeText(pattern.title)}</h4>${pattern.kind==='expression'?'':`<div class="pattern-forms">${pattern.forms.map(renderPatternFormula).join('')}</div>`}${pattern.note?`<p>${escapeText(pattern.note)}</p>`:''}<div class="sentence-examples">${(pattern.kind==='phrase'?pattern.phraseExamples:pattern.exampleIndices.map(i=>group.examples[i])).map(row=>example(row,pattern)).join('')}</div></article>`).join('')}</section>`).join('')}</div></details>`;
}
function bindPatternHelp(button){
 const details=button.closest('details'),help=details.querySelector('#pattern-help');
 const setOpen=open=>{help.hidden=!open;button.setAttribute('aria-expanded',String(open));};
 button.onclick=event=>{
  event.preventDefault();event.stopPropagation();
  const open=help.hidden||!details.open;
  if(open)details.open=true;
  setOpen(open);
 };
 details.addEventListener('toggle',()=>{if(!details.open)setOpen(false)});
}

function lessonRoomEnabled(n){return n===10&&new URLSearchParams(location.search).get('livingWorld')==='1'}
let lessonRoomManifestPromise=null;
function lessonRoomManifest(){
 if(!lessonRoomManifestPromise)lessonRoomManifestPromise=fetch('/assets/living-world/lesson-room-10.json').then(r=>{if(!r.ok)throw Error('Room asset '+r.status);return r.json()}).catch(e=>{lessonRoomManifestPromise=null;throw e});
 return lessonRoomManifestPromise;
}
async function mountLessonRoom(n,entries){
 if(!lessonRoomEnabled(n))return;
 const heading=$('#lessonpage .town-lesson-heading');
 if(!heading)return;
 try{
  const data=await lessonRoomManifest();
  if(!heading.isConnected||location.hash!=='#lesson/'+n||!lessonRoomEnabled(n))return;
  if(data.lesson!==n||data.width!==1000||data.height!==820)throw Error('Room registration mismatch');
  const scene=document.createElement('div');scene.className='lesson-room-scene';scene.setAttribute('aria-label','Gian hàng · chạm vào đồ vật để mở thẻ từ');
  scene.style.aspectRatio=data.width+'/'+data.height;
  const images=[];
  for(const layer of data.layers){
   if(!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(layer.src)||![layer.x,layer.y,layer.w,layer.h].every(Number.isFinite))throw Error('Invalid room raster');
   const card=layer.word?entries.find(c=>c.h===layer.word&&c.lesson===n&&!c.support):null;
   if(layer.word&&!card)throw Error('Missing lesson word '+layer.word);
   const img=new Image();img.src=layer.src;img.alt='';img.draggable=false;images.push(img);
   const el=card?document.createElement('button'):document.createElement('div');
   el.className='lesson-room-layer'+(card?' lesson-room-hotspot':'');
   el.dataset.roomLayer=layer.id;
   Object.assign(el.style,{left:100*layer.x/data.width+'%',top:100*layer.y/data.height+'%',width:100*layer.w/data.width+'%',height:100*layer.h/data.height+'%'});
   el.append(img);
   if(card){el.type='button';el.dataset.syllabus=cardId(card);el.setAttribute('aria-label','Mở thẻ '+card.h+' · '+card.m);el.onclick=()=>{if(!gameStorage.fenced&&heading.isConnected&&location.hash==='#lesson/'+n)showDetail(card)}}
   else el.setAttribute('aria-hidden','true');
   scene.append(el);
  }
  await Promise.all(images.map(i=>i.decode()));
  if(!heading.isConnected||location.hash!=='#lesson/'+n)return;
  const copy=document.createElement('div');copy.className='lesson-room-heading-copy';copy.append(...heading.childNodes);
  heading.classList.add('has-lesson-room');heading.replaceChildren(scene,copy);
 }catch(e){/* Original heading stays intact on a missing/unavailable room. */console.warn('Lesson room preview unavailable',e)}
}

function renderLessonPage(n){
 if(!unlockedLesson(n)){go('#learn',true);return}const l=hskLessons[n-1],existing=getSession('lesson-'+n),entries=hskCards.filter(d=>!d.support&&practisedIn(d,[n]));
 const menuSession=existing||makeSession(lessonContext(n));
 $('#lessonpage').innerHTML=`<a class="back-link" href="#learn">← Hẻm Hanzi</a><div class="hub-heading town-lesson-heading" style="--shop-art:url(assets/pho/shop-${(n-1)%15+1}.webp)"><span class="eyebrow">${l.courseKey?l.course.toUpperCase()+" · BÀI "+l.number:"BÀI "+String(n).padStart(2,'0')} · ${completionText(n)}</span><h1>${l.name}</h1><p lang="zh">${l.title} <span>· ${l.pinyin}</span></p></div><div class="lesson-start"><button id="startlesson" class="primary">${existing&&!existing.finished?'Tiếp tục · '+escapeText(existing.activities[existing.index]?.name||'Lượt đang dở'):lessonComplete(n)?'Ôn lại bài này':lessonCount(n)?'Tiếp tục bài học':'Bắt đầu bài học'} →</button></div><section class="lesson-section lesson-progress" aria-label="Bộ thẻ bài ${n}">${lessonSetSummary(n)}</section><section class="activity-plan lesson-section lesson-activities" aria-labelledby="lesson-activities-heading"><h2 id="lesson-activities-heading">Hoạt động trong bài</h2>${[0,1,2].map(g=>`<div class="activity-group"><h3>${stages[g].name}</h3>${ACTIVITY_DEFS.filter(a=>a.group===g).map(a=>{if(menuSession?.groupedCurriculum)return groupPicker(menuSession,a);const count=targetsFor(n,a.key).length,done=activityComplete(n,a.key),prior=pendingLessonPrerequisite(n,a.key);return `<button class="activity-row" data-complete="${!!(done&&count)}" data-activity="${a.key}" ${count&&!prior?'':'disabled'}><span class="activity-marker ${done&&count?'done':''}">${done&&count?'✓':String(ACTIVITY_DEFS.indexOf(a)+1).padStart(2,'0')}</span><span class="activity-copy"><span class="activity-heading"><b>${a.name}</b><span class="activity-meta">${count?done?'Đã học':(a.key==='pairs'?count/2+' cặp':count+' mục'):'Bỏ qua'}</span></span><small>${count?(prior?'Mở sau khi hoàn thành '+prior.name:a.desc):'Bài này chưa có nội dung phù hợp'}</small></span></button>`}).join('')}</div>`).join('')}${transferActivity(n)}</section><section id="lesson-resources" class="lesson-section lesson-resources" aria-labelledby="lesson-resources-heading"><h2 id="lesson-resources-heading">Tài liệu học</h2>${renderLessonPatterns(l)}<details class="lesson-vocabulary"><summary>Nội dung bài · ${entries.length} mục từ</summary><div class="syllabus-words">${entries.map(d=>`<button class="${vocabularyTint(d).trim()}" data-syllabus="${cardId(d)}">${d.h}<small>${d.p}${(d.coverageId||d.supplemental||d.lesson!==n) ? ' · '+d.m : ''}</small></button>`).join('')}</div><p>Nguồn: 新HSK教程1 · trang ${l.pages} (PDF ${l.pdfPages}). Bộ thủ và chữ thành phần là bài luyện bổ trợ.</p></details></section>${n>1?`<a class="secondary-link" href="#review?mix=${n-1},${n}">Ôn trộn bài ${n-1} và ${n} →</a>`:''}`;
 $('#startlesson').onclick=()=>startLesson(n);$('#lessonpage').querySelectorAll('button[data-activity]').forEach(b=>b.onclick=()=>startLesson(n,b.dataset.activity,Number(b.dataset.page)||0));bindSyllabus();mountLessonRoom(n,entries);document.querySelectorAll('[data-pattern-help]').forEach(bindPatternHelp);document.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{notePatternSeen(patternIdsFor(b.dataset.pattern),'audio');speak(b.dataset.pattern,b)});document.querySelector('#lessonpage .lesson-pattern-section')?.addEventListener('toggle',e=>{if(e.target.open)notePatternSeen(Object.keys(lessonPatternLexical).filter(id=>id.startsWith(n+'/')),'panel')});
}
function bindSyllabus(){document.querySelectorAll('[data-syllabus]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.syllabus;
 const lesson=Number(location.hash.match(/^#lesson\/(\d+)$/)?.[1]);
 showDetail(hskCards.find(card=>card.lesson===lesson && !card.support && cardId(card)===id) || cardFor(id));
})}
function reviewableCards(){
 if(SRS_ACTIVE)return srsEligibleEntries().filter(e=>srsCardStatus(e.item,e.card).due<=Date.now()||srsHasMistake(e.item,e.card)).map(e=>e.card);
 const eligible=studiedCards();
 return needsReview().filter(card=>eligible.has(coverageKey(card)));
}
// FSRS daily intake: at most SRS_DAILY_LIMIT distinct cards enter due review per local day.
// Cards count once they start (screening or a turn); open mistakes come first, then lowest recall.
const SRS_DAILY_LIMIT=60;
function srsDay(now){const d=new Date(now);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function srsDailyLedger(now){const day=srsDay(now),ledger=navigationData.srsDaily;return ledger?.day===day&&ledger.ids&&typeof ledger.ids==='object'?ledger:{day,ids:{}}}
function srsCappedCandidates(candidates,now,uniqueFace=null,completedToday=[]){
 const ledger=srsDailyLedger(now),mistake=e=>srsHasMistake(book[e.id]||e.item,e.card);
 const ordered=candidates.map(e=>({e,mistake:Number(mistake(e))})).sort((a,b)=>b.mistake-a.mistake).map(x=>x.e);
 const admitted=new Set([...Object.keys(ledger.ids).map(id=>srsIdentity(id,book[id])),...completedToday]);
 let room=Math.max(0,SRS_DAILY_LIMIT-admitted.size);
 const seen=new Set(),faces=new Set();
 return ordered.filter(e=>{
  const id=srsIdentity(e.id,e.item||e.card),face=uniqueFace?.(e);
  if(seen.has(id)||face&&faces.has(face))return false;
  if(!admitted.has(id)&&room<=0)return false;
  seen.add(id);if(face)faces.add(face);
  if(!admitted.has(id))room--;
  return true;
 });
}
// Project the appointment without writing until a real turn has been accepted.
function srsAdmissionDue(item,id,now){
 const due=srsCardStatus(item,reviewCardFor(id)||item,now).due;
 return due<=now&&(item.nextReviewAt??0)>now?due:item.nextReviewAt;
}
// Admitted cards also take the FSRS deadline as their stored appointment, which the recall commit checks.
function srsAdmit(ids,now=Date.now()){
 const ledger=srsDailyLedger(now);
 for(const id of ids){
  ledger.ids[id]=1;
  const item=book[id];
  if(item){const due=srsAdmissionDue(item,id,now);if(due!==item.nextReviewAt)item.nextReviewAt=due;}
 }
 navigationData.srsDaily=ledger;
 persist();navPersist();
}
// Separate FSRS skill deadlines from the learner's ordinary daily queue.
// Derive completed attempts from existing durable receipts/evidence, not a
// second mutable SRS history. An admitted but unanswered card is not done.
// Same visible spelling can exist on distinct sense IDs. Keep their SRS
// histories separate, but space the appearances rather than repeat a glyph
// to the learner. A radical and a vocabulary sense are different tasks.
function srsDailyFace(card){
 return card?.h?(card.radical||card.kind==='radical'||card.pos==='Bộ thủ'?'radical:':'word:')+String(card.h).normalize('NFC').trim():null;
}
function srsReviewedToday(now,entries){
 const allReviewed=new Set(),extraSkills=new Set();
 const day=srsDay(now),reviewed=new Set(),reviewedFaces=new Set(),assemblyAttempted=new Set(),charged=new Set();
 const today=at=>Number.isFinite(at)&&at<=now&&srsDay(at)===day;
 const identity=id=>srsIdentity(id,book[id]);
 const mark=(id,charge=true)=>{const key=identity(id);allReviewed.add(key);reviewed.add(key);if(charge)charged.add(key);const face=srsDailyFace(book[id]||reviewCardFor(id));if(face)reviewedFaces.add(face);};
 const add=(id,skill,charge=true)=>{mark(id,charge);if(skill==='assembly')assemblyAttempted.add(identity(id));};
 const sessions=navigationData.sessions;
 for(const session of Object.values(sessions)){
  if(!session.context?.dueBatch)continue;
  // Receipt timestamps belong to individual questions, not the last save.
  // An old correct structure-choice is not an actual assembly attempt.
  for(const e of session.screenReceipt?.observations||[])if(today(e.ratedAt??e.answeredAt??session.updated))mark(e.cardId);
  const targets=new Set((session.context.reviewIds||[]).map(identity));
  const started=Number(/^adaptive-(\d+)-/.exec(session.id)?.[1]);
  for(const key of Object.keys(session.skillAnswers||{})){
   try{
    const [id,skill]=JSON.parse(key),at=session.skillAnsweredAt?.[key];
    // Only infer same-day legacy answers if the whole session began today.
    // Updating another board tomorrow is not evidence about yesterday's answer.
    const answeredToday=Number.isFinite(at)?today(at):today(started)&&today(session.updated);
    if(answeredToday&&targets.has(identity(id))&&SRS_SKILLS.includes(skill))add(id,skill,!session.context.recallFullRepair);
   }catch{}
  }
 }
 // Supplemental answers are saved immediately without a session receipt.
 // Older snapshots may retain an observation but no navigation receipt.
 for(const {id,item} of entries){
  const shared=srsSharedItem(item,id);
  for(const skill of SRS_ALL_SKILLS){
   const h=shared.memorySrs?.[skill];
   const events=[...(Array.isArray(h?.events)?h.events:[]),...srsRetainedEvents(h)];
   if(h?.base)events.push(h.base);
   for(const e of events){
    if(!Array.isArray(e)||!today(e[0])||typeof e[1]!=='string')continue;
    if(e[1].startsWith('extra-')){const key=identity(id);extraSkills.add(srsAnswerKey(key,skill));allReviewed.add(key);charged.add(key);}
    else if(e[1].startsWith('due-screen-'))mark(id);
    else if(e[1].startsWith('adaptive-')){
     const session=sessions[e[1].split(':')[0]];
     // Practice prerequisites and queued remediation are not fresh intake.
     // Orphaned legacy evidence still fences repeat assessment conservatively.
     const charge=!session||!session.context?.recallFullRepair&&session.context?.reviewIds?.some(target=>identity(target)===identity(id));
     add(id,skill,!!charge);
    }
   }
  }
 }
 return {reviewed,reviewedFaces,assemblyAttempted,charged,allReviewed,extraSkills};
}
// A single daily admission pool for both core/supplemental lanes and actual
// independent assembly repairs. Each ordinary card is assessed at most once
// per local day; its other due skills remain due, without synthetic grades.
function srsDueDailyState(now=Date.now(),entries=srsEligibleEntries(),core=srsCandidateDue(now,entries)){
 const {reviewed,reviewedFaces,assemblyAttempted,charged,allReviewed,extraSkills}=srsReviewedToday(now,entries);
 const errors=smartDueRuntime()?queuedRecallErrors(now):[];
 const key=e=>srsIdentity(e.id,e.item||e.card);
 const queued=new Set(errors.map(key));
 const repairs=entries.filter(e=>e.item.assemblyRetry&&e.skills.includes('assembly')).map(e=>({...e,rows:[{skill:'assembly'}],independentRepair:true}));
 const repairIds=new Set(repairs.map(key));
 const extra=srsSupplementalCandidates(now,entries,extraSkills);
 const ordinary=e=>!reviewed.has(key(e))&&!reviewedFaces.has(srsDailyFace(e.card))&&!queued.has(key(e))&&!repairIds.has(key(e));
 const coreReady=core.filter(ordinary),extraReady=extra;
 const repairReady=repairs.filter(e=>!queued.has(key(e))&&!assemblyAttempted.has(key(e)));
 const planned=srsCappedCandidates([...repairReady,...coreReady,...extraReady],now,e=>e.independentRepair?null:srsDailyFace(e.card),charged);
 const admitted=new Set(planned.map(key));
 const allowed=e=>admitted.has(key(e));
 // Pending repair receipts have their own count, never duplicate them in
 // the ordinary due total. Count deferred real deadlines distinctly.
 const allDue=new Set([...core,...extra,...repairs].filter(e=>!queued.has(key(e))).map(key));
 const deferred=[...allDue].filter(id=>!admitted.has(id)).length;
 return {cards:planned.map(e=>e.card),core:coreReady.filter(allowed),supplemental:extraReady.filter(allowed),repairs:repairReady.filter(allowed),errors,deferred,reviewedCount:allReviewed.size,charged};
}
function dueReviewCards(cards=null){
 const now=Date.now();
 if(SRS_ACTIVE){
  const state=srsDueDailyState(now);
  const allowed=cards&&new Set(cards.map(c=>srsIdentity(cardId(c),c)));
  return allowed?state.cards.filter(c=>allowed.has(srsIdentity(cardId(c),book[cardId(c)]||c))):state.cards;
 }
 return (cards||reviewableCards()).filter(card=>(book[cardId(card)]?.nextReviewAt||0)<=now);
}
function dueReviewBatch(cards){
 const batch=[];
 for(const card of cards){
  if(batch.some(other=>visualConflict(card,other)))continue;
  batch.push(card);
  if(batch.length===REVIEW_BOARD_LIMIT)break;
 }
 return batch;
}
function dueGroups(){
 return Object.values(navigationData.sessions).filter(session=>session.context.dueBatch)
  .sort((a,b)=>(a.context.groupNumber||1)-(b.context.groupNumber||1));
}
// Preserve the original group/page layout; only prune externally resolved
// targets from unfinished boards. Never restore a snapshot against new cards.
function reviewBoardCards(session,index,page){
 const activity=session.activities[index];
 const original=activity.plan?(activity.plan[page]?.indices||[]).map(i=>activity.pool[i]):
  activityBoards(activity,session)[recognition(activity.key)?Math.floor(page/2):page]||[];
 const override=session.reviewBoardOverrides?.[index+':'+page];
 return override?original.filter(card=>override.includes(cardId(card))):original;
}
function nextUnfinishedDuePosition(session){
 if(session.groupedCurriculum&&session.groupPlanVersion>=1&&!session.legacyGroupLayout)return packedNextPosition(session);
 for(const [index,a] of session.activities.entries()){
  for(let page=0;page<activityPages(a,session);page++){
   if(!session.boards[index+':'+page]?.complete&&groupAvailable(session,a.key,page))return {index,page};
  }
 }
 return null;
}
function reconcileDueTurn(session){
 if(!session?.context.dueBatch||!session.context.started||session.finished)return false;
 if(retireUnplayedRecallGame(session))return true;
 if(session.context.adaptiveSrs)return reconcileAdaptiveTurn(session);
 const now=Date.now(),answers=session.recall?.answers||{};
 const ids=session.context.reviewIds||[];
 const remaining=ids.filter(id=>{
  const item=book[id];
  // A grade in this turn must not cancel its intentional second format/game.
  return !item||(SRS_ACTIVE?srsCardStatus(item,reviewCardFor(id),now).due<=now||srsHasMistake(item,reviewCardFor(id)):!item.nextReviewAt||item.nextReviewAt<=now||item.needsReview||item.assemblyRetry)||
   (answers[id]&&item.recallSession===session.id);
 });
 if(remaining.length===ids.length)return false;
 const fresh=remaining.length?makeSession({...session.context,reviewIds:remaining},'all',!session.componentPlanVersion):null;
 const allowed=new Map((fresh?.activities||[]).map(a=>[a.key,new Set(a.pool.map(cardId))]));
 // A retained solved card may still be awaiting its recall grade/preview.
 // Do not discard that checkpoint just because a different card was graded
 // elsewhere. Reconcile immediately after its dialog is acknowledged.
 const currentSnap=session.boards[session.index+':'+session.page];
 const currentActivity=session.activities[session.index];
 const pendingCard=currentSnap?.pendingMatchPreview?.d||(['match','assembly-reveal'].includes(currentSnap?.pending)?currentSnap.lastMatch?.d:null);
 const pendingId=session.pendingGrade||(pendingCard&&cardId(pendingCard));
 if(pendingId&&!currentSnap?.complete&&allowed.get(currentActivity?.key)?.has(pendingId)&&(!ids.includes(pendingId)||remaining.includes(pendingId)))return false;
 session.context.reviewIds=remaining;
 session.reviewBoardOverrides||={};
 session.reviewReplacedBoards||={};
 for(const [index,activity] of session.activities.entries()){
  const valid=allowed.get(activity.key)||new Set();
  for(let page=0;page<activityPages(activity,session);page++){
   const position=index+':'+page,snap=session.boards[position];
   if(snap?.complete)continue;
   const before=reviewBoardCards(session,index,page);
   if(before.every(card=>valid.has(cardId(card))))continue;
   // Keep the old checkpoint as history; preserve closed, solved cards on
   // a partial board by excluding them from its replacement.
   const pending=snap?.pendingMatchPreview?.d||((snap?.pending==='match'||snap?.pending==='assembly-reveal')?snap.lastMatch?.d:null);
   const solved=new Set((snap?.roundHits||[]).map(cardId));
   if(pending)solved.delete(cardId(pending));
   if(position===session.index+':'+session.page&&session.pendingGrade)solved.delete(session.pendingGrade);
   const keep=before.filter(card=>valid.has(cardId(card))&&!solved.has(cardId(card))).map(cardId);
   if(snap)(session.reviewReplacedBoards[position]||=[]).push(snap);
   session.reviewBoardOverrides[position]=keep;
   delete session.boards[position];
   if(!keep.length)session.boards[position]={complete:true,reviewSkipped:true};
   if(position===session.index+':'+session.page)delete session.pendingGrade;
  }
  if(Array.from({length:activityPages(activity,session)},(_,page)=>session.boards[index+':'+page]?.complete).every(Boolean)&&!session.completed.includes(activity.key))session.completed.push(activity.key);
 }
 const current=session.index+':'+session.page;
 if(!remaining.length||session.activities.every(a=>session.completed.includes(a.key))){
  session.finished=true;
  session.reviewClosed=true;
 }else if(session.boards[current]?.complete){
  const next=nextUnfinishedDuePosition(session);
  if(next){session.index=next.index;session.page=next.page}
 }
 session.updated=now;
 navPersist();
 return true;
}
function retireUnplayedRecallGame(s){
 if(!SRS_ACTIVE||!smartDueRuntime()||s.finished||!s.context.adaptiveSrs||!s.screenReceipt||s.screenReceipt.kind==='cumulative'||s.context.recallRepairSources)return false;
 const played=Object.values(s.boards).some(b=>b.complete||b.pending||b.pendingMatchPreview||b.matched>0||b.tries>0||b.wordIndex>0||b.roundHits?.length||b.selected?.length||b.assemblySlots?.some(Boolean));
 if(played||s.pendingGrade||Object.keys(s.skillAnswers||{}).length)return false;
 closeRecallGameForQueue(s);navPersist();return true;
}
function currentDueTurn(){
 // Retire only old unplayed screening-created boards. Actual in-progress
 // gameplay is never overwritten; this also applies on direct play links.
 const sessions=dueGroups().filter(s=>!s.finished&&(Object.keys(s.boards).length||s.context.started))
  .sort((a,b)=>b.updated-a.updated);
 for(const session of sessions){reconcileDueTurn(session);if(!session.finished)return session;}
}
// Priority is an explicit scheduling heuristic, not a prediction of recall.
function duePriority(card,now=Date.now()){
 const item=book[cardId(card)]||{};
 if(SRS_ACTIVE){
  if(srsHasMistake(item,card,now))return 100;
  const status=srsCardStatus(item,card,now);
  if(status.due>now)return 0;
  return Math.round(40+59*(status.risk===null?Math.min(1,Math.max(0,(now-status.due)/SRS_DAY)/7):1-Math.max(0,Math.min(1,status.risk))));
 }
 if(item.needsReview||item.assemblyRetry)return 100;
 const tier=Math.max(0,Math.min(3,Number(item.tier)||0));
 const interval=reviewIntervals[tier]||86400000;
 const overdue=Math.max(0,now-(item.nextReviewAt||0));
 return Math.round(40+20*(3-tier)/3+39*Math.min(1,overdue/interval));
}
function dueAffinity(card){
 const singles=reviewSingles([card]);
 const path=characterPath(singles);
 return new Set([...card.h].map(h=>'h:'+h).concat(
  (card.radical?[card]:path.pieces).map(d=>'r:'+cardId(d)),
  card.h.length>1?wordPrerequisites(card).map(d=>'w:'+d.h):[]));
}
// Count actual practice items, not just scheduled targets. A recognition
// item is played in both formats; assembly and composition each count once.
const DUE_WORK_LIMIT=36;
function duePracticeCount(session){
 return (session?.activities||[]).reduce((sum,a)=>sum+(session.context?.adaptiveSrs&&Array.isArray(a.plan)
  ?a.plan.reduce((n,page)=>n+page.indices.length,0):a.pool.length*(recognition(a.key)?2:1)),0);
}
function duePreviewSession(cards){
 return makeSession({type:'review',dueBatch:true,relatedDue:2,ids:[],reviewIds:cards.map(cardId),origin:'#review/due'});
}
function dueWorkload(cards){return duePracticeCount(duePreviewSession(cards));}
function dueGroupPriority(cards,now=Date.now()){
 if(!cards.length)return 0;
 const scores=cards.map(d=>duePriority(d,now));
 return Math.round(.7*Math.max(...scores)+.3*scores.reduce((a,b)=>a+b,0)/scores.length);
}
function dueLinkWeight(a,b){
 let weight=0;
 for(const link of a)if(b.has(link))weight+=link.startsWith('h:')?3:1;
 return weight;
}
function dueSimilarity(a,b){
 return dueLinkWeight(a.links,b.links)+(a.card.h.length===1&&b.card.h.length===1&&visualConflict(a.card,b.card)?4:0);
}
function planDueGroups(cards,now=Date.now()){
 const ranked=uniqueCards(cards).map(card=>({card,priority:duePriority(card,now),links:dueAffinity(card)}))
  .sort((a,b)=>b.priority-a.priority||(book[cardId(a.card)]?.nextReviewAt||0)-(book[cardId(b.card)]?.nextReviewAt||0)||cardId(a.card).localeCompare(cardId(b.card)));
 const groups=[];
 while(ranked.length){
  const size=Math.ceil(ranked.length/Math.ceil(ranked.length/REVIEW_BOARD_LIMIT));
  const group=[ranked.shift()];
  let workload=dueWorkload(group.map(x=>x.card));
  while(group.length<size&&ranked.length&&workload<=DUE_WORK_LIMIT){
   const anchor=ranked[0].priority;
   const candidates=ranked.slice(0,REVIEW_BOARD_LIMIT*2).filter(x=>x.priority>=anchor-10);
   const relatedStep=group.length%2===1;
   const rankedCandidates=candidates.map((candidate,index)=>{
    const similarities=group.map(other=>dueSimilarity(candidate,other));
    const strongest=Math.max(0,...similarities);
    const shared=similarities.reduce((sum,x)=>sum+x,0);
    const crowded=similarities.filter(x=>x>=3).length;
    // Prefer a connection for the second item, then a different cluster.
    // Repeated common characters cannot monopolize a group if alternatives fit.
    const score=relatedStep?Math.min(strongest,6)-3*Math.max(0,crowded-1):-shared;
    return {candidate,score,index};
   }).sort((a,b)=>b.score-a.score||a.index-b.index);
   let chosen=null;
   for(const {candidate} of rankedCandidates){
    const count=dueWorkload([...group,candidate].map(x=>x.card));
    if(count<=DUE_WORK_LIMIT){chosen=candidate;workload=count;break;}
   }
   if(!chosen)break;
   ranked.splice(ranked.indexOf(chosen),1);group.push(chosen);
  }
  groups.push(group.map(x=>x.card));
 }
 // Avoid a one-target tail when its whole path fits into a nearby, equally
 // urgent group. Never exceed either cap or move an urgent card behind normal cards.
 for(let i=groups.length-1;i>0;i--){
  if(groups[i].length!==1)continue;
  const card=groups[i][0],priority=duePriority(card,now);
  for(let j=i-1;j>=Math.max(0,i-3);j--){
   if(groups[j].length>=REVIEW_BOARD_LIMIT)continue;
   if(Math.abs(Math.max(...groups[j].map(d=>duePriority(d,now)))-priority)>10)continue;
   const combined=[...groups[j],card];
   if(dueWorkload(combined)>DUE_WORK_LIMIT)continue;
   groups[j]=combined;groups.splice(i,1);break;
  }
 }
 const firstError=g=>g.some(d=>duePriority(d,now)===100);
 return groups.sort((a,b)=>Number(firstError(b))-Number(firstError(a))||dueGroupPriority(b,now)-dueGroupPriority(a,now));
}
// Within a dependency-safe activity, separate consecutive lookalikes when
// possible. Word length and same-board dependency order remain hard rules.
function interleaveDueNodes(nodes,key){
 const remaining=[...nodes],ordered=[];
 const affinity=new Map(nodes.map(n=>[n,{card:n.card,links:dueAffinity(n.card)}]));
 while(remaining.length){
  const shortest=key==='words'?Math.min(...remaining.map(n=>n.card.h.length)):0;
  const available=remaining.filter(n=>(key!=='words'||n.card.h.length===shortest)&&n.deps.every(d=>!remaining.includes(d)));
  if(!available.length)return nodes;
  const previous=ordered.at(-1);
  const chosen=previous?available.reduce((best,n)=>dueSimilarity(affinity.get(n),affinity.get(previous))<dueSimilarity(affinity.get(best),affinity.get(previous))?n:best):available[0];
  ordered.push(chosen);remaining.splice(remaining.indexOf(chosen),1);
 }
 return ordered;
}
function pendingDueGroups(turn=null,cards=dueReviewCards()){
 const reserved=new Set(turn?.context.reviewIds||[]);
 return planDueGroups(cards.filter(d=>!reserved.has(cardId(d))));
}
function srsBoundedDueCandidates(candidates,includeIndependentRepair=true,fullRepair=false){
 const chosen=[];
 for(const entry of candidates){
  if(chosen.length>=REVIEW_BOARD_LIMIT)break;
  const next=[...chosen,entry];
  // A failed screen can require its tested skill, an unsupported screen can
  // require all due skills, and an unresolved assembly repair is independent.
  // Reserve enough room for that worst case before admitting the screen.
  const worst=includeIndependentRepair?next.map(e=>({...e,rows:srsRepairRows(e.card,e.rows)})):next;
  if(!chosen.length||duePracticeCount({context:{adaptiveSrs:1},activities:srsCandidatePlan(worst,REVIEW_BOARD_LIMIT,fullRepair).activities})<=DUE_WORK_LIMIT)chosen.push(entry);
 }
 return chosen;
}
function nextDueCards(){
 if(SRS_ACTIVE){const now=Date.now(),work=srsDueDailyState(now);
  return srsBoundedDueCandidates(smartDueRuntime()?splitRecallCandidates(work.core,now,work.errors).screenable:[...work.repairs,...work.core]).map(e=>e.card);
 }
 return pendingDueGroups()[0]||[];
}
// Phase 4.3c — development preview, never writes a learner grade.
// The bootstrap leaves smartReviewRuntime null until the activation gate passes.
let smartDueDraft=null,smartDueSelection=[],smartChallengeDraft=null;
let recallCheckpointBusy=false;
function recallKind(){const drawer=reviewDrawerKey();return drawer==='recall-challenge'?'cumulative':drawer==='due'?'due':null;}
function onRecallView(kind){return currentView==='review'&&recallKind()===kind;}
// Never reload automatically just because a lock or local write is slow.
// The write may still settle; keep the last confirmed checkpoint and expose
// explicit recovery rather than losing the active screen during a network outage.
function recallCheckpointNotice(){
 const notice=$('#appnotice');
 notice.textContent='';
 const label=document.createElement('span');label.textContent='Chưa xác nhận được lượt lưu trên máy.';notice.append(label);
 const retry=document.createElement('button');retry.type='button';retry.className='primary';retry.textContent='Mở lại để kiểm tra';
 retry.onclick=()=>location.reload();notice.append(retry);
}
function writeRecallCheckpoint(kind,draft,payload,apply){
 const storage=smartDueRuntime()?.checkpoint;
 if(!storage){apply();return;}
 if(recallCheckpointBusy)return;
 recallCheckpointBusy=true;
 const stall=setTimeout(recallCheckpointNotice,8000);
 const failed=error=>{
  clearTimeout(stall);
  if(!error?.lockWait){recallCheckpointNotice();return;}
  // No callback entered, so this checkpoint was not written. Retry the
  // exact answer rather than allowing a second answer or forcing reload.
  const notice=$('#appnotice');
  notice.textContent='';
  const label=document.createElement('span');label.textContent='Phiên khác đang lưu tiến độ.';notice.append(label);
  const retry=document.createElement('button');retry.type='button';retry.className='primary';retry.textContent='Thử lưu lại';
  retry.onclick=()=>{if(retry.disabled||!recallCheckpointBusy)return;retry.disabled=true;recallCheckpointBusy=false;writeRecallCheckpoint(kind,draft,payload,apply);};
  notice.append(retry);
 };
 let write;
 try{write=storage.write(kind,draft.checkpointRaw??null,payload)}catch(error){failed(error);return;}
 Promise.resolve(write).then(saved=>{
  clearTimeout(stall);
  if(!saved){recallCheckpointNotice();return;}
  $('#appnotice').textContent='';
  draft.checkpointRaw=saved.raw;recallCheckpointBusy=false;apply();
 }).catch(failed);
}
function saveRecallCheckpoint(kind,draft,turn,selection,apply){
 const payload={turn,selection:selection.slice(),...(kind==='due'?{priority:draft.priority}:{context:draft.session.context})};
 writeRecallCheckpoint(kind,draft,payload,apply);
}
function closeRecallCheckpoint(kind,draft,apply){
 writeRecallCheckpoint(kind,draft,null,apply);
}
function restoreRecallDraft(kind,saved){
 try{return readRecallDraft(kind,saved)}catch{return null;}
}
function readRecallDraft(kind,saved){
 const runtime=smartDueRuntime(),storage=runtime?.checkpoint;
 if(!storage||recallCheckpointBusy)return null;
 saved=saved===undefined?storage.read(kind):saved;
 const p=saved?.payload,t=p?.turn;
 if(!t||t.version!==1||!Array.isArray(t.items)||!t.items.length||t.items.length>12||!Array.isArray(p.selection)||!Number.isFinite(t.createdAt)||typeof t.sessionId!=='string')return null;
 if(new Set(t.items.map(i=>i?.id)).size!==t.items.length||t.items.some(i=>typeof i?.id!=='string'))return null;
 let cards,session,records=[];
 if(kind==='due'){
  if(!Number.isFinite(p.priority)||navigationData.sessions[t.sessionId]||currentDueTurn()||runtime.protocol.mergeCheckpoint(t,t).status!=='merged')return null;
  cards=recallDueCards().filter(c=>t.items.some(i=>i.id===cardId(c)));
  records=smartDueRecords(cards);
 }else{
  const ctx=p.context;
  if(ctx?.type!=='challenge'||!Array.isArray(ctx.ids)||ctx.ids.length!==3||!ctx.ids.every(lessonComplete)||navigationData.sessions[t.challengeId])return null;
  session=makeSession(ctx,'all');
  if(!session||session.id!==t.challengeId||JSON.stringify(ctx.ids)!==JSON.stringify(t.lessonIds))return null;
  const board=cumulativeRecallBoards(session).find(b=>b.index===t.position?.index&&b.page===t.position?.page);
  if(!board||JSON.stringify(board.cards.map(cardId))!==JSON.stringify(t.cardIds)||JSON.stringify(t.items.map(i=>i.id))!==JSON.stringify(t.cardIds))return null;
  cards=board.cards;
  if(cards.some(c=>!lessonComplete(c.lesson)||!(book[cardId(c)]?.seen>0||book[cardId(c)]?.cleanRounds>0)))return null;
 }
 // The saved plan is frozen; verify current identity and replay submitted
 // selections before exposing the old reveal or accepting a rating.
 let incomplete=false;
 for(const [index,i] of t.items.entries()){
  const q=i.question,st=i.state;
  if(!q){if(kind!=='due'||st!==null)return null;continue;}
  if(!st||q.cardId!==i.id||q.sessionId!==t.sessionId||q.context!==kind||q.questionId!=='q-'+index||q.repairRequired!==(kind==='due'?i.repairRequired:false)||!Array.isArray(q.options)||!Array.isArray(q.answer)||!Array.isArray(st.selected)||!['prompt','choices','reveal','done'].includes(st.stage))return null;
  const card=cards.find(c=>cardId(c)===i.id);
  const sameAppointment=kind!=='due'||records.some(r=>cardId(r.card)===i.id&&r.revision===i.revision&&r.dueAt===i.dueAt&&r.tier===i.tier&&r.repairRequired===i.repairRequired&&(i.memoryRevision===undefined||i.memoryRevision===r.memoryRevision));
  // No stale question is ever exposed or graded. Still validate its basic
  // checkpoint structure above; never use its old options for another card.
  if(kind==='due'&&(!sameAppointment||t.deferred?.includes(i.id)))continue;
  // A saved cumulative question must still be equivalent to the exact text board.
  // A valid reading/meaning question is not interchangeable with glyph recognition.
  if(kind==='cumulative'&&(q.modality!=='meaning-to-glyph'||q.ordered!==false||card?.componentOnly||card?.radical||!card||[...card.h].length!==1||!session.context.ids.includes(card.lesson)))return null;
  if(!card||!runtime.engine.validateFrozenQuestion({...card,senseId:i.id},q,kind==='due'?smartDueRecords([card])[0]?.parts:undefined))return null;
  if(incomplete&&st.stage!=='prompt')return null;
  if(st.stage!=='done')incomplete=true;
  let replay=runtime.engine.start(q);
  if(st.optionsShown)replay=runtime.engine.transition(q,replay,{type:'show-options'});
  if(st.hintUsed)replay=runtime.engine.transition(q,replay,{type:'hint'});
  if(['reveal','done'].includes(st.stage)){
   replay=runtime.engine.transition(q,replay,st.outcome==='skipped'?{type:'skip'}:{type:'submit',ids:st.selected});
   if(!Number.isFinite(st.answeredAt)||st.answeredAt<t.createdAt)return null;
  }
  if(st.stage==='done'){
   replay=runtime.engine.transition(q,replay,{type:'rate',remembered:st.selfRating});
   if(!Number.isFinite(st.ratedAt)||st.ratedAt<st.answeredAt||!runtime.engine.result(q,st))return null;
  }
  for(const k of ['stage','optionsShown','hintUsed','outcome','selfRating'])if(replay[k]!==st[k])return null;
  if(JSON.stringify(replay.selected)!==JSON.stringify(st.selected))return null;
 }
 const entry=kind==='due'?runtime.review.current(t):t.items.find(i=>i.question&&i.state.stage!=='done');
 if(p.selection.length&&(!entry?.question.ordered||entry.state.stage!=='choices'||p.selection.length>entry.question.answer.length||new Set(p.selection).size!==p.selection.length||p.selection.some(id=>!entry.question.options.some(o=>o.id===id))))return null;
 const draft={turn:t,cards:new Map(cards.map(c=>[cardId(c),c])),selection:p.selection.slice(),checkpointRaw:saved.raw,...(kind==='due'?{priority:p.priority}:{session})};
 if(kind==='due')reconcileDueScreenDraft(draft,Date.now(),records);
 return draft;
}

function activeRecallDraft(){const kind=recallKind();return kind==='cumulative'?smartChallengeDraft:kind==='due'?smartDueDraft:null;}
function activeRecallReview(){const runtime=smartDueRuntime(),kind=recallKind();return kind==='cumulative'?runtime?.cumulative:kind==='due'?runtime?.review:null;}
function cumulativeRecallBoards(session){return packedPositions(session).filter(p=>session.activities[p.index]?.key==='characters'&&p.page%2===0).map(p=>({...p,cards:activityBoards(session.activities[p.index],session)[p.page/2]||[]}));}
// A dense 12-card board may mix entries with and without a validated recall
// question. Only if no full text board can be assessed, split one untouched
// board inside its existing dependency batch. Freeze the exact split in the
// context so restored checkpoints and committed sessions rebuild the same plan.
function prepareCumulativeRecallBoard(session,eligible){
 if(session.context.type!=='challenge'||!session.groupedCurriculum||session.context.cumulativeSplit||
    session.finished||Object.keys(session.boards||{}).length||session.completed?.length)return false;
 const boards=cumulativeRecallBoards(session);
 if(boards.some(b=>b.cards.length&&b.cards.every(eligible)))return false;
 let best=null;
 for(const b of boards){
  const ids=b.cards.map(cardId);
  if(ids.length<4||new Set(ids).size!==ids.length)continue;
  const picked=b.cards.filter(eligible).slice(0,ids.length-2).map(cardId);
  if(picked.length>=2&&(!best||picked.length>best.picked.length))best={version:1,board:ids,picked};
 }
 if(!best)return false;
 session.context={...session.context,cumulativeSplit:best};
 curriculumGroups.delete(session);
 return true;
}
function startCumulativeRecallPreview(session){
 const runtime=smartDueRuntime();
 if(!runtime?.cumulative||!session.context.ids.every(lessonComplete))return false;
 if(recallCheckpointBusy)return true;
 const saved=runtime.checkpoint?.read('cumulative');
 const restored=smartChallengeDraft||restoreRecallDraft('cumulative',saved);
 if(restored&&restored.session.id===session.id){smartChallengeDraft=restored;go('#review/recall-challenge');return true;}
 if(restored)return false;
 const boards=cumulativeRecallBoards(session);
 const now=Date.now();
 const faceDue=c=>SRS_ACTIVE&&srsCardStatus(book[cardId(c)],c,now).dueSkills.includes('face');
 const turn=runtime.cumulative.begin({session,boards,faceDue,studied:c=>lessonComplete(c.lesson)&&!!(book[cardId(c)]?.seen>0||book[cardId(c)]?.cleanRounds>0),now:Date.now(),attemptId:'cumulative-screen-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)});
 if(!turn)return false;
 smartChallengeDraft={turn,session,cards:new Map(boards.find(b=>b.index===turn.position.index&&b.page===turn.position.page).cards.map(c=>[cardId(c),c]))};
 const draft=smartChallengeDraft,origin=location.hash;draft.checkpointRaw=saved?.raw??null;draft.selection=[];
 // The checkpoint remains resumable if the learner leaves while saving.
 // Never force navigation from an unrelated page after the write resolves.
 saveRecallCheckpoint('cumulative',draft,turn,[],()=>{if(location.hash===origin&&smartChallengeDraft===draft){gameTone('opening');smartDueSelection=[];go('#review/recall-challenge');}});return true;
}
function smartDueRuntime(){
 return typeof smartReviewRuntime!=='undefined'?smartReviewRuntime:null;
}
// A previously started screening must remain resumable even after midnight
// or a concurrent admission fills today's intake. It is not a new admission.
function recallDueCards(){
 return SRS_ACTIVE?srsDueCandidates(srsEligibleEntries(),Date.now()).map(e=>e.card):dueReviewCards();
}
// Screening must assess a skill that is actually due. A correct answer to
// a different, early FSRS skill cannot be accepted as a spaced repetition.
function srsRecallModalities(item,card,now){
 const projection=srsCardStatus(item,card,now),due=new Set(projection.dueSkills);
 const modes=[];
 if(due.has([...card.h].length>1?'composition':'face'))modes.push('meaning-to-glyph');
 if([...card.h].length>1&&due.has('face'))modes.push('whole-word');
 if(due.has('meaning'))modes.push('glyph-to-meaning');
 if(due.has('assembly'))modes.push('structure');
 // Reading has no FSRS skill; preserve its legacy use for unmeasured due cards.
 if(projection.rows.some(row=>due.has(row.skill)&&row.retrievability===null))modes.push('glyph-to-reading');
 return modes;
}
function dueMemoryRevision(item,id){
 const shared=srsSharedItem(item,id);
 // A supplemental or adaptive skill can change without touching any of
 // the 12 legacy gradeRevision fields. Freeze the actual scheduler state.
 return supplementalFingerprint([shared.memoryInitialDue??null,shared.memoryLegacyDue??null,SRS_ALL_SKILLS.map(k=>srsFold(shared.memorySrs?.[k])),shared.memoryConflicts||[]]);
}
function smartDueRecords(cards,admitAt=null){
 const runtime=smartDueRuntime();
 if(!runtime)return [];
 return cards.flatMap(card=>{
  const id=cardId(card),stored=book[id];
  if(!stored)return [];
  const item=admitAt===null?stored:{...stored,nextReviewAt:srsAdmissionDue(stored,id,admitAt)};
  const task=!card.radical&&[...card.h].length===1?characterPath([card]).tasks.find(t=>t.h===card.h&&playableAssemblyTask(t)):null;
  return [{card:{...card,senseId:id},tier:item.tier||0,dueAt:item.nextReviewAt??0,revision:runtime.protocol.gradeRevision(item),repairRequired:!!item.assemblyRetry&&(!SRS_ACTIVE||!!task),parts:task?.parts,...(SRS_ACTIVE?{allowedModalities:srsRecallModalities(item,card,admitAt??Date.now()),memoryRevision:dueMemoryRevision(stored,id)}:{})}];
 });
}
// Preserve the frozen group and every valid answer; only stale cards
// leave the active cursor. On resume after midnight compare the day of
// each actual answer, rather than counting all old answers as today's.
function reconcileDueScreenDraft(draft,now=Date.now(),records=null){
 const runtime=smartDueRuntime(),review=runtime?.review;
 const ids=new Set(draft.turn.items.map(i=>i.id));
 const cards=recallDueCards().filter(c=>ids.has(cardId(c)));
 records=records??smartDueRecords(cards);
 if(!review?.reconcile)return records;
 const excluded=[];
 if(SRS_ACTIVE){
  const daily=new Map(),entries=srsEligibleEntries();
  for(const item of draft.turn.items){
   const card=cards.find(c=>cardId(c)===item.id);if(!card)continue;
   const at=item.state?.ratedAt??item.state?.answeredAt??now,day=srsDay(at);
   if(!daily.has(day)){const end=new Date(at);end.setHours(23,59,59,999);daily.set(day,srsReviewedToday(Math.min(now,end.getTime()),entries));}
   const state=daily.get(day);
   if(state.reviewed.has(srsIdentity(item.id,book[item.id]))||state.reviewedFaces.has(srsDailyFace(card)))excluded.push(item.id);
  }
 }
 const before=review.current(draft.turn)?.question.questionId;
 const next=review.reconcile(draft.turn,records,now,excluded);
 if(review.current(next)?.question.questionId!==before)draft.selection=[];
 draft.turn=next;draft.cards=new Map(cards.map(c=>[cardId(c),c]));
 return records;
}
// Inspect actual constructible questions, not merely bank availability. Missing
// options (including exact-sense drift) must never count as forgotten cards.
function splitRecallCandidates(candidates,now=Date.now(),errors=queuedRecallErrors(now)){
 const runtime=smartDueRuntime(),screenable=[],unsupported=[];
 if(!runtime)return {screenable:candidates,unsupported,freshCount:candidates.length};
 const queued=new Set(errors.map(e=>srsIdentity(e.id,e.item||e.card)));
 for(const e of candidates){
  if(queued.has(srsIdentity(e.id,e.item||e.card)))continue;
  const records=smartDueRecords([e.card],now);
  if(SRS_ACTIVE)for(const r of records)r.allowedModalities=r.allowedModalities.filter(m=>m!=='glyph-to-reading');
  const probe=records.length&&runtime.review.begin({sessionId:'due-probe',records,now,rng:()=>0});
  (probe?.items?.[0]?.question?screenable:unsupported).push(e);
 }
 // A queued failure is never a fallback screening candidate. It remains
 // available through its dedicated repair action.
 return {screenable,freshCount:screenable.length,unsupported};
}
function startSmartDuePreview(cards,onlySkills=null){
 const runtime=smartDueRuntime();
 if(!runtime||currentDueTurn()||SRS_ACTIVE&&savedSupplementalTurn())return false;
 if(recallCheckpointBusy)return true;
 const saved=runtime.checkpoint?.read('due');
 smartDueDraft=smartDueDraft||restoreRecallDraft('due',saved);
 if(smartDueDraft){reconcileDueScreenDraft(smartDueDraft);if(onRecallView('due'))renderSmartDuePreview();else go('#review/due');return true;}
 if(!cards.length)return false;
 const now=Date.now(),records=smartDueRecords(cards,SRS_ACTIVE?now:null);
 // New FSRS screens must actually test a modeled due skill; existing saved
 // reading questions still validate against their original allowed set.
 if(SRS_ACTIVE)for(const r of records){
  r.allowedModalities=r.allowedModalities.filter(m=>m!=='glyph-to-reading');
  if(onlySkills)r.allowedModalities=r.allowedModalities.filter(m=>onlySkills.includes(m));
 }
 if(records.length!==cards.length)return false;
 const turn=runtime.review.begin({sessionId:'due-screen-'+now+'-'+Math.random().toString(36).slice(2,8),records,now});
 if(!turn||!turn.items.some(i=>i.question))return false;
 if(SRS_ACTIVE)srsAdmit(cards.map(cardId),now);
 smartDueDraft={turn,cards:new Map(cards.map(c=>[cardId(c),c])),priority:dueGroupPriority(cards)};
 const draft=smartDueDraft,origin=location.hash;draft.checkpointRaw=saved?.raw??null;draft.selection=[];
 saveRecallCheckpoint('due',draft,turn,[],()=>{
  if(smartDueDraft!==draft)return;
  if(location.hash===origin||onRecallView('due'))gameTone('opening');
  if(onRecallView('due'))renderSmartDuePreview();
  else if(location.hash===origin)go('#review/due');
 });
 return true;
}
function smartDueAction(questionId,action,expectedDraft){
 const review=activeRecallReview(),draft=activeRecallDraft(),kind=recallKind();
 if(recallCheckpointBusy||!review||!draft||draft!==expectedDraft||!kind||!onRecallView(kind))return;
 const next=review.advance(draft.turn,questionId,action);
 if(next===draft.turn)return;
 if(action.type==='submit'){
  const result=review.view(next).question?.outcome;
  if(result==='correct'||result==='incorrect')gameTone(result==='correct'?'right':'wrong');
 }else if(action.type==='hint')gameTone('hint');
 else if(action.type==='skip')gameTone('paper');
 saveRecallCheckpoint(kind,draft,next,[],()=>{draft.turn=next;draft.selection=[];if(onRecallView(kind)&&activeRecallDraft()===draft){
  if(!review.view(next).question){
   const tested=next.items.filter(i=>i.question);
   gameTone(scoreCue(tested.filter(i=>i.state?.outcome==='correct').length,tested.length));
  }
  renderSmartDuePreview();
 }});
}
function smartDueReveal(entry,expectedDraft){
 const draft=activeRecallDraft(),kind=recallKind();
 if(!kind||!onRecallView(kind)||!draft||draft!==expectedDraft||!entry||activeRecallReview()?.current(draft.turn)!==entry||$('#detail').open)return;
 const card=draft.cards.get(entry.id);
 if(!card)return;
 // Reuse the established knowledge-card renderer and controls. Do not call
 // showMatchedDetail: that path grades an existing game board.
 displayCard(card);
 const {outcome,selected}=entry.state;
 const correct=outcome==='correct',wrong=outcome==='incorrect';
 const label=correct?'✓ Đúng':wrong?'✕ Sai':'– Không nhớ';
 const q=entry.question;
 const picked=selected.map(id=>q.options.find(o=>o.id===id)?.label).join('');
 const answer=q.answer.map(a=>q.options.find(o=>{
  const label=o.label.normalize('NFC').trim();
  return (q.normalize==='glyph'?label:q.normalize==='pinyin'?label.toLowerCase().replace(/\s+/g,''):label.toLocaleLowerCase('vi').replace(/\s+/g,' '))===a;
 })?.label||a).join('');
 const note=wrong?' · Đã chọn '+escapeText(picked)+' · Đáp án '+escapeText(answer):correct?'':' · Đáp án '+escapeText(answer);
 const body=$('#detailbody');
 body.insertAdjacentHTML?.('afterbegin','<div role="status" class="recall-verdict" style="padding:10px 12px;border-radius:12px;margin-bottom:10px;overflow-wrap:anywhere;background:'+(correct?'#e2f1e5;color:#175434':wrong?'#fce5df;color:#932d21':'#f6eddc;color:#65482d')+'"><strong>'+label+'</strong>'+note+'</div>');
 body.scrollTop=0;
 $('#continue').hidden=true;$('#review-grade').hidden=false;
 const questionId=entry.question.questionId;
 const rate=remembered=>{
  if(recallCheckpointBusy||!onRecallView(kind)||activeRecallDraft()!==draft||activeRecallReview()?.current(draft.turn)?.question.questionId!==questionId)return;
  resetGradeButtons();$('#detail').close();reapAbandonedSpeech();
  smartDueAction(questionId,{type:'rate',remembered},draft);
 };
 $('#grade-no').onclick=()=>rate(false);
 $('#grade-yes').onclick=()=>rate(true);
 // Opening the card reads it aloud, like a match in the games.
 if(typeof mixerLevels!=='undefined'&&mixerLevels.speech>0)speakCards([card]);
}
// A correct recognition with a pending assembly repair is still correct.
// Keep the separate SRS work available without forcing a game on close.
function recallNeedsGame(decision){
 return decision.remediate.some(item=>{
  const evidence=decision.observations.find(o=>o.id===item.observationId);
  return !evidence||evidence.outcome!=='correct'||!evidence.selfRating;
 });
}
// Construct only the failed skill(s), not the legacy full curriculum path.
// The coordinator retains its existing receipt/transaction and target checks.
function planRecallRemediation(runtime,decision,priority){
 const planner=SRS_ACTIVE?ctx=>{
  const now=Date.now(),observations=new Map(decision.observations.map(e=>[e.cardId,e]));
  const candidates=decision.remediate.map(({id,reason})=>{
   const card=reviewCardFor(id),item=book[id],e=observations.get(id);
   if(!card||!item)return null;
   const projection=srsCardStatus(item,card,now),skill=recallFsrsSkill(e);
   const confirmed=e?.outcome==='correct'&&e.selfRating&&e.support!=='hint';
   // Only actual due skills when a question is unavailable or tests reading
   // (reading has no FSRS game skill). A correct, unassisted recognition is
   // never repeated solely because the character has an unrelated repair.
   const rows=projection.rows.filter(row=>reason==='unsupported'||!skill
    ?projection.dueSkills.includes(row.skill)&&!confirmed
    :row.skill===skill&&!confirmed);
   return {id,card,rows:srsRepairRows(card,rows)};
  });
  if(candidates.some(c=>!c?.rows.length))return null;
  const session=makeAdaptiveDueSession(candidates);
  if(session)session.context.priorityPercent=ctx.priorityPercent;
  return session;
 }:makeSession;
 return runtime.review.prepareRemediation(decision,{ids:[],priorityPercent:priority},planner,duePracticeCount);
}
// Screen and grade first, then combine actual failures from independent receipts.
// A skipped source board is not a passed game and does not change SRS timing.
const RECALL_GAME_MIN=6;
function closeRecallGameForQueue(s){
 s.context.recallBatchQueued=true;
 s.activities.forEach((a,i)=>a.plan?.forEach((_,p)=>{s.boards[i+':'+p]={complete:true,reviewSkipped:true};}));
 s.completed=s.activities.map(a=>a.key);
 s.finished=s.reviewClosed=true;
}
function recallRepairClaimActive(session,ref){
 // A superseded/skipped plan must not permanently consume an unresolved
 // source receipt. Retain actual skill grades and genuine completed games.
 if(session.skillAnswers?.[srsAnswerKey(ref.id,ref.skill)])return true;
 if(session.finished)return !session.reviewClosed;
 return !Array.isArray(session.context?.skillTargets)||session.context.skillTargets.some(t=>t.id===ref.id&&t.skills.includes(ref.skill));
}
function queuedRecallErrors(now=Date.now()){
 const sessions=Object.values(navigationData.sessions),claimed=new Set();
 for(const session of sessions)for(const ref of session.context?.recallRepairSources||[])if(recallRepairClaimActive(session,ref))claimed.add(ref.source+'|'+ref.id+'|'+ref.skill);
 const pending=new Map();
 for(const source of sessions){
  if(!source.context?.recallBatchQueued&&!source.context?.recallDeferredRecognition)continue;
  const receipt=source.screenReceipt;
  if(!receipt||!source.finished)continue;
  for(const e of receipt.observations||[]){
   const id=e.cardId,skill=recallFsrsSkill(e),card=reviewCardFor(id),item=book[id];
   // Unsupported entries have no observation. Correct answers, including
   // correct hints and a correct recognition with independent repair, never
   // become fillers for the forgotten-card game.
   if(!receipt.remediation.includes(id)||!skill||!card||!item||e.qualified||e.outcome==='correct'&&e.selfRating)continue;
   if(claimed.has(source.id+'|'+id+'|'+skill)||!srsPendingRecallRepair(source,id,skill,item))continue;
   const key=srsAnswerKey(id,skill),at=e.ratedAt??e.startedAt;
   if(pending.has(key)&&pending.get(key).at>=at)continue;
   pending.set(key,{id,card,item,rows:[{skill}],source:source.id,skill,at});
  }
 }
 return [...pending.values()].sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
// The breakdown describes observed mistakes; it must not partition the
// repair game. A full reconstruction shares dependencies across skills.
function recallErrorBuckets(errors){
 const buckets=new Map();
 for(const e of errors){
  const key=e.skill+':'+(e.card.radical?'radical':'character');
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(e);
 }
 return buckets;
}
// Aggregate multiple observed skills on a card into a single target, keeping
// their exact source references for reconciliation and durable claims.
function queuedRecallCards(errors){
 const byId=new Map();
 for(const e of errors){
  const entry=byId.get(e.id)||{id:e.id,card:e.card,item:e.item,rows:[],sources:[],at:e.at};
  if(!entry.rows.some(row=>row.skill===e.skill)){
   entry.rows.push({skill:e.skill});
   if(e.source)entry.sources.push({source:e.source,id:e.id,skill:e.skill});
  }
  entry.at=Math.min(entry.at,e.at);
  byId.set(e.id,entry);
 }
 // Use one eligible representative per shared memory identity, as the
 // adaptive planner does. Unselected alias receipts are never claimed.
 return srsUniqueEntries([...byId.values()]).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));
}
function queuedRecallBatch(errors=queuedRecallErrors(),minimum=RECALL_GAME_MIN){
 const cards=queuedRecallCards(errors);
 if(cards.length<minimum)return [];
 // Keep all 6–12 accumulated cards in one reconstruction session. If the
 // backlog exceeds twelve, balance the target groups to avoid a tiny tail.
 // The 12-item limit belongs to each activity board, not the sum of all
 // prerequisite activities (which can naturally exceed 36 for six words).
 const size=Math.ceil(cards.length/Math.ceil(cards.length/REVIEW_BOARD_LIMIT));
 if(cards.length<=REVIEW_BOARD_LIMIT)return cards;
 const ranked=cards.map(e=>({entry:e,links:dueAffinity(e.card)}));
 const first=ranked.shift(),chosen=[first.entry],links=new Set(first.links);
 while(chosen.length<size&&ranked.length){
  // Start with the oldest unresolved card, then select the greatest
  // overlap in shared characters, canonical radicals and short compounds.
  // With no overlap still use an actual forgotten card, never a filler.
  let index=0,score=-1;
  for(const [i,candidate] of ranked.entries()){
   const affinity=dueLinkWeight(links,candidate.links);
   if(affinity>score){index=i;score=affinity;}
  }
  const [next]=ranked.splice(index,1);
  chosen.push(next.entry);for(const link of next.links)links.add(link);
 }
 return chosen;
}
function recallErrorBreakdown(errors){
 const labels={'face:radical':'Nhận mặt bộ thủ','meaning:radical':'Nhớ nghĩa bộ thủ','face:character':'Nhận mặt chữ','meaning:character':'Nhớ nghĩa chữ/từ','assembly:character':'Ráp chữ','composition:character':'Ghép từ'};
 return [...recallErrorBuckets(errors)].map(([key,entries])=>({label:labels[key],count:new Set(entries.map(e=>e.id)).size}));
}
// A due recheck of a queued card is not a new screening opportunity.
// Once there are no fresh screenable cards, offer the actual 2–5
// mixed remainder rather than indefinitely hiding its repair action.
function availableRecallRepairBatch(errors,split,batch=queuedRecallBatch(errors)){
 if(batch.length||split.freshCount)return batch;
 const remainder=queuedRecallBatch(errors,2);
 // A single forgotten character/word has a real reconstruction path;
 // do not strand it once screening is exhausted. A radical-only single
 // pair still waits rather than manufacturing remembered filler.
 return remainder.length?remainder:queuedRecallBatch(errors.filter(e=>!e.card.radical),1);
}
function srsSingleRadicalRetry(work,split,now){
 if(split.freshCount||queuedRecallCards(work.errors).length!==1)return null;
 const e=work.errors.find(e=>e.card.radical&&['face','meaning'].includes(e.skill)&&srsDay(e.at)!==srsDay(now)&&
  srsCardStatus(e.item,e.card,now).dueSkills.includes(e.skill));
 if(!e||!srsCappedCandidates([e],now,null,work.charged).length)return null;
 const {reviewed}=srsReviewedToday(now,[e]);
 if(reviewed.has(srsIdentity(e.id,e.item)))return null;
 const mode=e.skill==='face'?'meaning-to-glyph':'glyph-to-meaning',records=smartDueRecords([e.card],now);
 for(const r of records)r.allowedModalities=[mode];
 const probe=smartDueRuntime()?.review.begin({sessionId:'due-radical-probe',records,now,rng:()=>0});
 return probe?.items?.[0]?.question?e:null;
}
function startSingleRadicalRetry(){
 if(currentDueTurn()||smartDueDraft||savedSupplementalTurn()||recallCheckpointBusy)return false;
 const at=Date.now(),fresh=srsDueDailyState(at),c=srsSingleRadicalRetry(fresh,splitRecallCandidates(fresh.core,at,fresh.errors),at);
 return c?startSmartDuePreview([c.card],[c.skill==='face'?'meaning-to-glyph':'glyph-to-meaning']):false;
}
function dueRepairErrors(work){
 return [...work.errors,...work.repairs.map(e=>({...e,skill:'assembly',at:e.item.nextReviewAt||0}))];
}
function startQueuedRecallGame(minimum=RECALL_GAME_MIN){
 if(currentDueTurn()||smartDueDraft||savedSupplementalTurn()||recallCheckpointBusy)return false;
 const errors=dueRepairErrors(srsDueDailyState());
 const chosen=queuedRecallBatch(minimum===1?errors.filter(e=>!e.card.radical):errors,minimum);
 if(!chosen.length)return false;
 const session=makeAdaptiveDueSession(chosen,true,true);
 if(!session)return false;
 const targets=new Set(session.context.reviewIds);
 session.context.recallRepairSources=chosen.filter(e=>targets.has(e.id)).flatMap(e=>e.sources);
 navigationData.sessions[session.id]=session;navigationData.lastSession=session.id;
 navPersist();go(sessionLink(session));return true;
}
function recallSummary(decision,plan){
 const correct=decision.observations.filter(o=>o.outcome==='correct').length;
 if(!SRS_ACTIVE){
 const pending=decision.remediate.map(item=>{
  const e=decision.observations.find(o=>o.id===item.observationId);
  return e?.outcome==='correct'&&e.selfRating?(e.repairRequired?'cần ráp lại':'đã dùng gợi ý'):null;
 }).filter(Boolean);
 const count=decision.remediationIds.length-pending.length;
 return '<p role="status">Đúng '+correct+'/'+decision.observations.length+' · '+decision.pass.length+' thẻ vượt qua · '+count+' thẻ cần ôn lại</p>'+
  (pending.length?'<p>'+pending.length+(count?' thẻ luyện kèm (':' thẻ để ôn riêng (')+[...new Set(pending)].join(', ')+').</p>':'')+
  '<p>'+plan.workload+' mục luyện dự kiến'+(decision.defer.length?' · '+decision.defer.length+' thẻ đã đổi lịch hoặc được ôn ở phiên khác · không tính điểm':'')+'</p>';
 }
 const observed=decision.observations;
 const skipped=observed.filter(o=>o.outcome==='skipped').length;
 const hintedCorrect=observed.filter(o=>o.outcome==='correct'&&o.support==='hint').length;
 const notRemembered=observed.filter(o=>o.outcome==='correct'&&!o.selfRating).length;
 // Exactly the existing error-queue eligibility, not a claim of unaided recall.
 const failed=observed.filter(o=>recallFsrsSkill(o)&&!o.qualified&&(o.outcome!=='correct'||!o.selfRating)).length;
 const unsupported=decision.remediate.filter(x=>x.reason==='unsupported').length;
 const pendingRepair=observed.filter(o=>o.repairRequired&&o.outcome==='correct'&&o.selfRating&&o.support!=='hint').length;
 const answered=observed.length-skipped;
 return '<p role="status">'+(observed.length?decision.pass.length+'/'+observed.length+' thẻ vượt qua kiểm tra':'Chưa có thẻ được kiểm tra')+'</p>'+
  (observed.length?'<div class="memory-skill"><div class="memory-skill-heading"><b>Trả lời đúng</b><span>'+(answered?correct+'/'+answered:'Chưa trả lời')+'</span></div>'+
   (answered?'<progress max="'+answered+'" value="'+correct+'" aria-label="Trả lời đúng '+correct+' trên '+answered+' câu đã trả lời"></progress>':'')+
   (hintedCorrect||notRemembered||skipped?'<details><summary>Chi tiết lượt kiểm tra</summary>':'')+
   (hintedCorrect?'<small>'+hintedCorrect+' câu đúng có gợi ý</small>':'')+
   (notRemembered?'<small>'+notRemembered+' câu đúng nhưng tự báo chưa nhớ</small>':'')+
   (skipped?'<small>'+skipped+' câu bỏ qua</small>':'')+(hintedCorrect||notRemembered||skipped?'</details>':'')+'</div>':'')+
  (failed?'<p>'+failed+' thẻ chưa nhớ được gom để luyện chung.</p>':'')+
  (pendingRepair?'<p>'+pendingRepair+' thẻ cần ráp lại trong Luyện thẻ quên, không tính là quên câu vừa trả lời.</p>':'')+
  (unsupported?'<p>'+unsupported+' thẻ chưa có câu kiểm tra; không tính là quên.</p>':'')+
  (decision.defer.length?'<p>'+decision.defer.length+' thẻ đã đổi lịch hoặc được ôn ở phiên khác · không tính điểm</p>':'');
}
async function commitSmartDuePreview(draft){
 const runtime=smartDueRuntime(),host=runtime?.accountCommit||runtime?.localCommit;
 if(!host||draft!==smartDueDraft||gameStorage.fenced||recallCheckpointBusy)return false;
 const now=Date.now(),current=SRS_ACTIVE?reconcileDueScreenDraft(draft,now):smartDueRecords(recallDueCards().filter(c=>draft.cards.has(cardId(c))));
 const decision=runtime.review.finalize(draft.turn,current,now);
 if(!decision)return false;
 const plan=planRecallRemediation(runtime,decision,draft.priority);
 if(!plan)return false;
 if(plan.session)setPackedStart(plan.session);
 const before=host.readSnapshot();
 const bookKey='hanzi-garden-v1',navKey=NAV_KEY;
 // Never install a detached draft over newer or unsaved gameplay state.
 if(before[bookKey]===null||before[navKey]===null||JSON.stringify(JSON.parse(before[bookKey]))!==JSON.stringify(book)||JSON.stringify(JSON.parse(before[navKey]))!==JSON.stringify(navigationData))return false;
 const staged=runtime.protocol.stageDecision({decision,bookData:book,navData:navigationData,remediationSession:plan.session,projectGrade:SRS_ACTIVE?applyFsrsDueGrade:applyLegacyDueGrade,now,activeRound:roundToken});
 if(!staged)return false;
 // Keep the actual, atomically accepted receipt and freeze the source
 // game. Only real, still-unresolved errors can be claimed by a later batch.
 const deferred=!!(SRS_ACTIVE&&plan.session);
 if(deferred)closeRecallGameForQueue(staged.session);
 const after={...before,[bookKey]:JSON.stringify(staged.book),[navKey]:JSON.stringify(staged.navigation)};
 const origin=location.hash;
 const result=await host.commit({transactionId:decision.sessionId,before,after,...(runtime.checkpoint?{checkpointRaw:draft.checkpointRaw}: {})});
 // Retry is safe only before a receipt exists. Other outcomes stay fenced
 // for normal boot recovery; do not auto-reload into the same network outage.
 if(result.status==='retry')return 'retry';
 if(result.status==='refresh-required')return 'refresh';
 if(result.status!=='applied')return 'recovery';
 const route=staged.session.finished||deferred||!recallNeedsGame(decision)?'#review/due':sessionLink(staged.session);
 if(result.local&&adoptLocalRecallResult(after,()=>{book=staged.book;navigationData=staged.navigation;smartDueDraft=null;smartDueSelection=[];})){
  if(location.hash===origin)go(route,true);
  return true;
 }
 if(location.hash===origin)history.replaceState(history.state,'',route);
 location.reload();
 return true;
}
async function commitCumulativeRecall(draft){
 const runtime=smartDueRuntime(),host=runtime?.accountCommit||runtime?.localCommit;
 if(!host||draft!==smartChallengeDraft||gameStorage.fenced||recallCheckpointBusy||!draft.session.context.ids.every(lessonComplete))return false;
 const fresh=makeSession(draft.session.context,'all');
 if(!fresh||fresh.id!==draft.session.id||JSON.stringify(fresh.activities)!==JSON.stringify(draft.session.activities)||getSession(fresh.id))return false;
 const boards=cumulativeRecallBoards(fresh);
 const target=boards.find(b=>b.index===draft.turn.position.index&&b.page===draft.turn.position.page);
 if(!target||target.cards.some(c=>!(book[cardId(c)]?.seen>0||book[cardId(c)]?.cleanRounds>0)))return false;
 const before=host.readSnapshot();
 if(before[NAV_KEY]===null||JSON.stringify(JSON.parse(before[NAV_KEY]))!==JSON.stringify(navigationData)||before['hanzi-garden-v1']===null||JSON.stringify(JSON.parse(before['hanzi-garden-v1']))!==JSON.stringify(book))return false;
 const staged=runtime.cumulative.stage({turn:draft.turn,session:fresh,boards,navData:navigationData,now:Date.now(),selectStart:setPackedStart});
 if(!staged)return false;
 const after={...before,[NAV_KEY]:JSON.stringify(staged.navigation)};
 // Under FSRS every first-choice recall answer is also a memory observation, written in the same transaction.
 if(SRS_ACTIVE){
  const nextBook=JSON.parse(before['hanzi-garden-v1']),now=Date.now();
  let changed=false;
  for(const e of staged.session.screenReceipt?.observations||[])if(nextBook[e.cardId])changed=applyRecallObservation(nextBook[e.cardId],e,!!e.qualified,staged.session.id,now)||changed;
  if(changed)after['hanzi-garden-v1']=JSON.stringify(nextBook);
 }
 const origin=location.hash;
 const result=await host.commit({transactionId:staged.session.id,before,after,checkpointKind:'cumulative',...(runtime.checkpoint?{checkpointRaw:draft.checkpointRaw}:{})});
 if(result.status==='retry')return 'retry';
 if(result.status==='refresh-required')return 'refresh';
 if(result.status!=='applied')return 'recovery';
 if(result.local&&adoptLocalRecallResult(after,()=>{book=JSON.parse(after['hanzi-garden-v1']);navigationData=staged.navigation;smartChallengeDraft=null;smartDueSelection=[];})){
  if(location.hash===origin)go(sessionLink(staged.session),true);
  return true;
 }
 if(location.hash===origin)history.replaceState(history.state,'',sessionLink(staged.session));
 location.reload();
 return true;
}
// Keep the document fenced until boot reconciles the receipt. A slow
// lock/network or an ignored reload must never expose a second grade.
function bindRecallFinish(button,kind,draft,commit,close){
 let started=false;
 const finishClick=async()=>{
  if(started||button.disabled||recallCheckpointBusy||!onRecallView(kind)||activeRecallDraft()!==draft)return;
  started=true;
  button.disabled=true;
  button.textContent='Đang lưu kết quả…';
  const recover=()=>{
   button.textContent='Mở lại để kiểm tra kết quả';
   button.onclick=()=>location.reload();
   button.disabled=false;
  };
  const timer=setTimeout(recover,15000);
  try{
   const restarting=await commit(draft);
   clearTimeout(timer);
   if(restarting==='retry'){
    started=false;button.onclick=finishClick;button.disabled=false;button.textContent='Thử lưu lại';return;
   }
   if(restarting==='refresh'){button.textContent='Cập nhật tiến độ · Tiếp tục lượt';button.onclick=()=>location.reload();button.disabled=false;return;}
   if(restarting==='recovery'){ recover();return; }
   if(restarting){
    if(button.disabled){
     button.textContent='Đang mở lại…';
     setTimeout(recover,3000);
    }
    return;
   }
   // Refused before any write: reloading would restore the same screen, so let the learner leave.
   if(close){button.textContent='Không lưu được · Đóng';button.onclick=close;button.disabled=false;return;}
  }catch{clearTimeout(timer);}
  recover();
 };
 button.onclick=finishClick;
}
function paintRecallScreen(page,markup){
 const previous=document.activeElement;
 const inside=previous&&page.contains?.(previous);
 const option=inside?previous.dataset?.recallOption:null;
 page.innerHTML=markup;
 if(!inside||!appKeyboardFocus)return;
 const options=Array.from(page.querySelectorAll('[data-recall-option]'));
 const target=(option!=null&&options.find(el=>el.dataset.recallOption===option))||
  options[0]||page.querySelector('button.primary:not([disabled])')||page.querySelector('button:not([disabled])');
 if(target){focusForKeyboard(target);target.scrollIntoView?.({block:'nearest'})}
}
function renderSmartDuePreview(){
 const runtime=smartDueRuntime(),draft=activeRecallDraft(),review=activeRecallReview();
 if(!runtime||!draft||!review)return false;
 smartDueSelection=draft.selection||[];
 const cumulative=reviewDrawerKey()==='recall-challenge';
 const page=$('#reviewdrawerpage'),view=review.view(draft.turn),q=view.question;
 const bind=(id,fn)=>{const el=page.querySelector('#'+id);if(el)el.onclick=fn;};
 const frame=body=>{paintRecallScreen(page,herbBackLink(cumulative?'#learn':'#review',cumulative?'Phố HSK1':'Tiệm thuốc bắc')+'<section class="usage-content recall-screen"><h1>'+(cumulative?'Tổng ôn · Kiểm tra trí nhớ':'Kiểm tra trí nhớ')+'</h1>'+(runtime.accountCommit?'':'<p class="recall-preview-note">'+(!cumulative&&runtime.localCommit?'Bản kiểm thử local · kết quả chỉ lưu trên máy':'Bản kiểm thử · chưa ghi điểm ôn')+'</p>')+body+'</section>');};
 if(!q){
  if(cumulative){
   const decision=review.finalize(draft.turn,draft.session,cumulativeRecallBoards(draft.session));
   frame((decision?'<p role="status">'+decision.pass.length+'/'+decision.cardIds.length+' thẻ vượt qua</p><p>'+(decision.proposedReplacement?'Có thể thay một lượt nhận diện chữ–chữ.':'Giữ nguyên lượt nhận diện để luyện lại.')+'</p>':'<p role="status">Không đủ điều kiện thay lượt nhận diện.</p>')+'<p>'+(runtime.accountCommit||runtime.localCommit?(SRS_ACTIVE?'Kết quả kiểm tra được dùng để cập nhật trí nhớ.':'Không thay đổi cấp thẻ hay lịch ôn.'):'Bản kiểm thử chưa thay lượt chơi hay ghi điểm.')+'</p><button class="primary" id="recall-close">Tiếp tục Tổng ôn</button>');
   const close=()=>{if(!onRecallView('cumulative')||activeRecallDraft()!==draft)return;closeRecallCheckpoint('cumulative',draft,()=>{
    if(smartChallengeDraft!==draft)return;
    smartChallengeDraft=null;
    if(onRecallView('cumulative')){smartDueSelection=[];startContext(draft.session.context,'all',true);}
   });};
   if((runtime.accountCommit||runtime.localCommit)&&decision){
    const button=page.querySelector('#recall-close');
    bindRecallFinish(button,'cumulative',draft,commitCumulativeRecall,close);
   }else bind('recall-close',close);
   return true;
  }
  const now=Date.now(),current=SRS_ACTIVE?reconcileDueScreenDraft(draft,now):smartDueRecords(recallDueCards().filter(c=>draft.cards.has(cardId(c))));
  const decision=runtime.review.finalize(draft.turn,current,now);
  const plan=decision&&planRecallRemediation(runtime,decision,draft.priority);
  frame(decision&&plan?recallSummary(decision,plan)+'<button class="primary" id="recall-close">Đóng</button>':'<p role="status">Chưa lập được lượt ôn an toàn. Không có điểm nào được lưu.</p><button class="primary" id="recall-close">Đóng</button>');
  if((runtime.accountCommit||runtime.localCommit)&&decision&&plan){
   const button=page.querySelector('#recall-close');
   button.textContent=!SRS_ACTIVE&&plan.session&&recallNeedsGame(decision)?'Tiếp tục ôn':'Hoàn tất lượt ôn';
   bindRecallFinish(button,'due',draft,commitSmartDuePreview,()=>{if(!onRecallView('due')||activeRecallDraft()!==draft)return;closeRecallCheckpoint('due',draft,()=>{if(smartDueDraft!==draft)return;smartDueDraft=null;if(onRecallView('due')){smartDueSelection=[];renderReview('due');}});});
   }else bind('recall-close',()=>{if(!onRecallView('due')||activeRecallDraft()!==draft)return;closeRecallCheckpoint('due',draft,()=>{
   if(smartDueDraft!==draft)return;
   smartDueDraft=null;
   if(onRecallView('due')){smartDueSelection=[];renderReview('due');}
  });});
  return true;
 }
 const instruction={'meaning-to-glyph':q.responseKind==='word'?'Tự nhớ từ tương ứng':'Tự nhớ mặt chữ','glyph-to-meaning':'Tự nhớ nghĩa','glyph-to-reading':'Tự nhớ cách đọc','structure':'Tự nhớ cấu tạo chữ'}[q.modality];
 const promptLang=q.modality.startsWith('glyph-to-')?' lang="zh-CN"':'';
 const progress='<p role="status">'+(view.tested+1)+'/'+view.total+'</p>';
 const prompt=progress+'<p>'+instruction+'</p><div class="recall-prompt"'+promptLang+'>'+escapeText(q.prompt)+'</div>';
 if(q.stage==='reveal'){
  frame(progress+'<p role="status">'+(q.outcome==='correct'?'Trả lời đúng':q.outcome==='incorrect'?'Trả lời sai':'Không nhớ')+'</p><button class="primary" id="recall-reopen">Mở thẻ</button>');
  const open=()=>smartDueReveal(review.current(draft.turn),draft);
  bind('recall-reopen',open);open();return true;
 }
 if(q.stage==='prompt'){
  frame(prompt+'<p>Tự nhớ trước khi xem lựa chọn.</p><button class="primary" id="recall-options">Hiện lựa chọn</button><button id="recall-skip">Không nhớ</button>');
  bind('recall-options',()=>smartDueAction(q.id,{type:'show-options'},draft));
 }else{
  const han=q.modality==='meaning-to-glyph'||q.modality==='structure';
  const choices=q.options.map(o=>'<button type="button" data-recall-option="'+escapeText(o.id)+'" aria-pressed="'+smartDueSelection.includes(o.id)+'"'+(han?' lang="zh-CN"':'')+'>'+escapeText(o.label)+'</button>').join('');
  const selected=q.ordered?'<p>Chọn '+q.selectionCount+' chữ theo đúng thứ tự.</p><p class="recall-response" aria-live="polite" lang="zh-CN">'+smartDueSelection.map(id=>escapeText(q.options.find(o=>o.id===id)?.label||'')).join('')+'</p>':'';
  frame(prompt+(q.hint?'<p role="status">'+escapeText(q.hint)+'</p>':'')+selected+'<div class="recall-options'+(han?' recall-hanzi':'')+'">'+choices+'</div>'+(q.ordered?'<button class="primary" id="recall-submit" '+(smartDueSelection.length!==q.selectionCount?'disabled':'')+'>Kiểm tra</button>':'')+(q.hasHint&&!q.hint?'<button id="recall-hint">Gợi ý</button>':'')+'<button id="recall-skip">Không nhớ</button>');
  for(const button of page.querySelectorAll('[data-recall-option]')){
   button.onclick=()=>{
    const kind=recallKind();
    if(recallCheckpointBusy||!kind||!onRecallView(kind)||activeRecallDraft()!==draft||review.current(draft.turn)?.question.questionId!==q.id)return;
    if(!q.ordered){smartDueAction(q.id,{type:'submit',ids:[button.dataset.recallOption]},draft);return;}
    const id=button.dataset.recallOption;
    const selection=smartDueSelection.includes(id)?smartDueSelection.filter(x=>x!==id):[...smartDueSelection,id].slice(0,q.selectionCount);
    saveRecallCheckpoint(kind,draft,draft.turn,selection,()=>{draft.selection=selection;if(onRecallView(kind)&&activeRecallDraft()===draft)renderSmartDuePreview();});
   };
  }
  bind('recall-hint',()=>smartDueAction(q.id,{type:'hint'},draft));
  bind('recall-submit',()=>smartDueAction(q.id,{type:'submit',ids:smartDueSelection.slice()},draft));
 }
 bind('recall-skip',()=>smartDueAction(q.id,{type:'skip'},draft));
 return true;
}

function startDueTurn(groupIds=null){
 let session=currentDueTurn();
 if(!session&&SRS_ACTIVE){
  // Recall screening runs first under FSRS too; forgotten cards continue in the remediation games.
  // Keep the screening inside the same workload budget as a due group, so its remediation turn can be built.
  // Resume before choosing or charging any unrelated cards.
  if(startSmartDuePreview([]))return;
  if(savedSupplementalTurn()){renderSupplementalReview();return;}
  const now=Date.now(),work=srsDueDailyState(now);
  const selected=srsBoundedDueCandidates(smartDueRuntime()?splitRecallCandidates(work.core,now,work.errors).screenable:[...work.repairs,...work.core]);
  if(!selected.length){go('#review/due');return}
  if(startSmartDuePreview(selected.map(e=>e.card)))return;
  if(smartDueRuntime()){go('#review/due');return}
  return startAdaptiveDueTurn(selected);
 }
 if(!session){
  const groups=groupIds?[]:pendingDueGroups();
  const dueById=new Map(dueReviewCards().map(d=>[cardId(d),d]));
  const selected=groupIds&&[...new Set(groupIds)].map(id=>dueById.get(id)).filter(Boolean);
  const chosen=groupIds?(selected.length===groupIds.length&&selected.length<=REVIEW_BOARD_LIMIT&&(selected.length===1||dueWorkload(selected)<=DUE_WORK_LIMIT)?selected:null):groups[0];
  const reviewIds=(chosen||[]).map(cardId);
  if(!reviewIds.length){go('#review/due');return}
  if(startSmartDuePreview(chosen))return;
  session=makeSession({type:'review',dueBatch:true,relatedDue:2,priorityPercent:dueGroupPriority(chosen),started:true,ids:[],reviewIds,origin:'#review/due'});
  if(!session){go('#review/due');return}
  setPackedStart(session);
  session.id='due-turn-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
  navigationData.sessions[session.id]=session;
 }
 session.context.origin='#review/due';
 navigationData.lastSession=session.id;
 navPersist();go(sessionLink(session));
}
function dueSessionProgress(session){
 let done=0,total=0;
 for(const [index,activity] of session.activities.entries()){
  for(let page=0;page<activityPages(activity,session);page++){
   if(session.boards[index+':'+page]?.reviewSkipped)continue;
   total++;
   if(session.boards[index+':'+page]?.complete)done++;
  }
 }
 return {done,total,percent:total?Math.round(100*done/total):0};
}
function dueGroupMarkup(cards,label,index,session=null,disabled=false){
 const priority=session?.context.priorityPercent??dueGroupPriority(cards);
 const workload=session?duePracticeCount(session):dueWorkload(cards);
 const progress=session?dueSessionProgress(session):{done:0,total:0,percent:0};
 const summary=isRecallReceiptOnly(session||{})?session.screenReceipt.pass.length+' thẻ vượt qua · 100% hoàn thành':session?progress.done+'/'+progress.total+' bàn · '+progress.percent+'% hoàn thành':cards.length+' thẻ đến hạn';
 return '<button class="activity-row group-choice due-group-row" data-due-group="'+index+'" '+(disabled?'disabled':'')+'><span class="activity-copy"><span class="activity-heading"><b>'+label+'</b><span class="activity-meta">'+(session?summary:priority+'% ưu tiên')+'</span></span><small lang="zh-CN">'+cards.map(d=>escapeText(d.h)).join(' · ')+'</small><small class="due-group-detail">'+(session?cards.length+' thẻ · '+priority+'% ưu tiên · '+workload+' mục luyện':summary+' · '+workload+' mục luyện')+'</small></span></button>';
}
function duePriorityHelpMarkup(){
 return `<details class="lesson-vocabulary due-priority-help">
  <summary>Mức ưu tiên SRS (%)</summary>
  <div class="due-help-body">
   <p class="due-help-note">Điểm xếp lịch ôn, không phải xác suất nhớ.</p>
   <div class="due-help-section">
    <h3>Điểm ưu tiên nhóm</h3>
    <div class="due-help-weight">
     <div class="due-help-bar due-help-group-bar" aria-hidden="true"><span>70%</span><span>30%</span></div>
     <div class="due-help-group-labels"><span><b class="due-help-sr">70% </b>Thẻ cấp thiết nhất</span><span><b class="due-help-sr">30% </b>Điểm trung bình</span></div>
    </div>
   </div>
   <div class="due-help-section">
    <h3>Điểm từng thẻ</h3>
    <div class="due-help-error"><span>Có lỗi chưa sửa <small>Nhóm được ưu tiên trước</small></span><strong>100%</strong></div>
    <div class="due-help-card-heading"><span>Các thẻ khác</span><b>Tối đa 99%</b></div>
    <div class="due-help-bar due-help-card-bar" aria-hidden="true"><span>40</span><span>+20</span><span>+39</span></div>
    <div class="due-help-card-labels">
     <span><b class="due-help-sr">40 </b>Điểm nền</span>
     <span><b class="due-help-sr">+20 </b>Cấp thẻ càng thấp<br>Tối đa</span>
     <span><b class="due-help-sr">+39 </b>Quá hạn / chu kỳ ôn<br>Tối đa</span>
    </div>
   </div>
   <div class="due-help-section">
    <h3>Giới hạn mỗi lượt ôn</h3>
    <div class="due-help-limits">
     <div><strong>${DUE_WORK_LIMIT}</strong><span>Mục luyện / nhóm</span></div>
     <div><strong>${REVIEW_BOARD_LIMIT}</strong><span>Thẻ / bàn</span></div>
    </div>
    <p class="due-help-note">Nhận mặt bộ/chữ: 2 kiểu · Mỗi lượt ráp chữ/từ: 1 mục.</p>
    <p class="due-help-note">Có thể vượt ${DUE_WORK_LIMIT} nếu riêng một từ cần nhiều mục hơn để giữ đủ cấu tạo.</p>
   </div>
  </div>
 </details>`;
}
function dueGroupsMarkup(turn,due,groups=pendingDueGroups(turn,due)){
 const today=new Date().toDateString();
 const completed=dueGroups().filter(s=>s.finished&&!s.reviewClosed&&new Date(s.updated).toDateString()===today);
 const active=turn?dueGroupMarkup(turn.context.reviewIds.map(reviewCardFor).filter(Boolean),'Nhóm đang ôn',-1,turn):'';
 const waiting=groups.map((g,i)=>dueGroupMarkup(g,'Nhóm '+(i+1),i,null,!!turn)).join('');
 const done=completed.map((s,i)=>dueGroupMarkup(s.context.reviewIds.map(reviewCardFor).filter(Boolean),'Nhóm đã ôn '+(i+1),-2,s,true)).join('');
 const eligible=studiedCards();
 const at=Date.now(),upcoming=acquired().filter(d=>canonical(cardId(d))&&eligible.has(coverageKey(d))).map(d=>({due:SRS_ACTIVE?srsCardStatus(d,d,at).due:d.nextReviewAt})).filter(d=>d.due>at).sort((a,b)=>a.due-b.due);
 const next=upcoming[0];
 const nextText=next?'<p class="due-next">Lần ôn tiếp theo: '+new Date(next.due).toLocaleString('vi-VN',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})+'</p>':'';
 return '<section class="activity-plan due-group-plan"><h2>Nhóm ôn tập</h2>'+ (active||waiting?active+waiting:'<p>Không có nhóm chờ ôn.</p>')+(turn&&groups.length?'<p>Hoàn thành nhóm đang ôn trước khi bắt đầu nhóm khác.</p>':'')+nextText+duePriorityHelpMarkup()+(done?'<h2>Đã ôn hôm nay</h2>'+done:'')+'</section>';
}
function mixReviewCards(ids){
 return uniqueCards(hskCards.filter(card=>curriculumMember(card,ids)&&!card.support));
}
function mixReviewLink(ids){return '#review/mix?mix='+ids.join(',');}
function mixReviewId(ids){return 'mix-'+ids.join('-')+'-boards';}
function mixResumePage(session){
 const plan=session.activities[session.index].plan||Array(activityPages(session.activities[session.index],session));
 return session.boards[session.index+':'+session.page]?.complete&&session.page+1<plan.length
  ? session.page+1 : session.page;
}
function herbBackLink(href='#review',label='Tiệm thuốc bắc'){
 return `<a class="herb-back" href="${href}">← ${label}</a>`;
}
function reviewDrawerKey(hash=location.hash){
 const [path,query]=hash.split('?');
 if(path==='#review' && new URLSearchParams(query||'').has('mix'))return 'mix';
 if(path==='#review/recall-challenge'&&smartDueRuntime()?.cumulative)return 'recall-challenge';
 return /^#review\/(due|mistakes|mix|reading)$/.exec(path)?.[1]||'';
}
// A learner should see the next action, not implementation terminology.
// Queue progress counts distinct playable forgotten cards, not error skills.
// All their prerequisites are shared inside a single repair session.
function dueRepairStagesHTML(practiceBatch){
 // Preview exactly the same shared stages that the start action will build.
 // The number of boards includes both recognition formats where applicable.
 const {activities}=srsCandidatePlan(practiceBatch,REVIEW_BOARD_LIMIT,true,true);
 const groups=[];
 for(const activity of activities){
  let group=groups.find(g=>g.group===activity.group);
  if(!group){group={group:activity.group,boards:0,assembly:false};groups.push(group);}
  group.boards+=activity.plan.length;
  if(activity.key==='assembly')group.assembly=true;
 }
 const labels=['Bộ thủ','Ghép chữ','Ghép từ'];
 return '<div class="due-help-limits due-repair-stages" role="list" aria-label="Thứ tự game luyện thẻ quên">'+
  groups.map((g,i)=>'<div role="listitem"><strong>'+ (i+1) +'</strong><b>'+(g.group===1&&!g.assembly?'Nhớ chữ':labels[g.group])+'</b><span>'+g.boards+' bàn</span></div>').join('')+'</div>';
}
// Supplemental memory uses exactly the existing reviewed reading bank and
// single-answer usage questions. No inferred card-level score from whole
// sentences, no new card IDs and no pretending construction tests pronunciation.
let srsContextIndex=null,srsSupplementalDraft=null;
const srsReadingKey=v=>String(v||'').normalize('NFC').toLowerCase().replace(/\s+/g,'');
const srsExactCardKey=card=>JSON.stringify([cardId(card),card.h,srsReadingKey(card.p),card.m]);
function srsContextQuestions(){
 if(srsContextIndex)return srsContextIndex;
 const index=new Map();
 if(typeof usageGroups==='undefined')return index;
 const senses=new Map();
 for(const card of hskCards){
  if(card.radical||card.support||card.wordComponent||card.componentOnly||card.legacyAlias)continue;
  const key=JSON.stringify([card.h,srsReadingKey(card.p)]),map=senses.get(key)||new Map();
  map.set(srsExactCardKey(card),card);senses.set(key,map);
 }
 for(const group of usageGroups){
  if(group.kind&&group.kind!=='usage')continue;
  const choices=[...new Set(group.words.map(w=>w.h))];
  for(const q of group.questions||[]){
   if(q.answers?.length!==1||choices.length<2||!q.scene||q.scene.includes(q.answers[0]))continue;
   const word=group.words.find(w=>w.h===q.answers[0]);
   if(!word)continue;
   const matches=senses.get(JSON.stringify([word.h,srsReadingKey(word.p)]));
   if(matches?.size!==1)continue; // do not assign ambiguous senses or credit multiple valid answers
   const key=[...matches.keys()][0],list=index.get(key)||[];
   list.push({prompt:q.scene,answer:word.h,options:choices.slice(),why:q.why||''});
   index.set(key,list);
  }
 }
 return srsContextIndex=index;
}
// Only derive questions from the authored lesson sense. A saved gloss or a
// same-glyph sibling must never become the answer key for another sense.
let supplementalCatalogue;
function srsToneOptions(pinyin,variant=0){
 const readings=pinyin.normalize('NFC').split('/').map(x=>x.trim());
 const answer=readings[0],letters=answer.normalize('NFD');
 const marks=['\u0304','\u0301','\u030c','\u0300'];
 // Existing tone marks locate the vowel even in joined syllables and ü.
 const sites=[...letters.matchAll(/[\u0304\u0301\u030c\u0300]/g)];
 let index=sites[variant%sites.length]?.index,remove=1;
 if(!sites.length){
  // Unmarked neutral syllable: a/e first, then ou, otherwise last vowel.
  const vowel=/[ae]|o(?=u)/i.exec(letters)||/[iou]\u0308?(?!.*[iou])/i.exec(letters);
  if(!vowel)return [];
  index=vowel.index+vowel[0].length;
  remove=0;
 }
 const options=[answer];
 for(let i=0;i<4;i++){
  const mark=marks[(i+variant)%4];
  const choice=(letters.slice(0,index)+mark+letters.slice(index+remove)).normalize('NFC');
  if(!readings.includes(choice))options.push(choice);
 }
 return options.slice(0,4);
}
function supplementalBank(){
 if(!supplementalCatalogue){
  const vocab=hskCards.filter(c=>!c.support&&!c.legacyAlias&&!c.wordComponent&&!c.radical&&!c.componentOnly);
  supplementalCatalogue={vocab,exact:new Map(hskCards.filter(c=>!c.legacyAlias).map(c=>[srsExactCardKey(c),c]))};
 }
 return supplementalCatalogue;
}
function srsLessonQuestion(card,skill,signature){
 const {vocab,exact}=supplementalBank(),c=exact.get(signature);
 if(!c)return null;
 const answer=c.h;
 // Keep the translation to disambiguate e.g. numbers and personal pronouns.
 const row=cardSentenceRows(c).find(([zh,,vi])=>zh.includes(c.h)&&vi&&!vi.includes(c.h));
 if(!row)return null;
 const prompt=row[0].replaceAll(c.h,'＿')+' · '+row[2],why=row[0]+' · '+row[1];
 const options=[answer];
 const seed=[...signature].reduce((n,ch)=>(31*n+ch.codePointAt(0))>>>0,0);
 for(const sameLength of [true,false]){
  for(let i=0;i<vocab.length;i++){
   const x=vocab[(seed+i)%vocab.length];
   if(x.h===c.h||x.m===c.m||sameLength&&x.h.length!==c.h.length)continue;
   if(x.category===c.category||x.pos===c.pos||prompt.includes(x.h)||options.includes(x.h)||x.h.includes(c.h)||c.h.includes(x.h))continue;
   options.push(x.h);
   if(options.length===4)return {prompt,answer,options,why,signature,skill};
  }
 }
 return null;
}
const srsSentenceQuestions=new Map();
function srsSupplementalQuestion(card,skill,variant=0){
 if(!card||card.radical||card.kind==='radical'||card.pos==='Bộ thủ'||card.componentOnly||!card.p)return null;
 const signature=srsExactCardKey(card);
 const authored=supplementalBank().exact.get(signature);
 if(authored?.courseKey && (skill==='reading'||skill==='context')){
  if(!smartDueRuntime()?.engine||card.support||card.wordComponent)return null;
  const q=authored.review[skill==='reading'?'pinyin':'context'];
  return {signature,skill,prompt:q.prompt,answer:q.answer,options:[...q.options],
   why:skill==='context'?authored.example+' · '+authored.translation:authored.p};
 }
 if(skill==='context'){
  if(card.support||card.wordComponent)return null;
  const questions=srsContextQuestions().get(signature)||[];
  if(questions.length)return {...questions[variant%questions.length],signature,skill};
  if(!srsSentenceQuestions.has(signature))srsSentenceQuestions.set(signature,srsLessonQuestion(card,skill,signature));
  return srsSentenceQuestions.get(signature);
 }
 if(skill!=='reading')return null;
 const engine=smartDueRuntime()?.engine;
 if(!engine)return null;
 // A tone set alone cannot establish that a saved lesson sense is still valid.
 if(!card.support&&!card.wordComponent&&!supplementalBank().exact.has(signature))return null;
 const options=srsToneOptions(card.p,variant);
 return options.length===4?{prompt:card.h,answer:options[0],options,signature,skill}:null;
}
function srsSupplementalRows(item,card,now=Date.now()){
 if(!item||!card||card.radical||card.kind==='radical'||card.pos==='Bộ thủ'||card.componentOnly)return [];
 // No additional rows in the rollback/legacy path. Previously recorded
 // evidence still displays even if the question engine is unavailable offline.
 if(!smartDueRuntime()?.engine&&!item.memorySrs?.reading&&!item.memorySrs?.context)return [];
 const shared=srsSharedItem(item,cardId(card));
 return SRS_SUPPLEMENTAL.filter(skill=>skill!=='context'||!card.support&&!card.wordComponent).map(skill=>{
  const history=shared.memorySrs?.[skill],prediction=srsPrediction(history,now);
  const question=srsSupplementalQuestion(card,skill,prediction?.reviews||0);
  return {skill,available:!!(prediction||question),canTest:!!question,...(prediction||{due:srsFallbackDue(shared),retrievability:null,stability:null,reviews:0}),historyConflict:!!shared.memoryConflicts?.includes(skill)};
 });
}
// One lane per canonical card per turn; measured mistakes and overdue lanes
// first, then never-tested tasks. The same 60 distinct-card intake applies.
function srsSupplementalCandidates(now=Date.now(),entries=srsEligibleEntries(),extraSkills=srsReviewedToday(now,entries).extraSkills){
 if(!SRS_ACTIVE||!smartDueRuntime()?.engine)return [];
 const candidates=[];
 for(const e of entries){
  const rows=srsSupplementalRows(e.item,e.card,now).filter(r=>r.canTest&&r.due<=now&&!extraSkills.has(srsAnswerKey(srsIdentity(e.id,e.item),r.skill)));
  rows.sort((a,b)=>Number(b.rating===1)-Number(a.rating===1)||Number(a.retrievability===null)-Number(b.retrievability===null)||(a.retrievability??1)-(b.retrievability??1)||a.due-b.due||a.skill.localeCompare(b.skill));
  if(rows.length)candidates.push({...e,row:rows[0]});
 }
 candidates.sort((a,b)=>Number(b.row.rating===1)-Number(a.row.rating===1)||Number(a.row.retrievability===null)-Number(b.row.retrievability===null)||(a.row.retrievability??1)-(b.row.retrievability??1)||a.row.due-b.row.due||a.id.localeCompare(b.id));
 return candidates;
}
function srsSupplementalDue(now=Date.now(),entries=srsEligibleEntries()){
 return srsDueDailyState(now,entries).supplemental;
}
function srsSupplementalRecord(target,selection,now=Date.now()){
 const item=book[target.id],card=reviewCardFor(target.id);
 if(gameStorage.fenced||!item||!card||!(item.seen>0||item.cleanRounds>0)||srsExactCardKey(card)!==target.question.signature)return null;
 const row=srsSupplementalRows(item,card,now).find(r=>r.skill===target.skill);
 const current=srsSupplementalQuestion(card,target.skill,target.variant);
 // Recompute the real key from the reviewed bank; neither an arbitrary option
 // nor a changed/early appointment is a valid grade.
 if(!row?.canTest||row.due>now||!current||current.answer!==target.question.answer||current.prompt!==target.question.prompt||!current.options.includes(selection)&&selection!==null)return null;
 const correct=selection===current.answer,source=selection===null?'recall-skip':target.skill==='reading'?'reading-choice':'context-choice';
 if(!srsRecordItem(item,target.skill,[now,target.token,correct?3:1,source],item.nextReviewAt))return null;
 // Supplemental evidence is independent of core scheduling, reward, and
 // construction repair receipts. The next test revisits the actual missed lane.
 persist();
 return {correct,answer:current.answer,why:current.why||''};
}
// Persist only the bounded plan, answer order and verdicts. Reconstruct the
// question from the current reviewed bank; do not trust imported answer text.
function supplementalFingerprint(value){
 const text=JSON.stringify(value);let a=2166136261,b=2246822519;
 for(let i=0;i<text.length;i++){a=Math.imul(a^text.charCodeAt(i),16777619);b=Math.imul(b^text.charCodeAt(i),3266489917);}
 return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');
}
function supplementalBasis(item,skill){
 const shared=srsSharedItem(item);
 const history=shared.memorySrs?.[skill],state=srsFold(history);
 return supplementalFingerprint([state?null:srsFallbackDue(shared),state]);
}
function supplementalQuestionKey(q){return supplementalFingerprint([q.signature,q.prompt,q.answer,q.options,q.why||'']);}
function supplementalTarget(draft,index){
 const t=draft.targets[index],card=t&&reviewCardFor(t.id),item=t&&book[t.id];
 if(!card||!item||!Array.isArray(t.order)||!Number.isSafeInteger(t.variant)||t.variant<0)return null;
 const q=srsSupplementalQuestion(card,t.skill,t.variant);
 if(!q||supplementalQuestionKey(q)!==t.questionKey||t.order.length!==q.options.length||t.order.some(n=>!Number.isInteger(n)||n<0||n>=q.options.length)||new Set(t.order).size!==q.options.length)return null;
 return {...t,question:{...q,options:t.order.map(n=>q.options[n])},token:draft.id+':'+index,gloss:card.m};
}
// Legacy localStorage commits book before navigation. An abrupt process
// death between those writes can leave the exact observation without its
// cursor. Recover only that token; never repeat it or invent a verdict.
function supplementalStoredVerdict(draft,index){
 const t=draft.targets[index],item=t&&book[t.id];
 if(!item)return null;
 const h=srsCanonicalHistory(srsSharedItem(item,t.id).memorySrs?.[t.skill]),token=draft.id+':'+index;
 const event=h.events.find(e=>e[1]===token&&e[0]>=draft.startedAt&&[t.skill==='reading'?'reading-choice':'context-choice','recall-skip'].includes(e[3]));
 return event?(event[2]===3?'correct':event[3]==='recall-skip'?'skipped':'incorrect'):h.base?.[1]===token&&h.base[0]>=draft.startedAt?'obsolete':null;
}
function savedSupplementalTurn(){
 const t=navigationData.supplementalTurn;
 if(!SRS_ACTIVE||!smartDueRuntime()?.engine||!t||t.closed||t.version!==1||!Number.isSafeInteger(t.startedAt)||t.startedAt<0||typeof t.id!=='string'||!t.id.startsWith('extra-'+t.startedAt+'-')||!/^extra-\d+-[a-z0-9]{0,10}$/.test(t.id))return null;
 if(!Array.isArray(t.targets)||!t.targets.length||t.targets.length>6||!Array.isArray(t.results)||!Number.isSafeInteger(t.index)||t.index<0||t.index>t.targets.length||t.results.length<t.index||t.results.length>Math.min(t.targets.length,t.index+1)||t.results.some(v=>!['correct','incorrect','skipped','obsolete'].includes(v)))return null;
 if(t.targets.some(x=>!x||typeof x.id!=='string'||!['reading','context'].includes(x.skill)||!Number.isSafeInteger(x.variant)||x.variant<0||!Array.isArray(x.order)||x.order.length<2||x.order.length>12||new Set(x.order).size!==x.order.length||x.order.some(n=>!Number.isInteger(n)||n<0||n>=x.order.length)||[x.questionKey,x.basis].some(v=>typeof v!=='string'||!/^[0-9a-f]{16}$/.test(v)))||new Set(t.targets.map(x=>x.id)).size!==t.targets.length)return null;
 return t;
}
// The book grade and the reveal checkpoint share one gameplay transaction.
// Do not acknowledge a result until the exact navigation bytes are durable.
function persistSupplementalTurn(next,mutate=()=>{}){
 if(gameStorage.fenced)return false;
 const action=()=>{mutate();navigationData.supplementalTurn=next;return navPersist()!==false;};
 const accepted=gameStorage.atomicActions?gameStorage.runAction(action,()=>{}):action();
 if(!accepted||gameStorage.fenced)return false;
 const raw=gameStorage.getItem(NAV_KEY);
 try{return JSON.stringify(JSON.parse(raw).supplementalTurn)===JSON.stringify(next)}catch{return false;}
}
function startSupplementalReview(){
 if(gameStorage.fenced||currentDueTurn()||smartDueDraft||recallCheckpointBusy)return false;
 const saved=savedSupplementalTurn();
 if(saved){srsSupplementalDraft=saved;renderSupplementalReview();return true;}
 const now=Date.now(),id='extra-'+now+'-'+Math.random().toString(36).slice(2,10);
 const targets=srsSupplementalDue(now).slice(0,6).flatMap(entry=>{
  const variant=entry.row.reviews||0,q=srsSupplementalQuestion(entry.card,entry.row.skill,variant);
  return q?[{id:entry.id,skill:entry.row.skill,variant,order:shuffle(q.options.map((_,i)=>i)),questionKey:supplementalQuestionKey(q),basis:supplementalBasis(entry.item,entry.row.skill)}]:[];
 });
 if(!targets.length)return false;
 const next={version:1,id,startedAt:now,targets,index:0,results:[]};
 try{
  if(!persistSupplementalTurn(next,()=>{const ledger=srsDailyLedger(now);for(const t of targets)ledger.ids[t.id]=1;navigationData.srsDaily=ledger;}))return false;
 }catch(error){console.error('Supplemental admission failed',error);return false;}
 srsSupplementalDraft=next;
 gameTone('opening');renderSupplementalReview();return true;
}
function renderSupplementalReview(){
 const draft=srsSupplementalDraft=savedSupplementalTurn();
 if(!draft)return false;
 const page=$('#reviewdrawerpage'),entry=draft.targets[draft.index],target=supplementalTarget(draft,draft.index);
 const frame=body=>{paintRecallScreen(page,herbBackLink()+'<section class="usage-content recall-screen"><h1>Kiểm tra âm & ngữ cảnh</h1>'+body+'</section>');};
 const current=()=>onRecallView('due')&&srsSupplementalDraft===draft&&savedSupplementalTurn()===draft&&!gameStorage.fenced;
 const fail=()=>{frame('<p role="alert">Chưa xác nhận được kết quả đã lưu.</p><button class="primary" id="recall-close">Mở lại để kiểm tra</button>');bind('recall-close',()=>location.reload());};
 const write=(next,mutate=()=>{})=>{
  if(!current())return false;
  try{if(persistSupplementalTurn(next,mutate)){srsSupplementalDraft=savedSupplementalTurn();return true;}}catch(error){console.error('Supplemental checkpoint failed',error);}
  fail();return false;
 };
 const close=()=>{if(write({version:1,id:draft.id,startedAt:draft.startedAt,closed:true}))renderReview('due');};
 const bind=(id,fn)=>{const el=page.querySelector('#'+id);if(el)el.onclick=fn;};
 if(!entry){
  const scored=draft.results.filter(r=>r!=='obsolete'),correct=scored.filter(r=>r==='correct').length;
  frame('<p role="status">Đúng '+correct+'/'+scored.length+' câu đã kiểm tra</p><p>Âm đọc và ngữ cảnh có lịch ôn riêng.</p><button id="recall-close" class="primary">Hoàn tất</button>');
  bind('recall-close',close);return true;
 }
 const q=target?.question,reading=entry.skill==='reading';
 const prompt='<p role="status">'+(draft.index+1)+'/'+draft.targets.length+' · '+SRS_LABELS[entry.skill]+'</p>'+(q?'<div class="recall-prompt"'+(reading?' lang="zh-CN"':'')+'>'+escapeText(q.prompt)+'</div>'+(reading?'<p>'+escapeText(target.gloss)+'</p>':''):'');
 const savedVerdict=draft.results[draft.index],recovered=supplementalStoredVerdict(draft,draft.index);
 const verdict=recovered||savedVerdict;
 const advance=()=>{const results=verdict?[...draft.results.slice(0,draft.index),verdict]:draft.results;if(write({...draft,index:draft.index+1,results}))renderSupplementalReview();};
 if(verdict){
  const result=verdict==='obsolete'?'Câu này không còn phù hợp với lượt ôn.':!q?'Kết quả câu này đã được lưu.':(verdict==='correct'?'✓ Đúng':'Chưa nhớ')+' · '+q.answer;
  frame(prompt+'<p role="status">'+escapeText(verdict==='skipped'?'Đã chọn Không nhớ. '+(q?.answer?'Đáp án: '+q.answer:''):result)+'</p>'+(q?.why&&verdict!=='obsolete'?'<p>'+escapeText(q.why)+'</p>':'')+'<button id="recall-close" class="primary">'+(draft.index+1===draft.targets.length?'Kết quả':'Tiếp tục')+'</button>');
  bind('recall-close',advance);return true;
 }
 const stillDue=()=>{
  if(!target)return false;
  const item=book[target.id],card=reviewCardFor(target.id);
  const now=Date.now(),row=srsSupplementalRows(item,card,now).find(r=>r.skill===target.skill);
  if(!row?.canTest||row.due>now||supplementalBasis(item,target.skill)!==target.basis)return false;
  const reviewed=srsReviewedToday(now,srsEligibleEntries());
  return !reviewed.extraSkills.has(srsAnswerKey(srsIdentity(target.id,item),target.skill));
 };
 if(!stillDue()){
  frame(prompt+'<p role="status">Câu này đã đổi lịch hoặc nội dung. Không tính điểm.</p><button id="recall-close" class="primary">Tiếp tục</button>');
  bind('recall-close',()=>{if(write({...draft,index:draft.index+1,results:[...draft.results,'obsolete']}))renderSupplementalReview();});return true;
 }
 frame(prompt+'<div class="recall-options'+(reading?'':' recall-hanzi')+'">'+q.options.map((option,i)=>'<button type="button" data-recall-option="'+i+'"'+(reading?' lang="zh-Latn"':' lang="zh-CN"')+'>'+escapeText(option)+'</button>').join('')+'</div><button id="recall-skip">Không nhớ</button><button type="button" class="due-review-action" id="recall-close">Dừng lượt</button>');
 const answer=value=>{
  if(!current()||draft.results.length!==draft.index||supplementalStoredVerdict(draft,draft.index)||!stillDue()||value!==null&&!q.options.includes(value)){if(current())renderSupplementalReview();return;}
  const next={...draft,results:[...draft.results,value===null?'skipped':value===q.answer?'correct':'incorrect']};
  if(write(next,()=>{if(!srsSupplementalRecord(target,value))throw Error('supplemental-grade-rejected');})){
   if(value!==null)gameTone(value===q.answer?'right':'wrong');renderSupplementalReview();
  }
 };
 for(const button of page.querySelectorAll('[data-recall-option]'))button.onclick=()=>answer(q.options[Number(button.dataset.recallOption)]);
 bind('recall-skip',()=>answer(null));bind('recall-close',close);return true;
}

function readingResult(title,body){
 return '<section class="reading-result"><strong>'+title+'</strong>'+body+'</section>';
}
function learningHelp(title,body){
 return '<details class="lesson-vocabulary due-priority-help"><summary>'+title+'</summary><div class="due-help-body">'+body+'</div></details>';
}
function dueLearningHelp(){
 return learningHelp('Vì sao thẻ này đến hẹn?',
  '<p>Mỗi kỹ năng có lịch riêng. Đã nhớ mặt chữ, bạn vẫn có thể cần ôn âm đọc hoặc cách dùng. Mở thẻ trong Bộ sưu tập rồi chọn Trạng thái trí nhớ để xem lịch.</p>'+
  '<p>Mỗi thẻ quên chỉ được tính một lần dù sai nhiều kỹ năng. Khi còn câu mới, app gom đủ '+RECALL_GAME_MIN+' thẻ để mở bàn. Khi hết câu mới, nhóm nhỏ hơn cũng có thể luyện.</p>'+
  '<p>Nếu chỉ còn một bộ thủ, hãy quay lại vào ngày khác khi kỹ năng đó đến hạn.</p>');
}
// Each introduction opens once in the current app session. The same
// disclosure remains available without writing to the learner's record.
const seenLearningHelp=new Set();
function introduceHelp(root,key,eligible){
 if(!eligible||seenLearningHelp.has(key))return;
 const help=root.querySelector?.('details.due-priority-help');
 if(!help)return;
 seenLearningHelp.add(key);
 help.open=true;
}
function readingHelp(){
 return '<p class="reading-rules">Tự đọc và đọc có gợi ý được ghi riêng. Xem lời giải không tính điểm. Bỏ qua vẫn tính là chưa đọc.</p>';
}
function dueReviewOverviewHTML({dueCount,count,turn,split,errors,practiceBatch,supplemental=[],deferred=0,reviewedCount=0,singleRadical=null}){
 const knownErrors=queuedRecallCards(errors).length;
 const ready=practiceBatch.length;
 const best=Math.min(RECALL_GAME_MIN,knownErrors);
 const breakdown=recallErrorBreakdown(errors);
 const checkCount=split.screenable.length;
 const button=(id,label,primary)=>'<button type="button" id="'+id+'" class="due-review-action'+(primary?' primary':'')+'">'+label+'</button>';
 const pending=checkCount||supplemental.length||ready||singleRadical||turn;
 const unavailable=split.unsupported?.length||0;
 const caption=text=>'<p class="due-queue-caption">'+text+'</p>';
 const header='<header class="due-overview-heading"><h1>Ôn đến hẹn</h1>'+
  (dueCount&&!turn&&pending?'<p><strong>'+dueCount+'</strong> thẻ có thể ôn hôm nay</p>':'')+
  (unavailable&&!turn?caption(unavailable+' thẻ chưa có câu hỏi phù hợp. Không tính là quên.'):'')+
  (reviewedCount?caption(reviewedCount+' thẻ đã ôn hôm nay'):'')+
  (deferred?caption(deferred+' thẻ còn kỹ năng đến hạn. Hẹn ôn vào ngày sau.'):'')+'</header>';
 const section=(kind,title,meta,body)=>'<section class="due-task due-task-'+kind+'"><div class="due-task-heading"><h2>'+title+'</h2>'+meta+'</div>'+body+'</section>';
 const countTag=n=>'<span class="due-task-count">'+n+' thẻ</span>';
 const wrap=body=>'<section class="usage-content due-review-overview">'+header+body+dueLearningHelp()+'</section>';
 if(turn){
  const progress=dueSessionProgress(turn);
  return wrap(section('active','Lượt ôn đang dở',countTag(count),
   (progress.total?caption('Đã xong '+progress.done+'/'+progress.total+' bàn'):'')+
   button('startneeded','Tiếp tục lượt ôn',true)));
 }
 const home=button('due-home','Về Dạo hẻm',true);
 if(!pending&&!knownErrors)return wrap(section('empty',unavailable?'Chưa có câu hỏi để kiểm tra':deferred||reviewedCount?'Đã hết lượt ôn hôm nay':'Chưa có thẻ đến hạn','',home));
 const check=checkCount?section('check','Kiểm tra trí nhớ',countTag(checkCount),
  caption('Thẻ chưa nhớ sẽ được gom để luyện lại.')+button('startneeded','Kiểm tra '+count+' thẻ',!ready)):'';
 const next=supplemental.slice(0,6);
 const skill=next.every(e=>e.row?.skill==='reading')?'Chọn pinyin':next.every(e=>e.row?.skill==='context')?'Chọn từ theo ngữ cảnh':'Chọn pinyin / từ theo ngữ cảnh';
 const extra=next.length?section('supplemental','Âm đọc & ngữ cảnh',countTag(supplemental.length),
  (checkCount?caption('Một thẻ có thể cần kiểm tra nhiều kỹ năng.'):'')+
  button('start-supplemental',skill+' · '+next.length+' thẻ',!ready&&!checkCount)):'';
 const screen=check+extra;
 if(!knownErrors)return wrap(screen);
 const meter=Array.from({length:RECALL_GAME_MIN},(_,i)=>'<span'+(i<best?' class="filled"':'')+'></span>').join('');
 const groups='<ul class="due-error-chips" aria-label="Các kỹ năng sai">'+
  breakdown.map(g=>'<li class="due-queue-caption"><strong>'+g.count+'</strong> '+g.label+'</li>').join('')+'</ul>'+
  (errors.length>knownErrors?'<p class="due-queue-caption">'+errors.length+' lỗi kỹ năng trên '+knownErrors+' thẻ</p>':'');
 const waiting=split.freshCount&&best<RECALL_GAME_MIN;
 const queueBody=groups+(ready?
  dueRepairStagesHTML(practiceBatch)+button('start-recall-errors','Luyện '+ready+' thẻ quên',true):
  singleRadical?button('start-radical-recheck','Kiểm tra lại 1 bộ thủ',!checkCount&&!supplemental.length):
  waiting?'<div class="due-queue-label"><span>Đã gom <strong>'+best+'/'+RECALL_GAME_MIN+'</strong></span><span>Còn thiếu '+(RECALL_GAME_MIN-best)+' thẻ</span></div>'+
   '<div class="due-queue-meter" role="progressbar" aria-label="Số thẻ quên đã gom" aria-valuemin="0" aria-valuemax="'+RECALL_GAME_MIN+'" aria-valuenow="'+best+'">'+meter+'</div>'+
   caption('Kiểm tra tiếp. Khi hết thẻ mới, có thể luyện nhóm nhỏ hơn.'):
  caption(knownErrors===1&&errors[0]?.card?.radical?'Bộ thủ này sẽ được kiểm tra lại khi đến hạn vào ngày khác.':'Thẻ đã được giữ lại cho lượt luyện sau.'));
 const repair=section('repair','Luyện thẻ quên',countTag(knownErrors),queueBody+(!pending?home:''));
 return wrap(ready?repair+screen:screen+repair);
}
function renderReview(drawerKey=''){
 if(drawerKey==='recall-challenge'){smartChallengeDraft=smartChallengeDraft||restoreRecallDraft('cumulative');if(!renderSmartDuePreview())go('#learn',true);return;}
 if(drawerKey==='due'&&smartDueRuntime()){smartDueDraft=smartDueDraft||restoreRecallDraft('due');if(smartDueDraft){reconcileDueScreenDraft(smartDueDraft);if(renderSmartDuePreview())return;}if(savedSupplementalTurn()&&renderSupplementalReview())return;}else srsSupplementalDraft=null;
 const recentMix=Object.values(navigationData.sessions).filter(s=>s.context.mixBatch&&!s.finished)
  .sort((a,b)=>b.updated-a.updated)[0];
 // Reconcile the actual active turn before calculating its remaining queue.
 const turn=currentDueTurn(),now=Date.now(),eligible=SRS_ACTIVE?srsEligibleEntries():null;
 const work=SRS_ACTIVE?srsDueDailyState(now,eligible):null;
 const need=SRS_ACTIVE?eligible.filter(e=>srsHasMistake(e.item,e.card)).map(e=>e.card):reviewableCards(),draft=new URLSearchParams(location.hash.split('?')[1]||'').get('mix'),ids=draft?draft.split(',').map(Number).filter(studiedLesson):recentMix?.context.ids||hskLessons.filter(l=>studiedLesson(l.id)).map(l=>l.id);
 const due=SRS_ACTIVE?work.cards:dueReviewCards(need);
 const queueEnabled=SRS_ACTIVE&&!!smartDueRuntime(),errors=queueEnabled?dueRepairErrors(work):[],split=queueEnabled?splitRecallCandidates(work.core,now,errors):null;

 const batch=queueEnabled?queuedRecallBatch(errors):[];
 const practiceBatch=queueEnabled?availableRecallRepairBatch(errors,split,batch):[];
 const singleRadical=queueEnabled&&!practiceBatch.length?srsSingleRadicalRetry(work,split,now):null;
 const duePlans=SRS_ACTIVE?null:pendingDueGroups(turn,due);
 const count=turn?.context.reviewIds.length||(duePlans?duePlans[0]?.length||0:srsBoundedDueCandidates(split?split.screenable:[...work.repairs,...work.core]).length);
 const supplemental=queueEnabled&&!turn?work.supplemental:[];
 const dueCount=due.length;
 const dueCaption=queueEnabled?(turn?'Có lượt ôn đang dở':practiceBatch.length?`${practiceBatch.length} thẻ quên sẵn sàng luyện`:singleRadical?'Có bộ thủ cần kiểm tra lại':dueCount?`${dueCount} thẻ có thể ôn hôm nay`:errors.length?'Chờ gom thêm thẻ quên':work.deferred?'Đã hết lượt ôn hôm nay':'Đã ôn hết thẻ đến hẹn'):
  count?`${turn?'Tiếp tục':'Bắt đầu'} lượt ôn · ${count} từ · Còn ${dueCount} từ đến hạn chưa ôn`:'Đã ôn hết từ đến hạn';
 const tricky=SRS_ACTIVE?need:need.filter(d=>book[cardId(d)]?.needsReview);
 const mistakes=getSession('review-mistakes');
 const resumeMistakes=mistakes&&!mistakes.finished;
 const mistakeCount=resumeMistakes&&Array.isArray(mistakes.context.reviewIds)
  ? new Set(mistakes.context.reviewIds).size : tricky.length;
 const mistakeCaption=`${resumeMistakes?'Tiếp tục lượt ôn · ':''}${mistakeCount} thẻ`;
 const drawer=(key,title,caption)=>
  `<a class="herb-drawer" href="#review/${key}"><span><b>${title}</b><small>${caption}</small></span></a>`;
 if(!drawerKey){
  $('#reviewpage').innerHTML=`<header class="herb-sign"><h1>Tiệm thuốc bắc</h1><p>Chuyên trị quên Hán tự</p></header><div class="herb-jars" aria-hidden="true"></div><div class="herb-cabinet">${drawer('due','Ôn đến hẹn',dueCaption)}${drawer('mistakes','Chữ hay nhầm',mistakeCaption)}${drawer('mix','Tự bốc thuốc',recentMix?'Có lượt đang ôn':'Chọn bài')}${drawer('usage','Bắt mạch dùng từ','So sánh từ · Luyện tình huống')}${drawer('reading','Ra phố thử chữ',transferDrawerCaption())}</div>`;
  return;
 }
 const page=$('#reviewdrawerpage');
 if(drawerKey==='reading'){renderTransferDrawer(page);return;}
 const title={due:'Ôn đến hẹn',mistakes:'Chữ hay nhầm',mix:'Tự bốc thuốc'}[drawerKey];
 if(drawerKey==='due'||drawerKey==='mistakes'){
  const isDue=drawerKey==='due',enabled=isDue?!!(turn||(queueEnabled?count:dueCount)):!!(resumeMistakes||tricky.length);
  const caption=isDue?dueCaption:mistakeCaption;
  const label=isDue?(turn?'Tiếp tục lượt ôn':queueEnabled?'Kiểm tra trí nhớ':'Bắt đầu lượt ôn'):(resumeMistakes?'Tiếp tục lượt ôn':'Bắt đầu ôn');
  const id=isDue?'startneeded':'startmistakes';
  page.innerHTML=herbBackLink()+(isDue&&queueEnabled?dueReviewOverviewHTML({dueCount,count,turn,split,errors,practiceBatch,batch,supplemental,deferred:work.deferred,reviewedCount:work.reviewedCount,singleRadical}):
   '<section class="usage-content"><h1>'+title+'</h1><p>'+caption+'</p><button class="primary" id="'+id+'" '+(enabled?'':'disabled')+'>'+label+'</button>'+(isDue&&!SRS_ACTIVE?dueGroupsMarkup(turn,due,duePlans):'')+'</section>');
  attachLearningAdvice(page.querySelector('.usage-content'),drawerKey);
  if(isDue&&queueEnabled&&!turn){
   introduceHelp(page,'due',!!count&&!work.reviewedCount&&!errors.length);
   const home=page.querySelector('#due-home');
   if(home)home.onclick=()=>go('#learn');
   const supplementButton=page.querySelector('#start-supplemental');
   if(supplementButton)supplementButton.onclick=startSupplementalReview;
   const repairButton=page.querySelector('#start-recall-errors');
   if(repairButton)repairButton.onclick=()=>gameStorage.runAction(()=>startQueuedRecallGame(batch.length?RECALL_GAME_MIN:practiceBatch.length>1?2:1));
   const radicalButton=page.querySelector('#start-radical-recheck');
   if(radicalButton)radicalButton.onclick=()=>gameStorage.runAction(startSingleRadicalRetry);
  }
  if(isDue&&!SRS_ACTIVE){const groups=duePlans;page.querySelectorAll('[data-due-group]').forEach(button=>button.onclick=()=>{const index=Number(button.dataset.dueGroup);if(index===-1&&turn)startDueTurn();else if(index>=0&&!turn&&groups[index])startDueTurn(groups[index].map(cardId));});}
  const startButton=$('#'+id);
  if(startButton)startButton.onclick=()=>{
   if(!enabled)return;
   if(isDue)startDueTurn(!turn&&duePlans?.[0]?duePlans[0].map(cardId):null);
   else if(resumeMistakes){mistakes.context.origin='#review/mistakes';navPersist();go(sessionLink(mistakes));}
   else startContext({type:'review',drawer:'mistakes',ids:hskLessons.filter(l=>studiedLesson(l.id)).map(l=>l.id),reviewIds:tricky.map(cardId),origin:'#review/mistakes'});
  };
  return;
 }
 page.innerHTML=herbBackLink()+'<div class="usage-content"><h1>'+title+'</h1>'+ `<section class="review-builder" id="mixdrawer"><p>Mỗi bàn tối đa ${REVIEW_BOARD_LIMIT} thẻ. Có thể nghỉ sau bất kỳ bàn nào.</p><fieldset class="review-lessons"><legend>Bài học</legend>${hskLessons.map(l=>`<label><input type="checkbox" data-review-lesson="${l.id}" ${ids.includes(l.id)?'checked':''} ${studiedLesson(l.id)?'':'disabled'}><span><b>Bài ${l.id} · ${l.name}</b><small>${studiedLesson(l.id)?l.title:'Học xong một lượt để ôn'}</small></span></label>`).join('')}</fieldset><div class="mix-shortcuts"><button id="lastthree">3 bài đã học gần nhất</button><button id="alllessons">Tất cả bài đã học</button></div><p id="mixcount" role="status"></p><button id="startmix" class="primary">Bắt đầu ôn trộn →</button></section>`+'</div>';
 const selectedMixLessons=()=>[...document.querySelectorAll('[data-review-lesson]:checked')]
  .map(e=>+e.dataset.reviewLesson).filter(studiedLesson);
 const update=()=>{
  const selected=selectedMixLessons(),count=mixReviewCards(selected).length,session=getSession(mixReviewId(selected));
  const resume=session&&!session.finished;
  $('#mixcount').textContent=selected.length
   ? `${selected.length} bài · ${count} thẻ${resume?' · Bàn '+(mixResumePage(session)+1)+'/'+activityPages(session.activities[session.index],session):''}`
   : 'Chọn ít nhất một bài.';
  $('#startmix').textContent=resume?'Tiếp tục ôn trộn':'Bắt đầu ôn trộn';
  $('#startmix').disabled=!count;
 };
 document.querySelectorAll('[data-review-lesson]').forEach(e=>e.onchange=update);
 const select=ns=>{document.querySelectorAll('[data-review-lesson]').forEach(e=>e.checked=ns.includes(+e.dataset.reviewLesson));update()};$('#lastthree').onclick=()=>select(hskLessons.filter(l=>studiedLesson(l.id)).slice(-3).map(l=>l.id));$('#alllessons').onclick=()=>select(hskLessons.filter(l=>studiedLesson(l.id)).map(l=>l.id));
 $('#startmix').onclick=()=>{const selected=selectedMixLessons();if(selected.length)startContext({type:'mix',ids:selected})};update();
}
// Phase 2a: build a side-effect-free, skill-specific candidate plan. This
// is intentionally separate from makeSession until the session/reward/merge
// activation gate has passed integrated QA. It uses real curriculum IDs.
const srsAssemblyAvailability=new Map();
function srsCardSkills(card){
 const single=!card.radical&&[...card.h].length===1;
 if(single&&!srsAssemblyAvailability.has(card.h))srsAssemblyAvailability.set(card.h,characterPath([card]).tasks.some(playableAssemblyTask));
 return srsRequiredSkills(card,single&&srsAssemblyAvailability.get(card.h));
}
function srsEligibleEntries(cards=acquired()){
 const eligible=studiedCards();
 const entries=new Map();
 for(const item of cards){
  const id=cardId(item),card=reviewCardFor(id);
  if(!card||cardId(card)!==id||!eligible.has(coverageKey(card)))continue;
  entries.set(id,{id,card,item,skills:srsCardSkills(card)});
 }
 return srsUniqueEntries([...entries.values()]);
}
function srsCandidateDue(now=Date.now(),entries=srsEligibleEntries()){
 return srsDueCandidates(entries,now);
}
function srsRepairRows(card,rows){
 const id=cardId(card);
 return book[id]?.assemblyRetry&&srsCardSkills(card).includes('assembly')&&!rows.some(r=>r.skill==='assembly')
  ?[...rows,{skill:'assembly'}]:rows;
}
function srsCandidatePlan(candidates=srsCandidateDue(),limit=REVIEW_BOARD_LIMIT,fullRepair=false,combinedRepair=false,previousParts=[]){
 if(!Number.isInteger(limit)||limit<1||limit>REVIEW_BOARD_LIMIT)throw Error('Invalid review board limit');
 // Limit unique due targets; prerequisite-only cards do not consume the
 // target quota, but every individual board is still capped.
 const selected=srsUniqueEntries(candidates).slice(0,limit);
 const targets=selected.map(({id,rows})=>({id,skills:rows.map(r=>r.skill)}));
 const byId=new Map(),poolByKey=new Map();
 const owned=c=>{const entry=book[cardId(c)];return !!(entry?.seen>0||entry?.cleanRounds>0)};
 const learned=acquired(),learnedGlyphs=new Set(learned.filter(c=>!c.radical&&!c.componentOnly&&[...c.h].length===1).map(c=>c.h));
 const learnedRadicals=new Set(learned.filter(c=>c.radical).map(c=>radicalByForm.get(c.h)||c.h));
 const learnedWords=new Set(learned.filter(c=>!c.radical&&!c.componentOnly&&[...c.h].length>1).map(c=>c.h));
 const knownPiece=c=>owned(c)||(c.radical||c.kind==='radical'?learnedRadicals.has(radicalByForm.get(c.h)||c.h):learnedGlyphs.has(c.h));
 const targetSkills=new Map(targets.map(t=>[t.id,new Set(t.skills)]));
 function put(key,card,skill,prerequisite=false){
  if(!card)return;
  const id=cardId(card),pairKey=JSON.stringify([key,id,skill]);
  if(byId.has(pairKey)){
   if(!prerequisite)byId.get(pairKey).prerequisite=false;
   return;
  }
  const row={card,id,skill,prerequisite};
  byId.set(pairKey,row);
  if(!poolByKey.has(key))poolByKey.set(key,[]);
  poolByKey.get(key).push(row);
 }
 function addRecognition(card,skill,prerequisite){
  put(card.radical||card.kind==='radical'?'radicals':'characters',card,skill,prerequisite);
 }
 function needRadical(card){
  if(!fullRepair&&knownPiece(card))return;
  addRecognition(card,'face',true);addRecognition(card,'meaning',true);
 }
 function addAssembly(card,prerequisite){
  const path=characterPath([card]);
  path.pieces.forEach(needRadical);
  for(const task of path.tasks.filter(playableAssemblyTask))put('assembly',task,'assembly',prerequisite);
 }
 function needCharacter(card){
  if(!card||!fullRepair&&knownPiece(card))return;
  if(card.radical||card.kind==='radical'){needRadical(card);return;}
  addAssembly(card,true);addRecognition(card,'face',true);addRecognition(card,'meaning',true);
 }
 function partCard(h,word){
  return hskCards.find(c=>c.h===h&&c.lesson===word.lesson&&c.exampleWord===word.h)||
   lessonCharacters([word.lesson]).find(c=>c.h===h)||cardFor(h);
 }
 // Equivalent constituent cards can have lesson-specific IDs (学, 们).
 // Share a representative only when glyph, reading, meaning and category
 // agree. An actual failed target keeps its own ID. On restore keep the
 // original representative so a pruned neighbour cannot change a board.
 const sharedParts=new Map(),frozenParts=new Set();
 const partKey=c=>JSON.stringify([c.h,c.p,c.m,c.category,c.pos]);
 function registerPart(card,frozen=false){
  if(!card||card.radical||[...card.h].length!==1)return;
  const key=partKey(card),old=sharedParts.get(key);
  if(frozenParts.has(key))return;
  const rank=c=>Number(targetSkills.has(cardId(c)))*2+Number(owned(c));
  if(!old||frozen||rank(card)>rank(old))sharedParts.set(key,card);
  if(frozen)frozenParts.add(key);
 }
 if(combinedRepair){
  previousParts.forEach(c=>registerPart(c,true));
  selected.forEach(({card})=>registerPart(card));
  const explored=new Set();
  function collectParts(word){
   const id=cardId(word);
   if(explored.has(id))return;
   explored.add(id);
   for(const h of new Set([...word.h]))registerPart(partCard(h,word));
   wordPrerequisites(word).forEach(collectParts);
  }
  selected.filter(({card})=>!card.radical&&[...card.h].length>1).forEach(({card})=>collectParts(card));
 }
 const visitedWords=new Set();
 function addComposition(card,prerequisite){
  const id=cardId(card);
  if(visitedWords.has(id))return;
  visitedWords.add(id);
  for(const h of new Set([...card.h])){
   const part=partCard(h,card);
   needCharacter(combinedRepair&&part?sharedParts.get(partKey(part))||part:part);
  }
  for(const part of wordPrerequisites(card))if(fullRepair||!owned(part)&&!learnedWords.has(part.h))addComposition(part,true);
  put('words',card,'composition',prerequisite);
 }
 for(const {card,id} of selected){
  const skills=targetSkills.get(id);
  // Reconstruct only the actual forgotten card and its own dependencies:
  // do not select the rest of its lesson or other remembered targets.
  // Keep only the failed skills as scheduled targets; the other steps
  // are linked practice, not extra due-card admissions.
  if(combinedRepair&&(card.radical||card.kind==='radical')){
   // A mixed radical-only queue also shares both matching formats,
   // without a one-card side game merely because its failed skill differed.
   needRadical(card);
  }else if(fullRepair&&!card.radical&&card.kind!=='radical'){
   if([...card.h].length>1)addComposition(card,!skills.has('composition'));
   else needCharacter(card);
  }
  for(const skill of skills){
   if(skill==='face'||skill==='meaning')addRecognition(card,skill,false);
   else if(skill==='assembly')addAssembly(card,false);
   else if(skill==='composition')addComposition(card,false);
  }
 }
 // If a prerequisite was also selected as a due target, mark only its
 // actual due skills as targets. Extra skills remain introduction only.
 for(const row of byId.values())if(targetSkills.get(row.id)?.has(row.skill))row.prerequisite=false;
 const activities=[];
 for(const def of ACTIVITY_DEFS){
  const rows=poolByKey.get(def.key)||[];
  if(!rows.length)continue;
  const pool=uniqueCards(rows.map(r=>r.card));
  const indices=new Map(pool.map((card,i)=>[cardId(card),i]));
  const plan=[];
  for(const skill of SRS_SKILLS){
   let list=rows.filter(r=>r.skill===skill);
   if(!list.length)continue;
   const recognitionSkill=skill==='face'||skill==='meaning';
   // Keep prerequisite words shorter than the compound that needs them.
   if(skill==='composition')list=[...list].sort((a,b)=>a.card.h.length-b.card.h.length);
   const boards=recognitionSkill?recognitionBoards(list.map(r=>r.card),limit,skill==='meaning',true):
    combinedRepair?spreadRounds(list.map(r=>r.card),limit):
    Array.from({length:Math.ceil(list.length/limit)},(_,i)=>list.slice(i*limit,(i+1)*limit).map(r=>r.card));
   if(skill==='meaning')pairReviewPictures(boards,limit,card=>card);
   const rowMap=new Map(list.map(r=>[r.id,r]));
   for(const board of boards.filter(b=>b.length))plan.push({skill,format:skill==='meaning'?'image':skill==='face'?'text':'assembly',
    indices:board.map(c=>indices.get(cardId(c))),
    prerequisiteIds:board.filter(c=>rowMap.get(cardId(c)).prerequisite).map(cardId)});
  }
  activities.push({...def,pool,plan,missed:[]});
 }
 return {targets,activities};
}
// A durable adaptive session keeps explicit page/skill identities. Never
// reinterpret a legacy saved board as one of these pages.
function srsAnswerKey(id,skill){return JSON.stringify([id,skill]);}
function srsBoardToken(session,index=session.index,page=session.page){return session.id+':'+index+':'+page;}
function srsSessionSkill(session=playSession){return session?.context.adaptiveSrs?session.activities[session.index]?.plan?.[session.page]?.skill:null;}
function srsSessionObservation(session,id,skill,index,page){
 return srsCanonicalHistory(srsSharedItem(book[id],id)?.memorySrs?.[skill]).events.find(e=>e[1]===srsBoardToken(session,index,page));
}
function makeAdaptiveDueSession(candidates=srsCandidateDue(),fullRepair=false,combinedRepair=false){
 const {targets,activities}=srsCandidatePlan(candidates,REVIEW_BOARD_LIMIT,fullRepair,combinedRepair);
 if(!targets.length||!activities.length)return null;
 const now=Date.now();
 return {id:'adaptive-'+now+'-'+Math.random().toString(36).slice(2,10),context:{type:'review',dueBatch:true,adaptiveSrs:1,started:true,ids:[],reviewIds:targets.map(t=>t.id),skillTargets:targets,...(fullRepair?{recallFullRepair:1}:{}),...(combinedRepair?{recallCombinedRepair:1}:{}),origin:'#review/due'},
  activities,orderVersion:5,groupedCurriculum:false,dualFormat:true,fullPieceBoards:true,wideAssembly:true,balancedRounds:true,
  semanticBoards:true,index:0,page:0,format:'text',boards:{},completed:[],skillAnswers:{},finished:false,updated:now};
}
function startAdaptiveDueTurn(candidates=null){
 if(candidates===null){const work=srsDueDailyState();candidates=[...work.repairs,...work.core];}
 const session=makeAdaptiveDueSession(candidates.map(e=>({...e,rows:srsRepairRows(e.card,e.rows)})));
 if(!session){go('#review/due');return null;}
 srsAdmit([...new Set((session.context.skillTargets||[]).map(t=>t.id).concat(session.context.reviewIds||[]))]);
 navigationData.sessions[session.id]=session;
 navigationData.lastSession=session.id;
 navPersist();go(sessionLink(session));return session;
}
function srsRecordSessionAnswer(session,id,skill,remembered){
 const key=srsAnswerKey(id,skill);
 const observation=srsSessionObservation(session,id,skill,session.index,session.page);
 const answer=!remembered||session.skillFailures?.[key]||observation?.[2]===SRS_RATING.again?'forgotten':'remembered';
 session.skillAnswers||={};
 // Restarting a page must not erase its first failed recall.
 if(session.skillAnswers[key]!=='forgotten')session.skillAnswers[key]=answer;
 (session.skillAnsweredAt||={})[key]=Date.now();
 return session.skillAnswers[key];
}
function srsPendingOnBoard(session,index,page){
 const snap=session.boards[index+':'+page];
 return !!(snap?.pendingMatchPreview||snap?.pending==='match'||snap?.pending==='assembly-reveal'||
  (session.index===index&&session.page===page&&session.pendingGrade));
}
function srsPendingRecallRepair(session,id,skill,item){
 const ref=session.context?.recallRepairSources?.find(r=>r.id===id&&r.skill===skill);
 const source=ref?getSession(ref.source):session;
 const receipt=source?.screenReceipt;
 if(!receipt?.remediation?.includes(id))return false;
 const evidence=receipt.observations?.find(e=>e.cardId===id);
 if(!evidence)return false; // unsupported cards follow their actual due schedule
 if(skill==='assembly'&&evidence.repairRequired&&item.assemblyRetry)return true;
 if(recallFsrsSkill(evidence)!==skill||evidence.outcome==='correct'&&evidence.selfRating&&evidence.support!=='hint')return false;
 // The screening itself may have scheduled relearning a few minutes ahead.
 // Keep its one immediate repair game, unless a later independent review
 // of this specific skill has replaced the screen's evidence.
 const history=srsSharedItem(item,id)?.memorySrs?.[skill];
 const state=srsFold(history),last=state?srsEvidenceProfile(history,state).lastEvent:null;
 const later=last&&last[0]>=(evidence.ratedAt??evidence.startedAt)&&
  last[1]!==source.id&&!last[1].startsWith(source.id+':')&&last[1]!==session.id&&!last[1].startsWith(session.id+':');
 // A newer failed or assisted review is not a successful repair.
 return !(later&&last[2]===SRS_RATING.good&&!['hint','self-report','self-rating','recall-skip'].includes(last[3]));
}
function reconcileAdaptiveTurn(session,now=Date.now()){
 if(!session.context.adaptiveSrs||session.finished)return false;
 // An older development snapshot may have lost its explicit plan during
 // migration. Archive it rather than matching saved tiles to a new pool.
 if(session.activities.some(a=>!Array.isArray(a.plan))){
  session.reviewClosed=true;session.finished=true;session.updated=now;navPersist();return true;
 }
 const answers=session.skillAnswers||{};
 const currentTargets=session.context.skillTargets||[];
 const due=[],remaining=[];
 // A review in another drawer clears only the assessed skill, never the
 // other skills belonging to the same card. Keep our own first observation
 // until its explicit self-rating/reveal is finished.
 for(const target of currentTargets){
  const card=reviewCardFor(target.id),item=book[target.id];
  if(!card||!item)continue;
  const projection=srsProjection(item,target.skills,now),rows=[];
  for(const row of projection.rows){
   const key=srsAnswerKey(target.id,row.skill);
   if(answers[key])continue;
   let own=false;
   for(const [i,a] of session.activities.entries())for(const [p,plan] of a.plan.entries()){
    if(plan.skill!==row.skill||session.boards[i+':'+p]?.complete)continue;
    if(!reviewBoardCards(session,i,p).some(c=>cardId(c)===target.id))continue;
    if(srsSessionObservation(session,target.id,row.skill,i,p)||
       srsPendingOnBoard(session,i,p)){own=true;break;}
   }
   const ref=session.context.recallRepairSources?.find(r=>r.id===target.id&&r.skill===row.skill);
   if(ref){
    const claimedElsewhere=Object.values(navigationData.sessions).some(other=>other!==session&&
     other.context?.recallRepairSources?.some(r=>r.source===ref.source&&r.id===ref.id&&r.skill===ref.skill&&recallRepairClaimActive(other,r))&&
     (other.finished&&!other.reviewClosed||other.skillAnswers?.[key]||!other.finished&&other.id<session.id));
    if(own||!claimedElsewhere&&srsPendingRecallRepair(session,target.id,row.skill,item))rows.push(row);
   }else if(row.due<=now||own||row.skill==='assembly'&&item.assemblyRetry||srsPendingRecallRepair(session,target.id,row.skill,item))rows.push(row);
  }
  const skills=target.skills.filter(skill=>answers[srsAnswerKey(target.id,skill)]||rows.some(r=>r.skill===skill));
  if(skills.length)remaining.push({id:target.id,skills});
  // Once the failed skill has been answered, the remaining linked steps
  // still belong to this chain. Retain them on resume, but do not replay
  // an answered board or revive targets superseded before being answered.
  const practiceRows=session.context.recallFullRepair?skills.map(skill=>({skill})):rows;
  if(practiceRows.length)due.push({id:target.id,card,rows:practiceRows});
 }
 const combinedRepair=!!session.context.recallCombinedRepair;
 const previousParts=combinedRepair?session.activities.find(a=>a.key==='characters')?.pool||[]:[];
 const fresh=srsCandidatePlan(due,REVIEW_BOARD_LIMIT,!!session.context.recallFullRepair,combinedRepair,previousParts);
 const allowed=new Set(fresh.activities.flatMap(a=>a.plan.flatMap(p=>p.indices.map(i=>srsAnswerKey(cardId(a.pool[i]),p.skill)))));
 let changed=JSON.stringify(remaining)!==JSON.stringify(currentTargets);
 session.reviewBoardOverrides||={};
 session.reviewReplacedBoards||={};
 for(const [i,a] of session.activities.entries()){
  for(const [p,plan] of a.plan.entries()){
   const position=i+':'+p,snap=session.boards[position];
   if(snap?.complete||srsPendingOnBoard(session,i,p))continue;
   const before=reviewBoardCards(session,i,p);
   if(snap){
    // A normal reload must preserve the same board and
    // its completed matches. Only rebuild if a target really disappeared
    // or a merged answer is not represented by this coherent checkpoint.
    const solved=new Set((snap.roundHits||[]).map(cardId));
    if(before.every(c=>{const id=cardId(c),key=srsAnswerKey(id,plan.skill);return answers[key]?solved.has(id):allowed.has(key)}))continue;
   }
   const keep=before.filter(card=>{
    const id=cardId(card),key=srsAnswerKey(id,plan.skill);
    return allowed.has(key)&&!answers[key];
   }).map(cardId);
   if(keep.length===before.length)continue;
   // Preserve the original checkpoint; never restore it against a
   // changed pool. Graded cards in a partially finished page are not replayed.
   if(snap)(session.reviewReplacedBoards[position]||=[]).push(snap);
   session.reviewBoardOverrides[position]=keep;
   delete session.boards[position];
   if(!keep.length)session.boards[position]={complete:true,reviewSkipped:true};
   changed=true;
  }
  if(a.plan.every((_,p)=>session.boards[i+':'+p]?.complete)&&!session.completed.includes(a.key)){
   session.completed.push(a.key);changed=true;
  }
 }
 session.context.skillTargets=remaining;
 session.context.reviewIds=remaining.map(t=>t.id);
 if(!session.activities.some((a,i)=>a.plan.some((_,p)=>!session.boards[i+':'+p]?.complete))){
  session.finished=true;session.reviewClosed=true;changed=true;
 }else if(session.boards[boardKey(session)]?.complete){
  const next=nextUnfinishedDuePosition(session);
  if(next){session.index=next.index;session.page=next.page;changed=true;}
 }
 if(changed){session.updated=now;navPersist();}
 return changed;
}
function reviewSingles(cards){
 return uniqueCards(cards.flatMap(d=>[...d.h].map(h=>d.h===h ? d : hskCards.find(part=>part.h===h && part.lesson===d.lesson && part.exampleWord===d.h) || lessonCharacters([d.lesson]).find(part=>part.h===h) || cardFor(h)).filter(Boolean))).filter(d=>!d.radical);
}
function makeSession(ctx,only='all',legacyComponents=false){
 const shapePlan=!legacyComponents&&only==='all'&&(!ctx.dueBatch||!!ctx.relatedDue)&&!ctx.adaptiveSrs;
 const mixBatch=ctx.type==='mix'&&only==='all';
 const reviewing=ctx.type==='review';
 const cards=reviewing?(ctx.reviewIds||[]).map(reviewCardFor).filter(Boolean):[];
 const definitions=ACTIVITY_DEFS.filter(a=>only==='all'||a.key===only);
 const singles=reviewSingles(cards);
 const path=reviewing?characterPath(singles):null;
 const activities=definitions.map(def=>{
  let pool;
  if(!reviewing)pool=poolFor(def.key,ctx);
  else if(def.key==='words')pool=wordsWithPrerequisites(cards.filter(d=>d.h.length>1));
  else if(def.key==='characters')pool=singles;
  else if(def.key==='assembly')pool=path.tasks;
  else {
   const targets=cards.filter(d=>d.radical).map(d=>lessonRadicalCards.get(radicalByForm.get(d.h)||d.h)).filter(Boolean);
   // SRS schedules radical identities independently of the words they build.
   // Legacy due turns omit collected prerequisites; new related turns practice the full path.
   const prerequisites=ctx.dueBatch&&!ctx.relatedDue?path.pieces.filter(d=>{
    const saved=book[cardId(d)];
    return !(saved?.seen>0||saved?.cleanRounds>0);
   }):path.pieces;
   pool=uniqueCards([...targets,...prerequisites]);
  }
  if(def.key==='assembly'&&!legacyComponents&&!ctx.adaptiveSrs&&(!ctx.dueBatch||ctx.relatedDue))pool=pool.filter(playableAssemblyTask);
  if(def.key==='radicals')pool=pool.filter(d=>!d.componentOnly&&lessonRadicalCards.has(radicalByForm.get(d.h)||d.h));
  if(def.key==='words')pool=pool.filter(d=>d.h.length>=2).sort((a,b)=>a.h.length-b.h.length);
  return {...def,pool};
 }).filter(a=>a.pool.length);
 if(ctx.dueBatch){
  const assembly=activities.find(a=>a.key==='assembly');
  assembly?.pool.sort((a,b)=>Number(!!book[cardId(b)]?.assemblyRetry)-Number(!!book[cardId(a)]?.assemblyRetry));
 }
 const id=mixBatch?mixReviewId(ctx.ids):ctx.type==='lesson'?'lesson-'+ctx.lesson:reviewing?(ctx.drawer==='mistakes'?'review-mistakes':ctx.selection?'review-selected-'+[...ctx.reviewIds].sort().join(''):'review-practice'):ctx.type+'-'+ctx.ids.join('-')+'-'+only;
 if(mixBatch)ctx={...ctx,mixBatch:true,origin:mixReviewLink(ctx.ids)};
 if(ctx.dueBatch)ctx.followupsPlanned=true;
 if(!activities.length)return null;
 return {...(!legacyComponents&&['lesson','challenge','mix'].includes(ctx.type)?{characterBoardVersion:2}:{}),groupedCurriculum:only==='all'&&['lesson','challenge','mix','review'].includes(ctx.type),fullPieceBoards:true,wideAssembly:true,...(shapePlan?{componentPlanVersion:2}:{}),groupPlanVersion:2,...(ctx.type==='lesson'&&only==='all'?{pictureBalance:1}:mixBatch?{pictureBalance:ctx.ids.length>=3?3:2}:{}),orderVersion:5,id,context:ctx,activities,index:0,page:0,boards:{},completed:ctx.type==='lesson'&&!lessonComplete(ctx.lesson)?activities.filter(a=>activityComplete(ctx.lesson,a.key)).map(a=>a.key):[],format:'text',semanticBoards:true,balancedRounds:true,dualFormat:true,finished:false,updated:Date.now()};
}
// Flush the old board before replacing its session or changing its page key.
// Detach it so route departure cannot write the old snapshot into the new plan.
function detachActivePlay(){if(currentView==='play'&&playSession){suspendPlay();playSession=null;}}
function startLesson(n,key=null,page=null){
 if(!unlockedLesson(n))return;
 const id='lesson-'+n, saved=getSession(id);
 const session=saved&&(!saved.finished||key)?saved:makeSession(lessonContext(n));
 if(!session)return;
 if(session!==saved&&!key)setPackedStart(session);
 if(key){
  const index=session.activities.findIndex(a=>a.key===key);
  if(index<0)return;
  const activity=session.activities[index];
  if(session.groupedCurriculum){
   if(page===null){
    page=Array.from({length:activityPages(activity,session)},(_,i)=>i).find(i=>groupAvailable(session,key,i));
   }
   if(!Number.isInteger(page)||page<0||page>=activityPages(activity,session)||!groupAvailable(session,key,page))return;
  }else{
   if(pendingLessonPrerequisite(n,key))return;
   page=0;
   while(session.boards[index+':'+page]?.complete&&page+1<activityPages(activity,session))page++;
  }
  detachActivePlay();
  if(session.boards[index+':'+page]?.complete){
   const position=index+':'+page;
   (session.replayedGroups||={})[position]=true;
   delete session.boards[position];
  }
  session.finished=false;session.index=index;session.page=page;
 }else detachActivePlay();
 navigationData.sessions[id]=session;navigationData.lastSession=id;
 navPersist();go(sessionLink(session));
}
function startContext(ctx,only='all',skipRecallPreview=false){
 if(ctx.type==='mix'&&only==='all'){
  const ids=[...new Set(ctx.ids.filter(studiedLesson))].sort((a,b)=>a-b);
  const saved=getSession(mixReviewId(ids));
  if(saved&&!saved.finished){
   // Persist the outgoing board under its original position before resume
   // advances the saved mix pointer, including when already inside this mix.
   detachActivePlay();
   if(saved.groupPlanVersion>=1&&!saved.legacyGroupLayout){
    if(saved.boards[saved.index+':'+saved.page]?.complete)setPackedStart(saved);
   }else saved.page=mixResumePage(saved);
   navPersist();
   go(sessionLink(saved));
   return;
  }
  ctx={...ctx,ids};
 }
 if(ctx.type==='challenge' && getSession('challenge-'+ctx.ids.join('-')+'-'+only)?.finished){
  navigationData.streetStamps||={};
  navigationData.streetStamps[ctx.ids.join('-')]=true;
 }
 const savedId=ctx.type==='review'&&!ctx.selection?(ctx.drawer==='mistakes'?'review-mistakes':'review-practice'):null;
 const saved=savedId&&getSession(savedId);
 if(saved&&!saved.finished){go(sessionLink(saved));return}
 const fresh=makeSession(ctx,only);if(!fresh){$('#appnotice').textContent='Chưa có nội dung phù hợp để luyện.';return}const prior=getSession(fresh.id),s=prior&&!prior.finished?prior:fresh;
 if(!prior&&!skipRecallPreview&&ctx.type==='challenge'&&only==='all'){
  const runtime=smartDueRuntime();
  // A pre-existing uncommitted recall checkpoint must be restored with its
  // original board layout instead of being silently repacked.
  if(runtime?.engine&&ctx.ids.every(lessonComplete)&&!runtime.checkpoint?.read('cumulative')&&!smartChallengeDraft){
   prepareCumulativeRecallBoard(fresh,c=>!c.radical&&!c.componentOnly&&[...c.h].length===1&&ctx.ids.includes(c.lesson)&&lessonComplete(c.lesson)&&
    !!(book[cardId(c)]?.seen>0||book[cardId(c)]?.cleanRounds>0)&&runtime.engine.available(c).includes('meaning-to-glyph'));
  }
  if(startCumulativeRecallPreview(fresh))return;
 }if(s===fresh){if(prior?.screenReceipt?.kind==='cumulative')s.screenReceipt=prior.screenReceipt;setPackedStart(s);}detachActivePlay();navigationData.sessions[s.id]=s;navigationData.lastSession=s.id;navPersist();go(sessionLink(s));}
// Freeze pools within a session so a successful answer cannot remove the next review card.
lessonPool=function(kind){return playSession?.activities.find(a=>a.key===kind)?.pool||[]};
function recognition(key) { return key === 'radicals' || key === 'characters'; }
// A written form can have two lesson-specific meanings. Keep them on different boards.
function recognitionBoards(cards, size, semantic=false, balanced=false) {
 const boards=balanced?Array.from({length:Math.ceil(cards.length/size)},()=>[]):[];
 for(const card of cards) {
  const candidates=boards.filter(items=>items.length<size && !items.some(item=>semantic?visualConflict(item,card):item.h===card.h));
  let board=balanced?candidates.reduce((shortest,items)=>!shortest||items.length<shortest.length?items:shortest,null):candidates[0];
  if(!board){board=[];boards.push(board)}
  board.push(card);
 }
 if(balanced){
  for(const board of boards){
   for(const donor of boards){
    if(donor.length<=board.length+1)continue;
    const index=donor.findIndex(card=>board.every(item=>semantic?!visualConflict(item,card):item.h!==card.h));
    if(index>=0)board.push(...donor.splice(index,1));
   }
  }
 }
 return boards.filter(items=>items.length);
}
function spreadRounds(cards, limit, unit=1) {
 const units=Math.ceil(cards.length/unit);
 const count=Math.ceil(units/(limit/unit));
 return Array.from({length:count},(_,index)=>{
  const start=index*Math.floor(units/count)+Math.min(index,units%count);
  const end=start+Math.floor(units/count)+Number(index<units%count);
  return cards.slice(start*unit,end*unit);
 });
}
// Only rebalance newly built picture pages. Never add unrelated review targets.
function pairReviewPictures(groups,limit,cardFor){
 if(limit<2)return;
 const compatible=(a,b)=>!visualConflict(cardFor(a),cardFor(b));
 for(const group of groups){
  if(group.length!==1)continue;
  const single=group[0];
  const destination=groups.find(g=>g!==group&&g.length&&g.length<limit&&g.every(x=>compatible(x,single)));
  if(destination){destination.push(group.pop());continue;}
  for(const donor of groups){
   if(donor.length<3)continue;
   const at=donor.findLastIndex(x=>compatible(x,single));
   if(at<0)continue;
   group.push(...donor.splice(at,1));
   break;
  }
 }
}
function balancedReviewBoards(pool,limit,format){
 limit=Math.min(limit,12);
 const groups=new Map();
 pool.forEach((card,i)=>{
  if(!groups.has(card.h))groups.set(card.h,[]);
  groups.get(card.h).push(i);
 });
 const count=Math.max(Math.ceil(pool.length/limit),...Array.from(groups.values(),g=>g.length));
 const pages=Array.from({length:count},()=>({format,indices:[]}));
 for(const group of groups.values()){
  const shortest=[...pages].sort((a,b)=>a.indices.length-b.indices.length);
  group.forEach((index,i)=>shortest[i].indices.push(index));
 }
 if(format==='image'){
  const separated=Array.from({length:count},()=>({format,indices:[]}));
  for(const {indices} of pages)for(const index of indices){
   const eligible=separated.filter(p=>p.indices.length<limit && p.indices.every(i=>!visualConflict(pool[i],pool[index])));
   let target=eligible.sort((a,b)=>a.indices.length-b.indices.length)[0];
   if(!target){target={format,indices:[]};separated.push(target);}
   target.indices.push(index);
  }
  pairReviewPictures(separated.map(p=>p.indices),limit,i=>pool[i]);
  return separated.filter(p=>p.indices.length);
 }
 return pages;
}
function rememberReviewMiss(card){
 const a=activeActivity();
 if(!a?.plan || playSession.context.dueBatch || playSession.context.mixBatch || mode!==1 || a.plan[playSession.page].retry)return;
 const index=a.pool.findIndex(item=>cardId(item)===cardId(card));
 if(index>=0 && !a.missed.includes(index))a.missed.push(index);
}
function activityPages(activity,session=playSession) {
 if(activity.plan)return activity.plan.length;
 const chunks = activityBoards(activity,session).length;
 return Math.max(1, chunks * (recognition(activity.key) ? 2 : 1));
}
// A saved board retains its format and card order when its page gains a partner.
// A perfect due screen persists its receipt without any playable boards.
// Keep it in history and out of every board migration, including legacy saves.
function isRecallReceiptOnly(s){
 return s.finished===true&&s.context?.dueBatch&&s.activities?.length===0&&
  s.screenReceipt?.kind!=='cumulative'&&s.screenReceipt?.remediation?.length===0;
}
// Compacted sessions are finished history: boot migrations and repairs leave them alone.
function playableSavedSessions(){
 return Object.values(navigationData.sessions).filter(s=>!isRecallReceiptOnly(s)&&!s.compacted);
}
for (const session of playableSavedSessions()) {
 for(const activity of session.activities)if(activity.plan)activity.missed ||= [];
 if (session.dualFormat) continue;
 const boards = {};
 for (const [key, board] of Object.entries(session.boards)) {
  const [index, page] = key.split(':').map(Number);
  const paired = recognition(session.activities[index].key);
  const newPage = paired ? page * 2 + Number(board.format === 'image') : page;
  boards[index + ':' + newPage] = board;
  if (index === session.index && page === session.page) session.migratedPage = newPage;
 }
 session.page = session.migratedPage ?? (recognition(session.activities[session.index].key) ? session.page * 2 : session.page);
 delete session.migratedPage;
 session.boards = boards;
 session.dualFormat = true;
}
const migratedRadicals=new Map();
function canonicalReviewId(id){
 if(migratedRadicals.has(id))return migratedRadicals.get(id);
 if(!id.startsWith('component-'))return id;
 return lessonRadicalCards.get(radicalByForm.get(id.slice(10)))?.senseId;
}
for(const [id,entry] of Object.entries(book)){
 if(entry.radical){
  const canonical=lessonRadicalCards.get(radicalByForm.get(entry.h))?.senseId;
  if(canonical&&canonical!==id)migratedRadicals.set(id,canonical);
 }
 if(!id.startsWith('component-')&&!migratedRadicals.has(id))continue;
 const target=canonicalReviewId(id);
 if(target){
  const prior=book[target];
  const latest=(prior?.lastQualifiedAt||0)>=(entry.lastQualifiedAt||0)&&prior?prior:entry;
  book[target]={...latest,...lessonRadicalCards.get(target.slice(8)),seen:Math.max(prior?.seen||0,entry.seen||0)};
 }
 delete book[id];
}
gameStorage.setItem('hanzi-garden-v1',JSON.stringify(book));
for(const saved of playableSavedSessions()){
 if(saved.context.adaptiveSrs||saved.orderVersion===5)continue;
 if(saved.context.reviewIds)saved.context.reviewIds=[...new Set(saved.context.reviewIds.map(canonicalReviewId).filter(Boolean))];
 const only=saved.activities.length===1 && saved.context.type!=='lesson'?saved.activities[0].key:'all';
 const fresh=makeSession(saved.context,only,true);
 if(!fresh){delete navigationData.sessions[saved.id];continue}
 Object.assign(saved,{activities:fresh.activities,orderVersion:5,index:0,page:0,boards:{},completed:fresh.completed});
 if(saved.context.dueBatch)saved.context.followupsPlanned=true;
 const first=saved.activities.findIndex(a=>!saved.completed.includes(a.key));
 if(first>=0)saved.index=first;
}
for(const session of playableSavedSessions()){
 if(session.context.adaptiveSrs||session.fullPieceBoards)continue;
 const old=session.activities;
 const fresh=makeSession(session.context,old.length===1 && !session.context.dueBatch && session.context.type!=='lesson' && old[0].key!=='singleRadical'?old[0].key:'all',true);
 if(!fresh)continue;
 const boards={};
 for(const [key,board] of Object.entries(session.boards)){
  const [i,page]=key.split(':').map(Number);
  const k=old[i]?.key;
  const next=fresh.activities.findIndex(a=>a.key===k);
  if(next>=0 && k!=='assembly')boards[next+':'+page]=board;
 }
 const was=old[session.index]?.key;
 const step=fresh.activities.findIndex(a=>a.key==='assembly');
 session.activities=fresh.activities;
 session.boards=boards;
 session.completed=session.completed.filter(k=>k!=='singleRadical' && k!=='assembly');
 const current=fresh.activities.findIndex(a=>a.key===was);
 if(step>=0 && (current>=step || current<0 || session.finished)){
  session.index=step;session.page=0;session.finished=false;
 }else{session.index=Math.max(0,current);if(current<0)session.page=0}
 session.fullPieceBoards=true;
}
// Keep unrelated checkpoints when a saved assembly board contains obsolete pieces.
for(const session of playableSavedSessions()){
 if(session.context.adaptiveSrs)continue; // explicit pages must keep their original pool and indices
 const index=session.activities.findIndex(a=>a.key==='assembly');
 if(index<0)continue;
 const activity=session.activities[index];
 const valid=activity.pool.filter(card=>characterPath([card]).tasks.some(task=>
  task.h===card.h && JSON.stringify(task.parts)===JSON.stringify(card.parts)));
 if(valid.length===activity.pool.length)continue;
 const boards={};
 for(const [key,board] of Object.entries(session.boards)){
  const [i,page]=key.split(':').map(Number);
  if(i!==index)boards[(i>index&&!valid.length?i-1:i)+':'+page]=board;
 }
 session.boards=boards;
 if(session.index===index)session.page=0;
 if(valid.length){activity.pool=valid;delete activity.boardBreaks;delete activity.plan}
 else{
  session.activities.splice(index,1);
  if(!session.activities.length){delete navigationData.sessions[session.id];continue}
  if(session.index>index)session.index--;
  session.index=Math.min(session.index,session.activities.length-1);
 }
}
// Legacy lesson boards follow the current curriculum. Versioned component plans
// freeze their pools, so saved page indices and component prerequisites survive reload.
for(const session of playableSavedSessions()){
 if(session.context.type!=='lesson'||session.componentPlanVersion)continue;
 for(const definition of ACTIVITY_DEFS){
  const pool=poolFor(definition.key,session.context);
  if(definition.key==='words')pool.sort((a,b)=>a.h.length-b.h.length);
  if(!pool.length)continue;
  let index=session.activities.findIndex(activity=>activity.key===definition.key);
  if(index<0){
   index=session.activities.length;
   session.activities.push({...definition,pool:[]});
  }
  const activity=session.activities[index];
  if(session.balancedRounds && session.semanticBoards && !activity.boardBreaks?.length && activity.pool.length===pool.length &&
     pool.every((card,i)=>cardId(card)===cardId(activity.pool[i])))continue;
  activity.pool=pool;
  delete activity.boardBreaks;
  // A board saved by page number may now contain a different set of cards.
  for(const key of Object.keys(session.boards)){
   if(key.startsWith(index+':'))delete session.boards[key];
  }
  if(session.index===index)session.page=0;
  session.completed=session.completed.filter(key=>key!==activity.key);
  session.finished=false;
 }
 session.balancedRounds=true;
 session.semanticBoards=true;
}
// Finished sessions from before today keep their results but drop board snapshots (~88% of their size).
// Each board shrinks to its completion mark, so group progress, lesson menus and availability read as before.
// Kept: context, activities, flags, completed, receipts, recall-substitution marks and acknowledged shapes.
// Same-day sessions stay whole for "Đã ôn hôm nay". Adaptive plans, skill
// answers and immutable receipts are retained; only finished board render caches shrink.
function compactBoardMark(b){return b?.recallSubstituted?b:b?.complete?(b.reviewSkipped?{complete:true,reviewSkipped:true}:{complete:true}):null}
function compactFinishedSessions(now=Date.now()){
 const today=new Date(now);today.setHours(0,0,0,0);
 let changed=false;
 for(const s of Object.values(navigationData.sessions)){
  // Version 1 dropped completion marks; a finished session had every page complete, so restore them.
  if(s.compacted?.version===1&&s.finished){
   s.activities.forEach((a,i)=>{for(let p=0;p<activityPages(a,s);p++)s.boards[i+':'+p]||={complete:true}});
   s.compacted.version=2;changed=true;continue;
  }
  if(!s.finished||s.compacted||s.orderVersion!==5||!s.fullPieceBoards||!((s.updated||0)<today.getTime()))continue;
  const boards=s.boards||{},keep={};
  if(s.context?.adaptiveSrs&&!s.activities.every((a,i)=>a.plan?.every((_,p)=>boards[i+':'+p]?.complete)))continue;
  for(const [key,b] of Object.entries(boards)){const mark=compactBoardMark(b);if(mark)keep[key]=mark}
  const shapes=[...new Set(sessionKnownShapes(s))].sort();
  s.boards=keep;delete s.reviewReplacedBoards;
  s.compacted={version:2,boards:Object.keys(boards).length,shapes};
  changed=true;
 }
 if(changed)navPersist();
 return changed;
}
const curriculumGroups=new WeakMap();
// Pack a lesson from target words backwards, then study it from components forwards.
// A batch ID is shared across all activities; page indices stay compact for checkpoints.
// Improve the greedy plan without deleting any learning target or prerequisite.
// A move carries the dependency closure that would otherwise be out of order.
// A pair occupies two tiles. Only repeated written forms require separate boards.
// Prefer distinct scenes within the same number of evenly sized boards.
function characterBoards(items,cardOf=x=>x,capacity=12){
 const forms=new Map();
 for(const item of items){
  const h=cardOf(item).h;
  if(!forms.has(h))forms.set(h,[]);
  forms.get(h).push(item);
 }
 const boards=Array.from({length:Math.max(Math.ceil(items.length/capacity),...[...forms.values()].map(a=>a.length))},()=>[]);
 for(const copies of [...forms.values()].sort((a,b)=>b.length-a.length)){
  const available=new Set(boards);
  for(const item of copies){
   let best,score=Infinity;
   for(const board of available){
    const cost=board.length*10+board.filter(x=>pictureHintNeeded(cardOf(x),cardOf(item))).length;
    if(cost<score){best=board;score=cost}
   }
   best.push(item);available.delete(best);
  }
 }
 return boards.sort((a,b)=>b.length-a.length);
}

function curriculumRounds(items,key,balance){
 const rounds=[];
 for(const n of items){
  let board=recognition(key)?rounds.find(b=>b.every(m=>!visualConflict(m.card,n.card))):rounds[0];
  if(!board){board=[];rounds.push(board)}
  board.push(n);
 }
 if(balance&&recognition(key)){
  // A visually conflicting card can create a short subround; donate only a compatible card.
  for(const round of rounds.filter(r=>r.length===1)){
   const donors=rounds.filter(r=>r.length>=3).sort((a,b)=>b.length-a.length);
   for(const donor of donors){
    const at=donor.findIndex(n=>round.every(m=>!visualConflict(m.card,n.card)));
    if(at>=0){round.push(...donor.splice(at,1));break;}
   }
  }
 }
 return rounds;
}

function balanceCurriculumBatches(batches,nodes,keys,limit,lockedThrough=0,pictureBalance=false,dense=false){
 const locations=new Map(),dependents=new Map(nodes.map(n=>[n,[]]));
 batches.forEach((b,i)=>keys.forEach(k=>b[k].forEach(n=>locations.set(n,i))));
 for(const n of nodes)for(const dep of n.deps)dependents.get(dep).push(n);
 const total=Object.fromEntries(keys.map(k=>[k,nodes.filter(n=>n.key===k).length]));
 const counts=batches.map(b=>Object.fromEntries(keys.map(k=>[k,b[k].length])));
 const capacity=dense===1?6:12;
 const cost=(k,n)=> (dense&&k==='characters'&&n ? (n<4||n===capacity+1?5000:0)+Math.ceil(n/capacity)*300+n*n : 0)+(n===1&&total[k]>1?100000:0)+(n?100+n*n:0);
 function candidate(node,to){
  const from=locations.get(node);
  if(from===to||from<lockedThrough||to<lockedThrough)return null;
  const move=new Set(),earlier=to<from,stack=[node];
  while(stack.length){
   const n=stack.pop(),at=locations.get(n);
   if(at===to||move.has(n))continue;
   if(at<lockedThrough)return null;
   move.add(n);
   for(const other of earlier?n.deps:dependents.get(n)){
    const p=locations.get(other);
    if(earlier?p>to:p<to)stack.push(other);
   }
  }
  const changed=new Map();
  function row(i){if(!changed.has(i))changed.set(i,{...counts[i]});return changed.get(i)}
  for(const n of move){row(locations.get(n))[n.key]--;row(to)[n.key]++;}
  let delta=0;
  for(const [i,r] of changed)for(const k of keys){
   if(r[k]>limit)return null;
   delta+=cost(k,r[k])-cost(k,counts[i][k]);
  }
  return {move,to,changed,delta};
 }
 for(let pass=0;pass<Math.min(80,batches.length*3);pass++){
  let best=null;
  function consider(c){if(c&&c.delta<0&&(!best||c.delta<best.delta))best=c;}
  for(let i=lockedThrough;i<batches.length;i++)for(const k of keys){
   const size=counts[i][k];
   const short=dense&&k==='characters'&&size>0&&(size<4||size===capacity+1);
   if((size!==1&&!short)||total[k]<2)continue;
   const nearby=counts.map((_,j)=>j).filter(j=>j!==i&&j>=lockedThrough)
    .sort((a,b)=>Math.abs(a-i)-Math.abs(b-i)||a-b).slice(0,8);
   for(const j of nearby){
    for(const n of batches[i][k])consider(candidate(n,j));
    if(counts[j][k]>=3)for(const n of batches[j][k])consider(candidate(n,i));
   }
  }
  if(!best)break;
  for(const n of best.move){
   const from=locations.get(n),arr=batches[from][n.key];
   arr.splice(arr.indexOf(n),1);batches[best.to][n.key].push(n);locations.set(n,best.to);
  }
  for(const [i,r] of best.changed)counts[i]=r;
 }
 // A lone radical may need to travel with its assembly exercises.
 // Try two closures together when moving one would strand an exercise.
 if(pictureBalance===3)for(let i=lockedThrough+1;i<batches.length;i++){
  if(batches[i].radicals.length!==1)continue;
  const source=batches[i-1].radicals;
  if(source.length<4)continue;
  const options=source.map(n=>candidate(n,i)).filter(c=>c&&[...c.move].every(n=>n.key==='radicals'||n.key==='assembly'));
  outer:for(const [k,a] of options.entries())for(const b of options.slice(k+1)){
   const move=new Set([...a.move,...b.move]);
   const sizes=new Map();
   for(const n of move){
    const from=locations.get(n);
    for(const j of [from,i])if(!sizes.has(j))sizes.set(j,{...counts[j]});
    sizes.get(from)[n.key]--;
    sizes.get(i)[n.key]++;
   }
   if([...sizes.values()].some(r=>r.assembly===1||r.assembly>limit||r.radicals>limit))continue;
   const added=[...move].filter(n=>n.key==='radicals');
   if([source.filter(n=>!move.has(n)),batches[i].radicals.concat(added)].some(arr=>curriculumRounds(arr,'radicals',true).some(r=>r.length<2)))continue;
   for(const n of move){
    const arr=batches[locations.get(n)][n.key];
    arr.splice(arr.indexOf(n),1);
    batches[i][n.key].push(n);
    locations.set(n,i);
   }
   for(const [j,r] of sizes)counts[j]=r;
   break outer;
  }
 }
 // One conflicting pair needs four cards to form two playable rounds.
 // Version 1 lesson sessions keep their original three-card repair.
 if(pictureBalance&&!dense)for(let i=lockedThrough+1;i<batches.length;i++){
  const target=batches[i].characters;
  if(target.length===2&&pictureBalance>=2&&limit>=4&&visualConflict(target[0].card,target[1].card)){
   for(let j=i-1;j>=lockedThrough;j--){
    const source=batches[j].characters;
    if(source.length<4)continue;
    const eligible=source.filter(n=>dependents.get(n).every(d=>locations.get(d)>=i)
     &&target.every(m=>!visualConflict(n.card,m.card)));
    // Move both or neither. Check the source using the actual round planner.
    let pair;
    for(let k=0;k<eligible.length&&!pair;k++){
     const first=eligible[k];
     const second=eligible.slice(k+1).find(n=>!visualConflict(first.card,n.card)
      &&curriculumRounds(source.filter(m=>m!==first&&m!==n),'characters',true).every(r=>r.length>=2));
     if(second)pair=[first,second];
    }
    if(!pair)continue;
    for(const n of pair){
     source.splice(source.indexOf(n),1);
     target.push(n);
     locations.set(n,i);
    }
    break;
   }
   continue;
  }
  if(target.length!==3||target.length>=limit)continue;
  const conflicts=(a,b)=>visualConflict(a.card,b.card);
  const edges=target.flatMap((a,k)=>target.slice(k+1).filter(b=>conflicts(a,b)));
  if(edges.length!==1)continue;
  const sources=batches.slice(lockedThrough,i).reverse().map(b=>b.characters);
  const hasConflict=source=>source.some((a,k)=>source.slice(k+1).some(b=>conflicts(a,b)));
  // Prefer the original donor order before trying already split batches.
  if(pictureBalance===3)sources.sort((a,b)=>Number(hasConflict(a))-Number(hasConflict(b)));
  for(const source of sources){
   if(source.length<3||pictureBalance!==3&&source.some((a,k)=>source.slice(k+1).some(b=>conflicts(a,b))))continue;
   const index=source.findIndex(n=>dependents.get(n).every(d=>locations.get(d)>=i)
    &&target.every(m=>!conflicts(n,m))
    &&(pictureBalance!==3||curriculumRounds(source.filter(x=>x!==n),'characters',true).every(r=>r.length>=2)));
   if(index<0)continue;
   const [moved]=source.splice(index,1);
   target.push(moved);
   locations.set(moved,i);
   break;
  }
 }
}

function packedCurriculumGroups(session){
 const keys=['radicals','assembly','characters','words'], limit=12;
 const pools=Object.fromEntries(keys.map(k=>[k,session.activities.find(a=>a.key===k)?.pool||[]]));
 const nodes=[], byKind=Object.fromEntries(keys.map(k=>[k,new Map()]));
 for(const key of keys)for(const card of pools[key]){
  const node={key,card,id:cardId(card),deps:[]};
  nodes.push(node);
  if(!byKind[key].has(card.h))byKind[key].set(card.h,[]);
  byKind[key].get(card.h).push(node);
 }
 function choose(key,h,context){
  const candidates=byKind[key].get(h)||[];
  return candidates.find(n=>n.card.exampleWord===context.h&&n.card.lesson===context.lesson)||
   candidates.find(n=>n.card.lesson===context.lesson)||
   candidates.find(n=>n.id===cardId(context))||candidates[0];
 }
 const needed=new Map();
 for(const node of nodes){
  const {key,card}=node;
  if(key==='characters'||key==='assembly'){
   if(!needed.has(card.h))needed.set(card.h,characterPath([card]).pieces.map(p=>p.h));
   node.deps.push(...needed.get(card.h).map(h=>choose('radicals',h,card)).filter(Boolean));
   if(key==='assembly'&&session.componentPlanVersion){
    for(const [i,h] of card.parts.entries())if(!assemblyPartRadical(card,i)){
     const component=byKind.radicals.get(h)?.find(n=>n.card.componentOnly);
     if(component)node.deps.push(component);
    }
   }
   if(key==='characters')node.deps.push(...(byKind.assembly.get(card.h)||[]));
  }else if(key==='words'){
   node.deps.push(...[...new Set([...card.h])].map(h=>choose('characters',h,card)).filter(Boolean));
   node.deps.push(...wordPrerequisites(card).map(part=>choose('words',part.h,card)).filter(Boolean));
  }
  node.deps=[...new Set(node.deps)].filter(n=>n!==node);
 }
 const groups=Object.fromEntries(keys.map(k=>[k,[]]));
 groups.batchNumbers=Object.fromEntries(keys.map(k=>[k,[]]));
 groups.nodes=Object.fromEntries(keys.map(k=>[k,[]]));
 groups.needed=needed;
 const assigned=new Set(), locations=new Map();
 function closure(node,local){
  const result=[],visiting=new Set(),seen=new Set();
  function walk(n){
   if(assigned.has(n)||local.has(n)||seen.has(n))return;
   if(visiting.has(n))throw Error('Cyclic curriculum dependency: '+n.card.h);
   visiting.add(n);n.deps.forEach(walk);visiting.delete(n);seen.add(n);result.push(n);
  }
  walk(node);return result;
 }
 function fits(batch,addition){
  for(const n of addition){
   const peers=batch[n.key].concat(addition.filter(m=>m!==n&&m.key===n.key));
   if(peers.length>=limit)return false;
   // Visual conflicts are resolved as short recognition rounds inside the same batch.
  }
  return true;
 }
 const batches=[];
 while(assigned.size<nodes.length){
  const batch=Object.fromEntries(keys.map(k=>[k,[]])),local=new Set();
  function add(list){for(const n of list){if(!local.has(n)){batch[n.key].push(n);local.add(n);}}}
  function remaining(key){return nodes.filter(n=>n.key===key&&!assigned.has(n)&&!local.has(n))}
  // Prefer two-character targets, then longer targets. Shared dependencies cost no extra cards.
  while(true){
   const candidates=remaining('words').map(n=>({n,add:closure(n,local)})).filter(c=>fits(batch,c.add));
   if(!candidates.length)break;
   candidates.sort((a,b)=>a.n.card.h.length-b.n.card.h.length||
    b.add.filter(n=>n.key==='words').length-a.add.filter(n=>n.key==='words').length||
    a.add.length-b.add.length);
   add(candidates[0].add);
  }
  // Fill spare capacity with genuinely independent cards, not parts reserved for a later word.
  const reserved=new Set(remaining('words').flatMap(n=>closure(n,local)));
  for(const key of ['characters','assembly','radicals'])for(const n of remaining(key)){
   if(reserved.has(n))continue;
   const addition=closure(n,local);
   if(addition.every(m=>!reserved.has(m))&&fits(batch,addition))add(addition);
  }
  // A large/conflicting closure can require earlier prerequisite batches. Always make progress.
  if(!local.size){
   for(const key of keys)for(const n of remaining(key)){
    const addition=closure(n,local);
    if(fits(batch,addition))add(addition);
   }
  }
  if(!local.size)throw Error('Unpackable curriculum dependency');
  batches.push(batch);local.forEach(n=>assigned.add(n));
 }
 const locked=session.groupPlanLockedThrough||0;
 if(session.groupPlanVersion>=2)balanceCurriculumBatches(batches,nodes,keys,limit,locked,session.pictureBalance,session.characterBoardVersion||false);
 let batchNumber=0;
 for(let i=0;i<batches.length;i++){
  const batch=batches[i];
  if(i>=locked&&!keys.some(k=>batch[k].length))continue;
  batchNumber++;
  for(const key of keys){
   if(!batch[key].length)continue;
   if(key==='words')batch[key].sort((a,b)=>a.card.h.length-b.card.h.length);
   if(session.context.relatedDue>=2)batch[key]=interleaveDueNodes(batch[key],key);

   // Keep the group together even if two cards cannot share the same matching board.
   const dense=key==='characters'&&session.characterBoardVersion&&i>=locked;
   let rounds=dense?characterBoards(batch[key],n=>n.card,session.characterBoardVersion===1?6:12):curriculumRounds(batch[key],key,session.groupPlanVersion>=2&&i>=locked);
   // Keep cumulative recognition within lesson contexts where possible, never add a singleton.
   if(!dense&&session.componentPlanVersion===2&&session.context.type==='challenge'&&key==='characters'){
    rounds=rounds.flatMap(round=>{
     const remaining=new Set(round),sets=[];
     for(const lesson of [...session.context.ids,null]){
      const local=[...remaining].filter(n=>lesson===null?n.card.senseId?.startsWith('part-'):n.card.lesson===lesson);
      if(local.length>=2&&remaining.size-local.length>=2){sets.push(local);local.forEach(n=>remaining.delete(n))}
     }
     return [...sets,[...remaining]];
    });
   }
   // The stored split names the exact original board, not a mutable page
   // number. Reject malformed/stale splits; never move a saved card to a
   // different dependency batch or create a singleton.
   const split=session.context.cumulativeSplit;
   if(dense&&session.context.type==='challenge'&&split?.version===1&&Array.isArray(split.board)&&Array.isArray(split.picked)){
    rounds=rounds.flatMap(round=>{
     const ids=round.map(n=>cardId(n.card)),picked=new Set(split.picked);
     if(JSON.stringify(ids)!==JSON.stringify(split.board)||new Set(ids).size!==ids.length||
        picked.size!==split.picked.length||picked.size<2||ids.length-picked.size<2||[...picked].some(id=>!ids.includes(id)))return [round];
     return [round.filter(n=>picked.has(cardId(n.card))),round.filter(n=>!picked.has(cardId(n.card)))];
    });
   }
   for(const round of rounds){
    const page=groups[key].length;
    groups[key].push(round.map(n=>n.card));
    groups.nodes[key].push(round);
    groups.batchNumbers[key].push(batchNumber);
    for(const n of round)locations.set(n,{key,page,batch:batchNumber});
   }
  }
 }
 groups.locations=locations;
 return groups;
}
function packedPositions(session){
 const groups=groupsForSession(session),positions=[];
 for(const [index,a] of session.activities.entries()){
  for(const [group,batch] of groups.batchNumbers[a.key].entries()){
   const page=recognition(a.key)?2*group:group;
   positions.push({index,page,batch});
   if(recognition(a.key))positions.push({index,page:page+1,batch});
  }
 }
 return positions.sort((a,b)=>a.batch-b.batch||a.index-b.index||a.page-b.page);
}
function packedNextPosition(session,skipCurrent=false){
 return packedPositions(session).find(({index,page})=>
  !(skipCurrent&&index===session.index&&page===session.page)&&
  !session.boards[index+':'+page]?.complete&&groupAvailable(session,session.activities[index].key,page))||null;
}
function setPackedStart(session){
 if(session?.groupedCurriculum&&session.groupPlanVersion>=1){
  const next=packedNextPosition(session);
  if(next){session.index=next.index;session.page=next.page}
 }
}
function packedGroupAvailable(session,key,page,groups){
 const index=session.activities.findIndex(a=>a.key===key);
 const group=recognition(key)?Math.floor(page/2):page;
 const board=groups.nodes[key]?.[group];
 if(!board||index<0)return false;
 const passed=(i,p)=>!!(session.boards[i+':'+p]?.complete||session.replayedGroups?.[i+':'+p]);
 const learned=location=>{
  const i=session.activities.findIndex(a=>a.key===location.key);
  return recognition(location.key)?passed(i,2*location.page)&&passed(i,2*location.page+1):passed(i,location.page);
 };
 if(recognition(key)&&page%2&&!passed(index,page-1))return false;
 const batch=groups.batchNumbers[key][group];
 // Complete the preceding activities of this batch before advancing to the next game.
 for(let i=0;i<index;i++){
  const kind=session.activities[i].key;
  if(groups.batchNumbers[kind].some((number,previous)=>number===batch&&!learned({key:kind,page:previous})))return false;
 }
 return board.every((node,n)=>node.deps.every(dep=>{
  const location=groups.locations.get(dep);
  return location&&(location.key===key&&location.page===group&&key==='words'
   ?board.indexOf(dep)<n:learned(location));
 }));
}

// Pack v1 with its original dependencies first so every saved page keeps its identity.
function retireShapeTiles(session,groups){
 const index=session.activities.findIndex(a=>a.key==='radicals');
 if(index<0||!session.activities[index].pool.some(d=>d.componentOnly))return;
 session.activities[index].name=ACTIVITY_DEFS.find(a=>a.key==='radicals').name;
 for(const [i,cards] of groups.radicals.entries()){
  if(!cards.some(d=>d.componentOnly))continue;
  groups.radicals[i]=cards.filter(d=>!d.componentOnly);
  groups.nodes.radicals[i]=groups.nodes.radicals[i].filter(n=>!n.card.componentOnly);
  for(const page of [2*i,2*i+1]){
   const key=index+':'+page,b=session.boards[key],ids=session.reviewBoardOverrides?.[key];
   if(!groups.radicals[i].some(d=>!ids||ids.includes(cardId(d)))){
    session.boards[key]={...b,complete:true,reviewSkipped:true,retiredShape:true};
    continue;
   }
   if(!b?.tiles?.some(t=>t.d?.componentOnly))continue;
   const selected=new Set((b.selected||[]).map(j=>b.tiles[j]));
   b.tiles=b.tiles.filter(t=>!t.d?.componentOnly);
   b.selected=b.tiles.flatMap((t,j)=>selected.has(t)?[j]:[]);
   b.roundHits=(b.roundHits||[]).filter(d=>!d.componentOnly);
   if(b.lastMatch?.d?.componentOnly){b.lastMatch=null;b.pending=null;b.status=''}
   if(b.pendingMatchPreview?.d?.componentOnly)b.pendingMatchPreview=null;
   b.matched=b.roundHits.length;
   if(b.tiles.length&&b.tiles.every(t=>t.done)&&!b.pendingMatchPreview&&!b.pending)b.complete=true;
  }
 }
}
function groupsForSession(session){
 if(curriculumGroups.has(session))return curriculumGroups.get(session);
 if(session.groupPlanVersion>=1&&!session.legacyGroupLayout){
  const packed=packedCurriculumGroups(session);
  if(session.componentPlanVersion===1)retireShapeTiles(session,packed);
  curriculumGroups.set(session,packed);
  return packed;
 }
 const groups={};
 const pool=key=>session.activities.find(a=>a.key===key)?.pool||[];
 const radicals=pool('radicals'), tasks=pool('assembly');
 const ordered=[], added=new Set();
 const byForm=new Map(radicals.map(card=>[card.h,card]));
 function add(card){if(card&&!added.has(card.h)){added.add(card.h);ordered.push(card)}}
 const needed=new Map();
 for(const card of [...tasks,...pool('characters')]){
  if(needed.has(card.h))continue;
  const parts=characterPath([card]).pieces.map(p=>p.h);
  needed.set(card.h,parts);
  parts.forEach(h=>add(byForm.get(h)));
 }
 radicals.forEach(add);
 groups.radicals=recognitionBoards(ordered,12,true,false);
 const level=new Map(groups.radicals.flatMap((board,i)=>board.map(card=>[card.h,i])));
 const rank=card=>Math.max(0,...(needed.get(card.h)||[]).map(h=>level.get(h)??0));
 function split(cards,key,getRank){
  const buckets=new Map();
  for(const card of cards){
   const n=getRank(card);
   if(!buckets.has(n))buckets.set(n,[]);
   buckets.get(n).push(card);
  }
  return [...buckets.keys()].sort((a,b)=>a-b).flatMap(n=>key==='characters'
   ? recognitionBoards(buckets.get(n),12,true,false):spreadRounds(buckets.get(n),10));
 }
 groups.assembly=split(tasks,'assembly',rank);
 groups.characters=split(pool('characters'),'characters',rank);
 groups.words=[2,3].flatMap(length=>split(pool('words').filter(d=>length===2?d.h.length===2:d.h.length>2),'words',d=>Math.max(0,...[...d.h].map(h=>rank({h})))));
 if(session.legacyGroupLayout){
  for(const activity of session.activities)groups[activity.key]=activityBoards(activity,{...session,groupedCurriculum:false});
 }
 groups.needed=needed;
 curriculumGroups.set(session,groups);
 return groups;
}
function groupAvailable(session,key,page){
 if(session.boards[session.activities.findIndex(a=>a.key===key)+':'+page]?.recallSubstituted)return false;
 if(session.context.adaptiveSrs){
  const index=session.activities.findIndex(a=>a.key===key),activity=session.activities[index];
  if(!activity?.plan?.[page]||session.boards[index+':'+page]?.reviewSkipped)return false;
  if(session.boards[index+':'+page]?.complete)return false;
  return session.activities.slice(0,index).every((a,i)=>a.plan.every((_,p)=>session.boards[i+':'+p]?.complete))&&
   activity.plan.slice(0,page).every((_,p)=>session.boards[index+':'+p]?.complete);
 }
 if(session.context.dueBatch&&session.boards[session.activities.findIndex(a=>a.key===key)+':'+page]?.reviewSkipped)return false;
 const passed=position=>session.boards[position]?.complete||session.replayedGroups?.[position];
 if(!session.groupedCurriculum)return true;
 if(session.groupPlanVersion>=1&&!session.legacyGroupLayout)return packedGroupAvailable(session,key,page,groupsForSession(session));
 if(key==='radicals')return page%2===0||!!passed(session.activities.findIndex(a=>a.key===key)+':'+(page-1));
 const groups=groupsForSession(session);
 const board=groups[key]?.[recognition(key)?Math.floor(page/2):page];
 if(!board)return false;
 if(key==='characters'&&page%2&&!passed(session.activities.findIndex(a=>a.key===key)+':'+(page-1)))return false;
 function learned(kind,h){
  const index=session.activities.findIndex(a=>a.key===kind);
  return (groups[kind]||[]).every((items,g)=>!items.some(card=>card.h===h)||
   (passed(index+':'+(recognition(kind)?2*g:g))&&
   (!recognition(kind)||passed(index+':'+(2*g+1)))));
 }
 if(key==='words')return board.every(card=>[...card.h].every(h=>learned('characters',h))&&wordPrerequisites(card).every(part=>board.slice(0,board.indexOf(card)).some(d=>d.h===part.h)||learned('words',part.h)));
 return board.every(card=>(groups.needed.get(card.h)||[]).every(h=>learned('radicals',h))&&
  (key!=='characters'||learned('assembly',card.h)));
}
for(const session of playableSavedSessions()){
 if(session.groupedCurriculum===undefined&&!session.activities.some(a=>a.plan)){
  session.legacyGroupLayout=true;
  session.groupedCurriculum=true;
 }
 // Page-number snapshots cannot be reassigned to different cards. Keep started legacy sessions intact.
 if(session.groupedCurriculum&&!session.legacyGroupLayout&&!session.groupPlanVersion&&!Object.keys(session.boards).length){
  session.groupPlanVersion=2;setPackedStart(session);
 }else if(session.groupedCurriculum&&!session.legacyGroupLayout&&session.groupPlanVersion===1&&!session.finished){
  // Freeze the whole prefix through every played or current board. Page keys in
  // saved snapshots keep the exact same cards; only the untouched suffix changes.
  const old=groupsForSession(session);
  const positions=[...Object.keys(session.boards),...Object.keys(session.replayedGroups||{})];
  if(positions.length)positions.push(session.index+':'+session.page);
  const batch=positions.map(position=>{
   const [i,p]=position.split(':').map(Number),key=session.activities[i]?.key;
   return old.batchNumbers[key]?.[recognition(key)?Math.floor(p/2):p];
  });
  if(batch.every(Number.isInteger)){
   session.groupPlanLockedThrough=Math.max(0,...batch);
   session.groupPlanVersion=2;curriculumGroups.delete(session);
   if(!positions.length)setPackedStart(session);
  }
 }
}
// Revalidate the exact planned board on restore, not just pool membership.
// A changed curriculum cannot transfer the exemption to a different board.
function reconcileCumulativeMarker(session){
 const marks=Object.entries(session.boards||{}).filter(([,b])=>b?.recallSubstituted);
 if(!marks.length||session.finished)return;
 const receipt=session.screenReceipt,p=receipt?.position;
 let valid=false;
 if(session.context.type==='challenge'&&receipt?.kind==='cumulative'&&receipt.sessionId===session.id&&receipt.replaced===true&&p&&marks.length===1&&marks[0][0]===p.index+':'+p.page&&marks[0][1].complete===true&&Array.isArray(receipt.cardIds)){
  const board=cumulativeRecallBoards(session).find(b=>b.index===p.index&&b.page===p.page);
  valid=!!board&&JSON.stringify(board.cards.map(cardId))===JSON.stringify(receipt.cardIds);
 }
 if(valid)return;
 for(const [key] of marks)delete session.boards[key];
 session.completed=session.completed.filter(k=>k!=='characters');
 setPackedStart(session);
}
for(const session of playableSavedSessions())reconcileCumulativeMarker(session);
function activityBoards(activity,session=playSession) {
 if(session?.groupedCurriculum)return groupsForSession(session)[activity.key];
 const balanced=session?.context.type==='lesson'||session?.balancedRounds===true;
 const kind=activity.key;
 const size=balanced?(kind==='words'||(kind==='assembly'&&!session.wideAssembly)?10:12):pageSize(kind);
 const cards=activity.pool;
 if(kind==='words')return session?.groupPlanVersion>=2?spreadRounds([...cards].sort((a,b)=>a.h.length-b.h.length),size):[2,3].flatMap(n=>spreadRounds(cards.filter(d=>n===2?d.h.length===2:d.h.length>=3),size)).filter(b=>b.length);
 if(kind==='characters'&&session?.characterBoardVersion)return characterBoards(cards,undefined,session.characterBoardVersion===1?6:12);
 if(recognition(kind))return recognitionBoards(cards,size,session?.context.type==='lesson'||session?.semanticBoards,balanced);
 if(balanced)return spreadRounds(cards,size,kind==='pairs'?2:1);
 return Array.from({length:Math.ceil(cards.length/size)},(_,i)=>cards.slice(i*size,(i+1)*size));
}
lessonChunk=function(kind){
 const activity=playSession.activities.find(a=>a.key===kind);
 if(!activity)return [];
 if(playSession.context.dueBatch&&playSession.reviewBoardOverrides)return reviewBoardCards(playSession,playSession.activities.indexOf(activity),lessonPage);
 if(activity.plan)return (activity.plan[lessonPage]?.indices||[]).map(i=>activity.pool[i]);
 const chunk = recognition(kind) ? Math.floor(lessonPage / 2) : lessonPage;
 return activityBoards(activity)[chunk] || [];
};
lessonPages=function(){return activeActivity() ? activityPages(activeActivity()) : 1};
renderHskPanel=function(){};renderPath=function(){};renderModeControls=function(){$('#gamechoices').hidden=true};
renderPractice=function(){document.body.classList.toggle('practice-mode',practice);document.body.classList.toggle('review-theme',practice||playSession?.context.type==='mix');$('#practicebar').hidden=true};
function configureSession(){const a=activeActivity(),ctx=playSession.context,format=a.plan?.[playSession.page]?.format || (playSession.page % 2 ? 'image' : 'text');lessonState.current=ctx.lesson||ctx.ids[ctx.ids.length-1]||1;lessonState.mode=ctx.type==='lesson'?'lesson':ctx.type==='challenge'?'challenge':'mix';lessonState.selected=ctx.ids;lessonState.withPrevious=false;practice=ctx.type==='review'||ctx.mixBatch===true;reviewPool=practice?(ctx.reviewIds||[]).map(reviewCardFor).filter(Boolean):null;stage=a.stage;progress.faceCategory=a.key==='radicals'?'radicals':'vocabulary';progress.structureMode=a.key==='assembly'?'assemble':'family';mode=a.key==='radicals'||a.key==='characters'?(format==='image'?1:0):a.key==='pairs'?2:a.key==='assembly'?4:3;lessonPage=playSession.page;}
function playHeading(){const a=activeActivity();$('#playactivities').hidden=!playSession.context.adaptiveSrs&&!playSession.groupedCurriculum&&['review','mix'].includes(playSession.context.type);$('#board').classList.toggle('recognition-board',recognition(a.key));$('#title').textContent=playSession.context.adaptiveSrs?SRS_LABELS[srsSessionSkill()]:playSession.context.dueBatch?dueGameTitle(a):a.name;$('#lesson').textContent=playSession.context.dueBatch?dueGroupLabel(playSession):playSession.context.mixBatch?'Bàn '+(lessonPage+1)+'/'+lessonPages():sessionTitle(playSession)+' · Bàn '+(lessonPage+1)+'/'+lessonPages();$('#sessionlabel').hidden=playSession.context.type!=='lesson'||playSession.activities.length<2;
 $('#sessionlabel').textContent='Hoạt động '+(playSession.index+1)+'/'+playSession.activities.length;$('#matchtype').hidden=playSession.context.dueBatch||playSession.context.mixBatch||!recognition(a.key);$('#gamechoices').hidden=true;$('#difficulty').textContent=playSession.context.type==='challenge'?'TỔNG ÔN':'';if(mode===1&&tiles.some(t=>t.d.componentOnly))$('#instruction').textContent='Ghép bộ thủ với tranh hoặc nghĩa; ghép các hình thành phần giống nhau.';else if(!playSession.context.dueBatch&&!playSession.context.mixBatch&&mode===1&&tiles.some(t=>t.d.hsk&&!illustrations[t.d.h]))$('#instruction').textContent='Ghép chữ với hình minh họa tương ứng.';$('#leaveplay').textContent='← Lưu & thoát';updateReviewCoverage();}
function dueGameTitle(activity){return `Game ${activity.group+1} · ${activity.key==='characters'?'Nhận mặt chữ':activity.name}`;}
function dueGroupLabel(session){
 return session.context.adaptiveSrs?`Lượt ôn · ${session.context.reviewIds.length} thẻ · ${session.context.skillTargets.reduce((sum,t)=>sum+t.skills.length,0)} kỹ năng`:`Lượt ôn · ${session.context.reviewIds.length} từ`;
}
function captureBoard(){return {format:mode===1?'image':mode===0?'text':playSession.format,tiles,selected,matched,tries,wordIndex,hints,roundHits,roundHinted:[...roundHinted],lastMatch,roundToken,activeWords,assemblyWords,assemblyIndex,assemblyPieces,assemblySlots,chosenPiece,pendingMatchPreview,complete:total()>0&&matched===total()&&!pendingMatchPreview&&!queuedTransition&&!(mode===4&&assemblyRevealed),pending:mode===4&&assemblyRevealed?'assembly-reveal':queuedTransition?.kind||null,status:$('#status').textContent};}
let checkpointComparison=null;
function savePlayState(strict=false){
 if(gameStorage.fenced||hydrating||!playSession||!activeActivity()||currentView!=='play')return;
 const raw=gameStorage.getItem(NAV_KEY);
 const cached=checkpointComparison?.raw===raw&&checkpointComparison.id===playSession.id?checkpointComparison:null;
 const saved=cached?null:JSON.parse(raw||'{}').sessions?.[playSession.id];
 playSession.boards[boardKey()]=JSON.parse(JSON.stringify(captureBoard()));
 navigationData.sessions[playSession.id]=playSession;navigationData.lastSession=playSession.id;
 // Session merge is last-modified-wins. Background/foreground and repeated
 // checkpoint calls must not make an unchanged older board look newer.
 const state=s=>{const {updated,...rest}=s;return JSON.stringify(rest)};
 const signature=state(playSession),previous=cached?.signature??(saved&&state(saved));
 if(previous!==signature)playSession.updated=Date.now();
 else playSession.updated=cached?cached.updated:saved.updated;
 const serialized=JSON.stringify(navigationData);
 if(strict)gameStorage.setItem(NAV_KEY,serialized);else navPersist(serialized);
 // If an atomic action ultimately rolls back, the raw comparison invalidates
 // this cache. Never compare a different session's or external tab's board.
 checkpointComparison=gameStorage.getItem(NAV_KEY)===serialized?{raw:serialized,id:playSession.id,signature,updated:playSession.updated}:null;
}
function restoreBoard(s){tiles=s.tiles.map(tile=>({...tile,d:currentCardContext(tile.d)}));selected=s.selected;matched=s.matched;tries=s.tries;wordIndex=s.wordIndex;hints=s.hints;roundHits=s.roundHits;roundHinted=new Set(s.roundHinted);lastMatch=s.lastMatch;pendingMatchPreview=s.pendingMatchPreview||(s.pending==='match'?lastMatch:null);roundToken=s.roundToken;activeWords=s.activeWords.map(currentCardContext);assemblyWords=s.assemblyWords.map(currentCardContext);assemblyIndex=s.assemblyIndex;assemblyPieces=s.assemblyPieces;assemblySlots=s.assemblySlots;chosenPiece=s.chosenPiece;assemblyRevealed=mode===4&&s.pending==='assembly-reveal';locked=assemblyRevealed;queuedTransition=null;
 // A checkpoint from an older version can contain a full selection before it was judged.
 if(!s.pending && mode!==4 && selected.length >= (mode===3 ? (activeWords[wordIndex]?wordTiles(activeWords[wordIndex]).length:Infinity) : 2))selected=[];
 if(s.pending==='wrong'){selected=[];}else if(s.pending==='match'){selected.forEach(i=>{if(tiles[i])tiles[i].done=true});selected=[];if(mode===3){wordIndex++;if(wordIndex<activeWords.length)newWord();}}else if(s.pending==='assembly'&&matched<total()){assemblyIndex++;newAssembly();}
 if(mode===3){paintWordPrompt();if($('#answer'))$('#answer').textContent=selected.map(i=>tiles[i].text).join('');}render();if(lastMatch)updateQuick(lastMatch.d,lastMatch.pair,false);$('#status').textContent=s.status||'Tiếp tục lượt đang dở.';
}
function loadPlay(id){const s=getSession(id);if(!s||!s.activities?.length){go('#learn',true);return}if(s.compacted&&s.finished){playSession=null;go(s.context.origin||(s.context.type==='lesson'?'#lesson/'+s.context.lesson:'#review'),true);return}if(s.componentPlanVersion===1)groupsForSession(s);if(s.boards[boardKey(s)]?.retiredShape){const next=packedNextPosition(s);if(!next){go(s.context.origin||'#learn',true);return}s.index=next.index;s.page=next.page;}if(s.boards[boardKey(s)]?.recallSubstituted){const next=packedNextPosition(s);if(!next){go('#learn',true);return;}s.index=next.index;s.page=next.page;}if(s.reviewClosed){playSession=null;go('#review/due',true);return}if(activeSpeech)stopSpeech();if(s.boards[boardKey(s)]?.reviewSkipped){const next=nextUnfinishedDuePosition(s);if(!next){playSession=null;go('#review/due',true);return}s.index=next.index;s.page=next.page}playSession=s;hydrating=true;configureSession();const snap=s.boards[boardKey()];baseInit();if(!snap)gameTone("opening");if(snap){restoreBoard(snap);if(practice&&snap.pending==='match'&&snap.lastMatch?.d&&!snap.lastMatch.d.componentOnly)s.pendingGrade=cardId(snap.lastMatch.d)}playHeading();hydrating=false;savePlayState();if(s.pendingGrade||pendingMatchPreview){const preview=pendingMatchPreview;const matchedCard=lastMatch?.d;const d=s.pendingGrade?(matchedCard&&cardId(matchedCard)===s.pendingGrade?matchedCard:activeActivity().pool.find(d=>cardId(d)===s.pendingGrade)||reviewCardFor(s.pendingGrade)):preview?.d;if(d)showMatchedDetail(d,preview?.pair||null,true);if($('#detail').open&&matched===total())pendingFinish=round;else if(!$('#detail').open&&total()>0&&matched===total()&&!assemblyRevealed)finish(true);}else if(total()>0&&matched===total()&&!assemblyRevealed)finish(true);}
init=function(){if(!playSession)return;hydrating=true;configureSession();baseInit();gameTone('opening');playHeading();hydrating=false;savePlayState()};
// Checkpoint stable states after every interaction, including a single flipped card.
function updateReviewCoverage(){
 const a=activeActivity();
 if(playSession?.context.adaptiveSrs){$('#sessionlabel').textContent='Nhóm '+(playSession.page+1)+'/'+a.plan.length;return;}
 if(!a?.plan)return;
 const seen=new Set();
 a.plan.forEach((p,i)=>{
  if(p.format!=='image')return;
  const hits=i===playSession.page?roundHits:playSession.boards[playSession.index+':'+i]?.roundHits;
  (hits||[]).forEach(card=>seen.add(cardId(card)));
 });
 $('#sessionlabel').textContent='Đã ôn '+seen.size+'/'+a.pool.length+(a.plan[playSession.page].retry?' · Luyện lại':'');
}
const gameRender=render,gameRenderAssembly=renderAssembly;
render=function(){gameRender();updateReviewCoverage();savePlayState()};renderAssembly=function(){gameRenderAssembly();savePlayState()};
function recordLessonCoverage(lesson, key, cards) {
 navigationData.coverage[lesson]||={};
 const covered=navigationData.coverage[lesson];
 covered[key]=[...new Set([...(covered[key]||[]),...cards.filter(card=>!card.componentOnly).map(card=>coverageKey(card,key))])];
 if(lessonComplete(lesson))navigationData.unlocked=Math.max(navigationData.unlocked,Math.min(hskLessons.length,lesson+1));
}
function completeCoverage() {
 if(playSession.context.type==='lesson')recordLessonCoverage(playSession.context.lesson,activeActivity().key,roundHits);
}
// Recover finished rounds saved before the last card popup closed.
for(const session of playableSavedSessions()){
 if(session.context.type!=='lesson')continue;
 for(const [position,board] of Object.entries(session.boards)){
  const activity=session.activities[Number(position.split(':')[0])];
  if(!board.complete||!activity)continue;
  const cards=(board.roundHits||[]).concat((board.tiles||[]).filter(tile=>tile.done&&tile.d).map(tile=>tile.d));
  if(cards.length)recordLessonCoverage(session.context.lesson,activity.key,cards);
 }
}
// Runs after every boot repair, including the coverage replay above.
compactFinishedSessions();
let lastSessionCompactionDay=srsDay(Date.now());
function compactFinishedSessionsAfterDayChange(now=Date.now()){
 const day=srsDay(now);
 if(lastSessionCompactionDay===day)return false;
 // Same retention policy as bootstrap; never compact a live board. A
 // long-lived PWA must not require a fresh boot to reclaim old render caches.
 if(currentView==='play')return false;
 const changed=compactFinishedSessions(now);
 lastSessionCompactionDay=day;
 return changed;
}
migrateReadingHistory();
function switchRecognitionFormat(format){
 if(!playSession || !recognition(activeActivity().key) || queuedTransition)return;
 const a=activeActivity();
 let page=Math.floor(playSession.page/2)*2+Number(format==='image');
 if(playSession.groupedCurriculum&&!groupAvailable(playSession,a.key,page))return;
 if(a.plan){
  if(playSession.context.dueBatch||playSession.context.mixBatch||a.plan[playSession.page].format===format)return;
  const candidates=a.plan.map((p,i)=>p.format===format?i:-1).filter(i=>i>=0);
  a.lastPage||={};
  a.lastPage[a.plan[playSession.page].format]=playSession.page;
  const previous=a.lastPage[format];
  page=previous!==undefined && !playSession.boards[playSession.index+':'+previous]?.complete ? previous : candidates.find(i=>!playSession.boards[playSession.index+':'+i]?.complete)??candidates[0];
 }
 if(page===playSession.page)return;
 savePlayState();
 playSession.page=page;
 loadPlay(playSession.id);
}
document.querySelectorAll('[data-match]').forEach(button=>{
 button.onclick=()=>switchRecognitionFormat(button.dataset.match);
});
function nextPageInActivity(){
 const {index,page,boards}=playSession;
 const pages=lessonPages();
 if(recognition(activeActivity().key)){
  for(let offset=1;offset<pages;offset++){
   const candidate=(page+offset)%pages;
   if(!boards[index+':'+candidate]?.complete)return candidate;
  }
  return null;
 }
 return page+1<pages?page+1:null;
}
function nextPosition(){
 if(playSession.context.adaptiveSrs)return nextUnfinishedDuePosition(playSession);
 if(playSession.groupedCurriculum){
  if(playSession.groupPlanVersion>=1&&!playSession.legacyGroupLayout)return packedNextPosition(playSession,true);
  const {index,page}=playSession;
  if(recognition(activeActivity().key)&&page%2===0&&!playSession.boards[index+':'+(page+1)]?.complete)
   return {index,page:page+1};
  for(const key of ['words','characters','assembly','radicals']){
   const index=playSession.activities.findIndex(a=>a.key===key);
   if(index<0)continue;
   for(let page=0;page<activityPages(playSession.activities[index]);page++){
    if(index===playSession.index&&page===playSession.page)continue;
    if(!playSession.boards[index+':'+page]?.complete&&groupAvailable(playSession,key,page))return {index,page};
   }
  }
  return null;
 }
 const page=nextPageInActivity();
 if(page!==null)return {index:playSession.index,page};
 
 for(let offset=1;offset<playSession.activities.length;offset++){
  const index=(playSession.index+offset)%playSession.activities.length;
  const activity=playSession.activities[index];
  if(playSession.completed.includes(activity.key))continue;
  for(let page=0;page<activityPages(activity);page++){
   if(!playSession.boards[index+':'+page]?.complete)return {index,page};
  }
 }
 return null;
}
function nextSessionAction(session) {
 const {type, lesson, ids, origin}=session.context;
 if(session.context.dueBatch){
  const count=nextDueCards().length;
  const backToReview=session.context.relatedDue||session.context.recallRepairSources;
  return {dueReview:true,label:backToReview?'Về nhóm ôn tập':count?'Kiểm tra tiếp · '+count+' thẻ':'Về Ôn tập',open:()=>backToReview?go('#review/due'):count?startDueTurn():go('#review/due')};
 }
 const lastLesson=type==='challenge'?ids.at(-1):lesson;
 if(type==='lesson' && lessonComplete(lesson) && lesson%3===0){
  const reviewIds=[lesson-2,lesson-1,lesson];
  const review=getSession('challenge-'+reviewIds.join('-')+'-all');
  if(reviewIds.every(lessonComplete) && !review?.finished){
   return {challenge:true,label:'Tổng ôn bài '+reviewIds[0]+'–'+lesson+' →',open:()=>startContext({type:'challenge',ids:reviewIds,origin:'#learn'})};
  }
 }
 if(((type==='challenge'&&!session.context.returnToStreet) || (type==='lesson' && lessonComplete(lesson))) && lastLesson<hskLessons.length){
  return {label:'Học bài '+(lastLesson+1)+' →',open:()=>go('#lesson/'+(lastLesson+1))};
 }
 const destination=type==='lesson'?'bài học':type==='challenge'?'Phố HSK1':'trang ôn tập';
 return {label:'Về '+destination,open:()=>go(origin)};
}
finish=function(restored=false){if(!playSession)return;locked=true;baseFinish();renderRoundRewards();completeCoverage();
 if(playSession.groupedCurriculum||playSession.context.adaptiveSrs)savePlayState();
 const a=activeActivity();
 if(!playSession.context.adaptiveSrs && a?.plan && a.missed.length && !a.plan.some(p=>p.retry) && nextPageInActivity()===null){
  const retry=balancedReviewBoards(a.missed.map(i=>a.pool[i]),12,'image');
  a.plan.push(...retry.map(p=>({...p,retry:true,indices:p.indices.map(i=>a.missed[i])})));
 }
 if(((playSession.groupedCurriculum||playSession.context.adaptiveSrs)?Array.from({length:activityPages(a)},(_,p)=>playSession.boards[playSession.index+':'+p]?.complete).every(Boolean):nextPageInActivity()===null)&&!playSession.completed.includes(activeActivity().key))playSession.completed.push(activeActivity().key);const next=nextPosition();if(!next){
 playSession.finished=!playSession.context.dueBatch||playSession.activities.every(activity=>playSession.completed.includes(activity.key));
 if(playSession.context.type==='challenge'&&playSession.screenReceipt?.kind==='cumulative'&&!packedPositions(playSession).every(({index,page})=>playSession.boards[index+':'+page]?.complete))playSession.finished=false;
 if(playSession.context.type==='challenge'&&playSession.finished){
  navigationData.streetStamps||={};
  navigationData.streetStamps[playSession.context.ids.join('-')]=true;
 }
}savePlayState();$('#complete-title').textContent=playSession.context.dueBatch?dueGameTitle(a):a.name;$('#complete .eyebrow').textContent=playSession.context.dueBatch?dueGroupLabel(playSession):next||playSession.context.mixBatch?'HOÀN THÀNH LƯỢT':'HOÀN THÀNH BUỔI HỌC';const afterSession=next?null:nextSessionAction(playSession);
 $('#nextstage').textContent=next?(next.index===playSession.index?(playSession.context.dueBatch?(!playSession.context.adaptiveSrs&&recognition(a.key)&&next.page%2?'Tiếp: Ghép với hình':'Bàn tiếp theo trong game này'):playSession.context.mixBatch?'Ôn lượt nữa':'Lượt tiếp theo →'):'Tiếp: '+playSession.activities[next.index].name+' →'):afterSession.label;
 $('#nextstage').onclick=()=>gameplayAction(()=>{
  playCompletionCue();
  if(!next){afterSession.open();return}
  hideRoundResults();settleTransition();savePlayState();
  playSession.index=next.index;playSession.page=next.page;
  navPersist();loadPlay(playSession.id);
  window.scrollTo(0,0);focusForKeyboard($('#title'));
 });
 const summary=$('#due-summary');
 summary.hidden=!playSession.context.dueBatch;
 $('#due-result').hidden=summary.hidden;
 if(!summary.hidden){
  const answers=Object.values(playSession.context.adaptiveSrs?playSession.skillAnswers||{}:playSession.recall?.answers||{});
  const forgotten=playSession.context.adaptiveSrs?[...new Set(Object.entries(playSession.skillAnswers||{}).filter(([,a])=>a==='forgotten').map(([key])=>JSON.parse(key)[0]))]:Object.keys(playSession.recall?.answers||{}).filter(id=>playSession.recall.answers[id]==='forgotten');
  const metrics=[[answers.filter(x=>x==='remembered').length,playSession.context.adaptiveSrs?'Lượt đạt':'Đã nhớ'],[answers.filter(x=>x==='forgotten').length,'Cần luyện'],[dueReviewCards().length,'Thẻ đến hẹn']];
  const history=[1,7].map(days=>({days,...assemblyRetention(days)})).filter(row=>row.total);
  const html='<div class="review-metrics">'+metrics.map(([value,label])=>'<div><strong>'+value+'</strong><small>'+label+'</small></div>').join('')+'</div>'+
   (forgotten.length?'<div class="review-misses"><strong>Thẻ cần luyện ('+forgotten.length+')</strong> '+forgotten.map(id=>'<span lang="zh-CN">'+escapeText(cardFor(id)?.h||id)+'</span>').join(', ')+'</div>':'')+
   (history.length?'<details><summary>Lịch sử tự ráp</summary>'+history.map(row=>'<p>Sau '+row.days+' ngày · '+row.correct+'/'+row.total+' đúng</p>').join('')+'</details>':'');
  summary.innerHTML=html;
  $('#due-result').innerHTML=html;
 }
 const {type,lesson}=playSession.context;
 const finishedLesson=type==='lesson' && !next && lessonComplete(lesson);
 renderTransferFinish(finishedLesson,lesson);
 const finishedBatch=!next && playSession.finished && (type!=='lesson'||finishedLesson);
 if(playSession.context.dueBatch&&!playSession.context.relatedDue&&a.key!=='characters'&&a.pool.length===1&&next){$('#nextstage').onclick();return}
 const cleanBoard=matched>0&&tries===matched&&!roundHinted.size;
 prepareCompletionCue(cleanBoard?(finishedBatch?'perfect':'clear'):(finishedBatch?'finish':'round'),restored);
 $('#review-cheer').hidden=!finishedBatch||restored;
 const continueButton=$('#continue-round');
 const showNext=((mode>=2||playSession.context.mixBatch||playSession.context.dueBatch)&&next!==null)||!!afterSession?.challenge||!!afterSession?.dueReview;
 continueButton.hidden=!showNext;
 if(showNext){
  continueButton.textContent=$('#nextstage').textContent;
  continueButton.onclick=$('#nextstage').onclick;
 }
 $('#show-results').classList.toggle('primary',!showNext);
 $('#replaycomplete').hidden=!!(playSession.context.dueBatch||playSession.context.mixBatch);
 $('#closecomplete').textContent='Lưu & về '+(playSession.context.type==='lesson'?'bài học':'ôn tập');$('#closecomplete').onclick=()=>go(playSession.context.origin);$('#replaycomplete').onclick=restartBoard;
 if(!restored)focusGameContinuation();
};
function restartBoard(){if(locked||gameStorage.fenced)return;if(activeSpeech)stopSpeech();queuedTransition=null;pendingFinish=0;hideRoundResults();if(!playSession)return;playSession.finished=false;delete playSession.boards[boardKey()];init()}
function suspendPlay(){if(gameStorage.fenced||!playSession||currentView!=='play')return;settleTransition();if(total()>0&&matched===total())completeCoverage();savePlayState();round++;pendingFinish=0;queuedTransition=null;locked=false;}
function closeDialogs(){const usage=$('#usage-dialog');if(usage?.open)usage.close();if($('#settings-dialog').open)$('#settings-dialog').close();resetGradeButtons();cardClosing=true;$('#detail').close();hideRoundResults();cardClosing=false;cardHistory=false;}
// Keep view state by route, not by the URL of an open card.
const pageScrollMemory=new Map();
let activePageRoute=null,routeCardOverlay=false,routeDepartureSaved=false;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function pageRoot(){
 return $('#'+(currentView==='collection'?'book':currentView==='review'&&reviewDrawerKey(activePageRoute||'')?'reviewdrawerpage':currentView+'page'));
}
function pageDisclosures(root){
 const counts=new Map();
 return Array.from(root?.querySelectorAll('details')||[],node=>{
  const title=node.querySelector('summary')?.textContent?.trim()||'';
  const index=counts.get(title)||0;counts.set(title,index+1);
  return [JSON.stringify([title,index]),node];
 });
}
function rememberRouteScroll(){
 if(!activePageRoute||routeCardOverlay)return;
 const snapshot={y:window.scrollY||0,disclosures:pageDisclosures(pageRoot()).map(([key,node])=>[key,node.open])};
 if(currentView==='collection')snapshot.rows=collectionRows;
 pageScrollMemory.set(activePageRoute,snapshot);
}
function restoreRouteScroll(hash,restoreDisclosures=true){
 const snapshot=pageScrollMemory.get(hash);
 if(restoreDisclosures&&snapshot){
  const states=new Map(snapshot.disclosures);
  for(const [key,node] of pageDisclosures(pageRoot()))if(states.has(key))node.open=states.get(key);
 }
 window.scrollTo(0,snapshot?.y||0);
}

function go(hash,replace=false,freshCollection=false){if(gameStorage.fenced)return;rememberRouteScroll();
 // Explicit collection entry starts at the dashboard; history/detail Back still restores scroll.
 if(freshCollection&&hash==='#collection'){const saved=pageScrollMemory.get(hash);if(saved)saved.y=0;}
 routeDepartureSaved=true;if(currentView==='play')suspendPlay();if(location.hash===hash){renderRoute();return}if(replace){history.replaceState(null,'',hash);renderRoute()}else location.hash=hash;}
function renderRoute(){
 if(gameStorage.fenced)return;
 const hash=location.hash||'#learn';if(hash.split('?')[0]!=='#review/due')srsSupplementalDraft=null;if(hash.startsWith('#card/')){routeDepartureSaved=false;openCardRoute(hash);return}
 // Closing a history-backed detail is not a fresh render of its parent.
 if(routeCardOverlay&&hash===activePageRoute){
  routeCardOverlay=false;routeDepartureSaved=false;cardHistory=false;
  const usage=$('#usage-dialog');if(usage?.open)usage.close();
  cardClosing=true;$('#detail').close();cardClosing=false;reapAbandonedSpeech();
  restoreRouteScroll(hash,false);return;
 }
 if(!routeDepartureSaved)rememberRouteScroll();
 routeDepartureSaved=false;routeCardOverlay=false;activePageRoute=null;
 if(currentView==='play')suspendPlay();if(activeSpeech)stopSpeech();closeDialogs();for(const id of ['learnpage','lessonpage','reviewpage','reviewdrawerpage','usagepage','playpage','book','playbar'])$('#'+id).hidden=true;document.body.classList.remove('collection-open','screen-play','screen-hub','practice-mode','review-theme');
 const path=hash.split('?')[0];currentView=path.startsWith('#play/')?'play':path.startsWith('#lesson/')?'lesson':path==='#collection'?'collection':(path==='#review'||reviewDrawerKey(hash))?'review':/^#review\/usage(?:\/[^/]+)?$/.test(path)?'usage':'learn';
 if(currentView!=='play')compactFinishedSessionsAfterDayChange();
 document.body.classList.toggle('review-theme',['review','usage'].includes(currentView));document.body.classList.add(currentView==='play'?'screen-play':'screen-hub');$('#mainnav').hidden=currentView==='play';document.querySelectorAll('[data-nav]').forEach(a=>a.setAttribute('aria-current',(currentView===a.dataset.nav||(currentView==='lesson'&&a.dataset.nav==='learn')||(currentView==='usage'&&a.dataset.nav==='review'))?'page':'false'));
 if(currentView==='play'){
  const id=decodeURIComponent(path.slice(6));
  // Rebuild the old all-card run from the due list. Card records already live in the collection.
  if(id==='review'&&!getSession(id)?.context.dueBatch){
   playSession=null;
   go('#review',true);
   return;
  }
  const saved=getSession(id);
  if(saved?.context.dueBatch){
   reconcileDueTurn(saved);
   if(saved.reviewClosed||saved.context.adaptiveSrs&&saved.finished){playSession=null;go('#review/due',true);return}
   if(saved.context.adaptiveSrs&&saved.boards[boardKey(saved)]?.complete){const next=nextUnfinishedDuePosition(saved);if(next){saved.index=next.index;saved.page=next.page;delete saved.pendingGrade;navPersist();}}
   if(!saved.context.adaptiveSrs&&!saved.context.relatedDue&&!saved.reviewBoardOverrides){
    const first=saved.activities.findIndex(a=>!saved.completed.includes(a.key));
    if(first>=0&&saved.index>first){saved.index=first;saved.page=0}
   }
   saved.context.origin='#review/due';
  }
  if(saved?.context.drawer==='mistakes')saved.context.origin='#review/mistakes';
  if(saved?.context.mixBatch)saved.context.origin=mixReviewLink(saved.context.ids);
  if(saved?.context.type==='mix'&&id.endsWith('-all')){
   playSession=null;
   go(mixReviewLink(saved.context.ids),true);
   return;
  }
  $('#playpage').hidden=false;$('#playbar').hidden=false;loadPlay(id);
 }
 else if(currentView==='collection'){$('#book').hidden=false;const saved=pageScrollMemory.get(hash);if(saved?.rows)collectionRows=saved.rows;renderCollection(!!saved?.rows);$('#closebook').textContent='← Học';}
 else if(currentView==='review'){
  const drawer=reviewDrawerKey(hash);
  $(drawer?'#reviewdrawerpage':'#reviewpage').hidden=false;
  renderReview(drawer);
 }
 else if(currentView==='usage'){$('#usagepage').hidden=false;if(typeof renderUsagePage==='function')renderUsagePage(hash);}
 else if(currentView==='lesson'){$('#lessonpage').hidden=false;renderLessonPage(Number(path.split('/')[1]));}
 else{$('#learnpage').hidden=false;renderLearn();}
 if((location.hash||'#learn')!==hash)return;
 activePageRoute=hash;restoreRouteScroll(hash);
 const heading=document.querySelector(currentView==='play'?'#title':currentView==='collection'?'#book h1':currentView==='review'&&reviewDrawerKey(hash)?'#reviewdrawerpage h1':'#'+currentView+'page h1');if(heading){heading.setAttribute('tabindex','-1');focusForKeyboard(heading)}
}
function enterCollection(){go('#collection',false,true)}
openCollection=function(filter='all'){bookFilter=filter;enterCollection()};closeCollection=function(){go('#learn')};startReview=function(){go('#review')};exitPractice=function(){go('#review')};
const displayStudyDetail=showDetail;
let displayCard=function(d,pair=null){
 displayStudyDetail(d,pair);
 const root=$('#detailbody');
 const glyphs=(pair||[d]).map(x=>x.h).join(' · ');
 $('#detail').setAttribute?.('aria-label','Chi tiết thẻ · '+glyphs);
 root.querySelector?.('#listen')?.setAttribute?.('aria-label','Nghe phát âm · '+glyphs);
 for(const p of root.querySelectorAll?.('.study-pinyin')||[])p.lang='zh-Latn';

 // Put memory last in the scrolling reader, not in its header or fixed actions.
 if(SRS_ACTIVE&&currentView!=='play'&&!pair&&!d.componentOnly){
  const memory=srsMemoryPanel(d);
  if(memory){
   root.insertAdjacentHTML('beforeend',memory);
   // Keep the collectible tier, but show the schedule only in the memory section.
   const repeated=root.querySelector?.('.study-collectible .study-tier small');
   if(repeated)repeated.hidden=true;
  }
 }
 if(currentView==='collection'&&!pair&&!d.componentOnly){
  const item=book[cardId(d)];
  if(item?.seen>0||item?.cleanRounds>0)attachLearningAdvice($('#detailbody'),'card',d);
 }
};
function resetGradeButtons(){
 $('#continue').hidden=false;
 $('#review-grade').hidden=true;
}
const displayMatchedCard=showMatchedDetail;
showMatchedDetail=function(d,pair=null,explicit=false){
 if(currentView!=='play'){displayMatchedCard(d,pair,explicit);return}

 if(cardClosing||$('#detail').open)return;
 // Automatic previews belong to the current board. Closing them does not
 // navigate back or rebuild the board while the match is still settling.
 try{
  displayCard(d,pair);
  pendingMatchPreview={d,pair};
  if(practice&&!d.componentOnly){
   const id=cardId(d);
   playSession.pendingGrade=id;
   navPersist();
   $('#continue').hidden=true;
   $('#review-grade').hidden=false;
   function grade(remembered){
    if(playSession.pendingGrade!==id)return;
    const answers=(playSession.recall||={answers:{}}).answers;
    // Shadow SRS records each skill independently even when the legacy
    // session-level answer has already been recorded in a different format.
    srsCaptureRecall(id,remembered);
    if(playSession.context.adaptiveSrs){
     srsRecordSessionAnswer(playSession,id,srsSessionSkill(),remembered);
    }else if(!book[id]?.assemblyRetry&&(!playSession.context.dueBatch||playSession.context.reviewIds.includes(id))&&(!answers[id]||(!remembered&&answers[id]!=='forgotten'))){
     gradeDueRecall(id,remembered,playSession.id);
     answers[id]=remembered?'remembered':'forgotten';
    }
    delete playSession.pendingGrade;
    navPersist();
    resetGradeButtons();
    $('#continue').onclick();
   }
   $('#grade-yes').onclick=()=>gameplayAction(()=>grade(true));
   $('#grade-no').onclick=()=>gameplayAction(()=>grade(false));
  }else resetGradeButtons();
  savePlayState();
 }
 catch(error){
  pendingMatchPreview=null;
  if($('#detail').open)$('#detail').close();
  console.error('Could not open matched card',error);
 }
};
showDetail=function(d,pair=null){
 if(cardClosing || $('#detail').open)return;
 const parent=location.hash||'#learn';
 rememberRouteScroll();
 // A pending match can request its own card while the player opens this one.
 cardClosing=true;
 try{
  if(currentView==='play'){settleTransition();savePlayState()}
 }finally{cardClosing=false}
 const payload=(pair||[d]).map(cardId).join(',');
 const url='#card/'+encodeURIComponent(payload)+'?from='+encodeURIComponent(parent)+(d.radical?'&radical=1':'');
 displayCard(d,pair);
 history.pushState({card:{d,pair},parent},'',url);
 routeCardOverlay=true;cardHistory=true;
};
function openCardRoute(hash){const params=new URLSearchParams(hash.split('?')[1]||''),parent=params.get('from')||'#learn';if(activePageRoute!==parent){const state=history.state;history.replaceState(null,'',parent);renderRoute();history.replaceState(state,'',hash)}const hs=decodeURIComponent(hash.split('?')[0].slice(6)).split(','),ds=hs.map(cardFor).filter(Boolean);if(!ds.length){go(parent,true);return}if(params.get('radical')==='1'){const meta=radicalInfo[ds[0].h];if(meta)ds[0]={...ds[0],radical:true,pos:'Bộ thủ'}}rememberRouteScroll();routeCardOverlay=true;cardHistory=true;const saved=history.state?.card;displayCard(saved?.d||ds[0],saved?.pair||(ds.length>1?ds:null))}
function leaveCard(){
 if(!cardHistory || !location.hash.startsWith('#card/'))return;
 cardHistory=false;
 if(history.state?.card){history.back();return}
 const parent=new URLSearchParams(location.hash.split('?')[1]).get('from')||'#learn';
 go(parent,true);
}
$('#detail').addEventListener('close',()=>{if(!$('#detail').open){reapAbandonedSpeech();leaveCard()}});
$('#detail').addEventListener('cancel',e=>{e.preventDefault();$('#continue').click()});
$('#continue').onclick=()=>{
 if($('#continue').hidden)return;
 const acknowledgedMatch=!!pendingMatchPreview;
 pendingMatchPreview=null;
 $('#detail').close();reapAbandonedSpeech();
 savePlayState();
 if(pendingFinish===round){pendingFinish=0;finish()}
 // The retained match is acknowledged. Prune externally resolved targets
 // before offering another answer on the stale due board.
 if(acknowledgedMatch&&currentView==='play'&&playSession?.context.dueBatch&&!playSession.context.adaptiveSrs&&!pendingMatchPreview&&!playSession.pendingGrade){
  if(reconcileDueTurn(playSession)){
   if(playSession.reviewClosed)go('#review/due',true);
   else loadPlay(playSession.id);
   return;
  }
 }
 leaveCard();
 if(acknowledgedMatch&&currentView==='play'&&$('#round-actions').hidden)focusGameContinuation();
};
$('#leaveplay').onclick=()=>go(playSession?.context.origin||'#learn');$('#playactivities').onclick=()=>{
 if(playSession?.context.type==='lesson'){go('#lesson/'+playSession.context.lesson);return}
 if(!playSession?.groupedCurriculum&&!playSession?.context.adaptiveSrs){go(playSession?.context.origin||'#review');return}
 settleTransition();savePlayState();
 const dialog=document.createElement('dialog');
 dialog.className='group-menu';dialog.setAttribute('aria-label','Hoạt động');
 dialog.innerHTML='<div class="group-menu-content" tabindex="-1" autofocus>'+playSession.activities.map(a=>
  groupPicker(playSession,a)).join('')+'</div><footer class="popup-actions"><button type="button" data-close>Đóng</button></footer>';
 document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 for(const button of dialog.querySelectorAll('[data-activity]'))button.onclick=()=>gameplayAction(()=>{
  const key=button.dataset.activity,page=Number(button.dataset.page);
  if(!groupAvailable(playSession,key,page))return;
  dialog.close();savePlayState();
  playSession.index=playSession.activities.findIndex(a=>a.key===key);
  playSession.page=page;navPersist();loadPlay(playSession.id);
 });
 dialog.showModal();
};
$('#restart').onclick=restartBoard;$('#enterpractice').onclick=()=>go('#review');$('#exitpractice').onclick=()=>go('#review');$('#notebook').onclick=enterCollection;$('#garden').onclick=enterCollection;
$('#mainnav [data-nav="collection"]').onclick=event=>{
 if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();enterCollection();
};$('#closebook').onclick=()=>go('#learn');
function checkpointOnDeparture(){if(gameStorage.fenced)return;return gameplayAction(()=>{settleTransition();savePlayState()})}
window.addEventListener('hashchange',()=>renderRoute());window.addEventListener('pagehide',checkpointOnDeparture);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')checkpointOnDeparture()});
// Shared action boundary: stage legacy partitions or use the gated V2 repository.
// Nested callbacks (e.g. settleTransition -> finish) share the outer action.
function gameplayAction(action){
 if(!gameStorage.atomicActions)return action();
 return gameStorage.runAction(action,()=>savePlayState(true));
}
if(gameStorage.atomicActions){
 const wrap=fn=>function(...args){return gameplayAction(()=>fn.apply(this,args))};
 pick=wrap(pick);
 checkAssembly=wrap(checkAssembly);
 continueAssembly=wrap(continueAssembly);
 const settleActive=wrap(settleTransition);
 settleTransition=function(...args){if(gameStorage.fenced)return;return settleActive.apply(this,args)};
 placeAssembly=wrap(placeAssembly);
 finish=wrap(finish);
 restartBoard=wrap(restartBoard);
 $('#hint').onclick=wrap($('#hint').onclick);
 $('#continue').onclick=wrap($('#continue').onclick);
 if(typeof legacyAction==='function'&&!v2Gameplay){
  // Navigation already captures its own checkpoint before changing route.
  // Do not capture a second board after suspendPlay has reset its transient state.
  const wrapLegacy=fn=>function(...args){return gameStorage.runAction(()=>fn.apply(this,args))};
  startLesson=wrapLegacy(startLesson);startContext=wrapLegacy(startContext);startDueTurn=wrapLegacy(startDueTurn);
  switchRecognitionFormat=wrapLegacy(switchRecognitionFormat);loadPlay=wrapLegacy(loadPlay);go=wrapLegacy(go);renderRoute=wrapLegacy(renderRoute);
  $('#playactivities').onclick=wrapLegacy($('#playactivities').onclick);$('#restart').onclick=restartBoard;
 }
}
// Throttle background checkpointing is unnecessary: writes only follow interactions.
navPersist();updateGarden();renderRoute();

// Read-only Phase 5 disclosures. Resolve the current owner’s in-memory state
// only after opening. Never construct a session, reconcile or grade here.
function attachLearningAdvice(root,kind,card=null){
 if(SRS_ACTIVE||!root?.insertAdjacentElement||gameStorage.fenced)return;
 const panel=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('div');
 panel.className='learning-advice';
 summary.textContent={card:'Trạng thái trí nhớ',due:'Gợi ý cho lượt ôn',mistakes:'Lỗi cần luyện'}[kind];
 body.setAttribute('aria-live','polite');
 panel.append(summary,body);
 const plan=root.querySelector('.due-group-plan');
 if(plan)plan.before(panel);else root.insertAdjacentElement('beforeend',panel);
 let version=0;
 panel.ontoggle=async()=>{
  const ticket=++version;
  if(!panel.open){body.replaceChildren();return;}
  body.textContent='Đang xem lại các lượt luyện…';
  try{
   const api=await import('./adaptive-learning.js');
   if(!panel.isConnected||!panel.open||ticket!==version||gameStorage.fenced)return;
   const now=Date.now();
   const turn=kind==='due'?dueGroups().filter(s=>!s.finished&&(s.context.started||Object.keys(s.boards).length)).sort((a,b)=>b.updated-a.updated)[0]:null;
   const ids=turn?.context.reviewIds;
   const entries=card?[{id:cardId(card),card,item:book[cardId(card)],skills:srsCardSkills(card)}]:srsEligibleEntries();
   const targets=kind==='due'?(ids?ids.map(reviewCardFor).filter(Boolean):pendingDueGroups(null,dueReviewCards())[0]||[]):[];
   const scoped=kind==='due'?entries.filter(e=>targets.some(c=>cardId(c)===e.id)):entries;
   const {profiles}=api.buildMemoryProfiles({entries:scoped,catalogue:[...hskCards,...lessonRadicalCards.values()],navigation:navigationData,now,canonicalHistory:srsCanonicalHistory,
    partsFor:c=>!c.radical&&[...c.h].length===1?characterPath([c]).tasks.find(t=>t.h===c.h&&playableAssemblyTask(t))?.parts:undefined});
   const groups=typeof knowledgeGroups==='undefined'?[]:knowledgeGroups;
   const comparisons=kind==='mistakes'?api.comparisonRecommendations({groups,profiles,usageMisses:navigationData.usageMisses,
    questionsFor:g=>g.kind==='sound'?soundQuestions(g,hskCards):g.questions,
    relatedGroupsFor:c=>knowledgeComparisonGroups([c],groups)}).groups:[];
   if(card)transferEvidence(card,profiles[0])
   api.renderLearningAdvice(body,{kind,profiles,comparisons,targets,now,active:!!turn});
  }catch{
   if(ticket===version&&panel.isConnected)body.textContent='Chưa tải được gợi ý. Đóng rồi mở lại để thử.';
  }
 };
}

// Optional transfer practice. Reuse reviewed token ranges, never infer syntax from slots.
function curriculumReadings(level){
 const rows=[];
 for(const lesson of hskLessons){
  if(!lesson.courseKey)continue;
  const choices=Object.values(lesson.practice).flat();
  const tasks=curriculumRuntime.practice(lesson.id,['easy','medium','hard'][level]);
  for(const [i,task] of tasks.entries()){
   const t=[],keys=[],lex=Object.create(null);
   let offset=0;
   for(const [index,key] of task.tokens.entries()){
    const c=curriculumRuntime.card(key);
    const at=task.text.indexOf(c.h,offset);
    if(at<0)throw Error('Invalid token '+key);
    for(const mark of task.text.slice(offset,at))t.push([mark,null,0]);
    t.push([c.h,c.category,...(task.roles?.[index]||[0])]);
    keys.push({w:c.h,key,at:c.lesson});
    lex[c.h]=[c.p,c.pos.toLowerCase(),c.m];
    offset=at+c.h.length;
   }
   for(const mark of task.text.slice(offset))t.push([mark,null,0]);
   const other=choices.find(x=>x.translation!==task.translation);
   const answers=task.answers||[task.translation,other?.translation];
   rows.push({id:'reading/'+level+'/'+lesson.courseKey+'/'+i,lesson:lesson.id,
    t,keys,lex,h:task.text,scene:lesson.name,q:task.question||'Câu này có nghĩa gì?',
    a:answers,m:task.translation,n:task.explanation||task.pinyin,mode:'Đọc ngoài đời',
    kind:'Chọn đáp án',courseShape:lesson.courseKey+'/'+task.structure,fresh:false});
  }
 }
 return rows;
}
function transferBank(){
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
请 qǐng động_từ_lịch_sự vui_lòng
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
['10/text-2-1','我要两斤苹果。','三','Quầy trái cây','Chọn số lượng trên cân (斤).','3|2','Tôi lấy một ký rưỡi táo.','Một 斤 ở Trung Quốc đại lục bằng 500 g.'],
['13/text-3-3','请给我两杯牛奶。','茶','Thực đơn','Chọn đúng dòng để gọi món.','茶 × 2|牛奶 × 2','Cho tôi hai ly trà.','给 có hai tân ngữ. 我 là người nhận, 两杯茶 là món được đưa.'],
['7/text-3-1','我晚上七点下班。','下午 六','Tin nhắn','Mấy giờ người này xong việc?','18:00|16:00','Tôi tan làm lúc sáu giờ chiều.','下班 là kết thúc ca làm. Thời gian đứng trước hành động.'],
['6/grammar-2-2','他坐出租车去超市。','医院','Biển chỉ đường','Tài xế cần rẽ hướng nào?','← 医院|学校 →','Anh ấy đi taxi đến bệnh viện.','坐出租车 cho biết phương tiện, sau 去 là điểm đến.'],
['9/grammar-2-1','我下午在家看电视。','上午','Sinh hoạt','Chọn đồ cần dùng.','📺 Ti vi|📖 Sách','Buổi sáng tôi xem ti vi ở nhà.','在家 cho biết nơi diễn ra hành động. 看 đi với 电视 mang nghĩa xem.'],
['8/grammar-1-1','书店前','','Biển hiệu','Đợi ở đâu?','Trước nhà sách|Trong nhà sách','Phía trước nhà sách','前 đứng sau địa điểm. Đây là cụm chỉ vị trí.'],
['9/text-3-3','你买的书','','Nhãn đồ vật','Ai mua cuốn này?','Bạn|Tôi','Cuốn sách bạn mua','你买的 bổ nghĩa cho 书.'],
['1/text-3-2','不客气！','','Tin nhắn','Tin trước đó có thể là gì?','谢谢！|再见！','Không có gì!','Lời đáp khi được cảm ơn. Giữ nguyên cả cụm.'],
['8/text-3-2','我妈妈也在医院工作。','','Suy luận','Người thân nào cũng làm ở bệnh viện?','Mẹ|Anh trai','Mẹ tôi cũng làm việc ở bệnh viện.','女 gợi nghĩa liên quan đến nữ giới. 马 (mǎ) gợi âm gần mā, khác thanh. Cả câu cho biết nơi làm việc, riêng nơi làm chưa đủ để đoán quan hệ.'],
['4/grammar-1-1','我有两个孩子。','妹妹','Gia đình','Ai xuất hiện trong gia đình này?','Hai em gái|Hai anh trai','Tôi có hai em gái.','Đổi danh từ cuối cụm số lượng.'],
['7/text-2-2','我下午两点上课。','四','Lịch','Đặt nhắc giờ học lúc nào?','16:00|15:00','Tôi vào học lúc bốn giờ chiều.','四点 là bốn giờ.'],
['6/grammar-2-2','他坐出租车去超市。','学校','Biển chỉ đường','Tài xế cần rẽ hướng nào?','学校 →|← 医院','Anh ấy đi taxi đến trường.','Điểm đến đứng sau 去.']
]
const changes=[[0,2],[4],[2],[2],[5],[1,2],[4],[1],[],[],[],[],[4],[2],[4]]
Object.assign(lex,{
 你们:['nǐmen','đại từ','các bạn'],谢谢:['xièxie','động từ','cảm ơn'],不:['bù','phó từ','không'],认识:['rènshi','động từ','quen biết'],
 会:['huì','động từ năng nguyện','biết cách'],做:['zuò','động từ','làm'],饺子:['jiǎozi','danh từ','sủi cảo'],
 想:['xiǎng','động từ năng nguyện','muốn'],包子:['bāozi','danh từ','bánh bao'],今天:['jīntiān','danh từ thời gian','hôm nay'],
 明天:['míngtiān','danh từ thời gian','ngày mai'],饭店:['fàndiàn','danh từ','nhà hàng'],生病:['shēngbìng','động từ','bị bệnh'],
 了:['le','trợ từ','đánh dấu thay đổi hoặc hoàn thành'],昨天:['zuótiān','danh từ thời gian','hôm qua'],本:['běn','lượng từ','quyển'],
 今年:['jīnnián','danh từ thời gian','năm nay'],西安:['Xī’ān','danh từ riêng','Tây An'],超市:['chāoshì','danh từ','siêu thị']
})
function add(indices,...row){changes.push(indices);rows.push(row)}
add([1],'1/text-3-1','谢谢老师！','你们','Tin nhắn','Lời này gửi cho ai?','Cả nhóm|Một thầy giáo','Cảm ơn các bạn!','你们 chỉ nhiều người đang nghe.')
add([0,3],'2/grammar-1-1','我不认识你。','你 我','Làm quen','Hai người đã quen nhau chưa?','Chưa|Rồi','Bạn không quen tôi.','不 phủ định 认识. Người nghe là chủ ngữ.')
add([3],'5/text-2-1','我会做面条儿。','饺子','Thực đơn','Món nào người này biết làm?','🥟 Sủi cảo|🍜 Mì','Tôi biết làm sủi cảo.','会 trước 做 chỉ kỹ năng.')
add([3],'6/grammar-1-1','我想买牛奶。','包子','Quầy hàng','Cho gì vào giỏ?','Bánh bao|Sữa bò','Tôi muốn mua bánh bao.','想 nói lên mong muốn, 买 là hành động.')
add([1,4],'11/grammar-3-1','我今天要去饭店。','明天 超市','Lịch','Đặt lịch đi siêu thị khi nào?','Ngày mai|Hôm nay','Ngày mai tôi định đi siêu thị.','明天 đặt sau chủ ngữ. 要 ở đây diễn tả dự định.')
add([0],'12/text-2-2','我生病了。','妹妹','Tin nhắn','Ai cần nghỉ ngơi?','Em gái|Anh trai','Em gái bị bệnh rồi.','了 cuối câu báo một tình trạng mới.')
add([4],'14/grammar-1-1','我昨天买了两本书。','三','Nhãn đồ vật','Gói hàng có mấy quyển?','3|2','Hôm qua tôi đã mua ba quyển sách.','了 sau 买 chỉ hành động đã hoàn thành. 本 đếm sách.')
add([4],'15/text-2-2','我今年想去北京。','西安','Di chuyển','Chọn điểm đến.','Tây An|Bắc Kinh','Năm nay tôi muốn đi Tây An.','今年 chỉ thời gian. Địa danh đứng sau 去.')
add([],'11/grammar-3-1','我今天要去饭店。','','Suy luận','Địa điểm nào hợp với giờ ăn?','Nhà hàng|Nhà sách','Hôm nay tôi định đến nhà hàng.','饣 gợi chuyện ăn uống. 反 (fǎn) gần âm 饭 (fàn) nhưng khác thanh. 店 gợi cửa hàng. Ghép các dấu hiệu rồi kiểm tra lại nghĩa.')
add([0,2],'3/grammar-1-1','他是学生。','她 老师','Tin nhắn','Cô ấy làm nghề gì?','Dạy học|Lái xe','Cô ấy là giáo viên.','她 chỉ người được nhắc tới, 老师 chỉ nghề.')
add([2],'7/text-3-1','我晚上七点下班。','六','Lịch','Khi nào tan làm?','18:00|19:00','Tôi tan làm lúc sáu giờ tối.','晚上 chỉ buổi tối.')
lex.晚上=['wǎnshang','danh từ thời gian','buổi tối']
add([0],'10/text-2-2','水果很便宜。','牛奶','Quầy hàng','Giá sữa thế nào?','Rẻ|Đắt','Sữa bò rẻ.','很 nối chủ ngữ với tính từ 便宜. Trong câu này không nhất thiết phải dịch thành “rất”.')
lex.很=['hěn','phó từ','rất'];lex.便宜=['piányi','tính từ','rẻ']
add([4],'6/grammar-2-2','他坐出租车去超市。','饭店','Suy luận','Sắp đến giờ ăn. Anh ấy đi đâu?','Nhà hàng|Nhà sách','Anh ấy đi taxi đến nhà hàng.','饣 gợi nghĩa ăn uống. 反 (fǎn) gợi âm gần 饭 (fàn). 店 chỉ cửa hàng. Cần kiểm tra lại vì các dấu hiệu này không đảm bảo đáp án.')
add([3],'6/grammar-1-1','我想买牛奶。','饺子','Quầy hàng','Cho gì vào giỏ?','Sủi cảo|Sữa bò','Tôi muốn mua sủi cảo.','买 đứng trước tên món cần mua.')
add([1],'8/text-3-2','我妈妈也在医院工作。','哥哥','Công việc','Anh trai làm ở đâu?','Bệnh viện|Trường học','Anh trai tôi cũng làm việc ở bệnh viện.','在医院 cho biết nơi làm việc. 也 cho biết có người khác làm ở đó.')
// Content expansion 2026-12-18: same pattern examples, words only from the item lesson or earlier.
const more=[
[[1],'1/text-3-1','谢谢老师！','同学','Tin nhắn','Người nhắn cảm ơn ai?','Bạn học|Thầy cô','Cảm ơn bạn nhé!','谢谢 đứng trước người được cảm ơn. 同学 là bạn cùng lớp.'],
[[0],'1/text-3-3','老师，再见！','同学','Tin nhắn','Người nhắn đang làm gì?','Chào tạm biệt bạn học|Cảm ơn bạn học','Bạn ơi, tạm biệt!','再见 là lời chào khi chia tay. Người được chào đứng trước dấu phẩy.'],
[[0],'1/text-3-3','老师，再见！','大家','Lớp học','Lời này nói với ai?','Nhiều người|Một người','Tạm biệt mọi người!','大家 là mọi người. 再见 dùng khi chia tay.'],
[[0],'1/text-1-1','小语，你好！','同学','Tin nhắn','Người viết chào ai?','Bạn học|Thầy giáo','Chào bạn!','你好 là lời chào. Người được chào đứng trước dấu phẩy.'],
[[0,3],'2/text-2-1','我不是李文。','你 学生','Làm quen','Người nghe có phải học sinh không?','Không phải|Phải','Bạn không phải là học sinh.','不 đứng trước 是 để phủ định.'],
[[3],'2/text-3-1','很高兴认识你！','大家','Làm quen','Người nói đang gặp ai?','Nhiều người mới|Một người quen cũ','Rất vui được làm quen với mọi người!','认识 + người: làm quen với ai. 大家 là mọi người.'],
[[0],'2/text-3-2','老师也很高兴。','同学','Tin nhắn','Bạn học cảm thấy thế nào?','Vui|Buồn','Bạn học cũng rất vui.','也 đứng trước 很高兴: thêm một người cũng vui.'],
[[0],'2/text-2-2','老师，对不起！','同学','Tin nhắn','Người nhắn đang làm gì?','Xin lỗi bạn học|Cảm ơn bạn học','Bạn ơi, xin lỗi nhé!','对不起 là lời xin lỗi. Người nghe đứng trước dấu phẩy.'],
[[2],'2/grammar-1-1','我认识王老师。','你们','Làm quen','Người nói quen ai?','Các bạn|Thầy Vương','Tôi quen các bạn.','认识 + người: quen biết ai đó. 你们 chỉ nhiều người.'],
[[2],'3/text-1-1','我是法国人。','泰国','Làm quen','Người này đến từ đâu?','Thái Lan|Pháp','Tôi là người Thái Lan.','Tên nước + 人 chỉ người của nước đó.'],
[[0,2],'3/text-1-1','我是法国人。','她 中国','Tin nhắn','Cô ấy là người nước nào?','Trung Quốc|Thái Lan','Cô ấy là người Trung Quốc.','她 là cô ấy. 中国人 là người Trung Quốc.'],
[[1],'3/text-2-1','你女朋友是哪国人？','男朋友','Tin nhắn','Người hỏi muốn biết điều gì?','Quốc tịch của bạn trai|Tên của bạn trai','Bạn trai bạn là người nước nào?','哪国人 hỏi quốc tịch.'],
[[0],'3/grammar-3-1','你忙吗？','姐姐','Tin nhắn','Người nhắn hỏi chị gái điều gì?','Có bận không|Đang ở đâu','Chị có bận không?','吗 cuối câu biến câu kể thành câu hỏi có hoặc không.'],
[[0],'3/grammar-3-1','我不忙。','我们','Tin nhắn','Nhóm này có thời gian không?','Có, họ không bận|Không, họ rất bận','Chúng tôi không bận.','不 đứng trước 忙 để phủ định.'],
[[1],'3/grammar-2-1','我姐姐','男朋友','Nhãn đồ vật','Món đồ này của ai?','Bạn trai tôi|Chị gái tôi','Bạn trai tôi','Với người thân thiết, 我 có thể đứng ngay trước danh từ, không cần 的.'],
[[4],'3/grammar-1-1','这是谁的老师？','姐姐','Gia đình','Người hỏi muốn biết gì?','Đây là chị gái của ai|Chị gái này tên gì','Đây là chị gái của ai?','谁的 hỏi người sở hữu hoặc quan hệ.'],
[[2],'4/grammar-1-1','她没有妹妹。','哥哥','Gia đình','Cô ấy có anh trai không?','Không có|Có','Cô ấy không có anh trai.','没有 phủ định 有.'],
[[2],'4/grammar-1-1','你有哥哥吗？','女儿','Tin nhắn','Người hỏi muốn biết gì?','Có con gái không|Con gái mấy tuổi','Bạn có con gái không?','有 … 吗 hỏi có hay không.'],
[[1,3],'4/text-3-1','我儿子今年六岁。','女儿 八','Gia đình','Con gái bao nhiêu tuổi?','8|6','Con gái tôi năm nay tám tuổi.','Số + 岁 chỉ tuổi. 今年 là năm nay.'],
[[4],'4/text-3-2','她有几个哥哥？','孩子','Gia đình','Người hỏi muốn biết gì?','Có mấy đứa con|Con bao nhiêu tuổi','Cô ấy có mấy đứa con?','几 hỏi số lượng nhỏ, đứng trước lượng từ 个.'],
[[4],'4/grammar-3-1','我有一个妹妹，你呢？','哥哥','Tin nhắn','Vế sau hỏi người nghe điều gì?','Người nghe có anh trai không|Người nghe bao nhiêu tuổi','Tôi có một anh trai, còn bạn?','呢 hỏi lại đúng chuyện vừa nói.'],
[[2],'4/text-1-1','我有三十个学生。','十','Công việc','Lớp này có bao nhiêu học sinh?','10|30','Tôi có mười học sinh.','Số + 个 + danh từ chỉ số lượng.'],
[[0,2],'4/grammar-4-1','三个哥哥','两 妹妹','Gia đình','Có mấy em gái?','2|3','Hai em gái','两 đứng trước lượng từ, không dùng 二.'],
[[1,3],'5/text-1-1','今天五月三号。','六 十','Lịch','Hôm nay là ngày nào?','10/6|6/10','Hôm nay là ngày 10 tháng 6.','Tiếng Trung nói tháng trước, ngày sau: 六月十号 là ngày 10 tháng 6.'],
[[2],'5/grammar-2-1','今天星期一。','三','Lịch','Hôm nay là thứ mấy?','Thứ Tư|Thứ Ba','Hôm nay là thứ Tư.','星期一 là thứ Hai, nên 星期三 là thứ Tư.'],
[[4],'5/grammar-3-1','我不会做饺子。','面条儿','Thực đơn','Món nào người này không biết làm?','🍜 Mì|🥟 Sủi cảo','Tôi không biết làm mì.','不会 phủ định kỹ năng.'],
[[0],'5/text-3-1','你的新电脑真好看！','我','Tin nhắn','Người nhắn khen cái gì?','Máy tính mới của mình|Máy tính của bạn','Máy tính mới của tôi đẹp thật!','的 nối người sở hữu với đồ vật. 新 bổ nghĩa cho 电脑.'],
[[0],'5/text-3-2','我也喜欢做饭。','妈妈','Gia đình','Mẹ thích làm gì?','Nấu ăn|Nghỉ ngơi','Mẹ cũng thích nấu ăn.','喜欢 + hành động: thích làm gì.'],
[[0,3],'5/grammar-3-1','你会做面条儿吗？','哥哥 饺子','Tin nhắn','Người hỏi muốn biết gì?','Anh trai có biết làm sủi cảo không|Anh trai có thích sủi cảo không','Anh trai có biết làm sủi cảo không?','会 + hành động hỏi về kỹ năng.'],
[[2],'5/grammar-2-1','我妹妹十二岁。','十','Gia đình','Em gái bao nhiêu tuổi?','10|12','Em gái tôi mười tuổi.','Nói tuổi có thể bỏ 是: người + số + 岁.'],
[[5],'6/text-2-2','我想去超市买牛奶。','包子','Quầy hàng','Cho gì vào giỏ?','Bánh bao|Sữa bò','Tôi muốn đi siêu thị mua bánh bao.','去 + nơi + 买 + món: đến đâu để mua gì.'],
[[0],'6/text-3-2','米饭非常好吃。','饺子','Thực đơn','Món nào được khen?','Sủi cảo|Cơm','Sủi cảo rất ngon.','非常 nhấn mạnh 好吃.'],
[[4],'6/grammar-1-1','我不想吃米饭。','包子','Thực đơn','Món nào người này không muốn ăn?','Bánh bao|Cơm','Tôi không muốn ăn bánh bao.','不想 là không muốn.'],
[[0],'6/text-3-1','你们去哪儿买东西？','我们','Tin nhắn','Nhóm này đang bàn chuyện gì?','Chỗ mua đồ|Giờ ăn tối','Chúng ta đi đâu mua đồ?','哪儿 hỏi nơi chốn, 买东西 là mua đồ.'],
[[4],'6/grammar-2-1','我们去那边吃包子。','米饭','Sinh hoạt','Họ định ăn gì?','Cơm|Bánh bao','Chúng ta qua đằng kia ăn cơm.','去 + nơi + 吃 + món.'],
[[0],'6/text-3-3','姐姐坐出租车去。','妈妈','Di chuyển','Mẹ đi bằng gì?','🚕 Taxi|🚶 Đi bộ','Mẹ đi bằng taxi.','坐 + phương tiện đứng trước 去.'],
[[1,2],'7/text-1-2','我们下午三点见吧！','上午 十','Lịch','Hẹn gặp lúc mấy giờ?','10:00|15:00','Chúng ta gặp nhau lúc mười giờ sáng nhé!','吧 cuối câu là lời rủ. 上午 là buổi sáng.'],
[[1],'7/text-2-1','你下午有事吗？','明天','Tin nhắn','Người hỏi muốn biết gì?','Ngày mai có bận không|Ngày mai đi đâu','Ngày mai bạn có việc gì không?','有事 là có việc bận.'],
[[0],'7/text-2-3','明天去看电影吧！','晚上','Tin nhắn','Người nhắn rủ làm gì?','Buổi tối đi xem phim|Buổi tối đi ăn','Buổi tối đi xem phim nhé!','吧 cuối câu là lời rủ.'],
[[2],'7/grammar-3-1','她下午四点下课。','五','Lịch','Cô ấy tan học lúc mấy giờ?','17:00|16:00','Cô ấy tan học lúc năm giờ chiều.','下午 cộng 五点 là 17:00.'],
[[0],'7/grammar-3-1','明天我不上班。','今天','Lịch','Hôm nay người này có đi làm không?','Không|Có','Hôm nay tôi không đi làm.','不 đứng trước 上班.'],
[[2],'7/text-2-2','我上午八点上课。','九','Lịch','Đặt nhắc giờ học lúc nào?','9:00|8:00','Tôi vào học lúc chín giờ sáng.','Thời gian đứng trước hành động.'],
[[0],'7/grammar-1-1','十点半','九','Lịch','Mấy giờ?','9:30|9:15','Chín giờ rưỡi','半 sau 点 là rưỡi.'],
[[0],'8/text-1-2','我没看见它。','妈妈','Tin nhắn','Mẹ có thấy nó không?','Không thấy|Thấy rồi','Mẹ không nhìn thấy nó.','没 đứng trước 看见: việc đã không xảy ra.'],
[[2],'8/text-2-1','我们在医院前见吧。','书店','Tin nhắn','Hẹn gặp ở đâu?','Trước nhà sách|Trong bệnh viện','Chúng ta gặp nhau trước nhà sách nhé.','在 + nơi + 前: phía trước nơi đó.'],
[[2],'8/text-2-2','你上午十点能到吗？','九','Tin nhắn','Người hỏi muốn bạn đến lúc nào?','9:00|10:00','Bạn có thể đến lúc chín giờ sáng không?','能到吗 hỏi có đến được không.'],
[[2],'8/grammar-2-1','我在学校吃午饭。','家','Sinh hoạt','Người này ăn trưa ở đâu?','Ở nhà|Ở trường','Tôi ăn trưa ở nhà.','在 + nơi đứng trước hành động.'],
[[3],'8/grammar-2-1','爸爸不在医院工作。','学校','Công việc','Bố có làm việc ở trường không?','Không|Có','Bố không làm việc ở trường.','不 đứng trước 在 để phủ định cả cụm.'],
[[1],'8/grammar-3-1','我下午不能到。','明天','Tin nhắn','Ngày mai người này đến được không?','Không đến được|Đến được','Ngày mai tôi không đến được.','不能 là không thể.'],
[[3],'8/grammar-3-1','你能去书店吗？','医院','Tin nhắn','Người hỏi nhờ đi đâu?','Bệnh viện|Nhà sách','Bạn có thể đến bệnh viện không?','能 + 去 + nơi: có thể đi đến đâu.'],
[[0],'9/grammar-1-1','椅子上有两本书。','桌子','Sinh hoạt','Có gì trên bàn?','Hai quyển sách|Hai cái ghế','Trên bàn có hai quyển sách.','Nơi + 上 + 有: trên đó có gì.'],
[[0],'9/grammar-1-1','桌子上没有书。','椅子','Sinh hoạt','Trên ghế có sách không?','Không có|Có','Trên ghế không có sách.','没有 phủ định 有.'],
[[0],'9/text-2-1','这本书是谁的？','那','Nhãn đồ vật','Người hỏi muốn biết gì?','Cuốn sách là của ai|Cuốn sách tên gì','Cuốn sách kia là của ai?','那 là kia. 谁的 hỏi chủ sở hữu.'],
[[1],'9/text-3-1','我白天在家读书。','晚上','Sinh hoạt','Buổi tối người này làm gì?','Đọc sách|Xem phim','Buổi tối tôi đọc sách ở nhà.','Thời gian, rồi nơi chốn, rồi hành động.'],
[[2],'9/text-3-2','我和朋友读书。','姐姐','Sinh hoạt','Người này đọc sách cùng ai?','Chị gái|Bạn bè','Tôi đọc sách cùng chị gái.','和 + người: cùng ai làm việc gì.'],
[[0],'9/grammar-2-1','我下午在家看电视。','哥哥','Gia đình','Buổi chiều anh trai làm gì?','Xem ti vi|Đọc sách','Buổi chiều anh trai xem ti vi ở nhà.','在家 cho biết nơi diễn ra hành động.'],
[[3],'9/text-1-2','我们下午在学校外边见吧。','书店','Tin nhắn','Hẹn gặp ở đâu?','Bên ngoài nhà sách|Trong trường','Chiều nay chúng ta gặp nhau bên ngoài nhà sách nhé.','外边 là bên ngoài.'],
[[2],'10/text-2-2','这个苹果很便宜。','杯子','Quầy hàng','Cái cốc giá thế nào?','Rẻ|Đắt','Cái cốc này rẻ.','很 nối chủ ngữ với tính từ 便宜.'],
[[0],'10/text-3-1','那些衣服很贵。','这些','Quầy hàng','Những bộ quần áo này thế nào?','Đắt|Rẻ','Những bộ quần áo này đắt.','这些 là những … này, 那些 là những … kia.'],
[[0],'10/grammar-2-1','这件衣服不贵。','那','Quầy hàng','Bộ quần áo kia giá thế nào?','Không đắt|Rất đắt','Bộ quần áo kia không đắt.','件 đếm quần áo. 不贵 là không đắt.'],
[[2],'10/text-1-1','这个杯子多少钱？','电脑','Quầy hàng','Người mua hỏi gì?','Giá máy tính|Màu máy tính','Cái máy tính này bao nhiêu tiền?','多少钱 hỏi giá.'],
[[0],'10/text-2-1','苹果多少钱一斤？','水果','Quầy trái cây','Người mua hỏi gì?','Giá một 斤|Trái cây có ngon không','Trái cây bao nhiêu tiền một cân?','多少钱一斤 hỏi giá theo cân.'],
[[0],'10/grammar-2-1','这儿的水果真便宜！','那儿','Quầy trái cây','Ở đâu trái cây rẻ?','Chỗ kia|Chỗ này','Trái cây ở chỗ kia rẻ thật!','那儿 là chỗ kia. 真 nhấn mạnh cảm nhận.'],
[[0],'10/text-3-2','你能穿这件吗？','妹妹','Quầy hàng','Người nói hỏi gì?','Em gái mặc được bộ này không|Bộ này giá bao nhiêu','Em gái mặc được bộ này không?','能 + 穿: có mặc được không.'],
[[5],'11/text-1-1','你什么时候能到学校？','医院','Tin nhắn','Người hỏi muốn biết gì?','Khi nào đến được bệnh viện|Bệnh viện ở đâu','Khi nào bạn đến được bệnh viện?','什么时候 hỏi thời điểm.'],
[[0],'11/grammar-2-1','她正在读书。','弟弟','Gia đình','Em trai đang làm gì?','Đọc sách|Ngủ','Em trai đang đọc sách.','正在 đứng trước hành động đang diễn ra.'],
[[0],'11/grammar-1-1','你忙不忙？','姐姐','Tin nhắn','Người nhắn hỏi gì?','Chị có bận không|Chị đang ở đâu','Chị có bận không?','忙不忙 lặp khẳng định và phủ định để hỏi có hay không.'],
[[4],'11/grammar-1-1','你是不是学生？','大学生','Làm quen','Người hỏi muốn biết gì?','Có phải sinh viên không|Học trường nào','Bạn có phải là sinh viên không?','是不是 hỏi phải hay không phải.'],
[[1],'11/grammar-3-1','我今天不想开车。','明天','Di chuyển','Ngày mai người này muốn lái xe không?','Không muốn|Muốn','Ngày mai tôi không muốn lái xe.','不想 là không muốn.'],
[[1],'11/grammar-3-1','你明天要做什么？','今天','Tin nhắn','Người hỏi muốn biết gì?','Hôm nay định làm gì|Hôm nay đi đâu','Hôm nay bạn định làm gì?','要 trước động từ diễn tả dự định.'],
[[0,1],'11/text-3-2','他今天要去哪儿？','弟弟 明天','Gia đình','Người hỏi muốn biết gì?','Em trai định đi đâu|Em trai đi bằng gì','Ngày mai em trai định đi đâu?','要去 là định đi. 哪儿 hỏi nơi chốn.'],
[[0],'12/text-2-2','妈妈生病了。','爸爸','Tin nhắn','Ai bị bệnh?','Bố|Mẹ','Bố bị bệnh rồi.','了 cuối câu báo một tình trạng mới.'],
[[0],'12/text-1-2','我觉得有点儿冷。','妹妹','Sức khỏe','Em gái cảm thấy thế nào?','Hơi lạnh|Hơi nóng','Em gái thấy hơi lạnh.','有点儿 đứng trước trạng thái: hơi, có phần.'],
[[0],'12/text-2-3','我去医院看病。','爸爸','Tin nhắn','Bố đến bệnh viện làm gì?','Khám bệnh|Đi làm','Bố đến bệnh viện khám bệnh.','去 + nơi + việc: đến đâu để làm gì.'],
[[1],'12/grammar-2-1','天冷了。','热','Thời tiết','Thời tiết thay đổi thế nào?','Trời nóng lên|Trời lạnh đi','Trời nóng rồi.','了 cuối câu báo tình hình đã thay đổi.'],
[[0],'12/text-2-1','你昨天怎么没来公司？','他','Công việc','Người nói hỏi điều gì?','Vì sao anh ấy không đến công ty|Anh ấy đến công ty lúc mấy giờ','Hôm qua sao anh ấy không đến công ty?','怎么 + 没 hỏi lý do việc không xảy ra.'],
[[0],'12/grammar-2-1','他还没起床。','弟弟','Gia đình','Em trai dậy chưa?','Chưa dậy|Dậy rồi','Em trai vẫn chưa dậy.','还没 là vẫn chưa.'],
[[5],'13/text-3-3','请给我一杯茶。','水','Thực đơn','Người này gọi gì?','Một ly nước|Một ly trà','Cho tôi một ly nước.','给 có hai tân ngữ: 我 nhận, 一杯水 là món được đưa.'],
[[3],'13/text-2-3','请给我一个面包。','两','Quầy hàng','Lấy mấy cái bánh mì?','2|1','Cho tôi hai cái bánh mì.','两 đứng trước lượng từ 个.'],
[[0],'13/text-2-1','先生，您喝什么？','女士','Thực đơn','Nhân viên hỏi gì?','Khách muốn uống gì|Khách muốn ăn gì','Thưa bà, bà uống gì ạ?','女士 là cách gọi lịch sự với phụ nữ.'],
[[2],'13/text-1-2','你可以看一下。','问','Tin nhắn','Người nhắn khuyên làm gì?','Hỏi thử|Xem thử','Bạn có thể hỏi thử.','Động từ + 一下 làm hành động nhẹ nhàng, ngắn.'],
[[0],'13/grammar-1-1','这里不可以吃饭。','那里','Biển hiệu','Ở đó không được làm gì?','Ăn uống|Gọi điện','Ở đó không được ăn.','不可以 là không được phép.'],
[[2],'13/grammar-3-1','我给妈妈一个苹果。','妹妹','Gia đình','Ai nhận quả táo?','Em gái|Mẹ','Tôi cho em gái một quả táo.','给 + người nhận + món.'],
[[3],'13/text-1-1','我可以问你两个问题吗？','您','Lớp học','Người nói muốn làm gì?','Hỏi hai câu|Trả lời hai câu','Em có thể hỏi thầy hai câu không?','您 là cách gọi lịch sự. 可以 … 吗 xin phép.'],
[[5],'14/text-1-3','我买了一个杯子。','手机','Nhãn đồ vật','Người này đã mua gì?','Điện thoại|Cái cốc','Tôi đã mua một chiếc điện thoại.','了 sau 买 cho biết việc mua đã xong.'],
[[0],'14/text-2-2','他们都会写汉字。','她们','Lớp học','Họ đều biết làm gì?','Viết chữ Hán|Nói tiếng Hán','Họ đều biết viết chữ Hán.','她们 chỉ nhóm toàn nữ. 都 là đều.'],
[[3],'14/text-2-3','请不要看手机。','电视','Biển hiệu','Biển này yêu cầu gì?','Đừng xem ti vi|Đừng dùng điện thoại','Xin đừng xem ti vi.','不要 + hành động là lời yêu cầu đừng làm.'],
[[4],'14/grammar-1-1','我昨天没看电影。','电视','Sinh hoạt','Hôm qua người này có xem ti vi không?','Không|Có','Hôm qua tôi không xem ti vi.','没 phủ định việc đã không xảy ra.'],
[[4],'14/grammar-3-1','他们都不是老师。','医生','Công việc','Trong nhóm có ai là bác sĩ không?','Không ai|Tất cả','Họ đều không phải bác sĩ.','都不 là tất cả đều không.'],
[[4],'14/grammar-3-1','他们不都是学生。','老师','Công việc','Câu này nói gì?','Không phải ai cũng là giáo viên|Không ai là giáo viên','Họ không phải ai cũng là giáo viên.','不都 là không phải tất cả. Khác với 都不.'],
[[4],'14/text-2-2','我们都会说汉语。','中文','Làm quen','Mọi người đều biết làm gì?','Nói tiếng Trung|Viết tiếng Trung','Chúng tôi đều nói được tiếng Trung.','都 đứng trước 会 để nói tất cả đều biết.'],
[[0],'15/text-2-3','北京很好玩儿。','中国','Di chuyển','Người nói nhận xét gì về Trung Quốc?','Đi chơi rất vui|Rất đắt','Trung Quốc rất vui.','好玩儿 là vui, thú vị khi đi chơi.'],
[[0],'15/text-2-2','我明年想去西安。','妈妈','Di chuyển','Mẹ muốn đi đâu?','Tây An|Bắc Kinh','Năm sau mẹ muốn đi Tây An.','明年 chỉ thời gian. Địa danh đứng sau 去.'],
[[3],'15/text-1-2','我爱吃包子，也爱吃饺子。','面条儿','Thực đơn','Người này thích món nào?','Mì và sủi cảo|Chỉ bánh bao','Tôi thích ăn mì, cũng thích ăn sủi cảo.','爱 + hành động: rất thích làm gì.'],
[[4],'15/text-1-3','您多喝一点儿水。','茶','Tin nhắn','Người nói khuyên gì?','Uống thêm trà|Ăn thêm cơm','Ngài uống thêm chút trà nhé.','多 trước động từ là làm nhiều hơn, thêm.'],
[[2],'15/text-3-3','我们在机场外边见吧！','学校','Tin nhắn','Hẹn gặp ở đâu?','Bên ngoài trường|Ở sân bay','Chúng ta gặp nhau bên ngoài trường nhé!','在 + nơi + 外边: bên ngoài nơi đó.'],
[[3,8],'15/grammar-1-1','我想去北京，还想去西安。','西安 北京','Di chuyển','Người này muốn đi đâu?','Tây An và Bắc Kinh|Chỉ Bắc Kinh','Tôi muốn đi Tây An, còn muốn đi Bắc Kinh nữa.','还 nối thêm một mong muốn nữa.'],
[[0],'15/text-1-3','大家多吃一点儿。','你们','Sinh hoạt','Người nói mời làm gì?','Ăn thêm|Uống thêm','Các bạn ăn thêm chút nữa nhé.','多吃一点儿 là ăn thêm một chút.'],
// Đoán chữ lạ: the target is the only unlearned word; the clue names a component, not the answer.
[[0],'3/grammar-3-1','我不忙。','爸爸','Suy luận','Ai không bận?','Bố|Chị gái','Bố không bận.','爸爸 là bố. Đọc cả câu để kiểm tra lại.','爸爸','父 gợi người cha, 巴 (bā) gợi âm. Âm có thể khác thanh.'],
[[3],'5/text-3-2','我也喜欢它。','猫','Suy luận','Người này thích gì?','Một con vật|Một món ăn','Tôi cũng thích mèo.','猫 là con mèo.','猫','犭 gợi nhóm con vật, 苗 (miáo) gợi âm gần māo. Đây chỉ là manh mối.'],
[[2],'6/grammar-1-1','我想买牛奶。','喝','Suy luận','Người này muốn làm gì với sữa?','Uống|Mua','Tôi muốn uống sữa.','喝 là uống.','喝','口 gợi việc dùng miệng, 曷 (hé) gợi âm gần hē. Đây chỉ là manh mối.'],
[[0,4],'7/grammar-3-1','她下午四点下课。','医生 下班','Suy luận','Người tan làm lúc 16:00 làm nghề gì?','Chữa bệnh|Dạy học','Bác sĩ tan làm lúc bốn giờ chiều.','医生 là bác sĩ.','医生','医 gợi nghề y, chữa bệnh. 生 cũng có trong 学生. Ghép lại rồi kiểm tra nghĩa cả câu.'],
[[3],'8/grammar-2-1','你在哪儿工作？','看病','Suy luận','Người hỏi muốn biết gì?','Bạn đi khám bệnh ở đâu|Bạn mua sách ở đâu','Bạn đi khám bệnh ở đâu?','看病 là đi khám bệnh.','看病','看 là xem. 疒 gợi chuyện ốm đau, 丙 (bǐng) gợi âm gần bìng. Đây chỉ là manh mối.'],
[[4],'8/grammar-2-1','我在学校吃午饭。','药','Suy luận','Người này uống gì ở trường?','Thuốc|Cơm trưa','Tôi uống thuốc ở trường.','吃药 nghĩa là uống thuốc.','药','艹 gợi cây cỏ, thảo dược. 约 (yuē) gợi âm gần yào. Đây chỉ là manh mối.']
]
for(const [indices,...row] of more)add(indices,...row)
const senses={多:'多-8',和:'和-9',在:'在-8',家:'家-7',工作:'工作-8',坐:'坐',想:'想-6',看:'看-7',去:'去',点:'点-7',杯:'杯-13'}
return rows.map(([id,base,swap,scene,q,answers,m,n,guess,hint],i)=>{
 const lesson=Number(id.split('/')[0]),t=lessonPatternLexical[id][base].map(x=>x.slice())
 changes[i].forEach((pos,j)=>t[pos][0]=swap.split(' ')[j])
 const h=t.map(x=>x[0]).join(''), kind=base==='不客气！'?'Cụm giao tiếp cố định':/[。！？]$/u.test(base)?'Mẫu câu':'Cụm từ'
 if(h==='您多喝一点儿茶。')t[0][2]=1
 const target=scene==='Suy luận'?guess||(h.includes('妈妈')?'妈妈':'饭店'):''
 const clue=hint||(target==='妈妈'?'女 gợi nhóm nghĩa, 马 (mǎ) gợi âm. Âm có thể khác thanh.':'饣 gợi nhóm nghĩa, 反 (fǎn) gợi âm. Đây chỉ là manh mối.')
 const keys=t.filter(x=>x[1]).map(([w])=>{
  const sense=w==='要'?(lesson===10?'要-13':'要-11'):w==='了'?'了-'+lesson:senses[w]
  const card=hskCards.find(c=>!c.support&&c.h===w&&(!sense||cardId(c)===sense))
  return {w,key:card&&cardId(card),at:card?.lesson}
 })
 const mode=target?'Đoán chữ lạ':['Tin nhắn','Lịch','Thực đơn','Nhãn đồ vật','Biển chỉ đường','Biển hiệu','Quầy trái cây','Quầy hàng'].includes(scene)?'Đọc ngoài đời':'Đọc câu mới'
 // Glossary follows the reviewed sense: 要 in lesson 11 plans an action, it does not order goods.
 const plan=keys.find(k=>k.w==='要'&&k.key==='要-11'),gloss={...lex,...(plan?{要:['yào','động từ năng nguyện','muốn, định làm']}:{})}
 // Words without a reviewed gloss read pinyin, word class and meaning from the exact card sense.
 for(const k of keys)if(!gloss[k.w]){const c=hskCards.find(c=>cardId(c)===k.key);if(c)gloss[k.w]=[c.p,String(c.pos||'').toLowerCase(),c.m]}
 return {id,lesson,t,h,scene,q,a:answers.split('|'),m,n,kind,keys,target,clue,mode,lex:gloss,fresh:!!swap&&!target}
}).concat(curriculumReadings(0))
}

// Separate local observations. No SRS writes, no new synchronized save key.
function transferKey(){
 try{
  if(gameStorage.fenced||typeof scoped!=='function'||resetting||upgradeBlocked||!activeLegacyScope()||generationChanged())return null
  return scoped('reading-v1:'+activeEpoch)
 }catch{return null}
}
// Reading history lives in navigationData so it syncs across devices, travels in exports and resets with progress.
// The key stays a write guard: no write when the player, epoch or reset state changed since it was taken.
function transferHistory(key){
 if(!key)return {}
 const saved=navigationData.reading
 if(!saved||typeof saved!=='object')return {}
 return Object.fromEntries(Object.entries(saved).filter(([h,v])=>v&&typeof v==='object'&&Number.isFinite(v.at)&&Array.isArray(v.hints)))
}
function transferWrite(history){
 try{navigationData.reading=history;return navPersist()!==false}catch{return false}
}
// One-time move of this device's local-only history (reading-v1) into the synced record; newer entries win.
function migrateReadingHistory(){
 const key=transferKey();
 if(!key)return false;
 let local;try{local=JSON.parse(localStorage.getItem(key)||'null')}catch{local=null}
 if(!local||typeof local!=='object'){try{localStorage.removeItem(key)}catch{}return false}
 const merged={...transferHistory(key)};
 for(const [h,v] of Object.entries(local))if(v&&typeof v==='object'&&Number.isFinite(v.at)&&Array.isArray(v.hints)&&!(merged[h]?.at>=v.at))merged[h]=v;
 if(!transferWrite(merged))return false;
 try{localStorage.removeItem(key)}catch{}
 return true;
}
function transferKnown(k,limit){
 const item=book[k.key]
 return !!(k.key&&k.at<=limit&&(item?.seen>0||item?.cleanRounds>0))
}
function transferEligible(d,limit){
 if(!d.lesson||d.lesson>limit||!studiedLesson(d.lesson))return false
 if(d.a.some(a=>[...a.matchAll(/[\p{Script=Han}]+/gu)].some(([w])=>!hskCards.some(c=>!c.support&&c.h===w&&transferKnown({key:cardId(c),at:c.lesson},limit)))))return false
 return d.keys.every(k=>k.key&&(k.w===d.target?!transferKnown(k,Infinity):transferKnown(k,limit)))
}
// Shop reading groups follow the due-review shape: per-sentence score, groups of 3, 70% top + 30% mean.
function transferUrgentWords(d,now=Date.now()){
 return d.keys.filter(k=>k.w!==d.target&&k.key&&book[k.key]).filter(k=>{
  const item=book[k.key]
  return SRS_ACTIVE?srsHasMistake(item,reviewCardFor(k.key)||item,now)||srsCardStatus(item,reviewCardFor(k.key)||item,now).due<=now:item.needsReview||item.assemblyRetry||(item.nextReviewAt||0)<=now
 })
}
function transferPriority(d,history,now=Date.now()){
 const last=history[d.h],answered=last&&!last.seenOnly
 if(answered&&last.hints?.includes("Phân tích"))return 85
 if(answered&&!last.correct)return 100
 let words=0
 for(const k of transferUrgentWords(d,now)){
  const item=book[k.key],card=hskCards.find(c=>cardId(c)===k.key)
  words=Math.max(words,card?Math.max(0,(duePriority(card,now)-40)/59):0)
 }
 const read=!answered?30:last.hints.length?15:0,recent=answered&&now-last.at<86400000?20:0
 return Math.max(1,Math.min(99,Math.round(30+read+39*words-recent)))
}
// Use the actual clause structure, not names, nouns or topic IDs, as the repeat key.
function readingShape(d){
 const [,level,topic]=d.id.split('/')
 if(d.id.startsWith('reading/'))return readingFrames[level][topic]
 return d.t.map(([,color,...ids])=>color?ids.map(n=>n?1:0).join('').padEnd(6,'0'):'|').join('/')
}
function variedReadingRun(rows){
 const seen=new Set()
 return rows.filter(d=>{
  const shape=readingShape(d)
  if(seen.has(shape))return false
  seen.add(shape)
  return true
 })
}
function transferGroups(pool,history,now=Date.now(),boost=new Set()){
 const ranked=pool.map(d=>({d,shape:readingShape(d),p:boost.has(d.h)?99:transferPriority(d,history,now)}))
  .sort((a,b)=>b.p-a.p||(history[a.d.h]?.at||0)-(history[b.d.h]?.at||0)||a.d.lesson-b.d.lesson)
 const groups=[]
 while(ranked.length){
  // Spread large families across remaining batches within the same priority.
  if(ranked[0].d.id.startsWith('reading/')){
   const counts=new Map()
   for(const {d} of ranked)counts.set(d.id,(counts.get(d.id)||0)+1)
   ranked.sort((a,b)=>b.p-a.p||counts.get(b.d.id)-counts.get(a.d.id))
  }
  const group=[ranked.shift()]
  while(group.length<TRANSFER_GROUP_SIZE&&ranked.length){
   const anchor=ranked[0].p
   const different=x=>!group.some(g=>g.shape===x.shape)
   let i=ranked.findIndex(x=>different(x)&&x.p>=anchor-10&&!group.some(g=>g.d.id===x.d.id||(!x.d.id.startsWith('reading/')&&g.d.scene===x.d.scene)))
   if(i<0)i=ranked.findIndex(different)
   if(i<0)break
   group.push(ranked.splice(i,1)[0])
  }
  const scores=group.map(x=>x.p)
  groups.push({items:group.map(x=>x.d),error:scores.includes(100),
   priority:Math.round(.7*Math.max(...scores)+.3*scores.reduce((a,b)=>a+b,0)/scores.length)})
 }
 return groups.sort((a,b)=>Number(b.error)-Number(a.error)||b.priority-a.priority)
}
// Preserve grammatical contrasts (e.g. 都不 vs 不都), not different fillers.
function readingConstruction(d){
 if(d.courseShape)return d.courseShape;
 const form=d.t.map(([word,color,...roles])=>{
  if(!color)return word==='？'?'?':'/'
  const slot=color==='grammar'||/^(是|有|没有|能|会|想|要|可以|在|给|几|多少|谁|什么|哪儿|怎么|哪|呢|吗)$/.test(word)?word:
   color==='people'||color==='noun'?'N':color
  return slot+roles.map(n=>n?'1':'0').join('').padEnd(6,'0')
 }).join(' ')
 return (d.target?'guess:':'')+form
}
function distinctReadings(rows){
 const seen=new Set()
 return rows.filter(d=>{
  const key=readingConstruction(d)
  if(seen.has(key))return false
  seen.add(key)
  return true
 })
}
function readingSyntax(level,topic,tokens){
 const clauses=readingFrames[level][topic]?.split(' ')
 if(!clauses)return
 let group=1,index=0
 for(const token of tokens){
  const [word,color]=token
  if(!color){group++;index=0;continue}
  const code=clauses[group-1]?.[index++]
  if(!code)return
  const id=set=>set.includes(code)?group:0
  token.splice(2,token.length-2,id('sS'),code==='i'?100+group:id('odf'),id('paoid'),id('at'),id('Sd'))
  if(word==='在')token[1]=code==='p'?'verb':'grammar'
  if(word==='给')token[1]=code==='a'?'grammar':'verb'
  if(word==='和')token[1]='grammar'
 }
}
function readingRole(token){
 const [w,,...ids]=token
 const roles=Object.values(patternSyntaxRoles).filter((_,j)=>ids[j]).map(x=>x[0])
 if(roles.length)return roles.join(' · ')
 if(['你好','对不起','谢谢','不客气','再见'].includes(w))return 'Lời giao tiếp'
 if(['同学','老师','大家','女士'].includes(w))return 'Hô ngữ'
 if(['了','吗','吧','呢'].includes(w))return 'Trợ từ cuối câu'
 if(['九','点','半'].includes(w))return 'Cụm thời gian'
 if(w==='书店')return 'Mốc vị trí'
 if(w==='前')return 'Phương vị'
 if(['书','男朋友','妹妹'].includes(w))return 'Trung tâm cụm danh từ'
 return ''
}
function readingGloss(d,token){
 const [w,color]=token
 if(w==='在')return color==='verb'?['zài','động từ','ở, nằm tại']:['zài','giới từ','ở, tại nơi diễn ra hành động']
 return d.lex[w]
}
function readingAnalysis(d){
 const words=d.t.filter(t=>t[1])
 const line=renderAnnotatedHanzi(d.h,d.t)
 const phrase=!words.some(t=>t[4])?({'书店前':'Cụm nơi chốn','九点半':'Cụm thời gian','我男朋友':'Cụm danh từ','两个妹妹':'Cụm danh từ'}[d.h]||'Lời giao tiếp'):''
 const details=words.map(token=>{
  const [w,c]=token
  return '<p><span class="sentence-hanzi" lang="zh-CN">'+renderPatternSlot({category:c},w,0)+'</span> '+readingGloss(d,token).join(' · ')+'<br><small>'+readingRole(token)+'</small></p>'
 }).join('')
 return '<div class="sentence-hanzi" lang="zh-CN">'+line+'</div>'+(phrase?'<small>'+phrase+'</small>':'')+'<p>'+words.map(([w])=>d.lex[w][0]).join(' ')+'</p><b>'+d.m+'</b><p>'+transferZh(d.n)+'</p><details><summary>Từ loại và vai trò</summary>'+details+'</details>'
}

function readingPool(level,limit,bank=transferBank()){
 if(!level)return distinctReadings(bank.filter(d=>transferEligible(d,limit)))
 const words=new Map()
 for(const d of bank)if(!d.target&&!d.courseShape)for(const k of d.keys){
  if(!words.has(k.w))words.set(k.w,{k,d,token:d.t.find(x=>x[0]===k.w)})
 }
 const prompts=level===1?[
 ['lớp','我 不 是 老师 ， 我 是 学生 。','Người nói tự nhận mình là ai? Gõ từ chỉ vai trò.','学生','Tôi không phải giáo viên, tôi là học sinh.','不是 loại trừ 老师.'],
 ['làm quen','我 认识 你 ， 你 不 认识 我 。','Ai nhận ra ai?','Chỉ tôi biết bạn|Chỉ bạn biết tôi|Hai người biết nhau','Tôi biết bạn, bạn không biết tôi.','Đổi vị trí 我 và 你 thì người thực hiện cũng đổi.'],
 ['quốc tịch','我 是 中国 人 ， 她 是 泰国 人 。','Cô ấy đến từ nước nào? Gõ tên nước.','泰国','Tôi là người Trung Quốc, cô ấy là người Thái Lan.','Tìm tên nước sau 她是.'],
 ['bận','我 很 忙 ， 我 的 姐姐 不 忙 。','Ai đang bận?','Chỉ tôi|Chỉ chị tôi|Cả hai','Tôi rất bận, chị tôi không bận.','不忙 là không bận.'],
 ['gia đình','我 有 两 个 妹妹 ， 没有 哥哥 。','Người kể có những ai là anh chị em?','Hai em gái|Hai anh trai|Một anh trai và hai em gái','Tôi có hai em gái, không có anh trai.','没有 phủ định riêng 哥哥.'],
 ['tuổi','我 妹妹 十 岁 ， 我 女儿 八 岁 。','Ai nhỏ tuổi hơn? Gõ từ chỉ quan hệ, bỏ 我.','女儿','Em gái tôi mười tuổi, con gái tôi tám tuổi.','八 nhỏ hơn 十 nên con gái ít tuổi hơn.'],
 ['món','我 会 做 饺子 ， 不 会 做 面条儿 。','Món nào người kể biết làm?','Sủi cảo|Mì|Cả hai','Tôi biết làm sủi cảo, không biết làm mì.','不会 chỉ đứng trước món thứ hai.'],
 ['điểm đến','我 今天 去 学校 ， 明天 去 超市 。','Ngày mai đi đâu? Gõ tên địa điểm.','超市','Hôm nay tôi đi học ở trường, ngày mai đi siêu thị.','Tìm địa điểm sau 明天.'],
 ['giờ','我 上午 九 点 上课 ， 下午 五 点 下课 。','Chọn khung giờ để ghi vào lịch học.','9h–17h|9h–15h|5h–9h','Tôi vào học lúc chín giờ sáng và tan học lúc năm giờ chiều.','下午五点 là 17 giờ.'],
 ['sách','桌子 上 有 两 本 书 ， 椅子 上 没有 书 。','Sách ở trên vật nào? Gõ tên đồ vật.','桌子','Trên bàn có hai quyển sách, trên ghế không có sách.','有 và 没有 cho biết nơi có và không có sách.'],
 ['đọc','弟弟 正在 读书 ， 哥哥 正在 看 电视 。','Ai đang đọc sách? Gõ từ chỉ người.','弟弟','Em trai đang đọc sách, anh trai đang xem ti vi.','Ghép 读书 với chủ ngữ của vế đầu.']
 ]:[
 ['giáo viên','我 是 学生 。 你 也 是 学生 。 她 是 我们 的 老师 。','Ai dạy cả hai người? Gõ đại từ trong đoạn.','她','Tôi là học sinh. Bạn cũng là học sinh. Cô ấy là giáo viên của chúng ta.','我们 gộp tôi và bạn. 她 là người dạy cả hai.'],
 ['người quen','我 认识 你 。 你 认识 她 。 她 不 认识 我 。','Điều gì vẫn chưa biết?','Tôi có biết cô ấy không|Bạn có biết cô ấy không|Cô ấy có biết tôi không','Tôi biết bạn. Bạn biết cô ấy. Cô ấy không biết tôi.','Cô ấy không biết tôi vẫn chưa cho biết tôi có biết cô ấy không.'],
 ['chị gái','我 是 泰国 人 。 她 是 我 的 姐姐 。 她 是 中文 老师 。','Chị của người nói dạy tiếng gì? Gõ tên ngôn ngữ.','中文','Tôi là người Thái Lan. Cô ấy là chị tôi. Chị ấy dạy tiếng Trung.','泰国 nói về người kể. 中文 bổ nghĩa cho 老师.'],
 ['quan hệ','她 是 我 的 老师 。 她 也 是 你 的 姐姐 。 我 不 是 你 的 老师 。','Ai có chị gái là giáo viên của người kể?','Người nghe|Người kể|Cô giáo','Cô ấy là giáo viên của tôi và cũng là chị bạn. Tôi không phải giáo viên của bạn.','Hai chữ 她 cùng chỉ một người. 你的姐姐 nghĩa là chị của bạn.'],
 ['gia đình','我 有 两 个 妹妹 。 她 有 一 个 哥哥 ， 没有 妹妹 。','Chỉ tính anh trai và em gái được nhắc tới, ai có nhiều hơn và hơn bao nhiêu?','Tôi hơn một người|Cô ấy hơn một người|Tôi hơn hai người','Tôi có hai em gái. Cô ấy có một anh trai và không có em gái.','Tôi có hai, cô ấy có một. Chênh lệch là một người.'],
 ['lớp học','我 上午 九 点 上课 。 哥哥 上午 十 点 上课 。 妹妹 下午 三 点 上课 。','Ai vào học thứ hai trong ngày? Gõ từ chỉ người.','哥哥','Tôi học lúc 9h sáng, anh trai lúc 10h sáng, em gái lúc 3h chiều.','Xếp theo 9h, 10h, 15h. Anh trai đứng thứ hai.'],
 ['hẹn','我们 上午 十 点 见 吧 ！ 我 上午 不 能 到 。 下午 三 点 见 吧 ！','Nếu đồng ý với đề nghị cuối, cuộc hẹn dời bao lâu?','Muộn hơn 5 giờ|Sớm hơn 7 giờ|Muộn hơn 3 giờ','Mình gặp lúc 10h sáng nhé! Buổi sáng tôi không tới được. Gặp lúc 3h chiều nhé!','Từ 10h tới 15h là 5 tiếng.'],
 ['món ăn','我 会 做 饺子 ， 也 会 做 面条儿 。 妹妹 不 会 做 饺子 ， 会 做 面条儿 。','Cả hai cùng biết làm món nào? Gõ tên món.','面条儿|面条','Tôi biết làm sủi cảo và mì. Em gái không biết làm sủi cảo nhưng biết làm mì.','Loại 饺子 vì em gái không biết làm.',true],
 ['công việc','妈妈 在 医院 工作 。 爸爸 不 在 医院 工作 。 哥哥 也 在 医院 工作 。','Trong ba người, nhận định nào đúng?','Hai người làm ở bệnh viện, chưa rõ nghề|Hai người chắc chắn là bác sĩ|Chỉ mẹ làm ở bệnh viện','Mẹ làm ở bệnh viện. Ba không làm ở bệnh viện. Anh trai cũng làm ở bệnh viện.','也 nối anh trai với mẹ. Nơi làm việc chưa cho biết nghề.'],
 ['sách','桌子 上 有 两 本 书 。 椅子 上 有 三 本 书 。 我 有 一 本 书 。','Chỉ tính sách trên bàn và ghế, có mấy quyển? Gõ một chữ số.','五|5','Trên bàn có hai quyển, trên ghế có ba quyển. Tôi có một quyển.','Hai cộng ba là năm. Chưa biết sách của tôi ở đâu.',true],
 ['kế hoạch','我 昨天 去 了 超市 。 今天 我 不 去 超市 ， 明天 我 想 去 书店 。','Điều nào chắc chắn đã xảy ra?','Hôm qua đi siêu thị|Hôm nay đi nhà sách|Đã đi cả hai nơi','Hôm qua tôi đã đi siêu thị. Hôm nay tôi không đi siêu thị, mai tôi muốn đi nhà sách.','了 xác nhận chuyến đi hôm qua. 想 chỉ ý muốn.'],
 ['điểm hẹn','我们 在 书店 前 见 吧 ！ 我 不 能 去 书店 。 我们 在 学校 外边 见 吧 ！','Nhắn lại để xác nhận nơi gặp cuối cùng. Điền vào “好，在___外边见！”','学校','Gặp trước nhà sách nhé! Tôi không đi nhà sách được. Gặp ngoài trường nhé!','Địa điểm đầu bị từ chối. Lời hẹn sau dùng 学校外边.']
 ]
 return distinctReadings(prompts.concat(readingExamples[level],readingContrasts[level]).flatMap(([topic,line,q,answer,m,n,aliases])=>{
  const t=[],keys=[],lex={}
  for(const w of line.split(' ')){
   if(/^[，。！？]$/u.test(w)){t.push([w,null,0]);continue}
   const item=words.get(w)
   if(!item)return []
   const {k,d,token}=item
   t.push([w,token[1],0]);lex[w]=d.lex[w]
   if(!keys.includes(k))keys.push(k)
  }
  readingSyntax(level,topic,t)
  // Resolve reviewed uses after syntax is known. One sentence may need both 在 cards.
  const contextual=new Set()
  for(const [i,[word,color]] of t.entries()){
   const sense=word==='在'?(color==='verb'?'在-7':'在-8'):
    word==='和'?'和':word==='要'?(t[i+1]?.[0]==='喝'?'要-11':'要-13'):
    word==='了'?(['买','去'].includes(t[i-1]?.[0])?'了-14':'了-12'):null
   if(sense&&!contextual.has(sense)){
    const card=hskCards.find(c=>!c.support&&cardId(c)===sense)
    if(!card)return []
    const previous=keys.findIndex(k=>k.w===word&&!contextual.has(k.key))
    const resolved={w:word,key:sense,at:card.lesson}
    if(previous<0)keys.push(resolved)
    else keys[previous]=resolved
    contextual.add(sense)
    lex[word]=[card.p,card.pos.toLowerCase(),card.m]
   }
   if(word==='在'&&color==='verb')lex[word]=['zài','động từ','ở, nằm tại']
   if(word==='给'&&color==='grammar')lex[word]=['gěi','giới từ','cho']
   if(word==='和')lex[word]=['hé','liên từ','và']
  }
  const lesson=Math.max(...keys.map(k=>k.at)),a=answer.split('|')
  const typed=aliases||a.length===1
  const row={lesson,id:'reading/'+level+'/'+topic,h:t.map(x=>x[0]).join(''),t,keys,lex,q,m,n,typed,
   a:typed?[a[0]]:a,accepted:typed?a:null,scene:({'hẹn':'Đổi lịch hẹn','điểm hẹn':'Đổi nơi gặp','đơn hàng':'Gọi món','lớp học':'Lịch học','kế hoạch':'Kế hoạch đi chơi'})[topic]||'Tin nhắn',kind:typed?'Tự gõ':'Chọn đáp án',fresh:true,mode:'Đọc ngoài đời'}
  return transferEligible(row,limit)?[row]:[]
 }).concat(curriculumReadings(level).filter(d=>transferEligible(d,limit))))
}
function readingTabs(level,progress=[]){
 return '<div class="reading-tabs" role="group" aria-label="Độ khó">'+readingLevels.map((label,i)=>{
  const stat=progress[i]
  const count=stat?.total?stat.read+'/'+stat.total:'Chưa có câu'
  const meter=stat?'<span class="reading-count" data-reading-progress>'+count+'</span><span class="reading-meter" aria-hidden="true"><span style="width:'+(stat.total?100*stat.read/stat.total:0)+'%"></span></span>':''
  return '<button type="button" data-difficulty="'+i+'" aria-pressed="'+(level===i)+'"><span>'+label+meter+'</span></button>'
 }).join('')+'</div>'
}
// A sentence counts once per level only after an answer, not an exposure.
function transferReadProgress(pool,history){
 const unique=[...new Set(pool.map(d=>d.h))]
 return {total:unique.length,read:unique.filter(h=>history[h]&&!history[h].seenOnly).length}
}
function transferLevelProgressText(progress){
 return progress.map(({total,read},i)=>readingLevels[i]+': '+(total?read+'/'+total:'Chưa có câu')).join(' · ')
}
// Only classify an observed distractor. Free text never enters the saved record.
const readingConfusions={
 '1/điểm đến':['time','学校'],'2/hỏi giờ':['time','今天'],
 '2/điểm hẹn':['plan','书店'],'2/đổi điểm':['plan','学校'],
 '2/gọi nước':['negation','茶'],'1/lớp':['negation','老师'],
 '2/hỏi nghề':['negation','我'],'1/bài 3':['negation','姐姐'],
 '2/mượn sách':['quantity','三','3'],'1/đơn hàng':['quantity','四','4'],
 '2/gộp đơn':['quantity','六','6'],'2/sách':['quantity','六','6'],
 '1/bài 9':['owner','姐姐'],'2/chuyển quà':['owner','爸爸','妹妹'],
 '1/đọc':['actor','哥哥'],'1/bài 5':['actor','妹妹'],'1/bài 11':['actor','妹妹']
}
const readingLabels={place:'Địa điểm',inference:'Suy luận',time:'Mốc thời gian',plan:'Kế hoạch cuối cùng',negation:'Phủ định',quantity:'Số lượng',owner:'Người sở hữu hoặc nhận',actor:'Người thực hiện'}
const readingGoals=new Map([
 ...["我会做饺子。", "她们都会写汉字。", "我们都会说中文。", "我会做饺子，不会做面条儿。", "你会做饺子吗？我不会。", "我会做饺子，也会做面条儿。妹妹不会做饺子，会做面条儿。", "弟弟会做包子。爸爸不会做包子，会做饺子。姐姐也会做包子。", "你会做面条儿吗？我不会，也不会做饺子。"].map(h=>[h,"ability"]),
 ...["同学，再见！", "同学，对不起！", "妈妈也喜欢做饭。", "我们去哪儿买东西？", "妈妈坐出租车去。", "晚上去看电影吧！", "我晚上在家读书。", "哥哥下午在家看电视。", "弟弟正在读书。", "爸爸去医院看病。", "你可以问一下。", "我可以问您两个问题吗？", "您多喝一点儿茶。", "你们多吃一点儿。", "我想喝牛奶。", "明天我们坐出租车去超市。", "我可以问您一个问题吗？", "你在家看电视吗？我没看电视，我在家读书。", "你昨天几点起床？我六点起床，八点开车去上班。"].map(h=>[h,"action"]),
 ...["妹妹生病了。", "爸爸生病了。", "我很忙，我的姐姐不忙。", "我妹妹十岁，我女儿八岁。", "弟弟正在读书，哥哥正在看电视。", "弟弟是老师，妈妈是医生。", "同学有两个孩子，姐姐有三个孩子。", "妹妹会做饺子，妈妈会做面条儿。", "妈妈今天想去超市买牛奶，爸爸想买包子。", "爸爸上午八点上班，姐姐下午五点下班。", "姐姐今天在医院工作，妹妹在学校工作。", "哥哥在超市买两斤苹果，妹妹买三斤。", "妹妹在家看电视，妈妈正在买书。", "妈妈今天觉得有点儿冷，爸爸想喝一点儿水。", "爸爸想喝两杯茶，姐姐想喝一杯水。", "姐姐和妹妹都会说中文，妹妹也会写汉字。", "姐姐明年想去北京，哥哥想去西安。", "不要看电视，妹妹正在读书。", "我是学生。你也是学生。她是我们的老师。", "同学有两个女儿，没有哥哥。姐姐有一个哥哥，也有三个女儿。", "妹妹喜欢饺子，不会做饺子。妈妈会做饺子，今天很忙。", "妈妈今天想去超市买牛奶，爸爸也想去。爸爸今天很忙，明天坐出租车去超市。", "姐姐在医院工作，妹妹在学校工作。今天下午我想去看在医院工作的人。", "姐姐和哥哥上午去书店买书。姐姐买的两本书在桌子上，哥哥买的那本在椅子上。", "妹妹昨天开车去医院，今天在家看电视。妈妈今天也去医院，坐出租车去。", "妈妈昨天生病了，今天在家。爸爸觉得有点儿冷，下午想去医院看病。", "请给爸爸一杯茶，给姐姐两杯水。爸爸今天觉得有点儿冷，想喝热茶。", "姐姐和妹妹都会说中文。姐姐会读书，不会写汉字。妹妹正在给老师写汉字。", "姐姐和哥哥都爱北京。姐姐明年想去西安，哥哥觉得北京很好玩儿，明年还想去北京。", "我哥哥今年十岁，我妹妹今年六岁。你妹妹几岁？", "今天妈妈很忙。你会做饭吗？我哥哥会。", "他们都会写汉字吗？不都会。我妹妹也会说中文。"].map(h=>[h,"actor"]),
 ...["我认识你。你认识她。她不认识我。", "妈妈在医院工作。爸爸不在医院工作。哥哥也在医院工作。"].map(h=>[h,"inference"]),
 ...["你男朋友是哪国人？", "姐姐忙吗？", "这是谁的姐姐？", "你有女儿吗？", "她有几个孩子？", "我有一个哥哥，你呢？", "哥哥会做饺子吗？", "你明天有事吗？", "那本书是谁的？", "这个电脑多少钱？", "水果多少钱一斤？", "妹妹能穿这件吗？", "你什么时候能到医院？", "姐姐忙不忙？", "你是不是大学生？", "你今天要做什么？", "弟弟明天要去哪儿？", "他昨天怎么没来公司？", "女士，您喝什么？", "请不要看电视。", "他们不都是老师。", "你在哪儿看病？", "他们不都是中文老师。"].map(h=>[h,"intent"]),
 ...["她没有哥哥。", "我不会做面条儿。", "我不想吃包子。", "今天我不上班。", "妈妈没看见它。", "爸爸不在学校工作。", "我明天不能到。", "椅子上没有书。", "我明天不想开车。", "弟弟还没起床。", "那里不可以吃饭。", "我昨天没看电视。", "他们都不是医生。", "爸爸不忙。", "我不是老师，我是学生。", "爸爸买了包子，没买米饭。", "我认识你，不认识学生。", "我的姐姐很忙，我的老师不忙。", "昨天弟弟没开车去学校。", "你想喝什么？我不喝茶，请给我两杯水。", "你是医生吗？我不是医生，我姐姐是医生。", "苹果很贵，哥哥没买苹果。妹妹在学校外边的超市买三斤便宜的苹果。", "我不是老师，我是学生。你也是学生？", "这件衣服多少钱？这件很贵，不想买这件。", "您要喝茶吗？我不喝茶，请给我一杯水。"].map(h=>[h,"negation"]),
 ...["请给我两杯茶。", "我上午在家看电视。", "我想买包子。", "我想买饺子。", "我的新电脑真好看！", "我想去超市买包子。", "饺子非常好吃。", "桌子上有两本书。", "请给我一杯水。", "我买了一个手机。", "我在学校吃药。", "姐姐的新电脑真好看！", "你想买什么？我想买牛奶。", "晚上我想去看电影。", "那件衣服很贵，你买吗？", "我今天想买两斤水果。", "你正在做什么？我正在看电视。", "天有点儿热，我想喝一点儿水。", "你想喝什么？请给我一杯茶。", "你明天去哪儿？去超市买东西。你呢？我想买两个包子。", "这个手机真好看！你想买吗？我不想买，我有手机。", "你几点下班？下午五点下班。我想去看电影。", "你今天冷吗？我有点儿冷，想喝一点儿热水。", "老师说不要看电视，我和妹妹都在家读书。我们明天写汉字。"].map(h=>[h,"object"]),
 ...["我男朋友", "我给妹妹一个苹果。", "弟弟给爸爸两本书。", "姐姐的书在桌子上，哥哥的书在椅子上。", "爸爸给姐姐一本书。姐姐给妹妹一个苹果。"].map(h=>[h,"owner"]),
 ...["他坐出租车去医院。", "书店前", "他坐出租车去学校。", "我今年想去西安。", "我今天要去饭店。", "他坐出租车去饭店。", "我哥哥也在医院工作。", "我是泰国人。", "她是中国人。", "我们在书店前见吧。", "我在家吃午饭。", "你能去医院吗？", "我们下午在书店外边见吧。", "那儿的水果真便宜！", "妈妈明年想去西安。", "我们在学校外边见吧！", "我想去西安，还想去北京。", "我是中国人，她是泰国人。", "桌子上有两本书，椅子上没有书。", "妈妈坐出租车去学校，爸爸开车去书店。", "上午在学校前见，下午在超市外边见。", "你在哪儿？我在书店。", "我在学校看见你的老师。", "那本书在哪儿？在椅子上。", "妈妈生病了，今天想去医院看病。", "你觉得北京好玩儿吗？很好玩儿！", "明年我和姐姐想去西安。", "妈妈在学校工作。爸爸在书店工作。哥哥也在书店工作。", "我的姐姐是中国人，我的老师是泰国人。你认识我的姐姐吗？", "她是哪国人？她是我的老师，也是中国人。", "你上午能到吗？我不能到。下午在学校见吧！", "今天你在哪儿？我没看见你。我在医院工作。", "我的书呢？桌子上有一本书。那是你的书吗？", "你弟弟是大学生吗？他不是，他在医院工作。", "你妈妈生病了吗？她昨天生病了，今天没去公司。", "西安好玩儿吗？我觉得很好玩儿。你明年也想去吗？"].map(h=>[h,"place"]),
 ...["我昨天去了超市。今天我不去超市，明天我想去书店。", "我们在书店前见吧！我不能去书店。我们在学校外边见吧！", "姐姐想去学校。哥哥不想去学校，想去医院。姐姐和哥哥去了医院。", "妹妹昨天去了学校，今天在超市工作，明天想去医院。"].map(h=>[h,"plan"]),
 ...["我们去那边吃米饭。", "我爱吃面条儿，也爱吃饺子。", "我也喜欢猫。", "哥哥喜欢吃包子，妹妹喜欢吃面包。", "哥哥爱吃包子，也爱吃面包。妹妹不爱吃包子，爱吃面包。"].map(h=>[h,"preference"]),
 ...["我要三斤苹果。", "我昨天买了三本书。", "我女儿今年八岁。", "我有十个学生。", "两个妹妹", "我妹妹十岁。", "请给我两个面包。", "请给我三杯茶，四杯水。", "桌子上有几本书？有三本书。", "我有两个妹妹。她有一个哥哥，没有妹妹。", "桌子上有两本书。椅子上有三本书。我有一本书。", "你有三本书吗？有两本书，没有三本书。", "哥哥要两杯茶。妹妹要三杯茶。妈妈要一杯水。", "哥哥买了四本书。弟弟买了两本书。妈妈没买书。", "你有几个孩子？我有两个女儿。你呢？我没有孩子。", "你想买苹果吗？苹果很便宜，我想买三斤苹果。", "我可以问一下吗？可以。请给我两杯热茶。"].map(h=>[h,"quantity"]),
 ...["我有两个哥哥。", "你买的书", "我妈妈也在医院工作。", "我有两个妹妹。", "你不认识我。", "我认识你们。", "我和姐姐读书。", "我认识你，你不认识我。", "我有两个妹妹，没有哥哥。", "这是谁的姐姐？她是我的姐姐。", "我的老师很忙，你认识她吗？", "你有几个孩子？有两个女儿。", "她是我的老师。她也是你的姐姐。我不是你的老师。", "我认识你，你也认识我。我不认识学生，学生认识我。", "你认识谁？我认识你的姐姐。她很忙吗？", "你今年去北京吗？我今年不去，明年我和妈妈想去北京。"].map(h=>[h,"relation"]),
 ...["我是老师。", "她是老师。", "你不是学生。", "医生下午四点下班。", "你是老师？我是学生。", "我是泰国人。她是我的姐姐。她是中文老师。"].map(h=>[h,"role"]),
 ...["不客气！", "谢谢你们！", "谢谢同学！", "大家，再见！", "同学，你好！", "很高兴认识大家！", "同学，再见！老师，谢谢！", "老师，谢谢！不客气！", "同学，你好！老师，再见！再见！", "同学，谢谢！不客气！老师，再见！同学，再见！", "你好！同学，谢谢！不客气！大家，再见！", "老师，你好！你好！谢谢！老师，再见！再见！", "对不起，你认识我？我不认识你。很高兴认识你！"].map(h=>[h,"social"]),
 ...["牛奶很便宜。", "同学也很高兴。", "我们不忙。", "这个杯子很便宜。", "这些衣服很贵。", "那件衣服不贵。", "妹妹觉得有点儿冷。", "天热了。", "中国很好玩儿。", "很高兴认识你，我也很高兴。"].map(h=>[h,"state"]),
 ...["我下午三点上课。", "我下午六点下班。", "我下午四点上课。", "我明天要去超市。", "我晚上六点下班。", "今天六月十号。", "今天星期三。", "我们上午十点见吧！", "她下午五点下课。", "我上午九点上课。", "九点半", "你上午九点能到吗？", "我今天去学校，明天去超市。", "我上午九点上课，下午五点下课。", "我妹妹今年八岁，你呢？", "我们几点见？下午三点见吧！", "我上午九点上课。哥哥上午十点上课。妹妹下午三点上课。", "我们上午十点见吧！我上午不能到。下午三点见吧！", "你今天去学校吗？我今天不去学校，明天去学校。", "姐姐今天不上班。妹妹明天不上班。弟弟今天也不上班。", "爸爸下午五点下班，姐姐六点半下班。我想六点坐出租车去看电影。", "今天我下午上课。你晚上有事吗？六点半见吧！"].map(h=>[h,"time"]),
])
Object.assign(readingLabels,{"role": "Vai trò và nghề nghiệp", "object": "Đồ vật và món cần chọn", "social": "Lời giao tiếp", "relation": "Quan hệ và đại từ", "ability": "Khả năng", "state": "Đặc điểm và trạng thái", "action": "Hành động", "intent": "Ý của người nói", "preference": "Sở thích và lựa chọn"})
const readingContrastsByText=new Map([
 ["我是中国人，她是泰国人。", ["中国"]],
 ["我妹妹十岁，我女儿八岁。", ["妹妹"]],
 ["桌子上有两本书，椅子上没有书。", ["椅子"]],
 ["弟弟是老师，妈妈是医生。", ["弟弟"]],
 ["爸爸买了包子，没买米饭。", ["包子"]],
 ["弟弟给爸爸两本书。", ["弟弟"]],
 ["同学有两个孩子，姐姐有三个孩子。", ["姐姐"]],
 ["哥哥在超市买两斤苹果，妹妹买三斤。", ["妹妹"]],
 ["姐姐和妹妹都会说中文，妹妹也会写汉字。", ["妹妹"]],
 ["姐姐明年想去北京，哥哥想去西安。", ["姐姐"]],
 ["同学，你好！老师，再见！再见！", ["老师"]],
 ["你是老师？我是学生。", ["老师"]],
 ["我的老师很忙，你认识她吗？", ["我"]],
 ["我妹妹今年八岁，你呢？", ["八"]],
 ["明天我们坐出租车去超市。", ["超市"]],
 ["我们几点见？下午三点见吧！", ["上午"]],
 ["我在学校看见你的老师。", ["老师"]],
 ["那本书在哪儿？在椅子上。", ["书"]],
 ["我是学生。你也是学生。她是我们的老师。", ["我", "你"]],
 ["我是泰国人。她是我的姐姐。她是中文老师。", ["泰国"]],
 ["我上午九点上课。哥哥上午十点上课。妹妹下午三点上课。", ["我", "妹妹"]],
 ["我会做饺子，也会做面条儿。妹妹不会做饺子，会做面条儿。", ["饺子"]],
 ["哥哥买了四本书。弟弟买了两本书。妈妈没买书。", ["四", "4"]],
 ["弟弟会做包子。爸爸不会做包子，会做饺子。姐姐也会做包子。", ["弟弟", "姐姐"]],
 ["我的姐姐是中国人，我的老师是泰国人。你认识我的姐姐吗？", ["泰国"]],
 ["同学有两个女儿，没有哥哥。姐姐有一个哥哥，也有三个女儿。", ["姐姐"]],
 ["妹妹喜欢饺子，不会做饺子。妈妈会做饺子，今天很忙。", ["妹妹"]],
 ["姐姐和哥哥上午去书店买书。姐姐买的两本书在桌子上，哥哥买的那本在椅子上。", ["姐姐"]],
 ["苹果很贵，哥哥没买苹果。妹妹在学校外边的超市买三斤便宜的苹果。", ["妹妹"]],
 ["妹妹昨天开车去医院，今天在家看电视。妈妈今天也去医院，坐出租车去。", ["妹妹"]],
 ["姐姐和妹妹都会说中文。姐姐会读书，不会写汉字。妹妹正在给老师写汉字。", ["姐姐"]],
 ["姐姐和哥哥都爱北京。姐姐明年想去西安，哥哥觉得北京很好玩儿，明年还想去北京。", ["哥哥"]],
 ["你好！同学，谢谢！不客气！大家，再见！", ["大家"]],
 ["我不是老师，我是学生。你也是学生？", ["学生"]],
 ["对不起，你认识我？我不认识你。很高兴认识你！", ["认识", "高兴"]],
 ["我哥哥今年十岁，我妹妹今年六岁。你妹妹几岁？", ["哥哥"]],
 ["你会做面条儿吗？我不会，也不会做饺子。", ["面条儿", "面条"]],
 ["今天妈妈很忙。你会做饭吗？我哥哥会。", ["妈妈"]],
 ["你明天去哪儿？去超市买东西。你呢？我想买两个包子。", ["东西"]],
 ["今天我下午上课。你晚上有事吗？六点半见吧！", ["下午"]],
 ["你上午能到吗？我不能到。下午在学校见吧！", ["上午"]],
 ["你在家看电视吗？我没看电视，我在家读书。", ["电视", "看电视"]],
 ["你昨天几点起床？我六点起床，八点开车去上班。", ["开车", "上班"]],
 ["我可以问一下吗？可以。请给我两杯热茶。", ["一", "1"]],
 ["您要喝茶吗？我不喝茶，请给我一杯水。", ["茶"]],
 ["老师说不要看电视，我和妹妹都在家读书。我们明天写汉字。", ["电视"]],
])
readingFrames[1]["đối chiếu 0"]="sappo appo"
readingExamples[1].push(["đối chiếu 0", "姐姐 很 喜欢 喝 茶 ， 不 喜欢 喝 水 。", "Chị thích uống gì? Gõ chữ Hán.", "茶", "Chị rất thích uống trà, không thích uống nước.", "喜欢 đứng trước đồ uống được thích."])
readingGoals.set("姐姐很喜欢喝茶，不喜欢喝水。","preference")
readingContrastsByText.set("姐姐很喜欢喝茶，不喜欢喝水。",["水"])
readingFrames[1]["đối chiếu 1"]="Ssapo po"
readingExamples[1].push(["đối chiếu 1", "我 哥哥 不 是 学生 ， 是 老师 。", "Anh trai làm nghề gì? Gõ chữ Hán.", "老师", "Anh tôi không phải học sinh, anh là giáo viên.", "不是 loại trừ 学生."])
readingGoals.set("我哥哥不是学生，是老师。","role")
readingContrastsByText.set("我哥哥不是学生，是老师。",["学生"])
readingFrames[1]["đối chiếu 2"]="sssap sap"
readingExamples[1].push(["đối chiếu 2", "妈妈 和 爸爸 很 忙 ， 我 很 高兴 。", "Người kể cảm thấy thế nào? Gõ chữ Hán.", "高兴", "Ba mẹ rất bận, tôi rất vui.", "Tìm trạng thái sau 我."])
readingGoals.set("妈妈和爸爸很忙，我很高兴。","state")
readingContrastsByText.set("妈妈和爸爸很忙，我很高兴。",["忙"])
readingFrames[1]["đối chiếu 3"]="sssaapo"
readingExamples[1].push(["đối chiếu 3", "姐姐 和 哥哥 都 不 喝 茶 。", "Từ nào đứng trước 不 để nói cả hai đều không uống trà? Gõ chữ Hán.", "都", "Chị và anh đều không uống trà.", "都不 phủ định việc uống trà của cả hai."])
readingGoals.set("姐姐和哥哥都不喝茶。","intent")
readingContrastsByText.set("姐姐和哥哥都不喝茶。",["和"])
readingFrames[2]["đối chiếu 4"]="spdo spo sapdo"
readingExamples[2].push(["đối chiếu 4", "妈妈 是 中文 老师 。 爸爸 是 医生 。 姐姐 也 是 中文 老师 。", "Gõ nghề của người duy nhất không dạy tiếng Trung. Gõ chữ Hán.", "医生", "Mẹ là giáo viên tiếng Trung. Ba là bác sĩ. Chị cũng là giáo viên tiếng Trung.", "也 nối hai người cùng nghề."])
readingGoals.set("妈妈是中文老师。爸爸是医生。姐姐也是中文老师。","role")
readingContrastsByText.set("妈妈是中文老师。爸爸是医生。姐姐也是中文老师。",["老师"])
readingFrames[2]["đối chiếu 5"]="sppo sapo sppo"
readingExamples[2].push(["đối chiếu 5", "哥哥 喜欢 喝 水 。 妹妹 不 喝 水 ， 她 喜欢 喝 茶 。", "Em gái thích uống gì? Gõ chữ Hán.", "茶", "Anh thích uống nước. Em gái không uống nước, em thích uống trà.", "她 chỉ 妹妹."])
readingGoals.set("哥哥喜欢喝水。妹妹不喝水，她喜欢喝茶。","preference")
readingContrastsByText.set("哥哥喜欢喝水。妹妹不喝水，她喜欢喝茶。",["水"])
readingFrames[2]["đối chiếu 6"]="spiddo spio spddoo"
readingExamples[2].push(["đối chiếu 6", "妈妈 给 哥哥 一 本 书 。 哥哥 给 妹妹 书 。 书 在 妹妹 的 桌子 上 。", "Ai nhận sách từ mẹ? Gõ chữ Hán.", "哥哥", "Mẹ đưa anh một quyển sách. Anh đưa sách cho em gái. Sách ở trên bàn của em gái.", "Tìm người nhận ngay sau 给 ở câu đầu."])
readingGoals.set("妈妈给哥哥一本书。哥哥给妹妹书。书在妹妹的桌子上。","owner")
readingContrastsByText.set("妈妈给哥哥一本书。哥哥给妹妹书。书在妹妹的桌子上。",["妹妹"])
function readingTarget(d){return readingGoals.get(d.h)||null}
// Reviewed short answers are scoped to a single prompt. Never use fuzzy matching to award credit.
const readingShortAnswers=new Map([
 ["老师，谢谢！不客气！", {"accept": ["教師", "教师", "老師"], "wrong": ["谢谢", "不客气"], "note": "Cần người được cảm ơn, không phải lời đáp."}],
 ["很高兴认识你，我也很高兴。", {"accept": ["很高兴", "高興", "很高興"], "wrong": ["认识", "你"], "note": "Tìm cảm xúc sau 很."}],
 ["这是谁的姐姐？她是我的姐姐。", {"accept": ["姊姊", "姐", "我的姐姐", "我姐姐"], "wrong": ["我", "谁"], "note": "Cần từ chỉ quan hệ gia đình."}],
 ["你有几个孩子？有两个女儿。", {"accept": ["女兒", "两个女儿", "兩個女兒"], "wrong": ["孩子", "两", "两个"], "note": "Cần từ cho biết quan hệ và giới tính."}],
 ["你会做饺子吗？我不会。", {"accept": ["餃子"], "wrong": ["做", "会", "不会"], "note": "Cần tên món sau 做."}],
 ["姐姐的新电脑真好看！", {"accept": ["電腦", "新电脑", "新電腦"], "wrong": ["姐姐", "好看"], "note": "Cần đồ vật, không phải người sở hữu hay lời khen."}],
 ["你想买什么？我想买牛奶。", {"accept": ["奶", "买牛奶", "我想买牛奶"], "wrong": ["买", "什么"], "note": "Cần thứ được mua."}],
 ["晚上我想去看电影。", {"accept": ["電影", "看电影", "看電影"], "wrong": ["晚上", "看"], "note": "Cần thứ được xem."}],
 ["你在哪儿？我在书店。", {"accept": ["書店", "在书店", "在書店", "我在书店"], "wrong": ["哪儿", "我", "在"], "note": "Tìm địa điểm sau 在 trong lời đáp."}],
 ["桌子上有几本书？有三本书。", {"accept": ["三本", "三本书", "三本書"], "wrong": ["桌子", "书", "本"], "note": "Cần số quyển sách."}],
 ["那件衣服很贵，你买吗？", {"accept": ["衣裳", "那件衣服"], "wrong": ["贵", "买"], "note": "Cần tên món đồ được mô tả."}],
 ["我今天想买两斤水果。", {"accept": ["两斤水果", "兩斤水果"], "wrong": ["两", "两斤", "斤"], "note": "Cần loại thực phẩm, không phải số cân."}],
 ["你正在做什么？我正在看电视。", {"accept": ["電視", "看电视", "看電視", "正在看电视"], "wrong": ["正在", "做"], "note": "Tìm từ đứng sau 看."}],
 ["昨天弟弟没开车去学校。", {"accept": ["弟"], "wrong": ["昨天", "学校", "开车"], "note": "Tìm người đứng trước 没."}],
 ["妈妈生病了，今天想去医院看病。", {"accept": ["醫院", "去医院", "去醫院"], "wrong": ["妈妈", "生病", "看病"], "note": "Cần nơi đến, không phải người hay mục đích."}],
 ["天有点儿热，我想喝一点儿水。", {"accept": ["一点儿水", "一点水", "喝水"], "wrong": ["热", "喝", "一点儿"], "note": "Cần tên đồ uống."}],
 ["你想喝什么？请给我一杯茶。", {"accept": ["一杯茶", "喝茶"], "wrong": ["杯", "一杯", "喝"], "note": "Cần đồ uống sau lượng từ."}],
 ["我可以问您一个问题吗？", {"accept": ["問"], "wrong": ["问题", "可以", "您"], "note": "Cần động từ chính, không phải danh từ hay từ chỉ khả năng."}],
 ["不要看电视，妹妹正在读书。", {"accept": ["妹"], "wrong": ["电视", "读书"], "note": "Tìm người đứng trước 正在."}],
 ["他们不都是中文老师。", {"accept": [], "wrong": ["不", "不都", "不是"], "note": "Chỉ gõ một chữ ngay sau 不."}],
 ["你觉得北京好玩儿吗？很好玩儿！", {"accept": ["北京市"], "wrong": ["好玩儿", "好玩"], "note": "Cần tên thành phố được nhận xét."}],
 ["明年我和姐姐想去西安。", {"accept": ["西安市", "去西安"], "wrong": ["明年", "姐姐"], "note": "Cần điểm đến sau 去."}],
 ["老师，你好！你好！谢谢！老师，再见！再见！", {"accept": ["老師", "教师", "教師"], "wrong": ["你好", "再见", "谢谢"], "note": "Tìm người được gọi ở cả hai lượt."}],
 ["她是哪国人？她是我的老师，也是中国人。", {"accept": ["中國", "中国人", "中國人"], "wrong": ["老师", "她"], "note": "Cần tên nước hoặc quốc tịch."}],
 ["你认识谁？我认识你的姐姐。她很忙吗？", {"accept": ["你姐姐", "你的姐姐", "姐", "姊姊"], "wrong": ["我", "你"], "note": "Tìm người mà 她 nhắc lại."}],
 ["你有几个孩子？我有两个女儿。你呢？我没有孩子。", {"accept": ["二", "兩", "两个", "兩個", "两个女儿", "兩個女兒"], "wrong": ["没有", "零", "〇"], "note": "Cần số con của người trả lời đầu tiên."}],
 ["这个手机真好看！你想买吗？我不想买，我有手机。", {"accept": ["手機", "这个手机", "這個手機"], "wrong": ["好看", "买"], "note": "Cần vật được khen."}],
 ["你几点下班？下午五点下班。我想去看电影。", {"accept": ["電影", "看电影", "看電影"], "wrong": ["五点", "下班"], "note": "Cần nội dung muốn xem sau giờ làm."}],
 ["今天你在哪儿？我没看见你。我在医院工作。", {"accept": ["醫院", "在医院", "在醫院", "在医院工作"], "wrong": ["工作", "今天", "我"], "note": "Cần nơi làm việc sau 在."}],
 ["我的书呢？桌子上有一本书。那是你的书吗？", {"accept": ["桌", "桌子上", "在桌子上"], "wrong": ["书", "一本"], "note": "Cần vật đỡ quyển sách."}],
 ["这件衣服多少钱？这件很贵，不想买这件。", {"accept": ["这件衣服", "這件衣服", "衣裳"], "wrong": ["贵", "多少钱"], "note": "Cần món đồ bị từ chối."}],
 ["你想买苹果吗？苹果很便宜，我想买三斤苹果。", {"accept": ["三斤", "三斤苹果", "三斤蘋果"], "wrong": ["苹果", "斤", "便宜"], "note": "Cần số cân đã chọn."}],
 ["你弟弟是大学生吗？他不是，他在医院工作。", {"accept": ["醫院", "在医院", "在醫院", "在医院工作", "他在医院工作"], "wrong": ["大学生", "弟弟", "工作"], "note": "Tìm nơi đứng sau 在."}],
 ["你今天冷吗？我有点儿冷，想喝一点儿热水。", {"accept": ["热水", "熱水", "一点儿热水", "一点热水", "喝热水"], "wrong": ["冷", "热", "喝"], "note": "Cần đồ uống, có thể kèm nhiệt độ."}],
 ["你妈妈生病了吗？她昨天生病了，今天没去公司。", {"accept": ["去公司"], "wrong": ["妈妈", "昨天", "生病"], "note": "Cần địa điểm sau 没去."}],
 ["他们都会写汉字吗？不都会。我妹妹也会说中文。", {"accept": ["妹", "我的妹妹", "我妹妹"], "wrong": ["他们", "中文", "汉字"], "note": "Cần người được nhắc ở câu cuối."}],
 ["你今年去北京吗？我今年不去，明年我和妈妈想去北京。", {"accept": ["媽媽", "妈", "母亲", "母親", "我妈妈"], "wrong": ["北京", "明年", "我"], "note": "Cần người đi cùng, không phải nơi đến hay thời gian."}],
 ["西安好玩儿吗？我觉得很好玩儿。你明年也想去吗？", {"accept": ["西安市"], "wrong": ["明年", "好玩儿", "好玩"], "note": "Cần tên thành phố ở câu hỏi đầu."}]
])
function readingAccepted(d){
 return [...d.accepted,...(readingShortAnswers.get(d.h)?.accept||[])]
}
function shortAnswerFeedback(d,raw){
 const rule=readingShortAnswers.get(d.h)
 if(!rule)return ''
 const v=drillNorm(raw),a=d.a[0]
 if(!v||readingAccepted(d).includes(v))return ''
 if(rule.wrong.includes(v)){
  if(d.h==='你弟弟是大学生吗？他不是，他在医院工作。'){
   if(v==='大学生')return '大学生 chỉ sinh viên. Câu hỏi cần nơi làm việc.'
   if(v==='弟弟')return '弟弟 là người được hỏi đến. Cần nơi em trai làm việc.'
   if(v==='工作')return '工作 là hành động. Tìm địa điểm sau 在.'
  }
  return rule.note
 }
 if(/^[0-9]+$/.test(v)&&['两','三'].includes(a))return 'Câu này yêu cầu viết số bằng chữ Hán.'
 if(v===a+a||v.split('').some((c,i)=>i&&c===v[i-1]&&v.slice(0,i)+v.slice(i+1)===a))return 'Có thể gõ lặp chữ. Kiểm tra lại từ vừa nhập.'
 if(v.length<a.length&&a.includes(v))return 'Chưa đủ chữ trong từ cần tìm.'
 if(v.length>1&&v!==a&&[...a].reverse().join('')===v)return 'Kiểm tra thứ tự các chữ.'
 if(v.length>a.length&&v.includes(a)&&d.h.includes(v))return 'Cụm trả lời có thêm chữ. Chỉ lấy phần câu hỏi yêu cầu.'
 return ''
}
function readingError(d,selected){
 if(d.typed&&readingShortAnswers.get(d.h)?.wrong.includes(drillNorm(selected)))return readingTarget(d)||'context'
 const rule=readingConfusions[d.id.replace(/^reading\//,'')]
 const value=String(selected).normalize('NFKC').replace(/[。！？，、,.!?\s]/gu,'')
 if(rule&&rule.slice(1).includes(value))return rule[0]
 if(readingContrastsByText.get(d.h)?.includes(value)||(!d.typed&&d.a.slice(1).includes(selected)))return readingTarget(d)||'context'
 return 'context'
}
function readingDialogue(d){
 const split=d.h.indexOf('？')
 if(!d.id.startsWith('reading/')||split<0||split===d.h.length-1||d.h.slice(split+1).includes('？')||d.h.slice(0,split).match(/[。！]/))return escapeText(d.h)
 return [d.h.slice(0,split+1),d.h.slice(split+1)].map((line,i)=>'<div><small lang="vi">'+(i?'B':'A')+' · </small>'+escapeText(line)+'</div>').join('')
}
function readingOutcome(v){
 if(!v||v.seenOnly)return 'pending'
 if(v.hints?.includes('Phân tích'))return 'revealed'
 return !v.correct?'wrong':v.hints?.length?'assisted':'solo'
}
function readingSummary(pool,history){
 const stats={pending:0,wrong:0,revealed:0,assisted:0,solo:0}
 for(const h of new Set(pool.map(d=>d.h)))stats[readingOutcome(history[h])]++
 return stats
}
// Curated comprehension targets. Never infer a vocabulary lapse from a sentence.
function readingFocus(d){
 const families=[
 ['1/bận','1/bài 3','1/bài 2','1/mua sắm','1/món'],
 ['1/bài 4','1/bài 10','1/đơn hàng','1/gia đình'],
 ['1/bài 7','1/giờ','1/điểm đến'],
 ['1/bài 8','1/bài 9','1/sách','1/phương tiện'],
 ['1/bài 5','1/bài 6','1/bài 11','1/đọc','1/sở thích'],
 ['2/lớp học','2/hẹn','2/kế hoạch','2/điểm hẹn'],
 ['2/sách','2/gia đình'],['2/giáo viên','2/quan hệ','2/chị gái']]
 const family=families.findIndex(a=>a.includes(d.id.replace(/^reading\//,'')))
 return family<0?d.id:'focus/'+family
}
function readingReviewGroups(pool,history,now=Date.now()){
 const due=[],ready=[],boost=new Set()
 for(const d of pool){
  const v=history[d.h],state=readingOutcome(v)
  if(state==='pending'){ready.push(d);continue}
  if(v.retryAfter>now)continue
  const days=state==='solo'?[1,3,7,14][Math.min(3,Math.max(0,(v.streak||1)-1))]:1
  if(now-v.at<days*864e5)continue
  ready.push(d)
  if(state!=='solo')due.push(d)
 }
 const deferred=new Set(),sources=new Map()
 const pending=ready.filter(x=>readingOutcome(history[x.h])==='pending')
 for(const d of due){
  const v=history[d.h]
  if(v.retryAfter)continue // one transfer check, then revisit the original
  const target=readingLabels[v.fault]?v.fault:readingTarget(d)
  const available=pending.filter(x=>!boost.has(x.h))
  const alternate=(target&&available.find(x=>readingTarget(x)===target&&readingShape(x)!==readingShape(d)))||
   available.find(x=>readingFocus(x)===readingFocus(d))||available.find(x=>target&&readingTarget(x)===target)
  if(alternate){boost.add(alternate.h);deferred.add(d.h);sources.set(alternate.h,d.h)}
 }
 const rows=ready.filter(d=>!deferred.has(d.h)).map(d=>sources.has(d.h)?{...d,reviewSource:sources.get(d.h)}:d)
 return transferGroups(rows,history,now,boost)
}
function readingRecommendation(pools,history){
 let level=0
 for(let i=0;i<pools.length;i++){
  if(!pools[i].length)continue
  const recent=pools[i].map(d=>history[d.h]).filter(v=>v&&!v.seenOnly).sort((a,b)=>b.at-a.at).slice(0,5)
  level=i
  if(recent.length<3||recent.filter(v=>readingOutcome(v)==='solo').length/recent.length<.8)break
 }
 return level
}
function transferShopState(allLevels=false){
 try{
  const history=transferHistory(transferKey()),bank=transferBank()
  const pools=allLevels?readingLevels.map((_,i)=>readingPool(i,Infinity,bank)):null
  const pool=pools?pools[readingLevel]:readingPool(readingLevel,Infinity,bank)
  const {total,read}=transferReadProgress(pool,history)
  return {pool,history,suggested:pools?readingRecommendation(pools,history):0,stats:readingSummary(pool,history),groups:readingReviewGroups(pool,history),unread:total-read,progress:pools?pools.map(p=>transferReadProgress(p,history)):[]}
 }catch(error){console.warn('Reading groups unavailable',error);return {pool:[],history:{},groups:[],unread:0,progress:[]}}
}
function transferDrawerCaption(state=transferShopState()){
 if(!state.pool.length&&readingLevel)return "Chưa đủ từ đã học cho mức này"
 if(!state.pool.length)return 'Học xong một bài để mở'
 if(!state.groups.length)return 'Đã luyện xong · Chờ lượt ôn tiếp'
 return (state.unread?state.unread+' câu chưa đọc':'Đã làm hết, ôn lại câu cũ')+' · '+state.groups.length+' nhóm'
}
function transferGroupMarkup(group,index){
 const urgent=[...new Map(group.items.flatMap(d=>transferUrgentWords(d)).map(k=>[k.w,k])).values()]
  .sort((a,b)=>Number(!!(book[b.key].needsReview||book[b.key].assemblyRetry))-Number(!!(book[a.key].needsReview||book[a.key].assemblyRetry))||(book[a.key].nextReviewAt||0)-(book[b.key].nextReviewAt||0)).map(k=>k.w)
 const fresh=group.items.filter(d=>d.fresh).length
 const count=group.items.length
 const summary=fresh===count?count+' câu mới':fresh?fresh+'/'+count+' câu mới':count+' câu ôn'
 const review=urgent.length?' · Ôn <span lang="zh-CN">'+urgent.slice(0,3).map(escapeText).join(' ')+'</span>'+(urgent.length>3?' +'+(urgent.length-3):''):''
 return '<button type="button" class="activity-row group-choice due-group-row" data-reading-group="'+index+'"><span class="activity-copy"><span class="activity-heading"><b>Nhóm '+(index+1)+'</b><span class="activity-meta">'+group.priority+'% ưu tiên</span></span><small class="reading-example" lang="zh-CN">'+escapeText(group.items[0].h.replace(/([。！？]+[”」』]?).*$/s,'$1'))+'</small><small class="due-group-detail">'+summary+(group.error?' · Từng đọc sai':'')+review+'</small></span></button>'

}
function transferPriorityHelpMarkup(){
 return `<details class="lesson-vocabulary due-priority-help"><summary>Mức ưu tiên câu đọc (%)</summary><div class="due-help-body">
  <p class="due-help-note">Câu dùng chữ đã học. Câu từng đọc sai hoặc có từ đến hạn ôn được ưu tiên. Điểm này dùng để xếp nhóm.</p>
  <div class="due-help-section"><h3>Điểm ưu tiên nhóm</h3><p class="due-help-note">Câu sai hoặc cần hỗ trợ nghỉ 1 ngày, sau đó ưu tiên câu mới cùng kỹ năng nếu có (99%). Sau câu thay thế, câu gốc nghỉ 3 ngày nếu tự làm đúng, còn lại 1 ngày. Tự làm đúng liên tiếp ôn sau 1, 3, 7 rồi 14 ngày. 70% câu cấp thiết nhất · 30% điểm trung bình · ${TRANSFER_GROUP_SIZE} câu mỗi nhóm.</p></div>
  <div class="due-help-section"><h3>Điểm từng câu</h3>
   <div class="due-help-error"><span>Lần đọc trước sai <small>Nhóm được ưu tiên trước</small></span><strong>100%</strong></div>
   <p class="due-help-note">Xem lời giải 85%. Các câu khác tối đa 99%: điểm nền 30 · +30 chưa đọc hoặc +15 lần trước cần gợi ý · tối đa +39 khi câu có từ đến hạn ôn hoặc từ hay nhầm · −20 nếu vừa đọc trong 24 giờ.</p></div>
 </div></details>`
}
function readingProgressSummary(state,level){
 const progress=state.progress[level]
 if(!progress?.total)return ''
 const {solo,assisted,wrong,revealed}=state.stats
 const results=[[solo,'tự làm đúng'],[assisted,'đúng nhờ gợi ý'],[wrong,'sai'],[revealed,'đã xem lời giải']]
 const detail=results.filter(([n])=>n>0).map(([n,label])=>'<b>'+n+'</b> '+label).join(' · ')
 const suggestion=state.suggested!==level&&state.progress[state.suggested]?.total
 return '<div class="reading-summary"><strong>Mức '+readingLevels[level]+' · '+(state.unread?'Còn '+state.unread+' câu chưa làm':'Đã làm hết '+progress.total+' câu')+'</strong>'
  +(detail?'<div>'+detail+'</div>':'')
  +(suggestion?'<div>Gợi ý tiếp theo → Mức '+readingLevels[state.suggested]+'</div>':'')+'</div>'
}
function renderTransferDrawer(page){
 const state=transferShopState(true),shown=state.groups.slice(0,TRANSFER_GROUPS_SHOWN),rest=state.groups.length-shown.length
 page.innerHTML=herbBackLink()+'<section class="usage-content"><h1>Ra phố thử chữ</h1>'+readingTabs(readingLevel,state.progress)+readingProgressSummary(state,readingLevel)+'<button class="primary" id="startreading" '+(shown.length?'':'disabled')+'>Bắt đầu nhóm ưu tiên</button>'
  +'<section class="activity-plan due-group-plan"><h2>Nhóm đọc'+(shown.length?' ('+state.groups.length+')':'')+'</h2>'+(shown.length?shown.map(transferGroupMarkup).join(''):state.pool.length?'<p>Đã luyện xong. Câu vừa làm sẽ nghỉ ít nhất một ngày.</p>':'<p>Chưa đủ thẻ đã học để ghép thành câu. Hãy học thêm từ rồi quay lại nhé.</p>')
  +(rest>0?'<p>Còn '+rest+' nhóm khác. Đọc xong một nhóm, danh sách sẽ xếp lại.</p>':'')+readingHelp()+transferPriorityHelpMarkup()+'</section>'
  +(state.pool.length&&!readingLevel?transferEntry(0):'')+'</section>'

 page.querySelectorAll("[data-difficulty]").forEach(b=>b.onclick=()=>{
  readingLevel=Number(b.dataset.difficulty)
  renderTransferDrawer(page)
  focusForKeyboard(page.querySelector('[data-difficulty][aria-pressed="true"]'))
 })
 const open=i=>{if(!gameStorage.fenced&&shown[i])openTransfer(0,false,shown[i].items)}
 const startReading=page.querySelector('#startreading')
 if(startReading)startReading.onclick=()=>open(0)
 page.querySelectorAll('[data-reading-group]').forEach(b=>b.onclick=()=>open(Number(b.dataset.readingGroup)))
}
// Wrap Han runs so :lang(zh) gives them the same hanzi face as the rest of the app.
function transferZh(text){return escapeText(String(text)).replace(/[\p{Script=Han}]+/gu,m=>'<span lang="zh-CN">'+m+'</span>')}
function transferPlan(pool,history,mode){
 const choices=pool.filter(d=>!mode||(mode==='Đọc câu mới'?d.fresh:d.mode===mode))
 const weak=new Map()
 for(const d of pool){
  const last=history[d.h]
  if(last&&!last.seenOnly&&(!weak.has(d.id)||last.at>weak.get(d.id).at))weak.set(d.id,last)
 }
 const rank=d=>{
  const prior=weak.get(d.id)
  if(!history[d.h])return prior&&(!prior.correct||prior.hints.length)?0:1
  return history[d.h].correct&&!history[d.h].hints.length?3:2
 }
 return variedReadingRun(choices.sort((a,b)=>rank(a)-rank(b)||(history[a.h]?.at||0)-(history[b.h]?.at||0))).slice(0,3)
}
function transferExposure(key,d){
 if(!key||key!==transferKey())return false
 const history=transferHistory(key)
 if(history[d.h])return true
 history[d.h]={at:Date.now(),hints:[],seenOnly:true}
 return transferWrite(history)
}
function transferSave(key,d,hints,correct,initial=false,fault=null,lookups=[],exercise=null){
 if(!key||key!==transferKey())return false
 const history=transferHistory(key),old=history[d.h]
 if(exercise)drillSave(key,exercise,d,correct,hints.length>0,fault,history)
 const source=history[d.reviewSource]
 if(source&&d.reviewSource!==d.h&&!source.retryAfter&&source.at<=Date.now()-864e5&&
    ['wrong','assisted','revealed'].includes(readingOutcome(source))){
  // Preserve the actual outcome and timestamp. Only postpone the source prompt.
  history[d.reviewSource]={...source,retryAfter:Date.now()+(correct&&!hints.length?3:1)*864e5}
 }
 const first=(!old||(old.seenOnly&&initial))&&d.fresh,assisted=hints.length>0,graded=!hints.includes('Phân tích')
 // 'lesson' = only the lesson was studied; otherwise the measured source that showed this pattern before the answer.
 const exposure=navigationData.patternSeen?.[d.id]?.via||'lesson'
 history[d.h]={at:Date.now(),correct,hints,exposure,lookups:[...lookups].filter(id=>d.keys.some(k=>k.key===id)),fault:!correct&&graded?fault:null,streak:correct&&!assisted?Math.min(4,(old?.streak||0)+Number(!old?.streak||Date.now()-old.at>=864e5)):0,first:old?.first||(first?{correct,hints,exposure}:null),
 attempts:(old?.attempts||0)+1,independent:(old?.independent||0)+Number(!assisted),
 assisted:(old?.assisted||0)+Number(assisted&&graded),solved:(old?.solved||0)+Number(correct&&!assisted)}
 return transferWrite(history)
}
function transferEvidence(card,profile){
 const history=transferHistory(transferKey())
 const bank=transferBank()
 const related=readingLevels.flatMap((_,i)=>readingPool(i,Infinity,bank)).filter(d=>d.keys.some(k=>k.key===cardId(card)))
 const stats=readingSummary(related,history)
 const context=profile?.rows.find(row=>row.skill==='context')
 if(context&&context.applicable&&!context.historyAmbiguous&&!context.historyConflict){
  const lookedUp=related.filter(d=>history[d.h]?.lookups?.includes(cardId(card))).length
  const count=related.length-stats.pending
  if(count){
   context.readingPractice={...stats,lookedUp}
   context.readingNote='Câu chứa từ này · Tự làm đúng '+stats.solo+'/'+count+(lookedUp?' · Tra từ '+lookedUp+' câu':'')
   if(context.status==='Chưa đủ dữ liệu')context.status='Đã gặp trong câu'
  }
 }
 const detail=stats.solo+stats.assisted+stats.wrong+stats.revealed?' · Câu chứa từ này: tự đúng '+stats.solo+', cần luyện '+(stats.assisted+stats.wrong+stats.revealed):''
 const observations=bank.filter(d=>d.keys.some(k=>k.key===cardId(card))).map(d=>history[d.h]?.first).filter(v=>v&&Array.isArray(v.hints)&&!v.hints.includes('Phân tích'))
 if(!observations.length)return detail?'Ra phố thử chữ'+detail:''
 const solo=observations.filter(v=>!v.hints.length)
 return 'Ra phố thử chữ · Câu mới có từ này · Tự đọc đúng '+(solo.length?solo.filter(v=>v.correct).length+'/'+solo.length:'chưa thử')+' · Có gợi ý '+(observations.length-solo.length)+detail
}
function transferEntry(lesson=0,short=false){
 const attr='type="button" data-transfer="'+lesson+'"'
 if(short)return '<button '+attr+' data-short>Ra phố thử chữ</button>'
 return '<button '+attr+'>Chọn kiểu đọc · Tối đa 3 câu</button>'
}
function transferActivityState(n){
 // Use the same level-specific scope as the reader (advanced levels require current lesson vocabulary).
 // Available levels must all be answered before marking the optional activity complete.
 let progress=[],solo=0
 const locked=lessonComplete(n)?null:ACTIVITY_DEFS.find(a=>!activityComplete(n,a.key))
 try{if(!locked){
  const bank=transferBank(),history=transferHistory(transferKey())
  progress=readingLevels.map((_,i)=>{const rows=transferLessonPool(n,i,readingPool(i,n,bank));solo+=readingSummary(rows,history).solo;return transferReadProgress(rows,history)})
 }}catch(error){console.warn('Reading entry unavailable',error)}
 const total=progress.reduce((sum,p)=>sum+p.total,0),read=progress.reduce((sum,p)=>sum+p.read,0)
 const open=!locked&&total>0,complete=open&&read===total
 const status=locked?'Chưa mở':read?'Đã làm '+read+'/'+total:total+' câu'
 const note=locked?'Mở sau khi hoàn thành '+locked.name:read?'Luyện đọc, nghe và ráp câu theo ngữ cảnh. Tự làm đúng '+solo+'/'+read+' câu đã trả lời':total?'Luyện đọc, nghe và ráp câu theo ngữ cảnh.':'Chưa có câu đọc phù hợp với từ đã học'
 return {open,complete,status,note,progress,marker:complete?'✓':String(ACTIVITY_DEFS.length+1).padStart(2,'0')}
}
function transferActivity(n){
 const {open,complete,status,note,marker,progress}=transferActivityState(n)
 return '<button type="button" class="activity-row" data-complete="'+complete+'" data-transfer="'+n+'" '+(open?'':'disabled')+'><span class="activity-marker '+(complete?'done':'')+'">'+marker+'</span><span class="activity-copy"><span class="activity-heading"><b>Ra phố thử chữ</b><span class="activity-meta">'+status+'</span></span><small>'+note+'</small><small data-reading-progress '+(progress.length?'':'hidden')+'>'+transferLevelProgressText(progress)+'</small></span></button>'
}
function refreshTransferActivity(n){
 // Keep the original button, keyboard focus, open lesson disclosures and scroll.
 const row=document.querySelector('#lessonpage .activity-row[data-transfer="'+n+'"]')
 if(!row)return
 const {open,complete,status,note,marker,progress}=transferActivityState(n)
 row.disabled=!open
 row.dataset.complete=String(complete)
 const icon=row.querySelector('.activity-marker')
 if(icon){icon.textContent=marker;icon.classList.toggle('done',complete)}
 const meta=row.querySelector('.activity-meta')
 if(meta)meta.textContent=status
 const hint=row.querySelector('.activity-copy small')
 if(hint)hint.textContent=note
 const levels=row.querySelector('[data-reading-progress]')
 if(levels){levels.hidden=!progress.length;levels.textContent=transferLevelProgressText(progress)}
}
document.addEventListener('click',event=>{
 const b=event.target.closest?.('[data-transfer]')
 if(!b||b.disabled||gameStorage.fenced)return
 const lesson=Number(b.dataset.transfer)
 if(lesson)openLessonReading(lesson);else openTransfer(0,b.hasAttribute('data-short'))
})
// Keep all eligible texts for progress. Select one per structure when the reader opens.
function transferLessonPool(n,level=0,pool=readingPool(level,n)){
 const own=pool.filter(d=>d.lesson===n)
 return level||own.length?own:pool
}
function transferLessonRun(n){
 return lessonReadingRun(transferLessonPool(n),transferHistory(transferKey()))
}
function lessonReadingRun(pool,history){
 const pending=pool.filter(d=>!history[d.h]?.correct||history[d.h].seenOnly)
 const candidates=pending.length?pending:pool
 return variedReadingRun(transferGroups(candidates,history).flatMap(g=>g.items))
}
// Presentation only: answer modes represent observed support, not a memory score.
// Use the existing skill-heading/progress component; never grade viewed solutions.
function transferResultHTML(answers,total,saved){
 const fresh=answers.filter(a=>a.newText),other=answers.filter(a=>!a.newText);
 const skipped=Math.max(0,total-answers.length);
 const revisit=answers.filter(a=>!a.correct||a.mode!=='Tự đọc');
 const independent=answers.filter(a=>a.correct&&a.mode==='Tự đọc');
 const rowsHTML=items=>items.map(a=>'<p><span lang="zh-CN">'+escapeText(a.h)+'</span> '+
  (a.mode==='Đã xem lời giải'?'· Không tính điểm':a.correct?'✓ · Đúng':'× · Sai')+' · '+escapeText(a.mode)+'</p>').join('');
 const groups=(items)=>['Tự đọc','Có gợi ý','Đã xem lời giải'].map(mode=>{
  const rows=items.filter(a=>a.mode===mode);
  if(!rows.length)return '';
  const scored=mode!=='Đã xem lời giải',right=rows.filter(a=>a.correct).length;
  return '<div class="memory-skill"><div class="memory-skill-heading"><b>'+mode+'</b><span>'+(scored?right+'/'+rows.length+' đúng':rows.length+' câu · Không tính điểm')+'</span></div>'+
   (scored?'<progress max="'+rows.length+'" value="'+right+'" aria-label="'+mode+': '+right+' trên '+rows.length+' câu đúng"></progress>':'')+'</div>';
 }).join('');
 return '<p role="status">Đã trả lời '+answers.length+'/'+total+' câu'+(skipped?' · Bỏ qua '+skipped:'')+'</p>'+
  (answers.length?'<p>Tự đọc đúng <b>'+independent.length+'</b> câu</p>':'')+
  (revisit.length?readingResult('Nên xem lại ('+revisit.length+')',rowsHTML(revisit)):'')+
  (independent.length?readingResult('Câu tự đọc đúng ('+independent.length+')',rowsHTML(independent)):'')+
  (answers.length?readingResult('Kết quả theo cách đọc',
    (fresh.length?'<h3>Câu mới chưa gặp</h3>'+groups(fresh):'')+
    (other.length?'<h3>Các câu còn lại</h3>'+groups(other):'')):'')+
  (saved?'<small>Lịch sử đọc được lưu cùng tiến trình học.</small>':'<p role="alert" data-reading-save>Có kết quả chưa lưu được trên máy.</p>');
}
// Freeze the eligible lesson once. A skipped question stays unread for next time,
// but neither skips nor mistakes can reinsert a question into the current session.
function openLessonReading(lesson){
 const history=transferHistory(transferKey()),bank=transferBank()
 const levels=readingLevels.map((_,i)=>transferLessonPool(lesson,i,readingPool(i,lesson,bank)))
 const pending=levels.map(rows=>rows.filter(d=>!history[d.h]||history[d.h].seenOnly))
 const plans=(pending.some(rows=>rows.length)?pending:levels).map((rows,level)=>({
  level,rows:transferGroups(rows,history).flatMap(g=>g.items)
 })).filter(plan=>plan.rows.length)
 if(plans.length)openTransfer(lesson,false,plans[0].rows,plans)
}
const readingDrills={listen:'Nghe hiểu',order:'Sắp xếp câu',fill:'Điền từ',reply:'Phản hồi hội thoại'}
function readingExercise(d,level,index,history){
 if(d.target||d.reviewSource)return null
 const turn=(history[d.h]?.attempts||0)+index
 if(drillSpec('reply',d)&&!(history[drillKey('reply',d)]?.correct))return 'reply'
 if(turn%2===0)return null
 const kinds=[['listen','fill','order'],['fill','order','listen'],['order','listen','fill']][level]
 const offset=Math.floor(turn/2)%3
 return [...kinds.slice(offset),...kinds.slice(0,offset)].find(k=>drillSpec(k,d))||null
}
function drillKey(kind,d){return 'practice/'+kind+'/'+d.h}
// Fixed context stays visible. Only reviewed sequences of whole chips earn credit.
const replyFrames=new Map([
 ["你是老师？我是学生。", ["", "", ["我", "是", "学生"], ["是", "学生"], "老师", "role", "Chọn vai trò của người trả lời."]],
 ["这是谁的姐姐？她是我的姐姐。", ["", "", ["她", "是", "我的", "姐姐"], ["是", "我的", "姐姐"], "谁的", "owner", "Đổi từ hỏi sở hữu thành của tôi."]],
 ["你有几个孩子？有两个女儿。", ["", "", ["有", "两个", "女儿"], ["我", "有", "两个", "女儿"], "几个", "quantity", "Thay từ hỏi bằng số lượng cụ thể."]],
 ["你会做饺子吗？我不会。", ["", "", ["我", "不", "会"], ["不", "会"], "吗", "negation", "Đặt từ phủ định trước động từ chỉ khả năng."]],
 ["你想买什么？我想买牛奶。", ["", "", ["我", "想买", "牛奶"], ["想买", "牛奶"], "什么", "object", "Đặt món muốn mua sau 想买."]],
 ["我们几点见？下午三点见吧！", ["", "", ["下午", "三点", "见吧"], ["我们", "下午", "三点", "见吧"], "几点", "time", "Nêu buổi rồi đến giờ, sau đó mới đề nghị gặp."]],
 ["你在哪儿？我在书店。", ["", "", ["我", "在", "书店"], ["在", "书店"], "哪儿", "place", "Đặt địa điểm sau 在."]],
 ["桌子上有几本书？有三本书。", ["", "", ["有", "三本", "书"], ["桌子上", "有", "三本", "书"], "几本", "quantity", "Số lượng đi với 本 trước danh từ."]],
 ["那本书在哪儿？在椅子上。", ["", "", ["在", "椅子", "上"], ["那本书", "在", "椅子", "上"], "哪儿", "place", "Đặt vật làm mốc giữa 在 và từ chỉ phương vị."]],
 ["你正在做什么？我正在看电视。", ["", "", ["我", "正在", "看电视"], ["正在", "看电视"], "做什么", "action", "Đặt 正在 trước hành động."]],
 ["你想喝什么？请给我一杯茶。", ["", "", ["请", "给我", "一杯", "茶"], ["给我", "一杯", "茶"], "什么", "object", "Sau lời yêu cầu là số lượng và đồ uống."]],
 ["你觉得北京好玩儿吗？很好玩儿！", ["", "", ["很", "好玩儿"], ["北京", "很", "好玩儿"], "吗", "state", "Trả lời bằng mức độ và nhận xét về địa điểm."]],
 ["你想喝什么？我不喝茶，请给我两杯水。", ["我不喝茶，", "", ["请", "给我", "两杯", "水"], ["给我", "两杯", "水"], "茶", "object", "Chọn đồ uống khác với món vừa từ chối."]],
 ["你是医生吗？我不是医生，我姐姐是医生。", ["我不是医生，", "", ["我姐姐", "是", "医生"], ["我的姐姐", "是", "医生"], "不是", "negation", "Vế sau khẳng định nghề của chị."]],
 ["你有三本书吗？有两本书，没有三本书。", ["", "，没有三本书", ["有", "两本", "书"], ["我", "有", "两本", "书"], "三本", "quantity", "Vế đầu nói số sách thực có."]],
 ["她是哪国人？她是我的老师，也是中国人。", ["她是我的老师，", "", ["也", "是", "中国人"], ["她", "也", "是", "中国人"], "哪国人", "relation", "Thêm quốc tịch sau 也是."]],
 ["你会做面条儿吗？我不会，也不会做饺子。", ["我不会，", "", ["也", "不会", "做饺子"], ["我", "也", "不会", "做饺子"], "会", "negation", "Vế sau thêm một món cũng không biết làm."]],
 ["你在家看电视吗？我没看电视，我在家读书。", ["我没看电视，", "", ["我", "在家", "读书"], ["在家", "读书"], "看电视", "action", "Nơi chốn đứng trước hoạt động thực sự đang làm."]],
 ["这件衣服多少钱？这件很贵，不想买这件。", ["这件很贵，", "", ["不", "想买", "这件"], ["我", "不", "想买", "这件"], "很贵", "negation", "Phủ định ý muốn mua, rồi nêu món đồ."]],
 ["你弟弟是大学生吗？他不是，他在医院工作。", ["他不是，", "", ["他", "在医院", "工作"], ["在医院", "工作"], "大学生", "place", "Đặt nơi làm việc trước hành động."]],
 ["您要喝茶吗？我不喝茶，请给我一杯水。", ["我不喝茶，", "", ["请", "给我", "一杯", "水"], ["给我", "一杯", "水"], "茶", "object", "Chọn đồ uống sau lời từ chối trà."]]
])
function replyParts(d){
 const row=replyFrames.get(d.h)
 if(!row)return null
 const [before,after,main,variant,foil,goal,tip]=row
 const paths=[main,variant]
 const chips=[...new Set([...main,...variant,foil])]
 return {before,after,paths,chips,foil,goal,tip}
}
function checkReply(r,parts){
 if(r.paths.some(path=>path.length===parts.length&&path.every((w,i)=>w===parts[i])))return null
 if(parts.includes(r.foil))return {fault:r.goal,note:r.tip}
 if(r.paths.some(path=>parts.every((w,i)=>path[i]===w)))return {fault:'incomplete',note:'Còn thiếu một phần của lời đáp.'}
 return {fault:'order',note:'Kiểm tra thứ tự các cụm. '+r.tip}
}
function drillSpec(kind,d){
 if(d.target)return null
 const words=d.t.filter(t=>t[1]).map(t=>t[0])
 if(kind==='listen')return {prompt:d.q,answer:d.a[0],choices:d.typed?null:d.a,accepted:d.typed?readingAccepted(d):null}
 if(kind==='order'){
  if(words.length<3||words.length>10||new Set(words).size<2)return null
  return {prompt:'Xếp theo đúng lời đọc · '+d.m,answer:words.join(''),words}
 }
 if(kind==='fill'){
  const w=words.find(w=>w===d.a[0]&&words.filter(x=>x===w).length===1)||
   words.find(w=>w.length>1&&words.filter(x=>x===w).length===1)
  if(!w||words.length<2)return null
  return {prompt:d.m,text:d.t.map(t=>t[0]===w?'＿＿':t[0]).join(''),answer:w}
 }
 if(kind==='reply'){
  const pair=d.h.match(/^([^。！？]+？)([^。！？]+[。！])$/u)
  if(!pair||pair[2].length>13)return null
  const reply=replyParts(d)
  if(!reply)return null
  return {text:pair[1],prompt:'Ráp lời đáp · '+d.m,answer:pair[2],reply,
   accepted:reply.paths.map(path=>reply.before+path.join('')+reply.after)}
 }
 return null
}
function drillNorm(v){return String(v).normalize('NFKC').replace(/[。！？，、,.!?\s]/gu,'')}
function drillCorrect(spec,value){
 return (spec.accepted||[spec.answer]).some(a=>drillNorm(a)===drillNorm(value))
}
function drillSave(key,kind,d,correct,help,fault=null,pending=null){
 if(!key||key!==transferKey()||gameStorage.fenced)return false
 const history=pending||transferHistory(key),id=drillKey(kind,d)
 history[id]={at:Date.now(),correct,...(fault?{fault}:{}),hints:help?['Gợi ý']:[],attempts:(history[id]?.attempts||0)+1}
 if(pending)return true
 return transferWrite(history)
}
function openTransfer(lesson,short,items=null,plans=null){
 let level=plans?.[0]?.level??(lesson?0:readingLevel)
 let skipped=0
 const key=transferKey(),origin=location.hash||'#learn'
 let pool=readingPool(level,lesson||Infinity).sort((a,b)=>Number(b.lesson===lesson)-Number(a.lesson===lesson))
 const panel=document.createElement('dialog')
 panel.id='transfer-reader'
 panel.setAttribute?.('aria-labelledby','transfer-reader-title')
 document.body.append(panel)
 let batch=[],index=0,state,answers=[],saved=true,history=transferHistory(key),boundedEasy=false
 // Retry only persistence of the current snapshot. Never grade an answer twice.
 function retryReading(){
  if(!key||key!==transferKey()||gameStorage.fenced)return false
  return transferWrite(transferHistory(key))
 }
 const exit=()=>{
  if(!saved&&!gameStorage.fenced&&key&&key===transferKey()){
   saved=retryReading()
   if(!saved){saveWarning();return}
  }
  panel.close()
 }
 panel.oncancel=e=>{if(!saved){e.preventDefault();exit()}}
 function saveWarning(){
  const feedback=panel.querySelector('.feedback')
  feedback.textContent=panel.querySelector('[data-reading-save]')?'Giữ màn hình này và thử lưu lại.':'Chưa lưu được kết quả. Giữ màn hình này và thử lưu lại.'
  if(panel.querySelector('[data-retry-reading]'))return
  const retry=button('Thử lưu lại',()=>{
   if(!retryReading())return
   saved=true
   retry.remove()
   if(state===null)button('Xong',exit,panel.querySelector('.popup-actions')).className='primary'
   feedback.textContent='Đã lưu trên máy.'
   const note=panel.querySelector('[data-reading-save]')
   if(note)note.remove?.()
  },panel.querySelector('.popup-actions'))
  retry.setAttribute('data-retry-reading','')
  retry.className='primary transfer-skip'
 }
 const route=()=>exit()
 window.addEventListener('hashchange',route)
 panel.onclose=()=>{
  window.removeEventListener('hashchange',route);stopSpeech();panel.remove()
  if(gameStorage.fenced||(location.hash||'#learn')!==origin)return
  if(reviewDrawerKey()==='reading'){
   rememberRouteScroll();renderReview('reading');restoreRouteScroll(origin)
   focusForKeyboard(document.querySelector('#startreading'))
  }else if(lesson&&origin==='#lesson/'+lesson)refreshTransferActivity(lesson)
 }
 function frame(title,html){
  panel.innerHTML='<header><b id="transfer-reader-title" tabindex="-1" autofocus>'+title+'</b></header><div class="popup-scroll">'+html+'</div><footer class="popup-actions"><button type="button" data-exit aria-label="Đóng">✕</button><div class="feedback" role="status" aria-live="polite"></div></footer>'
  panel.querySelector('[data-exit]').onclick=exit
  panel.scrollTop=0
  if(panel.open)focusForKeyboard(panel.querySelector('#transfer-reader-title'))
 }
 function button(label,fn,root=panel.querySelector('.popup-scroll')){
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.onclick=event=>{
   if(b.isConnected===false)return
   fn(event)
  }
  if(/\p{Script=Han}/u.test(label)){if(/^[\p{Script=Han}\p{P}\p{S}\s\d]+$/u.test(label))b.lang='zh-CN';else b.innerHTML=transferZh(label)}
  root.append(b);return b
 }
 function advance(){
  stopSpeech();state=null
  if(key!==transferKey()||gameStorage.fenced){exit();return}
  if(++index<batch.length)return read()
  if(plans?.length>1){
   plans.shift()
   level=plans[0].level
   batch=plans[0].rows
   index=0
   return read()
  }
  report()
 }
 function levelTabs(){
  const bank=transferBank()
  return readingTabs(level,readingLevels.map((_,i)=>{
   const rows=readingPool(i,lesson||Infinity,bank)
   return transferReadProgress(lesson?transferLessonPool(lesson,i,rows):rows,history)
  }))
 }
 function chooseLevel(){
  panel.querySelectorAll?.('[data-difficulty]').forEach(b=>b.onclick=()=>{
   if(b.isConnected===false||state?.done||gameStorage.fenced)return
   const next=Number(b.dataset.difficulty)
   if(level===next||b.disabled)return
   if(plans){
    const pos=plans.findIndex(p=>p.level===next)
    if(pos<1||state?.done)return
    stopSpeech();state=null
    plans.unshift(...plans.splice(pos,1))
    level=next;batch=plans[0].rows;index=0
    return read()
   }
   stopSpeech();state=null;level=next
   if(!lesson)readingLevel=level
   pool=readingPool(level,lesson||Infinity)
   if(lesson)pool=transferLessonPool(lesson,level,pool)
   if(!pool.length)return menu()
   start(lesson?lessonReadingRun(pool,history):transferGroups(pool,history)[0].items)
  })
 }
 function menu(){
  frame('Ra phố thử chữ',levelTabs()+readingHelp()+(pool.length?'<p>Chọn kiểu đọc · Tối đa 3 câu mỗi lượt</p>':'<p>Chưa đủ thẻ đã học để ghép thành câu ở đây. Hãy học thêm từ rồi quay lại nhé.</p>'))
  chooseLevel()
  for(const mode of ['Đọc câu mới','Đọc ngoài đời','Đoán chữ lạ']){
   const options=transferPlan(pool,history,mode)
   if(options.length){
    const b=button(mode,()=>start(options,true)),note=document.createElement('small')
    const unread=pool.filter(d=>(mode==='Đọc câu mới'?d.fresh:d.mode===mode)&&(!history[d.h]||history[d.h].seenOnly)).length
    b.className='transfer-mode'
    note.textContent=unread?unread+' câu chưa đọc':'Đã làm hết, lượt này ôn lại câu cũ'
    b.append(note)
   }
   else if(!level&&pool.length&&mode==='Đoán chữ lạ'){
    const info=document.createElement('small')
    info.textContent='Đoán chữ lạ · Chưa có câu chỉ chứa một từ chưa học.'
    panel.querySelector('.popup-scroll').append(info)
   }
  }
 }
 function start(items,limitEasy=false){
  batch=items;index=0;answers=[];boundedEasy=limitEasy
  if(!items.length)return menu()
  gameTone('opening')
  read()
 }
 function read(){
  const d=batch[index]
  const kind=key&&!short&&readingExercise(d,level,index,history)
  if(kind)return practice(kind,d,!!history[d.h])
  const current=state={hints:new Set(),lookups:new Set(),done:false}
  const used=label=>{
   if(current.done)return
   current.hints.add(label)
   const feedback=panel.querySelector('.feedback')
   if(feedback&&!feedback.children.length)feedback.textContent=current.hints.has('Phân tích')?'Đã xem lời giải · Không tính điểm':'Đang dùng gợi ý'
  }
  const prior=!!history[d.h]
  if(!transferExposure(key,d))saved=false
  history=transferHistory(key)
  frame((index+1)+' / '+batch.length+' · '+d.scene,(index===0&&(lesson||!items)?levelTabs():'')+'<small>'+readingLevels[level]+' · '+d.kind+(level?'':navigationData.patternSeen?.[d.id]?' · Mẫu đã gặp':' · Mẫu chưa gặp trực tiếp')+(prior?' · Đọc lại':'')+'</small><section class="transfer-text" lang="zh-CN" data-scene="'+d.scene+'">'+readingDialogue(d)+'</section><div class="tools"></div><div class="tips"></div><div class="analysis"></div><h3>'+transferZh(d.q)+'</h3><div class="options"></div>')
  chooseLevel()
  if(plans)panel.querySelectorAll?.('[data-difficulty]').forEach(b=>{
   b.disabled=!plans.some(p=>p.level===Number(b.dataset.difficulty))
  })
  const at=x=>panel.querySelector('.'+x),tools=at('tools'),tips=at('tips'),detail=at('analysis'),result=at('feedback')
  const words=d.t.filter(x=>x[1])
  function analyse(){
   used('Phân tích')
   detail.innerHTML=readingAnalysis(d)
  }
  button('Gợi ý',()=>{
   tips.replaceChildren()
   const field=document.createElement('p')
   const show=(w,rest)=>{field.replaceChildren();const zh=document.createElement('span');zh.lang='zh-CN';zh.textContent=w;field.append(zh,rest?' · '+rest:' ')}
   for(const token of words){const [w]=token;button(w,()=>{
    used('Pinyin');used('Nghĩa')
     if(!current.done){const matches=d.keys.filter(k=>k.w===w);if(matches.length===1)current.lookups.add(matches[0].key)}
    const [pinyin,,meaning]=readingGloss(d,token)
    show(w,pinyin+' · '+meaning)
   },tips)}
   if(d.target)button('Thành phần',()=>{used('Thành phần');field.innerHTML=transferZh(d.clue)},tips)
   tips.append(field)
  },tools)
  const audio=button('Nghe',()=>{
   const previous=current.hints.has('Nghe')
   used('Nghe')
   speak(d.h,audio,null,reason=>{
    if(!previous&&reason==='muted'&&!current.done){
     current.hints.delete('Nghe')
     tips.textContent='Âm lượng giọng đọc đang tắt.'
    }
   })
  },tools)
  button('Phân tích',analyse,tools)
  function submit(k,selected=d.a[k]){
   if(state!==current||current.done)return
   if(key!==transferKey()||gameStorage.fenced){exit();return}
   current.done=true
   for(const b of at('options').children)b.disabled=true
   const hints=[...current.hints],correct=k===0
   const mode=hints.includes('Phân tích')?'Đã xem lời giải':hints.length?'Có gợi ý':'Tự đọc'
   // Answer feedback is independent of grading. End the in-flight reading
   // before playing the cue, since the mixer suppresses effects during speech.
   if(activeSpeech&&progress.sound!==false&&mixerLevels.effects>0)stopSpeech()
   gameTone(correct?'right':'wrong')
   answers.push({h:d.h,mode,correct,newText:d.fresh&&!prior})
   const fault=!correct&&mode!=='Đã xem lời giải'?readingError(d,selected):null
   if(!transferSave(key,d,hints,correct,!prior,fault,current.lookups))saved=false
   history=transferHistory(key)
   const verdict=mode==='Đã xem lời giải'?'neutral':correct?'right':'wrong'
   result.innerHTML='<strong class="answer-verdict '+verdict+'">'+(verdict==='neutral'?'Đã xem lời giải':correct?'✓ Đúng':'✕ Sai')+'</strong><small>'+transferZh(verdict==='neutral'?'Không tính điểm':correct?mode:'Đã chọn: '+selected+' · Đáp án đúng: '+(d.typed?d.accepted[0]:d.a[0]))+'</small>'
   analyse()
   const reason=fault&&d.typed?shortAnswerFeedback(d,selected):''
   if(reason)detail.innerHTML='<p>'+transferZh(reason)+'</p>'+detail.innerHTML
   else if(readingLabels[fault])detail.innerHTML='<b>Ôn lại · '+readingLabels[fault]+'</b>'+detail.innerHTML
   panel.querySelector('.transfer-skip').hidden=true
   const next=button(index+1===batch.length&&!(plans?.length>1)?'Kết quả':'Tiếp tục',()=>{
    if(state!==current)return
    advance()
   },result)
   next.className='primary';focusForKeyboard(next);next.scrollIntoView?.({block:'nearest'})
   // A frozen lesson/shop group must keep every scheduled sentence. A variant
   // already in its unplayed suffix can move forward; only the short easy
   // chooser may substitute a new sentence under its existing three-item cap.
   const shortEasy=boundedEasy&&!level
   const samePattern=x=>x.fresh&&x.id===d.id&&!batch.slice(0,index+1).some(a=>a.h===x.h)
   const variant=!plans&&batch.slice(index+1).find(samePattern)||(shortEasy?pool.find(samePattern):null)
   if(d.fresh&&variant&&index<2){
    const label=({'4/grammar-1-1':'Đổi người thân','7/text-2-2':'Đổi giờ học','6/grammar-2-2':'Đổi điểm đến','6/grammar-1-1':'Đổi món','7/text-3-1':'Đổi giờ tan làm','3/grammar-1-1':'Đổi người nói'})[d.id]
    if(label)button(label,()=>{
     if(state!==current)return
     stopSpeech();batch=batch.filter((x,j)=>j<=index||x.h!==variant.h)
     batch.splice(index+1,0,variant);if(shortEasy&&batch.length>3)batch.length=3;index++;read()
    },result)
   }
  }
  const options=at('options')
  if(d.typed){
   const input=document.createElement('input')
   input.placeholder=d.accepted.some(a=>/^[0-9]+$/.test(a))?'Nhập số':'Gõ chữ Hán'
   input.autocomplete='off';input.setAttribute?.('aria-label',d.q)
   options.append(input)
   const normalize=v=>v.normalize('NFKC').replace(/[。！？，、,.!?\s]/gu,'')
   const check=button('Kiểm tra',()=>{
    const value=normalize(input.value)
    if(value)submit(readingAccepted(d).includes(value)?0:1,input.value)
   },options)
   check.disabled=true
   input.oninput=()=>{check.disabled=current.done||!normalize(input.value)}
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();check.click()}}
  }else{
   const order=d.a.map((_,i)=>i)
   for(let i=order.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[order[i],order[j]]=[order[j],order[i]]
   }
   for(const k of order)button(d.a[k],()=>submit(k),options)
  }
  button('Bỏ qua',()=>{
   if(current.done||state!==current)return
   skipped++
   advance()
  },panel.querySelector('.popup-actions')).className='transfer-skip'
 }
 function report(){
  const total=plans?answers.length+skipped:batch.length
  gameTone(scoreCue(answers.filter(a=>a.correct&&a.mode==='Tự đọc').length,total))
  frame('Kết quả đọc',transferResultHTML(answers,total,saved))
  if(!saved&&key&&key===transferKey()){
   saveWarning()
   return
  }
  if(!short&&!items&&!level)button('Chọn kiểu đọc',menu,panel.querySelector('.popup-actions'))
  button('Xong',exit,panel.querySelector('.popup-actions')).className='primary'
 }
 function practice(kind,d,prior){
   const spec=drillSpec(kind,d),token=state={},listening=kind==='listen'
   function record(correct,help,fault=null){
    answers.push({h:d.h,mode:help?'Có gợi ý':'Tự đọc',correct,newText:d.fresh&&!prior})
    if(!transferSave(key,d,help?['Gợi ý']:[],correct,!prior,fault,[],kind))saved=false
    history=transferHistory(key)
   }
   let done=false,help=false,heard=false,firstFault=null
   const live=()=>state===token&&!done&&key===transferKey()&&!gameStorage.fenced
   frame((index+1)+' / '+batch.length+' · '+readingDrills[kind],
    (index===0&&(lesson||!items)?levelTabs():'')+'<small>'+readingLevels[level]+' · '+readingDrills[kind]+'</small>'+
    (listening?'':'<section class="transfer-text" lang="zh-CN">'+escapeText(spec.text||'')+'</section>')+'<div class="tools"></div><div class="tips" role="status"></div><h3>'+transferZh(spec.prompt)+'</h3><div class="options"></div><div class="analysis"></div>')
   chooseLevel()
   if(plans)panel.querySelectorAll?.('[data-difficulty]').forEach(b=>{b.disabled=!plans.some(p=>p.level===Number(b.dataset.difficulty))})
   const area=x=>panel.querySelector('.'+x),tools=area('tools'),options=area('options'),tips=area('tips'),feedback=area('feedback')
   function hint(){
    if(!live())return
    help=true
    if(!feedback.children.length)feedback.textContent='Đang dùng gợi ý'
    if(spec.reply){tips.innerHTML=transferZh(spec.reply.tip);return}
    tips.innerHTML=transferZh(listening?d.h:kind==='fill'?d.lex[spec.answer][0]:kind==='order'?d.h:spec.words.map(w=>d.lex[w][0]).join(' '))
   }
   if(listening||kind==='order'){
    const audio=button('Nghe',()=>{
     if(!live())return
     speak(d.h,audio,()=>{if(live()){heard=true;if(!help)tips.textContent=''}},reason=>{
      if(live()&&!help)tips.textContent=reason==='muted'?'Giọng đọc đang tắt. Bật âm hoặc xem chữ.':'Thử nghe lại hoặc xem chữ.'
     })
    },tools)
   }
   button(listening||kind==='order'?'Xem chữ':'Gợi ý',hint,tools)
   const skip=button('Bỏ qua',()=>{if(live()){if(!firstFault)skipped++;advance()}},panel.querySelector('.popup-actions'))
   skip.className='transfer-skip'
   function answer(value){
    if(!live()||!drillNorm(value))return
    if((listening||kind==='order')&&!heard&&!help){tips.textContent='Nghe hết câu hoặc chọn Xem chữ.';return}
    done=true;stopSpeech();skip.hidden=true
    for(const el of [...options.children,...tools.children])el.disabled=true
    const ok=drillCorrect(spec,value)
    if(!firstFault)record(ok,help)
    gameTone(ok?'right':'wrong')
    feedback.innerHTML='<strong class="answer-verdict '+(ok?'right':'wrong')+'">'+(ok?(firstFault?'✓ Đã sửa đúng':help?'✓ Đúng có gợi ý':'✓ Đúng'):'✕ Sai')+'</strong>'
    const reason=!ok&&listening&&d.typed?shortAnswerFeedback(d,value):''
    area('analysis').innerHTML='<p>'+transferZh(ok?'Đáp án · '+(spec.reply?value:spec.answer):'Đã trả lời · '+value+' · Đáp án · '+spec.answer)+'</p>'+(reason?'<p>'+transferZh(reason)+'</p>':'')+readingAnalysis(d)
    const next=button(index+1===batch.length&&!(plans?.length>1)?'Kết quả':'Tiếp tục',()=>{if(state===token)advance()},feedback)
    next.className='primary';focusForKeyboard(next)
   }
   function shuffled(values){
    const out=values.slice()
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
    if((kind==='order'||kind==='reply')&&out.every((x,i)=>x===values[i]))out.push(out.shift())
    return out
   }
   if(spec.reply){
    const r=spec.reply,chosen=[],display=document.createElement('div')
    display.className='transfer-text';display.lang='zh-CN';display.setAttribute('aria-live','polite')
    options.before(display)
    const refresh=()=>{
     display.textContent=r.before+(chosen.map(c=>c.word).join('')||'＿＿')+r.after
     check.disabled=undo.disabled=!chosen.length
    }
    for(const word of shuffled(r.chips)){
     const b=button(word,()=>{if(live()&&!b.disabled){chosen.push({word,b});b.disabled=true;refresh()}},options)
    }
    const undo=button('Hoàn tác',()=>{if(live()&&chosen.length){chosen.pop().b.disabled=false;refresh()}},options)
    const check=button('Kiểm tra',()=>{
     if(!live()||!chosen.length)return
     const parts=chosen.map(c=>c.word),error=checkReply(r,parts)
     if(error&&!firstFault){
      firstFault=error.fault
      record(false,help,firstFault)
      gameTone('wrong')
      tips.innerHTML='<strong>Thử lại</strong> · '+transferZh(error.note)
      for(const c of chosen)c.b.disabled=false
      chosen.length=0;refresh();return
     }
     tips.textContent=''
     answer(r.before+parts.join('')+r.after)
    },feedback)
    check.className='primary';refresh()
   }else if(kind==='order'){
    const selected=[],display=area('transfer-text')
    const refresh=()=>{display.textContent=selected.map(x=>x.word).join('')||'…';check.disabled=selected.length!==spec.words.length;undo.disabled=!selected.length}
    for(const word of shuffled(spec.words)){
     const b=button(word,()=>{if(live()&&!b.disabled){selected.push({word,b});b.disabled=true;refresh()}},options)
    }
    const undo=button('Hoàn tác',()=>{if(live()&&selected.length){selected.pop().b.disabled=false;refresh()}},options)
    const check=button('Kiểm tra',()=>answer(selected.map(x=>x.word).join('')),feedback);check.className='primary'
    refresh()
   }else if(spec.choices){
    for(const v of shuffled(spec.choices))button(v,()=>answer(v),options)
   }else{
    const input=document.createElement('input')
    input.autocomplete='off';input.placeholder=spec.accepted?.some(x=>/^\d+$/.test(x))?'Nhập số':'Gõ chữ Hán'
    input.setAttribute('aria-label',spec.prompt);options.append(input)
    const check=button('Kiểm tra',()=>answer(input.value),feedback);check.className='primary'
    check.disabled=true;input.oninput=()=>check.disabled=done||!drillNorm(input.value)
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();check.click()}}
   }
 }
 if(level&&!items&&pool.length)start(transferGroups(pool,history)[0].items);else if(items)start(items);else if(short)start(transferPlan(pool,history,'Đọc câu mới'),true);else menu()
 panel.showModal()
}
function renderTransferFinish(finishedLesson,lesson){
 document.querySelector('#transfer-finish')?.remove?.()
 if(!finishedLesson)return
 try{
  if(!readingPool(0,lesson).some(d=>d.fresh))return
  $('#nextstage').insertAdjacentHTML?.('afterend',transferEntry(lesson,true).replace('<button ','<button id="transfer-finish" '))
 }catch(error){
  // Reading is optional. Never interrupt the original finish/continue handlers.
  console.warn('Reading entry unavailable',error)
 }
}

document.addEventListener('click', event=>{
 const button=event.target.closest?.('button.sentence-toggle');
 if(button)toggleSentenceStructure(button);
});
