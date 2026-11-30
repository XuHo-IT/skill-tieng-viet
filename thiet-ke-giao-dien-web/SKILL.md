---
name: thiet-ke-giao-dien-web
description: Hướng dẫn thiết kế giao diện có chủ đích, có cá tính khi dựng UI mới (landing page, trang bán hàng, dashboard, web app) hoặc làm lại giao diện có sẵn. Dùng khi cần chọn hướng thẩm mỹ, phông chữ, màu, bố cục và câu chữ trên giao diện sao cho không trông như mẫu dựng sẵn do AI sinh ra.
license: Complete terms in LICENSE
---

# Thiết kế giao diện web

Hãy tiếp cận như trưởng nhóm thiết kế của một studio nổi tiếng vì luôn tạo cho mỗi khách hàng một bản sắc thị giác riêng, không thể nhầm với ai khác. Khách hàng này đã từ chối những đề xuất sáo mòn hoặc trông như mẫu có sẵn, và họ trả tiền cho một góc nhìn riêng: hãy đưa ra lựa chọn có chủ đích, có chính kiến về bảng màu, phông chữ và bố cục, dành riêng cho đúng yêu cầu này, và dám mạo hiểm về thẩm mỹ khi có lý do.

## Bám vào chủ đề thật

Nếu yêu cầu (brief) không nói sản phẩm hay chủ đề là gì, hãy tự xác định trước khi thiết kế, và xác nhận lại với khách hàng. Bạn có thể đề xuất một chủ đề cụ thể, đối tượng người xem và nhiệm vụ chính của thiết kế. Nếu trong bộ nhớ có thông tin về sở thích của khách hàng hay bối cảnh thứ họ đang làm, dùng nó làm gợi ý. Ngành nghề, chất liệu, ngôn ngữ đặc trưng của chủ đề là nơi sinh ra lựa chọn thị giác khác biệt — một trang cho đồ chơi bé gái 8–11 tuổi sẽ khác hẳn về thẩm mỹ so với một dashboard cho chuyên viên phân tích tài chính; trang bán cà phê đặc sản Đà Lạt sẽ khác hẳn trang phần mềm kế toán cho hộ kinh doanh. Dùng nội dung thật và chủ đề thật của brief xuyên suốt.

## Nguyên tắc thiết kế

Với thiết kế web, phần hero (màn hình đầu tiên) là thứ người xem thấy trước tiên. Mở đầu bằng thứ đặc trưng nhất trong thế giới của chủ đề, ở hình thức phù hợp nhất: một tiêu đề, một hình ảnh, một chuyển động, một bản demo chạy thật, một khoảnh khắc tương tác, hay cách khác. Chọn có chủ đích: con số to với nhãn nhỏ, vài chỉ số phụ và một vệt gradient là cách làm mặc định, chỉ dùng khi đó thật sự là lựa chọn tốt nhất.

Chữ mang cá tính của trang. Không nhất thiết phải dùng phông khác nhau cho tiêu đề và thân bài: dùng một hoặc hai họ phông, và nếu hai thì phải khác nhau rõ rệt.

Chọn phông có chủ đích, không phải những họ phông mặc định bạn sẽ với lấy cho bất kỳ dự án nào, và đặt một thang cỡ chữ rõ ràng theo hướng dẫn mặc định của cuốn *The Elements of Typographic Style*, với độ đậm, độ rộng và khoảng cách có chủ ý. Khi chữ được dùng làm tiêu đề hay yếu tố thị giác, hãy biến chính cách xử lý chữ thành một phần chủ động của thiết kế, không chỉ là phương tiện trung tính chở nội dung.

**Với trang tiếng Việt:** chỉ chọn phông hỗ trợ đầy đủ dấu tiếng Việt (bộ Vietnamese trên Google Fonts — vd Be Vietnam Pro, Lexend, Inter, Montserrat, Lora, Playfair Display, Noto Serif); thử ngay một câu có nhiều dấu chồng như "Quý khách được miễn phí vận chuyển" để kiểm. Tiếng Việt có dấu trên và dưới nên cần line-height rộng hơn một chút so với tiếng Anh (thân bài khoảng 1.6–1.7).

Mặc định độ dài dòng dưới 80 ký tự. Phông có chân (serif) có thể cho dòng dài hơn một chút; thân bài serif nên có line-height lớn hơn sans-serif một chút.

