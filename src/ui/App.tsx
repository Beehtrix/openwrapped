import { vendors } from '../vendors'
import { DropZone } from './DropZone'
import { ExportGuide } from './ExportGuide'
import { useWraps } from './useWraps'
import { WrapSection } from './WrapSection'

// Only 2026 for now. Vendors still take a year, so supporting more later means bringing back a picker.
const year = 2026

export default function App() {
  const { wraps, error, busy, addFiles } = useWraps(vendors, year)
  return (
    <main>
      <h1>OpenWrapped</h1>
      <p className="muted">Your {year}, from your own data exports. Files are read in your browser and never uploaded.</p>
      <DropZone busy={busy} onFiles={addFiles} />
      {error && <p role="alert" className="error">{error}</p>}
      {wraps.map((w) => (
        <WrapSection key={w.name} wrap={w} year={year} />
      ))}
      <ExportGuide vendors={vendors} />
    </main>
  )
}
