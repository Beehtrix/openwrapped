import { useState, type ReactNode } from 'react'
import { doNotTrack, optedOut, trySaveOptOut, validId } from '../analytics'
import { vendors } from '../vendors'

const email = <a href="mailto:support@openwrapped.com">support@openwrapped.com</a>
const or = new Intl.ListFormat('en', { type: 'disjunction' }).format(vendors.map((v) => v.name))

function OptOut() {
  const [out, setOut] = useState(optedOut)
  const [saved, setSaved] = useState(true)
  if (doNotTrack()) return <p>Your browser sends Do Not Track, so your visits are never counted. There is nothing to switch.</p>
  const toggle = (count: boolean) => {
    setSaved(trySaveOptOut(!count))
    setOut(!count)
  }
  return (
    <>
      <div className="choice">
        <label>
          <input type="checkbox" checked={!out} onChange={(e) => toggle(e.target.checked)} />
          Count my visits
        </label>
      </div>
      <p role="status">
        {!saved
          ? "Your browser couldn't save this, so it only lasts until you leave this page."
          : out
            ? "You're opted out. This browser won't be counted."
            : 'This browser is counted, with no cookies. Untick the box to stop.'}
      </p>
    </>
  )
}

const counted: [string, ReactNode][] = [
  [
    'Analytics',
    <>
      <p>
        OpenWrapped counts page views with Umami Cloud, run by the makers of the open-source Umami. It sets no cookies and counts page views
        only. For each page you open, Umami receives:
      </p>
      <ul>
        <li>the page's path and title</li>
        <li>the page you came from</li>
        <li>your browser, operating system and device type</li>
        <li>your screen size and language</li>
        <li>your country, worked out from your IP address</li>
      </ul>
      <p>
        Umami doesn't store your IP address. Read <a href="https://umami.is/privacy">Umami's privacy policy</a>. The counting script is served
        from this site, not from Umami. To stop being counted, use the switch under Your choices, or turn on Do Not Track in your browser.
      </p>
    </>,
  ],
  [
    'Storage on your device',
    <p>
      One flag, and only if you opt out: <code>umami.disabled</code> in this browser's local storage, so the page stops counting you. No
      cookies.
    </p>,
  ],
  ['Your choices', <OptOut />],
]

const uncounted: [string, ReactNode][] = [
  ['Analytics', <p>None. Nothing on this site counts your visits.</p>],
  ['Storage on your device', <p>Nothing. The site sets no cookies and keeps nothing in your browser's storage.</p>],
]

export function PrivacyPage() {
  const analyticsOn = validId(import.meta.env.VITE_UMAMI_WEBSITE_ID) !== undefined
  const sections: [string, ReactNode][] = [
    [
      'Who runs OpenWrapped',
      <p>
        OpenWrapped is an independent open-source project, not affiliated with {or}. Questions about this page or your data go to {email}.
      </p>,
    ],
    [
      'Your files',
      <>
        <p>Your browser reads the files you drop, in this tab. They are never uploaded, and the slides and the video are made on your device.</p>
        <p>Nothing from your files is stored. Close the tab and they're gone.</p>
        <p>
          The page's security policy tells your browser to block connections to other servers
          {analyticsOn ? ", except Umami's page counter, and no code on the page sends it your files, their names, what's in them, or which services you used." : ', so the page couldn\'t send your files anywhere.'}
        </p>
      </>,
    ],
    ...(analyticsOn ? counted : uncounted),
    ['Contact', <p>Write to {email} with any question about privacy on OpenWrapped.</p>],
  ]
  return (
    <main className="doc">
      <h1>Privacy</h1>
      <p className="lede">
        {analyticsOn ? 'Your files never leave your browser. The site counts page views, with no cookies.' : 'Your files never leave your browser, and nothing on this site tracks you.'}
      </p>
      <p className="updated">Last updated 1 December 2026</p>
      {sections.map(([heading, body]) => (
        <div key={heading} className="qa">
          <h2>{heading}</h2>
          <div>{body}</div>
        </div>
      ))}
    </main>
  )
}
