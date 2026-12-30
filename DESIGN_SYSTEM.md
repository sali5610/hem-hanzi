# Hẻm Hanzi
Bản đồ Dạo hẻm dùng bảng hiệu học đỏ, tiệm thuốc bắc ôn nâu, cổng tổng ôn xanh lá. Mèo ở trên nền nhà, dưới đồ vật và bảng hiệu; vùng chạm theo phần nhìn thấy. Dùng mèo loading đã duyệt. Favicon và icon PWA dùng tile Hán tự.
Dùng chung component bài học và ôn trên iPhone, iPad, desktop. Tab game dùng tab nâu. Nút cùng cấp đồng đều, Chơi lại căn giữa. Giữ scroll khi đóng thẻ hoặc quay lại. Trên điện thoại, thẻ vừa mở sát đầu màn hình.
Minh họa tràn viền; nhiều ngữ cảnh dùng gallery vuốt và cập nhật nghĩa tương ứng cả trong game. Biến thể ngang hàng chữ chính, phồn thể bên trái. Căn hàng Hán tự/pinyin với nghĩa/Hán Việt. Ví dụ xuống hàng phần nghĩa. Giữ tương phản tag; bỏ text lặp, số nét và metadata không phục vụ học. Không tự thêm nhãn, copy hay hình chưa duyệt.

Bộ sưu tập dùng tiêu đề “Bộ lọc”, dropdown loại từ/màu thẻ, lọc bộ thủ và sắp xếp mới đến cũ hoặc pinyin A–Z/Z–A. Ở màn lật dùng nhãn “Mở thẻ”. Đặt tag chữ đơn/từ ghép giữa khung, tránh viền trang trí. Hình bộ thủ dùng nền giấy ngà.

Dashboard Bộ sưu tập dùng ba KPI hôm nay theo ngày địa phương, thanh phân bố cấp thẻ thực tế và CTA theo số đến hẹn; không có biểu đồ 7 ngày. Nền dashboard và KPI dùng màu giấy trơn --sheet đồng nhất với card cùng trang, không dùng ảnh texture. Giữ filter, dữ liệu SRS và xác nhận xóa nguyên vẹn. Không tạo XP hay streak giả. Nút “Xoá tiến trình”.

Trang bài học không hiển thị quiz “Nhận mặt thành phần chữ” riêng. Bắt mạch dùng từ dùng cùng thẻ disclosure `lesson-vocabulary` như Nội dung bài: nền, viền, bán kính, padding, tiêu đề và trạng thái thu gọn thống nhất. Giữ nguyên nội dung và đích luyện tập.

Trong Hoạt động trong bài, không đặt đường kẻ giữa các mục thu gọn cùng nhóm (Ráp thành chữ / Nhớ chữ đơn); giữ nguyên spacing.

Trang bài học có ba section ngang cấp: tiến độ bộ thẻ, Hoạt động trong bài (ba nhóm game), Tài liệu học (Nội dung bài, Bắt mạch dùng từ, Mẫu câu nếu có). Dùng khoảng cách giữa section lớn hơn khoảng cách các mục trong section; giữ card disclosure đồng nhất, không kẻ line giữa Ráp thành chữ và Nhớ chữ đơn. CTA bắt đầu và link ôn trộn giữ nguyên.

## Button system
Nguồn style chung: `public/buttons.css` (nạp cuối). Nút hành động chính dùng `.primary` và màu seal của ngữ cảnh học/ôn; nút phụ nền giấy/viền, nút xoá tiến trình viền đỏ; tab game và lựa chọn dùng nâu khi `aria-pressed=true`. Cùng typography, bán kính, chiều cao tối thiểu 44px, trạng thái hover (chỉ thiết bị có chuột), active, focus-visible, disabled. Nút icon dùng ô 44px. Không áp hình học CTA lên thẻ game, thẻ bộ sưu tập, mảnh ráp, bảng hiệu và ngăn thuốc. Giữ màu đúng/sai của đáp án Bắt mạch, không dùng disabled mờ lên feedback. Khi có nút Tiếp, Xem kết quả là nút phụ; khi không có Tiếp, Xem kết quả là nút chính. Giữ layout hiện có và kích thước nút cùng cấp.

Nút Xem kết quả vẫn thuộc button contract khi class primary bị gỡ để chuyển vai trò; tất cả action dùng cùng danh sách selector cho hover/active/focus/disabled. Hàng hoạt động bị khoá có trạng thái disabled rõ, giữ hình học card. Menu lọc chọn dùng nền nâu nhưng giữ hình học menu và chấm màu từ loại.

