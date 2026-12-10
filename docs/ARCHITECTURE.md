# You Train: architecture

## Big picture

```
screens (src/screens) ──> core (src/core) ──> repo (src/data/repo.js) ──> adapter
                              │                                           ├ IndexedDB (now)
                              └──> packs (src/packs)                      └ SyncAdapter (later)
```

- **Core knows no sport.** Plans, sessions, checklists, the lift engine, rest timer, guided mode, metrics/PRs, readiness and streaks are generic.
- **Sport packs are data.** Each pack in `src/packs/<sport>/index.js` holds positions, session types, sessions (drills), lift emphasis, week templates per season, a readiness field and metrics.
- **The generator is a pure function.** `generate({ pack, position, season, daysPerWeek, equipment }, newId)` returns `{ plan, sessions }`. The result is a copy owned by the athlete; packs are never mutated.

## Sport pack format

```js
export default {
  id, name, icon, accent, tier: 'free' | 'premium', tagline,
  extends: 'baseball',              // optional: inherit and override (softball)
  positions: [{ id, name, blurb,
    swaps: { sessionId: otherId },  // position-specific session replacements
    lift: { prefer: { exerciseId: [boost, 'why'] } } }],
  readiness: { label, hint },       // the sport-specific check-in question
  types: { key: { label, icon, color, order } },   // extra session types or relabels
  sessions: { id: { type, title, intensity, note, items: [[name, target, videoQuery]] } },
  lift: { extra: { lower|upper|full: [{ slot, target }] }, prefer: { exerciseId: [boost, 'why'] } },
  daily: ['mobility-am'],           // added to every day
  seasons: { off|pre|in: { week: { 0..6: [sessionId | '@liftDay'] }, priority: [weekday…], extra? } },
  metrics: [{ id, name, unit, better: 'higher'|'lower'|'none', group, decimals?, variants?, positions? }]
}
```

- `@lower-a` etc. refer to lift days in `src/packs/_lifts.js`. A lift day asks for **slots** (squat, hinge, plyo, rotational…). The generator fills each slot with the best exercise from `src/packs/_exercises.js`, scored by `src/core/recommend.js` (pack and position preference, season fit, equipment, variety across the week).
- `priority` decides which days are kept when the athlete trains fewer days than the template has. Kept days stay on their weekday (so game days stay put). Other days get optional recovery.
- Shared sessions (`src/packs/_shared.js`) are available to every pack and can be overridden by id.
- `tests/packs.test.js` fails if any reference is broken. `tests/generator.test.js` generates every pack × position × season × equipment × 1–7 days.

**Adding a sport:** create `src/packs/<sport>/index.js`, register it in `src/packs/index.js`, run `npm test`.

## Data

All reads and writes go through `src/data/repo.js`:

- Data is loaded into memory at boot (so screens render synchronously), written through to IndexedDB in small batches, and flushed when the app goes to the background.
- Every synced record has `id` (UUID), `ownerId`, `createdAt`, `updatedAt` and `deletedAt` (soft delete).
- Every write to a synced store is recorded in the `changes` outbox (latest op per record). `repo.outbox()` and `repo.ackChanges()` are the hooks for a future sync backend.
- `kv` is device-local: active profile, in-progress workout, schema version.
- Stores: `profiles`, `plans`, `sessions`, `workouts`, `logs` (lift, metric, check, readiness), `exercises`, `kv`, `changes`. See `src/data/schema.js`.
- `src/data/migrate.js` holds schema migrations.

### Hooks for later

| Later | Already in place |
|---|---|
| Accounts + cloud sync | Repo adapter interface, UUIDs, timestamps, soft deletes, change outbox |
| Coach view / team lift | `ownerId` on every record, multiple profiles per device, `plan.source` (`pack`/`user`/`coach`) and `assignedBy`, `team`/`membership` shapes in `schema.js` |
| Premium | `src/data/entitlements.js` (`can()`, `canUsePack()`); packs carry `tier` |
| iOS app | See below |

## iOS (Capacitor) path

The web build is already Capacitor-ready:

- `vite.config.js` uses `base: './'`, so `dist/` works from any path.
- Safe-area insets on the header, nav, sheets and toasts. No `alert()`/`confirm()` (in-app sheets instead).
- Data in IndexedDB inside the WKWebView. The service worker is skipped when running natively.
- Video demos are plain links (open in the system browser).

Steps when ready (needs a Mac with Xcode, or a cloud build service such as Codemagic or Ionic Appflow, plus an Apple Developer account):

```bash
npm i @capacitor/core @capacitor/cli @capacitor/ios
npx cap init "You Train" com.yourname.youtrain --web-dir dist
npm run build && npx cap add ios && npx cap sync ios
npx cap open ios   # on a Mac: set signing, run on a device, archive for TestFlight
```

Then add `@capacitor/local-notifications` for reminders and `@capacitor/preferences` or SQLite if IndexedDB limits ever matter.

## Testing

- `npm test`: unit tests (repo, pack integrity, generator across all combinations, recommendations).
- `npm run e2e`: builds, serves `dist/`, and drives the app in a local headless Edge/Chrome through onboarding, check-ins, checklists, session and day editing, guided mode, workouts with PRs, metrics, stats, season switch, settings, export/erase/import, sport switch, and a mobile overflow check.
- `scripts/dev/peek.mjs <sport> <position> <season> <equipment> <days>` prints a generated week. `scripts/dev/shots.mjs <dir>` saves screenshots of the main screens.

## Roadmap (not in the MVP)

- Reminders (Capacitor local notifications; ntfy optional on web)
- Workload tracking (throw/pitch counts with acute:chronic ratio; jump load)
- Multi-week phased programs (like the baseball Off-Season Strength program), maybe as shareable `.utrain` files
- Capacitor iOS build → TestFlight → App Store
- Accounts + sync backend, coach view, team lift
- Premium tier
- More sports
