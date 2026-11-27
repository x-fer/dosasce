# Došašće — Nuxt rewrite plan

Goal: a stable, static site where each year = write 3 tasks + one config entry + `pnpm up`.
Submissions and judging happen on Kontestis; Došašće shows tasks, rank lists, archive. See `KONTESTIS_PLAN.md` for the Kontestis/Supabase auth details.

## Stack

| Need | Nuxt 4 (`nuxt generate`, static) |
|---|---|
| Landing, 404 | `pages/index.vue`, `error.vue` |
| Task routes from config | `pages/[year]/[task].vue` plus a `years.ts` config, prerendered per year and task |
| Rank list from config | `pages/[year]/[task]/rank.vue` reading the same config (Kontestis contest ids). Data is fetched in the browser. |
| Archive | The same pages for past years. A year is in progress or archived based on config dates. Past results come from a static JSON snapshot. |
| Category page | `pages/category.vue` with supabase-js |
| SEO | `useSeoMeta()` built in, real HTML per page. |
| Task text | Official `@nuxt/content`, Markdown with Vue components (MDC) |
| UI | Nuxt UI (official, free): table, modal, select, buttons. No separate component-library decision. |
| Auth | Plain supabase-js in a small client plugin. Skip `@nuxtjs/supabase`. |
| Hosting | Static on Cloudflare Workers (static assets only, no Worker script), €0, no adapter (see Hosting) |

Rule: Nuxt + Nuxt UI + Nuxt Content + supabase-js. Nothing else.
Allowed exceptions: `@iconify-json/lucide` (icons bundled at build; otherwise Nuxt UI fetches them from the Iconify API at runtime). Dev: `eslint`, `@nuxt/eslint`, `typescript`, `vue-tsc`, `prettier`.

Versions (2026-11-27): nuxt 4.7.0, @nuxt/ui 4.13.1 (MIT), @nuxt/content 3.17.0, supabase-js 2.119.2, tailwindcss 4.3.5.

## Data flow

- **Auth:** `signInWithOAuth({ provider: "custom:kontestis", options: { redirectTo: <site>/auth/callback } })` → Kontestis login (Google / AAI@EduHr) → Supabase callback → `/auth/callback` (prerendered page) → supabase-js exchanges `?code` (`flowType: 'pkce'`, set explicitly; default is implicit) → wait for `getSession()` → no `profiles` row for this year? → `/category`.
- **Category:** insert into `profiles` (RLS insert-only = locked for the year).
- **Rank list:** browser fetches `GET https://api.kontestis.ac/api/contest/:id/leaderboard` (public, CORS `*`, not rate-limited, unpaginated, ~0.5–1 MB for a few thousand users) + `profiles` (`kontestis_id`, `category`) from Supabase → join → filter. Cache 30–60 s, retry with backoff.
- **After the competition:** final rank lists are saved as JSON in the repo, and closed tasks / past years read only that JSON. Kontestis and Supabase are used live only while the competition runs (Supabase free tier pauses after 7 days idle anyway).

## Config

```ts
// years.ts
export default [
  {
    year: 2026,
    announcement: "…",                                   // hero banner, optional
    awards: { date: "2026-12-…T18:00", location: "FER, Unska 3, …" },
    sponsors: [{ name, logo, url, text }],
    categories: ["osnovna", "srednja", "preddiplomski", "diplomski", "open"],
    hiddenKontestisIds: [],                              // DQ, test accounts, organisers
    tasks: [
      { num: 1, title: "…", opensAt: "2026-11-30", closesAt: "2026-12-19",
        kontestisContestId: "…", kontestisProblemId: "…" }, // leaderboard score map is keyed by problem id
      // tasks 2, 3
    ],
  },
  { year: 2025, archived: true, /* … */ },
];
```

Task text: `content/<year>/<n>.md`, assets in `public/problem-assets/<year>/<n>/`.

## Pages

