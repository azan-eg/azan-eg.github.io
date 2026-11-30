#!/usr/bin/env python3
"""Builds sy/ (Syria prayer times) from the Ministry of Awqaf's own tables (the Masjidak app data host).
Each city file has 366 rows in a leap-year layout (row 0 = 1 Jan, row 59 = 29 Feb, same convention as the
app's own code: a 366-row table maps to year 2000). For any year we pick the row of the same month/day.
Times are local Syria time (UTC+3 all year since Oct 2022). Run once a year, add the next year to YEARS.
Output: sy/cities.json, sy/t-<cityId>-<year>.json."""
import json, os, datetime, urllib.request
YEARS = [2026, 2027, 2028]
BASE = "https://tv.masjidak.mow.gov.sy/api/main/v1/cities?countryId=215&lang=ar"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "sy")
os.makedirs(OUT, exist_ok=True)
# api city id -> display name (api name for Homs is "المدينة")
PICK = {761: "دمشق", 330: "حلب", 110: "حمص", 1: "حماة", 841: "اللاذقية", 1469: "الرقة", 1468: "الحسكة",
        1465: "القامشلي", 340: "إدلب", 190: "درعا", 727: "دوما", 1470: "جرمانا",
        162: "بانياس", 32: "جبلة", 160: "صافيتا", 2: "السلمية", 4: "مصياف", 89: "الرستن", 95: "القصير",
        111: "تدمر", 339: "منبج", 334: "عفرين", 332: "الباب", 383: "سراقب", 1447: "أريحا", 746: "النبك",
        797: "يبرود", 721: "الزبداني", 759: "قطنا", 740: "داريا", 223: "بصرى الشام", 198: "الصنمين",
        188: "الميادين", 189: "البوكمال"}
KEYS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"]

def get(u):
    return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=40))

def hhmm(s):
    h, m = s.split(":")
    return "%02d%02d" % (int(h), int(m))

cities = {c["id"]: c for c in get(BASE)["cities"]}
rows = []
for cid, name in PICK.items():
    c = cities[cid]
    tab = get(c["timingsFileURL"])
    assert len(tab) == 366, (cid, len(tab))
    for r in tab:
        for k in KEYS:
            h, m = r[k].split(":"); assert 0 <= int(h) < 24 and 0 <= int(m) < 60, (cid, r)
    for y in YEARS:
        out = []
        d = datetime.date(y, 1, 1)
        while d.year == y:
            i = datetime.date(2000, d.month, d.day).timetuple().tm_yday - 1
            out.append(" ".join(hhmm(tab[i][k]) for k in KEYS))
            d += datetime.timedelta(days=1)
        json.dump({"y": y, "t": out}, open(os.path.join(OUT, "t-%d-%d.json" % (cid, y)), "w"), separators=(",", ":"))
    rows.append({"id": cid, "n": name, "la": round(c["latitude"], 4), "lo": round(c["longitude"], 4)})
json.dump({"v": 1, "regions": [{"id": 1, "n": "سوريا", "cities": rows}]}, open(os.path.join(OUT, "cities.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", len(rows), "cities", YEARS)