## Cài đặt chung
Nút bánh răng 44×44 ở vị trí điều khiển nhạc nền cũ (góc trên phải), dùng button contract. Mở dialog Cài đặt có nhóm Âm thanh; hai dòng Nhạc nền (nốt nhạc) và Âm trò chơi (loa), switch độc lập, lưu ngay. Không còn checkbox âm trò chơi trong toolbar. Các nhóm cài đặt tương lai thêm vào dialog này, không thêm nút nổi riêng. Giữ cơ chế phát âm thủ công và preference hiện có. Nút Đóng luôn ở footer không cuộn của dialog, rộng cùng lề với nút nội dung; chỉ vùng nội dung Cài đặt cuộn dọc. Footer dùng nền giấy, giữ nút chính 44px trở lên và không che nội dung, kể cả khi mở Nguồn âm thanh.

## Âm thanh tương tác
Nhạc nền 48s nguyên tác tổng hợp, nốt thưa, âm mềm, không chuông sắc; cue giấy/gỗ/chạm/chọn/đặt/hint/sai riêng. Âm hoàn thành bàn ngắn, fanfare riêng chỉ khi hoàn thành batch/bài, không lặp khi mở kết quả hoặc restore. Không chen ngang phát âm; giữ hai preference và âm giọng đọc hiện có.

## Bộ trộn âm lượng
Trong dialog Cài đặt hiện có, giữ hai switch và bổ sung ba thanh trượt 0–100% độc lập cho Nhạc nền, Âm trò chơi, Phát âm. Lưu riêng theo tài khoản trên thiết bị, mặc định 100% để giữ mức âm cũ. 0% tắt kênh; switch âm trò chơi không tắt giọng đọc. Âm lượng phát âm áp dụng cả bản ghi và TTS (TTS đã bắt đầu sẽ nhận mức mới ở lượt kế, trừ tắt âm). Hiệu ứng ngắn tải và giải mã trước; bỏ cue chưa sẵn sàng thay vì phát trễ. Không đổi gameplay hoặc dữ liệu học.

Khi ghép đúng, không phát cue đúng hoặc cue chạm của tile cuối; dừng hiệu ứng tương tác còn đang phát và chỉ giữ phát âm theo cài đặt. Áp dụng chung các game học/ôn. Giữ cue sai và hoàn thành lượt/bài.

Màn hoàn thành hoạt động: khoảng cách 16px giữa cụm tab chế độ/kiểu ghép đang hiện và khung kết quả; khi không có tab, giữ khoảng cách của heading, không thêm gap rỗng. Giữ khoảng cách 20px đến toolbar, nút Chơi lại căn giữa, rộng bằng mép ngoài khung kết quả; không thụt theo padding của CTA bên trong khung.

## Điều hướng Tiệm thuốc bắc
Bốn ngăn Ôn đến hẹn, Chữ hay nhầm, Tự bốc thuốc, Bắt mạch dùng từ là bốn page riêng. Dùng cùng nút phụ `.herb-back` (mũi tên trái, nhãn Tiệm thuốc bắc, cao tối thiểu 44px) ở đầu trang; nội dung dùng khung giấy chung. Không bung inline dưới tủ, không tự bắt đầu game khi mở ngăn. Ngăn rỗng vẫn mở được, CTA bắt đầu bị khóa. Thoát bàn chơi về đúng ngăn; Bắt mạch mở từ bài học vẫn về bài học. Giữ link cũ `#review?mix=...` tương thích.

## Phản hồi ráp chữ
Sau khi kiểm tra đúng, giải thích cấu tạo mở ngay trên cùng arena; bỏ viền/nền bàn tối và khung card kết quả lồng trong nhau, giữ màu vai trò trên mảnh thành phần. Giữ cây vị trí của chữ (ngang, dọc, lồng nhau); glyph chuyển từ vị trí ô vừa đặt sang glyph giải thích bằng FLIP 320ms, phần thông tin hiện sau. Không replay khi restore, tôn trọng reduced motion. Không đổi nội dung, nút Mở thẻ hoặc cách tính kết quả.

Lật tile: phản hồi mặt thẻ ngay trong thao tác, tái sử dụng node DOM trên cùng bàn, không tải lại các tile khác; hiệu ứng lật nhẹ 120ms, ghép đúng 200ms rồi mở thẻ. Giữ thời gian nhìn đáp án sai, giữ checkpoint đồng bộ và không chờ audio/ảnh/animation tải xong mới đổi mặt.

Hàng nhóm hoạt động: tên nhóm và trạng thái/số mục nằm cùng hàng, sát nhau với gap 10px; danh sách chữ Hán ở dòng dưới dùng toàn bộ chiều ngang. Nhóm đã học dùng nền xanh nhạt và chữ xanh đậm; nhóm chưa học giữ nền giấy, nhóm khoá giữ disabled. Áp dụng trang bài học, menu hoạt động và hàng legacy; không đổi điều kiện hoàn thành/mở khóa.

