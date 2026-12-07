# Bàn giao
Nguồn đầu kỳ: Sites main fe5ae2cdb61d82c34f2c81a4751824fee1e05eaa. Commit thiết lập chỉ thay đổi tài liệu. Các thay đổi đã vào source xem CHANGELOG.md. Hosting hiện tại dùng Sites, Worker vinext và D1 binding DB. Production và dữ liệu người học không thuộc phạm vi thiết lập.
Repo private sali5610/hem-hanzi. Connector trong Work đã tạo được commit. GitHub app trong Chat thường chỉ hỗ trợ đọc. Chat chuẩn bị patch và assets; phiên Codex có quyền ghi áp dụng lên development. Xem https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt. Nguồn đồng bộ là Git tree của Sites v324; dùng tree SHA khi so sánh giữa hai kho vì lịch sử commit GitHub bắt đầu từ lần nhập nguồn.

Lấy development mới nhất, đọc AGENTS.md rồi đổi đúng phạm vi đã duyệt. Handoff ghi SHA gốc, SHA cuối, danh sách thay đổi và phần cần QA. Nếu Chat chỉ xuất được patch thì gửi patch và asset kèm SHA gốc để áp dụng theo batch. Khi release, kiểm cả HEAD Sites để phát hiện các thay đổi song song. Build bằng npm run install:ci rồi npm run build (Node >=22.13). Chỉ deploy theo yêu cầu qua Sites project trong .openai/hosting.json, từ source đã QA và merge trên GitHub main.
Theo dõi phản hồi âm thanh tải lâu, minh họa khó phân biệt; xem audit hình cho từng trường hợp. Chưa QA lại trong đợt thiết lập này. Không coi phản hồi cũ là lỗi đã tái hiện trên HEAD. Khi được yêu cầu QA, chạy build (prebuild chỉ chạy một phần tests), các regression tương ứng trong tests và kiểm tra luồng thật trên iPhone/PWA.

## Batch dashboard
Chat đã có quyền ghi development. Dashboard collection và nhãn reset đã được cập nhật; không đổi storage schema, SRS, D1 hay reset handler. Kiểm tra CI, rồi QA trực quan iPhone/iPad (trạng thái trống, có dữ liệu và đến hẹn). Chỉ merge/release khi được yêu cầu.

## Batch lesson panels
Thay đổi trên development từ HEAD 0c2c3c76234921eae49a5e96b99cc437e7013523. Bỏ quiz riêng khỏi trang bài học, đồng bộ disclosure Bắt mạch với Nội dung bài; không đổi progress, nội dung hay game. Kiểm tra CI và QA trực quan trên thiết bị trước release. Không merge main, không publish trong batch này.

- Bổ sung chỉnh UI: bỏ đường phân cách giữa hai mục Cấu tạo chữ trên mọi trang bài học. Giữ nguyên luồng game, menu trong bàn chơi và spacing; kiểm tra CI và thiết bị khi release.

## Batch lesson hierarchy
Base: f80843c48aaa0cdef46c0d62499dfa4c7a8e67d4. Ba section trang bài học, Bắt mạch nằm trong tài liệu học; giữ nguyên nội dung, tiến độ, CTA và game. Regression cấu trúc tất cả bài; QA trực quan iPhone/iPad và CI trước release. Chỉ commit development.

## Batch button system
Base: 180869ab1ef6edbb3ff6935d876fb7e126d30ee9. Chuẩn hoá CTA, nút phụ, xoá, tab/selection, icon, hover/active/focus/disabled bằng stylesheet chung; giữ nguyên hành vi, game feedback, dữ liệu và bố cục hiện có. Thêm tests/button-system.cjs vào prebuild. Static contract được kiểm tra trước commit; CI và QA computed style/trực quan trên iPhone, iPad, desktop còn cần xác minh trước release. Chỉ development.

## Bắt mạch bài 1–15
Base e34fe2cc26681bd5c15e640a55787276a252df6e. Thêm 17 nhóm, 42 tình huống vào dữ liệu chung cho tiệm, bài học và thẻ. PASS tests/context-practice.cjs (menu, thẻ từ, đáp án, độ phủ 15 bài). QA trực quan iPhone còn chờ.

## Rà tranh theo nghĩa của chữ thành phần

Rà 652 thẻ HSK qua 15 bài và tranh đang dùng. Trong 285 thẻ chữ thành phần, 268 lượt từng dùng tranh của từ ví dụ. Sau sửa còn 0 lượt. 211 thẻ có tranh riêng hoặc tranh cùng nghĩa; 74 thẻ dùng gợi nghĩa hiện có trong lúc chờ hình phù hợp. Tách nhóm nhiễu thời gian, vị trí, lượng từ và trợ từ trên bàn nhận hình, kể cả khi mở phiên cũ.

Base c634516cc39a7898c6e560eb4a764ac238668fc7. Đã chạy card-gallery, dependency-batches, study-examples, assembly-review, character-structures và radical-matching. Chờ duyệt tranh mới và QA iPhone/PWA.

## Batch button state regression
Base a1cc2af0fdd4db68f434a00f243c0b16e30daf1d. CI của base PASS. Sửa Xem kết quả rơi khỏi contract khi đổi vai trò; đồng bộ phạm vi các interaction state, disabled hàng hoạt động và selected menu lọc. Thêm job browser fixture dùng stylesheet thật trên Chromium/WebKit, 390/820/1440px. Chưa có kết quả CI mới và chưa QA màn hình thật trên thiết bị/PWA. Không release.

## Batch button CSS cascade + CI runner
Base e5478563cd29907c5cd7cdead8363aee141f924b. Run 47548091181: build/prebuild PASS, browser job FAIL ở bước cài Playwright (ubuntu-latest chuyển Ubuntu 26.04), chưa chạy test UI. Cố định runner riêng button-browser về ubuntu-24.04, giữ job build nguyên. Rà specificity: variant selected, kích thước icon, chữ gallery/word picker, padding tab và căn menu phải dùng cùng selector scope với base để thắng cascade; bổ sung assertion chuyển selected/disabled qua lại, kích thước, padding và màu. Tắt transition riêng trong fixture để đọc computed style xác định. CI mới chưa xác minh; không merge/deploy.

## Batch remove legacy selected paint
Base edd242c3783ea6f7587c535d8f0f46b1aaa9d9a4. Run 47548777303: Playwright install PASS trên Ubuntu 24.04; browser test FAIL tại Chromium 390px: selected game tab đỏ rgb(150,59,44) thay vì nâu rgb(98,64,43), do town-theme selector ghi đè. Gỡ selected paint cũ trong town-theme/game/assembly/hsk/study-cards/collection, giữ bố cục và role/state chung. Regression cấm tái thêm selected paint cũ; browser fixture tổng hợp sai khác trên cả 6 tổ hợp thay vì dừng ở assertion màu đầu tiên. CI mới chưa xác minh, QA thiết bị thật chưa chạy. Không release.

## Batch global audio settings
Base ffe54d8b91f1c3244276bc8404d5e0ca388f5828. CI base 47549106982: build và 6/6 browser fixture PASS. Gộp nhạc nền và âm trò chơi vào dialog Cài đặt dùng nút bánh răng tại vị trí cũ; bỏ checkbox khỏi bàn chơi, giữ #sound và progress.sound, scoped lane-audio, hành vi phát âm/nhạc và dữ liệu hiện có. Mở/đóng không đổi route; khi đổi route đóng dialog. Thêm test audio-settings.cjs vào prebuild, cập nhật cache versions. Chưa xác minh CI mới và QA thiết bị thật. Chỉ development.

- Gắn bốn tranh đã duyệt cho 昨天, 今天, 明天 và 能 vào đúng ngữ cảnh bài 11, 5, 6 và 8. Bổ sung kiểm tra ảnh cho thẻ đã lưu.

## Batch settings browser regression
Base 2457c643047a4657efd478300ccebf28fe2c3676. CI 47550158513 PASS: prebuild (audio-settings), build, 6/6 button computed styles. Thêm browser regression dùng markup Cài đặt thật, handler app/feedback thật, media và storage giả lập; kiểm tra mở/đóng, hai switch độc lập, lưu, màu theme học/ôn, kích thước và dialog nằm trong viewport. CI mới chưa xác minh; không sửa runtime, không merge/deploy. QA thiết bị thật vẫn còn.

## Tranh đời thường đã duyệt

Đã gắn 57 tranh đã duyệt theo nghĩa của 74 lượt chữ thành phần và 22 thẻ từ. Đối chiếu 285/285 thẻ thành phần có ảnh, 0 thẻ lấy trùng ảnh từ ghép ví dụ. Giữ bản duyệt cuối cho ba ngày và 能. PASS card-gallery và dependency-batches. Chưa kiểm tra trực tiếp trên iPhone.

## Batch warm audio
Base b07f81fcbc10d9e0b8ac4736511e24029d839c72. Thay soundtrack và 11 cue bằng WAV nguyên tác tổng hợp, mức peak/RMS được đo trên tín hiệu tạo ra, không dùng mẫu nhạc bên ngoài. Tách cue đặt/chọn mảnh, lật giấy; hạn chế chồng SFX. Hoàn thành bàn có cue ngắn; hoàn thành batch/bài có fanfare 2.6s, đợi giọng đọc và không replay khi restore/kết quả mở lại. Cập nhật test game-audio, round-results. Chưa nghe A/B trên thiết bị thật, CI mới chưa xác minh. Không thay giọng phát âm, dữ liệu, preference hoặc gameplay. Chỉ development.

- Gắn bốn tranh đã duyệt cho 第, 都, 非常 và 那 nghĩa “vậy thì” ở bài 15. PASS card-gallery và dependency-batches. Sáu tranh còn lại chờ duyệt lại phong cách.

