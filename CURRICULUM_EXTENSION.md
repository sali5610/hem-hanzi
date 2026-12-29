# Quy trình mở cấp

1. Lấy development mới nhất, đọc AGENTS.md cùng các chuẩn thiết kế, nội dung, gameplay, trạng thái. Đọc LEARNING_ENGINE.md và CURRICULUM_SCHEMA.md. Xác định sách, ấn bản, mục lục, trang in và PDF. Đối chiếu OCR với bản gốc, đánh dấu chỗ chưa chắc.
2. Lập bảng từng bài gồm mục tiêu, từ mới, nghĩa mới, bộ và chữ kế thừa, mẫu câu và điểm ngữ pháp. Tra toàn bộ cấp trước theo nghĩa. Rà thủ công các khóa trùng và biến thể. Lấy bài đã duyệt trong public/hsk-data.js làm mẫu.
3. Soạn curriculum/hsk2.json và tài nguyên. Chạy npm run test:curriculum. Có thể xuất riêng bằng node scripts/curriculum.mjs curriculum/hsk2.json (thêm các cấp tiếp theo theo thứ tự). Không đưa đầu ra vào thư mục đầu vào.
4. Khi có nội dung thật, nối gói qua bộ chuyển đổi vào danh mục bài, chỉ mục cấu tạo, kho âm/hình, câu hỏi active recall và hoạt động context/transfer dùng chung. Rà các chỗ dùng ID số, giới hạn bài, bản đồ, tổng ôn, tiến trình và cache trước khi mở cấp. Hiện chưa có bộ chuyển đổi runtime. Không dùng ID dạng chuỗi thay trực tiếp ID số HSK 1.
5. Chạy ACCEPTANCE_CRITERIA.md, cập nhật WORK_STATUS.md và CHANGELOG.md. Chỉ ghi nhận phạm vi đã kiểm tra.
