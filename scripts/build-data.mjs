// Turns data-src/*.txt into src/data/words.json (the words in the sets),
// src/data/lexicon.json (every word, grouped by length) and src/data/definitions.json, and fails on any inconsistency.
// Line format: word|definition, or word|=KIND base (see KINDS in src/definitions.ts).
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe } from '../src/definitions.ts';
import { findWords, shuffle } from '../src/logic.ts';
const root = new URL('..', import.meta.url);
const read = (f) =>
  readFileSync(new URL(`data-src/${f}.txt`, root), 'utf8').trim().split('\n').map((l) => l.split('|'));
const main = ['two', 'three-a-f', 'three-g-m', 'three-n-z', 'extra'].flatMap(read);
const defs = new Map([...read('bases'), ...main]);
const errors = [];
const seen = new Set();
for (const [w, d] of main) {
  if (!/^[a-z]{2,9}$/.test(w)) errors.push(`bad word: ${w}`);
  if (seen.has(w)) errors.push(`duplicate: ${w}`);
  seen.add(w);
  if (!d) errors.push(`no definition: ${w}`);
}
const wiktionary = new Map(
  gunzipSync(readFileSync(new URL('data-src/wiktionary.txt.gz', root))).toString().trim().split('\n')
    .map((l) => [l.slice(0, l.indexOf('|')), l.slice(l.indexOf('|') + 1)]),
);
// Wiktionary first, then the definitions written for this app.
const stored = (w) => wiktionary.get(w) ?? (defs.has(w) ? (defs.get(w).startsWith('=') ? defs.get(w) : `~${defs.get(w)}`) : undefined);
const words = main.map(([w]) => describe(w, stored)).sort((a, b) => (a.w < b.w ? -1 : 1));
for (const x of words) if (!(x.h ?? x.d)) errors.push(`no usable definition: ${x.w}`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
writeFileSync(new URL('src/data/words.json', root), '[\n' + words.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');

// The full list only has spellings. Fifteen letters is the width of the board.
const lines = (f) => readFileSync(new URL(`data-src/${f}.txt`, root), 'utf8').trim().split('\n');
const excluded = new Set(lines('excluded'));
const all = [...new Set([...lines('enable'), ...words.map((x) => x.w)])]
  .filter((w) => /^[a-z]{2,15}$/.test(w) && !excluded.has(w))
  .sort();
const byLength = Array.from({ length: 16 }, (_, n) => all.filter((w) => w.length === n).join(' '));
writeFileSync(new URL('src/data/lexicon.json', root), JSON.stringify(byLength, null, 0).replaceAll('","', '",\n"') + '\n');
// Definitions in the same order as the words, so the app can look them up by position.
const defined = Array.from({ length: 16 }, (_, n) => all.filter((w) => w.length === n).map((w) => stored(w) ?? '').join('\n'));
writeFileSync(new URL('src/data/definitions.json', root), JSON.stringify(defined, null, 1) + '\n');

// Words of the day: six to eight letters, a real definition, at least one anagram and plenty of shorter words.
const RUDE = /vulgar|offensive|slur|derogatory|pejorative|sex|genital|prostitut|penis|vagina|breast|rape|excrement|feces|faeces|semen|anus|\barse|murder|suicide|racial|ethnic|nazi|cannabis|cocaine|heroin/i;
const DULL = /^\(?[^)]*(obsolete|archaic|rare|dialect)|alternative|spelling of|synonym of|abbreviation|clipping|obsolete|…$|see also/i;
const lexicon = (n) => (byLength[n] ? byLength[n].split(' ') : []);
const signature = (w) => [...w].sort().join('');
const groups = new Map();
for (const w of all) groups.set(signature(w), (groups.get(signature(w)) ?? 0) + 1);
let seed = 20270101;
const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const daily = [];
for (const w of shuffle([6, 7, 8].flatMap(lexicon), random)) {
  const raw = wiktionary.get(w);
  if (!raw || /^=/.test(raw) || raw.length < 20 || RUDE.test(raw) || DULL.test(raw) || groups.get(signature(w)) < 2) continue;
  if (findWords(w, 'subanagram', lexicon).length < 25) continue;
  daily.push([w, describe(w, stored).d]);
  if (daily.length === 1461) break; // four years
}
writeFileSync(new URL('src/data/daily.json', root), '[\n' + daily.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(`${daily.length} words of the day`);
const count = all.filter((w) => stored(w)).length;
console.log(`${words.length} words in sets, ${words.filter((x) => !x.own).length} of them defined from Wiktionary`);
console.log(`${all.length} words in all, ${count} with definitions (${((count / all.length) * 100).toFixed(1)}%)`);
