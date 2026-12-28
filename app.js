/* مواقيت الصلاة في مصر — standalone app */
window.__APPV = 150;
(function () {
    'use strict';

    var IN_APP = !!window.AndroidApp;
    if (IN_APP) document.documentElement.classList.add('in-app');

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
            label: 'الشرقية',
            cities: [
                { name: 'الزقازيق', lat: 30.5877, lng: 31.502 },
                { name: 'بلبيس', lat: 30.4188, lng: 31.5646 },
                { name: 'العاشر من رمضان', lat: 30.2975, lng: 31.7465 },
                { name: 'أبو كبير', lat: 30.7252, lng: 31.6709 },
                { name: 'فاقوس', lat: 30.7264, lng: 31.7984 },
                { name: 'منيا القمح', lat: 30.5119, lng: 31.3465 },
                { name: 'الحسينية', lat: 30.899, lng: 31.8983 },
                { name: 'ههيا', lat: 30.6692, lng: 31.5934 },
                { name: 'ديرب نجم', lat: 30.7514, lng: 31.4585 }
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
                { name: 'بسيون', lat: 30.942, lng: 30.8115 },
                { name: 'قطور', lat: 30.9779, lng: 30.9551 },
                { name: 'السنطة', lat: 30.729, lng: 31.1191 }
            ]
        },
        {
            label: 'كفر الشيخ',
            cities: [
                { name: 'كفر الشيخ', lat: 31.1089, lng: 30.9427 },
                { name: 'دسوق', lat: 31.1282, lng: 30.6462 },
                { name: 'فوه', lat: 31.2033, lng: 30.5504 },
                { name: 'مطوبس', lat: 31.2917, lng: 30.5222 },
                { name: 'بلطيم', lat: 31.5992, lng: 31.0917 },
                { name: 'سيدي سالم', lat: 31.2719, lng: 30.7872 },
                { name: 'الحامول', lat: 31.3305, lng: 31.1749 }
            ]
        },
        {
            label: 'البحيرة',
            cities: [
                { name: 'دمنهور', lat: 31.0375, lng: 30.4711 },
                { name: 'كفر الدوار', lat: 31.133, lng: 30.129 },
                { name: 'رشيد', lat: 31.4044, lng: 30.4164 },
                { name: 'إدكو', lat: 31.3, lng: 30.3 },
                { name: 'أبو حمص', lat: 31.1006, lng: 30.3128 },
                { name: 'كوم حمادة', lat: 30.7589, lng: 30.7003 },
                { name: 'إيتاي البارود', lat: 30.887, lng: 30.6647 }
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
                { name: 'مدينة السادات', lat: 30.3653, lng: 30.5076 },
                { name: 'الشهداء', lat: 30.5976, lng: 30.8953 },
                { name: 'بركة السبع', lat: 30.6364, lng: 31.0802 }
            ]
        },
        {
            label: 'القاهرة',
            cities: [
                { name: 'القاهرة', lat: 30.0444, lng: 31.2357 },
                { name: 'القاهرة الجديدة', lat: 30.0278, lng: 31.4757 },
                { name: 'حلوان', lat: 29.85, lng: 31.3333 },
                { name: 'مدينة نصر', lat: 30.0521, lng: 31.3422 },
                { name: '15 مايو', lat: 29.8655, lng: 31.3534 }
            ]
        },
        {
            label: 'الجيزة',
            cities: [
                { name: 'الجيزة', lat: 30.0131, lng: 31.2089 },
                { name: '6 أكتوبر', lat: 29.9723, lng: 30.9409 },
                { name: 'الشيخ زايد', lat: 30.0483, lng: 30.9832 },
                { name: 'الحوامدية', lat: 29.8929, lng: 31.2672 },
                { name: 'العياط', lat: 29.6196, lng: 31.2581 },
                { name: 'أوسيم', lat: 30.1253, lng: 31.134 }
            ]
        },
        {
            label: 'القليوبية',
            cities: [
                { name: 'شبرا الخيمة', lat: 30.1286, lng: 31.2422 },
                { name: 'بنها', lat: 30.4625, lng: 31.1841 },
                { name: 'القناطر الخيرية', lat: 30.1946, lng: 31.1314 },
                { name: 'الخانكة', lat: 30.213, lng: 31.3579 },
                { name: 'قليوب', lat: 30.1789, lng: 31.2064 },
                { name: 'الخصوص', lat: 30.1597, lng: 31.3142 }
            ]
        },
        {
            label: 'دمياط',
            cities: [
                { name: 'دمياط', lat: 31.4165, lng: 31.8133 },
                { name: 'رأس البر', lat: 31.5001, lng: 31.8262 },
                { name: 'فارسكور', lat: 31.3355, lng: 31.7204 }
            ]
        },
        {
            label: 'الإسكندرية',
            cities: [
                { name: 'الإسكندرية', lat: 31.2001, lng: 29.9187 },
                { name: 'برج العرب', lat: 30.8981, lng: 29.5424 }
            ]
        },
        {
            label: 'مطروح',
            cities: [
                { name: 'العلمين', lat: 30.8339, lng: 28.9493 },
                { name: 'مرسى مطروح', lat: 31.3525, lng: 27.2373 },
                { name: 'سيوة', lat: 29.2035, lng: 25.5192 },
                { name: 'الحمام', lat: 30.825, lng: 29.3492 },
                { name: 'الضبعة', lat: 31.0482, lng: 28.4958 },
                { name: 'السلوم', lat: 31.5516, lng: 25.1542 }
            ]
        },
        {
            label: 'بورسعيد',
            cities: [
                { name: 'بورسعيد', lat: 31.2653, lng: 32.3019 }
            ]
        },
        {
            label: 'الإسماعيلية',
            cities: [
                { name: 'الإسماعيلية', lat: 30.5965, lng: 32.2715 },
                { name: 'التل الكبير', lat: 30.5547, lng: 31.7821 },
                { name: 'القنطرة غرب', lat: 30.8551, lng: 32.3096 },
                { name: 'فايد', lat: 30.3285, lng: 32.3008 },
                { name: 'أبو صوير', lat: 30.58, lng: 32.12 },
                { name: 'القصاصين', lat: 30.5348, lng: 31.8694 }
            ]
        },
        {
            label: 'السويس',
            cities: [
                { name: 'السويس', lat: 29.9668, lng: 32.5498 }
            ]
        },
        {
            label: 'شمال سيناء',
            cities: [
                { name: 'العريش', lat: 31.1316, lng: 33.7984 },
                { name: 'بئر العبد', lat: 31.0181, lng: 33.0117 }
            ]
        },
        {
            label: 'جنوب سيناء',
            cities: [
                { name: 'الطور', lat: 28.2417, lng: 33.6236 },
                { name: 'شرم الشيخ', lat: 27.9158, lng: 34.3299 },
                { name: 'دهب', lat: 28.4964, lng: 34.5146 },
                { name: 'نويبع', lat: 29.035, lng: 34.6617 },
                { name: 'سانت كاترين', lat: 28.5675, lng: 33.9536 },
                { name: 'طابا', lat: 29.4928, lng: 34.8924 }
            ]
        },
        {
            label: 'الفيوم',
            cities: [
                { name: 'الفيوم', lat: 29.3084, lng: 30.8428 },
                { name: 'إطسا', lat: 29.2405, lng: 30.8002 },
                { name: 'سنورس', lat: 29.4137, lng: 30.868 }
            ]
        },
        {
            label: 'بني سويف',
            cities: [
                { name: 'بني سويف', lat: 29.0661, lng: 31.0994 },
                { name: 'الواسطى', lat: 29.3833, lng: 31.2 },
                { name: 'ببا', lat: 28.9214, lng: 30.9854 }
            ]
        },
        {
            label: 'المنيا',
            cities: [
                { name: 'المنيا', lat: 28.1099, lng: 30.7503 },
                { name: 'ملوي', lat: 27.7319, lng: 30.8411 },
                { name: 'مغاغة', lat: 28.6462, lng: 30.8408 },
                { name: 'العدوة', lat: 28.6929, lng: 30.774 },
                { name: 'سمالوط', lat: 28.311, lng: 30.7104 },
                { name: 'أبو قرقاص', lat: 27.9306, lng: 30.8377 }
            ]
        },
        {
            label: 'أسيوط',
            cities: [
                { name: 'أسيوط', lat: 27.1809, lng: 31.1837 },
                { name: 'ديروط', lat: 27.5586, lng: 30.8078 },
                { name: 'منفلوط', lat: 27.3114, lng: 30.9722 },
                { name: 'أبنوب', lat: 27.2692, lng: 31.1517 }
            ]
        },
        {
            label: 'سوهاج',
            cities: [
                { name: 'سوهاج', lat: 26.5569, lng: 31.6948 },
                { name: 'جرجا', lat: 26.3374, lng: 31.8912 },
                { name: 'طهطا', lat: 26.7676, lng: 31.4956 },
                { name: 'أخميم', lat: 26.5627, lng: 31.7434 },
                { name: 'المراغة', lat: 26.7, lng: 31.6 },
                { name: 'دار السلام', lat: 26.2795, lng: 32.0586 }
            ]
        },
        {
            label: 'قنا',
            cities: [
                { name: 'قنا', lat: 26.1642, lng: 32.7267 },
                { name: 'نجع حمادي', lat: 26.049, lng: 32.2416 },
                { name: 'دشنا', lat: 26.1191, lng: 32.4631 },
                { name: 'قوص', lat: 25.9157, lng: 32.763 }
            ]
        },
        {
            label: 'الأقصر',
            cities: [
                { name: 'الأقصر', lat: 25.6872, lng: 32.6396 },
                { name: 'إسنا', lat: 25.2937, lng: 32.5532 },
                { name: 'أرمنت', lat: 25.6023, lng: 32.4721 }
            ]
        },
        {
            label: 'أسوان',
            cities: [
                { name: 'أسوان', lat: 24.0889, lng: 32.8998 },
                { name: 'أبو سمبل', lat: 22.3371, lng: 31.6258 },
                { name: 'كوم أمبو', lat: 24.4521, lng: 32.9284 },
                { name: 'إدفو', lat: 24.9803, lng: 32.8747 }
            ]
        },
        {
            label: 'البحر الأحمر',
            cities: [
                { name: 'الغردقة', lat: 27.2579, lng: 33.8116 },
                { name: 'سفاجا', lat: 26.7633, lng: 33.9384 },
                { name: 'مرسى علم', lat: 25.07, lng: 34.8938 },
                { name: 'القصير', lat: 26.1048, lng: 34.2798 },
                { name: 'رأس غارب', lat: 28.3594, lng: 33.0778 }
            ]
        },
        {
            label: 'الوادي الجديد',
            cities: [
                { name: 'الخارجة', lat: 25.4419, lng: 30.5581 },
                { name: 'الداخلة', lat: 25.4977, lng: 29.0223 },
                { name: 'الفرافرة', lat: 27.0642, lng: 27.9684 },
                { name: 'باريس', lat: 24.6737, lng: 30.6051 }
            ]
        }
    ];

    var CITIES = [];
    CITY_GROUPS.forEach(function (g) {
        g.cities.forEach(function (c) { c.gov = g.label; CITIES.push(c); });
    });

    /* ---------- إزاحة دقائق لمدن معينة ----------
       بعض الجوامع بتأذن بعد الوقت المحسوب بكام دقيقة (احتياط أو عُرف البلد).
       المفتاح: 'المحافظة|المدينة'. القيمة: دقائق تتضاف على الصلوات الخمس بس
       (الشروق مش أذان، فمش بيتأثر).
       المطرية الدقهلية +٤: جامع البلد بيأذن بعد الحساب بـ٤ دقايق.
       عشان تضيف مدينة: سطر واحد هنا وخلاص — مفيش أي مكان تاني بيتغير. */
    var CITY_SHIFT = { 'الدقهلية|المطرية': 4 };
    function shiftOf(c) { return (c && CITY_SHIFT[c.gov + '|' + c.name]) || 0; }
    function addMins(hhmm, m) {
        if (!m) return hhmm;
        var str = String(hhmm), p = str.split(':');
        var t = (Number(p[0]) * 60 + Number(p[1]) + m + 1440) % 1440;
        return pad(Math.floor(t / 60)) + ':' + pad(t % 60) + str.slice(5);
    }
    function shiftDay(d, m) {
        if (!d || !m) return d;
        var o = { timings: {}, hijri: d.hijri, hp: d.hp };
        for (var k in d.timings) o.timings[k] = d.timings[k];
        ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].forEach(function (k) {
            if (o.timings[k]) o.timings[k] = addMins(o.timings[k], m);
        });
        return o;
    }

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
        cityName: window.__CITY || read('city.v1', 'الجيزة'),
        today: null,
        tomorrow: null,
        alertOn: (function () { var v = read('alert.v1', null); return v === null ? true : v === true; })(),
        fastOn: read('fast.v1', false) === true,
        fastFired: read('fastFired.v1', '') || '',
        sound: 'idle',
        notifPerm: (typeof Notification !== 'undefined' && Notification.permission) || 'unsupported',
        fired: null,
        now: new Date()
    };

    /* في التطبيق: أول تشغيل من غير مدينة محفوظة = المستخدم يختار مدينته الأول، مفيش مدينة افتراضية. */
    var needCity = !!(window.AndroidApp && window.AndroidApp.setTimes && read('city.v1', null) === null && !window.__CITY);
    var city = CITIES.filter(function (c) { return c.name === state.cityName; })[0] || CITIES.filter(function (c) { return c.name === 'الجيزة'; })[0] || CITIES[0];
    /* الدولة: مصر هي الأساس. السعودية بتتفتح بس لو المستخدم اختارها (مش في تطبيق الأندرويد دلوقتي). */
    var SA_V = 2, SA_OFF = 180, COUNTRY = 'EG';
    var OFFC = {
        SA: { dir: 'sa', off: 180, key: 'city.sa.v1', title: 'مواقيت الصلاة في السعودية', note: 'المواقيت حسب تقويم أم القرى (الجهة الرسمية في السعودية)' },
        JO: { dir: 'jo', off: 180, key: 'city.jo.v1', title: 'مواقيت الصلاة في الأردن', note: 'المواقيت حسب وزارة الأوقاف الأردنية (التقويم السنوي الرسمي 2026)' },
        AE: { dir: 'ae', off: 240, key: 'city.ae.v1', title: 'مواقيت الصلاة في الإمارات', note: 'محسوبة حسب طريقة الهيئات الإماراتية (الفجر والعشاء 18.2°) (مش جدول رسمي)' },
        DZ: { dir: 'dz', off: 60, key: 'city.dz.v1', title: 'مواقيت الصلاة في الجزائر', note: 'محسوبة حسب طريقة وزارة الشؤون الدينية الجزائرية (الفجر 18° والعشاء 17°) (مش جدول رسمي)' },
        SY: { dir: 'sy', off: 180, key: 'city.sy.v1', title: 'مواقيت الصلاة في سوريا', note: 'المواقيت حسب وزارة الأوقاف السورية (الجداول المنشورة في تطبيق مسجدك)' }
    };
    if (!window.__CITY && !IN_APP && OFFC[read('country.v1', 'EG')]) {
        var savedOff = read(OFFC[read('country.v1', 'EG')].key, null);
        if (savedOff && savedOff.id && savedOff.lat && savedOff.cc === read('country.v1', 'EG')) { city = savedOff; COUNTRY = savedOff.cc; }
    }
    function ckey() { return city.cc ? city.cc + ':' + city.name : city.name; }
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
        COUNTRY = 'EG'; store('country.v1', 'EG'); applyCountryUI();
        needCity = false;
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
    applyCountryUI();

    var pickerCountry = 'EG', offIdx = {}, offGroups = {};
    function loadSaIndex(cc) {
        cc = cc || pickerCountry;
        if (offIdx[cc]) return offIdx[cc];
        offIdx[cc] = fetch(OFFC[cc].dir + '/cities.json?v=' + SA_V).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) {
            offGroups[cc] = j.regions.map(function (r) {
                return { label: r.n, cities: r.cities.map(function (c) { return { id: c.id, g: c.g || c.id, name: c.n, lat: c.la, lng: c.lo, cc: cc, tz: OFFC[cc].off }; }) };
            }).sort(function (a, b) { return cityKey(a.label).localeCompare(cityKey(b.label), 'ar'); });
            return offGroups[cc];
        }).catch(function (e) { delete offIdx[cc]; throw e; });
        return offIdx[cc];
    }
    function chooseSA(c) {
        city = c; COUNTRY = c.cc;
        store('country.v1', c.cc); store(OFFC[c.cc].key, c);
        needCity = false;
        state.today = null; state.tomorrow = null;
        applyCountryUI(); paintCityBtn();
        load(); renderQibla();
    }
    function applyCountryUI() {
        var hn = document.querySelector('.hero-note'), h1 = document.querySelector('header h1');
        var sa = !!OFFC[COUNTRY];
        if (hn) {
            var base = sa ? OFFC[COUNTRY].note : 'المواقيت حسب الهيئة المصرية العامة للمساحة';
            if (sa && -new Date().getTimezoneOffset() !== OFFC[COUNTRY].off) base += '، ومعروضة بتوقيت جهازك';
            hn.textContent = base;
        }
        if (h1) h1.textContent = sa ? OFFC[COUNTRY].title : 'مواقيت الصلاة في مصر';
        document.documentElement.setAttribute('data-cc', COUNTRY);
        try { if (COUNTRY === 'SY' && typeof curView !== 'undefined' && curView === 'cal') showView('home'); } catch (e) { /* ignore */ }
        try { if (window.__pushCountry) window.__pushCountry(); } catch (e) { /* ignore */ }
    }
    function normAr(s) {
        return String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();
    }
    function cityBtn(c) {
                var b = document.createElement('button');
                b.type = 'button';
                b.className = 'cps-c' + ((pickerCountry === COUNTRY && (pickerCountry !== 'EG' ? c.id === city.id : c.name === city.name)) ? ' sel' : '');
                b.textContent = c.name;
                b.addEventListener('click', function () {
                    if (pickerCountry !== 'EG') { chooseSA(c); closeCityList(); return; }
                    citySelect.value = c.name;
                    citySelect.dispatchEvent(new Event('change', { bubbles: true }));
                    closeCityList();
                });
        return b;
    }
    function buildCityList(openLabel) {
        cpsList.innerHTML = '';
        var tabs = $('cps-ctry');
        if (tabs) {
            tabs.hidden = IN_APP || !!window.__CITY;
            Array.prototype.forEach.call(tabs.querySelectorAll('.cps-cmenu button'), function (b) {
                var on = b.getAttribute('data-c') === pickerCountry;
                b.classList.toggle('on', on);
                if (on && $('cps-cn')) $('cps-cn').textContent = b.textContent;
            });
        }
        if (pickerCountry !== 'EG' && !offGroups[pickerCountry]) {
            cpsList.textContent = 'جاري تحميل المدن…';
            var pc0 = pickerCountry;
            loadSaIndex(pc0).then(function () { if (pickerCountry === pc0 && !cpsEl.hidden) buildCityList(groupOfCity(city.name)); }, function () {
                cpsList.textContent = 'مش قادر أحمّل المدن. اتأكد من النت وجرب تاني.';
            });
            return;
        }
        var qEl = $('cps-q'), qn = qEl ? normAr(qEl.value) : '';
        if (qn) {
            var hits = [];
            (pickerCountry !== 'EG' ? offGroups[pickerCountry] : sortedGroups).forEach(function (g) {
                g.cities.forEach(function (c) { if (normAr(c.name).indexOf(qn) !== -1) hits.push(c); });
            });
            if (!hits.length) { var em = document.createElement('div'); em.className = 'cps-empty'; em.textContent = 'مفيش مدينة بالاسم ده'; cpsList.appendChild(em); return; }
            var flat = document.createElement('div');
            flat.className = 'cps-flat';
            hits.forEach(function (c) { flat.appendChild(cityBtn(c)); });
            cpsList.appendChild(flat);
            return;
        }
        (pickerCountry !== 'EG' ? offGroups[pickerCountry] : sortedGroups).forEach(function (g) {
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
            (pickerCountry !== 'EG' ? g.cities : g.cities.slice().sort(function (x, y) {
                return cityKey(x.name).localeCompare(cityKey(y.name), 'ar');
            })).forEach(function (c) {
                body.appendChild(cityBtn(c));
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
        if (pickerCountry !== 'EG') {
            var sg = offGroups[pickerCountry];
            for (var q = 0; sg && q < sg.length; q++) {
                for (var w = 0; w < sg[q].cities.length; w++) if (sg[q].cities[w].id === city.id) return sg[q].label;
            }
            return '';
        }
        for (var k = 0; k < CITY_GROUPS.length; k++) {
            for (var m = 0; m < CITY_GROUPS[k].cities.length; m++) {
                if (CITY_GROUPS[k].cities[m].name === name) return CITY_GROUPS[k].label;
            }
        }
        return '';
    }

    function openCityList() {
        pickerCountry = COUNTRY;
        if ($('cps-q')) $('cps-q').value = '';
        if ($('cps-cmenu')) { $('cps-cmenu').hidden = true; $('cps-cbtn').setAttribute('aria-expanded', 'false'); }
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
        var cBtn = $('cps-cbtn'), cMenu = $('cps-cmenu'), qIn = $('cps-q');
        function menuToggle(show) { cMenu.hidden = !show; cBtn.setAttribute('aria-expanded', show ? 'true' : 'false'); }
        cBtn.addEventListener('click', function () { menuToggle(cMenu.hidden); });
        Array.prototype.forEach.call(cMenu.querySelectorAll('button'), function (b) {
            b.addEventListener('click', function () {
                pickerCountry = b.getAttribute('data-c');
                menuToggle(false);
                qIn.value = '';
                buildCityList(groupOfCity(city.name));
            });
        });
        qIn.addEventListener('input', function () { buildCityList(groupOfCity(city.name)); });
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

    /* ---------- السعودية: مواقيت تقويم أم القرى الرسمية من ملفات ثابتة (sa/) ---------- */
    var saYears = {}, saHij = {};
    function saYear(c, y) {
        var k = c.cc + '-' + (c.g || c.id) + '-' + y;
        if (!saYears[k]) {
            saYears[k] = fetch(OFFC[c.cc].dir + '/t-' + (c.g || c.id) + '-' + y + '.json?v=' + SA_V).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            }).then(function (j) { return j.t; }).catch(function (e) { delete saYears[k]; throw e; });
        }
        return saYears[k];
    }
    function saHijriTable(cc) {
        cc = cc || COUNTRY;
        if (!saHij[cc]) {
            saHij[cc] = fetch(OFFC[cc].dir + '/hijri.json?v=' + SA_V).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            }).then(function (j) { return j.m; }).catch(function (e) { delete saHij[cc]; throw e; });
        }
        return saHij[cc];
    }
    function isoOf(u) { return u.getUTCFullYear() + '-' + pad(u.getUTCMonth() + 1) + '-' + pad(u.getUTCDate()); }
    function saHijriOf(tab, u) {
        var iso = isoOf(u), best = -1;
        for (var i = 0; i < tab.length; i++) { if (tab[i][0] <= iso) best = i; else break; }
        if (best < 0 || best === tab.length - 1) return null;
        var st = tab[best][0].split('-');
        var days = Math.round((u.getTime() - Date.UTC(+st[0], +st[1] - 1, +st[2])) / 864e5);
        return { d: days + 1, m: tab[best][2], y: tab[best][1] };
    }
    var saWk = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', timeZone: 'UTC' });
    function saDay(c, day) {
        var D = { y: day.getFullYear(), m: day.getMonth(), d: day.getDate() };
        var cands = [-1, 0, 1].map(function (o) { return new Date(Date.UTC(D.y, D.m, D.d + o)); });
        var years = {};
        cands.forEach(function (u) { years[u.getUTCFullYear()] = 1; });
        var ys = Object.keys(years);
        return Promise.all([Promise.all(ys.map(function (y) { return saYear(c, +y); })), c.cc === 'SY' ? Promise.resolve(null) : saHijriTable(c.cc)]).then(function (r) {
            var rows = {};
            ys.forEach(function (y, i) { rows[y] = r[0][i]; });
            var tab = r[1];
            var KEYS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
            var out = {}, dhuhrCity = cands[1];
            KEYS.forEach(function (k, i) {
                var pick = null;
                cands.forEach(function (u) {
                    var yr = u.getUTCFullYear();
                    var idx = Math.round((u.getTime() - Date.UTC(yr, 0, 1)) / 864e5);
                    var row = rows[yr] && rows[yr][idx];
                    if (!row) return;
                    var hm = row.split(' ')[i];
                    var inst = new Date(Date.UTC(yr, u.getUTCMonth(), u.getUTCDate(), +hm.slice(0, 2), +hm.slice(2)) - (c.tz || SA_OFF) * 60000);
                    if (inst.getFullYear() === D.y && inst.getMonth() === D.m && inst.getDate() === D.d) { pick = { inst: inst, u: u }; }
                });
                if (!pick) throw new Error('sa-day');
                out[k] = pad(pick.inst.getHours()) + ':' + pad(pick.inst.getMinutes());
                if (k === 'Dhuhr') dhuhrCity = pick.u;
            });
            if (c.cc === 'SY') return { timings: out, hijri: saWk.format(dhuhrCity), hp: null };
            var h = saHijriOf(tab, dhuhrCity);
            if (!h) throw new Error('sa-hijri');
            return {
                timings: out,
                hijri: saWk.format(dhuhrCity) + ' ' + h.d + ' ' + HIJRI_MONTHS[h.m - 1] + ' ' + h.y + ' هـ',
                hp: { d: h.d, m: h.m, y: h.y }
            };
        });
    }

/* ---------- جدول الهيئة المصرية العامة للمساحة (eg/) ---------- */
    var EG_IDX = null, EG_TAB = {};
    function egSlug(n) { return String(n).replace(/ /g, '-'); }
    function isoDay(day) { return day.getFullYear() + '-' + pad(day.getMonth() + 1) + '-' + pad(day.getDate()); }
    function egIndex() {
        if (!EG_IDX) {
            EG_IDX = fetch('eg/index.json?v=' + SA_V).then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            }).then(function (j) {
                return { years: (j && j.years) || [], cities: (j && j.cities) || [] };
            }).catch(function (e) {
                EG_IDX = null; throw e;
            });
        }
        return EG_IDX;
    }
    function egTable(name, year) {
        var k = name + '|' + year;
        if (EG_TAB[k]) return EG_TAB[k];
        EG_TAB[k] = fetch('eg/t-' + egSlug(name) + '-' + year + '.json?v=' + SA_V).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (rows) {
            var map = {};
            rows.forEach(function (row) { map[row[0]] = row; });
            return map;
        }).catch(function (e) { delete EG_TAB[k]; throw e; });
        return EG_TAB[k];
    }
    var HIJRI_BY_NAME = {
        'المحرم': 1, 'صفر': 2, 'ربيعالأول': 3, 'ربيعالثانى': 4, 'جمادالأول': 5, 'جمادأخر': 6,
        'رجب': 7, 'شعبان': 8, 'رمضان': 9, 'شوال': 10, 'ذوالقعدة': 11, 'ذوالحجة': 12
    };
    function egHijri(row, day) {
        var raw = String(row[7] || '').replace(/[\u0640\u064B-\u0652]/g, '').replace(/\s+/g, ' ').trim();
        var parts = raw.split(' ');
        var d = Number(parts[0]), y = Number(parts[parts.length - 1]);
        var mName = parts.slice(1, parts.length - 1).join('').replace(/\s/g, '');
        var m = HIJRI_BY_NAME[mName] || 0;
        var wd = saWk.format(new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())));
        return { hijri: wd + ' ' + raw + ' هـ', hp: (d && m && y) ? { d: d, m: m, y: y } : null };
    }
    function egDay(c, day) {
        return egIndex().then(function (ix) {
            if (ix.years.indexOf(day.getFullYear()) < 0) return null;
            if (ix.cities.indexOf(c.name) < 0) return null;
            return egTable(c.name, day.getFullYear()).then(function (map) {
                var row = map[isoDay(day)];
                if (!row) return null;
                var h = egHijri(row, day);
                return {
                    timings: { Fajr: row[1], Sunrise: row[2], Dhuhr: row[3], Asr: row[4], Maghrib: row[5], Isha: row[6] },
                    hijri: h.hijri,
                    hp: h.hp
                };
            });
        }).catch(function () { return null; });
    }

    function fetchDay(c, day) {
        if (c.cc && OFFC[c.cc]) return saDay(c, day);
        return egDay(c, day).then(function (off) { return off || aladhanDay(c, day); });
    }

    function aladhanDay(c, day) {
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
        if (city.cc && OFFC[city.cc]) return;
        var tag = stampOf(day) + '|' + city.name;
        if (read('prefetch.v1', '') === tag) return;
        store('prefetch.v1', tag);
        var cc = city;
        var i = 2;
        (function step() {
            if (i > 13 || city !== cc) return;
            var d = new Date(day.getTime());
            d.setDate(d.getDate() + i);
            i++;
            fetchDay(cc, d).then(function (dd) {
                if (city === cc && window.__nativeTimes && dd) window.__nativeTimes(cc, [[stampOf(d), shiftDay(dd, shiftOf(cc))]]);
            }).catch(function () { /* ignore */ });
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
            var sh = shiftOf(city);
            state.today = shiftDay(res[0], sh);
            state.tomorrow = shiftDay(res[1], sh);
            /* الكاش بيتخزن خام (من غير إزاحة) عشان لو الإزاحة اتغيرت ما تتضاعفش */
            store('timings.v1', {
                stamp: stampOf(day),
                city: ckey(),
                today: res[0],
                tomorrow: res[1]
            });
            setStatus('');
            render();
            try { window.__nativeTimes && window.__nativeTimes(city, [[stampOf(day), state.today], [stampOf(next), state.tomorrow]]); } catch (e) { /* ignore */ }
            try { prefetchOffline(day); } catch (e) { /* ignore */ }
            try { window.__pushSaveTimes && window.__pushSaveTimes([[stampOf(day), state.today], [stampOf(next), state.tomorrow]]); } catch (e) { /* ignore */ }
        }).catch(function () {
            if (city.cc === 'JO' && next.getFullYear() >= 2027) {
                setStatus('مواقيت الأردن الرسمية متاحة لحد آخر 2026 بس. مستنيين التقويم الجديد من وزارة الأوقاف الأردنية وهنضيفه أول ما ينزل.', 'warn');
                return;
            }
            var cached = read('timings.v1', null);
            if (cached && cached.city === ckey() && cached.stamp === stampOf(new Date()) && cached.today) {
                var shc = shiftOf(city);
                state.today = shiftDay(cached.today, shc);
                state.tomorrow = shiftDay(cached.tomorrow, shc);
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
        return { name: 'الفجر', key: 'Fajr', at: fajr, tomorrow: true };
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
            if (badge) { badge.hidden = !isNext; badge.textContent = (isNext && np.tomorrow) ? 'الجاية بكرة' : 'الجاية'; }
            /* after Isha the next Fajr is tomorrow's: show that time on the card too, so it matches the big card */
            var ct = card.querySelector('.card-time');
            if (ct && state.today.timings[card.dataset.key]) {
                var want = timeFmt.format((isNext && np.tomorrow) ? np.at : at(now, state.today.timings[card.dataset.key]));
                if (ct.textContent !== want) ct.textContent = want;
            }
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

        var ready = state.alertOn && (state.sound === 'ready' || IN_APP);
        pill.classList.toggle('on', ready);
        pillText.textContent = !state.alertOn
            ? 'التنبيه مقفول'
            : (ready ? 'التنبيه شغال' : 'التنبيه شغال، مستني أول لمسة');

        toggle.setAttribute('aria-checked', state.alertOn ? 'true' : 'false');
        toggle.classList.toggle('on', state.alertOn);

        testBtn.hidden = !state.alertOn;
        if (soundBtn) soundBtn.hidden = !(state.alertOn && state.sound !== 'ready');

        var notifLine = state.notifPerm === 'granted' ? ' وهيوصلك إشعار على الموبايل.' : '';

        if (!state.alertOn) {
            text.textContent = 'التنبيه مقفول.';
        } else if (IN_APP) {
            text.textContent = 'الأذان هيشتغل في وقته حتى لو التطبيق مقفول.';
        } else if (ready) {
            text.textContent = 'الأذان هيشتغل أول ما يدخل وقته والصفحة مفتوحة.' + notifLine;
        } else if (state.sound === 'blocked') {
            text.textContent = 'دوس في أي حتة أو «فعّل الصوت» علشان الصوت يشتغل.';
        } else {
            text.textContent = 'دوس في أي حتة في الصفحة علشان الصوت يشتغل.';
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
        $('adhan-kicker').textContent = isTest ? 'كده هيظهرلك التنبيه' : 'حان الآن موعد أذان';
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
        notifyRaw('حان الآن موعد أذان ' + name, timeFmt.format(when) + ' في ' + city.name, 'adhan');
    }

    function fire(name, when, isTest) {
        showDialog(name, when, isTest);
        playAdhan().then(function (ok) {
            if (!ok && state.sound === 'ready') ring();
        });
        if (typeof navigator.vibrate === 'function') navigator.vibrate([220, 140, 220, 140, 400]);
        if (!isTest) notify(name, when);
    }

    function checkFast(now) {
        if (!state.fastOn || !state.today) return;
        var hp = state.today.hp;
        var maghrib = state.today.timings && state.today.timings.Maghrib;
        if (!hp || !maghrib) return;
        if (now.getTime() < at(now, maghrib).getTime()) return;
        var tomorrow = new Date(now.getTime() + 864e5);
        var wd = tomorrow.getDay();
        var hd = hp.d + 1; if (hd > 30) hd = 1;
        var white = (hd === 13 || hd === 14 || hd === 15);
        if (wd !== 1 && wd !== 4 && !white) return;
        var key = 'fast-' + stampOf(tomorrow);
        if (state.fastFired === key) return;
        state.fastFired = key;
        store('fastFired.v1', key);
        var why = white ? ('بكرة يوم بيض (' + arNum(hd) + ' هجري)') : ('بكرة ' + WEEKDAYS[wd]);
        notifyRaw('تذكير صيام', why + ' — لو ناوي تصوم، النية بالليل.', 'fast');
    }

    function checkAlert(now) {
        var prev = prevTick;
        var current = now.getTime();
        prevTick = current;
        checkFast(now);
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

    /* شريط التثبيت: يختفي بعد التثبيت أو تحميل التطبيق */
    function installHide() {
        var p = $('install-pill');
        if (!p) return;
        var done = false;
        try { done = localStorage.getItem('installed.v1') === '1'; } catch (e) { /* ignore */ }
        if (done || isStandalone()) p.hidden = true;
    }
    function installMark() {
        try { localStorage.setItem('installed.v1', '1'); } catch (e) { /* ignore */ }
        var p = $('install-pill');
        if (p) p.hidden = true;
    }
    window.addEventListener('appinstalled', installMark);
    installHide();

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

    /* ---------- حجم العرض (تكبير / تصغير) ---------- */
    (function () {
        var STEPS = [0.85, 0.92, 1, 1.1, 1.2, 1.3];
        var out = $('zoom-out'), inn = $('zoom-in'), rst = $('zoom-reset'), val = $('zoom-val');
        if (!out || !inn || !val) return;
        var cur = 2;
        try {
            var z = parseFloat(localStorage.getItem('zoom.v1'));
            var k = STEPS.indexOf(z);
            if (k >= 0) cur = k;
        } catch (e) { /* private mode */ }
        function apply() {
            var z = STEPS[cur];
            document.documentElement.style.zoom = z === 1 ? '' : z;
            try { if (z === 1) localStorage.removeItem('zoom.v1'); else localStorage.setItem('zoom.v1', String(z)); } catch (e) { /* ignore */ }
            val.textContent = Math.round(z * 100) + '%';
            out.disabled = cur === 0;
            inn.disabled = cur === STEPS.length - 1;
        }
        out.addEventListener('click', function () { if (cur > 0) { cur--; apply(); } });
        inn.addEventListener('click', function () { if (cur < STEPS.length - 1) { cur++; apply(); } });
        rst.addEventListener('click', function () { cur = 2; apply(); });
        apply();
    })();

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
        buzz(milestone ? [45, 60, 45] : 25);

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

    function srcLink(d) {
        var a = document.createElement('a');
        a.className = 'src-link';
        a.href = d.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = 'المصدر: ' + d.src;
        return a;
    }

    function fillQuranText(d, el, row) {
        el.textContent = 'جاري التحميل...';
        loadQuran().then(function (Q) {
            var segs = [], bsms = [];
            d.q.forEach(function (r) {
                var ayat = Q.a[r[0] - 1], seg = [];
                var hasB = r[1] === 1 && r[0] !== 1 && r[0] !== 9;
                for (var i = r[1]; i <= r[2]; i++) {
                    var t = ayat[i - 1];
                    if (i === 1 && hasB) t = t.split(' ').slice(4).join(' ');
                    seg.push(t + ' \u06DD' + arNum(i));
                }
                segs.push(seg);
                bsms.push(hasB);
            });
            function paint(full) {
                el.textContent = '';
                segs.forEach(function (seg, k) {
                    if (!full && k) return;
                    var blk = document.createElement('div');
                    blk.className = 'dhikr-sura-blk';
                    if (bsms[k]) {
                        var bp = document.createElement('div');
                        bp.className = 'dhikr-bsm';
                        bp.textContent = Q.b;
                        blk.appendChild(bp);
                    }
                    var tp = document.createElement('div');
                    tp.textContent = full ? seg.join(' ') : seg.slice(0, 3).join(' ') + ' …';
                    blk.appendChild(tp);
                    el.appendChild(blk);
                });
            }
            var label = document.createElement('p');
            label.className = 'dhikr-aya-label';
            d.q.forEach(function (r, k) {
                if (k) label.appendChild(document.createTextNode(' · '));
                label.appendChild(document.createTextNode('سورة ' + Q.n[r[0] - 1]));
            });
            if (d.src) {
                label.appendChild(document.createTextNode(' · '));
                var sl = document.createElement('a');
                sl.className = 'src-link';
                sl.href = d.url;
                sl.target = '_blank';
                sl.rel = 'noopener noreferrer';
                sl.textContent = d.src;
                label.appendChild(sl);
            }
            el.parentNode.insertBefore(label, el);
            if (d.long) {
                paint(false);
                var mb = document.createElement('button');
                mb.type = 'button';
                mb.className = 'dhikr-more-btn';
                mb.textContent = 'المزيد';
                mb.addEventListener('click', function () {
                    paint(true);
                    if (mb.parentNode) mb.parentNode.removeChild(mb);
                });
                el.parentNode.insertBefore(mb, el.nextSibling);
            } else {
                paint(true);
            }
        }).catch(function () { el.textContent = 'تعذّر تحميل نص المصحف. جرّب مرة ثانية.'; });
    }

    function renderAdhkar() {
        var list = adhkarTab === 'morning' ? MORNING : (adhkarTab === 'night' ? NIGHT : EVENING);
        var wrap = $('adhkar-list');
        wrap.innerHTML = '';
        var cap = $('adhkar-caption');
        if (cap) cap.textContent = adhkarTab === 'night'
            ? 'كل ذكر منسوب لمصدره من الصحيحين أو السنن (sunnah.com). الآيات من المصحف في التطبيق.'
            : 'نصوص الأذكار من كتاب حصن المسلم، بابي أذكار الصباح وأذكار المساء.';

        if (adhkarTab === 'night') {
            var pre = document.createElement('div');
            pre.className = 'dhikr dhikr-pre';
            var ph = document.createElement('p');
            ph.className = 'dhikr-pre-title';
            ph.textContent = 'سنن قبل النوم';
            pre.appendChild(ph);
            var pi = document.createElement('p');
            pi.className = 'dhikr-pre-note';
            pi.appendChild(document.createTextNode('دي سنن مستحبة، مش واجبة، وليست شرطًا لقراءة الأذكار اللي بعدها. '));
            var pa = document.createElement('a');
            pa.href = 'https://islamqa.info/ar/answers/12782';
            pa.target = '_blank';
            pa.rel = 'noopener';
            pa.textContent = 'المصدر';
            pi.appendChild(pa);
            pre.appendChild(pi);
            NIGHT_PRE.forEach(function (it) {
                var r = document.createElement('p');
                r.className = 'dhikr-pre-item';
                r.appendChild(document.createTextNode(it.text + ' '));
                r.appendChild(srcLink(it));
                pre.appendChild(r);
            });
            wrap.appendChild(pre);
        }

        list.forEach(function (d) {
            var key = adhkarTab + '-' + d.id;
            var cur = adhkarDone[key] || 0;
            var remaining = d.count - cur;

            var row = document.createElement('div');
            row.className = remaining === 0 ? 'dhikr done' : 'dhikr';

            var text = document.createElement('p');
            text.className = 'dhikr-text';
            text.textContent = d.text || '';
            if (d.q) fillQuranText(d, text, row);

            var foot = document.createElement('div');
            foot.className = 'dhikr-foot';

            var count = document.createElement('span');
            count.className = 'dhikr-count';
            var plain = adhkarTab === 'night' && d.count === 1;
            count.textContent = remaining === 0
                ? 'تمّت'
                : (plain ? 'لسه' : ('التكرار: ' + (d.count > 10 ? d.count + ' مرة' : repeatText(d.count)) + (cur > 0 ? '، باقي ' + remaining : '')));
            if (plain && remaining !== 0) count.hidden = true;

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dhikr-btn';
            btn.textContent = remaining === 0 ? (plain ? 'تمّت' : 'خلصتها') : (plain ? 'قرأت' : 'سجّل تكرار');
            btn.disabled = remaining === 0;
            btn.addEventListener('click', function () {
                var now = adhkarDone[key] || 0;
                if (now < d.count) {
                    adhkarDone[key] = now + 1;
                    buzz(now + 1 >= d.count ? [45, 60, 45] : 25);
                    saveAdhkar();
                    renderAdhkar();
                }
            });

            foot.appendChild(count);
            foot.appendChild(btn);
            row.appendChild(text);
            if (d.long) row.classList.add('dhikr-long');
            if (d.note) {
                var nt = document.createElement('p');
                nt.className = 'dhikr-note';
                nt.textContent = d.note;
                row.appendChild(nt);
            }
            if (d.src && !d.q) {
                var sp = document.createElement('p');
                sp.className = 'dhikr-src';
                sp.appendChild(srcLink(d));
                row.appendChild(sp);
            }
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

    var DARK_BAR = { green: '#0b1512', gold: '#070604', navy: '#0f1724', rose: '#0a0608' };
    var LIGHT_BAR = { green: '#f4efec', gold: '#fbf7ec', navy: '#f5f7fb', rose: '#fdf6f8' };
    var MODES = [['light', 'فاتح'], ['dark', 'داكن'], ['auto', 'تلقائي']];
    var sysDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    function resolvedMode(m) { return m === 'auto' ? (sysDark && sysDark.matches ? 'dark' : 'light') : m; }
    var ACCENTS = [['green', 'أخضر'], ['gold', 'ذهبي'], ['navy', 'كحلي'], ['rose', 'وردي']];
    var look = { mode: document.documentElement.getAttribute('data-mode-opt') || document.documentElement.getAttribute('data-mode') || 'dark', accent: document.documentElement.getAttribute('data-accent') || 'green' };
    var lookPaint = null;
    function nameOf(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i][1]; return ''; }
    function applyLook(save) {
        var root = document.documentElement;
        var m = resolvedMode(look.mode);
        root.setAttribute('data-mode', m);
        root.setAttribute('data-mode-opt', look.mode);
        root.setAttribute('data-accent', look.accent);
        var meta = $('theme-color');
        if (meta) meta.setAttribute('content', m === 'dark' ? DARK_BAR[look.accent] : (LIGHT_BAR[look.accent] || LIGHT_BAR.green));
        var a = $('look-mode-nm'), b = $('look-accent-nm');
        if (a) a.textContent = nameOf(MODES, look.mode);
        if (b) b.textContent = nameOf(ACCENTS, look.accent);
        if (lookPaint) lookPaint();
        if (save) {
            try { localStorage.setItem('mode.v1', look.mode); localStorage.setItem('accent.v1', look.accent); } catch (e) { /* private mode */ }
        }
    }
    (function () {
        var btn = $('look-btn'), aBox = $('look-accents');
        if (!btn || !aBox) return;
        aBox.innerHTML = '';
        ACCENTS.forEach(function (it) {
            var o = document.createElement('button');
            o.type = 'button'; o.className = 'look-dot a-' + it[0];
            o.setAttribute('role', 'radio'); o.setAttribute('data-k', it[0]);
            o.setAttribute('aria-label', it[1]); o.title = it[1];
            o.addEventListener('click', function () { look.accent = it[0]; applyLook(true); });
            aBox.appendChild(o);
        });
        function paint() {
            var as = aBox.children, i;
            for (i = 0; i < as.length; i++) as[i].setAttribute('aria-checked', as[i].getAttribute('data-k') === look.accent ? 'true' : 'false');
            btn.setAttribute('aria-pressed', resolvedMode(look.mode) === 'dark' ? 'true' : 'false');
            btn.setAttribute('aria-label', 'الوضع: ' + nameOf(MODES, look.mode) + ' — دوس لتغيير الوضع');
            btn.setAttribute('title', nameOf(MODES, look.mode));
        }
        paint(); lookPaint = paint;
        var CYCLE = ['light', 'dark', 'auto'];
        btn.addEventListener('click', function () {
            var i = CYCLE.indexOf(look.mode);
            look.mode = CYCLE[(i + 1) % CYCLE.length];
            applyLook(true);
        });
        /* الوضع التلقائي بيتابع تغيير النظام وهو شغال */
        if (sysDark) {
            var onSys = function () { if (look.mode === 'auto') applyLook(false); };
            if (sysDark.addEventListener) sysDark.addEventListener('change', onSys);
            else if (sysDark.addListener) sysDark.addListener(onSys);
        }
    })();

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


    /* ---------- أصوات الأذان ---------- */
    /* الأصوات في sounds.json: أحمد الافتراضي، وبعده نسخ من archive.org بأسماء
       مؤكدة من ميتاداتا الملف نفسه. التحميل lazy: الرابط بيتحط على مشغّل الأذان
       وقت الاختيار أو السمع بس، مش مع تحميل الصفحة. */
    var SOUNDS_URL = 'sounds.json?v=3';
    var SOUND_KEY = 'adhan.sound.v1';
    var soundsCache = null, soundsLoading = null, previewEl = null, previewId = null;

    function soundChoice() {
        try { return localStorage.getItem(SOUND_KEY) || 'default'; } catch (e) { return 'default'; }
    }
    function soundById(list, id) {
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
        return list[0] || null;
    }
    function loadSounds() {
        if (soundsCache) return Promise.resolve(soundsCache);
        if (soundsLoading) return soundsLoading;
        soundsLoading = fetch(SOUNDS_URL, { cache: 'force-cache' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (d) {
            soundsCache = Array.isArray(d) ? d : [];
            return soundsCache;
        }).catch(function () { soundsLoading = null; return []; });
        return soundsLoading;
    }
    function applySound(list) {
        var s = soundById(list, soundChoice());
        /* لو الاختيار المخزّن بقى مش موجود في القائمة، نرجّعه للافتراضي */
        if (s && s.id !== soundChoice()) { try { localStorage.setItem(SOUND_KEY, s.id); } catch (e) { /* ignore */ } }
        if (s && adhanEl && adhanEl.getAttribute('data-src') !== s.src) {
            adhanEl.setAttribute('data-src', s.src);
            adhanEl.src = s.src;
        }
        var t = $('sound-pick-t');
        if (t && s) t.textContent = s.name;
        return s;
    }
    function stopPreview() {
        if (previewEl) {
            try { previewEl.pause(); previewEl.currentTime = 0; } catch (e) { /* ignore */ }
            previewEl = null;
        }
        previewId = null;
        var list = $('sound-list');
        if (list) Array.prototype.forEach.call(list.querySelectorAll('.sound-play'), function (b) {
            b.textContent = 'اسمع'; b.classList.remove('is-on');
        });
    }
    function previewSound(s, btn) {
        if (previewId === s.id) { stopPreview(); return; }
        stopPreview();
        previewEl = new Audio(s.src);
        previewEl.preload = 'auto';
        previewId = s.id;
        if (btn) { btn.textContent = 'وقف'; btn.classList.add('is-on'); }
        previewEl.addEventListener('ended', stopPreview);
        previewEl.play().catch(function () { stopPreview(); });
    }
    function renderSounds(list) {
        var box = $('sound-list');
        if (!box) return;
        box.innerHTML = '';
        var cur = soundChoice();
        list.forEach(function (s) {
            var row = document.createElement('div');
            row.className = 'sound-item' + (s.id === cur ? ' is-on' : '');
            row.setAttribute('role', 'button');
            row.setAttribute('tabindex', '0');
            var n = document.createElement('span');
            n.className = 'sound-name';
            n.textContent = s.name;
            var play = document.createElement('button');
            play.type = 'button';
            play.className = 'sound-play';
            play.textContent = 'اسمع';
            play.addEventListener('click', function (e) {
                e.stopPropagation();
                previewSound(s, play);
            });
            row.appendChild(n);
            row.appendChild(play);
            function pick() {
                try { localStorage.setItem(SOUND_KEY, s.id); } catch (e) { /* ignore */ }
                stopPreview();
                applySound(list);
                renderSounds(list);
            }
            row.addEventListener('click', pick);
            row.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
            });
            box.appendChild(row);
        });
    }
    (function initSounds() {
        var pickBtn = $('sound-pick'), box = $('sound-list');
        if (!pickBtn || !box) return;
        pickBtn.addEventListener('click', function () {
            var open = box.hidden;
            box.hidden = !open;
            pickBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            /* زرار «اسألني» العائم بيتخبى والقائمة مفتوحة، عشان ميتغطاش أي صف
               أو زرار في البانل وانت بتختار الصوت. */
            try { document.documentElement.classList.toggle('qa-hide', open); } catch (e) { /* ignore */ }
            if (!open) { stopPreview(); return; }
            loadSounds().then(function (list) { renderSounds(list); });
        });
        loadSounds().then(function (list) { applySound(list); });
    })();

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
                if (d.note && $('upd-n')) { $('upd-n').textContent = d.note; $('upd-n').style.display = 'block'; $('upd-n').hidden = false; }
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
    if ($('fast-toggle')) {
        $('fast-toggle').setAttribute('aria-checked', state.fastOn ? 'true' : 'false');
        $('fast-toggle').classList.toggle('on', state.fastOn);
        $('fast-toggle').addEventListener('click', function () {
            state.fastOn = !state.fastOn;
            store('fast.v1', state.fastOn);
            this.setAttribute('aria-checked', state.fastOn ? 'true' : 'false');
            this.classList.toggle('on', state.fastOn);
            if (state.fastOn) askNotifications(true);
        });
    }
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

    applyLook(false);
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
        /* السعودية والأردن والإمارات والجزائر وسوريا: سيرفر منفصل بمفتاحه الخاص. مصر على السيرفر القديم زي ما هي. */
        var GAPI = 'https://adhan-push-global.ahmedmohamedgamal1o1.workers.dev';
        var GKEY = 'BG_tgaeqhmAqWEWm-bPLDOGZD7i4l7zyiDC6Jnn26lyZObYrlzsMhJU0qCDM48y2fbRgq0Et85t8GwfFBExOEvc';
        function grpOf(cc) { return cc && cc !== 'EG' && OFFC[cc] ? 'G' : 'EG'; }
        function apiOf(g) { return g === 'G' ? GAPI : API; }
        function keyOf(g) { return g === 'G' ? GKEY : KEY; }
        function curGrp() { return grpOf(COUNTRY); }
        function subGrp() { return read('push.grp', 'EG') === 'G' ? 'G' : 'EG'; }
        function subBody(endpoint) { return curGrp() === 'G' ? { endpoint: endpoint, cc: COUNTRY, g: String(city.g || city.id) } : { endpoint: endpoint, city: city.name }; }
        function pcity() { return curGrp() === 'G' ? COUNTRY + ':' + (city.g || city.id) : city.name; }
        var row = $('push-row'), tg = $('push-toggle'), txt = $('push-text');
        if (!row || !tg) return;
        if (window.AndroidApp) return; /* التطبيق عنده أذانه الخاص */
        var on = read('push.v1', null) === null ? true : read('push.v1', true) === true;
        var armed = false, busy = false, subOk = false, full = false;
        /* توحيد سطر الشعار في الصفحات القديمة */
        (function unifyCredit() {
            var els = document.querySelectorAll('.credit');
            for (var i = 0; i < els.length; i++) {
                var t = (els[i].textContent || '').replace(/\s+/g, ' ').trim();
                if (/^made by ahmed gamal$/i.test(t)) els[i].textContent = 'Made By Ahmed Mohamed';
            }
        })();
        /* ترقية الكارت القديم في صفحات المدن اللي لسه على الـHTML القديم */
        (function upgradePushCard() {
            var qb0 = $('push-quick');
            if (!qb0 || qb0.querySelector('.pushbar-act')) return;
            var btn0 = $('push-quick-btn');
            if (!btn0) return;
            var act = document.createElement('span');
            act.className = 'pushbar-act';
            var open0 = document.createElement('a');
            open0.className = 'pushbar-btn';
            open0.id = 'push-quick-open';
            open0.hidden = true;
            open0.textContent = 'افتح في Chrome';
            btn0.parentNode.insertBefore(act, btn0);
            act.appendChild(open0);
            act.appendChild(btn0);
            var hint0 = document.createElement('p');
            hint0.className = 'pushbar-hint';
            hint0.id = 'push-quick-hint';
            hint0.innerHTML = 'لو مفتحش، من <i class="qdots">&#8942;</i> فوق اختار «فتح في المتصفح»';
            qb0.appendChild(hint0);
        })();
        var qb = $('push-quick'), qbtn = $('push-quick-btn');
        var qo = $('push-quick-open'), qh = $('push-quick-hint'), qOpenTried = false;
        var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
        var dsm = read('push.dismiss.v1', 0);
        if (dsm === true) { dsm = Date.now(); store('push.dismiss.v1', dsm); }
        var dismissed = typeof dsm === 'number' && dsm > 0 && Date.now() - dsm < 30 * 864e5;
        var checked = false, tapped = false;
        var inapp = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Messenger|MicroMessenger|Line\/|; wv\)/i.test(navigator.userAgent);
        var supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
        row.hidden = false;

        /* على أندرويد: نفتح الصفحة في Chrome نفسه بدل ما نقول للمستخدم انسخ والصق */
        function chromeUrl() {
            var u = location.origin + location.pathname + location.search;
            if (!/android/i.test(navigator.userAgent)) return u;
            return 'intent://' + u.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
        }
        function quick() {
            tg.setAttribute('aria-checked', subOk ? 'true' : 'false'); tg.classList.toggle('on', subOk);
            iosGuide();
            if (!qb) return;
            var needInstall = ios && !standalone;
            var copyMode = !supported && !ios && inapp;
            var userOff = read('push.v1', null) === false;
            var show = ios ? false : (!checked && supported && !needInstall) || dismissed || userOff || read('push.banner.v2', false) === true ? false : needInstall || copyMode ? true : (supported && !full && (!on || Notification.permission !== 'denied'));
            var lost = !ios && supported && checked && !subOk && read('push.had.v1', false) === true && read('push.v1', null) !== false;
            var lostDis = Date.now() - Number(read('push.lostdismiss.v1', 0)) < 3 * 864e5;
            if (lost) show = !lostDis;
            qb.hidden = !show;
            var qmode = copyMode ? 'copy' : needInstall ? 'install' : 'ask';
            qbtn.setAttribute('data-mode', qmode);
            qb.setAttribute('data-mode', qmode);
            if (qo) { qo.hidden = !copyMode; if (copyMode) qo.setAttribute('href', chromeUrl()); }
            if (qbtn) qbtn.hidden = copyMode; /* جوّه متصفح التطبيق: زرار واحد بس: افتح في Chrome */
            if (qh) qh.classList.remove('lit');
            if (!qb.hidden) {
                if (lost) { $('push-quick-t').textContent = 'الإشعار مش شغال، فعّله'; qbtn.setAttribute('data-mode', Notification.permission === 'denied' ? 'help' : 'ask'); qbtn.textContent = Notification.permission === 'denied' ? 'إزاي' : 'فعّل'; return; }
                $('push-quick-t').textContent = copyMode ? 'إشعار الأذان محتاج متصفح Chrome' : needInstall ? 'ضيف الموقع للشاشة الرئيسية الأول علشان إشعار الأذان يوصلك' : 'فعّل إشعار الأذان عشان يوصلك';
                qbtn.textContent = copyMode ? 'انسخ الرابط' : needInstall ? 'إزاي' : 'فعّل';
                qbtn.classList.toggle('pushbar-btn-2', copyMode);
            }
        }
        /* إرشاد الآيفون: يظهر أول ما يفتح الموقع، ويختفي نهائيًا لما الإشعار يتفعّل على الجهاز ده */
        var igBox = $('iosg');
        function iosVer() {
            var m = /OS (\d+)[_.](\d+)/.exec(navigator.userAgent);
            return m ? [Number(m[1]), Number(m[2])] : null;
        }
        function iosGuide() {
            if (!igBox || !ios) return;
            if (read('ios.done.v1', false) === true) { igBox.hidden = true; return; }
            if (standalone && subOk && supported && Notification.permission === 'granted') { store('ios.done.v1', true); igBox.hidden = true; return; }
            var snz = Number(read('ios.snooze.v1', 0));
            if (snz && Date.now() - snz < 3 * 864e5) { igBox.hidden = true; return; }
            var v = iosVer(), old = v && (v[0] < 16 || (v[0] === 16 && v[1] < 4));
            var h, t, b, mode;
            if (old) { h = 'إشعار الأذان على الآيفون'; t = 'محتاج iOS 16.4 أو أحدث. حدّث الآيفون من الإعدادات ← عام ← تحديث البرنامج.'; b = ''; mode = 'old'; }
            else if (!standalone) { h = 'الخطوة 1 من 2'; t = 'ضيف الموقع للشاشة الرئيسية علشان إشعار الأذان يوصلك'; b = 'إزاي'; mode = 'install'; }
            else if (supported && Notification.permission === 'denied') { h = 'الإشعارات مقفولة'; t = 'افتح إعدادات الآيفون ← الإشعارات ← مواقيت الصلاة ← سماح'; b = ''; mode = 'denied'; }
            else { h = 'الخطوة 2 من 2'; t = 'فعّل إشعار الأذان عشان يوصلك'; b = 'فعّل'; mode = 'ask'; }
            igBox.setAttribute('data-mode', mode);
            $('iosg-h').textContent = h; $('iosg-t').textContent = t;
            var gb = $('iosg-go'); gb.textContent = b; gb.hidden = !b;
            igBox.hidden = false;
        }
        if (igBox) {
            $('iosg-go').addEventListener('click', function () {
                if (!standalone) { location.href = 'install.html'; return; }
                if (qbtn) qbtn.click();
            });
            $('iosg-x').addEventListener('click', function () { store('ios.snooze.v1', Date.now()); igBox.hidden = true; });
        }
        function say(t) { txt.textContent = t || ''; txt.hidden = !t; quick(); }
        function paint() { tg.setAttribute('aria-checked', on ? 'true' : 'false'); tg.classList.toggle('on', on); quick(); }
        function b64(s) {
            var p = (s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
            var r = atob(p), o = new Uint8Array(r.length);
            for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
            return o;
        }
        function post(path, body, g) {
            return fetch(apiOf(g || curGrp()) + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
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
            if (curGrp() === 'G') data.cc = COUNTRY;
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
            if (on && read('push.city', '') !== pcity() && Notification.permission === 'granted') ensure();
        };

        var subP = null;
        function subscribe(silent) {
            if (subP) return subP;
            subP = subscribeOnce(silent).then(function (r) { subP = null; return r; }, function (e) { subP = null; throw e; });
            return subP;
        }
        function subscribeOnce(silent) {
            return navigator.serviceWorker.ready.then(function (reg) {
                return reg.pushManager.getSubscription().then(function (s) {
                        var g = curGrp();
                    if (s && subGrp() !== g) {
                        /* اتغيرت الدولة لمجموعة تانية: نلغي الاشتراك من السيرفر القديم ونشترك من جديد بمفتاح السيرفر الجديد */
                        post('/unsub', { endpoint: s.endpoint }, subGrp()).catch(function () { });
                        return s.unsubscribe().catch(function () { }).then(function () {
                            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(keyOf(g)) });
                        });
                    }
                    return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(keyOf(g)) });
                });
            }).then(function (s) {
                return post('/sub', subBody(s.endpoint)).then(function (r) {
                    if (r && r.full) {
                        full = true; subOk = false;
                        s.unsubscribe().catch(function () { });
                        say('الاشتراكات مكتملة دلوقتي. هيفضل تنبيه الأذان والصفحة مفتوحة شغال زي الأول.');
                        return;
                    }
                    store('push.city', pcity()); store('push.grp', curGrp()); store('push.sync', Date.now()); store('push.done.v1', true); store('push.had.v1', true);
                    subOk = true; full = false;
                    if (tapped) store('push.banner.v2', true);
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
            if (p === 'denied') { say('الإشعارات مقفولة للموقع. دوس 🔒 جنب العنوان ← الأذونات ← الإشعارات ← سماح. ولو لسه: إعدادات الموبايل ← التطبيقات ← Chrome ← الإشعارات.'); return; }
            if (p === 'granted') { busy = true; subscribe().catch(function () { say('معرفتش أفعّل الإشعار دلوقتي. هجرب تاني بعدين.'); }).then(function () { busy = false; }); return; }
            if (gesture) {
                try { Promise.resolve(Notification.requestPermission()).then(function () { ensure(); }); } catch (e) { ensure(); }
                return;
            }
            say('دوس السويتش علشان يوصلك إشعار الأذان.');
        }
                function off() {
            if (supported) {
                navigator.serviceWorker.ready.then(function (reg) {
                    return reg.pushManager.getSubscription();
                }).then(function (s) {
                    if (!s) return;
                    post('/unsub', { endpoint: s.endpoint }, subGrp()).catch(function () { });
                    return s.unsubscribe();
                }).catch(function () { });
            }
            store('push.city', ''); store('push.done.v1', false);
            subOk = false;
            say('اتقفل. مش هيوصلك إشعار والموقع مقفول.');
        }
        window.__pushCountry = function () {
            /* لو الدولة الجديدة على سيرفر تاني: نلغي الاشتراك القديم ونشترك من جديد (لو الإشعار شغال) */
            if (!supported || subGrp() === curGrp()) return;
            if (!(subOk || read('push.done.v1', false) === true)) { store('push.grp', curGrp()); return; }
            navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) {
                var old = subGrp();
                if (!s) { store('push.grp', curGrp()); return; }
                post('/unsub', { endpoint: s.endpoint }, old).catch(function () { });
                return s.unsubscribe().catch(function () { }).then(function () {
                    store('push.city', ''); store('push.done.v1', false); subOk = false; store('push.grp', curGrp()); paint();
                    if (on && Notification.permission === 'granted') ensure();
                });
            }).catch(function () { });
        };
        tg.addEventListener('click', function () {
            if (subOk) { on = false; store('push.v1', false); paint(); off(); return; }
            on = true; store('push.v1', true); paint();
            ensure(true);
        });
        var qx = $('push-quick-x');
        if (qx) qx.addEventListener('click', function () { dismissed = true; store('push.dismiss.v1', Date.now()); store('push.lostdismiss.v1', Date.now()); quick(); });
        function litHint() { if (qh) qh.classList.add('lit'); }
        if (qo) qo.addEventListener('click', function () {
            /* لو Chrome مفتحش (المتصفح الداخلي رفض اللينك) نبيّن سطر التنبيه أوضح */
            qOpenTried = true;
            setTimeout(function () { if (document.visibilityState === 'visible') litHint(); }, 1400);
        });
        document.addEventListener('visibilitychange', function () {
            if (qOpenTried && document.visibilityState === 'visible') litHint();
        });
        if (qbtn) qbtn.addEventListener('click', function () {
            var m = qbtn.getAttribute('data-mode');
            if (m === 'help') { say('الإشعارات مقفولة للموقع. دوس 🔒 جنب العنوان ← الأذونات ← الإشعارات ← سماح. ولو لسه: إعدادات الموبايل ← التطبيقات ← Chrome ← الإشعارات.'); return; }
            if (m === 'copy') {
                var u = location.origin + location.pathname + location.search;
                var done = function () { qbtn.textContent = 'اتنسخ ✓'; };
                try { navigator.clipboard.writeText(u).then(done, function () { window.prompt('انسخ الرابط وافتحه في Chrome', u); }); }
                catch (e) { window.prompt('انسخ الرابط وافتحه في Chrome', u); }
                return;
            }
            if (ios && !standalone) { location.href = 'install.html'; return; }
            tapped = true;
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
                    subOk = true; store('push.done.v1', true); store('push.had.v1', true);
                    if (!on) return;
                    /* لو مفيش أي إشعار وصل الجهاز من أكتر من 36 ساعة، الاشتراك غالبًا مات: نجدده بهدوء */
                    return idb(function (db, res) {
                        var g = db.transaction('kv', 'readonly').objectStore('kv').get('lastpush');
                        g.onsuccess = function () { db.close(); res(Number(g.result) || 0); };
                        g.onerror = function () { db.close(); res(0); };
                    }).then(function (lp) {
                        var now = Date.now(), w = Number(read('push.watch', 0));
                        if (!w) { w = now; store('push.watch', w); }
                        if (now - Math.max(lp || 0, w) > 36 * 36e5 && !busy) {
                            store('push.watch', now); busy = true;
                            var old = s.endpoint;
                            return s.unsubscribe().catch(function () { }).then(function () { return subscribe(true); }).then(function () {
                                post('/unsub', { endpoint: old }).catch(function () { });
                            }).then(function () { busy = false; }, function () { busy = false; });
                        }
                        var due = read('push.city', '') !== pcity() || now - Number(read('push.sync', 0)) > 864e5;
                        if (due && subGrp() !== curGrp()) { subscribe(true).catch(function () { }); return; }
                        if (due) return post('/sub', subBody(s.endpoint)).then(function (r) {
                            if (r && !r.full) { store('push.city', pcity()); store('push.sync', Date.now()); }
                        });
                    });
                }
                store('push.done.v1', false);
                if (on && !busy) { busy = true; return subscribe(true).then(function () { busy = false; }, function () { busy = false; }); }
            }).catch(function () { }).then(function () { checked = true; quick(); });
        }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden || !supported || subOk || busy || Notification.permission !== 'granted') return;
            if (read('push.v1', null) === false) return;
            on = true; paint(); ensure();
        });
        paint();
        initSync();
        /* السويتش في الإعدادات دايمًا ظاهر، ولو مش متاح بنقول ليه */
        if (!supported) say(ios && !standalone ? 'على الآيفون: ضيف الموقع للشاشة الرئيسية الأول (من صفحة التثبيت) وبعدها افتحه من الأيقونة علشان إشعار الأذان يشتغل.' : 'المتصفح ده مش بيدعم إشعارات الأذان مع قفل الموقع. افتح الموقع في Chrome.');
        else if (ios && !standalone) say('على الآيفون: ضيف الموقع للشاشة الرئيسية الأول (من صفحة التثبيت) وبعدها افتحه من الأيقونة علشان إشعار الأذان يشتغل.');
        else if (Notification.permission === 'denied') say('الإشعارات مقفولة للموقع. دوس 🔒 جنب العنوان ← الأذونات ← الإشعارات ← سماح. ولو لسه: إعدادات الموبايل ← التطبيقات ← Chrome ← الإشعارات.');
        if (on && supported && Notification.permission !== 'granted') ensure(); else if (!on) say('');
        if (!supported) { checked = true; quick(); }
    })();


    /* ===== استماع للقرآن: بث من MP3Quran.net، من غير ما نرفع أو نحمّل أي ملف ===== */
    (function () {
        var sel = $('ls-reciter'), list = $('ls-list');
        if (!sel || !list) return;
        var NAMES = ["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","ابراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبإ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الانسان","المرسلات","النبإ","النازعات","عبس","التكوير","الإنفطار","المطففين","الإنشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
        var SIZES = {"husary": [0.9, 182.5, 105.1, 105.3, 84.8, 95.8, 98.8, 38.2, 79.1, 54.5, 50.4, 52.4, 24.9, 25.3, 20.8, 53.4, 46.1, 43.8, 22.7, 35.2, 33.7, 38.7, 32.5, 40.9, 26.9, 45.5, 39.1, 48.1, 31.2, 26.4, 17.6, 12.6, 37.1, 22.6, 21.8, 21.9, 31.5, 23.2, 35.5, 35.8, 22.8, 26.2, 28.6, 12.8, 16.4, 17.6, 16.7, 15.7, 11.9, 12.1, 10.5, 9.1, 10.5, 11.2, 15.7, 15.2, 16.9, 15.3, 12.9, 9.3, 6.5, 5.0, 6.0, 7.8, 8.3, 8.9, 10.3, 10.4, 7.3, 6.6, 6.4, 7.9, 5.9, 6.8, 4.7, 8.0, 6.8, 6.2, 6.1, 4.3, 3.3, 2.8, 6.2, 3.6, 3.7, 2.1, 2.5, 3.4, 5.0, 2.8, 2.0, 2.6, 1.5, 1.0, 1.3, 2.4, 1.0, 2.9, 1.4, 1.5, 1.4, 1.1, 0.6, 1.2, 0.9, 0.8, 1.1, 0.5, 1.0, 0.8, 0.9, 0.6, 0.8, 0.9], "abdulbasit": [0.2, 37.0, 20.1, 20.2, 15.5, 18.5, 21.8, 6.4, 12.5, 9.1, 9.3, 8.4, 4.1, 3.9, 3.2, 9.4, 8.5, 8.9, 5.4, 7.3, 7.0, 7.1, 5.9, 6.3, 3.9, 7.1, 7.1, 8.6, 5.7, 4.5, 2.4, 1.7, 6.1, 3.9, 3.7, 3.3, 4.4, 3.8, 6.5, 6.5, 4.6, 4.9, 5.1, 2.1, 2.9, 3.9, 3.2, 3.1, 1.9, 1.9, 2.1, 1.8, 1.9, 2.1, 2.4, 2.4, 3.1, 2.6, 2.6, 2.2, 1.2, 1.0, 1.0, 1.3, 1.6, 1.6, 1.9, 1.8, 1.6, 1.3, 1.4, 1.6, 1.1, 1.6, 1.0, 1.4, 1.1, 1.1, 1.0, 0.8, 0.6, 0.5, 1.0, 0.6, 0.6, 0.4, 0.4, 0.5, 0.7, 0.4, 0.3, 0.4, 0.2, 0.1, 0.2, 0.4, 0.2, 0.5, 0.2, 0.2, 0.2, 0.2, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1], "minshawi": [0.8, 125.4, 79.5, 78.9, 61.6, 61.1, 66.7, 27.2, 49.6, 39.7, 43.9, 41.2, 17.6, 17.1, 13.1, 34.0, 29.3, 32.1, 19.3, 24.8, 26.3, 25.3, 21.6, 26.7, 16.5, 24.7, 22.4, 27.1, 19.0, 15.8, 9.7, 6.8, 25.3, 16.5, 15.3, 14.5, 19.1, 15.3, 23.0, 21.9, 14.8, 15.5, 15.6, 6.6, 8.9, 11.0, 9.9, 11.0, 7.2, 6.8, 6.7, 5.7, 9.5, 6.9, 8.1, 9.6, 13.0, 9.1, 8.7, 7.2, 4.1, 3.2, 3.5, 4.4, 5.7, 5.6, 6.4, 6.5, 6.0, 5.0, 5.1, 5.8, 4.2, 5.7, 3.6, 6.1, 4.8, 4.8, 4.5, 3.6, 2.5, 2.0, 4.3, 2.7, 2.7, 1.6, 1.8, 2.3, 3.5, 2.0, 1.5, 2.0, 1.1, 0.7, 0.9, 1.7, 0.8, 2.4, 1.0, 1.0, 1.0, 0.8, 0.4, 0.9, 0.6, 0.5, 0.7, 0.3, 0.7, 0.5, 0.6, 0.3, 0.5, 0.6], "tablawi": [0.8, 125.2, 80.0, 81.1, 61.7, 70.8, 66.8, 24.7, 51.4, 39.4, 40.1, 37.1, 15.7, 15.4, 13.5, 33.1, 31.2, 28.4, 17.9, 24.2, 22.6, 23.8, 22.8, 27.3, 17.0, 27.1, 22.9, 25.5, 16.9, 17.2, 10.4, 7.7, 25.7, 16.5, 13.6, 13.7, 21.7, 17.3, 81.9, 29.1, 19.1, 19.4, 21.0, 8.5, 9.2, 12.2, 10.9, 11.3, 7.7, 7.3, 7.8, 7.3, 7.4, 8.4, 10.6, 8.8, 10.6, 9.5, 8.9, 7.5, 4.3, 3.0, 3.3, 4.6, 5.3, 4.9, 6.6, 7.0, 6.3, 5.7, 4.9, 5.4, 4.2, 6.0, 3.9, 6.0, 5.3, 4.3, 4.2, 3.7, 2.6, 2.1, 4.5, 2.7, 3.4, 2.0, 2.2, 2.9, 4.3, 2.5, 1.8, 2.4, 1.3, 0.8, 1.2, 2.1, 0.9, 2.7, 1.2, 1.4, 1.3, 1.1, 0.6, 1.1, 0.9, 0.8, 1.1, 0.5, 1.0, 0.7, 0.8, 0.4, 0.7, 0.9], "alafasy": [0.8, 115.1, 71.0, 73.0, 57.5, 66.2, 75.9, 27.8, 55.3, 41.1, 42.3, 38.5, 18.6, 18.7, 14.6, 38.6, 32.3, 30.5, 19.6, 24.8, 24.0, 27.1, 22.7, 28.1, 16.8, 28.0, 24.0, 29.1, 19.4, 17.9, 10.9, 8.0, 26.6, 17.4, 16.1, 16.2, 22.1, 16.3, 24.9, 23.9, 17.7, 17.9, 18.7, 8.8, 9.9, 14.6, 11.3, 11.0, 7.7, 8.5, 8.3, 7.4, 7.0, 7.4, 10.4, 10.9, 12.3, 9.4, 9.6, 6.9, 4.5, 3.3, 3.9, 5.0, 5.5, 5.5, 7.0, 7.0, 6.2, 4.9, 4.3, 5.1, 3.7, 5.0, 3.2, 4.8, 4.4, 4.5, 3.9, 3.4, 2.4, 2.1, 4.7, 2.5, 3.0, 1.5, 1.7, 2.1, 3.3, 1.8, 1.3, 1.7, 1.0, 0.7, 1.0, 1.5, 0.7, 1.9, 0.9, 1.1, 1.0, 1.0, 0.4, 0.9, 0.7, 0.7, 0.9, 0.4, 0.8, 0.5, 0.6, 0.3, 0.5, 0.8], "yasser": [0.7, 110.6, 66.8, 14.3, 52.2, 55.3, 65.0, 29.8, 47.6, 33.3, 36.1, 32.5, 14.8, 16.6, 12.5, 32.1, 27.5, 26.6, 17.4, 22.2, 21.6, 22.4, 19.2, 23.8, 15.9, 23.6, 21.3, 24.5, 18.0, 14.6, 9.4, 7.6, 23.3, 16.0, 15.1, 14.0, 15.6, 13.0, 21.1, 22.0, 14.6, 14.9, 15.0, 6.5, 9.4, 11.5, 10.2, 10.0, 4.9, 7.4, 6.3, 5.5, 5.9, 6.2, 8.1, 8.1, 11.0, 8.3, 8.6, 6.6, 3.9, 3.0, 3.2, 4.5, 5.3, 4.7, 5.8, 5.2, 6.3, 4.5, 4.1, 4.6, 3.4, 4.4, 3.0, 5.3, 3.7, 3.9, 3.4, 2.8, 1.9, 1.9, 3.0, 1.8, 1.9, 1.1, 1.2, 1.6, 2.6, 1.4, 0.9, 1.4, 0.7, 0.4, 0.6, 1.1, 0.7, 1.9, 0.9, 0.7, 0.8, 0.6, 0.3, 0.6, 0.4, 0.3, 0.4, 0.2, 0.6, 0.3, 0.4, 0.2, 0.3, 0.6], "maher": [0.3, 49.5, 27.6, 29.6, 47.1, 23.0, 26.9, 10.0, 19.8, 14.1, 15.1, 13.8, 6.5, 19.6, 5.0, 15.4, 11.9, 10.7, 16.2, 10.9, 9.3, 10.2, 8.4, 11.7, 7.3, 11.2, 9.3, 11.7, 7.2, 6.4, 4.0, 2.9, 10.2, 6.8, 6.1, 5.3, 7.1, 5.7, 8.6, 9.3, 6.6, 6.6, 7.3, 3.1, 4.2, 5.1, 4.5, 4.3, 2.9, 2.9, 3.0, 2.6, 2.8, 2.8, 3.4, 3.7, 4.6, 3.9, 4.1, 3.0, 1.9, 1.4, 1.6, 2.3, 2.3, 2.1, 2.5, 2.5, 2.3, 1.9, 1.8, 2.2, 1.7, 2.1, 1.4, 6.9, 3.2, 1.7, 1.5, 1.3, 0.9, 0.7, 1.5, 0.9, 0.9, 0.5, 0.6, 0.8, 1.2, 0.7, 0.5, 0.6, 0.4, 0.7, 0.9, 0.6, 0.3, 0.8, 0.4, 0.7, 0.4, 0.3, 0.2, 0.4, 0.3, 0.2, 0.3, 0.2, 0.3, 0.2, 0.3, 0.2, 0.2, 0.3], "sudais": [0.6, 85.9, 51.4, 54.3, 41.3, 44.3, 50.2, 18.7, 38.6, 26.5, 28.5, 26.5, 13.6, 12.5, 9.7, 27.5, 23.2, 22.7, 13.9, 18.7, 17.7, 19.1, 14.9, 20.2, 12.6, 19.6, 16.1, 20.9, 13.9, 11.7, 7.6, 5.8, 21.4, 13.5, 11.2, 12.1, 13.9, 11.2, 17.9, 17.8, 12.6, 13.4, 13.5, 5.3, 7.6, 10.8, 9.5, 8.7, 5.5, 6.3, 5.5, 4.8, 5.8, 5.8, 7.8, 6.5, 8.8, 9.0, 6.4, 5.0, 3.3, 2.6, 2.7, 3.5, 4.3, 4.1, 4.9, 4.6, 4.6, 3.4, 3.1, 4.3, 3.1, 3.9, 2.4, 3.8, 3.0, 3.3, 2.8, 2.3, 1.6, 1.2, 2.7, 1.7, 1.7, 1.1, 1.1, 1.5, 2.1, 1.1, 0.9, 1.1, 0.7, 0.4, 0.6, 1.0, 0.5, 1.4, 0.6, 0.7, 0.6, 0.5, 0.3, 0.6, 0.5, 0.4, 0.5, 0.3, 1.1, 0.4, 0.4, 0.2, 0.4, 0.4], "ghamdi": [0.6, 80.8, 45.1, 50.2, 34.6, 38.2, 44.1, 15.5, 33.6, 24.3, 24.7, 22.2, 10.3, 12.3, 9.6, 23.5, 19.9, 20.1, 12.1, 15.6, 17.3, 17.1, 15.1, 18.2, 11.4, 16.3, 16.2, 17.0, 13.7, 10.2, 6.5, 4.9, 17.6, 11.7, 9.9, 9.1, 12.2, 10.1, 16.2, 15.3, 10.6, 10.6, 11.5, 4.7, 6.2, 8.2, 6.8, 7.1, 4.5, 5.0, 4.8, 4.2, 4.9, 4.6, 5.9, 5.8, 7.7, 6.1, 5.8, 4.8, 2.9, 2.2, 2.3, 3.1, 3.7, 3.4, 4.4, 4.1, 3.8, 3.2, 3.0, 3.5, 2.7, 3.4, 2.1, 3.3, 2.8, 2.8, 2.5, 2.1, 1.4, 1.2, 2.6, 1.5, 1.6, 0.9, 0.9, 1.3, 2.0, 1.1, 0.8, 1.1, 0.6, 0.4, 0.6, 1.0, 0.4, 1.3, 0.6, 0.7, 0.6, 0.5, 0.3, 0.5, 0.4, 0.4, 0.5, 0.2, 0.5, 0.3, 0.4, 0.2, 0.3, 0.4], "ajmi": [0.8, 127.9, 82.3, 36.8, 60.9, 65.4, 68.4, 28.2, 54.7, 41.3, 43.2, 40.7, 19.4, 19.5, 19.5, 43.3, 31.5, 31.0, 21.0, 28.6, 28.1, 29.8, 23.6, 31.1, 19.6, 32.7, 28.1, 32.6, 24.3, 20.4, 12.5, 9.5, 28.3, 20.0, 17.0, 15.4, 21.5, 20.6, 30.8, 28.8, 18.4, 19.1, 22.7, 11.0, 11.7, 16.9, 14.3, 13.5, 9.5, 11.1, 7.5, 6.7, 6.7, 6.8, 9.1, 9.0, 14.5, 12.4, 13.4, 9.8, 5.7, 5.6, 6.8, 7.6, 7.9, 7.7, 9.1, 9.0, 9.5, 8.1, 6.0, 7.3, 6.0, 9.1, 4.9, 7.8, 5.0, 5.1, 4.1, 3.2, 2.2, 1.8, 4.1, 2.6, 2.7, 1.4, 1.6, 2.4, 3.1, 1.7, 1.3, 1.6, 0.9, 0.5, 0.8, 1.4, 0.7, 2.1, 0.8, 0.9, 0.8, 0.7, 0.3, 0.7, 0.5, 0.4, 0.6, 0.3, 0.7, 0.4, 0.5, 0.2, 0.4, 0.4]};
        var BASE = { husary: 'mahmoud-husary/r1', abdulbasit: 'abdulbasit-abdulsamad/r3', minshawi: 'muhammad-minshawi/r1', tablawi: 'muhammad-tablawi/r1', alafasy: 'mishary-alafasy/r1', yasser: 'yasser-dosari/r1', maher: 'maher-muaiqly/r1', sudais: 'abdulrahman-sudais/r1', ghamdi: 'saad-ghamdi/r1', ajmi: 'ahmad-ajmi/r1' };
        var st = read('listen.v1', null) || {};
        if (!BASE[st.r]) st.r = 'husary';
        if (st.auto === undefined) st.auto = true;
        sel.value = st.r;
        var audio = new Audio(), cur = 0, seeking = false, built = false;
        audio.preload = 'none';
        var now = $('ls-now'), title = $('ls-title'), sub = $('ls-sub'), seek = $('ls-seek'), msg = $('ls-msg'), play = $('ls-play'), auto = $('ls-auto');
        var volW = $('ls-vol'), volR = $('ls-vol-r');
        var spBtn = $('ls-speed'), repBtn = $('ls-rep');
        var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
        if (SPEEDS.indexOf(st.sp) < 0) st.sp = 1;
        var lastSave = 0, pendingSeek = 0;
        function paintExtra() {
            if (spBtn) spBtn.textContent = arNum(String(st.sp).replace('.', '٫')) + '× السرعة';
            if (repBtn) { repBtn.classList.toggle('on', !!st.rep); repBtn.setAttribute('aria-pressed', st.rep ? 'true' : 'false'); }
            try { audio.playbackRate = st.sp; } catch (e) { /* ignore */ }
        }
        function save() { store('listen.v1', st); }
        function pad3(n) { return ('00' + n).slice(-3); }
        function url(n) { return 'https://cdn.mp3quran.net/audio/' + BASE[st.r] + '/' + pad3(n) + '.mp3'; }
        function mb(n) { var arr = SIZES[st.r]; if (!arr) return ''; var v = arr[n - 1]; return v ? arNum(String(v).replace('.', '٫')) + ' ميجا' : ''; }
        function fmt(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
        function say(t) { msg.textContent = t || ''; msg.hidden = !t; }
        function paintAuto() { auto.setAttribute('aria-checked', st.auto ? 'true' : 'false'); auto.classList.toggle('on', st.auto); }
        var ICON_PLAY = '<svg viewBox="0 0 24 24" width="27" height="27" aria-hidden="true"><path d="M9.2 6.8 17.6 12l-8.4 5.2z" fill="currentColor" stroke="currentColor" stroke-width="2.9" stroke-linejoin="round"/></svg>';
        var ICON_PAUSE = '<svg viewBox="0 0 24 24" width="27" height="27" aria-hidden="true"><path d="M8.4 6.6v10.8M15.6 6.6v10.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
        function build() {
            list.innerHTML = '';
            NAMES.forEach(function (nm, i) {
                var n = i + 1, b = document.createElement('button');
                b.type = 'button'; b.className = 'ls-item'; b.setAttribute('data-n', n);
                b.innerHTML = '<span class="ls-num"></span><span class="ls-name"></span><span class="ls-size"></span>';
                b.children[0].textContent = arNum(n);
                b.children[1].textContent = 'سورة ' + nm;
                b.children[2].textContent = mb(n);
                list.appendChild(b);
            });
            built = true;
        }
        function paint() {
            var items = list.querySelectorAll('.ls-item');
            for (var i = 0; i < items.length; i++) items[i].classList.toggle('on', Number(items[i].getAttribute('data-n')) === cur && !audio.paused);
            play.innerHTML = audio.paused ? ICON_PLAY : ICON_PAUSE;
        }
function setSrc(n, done) { audio.src = url(n); try { audio.playbackRate = st.sp; } catch (e) { /* ignore */ } done(); }
        function load(n, go) {
            if (n < 1 || n > 114) return;
            cur = n; if (st.s !== n) { st.ps = 0; } st.s = n; st.pr = st.r; save();
            var pend = pendingSeek; pendingSeek = 0;
            if (pend) audio.addEventListener('loadedmetadata', function f() { audio.removeEventListener('loadedmetadata', f); try { if (pend < audio.duration - 3) audio.currentTime = pend; } catch (e) { /* ignore */ } });
            if (go && window.__stStop) window.__stStop();
            now.hidden = false;
            title.textContent = 'سورة ' + NAMES[n - 1];
            if (sub) sub.textContent = sel.options[sel.selectedIndex].text + (mb(n) ? ' · ' + mb(n) : '');
            seek.value = 0; $('ls-cur').textContent = '0:00'; $('ls-dur').textContent = '0:00';
            say(SIZES[st.r][n - 1] > 60 ? 'السورة دي كبيرة (' + mb(n) + ') وممكن تاخد من الباقة لو مش على واي فاي.' : '');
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
            if (n === cur && audio.src) { if (audio.paused) audio.play(); else audio.pause(); } else load(n, true);
        });
        window.__lsStop = function () { try { audio.pause(); paint(); } catch (e) { } };
        play.addEventListener('click', function () {
            if (!audio.src) { if (st.s && st.pr === st.r && st.ps > 5) pendingSeek = st.ps; load(st.s || 1, true); return; }
            if (audio.paused) { if (window.__stStop) window.__stStop(); var p = audio.play(); if (p && p.catch) p.catch(function () { }); } else audio.pause();
        });
        $('ls-next').addEventListener('click', function () { load(cur + 1, true); });
        $('ls-prev').addEventListener('click', function () { load(cur - 1, true); });
        if (spBtn) spBtn.addEventListener('click', function () { st.sp = SPEEDS[(SPEEDS.indexOf(st.sp) + 1) % SPEEDS.length]; save(); paintExtra(); });
        if (repBtn) repBtn.addEventListener('click', function () { st.rep = !st.rep; save(); paintExtra(); });
        function skip(d) { if (!audio.src || !audio.duration) return; audio.currentTime = Math.max(0, Math.min(audio.duration - 1, audio.currentTime + d)); }
        if ($('ls-back')) $('ls-back').addEventListener('click', function () { skip(-15); });
        if ($('ls-fwd')) $('ls-fwd').addEventListener('click', function () { skip(15); });
        auto.addEventListener('click', function () { st.auto = !st.auto; save(); paintAuto(); });
        if (volW && volR) {
            var iosVol = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
            if (iosVol) volW.hidden = true;
            else {
                var paintVol = function () { try { volR.style.setProperty('--p', volR.value + '%'); } catch (e) { /* ignore */ } };
                paintVol();
                volR.addEventListener('input', function () { try { audio.volume = Number(volR.value) / 100; } catch (e) { /* ignore */ } paintVol(); });
            }
        }
        sel.addEventListener('change', function () {
            st.r = sel.value; save();
            var items = list.querySelectorAll('.ls-item');
            for (var i = 0; i < items.length; i++) items[i].children[2].textContent = mb(i + 1);
            if (cur) { var wasPlaying = !audio.paused, t = audio.currentTime; load(cur, wasPlaying); audio.addEventListener('loadedmetadata', function f() { audio.removeEventListener('loadedmetadata', f); try { audio.currentTime = t; } catch (e) { /* ignore */ } }); }
        });
        seek.addEventListener('input', function () { seeking = true; paintSeek(Number(seek.value) / 10); });
        seek.addEventListener('change', function () { if (audio.duration) audio.currentTime = audio.duration * seek.value / 1000; seeking = false; });
        function paintSeek(pct) { try { seek.style.setProperty('--p', Math.max(0, Math.min(100, pct)) + '%'); } catch (e) { /* ignore */ } }
        audio.addEventListener('timeupdate', function () {
            if (!seeking && audio.duration) seek.value = Math.round(audio.currentTime / audio.duration * 1000);
            $('ls-cur').textContent = fmt(audio.currentTime);
            paintSeek(Number(seek.value) / 10);
            var t = Date.now();
            if (!audio.paused && t - lastSave > 4000) { lastSave = t; st.ps = Math.floor(audio.currentTime); st.pr = st.r; save(); }
        });
        audio.addEventListener('loadedmetadata', function () { $('ls-dur').textContent = fmt(audio.duration); });
        audio.addEventListener('play', function () { say(''); paint(); });
        audio.addEventListener('pause', paint);
        audio.addEventListener('ended', function () { st.ps = 0; save(); if (st.rep) { audio.currentTime = 0; var rp = audio.play(); if (rp && rp.catch) rp.catch(function () { paint(); }); return; } if (st.auto && cur < 114) load(cur + 1, true); else paint(); });
        audio.addEventListener('error', function () {
            paint();
            say(navigator.onLine === false ? 'مفيش نت دلوقتي. الصوت محتاج اتصال، جرّب تاني لما النت يرجع.' : 'مش قادر أشغّل الصوت دلوقتي. ممكن مصدر الصوت واقف مؤقتاً، جرّب بعد شوية أو اختار قارئ تاني.');
        });
        // old offline-download data: free the space once
        try { if (window.caches) caches.delete('quran-audio-v1'); if (window.indexedDB) indexedDB.deleteDatabase('azan-dl'); localStorage.removeItem('listen.off.v1'); } catch (e) { /* ignore */ }
        build(); paintAuto(); paintExtra();
        if (st.s) { cur = st.s; }
    })();

    if (needCity) {
        setStatus('اختار مدينتك علشان تظهر المواقيت.');
        var pickBtn = document.createElement('button');
        pickBtn.type = 'button';
        pickBtn.className = 'btn';
        pickBtn.style.marginTop = '10px';
        pickBtn.textContent = 'اختار مدينتك';
        pickBtn.addEventListener('click', openCityList);
        $('status').appendChild(document.createElement('br'));
        $('status').appendChild(pickBtn);
        var sk0 = $('skeleton'); if (sk0) sk0.hidden = true;
        setTimeout(openCityList, 600);
    } else {
        load();
    }

    setInterval(function () {
        var now = new Date();
        if (!needCity && stampOf(now) !== stampOf(state.now)) load();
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
        var key = (OFFC[COUNTRY] ? COUNTRY.toLowerCase() + '-' : '') + y + '-' + m;
        if (hijriMonths[key]) return Promise.resolve(hijriMonths[key]);
        if (OFFC[COUNTRY]) {
            return saHijriTable(COUNTRY).then(function (tab) {
                var i = -1;
                for (var q = 0; q < tab.length; q++) if (tab[q][1] === y && tab[q][2] === m) { i = q; break; }
                if (i < 0 || i === tab.length - 1) throw new Error('sa-hijri-range');
                var a = tab[i][0].split('-'), b = tab[i + 1][0].split('-');
                var u = Date.UTC(+a[0], +a[1] - 1, +a[2]), end = Date.UTC(+b[0], +b[1] - 1, +b[2]);
                var days = [], hd = 1;
                for (; u < end; u += 864e5, hd++) {
                    var g = new Date(u);
                    days.push({ hd: hd, gd: g.getUTCDate(), gm: g.getUTCMonth() + 1, gy: g.getUTCFullYear() });
                }
                hijriMonths[key] = days;
                try { store('hijriMonths.v1', hijriMonths); } catch (e) { /* full */ }
                return days;
            });
        }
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
        ctx.fillText('Made By Ahmed Mohamed', W / 2, H - 80); ctx.globalAlpha = 1;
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
        var list = tab === 'morning' ? MORNING : (tab === 'night' ? NIGHT : EVENING);
        return list.every(function (d) { return (adhkarDone[tab + '-' + d.id] || 0) >= d.count; });
    }

    /* ---------- تشجيع وتحفيل: رسالة قصيرة + كونفتي خفيف ---------- */
    var CHEERS = ['ما شاء الله، استمر', 'بارك الله فيك', 'ثبّتك الله، كمّل', 'ما شاء الله، ماشي كويس', 'جزاك الله خير'];
    var cheerN = 0, cheerTimer = null, dayPrev = null, dayPrevStamp = '', dayLastStreak = -1;
    var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    function cheerToast(text, strong) {
        var t = $('cheer');
        if (!t) {
            t = document.createElement('div'); t.id = 'cheer'; t.className = 'cheer';
            t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
            document.body.appendChild(t);
        }
        t.textContent = text;
        t.classList.toggle('strong', !!strong);
        void t.offsetWidth;
        t.classList.add('on');
        if (cheerTimer) clearTimeout(cheerTimer);
        cheerTimer = setTimeout(function () { t.classList.remove('on'); }, strong ? 3400 : 1900);
    }
    /* ---------- تحية الفتح: سطر صغير بيظهر ٥ ثواني مرة في الزيارة ---------- */
    function greetingFor(h, day, hm, hp) {
        if (hp && hp.m === 12 && hp.d === 9) return '\ud83e\udd32 لا تنسَ الدعاء، فهو يوم عظيم.';
        if (hp && hp.m === 12 && hp.d >= 1 && hp.d <= 8) return '\u2728 أيام مباركة، أكثر فيها من الذكر والعمل الصالح.';
        if (hm === 9) return '🌙 رمضان كريم تقبّل الله صيامك وقيامك';
        if (day === 5) return '🕌 جمعة مباركة، أكثر من الصلاة على النبي ﷺ.';
        if (h >= 3 && h < 6) return '🌅 مع نسمات الفجر نسأل الله لك راحة البال';
        if (h >= 6 && h < 11) return '☀️ أسعد الله صباحك وبارك لك في يومك';
        if (h >= 11 && h < 16) return '🌤️ رزقك الله بركة الوقت وراحة القلب';
        if (h >= 16 && h < 19) return '🌇 لا تنسى نصيبك من ذكر الله';
        return 'ليلة هادئة وقلب مطمئن بذكر الله';
    }
    var greetTried = 0;
    function showGreeting() {
        try { if (sessionStorage.getItem('greet.v1')) return; } catch (e) { return; }
        var mfEl = $('mushaf');
        if (mfEl && !mfEl.hidden) return;
        var hp = hijriToday();
        if (!hp && greetTried < 6) { greetTried++; setTimeout(showGreeting, 700); return; }
        try { sessionStorage.setItem('greet.v1', '1'); } catch (e) { return; }
        var now = new Date();
        var g = document.createElement('div');
        g.id = 'greet'; g.className = 'greet';
        g.setAttribute('role', 'status'); g.setAttribute('aria-live', 'polite');
        g.textContent = greetingFor(now.getHours(), now.getDay(), hp ? hp.m : 0, hp);
        document.body.appendChild(g);
        void g.offsetWidth;
        g.classList.add('on');
        setTimeout(function () { g.classList.remove('on'); setTimeout(function () { if (g.parentNode) g.parentNode.removeChild(g); }, 400); }, 5000);
    }
    setTimeout(showGreeting, 1500);

    function confetti(big) {
        if (REDUCED) return;
        var cv = document.createElement('canvas');
        var W = window.innerWidth, H = window.innerHeight;
        cv.width = W; cv.height = H;
        cv.setAttribute('aria-hidden', 'true');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60';
        document.body.appendChild(cv);
        var g = cv.getContext('2d'), cols = ['#f4c542', '#2fbf8f', '#ff6fa8', '#5aa9ff', '#ffffff', '#ff9f43'];
        var n = big ? 110 : 70, ps = [], i;
        for (i = 0; i < n; i++) {
            ps.push({ x: W * (0.15 + Math.random() * 0.7), y: H * 0.35, vx: (Math.random() - 0.5) * 9, vy: -4 - Math.random() * 9,
                w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length] });
        }
        var bl = [];
        if (big) for (i = 0; i < 7; i++) bl.push({ x: W * (0.08 + i * 0.14), y: H + 40 + Math.random() * 120, vy: 1.6 + Math.random() * 1.2, r: 16 + Math.random() * 8, c: cols[i % cols.length] });
        var t0 = Date.now(), life = big ? 3600 : 2400;
        (function frame() {
            var age = Date.now() - t0;
            g.clearRect(0, 0, W, H);
            g.globalAlpha = age > life - 600 ? Math.max(0, (life - age) / 600) : 1;
            ps.forEach(function (p) {
                p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
                g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
            });
            bl.forEach(function (b) {
                b.y -= b.vy; g.fillStyle = b.c;
                g.beginPath(); g.ellipse(b.x, b.y, b.r * 0.8, b.r, 0, 0, 6.2832); g.fill();
                g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(b.x, b.y + b.r); g.lineTo(b.x - 4, b.y + b.r + 26); g.stroke();
            });
            if (age < life) requestAnimationFrame(frame); else if (cv.parentNode) cv.parentNode.removeChild(cv);
        })();
    }
    var MILES = { 3: '٣ أيام ورا بعض، ما شاء الله استمر', 7: 'أسبوع كامل ورا بعض، بارك الله فيك', 30: '٣٠ يوم ورا بعض، ما شاء الله تبارك الله، ثبّتك الله' };
    function dayCelebrate(today, items, manual, done, st) {
        var nowOk = {};
        items.forEach(function (it) { nowOk[it.t] = !!(it.id ? manual.indexOf(it.id) > -1 : it.ok); });
        var first = dayPrev === null || dayPrevStamp !== today;
        var fresh = 0;
        if (!first) items.forEach(function (it) { if (nowOk[it.t] && !dayPrev[it.t]) fresh++; });
        var wasFull = dayLastDone === items.length;
        dayPrev = nowOk; dayPrevStamp = today;
        var prevStreak = dayLastStreak; dayLastStreak = st;
        if (first) { dayLastDone = done; return; }
        var mile = (st !== prevStreak && prevStreak > -1 && MILES[st]) ? st : 0;
        var milDone = read('daymile.v1', {}) || {};
        if (mile && milDone[mile] === today) mile = 0;
        var full = done === items.length && !wasFull && dayCelebrated !== today;
        dayLastDone = done;
        if (mile) { milDone[mile] = today; store('daymile.v1', milDone); }
        if (full) dayCelebrated = today;
        if (mile) { cheerToast(MILES[mile], true); buzz([50, 70, 50, 70, 120]); confetti(true); }
        else if (full) { cheerToast('ما شاء الله، كمّلت يومك كله. استمر', true); buzz([45, 60, 45]); confetti(true); replayClass($('myday') && $('myday').querySelector('.panel'), 'day-glow', 1400); }
        else if (fresh) { cheerToast(CHEERS[cheerN++ % CHEERS.length], false); buzz(30); }
    }
    var dayPopId = '', dayLastDone = -1, dayCelebrated = '';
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
            b.className = 'day-item' + (ok ? ' on' : '') + (ok && it.id && it.id === dayPopId ? ' pop' : '');
            b.innerHTML = '<span class="plog-tick" aria-hidden="true">' + (ok ? '✓' : '') + '</span><span class="day-name"></span><span class="day-det"></span>';
            b.children[1].textContent = it.t;
            b.children[2].textContent = ok && it.d ? it.d : (it.d || '');
            if (it.id) {
                b.setAttribute('aria-pressed', ok ? 'true' : 'false');
                b.addEventListener('click', function () {
                    var cur = dayPlan[today] || [], i = cur.indexOf(it.id);
                    if (i > -1) cur.splice(i, 1); else { cur.push(it.id); dayPopId = it.id; }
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
        var doneLabel = done === 1 ? 'مهمة واحدة' : done === 2 ? 'مهمتين' : done <= 10 ? arNum(done) + ' مهام' : arNum(done) + ' مهمة';
        $('day-sum').textContent = done === items.length
            ? 'كمّلت كل مهام النهارده. تقبّل الله.'
            : done === 0 ? 'ابدأ بأول مهمة النهارده.'
            : 'كمّلت ' + doneLabel + ' من ' + arNum(items.length) + ' النهارده.';
        try {
            var msg = $('day-msg');
            if (msg) {
                var r = done / items.length;
                msg.textContent = done === items.length ? 'حافظ على نفس الهمّة بكرة.'
                    : r === 0 ? 'ابدأ بأي مهمة. أحب الأعمال إلى الله أدومها وإن قلّ (متفق عليه).'
                    : r < 0.5 ? 'بداية حلوة. كمّل خطوة خطوة.'
                    : 'فاضل القليل، ربنا يعينك.';
            }
            var st = 0, dd = new Date(now.getTime());
            if (!(dayLog[today] && dayLog[today].d > 0)) dd.setDate(dd.getDate() - 1);
            while (dayLog[stampOf(dd)] && dayLog[stampOf(dd)].d > 0 && st < 400) { st++; dd.setDate(dd.getDate() - 1); }
            dayCelebrate(today, items, manual, done, st);
            var se = $('day-streak');
            if (se) {
                se.hidden = st < 2;
                var streakDays = st === 2 ? 'ليومين متتاليين' : st <= 10 ? 'لـ' + arNum(st) + ' أيام متتالية' : 'لـ' + arNum(st) + ' يوم متتالي';
                var throughYesterday = !(dayLog[today] && dayLog[today].d > 0);
                se.textContent = st < 2 ? '' : 'مهمة واحدة على الأقل كل يوم، ' + streakDays + (throughYesterday ? ' لحد امبارح' : '') + '.';
            }
        } catch (e) { /* encouragement is optional */ }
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

    /* ---------- المزيد: قايمة + ابنِ جنتك ---------- */
    var JANNAH = [
        { id: 'subhan100', text: 'سبحان الله', goal: 100,
          note: 'الحديث قال «مئة تسبيحة»، والتسبيح هو قول سبحان الله.',
          fadl: [{ t: 'قال النبي ﷺ: أيعجز أحدكم أن يكسب كل يوم ألف حسنة؟ يسبّح مئة تسبيحة، فيُكتب له ألف حسنة أو يُحَطّ عنه ألف خطيئة.', s: 'صحيح مسلم (٢٦٩٨) — صحيح' }] },
        { id: 'nakhla', text: 'سبحان الله العظيم وبحمده', goal: 33, own: true,
          fadl: [{ t: 'من قالها غُرست له نخلة في الجنة.', s: 'سنن الترمذي (٣٤٦٤) — صححه الألباني' }] },
        { id: 'ghiras', text: 'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر', goal: 33, own: true,
          fadl: [
            { t: 'قال النبي ﷺ: لقيت إبراهيم ليلة أُسري بي فقال: أقرئ أمتك مني السلام، وأخبرهم أن الجنة طيبة التربة، عذبة الماء، وأنها قيعان، وأن غراسها: هذه الكلمات.', s: 'سنن الترمذي (٣٤٦٢) — حسن' },
            { t: 'هي أحب الكلام إلى الله.', s: 'صحيح مسلم (٢١٣٧) — صحيح' },
            { t: 'قولها أحب إلى النبي ﷺ مما طلعت عليه الشمس.', s: 'صحيح مسلم (٢٦٩٥) — صحيح' }] },
        { id: 'lahawla', text: 'لا حول ولا قوة إلا بالله', goal: 33, own: true,
          fadl: [{ t: 'قال النبي ﷺ: ألا أدلك على كلمة من كنوز الجنة؟ هي: لا حول ولا قوة إلا بالله.', s: 'متفق عليه: البخاري (٦٣٨٤)، مسلم (٢٧٠٤)' }] },
        { id: 'sub100', text: 'سبحان الله وبحمده', goal: 100,
          fadl: [{ t: 'من قالها في يوم مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر.', s: 'متفق عليه: البخاري (٦٤٠٥)، مسلم (٢٦٩١)' }] },
        { id: 'kalimatan', text: 'سبحان الله وبحمده، سبحان الله العظيم', goal: 33, own: true,
          fadl: [{ t: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.', s: 'متفق عليه: البخاري (٦٤٠٦)، مسلم (٢٦٩٤)' }] },
        { id: 'tahlil', text: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', goal: 100,
          fadl: [{ t: 'من قالها في يوم مئة مرة كانت له عدل عشر رقاب، وكُتبت له مئة حسنة، ومُحيت عنه مئة سيئة، وكانت له حرزًا من الشيطان يومه ذلك حتى يمسي، ولم يأتِ أحد بأفضل مما جاء به إلا أحد عمل أكثر من ذلك.', s: 'متفق عليه: البخاري (٣٢٩٣)، مسلم (٢٦٩١)' }] },
        { id: 'juwayriya', text: 'سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته', goal: 3, own: true,
          fadl: [{ t: 'قال النبي ﷺ لجويرية: لقد قلتُ بعدك أربع كلمات، لو وُزنت بما قلتِ منذ اليوم لوزنتهن.', s: 'صحيح مسلم (٢٧٢٦)' }] },
        { id: 'hamd', text: 'الحمد لله', goal: 33, own: true,
          fadl: [{ t: 'الحمد لله تملأ الميزان.', s: 'صحيح مسلم (٢٢٣)' }] },
        { id: 'salat', text: 'اللهم صلِّ وسلِّم على نبينا محمد', goal: 10, own: true,
          fadl: [{ t: 'من صلى عليّ واحدة صلى الله عليه بها عشرًا.', s: 'صحيح مسلم (٤٠٨)' }] },
        { id: 'dubur', text: 'سبحان الله ×٣٣، الحمد لله ×٣٣، الله أكبر ×٣٤', goal: 100,
          steps: [[0, 'سبحان الله'], [33, 'الحمد لله'], [66, 'الله أكبر']],
          fadl: [{ t: 'معقّبات لا يخيب قائلهنّ أو فاعلهنّ دبر كل صلاة مكتوبة: ثلاث وثلاثون تسبيحة، وثلاث وثلاثون تحميدة، وأربع وثلاثون تكبيرة.', s: 'صحيح مسلم (٥٩٦)' }] },
        { id: 'istighfar', text: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك علي، وأبوء بذنبي، فاغفر لي فإنه لا يغفر الذنوب إلا أنت', goal: 1,
          fadl: [{ t: 'سيد الاستغفار. من قالها من النهار موقنًا بها فمات من يومه قبل أن يمسي فهو من أهل الجنة، ومن قالها من الليل وهو موقن بها فمات قبل أن يصبح فهو من أهل الجنة.', s: 'صحيح البخاري (٦٣٠٦)' }] },
        { id: 'radeetu', text: 'رضيتُ بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا', goal: 3, own: true,
          fadl: [{ t: 'من رضي بالله ربًّا، وبالإسلام دينًا، وبمحمد ﷺ نبيًّا، وجبت له الجنة.', s: 'صحيح مسلم (١٨٨٤)، وسنن أبي داود (١٥٢٩) — صححه الألباني' }] },
        { id: 'istaghfar', text: 'أستغفر الله', goal: 100,
          fadl: [{ t: 'قال النبي ﷺ: إنه ليُغان على قلبي، وإني لأستغفر الله في اليوم مئة مرة.', s: 'صحيح مسلم (٢٧٠٢)، وسنن أبي داود (١٥١٥) — صححه الألباني' }] },
        { id: 'istaghfar2', text: 'أستغفر الله العظيم الذي لا إله إلا هو الحيّ القيّوم وأتوب إليه', goal: 3, own: true,
          fadl: [{ t: 'من قالها غُفر له وإن كان قد فرّ من الزحف.', s: 'سنن الترمذي (٣٥٧٧)، وسنن أبي داود (١٥١٧) — صححه الألباني' }] },
        { id: 'rabbighfir', text: 'ربِّ اغفر لي وتُب عليّ، إنك أنت التوّاب الرحيم', goal: 100,
          fadl: [{ t: 'قال ابن عمر: إن كنا لنعدّ لرسول الله ﷺ في المجلس الواحد مئة مرة: ربِّ اغفر لي وتب علي إنك أنت التواب الرحيم.', s: 'سنن أبي داود (١٥١٦) — صححه الألباني' }] },
        { id: 'kaffara', text: 'سبحانك اللهم وبحمدك، أشهد أن لا إله إلا أنت، أستغفرك وأتوب إليك', goal: 1,
          fadl: [{ t: 'تُقال في آخر المجلس، وقال النبي ﷺ: إنها كفّارة لما يكون في المجلس.', s: 'صحيح الترغيب (١٥١٧) — صححه الألباني' }] },
        { id: 'afterprayer', text: 'أستغفر الله', goal: 3,
          fadl: [{ t: 'كان رسول الله ﷺ إذا انصرف من صلاته استغفر ثلاثًا، وقال: اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام.', s: 'صحيح مسلم (٥٩١)' }] },
        { id: 'dhunnun', text: 'لا إله إلا أنت سبحانك إني كنت من الظالمين', goal: 3, own: true,
          fadl: [{ t: 'دعوة ذي النون: لم يدعُ بها رجل مسلم في شيء قط إلا استجاب الله له.', s: 'سنن الترمذي (٣٥٠٥) — صححه الألباني' }] },
        { id: 'hasbuna', text: 'حسبنا الله ونعم الوكيل', goal: 3, own: true,
          fadl: [{ t: 'قالها إبراهيم عليه السلام حين أُلقي في النار، وقالها محمد ﷺ حين قيل له: إن الناس قد جمعوا لكم فاخشوهم، فزادهم ذلك إيمانًا.', s: 'صحيح البخاري (٤٥٦٣)' }] },
        { id: 'afdal', text: 'لا إله إلا الله', goal: 33, own: true,
          fadl: [{ t: 'قال النبي ﷺ: أفضل الذكر لا إله إلا الله، وأفضل الدعاء الحمد لله.', s: 'سنن الترمذي (٣٣٨٣) — حسّنه الألباني' }] },
        { id: 'jannahdua', text: 'اللهم إني أسألك الجنة، وأعوذ بك من النار', goal: 3,
          note: 'الحديث ما حدّدش صيغة معيّنة، ودي صيغة بسيطة بالمعنى.',
          fadl: [{ t: 'من سأل الله الجنة ثلاث مرات قالت الجنة: اللهم أدخله الجنة، ومن استجار من النار ثلاث مرات قالت النار: اللهم أجره من النار.', s: 'سنن الترمذي (٢٥٧٢) — صححه الألباني' }] },
        { id: 'nawm', text: 'سبحان الله ×٣٣، الحمد لله ×٣٣، الله أكبر ×٣٤ (عند النوم)', goal: 100,
          steps: [[0, 'سبحان الله'], [33, 'الحمد لله'], [66, 'الله أكبر']],
          fadl: [{ t: 'قال النبي ﷺ لعلي وفاطمة: إذا أخذتما مضاجعكما فكبّرا أربعًا وثلاثين، وسبّحا ثلاثًا وثلاثين، واحمدا ثلاثًا وثلاثين، فهو خير لكما مما سألتماه (خادم).', s: 'صحيح البخاري (٣١١٣، ٥٣٦١)' }] },
        { id: 'kabira', text: 'الله أكبر كبيرًا، والحمد لله كثيرًا، وسبحان الله بكرةً وأصيلًا', goal: 3, own: true,
          fadl: [{ t: 'قال النبي ﷺ: عجبتُ لها، فُتحت لها أبواب السماء. قال ابن عمر: فما تركتهنّ منذ سمعت رسول الله ﷺ يقول ذلك.', s: 'صحيح مسلم (٦٠١)' }] },
        { id: 'rabbana', text: 'ربنا ولك الحمد، حمدًا كثيرًا طيبًا مباركًا فيه', goal: 3, own: true,
          fadl: [{ t: 'قال النبي ﷺ: رأيتُ بضعة وثلاثين مَلَكًا يبتدرونها، أيهم يكتبها أول.', s: 'صحيح البخاري (٧٩٩)' }] }
    ];
    var JCAT = { istighfar: 'i', istaghfar: 'i', istaghfar2: 'i', rabbighfir: 'i', kaffara: 'i', afterprayer: 'i',
        salat: 'd', radeetu: 'd', dhunnun: 'd', hasbuna: 'd', jannahdua: 'd' };
    JANNAH.forEach(function (e) { e.cat = JCAT[e.id] || 't'; });
    var more = { cur: '' };
    function showMore(name) {
        more.cur = name || '';
        document.documentElement.setAttribute('data-more', more.cur);
        Array.prototype.forEach.call(document.querySelectorAll('[data-view="more"]'), function (el) {
            if (el === document.documentElement) return;
            var m = el.getAttribute('data-msec');
            var off = m ? (m !== more.cur) : (el.id === 'more-back' ? !more.cur : !!more.cur);
            el.classList.toggle('more-off', off);
        });
        window.scrollTo(0, 0);
    }
    (function () {
        var menu = $('more-menu');
        if (menu) menu.addEventListener('click', function (e) {
            var b = e.target.closest ? e.target.closest('[data-open]') : null;
            if (b) showMore(b.getAttribute('data-open'));
        });
        var back = $('more-back');
        if (back) back.addEventListener('click', function () { showMore(''); });
    })();

    var jan = read('jannah.v1', {});
    if (!jan || typeof jan !== 'object' || !jan.d) jan = { d: '', c: {} };
    function janDay() {
        var k = stampOf(new Date());
        if (jan.d !== k) { jan.d = k; jan.c = {}; store('jannah.v1', jan); }
    }
    function janDoneCount() {
        var n = 0;
        JANNAH.forEach(function (e) { if ((jan.c[e.id] || 0) >= e.goal) n++; });
        return n;
    }
    function renderJannahSummary() {
        var n = janDoneCount(), t = JANNAH.length;
        $('jannah-sum-n').textContent = arNum(n) + ' من ' + arNum(t);
        $('jannah-bar').style.width = Math.round(n * 100 / t) + '%';
        var rg = $('jannah-ring'); if (rg) rg.style.setProperty('--p', Math.round(n * 360 / t) + 'deg');
        var rn = $('jannah-ring-n'); if (rn) rn.textContent = arNum(n);
        $('jannah-sum-t').textContent = n === 0 ? 'ابدأ بأي ذكر، وكل ذكر ليه عدّاد يقفل لما توصل للعدد.'
            : (n === t ? 'كمّلت كل الأذكار النهارده، ربنا يتقبل منك.' : 'ذكر اتقفل النهارده. العدّادات بتبدأ من أول كل يوم.');
    }
    function renderJannahItem(e) {
        var c = jan.c[e.id] || 0, done = c >= e.goal;
        var card = $('jn-' + e.id);
        card.classList.toggle('done', done);
        $('jn-c-' + e.id).textContent = arNum(c);
        $('jn-ring-' + e.id).setAttribute('data-goal', arNum(e.goal));
        $('jn-bar-' + e.id).style.width = Math.min(100, Math.round(c * 100 / e.goal)) + '%';
        $('jn-ring-' + e.id).style.setProperty('--p', Math.min(360, Math.round(c * 360 / e.goal)) + 'deg');
        var btn = $('jn-b-' + e.id);
        var label = 'سجّل';
        if (e.steps && !done) {
            for (var i = 0; i < e.steps.length; i++) if (c >= e.steps[i][0]) label = e.steps[i][1];
        }
        btn.textContent = done ? 'تمّت ✓' : label;
        btn.disabled = done;
        $('jn-r-' + e.id).hidden = c === 0;
    }
    function buildJannah() {
        var host = $('jannah-list');
        if (!host || host.getAttribute('data-built')) return;
        host.setAttribute('data-built', '1');
        janDay();
        JANNAH.forEach(function (e) {
            var card = document.createElement('div');
            card.className = 'jn-card';
            card.id = 'jn-' + e.id;
            card.setAttribute('data-cat', e.cat);
            var txt = document.createElement('p');
            txt.className = 'jn-text';
            txt.textContent = e.text;
            card.appendChild(txt);
            e.fadl.forEach(function (f) {
                var p = document.createElement('p'); p.className = 'jn-fadl'; p.textContent = f.t;
                var s = document.createElement('p'); s.className = 'jn-src'; s.textContent = f.s;
                card.appendChild(p); card.appendChild(s);
            });
            var row = document.createElement('div'); row.className = 'jn-row';
            var ring = document.createElement('span'); ring.className = 'jn-ring'; ring.id = 'jn-ring-' + e.id;
            var cnt = document.createElement('span'); cnt.className = 'jn-count'; cnt.id = 'jn-c-' + e.id; ring.appendChild(cnt);
            var b = document.createElement('button'); b.type = 'button'; b.className = 'btn primary jn-btn'; b.id = 'jn-b-' + e.id;
            var r = document.createElement('button'); r.type = 'button'; r.className = 'jn-reset'; r.id = 'jn-r-' + e.id; r.textContent = 'ابدأ من الأول'; r.hidden = true;
            row.appendChild(ring); row.appendChild(b); row.appendChild(r);
            card.appendChild(row);
            var bar = document.createElement('div'); bar.className = 'jn-track';
            var fill = document.createElement('span'); fill.id = 'jn-bar-' + e.id; bar.appendChild(fill);
            card.appendChild(bar);
            var note = document.createElement('p'); note.className = 'jn-goal';
            note.textContent = e.own ? 'الحديث ما حدّدش عدد. الهدف ' + arNum(e.goal) + ' من عندنا للتنظيم بس.' : 'العدد الوارد في الحديث: ' + arNum(e.goal) + '.';
            if (e.note) note.textContent += ' ' + e.note;
            card.appendChild(note);
            host.appendChild(card);
            b.addEventListener('click', function () {
                janDay();
                var cur = jan.c[e.id] || 0;
                if (cur >= e.goal) return;
                jan.c[e.id] = cur + 1;
                store('jannah.v1', jan);
                try { logTasbeeh(); } catch (er) { /* stats */ }
                var fin = jan.c[e.id] >= e.goal;
                clickTick(fin); buzz(fin ? [45, 60, 45] : 25);
                renderJannahItem(e); renderJannahSummary();
                replayClass(card, fin ? 'milestone' : 'tap', 900);
            });
            r.addEventListener('click', function () {
                janDay(); jan.c[e.id] = 0; store('jannah.v1', jan);
                renderJannahItem(e); renderJannahSummary();
            });
            renderJannahItem(e);
        });
        renderJannahSummary();
    }
    try { buildJannah(); } catch (e) { setTimeout(function () { throw e; }, 0); }
    try {
        var chips = $('jannah-chips');
        if (chips) chips.addEventListener('click', function (ev) {
            var b = ev.target.closest ? ev.target.closest('[data-cat]') : null;
            if (!b) return;
            var cat = b.getAttribute('data-cat');
            Array.prototype.forEach.call(chips.querySelectorAll('.jn-chip'), function (x) { x.classList.toggle('on', x === b); });
            Array.prototype.forEach.call(document.querySelectorAll('#jannah-list .jn-card'), function (c) {
                c.hidden = !(cat === 'all' || c.getAttribute('data-cat') === cat);
            });
        });
    } catch (e) { /* chips */ }


    /* ---------- شارك الخير ---------- */
    try {
        var SHARE_URL = 'https://azan-eg.github.io/';
        var SHARE_MSG = 'مواقيت الصلاة في مصر والأذكار والورد في مكان واحد';
        var shCount = read('share.v1', {}) || {}, shLast = 0;
        if (typeof shCount.n !== 'number' || shCount.n < 0) shCount = { n: 0 };
        function shTimes(n) {
            if (n === 0) return '';
            if (n === 1) return 'شاركت الموقع مرة واحدة.';
            if (n === 2) return 'شاركت الموقع مرتين.';
            return 'شاركت الموقع ' + arNum(n) + (n <= 10 ? ' مرات.' : ' مرة.');
        }
        function renderShareCount() {
            if ($('share-count')) $('share-count').hidden = shCount.n < 1;
            if ($('share-cnote')) $('share-cnote').hidden = shCount.n < 1;
            if ($('share-n')) $('share-n').textContent = arNum(shCount.n);
            if ($('share-nt')) $('share-nt').textContent = shTimes(shCount.n);
        }
        function countShare() {
            var t = Date.now();
            if (t - shLast < 4000) return;
            shLast = t;
            shCount.n += 1;
            store('share.v1', shCount);
            try { fetch('https://adhan-push.ahmedmohamedgamal1o1.workers.dev/share', { method: 'POST', keepalive: true, mode: 'cors', headers: { 'content-type': 'text/plain' }, body: '1' }).catch(function () {}); } catch (e) { /* ignore */ }
            renderShareCount();
            replayClass($('share-count'), 'tap', 600);
            cheerToast('جزاك الله خير', false);
            buzz(25);
        }
        renderShareCount();
        var shSt = $('share-status');
        function shSay(t) { if (shSt) shSt.textContent = t; }
        var enc = encodeURIComponent;
        var L = {
            'share-wa': 'https://wa.me/?text=' + enc(SHARE_MSG + '\n' + SHARE_URL),
            'share-tg': 'https://t.me/share/url?url=' + enc(SHARE_URL) + '&text=' + enc(SHARE_MSG),
            'share-x': 'https://twitter.com/intent/tweet?text=' + enc(SHARE_MSG) + '&url=' + enc(SHARE_URL)
        };
        if (IN_APP && $('share-ms')) $('share-ms').style.display = 'none';
        Object.keys(L).forEach(function (id) {
            var el = $(id); if (!el) return;
            if (IN_APP) { el.hidden = true; el.style.display = 'none'; return; }
            el.href = L[id];
            el.addEventListener('click', countShare);
        });
        var cp = $('share-copy');
        var cpAuto = false;
        if (cp) cp.addEventListener('click', function () {
            if (!cpAuto) countShare();
            var done = function () { shSay('اتنسخ الرابط. الصقه في أي مكان.'); buzz(25); };
            var fallback = function () {
                try {
                    var ta = document.createElement('textarea');
                    ta.value = SHARE_URL; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
                    document.body.appendChild(ta); ta.select();
                    var ok = document.execCommand('copy'); document.body.removeChild(ta);
                    if (ok) done(); else shSay('الرابط: ' + SHARE_URL);
                } catch (e) { shSay('الرابط: ' + SHARE_URL); }
            };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(SHARE_URL).then(done, fallback);
            else fallback();
        });
        var msb = $('share-ms');
        if (msb && !IN_APP) msb.addEventListener('click', function () {
            countShare();
            var left = false, onv = function () { if (document.hidden) left = true; };
            document.addEventListener('visibilitychange', onv);
            shSay('');
            try { window.location.href = 'fb-messenger://share/?link=' + enc(SHARE_URL); } catch (e) { /* fallback below */ }
            setTimeout(function () {
                document.removeEventListener('visibilitychange', onv);
                if (!left && cp) { cpAuto = true; cp.click(); cpAuto = false; setTimeout(function () { shSay('ماسنجر ما فتحش على الجهاز ده. ' + (shSt ? shSt.textContent : '')); }, 400); }
            }, 1500);
        });
        var sm = $('share-main');
        if (sm && navigator.share && !IN_APP) {
            sm.hidden = false;
            sm.addEventListener('click', function () {
                navigator.share({ title: 'مواقيت الصلاة في مصر', text: SHARE_MSG, url: SHARE_URL }).then(countShare, function () { /* cancelled */ });
            });
        }
    } catch (e) { setTimeout(function () { throw e; }, 0); }

    /* ---------- التبويبات (كل تبويب صفحة لوحده) ---------- */
    var VIEW_IDS = ['home', 'adhkar', 'quran', 'cal', 'ach', 'more'];
    var curView = 'home';
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showView(v, noScroll) {
        if (VIEW_IDS.indexOf(v) < 0) v = 'home';
        if (v === 'cal' && COUNTRY === 'SY') v = 'home';
        curView = v;
        document.documentElement.setAttribute('data-view', v);
        if (v === 'more' && !noScroll) showMore('');
        Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (el) {
            if (el === document.documentElement) return;
            el.classList.toggle('view-off', el.getAttribute('data-view') !== v);
        });
        Array.prototype.forEach.call(document.querySelectorAll('#tabbar [data-tab]'), function (t) {
            var on = t.getAttribute('data-tab') === v;
            t.classList.toggle('on', on);
            if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
        });
        try { history.replaceState(null, '', v === 'home' ? location.pathname + location.search : location.pathname + location.search + '#' + v); } catch (e) { /* file */ }
        if (!noScroll) window.scrollTo(0, 0);
    }

    function goTo(id) {
        var el = $(id);
        if (!el) return;
        var host = el.closest ? el.closest('[data-view]') : null;
        if (host && host.getAttribute('data-view') !== curView) showView(host.getAttribute('data-view'), true);
        var ms = el.closest ? el.closest('[data-msec]') : null;
        if (ms) showMore(ms.getAttribute('data-msec'));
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
        var MORE_IDS = ['hadiths', 'qibla', 'alerts', 'install', 'stories', 'jannah', 'share', 'about', 'zoom'];
        if (VIEW_IDS.indexOf(h0) > -1) { showView(h0, true); showMore(''); }
        else if (MORE_IDS.indexOf(h0) > -1) { showView('more', true); showMore(h0); }
        else { showView('home', true); showMore(''); }
    } catch (e) { /* tabs failed */ }

    try { var qs = $('qshort'); if (qs) qs.addEventListener('click', function () { goTo('qibla'); }); } catch (e) { /* qibla shortcut */ }

    /* ---------- المصحف ---------- */
    var mf = read('mushaf.v1', null);
    if (!mf || typeof mf !== 'object') mf = {};
    if (!mf.page) mf.page = 1;
    if (!mf.size) mf.size = 26;
    if (!mf.logged) mf.logged = {};
    if (!Array.isArray(mf.bm)) mf.bm = [];
    if (!Array.isArray(mf.fav)) mf.fav = [];
    if (!Array.isArray(mf.hist)) mf.hist = [];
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

    /* ---------- قصص القرآن: الآيات من نص المصحف نفسه، والتفسير للسعدي ---------- */
    var STORIES = [
        { id: 'adam', t: 'آدم', f: 'آدم عليه السلام' },
        { id: 'nuh', t: 'نوح', f: 'نوح عليه السلام' },
        { id: 'ibrahim', t: 'إبراهيم', f: 'إبراهيم عليه السلام' },
        { id: 'yusuf', t: 'يوسف', f: 'يوسف عليه السلام' },
        { id: 'yunus', t: 'يونس', f: 'يونس عليه السلام' },
        { id: 'ayyub', t: 'أيوب', f: 'أيوب عليه السلام' },
        { id: 'sulayman', t: 'سليمان', f: 'سليمان عليه السلام' },
        { id: 'salih', t: 'صالح', f: 'صالح عليه السلام' },
        { id: 'kahf', t: 'أصحاب الكهف', f: 'أصحاب الكهف' },
        { id: 'fil', t: 'أصحاب الفيل', f: 'أصحاب الفيل' }
    ];
    var stCache = {};
    function stApplyHide() {
        var off = !!read('stories.off.v1', false);
        var row = $('st-row');
        if (row) row.classList.toggle('st-hidden', off);
        var sw = $('st-switch');
        if (sw) { sw.classList.toggle('on', !off); sw.setAttribute('aria-checked', off ? 'false' : 'true'); }
        if (off && more.cur === 'stories') showMore('');
    }
    function stGrid() {
        var g = $('st-grid');
        if (!g || g.getAttribute('data-ok')) return;
        g.setAttribute('data-ok', '1');
        STORIES.forEach(function (s) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'st-card';
            b.setAttribute('data-st', s.id);
            var img = document.createElement('img');
            img.src = 'stories/' + s.id + '-t.webp?v=' + (s.id === 'ayyub' ? 2 : 1);
            img.alt = '';
            img.loading = 'lazy';
            img.width = 320; img.height = 320;
            var sp = document.createElement('span');
            sp.textContent = s.t;
            b.appendChild(img); b.appendChild(sp);
            g.appendChild(b);
        });
    }
    function stLoad(id) {
        if (stCache[id]) return Promise.resolve(stCache[id]);
        return fetch('stories/' + id + '.json?v=1').then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (j) { stCache[id] = j; return j; });
    }
    function stEl(tag, cls, txt) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (txt != null) e.textContent = txt;
        return e;
    }
    /* استماع آيات القصص: Husary 64k من everyayah.com، آية آية، والمسموع بيتخزن في الجهاز */
    var stA = new Audio(), stTok = 0, stBtn = null, stBtns = [], stQ = {}, stUnlocked = false;
    /* مقطع ساكت قصير: بيتشغّل جوه نفس اللمسة عشان نفك قفل الصوت في آيفون والويب فيو */
    var ST_SILENT = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMwAAAAAAAAAAAAAA//sQxAADwAABpAAAACAAADSAAAAETEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+xLEKYPAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+xDEU4PAAAGkAAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7EsR9A8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==';
    function stAUrl(s, v) { return 'https://everyayah.com/data/Husary_64kbps/' + ('00' + s).slice(-3) + ('00' + v).slice(-3) + '.mp3'; }
    function stAGet(u) {
        if (!window.caches) return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); });
        return caches.open('st-audio-v1').then(function (c) {
            return c.match(u).then(function (h) {
                if (h) return h.blob();
                return fetch(u).then(function (r) { if (!r.ok) throw 0; c.put(u, r.clone()); return r.blob(); });
            });
        });
    }
    function stAUnlock() {
        if (stUnlocked) return;
        stUnlocked = true;
        try { stA.src = ST_SILENT; var p = stA.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
    }
    function stAStop() {
        stTok++; stQ = {};
        try { stA.pause(); } catch (e) { }
        if (stA.src && stA.src.indexOf('blob:') === 0) { try { URL.revokeObjectURL(stA.src); } catch (e) { } }
        stBtns.forEach(function (b) { b.classList.remove('on'); b.textContent = b.getAttribute('data-l'); });
        stBtn = null;
    }
    window.__stStop = stAStop;
    function stAPlay(btn, items, msg) {
        if (stBtn === btn) { stAStop(); return; }
        stAStop();
        stAUnlock();
        if (window.__lsStop) window.__lsStop();
        var tok = stTok; stBtn = btn;
        btn.classList.add('on'); btn.textContent = '\u25A0 إيقاف';
        if (msg) msg.hidden = true;
        var i = 0, bad = 0;
        function ahead(from) {
            for (var k = from; k < from + 3 && k < items.length; k++) {
                var u = stAUrl(items[k][0], items[k][1]);
                if (!stQ[u]) stQ[u] = stAGet(u);
            }
        }
        function stopWith(t) {
            if (tok !== stTok) return;
            stAStop();
            if (msg) { msg.textContent = t; msg.hidden = false; }
        }
        function skip() {
            if (tok !== stTok) return;
            if (++bad >= 3) { stopWith('في آيات مش راضية تشتغل. جرّب تاني.'); return; }
            next();
        }
        function next() {
            if (tok !== stTok) return;
            if (i >= items.length) { stAStop(); return; }
            var it = items[i++], u = stAUrl(it[0], it[1]);
            ahead(i);
            var got = stQ[u] || stAGet(u);
            delete stQ[u];
            got.then(function (bl) {
                if (tok !== stTok) return;
                if (stA.src && stA.src.indexOf('blob:') === 0) { try { URL.revokeObjectURL(stA.src); } catch (e) { } }
                stA.src = URL.createObjectURL(bl);
                stA.onended = next;
                stA.onerror = skip;
                bad = 0;
                var pr = stA.play();
                if (pr && pr.catch) pr.catch(function (e) {
                    if (tok !== stTok) return;
                    if (e && e.name === 'NotAllowedError') stopWith('المتصفح منع التشغيل. دوس على الزرار تاني.');
                    else skip();
                });
            }).catch(function () {
                if (tok !== stTok) return;
                if (i === 1 && bad === 0) { stopWith('الصوت محتاج نت. شغّله وأنت أونلاين مرة وهيفضل متاح بعدها.'); return; }
                skip();
            });
        }
        next();
    }
    function stOpen(id) {
        var meta = null;
        STORIES.forEach(function (s) { if (s.id === id) meta = s; });
        if (!meta) return;
        var view = $('st-view'), list = $('st-list');
        stAStop(); stBtns = [];
        view.innerHTML = '';
        var back = stEl('button', 'st-back', '\u2039 القصص');
        back.type = 'button';
        back.addEventListener('click', stClose);
        view.appendChild(back);
        var hero = document.createElement('img');
        hero.className = 'st-hero';
        hero.src = 'stories/' + id + '.webp?v=' + (id === 'ayyub' ? 2 : 1);
        hero.alt = meta.f;
        hero.width = 720; hero.height = 720;
        view.appendChild(hero);
        var ttl = stEl('h3', 'st-title', meta.f); view.appendChild(ttl);
        var ttl2 = stEl('p', 'st-sub'); ttl2.hidden = true; view.appendChild(ttl2);
        var body = stEl('div', 'st-body');
        body.appendChild(stEl('p', 'panel-note', 'جاري التحميل…'));
        view.appendChild(body);
        list.hidden = true; view.hidden = false;
        window.scrollTo(0, 0);
        Promise.all([stLoad(id), loadQuran()]).then(function (res) {
            var j = res[0], Q = res[1];
            body.innerHTML = '';
            var amsg = stEl('p', 'panel-note st-amsg'); amsg.hidden = true;
            function range(r) { var o = []; for (var v = r[1]; v <= r[2]; v++) o.push([r[0], v]); return o; }
            function vblock(r) {
                var s = r[0], a = r[1], b = r[2];
                var box = stEl('div', 'st-ayat');
                box.appendChild(stEl('div', 'st-ref', 'سورة ' + Q.n[s - 1] + '، ' + (a === b ? 'الآية ' + arNum(a) : 'الآيات ' + arNum(a) + '-' + arNum(b))));
                var p = stEl('p', 'st-verse');
                var txt = '';
                for (var v = a; v <= b; v++) txt += Q.a[s - 1][v - 1] + ' \uFD3F' + arNum(v) + '\uFD3E ';
                p.textContent = txt.trim();
                box.appendChild(p);
                var pb = stEl('button', 'st-play', '\u25B6 استمع');
                pb.type = 'button'; pb.setAttribute('data-l', pb.textContent); stBtns.push(pb);
                pb.addEventListener('click', function () { stAPlay(pb, range(r), amsg); });
                box.appendChild(pb);
                return box;
            }
            var all = [], names = [];
            function addName(s) { var n = Q.n[s - 1]; if (names.indexOf(n) < 0) names.push(n); }
            function eachV(items, fn) { items.forEach(function (x) { if (typeof x !== 'string') fn(x); }); }
            j.secs.forEach(function (sec) { eachV(sec.b, function (r) { all = all.concat(range(r)); addName(r[0]); }); });
            eachV(j.i, function (r) { all = all.concat(range(r)); addName(r[0]); });
            eachV(j.c, function (r) { all = all.concat(range(r)); addName(r[0]); });
            if (j.t1) { ttl.textContent = j.t1; if (j.t2) { ttl2.textContent = j.t2; ttl2.hidden = false; } }
            function put(host, items, cls) { items.forEach(function (x) { host.appendChild(typeof x === 'string' ? stEl('p', cls || 'st-nar', x) : vblock(x)); }); }
            put(body, j.i, 'st-nar st-lead');
            var allb = stEl('button', 'st-play st-play-all', '\u25B6 استمع للقصة كلها');
            allb.type = 'button'; allb.setAttribute('data-l', allb.textContent); stBtns.push(allb);
            allb.addEventListener('click', function () { stAPlay(allb, all, amsg); });
            body.appendChild(allb);
            body.appendChild(amsg);
            j.secs.forEach(function (sec, i) {
                var d = document.createElement('details');
                d.className = 'st-sec';
                if (i === 0) d.open = true;
                var sm = document.createElement('summary');
                sm.appendChild(stEl('span', 'st-num', arNum(i + 1)));
                sm.appendChild(document.createTextNode(sec.h));
                d.appendChild(sm);
                if (sec.sira) d.appendChild(stEl('p', 'st-sira', 'من كتب السيرة، وليس من القرآن أو الحديث'));
                put(d, sec.b);
                body.appendChild(d);
            });
            if (j.h) {
                var h = stEl('blockquote', 'st-hadith', j.h.t);
                h.appendChild(stEl('cite', 'share-src', j.h.s));
                body.appendChild(h);
            }
            var les = stEl('div', 'st-les');
            les.appendChild(stEl('h4', 'st-h', 'الدروس المستفادة'));
            var ol = document.createElement('ol');
            j.les.forEach(function (x) { ol.appendChild(stEl('li', '', x)); });
            les.appendChild(ol);
            body.appendChild(les);
            put(body, j.c);
            var d2 = stEl('details', 'st-tafsir');
            d2.appendChild(stEl('summary', '', 'تفسير السعدي'));
            j.tafsir.forEach(function (t) {
                if (!t[3]) return;
                var row = stEl('div', 'st-tf');
                row.appendChild(stEl('b', '', 'سورة ' + Q.n[t[0] - 1] + '، ' + (t[1] === t[2] ? 'الآية ' + arNum(t[1]) : 'الآيات ' + arNum(t[1]) + '-' + arNum(t[2]))));
                row.appendChild(stEl('p', '', t[3]));
                d2.appendChild(row);
            });
            body.appendChild(d2);
            body.appendChild(stEl('p', 'st-credit', 'المصدر: القرآن الكريم، سور ' + names.join(' و') + '، وتفسير السعدي.'));
            body.appendChild(stEl('p', 'st-credit', 'التلاوة: الشيخ محمود خليل الحصري، من everyayah.com'));
            body.appendChild(stEl('p', 'st-credit', 'Made By Ahmed Mohamed'));
        }).catch(function () {
            body.innerHTML = '';
            body.appendChild(stEl('p', 'panel-note', 'القصة محتاجة نت لأول مرة. افتحها وأنت أونلاين مرة وهتفضل متاحة بعد كده.'));
        });
    }
    function stClose() {
        stAStop();
        var view = $('st-view'), list = $('st-list');
        if (view) view.hidden = true;
        if (list) list.hidden = false;
        window.scrollTo(0, 0);
    }
    (function () {
        var g = $('st-grid');
        if (!g) return;
        stGrid();
        g.addEventListener('click', function (e) {
            var b = e.target.closest ? e.target.closest('[data-st]') : null;
            if (b) stOpen(b.getAttribute('data-st'));
        });
        var sw = $('st-switch');
        if (sw) sw.addEventListener('click', function () {
            store('stories.off.v1', !read('stories.off.v1', false));
            stApplyHide();
        });
        var menu = $('more-menu');
        if (menu) menu.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('[data-open="stories"]')) stClose();
        });
        stApplyHide();
    })();


    /* إشعار "جديد": كل تحديث مهم = سطر جديد في آخر القائمة (id فريد، text، btn، go/run).
       يظهر آخر سطر لم يُشاهَد فقط، مرة واحدة لكل جهاز، وبيتقفل بالزر أو بالـ× */
    (function () {
        var NEWS = [
            { id: 'hifz1', text: '«حفظني» — تحفيظ القرآن: درس يومي، تسميع، ومراجعة', btn: 'افتحها', run: function () {
                if (typeof showView === 'function') showView('quran');
                setTimeout(function () { var b = document.getElementById('hfz-open'); if (b) b.click(); }, 260);
            } }
        ];
        var box = $('news');
        if (!box || !NEWS.length) return;
        var cur = NEWS[NEWS.length - 1];
        var seen = '';
        try { seen = localStorage.getItem('news.seen.v1') || ''; } catch (e) { /* ignore */ }
        if (seen === cur.id) return;
        function done() {
            box.hidden = true;
            try { localStorage.setItem('news.seen.v1', cur.id); } catch (e) { /* ignore */ }
        }
        $('news-t').textContent = cur.text;
        $('news-go').textContent = cur.btn;
        box.hidden = false;
        $('news-x').addEventListener('click', done);
        $('news-go').addEventListener('click', function () {
            done();
            if (cur.run) { cur.run(); return; }
            showView(cur.go[0]);
            if (cur.go[1]) { showMore(cur.go[1]); if (cur.go[1] === 'stories') stClose(); }
        });
    })();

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

    function renderMushafText(Q) {
        var p = Math.min(604, Math.max(1, mf.page));
        mf.page = p;
        var st = pageStart(Q, p);
        var en = p < 604 ? Q.p[p] : [115, 1];
        var box = $('mf-page');
        box.innerHTML = '';
        box.style.fontSize = mf.size + 'px';
        if (!read('tf.seen', false)) {
            var hint = document.createElement('p');
            hint.className = 'mf-hint';
            hint.textContent = 'اضغط على أي آية لقراءة تفسيرها (تفسير السعدي)';
            box.appendChild(hint);
        }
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
            if (s === 1 && a === 1) {
                var fb = document.createElement('div');
                fb.className = 'mf-bsm mf-aya';
                fb.dataset.s = 1;
                fb.dataset.a = 1;
                fb.appendChild(document.createTextNode(ayas[0] + ' '));
                var fm = document.createElement('span');
                fm.className = 'mf-end';
                fm.dataset.s = 1;
                fm.dataset.a = 1;
                fm.textContent = '﴿' + arNum(1) + '﴾';
                fb.appendChild(fm);
                box.appendChild(fb);
                wrap = null;
                a++;
                continue;
            }
            var t = ayas[a - 1];
            if (a === 1 && s !== 1 && s !== 9) t = t.split(' ').slice(4).join(' ');
            var span = document.createElement('span');
            span.className = 'mf-aya';
            span.dataset.s = s;
            span.dataset.a = a;
            span.textContent = t + ' ';
            var mark = document.createElement('span');
            mark.className = 'mf-end';
            mark.dataset.s = s;
            mark.dataset.a = a;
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

    /* مصحف بخط الصفحة (QCF v2 من Quran Foundation): الخط يتحمّل لكل صفحة لوحدها، وبيانات الصفحة من الـ Worker بتاعنا (بتتحدّث كل 3 أيام على الأكتر). لو فشل أي حاجة بنرجع للنص العادي. */
    var GL_FONT = 'https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p';
    var glMem = {}, glFonts = {}, glSeq = 0;
    function glData(p) {
        var m = glMem[p];
        if (m && Date.now() - m.at < 259200000) return Promise.resolve(m.d);
        return fetch(TF_URL + 'page?p=' + p, { credentials: 'omit' }).then(function (r) {
            if (!r.ok) throw new Error('http');
            return r.json();
        }).then(function (d) {
            if (!d || !d.w || !d.w.length || d.p !== p) throw new Error('bad');
            glMem[p] = { d: d, at: Date.now() };
            return d;
        });
    }
    function glFont(p) {
        if (!glFonts[p]) {
            var st = document.createElement('style');
            st.textContent = '@font-face{font-family:"QCF' + p + '";src:url("' + GL_FONT + p + '.woff2") format("woff2");font-display:block}';
            document.head.appendChild(st);
            glFonts[p] = st;
        }
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        return document.fonts.load('30px "QCF' + p + '"', '\ufb50');
    }
    function glDraw(Q, p, d) {
        var box = $('mf-page');
        var st = pageStart(Q, p), en = p < 604 ? Q.p[p] : [115, 1];
        var starts = [], s = st[0], a = st[1];
        while (s < 115 && !(s === en[0] && a >= en[1]) && !(s > en[0])) {
            if (a > Q.a[s - 1].length) { s++; a = 1; continue; }
            if (a === 1) { starts.push(s); }
            a++;
        }
        var toks = [];
        starts.forEach(function (x) { toks.push(['b', x]); if (x !== 1 && x !== 9) toks.push(['m', x]); });
        var lines = {}, i;
        d.w.forEach(function (w) { (lines[w[0]] = lines[w[0]] || []).push(w); });
        var W = Math.max(240, box.clientWidth), fs = W / 15.2, scale = mf.size / 26;
        box.innerHTML = '';
        box.style.fontSize = '';
        box.style.overflowX = 'auto';
        if (!read('tf.seen', false)) {
            var hint = document.createElement('p');
            hint.className = 'mf-hint';
            hint.textContent = 'اضغط على أي آية لقراءة تفسيرها (تفسير السعدي)';
            box.appendChild(hint);
        }
        var g = document.createElement('div');
        g.className = 'mfg';
        g.style.setProperty('--fs', fs + 'px');
        g.style.width = W + 'px';
        g.style.fontFamily = '"QCF' + p + '"';
        var ti = 0, bad = 0, nl = 0, have = {}, empty = 0;
        d.w.forEach(function (w) { if (w[0] > nl) nl = w[0]; have[w[0]] = 1; });
        for (i = 1; i <= nl; i++) if (!have[i]) empty++;
        var merge = toks.length === empty + 1 && toks.length >= 2 && toks[0][0] === 'b' && toks[1][0] === 'm';
        for (i = 1; i <= nl; i++) {
            var L = lines[i];
            var ln = document.createElement('div');
            if (L) {
                ln.className = 'mfg-l';
                L.forEach(function (w) {
                    var sp = document.createElement('span');
                    sp.className = w[4] ? 'mfg-w mf-end' : 'mfg-w';
                    sp.dataset.s = w[2];
                    sp.dataset.a = w[3];
                    sp.textContent = w[1];
                    ln.appendChild(sp);
                });
            } else {
                var t = toks[ti++];
                if (merge && ti === 1) {
                    ti++;
                    ln.className = 'mfg-h mf-sura-banner';
                    ln.textContent = 'سورة ' + Q.n[t[1] - 1];
                    g.appendChild(ln);
                    ln = document.createElement('div');
                    ln.className = 'mfg-h mf-bsm';
                    ln.textContent = Q.b;
                } else if (!t) { bad++; ln.className = 'mfg-l'; }
                else if (t[0] === 'b') { ln.className = 'mfg-h mf-sura-banner'; ln.textContent = 'سورة ' + Q.n[t[1] - 1]; }
                else { ln.className = 'mfg-h mf-bsm'; ln.textContent = Q.b; }
            }
            g.appendChild(ln);
        }
        box.appendChild(g);
        var gl = g.querySelectorAll('.mfg-l'), sums = [], mx = 0;
        for (i = 0; i < gl.length; i++) {
            var sum = 0, ch = gl[i].children, k;
            for (k = 0; k < ch.length; k++) sum += ch[k].getBoundingClientRect().width;
            sums.push(sum);
            if (sum > mx) mx = sum;
        }
        if (mx > 0) {
            var r = W / mx * 0.995;
            g.style.setProperty('--fs', (fs * r * scale) + 'px');
            g.style.width = (W * scale) + 'px';
            for (i = 0; i < gl.length; i++) if (gl[i].children.length && sums[i] * r < W * 0.78) gl[i].classList.add('c');
        }
        if (bad || ti !== toks.length) throw new Error('layout');
    }
    function renderMushafPage(Q) {
        var p = Math.min(604, Math.max(1, mf.page));
        var seq = ++glSeq;
        renderMushafText(Q);
        try { recordVisit(Q, p); mfMarkBtn(); } catch (e) { /* history is optional */ }
        var box = $('mf-page');
        if (!window.fetch) return;
        box.style.visibility = 'hidden';
        var done = false;
        function show() { if (seq === glSeq) box.style.visibility = ''; }
        var to = setTimeout(function () { if (!done) { done = true; show(); } }, 7000);
        Promise.all([glData(p), glFont(p)]).then(function (r) {
            if (done || seq !== glSeq) return;
            done = true; clearTimeout(to);
            try { glDraw(Q, p, r[0]); } catch (e) { renderMushafText(Q); }
            show();
        }).catch(function () {
            if (seq !== glSeq) return;
            done = true; clearTimeout(to);
            show();
        });
    }

    function recordVisit(Q, p) {
        var su = suraOfPage(Q, p), i;
        for (i = mf.hist.length - 1; i >= 0; i--) if (mf.hist[i].s === su) mf.hist.splice(i, 1);
        mf.hist.unshift({ s: su, p: p });
        if (mf.hist.length > 6) mf.hist.length = 6;
        saveMf();
    }
    function mfMarkBtn() {
        var b = $('mf-bm');
        if (!b) return;
        var on = mf.bm.some(function (x) { return x.p === mf.page; });
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.setAttribute('aria-label', on ? 'احذف العلامة المرجعية من الصفحة' : 'علامة مرجعية على الصفحة');
    }
    function renderMfLast() {
        var sura = $('qh-sura');
        if (!sura) {
            var old = $('mf-last');
            if (old) {
                var Q0 = window.QURAN;
                old.textContent = !Q0 ? (mf.page > 1 ? 'وقفت عند صفحة ' + mf.page + ' من 604' : 'ابدأ من أول المصحف، أو من فهرس السور.')
                    : 'وقفت عند صفحة ' + mf.page + ' (سورة ' + Q0.n[suraOfPage(Q0, mf.page) - 1] + '، جزء ' + juzOfPage(Q0, mf.page) + ')';
            }
            return;
        }
        var seen = mf.hist.length > 0 || mf.page > 1;
        var Q = window.QURAN, p = Math.min(604, Math.max(1, mf.page));
        $('qh-pill').hidden = !seen;
        $('mushaf-open').textContent = seen ? 'متابعة القراءة' : 'ابدأ القراءة';
        $('qh-pg').textContent = 'الصفحة ' + arNum(p) + ' من ' + arNum(604);
        $('qh-fill').style.width = (p / 604 * 100).toFixed(1) + '%';
        $('qh-bar').setAttribute('aria-valuenow', p);
        if (Q) sura.textContent = 'سورة ' + Q.n[suraOfPage(Q, p) - 1];
        else sura.textContent = seen ? 'صفحة ' + arNum(p) : 'سورة الفاتحة';
        $('qh-bm-s').textContent = mf.bm.length ? arNum(mf.bm.length) + ' محفوظة' : 'مواضعك المحفوظة';
        $('qh-fav-s').textContent = mf.fav.length ? arNum(mf.fav.length) + ' آية' : 'آياتك المفضلة';
        var w = $('qh-recent-w'), box = $('qh-recent');
        box.innerHTML = '';
        var shown = mf.hist.slice(0, 5);
        w.hidden = !Q || !shown.length;
        if (!Q) return;
        shown.forEach(function (h) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'qh-row';
            b.innerHTML = '<span></span><i></i>';
            b.children[0].textContent = 'سورة ' + Q.n[h.s - 1];
            b.children[1].textContent = 'صفحة ' + arNum(h.p);
            b.setAttribute('data-p', h.p);
            box.appendChild(b);
        });
    }
    function qhHydrate() {
        renderMfLast();
        if (!window.QURAN) loadQuran().then(renderMfLast).catch(function () { /* offline: page numbers still show */ });
    }

    /* العلامات المرجعية والمفضلة */
    var qbTab = 'bm';
    function qbOpen(t) { qbTab = t; $('qb-sheet').hidden = false; qbRender(); loadQuran().then(qbRender).catch(function () {}); }
    function qbClose() { $('qb-sheet').hidden = true; }
    function qbRender() {
        var Q = window.QURAN, list = $('qb-list');
        if (!list || $('qb-sheet').hidden) return;
        Array.prototype.forEach.call(document.querySelectorAll('#qb-tabs .tab'), function (t) {
            t.classList.toggle('active', t.getAttribute('data-t') === qbTab);
        });
        list.innerHTML = '';
        var arr = qbTab === 'bm' ? mf.bm : mf.fav;
        if (!arr.length) {
            var em = document.createElement('p');
            em.className = 'qb-empty';
            em.textContent = qbTab === 'bm' ? 'لسه ما حفظتش علامة. وإنت بتقرأ اضغط على أيقونة العلامة فوق الصفحة.' : 'لسه ما ضفتش آية. اضغط على آية في المصحف وبعدين على القلب.';
            list.appendChild(em);
            return;
        }
        arr.forEach(function (x, i) {
            var row = document.createElement('div');
            row.className = 'qb-item';
            var o = document.createElement('button');
            o.type = 'button';
            o.className = 'qb-open';
            var t = document.createElement('b'), sub = document.createElement('span');
            if (qbTab === 'bm') {
                t.textContent = Q ? 'سورة ' + Q.n[suraOfPage(Q, x.p) - 1] : 'صفحة ' + arNum(x.p);
                sub.textContent = 'صفحة ' + arNum(x.p);
                o.setAttribute('data-p', x.p);
            } else {
                t.textContent = Q ? 'سورة ' + Q.n[x.s - 1] + ' · آية ' + arNum(x.a) : 'آية ' + arNum(x.a);
                sub.textContent = Q ? 'صفحة ' + arNum(pageOfAya(Q, x.s, x.a)) : '';
                o.setAttribute('data-s', x.s); o.setAttribute('data-a', x.a);
            }
            o.appendChild(t); o.appendChild(sub);
            var d = document.createElement('button');
            d.type = 'button'; d.className = 'qb-del'; d.textContent = '✕';
            d.setAttribute('aria-label', 'احذف'); d.setAttribute('data-i', i);
            row.appendChild(o); row.appendChild(d);
            list.appendChild(row);
        });
    }
    function qbOpenItem(el) {
        var pg = el.getAttribute('data-p'), s = el.getAttribute('data-s'), a = el.getAttribute('data-a');
        qbClose();
        loadQuran().then(function (Q) {
            mf.page = pg ? Number(pg) : pageOfAya(Q, Number(s), Number(a));
            openMushaf(false);
        }).catch(function () { openMushaf(false); });
    }
    function tfAyaText() {
        if (!tfCur || !window.QURAN) return '';
        var Q = window.QURAN, s = tfCur[0], a = tfCur[1], t = Q.a[s - 1][a - 1];
        if (a === 1 && s !== 1 && s !== 9) t = t.split(' ').slice(4).join(' ');
        return '\uFD3F' + t + '\uFD3E\n[سورة ' + Q.n[s - 1] + ': ' + arNum(a) + ']';
    }
    function tfCopy() {
        var t = tfAyaText(), b = $('tf-copy');
        if (!t || !b) return;
        function done(ok) {
            b.textContent = ok ? 'تم النسخ' : 'ما اتنسختش';
            setTimeout(function () { b.textContent = 'نسخ الآية'; }, 1600);
        }
        function fallback() {
            try {
                var ta = document.createElement('textarea');
                ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
                document.body.appendChild(ta); ta.select();
                var ok = document.execCommand('copy');
                document.body.removeChild(ta);
                done(ok);
            } catch (e) { done(false); }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, fallback);
        else fallback();
    }
    function tfShare() {
        var t = tfAyaText();
        if (t && navigator.share) navigator.share({ text: t }).catch(function () {});
    }
    function tfFavBtn() {
        var b = $('tf-fav');
        if (!b || !tfCur) return;
        var on = mf.fav.some(function (x) { return x.s === tfCur[0] && x.a === tfCur[1]; });
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.setAttribute('aria-label', on ? 'احذف الآية من المفضلة' : 'أضف الآية للمفضلة');
    }

    var TF_URL = 'https://azan-tafsir.ahmedmohamedgamal1o1.workers.dev/';
    var tfMem = {}, tfCur = null, tfSeq = 0;
    function tfShow(text) {
        var body = $('tf-body');
        if (!body) return;
        var ps = String(text).split(/\n+/).filter(function (x) { return x.trim(); });
        body.innerHTML = '';
        ps.forEach(function (t) {
            var p = document.createElement('p');
            p.className = 'tf-p';
            p.textContent = t;
            body.appendChild(p);
        });
        body.scrollTop = 0;
    }
    function tfOpen(s, a, el) {
        store('tf.seen', true);
        var box = $('tf-sheet'), body = $('tf-body'), sub = $('tf-sub');
        if (!box || !body || !window.QURAN) return;
        var Q = window.QURAN;
        var seq = ++tfSeq;
        tfCur = [s, a];
        sub.textContent = 'سورة ' + Q.n[s - 1] + ' · آية ' + arNum(a);
        var ay = $('tf-aya');
        if (ay) {
            var at = Q.a[s - 1][a - 1];
            if (a === 1 && s !== 1 && s !== 9) at = at.split(' ').slice(4).join(' ');
            ay.textContent = at + ' \uFD3F' + arNum(a) + '\uFD3E';
        }
        var pv = $('tf-prev'), nx = $('tf-next');
        if (pv) pv.disabled = (s === 1 && a === 1);
        if (nx) nx.disabled = (s === 114 && a === Q.a[113].length);
        box.hidden = false;
        tfMark(s, a, false, el);
        tfFavBtn();
        var k = s + ':' + a;
        if (tfMem[k] && Date.now() - tfMem[k].at < 259200000) { tfShow(tfMem[k].text); return; }
        body.innerHTML = '<p class="tf-load">جاري التحميل…</p>';
        var base = TF_URL;
        fetch(base + '?s=' + s + '&a=' + a, { credentials: 'omit' }).then(function (r) {
            if (!r.ok) throw new Error('http');
            return r.json();
        }).then(function (d) {
            if (!d || !d.text) throw new Error('empty');
            tfMem[k] = { text: d.text, at: Date.now() };
            if (!box.hidden && seq === tfSeq) tfShow(d.text);
        }).catch(function () {
            if (box.hidden || seq !== tfSeq) return;
            body.innerHTML = '<p class="tf-err">مقدرتش أحمّل التفسير. جرّب تاني.</p><button type="button" class="btn" id="tf-retry">جرّب تاني</button>';
        });
    }
    function tfMark(s, a, noScroll, only) {
        var pg = $('mf-page'), old = pg ? pg.querySelectorAll('.tf-on') : [], i, first = null;
        for (i = old.length - 1; i >= 0; i--) old[i].classList.remove('tf-on');
        if (!pg) return;
        var els = pg.querySelectorAll('[data-s="' + s + '"][data-a="' + a + '"]');
                for (i = 0; i < els.length; i++) { els[i].classList.add('tf-on'); if (!first) first = els[i]; }
        if (first && !noScroll) {
            var mb = $('mf-body'), r = first.getBoundingClientRect(), lim = window.innerHeight * 0.3;
            if (mb && (r.top < 60 || r.bottom > lim)) mb.scrollTop += r.top - 80;
        }
    }
    function tfStep(d) {
        if (!tfCur || !window.QURAN) return;
        var Q = window.QURAN, s = tfCur[0], a = tfCur[1] + d;
        if (a < 1) { if (s === 1) return; s--; a = Q.a[s - 1].length; }
        else if (a > Q.a[s - 1].length) { if (s === 114) return; s++; a = 1; }
        tfOpen(s, a);
    }
    function tfClose() { tfSeq++; var b = $('tf-sheet'); if (b) b.hidden = true; tfMark(0, 0, true); }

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
        tfClose();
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

    /* بداية كل حزب (سورة، آية): من بيانات Quran.com v4 verses/by_hizb */
    var HIZB = [[1,1],[2,75],[2,142],[2,203],[2,253],[3,15],[3,93],[3,171],[4,24],[4,88],[4,148],[5,27],[5,82],[6,36],[6,111],[7,1],[7,88],[7,171],[8,41],[9,34],[9,93],[10,26],[11,6],[11,84],[12,53],[13,19],[15,1],[16,51],[17,1],[17,99],[18,75],[20,1],[21,1],[22,1],[23,1],[24,21],[25,21],[26,111],[27,56],[28,51],[29,46],[31,22],[33,31],[34,24],[36,28],[37,145],[39,32],[40,41],[41,47],[43,24],[46,1],[48,18],[51,31],[55,1],[58,1],[62,1],[67,1],[72,1],[78,1],[87,1]];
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
        var n = sheetTab === 'sura' ? 114 : sheetTab === 'juz' ? 30 : 60, i;
        for (i = 1; i <= n; i++) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'mf-item';
            var st0 = sheetTab === 'hizb' ? HIZB[i - 1] : Q.j[i - 1];
            var pg = sheetTab === 'sura' ? pageOfAya(Q, i, 1) : pageOfAya(Q, st0[0], st0[1]);
            var label = sheetTab === 'sura' ? Q.n[i - 1] : sheetTab === 'juz' ? ('الجزء ' + arNum(i)) : ('الحزب ' + arNum(i) + ' · ' + Q.n[st0[0] - 1]);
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
            if ($('friday-kahf')) $('friday-kahf').addEventListener('click', function () {
                loadQuran().then(function (Q) {
                    mf.page = pageOfAya(Q, 18, 1); openMushaf(false);
                    setTimeout(function () {
                        var bn = document.querySelectorAll('#mf-page .mf-sura-banner');
                        for (var k = 0; k < bn.length; k++) if (bn[k].textContent === 'سورة ' + Q.n[17]) { try { bn[k].scrollIntoView({ block: 'start' }); } catch (e) { /* ignore */ } break; }
                    }, 150);
                }).catch(function () { openMushaf(false); });
            });
            $('mushaf-index').addEventListener('click', function () { openMushaf(true); });

            /* ---------- بحث في آيات القرآن ---------- */
            var qsIdx = null, qsTimer = null;
            function qsNorm(t) {
                return String(t || '')
                    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
                    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
                    .replace(/\u0649/g, '\u064A')
                    .replace(/\u0624/g, '\u0648')
                    .replace(/\u0626/g, '\u064A')
                    .replace(/\u0621/g, '')
                    .replace(/\u0629/g, '\u0647')
                    .replace(/\s+/g, ' ')
                    .trim();
            }
            function qsBuild() {
                return loadQuran().then(function (Q) {
                    if (!qsIdx) {
                        var idx = [], s, a, ayas;
                        for (s = 1; s <= Q.n.length; s++) {
                            ayas = Q.a[s - 1];
                            for (a = 1; a <= ayas.length; a++) idx.push({ s: s, a: a, t: qsNorm(ayas[a - 1]) });
                        }
                        qsIdx = idx;
                    }
                    return Q;
                });
            }
            function qsJuz(Q, s, a) {
                var j = 1, i;
                for (i = 0; i < Q.j.length; i++) {
                    if (Q.j[i][0] < s || (Q.j[i][0] === s && Q.j[i][1] <= a)) j = i + 1;
                }
                return j;
            }
            function qsFind(q) {
                var words = qsNorm(q).split(' ').filter(Boolean), out = [], i, w, t, ok;
                if (!words.length) return out;
                for (i = 0; i < qsIdx.length; i++) {
                    t = qsIdx[i].t; ok = true;
                    for (w = 0; w < words.length; w++) { if (t.indexOf(words[w]) < 0) { ok = false; break; } }
                    if (ok) { out.push(qsIdx[i]); if (out.length >= 50) break; }
                }
                return out;
            }
            function qsGo(Q, s, a) {
                $('qs-sheet').hidden = true;
                mf.page = pageOfAya(Q, s, a);
                openMushaf(false);
                setTimeout(function () {
                    var el = document.querySelector('#mf-page .mf-aya[data-s="' + s + '"][data-a="' + a + '"]');
                    if (el) {
                        try { el.scrollIntoView({ block: 'center' }); } catch (e) { el.scrollIntoView(); }
                        el.classList.add('qs-hit');
                        setTimeout(function () { el.classList.remove('qs-hit'); }, 2600);
                    }
                }, 320);
            }
            function qsRender() {
                var q = $('qs-q').value, list = $('qs-list'), hint = $('qs-hint');
                list.innerHTML = '';
                if (!qsNorm(q)) {
                    hint.hidden = false;
                    hint.textContent = 'اكتب الآية اللي بتدور عليها، من غير تشكيل. مثال: «إن مع العسر يسرا».';
                    return;
                }
                var Q0 = null;
                qsBuild().then(function (Q) {
                    Q0 = Q;
                    var res = qsFind(q);
                    if (!res.length) {
                        hint.hidden = false;
                        hint.textContent = 'مفيش آية فيها الكلمات دي. جرّب كلمات أقل، أو اكتبها من غير تشكيل.';
                        return;
                    }
                    hint.hidden = true;
                    res.forEach(function (it) {
                        var b = document.createElement('button');
                        b.type = 'button';
                        b.className = 'qs-row';
                        var meta = document.createElement('span');
                        meta.className = 'qs-meta';
                        meta.textContent = 'سورة ' + Q.n[it.s - 1] + ' · آية ' + arNum(it.a) + ' · الجزء ' + arNum(qsJuz(Q, it.s, it.a)) + ' · صفحة ' + arNum(pageOfAya(Q, it.s, it.a));
                        var txt = document.createElement('span');
                        txt.className = 'qs-txt';
                        txt.textContent = Q.a[it.s - 1][it.a - 1];
                        b.appendChild(meta);
                        b.appendChild(txt);
                        b.addEventListener('click', function () { qsGo(Q, it.s, it.a); });
                        list.appendChild(b);
                    });
                    if (res.length >= 50) {
                        var more = document.createElement('p');
                        more.className = 'qs-hint';
                        more.textContent = 'النتايج كتير — بنعرض أول ٥٠. جرّب كلمات أكتر علشان تضيّق البحث.';
                        list.appendChild(more);
                    }
                });
            }
            if ($('qs-open')) {
                $('qs-open').addEventListener('click', function () {
                    $('qs-sheet').hidden = false;
                    $('qs-q').value = '';
                    qsRender();
                    setTimeout(function () { try { $('qs-q').focus(); } catch (e) {} }, 120);
                });
                $('qs-close').addEventListener('click', function () { $('qs-sheet').hidden = true; });
                $('qs-q').addEventListener('input', function () {
                    clearTimeout(qsTimer);
                    qsTimer = setTimeout(qsRender, 160);
                });
            }
            function openJuz(sura) {
                loadQuran().then(function (Q) {
                    mf.page = pageOfAya(Q, sura, 1);
                    openMushaf(false);
                }).catch(function () { openMushaf(false); });
            }
            if ($('qh-juz30')) $('qh-juz30').addEventListener('click', function () { openJuz(78); });
            if ($('qh-juz29')) $('qh-juz29').addEventListener('click', function () { openJuz(67); });
            if ($('qh-read') && $('qb-sheet')) {
            $('qh-read').addEventListener('click', function () { mf.page = 1; openMushaf(false); });
            $('qh-tafsir').addEventListener('click', function () { openMushaf(false); });
            $('qh-listen').addEventListener('click', function () {
                var l = $('listen');
                if (l) { try { l.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { l.scrollIntoView(); } }
            });
            $('qh-bm').addEventListener('click', function () { qbOpen('bm'); });
            $('qh-fav').addEventListener('click', function () { qbOpen('fav'); });
            $('qh-recent').addEventListener('click', function (e) {
                var b = e.target.closest ? e.target.closest('[data-p]') : null;
                if (!b) return;
                mf.page = Number(b.getAttribute('data-p')) || 1;
                openMushaf(false);
            });
            $('qb-close').addEventListener('click', qbClose);
            $('qb-dim').addEventListener('click', qbClose);
            $('qb-tabs').addEventListener('click', function (e) {
                var t = e.target.closest ? e.target.closest('[data-t]') : null;
                if (!t) return;
                qbTab = t.getAttribute('data-t');
                qbRender();
            });
            $('qb-list').addEventListener('click', function (e) {
                var d = e.target.closest ? e.target.closest('.qb-del') : null;
                if (d) {
                    var arr = qbTab === 'bm' ? mf.bm : mf.fav;
                    arr.splice(Number(d.getAttribute('data-i')), 1);
                    saveMf(); qbRender(); renderMfLast(); mfMarkBtn(); tfFavBtn();
                    return;
                }
                var o = e.target.closest ? e.target.closest('.qb-open') : null;
                if (o) qbOpenItem(o);
            });
            }
            if ($('mf-bm')) {
            $('mf-bm').addEventListener('click', function () {
                var i, on = false;
                for (i = mf.bm.length - 1; i >= 0; i--) if (mf.bm[i].p === mf.page) { mf.bm.splice(i, 1); on = true; }
                if (!on) { mf.bm.unshift({ p: mf.page, t: Date.now() }); if (mf.bm.length > 100) mf.bm.length = 100; }
                saveMf(); mfMarkBtn(); renderMfLast();
            });
            }
            if ($('tf-copy')) {
                $('tf-copy').addEventListener('click', tfCopy);
                if (navigator.share) { $('tf-share').hidden = false; $('tf-share').addEventListener('click', tfShare); }
            }
            if ($('tf-fav')) {
            $('tf-fav').addEventListener('click', function () {
                if (!tfCur) return;
                var i, on = false;
                for (i = mf.fav.length - 1; i >= 0; i--) if (mf.fav[i].s === tfCur[0] && mf.fav[i].a === tfCur[1]) { mf.fav.splice(i, 1); on = true; }
                if (!on) { mf.fav.unshift({ s: tfCur[0], a: tfCur[1], t: Date.now() }); if (mf.fav.length > 200) mf.fav.length = 200; }
                saveMf(); tfFavBtn(); renderMfLast();
            });
            }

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
            $('mf-page').addEventListener('copy', function (e) {
                var sel = window.getSelection ? window.getSelection() : null, Q = window.QURAN;
                if (!sel || sel.isCollapsed || !Q || !e.clipboardData) return;
                var ws = this.querySelectorAll('.mfg-w'), seen = {}, out = [], i;
                for (i = 0; i < ws.length; i++) {
                    var s = Number(ws[i].dataset.s), a = Number(ws[i].dataset.a), k = s + ':' + a;
                    if (seen[k] || !sel.containsNode(ws[i], true)) continue;
                    seen[k] = 1;
                    var t = Q.a[s - 1][a - 1];
                    if (a === 1 && s !== 1 && s !== 9) t = t.split(' ').slice(4).join(' ');
                    out.push(t + ' \ufd3f' + arNum(a) + '\ufd3e');
                }
                if (!out.length) return;
                e.clipboardData.setData('text/plain', out.join(' '));
                e.preventDefault();
            });
            if ($('tf-sheet')) {
                $('mf-page').addEventListener('click', function (e) {
                    var t = e.target;
                    while (t && t !== this && !(t.dataset && t.dataset.s && t.dataset.a)) t = t.parentNode;
                    if (!t || t === this || !t.dataset) return;
                    var s = Number(t.dataset.s), a = Number(t.dataset.a);
                    if (s && a) tfOpen(s, a, t);
                });
                $('tf-close').addEventListener('click', tfClose);
                if ($('tf-dim')) $('tf-dim').addEventListener('click', tfClose);
                if ($('tf-prev')) $('tf-prev').addEventListener('click', function () { tfStep(-1); });
                if ($('tf-next')) $('tf-next').addEventListener('click', function () { tfStep(1); });
                $('tf-body').addEventListener('click', function (e) {
                    if (e.target && e.target.id === 'tf-retry' && tfCur) {
                        delete tfMem[tfCur[0] + ':' + tfCur[1]];
                        tfOpen(tfCur[0], tfCur[1]);
                    }
                });
            }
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
                if (e.key === 'Escape' && $('qb-sheet') && !$('qb-sheet').hidden) qbClose();
                else if (e.key === 'Escape') { var tb = $('tf-sheet'); if (tb && !tb.hidden) tfClose(); else closeMushaf(); }
                else if ($('tf-sheet') && !$('tf-sheet').hidden) return;
                else if (e.key === 'ArrowLeft') goPage(mf.page + 1);
                else if (e.key === 'ArrowRight') goPage(mf.page - 1);
            });
            qhHydrate();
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
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
            blocks.forEach(function (b) {
                /* tall sections (ابنِ جنتك) never reach the 5% ratio on small phones, so never hide them */
                if (b.getAttribute('data-view') === 'more') { b.classList.add('is-in'); return; }
                io.observe(b);
            });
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
