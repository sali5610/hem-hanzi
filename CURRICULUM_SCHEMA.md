# Gói giáo trình v1

JSON UTF-8, mẫu cấu trúc trong tests/curriculum.mjs. Đây là dữ liệu trung gian trước khi tích hợp. Không nạp trực tiếp vào trang học.

- version = 1, course = hsk2, hsk3… theo thứ tự, source ghi tên sách và ấn bản, lessons là danh sách bài theo sách. Một gói mỗi cấp. Nếu đổi ấn bản phải lập bảng ánh xạ trước khi tái sử dụng ID.
- Bài có number từ 1 liên tục, title tiếng Trung, name tiếng Việt, pinyin, pages và pdfPages dạng chuỗi. ID đầu ra dạng hsk2/1. Không đổi số bài đã phát hành.
- cards chỉ chứa thẻ mới. targets liệt kê khóa của cả thẻ mới lẫn thẻ cũ cần luyện. Tra HSK 1 qua senseId || h. Một thẻ dùng ở nhiều bài chỉ khai báo một lần.
- Thẻ mới cần senseId ổn định toàn kho, h, traditional, p, m, pos, category, kind (character hoặc word), example chứa h, translation, mnemonic, audio, image. Đường dẫn tương đối từ public. bg lấy từ bảng màu HSK 1. category thuộc time, people, verb, noun, number, measure, adjective, grammar. Ghi từ loại thật ở pos rồi phân nhóm theo ngữ cảnh.
- review gồm recognition, pinyin, context. Mỗi mục có prompt, answer, options (chuỗi, ít nhất hai đáp án phân biệt). Pinyin dùng dấu thanh, giữ nguyên âm tiết kể cả ü.
- practice gồm easy, medium, hard. Mỗi mức là mảng câu có text, pinyin, translation, structure (mẫu ngữ pháp chuẩn hóa), tokens (chuỗi khóa theo thứ tự đọc, cho phép lặp), keys (các mục tiêu được luyện trong câu). Mọi mục tiêu xuất hiện ít nhất một lần. Dấu câu nằm trong text.
- Đầu ra gồm version, lessons (cards chuyển thành khóa) và cards mới kèm lesson, bg. Không ghi vào ứng dụng hay kho tiến trình.

## Runtime
npm run prepare:curriculum nhúng JSON đã kiểm tra vào public/hsk-data.js. Không chỉnh vùng sinh tự động. curriculumRuntime.slot('hsk2/1') và key(16) đổi giữa khóa giáo trình và số bài nối tiếp. Dữ liệu bài bổ sung có thể cung cấp radicals, assembly, pairs theo định dạng bài HSK 1. Câu có thể thêm traditional, roles theo từng token, question và answers (hai lựa chọn, đáp án đúng trước), explanation. Khi thiếu câu hỏi, app dùng nghĩa câu và một nghĩa khác trong bài làm phương án nhiễu. Cần rà thủ công để tránh hai đáp án đều đúng. review được biên dịch vào Active Recall và bài ôn bổ sung.

## Kiểm tra khả năng chấm điểm
- Thẻ kiểm tra ghép chữ dùng 1–4 Hán tự theo giới hạn bằng chứng hiện hành. Không dùng khóa đã cấp, bí danh bộ hoặc tiền tố radical-, component-, hh:.
- recognition và pinyin cần ít nhất bốn lựa chọn phân biệt để đủ ba đáp án nhiễu. recognition.answer là m, các nghĩa không chứa chữ Hán. Đề nhận diện chuẩn dùng h hoặc m theo chiều kiểm tra. pinyin.answer là p, prompt hiển thị chữ cần đọc.
- context.answer là h, prompt là tình huống đủ phân biệt nghĩa. Mặc định lấy chữ nhiễu từ các phương án sai của context. Có thể khai báo recognition.glyphs riêng. Cần ít nhất ba chữ nhiễu khác nhau ngoài chữ đúng và phồn thể.
- Khi duyệt kiểm tra các âm hợp lệ khác, từ đồng nghĩa, nội dung đáp án và ngữ cảnh. Bộ kiểm tra cấu trúc không tự đánh giá được các điểm này.

## Chất lượng thẻ mở rộng
- Mỗi thẻ mới cần ít nhất hai câu khác nhau trong practice của bài giới thiệu, có khóa nghĩa trong keys. Chỉ ghi example trên thẻ chưa đủ để nối kho ví dụ. Ghi pinyin và nghĩa Việt cho từng câu.
- Từ ghép cần compoundExplanation giải thích vai trò từng chữ và thứ tự hoặc cách dùng cố định theo CONTENT_RULES.md. mnemonic ghi mẹo riêng của nghĩa này. Hai trường là văn bản thuần. Giao diện dùng lại khung giải thích và mẹo hiện có.
- Bổ sung Hán Việt, cấu tạo và lục thư vào kho dùng chung nếu thiếu. Với chữ ngoài HSK 1, bổ sung shortOrigins, nguồn và lời giải thích trong characterReview, vai trò âm/nghĩa theo loại chữ. Không suy diễn từ mảnh IDS.
- roles dùng tối đa sáu vị trí theo patternSyntaxRoles, giá trị nguyên không âm. Có thể đặt expression=true cho lời giao tiếp cố định không có khung cú pháp. Dùng nhãn structure ổn định và riêng cho từng mẫu trong bài.
