import type { Slide, StatSlide } from '../domain'
import { funFacts, lateNight, ranking } from '../ingest/stats'

// Only parseHandle makes one, so no unchecked text reaches a GitHub URL.
export type Handle = string & { readonly brand: 'GithubHandle' }

// GitHub's rules: 1–39 letters, digits or single hyphens, not starting or ending with a hyphen.
const handlePattern = /^[a-z\d](?:-?[a-z\d]){0,38}$/i

export function parseHandle(raw: string): Handle | undefined {
  const handle = raw.trim().replace(/^@/, '')
  return handle.length <= 39 && handlePattern.test(handle) ? (handle as Handle) : undefined
}

export type Activity = {
  /** Commits authored in the year, from the search's total_count. */
  commits: number
  /** The latest commits, up to 500: when each was authored (committer's clock) and in which repo. */
  sample: { at: Date; repo: string }[]
  pulls: number
  issues: number
}

export function githubSlides({ commits, sample, pulls, issues }: Activity): Slide[] {
  const dates = sample.map((c) => c.at)
  // shortcut: each search page is a request against a limit of 10 a minute, so repos and timing come from the latest 500 commits; add pages or a token if heavy users want exact figures.
  const partial = sample.length < commits
  const note = partial ? `, in your latest ${sample.length} commits` : ''
  const repos = sample.map((c) => c.repo)
  const counted: Slide[] = commits
    ? [
        {
          kind: 'stat',
          title: 'Commits',
          value: commits,
          detail: `across ${partial ? 'at least ' : ''}${new Set(repos).size} repos`,
          lead: 'How much did you ship?',
        },
      ]
    : []
  const opened: Slide[] =
    pulls || issues
      ? [
          {
            kind: 'stat',
            title: 'Pull requests',
            value: pulls,
            detail: `and ${issues} issues opened`,
            lead: 'How many pull requests did you open?',
          },
        ]
      : []
  const sampled: Slide[] = sample.length
    ? [
        {
          ...ranking(
            'Top repos',
            repos,
            partial ? `of your latest ${sample.length} commits` : 'commits',
          ),
          lead: 'Where did you commit the most?',
        },
        {
          kind: 'stat',
          title: 'Late-night commits',
          value: lateNight(dates),
          detail: `Made between midnight and 4am${note}`,
          lead: 'Any commits after midnight?',
          funFact: true,
        },
        ...funFacts(dates, 'commits').map(
          (f): StatSlide => ({ ...f, detail: `${f.detail}${note}` }),
        ),
      ]
    : []
  return [...counted, ...opened, ...sampled]
}
