/* فحص آلي لمولّد أسئلة «حفظني» على المصحف كله.
   بيقرأ quran.js وhifz.js من نفس الريبو، ويسحب دوال التوليد من الكود الفعلي
   (مش نسخة مكررة) عشان الفحص يمشي على اللي بيتنشر بالظبط.
   التشغيل: node scripts/check-hifz-questions.mjs */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const quranSrc = fs.readFileSync(path.join(root, 'quran.js'), 'utf8');
const hifzSrc = fs.readFileSync(path.join(root, 'hifz.js'), 'utf8');

const win = {};
new Function('window', quranSrc)(win);
const Q = win.QURAN;
if (!Q || !Q.a || !Q.n) { console.error('quran.js: مفيش QURAN'); process.exit(1); }

/* سحب كل دوال الملف (تعريفات بس — مش بتتنفّذ) عشان الفحص يمشي على الكود الحقيقي */
function allFunctions(src) {
  const out = [];
  const re = /^\s{2}function\s+([\w$]+)\s*\(/gm;
  let m;
  while ((m = re.exec(src))) {
    let i = src.indexOf('{', m.index), depth = 0, j = i;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) { j++; break; } }
    }
    out.push(src.slice(m.index, j));
  }
  return out.join('\n');
}

/* ثوابت على مستوى الملف بتستخدمها الدوال المسحوبة */
const consts = (hifzSrc.match(/^\s*var EXDIA = .*$/m) || ['var EXDIA = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08F0-\u08FF]/g;'])[0];

const state = 'var BSMN = null;\n';

const names = ['countOf', 'ayahText', 'suraName', 'shuffle', 'norm', 'exWords', 'isBsmPart', 'usableAyah', 'numOpts', 'numOptsLoose', 'bsmNorm', 'nearText', 'reviewQ'];
const body = allFunctions(hifzSrc);
const api = new Function('Q', consts + '\n' + state + body + '\nreturn {' + names.join(',') + '};')(Q);

const nrm = (s) => String(s || '').replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u08F0-\u08FF]/g, '').replace(/\s+/g, ' ').trim();

let total = 0, generated = 0, firstType = 0, nextType = 0;
const skipped = {};
const problems = [];
function bad(kind, s, a, extra) {
  if (problems.length < 40) problems.push({ kind, s, a, extra });
  problems.push && (problems.count = (problems.count || 0) + 1);
}

for (let s = 1; s <= 114; s++) {
  const n = api.countOf(s);
  for (let a = 1; a <= n; a++) {
    total++;
    for (const loose of [false, true]) {
      const q = api.reviewQ({ s, a }, loose);
      if (!q) continue;
      generated++;
      if (q.type === 'first') firstType++; else nextType++;
      const correctText = nrm(api.ayahText(q.s, q.correct, false));
      const opts = (q.opts || []).map((x) => nrm(api.ayahText(q.s, x, false)));
      const tag = (loose ? 'loose ' : 'strict ') + s + ':' + a;
      if (!q.opts || !q.opts.includes(q.correct)) bad('answer-not-in-options', s, a, tag);
      if (q.correct < 1 || q.correct > n) bad('answer-out-of-surah', s, a, tag);
      const uniq = new Set(opts);
      if (uniq.size !== opts.length) bad('duplicate-option-text', s, a, tag);
      const sameAsCorrect = opts.filter((t) => t === correctText).length;
      if (sameAsCorrect !== 1) bad('correct-text-count-' + sameAsCorrect, s, a, tag);
      if (q.opts.length < 2) bad('fewer-than-2-options', s, a, tag);
      if (q.type !== 'first' && api.isBsmPart(q.stemS || q.s, q.stem || q.a)) bad('basmala-stem', s, a, tag);
      if (q.type !== 'first' && q.stem === q.correct) bad('stem-equals-answer', s, a, tag);
      for (const t of opts) {
        if (t && t !== correctText && (t.includes(correctText) || correctText.includes(t))) bad('option-contains-answer', s, a, tag);
      }
    }
    const q1 = api.reviewQ({ s, a }, false);
    if (!q1) { skipped['no-question'] = (skipped['no-question'] || 0) + 1; (skipped.list = skipped.list || []).push(s + ':' + a); }
  }
}

const counts = problems.count || 0;
console.log(JSON.stringify({
  ayahs: total,
  generated_questions: generated,
  first_ayah_questions: firstType,
  next_ayah_questions: nextType,
  ayahs_without_question: skipped['no-question'] || 0,
  without_question_list: (skipped.list || []).slice(0, 10),
  problems: counts,
  samples: problems.slice(0, 12)
}, null, 2));
process.exit(counts ? 1 : 0);
