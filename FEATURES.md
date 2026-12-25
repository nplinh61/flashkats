# Flashkats: Kế hoạch tính năng tiếp theo

> Ngày: 24/12/2026
> Các tính năng đã xong (thẻ, SRS, thống kê, đồng bộ Drive, ôn thêm...) nằm trong `REQUIREMENTS.md` và code. File này chỉ liệt kê **việc sắp làm**, xếp từ dễ đến khó.

## Cách đọc

**Độ phức tạp**

| Mức | Ý nghĩa | Thời gian ước tính |
|---|---|---|
| S | Nhỏ, chỉ sửa giao diện hoặc thêm một chút logic | vài giờ |
| M | Vừa, thêm màn hình hoặc bảng dữ liệu mới | 1 đến 2 ngày |
| L | Lớn, nhiều phần ghép lại, cần thiết kế kỹ | 3 đến 7 ngày |
| XL | Rất lớn, có rủi ro kỹ thuật hoặc chi phí | hơn 1 tuần |

**Ràng buộc của dự án:** app phải **miễn phí hoàn toàn** và dữ liệu nằm trên máy của bạn (đồng bộ qua Google Drive của bạn). Mọi tính năng dưới đây đều phải tôn trọng điều này. Chỗ nào có rủi ro về chi phí hoặc dung lượng thì mình ghi rõ.

---

## Tổng quan nhanh

| # | Tính năng | Mức | Phụ thuộc |
|---|---|---|---|
| 1 | Phần thưởng khi đạt mục tiêu ngày | S ✅ | không |
| 2 | Đọc thẻ thành tiếng (TTS) | S ✅ | không |
| 3 | Đồng hồ tập trung Pomodoro | S ✅ | không |
| 4 | Đánh dấu thẻ hay quên (leech) | S ✅ | không |
| 5 | Cami phản ứng theo ngữ cảnh | S ✅ | không |
| 6 | Tạo thẻ nhanh từ văn bản dán vào | M ✅ | không |
| 7 | Thẻ điền chỗ trống (cloze) | M ✅ | không |
| 8 | Công thức toán LaTeX | M ✅ | không |
| 9 | Ảnh trong thẻ (chọn từ thư viện ảnh) | M ✅ | không |
| 10 | Chế độ học: Gõ đáp án | M ✅ | không |
| 11 | Chế độ học: Trắc nghiệm | M ✅ | không |
| 12 | Sticker để sưu tầm | M ✅ | #1 |
| 13 | Chế độ học: Ghép cặp | M ✅ | không |
| 14 | Thử thách hằng ngày | M ✅ | #1 |
| 15 | Thống kê nâng cao | M ✅ | không |
| 16 | Xuất bộ thẻ ra PDF để in | M ✅ | không |
| 17 | Chia sẻ một bộ thẻ cho bạn bè | M ✅ | #9 (nếu có ảnh) |
| 18 | Chế độ học: Thi thử | L ✅ | #10, #11 |
| 19 | Nhắc học và thông báo | L ✅ | không |
| 20 | Chuyển sang thuật toán FSRS | L | không |
| 21 | Mindmap có AI hỗ trợ | XL | #9 (tùy chọn) |
| 22 | Đối kháng với bạn bè | XL | máy chủ (không khuyến khích) |

---

## Mức S: làm nhanh, thấy hiệu quả ngay

### 1. Phần thưởng khi đạt mục tiêu ngày

Khi số thẻ đã ôn trong ngày chạm mục tiêu (cài ở Cài đặt, mặc định 20), Cami ăn mừng.

- Màn ăn mừng ngắn: Cami pose `cheer`, hiệu ứng confetti nhẹ bằng CSS, dòng chữ khen.
- Chỉ hiện **một lần mỗi ngày** (lưu ngày đã nhận thưởng).
- Chạm mốc streak (3, 7, 14, 30 ngày) thì có lời chúc riêng.
- Có thể tắt hiệu ứng trong Cài đặt (cho người nhạy với chuyển động).

