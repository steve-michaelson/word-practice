// Picks one short definition per word from an Open Dictionary (Wiktionary) download.
//   node scripts/import-wiktionary.mjs <folder with aa.json, ab.json, ...>
// The folder can also hold kaikki.json, from extract-kaikki.py.
// Writes data-src/wiktionary.txt.gz. Lines are word|definition or word|=KIND base (see src/definitions.ts).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = new URL('..', import.meta.url);
const src = (f) => readFileSync(new URL(`data-src/${f}.txt`, root), 'utf8').trim().split('\n');
const dir = process.argv[2];
const dict = new Map();
for (const f of readdirSync(dir)) {
  if (!/^([a-z]{2}|kaikki)\.json$/.test(f)) continue;
  for (const [w, e] of Object.entries(JSON.parse(readFileSync(join(dir, f), 'utf8')))) dict.set(w, e);
}
// The app's own short definitions say which meaning is the playable one.
const own = new Map(['two', 'three-a-f', 'three-g-m', 'three-n-z', 'extra'].flatMap(src).map((l) => l.split('|')));
// Words where the automatic pick lands on a wrong or minor meaning, so the app's own definition is used.
const KEEP_OWN = new Set(src('keep-own'));
const words = new Set([...src('enable'), ...own.keys()].filter((w) => /^[a-z]{2,15}$/.test(w)));

const GRAMMAR = /^(also |now |usually |chiefly |often |sometimes |mostly )*(in)?transitive$|^(ambi|di)transitive$|^(usually |chiefly |often )?(un)?countable( (and|or) uncountable)?$|^not comparable$|^comparable$|^attributive$|^of a person$/;
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', ndash: '–', mdash: '—', apos: "'" };
function clean(s) {
  s = s.replace(/<(math|chem)>.*?<\/\1>/g, '').replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&(\w+);/g, (m, n) => NAMED[n] ?? m)
    .replace(/[|{}[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = s.match(/^\(([^()]*)\)\s*/);
  if (m) {
    const labels = m[1].split(/,\s*/).filter((l) => l && !GRAMMAR.test(l));
    s = (labels.length ? `(${labels.join(', ')}) ` : '') + s.slice(m[0].length);
  }
  if (s.length > 170) {
    const cut = s.slice(0, 170);
    const at = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
    s = at > 50 ? cut.slice(0, at) : `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:(]+$/, '')}…`;
  }
  return s.replace(/[.:;,\s]+$/, '');
}
const FORMS = [
  [/^plural (?:form )?of ([a-z]+)$/i, 's'],
  [/^third-person singular (?:simple )?present (?:indicative )?(?:form )?of ([a-z]+)$/i, 'v'],
  [/^(?:simple )?past(?: tense)?(?: and past participle)?(?: form)? of ([a-z]+)$/i, 'p'],
  [/^past participle of ([a-z]+)$/i, 'p'],
  [/^present participle(?: and gerund)? of ([a-z]+)$/i, 'g'],
  [/^comparative (?:form )?(?:degree )?of ([a-z]+)(?:: more.*)?$/i, 'c'],
  [/^superlative (?:form )?(?:degree )?of ([a-z]+)(?:: most.*)?$/i, 't'],
  [/^(?:alternative|archaic|obsolete|dated|nonstandard) (?:spelling|form) of ([a-z]+)$/i, 'a'],
];
const POOR = /^\((?:[^)]*\b(?:obsolete|archaic|computing|internet|vulgar|slang|rare|dialect\w*)\b[^)]*)\)|^(?:initialism|abbreviation|acronym|clipping|misspelling|eye dialect|obsolete|archaic|alternative|nonstandard|contraction|the name of|a surname)\b/i;
const STOP = new Set('a an the of or and to in on for with by from as is used also that it its at one be'.split(' '));
const bag = (s) => new Set(s.toLowerCase().match(/[a-z]+/g)?.filter((w) => !STOP.has(w)).map((w) => w.replace(/(?:ing|ed|es|s)$/, '')) ?? []);

