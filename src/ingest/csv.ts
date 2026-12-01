import Papa from 'papaparse'

export const csv = (text: string) =>
  Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }).data

export const num = (s?: string) => parseFloat((s ?? '').replace(/[^\d.-]/g, '')) || 0
