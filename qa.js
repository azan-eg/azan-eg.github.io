/* اسأل — صندوق أسئلة بيجاوب من محتوى الموقع بس، وكل إجابة معاها مصدرها.
   الواجهة بتتبني من هنا، فالتعديل على index.html سطرين بس. */
(function () {
    "use strict";

    var ENDPOINT = window.QA_ENDPOINT || "https://azan-qa.ahmedmohamedgamal1o1.workers.dev/ask";
    var MAX = 300;
    var LIMIT_MSG = "وصلت لحد الأسئلة النهارده. تقدر ترجع بكدّه بكرة، أو تدور في الموقع على طول.";
    var NET_MSG = "مفيش اتصال بالخدمة دلوقتي. جرّب تاني بعد شوية.";
    var ERR_MSG = "حصلت مشكلة مؤقتة. جرّب تاني بعد شوية.";

    var fab, box, back, closeBtn, list, form, input, send, count, hist;
    var busy = false;
    var lastFocus = null;

    function markup() {
        return (
            '<button type="button" class="qa-fab" id="qa-fab" aria-label="اسأل عن آية أو حديث">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.9 8.9 0 0 1-3.8-.9L3 21l1.9-4.7A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4Z"/><path class="qa-spark" d="M12 7c.44 2.55 1.65 3.76 4.2 4.2-2.55.44-3.76 1.65-4.2 4.2-.44-2.55-1.65-3.76-4.2-4.2 2.55-.44 3.76-1.65 4.2-4.2Z"/></svg>' +
            "<span>اسألني</span></button>" +
            '<div class="qa" id="qa" hidden>' +
            '<div class="qa-back" id="qa-back"></div>' +
            '<div class="qa-sheet" role="dialog" aria-modal="true" aria-label="اسألني في أي حاجة">' +
            '<div class="qa-head"><span class="qa-title">اسألني في أي حاجة</span>' +
            '<span class="qa-tools"><button type="button" class="qa-tool" id="qa-new">دردشة جديدة</button>' +
            '<button type="button" class="qa-tool" id="qa-histbtn" aria-label="المحادثات السابقة">السجل</button></span>' +
            '<button type="button" class="qa-x" id="qa-x" aria-label="إغلاق">&times;</button></div>' +
            '<div class="qa-hist" id="qa-hist" hidden></div>' +
            '<div class="qa-list" id="qa-list"></div>' +
            '<form class="qa-form" id="qa-form" autocomplete="off">' +
            '<textarea class="qa-input" id="qa-input" rows="1" maxlength="' + MAX + '" placeholder="اكتب سؤالك…" enterkeyhint="send" aria-label="سؤالك"></textarea>' +
            '<button type="submit" class="qa-send" id="qa-send">اسأل</button>' +
            "</form>" +
            '<div class="qa-count" id="qa-count"></div>' +
            "</div></div>"
        );
    }

    function pageCity() {
        var cc = "EG";
        var name = "";
        try {
            cc = String(localStorage.getItem("country.v1") || "EG").replace(/"/g, "");
            name = String(localStorage.getItem("city.v1") || "").replace(/"/g, "");
            if (!name) {
                var saved = localStorage.getItem("city." + cc.toLowerCase() + ".v1");
                if (saved) name = String(JSON.parse(saved).name || "").replace(/"/g, "");
            }
        } catch (e) { /* ignore */ }
        return { city: name, cc: cc };
    }

    /* ثلاثة نقط بتنبض وهي مستنية الرد — من غير أي نص مرئي. */
    function typingDots() {
        var box = el("div", "qa-wait");
        box.setAttribute("role", "status");
        box.setAttribute("aria-label", "جاري تحضير الإجابة");
        for (var i = 0; i < 3; i++) box.appendChild(el("span", "qa-dot"));
        return box;
    }

    /* آخر ٣ أسئلة وردودها — في الذاكرة بس، عشان الأسئلة المتابعة تتفهم. */
    var history = [];
    var OPENED_KEY = "qa.opened.v1";
    var CUR_KEY = "qa.chat.v1", IDX_KEY = "qa.chats.v1", MAX_CHATS = 20, MAX_MSGS = 60;
    var cur = { id: "", ts: 0, msgs: [] };          /* المحادثة الحالية */

    function nowId() { return "c" + Date.now().toString(36); }
    function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

    function loadCur() {
        try {
            var raw = safeGet(CUR_KEY);
            if (!raw) return null;
            var o = JSON.parse(raw);
            if (!o || !Array.isArray(o.msgs)) return null;
            return o;
        } catch (e) { return null; }
    }
    function saveCur() {
        try { safeSet(CUR_KEY, JSON.stringify(cur)); } catch (e) { /* ignore */ }
        var idx = listChats();
        var i = idx.findIndex(function (x) { return x.id === cur.id; });
        var title = (cur.msgs.find(function (m) { return m.r === "q"; }) || {}).text || "محادثة";
        var item = { id: cur.id, ts: cur.ts || Date.now(), title: String(title).slice(0, 60) };
        if (i >= 0) idx[i] = item; else idx.unshift(item);
        idx = idx.sort(function (a, b) { return b.ts - a.ts; }).slice(0, MAX_CHATS);
        safeSet(IDX_KEY, JSON.stringify(idx));
    }
    function listChats() {
        try {
            var raw = safeGet(IDX_KEY);
            var a = raw ? JSON.parse(raw) : [];
            return Array.isArray(a) ? a : [];
        } catch (e) { return []; }
    }
    function getChat(id) {
        if (!id) return null;
        if (cur.id === id) return cur;
        try {
            var raw = safeGet("qa.chat." + id);
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }
    function persistArchive() {
        /* نحفظ المحادثة الحالية في مفتاحها الخاص عشان تفضل في السجل */
        if (cur.id) safeSet("qa.chat." + cur.id, JSON.stringify(cur));
    }

    function quietPulse() {
        var fab = document.getElementById("qa-fab");
        if (fab) fab.classList.add("is-quiet");
    }

    function markOpened() {
        try { localStorage.setItem(OPENED_KEY, "1"); } catch (e) {}
        quietPulse();
    }

    function wasOpened() {
        try { return localStorage.getItem(OPENED_KEY) === "1"; } catch (e) { return false; }
    }

    function remember(q, r) {
        var a = String((r && (r.lead || r.message)) || "").replace(/\s+/g, " ").trim().slice(0, 200);
        if (!a) return;
        history.push({ q: String(q).slice(0, 120), a: a });
        if (history.length > 6) history.shift();
    }
    /* آخر ٤ أسئلة وردود من المحادثة الحالية — عشان المتابعة («طب ليه؟») تتفهم */
    function turnHistory() {
        var out = [], pending = null;
        for (var i = 0; i < cur.msgs.length; i++) {
            var m = cur.msgs[i];
            if (m.r === "q") pending = m.text;
            else if (pending && m.r === "a") {
                var a = String((m.data && (m.data.lead || m.data.message)) || m.text || "").replace(/\s+/g, " ").trim().slice(0, 200);
                if (a) out.push({ q: String(pending).slice(0, 120), a: a });
                pending = null;
            }
        }
        return out.slice(-4);
    }

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    }

    function reducedMotion() {
        try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
    }

    function flashSpark() {
        var f = document.getElementById("qa-fab");
        if (!f || reducedMotion()) return;
        f.classList.remove("is-flash");
        void f.offsetWidth; /* restart the animation */
        f.classList.add("is-flash");
        setTimeout(function () { f.classList.remove("is-flash"); }, 450);
    }

    function open() {
        markOpened();
        lastFocus = document.activeElement;
        box.hidden = false;
        document.documentElement.style.overflow = "hidden";
        /* الصندوق يطلع من تحت، والشرارة تلمع مرة واحدة. */
        void box.offsetWidth;
        box.classList.add("is-open");
        flashSpark();
        /* الكيبورد لازم يطلع من نفس لمسة المستخدم، فالفوكس فورًا. */
        try { input.focus(); } catch (e) {}
        setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    }

    function close() {
        var done = function () {
            box.hidden = true;
            box.classList.remove("is-open");
            if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
        };
        document.documentElement.style.overflow = "";
        if (reducedMotion()) { done(); return; }
        /* ينزل بنفس الحركة (٠.٢٥ ثانية) وبعدين يتشال من الشاشة. */
        box.classList.remove("is-open");
        setTimeout(done, 250);
    }

    function addQuestion(text) {
        var card = el("div", "qa-turn");
        var q = el("div", "qa-q", text);
        var body = el("div", "qa-body");
        card.appendChild(q);
        card.appendChild(body);
        list.appendChild(card);
        return { card: card, body: body, q: q };
    }

    /* «معلومة عامة» مش مصدر — دي مجرد علامة من السيرفر إن الرد من غير اقتباس. */
    /* لينكات المصدر: http/https بس — أي scheme تاني بيترفض */
    function safeHref(u) {
        var s = String(u || "").trim();
        return /^https?:\/\//i.test(s) ? s : "";
    }
    function isFakeSource(s) {
        var t = String(s || "").replace(/\s+/g, " ").trim();
        return !t || /^معلومة عامة$/.test(t) || /^معلومات عامة$/.test(t);
    }

    function renderAnswer(card, body, r) {
        body.textContent = "";
        if (r && r.ok) {
            body.appendChild(el("p", "qa-lead", r.lead || ""));
            /* الاقتباس وسطر المصدر بيظهروا بس لما يكون فيه مصدر حقيقي. */
            if (r.quote) body.appendChild(el("blockquote", "qa-quote", r.quote));
            var ref = isFakeSource(r.ref) ? "" : String(r.ref).trim();
            var source = isFakeSource(r.source) ? "" : String(r.source).trim();
            if (ref || source) {
                var src = el("div", "qa-src");
                src.appendChild(document.createTextNode("المصدر: "));
                if (ref) src.appendChild(el("b", null, ref));
                if (ref && source) src.appendChild(document.createTextNode(" — "));
                if (source) src.appendChild(document.createTextNode(source));
                body.appendChild(src);
            }
            /* رد من النت: لينك المصدر ظاهر تحت الرد. */
            if (r.sourceUrl) {
                var wl = el("div", "qa-src");
                wl.appendChild(document.createTextNode("من " + (r.sourceTitle || r.sourceHost || "المصدر") + ": "));
                var wa = el("a", null, r.sourceHost || "المصدر");
                wa.href = safeHref(r.sourceUrl);
                wa.target = "_blank";
                wa.rel = "noopener";
                wl.appendChild(wa);
                body.appendChild(wl);
            }
            if (r.note && !isFakeSource(r.note)) body.appendChild(el("p", "qa-note", r.note));
            return;
        }
        body.className = "qa-body qa-no";
        body.appendChild(el("p", null, (r && r.message) || ERR_MSG));
        if (r && r.link && r.link.url) {
            var a = el("a", null, r.link.label || "المصدر");
            a.href = safeHref(r.link.url);
            a.target = "_blank";
            a.rel = "noopener";
            body.appendChild(a);
        }
    }

    function renderLocal(card, body, msg) {
        body.className = "qa-body qa-no";
        body.textContent = "";
        body.appendChild(el("p", null, msg));
    }

    function updateCount() {
        var n = String(input.value || "").length;
        count.textContent = n > MAX - 60 ? n + " / " + MAX : "";
    }

    function ask() {
        var text = String(input.value || "").replace(/\s+/g, " ").trim();
        if (!text || busy) return;
        if (text.length > MAX) text = text.slice(0, MAX);

        var qa = addQuestion(text);
        var card = qa.card;
        var body = qa.body;
        if (!cur.id) { cur.id = nowId(); cur.ts = Date.now(); }
        cur.msgs.push({ r: "q", text: text });
        if (cur.msgs.length > MAX_MSGS) cur.msgs = cur.msgs.slice(-MAX_MSGS);
        saveCur(); persistArchive();
        body.appendChild(typingDots());
        input.value = "";
        updateCount();
        card.scrollIntoView({ block: "nearest" });

        busy = true;
        send.disabled = true;

        var where = pageCity();
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;

        fetch(ENDPOINT, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ q: text, city: where.city, cc: where.cc, h: turnHistory() }),
            signal: ctrl ? ctrl.signal : undefined
        })
            .then(function (res) {
                if (!res.ok) throw new Error("HTTP " + res.status);
                return res.json();
            })
            .then(function (r) {
                if (r && r.kind === "limit") {
                    renderLocal(card, body, LIMIT_MSG);
                    cur.msgs.push({ r: "a", text: LIMIT_MSG });
                } else {
                    renderAnswer(card, body, r);
                    remember(text, r);
                    cur.msgs.push({ r: "a", data: r });
                }
                if (cur.msgs.length > MAX_MSGS) cur.msgs = cur.msgs.slice(-MAX_MSGS);
                saveCur(); persistArchive();
            })
            .catch(function () {
                renderLocal(card, body, NET_MSG);
                cur.msgs.push({ r: "a", text: NET_MSG });
                saveCur(); persistArchive();
            })
            .then(function () {
                if (timer) clearTimeout(timer);
                busy = false;
                send.disabled = false;
                card.scrollIntoView({ block: "nearest" });
            });
    }

    function turnFor(m) {
        var t = addQuestion(m.r === "q" ? m.text : "");
        return t;
    }
    function restoreMsgs() {
        list.textContent = "";
        for (var i = 0; i < cur.msgs.length; i++) {
            var m = cur.msgs[i];
            if (m.r === "q") {
                var q = el("div", "qa-turn");
                q.appendChild(el("div", "qa-q", m.text));
                list.appendChild(q);
            } else if (m.r === "a") {
                var last = list.lastElementChild;
                var body = el("div", "qa-body");
                if (!last || last.className.indexOf("qa-turn") < 0) { last = el("div", "qa-turn"); list.appendChild(last); }
                last.appendChild(body);
                if (m.data) renderAnswer(last, body, m.data);
                else { body.className = "qa-body qa-no"; body.appendChild(el("p", null, m.text || "")); }
            }
        }
        var end = document.createElement("div");
        list.appendChild(end);
        end.scrollIntoView({ block: "end" });
    }
    function renderHist() {
        hist.textContent = "";
        var idx = listChats();
        if (!idx.length) { hist.appendChild(el("p", "qa-hempty", "مفيش محادثات قديمة.")); return; }
        idx.forEach(function (c) {
            var b = el("button", "qa-hitem");
            b.type = "button";
            b.appendChild(el("span", "qa-htitle", c.title || "محادثة"));
            var d = new Date(c.ts || Date.now());
            b.appendChild(el("span", "qa-hdate", d.toLocaleDateString("ar-EG", { day: "numeric", month: "short" })));
            b.addEventListener("click", function () {
                var o = getChat(c.id);
                if (!o || !o.msgs) return;
                persistArchive();
                cur = o;
                safeSet(CUR_KEY, JSON.stringify(cur));
                restoreMsgs();
                hist.hidden = true;
            });
            hist.appendChild(b);
        });
    }
    function build() {
        var wrap = document.createElement("div");
        wrap.innerHTML = markup();
        while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

        fab = document.getElementById("qa-fab");
        box = document.getElementById("qa");
        back = document.getElementById("qa-back");
        closeBtn = document.getElementById("qa-x");
        list = document.getElementById("qa-list");
        form = document.getElementById("qa-form");
        input = document.getElementById("qa-input");
        send = document.getElementById("qa-send");
        count = document.getElementById("qa-count");
        hist = document.getElementById("qa-hist");

        /* استرجاع المحادثة المحفوظة على الجهاز */
        var saved = loadCur();
        if (saved && saved.msgs && saved.msgs.length) {
            cur = saved;
            restoreMsgs();
        } else {
            cur = { id: "", ts: 0, msgs: [] };
        }

        var newBtn = document.getElementById("qa-new");
        if (newBtn) newBtn.addEventListener("click", function () {
            if (busy) return;
            persistArchive();
            cur = { id: "", ts: 0, msgs: [] };
            safeSet(CUR_KEY, JSON.stringify(cur));
            list.textContent = "";
            hist.hidden = true;
            try { input.focus(); } catch (e) {}
        });
        var hb = document.getElementById("qa-histbtn");
        if (hb) hb.addEventListener("click", function () { renderHist(); hist.hidden = !hist.hidden; });

        if (wasOpened()) quietPulse();
        fab.addEventListener("click", open);
        closeBtn.addEventListener("click", close);
        back.addEventListener("click", close);
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && !box.hidden) close();
        });
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            ask();
        });
        input.addEventListener("input", updateCount);
        input.addEventListener("keydown", function (e) {
            if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
                e.preventDefault();
                ask();
            }
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
    else build();
})();
