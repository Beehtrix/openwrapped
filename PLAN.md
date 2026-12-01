# OpenWrapped plan

A "year wrapped" for your own data exports. Everything runs in the browser: drop an export
ZIP, it's unzipped and parsed locally, and you get slides. No server, no analytics, no
network calls. The production build ships a CSP with `connect-src 'none'`, so the page
cannot send data anywhere.

## Stack
- Vite + React + TypeScript, static deploy (GitHub Pages / Cloudflare Pages)
- `fflate` (unzip) and `papaparse` (CSV): the only runtime deps
- No chart library until a slide needs one
- `vitest` for parser tests

## Architecture
- One file per vendor in `src/vendors/`, exporting a `Vendor`:
  - `files`: regex for the paths it needs inside the export (also how it's detected)
  - `how`: one-line export instructions shown on the page
  - `wrap(files, year)`: returns `Slide[]` (`{ title, value, detail? }`)
- `src/vendors/index.ts` is the registry. `src/load.ts` unzips only matching files.
- Every vendor returns the same `Slide[]` shape, so one UI renders all of them.
  Adding a vendor = one parser file + one test fixture.
- 2026 only for now (`year` constant in `src/App.tsx`). Parsers already take a year, so a picker can come back later.
- Wraps are per vendor. A combined wrap comes later.

## Phases
1. **Shell + Netflix, YouTube (Takeout), Amazon.** Done when each has a parser test.
2. Uber (done: rides + Eats order count/spend from `trips_data.csv`), Discord, Airbnb.
3. Request-based exports: DoorDash, Instacart, Steam. Formats are less predictable.
4. Share slide as PNG (html-to-image), combined "your year" wrap, Web Worker if big
   exports are too slow.

Deferred until someone has a real file: Target/Walmart (no known self-serve export),
Steam (export may be HTML pages, playtime may be missing).

## Video
- Scenes = intro + one per `Slide` + outro (`src/video/scenes.ts`). `drawFrame(ctx, t)` is a pure
  function of time, so the rAF preview and the frame-by-frame export match.
- Templates (`src/video/templates.ts`) are colors + font + an animated background.
- Export: WebCodecs via mediabunny → MP4, 30fps, 9:16 / 1:1 / 16:9.
- Optional soundtrack: user picks an audio file, mixed with OfflineAudioContext, faded out at the end.
- Not yet: bundled royalty-free tracks, MediaRecorder fallback, encode in a Worker, per-scene
  layouts (map, top-list), shared Slide → richer stats layer if scenes need more than text.

## Risks
- **Formats drift.** Every parser needs a real, anonymized sample export as its test fixture.
  Phase 1 fixtures are synthetic, written from memory of the formats. Replace them
  with real samples before trusting the numbers.
- **Takeout defaults to HTML**: users must pick JSON for YouTube history. The `how` text says so.
- **Big exports**: whole ZIP is read into memory. Fine for Netflix/Amazon, may hurt for
  multi-GB Takeout. Tell users to export only YouTube history.
- **Timezones**: Netflix times are UTC; stats are shown in the browser's local time.
