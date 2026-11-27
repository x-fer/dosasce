# došašće++

Static Nuxt 4 site. Login via Kontestis (Supabase custom OAuth), submissions on Kontestis. Plans: `docs/` on master.

## Run

```bash
mise install          # Node + pnpm from mise.toml
cp .env.example .env  # fill NUXT_PUBLIC_SUPABASE_URL / NUXT_PUBLIC_SUPABASE_KEY (publishable key)
pnpm install
pnpm dev              # http://localhost:3000
pnpm typecheck
pnpm lint             # eslint; pnpm lint:fix to autofix
pnpm format           # prettier --check; pnpm format:fix to write
pnpm generate         # static build → .output/public
```

Env vars are baked in at `pnpm generate`, so set them in Workers Builds variables too.

## Conventions

Enforced by `pnpm lint` unless noted. Formatting is Prettier only (defaults).

- `type`, never `interface`; no `enum`, no `as unknown as X`.
- `as const` objects and exported lookup maps are `UPPER_SNAKE_CASE` (`CATEGORY_LABELS = {…} as const satisfies Record<…>`).
- Files kebab-case (`app-header.vue` is still `<AppHeader>`; `[year]` route names fine). Named exports only in `utils/`, `composables/`, `config/`, `types/`.
- Booleans prefixed `is/has/can/should/show`. Lint only sees plain `boolean`, not `Ref<boolean>`/`ComputedRef<boolean>`: prefix those by hand (`isOpen = ref(false)`).
- `import { type X }`; imports sorted, no duplicates or cycles. No `any`, no deprecated APIs; unused only with `_` prefix; exhaustive switches; promises awaited or `void`ed.
- Not linted: ids from outside systems are branded (`KontestisId`, `SupabaseUserId` in `app/utils/brand.ts`); cast with `toKontestisId` / `toSupabaseUserId` only where the id enters the app.

## Try the auth flow

Needs the Supabase setup from [`supabase/README.md`](./supabase/README.md) done first.

1. `pnpm dev` → open menu → **Prijava**.
2. Kontestis login + consent → back on `/auth/callback` → redirected to `/category` (first time).
3. Pick a category → **Spremi kategoriju** → **Potvrdi**. Page now shows it locked.
4. Reload: still logged in, menu shows your name, **Kategorija**, **Odjava**.
5. Check in Supabase SQL editor:
   ```sql
   select provider, provider_id, identity_data from auth.identities order by created_at desc limit 5;
   select * from public.profiles;
   ```
   `profiles.kontestis_id` must equal the identity's `provider_id`.
6. Reset your test user: `delete from public.profiles where kontestis_id = '<id>';`

Errors on the callback page show the Supabase message. `provider_email_needs_verification` → "Confirm email" is still ON.

## Rank lists

Public data is only name + surname + score. Names that are empty or look like an email show as `Anonimni`.
