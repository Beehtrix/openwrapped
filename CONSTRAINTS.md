# Constraints

Last reviewed: 2026-11-30 (job 002-frontend-makeover added the accessibility row and CSS size)

Read this before writing code. Do not weaken it to make a change pass.

## Floor (always enforced)

- No new suppression comments: `@ts-ignore`, `@ts-expect-error`, `eslint-disable`
- No unimplemented stubs: `throw new Error('Not implemented')`, empty `catch {}` that swallows an error the user should see
- No skipped (`.skip`, `.todo`) or deleted tests without a reason in the commit message
- No network calls from app code, and the build CSP (`connect-src 'none'`) stays as is. Privacy is the product.
- No secrets in source
- This file does not get weakened to make a change pass

## Enforced with numbers

| Dimension | Rule | Checked by | Runs at |
|---|---|---|---|
| Types | Zero errors, `strict` + `noUncheckedIndexedAccess` | `pnpm exec tsc` | every commit |
| Lint | Zero errors, incl. `react-hooks` rules | `pnpm lint` | every commit |
| Tests | All pass | `pnpm test` | every commit |
| Build | Succeeds | `pnpm build` | every commit |
| Accessibility | Zero axe violations, all rules on, on the page before and after a drop (studio open, an error callout shown). jsdom has no layout, so contrast is also checked in a real browser: every text pair AA in light and dark | `axe-core` in `src/ui/App.test.tsx` (`pnpm test`); contrast by hand/script in Chrome | every commit; contrast on UI changes |
| Architecture | `src/domain.ts`, `src/format.ts`, `src/errorMessage.ts`, `src/ingest/**`, `src/vendors/**` import nothing from `react`, `src/ui/**` or `src/video/**`. `src/domain.ts`, `src/format.ts`, `src/errorMessage.ts` and `src/ingest/**` also import nothing from `src/vendors/**` (the vendor list is passed in). `src/video/**` imports nothing from `src/ui/**`. | `no-restricted-imports` in `eslint.config.js` (`pnpm lint`) | every commit |
| Trust boundary | Data parsed from user files is shape-checked or guarded before use; no `!` or `as T` on it without a guard | review | review |

Why architecture as a lint rule: dependency direction (UI → video → domain/ingest, never back) is the SOLID property this repo most needs to keep, and ESLint already ships the rule, so it costs no new tool.

## Measured, not yet enforced

| Metric | Today (after job 002; main @ 4c0f3ed in brackets) | Direction |
|---|---|---|
| JS bundle, gzip | 145.9 kB (144.8 kB) | must not grow by more than 2 kB without a reason in the PR |
| CSS bundle, gzip | 3.9 kB (0.7 kB) | report in the PR when it changes |
| Display font | one self-hosted variable family, latin subset 29.7 kB woff2, `font-display: swap` | no remote fonts (CSP); a second family needs a reason in the PR |
| Test count | 33 (24) | must not fall |

## Not enforced (and why)

- Coverage: no coverage tool installed; tests are written per new pure function instead (see spec). Revisit with `@vitest/coverage-v8` when the codebase grows.
- Performance budgets (Lighthouse): no Lighthouse run in CI yet; the JS and CSS sizes above are the proxy. Add a Lighthouse row when the site has a deploy to measure.

## Exceptions

| ID | Rule | Path | Reason | Owner | Expires |
|---|---|---|---|---|---|
| (none) | | | | | |
