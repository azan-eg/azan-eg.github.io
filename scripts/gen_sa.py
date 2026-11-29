#!/usr/bin/env python3
"""Builds sa/ (Saudi Arabia prayer times) from the official Umm al-Qura calendar service (KACST).
Run once a year (add the next year to YEARS). Output: sa/cities.json, sa/hijri.json, sa/t-<cityId>-<year>.json.
Times are the official ones for each city's official coordinates (cities.json on ummulqura.org.sa), zone +3."""
import json, os, sys, time, urllib.request, concurrent.futures as cf
YEARS = [2026, 2027, 2028]
H = {"User-Agent": "Mozilla/5.0", "Referer": "https://www.ummulqura.org.sa/"}
BASE = "https://umqserv.kacst.gov.sa/api/v1/Prayer/GetPrayerByYear"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sa")
os.makedirs(OUT, exist_ok=True)

def get(u):
    last = None
    for i in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=40))
        except Exception as e:
            last = e; time.sleep(1 + i)
    raise last

cities = get("https://www.ummulqura.org.sa/assets/data/cities.json")
regions = get("https://www.ummulqura.org.sa/assets/data/regions.json")
idx = {"v": 1, "regions": []}
for r in regions:
    cs = [c for c in cities if c["region_id"] == r["id"]]
    cs.sort(key=lambda c: (not c.get("is_region_capital"), c["name_ar"]))
    idx["regions"].append({"id": r["id"], "n": r["name_ar"], "cities": [
        {"id": c["id"], "n": c["name_ar"], "la": c["latitude"], "lo": c["longitude"]} for c in cs]})
json.dump(idx, open(os.path.join(OUT, "cities.json"), "w"), ensure_ascii=False, separators=(",", ":"))

def hhmm(s): return s[:2] + s[3:5]

def one(a):
    c, y = a
    f = os.path.join(OUT, "t-%d-%d.json" % (c["id"], y))
    if os.path.exists(f) and c["id"] != 1001 and "--force" not in sys.argv:
        return (c["id"], y, None)
    d = get("%s?yg=%d&mg=1&dg=1&lon=%s&lat=%s&zone=3" % (BASE, y, c["longitude"], c["latitude"]))
    assert len(d) in (365, 366) and d[0]["date"].startswith("%d-01-01" % y), (c["id"], y, len(d))
    rows = []
    for x in d:
        p = x["prayerTimes"]
        rows.append(" ".join(hhmm(p[k]) for k in ("fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha")))
    json.dump({"y": y, "t": rows}, open(os.path.join(OUT, "t-%d-%d.json" % (c["id"], y)), "w"), separators=(",", ":"))
    return (c["id"], y, d if c["id"] == 1001 else None)

jobs = [(c, y) for c in cities for y in YEARS]
hij = []
with cf.ThreadPoolExecutor(6) as ex:
    for n, (cid, y, d) in enumerate(ex.map(one, jobs)):
        if d:
            for x in d:
                h = x["hijriDate"]
                if h["day"] == 1:
                    hij.append([x["date"][:10], h["year"], h["month"]])
        if n % 50 == 0: print(n, len(jobs), flush=True)
# the year before the first one, only for the hijri month starts
for x in get("%s?yg=%d&mg=1&dg=1&lon=46.69&lat=24.67&zone=3" % (BASE, YEARS[0] - 1)):
    if x["hijriDate"]["day"] == 1:
        hij.append([x["date"][:10], x["hijriDate"]["year"], x["hijriDate"]["month"]])
hij.sort()
json.dump({"v": 1, "m": hij}, open(os.path.join(OUT, "hijri.json"), "w"), separators=(",", ":"))
print("done", len(hij))
