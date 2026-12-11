"""So sánh sản phẩm từ research.json: giá theo đơn vị, giá trung vị, dấu hiệu đáng ngờ, chỗ còn thiếu.

    python so_sanh.py research.json                 # in bảng Markdown
    python so_sanh.py research.json --out bao-cao.md
    python so_sanh.py research.json --nguong-gia 0.7 --it-danh-gia 20 --gia-cu 14

Mẫu dữ liệu: ../references/mau-research.json. Chỉ dùng thư viện chuẩn của Python.
Mã thoát: 0 = chạy xong, 1 = có dấu hiệu cần xem, 2 = lỗi đầu vào.
"""
import argparse
import json
import statistics
import sys
from datetime import date
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

# Ngành hàng mà ở Việt Nam sản phẩm thường phải có số công bố / số đăng ký lưu hành.
CAN_SO_CONG_BO = {"my-pham", "thuc-pham", "tpcn", "me-va-be", "thiet-bi-y-te"}
# Ngành hàng mà bảo hành chính hãng là điều kiện mua quan trọng.
CAN_BAO_HANH = {"dien-tu", "gia-dung", "thiet-bi-y-te"}
TU_XACH_TAY = ("xách tay", "xach tay", "hàng xt", "nội địa", "noi dia", "không hộp", "fullbox lỗi")


def vnd(n):
    return f"{round(n):,}".replace(",", ".") + "₫" if isinstance(n, (int, float)) else "—"


def parse_date(s):
    try:
        return date.fromisoformat(str(s)[:10])
    except ValueError:
        return None


def crit_name(c):
    return c["name"] if isinstance(c, dict) else str(c)


def crit_better(c):
    return c.get("better") if isinstance(c, dict) else None


def number_of(v):
    """Lấy số đầu tiên trong '1.400 W', '3,5 lít', 1500 → float; không có thì None."""
    if isinstance(v, (int, float)):
        return float(v)
    s = str(v).strip()
    num, seen = "", False
    for ch in s:
        if ch.isdigit():
            num += ch
            seen = True
        elif ch in ".," and seen:
            num += ch
        elif seen:
            break
    if not num:
        return None
    num = num.rstrip(".,")
    # 1.400 (nghìn kiểu Việt) và 3,5 (thập phân kiểu Việt)
    if "," in num and "." in num:
        num = num.replace(".", "").replace(",", ".")
    elif "," in num:
        num = num.replace(",", ".")
    elif num.count(".") == 1 and len(num.split(".")[1]) == 3:
        num = num.replace(".", "")
    elif num.count(".") > 1:
        num = num.replace(".", "")
    try:
        return float(num)
    except ValueError:
        return None


