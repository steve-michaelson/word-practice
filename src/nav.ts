import { createNavigationContainerRef } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Quiz } from './logic.ts';

export type Routes = {
  Home: undefined;
  Set: { setId: string };
  /** `only` limits the deck to these words, for example the ones missed in a test. */
  Cards: { setId: string; letter: string | null; only?: string[] };
  Test: { quiz: Quiz; minutes: number };
  /** `word` fills in the starting letters, for example from a flash card. */
  Anagrams: { word?: string; daily?: boolean } | undefined;
  Sources: undefined;
  List: { setId: string; letter: string | null };
};
export type Props<K extends keyof Routes> = NativeStackScreenProps<Routes, K>;
export const navigationRef = createNavigationContainerRef<Routes>();
