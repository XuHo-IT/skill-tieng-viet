"""Đo nhanh hook video ngắn tiếng Việt — công cụ hỗ trợ thang chấm trong SKILL.md, KHÔNG phải giám khảo.

    python cham_hook.py hooks.txt                        # mỗi dòng một hook (dòng trống, dòng bắt đầu bằng # bị bỏ qua)
    python cham_hook.py "Hook 1" "Hook 2"
    python cham_hook.py hooks.txt --toc-do 3.5           # tốc độ đọc, âm tiết/giây (mặc định 4.0)
    python cham_hook.py hooks.txt --json ketqua.json     # lưu kết quả dạng JSON

Script đo được 4 trong 7 tiêu chí (mỗi cái 0–2, tổng 8): Nói trong 3 giây, Cụ thể, Tò mò, Đúng người — bằng luật đơn giản.
Ba tiêu chí còn lại (Rõ, Giữ lời, Khớp hình) cần xem nội dung video nên phải tự chấm.
Cờ LUẬT: có từ trong scripts/tu-rui-ro.json → xét lại theo references/tu-cam-va-rui-ro.md (có căn cứ thì giữ, không thì loại).
"""
import argparse
import json
import math
import re
import sys
import unicodedata
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

HERE = Path(__file__).resolve().parent
TU = json.loads((HERE / "tu-rui-ro.json").read_text(encoding="utf-8"))

SO_CHU = {"một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười", "mươi", "trăm", "nghìn", "ngàn",
          "triệu", "tỷ", "tỉ", "nửa", "rưỡi"}
TO_MO = ["?", "vì sao", "tại sao", "sao lại", "hoá ra", "hóa ra", "thật ra", "nhưng", "mà vẫn", "đừng", "sai", "không phải",
         "ai ngờ", "khác nhau", "chênh", "lý do", "bí mật", "thử", "trước khi", "nếu chưa", "chưa ai", "chỉ", "chưa tới",
         "mà còn", "khỏi", "thay vì"]
GOI_NGUOI = ["ai đang", "nếu bạn", "bạn nào", "người đang", "mẹ bỉm", "các mẹ", "chị em", "anh em", "sinh viên",
             "dân văn phòng", "chủ shop", "chủ quán", "người mới", "ai hay", "ai mới", "nhà có", "người thuê", "bố mẹ",
             "sếp", "con bạn", "nhà bạn", "da bạn", "tóc bạn", "ví bạn"]
DON_VI = re.compile(r"(\d[\d.,]*)\s*(%|k|đ|tr|triệu|nghìn|m²|m2|kg|g|ml|phút|giây|ngày|tuần|tháng|năm)?", re.I)


def chua(text, cum):
    return re.search(r"(?<!\w)" + re.escape(cum) + r"(?!\w)", text) is not None


def am_tiet_so(tu):
    """Ước lượng số âm tiết khi đọc một con số (vd 1.290.000 → 'một triệu hai trăm chín mươi nghìn')."""
    d = re.sub(r"\D", "", tu)
    if not d:
        return 0
    n = len(d.lstrip("0")) or 1
    if n == 1:
        return 1
    if n == 2:
        return 2
    nhom = math.ceil(n / 3)
    return 3 * nhom + (nhom - 1)


def dem_am_tiet(text):
    tong = 0
    for tok in text.split():
        if re.search(r"\d", tok):
            tong += am_tiet_so(tok)
            if "%" in tok:
                tong += 2  # "phần trăm"
            elif re.search(r"\d(k|đ)\b", tok, re.I):
                tong += 1
        elif re.search(r"\w", tok):
            tong += 1
    return tong


