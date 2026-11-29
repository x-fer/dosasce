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
