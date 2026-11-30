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
APPV = re.search(r'app\.js\?v=(\d+)', idx).group(1)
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
def seo_home():
    return ""  # removed by request: no visible links block on the main tab
    return STYLE + '<nav class="seo" aria-label="المحافظات" data-view="home"><h2>مواقيت الصلاة حسب المحافظة</h2>' + links([(rel(DIR, gslug(g)), g) for g, _ in groups]) + "</nav>"
def seo_city(g, c):
    return ""  # removed by request
    sib = [(rel(DIR, slug(x)), x) for x in dict(groups)[g] if x != c]
    return STYLE + '<nav class="seo" aria-label="مدن أخرى" data-view="home"><h2>مواقيت الصلاة في مدن أخرى بمحافظة %s</h2>%s<h2>روابط</h2>%s</nav>' % (
        E(g), links(sib), links([(rel(DIR, gslug(g)), "كل مدن " + g), ("/", "كل المحافظات")]))
def head_common(title, desc, canon):
    return ('<link rel="canonical" href="%s" />' % canon)
# --- home: canonical, structured data, links ---
home = idx
if 'rel="canonical"' not in home:
    ld = {"@context": "https://schema.org", "@type": "WebSite", "name": "تذكير الصلاة", "url": ROOT + "/", "inLanguage": "ar"}
    home = home.replace('<link rel="manifest"', '<link rel="canonical" href="%s/" />\n<script type="application/ld+json">%s</script>\n<link rel="manifest"' % (ROOT, json.dumps(ld, ensure_ascii=False)), 1)
home = re.sub(r'<style>\n\.seo\{.*?</nav>', '', home, flags=re.S)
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
    p = p.replace('<meta property="og:title" content="تذكير الصلاة | مواعيد صلاتك بالدقيقة"', '<meta property="og:title" content="%s"' % E(title, True))
    p = p.replace('<meta property="og:description" content="مواقيت الصلاة لمدينتك في مصر والسعودية والأردن والإمارات والجزائر وسوريا. أذان في وقته، قبلة، أذكار وتسبيح، من غير تسجيل."', '<meta property="og:description" content="%s"' % E(desc, True))
    p = p.replace('<meta name="twitter:title" content="تذكير الصلاة | مواعيد صلاتك بالدقيقة"', '<meta name="twitter:title" content="%s"' % E(title, True))
    p = p.replace('<meta name="twitter:description" content="مواقيت الصلاة لمدينتك في مصر والسعودية والأردن والإمارات والجزائر وسوريا. أذان في وقته، قبلة، أذكار وتسبيح، من غير تسجيل."', '<meta name="twitter:description" content="%s"' % E(desc, True))
    p = p.replace('<meta property="og:url" content="https://azan-eg.github.io/"', '<meta property="og:url" content="%s"' % canon)
    p = p.replace('<link rel="canonical" href="%s/" />' % ROOT, '<link rel="canonical" href="%s" />' % canon)
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "تذكير الصلاة", "item": ROOT + "/"},
        {"@type": "ListItem", "position": 2, "name": g, "item": url(DIR, gslug(g))},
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
        {"@type": "ListItem", "position": 1, "name": "تذكير الصلاة", "item": ROOT + "/"},
        {"@type": "ListItem", "position": 2, "name": g, "item": canon}]}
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
<meta property="og:image" content="https://azan-eg.github.io/icons/og-share-v4.jpg" />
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
today = datetime.date.today().isoformat()
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(
    "<url><loc>%s</loc><lastmod>%s</lastmod></url>\n" % (u, today) for u, _ in urls) + "</urlset>\n"
open("sitemap.xml", "w", encoding="utf-8").write(sm)
open("robots.txt", "w").write("User-agent: *\nAllow: /\nDisallow: /stats.html\n\nSitemap: %s/sitemap.xml\n" % ROOT)
print(len(urls), "urls")
