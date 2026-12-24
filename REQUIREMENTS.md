# Requirement Specification: Flashkats

> Phiên bản: 0.3
> Ngày: 24/12/2026
> Trạng thái: Đã chốt các quyết định chính (mục 1.2)

## 1. Tổng quan

### 1.1 Mục tiêu
Một ứng dụng flashcard cho phép người dùng **tự tạo và tự trang trí** bộ thẻ học theo ý mình, học bằng phương pháp lặp lại ngắt quãng (spaced repetition), với giao diện **aesthetic, nhí nhảnh, dễ thương** và một **linh vật mèo cam** đồng hành.

### 1.2 Các quyết định đã chốt

| # | Chủ đề | Quyết định |
|---|---|---|
| Q0 | Tên app | **Flashkats** |
| Q1 | Nền tảng | PWA (web app cài lên Màn hình chính iPhone), **dùng cả trên máy tính** |
| Q2 | Nơi deploy | Cloudflare Pages (miễn phí), xem mục 9 |
| Q3 | Ngôn ngữ | Tiếng Việt, English, Deutsch (giao diện và nội dung thẻ) |
| Q4 | Chi phí | **Miễn phí hoàn toàn**: không phí hosting, không phí Apple, không dịch vụ trả phí, không tài nguyên có bản quyền trả phí |
| Q5 | Người dùng | Trước tiên chỉ một người dùng (chủ app), nhưng kiến trúc phải mở rộng được (mục 7) |
| Q6 | Nội dung học | Chủ yếu các môn đại học, kèm ngoại ngữ |
| Q7 | Linh vật | Mèo cam vằn tên **Cami**, bộ hình gốc nằm trong `assets/mascot/` |
| Q8 | Bảng màu | Tông pastel là chính; người dùng **đổi được** theme và tự chọn màu |
| Q9 | Đồng bộ | iPhone và máy tính phải đồng bộ với nhau, nên đưa lên giai đoạn 2 (mục 7.3) |

### 1.3 Đối tượng người dùng
- **Giai đoạn hiện tại:** một sinh viên đại học (chủ app), học nhiều môn chuyên ngành và ngoại ngữ.
- **Sau này (có thể):** bạn bè, sinh viên khác.

### 1.4 Nền tảng
- **Bắt buộc:** chạy được trên iPhone (iOS 16.4 trở lên) qua Safari, cài lên Màn hình chính.
- **Bắt buộc:** chạy tốt trên trình duyệt máy tính (Chrome, Edge, Firefox, Safari), có thể cài như app trên Windows bằng Chrome hoặc Edge.
- **Đi kèm miễn phí:** Android, từ cùng một bản code.
- **Ràng buộc:** không có MacBook, không trả phí Apple Developer.

### 1.5 Tên app
**Flashkats** (flash + cats). Tên giữ nguyên ở cả 3 ngôn ngữ. Viết là "Flashkats", chữ F hoa.

## 2. Phong cách thiết kế

### 2.1 Linh vật: mèo cam

| Yếu tố | Mô tả |
|---|---|
| Ngoại hình | Mèo con cam vằn lông xù, mắt to màu nâu, đeo vòng cổ đỏ có chuông vàng. Phong cách vẽ tay mềm mại. |
| Tệp hình | Ảnh PNG nền trong suốt trong `assets/mascot/` (cạnh dài nhất 640 px). Ảnh gốc ở `assets/mascot/source/`. Cắt và tách nền lại bằng `node tools/cut-mascot.js` (cần `npm install jpeg-js pngjs`, xem đầu tệp). Bộ SVG cũ để ở `assets/mascot/old-svg/`. |
| Tên | **Cami**, giữ nguyên ở cả 3 ngôn ngữ. Người dùng có thể đổi tên (A6). |
| Trạng thái cảm xúc | `kat-main`: ngồi cười (trang chủ, logo). `kat-cheer`: giơ chân vẫy (đang học, xong phiên). `kat-happy`: chơi chuột đồ chơi (huy hiệu, màn hình trống). `kat-surprise`: ngạc nhiên (khi trả lời sai, có lỗi). `kat-comfort`: nằm ngủ ngon (an ủi khi sai nhiều). `kat-sleep`: ôm gối cá (lâu không học, huy hiệu chưa mở). |
| Nơi xuất hiện | Trang chủ, màn hình kết quả, thông báo nhắc học, màn hình trống (chưa có thẻ), màn hình lỗi. |
| Lời thoại | Ngắn, dễ thương, có bản dịch đủ 3 ngôn ngữ. Ví dụ: "Meo! Hôm nay ôn 12 thẻ thôi nè." |

