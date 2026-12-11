# Luật từng nền tảng khi đăng qua PostĐaKênh (ghi nhận 11/12/2026)

Nguồn: tài liệu Public API của PostĐaKênh — https://postdakenh.com/docs/api ,
https://postdakenh.com/docs/api/posts/create , https://postdakenh.com/docs/api/platform-posting-limits — cộng kinh nghiệm
đăng thật (đánh dấu "kinh nghiệm"). Nền tảng đổi luật thường xuyên: gặp lỗi lạ thì đọc lại tài liệu gốc.

## Thân bài (`POST /posts`)

| Trường | Ghi chú |
|---|---|
| `type` | `post` (bài thường) hoặc `short` (video ngắn: YouTube Shorts, Facebook Reels, Instagram Reels) |
| `caption` | **không hiện trên kênh** — chỉ là tên bài trong dashboard; viết một câu tóm tắt dễ tìm |
| `media` | mảng `{ "upload_id": ... }` lấy từ `POST /uploads`; mỗi `upload_id` dùng **một lần** |
| `channels[]` | `channel_id` + `options` riêng từng nền tảng + `first_comments` (tối đa 1; chỉ Facebook, Instagram, YouTube, LinkedIn) |
| `schedule` | `{"type":"PUBLISH_NOW"}` hoặc `{"type":"SCHEDULED","scheduled_at":"2026-12-12T13:15:00Z"}` — **giờ UTC**, ở tương lai. Giờ Việt Nam trừ 7 |

## Từng nền tảng

| Nền tảng | Trường chữ | Bẫy hay gặp |
|---|---|---|
| TikTok | `title` (video ≤2.200; ảnh ≤90), `description` (chỉ ảnh, ≤4.000) | `privacy_level` **mặc định `SELF_ONLY`** (chỉ mình bạn xem) — muốn công khai phải gửi `PUBLIC_TO_EVERYONE`. Chế độ ảnh 1–20 ảnh, **chỉ JPEG/WebP, không PNG**. Bài ảnh muốn có nhạc phải gửi `auto_add_music: true`. `post_mode: MEDIA_UPLOAD` gửi vào hộp thư TikTok để bạn tự chọn nhạc và đăng trong app — **video gửi kiểu này không mang theo caption**, phải dán tay. Không có comment đầu |
| YouTube | `title` (bắt buộc, ≤100), `description` (≤5.000), `tags` | `privacy_status` **mặc định `private`** — muốn công khai gửi `public`. Shorts: 1 video ≤3 phút, vuông hoặc dọc. `category_id` mặc định `22` |
| Facebook | `caption` | Reels chỉ nhận video **3–90 giây** (kinh nghiệm + tài liệu): video dài hơn phải `type: post` + `video_format: FEED`. Không trộn ảnh và video; tối đa 10 ảnh. Khoảng 30 Reels/24 giờ qua API |
| Instagram | `caption` (qua API ≤2.000) | Bắt buộc có ảnh/video, không nhận bài chỉ chữ. Tối đa **5 hashtag** mỗi bài (Instagram đổi từ 12/2025). Reels 3 giây–15 phút, ≤300 MB. Khoảng 50 bài/24 giờ |
| Threads | `text` (≤500 **byte UTF-8** — tiếng Việt có dấu tốn 2–3 byte/ký tự), `topic_tag` (≤50, không `.` `&`) | Kinh nghiệm: **bài video kèm `topic_tag` hay đăng lỗi** — bỏ `topic_tag` cho bài video, bài ảnh giữ được. Tài liệu cũng dặn "đăng lỗi thì thử lại không có topic_tag". Không có comment đầu. Ảnh rộng 320–1440 px |
| LinkedIn | `commentary` | Không trộn ảnh và video |
| Telegram | `caption` (≤1.024) | Bài chỉ chữ thì bắt buộc có `caption` |
| Zalo OA | `title` (≤150), `description` (≤300), `author`, `content` (bài ảnh) | OA phải có gói dịch vụ trả phí còn lượt |
| Pinterest | `board_id` (bắt buộc), `title`, `description`, `link` | Lấy `board_id` bằng `GET /channels/:id/boards` |

## Sau khi đăng

- `GET /posts/:id` → `status`: `scheduled` (chưa tới giờ — không phải đang lỗi), `processing`, `published`,
  `partially_published`, `failed`. Chi tiết từng kênh ở `deliveries[].state`: `pending` → `publishing` → `published` / `failed`.
- Kinh nghiệm: bài **ảnh** lên Facebook/Instagram thỉnh thoảng lỗi lẻ trong khi bài video thì không. Luôn kiểm lại sau giờ đăng,
  kênh nào `failed` thì tạo bài mới **chỉ cho kênh đó** — đừng đăng lại kênh đã lên.
- `DELETE /posts/:id` chỉ xoá trên PostĐaKênh, **không gỡ bài trên nền tảng**.

## Hạn mức

- Gói PostĐaKênh có thể giới hạn số bài Meta (Facebook, Instagram, Threads) và comment đầu **theo tháng** (lỗi 402
  `ERR_META_POST_LIMIT_REACHED`). TikTok, YouTube không tính vào lượt này theo kinh nghiệm thực tế. Chia lượt Meta cho bài quan trọng.
- Kho media có dung lượng giới hạn (lỗi 402 `ERR_MEDIA_STORAGE_LIMIT_REACHED`): media của bài **đã đăng xong** xoá được bằng
  `GET /media` + `DELETE /media/:id`; media đang gắn với bài chờ giờ thì không xoá được (409 `ERR_MEDIA_IN_USE`).
- Nền tảng giới hạn theo 24 giờ cuốn chiếu: Facebook Reels 30, Instagram ~50, Threads 250, TikTok ~15. Nhiều bài thì hẹn giờ
  giãn ra thay vì đăng dồn.
- Gọi API quá nhanh → 429 `ERR_RATE_LIMIT_EXCEEDED`: chờ vài giây rồi thử lại.
