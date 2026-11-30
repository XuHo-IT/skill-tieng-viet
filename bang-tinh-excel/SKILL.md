---
name: bang-tinh-excel
description: "Dùng bất cứ khi nào file bảng tính là đầu vào hoặc đầu ra chính: mở, đọc, sửa hoặc chữa một file .xlsx, .xlsm, .xltx, .csv, .tsv có sẵn (thêm cột, tính bằng công thức, định dạng, vẽ biểu đồ, làm sạch dữ liệu lộn xộn); tạo bảng tính mới từ đầu hoặc từ nguồn dữ liệu khác; chuyển đổi giữa các định dạng bảng. Đặc biệt dùng khi người dùng nhắc tới một file bảng tính theo tên hoặc đường dẫn — kể cả nói bâng quơ kiểu \"file excel doanh thu trong Downloads\" — và muốn làm gì đó với nó. Sản phẩm giao phải là file bảng tính. KHÔNG dùng khi thứ cần giao là file Word, báo cáo HTML, script Python đứng riêng, đường ống cơ sở dữ liệu hay tích hợp Google Sheets API, dù có dữ liệu dạng bảng."
license: Complete terms in LICENSE
---

# Tạo, sửa và phân tích file Excel (XLSX)

| Việc | Cách làm |
|---|---|
| **Tạo** hoặc **sửa** có công thức/định dạng | `openpyxl` — xem phần "bẫy" bên dưới |
| **Dữ liệu lớn** vào hoặc ra | `pandas` (`read_excel`, `to_excel`) |
| **Xem nhanh** một sheet | `markitdown file.xlsx` — mỗi sheet một mục `## TenSheet`; đọc được cả `.xlsm`. Không có toạ độ ô, nên đừng dựa vào đó để lên kế hoạch sửa |
| **Đọc** một mô hình (cả công thức *lẫn* giá trị) | hai lần `load_workbook` — xem phần bẫy |

> Trong môi trường Claude.ai, `openpyxl`, `pandas` và `markitdown` đã cài sẵn — đừng chạy `pip install` trước; viết script và import luôn. Chỉ khi import lỗi (hoặc thiếu lệnh `markitdown`) mới `pip install` gói còn thiếu. Trên máy của bạn (Claude Code/Codex), cần có Python 3 và chạy `pip install openpyxl pandas markitdown` một lần; muốn tính lại công thức thì cài thêm LibreOffice.

> Đường dẫn script bên dưới tính từ thư mục của skill này.

## Yêu cầu cho mọi file đầu ra

- **Phông chữ chuyên nghiệp** (Arial, Times New Roman — cả hai hiển thị tốt tiếng Việt có dấu) cho toàn bộ file, trừ khi người dùng muốn khác.
- **Không có lỗi công thức nào.** Không bao giờ giao file khi `recalc.py` còn báo `errors_found`; ngoại lệ duy nhất nằm ở mục `not_computed` bên dưới. Nếu nghĩ lỗi đã có từ trước, hãy chứng minh: mở file *gốc* với `data_only=True` và xem ô đó. Lỗi do bạn gây ra trông y hệt lỗi được thừa hưởng.
- **Dùng công thức, không ghi cứng kết quả.** Viết `sheet['B10'] = '=SUM(B2:B9)'`, không viết con số tổng đã tính bằng Python. Bảng tính phải tự tính lại khi đầu vào thay đổi.
- **Làm đúng từng chữ yêu cầu của người dùng.** Đúng tên tab, đúng tiêu đề cột, đúng công thức họ đã nêu. Một bản thiết kế lại tính ra thứ khác là hỏng, dù đẹp đến đâu.
- **Ghi chú mọi giả định và mọi con số ghi cứng** ở chỗ người đọc sẽ thấy — chú thích ô (comment), hoặc một ô cạnh đó ở cuối bảng. Có nguồn thật thì ghi nguồn (`Nguồn: Báo cáo tài chính hợp nhất năm 2024 của Công ty CP Minh An, trang 45, Thuyết minh doanh thu`); con số do người dùng đưa thì nói thẳng là vậy.
- **File *bạn tạo* để người khác điền vào** cần một chú giải ngắn chỉ rõ ô nào được sửa, và một dòng ví dụ với giá trị thực tế cho thấy định dạng mong đợi (vd ngày `30/11/2026`, số tiền `1.250.000`). Không bao giờ thêm dòng như vậy vào file bạn được nhờ sửa.
- **Sửa file có sẵn: theo đúng quy ước của file đó.** Quy ước của file được ưu tiên hơn mọi hướng dẫn ở đây. Tìm các ô nhập liệu của nó trước — thường được đánh dấu bằng màu chữ, màu nền hoặc tô bóng riêng — chỉ ghi vào đó, và giữ nguyên mọi công thức có sẵn.

## Tính lại công thức (bắt buộc khi file có công thức)

openpyxl ghi công thức dưới dạng chuỗi và **không có giá trị lưu đệm (cached value)**. Chưa tính lại thì mọi
ô công thức đều đọc ra `None` với bất kỳ thứ gì đọc giá trị lưu đệm — `pandas`,
`load_workbook(data_only=True)`, và phần lớn trình xem trước.

