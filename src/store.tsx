import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import rawDaily from './data/daily.json';
import rawDefinitions from './data/definitions.json';
import rawLexicon from './data/lexicon.json';
import rawWords from './data/words.json';
import { describe } from './definitions.ts';
import { buildSets, dailyIndex, findWords, startingWith, type AnagramMode, type Entry, type Face, type Lexicon, type Quiz } from './logic.ts';

export const entries = rawWords as Entry[];
export const sets = buildSets(entries);

// Each length is split the first time it is needed, so opening the app stays fast.
const split: string[][] = [];
export const lexicon: Lexicon = (n) => (split[n] ??= rawLexicon[n] ? rawLexicon[n].split(' ') : []);
const splitDefinitions: string[][] = [];
function rawDefinition(w: string): string | undefined {
  const words = lexicon(w.length);
  let low = 0;
  let high = words.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (words[mid] === w) return (splitDefinitions[w.length] ??= rawDefinitions[w.length].split('\n'))[mid];
    if (words[mid] < w) low = mid + 1;
    else high = mid - 1;
  }
  return undefined;
}
const byWord = new Map(entries.map((e) => [e.w, e]));
export const define = (w: string): Entry => byWord.get(w) ?? describe(w, rawDefinition);

const daily = rawDaily as [word: string, definition: string][];
export function wordOfTheDay(date = new Date()) {
  const [word, definition] = daily[dailyIndex(date, daily.length)];
  return { word, definition };
}

export const quizWords = (quiz: Quiz): Entry[] =>
  'setId' in quiz
    ? startingWith(getSet(quiz.setId).words, quiz.letter)
    : findWords(quiz.letters, quiz.mode, lexicon).map(define);

export const getSet = (id: string) => sets.find((s) => s.id === id)!;

const KEY = 'word-practice/v1';
type Saved = { known: string[]; best: Record<string, number>; face: Face; minutes: number; size: number | null; skipKnown: boolean; mode: AnagramMode; randomLength: number; notify: boolean; notifyHour: number };
const initial: Saved = { known: [], best: {}, face: 'word', minutes: 2, size: 20, skipKnown: true, mode: 'anagram', randomLength: 6, notify: false, notifyHour: 8 };

type Store = Omit<Saved, 'known'> & {
  known: Set<string>;
  update: (patch: Partial<Pick<Saved, 'face' | 'minutes' | 'size' | 'skipKnown' | 'mode' | 'randomLength' | 'notify' | 'notifyHour'>>) => void;
  setKnown: (word: string, known: boolean) => void;
  recordScore: (key: string, score: number) => void;
};
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    // Storage can be missing (for example in a locked-down web view). The app still works, it just forgets.
    AsyncStorage.getItem(KEY)
      .then((text) => { if (text) setSaved({ ...initial, ...JSON.parse(text) }); })
      .catch(() => {})
      .finally(() => { loaded.current = true; setReady(true); });
  }, []);
  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(saved)).catch(() => {});
  }, [saved]);

  const store = useMemo<Store>(() => ({
    ...saved,
    known: new Set(saved.known),
    update: (patch) => setSaved((s) => ({ ...s, ...patch })),
    setKnown: (word, known) =>
      setSaved((s) => ({ ...s, known: known ? [...new Set([...s.known, word])] : s.known.filter((w) => w !== word) })),
    recordScore: (key, score) =>
      setSaved((s) => (score > (s.best[key] ?? 0) ? { ...s, best: { ...s.best, [key]: score } } : s)),
  }), [saved]);
  return ready ? <Ctx.Provider value={store}>{children}</Ctx.Provider> : null;
}

export function useStore() {
  const store = useContext(Ctx);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}
