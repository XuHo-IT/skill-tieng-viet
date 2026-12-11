# Chạy thử thật (11/12/2026, Windows 11, Python 3.11, ffprobe 8.1)

Đầu vào: `plan-thu.json` gồm 3 bài, hai bài **cố ý sai** để thử phần kiểm; media mẫu tự tạo bằng ffmpeg/Pillow (`video-100s.mp4`,
`video-30s.mp4`, `anh-1.png`, `anh-2.jpg`, `anh-3.jpg`). `channel_id` 101–105 là số ví dụ, không phải kênh thật. Toàn bộ nhật ký
lệnh ở `ket-qua.txt`.

| Lệnh | Kết quả |
|---|---|
| `dang --plan plan-thu.json --bay-gio "2026-12-11 15:30"` (chạy thử) | Bài 1: LỖI Facebook Reels với video 100 s, LỖI Threads video kèm `topic_tag`; CẢNH BÁO TikTok `SELF_ONLY` mặc định, YouTube `private` mặc định. Bài 2: LỖI giờ đã qua, LỖI PNG cho TikTok ảnh, LỖI comment đầu trên Threads; CẢNH BÁO thiếu `auto_add_music`, Instagram 7 hashtag. Bài 3: OK. In payload kèm giờ UTC (20:15 VN → 13:15Z). Mã thoát 1 |
| Cùng lệnh kèm `--that` | Từ chối: "còn 5 lỗi — chưa đăng bài nào", không gọi mạng. Mã thoát 1 |
| `kenh` khi chưa có key | Báo cách đặt `POSTDAKENH_API_KEY` / `--env`. Mã thoát 2 |
| `kenh` với key giả `khoa-gia-de-thu` (gọi API thật) | API trả 401 `INVALID_API_KEY`; script báo tiếng Việt, gợi ý lấy key mới. Mã thoát 2 |
| `dang --plan khong-co.json` | Báo không thấy file. Mã thoát 2 |

**Chưa chạy:** chưa gọi API bằng key thật (`kenh`, `tai-len`, `dang --that`, `trang-thai`) vì lần thử này không dùng tài khoản
của ai. Chủ shop nên chạy một lần với key của mình:

```
python scripts/pdk.py kenh
python scripts/pdk.py dang --plan <plan có 1 bài, giờ hẹn ngày mai, privacy SELF_ONLY> --that
python scripts/pdk.py trang-thai <post_id>
```

rồi xoá bài thử trong app. Phần gọi API theo đúng tài liệu https://postdakenh.com/docs/api/posts/create (đọc 11/12/2026).
