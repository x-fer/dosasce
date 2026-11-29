# SEO (later)

- After deploy, verify the `_ipx` Content-Type overrides in `public/_headers` work. Expect `image/avif` (not `image/jpeg` or a comma-joined value):

  ```sh
  curl -sI "https://dosasce.xfer.hr/_ipx/f_avif&q_80&s_1024x300/problem-assets/2023/2/cover.jpg" | grep -i content-type
  ```

## Task publishing (later)

Today a task goes live when its `content/<year>/<n>.md` and assets are committed and deployed (done ~1 min before opening). Future: a CMS where tasks are added and checked on a staging branch, plus a scheduled rebuild at each `opensAt`.
