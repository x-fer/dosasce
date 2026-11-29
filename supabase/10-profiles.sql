-- Došašće 10: profiles table (user -> category per year) + category migration.
-- Safe to re-run (table is created once, migration is idempotent). Depends on 00-base.sql.

-- Table ---------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
    user_id      UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users (id) ON DELETE CASCADE,
    year         INTEGER NOT NULL,
    kontestis_id TEXT NOT NULL, -- set by trigger from auth.identities, client value ignored
    -- Keep both category CHECK lists in sync with CATEGORIES in app/config/categories.ts.
    category     TEXT NOT NULL CHECK (category IN ('skola', 'preddiplomski', 'diplomski', 'otvorena')),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, year),
    UNIQUE (kontestis_id, year)
);

-- Migration 2026-11: osnovna + srednja merged into skola, open renamed to otvorena. Idempotent.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_category_check;
UPDATE public.profiles SET category = 'skola' WHERE category IN ('osnovna', 'srednja');
UPDATE public.profiles SET category = 'otvorena' WHERE category = 'open';
ALTER TABLE public.profiles ADD CONSTRAINT profiles_category_check
    CHECK (category IN ('skola', 'preddiplomski', 'diplomski', 'otvorena'));

-- Migration 2026-11: acceptance of the rules + privacy notice. Idempotent.
-- terms_version: LEGAL_VERSION from app/config/legal.ts, sent by the client (granted in 12).
-- terms_accepted_at: server time, not granted to clients, so it cannot be set or backdated.
-- Rows inserted before this migration keep NULL in both (NOT VALID skips them).
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS terms_version INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ;
ALTER TABLE public.profiles ALTER COLUMN terms_accepted_at SET DEFAULT now();
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_terms_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_terms_check
    CHECK (terms_version IS NOT NULL AND terms_version > 0 AND terms_accepted_at IS NOT NULL) NOT VALID;
