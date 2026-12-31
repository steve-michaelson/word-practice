import type { DailyNative } from './daily-types.ts';

// Notifications and the widget only exist on iOS. See daily-native.ios.ts.
export const dailyNative: DailyNative = {
  supported: false,
  requestPermission: async () => false,
  sync: async () => {},
  onOpen: () => () => {},
};
