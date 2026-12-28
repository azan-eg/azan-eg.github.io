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
      sc.onload = function () { Q = window.QURAN; try { clampCur(); } catch (e) { /* ignore */ } paintCard(); res(Q); };
      sc.onerror = function () { rej(new Error('quran')); };
      document.head.appendChild(sc);
    });
  }

  /* واجهة النسخ الاحتياطي مخفية بطلب من أحمد — الكود كله شغال زي ما هو،
     والرجوع بإننا نخلي العلم ده true تاني. مفيش أي بيانات بتتمسح. */
  var SHOW_BACKUP = false;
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
      items: {}, juz: {}, log: {}, name: '', certs: {}, exam: {}, exj: 30, exjSet: false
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
          if (typeof o.name === 'string') S.name = o.name.slice(0, 40);
          if (o.certs && typeof o.certs === 'object') S.certs = o.certs;
          if (o.exam && typeof o.exam === 'object') S.exam = o.exam;
          if (o.exj >= 1 && o.exj <= 30) S.exj = o.exj | 0;
          S.exjSet = !!o.exjSet;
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
    return JSON.stringify({ v: S.v, cur: S.cur, daily: S.daily, rep: S.rep, slow: S.slow, rec: S.rec, name: S.name || '', certs: S.certs || {}, exj: S.exj || 30, exjSet: !!S.exjSet, savedAt: S.savedAt || 0 });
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
      tx.oncomplete = function () { /* خلص */ };
      tx.onerror = function () { /* خطأ في التخزين */ };
      tx.onabort = function () { /* اتلغى */ };
    } catch (e) { /* ignore */ }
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
          S.name = meta.name || '';
          S.certs = meta.certs || {};
          S.exjSet = !!meta.exjSet;
          if (meta.exj >= 1 && meta.exj <= 30) S.exj = meta.exj | 0;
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
  function bsmBare(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '');
  }
  function bsmStrip(t) {
    var b = Q.b || '';
    if (!b) return t;
    if (t.indexOf(b) === 0) return t.slice(b.length).replace(/^[\s\u200f]+/, '');
    /* مقارنة بعد تجريد التشكيل: لو البسملة مخزّنة بعلامة زيادة (شدة مثلًا) */
    var nb = bsmBare(b), i = 0, acc = '';
    while (i < t.length && acc.length < nb.length) {
      var bc = bsmBare(t.charAt(i));
      if (bc) { if (nb.charAt(acc.length) !== bc) break; acc += bc; }
      i++;
    }
    if (acc === nb) {
      /* نشيل أي حركة فاضلة على آخر حرف من البسملة */
      while (i < t.length && !bsmBare(t.charAt(i))) i++;
      return t.slice(i).replace(/^[\s\u200f]+/, '');
    }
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
  function juzTotal(j) {
    var st = Q.j[j - 1], en = j < 30 ? Q.j[j] : null, n = 0;
    for (var su = st[0]; su <= 114; su++) {
      var from = su === st[0] ? st[1] : 1;
      var to = (en && su === en[0]) ? en[1] - 1 : Q.a[su - 1].length;
      if (to >= from) n += to - from + 1;
      if (en && su >= en[0]) break;
    }
    return n;
  }
  function juzMem(j) {
    var st = state(), n = 0;
    Object.keys(st.items).forEach(function (k) {
      var p = k.split(':'), s = +p[0], a = +p[1];
      if (s >= 1 && a >= 1 && juzOf(s, a) === j) n++;
    });
    return n;
  }
  /* اختبار الجزء مقفول لحد ما كل آيات الجزء تتحفظ (أو يكون فيه تقدّم سابق) */
  function juzMemDone(j) { return juzMem(j) >= juzTotal(j); }
  function exUnlocked(j) {
    if (juzMemDone(j)) return true;
    var e = exStateFor(j);
    for (var i = 1; i <= EXN; i++) if (e.st[i].pass || e.st[i].best) return true;
    return false;
  }
  function exLockLine(j) {
    var have = juzMem(j), all = juzTotal(j);
    /* الأرقام في span أعرض وأكبر عشان «٥» ما تتلخبطش مع الكلام حواليها */
    return 'الاختبار بيفتح لما تخلّص حفظ الجزء · حفظت <b class="hfz-cnt">' + ar(have) +
      '</b> آية من <b class="hfz-cnt">' + ar(all) + '</b>';
  }
  /* معيار واحد للشهادة: تخلّص المراحل الخمسة (exPassedFor) — زي كارت الشهادة */
  function certDue() {
    var st = state();
    st.certs = st.certs || {};
    for (var j = 1; j <= 30; j++) {
      if (st.certs[j]) continue;
      if (!exPassedFor(j)) continue;
      return j;
    }
    return 0;
  }

  /* ---------- الصوت ---------- */
  var au = new Audio(); au.preload = 'auto';
  var pre = new Audio(); pre.preload = 'auto';
  var playToken = 0, playing = false;
  /* ٣ مصادر للصوت: الحصري المعلم، الحصري العادي، وسيرفر تاني (islamic.network) */
  var SRC3 = 'https://cdn.islamic.network/quran/audio/128/ar.husary/';
  var srcTry = {};
  function globalIdx(s, a) { var n = 0; for (var i = 1; i < s; i++) n += countOf(i); return n + a; }
  function srcList(s, a) {
    return [
      BASE + REC + '/' + pad3(s) + pad3(a) + '.mp3',
      BASE + REC_FB + '/' + pad3(s) + pad3(a) + '.mp3',
      SRC3 + globalIdx(s, a) + '.mp3'
    ];
  }
  function url(s, a) {
    var L = srcList(s, a), i = Math.min(srcTry[s + ':' + a] || 0, L.length - 1);
    return L[i];
  }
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
      ensureQuran().then(function () { try { clampCur(); } catch (e) { /* ignore */ } if (root && !root.hidden) render(); }).catch(function () {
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
    try { body.classList.remove('hfz-body-lesson'); } catch (e) { /* ignore */ }
    if (screen === 'home') return renderHome();
    if (screen === 'picker') return renderPicker();
    if (screen === 'ayahs') return renderAyahs();
    if (screen === 'lesson') return renderLesson();
    if (screen === 'test') return renderTest();
    if (screen === 'done') return renderDone();
    if (screen === 'reviewdone') return renderReviewDone();
    if (screen === 'juzpick') return renderJuzPick();
    if (screen === 'exam') return renderExam();
    if (screen === 'quick') return renderQuick();
    if (screen === 'pickjuz') return renderPickJuz();
    if (screen === 'juzayat') return renderJuzAyat();
    if (screen === 'restore') return renderRestore();
    if (screen === 'ex1') return renderEx1();
    if (screen === 'ex2') return renderEx2();
    if (screen === 'ex3') return renderEx3();
    if (screen === 'ex4') return renderEx4();
    if (screen === 'ex5') return renderEx5();
    if (screen === 'exres') return renderExRes();
    if (screen === 'endquran') return renderEndQuran();
    if (screen === 'cert') return renderCert(ctx.certJ || 30);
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

  /* تمت مراجعة النهارده؟ (بتفضل لحد اليوم اللي بعده) */
  function revDoneToday() { var l = state().log[today()]; return !!(l && l.rv); }
  function hasAnyItems() { return Object.keys(state().items).length > 0; }
  /* آيات درس النهارده (للمراجعة نفس اليوم من غير ما نلمس مواعيد المراجعة) */
  function lessonListToday() {
    var l = state().log[today()] || {};
    return (l.lsList && l.lsList.length) ? l.lsList.slice() : [];
  }
  function revListToday() {
    var st = state(), l = st.log[today()];
    if (l && l.rvList && l.rvList.length) return l.rvList.slice();   /* نفس آيات المراجعة */
    return dueList();                                                /* وإلا المستحق النهارده */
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
    exJuzNow();
    var s = state();
    setTitle('حفظني');
    var doneToday = s.log[today()] && s.log[today()].done;
    var due = dueList();
    var dueTxt = due.length ? (ar(due.length) + (due.length <= 10 ? ' آيات' : ' آية')) : '';
    var cd = certDue();
    /* كارت المراجعة: رسالة أولًا، وبعدها «تمت المراجعة»، وبعدها المستحق، وأخيرًا سطر «لسه محفظتش» */
    var revCard = '';
    if (ctx.revMsg) {
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<p class="hfz-note" style="margin:0 0 10px">' + esc(ctx.revMsg) + '</p><div class="hfz-now">' +
        (due.length ? '<button type="button" class="hfz-link" id="hfz-rev-due">راجع المستحق</button>' : '') +
        '<button type="button" class="hfz-link" id="hfz-rev-ok">تمام</button></div></div>';
    } else if (revDoneToday() && revListToday().length) {
      var rp = (s.log[today()] || {}).rvPart || null;
      var doneTxt = (rp && rp.d < rp.t)
        ? ('راجعت ' + ar(rp.d) + ' من ' + ar(rp.t) + ' — فاضل ' + (rp.t - rp.d === 1 ? 'واحدة' : ar(rp.t - rp.d)))
        : 'تمت المراجعة';
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<div class="hfz-now"><b class="hfz-revdone">' + esc(doneTxt) + '</b>' +
        '<button type="button" class="hfz-link" id="hfz-rev-again">راجع تاني</button></div></div>';
    } else if (due.length) {
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<div class="hfz-now"><b>' + dueTxt + ' — يلا نراجعهم</b>' +
        '<button type="button" class="hfz-link" id="hfz-rev">ابدأ</button></div></div>';
    } else if (lessonListToday().length) {
      var lt = lessonListToday();
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<div class="hfz-now"><b>راجع آيات درس النهارده — ' + ar(lt.length) + (lt.length === 1 ? ' آية' : ' آيات') + '</b>' +
        '<button type="button" class="hfz-link" id="hfz-rev-today">راجع</button></div></div>';
    } else if (!hasAnyItems()) {
      revCard = '<p class="hfz-empty">لسه محفظتش — ابدأ درس النهارده</p>';
    }
    body.innerHTML =
      /* ١ — موضع الحفظ الحالي */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">هتحفظ من</p>' +
        '<div class="hfz-now"><b>' + juzPart(juzOf(s.cur.s, s.cur.a)) + ' · ' + esc(suraName(s.cur.s)) + ' · آية ' + ar(s.cur.a) + '</b>' +
        '<span class="hfz-posbtns"><button type="button" class="hfz-link" id="hfz-ayat">آيات الجزء</button>' +
        '<button type="button" class="hfz-link" id="hfz-change">غيّر</button></span></div>' +
      '</div>' +
      '<button type="button" class="hfz-go hfz-shine" id="hfz-start">ابدأ درس النهارده</button>' +
      /* ٢ — الاختبار */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">الاختبار</p>' +
        '<div class="hfz-examhead"><b>اختبار ' + juzPart(exJuz) + '</b>' +
        '<i class="hfz-state' + (exPassed() ? ' ok' : (exUnlocked(exJuz) ? '' : ' lock')) + '">' +
          (exPassed() ? 'خلص' : (!exUnlocked(exJuz) ? 'مقفول' : (exPassedCount() >= EXN ? 'المراحل خلصت' : (exPassedCount() ? 'المرحلة ' + ar(exNext()) + ' من ' + ar(EXN) : 'خمس مراحل')))) + '</i></div>' +
        '<div class="hfx-examrow">' +
          '<button type="button" class="hfz-link" id="hfz-quick">تجربة سريعة</button>' +
          '<button type="button" class="hfz-link" id="hfz-exam">افتح</button></div>' +
        (!exUnlocked(exJuz) ? '<p class="hfz-note" id="hfz-exam-note">' + exLockLine(exJuz) + '</p>'
          : (exPassed() ? '' : '<p class="hfz-note">الاختبار على ' + juzPart(exJuz) + '.</p>')) +
      '</div>' +
      /* ٣ — مراجعة النهارده */
      revCard +
      /* ٤ — إعدادات الدرس */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">كام آية في اليوم؟</p>' +
        '<div class="hfz-chips hfz-six" id="hfz-daily">' +
          [3, 5, 10, 15, 20, 30].map(function (n) { return '<button type="button" class="hfz-chip' + (s.daily === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + '</button>'; }).join('') +
        '</div>' +
        '<p class="hfz-lab" style="margin-top:14px">كل آية تتكرر كام مرة؟</p>' +
        '<div class="hfz-chips" id="hfz-rep">' +
          [3, 5, 7].map(function (n) { return '<button type="button" class="hfz-chip' + (s.rep === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + '</button>'; }).join('') +
        '</div>' +
        '<p class="hfz-lab" style="margin-top:14px">سرعة الصوت</p>' +
        '<div class="hfz-chips" id="hfz-speed">' +
          '<button type="button" class="hfz-chip' + (!s.slow ? ' on' : '') + '" data-v="0">عادي</button>' +
          '<button type="button" class="hfz-chip' + (s.slow ? ' on' : '') + '" data-v="1">بطيء</button>' +
        '</div>' +
      '</div>' +
      /* ٥ — الشهادة */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">الشهادة</p>' +
        (exPassed()
          ? '<p class="hfz-certready">شهادة ' + juzPart(exJuz) + ' — شهادتك جاهزة ألف مبروك</p>' +
            '<button type="button" class="hfz-go" id="hfz-cert-mine">افتح</button>'
          : '<div class="hfz-now"><b>شهادة ' + juzPart(exJuz) + ' — مقفولة</b></div>' +
            '<p class="hfz-note">' + certHintHtml() + '</p>') +
        (cd && cd !== exJuz ? '<p class="hfz-certready" style="margin-top:12px">شهادة ' + juzPart(cd) + ' — شهادتك جاهزة ألف مبروك</p>' +
          '<button type="button" class="hfz-go" id="hfz-cert-open">افتح</button>' : '') +
      '</div>' +
      '<button type="button" class="hfz-ghost" id="hfz-close2">بعدين</button>' +
      (SHOW_BACKUP ? '<div class="hfz-mini">' +
        '<button type="button" class="hfz-mini-b" id="hfz-bak">تصدير نسخة</button>' +
        '<button type="button" class="hfz-mini-b" id="hfz-res">استعادة نسخة</button>' +
      '</div>' : '') +
      '<input type="file" id="hfz-file" accept=".json,application/json,text/plain,application/octet-stream" hidden />' +
      '<p class="hfz-note" id="hfz-note" hidden></p>';

    body.querySelector('#hfz-change').addEventListener('click', function () { screen = 'pickjuz'; render(); });
    var ayb = body.querySelector('#hfz-ayat');
    if (ayb) ayb.addEventListener('click', function () { screen = 'juzayat'; render(); });
    body.querySelector('#hfz-close2').addEventListener('click', close);
    var rga = body.querySelector('#hfz-rev-again');
    if (rga) rga.addEventListener('click', function () {
      var oldTxt = rga.textContent;
      rga.disabled = true; rga.textContent = 'بنجهّز…';    /* رد فعل فوري */
      setTimeout(function () {
        try {
          var lg0 = (state().log[today()] || {});
          startReview(revListToday(), !!lg0.rvNoDue);
        } catch (err) {
          try { ctx.revMsg = 'حصلت مشكلة في تجهيز المراجعة — جرّب تاني.'; screen = 'home'; render(); } catch (e2) { /* ignore */ }
        } finally {
          var still = document.getElementById('hfz-rev-again');
          if (still) { still.disabled = false; still.textContent = oldTxt; }   /* الزرار ما يعلقش أبدًا */
        }
      }, 30);
    });
    var rt = body.querySelector('#hfz-rev-today');
    if (rt) rt.addEventListener('click', function () {
      var oldT = rt.textContent;
      rt.disabled = true; rt.textContent = 'بنجهّز…';
      setTimeout(function () {
        try {
          var lt = lessonListToday();
          if (!lt.length) { ctx.revMsg = 'مفيش آيات من درس النهارده للمراجعة.'; screen = 'home'; render(); }
          else startReview(lt, true);
        } catch (err) {
          try { ctx.revMsg = 'حصلت مشكلة في تجهيز المراجعة — جرّب تاني.'; screen = 'home'; render(); } catch (e2) { /* ignore */ }
        } finally {
          var st2 = document.getElementById('hfz-rev-today');
          if (st2) { st2.disabled = false; st2.textContent = oldT; }
        }
      }, 30);
    });
    var rok = body.querySelector('#hfz-rev-ok');
    if (rok) rok.addEventListener('click', function () { ctx.revMsg = ''; render(); });
    var rd = body.querySelector('#hfz-rev-due');
    if (rd) rd.addEventListener('click', function () {
      var dl = dueList();
      if (!dl.length) { ctx.revMsg = 'مفيش آيات مستحقة النهارده.'; render(); return; }
      startReview(dl);
    });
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
    var bakB = body.querySelector('#hfz-bak');
    if (bakB) bakB.addEventListener('click', function () {
      Promise.resolve(backupFile()).then(function (how) {
        var n = document.getElementById('hfz-note');
        if (!n) return;
        n.textContent = how === 'fail'
          ? 'المتصفح ده مش بيدعم تنزيل الملف. جرّب من متصفح تاني.'
          : (how === 'share'
            ? 'اختار «حفظ في الملفات» عشان تحتفظ بالنسخة.'
            : 'الملف نزل باسم ' + backupName() + ' — لو المتصفح فتحه في تاب جديد، اضغط مشاركة ثم حفظ في الملفات.');
        n.hidden = false;
      });
    });
    var resB = body.querySelector('#hfz-res');
    if (resB) resB.addEventListener('click', function () {
      var f = document.getElementById('hfz-file'); if (f) f.click();
    });
    var fileB = body.querySelector('#hfz-file');
    if (fileB) fileB.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var obj = null, ok = false;
        try { obj = JSON.parse(String(rd.result)); } catch (err) { obj = null; }
        var c = backupCheck(obj);
        try { e.target.value = ''; } catch (err2) { /* ignore */ }
        var n = document.getElementById('hfz-note');
        if (!c) {
          if (n) { n.textContent = 'الملف ده مش نسخة احتياطية من حفظني — اختار ملف hifzi-backup-….json.'; n.hidden = false; }
          return;
        }
        ctx.pending = c;
        screen = 'restore'; render();
      };
      rd.readAsText(f);
    });
    var xb = body.querySelector('#hfz-exam');
    var qb = body.querySelector('#hfz-quick');
    if (qb) qb.addEventListener('click', function () { exJuzNow(); screen = 'quick'; ctx.quick = null; render(); });
    if (xb) xb.addEventListener('click', function () {
      exJuzNow();
      if (!exUnlocked(exJuz)) {
        var n = document.getElementById('hfz-exam-note');
        var left = juzTotal(exJuz) - juzMem(exJuz);
        if (n) { n.textContent = 'ناقص ' + ar(left) + ' آية في ' + juzPart(exJuz) + ' قبل ما الاختبار يفتح.'; }
        return;
      }
      screen = 'exam'; render();
    });
    var cm = body.querySelector('#hfz-cert-mine');
    if (cm) cm.addEventListener('click', function () { ctx.certJ = exJuz; screen = 'cert'; render(); });
    var co = body.querySelector('#hfz-cert-open');
    if (co) co.addEventListener('click', function () { ctx.certJ = certDue(); screen = 'cert'; render(); });
    var rv = body.querySelector('#hfz-rev');
    if (rv) rv.addEventListener('click', function () { startReview(due); });
    body.querySelector('#hfz-start').addEventListener('click', function () {
      ctx.list = portion(); ctx.i = resumeIndex(ctx.list); ctx.rep = 0;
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
    var jz = juzOf(it.s, it.a);
    body.innerHTML = '<div class="hfz-stage hfz-lstage">' +
      dotsHtml(ctx.i) +
      '<p class="hfz-juzline">حفظت ' + ar(juzMem(jz)) + ' من ' + ar(juzTotal(jz)) + ' آية</p>' +
      '<div class="hfz-meta"><span>آية ' + ar(ctx.i + 1) + ' من ' + ar(total) + '</span><span>' + esc(suraName(it.s)) + ' — ' + ar(it.a) + '</span></div>' +
      (hasBsm(it.s, it.a) ? '<p class="hfz-bsm-line">' + esc(Q.b) + '</p>' : '') +
      '<div class="hfz-ayah">' +
        ayahHtml(it.s, it.a) + '</div>' +
      '<div class="hfz-ctrls">' +
        '<button type="button" class="hfz-go" id="hfz-play">سمّعني</button>' +
        '<button type="button" class="hfz-ghost" id="hfz-next">الآية اللي بعدها</button>' +
      '</div>' +
      '<p class="hfz-rep" id="hfz-rep-t">تكرار ' + ar(Math.min(ctx.rep + 1, repFor(it))) + ' من ' + ar(repFor(it)) + '</p>' +
      '<div class="hfz-bar"><i id="hfz-bar"></i></div>' +
      '</div>';
    body.classList.add('hfz-body-lesson');
    saveLessonPos(it);
    paintBar();
    body.querySelector('#hfz-play').addEventListener('click', function () {
      if (playing) { stopAudio(); return; }
      if (ctx.rep >= state().rep) ctx.rep = 0;
      playAyah();
    });
    body.querySelector('#hfz-next').addEventListener('click', function () { stopAudio(); advance(); });
    /* تشغيل تلقائي أول ما الدرس يفتح (الفتح نفسه إيماءة مستخدم) — ولو المتصفح رفضه «سمّعني» بديل */
    playAyah();
  }
  /* خلصت المصحف */
  function renderEndQuran() {
    setTitle('خلصت المصحف');
    body.innerHTML = '<div class="hfz-done">' +
      '<p class="hfz-lab">خلصت المصحف</p>' +
      '<p class="hfz-score">١١٤ سورة</p>' +
      '<p>تقبل الله — كمّل ثبّت اللي حفظته بالمراجعة.</p>' +
      '<button type="button" class="hfz-go" id="hfz-end-home">رجوع للرئيسية</button></div>';
    var hb = body.querySelector('#hfz-end-home');
    if (hb) hb.addEventListener('click', function () { ctx.revMsg = ''; screen = 'home'; render(); });
  }
  /* آية بشكل المصحف: النص + الرقم المزخرف ﴿٤﴾ في نفس السطر (الكلمة الأخيرة والرقم مبيتفصلوش) */
  function ayahHtml(s, a) {
    var t = ayahText(s, a, false);
    var i = t.lastIndexOf(' ');
    var head = i > 0 ? t.slice(0, i + 1) : '';
    var tail = i > 0 ? t.slice(i + 1) : t;
    return esc(head) + '<span class="hfz-endwrap">' + esc(tail) + ' <span class="hfz-end">﴿' + ar(a) + '﴾</span></span>';
  }
  /* ٥ نقط فوق الدرس — نقطة تتلوّن كل ما تخلص آية */
  function dotsHtml(done) {
    var out = '<div class="hfz-dots" aria-hidden="true">';
    for (var i = 0; i < 5; i++) out += '<i' + (i < Math.min(5, done) ? ' class="on"' : '') + '></i>';
    return out + '</div>';
  }
  function paintPlay() {
    var b = document.getElementById('hfz-play');
    if (b) b.textContent = playing ? 'وقّف' : 'سمّعني';
  }
  function paintBar() {
    var st = state();
    var rp = repFor(ctx.list && ctx.list[ctx.i]);
    var pct = Math.round((Math.min(ctx.rep, rp) / rp) * 100);
    var b = document.getElementById('hfz-bar'); if (b) b.style.width = pct + '%';
    var t = document.getElementById('hfz-rep-t');
    if (t) t.textContent = 'تكرار ' + ar(Math.min(ctx.rep + 1, rp)) + ' من ' + ar(rp);
  }
  /* رسالة فشل الصوت + زرار «جرّب تاني» */
  function hideAudioErr() {
    try { var d = document.getElementById('hfz-audio-err'); if (d && d.parentNode) d.parentNode.removeChild(d); } catch (e) { /* ignore */ }
  }
  function showAudioErr() {
    try {
      if (document.getElementById('hfz-audio-err')) return;
      var ay = body.querySelector('.hfz-ayah');
      if (!ay) return;
      var d = document.createElement('div');
      d.id = 'hfz-audio-err';
      d.className = 'hfz-audioerr';
      d.innerHTML = '<p>الصوت مش راضي يشتغل — اتأكد من النت</p>' +
        '<button type="button" class="hfz-ghost" id="hfz-audio-retry">جرّب تاني</button>';
      ay.parentNode.insertBefore(d, ay.nextSibling);
      d.querySelector('#hfz-audio-retry').addEventListener('click', function () {
        try {
          var it = ctx.list[ctx.i];
          if (it) srcTry[it.s + ':' + it.a] = 0;
          hideAudioErr();
          playAyah();
        } catch (e) { /* ignore */ }
      });
    } catch (e) { /* ignore */ }
  }
  function audioFail(it, key, my, err) {
    if (my !== playToken) return;
    /* المتصفح رفض التشغيل التلقائي؟ مش مشكلة نت — نسيب «سمّعني» بديل من غير رسالة خطأ */
    if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) { playing = false; paintPlay(); return; }
    var n = (srcTry[key] || 0) + 1;
    if (n < srcList(it.s, it.a).length) { srcTry[key] = n; playAyah(); return; }
    playing = false; paintPlay(); showAudioErr();
  }
  /* الفاتحة ١:١ هي البسملة نفسها — بنقراها مرة واحدة بدل تكرار الآيات (٣ مرات) */
  function repFor(it) {
    var st = state();
    if (it && it.s === 1 && it.a === 1) return 1;
    return st.rep;
  }
  function playAyah() {
    var st = state(), it = ctx.list[ctx.i];
    if (!it) return;
    var key = it.s + ':' + it.a;
    var my = ++playToken;
    playing = true;
    ctx.audioOn = true;
    paintPlay();
    hideAudioErr();
    try {
      au.playbackRate = st.slow ? 0.75 : 1;
      au.src = url(it.s, it.a);
      var p = au.play();
      if (p && p.catch) p.catch(function (e) { audioFail(it, key, my, e); });
    } catch (e) { audioFail(it, key, my); }
    var nx = ctx.i + 1 < ctx.list.length ? ctx.list[ctx.i + 1] : null;
    if (nx) preload(nx.s, nx.a);
    au.onerror = function () { audioFail(it, key, my); };
    au.onended = function () {
      if (my !== playToken) return;
      ctx.rep++;
      if (ctx.rep < repFor(it)) { paintBar(); playAyah(); }
      else advance();
    };
  }
  /* «كمّل من آخر آية وقفت عندها» — بنحفظ موضع الدرس في اليوم */
  function resumeIndex(list) {
    try {
      var st = state(), p = st.ls;
      if (!p || p.d !== today() || !list || !list.length) return 0;
      for (var i = 0; i < list.length; i++) if (list[i].s === p.s && list[i].a === p.a) return i;
    } catch (e) { /* ignore */ }
    return 0;
  }
  function saveLessonPos(it) {
    try {
      if (!it) return;
      var st = state();
      st.ls = { d: today(), s: it.s, a: it.a };
      save();
    } catch (e) { /* ignore */ }
  }
  function advance() {
    stopAudio();
    if (ctx.i + 1 < ctx.list.length) {
      ctx.i++; ctx.rep = 0;
      saveLessonPos(ctx.list[ctx.i]);
      renderLesson();
    } else {
      var last = ctx.list[ctx.list.length - 1];
      if (last && last.s === 114 && last.a >= countOf(114)) {
        stopAudio();
        screen = 'endquran'; render();
        return;
      }
      startTest();
    }
  }

  function buildQuestions(count) {
    var list = ctx.list.slice(), qs = [], used = {}, want = count || 5;
    for (var k = 0; k < list.length && qs.length < want; k++) {
      var it = list[k], key = it.s + ':' + it.a;
      if (used[key]) continue;
      if (it.a + 1 > countOf(it.s)) continue;
      if (!usableAyah(it.s, it.a, 2)) continue;          /* البسملة مش آية، ومش سؤال */
      if (!usableAyah(it.s, it.a + 1, 3)) continue;
      var opts = numOpts(it.a + 1, it.s, 3, [it.a]);     /* الخيار الصح مش هو نص السؤال */
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, correct: it.a + 1, opts: opts, pick: 0, answered: false });
    }
    return qs;
  }
  function buildReviewQuestions(count) {
    var list = ctx.revList || [], qs = [], used = {}, want = count || 5;
    for (var k = 0; k < list.length && qs.length < want; k++) {
      var it = list[k], key = it.s + ':' + it.a;
      if (used[key]) continue;
      /* نص السؤال = الآية اللي قبلها، والإجابة = الآية نفسها — مش نفس النص */
      var stemS = it.s, stem, correct;
      if (it.a > 1) { stem = it.a - 1; correct = it.a; }
      else {                                   /* أول آية في السورة: نبدأ من آخر آية في السورة اللي قبلها */
        if (it.s <= 1) continue;
        stemS = it.s - 1; stem = countOf(stemS); correct = 1;
      }
      if (correct > countOf(it.s)) continue;
      if (!usableAyah(stemS, stem, 2)) continue;
      if (!usableAyah(it.s, correct, 3)) continue;
      var opts = numOpts(correct, it.s, 3, [stemS === it.s ? stem : 0]);
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, stem: stem, stemS: stemS, correct: correct, opts: opts, answered: false });
    }
    return qs;
  }

  /* اختيارات بأقل قيود (للمراجعة على آيات قصيرة): آية كاملة واحدة على الأقل، مفيش تكرار نص */
  function numOptsLoose(correct, sura, count, ban) {
    var n = countOf(sura), seen = {}, out = [], ctext = norm(ayahText(sura, correct, false));
    seen[correct] = 1;
    (ban || []).forEach(function (x) { seen[x] = 1; });
    var cand = shuffle((function () { var a = []; for (var v = 1; v <= n; v++) if (!seen[v]) a.push(v); return a; })());
    for (var i = 0; i < cand.length && out.length < count - 1; i++) {
      var t = norm(ayahText(sura, cand[i], false));
      if (!t || t === ctext) continue;
      var dup = false;
      for (var j = 0; j < out.length; j++) if (norm(ayahText(sura, out[j], false)) === t) { dup = true; break; }
      if (dup) continue;
      out.push(cand[i]);
    }
    if (out.length < count - 1) return null;
    return shuffle([correct].concat(out));
  }
  /* مراجعة بمعايير مخففة: «إيه الآية اللي بعدها» على نفس الآيات */
  function buildReviewLoose(list, count) {
    var qs = [], used = {}, want = count || 5;
    for (var k = 0; k < list.length && qs.length < want; k++) {
      var it = list[k], key = it.s + ':' + it.a;
      if (used[key]) continue;
      var stemS = it.s, stem, correct;
      if (it.a > 1) { stem = it.a - 1; correct = it.a; }
      else { if (it.s <= 1) continue; stemS = it.s - 1; stem = countOf(stemS); correct = 1; }
      if (correct > countOf(it.s)) continue;
      if (isBsmPart(stemS, stem) || isBsmPart(it.s, correct)) continue;
      var opts = numOptsLoose(correct, it.s, 3, [stemS === it.s ? stem : 0]);
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, stem: stem, stemS: stemS, correct: correct, opts: opts, answered: false });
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
    if (!ctx.qs.length) {
      ctx.revMsg = 'الآيات دي قصيرة مفيش عليها أسئلة — كمّل درس بكرة';
      screen = 'home'; render();
      return;
    }
    screen = 'test'; render();
  }

  function startReview(due, noDue) {
    stopAudio();
    ctx.revNoDue = !!noDue;
    var list = (due && due.length) ? due : null;
    if (!list) { try { list = revListToday(); } catch (e) { list = null; } }
    if (!list || !list.length) { try { list = dueList(); } catch (e2) { list = null; } }
    if (!list || !list.length) {
      ctx.revMsg = 'مفيش آيات محفوظة للمراجعة دلوقتي.';
      screen = 'home'; render();
      return false;
    }
    /* الآيات اللي بتغلط فيها بترجع أكتر: الأعلى في عدد الغلطات الأول */
    try {
      var stm = state();
      list = list.slice().sort(function (x, y) {
        var mx = (stm.items[x.s + ':' + x.a] || {}).miss || 0;
        var my = (stm.items[y.s + ':' + y.a] || {}).miss || 0;
        return my - mx;
      });
    } catch (e3) { /* ignore */ }
    due = list;
    ctx.mode = 'review';
    ctx.reveal = false; ctx.hideStem = false;
    ctx.revList = due;
    ctx.list = due;
    try {   /* نحفظ قائمة اليوم من أول المراجعة عشان «راجع تاني» تشتغل حتى لو خرج في النص */
      var stt = state(), dd = today();
      var lg = stt.log[dd] || {};
      lg.rvList = due.map(function (x) { return { s: x.s, a: x.a }; }).slice(0, 20);
      lg.rvNoDue = ctx.revNoDue ? 1 : 0;
      stt.log[dd] = lg; save();
    } catch (e) { /* ignore */ }
    var want = Math.min(due.length, 10);
    ctx.qs = buildReviewQuestions(want);
    if (ctx.qs.length < want) {                 /* نكمّل بالمعايير المخففة بدل ما نسكت */
      var extra = buildReviewLoose(due, want), have = {}, i;
      for (i = 0; i < ctx.qs.length; i++) have[ctx.qs[i].s + ':' + ctx.qs[i].stem] = 1;
      for (i = 0; i < extra.length && ctx.qs.length < want; i++) {
        var k2 = extra[i].s + ':' + extra[i].stem;
        if (have[k2]) continue;
        have[k2] = 1; ctx.qs.push(extra[i]);
      }
    }
    ctx.qi = 0; ctx.score = 0;
    try {                                     /* تغطية: كل آية مستحقة لها سؤال، ولو مفيش نقول كام من كام */
      var cov = {}, cN = 0;
      for (var ci = 0; ci < ctx.qs.length; ci++) { var ck = ctx.qs[ci].s + ':' + ctx.qs[ci].a; if (!cov[ck]) { cov[ck] = 1; cN++; } }
      var stl = state(), dl = today(), lg2 = stl.log[dl] || {};
      lg2.rvPart = { d: cN, t: due.length };
      stl.log[dl] = lg2; save();
    } catch (e) { /* ignore */ }
    if (!ctx.qs.length) {
      ctx.revMsg = 'الآيات دي قصيرة مفيش عليها أسئلة — كمّل درس بكرة';
      screen = 'home'; render();
      return;
    }
    ctx.revMsg = '';
    screen = 'test'; render();
    return true;
  }

  function renderTest() {
    setTitle(ctx.mode === 'review' ? 'مراجعة' : 'اختبار سريع');
    var q = ctx.qs[ctx.qi];
    if (!q) return finish();
    var stemS = q.stemS || q.s, stem = q.stem || q.a;
    /* في المراجعة: السؤال يبدأ من غير اختيارات — تسمّع الأول وبعدين تكشف */
    var recite = ctx.mode === 'review' && !ctx.reveal;
    var out = '<div class="hfz-stage"><div class="hfz-meta"><span>سؤال ' + ar(ctx.qi + 1) + ' من ' + ar(ctx.qs.length) + '</span><span>' + esc(suraName(q.s)) + '</span></div>' +
      (ctx.hideStem ? '<div class="hfz-hidestem"><p class="hfz-lab">الآية مخفية — سمّع من دماغك</p></div>'
        : '<div class="hfz-box"><p class="hfz-lab">الآية</p><div class="hfz-ayah">' + ayahHtml(stemS, stem) + '</div></div>') +
      '<p class="hfz-q">إيه الآية اللي بعدها؟</p>';
    if (recite) {
      out += '<button type="button" class="hfz-go" id="hfz-hide">سمّع من غير ما أشوف</button>' +
             '<button type="button" class="hfz-ghost" id="hfz-show">ورّيني الاختيارات</button>';
    } else {
      for (var i = 0; i < q.opts.length; i++) {
        var a = q.opts[i];
        out += '<button type="button" class="hfz-opt" data-a="' + a + '">' + esc(ayahText(q.s, a, false)) + '</button>';
      }
    }
    out += '<p class="hfz-fb" id="hfz-fb" hidden></p><button type="button" class="hfz-go" id="hfz-qnext" hidden>السؤال اللي بعده</button></div>';
    body.innerHTML = out;
    var hideBtn = body.querySelector('#hfz-hide');
    if (hideBtn) hideBtn.addEventListener('click', function () { ctx.hideStem = true; renderTest(); });
    var showBtn = body.querySelector('#hfz-show');
    if (showBtn) showBtn.addEventListener('click', function () { ctx.reveal = true; renderTest(); });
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
        /* الآية الصح تظهر كاملة في صندوق لوحده */
        if (!ok && !body.querySelector('.hfz-reveal')) {
          var rv = document.createElement('div');
          rv.className = 'hfz-reveal' + (ok ? ' ok' : ' bad');
          rv.innerHTML = '<p class="hfz-lab">الآية الصح</p>' +
            '<div class="hfz-ayah">' + ayahHtml(q.s, q.correct) + '</div>';
          fb.parentNode.insertBefore(rv, fb);
        }
        fb.hidden = false; nx.hidden = false;
        body.querySelectorAll('.hfz-opt').forEach(function (x) { x.disabled = true; });
        nx.textContent = ctx.qi + 1 < ctx.qs.length ? 'التالي' : 'شوف النتيجة';
      });
    });
    nx.addEventListener('click', function () {
      ctx.qi++; ctx.reveal = false; ctx.hideStem = false;
      if (ctx.qi < ctx.qs.length) render();
      else if (ctx.mode === 'review') finishReview();
      else finish();
    });
  }
  function shorten(t, n) { var L = n || 42; return t.length > L ? t.slice(0, L) + '…' : t; }

  function finishReview() {
    stopAudio();
    var st = state(), day = today();
    for (var i = 0; !ctx.revNoDue && i < ctx.qs.length; i++) {
      var q = ctx.qs[i], k = q.s + ':' + q.a, it = st.items[k];
      if (!it) continue;
      if (q.ok) {
        var box = Math.min((it.box || 1) + 1, 5);
        st.items[k] = { box: box, due: addDays(IVL[box - 1]), at: it.at || day, miss: it.miss || 0 };
      } else {
        st.items[k] = { box: 1, due: tomorrow(), at: it.at || day, miss: (it.miss || 0) + 1 };
      }
    }
    var prev = st.log[day] || {};
    st.log[day] = { s: prev.s || 0, from: prev.from || 0, to: prev.to || 0, score: prev.score || 0, total: prev.total || 0, done: !!prev.done, rv: ctx.qs.length, rvScore: ctx.score || 0,
      rvList: ctx.qs.map(function (q) { return { s: q.s, a: q.a }; }).slice(0, 20),
      rvPart: prev.rvPart || null, lsList: prev.lsList || null, rvNoDue: ctx.revNoDue ? 1 : 0 };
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
    var prevLog = st.log[day] || {};
    st.log[day] = {
      s: first.s, from: first.a, to: last.a, score: ctx.score || 0, total: total, done: true,
      rv: prevLog.rv || 0, rvScore: prevLog.rvScore || 0, rvList: prevLog.rvList || null,
      lsList: ctx.list.map(function (x) { return { s: x.s, a: x.a }; })   /* آيات درس النهارده للمراجعة نفس اليوم */
    };
    var a = last.a + 1, s = last.s;
    if (a > countOf(s)) { a = 1; s = s + 1; if (s > 114) { s = 114; a = countOf(114); } }
    st.cur = { s: s, a: a };
    save();
    screen = 'done';
    render();
  }


  /* ---------- اختبار إتمام الجزء (٥ مراحل) ---------- */
  /* كل الأسئلة بتتولّد من quran.js محليًا — مفيش سيرفر ولا API.
     التقدم في S.exam جوه hifz.v1 نفسه، فبيدخل مع النسخة الاحتياطية. */
  var EXN = 5, EXPASS = 70, EXJUZ = 30;
  /* خريطة صفحات مصحف المدينة (٦٠٤ صفحة) — صفحة:سورة:آية:عدد.
     متحقّق منها: مجموع الآيات ٦٢٣٦، مفيش فجوة ولا تكرار، جزء ٣٠ = ٥٨٢–٦٠٤. */
  var QPAGES = '1:1:1:7;2:2:1:5;3:2:6:11;4:2:17:8;5:2:25:5;6:2:30:8;7:2:38:11;8:2:49:9;9:2:58:4;10:2:62:8;11:2:70:7;12:2:77:7;13:2:84:5;14:2:89:5;15:2:94:8;16:2:102:4;17:2:106:7;18:2:113:7;19:2:120:7;20:2:127:8;21:2:135:7;22:2:142:4;23:2:146:8;24:2:154:10;25:2:164:6;26:2:170:7;27:2:177:5;28:2:182:5;29:2:187:4;30:2:191:6;31:2:197:6;32:2:203:8;33:2:211:5;34:2:216:4;35:2:220:5;36:2:225:6;37:2:231:3;38:2:234:4;39:2:238:8;40:2:246:3;41:2:249:4;42:2:253:4;43:2:257:3;44:2:260:5;45:2:265:5;46:2:270:5;47:2:275:7;48:2:282:1;49:2:283:4;50:3:1:9;51:3:10:6;52:3:16:7;53:3:23:7;54:3:30:8;55:3:38:8;56:3:46:7;57:3:53:9;58:3:62:9;59:3:71:7;60:3:78:6;61:3:84:8;62:3:92:9;63:3:101:8;64:3:109:7;65:3:116:6;66:3:122:11;67:3:133:8;68:3:141:8;69:3:149:5;70:3:154:4;71:3:158:8;72:3:166:8;73:3:174:7;74:3:181:6;75:3:187:8;76:3:195:6;77:4:1:6;78:4:7:5;79:4:12:3;80:4:15:5;81:4:20:4;82:4:24:3;83:4:27:7;84:4:34:4;85:4:38:7;86:4:45:7;87:4:52:8;88:4:60:6;89:4:66:9;90:4:75:5;91:4:80:7;92:4:87:5;93:4:92:3;94:4:95:7;95:4:102:4;96:4:106:8;97:4:114:8;98:4:122:6;99:4:128:7;100:4:135:6;101:4:141:7;102:4:148:7;103:4:155:8;104:4:163:8;105:4:171:5;106:4:176:3;107:5:3:3;108:5:6:4;109:5:10:4;110:5:14:4;111:5:18:6;112:5:24:8;113:5:32:5;114:5:37:5;115:5:42:4;116:5:46:5;117:5:51:7;118:5:58:7;119:5:65:6;120:5:71:6;121:5:77:6;122:5:83:7;123:5:90:6;124:5:96:8;125:5:104:5;126:5:109:5;127:5:114:7;128:6:1:8;129:6:9:10;130:6:19:9;131:6:28:8;132:6:36:9;133:6:45:8;134:6:53:7;135:6:60:9;136:6:69:5;137:6:74:8;138:6:82:9;139:6:91:4;140:6:95:7;141:6:102:9;142:6:111:8;143:6:119:6;144:6:125:7;145:6:132:6;146:6:138:5;147:6:143:4;148:6:147:5;149:6:152:6;150:6:158:8;151:7:1:11;152:7:12:11;153:7:23:8;154:7:31:7;155:7:38:6;156:7:44:8;157:7:52:6;158:7:58:10;159:7:68:6;160:7:74:8;161:7:82:6;162:7:88:8;163:7:96:9;164:7:105:16;165:7:121:10;166:7:131:7;167:7:138:6;168:7:144:6;169:7:150:6;170:7:156:4;171:7:160:4;172:7:164:7;173:7:171:8;174:7:179:9;175:7:188:8;176:7:196:11;177:8:1:8;178:8:9:8;179:8:17:9;180:8:26:8;181:8:34:7;182:8:41:5;183:8:46:7;184:8:53:9;185:8:62:8;186:8:70:6;187:9:1:6;188:9:7:7;189:9:14:7;190:9:21:6;191:9:27:5;192:9:32:5;193:9:37:4;194:9:41:7;195:9:48:7;196:9:55:7;197:9:62:7;198:9:69:4;199:9:73:7;200:9:80:7;201:9:87:7;202:9:94:6;203:9:100:7;204:9:107:5;205:9:112:6;206:9:118:5;207:9:123:7;208:10:1:6;209:10:7:8;210:10:15:6;211:10:21:5;212:10:26:8;213:10:34:9;214:10:43:11;215:10:54:8;216:10:62:9;217:10:71:8;218:10:79:10;219:10:89:9;220:10:98:9;221:10:107:8;222:11:6:7;223:11:13:7;224:11:20:9;225:11:29:9;226:11:38:8;227:11:46:8;228:11:54:9;229:11:63:9;230:11:72:10;231:11:82:7;232:11:89:9;233:11:98:11;234:11:109:9;235:11:118:10;236:12:5:10;237:12:15:8;238:12:23:8;239:12:31:7;240:12:38:6;241:12:44:9;242:12:53:11;243:12:64:6;244:12:70:9;245:12:79:8;246:12:87:9;247:12:96:8;248:12:104:8;249:13:1:5;250:13:6:8;251:13:14:5;252:13:19:10;253:13:29:6;254:13:35:8;255:13:43:6;256:14:6:5;257:14:11:8;258:14:19:6;259:14:25:9;260:14:34:9;261:14:43:10;262:15:1:15;263:15:16:16;264:15:32:20;265:15:52:19;266:15:71:20;267:15:91:15;268:16:7:8;269:16:15:12;270:16:27:8;271:16:35:8;272:16:43:12;273:16:55:10;274:16:65:8;275:16:73:7;276:16:80:8;277:16:88:6;278:16:94:9;279:16:103:8;280:16:111:8;281:16:119:10;282:17:1:7;283:17:8:10;284:17:18:10;285:17:28:11;286:17:39:11;287:17:50:9;288:17:59:8;289:17:67:9;290:17:76:11;291:17:87:10;292:17:97:8;293:17:105:11;294:18:5:11;295:18:16:5;296:18:21:7;297:18:28:7;298:18:35:11;299:18:46:8;300:18:54:8;301:18:62:13;302:18:75:9;303:18:84:14;304:18:98:13;305:19:1:11;306:19:12:14;307:19:26:13;308:19:39:13;309:19:52:13;310:19:65:12;311:19:77:19;312:19:96:15;313:20:13:25;314:20:38:14;315:20:52:13;316:20:65:12;317:20:77:11;318:20:88:11;319:20:99:15;320:20:114:12;321:20:126:10;322:21:1:10;323:21:11:14;324:21:25:11;325:21:36:9;326:21:45:13;327:21:58:15;328:21:73:9;329:21:82:9;330:21:91:11;331:21:102:11;332:22:1:5;333:22:6:10;334:22:16:8;335:22:24:7;336:22:31:8;337:22:39:8;338:22:47:9;339:22:56:9;340:22:65:8;341:22:73:6;342:23:1:17;343:23:18:10;344:23:28:15;345:23:43:17;346:23:60:15;347:23:75:15;348:23:90:15;349:23:105:14;350:24:1:10;351:24:11:10;352:24:21:7;353:24:28:4;354:24:32:5;355:24:37:7;356:24:44:10;357:24:54:5;358:24:59:3;359:24:62:5;360:25:3:9;361:25:12:9;362:25:21:12;363:25:33:11;364:25:44:12;365:25:56:12;366:25:68:10;367:26:1:19;368:26:20:20;369:26:40:21;370:26:61:23;371:26:84:28;372:26:112:25;373:26:137:23;374:26:160:24;375:26:184:23;376:26:207:21;377:27:1:13;378:27:14:9;379:27:23:13;380:27:36:9;381:27:45:11;382:27:56:8;383:27:64:13;384:27:77:12;385:27:89:10;386:28:6:8;387:28:14:8;388:28:22:7;389:28:29:7;390:28:36:8;391:28:44:7;392:28:51:9;393:28:60:11;394:28:71:7;395:28:78:7;396:28:85:10;397:29:7:8;398:29:15:9;399:29:24:7;400:29:31:8;401:29:39:7;402:29:46:7;403:29:53:11;404:29:64:11;405:30:6:10;406:30:16:9;407:30:25:8;408:30:33:9;409:30:42:9;410:30:51:10;411:31:1:11;412:31:12:8;413:31:20:9;414:31:29:6;415:32:1:11;416:32:12:9;417:32:21:10;418:33:1:6;419:33:7:9;420:33:16:7;421:33:23:8;422:33:31:5;423:33:36:8;424:33:44:7;425:33:51:4;426:33:55:8;427:33:63:11;428:34:1:7;429:34:8:7;430:34:15:8;431:34:23:9;432:34:32:8;433:34:40:9;434:34:49:9;435:35:4:8;436:35:12:7;437:35:19:12;438:35:31:8;439:35:39:6;440:35:45:13;441:36:13:15;442:36:28:13;443:36:41:14;444:36:55:16;445:36:71:13;446:37:1:24;447:37:25:27;448:37:52:25;449:37:77:26;450:37:103:24;451:37:127:27;452:37:154:29;453:38:1:16;454:38:17:10;455:38:27:16;456:38:43:19;457:38:62:22;458:38:84:10;459:39:6:5;460:39:11:11;461:39:22:10;462:39:32:9;463:39:41:7;464:39:48:9;465:39:57:11;466:39:68:7;467:39:75:8;468:40:8:9;469:40:17:9;470:40:26:8;471:40:34:7;472:40:41:9;473:40:50:9;474:40:59:8;475:40:67:11;476:40:78:8;477:41:1:11;478:41:12:9;479:41:21:9;480:41:30:9;481:41:39:8;482:41:47:8;483:42:1:10;484:42:11:5;485:42:16:7;486:42:23:9;487:42:32:13;488:42:45:7;489:42:52:12;490:43:11:12;491:43:23:11;492:43:34:14;493:43:48:13;494:43:61:13;495:43:74:16;496:44:1:18;497:44:19:21;498:44:40:20;499:45:1:13;500:45:14:9;501:45:23:10;502:45:33:10;503:46:6:9;504:46:15:6;505:46:21:8;506:46:29:7;507:47:1:11;508:47:12:8;509:47:20:10;510:47:30:9;511:48:1:9;512:48:10:6;513:48:16:8;514:48:24:5;515:48:29:5;516:49:5:7;517:49:12:7;518:50:1:15;519:50:16:20;520:50:36:16;521:51:7:24;522:51:31:21;523:51:52:23;524:52:15:17;525:52:32:18;526:53:1:26;527:53:27:18;528:53:45:24;529:54:7:21;530:54:28:22;531:54:50:22;532:55:17:24;533:55:41:27;534:55:68:27;535:56:17:34;536:56:51:26;537:56:77:23;538:57:4:8;539:57:12:7;540:57:19:6;541:57:25:5;542:58:1:6;543:58:7:5;544:58:12:10;545:58:22:4;546:59:4:6;547:59:10:7;548:59:17:8;549:60:1:5;550:60:6:6;551:60:12:7;552:61:6:9;553:62:1:8;554:62:9:7;555:63:5:7;556:64:1:9;557:64:10:9;558:65:1:5;559:65:6:7;560:66:1:7;561:66:8:5;562:67:1:12;563:67:13:14;564:67:27:19;565:68:16:27;566:68:43:18;567:69:9:26;568:69:35:28;569:70:11:29;570:70:40:15;571:71:11:18;572:72:1:13;573:72:14:15;574:73:1:19;575:73:20:18;576:74:18:30;577:74:48:28;578:75:20:26;579:76:6:20;580:76:26:25;581:77:20:31;582:78:1:30;583:78:31:25;584:79:16:31;585:80:1:42;586:81:1:29;587:82:1:25;588:83:7:28;589:83:35:27;590:85:1:22;591:86:1:32;592:87:16:30;593:89:1:23;594:89:24:27;595:91:1:29;596:92:15:26;597:95:1:27;598:97:1:12;599:98:8:18;600:100:10:21;601:103:1:17;602:106:1:14;603:109:1:14;604:112:1:15';
  var EXP = [], exPoolC = null, exJuz = EXJUZ;
  (function () {
    QPAGES.split(';').forEach(function (x) { var p = x.split(':'); EXP.push({ p: +p[0], s: +p[1], a: +p[2], c: +p[3] }); });
    EXP.sort(function (a, b) { return a.p - b.p; });
  })();
  function exPool() {
    if (exPoolC && exPoolC.j === exJuz) return exPoolC.list;
    var st = Q.j[exJuz - 1], en = (exJuz < 30) ? Q.j[exJuz] : null;
    var out = [];
    for (var s = st[0]; s <= 114; s++) {
      if (en && s > en[0]) break;
      var from = (s === st[0]) ? st[1] : 1;
      var to = (en && s === en[0]) ? en[1] - 1 : countOf(s);
      for (var a = from; a <= to; a++) out.push({ s: s, a: a });
    }
    exPoolC = { j: exJuz, list: out };
    return out;
  }
  /* حالة كل جزء لوحده: S.exam[رقم الجزء] = { st: {...}, wrong: [] }
     وترحيل تلقائي من الشكل القديم (جزء عمّ بس) عشان تقدّم الناس ما يضيعش. */
  function exStore() {
    var st = state();
    if (!st.exam || typeof st.exam !== 'object') st.exam = {};
    var e = st.exam;
    if (e.st && typeof e.st === 'object') {
      var legacy = { st: e.st, wrong: Array.isArray(e.wrong) ? e.wrong : [] };
      st.exam = {}; st.exam[EXJUZ] = legacy; e = st.exam;
    }
    return e;
  }
  function exJuzNow() {
    var st = state(), j = st.exj;
    /* لو المستخدم اختار جزء بنفسه، اختياره يفضل — مفيش رجوع تلقائي */
    if (st.exjSet) {
      exJuz = (j >= 1 && j <= 30) ? (j | 0) : 1;
      return exJuz;
    }
    /* غير كده: الافتراضي = الجزء اللي فيه موضع الحفظ الحالي */
    if (st.cur && st.cur.s >= 1 && st.cur.s <= 114 && st.items && Object.keys(st.items).length) {
      var cj = juzOf(st.cur.s, Math.max(1, st.cur.a | 0));
      if (cj >= 1 && cj <= 30) { exJuz = cj; return exJuz; }
    }
    exJuz = 1;                                /* الافتراضي جزء ١، مش عمّ */
    return exJuz;
  }
  function exSetJuz(j) {
    j = Math.max(1, Math.min(30, j | 0));
    state().exj = j; state().exjSet = true; exJuz = j; exPoolC = null; save();
    return j;
  }
  function exStateFor(j) {
    var all = exStore();
    var e = all[j];
    if (!e || typeof e !== 'object') e = all[j] = {};
    if (!e.st || typeof e.st !== 'object') e.st = {};
    if (!e.wrong || !Array.isArray(e.wrong)) e.wrong = [];
    for (var i = 1; i <= EXN; i++) {
      var o = e.st[i];
      if (!o || typeof o !== 'object') e.st[i] = { best: 0, pass: false, at: '' };
      else { e.st[i] = { best: o.best | 0, pass: !!o.pass, at: o.at || '' }; }
    }
    return e;
  }
  function exState() { return exStateFor(exJuz); }
  /* حفظ الجزء كامل = كل آياته في items */
  function juzHave(j) {
    var all = juzAyatList(j), st = state(), n = 0;
    for (var i = 0; i < all.length; i++) if (st.items[all[i].s + ':' + all[i].a]) n++;
    return n;
  }
  function juzLeft(j) { return juzAyatList(j).length - juzHave(j); }
  function juzAllMem(j) { return juzLeft(j) === 0; }
  /* المرحلة بتتعدى بمجرد إتمامها (أي درجة)، والشهادة = حفظ الجزء كامل + الخمس مراحل + مجموع ٧٠٪ */
  function exDoneAt(e, i) { var o = e && e.st && e.st[i]; return !!(o && (o.pass || (o.best | 0) >= EXPASS)); }
  function exSumFor(j) {
    var e = exStore()[j];
    if (!e || !e.st) return 0;
    var t = 0;
    for (var i = 1; i <= EXN; i++) t += (e.st[i] && e.st[i].best) | 0;
    return t;
  }
  function exSum() { return exSumFor(exJuz); }
  function exPassedFor(j) {
    var e = exStore()[j];
    if (!e || !e.st) return false;
    if (!juzAllMem(j)) return false;                       /* لازم الجزء كامل */
    for (var i = 1; i <= EXN; i++) { if (!exDoneAt(e, i)) return false; }
    return exSumFor(j) >= EXPASS * EXN;
  }
  function exPassed(j) { return exPassedFor(j || exJuz); }
  function exOpen(i) { if (i === 1) return true; return exDoneAt(exState(), i - 1); }
  function exNext() { var e = exState(); for (var i = 1; i <= EXN; i++) if (!exDoneAt(e, i)) return i; return 0; }
  function exPassedCount() {
    var e = exState(), n = 0;
    for (var i = 1; i <= EXN; i++) if (exDoneAt(e, i)) n++;
    return n;
  }
  /* كارت الشهادة: سطر أساسي بيقول الناقص، وتحته سطر صغير بالتفصيل */
  function certHintHtml() {
    var base, small;
    if (!juzAllMem(exJuz)) {
      base = 'فاضل ' + ar(juzLeft(exJuz)) + ' آية في الجزء';
      small = 'الشهادة بعد حفظ الجزء كامل وإتمام المراحل الخمسة بمجموع ' + pct(70) + ' على الأقل.';
    } else if (exPassedCount() < EXN) {
      var left = EXN - exPassedCount();
      base = (left === 1) ? 'فاضل مرحلة واحدة على شهادتك' : 'فاضل ' + ar(left) + ' مراحل على شهادتك';
      small = 'بمجموع ' + pct(70) + ' على الأقل في الخمس مراحل';
    } else if (exSum() < EXPASS * EXN) {
      base = 'مجموعك ' + pct(Math.round(exSum() / EXN));
      small = 'محتاج ' + pct(70) + ' على الأقل';
    } else {
      base = 'شهادتك جاهزة — ألف مبروك، افتح';
      small = '';
    }
    return '<span class="hfz-cbase">' + base + '</span>' + (small ? '<span class="hfz-csmall">' + small + '</span>' : '');
  }
  function certHintText() { return certHintHtml().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function certSumText() { return 'مجموعك ' + pct(Math.round(exSum() / EXN)) + ' — محتاج ' + pct(70); }
  function exSave(i, score) {
    var e = exState(), o = e.st[i];
    if (score > o.best) o.best = score;
    o.pass = true; o.at = today();   /* الإتمام بيفتح اللي بعده، والدرجة بترفع المجموع */
    save();
  }
  function exTitle(i) {
    return ['', 'كمّل الآية', 'رتّب الآيات', 'أوائل الآيات', 'المتشابهات', 'اختبار كامل'][i] || '';
  }
  function exHint(i) {
    return ['', 'اكتب باقي الآية', 'رتّبهم بالترتيب الصح', 'اختار الآية اللي بعدها', 'الآية دي من أنهي سورة؟', 'سمّع الصفحة كلها وقيّم نفسك'][i] || '';
  }

  /* تشكيل وعلامات الترقيم مش بتتحسب — والمقارنة بتسامح في الهمزات والألف */
  var EXDIA = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08F0-\u08FF]/g;
  function norm(t) {
    return String(t || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(EXDIA, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev = [], cur = [];
    if (!m) return n; if (!n) return m;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[n];
  }
  /* كل كلمة لازم تكون موجودة وبالترتيب. المسموح بس: اختلاف التشكيل والهمزات
     (بيعملهم norm)، و«ف/و» في أول الكلمة. أي كلمة ناقصة أو زايدة أو مقلوبة = غلط. */
  function exWordOk(x, y) {
    if (x === y) return true;
    var sx = x.replace(/^[فو]/, ''), sy = y.replace(/^[فو]/, '');
    return !!(sx && sx === sy);
  }
  function exTypedOk(typed, want) {
    var A = norm(typed).split(' ').filter(Boolean), B = norm(want).split(' ').filter(Boolean);
    if (!A.length || !B.length) return false;
    if (A.length !== B.length) return false;
    for (var i = 0; i < A.length; i++) { if (!exWordOk(A[i], B[i])) return false; }
    return true;
  }
  function exWords(s, a) { return String(ayahText(s, a, false)).split(/\s+/).filter(Boolean); }
  function exHead(s, a, k) { var w = exWords(s, a); return w.slice(0, k).join(' '); }
  function exTail(s, a, k) { var w = exWords(s, a); return w.slice(k).join(' '); }
  /* ---------- ضوابط توليد الأسئلة ---------- */
  /* البسملة مش آية مستقلة: مش بتتحسب ومش بتستخدم كسؤال ولا كخيار.
     والآية القصيرة جدًا (كلمة أو كلمتين) مش صالحة كخيار لأنها تبان مقطوعة. */
  var BSMN = null;
  function bsmNorm() { if (BSMN === null) BSMN = norm(Q.b || ''); return BSMN; }
  function isBsmAyah(s, a) { return norm(ayahText(s, a, false)) === bsmNorm(); }
  /* أي آية نصها هو البسملة أو جزء منها (زي «الرحمن الرحيم») ممنوعة تمامًا:
     لا سؤال ولا خيار ولا جزء من بنك التوليد. */
  function isBsmPart(s, a) {
    var t = norm(ayahText(s, a, false)), b = bsmNorm();
    if (!t) return true;
    if (!b) return false;
    if (t === b) return true;
    /* مقارنة على كلمات كاملة — عشان «حم» ما تتشالش مع جزء من البسملة */
    var tw = t.split(' '), bw = b.split(' '), i, j, found;
    if (tw.length > bw.length) return false;
    for (i = 0; i + tw.length <= bw.length; i++) {
      found = true;
      for (j = 0; j < tw.length; j++) { if (bw[i + j] !== tw[j]) { found = false; break; } }
      if (found) return true;
    }
    return false;
  }
  function usableAyah(s, a, minW) {
    var t = ayahText(s, a, false);
    if (!t) return false;
    if (isBsmPart(s, a)) return false;
    if (exWords(s, a).length < (minW || 3)) return false;
    return true;
  }
  /* خيارين قريبين في المعنى أو واحد جوه التاني = خيارين غلط */
  function nearText(x, y) {
    var nx = norm(x), ny = norm(y);
    if (!nx || !ny) return true;
    if (nx === ny) return true;
    var A = nx.split(' ').filter(Boolean), B = ny.split(' ').filter(Boolean);
    if (A.length > 1 && B.length > 1 && A[0] === B[0] && A[1] === B[1]) return true;
    if (nx.indexOf(ny) >= 0 || ny.indexOf(nx) >= 0) return true;
    return exJac(A, B) >= 0.7;
  }
  /* اختيارات من نفس السورة برقم الآية — الخيار الصح مش هو نص السؤال */
  function numOpts(correct, sura, count, ban) {
    var n = countOf(sura), seen = {}, out = [], ctext = ayahText(sura, correct, false);
    seen[correct] = 1;
    (ban || []).forEach(function (x) { seen[x] = 1; });
    var cand = [];
    for (var v = 1; v <= n; v++) if (!seen[v]) cand.push(v);
    cand = shuffle(cand);
    for (var i = 0; i < cand.length && out.length < count - 1; i++) {
      var v2 = cand[i];
      if (!usableAyah(sura, v2, 2)) continue;
      var t = ayahText(sura, v2, false);
      if (nearText(t, ctext)) continue;
      var dup = false;
      for (var j = 0; j < out.length; j++) { if (nearText(t, ayahText(sura, out[j], false))) { dup = true; break; } }
      if (dup) continue;
      out.push(v2);
    }
    if (out.length < count - 1) return null;
    return shuffle([correct].concat(out));
  }
  /* اختيارات من أي سورة — بترجع كائنات {s,a} */
  function pickOpts(correct, pool, count, banKeys) {
    var seen = {}, out = [];
    seen[correct.s + ':' + correct.a] = 1;
    (banKeys || []).forEach(function (k) { seen[k] = 1; });
    var ctext = ayahText(correct.s, correct.a, false);
    var cand = shuffle(pool.slice());
    for (var t = 0; t < cand.length && out.length < count - 1; t++) {
      var c = cand[t];
      if (!c) continue;
      var k2 = c.s + ':' + c.a;
      if (seen[k2]) continue;
      if (!usableAyah(c.s, c.a, 2)) continue;
      var ct = ayahText(c.s, c.a, false);
      if (nearText(ct, ctext)) continue;
      var dup = false;
      for (var j = 0; j < out.length; j++) { if (nearText(ct, ayahText(out[j].s, out[j].a, false))) { dup = true; break; } }
      if (dup) continue;
      seen[k2] = 1; out.push(c);
    }
    if (out.length < count - 1) return null;
    return shuffle([correct].concat(out));
  }
  function exPick(arr, n, used) {
    var out = [], pool = arr.slice(), k = 0;
    while (out.length < n && k < 400) {
      k++;
      var it = pool[Math.floor(Math.random() * pool.length)];
      if (!it) break;
      var key = it.s + ':' + it.a;
      if (used[key]) continue;
      used[key] = 1; out.push(it);
    }
    return out;
  }

  /* ---------- مولّدات الأسئلة ---------- */
  function exVerdict(ok) {
    return '<p class="hfz-fb' + (ok ? '' : ' bad') + '">' + (ok ? 'صح' : 'للأسف غلط') + '</p>';
  }
  function exGen1() {
    var used = {}, qs = [];
    var list = exPick(exPool().filter(function (x) { return usableAyah(x.s, x.a, 5); }), EXN, used);
    list.forEach(function (it) {
      var w = exWords(it.s, it.a), k = 2;   /* أول كلمتين كاملتين */
      qs.push({ s: it.s, a: it.a, head: exHead(it.s, it.a, k), tail: exTail(it.s, it.a, k), typed: '', ok: false, done: false });
    });
    return qs;
  }
  function exGen2() {
    var used = {}, qs = [], an = juzAnchors(exJuz);
    /* خمس آيات ورا بعض كلها جوه الجزء — مفيش آية من جزء تاني */
    var starts = exPool().filter(function (x) {
      if (x.a + 4 > countOf(x.s)) return false;
      for (var i = 0; i < 5; i++) if (!inJuz(x.s, x.a + i, an)) return false;
      var seen = {};                       /* مفيش آيتين بنفس النص في نفس السؤال */
      for (var j = 0; j < 5; j++) {
        var t = norm(ayahText(x.s, x.a + j, false));
        if (seen[t]) return false;
        seen[t] = 1;
      }
      return true;
    });
    exPick(starts, EXN * 3, used).slice(0, EXN).forEach(function (st) {
      var items = [];
      for (var i = 0; i < 5; i++) items.push({ s: st.s, a: st.a + i, i: i });
      qs.push({ s: st.s, a: st.a, order: shuffle(items.slice()), done: false, right: 0 });
    });
    return qs;
  }
  function exGen3() {
    var used = {}, qs = [], an = juzAnchors(exJuz);
    var list = exPick(exPool().filter(function (x) {
      return x.a + 1 <= countOf(x.s) && inJuz(x.s, x.a + 1, an) && usableAyah(x.s, x.a, 2);
    }), EXN * 4, used);
    list.forEach(function (it) {
      if (qs.length >= EXN) return;
      var right = { s: it.s, a: it.a + 1 };
      if (!usableAyah(right.s, right.a, 2)) return;
      var opts = pickOpts(right, exPool(), 3, [it.s + ':' + it.a]);
      if (!opts) return;
      qs.push({ s: it.s, a: it.a, right: right, opts: opts, pick: 0, done: false, ok: false });
    });
    return qs;
  }
  function exJac(a, b) {
    var A = {}, i, n = 0, u = 0;
    for (i = 0; i < a.length; i++) A[a[i]] = 1;
    for (i = 0; i < b.length; i++) if (A[b[i]]) { n++; A[b[i]] = 0; }
    for (var k in A) if (A[k]) u++;
    return (n + u) ? n / (n + u) : 0;
  }
  /* المتشابهات: آية ليها توأم في سورة تانية جوه الجزء (نفس أول كلمتين أو تشابه لفظي عالي)،
     والاختيارات كلها سور فيها التوأم ده — عشان اللبس يبقى حقيقي. */
  var exTwinC = null;
  /* فهرس فواتح الآيات على مستوى المصحف كله: أول كلمتين ← السور.
     بندوّر على التوأم في كل المصحف مش في الجزء بس، لأن أجزاء كتير فيها
     سورة واحدة ومكانش بيتولّد لها ولا سؤال. */
  var exTwinI = null;
  function exOpenIndex() {
    if (exTwinI) return exTwinI;
    var idx = {}, idx1 = {}, s, a, w, k, k1;
    for (s = 1; s <= 114; s++) {
      var n = countOf(s);
      for (a = 1; a <= n; a++) {
        if (!usableAyah(s, a, 3)) continue;
        w = norm(ayahText(s, a, false)).split(' ').filter(Boolean);
        if (w.length < 3) continue;
        k = w[0] + ' ' + w[1]; k1 = w[0];
        if (!idx[k]) idx[k] = [];
        if (idx[k].indexOf(s) < 0) idx[k].push(s);
        if (!idx1[k1]) idx1[k1] = [];
        if (idx1[k1].indexOf(s) < 0) idx1[k1].push(s);
      }
    }
    exTwinI = { two: idx, one: idx1 };
    return exTwinI;
  }
  /* سور بديلة للسؤال: توأم بنفس الفتحة الأول، وبعدين نفس أول كلمة، وبعدين سور الجزء، وبعدين أي سورة */
  function suraDistractors(it, need) {
    var IX = exOpenIndex(), w = norm(ayahText(it.s, it.a, false)).split(' ').filter(Boolean);
    var out = [];
    function add(arr) {
      (arr || []).forEach(function (x) { if (x !== it.s && out.indexOf(x) < 0) out.push(x); });
    }
    if (w.length >= 2) add(IX.two[w[0] + ' ' + w[1]]);
    if (out.length < need && w.length) add(IX.one[w[0]]);
    if (out.length < need) {
      var near = [];
      exPool().forEach(function (x) { if (near.indexOf(x.s) < 0) near.push(x.s); });
      add(shuffle(near));
    }
    if (out.length < need) {
      var all = [];
      for (var s = 1; s <= 114; s++) if (s !== it.s) all.push(s);
      add(shuffle(all));
    }
    return shuffle(out).slice(0, need);
  }
  var exDupC = null;
  /* نصوص الآيات المتطابقة في أكتر من سورة — مش صالحة لسؤال «دي من أنهي سورة» */
  function exDupTexts() {
    if (exDupC) return exDupC;
    var seen = {}, dup = {}, s, a, t;
    for (s = 1; s <= 114; s++) {
      var n = countOf(s);
      for (a = 1; a <= n; a++) {
        t = norm(ayahText(s, a, false));
        if (!t) continue;
        if (seen[t]) dup[t] = 1; else seen[t] = 1;
      }
    }
    exDupC = dup;
    return dup;
  }
  function exGen4() {
    var DUPS = exDupTexts();
    var pool = shuffle(exPool().filter(function (x) {
      return usableAyah(x.s, x.a, 3) && !DUPS[norm(ayahText(x.s, x.a, false))];
    }));
    var qs = [], used = {};
    for (var i = 0; i < pool.length && qs.length < EXN; i++) {
      var it = pool[i], key = it.s + ':' + it.a;
      if (used[key]) continue;
      var tw = suraDistractors(it, 3);
      if (tw.length < 3) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, right: it.s, opts: shuffle([it.s].concat(tw)), pick: 0, done: false, ok: false });
    }
    return qs;
  }
  /* نطاق آيات الجزء من مراسي QURAN.j — مصدر واحد للحقيقة، مفيش جداول صفحات بالإيد */
  function juzAnchors(j) {
    return { st: Q.j[j - 1], en: (j < 30) ? Q.j[j] : null };
  }
  function inJuz(s, a, an) {
    if (s < an.st[0] || (s === an.st[0] && a < an.st[1])) return false;
    if (an.en && (s > an.en[0] || (s === an.en[0] && a >= an.en[1]))) return false;
    return true;
  }
  /* آيات الصفحة مقصوصة على نطاق الجزء */
  function exPageRows(pg, an) {
    var rows = [], s = pg.s, a = pg.a, left = pg.c;
    while (left > 0 && s <= 114) {
      if (inJuz(s, a, an)) rows.push({ s: s, a: a, ok: null, pg: pg.p });
      left--; a++;
      if (a > countOf(s)) { s++; a = 1; }
    }
    return rows;
  }
  function exGen5() {
    var an = juzAnchors(exJuz);
    var list = EXP.filter(function (pg) { return exPageRows(pg, an).length > 0; });
    var want = Math.min(3, list.length), picked = [], used = {}, guard = 0;
    while (picked.length < want && guard < 400) {
      guard++;
      var pg = list[Math.floor(Math.random() * list.length)];
      if (!pg || used[pg.p]) continue;
      used[pg.p] = 1; picked.push(pg);
    }
    picked.sort(function (a, b) { return a.p - b.p; });
    var rows = [], prevS = 0;
    picked.forEach(function (pg) {
      var pr = exPageRows(pg, an);
      pr.forEach(function (r, i) {
        r.head = r.s !== prevS;
        prevS = r.s;
        r.pgFirst = (i === 0);
        if (i === pr.length - 1) r.pgLast = true;
        rows.push(r);
      });
    });
    return { pages: picked, rows: rows, done: false };
  }

  /* ---------- شاشة الاختبار ---------- */
  /* ---------- آيات الجزء: مقسومة بالسور مع حالة كل آية ---------- */
  function juzAyatList(j) {
    var st = Q.j[j - 1], en = (j < 30) ? Q.j[j] : null, out = [], s, a, f, t;
    for (s = st[0]; s <= 114; s++) {
      if (en && s > en[0]) break;
      f = (s === st[0]) ? st[1] : 1;
      t = (en && s === en[0]) ? en[1] - 1 : countOf(s);
      for (a = f; a <= t; a++) out.push({ s: s, a: a });
    }
    return out;
  }
  function shortAyah(s, a) {
    var w = String(ayahText(s, a, false)).split(/\s+/).filter(Boolean);
    return w.slice(0, 6).join(' ') + (w.length > 6 ? ' …' : '');
  }
  function memorizedIn(pred) {
    var st = state(), out = [];
    Object.keys(st.items).forEach(function (k) {
      var p = k.split(':'), s = +p[0], a = +p[1];
      if (!(s >= 1 && a >= 1)) return;
      if (pred(s, a)) out.push({ s: s, a: a });
    });
    out.sort(function (x, y) { return (x.s - y.s) || (x.a - y.a); });
    return out;
  }
  function renderJuzAyat() {
    var j = exJuzNow() || exJuz, st = state(), day = today();
    var all = juzAyatList(j), bySura = [], i, k, rec, curSura = 0, group = null;
    for (i = 0; i < all.length; i++) {
      if (all[i].s !== curSura) { curSura = all[i].s; group = { s: curSura, list: [] }; bySura.push(group); }
      group.list.push(all[i]);
    }
    var haveAll = 0, fullSuras = 0, html = [];
    for (var g = 0; g < bySura.length; g++) {
      var su = bySura[g], have = 0, rows = [];
      for (i = 0; i < su.list.length; i++) {
        var it = su.list[i]; k = it.s + ':' + it.a; rec = st.items[k];
        var cls = 'new', mark = 'لسه';
        if (rec) {
          have++; haveAll++;
          if (rec.due && rec.due <= day) { cls = 'due'; mark = 'مراجعة'; }
          else { cls = 'ok'; mark = 'تم الحفظ'; }
        }
        rows.push('<button type="button" class="hfz-ayrow ' + cls + '" data-s="' + it.s + '" data-a="' + it.a + '">' +
          '<span class="hfz-aynum">' + ar(it.a) + '</span>' +
          '<span class="hfz-aytxt">' + esc(shortAyah(it.s, it.a)) + '</span>' +
          '<span class="hfz-ayst">' + mark + '</span></button>');
      }
      if (have === su.list.length && su.list.length) fullSuras++;
      var pctW = Math.round(have * 100 / su.list.length);
      html.push('<div class="hfz-sugroup">' +
        '<div class="hfz-suhead"><b>سورة ' + esc(suraName(su.s)) + '</b>' +
        (have ? '<button type="button" class="hfz-surev" data-s="' + su.s + '">راجع</button>' : '') + '</div>' +
        '<p class="hfz-susub">اتحفظ منها <b>' + ar(have) + '</b> من ' + ar(su.list.length) + ' آية</p>' +
        '<div class="hfz-subar"><i style="width:' + pctW + '%"></i></div>' +
        rows.join('') + '</div>');
    }
    setTitle('آيات الجزء');
    body.innerHTML = '<button type="button" class="hfz-back2" id="hfz-jaback">رجوع</button>' +
      '<div class="hfz-aysum">' +
        '<p class="hfz-aysum1">حفظت <span class="hfz-cnt">' + ar(haveAll) + '</span> آية من <span class="hfz-cnt">' + ar(all.length) + '</span></p>' +
        '<p class="hfz-aysum2">سور كاملة: <span class="hfz-cnt">' + ar(fullSuras) + '</span> من <span class="hfz-cnt">' + ar(bySura.length) + '</span></p>' +
      '</div>' +
      (haveAll ? '<button type="button" class="hfz-go hfz-revjuz" id="hfz-revjuz">راجع آيات الجزء المحفوظة</button>' : '') +
      html.join('');
    body.querySelector('#hfz-jaback').addEventListener('click', function () { screen = 'home'; render(); });
    var rj = body.querySelector('#hfz-revjuz');
    if (rj) rj.addEventListener('click', function () {
      startReview(memorizedIn(function (s, a) { return juzOf(s, a) === j; }));
    });
    body.addEventListener('click', function (e) {
      var rb = e.target.closest('.hfz-surev');
      if (rb) { startReview(memorizedIn(function (s) { return s === +rb.dataset.s; })); return; }
      var b = e.target.closest('.hfz-ayrow');
      if (!b) return;
      var s2 = +b.dataset.s, a2 = +b.dataset.a, n = state().daily, arr = [], c = 0, an = juzAnchors(j);
      while (c < n && s2 <= 114) {
        if (!inJuz(s2, a2, an)) break;
        arr.push({ s: s2, a: a2 }); c++; a2++;
        if (a2 > countOf(s2)) { s2++; a2 = 1; }
      }
      if (!arr.length) return;
      stopAudio(); ctx.list = arr; ctx.i = 0; ctx.rep = 0; screen = 'lesson'; render();
    });
  }
  /* أول سورة في الجزء */
  function juzFirstSura(j) { return suraName(Q.j[j - 1][0]); }
  function renderPickJuz() {
    exJuzNow();
    var curJ = juzOf(state().cur.s, state().cur.a);
    setTitle('اختار الجزء');
    var out = '<button type="button" class="hfz-back2" id="hfz-jpback">رجوع</button><div class="hfz-jlist">';
    for (var j = 1; j <= 30; j++) {
      out += '<button type="button" class="hfz-jrow' + (j === curJ ? ' on' : '') + '" data-j="' + j + '">' +
        '<b>' + juzPart(j) + '</b></button>';
    }
    out += '</div>';
    body.innerHTML = out;
    body.querySelector('#hfz-jpback').addEventListener('click', function () { screen = 'home'; render(); });
    body.querySelectorAll('.hfz-jrow').forEach(function (b) {
      b.addEventListener('click', function () {
        var j = +b.dataset.j, st = state();
        st.cur = { s: Q.j[j - 1][0], a: Q.j[j - 1][1] };
        exSetJuz(j); save();
        screen = 'home'; render();
      });
    });
  }
  function renderJuzPick() {
    exJuzNow();
    setTitle('اختار الجزء');
    var out = '<button type="button" class="hfz-back2" id="hfx-jback">رجوع</button><div class="hfx-juzgrid">';
    for (var j = 1; j <= 30; j++) {
      var passed = exPassedFor(j);
      out += '<button type="button" class="hfx-juzb' + (j === exJuz ? ' on' : '') + (passed ? ' done' : '') + '" data-j="' + j + '">' +
        '<span class="hfx-juzn">' + juzPart(j) + '</span>' +
        (passed ? '<span class="hfx-juzk">✓</span>' : '') + '</button>';
    }
    out += '</div><p class="hfx-sub" style="margin-top:12px">الاختبار والشهادة بيتغيّروا حسب الجزء اللي تختاره.</p>';
    body.innerHTML = out;
    body.querySelector('#hfx-jback').addEventListener('click', function () { screen = 'exam'; render(); });
    body.querySelectorAll('.hfx-juzb').forEach(function (b) {
      b.addEventListener('click', function () { exSetJuz(+b.dataset.j); screen = 'exam'; render(); });
    });
  }
  /* ---------- تجربة سريعة: ٥ أسئلة من الجزء الحالي، مش بتأثر على أي تقدّم ---------- */
  function quickPool(j) {
    var st = Q.j[j - 1], en = (j < 30) ? Q.j[j] : null, out = [], s, a, f, t;
    for (s = st[0]; s <= 114; s++) {
      if (en && s > en[0]) break;
      f = (s === st[0]) ? st[1] : 1;
      t = (en && s === en[0]) ? en[1] - 1 : countOf(s);
      for (a = f; a <= t; a++) out.push({ s: s, a: a });
    }
    return out;
  }
  function quickGen() {
    var j = exJuz, an = juzAnchors(j);
    var pool = quickPool(j).filter(function (x) { return usableAyah(x.s, x.a, 3); });
    var cands = pool.filter(function (x) {
      return x.a + 1 <= countOf(x.s) && inJuz(x.s, x.a + 1, an) && usableAyah(x.s, x.a + 1, 3);
    });
    var qs = [], used = {}, guard = 0;
    while (qs.length < 5 && guard < 500) {
      guard++;
      var it = cands[Math.floor(Math.random() * cands.length)];
      if (!it) break;
      var key = it.s + ':' + it.a;
      if (used[key]) continue;
      var right = { s: it.s, a: it.a + 1 };
      var opts = pickOpts(right, pool, 3, [key]);      /* الخيار الصح مش هو نص السؤال */
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, right: right, opts: opts, pick: -1, done: false, ok: false });
    }
    return qs;
  }
  function renderQuick() {
    if (!ctx.quick) ctx.quick = { qs: quickGen(), i: 0, ok: 0 };
    var q = ctx.quick, qs = q.qs;
    setTitle('تجربة سريعة');
    if (!qs.length) {
      body.innerHTML = '<div class="hfz-box"><p class="hfz-note">مفيش آيات كفاية في الجزء ده للتجربة.</p></div>' +
        '<button type="button" class="hfz-go" id="hfz-qback">رجوع</button>';
      body.querySelector('#hfz-qback').addEventListener('click', function () { screen = 'home'; render(); });
      return;
    }
    if (q.i >= qs.length) {
      var tot = qs.length;
      body.innerHTML = '<div class="hfz-box"><p class="hfz-lab">نتيجة التجربة</p>' +
        '<div class="hfz-now"><b>' + ar(q.ok) + ' من ' + ar(tot) + ' صح</b></div>' +
        '<p class="hfz-note">' + (q.ok === tot ? 'ماشاء الله، كلهم صح.' : 'غلط ' + ar(tot - q.ok) + ' من ' + ar(tot) + '.') + '</p>' +
        '<p class="hfz-note">تجربة خفيفة — مش بتأثر على تقدّمك ولا على الشهادة.</p></div>' +
        '<button type="button" class="hfz-go" id="hfz-qagain">جرّب تاني</button>' +
        '<button type="button" class="hfz-ghost" id="hfz-qback">رجوع</button>';
      body.querySelector('#hfz-qagain').addEventListener('click', function () { ctx.quick = null; render(); });
      body.querySelector('#hfz-qback').addEventListener('click', function () { screen = 'home'; render(); });
      return;
    }
    var cq = qs[q.i];
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(q.i + 1) + ' من ' + ar(qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(cq.s)) + '</p>' +
      '<div class="hfz-box"><p class="hfz-lab">الآية</p><div class="hfz-ayah">' + ayahHtml(cq.s, cq.a) + '</div></div>' +
      '<p class="hfz-q">إيه الآية اللي بعدها؟</p>';
    cq.opts.forEach(function (o, k) {
      var cls = 'hfz-opt';
      if (cq.done) {
        if (o.s === cq.right.s && o.a === cq.right.a) cls += ' ok';
        else if (k === cq.pick) cls += ' bad';
      }
      out += '<button type="button" class="' + cls + '" data-k="' + k + '"' + (cq.done ? ' disabled' : '') + '>' + esc(ayahText(o.s, o.a, false)) + '</button>';
    });
    if (cq.done) out += exVerdict(cq.ok);
    out += '<button type="button" class="hfz-go" id="hfz-qgo">' + (cq.done ? 'اللي بعده' : 'اختار') + '</button>' +
      '<button type="button" class="hfz-ghost" id="hfz-qexit">خروج</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (cq.done) return;
        cq.pick = +b.dataset.k;
        var o = cq.opts[cq.pick];
        cq.ok = (o.s === cq.right.s && o.a === cq.right.a);
        cq.done = true;
        if (cq.ok) q.ok++;
        render();
      });
    });
    body.querySelector('#hfz-qgo').addEventListener('click', function () {
      if (!cq.done) return;
      q.i++; render();
    });
    body.querySelector('#hfz-qexit').addEventListener('click', function () { screen = 'home'; render(); });
  }

  function renderExam() {
    exJuzNow();
    if (!exUnlocked(exJuz)) {
      setTitle('اختبار الجزء');
      body.innerHTML = '<div class="hfz-box"><p class="hfz-lab">اختبار ' + juzPart(exJuz) + ' — مقفول</p>' +
        '<p class="hfx-sub">' + exLockLine(exJuz) + '</p>' +
        '<p class="hfz-note">ناقص ' + ar(juzTotal(exJuz) - juzMem(exJuz)) + ' آية.</p></div>' +
        '<button type="button" class="hfz-go" id="hfx-lockback">رجوع</button>';
      body.querySelector('#hfx-lockback').addEventListener('click', function () { screen = 'home'; render(); });
      return;
    }
    setTitle('اختبار الجزء');
    var e = exState(), done = exPassedCount(), nx = exNext();
    var out = '<div class="hfz-box"><div class="hfx-juzrow"><p class="hfz-lab" style="margin:0">اختبار إتمام ' + juzPart(exJuz) + '</p>' +
      '<button type="button" class="hfz-link" id="hfx-juz">غيّر الجزء</button></div>' +
      '<div class="hfx-prog"><i style="width:' + Math.round(done / EXN * 100) + '%"></i></div>' +
      '<p class="hfx-sub">خلصت ' + ar(done) + ' من ' + ar(EXN) + ' مراحل</p></div>';
    for (var i = 1; i <= EXN; i++) {
      var o = e.st[i], open = exOpen(i);
      var dn = exDoneAt(e, i);
      var stat = dn ? 'خلصت' + (o.best ? ' · ' + pct(o.best) : '') : (open ? (o.best ? 'حاولت · ' + pct(o.best) : 'مفتوحة') : 'مقفولة');
      out += '<button type="button" class="hfx-row' + (dn ? ' ok' : '') + (open ? '' : ' lock') + '" data-i="' + i + '"' + (open ? '' : ' disabled') + '>' +
        '<span class="hfx-num">' + ar(i) + '</span>' +
        '<span class="hfx-tx"><b>' + exTitle(i) + '</b><span>' + exHint(i) + '</span></span>' +
        '<span class="hfx-st">' + stat + '</span></button>';
    }
    if (exPassed()) {
      out += '<button type="button" class="hfz-go" id="hfx-cert">افتح الشهادة</button>';
    } else {
      out += '<p class="hfz-note">' + certHintHtml() + '</p>';
    }
    out += '<button type="button" class="hfz-ghost" id="hfx-back">رجوع</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfx-row').forEach(function (b) {
      b.addEventListener('click', function () { if (b.disabled) return; exStart(+b.dataset.i); });
    });
    body.querySelector('#hfx-back').addEventListener('click', function () { screen = 'home'; render(); });
    var jb = body.querySelector('#hfx-juz');
    if (jb) jb.addEventListener('click', function () { screen = 'juzpick'; render(); });
    var cb = body.querySelector('#hfx-cert');
    if (cb) cb.addEventListener('click', function () { ctx.certJ = exJuz; screen = 'cert'; render(); });
  }

  function exStart(i) {
    if (!exUnlocked(exJuz)) return;
    stopAudio();
    ctx.ex = { i: i, i2: 0, score: 0, ok: 0, total: 0 };
    if (i === 1) ctx.ex.qs = exGen1();
    else if (i === 2) ctx.ex.qs = exGen2();
    else if (i === 3) ctx.ex.qs = exGen3();
    else if (i === 4) ctx.ex.qs = exGen4();
    else ctx.ex.qs = exGen5();
    screen = 'ex' + i;
    render();
  }

  function exScorePct(ok, total) { return total ? Math.round(ok * 100 / total) : 0; }

  /* مرحلة ١: كمّل الآية */
  function renderEx1() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(1));
    if (!q) return exFinish(1);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(q.s)) + '</p>' +
      '<div class="hfz-box"><p class="hfz-lab">كمّل الآية</p><p class="hfx-head">' + esc(q.head) + ' …</p></div>' +
      '<p class="hfz-lab">اكتب باقي الآية هنا</p>' +
      '<input id="hfx-in" class="hfz-inp hfx-write" type="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="اكتب هنا" value="' + esc(q.typed) + '"' + (q.done ? ' disabled' : '') + ' />' +
      (q.done ? '' : '<button type="button" class="hfx-reveal" id="hfx-skip">ورّيني الإجابة</button>') +
      '<p class="hfz-fb" id="hfx-fb" hidden></p>' +
      '<div id="hfx-full" hidden><p class="hfx-rev">الآية الصح تحت</p><div class="hfz-ayah">' + esc(ayahText(q.s, q.a, false)) + '</div></div>' +
      '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'صحّح') + '</button>';
    body.innerHTML = out;
    var inp = body.querySelector('#hfx-in'), fb = body.querySelector('#hfx-fb'), full = body.querySelector('#hfx-full'), go = body.querySelector('#hfx-go');
    if (q.done) {
      fb.hidden = false;
      fb.className = 'hfz-fb' + (q.ok ? '' : ' bad');
      fb.textContent = q.ok ? 'صح' : 'للأسف غلط';
      full.hidden = false;
    }
    function judge(skip) {
      if (q.done) return;
      q.typed = inp ? inp.value : '';
      q.ok = skip ? false : exTypedOk(q.typed, q.tail);
      q.done = true;
      ex.total++;
      if (q.ok) ex.ok++;
      render();
    }
    if (go) go.addEventListener('click', function () {
      if (!q.done) return judge(false);
      ex.i2++; render();
    });
    var sk = body.querySelector('#hfx-skip');
    if (sk) sk.addEventListener('click', function () { judge(true); });
    if (inp && !q.done) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') judge(false); });
  }

  /* مرحلة ٢: رتّب الآيات */
  function renderEx2() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(2));
    if (!q) return exFinish(2);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(q.s)) + '</p>' +
      '<p class="hfx-sub">رتّب الآيات بالترتيب الصح</p><div class="hfx-order">';
    q.order.forEach(function (it, pos) {
      out += '<div class="hfx-item' + (q.done ? (it.i === pos ? ' ok' : ' bad') : '') + '">' +
        '<span class="hfx-txt">' + esc(ayahText(it.s, it.a, false)) + (q.done && it.i !== pos ? '<i class="hfx-fix">مكانها ' + ar(it.i + 1) + '</i>' : '') + '</span>' +
        (q.done ? '' : '<span class="hfx-mv"><button type="button" class="hfx-up" data-p="' + pos + '"' + (pos === 0 ? ' disabled' : '') + ' aria-label="فوق">▲</button>' +
          '<button type="button" class="hfx-dn" data-p="' + pos + '"' + (pos === q.order.length - 1 ? ' disabled' : '') + ' aria-label="تحت">▼</button></span>') +
        '</div>';
    });
    out += '</div>';
    if (q.done) out += exVerdict(q.right === 5) + '<p class="hfx-sub">' + ar(q.right) + ' من ' + ar(5) + ' في مكانهم</p>';
    out += '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'خلّصت الترتيب') + '</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfx-up,.hfx-dn').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = +b.dataset.p, d = b.classList.contains('hfx-up') ? -1 : 1, t = q.order[p];
        q.order[p] = q.order[p + d]; q.order[p + d] = t;
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (!q.done) {
        q.right = 0;
        q.order.forEach(function (it, pos) { if (it.i === pos) q.right++; });
        q.done = true;
        ex.ok += q.right; ex.total += 5;
        render();
        return;
      }
      ex.i2++; render();
    });
  }

  /* مرحلة ٣: أوائل الآيات — اختار الآية اللي بعدها */
  function renderEx3() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(3));
    if (!q) return exFinish(3);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(q.s)) + '</p>' +
      '<div class="hfz-box"><p class="hfz-lab">الآية</p><div class="hfz-ayah">' + ayahHtml(q.s, q.a) + '</div></div>' +
      '<p class="hfz-q">إيه الآية اللي بعدها؟</p>';
    q.opts.forEach(function (o, k) {
      var cls = 'hfz-opt';
      if (q.done) {
        if (o.s === q.right.s && o.a === q.right.a) cls += ' ok';
        else if (k === q.pick) cls += ' bad';
      }
      out += '<button type="button" class="' + cls + '" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>' + esc(ayahText(o.s, o.a, false)) + '</button>';
    });
    if (q.done) out += exVerdict(q.ok);
    out += '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'اختار') + '</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.done) return;
        q.pick = +b.dataset.k;
        var o = q.opts[q.pick];
        q.ok = (o.s === q.right.s && o.a === q.right.a);
        q.done = true; ex.total++; if (q.ok) ex.ok++;
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (!q.done) return;
      ex.i2++; render();
    });
  }

  /* مرحلة ٤: المتشابهات — الآية دي من أنهي سورة؟ */
  function renderEx4() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(4));
    if (!q) return exFinish(4);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span><span>متشابهات ' + juzPart(exJuz) + '</span></div>' +
      '<div class="hfz-ayah">' + ayahHtml(q.s, q.a) + '</div>' +
      '<p class="hfz-q" style="margin-top:12px">الآية دي من أنهي سورة؟</p>';
    q.opts.forEach(function (su, k) {
      var cls = 'hfz-opt';
      if (q.done) {
        if (su === q.right) cls += ' ok';
        else if (k === q.pick) cls += ' bad';
      }
      out += '<button type="button" class="' + cls + '" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>سورة ' + esc(suraName(su)) + '</button>';
    });
    if (q.done) out += exVerdict(q.ok);
    out += '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'اختار') + '</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.done) return;
        q.pick = +b.dataset.k;
        q.ok = q.opts[q.pick] === q.right;
        q.done = true; ex.total++; if (q.ok) ex.ok++;
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (!q.done) return;
      ex.i2++; render();
    });
  }

  /* مرحلة ٥: صفحة كاملة — يسمّعها ويقيّم نفسه آية آية */
  function renderEx5() {
    var ex = ctx.ex, s5 = ex.qs;
    setTitle(exTitle(5));
    var marked = s5.rows.filter(function (r) { return r.ok !== null; }).length;
    var out = '<div class="hfz-meta"><span class="hfx-cnt">' + ar(s5.pages.length) + ' صفحات</span><span class="hfx-cnt">' + ar(marked) + ' من ' + ar(s5.rows.length) + '</span></div>' +
      '<p class="hfx-sub">سمّع الصفحات، وعلّم كل آية صح ولا غلط.</p>';
    s5.rows.forEach(function (r, k) {
      if (r.pgFirst) out += '<div class="hfx-pg">صفحة ' + ar(r.pg) + '</div>';
      if (r.head) out += '<div class="hfx-sura">سورة ' + esc(suraName(r.s)) + '</div>' + (r.a === 1 && r.s !== 9 && r.s !== 1 ? '<p class="hfx-bsm">' + esc(Q.b || '') + '</p>' : '');
      out += '<div class="hfx-pt' + (r.ok === true ? ' ok' : r.ok === false ? ' bad' : '') + '">' +
        '<span class="hfx-txt">' + ayahHtml(r.s, r.a) + '</span>' +
        '<span class="hfx-mk"><button type="button" class="hfx-y' + (r.ok === true ? ' on' : '') + '" data-k="' + k + '" data-v="1">صح</button>' +
        '<button type="button" class="hfx-n' + (r.ok === false ? ' on' : '') + '" data-k="' + k + '" data-v="0">غلط</button></span></div>';
    });
    out += '<button type="button" class="hfz-go" id="hfx-go"' + (marked < s5.rows.length ? ' disabled' : '') + '>خلّصت الصفحات</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfx-y,.hfx-n').forEach(function (b) {
      b.addEventListener('click', function () {
        s5.rows[+b.dataset.k].ok = b.dataset.v === '1';
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (marked < s5.rows.length) return;
      var e = exState();
      s5.rows.forEach(function (r) {
        ex.total++;
        if (r.ok) { ex.ok++; return; }
        var key = r.s + ':' + r.a;
        if (!e.wrong.some(function (w) { return w.s === r.s && w.a === r.a; })) e.wrong.push({ s: r.s, a: r.a, at: today() });
      });
      if (e.wrong.length > 300) e.wrong = e.wrong.slice(-300);
      exFinish(5);
    });
  }

  function exBadList(i, ex) {
    var bad = [], seen = {};
    function add(s, a) { var k = s + ':' + a; if (seen[k]) return; seen[k] = 1; bad.push({ s: s, a: a }); }
    if (i === 5) {
      (ex.qs.rows || []).forEach(function (r) { if (r.ok === false) add(r.s, r.a); });
    } else if (i === 2) {
      (ex.qs || []).forEach(function (q) {
        if (!q.done) return;
        q.order.forEach(function (it, pos) { if (it.i !== pos) add(it.s, it.a); });
      });
    } else {
      (ex.qs || []).forEach(function (q) { if (q.done && !q.ok) add(q.s, q.a); });
    }
    return bad.slice(0, 60);
  }
  function exFinish(i) {
    stopAudio();
    var ex = ctx.ex, score = exScorePct(ex.ok, ex.total);
    exSave(i, score);
    ctx.exRes = { i: i, score: score, ok: ex.ok, total: ex.total, bad: exBadList(i, ex) };
    screen = 'exres';
    render();
  }
  /* نسبة الجزء = متوسط أفضل نتيجة في الخمس مراحل */
  function exJuzScore(j) {
    var e = exStateFor(j), n = 0, sum = 0;
    for (var i = 1; i <= EXN; i++) { if (e.st[i].best > 0) { sum += e.st[i].best; n++; } }
    return n ? Math.round(sum / n) : 0;
  }

  function pct(n) { return '<span dir="ltr" class="pct">' + ar(n) + '٪</span>'; }
  function exGrade(sc) {
    if (sc >= 90) return { name: 'ممتاز', cls: 'g-a' };
    if (sc >= 80) return { name: 'جيد جدًا', cls: 'g-b' };
    if (sc >= 65) return { name: 'جيد', cls: 'g-c' };
    if (sc >= 50) return { name: 'مقبول', cls: 'g-d' };
    return { name: 'ضعيف — محتاج تراجع تاني', cls: 'g-e' };
  }
  function exBadHtml(bad) {
    if (!bad || !bad.length) return '';
    var by = {}, order = [];
    bad.forEach(function (b) {
      var n = suraName(b.s);
      if (!by[n]) { by[n] = []; order.push(n); }
      by[n].push(b.a);
    });
    Object.keys(by).forEach(function (n) { by[n].sort(function (x, y) { return x - y; }); });
    var lines = order.map(function (n) {
      var nums = by[n].map(function (a, k) { return '<span class="hfx-nb">' + (k ? 'و' : '') + ar(a) + '</span>'; }).join(' ');
      return '<div class="hfx-badrow"><span>' + esc(n) + '</span><span class="hfx-badnums">' + nums + '</span></div>';
    }).join('');
    return '<div class="hfx-bad"><p class="hfx-bad-h">آيات غلطت فيها</p>' + lines + '</div>';
  }
  function renderExRes() {
    var r = ctx.exRes || { i: 1, score: 0, ok: 0, total: 0, bad: [] };
    var g = exGrade(r.score), hi = r.score >= EXPASS;
    setTitle(hi ? g.name : 'خلصت المرحلة');
    var open = exPassedFor(exJuz);
    var msg = (r.i < EXN) ? 'المرحلة اللي بعدها اتفتحت.'
      : (open ? 'خلّصت الخمس مراحل — الشهادة اتفتحت.' : 'خلّصت الخمس مراحل.');
    var out = '<div class="hfz-done">' +
      '<p class="hfz-lab">' + exTitle(r.i) + '</p>' +
      '<p class="hfz-score">' + pct(r.score) + '</p>' +
      (hi ? '<p class="hfx-verdict ' + g.cls + '">' + g.name + '</p>'
        : '<p class="hfz-note">الدرجة بترفع مجموعك — وتقدر تعيد المرحلة في أي وقت.</p>') +
      '<p>' + esc(msg) + '</p>' +
      (open ? '' : '<p class="hfz-note hfz-sum">' + certSumText() + '</p>') +
      (r.i === EXN && !open && hi ? '<p class="hfx-gate">تقدر تعيد أي مرحلة ترفع مجموعك.</p>' : '') +
      exBadHtml(r.bad);
    if (r.i < EXN) out += '<button type="button" class="hfz-go" id="hfx-next">المرحلة ' + ar(r.i + 1) + ' — ' + exTitle(r.i + 1) + '</button>';
    if (r.i === EXN && open) out += '<button type="button" class="hfz-go" id="hfx-cert">افتح الشهادة</button>';
    out += '<button type="button" class="hfz-ghost" id="hfx-retry">أعد المرحلة</button>';
    out += '<button type="button" class="hfz-ghost" id="hfx-hub">رجوع للاختبار</button></div>';
    body.innerHTML = out;
    var n = body.querySelector('#hfx-next');
    if (n) n.addEventListener('click', function () { exStart(r.i + 1); });
    var c = body.querySelector('#hfx-cert');
    if (c) c.addEventListener('click', function () { ctx.certJ = exJuz; screen = 'cert'; render(); });
    var rt = body.querySelector('#hfx-retry');
    if (rt) rt.addEventListener('click', function () { exStart(r.i); });
    body.querySelector('#hfx-hub').addEventListener('click', function () { screen = 'exam'; render(); });
  }

  /* ---------- شهادة الجزء ---------- */
  /* تصميم رسمي: لوحة اسم أخضر زمردي بإطار ذهبي متعدد الطبقات، الآية في
     مساحة مستقلة بخط مصحفي، ختم مؤسسي أسفل الشمال، تاريخ أسفل اليمين.
     الآية (الإسراء ٩) نصها من quran.js حرفيًا، ومحبوكة خارج الكانفس عشان
     التشكيل يقعد على حروفه (كانفس المتصفح بيرفع الحركات فوق الكلمة). */
  var CERT = {
    src: 'cert-design.jpg', w: 1080, h: 1080,
    green: '#123a20', gold: '#8a6a1e', goldLt: '#c8a24c', goldName: '#e7cd86', orn: '#b08a2e',
    bronze: '#6b4a10', ink: '#5f4f2c', maxW: 700,
    /* اللوحة والآية والختم جوه صورة التصميم نفسها — إحنا بنكتب ٤ عناصر بس */
    plateImg: { cy: 396, nameMaxW: 467 },
    lines: [
      { id: 'title', y: 288, size: 24, font: 'Cairo', weight: 800, color: 'ink', maxW: 760 },
      { id: 'name', y: 396, size: 54, font: 'Aref Ruqaa', weight: 700, color: 'bronze', fb: '"Cairo", sans-serif', maxW: 467 },
      { id: 'honor', y: 471, size: 21, font: 'Cairo', weight: 700, color: 'ink', maxW: 780 },
      { id: 'date', y: 754, size: 20, font: 'Cairo', weight: 700, color: 'ink' }
    ]
  };
  var certImg = null;
  function loadImg(src) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { rej(new Error(src)); };
      im.src = src;
    });
  }
  function loadCert() {
    if (certImg) return Promise.resolve(certImg);
    return loadImg(CERT.src).then(function (im) { certImg = im; return im; });
  }
  function juzLabel(j) {
    if (j === 30) return 'عمّ';
    if (j === 29) return 'تبارك';
    return ar(j);
  }
  function siteStamp() {
    var d = new Date();
    return ('0' + d.getDate()).slice(-2) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + d.getFullYear();
  }
  function hijriToday() {
    try {
      var o = JSON.parse(localStorage.getItem('timings.v1') || 'null');
      if (o && o.stamp === siteStamp() && o.today && o.today.hijri) {
        var t = String(o.today.hijri).replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
        t = t.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
        t = t.replace(/\s*هـ\s*$/, '');
        var w = t.split(' ');
        if (w.length > 1 && /^(السبت|الأحد|الاحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|الجمعه)$/.test(w[0])) w.shift();
        t = w.join(' ').replace(/\d/g, function (d) { return AR[+d]; });
        if (t) return t;
      }
    } catch (e) { /* ignore */ }
    try {
      var f = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
      return f.format(new Date()).replace('هـ', '').trim();
    } catch (e2) { return ''; }
  }
  function gregToday() {
    try {
      var f = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
      return f.format(new Date());
    } catch (e) { return ''; }
  }
  function fontOf(spec, size) {
    return spec.weight + ' ' + size + 'px "' + spec.font + '", ' + (spec.fb || 'sans-serif');
  }
  function fitText(ctx, text, spec, maxW) {
    var size = spec.size;
    ctx.font = fontOf(spec, size);
    while (size > 12 && ctx.measureText(text).width > maxW) {
      size -= 1;
      ctx.font = fontOf(spec, size);
    }
    return size;
  }
  /* ---------- أسماء الأجزاء ---------- */
  var JUZ_ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر',
    'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرين',
    'الحادي والعشرين', 'الثاني والعشرين', 'الثالث والعشرين', 'الرابع والعشرين', 'الخامس والعشرين', 'السادس والعشرين', 'السابع والعشرين', 'الثامن والعشرين', 'التاسع والعشرين', 'الثلاثين'];
  function juzOrd(j) { return JUZ_ORD[j] || ar(j); }
  function allJuzDone() {
    for (var j = 1; j <= EXJUZ; j++) if (!exPassedFor(j)) return false;
    return true;
  }
  function juzPart(j) { return 'الجزء ' + juzOrd(j) + (j === 30 ? ' (عمّ)' : ''); }
  function certTitle(j) {
    return allJuzDone() ? 'شهادة إتمام حفظ القرآن الكريم' : 'شهادة إتمام حفظ ' + juzPart(j);
  }
  function certHonor(j) {
    return allJuzDone() ? 'تكريمًا لإتمام حفظ كتاب الله تعالى' : 'تكريمًا لإتمام حفظ ' + juzPart(j);
  }
  /* ---------- رسومات الشهادة ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function star8(ctx, cx, cy, ro, ri) {
    ctx.beginPath();
    for (var i = 0; i < 16; i++) {
      var rr2 = (i % 2 === 0) ? ro : ri;
      var a = -Math.PI / 2 + i * Math.PI / 8;
      var px = cx + rr2 * Math.cos(a), py = cy + rr2 * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  /* نقشة نباتية صغيرة في نهاية لوحة الاسم */
  function leafShape(ctx, x, y, ang, len, wid) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* أرابيسك القوصلة: عقدة في النص، لفتين فوق وتحت، وورق على الفروع */
  function plateOrn(ctx, cx, cy, dir, sc) {
    sc = sc || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir * sc, sc);
    ctx.strokeStyle = CERT.orn; ctx.fillStyle = CERT.orn;
    ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var sg, k;
    ctx.fillRect(1, -8, 6, 16);
    for (k = 0; k < 2; k++) {
      sg = k ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(10, sg * 6);
      ctx.bezierCurveTo(-4, sg * 14, -8, sg * 24, 3, sg * 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, sg * 29, 6.5, Math.PI * 0.85, Math.PI * 2.45, sg < 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, sg * 9);
      ctx.quadraticCurveTo(-12, sg * 18, -28, sg * 13);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, sg * 20);
      ctx.quadraticCurveTo(-12, sg * 28, -24, sg * 24);
      ctx.stroke();
      leafShape(ctx, -7, sg * 15, -0.55 * sg, 15, 5.2);
      leafShape(ctx, -21, sg * 12, -0.15 * sg, 12, 4.4);
      leafShape(ctx, -4, sg * 24, -1.15 * sg, 12, 4.2);
      leafShape(ctx, -23, sg * 26, -0.9 * sg, 11, 3.8);
      ctx.beginPath(); ctx.arc(1, sg * 34, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    leafShape(ctx, -30, 0, 0, 15, 4.8);
    ctx.restore();
  }
  /* لوحة الاسم: مستطيل عاجي بإطار ذهبي رفيع، وفي الطرفين قوصلة خضراء مزخرفة */
  function endCap(ctx, xE, cy, dir, hh, ih) {
    var tip = 96;
    ctx.beginPath();
    ctx.moveTo(xE, cy - ih);
    ctx.bezierCurveTo(xE + dir * 30, cy - hh - 1, xE + dir * 60, cy - hh + 3, xE + dir * 76, cy - 18);
    ctx.bezierCurveTo(xE + dir * 87, cy - 8, xE + dir * 93, cy - 2, xE + dir * tip, cy);
    ctx.bezierCurveTo(xE + dir * 93, cy + 2, xE + dir * 87, cy + 8, xE + dir * 76, cy + 18);
    ctx.bezierCurveTo(xE + dir * 60, cy + hh - 3, xE + dir * 30, cy + hh + 1, xE, cy + ih);
    ctx.closePath();
    ctx.fillStyle = '#1d4a26'; ctx.fill();
    ctx.strokeStyle = CERT.orn; ctx.lineWidth = 2.1; ctx.stroke();
    ctx.save();
    ctx.translate(xE + dir * 52, cy);
    plateOrn(ctx, 0, 0, dir, 1.32);
    ctx.restore();
  }
  function drawPlate(ctx) {
    var p = CERT.plate, x = p.x1, y = p.y1, w = p.x2 - p.x1, h = p.y2 - p.y1, cy = y + h / 2;
    var hh = h / 2, ih = hh - 11, cap = 96;
    var xL = x + cap, xR = x + w - cap;
    ctx.save();
    /* المستطيل العاجي */
    ctx.beginPath();
    ctx.rect(xL - 2, cy - ih, (xR - xL) + 4, ih * 2);
    ctx.fillStyle = '#fbf6e7'; ctx.fill();
    ctx.strokeStyle = CERT.orn; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath();
    ctx.rect(xL + 5, cy - ih + 5, (xR - xL) - 10, (ih - 5) * 2);
    ctx.lineWidth = 0.9; ctx.stroke();
    /* القوصلتين الخضراء */
    endCap(ctx, xL, cy, -1, hh, ih);
    endCap(ctx, xR, cy, 1, hh, ih);
    ctx.restore();
  }
  /* الختم: شارة ذهبية بحواف مزركشة، مصحف مفتوح، «حفظني» فوق و«موقع آذان» تحت */
  function mushafIcon(ctx, cx, cy, s, col) {
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col;
    ctx.lineWidth = Math.max(1.7, s * 0.1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var i, sg;
    for (i = 0; i < 2; i++) {
      sg = i === 0 ? -1 : 1;
      /* صفحة مفتوحة: حد علوي مايل من الكعب للطرف، وحد سفلي راجع */
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.28);
      ctx.bezierCurveTo(cx + sg * s * 0.35, cy - s * 0.55, cx + sg * s * 0.75, cy - s * 0.6, cx + sg * s, cy - s * 0.45);
      ctx.lineTo(cx + sg * s, cy + s * 0.22);
      ctx.bezierCurveTo(cx + sg * s * 0.7, cy + s * 0.02, cx + sg * s * 0.35, cy + s * 0.1, cx, cy + s * 0.38);
      ctx.closePath();
      ctx.stroke();
      /* ساق متصالبة تحت المصحف */
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.38);
      ctx.lineTo(cx + sg * s * 0.5, cy + s * 0.92);
      ctx.stroke();
    }
    /* نجمة صغيرة فوق الكعب */
    star8(ctx, cx, cy - s * 0.78, s * 0.16, s * 0.08);
    ctx.fill();
    ctx.restore();
  }
  function drawSeal(ctx) {
    var s = CERT.seal, cx = s.x, cy = s.y, r = s.r;
    var ink = '#243310';
    ctx.save();
    var lobes = 34, amp = 2.6, i, a2, rr, x, y;
    ctx.beginPath();
    for (i = 0; i <= 360; i++) {
      a2 = i * Math.PI / 180;
      rr = r - amp + amp * Math.cos(a2 * lobes);
      x = cx + rr * Math.cos(a2); y = cy + rr * Math.sin(a2);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    var g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.38, r * 0.06, cx, cy, r * 1.02);
    g.addColorStop(0, '#fdf3d6'); g.addColorStop(0.42, '#ecd79c'); g.addColorStop(1, '#c4a350');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#a5852c'; ctx.lineWidth = 1.2; ctx.stroke();
    /* حلقتين + شريط نقط بينهم */
    ctx.strokeStyle = '#8a6a1e'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.80, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a6a1e';
    for (i = 0; i < 60; i++) {
      a2 = i * Math.PI * 2 / 60;
      ctx.beginPath();
      ctx.arc(cx + r * 0.835 * Math.cos(a2), cy + r * 0.835 * Math.sin(a2), 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    /* المحتوى */
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    ctx.fillStyle = ink;
    ctx.font = '400 22px "Rakkas", "Cairo", sans-serif';
    ctx.fillText('حفظني', cx, cy - r * 0.42);
    mushafIcon(ctx, cx, cy + r * 0.02, r * 0.30, ink);
    star8(ctx, cx - r * 0.54, cy - r * 0.02, r * 0.055, r * 0.028); ctx.fill();
    star8(ctx, cx + r * 0.54, cy - r * 0.02, r * 0.055, r * 0.028); ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = '700 14px "Cairo", sans-serif';
    ctx.fillText('موقع آذان', cx, cy + r * 0.55);
    ctx.restore();
  }
  /* زخرفة جانبية بسيطة على جنب الآية */
  function ayahOrn(ctx, cx, cy) {
    ctx.save();
    ctx.strokeStyle = CERT.goldLt; ctx.fillStyle = CERT.goldLt; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, cy - 58); ctx.lineTo(cx, cy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy + 58); ctx.stroke();
    star8(ctx, cx, cy, 9, 4.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 58, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + 58, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 25px Amiri'), document.fonts.load('400 23px Amiri'),
      document.fonts.load('800 62px Cairo'), document.fonts.load('800 34px Cairo'),
      document.fonts.load('700 23px Cairo'), document.fonts.load('600 22px Cairo'),
      document.fonts.load('600 20px Cairo'), document.fonts.load('600 18px Cairo'),
      document.fonts.load('700 17px Cairo'), document.fonts.load('700 12px Cairo'),
      document.fonts.load('400 54px "Rakkas"'), document.fonts.load('700 54px "Aref Ruqaa"'),
      document.fonts.load('700 54px "Amiri Cert"'), document.fonts.load('700 54px "El Messiri"'),
      document.fonts.load('700 54px "Reem Kufi"'), document.fonts.load('400 54px "Aref Ruqaa Ink"'),
      document.fonts.load('400 54px "Jomhuria"'), document.fonts.load('400 54px "Lalezar"')
    ]).catch(function () { });
  }
  var certBase = null, certBaseKey = '', nameOff = null;
  function certNameSpec() {
    for (var i = 0; i < CERT.lines.length; i++) if (CERT.lines[i].id === 'name') return CERT.lines[i];
    return null;
  }
  function drawCertBase(j) {
    var cv = document.createElement('canvas');
    cv.width = CERT.w; cv.height = CERT.h;
    var ctx = cv.getContext('2d');
    /* التصميم كامل كخلفية: الإطار والزخارف واللوحة والآية والدعاء والختم */
    if (certImg) ctx.drawImage(certImg, 0, 0, CERT.w, CERT.h);
    else { ctx.fillStyle = '#faf3e1'; ctx.fillRect(0, 0, CERT.w, CERT.h); }
    /* ٤ عناصر بس بتتكتب برمجيًا */
    var text = {
      title: certTitle(j),
      honor: certHonor(j),
      date: hijriToday() + ' هـ ، ' + gregToday() + ' م'
    };
    ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
    for (var i = 0; i < CERT.lines.length; i++) {
      var sp = CERT.lines[i], tx = text[sp.id];
      if (sp.id === 'name' || !tx) continue;
      var size = fitText(ctx, tx, sp, sp.maxW || CERT.maxW);
      ctx.font = fontOf(sp, size);
      ctx.fillStyle = CERT[sp.color];
      ctx.fillText(tx, CERT.w / 2, sp.y);
    }
    return cv;
  }
  /* اسم الحافظ ذهبي وسط اللوحة */
  function drawCertName(ctx, name, shine) {
    var sp = certNameSpec();
    if (!sp || !name) return;
    /* الاسم جوه اللوحة اللي في صورة التصميم */
    sp = { id: sp.id, y: CERT.plateImg.cy, size: sp.size, font: sp.font,
           weight: sp.weight, color: sp.color, fb: sp.fb, maxW: CERT.plateImg.nameMaxW };
    ctx.save();
    ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'alphabetic';
    var size = fitText(ctx, name, sp, sp.maxW);
    ctx.font = fontOf(sp, size);
    var m = ctx.measureText(name);
    var asc = Math.ceil(m.actualBoundingBoxAscent || size * 0.8);
    var desc = Math.ceil(m.actualBoundingBoxDescent || size * 0.35);
    var w = Math.ceil(m.width) + 30;
    var pad = 6, h = asc + desc + pad * 2;
    if (!nameOff) nameOff = document.createElement('canvas');
    var off = nameOff;
    if (off.width !== w || off.height !== h) { off.width = w; off.height = h; }
    var o = off.getContext('2d');
    o.clearRect(0, 0, w, h);
    o.textAlign = 'center'; o.direction = 'rtl'; o.textBaseline = 'alphabetic';
    o.font = ctx.font;
    var metal = (sp.color === 'bronze');
    if (metal) {
      /* طبقة غامقة تحتها = عمق، وبعدين تدرّج ذهبي فاتح فوق = معدن */
      o.fillStyle = '#3d2d0b';
      o.fillText(name, w / 2, pad + asc + 1.6);
      var g = o.createLinearGradient(0, pad, 0, pad + asc + desc);
      g.addColorStop(0, '#e0bd72'); g.addColorStop(0.26, '#b8933a');
      g.addColorStop(0.66, '#8a6a1e'); g.addColorStop(1, '#543d0f');
      o.fillStyle = g;
    } else o.fillStyle = CERT[sp.color];
    o.fillText(name, w / 2, pad + asc);
    var baseY = sp.y + (asc - desc) / 2;
    ctx.drawImage(off, Math.round(CERT.w / 2 - w / 2), Math.round(baseY - (pad + asc)));
    ctx.restore();
  }
  function drawCert(canvas, name, j, shine) {
    var key = String(j) + '|' + String(allJuzDone());
    if (!certBase || certBaseKey !== key) { certBase = drawCertBase(j); certBaseKey = key; }
    var ctx = canvas.getContext('2d');
    if (canvas.width !== CERT.w || canvas.height !== CERT.h) { canvas.width = CERT.w; canvas.height = CERT.h; }
    ctx.clearRect(0, 0, CERT.w, CERT.h);
    ctx.drawImage(certBase, 0, 0);
    drawCertName(ctx, name, (shine === undefined ? null : shine));
  }

  /* ---------- نسخة احتياطية ---------- */
  function backupName() { return 'hifzi-backup-' + today() + '.json'; }
  function backupBlob() {
    var data = { app: 'azan', kind: 'hifz', v: 1, at: new Date().toISOString(), state: S };
    return new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  }
  function isIOS() {
    try {
      var ua = navigator.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) return true;
      if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
    } catch (e) { /* ignore */ }
    return false;
  }
  /* التصدير: مشاركة الملف (آيفون) وإلا تنزيل حقيقي بـ a[download] */
  function backupFile() {
    var blob = backupBlob(), name = backupName(), f = null;
    try { f = (typeof File === 'function') ? new File([blob], name, { type: 'application/json' }) : null; } catch (e) { f = null; }
    var canShareFile = !!(f && navigator.canShare && navigator.share && navigator.canShare({ files: [f] }));
    if (canShareFile && isIOS()) {
      return navigator.share({ files: [f], title: 'نسخة حفظني', text: 'نسخة احتياطية من تقدّم حفظني' })
        .then(function () { return 'share'; })
        .catch(function () { return download(blob, name); });
    }
    return download(blob, name);
  }
  function download(blob, name) {
    var url = null, a = null;
    try {
      url = URL.createObjectURL(blob);
      a = document.createElement('a');
      a.download = name;              /* الاسم والامتداد قبل الـ href */
      a.href = url;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } if (a && a.parentNode) a.remove(); }, 6000);
      return 'download';
    } catch (e) {
      try { if (url) URL.revokeObjectURL(url); } catch (e2) { /* ignore */ }
      return 'fail';
    }
  }
  function backupCheck(obj) {
    if (!obj || typeof obj !== 'object') return null;
    var st = obj.state || obj;
    if (!st || typeof st !== 'object') return null;
    if (!st.items || typeof st.items !== 'object') return null;
    /* لازم يبان إنه ملف حفظني: علامة التطبيق أو بنية الحالة */
    var marked = (obj.app === 'azan' && obj.kind === 'hifz') || st.v === 1 || (st.cur && st.cur.s);
    if (!marked) return null;
    var n = 0, k;
    for (k in st.items) if (st.items[k]) n++;
    return {
      raw: obj,
      ayat: n,
      juz: (st.exj >= 1 && st.exj <= 30) ? (st.exj | 0) : null,
      certs: (st.certs && typeof st.certs === 'object') ? Object.keys(st.certs).length : 0,
      name: (typeof st.name === 'string' && st.name) ? st.name : '',
      at: (typeof obj.at === 'string') ? obj.at : ''
    };
  }
  function applyBackup(obj) {
    var c = backupCheck(obj);
    if (!c) return false;
    var st = c.raw.state || c.raw;
    S.v = 1;
    if (st.cur && st.cur.s >= 1 && st.cur.s <= 114) S.cur = { s: st.cur.s | 0, a: Math.max(1, st.cur.a | 0) };
    if (st.daily >= 1 && st.daily <= 30) S.daily = st.daily | 0;
    if (st.rep === 3 || st.rep === 5 || st.rep === 7) S.rep = st.rep;
    S.slow = !!st.slow;
    S.items = st.items;
    S.juz = (st.juz && typeof st.juz === 'object') ? st.juz : {};
    S.log = (st.log && typeof st.log === 'object') ? st.log : {};
    S.exam = (st.exam && typeof st.exam === 'object') ? st.exam : {};
    S.certs = (st.certs && typeof st.certs === 'object') ? st.certs : {};
    if (typeof st.name === 'string') S.name = st.name.slice(0, 40);
    if (st.exj >= 1 && st.exj <= 30) S.exj = st.exj | 0;
    S.exjSet = !!st.exjSet;
    clampCur();
    exPoolC = null;
    save();
    return true;
  }
  /* شاشة تأكيد قبل الاستبدال */
  function renderRestore() {
    var c = ctx.pending;
    setTitle('استعادة نسخة');
    if (!c) { screen = 'home'; return render(); }
    var lines = ar(c.ayat) + (c.ayat >= 3 && c.ayat <= 10 ? ' آيات محفوظة' : ' آية محفوظة');
    if (c.juz) lines += ' · ' + juzPart(c.juz);
    if (c.certs) lines += ' · ' + ar(c.certs) + (c.certs >= 3 && c.certs <= 10 ? ' شهادات' : ' شهادة');
    body.innerHTML = '<div class="hfz-box"><p class="hfz-lab">النسخة اللي اخترتها</p>' +
      '<div class="hfz-now"><b>' + lines + '</b></div>' +
      '<p class="hfz-note">الاستعادة هتستبدل التقدّم الحالي على الجهاز.</p></div>' +
      '<button type="button" class="hfz-go" id="hfz-res-yes">استبدل التقدّم</button>' +
      '<button type="button" class="hfz-ghost" id="hfz-res-no">إلغاء</button>';
    body.querySelector('#hfz-res-yes').addEventListener('click', function () {
      var ok = applyBackup(ctx.pending.raw);
      ctx.pending = null;
      screen = 'home'; render();
      var n = document.getElementById('hfz-note');
      if (n) { n.textContent = ok ? 'اترجعت النسخة الاحتياطية.' : 'حصلت مشكلة والنسخة ماترجعتش.'; n.hidden = false; }
    });
    body.querySelector('#hfz-res-no').addEventListener('click', function () {
      ctx.pending = null; screen = 'home'; render();
    });
  }

  function renderCert(j) {
    setTitle('شهادة الجزء');
    var st = state();
    body.innerHTML =
      '<div class="hfz-cert">' +
        '<canvas id="hfz-cert-cv" class="hfz-cert-cv"></canvas>' +
        '<p class="hfz-congrats">ألف مبروك 🤍</p>' +
        '<p class="hfz-dua">ولا تنسونا من صالح دعائكم</p>' +
        '<label class="hfz-lab" for="hfz-cert-name" style="margin-top:12px">اسمك على الشهادة</label>' +
        '<input id="hfz-cert-name" class="hfz-inp" type="text" maxlength="40" value="" placeholder="اكتب اسمك" autocomplete="off" />' +
        '<p class="hfz-cert-note" id="hfz-cert-note" hidden>اكتب اسمك الأول عشان تنزّل الشهادة</p>' +
        '<button type="button" class="hfz-go" id="hfz-cert-dl">نزّل الشهادة</button>' +
        '<button type="button" class="hfz-ghost" id="hfz-cert-print">اطبع الشهادة</button>' +
      '</div>';
    var cv = document.getElementById('hfz-cert-cv');
    var inp = document.getElementById('hfz-cert-name');
    var note = document.getElementById('hfz-cert-note');
    var reduced = false;
    try { reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { reduced = false; }
    var alive = true, rafId = 0, timerId = 0;
    function nm() { return (inp.value || '').trim(); }
    function staticPaint() { drawCert(cv, nm(), j); }
    function cycle() {
      if (!alive || !document.body.contains(cv)) return;
      if (reduced) { staticPaint(); return; }
      var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
      var DUR = 1100;
      function step() {
        if (!alive || !document.body.contains(cv)) return;
        var now = (window.performance && performance.now) ? performance.now() : Date.now();
        var p = (now - t0) / DUR;
        if (p >= 1) { staticPaint(); timerId = setTimeout(cycle, 3400); return; }
        drawCert(cv, nm(), j, Math.max(0, Math.min(1, p)));
        rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }
    function paint() {
      var v = nm();
      if (v && note) note.hidden = true;
      ensureFonts().then(function () {
        if (!alive) return;
        staticPaint();
        cycle();
      });
    }
    loadCert().then(paint).catch(paint);
    inp.addEventListener('input', function () {
      var v = (inp.value || '').trim();
      if (v) { var stt = state(); stt.name = v; save(); }
      paint();
    });
    var prb = document.getElementById('hfz-cert-print');
    if (prb) prb.addEventListener('click', function () {
      if (!nm()) { if (note) { note.textContent = 'اكتب اسمك الأول عشان تطبع الشهادة'; note.hidden = false; } return; }
      var img = '';
      try { img = cv.toDataURL('image/jpeg', 0.95); } catch (e) { img = ''; }
      if (!img) return;
      var w = null;
      try { w = window.open('', '_blank'); } catch (e) { w = null; }
      if (!w) { var n2 = document.getElementById('hfz-cert-note'); if (n2) { n2.textContent = 'المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة.'; n2.hidden = false; } return; }
      w.document.write('<html dir="rtl"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>الشهادة</title></head><body style="margin:0;background:#fff"><img src="' + img + '" style="width:100%;display:block" onload="setTimeout(function(){window.print();},200)"></body></html>');
      w.document.close();
    });
    document.getElementById('hfz-cert-dl').addEventListener('click', function () {
      var typed = (inp.value || '').trim();
      if (!typed) {
        if (note) { note.textContent = 'اكتب اسمك الأول عشان تنزّل الشهادة'; note.hidden = false; }
        try { inp.focus(); } catch (e) { /* ignore */ }
        return;
      }
      st.name = typed;
      st.certs = st.certs || {};
      st.certs[j] = today();
      save();
      staticPaint();
      cv.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'azan-shahada-juz-' + j + '.png';
        document.body.appendChild(a); a.click();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} a.remove(); }, 1500);
        if (alive) timerId = setTimeout(cycle, 1200);
      }, 'image/png');
    });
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

  /* هوك لصفحة المعاينة المخفية cert-test.html — مش مستخدم في الموقع نفسه */
  window.AzanCertPreview = function (canvas, name, j) {
   كل البيانات في مفتاح واحد: hifz.v1 — ومفيش أي تعديل على باقي أجزاء الموقع. */
(function () {
  'use strict';
  var Q = window.QURAN;
  function ensureQuran() {
    if (Q && Q.n && Q.a) return Promise.resolve(Q);
    return new Promise(function (res, rej) {
      var sc = document.createElement('script');
      sc.src = 'quran.js?v=1';
      sc.onload = function () { Q = window.QURAN; try { clampCur(); } catch (e) { /* ignore */ } paintCard(); res(Q); };
      sc.onerror = function () { rej(new Error('quran')); };
      document.head.appendChild(sc);
    });
  }

  /* واجهة النسخ الاحتياطي مخفية بطلب من أحمد — الكود كله شغال زي ما هو،
     والرجوع بإننا نخلي العلم ده true تاني. مفيش أي بيانات بتتمسح. */
  var SHOW_BACKUP = false;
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
      items: {}, juz: {}, log: {}, name: '', certs: {}, exam: {}, exj: 30, exjSet: false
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
          if (typeof o.name === 'string') S.name = o.name.slice(0, 40);
          if (o.certs && typeof o.certs === 'object') S.certs = o.certs;
          if (o.exam && typeof o.exam === 'object') S.exam = o.exam;
          if (o.exj >= 1 && o.exj <= 30) S.exj = o.exj | 0;
          S.exjSet = !!o.exjSet;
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
    return JSON.stringify({ v: S.v, cur: S.cur, daily: S.daily, rep: S.rep, slow: S.slow, rec: S.rec, name: S.name || '', certs: S.certs || {}, exj: S.exj || 30, exjSet: !!S.exjSet, savedAt: S.savedAt || 0 });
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
      tx.oncomplete = function () { /* خلص */ };
      tx.onerror = function () { /* خطأ في التخزين */ };
      tx.onabort = function () { /* اتلغى */ };
    } catch (e) { /* ignore */ }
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
          S.name = meta.name || '';
          S.certs = meta.certs || {};
          S.exjSet = !!meta.exjSet;
          if (meta.exj >= 1 && meta.exj <= 30) S.exj = meta.exj | 0;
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
  function bsmBare(t) {
    return String(t || '').replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '');
  }
  function bsmStrip(t) {
    var b = Q.b || '';
    if (!b) return t;
    if (t.indexOf(b) === 0) return t.slice(b.length).replace(/^[\s\u200f]+/, '');
    /* مقارنة بعد تجريد التشكيل: لو البسملة مخزّنة بعلامة زيادة (شدة مثلًا) */
    var nb = bsmBare(b), i = 0, acc = '';
    while (i < t.length && acc.length < nb.length) {
      var bc = bsmBare(t.charAt(i));
      if (bc) { if (nb.charAt(acc.length) !== bc) break; acc += bc; }
      i++;
    }
    if (acc === nb) {
      /* نشيل أي حركة فاضلة على آخر حرف من البسملة */
      while (i < t.length && !bsmBare(t.charAt(i))) i++;
      return t.slice(i).replace(/^[\s\u200f]+/, '');
    }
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
  function juzTotal(j) {
    var st = Q.j[j - 1], en = j < 30 ? Q.j[j] : null, n = 0;
    for (var su = st[0]; su <= 114; su++) {
      var from = su === st[0] ? st[1] : 1;
      var to = (en && su === en[0]) ? en[1] - 1 : Q.a[su - 1].length;
      if (to >= from) n += to - from + 1;
      if (en && su >= en[0]) break;
    }
    return n;
  }
  function juzMem(j) {
    var st = state(), n = 0;
    Object.keys(st.items).forEach(function (k) {
      var p = k.split(':'), s = +p[0], a = +p[1];
      if (s >= 1 && a >= 1 && juzOf(s, a) === j) n++;
    });
    return n;
  }
  /* اختبار الجزء مقفول لحد ما كل آيات الجزء تتحفظ (أو يكون فيه تقدّم سابق) */
  function juzMemDone(j) { return juzMem(j) >= juzTotal(j); }
  function exUnlocked(j) {
    if (juzMemDone(j)) return true;
    var e = exStateFor(j);
    for (var i = 1; i <= EXN; i++) if (e.st[i].pass || e.st[i].best) return true;
    return false;
  }
  function exLockLine(j) {
    var have = juzMem(j), all = juzTotal(j);
    /* الأرقام في span أعرض وأكبر عشان «٥» ما تتلخبطش مع الكلام حواليها */
    return 'الاختبار بيفتح لما تخلّص حفظ الجزء · حفظت <b class="hfz-cnt">' + ar(have) +
      '</b> آية من <b class="hfz-cnt">' + ar(all) + '</b>';
  }
  /* معيار واحد للشهادة: تخلّص المراحل الخمسة (exPassedFor) — زي كارت الشهادة */
  function certDue() {
    var st = state();
    st.certs = st.certs || {};
    for (var j = 1; j <= 30; j++) {
      if (st.certs[j]) continue;
      if (!exPassedFor(j)) continue;
      return j;
    }
    return 0;
  }

  /* ---------- الصوت ---------- */
  var au = new Audio(); au.preload = 'auto';
  var pre = new Audio(); pre.preload = 'auto';
  var playToken = 0, playing = false;
  /* ٣ مصادر للصوت: الحصري المعلم، الحصري العادي، وسيرفر تاني (islamic.network) */
  var SRC3 = 'https://cdn.islamic.network/quran/audio/128/ar.husary/';
  var srcTry = {};
  function globalIdx(s, a) { var n = 0; for (var i = 1; i < s; i++) n += countOf(i); return n + a; }
  function srcList(s, a) {
    return [
      BASE + REC + '/' + pad3(s) + pad3(a) + '.mp3',
      BASE + REC_FB + '/' + pad3(s) + pad3(a) + '.mp3',
      SRC3 + globalIdx(s, a) + '.mp3'
    ];
  }
  function url(s, a) {
    var L = srcList(s, a), i = Math.min(srcTry[s + ':' + a] || 0, L.length - 1);
    return L[i];
  }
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
      ensureQuran().then(function () { try { clampCur(); } catch (e) { /* ignore */ } if (root && !root.hidden) render(); }).catch(function () {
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
    try { body.classList.remove('hfz-body-lesson'); } catch (e) { /* ignore */ }
    if (screen === 'home') return renderHome();
    if (screen === 'picker') return renderPicker();
    if (screen === 'ayahs') return renderAyahs();
    if (screen === 'lesson') return renderLesson();
    if (screen === 'test') return renderTest();
    if (screen === 'done') return renderDone();
    if (screen === 'reviewdone') return renderReviewDone();
    if (screen === 'juzpick') return renderJuzPick();
    if (screen === 'exam') return renderExam();
    if (screen === 'quick') return renderQuick();
    if (screen === 'pickjuz') return renderPickJuz();
    if (screen === 'juzayat') return renderJuzAyat();
    if (screen === 'restore') return renderRestore();
    if (screen === 'ex1') return renderEx1();
    if (screen === 'ex2') return renderEx2();
    if (screen === 'ex3') return renderEx3();
    if (screen === 'ex4') return renderEx4();
    if (screen === 'ex5') return renderEx5();
    if (screen === 'exres') return renderExRes();
    if (screen === 'endquran') return renderEndQuran();
    if (screen === 'cert') return renderCert(ctx.certJ || 30);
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

  /* تمت مراجعة النهارده؟ (بتفضل لحد اليوم اللي بعده) */
  function revDoneToday() { var l = state().log[today()]; return !!(l && l.rv); }
  function hasAnyItems() { return Object.keys(state().items).length > 0; }
  /* آيات درس النهارده (للمراجعة نفس اليوم من غير ما نلمس مواعيد المراجعة) */
  function lessonListToday() {
    var l = state().log[today()] || {};
    return (l.lsList && l.lsList.length) ? l.lsList.slice() : [];
  }
  function revListToday() {
    var st = state(), l = st.log[today()];
    if (l && l.rvList && l.rvList.length) return l.rvList.slice();   /* نفس آيات المراجعة */
    return dueList();                                                /* وإلا المستحق النهارده */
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
    exJuzNow();
    var s = state();
    setTitle('حفظني');
    var doneToday = s.log[today()] && s.log[today()].done;
    var due = dueList();
    var dueTxt = due.length ? (ar(due.length) + (due.length <= 10 ? ' آيات' : ' آية')) : '';
    var cd = certDue();
    /* كارت المراجعة: رسالة أولًا، وبعدها «تمت المراجعة»، وبعدها المستحق، وأخيرًا سطر «لسه محفظتش» */
    var revCard = '';
    if (ctx.revMsg) {
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<p class="hfz-note" style="margin:0 0 10px">' + esc(ctx.revMsg) + '</p><div class="hfz-now">' +
        (due.length ? '<button type="button" class="hfz-link" id="hfz-rev-due">راجع المستحق</button>' : '') +
        '<button type="button" class="hfz-link" id="hfz-rev-ok">تمام</button></div></div>';
    } else if (revDoneToday() && revListToday().length) {
      var rp = (s.log[today()] || {}).rvPart || null;
      var doneTxt = (rp && rp.d < rp.t)
        ? ('راجعت ' + ar(rp.d) + ' من ' + ar(rp.t) + ' — فاضل ' + (rp.t - rp.d === 1 ? 'واحدة' : ar(rp.t - rp.d)))
        : 'تمت المراجعة';
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<div class="hfz-now"><b class="hfz-revdone">' + esc(doneTxt) + '</b>' +
        '<button type="button" class="hfz-link" id="hfz-rev-again">راجع تاني</button></div></div>';
    } else if (due.length) {
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<div class="hfz-now"><b>' + dueTxt + ' — يلا نراجعهم</b>' +
        '<button type="button" class="hfz-link" id="hfz-rev">ابدأ</button></div></div>';
    } else if (lessonListToday().length) {
      var lt = lessonListToday();
      revCard = '<div class="hfz-box"><p class="hfz-lab">مراجعة النهارده</p>' +
        '<div class="hfz-now"><b>راجع آيات درس النهارده — ' + ar(lt.length) + (lt.length === 1 ? ' آية' : ' آيات') + '</b>' +
        '<button type="button" class="hfz-link" id="hfz-rev-today">راجع</button></div></div>';
    } else if (!hasAnyItems()) {
      revCard = '<p class="hfz-empty">لسه محفظتش — ابدأ درس النهارده</p>';
    }
    body.innerHTML =
      /* ١ — موضع الحفظ الحالي */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">هتحفظ من</p>' +
        '<div class="hfz-now"><b>' + juzPart(juzOf(s.cur.s, s.cur.a)) + ' · ' + esc(suraName(s.cur.s)) + ' · آية ' + ar(s.cur.a) + '</b>' +
        '<span class="hfz-posbtns"><button type="button" class="hfz-link" id="hfz-ayat">آيات الجزء</button>' +
        '<button type="button" class="hfz-link" id="hfz-change">غيّر</button></span></div>' +
      '</div>' +
      '<button type="button" class="hfz-go hfz-shine" id="hfz-start">ابدأ درس النهارده</button>' +
      /* ٢ — الاختبار */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">الاختبار</p>' +
        '<div class="hfz-examhead"><b>اختبار ' + juzPart(exJuz) + '</b>' +
        '<i class="hfz-state' + (exPassed() ? ' ok' : (exUnlocked(exJuz) ? '' : ' lock')) + '">' +
          (exPassed() ? 'خلص' : (!exUnlocked(exJuz) ? 'مقفول' : (exPassedCount() >= EXN ? 'المراحل خلصت' : (exPassedCount() ? 'المرحلة ' + ar(exNext()) + ' من ' + ar(EXN) : 'خمس مراحل')))) + '</i></div>' +
        '<div class="hfx-examrow">' +
          '<button type="button" class="hfz-link" id="hfz-quick">تجربة سريعة</button>' +
          '<button type="button" class="hfz-link" id="hfz-exam">افتح</button></div>' +
        (!exUnlocked(exJuz) ? '<p class="hfz-note" id="hfz-exam-note">' + exLockLine(exJuz) + '</p>'
          : (exPassed() ? '' : '<p class="hfz-note">الاختبار على ' + juzPart(exJuz) + '.</p>')) +
      '</div>' +
      /* ٣ — مراجعة النهارده */
      revCard +
      /* ٤ — إعدادات الدرس */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">كام آية في اليوم؟</p>' +
        '<div class="hfz-chips hfz-six" id="hfz-daily">' +
          [3, 5, 10, 15, 20, 30].map(function (n) { return '<button type="button" class="hfz-chip' + (s.daily === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + '</button>'; }).join('') +
        '</div>' +
        '<p class="hfz-lab" style="margin-top:14px">كل آية تتكرر كام مرة؟</p>' +
        '<div class="hfz-chips" id="hfz-rep">' +
          [3, 5, 7].map(function (n) { return '<button type="button" class="hfz-chip' + (s.rep === n ? ' on' : '') + '" data-n="' + n + '">' + ar(n) + '</button>'; }).join('') +
        '</div>' +
        '<p class="hfz-lab" style="margin-top:14px">سرعة الصوت</p>' +
        '<div class="hfz-chips" id="hfz-speed">' +
          '<button type="button" class="hfz-chip' + (!s.slow ? ' on' : '') + '" data-v="0">عادي</button>' +
          '<button type="button" class="hfz-chip' + (s.slow ? ' on' : '') + '" data-v="1">بطيء</button>' +
        '</div>' +
      '</div>' +
      /* ٥ — الشهادة */
      '<div class="hfz-box">' +
        '<p class="hfz-lab">الشهادة</p>' +
        (exPassed()
          ? '<p class="hfz-certready">شهادة ' + juzPart(exJuz) + ' — شهادتك جاهزة ألف مبروك</p>' +
            '<button type="button" class="hfz-go" id="hfz-cert-mine">افتح</button>'
          : '<div class="hfz-now"><b>شهادة ' + juzPart(exJuz) + ' — مقفولة</b></div>' +
            '<p class="hfz-note">' + certHintHtml() + '</p>') +
        (cd && cd !== exJuz ? '<p class="hfz-certready" style="margin-top:12px">شهادة ' + juzPart(cd) + ' — شهادتك جاهزة ألف مبروك</p>' +
          '<button type="button" class="hfz-go" id="hfz-cert-open">افتح</button>' : '') +
      '</div>' +
      '<button type="button" class="hfz-ghost" id="hfz-close2">بعدين</button>' +
      (SHOW_BACKUP ? '<div class="hfz-mini">' +
        '<button type="button" class="hfz-mini-b" id="hfz-bak">تصدير نسخة</button>' +
        '<button type="button" class="hfz-mini-b" id="hfz-res">استعادة نسخة</button>' +
      '</div>' : '') +
      '<input type="file" id="hfz-file" accept=".json,application/json,text/plain,application/octet-stream" hidden />' +
      '<p class="hfz-note" id="hfz-note" hidden></p>';

    body.querySelector('#hfz-change').addEventListener('click', function () { screen = 'pickjuz'; render(); });
    var ayb = body.querySelector('#hfz-ayat');
    if (ayb) ayb.addEventListener('click', function () { screen = 'juzayat'; render(); });
    body.querySelector('#hfz-close2').addEventListener('click', close);
    var rga = body.querySelector('#hfz-rev-again');
    if (rga) rga.addEventListener('click', function () {
      var oldTxt = rga.textContent;
      rga.disabled = true; rga.textContent = 'بنجهّز…';    /* رد فعل فوري */
      setTimeout(function () {
        try {
          var lg0 = (state().log[today()] || {});
          startReview(revListToday(), !!lg0.rvNoDue);
        } catch (err) {
          try { ctx.revMsg = 'حصلت مشكلة في تجهيز المراجعة — جرّب تاني.'; screen = 'home'; render(); } catch (e2) { /* ignore */ }
        } finally {
          var still = document.getElementById('hfz-rev-again');
          if (still) { still.disabled = false; still.textContent = oldTxt; }   /* الزرار ما يعلقش أبدًا */
        }
      }, 30);
    });
    var rt = body.querySelector('#hfz-rev-today');
    if (rt) rt.addEventListener('click', function () {
      var oldT = rt.textContent;
      rt.disabled = true; rt.textContent = 'بنجهّز…';
      setTimeout(function () {
        try {
          var lt = lessonListToday();
          if (!lt.length) { ctx.revMsg = 'مفيش آيات من درس النهارده للمراجعة.'; screen = 'home'; render(); }
          else startReview(lt, true);
        } catch (err) {
          try { ctx.revMsg = 'حصلت مشكلة في تجهيز المراجعة — جرّب تاني.'; screen = 'home'; render(); } catch (e2) { /* ignore */ }
        } finally {
          var st2 = document.getElementById('hfz-rev-today');
          if (st2) { st2.disabled = false; st2.textContent = oldT; }
        }
      }, 30);
    });
    var rok = body.querySelector('#hfz-rev-ok');
    if (rok) rok.addEventListener('click', function () { ctx.revMsg = ''; render(); });
    var rd = body.querySelector('#hfz-rev-due');
    if (rd) rd.addEventListener('click', function () {
      var dl = dueList();
      if (!dl.length) { ctx.revMsg = 'مفيش آيات مستحقة النهارده.'; render(); return; }
      startReview(dl);
    });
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
    var bakB = body.querySelector('#hfz-bak');
    if (bakB) bakB.addEventListener('click', function () {
      Promise.resolve(backupFile()).then(function (how) {
        var n = document.getElementById('hfz-note');
        if (!n) return;
        n.textContent = how === 'fail'
          ? 'المتصفح ده مش بيدعم تنزيل الملف. جرّب من متصفح تاني.'
          : (how === 'share'
            ? 'اختار «حفظ في الملفات» عشان تحتفظ بالنسخة.'
            : 'الملف نزل باسم ' + backupName() + ' — لو المتصفح فتحه في تاب جديد، اضغط مشاركة ثم حفظ في الملفات.');
        n.hidden = false;
      });
    });
    var resB = body.querySelector('#hfz-res');
    if (resB) resB.addEventListener('click', function () {
      var f = document.getElementById('hfz-file'); if (f) f.click();
    });
    var fileB = body.querySelector('#hfz-file');
    if (fileB) fileB.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var obj = null, ok = false;
        try { obj = JSON.parse(String(rd.result)); } catch (err) { obj = null; }
        var c = backupCheck(obj);
        try { e.target.value = ''; } catch (err2) { /* ignore */ }
        var n = document.getElementById('hfz-note');
        if (!c) {
          if (n) { n.textContent = 'الملف ده مش نسخة احتياطية من حفظني — اختار ملف hifzi-backup-….json.'; n.hidden = false; }
          return;
        }
        ctx.pending = c;
        screen = 'restore'; render();
      };
      rd.readAsText(f);
    });
    var xb = body.querySelector('#hfz-exam');
    var qb = body.querySelector('#hfz-quick');
    if (qb) qb.addEventListener('click', function () { exJuzNow(); screen = 'quick'; ctx.quick = null; render(); });
    if (xb) xb.addEventListener('click', function () {
      exJuzNow();
      if (!exUnlocked(exJuz)) {
        var n = document.getElementById('hfz-exam-note');
        var left = juzTotal(exJuz) - juzMem(exJuz);
        if (n) { n.textContent = 'ناقص ' + ar(left) + ' آية في ' + juzPart(exJuz) + ' قبل ما الاختبار يفتح.'; }
        return;
      }
      screen = 'exam'; render();
    });
    var cm = body.querySelector('#hfz-cert-mine');
    if (cm) cm.addEventListener('click', function () { ctx.certJ = exJuz; screen = 'cert'; render(); });
    var co = body.querySelector('#hfz-cert-open');
    if (co) co.addEventListener('click', function () { ctx.certJ = certDue(); screen = 'cert'; render(); });
    var rv = body.querySelector('#hfz-rev');
    if (rv) rv.addEventListener('click', function () { startReview(due); });
    body.querySelector('#hfz-start').addEventListener('click', function () {
      ctx.list = portion(); ctx.i = resumeIndex(ctx.list); ctx.rep = 0;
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
    var jz = juzOf(it.s, it.a);
    body.innerHTML = '<div class="hfz-stage hfz-lstage">' +
      dotsHtml(ctx.i) +
      '<p class="hfz-juzline">حفظت ' + ar(juzMem(jz)) + ' من ' + ar(juzTotal(jz)) + ' آية</p>' +
      '<div class="hfz-meta"><span>آية ' + ar(ctx.i + 1) + ' من ' + ar(total) + '</span><span>' + esc(suraName(it.s)) + ' — ' + ar(it.a) + '</span></div>' +
      (hasBsm(it.s, it.a) ? '<p class="hfz-bsm-line">' + esc(Q.b) + '</p>' : '') +
      '<div class="hfz-ayah">' +
        ayahHtml(it.s, it.a) + '</div>' +
      '<div class="hfz-ctrls">' +
        '<button type="button" class="hfz-go" id="hfz-play">سمّعني</button>' +
        '<button type="button" class="hfz-ghost" id="hfz-next">الآية اللي بعدها</button>' +
      '</div>' +
      '<p class="hfz-rep" id="hfz-rep-t">تكرار ' + ar(Math.min(ctx.rep + 1, repFor(it))) + ' من ' + ar(repFor(it)) + '</p>' +
      '<div class="hfz-bar"><i id="hfz-bar"></i></div>' +
      '</div>';
    body.classList.add('hfz-body-lesson');
    saveLessonPos(it);
    paintBar();
    body.querySelector('#hfz-play').addEventListener('click', function () {
      if (playing) { stopAudio(); return; }
      if (ctx.rep >= state().rep) ctx.rep = 0;
      playAyah();
    });
    body.querySelector('#hfz-next').addEventListener('click', function () { stopAudio(); advance(); });
    /* تشغيل تلقائي أول ما الدرس يفتح (الفتح نفسه إيماءة مستخدم) — ولو المتصفح رفضه «سمّعني» بديل */
    playAyah();
  }
  /* خلصت المصحف */
  function renderEndQuran() {
    setTitle('خلصت المصحف');
    body.innerHTML = '<div class="hfz-done">' +
      '<p class="hfz-lab">خلصت المصحف</p>' +
      '<p class="hfz-score">١١٤ سورة</p>' +
      '<p>تقبل الله — كمّل ثبّت اللي حفظته بالمراجعة.</p>' +
      '<button type="button" class="hfz-go" id="hfz-end-home">رجوع للرئيسية</button></div>';
    var hb = body.querySelector('#hfz-end-home');
    if (hb) hb.addEventListener('click', function () { ctx.revMsg = ''; screen = 'home'; render(); });
  }
  /* آية بشكل المصحف: النص + الرقم المزخرف ﴿٤﴾ في نفس السطر (الكلمة الأخيرة والرقم مبيتفصلوش) */
  function ayahHtml(s, a) {
    var t = ayahText(s, a, false);
    var i = t.lastIndexOf(' ');
    var head = i > 0 ? t.slice(0, i + 1) : '';
    var tail = i > 0 ? t.slice(i + 1) : t;
    return esc(head) + '<span class="hfz-endwrap">' + esc(tail) + ' <span class="hfz-end">﴿' + ar(a) + '﴾</span></span>';
  }
  /* ٥ نقط فوق الدرس — نقطة تتلوّن كل ما تخلص آية */
  function dotsHtml(done) {
    var out = '<div class="hfz-dots" aria-hidden="true">';
    for (var i = 0; i < 5; i++) out += '<i' + (i < Math.min(5, done) ? ' class="on"' : '') + '></i>';
    return out + '</div>';
  }
  function paintPlay() {
    var b = document.getElementById('hfz-play');
    if (b) b.textContent = playing ? 'وقّف' : 'سمّعني';
  }
  function paintBar() {
    var st = state();
    var rp = repFor(ctx.list && ctx.list[ctx.i]);
    var pct = Math.round((Math.min(ctx.rep, rp) / rp) * 100);
    var b = document.getElementById('hfz-bar'); if (b) b.style.width = pct + '%';
    var t = document.getElementById('hfz-rep-t');
    if (t) t.textContent = 'تكرار ' + ar(Math.min(ctx.rep + 1, rp)) + ' من ' + ar(rp);
  }
  /* رسالة فشل الصوت + زرار «جرّب تاني» */
  function hideAudioErr() {
    try { var d = document.getElementById('hfz-audio-err'); if (d && d.parentNode) d.parentNode.removeChild(d); } catch (e) { /* ignore */ }
  }
  function showAudioErr() {
    try {
      if (document.getElementById('hfz-audio-err')) return;
      var ay = body.querySelector('.hfz-ayah');
      if (!ay) return;
      var d = document.createElement('div');
      d.id = 'hfz-audio-err';
      d.className = 'hfz-audioerr';
      d.innerHTML = '<p>الصوت مش راضي يشتغل — اتأكد من النت</p>' +
        '<button type="button" class="hfz-ghost" id="hfz-audio-retry">جرّب تاني</button>';
      ay.parentNode.insertBefore(d, ay.nextSibling);
      d.querySelector('#hfz-audio-retry').addEventListener('click', function () {
        try {
          var it = ctx.list[ctx.i];
          if (it) srcTry[it.s + ':' + it.a] = 0;
          hideAudioErr();
          playAyah();
        } catch (e) { /* ignore */ }
      });
    } catch (e) { /* ignore */ }
  }
  function audioFail(it, key, my, err) {
    if (my !== playToken) return;
    /* المتصفح رفض التشغيل التلقائي؟ مش مشكلة نت — نسيب «سمّعني» بديل من غير رسالة خطأ */
    if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) { playing = false; paintPlay(); return; }
    var n = (srcTry[key] || 0) + 1;
    if (n < srcList(it.s, it.a).length) { srcTry[key] = n; playAyah(); return; }
    playing = false; paintPlay(); showAudioErr();
  }
  /* الفاتحة ١:١ هي البسملة نفسها — بنقراها مرة واحدة بدل تكرار الآيات (٣ مرات) */
  function repFor(it) {
    var st = state();
    if (it && it.s === 1 && it.a === 1) return 1;
    return st.rep;
  }
  function playAyah() {
    var st = state(), it = ctx.list[ctx.i];
    if (!it) return;
    var key = it.s + ':' + it.a;
    var my = ++playToken;
    playing = true;
    ctx.audioOn = true;
    paintPlay();
    hideAudioErr();
    try {
      au.playbackRate = st.slow ? 0.75 : 1;
      au.src = url(it.s, it.a);
      var p = au.play();
      if (p && p.catch) p.catch(function (e) { audioFail(it, key, my, e); });
    } catch (e) { audioFail(it, key, my); }
    var nx = ctx.i + 1 < ctx.list.length ? ctx.list[ctx.i + 1] : null;
    if (nx) preload(nx.s, nx.a);
    au.onerror = function () { audioFail(it, key, my); };
    au.onended = function () {
      if (my !== playToken) return;
      ctx.rep++;
      if (ctx.rep < repFor(it)) { paintBar(); playAyah(); }
      else advance();
    };
  }
  /* «كمّل من آخر آية وقفت عندها» — بنحفظ موضع الدرس في اليوم */
  function resumeIndex(list) {
    try {
      var st = state(), p = st.ls;
      if (!p || p.d !== today() || !list || !list.length) return 0;
      for (var i = 0; i < list.length; i++) if (list[i].s === p.s && list[i].a === p.a) return i;
    } catch (e) { /* ignore */ }
    return 0;
  }
  function saveLessonPos(it) {
    try {
      if (!it) return;
      var st = state();
      st.ls = { d: today(), s: it.s, a: it.a };
      save();
    } catch (e) { /* ignore */ }
  }
  function advance() {
    stopAudio();
    if (ctx.i + 1 < ctx.list.length) {
      ctx.i++; ctx.rep = 0;
      saveLessonPos(ctx.list[ctx.i]);
      renderLesson();
    } else {
      var last = ctx.list[ctx.list.length - 1];
      if (last && last.s === 114 && last.a >= countOf(114)) {
        stopAudio();
        screen = 'endquran'; render();
        return;
      }
      startTest();
    }
  }

  function buildQuestions(count) {
    var list = ctx.list.slice(), qs = [], used = {}, want = count || 5;
    for (var k = 0; k < list.length && qs.length < want; k++) {
      var it = list[k], key = it.s + ':' + it.a;
      if (used[key]) continue;
      if (it.a + 1 > countOf(it.s)) continue;
      if (!usableAyah(it.s, it.a, 2)) continue;          /* البسملة مش آية، ومش سؤال */
      if (!usableAyah(it.s, it.a + 1, 3)) continue;
      var opts = numOpts(it.a + 1, it.s, 3, [it.a]);     /* الخيار الصح مش هو نص السؤال */
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, correct: it.a + 1, opts: opts, pick: 0, answered: false });
    }
    return qs;
  }
  function buildReviewQuestions(count) {
    var list = ctx.revList || [], qs = [], used = {}, want = count || 5;
    for (var k = 0; k < list.length && qs.length < want; k++) {
      var it = list[k], key = it.s + ':' + it.a;
      if (used[key]) continue;
      /* نص السؤال = الآية اللي قبلها، والإجابة = الآية نفسها — مش نفس النص */
      var stemS = it.s, stem, correct;
      if (it.a > 1) { stem = it.a - 1; correct = it.a; }
      else {                                   /* أول آية في السورة: نبدأ من آخر آية في السورة اللي قبلها */
        if (it.s <= 1) continue;
        stemS = it.s - 1; stem = countOf(stemS); correct = 1;
      }
      if (correct > countOf(it.s)) continue;
      if (!usableAyah(stemS, stem, 2)) continue;
      if (!usableAyah(it.s, correct, 3)) continue;
      var opts = numOpts(correct, it.s, 3, [stemS === it.s ? stem : 0]);
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, stem: stem, stemS: stemS, correct: correct, opts: opts, answered: false });
    }
    return qs;
  }

  /* اختيارات بأقل قيود (للمراجعة على آيات قصيرة): آية كاملة واحدة على الأقل، مفيش تكرار نص */
  function numOptsLoose(correct, sura, count, ban) {
    var n = countOf(sura), seen = {}, out = [], ctext = norm(ayahText(sura, correct, false));
    seen[correct] = 1;
    (ban || []).forEach(function (x) { seen[x] = 1; });
    var cand = shuffle((function () { var a = []; for (var v = 1; v <= n; v++) if (!seen[v]) a.push(v); return a; })());
    for (var i = 0; i < cand.length && out.length < count - 1; i++) {
      var t = norm(ayahText(sura, cand[i], false));
      if (!t || t === ctext) continue;
      var dup = false;
      for (var j = 0; j < out.length; j++) if (norm(ayahText(sura, out[j], false)) === t) { dup = true; break; }
      if (dup) continue;
      out.push(cand[i]);
    }
    if (out.length < count - 1) return null;
    return shuffle([correct].concat(out));
  }
  /* مراجعة بمعايير مخففة: «إيه الآية اللي بعدها» على نفس الآيات */
  function buildReviewLoose(list, count) {
    var qs = [], used = {}, want = count || 5;
    for (var k = 0; k < list.length && qs.length < want; k++) {
      var it = list[k], key = it.s + ':' + it.a;
      if (used[key]) continue;
      var stemS = it.s, stem, correct;
      if (it.a > 1) { stem = it.a - 1; correct = it.a; }
      else { if (it.s <= 1) continue; stemS = it.s - 1; stem = countOf(stemS); correct = 1; }
      if (correct > countOf(it.s)) continue;
      if (isBsmPart(stemS, stem) || isBsmPart(it.s, correct)) continue;
      var opts = numOptsLoose(correct, it.s, 3, [stemS === it.s ? stem : 0]);
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, stem: stem, stemS: stemS, correct: correct, opts: opts, answered: false });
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
    if (!ctx.qs.length) {
      ctx.revMsg = 'الآيات دي قصيرة مفيش عليها أسئلة — كمّل درس بكرة';
      screen = 'home'; render();
      return;
    }
    screen = 'test'; render();
  }

  function startReview(due, noDue) {
    stopAudio();
    ctx.revNoDue = !!noDue;
    var list = (due && due.length) ? due : null;
    if (!list) { try { list = revListToday(); } catch (e) { list = null; } }
    if (!list || !list.length) { try { list = dueList(); } catch (e2) { list = null; } }
    if (!list || !list.length) {
      ctx.revMsg = 'مفيش آيات محفوظة للمراجعة دلوقتي.';
      screen = 'home'; render();
      return false;
    }
    /* الآيات اللي بتغلط فيها بترجع أكتر: الأعلى في عدد الغلطات الأول */
    try {
      var stm = state();
      list = list.slice().sort(function (x, y) {
        var mx = (stm.items[x.s + ':' + x.a] || {}).miss || 0;
        var my = (stm.items[y.s + ':' + y.a] || {}).miss || 0;
        return my - mx;
      });
    } catch (e3) { /* ignore */ }
    due = list;
    ctx.mode = 'review';
    ctx.reveal = false; ctx.hideStem = false;
    ctx.revList = due;
    ctx.list = due;
    try {   /* نحفظ قائمة اليوم من أول المراجعة عشان «راجع تاني» تشتغل حتى لو خرج في النص */
      var stt = state(), dd = today();
      var lg = stt.log[dd] || {};
      lg.rvList = due.map(function (x) { return { s: x.s, a: x.a }; }).slice(0, 20);
      lg.rvNoDue = ctx.revNoDue ? 1 : 0;
      stt.log[dd] = lg; save();
    } catch (e) { /* ignore */ }
    var want = Math.min(due.length, 10);
    ctx.qs = buildReviewQuestions(want);
    if (ctx.qs.length < want) {                 /* نكمّل بالمعايير المخففة بدل ما نسكت */
      var extra = buildReviewLoose(due, want), have = {}, i;
      for (i = 0; i < ctx.qs.length; i++) have[ctx.qs[i].s + ':' + ctx.qs[i].stem] = 1;
      for (i = 0; i < extra.length && ctx.qs.length < want; i++) {
        var k2 = extra[i].s + ':' + extra[i].stem;
        if (have[k2]) continue;
        have[k2] = 1; ctx.qs.push(extra[i]);
      }
    }
    ctx.qi = 0; ctx.score = 0;
    try {                                     /* تغطية: كل آية مستحقة لها سؤال، ولو مفيش نقول كام من كام */
      var cov = {}, cN = 0;
      for (var ci = 0; ci < ctx.qs.length; ci++) { var ck = ctx.qs[ci].s + ':' + ctx.qs[ci].a; if (!cov[ck]) { cov[ck] = 1; cN++; } }
      var stl = state(), dl = today(), lg2 = stl.log[dl] || {};
      lg2.rvPart = { d: cN, t: due.length };
      stl.log[dl] = lg2; save();
    } catch (e) { /* ignore */ }
    if (!ctx.qs.length) {
      ctx.revMsg = 'الآيات دي قصيرة مفيش عليها أسئلة — كمّل درس بكرة';
      screen = 'home'; render();
      return;
    }
    ctx.revMsg = '';
    screen = 'test'; render();
    return true;
  }

  function renderTest() {
    setTitle(ctx.mode === 'review' ? 'مراجعة' : 'اختبار سريع');
    var q = ctx.qs[ctx.qi];
    if (!q) return finish();
    var stemS = q.stemS || q.s, stem = q.stem || q.a;
    /* في المراجعة: السؤال يبدأ من غير اختيارات — تسمّع الأول وبعدين تكشف */
    var recite = ctx.mode === 'review' && !ctx.reveal;
    var out = '<div class="hfz-stage"><div class="hfz-meta"><span>سؤال ' + ar(ctx.qi + 1) + ' من ' + ar(ctx.qs.length) + '</span><span>' + esc(suraName(q.s)) + '</span></div>' +
      (ctx.hideStem ? '<div class="hfz-hidestem"><p class="hfz-lab">الآية مخفية — سمّع من دماغك</p></div>'
        : '<div class="hfz-box"><p class="hfz-lab">الآية</p><div class="hfz-ayah">' + ayahHtml(stemS, stem) + '</div></div>') +
      '<p class="hfz-q">إيه الآية اللي بعدها؟</p>';
    if (recite) {
      out += '<button type="button" class="hfz-go" id="hfz-hide">سمّع من غير ما أشوف</button>' +
             '<button type="button" class="hfz-ghost" id="hfz-show">ورّيني الاختيارات</button>';
    } else {
      for (var i = 0; i < q.opts.length; i++) {
        var a = q.opts[i];
        out += '<button type="button" class="hfz-opt" data-a="' + a + '">' + esc(ayahText(q.s, a, false)) + '</button>';
      }
    }
    out += '<p class="hfz-fb" id="hfz-fb" hidden></p><button type="button" class="hfz-go" id="hfz-qnext" hidden>السؤال اللي بعده</button></div>';
    body.innerHTML = out;
    var hideBtn = body.querySelector('#hfz-hide');
    if (hideBtn) hideBtn.addEventListener('click', function () { ctx.hideStem = true; renderTest(); });
    var showBtn = body.querySelector('#hfz-show');
    if (showBtn) showBtn.addEventListener('click', function () { ctx.reveal = true; renderTest(); });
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
        /* الآية الصح تظهر كاملة في صندوق لوحده */
        if (!ok && !body.querySelector('.hfz-reveal')) {
          var rv = document.createElement('div');
          rv.className = 'hfz-reveal' + (ok ? ' ok' : ' bad');
          rv.innerHTML = '<p class="hfz-lab">الآية الصح</p>' +
            '<div class="hfz-ayah">' + ayahHtml(q.s, q.correct) + '</div>';
          fb.parentNode.insertBefore(rv, fb);
        }
        fb.hidden = false; nx.hidden = false;
        body.querySelectorAll('.hfz-opt').forEach(function (x) { x.disabled = true; });
        nx.textContent = ctx.qi + 1 < ctx.qs.length ? 'التالي' : 'شوف النتيجة';
      });
    });
    nx.addEventListener('click', function () {
      ctx.qi++; ctx.reveal = false; ctx.hideStem = false;
      if (ctx.qi < ctx.qs.length) render();
      else if (ctx.mode === 'review') finishReview();
      else finish();
    });
  }
  function shorten(t, n) { var L = n || 42; return t.length > L ? t.slice(0, L) + '…' : t; }

  function finishReview() {
    stopAudio();
    var st = state(), day = today();
    for (var i = 0; !ctx.revNoDue && i < ctx.qs.length; i++) {
      var q = ctx.qs[i], k = q.s + ':' + q.a, it = st.items[k];
      if (!it) continue;
      if (q.ok) {
        var box = Math.min((it.box || 1) + 1, 5);
        st.items[k] = { box: box, due: addDays(IVL[box - 1]), at: it.at || day, miss: it.miss || 0 };
      } else {
        st.items[k] = { box: 1, due: tomorrow(), at: it.at || day, miss: (it.miss || 0) + 1 };
      }
    }
    var prev = st.log[day] || {};
    st.log[day] = { s: prev.s || 0, from: prev.from || 0, to: prev.to || 0, score: prev.score || 0, total: prev.total || 0, done: !!prev.done, rv: ctx.qs.length, rvScore: ctx.score || 0,
      rvList: ctx.qs.map(function (q) { return { s: q.s, a: q.a }; }).slice(0, 20),
      rvPart: prev.rvPart || null, lsList: prev.lsList || null, rvNoDue: ctx.revNoDue ? 1 : 0 };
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
    var prevLog = st.log[day] || {};
    st.log[day] = {
      s: first.s, from: first.a, to: last.a, score: ctx.score || 0, total: total, done: true,
      rv: prevLog.rv || 0, rvScore: prevLog.rvScore || 0, rvList: prevLog.rvList || null,
      lsList: ctx.list.map(function (x) { return { s: x.s, a: x.a }; })   /* آيات درس النهارده للمراجعة نفس اليوم */
    };
    var a = last.a + 1, s = last.s;
    if (a > countOf(s)) { a = 1; s = s + 1; if (s > 114) { s = 114; a = countOf(114); } }
    st.cur = { s: s, a: a };
    save();
    screen = 'done';
    render();
  }


  /* ---------- اختبار إتمام الجزء (٥ مراحل) ---------- */
  /* كل الأسئلة بتتولّد من quran.js محليًا — مفيش سيرفر ولا API.
     التقدم في S.exam جوه hifz.v1 نفسه، فبيدخل مع النسخة الاحتياطية. */
  var EXN = 5, EXPASS = 70, EXJUZ = 30;
  /* خريطة صفحات مصحف المدينة (٦٠٤ صفحة) — صفحة:سورة:آية:عدد.
     متحقّق منها: مجموع الآيات ٦٢٣٦، مفيش فجوة ولا تكرار، جزء ٣٠ = ٥٨٢–٦٠٤. */
  var QPAGES = '1:1:1:7;2:2:1:5;3:2:6:11;4:2:17:8;5:2:25:5;6:2:30:8;7:2:38:11;8:2:49:9;9:2:58:4;10:2:62:8;11:2:70:7;12:2:77:7;13:2:84:5;14:2:89:5;15:2:94:8;16:2:102:4;17:2:106:7;18:2:113:7;19:2:120:7;20:2:127:8;21:2:135:7;22:2:142:4;23:2:146:8;24:2:154:10;25:2:164:6;26:2:170:7;27:2:177:5;28:2:182:5;29:2:187:4;30:2:191:6;31:2:197:6;32:2:203:8;33:2:211:5;34:2:216:4;35:2:220:5;36:2:225:6;37:2:231:3;38:2:234:4;39:2:238:8;40:2:246:3;41:2:249:4;42:2:253:4;43:2:257:3;44:2:260:5;45:2:265:5;46:2:270:5;47:2:275:7;48:2:282:1;49:2:283:4;50:3:1:9;51:3:10:6;52:3:16:7;53:3:23:7;54:3:30:8;55:3:38:8;56:3:46:7;57:3:53:9;58:3:62:9;59:3:71:7;60:3:78:6;61:3:84:8;62:3:92:9;63:3:101:8;64:3:109:7;65:3:116:6;66:3:122:11;67:3:133:8;68:3:141:8;69:3:149:5;70:3:154:4;71:3:158:8;72:3:166:8;73:3:174:7;74:3:181:6;75:3:187:8;76:3:195:6;77:4:1:6;78:4:7:5;79:4:12:3;80:4:15:5;81:4:20:4;82:4:24:3;83:4:27:7;84:4:34:4;85:4:38:7;86:4:45:7;87:4:52:8;88:4:60:6;89:4:66:9;90:4:75:5;91:4:80:7;92:4:87:5;93:4:92:3;94:4:95:7;95:4:102:4;96:4:106:8;97:4:114:8;98:4:122:6;99:4:128:7;100:4:135:6;101:4:141:7;102:4:148:7;103:4:155:8;104:4:163:8;105:4:171:5;106:4:176:3;107:5:3:3;108:5:6:4;109:5:10:4;110:5:14:4;111:5:18:6;112:5:24:8;113:5:32:5;114:5:37:5;115:5:42:4;116:5:46:5;117:5:51:7;118:5:58:7;119:5:65:6;120:5:71:6;121:5:77:6;122:5:83:7;123:5:90:6;124:5:96:8;125:5:104:5;126:5:109:5;127:5:114:7;128:6:1:8;129:6:9:10;130:6:19:9;131:6:28:8;132:6:36:9;133:6:45:8;134:6:53:7;135:6:60:9;136:6:69:5;137:6:74:8;138:6:82:9;139:6:91:4;140:6:95:7;141:6:102:9;142:6:111:8;143:6:119:6;144:6:125:7;145:6:132:6;146:6:138:5;147:6:143:4;148:6:147:5;149:6:152:6;150:6:158:8;151:7:1:11;152:7:12:11;153:7:23:8;154:7:31:7;155:7:38:6;156:7:44:8;157:7:52:6;158:7:58:10;159:7:68:6;160:7:74:8;161:7:82:6;162:7:88:8;163:7:96:9;164:7:105:16;165:7:121:10;166:7:131:7;167:7:138:6;168:7:144:6;169:7:150:6;170:7:156:4;171:7:160:4;172:7:164:7;173:7:171:8;174:7:179:9;175:7:188:8;176:7:196:11;177:8:1:8;178:8:9:8;179:8:17:9;180:8:26:8;181:8:34:7;182:8:41:5;183:8:46:7;184:8:53:9;185:8:62:8;186:8:70:6;187:9:1:6;188:9:7:7;189:9:14:7;190:9:21:6;191:9:27:5;192:9:32:5;193:9:37:4;194:9:41:7;195:9:48:7;196:9:55:7;197:9:62:7;198:9:69:4;199:9:73:7;200:9:80:7;201:9:87:7;202:9:94:6;203:9:100:7;204:9:107:5;205:9:112:6;206:9:118:5;207:9:123:7;208:10:1:6;209:10:7:8;210:10:15:6;211:10:21:5;212:10:26:8;213:10:34:9;214:10:43:11;215:10:54:8;216:10:62:9;217:10:71:8;218:10:79:10;219:10:89:9;220:10:98:9;221:10:107:8;222:11:6:7;223:11:13:7;224:11:20:9;225:11:29:9;226:11:38:8;227:11:46:8;228:11:54:9;229:11:63:9;230:11:72:10;231:11:82:7;232:11:89:9;233:11:98:11;234:11:109:9;235:11:118:10;236:12:5:10;237:12:15:8;238:12:23:8;239:12:31:7;240:12:38:6;241:12:44:9;242:12:53:11;243:12:64:6;244:12:70:9;245:12:79:8;246:12:87:9;247:12:96:8;248:12:104:8;249:13:1:5;250:13:6:8;251:13:14:5;252:13:19:10;253:13:29:6;254:13:35:8;255:13:43:6;256:14:6:5;257:14:11:8;258:14:19:6;259:14:25:9;260:14:34:9;261:14:43:10;262:15:1:15;263:15:16:16;264:15:32:20;265:15:52:19;266:15:71:20;267:15:91:15;268:16:7:8;269:16:15:12;270:16:27:8;271:16:35:8;272:16:43:12;273:16:55:10;274:16:65:8;275:16:73:7;276:16:80:8;277:16:88:6;278:16:94:9;279:16:103:8;280:16:111:8;281:16:119:10;282:17:1:7;283:17:8:10;284:17:18:10;285:17:28:11;286:17:39:11;287:17:50:9;288:17:59:8;289:17:67:9;290:17:76:11;291:17:87:10;292:17:97:8;293:17:105:11;294:18:5:11;295:18:16:5;296:18:21:7;297:18:28:7;298:18:35:11;299:18:46:8;300:18:54:8;301:18:62:13;302:18:75:9;303:18:84:14;304:18:98:13;305:19:1:11;306:19:12:14;307:19:26:13;308:19:39:13;309:19:52:13;310:19:65:12;311:19:77:19;312:19:96:15;313:20:13:25;314:20:38:14;315:20:52:13;316:20:65:12;317:20:77:11;318:20:88:11;319:20:99:15;320:20:114:12;321:20:126:10;322:21:1:10;323:21:11:14;324:21:25:11;325:21:36:9;326:21:45:13;327:21:58:15;328:21:73:9;329:21:82:9;330:21:91:11;331:21:102:11;332:22:1:5;333:22:6:10;334:22:16:8;335:22:24:7;336:22:31:8;337:22:39:8;338:22:47:9;339:22:56:9;340:22:65:8;341:22:73:6;342:23:1:17;343:23:18:10;344:23:28:15;345:23:43:17;346:23:60:15;347:23:75:15;348:23:90:15;349:23:105:14;350:24:1:10;351:24:11:10;352:24:21:7;353:24:28:4;354:24:32:5;355:24:37:7;356:24:44:10;357:24:54:5;358:24:59:3;359:24:62:5;360:25:3:9;361:25:12:9;362:25:21:12;363:25:33:11;364:25:44:12;365:25:56:12;366:25:68:10;367:26:1:19;368:26:20:20;369:26:40:21;370:26:61:23;371:26:84:28;372:26:112:25;373:26:137:23;374:26:160:24;375:26:184:23;376:26:207:21;377:27:1:13;378:27:14:9;379:27:23:13;380:27:36:9;381:27:45:11;382:27:56:8;383:27:64:13;384:27:77:12;385:27:89:10;386:28:6:8;387:28:14:8;388:28:22:7;389:28:29:7;390:28:36:8;391:28:44:7;392:28:51:9;393:28:60:11;394:28:71:7;395:28:78:7;396:28:85:10;397:29:7:8;398:29:15:9;399:29:24:7;400:29:31:8;401:29:39:7;402:29:46:7;403:29:53:11;404:29:64:11;405:30:6:10;406:30:16:9;407:30:25:8;408:30:33:9;409:30:42:9;410:30:51:10;411:31:1:11;412:31:12:8;413:31:20:9;414:31:29:6;415:32:1:11;416:32:12:9;417:32:21:10;418:33:1:6;419:33:7:9;420:33:16:7;421:33:23:8;422:33:31:5;423:33:36:8;424:33:44:7;425:33:51:4;426:33:55:8;427:33:63:11;428:34:1:7;429:34:8:7;430:34:15:8;431:34:23:9;432:34:32:8;433:34:40:9;434:34:49:9;435:35:4:8;436:35:12:7;437:35:19:12;438:35:31:8;439:35:39:6;440:35:45:13;441:36:13:15;442:36:28:13;443:36:41:14;444:36:55:16;445:36:71:13;446:37:1:24;447:37:25:27;448:37:52:25;449:37:77:26;450:37:103:24;451:37:127:27;452:37:154:29;453:38:1:16;454:38:17:10;455:38:27:16;456:38:43:19;457:38:62:22;458:38:84:10;459:39:6:5;460:39:11:11;461:39:22:10;462:39:32:9;463:39:41:7;464:39:48:9;465:39:57:11;466:39:68:7;467:39:75:8;468:40:8:9;469:40:17:9;470:40:26:8;471:40:34:7;472:40:41:9;473:40:50:9;474:40:59:8;475:40:67:11;476:40:78:8;477:41:1:11;478:41:12:9;479:41:21:9;480:41:30:9;481:41:39:8;482:41:47:8;483:42:1:10;484:42:11:5;485:42:16:7;486:42:23:9;487:42:32:13;488:42:45:7;489:42:52:12;490:43:11:12;491:43:23:11;492:43:34:14;493:43:48:13;494:43:61:13;495:43:74:16;496:44:1:18;497:44:19:21;498:44:40:20;499:45:1:13;500:45:14:9;501:45:23:10;502:45:33:10;503:46:6:9;504:46:15:6;505:46:21:8;506:46:29:7;507:47:1:11;508:47:12:8;509:47:20:10;510:47:30:9;511:48:1:9;512:48:10:6;513:48:16:8;514:48:24:5;515:48:29:5;516:49:5:7;517:49:12:7;518:50:1:15;519:50:16:20;520:50:36:16;521:51:7:24;522:51:31:21;523:51:52:23;524:52:15:17;525:52:32:18;526:53:1:26;527:53:27:18;528:53:45:24;529:54:7:21;530:54:28:22;531:54:50:22;532:55:17:24;533:55:41:27;534:55:68:27;535:56:17:34;536:56:51:26;537:56:77:23;538:57:4:8;539:57:12:7;540:57:19:6;541:57:25:5;542:58:1:6;543:58:7:5;544:58:12:10;545:58:22:4;546:59:4:6;547:59:10:7;548:59:17:8;549:60:1:5;550:60:6:6;551:60:12:7;552:61:6:9;553:62:1:8;554:62:9:7;555:63:5:7;556:64:1:9;557:64:10:9;558:65:1:5;559:65:6:7;560:66:1:7;561:66:8:5;562:67:1:12;563:67:13:14;564:67:27:19;565:68:16:27;566:68:43:18;567:69:9:26;568:69:35:28;569:70:11:29;570:70:40:15;571:71:11:18;572:72:1:13;573:72:14:15;574:73:1:19;575:73:20:18;576:74:18:30;577:74:48:28;578:75:20:26;579:76:6:20;580:76:26:25;581:77:20:31;582:78:1:30;583:78:31:25;584:79:16:31;585:80:1:42;586:81:1:29;587:82:1:25;588:83:7:28;589:83:35:27;590:85:1:22;591:86:1:32;592:87:16:30;593:89:1:23;594:89:24:27;595:91:1:29;596:92:15:26;597:95:1:27;598:97:1:12;599:98:8:18;600:100:10:21;601:103:1:17;602:106:1:14;603:109:1:14;604:112:1:15';
  var EXP = [], exPoolC = null, exJuz = EXJUZ;
  (function () {
    QPAGES.split(';').forEach(function (x) { var p = x.split(':'); EXP.push({ p: +p[0], s: +p[1], a: +p[2], c: +p[3] }); });
    EXP.sort(function (a, b) { return a.p - b.p; });
  })();
  function exPool() {
    if (exPoolC && exPoolC.j === exJuz) return exPoolC.list;
    var st = Q.j[exJuz - 1], en = (exJuz < 30) ? Q.j[exJuz] : null;
    var out = [];
    for (var s = st[0]; s <= 114; s++) {
      if (en && s > en[0]) break;
      var from = (s === st[0]) ? st[1] : 1;
      var to = (en && s === en[0]) ? en[1] - 1 : countOf(s);
      for (var a = from; a <= to; a++) out.push({ s: s, a: a });
    }
    exPoolC = { j: exJuz, list: out };
    return out;
  }
  /* حالة كل جزء لوحده: S.exam[رقم الجزء] = { st: {...}, wrong: [] }
     وترحيل تلقائي من الشكل القديم (جزء عمّ بس) عشان تقدّم الناس ما يضيعش. */
  function exStore() {
    var st = state();
    if (!st.exam || typeof st.exam !== 'object') st.exam = {};
    var e = st.exam;
    if (e.st && typeof e.st === 'object') {
      var legacy = { st: e.st, wrong: Array.isArray(e.wrong) ? e.wrong : [] };
      st.exam = {}; st.exam[EXJUZ] = legacy; e = st.exam;
    }
    return e;
  }
  function exJuzNow() {
    var st = state(), j = st.exj;
    /* لو المستخدم اختار جزء بنفسه، اختياره يفضل — مفيش رجوع تلقائي */
    if (st.exjSet) {
      exJuz = (j >= 1 && j <= 30) ? (j | 0) : 1;
      return exJuz;
    }
    /* غير كده: الافتراضي = الجزء اللي فيه موضع الحفظ الحالي */
    if (st.cur && st.cur.s >= 1 && st.cur.s <= 114 && st.items && Object.keys(st.items).length) {
      var cj = juzOf(st.cur.s, Math.max(1, st.cur.a | 0));
      if (cj >= 1 && cj <= 30) { exJuz = cj; return exJuz; }
    }
    exJuz = 1;                                /* الافتراضي جزء ١، مش عمّ */
    return exJuz;
  }
  function exSetJuz(j) {
    j = Math.max(1, Math.min(30, j | 0));
    state().exj = j; state().exjSet = true; exJuz = j; exPoolC = null; save();
    return j;
  }
  function exStateFor(j) {
    var all = exStore();
    var e = all[j];
    if (!e || typeof e !== 'object') e = all[j] = {};
    if (!e.st || typeof e.st !== 'object') e.st = {};
    if (!e.wrong || !Array.isArray(e.wrong)) e.wrong = [];
    for (var i = 1; i <= EXN; i++) {
      var o = e.st[i];
      if (!o || typeof o !== 'object') e.st[i] = { best: 0, pass: false, at: '' };
      else { e.st[i] = { best: o.best | 0, pass: !!o.pass, at: o.at || '' }; }
    }
    return e;
  }
  function exState() { return exStateFor(exJuz); }
  /* حفظ الجزء كامل = كل آياته في items */
  function juzHave(j) {
    var all = juzAyatList(j), st = state(), n = 0;
    for (var i = 0; i < all.length; i++) if (st.items[all[i].s + ':' + all[i].a]) n++;
    return n;
  }
  function juzLeft(j) { return juzAyatList(j).length - juzHave(j); }
  function juzAllMem(j) { return juzLeft(j) === 0; }
  /* المرحلة بتتعدى بمجرد إتمامها (أي درجة)، والشهادة = حفظ الجزء كامل + الخمس مراحل + مجموع ٧٠٪ */
  function exDoneAt(e, i) { var o = e && e.st && e.st[i]; return !!(o && (o.pass || (o.best | 0) >= EXPASS)); }
  function exSumFor(j) {
    var e = exStore()[j];
    if (!e || !e.st) return 0;
    var t = 0;
    for (var i = 1; i <= EXN; i++) t += (e.st[i] && e.st[i].best) | 0;
    return t;
  }
  function exSum() { return exSumFor(exJuz); }
  function exPassedFor(j) {
    var e = exStore()[j];
    if (!e || !e.st) return false;
    if (!juzAllMem(j)) return false;                       /* لازم الجزء كامل */
    for (var i = 1; i <= EXN; i++) { if (!exDoneAt(e, i)) return false; }
    return exSumFor(j) >= EXPASS * EXN;
  }
  function exPassed(j) { return exPassedFor(j || exJuz); }
  function exOpen(i) { if (i === 1) return true; return exDoneAt(exState(), i - 1); }
  function exNext() { var e = exState(); for (var i = 1; i <= EXN; i++) if (!exDoneAt(e, i)) return i; return 0; }
  function exPassedCount() {
    var e = exState(), n = 0;
    for (var i = 1; i <= EXN; i++) if (exDoneAt(e, i)) n++;
    return n;
  }
  /* كارت الشهادة: سطر أساسي بيقول الناقص، وتحته سطر صغير بالتفصيل */
  function certHintHtml() {
    var base, small;
    if (!juzAllMem(exJuz)) {
      base = 'فاضل ' + ar(juzLeft(exJuz)) + ' آية في الجزء';
      small = 'الشهادة بعد حفظ الجزء كامل وإتمام المراحل الخمسة بمجموع ' + pct(70) + ' على الأقل.';
    } else if (exPassedCount() < EXN) {
      var left = EXN - exPassedCount();
      base = (left === 1) ? 'فاضل مرحلة واحدة على شهادتك' : 'فاضل ' + ar(left) + ' مراحل على شهادتك';
      small = 'بمجموع ' + pct(70) + ' على الأقل في الخمس مراحل';
    } else if (exSum() < EXPASS * EXN) {
      base = 'مجموعك ' + pct(Math.round(exSum() / EXN));
      small = 'محتاج ' + pct(70) + ' على الأقل';
    } else {
      base = 'شهادتك جاهزة — ألف مبروك، افتح';
      small = '';
    }
    return '<span class="hfz-cbase">' + base + '</span>' + (small ? '<span class="hfz-csmall">' + small + '</span>' : '');
  }
  function certHintText() { return certHintHtml().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function certSumText() { return 'مجموعك ' + pct(Math.round(exSum() / EXN)) + ' — محتاج ' + pct(70); }
  function exSave(i, score) {
    var e = exState(), o = e.st[i];
    if (score > o.best) o.best = score;
    o.pass = true; o.at = today();   /* الإتمام بيفتح اللي بعده، والدرجة بترفع المجموع */
    save();
  }
  function exTitle(i) {
    return ['', 'كمّل الآية', 'رتّب الآيات', 'أوائل الآيات', 'المتشابهات', 'اختبار كامل'][i] || '';
  }
  function exHint(i) {
    return ['', 'اكتب باقي الآية', 'رتّبهم بالترتيب الصح', 'اختار الآية اللي بعدها', 'الآية دي من أنهي سورة؟', 'سمّع الصفحة كلها وقيّم نفسك'][i] || '';
  }

  /* تشكيل وعلامات الترقيم مش بتتحسب — والمقارنة بتسامح في الهمزات والألف */
  var EXDIA = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08F0-\u08FF]/g;
  function norm(t) {
    return String(t || '').replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(EXDIA, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev = [], cur = [];
    if (!m) return n; if (!n) return m;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur.slice();
    }
    return prev[n];
  }
  /* كل كلمة لازم تكون موجودة وبالترتيب. المسموح بس: اختلاف التشكيل والهمزات
     (بيعملهم norm)، و«ف/و» في أول الكلمة. أي كلمة ناقصة أو زايدة أو مقلوبة = غلط. */
  function exWordOk(x, y) {
    if (x === y) return true;
    var sx = x.replace(/^[فو]/, ''), sy = y.replace(/^[فو]/, '');
    return !!(sx && sx === sy);
  }
  function exTypedOk(typed, want) {
    var A = norm(typed).split(' ').filter(Boolean), B = norm(want).split(' ').filter(Boolean);
    if (!A.length || !B.length) return false;
    if (A.length !== B.length) return false;
    for (var i = 0; i < A.length; i++) { if (!exWordOk(A[i], B[i])) return false; }
    return true;
  }
  function exWords(s, a) { return String(ayahText(s, a, false)).split(/\s+/).filter(Boolean); }
  function exHead(s, a, k) { var w = exWords(s, a); return w.slice(0, k).join(' '); }
  function exTail(s, a, k) { var w = exWords(s, a); return w.slice(k).join(' '); }
  /* ---------- ضوابط توليد الأسئلة ---------- */
  /* البسملة مش آية مستقلة: مش بتتحسب ومش بتستخدم كسؤال ولا كخيار.
     والآية القصيرة جدًا (كلمة أو كلمتين) مش صالحة كخيار لأنها تبان مقطوعة. */
  var BSMN = null;
  function bsmNorm() { if (BSMN === null) BSMN = norm(Q.b || ''); return BSMN; }
  function isBsmAyah(s, a) { return norm(ayahText(s, a, false)) === bsmNorm(); }
  /* أي آية نصها هو البسملة أو جزء منها (زي «الرحمن الرحيم») ممنوعة تمامًا:
     لا سؤال ولا خيار ولا جزء من بنك التوليد. */
  function isBsmPart(s, a) {
    var t = norm(ayahText(s, a, false)), b = bsmNorm();
    if (!t) return true;
    if (!b) return false;
    if (t === b) return true;
    /* مقارنة على كلمات كاملة — عشان «حم» ما تتشالش مع جزء من البسملة */
    var tw = t.split(' '), bw = b.split(' '), i, j, found;
    if (tw.length > bw.length) return false;
    for (i = 0; i + tw.length <= bw.length; i++) {
      found = true;
      for (j = 0; j < tw.length; j++) { if (bw[i + j] !== tw[j]) { found = false; break; } }
      if (found) return true;
    }
    return false;
  }
  function usableAyah(s, a, minW) {
    var t = ayahText(s, a, false);
    if (!t) return false;
    if (isBsmPart(s, a)) return false;
    if (exWords(s, a).length < (minW || 3)) return false;
    return true;
  }
  /* خيارين قريبين في المعنى أو واحد جوه التاني = خيارين غلط */
  function nearText(x, y) {
    var nx = norm(x), ny = norm(y);
    if (!nx || !ny) return true;
    if (nx === ny) return true;
    var A = nx.split(' ').filter(Boolean), B = ny.split(' ').filter(Boolean);
    if (A.length > 1 && B.length > 1 && A[0] === B[0] && A[1] === B[1]) return true;
    if (nx.indexOf(ny) >= 0 || ny.indexOf(nx) >= 0) return true;
    return exJac(A, B) >= 0.7;
  }
  /* اختيارات من نفس السورة برقم الآية — الخيار الصح مش هو نص السؤال */
  function numOpts(correct, sura, count, ban) {
    var n = countOf(sura), seen = {}, out = [], ctext = ayahText(sura, correct, false);
    seen[correct] = 1;
    (ban || []).forEach(function (x) { seen[x] = 1; });
    var cand = [];
    for (var v = 1; v <= n; v++) if (!seen[v]) cand.push(v);
    cand = shuffle(cand);
    for (var i = 0; i < cand.length && out.length < count - 1; i++) {
      var v2 = cand[i];
      if (!usableAyah(sura, v2, 2)) continue;
      var t = ayahText(sura, v2, false);
      if (nearText(t, ctext)) continue;
      var dup = false;
      for (var j = 0; j < out.length; j++) { if (nearText(t, ayahText(sura, out[j], false))) { dup = true; break; } }
      if (dup) continue;
      out.push(v2);
    }
    if (out.length < count - 1) return null;
    return shuffle([correct].concat(out));
  }
  /* اختيارات من أي سورة — بترجع كائنات {s,a} */
  function pickOpts(correct, pool, count, banKeys) {
    var seen = {}, out = [];
    seen[correct.s + ':' + correct.a] = 1;
    (banKeys || []).forEach(function (k) { seen[k] = 1; });
    var ctext = ayahText(correct.s, correct.a, false);
    var cand = shuffle(pool.slice());
    for (var t = 0; t < cand.length && out.length < count - 1; t++) {
      var c = cand[t];
      if (!c) continue;
      var k2 = c.s + ':' + c.a;
      if (seen[k2]) continue;
      if (!usableAyah(c.s, c.a, 2)) continue;
      var ct = ayahText(c.s, c.a, false);
      if (nearText(ct, ctext)) continue;
      var dup = false;
      for (var j = 0; j < out.length; j++) { if (nearText(ct, ayahText(out[j].s, out[j].a, false))) { dup = true; break; } }
      if (dup) continue;
      seen[k2] = 1; out.push(c);
    }
    if (out.length < count - 1) return null;
    return shuffle([correct].concat(out));
  }
  function exPick(arr, n, used) {
    var out = [], pool = arr.slice(), k = 0;
    while (out.length < n && k < 400) {
      k++;
      var it = pool[Math.floor(Math.random() * pool.length)];
      if (!it) break;
      var key = it.s + ':' + it.a;
      if (used[key]) continue;
      used[key] = 1; out.push(it);
    }
    return out;
  }

  /* ---------- مولّدات الأسئلة ---------- */
  function exVerdict(ok) {
    return '<p class="hfz-fb' + (ok ? '' : ' bad') + '">' + (ok ? 'صح' : 'للأسف غلط') + '</p>';
  }
  function exGen1() {
    var used = {}, qs = [];
    var list = exPick(exPool().filter(function (x) { return usableAyah(x.s, x.a, 5); }), EXN, used);
    list.forEach(function (it) {
      var w = exWords(it.s, it.a), k = 2;   /* أول كلمتين كاملتين */
      qs.push({ s: it.s, a: it.a, head: exHead(it.s, it.a, k), tail: exTail(it.s, it.a, k), typed: '', ok: false, done: false });
    });
    return qs;
  }
  function exGen2() {
    var used = {}, qs = [], an = juzAnchors(exJuz);
    /* خمس آيات ورا بعض كلها جوه الجزء — مفيش آية من جزء تاني */
    var starts = exPool().filter(function (x) {
      if (x.a + 4 > countOf(x.s)) return false;
      for (var i = 0; i < 5; i++) if (!inJuz(x.s, x.a + i, an)) return false;
      var seen = {};                       /* مفيش آيتين بنفس النص في نفس السؤال */
      for (var j = 0; j < 5; j++) {
        var t = norm(ayahText(x.s, x.a + j, false));
        if (seen[t]) return false;
        seen[t] = 1;
      }
      return true;
    });
    exPick(starts, EXN * 3, used).slice(0, EXN).forEach(function (st) {
      var items = [];
      for (var i = 0; i < 5; i++) items.push({ s: st.s, a: st.a + i, i: i });
      qs.push({ s: st.s, a: st.a, order: shuffle(items.slice()), done: false, right: 0 });
    });
    return qs;
  }
  function exGen3() {
    var used = {}, qs = [], an = juzAnchors(exJuz);
    var list = exPick(exPool().filter(function (x) {
      return x.a + 1 <= countOf(x.s) && inJuz(x.s, x.a + 1, an) && usableAyah(x.s, x.a, 2);
    }), EXN * 4, used);
    list.forEach(function (it) {
      if (qs.length >= EXN) return;
      var right = { s: it.s, a: it.a + 1 };
      if (!usableAyah(right.s, right.a, 2)) return;
      var opts = pickOpts(right, exPool(), 3, [it.s + ':' + it.a]);
      if (!opts) return;
      qs.push({ s: it.s, a: it.a, right: right, opts: opts, pick: 0, done: false, ok: false });
    });
    return qs;
  }
  function exJac(a, b) {
    var A = {}, i, n = 0, u = 0;
    for (i = 0; i < a.length; i++) A[a[i]] = 1;
    for (i = 0; i < b.length; i++) if (A[b[i]]) { n++; A[b[i]] = 0; }
    for (var k in A) if (A[k]) u++;
    return (n + u) ? n / (n + u) : 0;
  }
  /* المتشابهات: آية ليها توأم في سورة تانية جوه الجزء (نفس أول كلمتين أو تشابه لفظي عالي)،
     والاختيارات كلها سور فيها التوأم ده — عشان اللبس يبقى حقيقي. */
  var exTwinC = null;
  /* فهرس فواتح الآيات على مستوى المصحف كله: أول كلمتين ← السور.
     بندوّر على التوأم في كل المصحف مش في الجزء بس، لأن أجزاء كتير فيها
     سورة واحدة ومكانش بيتولّد لها ولا سؤال. */
  var exTwinI = null;
  function exOpenIndex() {
    if (exTwinI) return exTwinI;
    var idx = {}, idx1 = {}, s, a, w, k, k1;
    for (s = 1; s <= 114; s++) {
      var n = countOf(s);
      for (a = 1; a <= n; a++) {
        if (!usableAyah(s, a, 3)) continue;
        w = norm(ayahText(s, a, false)).split(' ').filter(Boolean);
        if (w.length < 3) continue;
        k = w[0] + ' ' + w[1]; k1 = w[0];
        if (!idx[k]) idx[k] = [];
        if (idx[k].indexOf(s) < 0) idx[k].push(s);
        if (!idx1[k1]) idx1[k1] = [];
        if (idx1[k1].indexOf(s) < 0) idx1[k1].push(s);
      }
    }
    exTwinI = { two: idx, one: idx1 };
    return exTwinI;
  }
  /* سور بديلة للسؤال: توأم بنفس الفتحة الأول، وبعدين نفس أول كلمة، وبعدين سور الجزء، وبعدين أي سورة */
  function suraDistractors(it, need) {
    var IX = exOpenIndex(), w = norm(ayahText(it.s, it.a, false)).split(' ').filter(Boolean);
    var out = [];
    function add(arr) {
      (arr || []).forEach(function (x) { if (x !== it.s && out.indexOf(x) < 0) out.push(x); });
    }
    if (w.length >= 2) add(IX.two[w[0] + ' ' + w[1]]);
    if (out.length < need && w.length) add(IX.one[w[0]]);
    if (out.length < need) {
      var near = [];
      exPool().forEach(function (x) { if (near.indexOf(x.s) < 0) near.push(x.s); });
      add(shuffle(near));
    }
    if (out.length < need) {
      var all = [];
      for (var s = 1; s <= 114; s++) if (s !== it.s) all.push(s);
      add(shuffle(all));
    }
    return shuffle(out).slice(0, need);
  }
  var exDupC = null;
  /* نصوص الآيات المتطابقة في أكتر من سورة — مش صالحة لسؤال «دي من أنهي سورة» */
  function exDupTexts() {
    if (exDupC) return exDupC;
    var seen = {}, dup = {}, s, a, t;
    for (s = 1; s <= 114; s++) {
      var n = countOf(s);
      for (a = 1; a <= n; a++) {
        t = norm(ayahText(s, a, false));
        if (!t) continue;
        if (seen[t]) dup[t] = 1; else seen[t] = 1;
      }
    }
    exDupC = dup;
    return dup;
  }
  function exGen4() {
    var DUPS = exDupTexts();
    var pool = shuffle(exPool().filter(function (x) {
      return usableAyah(x.s, x.a, 3) && !DUPS[norm(ayahText(x.s, x.a, false))];
    }));
    var qs = [], used = {};
    for (var i = 0; i < pool.length && qs.length < EXN; i++) {
      var it = pool[i], key = it.s + ':' + it.a;
      if (used[key]) continue;
      var tw = suraDistractors(it, 3);
      if (tw.length < 3) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, right: it.s, opts: shuffle([it.s].concat(tw)), pick: 0, done: false, ok: false });
    }
    return qs;
  }
  /* نطاق آيات الجزء من مراسي QURAN.j — مصدر واحد للحقيقة، مفيش جداول صفحات بالإيد */
  function juzAnchors(j) {
    return { st: Q.j[j - 1], en: (j < 30) ? Q.j[j] : null };
  }
  function inJuz(s, a, an) {
    if (s < an.st[0] || (s === an.st[0] && a < an.st[1])) return false;
    if (an.en && (s > an.en[0] || (s === an.en[0] && a >= an.en[1]))) return false;
    return true;
  }
  /* آيات الصفحة مقصوصة على نطاق الجزء */
  function exPageRows(pg, an) {
    var rows = [], s = pg.s, a = pg.a, left = pg.c;
    while (left > 0 && s <= 114) {
      if (inJuz(s, a, an)) rows.push({ s: s, a: a, ok: null, pg: pg.p });
      left--; a++;
      if (a > countOf(s)) { s++; a = 1; }
    }
    return rows;
  }
  function exGen5() {
    var an = juzAnchors(exJuz);
    var list = EXP.filter(function (pg) { return exPageRows(pg, an).length > 0; });
    var want = Math.min(3, list.length), picked = [], used = {}, guard = 0;
    while (picked.length < want && guard < 400) {
      guard++;
      var pg = list[Math.floor(Math.random() * list.length)];
      if (!pg || used[pg.p]) continue;
      used[pg.p] = 1; picked.push(pg);
    }
    picked.sort(function (a, b) { return a.p - b.p; });
    var rows = [], prevS = 0;
    picked.forEach(function (pg) {
      var pr = exPageRows(pg, an);
      pr.forEach(function (r, i) {
        r.head = r.s !== prevS;
        prevS = r.s;
        r.pgFirst = (i === 0);
        if (i === pr.length - 1) r.pgLast = true;
        rows.push(r);
      });
    });
    return { pages: picked, rows: rows, done: false };
  }

  /* ---------- شاشة الاختبار ---------- */
  /* ---------- آيات الجزء: مقسومة بالسور مع حالة كل آية ---------- */
  function juzAyatList(j) {
    var st = Q.j[j - 1], en = (j < 30) ? Q.j[j] : null, out = [], s, a, f, t;
    for (s = st[0]; s <= 114; s++) {
      if (en && s > en[0]) break;
      f = (s === st[0]) ? st[1] : 1;
      t = (en && s === en[0]) ? en[1] - 1 : countOf(s);
      for (a = f; a <= t; a++) out.push({ s: s, a: a });
    }
    return out;
  }
  function shortAyah(s, a) {
    var w = String(ayahText(s, a, false)).split(/\s+/).filter(Boolean);
    return w.slice(0, 6).join(' ') + (w.length > 6 ? ' …' : '');
  }
  function memorizedIn(pred) {
    var st = state(), out = [];
    Object.keys(st.items).forEach(function (k) {
      var p = k.split(':'), s = +p[0], a = +p[1];
      if (!(s >= 1 && a >= 1)) return;
      if (pred(s, a)) out.push({ s: s, a: a });
    });
    out.sort(function (x, y) { return (x.s - y.s) || (x.a - y.a); });
    return out;
  }
  function renderJuzAyat() {
    var j = exJuzNow() || exJuz, st = state(), day = today();
    var all = juzAyatList(j), bySura = [], i, k, rec, curSura = 0, group = null;
    for (i = 0; i < all.length; i++) {
      if (all[i].s !== curSura) { curSura = all[i].s; group = { s: curSura, list: [] }; bySura.push(group); }
      group.list.push(all[i]);
    }
    var haveAll = 0, fullSuras = 0, html = [];
    for (var g = 0; g < bySura.length; g++) {
      var su = bySura[g], have = 0, rows = [];
      for (i = 0; i < su.list.length; i++) {
        var it = su.list[i]; k = it.s + ':' + it.a; rec = st.items[k];
        var cls = 'new', mark = 'لسه';
        if (rec) {
          have++; haveAll++;
          if (rec.due && rec.due <= day) { cls = 'due'; mark = 'مراجعة'; }
          else { cls = 'ok'; mark = 'تم الحفظ'; }
        }
        rows.push('<button type="button" class="hfz-ayrow ' + cls + '" data-s="' + it.s + '" data-a="' + it.a + '">' +
          '<span class="hfz-aynum">' + ar(it.a) + '</span>' +
          '<span class="hfz-aytxt">' + esc(shortAyah(it.s, it.a)) + '</span>' +
          '<span class="hfz-ayst">' + mark + '</span></button>');
      }
      if (have === su.list.length && su.list.length) fullSuras++;
      var pctW = Math.round(have * 100 / su.list.length);
      html.push('<div class="hfz-sugroup">' +
        '<div class="hfz-suhead"><b>سورة ' + esc(suraName(su.s)) + '</b>' +
        (have ? '<button type="button" class="hfz-surev" data-s="' + su.s + '">راجع</button>' : '') + '</div>' +
        '<p class="hfz-susub">اتحفظ منها <b>' + ar(have) + '</b> من ' + ar(su.list.length) + ' آية</p>' +
        '<div class="hfz-subar"><i style="width:' + pctW + '%"></i></div>' +
        rows.join('') + '</div>');
    }
    setTitle('آيات الجزء');
    body.innerHTML = '<button type="button" class="hfz-back2" id="hfz-jaback">رجوع</button>' +
      '<div class="hfz-aysum">' +
        '<p class="hfz-aysum1">حفظت <span class="hfz-cnt">' + ar(haveAll) + '</span> آية من <span class="hfz-cnt">' + ar(all.length) + '</span></p>' +
        '<p class="hfz-aysum2">سور كاملة: <span class="hfz-cnt">' + ar(fullSuras) + '</span> من <span class="hfz-cnt">' + ar(bySura.length) + '</span></p>' +
      '</div>' +
      (haveAll ? '<button type="button" class="hfz-go hfz-revjuz" id="hfz-revjuz">راجع آيات الجزء المحفوظة</button>' : '') +
      html.join('');
    body.querySelector('#hfz-jaback').addEventListener('click', function () { screen = 'home'; render(); });
    var rj = body.querySelector('#hfz-revjuz');
    if (rj) rj.addEventListener('click', function () {
      startReview(memorizedIn(function (s, a) { return juzOf(s, a) === j; }));
    });
    body.addEventListener('click', function (e) {
      var rb = e.target.closest('.hfz-surev');
      if (rb) { startReview(memorizedIn(function (s) { return s === +rb.dataset.s; })); return; }
      var b = e.target.closest('.hfz-ayrow');
      if (!b) return;
      var s2 = +b.dataset.s, a2 = +b.dataset.a, n = state().daily, arr = [], c = 0, an = juzAnchors(j);
      while (c < n && s2 <= 114) {
        if (!inJuz(s2, a2, an)) break;
        arr.push({ s: s2, a: a2 }); c++; a2++;
        if (a2 > countOf(s2)) { s2++; a2 = 1; }
      }
      if (!arr.length) return;
      stopAudio(); ctx.list = arr; ctx.i = 0; ctx.rep = 0; screen = 'lesson'; render();
    });
  }
  /* أول سورة في الجزء */
  function juzFirstSura(j) { return suraName(Q.j[j - 1][0]); }
  function renderPickJuz() {
    exJuzNow();
    var curJ = juzOf(state().cur.s, state().cur.a);
    setTitle('اختار الجزء');
    var out = '<button type="button" class="hfz-back2" id="hfz-jpback">رجوع</button><div class="hfz-jlist">';
    for (var j = 1; j <= 30; j++) {
      out += '<button type="button" class="hfz-jrow' + (j === curJ ? ' on' : '') + '" data-j="' + j + '">' +
        '<b>' + juzPart(j) + '</b></button>';
    }
    out += '</div>';
    body.innerHTML = out;
    body.querySelector('#hfz-jpback').addEventListener('click', function () { screen = 'home'; render(); });
    body.querySelectorAll('.hfz-jrow').forEach(function (b) {
      b.addEventListener('click', function () {
        var j = +b.dataset.j, st = state();
        st.cur = { s: Q.j[j - 1][0], a: Q.j[j - 1][1] };
        exSetJuz(j); save();
        screen = 'home'; render();
      });
    });
  }
  function renderJuzPick() {
    exJuzNow();
    setTitle('اختار الجزء');
    var out = '<button type="button" class="hfz-back2" id="hfx-jback">رجوع</button><div class="hfx-juzgrid">';
    for (var j = 1; j <= 30; j++) {
      var passed = exPassedFor(j);
      out += '<button type="button" class="hfx-juzb' + (j === exJuz ? ' on' : '') + (passed ? ' done' : '') + '" data-j="' + j + '">' +
        '<span class="hfx-juzn">' + juzPart(j) + '</span>' +
        (passed ? '<span class="hfx-juzk">✓</span>' : '') + '</button>';
    }
    out += '</div><p class="hfx-sub" style="margin-top:12px">الاختبار والشهادة بيتغيّروا حسب الجزء اللي تختاره.</p>';
    body.innerHTML = out;
    body.querySelector('#hfx-jback').addEventListener('click', function () { screen = 'exam'; render(); });
    body.querySelectorAll('.hfx-juzb').forEach(function (b) {
      b.addEventListener('click', function () { exSetJuz(+b.dataset.j); screen = 'exam'; render(); });
    });
  }
  /* ---------- تجربة سريعة: ٥ أسئلة من الجزء الحالي، مش بتأثر على أي تقدّم ---------- */
  function quickPool(j) {
    var st = Q.j[j - 1], en = (j < 30) ? Q.j[j] : null, out = [], s, a, f, t;
    for (s = st[0]; s <= 114; s++) {
      if (en && s > en[0]) break;
      f = (s === st[0]) ? st[1] : 1;
      t = (en && s === en[0]) ? en[1] - 1 : countOf(s);
      for (a = f; a <= t; a++) out.push({ s: s, a: a });
    }
    return out;
  }
  function quickGen() {
    var j = exJuz, an = juzAnchors(j);
    var pool = quickPool(j).filter(function (x) { return usableAyah(x.s, x.a, 3); });
    var cands = pool.filter(function (x) {
      return x.a + 1 <= countOf(x.s) && inJuz(x.s, x.a + 1, an) && usableAyah(x.s, x.a + 1, 3);
    });
    var qs = [], used = {}, guard = 0;
    while (qs.length < 5 && guard < 500) {
      guard++;
      var it = cands[Math.floor(Math.random() * cands.length)];
      if (!it) break;
      var key = it.s + ':' + it.a;
      if (used[key]) continue;
      var right = { s: it.s, a: it.a + 1 };
      var opts = pickOpts(right, pool, 3, [key]);      /* الخيار الصح مش هو نص السؤال */
      if (!opts) continue;
      used[key] = 1;
      qs.push({ s: it.s, a: it.a, right: right, opts: opts, pick: -1, done: false, ok: false });
    }
    return qs;
  }
  function renderQuick() {
    if (!ctx.quick) ctx.quick = { qs: quickGen(), i: 0, ok: 0 };
    var q = ctx.quick, qs = q.qs;
    setTitle('تجربة سريعة');
    if (!qs.length) {
      body.innerHTML = '<div class="hfz-box"><p class="hfz-note">مفيش آيات كفاية في الجزء ده للتجربة.</p></div>' +
        '<button type="button" class="hfz-go" id="hfz-qback">رجوع</button>';
      body.querySelector('#hfz-qback').addEventListener('click', function () { screen = 'home'; render(); });
      return;
    }
    if (q.i >= qs.length) {
      var tot = qs.length;
      body.innerHTML = '<div class="hfz-box"><p class="hfz-lab">نتيجة التجربة</p>' +
        '<div class="hfz-now"><b>' + ar(q.ok) + ' من ' + ar(tot) + ' صح</b></div>' +
        '<p class="hfz-note">' + (q.ok === tot ? 'ماشاء الله، كلهم صح.' : 'غلط ' + ar(tot - q.ok) + ' من ' + ar(tot) + '.') + '</p>' +
        '<p class="hfz-note">تجربة خفيفة — مش بتأثر على تقدّمك ولا على الشهادة.</p></div>' +
        '<button type="button" class="hfz-go" id="hfz-qagain">جرّب تاني</button>' +
        '<button type="button" class="hfz-ghost" id="hfz-qback">رجوع</button>';
      body.querySelector('#hfz-qagain').addEventListener('click', function () { ctx.quick = null; render(); });
      body.querySelector('#hfz-qback').addEventListener('click', function () { screen = 'home'; render(); });
      return;
    }
    var cq = qs[q.i];
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(q.i + 1) + ' من ' + ar(qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(cq.s)) + '</p>' +
      '<div class="hfz-box"><p class="hfz-lab">الآية</p><div class="hfz-ayah">' + ayahHtml(cq.s, cq.a) + '</div></div>' +
      '<p class="hfz-q">إيه الآية اللي بعدها؟</p>';
    cq.opts.forEach(function (o, k) {
      var cls = 'hfz-opt';
      if (cq.done) {
        if (o.s === cq.right.s && o.a === cq.right.a) cls += ' ok';
        else if (k === cq.pick) cls += ' bad';
      }
      out += '<button type="button" class="' + cls + '" data-k="' + k + '"' + (cq.done ? ' disabled' : '') + '>' + esc(ayahText(o.s, o.a, false)) + '</button>';
    });
    if (cq.done) out += exVerdict(cq.ok);
    out += '<button type="button" class="hfz-go" id="hfz-qgo">' + (cq.done ? 'اللي بعده' : 'اختار') + '</button>' +
      '<button type="button" class="hfz-ghost" id="hfz-qexit">خروج</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (cq.done) return;
        cq.pick = +b.dataset.k;
        var o = cq.opts[cq.pick];
        cq.ok = (o.s === cq.right.s && o.a === cq.right.a);
        cq.done = true;
        if (cq.ok) q.ok++;
        render();
      });
    });
    body.querySelector('#hfz-qgo').addEventListener('click', function () {
      if (!cq.done) return;
      q.i++; render();
    });
    body.querySelector('#hfz-qexit').addEventListener('click', function () { screen = 'home'; render(); });
  }

  function renderExam() {
    exJuzNow();
    if (!exUnlocked(exJuz)) {
      setTitle('اختبار الجزء');
      body.innerHTML = '<div class="hfz-box"><p class="hfz-lab">اختبار ' + juzPart(exJuz) + ' — مقفول</p>' +
        '<p class="hfx-sub">' + exLockLine(exJuz) + '</p>' +
        '<p class="hfz-note">ناقص ' + ar(juzTotal(exJuz) - juzMem(exJuz)) + ' آية.</p></div>' +
        '<button type="button" class="hfz-go" id="hfx-lockback">رجوع</button>';
      body.querySelector('#hfx-lockback').addEventListener('click', function () { screen = 'home'; render(); });
      return;
    }
    setTitle('اختبار الجزء');
    var e = exState(), done = exPassedCount(), nx = exNext();
    var out = '<div class="hfz-box"><div class="hfx-juzrow"><p class="hfz-lab" style="margin:0">اختبار إتمام ' + juzPart(exJuz) + '</p>' +
      '<button type="button" class="hfz-link" id="hfx-juz">غيّر الجزء</button></div>' +
      '<div class="hfx-prog"><i style="width:' + Math.round(done / EXN * 100) + '%"></i></div>' +
      '<p class="hfx-sub">خلصت ' + ar(done) + ' من ' + ar(EXN) + ' مراحل</p></div>';
    for (var i = 1; i <= EXN; i++) {
      var o = e.st[i], open = exOpen(i);
      var dn = exDoneAt(e, i);
      var stat = dn ? 'خلصت' + (o.best ? ' · ' + pct(o.best) : '') : (open ? (o.best ? 'حاولت · ' + pct(o.best) : 'مفتوحة') : 'مقفولة');
      out += '<button type="button" class="hfx-row' + (dn ? ' ok' : '') + (open ? '' : ' lock') + '" data-i="' + i + '"' + (open ? '' : ' disabled') + '>' +
        '<span class="hfx-num">' + ar(i) + '</span>' +
        '<span class="hfx-tx"><b>' + exTitle(i) + '</b><span>' + exHint(i) + '</span></span>' +
        '<span class="hfx-st">' + stat + '</span></button>';
    }
    if (exPassed()) {
      out += '<button type="button" class="hfz-go" id="hfx-cert">افتح الشهادة</button>';
    } else {
      out += '<p class="hfz-note">' + certHintHtml() + '</p>';
    }
    out += '<button type="button" class="hfz-ghost" id="hfx-back">رجوع</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfx-row').forEach(function (b) {
      b.addEventListener('click', function () { if (b.disabled) return; exStart(+b.dataset.i); });
    });
    body.querySelector('#hfx-back').addEventListener('click', function () { screen = 'home'; render(); });
    var jb = body.querySelector('#hfx-juz');
    if (jb) jb.addEventListener('click', function () { screen = 'juzpick'; render(); });
    var cb = body.querySelector('#hfx-cert');
    if (cb) cb.addEventListener('click', function () { ctx.certJ = exJuz; screen = 'cert'; render(); });
  }

  function exStart(i) {
    if (!exUnlocked(exJuz)) return;
    stopAudio();
    ctx.ex = { i: i, i2: 0, score: 0, ok: 0, total: 0 };
    if (i === 1) ctx.ex.qs = exGen1();
    else if (i === 2) ctx.ex.qs = exGen2();
    else if (i === 3) ctx.ex.qs = exGen3();
    else if (i === 4) ctx.ex.qs = exGen4();
    else ctx.ex.qs = exGen5();
    screen = 'ex' + i;
    render();
  }

  function exScorePct(ok, total) { return total ? Math.round(ok * 100 / total) : 0; }

  /* مرحلة ١: كمّل الآية */
  function renderEx1() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(1));
    if (!q) return exFinish(1);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(q.s)) + '</p>' +
      '<div class="hfz-box"><p class="hfz-lab">كمّل الآية</p><p class="hfx-head">' + esc(q.head) + ' …</p></div>' +
      '<p class="hfz-lab">اكتب باقي الآية هنا</p>' +
      '<input id="hfx-in" class="hfz-inp hfx-write" type="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="اكتب هنا" value="' + esc(q.typed) + '"' + (q.done ? ' disabled' : '') + ' />' +
      (q.done ? '' : '<button type="button" class="hfx-reveal" id="hfx-skip">ورّيني الإجابة</button>') +
      '<p class="hfz-fb" id="hfx-fb" hidden></p>' +
      '<div id="hfx-full" hidden><p class="hfx-rev">الآية الصح تحت</p><div class="hfz-ayah">' + esc(ayahText(q.s, q.a, false)) + '</div></div>' +
      '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'صحّح') + '</button>';
    body.innerHTML = out;
    var inp = body.querySelector('#hfx-in'), fb = body.querySelector('#hfx-fb'), full = body.querySelector('#hfx-full'), go = body.querySelector('#hfx-go');
    if (q.done) {
      fb.hidden = false;
      fb.className = 'hfz-fb' + (q.ok ? '' : ' bad');
      fb.textContent = q.ok ? 'صح' : 'للأسف غلط';
      full.hidden = false;
    }
    function judge(skip) {
      if (q.done) return;
      q.typed = inp ? inp.value : '';
      q.ok = skip ? false : exTypedOk(q.typed, q.tail);
      q.done = true;
      ex.total++;
      if (q.ok) ex.ok++;
      render();
    }
    if (go) go.addEventListener('click', function () {
      if (!q.done) return judge(false);
      ex.i2++; render();
    });
    var sk = body.querySelector('#hfx-skip');
    if (sk) sk.addEventListener('click', function () { judge(true); });
    if (inp && !q.done) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') judge(false); });
  }

  /* مرحلة ٢: رتّب الآيات */
  function renderEx2() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(2));
    if (!q) return exFinish(2);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(q.s)) + '</p>' +
      '<p class="hfx-sub">رتّب الآيات بالترتيب الصح</p><div class="hfx-order">';
    q.order.forEach(function (it, pos) {
      out += '<div class="hfx-item' + (q.done ? (it.i === pos ? ' ok' : ' bad') : '') + '">' +
        '<span class="hfx-txt">' + esc(ayahText(it.s, it.a, false)) + (q.done && it.i !== pos ? '<i class="hfx-fix">مكانها ' + ar(it.i + 1) + '</i>' : '') + '</span>' +
        (q.done ? '' : '<span class="hfx-mv"><button type="button" class="hfx-up" data-p="' + pos + '"' + (pos === 0 ? ' disabled' : '') + ' aria-label="فوق">▲</button>' +
          '<button type="button" class="hfx-dn" data-p="' + pos + '"' + (pos === q.order.length - 1 ? ' disabled' : '') + ' aria-label="تحت">▼</button></span>') +
        '</div>';
    });
    out += '</div>';
    if (q.done) out += exVerdict(q.right === 5) + '<p class="hfx-sub">' + ar(q.right) + ' من ' + ar(5) + ' في مكانهم</p>';
    out += '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'خلّصت الترتيب') + '</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfx-up,.hfx-dn').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = +b.dataset.p, d = b.classList.contains('hfx-up') ? -1 : 1, t = q.order[p];
        q.order[p] = q.order[p + d]; q.order[p + d] = t;
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (!q.done) {
        q.right = 0;
        q.order.forEach(function (it, pos) { if (it.i === pos) q.right++; });
        q.done = true;
        ex.ok += q.right; ex.total += 5;
        render();
        return;
      }
      ex.i2++; render();
    });
  }

  /* مرحلة ٣: أوائل الآيات — اختار الآية اللي بعدها */
  function renderEx3() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(3));
    if (!q) return exFinish(3);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span></div>' +
      '<p class="hfx-from">من سورة ' + esc(suraName(q.s)) + '</p>' +
      '<div class="hfz-box"><p class="hfz-lab">الآية</p><div class="hfz-ayah">' + ayahHtml(q.s, q.a) + '</div></div>' +
      '<p class="hfz-q">إيه الآية اللي بعدها؟</p>';
    q.opts.forEach(function (o, k) {
      var cls = 'hfz-opt';
      if (q.done) {
        if (o.s === q.right.s && o.a === q.right.a) cls += ' ok';
        else if (k === q.pick) cls += ' bad';
      }
      out += '<button type="button" class="' + cls + '" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>' + esc(ayahText(o.s, o.a, false)) + '</button>';
    });
    if (q.done) out += exVerdict(q.ok);
    out += '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'اختار') + '</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.done) return;
        q.pick = +b.dataset.k;
        var o = q.opts[q.pick];
        q.ok = (o.s === q.right.s && o.a === q.right.a);
        q.done = true; ex.total++; if (q.ok) ex.ok++;
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (!q.done) return;
      ex.i2++; render();
    });
  }

  /* مرحلة ٤: المتشابهات — الآية دي من أنهي سورة؟ */
  function renderEx4() {
    var ex = ctx.ex, q = ex.qs[ex.i2];
    setTitle(exTitle(4));
    if (!q) return exFinish(4);
    var out = '<div class="hfz-meta"><span class="hfx-cnt">سؤال ' + ar(ex.i2 + 1) + ' من ' + ar(ex.qs.length) + '</span><span>متشابهات ' + juzPart(exJuz) + '</span></div>' +
      '<div class="hfz-ayah">' + ayahHtml(q.s, q.a) + '</div>' +
      '<p class="hfz-q" style="margin-top:12px">الآية دي من أنهي سورة؟</p>';
    q.opts.forEach(function (su, k) {
      var cls = 'hfz-opt';
      if (q.done) {
        if (su === q.right) cls += ' ok';
        else if (k === q.pick) cls += ' bad';
      }
      out += '<button type="button" class="' + cls + '" data-k="' + k + '"' + (q.done ? ' disabled' : '') + '>سورة ' + esc(suraName(su)) + '</button>';
    });
    if (q.done) out += exVerdict(q.ok);
    out += '<button type="button" class="hfz-go" id="hfx-go">' + (q.done ? 'السؤال اللي بعده' : 'اختار') + '</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfz-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (q.done) return;
        q.pick = +b.dataset.k;
        q.ok = q.opts[q.pick] === q.right;
        q.done = true; ex.total++; if (q.ok) ex.ok++;
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (!q.done) return;
      ex.i2++; render();
    });
  }

  /* مرحلة ٥: صفحة كاملة — يسمّعها ويقيّم نفسه آية آية */
  function renderEx5() {
    var ex = ctx.ex, s5 = ex.qs;
    setTitle(exTitle(5));
    var marked = s5.rows.filter(function (r) { return r.ok !== null; }).length;
    var out = '<div class="hfz-meta"><span class="hfx-cnt">' + ar(s5.pages.length) + ' صفحات</span><span class="hfx-cnt">' + ar(marked) + ' من ' + ar(s5.rows.length) + '</span></div>' +
      '<p class="hfx-sub">سمّع الصفحات، وعلّم كل آية صح ولا غلط.</p>';
    s5.rows.forEach(function (r, k) {
      if (r.pgFirst) out += '<div class="hfx-pg">صفحة ' + ar(r.pg) + '</div>';
      if (r.head) out += '<div class="hfx-sura">سورة ' + esc(suraName(r.s)) + '</div>' + (r.a === 1 && r.s !== 9 && r.s !== 1 ? '<p class="hfx-bsm">' + esc(Q.b || '') + '</p>' : '');
      out += '<div class="hfx-pt' + (r.ok === true ? ' ok' : r.ok === false ? ' bad' : '') + '">' +
        '<span class="hfx-txt">' + ayahHtml(r.s, r.a) + '</span>' +
        '<span class="hfx-mk"><button type="button" class="hfx-y' + (r.ok === true ? ' on' : '') + '" data-k="' + k + '" data-v="1">صح</button>' +
        '<button type="button" class="hfx-n' + (r.ok === false ? ' on' : '') + '" data-k="' + k + '" data-v="0">غلط</button></span></div>';
    });
    out += '<button type="button" class="hfz-go" id="hfx-go"' + (marked < s5.rows.length ? ' disabled' : '') + '>خلّصت الصفحات</button>';
    body.innerHTML = out;
    body.querySelectorAll('.hfx-y,.hfx-n').forEach(function (b) {
      b.addEventListener('click', function () {
        s5.rows[+b.dataset.k].ok = b.dataset.v === '1';
        render();
      });
    });
    body.querySelector('#hfx-go').addEventListener('click', function () {
      if (marked < s5.rows.length) return;
      var e = exState();
      s5.rows.forEach(function (r) {
        ex.total++;
        if (r.ok) { ex.ok++; return; }
        var key = r.s + ':' + r.a;
        if (!e.wrong.some(function (w) { return w.s === r.s && w.a === r.a; })) e.wrong.push({ s: r.s, a: r.a, at: today() });
      });
      if (e.wrong.length > 300) e.wrong = e.wrong.slice(-300);
      exFinish(5);
    });
  }

  function exBadList(i, ex) {
    var bad = [], seen = {};
    function add(s, a) { var k = s + ':' + a; if (seen[k]) return; seen[k] = 1; bad.push({ s: s, a: a }); }
    if (i === 5) {
      (ex.qs.rows || []).forEach(function (r) { if (r.ok === false) add(r.s, r.a); });
    } else if (i === 2) {
      (ex.qs || []).forEach(function (q) {
        if (!q.done) return;
        q.order.forEach(function (it, pos) { if (it.i !== pos) add(it.s, it.a); });
      });
    } else {
      (ex.qs || []).forEach(function (q) { if (q.done && !q.ok) add(q.s, q.a); });
    }
    return bad.slice(0, 60);
  }
  function exFinish(i) {
    stopAudio();
    var ex = ctx.ex, score = exScorePct(ex.ok, ex.total);
    exSave(i, score);
    ctx.exRes = { i: i, score: score, ok: ex.ok, total: ex.total, bad: exBadList(i, ex) };
    screen = 'exres';
    render();
  }
  /* نسبة الجزء = متوسط أفضل نتيجة في الخمس مراحل */
  function exJuzScore(j) {
    var e = exStateFor(j), n = 0, sum = 0;
    for (var i = 1; i <= EXN; i++) { if (e.st[i].best > 0) { sum += e.st[i].best; n++; } }
    return n ? Math.round(sum / n) : 0;
  }

  function pct(n) { return '<span dir="ltr" class="pct">' + ar(n) + '٪</span>'; }
  function exGrade(sc) {
    if (sc >= 90) return { name: 'ممتاز', cls: 'g-a' };
    if (sc >= 80) return { name: 'جيد جدًا', cls: 'g-b' };
    if (sc >= 65) return { name: 'جيد', cls: 'g-c' };
    if (sc >= 50) return { name: 'مقبول', cls: 'g-d' };
    return { name: 'ضعيف — محتاج تراجع تاني', cls: 'g-e' };
  }
  function exBadHtml(bad) {
    if (!bad || !bad.length) return '';
    var by = {}, order = [];
    bad.forEach(function (b) {
      var n = suraName(b.s);
      if (!by[n]) { by[n] = []; order.push(n); }
      by[n].push(b.a);
    });
    Object.keys(by).forEach(function (n) { by[n].sort(function (x, y) { return x - y; }); });
    var lines = order.map(function (n) {
      var nums = by[n].map(function (a, k) { return '<span class="hfx-nb">' + (k ? 'و' : '') + ar(a) + '</span>'; }).join(' ');
      return '<div class="hfx-badrow"><span>' + esc(n) + '</span><span class="hfx-badnums">' + nums + '</span></div>';
    }).join('');
    return '<div class="hfx-bad"><p class="hfx-bad-h">آيات غلطت فيها</p>' + lines + '</div>';
  }
  function renderExRes() {
    var r = ctx.exRes || { i: 1, score: 0, ok: 0, total: 0, bad: [] };
    var g = exGrade(r.score), hi = r.score >= EXPASS;
    setTitle(hi ? g.name : 'خلصت المرحلة');
    var open = exPassedFor(exJuz);
    var msg = (r.i < EXN) ? 'المرحلة اللي بعدها اتفتحت.'
      : (open ? 'خلّصت الخمس مراحل — الشهادة اتفتحت.' : 'خلّصت الخمس مراحل.');
    var out = '<div class="hfz-done">' +
      '<p class="hfz-lab">' + exTitle(r.i) + '</p>' +
      '<p class="hfz-score">' + pct(r.score) + '</p>' +
      (hi ? '<p class="hfx-verdict ' + g.cls + '">' + g.name + '</p>'
        : '<p class="hfz-note">الدرجة بترفع مجموعك — وتقدر تعيد المرحلة في أي وقت.</p>') +
      '<p>' + esc(msg) + '</p>' +
      (open ? '' : '<p class="hfz-note hfz-sum">' + certSumText() + '</p>') +
      (r.i === EXN && !open && hi ? '<p class="hfx-gate">تقدر تعيد أي مرحلة ترفع مجموعك.</p>' : '') +
      exBadHtml(r.bad);
    if (r.i < EXN) out += '<button type="button" class="hfz-go" id="hfx-next">المرحلة ' + ar(r.i + 1) + ' — ' + exTitle(r.i + 1) + '</button>';
    if (r.i === EXN && open) out += '<button type="button" class="hfz-go" id="hfx-cert">افتح الشهادة</button>';
    out += '<button type="button" class="hfz-ghost" id="hfx-retry">أعد المرحلة</button>';
    out += '<button type="button" class="hfz-ghost" id="hfx-hub">رجوع للاختبار</button></div>';
    body.innerHTML = out;
    var n = body.querySelector('#hfx-next');
    if (n) n.addEventListener('click', function () { exStart(r.i + 1); });
    var c = body.querySelector('#hfx-cert');
    if (c) c.addEventListener('click', function () { ctx.certJ = exJuz; screen = 'cert'; render(); });
    var rt = body.querySelector('#hfx-retry');
    if (rt) rt.addEventListener('click', function () { exStart(r.i); });
    body.querySelector('#hfx-hub').addEventListener('click', function () { screen = 'exam'; render(); });
  }

  /* ---------- شهادة الجزء ---------- */
  /* تصميم رسمي: لوحة اسم أخضر زمردي بإطار ذهبي متعدد الطبقات، الآية في
     مساحة مستقلة بخط مصحفي، ختم مؤسسي أسفل الشمال، تاريخ أسفل اليمين.
     الآية (الإسراء ٩) نصها من quran.js حرفيًا، ومحبوكة خارج الكانفس عشان
     التشكيل يقعد على حروفه (كانفس المتصفح بيرفع الحركات فوق الكلمة). */
  var CERT = {
    src: 'cert-design.jpg', w: 1080, h: 1080,
    green: '#123a20', gold: '#8a6a1e', goldLt: '#c8a24c', goldName: '#e7cd86', orn: '#b08a2e',
    bronze: '#6b4a10', ink: '#5f4f2c', maxW: 700,
    /* اللوحة والآية والختم جوه صورة التصميم نفسها — إحنا بنكتب ٤ عناصر بس */
    plateImg: { cy: 396, nameMaxW: 467 },
    lines: [
      { id: 'title', y: 288, size: 24, font: 'Cairo', weight: 800, color: 'ink', maxW: 760 },
      { id: 'name', y: 396, size: 54, font: 'Aref Ruqaa', weight: 700, color: 'bronze', fb: '"Cairo", sans-serif', maxW: 467 },
      { id: 'honor', y: 471, size: 21, font: 'Cairo', weight: 700, color: 'ink', maxW: 780 },
      { id: 'date', y: 754, size: 20, font: 'Cairo', weight: 700, color: 'ink' }
    ]
  };
  var certImg = null;
  function loadImg(src) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { rej(new Error(src)); };
      im.src = src;
    });
  }
  function loadCert() {
    if (certImg) return Promise.resolve(certImg);
    return loadImg(CERT.src).then(function (im) { certImg = im; return im; });
  }
  function juzLabel(j) {
    if (j === 30) return 'عمّ';
    if (j === 29) return 'تبارك';
    return ar(j);
  }
  function siteStamp() {
    var d = new Date();
    return ('0' + d.getDate()).slice(-2) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + d.getFullYear();
  }
  function hijriToday() {
    try {
      var o = JSON.parse(localStorage.getItem('timings.v1') || 'null');
      if (o && o.stamp === siteStamp() && o.today && o.today.hijri) {
        var t = String(o.today.hijri).replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();
        t = t.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
        t = t.replace(/\s*هـ\s*$/, '');
        var w = t.split(' ');
        if (w.length > 1 && /^(السبت|الأحد|الاحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|الجمعه)$/.test(w[0])) w.shift();
        t = w.join(' ').replace(/\d/g, function (d) { return AR[+d]; });
        if (t) return t;
      }
    } catch (e) { /* ignore */ }
    try {
      var f = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
      return f.format(new Date()).replace('هـ', '').trim();
    } catch (e2) { return ''; }
  }
  function gregToday() {
    try {
      var f = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
      return f.format(new Date());
    } catch (e) { return ''; }
  }
  function fontOf(spec, size) {
    return spec.weight + ' ' + size + 'px "' + spec.font + '", ' + (spec.fb || 'sans-serif');
  }
  function fitText(ctx, text, spec, maxW) {
    var size = spec.size;
    ctx.font = fontOf(spec, size);
    while (size > 12 && ctx.measureText(text).width > maxW) {
      size -= 1;
      ctx.font = fontOf(spec, size);
    }
    return size;
  }
  /* ---------- أسماء الأجزاء ---------- */
  var JUZ_ORD = ['', 'الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر',
    'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرين',
    'الحادي والعشرين', 'الثاني والعشرين', 'الثالث والعشرين', 'الرابع والعشرين', 'الخامس والعشرين', 'السادس والعشرين', 'السابع والعشرين', 'الثامن والعشرين', 'التاسع والعشرين', 'الثلاثين'];
  function juzOrd(j) { return JUZ_ORD[j] || ar(j); }
  function allJuzDone() {
    for (var j = 1; j <= EXJUZ; j++) if (!exPassedFor(j)) return false;
    return true;
  }
  function juzPart(j) { return 'الجزء ' + juzOrd(j) + (j === 30 ? ' (عمّ)' : ''); }
  function certTitle(j) {
    return allJuzDone() ? 'شهادة إتمام حفظ القرآن الكريم' : 'شهادة إتمام حفظ ' + juzPart(j);
  }
  function certHonor(j) {
    return allJuzDone() ? 'تكريمًا لإتمام حفظ كتاب الله تعالى' : 'تكريمًا لإتمام حفظ ' + juzPart(j);
  }
  /* ---------- رسومات الشهادة ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function star8(ctx, cx, cy, ro, ri) {
    ctx.beginPath();
    for (var i = 0; i < 16; i++) {
      var rr2 = (i % 2 === 0) ? ro : ri;
      var a = -Math.PI / 2 + i * Math.PI / 8;
      var px = cx + rr2 * Math.cos(a), py = cy + rr2 * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  /* نقشة نباتية صغيرة في نهاية لوحة الاسم */
  function leafShape(ctx, x, y, ang, len, wid) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /* أرابيسك القوصلة: عقدة في النص، لفتين فوق وتحت، وورق على الفروع */
  function plateOrn(ctx, cx, cy, dir, sc) {
    sc = sc || 1;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(dir * sc, sc);
    ctx.strokeStyle = CERT.orn; ctx.fillStyle = CERT.orn;
    ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var sg, k;
    ctx.fillRect(1, -8, 6, 16);
    for (k = 0; k < 2; k++) {
      sg = k ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(10, sg * 6);
      ctx.bezierCurveTo(-4, sg * 14, -8, sg * 24, 3, sg * 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, sg * 29, 6.5, Math.PI * 0.85, Math.PI * 2.45, sg < 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, sg * 9);
      ctx.quadraticCurveTo(-12, sg * 18, -28, sg * 13);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, sg * 20);
      ctx.quadraticCurveTo(-12, sg * 28, -24, sg * 24);
      ctx.stroke();
      leafShape(ctx, -7, sg * 15, -0.55 * sg, 15, 5.2);
      leafShape(ctx, -21, sg * 12, -0.15 * sg, 12, 4.4);
      leafShape(ctx, -4, sg * 24, -1.15 * sg, 12, 4.2);
      leafShape(ctx, -23, sg * 26, -0.9 * sg, 11, 3.8);
      ctx.beginPath(); ctx.arc(1, sg * 34, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    leafShape(ctx, -30, 0, 0, 15, 4.8);
    ctx.restore();
  }
  /* لوحة الاسم: مستطيل عاجي بإطار ذهبي رفيع، وفي الطرفين قوصلة خضراء مزخرفة */
  function endCap(ctx, xE, cy, dir, hh, ih) {
    var tip = 96;
    ctx.beginPath();
    ctx.moveTo(xE, cy - ih);
    ctx.bezierCurveTo(xE + dir * 30, cy - hh - 1, xE + dir * 60, cy - hh + 3, xE + dir * 76, cy - 18);
    ctx.bezierCurveTo(xE + dir * 87, cy - 8, xE + dir * 93, cy - 2, xE + dir * tip, cy);
    ctx.bezierCurveTo(xE + dir * 93, cy + 2, xE + dir * 87, cy + 8, xE + dir * 76, cy + 18);
    ctx.bezierCurveTo(xE + dir * 60, cy + hh - 3, xE + dir * 30, cy + hh + 1, xE, cy + ih);
    ctx.closePath();
    ctx.fillStyle = '#1d4a26'; ctx.fill();
    ctx.strokeStyle = CERT.orn; ctx.lineWidth = 2.1; ctx.stroke();
    ctx.save();
    ctx.translate(xE + dir * 52, cy);
    plateOrn(ctx, 0, 0, dir, 1.32);
    ctx.restore();
  }
  function drawPlate(ctx) {
    var p = CERT.plate, x = p.x1, y = p.y1, w = p.x2 - p.x1, h = p.y2 - p.y1, cy = y + h / 2;
    var hh = h / 2, ih = hh - 11, cap = 96;
    var xL = x + cap, xR = x + w - cap;
    ctx.save();
    /* المستطيل العاجي */
    ctx.beginPath();
    ctx.rect(xL - 2, cy - ih, (xR - xL) + 4, ih * 2);
    ctx.fillStyle = '#fbf6e7'; ctx.fill();
    ctx.strokeStyle = CERT.orn; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath();
    ctx.rect(xL + 5, cy - ih + 5, (xR - xL) - 10, (ih - 5) * 2);
    ctx.lineWidth = 0.9; ctx.stroke();
    /* القوصلتين الخضراء */
    endCap(ctx, xL, cy, -1, hh, ih);
    endCap(ctx, xR, cy, 1, hh, ih);
    ctx.restore();
  }
  /* الختم: شارة ذهبية بحواف مزركشة، مصحف مفتوح، «حفظني» فوق و«موقع آذان» تحت */
  function mushafIcon(ctx, cx, cy, s, col) {
    ctx.save();
    ctx.strokeStyle = col; ctx.fillStyle = col;
    ctx.lineWidth = Math.max(1.7, s * 0.1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var i, sg;
    for (i = 0; i < 2; i++) {
      sg = i === 0 ? -1 : 1;
      /* صفحة مفتوحة: حد علوي مايل من الكعب للطرف، وحد سفلي راجع */
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.28);
      ctx.bezierCurveTo(cx + sg * s * 0.35, cy - s * 0.55, cx + sg * s * 0.75, cy - s * 0.6, cx + sg * s, cy - s * 0.45);
      ctx.lineTo(cx + sg * s, cy + s * 0.22);
      ctx.bezierCurveTo(cx + sg * s * 0.7, cy + s * 0.02, cx + sg * s * 0.35, cy + s * 0.1, cx, cy + s * 0.38);
      ctx.closePath();
      ctx.stroke();
      /* ساق متصالبة تحت المصحف */
      ctx.beginPath();
      ctx.moveTo(cx, cy + s * 0.38);
      ctx.lineTo(cx + sg * s * 0.5, cy + s * 0.92);
      ctx.stroke();
    }
    /* نجمة صغيرة فوق الكعب */
    star8(ctx, cx, cy - s * 0.78, s * 0.16, s * 0.08);
    ctx.fill();
    ctx.restore();
  }
  function drawSeal(ctx) {
    var s = CERT.seal, cx = s.x, cy = s.y, r = s.r;
    var ink = '#243310';
    ctx.save();
    var lobes = 34, amp = 2.6, i, a2, rr, x, y;
    ctx.beginPath();
    for (i = 0; i <= 360; i++) {
      a2 = i * Math.PI / 180;
      rr = r - amp + amp * Math.cos(a2 * lobes);
      x = cx + rr * Math.cos(a2); y = cy + rr * Math.sin(a2);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    var g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.38, r * 0.06, cx, cy, r * 1.02);
    g.addColorStop(0, '#fdf3d6'); g.addColorStop(0.42, '#ecd79c'); g.addColorStop(1, '#c4a350');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#a5852c'; ctx.lineWidth = 1.2; ctx.stroke();
    /* حلقتين + شريط نقط بينهم */
    ctx.strokeStyle = '#8a6a1e'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.87, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.80, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a6a1e';
    for (i = 0; i < 60; i++) {
      a2 = i * Math.PI * 2 / 60;
      ctx.beginPath();
      ctx.arc(cx + r * 0.835 * Math.cos(a2), cy + r * 0.835 * Math.sin(a2), 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    /* المحتوى */
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    ctx.fillStyle = ink;
    ctx.font = '400 22px "Rakkas", "Cairo", sans-serif';
    ctx.fillText('حفظني', cx, cy - r * 0.42);
    mushafIcon(ctx, cx, cy + r * 0.02, r * 0.30, ink);
    star8(ctx, cx - r * 0.54, cy - r * 0.02, r * 0.055, r * 0.028); ctx.fill();
    star8(ctx, cx + r * 0.54, cy - r * 0.02, r * 0.055, r * 0.028); ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = '700 14px "Cairo", sans-serif';
    ctx.fillText('موقع آذان', cx, cy + r * 0.55);
    ctx.restore();
  }
  /* زخرفة جانبية بسيطة على جنب الآية */
  function ayahOrn(ctx, cx, cy) {
    ctx.save();
    ctx.strokeStyle = CERT.goldLt; ctx.fillStyle = CERT.goldLt; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, cy - 58); ctx.lineTo(cx, cy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy + 58); ctx.stroke();
    star8(ctx, cx, cy, 9, 4.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 58, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + 58, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 25px Amiri'), document.fonts.load('400 23px Amiri'),
      document.fonts.load('800 62px Cairo'), document.fonts.load('800 34px Cairo'),
      document.fonts.load('700 23px Cairo'), document.fonts.load('600 22px Cairo'),
      document.fonts.load('600 20px Cairo'), document.fonts.load('600 18px Cairo'),
      document.fonts.load('700 17px Cairo'), document.fonts.load('700 12px Cairo'),
      document.fonts.load('400 54px "Rakkas"'), document.fonts.load('700 54px "Aref Ruqaa"'),
      document.fonts.load('700 54px "Amiri Cert"'), document.fonts.load('700 54px "El Messiri"'),
      document.fonts.load('700 54px "Reem Kufi"'), document.fonts.load('400 54px "Aref Ruqaa Ink"'),
      document.fonts.load('400 54px "Jomhuria"'), document.fonts.load('400 54px "Lalezar"')
    ]).catch(function () { });
  }
  var certBase = null, certBaseKey = '', nameOff = null;
  function certNameSpec() {
    for (var i = 0; i < CERT.lines.length; i++) if (CERT.lines[i].id === 'name') return CERT.lines[i];
    return null;
  }
  function drawCertBase(j) {
    var cv = document.createElement('canvas');
    cv.width = CERT.w; cv.height = CERT.h;
    var ctx = cv.getContext('2d');
    /* التصميم كامل كخلفية: الإطار والزخارف واللوحة والآية والدعاء والختم */
    if (certImg) ctx.drawImage(certImg, 0, 0, CERT.w, CERT.h);
    else { ctx.fillStyle = '#faf3e1'; ctx.fillRect(0, 0, CERT.w, CERT.h); }
    /* ٤ عناصر بس بتتكتب برمجيًا */
    var text = {
      title: certTitle(j),
      honor: certHonor(j),
      date: hijriToday() + ' هـ ، ' + gregToday() + ' م'
    };
    ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
    for (var i = 0; i < CERT.lines.length; i++) {
      var sp = CERT.lines[i], tx = text[sp.id];
      if (sp.id === 'name' || !tx) continue;
      var size = fitText(ctx, tx, sp, sp.maxW || CERT.maxW);
      ctx.font = fontOf(sp, size);
      ctx.fillStyle = CERT[sp.color];
      ctx.fillText(tx, CERT.w / 2, sp.y);
    }
    return cv;
  }
  /* اسم الحافظ ذهبي وسط اللوحة */
  function drawCertName(ctx, name, shine) {
    var sp = certNameSpec();
    if (!sp || !name) return;
    /* الاسم جوه اللوحة اللي في صورة التصميم */
    sp = { id: sp.id, y: CERT.plateImg.cy, size: sp.size, font: sp.font,
           weight: sp.weight, color: sp.color, fb: sp.fb, maxW: CERT.plateImg.nameMaxW };
    ctx.save();
    ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'alphabetic';
    var size = fitText(ctx, name, sp, sp.maxW);
    ctx.font = fontOf(sp, size);
    var m = ctx.measureText(name);
    var asc = Math.ceil(m.actualBoundingBoxAscent || size * 0.8);
    var desc = Math.ceil(m.actualBoundingBoxDescent || size * 0.35);
    var w = Math.ceil(m.width) + 30;
    var pad = 6, h = asc + desc + pad * 2;
    if (!nameOff) nameOff = document.createElement('canvas');
    var off = nameOff;
    if (off.width !== w || off.height !== h) { off.width = w; off.height = h; }
    var o = off.getContext('2d');
    o.clearRect(0, 0, w, h);
    o.textAlign = 'center'; o.direction = 'rtl'; o.textBaseline = 'alphabetic';
    o.font = ctx.font;
    var metal = (sp.color === 'bronze');
    if (metal) {
      /* طبقة غامقة تحتها = عمق، وبعدين تدرّج ذهبي فاتح فوق = معدن */
      o.fillStyle = '#3d2d0b';
      o.fillText(name, w / 2, pad + asc + 1.6);
      var g = o.createLinearGradient(0, pad, 0, pad + asc + desc);
      g.addColorStop(0, '#e0bd72'); g.addColorStop(0.26, '#b8933a');
      g.addColorStop(0.66, '#8a6a1e'); g.addColorStop(1, '#543d0f');
      o.fillStyle = g;
    } else o.fillStyle = CERT[sp.color];
    o.fillText(name, w / 2, pad + asc);
    var baseY = sp.y + (asc - desc) / 2;
    ctx.drawImage(off, Math.round(CERT.w / 2 - w / 2), Math.round(baseY - (pad + asc)));
    ctx.restore();
  }
  function drawCert(canvas, name, j, shine) {
    var key = String(j) + '|' + String(allJuzDone());
    if (!certBase || certBaseKey !== key) { certBase = drawCertBase(j); certBaseKey = key; }
    var ctx = canvas.getContext('2d');
    if (canvas.width !== CERT.w || canvas.height !== CERT.h) { canvas.width = CERT.w; canvas.height = CERT.h; }
    ctx.clearRect(0, 0, CERT.w, CERT.h);
    ctx.drawImage(certBase, 0, 0);
    drawCertName(ctx, name, (shine === undefined ? null : shine));
  }

  /* ---------- نسخة احتياطية ---------- */
  function backupName() { return 'hifzi-backup-' + today() + '.json'; }
  function backupBlob() {
    var data = { app: 'azan', kind: 'hifz', v: 1, at: new Date().toISOString(), state: S };
    return new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  }
  function isIOS() {
    try {
      var ua = navigator.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) return true;
      if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
    } catch (e) { /* ignore */ }
    return false;
  }
  /* التصدير: مشاركة الملف (آيفون) وإلا تنزيل حقيقي بـ a[download] */
  function backupFile() {
    var blob = backupBlob(), name = backupName(), f = null;
    try { f = (typeof File === 'function') ? new File([blob], name, { type: 'application/json' }) : null; } catch (e) { f = null; }
    var canShareFile = !!(f && navigator.canShare && navigator.share && navigator.canShare({ files: [f] }));
    if (canShareFile && isIOS()) {
      return navigator.share({ files: [f], title: 'نسخة حفظني', text: 'نسخة احتياطية من تقدّم حفظني' })
        .then(function () { return 'share'; })
        .catch(function () { return download(blob, name); });
    }
    return download(blob, name);
  }
  function download(blob, name) {
    var url = null, a = null;
    try {
      url = URL.createObjectURL(blob);
      a = document.createElement('a');
      a.download = name;              /* الاسم والامتداد قبل الـ href */
      a.href = url;
      a.rel = 'noopener';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } if (a && a.parentNode) a.remove(); }, 6000);
      return 'download';
    } catch (e) {
      try { if (url) URL.revokeObjectURL(url); } catch (e2) { /* ignore */ }
      return 'fail';
    }
  }
  function backupCheck(obj) {
    if (!obj || typeof obj !== 'object') return null;
    var st = obj.state || obj;
    if (!st || typeof st !== 'object') return null;
    if (!st.items || typeof st.items !== 'object') return null;
    /* لازم يبان إنه ملف حفظني: علامة التطبيق أو بنية الحالة */
    var marked = (obj.app === 'azan' && obj.kind === 'hifz') || st.v === 1 || (st.cur && st.cur.s);
    if (!marked) return null;
    var n = 0, k;
    for (k in st.items) if (st.items[k]) n++;
    return {
      raw: obj,
      ayat: n,
      juz: (st.exj >= 1 && st.exj <= 30) ? (st.exj | 0) : null,
      certs: (st.certs && typeof st.certs === 'object') ? Object.keys(st.certs).length : 0,
      name: (typeof st.name === 'string' && st.name) ? st.name : '',
      at: (typeof obj.at === 'string') ? obj.at : ''
    };
  }
  function applyBackup(obj) {
    var c = backupCheck(obj);
    if (!c) return false;
    var st = c.raw.state || c.raw;
    S.v = 1;
    if (st.cur && st.cur.s >= 1 && st.cur.s <= 114) S.cur = { s: st.cur.s | 0, a: Math.max(1, st.cur.a | 0) };
    if (st.daily >= 1 && st.daily <= 30) S.daily = st.daily | 0;
    if (st.rep === 3 || st.rep === 5 || st.rep === 7) S.rep = st.rep;
    S.slow = !!st.slow;
    S.items = st.items;
    S.juz = (st.juz && typeof st.juz === 'object') ? st.juz : {};
    S.log = (st.log && typeof st.log === 'object') ? st.log : {};
    S.exam = (st.exam && typeof st.exam === 'object') ? st.exam : {};
    S.certs = (st.certs && typeof st.certs === 'object') ? st.certs : {};
    if (typeof st.name === 'string') S.name = st.name.slice(0, 40);
    if (st.exj >= 1 && st.exj <= 30) S.exj = st.exj | 0;
    S.exjSet = !!st.exjSet;
    clampCur();
    exPoolC = null;
    save();
    return true;
  }
  /* شاشة تأكيد قبل الاستبدال */
  function renderRestore() {
    var c = ctx.pending;
    setTitle('استعادة نسخة');
    if (!c) { screen = 'home'; return render(); }
    var lines = ar(c.ayat) + (c.ayat >= 3 && c.ayat <= 10 ? ' آيات محفوظة' : ' آية محفوظة');
    if (c.juz) lines += ' · ' + juzPart(c.juz);
    if (c.certs) lines += ' · ' + ar(c.certs) + (c.certs >= 3 && c.certs <= 10 ? ' شهادات' : ' شهادة');
    body.innerHTML = '<div class="hfz-box"><p class="hfz-lab">النسخة اللي اخترتها</p>' +
      '<div class="hfz-now"><b>' + lines + '</b></div>' +
      '<p class="hfz-note">الاستعادة هتستبدل التقدّم الحالي على الجهاز.</p></div>' +
      '<button type="button" class="hfz-go" id="hfz-res-yes">استبدل التقدّم</button>' +
      '<button type="button" class="hfz-ghost" id="hfz-res-no">إلغاء</button>';
    body.querySelector('#hfz-res-yes').addEventListener('click', function () {
      var ok = applyBackup(ctx.pending.raw);
      ctx.pending = null;
      screen = 'home'; render();
      var n = document.getElementById('hfz-note');
      if (n) { n.textContent = ok ? 'اترجعت النسخة الاحتياطية.' : 'حصلت مشكلة والنسخة ماترجعتش.'; n.hidden = false; }
    });
    body.querySelector('#hfz-res-no').addEventListener('click', function () {
      ctx.pending = null; screen = 'home'; render();
    });
  }

  function renderCert(j) {
    setTitle('شهادة الجزء');
    var st = state();
    body.innerHTML =
      '<div class="hfz-cert">' +
        '<canvas id="hfz-cert-cv" class="hfz-cert-cv"></canvas>' +
        '<p class="hfz-congrats">ألف مبروك 🤍</p>' +
        '<p class="hfz-dua">ولا تنسونا من صالح دعائكم</p>' +
        '<label class="hfz-lab" for="hfz-cert-name" style="margin-top:12px">اسمك على الشهادة</label>' +
        '<input id="hfz-cert-name" class="hfz-inp" type="text" maxlength="40" value="" placeholder="اكتب اسمك" autocomplete="off" />' +
        '<p class="hfz-cert-note" id="hfz-cert-note" hidden>اكتب اسمك الأول عشان تنزّل الشهادة</p>' +
        '<button type="button" class="hfz-go" id="hfz-cert-dl">نزّل الشهادة</button>' +
        '<button type="button" class="hfz-ghost" id="hfz-cert-print">اطبع الشهادة</button>' +
      '</div>';
    var cv = document.getElementById('hfz-cert-cv');
    var inp = document.getElementById('hfz-cert-name');
    var note = document.getElementById('hfz-cert-note');
    var reduced = false;
    try { reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { reduced = false; }
    var alive = true, rafId = 0, timerId = 0;
    function nm() { return (inp.value || '').trim(); }
    function staticPaint() { drawCert(cv, nm(), j); }
    function cycle() {
      if (!alive || !document.body.contains(cv)) return;
      if (reduced) { staticPaint(); return; }
      var t0 = (window.performance && performance.now) ? performance.now() : Date.now();
      var DUR = 1100;
      function step() {
        if (!alive || !document.body.contains(cv)) return;
        var now = (window.performance && performance.now) ? performance.now() : Date.now();
        var p = (now - t0) / DUR;
        if (p >= 1) { staticPaint(); timerId = setTimeout(cycle, 3400); return; }
        drawCert(cv, nm(), j, Math.max(0, Math.min(1, p)));
        rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }
    function paint() {
      var v = nm();
      if (v && note) note.hidden = true;
      ensureFonts().then(function () {
        if (!alive) return;
        staticPaint();
        cycle();
      });
    }
    loadCert().then(paint).catch(paint);
    inp.addEventListener('input', function () {
      var v = (inp.value || '').trim();
      if (v) { var stt = state(); stt.name = v; save(); }
      paint();
    });
    var prb = document.getElementById('hfz-cert-print');
    if (prb) prb.addEventListener('click', function () {
      if (!nm()) { if (note) { note.textContent = 'اكتب اسمك الأول عشان تطبع الشهادة'; note.hidden = false; } return; }
      var img = '';
      try { img = cv.toDataURL('image/jpeg', 0.95); } catch (e) { img = ''; }
      if (!img) return;
      var w = null;
      try { w = window.open('', '_blank'); } catch (e) { w = null; }
      if (!w) { var n2 = document.getElementById('hfz-cert-note'); if (n2) { n2.textContent = 'المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة.'; n2.hidden = false; } return; }
      w.document.write('<html dir="rtl"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>الشهادة</title></head><body style="margin:0;background:#fff"><img src="' + img + '" style="width:100%;display:block" onload="setTimeout(function(){window.print();},200)"></body></html>');
      w.document.close();
    });
    document.getElementById('hfz-cert-dl').addEventListener('click', function () {
      var typed = (inp.value || '').trim();
      if (!typed) {
        if (note) { note.textContent = 'اكتب اسمك الأول عشان تنزّل الشهادة'; note.hidden = false; }
        try { inp.focus(); } catch (e) { /* ignore */ }
        return;
      }
      st.name = typed;
      st.certs = st.certs || {};
      st.certs[j] = today();
      save();
      staticPaint();
      cv.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'azan-shahada-juz-' + j + '.png';
        document.body.appendChild(a); a.click();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (e) {} a.remove(); }, 1500);
        if (alive) timerId = setTimeout(cycle, 1200);
      }, 'image/png');
    });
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

  /* هوك لصفحة المعاينة المخفية cert-test.html — مش مستخدم في الموقع نفسه */
  window.AzanCertPreview = function (canvas, name, j) {
    return loadCert().then(function () { return ensureFonts(); }).then(function () {
      drawCert(canvas, name || '', (j >= 1 && j <= 30) ? (j | 0) : 30);
      return true;
    });
  };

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

  /* مدخل اختبار الأسئلة الآلي (قراءة فقط، مفيش واجهة): qa-questions.mjs */

  /* مدخل الفحص الآلي للأسئلة (قراءة فقط، مفيش واجهة): qa-questions.mjs */
  window.hifzQA = {
    ready: function () { return ensureQuran(); },
    setJ: function (j) { exJuz = j; exPoolC = null; exTwinC = null; return exJuz; },
    gen: function (i) { return [null, exGen1, exGen2, exGen3, exGen4, exGen5][i](); },
    quick: function () { return quickGen(); },
    rev: function (list) { ctx.revList = list; return buildReviewQuestions(list.length); },
    les: function (list) { ctx.list = list; return buildQuestions(5); },
    txt: function (s, a) { return ayahText(s, a, false); },
    norm: norm, cnt: countOf, name: suraName, juzOf: juzOf, words: exWords,
    isBsm: isBsmPart, pool: exPool, juzTot: juzTotal,
    dup: function (s, a) { return !!exDupTexts()[norm(ayahText(s, a, false))]; },
    juzNow: function () { return exJuzNow(); },
    save: function (i, sc) { exSave(i, sc); return exSumFor(exJuz); },
    sum: function () { return exSumFor(exJuz); },
    done: function () { return exPassedCount(); },
    cert: function () { return exPassedFor(exJuz); },
    audio: function () { return { src: au.src, paused: au.paused, ct: au.currentTime, rs: au.readyState, err: au.error ? au.error.code : 0, tries: srcTry }; },
    juzList: function (j) { return juzAyatList(j); },
    left: function () { return juzLeft(exJuz); },
    res: function (i, sc) { ctx.exRes = { i: i, score: sc, ok: 0, total: 0, bad: [] }; screen = 'exres'; render(); return true; }
  };
})();
