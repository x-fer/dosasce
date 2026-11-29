# TODO

## SEO (later)

- After deploy, verify the `_ipx` Content-Type overrides in `public/_headers` work. Expect `image/avif` (not `image/jpeg` or a comma-joined value):

  ```sh
  curl -sI "https://dosasce.xfer.hr/_ipx/f_avif&q_80&s_1024x300/problem-assets/2023/2/cover.jpg" | grep -i content-type
  ```

## Task publishing (later)

Today a task goes live when its `content/<year>/<n>.md` and assets are committed and deployed (done ~1 min before opening). Future: a CMS where tasks are added and checked on a staging branch, plus a scheduled rebuild at each `opensAt`.

## Performance and accessibility (later)

- Fix the `_ipx` 307: Workers assets redirects `/_ipx/f_webp&q_80&...` to the `%26`-encoded path. Costs a round trip on the LCP hero image (also preloaded) and breaks bfcache ("active network request involved a redirect").
- Start the background drift animation (`app/components/ui/moving-icon-background.vue`) ~1 s after load. It never settles, which inflates Speed Index (4.3 s on PSI mobile).
- Design pass for accessibility: contrast (red `#dc2e44` hero subtitle fails over the light-red background pattern) and text sizing across the site.

## Security (later)

- Remove `localhost` from Supabase Auth redirect URLs (Authentication → URL Configuration) once local testing is done.
- Switch `Content-Security-Policy-Report-Only` in `public/_headers` to enforcing `Content-Security-Policy`. No `report-to` is set, so violations only show in the browser console: click through every page (incl. sign-in, leaderboard) with DevTools open first.

## Images (later)

- Better images for future tasks and site sections.
- Strip metadata (EXIF, GPS, camera info) from all images in `public/`.
- Resize and recompress old pictures (archive problem assets) to sensible sizes.

## Content (later)

- "How to create a problem" page: better name, review the translations, and a better URL than `/how-to-create-a-problem` (keep a redirect from the old one).
