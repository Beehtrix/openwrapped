import type { ReactNode } from 'react'
import type { Slide } from '../domain'
import { formatStat, rankingLines } from '../format'

type SlideOf = { [K in Slide['kind']]: Extract<Slide, { kind: K }> }
type SlideViews = { [K in Slide['kind']]: (slide: SlideOf[K]) => ReactNode }

/** One body per slide kind; a new kind fails to compile until it has one. */
const slideViews: SlideViews = {
  stat: (s) => (
    <>
      <p className="value">{formatStat(s)}</p>
      {s.detail && <p className="detail">{s.detail}</p>}
    </>
  ),
  ranking: (s) => (
    <>
      <p className="value">{s.items[0]?.label}</p>
      <p className="detail">{rankingLines(s).join('\n')}</p>
    </>
  ),
}

// Taking the kind separately lets TypeScript match each slide to its own view without a cast.
const body = <K extends Slide['kind']>(kind: K, slide: SlideOf[K]) => slideViews[kind](slide)

export function SlideView({ slide }: { slide: Slide }) {
  return (
    <article className="slide">
      <h3>{slide.title}</h3>
      {body(slide.kind, slide)}
    </article>
  )
}