```bash
python scripts/recalc.py output.xlsx [timeout_seconds]   # default 30
```

LibreOffice tính các công thức **trên một bản sao**, chỉ giá trị được đưa vào file của bạn, và bạn nhận về JSON:
`status` (`success` | `errors_found`), `total_formulas`, `total_errors`, và
`error_summary` nêu tối đa 100 ô cho mỗi loại lỗi (`locations_truncated` cho biết đã giấu bớt bao nhiêu
— hãy tin `total_errors`, đừng tin độ dài danh sách). Sửa những chỗ nó nêu rồi chạy
lại. **JSON có khoá `error` thay vì `status` nghĩa là chưa tính lại được gì**, và
chỉ trường hợp đó mới thoát với mã khác 0 — `errors_found` vẫn thoát mã 0, nên đừng bao giờ coi thoát sạch là file sạch.

**Tính lại không lỗi chỉ chứng minh công thức *chạy được*, không chứng minh nó *đúng*.** Lệch một ô trong vùng
hay tham chiếu nhầm dòng vẫn cho ra file sạch lỗi nhưng sai số.
Viết 2–3 công thức trước, kiểm xem chúng lấy đúng giá trị mong đợi, rồi mới dựng cả lưới.

**`not_computed` liệt kê các công thức LibreOffice không tính được, kể cả khi `success`**: hàm nó không có
(`_xlfn.XLOOKUP`, `_xlfn.LET`…) hoặc liên kết tới workbook khác (`='[1]Returns Analysis'!$B$2`). Các ô này
giữ nguyên giá trị cũ: sau khi openpyxl lưu thì trống cho tới khi Excel mở file. Muốn có số sớm hơn,
đọc file gốc với `data_only=True`; vẫn giữ công thức. Một công thức đúng mà phụ thuộc (trực tiếp hay gián tiếp)
vào ô trong danh sách cũng sẽ báo `#NAME?`: để nguyên và báo người dùng. Ô kiểm tra một ô như vậy
(`IFERROR(B1,0)`) sẽ nhận giá trị dự phòng của LibreOffice, và giá trị giữ lại có thể đã cũ: nói rõ điều đó. Sau khi sửa
XML của sheet, xoá thẻ `<v>` của từng công thức đã đổi: lỗi mà còn giữ giá trị sẽ chỉ được liệt kê, không bị báo.

## Chọn công thức qua được bước kiểm chứng

LibreOffice có ít hàm hơn Excel, và công thức nó không tính được sẽ không có giá trị
cho tới khi Excel mở file.

- **Ưu tiên hàm thời Excel 2007** — `SUMIFS`, `INDEX`, `MATCH`, `IFERROR`, `SUMPRODUCT` — không cần tiền tố.
- **Sáu hàm sau 2007 dùng được, nhưng phải có tiền tố `_xlfn.`**, vì openpyxl ghi nguyên văn công thức vào XML và Excel lưu tên hàm mới kèm tiền tố (giao diện Excel giấu tiền tố đi): `_xlfn.TEXTJOIN`, `_xlfn.CONCAT`, `_xlfn.IFS`, `_xlfn.SWITCH`, `_xlfn.MAXIFS`, `_xlfn.MINIFS`. Viết trơn, mỗi hàm đều ra `#NAME?`.
- **Không bao giờ dùng `XLOOKUP`, `XMATCH`, `SORT`, `FILTER`, `UNIQUE`, hay `SEQUENCE`.** LibreOffice trong môi trường chạy không tính được chúng, và bản nào tính được cũng chỉ điền ô trên-trái của kết quả, vì file do openpyxl ghi không có thông tin "tràn" (spill). Dùng `INDEX`/`MATCH` để tra cứu; sắp xếp, lọc và bỏ trùng bằng Python trước khi ghi vào ô.
- Thiếu `)` sẽ được báo là `unbalanced brackets`. Thiếu tham số (`=ROUND(A1)`) thì không: LibreOffice vẫn trả giá trị, còn Excel có thể đòi sửa chữa file.
- Trong file, công thức luôn viết theo cú pháp tiếng Anh với dấu phẩy ngăn tham số (`=SUMIFS(C:C,A:A,"Hà Nội")`), kể cả khi máy người dùng cài Excel tiếng Việt dùng dấu chấm phẩy — Excel sẽ tự hiển thị theo cài đặt vùng của máy.

## Bẫy khi dùng openpyxl

