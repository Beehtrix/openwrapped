import type { Slide } from '../domain'
import { SlideView } from './SlideView'

const sample: Slide[] = [
  { kind: 'stat', title: 'Rides taken', value: 86, detail: '$1,204 on rides' },
  { kind: 'stat', title: 'Hours watched', value: 412, detail: '318 viewing sessions' },
  {
    kind: 'ranking',
    title: 'Top restaurants',
    items: [
      { label: 'Pho Ha', count: 14 },
      { label: 'Taqueria Sol', count: 9 },
      { label: 'Golden Wok', count: 6 },
    ],
    unit: 'orders',
  },
]

// The cards are hidden from assistive tech so they never read as someone's real wrap; the caption says what they are.
export function SampleStack() {
  return (
    <figure className="sample">
      <div className="fan" aria-hidden="true">
        {sample.map((s) => (
          <SlideView key={s.title} slide={s} />
        ))}
      </div>
      <figcaption>Example slides. Yours come from your own files.</figcaption>
    </figure>
  )
}
