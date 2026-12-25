#!/usr/bin/env bash
# verify-site.sh — بواب النشر لموقع أذان.
#
# الهدف: أي تعديل على index.html مش مسموح يشيل عناصر موجودة بالغلط.
# شغّله قبل أي نشر:  bash verify-site.sh            (فحص الملفات محليًا)
#                    bash verify-site.sh --live     (فحص الملفات + رد 200 من الحيّ)
# الناتج: exit 0 لو كله تمام، exit 1 ومعاه قائمة الناقص.
#
# اللي بيتأكد منه:
#   ١. لينكات «المزيد» التلاتة: seerah.html و fiqh.html و books.html موجودة في index.html
#      والملفات نفسها موجودة في الريبو.
#   ٢. نسخة الـqa: qa.js?v=N و qa.css?v=N في index.html، ونفس الأسماء بنفس الرقم
#      في SHELL جوه sw.js، و CACHE في sw.js بصيغة prayer-vN.
#   ٣. العناصر الأساسية: مواقيت (#prayers)، المصحف (#mushaf-card)، الأذكار
#      (#adhkar-sec)، القبلة (data-open="qibla")، الإشعارات (data-open="alerts")،
#      التثبيت (data-open="install")، قائمة المزيد (#more-menu)، القصص
#      (data-open="stories")، الجنة (data-open="jannah")، زرار «اسألني» (في qa.js)،
#      ومانيفست + أيقونات.
#   ٤. (--live) الملفات المشار إليها كلها بترجع 200 على الموقع الحيّ.

set -u
cd "$(dirname "$0")" || exit 1

LIVE=0
[ "${1:-}" = "--live" ] && LIVE=1
BASE="https://azan-eg.github.io/"
MISSING=()
ok() { printf '  ok   %s\n' "$1"; }
bad() { printf '  FAIL %s\n' "$1"; MISSING+=("$1"); }

echo "== ١. لينكات المكتبة =="
if grep -q 'href="library.html"' index.html; then ok "index.html → library.html"; else bad "index.html مفيهوش لينك المكتبة"; fi
if [ -f library.html ]; then ok "library.html موجود في الريبو"; else bad "library.html مش موجود في الريبو"; fi
for f in seerah.html fiqh.html books.html; do
    if grep -q "href=\"$f\"" library.html 2>/dev/null; then ok "library.html → $f"; else bad "library.html مفيهوش لينك $f"; fi
    if [ -f "$f" ]; then ok "$f موجود في الريبو"; else bad "$f مش موجود في الريبو"; fi
done
if grep -q 'id="hadiths"' index.html; then ok "قسم الأحاديث موجود في index.html"; else bad "قسم الأحاديث مش موجود"; fi
if grep -q 'data-open="stories"' index.html; then ok "قصص القرآن لسه في «المزيد»"; else bad "قصص القرآن اختفى من «المزيد»"; fi

echo "== ٢. نسخة الـqa والكاش =="
QJS=$(grep -o 'qa\.js?v=[0-9]\+' index.html | head -1 | grep -o '[0-9]\+$')
QCSS=$(grep -o 'qa\.css?v=[0-9]\+' index.html | head -1 | grep -o '[0-9]\+$')
[ -n "${QJS:-}" ] && ok "index.html: qa.js?v=$QJS" || bad "index.html مفيهوش qa.js?v=N"
[ -n "${QCSS:-}" ] && ok "index.html: qa.css?v=$QCSS" || bad "index.html مفيهوش qa.css?v=N"
[ "${QJS:-}" = "${QCSS:-}" ] || bad "رقم نسخة qa.js ($QJS) مش زي qa.css ($QCSS)"
if [ -n "${QJS:-}" ]; then
    grep -q "'qa\.js?v=$QJS'" sw.js && ok "sw.js SHELL: qa.js?v=$QJS" || bad "sw.js SHELL مفيهوش qa.js?v=$QJS"
    grep -q "'qa\.css?v=$QCSS'" sw.js && ok "sw.js SHELL: qa.css?v=$QCSS" || bad "sw.js SHELL مفيهوش qa.css?v=$QCSS"
fi
CACHE=$(grep -o "var CACHE = 'prayer-v[0-9]\+'" sw.js | head -1 | grep -o 'prayer-v[0-9]\+')
[ -n "${CACHE:-}" ] && ok "sw.js CACHE = $CACHE" || bad "sw.js مفيهوش CACHE بصيغة prayer-vN"
[ "$(grep -c "var CACHE = " sw.js)" -eq 1 ] || bad "sw.js فيه أكتر من سطر CACHE"

