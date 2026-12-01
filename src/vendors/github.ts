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

const api = 'https://api.github.com'
const perPage = 100
const maxPages = 5

const unreadable = () => new Error("GitHub sent an answer this page can't read.")
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

function totalCount(body: unknown) {
  if (isRecord(body) && typeof body.total_count === 'number') return body.total_count
  throw unreadable()
}

// "2026-03-02T01:30:00.000-08:00": the wall-clock part without "Z" reads as local time, so late-night is the hour the committer saw.
function commitOf(item: unknown): Activity['sample'][number] {
  const author = isRecord(item) && isRecord(item.commit) ? item.commit.author : undefined
  const date = isRecord(author) && typeof author.date === 'string' ? author.date : ''
  const wallClock = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d/.exec(date)?.[0]
  const repo = isRecord(item) && isRecord(item.repository) ? item.repository.full_name : undefined
  if (!wallClock || typeof repo !== 'string') throw unreadable()
  return { at: new Date(wallClock), repo }
}

function commitPage(body: unknown) {
  const items = isRecord(body) && Array.isArray(body.items) ? body.items : undefined
  if (!items) throw unreadable()
  return { total: totalCount(body), commits: items.map(commitOf) }
}

type Get = (url: string, init: RequestInit) => Promise<Response>

/** Asks GitHub's public API about one handle's year: at most 8 requests, 7 of them searches. */
export async function fetchGithub(handle: Handle, year: number, get: Get): Promise<Slide[]> {
  const json = async (path: string): Promise<unknown> => {
    let res: Response
    try {
      res = await get(`${api}${path}`, { headers: { Accept: 'application/vnd.github+json' } })
    } catch {
      throw new Error("Couldn't reach GitHub.")
    }
    if (res.status === 404) throw new Error(`No GitHub user named ${handle}.`)
    if (res.status === 403 || res.status === 429)
      throw new Error("GitHub's limit for signed-out lookups was hit. Try again in a minute.")
    if (!res.ok) throw new Error(`GitHub answered ${res.status}.`)
    return res.json()
  }

  const user = await json(`/users/${encodeURIComponent(handle)}`)
  const login = parseHandle(isRecord(user) && typeof user.login === 'string' ? user.login : '')
  if (!login) throw unreadable()
  const author = `author:${encodeURIComponent(login)}`
  const range = `${year}-01-01..${year}-12-31`

  async function commits() {
    const sample: Activity['sample'] = []
    let total = 0
    for (let page = 1; page <= maxPages; page++) {
      const found = commitPage(
        await json(
          `/search/commits?q=${author}+author-date:${range}&sort=author-date&per_page=${perPage}&page=${page}`,
        ),
      )
      total = found.total
      sample.push(...found.commits)
      if (found.commits.length < perPage || sample.length >= total) break
    }
    return { total, sample }
  }
  const opened = async (type: 'pr' | 'issue') =>
    totalCount(await json(`/search/issues?q=${author}+type:${type}+created:${range}&per_page=1`))

  const [{ total, sample }, pulls, issues] = await Promise.all([
    commits(),
    opened('pr'),
    opened('issue'),
  ])
  return githubSlides({ commits: total, sample, pulls, issues })
}
