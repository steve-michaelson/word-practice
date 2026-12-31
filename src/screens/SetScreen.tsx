import { useLayoutEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { startingWith, testKey, type Face } from '../logic.ts';
import type { Props } from '../nav.ts';
import { getSet, useStore } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Button, Choice, Panel } from '../ui.tsx';

export function SetScreen({ navigation, route }: Props<'Set'>) {
  const { setId } = route.params;
  const set = getSet(setId);
  const t = useTheme();
  const store = useStore();
  const { bottom } = useSafeAreaInsets();
  const [letter, setLetter] = useState<string | null>(null);
  const letters = useMemo(() => [...new Set(set.words.map((e) => e.w[0]))], [set]);
  const words = startingWith(set.words, letter);
  const unknown = words.filter((e) => !store.known.has(e.w)).length;
  const available = store.skipKnown ? unknown : words.length;
  const best = store.best[testKey(setId, letter, store.minutes)];
  useLayoutEffect(() => navigation.setOptions({ title: set.title }), [navigation, set]);

  const heading = { fontSize: 20, fontWeight: '700' as const, color: t.ink };
  const label = { fontSize: 15, color: t.soft };
  const step = (by: number) => store.update({ minutes: Math.min(15, Math.max(1, store.minutes + by)) });

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      {set.byLetter && (
        <View style={{ gap: 8 }}>
          <Text style={label}>Starting letter</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 16 }}>
            {[null, ...letters].map((l) => (
              <Pressable key={l ?? 'all'} accessibilityRole="button" accessibilityState={{ selected: l === letter }} onPress={() => setLetter(l)}
                style={{ minWidth: 44, height: 44, paddingHorizontal: 12, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: l === letter ? t.accent : t.line, backgroundColor: l === letter ? t.accent : t.card }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: l === letter ? t.onAccent : t.ink }}>{l?.toUpperCase() ?? 'All'}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      <Panel>
        <Text style={heading}>Flash cards</Text>
        <View style={{ gap: 6 }}>
          <Text style={label}>Show first</Text>
          <Choice<Face> label="Show first" value={store.face} onChange={(face) => store.update({ face })} options={[{ label: 'Word', value: 'word' }, { label: 'Definition', value: 'definition' }]} />
        </View>
        <View style={{ gap: 6 }}>
          <Text style={label}>Cards per round</Text>
          <Choice<number | null> label="Cards per round" value={store.size} onChange={(size) => store.update({ size })} options={[{ label: '10', value: 10 }, { label: '20', value: 20 }, { label: '50', value: 50 }, { label: 'All', value: null }]} />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Text style={{ flex: 1, fontSize: 16, color: t.ink }}>Skip words I know</Text>
          <Switch accessibilityLabel="Skip words I know" value={store.skipKnown} onValueChange={(skipKnown) => store.update({ skipKnown })} trackColor={{ true: t.accent, false: t.line }} />
        </View>
        {available === 0 && <Text style={label}>You know every word here. Turn off “Skip words I know” to go through them again.</Text>}
        <Button label={available ? `Start ${Math.min(available, store.size ?? available)} cards` : 'Start cards'} disabled={!available} onPress={() => navigation.navigate('Cards', { setId, letter })} />
      </Panel>

      <Panel>
        <Text style={heading}>Timed test</Text>
        <Text style={{ fontSize: 16, lineHeight: 22, color: t.ink }}>
          How many of the {words.length.toLocaleString('en-US')} {letter ? `words starting with ${letter.toUpperCase()}` : 'words'} can you name?
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Button kind="plain" label="−" onPress={() => step(-1)} disabled={store.minutes <= 1} style={{ width: 56 }} />
          <Text accessibilityLiveRegion="polite" style={{ fontSize: 20, fontWeight: '700', color: t.ink }}>{store.minutes} {store.minutes === 1 ? 'minute' : 'minutes'}</Text>
          <Button kind="plain" label="+" onPress={() => step(1)} disabled={store.minutes >= 15} style={{ width: 56 }} />
        </View>
        {best !== undefined && <Text style={label}>Your best at this length: {best} of {words.length}</Text>}
        <Button label="Start test" onPress={() => navigation.navigate('Test', { setId, letter, minutes: store.minutes })} />
      </Panel>

      <Button kind="plain" label="See the word list" onPress={() => navigation.navigate('List', { setId, letter })} />
    </ScrollView>
  );
}
