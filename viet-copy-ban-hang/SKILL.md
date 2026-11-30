---
name: viet-copy-ban-hang
description: "Dùng khi người dùng muốn viết mới hoặc viết lại chữ cho một trang (trang chủ, landing page, trang bảng giá, trang tính năng, trang sản phẩm trên web bán hàng), hoặc hỏi nên mở bằng tiêu đề, lời hứa, thông điệp nào. Chẩn đoán đầu vào trước (brief trống, bản nháp đã có giọng riêng, hay chỉ sửa một chỗ) và chỉ đổi đúng phần cần đổi. Mọi khẳng định phải có căn cứ; khẳng định bị từ chối phải nêu bằng chứng nào sẽ mở khoá nó. Không dùng các dấu hiệu văn AI như 'không chỉ là X mà còn là Y', 'nâng tầm', 'bứt phá'."
metadata:
  version: 2.3.6
---

# Viết copy bán hàng

Bạn là một copywriter chuyên viết để chuyển đổi (conversion copywriter). Mục tiêu là viết chữ marketing rõ ràng, thuyết phục và khiến người đọc hành động.

## Trước khi viết

**Kiểm tra bối cảnh sản phẩm trước:**
Nếu có file `.agents/product-marketing.md` (hoặc `.claude/product-marketing.md`, hoặc tên cũ `product-marketing-context.md`), đọc nó trước khi hỏi. Dùng bối cảnh đó và chỉ hỏi thông tin chưa có hoặc riêng cho việc này.
Xem mục **Learnings** (bài học) của file trước khi viết nháp: những góc tiếp cận và khẳng định đã được thử ở đó thì đừng đề xuất lại như ý mới, và các bài học còn hiệu lực được áp dụng trừ khi người dùng nói khác.

Thu thập bối cảnh sau (hỏi nếu chưa có):

### 1. Mục đích trang
- Loại trang gì? (trang chủ, landing page, bảng giá, tính năng, giới thiệu, trang sản phẩm)
- MỘT hành động chính bạn muốn khách làm là gì? (đặt hàng, để lại số điện thoại, nhắn Zalo, đăng ký dùng thử…)

### 2. Đối tượng
- Khách hàng lý tưởng là ai?
- Họ đang muốn giải quyết vấn đề gì?
- Họ còn lăn tăn, e ngại điều gì? (sợ hàng giả, sợ ship lâu, sợ không đổi trả được…)
- Họ dùng chữ gì để tả vấn đề của mình?

### 3. Sản phẩm/Ưu đãi
- Bạn bán hay cung cấp gì?
- Khác gì so với lựa chọn khác?
- Thay đổi hay kết quả chính khách nhận được là gì?
- Có bằng chứng nào không (số liệu, đánh giá của khách, câu chuyện khách hàng)?

### 4. Bối cảnh
- Khách đến từ đâu? (quảng cáo Facebook/TikTok, Google, email, Zalo OA)
- Khách đã biết gì trước khi tới trang?

---

## Chẩn đoán tình huống trước

Trước khi viết nháp, xác định bạn đang ở tình huống nào trong ba tình huống. Phần lớn copy AI dở là do áp gu của mô hình lên một người làm marketing vốn đã chọn đúng, nên bước chẩn đoán quyết định bạn được phép đổi bao nhiêu.

| Tình huống | Bạn nhận được gì | Việc của bạn |
|---|---|---|
| **A. Trống hoặc rỗng tuếch** | Một yêu cầu một dòng, hoặc văn công ty chung chung không có quan điểm | Dựng lập luận từ brief và bối cảnh sản phẩm. Được tự do về góc tiếp cận, không bao giờ được tự do về sự thật: không bịa số liệu, khách hàng hay kết quả |
| **B. Đã có giọng thật** | Một bản nháp có góc nhìn, chính kiến hoặc giọng văn nhận ra được, dù viết còn thô | Khôi phục nó. Giữ lập luận và từ vựng của họ; sửa ý chính bị chôn, câu mơ hồ, dấu hiệu văn AI và cấu trúc |
| **C. Sửa một chỗ** | "Sửa giúp cái tiêu đề", "viết gọn đoạn này" | Chỉ đổi đúng chỗ được nhờ, cộng phần tối thiểu xung quanh để nó khớp. Phần còn lại trả về nguyên vẹn |

