# Došašće 2026 — Kontestis migration plan

Decided 2026-11-27.

## Goal

- Users log in and submit on **Kontestis** (https://kontestis.ac). Kontestis judges and scores.
- Došašće shows task statements and **per-category leaderboards**.
- Došašće is a **purely static site** on Cloudflare Pages. No server functions, no Workers, no D1/KV.
- Supabase does auth (as the Kontestis OAuth client) and stores one table: user → category.

## Timeline

- Task 1 opens **Mon 2026-11-30**. Each task is open for 20 days. The next task opens 6 days later. There are 3 tasks.
- Monday must-have: task 1 page links to its Kontestis contest, and the rules text is published.
- Category login and the filtered leaderboard can land during week 1, before task 2 opens on 2026-12-06.

## Architecture

```
Browser ── static site (Cloudflare Pages, static files only)
  ├─ "Prijava" → supabase.auth.signInWithOAuth({ provider: "custom:kontestis" })
  │     → kontestis.ac/oauth/authorize (Google / AAI@EduHr login on Kontestis)
  │     → Supabase callback (Supabase exchanges code with client secret)
  │     → back to došašće, logged in (session handled by supabase-js in browser)
  ├─ no category yet → popup → INSERT profiles (RLS, insert-only = locked)
  └─ leaderboard: GET api.kontestis.ac/api/contest/:id/leaderboard (public, CORS *)
                  + SELECT profiles (anon) → join on Kontestis user id → filter by category
Submissions: on kontestis.ac (1 contest per task, all categories)
```

## Kontestis facts (verified from source, ItKlubBozoLagan/kontestis main)

- OAuth 2.0 authorization code flow, PR #146, in prod since 2026-11-21. No PKCE, no refresh tokens, no OIDC.
  - Authorize: `https://kontestis.ac/oauth/authorize?response_type=code&client_id&redirect_uri&state`
  - Token: `POST https://api.kontestis.ac/api/oauth/token`. Accepts the client secret as HTTP Basic or in the body. The code is single use and valid for 60 s. The access token lasts 7 days.
  - Userinfo: `GET https://api.kontestis.ac/api/oauth/userinfo` → `{sub, name, email, picture, permissions, organisations, contests}`. `sub` is the Kontestis user id as a string.
  - Redirect URIs must match exactly. They are set in Kontestis deploy config (`OAUTH_PROVIDER_CLIENTS`), not in code.
- An OAuth token **cannot** call submit or other API routes. It only unlocks `/userinfo`.
- Public leaderboard: `GET https://api.kontestis.ac/api/contest/:id/leaderboard` needs no auth when the contest is `public` and `show_leaderboard_during_contest` is on, or once the contest is over. Rows contain `user_id`, `full_name`, `score` (per problem), `email_domain`, `edu_mail_domain`, `elo`. There is **no submission timestamp**.
- CORS is `*` (live preflight checked). Rate limiting is per IP.
- No contest-group exclusivity exists, which is why the category lock lives on our side.

## Supabase setup

1. Dashboard → Auth → Custom providers → **OAuth2** (free plan allows up to 3):
   - identifier `custom:kontestis`, plus client id and secret from visen
   - authorization / token / userinfo URLs as above
   - `pkce_enabled: false` (Kontestis ignores PKCE)
   - copy the shown Callback URL (`https://<project>.supabase.co/auth/v1/callback`) and give it to visen
2. Table:
   ```sql
   create table profiles (
     user_id uuid primary key default auth.uid() references auth.users on delete cascade,
     kontestis_id text unique not null,   -- filled by trigger from auth.identities, not client
     category text not null check (category in ('osnovna','srednja','preddiplomski','diplomski','open')),
     created_at timestamptz default now()
   );
   ```
   - RLS: `insert` only where `user_id = auth.uid()`. **No update policy**, so the category is locked; admins can change it manually.
   - A trigger (security definer) sets `kontestis_id` from `auth.identities.identity_data->>'sub'` (or `provider_id`).
   - Anon/authenticated `select (kontestis_id, category)`. Kontestis ids are already public on its leaderboard.
3. Keep the old 2025 tables/view for history (or export once to static JSON).

## Frontend changes

- `useAuthClient`: provider `"google"` → `"custom:kontestis"`. The OAuth callback is handled client-side by supabase-js; delete `src/app/api/auth/callback`.
- Category popup after login if no `profiles` row. Delete `src/app/api/user/category` (category no longer lives in user_metadata).
- Leaderboard component: fetch Kontestis leaderboard + profiles, join, filter. Users without a category are not shown. Full names shown. Closed tasks read the final JSON snapshot.
- Delete `src/app/api/submit`, `src/app/api/leaderboard`, the SolutionBox, dead `src/app/proxy.ts`, and `src/features/auth/useAuthServer.ts`.
- Task pages link to the Kontestis contest. Rules text: "choose your category on Došašće; it is final for all 3 tasks".
- Build: pure static output; drop `@cloudflare/next-on-pages`, `vercel`, `wrangler`. This removes most of the 49 Dependabot alerts and the RSC prefetch-loop bug.

## Hosting

See `plan-nuxt.md` (Nuxt 4 static, Cloudflare Pages, output dir `dist`).

## Security checklist (Supabase)

- Only the publishable key in the frontend; the secret key never.
- RLS on every table. `profiles`: insert own row only, no update/delete; anon reads only `kontestis_id`, `category` (column grant or view).
- Auth: disable email/password signup and the Google provider, so Kontestis is the only way in.
- Auth URL config: Site URL `https://dosasce.xfer.hr`, plus redirect URLs for prod and `http://localhost:3000`.
- Run Security Advisor after the migration.

## Who does what

- **Dominik / visen (before Monday):** create the task 1 contest on Kontestis; get `client_id` and secret; visen registers the Supabase callback URL.
- **Dominik (Supabase dashboard):** add the `custom:kontestis` provider, disable other providers, set URL config.
- **Code (Claude):** Monday content changes; then the `profiles` SQL, auth swap, category popup, client-side leaderboard, Nuxt rewrite (`plan-nuxt.md`), removing the API routes and Cloudflare deps.
- **Dominik (Cloudflare Pages):** switch build output dir to `dist`, remove old env vars (`SUPABASE_SECRET_KEY`, `BACKEND_URL`).

## Ask visen

1. Our `client_id`, and register the Supabase callback URL as redirect URI. That's the only one needed, since Supabase is the client (local dev also goes through it).
2. Create the task contests (or give us rights): `public`, `show_leaderboard_during_contest = true`. Contest ids.
3. Can Kontestis score our optimisation-style problems (custom tester, score 1–100000, earlier submission wins ties)?
4. Is relying on the public leaderboard route OK? Any rate limits?
5. Is `sub` stable if a user links both Google and AAI?
6. Later: an OAuth `submission` scope so users could submit from Došašće.

## Unverified / to test

- Whether Supabase maps the userinfo `sub` into `auth.identities` (`provider_id` / `identity_data.sub`).
- Supabase's client-auth method toward the token endpoint (Kontestis accepts both Basic and body, so this should be fine).
- Users with the same email as last year's Google accounts: linked or new user.
- Ties: live leaderboard has no time data (shared rank live); final snapshot ranks ties by earliest best-score submission id from the public-after-contest `GET /api/submission/by-problem-all/:problem_id`. See `plan-nuxt.md`.

## Old stuff

- `dosasce-backend` (FastAPI + Judge0): retired. Only the problem content (`tester.py`, `sanitize.py`) is reusable, on the Kontestis side.
