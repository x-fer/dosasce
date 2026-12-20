# Supabase design (2026)

Status: SQL written and tested on `supabase/postgres:17.6.1.178` (Docker), not yet applied to the live project.

## Kontestis setup: 3 contests, 1 problem each

- One Kontestis contest per task (2026: 3 contests). Each contest's `start_time` = that task's opening time.
- Why: Kontestis has no per-problem release time. All problems of a contest become visible at the contest start (`GET /api/problem?contest_id=` returns `[]` before it). With one contest per task, problems can be created in advance and appear on their own at the start.
- Each contest: `public = true`, `show_leaderboard_during_contest = true`, end = our `closesAt` / season end.
- When a task opens we also push its statement page to git.

## Joining (participants)

- Each participant must **join each contest** on Kontestis: with its join code (`POST /api/contest/join {join_code}`) or, because the contests are public, with the Register button on the contest page (`POST /api/contest/<id>/members/register`, no code). 3 contests = 3 joins.
- The join code is not a secret: `GET /api/contest/<id>` returns `join_code` to anonymous callers.
- Joining works any time before the contest ends, including before the start, so all codes can be published on day 1.
- **Only members' submissions count.** Kontestis grades any submission to a public contest's problem, but only writes the score if the user is a contest member and the contest is running (`apps/backend/src/lib/evaluation.ts`: `if (!contestMember) return;`). Points are not added retroactively after joining.
- Show the join code on each task page and in announcements with a clear warning: join before submitting.

## Kontestis leaderboard (from source, `dev` branch)

`GET https://api.kontestis.ac/api/contest/<contest_id>/leaderboard`

