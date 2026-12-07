# Tham chiếu story.json

Một video = một file `story.json`. Mỗi phần tử trong `shots` là **một câu đọc** và cảnh đi kèm. Độ dài cảnh tự tính theo giọng đọc, bạn không cần đặt thời gian.

## Cấp video

| Khóa | Ý nghĩa | Mặc định |
|---|---|---|
| `title` | Tên video | — |
| `voice` | Giọng đọc: `vi-VN-NamMinhNeural` (nam), `vi-VN-HoaiMyNeural` (nữ) | NamMinh |
| `rate` | Tốc độ đọc, ví dụ `+10%`, `-5%` | `+8%` |
| `time` | Thời điểm mặc định cho mọi cảnh: `ngay`, `chieu`, `toi` | `ngay` |
| `snow` | `false` để tắt tuyết rơi ở bối cảnh ngoài trời | `true` |
| `music` | Đường dẫn nhạc nền (tự hạ nhỏ khi có giọng đọc) | — |
| `musicVolume` | Âm lượng nhạc, 0–1 | `0.16` |
| `captionWords` / `captionChars` | Phụ đề tối đa bao nhiêu chữ / ký tự mỗi lần | `3` / `15` |
| `cast` | Danh sách nhân vật dùng lại nhiều lần (xem bên dưới) | — |

## Nhân vật (`cast`)

```json
"toi": { "skin": "sang", "shirt": { "color": "#c62828", "style": "ao-phao" }, "pants": "#1f2a36",
         "hair": { "style": "ngan", "color": "#3b2416" }, "hat": { "style": "mu-len", "color": "#2e86de" },
         "extras": ["tai-nghe", "khan"], "face": "binh-thuong" }
```

- **skin**: `vang`, `sang`, `ngam`, `nau`, `trang`, `xam` hoặc mã màu `#rrggbb`
- **shirt.style**: `tron` (áo trơn), `ao-phao` (áo phao sọc ngang), `ao-len` (áo len), `soc` (sọc), `hoodie`, `vest` (vest có nơ, hợp với thị trưởng / quản lý)
- **hair.style**: `ngan`, `xu` (xù), `dai`, `buoi` (búi), `mai` (mái bằng), `bac` (hai bên tóc, đỉnh hói), `hoi`, `khong`
- **hat.style**: `mu-len` (có `trim`, `pom: false`), `mu-tron`, `mu-luoi-trai`, `non-la`
- **extras**: `tai-nghe` (chụp tai giữ ấm), `khan` (khăn quàng), `kinh`, `tui` (balo)
- **shortSleeve**: `true` để áo ngắn tay
- **face**: xem bảng mặt

### Nét mặt (`face`)

`binh-thuong`, `vui`, `cuoi-to`, `ngac-nhien`, `buon`, `khoc` (có nước mắt), `gian`, `nghi-ngo`, `chan-doi` (mắt lờ đờ), `tu-hao` (nhắm mắt cười), `so` (run, đổ mồ hôi)

Khi nhân vật đang nói (`"talk": true` hoặc động tác `noi`), miệng tự mấp máy.

## Cảnh (`shots[]`)

| Khóa | Ý nghĩa |
|---|---|
| `say` | Câu đọc. Nên 5–14 chữ, mỗi câu chỉ một ý |
| `scene` | Bối cảnh (bảng dưới) |
| `time` | `ngay`, `chieu`, `toi` (đè lên mức video) |
| `cam` | Góc máy (bảng dưới) |
| `camSide` | Xoay máy quanh nhân vật, đơn vị độ (0 = chính diện, 90 = ngang, 180 = sau lưng) |
| `camDist` | Nhân khoảng cách máy, ví dụ `1.8` để lùi xa |
| `focus` | Máy nhìn vào nhân vật thứ mấy trong `actors` (mặc định 0) |
| `look` / `lookY` | Cho máy nhìn vào một điểm thay vì nhân vật: tên vị trí hoặc `[x, z]` |
| `actors` | Nhân vật trong cảnh (bảng dưới) |
| `crowd` | Đám đông tự sinh: `{ "n": 40, "at": "dam-dong", "do": "mix", "radius": 10, "face": "vui", "signs": { "text": "CẢM ƠN!", "chance": 0.1 } }` |
| `word` | Chữ 3D lớn: `{ "text": "BỐN THÁNG", "color": "bang" }`. Tự hiện đúng lúc giọng đọc nói tới chữ đó |
| `em` | Chữ tô đỏ trong phụ đề: `["không", "có", "tết"]` |
| `sign` | Biển gỗ có chữ đặt trong cảnh: `{ "text": "KHO CỦI\nHẾT RỒI", "at": [-8, -2, 15] }` |
| `props` | Đồ vật: `[{ "type": "kho", "burnt": true, "at": [-4, -6] }]` |
| `cuts` | Chia một câu thành nhiều góc máy, đổi đúng ở ranh giới chữ: `[{ "cam": "goc-thap", ... }, { "cam": "trung", ... }]` |
| `fx` | Hiệu ứng: `lac` (rung máy), `zoom` (giật zoom đầu cảnh), `flash` (lóe trắng) |
| `pause` | Thêm giây lặng cuối câu (hợp với câu hỏi kết) |
| `dur` | Chỉ dùng cho cảnh không có `say` (cảnh câm), đơn vị giây |
| `fov` | Góc nhìn ống kính, mặc định 48 |
| `flicker` | `true`: đèn chớp tắt (bối cảnh `hanh-lang`) |
| `board` | Chữ trên bảng đen (bối cảnh `lop-hoc`), xuống dòng bằng `\n` |
| `food` | `false`: bàn ăn không có đồ ăn (bối cảnh `trong-nha`) |
| `houseColor` | Màu nhà ở bối cảnh `cua-nha` |

