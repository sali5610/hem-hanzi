- 01/01/2027: Native lifecycle 10.000 thẻ/147.207 bản ghi trên Chromium và WebKit exact PASS (`d808cd4`, run 53101598446); reset ~6,9s / 10,5s với shadow journal dạng trang. Sửa Quick QA thiếu dependency `ts-fsrs` bằng cài runtime theo lockfile, giữ nguyên assertions/gates; Quick QA 53112015298 SUCCESS (653 ngữ cảnh/543 WebP, quota/khôi phục và bảo mật). Chưa xác minh iPhone thật, provider hay full release; không deploy.
- 01/01/2027: Chuẩn bị mở rộng nhiều cấp: media HSK2+ tải theo nhu cầu (cache mở rộng 64 MiB, ưu tiên dung lượng tiến trình), QA tự tăng theo catalogue, test giới hạn 1k–10k thẻ, giảm shadow reset V2 bằng trang gộp có kiểm chứng. Giữ dữ liệu và flags cũ. Native 10k/CPU provider chưa xác minh; không deploy.
- 01/01/2027: Trên màn hình cảm ứng từ 680×500, thu hình thẻ đơn/gallery còn tối đa min(220px,20vh), mở sẵn Chi tiết thẻ khi chơi. Node tests/tablet-card.cjs và syntax đạt, giữ hash vendor FSRS đã commit khi stamp. Chưa QA Safari iPad.

- 01/01/2027: Production HSK1 release `f6c0c4b` / main `e23f929`: cân bằng đáp án, phát âm khi reveal, curriculum regression, dropdown HSK1/HSK2 disabled và tối ưu CPU hot path. Full QA 8/8, Cloudflare publish/smoke/compatible rollback SUCCESS; chưa xác minh CPU p99 thực tế (Dung chấp nhận riêng release này).
- 01/01/2027: CPU auth scoped QA 53078167786 SUCCESS trên 6ef2a3b2bc8f, gồm built Worker và oracle tương thích dữ liệu cũ. Chưa xác nhận p99 Cloudflare production; không deploy.
- 01/01/2027: Sửa harness test Workerd ghép hai module auth/session; giữ toàn bộ kiểm tra redirect và thêm oracle chữ ký/hash WebCrypto. Không thay đổi logic xác thực.
- 01/01/2027: Bản đồ Học có menu chọn cấp, mặc định HSK 1, HSK 2 tạm khóa.
- 01/01/2027: Giảm CPU lặp lại của xác thực, băm tiến trình và progress tag bằng native SHA-256/HMAC; giữ tương thích cookie, proof, hash, quyền truy cập, CAS và bản lưu cũ. Thêm oracle WebCrypto cho bản Worker build; CPU p99 provider chưa được xác minh. Không deploy.
- 01/01/2027: Kiểm tra độ dài, định dạng, nhãn trùng khi nhập cấp mới. Chạy test hiện đáp án và phát âm trên thẻ gốc lẫn thẻ mở rộng.
- 01/01/2027: Tự đọc thẻ khi hiện đáp án âm/ngữ cảnh. Cân độ dài lựa chọn ở kiểm tra nghĩa, nghe, điền địa điểm và đọc/nghe câu.
- 01/01/2027: Kiểm tra trí nhớ dùng nghĩa gọn cho cả đáp án đúng và nhiễu, ưu tiên độ dài tương tự khi tạo lựa chọn bổ sung. Giữ lời gợi ý ở chiều ngược lại.
- 01/01/2027: production read-only CPU observation: 318 successes, 0 errors, p99 23.808ms vs old 23.355ms; max 37.138ms vs 49.218ms. Aggregate evidence does not establish CPU headroom or route attribution. No production changes.

- 01/01/2027: repin read-only Cloudflare aggregate CPU diagnostic to active production release and compatible rollback; post-release metrics pending, no app or production change.

- 01/01/2027: LOCAL-QUOTA release SUCCESS: exact candidate `0d528a969d9164ddb7d83231a58a243c35b4afbb`, full QA 8/8, physical iPhone native synthetic acceptance, active Worker `c00d7756-5027-4237-b07d-0b05409b2837` 100%, inactive compatible rollback `1efbb738-5930-4793-a56e-11670c8130ae`, smoke + manifest exact match PASS. User accepted unverified provider CPU risk for this release only; no database or real progress changes.

- 01/01/2027: exact-candidate full QA 8/8 SUCCESS (one unchanged targeted button-browser rerun); main PR #60 exact tree. Dung explicitly accepted unverified provider CPU risk for this release only. Gated publish requested, with compatible rollback and live verification required; no production success claim yet.

- 01/01/2027: requested full 8-job release candidate QA on unchanged application source; result pending GitHub Actions at exact candidate SHA. No production deployment; CPU provider gate remains open.

- 01/01/2027: isolated Cloudflare CPU probe blocked by HTTP 403 on temporary Worker settings preflight, before any upload. CI synthetic self-test PASS; cleanup step SUCCESS, production active and rollback confirmed unchanged; provider headroom remains unverified. No resource created or production deploy.

- 01/01/2027: user-approved isolated provider CPU diagnostic (QA-only), local 2 MB synthetic fixture exact output/guard/tamper PASS; provider trace/aggregate CPU and cleanup pending. No application or production change.

### 01/01/2027 · LOCAL-QUOTA — rollback hiểu IDB

- 01/01/2027: optimized prepared HMAC verification with identical v1 proof bytes, constant-time compare and all proof/owner/epoch fences; local oracle and synthetic exact restore PASS, targeted auth/Worker/provider read-only QA pending. No client/DB/hosting/production change.

- 01/01/2027: physical installed iPhone native fixture acceptance PASS on pinned candidate; provider CPU aggregate breakdown pending. No production changes.

- QA acceptance update: staging + real Chromium demo PASS, provider baseline 247 successes/0 errors but p99 23.355ms vs 10ms budget; device and provider headroom pending. No production deploy.

### 01/01/2027 · LOCAL-QUOTA release acceptance (QA-only)
- Added pinned, synthetic iPhone PWA storage fixture to staging output only and read-only active Worker aggregate CPU diagnostic. Local generated-fixture and legacy-IDB regressions PASS; physical iPhone and provider gate pending. No application or production change.
- Thêm build variant dừng khởi tạo migration mới nhưng giữ reader/codec, hoàn tất migration đã chuẩn bị, tiếp tục save/checkpoint/CAS chính xác cho owner đã migrate. Giữ luồng gameplay và UI.
- Bắt buộc pair gate, build/test/dry-run và upload version rollback inactive, xác nhận binding/active traffic trước khi publish primary. Không tự rollback hoặc dùng version cũ không hiểu IDB. 
- Local regression IDB, gameplay, cloud, worker shell, asset hash và release pair PASS; full QA exact SHA mới và staging pending. Chưa xác minh iPhone thật/provider; không publish production.

### 31/12/2026 · QA LOCAL-QUOTA — fixture tương thích native IDB
- Cập nhật 4 fixture Recall dùng helper pure production validator thay vì kéo module init browser vào Node. Fixture authenticated bootstrap đọc native durable IDB đúng owner/marker khi boot lỗi và tạo snapshot chưa sync qua gameStorage thực. Giữ mọi assertions, không đổi code production, dữ liệu, hosting hoặc gate release.
- Staging preview SUCCESS; full QA trước sửa fixture 6/8, còn build + button-browser. Local corrected suites/Chromium/WebKit bootstrap PASS; chạy full candidate mới, chưa publish production.

### 31/12/2026 · LOCAL-QUOTA — chủ động dọn media khi lưu IDB bị từ chối
- Bổ sung đường phục hồi riêng cho quota IndexedDB: thử chính mutation trước; chỉ khi người học chọn dọn nội dung tải sẵn và quota tiếp tục từ chối, mới dọn tối đa 128 entry/32 MiB ảnh/âm thanh optional đã xác minh. Không tự xóa media hay tiến trình; giữ shell/JSON/font/các cache khác.
- Đối chiếu owner/epoch/marker/revision, retry đúng mutation một lần, không nhân bản grade. Nếu thiếu chỗ sau khi dọn hoặc worker không khả dụng, giữ draft/bản durable và khả năng xuất cứu hộ. Media có thể phải tải lại khi có mạng; tạm dừng refill 30 phút. Recovery overlay có thể scroll khi màn hình thấp.
- Unit regression và native Chromium/WebKit persistent profile (injected quota refusal, native cache/worker, synthetic media) PASS. Không claim đã tái hiện quota vật lý của iOS; chưa deploy.

### 31/12/2026 · LOCAL-QUOTA — bước nghiệm thu WebKit và chống rollback không tương thích
- Khôi phục chính xác marker IDB của tài khoản đã xác minh nếu chỉ marker mất và cả sáu partition Web Storage đều vắng; sentinel token theo owner phát hiện DB/marker cùng mất hoặc không khớp, không khởi tạo tiến trình rỗng. Bản legacy tự sửa hoặc thiếu xác nhận vẫn fail closed.
- Manifest và worker công bố danh sách format lưu trữ reader hỗ trợ từ chính bootstrap trong release. Kiểm tra trước khi chủ động tải/kích hoạt; giữ shell đang chạy nếu candidate không hiểu bản lưu. Nếu có waiting worker cũ và release mới tương thích, yêu cầu đúng release, không kích hoạt nhầm; thay callback snackbar ngay cả khi hai release dùng cùng nội dung hiển thị.
- Khi offline mở từ bản đã xác minh, kiểm tra lại CAS revision trước khi nhận view; báo storage pressure cho cache cả khi metadata sync gặp quota. Không tự xóa cache/nội dung học.
- Native Playwright WebKit 26.5 và Chromium 158: quota retry, mất marker, incompatible worker bị chặn, compatible update sau đó, persistent profile đóng/mở browser khi offline giữ đúng bàn và reconnect không gửi trùng. Small-media fixture; không giả định đã kiểm tra iPhone thật.

### 31/12/2026 · LOCAL-QUOTA — lưu tiến trình standalone bằng IndexedDB
- Chuyển bốn phân vùng legacy và hai checkpoint Recall của đúng tài khoản standalone đã xác minh sang IndexedDB; giữ nguyên JSON, ID, điểm, lịch ôn, FSRS hiện tại, giao thức cloud và luật chơi. Web Storage chỉ giữ marker fail-closed, codec lossless vẫn là dự phòng nếu chưa migrate và trình duyệt không hỗ trợ hoặc IDB từ chối quota.
- Migration ghi và xác nhận giao dịch trước khi thay marker, đối chiếu byte nguồn trước khi gỡ bản Web Storage dư thừa. Giao dịch CAS revision theo chunk 32 KiB, chỉ ghi phần đổi; không ghi nửa lượt, không lặp mutation khi retry, chặn ghi đè phiên khác.
- Chờ giao dịch trước đồng bộ, xuất/nhập, checkpoint, update/reload có kiểm soát; lỗi thật giữ draft và bản đã lưu trước đó. Nút Tải bản khôi phục xuất file local có cả checkpoint và thao tác chưa lưu, hỗ trợ share sheet iOS; không phải portable archive để tự nhập.
- Cache media tùy chọn dừng trước khi ước tính dung lượng trống còn dưới 32 MiB hoặc nhận tín hiệu quota từ progress; không xóa nội dung đã xác minh hay dữ liệu học.
- Không bật Storage V2/FSRS gate, không sửa DB/server/hosting, không đổi UI ngoài recovery overlay. Chưa deploy; không rollback về shell cũ không hiểu marker sau migration.

### 31/12/2026 · LOCAL-QUOTA khi học liên tục trên iOS/PWA
- Khi bộ nhớ Web Storage từ chối ghi, nén lossless các phân vùng học của đúng tài khoản standalone ngay tại lớp storage (giữ nguyên JSON logic, ID, dữ liệu/grade, lịch FSRS, checkpoint, export và wire protocol); ưu tiên cùng key rồi các phân vùng không đổi, không xóa dữ liệu hoặc cache học để lấy chỗ. Trước khi gặp quota vẫn ghi JSON cũ, không kích hoạt Storage V2.
- Giữ fence, rollback, retry và CAS theo bản JSON đọc được; kiểm tra độ dài/checksum khi mở lại, không đánh đồng quota của app với hết dung lượng iPhone. Metadata IndexedDB chỉ bỏ bản legacy sau commit và kiểm tra giá trị/scope không đổi. Cache media gặp quota dừng warm trong 5 phút, vẫn dùng ảnh đã lưu và tài nguyên online đúng hash.
- Local regression byte budget, 4 hoạt động thật/khôi phục, offline/reconnect, retry và SW cache/update PASS; thêm fixture native quota + update, chưa chạy do thiếu browser binaries. Bản client cũ không đọc được phân vùng đã nén: fail closed thay vì upload snapshot thiếu; rollback client cần bản tương thích hoặc bản lưu đã xuất, không xóa storage. Chưa deploy, chưa xác minh quota vật lý iPhone.

### 31/12/2026 · Regression QA cho nhãn trạng thái và khôi phục
- Khôi phục khoảng cách 16px giữa nhãn kiểu ghép và hướng dẫn/kết quả; giữ nhãn không tương tác. Kiểm tra tự chuyển kiểu và khóa ghi đến khi mở lại, không nới gate.

### 31/12/2026 · Tỉ lệ mặt trời trên thẻ 上, 下 và 午
- Chỉnh tỉ lệ hiển thị ba tranh bị kéo dọc ở 5 ngữ cảnh bài 7, 8 và 14. Giữ nguyên WebP đã duyệt, đường đi của mặt trời trên thẻ vuông, các nghĩa khác và tiến trình học.

### 31/12/2026 · Phục hồi lỗi giữa phiên học – BOOT-ENTRY-cloud-save
- Tách trạng thái bootstrap khỏi overlay phục hồi lưu/cập nhật; giữ nguyên lỗi và CTA retry chính xác, mã LOCAL-QUOTA/ACCESS/CONFLICT/RECOVERY/ACTION không chứa dữ liệu cá nhân. Không ghi lại device ID đã có. Chặn ghi/auto-reload giữa bàn khi danh tính/reset thay đổi; yêu cầu mở lại rõ ràng. Khóa thao tác từ lúc cài snapshot incoming đến reload. Chặn response 200 thiếu danh tính; bảo toàn metadata migration khi giá trị đã đổi, xử lý IndexedDB blocked, lỗi đọc/ghi và retry. Boot asset lỗi ở PWA thử đường kích hoạt đã xác minh trước retry. Không đổi schema, hosting, database, hay tiến độ thật.

### 31/12/2026 · Kiểu ghép đang chơi
- Hiện một nhãn trạng thái Úp hoặc Ngửa, bỏ nút đổi kiểu trực tiếp. Giữ luồng tự chuyển bàn.

### 31/12/2026 · Đồng bộ tiến trình lớn — chia sâu phiên/board
- Tách sâu theo path có validation, signed shell/chunk, batch proof, retry mảnh nhỏ hơn, kiểm tra thiếu/đổi thứ tự/giả mạo và chuỗi nguy hiểm xuyên fragment. Giữ receipt liên kết và exact JSON, CAS, format gzip cũ; hỗ trợ session vượt 384 KB, không tước bỏ checkpoint.
- Bản sao thực 2 MB exact qua client/Workerd/D1 cục bộ; thử phiên riêng 1.44 MB, tổng 3.44 MB exact. Regression all partitions/cross-boundary, không thay dữ liệu thật, không deploy.

### 30/12/2026 · Sửa gốc 503/1102 ở đồng bộ tiến trình lớn
- Packed/large/first/import/xóa hoặc đảo key: prepared snapshot theo fragment có validation và HMAC, cache phần không đổi, final CAS atomic; vẫn dùng single gzip envelope tương thích bản cũ. Raw delta nhỏ có fallback prepared rõ ràng; giữ receipt khi 503 không chắc kết quả, phân biệt lỗi begin/fragment/commit. Không đổi schema, logic học, hosting hoặc dữ liệu thật.
- Kiểm thử bản sao thực 1.999 MB bằng client thật, Workerd + D1 local: exact roundtrip, lần sau sửa một thẻ chỉ chuẩn bị lại một phần, lost response không ghi trùng. Thêm hồi quy synthetic API/client/built Workerd; giữ CTA cập nhật PWA, hash asset mới. Chưa release/đo CPU quota production/kiểm iPhone vật lý.

### 30/12/2026 · Giảm tải ghi tiến trình khi học và ôn
- Bản 11c6f277e1a0 báo SYNC-WRITE-503. Bước đọc đã tối ưu nhưng ghi vẫn gửi và kiểm tra lại cả lịch sử. Mã 503 riêng lẻ chưa xác định được nguyên nhân tại Cloudflare. Bổ sung nhận diện CF1102/1105 ở phản hồi ghi.
- Khi máy chủ hỗ trợ, app gửi thẻ và phiên thay đổi kèm dữ liệu điều hướng cần thiết. D1 cập nhật JSON theo phiên đăng nhập, tài khoản, revision và reset. Bản nén ghép trên Worker, vẫn giới hạn kích thước. Giữ đường ghi đầy đủ cho lần đầu, xóa, đổi thứ tự khóa và máy chủ cũ. Sau lỗi không rõ kết quả phải đối chiếu biên nhận trước khi gửi lại.

### 30/12/2026 · Cập nhật PWA một chạm và đường đọc tiến trình CF1102
- Snackbar phiên bản mới luôn có CTA “Cập nhật ngay” dùng button contract hiện có: tải/kiểm SW chờ, kích hoạt theo thao tác người dùng rồi tự reload khi controller mới sẵn sàng. Chặn lượt học/transaction chưa ổn định và cửa sổ khác; giữ local, pending mutation, lịch học và cache media đã xác minh. CTA vẫn có khi thử lại; lỗi cần update khi boot có action tương ứng.
- Ảnh iPhone bản e12c533da283 xác nhận SYNC-READ-503-CF1102, browser-online. Protocol GET 2 gửi envelope gzip hiện có trực tiếp từ D1 (D1 kiểm shape/size), không HMAC/giải nén/parse toàn bộ payload trong Worker. Browser có hỗ trợ mới tự decode có giới hạn byte/UTF-8/JSON/partition; format hỏng fail closed, không ghi đè tiến trình. GET thường cũng bỏ HMAC; POST CAS/validation và protocol 1 cũ giữ nguyên. Recall preflight dùng cùng đường đọc. Hiện “Máy chủ quá tải” khi CF1102 và tăng backoff, không báo sai mất Wi-Fi.
- Không đổi hosting/domain/DB/schema/flags/tiến trình. Local regression PASS; native browser test bổ sung nhưng môi trường thiếu Chromium binary. Chưa deploy hoặc xác minh CPU/memory thực tế trên Cloudflare/iPhone.

### 30/12/2026 · Gợi ý trước khi giải
- Bổ sung nghĩa tiếng Việt cho 35 ngữ cảnh HSK, bỏ âm lặp trong gợi ý dự phòng. Giữ nguyên giải thích sau khi giải và dữ liệu học.

### 30/12/2026 · Giảm tải GET tiến trình sau khi 503 tái hiện
- GET JSON thường chuyển kiểm tra JSON/partition/byte limit sang D1 read-only; gzip/invalid vẫn codec an toàn. Opt-in tag HMAC exact bytes, owner, revision, receipts và phản hồi compact khi bản server không đổi; cập nhật cache memory sau ACK CAS và vẫn reauth mỗi request, giữ fallback server cũ. Không thay schema/tiến trình hoặc guard.
- Diagnostic chỉ hiện mã CF1102/CF1105 nếu server trả rõ, không ghi nội dung lỗi hoặc ID. Regression local PASS, chưa deploy/kiểm nghiệm iPhone thật.

### 30/12/2026 · Báo phiên bản mới độc lập và giảm tải đọc tiến trình
- PWA kiểm tra release manifest network-only khi mở, trở lại foreground, online và định kỳ; so sánh full release hash của offline shell (bao gồm media) hoặc fingerprint asset đã tải. Hiển thị snackbar có hướng dẫn cập nhật, ưu tiên trên lỗi sync, không ép reload/activate giữa lượt. Bản cũ chưa chứa cơ chế này cần cập nhật một lần.
- GET tiến trình tái sử dụng chuỗi JSON đã giải mã và xác thực thay vì tuần tự hóa dữ liệu lần nữa. Gom đồng bộ snapshot trong lượt học (3,5 giây yên, tối đa 10 giây khi thao tác liên tục); vẫn lưu local mỗi thao tác và giữ owner/epoch/revision/CAS/receipt, không đổi dữ liệu hoặc cấu hình.
- Cloudflare aggregate 12 giờ: 136/859 lượt gọi vượt tài nguyên (diagnostic run 52649065789); chưa quy được từng GET 503 về CPU hay memory. Chưa deploy và chưa xác minh iPhone thật.

### 30/12/2026 · PWA báo offline nhầm, update và snackbar checkpoint
- Trình duyệt báo offline không còn chặn tuyệt đối nút Đồng bộ ngay; tài khoản có local admission và identity hợp lệ thử API mỗi phút khi app foreground, vẫn giữ receipt/CAS/owner/epoch fences. Chỉ lần sync xác nhận thành công mới cho phép tiếp tục autosave khi navigator.onLine báo sai; lỗi transport/online-offline transition thu hồi ngoại lệ. Không ghi đè tiến trình hoặc bật guest sync.
- Gắn update watcher vào đúng service worker standalone, kiểm tra update khi foreground tối đa mỗi 5 phút; không ép skipWaiting/claim/reload. Giảm tải media nền từ 6 xuống 2 request đồng thời. Settings hiển thị hash build + mã lỗi gần nhất (không lưu/gửi thông tin cá nhân).
- Sửa cả snackbar checkpoint #appnotice dùng button contract, text co giãn/nút tự xuống hàng; giữ hành động cũ và không chặn gameplay bên ngoài nút. Giữ #system-notice.

### 30/12/2026 · Snackbar và đồng bộ trong phiên học
- Sửa geometry snackbar dùng chung: bỏ width 100%/margin CTA thừa kế, nút đóng 44px, text co giãn và nút hành động ngắt hàng dưới 520px; giữ màu, button contract và pointer-events không modal. Đóng cảnh báo không tự mở lại với cùng lỗi liên tiếp; trạng thái ở Cài đặt vẫn còn.
- Phân biệt mạng thiết bị tắt với lỗi đọc/ghi API khi Wi-Fi còn. Lượt chạy trên tài khoản đã xác minh thử một GET có deadline, đưa retry sang nền 3–30 giây, không giữ lock qua lần thử dài thứ hai; lỗi POST không rõ kết quả giữ pending mutation và đối chiếu receipt trước khi gửi lại. Không dồn request theo từng thao tác, timer bận tự hẹn lại; giữ guard tài khoản, reset, xung đột, journal, SRS và lưu local.

### 29/12/2026 · Cập nhật browser test đọc/nghe
Sau khi spacing đạt toàn bộ ma trận browser, sửa fixture Phase 6 để thực hiện bước nghe hoặc Xem chữ trước khi trả lời, xác nhận receipt câu và bài nghe riêng. Chỉ test; chưa xác minh browser lại.

### 29/12/2026 · Khép lỗi UI/audio sau QA
Giữ đề ráp chữ ngắn gọn: khoảng sau nhãn lượt 8px; nghĩa/pinyin cùng hàng cách 8px, tự wrap với gap dọc 4px khi hẹp. Giữ spacing HUD và kết quả. Fixture audio theo catalogue mới, thêm hồi quy file ghi âm riêng theo nghĩa. Kiểm thử cục bộ audio/compact-assembly/asset-versions đạt; browser và audit audio CI cần xác minh, chưa deploy.

### 29/12/2026 · Chất lượng giáo trình mở rộng
Kiểm tra kho chữ, nội dung theo nghĩa, câu và media trước khi sinh dữ liệu. Thẻ mở rộng dùng mẹo riêng và giải thích từ ghép theo nghĩa. Đạt test:curriculum, course-quality --decode, asset-versions, compound-notes, character-structures, character-tips, han-viet, game-audio, shared-learning-art, lesson-panels và transfer. Chỉ dùng mẫu giả lập và tài nguyên HSK 1, chưa có gói HSK 2 thật, chưa full QA hay thử iPhone. Không deploy.

### 29/12/2026 · Ôn và khôi phục xuyên cấp
Biên dịch ngân hàng Active Recall và định danh Storage V2 cùng gói. Giữ lịch theo nghĩa, dùng câu đọc/ngữ cảnh của gói, không thêm bản sao cho mục tiêu học lại. Test curriculum với HSK 2/3 giả lập, asset-versions, active-recall, smart-review, recall-catalogue, recall-evidence, recall-checkpoint, storage-model-v2, storage-migration-v2 (local), storage-fsrs-v2 và srs-recall-screening đạt. Chưa có gói thật, chưa kiểm tra iPhone, sync đa thiết bị hay full QA. Không deploy/migrate dữ liệu thật.

### 29/12/2026 · Runtime giáo trình nhiều cấp
Nối gói vào bản đồ, bài học, thẻ dùng chung, hình/âm và câu theo ba mức. Giữ số bài cũ, chỉ nối cuối. Test curriculum (fixture HSK 2/3), asset-versions, lesson-panels và transfer đạt. Chưa tích hợp ngân hàng active recall mới, registry lưu tiến trình đa cấp, chưa kiểm tra thiết bị, full QA hoặc sách thật. Không phát hành gói thật trước khi kiểm tra ánh xạ lưu/khôi phục và nội dung.