Kỹ thuật: dữ liệu đã có sẵn (`reviewsPerDay`, `streakOf`). Chỉ cần thêm một cờ "đã chúc hôm nay" trong settings. Đây cũng là nền cho Sticker (#12).

### 2. Đọc thẻ thành tiếng (TTS)

Một nút loa trên thẻ để nghe nội dung. Rất hữu ích khi học ngoại ngữ (tiếng Đức, Anh).

- Dùng giọng đọc có sẵn của trình duyệt (`speechSynthesis`), **miễn phí**, không cần máy chủ.
- Mỗi bộ thẻ chọn ngôn ngữ đọc cho mặt trước và mặt sau (ví dụ mặt trước tiếng Đức, mặt sau tiếng Việt).
- Tùy chọn tự đọc khi lật thẻ.
- Lưu ý: chất lượng giọng phụ thuộc thiết bị. iPhone thường có giọng tiếng Đức khá tốt. Nếu máy không có giọng của ngôn ngữ đó thì ẩn nút loa.

### 3. Đồng hồ tập trung Pomodoro

Đồng hồ 25 phút học, 5 phút nghỉ. Cami ngủ gật khi nghỉ. Dễ làm và đúng chất dễ thương.

- Nút bắt đầu ở Trang chủ hoặc trong phiên học.
- Hết giờ thì nhắc nhẹ trong app (không cần thông báo đẩy).
- Có thể tính **thời gian học** vào Thống kê sau này.

### 4. Đánh dấu thẻ hay quên (leech)

Thẻ bị quên nhiều lần (ví dụ 4 lần trở lên) được đánh dấu để bạn viết lại cho dễ nhớ hơn.

- Dữ liệu `lapses` của mỗi thẻ đã có sẵn.
- Hiện huy hiệu "Hay quên" trong danh sách thẻ, và bộ lọc "chỉ xem thẻ hay quên".
- Gợi ý sửa thẻ: chia nhỏ, thêm ví dụ, thêm ảnh.

### 5. Cami phản ứng theo ngữ cảnh

Cami đổi tư thế và lời nói theo tình huống, để app có cảm giác "sống".

- Lâu không học thì Cami buồn (pose `comfort`), học đều thì vui (`happy`), buổi tối thì ngủ (`sleep`), vừa lật thẻ khó thì ngạc nhiên (`surprise`).
- Đã có sẵn 6 tư thế, chỉ cần thêm quy tắc chọn tư thế và vài câu thoại (3 ngôn ngữ).
- Giữ lời nói nhẹ nhàng, không trách móc khi bạn nghỉ học.

---

## Mức M: thêm màn hình hoặc dữ liệu mới

### 6. Tạo thẻ nhanh từ văn bản dán vào

Dán ghi chú theo dạng `câu hỏi :: đáp án`, mỗi dòng một thẻ, app tạo hàng loạt.

- Giống nhập CSV nhưng nhanh hơn, ngay trong app, không cần tạo file.
- Có bước xem trước danh sách thẻ sắp tạo, bỏ chọn dòng nào không muốn.
- Dùng lại bộ đọc CSV hiện có (`parseCsv`) và đổi dấu phân tách thành `::`.

### 7. Thẻ điền chỗ trống (cloze)

Viết `Hà Nội là thủ đô của {{Việt Nam}}`. Khi học thì phần trong ngoặc bị che, bạn nhớ lại rồi lật xem.

- Rất mạnh cho kiến thức đại học: định nghĩa, công thức, các bước của một quy trình.
- Một thẻ có thể có nhiều chỗ trống. Có hai cách: một thẻ che hết, hoặc mỗi chỗ trống thành một thẻ riêng (như Anki). **Đề xuất:** bản đầu chỉ che hết một lượt, đơn giản hơn.
- Cần thêm loại thẻ `kind: 'cloze'` vào dữ liệu và cập nhật màn sửa thẻ.
- Khi có chế độ Gõ đáp án (#10), cloze dùng lại được cho phần gõ vào chỗ trống.

### 8. Công thức toán LaTeX

Hiển thị công thức đẹp trong thẻ, cho các môn khoa học.

- Viết `$\int_0^1 x^2\,dx$`, app vẽ thành công thức.
- Dùng thư viện **KaTeX** (miễn phí, nhẹ, chạy offline).
- Xem trước công thức ngay trong màn sửa thẻ.
- Kết hợp được với cloze: che một phần của công thức.
- Lưu ý: thêm khoảng 300 KB vào gói app. Nên tải KaTeX khi cần dùng (lazy load) để app mở vẫn nhanh.

### 9. Ảnh trong thẻ, chọn từ thư viện ảnh

Cho phép gắn ảnh vào mặt trước hoặc mặt sau của thẻ.

- Nút "Thêm ảnh" trong màn sửa thẻ, mở thư viện ảnh trên iPhone (dùng `<input type="file" accept="image/*">`, không cần quyền đặc biệt). Trên máy tính thì chọn file.
- **Thu nhỏ ảnh trước khi lưu** (ví dụ cạnh dài tối đa 1024px, nén JPEG hoặc WebP). Nếu không, ảnh gốc từ điện thoại vài MB sẽ làm đầy bộ nhớ và làm đồng bộ rất chậm.
- Lưu ảnh dạng Blob trong IndexedDB (bảng riêng `images`, thẻ chỉ giữ id ảnh).
- Có thể xóa hoặc thay ảnh. Xóa thẻ thì xóa luôn ảnh.

**Điểm cần quyết định:** đồng bộ ảnh qua Drive.
- Hiện tại đồng bộ là một file JSON duy nhất. Nhét ảnh vào đó sẽ phình rất nhanh.
- Cách đề xuất: mỗi ảnh là một file riêng trong thư mục dữ liệu app trên Drive, JSON chỉ ghi id. Tải ảnh khi cần.
- Bản đầu có thể **chỉ lưu ảnh trên máy**, ảnh chưa sync sang máy khác, rồi làm sync ảnh ở bước sau. Mình khuyên làm theo hướng này để ra tính năng nhanh.

Rủi ro: Safari có thể xóa dữ liệu web nếu lâu không mở. Ảnh càng nhiều càng nên sync lên Drive.

### Các chế độ học khác (đang ghi "Bald verfügbar")

Cả bốn chế độ (#10, #11, #13, #18) dùng chung một khung: chọn bộ thẻ, tạo danh sách câu hỏi, chấm điểm, màn kết quả. Nên làm **khung chung trước**, rồi mỗi chế độ chỉ là một cách hỏi khác nhau.

Quy tắc chung: các chế độ này là **luyện tập thêm**, mặc định không đổi lịch ôn SM-2 (giống chế độ "Ôn thêm" đã làm). Có thể cho phép bật "tính vào lịch ôn" sau.

### 10. Gõ đáp án

Hiện câu hỏi, bạn gõ đáp án, app so khớp.

- So khớp bỏ qua hoa thường, khoảng trắng thừa, dấu câu cuối.
- **Tiếng Đức:** chấp nhận `ue`, `oe`, `ae`, `ss` thay cho `ü`, `ö`, `ä`, `ß` (đã ghi sẵn trong giao diện).
- Gần đúng (sai một ký tự) thì báo "gần đúng" và cho bạn tự quyết đúng hay sai.
- Sai thì hiện đáp án đúng và đưa thẻ vào cuối hàng đợi.

### 11. Trắc nghiệm

Hiện câu hỏi và 4 đáp án, chọn một.

- Đáp án sai lấy từ **các thẻ khác trong cùng bộ**, ưu tiên thẻ có mặt sau giống độ dài hoặc cùng nhãn để khó hơn.
- Cần ít nhất 4 thẻ trong bộ. Ít hơn thì hiện thông báo thân thiện.
- Có thể đảo chiều (hỏi mặt sau, chọn mặt trước).

### 12. Sticker để sưu tầm

Bộ sưu tập sticker dễ thương, mở khóa dần khi học. Ý tưởng này rất hợp với phong cách của app.

- **Cách nhận:** đạt mục tiêu ngày (#1), mốc streak, mốc số thẻ đã thuộc (100, 500...), hoàn thành một bộ thẻ, học vào buổi tối khuya ("Cú đêm" đã có chỗ trong màn Thống kê).
- **Màn "Bộ sưu tập":** lưới sticker, cái chưa có thì hiện bóng mờ kèm gợi ý cách mở khóa. Gợi ý nên rõ để người dùng có mục tiêu.
- **Dùng sticker:** dán lên bìa bộ thẻ để trang trí (nối với tính năng "trang trí" đã có), hoặc chọn làm avatar.
- **Nội dung:** vẽ Cami với nhiều tư thế và đồ vật (mũ, cá, sách, cà phê...). Cần có hình, đây là phần tốn thời gian nhất, không phải code.
- Thay cho "12 huy hiệu" trong danh sách "chưa làm" cũ. Có thể gộp huy hiệu và sticker thành một hệ thống.

Dữ liệu: bảng `stickers` (id đã mở, ngày mở). Cần **đưa vào đồng bộ** để không mất khi đổi máy.

Lưu ý thiết kế: tránh làm người học áp lực. Không phạt khi mất streak, chỉ khuyến khích.

### 13. Ghép cặp

Một lưới 6 đến 8 cặp, chạm ghép mặt trước với mặt sau, tính thời gian.

- Vui và nhanh, hợp với từ vựng.
- Hiệu ứng ghép đúng (ô sáng lên rồi biến mất), ghép sai thì rung nhẹ.
- Điểm cao nhất theo bộ thẻ (để khoe và để có động lực chơi lại).

### 14. Thử thách hằng ngày

Mỗi ngày một thử thách nhỏ, ví dụ "ôn 10 thẻ khó nhất", "không quên thẻ nào trong 15 thẻ".

- Chọn thử thách từ dữ liệu có sẵn (thẻ hay quên, thẻ sắp đến hạn).
- Hoàn thành thì nhận sticker (#12) và Cami ăn mừng (#1).
- Không bắt buộc, bỏ qua thì không bị phạt.

### 15. Thống kê nâng cao

Mở rộng màn Thống kê.

- Giờ học hiệu quả nhất trong ngày (tỉ lệ nhớ theo khung giờ).
- Dự báo số thẻ đến hạn trong 7 ngày tới, để biết trước tuần nào nặng.
- Biểu đồ độ khó của từng bộ thẻ.
- Dữ liệu lịch sử (`logs`) đã có đủ, phần chính là vẽ biểu đồ và tối ưu tốc độ khi lịch sử dài.

### 16. Xuất bộ thẻ ra PDF để in

Cho lúc không dùng điện thoại, hoặc để tặng bạn bè.

- Chọn kiểu in: danh sách hai cột (hỏi, đáp), hoặc thẻ cắt rời (in hai mặt).
- Dùng chức năng in có sẵn của trình duyệt với CSS riêng cho trang in, không cần thư viện nặng.
- Công thức LaTeX (#8) và ảnh (#9) cũng phải in được.

### 17. Chia sẻ một bộ thẻ cho bạn bè

Xuất một bộ thành file hoặc đường link, bạn bè nhập vào app của họ. Không cần tài khoản.

- Là bước đầu cho hướng "nhiều người dùng" mà `REQUIREMENTS.md` đã dự phòng.
- Cách đơn giản nhất: xuất file `.json` của **một bộ thẻ** (khác với sao lưu toàn bộ), bạn bè nhập bằng nút "Nhập bộ thẻ".
- Khi nhập, tạo **id mới** cho bộ thẻ và các thẻ để không đè lên dữ liệu có sẵn. Tiến độ học (lịch ôn) **không** đi kèm, người nhận bắt đầu từ đầu.
- Ảnh (#9) cần đóng gói chung vào file nếu có.
- Về sau có thể dùng link chia sẻ qua Drive, nhưng việc đó cần thêm quyền và phức tạp hơn, chưa cần ngay.

---

## Mức L: nhiều phần ghép lại

### 18. Thi thử

Mô phỏng một bài kiểm tra có giới hạn thời gian.

- Chọn bộ thẻ, số câu, thời gian. Trộn các dạng câu: trắc nghiệm, gõ đáp án.
- Chấm điểm cuối bài, hiện danh sách câu sai để ôn lại.
- Gắn với **ngày thi** của bộ thẻ (đã có): gần ngày thi thì Trang chủ gợi ý làm thi thử.
- Lưu lịch sử điểm để vẽ biểu đồ tiến bộ.

Phụ thuộc: cần Gõ đáp án (#10) và Trắc nghiệm (#11) làm xong trước.

### 19. Nhắc học và thông báo

Nhắc đúng giờ bạn muốn: "Cami nhớ bạn, còn 12 thẻ cần ôn".

- **Rào cản lớn trên iPhone:** thông báo đẩy của PWA chỉ chạy khi app đã **cài ra Màn hình chính** (iOS 16.4 trở lên) và cần có **máy chủ gửi push** để nhắc khi app đóng. App hiện không có máy chủ riêng.
- Hướng đi miễn phí: nhắc ngay trong app khi mở (banner trên Trang chủ), cộng thêm tạo **file lịch `.ics`** hoặc nhắc qua Lịch của iPhone. Không cần máy chủ.
- Thông báo đẩy thật cần dịch vụ ngoài (có thể tốn công, hoặc cần tài khoản mới). Chỉ nên làm nếu bạn thật sự cần.

### 20. Chuyển sang thuật toán FSRS

FSRS dự đoán khả năng nhớ chính xác hơn SM-2, nên thường ít thẻ phải ôn hơn cho cùng mức nhớ.

- Kiến trúc đã tách sẵn `Scheduler`, nên có thể thay thế mà không đụng vào phần còn lại.
- Cần thêm trường dữ liệu cho mỗi thẻ (độ ổn định, độ khó) và **chuyển đổi các thẻ đang có** từ SM-2 sang.
- Cho người dùng chọn thuật toán trong Cài đặt, mặc định vẫn là SM-2 cho đến khi FSRS được kiểm chứng kỹ.
- Cần viết thêm test cho các tình huống lịch ôn, vì sai ở đây ảnh hưởng trực tiếp đến việc học.
- Nên làm sau khi đã học đủ lâu để có dữ liệu thật để kiểm tra.

---

## Mức XL: mục tiêu dài hạn

### 21. Mindmap có AI hỗ trợ

Từ một bộ thẻ có nội dung liên quan, tạo sơ đồ tư duy: khái niệm chính ở giữa, các nhánh là các nhóm kiến thức, mỗi nút gắn với thẻ liên quan.

**Hai phần riêng biệt:**

1. **Vẽ và sửa mindmap (L).** Không cần AI. Có thể kéo thả nút, nối nhánh, gắn thẻ vào nút, thu phóng bằng hai ngón tay trên iPhone. Đây đã là một tính năng lớn.
2. **AI gợi ý cấu trúc (XL).** Đưa nội dung thẻ cho mô hình ngôn ngữ để nhóm thẻ thành chủ đề và đề xuất nhánh.

**Rủi ro lớn nhất: chi phí và riêng tư.** Dự án đặt ra "miễn phí hoàn toàn", nhưng gọi API của các mô hình AI thường tốn tiền. Các hướng:

| Hướng | Ưu | Nhược |
|---|---|---|
| Người dùng tự nhập **API key của chính mình** | Không tốn tiền của dự án, dữ liệu đi thẳng từ trình duyệt | Mỗi lần dùng tốn tiền của bạn (rất ít), phải tự quản lý key |
| Mô hình chạy **ngay trên máy** (WebGPU) | Miễn phí, riêng tư | Tải mô hình vài trăm MB đến vài GB, chậm, iPhone cũ có thể không chạy được |
| Gom nhóm **không dùng AI** (nhãn, từ khóa chung) | Miễn phí, nhanh, chạy offline | Kết quả thô hơn, không "thông minh" |

**Đề xuất:** làm theo từng bước.
1. Mindmap vẽ tay, gắn thẻ vào nút (không AI).
2. Gợi ý gom nhóm bằng nhãn và từ khóa (không AI).
3. Thêm AI bằng API key của bạn, là một tùy chọn bật tắt trong Cài đặt.

Khi bạn nhập key, hãy lưu **chỉ trên máy** và nói rõ cho người dùng biết nội dung thẻ sẽ gửi đi đâu.

### 22. Đối kháng với bạn bè

Hai người cùng làm một bộ câu hỏi và so điểm theo thời gian thực.

- Cần máy chủ thời gian thực, đi ngược với hướng "không có máy chủ" và "miễn phí hoàn toàn".
- **Chưa nên làm.** Nếu muốn có yếu tố thi đua, có thể thay bằng bảng điểm cao tự khoe (ví dụ điểm Ghép cặp) mà không cần máy chủ.

---

## Thứ tự làm đề xuất

1. **Phần thưởng ngày (#1)**, vì nhỏ và tạo niềm vui ngay.
2. **Đọc thẻ thành tiếng (#2)**, **Leech (#4)**, **Pomodoro (#3)**, **Cami phản ứng (#5)**: các việc nhỏ, giá trị rõ.
3. **Tạo thẻ nhanh (#6)**, **Cloze (#7)** và **LaTeX (#8)**: giúp tạo thẻ nhanh hơn và học các môn đại học tốt hơn.
4. **Khung chung cho chế độ học**, rồi **Gõ đáp án (#10)** và **Trắc nghiệm (#11)**.
5. **Ảnh trong thẻ (#9)**, bản lưu trên máy trước.
6. **Sticker (#12)** và **Thử thách hằng ngày (#14)**, khi đã có phần thưởng và nguồn hình.
7. **Ghép cặp (#13)**, **Thống kê nâng cao (#15)**, **Xuất PDF (#16)**, **Chia sẻ bộ thẻ (#17)**, **Thi thử (#18)**.
8. **Sync ảnh**, **nhắc học (#19)**, **FSRS (#20)**, **mindmap (#21)** theo nhu cầu thật sự.
9. **Đối kháng (#22)** để cuối cùng, và chỉ khi có nhu cầu thật.

---

## Việc cần thêm sau này

Các ý đã nảy ra trong lúc dùng thử, chưa làm.

### Giống Anki hơn

- **Bước học (learning steps):** thẻ mới đi qua các lần ôn ngắn trong ngày (ví dụ 1 phút, 10 phút) rồi mới vào lịch ngày. Khi đó mới có số "đang học" màu đỏ như Anki, bên cạnh số mới (xanh dương) và số đến hạn (xanh lá). Hiện app chỉ có hai số.
- **Giới hạn thẻ mới theo từng bộ:** hiện "Thẻ mới mỗi ngày" dùng chung cho mọi bộ. Anki cho đặt riêng từng bộ.
- **FSRS (#20):** làm sau khi có đủ dữ liệu học thật. Cho chọn trong Cài đặt, mặc định vẫn là SM-2.

### Đồng bộ

- **Chưa đồng bộ qua Drive:** ảnh trong thẻ, điểm thi thử, số lần thắng thử thách, và ngày giờ nhắc học. Cần quyết định cách lưu ảnh lớn lên Drive.
- **Google Client ID:** bạn cần tạo trên Google Cloud Console để bật đồng bộ (thêm `https://nplinh61.github.io` và `http://localhost:5173`).

### Đọc thẻ

- Nhận diện ngôn ngữ chỉ đoán theo chữ và từ phổ biến. Từ đơn không dấu (ví dụ "Haus") được đọc bằng tiếng Anh. Cần cách tốt hơn, ví dụ dùng ngôn ngữ của các thẻ khác trong bộ làm gợi ý.
- Giọng dự phòng eSpeak nghe máy móc. Có thể thử thêm giọng khác nếu tìm được nguồn miễn phí và chạy offline.

### Khác

- **Thi thử:** cho sửa lại câu đã trả lời (nút quay lại câu trước), và cho chọn thi theo thẻ khó.
- **Nhắc học:** thông báo đẩy thật cần máy chủ, nên hiện chỉ có banner trong app và file lịch `.ics`.
- **XL:** mindmap có AI hỗ trợ (#21), đối kháng bạn bè (#22).
- **Tài liệu:** REQUIREMENTS.md vẫn còn nhắc Cloudflare Pages và mục đồng bộ cũ, cần cập nhật theo GitHub Pages và Drive.
