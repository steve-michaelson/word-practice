import type { ReactNode } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme.ts';

export function Sources() {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  const link = (label: string, url: string) => <Text accessibilityRole="link" onPress={() => Linking.openURL(url)} style={{ color: t.accent, textDecorationLine: 'underline' }}>{label}</Text>;
  const section = (title: string, body: ReactNode) => (
    <View style={{ gap: 6 }}>
      <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: t.ink }}>{title}</Text>
      <Text style={{ fontSize: 16, lineHeight: 24, color: t.ink }}>{body}</Text>
    </View>
  );
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24, gap: 24, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
      {section('Definitions', <>
        Most definitions come from {link('Wiktionary', 'https://en.wiktionary.org/')}, by its contributors, by way of {link('Open Dictionary', 'https://github.com/mhollingshead/open-dictionary')} and {link('Wiktextract', 'https://kaikki.org/dictionary/English/')}. They are used under the {link('Creative Commons Attribution-ShareAlike 4.0 license', 'https://creativecommons.org/licenses/by-sa/4.0/')}. One meaning was picked for each word, and long ones were shortened. Open a word’s Wiktionary page to see its full entry and authors.{'\n\n'}
        Where Wiktionary had no good match for a short word, the definition was written for this app.
      </>)}
      {section('Words', <>
        The word list is ENABLE, which is in the public domain, with newer short words and Q words added. It is not the official tournament list, so check a word before you rely on it in a tournament.
      </>)}
      {section('Trademark', 'SCRABBLE is a trademark of Hasbro in the US and Canada and of Mattel elsewhere. This app is not affiliated with either company.')}
    </ScrollView>
  );
}
