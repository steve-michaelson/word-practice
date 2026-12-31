import type { ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { pointsFor } from './logic.ts';
import { useTheme } from './theme.ts';

/** A word spelled out in letter tiles, each with its point value. */
export function Tiles({ word, size = 56 }: { word: string; size?: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={word.split('').join(' ')} style={styles.tiles}>
      {word.split('').map((letter, i) => (
        <View key={i} style={{ width: size, height: size, borderRadius: size * 0.14, backgroundColor: t.tile, borderBottomWidth: size * 0.06, borderColor: t.tileEdge, alignItems: 'center', justifyContent: 'center' }}>
          <Text allowFontScaling={false} style={{ fontSize: size * 0.56, lineHeight: size * 0.68, fontWeight: '700', color: t.tileInk }}>{letter.toUpperCase()}</Text>
          <Text allowFontScaling={false} style={{ position: 'absolute', right: size * 0.08, bottom: size * 0.02, fontSize: size * 0.2, fontWeight: '600', color: t.tileInk }}>{pointsFor(letter)}</Text>
        </View>
      ))}
    </View>
  );
}

export function Button({ label, accessibilityLabel, onPress, kind = 'primary', disabled, style }: { label: string; accessibilityLabel?: string; onPress: () => void; kind?: 'primary' | 'plain' | 'bad'; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : kind === 'bad' ? t.badBg : t.card;
  const fg = kind === 'primary' ? t.onAccent : kind === 'bad' ? t.bad : t.accent;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1, borderColor: kind === 'plain' ? t.line : bg }, style]}>
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Choice<T>({ options, value, onChange, label }: { options: { label: string; value: T; detail?: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.choice, { backgroundColor: t.bg, borderColor: t.line }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.label} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} onPress={() => onChange(o.value)} style={[styles.choiceItem, on && { backgroundColor: t.accent }]}>
            <Text style={{ fontSize: 15, fontWeight: '600', textAlign: 'center', color: on ? t.onAccent : t.ink }}>{o.label}</Text>
            {o.detail !== undefined && <Text style={{ fontSize: 15, textAlign: 'center', fontVariant: ['tabular-nums'], color: on ? t.onAccent : t.soft }}>{o.detail}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[styles.panel, { backgroundColor: t.card, borderColor: t.line }, style]}>{children}</View>;
}

export function Bar({ value, total }: { value: number; total: number }) {
  const t = useTheme();
  return (
    <View style={[styles.bar, { backgroundColor: t.line }]}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: t.accent, width: `${total ? (value / total) * 100 : 0}%` }} />
    </View>
  );
}

export function EntryRow({ word, definition, found }: { word?: string; definition?: string; found?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.row, { borderColor: t.line }]}>
      <Text style={{ width: definition || !word ? 104 : undefined, fontSize: 17, fontWeight: '700', color: found === false ? t.bad : t.ink }}>{word?.toUpperCase() ?? ''}</Text>
      {definition ? <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, color: t.soft }}>{definition}</Text> : null}
    </View>
  );
}

export function Stepper({ value, min, max, label, onChange }: { value: number; min: number; max: number; label: string; onChange: (v: number) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Button kind="plain" label="−" accessibilityLabel="Fewer" onPress={() => onChange(value - 1)} disabled={value <= min} style={{ width: 56 }} />
      <Text accessibilityLiveRegion="polite" style={{ fontSize: 20, fontWeight: '700', color: t.ink }}>{label}</Text>
      <Button kind="plain" label="+" accessibilityLabel="More" onPress={() => onChange(value + 1)} disabled={value >= max} style={{ width: 56 }} />
    </View>
  );
}

/** Credits the definition and opens the full Wiktionary entry, as its license asks. */
export function WiktionaryLink({ word }: { word: string }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="link" onPress={() => Linking.openURL(`https://en.wiktionary.org/wiki/${word}`)} style={{ paddingVertical: 8, fontSize: 15, textAlign: 'center', color: t.accent, textDecorationLine: 'underline' }}>
      {word.toUpperCase()} on Wiktionary
    </Text>
  );
}

export const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 4, justifyContent: 'center' },
  button: { minHeight: 50, borderRadius: 12, borderWidth: 1, paddingHorizontal: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  choice: { flexDirection: 'row', borderRadius: 12, borderWidth: 1, padding: 3 },
  choiceItem: { flexGrow: 1, flexBasis: 'auto', minHeight: 44, paddingVertical: 6, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  panel: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  bar: { height: 4, borderRadius: 2, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
});
