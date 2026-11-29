-- Došašće 12: profiles access: RLS, insert policy (registration window), own-row select, grants.
-- Safe to re-run (policies and grants are replaced). Depends on 10-profiles.sql.
--
-- Client contract (always name columns, never select=*: user_id/kontestis_id/created_at are not readable):
--   insert:     supabase.from('profiles').insert({ year, category, terms_version })     (no .select())
--   own check:  supabase.from('profiles').select('category').eq('year', y).maybeSingle()

-- RLS -----------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Own row only. The policy may reference user_id even though the column is not granted:
-- column privileges apply to the columns a query names, not to policy expressions.
DROP POLICY IF EXISTS profiles_select_public ON public.profiles;
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
    FOR SELECT TO authenticated
    USING (user_id = (SELECT auth.uid()));

-- Own row, current year only, registration window Nov 1 - Dec 20 (Europe/Zagreb).
-- years.ts validates that every task fits in this window. WITH CHECK runs after
-- the BEFORE trigger, so user_id here is already the forced value.
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles
    FOR INSERT TO authenticated
    WITH CHECK (
        user_id = (SELECT auth.uid())
        AND year = extract(YEAR FROM now() AT TIME ZONE 'Europe/Zagreb')::INTEGER
        AND (now() AT TIME ZONE 'Europe/Zagreb') >= make_timestamp(year, 11, 1, 0, 0, 0)
        AND (now() AT TIME ZONE 'Europe/Zagreb') < make_timestamp(year, 12, 21, 0, 0, 0)
    );

-- No UPDATE / DELETE policies: category is locked. Admins change it via SQL.

-- Grants --------------------------------------------------------------------
-- Only year + category (+ terms_version on insert; terms_accepted_at is server-set). Never user_id / kontestis_id: that would expose the
-- user <-> Kontestis mapping (filtering on them is refused too).

REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT INSERT (year, category, terms_version) ON public.profiles TO authenticated;
GRANT SELECT (year, category) ON public.profiles TO authenticated;

-- Replaced by the own-row select above: no SECURITY DEFINER function callable by clients.
DROP FUNCTION IF EXISTS public.my_category(INTEGER);
DROP FUNCTION IF EXISTS public.category(INTEGER);
