import { UMAMI_HOST, validId } from './analytics'

// blob: workers are mediabunny's own encoder helpers; they inherit this CSP, so connect-src binds them too.
// api.github.com serves handle lookups (src/vendors/github.ts), which send only the handle and the year.
export function cspFor(umamiWebsiteId: string | undefined) {
  return [
    "default-src 'self'",
    `connect-src https://api.github.com${validId(umamiWebsiteId) ? ` ${UMAMI_HOST}/api/send` : ''}`,
    "img-src 'self' data:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
}
