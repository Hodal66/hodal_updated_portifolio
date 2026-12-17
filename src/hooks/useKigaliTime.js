import { useEffect, useState } from 'react';

const TZ = 'Africa/Kigali';

/** Live Kigali local time, ticking every second, plus whether it's working hours there. */
export function useKigaliTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(now);

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, hour: 'numeric', weekday: 'short', hour12: false,
  }).formatToParts(now);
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
