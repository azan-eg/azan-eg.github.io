/* أذكار بعد الصلاة — الكارت والعدّاد وسطر التذكير.
   النصوص من adhkar-post.js. المصدر مخزّن في البيانات ومش بيتعرض على الصفحة. */
(function () {
    "use strict";

    var STORE_HINT = "pa.hint.v1";
    var STORE_COUNT = "pa.count.v1";
    var COUNT_TARGET = 33;

    function $(id) { return document.getElementById(id); }

    /* أرقام عربية في النص العربي */
    function arabicNum(n) {
        return String(n).replace(/[0-9]/g, function (d) { return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[d]; });
    }

    function read(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) { return fallback; }
    }

    function write(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }

    /* ---------- بناء محتوى الكارت ---------- */

    /* عدّاد بالضغط: نص الذكر نفسه (أو بلوك السورة) هو الزرار */
    function counterNode(storeItem, storeKey, target, extraClass) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "pa-tap" + (extraClass ? " " + extraClass : "");

        var numEl = document.createElement("b");
        numEl.className = "pa-tap-num";
        numEl.setAttribute("dir", "ltr");
        b.appendChild(numEl);

        var api = {
            el: b,
            num: numEl,
            paint: function (n) {
                numEl.textContent = n + " / " + target;
                b.classList.toggle("on", n >= target);
                b.setAttribute("aria-label", "العدّاد: " + n + " من " + target);
                var done = b.querySelector(".pa-done");
                if (n >= target && !done) {
                    var d = document.createElement("i");
                    d.className = "pa-done";
                    d.textContent = "تم";
                    b.appendChild(d);
                } else if (n < target && done) {
                    done.remove();
                }
            },
            read: function () {
                var st = read(STORE_COUNT, {});
                var mm = st[storeItem] || {};
                return Number(mm[storeKey] || 0);
            },
            clear: function () {
                var st = read(STORE_COUNT, {});
                delete st[storeItem];
                write(STORE_COUNT, st);
                api.paint(0);
            }
        };

        b.addEventListener("click", function () {
            var st = read(STORE_COUNT, {});
            var mm = st[storeItem] || {};
            var cur = Number(mm[storeKey] || 0);
            if (cur >= target) return; /* واقف عند الهدف */
            mm[storeKey] = cur + 1;
            st[storeItem] = mm;
            write(STORE_COUNT, st);
            api.paint(mm[storeKey]);
        });

        api.paint(api.read());
        return api;
    }

    function resetBtn(onReset) {
        var r = document.createElement("button");
        r.type = "button";
        r.className = "pa-reset";
        r.textContent = "ابدأ من جديد";
        r.addEventListener("click", onReset);
        return r;
    }

    /* عدّاد التسبيح: ٣ أزرار (سبحان الله / الحمد لله / الله أكبر) */
    function buildCounter(item) {
        var box = document.createElement("div");
        box.className = "pa-counter" + (item.counter.length === 1 ? " pa-counter-single" : "");
        box.setAttribute("role", "group");
        box.setAttribute("aria-label", "عدّاد التسبيح");

        var state = read(STORE_COUNT, {});
        var mine = state[item.id] || {};
        var parts = [];

        item.counter.forEach(function (word, idx) {
            var key = item.id + ":" + idx;

            var b = document.createElement("button");
            b.type = "button";
            b.className = "pa-count-btn";
            b.innerHTML = "<span>" + word + "</span><b dir=\"ltr\"></b>";
            var numEl = b.querySelector("b");

            function paint(n) {
                numEl.textContent = n + " / " + COUNT_TARGET;
                b.classList.toggle("on", n >= COUNT_TARGET);
                b.setAttribute("aria-label", word + ": " + n + " من " + COUNT_TARGET);
                var done = b.querySelector(".pa-done");
                if (n >= COUNT_TARGET && !done) {
                    var d = document.createElement("i");
                    d.className = "pa-done";
                    d.textContent = "تم";
                    b.appendChild(d);
                } else if (n < COUNT_TARGET && done) {
                    done.remove();
                }
            }

            paint(Number(mine[key] || 0));

            b.addEventListener("click", function () {
                var s = read(STORE_COUNT, {});
                var m = s[item.id] || {};
                var cur = Number(m[key] || 0);
                if (cur >= COUNT_TARGET) return; /* واقف عند الهدف */
                m[key] = cur + 1;
                s[item.id] = m;
                write(STORE_COUNT, s);
                paint(m[key]);
            });

            parts.push({ paint: paint });
            box.appendChild(b);
        });

        var reset = document.createElement("button");
        reset.type = "button";
        reset.className = "pa-reset";
        reset.textContent = "ابدأ من جديد";
        reset.addEventListener("click", function () {
            var s = read(STORE_COUNT, {});
            delete s[item.id];
            write(STORE_COUNT, s);
            parts.forEach(function (x) { x.paint(0); });
        });

        return { box: box, reset: reset };
    }

    /* زرار خفيف: يمسح كل العدّادات ويرجّع من الأول */
    function restartAll() {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pa-restart";
        btn.innerHTML = '<span class="pa-restart-ico" aria-hidden="true">\u21ba</span><span>إعادة الأذكار من الأول</span>';
        btn.addEventListener("click", function () {
            write(STORE_COUNT, {});
            buildCard();
            var card = $("pa-card");
            if (card) {
                try { card.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) { card.scrollIntoView(); }
            }
        });
        return btn;
    }

    function buildCard() {
        var body = $("pa-body");
        var data = window.POST_ADHKAR;
        if (!body || !data || !data.length) return;
        body.innerHTML = "";

        /* إعادة السلسلة كلها من الأول — فوق قبل قايمة الأذكار */
        body.appendChild(restartAll());

        var num = 0;

        data.forEach(function (item) {
            if (item.group) {
                var gh = document.createElement("p");
                gh.className = "pa-group";
                gh.textContent = item.group;
                body.appendChild(gh);
            }

            var wrap = document.createElement("div");
            wrap.className = "pa-item" + (item.group ? " pa-item-group" : "");

            var label = (item.group || item.surahs) ? "" : (++num) + ". ";

            var noteEl = null;
            if (item.note) {
                noteEl = document.createElement("p");
                noteEl.className = "pa-meta";
                noteEl.textContent = item.note;
            }

            if (item.group && noteEl) wrap.appendChild(noteEl);

            if (item.surahs && item.surahs.length) {
                var sbox = document.createElement("div");
                sbox.className = "pa-surahs";

                item.surahs.forEach(function (s, si) {
                    var c = counterNode(item.id, "s" + si, 1, "pa-sura");

                    var nm = document.createElement("span");
                    nm.className = "pa-sura-name";
                    nm.textContent = (++num) + ". " + s.name;
                    c.el.insertBefore(nm, c.num);

                    if (s.basmala) {
                        var bm = document.createElement("span");
                        bm.className = "pa-basmala";
                        bm.textContent = s.basmala;
                        c.el.insertBefore(bm, c.num);
                    }

                    var tx = document.createElement("span");
                    tx.className = "pa-sura-text";
                    tx.textContent = s.verses.join(" ");
                    c.el.insertBefore(tx, c.num);

                    sbox.appendChild(c.el);
                });

                wrap.appendChild(sbox);
            } else if (item.counter && item.counter.length) {
                var cc = buildCounter(item);
                wrap.appendChild(cc.box);

                if (noteEl) wrap.appendChild(noteEl);

                var p0 = document.createElement("p");
                p0.className = "pa-text";
                p0.textContent = label + item.text;
                wrap.appendChild(p0);

                wrap.appendChild(cc.reset);
                body.appendChild(wrap);
                return;
            } else {
                var target = item.repeat || 1;
                var c2 = counterNode(item.id, "0", target);

                var t = document.createElement("span");
                t.className = "pa-tap-text";
                t.textContent = label + item.text;
                c2.el.insertBefore(t, c2.num);

                wrap.appendChild(c2.el);
                if (target > 1) wrap.appendChild(resetBtn(c2.clear));
            }

            body.appendChild(wrap);
        });

    }

    /* ---------- سطر التذكير بعد تعليم الصلاة ---------- */

    function plogSnapshot() {
        var raw = read("plog.v1", {});
        return raw && typeof raw === "object" ? raw : {};
    }

    function doneSet(snap, stamp) {
        var arr = snap && snap[stamp];
        return Array.isArray(arr) ? arr.slice() : [];
    }

    /* أي صلاة اتعلّمت بين اللقطتين. مش بنفترض شكل التاريخ المستخدم في التخزين،
       بنقارن القيمة القديمة بالجديدة على كل المفاتيح. */
    function addedBetween(before, now) {
        var out = [];
        Object.keys(now).forEach(function (stamp) {
            var was = doneSet(before, stamp);
            doneSet(now, stamp).forEach(function (key) {
                if (was.indexOf(key) === -1) out.push({ stamp: stamp, key: key });
            });
        });
        return out;
    }

    function showHint() {
        var hint = $("pa-hint");
        if (hint) hint.hidden = false;
    }

    function hideHint() {
        var hint = $("pa-hint");
        if (hint) hint.hidden = true;
    }

    function openCard() {
        var card = $("pa-card");
        if (!card) return;
        card.open = true;
        hideHint();
        try { card.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { card.scrollIntoView(); }
    }

    function wirePlog() {
        var row = $("plog-row");
        var hintBtn = $("pa-hint-btn");
        if (hintBtn) hintBtn.addEventListener("click", openCard);

        if (!row) return;
        var before = plogSnapshot();

        row.addEventListener("click", function () {
            /* app.js بيرسم الصف من جديد بعد كل ضغطة، فبنقرا الحالة بعده. */
            setTimeout(function () {
                var now = plogSnapshot();
                var added = addedBetween(before, now);
                before = now;
                if (!added.length) return;

                var shown = read(STORE_HINT, {});
                var fresh = added.filter(function (a) {
                    var seen = shown[a.stamp] || [];
                    return seen.indexOf(a.key) === -1;
                });
                if (!fresh.length) return; /* اتقالت خلاص للصلاة دي النهارده */

                fresh.forEach(function (a) {
                    var seen = shown[a.stamp] || [];
                    seen.push(a.key);
                    shown[a.stamp] = seen;
                });
                write(STORE_HINT, shown);
                showHint();
            }, 30);
        });
    }

    /* الزرار العائم «اسألني» يختفي وهو مفتوح (طلب أحمد) */
    function wireCard() {
        var card = $("pa-card");
        if (!card) return;
        function sync() {
            document.documentElement.classList.toggle("pa-card-open", !!card.open);
        }
        card.addEventListener("toggle", sync);
        sync();
    }

    function init() {
        if (!window.POST_ADHKAR) return;
        buildCard();
        wireCard();
        wirePlog();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
