-- Došašće 20: live leaderboard from Kontestis.
-- One Kontestis contest per task (3 contests, 1 problem each). pg_cron runs
-- private.leaderboard_refresh() every minute: it fetches each running contest's public
-- leaderboard with the http extension, keeps only people registered on Došašće for that
-- year, and replaces that task's rows in public.leaderboard. Clients only SELECT from
-- public.leaderboard_marked: the leaderboard (rank, name, category, score, best_at, no ids)
-- plus is_own, true only on the logged-in user's own row (via public.leaderboard_positions).
-- Safe to re-run. Depends on 00-base.sql, 10-profiles.sql.

-- One transaction: live readers never see the table between DROP POLICY and CREATE POLICY
-- or between REVOKE and GRANT. Fails fast instead of queueing readers behind a long lock wait.
BEGIN;
SET LOCAL lock_timeout = '5s';

-- Extensions ----------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

-- Note: http is owned by supabase_admin, so anon/authenticated keep EXECUTE on
-- extensions.http_* and postgres cannot revoke it (tested on supabase/postgres 17.6).
-- Not reachable: the Data API exposes only public (+ graphql_public), never extensions,
-- and no client-callable function in public calls http. Keep it that way.

-- Config (private, admin-filled): one row per task = one Kontestis contest -------
-- starts_at / ends_at = the Kontestis contest window. Fetching runs from
-- starts_at - 5 min to ends_at + 24 h (catches late rejudges).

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

-- Migration 2026-12: time the best score was reached + position. Idempotent.
-- best_at: Kontestis best_submission_at for the task's problem; tie-break (earlier ranks higher).
-- position: unique within a task (1..n); links a row to leaderboard_positions.
ALTER TABLE public.leaderboard ADD COLUMN IF NOT EXISTS best_at TIMESTAMPTZ;
ALTER TABLE public.leaderboard ADD COLUMN IF NOT EXISTS position INTEGER;

CREATE INDEX IF NOT EXISTS leaderboard_year_task_rank_idx ON public.leaderboard (year, task, rank);

ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS leaderboard_read ON public.leaderboard;
CREATE POLICY leaderboard_read ON public.leaderboard
    FOR SELECT TO anon, authenticated
    USING (TRUE);

REVOKE ALL ON public.leaderboard FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.leaderboard TO anon, authenticated;

-- Own position (who is on which row; a user sees only their own) ------------
-- user_id is not granted, so it is neither readable nor filterable; the policy may still
-- reference it (same as profiles). anon has the column grant but no policy: always 0 rows.
-- The grant is needed because the view below runs with the caller's privileges.

CREATE TABLE IF NOT EXISTS public.leaderboard_positions (
    user_id     UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
    year        INTEGER NOT NULL,
    task        INTEGER NOT NULL,
    position    INTEGER NOT NULL,
    PRIMARY KEY (user_id, year, task)
);

ALTER TABLE public.leaderboard_positions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS leaderboard_positions_select_own ON public.leaderboard_positions;
CREATE POLICY leaderboard_positions_select_own ON public.leaderboard_positions
    FOR SELECT TO authenticated
    USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON public.leaderboard_positions FROM PUBLIC, anon, authenticated;
GRANT SELECT (year, task, position) ON public.leaderboard_positions TO anon, authenticated;

-- What clients read --------------------------------------------------------
-- Client: supabase.from('leaderboard_marked')
--           .select('name,category,score,best_at,updated_at,is_own')
--           .eq('year', y).eq('task', n).order('rank').order('position')
-- security_invoker: the caller's RLS applies, so is_own is true only on the caller's own row
-- (never for anon). One statement = one snapshot, so the mark cannot land on a wrong row.

CREATE OR REPLACE VIEW public.leaderboard_marked
    WITH (security_invoker = true) AS
SELECT l.year, l.task, l.rank, l.position, l.name, l.category, l.score, l.best_at, l.updated_at,
       p.position IS NOT NULL AS is_own
  FROM public.leaderboard AS l
  LEFT JOIN public.leaderboard_positions AS p
    ON p.year = l.year AND p.task = l.task AND p.position = l.position;

