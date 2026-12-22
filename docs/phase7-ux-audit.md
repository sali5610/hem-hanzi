# Phase 7.1–7.2 — UX audit và giảm ma sát (22/12/2026 ICT)

Baseline: `f1a33340586fd3b324e77cc034fc2a602f271aa5`. Dung đã yêu cầu tiếp tục Phase 7 sau khi xác nhận scope 7.1–7.2. Chỉ development; đây là batch audit/sửa UI có phạm vi, không phải nghiệm thu toàn bộ Phase 7 hay đóng các gate Phase 1–6.

## Audit theo luồng
| Luồng | Đã đối chiếu | Kết quả |
| --- | --- | --- |
| Dạo hẻm / bài học | Bảng hiệu, trạng thái từng hoạt động, disclosure, CTA và audio mẫu câu | Giữ art, nhóm học, prerequisites và component được duyệt. Nút nghe mẫu câu vào contract; hàng Ra phố thử chữ giữ activity-row, đếm số câu đã trả lời trong lượt Dễ chính của bài thay vì tô xanh chỉ sau một câu. Đóng reader cập nhật tại chỗ, không dựng lại bài. |
| Bàn chơi học mới, Tổng ôn, ôn lẻ, ôn trộn | Shared button, tile, mảnh ráp, checkpoint, hoạt động/back | Không chạm tile, gameplay hay chấm. Trong phiên không có grouped picker, Hoạt động quay đúng origin đã lưu (Tiệm, Bộ sưu tập hoặc Dạo hẻm), giữ checkpoint. |
| Ôn đến hẹn / Kiểm tra trí nhớ | CTA, choice state, Hanzi font, disabled, nhóm lỗi | Nút lựa chọn Recall dùng cùng button contract (selected chỉ khi aria-pressed, disabled ưu tiên trạng thái, giữ font Hán tự). Không đổi question bank, chọn batch, FSRS, 12/36/60 hoặc receipts. |
| Bắt mạch | Menu, answer feedback, card/detail, lọc, audio | Giữ đúng/sai và renderer; không thêm CTA, không đổi câu hỏi. Regression context-practice chạy. |
| Ra phố thử chữ | Reader/mức độ, mode, gợi ý, answer/skip/close, chuyển câu và kết quả | Tất cả action dùng button contract; nút đóng dùng icon 44px, header không thừa padding global; không áp CTA style vào activity-card. Giữ nhóm cố định: đổi biến thể chỉ chuyển câu cùng mẫu còn trong nhóm lên trước; không chèn ngoài nhóm rồi cắt mất các câu. Chooser Dễ vẫn được đổi biến thể trong giới hạn 3; level có câu riêng trong bài chạy đủ câu của bài, advanced không có câu riêng dùng nhóm ưu tiên tối đa 6 như cũ. Copy kết quả không nói sai rằng lịch sử chỉ lưu cục bộ và không hứa server đã sync. |
| Bộ sưu tập / Thẻ / Cài đặt | Dashboard, filter, scroll/focus, grade, footer cài đặt | Giữ UI được duyệt và dữ liệu thẻ, không thêm metric. Native dialog reader có tên và anchor focus chính sách cũ, giữ scroll khi đóng ở trang nhóm. |

## Kiểm thử và phạm vi
- Local Node 24, checkout chọn lọc theo exact SHA; ts-fsrs 5.4.1 từ npm tarball đã đối chiếu SHA512 với package-lock và bundle hash gốc. PASS: button-system, asset-versions (34 file), transfer (134 câu gốc + 132 mỗi mức nâng cao, actual event handlers, nhóm dài/short/level/partial), round-results (legacy/recall board checkpoint, origin), lesson-panels (15 bài và pattern-highlights), collection-dashboard, context-practice.
- Browser regression thêm vào button-browser.py: kiểm cùng engine/viewport matrix hiện tại; semantic colors, icon 44px, selected/disabled, Hanzi và hoạt động đã hoàn thành không thành CTA, responsive reader. Python syntax PASS; chưa thực thi browser matrix ở đây (không có Chromium/WebKit binary). Không đánh đồng static/VM regression với visual QA trên màn hình thật.
- Còn mở: audit trực quan từng viewport iPhone/iPad/desktop và focus/keyboard thực, các popup/game states trên thiết bị thật, 7.3 feedback/progress, 7.4 town/reward, 7.5 motion/accessibility/performance. Không tự tạo component hay art mới. Không thay bất kỳ learning state, ID, scheduler, data schema, feature flag, D1/hosting/domain; không full QA, staging hoặc deploy. Bản sửa Safari sync ở baseline vẫn chưa được xác minh trên Safari thật.
