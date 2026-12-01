import { useState } from 'react'

export function DropZone({ busy, onFiles }: { busy: boolean; onFiles: (files: File[]) => void }) {
  const [over, setOver] = useState(false)
  const pick = (files: FileList | null) => {
    if (files?.length) onFiles([...files])
  }
  return (
    // Children ignore pointer events (CSS), so dragleave fires only when the pointer leaves the whole zone.
    <label
      className="drop"
      data-state={busy ? 'reading' : over ? 'over' : 'idle'}
      onDragEnter={() => setOver(true)}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        pick(e.dataTransfer.files)
      }}
    >
      <span className="drop-title">{busy ? 'Reading your files…' : over ? 'Let go to read them' : 'Drop export ZIPs here'}</span>
      {!busy && !over && <span className="drop-button">or choose files</span>}
      <span className="drop-hint">ZIP or CSV, several at once is fine</span>
      <input className="visually-hidden" type="file" multiple accept=".zip,.csv" onChange={(e) => pick(e.target.files)} />
    </label>
  )
}