REVOKE ALL ON public.leaderboard_marked FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.leaderboard_marked TO anon, authenticated;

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
         WHERE now() BETWEEN lt.starts_at - INTERVAL '5 minutes' AND lt.ends_at + INTERVAL '24 hours'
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

            -- Registered members with a positive score on this task's problem. One row per user
            -- (best score): a member repeated in the response must not break the positions PK.
            SELECT coalesce(jsonb_agg(jsonb_build_object('user_id', m.user_id, 'name', m.name, 'category', m.category,
                                                         'score', m.score, 'best_at', m.best_at)), '[]')
              INTO v_rows
              FROM (
                SELECT DISTINCT ON (p.user_id)
                       CASE WHEN strpos(e ->> 'full_name', '@') = 0
                            THEN left(nullif(trim(e ->> 'full_name'), ''), 100) END AS name,
                       p.user_id,
                       p.category,
                       (e -> 'score' ->> t.problem_id)::NUMERIC AS score,
                       -- Anything that is not a valid ISO time becomes NULL instead of failing the task.
                       CASE WHEN b.best_at ~ '^\d{4}-\d\d-\d\dT' AND pg_input_is_valid(b.best_at, 'timestamptz')
                            THEN b.best_at::TIMESTAMPTZ END AS best_at
                  FROM jsonb_array_elements(v_list) AS e
                  JOIN public.profiles AS p
                    ON p.kontestis_id = e ->> 'user_id'
                   AND p.year = t.year
                 CROSS JOIN LATERAL (
                       SELECT coalesce(nullif(e -> 'best_submission_at' ->> t.problem_id, ''),
                                       e ->> 'score_reached_at') AS best_at
                 ) AS b
                 ORDER BY p.user_id, (e -> 'score' ->> t.problem_id)::NUMERIC DESC NULLS LAST, b.best_at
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
            DELETE FROM public.leaderboard_positions AS o WHERE o.year = t.year AND o.task = t.task;

            -- Higher score first; equal scores: whoever reached it earlier (best_at). Same score
            -- and same/unknown time share a rank. position is always unique (user_id breaks the rest).
            WITH ranked AS (
                SELECT r.user_id, r.name, r.category, r.score, r.best_at,
                       rank() OVER (ORDER BY r.score DESC, r.best_at ASC NULLS LAST) AS rank,
                       row_number() OVER (ORDER BY r.score DESC, r.best_at ASC NULLS LAST, r.user_id) AS position
                  FROM jsonb_to_recordset(v_rows)
                       AS r(user_id UUID, name TEXT, category TEXT, score NUMERIC, best_at TIMESTAMPTZ)
            ), positions AS (
                INSERT INTO public.leaderboard_positions (user_id, year, task, position)
                SELECT k.user_id, t.year, t.task, k.position FROM ranked AS k
            )
            INSERT INTO public.leaderboard (year, task, rank, position, name, category, score, best_at, updated_at)
            SELECT t.year, t.task, k.rank, k.position, k.name, k.category, k.score, k.best_at, now()
              FROM ranked AS k;
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'leaderboard % task %: %', t.year, t.task, SQLERRM;
        END;
    END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION private.leaderboard_refresh() FROM PUBLIC, anon, authenticated;

-- Same job name replaces the existing job.
SELECT cron.schedule('leaderboard-refresh', '* * * * *', 'SELECT private.leaderboard_refresh()');

COMMIT;

-- Which Kontestis contests to fetch: see 21-leaderboard-tasks.sql.

-- Verify --------------------------------------------------------------------
-- SELECT has_table_privilege('anon', 'public.leaderboard', 'select');                          -- true
-- SELECT has_table_privilege('anon', 'public.leaderboard', 'insert');                          -- false
-- SELECT has_schema_privilege('anon', 'private', 'usage');                                     -- false
-- SELECT has_column_privilege('authenticated', 'public.profiles', 'user_id', 'select');         -- false
-- SELECT has_table_privilege('anon', 'public.leaderboard_marked', 'select');                   -- true
-- SELECT has_column_privilege('anon', 'public.leaderboard_positions', 'position', 'select');    -- true (no policy for anon: 0 rows)
-- SELECT has_column_privilege('anon', 'public.leaderboard_positions', 'user_id', 'select');     -- false
-- SELECT has_column_privilege('authenticated', 'public.leaderboard_positions', 'user_id', 'select'); -- false
-- SET ROLE anon; SELECT count(*) FROM public.leaderboard_positions; RESET ROLE;                 -- 0
-- SET ROLE anon; SELECT count(*) FILTER (WHERE is_own) FROM public.leaderboard_marked; RESET ROLE; -- 0
-- SELECT reloptions FROM pg_class WHERE oid = 'public.leaderboard_marked'::regclass;           -- {security_invoker=true}
-- SELECT jobname, schedule, command, active FROM cron.job;
-- SELECT status, return_message, start_time FROM cron.job_run_details ORDER BY start_time DESC LIMIT 5;
-- SELECT year, task, count(*), max(updated_at) FROM public.leaderboard GROUP BY 1, 2;
-- SELECT year, task, count(*) FROM public.leaderboard_positions GROUP BY 1, 2;                  -- same counts
