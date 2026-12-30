/* Service worker: offline shell + cached prayer timings */
var CACHE = 'prayer-v305';
var SHELL = [
    './',
    'index.html',
    'app.css?v=112',
    'app-bridge.js?v=2',
    'app.js?v=172',
    'data.js?v=7',
    'hadith.js?v=1',
    'hadiths.js?v=4',
    'hadiths.css?v=2',
    'quran.js?v=1',
    'manifest.webmanifest',
    'icons/icon-192-v3.png',
    'icons/icon-512-v3.png',
    'icons/apple-touch-icon-v3.png',
    'icons/favicon-32-v3.png',
    'icons/favicon-96-v3.png',
    'audio/adhan.mp3?v=4',
    'audio/cover-quran.jpg?v=1',
    'fonts/cairo-arabic.woff2',
    'fonts/cairo-latin.woff2',
    'fonts/amiri-arabic.woff2',
    'fonts/amiri-latin.woff2',
    'qa.css?v=22',
    'qa.js?v=22',
 'post-prayer.css?v=7',
 'adhkar-post.js?v=6',
 'post-prayer.js?v=8',
 'cert-design.jpg',
 'hifz.css?v=63',
 'hifz.js?v=71'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return cache.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('prayer-') === 0; }).map(function (k) {
                return caches.delete(k);
            }));
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (event) {
    var req = event.request;
    if (req.method !== 'GET') return;

    var url = new URL(req.url);

    // Prayer timings: network first, fall back to the last response we saw.
    if (url.hostname === 'api.aladhan.com') {
        event.respondWith(
            fetch(req).then(function (res) {
                var copy = res.clone();
                caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
                return res;
            }).catch(function () {
                return caches.match(req);
            })
        );
        return;
    }

    if (url.origin !== self.location.origin) return;
    if (/(stats(\.json|\.html)|versions\.json)$/.test(url.pathname)) return;
    // Only precached or versioned files go in the cache. Cache-busting probes pass through, so the cache cannot grow without limit.
    var rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);
    var known = url.search.indexOf('v=') > -1 || rel === '' || SHELL.some(function (p) { return p.split('?')[0] === rel; });
    if (req.mode !== 'navigate' && !known) return;

    // Page loads: network first so updates land, offline falls back to the shell.
var CACHE = 'prayer-v305';
var SHELL = [
    './',
    'index.html',
    'app.css?v=112',
    'app-bridge.js?v=2',
    'app-173.js?v=173',
    'data.js?v=7',
    'hadith.js?v=1',
    'hadiths.js?v=4',
    'hadiths.css?v=2',
    'quran.js?v=1',
    'manifest.webmanifest',
    'icons/icon-192-v3.png',
    'icons/icon-512-v3.png',
    'icons/apple-touch-icon-v3.png',
    'icons/favicon-32-v3.png',
    'icons/favicon-96-v3.png',
    'audio/adhan.mp3?v=4',
    'audio/cover-quran.jpg?v=1',
    'fonts/cairo-arabic.woff2',
    'fonts/cairo-latin.woff2',
    'fonts/amiri-arabic.woff2',
    'fonts/amiri-latin.woff2',
    'qa.css?v=22',
    'qa.js?v=22',
 'post-prayer.css?v=7',
 'adhkar-post.js?v=6',
 'post-prayer.js?v=8',
 'cert-design.jpg',
 'hifz.css?v=63',
 'hifz.js?v=71'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return cache.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); }));
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('prayer-') === 0; }).map(function (k) {
                return caches.delete(k);
            }));
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (event) {
    var req = event.request;
    if (req.method !== 'GET') return;

    var url = new URL(req.url);

    // Prayer timings: network first, fall back to the last response we saw.
    if (url.hostname === 'api.aladhan.com') {
        event.respondWith(
            fetch(req).then(function (res) {
                var copy = res.clone();
                caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
                return res;
            }).catch(function () {
                return caches.match(req);
            })
        );
        return;
    }

    if (url.origin !== self.location.origin) return;
    if (/(stats(\.json|\.html)|versions\.json)$/.test(url.pathname)) return;
    // Only precached or versioned files go in the cache. Cache-busting probes pass through, so the cache cannot grow without limit.
    var rel = url.pathname.slice(new URL(self.registration.scope).pathname.length);
    var known = url.search.indexOf('v=') > -1 || rel === '' || SHELL.some(function (p) { return p.split('?')[0] === rel; });
    if (req.mode !== 'navigate' && !known) return;

    // Page loads: network first so updates land, offline falls back to the shell.
    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req, { cache: 'no-cache' }).catch(function () {
                return caches.match('index.html').then(function (res) {
                    return res || caches.match('./');
                });
            })
        );
        return;
    }

    // ملفات التطبيق (js/css/html): الشبكة الأول — أي تحديث بيوصل من أول فتحة، والكاش بديل للأوفلاين بس
    if (/(\.js|\.css|\.html)$/.test(url.pathname)) {
        event.respondWith(
            fetch(req, { cache: 'no-cache' }).then(function (res) {
                if (res && res.status === 200 && res.type === 'basic') {
                    var copy = res.clone();
                    caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
                }
                return res;
            }).catch(function () { return caches.match(req); })
        );
        return;
    }

    // الصور والخطوط والصوت: الكاش الأول (ملفات ثابتة مش بتتغير)
    event.respondWith(
        caches.match(req).then(function (hit) {
            if (hit) return hit;
            return fetch(req).then(function (res) {
                if (res && res.status === 200 && res.type === 'basic') {
                    var copy = res.clone();
                    caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
                }
                return res;
            });
        })
    );
});


