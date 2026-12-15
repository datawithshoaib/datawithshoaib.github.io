import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activeWeeks, bestStreak, slugFromUrl, streakYears } from '../src/utils/progress.ts';

test('bestStreak finds the longest run, ignoring order and duplicates', () => {
  const days = ['2024-03-02', '2024-02-28', '2024-02-29', '2024-03-01', '2024-03-01', '2024-03-05', '2024-03-06'];
  assert.deepEqual(bestStreak(days), { length: 4, start: '2024-02-28', end: '2024-03-02' });
});

test('bestStreak of nothing is null', () => assert.equal(bestStreak([]), null));

test('activeWeeks groups Monday to Sunday, newest first, and skips weeks off', () => {
  // 2026-10-05 is a Monday and 2026-10-11 the Sunday that ends its week.
  const weeks = activeWeeks({ '2026-10-05': 2, '2026-10-11': 3, '2026-10-12': 1, '2026-09-01': 4 });
  assert.deepEqual(weeks, [
    { start: '2026-10-12', submissions: 1 },
    { start: '2026-10-05', submissions: 5 },
    { start: '2026-08-31', submissions: 4 },
  ]);
});

test('streakYears names both years when a streak crosses New Year', () => {
  assert.equal(streakYears({ length: 3, start: '2024-03-09', end: '2024-03-11' }), 'in 2024');
  assert.equal(streakYears({ length: 3, start: '2024-12-31', end: '2025-01-02' }), 'across 2024 and 2025');
});

test('slugFromUrl reads the problem slug', () => {
  assert.equal(slugFromUrl('https://leetcode.com/problems/two-sum/description/'), 'two-sum');
  assert.equal(slugFromUrl('https://example.com/'), null);
  assert.equal(slugFromUrl(null), null);
});
