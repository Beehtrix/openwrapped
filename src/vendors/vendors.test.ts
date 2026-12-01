// Fixtures are synthetic, written from memory of each export format. Replace with real anonymized samples.
import { strToU8, zipSync } from 'fflate'
import { expect, test } from 'vitest'
import type { Slide } from '../lib'
import { load } from '../load'
import { amazon } from './amazon'
import { netflix } from './netflix'
import { youtube } from './youtube'

const get = (slides: Slide[], title: string) => slides.find((s) => s.title === title)?.value

const netflixCsv = `Profile Name,Start Time,Duration,Attributes,Title,Supplemental Video Type,Device Type,Bookmark,Latest Bookmark,Country
Sam,2026-03-01 02:10:00,01:00:00,,Stranger Things: Season 4: Chapter One,,Apple TV,01:00:00,01:00:00,US (United States)
Sam,2026-03-02 20:00:00,00:30:00,,Stranger Things: Season 4: Chapter Two,,Apple TV,00:30:00,00:30:00,US (United States)
Sam,2026-03-02 21:00:00,00:30:00,,The Bear: Season 1: System,,iPhone,00:30:00,00:30:00,US (United States)
Sam,2026-03-03 21:00:00,00:01:00,,Trailer Thing,TRAILER,iPhone,00:01:00,00:01:00,US (United States)
Sam,2025-12-31 21:00:00,02:00:00,,Old Show: Season 1: Pilot,,iPhone,02:00:00,02:00:00,US (United States)
`

test('netflix', () => {
  const s = netflix.wrap({ 'ViewingActivity.csv': netflixCsv }, 2026)
  expect(get(s, 'Hours watched')).toBe('2')
  expect(get(s, 'Top shows')).toBe('Stranger Things')
  expect(get(s, 'Late-night sessions')).toBe('1')
  expect(get(s, 'Favorite device')).toBe('Apple TV')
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
  expect(get(s, 'Videos watched')).toBe('4')
  expect(get(s, 'Top channels')).toBe('Chan A')
  expect(get(s, 'Late-night videos')).toBe('1')
  expect(get(s, 'Busiest month')).toBe('June')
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
  expect(get(s, 'Orders placed')).toBe('2')
  expect(get(s, 'Total spent')).toContain('26.00')
  expect(get(s, 'Most ordered')).toBe('Coffee, Whole Bean')
  expect(get(s, 'Busiest month')).toBe('February')
})

test('load picks vendor files out of a zip and accepts loose files', async () => {
  const zip = zipSync({
    'netflix-report/CONTENT_INTERACTION/ViewingActivity.csv': strToU8(netflixCsv),
    'netflix-report/README.txt': strToU8('ignore me'),
  })
  const loaded = await load([new File([zip], 'netflix.zip'), new File(['[]'], 'watch-history.json')])
  expect(loaded.map((l) => [l.vendor.name, Object.keys(l.files)])).toEqual([
    ['Netflix', ['netflix-report/CONTENT_INTERACTION/ViewingActivity.csv']],
    ['YouTube', ['watch-history.json']],
  ])
  expect(await load([new File(['x'], 'random.txt')])).toEqual([])
})
