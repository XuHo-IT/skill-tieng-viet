"""Đo caption đa nền tảng trước khi đăng.

    python do_caption.py <file.md> [--tiktok-app] [--khong-emoji]

File .md có các mục (mục nào thiếu thì bỏ qua):
    ## facebook
    ## instagram
    ## threads
    ## tiktok
    ## youtube-tieu-de
    ## youtube-mo-ta

Với mỗi mục, in số ký tự, độ dài kiểu Threads (emoji tính theo byte UTF-8), số hashtag, số emoji và OK / SỬA.
Mã thoát 1 nếu có ít nhất một mục SỬA, 2 nếu file không đọc được hoặc không có mục nào.
Giới hạn ghi nhận 11/12/2026, xem references/gioi-han-nen-tang.md; đổi số ở khối GIOI_HAN dưới đây.
"""
import argparse
import re
import sys
import unicodedata
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

# ky_tu: giới hạn cứng; hashtag: tối đa (None = không giới hạn cứng); goi_y: (số, lời nhắc) chỉ cảnh báo
GIOI_HAN = {
    "facebook": {"ky_tu": 63206, "hashtag": None, "goi_y_hashtag": 5, "can_cau_hoi": True},
    "instagram": {"ky_tu": 2200, "hashtag": 5, "can_cau_hoi": True},
    "threads": {"ky_tu": 500, "hashtag": 1, "kieu_threads": True, "can_cau_hoi": True},
    "tiktok": {"ky_tu": 2200, "ky_tu_app": 4000, "hashtag": None, "goi_y_hashtag": 6, "can_cau_hoi": True},
    "youtube-tieu-de": {"ky_tu": 100, "goi_y_ky_tu": 70, "hashtag": None, "goi_y_hashtag": 0},
    "youtube-mo-ta": {"ky_tu": 5000, "hashtag": 60, "goi_y_hashtag": 15, "can_cau_hoi": True},
}

HASHTAG = re.compile(r"(?<![\w&/])#(\w+)")
# Ký tự thuộc emoji: hình (So trong các dải emoji), cờ, biến thể FE0F, ZWJ, màu da, keycap.
EMOJI_RANGES = [(0x1F000, 0x1FAFF), (0x2600, 0x27BF), (0x2B00, 0x2BFF), (0x2300, 0x23FF),
                (0x1F1E6, 0x1F1FF), (0x3030, 0x3030), (0x303D, 0x303D), (0x3297, 0x3299)]
EMOJI_GLUE = {0x200D, 0xFE0F, 0xFE0E, 0x20E3} | set(range(0x1F3FB, 0x1F400)) | set(range(0xE0020, 0xE0080))


def la_emoji(ch):
    cp = ord(ch)
    return any(a <= cp <= b for a, b in EMOJI_RANGES)


def thuoc_emoji(ch):
    return la_emoji(ch) or ord(ch) in EMOJI_GLUE


def dem_emoji(s):
    """Số emoji (cụm ghép bằng ZWJ tính 1, cặp cờ tính 1)."""
    n, i, prev_zwj = 0, 0, False
    chars = list(s)
    while i < len(chars):
        cp = ord(chars[i])
        if la_emoji(chars[i]) and not (0x1F3FB <= cp <= 0x1F3FF):
            if not prev_zwj:
                n += 1
            if 0x1F1E6 <= cp <= 0x1F1FF and i + 1 < len(chars) and 0x1F1E6 <= ord(chars[i + 1]) <= 0x1F1FF:
                i += 1  # cờ = 2 ký tự chỉ vùng
            prev_zwj = False
        elif cp == 0x200D:
            prev_zwj = True
        i += 1
    return n


def do_dai_threads(s):
    """Chữ thường tính 1; mọi ký tự thuộc emoji tính bằng số byte UTF-8 (cách đếm an toàn theo tài liệu Threads)."""
    return sum(len(ch.encode("utf-8")) if thuoc_emoji(ch) else 1 for ch in s)


def doc_muc(text):
    muc, ten, buf = {}, None, []
    for line in text.splitlines():
        m = re.match(r"^##\s+(\S+)\s*$", line)
        if m:
            if ten:
                muc[ten] = "\n".join(buf).strip("\n")
            ten, buf = m.group(1).strip().lower(), []
        elif ten:
            buf.append(line)
    if ten:
        muc[ten] = "\n".join(buf).strip("\n")
    return muc