### 29/12/2026 · Sửa bàn giao QA 52463750923
- Snackbar mất kết nối/đồng bộ không chặn chạm vào nút học hoặc bàn; các nút Thử lại/Đóng vẫn nhận thao tác.
- Tổng ôn mới có tối thiểu một bàn nhận diện đủ điều kiện ở mỗi nhóm HSK1 trong fixture đã học; chỉ khi không có bàn phù hợp mới tách một bàn theo đúng câu hỏi khả dụng, giữ batch tiền đề, không tách thành bàn lẻ và không thay phiên đã lưu.
- Giữ tâm hình học quân chữ theo yêu cầu bỏ dịch lên 0,1em; giữ khoảng 8px từ HUD đến thanh tiến độ. Sửa fixture thực tế của Cài đặt âm thanh, Recall keyboard/touch và nhãn Tiếp tục, không đổi mặc định âm thanh hoặc lựa chọn đã lưu.

### 29/12/2026 · Chuẩn hóa đầu vào giáo trình
Thêm compiler JSON ngoại tuyến, quy trình mở cấp và test:curriculum vào prebuild. Regression cục bộ đạt trên HSK 1 và fixture HSK 2/3. Chưa có sách HSK 2, gói thật, adapter runtime hay full QA. Giữ nguyên app và tiến trình.

### 29/12/2026 · Font danh sách Bắt mạch
Dùng font hệ thống cho tiêu đề tiếng Việt và pinyin, chỉ đặt lang zh-CN trên chữ Hán. Kiểm tra component Chromium ở 320/402/768px cho bài học, trang ôn và popup đạt. Chưa kiểm tra Safari iPhone.

### 29/12/2026 · Ra phố thử chữ trong bài học
Bỏ khung nhóm và tiêu đề trùng, giữ nút có tiến độ. Kiểm tra cú pháp và renderer cô lập đạt ở trạng thái khóa, mở, hoàn tất. Chưa chạy toàn bộ transfer.cjs hay kiểm tra iPhone.

### 29/12/2026 · Lịch ôn trong thẻ
Gom kỹ năng theo thời gian hiển thị, bỏ mục lồng và mô tả lặp. Giữ tag, lịch FSRS, phần trăm có bằng chứng. Syntax và kiểm thử renderer cô lập đạt cho lịch chung, lịch riêng, xung đột. Chưa chạy toàn bộ collection-dashboard hoặc thử iPhone.

### 29/12/2026 · Tiến độ Ra phố thử chữ
Tách mức đang chọn, kết quả từng câu và gợi ý mức tiếp theo. Ẩn số 0. Đạt node --check và tests/reading-progress.cjs. Chưa kiểm tra giao diện trên iPhone.

### 29/12/2026 · Bắt mạch trong bài học
Liệt kê nhóm liên quan ngay trong bài, mở trực tiếp popup từng nhóm. tests/lesson-usage.cjs đạt 12 bài và popup bài 9. context-practice.cjs:81 lỗi cũ trên HEAD 50a53b9 (đòi bảng thu gọn). Chưa kiểm tra iPhone, chưa deploy.

### 29/12/2026 · Thẻ so âm và kết quả ôn
Đặt pinyin cạnh chữ, gom nghĩa theo từ loại và màu, tăng tương phản. Hiện sẵn bảng so sánh, thẻ đã luyện và cần luyện, quy tắc gợi ý, kết quả đọc, chiết tự ngắn và mẹo. Kiểm tra cú pháp và hai test visible-review, compact-assembly đạt. Chưa thử Safari. Giữ hash fsrs-vendor.js từ manifest.

### 29/12/2026 · Thu gọn bàn ráp và kết quả
Hai trạng thái dùng chung chiều cao tối thiểu 432px, 12 mảnh chia 4 cột. Mở chiết tự để xem thêm. Đã kiểm tra cú pháp và hash file sửa, giữ hash fsrs-vendor.js theo manifest. Chưa đo trên trình duyệt.

### 29/12/2026 · Đợt D · QA sau A–C
Bản chơi thử ngoại tuyến báo chỉ lưu trên máy. Khôi phục đơn vị kỹ năng, giải thích giới hạn của nhận diện và rút gọn tiêu đề thẻ đã luyện. Kiểm tra nhãn zh-Latn, giới hạn bàn chữ 12 và bàn cũ 6, giữ kiểm tra trùng chữ.

### 29/12/2026 · Đợt C · Thẻ, tổng kết và trợ giúp
Thẻ hiển thị bốn ví dụ đầu, mở thêm để xem và nghe các ví dụ khác. Mốc ôn sớm nhất tính cả âm đọc và ngữ cảnh. Giải thích trạng thái và thu gọn chi tiết kỹ năng. Tổng kết tách câu tự đọc đúng khỏi câu cần xem lại. Thêm trợ giúp về gom thẻ, gợi ý và lưu tiến trình. Giữ vị trí bàn phím khi chọn, bổ sung nhãn ngôn ngữ, chế độ giảm chuyển động và tương phản hệ thống. Kiểm tra đúng mục từ trước khi tạo lựa chọn thanh điệu. Không đổi cách tính điểm hoặc lịch SRS.

### 29/12/2026 · Đợt B · Ôn, điều hướng và thao tác
Ẩn mục ôn rỗng, tách số thẻ và lỗi kỹ năng, ưu tiên một hành động chính. Hiện tiến trình bàn đang dở, số thẻ còn thiếu khi đang gom, hướng xử lý một bộ thủ và lối về Dạo hẻm. Giữ lịch SRS, mốc 6 và cách mở nhóm nhỏ. Tiếp tục theo hoạt động, giải thích nhóm khoá, hiển thị tiến độ đọc ba mức và gợi ý. Chặn nút bàn cũ, gợi ý và chơi lại khi đang chấm.

### 29/12/2026 · Đợt A · Lưu tiến trình và phục hồi
Giữ trạng thái mạng ở Cài đặt sau khi snackbar ẩn. Phân biệt nối mạng, chờ đồng bộ và máy chủ xác nhận. Chặn bấm lặp, thử tải lại tranh trên bàn, xác nhận nhập và xoá theo phiên. Phần đọc báo lỗi ghi và cho thử lưu lại mà không chấm lại. Giữ kiểm tra tài khoản, checkpoint và lịch SRS.

### 29/12/2026 · Snackbar toàn app
Báo mất mạng, nối lại, lỗi lưu và đồng bộ, hết phiên, xung đột và cập nhật PWA. Dùng nút đồng bộ và đăng nhập hiện có. Ưu tiên thao tác cứu lượt ôn. Không ép tải lại. Đạt system-notice.cjs, asset-versions.cjs và standalone-offline-shell.cjs. Chưa kiểm tra giao diện trên trình duyệt hoặc iPhone.

### 29/12/2026 · Nhận diện âm đọc
Bốn lựa chọn cùng âm, chỉ đổi thanh. Luân phiên âm tiết có dấu theo lượt ôn. Với nhiều cách đọc, dùng cách đầu và loại các cách đúng còn lại khỏi nhiễu. Đạt node --check và 1.468 ca scripts/test-srs-tones.mjs. Chưa thử iPhone.

### 29/12/2026 · Tự nối lại đồng bộ khi ôn
Lỗi mạng tạm thời khi đọc hoặc ghi sẽ được thử lại sau 3 giây, tăng dần đến 30 giây khi app đang mở. Giữ quy trình kiểm tra tài khoản và biên nhận. Kiểm thử giả lập trong cloud-save.cjs, chưa nghiệm thu trên iPhone thật.

### 29/12/2026 · Tổng kết và nhóm đọc
Bốn chỉ số chia 2×2 trên điện thoại. Thu nhỏ dấu, căn đều các nút kể cả Ra phố thử chữ và chỉnh khoảng đệm mục ưu tiên.

### 29/12/2026 · Bàn chữ
Bỏ dịch chữ lên 0,1em. Bàn nhận mặt chữ mới v2 tối đa 12 cặp, giữ v1 6 cặp. Ráp chữ tối đa 12 mảnh kể cả nhiễu đã học, tối đa 12 câu mỗi lượt cân bằng mới. Đạt kiểm tra cú pháp, 160 ca chia bàn và 3 ca chọn nhiễu. Chưa xác minh iPhone.

### 29/12/2026 · Ra phố thử chữ
Gộp nghe, xếp câu, điền từ và ráp lời đáp vào lượt học và nhóm ôn. Tính mỗi câu một lần, lưu kỹ năng cùng kết quả đầu. Giữ lượt đọc ngắn và dữ liệu cũ. PASS tests/transfer.cjs, 34 hash. Chưa chạy trình duyệt hoặc iPhone, chưa deploy.

### 28/12/2026 · Sửa căn giữa ô vuông trên WebKit khi nghiệm thu
Mặt quân của bàn hình vuông dùng bốn cạnh thay cho chiều cao phần trăm trong nút aspect-ratio. Giữ inset 5px khi hiện chữ/úp, inset 0 khi hiện tranh; giữ bố cục, hit area và gameplay. Tăng hash cache. Thêm chẩn đoán tâm và kích thước trong browser test; fixture offline đợi đồng bộ online ổn định trước khi reload thường, vẫn kiểm offline media, reload, CAS reconnect và login gate.

### 28/12/2026 · Căn giữa nét chữ trên quân
Căn tâm thị giác Hán tự trên component quân chung bằng bù 0,1em theo cỡ chữ; dùng cùng markup khi lật/gợi ý, giữ kích thước, tranh, màu, hit area, cách chấm và checkpoint. Base 430522ce. Chromium fixture 320/390/430/820/1440 px PASS; lật/gợi ý thật của renderer 390/820/1440 PASS; 8 chữ báo lỗi lệch tâm nét khoảng -1,5 đến +0,25 CSS px sau sửa (trước +2 đến +3,75). PASS vocabulary-tint, syntax và 34 hash. Chưa thử Safari/WebKit và iPhone thật; không chạy full QA hoặc deploy.

### 28/12/2026 · Ráp cụm phản hồi hội thoại
21 đoạn, hai cách ráp mỗi đoạn, giữ vế cố định ở câu dài. Cho sửa một lần, lưu kết quả đầu và loại lỗi trong lịch sử luyện thêm. Không tác động SRS. PASS transfer và 34 hash. Chưa kiểm tra iPhone.

### 28/12/2026 · Batch 9 thời gian
Thay 上, 午, 下, 早 (hai ngữ cảnh), 早上, 时, 间, 现. Đã thay 80 tranh, còn 11 tranh ưu tiên cần rà. Xem 48px. PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · 38 câu tự gõ
Chấp nhận biến thể theo từng câu đọc và nghe, giải thích nhầm vai trò, thiếu/thừa, lặp, đảo chữ. Giữ nguyên chấm điền từ và SRS. PASS transfer (274 câu, 15 bài), asset-versions (34). Chưa thử iPhone.

### 28/12/2026 · Batch 8 trường học
Thay 小学, 中学, 大学, 校, 读, 习, 生 (người học), 院. Đã thay 71 tranh, còn 20 tranh ưu tiên cần rà. Xem 48px. PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · Luyện thêm trong Ra phố thử chữ
Thêm nghe hiểu, sắp xếp theo lời đọc, điền từ và gõ lời đáp theo mẫu, tối đa 6 câu. Lưu riêng từng dạng trong lịch sử, không ghi điểm SRS. PASS transfer, 34 asset, Chromium 320/390/430 với 1 hội thoại và giọng đọc giả lập. Chưa thử iPhone và âm thật.

### 28/12/2026 · Hoàn tất batch 7
Thay 去年, 今, 明年 bằng lịch 12 tháng không ghi năm. Đã thay 63 tranh, còn 28 tranh ưu tiên cần rà. Xem 48px. PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · Ra phố thử chữ – mục tiêu và hồ sơ
274 câu có mục tiêu xác định, 7 câu đối chiếu mới. 236 câu có lựa chọn hoặc đáp án nhiễu đã gắn nhãn. Hồ sơ ngữ cảnh hiển thị tra từ và tự đọc, giữ điểm SRS. Gợi ý mức dựa trên 3–5 câu gần nhất, ngưỡng tự đúng 80%. PASS transfer và asset-versions, chưa thử iPhone.

### 28/12/2026 · 6 tranh lịch
Thay 昨天, 今天, 明天, 星期, 月, 期. Chờ duyệt 去年, 今, 明年 không ghi số năm. Còn 31 tranh cần rà hoặc duyệt. Xem 48px. PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · Ôn câu thay thế
127/267 câu có mục tiêu luyện, 83 câu hỗ trợ nhãn ôn khi chọn sai hoặc gõ trúng phương án nhiễu. Hoãn câu gốc 3 ngày khi tự đúng câu thay thế, 1 ngày nếu cần hỗ trợ hoặc sai. Giữ kết quả gốc. PASS transfer, asset-versions. Chưa thử iPhone.

### 28/12/2026 · 9 tranh di chuyển
Thay 车, 出租车, 开车, 坐 (đi bằng phương tiện và ngồi), 火车, 飞机, 机场, 大兴机场. Xem 48px. PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · Hội thoại và lỗi đọc hiểu
Thêm 4 đoạn khó, tách lượt hỏi đáp A/B, nhận diện 6 nhóm lỗi trên 17 câu có đáp án nhiễu xác định. Ưu tiên câu cùng mục tiêu khi đến hẹn. Không lưu nội dung gõ, không đổi SRS từ. PASS transfer và asset-versions. Chưa thử iPhone.

### 28/12/2026 · Ra phố thử chữ
Tách tiến độ và tự làm đúng, thống kê câu chứa từ ở cả ba mức. Nhóm ưu tiên nghỉ 1/3/7/14 ngày, chọn câu khác cùng mục tiêu nếu có. Điều chỉnh tình huống lịch học, gọi món, xác nhận nơi gặp. Không ghi điểm từ. PASS transfer và asset-versions cục bộ, chưa thử iOS.

### 28/12/2026 · Bắt mạch dùng từ
Thêm tiến độ từng câu, dấu đúng/sai, xem trước chữ đồng âm, tách giải thích và bổ sung hiệu ứng chuyển bước, nghe xong. Nút chính sát thanh điều hướng trên điện thoại. Không đổi cách chấm. Regression context-practice và hash 34 tài nguyên đạt. Đo bố cục mẫu Chromium 320/390/430 px, còn kiểm tra âm thanh và thao tác trên iPhone thật.

### 28/12/2026 · 9 tranh đi chợ
Bản màu 3 đã duyệt cho 苹果, 水果, 果, 多 (nhiều), 少, 斤, 买, 卖, 钱. Giữ 多 dạng hỏi. Cập nhật cache, giữ tranh trên bàn mới và cũ. Xem 48px. PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · 9 tranh đồ ăn
Thay 米, 饭 (bữa ăn), 米饭, 饺, 饺子, 包子, 面, 面条儿, 饭 (thành phần). Giữ 条. Cập nhật cache và hiển thị tranh khi chung bàn mới/cũ. Xem 48px, PASS shared-learning-art, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · Gợi ý bàn cũ
102 nghĩa rút gọn trên ô thay tranh dễ nhầm. Giữ nhãn đầy đủ cho trình đọc màn hình và khi trùng gợi ý. PASS shared-learning-art, card-gallery, lesson-image-contexts, vocabulary-tint, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa kiểm trực quan iPhone. Không deploy.

### 28/12/2026 · Chữ trong ô vuông
Cỡ chữ theo mặt ô cho từ dài và nghĩa tiếng Việt dự phòng. Tính kích thước lý thuyết 178 mục × 8 độ rộng. PASS shared-learning-art, vocabulary-tint, standalone-offline-shell, asset-versions, round-results, dependency-batches. Chưa kiểm trình duyệt, iPhone hay nghĩa dài trên bàn lưu cũ. Không deploy.

### 28/12/2026 · Ô lật vuông
Bàn chữ–hình dùng ô 1:1 cả khi úp và mở, giữ trọn tranh và số cột hiện có. PASS shared-learning-art, standalone-offline-shell, asset-versions, round-results, dependency-batches. Đã rà CSS các breakpoint, chưa kiểm trực quan trên trình duyệt hay iPhone. Không deploy.

### 28/12/2026 · Tile hình và 上课
Giữ trọn tranh trong khung dọc bằng contain, căn giữa. Thay tranh 上课 đã duyệt, hoàn tất 9 tranh trường học. Base f9f54a8. PASS dependency-batches, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results, shared-learning-art. Chưa kiểm trình duyệt/iPhone, không deploy.

### 28/12/2026 · 8 tranh trường học
Thay 学生, 老师, 同学, 学校, 下课, 学习, 读书, 写. Giữ nguyên 上课 chờ duyệt. Cập nhật cache và giữ tranh khi cùng bàn. Base 43ba711. Xem ở 48px, PASS dependency-batches, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results. Chưa kiểm iPhone thật, không deploy.

### 28/12/2026 · 医 trong bài 11
Thay tranh ngành y bằng sách xanh và ống nghe đã duyệt. Giữ tranh thành phần chữa bệnh. Base da1327d. Xem 48px, PASS dependency-batches, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results. Chưa thử iPhone thật, không deploy.

### 28/12/2026 · 8 tranh y tế được duyệt
Thay 医院, 医生, 胡医生, 病人, 看病, 看 trong 看病, 生病 và 病 độc lập. Giữ ảnh 医 chờ duyệt. Cập nhật phiên bản cache ảnh, giữ hình trên bàn đã lưu và bàn mới. Base bde28e7. Xem 48px, PASS dependency-batches, card-gallery, lesson-image-contexts, standalone-offline-shell, asset-versions, round-results. Chưa kiểm iPhone thật, không deploy.

### 28/12/2026 · Thay 9 tranh thời gian đã duyệt
Thay WebP 360px cho 点 (giờ), 分 (phút), 钟, 时间, 现在, 分钟, 上午, 中午, 下午. Tăng phiên bản ảnh, giữ hình khi gặp nhau trên bàn mới và cũ. Không đổi cách chia bàn. Base c8cf10b. Xem ở 48px. PASS card-gallery, round-results, dependency-batches, standalone-offline-shell, asset-versions và lesson-image-contexts (tách kiểm tra bàn 6 cặp và cách chia cũ, 23884 bàn trộn/tổng ôn/đến hạn, 3159 cửa sổ luyện lại). Chưa thử iPhone thật, không deploy.

### 28/12/2026 · Phase 8.1 — Báo cáo lịch sử học cục bộ
Chạy node scripts/learning-validation.mjs <file.json> với bản xuất v1. Tổng hợp lựa chọn đã xác minh theo kỹ năng, tách gợi ý, lần đọc đầu và nguồn tiếp xúc mẫu. Đếm thẻ đã trả lời trong kiểm tra đến hẹn theo ngày Việt Nam, không bao gồm mọi hoạt động ôn. Không suy ra khả năng tự nhớ, câu mới độc lập hoặc thời gian học. Base 724f0f6. PASS tests/adaptive-learning.mjs và chạy cục bộ trên bản xuất lịch sử. Không lưu bản xuất hoặc số liệu cá nhân vào repo. Chưa có so sánh trước/sau.

### 28/12/2026 · Rà tranh ở 48px
Xem 543 ảnh khác đường dẫn của 653 lượt thẻ trên 4 bảng thu nhỏ. Thêm 9 nhóm cảnh và 13 gợi nghĩa ngắn ở phần hiển thị khi trùng cảnh. Giữ ảnh gốc, cách chia bàn, lịch ôn. Base 9d279717. PASS dependency-batches (kiểm tra đường dẫn nhóm và chú thích), card-gallery, assembly-review, round-results, game-audio, asset-versions. Chưa thử thiết bị hoặc đo tỷ lệ nhận diện với người học.

### 28/12/2026 · Tranh dễ lẫn trên cùng bàn
Đối chiếu 653 lượt thẻ với 543 đường dẫn có file, xem mẫu 24 ảnh thu nhỏ. Phân biệt cảnh nghề y, mắc bệnh và thời gian khi cùng bàn bằng chú thích sẵn có ở Nhớ chữ đơn và lời gợi nghĩa ở bàn cũ. Giữ cách chia bàn và tranh gốc. Base 1dae7249. PASS dependency-batches, card-gallery, assembly-review, round-results, game-audio, asset-versions. Chưa rà tay toàn kho hay thử iPhone thật.

### 28/12/2026 · Ra phố thử chữ theo nghĩa trong câu
Mức Trung bình và Khó chọn thẻ 在, 了, 和, 要 theo cách dùng thay cho thẻ đầu tiên gặp trong kho. Gợi ý và Phân tích phân biệt hai vai trò 在 ngay trong cùng đoạn. Sửa viết hoa bản dịch. Giữ nguyên câu Hán và lịch sử.
Base 902ab6f. PASS transfer (gồm kiểm tra nghĩa và 45 tổ hợp bài/mức), reading-drawer, pattern-highlights, card-gallery và asset-versions. Xem mẫu sáu ảnh thu nhỏ. Chưa kiểm tra iOS thật, toàn bộ tranh hoặc âm thanh bằng tai.

### 28/12/2026 · Tổng ôn và cập nhật offline
Ưu tiên bàn chữ đủ điều kiện có nhiều thẻ đến hạn nhận mặt nhất, giữ thứ tự khi hòa và chỉ thay bàn nếu đạt toàn bộ. Khi chuyển cache, tiếp tục sao chép sau lỗi từng file và giữ cache nguồn nếu có lỗi để thử lại lần kích hoạt sau.

### 28/12/2026 · Rút gọn kho Ra phố thử chữ
Bỏ sinh hàng loạt biến thể thay từ. Lọc theo vai trò và dấu hiệu ngữ pháp trước khi chia nhóm, tính tiến độ và chạy liên mức. Giữ dữ liệu lịch sử gốc. Khi đã học đủ thẻ, còn 102 câu Dễ, 63 Trung bình, 66 Khó.

### 27/12/2026 · Học và ôn ngoại tuyến
Bản Cloudflare đăng nhập Google: tải giao diện HSK1 theo release, chuẩn bị tranh/âm thanh và dữ liệu tĩnh trong Cache Storage; xác nhận mức sẵn sàng trong Cài đặt. Tài khoản đã đồng bộ trên thiết bị có thể mở lại và học/ôn khi mất kết nối, lưu tiến trình bằng adapter local hiện có, tự đồng bộ qua CAS khi có mạng. Không cache API, cookie, HTML đăng nhập hay dữ liệu tài khoản; giữ các chốt bảo vệ journal/epoch/owner và không cho phiên chưa xác minh mở dữ liệu offline. Lần đầu cần mạng để đăng nhập và tải nội dung. Không thay gameplay, SRS, schema, hosting hay dữ liệu người học.

### 27/12/2026 · Nhớ chữ đơn
Phiên học, trộn bài và tổng ôn mới chia đều tối đa 6 cặp, giữ hai chế độ cùng bộ chữ. Chỉ tách chữ viết giống hệt nhau, giữ tranh và thêm chú thích khi cảnh dễ lẫn. Thay 6 tranh theo nghĩa của 关, 呢, 胡, 现 và hai ngữ cảnh của 生. Phiên đang chơi giữ số bàn cũ. Không đổi lịch ôn.

### 27/12/2026 · Mẹo tự nhớ HSK1
Rà 316 mục chữ, viết lại 139 mẹo chữ và 194 mẹo từ ghép. Thêm 23 mẹo theo nghĩa thẻ, phân biệt đuôi âm và nghĩa chữ trong từ. Mẹo dựa vào hình, âm hoặc thứ tự ngay trên thẻ. Không dùng liên tưởng làm từ nguyên.
Kiểm tra node --check hai file nội dung, node tests/character-tips.cjs (653 thẻ, gồm thẻ thành phần) và node tests/compound-notes.cjs đạt. Chưa chạy trình duyệt.

### 27/12/2026 · Ra phố thử chữ xuyên suốt bài
Tự chuyển Dễ → Trung bình → Khó trong cùng hộp đọc, bỏ qua mức đã làm hết hoặc chưa đủ từ. Gộp kết quả cuối bài. Câu bỏ qua để lần sau. Nhóm ôn độc lập giữ nguyên.

### 27/12/2026 · Âm báo khi trả lời Ra phố thử chữ
Bài học và ôn tập phát âm đúng hoặc sai một lần khi chọn hoặc gõ đáp án, kể cả sau khi mở Phân tích. Dừng giọng đọc còn phát khi nộp nếu bật hiệu ứng. Giữ nguyên cách chấm điểm.

### 27/12/2026 · Mẹo nhớ chữ đơn
Thay liên tưởng phụ thuộc từ ghép bằng dấu hiệu trên mặt chữ, sửa cả mẹo theo ngữ cảnh. `node tests/character-tips.cjs` kiểm tra 316 mục và các ngoại lệ. `node --check public/character-structures.js` đạt. Chưa kiểm tra giao diện.

### 27/12/2026 · Đa dạng cấu trúc Ra phố thử chữ
Thêm 60 tình huống có khung cú pháp. Mỗi lượt trong bài lấy một câu mỗi khung, luân phiên biến thể theo lịch sử. Nhóm đọc ở tiệm cũng tách các câu trùng khung. Giữ lịch sử theo nguyên văn.

### 27/12/2026 · Khung phân tích Ra phố thử chữ
Gắn vai trò cú pháp cho 444 câu nâng cao theo 74 mẫu, sửa nhãn 在, 给, 和 theo ngữ cảnh và phân biệt cụm từ, lời giao tiếp.

### 27/12/2026 · Ra phố thử chữ theo vốn từ tích lũy
Thêm 90 biến thể Trung bình và 90 biến thể Khó trên 15 bài. Mỗi bài có mẫu riêng kết hợp từ cũ từ bài 2. Không tính câu bài trước thay cho mức nâng cao còn thiếu.

