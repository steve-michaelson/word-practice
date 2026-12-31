import { useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { normalize, startingWith } from '../logic.ts';
import type { Props } from '../nav.ts';
import { getSet } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Choice, EntryRow } from '../ui.tsx';

type Show = 'both' | 'word' | 'definition';

export function List({ route }: Props<'List'>) {
  const { setId, letter } = route.params;
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  const [show, setShow] = useState<Show>('both');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const words = startingWith(getSet(setId).words, letter).filter((e) => e.w.includes(normalize(query)));
  const toggle = (w: string) => setOpen((s) => { const next = new Set(s); if (!next.delete(w)) next.add(w); return next; });

  return (
    <View style={{ flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      <View style={{ padding: 16, paddingBottom: 8, gap: 10 }}>
        <TextInput accessibilityLabel="Find a word" placeholder="Find a word" placeholderTextColor={t.soft} value={query} onChangeText={setQuery} autoCorrect={false} autoCapitalize="none"
          style={{ minHeight: 44, borderRadius: 10, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, color: t.ink, paddingHorizontal: 12, fontSize: 17 }} />
        <Choice<Show> label="Show" value={show} onChange={(v) => { setShow(v); setOpen(new Set()); }} options={[{ label: 'Both', value: 'both' }, { label: 'Words', value: 'word' }, { label: 'Definitions', value: 'definition' }]} />
        {show !== 'both' && <Text style={{ fontSize: 15, color: t.soft }}>Tap a row to see the rest.</Text>}
      </View>
      <FlatList data={words} keyExtractor={(e) => e.w} extraData={[show, open]} keyboardShouldPersistTaps="handled" initialNumToRender={20}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom + 24 }}
        ListEmptyComponent={<Text style={{ paddingVertical: 24, fontSize: 16, color: t.soft }}>No words in this list match “{query}”.</Text>}
        renderItem={({ item }) => {
          const all = show === 'both' || open.has(item.w);
          return (
            <Pressable disabled={show === 'both'} onPress={() => toggle(item.w)}>
              <EntryRow word={all || show === 'word' ? item.w : undefined} definition={all ? item.d : show === 'definition' ? item.h ?? item.d : undefined} />
            </Pressable>
          );
        }} />
    </View>
  );
}