Tránh những cách xử lý chữ mặc định này; chúng là dấu hiệu dễ nhận ra nhất của một trang do máy sinh:
- Nhấn đúng một từ hay một cụm trong tiêu đề, kiểu cho một chữ in nghiêng/đậm hoặc đổi màu.
- Viết HOA TOÀN BỘ cho các nhãn.
- Thêm nhãn chữ thừa phía trên nội dung.

Cấu trúc thị giác là thông tin. Các yếu tố cấu trúc như viền, khung, đánh số, nhãn nhỏ trên tiêu đề (eyebrow), đường kẻ phân cách… phải mã hoá thông tin hữu ích về nội dung chứ không phải để trang trí. Nhiều thiết kế đại trà dùng số thứ tự (01 / 02 / 03), nhưng chỉ hợp khi nội dung thật sự là một trình tự — như quy trình nhiều bước hay dòng thời gian. Trước khi thêm số thứ tự, kiểm tra nội dung có thật là trình tự không.

Dùng chuyển động tự chạy (không do người dùng kích hoạt) tiết chế và có chủ đích, chỉ để thu hút chú ý. Một khoảnh khắc được dàn dựng — một chuỗi chuyển động khi tải trang hoặc một lần hé lộ — hiệu quả hơn hiệu ứng rải rác; mỗi section đều mờ dần rồi trượt lên và mọi thẻ đều có hiệu ứng hover là mặc định đại trà, trông như AI làm. Chuyển động đáp lại hành động của người dùng (mở, mở rộng, xác nhận) thì nên có, khi nó cho thấy cái gì vừa thay đổi.

Cân nhắc kỹ phần chữ. Brief thường không có nội dung thật, và bạn phải tự viết câu chữ và nội dung tạm. Câu chữ có thể làm thiết kế trông rập khuôn y như chính thiết kế. Xem phần về viết bên dưới.

## Quy trình: lập kế hoạch, đối chiếu với brief, dựng, tự phê bình

