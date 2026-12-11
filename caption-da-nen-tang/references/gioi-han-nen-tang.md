# Giới hạn caption theo nền tảng

Ghi nhận ngày **11/12/2026**. Nền tảng đổi luật khá thường xuyên: thấy số nào lệch với app thì tin app, rồi sửa bảng này và
`scripts/do_caption.py` (khối `GIOI_HAN` ở đầu file).

| Nền tảng | Phần chữ | Giới hạn cứng | Hashtag | Ghi chú khi viết |
|---|---|---|---|---|
| Facebook (bài, Reels) | caption | 63.206 ký tự | không giới hạn cứng; nên 3–5 | Chỉ khoảng 125 ký tự đầu hiện trước "Xem thêm" (con số hay dùng cho chữ quảng cáo, không phải luật cứng) nên hook phải nằm ở đó |
| Instagram (bài, Reels, carousel) | caption | 2.200 ký tự | **tối đa 5** (Instagram giảm từ 30 xuống 5, công bố 12/2025, áp dụng dần) | Dòng đầu là hook; phần sau bị ẩn sau "thêm" |
| Threads | text | 500 ký tự; **emoji tính bằng số byte UTF-8** | 1 chủ đề (topic tag, không có `.` và `&`) | Viết ngắn 2–4 câu. Script đo kiểu "an toàn": chữ thường tính 1, emoji tính theo byte |
| TikTok (video) | caption | 4.000 ký tự trong app; **2.200** khi đăng qua API/công cụ lên lịch | không giới hạn riêng, tính vào số ký tự | Người xem chỉ thấy 1–2 dòng đầu trên video |
| TikTok (bài ảnh) | tiêu đề + mô tả | tiêu đề 90; mô tả 4.000 | trong mô tả | Tiêu đề ngắn, mô tả mang bản đầy đủ |
| YouTube | tiêu đề | 100 ký tự | — | Nên ≤ 70 ký tự để không bị cắt trên điện thoại; có từ khoá người ta gõ tìm |
| YouTube | mô tả | 5.000 ký tự | 3 hashtag đầu hiện phía trên tiêu đề; quá 60 hashtag thì YouTube bỏ qua toàn bộ | Video dọc ≤ 3 phút là Shorts; thêm `#Shorts` không bắt buộc nhưng vô hại |

## Đếm ký tự tiếng Việt thế nào

- Chữ có dấu như "ệ" thường là **1 ký tự** khi gõ bằng bộ gõ Unicode dựng sẵn (NFC). Văn bản dán từ vài nguồn có thể ở dạng tổ
  hợp (NFD): "ệ" thành 2–3 ký tự. Script chuẩn hoá về NFC trước khi đếm và báo nếu file gốc ở dạng NFD.
- Emoji: 1 emoji có thể là 1–2 đơn vị UTF-16 và 4 byte trở lên (emoji ghép như 👨‍👩‍👧 dài hơn nhiều). Với Threads, script
  cộng số byte của emoji thay vì 1.
- Xuống dòng tính là 1 ký tự.

## Nguồn

- Meta for Developers, Threads API — Publishing (tham số `text`, cách đếm emoji theo byte UTF-8, `topic_tag` không có `.` `&`):
  https://developers.facebook.com/docs/threads/reference/publishing (đọc 11/12/2026)
- Instagram giới hạn 5 hashtag mỗi bài/Reels, tin 19/12/2025: https://www.socialmediatoday.com/news/instagram-implements-new-limits-on-hashtag-use/808309/
  và https://betanews.com/2025/12/19/instagram-puts-a-limit-on-hashtag-usage/
- Bảng giới hạn ký tự các mạng (Buffer): https://support.buffer.com/article/588-character-limits-for-each-social-network
- Bảng giới hạn ký tự (Metricool): https://metricool.com/characters-social-media/
- YouTube Help, chính sách hashtag (3 hashtag đầu hiện trên tiêu đề, quá 60 hashtag thì bỏ qua): https://support.google.com/youtube/answer/6390658
- Tài liệu API PostĐaKênh (TikTok video `title` tối đa 2.200, ảnh tối đa 90, `description` ảnh 4.000; YouTube `title` 100,
  `description` 5.000; Instagram 2.200; Threads 500): https://postdakenh.com/docs/api
