# Sortscape demo

Sortscape is a card sorting tool for UX research. You set up a study with cards and categories, share a link, and participants drag each card into the group they'd expect it to be in. The results show where people agree and where they don't.

This repository is the **frontend-only demo**. It runs entirely on built-in sample data: there's no database, no API keys and nothing to configure. Clone it, install, and click around.

## Run it

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with:

| Username | Password |
| --- | --- |
| `admin` | `sortscape-demo` |

The other sample accounts (`jane.doe`, `sam.lee`, `tom`) use the same password.

## What you can try

- **Studies dashboard:** five sample studies in different states (draft, active, inactive and complete), with progress towards each study's target.
- **Create a study:** a seven-step wizard covering basic info, the welcome screen, questions before and after the sort, cards and categories (with JSON import and a sample file), instructions and a review step.
- **Take a study as a participant:** open `/s/settings`, `/s/help-topics` or a study you published yourself. Drag and drop sorting, progress saved in your browser, and questions before and after.
- **Results and analysis:** submissions list and detail pages, a placement heatmap with agreement scores, category frequency, and a co-occurrence matrix you can pan by dragging. Export to CSV.
- **Members (admins):** add members with a one-time temporary password, reset passwords, change roles and remove members.
- **Account settings:** change your password, with live checks on the new one.

## How the demo works

The full Sortscape app stores everything in a Postgres database (Supabase). In this demo, the two small files that create the database client (`src/lib/supabase/`) return an in-memory stand-in instead (`src/lib/demo/db.ts`). Every page and action runs the same code as the full app.

- Sample data is generated from a fixed seed in `src/lib/demo/seed.ts`, so everyone sees the same studies and results.
- Anything you create or change lives in the running server's memory and **resets when the server restarts**. Nothing is ever sent anywhere.
- Sessions are plain, unsigned tokens, since there's nothing to protect. The full app signs its sessions and checks them against the database on every request.
- There are no analytics, tracking or third-party requests. Fonts (Inter and IBM Plex Mono) are self-hosted.

## Tech

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, dnd-kit for drag and drop, Lenis for smooth scrolling, and Lucide icons.

Sortscape is designed for desktop screens; smaller screens show a notice instead.

## License

MIT, see [LICENSE](LICENSE).
