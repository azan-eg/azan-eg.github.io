/* Bridge between the page and the Android app (window.AndroidApp), plus anonymous error reports.
   Loaded before app.js. Does nothing special in a normal browser except report page errors. */
(function () {
    'use strict';
    var A = window.AndroidApp || null;
    var API = 'https://adhan-push.ahmedmohamedgamal1o1.workers.dev';
    var DEV = 'https://azan-devices.ahmedmohamedgamal1o1.workers.dev';
    var VER = 'page-76';


    /* ---- عدّاد أجهزة التطبيق: مرة واحدة في العمر لكل جهاز، جوه التطبيق بس ----
       مفيش أي واجهة ولا انتظار. لو النت قطع، بيسكت ويجرّب في الفتحة الجاية. */
    (function () {
        try {
            if (!A) return;                                  /* موقع عادي: مفيش أي حاجة */
            var LS = window.localStorage;
            if (LS.getItem('dev.done.v1') === '1') return;   /* اتعدّ قبل كده */
            var id = LS.getItem('dev.id.v1');
            if (!id || !/^[a-z0-9]{10,40}$/.test(id)) {
                id = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
                LS.setItem('dev.id.v1', id);
            }
            fetch(DEV + '/dev', {
                method: 'POST', mode: 'cors', keepalive: true,
                headers: { 'content-type': 'text/plain' }, body: id
            }).then(function (r) {
                if (r && r.ok) { try { LS.setItem('dev.done.v1', '1'); } catch (e) {} }
            }).catch(function () { /* ignore */ });
        } catch (e) { /* عمرها ما توقف الصفحة */ }
    })();

    /* ---- anonymous error reports (message + stack only, no personal data) ---- */
    var sent = 0, seen = {};
    function report(msg, stack) {
        try {
            msg = String(msg || '').slice(0, 300);
            stack = String(stack || '').slice(0, 1800);
            if (!msg || sent >= 3 || seen[msg]) return;
            seen[msg] = 1; sent++;
            if (A && A.reportError) { A.reportError(msg, stack); return; }
            var day = new Date().toISOString().slice(0, 10), key = 'err.day.v1', n = 0;
            try {
                var o = JSON.parse(localStorage.getItem(key) || '{}');
                if (o.d === day) n = o.n || 0;
                if (n >= 6) return;
                localStorage.setItem(key, JSON.stringify({ d: day, n: n + 1 }));
            } catch (e) { /* ignore */ }
            fetch(API + '/err', {
                method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
                body: JSON.stringify({ src: 'page', kind: 'js', v: VER, msg: msg, stack: stack })
            }).catch(function () { /* ignore */ });
        } catch (e) { /* never break the page */ }
    }
    window.addEventListener('error', function (e) {
        var f = String(e.filename || '');
        if (f && f.indexOf(location.origin) !== 0) return;   /* browser extensions, other sites */
        if (!e.message || /^Script error/.test(e.message) || /ResizeObserver/.test(e.message)) return;
        report(e.message + ' @' + f.split('/').pop() + ':' + e.lineno + ':' + e.colno, e.error && e.error.stack);
    });
    window.addEventListener('unhandledrejection', function (e) {
        var r = e.reason;
        var m = r && r.message ? r.message : String(r);
        if (/Failed to fetch|NetworkError|Load failed|AbortError|aborted/i.test(m)) return;  /* bad network is not a bug */
        report('unhandled: ' + m, r && r.stack);
    });

    if (!A) return;

    /* ---- keep a copy of the saved data inside the app, so Android backup can carry it to a new install ---- */
    var SKIP = /^(timings|hijriMonths|prefetch|push\.|uv\.|upd\.|no-track|err\.)/;
    if (A.snapshot && A.saveSnapshot) {
        try {
            if (localStorage.getItem('city.v1') === null) {
                var s = A.snapshot();
                if (s) {
                    var o = JSON.parse(s);
                    for (var k in o) {
                        if (Object.prototype.hasOwnProperty.call(o, k) && !SKIP.test(k) && localStorage.getItem(k) === null) localStorage.setItem(k, o[k]);
                    }
                }
            }
        } catch (e) { report('snapshot restore: ' + e.message, e.stack); }
        var last = '';
        var snap = function () {
            try {
                var o = {}, any = false;
                for (var i = 0; i < localStorage.length; i++) {
                    var k = localStorage.key(i);
                    if (SKIP.test(k)) continue;
                    o[k] = localStorage.getItem(k); any = true;
                }
                if (!any) return;
                var j = JSON.stringify(o);
                if (j === last || j.length > 850000) return;
                last = j;
                A.saveSnapshot(j);
            } catch (e) { /* ignore */ }
        };
        setTimeout(snap, 3000);
        setInterval(snap, 15000);
        document.addEventListener('visibilitychange', function () { if (document.hidden) snap(); });
        window.addEventListener('pagehide', snap);
    }

    /* ---- hand the exact times the page shows to the app's alarms ---- */
    var KEYS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    window.__nativeTimes = function (c, days) {
        try {
            if (!A.setTimes || !c) return;
            var m = {};
            days.forEach(function (d) {
                var t = d[1] && d[1].timings, o = {};
                if (!t) return;
                KEYS.forEach(function (k) { o[k] = String(t[k]).slice(0, 5); });
                m[d[0]] = o;
            });
            A.setTimes(c.name, c.lat, c.lng, JSON.stringify(m));
        } catch (e) { report('setTimes: ' + e.message, e.stack); }
    };
})();
