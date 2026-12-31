import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { checkGuess, clock, isComplete, normalize, secondsLeft, startingWith, testKey } from '../logic.ts';
import type { Props } from '../nav.ts';
import { getSet, useStore } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Button, EntryRow } from '../ui.tsx';

export function Test({ navigation, route }: Props<'Test'>) {
  const { setId, letter, minutes } = route.params;
  const t = useTheme();
  const store = useStore();
  const headerHeight = useHeaderHeight();
  const { bottom } = useSafeAreaInsets();
  const words = useMemo(() => startingWith(getSet(setId).words, letter), [setId, letter]);
  const answers = useMemo(() => new Set(words.map((e) => e.w)), [words]);
  const key = testKey(setId, letter, minutes);

  const [deadline, setDeadline] = useState(() => Date.now() + minutes * 60_000);
  const [left, setLeft] = useState(minutes * 60);
  const [found, setFound] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);
  const [done, setDone] = useState(false);
  const [previousBest, setPreviousBest] = useState(() => store.best[key]);

  // Counting from a fixed deadline keeps the clock right when the app goes to the background.
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => {
      const s = secondsLeft(deadline, Date.now());
      setLeft(s);
      if (s === 0) setDone(true);
    }, 200);
    return () => clearInterval(id);
  }, [deadline, done]);

  const { recordScore } = store;
  useEffect(() => {
    if (!done) return;
    recordScore(key, found.length);
    AccessibilityInfo.announceForAccessibility(`Test over. ${found.length} of ${words.length} words.`);
    // Runs once when the test ends.
  }, [done]);

  const submit = (guess: string) => {
    setText('');
    if (!guess || Date.now() >= deadline) return;
    const upper = guess.toUpperCase();
    const result = checkGuess(guess, answers, new Set(found));
    if (result === 'found') {
      const next = [guess, ...found];
      setFound(next);
      setNote({ text: upper, good: true });
      if (next.length === words.length) setDone(true);
    } else setNote({ text: result === 'repeat' ? `You already have ${upper}` : `${upper} isn’t in this list`, good: false });
  };
  const change = (raw: string) => {
    const guess = normalize(raw);
    if (isComplete(guess, answers)) submit(guess);
    else setText(guess.toUpperCase());
  };
  const again = () => {
    setPreviousBest(store.best[key]);
    setFound([]); setText(''); setNote(null); setLeft(minutes * 60);
    setDeadline(Date.now() + minutes * 60_000);
    setDone(false);
  };

  if (done) {
    const got = new Set(found);
    const missed = words.filter((e) => !got.has(e.w));
    return (
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <Text accessibilityRole="header" style={{ fontSize: 30, fontWeight: '700', color: t.ink }}>{found.length} of {words.length}</Text>
        <Text style={{ fontSize: 16, color: t.soft }}>
          {found.length === words.length ? `You named every word with ${clock(left)} to spare.`
            : previousBest === undefined ? 'That’s your first score for this test.'
            : found.length > previousBest ? `New best. Your last best was ${previousBest}.`
            : `Your best is ${previousBest}.`}
        </Text>
        {missed.length > 0 && <Button label="Study the words you missed" onPress={() => navigation.replace('Cards', { setId, letter, only: missed.map((e) => e.w) })} />}
        <Button kind="plain" label="Try again" onPress={again} />
        {missed.length > 0 && <Text accessibilityRole="header" style={{ marginTop: 8, fontSize: 20, fontWeight: '700', color: t.ink }}>Missed ({missed.length})</Text>}
        <View>{missed.map((e) => <EntryRow key={e.w} word={e.w} definition={e.d} found={false} />)}</View>
        {found.length > 0 && <Text accessibilityRole="header" style={{ marginTop: 8, fontSize: 20, fontWeight: '700', color: t.ink }}>Named ({found.length})</Text>}
        <View>{words.filter((e) => got.has(e.w)).map((e) => <EntryRow key={e.w} word={e.w} definition={e.d} />)}</View>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={headerHeight} style={{ flex: 1 }}>
      <View style={{ flex: 1, padding: 16, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text accessibilityLabel={`${left} seconds left`} style={{ fontSize: 40, fontWeight: '700', fontVariant: ['tabular-nums'], color: left <= 10 ? t.bad : t.ink }}>{clock(left)}</Text>
          <Text style={{ fontSize: 20, fontWeight: '600', color: t.soft, fontVariant: ['tabular-nums'] }}>{found.length} of {words.length}</Text>
        </View>
        <TextInput autoFocus value={text} onChangeText={change} onSubmitEditing={() => submit(normalize(text))} submitBehavior="submit"
          accessibilityLabel="Type a word" placeholder="Type a word" placeholderTextColor={t.soft} autoCapitalize="characters" autoCorrect={false} autoComplete="off" spellCheck={false} returnKeyType="done" keyboardType={Platform.OS === 'ios' ? 'ascii-capable' : 'default'}
          style={{ minHeight: 60, borderRadius: 14, borderWidth: 2, borderColor: t.accent, backgroundColor: t.card, color: t.ink, fontSize: 26, fontWeight: '700', letterSpacing: 2, paddingHorizontal: 16 }} />
        <Text accessibilityLiveRegion="polite" style={{ minHeight: 22, fontSize: 16, fontWeight: '600', color: note?.good ? t.good : t.bad }}>{note ? (note.good ? `✓ ${note.text}` : note.text) : ''}</Text>
        <ScrollView keyboardShouldPersistTaps="always" style={{ flex: 1 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {found.map((w) => (
            <Text key={w} style={{ overflow: 'hidden', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 16, fontWeight: '700', backgroundColor: t.tile, color: t.tileInk }}>{w.toUpperCase()}</Text>
          ))}
        </ScrollView>
        <Button kind="plain" label="End test" onPress={() => setDone(true)} />
      </View>
    </KeyboardAvoidingView>
  );
}
