When fixing a bug in Hẻm Hanzi, trace the rule across all game modes, hints, review, and restored sessions where it applies. Fix the shared cause, preserve intentional differences between modes, and add a regression check for both valid and invalid actions where applicable.

Write Vietnamese etymology explanations for learners, not as editorial instructions. Explain the selected liushu category through the components and their roles, then connect the original meaning to current usage. Include cultural or historical context only when supported by a source; distinguish uncertain interpretations briefly and naturally. Keep source-selection rationale in internal documentation, not in card prose. Do not turn a mnemonic into an origin claim. Apply this voice consistently to shared card explanations, compound-word character panels, and assembly feedback.

For every Hội ý or Hội ý kiêm hình thanh card, explain what each meaningful component depicts, how their relationship produces the original sense, and how that relates to the word being learned. Identify the sound component separately when applicable. State exactly what is disputed when the historical link is unknown.

Add vocabulary to the existing lesson dataset and applicable activities. Display it in the shared lesson vocabulary list. Reuse existing cards when practised across lessons.

When asked to fix a feature, correct the shared rule in the working app across lessons, reviews and saved sessions. Verify the learner’s actual sequence, including component prerequisites, and record the integrated change on development. A UI patch or explanation alone is insufficient.

For learner-facing character origins, start from a recognizable scene, object or gesture. Explain how the parts express the original meaning and connect the character to a word the learner can read. Use historical or cultural detail when it explains the connection. Identify traditional interpretations as such and introduce invented memory scenes explicitly as ways to remember.

## Chat → Work

Đọc DESIGN_SYSTEM.md, GAMEPLAY_RULES.md, CONTENT_RULES.md và WORK_STATUS.md trước khi sửa. Giữ phạm vi đã duyệt. Chat lấy HEAD mới nhất của development, sửa source/assets/data, cập nhật trạng thái và changelog, rồi commit nếu phiên có quyền ghi. Bàn giao SHA gốc, SHA mới, thay đổi và phần cần QA. Nếu chỉ có quyền đọc, bàn giao patch cùng assets và SHA gốc cho phiên có quyền ghi.
Work chỉ build, regression, QA và release theo batch khi được yêu cầu. Fetch lại hai nhánh, đối chiếu toàn bộ diff, tích hợp commit mới phát sinh và kiểm lại trước khi merge. Không force push hoặc ghi đè commit của Chat. Production dùng main. Chỉ khi có yêu cầu release mới merge bản đã QA vào main và deploy đúng SHA qua Sites hiện tại. Ghi lại SHA, version, kết quả smoke test. Không nối development với production.
Phiên bản tải file khởi động là hash nội dung: sau khi sửa bất kỳ script boot, save-merge.js, cloud-save.js hay CSS trong index.html, chạy `node scripts/stamp-asset-versions.mjs` và commit cả public/index.html lẫn worker/asset-versions.mjs. Không sửa tay `?v=` của các file này; tests/asset-versions.cjs trong prebuild chặn hash cũ.
Giữ secrets ngoài Git. Không đưa database, bản lưu tiến độ hay dữ liệu cá nhân vào source. Xem README.md cho môi trường build và .openai/hosting.json cho binding.

## Quy trình kiểm thử tiết kiệm quota (2026-12-12)

