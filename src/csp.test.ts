import { expect, test } from 'vitest'

import { cspFor } from './csp'

const withoutAnalytics =
  "default-src 'self'; connect-src https://api.github.com; img-src 'self' data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"

test("without a website ID the policy allows only GitHub's API, for handle lookups", () => {
  expect(cspFor(undefined)).toBe(withoutAnalytics)
  expect(cspFor('')).toBe(withoutAnalytics)
})

test('an invalid website ID is treated as none', () => {
  expect(cspFor('evil.com')).toBe(withoutAnalytics)
  expect(cspFor('x; connect-src *')).toBe(withoutAnalytics)
})

test("a valid website ID adds only Umami Cloud's collection endpoint; the tracker itself is served from 'self'", () => {
  expect(cspFor('00000000-0000-4000-8000-000000000000')).toBe(
    "default-src 'self'; connect-src https://api.github.com https://gateway.umami.is/api/send; img-src 'self' data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'",
  )
})
