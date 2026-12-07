When fixing a bug in Hẻm Hanzi, trace the rule across all game modes, hints, review, and restored sessions where it applies. Fix the shared cause, preserve intentional differences between modes, and add a regression check for both valid and invalid actions where applicable.

Write Vietnamese etymology explanations for learners, not as editorial instructions. Explain the selected liushu category through the components and their roles, then connect the original meaning to current usage. Include cultural or historical context only when supported by a source; distinguish uncertain interpretations briefly and naturally. Keep source-selection rationale in internal documentation, not in card prose. Do not turn a mnemonic into an origin claim. Apply this voice consistently to shared card explanations, compound-word character panels, and assembly feedback.

For every Hội ý or Hội ý kiêm hình thanh card, explain what each meaningful component depicts, how their relationship produces the original sense, and how that relates to the word being learned. Identify the sound component separately when applicable. State exactly what is disputed when the historical link is unknown.

Add vocabulary to the existing lesson dataset and applicable activities. Display it in the shared lesson vocabulary list. Reuse existing cards when practised across lessons.

When asked to fix a feature, correct the shared rule in the working app across lessons, reviews and saved sessions. Verify the learner’s actual sequence, including component prerequisites, and record the integrated change on development. A UI patch or explanation alone is insufficient.

For learner-facing character origins, start from a recognizable scene, object or gesture. Explain how the parts express the original meaning and connect the character to a word the learner can read. Use historical or cultural detail when it explains the connection. Identify traditional interpretations as such and introduce invented memory scenes explicitly as ways to remember.

## Chat → Work

Đọc DESIGN_SYSTEM.md, GAMEPLAY_RULES.md, CONTENT_RULES.md và WORK_STATUS.md trước khi sửa. Giữ phạm vi đã duyệt. Chat lấy HEAD mới nhất của development, sửa source/assets/data, cập nhật trạng thái và changelog, rồi commit nếu phiên có quyền ghi. Bàn giao SHA gốc, SHA mới, thay đổi và phần cần QA. Nếu chỉ có quyền đọc, bàn giao patch cùng assets và SHA gốc cho phiên có quyền ghi.
Work chỉ build, regression, QA và release theo batch khi được yêu cầu. Fetch lại hai nhánh, đối chiếu toàn bộ diff, tích hợp commit mới phát sinh và kiểm lại trước khi merge. Không force push hoặc ghi đè commit của Chat. Production dùng main. Chỉ khi có yêu cầu release mới merge bản đã QA vào main và deploy đúng SHA qua Sites hiện tại. Ghi lại SHA, version, kết quả smoke test. Không nối development với production.
Giữ secrets ngoài Git. Không đưa database, bản lưu tiến độ hay dữ liệu cá nhân vào source. Xem README.md cho môi trường build và .openai/hosting.json cho binding.

## Quy trình kiểm thử theo batch (áp dụng ngay)

- Commit thường trên development chỉ chạy quick-check (syntax và regression nhẹ). Không coi job skipped hay quick-check thành nghiệm thu release.
- Gom các thay đổi cùng mục tiêu vào một work package có tiêu chí kết thúc, không tự sinh thêm các phase nhỏ hoặc yêu cầu người dùng bấm Next chỉ để chờ CI. Chỉ mở thêm sửa lỗi khi có bằng chứng hoặc release blocker cụ thể.
- Khi toàn bộ code trong work package đã hoàn thành, chọn HEAD chính xác của development, kích hoạt Verify release candidate bằng workflow_dispatch trên development, hoặc commit kết thúc batch có marker [full qa] trong message. Không đặt marker trên commit sửa lẻ. Full QA vẫn có đủ 7 job, không tự hủy bởi commit thường. Không gọi kết quả từ SHA khác là PASS cho HEAD mới.
- Kiểm tra log, nếu chỉ lỗi hạ tầng/test flaky có bằng chứng thì rerun đúng job lỗi trên SHA cũ; nếu sửa source thì gom tất cả lỗi liên quan rồi kiểm thử lại trên SHA mới. Không lặp full QA liên tục khi chưa gom xong batch.
- Release vẫn cần 7/7 full jobs SUCCESS trên candidate được nghiệm thu, kiểm tra thiết bị/provider và các blocker tương ứng. Không merge/deploy/đổi flag nếu chưa được yêu cầu. Không bỏ qua assertion, không dùng skipped làm bằng chứng PASS.

- Khi sửa fixture cho ba job storage/browser còn lỗi sau full QA, dùng marker [qa repair] để chạy quick-check, button-browser, migration-rehearsal và storage-scale thôi. Không coi đây là full QA hoặc chấp nhận release khi thiếu 7/7 cùng SHA. Chỉ chạy full QA cuối sau khi các job lỗi đã qua hoặc khi nghiệm thu release.

- Marker [qa reset] dùng để kiểm tra đúng reset fix: quick-check, button-browser và full-size lifecycle-only (147207 records); không lặp bootstrap/recovery/D1 benchmark đã qua để debug reset. Full QA vẫn chạy toàn bộ khi nghiệm thu release.

- Marker [qa curriculum] chỉ chạy quick-check và bài lifecycle theo quy mô chương trình (ít nhất 1000 thẻ giả lập, có lịch sử dài), không chạy lại 10000-card stress. Full QA vẫn giữ stress cũ và điều kiện 7/7; không dùng kết quả curriculum để tuyên bố stress 10000-card PASS. Ghi rõ blocker WebKit tải lớn nếu chưa hoàn thành. Không tự mở rộng scope, không bật Storage V2 nếu chưa được nghiệm thu.

## Phạm vi nghiệm thu HSK1 (thay quy định bắt buộc stress 10k trong QA release ở trên)

- Release HSK1 vẫn bắt buộc 7/7 full jobs cùng SHA, toàn bộ gameplay/FSRS/sync/migration/PWA/rollback regressions; storage-scale chạy toàn bộ D1 + native bootstrap/recovery/reset với catalogue làm chuẩn, tối thiểu 1000 thẻ giả lập, 100 thẻ có lịch sử dài. Không dùng partial hoặc skipped làm PASS.
- Stress 10000 thẻ giữ nguyên toàn bộ assertion và chạy riêng bằng workflow Storage architecture stress khi cần xác nhận mở rộng; WebKit 10k reset chưa PASS, không coi HSK1 QA là xác nhận giới hạn lớn. Không kích hoạt cho scope vượt HSK1 hoặc tài khoản chưa kiểm tra budget/compatibility. Các điều kiện thiết bị thật, provider headroom, rollback và migration an toàn không được miễn. Giữ Storage V2/FSRS tắt đến khi có bằng chứng đủ điều kiện và người dùng chấp thuận release. Không tự thay hosting/D1/dữ liệu học.
