import type { Slide } from '../domain'
import { formatStat, rankingLines } from '../format'
import type { Format } from './formats'
import type { Template } from './templates'
import { sceneAt, type Scene, type Scenes } from './timeline'

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
/** Draws the frame at time t. A pure function of t, so the preview and the export match frame for frame. */
export type Render = (ctx: Ctx, t: number) => void

/** What a scene renderer lays its body out with. `local` is seconds into the scene, `out` fades it at the end. */
type Frame = { tpl: Template; w: number; h: number; u: number; maxW: number; local: number; out: number }

type SceneOf = { [K in Slide['kind']]: Extract<Scene, { kind: K }> }
type SceneRenderers = { [K in Slide['kind']]: (ctx: Ctx, scene: SceneOf[K], frame: Frame) => void }

/** One canvas renderer per slide kind; a new kind fails to compile until it has one. */
const sceneRenderers: SceneRenderers = {
  stat: (ctx, s, frame) => drawHeadline(ctx, frame, formatStat(s), s.detail ? [s.detail] : [], (p) => formatStat(s, p)),
  ranking: (ctx, s, frame) => drawHeadline(ctx, frame, s.items[0]?.label ?? '', rankingLines(s)),
}

// Taking the kind separately lets TypeScript match each scene to its own renderer without a cast.
const renderScene = <K extends Slide['kind']>(kind: K, ctx: Ctx, scene: SceneOf[K], frame: Frame) =>
  sceneRenderers[kind](ctx, scene, frame)

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3

function wrapText(ctx: Ctx, text: string, maxW: number) {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines.at(-1)
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= maxW) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

export function createRenderer(scenes: Scenes, tpl: Template, { w, h }: Format): Render {
  const u = Math.min(w, h) / 1080
  const maxW = w * 0.84
  return (ctx, t) => {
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

    renderScene(s.kind, ctx, s, { tpl, w, h, u, maxW, local, out })
    ctx.globalAlpha = 1
  }
}

/** A big value with detail lines fading in below it. `countUp` animates the value when it fits on one line. */
function drawHeadline(ctx: Ctx, { tpl, w, h, u, maxW, local, out }: Frame, value: string, detail: string[], countUp?: (p: number) => string) {
  // Size the value from its final text so it doesn't jump while counting up.
  let size = 200 * u
  let lines: string[]
  for (;; size *= 0.9) {
    ctx.font = `800 ${size}px ${tpl.font}`
    lines = wrapText(ctx, value, maxW)
    if ((lines.length <= 2 && lines.every((l) => ctx.measureText(l).width <= maxW)) || size < 70 * u) break
  }
  if (lines.length === 1 && countUp) lines = [countUp(ease((local - 0.3) / 1.2))]
  const p = ease((local - 0.3) / 0.6)
  const top = h * 0.45 - (lines.length - 1) * size * 0.55 + (1 - p) * 60 * u
  ctx.globalAlpha = p * out
  ctx.fillStyle = tpl.fg
  lines.forEach((l, i) => ctx.fillText(l, w / 2, top + i * size * 1.1, maxW))

  ctx.font = `500 ${40 * u}px ${tpl.font}`
  const y = top + (lines.length - 0.5) * size * 1.1 + 50 * u
  detail.forEach((line, i) => {
    ctx.globalAlpha = ease((local - 0.9 - i * 0.15) / 0.4) * out * 0.9
    ctx.fillText(line, w / 2, y + i * 58 * u, maxW)
  })
}
