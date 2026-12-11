"""Xếp lịch đăng bài cho nhiều kênh theo khung giờ cao điểm, rồi soát lỗi lịch.

    python lap_lich.py ke-hoach.json --out lich               # ra lich.md, lich.json, lich.ics
    python lap_lich.py bai.csv --config cau-hinh.json --out lich --seed 7
    python lap_lich.py ke-hoach.json --da-lam da-lam.json     # cảnh báo bài trùng bài đã làm

Giờ trong file là giờ Việt Nam (UTC+7, không đổi giờ mùa hè). Đầu ra có cả giờ VN và giờ UTC.
Cùng đầu vào + cùng --seed thì ra cùng lịch. Mẫu đầu vào: ../references/mau-ke-hoach.json.
Mã thoát: 0 = lịch sạch, 1 = có cảnh báo cần xem, 2 = lỗi đầu vào. Chỉ dùng thư viện chuẩn.
"""
import argparse
import csv
import json
import math
import random
import re
import sys
import unicodedata
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

VN = timezone(timedelta(hours=7))
MAC_DINH = {
    "slots": ["12:00", "18:00", "21:00"],          # mốc cao điểm
    "extra_slots": ["08:00", "15:00", "23:00"],    # dùng khi một ngày nhiều bài hơn số mốc
    "peak_priority": ["21:00", "12:00", "18:00"],  # ít bài thì lấp mốc nào trước
    "jitter": 25,                                   # lệch ngẫu nhiên ± phút quanh mốc
    "avoid_minutes": [0, 30],                       # không rơi đúng :00, :30
    "min_gap": 60,                                  # hai bài cùng kênh cách nhau ít nhất (phút)
    "allow_now": True,                              # bài nóng nhất của ngày đầu được đăng ngay
    "caps_24h": {"facebook": 30, "instagram": 50, "tiktok": 15, "threads": 250},
    "per_day": {},                                  # trần riêng mỗi kênh mỗi ngày, vd {"facebook": 2}
    "monthly_quota": {},                            # vd {"meta": {"channels": ["facebook","instagram"], "limit": 200, "used": 40}}
}


def khong_dau(s):
    s = unicodedata.normalize("NFD", (s or "").replace("đ", "d").replace("Đ", "D"))
    return "".join(c for c in s if unicodedata.category(c) != "Mn").lower()


def hhmm(s):
    h, m = (int(x) for x in str(s).split(":")[:2])
    return h * 60 + m


def parse_local(s):
    """'2026-12-14T18:00' hoặc '2026-12-14 18:00' (giờ VN) → datetime có múi giờ VN."""
    dt = datetime.fromisoformat(str(s).replace(" ", "T"))
    return dt if dt.tzinfo else dt.replace(tzinfo=VN)


def load(path, config_path):
    p = Path(path)
    if p.suffix.lower() == ".csv":
        with p.open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.DictReader(f))
        posts = []
        for r in rows:
            posts.append({
                "id": r.get("id") or r.get("ma"), "title": r.get("title") or r.get("tieu_de", ""),
                "kind": r.get("kind") or r.get("loai", ""),
                "channels": [c.strip() for c in re.split(r"[;,|]", r.get("channels") or r.get("kenh", "")) if c.strip()],
                "day": r.get("day") or r.get("ngay") or None, "hot": (r.get("hot") or r.get("nong") or "").strip().lower() in ("1", "x", "true", "co", "có"),
                "deadline": r.get("deadline") or r.get("han") or None, "at": r.get("at") or r.get("gio_co_dinh") or None,
                "priority": int(r.get("priority") or r.get("uu_tien") or 0),
            })
        data = {"posts": posts}
    else:
        data = json.loads(p.read_text(encoding="utf-8"))
    if config_path:
        data["config"] = {**data.get("config", {}), **json.loads(Path(config_path).read_text(encoding="utf-8"))}
    return data


