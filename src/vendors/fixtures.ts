import type { Slide } from '../domain'
import { formatStat, topLabel } from '../format'

// shortcut: synthetic, written from memory of the Netflix export with unverified columns; replace with a real anonymized sample before trusting the numbers.
export const netflixCsv = `Profile Name,Start Time,Duration,Attributes,Title,Supplemental Video Type,Device Type,Bookmark,Latest Bookmark,Country
Sam,2026-03-01 02:10:00,01:00:00,,Stranger Things: Season 4: Chapter One,,Apple TV,01:00:00,01:00:00,US (United States)
Sam,2026-03-02 20:00:00,00:30:00,,Stranger Things: Season 4: Chapter Two,,Apple TV,00:30:00,00:30:00,US (United States)
Sam,2026-03-02 21:00:00,00:30:00,,The Bear: Season 1: System,,iPhone,00:30:00,00:30:00,US (United States)
Sam,2026-03-03 21:00:00,00:01:00,,Trailer Thing,TRAILER,iPhone,00:01:00,00:01:00,US (United States)
Sam,2025-12-31 21:00:00,02:00:00,,Old Show: Season 1: Pilot,,iPhone,02:00:00,02:00:00,US (United States)
`

// Not exhaustive on purpose: a new slide kind should only break the page and video renderers, not every test.
export function headline(slides: Slide[], title: string) {
  const slide = slides.find((s) => s.title === title)
  if (slide?.kind === 'stat') return formatStat(slide)
  if (slide?.kind === 'ranking') return topLabel(slide)
  return undefined
}
