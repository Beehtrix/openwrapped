import { expect, test } from 'vitest'

import type { Slide } from '../domain'
import { type Activity, githubSlides, parseHandle } from './github'

test('a plain handle is accepted as typed', () => {
  expect(parseHandle('octocat')).toBe('octocat')
  expect(parseHandle('Mona-Lisa-1')).toBe('Mona-Lisa-1')
})

test('one leading @ and surrounding spaces are dropped', () => {
  expect(parseHandle('  @octocat ')).toBe('octocat')
})

test('a 39-character handle is accepted and a 40-character one is not', () => {
  expect(parseHandle('a'.repeat(39))).toBe('a'.repeat(39))
  expect(parseHandle('a'.repeat(40))).toBeUndefined()
})

test.each([
  '',
  '   ',
  '@',
  '@@octocat',
  '-a',
  'a-',
  'a--b',
  'octo cat',
  'octo/cat',
  'octo_cat',
  '../users',
])('%j is not a GitHub handle', (raw) => {
  expect(parseHandle(raw)).toBeUndefined()
})

const at = (iso: string) => new Date(iso)

const activity = (overrides: Partial<Activity> = {}): Activity => ({
  commits: 5,
  sample: [
    { at: at('2026-03-02T01:30:00'), repo: 'octo/site' },
    { at: at('2026-03-03T10:00:00'), repo: 'octo/site' },
    { at: at('2026-03-04T10:00:00'), repo: 'octo/site' },
    { at: at('2026-03-04T11:00:00'), repo: 'octo/cli' },
    { at: at('2026-03-04T12:00:00'), repo: 'octo/site' },
  ],
  pulls: 7,
  issues: 2,
  ...overrides,
})

const summary = (slides: Slide[]) =>
  slides.map((s) =>
    s.kind === 'stat'
      ? [s.title, s.value, s.detail]
      : [s.title, s.items.map((i) => `${i.label} ${i.count} ${s.unit}`)],
  )

test('a year of activity gives commits, pull requests, top repos, late-night and fun-fact slides', () => {
  expect(summary(githubSlides(activity()))).toEqual([
    ['Commits', 5, 'across 2 repos'],
    ['Pull requests', 7, 'and 2 issues opened'],
    ['Top repos', ['octo/site 4 commits', 'octo/cli 1 commits']],
    ['Late-night commits', 1, 'Made between midnight and 4am'],
    ['Busiest day', 'Wednesday, March 4', '3 commits'],
    ['Longest streak', '3 days', 'of commits in a row'],
  ])
})

test('with more commits than the sample holds, the sampled slides say how many they cover', () => {
  const slides = githubSlides(activity({ commits: 1234 }))
  expect(summary(slides)).toEqual([
    ['Commits', 1234, 'across at least 2 repos'],
    ['Pull requests', 7, 'and 2 issues opened'],
    ['Top repos', ['octo/site 4 of your latest 5 commits', 'octo/cli 1 of your latest 5 commits']],
    ['Late-night commits', 1, 'Made between midnight and 4am, in your latest 5 commits'],
    ['Busiest day', 'Wednesday, March 4', '3 commits, in your latest 5 commits'],
    ['Longest streak', '3 days', 'of commits in a row, in your latest 5 commits'],
  ])
})

test('pull requests and issues without commits give only the pull request slide', () => {
  expect(summary(githubSlides(activity({ commits: 0, sample: [] })))).toEqual([
    ['Pull requests', 7, 'and 2 issues opened'],
  ])
})

test('commits without pull requests or issues give no pull request slide', () => {
  const titles = githubSlides(activity({ pulls: 0, issues: 0 })).map((s) => s.title)
  expect(titles).not.toContain('Pull requests')
  expect(titles).toContain('Commits')
})

test('a year with no commits, pull requests or issues gives no slides', () => {
  expect(githubSlides({ commits: 0, sample: [], pulls: 0, issues: 0 })).toEqual([])
})