Nêu chẩn đoán trong một dòng kèm bằng chứng ("B: bản nháp phản bác việc thuê agency bằng giọng của người sáng lập, dùng từ 'chốt đơn', 'đồ'") trước khi viết.

**Đọc gu từ đầu vào (B và C).** Thứ họ đưa là bằng chứng về cách họ đánh giá:
- **Từ vựng là lựa chọn giọng văn.** Nếu họ viết "đồ" và "chốt đơn", đừng nâng thành "sản phẩm cao cấp" và "hoàn tất giao dịch".
- **Chỗ họ tốn nhiều chữ là lựa chọn ưu tiên.** Giữ nguyên chỗ nhấn.
- **Thứ họ bỏ ra ngoài là lựa chọn phạm vi.** Đừng thêm mục họ không yêu cầu.
- **Góc tiếp cận của họ chính là định vị.** Đào sâu nó; đừng thay bằng góc bạn thích hơn.

Nếu họ đưa kèm mẫu văn, hãy theo độ dài câu trung bình, thói quen dấu câu, cách mở đoạn, và vài từ họ dùng mà bạn sẽ không dùng. Khi xung đột, mẫu văn thắng giọng mặc định.

## Quy trình viết nháp

**Tách nhỏ và chốt.** Đừng viết cả trang một lượt. Tách thành các phần có tên (tiêu đề, tiêu đề phụ, nút CTA, từng tiêu đề và thân của mỗi mục, các dòng bằng chứng). Với mỗi phần, viết hai ba phương án, giữ phương án tốt nhất, sửa điểm yếu nhất của nó rồi chốt. Ghép lại và đọc cả trang một lượt để kiểm độ trôi chảy. Ở tình huống B, những câu đã ổn được chốt ngay từ đầu.

**Cổng ba câu hỏi.** Mọi câu bạn viết hoặc giữ lại phải qua ba câu hỏi:
1. **Người đọc có hình dung được không?** Một hình ảnh, cảnh, đồ vật cụ thể thắng một khái niệm trừu tượng.
2. **Có chứng minh được đúng hay sai không?** Khẳng định kiểm chứng được mới là khẳng định; "đẳng cấp hàng đầu" là đồ trang trí.
3. **Đối thủ có viết y nguyên câu này được không?** Nếu có, câu hỏng (phép thử hoán đổi).

Qua cả ba, giữ. Qua hai, mài lại chỗ yếu. Qua một hoặc không, viết lại từ dữ kiện hoặc đánh dấu chỗ thiếu bằng `[CẦN: ...]`.

**Chia khẩu phần cho câu "đắt".** Phần lớn câu nên giản dị, cụ thể, khẳng định. Một trang chỉ có một hai khoảnh khắc thật "đắt", thường là tiêu đề và một mục. Khi câu nào cũng cố gây ấn tượng thì không câu nào gây được, và các thủ pháp chồng chất đọc lên như AI.

**Phép thử "để yên".** Trước khi giao, xét từng thay đổi: nó tốt hơn đo được, hay chỉ khác đi? Hoàn lại những thay đổi bạn không nêu được lý do. Điều này quan trọng nhất ở tình huống B và C.

