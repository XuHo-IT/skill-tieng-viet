# Sổ tay kênh — Cơm Nhà 30 Phút

> Kênh **hư cấu**, dùng làm ví dụ cho skill `so-tay-kenh`. Tên kênh, tài khoản, số liệu đều không có thật.

Sổ này **chỉ tóm tắt và trỏ tới** file gốc (skill, script, tài liệu). Làm việc gì thì mở file gốc của việc đó; khi sổ và file gốc
vênh nhau thì file gốc thắng, rồi sửa sổ theo mục 10. Lập ngày 11/12/2026.

## 1. Kênh là gì

- **Định vị (một câu):** bữa cơm nhà nấu trong 30 phút cho người đi làm, nguyên liệu mua ở chợ hoặc siêu thị gần nhà.
- **Khán giả chính:** dân văn phòng 24–38 tuổi ở thành phố, nấu cho 2–4 người, xem lúc 11h30–12h30 và 18h–21h.
- **Không dành cho:** người tìm món nhà hàng cầu kỳ, món cần lò nướng lớn hay dụng cụ chuyên nghiệp.
- **Giọng và xưng hô:** như chị đồng nghiệp chỉ món, nhanh, thực tế — xưng "chị", gọi "mấy đứa"/"mọi người"; không emoji trong
  caption; câu dài tối đa 15 chữ.
- **Câu mở và câu kết quen thuộc (nếu có):** mở bằng thời gian và chi phí ("30 phút, 80 nghìn, đủ 3 người ăn"); kết bằng câu hỏi
  "Nhà mọi người hay nấu món này kiểu gì?".

| Nhận diện | Giá trị | Ở đâu |
|---|---|---|
| Màu chính / phụ | xanh lá lá chuối #2F6B3A, kem #F6EFE3 | `nhan-dien/README.md` |
| Font tiêu đề / phụ đề | Be Vietnam Pro ExtraBold / Be Vietnam Pro Medium (OFL) | `nhan-dien/README.md` |
| Linh vật / nhân vật | không dùng; chỉ quay tay và nồi | — |
| Giọng đọc | giọng thật của chủ kênh, thu bằng micro cài áo | — |
| Ảnh đại diện, ảnh bìa | ảnh tô cơm tấm nhìn từ trên, chữ "30'" | `nhan-dien/README.md` |
| Hashtag cố định | #ComNha30Phut | — |

## 2. Trụ nội dung và định dạng

| Trụ (3–5) | Giải quyết gì cho khán giả | Tỉ lệ bài | Ví dụ chủ đề |
|---|---|---|---|
| Món chính 30 phút | tối về mệt, không biết nấu gì | 50% | gà kho gừng nồi cơm điện |
| Đi chợ 100 nghìn | sợ tốn tiền, không biết mua gì | 25% | 100 nghìn đủ 3 món cho 3 người |
| Mẹo bếp | món hỏng, mùi tanh, rau thâm | 25% | khử mùi tanh cá không cần rượu |

| Định dạng | Độ dài | Khung | Dùng cho trụ |
|---|---|---|---|
| Video dọc làm món | 45–75 giây | hook 3 giây (món + thời gian + giá) → nguyên liệu → 3–4 bước → cắt miếng ăn thử → câu hỏi | Món chính, Đi chợ |
| Video mẹo | 20–35 giây | lỗi hay gặp → cách sửa → so trước/sau | Mẹo bếp |

## 3. Bản đồ việc → skill / công cụ

| Việc | Đọc trước | Đầu vào | Đầu ra | Lệnh / thao tác chính |
|---|---|---|---|---|
| Chọn chủ đề | `chu-de/kho-chu-de.md`, `chu-de/da-lam.json` | ý tưởng, mùa, ngày lễ | 1 chủ đề không trùng | đọc hết danh sách đã làm trước |
| Viết hook | skill hook-3-giay | món, thời gian, giá | 3 hook đã chấm | nhờ AI "viết hook cho món này" |
| Viết kịch bản | ghi chú quay trong `chu-de/kho-chu-de.md` | chủ đề | lời đọc 45–75 giây | — |
| Dựng video | CapCut trên máy | clip quay | video 1080×1920 | xuất 30 fps |
| Caption | skill caption-da-nen-tang | kịch bản | caption TikTok, Facebook, YouTube | nhờ AI "viết cap 3 kênh" |
| Lên lịch | skill lich-dang-hang-ngay | video + caption | lịch tuần | hẹn giờ trong công cụ đăng |
| Ghi sổ đã làm | mục 8 sổ này | bài đã đăng | dòng mới trong `chu-de/da-lam.json` | — |

## 4. Nhịp đăng

- **Số bài:** 5 video/tuần: 3 món chính, 1 đi chợ, 1 mẹo bếp.
- **Khung giờ (giờ Việt Nam):** ~11h15 và ~18h30; phút lệch ngẫu nhiên, tránh :00 và :30.
- **Ngày nghỉ / ngày đặc biệt:** nghỉ Chủ nhật; trước Tết làm thêm chuỗi món Tết.
- **Làm theo lô:** quay thứ Bảy (5 món), dựng 2–3 video mỗi tối, lên lịch cả tuần trước tối Chủ nhật.

