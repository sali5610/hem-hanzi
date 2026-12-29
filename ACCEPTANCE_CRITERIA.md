# Nghiệm thu giáo trình

## Tự động
npm run test:curriculum và prebuild kiểm tra mốc HSK 1 (15 bài, 653 dòng, 641 khóa), tình huống giả lập qua hai cấp và mọi JSON trong curriculum/. Khi HSK 1 chủ động đổi số lượng, rà diff khóa trước khi sửa mốc. Kiểm tra độ dài bằng số token lớn nhất tăng theo mức, cấu trúc theo nhãn trong bài và câu trùng trong các gói mới. Đây là chỉ báo sơ bộ.

## Đối chiếu trước khi mở cấp
- So từng bài với mục lục và trang nguồn. Rà nghĩa, từ loại, màu, Hán Việt, lục thư, vai trò thành phần và mẹo nhớ theo CONTENT_RULES.md. Kiểm tra từng đáp án và phương án nhiễu.
- Nghe âm trọn vẹn, xem tranh ở tile dọc và thẻ đầy đủ. Kiểm tra đúng nghĩa và phong cách. File tồn tại chưa chứng minh chất lượng.
- So câu với cả HSK 1. Loại mẫu chỉ thay từ. Rà mức độ theo ngữ pháp, từ vựng, độ dài và khả năng tự vận dụng. Kiểm tra phân đoạn, gợi ý, gõ, visual cue và phản hồi âm thanh.
- Chạy prebuild đầy đủ sau tích hợp. Đối chiếu tests/lesson-panels.cjs, transfer.cjs, context-practice.cjs, recall-catalogue.mjs và button-system.cjs. Kiểm tra giao diện trên iPhone, iPad, desktop theo DESIGN_SYSTEM.md.
- Với bản lưu thử HSK 1, mở bài mới, học lại thẻ cũ, học nghĩa mới, ôn, tải lại offline rồi đồng bộ thử. So ID, lịch từng kỹ năng và checkpoint trước/sau. Không dùng dữ liệu thật.
