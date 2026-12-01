// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { strToU8, zipSync } from 'fflate'
import { expect, test } from 'vitest'
import App from './App'
import { netflixCsv } from '../vendors/fixtures'

test('dropping a Netflix export shows its wrap', async () => {
  render(<App />)
  const zip = zipSync({ 'netflix-report/CONTENT_INTERACTION/ViewingActivity.csv': strToU8(netflixCsv) })
  fireEvent.change(screen.getByLabelText(/drop export zips/i), { target: { files: [new File([zip], 'netflix.zip')] } })

  const heading = await screen.findByRole('heading', { level: 2, name: 'Netflix 2026' })
  const section = heading.closest('section')!
  const slides = within(section)
    .getAllByRole('article')
    .map((a) => [
      within(a).getByRole('heading').textContent,
      a.querySelector('.value')?.textContent,
      a.querySelector('.detail')?.textContent,
    ])
  expect(slides).toEqual([
    ['Hours watched', '2', '3 viewing sessions'],
    ['Top shows', 'Stranger Things', '1. Stranger Things (2 sessions)\n2. The Bear (1 sessions)'],
    ['Late-night sessions', '1', 'Started between midnight and 4am'],
    ['Favorite device', 'Apple TV', undefined],
  ])
})