### Bối cảnh và vị trí có sẵn

| `scene` | Mô tả | Vị trí (`at`) |
|---|---|---|
| `lang-tuyet` | Phố làng tuyết, hai dãy nhà gỗ, thông, cột đèn, núi xa | `duong`, `le-trai`, `le-phai`, `cua`, `xa` |
| `quang-truong` | Quảng trường, cây thông đèn nháy, dây đèn lồng đỏ, bục phát biểu | `buc`, `canh-buc`, `giua`, `dam-dong`, `truoc-cay` |
| `dong-lua` | Như quảng trường, có đống lửa lớn ở giữa (hợp `time: toi`) | như trên |
| `trong-nha` | Phòng khách gỗ, cửa sổ tuyết, bàn ăn, thảm, ghế | `ban`, `ban-trai`, `ban-phai`, `sau-ban`, `ghe`, `cua-so`, `giua` |
| `cua-nha` | Mặt tiền một ngôi nhà, cửa, bậc thềm, đèn cổng | `cua`, `truoc`, `truoc-trai`, `truoc-phai` |
| `lop-hoc` | Lớp học, bảng đen, 9 bàn, cửa sổ, đồng hồ | `bang`, `ban-gv`, `giua`, `ghe-1` … `ghe-9` |
| `hanh-lang` | Hành lang khách sạn tối, thảm đỏ, cửa đánh số, đèn trần | `dau`, `giua`, `canh-cua`, `cuoi`, `sau-lung` |
| `vuot-may` | Đường nhảy bục trên mây, khối đỏ, thanh xoay, cờ đích | `b1` … `b7` (bục 1 → 7) |

Vị trí cũng có thể là tọa độ `[x, z, hướng]` (hướng tính bằng độ, 0 = quay về phía +z) hoặc `[x, z, hướng, độ cao]`.

### Góc máy (`cam`)

| `cam` | Dùng khi |
|---|---|
| `can-mat` | Cận mặt, đẩy nhẹ vào. Dùng cho lời thoại và cảm xúc |
| `nghieng` | Cận mặt nghiêng khung (dutch), tạo cảm giác bất an hoặc suy tư |
| `trung` | Trung cảnh, thấy nửa người. Góc mặc định |
| `goc-thap` | Máy thấp nhìn lên, làm nhân vật uy hoặc kịch tính |
| `doi-dien` | Hai người cùng khung (lấy nhân vật 0 và 1) |
| `toan-canh` | Toàn cảnh, lia ngang chậm. Dùng mở đầu hoặc giới thiệu nơi chốn |
| `tu-tren` | Từ trên cao 3/4, hợp với đám đông |
| `qua-dam-dong` | Từ phía sau đám đông nhìn lên sân khấu hoặc bục |
| `xoay` | Xoay vòng quanh nhân vật |

Máy tự ẩn những vật chắn ngay trước ống kính (cột đèn, người đứng sát máy).

### Nhân vật trong cảnh (`actors[]`)

```json
{ "who": "toi", "at": "duong", "do": "di", "to": [0, -6], "face": "vui", "hold": "que-kem", "talk": true }
```

| Khóa | Ý nghĩa |
|---|---|
| `who` | Tên trong `cast` (bỏ trống thì dùng `look` để tự tả nhân vật phụ) |
| `look` | Ghi đè ngoại hình, ví dụ `{ "shirt": { "color": "#7b5aa6" }, "hair": "buoi" }` |
| `at` / `to` | Vị trí đứng / đi tới (có `to` thì tự đi bộ tới đó trong cảnh) |
| `dir` | Hướng quay mặt (độ) |
| `jump` | Độ cao bước nhảy khi đi từ `at` tới `to` (bối cảnh `vuot-may`) |
| `walkTime` / `delay` | Thời gian đi / chờ trước khi đi (giây) |
| `do` | Động tác (bảng dưới) |
| `face` | Nét mặt riêng trong cảnh |
| `hold` | Cầm đồ: `bang:CHỮ` (bảng giấy có chữ), `go` (khúc gỗ), `xeng`, `que-kem`, `dia` (đĩa đồ ăn), `ghe`, `thung`, `den-long`, `den-pin` (có chùm sáng) |
| `ghe` | `true`: đặt ghế dưới nhân vật đang ngồi |
| `talk` | `true`: miệng mấp máy (người đang nói) |
| `scale` | Phóng to / thu nhỏ (trẻ con: `0.8`) |

### Động tác (`do`)

`dung`, `noi`, `ke` (nói, khua hai tay), `vay-tay`, `di`, `chay`, `nhay`, `ngoi`, `ngoi-buon`, `ngoi-dat`, `ngac-nhien`, `khoc`, `chi`, `cam` (hai tay cầm đồ), `gio-bang` (giơ cao), `co-vu`, `vo-tay`, `go-cua`, `xuc-tuyet`, `nhun-vai`, `cui-dau`, `nhin-quanh`, `run`

Riêng đám đông có thêm `mix` (mỗi người một kiểu: đứng, cổ vũ, vỗ tay, nhìn quanh).

### Đồ vật (`props[].type`)

`bien` (biển gỗ có `text`), `go`, `dong-go`, `ghe`, `thung`, `nguoi-tuyet`, `thong`, `den-long`, `kho` (nhà kho, `burnt: true` để thành kho cháy)

### Màu chữ 3D (`word.color`)

`bang` (xanh băng), `vang`, `do`, `xanh` (xanh lá), `trang`. Có thể chỉnh thêm `y` (độ cao trong khung, mặc định `0.2`), `x`, `size` (tỉ lệ bề ngang khung, mặc định `0.86`), `tilt` (độ nghiêng).
