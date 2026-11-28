/* Service worker: offline shell + cached prayer timings */
var CACHE = 'prayer-v71';
var SHELL = [
    './',
    'index.html',
    'app.css?v=40',
    'app.js?v=50',
    'data.js?v=3',
    'hadith.js?v=1',
    'quran.js?v=1',
    'manifest.webmanifest',
    'icons/icon-192-v3.png',
    'icons/icon-512-v3.png',
    'icons/apple-touch-icon-v3.png',
    'icons/favicon-32-v3.png',
    'icons/favicon-96-v3.png',
    'audio/adhan.mp3?v=4',
    'fonts/cairo-arabic.woff2',
    'fonts/cairo-latin.woff2',
    'fonts/amiri-arabic.woff2',
    'fonts/amiri-latin.woff2'
];

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE).then(function (cache) {
            return cache.addAll(SHELL);
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) {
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
    if (/stats(\.json|\.html)$/.test(url.pathname)) return;

    // Page loads: network first so updates land, offline falls back to the shell.
    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req).catch(function () {
                return caches.match('index.html').then(function (res) {
                    return res || caches.match('./');
                });
            })
        );
        return;
    }

    // Static files: cache first.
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
