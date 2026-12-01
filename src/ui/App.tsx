import { useEffect, useRef } from 'react'

import { year } from '../domain'
import { vendors } from '../vendors'
import { sourceNames } from '../vendors/names'
import { DropZone } from './DropZone'
import { ExportGuide } from './ExportGuide'
import { HandleForm } from './HandleForm'
import { SampleStack } from './SampleStack'
import { useWraps } from './useWraps'
import { WrapSection } from './WrapSection'

export default function App() {
  const { wraps, error, busy, lookingUp, addFiles, addHandle } = useWraps(vendors, year)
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
    <main>
      <section className="hero">
        <div className="hero-copy">
          <h1>Your {year}, wrapped.</h1>
          <p className="lede">
            Turn your data exports into story slides and a video you can share.
          </p>
          <DropZone busy={busy} onFiles={addFiles} />
          <HandleForm busy={lookingUp} onHandle={addHandle} />
          <p className="privacy">
            Files are read in your browser and never uploaded. A GitHub lookup sends only your
            handle to GitHub.
          </p>
          <div className="chips">
            <span>Works with</span>
            <ul>
              {sourceNames.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
          {/* Last in the hero copy, so an answer that arrives late pushes nothing in the hero down. */}
          {error && (
            <p role="alert" className="callout callout-error">
              {error}
            </p>
          )}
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
  )
}