- **Landing:** Hero (logo, announcement banner from config), Timeline (one card per task: "Otvori zadatak" while open, otherwise dates; final awards card), About, Organizers (X.FER, EESTEC LC Zagreb, FER), Sponsors (per year from config), Contact (dosasce@xfer.hr, Instagram), FAQ (accordion).
- **Task** `/[year]/[task]`: cover image, statement, download buttons for `input.txt` + `tester.py` (`TaskFiles` component), "Predaj na Kontestisu" button (contest link), link to rank list.
- **Rank list** `/[year]/[task]/rank`:
  - Category tabs (Ukupno + categories). Default tab = the user's category.
  - Columns: rank, full name, score (`toFixed(2)`). **Public data is only name + surname + score.** Never show emails, usernames, avatars or ids. If a name is missing or looks like an email, show `Anonimni`, never the raw value.
  - Highlight your own row. Back-to-task link.
  - Ties while the task is live: equal scores share a rank (Kontestis has no time data live, see Ties). The final JSON has exact time-ordered ranks.
  - **Users without a category are not shown.** Someone who only submits on Kontestis without picking a category on Došašće doesn't appear. If you're logged in without a category, show a banner telling you to pick one. Logged in but not in the Kontestis contest: say "join the contest on Kontestis".
  - Kontestis down: show "Kontestis nedostupan" plus a link to the Kontestis leaderboard, not an empty table.
  - Closed task: read the final JSON, not Kontestis.
- **Archive** `/arhiva`: year list → same task/rank pages. Rank data comes from `public/archive/<year>/<n>.json`. The 2025 archive keeps the Vrijeme column.
- **Category** `/category`: name/email from the session, category radio list with descriptions, warning "final for this year".
- **Rules / privacy:** only a note for now; maybe added at the end. Content if added: scoring, ties, category lock; what we store (Supabase auth user, `profiles`), erasure contact.
- `/example-problem`, `/how-to-create-a-problem` (migrate).
- `error.vue` → 404 "Patuljci nisu izgradili ovu stranicu".

## Layout and styling

- Fixed red header with "došašće++" logo and hamburger menu: opened tasks, rank lists, Arhiva, login / avatar + name / Kategorija / Odjava.
- Footer ("Running since 2023 • Made with <3 by X.FER") with the Christmas-tree separator. Separators (5 SVG patterns), moving icon background.
- Brand tokens into the Nuxt UI theme: red `#e63047`, light-red `#fbd3d9`, green `#0c6e30`, light-green `#d9f2e3`, yellow `#f59e0b`, light-yellow `#fef3c7`, black `#191516`, white `#fdfbfe`.
- Fonts: Monomaniac One (local TTF, headings), Albert Sans, Fira Code. Prose overrides (serif headings, light-red code, red list markers), red scrollbar, snow pattern.
- `lang="hr"`. Croatian only, no i18n.
- Auth-dependent UI (login button, avatar, own row, category default) inside `<ClientOnly>` or switched in after mount. The prerendered HTML is always logged out. Never wrap `<NuxtPage>` in it.

## Build, prerender, hosting