- Commit thường trên development KHÔNG chạy runner GitHub-hosted; workflow có thể hiện skipped nhưng không tính phút runner. Không gắn marker QA vào commit sửa lẻ, kể cả cập nhật WORK_STATUS. Ưu tiên chạy test liên quan trong môi trường local có sẵn khi truy cập source và dependencies được; không báo PASS nếu chưa chạy.
- Gom các thay đổi cùng mục tiêu thành một work package; chỉ chạy QA theo phạm vi khi cần xác minh batch. Dùng workflow_dispatch với input suite (mặc định quick), hoặc marker duy nhất trên commit kết thúc batch nếu connector không hỗ trợ dispatch. Không dùng marker để tự kích hoạt test trên mỗi commit.
- [qa quick] = syntax + regression nhẹ; [qa ui] = vocabulary tint + browser UI Chromium/WebKit, không chạy các storage browser suites; [qa audio] = speech, recovery, game audio và audit MP3; [qa auth] = Google auth, guard, portable progress/import và operator regressions, không build Worker hai lần. Các QA này không thay cho full release.
- [qa device] = scoped UI/browser + native legacy transfer/receipt fixture, PWA guest shell, audio and standalone auth/import regression; no scale stress, release or real-device acceptance claim. Run once for grouped device QA, not on ordinary commits.
- [qa repair] = quick-check, button-browser, migration-rehearsal và storage-scale; [qa reset] = quick-check, button-browser và lifecycle-only; [qa curriculum] = quick-check và curriculum-lifecycle; [paperwood pilot] = riêng pilot. Giữ assertions và phạm vi stress cũ; không coi partial/skipped là release PASS.
- Full QA chỉ chạy khi người dùng chốt release hoặc yêu cầu rõ full QA. Chọn đúng HEAD, dùng suite full hoặc marker [full qa] (giữ event push tương thích gate Cloudflare hiện tại). Vẫn bắt buộc đủ 8/8 job build, extended-regression, gameplay-matrix, button-browser, migration-rehearsal, standalone-qa, storage-scale, pwa-shell SUCCESS trên đúng SHA; giữ tất cả test, build provenance và các điều kiện thiết bị/provider. Full ưu tiên phạm vi đầy đủ kể cả nếu có marker repair/reset. Không tự giảm chuẩn nghiệm thu, không tự merge/deploy.
- Diagnostic Cloudflare auth dry run, connection check và live smoke chỉ chạy khi dispatch hoặc marker riêng [qa auth dry-run], [qa connection], [qa live smoke] trên commit phù hợp path trigger. Không chạy tự động khi sửa source thông thường. Giữ nguyên quy trình publish được ủy quyền/pinned SHA, OAuth initialization và storage stress.
- Khi billing/quota chặn runner, dừng retry; lưu bằng chứng, tiếp tục sửa và commit, dùng local QA nếu khả dụng. Không tăng budget, thêm thanh toán, chuyển repo public, cấu hình runner hoặc bỏ release gate khi chưa được duyệt. Chỉ rerun job lỗi có bằng chứng hạ tầng/flaky sau khi blocker được xử lý; không lặp full QA hoặc bắt người dùng bấm Next để poll. Không tuyên bố PASS từ SHA khác.

## Phạm vi nghiệm thu HSK1 (thay quy định bắt buộc stress 10k trong QA release ở trên)

- Release HSK1 vẫn bắt buộc 8/8 full jobs cùng SHA (gồm gameplay-matrix: chơi 15 bài và dọn lượt đã xong), toàn bộ gameplay/FSRS/sync/migration/PWA/rollback regressions; storage-scale chạy toàn bộ D1 + native bootstrap/recovery/reset với catalogue làm chuẩn, tối thiểu 1000 thẻ giả lập, 100 thẻ có lịch sử dài. Không dùng partial hoặc skipped làm PASS.
- Stress 10000 thẻ giữ nguyên toàn bộ assertion và chạy riêng bằng workflow Storage architecture stress khi cần xác nhận mở rộng; Native 10k lifecycle/reset Chromium + WebKit PASS trên `d808cd4` (run 53101598446); không coi HSK1 QA hoặc synthetic stress là xác nhận kích hoạt giới hạn lớn. Không kích hoạt cho scope vượt HSK1 hoặc tài khoản chưa kiểm tra budget/compatibility. Các điều kiện thiết bị thật, provider headroom, rollback và migration an toàn không được miễn. Giữ Storage V2/FSRS tắt đến khi có bằng chứng đủ điều kiện và người dùng chấp thuận release. Không tự thay hosting/D1/dữ liệu học.

## QA Pipeline v2 (2026-12-21)

