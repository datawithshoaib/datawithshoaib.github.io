import { getCollection, type CollectionEntry } from 'astro:content';
import data from '../data/leetcode.json';
import { activeWeeks, bestStreak, slugFromUrl } from './progress';

export type Problem = CollectionEntry<'leetcode'>;
export type Course = CollectionEntry<'courses'>;
export type JournalEntry = CollectionEntry<'journal'>;

export const slugOf = (entry: { id: string }) => entry.id.replace(/\.mdx?$/, '');

export const problemUrl = (p: Problem) => `/leetcode/${slugOf(p)}/`;
export const courseUrl = (c: Course) => `/courses/${slugOf(c)}/`;
export const journalUrl = (j: JournalEntry) => `/journal/${slugOf(j)}/`;

// Frontmatter dates parse as UTC midnight, so format and bucket in UTC to avoid off-by-one days.
export const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function formatDate(d: Date | null | undefined, style: 'short' | 'long' = 'short') {
  if (!d) return '';
  return d.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
  });
}

const byDateDesc = (a: Date | null | undefined, b: Date | null | undefined) =>
  (b?.getTime() ?? 0) - (a?.getTime() ?? 0);

export async function getProblems() {
  return (await getCollection('leetcode')).sort((a, b) => byDateDesc(a.data.date, b.data.date));
}

export async function getJournal() {
  return (await getCollection('journal')).sort((a, b) => byDateDesc(a.data.date, b.data.date));
}

export const courseStatuses = [
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Finished' },
  { value: 'planned', label: 'Planned' },
  { value: 'dropped', label: 'Stopped' },
] as const;

export async function getCourses() {
  return (await getCollection('courses')).sort(
    (a, b) => byDateDesc(a.data.completed ?? a.data.started, b.data.completed ?? b.data.started),
  );
}

export const difficulties = ['Easy', 'Medium', 'Hard'] as const;

// Plain-text preview of a markdown body.
export function excerpt(body: string | undefined, max = 180) {
  const text = (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_~`>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, '')}…` : text;
}

type Difficulty = (typeof difficulties)[number];

/** LeetCode activity imported by scripts/sync-leetcode.mjs. */
export const leetcode = data;
export const weeks = activeWeeks(leetcode.days);
export const totals = {
  solved: leetcode.solved.easy + leetcode.solved.medium + leetcode.solved.hard,
  submissions: Object.values(leetcode.days).reduce((sum, n) => sum + n, 0),
};

/** Active days count LeetCode submissions and anything written by hand. */
export async function getPractice() {
  const [notes, courses, journal] = await Promise.all([getProblems(), getCourses(), getJournal()]);
  const written = [
    ...notes.map((p) => p.data.date),
    ...courses.flatMap((c) => [c.data.started, c.data.completed]),
    ...journal.map((j) => j.data.date),
  ].filter((d) => d != null);
  const days = new Set([...Object.keys(leetcode.days), ...written.map(dayKey)]);
  return { activeDays: days.size, streak: bestStreak(days) };
}

export interface Solve {
  number: number | null;
  title: string;
  url: string;
  difficulty: Difficulty;
  topics: string[];
  date: Date;
  status: Problem['data']['status'];
  noteUrl: string | null;
}

/** Imported solves joined with handwritten notes on the same problem, newest first. */
export async function getSolves(): Promise<Solve[]> {
  const notes = await getProblems();
  const unmatched = new Set(notes);
  const imported = leetcode.solves.map((s): Solve => {
    const note = notes.find((n) => slugFromUrl(n.data.url) === s.slug || (n.data.number != null && n.data.number === s.number));
    if (note) unmatched.delete(note);
    return {
      number: s.number,
      title: s.title,
      url: `https://leetcode.com/problems/${s.slug}/`,
      difficulty: s.difficulty as Difficulty,
      topics: s.topics,
      date: new Date(s.date),
      status: note?.data.status ?? 'solved',
      noteUrl: note ? problemUrl(note) : null,
    };
  });
  // Problems older than the import, or not solved yet, only exist as notes.
  const written = [...unmatched].map(
    (n): Solve => ({
      number: n.data.number ?? null,
      title: n.data.title,
      url: n.data.url ?? problemUrl(n),
      difficulty: n.data.difficulty,
      topics: n.data.topics,
      date: n.data.date,
      status: n.data.status,
      noteUrl: problemUrl(n),
    }),
  );
  return [...imported, ...written].sort((a, b) => byDateDesc(a.date, b.date));
}
