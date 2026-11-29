-- Došašće 20: live leaderboard from Kontestis.
-- One Kontestis contest per task (3 contests, 1 problem each). pg_cron runs
-- private.leaderboard_refresh() every minute: it fetches each running contest's public
-- leaderboard with the http extension, keeps only people registered on Došašće for that
-- year, and replaces that task's rows in public.leaderboard. Clients only SELECT from
-- public.leaderboard, which has clean columns only (rank, name, category, score).
-- Safe to re-run. Depends on 00-base.sql, 10-profiles.sql.

-- Extensions ----------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

-- Note: http is owned by supabase_admin, so anon/authenticated keep EXECUTE on
-- extensions.http_* and postgres cannot revoke it (tested on supabase/postgres 17.6).
-- Not reachable: the Data API exposes only public (+ graphql_public), never extensions,
-- and no client-callable function in public calls http. Keep it that way.

-- Config (private, admin-filled): one row per task = one Kontestis contest -------
-- starts_at / ends_at = the Kontestis contest window. Fetching runs from
-- starts_at - 5 min to ends_at + 1 h.

CREATE TABLE IF NOT EXISTS private.leaderboard_tasks (
    year        INTEGER NOT NULL,
    task        INTEGER NOT NULL,
    contest_id  TEXT NOT NULL CHECK (contest_id ~ '^\d+$'),
    problem_id  TEXT NOT NULL CHECK (problem_id ~ '^\d+$'),
    starts_at   TIMESTAMPTZ NOT NULL,
    ends_at     TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (year, task),
    CHECK (starts_at < ends_at)
);

REVOKE ALL ON private.leaderboard_tasks FROM PUBLIC, anon, authenticated;

-- Public leaderboard (read-only for clients) --------------------------------

CREATE TABLE IF NOT EXISTS public.leaderboard (
    year        INTEGER NOT NULL,
    task        INTEGER NOT NULL,
    rank        INTEGER NOT NULL,
    name        TEXT,                -- null = show "Anonimni"
    category    TEXT NOT NULL,
    score       NUMERIC NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS leaderboard_year_task_rank_idx ON public.leaderboard (year, task, rank);

ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS leaderboard_read ON public.leaderboard;
CREATE POLICY leaderboard_read ON public.leaderboard
    FOR SELECT TO anon, authenticated
    USING (TRUE);

REVOKE ALL ON public.leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.leaderboard TO anon, authenticated;

-- Refresh (cron only, runs as postgres) -------------------------------------

CREATE OR REPLACE FUNCTION private.leaderboard_refresh()
RETURNS VOID
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    t      RECORD;
    v_resp extensions.http_response;
    v_list JSONB;
    v_rows JSONB;
    v_old  INTEGER;
BEGIN
    PERFORM extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '10000');

    FOR t IN
        SELECT lt.*
          FROM private.leaderboard_tasks AS lt
         WHERE now() BETWEEN lt.starts_at - INTERVAL '5 minutes' AND lt.ends_at + INTERVAL '1 hour'
    LOOP
        -- Each task in its own subtransaction: any error keeps that task's old rows.
        BEGIN
            -- contest_id is digits only (CHECK), so the URL cannot point elsewhere.
            v_resp := extensions.http_get(
                'https://api.kontestis.ac/api/contest/' || t.contest_id || '/leaderboard'
            );

            IF v_resp.status <> 200 THEN
                RAISE EXCEPTION 'HTTP %', v_resp.status;
            END IF;

            -- Envelope {status, data, errors}; data is a superjson string, rows in .json.
            v_list := ((v_resp.content::JSONB ->> 'data')::JSONB) -> 'json';

            IF jsonb_typeof(v_list) IS DISTINCT FROM 'array' THEN
                RAISE EXCEPTION 'rows are not an array';
            END IF;

            -- Registered members with a positive score on this task's problem.
            SELECT coalesce(jsonb_agg(jsonb_build_object('name', m.name, 'category', m.category, 'score', m.score)), '[]')
              INTO v_rows
              FROM (
                SELECT CASE WHEN strpos(e ->> 'full_name', '@') = 0
                            THEN left(nullif(trim(e ->> 'full_name'), ''), 100) END AS name,
                       p.category,
                       (e -> 'score' ->> t.problem_id)::NUMERIC AS score
                  FROM jsonb_array_elements(v_list) AS e
                  JOIN public.profiles AS p
                    ON p.kontestis_id = e ->> 'user_id'
                   AND p.year = t.year
              ) AS m
             WHERE m.score > 0;

            SELECT count(*) INTO v_old
              FROM public.leaderboard AS l
             WHERE l.year = t.year AND l.task = t.task;

            -- Partial/broken response guard.
            IF v_old >= 10 AND jsonb_array_length(v_rows) * 2 < v_old THEN
                RAISE EXCEPTION '% rows (was %), keeping old rows', jsonb_array_length(v_rows), v_old;
            END IF;

            DELETE FROM public.leaderboard AS l WHERE l.year = t.year AND l.task = t.task;

            -- Equal scores share a rank (1, 1, 3). Kontestis last_submission_at is the last,
            -- not the best, submission, so it is not used as a tie-break.
            INSERT INTO public.leaderboard (year, task, rank, name, category, score, updated_at)
            SELECT t.year, t.task, rank() OVER (ORDER BY r.score DESC), r.name, r.category, r.score, now()
              FROM jsonb_to_recordset(v_rows) AS r(name TEXT, category TEXT, score NUMERIC);
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'leaderboard % task %: %', t.year, t.task, SQLERRM;
        END;
    END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION private.leaderboard_refresh() FROM PUBLIC, anon, authenticated;

-- Same job name replaces the existing job.
SELECT cron.schedule('leaderboard-refresh', '* * * * *', 'SELECT private.leaderboard_refresh()');

-- Which Kontestis contests to fetch: see 21-leaderboard-tasks.sql.

-- Verify --------------------------------------------------------------------
-- SELECT has_table_privilege('anon', 'public.leaderboard', 'select');                          -- true
-- SELECT has_table_privilege('anon', 'public.leaderboard', 'insert');                          -- false
-- SELECT has_schema_privilege('anon', 'private', 'usage');                                     -- false
-- SELECT has_column_privilege('authenticated', 'public.profiles', 'user_id', 'select');         -- false
-- SELECT jobname, schedule, command, active FROM cron.job;
-- SELECT status, return_message, start_time FROM cron.job_run_details ORDER BY start_time DESC LIMIT 5;
-- SELECT year, task, count(*), max(updated_at) FROM public.leaderboard GROUP BY 1, 2;