- Quick/Impact: sau mỗi thay đổi chạy syntax và regression liên quan nếu local có đủ source/dependency; chỉ mở nhóm QA hosted đã có khi đóng batch cần xác minh. Thay đổi cross-flow phải kiểm cả caller, lưu/khôi phục và các mode phụ thuộc; nếu chưa chạy được thì ghi rõ, không dùng partial làm PASS.
- Full: giữ nguyên 8 job và tất cả suite/assertion trên đúng SHA, không tách 15 bài tuần tự hoặc giảm scenario; chỉ các file test thực sự độc lập chạy song song tối đa hai tiến trình trong cùng runner. Không tăng runner/budget. Realm test dùng intrinsics riêng và JSON thật; không bỏ lưu, reload hoặc giả lập kết quả để tăng tốc. Cache npm theo lockfile, đo thời gian từng suite qua Node test reporter; build và provenance vẫn theo pipeline cũ.
- Baseline run 50641999182: gameplay-matrix 12m08s, extended-regression 10m39s (navigation-flow ~8m20s). Benchmark local 3 bài đầu chỉ là định hướng; xác minh thời gian sau full QA cùng phạm vi trước khi tuyên bố tăng tốc toàn bộ. Khi đã có full QA SUCCESS đúng SHA, dùng bằng chứng đó, không chạy lại vô cớ; mọi SHA mới dùng gate tương ứng. Rerun duy nhất job lỗi hạ tầng/flaky đã xác định trên cùng SHA theo quy trình trên. Không thay điều kiện iPhone/PWA thật, provider, rollback hay post-deploy smoke.

## Staging nhanh (21/12/2026)
Khi sửa/bổ sung thông thường: commit development, chạy regression cục bộ phù hợp, không marker QA/full QA. Sau mỗi task hoàn tất và regression phù hợp đạt, tự động đưa lên staging ngay, không chờ người dùng nhắc. Kiểm tra kết quả workflow, báo SHA và link staging, nêu rõ nếu lỗi hoặc chưa xác minh. Để thực hiện, fast-forward nhánh staging đến đúng commit development, chạy workflow GitHub staging (preview only) chỉ tạo/publish static artifact, không chạy release pipeline. Staging chỉ dùng local fixture/tiến trình test độc lập, tuyệt đối không nối Google auth/D1 production; không dùng kết quả staging để tuyên bố production sync PASS. Main và hosting production chỉ khi “Chốt deploy”, giữ 8/8 exact-SHA QA đầy đủ.

## Nhất quán component UI
Mọi thay đổi UI phải dùng lại component và biến thể đã duyệt cho cùng chức năng. Không tự tạo kiểu khác, dùng style mặc định của trình duyệt hoặc ghi đè cục bộ làm lệch thiết kế. Nếu chưa có biến thể phù hợp, hỏi Dung trước khi thêm kiểu mới.
Trước khi sửa, đối chiếu DESIGN_SYSTEM.md và nơi đang dùng component tương ứng. Kiểm tra các trạng thái sau khi sửa và báo rõ phần chưa xác minh.

## Mở rộng giáo trình
Khi thêm cấp hoặc ấn bản, đọc CURRICULUM_EXTENSION.md, CURRICULUM_SCHEMA.md, LEARNING_ENGINE.md và ACCEPTANCE_CRITERIA.md. Chạy npm run test:curriculum trước khi tích hợp.

### Hồi quy khi mở rộng giáo trình
Khi sửa lỗi có thể lặp lại ở cấp sau, dùng chung logic và thêm ca tái hiện vào bộ kiểm thử phù hợp. Với lỗi do dữ liệu, kiểm tra cả gói hợp lệ và gói cố ý mắc lỗi trong tests/curriculum.mjs. Với lỗi hành vi, thử cả thẻ HSK1 và thẻ biên dịch từ gói mẫu nếu áp dụng. Ghi rõ phần nào chỉ thử bằng dữ liệu mẫu, phần nào cần nghe hoặc xem trên thiết bị.
