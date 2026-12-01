import type { Slide, Vendor } from '../domain'
import { csv, currencyCode, num } from '../ingest/csv'
import { lateNight, ranking } from '../ingest/stats'

// Uber writes times like "2026-03-01 02:10:00 +0000 UTC", which Date can't parse as-is.
const parseTime = (s = '') => {
  const m = s.match(/^(\S+) (\S+) ([+-]\d\d)(\d\d)/)
  return new Date(m ? `${m[1]}T${m[2]}${m[3]}:${m[4]}` : s)
}

export const uber: Vendor = {
  name: 'Uber',
  filePattern: /trips_data[^/]*\.csv$/,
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

    // shortcut: assumes one currency per export; mixed-currency accounts get summed as the first row's currency.
    const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode(all[0]?.['Fare Currency']) })
    const spent = (rows: typeof all) => money.format(rows.reduce((s, r) => s + num(r['Fare Amount']), 0))
    const cities = ranking('Top cities', rides.flatMap((r) => r.City || []), 'rides')
    const miles = rides.reduce((s, r) => s + num(r['Distance (miles)']), 0)
    const rideSlides: Slide[] = rides.length
      ? [
          { kind: 'stat', title: 'Rides taken', value: rides.length, detail: `${spent(rides)} on rides` },
          { kind: 'stat', title: 'Miles traveled', value: Math.round(miles) },
          ...(cities.items.length ? [cities] : []),
          { kind: 'stat', title: 'Late-night rides', value: lateNight(rides.map((r) => r.at)), detail: 'Started between midnight and 4am' },
        ]
      : []
    const eatsSlides: Slide[] = eats.length ? [{ kind: 'stat', title: 'Uber Eats orders', value: eats.length, detail: `${spent(eats)} on delivery` }] : []
    return [...rideSlides, ...eatsSlides]
  },
}