## 26/12/2026 — Ôn đến hẹn: hoàn tất kiểm tra luồng & xung đột đồng bộ
- Không lưu điểm từ bản cũ khi cloud đã đổi hoặc giao dịch khác còn đang xử lý; giữ lượt đang ôn để cập nhật tiến độ một cách an toàn. Khi hai bản đã ghi offline thực sự xung đột, giữ cả hai và cho mở bản trên máy để xuất tiến trình, không tự ghi đè.
- Chỉ bỏ qua thẻ đã đổi lịch/được kiểm tra ở phiên khác; giữ nguyên các câu và đáp án hợp lệ. Nếu mọi thẻ đã bị thay thế, kết thúc lượt không chấm thêm điểm.
- Tính FSRS theo thời điểm trả lời/đánh giá thực tế qua nửa đêm. Game chữa lỗi đã đóng mà chưa chấm kỹ năng không được làm mất thẻ quên nguồn.
- Kiểm tra 28 suite liên quan, gồm 32 tình huống account/boot, nhiều lượt không lặp thẻ cùng ngày, batch chữa lỗi, khôi phục sau reload và cả hai trường hợp lượt xung đột một phần/toàn bộ. Không sửa dữ liệu, lịch theo kỹ năng, schema, hosting; development only, chưa deploy.

## 26/12/2026 — Tiếp tục lượt ôn đang dở
- Kiểm tra âm & ngữ cảnh lưu thứ tự câu/lựa chọn và màn đáp án; quay lại hoặc reload vẫn tiếp tục đúng vị trí, kể cả qua ngày mới. Kết quả và checkpoint cùng một giao dịch, phục hồi từ bằng chứng FSRS nếu app bị tắt giữa hai lần ghi.
- Không chấm lại câu đã lưu hoặc thẻ đã đổi lịch; giữ lượt đóng để phiên khác không phục hồi nhầm. Kiểm tra dữ liệu nhập và hợp nhất checkpoint nguyên khối.
- Bàn ghép ôn thông thường giữ nguyên các cặp đã giải và tile đang lật sau reload nếu mục tiêu không đổi. Lịch ôn, tiến trình thật và hosting không thay đổi. Development only.

## 26/12/2026 — Khôi phục khi lưu lượt ôn bị chậm hoặc mất mạng
- Giới hạn chờ khóa giữa tab/PWA: đồng bộ nền 10 giây, mỗi khóa hoàn tất lượt ôn 5 giây. Chỉ hủy yêu cầu chưa được cấp khóa; không hủy giao dịch đã chạy.
- Kiểm tra cloud trước khi gửi kết quả dùng một lượt 5 giây; lỗi mạng có thể lưu kết quả tại máy nếu không có giao dịch cần phục hồi. Đổi tài khoản/reset epoch không được ghi đè bằng bản cũ.
- Thử lại đúng kết quả trên màn hình hiện tại nếu chắc chắn chưa ghi; giữ cơ chế phục hồi chính xác nếu chưa biết giao dịch đã thành công hay chưa. Ngăn lưu chồng giao dịch đang chờ xác nhận.
- Thêm regression khóa, mạng và retry; giữ nguyên lịch ôn, thiết kế, database và tiến trình hiện có. Development only, chưa deploy.

## 26/12/2026 — Giảm dung lượng FSRS và bảo toàn bằng chứng khi sync
- Tách cờ giao dịch legacy khỏi cờ lưu bằng chứng bất biến của Storage V2; lịch sử legacy mới trở lại checkpoint + 8 sự kiện gần nhất, vẫn giữ nguyên đường rollback khi lưu lỗi.
- Giữ nguyên bằng chứng đã lưu dạng retained, ghi sự kiện mới một lần, merge cả hai dạng lưu giữa thiết bị thay vì đánh mất observations; vẫn giữ nguyên quy tắc lỗi thắng nếu trùng bàn. Không chuyển đổi/xoá dữ liệu cũ.
- PWA mở qua ngày mới dọn render cache của phiên đã hoàn thành ngày trước ngay khi về màn hình ngoài game, giữ mọi lượt đang dở, kết quả, lịch sử và receipt.
- Regression dung lượng, FSRS, sync, V2, khôi phục, codec và phiên qua nửa đêm. Không thay kiến trúc lưu trữ/hosting hoặc deploy.

## 26/12/2026 — Ôn đến hẹn qua ngày mới
- Ghi thời điểm trả lời riêng từng kỹ năng trong game, không dùng thời điểm cập nhật chung của phiên để xác định đã ôn hôm nay. Giữ lượt đang dở qua nửa đêm và tính thẻ thực sự ôn hôm nay vào giới hạn 60, không tính lại thẻ đã nhận cùng ngày; thẻ luyện chữa lỗi và phần phụ trợ không trở thành lượt ôn mới.
- Hợp nhất thời điểm giữa hai bản lưu theo từng kỹ năng mà vẫn giữ ưu tiên kết quả quên, kiểm tra khóa và thời điểm trong cả import client/server; bản lưu cũ dùng bằng chứng FSRS thực có, không đoán ngày cho lượt cũ qua hôm sau.
- Thêm regression nửa đêm, khôi phục, merge, validation, và tách thời hạn FSRS với lượt ôn hiển thị. Không đổi schema database, không deploy.

### 26/12/2026 · Sửa vòng lặp Ôn đến hẹn và hạn mức chung
Tách lịch FSRS từng kỹ năng khỏi điều phối trong ngày. Một lần kiểm tra thường/thẻ/ngày, giãn cách cả mặt chữ trùng giữa sense ID nhưng không gộp nghĩa hay bằng chứng. Thẻ quên chỉ vào hàng chữa lỗi; bộ thủ lẻ có đường kiểm tra lại chủ động từ ngày sau. Lỗi ráp độc lập chuyển sang game ráp thay vì mắc kẹt ở câu chọn cấu tạo. Hạn mức 60 dùng chung cốt lõi, âm/ngữ cảnh và game trực tiếp; dashboard/ngăn ôn cùng số thẻ, ghi rõ phần để ngày sau. Giữ lịch FSRS và phiên đang dở, không sửa bản lưu người học.

### 23/12/2026 · Tag trạng thái trí nhớ
Dùng cùng tag trạng thái 5 màu (xám, xanh dương, vàng, đỏ, xanh lá) ở tiêu đề disclosure chi tiết thẻ và chú giải Bộ sưu tập; giữ nhãn chữ, hình học tag hiện có, trạng thái gập và logic FSRS. 

### 23/12/2026 · Hướng dẫn bộ sưu tập
Tách hướng dẫn FSRS thành hai mục thu gọn: bốn cấp thẻ dùng rank chip hiện có, năm trạng thái trí nhớ dùng hàng kỹ năng và diễn giải ngắn. Giữ mốc 3/14/45 ngày, mục tiêu 90%, cấp thẻ khác lịch ôn; không đổi logic, dữ liệu hay legacy. 

### 23/12/2026 · Batch trạng thái trí nhớ & cấp thẻ
Tách cấp sưu tầm 4 mức khỏi trạng thái FSRS (chưa đánh giá / đang ghi nhớ / cần củng cố / cần học lại / nhớ vững). Mốc 90%, giữ ngưỡng cấp 3/14/45 ngày; không nâng khi chưa đủ bằng chứng từng kỹ năng cốt lõi, không hạ chỉ vì đến hẹn hoặc thiếu dữ liệu; hạ tối đa 1 cấp khi một kỹ năng thực sự quên và độ bền xuống dưới ngưỡng. Khoá lịch kế thừa của kỹ năng chưa đo khi nhận lần đo cốt lõi đầu tiên; không cộng 1/3/7/14 ngày cho kỹ năng khác. Phân biệt tự đánh giá, lựa chọn, ghép thật, gợi ý; tự báo nhớ mới không kéo lịch quá 1 ngày. Âm đọc và ngữ cảnh có lịch riêng từ câu hỏi có đáp án trong ngân hàng đã có, chỉ chấm đúng nghĩa thẻ duy nhất, tối đa 6 thẻ/lượt, cùng hạn mức 60 thẻ khác nhau/ngày, không chấm giả kỹ năng ghép. Bộ thủ/câu thiếu dữ liệu không bị gán điểm. Chi tiết thẻ gập ở cuối, thống kê bộ sưu tập dựa trên trạng thái chứ không dựa trên màu khung. Giữ dữ liệu và mốc cũ, tương thích nhập/xuất và replay server. Không reset, không sửa D1/hosting. Chưa hiệu chỉnh ngưỡng từ dữ liệu học thật; cần kiểm thử thiết bị và sync trước production.

### 22/12/2026 · Sửa tràn nhóm đọc
Giới hạn cột nhóm, cho câu mẫu xuống dòng và chỉ lấy câu đầu của đoạn. Bánh răng cuộn cùng đầu trang đọc. Test reading-drawer với đoạn mức Khó, syntax và stamp đạt. Chưa xác minh Safari thật.

### 22/12/2026 · Ra phố thử chữ
Đưa số câu đã đọc và thanh tiến độ vào từng mức. Mỗi nhóm hiện một câu mẫu, gọn số câu mới, giữ ưu tiên và từ cần ôn. Kiểm tra reading-drawer, syntax và stamp đạt. Chưa thử Safari thật.

### 22/12/2026 · Vuốt ẩn Thẻ vừa ghép
Vuốt lên, trái hoặc phải 40 px để đóng popup chung trên di động. Giữ chạm mở chi tiết và tự ẩn 5 giây. 8 ca mô phỏng, game-audio và stamp đạt. Chưa thử iPhone thật.

### 22/12/2026 · Tự lên staging
Sau mỗi task hoàn tất, tự đưa development lên staging và kiểm tra workflow preview. Production vẫn chờ “Chốt deploy”.

### 22/12/2026 · Âm thanh luyện tập
Thêm tiếng gõ quân tổng hợp Web Audio khi mở màn, trả lời đúng và hoàn thành. Giữ âm sai, ưu tiên phát âm khi ghép. Kiểm tra trí nhớ, luyện ngữ cảnh và đọc dùng mốc 80% và 100% cho hai mức thưởng cao nhất. Khi đọc chỉ tính câu tự đọc đúng. Bàn ghép thưởng riêng khi không sai và không gợi ý. Không thêm file ngoài. Base 95adb3654899806a8834c8dc32e22e06cdc77a91. Local game-audio, context-practice và stamp --check đạt. Cần nghe thử loa iPhone/PWA, chuyển màn và cân âm với giọng đọc. Chưa staging hay production.

### 22/12/2026 · Ôn đến hẹn — bớt chữ, rõ lượt luyện
Chip phân loại lỗi, thanh gom thẻ và sơ đồ game chung Bộ thủ → Ghép chữ → Ghép từ với số bàn thực tế; chỉ hiện các bước áp dụng. Rút gọn trạng thái kiểm tra, chờ, ôn trực tiếp và tiếp tục, giữ nguyên CTA, thứ tự ưu tiên, button contract và quy tắc chọn nhóm. Không còn ghi nhầm bắt buộc cùng dạng lỗi ở kết quả kiểm tra.

### 22/12/2026 · Luyện thẻ quên — gom chung các từ sai
Tích đủ 6–12 thẻ sai khác nhau qua nhiều lượt kiểm tra, không tách theo kỹ năng. Một thẻ sai nhiều kỹ năng chỉ đếm một thẻ; nhóm backlog lớn ưu tiên chung bộ thủ/chữ và tránh đuôi lẻ. Một lượt chơi lần lượt ôn các bộ thủ chung, ráp/nhận diện chữ tương đương một lần và ghép toàn bộ từ đích; chia bàn cân đối tối đa 12 mục thay vì cắt lượt vì tổng 36 mục. Meter theo số thẻ thật, giữ checkpoint/đại diện chữ khi reload và nguồn lỗi từng kỹ năng. Không đổi planner Ôn bằng game trực tiếp hay các lượt cũ.

### 22/12/2026 · Luyện thẻ quên — ôn lại cấu tạo
Lượt chữa thẻ quên mới dựng chuỗi từ bộ thủ → ráp chữ → nhận diện chữ → ghép từ đích (cụm ngắn trước từ dài), kể cả tiền đề đã thu thập; chỉ luyện cấu tạo liên quan đúng thẻ sai. Không kéo thẻ đúng ngoài chuỗi, không tính thêm FSRS success từ tiền đề đã học. Giữ chuỗi qua reload sau chấm kỹ năng đích, giữ checkpoint đã có. Giới hạn 12/36 tính trên chuỗi thật; cho luyện nốt chữ/từ lẻ có chuỗi khi hết thẻ mới để kiểm tra. Ôn trực tiếp, screening và các luồng khác không đổi.

### 22/12/2026 · Ra phố thử chữ — tiến trình ba mức
Hàng bài học và ngăn Ra phố thử chữ hiện riêng số câu đã trả lời/tổng số câu của Dễ, Trung bình, Khó. Không đếm câu chỉ mở, không cộng trùng khi trả lời lại; mức chưa đủ câu ghi rõ. Hàng chỉ hoàn thành khi đã trả lời hết tất cả câu khả dụng. Dùng đúng phạm vi bài/fallback của reader, cập nhật tại chỗ khi đóng, giữ style và lịch sử hiện có.

### 22/12/2026 · Phase 7.5 · Accessibility, hiệu ứng và hiệu năng
Phase 7.5 — Accessibility, motion & performance: bàn ráp dùng lại node slot/piece/check/help trong cùng task; cập nhật filled, glyph, aria-label, aria-pressed, disabled và lời hướng dẫn tại chỗ, không dựng lại prompt/nạp audio trên mỗi thao tác. Tạo lại đúng khi đổi task, DOM thay thế, restore hoặc reveal; không đổi pool, cấu tạo, cách chấm, hint hay checkpoint. Dùng focusForKeyboard để chọn mảnh → ô trống → mảnh còn dùng được hoặc Kiểm tra → Mở thẻ, trở lại mục tiếp theo sau popup và CTA khi hoàn thành; không ép focus khi chạm/chuột hoặc restore. Thêm tên trợ năng cho dialog/thẻ tiến độ/bàn, aria-valuenow/max/text theo số mục thật, lang mặt chữ và mặt úp, đồng bộ label hint với mặt thật được lộ rồi che lại. Reduced motion bỏ đo layout và 200ms chờ ghép đúng nhưng giữ transition/checkpoint/acknowledgement, giữ đủ 650ms nhìn lỗi, không replay reveal; audio/preference giữ nguyên. Garden projection đếm mastery một lần mỗi mục hiện hữu, cache kích thước catalogue bất biến và giữ pile DOM khi markup không đổi, invalidation khi đổi nội dung/ẩn/hiện. Không đổi style, schema, SRS, nội dung, cấp thẻ, storage, data, hosting/flags.

### 22/12/2026 · Phase 7.4 · Dạo hẻm và phần thưởng
Phase 7.4 — Gamification & town: sửa nguyên nhân mèo biến mất sau card overlay (overlay giữ nguyên map DOM), di chuyển chính button đã có tới sân tiếp theo cùng block hoặc vị trí paperwood pilot; giữ ngẫu nhiên vị trí/mèo, dữ liệu sessionStorage cũ, không dựng lại bản đồ/cuộn hoặc ghi điểm khi xem thẻ. Vẫn loại thẻ vàng khỏi lời mời của mèo, toast chỉ nói về thẻ từ đã học, không tuyên bố nhớ hết; lời mời xem lại không ép ôn. Thêm trạng thái trợ năng đã hoàn thành/có lượt dở và dấu đã qua khi cổng đang chạy lại/đang khóa, không đổi checkpoint/dot/gate/stamp. Mèo chúc mừng chỉ hiện ở cuối batch/bài thực sự hoàn thành (kể cả Tổng ôn), không phát lại trên restore; cue âm thanh và preference giữ nguyên. Bộ thẻ bài ghi số khung vàng thực, không đồng nhất với số đã nhớ. Kết quả bàn FSRS dùng số lần thử sai (tries - matched) thay cờ needsReview legacy không đáng tin để quy lỗi từng thẻ; giữ 4 ô kết quả, số thẻ mới/nâng cấp thực, nhánh legacy, gọi thành phần không thu thập là mục luyện. Không thêm component/style, XP, streak, cấp, điểm, lịch ôn, content, art, schema, feature flag, dữ liệu học hay hosting.

### 22/12/2026 · Phase 7.3 · Feedback học và ôn
Phase 7.3 — Feedback và tiến độ dựa trên bằng chứng: panel trí nhớ giữ collapsed ở cuối thẻ, thêm số kỹ năng thực sự đo được và lịch ôn gần nhất; lịch sử xung đột không vẽ tỷ lệ. Recall FSRS tách thẻ vượt qua, câu đúng trên số câu đã trả lời, đúng có gợi ý, đúng nhưng tự báo quên, bỏ qua, chưa có câu hỏi và đổi lịch; giữ nguyên điều kiện gom lỗi và nhánh legacy. Lượt game ôn adaptive ghi rõ số kết quả kỹ năng, không gọi số này là số thẻ/độ nhớ tuyệt đối; lịch sử tự ráp ghi nhãn riêng. Kết quả Ra phố thử chữ dùng đúng bộ đếm đã trả lời/bỏ qua, tách câu mới chưa gặp và câu còn lại, đúng tự đọc/có hỗ trợ, không báo đúng hay chấm điểm sau khi xem lời giải. Dùng lại memory-skill/heading/progress với nhãn truy cập; không thêm CSS/component, không thay grade, FSRS, nội dung, pool, reward tier, schema/flags, dữ liệu/hosting.

### 22/12/2026 · Phase 7.1–7.2 · Component và luồng đọc/ôn
Dùng button contract chung cho nút đọc, Recall và nghe mẫu câu; hàng Ra phố thử chữ giữ activity-row. Đếm số câu đã trả lời trong bài, cập nhật tại chỗ khi đóng. Giữ đủ câu trong lượt dài khi đổi biến thể, lượt Dễ ngắn vẫn tối đa ba câu; advanced không có câu riêng của bài dùng nhóm ưu tiên. Hoạt động ở lượt single/legacy về đúng ngữ cảnh. Giữ lịch học, gameplay và dữ liệu; chỉ development.

### 22/12/2026 · Khởi động Safari có bản lưu cũ
Tách tiến trình khách/legacy khỏi bootstrap và sync tài khoản Google; không đọc, chuyển hoặc xóa dữ liệu khách không liên quan. Merge so sánh JSON theo giá trị, không theo thứ tự key, giữ thứ tự mảng và đối chiếu raw CAS/receipt chính xác để tránh xung đột giả hoặc nhân đôi lịch sử nâng cấp; xung đột thật vẫn chặn ghi. Mã lỗi riêng cho receipt, revision, identity và trạng thái cạnh tranh; dùng overlay hiện có. Không tự reset/cache clear hoặc bỏ kiểm tra dữ liệu tài khoản.

### 22/12/2026 · Kết quả kiểm tra trí nhớ
Giữ summary cũ cho luồng không FSRS; phục hồi cảnh báo thẻ đã đổi lịch trong FSRS, giữ thống kê lỗi gom riêng.

### 22/12/2026 · Sửa crash Ôn đến hẹn phát hiện trong QA release
Bỏ logic chia nhóm bài đọc chèn nhầm vào planner ôn cũ, giữ cách chia nhóm đọc và ôn độc lập. Thêm regression và cập nhật hash khởi động.

### 22/12/2026 · Quy tắc dùng lại component
Ghi rõ yêu cầu dùng component đã duyệt và xin duyệt trước khi thêm kiểu mới.

### 22/12/2026 · Nút phụ luyện đọc và kiểm tra trí nhớ
Dùng kiểu nút giấy chung cho mức độ, chọn kiểu đọc, Không nhớ và Gợi ý. Bỏ khung lồng, ghi rõ lượt đọc ngắn tối đa 3 câu ở mức Dễ.

### 22/12/2026 · Bắt mạch dùng từ
Bỏ nút Các nhóm từ trong popup chi tiết và kết quả. Chỉnh cỡ chữ, khoảng cách và vùng bấm bảng so sánh. Giữ điều hướng trang riêng.

### 21/12/2026 · Ổn định Ôn đến hẹn và đồng bộ PWA
Tách khóa lưu checkpoint Recall/Cumulative khỏi khóa HTTP sync, vẫn giữ cùng khóa khi xác nhận receipt cuối lượt. Không tự tải lại khi checkpoint chậm hoặc kết quả ghi chưa xác minh; cho thử lưu lại trước khi có receipt, mở lại để đối chiếu khi kết quả chưa rõ. Không cài bản sync mới giữa câu ôn, kiểm tra lại điều kiện trước khi ghi. Giới hạn chờ khóa khi bootstrap, cho kết nối lại ngay trong shell hiện tại khi lỗi mạng tạm thời, không bỏ xác thực. Giảm tính lặp ứng viên FSRS, đọc lại JSON lịch sử và dựng ảnh bộ sưu tập đang ẩn; giữ toàn bộ luật chọn thẻ/chấm/khôi phục.

### 21/12/2026 · Footer Cài đặt
Cố định nút Đóng ở đáy dialog, tách vùng nội dung cuộn riêng; giữ lề, màu nút, giới hạn viewport/safe area và toàn bộ chức năng hiện tại. Không cần cuộn hết nội dung hay nguồn âm thanh để đóng.

### 21/12/2026 · Ôn đúng kỹ năng sau Kiểm tra trí nhớ
Thay planner gọi cả chuỗi game bằng plan FSRS theo kỹ năng cần chữa. Không kéo các thẻ đã nhớ/đã thu thập vào bàn tiền đề; vẫn dùng làm mảnh ráp, giữ tiền đề mới và lỗi ráp thật. Nhận diện đúng có lỗi ráp tồn đọng không bị chấm sai nhận diện. Giữ lượt chữa lỗi sau reload dù lịch relearning vừa được dời, đối chiếu kỹ năng được ôn độc lập ở luồng khác, không nhân đôi điểm khi luyện sớm. Đếm mục thực trong plan, giữ giới hạn 12/36/60, không đổi checkpoint cũ hay luồng học khác. Chưa deploy.

### 21/12/2026 · QA Pipeline v2
Tối ưu test harness Node 22 với VM context riêng (intrinsics/JSON cùng realm) để giảm overhead khi serialize checkpoint lớn; không sửa runtime hoặc tắt persistence. Hai job dài nhất chạy các file test độc lập song song tối đa 2 tiến trình, cache npm và ghi thời gian từng suite. Giữ đủ 8 gate full, 22 suite extended, matrix 15 bài tuần tự, compaction, audit âm thanh và cả hai engine browser; thêm regression isolation/restore. QA thường vẫn gom theo batch, không tự kích hoạt runner hoặc release.

### 21/12/2026 · Audit flow ôn tập
Chọn nhóm đúng hạn mức 12 thẻ/36 mục luyện (trừ mục đơn vượt giới hạn), chỉ tính thẻ thực sự mở vào giới hạn 60/ngày, mở lại Recall đang dở không tiêu thêm lượt và đồng bộ hạn mức không kéo IDs ngày trước vào ngày mới. Khi chỉ một kỹ năng đến hạn, chọn câu Recall phù hợp kỹ năng đó để điểm đúng không bị từ chối do ôn quá sớm. Không tạo game ráp từ mảnh một nét không hợp lệ; giữ lỗi ráp thật trong Chữ hay nhầm. Tổng ôn có đường thoát an toàn khi từ chối lưu trước khi ghi; mở lại URL lượt đã rút gọn không crash hoặc chấm lại. Bump cache các module liên quan; không thay hosting, dữ liệu hay tiến trình.

### 21/12/2026 · Minh họa số đếm
Thay 14 hình số đếm bài 4 bằng chữ số Ả Rập nét cọ lớn trên nền giấy đã duyệt: 0–10, 100, 1000 và 2 kèm hai bát cho 两. Cả thẻ chữ đơn và chữ thành phần 一 ở các bài khác, thẻ đã lưu và bàn ôn dùng cùng ảnh. Tách 二/两 trong bàn ghép chữ–hình vì cùng giá trị 2; giữ nguyên quy tắc chấm, bộ thủ, các từ lượng ước chừng và tiến trình.

### 21/12/2026 · Thu gọn trạng thái trí nhớ trên thẻ
Chuyển Trạng thái trí nhớ xuống cuối nội dung thẻ, mặc định đóng; chạm tiêu đề để xem từng kỹ năng, lịch ôn và độ bền. Giữ cấp thẻ ở đầu, nút chấm nhớ cố định và popup sau ghép gọn như cũ. Không đổi cách tính FSRS.

### 21/12/2026 · Bài học · Ra phố thử chữ và font giao diện
Mô tả hoạt động đọc dùng ngữ cảnh học thay vì chữa bệnh. Sửa thứ tự fallback font tiếng Việt và đánh dấu riêng chữ Hán trong hàng nhóm học/ôn, giữ nguyên luồng và tiến trình; chưa phát hành.

### 21/12/2026 · Bật khung cấu trúc từng câu
Câu ví dụ trên thẻ và trong Mẫu câu mở ở dạng chữ thường. Nút cạnh nút nghe bật/tắt màu từ loại và khung riêng từng câu. Bổ sung 308 mục có chú giải.

### 20/12/2026 · Ôn tập · Giảm tải mở lại app và lưu tiến trình
Giảm tải Worker khi mở lại Hẻm Hanzi sau lượt Recall: không đọc/giải mã cả bản lưu chỉ để trả HTML; API vẫn xác thực và đọc tiến trình trước khi mở game. Tối ưu kiểm tra toàn bộ bản lưu và bộ mã hóa không đổi định dạng; lỗi đồng bộ ở app tài khoản không tự rơi về khách. Giữ điểm, lịch FSRS, checkpoint và các điều kiện đồng bộ; chưa phát hành.

### 19/12/2026 · Phase 6 · Đồng bộ kết quả đọc, đo mẫu câu đã gặp; âm thanh có giấy phép
Kết quả Ra phố thử chữ đồng bộ giữa các thiết bị và đi kèm file tiến trình. App ghi lại khi bạn thật sự gặp một mẫu câu (mở Mẫu câu trong bài, nghe câu mẫu, hoặc thấy câu ví dụ trên thẻ) và hiện nhãn Mẫu đã gặp / chưa gặp khi đọc. 38 âm tiết bị rè được thay bằng bản thu có giấy phép mở; nguồn ghi trong Cài đặt › Nguồn âm thanh.

