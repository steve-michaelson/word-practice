export type Entry = { w: string; d: string; h?: string };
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
export const testKey = (setId: string, letter: string | null, minutes: number) => `${setId}:${letter ?? '*'}:${minutes}`;
