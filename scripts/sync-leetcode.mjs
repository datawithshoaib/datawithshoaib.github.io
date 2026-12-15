// Fetch public LeetCode activity into src/data/leetcode.json.
//
//   npm run sync             update the file
//   npm run sync -- --check  fetch and merge, but don't write
import fs from 'node:fs';
import { dayOf, mergeLeetCode } from './leetcode-data.mjs';

const FILE = 'src/data/leetcode.json';
const username = 'datawithshoaib';
const checkOnly = process.argv.includes('--check');

async function query(body, variables) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json', referer: 'https://leetcode.com', 'user-agent': 'Mozilla/5.0' },
        body: JSON.stringify({ query: body, variables }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`LeetCode responded ${res.status}`);
      const json = await res.json();
      if (json.errors) throw new Error(json.errors[0].message);
      return json.data;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
  throw lastError;
}

const stored = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null;

const { matchedUser: user } = await query(
  `query ($username: String!) {
    matchedUser(username: $username) {
      submitStats { acSubmissionNum { difficulty count } }
      userCalendar { activeYears }
      tagProblemCounts {
        advanced { tagName problemsSolved }
        intermediate { tagName problemsSolved }
        fundamental { tagName problemsSolved }
      }
    }
  }`,
  { username },
);
if (!user) throw new Error(`No public LeetCode profile for ${username}`);

const count = (difficulty) => user.submitStats.acSubmissionNum.find((s) => s.difficulty === difficulty)?.count;

// Past years never change, so after the first run only the last two are needed.
const years = stored ? user.userCalendar.activeYears.slice(-2) : user.userCalendar.activeYears;
const days = {};
for (const year of years) {
  const data = await query(
    'query ($username: String!, $year: Int) { matchedUser(username: $username) { userCalendar(year: $year) { submissionCalendar } } }',
    { username, year },
  );
  for (const [seconds, n] of Object.entries(JSON.parse(data.matchedUser.userCalendar.submissionCalendar))) {
    days[dayOf(seconds)] = n;
  }
}

const { recentAcSubmissionList: recent } = await query(
  'query ($username: String!) { recentAcSubmissionList(username: $username, limit: 20) { titleSlug timestamp } }',
  { username },
);
const known = new Map((stored?.solves ?? []).map((s) => [s.slug, s]));
const solves = [];
for (const { titleSlug: slug, timestamp } of recent) {
  let problem = known.get(slug);
  if (!problem) {
    const { question } = await query(
      'query ($slug: String!) { question(titleSlug: $slug) { questionFrontendId title difficulty topicTags { name } } }',
      { slug },
    );
    problem = {
      slug,
      number: Number(question.questionFrontendId),
      title: question.title.trim(),
      difficulty: question.difficulty,
      topics: question.topicTags.map((t) => t.name),
    };
  }
  solves.push({ ...problem, date: dayOf(timestamp) });
}

const merged = mergeLeetCode(stored, {
  username,
  solved: { easy: count('Easy'), medium: count('Medium'), hard: count('Hard') },
  topics: Object.values(user.tagProblemCounts)
    .flat()
    .filter((t) => t.problemsSolved > 0)
    .map((t) => ({ name: t.tagName, solved: t.problemsSolved })),
  days,
  // The same problem can appear twice. Newest comes first, so reverse to let the newest win.
  solves: solves.reverse(),
});

const { easy, medium, hard } = merged.solved;
console.log(`${easy + medium + hard} solved, ${Object.keys(merged.days).length} days, ${merged.solves.length} problems listed`);

const output = `${JSON.stringify(merged, null, 2)}\n`;
if (checkOnly) console.log('Check only, nothing written');
else if (stored && output === `${JSON.stringify(stored, null, 2)}\n`) console.log('Nothing new');
else {
  fs.writeFileSync(FILE, output);
  console.log(`Updated ${FILE}`);
}
