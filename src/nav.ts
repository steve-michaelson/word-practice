import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type Routes = {
  Home: undefined;
  Set: { setId: string };
  /** `only` limits the deck to these words, for example the ones missed in a test. */
  Cards: { setId: string; letter: string | null; only?: string[] };
  Test: { setId: string; letter: string | null; minutes: number };
  List: { setId: string; letter: string | null };
};
export type Props<K extends keyof Routes> = NativeStackScreenProps<Routes, K>;
