-- Došašće 22: season end. Schedules a one-off job that removes the leaderboard-refresh cron
-- job 2 h after the last task ends (fetching already stops 1 h after; the extra hour is slack).
-- The stop job removes itself too, so it never fires again next year.
-- Run once after 21-leaderboard-tasks.sql is final. Safe to re-run (same job name is replaced).
-- Next season: re-run 20-leaderboard.sql to schedule leaderboard-refresh again.
-- Depends on 20-leaderboard.sql, 21-leaderboard-tasks.sql.

-- pg_cron on Supabase runs in GMT, so the schedule is built from the UTC time.
SELECT cron.schedule(
    'leaderboard-stop',
    to_char(s.at, 'FMMI FMHH24 FMDD FMMM') || ' *',
    $$SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname IN ('leaderboard-refresh', 'leaderboard-stop')$$
)
  FROM (
    SELECT (max(ends_at) + INTERVAL '2 hours') AT TIME ZONE 'UTC' AS at
      FROM private.leaderboard_tasks
  ) AS s;

-- Check ---------------------------------------------------------------------
-- SELECT current_setting('cron.timezone');                     -- GMT
-- SELECT jobname, schedule, active FROM cron.job;              -- before: both jobs; after the stop time: none
-- SELECT jobid, status, return_message, start_time FROM cron.job_run_details ORDER BY start_time DESC LIMIT 5;
-- Cancel the stop: SELECT cron.unschedule('leaderboard-stop');