- **Unopened tasks:** the organizing team pushes each task to the repo exactly when it should open (existing process for 3 years). An unpushed task isn't in the repo, so it can't leak. Never commit a task early: anything in the build is public through the HTML, `_payload.json` and the Nuxt Content SQL dump.
- Prerender routes generated from `years.ts` in `nitro.prerender.routes` (the crawler won't find unlinked pages), for `/[year]/[task]` and `/[year]/[task]/rank`. Set `failOnError: true`.
- 404: keep the generated `404.html`, served with a 404 status via `not_found_handling: "404-page"`. Enable `experimental.prerenderErrorPages` so it contains `error.vue`.
- **No trailing slashes** (Nuxt's default). Set `html_handling: "drop-trailing-slash"` in `wrangler.jsonc`: `/2026/1/index.html` is served at `/2026/1`, and `/2026/1/` redirects to `/2026/1`. Keep Nuxt's default `<route>/index.html` output and NuxtLink's default (no slash). Link task files with absolute paths (`/2026/1/input.txt`), never relative ones.
- Nuxt Content:
  - `useAsyncData` with fixed keys (e.g. `task-2026-1`) so navigation reads `_payload.json` and never downloads the SQLite WASM + SQL dump. Check the Network tab after the build.
  - `content.experimental.sqliteConnector: 'native'` (Node ≥ 22.5; avoids better-sqlite3).
  - Fallback if the WASM still shows up: `@nuxtjs/mdc` + `<MDCRenderer>`.
- Cloudflare Workers (static assets, deployed by Workers Builds from Git, `wrangler deploy`, never `wrangler pages deploy`):
  - Assets-only `wrangler.jsonc`: `name`, `compatibility_date`, `assets: { directory: "./.output/public", not_found_handling: "404-page", html_handling: "drop-trailing-slash" }`. No `main`, so no Worker script runs and every request is a free static-asset request.
  - Build command `pnpm generate`, deploy command `npx wrangler deploy`.
  - Unverified: Nitro may auto-detect a Cloudflare preset in Workers Builds and write somewhere other than `.output/public`. Check the first build log. If it does, force `nitro.preset: 'static'` or point `assets.directory` at the real output.
  - Node and pnpm are pinned in `mise.toml` (see Ops). Also set `NODE_VERSION` and `PNPM_VERSION` in the Workers Builds env until the build is confirmed to read mise.
  - Custom domain `dosasce.xfer.hr`: the `xfer.hr` zone is on Cloudflare, so a Workers custom domain works.
  - Turn off Rocket Loader and Email Obfuscation.
  - Optional `_headers`: `/_nuxt/*` immutable (applies to static assets, which is everything here).
- Why not Pages: it's not deprecated, but Cloudflare tells new projects to use Workers and puts all new feature work there.

## SEO

- `useSeoMeta` per page (title, description, `og:*`). Canonical / `og:url` built from `runtimeConfig.public.siteUrl` (not `useRequestURL`, which breaks in Nuxt 5 prerender).
- Static OG images: `public/og/default.png`, optionally per task. No nuxt-og-image.
- Sitemap: `server/routes/sitemap.xml.ts` built from `years.ts` and added to the prerender routes, so it becomes a static file (no module). Add `robots.txt` and a favicon in `public/`.
- The current site has none of these; this is all new.

## Supabase

```sql
create table profiles (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  year int not null,
  kontestis_id text not null,          -- set by trigger from auth.identities, not client
  category text not null check (category in (/* final list */)),
  created_at timestamptz default now(),
  primary key (user_id, year),
  unique (kontestis_id, year)
);
```

- `year` in the key, so categories don't carry over between years (students change level).
- RLS:
  - insert only your own row, for the current year;
  - no update/delete (locked);
  - anon reads only `kontestis_id`, `category`, `year` (column grant or view).
- Verify end to end that the Kontestis `sub` lands in `auth.identities` (`provider_id` / `identity_data.sub`) **before** writing the trigger. The whole join depends on it.
- Auth settings:
  - disable email signup and Google;
  - Site URL plus redirect allow list: prod `/auth/callback`, `http://localhost:3000/**`, `https://*-dosasce.<account>.workers.dev/**` (Workers preview URLs; the pattern is unverified);
  - run Security Advisor.
- Admin runbook (SQL): change category, delete a user (GDPR erasure). Contact: dosasce@xfer.hr.
- Backup `profiles` + `auth.users (id, email)` before the awards (free tier has no PITR).
- Keep the Kontestis client secret only in Supabase plus a password manager (so it isn't lost by next year).

## Kontestis setup (with visen, before each task opens)

- Contest: `public`, `show_leaderboard_during_contest` on, correct start + 20-day duration, `require_edu_verification` off.
- **Score precision:** Kontestis scores are integers (`Math.round(partial * awarded_score)`). Set the problem's `awarded_score = 10_000_000`, have the tester print `partial:<score/100000>`, divide by 100 for display. Output-only problem type (max 8 MB).
- **Ties (checked in source, origin/dev):**
  - Live leaderboard: `contest_member_scores` stores only the best `score` with no time (`schema.ts:190`). The query has no ORDER BY (`Repositories.ts:207`). Kontestis's own UI sorts by score only (`apps/frontend/.../Leaderboard.tsx:59`, `apps/web/.../ContestLeaderboard.tsx:67`). So live ties come back in arbitrary order. `submissions.created_at` is only a `date`.
  - **After the contest ends**, `GET https://api.kontestis.ac/api/submission/by-problem-all/:problem_id` is public (`SubmissionHandler.ts:138`; the permission check applies only while the contest runs). It returns every submission with `id`, `user_id` and `awarded_score`.
  - Submission ids are time-ordered snowflakes, so a smaller id means an earlier submission. Rule: per user, take the earliest submission with their best score; ties are ranked by it. **The final JSON snapshot uses this, so "earlier submission wins" is exact.**
  - Optional: ask visen to expose that best-submission id on the live leaderboard too.
- POST rate limit is 60/min per IP: school labs behind one NAT share it. Ask visen to raise or whitelist it.
- Freeze is automatic (scores are ignored after the contest ends). Kontestis staff are already filtered out of the leaderboard.

## Ops

- Monitoring: UptimeRobot (free) on the site and the Kontestis leaderboard endpoint. Cloudflare Web Analytics (cookieless, no consent banner).
- Final snapshot script `scripts/snapshot.ts`, run after each task closes:
  - fetch the leaderboard, `by-problem-all` submissions and profiles;
  - drop users without a category;
  - rank by score desc, then earliest best-score submission id;
  - keep only full name, category and score per row (rank comes from the row order); no emails, ids, usernames or avatars;
  - commit `public/archive/<year>/<n>.json`.
- **2025 archive now:** export the Supabase `leaderboard` view (db/leaderboard.sql) to JSON (sorted by score desc, then submitted_at asc; keep only `full_name`, `user_category`, score and the Vrijeme time) before the old tables go away.
- Convert the 2025 covers (7 MB PNGs) to webp/jpg.
- Pin the major version: `"nuxt": "^4.7"`, so `pnpm up` stays on 4.x. Nuxt 5 is expected around Q4 2026, and Nuxt 4 is supported until 6 months after that. Set `future.compatibilityVersion: 5` now so the jump is mostly done.
- Versions: `mise.toml` pins Node 26.13.1 (Active LTS since 2026-10-28, EOL 2029-04-30) and pnpm 12.23.0 (pnpm 12 supports Node 18–26). Bump both once a year in the rollover.

## Decisions (2026-11-27)

- Categories are separate: osnovna, srednja, preddiplomski, diplomski, open. (Osnovna + srednja used to be one "školarci" category; update the FAQ.)
- Users without a category are not shown anywhere on Došašće.
- Full names are shown.
- No prize logic on the site (no winner highlight, no prize-eligibility rules).
- After a task closes, its rank list is frozen into JSON in the repo and Kontestis is no longer queried for it.
- Tasks are pushed by the organizing team exactly at opening time; no scheduled builds.
- Rules and privacy pages: just a note for now, maybe added at the end.

- Timing: the Nuxt rewrite happens now, before task 2 (Dec 6), step by step.

## Year rollover checklist

1. Unpause Supabase; confirm the custom provider + redirect URLs.
2. Confirm the Kontestis OAuth client/secret still work; visen creates 3 contests (settings above).
3. Previous year: check that every task's final JSON is committed, then mark the year `archived`.
4. Add the `years.ts` entry (dates, contest + problem ids, sponsors, awards, empty hide list).
5. Push `content/<year>/<n>.md` + assets for each task exactly at its opening time.
6. Update FAQ, sponsors.
7. `pnpm up` (stays within the pinned major), `pnpm generate`.
8. Smoke test: login, category pick, leaderboard join (test account on the hide list), monitors.

## Out of scope

Submitting on Došašće, input checker/validation, own judging, server functions.
