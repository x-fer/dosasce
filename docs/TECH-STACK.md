# Tech Stack

## Site

- [Nuxt 4](https://nuxt.com) (Vue 3), fully prerendered (`nitro.preset: "static"`)
- TypeScript, checked with `vue-tsc`
- Plain CSS with design tokens in `app/assets/css/` (no Tailwind)
- [Reka UI](https://reka-ui.com) for headless components (accordion, tabs, dropdown, toast), wrapped in `app/components/ui/`
- [Lucide](https://lucide.dev) icons (`@lucide/vue`)
- [`@nuxt/content`](https://content.nuxt.com) for task statements and pages in `content/<locale>/` (schemas in `content.config.ts`)
- [`@nuxtjs/i18n`](https://i18n.nuxtjs.org): `hr` (default, no prefix), `en`, `de`; UI strings in `i18n/locales/`
- `@nuxt/fonts` (self-hosted Monomaniac One, Albert Sans, Fira Code)
- Images: sources in `images/`, AVIF/WebP variants pre-generated into `public/` by `scripts/images.mjs` ([sharp](https://sharp.pixelplumbing.com)), listed in `app/config/images.json` and rendered by `app/components/ui/picture.vue`; metadata stripped and audited by `scripts/metadata.mjs` ([ExifTool](https://exiftool.org) from npm: `exiftool-vendored.pl`, `exiftool-vendored.exe` on Windows)
- Sitemap and `llms.txt` generated in `nuxt.config.ts` hooks

## Backend

- [Supabase](https://supabase.com): auth (custom OAuth provider `custom:kontestis`) and `profiles` / `leaderboard` tables. `supabase-js` is lazy-loaded on the client. See [Supabase](../supabase/README.md).
- [Kontestis](https://kontestis.ac): login and submissions. Leaderboard is pulled by `pg_cron` + `http` in Supabase.

## Hosting

- Cloudflare Workers static assets (`wrangler.jsonc`), built by Workers Builds. See [Deployment](DEPLOYMENT.md).

## Tooling

- [mise](https://mise.jdx.dev) pins Node and pnpm (`mise.toml`, see [Setup](SETUP.md))
- pnpm only
- ESLint (`@nuxt/eslint` + unicorn, perfectionist, import-x) for linting, Prettier for formatting
