export type Slide = { title: string; value: string; detail?: string }

export type Vendor = {
  name: string
  /** Paths inside the export this vendor reads. Also how a dropped export is recognized. */
  files: RegExp
  how: string
  /** May throw on a malformed export; callers show the message to the user. */
  wrap: (files: Record<string, string>, year: number) => Slide[]
}
