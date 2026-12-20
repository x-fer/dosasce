-- Došašće 21: which Kontestis contests the leaderboard fetches (admin config).
-- Edit the values, then run in the SQL editor. Safe to re-run: existing rows are updated.
-- Depends on 20-leaderboard.sql.
--
-- One row per task. Each task is its own Kontestis contest with exactly one problem.
-- Find both ids in the Kontestis management URL:
--   https://kontestis.ac/management/<contest_id>/problems/<problem_id>
--
-- Columns:
--   year        competition year (same as profiles.year)
--   task        task number (1, 2, 3), same as in app/config/years.ts and the site URL /<year>/<task>
--   contest_id  Kontestis contest id (digits only)
--   problem_id  Kontestis problem id inside that contest (digits only)
--   starts_at   Kontestis contest start; fetching begins 5 min before
--   ends_at     Kontestis contest end; fetching stops 24 h after (rows stay afterwards)
--
-- Kontestis contest settings that must be set, otherwise the fetch gets 401/403:
--   Visibility: Public
--   Leaderboard visibility: During & after contest
--
-- Times are stored in UTC (Zagreb = UTC+1 in Nov/Dec). Keep in sync with app/config/years.ts.
-- 2026: tasks open 30.11., 07.12., 14.12. at 00:01 Zagreb; all end with the competition
-- on 20.12. at 23:59 Zagreb. Each Kontestis contest must use the same start and end.
--   Kontestis durations: task 1 = 20d 23h 58m, task 2 = 13d 23h 58m, task 3 = 6d 23h 58m

INSERT INTO private.leaderboard_tasks (year, task, contest_id, problem_id, starts_at, ends_at)
VALUES
    --                                     starts_at (UTC)           ends_at (UTC)
    (2026, 1, '649753720833183744', '649754597862150144', '2026-11-29 23:01:00+00', '2026-12-20 22:59:00+00'), -- dosasce-26-1: 30.11. 00:01 – 20.12. 23:59 Zagreb
    (2026, 2, '649753829394354176', '649754761498726400', '2026-12-06 23:01:00+00', '2026-12-20 22:59:00+00'), -- dosasce-26-2: 07.12. 00:01 – 20.12. 23:59 Zagreb
    (2026, 3, '649753961082916864', '649754874266783744', '2026-12-13 23:01:00+00', '2026-12-20 22:59:00+00')  -- dosasce-26-3: 14.12. 00:01 – 20.12. 23:59 Zagreb
ON CONFLICT (year, task) DO UPDATE
    SET contest_id = EXCLUDED.contest_id,
        problem_id = EXCLUDED.problem_id,
        starts_at  = EXCLUDED.starts_at,
        ends_at    = EXCLUDED.ends_at;

-- Remove a task (also stops its fetching; its leaderboard rows stay until deleted):
-- DELETE FROM private.leaderboard_tasks WHERE year = 2026 AND task = 3;
-- DELETE FROM public.leaderboard WHERE year = 2026 AND task = 3;
-- DELETE FROM public.leaderboard_positions WHERE year = 2026 AND task = 3;

-- Check ---------------------------------------------------------------------
-- Current config:
--   SELECT * FROM private.leaderboard_tasks ORDER BY year, task;
-- Fetch now instead of waiting for the next minute (warnings show in the output):
--   SELECT private.leaderboard_refresh();
-- Result:
--   SELECT year, task, rank, name, category, score, updated_at FROM public.leaderboard ORDER BY year, task, rank;
