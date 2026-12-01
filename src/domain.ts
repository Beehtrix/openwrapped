/** A number (count or money, formatted at render time with `format`) or a name like "February". */
export type StatSlide = { kind: 'stat'; title: string; value: number | string; format?: Intl.NumberFormatOptions; detail?: string }
/** Most frequent first. Shown as the top label with the numbered list below it. */
export type RankingSlide = { kind: 'ranking'; title: string; items: { label: string; count: number }[]; unit: string }
/** Adding a kind: add it here, then the compiler lists the DOM view and canvas renderer it needs. */
export type Slide = StatSlide | RankingSlide

export type Vendor = {
  name: string
  /** Paths inside the export this vendor reads. Also how a dropped export is recognized. */
  files: RegExp
  how: string
  /** May throw on a malformed export; callers show the message to the user. */
  wrap: (files: Record<string, string>, year: number) => Slide[]
}
