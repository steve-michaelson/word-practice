import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Props } from '../nav.ts';
import { sets, useStore } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Bar } from '../ui.tsx';

export function Home({ navigation }: Props<'Home'>) {
  const t = useTheme();
  const { known } = useStore();
  const { bottom } = useSafeAreaInsets();
  return (
    <FlatList
      data={sets}
      keyExtractor={(s) => s.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, gap: 10, width: '100%', maxWidth: 640, alignSelf: 'center' }}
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
