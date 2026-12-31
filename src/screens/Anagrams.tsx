import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ANAGRAM_MODES, findWords, MAX_LETTERS, MIN_LETTERS, normalize, randomWord, testKey, type AnagramMode } from '../logic.ts';
import { DailyReminder } from './DailyReminder.tsx';
import type { Props } from '../nav.ts';
import { define, lexicon, useStore } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Button, Choice, EntryRow, Panel, Stepper, Tiles, WiktionaryLink } from '../ui.tsx';

export function Anagrams({ navigation, route }: Props<'Anagrams'>) {
  const daily = route.params?.daily;
  const t = useTheme();
  const store = useStore();
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [text, setText] = useState(route.params?.word ?? '');
  const [listed, setListed] = useState(false);
  const [info, setInfo] = useState(false);
  const { mode, minutes, randomLength } = store;
  // Searching the full list can lag behind fast typing, so it runs on a deferred copy.
  const letters = useDeferredValue(text);
  const ready = letters.length >= MIN_LETTERS;
  const found = useMemo(
    () => Object.fromEntries(ANAGRAM_MODES.map((m) => [m.value, findWords(letters, m.value, lexicon)])) as Record<AnagramMode, string[]>,
    [letters],
  );
  const words = useMemo(() => (listed ? found[mode].map(define) : []), [found, listed, mode]);
  const total = found[mode].length;
  const isWord = useMemo(() => lexicon(letters.length).includes(letters), [letters]);
  const entry = useMemo(() => (isWord ? define(letters) : null), [isWord, letters]);
  const best = store.best[testKey({ letters, mode }, minutes)];
  const modeLabel = ANAGRAM_MODES.find((m) => m.value === mode)!.label;
  const change = (word: string) => { setText(word); setListed(false); };
  const soft = { fontSize: 15, lineHeight: 21, color: t.soft };

  const header = (
    <View style={{ gap: 16, paddingBottom: 8 }}>
      {!daily && (
        <Panel>
          <TextInput accessibilityLabel="Your word or letters" placeholder="Type a word" placeholderTextColor={t.soft} value={text.toUpperCase()} onChangeText={(v) => change(normalize(v).slice(0, MAX_LETTERS))}
            autoCapitalize="characters" autoCorrect={false} autoComplete="off" spellCheck={false} returnKeyType="done"
            style={{ minHeight: 56, borderRadius: 12, borderWidth: 1, borderColor: t.line, backgroundColor: t.bg, color: t.ink, fontSize: 22, fontWeight: '700', letterSpacing: 2, paddingHorizontal: 14 }} />
          <Stepper value={randomLength} min={3} max={10} label={`${randomLength} letters`} onChange={(v) => store.update({ randomLength: v })} />
          <Button kind="plain" label={`Pick a random ${randomLength}-letter word`} onPress={() => change(randomWord(randomLength, mode, lexicon))} />
        </Panel>
      )}
      {ready && (
        <Panel>
          <Tiles word={letters} size={Math.min(48, (Math.min(width, 640) - 66) / letters.length - 4)} />
          {entry?.d ? <Text style={{ fontSize: 17, lineHeight: 24, textAlign: 'center', color: t.ink }}>{entry.d}</Text> : null}
          {!isWord && <Text style={[soft, { textAlign: 'center' }]}>{letters.toUpperCase()} isn’t in the word list, but you can still use its letters.</Text>}
          {entry?.d && !entry.own ? <WiktionaryLink word={letters} /> : null}
        </Panel>
      )}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: t.ink }}>Words to find</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="What these mean" accessibilityState={{ expanded: info }} aria-expanded={info} onPress={() => setInfo(!info)} hitSlop={8}
            style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: t.accent, backgroundColor: info ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Text allowFontScaling={false} style={{ fontSize: 15, lineHeight: 19, fontWeight: '700', color: info ? t.onAccent : t.accent }}>i</Text>
            </View>
          </Pressable>
        </View>
        {info && (
          <Panel>
            {ANAGRAM_MODES.map((m) => (
              <View key={m.value} style={{ gap: 2 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: t.ink }}>{m.label}</Text>
                <Text style={soft}>{m.help}</Text>
              </View>
            ))}
          </Panel>
        )}
        <Choice<AnagramMode> label="Words to find" value={mode} onChange={(v) => { store.update({ mode: v }); setListed(false); }}
          options={ANAGRAM_MODES.map((m) => ({ value: m.value, label: m.label, detail: ready ? found[m.value].length.toLocaleString('en-US') : undefined }))} />
      </View>
      {ready && total === 0 && <Text style={soft}>{letters.toUpperCase()} has no {modeLabel.toLowerCase()}.</Text>}
      {ready && total > 0 && (
        <Panel>
          <Stepper value={minutes} min={1} max={15} label={`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`} onChange={(v) => store.update({ minutes: v })} />
          {best !== undefined && <Text style={soft}>Your best at this length: {best} of {total}</Text>}
          <Button label={`Test me on ${total === 1 ? 'it' : `all ${total.toLocaleString('en-US')}`}`} onPress={() => navigation.navigate('Test', { quiz: { letters, mode }, minutes })} />
          <Button kind="plain" label={listed ? 'Hide the words' : 'Show the words'} onPress={() => setListed(!listed)} />
        </Panel>
      )}
      {daily && <DailyReminder />}
    </View>
  );

  return (
    <FlatList data={words} keyExtractor={(e) => e.w} ListHeaderComponent={header} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, width: '100%', maxWidth: 640, alignSelf: 'center' }}
      renderItem={({ item, index }) => (
        <View>
          {mode !== 'anagram' && item.w.length !== words[index - 1]?.w.length && <Text accessibilityRole="header" style={{ marginTop: 16, fontSize: 17, fontWeight: '700', color: t.ink }}>{item.w.length} letters</Text>}
          <EntryRow word={item.w} definition={item.d || 'No definition yet'} />
        </View>
      )} />
  );
}