function senses(w) {
  return (dict.get(w)?.etymologies ?? []).flatMap((e) => e.partsOfSpeech)
    .filter((p) => !/Proper|Symbol|fix|Punctuation/.test(p.partOfSpeech))
    .flatMap((p) => p.senses.map((s) => ({ pos: p.partOfSpeech, raw: s.sense.trim(), text: clean(s.sense) })))
    .filter((s) => s.text.length > 1 && !/^\([^)]*\)?$/.test(s.text) && !/:$/.test(s.raw));
}
const encode = (w, text) => {
  for (const [re, kind] of FORMS) {
    // "(UK) plural of x (“gloss”)" is still just a plural. Spelling notes keep their gloss, which is often the only meaning.
    const m = (kind === 'a' ? text : text.replace(/^\([^)]*\) /, '').replace(/ \([^)]*\)$/, '')).match(re);
    if (m && m[1].toLowerCase() !== w) return `=${kind} ${m[1].toLowerCase()}`;
  }
  return text;
};
const pickedPos = new Map();
function pick(w) {
  const all = senses(w);
  if (!all.length || KEEP_OWN.has(w)) return null;
  const mine = own.get(w);
  if (mine?.startsWith('=')) return mine;
  if (mine) {
    const want = bag(mine);
    let best = null;
    all.forEach((s, i) => {
      let score = 0;
      for (const x of bag(s.text)) if (want.has(x)) score++;
      score -= (POOR.test(s.text) ? 0.5 : 0) + i * 0.01;
      if (!best || score > best.score) best = { ...s, score };
    });
    if (best.score < 0.4) return null;
    pickedPos.set(w, best.pos);
    return encode(w, best.text);
  }
  const first = all.find((s) => !POOR.test(s.text)) ?? all[0];
  pickedPos.set(w, first.pos);
  return encode(w, first.text);
}
const out = new Map();
for (const w of words) { const d = pick(w); if (d) out.set(w, d); }

// Inflections that Wiktionary's download leaves out, when the base word is there.
const real = (b) => b.length > 2 && out.has(b) && !out.get(b).startsWith('=');
const pos = (b, p) => dict.get(b)?.etymologies.some((e) => e.partsOfSpeech.some((x) => x.partOfSpeech === p));
const stems = (s) => [s, `${s}e`, s.replace(/i$/, 'y'), s.replace(/(.)\1$/, '$1')];
const NEED = { s: 'Noun', v: 'Verb', p: 'Verb', g: 'Verb', c: 'Adjective', t: 'Adjective' };
let filled = 0;
for (const w of words) {
  if (out.has(w) || own.has(w)) continue;
  const tries = [];
  const m = w.match(/^(.+?)(ies|es|s|ed|ing|er|est)$/);
  for (const [end, kinds] of [['s', 'sv'], ['es', 'sv'], ['ed', 'p'], ['ing', 'g'], ['er', 'c'], ['est', 't']]) {
    if (!w.endsWith(end)) continue;
    for (const b of stems(w.slice(0, -end.length))) for (const k of kinds) tries.push([b, k]);
  }
  const hit = m && tries.find(([b, k]) => b !== w && real(b) && pos(b, NEED[k]));
  if (hit) { out.set(w, `=${hit[1]} ${hit[0]}`); filled++; }
}
// INLETS needs the noun meaning of INLET. Where the base word was given another kind of meaning, store the right one too.
for (const [w, d] of out) {
  const m = d.match(/^=(\w) (\w+)$/);
  if (!m || !NEED[m[1]] || !pickedPos.has(m[2]) || pickedPos.get(m[2]) === NEED[m[1]]) continue;
  const fit = senses(m[2]).filter((s) => s.pos === NEED[m[1]] && encode(m[2], s.text) === s.text);
  const best = fit.find((s) => !POOR.test(s.text)) ?? fit[0];
  if (best) out.set(w, `${d}|${best.text}`);
}
const lines = [...out].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([w, d]) => `${w}|${d}`);
writeFileSync(new URL('data-src/wiktionary.txt.gz', root), gzipSync(lines.join('\n') + '\n', { level: 9 }));
console.log(`${out.size} of ${words.size} words defined (${filled} worked out as inflections)`);
console.log(`own words without a match: ${[...own.keys()].filter((w) => !out.has(w)).join(' ')}`);
