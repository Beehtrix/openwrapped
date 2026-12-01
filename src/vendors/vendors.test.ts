// Fixtures are synthetic, written from memory of each export format. Replace with real anonymized samples.
import { strToU8, zipSync } from 'fflate'
import { expect, test } from 'vitest'
import { load } from '../ingest/load'
import { vendors } from '.'
import { headline, netflixCsv } from './fixtures'
import { netflix } from './netflix'
import { uber } from './uber'

test('netflix', () => {
  const s = netflix.wrap({ 'ViewingActivity.csv': netflixCsv }, 2026)
  expect(headline(s, 'Hours watched')).toBe('2')
  expect(headline(s, 'Top shows')).toBe('Stranger Things')
  expect(headline(s, 'Late-night sessions')).toBe('1')
  expect(headline(s, 'Favorite device')).toBe('Apple TV')
  expect(netflix.wrap({ 'ViewingActivity.csv': netflixCsv }, 2020)).toEqual([])
})

test('load picks vendor files out of a zip and accepts loose files', async () => {
  const zip = zipSync({
    'netflix-report/CONTENT_INTERACTION/ViewingActivity.csv': strToU8(netflixCsv),
    'netflix-report/README.txt': strToU8('ignore me'),
  })
  const loaded = await load([new File([zip], 'netflix.zip'), new File(['x'], 'rider_lifetime_trips-0.csv')], vendors)
  expect(loaded.map((l) => [l.vendor.name, Object.keys(l.files)])).toEqual([
    ['Netflix', ['netflix-report/CONTENT_INTERACTION/ViewingActivity.csv']],
    ['Uber', ['rider_lifetime_trips-0.csv']],
  ])
  expect(await load([new File(['x'], 'random.txt')], vendors)).toEqual([])
})

test('load only matches the vendors it is given', async () => {
  const loaded = await load([new File([netflixCsv], 'ViewingActivity.csv'), new File(['x'], 'rider_lifetime_trips-0.csv')], [uber])
  expect(loaded.map((l) => l.vendor.name)).toEqual(['Uber'])
})
