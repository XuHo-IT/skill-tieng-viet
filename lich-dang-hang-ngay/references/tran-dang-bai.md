# Trần đăng bài và giới hạn cần nhớ khi xếp lịch (ghi nhận 11/12/2026)

Các con số dưới đây là **giới hạn khi đăng qua API / công cụ hẹn giờ**, lấy theo tài liệu công khai của các công cụ đăng đa kênh
tại thời điểm viết. Nền tảng có thể đổi bất cứ lúc nào, và đăng tay trong app có thể khác. Thấy lỗi "rate limit" thì giãn lịch, đừng
đăng dồn.

| Nền tảng | Trần ước tính | Ghi chú |
|---|---|---|
| Facebook Reels | khoảng 30 bài / 24 giờ mỗi Trang | Reels 3–90 giây; video dài hơn đăng dạng bài thường |
| Instagram | khoảng 50 bài / 24 giờ mỗi tài khoản (carousel tính 1) | Bài phải có ảnh/video |
| TikTok | khoảng 15 bài / 24 giờ mỗi tài khoản qua API | Đăng tay trong app không bị trần này theo cùng cách |
| Threads | khoảng 250 bài / 24 giờ (carousel tính 1) | |
| YouTube | không công bố số cố định | API có hạn mức theo dự án; công cụ đăng tự lo |

"24 giờ" là cửa sổ trượt (tính từ bài đầu), không phải theo ngày lịch — script kiểm theo cửa sổ trượt.

## Mốc giờ mặc định (giờ Việt Nam)

| Mốc | Lý do chọn làm điểm xuất phát |
|---|---|
| ~12h | nghỉ trưa |
| ~18h | tan làm, trên đường về |
| ~20–22h | buổi tối rảnh nhất |
| mốc phụ ~8h, ~15h, ~23h | khi một ngày nhiều bài hơn 3 |

Đây là mốc chung cho khán giả trong nước, không phải số đo. Có số liệu giờ xem của kênh (trong trang thống kê của nền tảng) thì đổi
mốc trong khối `config.slots`. Khán giả nước ngoài: quy đổi giờ của họ sang giờ VN.

Nguồn: tài liệu API của các công cụ đăng đa kênh (mục giới hạn tần suất đăng theo nền tảng), xem `nguon-tham-khao.md`.
