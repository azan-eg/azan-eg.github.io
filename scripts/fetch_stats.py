import json, os, urllib.request, datetime as dt
ACC = "ed6484d370cd58fd4389e99a080b3e8c"
SITE = "040b93a0ac5c41e5a0f0a79c07d5f876"
TOKEN = os.environ["CF_API_TOKEN"]
today = dt.datetime.utcnow().date()
since = today - dt.timedelta(days=int(os.environ.get("DAYS", "10")))
Q1 = """query($a:String!,$s:String!,$since:Date!,$until:Date!){viewer{accounts(filter:{accountTag:$a}){
g:rumPageloadEventsAdaptiveGroups(limit:10000,filter:{siteTag:$s,date_geq:$since,date_leq:$until},orderBy:[date_ASC]){
count sum{visits} dimensions{date countryName userAgentBrowser}}}}}"""
BOT = ("headless", "bot", "crawler", "spider", "preview", "facebookexternalhit", "curl", "python", "phantom", "lighthouse")
Q0 = Q1.replace(" userAgentBrowser", "")
def run(q):
    body = json.dumps({"query": q, "variables": {"a": ACC, "s": SITE, "since": str(since), "until": str(today)}}).encode()
    req = urllib.request.Request("https://api.cloudflare.com/client/v4/graphql", data=body,
        headers={"Authorization": "Bearer " + TOKEN, "Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req, timeout=60))
res = run(Q1)
split = True
if res.get("errors"):
    print("split query failed, falling back:", res["errors"])
    split = False
    res = run(Q0)
    if res.get("errors"):
        raise SystemExit("API error: %s" % res["errors"])
rows = res["data"]["viewer"]["accounts"][0]["g"]
new = {}
for r in rows:
    d = r["dimensions"]["date"]; c = r["dimensions"]["countryName"] or "??"
    e = new.setdefault(d, {"v": 0, "pv": 0, "c": {}, "a": {"v": 0, "pv": 0}, "r": {"v": 0, "pv": 0, "av": 0}})
    e["v"] += r["sum"]["visits"]; e["pv"] += r["count"]
    e["c"][c] = e["c"].get(c, 0) + r["count"]
    _b = (r["dimensions"].get("userAgentBrowser") or "").lower()
    if split and not any(w in _b for w in BOT):
        e.setdefault("cn", {})
        e["cn"][c] = e["cn"].get(c, 0) + r["count"]
    if split and "webview" in (r["dimensions"].get("userAgentBrowser") or "").lower():
        e["a"]["v"] += r["sum"]["visits"]; e["a"]["pv"] += r["count"]
    br = (r["dimensions"].get("userAgentBrowser") or "").lower()
    botlike = any(w in br for w in ("headless", "bot", "crawler", "spider", "preview", "facebookexternalhit", "curl", "python", "phantom", "lighthouse"))
    if split and c == "EG" and not botlike:
        e["r"]["v"] += r["sum"]["visits"]; e["r"]["pv"] += r["count"]
        if "webview" in br:
            e["r"]["av"] += r["sum"]["visits"]
    if not split:
        e.pop("a", None); e.pop("r", None)
# referrers and device types (non-bot page loads); never breaks the main snapshot
Q2 = Q1.replace("countryName userAgentBrowser", "refererHost deviceType userAgentBrowser")
try:
    r2 = run(Q2)
    if r2.get("errors"):
        raise Exception(r2["errors"])
    for r in r2["data"]["viewer"]["accounts"][0]["g"]:
        dm = r["dimensions"]
        if any(w in (dm.get("userAgentBrowser") or "").lower() for w in BOT):
            continue
        e = new.setdefault(dm["date"], {"v": 0, "pv": 0, "c": {}})
        h = dm.get("refererHost") or ""
        t = dm.get("deviceType") or "unknown"
        e.setdefault("rf", {}); e.setdefault("dt", {})
        e["rf"][h] = e["rf"].get(h, 0) + r["count"]
        e["dt"][t] = e["dt"].get(t, 0) + r["count"]
except Exception as ex:
    print("referrer/device query skipped:", str(ex)[:300])
try:
    data = json.load(open("stats.json"))
except Exception:
    data = {"days": {}, "start": str(today)}
for k, v in new.items():
    if "a" not in v and k in data["days"] and "a" in data["days"][k]:
        v["a"] = data["days"][k]["a"]
    if "r" not in v and k in data["days"] and "r" in data["days"][k]:
        v["r"] = data["days"][k]["r"]
    for _f in ("rf", "dt", "cn"):
        if _f not in v and k in data["days"] and _f in data["days"][k]:
            v[_f] = data["days"][k][_f]
data["days"].update(new)
if split:
    data["split_from"] = data.get("split_from") or str(min(new)) if new else data.get("split_from")
# fill zero days inside the fetched window so the table has no gaps
d = max(since, dt.date.fromisoformat(data.get('start', str(since))))
while d <= today:
    data["days"].setdefault(str(d), {"v": 0, "pv": 0, "c": {}})
    d += dt.timedelta(days=1)
data["days"] = dict(sorted(data["days"].items()))
# APK download counts per release (cumulative snapshot per day)
try:
    h = {"Accept": "application/vnd.github+json", "User-Agent": "azan-stats"}
    if os.environ.get("GH_TOKEN"):
        h["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
    rel = json.load(urllib.request.urlopen(urllib.request.Request(
        "https://api.github.com/repos/azan-eg/azan-eg.github.io/releases?per_page=100", headers=h), timeout=60))
    snap = {}
    for r in rel:
        snap[r["tag_name"]] = sum(a.get("download_count", 0) for a in r.get("assets", []))
    data.setdefault("downloads", {})[str(today)] = snap
    print("downloads:", snap)
except Exception as e:
    print("downloads skipped:", e)
data["updated"] = dt.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")
json.dump(data, open("stats.json", "w"), ensure_ascii=False, indent=1)
print("days:", len(data["days"]))
