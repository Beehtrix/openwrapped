const SCRIPT = 'umami.js'
export const UMAMI_HOST = 'https://gateway.umami.is'
// Umami's own opt-out key: the tracker checks it too, so an opt-out holds even with the tracker already on the page.
const OPT_OUT = 'umami.disabled'

export const validId = (raw: string | undefined) =>
  raw && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw) ? raw : undefined

export function optedOut() {
  try {
    return !!localStorage.getItem(OPT_OUT)
  } catch {
    return false
  }
}

export function trySaveOptOut(out: boolean) {
  try {
    if (out) localStorage.setItem(OPT_OUT, '1')
    else localStorage.removeItem(OPT_OUT)
    return true
  } catch {
    return false
  }
}

export const doNotTrack = () => navigator.doNotTrack === '1'

export const analyticsOn = () => validId(import.meta.env.VITE_UMAMI_WEBSITE_ID) !== undefined

export function count(rawId: string | undefined) {
  const id = validId(rawId)
  if (!id || doNotTrack() || optedOut() || document.querySelector('script[data-website-id]')) return
  const script = document.createElement('script')
  script.defer = true
  script.src = SCRIPT
  Object.assign(script.dataset, { websiteId: id, hostUrl: UMAMI_HOST, doNotTrack: 'true', excludeSearch: 'true', excludeHash: 'true' })
  document.head.append(script)
}
