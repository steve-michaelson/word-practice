/** `d` is the definition, empty if there is none. `h` hides the word. `own` marks text not taken from Wiktionary. */
export type Entry = { w: string; d: string; h?: string; own?: boolean };
export type WordSet = { id: string; title: string; blurb: string; words: Entry[]; byLetter?: boolean };
export type Face = 'word' | 'definition';
export type GuessResult = 'found' | 'repeat' | 'wrong';

const SETS: { id: string; title: string; blurb: string; match: (w: string) => boolean; byLetter?: boolean }[] = [
  { id: 'two', title: 'Two-letter words', blurb: 'The first list to learn', match: (w) => w.length === 2 },
  { id: 'three', title: 'Three-letter words', blurb: 'Take them one letter at a time', match: (w) => w.length === 3, byLetter: true },
  { id: 'q-no-u', title: 'Q without U', blurb: 'No U anywhere in the word', match: (w) => w.includes('q') && !w.includes('u') },
  { id: 'q-late-u', title: 'Q with the U elsewhere', blurb: 'Has a U, but not right after the Q', match: (w) => /q(?!u)/.test(w) && w.includes('u') },
  { id: 'j', title: 'Short J words', blurb: 'Two and three letters', match: (w) => w.length <= 3 && w.includes('j') },
  { id: 'x', title: 'Short X words', blurb: 'Two and three letters', match: (w) => w.length <= 3 && w.includes('x') },
  { id: 'z', title: 'Short Z words', blurb: 'Two and three letters', match: (w) => w.length <= 3 && w.includes('z') },
  { id: 'vowels', title: 'Vowel dumps', blurb: 'Four letters, three or more vowels', match: (w) => w.length === 4 && (w.match(/[aeiou]/g)?.length ?? 0) >= 3 },
  { id: 'no-vowels', title: 'No vowels', blurb: 'No A, E, I, O, U or Y', match: (w) => !/[aeiouy]/.test(w) },
];

export function buildSets(entries: Entry[]): WordSet[] {
  return SETS.map(({ match, ...set }) => ({ ...set, words: entries.filter((e) => match(e.w)) }));
}

export function startingWith(words: Entry[], letter: string | null): Entry[] {
  return letter ? words.filter((e) => e.w.startsWith(letter)) : words;
}

const POINTS: Record<string, number> = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3,
  n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};
export const pointsFor = (letter: string) => POINTS[letter.toLowerCase()] ?? 0;

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function makeDeck(words: Entry[], known: Set<string>, skipKnown: boolean, size: number | null, random?: () => number): Entry[] {
  const pool = skipKnown ? words.filter((e) => !known.has(e.w)) : words;
  const deck = shuffle(pool, random);
  return size ? deck.slice(0, size) : deck;
}

export const normalize = (text: string) => text.toLowerCase().replace(/[^a-z]/g, '');

export function checkGuess(guess: string, answers: Set<string>, found: Set<string>): GuessResult {
  if (found.has(guess)) return 'repeat';
  return answers.has(guess) ? 'found' : 'wrong';
}

/** True when typing can be accepted without Return: nothing longer in the list starts with this text. */
export function isComplete(text: string, answers: Set<string>): boolean {
  if (!text) return false;
  let longest = 0;
  for (const w of answers) {
    if (w.length > text.length && w.startsWith(text)) return false;
    longest = Math.max(longest, w.length);
  }
  return answers.has(text) || text.length >= longest;
}

export const secondsLeft = (deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** What a timed test asks for: a set, or the words that can be made from some letters. */
export type Quiz = { setId: string; letter: string | null } | { letters: string; mode: AnagramMode };
export const testKey = (quiz: Quiz, minutes: number) =>
  'setId' in quiz ? `${quiz.setId}:${quiz.letter ?? '*'}:${minutes}` : `${quiz.mode}:${quiz.letters}:${minutes}`;

export type AnagramMode = 'anagram' | 'subanagram' | 'pangram';
export const ANAGRAM_MODES: { value: AnagramMode; label: string; help: string }[] = [
  { value: 'anagram', label: 'Anagrams', help: 'Words with exactly the same letters. STARE gives TEARS and RATES.' },
  { value: 'subanagram', label: 'Subanagrams', help: 'Words made from only some of the letters. STARE gives TEAR and RAT.' },
  { value: 'pangram', label: 'Pangrams', help: 'Words that use every letter at least once. Letters can repeat, but no others can be added. STARE gives STARTER and ARREST. Every anagram counts too.' },
];
export const MIN_LETTERS = 2;
export const MAX_LETTERS = 15;

/** `lexicon[n]` holds every n-letter word, in alphabetical order. */
export type Lexicon = (length: number) => string[];

const bit = (word: string, i: number) => 1 << (word.charCodeAt(i) - 97);
function mask(word: string): number {
  let m = 0;
  for (let i = 0; i < word.length; i++) m |= bit(word, i);
  return m;
}

/** Words that can be made from `letters`, longest first and then alphabetical. The letters themselves are left out. */
export function findWords(letters: string, mode: AnagramMode, lexicon: Lexicon): string[] {
  const n = letters.length;
  if (n < MIN_LETTERS || n > MAX_LETTERS) return [];
  const target = mask(letters);
  const have = new Array<number>(26).fill(0);
  for (let i = 0; i < n; i++) have[letters.charCodeAt(i) - 97]++;
  const fits = (word: string) => {
    let ok = true;
    let used = 0;
    for (; used < word.length && ok; used++) ok = --have[word.charCodeAt(used) - 97] >= 0;
    for (let i = 0; i < used; i++) have[word.charCodeAt(i) - 97]++;
    return ok;
  };
  const [from, to] = mode === 'anagram' ? [n, n] : mode === 'subanagram' ? [n - 1, MIN_LETTERS] : [MAX_LETTERS, MIN_LETTERS];
  const out: string[] = [];
  for (let length = from; length >= to; length--) {
    for (const word of lexicon(length)) {
      if (word !== letters && (mode === 'pangram' ? mask(word) === target : fits(word))) out.push(word);
    }
  }
  return out;
}

/** A random word of this length that has at least one answer, if one turns up in a reasonable number of tries. */
export function randomWord(length: number, mode: AnagramMode, lexicon: Lexicon, random: () => number = Math.random): string {
  const words = lexicon(length);
  let word = '';
  for (let tries = 0; tries < 60; tries++) {
    word = words[Math.floor(random() * words.length)];
    if (findWords(word, mode, lexicon).length) break;
  }
  return word;
}

/** Which word of the day belongs to this date. It changes at midnight, local time. */
export function dailyIndex(date: Date, count: number): number {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  return ((day % count) + count) % count;
}

/** Finds the word in a link such as wordpractice://word/stare. */
export const wordFromLink = (url: string | null | undefined) => url?.match(/^wordpractice:\/\/word\/([a-z]{2,15})$/)?.[1] ?? null;
