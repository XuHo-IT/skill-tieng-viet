# Từ rủi ro trong hook và cách nói an toàn hơn

> **Chỉ để tham khảo, không phải tư vấn pháp lý.** Danh sách tổng hợp ngày 11/12/2026, luật và chính sách nền tảng có thể
> đã đổi; trước khi chạy quảng cáo hay đăng nội dung ngành có điều kiện, đọc văn bản hiện hành hoặc hỏi người có chuyên môn.

Danh sách để **soát nhanh**. Căn cứ chính: Luật Quảng cáo 2012 và các lần sửa đổi (gồm bản sửa đổi
có hiệu lực từ 01/01/2026), Nghị định 38/2021/NĐ-CP về xử phạt vi phạm hành chính trong lĩnh vực quảng cáo, Nghị định
15/2018/NĐ-CP về an toàn thực phẩm (thực phẩm bảo vệ sức khoẻ), và tiêu chuẩn cộng đồng của TikTok, Meta, YouTube về nội dung
gây hiểu lầm. Chạy quảng cáo trả tiền hoặc ngành có điều kiện (y tế, dược, mỹ phẩm, tài chính, BĐS, giáo dục) thì hỏi người có
chuyên môn pháp lý và đọc văn bản hiện hành trước khi đăng.

Script `scripts/cham_hook.py` đọc danh sách từ ở `scripts/tu-rui-ro.json`; sửa file JSON đó khi muốn thêm từ.

## Chung (mọi ngách)

| Tránh | Vì sao | Nói thay bằng |
|---|---|---|
| "nhất", "số 1", "duy nhất", "tốt nhất", "rẻ nhất" | Luật Quảng cáo cấm dùng các từ này khi không có tài liệu chứng minh | "rẻ hơn {{nơi}} {{số}}đ (giá ngày {{dd/mm}})", "quán mình hay ăn nhất" (ý kiến riêng, không phải quảng cáo) |
| "100%", "cam kết hiệu quả", "đảm bảo" | Hứa kết quả không chứng minh được | nói điều kiện thật: "đổi trả trong 7 ngày nếu {{điều kiện}}" |
| "ai cũng", "99% người không biết" | Số bịa, giật tít | "nhiều bạn hỏi mình", hoặc bỏ |
| "sốc", "chấn động", "không thể tin nổi" | Giật tít, nền tảng có thể hạn chế phân phối | nói thẳng điều bất ngờ: "nồi 300k mà chiên đều hơn nồi 1 triệu" (nếu đã thử thật) |
| "miễn phí" khi có điều kiện | Gây hiểu lầm | "miễn phí khi {{điều kiện}}" |
| So sánh chê đích danh đối thủ | Luật Quảng cáo cấm so sánh hạ thấp | so số liệu đo được, nêu ngày và cách đo |

## Sức khoẻ, thực phẩm bảo vệ sức khoẻ, thuốc

| Tránh | Nói thay bằng |
|---|---|
| "chữa", "trị", "khỏi bệnh", "đặc trị", "thần dược", "thay thế thuốc" | "hỗ trợ {{theo đúng công bố trên nhãn}}", "mình dùng thấy {{cảm nhận}}, mỗi người mỗi khác" |
| "giảm {{số}} kg trong {{số}} ngày" | "thực đơn mình ăn trong {{số}} ngày" (kể, không hứa) |
| "bác sĩ khuyên dùng" khi không có | bỏ; hoặc nêu đúng nguồn chính thức (Bộ Y tế, WHO) cho nhận định chung |
| Thực phẩm bảo vệ sức khoẻ không có câu bắt buộc | khi quảng cáo, kèm "Thực phẩm này không phải là thuốc, không có tác dụng thay thế thuốc chữa bệnh." |

## Mỹ phẩm, spa, làm đẹp

| Tránh | Nói thay bằng |
|---|---|
| "trị mụn", "trị nám", "hết nám vĩnh viễn", "tái tạo da" | "da mình sau {{số}} tuần dùng" (ảnh thật, cùng ánh sáng), "dành cho da {{loại}}" |
| "trắng bật tông sau 1 lần" | "đều màu hơn trong ảnh chụp cùng điều kiện" (nếu đúng) |
| "không đau, không sưng" cho dịch vụ xâm lấn | "quy trình {{tên}} gồm {{bước}}, thời gian hồi phục {{theo chuyên gia}}" |
| Ảnh trước/sau đã chỉnh | dùng ảnh gốc, cùng góc và ánh sáng |

## Tài chính cá nhân, đầu tư

| Tránh | Nói thay bằng |
|---|---|
| "lãi chắc", "lãi cam kết", "không rủi ro", "x2 tài khoản", "thu nhập thụ động 50 triệu/tháng" | "cách mình chia lương {{số}} triệu", "lãi suất tiết kiệm {{ngân hàng}} ngày {{dd/mm}} là {{số}}%" |
| "làm giàu nhanh", "nghỉ việc nhờ {{X}}" | "mình học được gì sau {{thời gian}} {{làm X}}, kể cả lỗ" |
| Mã cổ phiếu/coin "phải mua" | kiến thức chung; ghi "không phải lời khuyên đầu tư" |

## Bất động sản

| Tránh | Nói thay bằng |
|---|---|
| "cam kết sinh lời", "lợi nhuận {{số}}%/năm", "chắc chắn tăng giá" | "giá thuê căn tương tự quanh đây khoảng {{số}} (nguồn, ngày)" |
| "sổ hồng trao tay" khi chưa có | nói đúng tình trạng pháp lý hiện tại |
| "giá rẻ nhất khu vực" | "giá {{số}} triệu/m², căn gần nhất cùng loại đang rao {{số}}" |
| Dùng ảnh phối cảnh như ảnh thật | ghi "ảnh phối cảnh" |

## Giáo dục, khoá học

| Tránh | Nói thay bằng |
|---|---|
| "đảm bảo đỗ", "cam kết đầu ra {{điểm}}" khi không có cam kết bằng văn bản | "học viên khoá trước: {{số}} bạn đạt {{điểm}}" (có thật, có sự đồng ý của học viên) |
| "học 1 tuần nói như người bản xứ" | "sau {{số}} buổi bạn {{làm được việc cụ thể}}" |
| "bằng cấp được công nhận" khi không phải | nói đúng loại chứng nhận |

## Giật tít mà nền tảng hay hạn chế

"bạn sẽ không tin", "xem đến cuối", "đừng lướt qua", "chỉ 1% người biết", hứa một thứ rồi video không có. Thay bằng hứa một điều
cụ thể và trả ngay trong 10–15 giây đầu.
