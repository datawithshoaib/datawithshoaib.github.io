// Merges a fresh LeetCode fetch into the stored data. Pure, so it can be tested without the network.

/**
 * LeetCode only lists the latest 20 solves, so anything already stored is kept.
 * Throws when the fetch looks broken, so a bad response can't wipe good data.
 */
export function mergeLeetCode(stored, fetched) {
  const total = (s) => s.easy + s.medium + s.hard;
  if (!Number.isInteger(total(fetched.solved)) || total(fetched.solved) === 0) {
    throw new Error('LeetCode returned no solved totals');
  }
  // Totals can dip slightly when LeetCode retires a problem, but not by much.
  if (stored && total(fetched.solved) < total(stored.solved) * 0.9) {
    throw new Error(`LeetCode returned ${total(fetched.solved)} solved, but ${total(stored.solved)} are stored`);
  }
  if (fetched.topics.length === 0) throw new Error('LeetCode returned no topics');

  const days = { ...stored?.days };
  for (const [day, count] of Object.entries(fetched.days)) days[day] = Math.max(days[day] ?? 0, count);

  // One row per problem, dated by its latest solve.
  const solves = new Map((stored?.solves ?? []).map((s) => [s.slug, s]));
  for (const s of fetched.solves) {
    const old = solves.get(s.slug);
    if (!old || s.date >= old.date) solves.set(s.slug, s);
  }

  return {
    username: fetched.username,
    solved: fetched.solved,
    topics: [...fetched.topics].sort((a, b) => b.solved - a.solved || a.name.localeCompare(b.name)),
    days: Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b))),
    solves: [...solves.values()].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)),
  };
}

/** A LeetCode timestamp (seconds) as a UTC date, which is how LeetCode itself groups days. */
export const dayOf = (seconds) => new Date(Number(seconds) * 1000).toISOString().slice(0, 10);