echo "== ٣. العناصر الأساسية في index.html =="
check_id() { grep -q "id=\"$1\"" index.html && ok "#$1" || bad "index.html مفيهوش id=\"$1\""; }
check_attr() { grep -q "$1" index.html && ok "$1" || bad "index.html مفيهوش $1"; }
check_id prayers
check_id mushaf-card
check_id adhkar-sec
check_id more-menu
check_attr 'data-open="qibla"'
check_attr 'data-open="alerts"'
check_attr 'data-open="install"'
check_attr 'data-open="stories"'
check_attr 'data-open="jannah"'
check_attr 'data-open="share"'
check_attr 'data-open="about"'
check_attr 'manifest.webmanifest'
check_attr 'icons/apple-touch-icon-v3.png'
check_attr 'icons/favicon-32-v3.png'
check_attr 'qa.css?v='
check_attr 'qa.js?v='
check_attr 'app.css?v='
# زرار «اسألني» بيتبني من qa.js، فنتأكد إنه موجود هناك وإن نصه المرئي صح.
grep -q 'id="qa-fab"' qa.js && ok 'qa.js: زرار qa-fab' || bad 'qa.js مفيهوش زرار qa-fab'
grep -q '<span>اسألني</span>' qa.js && ok 'qa.js: نص الزرار «اسألني»' || bad 'qa.js نص الزرار مش «اسألني»'
grep -q 'qa-title">اسألني في أي حاجة<' qa.js && ok 'qa.js: عنوان الصندوق «اسألني في أي حاجة»' || bad 'qa.js عنوان الصندوق غلط'
# أذكار بعد الصلاة: الكارت + ملف البيانات + سكربت التذكير.
grep -q 'id="pa-card"' index.html && ok 'index.html: كارت أذكار بعد الصلاة' || bad 'index.html مفيهوش كارت أذكار بعد الصلاة'
grep -q 'id="pa-hint"' index.html && ok 'index.html: سطر التذكير pa-hint' || bad 'index.html مفيهوش سطر التذكير'
[ -f adhkar-post.js ] && ok 'adhkar-post.js موجود' || bad 'adhkar-post.js مش موجود'
[ -f post-prayer.js ] && ok 'post-prayer.js موجود' || bad 'post-prayer.js مش موجود'
[ -f post-prayer.css ] && ok 'post-prayer.css موجود' || bad 'post-prayer.css مش موجود'
grep -q "'post-prayer.js?v=" sw.js && ok 'sw.js SHELL: post-prayer.js' || bad 'sw.js SHELL مفيهوش post-prayer.js'
grep -q "'adhkar-post.js?v=" sw.js && ok 'sw.js SHELL: adhkar-post.js' || bad 'sw.js SHELL مفيهوش adhkar-post.js'
grep -q 'pa-card-open' post-prayer.css && ok 'post-prayer.css: إخفاء الزرار العائم' || bad 'post-prayer.css مفيهوش إخفاء الزرار العائم'
grep -q 'pa-sura-name' post-prayer.js && ok 'post-prayer.js: بلوكات السور' || bad 'post-prayer.js مفيهوش بلوكات السور'
grep -q 'setAttribute("dir", "ltr")' post-prayer.js && ok 'post-prayer.js: العدّاد باتجاه ltr' || bad 'post-prayer.js العدّاد مش مضبوط الاتجاه'
grep -q 'surahs' adhkar-post.js && ok 'adhkar-post.js: السور من نص المصحف' || bad 'adhkar-post.js مفيهوش السور'
grep -q 'pa-src' post-prayer.js && bad 'المصدر بيتعرض على الصفحة وده اتلغى' || ok 'المصدر مش ظاهر على الصفحة'
grep -q 'pa-group' post-prayer.js && ok 'post-prayer.js: عنوان مجموعة بعد الفجر والمغرب' || bad 'post-prayer.js مفيهوش عنوان المجموعة'
grep -q 'pa-done' post-prayer.js && ok 'post-prayer.js: علامة «تم» في العدّاد' || bad 'post-prayer.js مفيهوش علامة تم'
grep -q 'pa-basmala' post-prayer.js && ok 'post-prayer.js: بسملة فوق كل سورة' || bad 'post-prayer.js مفيهوش البسملة'
grep -q '"repeat": 10' adhkar-post.js && ok 'adhkar-post.js: عدّاد الذكر عشر مرات' || bad 'adhkar-post.js مفيهوش عدّاد العشر'
grep -q 'pa-tap-text' post-prayer.js && ok 'post-prayer.js: نص الذكر هو العدّاد' || bad 'post-prayer.js مفيهوش العدّاد النصي'
grep -q '"grade"' adhkar-post.js && ok 'adhkar-post.js: درجة كل ذكر' || bad 'adhkar-post.js مفيهوش درجة الحديث'

# شارة الاسم أسفل الصفحة.
grep -q 'Made By Ahmed Mohamed' index.html && ok 'index.html: شارة «Made By Ahmed Mohamed»' || bad 'شارة الاسم في index.html غلط'
grep -q 'Ahmed Gamal' index.html app.js && bad 'لسه فيه الاسم القديم Ahmed Gamal' || ok 'مفيش الاسم القديم Ahmed Gamal'
[ -f manifest.webmanifest ] && ok "manifest.webmanifest موجود" || bad "manifest.webmanifest مش موجود"

if [ "$LIVE" = "1" ]; then
    echo "== ٤. ردود الحيّ =="
    for u in "index.html" "seerah.html" "fiqh.html" "books.html" "sw.js" "manifest.webmanifest" "qa.js?v=${QJS:-0}" "qa.css?v=${QCSS:-0}"; do
        code=$(curl -s -o /dev/null -m 20 -w '%{http_code}' "${BASE}${u}" || echo 000)
        if [ "$code" = "200" ]; then ok "200 $u"; else bad "$code $u"; fi
    done
fi

echo
if [ "${#MISSING[@]}" -eq 0 ]; then
    echo "النتيجة: تمام — كل الفحوصات نجحت."
    exit 0
fi
echo "النتيجة: فيه ${#MISSING[@]} مشكلة، ممنوع النشر:"
for m in "${MISSING[@]}"; do echo "  - $m"; done
exit 1