- **Đọc một mô hình cần hai lần mở.** `data_only=True` cho giá trị lưu đệm nhưng mất công thức; mặc định thì cho chuỗi công thức nhưng không có giá trị. Một lần không lấy được cả hai.
- **`data_only=True` mà lưu lại là phá file.** Workbook đó không còn công thức, nên lưu sẽ thay toàn bộ công thức bằng giá trị cứng — vĩnh viễn.
- **`data_only=True` trên file openpyxl vừa ghi sẽ trả `None` khắp nơi** — chạy `recalc.py` trước. (Công thức có kết quả `""` cũng đọc ra `None`.)
- **Ô gộp (merge): chỉ ghi vào ô neo trên-trái.** Mọi ô khác trong vùng là `MergedCell` với `.value` chỉ đọc.
- **`.xlsm` mất macro nếu không truyền `keep_vba=True`** cho `load_workbook`.
- **Tên sheet có dấu cách phải đặt trong nháy đơn** khi tham chiếu chéo sheet: `='Gia dinh dau vao'!$B$5` (hay `='Giả định đầu vào'!$B$5`). Không có nháy sẽ ra `#VALUE!`.
- **Lưu lại file người dùng tải lên sẽ mất hộp chữ, hình vẽ và slicer.** Trước tiên tìm `<xdr:sp ` (có dấu cách) trong `xl/drawings/` và xem có phần `xl/slicers/` không; nếu có, báo người dùng hoặc sửa thẳng XML của sheet.
- **Không gì tự chữa được workbook hỏng cấu trúc**: dấu nháy chưa đóng trong định dạng số (`'0.00 "USD'`), tên định nghĩa bắt đầu bằng `=`, hoặc tiêu đề bảng trùng/trống sẽ được lưu y như đã ghi, và Excel có thể đòi sửa chữa file.
- **Chữ in đậm/nghiêng một phần trong ô sẽ bị làm phẳng** trừ khi `load_workbook(rich_text=True)`; khi đó `.value` là `CellRichText`, không phải `str`.
- **Mỗi công thức mới cần `number_format` riêng** (ngày, %, tiền tệ): không có gì tự suy ra, nên ngày hiện thành `45337` và 30% thành `0.3`. Ngày kiểu Việt Nam: `number_format = 'dd/mm/yyyy'`.
- **Với mọi biểu đồ mới, đặt `chart.roundedCorners = False`, `.overlay = False` cho chú giải và cho từng tiêu đề bạn đặt (`chart.legend`, `chart.title`, `chart.x_axis.title`…), và nếu biểu đồ có trục (không phải tròn hay vành khuyên) thì đặt `chart.x_axis.delete = False` và `chart.y_axis.delete = False`**, nếu không Excel có thể vẽ tiêu đề hoặc chú giải đè lên biểu đồ, bo tròn khung, hoặc không vẽ trục.
- **Với `DateAxis`, đặt `chart.y_axis.crossAx = 500`**, nếu không Excel có thể đòi sửa chữa file.

## Mô hình tài chính, kế hoạch kinh doanh

Áp dụng trừ khi người dùng nói khác, hoặc file có sẵn đã làm theo cách khác.

**Màu:** chữ xanh dương (`0,0,255`) cho số nhập cứng và biến kịch bản · đen cho công thức ·
xanh lá (`0,128,0`) cho liên kết sang sheet khác · đỏ (`255,0,0`) cho liên kết sang file khác ·
nền vàng (`255,255,0`) cho giả định chính và ô người dùng cần điền.

**Số:** tiền đồng định dạng `#,##0 "₫"` hoặc `#,##0`, đơn vị ghi ở tiêu đề (`Doanh thu (triệu ₫)`) — mã định dạng
`#,##0` trong file sẽ hiển thị dấu chấm ngăn cách hàng nghìn (`1.250.000`) trên máy cài vùng Việt Nam · số 0
hiện thành `-`, kể cả với phần trăm (`#,##0;(#,##0);-`) · số âm trong ngoặc đơn ·
phần trăm `0.0%`, **lưu dưới dạng phân số** (`0.15` hiện `15.0%`; lưu `15` sẽ hiện
`1500.0%`) · bội số định giá `0.0x` · năm lưu dạng chữ (`"2024"`, không bao giờ `2,024`). Tiền đô dùng `$#,##0` như bản gốc.

**Cấu trúc:** mỗi giả định một ô riêng có nhãn, được công thức tham chiếu tới
(`=B5*(1+$B$6)`, không bao giờ `=B5*1.05`) · công thức nhất quán qua mọi kỳ dự phóng, vì
một ô bị sửa lẻ giữa dòng là lỗi thầm lặng hay gặp nhất · chặn trường hợp mẫu số bằng 0.

**Ví dụ yêu cầu mẫu:** "Tạo file kế hoạch bán hàng Shopee 12 tháng năm 2027 cho shop mỹ phẩm: giá vốn 85.000₫/sp, giá bán 159.000₫, phí sàn 12%, quảng cáo 8% doanh thu, đơn tháng 1 là 600 và tăng 5%/tháng." → sheet `Gia dinh` chứa từng giả định (chữ xanh, nền vàng), sheet `Ke hoach` có 12 cột tháng chỉ dùng công thức tham chiếu sang `Gia dinh`, rồi chạy `recalc.py`.

## Phụ thuộc

`openpyxl`, `pandas`, `markitdown` (pip; trên Claude.ai đã cài sẵn — chỉ cài khi import lỗi hoặc thiếu lệnh) · LibreOffice (`soffice`, tự cấu hình cho môi trường sandbox qua `scripts/office/soffice.py`)