Bàn đang chơi: 4px giữa nhãn bài và title, 16px từ header đến HUD, padding HUD 8px dọc/12px ngang, 8px từ HUD đến thanh tiến độ, 16px trước tab/hướng dẫn, 12px sau hướng dẫn, 16px sau đề bài. Cụm đề ráp chữ: nhãn lượt đứng riêng, cách hàng nghĩa và pinyin 8px; nghĩa/pinyin cùng hàng nếu đủ chỗ, cách ngang 8px, tự xuống dòng với gap dọc 4px khi hẹp; không padding lồng; ẩn difficulty khi rỗng. Giữ spacing riêng màn hoàn thành và không đổi nội dung hoặc gameplay.

Mỗi tile chỉ nhận tương tác trong vùng nút của mình; mặt chữ, tranh và trang trí không bắt pointer độc lập hoặc tràn sang tile khác. Hover chỉ trên chuột; test chạm thật trên mobile.

## Focus điều hướng và dialog
Không tự đưa focus vào heading, nút, bộ lọc hoặc gallery sau thao tác chạm/chuột, kể cả khi đổi route, khôi phục bàn hoặc mở kết quả. Dùng focusForKeyboard cho điều hướng và khôi phục focus chủ động bằng bàn phím; giữ focus-visible cho điều khiển và focus nhập liệu. Dialog native đặt focus ban đầu vào nội dung tĩnh hoặc chính dialog, không vào nút hành động. Anchor tĩnh không vẽ outline; không tắt focus toàn app, không đổi trạng thái selected/đúng/sai.

Khung so sánh trong chi tiết thẻ (`.usage-entry`, cả phân biệt cách dùng và mặt chữ) dùng chung `--reader-gutter` với nội dung thẻ và Câu ví dụ, kể cả khi mở chi tiết từ bàn chơi. Giữ nguyên padding trong khung, hình tràn viền, bố cục và nút.

## Khôi phục scroll khi quay lại
Lưu vị trí cuộn theo route đầy đủ, trạng thái mở các disclosure và số hàng Bộ sưu tập trong phiên điều hướng. Khôi phục sau khi dựng lại trang; route mới mở lần đầu ở đầu trang. Đóng chi tiết thẻ lịch sử không dựng lại trang cha; giữ trạng thái game, danh sách và vị trí cuộn. Đóng kết quả trở về vị trí bàn chơi; quay từ luyện trong dialog về menu/bảng so sánh và từ dialog so sánh về thẻ giữ vị trí. Không đổi hành vi chuyển sang bàn/câu mới, không lưu dữ liệu vào SRS.

Tiến trình bảng hiệu Dạo hẻm: giữ một chấm cho mỗi hoạt động hiện có (bộ thủ, ráp chữ, nhớ chữ, ghép từ), không đếm tuần tự số game đã xong. Chấm tô một phần theo tiến độ nhóm/bàn tương ứng; tô kín khi đủ các nhóm. Dùng cùng phép kiểm tra checkpoint với hàng nhóm trong bài; header và mô tả trợ năng nêu số nhóm đã học khi có phiên grouped. Nếu không có checkpoint, dùng coverage lịch sử. Giữ dấu tick hoàn thành lịch sử, bố cục bảng hiệu và SRS.

Thẻ vừa ghép là bản tóm tắt chung cho mọi game (tranh, chữ, pinyin, nghĩa, hành động hiện có); không lặp Vì sao ghép/Mẹo nhớ hoặc giải thích chi tiết trong popup. Giữ nội dung đầy đủ ở thẻ chi tiết. Mở thẻ sau ghép đúng theo luồng hiện có, không làm mất thẻ khi chạm popup trong animation hoặc khôi phục bàn.


## SRS trạng thái trí nhớ (chỉ khi kích hoạt FSRS)
Chi tiết thẻ đã thu thập có mục Trạng thái trí nhớ nằm cuối vùng nội dung cuộn, sau toàn bộ phần học và trước các nút hành động cố định. Mặc định thu gọn mỗi lần mở thẻ; tiêu đề là hàng chạm tối thiểu 44px, cùng lề với nội dung. Khi mở, hiển thị hàng tên kỹ năng, xác suất nhớ ước tính, thanh tiến độ, độ bền và thời điểm ôn. Kỹ năng chưa đo hiện Chưa đủ dữ liệu và lịch hẹn cũ, không vẽ tỷ lệ giả. Dùng nền giấy và màu xanh hiện có; không thêm cấp/màu thẻ, không đổi dashboard. Không hiện panel trong popup sau ghép hoặc thẻ chưa thu thập; xem chi tiết không chấm SRS.

