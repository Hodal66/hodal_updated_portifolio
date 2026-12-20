import { useEffect, useState } from 'react';
import { useHydrated } from './useHydrated';

const TZ = 'Africa/Kigali';
// Built once: creating Intl formatters on every tick is surprisingly costly.
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const partsFmt = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', weekday: 'short', hour12: false });

/** Live Kigali local time, ticking every second, plus whether it's working hours there. */
export function useKigaliTime() {
  const hydrated = useHydrated();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const time = !hydrated ? '--:--:--' : timeFmt.format(now);
  const parts = partsFmt.formatToParts(now);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 12) % 24;
  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const weekend = weekday === 'Sat' || weekday === 'Sun';
  const working = !weekend && hour >= 8 && hour < 18;

  let replyKey;
  if (working) replyKey = 'working';
  else if (weekend) replyKey = 'weekend';
  else if (hour >= 18) replyKey = 'evening';
  else replyKey = 'early';

  return { time, working, replyKey };
}

/** Just the ticking clock text, so only this tiny component re-renders each second. */
export function KigaliClock({ className }) {
  const { time } = useKigaliTime();
  return <span className={className}>{time}</span>;
}
