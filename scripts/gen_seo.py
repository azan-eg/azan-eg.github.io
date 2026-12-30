# Generates static SEO pages (one per city and per governorate), sitemap.xml and robots.txt.
# Run from the repo root: python3 scripts/gen_seo.py
import re, json, os, shutil, datetime, urllib.parse, html
ROOT = "https://azan-eg.github.io"
DIR = "مواقيت-الصلاة"
app = open("app.js", encoding="utf-8").read()
blk = app[app.index("var CITY_GROUPS"):app.index("var CITIES = []")]
groups = []
for m in re.finditer(r"label: '([^']*)',\s*cities: \[(.*?)\]\s*\}", blk, re.S):
    groups.append((m.group(1), re.findall(r"name: '([^']*)'", m.group(2))))
assert len(groups) == 27 and sum(len(g[1]) for g in groups) == 142, (len(groups))
slug = lambda n: n.replace(" ", "-")
def url(*parts): return ROOT + "/" + "/".join(urllib.parse.quote(p) for p in parts) + "/"
gslug = lambda g: "محافظة-" + slug(g)
E = html.escape
idx = open("index.html", encoding="utf-8").read()
APPV = re.search(r'app(?:-\d+)?\.js\?v=(\d+)', idx).group(1)
STYLE = """<style>
.seo{max-width:720px;margin:28px auto 96px;padding:0 16px;color:var(--ink-2,#b9c7c1);font-size:15px;line-height:1.9}
.seo h2{font-size:17px;margin:18px 0 8px;color:var(--ink,#eef4f1)}
.seo ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
.seo a{display:inline-block;padding:6px 12px;border:1px solid rgba(128,128,128,.35);border-radius: 999px;color:inherit;text-decoration:none;font-size:14px}
.in-app .seo{display:none!important}
</style>"""
def links(items):
    return "<ul>" + "".join('<li><a href="%s">%s</a></li>' % (E(h), E(t)) for h, t in items) + "</ul>"
def rel(*parts): return "/" + "/".join(urllib.parse.quote(p) for p in parts) + "/"
TIMES = json.load(open("scripts/seo_times.json", encoding="utf-8"))

# المواقيت الرسمية للهيئة المصرية (eg/) بتاخد الأولوية على المحسوبة في جدول الصفحة
EG = {}
try:
    _egi = json.load(open("eg/index.json", encoding="utf-8"))
    for _c in _egi.get("cities", []):
        for _y in _egi.get("years", []):
            _f = "eg/t-%s-%d.json" % (_c.replace(" ", "-"), _y)
            if not os.path.exists(_f): continue
            for _r in json.load(open(_f, encoding="utf-8")):
                EG.setdefault(_r[0][:7] + "|" + _c, []).append([_r[0][8:10]] + _r[1:7])
except Exception:
    EG = {}
def rows_for(c, ym):
    return EG.get(ym + "|" + c) or TIMES.get(ym + "|" + c)
MONTHS = {"2026-12": "ديسمبر 2026", "2027-01": "يناير 2027", "2027-02": "فبراير 2027"}
STYLE += """<style>.seo details{margin:10px 0;border:1px solid rgba(128,128,128,.28);border-radius:12px;padding:0 12px}.seo summary{cursor:pointer;padding:10px 0;font-size:14px;color:var(--ink-2,#b9c7c1)}.seo table{width:100%;border-collapse:collapse;font-size:13px;text-align:center;margin:6px 0 12px}.seo th,.seo td{white-space:nowrap;padding:5px 1px;font-size:12px;border-bottom:1px solid rgba(128,128,128,.2)}.seo p{margin:6px 0}</style>"""
def t12(x):
    h, m = int(x[:2]), x[3:]
    return "%d:%s %s" % ((h % 12) or 12, m, "ص" if h < 12 else "م")