Bắt mạch dùng từ thêm chip So âm chữ và mục Đồng âm / Khác thanh & gần âm theo cùng page, dialog, bộ lọc, nút, bố cục đáp án/feedback hiện có. Câu nghe không hiện pinyin đích trước khi chọn; bảng so sánh thu gọn, không thêm game chính.

Mẫu câu trong bài: ngữ pháp chính trước, hội thoại sau; trong mỗi nhóm, từng card cấu trúc có tiêu đề, công thức dạng ô màu 8 nhóm từ vựng, biến thể mỗi dòng và ví dụ Hanzi/pinyin/nghĩa/Nghe câu bên dưới. Vai trò cú pháp không tương ứng một từ loại (chủ ngữ, tân ngữ, vế) dùng ô trung tính. Công thức tự wrap trên mobile; số từ xanh đậm dùng chữ trắng. Giữ disclosure và button contract, không thêm game hoặc SRS.

Card mẫu cấp cụm dùng chính bố cục mẫu hiện có, ví dụ chỉ là cụm, CTA Nghe cụm từ; mẫu cấp câu vẫn Nghe câu. Không thêm câu bao quanh chỉ để minh họa cụm.

Cụm giao tiếp cố định không hiện hàng công thức giả; dùng cùng card ví dụ và nút Nghe. Ô trong ngoặc là thành phần tùy chọn theo ngữ cảnh, không phải bắt buộc nối vào mọi câu.

Mẫu câu: màu nền Hanzi theo đơn vị từ vựng và nghĩa trong ngữ cảnh, độc lập với slot công thức. Chủ ngữ và vị ngữ giữ phạm vi annotation nhưng không đóng khung; phân cách bằng vạch đứng trung tính nếu hai phạm vi liền nhau. Tân ngữ giữ màu nền từng từ bên trong và viền chung 3px. Dấu câu không tô. Dùng chung renderer cho câu đã có annotation trong thẻ từ; không tự suy đoán câu chưa có annotation. Pinyin, nghĩa Việt và nút nghe không đổi. Card ví dụ có padding 12px cả bốn cạnh, kể cả card cuối, tự wrap trên mobile.

## Chuyển tiến trình học
Trong dialog Cài đặt, thêm nhóm Dữ liệu học với hai nút phụ cùng chiều rộng theo button contract: Tải file tiến trình và Nhập file tiến trình. File JSON chỉ chứa tiến trình học của scope hiện tại; nhập cần đăng nhập tài khoản nhận chưa có tiến trình, xác nhận trước khi lưu. Hiện thông báo trạng thái/lỗi trong nhóm, không thêm nút nổi; thoát bàn chơi trước khi chuyển. Giữ reset, âm thanh, route và các gate storage hiện có.

- Trên iOS/PWA, Tải file tiến trình ưu tiên bảng chia sẻ của thiết bị (Lưu vào Tệp); giữ link tải thủ công trong dialog sau khi chuẩn bị file. Thông báo đặt ngay dưới nút tải, không khẳng định đã lưu nếu chỉ chuẩn bị file. File .txt nếu hệ điều hành không hỗ trợ share .json vẫn là dữ liệu JSON và dùng chung kiểm tra nhập.

Cloudflare: trang đăng nhập dùng giấy, viền, màu mực và biểu tượng Hẻm Hanzi có sẵn, một nút Đăng nhập bằng Google. Mọi tài khoản đã xác thực vào Dạo hẻm trực tiếp, kể cả tài khoản mới. Nhập file là tùy chọn trong Cài đặt > Dữ liệu học; chỉ nhận khi chưa có tiến trình học, giữ các cài đặt âm thanh đã chọn. Không chuyển tiến trình chơi thử vào tài khoản thật. Nhạc nền, âm trò chơi, âm lượng nhạc/hiệu ứng/phát âm được lưu theo tài khoản cùng bản đồng bộ hiện có; giữ giá trị 0 và false, đọc trước khi khởi tạo audio.

Cloudflare: nhóm Tài khoản trong Cài đặt sau Dữ liệu học, nút Đăng xuất phụ cùng chiều rộng theo button contract. Khi đồng bộ/đăng xuất khóa thao tác, lỗi hiển thị ngay dưới nút, không xóa tiến trình. Thoát bàn chơi trước khi đăng xuất.

