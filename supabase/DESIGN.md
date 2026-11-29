# Supabase design (2026)

Status: SQL written and tested on `supabase/postgres:17.6.1.178` (Docker), not yet applied to the live project.

## Kontestis setup: 3 contests, 1 problem each

- One Kontestis contest per task (2026: 3 contests). Each contest's `start_time` = that task's opening time.
- Why: Kontestis has no per-problem release time. All problems of a contest become visible at the contest start (`GET /api/problem?contest_id=` returns `[]` before it). With one contest per task, problems can be created in advance and appear on their own at the start.
- Each contest: `public = true`, `show_leaderboard_during_contest = true`, end = our `closesAt` / season end.
- When a task opens we also push its statement page to git.

## Joining (participants)

- Each participant must **join each contest** on Kontestis with its join code (organizer generates it; `POST /api/contest/join {join_code}`). 3 contests = 3 codes.
- Joining works any time before the contest ends, including before the start, so all codes can be published on day 1.
- **Only members' submissions count.** Kontestis grades any submission to a public contest's problem, but only writes the score if the user is a contest member and the contest is running (`apps/backend/src/lib/evaluation.ts`: `if (!contestMember) return;`). Points are not added retroactively after joining.
- Show the join code on each task page and in announcements with a clear warning: join before submitting.

## Kontestis leaderboard (from source, `dev` branch)

`GET https://api.kontestis.ac/api/contest/<contest_id>/leaderboard`

- Public when the contest is `public` and either over, or running with `show_leaderboard_during_contest`. Otherwise 401/403. GETs are not rate-limited.
- Envelope `{status, data, errors}`; `data` is a superjson **string**: rows at `((content::jsonb ->> 'data')::jsonb) -> 'json'`. Confirmed with a real call (404 body `{"status":404,"data":"{\"json\":{}}","errors":["Not Found"]}`).
- Row: `id, user_id, contest_id, contest_permissions` (bigint → decimal strings), `score {"<problem_id>": number}`, `exam_score`, `full_name`, `email_domain`, `edu_mail_domain?`, `elo`, `last_submission_at?`.
- Organizers (`VIEW_PRIVATE`) are already filtered out.
- `user_id` = OAuth `sub` = `profiles.kontestis_id` (decimal text).
- `last_submission_at` (Kontestis #149): the member's **last** submission in the contest window, not the best one. Not used as a tie-break (equal scores share a rank). Ask Višen for "time best score was reached" per problem if a tie-break is needed.
- If any member lacks name/email the endpoint returns 500 → refresh keeps the old rows.

## Files (run in order in the SQL editor; all safe to re-run)

| File                       | What                                                                                                                              |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `00-base.sql`              | `private` schema (not exposed), default privileges (no auto-grants to anon/authenticated)                                         |
| `10-profiles.sql`          | `profiles` table, category CHECK + migration                                                                                      |
| `11-profiles-identity.sql` | trigger: forces `user_id`, `kontestis_id`; refuses accounts with any non-Kontestis identity, password or anonymous                |
| `12-profiles-access.sql`   | RLS insert (own row, current year, Nov 1 – Dec 20) + own-row select; grants `INSERT/SELECT (year, category)` only; drops old RPCs |
| `20-leaderboard.sql`       | `http` + `pg_cron`, `private.leaderboard_tasks`, `public.leaderboard`, `private.leaderboard_refresh()`, cron job                  |
| `21-leaderboard-tasks.sql` | admin config: which Kontestis contest/problem per task (edit ids + times, re-run)                                                 |

## Leaderboard flow

```
pg_cron (every minute, as postgres)
  └─ private.leaderboard_refresh()
       for each task with now() in [starts_at - 5 min, ends_at + 1 h]:
         http_get(api.kontestis.ac/api/contest/<contest_id>/leaderboard)   (10 s timeout)
         parse superjson → join profiles (kontestis_id, year) → score for problem_id > 0
         replace that task's rows in public.leaderboard (one subtransaction)
browser → supabase.from('leaderboard').select('rank,name,category,score,updated_at')
                  .eq('year', y).eq('task', n).order('rank')     (poll every 60 s while visible)
```

- `http` (synchronous) is fine here: cron runs as `postgres`, which has no statement timeout. The 3 s `anon` limit never applies because clients never trigger the fetch.
- Any error (HTTP ≠ 200, bad JSON, not an array, row count halves when ≥ 10 rows) → that task keeps its old rows, WARNING in Postgres logs.
- Rank: `rank()` by score desc, ties share a rank. Only people registered on Došašće for that year, score > 0. Name null if empty or contains `@` (UI shows "Anonimni"). Names capped at 100 chars.
- Category tabs filter client-side on `category`; "Ukupno" = no filter; recompute shared rank within a tab.
- Data lag ≤ ~1 min. ~3 requests/min to Kontestis while contests run, none otherwise.

## Security

- Clients can call no SECURITY DEFINER function. Access is only:
  - `profiles`: insert own row (`year`, `category`), select own row (`year`, `category`). No update/delete. `user_id`/`kontestis_id` neither readable nor filterable.
  - `leaderboard`: select only. Contains no ids/emails.
- `private` schema: no usage for anon/authenticated.
- URL is built from `leaderboard_tasks.contest_id` (CHECK digits only, admin-set).
- `http` is owned by `supabase_admin`, so anon keeps EXECUTE on `extensions.http_*` and `postgres` can't revoke it (tested). Unreachable: the Data API exposes only `public` (+ `graphql_public`). Never add a client-callable function that calls `http`.
- Optional: drop `pg_graphql` if unused.

## Apply order

1. Run `00`, `10`, `11`, `12`. Deploy the frontend that reads `from('profiles').select('category')` together with `12` (it drops `my_category`).
2. Create the 3 Kontestis contests (public, leaderboard visible during contest), note contest + problem ids, generate join codes.
3. Run `20-leaderboard.sql`. Fill in ids and times in `21-leaderboard-tasks.sql` and run it.
4. `SELECT private.leaderboard_refresh();` once, check `public.leaderboard` and `cron.job_run_details`.
5. Run the verify block at the bottom of `20`.

## Open questions

1. Tie-break: wait for a per-problem "best score time" from Kontestis, or keep shared rank.
2. Final archive after the contest: from `public.leaderboard` or Kontestis `by-problem-all` (public after the end).

## Later

- Season end model: one `endsAt` per year, tasks only `opensAt`; registration window until `endsAt` (replaces hardcoded Nov 1 – Dec 20 in `12` and `years.ts`).