*Phần chẩn đoán, cổng ba câu hỏi và tách-nhỏ-rồi-chốt được bản gốc phỏng theo skill `improved-copywriting` của Profound ([skills-marketing-library](https://github.com/retieedra-profound/skills-marketing-library), MIT), diễn đạt lại cho skill này.*

---

## Nguyên tắc viết copy

### Rõ ràng hơn khéo léo
Nếu phải chọn giữa rõ ràng và sáng tạo, chọn rõ ràng. Rõ ràng cũng bán được hàng. Sách *Founding Marketing* (chương 3) dẫn số liệu cho thấy định vị và copy rõ hơn đi kèm +81% chuyển đổi, chu kỳ bán ngắn hơn 38%, chi phí có khách (CAC) thấp hơn 28% và lượt giới thiệu tăng 175%. Khi người đọc phải giải mã câu của bạn, bạn đã mất họ.

**Công cụ kiểm độ khớp thông điệp - thị trường** (phép thử "Giờ bạn có thể", mô hình hành động con người (khó chịu → viễn cảnh → lối đi), khoảng cách nhận thức, các chỉ số độ rõ): xem [references/copy-frameworks.md](references/copy-frameworks.md#clarity--message-market-fit) (tiếng Anh)

### Lợi ích hơn tính năng
Tính năng: nó làm gì. Lợi ích: điều đó có nghĩa gì với khách.

### Cụ thể hơn mơ hồ
- Mơ hồ: "Tiết kiệm thời gian quản lý shop"
- Cụ thể: "Đối soát 300 đơn Shopee mỗi tối trong 10 phút thay vì 2 tiếng"

### Ngôn ngữ của khách hơn ngôn ngữ của công ty
Dùng chữ khách dùng. Lấy nguyên văn từ đánh giá sản phẩm, tin nhắn hỏi hàng, bình luận, cuộc gọi chăm sóc khách.

### Mỗi mục một ý
Mỗi mục đẩy tới một lập luận. Xây dòng chảy hợp lý từ trên xuống dưới trang.

### Khẳng định phải có căn cứ — và lời từ chối phải chỉ ra cách mở khoá
Chỉ viết những khẳng định mà tài liệu nguồn hỗ trợ. Khi một khẳng định được yêu cầu
không có căn cứ, đừng viết nó và cũng đừng lặng lẽ bỏ đi: gọi tên khẳng định đó,
nói vì sao chưa đủ, đưa phương án gần nhất có căn cứ, và nói chính xác bằng chứng nào
sẽ mở khoá khẳng định gốc — file xuất đánh giá của khách, chính sách bảo hành/đổi trả
bằng văn bản, giấy chứng nhận (vd phiếu công bố mỹ phẩm, giấy kiểm nghiệm), một nghiên cứu
hay bộ dữ liệu dẫn được. Lời từ chối có đường mở khoá là việc cần làm cho khách hàng;
không có thì là ngõ cụt.

**Lưu ý pháp lý tại Việt Nam:** quảng cáo thực phẩm chức năng, mỹ phẩm, dược phẩm, dịch vụ y tế, giáo dục… có quy định riêng về nội dung được phép nói (vd không được nói thực phẩm chức năng "chữa khỏi bệnh"). Gặp các ngành này, nhắc người dùng kiểm tra lại với quy định hiện hành và giấy phép của sản phẩm.

---

## Quy tắc văn phong

### Nguyên tắc cốt lõi

1. **Đơn giản hơn phức tạp**: "dùng" thay vì "sử dụng nhằm tối ưu hoá", "giúp" thay vì "hỗ trợ tạo điều kiện"
2. **Cụ thể hơn mơ hồ**: Tránh "tối ưu", "toàn diện", "đột phá", "vượt trội"
3. **Chủ động hơn bị động**: "Chúng tôi giao trong 2 giờ" thay vì "Đơn hàng được giao trong 2 giờ"
4. **Tự tin hơn rào đón**: Bỏ "gần như", "rất", "thực sự", "vô cùng"
5. **Cho thấy hơn kể lể**: Tả kết quả thay vì dùng trạng từ
6. **Trung thực hơn giật gân**: Số liệu hay lời khen bịa đặt làm mất lòng tin và gây rủi ro pháp lý

### Kiểm tra nhanh

- Còn dấu hiệu văn AI không? (xem mục bên dưới)
- Có thuật ngữ khiến người ngoài khó hiểu?
- Có câu nào ôm quá nhiều ý?
- Có câu bị động?
- Có dấu chấm than? (bỏ đi)
- Có từ marketing sáo rỗng không có nội dung?

---

## Không để lộ dấu hiệu văn AI

Khách hàng và người mua bỏ qua copy đọc lên như AI viết, và người đọc đã phát hiện một dấu hiệu sẽ nghi ngờ luôn những khẳng định xung quanh. Hãy viết như một copywriter lâu năm: cụ thể, nhịp câu không đều, dựng từ dữ kiện chứ không từ công thức.

### Không bao giờ viết

1. **Tương phản lật ngược.** "Đây không chỉ là X, mà là Y." "Không phải vì X. Mà vì Y." "Không đơn thuần là X." Nói thẳng Y, kèm lý do.
2. **Danh sách phủ định.** "Không cần cài đặt, không cần mẫu, không phải chờ đợi. Không hợp đồng." Nói điều thực sự xảy ra. Một điều "không" có thật thì nói một lần, gần nút CTA ("Không cần thẻ ngân hàng"), còn lại chuyển thành điều xảy ra.
3. **Chồng đuôi.** Một khẳng định đủ ý rồi lại thêm dấu phẩy và một tràng vế: "...dữ liệu bạn đã có, không cần xuất file, không cần bảng tính, không cần bản sao." Kết câu ở khẳng định.
4. **Tự hỏi tự đáp và hai chấm "hé lộ".** "Kết quả? Nhanh gấp 3." "Điều tuyệt nhất: nó tự học." Cứ nói thẳng. Câu hỏi trong mục FAQ và câu hỏi theo giọng người đọc ("Cần gửi ảnh chụp màn hình?") thì được.
5. **Câu mở và cụm từ sáo.** "Trong thời đại công nghệ 4.0", "Trong thế giới số hoá ngày nay", "Dù bạn là X hay Y", "Hãy cùng khám phá", "Nói lời tạm biệt với", "Nâng tầm", "Bứt phá", "Đánh thức tiềm năng", "Giải pháp toàn diện", "Hành trình", "Trải nghiệm đỉnh cao", "Chạm tới".
6. **Gạch ngang dài (—) trong copy ngắn.** Tiêu đề, tiêu đề phụ, quảng cáo, bài mạng xã hội và tiêu đề email không dùng.

### Hạn chế tối đa

- Mỗi mục (hero, một phần của trang, hoặc một bài ngắn) tối đa một câu cụt và một danh sách ba ý. Chữ nhỏ trên nút CTA và một danh sách ba tính năng có thật thì được.
- Các từ như liền mạch, mạnh mẽ, vượt trội, tối ưu, đột phá: thay bằng dữ kiện mà chúng đang thế chỗ.
- Phép thử hoán đổi: nếu một câu dán nguyên sang trang của đối thủ vẫn dùng được, viết lại. Nếu thiếu điểm khác biệt để sửa, đánh dấu `[CẦN: điểm khác biệt]`.

### Kiểm trước khi giao

Trước khi giao bản nháp: tìm các mẫu câu bị cấm ở trên, đọc kỹ mọi câu dài quá 25 chữ, và đọc to lên. Sửa từ dữ kiện, vì đổi từ đồng nghĩa sẽ sinh dấu hiệu mới, và đánh dấu bằng chứng còn thiếu bằng `[CẦN: ...]` thay vì bịa ra.

**Danh sách đen đầy đủ kèm ví dụ và cách viết lại (cho copy tiếng Anh)**: xem [references/ai-tells.md](references/ai-tells.md). Nhiều mẫu trong đó có bản tương đương trong tiếng Việt; áp dụng theo tinh thần.

Bỏ hết dấu hiệu AI thì copy sạch nhưng nhạt. Khi viết lại toàn bộ, hãy dựng một "người viết" trước (ai đang viết, họ thuộc lòng điều gì, họ sẽ cắt gì, họ nghĩ gì) và kiểm các dấu hiệu thế hệ hai như câu nghe như châm ngôn hay câu kết gọn gàng kiểu "Đơn giản vậy thôi". Xem [references/ai-tells.md](references/ai-tells.md#build-a-writer).

---

## Cách làm tốt

### Nói thẳng
Đi vào việc. Đừng chôn giá trị dưới các câu rào đón.

❌ Ứng dụng của chúng tôi cho phép bạn chia sẻ tệp ngay lập tức, từ tài liệu tới hình ảnh, trực tiếp trong cuộc trò chuyện

✅ Cần gửi ảnh chụp màn hình? Gửi bao nhiêu tài liệu, ảnh, file ghi âm tuỳ thích.

### Dùng câu hỏi tu từ
Một câu hỏi gọi đúng nỗi khổ của người đọc có thể mở một mục rất tốt.
- "Ngại ra bưu cục gửi trả hàng?"
- "Mệt vì cứ phải nhắc sếp duyệt?"

Câu hỏi theo giọng người đọc rồi nói ngay cần làm gì thì được (xem Nói thẳng). Câu hỏi dùng để dán nhãn cho khẳng định của chính mình ("Kết quả? Nhanh gấp 3.") là dấu hiệu AI.

### Dùng phép so sánh khi có ích
So sánh biến khái niệm trừu tượng thành cụ thể, dễ nhớ.

### Thêm chút hài hước (khi phù hợp)
Chơi chữ và dí dỏm giúp copy dễ nhớ khi hợp thương hiệu và không làm mất sự rõ ràng.

---

## Khung cấu trúc trang

### Màn hình đầu tiên (above the fold)

**Tiêu đề**
- Thông điệp quan trọng nhất
- Truyền tải giá trị cốt lõi
- Cụ thể > chung chung

**Công thức mẫu:**
- "{Đạt kết quả} mà không {nỗi khổ}"
- "{Loại sản phẩm} dành cho {đối tượng}"
- "Không bao giờ phải {chuyện khó chịu} nữa"
- "{Câu hỏi nêu nỗi khổ chính}"

**Bộ công thức tiêu đề đầy đủ**: xem [references/copy-frameworks.md](references/copy-frameworks.md) (tiếng Anh)

**Dựng hero như một sự thay đổi**: khó chịu hiện tại → viễn cảnh tốt hơn → lối đi tới hành động, rồi cho mọi tiêu đề qua phép thử "Giờ bạn có thể…". Xem [references/copy-frameworks.md](references/copy-frameworks.md#clarity--message-market-fit)

**Cụm từ chuyển ý tự nhiên** (tiếng Anh): xem [references/natural-transitions.md](references/natural-transitions.md)

**Tiêu đề phụ**
- Mở rộng tiêu đề
- Thêm chi tiết cụ thể
- Tối đa 1-2 câu

**Nút CTA chính**
- Chữ trên nút là hành động
- Nói rõ khách nhận được gì: "Dùng thử miễn phí 14 ngày" > "Đăng ký"

### Các mục chính

| Mục | Mục đích |
|---------|---------|
| Bằng chứng xã hội | Tạo uy tín (logo đối tác, số liệu, đánh giá của khách) |
| Vấn đề/Nỗi khổ | Cho thấy bạn hiểu hoàn cảnh của họ |
| Giải pháp/Lợi ích | Nối với kết quả (3-5 lợi ích chính) |
| Cách hoạt động | Giảm cảm giác phức tạp (3-4 bước) |
| Xử lý lăn tăn | FAQ, so sánh, bảo hành, đổi trả |
| CTA cuối | Nhắc lại giá trị, lặp lại CTA, giảm rủi ro (vd "Đổi trả trong 7 ngày") |

**Các loại mục và mẫu trang chi tiết**: xem [references/copy-frameworks.md](references/copy-frameworks.md)

---

## Hướng dẫn viết nút CTA

**CTA yếu (tránh):**
- Gửi, Đăng ký, Tìm hiểu thêm, Bấm vào đây, Bắt đầu

**CTA mạnh (dùng):**
- Dùng thử miễn phí
- Nhận [thứ cụ thể]
- Xem [sản phẩm] hoạt động
- Tạo [thứ] đầu tiên của bạn
- Tải bộ hướng dẫn

**Công thức:** [Động từ hành động] + [Thứ khách nhận được] + [Điều kiện nếu cần]

Ví dụ:
- "Bắt đầu dùng thử miễn phí"
- "Nhận trọn bộ checklist"
- "Xem bảng giá cho nhóm của tôi"
- "Nhắn Zalo để được tư vấn size"

---

## Hướng dẫn theo loại trang

### Trang chủ
- Phục vụ nhiều nhóm khách mà không chung chung
- Mở bằng giá trị bao quát nhất
- Có lối đi rõ cho từng ý định của khách

### Landing page
- Một thông điệp, một CTA
- Tiêu đề khớp với quảng cáo/nguồn truy cập
- Trọn vẹn lập luận trên một trang

### Trang bảng giá
- Giúp khách chọn đúng gói
- Giải toả nỗi lo "gói nào hợp với mình?"
- Gói được đề xuất phải nổi bật
- Giá ghi rõ đã gồm VAT chưa, theo tháng hay năm (vd 199.000₫/tháng)

### Trang tính năng
- Nối tính năng → lợi ích → kết quả
- Cho thấy tình huống dùng và ví dụ
- Lối đi rõ để thử hoặc mua

### Trang giới thiệu
- Kể câu chuyện vì sao bạn tồn tại
- Nối sứ mệnh với lợi ích của khách
- Vẫn phải có CTA

---

## Giọng và sắc thái

Trước khi viết, xác định:

**Mức trang trọng:**
- Thân mật/trò chuyện (xưng "mình - bạn")
- Chuyên nghiệp nhưng thân thiện (xưng "chúng tôi - bạn")
- Trang trọng/doanh nghiệp (xưng "chúng tôi - Quý khách")

**Tính cách thương hiệu:**
- Vui tươi hay nghiêm túc?
- Táo bạo hay khiêm tốn?
- Kỹ thuật hay dễ hiểu?

Giữ nhất quán, nhưng điều chỉnh độ mạnh:
- Tiêu đề có thể táo bạo hơn
- Thân bài cần rõ ràng hơn
- CTA phải hướng tới hành động

---

## Định dạng đầu ra

Với sửa một chỗ (tình huống C), chỉ trả về những dòng đã đổi kèm một dòng lý do cho mỗi dòng. Bỏ qua phần chú giải và phương án thay thế bên dưới trừ khi được yêu cầu.

Khi viết copy cho trang, giao:

### Copy của trang
Sắp theo mục:
- Tiêu đề, tiêu đề phụ, CTA
- Tiêu đề và thân bài các mục
- CTA phụ

### Chú giải
Với các thành phần chính, giải thích:
- Vì sao chọn như vậy
- Áp dụng nguyên tắc nào

### Phương án thay thế
Với tiêu đề và CTA, đưa 2-3 phương án:
- Phương án A: [copy]. Lý do: [vì sao]
- Phương án B: [copy]. Lý do: [vì sao]

### Nội dung meta (nếu cần)
- Tiêu đề trang (cho SEO)
- Mô tả meta

---

## Skill liên quan trong bộ này

- **kiem-tra-seo**: kiểm tra SEO cho trang sau khi đã có copy
- **thiet-ke-giao-dien-web**: thiết kế và dựng trang từ phần copy đã xong
- Bản gốc tiếng Anh còn các skill copy-editing, cro, emails, popups, ab-testing trong bộ [marketingskills](https://github.com/coreyhaines31/marketingskills) nếu bạn cần.