## 5. Kênh đăng và quy tắc từng nền tảng

| Nền tảng | Tài khoản | Loại bài đăng | Quy tắc riêng |
|---|---|---|---|
| TikTok | tài khoản chính | mọi video | tiêu đề ≤ 2 câu + 3–5 hashtag |
| Facebook | Trang của kênh | video món chính | Reels khi ≤ 90 giây; caption có công thức đầy đủ |
| YouTube | kênh Shorts | mọi video | tiêu đề có tên món + "30 phút" |
| Instagram / Threads | chưa dùng | — | — |

Công cụ đăng: hẹn giờ trong app từng nền tảng. Hạn mức của gói (nếu có): không. **Không ghi API key, mật khẩu, token vào sổ này.**

## 6. Thư mục và file

| Thứ | Đường dẫn (tương đối từ thư mục chứa sổ) | Ghi chú |
|---|---|---|
| Kho chủ đề | `chu-de/kho-chu-de.md` | ý tưởng chưa làm |
| Sổ đã làm | `chu-de/da-lam.json` | mỗi bài một mục: ngày, tiêu đề, trụ, nền tảng |
| Thư mục làm việc theo ngày | `ngay/` | xoá clip thô sau 30 ngày |
| Nhận diện (logo, font, màu) | `nhan-dien/` | |

## 7. Chủ đề cấm và luật pháp lý

_Chỉ để tham khảo, không phải tư vấn pháp lý._

- **Không làm:** món từ động vật hoang dã, rượu ngâm, "món chữa bệnh", so sánh chê quán cụ thể có tên.
- **Ngành nhạy cảm của kênh:** thực phẩm — không viết "giảm cân thần tốc", "chữa tiểu đường"; món cho bà bầu, trẻ nhỏ thì nhắc hỏi
  bác sĩ.
- **Câu lưu ý bắt buộc (nếu có):** bài có món sống/tái: "Người có thai và trẻ nhỏ nên ăn chín."
- **Nguồn số liệu được tin:** bảng thành phần dinh dưỡng của cơ quan dinh dưỡng quốc gia; giá chợ ghi theo hoá đơn của chính kênh.

## 8. Luật đã chốt

Mỗi quyết định của chủ kênh thành **một dòng có ngày**. Luật mới hơn thắng luật cũ; luật cũ không xoá mà gạch đi và ghi "thay bởi
dòng ngày …".

| Ngày | Luật | Nằm ở file |
|---|---|---|
| 11/12/2026 | Lập sổ tay kênh | `SO-TAY-KENH.md` |
| ~~11/12/2026~~ | ~~Đăng 7 video/tuần~~ — thay bởi dòng ngày 18/12/2026 | mục 4 |
| 18/12/2026 | Giảm còn 5 video/tuần, nghỉ Chủ nhật | mục 4 |
| 18/12/2026 | Hook luôn có thời gian nấu và giá nguyên liệu | mục 1, mục 2 |

## 9. Checklist trước khi đăng

- [ ] Chủ đề không trùng sổ đã làm (tiêu đề, góc, sản phẩm).
- [ ] Mọi con số có nguồn; không có từ cấm ở mục 7.
- [ ] Hook 3 giây rõ, chữ trên hình nằm trong vùng an toàn của video dọc.
- [ ] Nghe lại tên riêng, số, đơn vị; phụ đề không sai chính tả.
- [ ] Caption đúng giới hạn từng nền tảng, có hashtag cố định (#ComNha30Phut).
- [ ] Lịch đăng đúng khung giờ mục 4; không có giờ đã qua.
- [ ] Giá nguyên liệu trong video khớp hoá đơn đi chợ của tuần đó.
- [ ] Sau khi đăng: ghi sổ đã làm; sau giờ đăng kiểm trạng thái từng nền tảng.

## 10. Bảo trì sổ tay

1. Quy trình, lệnh, đường dẫn đổi → **sửa file gốc trước**, rồi sửa đúng dòng tương ứng ở sổ này.
2. Chủ kênh chốt luật mới → thêm một dòng có ngày vào mục 8.
3. Sổ chỉ tóm tắt và trỏ tới, không chép nguyên văn file gốc, không ghi API key, token, mật khẩu, số điện thoại.
4. Mọi đường dẫn ghi vào phải có thật. Chạy script kiem_so_tay.py của skill so-tay-kenh với file này sau mỗi lần sửa.
5. Chỗ chưa rõ thì ghi mục 11, đừng tự chọn.

## 11. Điểm lệch cần chủ kênh chốt

| # | Lệch | Các file liên quan |
|---|---|---|
| 1 | Kho chủ đề ghi "đi chợ 80 nghìn", luật 18/12 ghi "100 nghìn" — chọn một mức chung | `chu-de/kho-chu-de.md`, mục 2 |
