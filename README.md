# DEV-DETECTIVE

A client-side GitHub profile explorer built for **Prodesk Sprint 3 — "The API Hunter"**.
Search any GitHub username to see their profile and latest repositories, or switch to
**Battle Mode** to pit two developers against each other by total stars.

![Search, profile and latest repositories](screenshots/01-search-profile-repos.png)

## Features by phase

### Phase 1 (P0) — Profile search

- Search input with submit; on submit the app calls
  `GET https://api.github.com/users/{username}` using the **native `fetch()` API**.
- Responsive profile card showing avatar, name, username, bio, join date and
  portfolio URL (plus location, public repository count, followers and following).
- Visible loading state (skeleton card) while the request is in flight.
- Clean **User Not Found** UI on HTTP 404 — the app never crashes on a bad username.
- Empty-input validation, HTTP 403/429 rate-limit message and network-error message.

### Phase 2 (P1) — Latest repositories

- A second native `fetch()` to the profile's `repos_url`.
- **Top 5 latest repositories** below the profile, sorted by `pushed_at`
  (falling back to `updated_at`), newest first.
- Repository names are clickable links that open in a **new tab**
  (`target="_blank" rel="noopener noreferrer"`).
- ISO timestamps are formatted human-readably (e.g. `25 Jan 2023`) by the
  `formatDate()` utility in `src/utils.js`.
- Each card also shows description, primary language with a coloured dot,
  star count and fork count.

### Phase 3 (P2) — Battle Mode

- Toggle to Battle Mode with two username inputs.
- Both developers are queried **simultaneously with `Promise.all()`**.
  Axios is authorised for this phase only, so all Axios code is confined to the
  Battle Mode section of `src/api.js`; Phases 1–2 use native `fetch()` exclusively.
- Each contestant's **total stars** are calculated by reducing
  `stargazers_count` over **all** of their public repositories
  (paginated at `per_page=100`, not just the first page).
- Winner card is highlighted **green**, loser **red**; a tie renders both cards
  amber with a Tie badge. Battling yourself is rejected with a friendly message.

![Battle Mode](screenshots/02-battle-mode.png)

![User Not Found state](screenshots/03-user-not-found.png)

## Tech stack

- **React 18 + Vite 6** (no framework was mandated; this keeps the bundle small)
- **Native `fetch()`** for Phases 1–2, **Axios** for Phase 3 only
- Plain CSS (dark GitHub-style theme, responsive grid: 3 / 2 / 1 columns)
- **Vitest** unit tests, **ESLint** (zero-warning gate)

## Getting started

```bash
npm install
npm run dev        # start the dev server
npm test           # run unit tests
npm run lint       # ESLint, zero warnings allowed
npm run build      # production build into dist/
npm run preview    # preview the production build
```

## GitHub API notes

- Endpoints used: `GET /users/{username}` and `GET /users/{username}/repos`
  (via `repos_url` in Phase 2).
- Unauthenticated requests are limited to **60 per hour per IP**. When GitHub
  returns 403/429 the app shows a graceful rate-limit message instead of failing.
- An optional token raises the limit: copy `.env.example` to `.env` and set
  `VITE_GITHUB_TOKEN`. Because this is a client-side app, the token is bundled
  into the browser code — only ever use a throwaway, read-only, no-scope token,
  and never commit a real `.env` (it is git-ignored).

## Testing

`src/utils.test.js` covers the pure logic with Vitest:

- `formatDate()` — ISO → `25 Jan 2023`, timezone-safe, invalid input handling
- `getLatestRepos()` — top-5 selection by latest activity, no input mutation
- `totalStars()` — star reduction across repositories
- `battleOutcome()` — winner/loser/tie decision
- `normalizeUrl()` — portfolio URL cleanup
- `mapHttpError()` — 404 / 403 / 429 / network / unknown error mapping

## Deployment

The app is a static site: run `npm run build` and deploy the `dist/` folder to
any static host (GitHub Pages, Netlify, Vercel, …). No server or secrets are
required; it talks to the public GitHub API directly from the browser. If you
deploy under a sub-path (e.g. GitHub Pages project sites), set `base` in
`vite.config.js` to that path before building.

## Project structure

```
├── index.html
├── public/favicon.svg
├── screenshots/          # submission screenshots
├── src/
│   ├── App.jsx           # Search mode + Battle Mode UI
│   ├── api.js            # fetch() for Phase 1–2, Axios for Phase 3 only
│   ├── utils.js          # date/number formatting, repo + star logic, errors
│   ├── utils.test.js     # Vitest unit tests
│   ├── main.jsx
│   └── styles.css
├── .env.example          # optional VITE_GITHUB_TOKEN placeholder
├── PROMPTS.md            # AI-assistance disclosure and prompt log
└── README.md
```

## Author

Akshat Soni — Prodesk IT internship, Sprint 3.
AI assistance was used; see [PROMPTS.md](PROMPTS.md) for the full disclosure.
