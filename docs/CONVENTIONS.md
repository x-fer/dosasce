# Conventions

Enforced by `pnpm lint` unless noted. Formatting is Prettier only (defaults).

- `type`, never `interface`; no `enum`, no `as unknown as X`.
- `as const` objects and exported lookup maps are `UPPER_SNAKE_CASE` (`CATEGORIES = [...] as const`).
- Files kebab-case (`app-header.vue` is still `<AppHeader>`; `[year]` route names fine). Named exports only in `utils/`, `composables/`, `config/`, `types/`.
- Booleans prefixed `is/has/can/should/show`. Lint only sees plain `boolean`, not `Ref<boolean>`/`ComputedRef<boolean>`: prefix those by hand (`isOpen = ref(false)`).
- `import { type X }`; imports sorted, no duplicates or cycles. No `any`, no deprecated APIs; unused only with `_` prefix; exhaustive switches; promises awaited or `void`ed.
- Not linted: ids from outside systems are branded (`KontestisId`, `SupabaseUserId` in `app/utils/brand.ts`); cast with `toKontestisId` / `toSupabaseUserId` only where the id enters the app.
