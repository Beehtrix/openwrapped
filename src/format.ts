import type { RankingSlide, StatSlide } from './domain'

/**
 * The stat as text, with its number scaled by `progress` (0 to 1) for count-up animations.
 * While counting, it keeps the final value's decimals so "$2,916.87" counts through "$1,458.44", not "$1,458.435".
 */
export function formatStat(slide: StatSlide, progress = 1, locale?: string): string {
  if (typeof slide.value === 'string') return slide.value
  const final = new Intl.NumberFormat(locale, slide.format)
  if (progress >= 1) return final.format(slide.value)
  const digits = final.formatToParts(slide.value).find((p) => p.type === 'fraction')?.value.length ?? 0
  const counting = new Intl.NumberFormat(locale, { ...slide.format, minimumFractionDigits: digits, maximumFractionDigits: digits })
  return counting.format(slide.value * Math.max(0, progress))
}

/** "1. Stranger Things (2 sessions)", one line per item. */
export const rankingLines = (slide: RankingSlide) =>
  slide.items.map(({ label, count }, i) => `${i + 1}. ${label} (${count} ${slide.unit})`)
