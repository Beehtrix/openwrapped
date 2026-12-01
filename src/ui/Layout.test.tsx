// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { Layout } from './Layout'

afterEach(cleanup)

const hrefs = (scope: HTMLElement) => Object.fromEntries(within(scope).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')]))

test('the header links home, to the export steps, the FAQ and the privacy page', () => {
  render(<Layout><main /></Layout>)
  expect(hrefs(screen.getByRole('banner'))).toEqual({
    OpenWrapped: './',
    'Get your data': './#how',
    FAQ: 'faq.html',
    Privacy: 'privacy.html',
  })
})

test('the footer links to the FAQ and the privacy page', () => {
  render(<Layout><main /></Layout>)
  expect(hrefs(screen.getByRole('contentinfo'))).toMatchObject({ FAQ: 'faq.html', Privacy: 'privacy.html' })
})
