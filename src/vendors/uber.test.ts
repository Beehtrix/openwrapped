// Synthetic fixture written from memory of trips_data.csv; columns unverified. Replace with a real anonymized sample.
import { expect, test } from 'vitest'
import { uber } from './uber'

const trips = `City,Product Type,Trip or Order Status,Request Time,Begin Trip Time,Begin Trip Lat,Begin Trip Lng,Begin Trip Address,Dropoff Time,Dropoff Lat,Dropoff Lng,Dropoff Address,Distance (miles),Fare Amount,Fare Currency
San Francisco,UberX,COMPLETED,2026-03-01 02:00:00 +0000 UTC,2026-03-01 02:05:00 +0000 UTC,0,0,A,2026-03-01 02:20:00 +0000 UTC,0,0,B,4.6,20.00,USD
San Francisco,UberX,COMPLETED,2026-04-01 18:00:00 +0000 UTC,2026-04-01 18:05:00 +0000 UTC,0,0,A,2026-04-01 18:20:00 +0000 UTC,0,0,B,3.0,15.00,USD
Oakland,Comfort,COMPLETED,2026-05-01 18:00:00 +0000 UTC,2026-05-01 18:05:00 +0000 UTC,0,0,A,2026-05-01 18:20:00 +0000 UTC,0,0,B,2.5,12.50,USD
San Francisco,UberX,CANCELED,2026-05-02 18:00:00 +0000 UTC,,0,0,A,,0,0,B,0,5.00,USD
San Francisco,UberEATS Marketplace,COMPLETED,2026-06-01 19:00:00 +0000 UTC,2026-06-01 19:00:00 +0000 UTC,0,0,A,2026-06-01 19:40:00 +0000 UTC,0,0,B,0,32.00,USD
San Francisco,UberX,COMPLETED,2025-06-01 19:00:00 +0000 UTC,2025-06-01 19:00:00 +0000 UTC,0,0,A,2025-06-01 19:40:00 +0000 UTC,0,0,B,9,40.00,USD
`

test('uber', () => {
  const s = uber.wrap({ 'Uber Data/Rider/trips_data.csv': trips }, 2026)
  const get = (t: string) => s.find((x) => x.title === t)
  expect(get('Rides taken')?.value).toBe('3')
  expect(get('Rides taken')?.detail).toContain('47.50')
  expect(get('Miles traveled')?.value).toBe('10')
  expect(get('Top cities')?.value).toBe('San Francisco')
  expect(get('Late-night rides')?.value).toBe('1')
  expect(get('Uber Eats orders')?.value).toBe('1')
  expect(get('Uber Eats orders')?.detail).toContain('32.00')
  expect(uber.wrap({ 'trips_data.csv': trips }, 2020)).toEqual([])
})