/* إشعار الأذان من السيرفر (push فاضي): الاسم بيتحدد من المواقيت المخزنة في الجهاز */
var AR = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
function pushIdb() {
    return new Promise(function (res) {
        try {
            var rq = indexedDB.open('azan', 1);
            rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
            rq.onsuccess = function () {
                try {
                    var g = rq.result.transaction('kv', 'readonly').objectStore('kv').get('times');
                    g.onsuccess = function () { res(g.result || null); };
                    g.onerror = function () { res(null); };
                } catch (e) { res(null); }
            };
            rq.onerror = function () { res(null); };
        } catch (e) { res(null); }
    });
}
function cairoParts() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { stamp: p.day + '-' + p.month + '-' + p.year, min: Number(p.hour) * 60 + Number(p.minute) };
}
/* الدول التانية (السعودية والأردن والإمارات والجزائر وسوريا): المواقيت المخزنة بتوقيت الجهاز، فبنقارن بساعة الجهاز */
function localParts(d) {
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return { stamp: p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear(), min: d.getHours() * 60 + d.getMinutes() };
}
function partsFor(data) { return data && data.cc && data.cc !== 'EG' ? localParts(new Date()) : cairoParts(); }
function nearest(day, c) {
    if (!day) return null;
    c = c || cairoParts();
    var best = null, bd = 1e9;
    Object.keys(AR).forEach(function (k) {
        if (!day[k]) return;
        var t = String(day[k]).split(':'), d = Math.abs(Number(t[0]) * 60 + Number(t[1]) - c.min);
        if (d < bd) { bd = d; best = k; }
    });
    return bd <= 4 ? best : null;
}
function prayerNow() {
    return pushIdb().then(function (data) {
        if (!data) return null;
        var c = partsFor(data), k = nearest(data.days && data.days[c.stamp], c);
        if (k) return k;
        if (!data.lat || (data.cc && data.cc !== 'EG')) return null;
        var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 2500);
        return fetch('https://api.aladhan.com/v1/timings/' + c.stamp + '?latitude=' + data.lat + '&longitude=' + data.lng + '&method=5', { signal: ctl.signal })
            .then(function (r) { return r.json(); })
            .then(function (j) { clearTimeout(to); return nearest(j.data.timings && {
                Fajr: String(j.data.timings.Fajr).slice(0, 5), Dhuhr: String(j.data.timings.Dhuhr).slice(0, 5), Asr: String(j.data.timings.Asr).slice(0, 5),
                Maghrib: String(j.data.timings.Maghrib).slice(0, 5), Isha: String(j.data.timings.Isha).slice(0, 5) }); })
            .catch(function () { clearTimeout(to); return null; });
    }).catch(function () { return null; });
}
var LINES = {
    Fajr: 'الصلاة خير من النوم',
    Dhuhr: 'قوموا إلى صلاتكم يرحمكم الله',
    Asr: 'حافظوا على الصلوات والصلاة الوسطى',
    Maghrib: 'أذّن المغرب، أرحنا بها يا بلال',
    Isha: 'صلاة العشاء نور لك، لا تفوّتها'
};
function markPush() {
    return new Promise(function (res) {
        try {
            var rq = indexedDB.open('azan', 1);
            rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
            rq.onsuccess = function () {
                try {
                    var tx = rq.result.transaction('kv', 'readwrite');
                    tx.objectStore('kv').put(Date.now(), 'lastpush');
                    tx.oncomplete = function () { rq.result.close(); res(); };
                    tx.onerror = function () { res(); };
                } catch (e) { res(); }
            };
            rq.onerror = function () { res(); };
        } catch (e) { res(); }
    });
}
self.addEventListener('push', function (event) {
    event.waitUntil(markPush().then(function () {
        return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
            for (var i = 0; i < list.length; i++) {
                if (list[i].visibilityState === 'visible' && list[i].focused) return null; /* الصفحة مفتوحة قدامك وبتنبّه لوحدها */
            }
            return prayerNow().then(function (k) {
                return pushIdb().then(function (d0) { return [k, partsFor(d0)]; });
            }).then(function (kp) {
                var k = kp[0];
                return self.registration.showNotification(k ? 'حان الآن موعد أذان ' + AR[k] : 'حان الآن موعد الأذان', {
                    body: LINES[k] || LINES.Dhuhr,
                    icon: 'icons/icon-192-v3.png',
                    badge: 'icons/icon-192-v3.png',
                    tag: 'adhan-' + (k || 'x') + '-' + kp[1].stamp,
                    lang: 'ar',
                    dir: 'rtl',
                    silent: false,
                    vibrate: [200, 100, 200, 100, 400],
                    timestamp: Date.now(),
                    requireInteraction: false
                });
            });
        });
    }));
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
            for (var i = 0; i < list.length; i++) {
                if ('focus' in list[i]) return list[i].focus();
            }
            if (self.clients.openWindow) return self.clients.openWindow('./');
        })
    );
});
