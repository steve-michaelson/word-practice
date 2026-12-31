import { useEffect } from 'react';
import { dailyNative } from './daily-native';
import { wordFromLink } from './logic.ts';
import { navigationRef } from './nav.ts';
import { useStore, wordOfTheDay } from './store.tsx';
import { useToday } from './today.ts';

const DAYS_AHEAD = 60;

/** Keeps the widget and notifications on the same word as the app, and opens the word someone tapped. */
export function DailyBridge() {
  const today = useToday();
  const { notify, notifyHour } = useStore();
  useEffect(() => {
    if (!dailyNative.supported) return;
    const days = Array.from({ length: DAYS_AHEAD }, (_, i) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      return { date, ...wordOfTheDay(date) };
    });
    void dailyNative.sync(days, notify ? notifyHour : null);
  }, [today, notify, notifyHour]);

  useEffect(() => dailyNative.onOpen((url) => {
    const word = wordFromLink(url);
    if (word) navigationRef.current?.navigate('Anagrams', { word, daily: true });
  }), []);
  return null;
}
