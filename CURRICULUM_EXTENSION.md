# Quy trình mở cấp

1. Lấy development mới nhất, đọc AGENTS.md cùng các chuẩn thiết kế, nội dung, gameplay, trạng thái. Đọc LEARNING_ENGINE.md và CURRICULUM_SCHEMA.md. Xác định sách, ấn bản, mục lục, trang in và PDF. Đối chiếu OCR với bản gốc, đánh dấu chỗ chưa chắc.
2. Lập bảng từng bài gồm mục tiêu, từ mới, nghĩa mới, bộ và chữ kế thừa, mẫu câu và điểm ngữ pháp. Tra toàn bộ cấp trước theo nghĩa. Rà thủ công các khóa trùng và biến thể. Lấy bài đã duyệt trong public/hsk-data.js làm mẫu.
3. Soạn curriculum/hsk2.json và tài nguyên. Sau khi chuẩn bị ts-fsrs, chạy npm run prepare:curriculum rồi npm run test:curriculum. Commit cả danh mục sinh ra và hai file phiên bản. Có thể xuất riêng bằng node scripts/curriculum.mjs curriculum/hsk2.json (thêm các cấp tiếp theo theo thứ tự). Không đưa đầu ra vào thư mục đầu vào.
4. Runtime đọc gói biên dịch cuối public/hsk-data.js. Chỉ nối cuối toàn danh mục vì slot số là khóa phiên cũ. Không chèn, xóa hoặc đổi thứ tự bài đã mở. Kiểm tra cấu tạo, mẫu câu, ngân hàng active recall, storage registry và hồi quy với gói thật trước khi phát hành. Các bộ test còn giả định 15 bài cần tách baseline khi có gói thật.
5. Chạy ACCEPTANCE_CRITERIA.md, cập nhật WORK_STATUS.md và CHANGELOG.md. Chỉ ghi nhận phạm vi đã kiểm tra.

prepare:curriculum cũng cập nhật COURSE_RECALL trong public/active-recall.js và COURSE_DESCRIPTORS trong public/storage-legacy-registry.mjs. Commit cùng public/hsk-data.js và hash tài nguyên. Không xóa định danh cũ hoặc đổi nghĩa dưới cùng khóa. Chạy test:curriculum, recall-catalogue, storage-model-v2, storage-fsrs-v2 và storage-migration-v2 cục bộ trước khi mở cấp.

### Chống lộ đáp án khi nhập bài
- review.recognition dùng một nghĩa gọn, tối đa 22 ký tự. Tách lời giải và ghi chú khỏi lựa chọn. Khi nhãn dài từ 10 ký tự, kiểm tra hai đầu dãy độ dài với hệ số 1,55 so với nhãn kế bên.
- review.context dùng chữ Hán. Từ ba lựa chọn trở lên cần ít nhất một phương án nhiễu cùng số chữ với đáp án. Giữ cặp đối chiếu hai từ khi cần phân biệt cách dùng.
- Mọi nhóm phải khác nhau sau chuẩn hóa chữ hoa, khoảng trắng và Unicode. Pinyin cùng cách viết gốc, khác thanh.
- npm run test:curriculum kiểm tra thêm màn hiện kết quả âm và ngữ cảnh trên thẻ gốc và thẻ mẫu mở rộng. Kiểm tra thủ công tính hợp nghĩa của nhiễu và nghe bản ghi trên thiết bị khi có bài thật.
