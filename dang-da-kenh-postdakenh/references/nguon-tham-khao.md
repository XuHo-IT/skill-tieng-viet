# Nguồn tham khảo (khảo sát 11/12/2026)

| Nguồn | Dùng để | Ghi chú |
|---|---|---|
| Tài liệu Public API PostĐaKênh — https://postdakenh.com/docs/api | URL gốc, xác thực `Bearer`, danh sách endpoint, mã trạng thái, mã lỗi | Đọc 11/12/2026 |
| Tạo bài — https://postdakenh.com/docs/api/posts/create | Thân bài, `schedule`, `first_comments`, `options` từng nền tảng, giá trị mặc định | TikTok `SELF_ONLY`, YouTube `private` là mặc định |
| Giới hạn nền tảng — https://postdakenh.com/docs/api/platform-posting-limits | Giới hạn media, giới hạn đăng theo 24 giờ | Reels 3–90 s; TikTok ảnh chỉ JPEG/WebP |
| Skill chính thức của PostĐaKênh cho AI agent — https://postdakenh.com/docs/ai | Agent gọi API bằng curl theo các bước | Không ghi giấy phép, nên MMOwithAI không chép; skill này tự viết, có script kiểm lỗi |
| Các skill/công cụ đăng đa kênh khác, ví dụ Blotato post-writer (https://help.blotato.com/claude-skills/claude-skills/post-writer), skill "social-media-scheduler" trên các thư mục skill | Đăng qua dịch vụ của họ | Tiếng Anh, gắn dịch vụ khác; không kiểm luật nền tảng trước khi đăng |

Điểm skill này làm thêm so với cách gọi API tay:
- Kiểm plan **trước khi** tải media và tạo bài: quyền riêng tư mặc định, Reels quá 90 giây, PNG cho TikTok ảnh, Threads theo
  byte, video Threads kèm `topic_tag`, comment đầu sai nền tảng, giờ đã qua, quá hashtag Instagram.
- Chạy thử là mặc định; đăng thật phải có `--that`, và còn lỗi thì không đăng bài nào.
- Key chỉ từ biến môi trường hoặc file `.env`, không bao giờ in ra.
- Sau giờ đăng kiểm từng kênh và chỉ đăng bù kênh lỗi.

Các bẫy "kinh nghiệm" (video Threads kèm `topic_tag` lỗi, bài ảnh Facebook/Instagram lỗi lẻ, hộp thư TikTok không mang caption,
lượt bài Meta theo tháng, dọn kho media) rút ra từ quy trình MMOwithAI tự đăng bài cho kênh mạng xã hội năm 2026, đã khái quát
cho mọi kênh.
