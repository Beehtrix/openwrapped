import type { ReactNode } from 'react'
import { validId } from '../analytics'
import { vendors } from '../vendors'

// Links are relative because the build uses base './' and may be served from a sub-path.
export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="./">OpenWrapped</a>
        <nav aria-label="Site">
          <a href="./#how">Get your data</a>
          <a href="faq.html">FAQ</a>
          <a href="privacy.html">Privacy</a>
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
            <a href="faq.html">FAQ</a>
            <a href="privacy.html">Privacy</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