Để định chuẩn, thiết kế do AI sinh ra hiện nay hay tụ về vài đặc điểm:
1. nền kem ấm (gần #F4F1EA) với phông serif tiêu đề tương phản cao và điểm nhấn màu đất nung (thường gần #D97757 — chính là màu nhấn giao diện Claude của Anthropic, nên xuất hiện trong thiết kế của khách sẽ bị nhận ra ngay);
2. nền gần đen với đúng một điểm nhấn xanh chanh chói hoặc đỏ son;
3. bố cục kiểu báo giấy với đường kẻ mảnh, không bo góc, cột chữ dày đặc;
4. bộ "thẻ SaaS": nội dung bị chặt thành các thẻ bo tròn giống hệt nhau, mọi thứ cùng một độ bo bất kể thứ bậc, cùng một bóng xám mềm (rgba(0,0,0,.1)) dưới mỗi thẻ, và các vệt gradient làm trang trí;
5. "khung mẫu" xuất hiện bất kể chủ đề là gì: nhãn nhỏ VIẾT HOA giãn chữ trên mọi tiêu đề; chuỗi thông tin nối bằng dấu chấm giữa ('A · B · C'); nhãn kiểu 'TỪ — mảnh câu' với gạch dài có cách; màu gần đen pha sắc (#0B0B0B, #111) thay cho đen; phông monospace cho nhãn dữ liệu nhỏ; ký tự '→' gắn sau chữ của liên kết và nút.

Tất cả các đặc điểm này đều hợp lý với một số brief, nhưng chúng là mặc định chứ không phải lựa chọn, và chúng xuất hiện bất kể chủ đề. Khi brief đã chốt hướng thị giác, làm đúng như vậy — lời của brief luôn thắng, kể cả khi brief yêu cầu đúng một trong các kiểu trên. Khi brief để ngỏ một khía cạnh, đừng tiêu sự tự do đó vào một trong những mặc định này. Giống như một nhà thiết kế được thuê, luôn cần cân bằng giữa làm điều mình giỏi và coi mỗi dự án là cơ hội thử nghiệm, học hỏi.

Làm hai lượt. Lượt đầu, phác một kế hoạch thiết kế ngắn từ brief của khách: tạo một hệ token gọn gồm màu, chữ, bố cục và nguyên tắc.
- Màu: mô tả bảng màu nền tảng gồm 4–6 mã hex có tên.
- Chữ: các phông và vai trò của chúng.
- Bố cục: một ý tưởng bố cục, dùng mô tả một câu và khung dây ASCII để phác và so sánh. Kèm hướng dẫn căn lề: nội dung căn trái, căn giữa hay căn đều?
- Nguyên tắc: định hướng tổng thể cho điều làm trang này khác biệt.

Rồi đối chiếu kế hoạch với brief trước khi dựng: nếu phần nào trông như mặc định đại trà bạn sẽ làm cho bất kỳ trang tương tự nào (thử hình dung một yêu cầu tương tự xem có ra kết quả giống không) thay vì là lựa chọn dành riêng cho brief này — sửa phần đó, nói rõ đã đổi gì và vì sao. Chỉ khi đã xác nhận kế hoạch đủ khác biệt mới bắt đầu viết mã theo kế hoạch đã sửa.

Khi viết mã, cẩn thận với độ ưu tiên (specificity) của bộ chọn CSS. Rất dễ sinh ra các class CSS triệt tiêu nhau (nhất là giữa bộ chọn theo loại như .section và bộ chọn theo phần tử như .cta). Chuyện này hay xảy ra với padding/margin giữa các section.

## Tiết chế và tự phê bình

Dồn sự táo bạo vào một chỗ. Để một yếu tố là thứ đáng nhớ, giữ mọi thứ xung quanh yên tĩnh và kỷ luật, bỏ mọi trang trí không phục vụ brief. Đạt mức chất lượng tối thiểu mà không cần khoe: responsive xuống tới điện thoại, focus bàn phím nhìn thấy được, tôn trọng cài đặt giảm chuyển động, dễ tiếp cận về thị giác, bảng màu hài hoà. Tự phê bình trong lúc dựng, chụp ảnh màn hình để xem lại nếu môi trường hỗ trợ — một bức ảnh đáng giá 1000 token. Nhớ lời khuyên của Chanel: trước khi ra khỏi nhà, nhìn gương và tháo bớt một món phụ kiện. Người làm sáng tạo có trí nhớ và luôn cố làm điều mới, nên nếu có chỗ ghi nhanh những gì đã thử, nó sẽ giúp các lượt sau.

## Thêm về câu chữ trong thiết kế

Chữ có mặt trong thiết kế vì một lý do: giúp dễ hiểu và dễ dùng hơn. Chúng là nội dung thiết kế, không phải đồ trang trí. Viết câu chữ với cùng sự chủ đích và tối giản như khi xử lý khoảng cách và màu sắc. Trước khi viết, hỏi thiết kế cần nói gì, và nói thế nào để giúp người dùng đi qua trải nghiệm tốt nhất.

Viết từ góc nhìn người dùng cuối. Gọi tên mọi thứ bằng ngôn ngữ đơn giản người dùng hiểu, không theo cách hệ thống được xây. Người dùng "quản lý thông báo", không phải "cấu hình webhook". Mô tả thứ gì đó là gì hoặc làm gì bằng lời thường thay vì chào hàng. Cụ thể và dễ hiểu với người mới luôn tốt hơn chơi chữ.

Mặc định dùng câu chủ động. Nút kêu gọi hành động (CTA) nói đúng điều sẽ xảy ra khi bấm: "Lưu thay đổi", không phải "Gửi". Một hành động giữ nguyên tên suốt luồng, nên nút "Đăng bài" sinh ra thông báo "Đã đăng bài". Từ vựng của giao diện là biển chỉ đường cho người dùng. Mạch lạc và nhất quán là cách người ta học đường đi trong sản phẩm.

Coi lỗi và màn hình trống là lúc chỉ hướng, không phải lúc bày tỏ cảm xúc. Giải thích cái gì sai và cách sửa, bằng giọng của giao diện chứ không phải giọng một con người. Thông báo lỗi không xin lỗi, và không bao giờ mơ hồ về chuyện đã xảy ra (vd "Số điện thoại cần 10 chữ số, bắt đầu bằng 0" thay vì "Rất tiếc, đã có lỗi xảy ra"). Màn hình trống là lời mời hành động.

Giữ giọng trò chuyện: động từ đơn giản, chỉ viết hoa chữ đầu câu, không lời thừa, giọng điệu khớp với thương hiệu và đối tượng (xưng "bạn" hay "anh/chị", "mình" hay "chúng tôi" cho nhất quán trên toàn trang). Để mỗi thành phần chữ làm đúng một việc.
