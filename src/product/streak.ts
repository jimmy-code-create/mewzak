/**
 * Mewzak streak — one small, honest daily ritual.
 *
 * The count is local to this device and advances once per calendar day when
 * the app is opened. No server, no account, no hidden tracking.
 */

export const STREAK_KEY = 'mewzak.streak.v1';
export const STREAK_EVENT = 'mewzak:streak';

export type ListeningStreak = {
  count: number;
  lastDay: string;
  week: boolean[];
};

function dayKey(offset = 0) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

function weekFor(count: number) {
  const filled = Math.min(Math.max(count, 0), 7);
  return Array.from({ length: 7 }, (_, index) => index >= 7 - filled);
}

export function readStreak(): ListeningStreak {
  let count = 0;
  let lastDay = '';
  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { count?: unknown; lastDay?: unknown };
      if (typeof parsed.count === 'number' && Number.isFinite(parsed.count)) {
        count = Math.max(0, Math.floor(parsed.count));
      }
      if (typeof parsed.lastDay === 'string') lastDay = parsed.lastDay;
    }
  } catch {
    /* A private window can refuse storage; the streak is still a nice thought. */
  }

  const today = dayKey();
  const yesterday = dayKey(-1);
  if (lastDay && lastDay !== today && lastDay !== yesterday) count = 0;

  return { count, lastDay, week: weekFor(count) };
}

export function markStreakToday(): ListeningStreak {
  const current = readStreak();
  const today = dayKey();
  if (current.lastDay === today) return current;

  const next: ListeningStreak = {
    count: current.lastDay === dayKey(-1) ? current.count + 1 : 1,
    lastDay: today,
    week: weekFor(current.lastDay === dayKey(-1) ? current.count + 1 : 1),
  };

  try {
    window.localStorage.setItem(STREAK_KEY, JSON.stringify({ count: next.count, lastDay: next.lastDay }));
  } catch {
    /* no-op */
  }
  window.dispatchEvent(new CustomEvent(STREAK_EVENT, { detail: next }));
  return next;
}
