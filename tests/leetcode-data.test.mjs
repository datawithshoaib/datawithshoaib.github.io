import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dayOf, mergeLeetCode } from '../scripts/leetcode-data.mjs';

const solve = (slug, date) => ({ slug, number: 1, title: slug, difficulty: 'Easy', topics: [], date });
const data = (over = {}) => ({
  username: 'me',
  solved: { easy: 10, medium: 5, hard: 1 },
  topics: [{ name: 'Array', solved: 8 }],
  days: { '2026-01-02': 3 },
  solves: [solve('a', '2026-01-02')],
  ...over,
});

test('keeps stored days and solves that LeetCode no longer lists', () => {
  const merged = mergeLeetCode(data(), data({ days: { '2026-01-05': 1 }, solves: [solve('b', '2026-01-05')] }));
  assert.deepEqual(merged.days, { '2026-01-02': 3, '2026-01-05': 1 });
  assert.deepEqual(merged.solves.map((s) => s.slug), ['b', 'a']);
});

test('a problem solved again is listed once, with its latest date', () => {
  const merged = mergeLeetCode(data(), data({ solves: [solve('a', '2026-02-01')] }));
  assert.deepEqual(merged.solves.map((s) => [s.slug, s.date]), [['a', '2026-02-01']]);
});

test('merging the same data again changes nothing', () => {
  const once = mergeLeetCode(null, data());
  assert.deepEqual(mergeLeetCode(once, data()), once);
});

test('refuses a broken response instead of overwriting good data', () => {
  assert.throws(() => mergeLeetCode(data(), data({ solved: { easy: 0, medium: 0, hard: 0 } })));
  assert.throws(() => mergeLeetCode(data(), data({ solved: { easy: undefined, medium: 5, hard: 1 } })));
  assert.throws(() => mergeLeetCode(data(), data({ solved: { easy: 2, medium: 1, hard: 0 } })));
  assert.throws(() => mergeLeetCode(data(), data({ topics: [] })));
});

test('dayOf uses UTC', () => assert.equal(dayOf('1792420051'), '2026-10-19'));
