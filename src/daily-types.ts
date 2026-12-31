export type DailyWord = { date: Date; word: string; definition: string };
export type DailyNative = {
  supported: boolean;
  requestPermission: () => Promise<boolean>;
  /** Hands the coming days to the widget, and to the notification queue when `notifyHour` is set. */
  sync: (days: DailyWord[], notifyHour: number | null) => Promise<void>;
  /** Calls back with the link when someone taps the widget or a notification. */
  onOpen: (open: (url: string) => void) => () => void;
};
