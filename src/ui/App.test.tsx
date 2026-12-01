// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { strToU8, zipSync } from 'fflate'
import { afterEach, expect, test } from 'vitest'
import { netflixCsv } from '../vendors/fixtures'
import App from './App'

afterEach(cleanup)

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

test('a malformed Amazon currency shows an error on that wrap and keeps the page', async () => {
  render(<App />)
  const orders = `Order ID,Order Date,Currency,Total Owed,Quantity,Order Status,Product Name
111,2026-02-01T10:00:00Z,$,10.50,1,Closed,Socks
`
  fireEvent.change(screen.getByLabelText(/drop export zips/i), {
    target: { files: [new File([orders], 'Retail.OrderHistory.1.csv'), new File([netflixCsv], 'ViewingActivity.csv')] },
  })

  const amazon = (await screen.findByRole('heading', { level: 2, name: 'Amazon 2026' })).closest('section')!
  expect(within(amazon).getByRole('alert').textContent).toMatch(/^Couldn't parse this export: .*\$/)
  expect(screen.getByRole('heading', { level: 2, name: 'Netflix 2026' })).toBeTruthy()
})

test('dropping files onto the drop zone reads them like picking them', async () => {
  render(<App />)
  const dropZone = screen.getByLabelText(/drop export zips/i).closest('label')!
  fireEvent.drop(dropZone, { dataTransfer: { files: [new File([netflixCsv], 'ViewingActivity.csv')] } })
  expect(await screen.findByRole('heading', { level: 2, name: 'Netflix 2026' })).toBeTruthy()
})

test('a file with no supported export says so', async () => {
  render(<App />)
  fireEvent.change(screen.getByLabelText(/drop export zips/i), { target: { files: [new File(['hello'], 'notes.txt')] } })
  expect((await screen.findByRole('alert')).textContent).toMatch(/^Didn't find a supported export/)
})

test('a corrupt ZIP says the file could not be read', async () => {
  render(<App />)
  fireEvent.change(screen.getByLabelText(/drop export zips/i), { target: { files: [new File(['not a zip'], 'export.zip')] } })
  expect((await screen.findByRole('alert')).textContent).toMatch(/^Couldn't read that file: /)
})