- Đã tích hợp 6 ô từ bản cuối được duyệt: 去年, 明年, 号 (ngày trong tháng), 月, 白 trong 白天, 鸡 trong 鸡蛋. Kiểm tra gallery, nhóm học và ngữ cảnh khi mở thẻ đã lưu.

## Batch audio latency + mixer
Base 4d9b7190ab982bfe232a7ad35ccedb4325678d74. Tải/giải mã 11 cue trước, phát AudioBuffer trực tiếp, bỏ cue lạnh/khóa; fallback media preload, tải trước tiếng mèo. Ba mức âm lượng riêng theo thiết bị/tài khoản; Web Audio gain cho media cùng origin và hiệu ứng, TTS volume; giữ switch cũ, tách giọng đọc khỏi âm trò chơi. Thêm regression cold cue, mixer, dialog. Chưa xác minh CI và độ trễ/âm lượng thực tế trên iPhone/PWA; không merge/deploy.

## Batch silent correct match
Base 995f8d693ae1903ba919be0f5cc5b24a0e23a6cf. CI #37 của mixer PASS. Bỏ cue match khỏi preload/play; tile cuối không phát cue chọn, dừng cue trước khi đọc khi đúng. Áp dụng matching mọi mode và checkAssembly; giữ cue sai, âm hoàn thành, cài đặt âm lượng và gameplay. Regression kiểm tra cue đúng không phát, cue trước dừng, cue sai còn hoạt động, hai đường success dùng chung quy tắc. CI mới chưa xác minh; chưa QA iPhone/PWA. Chỉ development.

## Batch completed-board spacing
Base 7568fcc3bf87bf52699dde8d82ed3e84835fecc8. CI #38 PASS. Sửa cascade margin-block:0 ghi đè khoảng cách trên khung hoàn thành; margin-block-start:16px chỉ khi có tab đang hiện. Áp dụng toàn bộ game/ôn dùng arena chung, không đổi layout bàn đang chơi, nút, nội dung, âm thanh hoặc dữ liệu. Thêm browser regression trên markup arena thật, cả hai theme, bốn tổ hợp tab và 3 viewport/2 engine; CI mới và QA thiết bị thật chưa xác minh. Ảnh báo lỗi có checkbox âm trò chơi và icon loa cũ, HEAD đã dùng Cài đặt chung; không sửa lại phần âm lượng. Chỉ development.

## Batch review drawer navigation
Base e5bb6880dfc49619f91174f919556246ef8611fe. Tách bốn ngăn thành route riêng, dùng page shell và back action thống nhất; vào ngăn trước khi bắt đầu/tiếp tục ôn. Giữ link mix cũ, điều hướng bàn ôn về đúng ngăn (kể cả phiên cũ), giữ logic chọn bài, SRS, pool, tiến độ. Bắt mạch từ bài học giữ back về bài. Bổ sung regression route, history và browser geometry. Chưa xác minh CI/QA thiết bị thật; chỉ development.

- Gắn 9 tranh đã duyệt cho 上午, 下午, 个, 真, 在 (bài 11), 再 (bài 13), 对不起, 没关系 và 没事. Hai tranh cuối đã duyệt và đã gắn vào 事 (bài 7) và 不客气 (bài 1). Hoàn tất 11/11 ô.

## Batch connected assembly reveal
Base 78df138946aa729cfa99b93d5d76c0ae4d3d8a8c. Bỏ khung lồng trên solved assembly, mở rộng nội dung tới gutter arena, giữ màu vai trò và cây vị trí, FLIP glyph từ ô đã ráp sang phần giải thích (320ms), reveal copy sau; skip restore/reduced motion. Không đổi gameplay, âm, SRS hay thẻ chi tiết. Regression cây thành phần, geometry theme học/ôn, ngang/dọc/structured và reset active board. Chưa chạy CI/QA thiết bị thật. Chỉ development.

- CI #42: browser job PASS; build stopped at stale hard-coded `buttons.css?v=4` in button-system.cjs after drawer cache version bump. Check real stylesheet order independent of cache suffix; no changes to UI or test contract. CI of combined changes pending.

## Batch fast tile flip
Base a39ab5e98ae2c585a37bec1dc3f5d6995ace18e2. Thay full DOM rebuild mỗi pick bằng cập nhật trạng thái/face trên node hiện có, chuẩn bị recording/markup khi tạo bàn, giảm reveal 240→120ms và match 480→200ms. Giữ hold sai 650ms, khóa chọn, grade, checkpoint, audio và khôi phục phiên. Thêm browser test identity/face/recording preparation/reset; cập nhật test lifetime match. Chưa xác minh CI và latency iPhone/PWA. Chỉ development.

- Thêm thẻ từ 又 (yòu, phó từ chỉ việc lặp lại) vào bài 13 cùng 再, dùng tranh u53c8-repeat-approved đã duyệt và ví dụ 他又来了。 Kiểm tra dữ liệu bài, định danh, phân loại, ảnh và khôi phục thẻ: PASS.

## Batch group status layout
Base edb7dbb692a324a524021ae5ce88c0e6b4f3feb4. Dùng chung renderer cho grouped/legacy batches, đưa status/số mục vào hàng tên, danh sách chữ chiếm full width, box sizing và wrap; trạng thái hoàn thành xanh theo dữ liệu done hiện có, giữ disabled. Bổ sung regression markup và browser geometry 390/820/1440 Chromium/WebKit. Chưa xác minh CI và QA iPhone; chỉ development.

## Batch active arena spacing
Base f66e4b852ab85181750cd38d4a52c17866982a4c. Sửa cascade spacing header/HUD/progress/instruction/prompt ở active arena; bỏ difficulty rỗng và padding lồng của assembly prompt; HUD inset 12px; giữ completed-state spacing. Thêm browser regression trên markup thật, các tổ hợp tab/prompt, 2 theme và 3 viewport. Chưa xác minh CI và QA iPhone; chỉ development.

- CI #47: build PASS, browser regression failed group row geometry at Chromium 820px. Align title and metadata centers with consistent line-height, test their centers/actual horizontal gap and bounds, output measurements on failure. CI latest pending.

- Bài 1, 大 và 家 trong 大家: dùng nghĩa riêng và hai tranh đã duyệt. Rà 285 thẻ thành phần: còn 21 lượt dùng tranh vị trí initial/final/third và 6 lượt khác có diễn giải vị trí/âm tiết; cần xem theo từng nghĩa trước khi thay.

## CI #50 first-tap follow-up
Base ad7f322be180eb660676e3a6b62b080152dcdf7e. CI #50 build PASS; Chromium 390/820/1440 completed all browser checks; WebKit 390 stopped at first-tile face assertion in touch fixture using mouse click. Root cause not yet proven on device. Remove tile hover rules for coarse pointers (including legacy style.css), use real touch tap with mobile viewport and actual arena shell in test; keep one-action face assertion and DOM identity. Desktop remains click. Add diagnostic state on failure. CI new pending; no release.

- Sửa nghĩa 27 lượt chữ thành phần theo ngữ cảnh, giữ từ ví dụ. Kiểm tra 27 thẻ hiện tại và khôi phục thẻ đã lưu PASS. Ba bảng tranh tương ứng đang chờ duyệt.

## CI #52 hit-area follow-up
Base e58d74705eeac0b3dcaf5b1c0df7d86d685ae0bb. #52 build PASS; Chromium 390/820 tap PASS; Chromium desktop click timeout because neighbor tile-back intercepted pointer in fixture missing screen-play and recognition-board (legacy narrow three-column grid). Correct fixture to actual layout and add real runtime clipping/max-width and pointer-events:none on decorative faces, keep actual click/tap and add center-hit checks including constrained grid. WebKit not reached in #52; latest CI not yet verified. No deploy.

## CI #53 responsive assertion follow-up
Base bb4fb1717217992eba354d3f5498764995fdac70. Build PASS; Chromium 390 first-tap PASS including narrow grid. Test stopped at 820 because it incorrectly required four recognition columns at every viewport; existing CSS uses 4 on phones <=680px, 6 at tablet/desktop. Correct expected responsive count, preserve hit-area, actual tap/click and face assertions. Browser suite now executes all checks across both engines and all sizes even if one fails, then fails the job with the collected errors. No runtime or design changes. New CI pending.

## CI #54 WebKit whitespace follow-up
Base df3576c8ccffe0902e92f9d811dd9d065325ff74. Build PASS. All Chromium checks and all non-flip WebKit checks passed; exactly 3 failures in fast-flip fixture, each diagnostic confirms selected=[0], class=tile selected just-flipped, rendered text=亻 followed by a line break. Normalize only leading/trailing rendered whitespace, still require exact glyph and exact DOM text, selected state and aria-pressed on reveal and conceal. No runtime or design changes. New CI pending; no deploy.

- Đã gắn 12 tranh thành phần duyệt lại và tranh số nhiều cho 们. PASS 13 thẻ hiện tại và 13 thẻ đã lưu. Trong 27 lượt thành phần, còn 15 tranh chưa xác nhận duyệt.

- Bắt mạch: 8 nhóm mặt chữ, dùng chung trong tiệm, bài học và thẻ. Kiểm thử context-practice; QA thiết bị còn chờ.

- Gắn 15 tranh cuối đã duyệt cho bài 8–15. Hoàn tất 27/27 thẻ thành phần và thẻ 们. PASS 28 thẻ hiện tại, 28 thẻ khôi phục và đối chiếu SHA 15 ảnh WebP.

- Rà chữ đơn trong 15 bài. Nhóm 车／牛／午, thêm 日／月／白 và 14 nhóm phân biệt nét. 天 còn trong nhóm 大／天／太.

- Thêm nhóm nhận mặt chữ 土／士／生, liên kết từ bài có bộ thủ liên quan và thẻ bộ 土.

- Tách so cách dùng khỏi so nét: thẻ bộ thủ mở luyện mặt chữ, xem mẫu rồi che và nhận lại; bổ sung 几／儿.