def city_blocks(g, c):
    out = ""
    for ym, mn in MONTHS.items():
        rows = rows_for(c, ym)
        if not rows: continue
        fj = [r[1] for r in rows]; ish = [r[6] for r in rows]; dh = [r[3] for r in rows]
        txt = "في %s يبدأ أذان الفجر في %s حوالي %s أول الشهر وحوالي %s في آخره، ويتراوح أذان الظهر من %s إلى %s، والعشاء من %s إلى %s. المواعيد حسب الهيئة المصرية العامة للمساحة وبالتوقيت المحلي." % (
            mn, c, t12(fj[0]), t12(fj[-1]), t12(min(dh)), t12(max(dh)), t12(min(ish)), t12(max(ish)))
        tb = "<table><thead><tr><th>اليوم</th><th>الفجر</th><th>الشروق</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th></tr></thead><tbody>" + "".join(
            "<tr><td>%d</td>%s</tr>" % (int(r[0]), "".join("<td>%s</td>" % t12(x) for x in r[1:])) for r in rows) + "</tbody></table>"
        out += "<details><summary>جدول مواقيت الصلاة في %s، %s</summary><p>%s</p>%s</details>" % (E(c), mn, E(txt), tb)
    return out
def seo_home():
    top = ["القاهرة", "الإسكندرية", "الجيزة", "المنصورة", "طنطا", "أسوان", "الأقصر", "بورسعيد", "السويس", "الإسماعيلية"]
    allc = {c: g for g, cs in groups for c in cs}
    tl = [(rel(DIR, slug(c)), "مواقيت الصلاة في " + c) for c in top if c in allc]
    return STYLE + '<nav class="seo" aria-label="المحافظات" data-view="home"><details><summary>مواقيت الصلاة حسب المحافظة والمدينة</summary>' + links(tl) + '<h2>كل المحافظات</h2>' + links([(rel(DIR, gslug(g)), g) for g, _ in groups]) + '</details></nav>'
def seo_city(g, c):
    sib = [(rel(DIR, slug(x)), x) for x in dict(groups)[g] if x != c]
    sibh = ('<details><summary>مدن أخرى في محافظة %s</summary>%s</details>' % (E(g), links(sib))) if sib else ''
    return STYLE + '<nav class="seo" aria-label="مواقيت المدينة" data-view="home">%s%s<details><summary>روابط</summary>%s</details></nav>' % (
        city_blocks(g, c), sibh, links([(rel(DIR, gslug(g)), "كل مدن " + g), ("/", "الصفحة الرئيسية")]))
def head_common(title, desc, canon):
    return ('<link rel="canonical" href="%s" />' % canon)
# --- home: canonical, structured data, links ---
home = idx
if 'rel="canonical"' not in home:
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": "آذان", "url": ROOT + "/", "inLanguage": "ar"}
    home = home.replace('<link rel="manifest"', '<link rel="canonical" href="%s/" />\n<script type="application/ld+json">%s</script>\n<link rel="manifest"' % (ROOT, json.dumps(ld, ensure_ascii=False)), 1)
