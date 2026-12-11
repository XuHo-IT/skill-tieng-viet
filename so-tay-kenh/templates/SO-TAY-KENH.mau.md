# Sổ tay kênh — {{TEN_KENH}}

Sổ này **chỉ tóm tắt và trỏ tới** file gốc (skill, script, tài liệu). Làm việc gì thì mở file gốc của việc đó; khi sổ và file gốc
vênh nhau thì file gốc thắng, rồi sửa sổ theo mục 10. Lập ngày {{NGAY_LAP}}.

## 1. Kênh là gì

- **Định vị (một câu):** {{DINH_VI}} — ví dụ "mẹo nấu cơm nhà 30 phút cho người đi làm, nguyên liệu chợ Việt".
- **Khán giả chính:** {{KHAN_GIA}} (tuổi, nghề, nỗi lo, họ xem lúc nào).
- **Không dành cho:** {{KHONG_DANH_CHO}}.
- **Giọng và xưng hô:** {{GIONG}} — xưng "{{XUNG}}", gọi "{{GOI}}"; {{CO_DUNG_EMOJI}}; câu dài tối đa {{DO_DAI_CAU}} chữ.
- **Câu mở và câu kết quen thuộc (nếu có):** {{CAU_MO_KET}}.

| Nhận diện | Giá trị | Ở đâu |
|---|---|---|
| Màu chính / phụ | {{MAU}} | {{FILE_MAU}} |
| Font tiêu đề / phụ đề | {{FONT}} | {{FILE_FONT}} |
| Linh vật / nhân vật | {{LINH_VAT}} | {{FILE_LINH_VAT}} |
| Giọng đọc | {{GIONG_DOC}} | {{FILE_GIONG_DOC}} |
| Ảnh đại diện, ảnh bìa | {{ANH_KENH}} | {{FILE_ANH_KENH}} |
| Hashtag cố định | {{HASHTAG}} | — |

## 2. Trụ nội dung và định dạng

| Trụ (3–5) | Giải quyết gì cho khán giả | Tỉ lệ bài | Ví dụ chủ đề |
|---|---|---|---|
| {{TRU_1}} | {{VAN_DE_1}} | {{TI_LE_1}} | {{VI_DU_1}} |
| {{TRU_2}} | {{VAN_DE_2}} | {{TI_LE_2}} | {{VI_DU_2}} |
| {{TRU_3}} | {{VAN_DE_3}} | {{TI_LE_3}} | {{VI_DU_3}} |

| Định dạng | Độ dài | Khung | Dùng cho trụ |
|---|---|---|---|
| {{DINH_DANG_1}} | {{DO_DAI_1}} | {{KHUNG_1}} (vd: hook 3 giây → vấn đề → 3 bước → kết quả → câu hỏi) | {{TRU_DUNG_1}} |
| {{DINH_DANG_2}} | {{DO_DAI_2}} | {{KHUNG_2}} | {{TRU_DUNG_2}} |

## 3. Bản đồ việc → skill / công cụ

| Việc | Đọc trước | Đầu vào | Đầu ra | Lệnh / thao tác chính |
|---|---|---|---|---|
| Chọn chủ đề | {{FILE_KHO_CHU_DE}}, {{FILE_DA_LAM}} | ý tưởng, xu hướng | 1 chủ đề không trùng | đọc hết danh sách đã làm trước |
| Viết kịch bản | {{SKILL_KICH_BAN}} | chủ đề, nguồn | kịch bản | {{LENH_KICH_BAN}} |
| Dựng video / ảnh | {{SKILL_DUNG}} | kịch bản | file video/ảnh | {{LENH_DUNG}} |
| Caption | {{SKILL_CAPTION}} | kịch bản | caption từng nền tảng | {{LENH_CAPTION}} |
| Lên lịch / đăng | {{SKILL_DANG}} | file + caption | bài đã hẹn giờ | {{LENH_DANG}} |
| Ghi sổ đã làm | mục 8 sổ này | bài đã đăng | dòng mới trong {{FILE_DA_LAM}} | — |

## 4. Nhịp đăng

- **Số bài:** {{SO_BAI}} mỗi ngày/tuần, gồm {{CO_CAU_BAI}}.
- **Khung giờ (giờ Việt Nam):** {{KHUNG_GIO}}; phút lệch ngẫu nhiên, tránh :00 và :30.
- **Ngày nghỉ / ngày đặc biệt:** {{NGAY_NGHI}}.
- **Làm theo lô:** {{CACH_LAM_LO}} (vd: thứ Hai quay 4 video, render từng đợt 2–3 video).