- Bắt mạch dùng từ có chip lọc theo dạng luyện, giữ lựa chọn khi quay lại danh sách trong cùng ngữ cảnh bài. Kiểm tra menu tổng, menu theo bài và điều hướng vào nhóm.

- Nút trên thẻ dẫn tới bài so nét ghi “Phân biệt nét chữ”. Đổi phiên bản tải tài nguyên Bắt mạch và kiểm tra cả hai nút trên thẻ 生 bài 1.

- Rút gọn nhãn chip Bắt mạch thành “Theo tình huống”. Kiểm tra bộ lọc và tải lại tài nguyên.

- Giữ lượt phát âm tự động khi bấm Nghe trên thẻ vừa ghép đúng hoặc cùng âm được gọi lại. Kiểm tra ghép chữ, ghép từ, phát lại sau khi kết thúc và phát âm thủ công.

## Batch global focus policy
Base 083517e1cd5d61e2eaa804ae2a7fec378a47a736. Rà các lệnh focus trong app/navigation/context-practice/card-gallery và các dialog native. Dùng helper theo modality, mặc định không chuyển focus sau chạm/chuột; static anchors cho detail/settings/usage/group menu; giữ focus-visible điều khiển, không đổi gameplay/SRS/dữ liệu/hosting. Bổ sung static prebuild và browser regression 3 viewport/2 engine. Chưa xác minh CI hoặc QA iPhone/PWA. Chỉ development.

### Thẻ từ ghép và minh họa 学
Đã thêm lời giải và mẹo nhớ theo từ ở chi tiết thẻ và kết quả Game 3, thay cảnh học làm gốm trong 学 của 学生 Bài 1 bằng cảnh học trên lớp. Kiểm tra dữ liệu bằng `node tests/compound-notes.cjs`.

## Batch card comparison gutter
Base bede3881f504acc2ecfd79e88f3cd3e34e94a741. Renderer Bắt mạch nối .usage-entry ngoài .lesson-notes nên không nhận gutter của reader. Bổ sung selector vào rule chung town-theme, bump cache CSS, giữ padding và nội dung. Browser regression dùng renderer thật với fixture ghi chú mở trực tiếp/trong bàn chơi, 2 theme, 2 loại so sánh, 3 viewport/2 engine. Chưa xác minh CI/QA iPhone thực tế. Chỉ development.

- Kiểm tra lỗi cắt tiếng ngay lần ghép đúng đầu tiên. Đường Web Audio giải mã toàn bộ bản ghi rồi phát một lần, dùng chung prefetch giữa bàn và thẻ. Giữ fallback HTML audio nếu Web Audio không khả dụng. QA trên iPhone/PWA thực tế còn chờ.

## Batch due radical scheduling
Base a7e3ac9fc8a09a65c0c08eb88a14b68fd4d68117 (giữ commit focus song song). Chỉ đổi makeSession cho dueBatch: giữ target bộ thủ canonical và tiền đề chưa thu thập; bỏ tiền đề đã học ngoài reviewIds, không đổi task ráp hoặc SRS. Bảo toàn lượt ôn đã tạo và các mode khác. Regression round-results kiểm tra loại bộ thủ chưa đến hạn/đến hạn batch khác, target đúng, tiền đề mới, dependency unlock và restore. Chưa xác minh CI/QA thiết bị thật. Chỉ development.

## Batch quiz clue answer leakage
Base 5917024636ca5d34d9ac25dbb61a729f0e765ec9. Rà nghĩa thẻ và bộ thủ có glyph, tạo bản clue Việt riêng cho các trường hợp phát hiện, fallback không chứa Han cho dữ liệu mới/cũ. Dùng helper chung trong prompt ráp/ghép và mặt hình, giữ câu điền khuyết, lời giải, cách chơi, SRS. Regression round-results trên catalog và renderer; chưa xác minh CI/QA thiết bị. Chỉ development.

## Batch navigation scroll restoration
Base 145ce0d68671273e135932ee91d670925140121c. Lưu snapshot theo route trong RAM, restore sau render, giữ disclosure/collection rows; history-backed card close không rebuild parent; giữ scroll kết quả và Bắt mạch. Route lần đầu và câu/bàn tiếp theo giữ hành vi cũ. Regression round-results và harness; chưa xác minh CI/QA thiết bị thật. Không sửa SRS/dữ liệu/hosting; chỉ development.

