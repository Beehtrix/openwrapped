// Fixtures are synthetic, written from memory of each export format. Replace with real anonymized samples.
import { strToU8, zipSync } from 'fflate'
import { expect, test } from 'vitest'
import type { Slide } from '../domain'
import { formatStat } from '../format'
import { load } from '../ingest/load'
import { vendors } from '.'
import { amazon } from './amazon'
import { netflixCsv } from './fixtures'
import { netflix } from './netflix'
import { youtube } from './youtube'

const headline = (slides: Slide[], title: string) => {
  const s = slides.find((x) => x.title === title)
  return s?.kind === 'stat' ? formatStat(s) : s?.items[0]?.label
}

test('netflix', () => {
  const s = netflix.wrap({ 'ViewingActivity.csv': netflixCsv }, 2026)
  expect(headline(s, 'Hours watched')).toBe('2')
  expect(headline(s, 'Top shows')).toBe('Stranger Things')
  expect(headline(s, 'Late-night sessions')).toBe('1')
  expect(headline(s, 'Favorite device')).toBe('Apple TV')
  expect(netflix.wrap({ 'ViewingActivity.csv': netflixCsv }, 2020)).toEqual([])
})

test('youtube', () => {
  const json = JSON.stringify([
    { header: 'YouTube', title: 'Watched A', time: '2026-05-01T01:00:00.000Z', subtitles: [{ name: 'Chan A' }] },
    { header: 'YouTube', title: 'Watched B', time: '2026-06-01T15:00:00.000Z', subtitles: [{ name: 'Chan A' }] },
    { header: 'YouTube', title: 'Watched C', time: '2026-06-02T15:00:00.000Z', subtitles: [{ name: 'Chan B' }] },
    { header: 'YouTube', title: 'Watched https://youtu.be/x', time: '2026-06-03T15:00:00.000Z' },
    { header: 'YouTube', title: 'Watched Ad', time: '2026-06-03T15:00:00.000Z', details: [{ name: 'From Google Ads' }] },
    { header: 'YouTube', title: 'Watched Old', time: '2025-06-03T15:00:00.000Z', subtitles: [{ name: 'Chan B' }] },
  ])
  const s = youtube.wrap({ 'watch-history.json': json }, 2026)
  expect(headline(s, 'Videos watched')).toBe('4')
  expect(headline(s, 'Top channels')).toBe('Chan A')
  expect(headline(s, 'Late-night videos')).toBe('1')
  expect(headline(s, 'Busiest month')).toBe('June')
})

test('youtube rejects a history file that is not a list', () => {
  expect(() => youtube.wrap({ 'watch-history.json': '{"oops": true}' }, 2026)).toThrow(/watch-history\.json/)
})

test('amazon', () => {
  const orders = `Order ID,Order Date,Currency,Total Owed,Quantity,Order Status,Product Name
111,2026-02-01T10:00:00Z,USD,10.50,2,Closed,"Coffee, Whole Bean"
111,2026-02-01T10:00:00Z,USD,5.00,1,Closed,Socks
222,2026-02-10T10:00:00Z,USD,10.50,1,Closed,"Coffee, Whole Bean"
333,2026-03-01T10:00:00Z,USD,99.00,1,Cancelled,TV
444,2025-03-01T10:00:00Z,USD,50.00,1,Closed,Old Thing
`
  const s = amazon.wrap({ 'Retail.OrderHistory.1.csv': orders }, 2026)
  expect(headline(s, 'Orders placed')).toBe('2')
  expect(headline(s, 'Total spent')).toContain('26.00')
  expect(headline(s, 'Most ordered')).toBe('Coffee, Whole Bean')
  expect(headline(s, 'Busiest month')).toBe('February')
})

test('amazon rejects a malformed currency code inside wrap', () => {
  const orders = `Order ID,Order Date,Currency,Total Owed,Quantity,Order Status,Product Name
111,2026-02-01T10:00:00Z,$,10.50,1,Closed,Socks
`
  expect(() => amazon.wrap({ 'Retail.OrderHistory.1.csv': orders }, 2026)).toThrow(/\$/)
})

test('youtube ranks only channels whose name is text', () => {
  const json = JSON.stringify([
    { title: 'Watched A', time: '2026-05-01T15:00:00.000Z', subtitles: [{ name: { odd: true } }] },
    { title: 'Watched B', time: '2026-05-02T15:00:00.000Z', subtitles: [{ name: { odd: true } }] },
    { title: 'Watched C', time: '2026-05-03T15:00:00.000Z', subtitles: [{ name: 'Chan A' }] },
  ])
  expect(headline(youtube.wrap({ 'watch-history.json': json }, 2026), 'Top channels')).toBe('Chan A')
})

test('load picks vendor files out of a zip and accepts loose files', async () => {
  const zip = zipSync({
    'netflix-report/CONTENT_INTERACTION/ViewingActivity.csv': strToU8(netflixCsv),
    'netflix-report/README.txt': strToU8('ignore me'),
  })
  const loaded = await load([new File([zip], 'netflix.zip'), new File(['[]'], 'watch-history.json')], vendors)
  expect(loaded.map((l) => [l.vendor.name, Object.keys(l.files)])).toEqual([
    ['Netflix', ['netflix-report/CONTENT_INTERACTION/ViewingActivity.csv']],
    ['YouTube', ['watch-history.json']],
  ])
  expect(await load([new File(['x'], 'random.txt')], vendors)).toEqual([])
})

test('load only matches the vendors it is given', async () => {
  const loaded = await load([new File([netflixCsv], 'ViewingActivity.csv'), new File(['[]'], 'watch-history.json')], [youtube])
  expect(loaded.map((l) => l.vendor.name)).toEqual(['YouTube'])
})