### 19/12/2026 · Phase 5 · Bật lịch ôn FSRS
Lịch ôn dựa trên khả năng ghi nhớ từng kỹ năng (FSRS, mục tiêu 90%). Câu hỏi recall vẫn chạy trước mỗi lượt ôn đến hẹn và kết quả ghi thẳng vào FSRS; recall tích luỹ cũng vậy. Mỗi ngày tối đa 60 thẻ vào hàng ôn, thẻ có lỗi chưa sửa lên trước. Sửa lỗi thẻ chưa đo kỹ năng bị tính đến hạn quá sớm.

### 19/12/2026 · Lưu trữ · Dọn chi tiết bàn của lượt đã xong
Khi mở app, các lượt đã xong từ hôm trước bỏ ảnh chụp từng bàn, giữ kết quả, phiếu recall và các thành phần đã gặp. Mỗi bài từ khoảng 140–180 KB còn khoảng 18 KB, mỗi lần lưu nhẹ hơn tương ứng. Lượt đang chơi, lượt trong ngày và lượt SRS thích ứng giữ nguyên.

### 18/12/2026 · Phase 3 · Thành phần ráp chữ đã được dạy trước
Mọi thành phần thuộc 214 bộ thủ trong Ráp thành chữ đều có trong Nhận mặt bộ thủ ở cùng bài hoặc bài trước, kể cả 阝 theo vị trí và các dạng biến thể; thành phần ngoài 214 bộ thủ không tách học riêng. Bổ sung 氺 là dạng của 水 (chữ 泰). Thẻ nhanh sau khi ghép hiện cả dạng biến thể (人 亻, 言 讠, 阜 阝).

### 18/12/2026 · Phase 6.2 · Ra phố thử chữ trong bài không giới hạn 3 câu, sửa font chữ Hán
Hoạt động 05 và nút cuối bài mở thẳng toàn bộ câu của bài đó (6–12 câu), xếp theo ưu tiên, không qua menu; dòng hoạt động ghi đúng số câu của bài. Mọi chữ Hán trong hộp đọc (nút đáp án, nút từ, dòng gợi ý, manh mối, câu hỏi, giải thích, phản hồi, kết quả) và trên trang nhóm được đánh dấu tiếng Trung nên dùng cùng font chữ Hán với app; câu đọc chính về nét thường như các phần khác.

### 18/12/2026 · Phase 6.2 · Ra phố thử chữ chia nhóm theo ưu tiên
Trong Tiệm thuốc bắc, Ra phố thử chữ là ngăn kéo riêng giống Ôn đến hẹn: các nhóm 6 câu, mỗi nhóm có % ưu tiên, câu và từ cần ôn. Câu đọc sai lần trước 100%; câu khác tối đa 99% (nền 30, +30 chưa đọc hoặc +15 từng cần gợi ý, tối đa +39 theo từ đến hạn ôn hoặc từ hay nhầm, −20 nếu vừa đọc trong 24 giờ). Nhóm = 70% câu cao nhất + 30% trung bình, tránh trùng câu mẫu và bối cảnh. Danh sách xếp lại sau mỗi lượt. Vẫn có nút Chọn theo cách luyện.

### 18/12/2026 · Phase 6.2 · Mở rộng kho câu Ra phố thử chữ
Kho câu tăng từ 30 lên 134 (mỗi bài 6–12 câu riêng, 125 câu mở được khi học hết). Từ thay thế chỉ lấy từ bài đó hoặc trước đó. Đoán chữ lạ có 9 câu, mỗi câu kèm manh mối riêng (thêm 爸爸, 猫, 喝, 医生, 看病, 药). Từ chưa có nghĩa viết tay lấy pinyin, từ loại và nghĩa từ đúng thẻ; 多 và 和 gắn nghĩa bài 8 và bài 9. Menu ghi số câu chưa đọc, và báo "Đã đọc hết, lượt này ôn lại câu cũ" khi hết câu mới.

### 18/12/2026 · Phase 6.2 · Đọc ngoài hẻm thành hoạt động cuối của bài
Trong trang bài, Đọc ngoài hẻm là mục 05 cuối "Hoạt động trong bài", chỉ mở khi đã hoàn thành bốn hoạt động trước (hoặc bài đã hoàn thành). Bỏ nút trùng trong Tài liệu học. Tủ thuốc và hộp hoàn thành bài giữ nguyên. Đổi tên thành "Ra phố thử chữ" cho hợp concept tiệm thuốc chữa quên chữ (cả bốn chỗ và nút cuối bài).

### 18/12/2026 · Phase 6.2 · Rà nội dung và kiểm thử trình duyệt
Gợi ý nghĩa của 要 trong câu dự định bài 11 khớp nghĩa đã học (muốn, định làm). Sửa bản dịch 你不认识我. Phase 6 được kiểm tra trong CI: regression Node và trình duyệt Chromium/WebKit cho ba lối vào Đọc ngoài hẻm.


### 18/12/2026 · Phase 6.1 — Đọc ngoài hẻm (prototype, chờ duyệt)
Base f64d650. Run node prototypes/check-transfer.cjs at root to generate Hem-Hanzi-Phase6.html locally. No production entry, persistence, scheduler or release changes. Revert prototype commit to remove.
15 optional items (11 substitutions absent as literal strings from hsk-data/context-data, not proof of first learner exposure). Reused six-role renderer and palette. Full 15-lesson simulated vocabulary only. See prototypes/TRANSFER.md.

### 18/12/2026 · Phase 2 phát hành 08:46 ICT
Nguồn 6b8c377de02e529a0125c8a55435cec6bf30b2ff, QA 50202267705 đạt 7/7, PR #25 main c6a0f742ef8878b495c0f43777a0edd3de5e3366 cùng nội dung. Yêu cầu ff4223a736aa678dd7eb644cba54c3b1b7ca5a4f, publish 50203837835 thành công. Worker 8e3b411b-99ce-4ecf-820a-67a798b8c380. Kiểm tra sau phát hành đạt cấu hình D1/OAuth, cổng truy cập và bắt đầu đăng nhập Google. Không đổi dữ liệu hay cờ. Chưa thử iPhone thật. Giao diện Phase 5.5 b2fe5f1 chỉ ở development.
- Phase 5.2–5.4: tạo đề xuất luyện kỹ năng yếu, phân biệt sai thành phần/vị trí từ assemblyAttempts hiện có, gợi Bắt mạch theo ba dạng lỗi, giữ dependency/backlog và chỉ so tải ôn shadow. Thêm phân tích file tiến trình offline, đối chiếu FSRS theo thời gian, regression khôi phục/đồng bộ. Không bật FSRS, Storage V2, UI hay lịch mới.

- Phase 5.1: thêm hồ sơ shadow 6 kỹ năng từ biên nhận Recall đã đối chiếu và lịch sử FSRS hiện có; phân biệt sai, gợi ý, bằng chứng và ngữ cảnh. Regression cục bộ PASS trên 1a6c72c; không đổi lịch, dữ liệu, UI hoặc cờ kích hoạt.

- 2026-12-17 20:35 ICT · Published cdf76a9277e93523b50fdd391664b0f391c765bd · QA 50062615293 7/7, 22/22 extended suites, audio audit PASS. Request 4d53a13, publish 50065143434 SUCCESS. Version 14450f41-8be8-4c9f-8975-a56daff1643e. Worker/D1/OAuth bindings and live login gate verified. Native iPhone timeout, touch and 12-card real account verification pending.
- 2026-12-17 · PWA và kiểm tra trí nhớ — giới hạn hover cho chuột, retry GET cả khi mất kết nối trong lúc đọc body, giữ pending khi POST timeout. Chỉ cho mở bản máy đã xác thực khi không có thay đổi đến hoặc giao dịch ôn chờ xác minh. Thử lại cùng mutation ôn sau khi kiểm tra revision, snapshot, tài khoản, epoch và biên nhận.
- Maintenance release (2026-12-16): deploy đúng source `a5a01b4`, full QA 7/7 + 22/22, publish #49792455725 PASS, Worker version `821dcdf2-a66e-45bc-ad29-12475c04bfc1`. PR #22 merged; main `7bcc226` khớp 100% source đã publish. Giữ nguyên cờ tính năng tắt, D1, domain và dữ liệu học. Commit audio mới `216ef76` chỉ ở development, chưa deploy. Thiết bị thật/Recall backend/rollback vẫn chưa nghiệm thu.

- Full QA release #49788854954 (a5a01b4): 7/7 job, 22/22 extended suite, browser chuyển tiến trình + Recall, storage 1.000 thẻ và audio audit PASS. Đóng băng draft PR #22; chưa nghiệm thu thiết bị thật/activation/backend thật, chưa merge/deploy.

- QA release: sửa ranh giới lấy định nghĩa cloud-save trong 3 fixture Node/browser và mock metadata đúng owner; giữ nguyên assertion và runtime. Cloud-save, legacy gameplay và catalogue local PASS. Chờ kết quả full QA trên bản sửa; không deploy.

- Phase 4.8d QA #49784627472 (741ae7b): Chromium/WebKit 6/6 viewport, 8 đề shared-ID/engine, 16 account host/boot ca/engine PASS. Không nghiệm thu thiết bị thật, backend thật hay full release. Không kích hoạt hoặc deploy.

- Phase 4.8d: thêm kiểm thử browser hai chiều cho 4 cặp ngữ cảnh chung ID (8 đề), checkpoint/reload và defer khi nghĩa đổi cùng revision. 13 suite Node PASS; cú pháp fixture PASS, chưa có browser PASS trên SHA này. Chỉ QA UI scoped, không sửa runtime hay kích hoạt/deploy.

- Phase 4.8c: sửa 4 ngữ cảnh dùng chung ID cũ (么、儿、子、好) mà audit theo ID bỏ sót; đối chiếu câu hỏi theo đúng nghĩa và cách đọc, chặn chấm khi đổi ngữ cảnh. 855 ID / 859 ngữ cảnh chính xác / 867 bản ghi thực tế đều có Recall, 1122 cấu hình; 13 suite Node và planner local PASS. Không đổi ID, SRS, cờ kích hoạt hay deploy; browser mới chưa chạy.

- Phase 4.8b QA UI #49728690808 (1bb9d05): Chromium/WebKit 6/6 viewport Recall và 16/16 ca host/boot mỗi engine PASS; tint, pattern, authenticated bootstrap giả lập PASS. 855/855 thẻ giữ nguyên. Chưa nghiệm thu thiết bị thật/tài khoản thật/full release; không deploy.

- Phase 4.8b: thêm regression 264 ca lưu/nhập/chấm đúng-sai của 132 đề ngữ cảnh, 16 ca phục hồi account host; 13 suite Node và planner local PASS. Mở rộng matrix browser cho clue không lộ chữ, từ ba chữ, reload, sense hỗ trợ/bộ thủ; gom QA UI, chưa có kết quả browser. Không sửa runtime hay deploy.

- Phase 4.8: bổ sung 132 câu chọn chữ theo nghĩa/ngữ cảnh (25 từ chính, 95 chữ hỗ trợ, 12 bộ thủ), đủ 855/855 thẻ có ≥1 cấu hình Recall; 1118 cấu hình. Ràng buộc đúng sense ID, gợi ý không lộ Hán tự, kiểm toàn bộ 855 lượt qua coordinator và giữ fallback cho thẻ chưa có dữ liệu. 13 suite Node và planner local PASS; chưa chạy browser mới, không bật gate/deploy.

- Phase 4.7d QA #722 (89ddd84): Chromium/WebKit 6/6 viewport Recall PASS; 8/8 account recovery với IndexedDB/Web Locks mỗi engine PASS; authenticated bootstrap giả lập PASS. QA UI SUCCESS, không thay cho xác nhận iPhone thật, tài khoản thật hay full release. Không deploy.

- Phase 4.7d: kiểm thử host/sync boot Recall bằng 8 ca mất kết nối, ngắt cài/ack bản lưu, checkpoint cũ, xung đột revision, reset và đổi tài khoản; 13 suite Node PASS. Gắn test Recall (reload, hai tab CAS, IDB/Web Locks) vào ma trận browser QA UI; kết quả browser còn chờ. Không bật gate hay deploy.

- Phase 4.7c: chặn checkpoint Recall lưu chậm làm đổi trang hoặc ghi đè drawer khác, chặn handler từ lượt cũ; vẫn giữ bản nháp để mở lại. 13 suite Node và planner local PASS; thêm fixture browser (chưa chạy được vì thiếu browser binary/kết nối localhost). Không bật tính năng/deploy.

- Phase 4.7b: rà pool nhiễu Recall, sửa 20 pool chọn chữ và 175 pool chọn nghĩa (195 thẻ); loại phương án có thể đúng và tăng đối chiếu cùng ngữ cảnh. Audit toàn bộ pool, alias, bản nháp chứa nhiễu đã loại; giữ 723/855 thẻ, 986 cấu hình, 17/68 bàn đủ điều kiện; 13 suite Node và planner local PASS. Chưa QA browser/thiết bị thật, không kích hoạt/deploy.

- Phase 4.7a: bổ sung 41 pool nghĩa → chữ theo đúng sense ID, tăng ngân hàng 715 → 723/855 và số bàn Tổng ôn đủ điều kiện 1 → 17/68 (đủ cả 5 nhóm). Kiểm tra từng bàn đúng/sai, thiếu bằng chứng học giữ bàn cũ; không đổi điều kiện thay thế, lịch ôn, dữ liệu, cờ kích hoạt hoặc deploy. 13 suite Recall Node PASS; planner PASS với harness local không nạp FSRS, chưa full/browser/device QA.

- Phase 3: phát hành 95af213, full QA 7/7 và Cloudflare publish/smoke PASS; main c77e6df, giữ các thay đổi sau candidate trên development. Nghiệm thu thiết bị thật còn mở.

- Phase 3 release QA: tách fixture migration cũ và checkpoint component version mới, audit audio bắt buộc vẫn chạy khi regression khác lỗi. Không đổi runtime; full QA trên successor chưa xác minh.

- Phase 3 release preflight: reconcile isolated production hotfix ancestry with development, preserve runtime and full QA workflow; no deployment.

- Phase 3: xác minh CI curriculum-lifecycle trên 2c618f1 PASS cả Chromium/WebKit; kết quả không thay thế full QA trên HEAD mới. Chỉ cập nhật tài liệu, không deploy.

- Phase 3 acceptance: áp dụng lọc nét lẻ cho phiên ráp riêng mới, bảo toàn checkpoint ôn trộn khi resume; 36 runtime checks PASS. Quick-check 3.6 PASS, curriculum CI chưa kết thúc. Không deploy.

- P3.6: audit tích hợp sáu luồng, lọc nét đơn còn lọt từ bản lưu cũ vào mảnh nhiễu, bổ sung regression thực tế. Browser CI 3.5 PASS; quick-check lỗi whitespace tài liệu đã sửa, QA tiếp theo chưa xác nhận. Không deploy.

- P3.5: phân biệt sai thứ tự/sai mảnh, bảo toàn xác nhận ráp đúng khi mở thẻ nhanh, chặn chọn/đặt ngoài phạm vi và làm mới feedback; sửa fixture browser 3.4. Audit renderer 188 chữ/187 từ, 16 kiểm tra runtime cô lập PASS; native/browser QA còn chờ. Không deploy.

- P3.4: giữ bằng chứng thành phần đã xác nhận trong phiên dở/bàn ôn thay thế; lưu và tách phiên cũ trước khi mở lại/chuyển bàn. Thêm regression runtime và browser. Không đổi SRS hay deploy.

- P3.3: thêm tiền đề nhận mặt thành phần ngoài 214 bộ vào Game 1 của kế hoạch đầy đủ mới; không tạo SRS/thẻ bộ sưu tập, giữ giới hạn bàn và khóa ráp đúng dependency. Bỏ ráp nét đơn trong phiên mới, giữ nhận mặt nguyên chữ; đóng băng pool phiên mới khi mở lại, giữ phiên cũ. Audit runtime cô lập 3.837 checks PASS, native/browser QA còn chờ. Không deploy.

- PWA SYNC-WRITE-400-PORTABLE-VALUE: chấp nhận khóa JSON định danh quan sát FSRS hợp lệ trong memorySrs, cùng khóa kết quả kỹ năng đúng cấu trúc; tiếp tục từ chối markup, URL thực thi, khóa giả mạo và prototype. Không đổi tiến trình hay lịch ôn. Regression cô lập tái hiện lỗi bằng srsObserve thực tế, 10 checks PASS và client/Worker parity; browser/API QA mới cần chạy.

- PWA: xử lý SYNC-WRITE-400 khi khởi động, chỉ mở bản lưu cục bộ đã xác minh đúng tài khoản/epoch; tạm dừng đồng bộ và giữ receipt, bổ sung mã từ chối an toàn. Không xóa tiến trình. QA quick/UI/auth trên ee09b2b PASS; chưa xác minh trên iPhone thật.

- P2.7F: đồng bộ 17 phân loại trong hồ sơ với runtime, kiểm tra tiền đề và giới hạn bàn học trên 20 nhóm/45 cấu hình; không đổi gameplay.

- P2.7E: sửa phân tích lịch sử 是/班/早, thống nhất resolver lục thư cũ và mới; xác minh phạm vi nguồn thực tế. Chưa deploy.

- Phase 2: ghi nhận QA quick/UI/audio PASS trên 3685d67, đối chiếu lại nguồn có bằng chứng và xem trực tiếp 16 tranh; giữ các điều kiện nghiệm thu còn mở.

- P2.7D: 653/653 ngữ cảnh có tranh, 697/697 file âm tồn tại; regression Hán Việt và media cô lập PASS. Gom QA quick/UI/audio trên development.

- P2.7D: khôi phục tranh thành phần đã duyệt cho 包/包子, 大/大学, 生/大学生, 小/小学; thêm regression thẻ cũ và tách tranh chữ khỏi từ ghép. Chưa deploy.

- P2.7C: sửa Hán Việt theo ngữ cảnh 面/麵 và 兴/興; bổ sung regression, kiểm tra đường dẫn hình/âm toàn danh mục. Chưa deploy.

- P2.7B: đối chiếu 48 mục còn thiếu nguồn, cập nhật lời giải và phân tích 话/容/今/多; không dùng âm 舌 thay thanh phù cổ. Chưa deploy.

- P2.7B: gom rà nguồn 39 chữ, cập nhật 25 giải thích; đưa nguồn ghi chú vào Knowledge Graph, phân biệt mức đối chiếu và lưu danh sách thiếu nguồn. Chưa deploy.

- P2.7B batch 1: đối chiếu và sửa lục thư/giải thích 明、看、半、好、先、见; ghi nguồn và tách hình cổ khỏi ráp hiện đại. Chưa deploy.

- P2.6B QA: bổ sung dependency Knowledge Graph vào fixture browser kiểm tra gutter; giữ nguyên assertions UI. Chưa chạy lại browser.

- P2.7A: sửa âm Hán Việt theo ngữ cảnh 什/什么 và 觉/睡觉, giữ cách đọc khác; thêm regression và cập nhật cache. Chưa deploy.

- QA màu viền: cập nhật bốn giá trị RGB kỳ vọng trong browser regression Chromium/WebKit, giữ nguyên assertions về layout, độ dày viền và màu nền.

- Mẫu câu: đổi palette viền cú pháp thành tân ngữ cam, trạng ngữ xanh biển, định ngữ hồng đậm, bổ ngữ xanh lá; dùng CSS chung cho công thức, Help, ví dụ và thẻ từ. Giữ nguyên 8 màu nền, vạch chủ–vị, stroke 3px và annotation; cập nhật cache CSS và regression palette. Chưa deploy.

- Foundation closure / Phase 2 preparation: xác nhận Quick QA cuối PASS, đối chiếu 653 ngữ cảnh, 641 ID legacy, 513 ID quy chiếu; đề xuất tách lớp chữ/nghĩa/ngữ cảnh/quan hệ khỏi lịch sử học. Chỉ tài liệu, không đổi ID, schema, runtime, SRS hoặc cờ tính năng.

- Foundation content checkpoint: sửa 12 nhãn từ loại/màu chữ thành phần theo ngữ cảnh, làm rõ 气 và 超, giữ nguyên 641 ID, đọc, hình, từ ghép và SRS. Bổ sung kiểm tra toàn danh mục và thẻ khôi phục, chốt phạm vi ba nhóm Foundation; baseline học thật chưa thu thập. Không deploy.

- Foundation device qualification: bổ sung browser fixture hai document dùng native IndexedDB/Web Locks, mô phỏng mất phản hồi POST đã nhận; gom UI, transfer, PWA guest, audio và auth vào scoped QA device. Không đổi runtime, full release gate, hosting, dữ liệu hay cờ tính năng. Test thiết bị thật vẫn chưa chạy.

- Foundation storage qualification: chặn V2 migration nếu bản legacy còn dấu incoming-install-v1 chưa phục hồi trong localStorage hoặc metadata IndexedDB; chỉ đọc, không sửa bản nguồn, giữ cách capture dữ liệu sạch và tách tài khoản. Bổ sung regression, giữ toàn bộ gate tắt và kiến trúc/schema hiện tại.

- Foundation batch 14: tái sử dụng recovery cho nhập file, chặn fallback offline tài khoản nếu chưa xác minh được dấu phục hồi, giữ guest fallback, kiểm tra phân vùng khi retry ghi lỗi và trước logout. 15 assertion cô lập PASS; gom nghiệm thu Foundation còn lại thay vì tiếp tục tách batch legacy. Không đổi schema, SRS, flags, hosting hay dữ liệu thật.

- Foundation batch 13: lưu dấu phục hồi cục bộ trong kho metadata IndexedDB hiện có trước khi cài bản đồng bộ, khôi phục baseline khi bản sau giao dịch khớp chính xác, đồng bộ lại nếu khớp bản trước, khóa thao tác nếu bản lưu ghi dở hoặc không khớp. Bổ sung regression mở lại document sau gián đoạn. Không đổi bốn partition học, schema DB, SRS, gate, hosting hay dữ liệu thật; chưa đảm bảo transaction nhiều partition bền vững.

- Foundation batch 12: dùng chung khóa receipt giữa đồng bộ, nhập file và reset legacy khi có Web Locks; kiểm tra lại tài khoản, reset epoch và phân vùng trước/sau yêu cầu, giữ quy tắc tài khoản đích trống và xác nhận reset hiện có. Regression 18 kịch bản giả lập; chưa đảm bảo crash atomicity. Không thay schema, SRS, hosting, gate hoặc dữ liệu học.

- Foundation batch 11: tuần tự hóa các lượt sync legacy giữa tab có chung device ID bằng Web Locks khi trình duyệt hỗ trợ, kiểm tra lại tài khoản/reset/view sau khi nhận khóa; bảo toàn receipt khi server đã nhận POST nhưng mất phản hồi. Sửa fixture metadata Batch 10 và thêm regression hai tab. Chưa bảo đảm crash atomicity hoặc trình duyệt không có Web Locks; không đổi schema, SRS, hosting hay dữ liệu học.

- Foundation batch 10: chặn view lỗi thời tại các điểm bất đồng bộ của sync; giữ pending receipt nếu POST đã được chấp nhận, đối chiếu phân vùng trước khi cài bản lưu nhận về; bảo toàn thao tác hợp lệ cùng tab. Bổ sung regression và cache revision; chưa đảm bảo crash atomicity, không đổi schema, gate, SRS hay dữ liệu thật.

- Foundation batch 09: đối chiếu bốn partition với bản tab đã đọc trước khi học/ghi/đồng bộ, chặn tab cũ ghi đè và chặn replay khi bản lưu khác đã đổi; kiểm tra xung đột trong staged write và rollback phần ghi của chính tab. Thêm regression và cache revision; chưa đảm bảo crash atomicity, không thay schema, gate, SRS hay dữ liệu học.

- Foundation batch 08: xác nhận quick-check của Batch 07; tổng hợp bằng chứng F1.0–F1.5, runbook nghiệm thu theo rủi ro và mẫu đo baseline ghi nhớ/so nét/chuyển ngữ cảnh/khối lượng ôn. Chưa thu dữ liệu baseline, chưa đạt gate Phase 1; không thay runtime, SRS, hosting, D1, tiến trình, cờ tính năng hoặc deploy.

- Foundation batch 07: giữ checkpoint thẻ đã ghép đang chờ chấm khi thẻ khác được ôn từ phiên khác; lọc lại lượt đến hẹn sau khi xác nhận thẻ, không chấm trùng thẻ đã ôn ở nơi khác. Mở rộng regression vòng đời học/ôn, lỗi sai, gợi ý, giải thích ráp và kết quả cuối lượt. Không đổi SRS, ID, DB, hosting hoặc dữ liệu thật.

- Foundation batch 06: kiểm tra pool và thứ tự tiền đề cả 15 bài; tách khóa nhận mặt hai nghĩa 班 ở bài 7, giữ coverage lịch sử và ráp chữ một hình thể. Regression catalogue kiểm tra ID/bộ thủ/biến thể, chín từ trung gian và round-trip bản lưu, namespace tương lai. Không đổi ID SRS, nội dung, DB, hosting, tiến trình thật hoặc gate.

- Foundation batch 05: chặn GET cũ ghi lại dấu tài khoản/reset; xác minh receipt khi nhập file gặp lỗi gateway hoặc mất phản hồi; ràng buộc đăng xuất với tài khoản vừa đồng bộ và giữ marker mới của tab khác. Thêm regression auth/sync/transfer, giữ quy tắc tài khoản nhận trống, CAS và audio preferences. Không thay DB, hosting, dữ liệu, SRS hoặc gate.

- Foundation batch 04: thêm deadline tuyệt đối cho phát MP3 bị buffering lặp, chặn khởi phát âm/nhạc/cue sau pagehide, hủy âm cũ khi đổi bàn/route và play promise muộn; giữ khóa đáp án khi gián đoạn. Audit MP3 thêm thời lượng và khoảng yên đầu/cuối, chỉ báo chẩn đoán. Không thay file, thanh điệu, âm lượng, SRS, storage hoặc hosting.

