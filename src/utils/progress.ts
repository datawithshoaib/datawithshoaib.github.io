// Numbers shown on the site, worked out from LeetCode activity. Days are UTC 'YYYY-MM-DD' strings.
// No Astro imports, so the tests can load it directly.

const DAY = 86_400_000;
const ms = (day: string) => Date.parse(`${day}T00:00:00Z`);
const dayOf = (time: number) => new Date(time).toISOString().slice(0, 10);

export interface Streak {
  length: number;
  start: string;
  end: string;
}

/** The longest run of consecutive days. The earliest wins a tie. */
export function bestStreak(days: Iterable<string>): Streak | null {
  const sorted = [...new Set(days)].sort();
  let best: Streak | null = null;
  let start = 0;
  sorted.forEach((day, i) => {
    if (i > 0 && ms(day) - ms(sorted[i - 1]) !== DAY) start = i;
    const length = i - start + 1;
    if (!best || length > best.length) best = { length, start: sorted[start], end: day };
  });
  return best;
}

export interface Week {
  /** The Monday the week starts on. */
  start: string;
  submissions: number;
}

/** Weeks with at least one submission, newest first. Weeks off are left out. */
export function activeWeeks(days: Record<string, number>): Week[] {
  const weeks = new Map<string, number>();
  for (const [day, n] of Object.entries(days)) {
    const sinceMonday = (new Date(ms(day)).getUTCDay() + 6) % 7;
    const start = dayOf(ms(day) - sinceMonday * DAY);
    weeks.set(start, (weeks.get(start) ?? 0) + n);
  }
  return [...weeks]
    .map(([start, submissions]) => ({ start, submissions }))
    .sort((a, b) => b.start.localeCompare(a.start));
}

/** The years a streak covers, e.g. "in 2024" or "across 2024 and 2025". */
export function streakYears({ start, end }: Streak): string {
  const [from, to] = [start.slice(0, 4), end.slice(0, 4)];
  return from === to ? `in ${from}` : `across ${from} and ${to}`;
}

/** The problem slug in a LeetCode URL, used to match a note to an imported solve. */
export const slugFromUrl = (url: string | null | undefined) => url?.match(/\/problems\/([^/?#]+)/)?.[1] ?? null;
