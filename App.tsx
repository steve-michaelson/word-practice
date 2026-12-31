import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Routes } from './src/nav.ts';
import { DailyBridge } from './src/DailyBridge.tsx';
import { navigationRef } from './src/nav.ts';
import { Anagrams } from './src/screens/Anagrams.tsx';
import { Cards } from './src/screens/Cards.tsx';
import { Home } from './src/screens/Home.tsx';
import { List } from './src/screens/List.tsx';
import { SetScreen } from './src/screens/SetScreen.tsx';
import { Test } from './src/screens/Test.tsx';
import { Sources } from './src/screens/Sources.tsx';
import { StoreProvider } from './src/store.tsx';
import { useTheme } from './src/theme.ts';

const Stack = createNativeStackNavigator<Routes>();

export default function App() {
  const t = useTheme();
  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, primary: t.accent, background: t.bg, card: t.bg, text: t.ink, border: t.line } };
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <NavigationContainer ref={navigationRef} theme={navTheme} documentTitle={{ enabled: false }}>
          <Stack.Navigator screenOptions={{ headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' }}>
            <Stack.Screen name="Home" component={Home} options={{ title: 'Word Practice', headerLargeTitle: true }} />
            <Stack.Screen name="Set" component={SetScreen} options={{ title: '' }} />
            <Stack.Screen name="Cards" component={Cards} options={{ title: 'Flash cards' }} />
            <Stack.Screen name="Test" component={Test} options={{ title: 'Timed test', gestureEnabled: false }} />
            <Stack.Screen name="Anagrams" component={Anagrams} options={({ route }) => ({ title: route.params?.daily ? 'Word of the day' : 'Anagrams' })} />
            <Stack.Screen name="Sources" component={Sources} options={{ title: 'Sources' }} />
            <Stack.Screen name="List" component={List} options={{ title: 'Word list' }} />
          </Stack.Navigator>
          <DailyBridge />
        </NavigationContainer>
        <StatusBar style="auto" />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
