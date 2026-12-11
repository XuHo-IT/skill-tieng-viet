# Chạy thử thật (11/12/2026, Windows 11, Python 3.11, Pillow 12.2, ffmpeg 8.1)

Đầu vào tự dựng bằng Pillow và ffmpeg, không dùng ảnh của ai:

| File | Là gì |
|---|---|
| `tot.jpg` | Khung 9:16 đặt đúng: tiêu đề từ y≈330, thẻ ở giữa, phụ đề y≈1150 |
| `xau.jpg` | Khung 9:16 đặt sai: tiêu đề sát mép trên, chữ "Mua ngay" ở đáy, logo ở cột nút bên phải |
| `the-4x5.jpg` | Ảnh 4:5, chữ "@shop" lọt vào vùng nút của TikTok chế độ ảnh |
| `mau.mp4` | Video 6 giây: 3 giây khung tốt rồi 3 giây khung xấu |
| `hop.json` | Toạ độ 4 phần tử để kiểm bằng lệnh `hop` |

Kết quả:

| File | Lệnh |
|---|---|
| `tot-chung.jpg`, `xau-chung.jpg` | `anh <ảnh>` (hồ sơ `chung`) |
| `xau-tat-ca.jpg` | `anh xau.jpg --nen tat-ca` (TikTok, Reels, Shorts, đo tay cạnh nhau) |
| `the-4x5-phu.jpg` | `anh the-4x5.jpg` (tự chọn hồ sơ `the-4x5`) |
| `mau-video-bang.jpg` | `video mau.mp4 --so-khung 4` |
| `mau-vung-an-toan/*.png` | `mau` — khung PNG trong suốt cho CapCut/Canva |
| `ket-qua.txt` | nhật ký các lệnh `kiem`, `hop` và lệnh lỗi |

Điểm đã kiểm:
- `kiem tot.jpg` → OK, mã thoát 0. `kiem xau.jpg --nen chung` → báo tiêu đề trên, chữ ở đáy, logo ở cột nút, mã thoát 1.
- `kiem the-4x5.jpg` → báo đúng chữ "@shop" ở cột nút.
- `kiem mau.mp4 --so-khung 2 --nen tiktok` → khung 1,5 s OK, khung 4,5 s có 5 cảnh báo.
- `hop hop.json` → tiêu đề và mặt OK; phụ đề (y 1330) lấn vùng dưới của TikTok/Reels/Shorts; logo lấn cột nút.
- File không tồn tại → báo lỗi tiếng Việt, mã thoát 2.
- Lần chạy đầu lệnh `kiem` lấy trung bình cả vùng nên bỏ sót chữ "Mua ngay" ở đáy, và báo nhầm ở mép ảnh do bộ lọc cạnh;
  đã sửa thành chia ô nhỏ và bỏ 2 px mép, chạy lại cho kết quả như trên.