home = re.sub(r'<style>\n\.seo\{.*?</nav>\n*', '', home, flags=re.S)
home = home.replace("</main>", seo_home() + "\n</main>", 1)
open("index.html", "w", encoding="utf-8").write(home)
tpl = home
# --- city pages ---
def city_page(g, c):
    p = tpl
    title = "مواقيت الصلاة في %s اليوم | %s" % (c, g if g != c else "مصر")
    desc = "مواعيد الأذان في %s (%s): الفجر والظهر والعصر والمغرب والعشاء حسب الهيئة المصرية العامة للمساحة، مع تنبيه وقت كل صلاة واتجاه القبلة." % (c, g if g != c else "مصر")
    canon = url(DIR, slug(c))
    p = re.sub(r"<title>.*?</title>", "<title>%s</title>" % E(title), p, 1)
    p = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + E(desc, True), p, 1)
    p = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + E(title, True), p, 1)
    p = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + E(desc, True), p, 1)
    p = re.sub(r'(<meta name="twitter:title" content=")[^"]*', lambda m: m.group(1) + E(title, True), p, 1)
    p = re.sub(r'(<meta name="twitter:description" content=")[^"]*', lambda m: m.group(1) + E(desc, True), p, 1)
    p = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + canon, p, 1)
    p = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + canon, p, 1)
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "آذان", "item": ROOT + "/"},
        {"@type": "ListItem", "position": 2, "name": "محافظة " + g, "item": url(DIR, gslug(g))},
        {"@type": "ListItem", "position": 3, "name": c, "item": canon}]}
    p = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">%s</script>' % json.dumps(crumbs, ensure_ascii=False), p, 1, flags=re.S)
    p = p.replace('<meta name="viewport"', '<base href="/" />\n<meta name="viewport"', 1)
    p = p.replace("<h1>مواقيت الصلاة في مصر</h1>", "<h1>مواقيت الصلاة في %s</h1>" % E(c), 1)
    p = re.sub(r'<p class="hero-lead">.*?</p>', '<p class="hero-lead">مواعيد الفجر والظهر والعصر والمغرب والعشاء في %s، %s، مع إمكانية تفعيل التنبيه لكل صلاة. تقدر تغيّر المدينة من الزر تحت.</p>' % (E(c), E(g)), p, 1)
    assert '<script defer src="data.js' in p
    p = p.replace('<script defer src="data.js', '<script>window.__CITY=%s;</script>\n<script defer src="data.js' % json.dumps(c, ensure_ascii=False), 1)
    p = re.sub(r'<style>\n\.seo\{.*?</nav>', lambda m: seo_city(g, c), p, 1, flags=re.S)
    return p
shutil.rmtree(DIR, ignore_errors=True)
urls = [(ROOT + "/", "1.0"), (ROOT + "/install.html", "0.3")]
for g, cs in groups:
    os.makedirs(os.path.join(DIR, gslug(g)))
    li = "".join('<li><a href="%s">%s</a></li>' % (rel(DIR, slug(c)), E(c)) for c in cs)
    others = "".join('<li><a href="%s">%s</a></li>' % (rel(DIR, gslug(x)), E(x)) for x, _ in groups if x != g)
    t = "مواقيت الصلاة في محافظة %s | كل المدن" % g
    d = "مواقيت الصلاة في مدن ومراكز محافظة %s: اختر مدينتك لعرض مواعيد الفجر والظهر والعصر والمغرب والعشاء." % g
    canon = url(DIR, gslug(g))
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "آذان", "item": ROOT + "/"},
        {"@type": "ListItem", "position": 2, "name": "محافظة " + g, "item": canon}]}
    page = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<base href="/" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>%s</title>
