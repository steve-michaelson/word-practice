import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Today's date, checked again whenever the app comes back to the front. */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => { if (state === 'active') setToday(new Date()); });
    return () => sub.remove();
  }, []);
  return today;
}
