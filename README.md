# Shoaib Akthar - Learning AI Engineering in Public

[![Build and Deploy](https://github.com/datawithshoaib/datawithshoaib.github.io/actions/workflows/pages-deploy.yml/badge.svg)](https://github.com/datawithshoaib/datawithshoaib.github.io/actions/workflows/pages-deploy.yml)

> A public learning log: LeetCode practice, courses and a journal. Built with **Astro** and **Tailwind CSS**, and deployed to GitHub Pages.

| Page | Route | Comes from |
|---|---|---|
| Home (progress chart, latest solves, courses) | `/` | everything below |
| LeetCode (progress by week, difficulty and topic, latest problems) | `/leetcode/` | `src/data/leetcode.json`, plus notes in `src/content/leetcode/` |
| Courses (lessons, takeaways and notes) | `/courses/` | `src/content/courses/` |
| Journal (in the menu once it has an entry) | `/journal/` | `src/content/journal/` |

## LeetCode sync

The **Sync LeetCode** workflow runs every day. It fetches public activity, saves it to `src/data/leetcode.json` and republishes the site when something changed. To run it by hand, use the Actions tab or:

```bash
npm run sync
```

- LeetCode lists only the latest 20 solves, so the file builds up history that can't be fetched again. Don't delete it.
- GitHub pauses scheduled workflows after 60 days without activity in the repo. If that happens, turn it back on from the Actions tab.

## Adding entries

Every entry is a Markdown file. The `new` script creates one from a template:

```bash
npm run new leetcode "3723"                  # notes on a problem, filled in if it was solved recently
npm run new course "Hugging Face LLM Course"
npm run new journal "Fine-tuning with LoRA"
```

Write your notes, then commit and push. GitHub Actions rebuilds the site.

To add a takeaway to a course, put `takeaway: One line in your own words.` under a lesson in its file.

### Frontmatter

**LeetCode**: `title`, `number`, `url`, `difficulty` (Easy | Medium | Hard), `topics`, `date`, `status` (solved | attempted | revisit), `language`, `time`, `space`, `minutes`

**Courses**: `title`, `provider`, `instructor`, `url`, `status` (planned | in-progress | completed | dropped), `started`, `completed`, `progress` (0–100), `certificate`, `description`, `tags`, `lessons` (each with `title`, `url`, `takeaway`)

**Journal**: `title`, `date`, `tags`, `hours`

The schema is in `src/content.config.ts`, and a build fails with a clear error if a field is invalid.

Everything in this repo is public, including the content files.

## Development

```bash
npm ci
npm run dev     # http://localhost:4321
npm test
npm run build   # static output in dist/
```
