# Chạy thử thật — 11/12/2026

Kênh nấu ăn **hư cấu**, đầu vào do MMOwithAI tự đặt để thử. Chạy trên Windows 11, Python 3.11.

## Lần 1 — một tuần, 16 video, file JSON

Đầu vào: `../references/mau-ke-hoach.json` (tuần 14–20/12/2026, giả định đang là 09:10 thứ Hai; TikTok + YouTube mọi video,
Facebook chỉ món chính và tối đa 1 bài/ngày; hạn mức Facebook/Instagram/Threads 200 lượt/tháng, đã dùng 152; V01 là tin nóng,
V02 có hạn chót 15/12 12:30, V07 giờ cố định 07:40 thứ Bảy) và sổ đã làm `da-lam.json`.

```
python scripts/lap_lich.py references/mau-ke-hoach.json --out vi-du/lich --seed 7 --da-lam vi-du/da-lam.json
```

Kết quả: `lich.md`, `lich.json`, `lich.ics` (16 sự kiện, xuống dòng CRLF đúng chuẩn iCalendar). Mã thoát 1 vì có 1 cảnh báo đúng:
V06 "Khử mùi tanh cá không cần rượu" trùng bài đã làm ngày 10/12. Các luật đã thấy chạy đúng:
- V01 (nóng) đăng ngay 09:15 thứ Hai; V02 lên 12:16 thứ Ba, trước hạn 12:30.
- Mỗi ngày 2 bài lấy mốc ~12h và ~21h (ít bài thì ưu tiên mốc tối, rồi trưa); không giờ nào rơi vào :00 hay :30.
- Facebook đúng 1 bài/ngày ở 4 ngày (lần chạy đầu tiên dồn 2 bài Facebook vào thứ Hai và thứ Sáu; đã sửa script để chia bài theo
  trần/ngày, chạy lại thì hết).
- Bảng hạn mức tháng: lịch dùng 4 lượt, còn 44.
- Chạy lại cùng `--seed 7` ra lịch giống hệt; `--seed 8` ra bộ phút khác.

## Lần 2 — 4 bài từ CSV

Đầu vào: `bai.csv` (cột tiếng Việt) + cấu hình đặt trần TikTok 2 bài/24 giờ để thử cảnh báo.

```
python scripts/lap_lich.py vi-du/bai.csv --config vi-du/cau-hinh.json --seed 3 --bat-dau 2026-12-14 --bay-gio 2026-12-14T09:10
```

Kết quả: `lich-csv.md`, 3 cảnh báo đúng: bài giờ cố định 08:00 đã qua, TikTok có 4 bài mà thiếu mốc ~18h (vì một bài đăng ngay và
một bài giờ cố định không tính vào mốc cao điểm), TikTok 4 bài trong 24 giờ vượt trần 2. Chạy thêm với `--bay-gio 2026-12-14T20:00`:
script báo thêm A3 lỡ hạn chót 19:00 (đúng, vì lúc đó đã quá hạn).

Đầu vào sai tên file: in "Lỗi đầu vào…", mã thoát 2.
