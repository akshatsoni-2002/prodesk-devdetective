# PROMPTS.md — AI Assistance Disclosure

This project was built with AI assistance (Muse, Meta's personal AI agent),
as permitted for this deliverable. This file logs the instructions that were
given, in substance, so the work is transparent and reproducible.

## 1. Akshat's instruction (27 Dec 2026)

Akshat asked Muse to check his pending Prodesk IT workspace projects and
complete them, with these rules:

- Read all portal instructions and requirements carefully before making or
  uploading anything, and provide everything mentioned in the requirements.
- Complete all tasks due up to 27 Dec 2026; previous-month tasks were pending,
  so work frequently during catch-up, then work on projects only on Sundays
  once upcoming tasks are reached.
- He connected his GitHub account so repositories can be created for submissions.

Muse first audited the Prodesk portal read-only (dashboard, assignment pages,
My Submissions instructions) before building anything.

## 2. Builder brief for Sprint 3 (DEV-DETECTIVE)

The implementation was then built from the exact portal requirements:

- **Phase 1 (P0):** search input; on submit `GET https://api.github.com/users/{username}`;
  responsive profile card (avatar, name, bio, join date, portfolio URL); visible
  loading state; clean User Not Found UI on 404 without crashing.
- **Phase 2 (P1):** second fetch via `repos_url`; top 5 latest repositories below
  the profile; repo names clickable, opening in a new tab; ISO timestamps
  formatted human-readably (e.g. 25 Jan 2023) via a utility function.
- **Phase 3 (P2):** Battle Mode toggle with dual inputs; query two usernames
  simultaneously via `Promise.all()`; total stars per user by reducing
  `stargazers_count` over their repos; winner card green, loser red, tie handled.
- **Constraints:** native `fetch()` mandatory for Phases 1–2; Axios authorised
  only for Phase 3 (confined to Battle Mode code); handle the 60/hour
  unauthenticated rate limit (403) gracefully; optional token only via
  `.env.example`, never a real token.
- **Quality bar:** React + Vite, polished responsive dark UI, accessible labels
  and focus states, loading skeleton, error states for empty input / 404 / 403 /
  network; top-5-latest sorted by `pushed_at`/`updated_at` descending; Battle
  Mode paginates repos (`per_page=100`); Vitest tests for date formatting,
  latest-repo selection, total-star reduction and API error mapping; ESLint with
  zero warnings; README, screenshots and a clean submission package.

## 3. What the AI produced

- `src/App.jsx` — Search mode and Battle Mode UI components.
- `src/api.js` — native `fetch()` calls for Phases 1–2; Axios client used only
  by Battle Mode (Phase 3), including repo pagination for total stars.
- `src/utils.js` — `formatDate`, `getLatestRepos`, `totalStars`,
  `battleOutcome`, `normalizeUrl`, `mapHttpError`.
- `src/utils.test.js` — Vitest unit tests for the utilities above.
- `src/styles.css` — responsive dark theme, skeleton loader, battle card states.
- `README.md`, `.env.example`, `.gitignore`, ESLint/Vite configuration.
- Screenshots in `screenshots/` captured from the running app.

All code was verified locally with `npm test`, `npm run lint` and
`npm run build` before submission packaging. No real API token or secret is
included anywhere in this repository.