def kiem(ten, noi_dung, luat, args):
    s = noi_dung.strip()
    sua, chu_y = [], []
    ky_tu = len(s)
    threads_len = do_dai_threads(s)
    tags = HASHTAG.findall(s)
    emoji = dem_emoji(s)

    gioi_han = luat["ky_tu_app"] if (ten == "tiktok" and args.tiktok_app) else luat["ky_tu"]
    dem = threads_len if luat.get("kieu_threads") else ky_tu
    if dem > gioi_han:
        sua.append(f"dài {dem}/{gioi_han}, cần bớt {dem - gioi_han}")
    if luat.get("goi_y_ky_tu") and ky_tu > luat["goi_y_ky_tu"]:
        chu_y.append(f"trên {luat['goi_y_ky_tu']} ký tự dễ bị cắt trên điện thoại")
    if luat.get("hashtag") is not None and len(tags) > luat["hashtag"]:
        sua.append(f"{len(tags)} hashtag, tối đa {luat['hashtag']}")
    elif luat.get("goi_y_hashtag") is not None and len(tags) > luat["goi_y_hashtag"]:
        chu_y.append(f"{len(tags)} hashtag, nên ≤ {luat['goi_y_hashtag']}")
    trung = sorted({t for t in tags if [x.lower() for x in tags].count(t.lower()) > 1})
    if trung:
        chu_y.append("hashtag lặp: " + ", ".join("#" + t for t in trung))
    if args.khong_emoji and emoji:
        sua.append(f"có {emoji} emoji (đã chọn không dùng emoji)")
    if "**" in s or "__" in s or re.search(r"(?m)^#{1,6}\s", s):
        sua.append("còn định dạng Markdown (**, __, # tiêu đề) — mạng xã hội không hiện in đậm")
    if luat.get("can_cau_hoi") and "?" not in s:
        chu_y.append("chưa thấy câu hỏi kết")
    if not s:
        sua.append("mục trống")
    return {"ten": ten, "ky_tu": ky_tu, "threads": threads_len, "hashtag": len(tags), "emoji": emoji,
            "gioi_han": gioi_han, "sua": sua, "chu_y": chu_y}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--tiktok-app", action="store_true", help="đăng tay trong app TikTok: giới hạn 4.000 thay vì 2.200")
    ap.add_argument("--khong-emoji", action="store_true", help="báo SỬA nếu còn emoji")
    args = ap.parse_args()

    p = Path(args.file)
    try:
        raw = p.read_text(encoding="utf-8-sig")
    except (OSError, UnicodeDecodeError) as e:
        print(f"Không đọc được {p}: {e}")
        sys.exit(2)
    text = unicodedata.normalize("NFC", raw)
    if text != raw:
        print("Lưu ý: file có chữ ở dạng tổ hợp (NFD); đã chuẩn hoá NFC để đếm. Nên dán lại bản NFC trước khi đăng.\n")

    muc = doc_muc(text)
    if not muc:
        print("Không thấy mục nào. Đặt tiêu đề mục: ## facebook, ## instagram, ## threads, ## tiktok, "
              "## youtube-tieu-de, ## youtube-mo-ta")
        sys.exit(2)
    la = [k for k in muc if k not in GIOI_HAN]
    if la:
        print("Bỏ qua mục không biết: " + ", ".join(la) + "\n")

    kq = [kiem(k, v, GIOI_HAN[k], args) for k, v in muc.items() if k in GIOI_HAN]
    print(f"{'Mục':<16} {'Ký tự':>7} {'Threads':>8} {'Giới hạn':>9} {'Hashtag':>8} {'Emoji':>6}  Kết quả")
    print("-" * 70)
    for r in kq:
        ket = "SỬA" if r["sua"] else "OK"
        print(f"{r['ten']:<16} {r['ky_tu']:>7} {r['threads']:>8} {r['gioi_han']:>9} {r['hashtag']:>8} {r['emoji']:>6}  {ket}")
    print()
    for r in kq:
        for x in r["sua"]:
            print(f"[SỬA]   {r['ten']}: {x}")
        for x in r["chu_y"]:
            print(f"[CHÚ Ý] {r['ten']}: {x}")
    so_sua = sum(1 for r in kq if r["sua"])
    print(f"\n{len(kq)} mục, {so_sua} mục cần sửa." if so_sua else f"\n{len(kq)} mục, tất cả OK.")
    sys.exit(1 if so_sua else 0)


if __name__ == "__main__":
    main()
