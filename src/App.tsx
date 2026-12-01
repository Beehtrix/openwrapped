import { useMemo, useState } from 'react'
import { load, type Loaded } from './load'
import { vendors } from './vendors'

const thisYear = new Date().getFullYear()

export default function App() {
  const [loaded, setLoaded] = useState<Loaded[]>([])
  const [year, setYear] = useState(thisYear)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onFiles(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    setError('')
    try {
      const found = await load([...files])
      if (!found.length) setError("Didn't find a supported export in that file. Check the export steps below.")
      setLoaded(found)
    } catch (e) {
      setError(`Couldn't read that file: ${(e as Error).message}`)
    }
    setBusy(false)
  }

  const wraps = useMemo(
    () =>
      loaded.map(({ vendor, files }) => {
        try {
          return { name: vendor.name, slides: vendor.wrap(files, year) }
        } catch (e) {
          return { name: vendor.name, slides: [], error: (e as Error).message }
        }
      }),
    [loaded, year],
  )

  return (
    <main>
      <h1>OpenWrapped</h1>
      <p className="muted">Your year, from your own data exports. Files are read in your browser and never uploaded.</p>

      <label
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          onFiles(e.dataTransfer.files)
        }}
      >
        {busy ? 'Reading…' : 'Drop export ZIPs here, or click to choose'}
        <input type="file" multiple accept=".zip,.csv,.json" onChange={(e) => onFiles(e.target.files)} />
      </label>

      <label>
        Year{' '}
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {Array.from({ length: 6 }, (_, i) => thisYear - i).map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      </label>

      {error && <p role="alert" className="error">{error}</p>}

      {wraps.map((w) => (
        <section key={w.name}>
          <h2>{w.name} {year}</h2>
          {w.error && <p role="alert" className="error">Couldn't parse this export: {w.error}</p>}
          {!w.error && !w.slides.length && <p className="muted">No activity found for {year}.</p>}
          <div className="slides">
            {w.slides.map((s) => (
              <article key={s.title} className="slide">
                <h3>{s.title}</h3>
                <p className="value">{s.value}</p>
                {s.detail && <p className="detail">{s.detail}</p>}
              </article>
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2>How to get your exports</h2>
        <dl>
          {vendors.map((v) => (
            <div key={v.name}>
              <dt>{v.name}</dt>
              <dd>{v.how}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  )
}
