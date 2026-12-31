import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildSets, checkGuess, clock, isComplete, makeDeck, normalize, secondsLeft, startingWith, type Entry } from './logic.ts';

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
  for (const e of entries) assert.ok(!new RegExp(`\\b${e.w}\\b`, 'i').test(e.h ?? e.d), e.w);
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