## 5. Kênh đăng và quy tắc từng nền tảng

| Nền tảng | Tài khoản | Loại bài đăng | Quy tắc riêng |
|---|---|---|---|
| TikTok | {{TK_TIKTOK}} | {{LOAI_TIKTOK}} | {{QUY_TAC_TIKTOK}} |
| Facebook | {{TK_FACEBOOK}} | {{LOAI_FACEBOOK}} | {{QUY_TAC_FACEBOOK}} |
| YouTube | {{TK_YOUTUBE}} | {{LOAI_YOUTUBE}} | {{QUY_TAC_YOUTUBE}} |
| Instagram / Threads | {{TK_META}} | {{LOAI_META}} | {{QUY_TAC_META}} |

Công cụ đăng: {{CONG_CU_DANG}}. Hạn mức của gói (nếu có): {{HAN_MUC}}. **Không ghi API key, mật khẩu, token vào sổ này.**

## 6. Thư mục và file

| Thứ | Đường dẫn (tương đối từ thư mục chứa sổ) | Ghi chú |
|---|---|---|
| Kho chủ đề | `{{FILE_KHO_CHU_DE}}` | ý tưởng chưa làm |
| Sổ đã làm | `{{FILE_DA_LAM}}` | mỗi bài một dòng: ngày, tiêu đề, trụ, nền tảng |
| Thư mục làm việc theo ngày | `{{THU_MUC_NGAY}}` | xoá file trung gian sau {{SO_NGAY_GIU}} ngày |
| Nhận diện (logo, font, màu) | `{{THU_MUC_NHAN_DIEN}}` | |

## 7. Chủ đề cấm và luật pháp lý

_Chỉ để tham khảo, không phải tư vấn pháp lý._

- **Không làm:** {{CHU_DE_CAM}}.
- **Ngành nhạy cảm của kênh:** {{NGANH_NHAY_CAM}} — đọc references/luat-theo-nganh.md trong skill so-tay-kenh và chép các dòng
  áp dụng vào đây.
- **Câu lưu ý bắt buộc (nếu có):** {{CAU_LUU_Y}}.
- **Nguồn số liệu được tin:** {{NGUON_TIN_CAY}}.

## 8. Luật đã chốt

Mỗi quyết định của chủ kênh thành **một dòng có ngày**. Luật mới hơn thắng luật cũ; luật cũ không xoá mà gạch đi và ghi "thay bởi
dòng ngày …".

| Ngày | Luật | Nằm ở file |
|---|---|---|
| {{NGAY_LAP}} | Lập sổ tay kênh | `SO-TAY-KENH.md` |

## 9. Checklist trước khi đăng

- [ ] Chủ đề không trùng sổ đã làm (tiêu đề, góc, sản phẩm).
- [ ] Mọi con số có nguồn; không có từ cấm ở mục 7.
- [ ] Hook 3 giây rõ, chữ trên hình nằm trong vùng an toàn của video dọc.
- [ ] Nghe lại tên riêng, số, đơn vị; phụ đề không sai chính tả.
- [ ] Caption đúng giới hạn từng nền tảng, có hashtag cố định ({{HASHTAG}}).
- [ ] Lịch đăng đúng khung giờ mục 4; không có giờ đã qua.
- [ ] {{MUC_RIENG}}
- [ ] Sau khi đăng: ghi sổ đã làm; sau giờ đăng kiểm trạng thái từng nền tảng.

## 10. Bảo trì sổ tay

1. Quy trình, lệnh, đường dẫn đổi → **sửa file gốc trước**, rồi sửa đúng dòng tương ứng ở sổ này.
2. Chủ kênh chốt luật mới → thêm một dòng có ngày vào mục 8.
3. Sổ chỉ tóm tắt và trỏ tới, không chép nguyên văn file gốc, không ghi API key, token, mật khẩu, số điện thoại.
4. Mọi đường dẫn ghi vào phải có thật. Chạy `python <thư mục skill so-tay-kenh>/scripts/kiem_so_tay.py SO-TAY-KENH.md` sau mỗi lần sửa.
5. Chỗ chưa rõ thì ghi mục 11, đừng tự chọn.

## 11. Điểm lệch cần chủ kênh chốt

| # | Lệch | Các file liên quan |
|---|---|---|
| 1 | {{DIEM_LECH}} | {{FILE_LECH}} |
