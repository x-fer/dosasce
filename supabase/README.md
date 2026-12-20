# Supabase

`public.profiles` (user → category per year) and the live leaderboard. Source of truth: the numbered SQL files here.

| File                                                     | What                                                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`00-base.sql`](./00-base.sql)                           | `private` schema, default privileges                                                                  |
| [`10-profiles.sql`](./10-profiles.sql)                   | `profiles` table, category CHECK + migrations, terms acceptance columns                               |
| [`11-profiles-identity.sql`](./11-profiles-identity.sql) | trigger forcing `user_id` / `kontestis_id` (Kontestis-only accounts)                                  |
| [`12-profiles-access.sql`](./12-profiles-access.sql)     | RLS: insert (registration window) + own-row select, column grants                                     |
| [`20-leaderboard.sql`](./20-leaderboard.sql)             | http + pg_cron refresh into the public read-only `leaderboard` table (see [`DESIGN.md`](./DESIGN.md)) |
| [`21-leaderboard-tasks.sql`](./21-leaderboard-tasks.sql) | admin config: Kontestis contest/problem per task (edit, then run)                                     |
| [`22-leaderboard-stop.sql`](./22-leaderboard-stop.sql)   | season end: removes the refresh cron job 24 h after the last task ends                                |

## Apply

Supabase dashboard → SQL Editor → paste and run each file **in numeric order** (00, 10, 11, 12, 20, 21; 22 once the tasks are final). Every file is safe to re-run: tables are created once; triggers, policies, grants, functions and the cron job are replaced.

## How it works

- `profiles(user_id, year, kontestis_id, category)`, one row per user per year.
- Insert only own row for the current year; no update/delete → category locked. Admins change it via SQL.
- `kontestis_id` set by trigger from `auth.identities` (`provider = 'custom:kontestis'`), client value ignored.
- Clients read only their own row and only `year`, `category`: `from('profiles').select('category').eq('year', y)`. `user_id` / `kontestis_id` are not readable or filterable (`select('*')` fails). The live leaderboard is built by cron (`20-leaderboard.sql`) into `public.leaderboard` (rank, position, name, category, score, best_at), readable by anyone, writable by nobody. Clients read it through the view `public.leaderboard_marked`, which adds `is_own` (true only on the logged-in user's own row, via `public.leaderboard_positions`; `user_id` not readable).
- Email, name, picture from Kontestis live in `auth.users` / `auth.identities` (private, never sent to other users).
- No SECURITY DEFINER function is callable by clients (only the trigger and the cron refresh, both unreachable). Security Advisor should have no 0028/0029 warnings.

## Registration window (subject to change)

Category can be chosen only **Nov 1 – Dec 20, Europe/Zagreb** of the current year. Dates are provisional. To change them, edit both:

- `profiles_insert_own` policy in `12-profiles-access.sql` (`make_timestamp(year, 11, 1, …)` / `make_timestamp(year, 12, 21, …)`, end exclusive), then re-run the file;
- the window check in `validateYears` in `app/config/years.ts` (UTC, Zagreb is UTC+1 in Nov/Dec).

## Dashboard checklist

- [ ] Auth → Providers: custom OAuth2 `custom:kontestis` enabled (`pkce_enabled: false`); Email, Google and the rest disabled; signups through Kontestis only.
  - Token auth method `client_secret`, scopes empty, attribute mapping `{"full_name": "name", "avatar_url": "picture"}`.
  - Client ID `dosasce` (secret from Kontestis, never committed). Plain OAuth 2.0, no PKCE.
  - Authorization URL `https://kontestis.ac/oauth/authorize`, token URL `https://api.kontestis.ac/api/oauth/token`, userinfo URL `https://api.kontestis.ac/api/oauth/userinfo`.
  - Kontestis-side redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
- [ ] Auth → Sign In / Providers → **"Confirm email" OFF**. Kontestis userinfo has no `email_verified`, so with it ON every login fails with `provider_email_needs_verification`.
- [ ] "Allow new users to sign up" stays ON.
- [ ] Auth → URL Configuration: Site URL `https://dosasce.xfer.hr`; redirect URLs `https://dosasce.xfer.hr/auth/callback**` only (`**` needed: `redirectTo` carries `?next=`). `http://localhost:3000/**` only while developing; remove before launch.
- [ ] Verify providers: `curl -s "$NUXT_PUBLIC_SUPABASE_URL/auth/v1/settings" -H "apikey: $NUXT_PUBLIC_SUPABASE_KEY"` → every `external.*` false (incl. `email`, `anonymous_users`, `google`, `phone`). Email/anonymous + Confirm email OFF = account takeover via auto-linking; profiles trigger refuses such accounts as a backstop.
- [ ] Auth → manual identity linking OFF.
- [ ] Data API: exposed schemas `public` (+ `graphql_public`) only, never `private`.
- [ ] Frontend uses only the publishable (anon) key.
- [ ] Security Advisor + Performance Advisor: no new errors.

## Admin runbook (SQL Editor, runs as `postgres`)

Find a user:

```sql
select p.*, i.identity_data ->> 'email' as email
from public.profiles p
join auth.identities i on i.user_id = p.user_id and i.provider = 'custom:kontestis'
where p.kontestis_id = '<kontestis id>';
```

Change category:

```sql
update public.profiles set category = 'otvorena'
where kontestis_id = '<kontestis id>' and year = 2026;
```

Add a profile manually (no JWT in the SQL editor, so pass `user_id`; `kontestis_id` is still filled by the trigger):

```sql
insert into public.profiles (user_id, year, kontestis_id, category)
values ('<auth user uuid>', 2026, '', 'skola');
```

Delete user / GDPR erasure (cascades to `profiles` and `auth.identities`; or Dashboard → Authentication → Users → Delete):

```sql
delete from auth.users
where id in (select user_id from public.profiles where kontestis_id = '<kontestis id>');
```

Afterwards also remove the person from any committed rank-list JSON snapshot if they ask. `public.leaderboard` and `public.leaderboard_positions` drop them on the next refresh while the contest is active; after that, `delete from public.leaderboard where year = … and name = …`.

Backup export (run, then "Export → CSV/JSON" in the result pane, or copy the single JSON cell):

```sql
select json_agg(p order by p.year, p.created_at)
from (select year, kontestis_id, category, created_at, user_id from public.profiles) p;
```
