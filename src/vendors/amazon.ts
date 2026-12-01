import type { Vendor } from '../domain'
import { csv, currencyCode, num } from '../ingest/csv'
import { busiestMonth, ranking } from '../ingest/stats'

export const amazon: Vendor = {
  name: 'Amazon',
  filePattern: /Retail\.OrderHistory\.\d+\.csv$/,
  how: 'amazon.com/hz/privacy-central/data-requests → Request your data → "Your Orders". Drop the "Your Orders" ZIP.',
  wrap(files, year) {
    const rows = Object.values(files)
      .flatMap(csv)
      .filter((r) => !/cancel/i.test(r['Order Status'] ?? ''))
      .map((r) => Object.assign({}, r, { at: new Date(r['Order Date'] ?? '') }))
      .filter((r) => r.at.getFullYear() === year)
    if (!rows.length) return []

    // shortcut: assumes one currency per export; mixed-marketplace accounts get summed as the first row's currency.
    const currency = currencyCode(rows[0]?.Currency)
    const orders = new Set(rows.map((r) => r['Order ID'])).size
    const items = rows.reduce((s, r) => s + (num(r.Quantity) || 1), 0)
    return [
      { kind: 'stat', title: 'Orders placed', value: orders, detail: `${items.toLocaleString()} items` },
      { kind: 'stat', title: 'Total spent', value: rows.reduce((s, r) => s + num(r['Total Owed']), 0), format: { style: 'currency', currency } },
      ranking('Most ordered', rows.map((r) => r['Product Name'] ?? ''), 'orders'),
      { kind: 'stat', title: 'Busiest month', value: busiestMonth(rows.map((r) => r.at)) },
    ]
  },
}
