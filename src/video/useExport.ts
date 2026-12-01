import { useState } from 'react'
import { errorMessage } from '../ui/errorMessage'
import { downloadBlob } from './download'
import { exportMp4, type ExportOptions } from './encode'

/** Encodes the video, reports progress (null when idle) and downloads the result as `filename`. */
export function useExport(setError: (message: string) => void) {
  const [progress, setProgress] = useState<number | null>(null)

  async function start(options: Omit<ExportOptions, 'onProgress'>, filename: string) {
    setError('')
    setProgress(0)
    try {
      downloadBlob(await exportMp4({ ...options, onProgress: setProgress }), filename)
    } catch (e) {
      setError(`Export failed: ${errorMessage(e)}`)
    }
    setProgress(null)
  }

  return { progress, start }
}
