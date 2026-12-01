import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Slide } from './domain'
import { playAudio } from './video/audio'
import { exportMp4 } from './video/encode'
import { formats } from './video/formats'
import { createRenderer } from './video/render'
import { templates } from './video/templates'
import { buildScenes, totalDuration } from './video/timeline'

export function Video({ vendor, year, slides }: { vendor: string; year: number; slides: Slide[] }) {
  const scenes = useMemo(() => buildScenes(vendor, year, slides), [vendor, year, slides])
  const duration = totalDuration(scenes)
  const [template, setTemplate] = useState(templates[0])
  const [format, setFormat] = useState(formats[0])
  const [audio, setAudio] = useState<{ name: string; buffer: AudioBuffer } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const time = useRef(0)
  const audioCtx = useRef<AudioContext | null>(null)
  const getAudioCtx = () => (audioCtx.current ??= new AudioContext())

  const render = useMemo(() => createRenderer(scenes, template, format), [scenes, template, format])
  const draw = useCallback(
    (t: number) => {
      const ctx = canvas.current?.getContext('2d')
      if (ctx) render(ctx, t)
    },
    [render],
  )

  // Still frame whenever settings change while paused.
  useEffect(() => {
    if (!playing) draw(time.current)
  })

  useEffect(() => {
    if (!playing) return
    const startedAt = performance.now() - time.current * 1000
    const src = audio && playAudio(getAudioCtx(), audio.buffer, time.current, duration)
    let raf = 0
    const tick = () => {
      const t = (performance.now() - startedAt) / 1000
      if (t >= duration) {
        time.current = 0
        setPlaying(false)
        return
      }
      time.current = t
      draw(t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      src?.stop()
    }
    // Restart playback from the current time when anything that changes the frames changes.
  }, [playing, draw, audio, duration])

  async function onAudio(file?: File) {
    if (!file) return
    setError('')
    try {
      setAudio({ name: file.name, buffer: await getAudioCtx().decodeAudioData(await file.arrayBuffer()) })
    } catch {
      setError(`Couldn't read ${file.name} as audio.`)
    }
  }

  async function onExport() {
    setPlaying(false)
    setError('')
    setProgress(0)
    try {
      const blob = await exportMp4({ render, duration, format, audio: audio?.buffer ?? null, onProgress: setProgress })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `${vendor}-${year}-wrapped.mp4`.toLowerCase()
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    } catch (e) {
      setError(`Export failed: ${(e as Error).message}`)
    }
    setProgress(null)
  }

  const busy = progress !== null
  return (
    <div className="video">
      <canvas ref={canvas} width={format.w} height={format.h} aria-label={`${vendor} ${year} video preview`} />
      <div className="controls">
        <label>
          Template{' '}
          <select value={template.name} onChange={(e) => setTemplate(templates.find((t) => t.name === e.target.value)!)} disabled={busy}>
            {templates.map((t) => <option key={t.name}>{t.name}</option>)}
          </select>
        </label>
        <label>
          Size{' '}
          <select value={format.name} onChange={(e) => setFormat(formats.find((f) => f.name === e.target.value)!)} disabled={busy}>
            {formats.map((f) => <option key={f.name}>{f.name}</option>)}
          </select>
        </label>
        <label>
          Soundtrack (optional){' '}
          <input type="file" accept="audio/*" onChange={(e) => onAudio(e.target.files?.[0])} disabled={busy} />
        </label>
        {audio && (
          <button onClick={() => setAudio(null)} disabled={busy}>
            Remove {audio.name}
          </button>
        )}
        <button onClick={() => setPlaying((p) => !p)} disabled={busy}>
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
