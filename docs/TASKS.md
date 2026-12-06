# Tasks

All years, tasks, dates and Kontestis ids live in `app/config/years.ts`. The build fails if it is invalid.

## Add a task

1. Entry in `years.ts` under the current year: `num`, `title`, `opensAt` / `closesAt` (ISO UTC, `Z`), `authors` (list, original author first), Kontestis contest id, problem id, join code. Set `tester: false` if there is no tester.
2. Title in `tasks.y<year>t<num>` in `i18n/locales/{hr,en,de}.json`. It overrides `title` on the home page, header and leaderboard, so replace the placeholder.
3. Statement in `content/{hr,en,de}/<year>/<num>.md`.
4. Cover and statement images in `images/problem-assets/<year>/<num>/` (see [Images](#images)), `input.txt` and `tester.py` in `public/problem-assets/<year>/<num>/`. The same `tester.py` is the Kontestis checker (see [Tester](#tester)).
5. Leaderboard row in `supabase/21-leaderboard-tasks.sql` (same ids and dates as `years.ts`), run in the Supabase SQL editor. On Kontestis set Visibility: Public and Leaderboard visibility: During & after contest, or the fetch fails.
6. Run `pnpm images:fix`, then commit and deploy about 1 min before `opensAt`.

A task page is generated only once `content/hr/<year>/<num>.md` exists, so a `years.ts` entry alone stays hidden.

## Tester

`tester.py` has two modes, and one file serves both:

- Locally, `python3 tester.py input.txt odgovor.txt` prints a readable report for contestants.
- Without arguments it is the Kontestis checker. Kontestis writes to stdin a separator line, the testcase input, the expected output, the contestant's answer and the separator again, each part followed by `\n`. The checker prints one line and exits 0: `custom:partial:<p>` with p from 0 to 1 (Kontestis gives round(p · cluster points)), or `wa` for an invalid answer.

Rules for the Kontestis mode:

- Never crash and never exit non-zero: any exception or exit code other than 0 shows the contestant an evaluation error. Catch everything and print `wa`.
- Print nothing else to stdout. Messages the local mode prints must be silenced or sent to stderr.
- Python 3.11 standard library only, under 30 s (the evaluator runs Debian bookworm with a fixed 30 s checker limit).
- Score the answer exactly as the local mode does, so contestants see the same points in both. `2026/1` and `2026/2` are working examples.

On Kontestis the problem type is Output only, with Python as the checker language and the whole `tester.py` as the checker. It has one cluster worth 100000 points (a problem's maximum is the sum of its clusters, and the old interface cannot delete one, so set extras to 0). That cluster has one testcase whose input is the full `input.txt`, with any dummy text as expected output.

Before the task opens, feed a real answer to the checker the way Kontestis does, from `public/problem-assets/<year>/<num>/`:

```sh
{ echo '[s]'; cat input.txt; echo; echo '[s]'; echo x; echo '[s]'; cat odgovor.txt; echo; echo '[s]'; } | python3 tester.py
```

It must print `custom:partial:<p>` that matches the points of `python3 tester.py input.txt odgovor.txt`, and `wa` for a broken answer. Then submit the same answer on Kontestis and check it shows the same points.

## Images

Sources go in `images/`, at the path the site uses: `images/problem-assets/2026/2/cover.jpg` is `cover: "/problem-assets/2026/2/cover.jpg"` in the statement, and a diagram is `![...](/problem-assets/2026/2/graf.png)`. Use lowercase `.jpg`, `.jpeg` or `.png` (on macOS git ignores a case-only rename, so use `git mv`) (sponsor logos too, SVG is not supported), name covers `cover` with one of those extensions, and use only ASCII letters, digits, `-`, `_` and `.` in paths. Every image the site shows must have a source here and be referenced by its absolute path; external image URLs are not supported.

Run `pnpm images:fix` before you commit, and commit everything it changes. It strips metadata from the sources without re-encoding them, then writes upright sRGB AVIF and WebP sizes next to the public path, a 1200x630 `cover-og.jpg` for link previews, and the list in `app/config/images.json`. Unchanged images are skipped.

`pnpm images` and `pnpm metadata` run before every build. The first fails on a missing or outdated variant or a `cover:` or `![]()` path that has no source. The second runs [ExifTool](https://exiftool.org) (installed by `pnpm install`; it needs `perl`, which macOS and most Linux systems have, and Windows gets a bundled build) and fails on EXIF, XMP, IPTC, sRGB ICC profiles, text chunks, comments, unknown chunks or segments, data after the image, SVG editor data or ExifTool `_original` backups in `images/` or `public/` (fonts excepted). `pnpm metadata:fix` strips what it can and checks that the pixels stayed the same. A non-sRGB profile and EXIF rotation stay in `images/`, since the variants apply them; in `public/` they fail, as dropping them would change how the image looks. Logos and illustrations for the site sections (`images/images/`, `images/sponsors/`) work the same way.

## Rules checked at build

- Exactly one year without `archived: true`.
- Tasks open and close inside the registration window, Nov 1 to Dec 20 Zagreb. Changing it means editing `supabase/12-profiles-access.sql` too (see [Supabase](../supabase/README.md#registration-window-subject-to-change)).
- Categories in `app/config/categories.ts` match the CHECK in `supabase/10-profiles.sql`.

## Season rollover

Set `archived: true` on the old year, add the new one with its tasks. Add a `/problem-assets/<old year>/*` block to `public/_headers` so its files are cached for a day.