### 2.2 Giao diện

| Yếu tố | Mô tả |
|---|---|
| Màu sắc | **Tông pastel là chính, đổi được.** Theme mặc định "Mèo cam": cam đào và kem. Các theme có sẵn khác: Lavender, Mint, Hồng đào, Baby blue, Vàng bơ. Người dùng cũng tự chọn màu (P2). Nền màu kem hoặc màu rất nhạt thay cho trắng tinh. Mèo cam giữ màu cam ở mọi theme. |
| Hình khối | Bo góc lớn, viền mềm, bóng đổ nhẹ, cảm giác "phồng" như kẹo dẻo. |
| Font chữ | Font tròn, mềm, miễn phí (giấy phép SIL Open Font License), ví dụ Nunito hoặc Quicksand. **Phải hiển thị đúng tiếng Việt có dấu và chữ Đức (ä, ö, ü, ß).** |
| Hiệu ứng | Lật thẻ 3D, confetti hình dấu chân mèo, sticker nảy lên, nút bấm có độ "nhún". |
| Âm thanh | Tiếng "meo", "pop", "ting" nhỏ xinh; có thể tắt. |
| Chế độ tối | Dark mode pastel tối (nâu socola, tím than), mèo cam vẫn nổi bật. |

**Nguyên tắc:** dễ thương nhưng **không rối mắt**. Nội dung thẻ (nhất là công thức) luôn phải dễ đọc nhất.

## 3. Danh sách tính năng

