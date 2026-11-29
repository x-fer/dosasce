-- Došašće 11: trigger forcing profiles.user_id and kontestis_id server-side.
-- Safe to re-run (function and trigger are replaced). Depends on 00-base.sql, 10-profiles.sql.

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

    -- Auto-linking by email (Confirm email OFF) can merge a Kontestis identity
    -- into another account (email, anonymous, legacy google). Only plain Kontestis accounts register.
    IF (SELECT count(*) FROM auth.identities AS i
         WHERE i.user_id = NEW.user_id AND i.provider = 'custom:kontestis') <> 1
       OR EXISTS (SELECT 1 FROM auth.identities AS i
                   WHERE i.user_id = NEW.user_id AND i.provider <> 'custom:kontestis')
       OR EXISTS (SELECT 1 FROM auth.users AS u
                   WHERE u.id = NEW.user_id AND (u.is_anonymous OR u.encrypted_password IS NOT NULL AND u.encrypted_password <> ''))
    THEN
        RAISE EXCEPTION 'profiles: account is not a plain Kontestis account' USING ERRCODE = '42501';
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