- Foundation batch 03: checkpoint không đổi giữ timestamp cũ để không thắng thao tác học thật từ thiết bị khác; giữ draft chưa lưu khi Safari khôi phục BFCache. Thêm regression mở lại bàn dở và thứ tự đồng bộ cho bốn hoạt động, cập nhật cache revision. Không bật offline shell/Storage V2, không đổi SRS, dữ liệu hoặc hosting.

- Foundation batch 02: gom ghi legacy theo thao tác và cài bản đồng bộ; rollback khi lỗi ghi, khóa học/sync, thử lại đúng draft mà không chấm lại, chặn thay đổi tài khoản/reset/partition. Ghi baseline đã được server nhận trước khi dọn receipt để tránh cộng lặp khi local install thất bại. Thêm regression lỗi từng partition và luồng game 1–3; dùng lại màn lỗi/thử lại hiện có. Không kích hoạt Storage V2, không đổi database/SRS/dữ liệu; localStorage vẫn không có transaction bền vững khi app bị kill.

- Foundation batch F1.5: kiểm tra toàn bộ danh mục runtime trước dedupe, ID/ngữ cảnh bài, liên kết ví dụ, bộ thủ và chữ ráp; thêm 6 assertion vào storage-model-v2. Ghi kết quả Quick QA và tái hiện lỗi ghi từng partition khi hết bộ nhớ; lỗi này chưa sửa. Không đổi runtime/dữ liệu/hosting.

- Phase 1 Foundation: bảo toàn thao tác học phát sinh trong lúc chờ IndexedDB dọn metadata đồng bộ; chặn cài bản cũ khi reset epoch hoặc tài khoản thay đổi; cập nhật cache và regression. Thêm PRODUCT_ROADMAP.md cho tám phase, ghi rõ PWA/Storage V2 còn khóa, rủi ro ghi từng partition, các kiểm thử thật chưa thực hiện và tiêu chí đo học tập chưa có số liệu. Không đổi SRS, hosting, D1 hoặc dữ liệu học.

- QA: kiểm tra đăng xuất WebKit bằng HTTP 401 thật từ server test, sau khi lượt đồng bộ cũ hoàn tất; giữ nguyên assertion cô lập tài khoản và khóa bàn chơi. Không đổi runtime.

- Bàn chữ–hình: neo ảnh vào toàn bộ vùng mặt tile để không phụ thuộc kích thước nội tại của grid trên Chromium/WebKit; giữ khung màu và kích thước tile. Bổ sung kiểm tra cả vị trí và kích thước ảnh.

- Tiết kiệm quota GitHub Actions: commit thường không chạy runner; chọn QA theo phạm vi bằng marker hoặc Run workflow, giữ nguyên 7 job bắt buộc khi release. Diagnostic Cloudflare chạy chủ động, không tự động theo source. Không đổi billing/hosting/dữ liệu.

- Bàn chữ–hình: khung màu từ loại 4px trên ảnh tràn viền, dùng đúng tám màu đã duyệt; giữ mặt chữ trung tính khi ôn, không thay đổi kích thước tile, hình hay gameplay.

- Cloudflare: giữ phiên đăng nhập Google 30 ngày thay vì 1 giờ; đồng bộ hạn cookie đã ký và phiên D1, giữ OAuth 10 phút và thu hồi phiên khi đăng xuất. Phiên cũ giữ hạn gốc, đăng nhập lại một lần để nhận phiên mới.

- Sửa mất tiếng giữa bàn: giải phóng lượt đọc của nút đã thay, timeout và evict cache tải/giải mã, phục hồi graph, fallback native độc lập, chống promise/callback cũ chặn âm thanh. Thêm regression phục hồi nhiều lượt.

- Audit 697 bản ghi phát hiện 371 file lệch DC: xử lý lệch ở kênh PCM trước khi cache, WAV tạm đã sửa khi WebAudio bị gián đoạn; không nén lại file gốc. Thêm đo residual và test giữ tần số giọng đọc.

- Phát âm: tạm dừng nhạc/hiệu ứng trong lúc đọc, giữ headroom theo đỉnh giải mã, tránh gain chồng và giải phóng media route; giọng TTS dùng pitch tự nhiên. Thêm audit PCM toàn bộ kho MP3, regression âm thanh và cache revision.

- Mẫu câu: tách màu từ vựng và viền chủ ngữ độc lập; 317 ví dụ ở 15 bài có annotation, dùng lại câu đã chú giải ở thẻ từ. Giữ palette gốc, công thức, audio và SRS.

- Cloudflare: thêm màn nhập file tiến trình sau đăng nhập Google, chỉ tạo bản lưu mới một lần; đồng bộ CAS cùng tài khoản, không đụng dữ liệu Sites hoặc tiến trình thử.

- Chuẩn bị phát hành lại bản v339 đã full QA lên Worker Cloudflare thử nghiệm hiện có, giữ khóa tiến trình và Sites; chưa mở nhập file trên Worker.

- Mẫu câu cả 15 bài: bọc cụm Hanzi tương ứng với ô công thức, giữ dấu câu/phần ngoài mẫu không tô; sửa padding card ví dụ cả bốn cạnh.

- Cloudflare preview: sửa whitelist tên file giấy phép có dấu chấm; giữ các kiểm thử routing và khóa tiến trình.

- Cloudflare preview: phục vụ trực tiếp HTML và assets sau kiểm tra phiên, tránh chuyển hướng /index.html, thêm kiểm thử Worker đã build.

- Cloudflare: cho phép đăng nhập và chơi thử bằng bản lưu riêng trên thiết bị; không đồng bộ hoặc nhập vào dữ liệu học thật; về trang chủ sau OAuth.

- Cloudflare pre-backup: normalize obsolete default legacy_env in validated generated configuration before Wrangler deploy; retain target and migration gates.

# Lịch sử thay đổi

- Chuẩn bị deploy toàn bộ app lên Cloudflare theo yêu cầu trước khi backup, khóa truy cập gameplay/assets cho đến khi xác minh bản lưu; không chuyển dữ liệu.

- Chốt triển khai bản test sửa tương thích Google OAuth đã PASS workerd; giữ nguyên cấu hình, khóa tiến trình.

- Sửa tương thích request Google OAuth trên Workers: dùng manual redirect và chặn mọi chuyển hướng cho token lẫn JWKS; thêm kiểm thử workerd.

- Chốt deploy bản test mã chẩn đoán lỗi Google đã CI PASS; giữ nguyên Worker, D1, OAuth và khóa tiến trình.

- Phân biệt mã lỗi đăng nhập Google theo bước xác thực, không trả nội dung token hoặc lỗi nội bộ; giữ nguyên bảo mật.

- Chốt triển khai bản kiểm thử đăng nhập Google riêng lên Worker mới theo yêu cầu; giữ khóa tiến trình, pin đúng SHA đã dry-run PASS.

- Chuẩn bị gói kiểm thử Google Auth độc lập, khóa hoàn toàn API tiến trình và chỉ build dry-run trước khi được duyệt deploy.

- Khởi tạo khóa phiên Google an toàn qua workflow giới hạn Worker và giữ biến cấu hình dashboard khi deploy; không bật đồng bộ tiến trình.

- Thêm workflow kiểm tra kết nối Cloudflare chỉ đọc Worker `hem-hanzi` và xác minh binding D1, không deploy.

- Dùng tên Worker công khai `hem-hanzi` theo lựa chọn người dùng; giữ nguyên D1 riêng và các chốt migration.

- Chuẩn bị cấu hình Worker/D1 thử nghiệm riêng và công cụ chuyển backup chạy riêng tư, kiểm tra SHA-256, định danh, revision và đích trước khi nhập.

- Nối tài khoản Google với API đồng bộ thử nghiệm Cloudflare, kiểm tra bản nhập trước khi đọc/ghi, khóa reset và tự nhận tiến trình khách.

- Chuẩn bị phiên Google có thể thu hồi trên D1 và phục hồi backup vào D1 thử nghiệm theo đúng ID, revision, reset epoch; từ chối ghi đè dữ liệu khác.

- Thêm nền đăng nhập Google cho bản Cloudflare thử nghiệm: OAuth/PKCE, xác minh chữ ký và ánh xạ định danh phía server; chưa mở API tiến trình.

- Tách cấu hình build Cloudflare độc lập để QA cục bộ; khóa API và đăng nhập cho đến khi có xác thực thật. Không đụng Sites hoặc tiến trình.

- Chuẩn bị chuyển hosting Cloudflare Workers Free: tài liệu bảo toàn tài khoản/tiến trình và công cụ kiểm tra bản backup Sites chỉ đọc; chưa chuyển hosting, chưa thay đổi runtime hay dữ liệu.

- Ổn định luồng nghe So âm chữ: chống bấm lặp, khóa đáp án khi replay, báo lỗi tại câu, retry và hủy audio khi rời màn.

- Thêm luyện âm nhẹ (kể cả âm giữa và đối chứng) và biến thanh 一／不 bằng bản ghi nguyên từ, theo vị trí âm tiết.

- Thêm luyện nghe biến thanh 3 trong So âm chữ, 5 từ biến thanh và 5 từ đối chứng có bản ghi, giữ pinyin gốc.

- Rà So âm chữ: sửa nhóm âm nhẹ/biến thanh theo từ chủ, không tách âm 儿 hóa, thêm nghĩa riêng đã học, giữ đối chiếu đại từ đồng âm và giải thích từ ghép.

- Siết So âm chữ theo từng nghĩa đã học; loại nhiễu trùng nghĩa và từ ghép thay thế hợp lệ trong danh mục, giữ ID câu và lịch sử sai.

- Thêm So âm chữ: nhóm tự sinh từ pinyin của toàn bộ chương trình, đồng âm theo ngữ cảnh, luyện nghe thanh và âm gần bằng bản ghi hiện có, liên kết thẻ và bài học; nghe câu ví dụ đã rà nghĩa và chọn chữ bị che. Game 3 thêm nhiễu gần âm đã học. Không đổi SRS hay dữ liệu học.

- Bỏ biểu đồ 7 ngày ở Bộ sưu tập; dashboard và KPI dùng nền giấy trơn đồng nhất với các card cùng trang. Giữ số liệu hôm nay, thành quả và lịch ôn.

- Rút gọn Thẻ vừa ghép của từ ghép như thẻ khác; giữ giải thích và mẹo nhớ ở thẻ full. Khôi phục thẻ sau ghép đúng khi reload, xử lý chạm popup trong animation và giữ grading của lượt ôn.

- Thêm So nét chữ 勹／刀, dùng chung trong ưu tiên mảnh nhiễu Game 2.

- Căn hai mép nút Chơi lại với mép ngoài card Hoàn thành hoạt động trên mọi chế độ; giữ padding CTA bên trong card và spacing dọc.

- Game 2/3 ưu tiên mảnh nhiễu dễ nhầm theo Bắt mạch, đồng âm và cụm ghép gần nhau; chỉ dùng mảnh đã học, giữ số đáp án lặp và bàn đang dở.

- Thêm nhóm So nét chữ 同／问／间／司, phân biệt chấm đầu, vách trái và nét ngang bên trong; sửa regression nhận diện HTML đã escape ở bài luyện tình huống.

- Bổ sung 21 nhóm tình huống theo đồng âm, gần nghĩa và từ ghép cố định, gồm 做／作; liên kết thẻ và bài học, chấp nhận đáp án tương đương theo ngữ cảnh.

- Rà mặt chữ trên 15 bài và 214 bộ thủ; bổ sung 53 nhóm So nét chữ (gồm 力／刀／九), liên kết biến thể bộ về thẻ gốc, giữ nguyên nhóm cũ và tiến trình. Thêm regression menu/thẻ/quiz.

- Bổ sung nhóm So nét chữ 又／文／女: nhận diện theo nghĩa và pinyin, phân biệt hai/ba/bốn nét và vị trí chấm/ngang; liên kết các thẻ bộ thủ, thẻ chữ và bài liên quan.

- Thêm nhóm So nét chữ 囗／口 (Vi/Khẩu), luyện nhận mặt theo nghĩa và pinyin, giải thích khung bao ngoài so với ô miệng; liên kết cả thẻ bộ thủ và bài liên quan.

- Bổ sung Bắt mạch 很／太: 5 tình huống, phân biệt miêu tả, cảm thán tích cực/tiêu cực và 不太; liên kết cả hai thẻ và bài liên quan.

- Cắt bỏ phần tranh ô kế bên trong 3 minh họa 起, 对, 东; giữ nguyên pixel tranh chính, cập nhật cache và regression dùng chung thẻ/game.

- Phát bản ghi sau khi giải mã xong, để lượt phát tự động của thẻ ghép đúng dùng một nguồn âm duy nhất.

- Giữ phát âm đang đọc khi thẻ vừa ghép đúng nhận lại yêu cầu phát cùng âm.

- Rút gọn chip lọc thành “Theo tình huống”.

- Thêm chip Tất cả, So nét chữ và Dùng từ theo tình huống trong Bắt mạch dùng từ.

- Bắt mạch thêm 8 nhóm chữ gần giống nhau và 19 câu nhận mặt chữ theo nét.

- Thay nhạc nền và âm tương tác bằng soundscape mềm; cue hoàn thành bàn và fanfare cuối batch/bài, tránh chen giọng đọc và phát lặp khi xem kết quả.

- Bổ sung kiểm thử thao tác Cài đặt âm thanh trên Chromium/WebKit với ba viewport, dùng markup và handler thật; media/storage giả lập.

- Gộp công tắc nhạc nền và âm trò chơi vào Cài đặt chung; bỏ công tắc khỏi bàn chơi, giữ preference và cơ chế phát âm. Thêm regression cài đặt âm thanh.

- Gỡ các quy tắc selected cũ đè Button System (lỗi tái hiện bằng Chromium); tổng hợp sai khác computed styles trên cả matrix kiểm thử.

- Sửa specificity của selected và các biến thể kích thước button; bổ sung regression trạng thái chuyển đổi; cố định runner browser test Ubuntu 24.04 để tương thích Playwright.

- Sửa button Xem kết quả khi chuyển primary/secondary, đồng nhất interaction state, trạng thái khoá hoạt động và lựa chọn menu lọc; thêm kiểm thử computed styles Chromium/WebKit.

- Thêm 17 nhóm Bắt mạch với 42 tình huống cho bài 1–15, gồm 想/要 và các câu chấp nhận nhiều cách nói.

- Đồng bộ button action trên học, ôn, bàn chơi, thẻ, kết quả và Bắt mạch: token chung, hierarchy và states; giữ component game/illustration đặc thù. Thêm regression contract vào prebuild.

Thiết lập workflow GitHub và tài liệu bàn giao trên development. Bảng dưới ghi commit từ kho nguồn Sites theo thứ tự mới đến cũ. Một số commit cũ chỉ có mô tả chung “Update Site source”.

- fe5ae2c Preserve learned prerequisites when replaying completed groups
- 11c4ed5 Prioritize missed assembly skills and retain first-attempt review evidence
- a9ed5e9 Apply approved location and ongoing-action illustrations
- 5850851 Match water and book component illustrations to their own meanings
- cf8f9fd Focus the play HUD and share group progress and contextual card details
- 3900378 Use familiar assembly distractors and explain piece versus position errors
- 72eb017 Unlock practice groups from learned components across lessons and review
- ac0c31f Update Site source
- 5b683e7 Preserve word-board checkpoints across curriculum refresh and verify current review flows
- c07a061 Respect lesson prerequisites at activity entry and preserve resumed boards
- 155c7e5 Update Site source
- a852872 Update Site source
- 6a8ffcd Update Site source
- ecb1504 Update Site source
- 01d6e86 Update Site source
- 64a9541 Exercise radical pairs on fresh and restored boards
- e61b1dc Update Site source
- 951de68 Update Site source
- b370b15 Update Site source
- 5fb18c5 Compare 怎么, 什么 and 怎么样 in context
- f2611fe Update Site source
- 8f28d9b Update Site source
- b2a9020 Expand usage practice across vocabulary cards and review
- 01f52c3 Update Site source
- 193c6b9 Update Site source
- d22475c Update Site source
- 59050e4 Update Site source
- 36f87a6 Update Site source
- 6f3f28c Update Site source
- e339116 Restore prerequisite illustrations and show a single apple for one
- 19fb2a4 Update Site source
- ce6522c Update Site source
- 7ea2952 Update Site source
- a63bd25 Update Site source
- 247d356 Update Site source
- 039aa27 Update Site source
- e636c09 Update Site source
- cf60aef Update Site source
- 822da53 Update Site source
- 2e1e0ea Update Site source
- aaef0de Update Site source
- d8e030f Update Site source
- 855dbba Update Site source
- a576cf4 Update Site source
- 6d1ea88 Update Site source
- 348041b Update Site source
- f43ed2a Update Site source
- 7266af7 Update Site source
- 32df24a Update Site source
- a61e230 Update Site source
- ac50546 Update Site source
- c985884 Update Site source
- d7c0244 Update Site source
- 6a23ca9 Update Site source
- affd727 Update Site source
- 4c73325 Update Site source
- e3fd7b4 Update Site source
- 1e9fffd Update Site source
- 16717cd Update Site source
- 29ef86f Update Site source
- a7049cd Update Site source
- a46d0f6 Update Site source
- 97aff36 Update Site source
- f3b8367 Update Site source
- 5f50620 Update Site source
- e0c2b42 Update Site source
- 20f4a14 Update Site source
- 285c81a Update Site source
- 72800a5 Update Site source
- 7a7cdc3 Update Site source
- 2c3bbd0 Update Site source
- ffd4eee Update Site source
- 57ca4a3 Update Site source
- 5b39b90 Update Site source
- 0310682 Update Site source
- 4591e8a Update Site source
- 3a79a1c Update Site source
- 0f1e6e2 Update Site source
- 15688b8 Update Site source
- 7daa056 Update Site source
- 05b0cb1 Update Site source
- 9360901 Update Site source
- 368744a Integrate added vocabulary into existing lessons
- 7572000 Update Site source
- 6f33a37 Update Site source
- 0acba60 Update Site source
- 86cbeb5 Update Site source
- 926e82b Update Site source
- 2814fdc Update Site source
- 5ff403d Update Site source
- 94ca5df Update Site source
- f7d310e Update Site source
- 702cd1c Update Site source
- 5ffbb2e Update Site source
- 54616f9 Update Site source
- 28657e5 Update Site source
- 6a862ce Update Site source
- c6e4b22 Update Site source
- c537c55 Update Site source
- 1eb2924 Update Site source
- e1497aa Update Site source
- 94a0d8b Update Site source
- ff1b58b Update Site source
- 270f310 Update Site source
- 48a5347 Allow switching games in due review
- 38649d7 Update Site source
- aa0bc07 Update Site source
- 72c39ab Update Site source
- 99fafd3 Update Site source
- 67c50e3 Update Site source
- c3f268a Update Site source
- 8079372 Update Site source
- 2e83340 Update Site source
- 25996b2 Update Site source
- 1b32d86 Update Site source
- ed457b8 Update Site source
- 235fc96 Update Site source
- 8539c96 Update Site source
- d0d9d96 Update Site source
- 6df72b8 Update Site source
- 5f97a45 Update Site source
- b86fd3f Update Site source
- d4b9afc Update Site source
- 55a0c8a Update Site source
- 9c49366 Update Site source
- d300ff4 Update Site source
- d92e4ff Update Site source
- fddef5c Update Site source
- 00ef714 Update Site source
- b85cf87 Update Site source
- d29a06e Update Site source
- dc838b9 Update Site source
- c563985 Update Site source
- be89007 Update Site source
- 570ed65 Update Site source
- 1795e33 Update Site source
- 5391030 Update Site source
- 8f5c293 Update Site source
- 714783e Update Site source
- 6c4e775 Update Site source
- aa4e0fb Update Site source
- b5b8deb Update Site source
- ed13956 Update Site source
- d582151 Update Site source
- 19d241a Update Site source
- 2613029 Update Site source
- ba13cc5 Update Site source
- e3b4537 Update Site source
- 8f89afc Update Site source
- 8844c03 Update Site source
- 6cc3be9 Update Site source
- 29ddf81 Update Site source
- 381ffea Update Site source
- a0fd85c Update Site source
- f51f9a9 Update Site source
- 7cf8495 Update Site source
- b03b3d2 Update Site source
- 41842c6 Update Site source
- 7efdc43 Update Site source
- 081ad14 Update Site source
- 5166bb7 Update Site source
- 30164ee Update Site source
- 401ecc6 Update Site source
- 8c1ba2f Update Site source
- 8c96b82 Update Site source
- 69b8732 Update Site source
- aadd14f Update Site source
- 093b670 Update Site source
- dc95aed Update Site source
- 9de6f01 Update Site source
- dac291c Update Site source
- 5da0b5c Update Site source
- c10b5b1 Update Site source
- 30485b8 Update Site source
- 5975396 Update Site source
- 69de2a3 Update Site source
- 3e9b12d Update Site source
- 41ae410 Update Site source
- 7f36a1b Update Site source
- dbeab8f Update Site source
- e05b8ff Update Site source
- 4fd1b63 Update Site source
- 0f90765 Update Site source
- 7efaacb Update Site source
- 2489c67 Update Site source
- f132970 Update Site source
- b72eb0b Update Site source
- 7562af7 Update Site source
- f466496 Update Site source
- 9e74195 Update Site source
- 2f4bc03 Update Site source
- acbca6f Update Site source
- 6cb058a Update Site source
- 9fbfc15 Update Site source
- b9e4a99 Update Site source
- b5716c5 Update Site source
- 4a2ad09 Update Site source
- 8b42868 Match radical frame backgrounds to each illustration paper
- 6333a02 Update Site source
- 776d959 Hide the activities button in review sessions
- 880d2d0 Update Site source
- 0b48509 Update Site source
- 7a23a1d Update Site source
- 892739f Update Site source
- d7dd0a0 Update Site source
- f46851e Remove the additional tablet garden background
- 54a1d37 Update Site source
- 1860dbb Center the tablet review shop and pattern its empty margins
- 1175ab4 Update Site source
- 4b3f4a3 Update Site source
- 5083e21 Paint two new garden edges around the original tablet map
- f0d499a Update Site source
- 1fb1e4d Use a seamless Chinese fret motif in desktop map margins
- fe94eb3 Update Site source
- 76117ab Use continuous illustrated countryside across lesson boundaries
- dbc3886 Update Site source
- f29048a Paint distinct rice paddies and village waterways along the lesson map
- b49c430 Update Site source
- 2eda29b Move desktop streetscape into lesson map margins
- 5955e7a Update Site source
- 30c1172 Extend the desktop alley scene with layered storefronts and tiled courtyard walls
- 6534a9f Update Site source
- 6c0d5f9 Composite header ink on one continuous paper background
- e0faa96 Update Site source
- 0052d3a Update Site source
- 4b53da6 Update Site source
- 72f9073 Update Site source
- 6e985e4 Update Site source
- 615abf4 Update Site source
- 8df37b4 Update Site source
- 87c300f Update Site source
- 493e115 Update Site source
- 9b3369f Update Site source
- db81131 Use the radical illustration for legacy radical cards and saved previews
- 73b1574 Update Site source
- 4fdac0e Show the entire illustration on collection cards
- 8ca7f86 Update Site source
- 1b3c6b7 Update Site source
- 5198291 Sync 114 illustrated radicals and show pending art in study cards
- ee7b951 Update Site source
- 0f851c7 Update Site source
- c3e8173 Restore doorstep cat sizing, interaction and light after header restyle
- 5c5fff8 Update Site source
- 2701cfd Update Site source
- 26b8a44 Frame the alley header with a traditional double border
- ef054a1 Match the painted plaque, foliage and lantern in the reference header
- 9f5cc76 Give the alley header a textured ivory paper background
- 0b70a39 Separate the alley heading from the lesson map
- 735e565 Place warm light at the active lesson cat
- 3837b72 Anchor light to individual storefront openings
- 986370a Update Site source
- fcdf3b8 Update Site source
- 0d31abf Light the current lesson shop and add a tappable alley cat
- 2216984 Update Site source
- a4583b4 Frame the Dạo hẻm map heading with hanging foliage
- 43c2bc9 Update Site source
- 30a7961 Update Site source
- 039e4e2 Update Site source
- 878d95c Update Site source
- e639017 Update Site source
- 0961370 Update Site source
- 9e86332 Update Site source
- 54904cc Update Site source
- 97f9221 Update Site source
- cff7c9b Update Site source
- a52a5f0 Update Site source
- 46ab1cb Update Site source
- 07befae Update Site source
- a57232e Update Site source
- 8c21d04 Update Site source
- 23fd7d7 Update Site source
- 03504f0 Disambiguate visual matching and provide contextual prompts
- 130a528 Complete textbook lessons 13 through 15
- 471154c Update Site source
- 745f54f Update Site source
- 5a63c90 Update Site source
- 2146e4a Add illustrated textbook lessons 10 through 12
- 62f1889 Update Site source
- 3372182 Update Site source
- a5758eb Update Site source
- 79bbbde Update Site source
- 16b8b19 Update Site source
- 585cd6e Give individual character cards dedicated illustrations
- 26908ed Update Site source
- 6e3118a Update Site source
- f90bbe6 Update Site source
- 7e35f52 Update Site source
- 15e291a Update Site source
- cf671c8 Update Site source
- c71c3b4 Update Site source
- 0840857 Update Site source
- 0e1e436 Update Site source
- 3855ad0 Update Site source
- 4cc8c66 Update Site source
- c9cdf77 Update Site source
- c0b7b63 Update Site source
- 4c1656a Update Site source
- 4d59222 Update Site source
- be1a887 Update Site source
- 808d95b Update Site source
- 48a3e8d Update Site source
- 097054c Update Site source
- a5cda61 Update Site source
- ea19fd6 Update Site source
- c25b97a Update Site source
- 6007505 Update Site source
- 88a87f2 Update Site source
- 7e0d517 Update Site source
- 168e66e Update Site source
- 17a0f7d Update Site source
- a36f1ea Update Site source
- 5eee349 Update Site source
- 5e49892 Update Site source
- 44b3823 Update Site source
- 260cce7 Update Site source
- 50445e8 Update Site source
- 408893c Update Site source
- d05843b Update Site source
- b7257c2 Update Site source
- f74a7fb Update Site source
- 1cf326f Update Site source
- 2a0387c Update Site source
- 0ac1a90 Update Site source
- 532bcbf Update Site source
- 4270d9e Update Site source
- 1620476 Update Site source
- 2afc7a1 Update Site source
- 07e4727 Update Site source
- 9651976 Update Site source
- 8614f91 Update Site source
- 141495e Update Site source
- 3c1286e Update Site source
- 7fab00a Update Site source
- 17a5e4b Update Site source
- bb02b54 Update Site source
- 8a12018 Update Site source

