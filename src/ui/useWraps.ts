import { useMemo, useState } from 'react'
import type { Slide, Vendor } from '../domain'
import { load, type Loaded } from '../ingest/load'
import { errorMessage } from './errorMessage'

export type Wrap = { name: string; slides: Slide[]; error?: string }

/** Reads dropped exports and wraps each vendor found. One vendor failing to parse doesn't hide the others. */
export function useWraps(vendors: Vendor[], year: number) {
  const [loaded, setLoaded] = useState<Loaded[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function addFiles(files: File[]) {
    setBusy(true)
    setError('')
    try {
      const found = await load(files, vendors)
      if (!found.length) setError("Didn't find a supported export in that file. Check the export steps below.")
      setLoaded(found)
    } catch (e) {
      setError(`Couldn't read that file: ${errorMessage(e)}`)
    }
    setBusy(false)
  }

  const wraps = useMemo(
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

  return { wraps, error, busy, addFiles }
}
