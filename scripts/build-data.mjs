// Turns data-src/*.txt into src/data/words.json, and fails on any inconsistency.
// Line format: word|definition, or word|=KIND base (s plural, v verb form, p past tense).
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const read = (f) =>
  readFileSync(new URL(`data-src/${f}.txt`, root), 'utf8').trim().split('\n').map((l) => l.split('|'));
const main = ['two', 'three-a-f', 'three-g-m', 'three-n-z', 'extra'].flatMap(read);
const defs = new Map([...read('bases'), ...main]);
const LABEL = {
  s: ['plural', (b) => `Plural of ${b}`],
  v: ['verb form', (b) => `Third-person form of ${b}`],
  p: ['past tense', (b) => `Past tense of ${b}`],
};
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const errors = [];
const seen = new Set();
const words = main.map(([w, d]) => {
  if (!/^[a-z]{2,9}$/.test(w)) errors.push(`bad word: ${w}`);
  if (seen.has(w)) errors.push(`duplicate: ${w}`);
  seen.add(w);
  if (!d) { errors.push(`no definition: ${w}`); return {}; }
  // "d" is shown with the word; "h" (hint) is shown alone, so it must never contain the word.
  let out = { w, d: cap(d) };
  const m = d.match(/^=([svp]) (\w+)$/);
  if (m) {
    const base = defs.get(m[2]);
    if (!base || base.startsWith('=')) { errors.push(`bad base for ${w}: ${m[2]}`); return {}; }
    const [tag, label] = LABEL[m[1]];
    out = { w, d: `${label(m[2].toUpperCase())}: ${base}`, h: `${cap(base)} (${tag})` };
  } else if (d.startsWith('=')) errors.push(`bad code: ${w}`);
  if (new RegExp(`\\b${w}\\b`, 'i').test(out.h ?? out.d)) errors.push(`definition gives away: ${w} | ${out.h ?? out.d}`);
  return out;
});
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
words.sort((a, b) => (a.w < b.w ? -1 : 1));
writeFileSync(new URL('src/data/words.json', root), '[\n' + words.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(`${words.length} words`);
