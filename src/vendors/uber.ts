import type { Vendor } from '../domain'
import { csv, num } from '../ingest/csv'
import { lateNight, list, top } from '../ingest/stats'

// Uber writes times like "2026-03-01 02:10:00 +0000 UTC", which Date can't parse as-is.
const parseTime = (s = '') => {
  const m = s.match(/^(\S+) (\S+) ([+-]\d\d)(\d\d)/)
  return new Date(m ? `${m[1]}T${m[2]}${m[3]}:${m[4]}` : s)
}

export const uber: Vendor = {
  name: 'Uber',
  files: /trips_data[^/]*\.csv$/,
  how: 'Uber app → Account → Privacy → Download your data (or myprivacy.uber.com). Drop the ZIP, or just Rider/trips_data.csv.',
  wrap(files, year) {
    const all = Object.values(files)
      .flatMap(csv)
      .filter((r) => r['Trip or Order Status'] === 'COMPLETED')
      .map((r) => Object.assign({}, r, { at: parseTime(r['Begin Trip Time'] || r['Request Time']) }))
      .filter((r) => r.at.getFullYear() === year)
    // Uber Eats orders appear in the same file with an Eats product type.
    const isEats = (r: (typeof all)[number]) => /eats/i.test(r['Product Type'] ?? '')
    const rides = all.filter((r) => !isEats(r))
    const eats = all.filter(isEats)
    if (!all.length) return []

    // shortcut: assumes one currency per export, like Amazon.
    const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: all[0]?.['Fare Currency'] || 'USD' })
    const spent = (rows: typeof all) => money.format(rows.reduce((s, r) => s + num(r['Fare Amount']), 0))
    const cities = top(rides.flatMap((r) => r.City || []))
    const miles = rides.reduce((s, r) => s + num(r['Distance (miles)']), 0)
    return [
      ...(rides.length
        ? [
            { title: 'Rides taken', value: rides.length.toLocaleString(), detail: `${spent(rides)} on rides` },
            { title: 'Miles traveled', value: Math.round(miles).toLocaleString() },
            ...(cities.length ? [{ title: 'Top cities', value: cities[0]?.[0] ?? '', detail: list(cities, 'rides') }] : []),
            { title: 'Late-night rides', value: lateNight(rides.map((r) => r.at)).toLocaleString(), detail: 'Started between midnight and 4am' },
          ]
        : []),
      ...(eats.length ? [{ title: 'Uber Eats orders', value: eats.length.toLocaleString(), detail: `${spent(eats)} on delivery` }] : []),
    ]
  },
}
