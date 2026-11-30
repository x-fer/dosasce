# TODO

## Task publishing (later)

Today a task goes live when its `content/<year>/<n>.md` and assets are committed and deployed (done ~1 min before opening). Future: a CMS where tasks are added and checked on a staging branch, plus a scheduled rebuild at each `opensAt`.

## Performance and accessibility (later)

- Browser caching: Cloudflare already caches static assets at its edge for free, but sends `Cache-Control: public, max-age=0, must-revalidate`, so browsers revalidate every image, JS file and font on each visit (304s). Set `Cache-Control` in `public/_headers`: `/_nuxt/*` is content-hashed, so `max-age=31536000, immutable`. Image variants and fonts keep their names when regenerated, so use a shorter `max-age` (e.g. a day) or add a content hash to their names first. Never cache `/problem-assets/*` input or checker files long, they can be fixed mid-contest.
- Start the background drift animation (`app/components/ui/moving-icon-background.vue`) ~1 s after load. It never settles, which inflates Speed Index (4.3 s on PSI mobile).
- Design pass for accessibility: contrast (red `#dc2e44` hero subtitle fails over the light-red background pattern) and text sizing across the site.

## Security (later)

- Remove `localhost` from Supabase Auth redirect URLs (Authentication → URL Configuration) once local testing is done.

## Images (later)

- Better images for future tasks and site sections.

## Content (later)

- "How to create a problem" page: better name, review the translations, and a better URL than `/how-to-create-a-problem` (keep a redirect from the old one).
