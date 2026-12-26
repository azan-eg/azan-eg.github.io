/* حفظني — المرحلة الأولى: كارت في تاب القرآن + شيت حفظ آية بآية مع سماع وتكرار واختبار.
   كل البيانات في مفتاح واحد: hifz.v1 — ومفيش أي تعديل على باقي أجزاء الموقع. */
(function () {
  'use strict';
  var Q = window.QURAN;
  function ensureQuran() {
    if (Q && Q.n && Q.a) return Promise.resolve(Q);
    return new Promise(function (res, rej) {
      var sc = document.createElement('script');
      sc.src = 'quran.js?v=1';
      sc.onload = function () { Q = window.QURAN; paintCard(); res(Q); };
      sc.onerror = function () { rej(new Error('quran')); };
      document.head.appendChild(sc);
    });
  }

  var KEY = 'hifz.v1';
  var BASE = 'https://everyayah.com/data/';
  var REC = 'Husary_Muallim_128kbps';   /* الحصري المعلم */
  var REC_FB = 'Husary_128kbps';        /* لو ملف المعلم مش موجود */
  var fbFiles = {};
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var DAYS = ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function pad3(n) { return ('00' + n).slice(-3); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var IVL = [1, 3, 7, 14, 30];
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function tomorrow() { var d = new Date(); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- التخزين ---------- */
  function def() {
    return {
      v: 1, cur: { s: 1, a: 1 }, daily: 3, rep: 3, slow: false, rec: REC,
      items: {}, juz: {}, log: {}
    };
  }
  var S = null;
  function state() {
    if (S) return S;
    S = def();
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          if (o.cur && o.cur.s >= 1 && o.cur.s <= 114) S.cur = { s: o.cur.s | 0, a: Math.max(1, o.cur.a | 0) };
          if (o.daily >= 1 && o.daily <= 30) S.daily = o.daily | 0;
          if (o.rep === 3 || o.rep === 5 || o.rep === 7) S.rep = o.rep;
          S.slow = !!o.slow;
          if (o.items && typeof o.items === 'object') S.items = o.items;
          if (o.juz && typeof o.juz === 'object') S.juz = o.juz;
          if (o.log && typeof o.log === 'object') S.log = o.log;
        }
      }
    } catch (e) { /* ignore */ }
    S.rec = REC;
    clampCur();
    return S;
  }
  /* ---------- التخزين: IndexedDB أساسي + localStorage نسخة ---------- */
  var DB_NAME = 'azan-hifz', DB_VER = 2, db = null, idbOk = false;
  var persisted = { meta: '', items: {}, days: {} };

  function openDB() {
    if (!('indexedDB' in window)) return Promise.resolve(null);
    return new Promise(function (res) {
      var rq;
      try { rq = indexedDB.open(DB_NAME, DB_VER); } catch (e) { return res(null); }
      rq.onupgradeneeded = function () {
        var d = rq.result;
        if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta');
        if (!d.objectStoreNames.contains('ayahs')) d.createObjectStore('ayahs');
        if (!d.objectStoreNames.contains('days')) d.createObjectStore('days');
      };
      rq.onsuccess = function () {
        db = rq.result;
        idbOk = db.objectStoreNames.contains('meta') && db.objectStoreNames.contains('ayahs') && db.objectStoreNames.contains('days');
        res(db);
      };
      rq.onerror = function () { res(null); };
    });
  }
  function idbGet(store, key) {
    return new Promise(function (res) {
      try { var t = db.transaction(store, 'readonly').objectStore(store).get(key);
        t.onsuccess = function () { res(t.result === undefined ? null : t.result); };
        t.onerror = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function idbPairs(store) {
    return new Promise(function (res) {
      var out = [];
      try {
        var t = db.transaction(store, 'readonly').objectStore(store).openCursor();
        t.onsuccess = function () { var c = t.result; if (!c) return res(out); out.push([c.key, c.value]); c.continue(); };
        t.onerror = function () { res(out); };
      } catch (e) { res(out); }
    });
  }
  function idbPut(store, key, val) {
    return new Promise(function (res) {
      try { var tx = db.transaction(store, 'readwrite'); tx.objectStore(store).put(val, key);
        tx.oncomplete = function () { res(true); }; tx.onerror = function () { res(false); }; tx.onabort = function () { res(false); };
      } catch (e) { res(false); }
    });
  }
  function metaJSON() {
    return JSON.stringify({ v: S.v, cur: S.cur, daily: S.daily, rep: S.rep, slow: S.slow, rec: S.rec, savedAt: S.savedAt || 0 });
  }
  function idbSync() {
    if (!idbOk || !db) return;
    if (!S.savedAt) S.savedAt = Date.now();
    var m = metaJSON(), items = [], days = [];
    Object.keys(S.items).forEach(function (k) { if (persisted.items[k] !== JSON.stringify(S.items[k])) items.push(k); });
    Object.keys(S.log).forEach(function (k) { if (persisted.days[k] !== JSON.stringify(S.log[k])) days.push(k); });
    var needMeta = m !== persisted.meta;
    if (!needMeta && !items.length && !days.length) return;
    try {
      var tx = db.transaction(['meta', 'ayahs', 'days'], 'readwrite');
      if (needMeta) { tx.objectStore('meta').put(JSON.parse(m), 'state'); persisted.meta = m; }
      (items || []).forEach(function (k) { tx.objectStore('ayahs').put(S.items[k], k); persisted.items[k] = JSON.stringify(S.items[k]); });
      days.forEach(function (k) { tx.objectStore('days').put(S.log[k], k); persisted.days[k] = JSON.stringify(S.log[k]); });
      tx.oncomplete = function () { console.log('DBG tx ok', (items || []).length, days.length, needMeta); };
      tx.onerror = function () { console.log('DBG tx err', String(tx.error && tx.error.name)); };
      tx.onabort = function () { console.log('DBG tx abort', String(tx.error && tx.error.name)); };
    } catch (e) { console.log('DBG tx throw', String(e).slice(0, 90)); }
  }
  function snapshot() {
    persisted.meta = metaJSON();
    persisted.items = {}; persisted.days = {};
    Object.keys(S.items).forEach(function (k) { persisted.items[k] = JSON.stringify(S.items[k]); });
    Object.keys(S.log).forEach(function (k) { persisted.days[k] = JSON.stringify(S.log[k]); });
  }
  function hydrate() {
    return openDB().then(function () {
      if (!idbOk) return;
      return Promise.all([idbGet('meta', 'state'), idbPairs('ayahs'), idbPairs('days')]).then(function (r) {
        var meta = r[0], ayahs = r[1] || [], days = r[2] || [];
        var idbAt = (meta && meta.savedAt) || 0, lsAt = S.savedAt || 0;
        var idbHas = ayahs.length > 0 || days.length > 0;
        var lsHas = Object.keys(S.items).length > 0;
        if (idbHas && (!lsHas || idbAt >= lsAt)) {
          S.v = meta.v || 1;
          if (meta.cur) S.cur = meta.cur;
          if (meta.daily) S.daily = meta.daily;
          if (meta.rep) S.rep = meta.rep;
          S.slow = !!meta.slow;
          S.items = {}; S.log = {};
          ayahs.forEach(function (p) { S.items[p[0]] = p[1]; });
          days.forEach(function (p) { S.log[p[0]] = p[1]; });
          S.savedAt = idbAt;
          clampCur();
          try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
        }
        if (idbHas) { snapshot(); } else { persisted = { meta: '', items: {}, days: {} }; }
        idbSync();
        if (card) paintCard();
        if (root && !root.hidden) render();
      });
    });
  }
  function save() {
    S.savedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
    idbSync();
  }
  function countOf(s) { return Q.a[s - 1].length; }
  function clampCur() {
    if (!Q || !Q.a || !Q.a.length) return;
    var s = S.cur.s, a = S.cur.a;
    if (s < 1) s = 1;
    if (s > 114) s = 114;
    if (a < 1) a = 1;
    if (a > countOf(s)) a = countOf(s);
    S.cur = { s: s, a: a };
  }

  /* ---------- نص ---------- */
  function bsmStrip(t) {
    var b = Q.b || '';
    if (b && t.indexOf(b) === 0) return t.slice(b.length).replace(/^[\s\u200f]+/, '');
    return t;
  }
  function ayahText(s, a, withBsm) {
    var t = Q.a[s - 1][a - 1] || '';
    if (s !== 1 && s !== 9) {
      if (!withBsm) t = bsmStrip(t);
    }
    return t;
  }
  function hasBsm(s, a) { return a === 1 && s !== 1 && s !== 9; }
  function juzOf(s, a) {
    var j = 1;
    for (var i = 0; i < 30; i++) {
      var st = Q.j[i];
      if (st[0] < s || (st[0] === s && st[1] <= a)) j = i + 1; else break;
    }
    return j;
  }
  function suraName(s) { return Q.n[s - 1]; }

  /* ---------- الصوت ---------- */
  var au = new Audio(); au.preload = 'auto';
  var pre = new Audio(); pre.preload = 'auto';
  var playToken = 0, playing = false;
  function dirOf(s, a) { return fbFiles[s + ':' + a] ? REC_FB : REC; }
  function url(s, a) { return BASE + dirOf(s, a) + '/' + pad3(s) + pad3(a) + '.mp3'; }
  function stopAudio() {
    playToken++;
    playing = false;
    paintPlay();
    try { au.pause(); } catch (e) { /* ignore */ }
    try { au.removeAttribute('src'); au.load(); } catch (e) { /* ignore */ }
  }
  function preload(s, a) { try { pre.src = url(s, a); } catch (e) { /* ignore */ } }

  /* ---------- الكارت ---------- */
  var card = null, line = null;
  function buildCard() {
    var cont = document.querySelector('#mushaf-card .qh-cont');
    if (!cont || document.getElementById('hfz-open')) return;
    card = document.createElement('button');
    card.type = 'button';
    card.className = 'hfz-card';
    card.id = 'hfz-open';
    card.innerHTML =
      '<span class="hfz-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h11a3 3 0 0 1 3 3V20l-7-3.2L5 20V4.5z"/><path d="M9 9h6M9 12.5h4"/></svg></span>' +
      '<span class="hfz-tx"><span class="hfz-t">حفظني</span><span class="hfz-l" id="hfz-line"></span></span>' +
      '<span class="hfz-a">افتح</span>';
    cont.insertAdjacentElement('afterend', card);
    line = card.querySelector('#hfz-line');
    card.addEventListener('click', function () { open('home'); });
    paintCard();
  }
  function paintCard() {
    if (!line) return;
    if (!Q || !Q.n || !Q.a) { line.textContent = 'آية كل يوم: سماع، وتكرار، واختبار قصير'; return; }
    var s = state();
    var doneToday = s.log[today()] && s.log[today()].done;
    line.textContent = 'واقف عند ' + suraName(s.cur.s) + ' — آية ' + ar(s.cur.a) +
      ' · ' + ar(s.daily) + (s.daily <= 10 ? ' آيات' : ' آية') + ' في اليوم' + (doneToday ? ' · خلصت النهارده' : '');
  }

  /* ---------- الشيت ---------- */
  var root = null, body = null, titleEl = null, screen = 'home', ctx = {};
  function buildSheet() {
    if (document.getElementById('hfz')) return;
    root = document.createElement('div');
    root.className = 'hfz';
    root.id = 'hfz';
    root.hidden = true;
    root.innerHTML =
      '<div class="hfz-back" id="hfz-back"></div>' +
      '<div class="hfz-sheet" role="dialog" aria-modal="true" aria-label="حفظني">' +
      '<div class="hfz-head"><span class="hfz-ht" id="hfz-ht">حفظني</span>' +
      '<button type="button" class="hfz-x" id="hfz-x" aria-label="إغلاق">×</button></div>' +
      '<div class="hfz-body" id="hfz-body"></div></div>';
    document.body.appendChild(root);
    body = root.querySelector('#hfz-body');
    titleEl = root.querySelector('#hfz-ht');
    root.querySelector('#hfz-x').addEventListener('click', close);
    root.querySelector('#hfz-back').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !root.hidden) close(); });
  }
  function open(sc) {
    buildSheet();
    stopAudio();
    screen = sc || 'home';
    ctx = {};
    root.hidden = false;
    document.documentElement.classList.add('hfz-on');
    if (!Q || !Q.n || !Q.a) {
      body.innerHTML = '<p class="hfz-lab" style="text-align:center;padding:34px 0">بجهّز المصحف…</p>';
      ensureQuran().then(function () { if (root && !root.hidden) render(); }).catch(function () {
        body.innerHTML = '<p class="hfz-lab" style="text-align:center;padding:34px 0">محتاج نت عشان أول مرة.</p>';
      });
      return;
    }
    render();
  }
  function close() {
    stopAudio();
    if (root) root.hidden = true;
    document.documentElement.classList.remove('hfz-on');
    paintCard();
  }
  function setTitle(t) { if (titleEl) titleEl.textContent = t; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- الشاشات ---------- */
  function render() {
    var s = state();
    if (screen === 'home') return renderHome();
    if (screen === 'picker') return renderPicker();
    if (screen === 'ayahs') return renderAyahs();
    if (screen === 'lesson') return renderLesson();
    if (screen === 'test') return renderTest();
    if (screen === 'done') return renderDone();
    if (screen === 'reviewdone') return renderReviewDone();
  }

  function portion() {
    var s = state(), out = [], a = s.cur.a, su = s.cur.s;
    for (var i = 0; i < s.daily; i++) {
      if (a > countOf(su)) break;
      out.push({ s: su, a: a });
      a++;
    }
    if (!out.length) out.push({ s: su, a: Math.min(s.cur.a, countOf(su)) });
    return out;
  }

  function dueList() {
    var st = state(), t = today(), out = [], skip = {};
    portion().forEach(function (it) { skip[it.s + ':' + it.a] = 1; });
    Object.keys(st.items).forEach(function (k) {
      var it = st.items[k];
      if (!it || !it.due || it.due > t || skip[k]) return;
      var p = k.split(':');
      out.push({ s: +p[0], a: +p[1], due: it.due, box: it.box || 1 });
    });
    out.sort(function (x, y) { return x.due < y.due ? -1 : x.due > y.due ? 1 : (x.s - y.s) || (x.a - y.a); });
    return out.slice(0, 20);
  }

  function renderHome() {
    var s = state();
    setTitle('حفظني');
    var doneToday = s.log[today()] && s.log[today()].done;
    var due = dueList();
    body.innerHTML =
      '<div class="hfz-box">' +
        '<p class="hfz-lab">هتحفظ من</p>' +
        '<div class="hfz-now"><b>' + esc(suraName(s.cur.s)) + ' — آية ' + ar(s.cur.a) + '</b>' +
        '<button type="button" class="hfz-link" id="hfz-change">غيّر</button></div>' +
      '</div>' +
      '<div class="hfz-box">' +
        '<div class="hfz-now"><b>مراجعة النهارده — ' + (due.length ? ar(due.length) + (due.length <= 10 ? ' آيات' : ' آية') : 'مفيش') + '</b>' +
        (due.length ? '<button type="button" class="hfz-link" id="hfz-rev">ابدأ</button>' : '') + '</div>' +
      '</div>' +
      '<div class="hfz-box">' +
        '<p class="hfz-lab">كام آية في اليوم؟</p>' +
        '<div class="hfz-chips hfz-six" id="hfz-daily">' +
          [3, 5, 10, 15, 20, 30].map(function (n) { return '<button type="button" class="hfz-chip' + (s.daily === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + '</button>'; }).join('') +
        '</div>' +
        '<p class="hfz-lab" style="margin-top:14px">كل آية تتكرر كام مرة؟</p>' +
        '<div class="hfz-chips" id="hfz-rep">' +
          [3, 5, 7].map(function (n) { return '<button type="button" class="hfz-chip' + (s.rep === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + '</button>'; }).join('') +
        '</div>' +
        '<p class="hfz-lab" style="margin-top:14px">السرعة</p>' +
        '<div class="hfz-chips" id="hfz-speed">' +
          '<button type="button" class="hfz-chip' + (!s.slow ? ' on' : '') + '" data-v="0">عادي</button>' +
          '<button type="button" class="hfz-chip' + (s.slow ? ' on' : '') + '" data-v="1">بطيء</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="hfz-go" id="hfz-start">' + (doneToday ? 'راجع درس النهارده' : 'ابدأ درس النهارده') + '</button>' +
      '<button type="button" class="hfz-ghost" id="hfz-close2">بعدين</button>' +
      '<div class="hfz-mini">' +
        '<button type="button" class="hfz-mini-b" id="hfz-bak">نسخة احتياطية</button>' +
        '<button type="button" class="hfz-mini-b" id="hfz-res">استعادة</button>' +
        '<input type="file" id="hfz-file" accept="application/json,.json" hidden />' +
      '</div>' +
      '<p class="hfz-note" id="hfz-note" hidden></p>';

    body.querySelector('#hfz-change').addEventListener('click', function () { screen = 'picker'; render(); });
    body.querySelector('#hfz-close2').addEventListener('click', close);
    body.querySelector('#hfz-daily').addEventListener('click', function (e) {
      var b = e.target.closest('[data-n]'); if (!b) return;
      s.daily = +b.dataset.n; save(); render();
    });
    body.querySelector('#hfz-rep').addEventListener('click', function (e) {
      var b = e.target.closest('[data-n]'); if (!b) return;
      s.rep = +b.dataset.n; save(); render();
    });
    body.querySelector('#hfz-speed').addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return;
      s.slow = b.dataset.v === '1'; save(); render();
    });
    body.querySelector('#hfz-bak').addEventListener('click', function () {
      backupFile();
      var n = document.getElementById('hfz-note');
      if (n) { n.textContent = 'اتعملت نسخة احتياطية على جهازك.'; n.hidden = false; }
    });
    body.querySelector('#hfz-res').addEventListener('click', function () {
      var f = document.getElementById('hfz-file'); if (f) f.click();
    });
    body.querySelector('#hfz-file').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var ok = false;
        try { ok = applyBackup(JSON.parse(String(rd.result))); } catch (err) { ok = false; }
        var n = document.getElementById('hfz-note');
        if (ok) { screen = 'home'; render(); var n2 = document.getElementById('hfz-note'); if (n2) { n2.textContent = 'اترجعت النسخة الاحتياطية.'; n2.hidden = false; } }
        else if (n) { n.textContent = 'الملف ده مش نسخة احتياطية صالحة.'; n.hidden = false; }
      };
      rd.readAsText(f);
    });
    var rv = body.querySelector('#hfz-rev');
    if (rv) rv.addEventListener('click', function () { startReview(due); });
    body.querySelector('#hfz-start').addEventListener('click', function () {
      ctx.list = portion(); ctx.i = 0; ctx.rep = 0;
      screen = 'lesson'; render();
    });
  }

  function renderPicker() {
    setTitle('اختار السورة');
    var out = '<button type="button" class="hfz-back2" id="hfz-pback">رجوع</button><div class="hfz-list">';
    for (var i = 1; i <= 114; i++) {
      out += '<button type="button" class="hfz-sura" data-s="' + i + '">' + esc(Q.n[i - 1]) + '<span>' + ar(countOf(i)) + ' آية</span></button>';
    }
    out += '</div>';
    body.innerHTML = out;
    body.querySelector('#hfz-pback').addEventListener('click', function () { screen = 'home'; render(); });
    body.querySelector('.hfz-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      ctx.pickS = +b.dataset.s; screen = 'ayahs'; render();
    });
  }

  function renderAyahs() {
    var s = ctx.pickS || 1;
    setTitle(suraName(s) + ' — اختار الآية');
    var n = countOf(s), out = '<button type="button" class="hfz-back2" id="hfz-aback">رجوع للسور</button><div class="hfz-grid2">';
    for (var i = 1; i <= n; i++) out += '<button type="button" class="hfz-n" data-a="' + i + '">' + ar(i) + '</button>';
    out += '</div>';
    body.innerHTML = out;
    body.querySelector('#hfz-aback').addEventListener('click', function () { screen = 'picker'; render(); });
    body.querySelector('.hfz-grid2').addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b) return;
      var st = state();
      st.cur = { s: s, a: +b.dataset.a };
      save();
      screen = 'home'; render();
    });
  }

  function renderLesson() {
    var st = state(), it = ctx.list[ctx.i];
    setTitle('درس النهارده');
    var total = ctx.list.length, rep = st.rep;
    body.innerHTML = '<div class="hfz-stage">' +
      '<div class="hfz-meta"><span>آية ' + ar(ctx.i + 1) + ' من ' + ar(total) + '</span><span>' + esc(suraName(it.s)) + ' — ' + ar(it.a) + '</span></div>' +
      '<div class="hfz-ayah">' + (hasBsm(it.s, it.a) ? '<span class="hfz-bsm">' + esc(Q.b) + '</span>' : '') +
        esc(ayahText(it.s, it.a, false)) + '<span class="hfz-num">' + ar(it.a) + '</span></div>' +
      '<p class="hfz-rep" id="hfz-rep-t">تكرار ' + ar(Math.min(ctx.rep + 1, rep)) + ' من ' + ar(rep) + '</p>' +
      '<div class="hfz-bar"><i id="hfz-bar"></i></div>' +
      '<button type="button" class="hfz-go" id="hfz-play">سمّعني</button>' +
      '<button type="button" class="hfz-ghost" id="hfz-next">الآية اللي بعدها</button></div>';
    paintBar();
    body.querySelector('#hfz-play').addEventListener('click', function () {
      if (playing) { stopAudio(); return; }
      if (ctx.rep >= state().rep) ctx.rep = 0;
      playAyah();
    });
    body.querySelector('#hfz-next').addEventListener('click', function () { stopAudio(); advance(); });
    playAyah();
  }
  function paintPlay() {
    var b = document.getElementById('hfz-play');
    if (b) b.textContent = playing ? 'وقّف' : 'سمّعني';
  }
  function paintBar() {
    var st = state();
    var pct = Math.round((Math.min(ctx.rep, st.rep) / st.rep) * 100);
    var b = document.getElementById('hfz-bar'); if (b) b.style.width = pct + '%';
    var t = document.getElementById('hfz-rep-t');
    if (t) t.textContent = 'تكرار ' + ar(Math.min(ctx.rep + 1, st.rep)) + ' من ' + ar(st.rep);
  }
  function playAyah() {
    var st = state(), it = ctx.list[ctx.i];
    var my = ++playToken;
    playing = true;
    paintPlay();
    try {
      au.playbackRate = st.slow ? 0.75 : 1;
      au.src = url(it.s, it.a);
      var p = au.play();
      if (p && p.catch) p.catch(function () { if (my === playToken) { playing = false; paintPlay(); } });
    } catch (e) { /* ignore */ }
    var nx = ctx.i + 1 < ctx.list.length ? ctx.list[ctx.i + 1] : null;
    if (nx) preload(nx.s, nx.a);
    au.onerror = function () {
      if (my !== playToken) return;
      if (!fbFiles[it.s + ':' + it.a]) { fbFiles[it.s + ':' + it.a] = true; playAyah(); return; }
      playing = false; paintPlay();
    };
    au.onended = function () {
      if (my !== playToken) return;
      ctx.rep++;
      if (ctx.rep < st.rep) { paintBar(); playAyah(); }
      else advance();
    };
  }
  function advance() {
    stopAudio();
    if (ctx.i + 1 < ctx.list.length) {
      ctx.i++; ctx.rep = 0;
      renderLesson();
    } else {
      startTest();
    }
  }

  function buildQuestions(count) {
    var st = state(), list = ctx.list, qs = [];
    var pool = list.slice();
    for (var k = 0; k < (count || 5); k++) {
      var it = pool[k % pool.length];
      var n = countOf(it.s);
      if (it.a + 1 > n) { it = pool[(k + 1) % pool.length]; n = countOf(it.s); }
      if (it.a + 1 > n) continue;
      var correct = it.a + 1;
      var opts = [correct];
      var cand = [correct + 1, correct + 2, correct - 1, correct - 2, correct + 3];
      for (var c = 0; c < cand.length && opts.length < 3; c++) {
        var v = cand[c];
        if (v >= 1 && v <= n && opts.indexOf(v) < 0) opts.push(v);
      }
      if (opts.length < 3) {
        for (var w = 1; w <= n && opts.length < 3; w++) {
          if (w !== it.a && opts.indexOf(w) < 0) opts.push(w);
        }
      }
      if (opts.length < 3) continue;
      opts = shuffle(opts);
      qs.push({ s: it.s, a: it.a, correct: correct, opts: opts, pick: 0, answered: false });
    }
    return qs;
  }
  function buildReviewQuestions(count) {
    var list = ctx.revList || [], qs = [];
    for (var k = 0; k < list.length && qs.length < count; k++) {
      var it = list[k], n = countOf(it.s), correct = it.a, opts = [correct];
      var cand = [correct + 1, correct - 1, correct + 2, correct - 2, correct + 3];
      for (var c = 0; c < cand.length && opts.length < 3; c++) {
        var v = cand[c];
        if (v >= 1 && v <= n && opts.indexOf(v) < 0) opts.push(v);
      }
      for (var w = 1; w <= n && opts.length < 3; w++) if (opts.indexOf(w) < 0) opts.push(w);
      if (opts.length < 3) continue;
      qs.push({ s: it.s, a: it.a, correct: correct, opts: shuffle(opts), answered: false });
    }
    return qs;
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function startTest() {
    stopAudio();
    ctx.mode = 'lesson';
    ctx.qs = buildQuestions(5);
    ctx.qi = 0; ctx.score = 0;
    if (!ctx.qs.length) { finish(); return; }
    screen = 'test'; render();
  }

  function startReview(due) {
    stopAudio();
    if (!due || !due.length) return;
    ctx.mode = 'review';
    ctx.revList = due;
    ctx.list = due;
    ctx.qs = buildReviewQuestions(Math.min(due.length, 10));
    ctx.qi = 0; ctx.score = 0;
    if (!ctx.qs.length) return;
    screen = 'test'; render();
  }

  function renderTest() {
    setTitle(ctx.mode === 'review' ? 'مراجعة' : 'اختبار سريع');
    var q = ctx.qs[ctx.qi];
    if (!q) return finish();
    var prompt = ctx.mode === 'review'
      ? 'إيه الآية اللي تكمّل «' + esc(shorten(ayahText(q.s, q.a, false), 22)) + '»؟'
      : 'إيه الآية اللي بعد «' + esc(shorten(ayahText(q.s, q.a, false))) + '»؟';
    var out = '<div class="hfz-stage"><div class="hfz-meta"><span>سؤال ' + ar(ctx.qi + 1) + ' من ' + ar(ctx.qs.length) + '</span><span>' + esc(suraName(q.s)) + '</span></div>' +
      '<p class="hfz-q">' + prompt + '</p>';
    for (var i = 0; i < q.opts.length; i++) {
      var a = q.opts[i];
      out += '<button type="button" class="hfz-opt" data-a="' + a + '">' + esc(ayahText(q.s, a, false)) + '</button>';
    }
    out += '<p class="hfz-fb" id="hfz-fb" hidden></p><button type="button" class="hfz-go" id="hfz-qnext" hidden>السؤال اللي بعده</button></div>';
    body.innerHTML = out;
    var fb = body.querySelector('#hfz-fb'), nx = body.querySelector('#hfz-qnext');
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.answered) return;
        q.answered = true;
        var pick = +b.dataset.a;
        var ok = pick === q.correct;
        q.ok = ok;
        if (ok) { ctx.score++; b.classList.add('ok'); fb.className = 'hfz-fb'; fb.textContent = 'صح'; }
        else {
          b.classList.add('bad');
          var right = body.querySelector('.hfz-opt[data-a="' + q.correct + '"]');
          if (right) right.classList.add('ok');
          fb.className = 'hfz-fb bad'; fb.textContent = 'الإجابة الصح ملوّنة';
        }
        fb.hidden = false; nx.hidden = false;
        body.querySelectorAll('.hfz-opt').forEach(function (x) { x.disabled = true; });
        nx.textContent = ctx.qi + 1 < ctx.qs.length ? 'السؤال اللي بعده' : 'شوف النتيجة';
      });
    });
    nx.addEventListener('click', function () {
      ctx.qi++;
      if (ctx.qi < ctx.qs.length) render();
      else if (ctx.mode === 'review') finishReview();
      else finish();
    });
  }
  function shorten(t, n) { var L = n || 42; return t.length > L ? t.slice(0, L) + '…' : t; }

  function finishReview() {
    stopAudio();
    var st = state(), day = today();
    for (var i = 0; i < ctx.qs.length; i++) {
      var q = ctx.qs[i], k = q.s + ':' + q.a, it = st.items[k];
      if (!it) continue;
      if (q.ok) {
        var box = Math.min((it.box || 1) + 1, 5);
        st.items[k] = { box: box, due: addDays(IVL[box - 1]), at: it.at || day };
      } else {
        st.items[k] = { box: 1, due: tomorrow(), at: it.at || day };
      }
    }
    var prev = st.log[day] || {};
    st.log[day] = { s: prev.s || 0, from: prev.from || 0, to: prev.to || 0, score: prev.score || 0, total: prev.total || 0, done: !!prev.done, rv: ctx.qs.length, rvScore: ctx.score || 0 };
    save();
    screen = 'reviewdone';
    render();
  }

  function renderReviewDone() {
    setTitle('خلصت المراجعة');
    var st = state(), d = st.log[today()] || {};
    var n = d.rv || 0, sc = d.rvScore || 0;
    var msg = sc >= n ? 'تمام، الآيات دي ثابتة.' : 'اللي غلط فيه هيرجع لك بكرة.';
    body.innerHTML =
      '<div class="hfz-done">' +
        '<p class="hfz-lab">مراجعة النهارده</p>' +
        '<p class="hfz-score">' + ar(sc) + ' من ' + ar(n) + '</p>' +
        '<p>' + esc(msg) + '</p>' +
        '<button type="button" class="hfz-go" id="hfz-fin">تم</button>' +
      '</div>';
    body.querySelector('#hfz-fin').addEventListener('click', function () { screen = 'home'; render(); });
  }

  function finish() {
    stopAudio();
    var st = state(), day = today();
    var first = ctx.list[0], last = ctx.list[ctx.list.length - 1];
    for (var i = 0; i < ctx.list.length; i++) {
      var it = ctx.list[i], k = it.s + ':' + it.a;
      var prev = st.items[k];
      st.items[k] = { box: prev && prev.box ? prev.box : 1, due: tomorrow(), at: prev && prev.at ? prev.at : day };
      var j = juzOf(it.s, it.a);
      if (!prev) st.juz[j] = (st.juz[j] || 0) + 1;
    }
    var total = ctx.qs ? ctx.qs.length : 0;
    st.log[day] = { s: first.s, from: first.a, to: last.a, score: ctx.score || 0, total: total, done: true };
    var a = last.a + 1, s = last.s;
    if (a > countOf(s)) { a = 1; s = s + 1; if (s > 114) { s = 114; a = countOf(114); } }
    st.cur = { s: s, a: a };
    save();
    screen = 'done';
    render();
  }

  /* ---------- نسخة احتياطية ---------- */
  function backupFile() {
    var data = { app: 'azan', kind: 'hifz', v: 1, at: new Date().toISOString(), state: S };
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'azan-hifz-' + today() + '.json';
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } a.remove(); }, 1500);
  }
  function applyBackup(obj) {
    if (!obj || typeof obj !== 'object') return false;
    var st = obj.state || obj;
    if (!st || typeof st !== 'object' || !st.items || typeof st.items !== 'object') return false;
    S.v = 1;
    if (st.cur && st.cur.s >= 1 && st.cur.s <= 114) S.cur = { s: st.cur.s | 0, a: Math.max(1, st.cur.a | 0) };
    if (st.daily >= 1 && st.daily <= 30) S.daily = st.daily | 0;
    if (st.rep === 3 || st.rep === 5 || st.rep === 7) S.rep = st.rep;
    S.slow = !!st.slow;
    S.items = st.items;
    S.juz = (st.juz && typeof st.juz === 'object') ? st.juz : {};
    S.log = (st.log && typeof st.log === 'object') ? st.log : {};
    clampCur();
    save();
    return true;
  }

  function renderDone() {
    setTitle('خلصت النهارده');
    var st = state(), d = st.log[today()] || {};
    var score = d.score || 0, total = d.total || 0;
    var lines = [
      'ربنا يبارك في حفظك، راجع بكرة عشان يثبت.',
      'خطوة كل يوم، والحفظ بيثبت بالتكرار.',
      'تمام كده. خلّي المراجعة بكرة أول حاجة.'
    ];
    var msg = lines[(new Date().getDate()) % lines.length];
    body.innerHTML =
      '<div class="hfz-done">' +
        (total ? '<p class="hfz-lab">نتيجة الاختبار</p>' +
        '<p class="hfz-score">' + ar(score) + ' من ' + ar(total) + '</p>' :
        '<p class="hfz-lab">خلصت آيات النهارده</p>') +
        '<p>' + esc(msg) + '</p>' +
        '<p class="hfz-lab">بكرة تكمل من ' + esc(suraName(st.cur.s)) + ' — آية ' + ar(st.cur.a) + '</p>' +
        '<button type="button" class="hfz-go" id="hfz-fin">تم</button>' +
      '</div>';
    body.querySelector('#hfz-fin').addEventListener('click', close);
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    buildCard();
    buildSheet();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopAudio(); });
    window.addEventListener('pagehide', stopAudio);
    if (window.MutationObserver) {
      new MutationObserver(function () {
        var v = document.documentElement.getAttribute('data-view');
        if (v !== 'quran' && root && !root.hidden) close();
        if (v === 'quran') ensureQuran().catch(function () { /* ignore */ });
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-view'] });
    }
    if (document.documentElement.getAttribute('data-view') === 'quran') ensureQuran().catch(function () { /* ignore */ });
    state();
    hydrate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
