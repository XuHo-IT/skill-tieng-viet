# Chạy thử thật (11/12/2026, Windows 11, Python 3.11)

- `dau-vao.md`: kịch bản video 45 giây (mẹo copy chữ trong ảnh) và yêu cầu của người dùng.
- `caption.md`: caption 6 mục viết theo SKILL.md (bản đầy đủ trước, rồi rút Threads, TikTok, tiêu đề và mô tả YouTube).
- `caption-ban-nhap-loi.md`: một bản nháp cố ý viết sai (nhiều hashtag, emoji, in đậm, Threads quá dài) để xem script bắt lỗi.
- `ket-qua-do.txt`: kết quả `scripts/do_caption.py` của cả hai file. Bản chuẩn: 6/6 OK. Bản nháp lỗi: 2 mục SỬA
  (Instagram 8 hashtag > 5, có emoji, còn `**`; Threads 592/500 khi tính emoji theo byte, 2 hashtag), tiêu đề YouTube 98 ký tự
  được nhắc "dễ bị cắt".

Đã thử thêm: file chữ dạng tổ hợp NFD (script báo và chuẩn hoá NFC), file không tồn tại (mã thoát 2).
