# Chia hạn mức tháng của công cụ đăng

Nhiều gói công cụ hẹn giờ tính lượt theo tháng, thường đếm mỗi bài lên một Trang/tài khoản Facebook, Instagram, Threads là
một lượt; comment đầu có thể tính riêng. Hết lượt giữa tháng thì lịch các tuần sau gãy. Làm bảng chia lượt **đầu tháng**:

| Kênh / loại bài | Bài mỗi ngày (hoặc mỗi tuần) | Số ngày | Lượt dự kiến |
|---|---|---|---|
| {{kênh hoặc series ưu tiên 1}} | | | |
| {{kênh hoặc series ưu tiên 2}} | | | |
| Dự phòng (đăng bù, bài nóng) | | | ~10% hạn mức |
| **Tổng** | | | ≤ hạn mức |

Luật chia:
1. Xếp ưu tiên: kênh/series đem lại nhiều kết quả nhất lấy lượt trước.
2. Chừa khoảng 10% làm dự phòng.
3. Hết dự phòng mà cần thêm: cắt nền tảng ít hiệu quả nhất của kênh ưu tiên thấp nhất trước.
4. Không đăng bù bài của ngày cũ bằng lượt tháng nếu bài đã hết thời sự.

Trong script, khai báo ở `config.monthly_quota`:
```json
"monthly_quota": {"meta": {"channels": ["facebook", "instagram", "threads"], "limit": 200, "used": 152}}
```
Script cộng số lượt lịch này sẽ dùng và báo "còn lại sau lịch". Nhớ cập nhật `used` mỗi lần chạy.
