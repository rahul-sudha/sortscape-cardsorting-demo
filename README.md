# Sortscape demo

Sortscape is a card sorting tool for UX research. You set up a study with cards and categories, share a link, and participants drag each card into the group they'd expect it to be in. The results show where people agree and where they don't.

This repository is the **frontend-only demo**. It runs entirely on built-in sample data: there's no database, no API keys and nothing to configure. Clone it, install, and click around.

![Sortscape placement heatmap, showing how strongly participants agreed on where each card belongs](docs/screenshots/heatmap.png)

<p align="center"><sub>The placement heatmap for a sample study: each row is a card, each column a category, and the agreement bar shows how settled each card's place is.</sub></p>

## A quick tour

The screenshots follow a study from setup to results, using the demo's sample data.

### 1. Studies dashboard

Every study in one list, with its status and how close it is to its target number of participants. The summary at the top shows how many studies are running and how many responses have come in.

![Studies dashboard with five sample studies in different states](docs/screenshots/dashboard.png)

### 2. Sorting, as a participant

Participants get a link to the study. After a short welcome and any questions, they drag each card from the list on the left into the group where they'd expect to find it. Progress is saved in their browser, so a reload doesn't lose their work.

![Participant sorting screen with eight of sixteen cards placed into groups](docs/screenshots/sorting.png)

### 3. Placement heatmap

Shown at the top of this page. For every card it shows the share of participants who put it in each group. The agreement column ranks cards from contested (red) to clear (green), so the cards that need a better label or a different home stand out first.

### 4. Co-occurrence matrix

How many participants put each pair of cards in the same group. Dark clusters are cards people see as belonging together, whatever group they chose. On wide studies you can drag the matrix to pan around.

![Co-occurrence matrix showing which settings participants grouped together](docs/screenshots/matrix.png)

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
