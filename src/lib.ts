import Papa from 'papaparse'

export type Slide = { title: string; value: string; detail?: string }

export type Vendor = {
  name: string
  /** Paths inside the export this vendor reads. Also how a dropped export is recognized. */
  files: RegExp
  how: string
  wrap: (files: Record<string, string>, year: number) => Slide[]
}

export const csv = (text: string) =>
  Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }).data

export const num = (s?: string) => parseFloat((s ?? '').replace(/[^\d.-]/g, '')) || 0

export function top(items: string[], n = 5): [string, number][] {
  const counts = new Map<string, number>()
  for (const i of items) counts.set(i, (counts.get(i) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, n)
}

export const list = (t: [string, number][], unit: string) =>
  t.map(([k, c], i) => `${i + 1}. ${k} (${c} ${unit})`).join('\n')

export const lateNight = (dates: Date[]) => dates.filter((d) => d.getHours() < 4).length

export const busiestMonth = (dates: Date[]) => top(dates.map((d) => d.toLocaleString('en', { month: 'long' })), 1)[0]?.[0] ?? ''
