import type { ReactNode } from 'react'
import { validId } from '../analytics'
import { vendors } from '../vendors'

const base = import.meta.env.BASE_URL

export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href={base}>OpenWrapped</a>
        <nav aria-label="Site">
          <a href={`${base}#how`}>Get your data</a>
          <a href={`${base}faq.html`}>FAQ</a>
          <a href={`${base}privacy.html`}>Privacy</a>
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <div>
          <p className="footer-mark">OpenWrapped</p>
          <p>
            Your files are read in this browser tab and never leave your device.{' '}
            {validId(import.meta.env.VITE_UMAMI_WEBSITE_ID) ? 'No accounts, no cookies. Anonymous page counts, no personal data.' : 'No accounts, no cookies, no tracking.'}
          </p>
          <p>Not affiliated with {new Intl.ListFormat('en', { type: 'disjunction' }).format(vendors.map((v) => v.name))}.</p>
          <p>Open source under the MIT license.</p>
          <nav aria-label="Footer" className="footer-links">
            <a href={`${base}faq.html`}>FAQ</a>
            <a href={`${base}privacy.html`}>Privacy</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