## Kiểu chữ và nhóm so sánh trên thẻ (2026-12-12)
Dùng token --hanzi-face cho chữ Hán, phồn thể, thành phần, bộ thủ, mảnh ráp, game, ví dụ, bảng so sánh; --hanzi-fallback trong nội dung Việt. Ưu tiên LXGW WenKai Screen (kiểu 楷 thể đọc màn hình), fallback Kaiti SC/KaiTi/STKaiti rồi Noto Serif SC cho ký tự thiếu; giữ font Latin và màu hiện có. Kiểm tra glyph thành phần hiếm và font thực tải trên iPhone, iPad, desktop. Nút Chưa nhớ/Đã nhớ dùng hai cột bằng nhau, cùng chiều cao/viền/padding và không đổ bóng lệch kích thước. Trên một thẻ chỉ có một khung cho mỗi loại so nét, cách dùng và so âm; hợp danh sách bỏ trùng, một CTA mỗi loại, nếu có nhiều nhóm mở menu chỉ gồm các nhóm liên quan, giữ ID và câu luyện gốc.

Riêng nhóm So nét chữ trùng trên cùng thẻ, CTA mở thẳng một lượt nhận mặt chữ tổng hợp, bảng so sánh bỏ trùng mặt chữ nhưng giữ giải thích khác biệt. Mỗi câu dùng tập lựa chọn và ID lịch sử của nhóm gốc. Không bắt chọn thêm nhóm; cách dùng và âm đọc giữ logic riêng.


Màu từ vựng: dùng đúng tám màu của mẫu câu cho tile Nội dung bài, từ/bảng tham khảo Bắt mạch và mặt hình/nghĩa đang mở của bàn chữ–hình/nghĩa trong cả học mới và mọi luồng ôn; mặt chữ luôn trung tính để màu không tiết lộ cặp đúng. Tô nền tile, không chỉnh tranh; tile hình tràn viền phải có khung 4px theo đúng palette nằm trên ảnh, không đổi kích thước, không che outline chọn/gợi ý; số từ dùng chữ trắng. Không tô bộ thủ, thành phần chưa có từ loại, thẻ úp, ghép chữ–chữ, ráp chữ/từ hay lựa chọn Bắt mạch trước khi trả lời. Bảng đa nghĩa chỉ tô một màu khi các nghĩa có cùng nhóm; nếu khác, hiện màu riêng ở từng nghĩa. Giữ đúng/sai, selected, hint, gameplay và tiến trình.

Phát âm: ưu tiên một nguồn giọng duy nhất, dừng hiệu ứng và tạm dừng nhạc nền trong toàn bộ lượt đọc (kể cả TTS); chỉ khôi phục nhạc nếu trước đó đang phát và còn bật. Chừa 3 dB headroom theo đỉnh PCM đã giải mã, không tăng âm file nhỏ, không chỉnh pitch bản ghi; TTS pitch tự nhiên. Slider giữ giá trị đã chọn, gain áp dụng hệ số headroom nhất quán khi đổi mức. Không phát lại âm cũ, không mở đáp án khi audio lỗi/gián đoạn. Không sửa file nguồn bằng lọc mạnh hoặc thay phát âm khi chưa xác định lỗi bản ghi.

Bản ghi: audit 697 MP3 phát hiện lệch DC ở 371 file (2026-12-12). Sửa tín hiệu giải mã theo từng kênh có |mean| ≥ 0,01 bằng DC blocker 20 Hz, chỉ một lần trước cache; kênh sạch giữ nguyên. Không re-encode MP3, không chỉnh tốc độ/thanh điệu. Khi context bị gián đoạn nhưng decode thành công, native media dùng WAV PCM tạm đã sửa/gain, giải phóng URL khi xong. Nếu không giải mã được, native MP3 fallback vẫn giữ khả năng nghe; cần kiểm tra thiết bị thật. Audit đo residual và không xem cờ DC là bằng chứng cảm quan.

Âm thanh trong bàn chơi: lượt đọc của nút đã biến mất/ẩn không được chặn lượt mới; fetch/decode có deadline và loại cache lỗi để thử lại. Graph bị gián đoạn giữa từ dừng lượt cũ, không phát lại từ đầu; lần chạm mới khôi phục graph hoặc dùng media độc lập, không nối lại player fallback vào graph lỗi. Không chặn thao tác học, không tự bật lại switch/volume đã tắt. Nhạc có deadline khởi động, thay player đã treo; callback cũ không chiếm trạng thái mới.

Bảng so sánh và nút luyện trong Bắt mạch không phụ thuộc tiến độ thu thập thẻ, dùng chung ở trang Tiệm thuốc bắc, bài học và dialog chi tiết. Chỉ vô hiệu hóa lượt luyện khi thật sự không có câu hỏi hợp lệ; bảng so sánh vẫn mở. Không thêm nhãn hoặc đổi layout.

