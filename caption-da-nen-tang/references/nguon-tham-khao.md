# Nguồn tham khảo (khảo sát 11/12/2026)

Trước khi viết, MMOwithAI xem các skill viết caption đang được chia sẻ, chỉ để học ý; không chép nội dung.

| Skill / công cụ | Làm gì | Điểm yếu thấy được | Skill này làm khác |
|---|---|---|---|
| rediumvex/social-media-caption-generator-claude (MIT) — https://github.com/rediumvex/social-media-caption-generator-claude | Lệnh `/social-captions`, 7 vị trí đăng, gắn mỗi caption với "tín hiệu thuật toán" | Tiếng Anh; nhiều con số hiệu quả không có nguồn; không ghi ngày kiểm giới hạn | Tiếng Việt, giới hạn có nguồn và ngày, đo bằng script thay vì tin AI tự đếm |
| wesleysmits/agent-skills `generating-social-media-captions` — https://skills.sh/wesleysmits/agent-skills/generating-social-media-captions | Viết caption theo nền tảng | Không đo độ dài, không xét chữ có dấu | Chuẩn hoá NFC trước khi đếm, Threads tính emoji theo byte |
| jmsktm/claude-settings `social-caption-writer` — https://www.skills.sh/jmsktm/claude-settings/social-caption-writer | Mẫu caption chung | Khung chung, không có luật viết câu | Luật câu tiếng Việt: từ nối theo quan hệ ý, ít tính từ, gộp câu cho bài ngắn |
| Blotato `post-writer` — https://help.blotato.com/claude-skills/claude-skills/post-writer | Hook + thân + CTA, tự chấm bài | Gắn với dịch vụ trả phí của họ | Không cần tài khoản hay dịch vụ nào |
| Bảng giới hạn của Buffer, Metricool — https://support.buffer.com/article/588-character-limits-for-each-social-network , https://metricool.com/characters-social-media/ | Bảng ký tự từng mạng | Một số số liệu cũ (Instagram 30 hashtag) | Đã cập nhật Instagram 5 hashtag (12/2025) |

Kinh nghiệm viết câu (một hook, câu hỏi kết, từ nối, ít tính từ, giữ thuật ngữ tiếng Anh, lấy bản người dùng tự sửa làm chuẩn
giọng) rút ra từ quy trình MMOwithAI tự làm kênh mạng xã hội, đã khái quát cho mọi ngách.

Nguồn giới hạn nền tảng: xem `gioi-han-nen-tang.md`.
