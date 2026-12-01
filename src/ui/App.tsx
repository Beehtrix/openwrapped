import { useEffect, useRef } from 'react'
import { vendors } from '../vendors'
import { DropZone } from './DropZone'
import { ExportGuide } from './ExportGuide'
import { SampleStack } from './SampleStack'
import { useWraps } from './useWraps'
import { WrapSection } from './WrapSection'

// shortcut: only 2026 is wrapped; vendors already take a year, so add a year picker when other years are wanted.
const year = 2026

export default function App() {
  const { wraps, error, busy, addFiles } = useWraps(vendors, year)
  const results = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!wraps.length) return
    // Two frames later, so the inserted results are painted before the jump; in one frame Chrome scores both as a layout shift.
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => results.current?.scrollIntoView({ block: 'start' }))
    })
    return () => cancelAnimationFrame(id)
  }, [wraps])
  return (
    <>
      <header className="site-header">
        <span className="wordmark">OpenWrapped</span>
        <a href="#how">Get your data</a>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>Your {year}, wrapped.</h1>
            <p className="lede">Turn your data exports into story slides and a video you can share.</p>
            <DropZone busy={busy} onFiles={addFiles} />
            {error && <p role="alert" className="callout callout-error">{error}</p>}
            <p className="privacy">Read in your browser. Nothing is uploaded.</p>
            <div className="chips">
              <span>Works with</span>
              <ul>
                {vendors.map((v) => (
                  <li key={v.name}>{v.name}</li>
                ))}
              </ul>
            </div>
          </div>
          <SampleStack />
        </section>
        <div ref={results} className="results">
          {wraps.map((w) => (
            <WrapSection key={w.name} wrap={w} year={year} />
          ))}
        </div>
        <ExportGuide vendors={vendors} />
      </main>
      <footer className="site-footer">
        <div>
          <p className="footer-mark">OpenWrapped</p>
          <p>Your files are read in this browser tab and never leave your device. No accounts, no cookies, no analytics.</p>
          <p>Not affiliated with {new Intl.ListFormat('en', { type: 'disjunction' }).format(vendors.map((v) => v.name))}.</p>
          <p>Open source under the MIT license.</p>
        </div>
      </footer>
    </>
  )
}
