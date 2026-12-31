import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import rawWords from './data/words.json';
import { buildSets, type Entry, type Face } from './logic.ts';

export const entries = rawWords as Entry[];
export const sets = buildSets(entries);
export const getSet = (id: string) => sets.find((s) => s.id === id)!;

const KEY = 'word-practice/v1';
type Saved = { known: string[]; best: Record<string, number>; face: Face; minutes: number; size: number | null; skipKnown: boolean };
const initial: Saved = { known: [], best: {}, face: 'word', minutes: 2, size: 20, skipKnown: true };

type Store = Omit<Saved, 'known'> & {
  known: Set<string>;
  update: (patch: Partial<Pick<Saved, 'face' | 'minutes' | 'size' | 'skipKnown'>>) => void;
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
