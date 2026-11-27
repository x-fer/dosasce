# SEO (later)

- Home page uses `useSeoMeta` instead of `usePageSeo`: no `og:title`, `og:url`, canonical. Switch to `usePageSeo`.
- No `og:image` / `twitter:card` anywhere. Task pages: task cover as absolute URL; elsewhere a site default image. Add `twitter:card` (`summary_large_image`).
- `/example-problem` duplicates `/2024/1`: give it a distinct title, or a canonical pointing to `/2024/1`.
- Sitemap has no `lastmod` (optional).

## Task publishing (later)

Today a task goes live when its `content/<year>/<n>.md` and assets are committed and deployed (done ~1 min before opening). Future: a CMS where tasks are added and checked on a staging branch, plus a scheduled rebuild at each `opensAt`.