Mẫu câu: icon help 44px cạnh tiêu đề disclosure, nội dung hướng dẫn ẩn mặc định; chạm icon mở/tắt riêng phần hướng dẫn (nếu disclosure đang đóng thì mở để xem), đóng disclosure ẩn lại help. Ô từ trong ví dụ không kế thừa kích thước/padding của công thức; cụm chủ–vị cùng baseline, wrap nội bộ không lệch vạch và viền. Cùng màu cho từ cố định trong công thức và ví dụ theo từ loại đã rà; vai trò cú pháp trung tính vẫn giữ riêng.

Mẫu câu: viền tân ngữ áp dụng cả ví dụ và slot công thức xác định rõ vai trò; hỗ trợ nhiều tân ngữ và phạm vi lồng nhau, không đổi 8 màu từ vựng. Help ẩn mặc định, mở ra có chú giải trực quan đủ 8 màu nền, 4 màu viền và vạch chủ–vị.

Mẫu câu: chủ–vị tách bằng vạch đứng trung tính #88715a rộng 2px, không có viền bao. Bốn viền cú pháp dày 3px, tươi và phân biệt rõ: tân ngữ #F59A23 (cam), trạng ngữ #1597F4 (xanh biển), định ngữ #E84C89 (hồng), bổ ngữ #49BA42 (xanh lá). Dùng cùng palette và độ dày cho công thức, câu ví dụ, thẻ từ và Help. Giữ nguyên tám màu nền và sáu vai trò trong annotation, chỉ đổi cách hiển thị. Vạch không phải ký tự câu, không vào pinyin hoặc audio; không tự thêm khi thiếu chủ/vị. Giữ cấu trúc lồng nhau và Help thu gọn.


Ôn đến hẹn: giữ khung giấy và CTA chính hiện có, thêm nhóm ôn tập dùng activity-row/group-choice cùng trang bài học. Mỗi hàng có tên nhóm, chữ Hán, số mục tiêu và mức ưu tiên SRS hoặc tiến độ số bàn/%; chú giải điểm ưu tiên thu gọn, lịch ôn tiếp theo khi có, nhóm đã hoàn thành hôm nay. Chỉ nhóm đang ôn có thể tiếp tục khi có checkpoint, nhóm chờ chọn được khi không có lượt dở. Không đổi màu thẻ, dashboard hoặc xác suất FSRS.


Ôn đến hẹn: hàng nhóm chờ hiện số thẻ đến hạn và tổng mục luyện thực tế bao gồm tiền đề; hàng đang ôn/đã ôn giữ tiến độ bàn và thêm số mục luyện của kế hoạch. Chú giải thu gọn nêu công thức 70/30, cách đếm và giới hạn; không gọi đây là xác suất nhớ hay số thao tác chạm/ước lượng thời gian. Giữ layout và màu đã duyệt.

Mẫu câu: khi wrap, vạch chủ–vị neo vào dòng đầu của vị ngữ, không là flex item riêng có thể rơi xuống dòng. Công thức giữ vạch và ô kế tiếp trong cùng cụm. Giới hạn chiều ngang gồm cả viền/padding; giữ nguyên palette, stroke 3px, cỡ chữ và nội dung.

P3.5: phản hồi Game 3 dùng status hiện có, không thêm panel đáp án hoặc lặp lời giải. Game 2 giữ reveal, nút Mở thẻ và quick card; cả hai hành động mở cùng kết quả đã ráp, giữ grade và checkpoint. Khi đổi mảnh/chữ tiếp theo, status phản ánh trạng thái hiện tại.

Ôn đến hẹn — chú giải Mức ưu tiên SRS: giữ disclosure hiện có, thay đoạn dài bằng thanh 70/30 của nhóm, thanh phân bổ điểm thẻ thường (40/20/39), hàng lỗi chưa sửa 100% và hai số giới hạn mục luyện/thẻ. Dùng tông giấy/nâu, nhãn trực tiếp và thông tin không lệ thuộc màu; nêu rõ đây là ưu tiên xếp lịch, không phải xác suất nhớ. Giữ mọi quy tắc và ngoại lệ đã có.

Typography: font đọc tiếng Việt dùng font Latin ưu tiên và system-ui trước fallback Hán tự. Danh sách chữ Hán ở hàng nhóm hoạt động học/ôn dùng lang="zh-CN" để áp --hanzi-face. Ra phố thử chữ trong bài học dùng mô tả vận dụng chữ đã học; giữ ngữ cảnh tiệm thuốc ở màn ôn, không đổi trạng thái hoặc luồng.

Thẻ chữ và cấu tạo chữ trong thẻ từ: bỏ disclosure “Nhìn sâu vào từng phần” toàn bộ renderer dùng chung. Giữ thành phần trực tiếp, lục thư, mẹo nhớ và “Xem giải thích đầy đủ”; giữ cây cấu tạo nội bộ cho gameplay.

