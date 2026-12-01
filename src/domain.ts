export type StatSlide = { kind: 'stat'; title: string; value: number | string; format?: Intl.NumberFormatOptions; detail?: string }
export type RankingSlide = { kind: 'ranking'; title: string; items: { label: string; count: number }[]; unit: string }
export type Slide = StatSlide | RankingSlide

export type Vendor = {
  name: string
  files: RegExp
  how: string
  wrap: (files: Record<string, string>, year: number) => Slide[]
}