## Collection dashboard
- Đổi nhãn nút xoá tiến trình; giữ nguyên xác nhận và chức năng.
- Dashboard hôm nay: KPI, lịch sử thành quả 7 ngày, phân bố cấp thẻ, CTA theo trạng thái.
- Thêm regression dữ liệu và trạng thái rỗng; cập nhật cache CSS/JS.

## Lesson panel cleanup
- Bỏ quiz nhận mặt thành phần chữ riêng khỏi tất cả trang bài học; giữ nguyên game và dữ liệu cũ.
- Bắt mạch dùng từ dùng cùng component disclosure với Nội dung bài; giữ link theo bài, nội dung và lối vào từ Tiệm thuốc bắc/thẻ từ.
- Bổ sung regression và cache version.

- Bỏ đường phân cách giữa Ráp thành chữ và Nhớ chữ đơn trên mọi trang bài học; cập nhật phiên bản CSS.

## Lesson section hierarchy
- Tách tiến độ bộ thẻ, hoạt động game và tài liệu học thành ba vùng; đưa Bắt mạch vào cùng vùng với nội dung bài/mẫu câu.
- Điều chỉnh heading, khoảng cách section, nền nhẹ nhóm game và disclosure; không đổi luồng học hoặc dữ liệu.
- Mở rộng regression cho thứ tự ba section và vị trí entry Bắt mạch.

## Rà tranh theo nghĩa của chữ thành phần

Rà 652 thẻ HSK qua 15 bài và tranh đang dùng. Trong 285 thẻ chữ thành phần, 268 lượt từng dùng tranh của từ ví dụ. Sau sửa còn 0 lượt. 211 thẻ có tranh riêng hoặc tranh cùng nghĩa; 74 thẻ dùng gợi nghĩa hiện có trong lúc chờ hình phù hợp. Tách nhóm nhiễu thời gian, vị trí, lượng từ và trợ từ trên bàn nhận hình, kể cả khi mở phiên cũ.

- Gắn bốn tranh đã duyệt cho 昨天, 今天, 明天 và 能 vào đúng ngữ cảnh bài 11, 5, 6 và 8. Bổ sung kiểm tra ảnh cho thẻ đã lưu.

## Tranh đời thường đã duyệt

Đã gắn 57 tranh đã duyệt theo nghĩa của 74 lượt chữ thành phần và 22 thẻ từ. Đối chiếu 285/285 thẻ thành phần có ảnh, 0 thẻ lấy trùng ảnh từ ghép ví dụ. Giữ bản duyệt cuối cho ba ngày và 能. PASS card-gallery và dependency-batches. Chưa kiểm tra trực tiếp trên iPhone.

- Gắn bốn tranh đã duyệt cho 第, 都, 非常 và 那 nghĩa “vậy thì” ở bài 15. PASS card-gallery và dependency-batches. Sáu tranh còn lại chờ duyệt lại phong cách.

- Đã tích hợp 6 ô từ bản cuối được duyệt: 去年, 明年, 号 (ngày trong tháng), 月, 白 trong 白天, 鸡 trong 鸡蛋. Kiểm tra gallery, nhóm học và ngữ cảnh khi mở thẻ đã lưu.

- Audio: preload/decode game cues, skip stale cold cues, preload cat audio, and add independent music/effects/pronunciation volume controls with device-scoped persistence. Preserve existing recordings and gameplay.

- Âm thanh: ghép đúng chỉ giữ phát âm, không phát hiệu ứng đúng hoặc tiếng chạm tile cuối; giữ âm sai và hoàn thành lượt/bài.

- UI: khôi phục spacing 16px giữa cụm tab đang hiển thị và khung hoàn thành hoạt động trên màn chơi chung; không thêm khoảng trống khi tab ẩn. Bổ sung regression hình học trên Chromium/WebKit.

- Tiệm thuốc bắc: mỗi ngăn mở page riêng, nút quay về thống nhất; vào ngăn trước khi bắt đầu game, thoát game về ngăn tương ứng, giữ liên kết ôn trộn cũ.

- Gắn 9 tranh đã duyệt cho 上午, 下午, 个, 真, 在 (bài 11), 再 (bài 13), 对不起, 没关系 và 没事. Hai tranh cuối đã duyệt và đã gắn vào 事 (bài 7) và 不客气 (bài 1). Hoàn tất 11/11 ô.

- UI Game 2: phản hồi ráp đúng phẳng trên arena, chuyển động glyph nối với mảnh vừa đặt, giữ sơ đồ cấu tạo và nội dung giải thích; bỏ các khung lồng nhau.

- Game: cập nhật tile tại chỗ thay vì dựng lại toàn bàn, lật 120ms và mở thẻ sau ghép đúng 200ms; không thay logic học/ôn.

- Thêm thẻ từ 又 (yòu, phó từ chỉ việc lặp lại) vào bài 13 cùng 再, dùng tranh u53c8-repeat-approved đã duyệt và ví dụ 他又来了。 Kiểm tra dữ liệu bài, định danh, phân loại, ảnh và khôi phục thẻ: PASS.

- UI hoạt động: nhóm đã học màu xanh, số mục/trạng thái cạnh tên nhóm, chữ Hán xuống dòng chiếm hết chiều ngang; sửa tràn chữ trên mobile.

- UI bàn chơi: thống nhất spacing header, HUD, progress, tab, hướng dẫn và đề bài; ẩn badge rỗng, bỏ padding thừa ở đề ráp chữ. Giữ màn hoàn thành nguyên vẹn.

- Bài 1, 大 và 家 trong 大家: dùng nghĩa riêng và hai tranh đã duyệt. Rà 285 thẻ thành phần: còn 21 lượt dùng tranh vị trí initial/final/third và 6 lượt khác có diễn giải vị trí/âm tiết; cần xem theo từng nghĩa trước khi thay.

- Tile: chỉ áp hover khi có chuột, không áp hover giả lên màn cảm ứng; regression dùng tap thật trên WebKit/Chromium mobile.

- Sửa nghĩa 27 lượt chữ thành phần theo ngữ cảnh, giữ từ ví dụ. Kiểm tra 27 thẻ hiện tại và khôi phục thẻ đã lưu PASS. Ba bảng tranh tương ứng đang chờ duyệt.

- Tile: giữ mặt thẻ trong vùng nút, không để trang trí bắt sự kiện của ô bên cạnh; browser regression dùng layout bàn chơi thật và kiểm tra hit area.

- QA: kiểm tra số cột theo breakpoint thật; thu thập toàn bộ lỗi browser matrix thay vì dừng ở lỗi đầu tiên.

- QA: chuẩn hóa whitespace khi so sánh chữ hiển thị trên Chromium/WebKit, kiểm tra thêm DOM text và trạng thái chọn/lật úp; không thay đổi giao diện hay gameplay.

- Đã gắn 12 tranh thành phần duyệt lại và tranh số nhiều cho 们. PASS 13 thẻ hiện tại và 13 thẻ đã lưu. Trong 27 lượt thành phần, còn 15 tranh chưa xác nhận duyệt.

- Gắn 15 tranh cuối đã duyệt cho bài 8–15. Hoàn tất 27/27 thẻ thành phần và thẻ 们. PASS 28 thẻ hiện tại, 28 thẻ khôi phục và đối chiếu SHA 15 ảnh WebP.

- Rà chữ đơn trong 15 bài. Nhóm 车／牛／午, thêm 日／月／白 và 14 nhóm phân biệt nét. 天 còn trong nhóm 大／天／太.

- Thêm nhóm nhận mặt chữ 土／士／生, liên kết từ bài có bộ thủ liên quan và thẻ bộ 土.

- Tách so cách dùng khỏi so nét: thẻ bộ thủ mở luyện mặt chữ, xem mẫu rồi che và nhận lại; bổ sung 几／儿.

- Nút trên thẻ dẫn tới bài so nét ghi “Phân biệt nét chữ”. Đổi phiên bản tải tài nguyên Bắt mạch và kiểm tra cả hai nút trên thẻ 生 bài 1.

- Sửa focus ngoài ý muốn khi chuyển trang, mở kết quả, chọn lọc, đổi nhóm Bắt mạch và vuốt gallery; chỉ chuyển focus chủ động cho bàn phím. Dialog dùng anchor tĩnh thay vì tự focus nút đầu tiên. Giữ focus-visible và chức năng nhập liệu. Thêm regression browser Chromium/WebKit và static contract.

### Thẻ từ ghép và minh họa 学
Đã thêm lời giải và mẹo nhớ theo từ ở chi tiết thẻ và kết quả Game 3, thay cảnh học làm gốm trong 学 của 学生 Bài 1 bằng cảnh học trên lớp. Kiểm tra dữ liệu bằng `node tests/compound-notes.cjs`.

- Căn hai mép khung so sánh trong chi tiết thẻ theo gutter chung của Câu ví dụ; áp dụng cả so nét và so cách dùng trong học, ôn và bộ sưu tập. Không đổi nội dung hoặc padding trong khung. Thêm regression browser cho hai loại so sánh.

- Ôn đến hẹn: tách bộ thủ SRS của batch khỏi thành phần dùng để ráp. Không bắt luyện lại riêng bộ thủ đã thu thập nhưng không thuộc batch; vẫn giới thiệu tiền đề chưa học. Giữ game ráp, lịch SRS và phiên đã lưu; thêm regression phạm vi batch và unlock.

- Tách clue ra đề khỏi nghĩa học chứa chữ Hán: sửa các ngữ cảnh đã rà, áp dụng chung ráp chữ/ghép từ/mặt hình và fallback, kể cả phiên lưu. Giữ nguyên lời giải và gợi ý chủ động; thêm regression toàn bộ thẻ.

- Khôi phục scroll khi Back/đổi lại route, kể cả đóng thẻ và quay từ kết quả. Giữ disclosure và số hàng đã tải trong Bộ sưu tập; giữ scroll khi quay về thẻ từ Bắt mạch. Thêm regression điều hướng.

- Rà 194 giải thích từ ghép, viết lại 125 mục yếu/thiếu cơ chế, ưu tiên từ cố định, ngữ pháp, cấu tạo theo khối, âm đọc và mẹo đối chiếu; giữ các mục đã giải thích trực tiếp. Riêng 什么 bổ sung thông tin dạng viết cũ, vai trò âm tiết và hai ô thành phần. Thêm kiểm tra compound-notes vào prebuild.

- Rà lượt hai 69 mục còn lại, nâng cấp 68 lời giải/mẹo nhớ; bổ sung 40 bộ ô thành phần theo ngữ cảnh; sửa clue cũ 什 bị gán nhầm âm me. Không đổi SRS/ảnh/UI.

- Thay nhìn mẫu/che mẫu ở 25 nhóm So nét chữ bằng nhận diện mặt chữ theo nghĩa và pinyin. Bảng so sánh tùy chọn trước khi luyện, giải thích nét sau đáp án; giữ chế độ tình huống và lịch học.

- Cân lại nhóm lẻ sau đóng gói tiền đề, ưu tiên tránh nhóm/bàn một mục trên các game học, tổng ôn và ôn; giữ trần 12 và mọi nội dung. V2 giữ nguyên prefix đã chơi của phiên cũ, cân phần chưa bắt đầu; thêm regression bài 2, 37 mục và checkpoint.

- Đồng bộ bốn chấm Dạo hẻm với checkpoint từng hoạt động/nhóm trong bài; hiện tiến độ một phần thay vì chỉ đếm hoạt động đã xong, không tô nhầm thứ tự. Header hiển thị số nhóm hoàn thành khi có phiên; giữ lịch sử và dữ liệu học.

- Dùng lại tranh lớp học đã duyệt cho mọi thẻ chữ 学, tất cả bài và gallery, kể cả bản lưu cũ; đồng bộ resolver và hai đường dẫn asset chữ đơn cũ. Giữ nguyên ảnh từ ghép/chữ khác; thêm regression vào prebuild.

- QA: mở rộng CI chạy thêm 16 regression suite độc lập ngoài prebuild; báo cáo tất cả lỗi và fail job nếu bất kỳ suite nào lỗi. Không đổi runtime.

- QA #81: cập nhật test thứ tự từ theo nhóm V2 nhưng giữ kiểm tra tiền đề; sửa khai báo trùng 又 bài 13, giữ định danh cũ cho bản lưu, chỉ một thẻ bổ sung trong bài học mới. Không sửa dữ liệu đã lưu.

- QA #82: ngăn alias từ vựng đã ngừng dùng tạo fallback ảnh bộ phận không tồn tại; giữ tranh theo định danh cũ và mới, tách ảnh bộ thủ. Thêm regression cho thẻ lưu thiếu metadata.


## Đồng bộ lịch ôn giữa các luồng
- Ôn đến hẹn đối chiếu lịch SRS chung khi mở lại lượt đang dở; bỏ target đã được ôn ở nơi khác, giữ lỗi ráp chưa xử lý và các tiền đề cần thiết.
- Giữ checkpoint hoàn thành, tránh chơi lại phần đã giải của bàn bị lọc; đóng lượt nếu không còn target. Khắc phục guard recallSession cũ làm Tổng ôn không cập nhật lịch sau lần chấm trước.
- Bổ sung regression cho lượt dở, reload, Đã nhớ/Chưa nhớ và chấm sau kỳ ôn; CI chưa xác minh.

## Mẫu câu trong bài
- Bổ sung mục Mẫu câu cho bài 1–3, mở rộng toàn bộ 15 bài: 233 câu luyện, 45 nhóm hội thoại và 40 nhóm ngữ pháp theo giáo trình 新HSK教程1.
- Mỗi nhóm có hướng dẫn cách dùng; từng câu có chữ Hán, pinyin, nghĩa tiếng Việt và nút Nghe câu. Phân biệt mẫu giao tiếp và ngữ pháp, loại trùng trong bài.
- Sửa cách giải thích 了 và đơn vị 斤; giữ gameplay và dữ liệu học. Bổ sung regression về độ phủ và hiển thị; CI/QA thiết bị chưa xác minh.

## Shared vocabulary sentence examples
- Link all 233 lesson patterns to explicitly reviewed vocabulary sense IDs, merge the old sentence examples, add 82 original examples for sparse senses and intermediate words. At least two distinct examples for all 347 main vocabulary senses, 285 word components and nine intermediate words.
- Remove two-example cap; display first four and accessible expandable remainder, sort own lesson/anchor first, deduplicate by normalized sentence, preserve pinyin, Vietnamese meaning, existing traditional forms and audio. Component examples follow the correct host word; no blind substring matching for vocabulary.
- Preserve card IDs, game/SRS, and radical examples. Regression for all cards, lesson links, alternate senses, restored cards, audio and expansion. Repair base CI #99 lesson-panel nested-section and Han regex assertions; new CI pending.

## Sentence disclosure regression
- Tách class Xem thêm câu khỏi lesson-sources, giữ spacing, typography và nút nghe. Không đưa chú thích nguồn trở lại thẻ từ ghép. Bump cache và thêm kiểm thử riêng; CI #100 đã pass suite câu ví dụ nhưng build fail vì class trùng. CI mới chưa xác minh.

## Adaptive SRS groundwork (shadow only)
- Integrate pinned upstream ts-fsrs 5.4.1 / FSRS-6 and local browser bundle; add separate per-skill memory model, 90% target, genuine evidence from existing games and recall buttons, deterministic bounded history and offline merge.
- Preserve all existing due dates, ownership, tiers and curriculum while collecting independent signals in development. Do not activate adaptive scheduling or release this foundation on its own. Add oracle comparisons and 30/90/365-day synthetic simulation to regression; CI pending.

## Adaptive SRS candidate planner
- Repair CI #102 missing VM day variable in model regression.
- Add side-effect-free FSRS due candidate ranking and per-skill activity pages, including whole-word recognition and genuine unlearned prerequisites, keeping every page within 12 cards. Unknown legacy recall remains unknown; no change to live scheduling yet. Add planner regression, bump cache; new CI pending.

## Adaptive review session integration
- Connect candidate plan to resumable adaptive review sessions behind the closed activation gate. Explicit skill pages, existing group menu, stable board identity, mandatory rating and failed-attempt precedence.
- Reconcile externally reviewed skills on resume; retain other skills, pending grade and completed boards. Add regression for game/reload/review-drawer cases. CI #103 passed; new CI pending. Legacy due schedule remains active.

## Adaptive schedule and rank projection
- Fix CI #104 adaptive restore: explicit skill pages no longer run through legacy session migrations.
- Add gated FSRS date/reward branch, due/mistake selection, short-interval labels and collectible rank rules independent of fixed days. Preserve legacy appointments and incomplete calibration ranks. Attribute compound failures/hints to the actual prompt. Test activation path without enabling it for users; CI pending.

## Memory status and adaptive sync
- Add read-only per-skill memory estimates, stability and next appointment to collected card detail, without adding clutter to play popups or fabricating unknown recall.
- Merge independent adaptive review answers and completed checkpoints across devices when plans match; keep overrides paired with snapshots, reconcile on resume. Preserve legacy sync path. CI #105 passed; new UI/merge tests and synthetic catalog size audit pending. Activation remains gated.

## Adaptive SRS capacity and offline replay QA
- CI #106 PASS; card-only size audit leaves about 544 KB for other state. Extend to representative full saves with curriculum and adaptive board snapshots; experimentally measure lossless gzip without changing the production save format.
- Prevent simultaneous early offline ratings from multiplying FSRS stability or lapses on replay. Compact merged long histories on load with identical projected state; preserve legacy rank and date. Regression and full payload report pending CI. Activation remains closed.

## Lossless save capacity
- CI #107 PASS; full synthetic save 3.04 MB exceeded 1.9 MB storage cap; experimental gzip envelope ~281 KB.
- Add server-only versioned gzip/base64 codec for oversized saves with unchanged stored row cap, decoded-size bounds, plain JSON HTTP contract, and safe error handling. Keep existing raw JSON rows readable and small saves unchanged; no schema migration. New client rejects accidental internal envelope responses and shows local quota failures.
- Add actual synthetic Worker/D1 route regression and full fixture round-trip. CI pending; local quota/real-device and compatible rollback validation remain required. SRS activation remains closed.

## Multi-level storage decision
- Record approved long-term D1 multi-record + IndexedDB architecture for future HSK levels, replacing single-save scaling as the target. Define migration/compatibility, incremental sync, global card identity and QA gates. Documentation only; no runtime change or migration.

## Storage V2 Phase 0
- Inventory legacy storage, identity, gameplay and sync dependencies. Correct direct-render audio fixture visibility and Worker test entrypoint exports; production runtime unchanged. CI pending.

## Storage V2 Phase 1 foundation
- Add pure global identity registry, namespaced lesson identity and lossless logical record converter. Keep legacy aliases and unknown fields, preserve original keys and frozen checkpoints; add full-fixture regression to CI. No runtime storage changes or activation; mapping audit and CI pending.

## Formula-first sentence patterns
- Tách 139 cấu trúc/cụm giao tiếp trong 85 nhóm, giữ 233 câu và liên kết nghĩa của thẻ. Ngữ pháp trước hội thoại, công thức màu theo nhóm từ vựng, biến thể và ví dụ đúng cấu trúc.
- Regression độ phủ, phân vùng ví dụ, category, thứ tự, renderer/audio; cache bust hsk-data/navigation/CSS.

## Storage V2 Phase 1 identity audit
- Freeze current HSK1 identity manifest, explicit reviewed groups and mixed legacy keys; preserve source records and reject silent ambiguity. CI #114 baseline PASS; new audit pending.

## Grammar substitution examples
- Bổ sung 81 câu luyện, tổng 314; mỗi cấu trúc/cụm giao tiếp có ít nhất hai ví dụ. Giữ kho cũ, thêm sense links; làm rõ một số công thức và ghi chú theo pattern.

## Storage V2 Phase 2 D1 foundation
- Add local-only additive schema, indexed logical records, bounded chunks, staged atomic writes and authenticated read-only V2 API. Add Miniflare regression; no production migration or activation.

- Fix erhua regression fixture to reflect shared per-lesson component identity and separately verify 一点儿 host pronunciation.

## Phrase-level grammar examples
- 13 mẫu cấp cụm/biểu thức dùng 38 ví dụ cụm riêng, sửa công thức cho đúng phạm vi; giữ 314 câu trong kho thẻ từ, không ép thành câu. Renderer/CTA và regression phân biệt cấp cụm/câu.

## Grammar scope and formula accuracy
- Audit all 139 patterns, explicitly classify 121 sentence, 14 phrase, 4 fixed-expression cards. Correct 19 formula entries and add phrase-level duration examples. Keep all 314 corpus rows/sense mappings unchanged; no game or storage change.

## Storage V2 Phase 3 migration foundation
- Local-only raw/gzip migration, resumable staging/verification, exact source CAS, old-client fence and compatible 426 API. No live migration or FSRS activation. Regression pending.

## Storage V2 Phase 4 local repository
- Shared frozen import registry, account-scoped IndexedDB, verified legacy import and retained backup, atomic logical-record changes/outbox with local CAS, blocked upgrade and persistence/failure handling. Add Chromium/WebKit regression. Runtime integration and real-device QA pending; no production change.

- Fix IndexedDB fixture to use captured key order; gate hydration and mutation on verified import publication.

## Storage V2 Phase 5a incremental protocol
- Active-generation bounded transactional mutations, revision/epoch CAS, digest-bound idempotent receipts, change feed, revision-fenced record reads, durable client wire/ack and safe remote delta. Conflicts fail closed; gameplay cutover, reset, guest claim and merge/replay pending.

- Add real Chromium/WebKit client protocol regression with mock network, delayed acknowledgements and safe remote-delta checks. Phase 4 browser tests verified in CI #127.

## Storage V2 Phase 5b rebase
- Add inverse delta and conservative three-way rebase for independent changes after definitive revision conflict, with new mutation ID and transactional outbox replacement; divergent sessions, skills and counters remain unsynced rather than lose evidence.

- Ensure equal-valued concurrent counters cannot bypass the evidence guard through parent object equality.

## Storage V2 Phase 5c bootstrap/reset foundation
- Add authenticated owner/revision-fenced snapshot download, small inline records and verified clean-device bootstrap; internal atomic reset with epoch rollover, idempotent reset receipt and stale outbox protection. No live reset endpoint or runtime cutover.
- Reduce early-rejection fixture body size after CI #131 local connection reset; recheck full suite.

## Storage V2 Phase 5d legacy reconciliation and guest claim
- Add device-specific migrated receipt proof, conservative same-epoch legacy reconciliation and staged durable outbox; explicit atomic guest claim with one-owner marker, original retained. No runtime cutover.

## Storage V2 Phase 5e large atomic mutation
- Add bounded resumable upload, staged preparation and single set-based atomic publish, shared idempotent receipt and reset/stale cleanup; keep small mutation protocol. No production migration or activation.

- Correct nested staged-mutation repository import path.

## Storage V2 Phase 5f recovery
- Fix duplicate large-upload browser fixture declaration. Add checksummed cloud/local logical recovery archives, non-overwriting local restore with stale epoch guard and preserved outbox, V2 rollback capability gate and recovery runbook.

## Storage V2 Phase 5g.1 local gameplay adapter
- Wire shared gameplay persistence to compile-time-disabled, guest-only IndexedDB adapter with hydration, grouped same-turn commits, durable outbox, honest pending/failure state and retry. Add actual app boot/lesson/reopen regression. Existing legacy default unchanged.

## Storage V2 Phase 5g.2 authenticated lifecycle
- Prepare generated pinned FSRS bundle in actual-app browser job and log boot failures. Add gated authenticated hydration, offline reopen, durable upload and safe reload for incoming/reset progress; no hot replacement.

- Fix duplicate lifecycle fixture variable before browser regression.

## Storage V2 Phase 5g.3 gameplay action checkpoint
- Add gated synchronous grading/reward/checkpoint action boundary, fail closed on action exception, immediate hint checkpoint across legacy/V2 and actual interrupted animation regression. No scoring change.

## Storage V2 Phase 5g.4 lifecycle
- Add gated exclusive gameplay writer lock, authenticated boot identity and explicit guest claim, durable confirmed account reset intent and disabled reset HTTP endpoint; keep reset UI gated. Add two-tab and lost-response regression.

## Storage V2 Phase 5g.5 integrated regression
- Extend real gameplay storage regression across actual prerequisite order, assembly, compound and explicit review rating restores; propagate synchronous V2 persistence failures, expose pending reset and avoid blocking declined guest claim. CI pending.

## Storage V2 Phase 5h.1 lifecycle completion slice
- Rotate claimed guest to new empty generation without reimport, keep retired claim recovery, explicit transactional guest-only reset and stale generation fence; cancel definitely rejected reset intent without replaying against newer revision.

- Validate changed record graph before small and large atomic publication; add malformed graph regression cases.

- Add actual browser-to-D1 E2E with lost committed receipt, cross-profile restore and owner isolation.

