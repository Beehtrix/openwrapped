import { strFromU8, unzipSync } from 'fflate'
import type { Vendor } from './lib'
import { vendors } from './vendors'

export type Loaded = { vendor: Vendor; files: Record<string, string> }

/** Reads dropped ZIPs or loose files and groups the files each vendor needs. Nothing leaves the browser. */
export async function load(dropped: File[]): Promise<Loaded[]> {
  const wanted = (path: string) => vendors.some((v) => v.files.test(path))
  const entries: Record<string, Uint8Array> = {}
  for (const file of dropped) {
    // shortcut: whole ZIP is read into memory; move to streaming unzip in a Worker if multi-GB exports matter.
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (file.name.toLowerCase().endsWith('.zip')) Object.assign(entries, unzipSync(bytes, { filter: (f) => wanted(f.name) }))
    else entries[file.name] = bytes
  }
  return vendors
    .map((vendor) => ({
      vendor,
      files: Object.fromEntries(
        Object.entries(entries)
          .filter(([path]) => vendor.files.test(path))
          .map(([path, data]) => [path, strFromU8(data)]),
      ),
    }))
    .filter((l) => Object.keys(l.files).length)
}
