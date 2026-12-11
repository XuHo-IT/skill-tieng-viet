# Nguồn tham khảo (khảo sát 11/12/2026)

Trước khi viết, MMOwithAI xem các công cụ và hướng dẫn vùng an toàn đang có, chỉ để học ý và lấy số đo công khai; không chép mã.

| Công cụ / bài viết | Làm gì | Điểm yếu thấy được | Skill này làm khác |
|---|---|---|---|
| Upload-Post Safe Zone Checker — https://www.upload-post.com/tools/safe-zone-checker/ | Tải ảnh lên web, phủ vùng TikTok, Reels, Shorts | Phải tải ảnh lên web; không kiểm video; không có Facebook Reels riêng | Chạy trên máy, kiểm cả video (nhiều khung), có hồ sơ gộp `chung` |
| AdaptlyPost, "Social media safe zones 2026" — https://adaptlypost.com/en/blog/social-media-safe-zones-2026-complete-guide | Bảng vùng an toàn từng nền tảng, vùng "phổ thông" 900x1400 | Chỉ là bài viết; số khác với các nguồn khác | Số đưa vào file JSON có nguồn, ngày, sửa được |
| Reap, "Short-form video safe zones" — https://reap.video/blog/short-form-video-safe-zones | Lời khuyên đặt caption, mặt, CTA | Nói rõ không có một khung pixel cố định cho mọi app | Skill ghi rõ số là ước lượng, buộc xem lại bằng mắt và trong app |
| Jon Loomer, mẫu vùng an toàn TikTok/Reels — https://www.jonloomer.com/tiktok-instagram-reels-safe-zones-templates/ | Ảnh mẫu để đặt lên khi dựng | Thiên về quảng cáo; ảnh tĩnh | Lệnh `mau` xuất PNG trong suốt từ chính số trong JSON, đổi số là đổi mẫu |
| adwave, merginit safe-zone tools — https://adwave.com/tools/safe-zones , https://merginit.com/tools/safe-zone-checker | Công cụ web tương tự | Không ghi nguồn số liệu | — |

Điểm mới của skill này so với các công cụ trên:
- Kiểm **video** (lấy nhiều khung bằng ffmpeg), không chỉ ảnh.
- Lệnh `kiem` tự báo chỗ nghi có chữ trong vùng bị che (chia ô, tính mật độ nét), kèm toạ độ.
- Lệnh `hop` kiểm toạ độ phần tử khi bạn dựng bằng code hay có file phụ đề có vị trí.
- Chạy hoàn toàn trên máy, không tải ảnh lên đâu.

Số `do-tay` và `the-4x5` rút ra từ quy trình MMOwithAI tự làm kênh mạng xã hội (đo trên ảnh chụp màn hình điện thoại năm 2026),
đã khái quát cho mọi kênh.
