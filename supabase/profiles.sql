-- Došašće: profiles (user -> category per year).
-- Paste into Supabase SQL editor and run. Safe to re-run (table is created once,
-- functions/policies/grants are replaced).
--
-- Client contract:
--   insert:     supabase.from('profiles').insert({ year, category })   (no .select())
--   own check:  supabase.rpc('my_category', { p_year })                -> text | null
--               (never select=* : user_id/created_at are not readable)

-- Table ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
    user_id      UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
    year         INTEGER NOT NULL,
    kontestis_id TEXT NOT NULL, -- set by trigger from auth.identities, client value ignored
    category     TEXT NOT NULL CHECK (category IN ('skola', 'preddiplomski', 'diplomski', 'open')),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, year),
    UNIQUE (kontestis_id, year)
);

-- Migration 2026-11: osnovna + srednja merged into skola. Idempotent.
UPDATE public.profiles SET category = 'skola' WHERE category IN ('osnovna', 'srednja');
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_category_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_category_check
    CHECK (category IN ('skola', 'preddiplomski', 'diplomski', 'open'));

-- Private schema for internals (not exposed by the Data API).
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

-- Trigger: force user_id and kontestis_id server-side ----------------------

CREATE OR REPLACE FUNCTION private.profiles_set_identity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_kid TEXT;
BEGIN
    -- Client requests always carry a JWT; admin inserts (SQL editor) have none
    -- and may pass user_id explicitly.
    IF v_uid IS NOT NULL THEN
        NEW.user_id := v_uid;
    END IF;

    IF NEW.user_id IS NULL THEN
        RAISE EXCEPTION 'profiles: no user' USING ERRCODE = '42501';
    END IF;

    SELECT coalesce(nullif(i.provider_id, ''), i.identity_data ->> 'sub')
      INTO v_kid
      FROM auth.identities AS i
     WHERE i.user_id = NEW.user_id
       AND i.provider = 'custom:kontestis'
     ORDER BY i.created_at
     LIMIT 1;

    IF v_kid IS NULL OR v_kid = '' THEN
        RAISE EXCEPTION 'profiles: user has no Kontestis identity' USING ERRCODE = '42501';
    END IF;

    NEW.kontestis_id := v_kid;
    NEW.created_at := now();
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.profiles_set_identity() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS profiles_set_identity ON public.profiles;
CREATE TRIGGER profiles_set_identity
    BEFORE INSERT ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION private.profiles_set_identity();

-- RLS -----------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- No SELECT policy or grant: nobody reads profiles through the API. Own
-- category comes from my_category(); live rank lists must be built server-side.
DROP POLICY IF EXISTS profiles_select_public ON public.profiles;

-- Own row, current year only (Europe/Zagreb). Competition runs Nov 30 - Dec,
-- so the calendar year is the competition year. WITH CHECK runs after the
-- BEFORE trigger, so user_id here is already the forced value.
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
CREATE POLICY profiles_insert_own ON public.profiles
    FOR INSERT TO authenticated
    WITH CHECK (
        user_id = (SELECT auth.uid())
        AND year = extract(YEAR FROM now() AT TIME ZONE 'Europe/Zagreb')::INTEGER
    );

-- No UPDATE / DELETE policies: category is locked. Admins change it via SQL.

-- Grants --------------------------------------------------------------------

REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT INSERT (year, category) ON public.profiles TO authenticated;

-- RPC: own category for a year ---------------------------------------------
-- SECURITY DEFINER because authenticated cannot read user_id (granting it would
-- expose the user_id <-> kontestis_id mapping). Returns only the caller's row.

CREATE OR REPLACE FUNCTION public.my_category(p_year INTEGER)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT p.category
      FROM public.profiles AS p
     WHERE p.user_id = auth.uid()
       AND p.year = p_year;
$$;

REVOKE ALL ON FUNCTION public.my_category(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.my_category(INTEGER) TO authenticated;