def cham(hook, toc_do):
    goc = unicodedata.normalize("NFC", hook.strip())
    t = goc.lower()
    am = dem_am_tiet(goc)
    giay = am / toc_do
    co = []

    s_giay = 2 if giay <= 3.0 else (1 if giay <= 3.75 else 0)

    co_so = bool(re.search(r"\d", t)) or any(chua(t, w) for w in SO_CHU)
    trong = [w for w in TU["tu_trong_nghia"] if chua(t, w)]
    if co_so:
        s_cu_the = 2
    elif trong:
        s_cu_the = 0
        co.append("từ trống nghĩa: " + ", ".join(trong))
    else:
        s_cu_the = 1

    s_to_mo = 2 if any((m in t) if m == "?" else chua(t, m) for m in TO_MO) else 0
    if s_to_mo == 0 and re.search(r"(?<!\w)(mình|tôi|tui)(?!\w)", t):
        s_to_mo = 1  # kể trải nghiệm thật thường gợi tò mò vừa phải

    if any(chua(t, w) for w in GOI_NGUOI):
        s_nguoi = 2
    elif chua(t, "bạn") or chua(t, "mọi người"):
        s_nguoi = 1
    else:
        s_nguoi = 0

    sach = t
    for w in TU.get("ngoai_le", []):
        sach = re.sub(r"(?<!\w)" + re.escape(w) + r"(?!\w)", " ", sach)
    luat = []
    for nhom, ds in TU["rui_ro_luat"].items():
        luat += [f"{w} ({nhom})" for w in ds if chua(sach, w)]
    giat = [w for w in TU["giat_tit"] if chua(t, w)]
    if luat:
        co.append("LUẬT: " + ", ".join(luat))
    if giat:
        co.append("giật tít: " + ", ".join(giat))
    if re.match(r"^(xin chào|chào|hello|hi|hôm nay mình|hôm nay tôi)", t):
        co.append("mở bằng lời chào/giới thiệu: mất giây đầu")
        s_to_mo = min(s_to_mo, 1)

    diem = s_giay + s_cu_the + s_to_mo + s_nguoi - min(len(giat), 2)
    diem = max(diem, 0)
    return {"hook": goc, "am_tiet": am, "giay": round(giay, 1), "noi_3_giay": s_giay, "cu_the": s_cu_the,
            "to_mo": s_to_mo, "dung_nguoi": s_nguoi, "diem_do": diem, "can_xet_luat": bool(luat), "co": co}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dau_vao", nargs="+", help="file .txt (mỗi dòng một hook) hoặc các hook trong ngoặc kép")
    ap.add_argument("--toc-do", type=float, default=4.0, help="âm tiết mỗi giây (3.5 chậm, 4.0 vừa, 4.5 nhanh)")
    ap.add_argument("--json", help="lưu kết quả ra file JSON")
    a = ap.parse_args()
    if not 2.0 <= a.toc_do <= 7.0:
        ap.error("--toc-do nên trong khoảng 2–7 âm tiết/giây")

    hooks = []
    for x in a.dau_vao:
        p = Path(x)
        if p.suffix.lower() in (".txt", ".md") and not p.is_file():
            print(f"Không thấy file {x}.")
            sys.exit(2)
        if p.suffix.lower() in (".txt", ".md"):
            hooks += [re.sub(r"^\s*([-*]|\d+[.)])\s+", "", l).strip()
                      for l in p.read_text(encoding="utf-8-sig").splitlines()
                      if l.strip() and not l.lstrip().startswith("#")]
        else:
            hooks.append(x)
    if not hooks:
        print("Không có hook nào để chấm.")
        sys.exit(2)

    kq = [cham(h, a.toc_do) for h in hooks]
    print(f"Tốc độ đọc giả định: {a.toc_do} âm tiết/giây (3 giây ≈ {int(3 * a.toc_do)} âm tiết)\n")
    print(f"{'#':>2}  {'Âm tiết':>7} {'Giây':>5}  {'3s':>2} {'Cụ thể':>6} {'Tò mò':>5} {'Đúng người':>10}  {'Đo /8':>5}  Hook")
    print("-" * 100)
    for i, r in enumerate(kq, 1):
        canh = " [LUẬT?]" if r["can_xet_luat"] else ""
        print(f"{i:>2}  {r['am_tiet']:>7} {r['giay']:>5}  {r['noi_3_giay']:>2} {r['cu_the']:>6} {r['to_mo']:>5} "
              f"{r['dung_nguoi']:>10}  {r['diem_do']:>5}  {r['hook']}{canh}")
    print()
    for i, r in enumerate(kq, 1):
        for c in r["co"]:
            print(f"  #{i}: {c}")
    print("\nĐây là điểm đo tự động (luật đơn giản), không phải điểm cuối. Còn 3 tiêu chí phải tự chấm bằng nội dung video:"
          "\nRõ, Giữ lời, Khớp hình (0–2 mỗi cái). Hook có [LUẬT?] phải xét lại theo references/tu-cam-va-rui-ro.md.")
    if a.json:
        Path(a.json).write_text(json.dumps({"toc_do": a.toc_do, "ket_qua": kq}, ensure_ascii=False, indent=1),
                                encoding="utf-8")
        print(f"Đã lưu {a.json}")


if __name__ == "__main__":
    main()
