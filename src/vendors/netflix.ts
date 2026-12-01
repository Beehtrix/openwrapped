import type { Vendor } from '../domain'
import { csv } from '../ingest/csv'
import { lateNight, list, top } from '../ingest/stats'

const seconds = (d = '') => d.split(':').reduce((s, part) => s * 60 + Number(part), 0)

export const netflix: Vendor = {
  name: 'Netflix',
  files: /ViewingActivity\.csv$/,
  how: 'Account → Security & privacy → Download your personal information. Drop the ZIP, or just CONTENT_INTERACTION/ViewingActivity.csv.',
  wrap(files, year) {
    const rows = Object.values(files)
      .flatMap(csv)
      .filter((r) => !r['Supplemental Video Type']) // trailers, previews, recaps
      .map((r) => Object.assign({}, r, { at: new Date((r['Start Time'] ?? '').replace(' ', 'T') + 'Z') })) // Netflix times are UTC
      .filter((r) => r.at.getFullYear() === year)
    if (!rows.length) return []

    const hours = rows.reduce((s, r) => s + seconds(r.Duration), 0) / 3600
    // shortcut: show = text before the first ':', so movies with a colon in the name get cut; fine for a top-5 list.
    const shows = top(rows.map((r) => (r.Title ?? '').split(':')[0]?.trim() ?? ''))
    return [
      { title: 'Hours watched', value: Math.round(hours).toLocaleString(), detail: `${rows.length.toLocaleString()} viewing sessions` },
      { title: 'Top shows', value: shows[0]?.[0] ?? '', detail: list(shows, 'sessions') },
      { title: 'Late-night sessions', value: lateNight(rows.map((r) => r.at)).toLocaleString(), detail: 'Started between midnight and 4am' },
      { title: 'Favorite device', value: top(rows.map((r) => r['Device Type'] ?? ''), 1)[0]?.[0] ?? '' },
    ]
  },
}
