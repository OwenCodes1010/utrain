# You Train

A training app for athletes in **any sport**. Pick your sport, position and season phase, get a generated weekly plan (lifts, sport skills, conditioning, recovery), customize everything, and track your progress.

Built as an installable web app (PWA) designed to be wrapped as a native iOS app with Capacitor later.

## Run it

```bash
npm install
npm run dev        # local dev server (http://localhost:5173)
npm test           # unit tests (Vitest)
npm run build      # production build in dist/
npm run e2e        # browser run-through against the build (uses local Edge/Chrome)
```

Live: https://owencodes1010.github.io/utrain/ (every push to `main` runs tests, builds and deploys via GitHub Actions).

## Web view vs iOS view

- **Auto:** wide screens (1024 px+) get the web layout (sidebar, two-column dashboards, modal sheets); phones and the iOS shell get the mobile layout.
- **Dev switch:** in `npm run dev` (or any URL with `?dev`) a pill at the top switches Auto / iOS / Web. iOS on a desktop shows the app inside an iPhone-sized frame (same data).
- Styling uses Tailwind variants `web:` and `ios:` (from `<html data-view>`), e.g. `web:columns-2`.

## How it's built

- **Core knows no sport.** Plans, sessions, checklists, the lift engine, timer, guided mode, metrics/PRs, readiness and streaks are generic.
- **Sport packs** (`src/packs/<sport>/`) are pure data: positions, session types, drills, sessions, metrics, readiness field, lift emphasis and week templates per season. Softball extends baseball.
- **Generator** (`src/core/generator.js`) turns onboarding answers + a pack into a plain, fully editable plan.
- **Recommended lifts** (`src/core/recommend.js`) score the exercise library by sport, position, season and equipment. Lift sessions are filled from these scores.
- **Data** goes through `src/data/repo.js` → IndexedDB. Every record has `id`, `ownerId`, `createdAt`, `updatedAt`, `deletedAt`, and every write is recorded in a `changes` outbox, so a sync backend can plug in later.

See `docs/ARCHITECTURE.md` for details and the roadmap.
