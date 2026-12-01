// Umami Cloud page counts. Umami sets no cookies. The tracker is vendored at public/umami.js (source and date in its
// header), so no third-party script runs on a page that holds the user's files and script-src stays 'self'.
// It sends the page path, title, referrer, screen size and language; nothing here takes file data.
const SCRIPT = 'umami.js'
/** Where Umami Cloud's tracker sends its counts (per umami.is/docs/bypass-ad-blockers and the script itself). */
export const UMAMI_HOST = 'https://gateway.umami.is'
// Umami's own opt-out key: the tracker checks it too, so an opt-out holds even with the tracker already on the page.
const OPT_OUT = 'umami.disabled'

/** The ID when it is a UUID, else undefined. */
export const validId = (raw: string | undefined) =>
  raw && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw) ? raw : undefined

// Storage can throw (blocked site data, some private modes); then there is no saved opt-out to honour.
export function optedOut() {
  try {
    return !!localStorage.getItem(OPT_OUT)
  } catch {
    return false
  }
}

/** False when the browser refused to save it, so the caller can say the choice won't last. */
export function setOptedOut(out: boolean) {
  try {
    if (out) localStorage.setItem(OPT_OUT, '1')
    else localStorage.removeItem(OPT_OUT)
    return true
  } catch {
    return false
  }
}

export const doNotTrack = () => navigator.doNotTrack === '1'

export function count(rawId: string | undefined) {
  const id = validId(rawId)
  if (!id || doNotTrack() || optedOut() || document.querySelector('script[data-website-id]')) return
  const script = document.createElement('script')
  script.defer = true
  script.src = SCRIPT
  Object.assign(script.dataset, { websiteId: id, hostUrl: UMAMI_HOST, doNotTrack: 'true', excludeSearch: 'true', excludeHash: 'true' })
  document.head.append(script)
}
