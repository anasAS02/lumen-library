# Lumen Library

A 3D reading room in the browser. A window shows the sun by day and the moon (with its real phase) by night.
Six bookcases hold 36 real books grouped by section. Hover a book to see who wrote it, click it and it
slides off the shelf, opens in 3D and lets you flip its pages.

**Stack:** Next.js 14 (App Router) · NestJS 10 · Prisma 5 · PostgreSQL 16 · TypeScript. Everything in the UI is English.

## Quick start

```bash
npm install
cp .env.example apps/api/.env
npm run db:up            # PostgreSQL in Docker
npm run db:migrate       # creates the tables (run once, name the migration "init")
npm run db:seed          # 6 sections, 36 books
npm run dev              # API on :4000, web on :3000
```

Open http://localhost:3000.

The room loads books from the API. Make sure PostgreSQL is running, the database is seeded, and the API is
reachable through the web app's `/api` proxy; set `API_ORIGIN` to the NestJS API origin outside local development.
If the API is unavailable, the room reports the loading error
instead of displaying a bundled copy. Favorites, notes and progress are kept in the browser and sync to the API when reachable.

## What you can do

| Feature | How |
| --- | --- |
| Day / night | `Auto` follows your clock, or force `Day` / `Night`. Night lights lamps over the shelves. |
| Sky | Sun and moon travel an arc, real moon phase, stars, drifting clouds, little books flying by. |
| Shelves | 6 sections × 6 books. The shelves lean toward your pointer. |
| Hover a book | Pulls out and turns toward you; a card shows title, author and years, first published, language, themes. |
| Search | Type in the toolbar or press `/`. Non-matching books fade, matches glow. |
| Open a book | The book slides out, the cover swings open. 8 printed pages: title, about, why read, author, facts, first lines or questions, your notes, more from the shelf. |
| Flip pages | Arrow keys, swipe, the page corners, or the Previous / Next buttons. Esc closes. |
| Reading list | Add a book from the reader; it gets a red ribbon on the shelf. Progress is remembered. |
| Notes | Write in the margin page; saved per book. |
| Sound | Synthesized paper sounds (toggle in the toolbar). |

## Layout

```
apps/api   NestJS: /api/library, /api/books, /api/sections, /api/me/*, /api/health, Prisma schema + seed
apps/web   Next.js: the 3D room (CSS 3D transforms, no WebGL needed)
data/      library.json is the single source of truth for the seed and API test fixture
scripts/   sync-data.mjs copies it to the API seed and the web app's API test fixture
```

Edit `data/library.json`, then `npm run sync:data` and `npm run db:seed`.

## Scripts

`npm run typecheck` · `npm test` · `npm run build` · `npm run e2e -w @lumen/web` (needs `npx playwright install chromium`).

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/library` | sections with their books, in shelf order |
| GET | `/api/books?q=&section=` | search |
| GET | `/api/books/:slug` | one book |
| GET | `/api/me/state` | favorites, progress, notes (needs `x-visitor-id: <uuid>`) |
| PUT / DELETE | `/api/me/favorites/:slug` | |
| PUT | `/api/me/progress/:slug` | `{ "page": 3 }` |
| PUT | `/api/me/notes/:slug` | `{ "text": "..." }` |

## A note on the books

Titles, authors and dates are real. Descriptions are written for this project. Only public-domain
opening lines are quoted; for books still in copyright the reader shows reading questions instead.
