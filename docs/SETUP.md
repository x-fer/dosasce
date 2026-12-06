# Setup

## Toolchain

Node and pnpm are pinned in `mise.toml` (pnpm also in `package.json` `packageManager`).

```sh
mise install
pnpm install
```

## Env

```sh
cp .env.example .env
```

| File            | Vars                                                   | Used by                         |
| :-------------- | :----------------------------------------------------- | :------------------------------ |
| `.env`          | `NUXT_PUBLIC_SUPABASE_URL`, `NUXT_PUBLIC_SUPABASE_KEY` | the site (publishable key only) |
| `.env.supabase` | `SUPABASE_SECRET_KEY`, `KONTESTIS_CLIENT_SECRET`       | `pnpm supabase:provider` only   |

Both are gitignored. Never commit secrets.

## Scripts

| Command                  | Does                                                                                                                                                    |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`               | dev server on http://localhost:3000                                                                                                                     |
| `pnpm generate`          | static build to `.output/public` (what gets deployed)                                                                                                   |
| `pnpm preview`           | serve the last build locally                                                                                                                            |
| `pnpm deploy`            | `generate` + `wrangler deploy` (manual deploy, normally Workers Builds does it)                                                                         |
| `pnpm typecheck`         | `vue-tsc` over the project                                                                                                                              |
| `pnpm lint`              | eslint; `pnpm lint:fix` to autofix                                                                                                                      |
| `pnpm format`            | prettier check; `pnpm format:fix` to write                                                                                                              |
| `pnpm images`            | check image variants (runs on every build); `pnpm images:fix` to strip source metadata and build variants from `images/` (see [Tasks](TASKS.md#images)) |
| `pnpm metadata`          | check image metadata with ExifTool (runs on every build); `pnpm metadata:fix` to strip it, pixels untouched                                             |
| `pnpm supabase:provider` | create or update the `custom:kontestis` OAuth provider in Supabase                                                                                      |

Run `typecheck`, `lint` and `format` before a PR.

## Test login locally

Needs the [Supabase setup](../supabase/README.md) done and `http://localhost:3000/**` in the Supabase redirect URLs.

1. `pnpm dev` → menu → **Prijava**.
2. Kontestis login + consent → `/auth/callback` → `/category` (first time only).
3. Pick a category → **Spremi kategoriju** → **Potvrdi**. It now shows as locked.
4. Reload: still logged in, menu shows your name, **Kategorija**, **Odjava**.
5. In the Supabase SQL editor, `profiles.kontestis_id` must equal the identity's `provider_id`:
   ```sql
   select provider, provider_id, identity_data from auth.identities order by created_at desc limit 5;
   select * from public.profiles;
   ```
6. Reset: `delete from public.profiles where kontestis_id = '<id>';`

Callback errors show the Supabase message. `provider_email_needs_verification` means "Confirm email" is still ON.

## Fake login (dev only)

`pnpm dev` only: add `?mock=` to any URL to fake the auth state without Kontestis. It sticks for the tab (sessionStorage) until `?mock=off`.

| URL                                               | State                                                                                                          |
| :------------------------------------------------ | :------------------------------------------------------------------------------------------------------------- |
| http://localhost:3000/2026/1?mock=out             | signed out, even if you are really logged in                                                                   |
| http://localhost:3000/2026/1?mock=no-category     | signed in as "Mock Korisnik", no category (header dot, notices)                                                |
| http://localhost:3000/2026/1/leaderboard?mock=own | signed in, category `otvorena`; first row in your category marked as own (no such row: the third, or the last) |
| http://localhost:3000/category?mock=no-category   | category form; saving only changes local state                                                                 |
| http://localhost:3000/?mock=off                   | back to the real session                                                                                       |

- Sign in and sign out switch between `no-category` and `out` without leaving the page.
- The Supabase client runs with an in-memory session, so a real stored login is ignored and all queries go out as anon. Nothing is written to the database.
- Unknown values log a warning and keep the saved mode.
- Run `?mock=off` before a real login: the mock client skips the `/auth/callback` code exchange.
- Code: `readMockAuth` and `setMock` in `app/composables/use-auth.ts`, wired in `app/plugins/supabase.client.ts`. Every mock branch is behind `import.meta.dev`, so `pnpm generate` drops it. Check with `grep -rlE "Mock Korisnik|mock-auth" .output/public` (no output).