## Batch compound explanation depth
Base 11b0221212b403089da0da2e394de28bbaf15e80. Rà 194 nội dung compoundStudyNotes, viết lại 125 mục; 69 mục giữ nguyên. Từ cố định 什么 không ép chiết nghĩa: đối chiếu MOE 異體字字典 什 (https://dict.variants.moe.edu.tw/dictView.jsp?educode=A00070), MOE 重編國語辭典 什麼 (https://dict.revised.moe.edu.tw/dictView.jsp?ID=131338), tóm tắt nghiên cứu 敦煌變文與《祖堂集》「甚」、「甚(什)摩」用法之比較 (https://dlbs.liberal.ntu.edu.tw/search/search_detail.jsp?comefrom=authorinfo&seq=338984; chỉ truy cập đoạn tóm tắt tìm kiếm, không xác định chắc chuỗi phát triển). Mẹo liên tưởng không phải từ nguyên. Nội dung chung cho thẻ và kết quả Game 3; bổ sung ô thành phần 什么, không đổi dữ liệu từ loại/SRS. Kiểm thử nội dung được nối vào prebuild, CI và QA thiết bị chưa xác minh. Chỉ development.

## Compound audit second pass
Base 049c7932b47d43962e07e9aeb3f21b71d1da3d3e. Rà 69 mục giữ nguyên lần trước, viết lại 68 mục và bổ sung 40 bộ ô thành phần theo ngữ cảnh. CI #75 browser PASS, build dừng ở regression clue 什 cũ vì ánh xạ nhầm me; sửa ánh xạ và kiểm tra cả thẻ support cũ/thẻ wordComponent. Nội dung compound-notes đã PASS trên #75 trước lỗi đó. Bổ sung regression nghĩa/âm theo cụm, chưa xác minh CI mới. Không deploy.

## Shape recognition recall
Base 65b0559ee91a3354877f05d98da6871826e1f88c. Dùng renderer chung cho thẻ từ, bài học, Tiệm thuốc bắc; 25 nhóm so nét hỏi nghĩa và pinyin trực tiếp, chỉ hiện Hán tự ở lựa chọn, không đưa tiêu đề có glyph/gợi ý nét vào đề. Bảng so sánh đóng mặc định và thêm nghĩa/âm để đối chiếu; giữ dữ liệu câu hỏi, scoring, ưu tiên câu sai, SRS và mode tình huống. Regression context-practice trên mọi nhóm; chưa xác minh CI/thiết bị. Chỉ development.

## Batch singleton group balancing
Base dc316a412fc986df781623d473b599717787e2fa. V2 planner tối ưu nhóm một mục bằng chuyển node hoặc closure phụ thuộc giữa các batch gần nhau; không xóa thẻ, giữ tối đa 12, cân subround tương thích. Phiên v1 chưa xong khóa prefix qua các checkpoint và vị trí hiện tại; legacy/đã xong giữ nguyên. Không bỏ bộ nhỏ vì có thể là mục bắt buộc trong coverage. Tối ưu có giới hạn, giữ ngoại lệ nếu không tìm được phương án hợp lệ. Regression 15 bài/5 Tổng ôn, Bài 2, fixture 37 và migration; CI #77 trước PASS, CI mới chưa xác minh. Chỉ development.

## Street progress synchronization
Base fa6f736eb08ff742956fc7ff096a07569b5d2024. Nguyên nhân: streetLesson dùng số activityComplete rồi tô tuần tự, trong khi hàng nhóm dùng checkpoint. Dùng chung activityGroupPages/activityGroupDone, chấm cố định theo hoạt động, tô từng phần theo group/page, fallback coverage khi không có session. Header nhóm và aria/title đồng bộ; giữ tick lịch sử và điều kiện unlock/SRS. Regression lesson-panels nhiều bài, reload, lịch sử. CI #78 đợt trước PASS, CI mới chưa xác minh; không deploy.

## Shared 学 illustration
Base c62789b24ed9b16242b4a637f4e7bd7be950128c. Mapping approvedPartScenes chỉ áp 1:学:学生; các context khác còn fallback part-5b66 hoặc l11-5b66. Chuẩn hóa catalog và resolver chung, alias hai asset chữ đơn về blob tranh modern-classroom-learning đã duyệt. Không tạo ảnh mới; giữ hình từ ghép, 会, nghĩa, ID và dữ liệu học. Regression catalog/gallery/legacy/game/detail và kiểm tra ảnh từ ghép không đổi được nối prebuild. GitHub connector không trả được ảnh nhị phân để xem trực tiếp; xác minh mapping và blob đã có từ lần duyệt, QA thiết bị/CI mới chưa xác minh. Chỉ development.

## Release candidate extended regression audit
Base 14dae1cf30cf4c4910159de0048c04043946049b; CI #80 build and Chromium/WebKit matrix PASS. GitHub main 5917024636ca5d34d9ac25dbb61a729f0e765ec9, development ahead 8 / behind 0 before audit. Compare includes 27 files, no database/hosting changes. Existing prebuild covers 16 standalone JS suites; 16 other standalone suites were not in CI. Add extended-regression job to execute every remaining suite independently and report failures without stopping at the first one. Include older component-practice regression for now to identify stale contracts rather than silently suppress them. New job results not yet verified; resolve any failures before release. No app behavior changes, no deployment, Sites comparison and real-device QA still outstanding.

## Extended regression findings and fixes
CI #81 at 06e779bf5043f6484b366bd087ed4b5d8119f24d: build/browser PASS; extended 14/16 PASS. game-order asserted strict separate boards by word length despite V2 approved balancing: replace with nondecreasing length within board plus dependency precedence, retain actual due-turn exercise. hsk-flow identified duplicate 又 in lesson 13: active 又-13 marked supplemental (outside textbook), existing 又-repeat-13 retained as support/legacyAlias with existing ID and approved image, omitted from new lesson pools and normal gallery. Do not rewrite existing SRS or checkpoints; historical saved alias still resolves and may occur in old reviews. Test both IDs and new curriculum uniqueness. CI rerun pending. Sites and iPhone QA not verified; no deploy.

## Extended regression follow-up
CI #82 at ad4fb8208d1698ba501316bcaa970cfefd2e2dda: build/browser PASS, extended 15/16 PASS including game-order. hsk-flow failed at legacy minimal snapshot for 又: marking duplicate as support caused generic componentArt to point to nonexistent part-53c8.webp; approved u53c8-repeat-approved.webp exists. Exclude retired aliases from generic component artwork index, retain exact ID mapping, preserve radical 29 and saved progress. Added card-art regression for minimal and complete snapshots of both IDs and radical. CI pending, no deploy; device QA and Sites comparison outstanding.

## Batch approved scene crop repair
Base 8fe00ed9d525ecb3d4e86fcc9b3bbdaa26589b43. Kiểm trực quan 28 ảnh modern-approved-scene; 3 ảnh rise, facing, belongings chứa mép ô dưới, 25 ảnh còn lại không thấy lỗi này. Crop lossless từ hàng 0 đến 383, giữ toàn chiều rộng. One-shot GitHub Actions 47576509639 PASS: xác minh kích thước và pixel vùng giữ lại, commit 5ef4630a733842074016857153cf2d45f96fd439; workflow tạm đã tự gỡ. Đọc và xem lại cả 3 blob mới PASS. Tăng cache riêng cho 3 ảnh qua art chung; regression hash ảnh, mapping và snapshot cũ trong shared-learning-art. CI toàn bộ và QA iPhone/PWA chưa xác minh. Chỉ development; không đổi artwork khác, layout, nội dung, SRS, hosting hoặc dữ liệu.

## Batch degree comparison
Base 55716cfab01557d216994142fc95ec4ce559d3ab. Bổ sung nhóm degree-hen-tai vào dữ liệu Bắt mạch, menu theo tình huống cùng nhóm hiện có chứa lượng/mức độ; 5 câu, có đáp án nhiều lựa chọn hợp ngữ cảnh. Cả hai là phó từ nhóm grammar màu xám. Dùng renderer chung của bài 2/3, thẻ từ và tiệm; không đổi UI, gameplay hay SRS. Bump cache context-data/context-practice và loader. Regression kiểm tra menu, thẻ, phạm vi bài, đáp án đúng/sai và câu đa đáp án. CI và QA thiết bị chưa xác minh; chỉ development.

## Batch enclosure vs mouth
Base 511ddf0fef5494713545d7b76f3108316793d4fe. 囗 chưa có trong Bắt mạch; 口 có nhóm shape-frames. Bổ sung nhóm shape-enclosure-mouth riêng, hai câu nhận mặt theo nghĩa/pinyin và feedback nêu ví dụ Quốc/Viên, Cật/Hát; kích thước chỉ là dấu hiệu tương đối theo font. Dùng renderer shape chung (không thêm dạng luyện tình huống), liên kết hai thẻ bộ thủ, thẻ chữ 口 và bài có hai bộ. Tăng cache dữ liệu và loader. Regression menu theo bài 2/12, lọc shape/usage, link thẻ, quiz đúng/sai qua suite chung; fixture phạm vi bài của 很／太 và 囗／口 giả lập bài đã mở, không đổi unlock runtime. CI và QA thiết bị thật chưa xác minh; chỉ development.

## Batch 又／文／女 shape comparison
Base ad9b7dcb756e585d985736926789d587dd305cf5. Giả định you/wen/nu là 又/文/女 theo ngữ cảnh luyện bộ thủ. Chưa có nhóm shape cho ba chữ; 又 đã có nhóm tình huống 再／又, giữ nguyên. Thêm nhóm shape-again-script-woman, ba câu theo nghĩa/pinyin, feedback phân biệt số nét và vị trí chấm/ngang. Liên kết renderer chung thẻ bộ thủ và mọi thẻ chữ cùng glyph, bài liên quan, Tiệm thuốc bắc. Tăng cache context/loader. Regression các thẻ, toàn bộ phạm vi bài liên quan, lọc shape/usage và quiz đúng/sai qua suite chung. CI và QA thiết bị chưa xác minh. Chỉ development; không đổi gameplay/SRS/dữ liệu.

## Batch catalog-wide shape audit
Base 3680dbf7125642fb154042d1928873b32c084505; CI #87 PASS 32 standalone suites và browser matrix. Rà 27 nhóm shape cũ với danh mục 214 bộ thủ và 270 glyph từ dataset từ vựng (bao gồm chữ thành phần sinh tự động). Bổ sung 53 nhóm, 123 câu nhận mặt. Nhóm cũ giữ nguyên ID, câu hỏi, lịch sử. Biến thể ghi rõ radical gốc, menu theo bài dùng bộ gốc, link thẻ không tạo SRS ID mới. Chọn nhóm theo khác biệt nhìn thấy (nét, vị trí, khung, bộ giống); không ghép mọi chữ chung bộ và không tuyên bố mọi nhầm lẫn có thể đã được bao phủ. Regression kiểm tra mapping, tất cả thẻ liên quan, 15 phạm vi bài, đúng/sai qua suite chung. CI mới và QA thiết bị chưa xác minh; chỉ development.

- Rà lại diễn giải nét 午 và 九; nối thêm dạng giản thể 见 và 西 về bộ gốc 見 và 襾. CI của HEAD mới chưa xác minh.

## Batch catalog usage audit
Base 5da8631d86f42fe28403b0b15d07f78b5a9ad1f1. Rà 39 nhóm usage cũ với danh mục từ/chữ 15 bài, thêm 21 nhóm và 57 câu; ưu tiên đồng âm, gần nghĩa, cụm cố định và chỗ nghĩa giao nhau. 做／作 đối chiếu https://ywb.zznu.edu.cn/info/1101/1501.htm và https://pub.bnu.edu.cn/jzyg1/44058.html; không quy tắc hóa tuyệt đối. Một số ví dụ ngoài danh mục từ chính dùng để giải nghĩa (như 作业), không tạo thẻ mới. Giữ nhóm cũ, ID, tiến trình; cập nhật menu và cache, regression tất cả thẻ/phạm vi bài, đáp án đúng/sai/đa đáp án. CI và QA iPhone chưa xác minh; chỉ development.

## Batch 同／问 shape comparison and CI follow-up
Base a2b4ef5f09a9d0201c50ae145b9fe1e562ef5f1c. Giả định tong/wen là 同/问 theo ngữ cảnh nhận mặt chữ. Hai chữ đã nằm ở nhóm riêng 同/回 và 问/间, chưa luyện đối chiếu trực tiếp. Bổ sung 同/问/间/司, giữ nguyên nhóm cũ và lịch sử; kiểm tra chấm đầu, ngang bên trong, vách trái. Dùng suite shape chung và auditedShapeGroups để xác minh các thẻ và 15 phạm vi bài. CI #90 browser + extended PASS, build FAIL tại context-practice.cjs:445 (like-love) vì assertion tìm scene chưa escape trong HTML đã escape dấu nháy; sửa test match theo escaping của renderer, không đổi runtime. Tăng cache context/loader. CI mới chưa xác minh, QA iPhone chưa thực hiện, chỉ development.

## Smart assembly and word distractors
Base e8bf00607fd1c463743f9bcd82f6d08166b1b343; CI #91 PASS. Game 2 trước đây dùng 13 nhóm tĩnh, Game 3 luôn thêm 日/月/人. Thay bằng xếp hạng từ dữ liệu Bắt mạch chung, Game 2 giữ bổ trợ nhóm cũ, ưu tiên dạng khớp nét trực tiếp và chỉ bộ/chữ đã thu thập; biến thể từ bộ gốc đã học. Game 3 ưu tiên nhóm mặt chữ/cách dùng, âm trùng và từ tồn tại khi thay một mảnh, giữ đúng loại/độ dài mảnh và số lượng đáp án (kể cả lặp). Tối đa 2/3 nhiễu như cũ, ít hơn nếu không có đủ mảnh đã học. Loader nạp context-data trước app để dùng ngay khi restore. Bàn đã lưu giữ nguyên arrays; không đổi logic hint/chấm/SRS. Regression ở context-practice; CI mới và QA iPhone chưa xác minh. Chỉ development.

- Kiểm tra lại cú pháp tách pinyin, giới hạn ứng viên chữ đơn Game 2 vào glyph thực sự là mảnh ráp trong danh mục. CI HEAD mới chưa xác minh.

## Completed activity replay alignment
Base 8a9208a735956c1823319e22c74b5da87ecdab7b; CI #93 PASS. Theo screenshot IMG_3332, người dùng muốn nút Chơi lại thẳng mép ngoài card hoàn thành (thay quy tắc cũ cùng chiều rộng CTA bên trong). Nguyên nhân CSS width trừ 2 lần result-inset và border; chuyển width 100%, bỏ margin ngang/max-width giới hạn tại trạng thái hoàn thành. Giữ grid, padding nội bộ card và spacing dọc, không đổi trạng thái chơi. Bump cache town-theme. Browser regression kiểm tra cả hai mép card/nút, giữ CTA bên trong, các tổ hợp tab/không tab và theme học/ôn trên Chromium/WebKit 3 viewport. CI mới và QA iPhone thật chưa xác minh; chỉ development.

## Bao/Dao shape comparison
Base a24820e4edf64d7b1376e93210b21be530ebe9a4. Hiểu bao/dao là bộ 勹/刀; chưa có nhóm trực tiếp, 刀/力/九 đã có và giữ nguyên. Bổ sung hai câu nhận mặt, phân biệt vị trí nét phẩy, liên kết thẻ bộ và bài qua renderer chung. Dữ liệu shape mới tự tham gia xếp hạng nhiễu Game 2 khi bộ đã học. Regression nhóm/thẻ/phạm vi bài và nhiễu hai chiều. Tăng cache context/loader, không đổi SRS, bàn đã lưu hoặc production. CI mới và QA thiết bị chưa xác minh.

## Compact just-matched card and full-reader recovery
Base 1fb1e0ec50676676272150b650022df760d3e683. Theo IMG_3334, quickcard mode 3 chèn compoundNotesHTML làm popup che bàn; bỏ riêng phần chèn, giữ reader và nội dung. Hai đường lỗi xác định từ code: quickdetail gọi showDetail trong settleTransition khi cardClosing=true khiến auto preview và grading bị bỏ qua; restoreBoard chỉ khôi phục pendingGrade cho practice, không khôi phục preview tự động chưa đọc trong học/Tổng ôn. Lưu pendingMatchPreview trong checkpoint, giữ đến khi người học đóng; không đánh dấu complete khi preview còn chờ. Quickdetail settle match trước khi mở reader, giữ grading, không mở hai dialog. Game 2 giữ giải thích ráp và CTA Mở thẻ. Fallback lỗi render không khóa bàn. Regression last-card kiểm tra nội dung compact/full, tap sớm và reload trước/sau animation. Bump cache app/navigation/loader. CI và QA iPhone chưa xác minh, chỉ development; không thay nội dung, SRS hay dữ liệu người học.


## Shared review scheduling
Base 820a7ad7766ab4774a2c3e9e9a5724751742b619. Ôn đến hẹn dùng lịch nextReviewAt chung nhưng snapshot target cũ không được kiểm tra lại; recallSession lịch sử còn chặn rewardRecord ở học/Tổng ôn. Đối chiếu target khi mở ngăn hoặc route bàn cũ; giữ lỗi ráp và kết quả của chính lượt, giữ plan gốc, checkpoint hoàn thành và tiền đề; chỉ dựng lại phần chưa giải của bàn bị lọc, lưu checkpoint thay thế. Đóng lượt nếu hết target. Không sửa trực tiếp SRS đã lưu, không đổi khoảng ôn, schema/hosting/dữ liệu. Regression round-results và rewards-flow, cache loader; CI và QA thiết bị chưa xác minh. Chỉ development.

## Collection dashboard simplification
Base 2440fc53f785c9485f2a63e0c3777338cfb8ec78; CI #97 PASS. Theo IMG_3335, bỏ markup và CSS biểu đồ 7 ngày, giữ hàm tính lịch sử và dữ liệu đã lưu, 3 KPI hôm nay, thành quả tích lũy, CTA/empty states. Nền dashboard và KPI dùng --sheet, viền dashboard --rim, không texture; không thay background trang hoặc artwork khác. Bump cache rewards/town-theme/loader, regression markup và browser computed-style 6 tổ hợp. CI HEAD mới và QA iPhone chưa xác minh; chỉ development.

## Textbook sentence-pattern coverage
Base ee6c51c6435730dad0ac051c0fe8f890dd1014e0. Đối chiếu trực tiếp PDF 新HSK教程1, mục lục ngữ pháp và 45 phần 课文 của 15 bài. Chuẩn hóa dữ liệu: 233 mẫu luyện theo 85 nhóm (45 hội thoại, 40 điểm 小语讲堂; bài 1 không có mục ngữ pháp riêng trong sách), có Hanzi, pinyin, nghĩa và chú giải cấu trúc. Mẫu tự soạn theo nội dung sách, không chép nguyên văn mọi câu; ghi số trang in theo nhóm trong dữ liệu. Sửa nghĩa 斤 (500 g tại Trung Quốc đại lục) và phân biệt 了 cuối câu / sau động từ. Dùng chung disclosure và nút Nghe câu (speech synthesis hiện có); không tạo audio thu sẵn mới. Thêm regression vào lesson-panels đang có trong prebuild: độ phủ 15 bài/85 nhóm, đủ trường, trùng câu trong bài, renderer và nối nút phát âm. CI và QA thiết bị thật chưa xác minh. Chỉ development; không đổi gameplay, SRS, thẻ, dữ liệu học hoặc hosting.

## Shared card sentence examples
Base d0955b823c59d712846e6daf6df82794e6e02684; CI #99 of base: browser and extended regression PASS; build failed in lesson-panels because the test treated first nested section as end of materials and overescaped Han regex. Repair regression assertion to follow nested section depth and valid Han property escape. Shared vocabulary examples index: all 233 lesson-pattern rows and 213 legacy rows annotated by lexical sense, plus 82 original targeted examples (including intermediate words). 347 active vocabulary senses and 285 contextual components resolve at least two distinct sentences; nine synthetic intermediate words have independent examples. 480 distinct normalized sentence texts in linked corpus; exact sense links, contextual host for components, old explicit anchor first, collapse extra beyond four (no truncation). Distinguish 在/想/要/了/再/家/天/上/号 etc; preserve canonical IDs, legacy 又 alias and radical-specific examples. Historical structural-only cards may not have standalone sentences; no fabricated usage. Examples may include later lesson vocabulary or supplementary words, not new SRS cards. Shared speech synthesis, no new recordings. Focused data and renderer audit passed coverage/uniqueness; a sentence legitimately contains both locative and progressive 在 (explicit test). Full CI and real-device QA pending. Only development; no change to learning data, hosting or release.

## Sentence disclosure CI follow-up
Base dfa3d23cc75d271a6ac8472b2611d9ffb3f18f73; CI #100 extended-regression/button-browser PASS, study-examples PASS, build FAIL at character-structures.cjs:9 (学生), because expansion reused lesson-sources. Separate class, preserve equivalent CSS and cache versions, add positive/negative tests for compound/single/short examples, leave source-annotation assertion intact. No data, SRS, gameplay or production changes. New CI and actual device QA pending; development only.

## Adaptive SRS foundation — phase 1, activation gate CLOSED
Base dfe5b6e2627194171ce914d9f947c4b17455b51a, CI #101 all three jobs PASS. User approved FSRS-6 + multiple skills and staged QA. Pin ts-fsrs 5.4.1 (MIT, Node >=20); copy installed UMD and license into public on install/build/dev, no CDN or runtime API. Engine tracks face, meaning, single-character assembly, compound composition; default desired retention 90%, no fuzz, 10-minute (re)learning step. No invented legacy ratings or probabilities. Store real observations separately from legacy dates, one board/skill with failure precedence; early success not additional repetition, hidden matching alone is exposure, wrong pairing ambiguous, explicit rating and target-specific assembly/word build signal. Keep current schedule/tier and existing games untouched in this phase. Bắt mạch remains practice-only until explicit per-sense evidence is defined. Compact history to 8 recent events plus FSRS checkpoint; union concurrent recent histories at skill granularity, deterministic replay; events older than latest compacted checkpoint cannot be reliably replayed, so don't imply full history retention. D1 API existing 1.9 MB payload cap, measure real worst-case payload before activation. Added upstream oracle parity, migration/reload, independent skills, first-attempt dedup, merge and deterministic 30/90/365-day synthetic simulation tests. CI pending; no actual package execution in Chat because registry network unavailable. Do not release this phase alone as adaptive scheduling. Phase 2: skill-specific due plans (including recognition of words), actual date projection and rank thresholds, UI, checkpoint/session reconciliation and mixed/offline legacy rollout tests. Phase 3: assess workload/calibration, payload sizes, actual-device QA and explicit release. No database/hosting change, no live progress access.

## Adaptive SRS — phase 2a: candidate schedule and skill-specific board planner (gate CLOSED)
Base a218f6af33bdb39317240fa25581fd8d13187520. CI #102: extended-regression and button-browser PASS; build FAIL in tests/memory-srs.cjs at VM ReferenceError day is not defined. npm install and pinned UMD preparation completed, and oracle/state tests before that assertion executed successfully. Inject day in VM fixture, retain all tests. Implement read-only srsDueCandidates (minimum skill due, measured low R first, unknown probability stays null; stable date/ID tie-break), actual curriculum skill eligibility, srsCandidatePlan (whole word recognition without forcing composition, assembly per sense, unlearned radical/character/short-word prerequisites only, <=12 per page, explicit skill/format and prerequisite metadata). Candidate plan does not create or mutate a saved session and is not connected to live due menus; existing dates, tiers, game layout and progress remain authoritative. Added tests for projected targets, unknown risk, no unrelated skills, independent word recognition, new prerequisites, limits and nonmutation. No simulated result or new CI pass claimed until logs confirm. Next: integrate candidate plan into resumable sessions and group UI; resolve per-skill ratings and stale-session pruning including own failure/relearning; then activate adaptive dates/ranks with migration and payload headroom QA. No deploy or data/hosting changes.

## Adaptive SRS — phase 2b: resumable skill review sessions (activation gate CLOSED)
Base f06e621c85ceb13252f49eed589b386a230b7968; CI #103 all three jobs PASS, including upstream FSRS oracle and candidate planner. Synthetic 80-card comparison, 30d fixed/adaptive 457/305 reviews and 92.6%/89.3% first recall; 90d 816/453 and 95.1%/88.7%; 365d 2432/697 and 98.1%/90.3%. These are simulation outputs, not user measurements. Add explicit adaptive session constructor and gated entry to existing Due drawer, sequential skill-aware pages, existing group UI, stable board token and per-skill answers/failure ledger, mandatory grade/reveal restoration. Reconcile on route/resume only the resolved external skill; preserve pending grade or reveal, completed checkpoints, and already graded work; skip empty pages, retain needed unowned prerequisites. No objective failure or hint can be overwritten by later success on same board. Add integration regression driving actual matching/assembly and restored sessions. CI pending. SRS_ACTIVE still false, old schedule/tier remains in effect for normal routes. New session flow exercised by tests only; adaptive legacy reward isolation, live due counts/labels and cross-device session merge, rank thresholds, payload QA and activation are next. No production deploy, schema or live progress changes.

## Adaptive SRS — phase 2c: gated adaptive dates and ranks
Base b7852fed3830969c0989e5600b30eba44d6fceb3; CI #104 extended-regression and button-browser PASS, build FAIL during saved adaptive session restore: legacy order migration rebuilt activities and removed explicit skill pages. Set orderVersion=5 and exclude adaptive sessions from legacy activity/pool migrations; malformed prior development sessions are closed without replaying incompatible snapshots. Existing legacy sessions remain unchanged. Add SRS_ACTIVE-gated reward/scheduling branch, shared derived due and mistake selection, next-review label including short relearning intervals, and separate rank calculation from measured stability (candidate thresholds 3/14/45 days, keep legacy rank until all applicable skills measured; successful assessment cannot demote grandfathered rank, accepted failure can drop at most one rank). Project due from minimum applicable skill deadline; no fixed interval used for measured skills; unmeasured legacy appointments preserved. Actual Game 3 prompt receives wrong/hint observations, never selected distractor glyphs. Add test-only activation harness and integration assertions for due queue, rank policy, hint targeting, short relearning and cached-date isolation. SRS_ACTIVE remains false in committed browser build; old scheduler remains active outside tests. New CI pending; no pass claimed. Next: complete integration QA, ensure concurrent adaptive session/history merge and payload headroom, learner-facing skill UI, then activate on development after CI and release only by explicit request. No hosting/database/progress change.

## Adaptive SRS — phase 2d: memory UI and concurrent session merge (gate CLOSED)
Base 5c7bd1b2e57fc8c8f822324266a9f37115283996, CI #105 all three jobs PASS, including activated-path integration. Implement read-only memory panel for collected card detail outside gameplay (per-skill estimated recall, duration, next due; unknown marked clearly without artificial percentages). Keep existing compact popup, card identity and rank treatment, dashboard layout. Merge concurrent adaptive sessions with same immutable plan: union skill answers/failures, prefer completed real checkpoints, pair each checkpoint with its own pool override, rebuild completion, reconcile targets on resume. Conflicting unfinished snapshots choose one coherent version, not a blend of tile positions. Legacy session merge remains unchanged. Add UI/merge regressions and synthetic full-catalog mature-history byte audit; byte audit excludes navigation histories, so full save payload headroom and real device/offline validation are still release blockers. Bounded history can lose divergent older observations after checkpoint compaction, as documented. No new production data touched. SRS_ACTIVE remains false; CI pending. Next: examine CI payload report, address storage overhead before activation, QA browser/iPhone and two-device offline sync, then update active gameplay contract and activate on development. Do not deploy without explicit release request.

## Adaptive SRS — phase 3a: capacity and offline replay audit (gate CLOSED)
Base 068e57097389c6e43941508e4e08a61839c9883b; CI #106 all three jobs PASS. Build log measured 854 mature synthetic catalog cards: 298,574 bytes legacy, 1,356,436 adaptive, +1,057,862 bytes, only 543,564 bytes left before the existing 1,900,000-byte API limit, excluding saved sessions. Do not activate based on card-only fixture. Add representative full-save audit with 15 lesson sessions, 5 challenge sessions, 10 adaptive 12-card batches, actual board initialization snapshots (one per activity), all four save keys and synthetic mature histories. Compare raw UTF-8 and experimental gzip/base64 envelope; assert exact round-trip. No production codec, database/API/schema/limit or save format changes in this commit. Separately fix deterministic FSRS replay admission after offline history merge: early Good observations and repeated early failures during (re)learning must not inflate accepted reps; replay and checkpoint compaction use the same admission policy, compact merged histories over eight on startup without changing dates/ranks. Add regression for independently accepted phone/tablet observations, compacted state equality and actual save/reload. New CI pending. Need review full-payload results and decide compatible lossless storage strategy if insufficient, including rollback and older-client safety, before activation. Real iPhone/iPad offline QA still outstanding. No production changes.

## Adaptive SRS — phase 3b: lossless cloud capacity (gate CLOSED)
Base fe6935da9c3346c17e49874417e1a7aa2647ffbd; CI #107 all three jobs PASS. Representative 854-card, 30-session, 110-board full save = 3,042,111 UTF-8 bytes, exceeding the unchanged 1,900,000-byte stored payload cap by 1,142,111; experimental gzip envelope = 281,082 bytes (~90.8% smaller). Implement server-side versioned gzip/base64 only when raw JSON does not fit, otherwise keep ordinary raw JSON. Same D1 column/schema, row limit, auth, CAS revision, device receipts and reset epoch; HTTP request/response data remain plain objects for older and new clients. Native Workers compression streams, bounded input/decompression (12 MB decoded guard), 413 on excess, 500 on malformed stored envelope (never return empty data), no live data access. New client rejects malformed/envelope GET responses and warns when local storage write fails. Local storage remains raw and quota headroom is not established by server compression; report UTF-16 code units in fixture, test quota separately on actual browser/device. Local Miniflare Worker/D1 regression imports actual full synthetic fixture and exercises real codec + route, raw/compressed reads/writes, CAS, receipts, size/corruption, reset. New CI pending. IMPORTANT rollback: an old backend without decoder cannot safely serve compressed rows. Any rollback must retain new decoder and compatible encode path (including oversized saves), not deploy pre-codec API. Do not remove or rewrite stored progress. Validate compatible rollback artifact before production. SRS_ACTIVE still false; real iPhone/iPad offline/sync, full local quota and actual Worker regression remain release blockers. No production deploy, schema/hosting changes or access to live save records.

## Batch phonetic practice
Base 02420d4563f484327448d52b13373385be38c6fc (preserve concurrent capacity/codec changes). So âm chữ trong renderer Bắt mạch chung: nhóm đồng âm, cùng âm tiết khác thanh và tương phản đầu/vần gần; danh mục sinh từ thẻ hiện hành 15 bài, đáp án chỉ từ thẻ đã thu thập, không tạo SRS ID. Đồng âm có clue nghĩa, ưu tiên từ ghép có liên kết thành phần và đã thu thập; âm nhẹ thiếu bản ghi/cụm phù hợp dùng câu ngữ cảnh. Dùng bản ghi sẵn và TTS từ ghép khi cần, đợi audio hoàn tất, không đổi mixer/FSRS (gate vẫn đóng). Mở rộng xếp hạng nhiễu Game 3, giữ số mảnh/loại và phiên cũ. Regression thêm vào context-practice; chưa chạy CI hay kiểm tra audio/thiết bị thật. Chỉ development, không deploy.

## Storage architecture decision — multi-level curriculum
User approved multi-record D1 + IndexedDB for HSK2/3/4 growth. See docs/storage-architecture-v2.md for design, identity, migration, incremental sync, test and release gates. Supersedes capacity-only plan after phase 3b. Retain existing gzip codec as compatibility bridge, keep SRS gate closed until new storage integration is verified. Base 319b6ee1f8a671d8580ffe35ff689f2c995a11f4; CI #109 in progress at inspection. Documentation decision only; no code/schema/live data/hosting changes or deployment. Next: phase 1 lossless conversion and identity mapping tests, then additive local D1 and IndexedDB implementation. Live migration requires explicit release approval and verified non-destructive procedure.

- Follow-up: CI #109 build stopped in concurrent save-codec regression before context-practice (Miniflare rejects exported numeric SAVE_DECODED_LIMIT). Keep codec work untouched and run context-practice before it in prebuild so phonetic regressions execute independently of that blocker. Add reviewed sense-linked sentence listening with masked target, learned Hanzi requirement, four choices and dialog close/stale callbacks; extend browser card gutter fixture to cover new sound entries. New CI pending, no actual-device audio QA.

## Storage V2 Phase 0
Base 52b3933593d77cf56363928c2b09b1f4bf347cb2; CI #110 build failed at sound playback fixture; prior codec test rejected named numeric export. Fix fixtures without changing runtime, record inventory and gates in docs/storage-v2-baseline.md. New CI pending; no production changes, no FSRS activation. Phase 1 may prepare pure model independently; storage gates remain closed until green CI.

## Storage V2 Phase 1 foundation
Base 010eed641faa234e13024fa855313f0a0287c042; phase 0 CI #111 still running at inspection. Add pure identity and logical records module and regression in extended job. Direct pure-model smoke checks passed (aliases, separate senses, exact JSON with unknown data, reject invalid record sets); full fixture/CI not verified yet. See docs/storage-v2-phase1.md. Semantic alias audit and migration merge contract remain open; do not mark phase 1 acceptance or proceed to physical cutover until checked. No production access or runtime changes.

## Phonetic sense-specific QA
Base 405f0d4bf700529183bdecdfeb01139e60befdc8. CI #111 build and button-browser PASS; log verified 95 groups, 279 generated questions incl. 74 sense-linked sentences before this change, playback gate and stale callback PASS. Previous builder admitted any learned matching glyph/reading but could use another lesson's unlearned gloss/host. Restrict to acquired card IDs and matching reading, derive host by exact lesson and acquired ID, exclude overlapping gloss fragments from bare/sentence distractors and alternate curriculum compounds from host distractors. Preserve question IDs, deduplicate, max four choices. Add regression for partial acquisition of 做 senses, gloss overlap and stable IDs. Conservative filter reduces ambiguous questions; semantic overlap is heuristic, not proof of linguistic uniqueness. CI new pending; device audio QA still required. No storage/FSRS/runtime scheduling changes or deploy.

## Formula-first sentence patterns
Base 739b8e52d043e93192b3f018185c3831d58e2fd8; preserve concurrent storage changes. All 15 lessons, 85 groups (40 grammar, 45 dialogue), 139 structure/expression cards, 233 existing examples and sense links preserved. Explicit alternative formulas, lexical category colors/neutral syntactic roles, grammar before dialogue, wrapped mobile layout. Partition and count check PASS in data preparation; lesson-panels regression added, CI and actual-device QA not verified. No changes to SRS/gameplay/storage/main/hosting/production.

## Storage V2 Phase 1 identity audit
Base 6d175ab51fe7b903addbca93747927cc5d0c13b5; CI #114 all three jobs PASS, prior full fixture 23,829 logical records, 1,205 aliases, zero conflicts. Freeze HSK1 manifest and lesson namespace, preserve mixed historical IDs and alias source paths; regression checks all catalog IDs, group equivalence, distinct senses, alias round-trip. New CI pending. Migration must reconcile conflicting alias evidence without loss; no runtime cutover, production changes or FSRS activation.

## Grammar substitution examples
Base 6d175ab51fe7b903addbca93747927cc5d0c13b5; CI #114 all three jobs PASS. Add 81 explicitly linked examples to single-example structures, total 314, keep 139 structures and all 85 textbook groups. Data preparation checked normalized per-lesson duplicates and known target IDs; regression lesson-panels and study-examples updated. New CI and actual-device QA pending. No gameplay, SRS, storage, main or hosting changes.

Rebased onto a8646ea4216a109845e11e5f53f46df8d4378d49, preserving concurrent storage identity commit.

## Phonetic contextual pronunciation audit
Base 078e22b4b495483294a652f1ac16320a1657b956. CI #114 all three jobs PASS. Manually inspected 35 prior homophone groups and component hosts; fix neutral syllables, 一/不 host tone changes, erhua; require acquired host for component-only meaning, preserve original card pinyin, separate 在/再 senses, contrast plural pronouns. Pure evaluation at previous source baseline a8646ea (before parallel formula changes): 95 groups (36 homophone), 360 questions, 114 sentence questions; no invalid answer keys or target leaks in masked sentences. Regression, final integrated CI and real-device audio QA pending. Third-tone sandhi and all actual TTS pronunciations not fully modeled or verified. No storage/FSRS changes or deploy.

## Storage V2 Phase 2 D1 foundation
Base 475427024799f29b9bc09dded52a35a9da7137dc; preserve concurrent grammar changes. Phase 1 manifest audit commit a8646ea4216a109845e11e5f53f46df8d4378d49. Add standalone SQL outside production journal, staged D1 repository and authenticated GET V2, inline/chunks/checksum, indexes and metadata tables. Miniflare regression added to prebuild; CI pending. Canonical consolidation, due/lesson projections, migration resume/rollback/old-client fencing and V2 mutations still gated. No production migration, main changes or FSRS activation.

## Concurrent regression follow-up
CI #117 build failed at the erhua fixture demanding a separate 一点儿 component; lesson 12 already shares 儿 via 有点儿. Fix the fixture to verify both the actual shared component and the contextual host rule without creating duplicate cards. No gameplay/content/storage runtime change. CI pending.

## Third-tone listening QA
Base 8017192690e8babf10473c60dd0814f3c2f37303. CI #117 verified 95 groups, 360 questions, 114 sentence-linked questions and playback/grade gates before failing an erhua fixture for shared 一点儿 component; preserve parallel fixture fix. Add 5 reviewed sandhi words and 5 non-sandhi controls to So âm chữ, using complete existing recording keys, learned word ID gating, four tone choices, hidden answers until playback and unchanged citation pinyin. Direct pure evaluation: 96 groups, 10 sandhi/control questions; empty and one-card acquisition tests PASS. Longer prosodic chains not automatically inferred; actual recording listening/device audio and integrated CI pending. Canonical third-tone rule reference: https://twpl.library.utoronto.ca/index.php/twpl/article/view/6409 . No storage/FSRS/hosting or progress changes, no deploy.

## Phrase-level grammar examples
Base 8017192690e8babf10473c60dd0814f3c2f37303. User clarified phrase patterns need no full sentences. Explicit phrase kind for 13 patterns, 38 standalone examples; 314 corpus rows preserved, 317 displayed examples across all structures. No change to sentence sense links, gameplay, SRS, storage or production. Data shape/count check PASS; lesson-panels regression updated, CI/device QA pending. Prior CI #116 cancelled, #117 build failed in concurrent context-practice.cjs:598 (一点儿), not marked PASS.

Rebased onto 6dd058b3ee3560b73bc6995aef5570cd1d6192bf, preserving concurrent phonetics fixes.

## Neutral tone and 一/不 listening
Base 7afdbbabd59415e81b4c3526611bd7408839bb63. CI #120 cancelled after parallel grammar commit, #121 running at inspection. Add two So âm chữ groups with 51 neutral/control words and 6 一/不 word questions, reviewed from actual catalog pinyin and full-word recording manifest. Include middle syllable cases 对不起/怎么样, non-neutral 小朋友 and other controls; four choices including neutral, specific syllable position, feedback after listening, no new cards or grading. Direct pure evaluation: 98 groups, 57 added questions, full key coverage, no invalid options, empty acquisition returns no questions. CI and actual-device sound quality not verified. Longer sequences not guessed: catalog has no 3 consecutive third-tone lexical syllables in a single word (arbitrary sentences depend on prosodic grouping). Preserve other development work, no production/hosting/D1/FSRS changes.

## Grammar scope and formula accuracy
Base 7afdbbabd59415e81b4c3526611bd7408839bb63. Review current 139 pattern formulas, fix scope/optional elements/word order (19 edited formula entries), distinguish 4 fixed communication cards from generated structures and convert 后 time phrase. Explicit kinds: 121 sentence, 14 phrase, 4 expression. 317 displayed examples; all 314 original linked corpus rows unchanged. Data integrity/count audit PASS; lesson-panels regression extended; CI/device QA pending. No new game, progress, SRS, storage, hosting or production change.

Rebased onto 809998e82ce966431576ec2adeeb3401a03322a4, preserving concurrent phonetics changes.

## Storage V2 Phase 3 migration foundation
Base db4d6f31b9445de6b25ca231aa8a88998dbfffc5. CI #119 and #121 logs confirm Phase 2 local Worker/D1 >2 MB chunk restore PASS; #121 build/browser PASS, extended cancelled by concurrent changes. Add local-only migration/trigger, frozen descriptors, bounded resume/verify, source digest/revision/epoch and old-client fence. Regression pending. Full physical import, canonical alias consolidation, due projection, restart/rollback with post-cutover writes remain gates. No production caller, deploy or activation.

## Listening lifecycle QA
Base 6c1402dafed417897c80726da39e9ce39e9997a0. CI #124 all jobs PASS (prior 98-group implementation). Fix duplicate taps/replay gating, per-question audio error and interruption feedback, mute/retry, stale completion and navigation cancellation; shared recording/TTS optional interruption callback and quiz-only watchdog, preserve existing callers' completion contract. Add synthetic UI and real shared audio-function regression with mock media, no device/audio-quality claim. New CI pending. No changes to curriculum, SRS, storage, production or hosting.

## Storage V2 Phase 4 local repository
Base 703ce58d3306f99b4ab4587e011d093d4cb5f30d. CI #124 all 3 jobs PASS, Phase 3 actual Worker/D1 migration regression confirmed. Add native IndexedDB stores, shared registry, legacy capture including existing metadata IDB, source digest and backup, hydrate and atomic commitSave/outbox, owner/generation/epoch fence and stale view CAS. Chromium/WebKit test added to CI. New CI pending. No gameplay runtime cutover, server mutation, reset/guest claim or FSRS activation. Actual app shell offline reopen, real iOS, full physical migration and rollback after V2 writes remain gates. See docs/storage-v2-phase4.md.

## Storage V2 Phase 4 follow-up
CI #126 build PASS; browser failed on fixture root key ordering (capture uses existing four-key order). Fix test against captured snapshot and guard unverified staged imports from hydration, commits and outbox reads. New CI pending; no runtime cutover.

## Storage V2 Phase 5a incremental protocol
Base b7580d14fef59f0a3bbb0108c446e761bfe58224. Add active-generation authenticated sync GET/POST, D1 CAS receipt transaction, bounded record/chunk deltas, cursor and revision fences, local durable request/receipt and safe refresh delta transport. Synthetic Miniflare regression added, CI pending. Phase 4 browser recheck pending. Conflict merge, structural validation, large atomic mutation staging, legacy pending reconciliation, reset/guest claim, post-cutover rollback and actual gameplay wiring remain gates. No FSRS activation, real migration or deploy. See docs/storage-v2-phase5.md.

## Phase 4 verified / Phase 5a browser protocol regression
CI #127 build and button-browser PASS; logs explicitly confirm Chromium and WebKit IndexedDB migration/checkpoint/outbox/quota/isolation/offline DB tests. Extended job pending at inspection. Add browser sync protocol regression: durable wire retry after lost response/reopen, receipt digest validation, delayed duplicate acknowledgement with newer local mutation, revision conflict retained, remote delta verified, no replacement during active play or pending outbox, stale view rejected. Uses synthetic mock transport; actual D1 server tested separately. New integrated CI pending.

## Storage V2 Phase 5b conservative rebase
Base 17c0d2318d402a2add1cdae6c59424184503c899. CI #129 all three jobs PASS (actual D1 and Chromium/WebKit sync). Persist inverse deltas, reconstruct acknowledged base, safe three-way merge disjoint paths after explicit server CAS rejection, atomic new mutation/revision, retain ambiguous session/skill/counter or delete/edit conflicts. Pure and browser regression added; new CI pending. Stable event identity/semantic merge, large atomic batches, reset/guest claim/bootstrap/rollback and runtime wiring remain gates. No production/FSRS changes.

Phase 5b review: descend equal changed object containers before equality shortcut, so equal concurrent aggregate counter increments still require evidence. CI pending.

## Storage V2 Phase 5c bootstrap/reset foundation
Base 0668ca16bce44a20384e929446db4018052274a2. CI #131 browser and extended PASS, build failed ECONNRESET in Miniflare storage-sync fixture early auth rejection. Use tiny unauthorized/foreign-origin request body (no change in API contract); full CI retry pending. Add owner-verified revision-fenced snapshot paging with small inline records and checksum, clean-device transactional IDB bootstrap, stale local legacy source guard. Internal explicit reset primitive (no public route), epoch CAS, idempotent receipt, atomic legacy/progress erase and root creation, old-client fence preserved; IDB reset adoption drops stale local outbox and rejects old writes/acks. Synthetic D1/browser regression added. Guest claim, existing legacy pending reconciliation, large mutation staging, canonical evidence, rollback, runtime integration and scale remain gates. No actual reset or migration, production deploy or FSRS.

## Storage V2 Phase 5d legacy reconciliation / guest claim foundation
Base eeaa666155ea698f411a129069293c044366f509. CI #132 all 3 jobs PASS, D1 reset and rebase confirmed. Add authenticated legacy device receipt proof pinned to snapshot, conservative reconciliation of pending local data only after proof and same epoch, staged atomic IDB publication and durable delta. Explicit guest claim with target/outbox/guest marker in one transaction; originals retained, frozen guest cannot be claimed twice. Direct pure receipt smoke PASS; Node and browser regression added, new CI pending. Existing staged/imported IDB reconciliation recovery, ambiguous conflicts, old localStorage writer fencing/cleanup, large mutations, structural validation, stable event replay, V2 rollback and actual gameplay integration remain gates. No production changes or activation.

## Storage V2 Phase 5e large atomic mutation foundation
Base e63b868f294c8659d4fd61fe18e655627083d218. CI #133 all 3 jobs PASS incl reconciliation. Add local-only staging schema, authenticated bounded upload, 256 KiB raw parts, immutable request digest, resumable preparation and seven-statement set-based atomic publish with shared receipt, active owner/epoch/revision fence, stale cleanup and reset cleanup. Client selects large protocol above small bounds; retains exact wire and resumes missing parts, expands provisional cap to 512 ops/16 MiB. D1 >2 MB/44-record synthetic and browser mock interruption regressions added; CI pending. One in-flight large upload per account; explicit abandon internal protocol, recovery UI/expiry and structural graph validation not completed. Repeated full upload decoding during prepare and D1 query/row/CPU limits require scale QA; no production guarantee. No live schema, runtime cutover or FSRS.

Phase 5e static review: correct nested large-repository import path before integrated build. CI pending.

## Storage V2 Phase 5f recovery foundation
Base 2041cfab422ba48cce986ea0464afd9090763bda. CI #135 browser fixture failed duplicate receipt declaration; rename large upload test variable. Add checksummed logical cloud/local archives, transaction-consistent local records/outbox/import backup, empty-scope local recovery with owner/generation/epoch/revision/baseline guards and frozen wire retained, capability gate and rollback runbook. Pure and browser regressions added, integrated CI pending. No actual rollback binary, physical D1 backup/restore, linked guest recovery or runtime integration; remain gated. No production operations.

## Storage V2 Phase 5g.1 real gameplay local adapter
Base ca280b44a6af29310876b8545f3b5bb9d16dbd20. CI #136 build and browser PASS including large mutation/recovery; extended job still running at inspection. Wire existing gameStorage to gated guest-only local V2 adapter, hydrate before loading gameplay scripts, coalesce same-turn four-key writes into one IDB transaction and durable outbox, report saved only after commit, retain draft on failed write and retry, guard input and unload while pending/error. Gate compile-time false; test intercepts source on isolated localhost only. Disable legacy sync/reset in experimental path. Actual app browser regression starts lesson, checks persisted board/outbox, reloads, confirms same session and no legacy writes; fault-injected retry test. CI pending. Not full gameplay acceptance: authenticated sync/claim/reset integration, asynchronous action/checkpoint boundaries across timer tasks, stale-tab/identity fencing, canonical event replay, actual PWA/real device QA and server structural validation remain gates. No production changes or FSRS activation.

## Cloudflare standalone migration preflight
Base 01a5241f5f3f6b28ab8b98dc3588d1aa6b3cb904. User approved Workers Free + D1 + Google sign-in migration with no progress loss or paid resources. Inspect main legacy progress GET, owner/receipt/epoch contract and browser sync; Sites auth and binding are not portable as-is. Add read-only backup validator and migration gates in docs/cloudflare-portability.md. Pure validator synthetic valid/unknown-field/nonmutation and seven rejection cases passed in JS evaluation; Node CLI and integrated CI not verified. No actual Cloudflare connector, old D1 permission, production backup, account link or deploy established. Existing V2/FSRS gates unchanged. No runtime, main or live data changes.

## Storage V2 Phase 5g.2 authenticated sync lifecycle
CI #137 build and extended PASS; repository browser suites PASS, actual gameplay startup timed out. Checkout lacks generated fsrs-vendor.js and browser job lacked preparation; add pinned runtime install/bundle and diagnostics, CI confirmation pending. Preserve concurrent portability commit. Gated account boot verifies owner, hydrates verified scope or bootstraps/reconciles legacy, resumes pending outbox/rebases before game scripts, applies reset epoch only at boot, network TypeError offline reopen. Live sync pushes durable outbox only, incoming deferred to safe reload. Mock lifecycle regression added. Implicit guest claim, actual auth transitions/reset UI, timer-boundary atomicity, stale-tab fence, structural validation, real-device QA remain open. Flag false, no production operations.

Phase 5g.2 static fixture review: rename overlapping sent variable in account lifecycle test; full browser evaluation JS syntax checked PASS. CI pending.

## Cloudflare standalone build isolation (local QA only)
Base 0d782f3747cb1a9227f723b9f63c0bb1e2d16e93; preserve concurrent storage V2. Add explicit standalone Vite config and separate Worker entrypoint, no Sites plugins, D1, mock identity, connector, public workers.dev or preview URL. Guard denies API/auth routes and non-read methods and strips client-supplied Sites identity/auth headers. Guest shell/assets only, not Google login. Added 42-case Node regression and isolated build job; direct execution unavailable in Chat (Request Web API missing); actual CI, Vinext build, generated config and free-tier resource verification pending. No remote deploy, credentials, user backup or DB migration. Do not deploy scaffold; verified identity and import required.

## Storage V2 Phase 5g.3 action/checkpoint boundary
CI #140 build and button-browser PASS (real app boot, reopen, Chromium/WebKit; account lifecycle mock); extended still running at inspection. Add explicit synchronous V2 gameplay action boundary across pick/assembly/grade/finish/hint/transition/restart; strict final checkpoint with same IDB commit, fail closed on interrupted action, retain last durable state rather than publish partial reward. Fix delayed hint checkpoint for legacy and V2. Add actual app regression frozen match animation, exact reward and board in one outbox, reload without duplicate reward, immediate hint save; injected action failure. JS syntax PASS; CI pending. Actual grade/assembly end-to-end and multi-tab/auth/reset integration still open; gate false, no production or FSRS.

## Standalone Google OAuth staging foundation
Base 6c7afa34cc3f401bc879deb2a188fd3b6f730bf6. CI #142 standalone-qa, normal build and browser jobs PASS; extended still running at inspection. Add isolated Google authorization-code flow, PKCE, signed purpose/origin/expiry cookies, fixed HTTPS token/JWKS endpoints, RS256 signature and strict claims validation, logout origin check, server-configured exact subject-to-old-owner association. No email matching, no client-selected owner; session diagnostic only, no progress access. OAuth disabled unless staging configuration explicitly present; existing Sites build unchanged. Synthetic Node regression added to standalone CI, pending execution. No actual Google credentials, Cloudflare access, account association, import or deployment. No production API access; current standalone still denies all app APIs. Review session revocation/rotation and full integration before enabling progress; real OAuth and free-tier CPU verification outstanding.

## Storage V2 Phase 5g.4 lifecycle safety foundation
CI #142 build, standalone QA, browser PASS incl actual interrupted match/hint regression; extended running at inspection. Add origin-wide Web Locks writer gate (unsupported/held fail closed), authenticated boot owner discovery, explicit guest claim using verified target and atomic marker, durable reset intent with frozen request replay and old-write guard, compile-time-disabled authenticated reset route and UI remains hidden. Browser tests second tab and lost reset response/restart; syntax PASS, integrated CI pending. Guest reset/new guest after claim, user-facing conflict recovery, stale legacy writer fence and real-device/browser lifecycle QA remain blockers; no live reset, migration, hosting changes or FSRS.

## Standalone revocable sessions and isolated backup restore
Base 96c369cf83a70883320d6a9fdc6c816136891ef6. CI #144 all four jobs PASS including synthetic Google OAuth and independent build. Add separate staging SQL, D1 hashed random session IDs, expiration checks and server-side logout revocation (replay rejected), require HH_AUTH_DB; no actual binding provisioned. Add internal staging-only import primitive reusing existing lossless codec, strict verified owner/revision, preserve receipts/reset epoch/unknown fields, insert-if-absent and readback equality; identical retries allowed, conflicting/newer rows untouched. No public import endpoint or progress API access. Local Worker/D1 tests for restore including >1.9MB compressed data and actual D1 auth session test added to CI, pending. Operator backup digest/ownership and full live-compatible source, private import tooling, actual Cloudflare/Google setup and device QA still required. No live data, schema, deployment or FSRS changes.
