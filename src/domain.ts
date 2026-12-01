export type StatSlide = { kind: 'stat'; title: string; value: number | string; format?: Intl.NumberFormatOptions; detail?: string }
export type RankingSlide = { kind: 'ranking'; title: string; items: { label: string; count: number }[]; unit: string }
export type Slide = StatSlide | RankingSlide

// Each kind's member of U. Call handlers as map[kind](item) with kind passed separately, so TypeScript pairs them without a cast.
export type ByKind<U extends { kind: string }> = { [K in U['kind']]: Extract<U, { kind: K }> }

export type Vendor = {
  name: string
  /** Paths inside the export this vendor reads. Also how a dropped export is detected. */
  files: RegExp
  how: string
  /**
   * Throws on a malformed export, with a message the page shows the user.
   * Every slide it returns must format and render without throwing, so check file data such as currency codes here.
   */
  wrap: (files: Record<string, string>, year: number) => Slide[]
}