- Repair cloud-save regression mock to include standard Fetch response headers after standalone integration.

## Phase 6 FSRS retained evidence
- Close Phase 5 development acceptance on CI #152; retain long-lived immutable V2 observations, deterministic replay and conservative union; protect legacy history and reject forged or deleted observation records. Add FSRS persistence regressions, 426 client write fence and V2 sync scheduling. Both feature gates remain false.

## Phase 6 shared skill scheduling
- Read shared FSRS state across reviewed aliases without rewriting legacy records or checkpoints; deduplicate due targets, admit against shared history, label conflicting compacted baselines. Add active adaptive V2 browser/D1 grade and alias regression. Gates remain false.

- Use the actual FSRS due appointment with a controlled test clock in the adaptive E2E regression.

## Phase 7 scale baseline
- Isolate restore-only adaptive E2E profile from sequential writes; add 10k synthetic card logical, native IndexedDB, FSRS and wide D1 mutation benchmarks. Skip redundant unchanged graph-edge lookups with unchanged parent identity. Report snapshot capacity gaps, do not activate.

- Stream empty-device snapshots in bounded revision-fenced pages with durable cursor, resume same snapshot, validate before publish. Diff changed save partitions only; fix WebKit offline module/lost receipt fixtures.

- Safely restart obsolete unpublished stream after revision change; preserve verified local data. Cache shared skill projection and filter due deadlines before calculating recall; add equivalence and staging restart regression.

- Add internal server-derived canonical measured-skill due index, dirty invalidation and epoch fence with exact browser FSRS parity test. No activation.

- Batch verified snapshot pages into bounded strict IDB transactions and add bounded set-based canonical index maintenance; benchmark full synthetic D1 graph and 30k measured skill deadlines. No activation.

## Phase 8 integrated QA
- Close Phase 7 development scale benchmark on CI #160; fence stale live gameplay after verified reset or account identity mismatch, exercise offline checkpoint and real local D1 reset/restore in browser E2E. No live activation.

- Phase 8b: fence confirmed unauthorized live storage and test same-profile owner switching, outbox retention, restoration and guest isolation with synthetic identities. No activation.

- Phase 8c: gated verified static shell generation/service worker, real network-offline and cache update browser QA, legacy mutation 426 upgrade fence. No activation.

Phase 8b CI #162 browser E2E failed at return-A route timeout, after A→B isolation/outbox assertions passed. Suspected fixture hash navigation resolved against B's in-memory sessions before reload; switch via full document navigation, assert A's actual persisted session before opening it and separate B identities per engine. No runtime change for this timeout; re-test required. Phase 8c shell CI pending.

- Phase 8d: stop stale V2 lifecycle writes, verified lazy release media cache and audio byte ranges, core cache repair and interrupted install regression; independent PWA CI. No activation.

- Phase 8e: resume exact staged legacy/guest migration and bounded bootstrap; native IDB interruption regressions; improve independent offline network and owner isolation fixtures. No activation.

- Phase 8f: add actual legacy API/D1/browser migration and recovery receipt rehearsal; fix native TypeError assertion and physical network offline fixture. No activation.

- Phase 8g: expand migration rehearsal to review history, board/grade checkpoints, exact record preservation and actual pinned V2 client source rollback/forward reopening. No activation.

- Phase 8h: extend pinned rollback rehearsal to earlier API worker source and learning during rollback with exact forward receipt replay on shared local D1. No activation.

- Phase 8i: optimize bounded strict IDB staging and inline digest verification, instrument first-import cost, test native transaction rollback. No activation.

- Phase 8j: retain first native IDB error on transaction abort; stream exact remote baseline verification for local archive recovery without a second full snapshot. No activation.

- Phase 8k: resumable bounded local archive restore, exact publication verification and scale recovery benchmark; freeze archive before checksum. No activation.

- Phase 8l: bounded cloud-only archive frame export/verification and full synthetic scale test; keep existing v1 and all release gates.

- Phase 8m: streamed reset adoption with durable epoch staging, old data fence and atomic replacement.

- Phase 8n: share normalized in-flight sync fence; stage legacy reconciliation plan in durable bounded groups, retain exact source/outbox verification.

- Consolidate development CI: quick checks on ordinary pushes; explicit full QA per candidate SHA; keep all seven full suites and release gates. Freeze remaining Storage V2 scope as one closure batch.

- Closure batch: stream legacy reconciliation baseline with exact receipt proof; normalize live transport offline, use server-authoritative PWA navigation by default and reject protected standalone worker registration.

- Closure batch: full-scale streamed reconciliation/reset regression and bounded internal due-cache maintenance cursor, with explicit provider budget gate.

- Closure candidate: read-only D1 migration budget preflight and exact build checksum evidence; start consolidated seven-job QA, retain external activation gates.

- Fix shared merge ordering so partial ancestors cannot reorder remote container keys; retain exact one-record reconciliation delta and add regression assertions.

- QA repair: isolate independent large browser fixtures, report quota/reset stage evidence, enforce server-side read-only test profiles and retry focused jobs.

- Avoid full physical rewrite on streamed reset: exact delta, atomic epoch/outbox publication, resumable private-shadow cleanup and focused lifecycle regression.

- Separate curriculum-sized lifecycle qualification from the unchanged 10000-card stress; record Chromium success and unresolved WebKit large-reset timeout.

- Qualify all HSK1 release storage scenarios at curriculum size; preserve 10k stress in a separate manual workflow, retain all safety and seven-job release gates.

- 2026-12-10: Private opt-in Paperwood scene-first pilot, Bài 1–3 only; existing gameplay/state reused; no release.

## Portable progress transfer
- Add JSON download/import in Cài đặt → Dữ liệu học for the active legacy storage path, preserving collected cards, SRS history, lesson progress and saved sessions without exporting account/device identity or sync receipts.
- Import explicitly into a signed-in account with no learning progress; existing authenticated revision/epoch checks prevent stale writes, and failures do not overwrite local data. Keep Storage V2/FSRS gates and existing hosting/database unchanged.
- Add cloud-save round-trip, owner isolation, malformed archive, nonempty target, conflict and lost-response regressions to quick-check. Browser/device and CI verification pending.

- Progress transfer QA: extend quick-check to exercise actual download/import handlers; add native Chromium/WebKit file chooser/download and dialog geometry fixture to existing full browser suite. Previous commit quick-check PASS; native browser and real-device validation pending.

- Release v337: publish accumulated updates (candidate dd2fc013cbc4bd2a96b8bf93c17a5c36191104ef, seven full QA jobs PASS; production smoke PASS). No gate, domain or database change; real iPhone account transfer not exercised.

- Fix silent progress-export action on installed iOS PWA: native file share (JSON or identical JSON in .txt), visible manual download inside modal, clear status and cancellation handling. Preserve import validation and all storage boundaries; add handler and browser regressions.

- Released v338: iOS PWA progress export hotfix, full QA 7/7 PASS and production smoke PASS; real-device Save to Files unverified. No storage or hosting change.

## 2026-12-12 — Dữ liệu học
- Sửa lỗi xuất và nhập file khi thẻ đã lên cấp. Giữ nguyên lịch sử lên cấp cũ và mới.
- Chuyển trạng thái đồng bộ, đăng nhập, đồng bộ ngay và xoá tiến trình từ Bộ sưu tập vào Cài đặt → Dữ liệu học.

- CI: dùng User-Agent định danh khi kiểm tra Cloudflare workers.dev; chạy smoke read-only độc lập và giữ nguyên các điều kiện xác thực.

- Cloudflare: thiết kế login theo Hẻm Hanzi; tài khoản mới vào học ngay, nhập file tùy chọn trong Cài đặt. Lưu nhạc nền và ba mức âm lượng theo tài khoản, giữ cài đặt khi nhập và đồng bộ.

- Cài đặt: Đăng xuất Google sau khi đồng bộ thành công, giữ tiến trình/cài đặt. Khôi phục audio khi quay lại app, không phát bù âm cũ và không tự tắt nhạc khi lỗi phát.

## 2026-12-12 — Hanzi typography, review actions, comparison entries
Base 8e7232404e842f89eaff7e45aae4e6ee7ee46d7c. Replace scattered Chinese font families with shared Kai-inspired LXGW WenKai Screen stack, pinned jsDelivr 1.7.0, local Kai and Noto fallback; preserve Vietnamese UI. Equal review action bounds and one comparison entry per practice kind across shared card renderer; deduplicate terms, retain original practice IDs and show only relevant groups when multiple exist. Add all-card and action contract regression assertions, cache revisions. CDN font coverage/actual iOS rendering and CI pending; no offline font bundling, no data/storage/hosting change, no deployment.

- Combined shape action: when one card belongs to multiple visual groups, open one round directly and one deduplicated comparison table; each question retains original distractors, explanation and missed-question storage key. Other comparison types remain grouped visually with relevant-group picker where required. Updated regression fixture; real browser and font coverage still pending.

- 2026-12-12: Tô nền tile từ vựng trong tài liệu học, tham khảo Bắt mạch và bàn nhận nghĩa học mới theo tám nhóm; giữ trung tính các bài kiểm tra và ráp chữ, xử lý nghĩa đa loại. Không đổi dữ liệu học.

- 2026-12-12: Bàn chữ–hình khi ôn cũng tô nền mặt hình/nghĩa theo từ loại; mặt chữ giữ trung tính. Không đổi các mode khác hoặc tiến trình.

## Hanzi comparison browser fixture repair
Base 96cad56ee0d59690013ccad07254f71fe6c6c979. Full QA 48980665529: 6/7 required jobs successful; button-browser failed in six Chromium/WebKit viewport fixtures because isolated renderer omitted its esc closure dependency. Reuse actual esc and label definitions in fixture, add overlapping shape groups and verify deduplication, retained IDs, equal review button geometry and paint dimensions. No runtime changes; retain concurrent vocabulary cue changes. Full QA on successor required; iPhone and real font coverage remain unverified. No release or data changes.

## 2026-12-12 — Collection entry scroll
- Explicit Bộ sưu tập entry from the navigation tab, header, garden or legacy entry opens the dashboard at the top, including reselecting the active tab. Preserve loaded rows, filters, disclosures, browser Back and card-detail return scroll. Add navigation-flow regression; no learning-data or hosting changes.

## 2026-12-12 — Sync 503 recovery
- Retry transient 502/503/504 reads once; after ambiguous write failure re-read same owner and reset epoch, check pending mutation receipt before any bounded resend. Permanent gate/unverified-save responses stay fail-closed with distinct diagnostics. Preserve local progress, pending metadata, account isolation, import/reset/logout safety and existing storage/hosting gates.

## 2026-12-12 — Unrestricted comparison practice
- Allow all reviewed curriculum terms in Bắt mạch sound comparison/practice, even before acquisition, using the same question source for CTA availability and start. Shape and usage remain open; preserve game acquisition, SRS, sound completion and stable question IDs.

## 2026-12-12 — Compact sentence-pattern help and subject alignment
- Move general guidance into a title help icon, hidden by default. Separate formula slot sizing from example typography; align subject frames as wrapping inline groups. Audit fixed lexical formula slots against all annotated examples; correct 谢谢 and 再见 to verb yellow. Keep syntax/lexical distinction, all sentences, audio and SRS unchanged.

- Mẫu câu: thêm viền xanh lam cho tân ngữ trong ví dụ đã rà và ô công thức xác định rõ vai trò; help giải thích đủ tám màu nền từ vựng và hai màu viền cú pháp. Giữ nguyên câu, màu nền và audio.

- Mẫu câu: hoàn thiện sáu màu viền cú pháp và chú giải Help, rà vị ngữ/trạng ngữ/định ngữ/bổ ngữ theo phạm vi; giữ nguyên tám màu từ vựng, nội dung câu và phát âm.


- Ôn đến hẹn: chia nhóm theo mức ưu tiên SRS và liên hệ cấu tạo, giữ đủ bộ–chữ–từ trong lượt mới; trang chọn nhóm, tiến độ bàn, chú giải mức ưu tiên và nhóm đã ôn trong ngày. Giữ lịch SRS và lượt đã lưu; chưa phát hành.

- Mẫu câu: bỏ khung chủ–vị, dùng vạch đứng; đổi bốn viền còn lại sang xanh lam, xanh lá, cam và tím tươi, dày 3px. Đồng bộ công thức, ví dụ và Help.


- Tinh chỉnh nhóm ôn đến hẹn: xen kẽ cụm liên quan và cụm khác, giới hạn mềm 36 mục luyện gồm tiền đề, xếp ưu tiên 70% thẻ cấp thiết nhất + 30% trung bình; nhóm lỗi luôn trước. Hiện khối lượng luyện ở hàng nhóm, giữ nguyên các phiên đã lưu và lịch SRS.

- Mẫu câu: neo vạch chủ–vị khi xuống dòng, giữ vạch với ô công thức kế tiếp và hạn chế tràn viền lồng nhau; bổ sung browser regression cho cả bài học và chi tiết thẻ.

- QA: cô lập đồng hồ mô phỏng theo từng game harness, ngăn test ngày hôm sau ảnh hưởng các test khác; không đổi lịch ôn production.

## 2026-12-13 — Phase 2 coverage audit (documentation only)
- Record all-15-lesson textbook lexical coverage, contextual identity and etymology provenance gaps in docs/phase2-knowledge-audit.md. 344/344 expected occurrences found; seven issue groups pending. No runtime, art, acquisition, database or deployment changes; implementation remains gated by Foundation exit.

- P2.1 documentation-only: audit lessons 1–3, record six contextual/written discrepancies and four validation issues; verify host, annotation reconstruction and direct sense references. No runtime change.

- P2.2 documentation-only: review lessons 4–6, confirm date 号/日 source POS, 学生 example pinyin consistency and 二/两 grammar-note discrepancy, contextual support and intermediate-link queue; no runtime change.

- Roadmap decision: user clears Phase 1 dependency for Phase 2 implementation; preserve unresolved verification evidence and independent storage/release gates. Documentation only.

- Phase 2: correct 13 contextual card labels/glosses, date measure-word POS independent of time highlight, 学生 written pinyin and 二/两 explanation. Shared data and restored snapshots; approved illustrations and stable IDs unchanged.

- P2.3: clarify 10 contextual cards and three compound notes in lessons 7–9; temporal component category, position readings, result complement, particle and occupational components; preserve IDs and approved media.

- P2.4: clarify 11 contextual support cards, three compound notes and lesson 3/6 textbook recap page ranges. Preserve base readings, stable identities, sentence corpus and approved artwork.

- P2.5: clarify 17 contextual cards and three compound notes in lessons 13–15, distinguish source noun/context measure 杯, aspect 了, time/name elements and fixed compounds. Initial all-course lexical/context audit complete; preserve existing identity and media.

- P2.6A: add read-only contextual knowledge catalogue with typed bidirectional relationships and existing intermediate-word resolver; shared detail disclosure, word-unit reading/meaning resolution and comparison predicate adapter. Preserve curriculum, acquisition and learner state.

- P2.6B: materialize contextual origin and Bắt mạch relationships; reuse shared graph for detail, solved assembly, prerequisites, sentence rows, lesson comparison groups and radical path lookups, preserve identity and reviewed host readings.

## 2026-12-13 — Knowledge QA contextual corrections
- Correct partitive pronoun labels 有些/有的 and clarify 的, 东/西 in their host words; update shared explanations, cache and regressions. Preserve IDs and gameplay.

## 2026-12-13 — Contextual Hán Việt
- Use phiếu/phiếu lượng in the piào/漂亮 context per Trần Văn Chánh; preserve phiêu in piāo and existing acquisition identities.

## 2026-12-13 — Release regression correction
- Prevent the shared radical knowledge disclosure from repeating the radical itself or glyphs already rendered in the example list. Preserve graph identities and existing assertions.

## 2026-12-13 — Historical role test repair
- Normalize arrays returned from the test VM before strict deep comparison; preserve all original expected values and runtime behavior.


## 2026-12-13 — Phase 3.1–3.2 Core Gameplay
- Prevent color-matching shortcuts on new/review glyph faces and hidden length-class cues; correct word deselection and chunk-aware checkpoint restoration.
- Rank learned distractors using shared modern components below curated confusions, contextual sound and real-word substitutions; index catalogue readings once per word. Keep eligibility, caps, SRS and checkpoint schema unchanged.
- Add regression cases and record open non-radical prerequisite/interaction/device acceptance gaps in roadmap. No release.

## 2026-12-13 — PWA startup recovery
- Report safe bootstrap/sync error codes instead of one generic error, stop loading dependencies after a script execution failure, and retry with a cache-bypassing script URL without clearing account storage.

## 2026-12-13 — Rejected-sync startup recovery
- Distinguish safe server validation failure categories without loosening validation. After an authenticated same-owner/same-epoch write rejection, allow startup from an already-present valid local snapshot only; retain pending receipts and baseline, pause automatic retries, permit explicit sync and show unsynced status. Unsafe or incomplete snapshots remain fenced.

## 2026-12-13 — PWA startup hotfix
- Add safe startup error codes, stop on script execution failure, and retry dependency loads without clearing learner storage. No Phase 3 changes.


### 2026-12-14 · Phase 2 — kiểm chứng cấu tạo chữ
Đối chiếu 32 chữ với CUHK, xem [bảng dẫn nguồn](docs/phase2-cuhk-20261214.md). Kiểm tra mỗi chữ khớp đúng một dòng trong 298 mục, không trùng chữ. Cần giữ giới hạn diễn giải 小, 中, 米. Chưa chứng nhận toàn bộ ngữ liệu, media hay thiết bị thật. Chỉ sửa tài liệu, QA Phase 3 vẫn gắn với ac396c9221ecc66cdbd9bdadebfe8ad0f634a7e3.

### 14/12/2026 · Phase 2 — rà soát 298 chữ
[Danh mục và giới hạn](docs/phase2-inventory-20261214.md). 32 mục cũ và 266 mục bổ sung. Bổ sung phân tích dùng chung cho 电 爱 关 桌 亮 馆 新 售 第 找. Còn 16 chữ hình thanh hoặc hội ý kiêm hình thanh cần đối chiếu vai trò. Không thay mảnh chơi hay dữ liệu người học. Node 24 syntax PASS, tests/character-structures.cjs PASS với makeApp([], '#learn', null, {legacyStorage:true}) trong bản chạy tạm vì thiếu ts-fsrs. Chưa chạy cấu hình mặc định, chưa nghe trên thiết bị thật. Chưa deploy.

### 14/12/2026 · Phase 2 — 16 chữ và dạng 係
Cập nhật cấu tạo và lời giải dùng chung, phân biệt 系 với 係 trong 没关系. Đối chiếu 298 mục, không còn nhãn hình thanh thiếu thành phần gợi âm trong giao diện mặc định. 33 lượt đối chiếu chữ trong từ ghép PASS. Node 24 character-structures PASS với legacyStorage trong bản chạy tạm vì thiếu ts-fsrs. Chưa xác minh cấu hình mặc định, phát âm thực tế hay thiết bị thật. Không đổi mảnh ghép, tiến trình hoặc release.

### Phase 2 · 14/12/2026 · Âm thành phần và tranh dùng chung
Bổ sung cách đọc dự phòng cho 10 âm đơn khi máy phải dùng TTS. Giữ ưu tiên bản thu, giữ nguyên cụm từ. Trên bàn khôi phục có hai gợi ý tiếng Việt trùng nhau và xung đột hình, phân biệt bằng pinyin khi lật, đồng bộ nhãn trợ năng. Không đổi bàn hoặc tiến trình đã lưu.
Local Node 24 game-audio PASS với legacyStorage (thiếu ts-fsrs). 867 thẻ có ánh xạ ảnh và mã âm, 12 cặp khác chữ dùng chung tranh được tách khi chia bàn, 4 cặp cần phân biệt gợi ý khi khôi phục. Kiểm tra trực quan 6 ảnh mẫu. 138 nút nghe thành phần mặc định, 28 lượt dựa vào TTS. Chưa xác nhận phát âm thực tế trên thiết bị hoặc chất lượng mọi ảnh. QA âm thanh mặc định cần xem trên đúng SHA.

### 2026-12-14 — Phase 4 design review
- Documented source audit, prior approved Smart Review scoring and proposed recall modalities, evidence, neutral prompts, font coverage and cumulative integration in docs/phase4-active-recall-design.md. Design only; runtime approval and Phase 3 exit evidence outstanding. No gameplay, SRS, storage, hosting or production change; no tests run.

### 2026-12-14 — Phase 4.2 isolated Recall Engine
- Added standalone question generation, neutral prompt projection, first-attempt state transitions, 2:1 scoring, hint/repair exemption guard, ordered repeated/long compound responses and initial reviewed-sense seed bank (29 records). Added regression suite; 465 isolated JS checks on source/test SHA 8da703d. Not loaded by app; full coverage, native runtime/device QA and integration still pending. No SRS, data or production changes.

### 2026-12-14 — Phase 4.3a Smart Review coordinator
- Added isolated screening session/partition logic with stale deadline and revision checks, unsupported-card fallback, hint/repair guards and full existing planner contract adapter. Added Node regression; scoped synthetic planner and two-card seed fixture PASS. No runtime activation or SRS writes. Legacy cross-device checkpoint/grade transaction and full bank coverage remain open.

### 2026-12-14 — Phase 4.3b Smart Review recovery and grade preparation
- Added candidate checkpoint reconciliation, journal recovery and detached grade/remediation staging. Shared existing legacy due grade projection with unchanged rules (162 isolated equivalence cases). Exact-source isolated regression: 64 new assertions, 514 previous engine/coordinator assertions. Not wired into runtime Smart Review; host durable receipt/remote CAS, real sync/restore, complete question coverage and UI/browser validation remain open. No release or live data changes.

### 2026-12-15 — Phase 4.3c due drawer preview
- Connected recall screening to existing due-drawer navigation and shared knowledge-card renderer under a closed local-preview-only source gate. Added neutral styles, ordered compound controls and real-handler mock-DOM regression; grouped five Phase 4 suites in prebuild. 600 isolated JS assertions on 85b600a; not browser/CI or full build. Preview does not commit scores, persist checkpoints or skip actual games. Durable host and full bank still pending; no deployment or learner-data changes.

### 2026-12-15 — Phase 4.2b recall bank expansion
- Expanded exact-sense recall bank to 285 IDs across 15 lessons (221 vocabulary/context and 64 radical IDs), including reading-only contextual records and 38 IDS-matched structure candidates. Added resolved-catalogue regression, registered in existing Phase 4 test command. 7952 isolated JS assertions at e93b731; coverage and semantic/device QA remain incomplete. Preview still locked; no gameplay activation, SRS or production changes.

### 2026-12-15 — Phase 4.4a multi-font recall preview
- Added optional local Kai/Song/Hei face selection with whole-question raster probes, conservative fallback and frozen typography. Added regression and local Linux Chromium smoke; 54 scoped assertions on cd37b51. Heuristic and limited device validation only; no claim of full glyph coverage or three faces on every device. No new font download, preview activation, SRS or release changes.

### Phase 4.4 — CANCELLED by user (2026-12-15 ICT)
User explicitly removed multi-font recognition after seeing only one font on phone. Supersedes the multi-font requirement, candidate F, font-specific acceptance and all pending multi-font work in earlier Phase 4 entries. Restored runtime/styles/bootstrap/build tests to exact pre-font baseline d8e30711ea11c2130ecd89bc03ef5383fec174f5 and removed public/recall-fonts.js and tests/recall-fonts.mjs; removal through 8b6bc11cca9fb8a8a4745dcc5fc89815ad575a14. GitHub comparison against pre-font baseline shows documentation-only differences. Keep existing --hanzi-face and normal fallback; no additional font rotation, download, device font test gate or required font evidence. No changes to recall question bank, score, scheduler, learner data or preview activation. Full browser/build not rerun. Phase 4.5 cumulative review remains open. No merge/deploy.

### 2026-12-15 — Phase 4.5a cumulative recall preview
- Added a bounded substitution proposal for one existing character recognition board in a new three-lesson challenge and reused shared question/card UI under the closed local preview gate. 66 scoped source/fixture assertions PASS on ed9f4c3; does not skip actual boards or award completion. No SRS, font, data or release changes.

### 2026-12-15 — Phase 4.6a learning evidence
- Added versioned assessment evidence, replay validation, timestamps, context separation, deduplication/conflict guards and descriptive skill counts for future adaptive use. Both preview coordinators emit validated events. 3148 scoped assertions passed at a9d9ac5; real durable storage and activation still pending. No font, SRS, data or release changes.

### 2026-12-15 — Phase 4.6b local preview due commit
- Wired durable preview storage receipt and boot recovery into actual due screening commit CTA, retaining existing grade projection and remediation planning. 93 scoped assertions passed at 3f6a9e8; simulated storage/lock only. Gate remains closed; authenticated sync, persistent screening checkpoints and cumulative completion still pending. No production changes.

### 2026-12-15 — Phase 4.6c screening checkpoint
- Added scoped local-preview persistence and restoration for due/cumulative screens, including partial word tiles, canonical question verification and stale checkpoint commit fencing. 3044 scoped assertions on 172d2b3 plus updated 32-check host suite on 4cd017e. No production activation or live data changes.

### 2026-12-15 — Phase 4.6d receipt transfer and merge safeguards
- Accept typed recall receipts and legitimate receipt-only sessions in existing portable format on client and server; fence conflicting screening grades in legacy merge. 50 scoped source assertions PASS on cfacd20; no authenticated runtime activation, mid-screen transfer, database or production changes.

### 2026-12-15 — Phase 4.6e gated account recall commit
- Wired cloud-first due screening through existing authenticated revision CAS with owner-bound pending mutation, exact receipt recovery and local-install acknowledgment. 55 scoped assertions at e2e6656; no real account/server/browser QA. Both gates remain closed. No production, database or learner-data changes.

