import Papa from 'papaparse'

export const csv = (text: string) =>
  Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true }).data

export const num = (s?: string) => parseFloat((s ?? '').replace(/[^\d.-]/g, '')) || 0

// Intl only accepts three-letter codes; checking here makes a bad cell fail inside wrap, not when a slide renders.
export function currencyCode(s?: string) {
  const code = s || 'USD'
  if (!/^[A-Za-z]{3}$/.test(code)) throw new Error(`"${code}" isn't a currency code.`)
  return code
}
