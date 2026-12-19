# Engineering Reading Radar

A single-page app that aggregates recent posts from ~70 curated engineering
blogs (Netflix, Uber, Cloudflare, Meta, Stripe, …) into one reading list. The
list is built from the blog links in ByteByteGo's "best engineering blogs"
roundup.

## How it works

- `artifacts/api-server/src/lib/reading-list.ts` fetches each blog's RSS/Atom
  feed, parses entries, filters job listings, dedupes by URL, and sorts by
  publish date (falling back to Google News search when a feed is missing).
- `artifacts/api-server/scripts/generate-reading-list.ts` runs the same
  pipeline once and writes a static snapshot to
  `artifacts/engineering-reading-list/public/api/reading-list.json`.
- `artifacts/engineering-reading-list` is a Vite + React app that renders the
  snapshot.

The site is statically hosted on GitHub Pages:

- Every push to `main` and a daily scheduled run (06:30 UTC) execute
  `.github/workflows/deploy-pages.yml`, which regenerates the snapshot and
  deploys a fresh build.
- Pages URL: `https://rakeshbade.github.io/engineering-blogs/`

For local development the Express API server in `artifacts/api-server` can
serve the same data live (see `replit.md`), but the deployed site reads the
pre-generated JSON snapshot and needs no server.

## Local development

Requires pnpm and Node 22+.

```sh
pnpm install
pnpm --filter @workspace/api-server generate-reading-list   # writes the JSON snapshot
pnpm --filter @workspace/engineering-reading-list dev       # Vite dev server
```

The dev server needs `PORT` and `BASE_PATH` set (the Vite config requires
them), e.g. `PORT=5000 BASE_PATH=/`.

## Build

```sh
PORT=4173 BASE_PATH=/engineering-blogs/ NODE_ENV=production \
  pnpm --filter @workspace/engineering-reading-list build
# output: artifacts/engineering-reading-list/dist/public
```