Ôn đến hẹn FSRS Recall: bỏ khung lớn lồng nhiều nút, dùng header tổng thẻ đến hẹn và 3 thẻ hành động rõ ràng: Kiểm tra trí nhớ, Luyện thẻ quên, Ôn bằng game riêng. CTA ghi số thẻ của batch thật; chỉ một primary (game lỗi sẵn sàng → kiểm tra → ôn trực tiếp). Hàng chờ hiện meter sáu đoạn theo nhóm lỗi tương thích lớn nhất, kèm số x/6; không dùng tổng lỗi khác kỹ năng làm tiến độ. Giữ màu nâu giấy của tiệm và contract button. Trạng thái dở/đã hết có một hành động hoặc trạng thái rõ ràng; không thêm disabled CTA hay chữ kỹ thuật.

## Nhất quán component UI
Mọi thay đổi UI phải dùng lại component và biến thể đã duyệt cho cùng chức năng. Không tự tạo kiểu khác, dùng style mặc định của trình duyệt hoặc ghi đè cục bộ làm lệch thiết kế. Nếu chưa có biến thể phù hợp, hỏi Dung trước khi thêm kiểu mới.
Đối chiếu nền, viền, màu chữ, cỡ chữ, bo góc, khoảng cách và vùng bấm ở các trạng thái mặc định, được chọn, nhấn, focus và vô hiệu hóa khi áp dụng. Với nút thao tác, dùng quy tắc chung trong public/buttons.css, kể cả nút tạo động và nút trong popup.

### Phase 7.1–7.2 · Component hiện có
Nút đọc (gợi ý, nghe, phân tích, lựa chọn, bỏ qua, đổi câu, đóng), lựa chọn Recall và nghe mẫu câu dùng button contract/chính sách focus dùng chung; nút đóng reader dùng biến thể icon 44px, tab độ khó và lựa chọn Recall thể hiện selected bằng aria-pressed, giữ font Hán tự. Hàng Ra phố thử chữ trong bài dùng activity-row (không nhận paint/geometry CTA), hiện tổng số câu đã trả lời và số riêng cho Dễ, Trung bình, Khó trong cùng hàng. Từng mức đếm tập câu đủ điều kiện của bài hoặc tập fallback đang dùng trong reader; mức chưa có câu ghi rõ, chỉ tô xanh khi toàn bộ câu thuộc các mức khả dụng đã được trả lời. Ngăn Ra phố thử chữ hiển thị cùng thống kê ba mức trên tập câu toàn chương trình đã mở; dùng caption có sẵn, không tạo kiểu mới. Cập nhật hàng ngay khi đóng, không dựng lại bài hoặc đổi tiến độ game. Giữ đủ câu trong nhóm/lượt dài; đổi biến thể chỉ đưa câu cùng mẫu còn chờ lên trước, chooser Dễ vẫn tối đa ba câu. Không đổi chấm điểm hoặc luật mở bài. Hoạt động trong lượt single/legacy quay về origin và giữ checkpoint. Không thêm biến thể UI mới.

### 22/12/2026 · Hàng Luyện thẻ quên
Thẻ hành động hiện tổng số thẻ đang chờ và tên/số lượng từng loại lỗi bằng caption hiện có; nếu một thẻ có nhiều lỗi thì ghi rõ số lỗi kỹ năng. Meter sáu đoạn ghi rõ nhóm tương thích lớn nhất, không giả làm tổng tiến độ. Ôn bằng game ghi rõ chỉ ôn những thẻ đến hẹn chưa có câu kiểm tra phù hợp. Giữ ba thẻ, nút chung, một primary và layout hiện hữu.

### 22/12/2026 · Tiến độ gom chung thẻ quên
Meter sáu đoạn nay đếm số thẻ quên riêng biệt đã gom, không đếm số lỗi theo kỹ năng hay nhóm tương thích lớn nhất. Khi đủ, CTA ghi số thẻ của một lượt chung; các caption lỗi vẫn là thông tin phân loại, không phải các lượt tách biệt. Giữ layout, button contract và một primary; không thêm component.

### 22/12/2026 · Ôn đến hẹn — tóm tắt trực quan
Giữ thẻ hành động và button contract hiện có; thay từng dòng lỗi bằng chip thống kê chỉ đọc (caption/nền wash, không phải nút). Khi chưa sẵn sàng, hiện meter 6 thẻ và nhãn gom/chờ; khi sẵn sàng, dùng ô thống kê hướng dẫn ôn hiện có để vẽ thứ tự các nhóm game và số bàn thật từ planner. Không hiện bước không có trong lượt, không hiện meter chờ trên nhóm có thể luyện. Kiểm tra trí nhớ tóm tắt hai kết quả nhớ/quên bằng nhãn ngắn; ôn trực tiếp giữ nhãn phân biệt. Một primary; không thay logic, nút, màu ngữ cảnh hoặc dữ liệu.


