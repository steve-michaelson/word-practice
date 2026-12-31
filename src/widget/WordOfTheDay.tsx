import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit, minimumScaleFactor, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type Props = { word: string; definition: string; url: string };

// This function runs on its own inside the widget, so everything it uses has to be declared in it.
const WordOfTheDay = (props: Props, environment: WidgetEnvironment) => {
  'widget';
  const small = environment.widgetFamily === 'systemSmall';
  const dark = environment.colorScheme === 'dark';
  const ink = dark ? '#EAF3F0' : '#14302A';
  const soft = dark ? '#9DB7B0' : '#54706A';
  return (
    <VStack alignment="leading" spacing={6} modifiers={[containerBackground(dark ? '#182B27' : '#EDF2EF', 'widget'), widgetURL(props.url)]}>
      <HStack>
        <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(soft)]}>Word of the day</Text>
        <Spacer />
      </HStack>
      <Text modifiers={[font({ size: small ? 24 : 32, weight: 'bold' }), foregroundStyle(ink), lineLimit(1), minimumScaleFactor(0.6)]}>{props.word.toUpperCase()}</Text>
      <Text modifiers={[font({ size: small ? 13 : 15 }), foregroundStyle(ink), lineLimit(small ? 4 : 3)]}>{props.definition}</Text>
      <Spacer />
    </VStack>
  );
};

export default createWidget('WordOfTheDay', WordOfTheDay, {
  word: 'Today',
  definition: 'Open Word Practice once to load the word of the day.',
  url: 'wordpractice://',
});
