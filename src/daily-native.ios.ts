import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import { Linking } from 'react-native';
import type { DailyNative, DailyWord } from './daily-types.ts';

// iOS keeps at most 64 waiting notifications. The queue is topped up each time the app opens.
const DAYS_QUEUED = 30;
const link = (word: string) => `wordpractice://word/${word}`;

function syncWidget(days: DailyWord[]) {
  if (isRunningInExpoGo()) return; // Expo Go cannot hold widgets, and loading the module there would crash.
  const { default: widget } = require('./widget/WordOfTheDay.tsx') as typeof import('./widget/WordOfTheDay.tsx');
  widget.updateTimeline(days.map(({ date, word, definition }) => ({ date, props: { word, definition, url: link(word) } })));
}

async function syncNotifications(days: DailyWord[], hour: number | null) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (hour === null || !(await Notifications.getPermissionsAsync()).granted) return;
  for (const { date, word, definition } of days.slice(0, DAYS_QUEUED)) {
    const at = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour);
    if (at.getTime() <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: `Word of the day: ${word.toUpperCase()}`, body: definition, data: { url: link(word) } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at },
    });
  }
}

// One sync at a time, so that two quick changes cannot leave both sets of notifications waiting.
let queue: Promise<void> = Promise.resolve();

export const dailyNative: DailyNative = {
  supported: true,
  requestPermission: async () => (await Notifications.requestPermissionsAsync()).granted,
  sync: (days, hour) => {
    queue = queue
      .then(() => { syncWidget(days); return syncNotifications(days, hour); })
      .catch((e) => console.warn('Could not update the word of the day', e));
    return queue;
  },
  onOpen: (open) => {
    const fromNotification = (response: Notifications.NotificationResponse | null) => {
      const url = response?.notification.request.content.data?.url;
      if (typeof url !== 'string') return;
      open(url);
      Notifications.clearLastNotificationResponse();
    };
    Linking.getInitialURL().then((url) => { if (url) open(url); });
    fromNotification(Notifications.getLastNotificationResponse());
    const links = Linking.addEventListener('url', ({ url }) => open(url));
    const taps = Notifications.addNotificationResponseReceivedListener(fromNotification);
    return () => { links.remove(); taps.remove(); };
  },
};
