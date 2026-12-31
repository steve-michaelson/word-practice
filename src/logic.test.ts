import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { describe } from './definitions.ts';
import { buildSets, checkGuess, clock, dailyIndex, findWords, isComplete, makeDeck, normalize, randomWord, secondsLeft, startingWith, wordFromLink, type Entry } from './logic.ts';

const entries: Entry[] = JSON.parse(readFileSync(new URL('./data/words.json', import.meta.url), 'utf8'));
const sets = buildSets(entries);
const list = (id: string) => sets.find((s) => s.id === id)!.words.map((e) => e.w);

test('sets hold the expected words', () => {
  assert.equal(list('two').length, 107);
  assert.equal(list('three').length, 1078);
  assert.equal(list('q-no-u').length, 50);
  assert.ok(list('q-no-u').every((w) => w.includes('q') && !w.includes('u')));
  assert.deepEqual(list('q-late-u'), ['buqsha', 'buqshas', 'burqa', 'burqas', 'qiviut', 'qiviuts', 'suq', 'suqs', 'umiaq', 'umiaqs']);
  assert.ok(list('two').includes('qi') && list('j').includes('jo') && list('z').includes('za'));
  assert.ok(list('no-vowels').includes('crwth') && !list('no-vowels').includes('pyx'));
});

test('a definition shown on its own never contains its word', () => {
  for (const e of entries) assert.ok((e.h ?? e.d).length > 0 && !new RegExp(`\\b${e.w}\\b`, 'i').test(e.h ?? e.d), e.w);
});

test('decks skip known words, respect size and do not repeat', () => {
  const two = sets[0].words;
  const known = new Set(['aa', 'qi']);
  const deck = makeDeck(two, known, true, null);
  assert.equal(deck.length, 105);
  assert.equal(new Set(deck).size, 105);
  assert.equal(makeDeck(two, known, false, 20).length, 20);
  assert.ok(startingWith(two, 'a').every((e) => e.w[0] === 'a'));
});

test('guesses are found, repeated or wrong', () => {
  const answers = new Set(['qi', 'qis']);
  assert.equal(checkGuess('qi', answers, new Set()), 'found');
  assert.equal(checkGuess('qi', answers, new Set(['qi'])), 'repeat');
  assert.equal(checkGuess('qo', answers, new Set()), 'wrong');
  assert.equal(normalize(' Q i.'), 'qi');
});

test('typing is only accepted early when no longer answer is possible', () => {
  const answers = new Set(['qi', 'qis', 'qat']);
  assert.equal(isComplete('qi', answers), false);
  assert.equal(isComplete('qis', answers), true);
  assert.equal(isComplete('zz', answers), false);
  assert.equal(isComplete('zzz', answers), true);
  const two = new Set(list('two'));
  assert.equal(isComplete('a', two), false);
  assert.equal(isComplete('aa', two), true);
});

test('the clock counts down to zero from a fixed deadline', () => {
  assert.equal(secondsLeft(120_000, 0), 120);
  assert.equal(secondsLeft(120_000, 119_500), 1);
  assert.equal(secondsLeft(120_000, 500_000), 0);
  assert.equal(clock(120), '2:00');
  assert.equal(clock(5), '0:05');
});

const byLength: string[] = JSON.parse(readFileSync(new URL('./data/lexicon.json', import.meta.url), 'utf8'));
const lexicon = (n: number) => (byLength[n] ? byLength[n].split(' ') : []);

test('the full list holds every word that has a definition', () => {
  const all = new Set(byLength.flatMap((s) => s.split(' ')));
  assert.ok(entries.every((e) => all.has(e.w)));
  assert.ok(all.size > 160_000);
});

test('anagrams use every letter once and leave out the word itself', () => {
  assert.deepEqual(findWords('listen', 'anagram', lexicon), ['elints', 'enlist', 'inlets', 'silent', 'tinsel']);
  assert.deepEqual(findWords('letter', 'anagram', lexicon), []);
  assert.deepEqual(findWords('q', 'anagram', lexicon), []);
});

test('subanagrams respect how many of each letter there are', () => {
  const words = findWords('letter', 'subanagram', lexicon);
  assert.ok(words.includes('tree') && words.includes('ret'));
  assert.ok(!words.includes('teller') && !words.includes('settle') && !words.includes('letter'));
  assert.deepEqual(findWords('qi', 'subanagram', lexicon), []);
  const lengths = words.map((w) => w.length);
  assert.deepEqual(lengths, [...lengths].sort((a, b) => b - a));
});

test('pangrams use every letter and nothing else, with repeats allowed', () => {
  const words = findWords('note', 'pangram', lexicon);
  assert.ok(words.includes('tone') && words.includes('nonet'));
  assert.ok(words.every((w) => [...'note'].every((l) => w.includes(l)) && /^[note]+$/.test(w)));
});

test('a random word has the asked length and an answer', () => {
  for (const mode of ['anagram', 'subanagram', 'pangram'] as const) {
    const word = randomWord(6, mode, lexicon);
    assert.equal(word.length, 6);
    assert.ok(findWords(word, mode, lexicon).length > 0);
  }
});

test('inflections show their base word and hide themselves in hints', () => {
  const raw: Record<string, string> = { aa: '~rough lava', aas: '=s aa', tax: 'A tax is money', cats: '=s cat', wo: '=a woe', woe: 'sorrow' };
  const get = (w: string) => raw[w];
  assert.deepEqual(describe('aas', get), { w: 'aas', d: 'Plural of AA: Rough lava', h: 'Rough lava (plural)', own: true });
  assert.deepEqual(describe('tax', get), { w: 'tax', d: 'A tax is money', h: 'A ___ is money' });
  assert.deepEqual(describe('cats', get), { w: 'cats', d: 'Plural of CAT', h: '' });
  assert.equal(describe('inlets', () => '=s inlet|a small bay').d, 'Plural of INLET: A small bay');
  assert.equal(describe('wo', get).d, 'Another spelling of WOE: Sorrow');
  assert.equal(describe('zzzz', get).d, '');
});

test('the word of the day changes at local midnight and has answers in every list', () => {
  const daily: [string, string][] = JSON.parse(readFileSync(new URL('./data/daily.json', import.meta.url), 'utf8'));
  const at = (...a: [number, number, number, number, number]) => dailyIndex(new Date(...a), daily.length);
  assert.equal(at(2027, 0, 5, 0, 1), at(2027, 0, 5, 23, 59));
  assert.equal((at(2027, 0, 5, 23, 59) + 1) % daily.length, at(2027, 0, 6, 0, 0));
  assert.equal(new Set(daily.map(([w]) => w)).size, daily.length);
  for (const [w, d] of daily.slice(0, 40)) {
    assert.ok(d.length > 15 && findWords(w, 'anagram', lexicon).length > 0 && findWords(w, 'pangram', lexicon).length > 0);
  }
});

test('only word links open a word', () => {
  assert.equal(wordFromLink('wordpractice://word/stare'), 'stare');
  assert.equal(wordFromLink('wordpractice://word/../x'), null);
  assert.equal(wordFromLink('https://example.com/word/stare'), null);
  assert.equal(wordFromLink(null), null);
});
