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

### Tài nguyên ngoại tuyến và dung lượng nhiều cấp
- Tài nguyên mới (hình/âm) phải nằm trong `assets/curriculum/hsk2/`, `assets/curriculum/hsk3/`… đúng cấp; có thể dùng lại namespace cấp trước. Nếu thực sự tái sử dụng file HSK1 ở đường dẫn cũ, khai báo rõ `sharedAssets` trong gói, đối chiếu file cũ; không đưa tài nguyên mới vào danh sách ngoại lệ. Compiler từ chối đường dẫn không hợp lệ.
- Tài nguyên của cấp mới được kiểm digest theo release, chỉ tải khi người học mở, không warm toàn bộ. Cache offline mở rộng tối đa 64 MiB theo tổng bytes của các file allowlist đã tải (không phải giới hạn dung lượng thiết bị); khi đầy vẫn trả bytes chính xác online, không tự xóa nội dung đã tải hoặc tiến trình. Giữ toàn bộ pack HSK1 và reserve 32 MiB dựa trên estimate khi trình duyệt hỗ trợ, cộng dung lượng file sắp ghi; không đảm bảo OS không thu hồi storage. Mở cấp mới cần hướng dẫn rõ phạm vi học ngoại tuyến.
- `npm run test:multilevel-capacity` chạy dữ liệu giả 1k, 2k, 5k, 10k thẻ (mốc stress, không phải số từ chính thức), kiểm exact legacy codec, model V2 và một thay đổi bàn. Kiểm thêm hai đường từ chối capacity (decoded/packed). Scope QA curriculum tự tính theo catalogue đã biên dịch, tính cả canonical sense từ cấp mới thay vì chỉ HSK1. Native lifecycle 10k Chromium/WebKit PASS trên `d808cd4` (run 53101598446); full native stress theo scope, thiết bị thật, CPU/provider headroom và D1 quota vẫn là điều kiện kích hoạt V2/HSK lớn; không coi codec/model/lifecycle PASS là release PASS. Không tự tăng row limit hoặc xóa lịch sử học.
