import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { readStreak, STREAK_EVENT, type ListeningStreak } from '../product/streak';

export function StreakBadge({
  compact = false,
  className = '',
}: {
  compact?: boolean;
  className?: string;
}) {
  const [streak, setStreak] = useState<ListeningStreak>(() => readStreak());

  useEffect(() => {
    const sync = () => setStreak(readStreak());
    window.addEventListener(STREAK_EVENT, sync);
    return () => window.removeEventListener(STREAK_EVENT, sync);
  }, []);

  const count = Math.max(1, streak.count);
  const label = `${count} day${count === 1 ? '' : 's'}`;

  return (
    <span
      className={`mzk-streak ${compact ? 'is-compact' : ''} ${className}`.trim()}
      aria-label={`Mewzak streak: ${label}`}
      title={`${label} in a row. Local to this device.`}
    >
      <span className="mzk-streak-flame" aria-hidden="true">
        <Flame size={13} strokeWidth={2.2} />
      </span>
      <span className="mzk-streak-num" aria-hidden="true">
        {String(count).padStart(2, '0')}
      </span>
      <span className="mzk-streak-unit" aria-hidden="true">
        day{count === 1 ? '' : 's'}
      </span>
      <span className="mzk-streak-week" aria-hidden="true">
        {streak.week.map((on, index) => (
          <i key={index} className={on ? 'is-on' : ''} />
        ))}
      </span>
    </span>
  );
}