### 2026-12-15 — Phase 4.5b cumulative board substitution
- Added guarded navigation-only commit, distinct single-board substitution marker and validated cumulative receipt; full gameplay on failed screen, no SRS or synthetic gameplay reward. 63 new + 220 prior scoped assertions passed; real planner/browser/account acceptance remains open, both gates closed. No production changes.

- Phase 4.2c: add 74 exact-sense meaning-to-glyph recall records (31 vocabulary, 43 radicals), remove potentially equivalent distractors in the new radical pools, and extend catalogue regression with five deterministic frozen-question samples per eligible sense. Both recall gates remain off; no scheduling, production or learner-data change.

- Phase 4.2d: add 158 exact-sense recall records (74 main, 9 contextual, 75 radicals); use conservative glyph-to-meaning alternatives where appropriate; audit frozen questions and wrong-first-attempt behavior across all four modalities. Coverage 517/855; gates remain closed.

- Phase 4.2e: add 149 exact-sense recognition candidates including contextual readings; extend catalogue regression to reject mismatched reading, sense and identity. Coverage 666/855; activation remains off.

- Phase 4.2f: add 49 reviewed recognition candidates, audit every remaining unsupported identity through the actual screening coordinator, and retain full remediation without a fabricated grade. Coverage 715/855; activation remains off.

- Phase 4.5c: add actual five-group curriculum planner and mixed due remediation regression; document conservative substitution eligibility (one of five challenge groups); preserve existing full-board fallback and activation gates.

- Phase 4.6f: enforce exact text-recognition eligibility at cumulative checkpoint restore and receipt staging; add mixed due checkpoint-to-CAS recovery regression for dropped responses and concurrent writes. Both gates remain off.

### Phase 2 · Web Audio — khoảng lặng đầu
Chỉ bỏ qua tối đa 400 ms khi mọi kênh có ít nhất 250 ms liên tục dưới −90 dBFS. Giữ 100 ms trước tín hiệu đầu tiên, giữ nguyên file và đường phát dự phòng. Báo cáo giải mã đo lại theo cùng điều kiện. Node speech-quality, audio-recovery và cú pháp Python PASS cục bộ. Cần kiểm tra trên iPhone thật. Giữ nguyên bản release đã khóa.

Kết quả 49792620786 trên 216ef76 PASS. 0/278 đoạn đầu đủ điều kiện. Gỡ xử lý offset thử nghiệm và test riêng cho offset để tránh quét mẫu thừa khi phát. Giữ đo lường trong báo cáo CI. Playback trở về nguyên bản 1365437, không thay đổi độ trễ.

### Phase 2 · 16/12/2026 · Phân biệt tranh
Đã xem 488 ảnh còn lại ở kích thước thu nhỏ, phóng lớn 24 ảnh. Cộng 50 ảnh đợt trước đủ 538 ảnh từ vựng. Đây là sàng lọc, chưa xác minh chi tiết giải phẫu mọi ảnh. Ưu tiên xem lại 前边 (dễ hiểu là xe đạp), 觉得 (dễ hiểu là nếm), 小 (lá cây thiếu đối chiếu kích thước). Giữ nguyên ảnh. Tách 11 cặp dễ trùng đáp án khi ghép tranh, giữ riêng nghĩa ca làm của 班. Kiểm tra cục bộ 11 cặp và 653 thẻ PASS với legacyStorage. Không sửa dữ liệu, hosting hoặc deploy.

### 2026-12-16 — Bộ sưu tập
- Bỏ CTA “Ôn tất cả thẻ cần luyện” trùng cuối ngăn thẻ và handler/style riêng; giữ CTA “Ôn ngay” đầu trang, điều kiện hiển thị, cách nâng cấp thẻ và logic ôn.

### 2026-12-16 — Trực quan hóa chú giải SRS
- Thay đoạn văn dài trong “Mức ưu tiên SRS (%)” bằng hai thanh tỷ trọng, hàng ưu tiên lỗi 100% và giới hạn 36 mục/nhóm, 12 thẻ/bàn. Giữ chú giải thu gọn, công thức, ngoại lệ và logic lập lịch.

### 2026-12-16 — Phase 4 activation candidate
- Enable the existing account Recall path for release acceptance; retain offline/unsupported legacy fallback and keep FSRS, Storage V2 and PWA-shell gates closed. Remove test-only status copy from authenticated Recall, invalidate affected caches, and extend native browser bootstrap/feature-off recovery regression. Production remains unchanged pending release gates.

### Phase 2 · 16/12/2026 · Ghép tranh
Tách 小/猫, 前边/车, 觉得/下雨 và 觉得/雨 trên bàn tranh. Đối chiếu l8-5c0f (mèo lớn và nhỏ), l9-524d-8fb9 (bé trước xe đạp), l12-89c9-5f97 (bé ngửa tay nhìn trời). Giữ nguyên ảnh. Local Node 24 kiểm tra riêng boardArt với 4 cặp và 2 đối chứng đạt, chưa chạy full suite.

### 2026-12-16 — Đồng bộ PWA
- Thêm retry có giới hạn khi mất kết nối hoặc hết thời gian, kiểm tra receipt/revision trước khi gửi lại cùng giao dịch, giữ các thao tác học mới và phân biệt lỗi đọc/ghi. Không xóa dữ liệu hay đổi schema. Chưa deploy.

### Phase 2 · 16/12/2026 · 前边
Thay ảnh bài 9 bằng mèo nhìn vùng đỏ phía trước, bỏ mũi tên. Đổi phiên bản URL riêng, tách tranh với 猫 và 小, bỏ xung đột xe cũ. Local Node 24 legacyStorage đạt 653 ngữ cảnh và 16 cặp. Chỉ kiểm tra binary WebP mới và preview 64px. Chưa QA PWA.

### 2026-12-16 — Deterministic V2 reward-restore fixture
- The shuffled lesson board can start with a shape-only prerequisite, intentionally excluded from collection/SRS. The browser fixture now selects a collectible pair, asserts its identity and positive reward, and retains the full loss/replay/restore/FSRS/reset assertions. No runtime gameplay behavior changed.

### Phase 2 · 16/12/2026 · Vị trí trên bàn tranh
Tách 12 cặp theo cảnh cụ thể của 下, 上, 外, 外边, 里, 前边. Giữ nghĩa khác, bàn chữ và ảnh hiện tại. Node 24 legacyStorage đạt 653 ngữ cảnh, 16 cặp cũ và 12 cặp mới hai chiều kèm đối chứng. Chỉ kiểm tra binary 前边, chưa chạy toàn bộ QA hoặc PWA.

### Phase 2 · 16/12/2026 · Tranh thời gian
Tách thêm 12 cặp theo ảnh lịch, chu kỳ ngày, tuần và đồng hồ. Giữ tách 号 ngày với 日 và 月, cho phép 号 điện thoại ghép chung. Kiểm tra 14 cặp theo nghĩa, hai chiều, bàn thường/cân bằng, mặt chữ và hiển thị bàn đã lưu. Local Node 24 legacyStorage đạt 653 ngữ cảnh và 42 cặp tổng cộng. Không đổi ảnh, chưa kiểm tra toàn bộ binary, PWA hoặc full QA.

### 2026-12-16 — Consolidate collectible test fixtures
- Apply the same randomized-board fix to the atomic reward/checkpoint and account-switch cases. Keep all assertions and explicit collectible identity/positive reward checks. Component-only traversal and dedicated shape evidence cases remain unchanged.

### Phase 2 · 17/12/2026 · Ăn uống
Rà 32 tranh ở 64 px. Tách 14 cặp theo cảnh, giữ riêng bột mì và cốc trống. Node 24 legacyStorage đạt 653 ngữ cảnh, 56 cặp tổng cộng, kiểm tra binary 32 WebP của nhóm này. Chưa chạy full QA hoặc PWA. Không thay tranh.

### Phase 2 · 17/12/2026 · Đi lại và sinh hoạt
Rà 47 tranh ở 64 px. Kiểm tra thêm 23 cặp hai chiều, tách cảnh tàu, ô tô, trường học, điện thoại và phân biệt ngồi ghế với đi xe. Node 24 legacyStorage đạt 653 ngữ cảnh, 79 cặp tổng cộng, kiểm tra binary 47 WebP của nhóm này. Chưa chạy full QA hoặc PWA. Không thay tranh.

### Phase 2 · 17/12/2026 · Gia đình, trường học, y tế, mua sắm và sinh hoạt
Rà 170 WebP ở 64 px. Tách thêm 95 cặp theo ảnh và tra cứu trực tiếp từng cặp. Node 24 legacyStorage đạt 653 ngữ cảnh, 79 cặp cũ, 95 cặp mới và 3 đối chứng. Mô phỏng 15 bài với trần 12 thẻ không mất hoặc lặp thẻ. Số bàn thường giữ 64 (bàn đơn từ 4 còn 3), cân bằng giữ 62 (không có bàn dưới 3). Chưa chạy full QA hoặc PWA. Giữ nguyên tranh.

### Phase 2 · 17/12/2026 · Chào hỏi và cử chỉ
Rà 66 WebP ở 64 px. Tách thêm 18 cặp theo tranh, gồm cảnh cúi chào, chỉ người, bảng tên và động tác nghe. Giữ 3 cặp đối chứng, gồm hai tranh chỉ riêng từng người. Base 4830835b447892501df06531a00e1b37265f3988. Node 24 legacyStorage đạt 653 ngữ cảnh, kiểm tra hai chiều, bàn chữ, bàn tranh thường và cân bằng, phiên lưu và bảo toàn thẻ 15 bài. Chỉ kiểm tra binary 66/538. Chưa full QA hoặc PWA. Không thay tranh.

### Phase 2 · 17/12/2026 · Số lượng, thời tiết và cử chỉ
Rà 110 tranh ở 64 px. Tách thêm 31 cặp theo ảnh và kiểm tra 4 cặp đối chứng. Giữ nguyên tranh và luật ghép chữ.

### Phase 2 · 17/12/2026 · Chữ đơn và từ ghép
Tách thêm 78 cặp theo tranh, thêm 7 đối chứng. Giữ nguyên ảnh. Mô phỏng 15 bài với 12 thẻ tối đa mỗi bàn, bàn thường 64 → 65 (vẫn 3 bàn đơn), cân bằng giữ 62 bàn.

### Phase 2 · 17/12/2026 · Bàn nhận diện bài 13
Phiên học đầy đủ mới chuyển một chữ không bị ràng buộc sang nhóm sau để chia 2+2 thay vì 2+1. Giữ nguyên cách xếp phiên cũ, nhóm đã khóa, ôn và tổng ôn.

### Phase 2 · 17/12/2026 · Trộn bài và luyện lại
Cân bằng bàn nhận diện ở phiên trộn mới, giữ cách chia phiên cũ và nhóm khóa. Giới hạn lượt luyện lại thẻ sai ở 12 thẻ. Chỉ 6/105 tổ hợp hai bài đổi bố cục.

### 17/12/2026 · Kiểm tra trí nhớ
Hiện đúng/sai và đáp án trên thẻ. Ôn đến hẹn không tự mở game khi đã chọn đúng và Đã nhớ hết câu, kể cả khi còn lịch sửa lỗi ráp hoặc dùng gợi ý. Giữ việc luyện riêng và quy tắc SRS.

### Phase 2 · 17/12/2026 · Luyện lại bằng tranh
Khi lập bàn luyện lại và bàn nghĩa thích ứng mới, ghép thẻ lẻ vào bàn tương thích hoặc chuyển thẻ từ bàn còn ít nhất ba thẻ. Không thêm mục tiêu, đổi lịch hay bật tính năng.

### 17/12/2026 · Game 1 chỉ dùng bộ thủ
Bỏ thẻ hình dạng ngoài 214 bộ ở phiên mới và khi mở lại bàn cũ. Giữ 只 trong bài ráp 识. Chia bàn chữ Tổng ôn theo bài và ngữ cảnh để giữ khả năng kiểm tra trí nhớ, không tạo thêm bàn đơn.

### Phase 2 · 18/12/2026 · Trộn ba bài
Sửa bàn đơn ở tổ hợp 4–7–9, 6–8–12, 6–11–12 và 8–10–13. Phiên trộn mới từ ba bài giữ thứ tự phụ thuộc khi chuyển bộ và bài ráp đi cùng. Phiên cũ giữ quy tắc đã lưu.

### 18/12/2026 · BOOT-RUNTIME-navigation sau lượt đúng hết
Giữ biên nhận Recall không có bàn trong lịch sử, bỏ qua các bước chuyển đổi bàn khi khởi động. Hiển thị số thẻ vượt qua thay vì 0/0 bàn.

### Phase 2 · 18/12/2026 · Hai tranh đã duyệt
Thay 小 trong 小朋友 bài 11 bằng hai lá so kích thước và 觉得 bài 12 bằng cảnh nhận xét về chậu hoa. Giữ tranh 小 ở bài 8, 14, 15. Đổi phiên bản URL riêng, cập nhật cặp gây nhầm theo tranh mới.

### 18/12/2026 · QA Phase 2
Run 50124817634 trên 1a6c72c phát hiện ba test dùng mốc cắt hàm cũ hoặc kế hoạch thành phần v1. Sửa kiểm thử tổng ôn, khôi phục bộ thủ và đồng bộ tài khoản theo bộ thủ v2. Giữ kiểm tra Worker, không đổi runtime.

### 18/12/2026 · Kiểm tra cập nhật PWA
Run 50126475922 trên 43f4fb6 lỗi đếm cache sau reload. Giữ một client thụ động qua reload để kiểm tra worker đang chờ trước khi đóng hết client. Thêm kiểm tra offline và giải mã đúng kích thước hai ảnh 小 và 觉得. Chỉ sửa kiểm thử, chưa release.

### 18/12/2026 · Vòng đời worker
Run 50128098719 kiểm tra được hai cache nhưng đọc waiting một lần trên tab khác không ổn định. Dùng cùng registration trên tab giữ phiên cũ để yêu cầu cập nhật và đợi installed trước và sau reload. Theo dõi controllerchange, giữ kiểm tra hai cache, phục hồi và dọn cache. Không thay runtime.

## 2026-12-18 — Phase 5.5
- Thêm Gợi ý cho lượt ôn, Lỗi cần luyện và Trạng thái trí nhớ trên thẻ đã học. Phân biệt dữ liệu còn thiếu với kỹ năng không áp dụng. Giữ nguyên lịch ôn và phần thưởng.

## 2026-12-18 — Phase 5.6
- Chi tiết thẻ hiển thị đúng loại lỗi đã ghi và tách riêng lần tự đánh giá gần nhất, kể cả khi chọn “Chưa nhớ”.

## 2026-12-18 — Phase 5.7
- Giữ riêng thẻ thuộc bàn ôn đã lưu trong phân tích ngoại tuyến. Báo cáo tách mẫu đủ điều kiện, mẫu bị loại và trường hợp chưa có lượt Recall xác minh được.
- Thêm kiểm thử giao diện ba mục cá nhân hóa, độ rộng và tính toàn vẹn tiến trình.

## 2026-12-18 — Hoàn tất kiểm tra trí nhớ
Hiện trạng thái lưu, cho mở lại nếu chờ lâu hoặc tải lại không phản hồi. Ôn đến hẹn và Tổng ôn không chấm lại từ nút khôi phục.

## 2026-12-18 — Phase 5.8
- Bổ sung thống kê nguyên nhân giữ bài ráp chữ và ghép từ trong báo cáo thử nghiệm. Cập nhật kiểm thử chuyển trang khi hoàn tất Ôn đến hẹn và Tổng ôn.

## 2026-12-18 — Phase 5.9
- Thử nghiệm giảm phần luyện lặp trong nhóm có cả thẻ đủ và chưa đủ bằng chứng. Bảo toàn thẻ cần cho bài ghép khác. Thống kê riêng nhóm hỗn hợp trong báo cáo ngoại tuyến.


## 2026-12-18 — Chi tiết thẻ
Căn vạch chủ–vị theo dòng chữ đầu tiên, bỏ phần Liên kết kiến thức lặp và dùng nhãn màu kèm ký hiệu theo kỹ năng. Mở từng hàng có chi tiết để xem lượt luyện. Giữ nguyên dữ liệu, lịch ôn và đồ thị liên kết.

### 18/12/2026 · PR 27
Check first-line alignment and non-overlap across the browser matrix. Assert the redundant disclosure is absent on 女朋友 while retaining intermediate-word and graph checks.

### 18/12/2026 · Phase 6.2 · Đọc ngoài hẻm
Approved optional integration in the medicine shop, below lesson patterns and after finished lessons with eligible readings. 30 items, 24 new sentence strings across 15 lessons, 2 phrases, 1 fixed response, 3 inference exercises. Local evidence only, separated from SRS, account saves and required progression. See prototypes/TRANSFER.md for outstanding QA.

### 20/12/2026 · Thành phần chữ và phản hồi ráp
- Xóa cụm ghi chú nội bộ “tên chữ thành phần” khỏi 27 giải nghĩa; bổ sung 12 diễn giải của ô gợi nghĩa/gợi âm từng để trống, sửa 号 / 丂 và 怎 / 乍 theo vai trò thực tế.
- 那 có ba lá IDS nhận hình nhưng hai vùng cấu tạo; phản hồi ráp nhóm bên trái theo 冄 dạng cổ và bên phải 阝 (邑). Không gán nghĩa “dao + hai”, không đổi mảnh ráp hay lượt lưu. Áp dụng nguyên tắc phân biệt các mảnh hình với phần từ nguyên trong phản hồi ráp chung; biến thể bộ chỉ nhận vai trò khi xác định được bộ và vị trí.
- Cache boot component-clarity-1. Bổ sung regression toàn catalogue và 15 bài, trường hợp ráp sai/đúng và resume 那. Không đổi tiến trình/hosting/database; chưa deploy.

### 20/12/2026 · Chiết tự ngắn
Rút gọn phần đọc mặc định trên thẻ, trong từ ghép và khi ráp đúng. Đặt nhãn gợi âm cổ trên ô, tách mẹo nhớ ở các ví dụ đã biên soạn và thu gọn lời giải đầy đủ. Giữ nguyên mảnh ráp, âm thanh và tiến trình.

### 20/12/2026 · So âm chữ — tách luyện quy tắc phát âm
Sửa lỗi cả nhóm 51 từ âm nhẹ bị liệt kê dưới “Dễ nhầm âm đọc”. Thẻ chỉ so các nhóm đồng âm, khác thanh và gần âm khớp trực tiếp; âm nhẹ/biến thanh giữ CTA luyện nghe riêng và tên nhóm, menu hiện số từ thay vì danh sách dài. Tách quan hệ đồ thị, giữ đủ 98 nhóm/427 câu luyện, ID câu, màu từ loại và chấm điểm hiện có. Cache sound-contrast-1. Không đổi SRS hoặc tiến trình.

### 20/12/2026 · Chiết tự ngắn toàn danh mục
316/316 mục có lời giải và mẹo riêng. Thay 231 mục lấy câu đầu, bổ sung 66 mẹo, chọn dạng chữ theo ngữ cảnh. Giữ lời giải mở rộng, 194 ghi chú từ ghép và logic ráp. Cache short-origin-2. Local character-structures, assembly-review, catalogue-foundation PASS trên 08be2ad + patch, tích hợp lên f48aada giữ sound-contrast-1. Chưa chạy lại full QA/iPhone sau tích hợp. Không deploy.

## 2026-12-21 — Phát âm
Ưu tiên giọng Phổ thông cục bộ cho 9 âm đơn và 9 từ/cụm còn ghép. Dùng lại MP3 khi thiếu giọng hoặc lỗi trước khi bắt đầu đọc.

## 2026-12-21 — Bản thu jí và yǔ
Thay hai MP3 bằng bản thu trọn âm tiết, cập nhật nguồn, cache voice-licensed-4 và kiểm tra ưu tiên bản thu.

## 2026-12-21 — 17 file phát âm
Thay tám âm đơn và chín cụm bằng MP3 tổng hợp trọn lượt, bỏ chuyển sang giọng thiết bị ở 16 mục, cập nhật cache và nguồn âm thanh.


## 2026-12-21 — FSRS due batching and sync startup
Đóng gói theo kỹ năng thực, tối đa 12 thẻ và 36 mục; không luyện lại bộ/chữ đã thu thập chỉ để ráp. Một lỗi nhận diện có Again thật không bắt ghép bàn 2 tile; lưu và chờ lượt kế tiếp. Thu gọn board cache FSRS đã xong, giữ dữ liệu học. Mở nhanh khi server đã xác thực và không có incoming; kết quả Recall exact local/confirmed được cài trong cùng shell; script preload sau GET, deadline script. Staging GitHub Pages tách riêng, không chạy QA release, không nối database production.

## 2026-12-22 — Staging progress fixture
Mở staging lần đầu tự nạp tiến trình giả lập 8 bài, 60 thẻ đến hẹn theo kỹ năng và các thành phần đã học; namespace staging v2 riêng để không vướng bản mẫu cũ. Reload giữ nguyên tiến trình test. Không thay runtime production.

## 2026-12-22 — Recall wrong-only batch queue
Tách thẻ sinh được câu hỏi khỏi unsupported; không tự đưa thẻ chưa kiểm tra hoặc đã nhớ vào bàn lỗi. Lưu receipt qua từng lượt rồi gom lỗi theo kỹ năng/dạng game 6–12 thẻ, nhỏ hơn chỉ khi chủ động chọn phần còn lại 2–5 và đã hết câu kiểm tra. Không mở game 2 tile. Nguồn receipt được giữ; reload, grade và giải quyết lỗi độc lập giữ lịch FSRS. Link staging fixture=queue sử dụng profile độc lập để kiểm thử lại.

## 2026-12-22 — Rút gọn thẻ cấu tạo
Bỏ mục “Nhìn sâu vào từng phần” trên thẻ chữ/từ dùng renderer chung; giữ giải thích đầy đủ và cấu tạo nội bộ cho gameplay.

## 2026-12-22 — UI Ôn đến hẹn
Thay paragraph dài và nút cạnh tranh bằng header số thẻ đến hẹn, các card hành động, nút ghi đúng số thẻ của batch, meter 6 đoạn cho nhóm lỗi cùng dạng và một CTA chính theo trạng thái. Không đổi quy tắc Recall/FSRS, ngưỡng gom, checkpoint hay game.

## 2026-12-22 — Ra phố thử chữ
Chọn Dễ, Trung bình hoặc Khó. Thêm 24 tình huống đọc có trắc nghiệm và tự gõ. Chọn từ trong Gợi ý hiện ngay pinyin và nghĩa.

## 2026-12-22 — Mở rộng Ra phố thử chữ
Thêm 120 biến thể ở mỗi mức Trung bình và Khó, ưu tiên chia đều mẫu khi cùng điểm. Staging có hồ sơ thử riêng ?fixture=reading cho 15 bài.
Sửa khởi tạo khi mở thẳng #review/reading.

## 2026-12-22 — Forgotten-card queue clarity and small-batch availability
- Show the total unresolved distinct cards and the breakdown by failed skill/card type; explicitly label the existing six-step meter as the largest compatible group. Explain that direct games are for due cards without a suitable screening question.
- A recheck that is due only on already queued cards no longer blocks the optional compatible 2–5-card repair group. Calculate repair workload from its actual failed skills instead of including independent assembly retries in the cap. Preserve the six-card standard, no singleton matching board, source receipts, scheduling and checkpoints.

## 22/12/2026 · Kiểm tra trí nhớ theo kỹ năng
Bổ sung câu chọn nguyên từ, nghĩa, cấu tạo và ghép từ khi kho cũ thiếu dạng đến hẹn. Giữ câu đã lưu và luồng game dự phòng.


### 27/12/2026 · Hai luồng ôn đến hẹn
Kiểm tra trí nhớ và Luyện thẻ quên. Gom lỗi ráp chưa khắc phục cùng lỗi kiểm tra theo thẻ; dùng cùng chuỗi luyện và giữ lịch từng kỹ năng. Thẻ thiếu câu hỏi không được tính là thẻ quên. Bỏ nút Ôn bằng game riêng. Regression cục bộ: due-daily-coordination, recall-error-batches, recall-skills và srs-recall-screening.


### 27/12/2026 · Kiểm tra âm đọc độc lập
Lượt kiểm tra mặt chữ, chọn pinyin và dùng từ trong ngữ cảnh giữ kết quả riêng. Một kỹ năng bổ sung đã trả lời sẽ nghỉ trong ngày; cùng thẻ chỉ chiếm một suất trong giới hạn ngày. Nút luyện ghi rõ dạng câu hỏi. Kiểm thử cục bộ gồm làm mặt chữ, tải lại, mở câu pinyin cùng thẻ và kiểm đếm một suất.


### 27/12/2026 · Footer popup và kết quả ôn
Popup đọc, Bắt mạch và Hoạt động cuộn phần nội dung riêng. Bỏ qua tách khỏi đáp án. Footer đọc hiển thị Đúng/Sai, lựa chọn sai và đáp án đúng; đã xem lời giải giữ trạng thái không tính điểm. Tổng kết lượt dùng ba số liệu, danh sách thẻ và lịch sử ráp thu gọn. Regression cục bộ: transfer, round-results, context-practice, button-system.

### 27/12/2026 · Mảnh chữ hiếm
Vẽ nét độc lập với font cho 7 mảnh ở 9 chữ, gồm 𠂋 trong 后. Dùng chung trên bàn ráp, vị trí đã chọn, kết quả và chi tiết cấu tạo. Test character-structures.cjs cục bộ đạt. Chưa kiểm trên iPhone.

### 27/12/2026 · Ôn âm đọc và ngữ cảnh HSK1
Bổ sung lựa chọn pinyin và câu điền từ có bản dịch cho các mục còn thiếu trong 15 bài. Thẻ chi tiết dùng cùng dữ liệu với lượt ôn, kể cả khi mở từ bản lưu cũ.
