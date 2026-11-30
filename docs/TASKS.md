# Tasks

All years, tasks, dates and Kontestis ids live in `app/config/years.ts`. The build fails if it is invalid.

## Add a task

1. Entry in `years.ts` under the current year: `num`, `title`, `opensAt` / `closesAt` (ISO UTC, `Z`), `author`, Kontestis contest id, problem id, join code. Set `tester: false` if there is no tester.
2. Statement in `content/{hr,en,de}/<year>/<num>.md`.
3. Assets in `public/problem-assets/<year>/<num>/`: `cover.jpg`, `input.txt`, `tester.py`.
4. Commit and deploy about 1 min before `opensAt`.

A task page is generated only once `content/hr/<year>/<num>.md` exists, so a `years.ts` entry alone stays hidden.

## Rules checked at build

- Exactly one year without `archived: true`.
- Tasks open and close inside the registration window, Nov 1 to Dec 20 Zagreb. Changing it means editing `supabase/12-profiles-access.sql` too (see [Supabase](../supabase/README.md#registration-window-subject-to-change)).
- Categories in `app/config/categories.ts` match the CHECK in `supabase/10-profiles.sql`.

## Season rollover

Set `archived: true` on the old year, add the new one with its tasks.