def fact_values(v):
    """Giá trị một tiêu chí: chuỗi/số, hoặc danh sách [{value, source}] khi các nguồn ghi khác nhau."""
    if isinstance(v, list):
        return [(x.get("value") if isinstance(x, dict) else x, x.get("source", "") if isinstance(x, dict) else "")
                for x in v]
    return [(v, "")]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--out")
    ap.add_argument("--nguong-gia", type=float, default=0.7, help="giá < tỉ lệ này × giá trung vị thì cảnh báo (mặc định 0.7)")
    ap.add_argument("--it-danh-gia", type=int, default=20, help="dưới số đánh giá này thì coi sao chỉ để tham khảo (mặc định 20)")
    ap.add_argument("--gia-cu", type=int, default=14, help="giá ghi cách ngày kiểm hơn số ngày này là cũ (mặc định 14)")
    ap.add_argument("--giam-ao", type=float, default=0.5, help="giảm giá so với giá gạch vượt tỉ lệ này thì nhắc kiểm (mặc định 0.5)")
    a = ap.parse_args()

    try:
        data = json.loads(Path(a.file).read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        print(f"Không đọc được {a.file}: {e}", file=sys.stderr)
        sys.exit(2)
    products = data.get("products") or []
    if len(products) < 2:
        print("Cần ít nhất 2 sản phẩm trong 'products'.", file=sys.stderr)
        sys.exit(2)

    checked = parse_date(data.get("checked")) or date.today()
    category = data.get("category", "")
    criteria = data.get("criteria") or []
    flags, gaps = [], list(data.get("gaps") or [])
    out = []
    out.append(f"# {data.get('topic', 'So sánh sản phẩm')}")
    out.append("")
    out.append(f"Ngày kiểm: {checked.strftime('%d/%m/%Y')} · Ngành hàng: `{category or 'chưa ghi'}`"
               + (f" · Nhu cầu: {data['need']}" if data.get("need") else ""))
    if data.get("sample"):
        out.append("")
        out.append(f"> **Dữ liệu ví dụ:** {data['sample']}")
    out.append("")

    # ---------- bảng thông số
    names = [p.get("id", f"SP{i+1}") for i, p in enumerate(products)]
    out.append("## Thông số")
    out.append("")
    out.append("| Tiêu chí | " + " | ".join(f"{n}: {p.get('name', '')}" for n, p in zip(names, products)) + " |")
    out.append("|---" * (len(products) + 1) + "|")
    for c in criteria:
        cname, better = crit_name(c), crit_better(c)
        cells, nums = [], []
        for p in products:
            raw = (p.get("facts") or {}).get(cname)
            if raw is None or raw == "":
                cells.append("**thiếu**")
                nums.append(None)
                gaps.append(f"{p.get('id')}: chưa có '{cname}'")
                continue
            vals = fact_values(raw)
            distinct = {str(v) for v, _ in vals}
            if len(distinct) > 1:
                cells.append(" / ".join(f"{v} ({s})" if s else str(v) for v, s in vals) + " ⚠")
                flags.append(f"{p.get('id')}: '{cname}' mỗi nguồn ghi một khác ({'; '.join(distinct)}). "
                             "Đọc kỹ nhãn hoặc hỏi hãng trước khi so.")
                nums.append(None)
            else:
                cells.append(str(vals[0][0]))
                nums.append(number_of(vals[0][0]))
        if better in ("cao", "thap") and all(n is not None for n in nums) and len(set(nums)) > 1:
            best = max(nums) if better == "cao" else min(nums)
            cells = [f"**{c}** ▲" if n == best else c for c, n in zip(cells, nums)]
        out.append(f"| {cname} | " + " | ".join(cells) + " |")
    for key, label in (("origin", "Xuất xứ"), ("warranty", "Bảo hành"), ("reg_no", "Số công bố / đăng ký")):
        out.append(f"| {label} | " + " | ".join(str(p.get(key) or "—") for p in products) + " |")
    out.append("")
    out.append("▲ = nhỉnh hơn ở tiêu chí đó, chỉ đánh dấu khi số liệu so được. ⚠ = các nguồn ghi khác nhau.")
    out.append("")

    # ---------- bảng giá
    out.append("## Giá (ghi kèm ngày và nơi bán)")
    out.append("")
    out.append("| SP | Nơi bán | Chính hãng? | Giá bán | Giá gạch | Phí ship | Tổng | Giá theo đơn vị | Ngày ghi |")
    out.append("|---|---|---|---|---|---|---|---|---|")
    summary = []
    for p in products:
        pid = p.get("id")
        unit = p.get("unit_qty") or {}
        qty, uname = unit.get("qty"), unit.get("unit", "")
        offers = p.get("prices") or []
        totals = []
        for o in offers:
            price = o.get("price")
            if not isinstance(price, (int, float)):
                gaps.append(f"{pid}: giá ở '{o.get('shop')}' không phải số")
                continue
            ship = o.get("shipping") or 0
            total = price + ship
            totals.append(total)
            per = f"{vnd(total / qty)}/{uname}" if qty else "—"
            d = parse_date(o.get("date"))
            out.append(f"| {pid} | {o.get('shop', '?')} | {'có' if o.get('official') else 'không/chưa rõ'} | {vnd(price)} | "
                       f"{vnd(o.get('list_price'))} | {vnd(ship) if ship else '0'} | {vnd(total)} | {per} | "
                       f"{d.strftime('%d/%m/%Y') if d else '**thiếu ngày**'} |")
            if not d:
                flags.append(f"{pid} @ {o.get('shop')}: giá không có ngày ghi, không dùng để kết luận.")
            elif (checked - d).days > a.gia_cu:
                flags.append(f"{pid} @ {o.get('shop')}: giá ghi ngày {d.strftime('%d/%m/%Y')}, cũ hơn {a.gia_cu} ngày. Kiểm lại.")
            lp = o.get("list_price")
            if isinstance(lp, (int, float)) and lp > 0 and 1 - price / lp > a.giam_ao:
                flags.append(f"{pid} @ {o.get('shop')}: giảm {round((1 - price / lp) * 100)}% so với giá gạch. "
                             "Giá gạch có thể bị đẩy lên; so với giá ở nơi khác thay vì tin % giảm.")
            note = (o.get("note") or "").lower()
            if any(t in note for t in TU_XACH_TAY) or "không có tem" in note or "không tem" in note:
                flags.append(f"{pid} @ {o.get('shop')}: ghi '{o.get('note')}'. Hàng không qua nhập khẩu chính ngạch thì "
                             "không có nhãn phụ tiếng Việt, khó đổi trả và khó biết thật giả.")
            elif category in CAN_BAO_HANH and (any(t in note for t in TU_XACH_TAY) or o.get("official") is False and "bảo hành" not in note):
                flags.append(f"{pid} @ {o.get('shop')}: không phải nơi bán chính hãng hoặc là hàng xách tay; "
                             "đồ cần bảo hành nên hỏi rõ ai bảo hành, ở đâu.")
        if totals:
            med = statistics.median(totals)
            lo = min(totals)
            summary.append((pid, med, lo, (lo / qty) if qty else None, uname))
            if len(totals) >= 2:
                for o in offers:
                    if isinstance(o.get("price"), (int, float)):
                        t = o["price"] + (o.get("shipping") or 0)
                        if t < a.nguong_gia * med:
                            flags.append(f"{pid} @ {o.get('shop')}: giá {vnd(t)} thấp hơn {round(a.nguong_gia * 100)}% giá trung vị "
                                         f"({vnd(med)}). Kiểm tra shop, tem, hoá đơn trước khi mua.")
            else:
                gaps.append(f"{pid}: mới có giá ở 1 nơi, chưa so được giá trung vị")
        else:
            gaps.append(f"{pid}: chưa có giá")
    out.append("")
    if summary:
        out.append("| SP | Giá trung vị | Giá thấp nhất | Thấp nhất theo đơn vị |")
        out.append("|---|---|---|---|")
        for pid, med, lo, per, uname in summary:
            out.append(f"| {pid} | {vnd(med)} | {vnd(lo)} | {vnd(per) + '/' + uname if per else '—'} |")
        out.append("")

    # ---------- đánh giá
    out.append("## Đánh giá (chỉ để tham khảo)")
    out.append("")
    for p in products:
        for r in p.get("rating") or []:
            n = r.get("reviews")
            line = f"- {p.get('id')} @ {r.get('shop', '?')}: {r.get('stars', '?')}★ từ {n if n is not None else '?'} đánh giá"
            if r.get("sold"):
                line += f", đã bán {r['sold']}"
            out.append(line)
            if isinstance(n, int) and n < a.it_danh_gia:
                flags.append(f"{p.get('id')} @ {r.get('shop')}: chỉ {n} đánh giá, điểm sao chưa nói lên nhiều.")
            if r.get("note"):
                flags.append(f"{p.get('id')} @ {r.get('shop')}: {r['note']}")
        if not p.get("rating"):
            gaps.append(f"{p.get('id')}: chưa có đánh giá")
    out.append("")

    # ---------- luật theo ngành
    for p in products:
        if category in CAN_SO_CONG_BO and not p.get("reg_no"):
            flags.append(f"{p.get('id')}: ngành `{category}` nhưng chưa thấy số công bố / số đăng ký. "
                         "Tra cổng công bố của cơ quan quản lý hoặc hỏi shop ảnh nhãn phụ tiếng Việt.")
        if category in CAN_BAO_HANH and not p.get("warranty"):
            flags.append(f"{p.get('id')}: chưa rõ bảo hành chính hãng.")

    out.append("## Dấu hiệu cần xem kỹ")
    out.append("")
    out += [f"- {f}" for f in dict.fromkeys(flags)] or ["- Không thấy dấu hiệu nào theo các luật tự động. Vẫn đọc checklist trong SKILL.md."]
    out.append("")
    out.append("## Còn thiếu")
    out.append("")
    out += [f"- {g}" for g in dict.fromkeys(gaps)] or ["- Không."]
    out.append("")
    if data.get("claims"):
        out.append("## Nhận định có nguồn")
        out.append("")
        out += [f"- {c.get('text')} — {c.get('source')}" for c in data["claims"]]
        out.append("")
    out.append("_Giá và tồn kho đổi theo ngày. Bảng này là ảnh chụp tại ngày kiểm, không phải lời khuyên mua._")

    text = "\n".join(out) + "\n"
    if a.out:
        Path(a.out).write_text(text, encoding="utf-8")
        print(f"Đã ghi {a.out} ({len(dict.fromkeys(flags))} dấu hiệu, {len(dict.fromkeys(gaps))} chỗ thiếu)")
    else:
        print(text)
    sys.exit(1 if flags else 0)


if __name__ == "__main__":
    main()
