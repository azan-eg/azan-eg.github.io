/* مواقيت الصلاة في مصر — standalone app */
(function () {
    'use strict';

    var CITY_GROUPS = [
        {
            label: 'الدقهلية',
            cities: [
                { name: 'المنزلة', lat: 31.1594, lng: 31.9365 },
                { name: 'المطرية', lat: 31.194, lng: 32.0307 },
                { name: 'المنصورة', lat: 31.0409, lng: 31.3785 },
                { name: 'ميت غمر', lat: 30.7169, lng: 31.2577 },
                { name: 'طلخا', lat: 31.0547, lng: 31.3756 },
                { name: 'السنبلاوين', lat: 30.8815, lng: 31.4624 },
                { name: 'أجا', lat: 30.942, lng: 31.2904 },
                { name: 'بلقاس', lat: 31.2107, lng: 31.3586 },
                { name: 'دكرنس', lat: 31.0876, lng: 31.595 },
                { name: 'شربين', lat: 31.2039, lng: 31.5255 },
                { name: 'منية النصر', lat: 31.1262, lng: 31.6431 },
                { name: 'تمي الأمديد', lat: 30.9362, lng: 31.5309 },
                { name: 'الجمالية', lat: 31.1806, lng: 31.8653 },
                { name: 'بني عبيد', lat: 31.0235, lng: 31.6479 },
                { name: 'ميت سلسيل', lat: 31.1686, lng: 31.801 },
                { name: 'نبروه', lat: 31.0992, lng: 31.3036 },
                { name: 'جمصة', lat: 31.4388, lng: 31.5442 }
            ]
        },
        {
            label: 'القاهرة الكبرى',
            cities: [
                { name: 'القاهرة', lat: 30.0444, lng: 31.2357 },
                { name: 'القاهرة الجديدة', lat: 30.0278, lng: 31.4757 },
                { name: 'الجيزة', lat: 30.0131, lng: 31.2089 },
                { name: '6 أكتوبر', lat: 29.9723, lng: 30.9409 },
                { name: 'شبرا الخيمة', lat: 30.1286, lng: 31.2422 }
            ]
        },
        {
            label: 'الدلتا',
            cities: [
                { name: 'بنها', lat: 30.4625, lng: 31.1841 },
                { name: 'دمياط', lat: 31.4165, lng: 31.8133 }
            ]
        },
        {
            label: 'الإسكندرية والساحل',
            cities: [
                { name: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
                { name: 'برج العرب', lat: 30.8981, lng: 29.5424 },
                { name: 'العلمين', lat: 30.8339, lng: 28.9493 },
                { name: 'مرسى مطروح', lat: 31.3525, lng: 27.2373 },
                { name: 'سيوة', lat: 29.2035, lng: 25.5192 }
            ]
        },
        {
            label: 'القناة',
            cities: [
                { name: 'بورسعيد', lat: 31.2653, lng: 32.3019 },
                { name: 'الإسماعيلية', lat: 30.5965, lng: 32.2715 },
                { name: 'السويس', lat: 29.9668, lng: 32.5498 }
            ]
        },
        {
            label: 'سيناء',
            cities: [
                { name: 'العريش', lat: 31.1316, lng: 33.7984 },
                { name: 'الطور', lat: 28.2417, lng: 33.6236 },
                { name: 'شرم الشيخ', lat: 27.9158, lng: 34.3299 },
                { name: 'دهب', lat: 28.4964, lng: 34.5146 }
            ]
        },
        {
            label: 'الصعيد',
            cities: [
                { name: 'الفيوم', lat: 29.3084, lng: 30.8428 },
                { name: 'بني سويف', lat: 29.0661, lng: 31.0994 },
                { name: 'المنيا', lat: 28.1099, lng: 30.7503 },
                { name: 'ملوي', lat: 27.7319, lng: 30.8411 },
                { name: 'أسيوط', lat: 27.1809, lng: 31.1837 },
                { name: 'سوهاج', lat: 26.5569, lng: 31.6948 },
                { name: 'قنا', lat: 26.1642, lng: 32.7267 },
                { name: 'الأقصر', lat: 25.6872, lng: 32.6396 },
                { name: 'أسوان', lat: 24.0889, lng: 32.8998 },
                { name: 'أبو سمبل', lat: 22.3371, lng: 31.6258 }
            ]
        },
        {
            label: 'البحر الأحمر والواحات',
            cities: [
                { name: 'الغردقة', lat: 27.2579, lng: 33.8116 },
                { name: 'سفاجا', lat: 26.7633, lng: 33.9384 },
                { name: 'مرسى علم', lat: 25.07, lng: 34.8938 },
                { name: 'الخارجة', lat: 25.4419, lng: 30.5581 }
            ]
        },
        {
            label: 'الشرقية',
            cities: [
                { name: 'الزقازيق', lat: 30.5877, lng: 31.502 },
                { name: 'بلبيس', lat: 30.4188, lng: 31.5646 },
                { name: 'العاشر من رمضان', lat: 30.2975, lng: 31.7465 },
                { name: 'أبو كبير', lat: 30.7252, lng: 31.6709 },
                { name: 'فاقوس', lat: 30.7264, lng: 31.7984 },
                { name: 'منيا القمح', lat: 30.5119, lng: 31.3465 },
                { name: 'الحسينية', lat: 30.899, lng: 31.8983 }
            ]
        },
        {
            label: 'الغربية',
            cities: [
                { name: 'طنطا', lat: 30.7865, lng: 31.0004 },
                { name: 'المحلة الكبرى', lat: 30.9724, lng: 31.1683 },
                { name: 'كفر الزيات', lat: 30.8247, lng: 30.8153 },
                { name: 'زفتى', lat: 30.7142, lng: 31.2443 },
                { name: 'سمنود', lat: 30.9667, lng: 31.25 },
                { name: 'بسيون', lat: 30.942, lng: 30.8115 }
            ]
        },
        {
            label: 'كفر الشيخ',
            cities: [
                { name: 'كفر الشيخ', lat: 31.3815, lng: 30.8514 },
                { name: 'دسوق', lat: 31.1282, lng: 30.6462 },
                { name: 'فوه', lat: 31.2033, lng: 30.5504 },
                { name: 'مطوبس', lat: 31.2917, lng: 30.5222 },
                { name: 'بلطيم', lat: 31.5992, lng: 31.0917 }
            ]
        },
        {
            label: 'البحيرة',
            cities: [
                { name: 'دمنهور', lat: 31.0375, lng: 30.4711 },
                { name: 'كفر الدوار', lat: 31.133, lng: 30.129 },
                { name: 'رشيد', lat: 31.4044, lng: 30.4164 },
                { name: 'إدكو', lat: 31.3, lng: 30.3 },
                { name: 'أبو حمص', lat: 31.1006, lng: 30.3128 }
            ]
        },
        {
            label: 'المنوفية',
            cities: [
                { name: 'شبين الكوم', lat: 30.5545, lng: 31.0098 },
                { name: 'منوف', lat: 30.4658, lng: 30.9308 },
                { name: 'أشمون', lat: 30.2956, lng: 30.9761 },
                { name: 'قويسنا', lat: 30.5642, lng: 31.1572 },
                { name: 'تلا', lat: 30.6801, lng: 30.9438 },
                { name: 'مدينة السادات', lat: 30.3653, lng: 30.5076 }
            ]
        }
    ];

    var CITIES = [];
    CITY_GROUPS.forEach(function (g) {
        g.cities.forEach(function (c) { CITIES.push(c); });
    });

    var PRAYERS = [
        { key: 'Fajr', name: 'الفجر' },
        { key: 'Sunrise', name: 'الشروق', note: 'بداية النهار، مش صلاة' },
        { key: 'Dhuhr', name: 'الظهر' },
        { key: 'Asr', name: 'العصر' },
        { key: 'Maghrib', name: 'المغرب' },
        { key: 'Isha', name: 'العشاء' }
    ];

    var PHRASES = ['سبحان الله', 'الحمد لله', 'الله أكبر', 'لا إله إلا الله'];
    var CHIME = [523.25, 659.25, 783.99, 1046.5];

    var timeFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit', hour12: true });
    var dateFmt = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    function $(id) { return document.getElementById(id); }

    function store(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    }

    function read(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (e) { return fallback; }
    }

    function pad(n) { return String(n).padStart(2, '0'); }

    function stampOf(d) { return pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear(); }

    function at(day, hhmm) {
        var parts = String(hhmm).split(':');
        var d = new Date(day.getTime());
        d.setHours(Number(parts[0]), Number(parts[1]), 0, 0);
        return d;
    }

    function countdownText(ms) {
        var total = Math.max(0, Math.floor(ms / 1000));
        var h = Math.floor(total / 3600);
        var m = Math.floor((total % 3600) / 60);
        var s = total % 60;
        var out = [];
        if (h > 0) out.push(h + ' ساعة');
        if (m > 0) out.push(m + ' دقيقة');
        if (h === 0) out.push(s + ' ثانية');
        return out.join(' و ');
    }

    function repeatText(n) {
        if (n === 1) return 'مرة واحدة';
        if (n === 2) return 'مرتين';
        return n + ' مرات';
    }

    var state = {
        cityName: read('city.v1', 'الجيزة'),
        today: null,
        tomorrow: null,
        alertOn: (function () { var v = read('alert.v1', null); return v === null ? true : v === true; })(),
        sound: 'idle',
        notifPerm: (typeof Notification !== 'undefined' && Notification.permission) || 'unsupported',
        fired: null,
        now: new Date()
    };

    var city = CITIES.filter(function (c) { return c.name === state.cityName; })[0] || CITIES.filter(function (c) { return c.name === 'الجيزة'; })[0] || CITIES[0];
    var prevTick = Date.now();
    var audioCtx = null;
    var deferredPrompt = null;

    /* ---------- city picker ---------- */

    var citySelect = $('city');
    function cityKey(n) {
        return String(n).replace(/^[0-9\s]+/, '').replace(/^ال/, '')
            .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    }
    CITY_GROUPS.slice().sort(function (g1, g2) {
        return cityKey(g1.label).localeCompare(cityKey(g2.label), 'ar');
    }).forEach(function (g) {
        var group = document.createElement('optgroup');
        group.label = g.label;
        g.cities.slice().sort(function (x, y) {
            return cityKey(x.name).localeCompare(cityKey(y.name), 'ar');
        }).forEach(function (c) {
            var opt = document.createElement('option');
            opt.value = c.name;
            opt.textContent = c.name;
            group.appendChild(opt);
        });
        citySelect.appendChild(group);
    });
    citySelect.value = city.name;
    citySelect.addEventListener('change', function () {
        city = CITIES.filter(function (c) { return c.name === citySelect.value; })[0] || CITIES[0];
        state.cityName = city.name;
        store('city.v1', city.name);
        state.today = null;
        state.tomorrow = null;
        load();
        renderQibla();
    });

    /* ---------- اختيار المدينة: قايمة المحافظات (أكورديون) ---------- */
    var cpsEl = $('cps'), cpsList = $('cps-list'), cityBtnT = $('city-btn-t');
    var sortedGroups = CITY_GROUPS.slice().sort(function (g1, g2) {
        return cityKey(g1.label).localeCompare(cityKey(g2.label), 'ar');
    });

    function paintCityBtn() { if (cityBtnT) cityBtnT.textContent = city.name; }

    function buildCityList(openLabel) {
        cpsList.innerHTML = '';
        sortedGroups.forEach(function (g) {
            var open = g.label === openLabel;
            var sec = document.createElement('div');
            sec.className = 'cps-g' + (open ? ' open' : '');
            var head = document.createElement('button');
            head.type = 'button';
            head.className = 'cps-gh';
            head.setAttribute('aria-expanded', open ? 'true' : 'false');
            head.innerHTML = '<span class="cps-gn"></span><span class="cps-gc"></span><span class="cps-chev" aria-hidden="true"></span>';
            head.querySelector('.cps-gn').textContent = g.label;
            head.querySelector('.cps-gc').textContent = g.cities.length;
            var body = document.createElement('div');
            body.className = 'cps-gb';
            g.cities.slice().sort(function (x, y) {
                return cityKey(x.name).localeCompare(cityKey(y.name), 'ar');
            }).forEach(function (c) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'cps-c' + (c.name === city.name ? ' sel' : '');
                b.textContent = c.name;
                b.addEventListener('click', function () {
                    citySelect.value = c.name;
                    citySelect.dispatchEvent(new Event('change', { bubbles: true }));
                    closeCityList();
                });
                body.appendChild(b);
            });
            head.addEventListener('click', function () {
                var wasOpen = sec.classList.contains('open');
                Array.prototype.forEach.call(cpsList.children, function (s) {
                    s.classList.remove('open');
                    s.firstChild.setAttribute('aria-expanded', 'false');
                });
                if (!wasOpen) {
                    sec.classList.add('open');
                    head.setAttribute('aria-expanded', 'true');
                    setTimeout(function () { try { sec.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) { /* ignore */ } }, 30);
                }
            });
            sec.appendChild(head);
            sec.appendChild(body);
            cpsList.appendChild(sec);
        });
    }

    function groupOfCity(name) {
        for (var k = 0; k < CITY_GROUPS.length; k++) {
            for (var m = 0; m < CITY_GROUPS[k].cities.length; m++) {
                if (CITY_GROUPS[k].cities[m].name === name) return CITY_GROUPS[k].label;
            }
        }
        return '';
    }

    function openCityList() {
        buildCityList(groupOfCity(city.name));
        cpsEl.hidden = false;
        document.documentElement.classList.add('cps-open');
        setTimeout(function () {
            var sel = cpsList.querySelector('.cps-c.sel');
            if (sel) { try { sel.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ } }
        }, 40);
    }

    function closeCityList() {
        cpsEl.hidden = true;
        document.documentElement.classList.remove('cps-open');
    }

    if (cpsEl && $('city-btn')) {
        $('city-btn').addEventListener('click', openCityList);
        $('cps-x').addEventListener('click', closeCityList);
        $('cps-back').addEventListener('click', closeCityList);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cpsEl.hidden) closeCityList(); });
        citySelect.addEventListener('change', function () {
            city = CITIES.filter(function (c) { return c.name === citySelect.value; })[0] || city;
            paintCityBtn();
        });
        paintCityBtn();
    }


    /* ---------- data ---------- */

    function setStatus(text, kind) {
        var el = $('status');
        el.textContent = text || '';
        el.className = 'status' + (kind ? ' ' + kind : '');
        if (kind === 'error') { var sk = $('skeleton'); if (sk) sk.hidden = true; }
    }

    /* جوه تطبيق الأندرويد، التطبيق بيحسب المواقيت بنفسه من غير نت ويسلمها للصفحة. */
    function nativeDay(day) {
        try {
            if (!window.AndroidApp || !AndroidApp.timings) return null;
            var raw = AndroidApp.timings(stampOf(day));
            if (!raw) return null;
            var o = JSON.parse(raw);
            if (!o || !o.timings) return null;
            return { timings: o.timings, hijri: o.hijri || '', hp: o.hp || null };
        } catch (e) {
            return null;
        }
    }

    function fetchDay(c, day) {
        var url = 'https://api.aladhan.com/v1/timings/' + stampOf(day) +
            '?latitude=' + c.lat + '&longitude=' + c.lng + '&method=5';
        return new Promise(function (resolve, reject) {
            var settled = false;
            var timer = setTimeout(function () {
                if (settled) return;
                settled = true;
                var n = nativeDay(day);
                if (n) resolve(n);
                else reject(new Error('timeout'));
            }, 4000);
            fetch(url).then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.json();
            }).then(function (json) {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                var h = json.data.date.hijri;
                resolve({
                    timings: json.data.timings,
                    hijri: h.weekday.ar + ' ' + h.day + ' ' + h.month.ar + ' ' + h.year + ' هـ',
                    hp: { d: Number(h.day), m: Number(h.month.number), y: Number(h.year) }
                });
            }).catch(function (err) {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                var n = nativeDay(day);
                if (n) resolve(n);
                else reject(err);
            });
        });
    }

    /* بعد أول تحميل ناجح: نخزن مواقيت الأسبوع الجاي وشهر هجري، علشان الموقع يفتح من غير نت. */
    function prefetchOffline(day) {
        var tag = stampOf(day) + '|' + city.name;
        if (read('prefetch.v1', '') === tag) return;
        store('prefetch.v1', tag);
        var i = 2;
        (function step() {
            if (i > 8) return;
            var d = new Date(day.getTime());
            d.setDate(d.getDate() + i);
            i++;
            fetch('https://api.aladhan.com/v1/timings/' + stampOf(d) +
                '?latitude=' + city.lat + '&longitude=' + city.lng + '&method=5').catch(function () { /* ignore */ });
            setTimeout(step, 700);
        })();
        var hp = state.today && state.today.hp;
        if (hp && typeof fetchHijriMonth === 'function') {
            var m2 = hp.m === 12 ? 1 : hp.m + 1, y2 = hp.m === 12 ? hp.y + 1 : hp.y;
            setTimeout(function () {
                fetchHijriMonth(hp.y, hp.m).catch(function () { /* ignore */ });
                setTimeout(function () { fetchHijriMonth(y2, m2).catch(function () { /* ignore */ }); }, 800);
            }, 3000);
        }
    }

    function load() {
        setStatus('جاري تحميل المواقيت…');
        var day = new Date();
        var next = new Date(day.getTime());
        next.setDate(next.getDate() + 1);

        Promise.all([fetchDay(city, day), fetchDay(city, next)]).then(function (res) {
            state.today = res[0];
            state.tomorrow = res[1];
            store('timings.v1', {
                stamp: stampOf(day),
                city: city.name,
                today: state.today,
                tomorrow: state.tomorrow
            });
            setStatus('');
            render();
            try { prefetchOffline(day); } catch (e) { /* ignore */ }
            try { window.__pushSaveTimes && window.__pushSaveTimes([[stampOf(day), state.today], [stampOf(next), state.tomorrow]]); } catch (e) { /* ignore */ }
        }).catch(function () {
            var cached = read('timings.v1', null);
            if (cached && cached.city === city.name && cached.stamp === stampOf(new Date()) && cached.today) {
                state.today = cached.today;
                state.tomorrow = cached.tomorrow;
                setStatus('النت واقف، ودي آخر مواقيت محفوظة للنهاردة.', 'warn');
                render();
            } else {
                setStatus('مش قادر أوصل للمواقيت دلوقتي. اتأكد من النت وجرب تاني.', 'error');
                var retry = document.createElement('button');
                retry.type = 'button';
                retry.className = 'btn';
                retry.style.marginTop = '10px';
                retry.textContent = 'جرب تاني';
                retry.addEventListener('click', load);
                $('status').appendChild(document.createElement('br'));
                $('status').appendChild(retry);
            }
        });
    }

    /* ---------- rendering ---------- */

    function nextPrayer(now) {
        if (!state.today || !state.tomorrow) return null;
        for (var i = 0; i < PRAYERS.length; i++) {
            var p = PRAYERS[i];
            if (p.key === 'Sunrise') continue;
            var t = at(now, state.today.timings[p.key]);
            if (t.getTime() > now.getTime()) return { name: p.name, key: p.key, at: t };
        }
        var fajr = at(now, state.tomorrow.timings.Fajr);
        fajr.setDate(fajr.getDate() + 1);
        return { name: 'الفجر', key: 'Fajr', at: fajr };
    }

    function render() {
        if (!state.today) return;
        $('hijri').textContent = state.today.hijri;
        $('prayers').hidden = false;
        var sk = $('skeleton');
        if (sk) sk.hidden = true;

        var grid = $('grid');
        grid.innerHTML = '';
        PRAYERS.forEach(function (p) {
            var card = document.createElement('div');
            card.className = 'card';
            card.dataset.key = p.key;

            var badge = document.createElement('span');
            badge.className = 'card-badge';
            badge.textContent = 'الجاية';
            badge.hidden = true;

            var name = document.createElement('span');
            name.className = 'card-name';
            name.textContent = p.name;

            var time = document.createElement('span');
            time.className = 'card-time';
            time.dir = 'ltr';
            time.textContent = timeFmt.format(at(state.now, state.today.timings[p.key]));

            card.appendChild(badge);
            card.appendChild(name);
            card.appendChild(time);

            if (p.note) {
                var note = document.createElement('span');
                note.className = 'card-note';
                note.textContent = p.note;
                card.appendChild(note);
            }
            grid.appendChild(card);
        });
        tick();
        initCalendar();
        initRamadan();
        renderFriday();
        renderPlog();
        renderOccasions();
        renderWird();
        renderHadith();
        renderMyDay();
        renderAch();
        renderAdhkarAlert();
        renderNight();
    }

    function tick() {
        var now = new Date();
        state.now = now;
        if (!state.today) return;

        var np = nextPrayer(now);
        if (np) {
            $('next-label').textContent = 'الصلاة الجاية في ' + city.name + '، ' + dateFmt.format(now);
            $('next-value').textContent = np.name + ' الساعة ' + timeFmt.format(np.at) +
                '، باقي ' + countdownText(np.at.getTime() - now.getTime());
            var nn = $('next-name'), na = $('next-at'), nc = $('next-count');
            if (nn) nn.textContent = np.name;
            if (na) na.textContent = 'الساعة ' + timeFmt.format(np.at);
            if (nc) {
                var tot = Math.max(0, Math.floor((np.at.getTime() - now.getTime()) / 1000));
                var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
                nc.textContent = p2(Math.floor(tot / 3600)) + ':' + p2(Math.floor((tot % 3600) / 60)) + ':' + p2(tot % 60);
            }
        }

        Array.prototype.forEach.call(document.querySelectorAll('.card'), function (card) {
            var isNext = np && card.dataset.key === np.key;
            card.classList.toggle('is-next', !!isNext);
            var badge = card.querySelector('.card-badge');
            if (badge) badge.hidden = !isNext;
        });

        checkAlert(now);
        checkAdhkar(now);
        checkQiyam(now);
        if (now.getSeconds() % 30 === 0) { try { renderNight(); } catch (e) { /* later */ } }
        renderRamadan();
    }

    /* ---------- sound ---------- */

    function makeAudio() {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        try { return new C(); } catch (e) { return null; }
    }

    function ring() {
        if (!audioCtx) return Promise.resolve(false);
        var ctx = audioCtx;
        var started = ctx.state === 'running'
            ? Promise.resolve(true)
            : ctx.resume().then(function () { return ctx.state === 'running'; }).catch(function () { return false; });

        return started.then(function (ok) {
            if (!ok) return false;
            var t0 = ctx.currentTime + 0.02;
            [0, 2.4].forEach(function (offset) {
                CHIME.forEach(function (freq, i) {
                    var when = t0 + offset + i * 0.42;
                    var osc = ctx.createOscillator();
                    var gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, when);
                    gain.gain.setValueAtTime(0.0001, when);
                    gain.gain.exponentialRampToValueAtTime(0.3, when + 0.04);
                    gain.gain.exponentialRampToValueAtTime(0.0008, when + 1.5);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(when);
                    osc.stop(when + 1.6);
                });
            });
            return true;
        });
    }

    function unlockAudio(withChime) {
        if (!audioCtx) audioCtx = makeAudio();
        if (!audioCtx) {
            state.sound = 'blocked';
            return Promise.resolve(false);
        }
        var ctx = audioCtx;
        var started = ctx.state === 'running'
            ? Promise.resolve(true)
            : ctx.resume().then(function () { return ctx.state === 'running'; }).catch(function () { return false; });

        return started.then(function (ok) {
            if (!ok) {
                state.sound = 'blocked';
                return false;
            }
            if (withChime) {
                return ring().then(function (rang) {
                    state.sound = rang ? 'ready' : 'blocked';
                    return rang;
                });
            }
            try {
                var o = ctx.createOscillator();
                var g = ctx.createGain();
                g.gain.setValueAtTime(0.0001, ctx.currentTime);
                o.connect(g);
                g.connect(ctx.destination);
                o.start();
                o.stop(ctx.currentTime + 0.02);
            } catch (e) { /* ignore */ }
            state.sound = 'ready';
            return true;
        });
    }

    /* A near-silent tone keeps the audio context awake so the adhan can play later
       without another tap. It is inaudible and stops when the page unloads. */
    var keepAlive = null;

    function startKeepAlive() {
        if (keepAlive || !audioCtx || audioCtx.state !== 'running') return;
        try {
            var o = audioCtx.createOscillator();
            var g = audioCtx.createGain();
            g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
            o.frequency.setValueAtTime(30, audioCtx.currentTime);
            o.connect(g);
            g.connect(audioCtx.destination);
            o.start();
            keepAlive = o;
        } catch (e) { /* ignore */ }
    }

    /* ---------- alert ---------- */

    function renderAlert() {
        var pill = $('alert-pill');
        var pillText = $('alert-pill-text');
        var toggle = $('alert-toggle');
        var soundBtn = $('alert-sound');
        var testBtn = $('alert-test');
        var text = $('alert-text');

        var ready = state.alertOn && state.sound === 'ready';
        pill.classList.toggle('on', ready);
        pillText.textContent = !state.alertOn
            ? 'التنبيه مقفول'
            : (ready ? 'التنبيه شغال' : 'التنبيه شغال، مستني أول لمسة');

        toggle.setAttribute('aria-checked', state.alertOn ? 'true' : 'false');
        toggle.classList.toggle('on', state.alertOn);

        testBtn.hidden = !state.alertOn;
        if (soundBtn) soundBtn.hidden = !(state.alertOn && state.sound !== 'ready');

        var notifLine = state.notifPerm === 'granted' ? ' وكمان هيوصلك إشعار على الموبايل.' : '';

        if (!state.alertOn) {
            text.textContent = 'التنبيه مقفول، مش هتسمع الأذان ولا هيظهرلك تنبيه. تقدر تشغّله في أي وقت من الزرار اللي فوق.';
        } else if (ready) {
            text.textContent = 'التنبيه شغال. الأذان هيشتغل ويظهرلك اسم الصلاة أول ما يدخل وقتها، طول ما الصفحة مفتوحة.' + notifLine;
        } else if (state.sound === 'blocked') {
            text.textContent = 'التنبيه شغال، بس المتصفح مش سامح بالصوت لحد دلوقتي. دوس في أي حتة في الصفحة أو دوس «فعّل الصوت».';
        } else {
            text.textContent = 'التنبيه شغال ومستني أول لمسة منك عشان يفتح الصوت. أول ما تدوس في أي حتة في الصفحة، الصوت هيتفتح لوحده.';
        }
    }

    var notifAsked = false;

    function askNotifications(explicit) {
        if (typeof Notification === 'undefined') return;
        if (Notification.permission !== 'default') {
            state.notifPerm = Notification.permission;
            renderAlert();
            return;
        }
        if (!explicit || notifAsked) return;
        notifAsked = true;
        var p = null;
        try { p = Notification.requestPermission(); } catch (e) { p = null; }
        if (p && p.then) {
            p.then(function (perm) {
                state.notifPerm = perm;
                renderAlert();
            }).catch(function () {});
        }
    }

    var wakeLock = null;

    function requestWakeLock() {
        if (!state.alertOn) return;
        if (!navigator.wakeLock || wakeLock) return;
        try {
            navigator.wakeLock.request('screen').then(function (lock) {
                wakeLock = lock;
                lock.addEventListener('release', function () { wakeLock = null; });
            }).catch(function () { /* not allowed or hidden tab */ });
        } catch (e) { /* ignore */ }
    }

    function unlockEverything(withChime) {
        Promise.all([unlockAudio(!!withChime), armAdhan()]).then(function (r) {
            if (r[0] || r[1]) state.sound = 'ready';
            else if (state.sound !== 'ready') state.sound = 'blocked';
            renderAlert();
            startKeepAlive();
        });
    }

    function setAlert(on) {
        state.alertOn = on;
        store('alert.v1', on);
        renderAlert();
        if (on) {
            unlockEverything(false);
            askNotifications(true);
            requestWakeLock();
        } else {
            if (wakeLock) {
                try { wakeLock.release(); } catch (e) { /* ignore */ }
                wakeLock = null;
            }
        }
    }

    var armedOnce = false;

    /* Warm the audio path without a gesture. Browsers usually refuse this, so it
       never claims success: the page keeps saying it is waiting for a first touch. */
    var lastSoftArm = 0;

    function tryArmSilently() {
        if (!state.alertOn) return;
        var nowMs = Date.now();
        if (nowMs - lastSoftArm < 3000) return;
        lastSoftArm = nowMs;
        if (!audioCtx) audioCtx = makeAudio();
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(function () {});
        }
        if (!adhanEl) return;
        try {
            adhanEl.volume = 0;
            var p = adhanEl.play();
            if (p && p.then) {
                p.then(function () {
                    adhanEl.pause();
                    adhanEl.currentTime = 0;
                    adhanEl.volume = 1;
                }).catch(function () {
                    adhanEl.volume = 1;
                });
            } else {
                adhanEl.pause();
                adhanEl.currentTime = 0;
                adhanEl.volume = 1;
            }
        } catch (e) { /* ignore */ }
    }

    function armOnFirstTouch() {
        if (!state.alertOn) return;
        if (armedOnce) {
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume().then(function () {
                    if (audioCtx.state === 'running') {
                        state.sound = 'ready';
                        renderAlert();
                        startKeepAlive();
                    }
                }).catch(function () {});
            }
            requestWakeLock();
            return;
        }
        armedOnce = true;
        unlockEverything(false);
        askNotifications();
        requestWakeLock();
    }

    /* A real tap, key or click is what browsers accept as permission to play sound. */
    ['pointerdown', 'touchstart', 'touchend', 'keydown', 'click'].forEach(function (ev) {
        document.addEventListener(ev, armOnFirstTouch, { passive: true });
    });

    /* Scrolling or moving around does not count as permission, so it only warms
       things up and never changes what the page says about the sound. */
    function armSoftly() {
        if (!state.alertOn) return;
        tryArmSilently();
        if (document.visibilityState === 'visible') requestWakeLock();
    }

    ['scroll', 'wheel', 'touchmove', 'mousemove'].forEach(function (ev) {
        document.addEventListener(ev, armSoftly, { passive: true });
    });
    window.addEventListener('scroll', armSoftly, { passive: true });

    document.addEventListener('visibilitychange', function () {
        if (document.visibilityState !== 'visible') return;
        if (!state.alertOn) return;
        requestWakeLock();
        if (armedOnce) {
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume().catch(function () {});
            }
            startKeepAlive();
        } else {
            tryArmSilently();
        }
    });

    if (document.readyState === 'complete') {
        setTimeout(tryArmSilently, 400);
    } else {
        window.addEventListener('load', function () { setTimeout(tryArmSilently, 400); });
    }

    function showDialog(name, when, isTest) {
        $('adhan-kicker').textContent = isTest ? 'كده هيظهرلك التنبيه' : 'حان الآن وقت صلاة';
        $('adhan-name').textContent = name;
        $('adhan-time').textContent = timeFmt.format(when) + ' في ' + city.name;
        var d = $('adhan-dialog');
        if (!d.open) {
            try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
        }
    }

    function notifyRaw(title, body, tag) {
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
        var options = {
            body: body,
            icon: 'icons/icon-192-v3.png',
            badge: 'icons/favicon-32-v3.png',
            tag: tag,
            lang: 'ar',
            dir: 'rtl'
        };

        function local() {
            try { new Notification(title, options); } catch (e) { /* mobile Chrome needs the service worker path */ }
        }

        if (navigator.serviceWorker && navigator.serviceWorker.ready) {
            navigator.serviceWorker.ready.then(function (reg) {
                return reg.showNotification(title, options);
            }).catch(local);
        } else {
            local();
        }
    }

    function notify(name, when) {
        notifyRaw('حان الآن وقت صلاة ' + name, timeFmt.format(when) + ' في ' + city.name, 'adhan');
    }

    function fire(name, when, isTest) {
        showDialog(name, when, isTest);
        playAdhan().then(function (ok) {
            if (!ok && state.sound === 'ready') ring();
        });
        if (typeof navigator.vibrate === 'function') navigator.vibrate([220, 140, 220, 140, 400]);
        if (!isTest) notify(name, when);
    }

    function checkAlert(now) {
        var prev = prevTick;
        var current = now.getTime();
        prevTick = current;
        if (!state.alertOn || !state.today) return;

        var dayKey = stampOf(now);
        for (var i = 0; i < PRAYERS.length; i++) {
            var p = PRAYERS[i];
            if (p.key === 'Sunrise') continue;
            var t = at(now, state.today.timings[p.key]).getTime();
            var key = dayKey + '-' + p.key;
            if (t > prev && t <= current && current - t < 900000 && state.fired !== key) {
                state.fired = key;
                fire(p.name, new Date(t), false);
                break;
            }
        }
    }

    /* ---------- install ---------- */

    var INSTALL_STEPS = {
        ios: [
            'افتح الموقع من سفاري (مش من واتساب).',
            'دوس زرار المشاركة تحت.',
            'اختار «إضافة إلى الشاشة الرئيسية».'
        ],
        android: [
            'افتح الموقع من كروم (مش من واتساب).',
            'دوس النقط التلاتة فوق.',
            'اختار «تثبيت التطبيق»، وبعدها «تثبيت».'
        ]
    };

    function detectPlatform() {
        var ua = navigator.userAgent;
        if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
        if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return 'ios';
        return 'android';
    }

    var platform = detectPlatform();
    if (platform === 'ios') {
        try {
            var ga = document.querySelector('.getapp');
            if (ga) ga.hidden = true;
        } catch (e) { /* ignore */ }
    }

    function renderSteps() {
        var list = $('install-steps-list');
        list.innerHTML = '';
        INSTALL_STEPS[platform].forEach(function (step) {
            var li = document.createElement('li');
            li.textContent = step;
            list.appendChild(li);
        });
        Array.prototype.forEach.call(document.querySelectorAll('#install-tabs .tab'), function (tab) {
            tab.classList.toggle('active', tab.dataset.platform === platform);
        });
    }

    Array.prototype.forEach.call(document.querySelectorAll('#install-tabs .tab'), function (tab) {
        tab.addEventListener('click', function () {
            platform = tab.dataset.platform;
            renderSteps();
        });
    });

    (function () {
        var btn = $('install-btn');
        var more = $('install-more');
        if (!btn || !more) return;
        btn.addEventListener('click', function () {
            if (deferredPrompt) {
                var p = deferredPrompt;
                deferredPrompt = null;
                try { p.prompt(); } catch (e) { /* ignore */ }
                var choice = p.userChoice;
                if (choice && choice.then) {
                    choice.then(renderInstall).catch(renderInstall);
                } else {
                    renderInstall();
                }
                return;
            }
            var open = more.hidden;
            more.hidden = !open;
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    })();

    function isStandalone() {
        return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    }

    function renderInstall() {
        var installed = isStandalone();
        $('install-installed').hidden = !installed;
        $('install-main').hidden = installed;
        renderSteps();
    }

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        deferredPrompt = e;
        renderInstall();
    });

    window.addEventListener('appinstalled', function () {
        deferredPrompt = null;
        renderInstall();
    });

    /* ---------- tasbeeh ---------- */

    var tasbeeh = {
        phrase: read('tasbeeh-phrase.v1', 0),
        counts: read('tasbeeh-counts.v1', {})
    };
    var tasbeehMuted = read('tasbeeh-mute.v1', false) === true;

    function clickTick(strong) {
        if (tasbeehMuted) return;
        if (!audioCtx) audioCtx = makeAudio();
        if (!audioCtx) return;
        var ctx = audioCtx;
        var go = ctx.state === 'running'
            ? Promise.resolve(true)
            : ctx.resume().then(function () { return true; }).catch(function () { return false; });

        go.then(function (ok) {
            if (!ok) return;
            var t = ctx.currentTime + 0.005;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(strong ? 520 : 400, t);
            osc.frequency.exponentialRampToValueAtTime(strong ? 320 : 250, t + 0.09);
            gain.gain.setValueAtTime(0.0001, t);
            gain.gain.exponentialRampToValueAtTime(strong ? 0.065 : 0.03, t + 0.008);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + (strong ? 0.22 : 0.13));
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + 0.22);
        });
    }

    function buzz(pattern) {
        if (typeof navigator.vibrate !== 'function') return;
        try { navigator.vibrate(pattern); } catch (e) { /* ignore */ }
    }

    function replayClass(el, cls, ms) {
        if (!el) return;
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
        if (!el._pulseTimers) el._pulseTimers = {};
        if (el._pulseTimers[cls]) clearTimeout(el._pulseTimers[cls]);
        el._pulseTimers[cls] = setTimeout(function () { el.classList.remove(cls); }, ms);
    }
    if (typeof tasbeeh.phrase !== 'number' || tasbeeh.phrase < 0 || tasbeeh.phrase >= PHRASES.length) tasbeeh.phrase = 0;
    if (!tasbeeh.counts || typeof tasbeeh.counts !== 'object') tasbeeh.counts = {};

    function progressText(count) {
        if (count === 0) return 'الهدف: 33';
        if (count < 33) return 'الهدف: 33 — باقي ' + (33 - count);
        if (count === 33) return 'تمّ الهدف 33 — ربنا يتقبل';
        if (count < 99) return 'بعد الـ33 — باقي ' + (99 - count) + ' للـ99';
        return 'تمّ الـ99 — ربنا يتقبل';
    }

    function renderTasbeeh() {
        var phrase = PHRASES[tasbeeh.phrase];
        var count = tasbeeh.counts[phrase] || 0;

        $('big-phrase').textContent = phrase;
        $('big-count').textContent = String(count);
        $('tasbeeh-progress').textContent = progressText(count);
        $('tasbeeh-tap').setAttribute('aria-label', 'سجل ' + phrase);

        Array.prototype.forEach.call(document.querySelectorAll('#phrases button'), function (btn, i) {
            btn.classList.toggle('active', i === tasbeeh.phrase);
        });
    }

    PHRASES.forEach(function (phrase, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = phrase;
        btn.addEventListener('click', function () {
            tasbeeh.phrase = i;
            store('tasbeeh-phrase.v1', i);
            renderTasbeeh();
        });
        $('phrases').appendChild(btn);
    });

    var advanceTimer = null;

    function advanceCycle() {
        var wasLast = tasbeeh.phrase >= PHRASES.length - 1;
        var nextIndex = wasLast ? 0 : tasbeeh.phrase + 1;

        tasbeeh.phrase = nextIndex;
        tasbeeh.counts[PHRASES[nextIndex]] = 0;
        store('tasbeeh-phrase.v1', nextIndex);
        store('tasbeeh-counts.v1', tasbeeh.counts);
        renderTasbeeh();
        replayClass($('big-phrase'), 'pop', 360);

        if (wasLast) {
            $('tasbeeh-progress').textContent = 'خلّصت الدورة كاملة — ربنا يتقبل';
            replayClass($('tasbeeh-progress'), 'milestone', 2000);
        }
    }

    $('tasbeeh-tap').addEventListener('click', function () {
        if (advanceTimer) {
            clearTimeout(advanceTimer);
            advanceTimer = null;
        }

        var phrase = PHRASES[tasbeeh.phrase];
        var current = tasbeeh.counts[phrase] || 0;

        // كل ذكر بيقف عند 33، فمفيش ذكر بيعدي الهدف
        if (current >= 33) {
            advanceCycle();
            return;
        }

        var next = current + 1;
        var milestone = (next === 33);

        tasbeeh.counts[phrase] = next;
        store('tasbeeh-counts.v1', tasbeeh.counts);
        logTasbeeh();

        replayClass($('tasbeeh-tap'), 'tap', 320);
        replayClass($('big-count'), 'pop', 340);
        clickTick(milestone);
        buzz(milestone ? [12, 40, 12] : 10);

        renderTasbeeh();

        if (milestone) {
            replayClass($('big-count'), 'milestone', 1500);
            replayClass($('tasbeeh-tap'), 'milestone', 1500);
            replayClass($('tasbeeh-progress'), 'milestone', 1500);
            advanceTimer = setTimeout(function () {
                advanceTimer = null;
                advanceCycle();
            }, 1400);
        }
    });

    function renderTasbeehMute() {
        var btn = $('tasbeeh-mute');
        if (!btn) return;
        btn.setAttribute('aria-pressed', tasbeehMuted ? 'false' : 'true');
        btn.textContent = tasbeehMuted ? 'الصوت مقفول' : 'الصوت شغال';
    }

    if ($('tasbeeh-mute')) {
        $('tasbeeh-mute').addEventListener('click', function () {
            tasbeehMuted = !tasbeehMuted;
            store('tasbeeh-mute.v1', tasbeehMuted);
            renderTasbeehMute();
            if (!tasbeehMuted) clickTick(false);
        });
    }

    $('tasbeeh-reset').addEventListener('click', function () {
        if (advanceTimer) {
            clearTimeout(advanceTimer);
            advanceTimer = null;
        }
        tasbeeh.counts = {};
        tasbeeh.phrase = 0;
        store('tasbeeh-counts.v1', tasbeeh.counts);
        store('tasbeeh-phrase.v1', 0);
        renderTasbeeh();
    });

    /* ---------- adhkar ---------- */

    var adhkarTab = (new Date().getHours() >= 4 && new Date().getHours() < 15) ? 'morning' : 'evening';
    var savedAdhkar = read('adhkar.v1', null);
    var adhkarDone = (savedAdhkar && savedAdhkar.date === stampOf(new Date()) && savedAdhkar.items) ? savedAdhkar.items : {};

    function saveAdhkar() {
        store('adhkar.v1', { date: stampOf(new Date()), items: adhkarDone });
        try { renderMyDay(); } catch (e) { /* later */ }
    }

    function renderAdhkar() {
        var list = adhkarTab === 'morning' ? MORNING : EVENING;
        var wrap = $('adhkar-list');
        wrap.innerHTML = '';

        list.forEach(function (d) {
            var key = adhkarTab + '-' + d.id;
            var cur = adhkarDone[key] || 0;
            var remaining = d.count - cur;

            var row = document.createElement('div');
            row.className = remaining === 0 ? 'dhikr done' : 'dhikr';

            var text = document.createElement('p');
            text.className = 'dhikr-text';
            text.textContent = d.text;

            var foot = document.createElement('div');
            foot.className = 'dhikr-foot';

            var count = document.createElement('span');
            count.className = 'dhikr-count';
            count.textContent = remaining === 0
                ? 'تمّت'
                : ('التكرار: ' + repeatText(d.count) + (cur > 0 ? '، باقي ' + remaining : ''));

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dhikr-btn';
            btn.textContent = remaining === 0 ? 'خلصتها' : 'سجّل تكرار';
            btn.disabled = remaining === 0;
            btn.addEventListener('click', function () {
                var now = adhkarDone[key] || 0;
                if (now < d.count) {
                    adhkarDone[key] = now + 1;
                    saveAdhkar();
                    renderAdhkar();
                }
            });

            foot.appendChild(count);
            foot.appendChild(btn);
            row.appendChild(text);
            row.appendChild(foot);
            wrap.appendChild(row);
        });

        Array.prototype.forEach.call(document.querySelectorAll('#adhkar-tabs .tab'), function (tab) {
            tab.classList.toggle('active', tab.dataset.tab === adhkarTab);
        });
    }

    Array.prototype.forEach.call(document.querySelectorAll('#adhkar-tabs .tab'), function (tab) {
        tab.addEventListener('click', function () {
            adhkarTab = tab.dataset.tab;
            renderAdhkar();
        });
    });

    $('adhkar-reset').addEventListener('click', function () {
        adhkarDone = {};
        saveAdhkar();
        renderAdhkar();
    });

    /* ---------- qibla ---------- */

    var KAABA = { lat: 21.4225, lng: 39.8262 };
    var SIDES = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];

    function qiblaBearing(from) {
        var toRad = Math.PI / 180;
        var dLng = (KAABA.lng - from.lng) * toRad;
        var lat1 = from.lat * toRad;
        var lat2 = KAABA.lat * toRad;
        var y = Math.sin(dLng);
        var x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLng);
        var deg = Math.atan2(y, x) / toRad;
        return (deg + 360) % 360;
    }

    function sideName(deg) {
        return SIDES[Math.round(deg / 45) % 8];
    }

    var compassHeading = null;
    var qiblaDeg = 0;

    function shortestDiff(target, from) {
        return ((target - from + 540) % 360) - 180;
    }

    function setAligned(on, diff) {
        var box = $('align');
        var text = $('align-text');
        var compassEl = $('compass');
        if (!box || !text) return;
        box.classList.toggle('on', !!on);
        if (compassEl) compassEl.classList.toggle('aligned', !!on);
        if (on) {
            text.textContent = 'انت في اتجاه القبلة';
        } else if (compassHeading === null) {
            text.textContent = 'شغّل البوصلة عشان تعرف انت في اتجاه القبلة ولا لأ';
        } else if (Math.abs(diff) > 5) {
            text.textContent = 'لف الموبايل شوية ' + (diff > 0 ? 'يمين' : 'شمال') + ' لحد ما المؤشر يبقى أخضر';
        }
    }

    function drawNeedle() {
        var heading = compassHeading === null ? 0 : compassHeading;
        var angle = qiblaDeg - heading;
        $('needle').style.transform = 'rotate(' + angle.toFixed(1) + 'deg)';
        var face = $('dial-face');
        if (face) face.style.transform = 'rotate(' + (-heading).toFixed(1) + 'deg)';
        var kaaba = $('kaaba');
        if (kaaba) {
            kaaba.style.transform = 'rotate(' + angle.toFixed(1) + 'deg) translateY(-74px) rotate(' + (-angle).toFixed(1) + 'deg)';
        }
        if (compassHeading === null) {
            setAligned(false, 0);
        } else {
            var diff = shortestDiff(qiblaDeg, compassHeading);
            setAligned(Math.abs(diff) <= 5, diff);
        }
    }

    function renderQibla() {
        qiblaDeg = qiblaBearing(city);
        $('qibla-deg').textContent = Math.round(qiblaDeg) + '°';
        $('qibla-side').textContent = sideName(qiblaDeg);
        try {
            $('qshort-arrow').style.transform = 'rotate(' + Math.round(qiblaDeg - 90) + 'deg)';
        } catch (e) { /* shortcut */ }
        $('qibla-note').textContent = 'السهم بيشاور على الكعبة من ' + city.name + '، والدرجة محسوبة من الشمال مع عقارب الساعة.';
        drawNeedle();
    }

    /* ---------- phone compass ---------- */

    var compassOn = false;
    var compassBtn = $('compass-btn');

    function onOrient(e) {
        var heading = null;
        if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) {
            heading = e.webkitCompassHeading;
        } else if (typeof e.alpha === 'number' && e.alpha !== null && (e.absolute === true || e.type === 'deviceorientationabsolute')) {
            heading = 360 - e.alpha;
        }
        if (heading === null) return;
        compassHeading = heading;
        drawNeedle();
    }

    function attachCompass() {
        compassOn = true;
        compassBtn.textContent = 'البوصلة شغالة';
        compassBtn.classList.add('on');
        window.addEventListener('deviceorientationabsolute', onOrient, true);
        window.addEventListener('deviceorientation', onOrient, true);
    }

    function startCompass() {
        if (compassOn) return;
        var DOE = window.DeviceOrientationEvent;
        if (DOE && typeof DOE.requestPermission === 'function') {
            DOE.requestPermission().then(function (res) {
                if (res === 'granted') attachCompass();
                else compassBtn.textContent = 'المتصفح رفض البوصلة';
            }).catch(function () {
                compassBtn.textContent = 'المتصفح رفض البوصلة';
            });
        } else {
            attachCompass();
        }
    }

    var isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0;
    if (typeof window.DeviceOrientationEvent === 'undefined' || !isTouch) {
        compassBtn.hidden = true;
    } else {
        compassBtn.hidden = false;
        compassBtn.addEventListener('click', startCompass);
    }

    /* ---------- themes ---------- */

    var THEME_COLORS = { dark: '#0b1512', gold: '#050403', navy: '#0f1724', rose: '#0a0608' };
    var themeBtns = Array.prototype.slice.call(document.querySelectorAll('#themes .theme-dot'));

    function applyTheme(name, save) {
        if (name === 'paper') name = 'rose';
        if (['gold', 'navy', 'rose'].indexOf(name) === -1) name = 'dark';
        document.documentElement.setAttribute('data-theme', name);
        var meta = $('theme-color');
        if (meta) meta.setAttribute('content', THEME_COLORS[name]);
        themeBtns.forEach(function (b) {
            b.setAttribute('aria-pressed', b.dataset.theme === name ? 'true' : 'false');
        });
        if (save) {
            try { localStorage.setItem('theme.v1', name); } catch (e) { /* private mode */ }
        }
    }

    themeBtns.forEach(function (b) {
        b.addEventListener('click', function () { applyTheme(b.dataset.theme, true); });
    });

    /* ---------- adhan audio ---------- */

    var adhanEl = $('adhan-audio');

    function armAdhan() {
        if (!adhanEl) return Promise.resolve(false);
        try {
            adhanEl.volume = 0;
            var p = adhanEl.play();
            if (!p || typeof p.then !== 'function') {
                adhanEl.pause();
                adhanEl.currentTime = 0;
                adhanEl.volume = 1;
                return Promise.resolve(true);
            }
            return p.then(function () {
                adhanEl.pause();
                adhanEl.currentTime = 0;
                adhanEl.volume = 1;
                return true;
            }).catch(function () {
                adhanEl.volume = 1;
                return false;
            });
        } catch (e) {
            return Promise.resolve(false);
        }
    }

    function playAdhan() {
        if (!adhanEl) return Promise.resolve(false);
        try {
            adhanEl.volume = 1;
            adhanEl.currentTime = 0;
            var p = adhanEl.play();
            if (!p || typeof p.then !== 'function') return Promise.resolve(true);
            return p.then(function () { return true; }).catch(function () { return false; });
        } catch (e) {
            return Promise.resolve(false);
        }
    }

    function stopAdhan() {
        if (!adhanEl) return;
        try {
            adhanEl.pause();
            adhanEl.currentTime = 0;
        } catch (e) { /* ignore */ }
    }


    /* ---------- زرار تحميل التطبيق ---------- */
    function loadAppVersion() {
        var label = $('getapp-ver');
        var link = $('getapp-link');
        if (!label) return;
        fetch('versions.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (d) {
            if (!d || !d.version) return;
            label.textContent = 'الإصدار ' + d.version;
            if (link && d.url) link.setAttribute('href', d.url);
        }).catch(function () { /* يسيب النص الثابت */ });
    }

    /* ---------- إشعار تحديث التطبيق (جوه التطبيق بس) ---------- */
    function checkAppUpdate() {
        try {
            if (!window.AndroidApp || !window.AndroidApp.versionCode) return;
            var cur = Number(window.AndroidApp.versionCode()) || 0;
            if (!cur) return;
            fetch('versions.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            }).then(function (d) {
                if (!d || !d.versionCode || d.versionCode <= cur) return;
                var seen = 0;
                try { seen = Number(localStorage.getItem('upd.seen.v1')) || 0; } catch (e) { /* ignore */ }
                if (seen >= d.versionCode) return;
                $('upd-v').textContent = d.version ? '(' + d.version + ')' : '';
                $('upd').hidden = false;
                $('upd-go').onclick = function () {
                    try { window.AndroidApp.openUrl(d.url); } catch (e) { /* ignore */ }
                };
                $('upd-x').onclick = function () {
                    $('upd').hidden = true;
                    try { localStorage.setItem('upd.seen.v1', String(d.versionCode)); } catch (e) { /* ignore */ }
                };
            }).catch(function () { /* من غير نت: مفيش إشعار */ });
        } catch (e) { /* ignore */ }
    }

    var WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    /* ---------- wiring ---------- */

    $('alert-toggle').addEventListener('click', function () {
        setAlert(!state.alertOn);
    });
    $('alert-sound').addEventListener('click', function () {
        unlockEverything(true);
    });
    $('alert-test').addEventListener('click', function () {
        var np = nextPrayer(new Date());
        fire(np ? np.name : 'الصلاة الجاية', np ? np.at : new Date(), true);
        if (state.sound !== 'ready') unlockEverything(false);
    });
    $('adhan-dismiss').addEventListener('click', function () {
        var d = $('adhan-dialog');
        if (d.open) d.close();
        stopAdhan();
    });

    var savedTheme = 'dark';
    try { savedTheme = String(localStorage.getItem('theme.v1') || 'dark').replace(/"/g, ''); } catch (e) { /* private mode */ }
    applyTheme(savedTheme, false);
    renderQibla();
    renderAlert();
    renderInstall();
    renderTasbeeh();
    renderTasbeehMute();
    renderTasbeehDays();
    renderAdhkarAlert();
    renderAdhkar();
    loadAppVersion();
    checkAppUpdate();

    /* ===== إشعار الأذان حتى لو الموقع مقفول (Web Push) ===== */
    (function () {
        var API = 'https://adhan-push.ahmedmohamedgamal1o1.workers.dev';
        var KEY = 'BCy2Ih3zphqXnRekW5yuXvs5rcH43cQpOi_hqfGuG_9f727JZ3TNPBsSnnlwiCgMcpRAGBJDygvxGhQw8u6jb_Q';
        var row = $('push-row'), tg = $('push-toggle'), txt = $('push-text');
        if (!row || !tg) return;
        if (window.AndroidApp) return; /* التطبيق عنده أذانه الخاص */
        var on = read('push.v1', null) === null ? true : read('push.v1', true) === true;
        var armed = false, busy = false, subOk = false, full = false;
        var qb = $('push-quick'), qbtn = $('push-quick-btn');
        var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
        var dsm = read('push.dismiss.v1', 0);
        if (dsm === true) { dsm = Date.now(); store('push.dismiss.v1', dsm); }
        var dismissed = typeof dsm === 'number' && dsm > 0 && Date.now() - dsm < 30 * 864e5;
        var checked = false;
        var inapp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|MicroMessenger|Line\/|; wv\)/i.test(navigator.userAgent);
        var supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
        row.hidden = false;

        function quick() {
            if (!qb) return;
            var needInstall = ios && !standalone;
            var copyMode = !supported && !ios && inapp;
            var userOff = read('push.v1', null) === false;
            var show = (!checked && supported && !needInstall) || dismissed || userOff || read('push.done.v1', false) === true ? false : needInstall || copyMode ? true : (supported && !subOk && !full && (!on || Notification.permission !== 'denied'));
            qb.hidden = !show || subOk;
            qbtn.setAttribute('data-mode', copyMode ? 'copy' : needInstall ? 'install' : 'ask');
            if (!qb.hidden) {
                $('push-quick-t').textContent = copyMode ? 'افتح الموقع في Chrome علشان تفعّل إشعار الأذان' : needInstall ? 'ضيف الموقع للشاشة الرئيسية الأول علشان إشعار الأذان يوصلك' : 'فعّل إشعار الأذان عشان يوصلك';
                qbtn.textContent = copyMode ? 'انسخ الرابط' : needInstall ? 'إزاي' : 'فعّل';
            }
        }
        function say(t) { txt.textContent = t || ''; txt.hidden = !t; quick(); }
        function paint() { tg.setAttribute('aria-checked', on ? 'true' : 'false'); tg.classList.toggle('on', on); quick(); }
        function b64(s) {
            var p = (s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
            var r = atob(p), o = new Uint8Array(r.length);
            for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
            return o;
        }
        function post(path, body) {
            return fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
        }
        function idb(fn) {
            return new Promise(function (res) {
                try {
                    var rq = indexedDB.open('azan', 1);
                    rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
                    rq.onsuccess = function () { try { fn(rq.result, res); } catch (e) { res(null); } };
                    rq.onerror = function () { res(null); };
                } catch (e) { res(null); }
            });
        }
        window.__pushSaveTimes = function (days) {
            if (!supported) return;
            var data = { city: city.name, lat: city.lat, lng: city.lng, days: {} };
            days.forEach(function (d) {
                var t = d[1] && d[1].timings; if (!t) return;
                var o = {}; ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach(function (p) { o[p] = String(t[p]).slice(0, 5); });
                data.days[d[0]] = o;
            });
            idb(function (db, res) {
                var tx = db.transaction('kv', 'readwrite');
                tx.objectStore('kv').put(data, 'times');
                tx.oncomplete = function () { db.close(); res(true); };
            });
            if (on && read('push.city', '') !== city.name && Notification.permission === 'granted') ensure();
        };

        function subscribe(silent) {
            return navigator.serviceWorker.ready.then(function (reg) {
                return reg.pushManager.getSubscription().then(function (s) {
                    return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) });
                });
            }).then(function (s) {
                return post('/sub', { endpoint: s.endpoint, city: city.name }).then(function (r) {
                    if (r && r.full) {
                        full = true; subOk = false;
                        s.unsubscribe().catch(function () { });
                        say('الاشتراكات مكتملة دلوقتي. هيفضل تنبيه الأذان والصفحة مفتوحة شغال زي الأول.');
                        return;
                    }
                    store('push.city', city.name); store('push.sync', Date.now()); store('push.done.v1', true);
                    subOk = true; full = false;
                    if (silent) quick(); else say('تمام، هيوصلك إشعار الأذان في وقته حتى لو الموقع مقفول.');
                });
            });
        }
        function ensure(gesture) {
            if (!on || busy) return;
            if (!supported) {
                if (ios && !standalone) say('على الآيفون: ضيف الموقع للشاشة الرئيسية الأول (من صفحة التثبيت) وبعدها افتحه من الأيقونة علشان إشعار الأذان يشتغل.');
                else say('المتصفح ده مش بيدعم إشعارات الأذان مع قفل الموقع.');
                return;
            }
            if (ios && !standalone) { say('على الآيفون: ضيف الموقع للشاشة الرئيسية الأول (من صفحة التثبيت) وبعدها افتحه من الأيقونة علشان إشعار الأذان يشتغل.'); return; }
            var p = Notification.permission;
            if (p === 'denied') { say('الإشعارات مقفولة من إعدادات المتصفح للموقع. افتحها من هناك علشان الأذان يوصلك.'); return; }
            if (p === 'granted') { busy = true; subscribe().catch(function () { say('معرفتش أفعّل الإشعار دلوقتي. هجرب تاني بعدين.'); }).then(function () { busy = false; }); return; }
            if (gesture) {
                try { Promise.resolve(Notification.requestPermission()).then(function () { ensure(); }); } catch (e) { ensure(); }
                return;
            }
            say('دوس زر "فعّل" في أول الصفحة الرئيسية علشان يوصلك إشعار الأذان.');
        }
                function off() {
            if (supported) {
                navigator.serviceWorker.ready.then(function (reg) {
                    return reg.pushManager.getSubscription();
                }).then(function (s) {
                    if (!s) return;
                    post('/unsub', { endpoint: s.endpoint }).catch(function () { });
                    return s.unsubscribe();
                }).catch(function () { });
            }
            store('push.city', ''); store('push.done.v1', false);
            subOk = false;
            say('اتقفل. مش هيوصلك إشعار والموقع مقفول.');
        }
        tg.addEventListener('click', function () {
            on = !on; store('push.v1', on); paint();
            if (on) ensure(true); else off();
        });
        var qx = $('push-quick-x');
        if (qx) qx.addEventListener('click', function () { dismissed = true; store('push.dismiss.v1', Date.now()); quick(); });
        if (qbtn) qbtn.addEventListener('click', function () {
            var m = qbtn.getAttribute('data-mode');
            if (m === 'copy') {
                var u = location.origin + location.pathname;
                var done = function () { qbtn.textContent = 'اتنسخ، الصقه في Chrome'; };
                try { navigator.clipboard.writeText(u).then(done, function () { window.prompt('انسخ الرابط وافتحه في Chrome', u); }); }
                catch (e) { window.prompt('انسخ الرابط وافتحه في Chrome', u); }
                return;
            }
            if (ios && !standalone) { location.href = 'install.html'; return; }
            if (!on) { on = true; store('push.v1', true); paint(); }
            if (supported && Notification.permission === 'default') {
                try { Promise.resolve(Notification.requestPermission()).then(function () { ensure(); }); } catch (e) { ensure(); }
                return;
            }
            ensure(true);
        });
        function initSync() {
            var perm = supported ? Notification.permission : 'none';
            if (perm !== 'granted') {
                if (perm === 'denied') store('push.done.v1', false);
                checked = true; quick(); return;
            }
            navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) {
                if (s) {
                    subOk = true; store('push.done.v1', true);
                    if (!on) return;
                    var due = read('push.city', '') !== city.name || Date.now() - Number(read('push.sync', 0)) > 864e5;
                    if (due) return post('/sub', { endpoint: s.endpoint, city: city.name }).then(function (r) {
                        if (r && !r.full) { store('push.city', city.name); store('push.sync', Date.now()); }
                    });
                    return;
                }
                store('push.done.v1', false);
                if (on && !busy) { busy = true; return subscribe(true).then(function () { busy = false; }, function () { busy = false; }); }
            }).catch(function () { }).then(function () { checked = true; quick(); });
        }
        paint();
        initSync();
        if (on && supported && Notification.permission !== 'granted') ensure(); else if (!on) say('');
        if (!supported) { checked = true; quick(); }
    })();


    /* ===== استماع للقرآن: بث من MP3Quran.net، من غير ما نرفع أو نحمّل أي ملف ===== */
    (function () {
        var sel = $('ls-reciter'), list = $('ls-list');
        if (!sel || !list) return;
        var NAMES = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","ابراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبإ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الانسان","المرسلات","النبإ","النازعات","عبس","التكوير","الإنفطار","المطففين","الإنشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
        var SIZES = {"husary": [0.9, 182.5, 105.1, 105.3, 84.8, 95.8, 98.8, 38.2, 79.1, 54.5, 50.4, 52.4, 24.9, 25.3, 20.8, 53.4, 46.1, 43.8, 22.7, 35.2, 33.7, 38.7, 32.5, 40.9, 26.9, 45.5, 39.1, 48.1, 31.2, 26.4, 17.6, 12.6, 37.1, 22.6, 21.8, 21.9, 31.5, 23.2, 35.5, 35.8, 22.8, 26.2, 28.6, 12.8, 16.4, 17.6, 16.7, 15.7, 11.9, 12.1, 10.5, 9.1, 10.5, 11.2, 15.7, 15.2, 16.9, 15.3, 12.9, 9.3, 6.5, 5.0, 6.0, 7.8, 8.3, 8.9, 10.3, 10.4, 7.3, 6.6, 6.4, 7.9, 5.9, 6.8, 4.7, 8.0, 6.8, 6.2, 6.1, 4.3, 3.3, 2.8, 6.2, 3.6, 3.7, 2.1, 2.5, 3.4, 5.0, 2.8, 2.0, 2.6, 1.5, 1.0, 1.3, 2.4, 1.0, 2.9, 1.4, 1.5, 1.4, 1.1, 0.6, 1.2, 0.9, 0.8, 1.1, 0.5, 1.0, 0.8, 0.9, 0.6, 0.8, 0.9], "abdulbasit": [0.2, 37.0, 20.1, 20.2, 15.5, 18.5, 21.8, 6.4, 12.5, 9.1, 9.3, 8.4, 4.1, 3.9, 3.2, 9.4, 8.5, 8.9, 5.4, 7.3, 7.0, 7.1, 5.9, 6.3, 3.9, 7.1, 7.1, 8.6, 5.7, 4.5, 2.4, 1.7, 6.1, 3.9, 3.7, 3.3, 4.4, 3.8, 6.5, 6.5, 4.6, 4.9, 5.1, 2.1, 2.9, 3.9, 3.2, 3.1, 1.9, 1.9, 2.1, 1.8, 1.9, 2.1, 2.4, 2.4, 3.1, 2.6, 2.6, 2.2, 1.2, 1.0, 1.0, 1.3, 1.6, 1.6, 1.9, 1.8, 1.6, 1.3, 1.4, 1.6, 1.1, 1.6, 1.0, 1.4, 1.1, 1.1, 1.0, 0.8, 0.6, 0.5, 1.0, 0.6, 0.6, 0.4, 0.4, 0.5, 0.7, 0.4, 0.3, 0.4, 0.2, 0.1, 0.2, 0.4, 0.2, 0.5, 0.2, 0.2, 0.2, 0.2, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1], "minshawi": [0.8, 125.4, 79.5, 78.9, 61.6, 61.1, 66.7, 27.2, 49.6, 39.7, 43.9, 41.2, 17.6, 17.1, 13.1, 34.0, 29.3, 32.1, 19.3, 24.8, 26.3, 25.3, 21.6, 26.7, 16.5, 24.7, 22.4, 27.1, 19.0, 15.8, 9.7, 6.8, 25.3, 16.5, 15.3, 14.5, 19.1, 15.3, 23.0, 21.9, 14.8, 15.5, 15.6, 6.6, 8.9, 11.0, 9.9, 11.0, 7.2, 6.8, 6.7, 5.7, 9.5, 6.9, 8.1, 9.6, 13.0, 9.1, 8.7, 7.2, 4.1, 3.2, 3.5, 4.4, 5.7, 5.6, 6.4, 6.5, 6.0, 5.0, 5.1, 5.8, 4.2, 5.7, 3.6, 6.1, 4.8, 4.8, 4.5, 3.6, 2.5, 2.0, 4.3, 2.7, 2.7, 1.6, 1.8, 2.3, 3.5, 2.0, 1.5, 2.0, 1.1, 0.7, 0.9, 1.7, 0.8, 2.4, 1.0, 1.0, 1.0, 0.8, 0.4, 0.9, 0.6, 0.5, 0.7, 0.3, 0.7, 0.5, 0.6, 0.3, 0.5, 0.6], "tablawi": [0.8, 125.2, 80.0, 81.1, 61.7, 70.8, 66.8, 24.7, 51.4, 39.4, 40.1, 37.1, 15.7, 15.4, 13.5, 33.1, 31.2, 28.4, 17.9, 24.2, 22.6, 23.8, 22.8, 27.3, 17.0, 27.1, 22.9, 25.5, 16.9, 17.2, 10.4, 7.7, 25.7, 16.5, 13.6, 13.7, 21.7, 17.3, 81.9, 29.1, 19.1, 19.4, 21.0, 8.5, 9.2, 12.2, 10.9, 11.3, 7.7, 7.3, 7.8, 7.3, 7.4, 8.4, 10.6, 8.8, 10.6, 9.5, 8.9, 7.5, 4.3, 3.0, 3.3, 4.6, 5.3, 4.9, 6.6, 7.0, 6.3, 5.7, 4.9, 5.4, 4.2, 6.0, 3.9, 6.0, 5.3, 4.3, 4.2, 3.7, 2.6, 2.1, 4.5, 2.7, 3.4, 2.0, 2.2, 2.9, 4.3, 2.5, 1.8, 2.4, 1.3, 0.8, 1.2, 2.1, 0.9, 2.7, 1.2, 1.4, 1.3, 1.1, 0.6, 1.1, 0.9, 0.8, 1.1, 0.5, 1.0, 0.7, 0.8, 0.4, 0.7, 0.9], "alafasy": [0.8, 115.1, 71.0, 73.0, 57.5, 66.2, 75.9, 27.8, 55.3, 41.1, 42.3, 38.5, 18.6, 18.7, 14.6, 38.6, 32.3, 30.5, 19.6, 24.8, 24.0, 27.1, 22.7, 28.1, 16.8, 28.0, 24.0, 29.1, 19.4, 17.9, 10.9, 8.0, 26.6, 17.4, 16.1, 16.2, 22.1, 16.3, 24.9, 23.9, 17.7, 17.9, 18.7, 8.8, 9.9, 14.6, 11.3, 11.0, 7.7, 8.5, 8.3, 7.4, 7.0, 7.4, 10.4, 10.9, 12.3, 9.4, 9.6, 6.9, 4.5, 3.3, 3.9, 5.0, 5.5, 5.5, 7.0, 7.0, 6.2, 4.9, 4.3, 5.1, 3.7, 5.0, 3.2, 4.8, 4.4, 4.5, 3.9, 3.4, 2.4, 2.1, 4.7, 2.5, 3.0, 1.5, 1.7, 2.1, 3.3, 1.8, 1.3, 1.7, 1.0, 0.7, 1.0, 1.5, 0.7, 1.9, 0.9, 1.1, 1.0, 1.0, 0.4, 0.9, 0.7, 0.7, 0.9, 0.4, 0.8, 0.5, 0.6, 0.3, 0.5, 0.8]};
        var BASE = { husary: 'mahmoud-husary/r1', abdulbasit: 'abdulbasit-abdulsamad/r3', minshawi: 'muhammad-minshawi/r1', tablawi: 'muhammad-tablawi/r1', alafasy: 'mishary-alafasy/r1' };
        var st = read('listen.v1', null) || {};
        if (!BASE[st.r]) st.r = 'husary';
        if (st.auto === undefined) st.auto = true;
        sel.value = st.r;
        var audio = new Audio(), cur = 0, seeking = false, built = false;
        audio.preload = 'none';
        var now = $('ls-now'), title = $('ls-title'), seek = $('ls-seek'), msg = $('ls-msg'), play = $('ls-play'), auto = $('ls-auto');
        function save() { store('listen.v1', st); }
        function pad3(n) { return ('00' + n).slice(-3); }
        var AYAH = [7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6];
        var EA = { husary: 'Husary_64kbps', alafasy: 'Alafasy_64kbps' }, RATIO = { husary: 0.5, alafasy: 0.55 };
        var CN = 'quran-audio-v1', off = read('listen.off.v1', null) || {}, job = null, objUrl = null, tok = 0;
        function okey(r, n) { return r + ':' + n; }
        function creq(r, n) { return new Request('offline-audio/' + r + '/' + pad3(n)); }
        function canOff() { return 'caches' in window && typeof Blob !== 'undefined'; }
        function fmtMb(v) { return arNum((Math.round(v * 10) / 10).toString().replace('.', '٫')) + ' ميجا'; }
        function estMb(n) { return (SIZES[st.r][n - 1] || 0) * (RATIO[st.r] || 1); }
        function url(n) { return 'https://cdn.mp3quran.net/audio/' + BASE[st.r] + '/' + pad3(n) + '.mp3'; }
        function mb(n) { var v = SIZES[st.r][n - 1]; return v ? arNum(String(v).replace('.', '٫')) + ' ميجا' : ''; }
        function fmt(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
        function say(t) { msg.textContent = t || ''; msg.hidden = !t; }
        function paintAuto() { auto.setAttribute('aria-checked', st.auto ? 'true' : 'false'); auto.classList.toggle('on', st.auto); }
        function build() {
            list.innerHTML = '';
            NAMES.forEach(function (nm, i) {
                var n = i + 1, b = document.createElement('button');
                b.type = 'button'; b.className = 'ls-item'; b.setAttribute('data-n', n);
                b.innerHTML = '<span class="ls-num"></span><span class="ls-name"></span><span class="ls-size"></span><span class="ls-dl" role="button" tabindex="0"></span>';
                b.children[0].textContent = arNum(n);
                b.children[1].textContent = 'سورة ' + nm;
                b.children[2].textContent = mb(n);
                list.appendChild(b);
            });
            built = true;
            refresh();
        }
        function paint() {
            var items = list.querySelectorAll('.ls-item');
            for (var i = 0; i < items.length; i++) items[i].classList.toggle('on', Number(items[i].getAttribute('data-n')) === cur && !audio.paused);
            play.innerHTML = audio.paused ? '&#9654;' : '&#10074;&#10074;';
        }
function setSrc(n, done) {
            var t = ++tok, r = st.r;
            if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch (e) { /* ignore */ } objUrl = null; }
            var stream = function () { if (t === tok) { audio.src = url(n); done(); } };
            if (!off[okey(r, n)] || !canOff()) { stream(); return; }
            caches.open(CN).then(function (c) { return c.match(creq(r, n)); }).then(function (res) { return res ? res.blob() : null; }).then(function (b) {
                if (t !== tok) return;
                if (!b || !b.size) { delete off[okey(r, n)]; store('listen.off.v1', off); refresh(); say('السورة دي اتمسحت من الجهاز، هتتشغّل أونلاين.'); stream(); return; }
                objUrl = URL.createObjectURL(b); audio.src = objUrl; done();
            }).catch(stream);
        }
        function offTotals() {
            var tot = 0, c = 0;
            for (var k in off) { tot += off[k]; c++; }
            return { mb: tot / 1048576, n: c };
        }
        var mgr = document.createElement('div');
        mgr.className = 'ls-off';
        mgr.innerHTML = '<p class="ls-off-info" id="ls-off-info"></p><div class="ls-off-btns"><select id="ls-off-sel" class="ls-sel" aria-label="حمّل للأوفلاين"></select><button type="button" class="ls-off-del" id="ls-off-all">امسح كل المحفوظ</button></div>';
        var tgl = document.createElement('div');
        tgl.className = 'switch-row ls-off-row';
        tgl.innerHTML = '<span class="ls-off-txt"><span class="switch-label" id="ls-off-l">⬇ تحميل للأوفلاين</span><small>اسمع من غير نت</small></span><button type="button" class="switch" id="ls-off-sw" role="switch" aria-checked="false" aria-labelledby="ls-off-l"><span class="switch-knob"></span></button>';
        mgr.hidden = true;
        var tsw = tgl.querySelector('#ls-off-sw');
        tsw.addEventListener('click', function () {
            var open = mgr.hidden; mgr.hidden = !open;
            tsw.setAttribute('aria-checked', open ? 'true' : 'false'); tsw.classList.toggle('on', open); tgl.classList.toggle('open', open);
        });
        list.parentNode.insertBefore(tgl, list);
        list.parentNode.insertBefore(mgr, list);
        var offInfo = mgr.querySelector('#ls-off-info'), offSel = mgr.querySelector('#ls-off-sel'), offAll = mgr.querySelector('#ls-off-all');
        var JS = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1],[115,1]];
        function ord(s, a) { return s * 1000 + a; }
        function juzSurahs(j) {
            var lo = ord(JS[j - 1][0], JS[j - 1][1]), hi = ord(JS[j][0], JS[j][1]) - 1, q = [];
            for (var s = 1; s <= 114; s++) if (ord(s, 1) <= hi && ord(s, AYAH[s - 1]) >= lo) q.push(s);
            return q;
        }
        function allSurahs() { var q = []; for (var s = 1; s <= 114; s++) q.push(s); return q; }
        function todo(q) { return q.filter(function (n) { return !off[okey(st.r, n)]; }); }
        function sumMb(q) { var s = 0; q.forEach(function (n) { s += estMb(n); }); return s; }
        function refresh() {
            if (!built) return;
            if (!canOff()) { mgr.hidden = true; tgl.hidden = true; var d0 = list.querySelectorAll('.ls-dl'); for (var q = 0; q < d0.length; q++) d0[q].hidden = true; return; }
            var items = list.querySelectorAll('.ls-item');
            for (var i = 0; i < items.length; i++) {
                var n = i + 1, d = items[i].children[3], k = okey(st.r, n);
                items[i].children[2].hidden = !!off[k];
                var active = job && job.r === st.r && job.cur === n;
                if (active) { d.textContent = job.pct != null ? arNum(job.pct) + '٪ ✕' : '… ✕'; d.className = 'ls-dl busy'; d.setAttribute('aria-label', 'وقّف التحميل'); }
                else if (off[k]) { d.textContent = '✓ ' + fmtMb(off[k] / 1048576); d.className = 'ls-dl done'; d.setAttribute('aria-label', 'محفوظة على الجهاز، دوس لمسحها'); }
                else if (job && job.queue && job.r === st.r && job.queue.indexOf(n) > -1) { d.textContent = 'في الدور'; d.className = 'ls-dl busy'; }
                else { d.textContent = '⬇'; d.className = 'ls-dl'; d.setAttribute('aria-label', 'نزّل للأوفلاين'); }
            }
            var T = offTotals();
            offInfo.textContent = T.n ? 'محفوظ للأوفلاين على جهازك: ' + arNum(T.n) + ' سورة (' + fmtMb(T.mb) + ').' : 'نزّل أي سورة على جهازك وهتشتغل من غير نت. الصوت بيتحمّل من المصدر لجهازك بس.';
            var opts = [['', '⬇ حمّل للأوفلاين...']], fq = todo(allSurahs());
            for (var j = 1; j <= 30; j++) { var jq = todo(juzSurahs(j)); if (jq.length) opts.push(['j' + j, 'الجزء ' + arNum(j) + ' (حوالي ' + fmtMb(sumMb(jq)) + ')']); }
            if (fq.length) opts.push(['all', (fq.length < 114 ? 'كمّل المصحف كله' : 'المصحف كله') + ' (حوالي ' + fmtMb(sumMb(fq)) + ')']);
            var sig = opts.map(function (o) { return o[1]; }).join('|');
            if (sig !== offSel.getAttribute('data-sig')) { offSel.setAttribute('data-sig', sig);
            offSel.innerHTML = '';
            opts.forEach(function (o) { var e = document.createElement('option'); e.value = o[0]; e.textContent = o[1]; offSel.appendChild(e); }); }
            offAll.hidden = !T.n;
            if (navigator.storage && navigator.storage.estimate) {
                navigator.storage.estimate().then(function (e) {
                    if (e && e.quota) offInfo.textContent += ' المساحة المتاحة للموقع: حوالي ' + fmtMb((e.quota - (e.usage || 0)) / 1048576) + '.';
                }).catch(function () { });
            }
        }
        /* تحميل على قطع: كل قطعة بتتحفظ في IndexedDB، فمفيش حاجة كبيرة في الذاكرة، والتحميل بيكمّل من مكانه */
        var _pdb = null, CH = 4 * 1048576;
        function pdb() {
            if (_pdb) return _pdb;
            _pdb = new Promise(function (res, rej) {
                var rq = indexedDB.open('azan-dl', 1);
                rq.onupgradeneeded = function () { rq.result.createObjectStore('parts'); };
                rq.onsuccess = function () { res(rq.result); };
                rq.onerror = function () { _pdb = null; rej(rq.error); };
            });
            return _pdb;
        }
        function ptx(mode, fn) {
            return pdb().then(function (db) {
                return new Promise(function (res, rej) {
                    var tx = db.transaction('parts', mode), out;
                    try { out = fn(tx.objectStore('parts')); } catch (e) { rej(e); return; }
                    tx.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
                    tx.onerror = tx.onabort = function () { rej(tx.error || new Error('idb')); };
                });
            });
        }
        function pput(k, v) { return ptx('readwrite', function (s) { return s.put(v, k); }); }
        function pget(k) { return ptx('readonly', function (s) { return s.get(k); }); }
        function pkeys(prefix) { return ptx('readonly', function (s) { return s.getAllKeys(IDBKeyRange.bound(prefix, prefix + '\uffff')); }); }
        function pdel(prefix) { return ptx('readwrite', function (s) { return s.delete(IDBKeyRange.bound(prefix, prefix + '\uffff')); }); }
        function pclear() { return ptx('readwrite', function (s) { return s.clear(); }); }
        function pad4(i) { return ('0000' + i).slice(-4); }
        function pfx(tag, r, n) { return tag + '|' + r + '|' + n + '|'; }
        function fatal(e) { return e && (e.name === 'AbortError' || e.name === 'QuotaExceededError'); }
        function runUnits(prefix, count, fetchUnit, conc, onProg, signal) {
            return pkeys(prefix).then(function (ks) {
                var have = {}, done = 0, next = 0, failed = false;
                ks.forEach(function (k) { var m = /\|(\d{4})$/.exec(k); if (m) { have[+m[1]] = 1; done++; } });
                function worker() {
                    while (next < count && have[next]) next++;
                    if (failed || next >= count) return Promise.resolve();
                    var i = next++;
                    return fetchUnit(i).then(function (b) { return pput(prefix + pad4(i), b); }).then(function () {
                        done++; onProg(Math.min(99, Math.round(done / count * 100)));
                        return worker();
                    });
                }
                var ws = [];
                for (var w = 0; w < conc; w++) ws.push(worker().catch(function (e) { failed = true; throw e; }));
                return Promise.all(ws);
            }).then(function () {
                var tasks = [];
                for (var i = 0; i < count; i++) tasks.push(pget(prefix + pad4(i)));
                return Promise.all(tasks);
            }).then(function (parts) {
                for (var i = 0; i < parts.length; i++) if (!parts[i]) throw new Error('missing');
                return new Blob(parts, { type: 'audio/mpeg' });
            });
        }
        function viaAyat(n, onProg, signal) {
            var r = st.r, cnt = AYAH[n - 1];
            return pput(pfx('e', r, n) + 'meta', { ts: Date.now() }).then(function () { return runUnits(pfx('e', r, n), cnt, function (i) {
                return fetch('https://everyayah.com/data/' + EA[r] + '/' + pad3(n) + pad3(i + 1) + '.mp3', { signal: signal }).then(function (res) {
                    if (!res.ok) throw new Error('http');
                    return res.blob();
                });
            }, 6, onProg, signal); });
        }
        function viaRange(n, onProg, signal) {
            var r = st.r, prefix = pfx('m', r, n), mk = prefix + 'meta';
            function plan() {
                return pget(mk).then(function (m) {
                    if (m && m.total) return { total: m.total, first: null };
                    return fetch(url(n), { headers: { Range: 'bytes=0-' + (CH - 1) }, signal: signal }).then(function (res) {
                        if (res.status === 200) return res.blob().then(function (b) { return { whole: b }; });
                        if (res.status !== 206) throw new Error('http');
                        var t = Number((/\/(\d+)$/.exec(res.headers.get('content-range') || '') || [])[1]);
                        if (!t) throw new Error('range');
                        return res.blob().then(function (b) { return { total: t, first: b }; });
                    });
                });
            }
            return plan().then(function (pl) {
                if (pl.whole) return pl.whole;
                var total = pl.total, count = Math.ceil(total / CH);
                return pput(mk, { total: total, ts: Date.now() }).then(function () { return pl.first ? pput(prefix + pad4(0), pl.first) : null; }).then(function () {
                    return runUnits(prefix, count, function (i) {
                        var s = i * CH, e = Math.min(total, s + CH) - 1;
                        return fetch(url(n), { headers: { Range: 'bytes=' + s + '-' + e }, signal: signal }).then(function (res) {
                            if (res.status !== 206) throw new Error('http');
                            return res.blob();
                        }).then(function (b) { if (b.size !== e - s + 1) throw new Error('short'); return b; });
                    }, 2, onProg, signal);
                }).then(function (b) {
                    if (b.size !== total) { return pdel(prefix).then(function () { throw new Error('size'); }); }
                    return b;
                });
            });
        }
        function getBlob(n, onProg, signal) {
            if (!EA[st.r]) return viaRange(n, onProg, signal);
            return viaAyat(n, onProg, signal).catch(function (e) {
                if (fatal(e)) throw e;
                onProg(null);
                return pdel(pfx('e', st.r, n)).catch(function () { }).then(function () { return viaRange(n, onProg, signal); });
            });
        }
        function saveOne(n, signal) {
            var r = st.r;
            return getBlob(n, function (p) { if (job) { job.pct = p; refresh(); } }, signal).then(function (b) {
                if (!b || !b.size) throw new Error('empty');
                return caches.open(CN).then(function (c) { return c.put(creq(r, n), new Response(b, { headers: { 'content-type': 'audio/mpeg' } })); }).then(function () {
                    off[okey(r, n)] = b.size; store('listen.off.v1', off);
                    return Promise.all([pdel(pfx('e', r, n)), pdel(pfx('m', r, n))]).catch(function () { });
                });
            }).catch(function (e) {
                if (e && e.name === 'QuotaExceededError') return Promise.all([pdel(pfx('e', r, n)), pdel(pfx('m', r, n))]).catch(function () { }).then(function () { throw e; });
                throw e;
            });
        }
        function runQueue(r, list0) {
            if (job) { say('فيه تحميل شغال دلوقتي. استنى يخلص أو وقّفه الأول.'); return; }
            var ctl = ('AbortController' in window) ? new AbortController() : null;
            job = { r: r, queue: list0.slice(), cur: 0, pct: null, ctl: ctl };
            try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
            var step = function () {
                if (!job || !job.queue.length) { job = null; refresh(); return Promise.resolve(); }
                job.cur = job.queue.shift(); job.pct = null; refresh();
                return saveOne(job.cur, ctl ? ctl.signal : undefined).then(step);
            };
            step().catch(function (e) {
                var aborted = e && e.name === 'AbortError';
                job = null;
                say(aborted ? 'وقفت التحميل. اللي نزل متحفوظ.' : (e && e.name === 'QuotaExceededError' ? 'المساحة على الجهاز خلصت. امسح حاجة محفوظة وجرّب تاني.' : 'التحميل وقف (النت أو المصدر). اللي نزل متحفوظ، دوس تحميل تاني وهيكمّل من مكانه.'));
                refresh();
            });
            refresh();
        }
        function confirmBig(totalMb, go, peakMb) {
            var run = function () {
                if (totalMb > 50 && !window.confirm('التحميل ده حوالي ' + fmtMb(totalMb) + ' وهياخد من الباقة ومساحة من الجهاز. تحب تكمّل؟ (يفضل واي فاي)')) return;
                go();
            };
            if (navigator.storage && navigator.storage.estimate) {
                navigator.storage.estimate().then(function (e) {
                    var free = e && e.quota ? (e.quota - (e.usage || 0)) / 1048576 : null;
                    if (free !== null && (totalMb + (peakMb || totalMb)) * 1.1 > free) { say('المساحة المتاحة للموقع (حوالي ' + fmtMb(free) + ') مش كفاية للتحميل ده (حوالي ' + fmtMb(totalMb) + '). جرّب جزء أصغر أو امسح حاجة محفوظة.'); return; }
                    run();
                }).catch(run);
            } else run();
        }
        function delOne(n) {
            var r = st.r;
            return caches.open(CN).then(function (c) { return c.delete(creq(r, n)); }).then(function () { delete off[okey(r, n)]; store('listen.off.v1', off); });
        }
        function clickDl(n) {
            var k = okey(st.r, n);
            if (job && job.r === st.r && job.cur === n) { if (job.ctl) job.ctl.abort(); return; }
            if (off[k]) {
                if (window.confirm('تمسح السورة دي من الجهاز؟ (' + fmtMb(off[k] / 1048576) + ')')) delOne(n).then(refresh).then(function () { if (cur === n && audio.src.indexOf('blob:') === 0) say('اتمسحت. التشغيل الحالي هيكمّل لحد ما يخلص.'); });
                return;
            }
            confirmBig(estMb(n), function () { runQueue(st.r, [n]); }, estMb(n));
        }
        offSel.addEventListener('change', function () {
            var v = offSel.value; offSel.value = '';
            if (!v) return;
            var q = todo(v === 'all' ? allSurahs() : juzSurahs(Number(v.slice(1))));
            if (!q.length) return;
            confirmBig(sumMb(q), function () { runQueue(st.r, q); }, Math.max.apply(null, q.map(estMb)));
        });
        offAll.addEventListener('click', function () {
            if (!window.confirm('تمسح كل الصوت المحفوظ على الجهاز؟')) return;
            if (job && job.ctl) job.ctl.abort();
            caches.delete(CN).then(function () { off = {}; store('listen.off.v1', off); refresh(); pclear().catch(function () { }); });
        });
        if (canOff() && window.indexedDB) {
            ptx('readonly', function (s) { return s.getAllKeys(); }).then(function (ks) {
                ks.filter(function (k) { return /\|meta$/.test(k); }).forEach(function (k) {
                    pget(k).then(function (m) { if (m && Date.now() - m.ts > 7 * 864e5) pdel(k.replace(/meta$/, '')); });
                });
            }).catch(function () { });
        }
        if (canOff()) {
            caches.open(CN).then(function (c) { return c.keys(); }).then(function (ks) {
                var have = {}; ks.forEach(function (rq) { var m = /offline-audio\/(\w+)\/(\d+)$/.exec(rq.url); if (m) have[m[1] + ':' + Number(m[2])] = 1; });
                var ch = false; for (var k in off) if (!have[k]) { delete off[k]; ch = true; }
                if (ch) { store('listen.off.v1', off); say('جزء من الصوت المحفوظ اتمسح من الجهاز (النظام بيمسح التخزين أحيانًا). نزّله تاني لو عاوزه.'); }
                refresh();
            }).catch(function () { });
        }
        function load(n, go) {
            if (n < 1 || n > 114) return;
            cur = n; st.s = n; save();
            now.hidden = false;
            title.textContent = 'سورة ' + NAMES[n - 1] + ' - ' + sel.options[sel.selectedIndex].text + (mb(n) ? ' (' + mb(n) + ')' : '');
            seek.value = 0; $('ls-cur').textContent = '0:00'; $('ls-dur').textContent = '0:00';
            say(off[okey(st.r, n)] ? '' : SIZES[st.r][n - 1] > 60 ? 'السورة دي كبيرة (' + mb(n) + ') وهتاخد من الباقة لو مش على واي فاي. تقدر تنزّلها على الجهاز وتسمعها من غير نت.' : '');
            setSrc(n, function () {
                if (go) {
                    var p = audio.play();
                    if (p && p.catch) p.catch(function () { paint(); });
                }
                paint();
            });
            paint();
            setMedia();
        }
        function setMedia() {
            try {
                if (!('mediaSession' in navigator)) return;
                navigator.mediaSession.metadata = new MediaMetadata({ title: 'سورة ' + NAMES[cur - 1], artist: sel.options[sel.selectedIndex].text, album: 'مواقيت الصلاة في مصر' });
                navigator.mediaSession.setActionHandler('nexttrack', function () { load(cur + 1, true); });
                navigator.mediaSession.setActionHandler('previoustrack', function () { load(cur - 1, true); });
            } catch (e) { /* ignore */ }
        }
        list.addEventListener('click', function (e) {
            var b = e.target.closest ? e.target.closest('.ls-item') : null;
            if (!b) return;
            var n = Number(b.getAttribute('data-n'));
            if (e.target.closest && e.target.closest('.ls-dl')) { e.stopPropagation(); clickDl(n); return; }
            if (n === cur && audio.src) { if (audio.paused) audio.play(); else audio.pause(); } else load(n, true);
        });
        play.addEventListener('click', function () {
            if (!audio.src) { load(st.s || 1, true); return; }
            if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () { }); } else audio.pause();
        });
        $('ls-next').addEventListener('click', function () { load(cur + 1, true); });
        $('ls-prev').addEventListener('click', function () { load(cur - 1, true); });
        auto.addEventListener('click', function () { st.auto = !st.auto; save(); paintAuto(); });
        sel.addEventListener('change', function () {
            st.r = sel.value; save();
            var items = list.querySelectorAll('.ls-item');
            for (var i = 0; i < items.length; i++) items[i].children[2].textContent = mb(i + 1);
            refresh();
            if (cur) { var wasPlaying = !audio.paused, t = audio.currentTime; load(cur, wasPlaying); audio.addEventListener('loadedmetadata', function f() { audio.removeEventListener('loadedmetadata', f); try { audio.currentTime = t; } catch (e) { /* ignore */ } }); }
        });
        seek.addEventListener('input', function () { seeking = true; });
        seek.addEventListener('change', function () { if (audio.duration) audio.currentTime = audio.duration * seek.value / 1000; seeking = false; });
        audio.addEventListener('timeupdate', function () {
            if (!seeking && audio.duration) seek.value = Math.round(audio.currentTime / audio.duration * 1000);
            $('ls-cur').textContent = fmt(audio.currentTime);
        });
        audio.addEventListener('loadedmetadata', function () { $('ls-dur').textContent = fmt(audio.duration); });
        audio.addEventListener('play', function () { say(''); paint(); });
        audio.addEventListener('pause', paint);
        audio.addEventListener('ended', function () { if (st.auto && cur < 114) load(cur + 1, true); else paint(); });
        audio.addEventListener('error', function () {
            paint();
            say(navigator.onLine === false ? 'مفيش نت دلوقتي. الصوت محتاج اتصال، جرّب تاني لما النت يرجع.' : 'مش قادر أشغّل الصوت دلوقتي. ممكن مصدر الصوت واقف مؤقتاً، جرّب بعد شوية أو اختار قارئ تاني.');
        });
        build(); paintAuto();
        if (st.s) { cur = st.s; }
    })();

    load();

    setInterval(function () {
        var now = new Date();
        if (stampOf(now) !== stampOf(state.now)) load();
        tick();
    }, 1000);



    /* ---------- تنبيهات أذكار الصباح والمساء ---------- */

    var adhkarAlert = {
        morning: read('adhkar-alert-morning.v1', true) !== false,
        evening: read('adhkar-alert-evening.v1', true) !== false
    };
    var adhkarFired = read('adhkar-fired.v1', null) || { date: '', morning: false, evening: false };

    function adhkarTimes() {
        if (!state.today) return null;
        var now = state.now || new Date();
        var fajr = at(now, state.today.timings.Fajr);
        var asr = at(now, state.today.timings.Asr);
        return {
            morning: new Date(fajr.getTime() + 20 * 60000),
            evening: new Date(asr.getTime() + 20 * 60000)
        };
    }

    function syncAdhkarNative() {
        try {
            if (window.AndroidApp && AndroidApp.setAdhkar) {
                AndroidApp.setAdhkar(adhkarAlert.morning, adhkarAlert.evening);
            }
        } catch (e) { /* browser */ }
    }

    function renderAdhkarAlert() {
        if (!adhkarAlert) adhkarAlert = { morning: true, evening: true };
        var mBtn = $('adhkar-morning');
        var eBtn = $('adhkar-evening');
        if (mBtn) {
            mBtn.setAttribute('aria-checked', adhkarAlert.morning ? 'true' : 'false');
            mBtn.classList.toggle('on', adhkarAlert.morning);
        }
        if (eBtn) {
            eBtn.setAttribute('aria-checked', adhkarAlert.evening ? 'true' : 'false');
            eBtn.classList.toggle('on', adhkarAlert.evening);
        }
        var t = adhkarTimes();
        var note = $('adhkar-note');
        if (note && t) {
            note.textContent = 'الصباح بعد الفجر بـ20 دقيقة (' + timeFmt.format(t.morning) +
                ')، والمساء بعد العصر بـ20 دقيقة (' + timeFmt.format(t.evening) + ').';
        }
        syncAdhkarNative();
    }

    function toggleAdhkar(which) {
        adhkarAlert[which] = !adhkarAlert[which];
        store('adhkar-alert-' + which + '.v1', adhkarAlert[which]);
        renderAdhkarAlert();
    }

    function checkAdhkar(now) {
        if (!adhkarAlert) adhkarAlert = { morning: true, evening: true };
        if (!adhkarFired) adhkarFired = { date: '', morning: false, evening: false };
        var t = adhkarTimes();
        if (!t) return;
        var today = stampOf(now);
        if (adhkarFired.date !== today) {
            adhkarFired = { date: today, morning: false, evening: false };
            store('adhkar-fired.v1', adhkarFired);
        }
        var current = now.getTime();
        ['morning', 'evening'].forEach(function (which) {
            if (!adhkarAlert[which] || adhkarFired[which]) return;
            var when = t[which].getTime();
            if (current >= when && current - when < 5 * 60000) {
                adhkarFired[which] = true;
                store('adhkar-fired.v1', adhkarFired);
                var label = which === 'morning' ? 'الصباح' : 'المساء';
                notifyRaw('وقت أذكار ' + label, 'اقرا أذكار ' + label + ' — ' + timeFmt.format(t[which]), 'adhkar-' + which);
                adhkarTab = which;
                renderAdhkar();
                try {
                    var box = $('adhkar-list');
                    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } catch (e) { /* old browser */ }
            }
        });
    }

    /* ---------- سجل التسبيح اليومي ---------- */
    var tasbeehDays = read('tasbeeh-days.v1', {}) || {};

    function tasbeehSum() {
        var s = 0, d = read('tasbeeh-days.v1', {}) || {};
        Object.keys(d).forEach(function (k) { s += Number(d[k]) || 0; });
        return s;
    }

    function logTasbeeh() {
        if (!tasbeehDays || typeof tasbeehDays !== 'object') tasbeehDays = read('tasbeeh-days.v1', {}) || {};
        var key = stampOf(new Date());
        tasbeehDays[key] = (tasbeehDays[key] || 0) + 1;
        var tt0 = Number(read('tasbeeh-total.v1', 0)) || 0;
        if (tt0 < tasbeehSum()) tt0 = tasbeehSum() - 1;
        store('tasbeeh-total.v1', tt0 + 1);
        var keys = Object.keys(tasbeehDays).sort();
        while (keys.length > 40) {
            delete tasbeehDays[keys.shift()];
        }
        store('tasbeeh-days.v1', tasbeehDays);
        renderTasbeehDays();
        try { renderAch(); renderMyDay(); } catch (e) { /* later */ }
    }

    function renderTasbeehDays() {
        var box = $('tasbeeh-days');
        if (!box) return;
        if (!tasbeehDays || typeof tasbeehDays !== 'object') tasbeehDays = read('tasbeeh-days.v1', {}) || {};
        var days = [];
        var i;
        var nowD = new Date();
        var sinceSat = (nowD.getDay() + 1) % 7;
        for (i = 0; i < 7; i++) {
            var d = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() - sinceSat + i);
            var key = stampOf(d);
            days.push({ count: d > nowD ? 0 : (tasbeehDays[key] || 0), label: WEEKDAYS[d.getDay()] });
        }
        var max = 1;
        days.forEach(function (x) { if (x.count > max) max = x.count; });
        box.innerHTML = '';
        days.forEach(function (x) {
            var row = document.createElement('div');
            row.className = 'day-row';

            var name = document.createElement('span');
            name.className = 'day-name';
            name.textContent = x.label;

            var bar = document.createElement('span');
            bar.className = 'day-bar';
            var fill = document.createElement('span');
            fill.style.width = Math.round((x.count / max) * 100) + '%';
            bar.appendChild(fill);

            var num = document.createElement('span');
            num.className = 'day-num';
            num.dir = 'ltr';
            num.textContent = x.count;

            row.appendChild(name);
            row.appendChild(bar);
            row.appendChild(num);
            box.appendChild(row);
        });
    }

    try {
        var mSwitch = $('adhkar-morning');
        var eSwitch = $('adhkar-evening');
        if (mSwitch) mSwitch.addEventListener('click', function () { toggleAdhkar('morning'); });
        if (eSwitch) eSwitch.addEventListener('click', function () { toggleAdhkar('evening'); });
    } catch (e) { /* no switches */ }

    /* ---------- التقويم الهجري ---------- */
    var HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
        'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
    var hijriMonths = read('hijriMonths.v1', {}) || {};
    var cal = { y: null, m: null, days: null };
    var ramadanStart = null;

    function hijriToday() {
        return (state.today && state.today.hp) ? state.today.hp : null;
    }

    function fetchHijriMonth(y, m) {
        var key = y + '-' + m;
        if (hijriMonths[key]) return Promise.resolve(hijriMonths[key]);
        var url = 'https://api.aladhan.com/v1/hToGCalendar/' + m + '/' + y;
        return fetch(url).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (json) {
            var days = (json.data || []).map(function (d) {
                return {
                    hd: Number(d.hijri.day),
                    gd: Number(d.gregorian.day),
                    gm: Number(d.gregorian.month.number),
                    gy: Number(d.gregorian.year)
                };
            });
            hijriMonths[key] = days;
            try { store('hijriMonths.v1', hijriMonths); } catch (e) { /* full */ }
            return days;
        });
    }

    function paintCalendar() {
        var grid = $('cal-grid');
        var title = $('cal-title');
        var note = $('cal-note');
        if (!grid || !title) return;
        if (!cal.days) {
            title.textContent = cal.y ? (HIJRI_MONTHS[cal.m - 1] + ' ' + cal.y) : '';
            grid.innerHTML = '';
            if (note) note.textContent = 'محتاج نت علشان أعرض التقويم.';
            return;
        }
        title.textContent = HIJRI_MONTHS[cal.m - 1] + ' ' + cal.y;
        var tdb = $('cal-today'), thp = hijriToday();
        if (tdb) tdb.hidden = !!(thp && thp.y === cal.y && thp.m === cal.m);
        if (note) note.textContent = 'التقويم من أم القرى عن طريق Aladhan، وبداية الشهر بتتأكد بالرؤية.';

        var today = new Date();
        grid.innerHTML = '';

        var first = cal.days[0];
        if (first) {
            var col = (new Date(first.gy, first.gm - 1, first.gd).getDay() + 1) % 7;
            for (var i = 0; i < col; i++) {
                var pad = document.createElement('span');
                pad.className = 'cal-cell is-empty';
                grid.appendChild(pad);
            }
        }

        cal.days.forEach(function (d) {
            var cell = document.createElement('span');
            cell.className = 'cal-cell';
            var wd = new Date(d.gy, d.gm - 1, d.gd).getDay();
            if (wd === 5) cell.classList.add('is-friday');
            if (d.gd === today.getDate() && d.gm === (today.getMonth() + 1) && d.gy === today.getFullYear()) {
                cell.classList.add('is-today');
            }
            var hd = document.createElement('span');
            hd.className = 'hd';
            hd.textContent = d.hd;
            var gd = document.createElement('span');
            gd.className = 'gd';
            gd.textContent = d.gd;
            cell.appendChild(hd);
            cell.appendChild(gd);
            grid.appendChild(cell);
        });
    }

    function showMonth(y, m) {
        if (m < 1) { m = 12; y -= 1; }
        if (m > 12) { m = 1; y += 1; }
        cal.y = y;
        cal.m = m;
        cal.days = null;
        paintCalendar();
        fetchHijriMonth(y, m).then(function (days) {
            if (cal.y !== y || cal.m !== m) return;
            cal.days = days;
            paintCalendar();
        }).catch(function () {
            if (cal.y === y && cal.m === m) {
                cal.days = null;
                paintCalendar();
            }
        });
    }

    function initCalendar() {
        var hp = hijriToday();
        if (!hp) return;
        if (cal.y === hp.y && cal.m === hp.m && cal.days) return;
        showMonth(hp.y, hp.m);
    }

    /* ---------- رمضان ---------- */
    function ramadanFirstDay(hijriYear) {
        return fetchHijriMonth(hijriYear, 9).then(function (days) {
            if (!days || !days.length) return null;
            var d = days[0];
            return new Date(d.gy, d.gm - 1, d.gd);
        });
    }

    function renderRamadan() {
        var countEl = $('ramadan-count');
        if (!countEl || !state.today) return;
        var now = state.now || new Date();
        var fajr = at(now, state.today.timings.Fajr);
        var maghrib = at(now, state.today.timings.Maghrib);
        var imsak = new Date(fajr.getTime() - 10 * 60000);

        var imsakEl = $('imsak-time');
        var iftarEl = $('iftar-time');
        if (imsakEl) imsakEl.textContent = timeFmt.format(imsak);
        if (iftarEl) iftarEl.textContent = timeFmt.format(maghrib);

        var hp = hijriToday();
        if (hp && hp.m === 9) {
            if (now < imsak) {
                countEl.textContent = 'فاضل ' + countdownText(imsak.getTime() - now.getTime()) + ' على الإمساك';
            } else if (now < maghrib) {
                countEl.textContent = 'فاضل ' + countdownText(maghrib.getTime() - now.getTime()) + ' على الإفطار';
            } else {
                countEl.textContent = 'فطرنا، تقبّل الله. ورمضان كريم';
            }
            return;
        }
        if (ramadanStart) {
            var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            var diff = Math.ceil((ramadanStart.getTime() - midnight.getTime()) / 86400000);
            countEl.textContent = diff > 0 ? ('رمضان فاضل عليه ' + diff + ' يوم') : 'رمضان كريم';
            return;
        }
        countEl.textContent = 'الإمساك والإفطار بيتحسبوا من مواقيت النهاردة';
    }

    function initRamadan() {
        var hp = hijriToday();
        if (!hp || ramadanStart) return;
        var year = hp.m > 9 ? hp.y + 1 : hp.y;
        ramadanFirstDay(year).then(function (d) {
            if (d && d.getTime() < Date.now() - 86400000) return ramadanFirstDay(year + 1);
            return d;
        }).then(function (d) {
            if (d) {
                ramadanStart = d;
                renderRamadan();
            }
        }).catch(function () { /* offline */ });
    }


    /* ---------- سجل الصلاة ---------- */
    var LOG_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    var LOG_NAMES = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
    var plog = read('plog.v1', {}) || {};

    function plogDone(stamp) { return (plog[stamp] || []).length; }

    function renderPlog() {
        var row = $('plog-row');
        if (!row) return;
        var now = new Date();
        var today = stampOf(now);
        var done = plog[today] || [];
        row.innerHTML = '';
        LOG_KEYS.forEach(function (k) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'plog-btn' + (done.indexOf(k) > -1 ? ' on' : '');
            b.setAttribute('aria-pressed', done.indexOf(k) > -1 ? 'true' : 'false');
            b.innerHTML = '<span class="plog-tick" aria-hidden="true">' + (done.indexOf(k) > -1 ? '✓' : '') + '</span><span>' + LOG_NAMES[k] + '</span>';
            b.addEventListener('click', function () {
                var cur = plog[today] || [];
                var i = cur.indexOf(k);
                if (i > -1) cur.splice(i, 1); else cur.push(k);
                plog[today] = cur;
                store('plog.v1', plog);
                renderPlog();
                renderAch();
                renderMyDay();
            });
            row.appendChild(b);
        });
        var n = done.length;
        $('plog-sum').textContent = n === 5 ? 'صليت الخمس النهارده، تقبّل الله' : ('صليت ' + n + ' من 5 النهارده');
        var wk = $('plog-week');
        wk.innerHTML = '';
        var dn = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
        var sinceSat = (now.getDay() + 1) % 7;
        for (var i = 0; i < 7; i++) {
            var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - sinceSat + i);
            var c = d > now ? 0 : plogDone(stampOf(d));
            var cell = document.createElement('span');
            cell.className = 'plog-day' + (c === 5 ? ' full' : (c > 0 ? ' part' : '')) + (d > now ? ' future' : '');
            cell.innerHTML = '<b>' + (d > now ? '·' : c) + '</b><i>' + dn[d.getDay()] + '</i>';
            wk.appendChild(cell);
        }
        var streak = 0;
        for (var s = (n === 5 ? 0 : 1); s < 400; s++) {
            var dd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - s);
            if (plogDone(stampOf(dd)) === 5) streak++; else break;
        }
        $('plog-streak').textContent = streak > 1 ? ('بقالك ' + streak + ' أيام متتالية بالخمس') : (streak === 1 ? 'يوم كامل بالخمس، كمّل' : 'ابدأ سلسلة أيام بالخمس صلوات');
    }


    /* ---------- إنجازاتك ---------- */
    function stampDate(s) { var p = s.split('-'); return new Date(Number(p[2]), Number(p[1]) - 1, Number(p[0])); }

    function renderAch() {
        var el = $('ach-streak');
        if (!el || typeof plog === 'undefined' || !plog) return;
        var now = new Date();
        var today = stampOf(now);
        var s = plogDone(today) === 5 ? 0 : 1, streak = 0;
        for (; s < 400; s++) {
            if (plogDone(stampOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - s))) === 5) streak++; else break;
        }
        var full = Object.keys(plog).filter(function (k) { return plogDone(k) === 5; })
            .map(function (k) { return stampDate(k).getTime(); }).sort(function (a, b) { return a - b; });
        var best = 0, run = 0;
        full.forEach(function (t, i) {
            run = (i > 0 && Math.round((t - full[i - 1]) / 86400000) === 1) ? run + 1 : 1;
            if (run > best) best = run;
        });
        var week = 0, i;
        var sSat = (now.getDay() + 1) % 7;
        for (i = 0; i <= sSat; i++) week += plogDone(stampOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)));
        var total = 0;
        Object.keys(plog).forEach(function (k) { total += plogDone(k); });
        var td = read('tasbeeh-days.v1', {}) || {};
        var tt = Math.max(Number(read('tasbeeh-total.v1', 0)) || 0, tasbeehSum());
        $('ach-streak').textContent = full.length;
        $('ach-best').textContent = best;
        $('ach-week').textContent = week;
        $('ach-total').textContent = total;
        $('ach-tas-today').textContent = td[today] || 0;
        $('ach-tas-total').textContent = tt;
        var w = (typeof wird !== 'undefined') ? wird : null;
        var card = $('ach-wird-card');
        if (card) {
            if (w && w.days) {
                var wk = 0;
                for (i = 0; i <= sSat; i++) wk += Number(w.days[stampOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))]) || 0;
                $('ach-wird').textContent = wk;
                card.hidden = false;
            } else card.hidden = true;
        }
    }


    /* ---------- ورد القرآن (عدّاد صفحات) ---------- */
    var wird = read('wird.v1', null);
    if (!wird || typeof wird !== 'object' || !wird.days) wird = { goal: 5, days: {} };

    function wirdTotal() {
        var t = 0;
        Object.keys(wird.days).forEach(function (k) { t += Number(wird.days[k]) || 0; });
        return t;
    }

    function renderWird() {
        var sum = $('wird-sum');
        if (!sum) return;
        var today = stampOf(new Date());
        var n = Number(wird.days[today]) || 0, g = wird.goal || 5;
        sum.textContent = n >= g ? ('خلّصت ورد النهارده: ' + n + ' صفحة، تقبّل الله') : ('قريت ' + n + ' من ' + g + ' صفحة النهارده');
        $('wird-fill').style.width = Math.min(100, Math.round(n / g * 100)) + '%';
        $('wird-goal').textContent = g;
        var total = wirdTotal();
        var cycle = total % 604, done = Math.floor(total / 604);
        var left = 604 - cycle;
        var days = Math.ceil(left / g);
        var txt = 'قريت ' + cycle + ' من 604 صفحة في الختمة الحالية، فاضل ' + left + ' (حوالي ' + days + ' يوم بهدفك)';
        if (done > 0) txt += '. ختمات اتممتها: ' + done;
        $('wird-khatma').textContent = txt;
        try { renderAch(); renderMyDay(); } catch (e) { /* later */ }
    }

    function wirdAdd(delta) {
        var today = stampOf(new Date());
        var n = Math.max(0, (Number(wird.days[today]) || 0) + delta);
        wird.days[today] = n;
        var keys = Object.keys(wird.days);
        if (n === 0) delete wird.days[today];
        store('wird.v1', wird);
        renderWird();
    }

    try {
        if ($('wird-plus')) {
            $('wird-plus').addEventListener('click', function () { wirdAdd(1); });
            $('wird-minus').addEventListener('click', function () { wirdAdd(-1); });
            $('goal-plus').addEventListener('click', function () { wird.goal = Math.min(100, (wird.goal || 5) + 1); store('wird.v1', wird); renderWird(); });
            $('goal-minus').addEventListener('click', function () { wird.goal = Math.max(1, (wird.goal || 5) - 1); store('wird.v1', wird); renderWird(); });
        }
    } catch (e) { /* no wird */ }


    /* ---------- حديث النهارده ---------- */
    var hadithShift = 0;

    function hadithIndex() {
        var list = window.HADITH || [];
        if (!list.length) return -1;
        var n = new Date();
        var day = Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000);
        return (day + hadithShift) % list.length;
    }

    function renderHadith() {
        var el = $('hadith-text');
        var i = hadithIndex();
        if (!el) return;
        var sec = $('hadith');
        if (i < 0) { if (sec) sec.hidden = true; return; }
        var h = window.HADITH[i];
        el.textContent = h.t;
        $('hadith-src').textContent = 'الأربعين النووية، حديث رقم ' + h.n + ' · ' + h.s;
        var g = $('hadith-grade');
        g.textContent = h.g;
        g.hidden = !h.g;
    }

    function wrapLines(ctx, text, maxW) {
        var words = text.split(' '), lines = [], cur = '';
        words.forEach(function (w) {
            var test = cur ? cur + ' ' + w : w;
            if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test;
        });
        if (cur) lines.push(cur);
        return lines;
    }

    function hadithImage() {
        var h = window.HADITH[hadithIndex()];
        var cs = getComputedStyle(document.documentElement);
        function v(n, d) { var x = cs.getPropertyValue(n).trim(); return x || d; }
        var bg = v('--page-bg', '#08120f'), ink = v('--ink', '#eef4f1'), ink2 = v('--ink-2', '#9db2aa'), acc = v('--accent', '#e8c96f');
        var W = 1080, pad = 90, maxW = W - pad * 2;
        var c = document.createElement('canvas');
        c.width = W; c.height = 1350;
        var ctx = c.getContext('2d');
        ctx.direction = 'rtl'; ctx.textAlign = 'right';
        var size = 54, lines, lh;
        do {
            ctx.font = size + 'px Amiri, serif';
            lines = wrapLines(ctx, h.t, maxW);
            lh = size * 1.85;
            size -= 2;
        } while (lines.length * lh > 820 && size > 30);
        var H = Math.max(1350, 360 + lines.length * lh + 300);
        c.height = H;
        ctx = c.getContext('2d');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = acc; ctx.globalAlpha = 0.5; ctx.lineWidth = 3;
        ctx.strokeRect(36, 36, W - 72, H - 72); ctx.globalAlpha = 1;
        ctx.direction = 'rtl'; ctx.textAlign = 'center';
        ctx.fillStyle = acc; ctx.font = '40px Amiri, serif';
        ctx.fillText('حديث شريف', W / 2, 150);
        ctx.fillRect(W / 2 - 60, 185, 120, 4);
        ctx.textAlign = 'right';
        ctx.fillStyle = ink; ctx.font = (size + 2) + 'px Amiri, serif';
        var y = 290;
        lines.forEach(function (l) { ctx.fillText(l, W - pad, y); y += lh; });
        ctx.textAlign = 'center';
        ctx.fillStyle = acc; ctx.font = '36px Cairo, sans-serif';
        ctx.fillText('الأربعين النووية، حديث رقم ' + h.n, W / 2, y + 40);
        ctx.fillStyle = ink2; ctx.font = '32px Cairo, sans-serif';
        ctx.fillText(h.s + (h.g ? ' · ' + h.g : ''), W / 2, y + 100);
        ctx.fillStyle = ink2; ctx.font = '28px Cairo, sans-serif'; ctx.globalAlpha = 0.8;
        ctx.fillText('made by Ahmed Gamal', W / 2, H - 80); ctx.globalAlpha = 1;
        return c;
    }

    function shareHadith() {
        var btn = $('hadith-share');
        var ready = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('40px Amiri', 'حديث'), document.fonts.load('32px Cairo', 'حديث')]) : Promise.resolve();
        ready.catch(function () {}).then(function () {
            var c = hadithImage();
            c.toBlob(function (blob) {
                if (!blob) return;
                var file;
                try { file = new File([blob], 'hadith.png', { type: 'image/png' }); } catch (e) { file = null; }
                if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                    navigator.share({ files: [file] }).catch(function () {});
                    return;
                }
                var a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = 'hadith.png';
                document.body.appendChild(a);
                a.click();
                setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
                if (btn) { btn.textContent = 'اتحفظت الصورة'; setTimeout(function () { btn.textContent = 'شارك كصورة'; }, 2000); }
            }, 'image/png');
        });
    }

    try {
        if ($('hadith-next')) {
            $('hadith-next').addEventListener('click', function () { hadithShift++; renderHadith(); });
            $('hadith-share').addEventListener('click', shareHadith);
        }
    } catch (e) { /* no hadith */ }



    /* ---------- الضحى وقيام الليل ---------- */
    var qiyamOn = read('qiyam.v1', false) === true;
    var qiyamFired = read('qiyam-fired.v1', '');

    function nightInfo(now) {
        if (!state.today || !state.tomorrow) return null;
        var fajrToday = at(now, state.today.timings.Fajr);
        var m = at(now, state.today.timings.Maghrib);
        var f;
        if (now.getTime() < fajrToday.getTime()) {
            m = new Date(m.getTime() - 86400000);
            f = fajrToday;
        } else {
            f = at(now, state.tomorrow.timings.Fajr);
            f.setDate(f.getDate() + 1);
        }
        var third = new Date(m.getTime() + (f.getTime() - m.getTime()) * 2 / 3);
        return { start: third, end: f, key: stampOf(third) };
    }

    function duhaInfo(now) {
        if (!state.today) return null;
        var sr = at(now, state.today.timings.Sunrise);
        var dh = at(now, state.today.timings.Dhuhr);
        return { start: new Date(sr.getTime() + 15 * 60000), end: new Date(dh.getTime() - 10 * 60000) };
    }

    function syncQiyamNative() {
        try { if (window.AndroidApp && AndroidApp.setQiyam) AndroidApp.setQiyam(qiyamOn); } catch (e) { /* browser */ }
    }

    function renderNight() {
        var sec = $('night-sec');
        if (!sec) return;
        var now = new Date();
        var d = duhaInfo(now), n = nightInfo(now);
        if (!d || !n) return;
        $('duha-time').textContent = 'من ' + timeFmt.format(d.start) + ' لحد ' + timeFmt.format(d.end);
        var inDuha = now >= d.start && now < d.end;
        $('duha-badge').hidden = !inDuha;
        var today = stampOf(now);
        var done = ((dayPlan[today] || []).indexOf('duha') > -1);
        var lb = $('duha-log');
        lb.setAttribute('aria-pressed', done ? 'true' : 'false');
        lb.classList.toggle('on', done);
        lb.textContent = done ? 'صليت الضحى ✓ (دوس تشيلها)' : 'صليت الضحى النهارده';
        $('qiyam-time').textContent = 'آخر ثلث الليل: من ' + timeFmt.format(n.start) + ' لحد الفجر ' + timeFmt.format(n.end);
        $('qiyam-badge').hidden = !(now >= n.start && now < n.end);
        var sw = $('qiyam-switch');
        sw.setAttribute('aria-checked', qiyamOn ? 'true' : 'false');
        sw.classList.toggle('on', qiyamOn);
        var app = !!(window.AndroidApp && AndroidApp.setQiyam);
        $('night-note').textContent = 'الضحى من 15 دقيقة بعد الشروق لحد 10 دقايق قبل الظهر. وآخر ثلث الليل محسوب من المغرب لحد الفجر بنفس مواقيت الهيئة. ' +
            (app ? 'تنبيه قيام الليل بيوصلك كإشعار من التطبيق حتى لو مقفول.' : 'تنبيه قيام الليل هنا بيشتغل والصفحة مفتوحة بس، وفي تطبيق الأندرويد بيشتغل حتى لو مقفول.');
        syncQiyamNative();
    }

    function checkQiyam(now) {
        if (!qiyamOn) return;
        var n = nightInfo(now);
        if (!n || qiyamFired === n.key) return;
        var cur = now.getTime(), when = n.start.getTime();
        if (cur >= when && cur - when < 5 * 60000) {
            qiyamFired = n.key;
            store('qiyam-fired.v1', qiyamFired);
            notifyRaw('وقت قيام الليل', 'بدأ آخر ثلث الليل، وقت الدعاء والاستغفار. ' + timeFmt.format(n.start), 'qiyam');
        }
    }

    try {
        $('qiyam-switch').addEventListener('click', function () {
            qiyamOn = !qiyamOn;
            store('qiyam.v1', qiyamOn);
            if (qiyamOn && typeof Notification !== 'undefined' && Notification.permission === 'default') {
                try { Notification.requestPermission(); } catch (e) { /* ignore */ }
            }
            renderNight();
        });
        $('duha-log').addEventListener('click', function () {
            var t = stampOf(new Date()), cur = dayPlan[t] || [], i = cur.indexOf('duha');
            if (i > -1) cur.splice(i, 1); else cur.push('duha');
            dayPlan[t] = cur;
            store('dayplan.v1', dayPlan);
            renderMyDay();
            renderNight();
        });
    } catch (e) { /* night section missing */ }

    /* ---------- يومك مع الله ---------- */
    var dayPlan = read('dayplan.v1', {}) || {};

    function adhkarComplete(tab) {
        var list = tab === 'morning' ? MORNING : EVENING;
        return list.every(function (d) { return (adhkarDone[tab + '-' + d.id] || 0) >= d.count; });
    }

    function renderMyDay() {
        var ul = $('day-list');
        if (!ul) return;
        var now = new Date(), today = stampOf(now);
        var manual = dayPlan[today] || [];
        var wirdN = (typeof wird !== 'undefined' && wird.days) ? (Number(wird.days[today]) || 0) : 0;
        var wirdG = (typeof wird !== 'undefined' && wird.goal) ? wird.goal : 5;
        var tas = (read('tasbeeh-days.v1', {}) || {})[today] || 0;
        var items = [
            { t: 'الصلوات الخمس', d: plogDone(today) + ' من 5', ok: plogDone(today) === 5, go: 'plog' },
            { t: 'أذكار الصباح', d: '', ok: adhkarComplete('morning'), go: 'adhkar-sec' },
            { t: 'أذكار المساء', d: '', ok: adhkarComplete('evening'), go: 'adhkar-sec' },
            { t: 'ورد القرآن', d: wirdN + ' من ' + wirdG + ' صفحة', ok: wirdN >= wirdG, go: 'wird' },
            { t: 'تسبيح 100 مرة', d: tas + ' من 100', ok: tas >= 100, go: 'tasbeeh-sec' },
            { t: 'صلاة الضحى', id: 'duha' },
            { t: 'السنن الرواتب', id: 'sunan' },
            { t: 'الوتر', id: 'witr' },
            { t: 'صدقة ولو بسيطة', id: 'sadaqa' }
        ];
        if (now.getDay() === 5) items.push({ t: 'سورة الكهف', id: 'kahf' });
        var done = 0;
        ul.innerHTML = '';
        items.forEach(function (it) {
            var ok = it.id ? manual.indexOf(it.id) > -1 : it.ok;
            if (ok) done++;
            var li = document.createElement('li');
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'day-item' + (ok ? ' on' : '');
            b.innerHTML = '<span class="plog-tick" aria-hidden="true">' + (ok ? '✓' : '') + '</span><span class="day-name"></span><span class="day-det"></span>';
            b.children[1].textContent = it.t;
            b.children[2].textContent = ok && it.d ? it.d : (it.d || '');
            if (it.id) {
                b.setAttribute('aria-pressed', ok ? 'true' : 'false');
                b.addEventListener('click', function () {
                    var cur = dayPlan[today] || [], i = cur.indexOf(it.id);
                    if (i > -1) cur.splice(i, 1); else cur.push(it.id);
                    dayPlan[today] = cur;
                    var keys = Object.keys(dayPlan).sort();
                    store('dayplan.v1', dayPlan);
                    renderMyDay();
                });
            } else {
                b.addEventListener('click', function () { goTo(it.go); });
            }
            li.appendChild(b);
            ul.appendChild(li);
        });
        var okNames = [];
        items.forEach(function (it) { if (it.id ? manual.indexOf(it.id) > -1 : it.ok) okNames.push(it.t); });
        try { saveDayLog(today, done, items.length, okNames); renderDayHist(); } catch (e) { /* later */ }
        $('day-sum').textContent = done === items.length ? 'ما شاء الله، كمّلت يومك كله، تقبّل الله' : ('كمّلت ' + done + ' من ' + items.length + ' النهارده');
        $('day-fill').style.width = Math.round(done / items.length * 100) + '%';
    }


    /* ---------- سجل أيام "يومك مع الله" ---------- */
    var dayLog = read('daylog.v1', {}) || {};
    var WD_AR = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

    function saveDayLog(stamp, done, total, names) {
        dayLog[stamp] = { d: done, t: total, i: names };
        store('daylog.v1', dayLog);
    }

    function renderDayHist() {
        var sub = $('dayhist-sub'), list = $('dayhist-list');
        if (!sub || !list) return;
        var keys = Object.keys(dayLog).sort(function (a, b) { return stampDate(b) - stampDate(a); });
        var today = stampOf(new Date());
        var tdy = dayLog[today];
        sub.textContent = tdy ? ('النهارده: ' + tdy.d + ' من ' + tdy.t) : 'لسه محدش علّم النهارده';
        list.innerHTML = '';
        if (!keys.length) { list.textContent = 'مفيش أيام متسجلة لسه.'; return; }
        var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        var groups = [], gmap = {}, full = 0;
        keys.forEach(function (k) {
            var dt = stampDate(k), gk = dt.getFullYear() + '-' + dt.getMonth();
            if (!gmap[gk]) { gmap[gk] = { label: MON[dt.getMonth()] + ' ' + dt.getFullYear(), days: [], full: 0 }; groups.push(gmap[gk]); }
            gmap[gk].days.push(k);
            if (dayLog[k].d === dayLog[k].t) { gmap[gk].full++; full++; }
        });
        groups.forEach(function (g, gi) {
            var wrap = document.createElement('div');
            wrap.className = 'dh-month';
            var head = document.createElement('button');
            head.type = 'button';
            head.className = 'dh-mhead';
            head.setAttribute('aria-expanded', gi === 0 ? 'true' : 'false');
            head.innerHTML = '<span class="dh-mname"></span><span class="dh-mcount"></span><span class="dh-chev" aria-hidden="true">›</span>';
            head.children[0].textContent = g.label;
            head.children[1].textContent = g.full + ' يوم كامل من ' + g.days.length;
            var body = document.createElement('div');
            body.className = 'dh-mbody';
            body.hidden = gi !== 0;
            g.days.forEach(function (k) {
                var r = dayLog[k], dt = stampDate(k);
                var row = document.createElement('div');
                row.className = 'dh-row' + (r.d === r.t ? ' full' : '');
                row.innerHTML = '<div class="dh-top"><b></b><span></span></div><div class="wird-bar"><span></span></div><p class="dh-items"></p>';
                row.querySelector('b').textContent = WD_AR[dt.getDay()] + ' ' + dt.getDate() + (k === today ? ' (النهارده)' : '');
                row.querySelector('.dh-top span').textContent = r.d + ' من ' + r.t;
                row.querySelector('.wird-bar span').style.width = Math.round(r.d / r.t * 100) + '%';
                row.querySelector('.dh-items').textContent = r.i && r.i.length ? r.i.join('، ') : 'لسه ولا حاجة';
                body.appendChild(row);
            });
            head.addEventListener('click', function () {
                var open = body.hidden;
                body.hidden = !open;
                head.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
            wrap.appendChild(head);
            wrap.appendChild(body);
            list.appendChild(wrap);
        });
        var s = document.createElement('p');
        s.className = 'panel-note';
        s.textContent = 'الأيام اللي كمّلت فيها كل البنود: ' + full + ' من ' + keys.length + ' يوم متسجل. السجل بدأ من أول ما فعّلنا "يومك مع الله".';
        list.appendChild(s);
    }

    try {
        if ($('dayhist-btn')) {
            $('dayhist-btn').addEventListener('click', function () {
                var l = $('dayhist-list'), open = l.hidden;
                l.hidden = !open;
                $('dayhist-btn').setAttribute('aria-expanded', open ? 'true' : 'false');
                if (open) renderDayHist();
            });
        }
    } catch (e) { /* no history */ }

    /* ---------- المناسبات الإسلامية ---------- */
    var OCCASIONS = [
        { n: 'رأس السنة الهجرية', m: 1, d: 1 },
        { n: 'يوم عاشوراء', m: 1, d: 10 },
        { n: 'المولد النبوي', m: 3, d: 12 },
        { n: 'ذكرى الإسراء والمعراج', m: 7, d: 27 },
        { n: 'أول رمضان', m: 9, d: 1 },
        { n: 'عيد الفطر', m: 10, d: 1 },
        { n: 'يوم عرفة', m: 12, d: 9 },
        { n: 'عيد الأضحى', m: 12, d: 10 }
    ];
    var HY = 354.367, HM = 29.53;

    function renderOccasions() {
        var list = $('occ-list'), hp = hijriToday();
        if (!list || !hp) return;
        var cur = hp.y * HY + (hp.m - 1) * HM + hp.d;
        var items = OCCASIONS.map(function (o) {
            var diff = Math.round((hp.y * HY + (o.m - 1) * HM + o.d) - cur);
            if (diff < 0) diff += Math.round(HY);
            return { n: o.n, diff: diff };
        }).sort(function (a, b) { return a.diff - b.diff; }).slice(0, 4);
        list.innerHTML = '';
        var gf = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });
        items.forEach(function (it) {
            var li = document.createElement('li');
            var when = it.diff === 0 ? 'النهارده' : (it.diff === 1 ? 'بكرة' : ('كمان ' + it.diff + ' يوم'));
            var dt = new Date(Date.now() + it.diff * 86400000);
            li.innerHTML = '<span class="occ-name"></span><span class="occ-when"></span>';
            li.firstChild.textContent = it.n;
            li.lastChild.textContent = when + ' · ' + gf.format(dt);
            list.appendChild(li);
        });
    }

    /* ---------- الجمعة ---------- */
    function renderFriday() {
        var sec = $('friday');
        if (!sec) return;
        sec.hidden = new Date().getDay() !== 5;
        var ft = $('friday-time');
        if (ft && state.today && state.today.timings && state.today.timings.Dhuhr) {
            ft.textContent = 'صلاة الجمعة بعد أذان الظهر، الساعة ' + timeFmt.format(at(new Date(), state.today.timings.Dhuhr)) + ' تقريبًا في ' + city.name + '.';
        }
    }

    try {
        var prevBtn = $('cal-prev');
        var nextBtn = $('cal-next');
        if (prevBtn) prevBtn.addEventListener('click', function () { showMonth(cal.y || 1448, (cal.m || 1) - 1); });
        if (nextBtn) nextBtn.addEventListener('click', function () { showMonth(cal.y || 1448, (cal.m || 1) + 1); });
    } catch (e) { /* no calendar */ }

    /* ---------- رجوع لشهر النهارده ---------- */
    try {
        var todayBtn = $('cal-today');
        if (todayBtn) todayBtn.addEventListener('click', function () {
            var hp = hijriToday();
            if (hp) showMonth(hp.y, hp.m);
        });
    } catch (e) { /* no calendar */ }

    /* ---------- التبويبات (كل تبويب صفحة لوحده) ---------- */
    var VIEW_IDS = ['home', 'adhkar', 'quran', 'cal', 'ach', 'more'];
    var curView = 'home';
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showView(v, noScroll) {
        if (VIEW_IDS.indexOf(v) < 0) v = 'home';
        curView = v;
        document.documentElement.setAttribute('data-view', v);
        Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (el) {
            if (el === document.documentElement) return;
            el.classList.toggle('view-off', el.getAttribute('data-view') !== v);
        });
        Array.prototype.forEach.call(document.querySelectorAll('#tabbar [data-tab]'), function (t) {
            var on = t.getAttribute('data-tab') === v;
            t.classList.toggle('on', on);
            if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
        });
        try { history.replaceState(null, '', v === 'home' ? location.pathname + location.search : '#' + v); } catch (e) { /* file */ }
        if (!noScroll) window.scrollTo(0, 0);
    }

    function goTo(id) {
        var el = $(id);
        if (!el) return;
        var host = el.closest ? el.closest('[data-view]') : null;
        if (host && host.getAttribute('data-view') !== curView) showView(host.getAttribute('data-view'), true);
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }

    try {
        var tb = $('tabbar');
        document.documentElement.classList.add('has-tabbar');
        if (tb) {
            tb.addEventListener('click', function (e) {
                var t = e.target.closest ? e.target.closest('[data-tab]') : null;
                if (t) showView(t.getAttribute('data-tab'));
            });
        }
        var h0 = String(location.hash || '').replace('#', '');
        showView(VIEW_IDS.indexOf(h0) > -1 ? h0 : 'home', true);
    } catch (e) { /* tabs failed */ }

    try { var qs = $('qshort'); if (qs) qs.addEventListener('click', function () { goTo('qibla'); }); } catch (e) { /* qibla shortcut */ }

    /* ---------- المصحف ---------- */
    var mf = read('mushaf.v1', null);
    if (!mf || typeof mf !== 'object') mf = {};
    if (!mf.page) mf.page = 1;
    if (!mf.size) mf.size = 26;
    if (!mf.logged) mf.logged = {};
    var qLoading = null;

    function loadQuran() {
        if (window.QURAN) return Promise.resolve(window.QURAN);
        if (qLoading) return qLoading;
        qLoading = new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = 'quran.js?v=1';
            s.onload = function () { resolve(window.QURAN); };
            s.onerror = function () { qLoading = null; reject(new Error('quran')); };
            document.head.appendChild(s);
        });
        return qLoading;
    }

    function arNum(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(d); }); }
    function saveMf() { store('mushaf.v1', mf); }

    function pageStart(Q, p) { return Q.p[p - 1]; }

    function suraOfPage(Q, p) {
        var st = pageStart(Q, p);
        return st[0];
    }

    function juzOfPage(Q, p) {
        var st = pageStart(Q, p), j = 1, i;
        for (i = 0; i < Q.j.length; i++) {
            if (Q.j[i][0] < st[0] || (Q.j[i][0] === st[0] && Q.j[i][1] <= st[1])) j = i + 1;
        }
        return j;
    }

    function pageOfAya(Q, s, a) {
        var p = 1, i;
        for (i = 0; i < Q.p.length; i++) {
            if (Q.p[i][0] < s || (Q.p[i][0] === s && Q.p[i][1] <= a)) p = i + 1; else break;
        }
        return p;
    }

    function renderMushafPage(Q) {
        var p = Math.min(604, Math.max(1, mf.page));
        mf.page = p;
        var st = pageStart(Q, p);
        var en = p < 604 ? Q.p[p] : [115, 1];
        var box = $('mf-page');
        box.innerHTML = '';
        box.style.fontSize = mf.size + 'px';
        var s = st[0], a = st[1];
        var wrap = null;
        function flow() {
            if (!wrap) { wrap = document.createElement('p'); wrap.className = 'mf-text'; box.appendChild(wrap); }
            return wrap;
        }
        while (s < 115 && !(s === en[0] && a >= en[1]) && !(s > en[0])) {
            var ayas = Q.a[s - 1];
            if (a > ayas.length) { s++; a = 1; continue; }
            if (a === 1) {
                wrap = null;
                var banner = document.createElement('div');
                banner.className = 'mf-sura-banner';
                banner.textContent = 'سورة ' + Q.n[s - 1];
                box.appendChild(banner);
                if (s !== 1 && s !== 9) {
                    var bs = document.createElement('div');
                    bs.className = 'mf-bsm';
                    bs.textContent = Q.b;
                    box.appendChild(bs);
                }
            }
            var t = ayas[a - 1];
            if (a === 1 && s !== 1 && s !== 9) t = t.split(' ').slice(4).join(' ');
            var span = document.createElement('span');
            span.className = 'mf-aya';
            span.textContent = t + ' ';
            var mark = document.createElement('span');
            mark.className = 'mf-end';
            mark.textContent = '﴿' + arNum(a) + '﴾ ';
            var w = flow();
            w.appendChild(span);
            w.appendChild(mark);
            a++;
        }
        var firstS = st[0];
        $('mf-sura').textContent = 'سورة ' + Q.n[firstS - 1];
        $('mf-meta').textContent = 'جزء ' + arNum(juzOfPage(Q, p)) + ' · صفحة ' + arNum(p);
        $('mf-goto').value = p;
        $('mf-prev').disabled = p <= 1;
        $('mf-next').disabled = p >= 604;
        var logged = (mf.logged[stampOf(new Date())] || []).indexOf(p) > -1;
        var wb = $('mf-wird');
        wb.textContent = logged ? 'اتسجلت في وردك ✓' : 'سجّلت الصفحة في وردي';
        wb.classList.toggle('on', logged);
        $('mf-body').scrollTop = 0;
        saveMf();
        renderMfLast();
    }

    function renderMfLast() {
        var el = $('mf-last');
        if (!el) return;
        if (!window.QURAN) {
            el.textContent = mf.page > 1 ? ('وقفت عند صفحة ' + mf.page + ' من 604') : 'ابدأ من أول المصحف، أو من فهرس السور.';
            return;
        }
        var Q = window.QURAN;
        el.textContent = 'وقفت عند صفحة ' + mf.page + ' (سورة ' + Q.n[suraOfPage(Q, mf.page) - 1] + '، جزء ' + juzOfPage(Q, mf.page) + ')';
    }

    function openMushaf(sheet) {
        var m = $('mushaf');
        m.hidden = false;
        document.documentElement.classList.add('mf-open');
        $('mf-page').textContent = 'جاري التحميل...';
        loadQuran().then(function (Q) {
            renderMushafPage(Q);
            if (sheet) openSheet();
        }).catch(function () {
            $('mf-page').textContent = 'مقدرتش أحمّل المصحف. اتأكد من النت وجرّب تاني.';
        });
    }

    function closeMushaf() {
        $('mushaf').hidden = true;
        document.documentElement.classList.remove('mf-open');
        closeSheet();
        try { renderMfLast(); } catch (e) { /* */ }
    }

    function goPage(p) {
        if (!window.QURAN) return;
        mf.page = Math.min(604, Math.max(1, Number(p) || 1));
        renderMushafPage(window.QURAN);
    }

    var sheetTab = 'sura';
    function openSheet() { $('mf-sheet').hidden = false; renderSheet(); }
    function closeSheet() { var s = $('mf-sheet'); if (s) s.hidden = true; }

    function renderSheet() {
        var Q = window.QURAN, list = $('mf-list');
        if (!Q || !list) return;
        list.innerHTML = '';
        Array.prototype.forEach.call(document.querySelectorAll('#mf-tabs .tab'), function (t) {
            t.classList.toggle('active', t.getAttribute('data-t') === sheetTab);
        });
        var n = sheetTab === 'sura' ? 114 : 30, i;
        for (i = 1; i <= n; i++) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'mf-item';
            var pg = sheetTab === 'sura' ? pageOfAya(Q, i, 1) : pageOfAya(Q, Q.j[i - 1][0], Q.j[i - 1][1]);
            var label = sheetTab === 'sura' ? Q.n[i - 1] : ('الجزء ' + arNum(i));
            b.innerHTML = '<span class="mf-no"></span><span class="mf-nm"></span><span class="mf-pgn"></span>';
            b.children[0].textContent = arNum(i);
            b.children[1].textContent = sheetTab === 'sura' ? 'سورة ' + label : label;
            b.children[2].textContent = 'ص ' + arNum(pg);
            b.setAttribute('data-p', pg);
            list.appendChild(b);
        }
    }

    try {
        if ($('mushaf')) {
            $('mushaf-open').addEventListener('click', function () { openMushaf(false); });
            $('mushaf-index').addEventListener('click', function () { openMushaf(true); });
            $('mf-close').addEventListener('click', closeMushaf);
            $('mf-menu').addEventListener('click', openSheet);
            $('mf-sheet-close').addEventListener('click', closeSheet);
            $('mf-prev').addEventListener('click', function () { goPage(mf.page - 1); });
            $('mf-next').addEventListener('click', function () { goPage(mf.page + 1); });
            $('mf-goto').addEventListener('change', function () { goPage($('mf-goto').value); });
            $('mf-plus').addEventListener('click', function () { mf.size = Math.min(40, mf.size + 2); if (window.QURAN) renderMushafPage(window.QURAN); });
            $('mf-minus').addEventListener('click', function () { mf.size = Math.max(18, mf.size - 2); if (window.QURAN) renderMushafPage(window.QURAN); });
            $('mf-tabs').addEventListener('click', function (e) {
                var t = e.target.closest ? e.target.closest('[data-t]') : null;
                if (!t) return;
                sheetTab = t.getAttribute('data-t');
                renderSheet();
            });
            $('mf-list').addEventListener('click', function (e) {
                var b = e.target.closest ? e.target.closest('[data-p]') : null;
                if (!b) return;
                closeSheet();
                goPage(b.getAttribute('data-p'));
            });
            $('mf-wird').addEventListener('click', function () {
                var today = stampOf(new Date());
                var cur = mf.logged[today] || [];
                var i = cur.indexOf(mf.page);
                if (i > -1) { cur.splice(i, 1); wirdAdd(-1); } else { cur.push(mf.page); wirdAdd(1); }
                mf.logged[today] = cur;
                var ks = Object.keys(mf.logged).sort();
                while (ks.length > 14) delete mf.logged[ks.shift()];
                saveMf();
                if (window.QURAN) renderMushafPage(window.QURAN);
            });
            var tx = null;
            $('mf-body').addEventListener('touchstart', function (e) { tx = e.touches && e.touches[0] ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
            $('mf-body').addEventListener('touchend', function (e) {
                if (!tx || !e.changedTouches || !e.changedTouches[0]) return;
                var dx = e.changedTouches[0].clientX - tx[0], dy = e.changedTouches[0].clientY - tx[1];
                tx = null;
                if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) goPage(mf.page + (dx > 0 ? 1 : -1));
            }, { passive: true });
            document.addEventListener('keydown', function (e) {
                if ($('mushaf').hidden) return;
                if (e.key === 'Escape') closeMushaf();
                else if (e.key === 'ArrowLeft') goPage(mf.page + 1);
                else if (e.key === 'ArrowRight') goPage(mf.page - 1);
            });
            renderMfLast();
        }
    } catch (e) { /* no mushaf */ }

    /* ---------- ظهور ناعم للأقسام ---------- */
    try {
        var blocks = Array.prototype.slice.call(document.querySelectorAll('.block'));
        if ('IntersectionObserver' in window && blocks.length) {
            document.documentElement.classList.add('js-reveal');
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) {
                    if (en.isIntersecting) {
                        en.target.classList.add('is-in');
                        io.unobserve(en.target);
                    }
                });
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
            blocks.forEach(function (b) { io.observe(b); });
        }
    } catch (e) { /* keep everything visible */ }

    if ('serviceWorker' in navigator) {
        var hadCtl = !!navigator.serviceWorker.controller, reloading = false;
        navigator.serviceWorker.addEventListener('controllerchange', function () {
            if (!hadCtl) { hadCtl = true; return; }
            var go = function () {
                if (reloading) return;
                if (window.__azanBusy && window.__azanBusy()) { setTimeout(go, 20000); return; }
                reloading = true; location.reload();
            };
            go();
        });
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
                var chk = function () { try { reg.update(); } catch (e) { /* ignore */ } };
                chk();
                document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') chk(); });
                setInterval(chk, 30 * 60000);
            }).catch(function () {});
        });
    }

    /* التطبيق بيستخدم دي علشان يعيد التحميل لو المدينة اتغيرت. */
    window.__azanReload = load;
})();