- Public when the contest is `public` and either over, or running with `show_leaderboard_during_contest`. Otherwise 401/403. Before `starts_at` it always needs `VIEW_PRIVATE`, so the fetches in the 5 minutes before the start only log a warning. GETs are not rate-limited.
- Envelope `{status, data, errors}`; `data` is a superjson **string**: rows at `((content::jsonb ->> 'data')::jsonb) -> 'json'`. Confirmed with a real call (404 body `{"status":404,"data":"{\"json\":{}}","errors":["Not Found"]}`).
- Row: `id, user_id, contest_id, contest_permissions` (bigint → decimal strings), `score {"<problem_id>": number}`, `exam_score`, `full_name`, `email_domain`, `edu_mail_domain?`, `elo`, `best_submission_at {"<problem_id>": ISO time}`, `score_reached_at?`.
- Organizers (`VIEW_PRIVATE`) are already filtered out.
- `user_id` = OAuth `sub` = `profiles.kontestis_id` (decimal text).
- `best_submission_at` (Kontestis #153, live since 2026-12-05): per problem, the submission time of the earliest in-contest submission with the member's best score. Stored as `leaderboard.best_at` and used as the tie-break. It is computed from the submissions, whether or not the user was a member yet, so it can disagree with the stored `score` after a rejudge that lowers a score (stored score only ever goes up) or when the best submission was made before joining. `score_reached_at` is the latest of those times (same value with one problem per contest). `last_submission_at` (#149) was removed again in #154.
- Kontestis keeps the best score per problem (#152 fixed), so a worse resubmission no longer lowers it.
- If any member row has a null name or email the whole endpoint returns 500 → refresh keeps the old rows and the leaderboard silently goes stale. Check with `SELECT task, max(updated_at) FROM public.leaderboard GROUP BY 1`.

## Files (run in order in the SQL editor; all safe to re-run)

| File                       | What                                                                                                                                                                               |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `00-base.sql`              | `private` schema (not exposed), default privileges (no auto-grants to anon/authenticated)                                                                                          |
| `10-profiles.sql`          | `profiles` table, category CHECK + migration                                                                                                                                       |
| `11-profiles-identity.sql` | trigger: forces `user_id`, `kontestis_id`; refuses accounts with any non-Kontestis identity, password or anonymous                                                                 |
| `12-profiles-access.sql`   | RLS insert (own row, current year, Nov 1 - Dec 20) + own-row select; grants `INSERT/SELECT (year, category)` only; drops old RPCs                                                  |
| `20-leaderboard.sql`       | `http` + `pg_cron`, `private.leaderboard_tasks`, `public.leaderboard`, `public.leaderboard_positions`, view `public.leaderboard_marked`, `private.leaderboard_refresh()`, cron job |
| `21-leaderboard-tasks.sql` | admin config: which Kontestis contest/problem per task (edit ids + times, re-run)                                                                                                  |

## Leaderboard flow

```
pg_cron (every minute, as postgres)
  └─ private.leaderboard_refresh()
       for each task with now() in [starts_at - 5 min, ends_at + 24 h]:
         http_get(api.kontestis.ac/api/contest/<contest_id>/leaderboard)   (10 s timeout)
         parse superjson → join profiles (kontestis_id, year) → score for problem_id > 0
         replace that task's rows in public.leaderboard and public.leaderboard_positions (one subtransaction)
browser → supabase.from('leaderboard_marked').select('name,category,score,best_at,updated_at,is_own')
                  .eq('year', y).eq('task', n).order('rank').order('position')     (poll every 60 s while visible)
```

- `http` (synchronous) is fine here: cron runs as `postgres`, which has no statement timeout. The 3 s `anon` limit never applies because clients never trigger the fetch.
- Any error (HTTP ≠ 200, bad JSON, not an array, row count halves when ≥ 10 rows) → that task keeps its old rows, WARNING in Postgres logs.
- Rank: `rank()` by score desc, then `best_at` asc (whoever reached the score first). Same score and same or unknown time share a rank. `position` = `row_number()` in the same order, unique within a task. A member repeated in the response counts once (best score); a time that is not an ISO string becomes null. Only people registered on Došašće for that year, score > 0. Name null if empty or contains `@` (UI shows "Anonimni"). Names capped at 100 chars.
- Category tabs filter client-side on `category`; "Ukupno" = no filter; rank is recomputed within a tab from the server order (same score and time share a rank).
- Own row: `public.leaderboard_positions (user_id, year, task, position)`, written by the same refresh. RLS shows a logged-in user only their row, and only `year`, `task`, `position` are granted, so nobody can map a leaderboard row to an account. The view `public.leaderboard_marked` (`security_invoker`) left-joins it to the leaderboard and adds `is_own`: true on the caller's own row, false everywhere for anon. One statement reads both tables in one snapshot, so the mark cannot land on a wrong row.
- One request per page view and per poll for everyone, logged in or not.
- Alternatives not taken: Kontestis id or a hash of it on the public rows (maps every row to a Kontestis account, and the member list is public so a hash is reversible); a definer view or RPC (breaks the no-definer rule, advisor lints 0010 / 0029); two separate client queries matched on `position` (a refresh between them marks the wrong row).
- People who joined on Kontestis but chose no category on Došašće are not listed. The task page and the leaderboard show them a notice (logged out: sign in; logged in without category: choose one) while the task is open.
- Data lag ≤ ~1 min. ~3 requests/min to Kontestis while contests run, none otherwise.

## Security

- Clients can call no SECURITY DEFINER function. Access is only:
  - `profiles`: insert own row (`year`, `category`), select own row (`year`, `category`). No update/delete. `user_id`/`kontestis_id` neither readable nor filterable.
  - `leaderboard`, `leaderboard_marked`: select only. No ids/emails. Never add an id column to `leaderboard`: its table-level grant makes every new column public.
  - `leaderboard_positions`: select own row (`year`, `task`, `position`). anon has the same column grant (the view needs it) but no policy, so always 0 rows. `user_id` neither readable nor filterable.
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

Updating `20-leaderboard.sql` later (2026-12: `best_at`, `position`, `leaderboard_positions`, `leaderboard_marked`): re-run the file **before** deploying the frontend that reads the view. The file runs as one transaction with a 5 s lock timeout; if it times out behind a running refresh, run it again. The old frontend keeps working with the new SQL; the new frontend against the old SQL shows an empty leaderboard. New columns fill in on the next cron run (≤ 1 min) for tasks inside their fetch window.

## Open questions

1. ~~Tie-break~~ Closed 2026-12-06: Kontestis returns `best_submission_at`, earlier time wins.
2. Final archive after the contest: from `public.leaderboard` or Kontestis `by-problem-all` (public after the end).

## Later

- Season end model: one `endsAt` per year, tasks only `opensAt`; registration window until `endsAt` (replaces hardcoded Nov 1 - Dec 20 in `12` and `years.ts`).
