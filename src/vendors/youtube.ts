import type { Vendor } from '../domain'
import { busiestMonth, lateNight, ranking } from '../ingest/stats'

type Watch = { title: string; time: string; subtitles?: { name: string }[]; details?: { name: string }[] }

function parseWatches(path: string, text: string): Watch[] {
  const data: unknown = JSON.parse(text)
  if (!Array.isArray(data)) throw new Error(`${path} isn't a list of watched videos. In Takeout, set the history format to JSON.`)
  // shortcut: checks the list, not each entry; a malformed entry fails later with a less specific error. Add per-entry checks if real exports vary.
  return data as Watch[]
}

export const youtube: Vendor = {
  name: 'YouTube',
  // shortcut: Takeout folder names are localized but this file name isn't; matching by file name only.
  filePattern: /watch-history\.json$/,
  how: 'takeout.google.com → deselect all → YouTube → "Multiple formats": set history to JSON → only include "history".',
  wrap(files, year) {
    const watches = Object.entries(files)
      .flatMap(([path, text]) => parseWatches(path, text))
      .filter((w) => !w.details?.some((d) => d.name === 'From Google Ads'))
      .map((w) => ({ ...w, at: new Date(w.time) }))
      .filter((w) => w.at.getFullYear() === year)
    if (!watches.length) return []

    // Removed/private videos have no channel.
    const channels = ranking(
      'Top channels',
      watches.flatMap((w) => {
        const name: unknown = w.subtitles?.[0]?.name
        return typeof name === 'string' ? [name] : []
      }),
      'videos',
    )
    const dates = watches.map((w) => w.at)
    return [
      { kind: 'stat', title: 'Videos watched', value: watches.length },
      ...(channels.items.length ? [channels] : []),
      { kind: 'stat', title: 'Late-night videos', value: lateNight(dates), detail: 'Watched between midnight and 4am' },
      { kind: 'stat', title: 'Busiest month', value: busiestMonth(dates) },
    ]
  },
}
