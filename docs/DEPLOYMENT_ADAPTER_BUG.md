# Continuous RSC requests with the Cloudflare deployment adapter

Investigated on November 16, 2026 against `https://dosasce.xfer.hr/`.

## Summary

The deployed Cloudflare adapter returns the full initial React Server Component
(RSC) payload when Next.js requests a route-tree segment. That initial payload
contains stale routing hints. Next immediately expires the response and requests
the route tree again, producing a continuous waterfall of successful HTTP
requests while the page is idle.

The timeline arrow's default-prefetching Next `Link` triggered this loop on the
homepage. It now uses a native `<a href="#timeline">`, which preserves scrolling
without scheduling a route prefetch. This removes the observed trigger; the
adapter incompatibility still needs to be fixed.

## Affected setup

- Next.js `16.4.6`, React and React DOM `19.2.1`.
- `@cloudflare/next-on-pages` `1.13.16`.
- Cloudflare Pages output: `.vercel/output/static`, configured in `wrangler.toml`.

## Evidence from the live deployment

Isolated Chrome sessions reproduced repeated requests to the same homepage
`/?_rsc=...` URL. They returned HTTP 200 with `Content-Type: text/x-component`.
The loop occurred with browser caching both enabled and disabled, without a
Supabase session or any interaction.

The request headers included:

```http
RSC: 1
Next-Router-Prefetch: 1
Next-Router-Segment-Prefetch: /_tree
```

The response reported `x-matched-path: /index.rsc`. Its root transport-tree hint
was `h: 528`, which includes bit `512`, `InliningHintsStale`.

The local Next build generated a separate, correct route-tree artifact at
`.next/server/app/index.segments/_tree.segment.rsc` with root hint `h: 16`.
The inspected adapter output contained no corresponding segment artifacts.

## Why the requests repeat

1. Next schedules a route-tree prefetch for a visible prefetchable link.
2. The adapter answers the `/_tree` request with the initial `/index.rsc` payload.
3. Next detects `InliningHintsStale` and sets the route cache's `staleAt` to `-1`.
4. Completing the response wakes the pending prefetch task.
5. The task encounters the immediately expired cache entry and fetches it again.
6. The adapter returns the same payload, sustaining the loop.

The response also had `x-nextjs-stale-time: 300`, but the stale-hints branch
overrides the normal cache lifetime. A 200 status therefore does not mean the
response satisfied the segment request.

In the installed Next.js source, the relevant code is:

- `dist/client/components/segment-cache/cache.js`: `fulfillRouteCacheEntry`
  immediately expires entries with `InliningHintsStale` and calls
  `pingBlockedTasks`.
- `dist/client/components/segment-cache/scheduler.js`: the resumed task reads
  the route cache and fetches again when the entry has expired.
- `dist/server/app-render/collect-segment-data.js`: the route-tree generator
  explicitly strips `InliningHintsStale`; its comment states that `/_tree`
  responses should never include it.

These paths are relative to `node_modules/next` and describe version `16.4.6`.

## Controlled browser checks

These experiments changed responses only inside isolated Chrome sessions. They
did not change the production deployment.

| Experiment                                                                  | Observed RSC requests                      |
| --------------------------------------------------------------------------- | ------------------------------------------ |
| Live page unchanged, cache enabled                                          | 112 in 6 seconds                           |
| Only the timeline arrow rendered as a native anchor                         | 0 in 6 seconds                             |
| Links and React unchanged; stale flags cleared in intercepted RSC responses | 1, then none during a 5-second observation |

The last experiment isolates the stale-hints behavior from React rendering and
the presence of prefetchable links. Editing RSC payload flags is a diagnostic
experiment, not a production fix.

## React, navigation, and Supabase findings

The repeat requests are scheduled by Next's router cache and prefetch scheduler.
React decodes the RSC response; no component render or effect loop is required
to schedule the next request. The homepage component audit found no competing
React loop.

Header problem and leaderboard links already use the shared `Anchor` wrapper
with `prefetch={false}`, including in the inspected deployed JavaScript.
The remaining internal default-prefetching link was the timeline arrow in
`src/components/sections/hero.tsx`.

Paused Supabase can cause auth or leaderboard API failures, but it does not
explain this observed route-tree loop. The only `router.refresh()` in the auth
hook runs on explicit logout. Leaderboard polling calls `/api/leaderboard/...`
every 60 seconds, which is separate from the repeated `?_rsc=` traffic.

## Mitigation and underlying fix

The homepage mitigation changes the timeline arrow to a native anchor and
removes its unused `next/link` import. Its destination, styling, icon, and
accessible label are preserved.

The underlying fix requires a deployment adapter or hosting setup compatible
with this Next.js version's route-tree and segment responses. The current
`next-on-pages` package is deprecated and its repository is archived. Evaluate
and validate a supported deployment path before re-enabling internal prefetch.
Removing this one trigger does not repair segment serving for other routes.

After deploying the mitigation, reload the homepage in Chrome and observe the
Network tab while idle, opening the menu, and hovering problem links. The
continuous homepage RSC waterfall should be absent. Verify that the arrow still
scrolls to the timeline. Prefetch behavior should also be checked in a production
build because development mode does not reproduce production prefetching.

When validating a replacement adapter, check that `/_tree` requests receive the
correct segment payload without `InliningHintsStale`, and that a visible
prefetchable link settles after its initial requests rather than repeatedly
fetching the same URL.

## Upstream references

- [Next.js 16.4.6 route-cache source](https://github.com/vercel/next.js/blob/v16.4.6/packages/next/src/client/components/segment-cache/cache.ts).
- [OpenNext Cloudflare issue #1334](https://github.com/opennextjs/opennextjs-cloudflare/issues/1334): reports an unbounded RSC prefetch loop with Next 16.
- [OpenNext AWS issue #1212](https://github.com/opennextjs/opennextjs-aws/issues/1212): reports full-page RSC responses being served for segment requests, causing continuous retries.
- [Cloudflare next-on-pages repository](https://github.com/cloudflare/next-on-pages): deprecation and archive notice.

The OpenNext reports corroborate the failure pattern. They concern a different
adapter implementation; their specific configuration switches and fixes should
not be assumed to apply to `next-on-pages`.
