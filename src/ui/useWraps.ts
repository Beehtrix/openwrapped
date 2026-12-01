import { useMemo, useState } from 'react'

import type { Slide, Vendor } from '../domain'
import { errorMessage } from '../errorMessage'
import { type Loaded, load } from '../ingest/load'
import { fetchGithub, type Handle } from '../vendors/github'

export type Wrap = { name: string; slides: Slide[]; error?: string }

export function useWraps(vendors: Vendor[], year: number) {
  const [loaded, setLoaded] = useState<Loaded[]>([])
  // Kept apart from the dropped files, so a drop and a lookup never replace each other.
  const [github, setGithub] = useState<Wrap>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [lookingUp, setLookingUp] = useState(false)

  async function addFiles(files: File[]) {
    setBusy(true)
    setError('')
    try {
      const found = await load(files, vendors)
      if (!found.length)
        setError("Didn't find a supported export in that file. Check the export steps below.")
      setLoaded(found)
    } catch (e) {
      setError(`Couldn't read that file: ${errorMessage(e)}`)
    }
    setBusy(false)
  }

  async function addHandle(handle: Handle) {
    setLookingUp(true)
    setError('')
    try {
      setGithub({ name: 'GitHub', slides: await fetchGithub(handle, year, fetch) })
    } catch (e) {
      setError(errorMessage(e))
    }
    setLookingUp(false)
  }

  const fileWraps = useMemo(
    () =>
      loaded.map(({ vendor, files }): Wrap => {
        try {
          return { name: vendor.name, slides: vendor.wrap(files, year) }
        } catch (e) {
          return { name: vendor.name, slides: [], error: errorMessage(e) }
        }
      }),
    [loaded, year],
  )
  const wraps = useMemo(() => (github ? [...fileWraps, github] : fileWraps), [fileWraps, github])

  return { wraps, error, busy, lookingUp, addFiles, addHandle }
}
