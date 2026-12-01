# Fetch calendar-month prayer times (Aladhan, method 5 = same as the app) for every city into scripts/seo_times.json
# usage: python3 scripts/fetch_times.py YYYY-MM [YYYY-MM ...]   (resumable)
import re, json, os, sys, time, urllib.request
app = open("app.js", encoding="utf-8").read()
blk = app[app.index("var CITY_GROUPS"):app.index("var CITIES = []")]
cities = [(m.group(1), float(m.group(2)), float(m.group(3))) for m in re.finditer(r"name: '([^']*)', lat: ([\d.\-]+), lng: ([\d.\-]+)", blk)]
F = "scripts/seo_times.json"
db = json.load(open(F, encoding="utf-8")) if os.path.exists(F) else {}
t0 = time.time()
for ym in sys.argv[1:]:
    y, m = ym.split("-")
    for n, la, lo in cities:
        k = ym + "|" + n
        if k in db: continue
        if time.time() - t0 > 95: print("partial", len(db)); json.dump(db, open(F, "w", encoding="utf-8"), ensure_ascii=False); sys.exit(0)
        u = "https://api.aladhan.com/v1/calendar/%s/%d?latitude=%s&longitude=%s&method=5" % (y, int(m), la, lo)
        for tr in range(3):
            try:
                d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=15))
                break
            except Exception as e:
                time.sleep(1.5)
        else:
            continue
        db[k] = [[x["date"]["gregorian"]["day"]] + [re.match(r"\d\d:\d\d", x["timings"][p]).group(0) for p in ("Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha")] for x in d["data"]]
        time.sleep(0.15)
json.dump(db, open(F, "w", encoding="utf-8"), ensure_ascii=False)
print("done", len(db), "of", len(cities) * len(sys.argv[1:]))
