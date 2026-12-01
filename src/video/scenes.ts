import type { Slide } from '../domain'
import type { Template } from './templates'

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
export type Scene = Slide & { start: number; duration: number }
/** Never empty: the intro and outro are always there. */
export type Scenes = [Scene, ...Scene[]]

/** Intro + one scene per slide + outro, laid end to end. */
export function buildScenes(vendor: string, year: number, slides: Slide[]): Scenes {
  let start = 0
  const place = (s: Slide, duration: number): Scene => {
    start += duration
    return { ...s, start: start - duration, duration }
  }
  return [
    place({ title: `Your ${year} on`, value: vendor, detail: 'Wrapped' }, 2.5),
    ...slides.map((s) => place(s, 3.5)),
    place({ title: 'Get yours at', value: 'OpenWrapped', detail: 'Made in your browser, from your own data' }, 2.5),
  ]
}

export const totalDuration = (scenes: Scenes) => scenes.reduce((sum, s) => sum + s.duration, 0)

export const sceneAt = (scenes: Scenes, t: number) => scenes.filter((s) => s.start <= t).at(-1) ?? scenes[0]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3

/** "$2,916.87" at p=0.5 → "$1,458.44". Text without a number is returned as-is. */
export function countUp(value: string, p: number) {
  // shortcut: expects en-style numbers ("1,234.5"); other locales still end on the right value but count oddly.
  const m = value.match(/^(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(\D*)$/)
  if (!m || p >= 1) return value
  const [, prefix = '', int = '', frac = '', suffix = ''] = m
  const decimals = frac ? frac.length - 1 : 0
  const n = Number(int.replace(/,/g, '') + frac) * clamp(p)
  return prefix + n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
}

function wrap(ctx: Ctx, text: string, maxW: number) {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines.at(-1)
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= maxW) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

/** Draws frame at time t. Pure function of its inputs, so preview and export match frame for frame. */
export function drawFrame(ctx: Ctx, t: number, scenes: Scenes, tpl: Template, w: number, h: number) {
  const u = Math.min(w, h) / 1080
  const maxW = w * 0.84
  tpl.background(ctx, t, w, h)

  // Story-style progress bars.
  const gap = 8 * u
  const barW = (w - 80 * u - gap * (scenes.length - 1)) / scenes.length
  ctx.fillStyle = tpl.fg
  scenes.forEach((sc, i) => {
    const x = 40 * u + i * (barW + gap)
    ctx.globalAlpha = 0.3
    ctx.fillRect(x, 40 * u, barW, 6 * u)
    ctx.globalAlpha = 1
    ctx.fillRect(x, 40 * u, barW * clamp((t - sc.start) / sc.duration), 6 * u)
  })

  const s = sceneAt(scenes, t)
  const local = t - s.start
  const out = clamp((s.duration - local) / 0.3)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  ctx.globalAlpha = ease(local / 0.4) * out
  ctx.fillStyle = tpl.muted
  ctx.font = `600 ${52 * u}px ${tpl.font}`
  ctx.fillText(s.title, w / 2, h * 0.3, maxW)

  // Size the value from its final text so it doesn't jump while counting up.
  let size = 200 * u
  let lines: string[]
  for (;; size *= 0.9) {
    ctx.font = `800 ${size}px ${tpl.font}`
    lines = wrap(ctx, s.value, maxW)
    if ((lines.length <= 2 && lines.every((l) => ctx.measureText(l).width <= maxW)) || size < 70 * u) break
  }
  if (lines.length === 1) lines = [countUp(s.value, ease((local - 0.3) / 1.2))]
  const p = ease((local - 0.3) / 0.6)
  const top = h * 0.45 - (lines.length - 1) * size * 0.55 + (1 - p) * 60 * u
  ctx.globalAlpha = p * out
  ctx.fillStyle = tpl.fg
  lines.forEach((l, i) => ctx.fillText(l, w / 2, top + i * size * 1.1, maxW))

  ctx.font = `500 ${40 * u}px ${tpl.font}`
  const y = top + (lines.length - 0.5) * size * 1.1 + 50 * u
  ;(s.detail ?? '')
    .split('\n')
    .filter(Boolean)
    .forEach((line, i) => {
      ctx.globalAlpha = ease((local - 0.9 - i * 0.15) / 0.4) * out * 0.9
      ctx.fillText(line, w / 2, y + i * 58 * u, maxW)
    })
  ctx.globalAlpha = 1
}
