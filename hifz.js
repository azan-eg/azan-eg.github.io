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
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
  function countOf(s) { return Q.a[s - 1].length; }
  function clampCur() {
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

  function renderHome() {
    var s = state();
    setTitle('حفظني');
    var doneToday = s.log[today()] && s.log[today()].done;
    body.innerHTML =
      '<div class="hfz-box">' +
        '<p class="hfz-lab">هتحفظ من</p>' +
        '<div class="hfz-now"><b>' + esc(suraName(s.cur.s)) + ' — آية ' + ar(s.cur.a) + '</b>' +
        '<button type="button" class="hfz-link" id="hfz-change">غيّر</button></div>' +
      '</div>' +
      '<div class="hfz-box">' +
        '<p class="hfz-lab">كام آية في اليوم؟</p>' +
        '<div class="hfz-chips" id="hfz-daily">' +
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
      '<button type="button" class="hfz-ghost" id="hfz-close2">بعدين</button>';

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

  function buildQuestions() {
    var st = state(), list = ctx.list, qs = [];
    var pool = list.slice();
    for (var k = 0; k < 5; k++) {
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
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function startTest() {
    stopAudio();
    ctx.qs = buildQuestions();
    ctx.qi = 0; ctx.score = 0;
    if (!ctx.qs.length) { finish(); return; }
    screen = 'test'; render();
  }

  function renderTest() {
    setTitle('اختبار سريع');
    var q = ctx.qs[ctx.qi];
    if (!q) return finish();
    var out = '<div class="hfz-stage"><div class="hfz-meta"><span>سؤال ' + ar(ctx.qi + 1) + ' من ' + ar(ctx.qs.length) + '</span><span>' + esc(suraName(q.s)) + '</span></div>' +
      '<p class="hfz-q">إيه الآية اللي بعد «' + esc(shorten(ayahText(q.s, q.a, false))) + '»؟</p>';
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
      if (ctx.qi < ctx.qs.length) render(); else finish();
    });
  }
  function shorten(t) { return t.length > 42 ? t.slice(0, 42) + '…' : t; }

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
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
