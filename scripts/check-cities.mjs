/* فحص إحداثيات المدن: كل مدينة لازم تكون مطابقة للمرجع (cities-ref.json)
   وجوه حدود محافظتها. الاستخدام: node scripts/check-cities.mjs [app.js] */
import fs from 'fs';
import path from 'path';

const appPath = process.argv[2] || 'app.js';
const here = path.dirname(new URL(import.meta.url).pathname);
const ref = JSON.parse(fs.readFileSync(path.join(here, 'cities-ref.json'), 'utf8'));
const src = fs.readFileSync(appPath, 'utf8');
const i = src.indexOf('var CITY_GROUPS');
if (i < 0) { console.error('مفيش CITY_GROUPS في ' + appPath); process.exit(1); }
const j = src.indexOf('var ', i + 20);
const blk = src.slice(i, j);

const groups = [];
const gre = /label:\s*'([^']+)',\s*cities:\s*\[([\s\S]*?)\]/g;
let m;
while ((m = gre.exec(blk))) {
  const cities = [];
  const cre = /name:\s*'([^']+)',\s*lat:\s*(-?[\d.]+),\s*lng:\s*(-?[\d.]+)/g;
  let c;
  while ((c = cre.exec(m[2]))) cities.push({ name: c[1], lat: +c[2], lng: +c[3] });
  groups.push({ gov: m[1], cities });
}

const dist = (a, b, c, d) => {
  const R = 6371, p = Math.PI / 180;
  const x = Math.sin(p * (c - a) / 2) ** 2 + Math.cos(p * a) * Math.cos(p * c) * Math.sin(p * (d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

const problems = [];
const seen = new Map();
const refMap = new Map(ref.map(r => [r.gov + '|' + r.name, r]));

for (const g of groups) {
  const box = { minLat: 99, maxLat: -99, minLng: 999, maxLng: -999 };
  for (const c of g.cities) {
    const k = g.gov + '|' + c.name;
    if (seen.has(k)) problems.push(`مدينة مكررة: ${k}`);
    seen.set(k, c);
    const r = refMap.get(k);
    if (!r) { problems.push(`مدينة مش في المرجع: ${k}`); continue; }
    const d = dist(r.lat, r.lng, c.lat, c.lng);
    if (d > 2) problems.push(`إحداثيات غلط: ${k} — الفرق ${d.toFixed(1)} كم عن المرجع (${r.lat},${r.lng})`);
  }
  for (const c of g.cities) {
    box.minLat = Math.min(box.minLat, c.lat); box.maxLat = Math.max(box.maxLat, c.lat);
    box.minLng = Math.min(box.minLng, c.lng); box.maxLng = Math.max(box.maxLng, c.lng);
  }
  /* كل مدينة جوه صندوق محافظتها + هامش 0.35 درجة (حوالي 35-40 كم) */
  const M = 0.35;
  for (const c of g.cities) {
    if (c.lat < box.minLat - M || c.lat > box.maxLat + M || c.lng < box.minLng - M || c.lng > box.maxLng + M) {
      problems.push(`بره حدود المحافظة: ${g.gov}|${c.name} (${c.lat},${c.lng})`);
    }
  }
}

for (const r of ref) if (!seen.has(r.gov + '|' + r.name)) problems.push(`مدينة ناقصة من app.js: ${r.gov}|${r.name}`);

const total = groups.reduce((s, g) => s + g.cities.length, 0);
if (problems.length) {
  console.log(`فحص المدن: ${problems.length} مشكلة من ${total} مدينة`);
  problems.forEach(p => console.log('  ✗ ' + p));
  process.exit(1);
}
console.log(`فحص المدن: تمام — ${total} مدينة في ${groups.length} محافظة، كلها مطابقة للمرجع وجوه حدود محافظتها.`);
