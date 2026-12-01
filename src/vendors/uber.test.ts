import { expect, test } from 'vitest'
import type { Slide } from '../domain'
import { headline, uberEatsCsv, uberTrips, uberTripsCsv } from './fixtures'
import { uber } from './uber'

const detail = (s: Slide[], t: string) => {
  const x = s.find((slide) => slide.title === t)
  return x?.kind === 'stat' ? x.detail : undefined
}

test('uber counts completed rides in the year from the lifetime trips file', () => {
  const s = uber.wrap({ 'Uber Data/Rider/rider_lifetime_trips-0.csv': uberTripsCsv }, 2026)
  expect(s.map((slide) => slide.title)).toEqual(['Rides taken', 'Miles traveled', 'Top cities', 'Late-night rides'])
  expect(headline(s, 'Rides taken')).toBe('3')
  expect(detail(s, 'Rides taken')).toContain('47.50')
  expect(headline(s, 'Miles traveled')).toBe('10')
  expect(headline(s, 'Top cities')).toBe('San Francisco')
  expect(headline(s, 'Late-night rides')).toBe('1')
})

test('uber counts completed Eats orders once each from the order details file', () => {
  const s = uber.wrap({ 'Uber Data/Eats/eats_order_details-0.csv': uberEatsCsv }, 2026)
  expect(s.map((slide) => slide.title)).toEqual(['Uber Eats orders'])
  expect(headline(s, 'Uber Eats orders')).toBe('2')
  expect(detail(s, 'Uber Eats orders')).toContain('45.50')
})

test('uber shows rides and Eats orders when given both files', () => {
  const s = uber.wrap({ 'rider_lifetime_trips-0.csv': uberTripsCsv, 'eats_order_details-0.csv': uberEatsCsv }, 2026)
  expect(s.map((slide) => slide.title)).toEqual(['Rides taken', 'Miles traveled', 'Top cities', 'Late-night rides', 'Uber Eats orders'])
  expect(headline(s, 'Rides taken')).toBe('3')
  expect(headline(s, 'Uber Eats orders')).toBe('2')
})

test('uber returns no slides for a year without rides', () => {
  expect(uber.wrap({ 'rider_lifetime_trips-0.csv': uberTripsCsv }, 2020)).toEqual([])
})

test('uber rejects a malformed currency code inside wrap', () => {
  const bad = uberTrips([{ status: 'completed', begintrip_timestamp_local: '2026-03-01 02:05:00', original_fare_local: '20.00', currency_code: '$' }])
  expect(() => uber.wrap({ 'rider_lifetime_trips-0.csv': bad }, 2026)).toThrow(/\$/)
})

test('uber keeps a city name that contains a comma', () => {
  const trips = uberTrips([{ city_name: 'Washington, DC', status: 'completed', begintrip_timestamp_local: '2026-03-01 12:00:00', currency_code: 'USD' }])
  expect(headline(uber.wrap({ 'rider_lifetime_trips-0.csv': trips }, 2026), 'Top cities')).toBe('Washington, DC')
})
