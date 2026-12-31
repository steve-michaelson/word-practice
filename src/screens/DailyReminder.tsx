import { useState } from 'react';
import { Linking, Switch, Text, View } from 'react-native';
import { dailyNative } from '../daily-native';
import { useStore } from '../store.tsx';
import { useTheme } from '../theme.ts';
import { Button, Panel, Stepper } from '../ui.tsx';

const clockHour = (h: number) => `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`;

export function DailyReminder() {
  const t = useTheme();
  const { notify, notifyHour, update } = useStore();
  const [denied, setDenied] = useState(false);
  if (!dailyNative.supported) return null;
  const toggle = async (on: boolean) => {
    const allowed = !on || (await dailyNative.requestPermission());
    setDenied(!allowed);
    update({ notify: on && allowed });
  };
  return (
    <Panel>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text style={{ flex: 1, fontSize: 16, color: t.ink }}>Send me the word every day</Text>
        <Switch accessibilityLabel="Send me the word every day" value={notify} onValueChange={toggle} trackColor={{ true: t.accent, false: t.line }} />
      </View>
      {notify && <Stepper value={notifyHour} min={0} max={23} label={clockHour(notifyHour)} onChange={(v) => update({ notifyHour: v })} />}
      {denied && (
        <>
          <Text style={{ fontSize: 15, lineHeight: 21, color: t.soft }}>Notifications are off for this app. Turn them on in Settings, then try again.</Text>
          <Button kind="plain" label="Open Settings" onPress={() => Linking.openSettings()} />
        </>
      )}
    </Panel>
  );
}
