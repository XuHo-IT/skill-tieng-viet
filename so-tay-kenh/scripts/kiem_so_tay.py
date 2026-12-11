"""Soát một file SO-TAY-KENH.md.

    python kiem_so_tay.py SO-TAY-KENH.md

Báo LỖI (mã thoát 1): thiếu mục bắt buộc, còn chỗ điền {{...}}, dòng "Luật đã chốt" không có ngày,
có chuỗi giống API key / token / mật khẩu.
Báo NHẮC (không làm hỏng mã thoát): đường dẫn trong `...` không có thật (tính từ thư mục chứa sổ).
Mã thoát 2: không đọc được file. Chỉ dùng thư viện chuẩn của Python.
"""
import re
import sys
import unicodedata
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

# (số mục, từ khoá phải có trong tiêu đề mục) — so sánh không dấu, chữ thường
MUC = [
    (1, "kenh la gi"), (2, "tru noi dung"), (3, "ban do viec"), (4, "nhip dang"), (5, "kenh dang"),
    (6, "thu muc"), (7, "chu de cam"), (8, "luat da chot"), (9, "checklist"), (10, "bao tri"), (11, "diem lech"),
]
BI_MAT = [
    (r"(?i)\b(api[_ -]?key|secret|client[_ -]?secret)\b\s*[:=]\s*\S{8,}", "giống API key / secret"),
    (r"(?i)\b(token|bearer)\b\s*[:=]?\s*[A-Za-z0-9_\-\.]{20,}", "giống token"),
    (r"(?i)\b(password|mật khẩu|mat khau|pass)\b\s*[:=]\s*\S+", "giống mật khẩu"),
    (r"\bsk-[A-Za-z0-9_\-]{16,}", "giống key OpenAI/Anthropic"),
    (r"\bAIza[0-9A-Za-z_\-]{30,}", "giống key Google"),
    (r"\bxox[bpas]-[A-Za-z0-9\-]{10,}", "giống token Slack"),
    (r"\bEAA[A-Za-z0-9]{30,}", "giống token Facebook"),
]
DUOI_FILE = (".md", ".json", ".py", ".txt", ".csv", ".mp4", ".mp3", ".wav", ".png", ".jpg", ".jpeg", ".webp",
             ".ps1", ".sh", ".js", ".mjs", ".html", ".ttf", ".otf", ".yaml", ".yml", ".ics", ".npz")
NGAY = re.compile(r"^\s*(~~)?\s*(\d{1,2}/\d{1,2}/\d{4}|\d{4}-\d{2}-\d{2})")


def khong_dau(s):
    s = unicodedata.normalize("NFD", s.replace("đ", "d").replace("Đ", "D"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    path = Path(sys.argv[1])
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as e:
        print(f"Không đọc được {path}: {e}", file=sys.stderr)
        sys.exit(2)
    lines = text.splitlines()
    loi, nhac = [], []

    # 1. mục bắt buộc
    headings = [(i, khong_dau(l)) for i, l in enumerate(lines) if l.startswith("## ")]
    for so, kw in MUC:
        if not any(kw in h for _, h in headings):
            loi.append(f"Thiếu mục {so} (tiêu đề cần có chữ '{kw}').")

    # 2. chỗ điền còn trống
    for i, l in enumerate(lines, 1):
        for m in re.findall(r"\{\{[^}]+\}\}", l):
            loi.append(f"Dòng {i}: còn chỗ điền {m}")

    # 3. luật đã chốt phải có ngày
    start = next((i for i, h in headings if "luat da chot" in h), None)
    if start is not None:
        end = next((i for i, _ in headings if i > start), len(lines))
        rows = [(i, l) for i, l in enumerate(lines[start:end], start + 1) if l.strip().startswith("|")]
        data = [(i, l) for i, l in rows[2:]] if len(rows) >= 2 else []
        if not data:
            loi.append("Mục 'Luật đã chốt' chưa có dòng nào.")
        for i, l in data:
            first = l.strip().strip("|").split("|")[0]
            if "{{" in first:
                continue  # đã báo ở bước 2
            if not NGAY.match(first):
                loi.append(f"Dòng {i}: luật đã chốt không có ngày ở cột đầu ({first.strip() or 'trống'}).")

    # 4. bí mật
    for i, l in enumerate(lines, 1):
        for pat, ten in BI_MAT:
            if re.search(pat, l):
                loi.append(f"Dòng {i}: {ten}. Xoá khỏi sổ, để trong file .env / trình quản lý mật khẩu.")
                break

    # 5. đường dẫn có thật không
    base = path.resolve().parent
    seen = set()
    for i, l in enumerate(lines, 1):
        for tok in re.findall(r"`([^`\n]+)`", l):
            t = tok.strip()
            if t in seen or "://" in t or " " in t or any(c in t for c in "<>{}*$|"):
                continue
            if not (("/" in t or "\\" in t) or t.lower().endswith(DUOI_FILE)):
                continue
            seen.add(t)
            if not (base / t).exists():
                nhac.append(f"Dòng {i}: không thấy `{t}` (tính từ {base.name}/).")

    print(f"Soát {path.name}: {len(loi)} lỗi, {len(nhac)} nhắc")
    for x in loi:
        print(f"  LỖI  {x}")
    for x in nhac:
        print(f"  NHẮC {x}")
    if not loi:
        print("Sổ tay đủ mục, không còn chỗ điền, luật có ngày, không thấy bí mật.")
    sys.exit(1 if loi else 0)


if __name__ == "__main__":
    main()
