import { useMemo, useState } from 'react'
import type { Slide } from '../domain'
import { formats } from './formats'
import { createRenderer } from './render'
import { templates } from './templates'
import { buildScenes, totalDuration } from './timeline'
import { useExport } from './useExport'
import { usePlayback } from './usePlayback'
import { useSoundtrack } from './useSoundtrack'

export function VideoStudio({ vendor, year, slides }: { vendor: string; year: number; slides: Slide[] }) {
  const scenes = useMemo(() => buildScenes(vendor, year, slides), [vendor, year, slides])
  const duration = totalDuration(scenes)
  const [template, setTemplate] = useState(templates[0])
  const [format, setFormat] = useState(formats[0])
  const [error, setError] = useState('')
  // One renderer for both the preview and the export, so they match frame for frame.
  const render = useMemo(() => createRenderer(scenes, template, format), [scenes, template, format])
  const soundtrack = useSoundtrack(setError)
  const { canvas, playing, toggle, pause } = usePlayback(render, duration, soundtrack.play)
  const { progress, start } = useExport(setError)

  function onExport() {
    pause()
    void start({ render, duration, format, audio: soundtrack.audio?.buffer ?? null }, `${vendor}-${year}-wrapped.mp4`.toLowerCase())
  }

  const busy = progress !== null
  return (
    <div className="video">
      <canvas ref={canvas} width={format.w} height={format.h} aria-label={`${vendor} ${year} video preview`} />
      <div className="controls">
        <label>
          Template{' '}
          <select value={template.name} onChange={(e) => setTemplate(templates.find((t) => t.name === e.target.value) ?? template)} disabled={busy}>
            {templates.map((t) => <option key={t.name}>{t.name}</option>)}
          </select>
        </label>
        <label>
          Size{' '}
          <select value={format.name} onChange={(e) => setFormat(formats.find((f) => f.name === e.target.value) ?? format)} disabled={busy}>
            {formats.map((f) => <option key={f.name}>{f.name}</option>)}
          </select>
        </label>
        <label>
          Soundtrack (optional){' '}
          <input type="file" accept="audio/*" onChange={(e) => soundtrack.load(e.target.files?.[0])} disabled={busy} />
        </label>
        {soundtrack.audio && (
          <button onClick={soundtrack.remove} disabled={busy}>
            Remove {soundtrack.audio.name}
          </button>
        )}
        <button onClick={toggle} disabled={busy}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={onExport} disabled={busy}>
          {busy ? 'Exporting…' : 'Export MP4'}
        </button>
        {busy && <progress value={progress} aria-label="Export progress" />}
      </div>
      {error && <p role="alert" className="error">{error}</p>}
    </div>
  )
}
