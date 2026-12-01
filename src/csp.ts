import { UMAMI_HOST, validId } from './analytics'

// Without a valid Umami website ID: no network access at all, so user data cannot leave the page.
// With one: only Umami Cloud's collection host is added. The tracker is vendored, so script-src stays 'self'.
// blob: workers are mediabunny's own encoder helpers; they inherit this CSP, so connect-src binds them too.
export function cspFor(umamiWebsiteId: string | undefined) {
  return [
    "default-src 'self'",
    `connect-src ${validId(umamiWebsiteId) ? UMAMI_HOST : "'none'"}`,
    "img-src 'self' data:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
}