def jittered(day, slot_min, rng, cfg):
    """Giờ ngẫu nhiên quanh mốc, tránh phút cấm; trả về datetime VN."""
    j = int(cfg["jitter"])
    for _ in range(50):
        m = slot_min + rng.randint(-j, j)
        if m % 60 not in cfg["avoid_minutes"]:
            break
    m = max(0, min(m, 23 * 60 + 58))
    return datetime(day.year, day.month, day.day, m // 60, m % 60, tzinfo=VN)


def plan(data, seed):
    cfg = {**MAC_DINH, **(data.get("config") or {})}
    rng = random.Random(seed)
    posts = [dict(p) for p in data.get("posts") or []]
    if not posts:
        raise ValueError("Không có bài nào trong 'posts'.")
    for i, p in enumerate(posts):
        p.setdefault("id", f"B{i+1}")
        p["channels"] = [c.lower() for c in (p.get("channels") or [])]
        if not p["channels"]:
            raise ValueError(f"Bài {p['id']} chưa có kênh đăng ('channels').")
    now = parse_local(data["now"]) if data.get("now") else datetime.now(VN)
    start = date.fromisoformat(data["start"]) if data.get("start") else now.date()
    ndays = int(data.get("days") or 1)
    days = [start + timedelta(d) for d in range(ndays)]

    # 1) chia bài vào ngày: bài có ngày/giờ cố định giữ nguyên; bài có hạn chót vào ngày sớm nhất còn chỗ
    per_day_target = math.ceil(len(posts) / ndays)
    by_day = defaultdict(list)
    loose = []
    for p in posts:
        if p.get("at"):
            by_day[parse_local(p["at"]).date()].append(p)
        elif p.get("day"):
            by_day[date.fromisoformat(p["day"])].append(p)
        else:
            loose.append(p)
    loose.sort(key=lambda p: (p.get("deadline") or "9999", not p.get("hot"), -int(p.get("priority") or 0)))
    for p in loose:
        last = parse_local(p["deadline"]).date() if p.get("deadline") else days[-1]
        options = [d for d in days if d <= last] or [days[0]]
        caps = cfg.get("per_day") or {}

        def over(d):  # thêm bài này vào ngày d có làm kênh nào vượt trần/ngày không
            return any(c in caps and sum(1 for q in by_day[d] if c in q["channels"]) >= caps[c] for c in p["channels"])
        d = min(options, key=lambda d: (over(d), len(by_day[d]) >= per_day_target, len(by_day[d]), d))
        by_day[d].append(p)

    # 2) trong ngày: giờ cố định → đăng ngay (bài nóng nhất, chỉ ngày đầu) → hạn chót → còn lại xen kẽ loại bài
    slots = sorted(hhmm(s) for s in cfg["slots"])
    extra = sorted(hhmm(s) for s in cfg["extra_slots"])
    order_pref = [hhmm(s) for s in cfg["peak_priority"]] + [s for s in slots if s not in [hhmm(x) for x in cfg["peak_priority"]]]
    out = []
    for d in sorted(by_day):
        items = by_day[d]
        fixed = [p for p in items if p.get("at")]
        rest = [p for p in items if not p.get("at")]
        for p in fixed:
            out.append({**p, "time": parse_local(p["at"]), "slot": "giờ cố định"})
        now_post = None
        if cfg["allow_now"] and d == now.date():
            hots = [p for p in rest if p.get("hot")]
            if hots:
                now_post = max(hots, key=lambda p: int(p.get("priority") or 0))
                rest.remove(now_post)
                out.append({**now_post, "time": now + timedelta(minutes=5), "slot": "đăng ngay"})
        rest.sort(key=lambda p: (p.get("deadline") or "9999", -int(p.get("priority") or 0), not p.get("hot")))
        # xen kẽ loại bài: không để 2 bài cùng loại liền nhau nếu tránh được
        mixed = []
        while rest:
            pick = next((p for p in rest if not mixed or p.get("kind") != mixed[-1].get("kind") or p.get("deadline")), rest[0])
            rest.remove(pick)
            mixed.append(pick)
        # chọn mốc: đủ mốc cao điểm trước (theo thứ tự ưu tiên), dư thì thêm mốc phụ, rồi mới dồn
        n = len(mixed)
        chosen = order_pref[:n] if n <= len(order_pref) else order_pref + extra[: n - len(order_pref)]
        while len(chosen) < n:
            chosen.append(slots[len(chosen) % len(slots)])
        chosen = sorted(chosen)
        future = [s for s in chosen if datetime(d.year, d.month, d.day, s // 60, s % 60, tzinfo=VN) > now + timedelta(minutes=30)]
        if d == now.date() and len(future) < n:   # ngày hôm nay: bỏ mốc đã qua, thêm mốc muộn
            later = [s for s in slots + extra if s not in future and datetime(d.year, d.month, d.day, s // 60, s % 60, tzinfo=VN) > now + timedelta(minutes=30)]
            chosen = sorted(future + later[: n - len(future)])
        # bài có hạn chót lấy mốc sớm, bài còn lại theo thứ tự
        slot_for = {}
        free = list(chosen)
        for p in [p for p in mixed if p.get("deadline")]:
            dl = parse_local(p["deadline"])
            ok = [s for s in free if datetime(d.year, d.month, d.day, s // 60, s % 60, tzinfo=VN) <= dl]
            s = ok[0] if ok else free[0]
            free.remove(s)
            slot_for[p["id"]] = s
        for p in [p for p in mixed if not p.get("deadline")]:
            if not free:
                free = [chosen[-1]]
            slot_for[p["id"]] = free.pop(0)
        for p in mixed:
            s = slot_for[p["id"]]
            out.append({**p, "time": jittered(d, s, rng, cfg), "slot": f"~{s // 60:02d}h{s % 60:02d}".replace("h00", "h")})

    # 3) giãn bài cùng kênh quá sát nhau
    out.sort(key=lambda x: x["time"])
    gap = timedelta(minutes=int(cfg["min_gap"]))
    for i, x in enumerate(out):
        for y in out[:i]:
            if set(x["channels"]) & set(y["channels"]) and abs(x["time"] - y["time"]) < gap and x["slot"] != "giờ cố định":
                x["time"] = y["time"] + gap + timedelta(minutes=rng.randint(3, 12))
                if x["time"].minute in cfg["avoid_minutes"]:
                    x["time"] += timedelta(minutes=7)
    out.sort(key=lambda x: x["time"])
    return out, cfg, now, days


def check(out, cfg, now, days, da_lam):
    warn = []
    peaks = [hhmm(s) for s in cfg["slots"]]
    j = int(cfg["jitter"])
    by_ch_day = defaultdict(list)
    for x in out:
        if x["time"] < now and x["slot"] != "đăng ngay":
            warn.append(f"{x['id']}: giờ {x['time']:%d/%m %H:%M} đã qua.")
        if x.get("deadline") and x["time"] > parse_local(x["deadline"]):
            warn.append(f"{x['id']}: lỡ hạn chót {parse_local(x['deadline']):%d/%m %H:%M}.")
        for c in x["channels"]:
            by_ch_day[(c, x["time"].date())].append(x)
    for (c, d), xs in sorted(by_ch_day.items()):
        if len([x for x in xs if x["slot"] != "đăng ngay"]) >= len(peaks):
            for pk in peaks:
                if not any(abs(x["time"].hour * 60 + x["time"].minute - pk) <= j + 30 for x in xs if x["slot"] != "đăng ngay"):
                    warn.append(f"{c} {d:%d/%m}: có {len(xs)} bài nhưng không có bài nào quanh mốc {pk // 60:02d}h.")
        lim = (cfg.get("per_day") or {}).get(c)
        if lim and len(xs) > lim:
            warn.append(f"{c} {d:%d/%m}: {len(xs)} bài, vượt trần {lim}/ngày bạn đặt.")
        kinds = [x.get("kind") for x in sorted(xs, key=lambda x: x["time"])]
        for i in range(len(kinds) - 2):
            if kinds[i] and kinds[i] == kinds[i + 1] == kinds[i + 2]:
                warn.append(f"{c} {d:%d/%m}: 3 bài '{kinds[i]}' liền nhau, nên xen loại khác.")
                break
    # trần 24 giờ liên tục
    for c, cap in (cfg.get("caps_24h") or {}).items():
        ts = sorted(x["time"] for x in out if c in x["channels"])
        for i, t in enumerate(ts):
            n = sum(1 for u in ts[i:] if u - t < timedelta(hours=24))
            if n > cap:
                warn.append(f"{c}: {n} bài trong 24 giờ từ {t:%d/%m %H:%M}, vượt trần {cap}.")
                break
    # cách nhau tối thiểu
    gap = timedelta(minutes=int(cfg["min_gap"]))
    for i, x in enumerate(out):
        for y in out[i + 1:]:
            same = set(x["channels"]) & set(y["channels"])
            if same and y["time"] - x["time"] < gap:
                warn.append(f"{x['id']} và {y['id']} cùng đăng {', '.join(sorted(same))} cách nhau dưới {cfg['min_gap']} phút.")
    # hạn mức tháng
    quota_rows = []
    for name, q in (cfg.get("monthly_quota") or {}).items():
        chans = [c.lower() for c in q.get("channels", [])]
        n = sum(sum(1 for c in x["channels"] if c in chans) for x in out)
        used, limit = int(q.get("used", 0)), int(q.get("limit", 0))
        left = limit - used
        quota_rows.append((name, ", ".join(chans), limit, used, n, left - n))
        if n > left:
            warn.append(f"Hạn mức '{name}': lịch này dùng {n} lượt nhưng chỉ còn {left}.")
    # trùng bài đã làm
    if da_lam:
        def toks(s):
            return set(re.findall(r"\w+", khong_dau(s)))
        for x in out:
            tx = toks(x.get("title", ""))
            for t in da_lam:
                tt = toks(t)
                if tx and tt and len(tx & tt) / len(tx | tt) >= 0.6:
                    warn.append(f"{x['id']}: '{x.get('title')}' gần giống bài đã làm '{t}'.")
                    break
    return list(dict.fromkeys(warn)), quota_rows


THU = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]


def ngay(d):
    return f"{THU[d.weekday()]} {d:%d/%m}"


def ics(out):
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//lich-dang-hang-ngay//VI", "CALSCALE:GREGORIAN"]
    for x in out:
        t = x["time"].astimezone(timezone.utc)
        summ = f"[{', '.join(x['channels'])}] {x.get('title', x['id'])}".replace(",", "\\,").replace(";", "\\;")
        lines += ["BEGIN:VEVENT", f"UID:{x['id']}-{t:%Y%m%dT%H%M}@lich-dang", f"DTSTAMP:{stamp}",
                  f"DTSTART:{t:%Y%m%dT%H%M%SZ}", f"DTEND:{(t + timedelta(minutes=15)):%Y%m%dT%H%M%SZ}",
                  f"SUMMARY:{summ}", f"DESCRIPTION:Loại: {x.get('kind', '')}. Mốc: {x['slot']}.", "END:VEVENT"]
    lines.append("END:VCALENDAR")
    return "\r\n".join(lines) + "\r\n"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file", help="ke-hoach.json hoặc bai.csv")
    ap.add_argument("--config", help="file JSON cấu hình (ghi đè khối 'config')")
    ap.add_argument("--out", help="tiền tố file ra: <out>.md, <out>.json, <out>.ics")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--bat-dau", help="ngày đầu, yyyy-mm-dd (ghi đè 'start')")
    ap.add_argument("--so-ngay", type=int, help="số ngày xếp lịch (ghi đè 'days')")
    ap.add_argument("--bay-gio", help="giờ hiện tại để soát giờ đã qua, vd 2026-12-14T09:10 (mặc định: giờ máy)")
    ap.add_argument("--da-lam", help="JSON danh sách tiêu đề đã làm, hoặc {\"da_lam\": [{\"tieu_de\": ...}]}")
    a = ap.parse_args()
    try:
        data = load(a.file, a.config)
        for k, v in (("start", a.bat_dau), ("days", a.so_ngay), ("now", a.bay_gio)):
            if v:
                data[k] = v
        out, cfg, now, days = plan(data, a.seed)
    except (OSError, ValueError, KeyError) as e:
        print(f"Lỗi đầu vào: {e}", file=sys.stderr)
        sys.exit(2)
    da_lam = []
    if a.da_lam:
        raw = json.loads(Path(a.da_lam).read_text(encoding="utf-8"))
        items = raw.get("da_lam", []) if isinstance(raw, dict) else raw
        da_lam = [i if isinstance(i, str) else (i.get("tieu_de") or i.get("title") or "") for i in items]
    warn, quota = check(out, cfg, now, days, da_lam)

    d0, d1 = out[0]["time"].date(), out[-1]["time"].date()
    md = [f"# Lịch đăng {d0:%d/%m/%Y}" + (f" – {d1:%d/%m/%Y}" if d1 != d0 else ""), "",
          f"Giờ Việt Nam (UTC+7). Seed {a.seed}. Lập lúc {now:%d/%m/%Y %H:%M}.", "",
          "| Ngày | Giờ VN | Giờ UTC | Mã | Bài | Loại | Kênh | Mốc |", "|---|---|---|---|---|---|---|---|"]
    for x in out:
        u = x["time"].astimezone(timezone.utc)
        md.append(f"| {ngay(x['time'])} | {x['time']:%H:%M} | {u:%d/%m %H:%M} | {x['id']} | {x.get('title', '')} | "
                  f"{x.get('kind', '')} | {', '.join(x['channels'])} | {x['slot']} |")
    md.append("")
    chans = sorted({c for x in out for c in x["channels"]})
    md += ["## Số bài mỗi kênh mỗi ngày", "", "| Ngày | " + " | ".join(chans) + " |", "|---" * (len(chans) + 1) + "|"]
    for d in sorted({x["time"].date() for x in out}):
        md.append(f"| {ngay(d)} | " + " | ".join(str(sum(1 for x in out if x["time"].date() == d and c in x["channels"])) for c in chans) + " |")
    md.append("")
    if quota:
        md += ["## Hạn mức tháng", "", "| Nhóm | Kênh | Hạn mức | Đã dùng | Lịch này | Còn lại sau lịch |", "|---|---|---|---|---|---|"]
        md += [f"| {n} | {c} | {l} | {u} | {k} | {r} |" for n, c, l, u, k, r in quota]
        md.append("")
    md += ["## Cần xem", ""] + ([f"- {w}" for w in warn] or ["- Không có cảnh báo."])
    md += ["", "_Trần 24 giờ lấy theo tài liệu của công cụ đăng tại thời điểm viết skill, có thể đổi; sửa trong khối config._"]
    text = "\n".join(md) + "\n"
    js = [{"id": x["id"], "title": x.get("title", ""), "kind": x.get("kind", ""), "channels": x["channels"],
           "at_local": x["time"].isoformat(timespec="minutes"),
           "at_utc": x["time"].astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "slot": x["slot"]} for x in out]
    if a.out:
        base = Path(a.out)
        base.with_suffix(".md").write_text(text, encoding="utf-8")
        base.with_suffix(".json").write_text(json.dumps({"posts": js, "warnings": warn}, ensure_ascii=False, indent=1), encoding="utf-8")
        base.with_suffix(".ics").write_text(ics(out), encoding="utf-8", newline="")
        print(f"Đã ghi {base.with_suffix('.md')}, .json, .ics — {len(out)} bài, {len(warn)} cảnh báo")
    else:
        print(text)
    sys.exit(1 if warn else 0)


if __name__ == "__main__":
    main()
