import { useRef, useState } from 'react'

const titles = {
  idle: 'Drop export ZIPs here',
  over: 'Let go to read them',
  reading: 'Reading your files…',
}

export function DropZone({ busy, onFiles }: { busy: boolean; onFiles: (files: File[]) => void }) {
  const [over, setOver] = useState(false)
  const depth = useRef(0)
  const state = busy ? 'reading' : over ? 'over' : 'idle'
  const pick = (files: FileList | null) => {
    if (files?.length) onFiles([...files])
  }
  return (
    <label
      className="drop"
      data-state={state}
      onDragEnter={() => {
        depth.current++
        setOver(true)
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => {
        if (--depth.current === 0) setOver(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        depth.current = 0
        setOver(false)
        pick(e.dataTransfer.files)
      }}
    >
      <span className="drop-title">{titles[state]}</span>
      {state === 'idle' && <span className="drop-button">or choose files</span>}
      <span className="drop-hint">ZIP or CSV, several at once is fine</span>
      <input className="visually-hidden" type="file" multiple accept=".zip,.csv" onChange={(e) => pick(e.target.files)} />
    </label>
  )
}
