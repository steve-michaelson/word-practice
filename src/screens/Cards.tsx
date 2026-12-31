import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { makeDeck, shuffle, startingWith, type Entry } from '../logic.ts';
import type { Props } from '../nav.ts';
import { getSet, useStore } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Bar, Button, EntryRow, Tiles, WiktionaryLink } from '../ui.tsx';

export function Cards({ navigation, route }: Props<'Cards'>) {
  const { setId, letter, only } = route.params;
  const t = useTheme();
  const store = useStore();
  const { bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [deck, setDeck] = useState<Entry[]>(() => {
    const words = startingWith(getSet(setId).words, letter);
    return only ? shuffle(words.filter((e) => only.includes(e.w))) : makeDeck(words, store.known, store.skipKnown, store.size);
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [missed, setMissed] = useState<Entry[]>([]);

  const answer = (knewIt: boolean) => {
    const card = deck[index];
    store.setKnown(card.w, knewIt);
    if (!knewIt) setMissed((m) => [...m, card]);
    setFlipped(false);
    setIndex(index + 1);
  };
  const restart = (cards: Entry[]) => { setDeck(shuffle(cards)); setIndex(0); setMissed([]); setFlipped(false); };

  if (index >= deck.length) {
    return (
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
        <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700', color: t.ink }}>You knew {deck.length - missed.length} of {deck.length}</Text>
        {missed.length > 0 && <Button label={missed.length === 1 ? 'Go again with the one you missed' : `Go again with the ${missed.length} you missed`} onPress={() => restart(missed)} />}
        <Button kind={missed.length ? 'plain' : 'primary'} label="Done" onPress={() => navigation.goBack()} />
        <View>{missed.map((e) => <EntryRow key={e.w} word={e.w} definition={e.d} />)}</View>
      </ScrollView>
    );
  }

  const card = deck[index];
  const wordFirst = store.face === 'word';
  const tile = Math.min(64, (Math.min(width, 640) - 80) / card.w.length - 4);
  const word = <Tiles word={card.w} size={tile} />;
  const definition = (text: string) => <Text style={{ fontSize: 22, lineHeight: 30, textAlign: 'center', color: t.ink }}>{text}</Text>;

  return (
    <View style={{ flex: 1, padding: 16, paddingBottom: bottom + 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 15, color: t.soft, fontVariant: ['tabular-nums'] }}>Card {index + 1} of {deck.length}</Text>
        <Bar value={index} total={deck.length} />
      </View>
      <Pressable accessibilityRole="button" accessibilityHint={flipped ? undefined : 'Shows the other side'} onPress={() => setFlipped(!flipped)}
        style={{ flex: 1, backgroundColor: t.card, borderColor: t.line, borderWidth: 1, borderRadius: 20, padding: 20, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        {wordFirst ? word : definition(card.h ?? card.d)}
        {flipped && (wordFirst ? definition(card.d) : word)}
        {flipped && !wordFirst && card.h && <Text style={{ fontSize: 16, textAlign: 'center', color: t.soft }}>{card.d.split(':')[0]}</Text>}
        {flipped && !card.own && <View style={{ position: 'absolute', bottom: 12 }}><WiktionaryLink word={card.w} /></View>}
        {!flipped && <Text style={{ position: 'absolute', bottom: 20, fontSize: 15, color: t.soft }}>Tap to see the {wordFirst ? 'definition' : 'word'}</Text>}
      </Pressable>
      {(wordFirst || flipped) && <Button kind="plain" label={`Find anagrams of ${card.w.toUpperCase()}`} onPress={() => navigation.navigate('Anagrams', { word: card.w })} />}
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Button kind="bad" label="Still learning" onPress={() => answer(false)} style={{ flex: 1 }} />
        <Button label="Know it" onPress={() => answer(true)} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
