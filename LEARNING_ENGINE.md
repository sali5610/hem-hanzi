# Kế thừa khi mở cấp

Đối chiếu GAMEPLAY_RULES.md và docs/storage-architecture-v2.md. public/hsk-data.js cung cấp hskLessons và hskCards. Giữ nguyên mọi dòng cũ, kể cả khi nhiều dòng có chung khóa tra cứu. Đối chiếu chữ, âm, nghĩa, vai trò và ngữ cảnh trước khi nối khóa. Nghĩa mới cần senseId riêng. Không tạo bản sao thẻ để đặt lại lịch.

Khi nối vào app, dùng lại chỉ mục bộ và biến thể trong character-structures.js. Từ mới ghép từ chữ cũ chỉ thêm quan hệ cần thiết. Ráp bộ → chữ → từ theo điều kiện tiên quyết hiện hành. Luyện thẻ quên gom lỗi còn tồn theo kỹ năng. Kiểm tra mặt chữ, pinyin và ngữ cảnh độc lập, một thẻ chiếm một suất ngày. Đối chiếu public/active-recall.js và public/smart-review.js. Không ghi kết quả từ lần xem giải.

Tại bài học, Bắt mạch chỉ hiện trường hợp của bài. Ra phố dùng chung lịch sử với ôn tập. Dùng kiến thức từ cấp trước và các bài đã mở đến bài hiện tại. Kiểm tra cả luồng tải lại, offline và khôi phục phiên bằng fixture tách biệt.
