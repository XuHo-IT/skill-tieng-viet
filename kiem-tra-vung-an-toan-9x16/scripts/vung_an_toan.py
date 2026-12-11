"""Kiểm tra vùng an toàn của video/ảnh dọc cho TikTok, Reels, Shorts và bài ảnh 4:5.

    python vung_an_toan.py anh   <ảnh> [--nen chung|tiktok|reels|shorts|do-tay|the-4x5|tat-ca] [--out file.jpg]
    python vung_an_toan.py video <video.mp4> [--so-khung 6] [--nen chung] [--out bang.jpg]
    python vung_an_toan.py kiem  <ảnh|video> [--nen tat-ca] [--so-khung 6] [--nguong 0.06]
    python vung_an_toan.py hop   <hop.json> [--nen tat-ca]
    python vung_an_toan.py mau   [--thu-muc mau-vung-an-toan]

Đỏ = vùng bị giao diện app che hoặc bị cắt trên máy màn hình dài. Viền xanh = nơi đặt chữ, mặt người, logo.
Số liệu nằm trong vung-an-toan.json cạnh script (có nguồn, ngày); là ước lượng giao diện app, luôn xem lại trong app.
Cần Pillow (pip install pillow). Chế độ video cần ffmpeg + ffprobe trong PATH.
Mã thoát: 0 ổn, 1 có cảnh báo, 2 lỗi đầu vào.
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

try:
    from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
except ImportError:
    print("Thiếu Pillow. Cài bằng: pip install pillow", file=sys.stderr)
    sys.exit(2)

HERE = Path(__file__).resolve().parent
CFG = json.loads((HERE / "vung-an-toan.json").read_text(encoding="utf-8"))["ho_so"]
VIDEO_EXT = {".mp4", ".mov", ".webm", ".mkv", ".m4v", ".avi"}
DOC = ["tiktok", "reels", "shorts", "do-tay"]
RED = (255, 40, 40, 90)
GREEN = (0, 230, 120, 255)


def loi(msg):
    print("LỖI: " + msg, file=sys.stderr)
    sys.exit(2)


def font(size):
    for name in ("arial.ttf", "Arial.ttf", "DejaVuSans.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf",
                 "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "segoeui.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def ho_so(ten):
    """Trả về (tên hiển thị, khung, danh sách vùng đỏ) của một hồ sơ; hồ sơ 'gop' thì gộp các vùng."""
    if ten not in CFG:
        loi(f"không có hồ sơ '{ten}'. Có: {', '.join(CFG)}")
    p = CFG[ten]
    if "gop" in p:
        zones = []
        for sub in p["gop"]:
            _, khung, zs = ho_so(sub)
            zones += [dict(z, ten=f"{z['ten']} ({sub})") for z in zs]
        return p["ten"], khung, zones
    return p["ten"], p["khung"], p["vung_do"]


def ty_le(w, h):
    r = w / h
    if abs(r - 9 / 16) < 0.01:
        return "9:16"
    if abs(r - 4 / 5) < 0.01:
        return "4:5"
    return None


def chon_ho_so(nen, w, h):
    """'tat-ca' → mọi hồ sơ hợp tỉ lệ; mặc định: chung (9:16) hoặc the-4x5 (4:5)."""
    tl = ty_le(w, h)
    if tl is None:
        print(f"CẢNH BÁO: ảnh {w}x{h} không phải 9:16 hay 4:5 — app sẽ cắt hoặc thêm viền đen; số vùng an toàn chỉ còn gần đúng.")
    if nen == "tat-ca":
        return ["the-4x5"] if tl == "4:5" else DOC
    if nen:
        khung = ho_so(nen)[1]
        if tl and ty_le(*khung) != tl:
            print(f"CẢNH BÁO: hồ sơ '{nen}' dành cho khung {khung[0]}x{khung[1]}, ảnh là {tl}.")
        return [nen]
    return ["the-4x5"] if tl == "4:5" else ["chung"]


def scale_zones(ten, w, h):
    name, khung, zones = ho_so(ten)
    sx, sy = w / khung[0], h / khung[1]
    out = []
    for z in zones:
        x0, y0, x1, y1 = z["hop"]
        out.append({**z, "px": (round(x0 * sx), round(y0 * sy), round(x1 * sx), round(y1 * sy))})
    return name, out


def mask_do(w, h, zones):
    m = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(m)
    for z in zones:
        x0, y0, x1, y1 = z["px"]
        d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=255)
    return m


def ve_lop(w, h, ten, nhan=True):
    """Lớp RGBA trong suốt: đỏ ở vùng bị che, viền xanh quanh vùng an toàn, nhãn tên hồ sơ."""
    name, zones = scale_zones(ten, w, h)
    m = mask_do(w, h, zones)
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    layer.paste(Image.new("RGBA", (w, h), RED), mask=m)
    # Viền vùng an toàn = mép của phần không đỏ.
    t = max(2, round(w / 360))
    edge = ImageOps.invert(m).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(2 * t + 1))
    edge = Image.composite(edge, Image.new("L", (w, h), 0), ImageOps.invert(m))
    layer.paste(Image.new("RGBA", (w, h), GREEN), mask=edge.point(lambda v: 255 if v > 20 else 0))
    if nhan:
        d = ImageDraw.Draw(layer)
        f = font(max(14, round(w / 30)))
        d.text((round(w * 0.04), round(h * 0.015)), name, font=f, fill=(255, 255, 255, 255),
               stroke_width=max(1, round(w / 540)), stroke_fill=(0, 0, 0, 255))
    return layer


def phu(im, ten):
    im = im.convert("RGBA")
    return Image.alpha_composite(im, ve_lop(im.width, im.height, ten)).convert("RGB")


def ghep_ngang(imgs, labels=None, cao=640):
    thumbs = [ImageOps.contain(i, (10_000, cao)) for i in imgs]
    pad = 12
    lab_h = 34 if labels else 0
    W = sum(t.width for t in thumbs) + pad * (len(thumbs) + 1)
    sheet = Image.new("RGB", (W, cao + 2 * pad + lab_h), (24, 24, 28))
    x = pad
    d = ImageDraw.Draw(sheet)
    f = font(20)
    for i, t in enumerate(thumbs):
        sheet.paste(t, (x, pad))
        if labels:
            d.text((x, pad + cao + 6), labels[i], font=f, fill=(235, 235, 235))
        x += t.width + pad
    return sheet


def luu(im, out):
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.suffix.lower() in (".jpg", ".jpeg"):
        im.convert("RGB").save(out, "JPEG", quality=85)
    else:
        im.save(out)
    print(out)


# ------------------------------------------------------------------ video

def can_ffmpeg():
    for exe in ("ffmpeg", "ffprobe"):
        if not shutil.which(exe):
            loi(f"không thấy {exe} trong PATH. Cài ffmpeg (https://ffmpeg.org/download.html) rồi chạy lại.")


def thoi_luong(video):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                       capture_output=True, text=True)
    try:
        return float(p.stdout.strip())
    except ValueError:
        loi(f"ffprobe không đọc được thời lượng của {video}: {p.stderr.strip()[:200]}")


def lay_khung(video, n, tmp):
    can_ffmpeg()
    dur = thoi_luong(video)
    frames = []
    for i in range(n):
        t = dur * (i + 0.5) / n
        out = Path(tmp) / f"khung{i:02d}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1", str(out)],
                       capture_output=True)
        if out.exists():
            frames.append((t, Image.open(out).convert("RGB")))
    if not frames:
        loi("không lấy được khung hình nào từ video.")
    return frames


# ------------------------------------------------------------------ heuristic

def mat_do_canh(im):
    """Ảnh mức xám → tỉ lệ điểm cạnh mạnh (chữ, logo, chi tiết sắc nét cho mật độ cao)."""
    g = im.convert("L")
    if g.width > 720:
        g = g.resize((720, round(g.height * 720 / g.width)))
    e = g.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 60 else 0)
    # Bộ lọc cạnh luôn tạo viền giả ở mép ảnh: xoá 2 px quanh mép.
    d = ImageDraw.Draw(e)
    d.rectangle([0, 0, e.width - 1, e.height - 1], outline=0, width=2)
    return e


def kiem_anh(im, profiles, nguong):
    """Chia mỗi vùng đỏ thành ô vuông nhỏ (cạnh = 1/24 chiều cao); ô nào có tỉ lệ điểm cạnh > ngưỡng thì báo.
    Chia ô để một dòng chữ nhỏ trong vùng lớn vẫn bị bắt, thay vì bị pha loãng khi lấy trung bình cả vùng."""
    e = mat_do_canh(im)
    W, H = e.size
    o = max(8, H // 24)
    canh_bao = []
    for ten in profiles:
        name, zones = scale_zones(ten, W, H)
        for z in zones:
            x0, y0, x1, y1 = z["px"]
            if x1 - x0 < 2 or y1 - y0 < 2:
                continue
            tot, cho = 0.0, None
            for ty in range(y0, y1, o):
                for tx in range(x0, x1, o):
                    box = (tx, ty, min(tx + o, x1), min(ty + o, y1))
                    c = e.crop(box)
                    n = c.width * c.height
                    if n < o * o // 4:
                        continue
                    r = c.histogram()[255] / n
                    if r > tot:
                        tot, cho = r, box
            if tot > nguong:
                sx, sy = im.width / W, im.height / H
                vi_tri = (round(cho[0] * sx), round(cho[1] * sy))
                canh_bao.append((name, z["ten"], z["mo_ta"], tot, vi_tri))
    return canh_bao


# ------------------------------------------------------------------ lệnh

def mo_anh(p):
    p = Path(p)
    if not p.exists():
        loi(f"không thấy file {p}")
    try:
        return Image.open(p).convert("RGB")
    except OSError:
        loi(f"không mở được ảnh {p}")


def cmd_anh(a):
    im = mo_anh(a.file)
    profiles = chon_ho_so(a.nen, im.width, im.height)
    outs = [phu(im, t) for t in profiles]
    res = outs[0] if len(outs) == 1 else ghep_ngang(outs, profiles)
    luu(res, a.out or Path(a.file).with_name(Path(a.file).stem + "-vung-an-toan.jpg"))


def cmd_video(a):
    v = Path(a.file)
    if not v.exists():
        loi(f"không thấy file {v}")
    with tempfile.TemporaryDirectory() as tmp:
        frames = lay_khung(v, a.so_khung, tmp)
        w, h = frames[0][1].size
        profiles = chon_ho_so(a.nen if a.nen != "tat-ca" else None, w, h)
        imgs = [phu(f, profiles[0]) for _, f in frames]
        labels = [f"{t:.1f}s" for t, _ in frames]
        sheet = ghep_ngang(imgs, labels, cao=560)
    luu(sheet, a.out or v.with_name(v.stem + "-vung-an-toan.jpg"))


def cmd_kiem(a):
    p = Path(a.file)
    if not p.exists():
        loi(f"không thấy file {p}")
    print("Kiểm tra TỰ ĐỘNG theo mật độ cạnh (ước lượng): vùng đỏ có nhiều nét sắc thường là chữ, logo, mặt người.")
    print("Nền nhiều chi tiết (lá cây, vải hoa) cũng có thể bị báo. Mở ảnh phủ (lệnh `anh`/`video`) để xác nhận bằng mắt.\n")
    if p.suffix.lower() in VIDEO_EXT:
        with tempfile.TemporaryDirectory() as tmp:
            frames = lay_khung(p, a.so_khung, tmp)
    else:
        frames = [(None, mo_anh(p))]
    tong = 0
    for t, im in frames:
        profiles = chon_ho_so(a.nen, im.width, im.height)
        cb = kiem_anh(im, profiles, a.nguong)
        nhan = f"Khung {t:.1f}s" if t is not None else "Ảnh"
        if not cb:
            print(f"{nhan}: OK")
            continue
        tong += len(cb)
        print(f"{nhan}: {len(cb)} cảnh báo")
        for name, zone, mo_ta, r, (x, y) in cb:
            print(f"  - {name} · vùng {zone} ({mo_ta}): ô quanh x={x}, y={y} có mật độ nét {r:.0%}")
    print(f"\nTổng: {tong} cảnh báo." if tong else "\nKhông thấy chi tiết đáng ngờ trong vùng bị che.")
    sys.exit(1 if tong else 0)


def cmd_hop(a):
    p = Path(a.file)
    if not p.exists():
        loi(f"không thấy file {p}")
    try:
        spec = json.loads(p.read_text(encoding="utf-8"))
    except ValueError as e:
        loi(f"{p} không phải JSON hợp lệ: {e}")
    W, H = spec.get("kich_thuoc", [1080, 1920])
    profiles = chon_ho_so(a.nen, W, H)
    xung_dot = 0
    for ten in profiles:
        name, zones = scale_zones(ten, W, H)
        print(f"## {name}")
        for el in spec.get("phan_tu", []):
            x, y, w, h = el["x"], el["y"], el["w"], el["h"]
            area = max(1, w * h)
            hit = []
            for z in zones:
                x0, y0, x1, y1 = z["px"]
                ix = max(0, min(x + w, x1) - max(x, x0))
                iy = max(0, min(y + h, y1) - max(y, y0))
                if ix * iy:
                    hit.append(f"{z['ten']} {ix * iy / area:.0%}")
            if hit:
                xung_dot += 1
                print(f"  SỬA  {el.get('ten', '?')}: lấn vùng " + ", ".join(hit))
            else:
                print(f"  OK   {el.get('ten', '?')}")
    sys.exit(1 if xung_dot else 0)


def cmd_mau(a):
    out = Path(a.thu_muc)
    out.mkdir(parents=True, exist_ok=True)
    for ten, p in CFG.items():
        khung = ho_so(ten)[1]
        layer = ve_lop(khung[0], khung[1], ten)
        f = out / f"vung-an-toan-{ten}-{khung[0]}x{khung[1]}.png"
        layer.save(f)
        print(f)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    nen_help = "hồ sơ: " + ", ".join(CFG) + ", tat-ca"
    p = sub.add_parser("anh", help="phủ vùng an toàn lên một ảnh")
    p.add_argument("file")
    p.add_argument("--nen", help=nen_help)
    p.add_argument("--out")
    p = sub.add_parser("video", help="lấy vài khung của video, phủ vùng an toàn, ghép một bảng")
    p.add_argument("file")
    p.add_argument("--so-khung", type=int, default=6)
    p.add_argument("--nen", help=nen_help)
    p.add_argument("--out")
    p = sub.add_parser("kiem", help="tự báo chữ/chi tiết nằm trong vùng bị che (ước lượng)")
    p.add_argument("file")
    p.add_argument("--nen", default="tat-ca", help=nen_help)
    p.add_argument("--so-khung", type=int, default=6)
    p.add_argument("--nguong", type=float, default=0.06, help="tỉ lệ điểm cạnh trong một ô để báo (mặc định 0.06)")
    p = sub.add_parser("hop", help="kiểm các hộp phần tử (tiêu đề, phụ đề, logo, mặt) trong file JSON")
    p.add_argument("file")
    p.add_argument("--nen", default="tat-ca", help=nen_help)
    p = sub.add_parser("mau", help="xuất ảnh PNG trong suốt làm lớp hướng dẫn cho CapCut/Canva")
    p.add_argument("--thu-muc", default="mau-vung-an-toan")
    a = ap.parse_args()
    {"anh": cmd_anh, "video": cmd_video, "kiem": cmd_kiem, "hop": cmd_hop, "mau": cmd_mau}[a.cmd](a)


if __name__ == "__main__":
    main()