<meta name="description" content="%s" />
<link rel="canonical" href="%s" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="ar_EG" />
<meta property="og:title" content="%s" />
<meta property="og:description" content="%s" />
<meta property="og:url" content="%s" />
<meta property="og:image" content="https://azan-eg.github.io/icons/og-share-v6.jpg" />
<meta name="theme-color" content="#0b1512" />
<link rel="icon" href="icons/favicon-32-v3.png" sizes="32x32" type="image/png" />
<script type="application/ld+json">%s</script>
<style>
@font-face{font-family:"Cairo";font-weight:200 1000;font-display:swap;src:url("fonts/cairo-arabic.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC,U+200C-200E}
*{box-sizing:border-box}
body{margin:0;background:#0b1512;color:#eef4f1;font-family:"Cairo",system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;font-size:16px;line-height:1.8;padding:20px 16px 48px;max-width:720px;margin-inline:auto}
h1{font-size:1.4rem;color:#e0b95a;margin:8px 0}
h2{font-size:1.05rem;margin:26px 0 8px;color:#e0b95a}
p{color:#b9c7c1}
ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
a{color:inherit}
li a{display:block;padding:10px 12px;border:1px solid #26433a;border-radius:12px;text-decoration:none;background:#10201b}
.top{display:inline-block;margin-bottom:6px;color:#b9c7c1;font-size:14px}
</style>
</head>
<body>
<a class="top" href="/">← تذكير الصلاة</a>
<h1>مواقيت الصلاة في محافظة %s</h1>
<p>اختر مدينتك أو مركزك في %s لتشوف مواعيد الفجر والظهر والعصر والمغرب والعشاء اليوم، حسب الهيئة المصرية العامة للمساحة، مع تنبيه وقت كل صلاة واتجاه القبلة.</p>
<ul>%s</ul>
<h2>محافظات أخرى</h2>
<ul>%s</ul>
</body>
</html>
""" % (E(t), E(d, True), canon, E(t, True), E(d, True), canon, json.dumps(crumbs, ensure_ascii=False), E(g), E(g), li, others)
    open(os.path.join(DIR, gslug(g), "index.html"), "w", encoding="utf-8").write(page)
    urls.append((canon, "0.7"))
    for c in cs:
        os.makedirs(os.path.join(DIR, slug(c)))
        open(os.path.join(DIR, slug(c), "index.html"), "w", encoding="utf-8").write(city_page(g, c))
        urls.append((url(DIR, slug(c)), "0.8"))
import subprocess
today = datetime.date.today().isoformat()
try: inst = subprocess.check_output(["git", "log", "-1", "--format=%cs", "--", "install.html"]).decode().strip() or today
except Exception: inst = today
def git_lastmod(path):
    try:
        d = subprocess.check_output(["git", "log", "-1", "--format=%cs", "--", path]).decode().strip()
        return d or today
    except Exception:
        return today

# صفحات ثابتة + صفحات الحكايات: لازم تفضل في كل توليد
STATIC_PAGES = [
    ("library.html", "0.8", "monthly"),
    ("sahaba.html", "0.8", "monthly"),
    ("seerah.html", "0.7", "monthly"),
    ("books.html", "0.7", "monthly"),
    ("fiqh.html", "0.7", "monthly"),
    ("privacy.html", "0.3", "yearly"),
]
STORY_PAGES = [
    "sahaba-01-abu-bakr.html", "sahaba-02-omar.html", "sahaba-03-othman.html", "sahaba-04-ali.html",
    "sahaba-05-bilal.html", "sahaba-06-khalid.html", "sahaba-07-hamza.html", "sahaba-08-salman.html",
    "sahaba-09-abu-ubayda.html", "sahaba-10-musab.html", "sahaba-11-jafar.html", "sahaba-12-saad.html",
    "sahaba-13-abu-dharr.html", "sahaba-14-muadh.html", "sahaba-15-zayd.html", "sahaba-16-khadija.html",
]
fixed = []
for f, prio, freq in STATIC_PAGES:
    if os.path.exists(f):
        fixed.append((ROOT + "/" + f, today, prio, freq, git_lastmod(f)))
for f in STORY_PAGES:
    if os.path.exists(f):
        fixed.append((ROOT + "/" + f, today, "0.6", "yearly", git_lastmod(f)))
rows = []
for u, prio in urls:
    rows.append("<url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>" % (
        u, inst if u.endswith("install.html") else today, prio))
for u, lm, prio, freq, real in fixed:
    rows.append("<url><loc>%s</loc><lastmod>%s</lastmod><changefreq>%s</changefreq><priority>%s</priority></url>" % (
        u, real or lm, freq, prio))
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(rows) + "\n</urlset>\n"
open("sitemap.xml", "w", encoding="utf-8").write(sm)
open("robots.txt", "w").write("User-agent: *\nAllow: /\nDisallow: /stats.html\n\nSitemap: %s/sitemap.xml\n" % ROOT)
print(len(rows), "urls")
