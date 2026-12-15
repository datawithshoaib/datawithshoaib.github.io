# Store LeetCode activity in the repo

LeetCode's public API gives totals and daily submission counts, but lists only the latest 20 solves. We save its data to `src/data/leetcode.json` once a day and merge into that file, rather than fetching when the site builds, so the list of problems grows over time and the site still builds when LeetCode is down.

The full list of solved problems needs a logged-in session cookie. We chose not to store one because it expires and gives access to the account, so solves from before October 2026 appear only in the totals.

## Consequences

`src/data/leetcode.json` holds history that can't be fetched again. Don't regenerate it from scratch.
