# Deployment

Cloudflare Workers Builds deploys the static output (`.output/public`, see `wrangler.jsonc`). Nitro preset is forced to `static`, so no SSR worker is deployed whatever the build command.

## Build variables

Set in the dashboard (Settings → Builds → Variables), for production and previews:

- `NUXT_PUBLIC_SUPABASE_URL`, `NUXT_PUBLIC_SUPABASE_KEY`: baked in at build time, the build fails without them.
- `NODE_VERSION`, `PNPM_VERSION`: Workers Builds ignores `mise.toml`. Keep in sync with it (also set in `wrangler.jsonc`, and Node in `.node-version`).

## Manual deploy

`pnpm deploy` (needs `wrangler login`).
