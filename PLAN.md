# OpenWrapped plan

A "year wrapped" for your own data exports. Everything runs in the browser: drop an export
ZIP, it's unzipped and parsed locally, and you get slides. No server, no analytics, no
network calls. The production build ships a CSP with `connect-src 'none'`, so the page
cannot send data anywhere.

## Stack
- Vite + React + TypeScript, static deploy (GitHub Pages / Cloudflare Pages)
- `fflate` (unzip), `papaparse` (CSV) and `mediabunny` (MP4 encoding): the only runtime deps besides React
- No chart library until a slide needs one
- `vitest` for parser, renderer and UI smoke tests; ESLint with typescript-eslint and react-hooks
- TypeScript 7 compiles (`@typescript/native`). `typescript` is an alias for the TS 6 API package,
  which typescript-eslint needs until it supports TS 7. Approved; see `docs/adr/0001-slide-kinds-and-layers.md`
  for when to remove it.

## Commands
```
pnpm install
pnpm dev            # dev server
pnpm test           # vitest, with TZ=UTC so date-based stats are stable
pnpm lint           # eslint, fails on warnings; includes the dependency-direction rule
pnpm exec tsc       # typecheck
pnpm build          # typecheck + production build (adds the CSP)
```

## Architecture
Dependencies point one way: `ui/` uses `video/`, and both use `domain.ts`, `format.ts`, `errorMessage.ts`,
`ingest/` and `vendors/`, never the reverse. `pnpm lint` enforces this (see `CONSTRAINTS.md`). Why slides
are a union with per-kind renderers, and why the layers are linted: `docs/adr/0001-slide-kinds-and-layers.md`.

```
src/
  domain.ts        Slide (stat | ranking), Vendor and ByKind types
  format.ts        formatStat (numbers, currency, count-up), rankingLines, topLabel
  errorMessage.ts  the message of anything thrown, shared by ui/ and video/
  ingest/          load(dropped, vendors) unzips only matching files; csv, num, currencyCode;
                   top, mostCommon, ranking, lateNight, busiestMonth
  vendors/         one parser per vendor; index.ts is the registry
  video/           timeline, render (canvas renderer per slide kind), templates, formats, audio, encode,
                   VideoStudio with usePlayback, useSoundtrack, useExport
  ui/              App, useWraps, DropZone, WrapSection, SlideView (DOM view per slide kind), ExportGuide
```

- Slides hold raw values. A `stat` keeps its number (with `Intl.NumberFormat` options for money) or a
  name; a `ranking` is a list of `{ label, count }`. `format.ts` turns them into text at render time, so
  the page and the video show the same text and the count-up works in any locale.
- 2026 only for now (`year` constant in `src/ui/App.tsx`). Parsers already take a year, so a picker can come back later.
- Wraps are per vendor. A combined wrap comes later.

### Add a vendor
1. Write `src/vendors/<name>.ts` exporting a `Vendor`: a `files` regex for the paths it reads (also how
   an export is detected), a one-line `how`, and `wrap(files, year)` returning `Slide[]`. Guard every
   field read from the user's file. `wrap` may throw a readable error, which the page shows. Every slide it
   returns must render without throwing, so validate file data in `wrap` (e.g. `currencyCode` in `ingest/csv.ts`).
2. Add it to `src/vendors/index.ts`.
3. Add a test with a fixture next to it.

### Add a slide kind
1. Add the member to `Slide` in `src/domain.ts`.
2. Run `pnpm exec tsc`. It fails at `slideViews` in `src/ui/SlideView.tsx` and `sceneRenderers` in
   `src/video/render.ts`. Add a DOM view and a canvas renderer there.
3. Put text formatting both of them need in `src/format.ts`, with a test.

### Add a template
Add an object to `templates` in `src/video/templates.ts`: font, colors, and `background(ctx, t, w, h)`.
The background must depend only on `t` so every export of a video is identical.

## Phases
1. **Shell + Netflix, YouTube (Takeout), Amazon.** Done when each has a parser test.
2. Uber (done: rides + Eats order count/spend from `trips_data.csv`), Discord, Airbnb.
3. Request-based exports: DoorDash, Instacart, Steam. Formats are less predictable.
4. Share slide as PNG (html-to-image), combined "your year" wrap, Web Worker if big
   exports are too slow.

Deferred until someone has a real file: Target/Walmart (no known self-serve export),
Steam (export may be HTML pages, playtime may be missing).

## Video
- Scenes = intro + one per `Slide` + outro (`src/video/timeline.ts`). `createRenderer(scenes, template, format)`
  (`src/video/render.ts`) returns a pure function of time, and the rAF preview and the frame-by-frame
  export use the same one, so they match.
- Templates (`src/video/templates.ts`) are colors + font + an animated background.
- Export: WebCodecs via mediabunny → MP4, 30fps, 9:16 / 1:1 / 16:9.
- Optional soundtrack: user picks an audio file, mixed with OfflineAudioContext, faded out at the end.
- Not yet: bundled royalty-free tracks, MediaRecorder fallback, encode in a Worker, a distinct layout
  per slide kind (a ranking scene is drawn like a stat today; `sceneRenderers` is where that goes).

## Risks
- **Formats drift.** Every parser needs a real, anonymized sample export as its test fixture.
  Phase 1 fixtures are synthetic, written from memory of the formats. Replace them
  with real samples before trusting the numbers.
- **Takeout defaults to HTML**: users must pick JSON for YouTube history. The `how` text says so.
- **Big exports**: whole ZIP is read into memory. Fine for Netflix/Amazon, may hurt for
  multi-GB Takeout. Tell users to export only YouTube history.
- **Timezones**: Netflix times are UTC; stats are shown in the browser's local time.
