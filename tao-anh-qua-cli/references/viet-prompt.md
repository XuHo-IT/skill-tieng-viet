# Viết prompt tạo ảnh

Prompt mô tả cảnh viết bằng **tiếng Anh** để model hiểu tốt nhất. **Chữ hiện trong ảnh viết bằng tiếng Việt và truyền qua
`--text` / `"text"`**, không viết lẫn vào prompt.

Script tự thêm các câu sau, không cần viết lại:
- tỉ lệ khung (`--aspect`);
- khối "chữ tiếng Việt phải hiện đúng từng ký tự, đủ dấu, cách mép ít nhất 10%";
- câu dùng ảnh tham chiếu (`--ref`) để giữ nhân vật/sản phẩm;
- câu "khớp nền, màu, ánh sáng, kiểu chữ với ảnh neo" cho ảnh 2 trở đi khi chạy `series`;
- "No logos, no watermark, no other readable words."

## Khối `style` chung cho một bộ (viết một lần)

```
Social media carousel slide for a Vietnamese page about <chủ đề>. Style: <modern flat illustration with soft glow |
warm editorial illustration | clean 3D render | photo-real product shot>, <màu nền>, <1–2 màu nhấn>, clean uncluttered layout.
Typography: large bold <màu> sans-serif title with the key words in <màu nhấn>, smaller <màu> subtitle below, small slide
counter in the top-right corner. The same design system on every slide.
```

Mẹo chọn màu: một màu nền + một màu nhấn + một màu chữ là đủ. Nền tối hợp tin công nghệ; nền kem/sáng hợp ẩm thực, mẹ và bé,
mỹ phẩm.

## Prompt từng ảnh: chỉ tả hình ở giữa

```
Cover slide. Visual in the middle: <vật thể/cảnh cụ thể>. <Chi tiết phụ>. Screens and papers contain only abstract lines, no readable words.
```
- Luôn thêm "no readable words" cho màn hình, giấy, bảng hiệu trong hình; không thì model bịa chữ (thường là tiếng Anh vô nghĩa).
- Tả cụ thể, không tả khái niệm: "a steaming clay pot of braised fish" tốt hơn "delicious Vietnamese food".
- Đặt hình ở giữa hoặc nửa dưới; chữ lo phần trên.

## Chữ (`text`)

- Mỗi phần tử là một dòng: `["Bước 1: Khử tanh", "Muối hột và chanh", "2/3"]`.
- Tiêu đề tối đa khoảng 8 từ, dòng phụ tối đa khoảng 6 từ. Càng ngắn càng ít lỗi dấu.
- Tránh ngoặc kép lồng nhau, emoji. Số và "%" vẫn được.
- Model hay sai một chữ cụ thể (ví dụ "ữ") thì đổi sang từ đồng nghĩa không có dấu đó khi được.

## Mẫu theo loại bài

**Mẹo nhiều bước:** bìa (tiêu đề + lợi ích, `1/N`), mỗi bước một ảnh (`Bước k: <việc>` + một dòng giải thích).

**Tin ngắn, 1 ảnh:** tiêu đề là ý chính; hình minh hoạ tượng trưng, không logo thật, không người thật.

**So sánh 2 sản phẩm:** hai khối/hai vật thể khác màu đối diện nhau, chữ là tên hai bên và kết luận ngắn. Ảnh sản phẩm thật của
chính người dùng thì đưa vào `--ref`.

**Thumbnail video:** `--aspect 16:9 --size 1280x720` (YouTube) hoặc `--aspect 9:16 --size 1080x1920` (bìa video dọc). Chữ to,
tối đa 4–5 từ.

## Ảnh không chữ

Dùng `--no-text` và nói rõ chỗ chừa trống, ví dụ "empty space in the upper third for a headline". Rồi tự chèn chữ bằng công cụ
dựng với font đủ dấu tiếng Việt (Be Vietnam Pro, Inter, Roboto…).

## Nên và không nên

- Sửa từng điểm một giữa các lần tạo lại (`--only N`), không viết lại cả prompt.
- Không yêu cầu logo thật, gương mặt người nổi tiếng, ảnh giả như chụp sự kiện thật.
