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
npm run prepare:curriculum nhúng JSON đã kiểm tra vào public/hsk-data.js. Không chỉnh vùng sinh tự động. curriculumRuntime.slot('hsk2/1') và key(16) đổi giữa khóa giáo trình và số bài nối tiếp. Dữ liệu bài bổ sung có thể cung cấp radicals, assembly, pairs theo định dạng bài HSK 1. Câu có thể thêm traditional, roles theo từng token, question và answers (hai lựa chọn, đáp án đúng trước), explanation. Khi thiếu câu hỏi, app dùng nghĩa câu và một nghĩa khác trong bài làm phương án nhiễu. Cần rà thủ công để tránh hai đáp án đều đúng. review được tra theo khóa và kỹ năng, chưa tự đưa vào active recall.
