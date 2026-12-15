import type { APIRoute } from 'astro';
import { getSolves, getCourses, getJournal, courseUrl, journalUrl, formatDate, excerpt } from '../utils/learning';

// `text` is what the search matches against, so it's lowercase and holds everything worth finding.
const item = (title: string, url: string, detail: string, extra: (string | number | null | undefined)[]) => ({
  title,
  url,
  detail,
  text: [title, detail, ...extra].filter(Boolean).join(' ').toLowerCase(),
});

export const GET: APIRoute = async () => {
  const [solves, courses, journal] = await Promise.all([getSolves(), getCourses(), getJournal()]);
  const items = [
    ...courses.map((c) =>
      item(c.data.title, courseUrl(c), c.data.provider ? `Course by ${c.data.provider}` : 'Course', [
        c.data.description,
        ...c.data.tags,
        ...c.data.lessons.flatMap((l) => [l.title, l.takeaway]),
        excerpt(c.body, 5000),
      ]),
    ),
    ...journal.map((j) => item(j.data.title, journalUrl(j), `Journal, ${formatDate(j.data.date)}`, [...j.data.tags, excerpt(j.body, 5000)])),
    ...solves.map((s) =>
      item(s.title, s.noteUrl ?? s.url, `${s.difficulty} LeetCode problem, ${formatDate(s.date)}`, [s.number, ...s.topics]),
    ),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
