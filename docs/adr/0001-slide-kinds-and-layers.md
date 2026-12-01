# ADR 0001: Slide kinds and layer rules

## Status

Accepted on 2026-11-30 (job 001-solid-refactor, Gate 1). The TypeScript 6 alias that typescript-eslint
needs (see Consequences) was approved separately on the same day, before Gate 2.

## Date

2026-11-30

## Context

Every slide was `{ title, value: string, detail?: string }`, with all values pre-formatted as text:
- Numbers went through `toLocaleString`.
- Rankings were joined with `"\n"`.
- The canvas split that text back into lines, and its count-up regex-parsed the number back out of the
  string (en-US only).

The design job plans new slide kinds (a top list with bars, a chart, a map). Each would have meant changing
that shape and every consumer by hand.

There was also no rule about which code may import what. The video code imported the CSV parser's module
to get a type, `load` imported the vendor registry, and two React files held all UI and behaviour.

## Decision

1. **`Slide` is a discriminated union of the kinds that exist today** (`src/domain.ts`):
   - `stat`: a raw number or a name, optional `Intl.NumberFormatOptions` (currency), and a detail line.
   - `ranking`: `{ label, count }[]` and a unit.

   Vendors return raw values. `src/format.ts` (`formatStat`, `rankingLines`, `topLabel`) turns them into
   text at render time, for both the page and the video.
2. **Each renderer is a map keyed by kind**, typed `{ [K in Slide['kind']]: (item: ByKind<…>[K]) => … }`:
   `slideViews` (`src/ui/SlideView.tsx`) and `sceneRenderers` (`src/video/render.ts`). They are called as
   `map[kind](item)`, with the kind passed separately, so TypeScript pairs each item with its handler
   without a cast. Adding a kind fails `tsc` at exactly these two maps.
3. **Vendors validate file data inside `wrap`.** The slides `wrap` returns must render without throwing.
   This contract is documented on `Vendor` in `src/domain.ts`.
4. **Dependencies point one way**: `ui/`, then `video/`, then `domain.ts`, `format.ts`, `errorMessage.ts`,
   `ingest/` and `vendors/`. `no-restricted-imports` in `eslint.config.js` enforces it on every `pnpm lint`:
   - `domain.ts`, `format.ts`, `errorMessage.ts` and `ingest/**` import nothing from `react`, `ui/`,
     `video/` or `vendors/`. The vendor list is passed into `load`.
   - `vendors/**` imports nothing from `react`, `ui/` or `video/`.
   - `video/**` imports nothing from `ui/`.

   There is no exceptions list.

## Alternatives considered

### Keep string slides and add optional fields per new kind
- Pros: no change to existing consumers.
- Cons: every renderer keeps parsing text back into data, the count-up stays en-US only, and nothing tells
  a renderer that a new field exists.
- Rejected: this is the problem the job was set up to fix.

### `switch (slide.kind)` with a `never` check in each renderer
- Pros: also fails to compile when a kind is missing.
- Cons: each renderer's per-kind code grows inside one function, and the DOM and canvas code for a kind
  don't line up side by side.
- Rejected: a map gives one entry per kind in each renderer, with the same keys in both. This was a close call.

### One module per kind holding both its DOM view and its canvas renderer
- Pros: everything about a kind in one file.
- Cons: React code and canvas code end up in the same module, so the layer rule (video must not import UI
  code) can't hold.
- Rejected.

### Layer rule by convention, or a dedicated tool such as dependency-cruiser
- Convention had already failed, as the imports above show.
- A dedicated tool is a new dependency, and ESLint's built-in rule does the job.
- Rejected.

## Consequences

- **Adding a slide kind** means adding a union member, a DOM view and a canvas renderer. The compiler lists
  both places. Formatting that both renderers share goes in `src/format.ts`. PLAN.md has the recipe.
- **The count-up works in any locale**, because it formats a scaled number with `Intl` instead of parsing text.
- **Format options travel with the slide and are evaluated at render time.** Bad file data that used to
  fail inside `wrap` can now fail during render, which takes down the page. This happened once (a malformed
  Amazon currency code) and was fixed by validating in `wrap` (`currencyCode` in `src/ingest/csv.ts`).
  Any new vendor or option must do the same.
- **The layer rule needs ESLint with typescript-eslint, and typescript-eslint 8 can't load TypeScript 7.0**,
  which ships no JS API. Following the TypeScript 7.0 release notes, `package.json` aliases:
  - `typescript` to `@typescript/typescript6`, the TS 6 API the linter parses with;
  - `@typescript/native` to `typescript@7.0.2`, which provides `tsc`.

  The user approved keeping this alias on 2026-11-30. Editors set to "use workspace TypeScript" get the
  TS 6 language service, while `tsc` and the build use 7.0.2. Revisit it when either of these happens:
  - **typescript-eslint supports TypeScript 7.** Remove both aliases and depend on `typescript@7` directly.
  - **`@typescript/typescript6` releases 6.1.** typescript-eslint 8.74 accepts `typescript <6.1.0`, so a
    6.1 update would fall outside its peer range. Keep the alias pinned below 6.1, which the lockfile does
    today, until typescript-eslint widens the range.
