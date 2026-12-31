import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Props } from '../nav.ts';
import { sets, useStore, wordOfTheDay } from '../store.tsx';
import { useToday } from '../today.ts';
import { useTheme } from '../theme.ts';
import { Bar, Tiles } from '../ui.tsx';

export function Home({ navigation }: Props<'Home'>) {
  const t = useTheme();
  const { known } = useStore();
  const { bottom } = useSafeAreaInsets();
  const today = wordOfTheDay(useToday());
  return (
    <FlatList
      data={sets}
      keyExtractor={(s) => s.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, gap: 10, width: '100%', maxWidth: 640, alignSelf: 'center' }}
      ListFooterComponent={
        <Text accessibilityRole="link" onPress={() => navigation.navigate('Sources')} style={{ paddingVertical: 14, fontSize: 15, textAlign: 'center', color: t.accent, textDecorationLine: 'underline' }}>Where the words and definitions come from</Text>
      }
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Word of the day: ${today.word}. ${today.definition}`} onPress={() => navigation.navigate('Anagrams', { word: today.word, daily: true })}
          style={({ pressed }) => ({ backgroundColor: t.accent, borderRadius: 14, padding: 16, gap: 12, alignItems: 'flex-start', opacity: pressed ? 0.85 : 1 })}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: t.onAccent }}>Word of the day</Text>
          <Tiles word={today.word} size={34} />
          <Text style={{ fontSize: 16, lineHeight: 22, color: t.onAccent }}>{today.definition}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Anagrams" onPress={() => navigation.navigate('Anagrams')}
          style={({ pressed }) => ({ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 14, padding: 16, gap: 12, alignItems: 'flex-start', opacity: pressed ? 0.75 : 1 })}>
          <Tiles word="anagrams" size={32} />
          <Text style={{ fontSize: 15, color: t.soft }}>Find or name the words hidden in any word</Text>
        </Pressable>
        </View>
      }
      renderItem={({ item }) => {
        const learned = item.words.filter((e) => known.has(e.w)).length;
        return (
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Set', { setId: item.id })}
            style={({ pressed }) => ({ backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 14, padding: 16, gap: 10, opacity: pressed ? 0.75 : 1 })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
              <Text style={{ flexShrink: 1, fontSize: 19, fontWeight: '700', color: t.ink }}>{item.title}</Text>
              <Text style={{ fontSize: 15, color: t.soft, fontVariant: ['tabular-nums'] }}>{learned ? `${learned} of ${item.words.length}` : `${item.words.length.toLocaleString('en-US')} words`}</Text>
            </View>
            <Text style={{ fontSize: 15, color: t.soft }}>{item.blurb}</Text>
            {learned > 0 && <Bar value={learned} total={item.words.length} />}
          </Pressable>
        );
      }}
    />
  );
}