## Hiển thị trí nhớ (23/12/2026)
Cấp thẻ là khung sưu tầm, trạng thái trí nhớ là nhãn riêng; Nhớ vững chỉ khi mọi kỹ năng áp dụng đều có bằng chứng đủ và còn trong hẹn. Chi tiết trí nhớ đặt cuối thẻ, disclosure mặc định đóng, thanh xác suất chỉ khi đã đo, kèm dạng bằng chứng và hẹn. Ôn âm/ngữ cảnh dùng nút phụ trong Kiểm tra trí nhớ và các component recall/option hiện hành. Không thêm màu cấp mới hay popup riêng.

Trạng thái trí nhớ dùng tag chỉ đọc cùng hình học origin-tag: chưa đánh giá xám, đang ghi nhớ xanh dương, cần củng cố vàng, cần học lại đỏ, nhớ vững xanh lá. Dùng chung ở heading chi tiết thẻ và chú giải Bộ sưu tập; không đổi màu cấp thẻ hoặc dùng màu thay cho nhãn.


### 26/12/2026 · Ôn đến hẹn dùng chung số đếm
Giữ giao diện ba thẻ hành động và component đã duyệt; header ghi số thẻ có thể ôn hôm nay, số đã ôn và số thẻ còn kỹ năng đến hạn dành cho ngày sau. Bộ sưu tập dùng cùng pool; thẻ đang chờ chữa lỗi ghi riêng. Khi không còn lượt thường nhưng còn deadline kỹ năng, ghi Đã hết lượt ôn hôm nay, không báo đã nhớ hết. Ôn bằng game ghi rõ trường hợp cần ráp lại cấu tạo, ưu tiên CTA nếu có lỗi ráp chưa xử lý và chưa có nhóm chữa lỗi sẵn sàng. Bộ thủ lẻ chỉ có CTA kiểm tra lại từ ngày sau nếu đủ điều kiện. Không thêm biến thể UI.


### 27/12/2026 · Hai luồng ôn đến hẹn
Kiểm tra trí nhớ và Luyện thẻ quên. Gom lỗi ráp chưa khắc phục cùng lỗi kiểm tra theo thẻ; dùng cùng chuỗi luyện và giữ lịch từng kỹ năng. Thẻ thiếu câu hỏi không được tính là thẻ quên. Bỏ nút Ôn bằng game riêng. Regression cục bộ: due-daily-coordination, recall-error-batches, recall-skills và srs-recall-screening.


### 27/12/2026 · Kiểm tra âm đọc độc lập
Lượt kiểm tra mặt chữ, chọn pinyin và dùng từ trong ngữ cảnh giữ kết quả riêng. Một kỹ năng bổ sung đã trả lời sẽ nghỉ trong ngày; cùng thẻ chỉ chiếm một suất trong giới hạn ngày. Nút luyện ghi rõ dạng câu hỏi. Kiểm thử cục bộ gồm làm mặt chữ, tải lại, mở câu pinyin cùng thẻ và kiểm đếm một suất.


### 27/12/2026 · Footer popup và kết quả ôn
Popup đọc, Bắt mạch và Hoạt động cuộn phần nội dung riêng. Bỏ qua tách khỏi đáp án. Footer đọc hiển thị Đúng/Sai, lựa chọn sai và đáp án đúng; đã xem lời giải giữ trạng thái không tính điểm. Tổng kết lượt dùng ba số liệu, danh sách thẻ và lịch sử ráp thu gọn. Regression cục bộ: transfer, round-results, context-practice, button-system.

Snackbar thông báo trạng thái hệ thống là thông báo không modal: phần nền/chữ không chặn thao tác học bên dưới, chỉ nút hành động/đóng nhận tương tác. Giữ trạng thái mạng và đồng bộ ở Cài đặt ngay cả khi đóng snackbar. Quân chữ dùng tâm hình học chung cho mặt đang mở và gợi ý, không ép dịch glyph lên 0,1em.


Snackbar phiên bản mới: dùng CTA chính “Cập nhật ngay” cùng button contract và nút đóng hiện có; kích hoạt tải/cập nhật PWA thật và tự mở lại khi an toàn, không chỉ hiện hướng dẫn đóng app. Trong khi cập nhật giữ trạng thái tải/khóa thao tác; lỗi giữ CTA thử lại, chỉ yêu cầu đóng cửa sổ khác nếu thực sự có phiên khác cản kích hoạt. Giữ tiến trình và media đã xác minh. Phân biệt lỗi tài nguyên máy chủ với ngoại tuyến.
