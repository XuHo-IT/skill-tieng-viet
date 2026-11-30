---
name: kiem-thu-web-app
description: Bộ công cụ tương tác và kiểm thử ứng dụng web chạy trên máy (localhost) bằng Playwright. Dùng khi cần kiểm tra giao diện có chạy đúng không (bấm nút, điền form, đặt hàng thử), gỡ lỗi hành vi giao diện, chụp ảnh màn hình trình duyệt hoặc xem log console của trình duyệt.
license: Complete terms in LICENSE
---

# Kiểm thử ứng dụng web

Để kiểm thử ứng dụng web trên máy, viết script Python dùng Playwright.

**Cần cài một lần:** `pip install playwright` rồi `playwright install chromium`.

**Script hỗ trợ có sẵn**:
- `scripts/with_server.py` - Quản lý vòng đời máy chủ (hỗ trợ nhiều máy chủ cùng lúc)

**Luôn chạy script với `--help` trước** để xem cách dùng. ĐỪNG đọc mã nguồn cho tới khi đã thử chạy script và thấy thật sự bắt buộc phải tự viết giải pháp riêng. Các script này có thể rất dài và làm đầy cửa sổ ngữ cảnh. Chúng được làm ra để gọi trực tiếp như hộp đen, không phải để nạp vào ngữ cảnh.

## Cây quyết định: chọn cách làm

```
User task → Is it static HTML?
    ├─ Yes → Read HTML file directly to identify selectors
    │         ├─ Success → Write Playwright script using selectors
    │         └─ Fails/Incomplete → Treat as dynamic (below)
    │
    └─ No (dynamic webapp) → Is the server already running?
        ├─ No → Run: python scripts/with_server.py --help
        │        Then use the helper + write simplified Playwright script
        │
        └─ Yes → Reconnaissance-then-action:
            1. Navigate and wait for networkidle
            2. Take screenshot or inspect DOM
            3. Identify selectors from rendered state
            4. Execute actions with discovered selectors
```

Diễn giải:
- **Trang HTML tĩnh?** → Đọc thẳng file HTML để tìm bộ chọn (selector). Tìm được → viết script Playwright dùng các bộ chọn đó. Không đủ → coi như trang động (bên dưới).
- **Web app động, máy chủ chưa chạy?** → Chạy `python scripts/with_server.py --help`, rồi dùng script này kèm một script Playwright đơn giản.
- **Máy chủ đang chạy rồi?** → Trinh sát rồi mới hành động: (1) mở trang và chờ `networkidle`, (2) chụp màn hình hoặc xem DOM, (3) xác định bộ chọn từ trạng thái đã hiển thị, (4) thực hiện thao tác bằng các bộ chọn vừa tìm.

## Ví dụ: dùng with_server.py

Để bật máy chủ, chạy `--help` trước, rồi dùng script:

**Một máy chủ:**
```bash
python scripts/with_server.py --server "npm run dev" --port 5173 -- python your_automation.py
```

**Nhiều máy chủ (vd backend + frontend):**
```bash
python scripts/with_server.py \
  --server "cd backend && python server.py" --port 3000 \
  --server "cd frontend && npm run dev" --port 5173 \
  -- python your_automation.py
```

Script tự động hoá chỉ cần chứa phần Playwright (máy chủ được quản lý tự động):
```python
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True) # Always launch chromium in headless mode
    page = browser.new_page()
    page.goto('http://localhost:5173') # Server already running and ready
    page.wait_for_load_state('networkidle') # CRITICAL: Wait for JS to execute
    # ... your automation logic
    browser.close()
```
(Luôn chạy Chromium ở chế độ headless; máy chủ đã chạy sẵn; QUAN TRỌNG: chờ `networkidle` để JavaScript chạy xong.)

## Mẫu "trinh sát rồi hành động"

1. **Xem DOM đã hiển thị**:
   ```python
   page.screenshot(path='/tmp/inspect.png', full_page=True)
   content = page.content()
   page.locator('button').all()
   ```
   (Trên Windows, đổi `/tmp/inspect.png` thành một đường dẫn có thật, vd `inspect.png`.)

2. **Xác định bộ chọn** từ kết quả xem

3. **Thực hiện thao tác** bằng các bộ chọn vừa tìm

## Lỗi hay gặp

❌ **Đừng** xem DOM trước khi chờ `networkidle` với ứng dụng động
✅ **Nên** gọi `page.wait_for_load_state('networkidle')` trước khi xem

## Cách làm tốt

- **Dùng các script đi kèm như hộp đen** - Với mỗi việc, cân nhắc xem script nào trong `scripts/` giúp được. Chúng xử lý các luồng phức tạp hay gặp một cách ổn định mà không làm rối ngữ cảnh. Dùng `--help` để xem cách dùng, rồi gọi trực tiếp.
- Dùng `sync_playwright()` cho script đồng bộ
- Luôn đóng trình duyệt khi xong
- Dùng bộ chọn dễ hiểu: `text=`, `role=`, bộ chọn CSS, hoặc ID. Với giao diện tiếng Việt, `text=` phải khớp đúng dấu (vd `page.click('text=Thêm vào giỏ')`)
- Thêm bước chờ phù hợp: `page.wait_for_selector()` hoặc `page.wait_for_timeout()`

## Ví dụ yêu cầu mẫu

"Kiểm tra giúp mình luồng đặt hàng trên shop chạy ở localhost:3000: thêm 2 sản phẩm vào giỏ, điền tên Trần Thị Mai, số điện thoại 0912 xxx 678, địa chỉ 12 Lý Thường Kiệt, Hà Nội, rồi xem tổng tiền có đúng 2 × 189.000₫ + phí ship không." → Máy chủ đã chạy → trinh sát (chụp màn hình trang chủ, liệt kê nút) → viết script bấm "Thêm vào giỏ" hai lần, điền form, đọc ô tổng tiền, chụp ảnh từng bước, in log console.

## File tham khảo

- **examples/** - Ví dụ các mẫu hay dùng:
  - `element_discovery.py` - Tìm nút, liên kết và ô nhập trên trang
  - `static_html_automation.py` - Dùng URL file:// cho file HTML trên máy
  - `console_logging.py` - Ghi lại log console trong lúc tự động hoá
