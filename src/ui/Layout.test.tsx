// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Layout } from './Layout'

// The build uses base './' (relative links for sub-path hosting); tests run with '/'.
const base = import.meta.env.BASE_URL

afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
})

const hrefs = (scope: HTMLElement) => Object.fromEntries(within(scope).getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')]))

test('the header links home, to the export steps, the FAQ and the privacy page', () => {
  render(<Layout><main /></Layout>)
  expect(hrefs(screen.getByRole('banner'))).toEqual({
    OpenWrapped: base,
    'Get your data': `${base}#how`,
    FAQ: `${base}faq.html`,
    Privacy: `${base}privacy.html`,
  })
})

test('the footer links to the FAQ and the privacy page', () => {
  render(<Layout><main /></Layout>)
  expect(hrefs(screen.getByRole('contentinfo'))).toMatchObject({ FAQ: `${base}faq.html`, Privacy: `${base}privacy.html` })
})

test('the footer promises no tracking only when nothing is counted', () => {
  vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '00000000-0000-4000-8000-000000000000')
  render(<Layout><main /></Layout>)
  const counted = screen.getByRole('contentinfo').textContent
  expect(counted).toMatch(/no cookies\. Anonymous page counts, no personal data\./)
  expect(counted).not.toMatch(/no (analytics|tracking)/i)

  cleanup()
  vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '')
  render(<Layout><main /></Layout>)
  expect(screen.getByRole('contentinfo').textContent).toMatch(/No accounts, no cookies, no tracking\./)
})