Mức ưu tiên theo MoSCoW:
- **M (Must):** bắt buộc có trong bản đầu tiên (MVP).
- **S (Should):** nên có, làm ngay sau MVP.
- **C (Could):** có thì vui, làm khi có thời gian.
- **W (Won't, lúc này):** chưa làm trong giai đoạn này.

### 3.1 Quản lý bộ thẻ (Deck)

| ID | Tính năng | Ưu tiên |
|---|---|---|
| D1 | Tạo, sửa, xóa, đổi tên bộ thẻ | M |
| D2 | Chọn ảnh bìa, màu, emoji đại diện cho bộ thẻ | M |
| D3 | Sắp xếp theo thư mục nhiều cấp, phù hợp đại học: "Học kỳ 3" > "Giải tích 2" > "Chương 4" | M |
| D4 | Chọn ngôn ngữ cho mặt trước và mặt sau của bộ thẻ (ví dụ: DE → VI) để đọc to và gõ đáp án đúng | M |
| D5 | Ghim bộ thẻ yêu thích lên đầu | S |
| D6 | Tìm kiếm bộ thẻ và thẻ theo từ khóa | S |
| D7 | Nhân bản (duplicate) bộ thẻ | C |
| D8 | Lưu trữ (archive) bộ thẻ của môn đã thi xong | S |

### 3.2 Tạo và chỉnh sửa thẻ (Card)

| ID | Tính năng | Ưu tiên |
|---|---|---|
| C1 | Thẻ có mặt trước và mặt sau, dạng chữ | M |
| C2 | Định dạng chữ: đậm, nghiêng, gạch chân, màu chữ, highlight, danh sách gạch đầu dòng | M |
| C3 | Chèn ảnh vào thẻ (từ thư viện ảnh hoặc chụp mới, ví dụ chụp sơ đồ trong giáo trình) | M |
| C4 | **Công thức toán, lý, hóa** (viết theo cú pháp LaTeX, hiển thị đẹp, xem trước khi lưu) | S |
| C5 | Thêm ghi chú / ví dụ / phiên âm ở mặt sau | S |
| C6 | Gắn tag cho thẻ (ví dụ: #định_nghĩa, #định_lý, #khó) | S |
| C7 | Thêm nhanh nhiều thẻ liên tục (nhấn "Lưu & tạo tiếp") | M |
| C8 | Thẻ điền vào chỗ trống (cloze), ví dụ: "Định luật Ohm: U = {{I · R}}" | S |
| C9 | Đọc to nội dung thẻ (Text to Speech) theo ngôn ngữ của mặt thẻ | S |
| C10 | Đoạn code có tô màu (cho môn lập trình) | C |
| C11 | Che một phần ảnh để đoán (image occlusion), ví dụ sơ đồ giải phẫu, sơ đồ mạch | C |
| C12 | Thẻ đảo chiều: tự tạo thêm thẻ hỏi từ mặt sau sang mặt trước | C |
| C13 | Bảng (table) trong thẻ | C |
| C14 | Ghi âm giọng nói cho thẻ | C |

### 3.3 Trang trí và cá nhân hóa

| ID | Tính năng | Ưu tiên |
|---|---|---|
| P1 | Chọn theme màu pastel có sẵn cho toàn app (ít nhất 4 theme, mặc định "Mèo cam") | M |
| P2 | Tự tạo theme: chọn 1 màu chính và 1 màu phụ, app tự tạo các sắc độ nhạt và đậm. App cảnh báo nếu chữ khó đọc trên màu đã chọn | S |
| P3 | Màu riêng cho từng bộ thẻ, không phụ thuộc theme | M |
| P4 | Chọn "skin" cho thẻ: giấy kẻ ô, giấy note, kẹo ngọt, dấu chân mèo, bảng đen... | M |
| P5 | Dán sticker lên thẻ (kéo, thả, xoay, phóng to) | S |
| P6 | Chọn font chữ cho từng bộ thẻ | S |
| P7 | Tự tải ảnh lên làm nền thẻ | C |
| P8 | "Thay đồ" cho mèo cam: mũ, kính, khăn quàng | C |
| P9 | Bộ sticker theo mùa / lễ (Tết, Giáng sinh, mùa thi) | C |

### 3.4 Học và ôn tập

| ID | Tính năng | Ưu tiên |
|---|---|---|
| S1 | **Chế độ lật thẻ:** chạm để lật, vuốt phải = nhớ, vuốt trái = chưa nhớ | M |
| S2 | **Lặp lại ngắt quãng (SRS):** sau khi lật, chọn "Quên / Khó / Được / Dễ"; app tự tính ngày ôn lại (bắt đầu bằng SM-2, sau nâng lên FSRS) | M |
| S3 | Màn hình "Hôm nay cần ôn": số thẻ đến hạn của mỗi bộ và tổng | M |
| S4 | Trộn thứ tự thẻ, chọn học mặt trước hay mặt sau trước | M |
| S5 | Học không cần mạng (offline) | M |
| S6 | Giới hạn số thẻ mới và số thẻ ôn mỗi ngày (tùy chỉnh) | S |
| S7 | **Chế độ ôn thi:** đặt ngày thi cho một môn, app dàn đều lịch ôn để thuộc hết trước ngày thi | S |
| S8 | **Trắc nghiệm:** chọn 1 trong 4 đáp án, đáp án sai lấy từ thẻ khác trong bộ | S |
| S9 | **Gõ đáp án:** so sánh không phân biệt hoa thường; tùy chọn bỏ qua dấu tiếng Việt và chấp nhận "ae, oe, ue, ss" thay cho "ä, ö, ü, ß" | S |
| S10 | Học riêng thẻ "khó", theo tag, hoặc theo chương | S |
| S11 | **Mini game ghép cặp:** nối mặt trước với mặt sau, tính giờ | C |

### 3.5 Động lực và gamification

| ID | Tính năng | Ưu tiên |
|---|---|---|
| G1 | Chuỗi ngày học liên tục (streak) với biểu tượng dấu chân mèo | M |
| G2 | Confetti và lời khen của mèo cam khi xong một phiên học | M |
| G3 | Mục tiêu học mỗi ngày (ví dụ: 20 thẻ) với thanh tiến độ hình "bát cơm của mèo" đầy dần | S |
| G4 | Huy hiệu / sticker khi đạt mốc (100 thẻ, 7 ngày liên tục, thuộc hết một môn...) | S |
| G5 | "Căn phòng của mèo cam" có thêm đồ trang trí theo số thẻ đã thuộc | C |
| G6 | "Đóng băng streak" để không mất chuỗi khi bận 1 ngày | C |

### 3.6 Thống kê

| ID | Tính năng | Ưu tiên |
|---|---|---|
| T1 | Số thẻ đã học hôm nay, tuần này | M |
| T2 | Lịch nhiệt (heatmap) các ngày đã học, ô màu pastel | S |
| T3 | Tỷ lệ nhớ đúng của từng bộ thẻ / từng môn | S |
| T4 | Phân loại thẻ: Mới / Đang học / Đã thuộc | S |
| T5 | Dự báo số thẻ cần ôn trong 7 ngày tới | C |
| T6 | Tiến độ ôn thi: phần trăm đã thuộc so với ngày thi | C |

### 3.7 Nhắc nhở

| ID | Tính năng | Ưu tiên |
|---|---|---|
| R1 | Thông báo nhắc học hằng ngày vào giờ tự chọn, lời nhắc từ mèo cam | S |
| R2 | Nhắc khi streak sắp bị mất | C |
| R3 | Nhắc khi sắp đến ngày thi mà còn nhiều thẻ chưa thuộc | C |

### 3.8 Nhập, xuất và sao lưu

| ID | Tính năng | Ưu tiên |
|---|---|---|
| I1 | Xuất toàn bộ dữ liệu (kể cả ảnh) ra một file sao lưu | M |
| I2 | Nhập lại từ file sao lưu | M |
| I3 | Nhập thẻ từ file CSV hoặc dán văn bản (mỗi dòng: `mặt trước ; mặt sau`) | S |
| I4 | Xuất / nhập **một bộ thẻ** riêng để chia sẻ cho bạn bè qua file | C |
| I5 | Nhập bộ thẻ từ Anki (.apkg) | W |
| I6 | Đồng bộ tự động giữa iPhone và máy tính (mục 7.3) | S |

### 3.9 Cài đặt

| ID | Tính năng | Ưu tiên |
|---|---|---|
| A1 | Bật / tắt âm thanh, hiệu ứng | M |
| A2 | Ngôn ngữ giao diện: Tiếng Việt, English, Deutsch (mặc định theo ngôn ngữ máy) | M |
| A3 | Sáng / tối / theo hệ thống | S |
| A4 | Chỉnh cỡ chữ | S |
| A5 | Giảm chuyển động | S |
| A6 | Đặt tên cho mèo cam | C |

### 3.10 Dùng trên máy tính

Máy tính thường dùng để **soạn thẻ nhiều**; iPhone thường dùng để **ôn mỗi ngày**.

| ID | Tính năng | Ưu tiên |
|---|---|---|
| W1 | Bố cục tự đổi theo màn hình: thanh tab dưới cùng trên điện thoại, thanh bên trái trên máy tính | M |
| W2 | Phím tắt khi học: Space để lật thẻ, phím 1 đến 4 để chọn mức nhớ, mũi tên để chuyển thẻ | M |
| W3 | Phím tắt khi soạn: Ctrl+Enter để lưu và tạo thẻ tiếp, Ctrl+B / Ctrl+I để in đậm / nghiêng | S |
| W4 | Dán ảnh trực tiếp (Ctrl+V), ví dụ ảnh chụp màn hình slide bài giảng | S |
| W5 | Kéo thả ảnh hoặc file CSV vào app | S |
| W6 | Trình soạn thẻ dạng bảng: sửa nhanh nhiều thẻ cùng lúc như bảng tính | C |
| W7 | Cài như app trên Windows (Chrome / Edge: "Cài đặt Flashkats") | M |

## 4. Đa ngôn ngữ (Tiếng Việt, English, Deutsch)

### 4.1 Giao diện
- Mọi chữ trên giao diện (nút, thông báo, lời thoại của mèo cam) phải có đủ 3 bản dịch. **Không viết chữ cứng trong code.**
- Đổi ngôn ngữ trong Cài đặt có hiệu lực ngay, không cần tải lại app.
- Định dạng ngày, giờ và số theo ngôn ngữ đang chọn (ví dụ: 24/12/2026 cho VI và DE, 12/24/2026 cho EN-US).
- Thiết kế giao diện chừa chỗ cho chữ dài: tiếng Đức thường dài hơn tiếng Anh khoảng 30%.
- Thêm ngôn ngữ thứ 4 sau này chỉ cần thêm một file bản dịch.

### 4.2 Nội dung thẻ
- Mỗi bộ thẻ có ngôn ngữ riêng cho mặt trước và mặt sau (D4), độc lập với ngôn ngữ giao diện.
- Đọc to (C9) dùng đúng giọng của ngôn ngữ đó.
- Tìm kiếm không phân biệt dấu: gõ "giai tich" tìm ra "Giải tích", gõ "uber" tìm ra "über", gõ "strasse" tìm ra "Straße".
- Gõ đáp án (S9) có các tùy chọn tương tự.

### 4.3 Riêng cho học tiếng Đức (Could)
- Gợi ý tô màu theo giống của danh từ: der (xanh), die (hồng), das (vàng).
- Trường thêm cho danh từ: giống, số nhiều.

## 5. Màn hình chính

1. **Trang chủ:** mèo cam chào, streak, số thẻ cần ôn hôm nay, các môn sắp thi, nút "Học ngay".
2. **Thư viện:** thư mục học kỳ và môn học, mỗi bộ thẻ có bìa và màu riêng.
3. **Chi tiết bộ thẻ:** danh sách thẻ, nút thêm thẻ, nút chọn chế độ học.
4. **Trình soạn thẻ:** sửa mặt trước, mặt sau, chèn ảnh / công thức, chọn skin, dán sticker.
5. **Màn hình học:** thẻ lớn ở giữa, thanh tiến độ, các nút đánh giá.
6. **Kết quả phiên học:** confetti, số thẻ đúng / sai, mèo cam khen.
7. **Thống kê:** heatmap, biểu đồ, huy hiệu.
8. **Cài đặt.**

Điều hướng bằng thanh tab dưới cùng: Trang chủ, Thư viện, Thống kê, Cài đặt.

## 6. User Stories tiêu biểu

- Là sinh viên, mình muốn **chia thẻ theo học kỳ, môn và chương** để dễ tìm lại.
- Là sinh viên, mình muốn **viết công thức Giải tích đẹp như trong sách**.
- Là sinh viên, mình muốn **đặt ngày thi** để app tự lên lịch ôn cho kịp.
- Là sinh viên, mình muốn **chụp hình sơ đồ trong giáo trình** rồi biến thành thẻ.
- Là người học tiếng Đức, mình muốn **nghe phát âm chuẩn** và **không bị tính sai khi gõ "ue" thay cho "ü"**.
- Là người dùng, mình muốn **mở app là biết hôm nay cần ôn bao nhiêu thẻ**.
- Là người dùng, mình muốn **học trên xe buýt không cần mạng** và **không bao giờ mất dữ liệu**.

## 7. Khả năng mở rộng (Extensibility)

App bắt đầu cho một người, nhưng phải được thiết kế để sau này thêm tính năng mà **không phải viết lại**.

### 7.1 Yêu cầu về dữ liệu
| Mã | Yêu cầu | Lý do |
|---|---|---|
| E1 | Mỗi bộ thẻ, thẻ, ảnh, lượt ôn có **mã định danh duy nhất toàn cầu** (UUID), không dùng số tự tăng | Gộp dữ liệu từ nhiều máy hoặc nhiều người mà không trùng |
| E2 | Mỗi bản ghi lưu **thời điểm tạo và thời điểm sửa cuối** | Cần cho đồng bộ sau này |
| E3 | Xóa là **"xóa mềm"** (đánh dấu đã xóa), dọn dẹp sau | Đồng bộ biết được cái gì đã bị xóa; có thể khôi phục từ thùng rác |
| E4 | Dữ liệu có **số phiên bản cấu trúc** và cơ chế nâng cấp tự động | Thêm trường mới mà không mất dữ liệu cũ |
| E5 | Lưu **lịch sử từng lượt ôn** (thẻ nào, lúc nào, chọn mức nào), không chỉ lưu kết quả cuối | Đổi thuật toán SRS hoặc làm thống kê mới vẫn dùng lại được |
| E6 | Có sẵn trường "chủ sở hữu" cho mỗi bộ thẻ (hiện tại luôn là người dùng trên máy) | Thêm tài khoản sau này dễ dàng |

### 7.2 Yêu cầu về kiến trúc
| Mã | Yêu cầu |
|---|---|
| E7 | Phần lưu trữ dữ liệu được tách riêng sau một lớp giao tiếp chung. Hôm nay lưu trên máy, sau này thêm lưu trên mây mà giao diện không phải sửa. |
| E8 | Thuật toán SRS là một phần thay thế được (SM-2 hôm nay, FSRS sau này). |
| E9 | Mỗi chế độ học (lật thẻ, trắc nghiệm, gõ đáp án, ghép cặp) là một mô-đun độc lập; thêm chế độ mới không ảnh hưởng chế độ cũ. |
| E10 | Mỗi loại thẻ (cơ bản, cloze, che ảnh...) là một mô-đun độc lập. |
| E11 | Theme, skin thẻ, sticker và bản dịch là **dữ liệu** (file cấu hình), không phải code. Thêm theme hay ngôn ngữ mới không cần sửa logic. |
| E12 | Định dạng file sao lưu và file chia sẻ bộ thẻ được ghi tài liệu rõ, có số phiên bản. |

### 7.3 Đồng bộ iPhone và máy tính (vẫn miễn phí)

**Các bước**
1. **MVP: đồng bộ thủ công.** Xuất file từ máy này, nhập vào máy kia (I1, I2).
2. **Giai đoạn 2: đồng bộ tự động (I6).**
3. **Sau này: nhiều người dùng.** Đăng nhập, chia sẻ bộ thẻ qua link, thư viện bộ thẻ chung.

**Phương án đồng bộ tự động đề xuất:** dùng luôn Cloudflare, cùng chỗ với app.
| Phần | Dịch vụ (gói miễn phí) | Vai trò |
|---|---|---|
| Máy chủ nhỏ | Cloudflare Pages Functions | Nhận và gửi thay đổi giữa các máy |
| Cơ sở dữ liệu | Cloudflare D1 | Lưu bộ thẻ, thẻ, lịch sử ôn |
| Ảnh | Cloudflare KV (hoặc D1), ảnh đã nén | Lưu ảnh của thẻ |
| Bảo vệ | Một "mã đồng bộ" bí mật, dài, do chủ app đặt | Chỉ máy nào nhập đúng mã mới đồng bộ được |

Lý do chọn: chung một tài khoản Cloudflare, không cần thẻ thanh toán, giới hạn gói miễn phí dư dùng cho một người. **Không dùng Cloudflare R2**, vì R2 đòi thêm thẻ thanh toán dù dùng miễn phí. Supabase là phương án dự phòng (lưu ý: gói miễn phí tạm dừng dự án nếu không dùng trong 1 tuần). Kiểm tra lại giới hạn các gói miễn phí khi bắt đầu làm.

**Quy tắc đồng bộ**
| Mã | Quy tắc |
|---|---|
| Y1 | **Ưu tiên offline:** mỗi máy luôn có bản dữ liệu đầy đủ của riêng mình. Đồng bộ chạy ngầm khi có mạng, không bao giờ chặn việc học. |
| Y2 | Chỉ gửi những gì thay đổi từ lần đồng bộ trước (dựa vào thời điểm sửa, E2). |
| Y3 | Hai máy cùng sửa một thẻ: giữ bản sửa sau cùng. |
| Y4 | Lịch sử ôn (E5) chỉ được thêm, không bị sửa, nên gộp từ nhiều máy không bao giờ xung đột. |
| Y5 | Xóa trên một máy thì máy kia cũng xóa (nhờ xóa mềm, E3). |
| Y6 | Có biểu tượng nhỏ cho biết trạng thái: đã đồng bộ / đang đồng bộ / đang offline. |
| Y7 | Đồng bộ là tùy chọn. Tắt đồng bộ thì app vẫn chạy đầy đủ như trước. |
| Y8 | Thêm đăng nhập thật cho nhiều người sau này chỉ thay phần "Bảo vệ", không đổi quy tắc đồng bộ (E6, E7). |

## 8. Yêu cầu phi chức năng

| Mã | Yêu cầu |
|---|---|
| N1 | **Hiệu năng:** mở app dưới 2 giây; lật thẻ mượt 60 khung hình/giây. |
| N2 | **Offline:** mọi tính năng học và soạn thẻ chạy được khi không có mạng. |
| N3 | **Lưu trữ:** dữ liệu lưu trên máy; chịu được ít nhất 5.000 thẻ có ảnh. Ảnh được nén khi lưu. |
| N4 | **An toàn dữ liệu:** xin quyền lưu trữ bền vững; nhắc sao lưu mỗi tuần. |
| N5 | **Giao diện:** tối ưu cho iPhone màn hình dọc (tôn trọng "tai thỏ" và thanh Home) **và** cho máy tính màn hình rộng (mục 3.10). |
| N6 | **Tiếp cận:** độ tương phản chữ đủ đọc trên nền pastel; hỗ trợ cỡ chữ lớn; có chế độ giảm chuyển động. |
| N7 | **Đa ngôn ngữ:** xem mục 4. |
| N8 | **Quyền riêng tư:** không thu thập dữ liệu, không quảng cáo, không cần đăng nhập. Khi bật đồng bộ, dữ liệu chỉ nằm trong tài khoản Cloudflare của chủ app. |
| N9 | **Miễn phí hoàn toàn:** mọi thư viện, font, icon, âm thanh, sticker dùng giấy phép miễn phí (MIT, SIL OFL, CC0...). Không dùng dịch vụ trả phí. Không có tính năng AI tốn phí. |
| N10 | **Bảo trì:** code đặt trên GitHub (miễn phí); mỗi lần đẩy code lên thì app tự deploy. |

## 9. Triển khai (Deploy)

### 9.1 Chọn Cloudflare Pages
| Tiêu chí | Cloudflare Pages | GitHub Pages | Vercel / Netlify |
|---|---|---|---|
| Giá | Miễn phí | Miễn phí | Miễn phí (gói cá nhân) |
| Băng thông | Không giới hạn | Giới hạn mềm 100 GB/tháng | Có giới hạn |
| HTTPS (bắt buộc cho PWA) | Có sẵn | Có sẵn | Có sẵn |
| Tự deploy khi đẩy code lên GitHub | Có | Có (cần cấu hình) | Có |
| Link xem thử cho từng thay đổi | Có | Không | Có |
| Hỗ trợ app một trang (SPA) | Tốt | Phải dùng mẹo | Tốt |

**Kết luận:** dùng **Cloudflare Pages**. Phương án dự phòng là GitHub Pages.

### 9.2 Quy trình
1. Code nằm trong một repository trên GitHub (có thể để private).
2. Kết nối repository với Cloudflare Pages một lần.
3. Mỗi lần đẩy code lên nhánh chính, app tự build và cập nhật tại địa chỉ `flashkats.pages.dev` (nếu tên này còn trống).
4. Trên iPhone: mở địa chỉ đó bằng **Safari**, chọn **Chia sẻ > Thêm vào Màn hình chính**. Chỉ làm một lần.
5. Trên máy tính: mở địa chỉ đó bằng Chrome hoặc Edge, bấm biểu tượng "Cài đặt" trên thanh địa chỉ.
6. Lần sau mở app, nếu có bản mới thì app hiện thông báo nhỏ "Có bản mới, cập nhật nhé?" do mèo cam báo.

### 9.3 Lưu ý
- Tên miền riêng (ví dụ `flashkats.com`) tốn phí, nên **không dùng**. Địa chỉ `.pages.dev` miễn phí là đủ.
- **Khi chưa bật đồng bộ, dữ liệu thẻ chỉ nằm trên từng máy.** Cloudflare Pages chỉ chứa phần mềm của app.
- Không đổi địa chỉ app sau khi đã dùng: iOS gắn dữ liệu với địa chỉ, đổi địa chỉ là "mất" dữ liệu (phải nhập lại từ file sao lưu).

### 9.4 Hạn chế của PWA trên iOS
| Hạn chế | Cách xử lý |
|---|---|
| Không có trên App Store | Không cần, vì app trước tiên cho một người |
| Không rung khi bấm | Bù bằng âm thanh và hiệu ứng nhún |
| Thông báo chỉ chạy khi đã thêm vào Màn hình chính (iOS 16.4+) | Hướng dẫn bật thông báo lần đầu mở app |
| iOS có thể xóa dữ liệu khi máy rất thiếu dung lượng | Lưu trữ bền vững và nhắc sao lưu (N4) |

## 10. Lộ trình

**Giai đoạn 1: MVP**
Tất cả mục **M**: thư mục học kỳ / môn, thẻ có ảnh và định dạng chữ, lật thẻ, SRS, màn hình ôn hôm nay, 3 ngôn ngữ giao diện, các theme pastel có sẵn, skin thẻ cơ bản, mèo cam, streak, confetti, offline, sao lưu, bố cục máy tính và phím tắt khi học, deploy lên Cloudflare Pages.

**Giai đoạn 2: Học tốt hơn**
Các mục **S**: **đồng bộ tự động iPhone và máy tính**, tự tạo theme, công thức LaTeX, cloze, chế độ ôn thi, trắc nghiệm, gõ đáp án, đọc to, sticker, thống kê, nhắc học, nhập CSV, dán và kéo thả ảnh.

**Giai đoạn 3: Đáng yêu hơn**
Các mục **C**: che ảnh, code, mini game, căn phòng mèo cam, thay đồ cho mèo, sticker theo mùa, chia sẻ bộ thẻ.

**Giai đoạn 4: Mở rộng**
Nhiều người dùng, chia sẻ bộ thẻ qua link (mục 7.3).

## 11. Câu hỏi còn mở

1. Đã chốt Cami theo bộ hình vẽ tay mới (6 tư thế). Còn thiếu tư thế "ăn mừng" và "ôm sách", tạm dùng `kat-cheer` và `kat-happy` thay thế.
2. Wireframe 9 màn hình đã có (https://claude.ai/artifact/L4tJB6Ug6JZW8fGvLYi3dh). Cần góp ý trước khi code.
