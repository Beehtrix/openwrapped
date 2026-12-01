import type { Slide, Vendor } from '../domain'
import { csv, currencyCode, num } from '../ingest/csv'
import { lateNight, ranking } from '../ingest/stats'

// "2026-03-01 01:30:00" is the rider's local wall-clock time with no zone. "T" without "Z" makes Date read it as local, so late-night is the hour the rider saw.
const parseLocal = (s = '') => new Date(s.replace(' ', 'T'))

export const uber: Vendor = {
  name: 'Uber',
  filePattern: /rider_lifetime_trips[^/]*\.csv$/,
  how: 'Uber app → Account → Privacy → Download your data (or myprivacy.uber.com). Drop the ZIP, or just Rider/rider_lifetime_trips-0.csv.',
  wrap(files, year) {
    const rides = Object.values(files)
      .flatMap(csv)
      // The trips file also lists Eats deliveries (flow "UberEats"); those are not rides.
      .filter((r) => r.status === 'completed' && !/eats/i.test(`${r.flow} ${r.product_type_name}`))
      .map((r) => Object.assign({}, r, { at: parseLocal(r.begintrip_timestamp_local || r.request_timestamp_local) }))
      .filter((r) => r.at.getFullYear() === year)
    if (!rides.length) return []

    // shortcut: assumes one currency per year; mixed-currency rides get summed as the first ride's currency.
    const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode(rides[0]?.currency_code) })
    // The export has no total-paid column, so the slide reports fares (tips and promotions are separate columns).
    const fares = rides.reduce((s, r) => s + num(r.original_fare_local || r.client_upfront_fare_local), 0)
    const cities = ranking('Top cities', rides.flatMap((r) => r.city_name || []), 'rides')
    const miles = rides.reduce((s, r) => s + num(r.trip_distance_miles), 0)
    const rideSlides: Slide[] = [
      { kind: 'stat', title: 'Rides taken', value: rides.length, detail: `${money.format(fares)} in fares` },
      { kind: 'stat', title: 'Miles traveled', value: Math.round(miles) },
      ...(cities.items.length ? [cities] : []),
      { kind: 'stat', title: 'Late-night rides', value: lateNight(rides.map((r) => r.at)), detail: 'Started between midnight and 4am' },
    ]
    return rideSlides
  },
}
