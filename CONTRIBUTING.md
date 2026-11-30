# Contributing

## Branches

`master` is protected: no direct pushes, every change goes through a PR. One branch per change, short kebab-case name (`task-1-bor-od-zaruljica`, `fix-double-sign-in`).

## Pull requests

- Before opening: `pnpm typecheck`, `pnpm lint`, `pnpm format`.
- Title says what changes, in plain words (`Noindex all leaderboards, privacy v3`). It becomes the commit message on `master`.
- Squash merge only. Linear history, no merge commits.
- Code owner approval required ([`.github/CODEOWNERS`](.github/CODEOWNERS)). Resolve all review threads before merging.
- Branch rules live in [`.github/rulesets/master.json`](.github/rulesets/master.json). GitHub does not read it: after changing it, delete the old ruleset in Settings → Rules → Rulesets and import the file again.
