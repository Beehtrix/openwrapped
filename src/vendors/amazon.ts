import type { Vendor } from '../domain'
import { csv, num } from '../ingest/csv'
import { busiestMonth, list, top } from '../ingest/stats'

export const amazon: Vendor = {
  name: 'Amazon',
  files: /Retail\.OrderHistory\.\d+\.csv$/,
  how: 'amazon.com/hz/privacy-central/data-requests → Request your data → "Your Orders". Drop the "Your Orders" ZIP.',
  wrap(files, year) {
    const rows = Object.values(files)
      .flatMap(csv)
      .filter((r) => !/cancel/i.test(r['Order Status'] ?? ''))
      .map((r) => Object.assign({}, r, { at: new Date(r['Order Date'] ?? '') }))
      .filter((r) => r.at.getFullYear() === year)
    if (!rows.length) return []

    // shortcut: assumes one currency per export; mixed-marketplace accounts get summed as the first row's currency.
    const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: rows[0]?.Currency || 'USD' })
    const orders = new Set(rows.map((r) => r['Order ID'])).size
    const items = rows.reduce((s, r) => s + (num(r.Quantity) || 1), 0)
    const products = top(rows.map((r) => r['Product Name'] ?? ''))
    return [
      { title: 'Orders placed', value: orders.toLocaleString(), detail: `${items.toLocaleString()} items` },
      { title: 'Total spent', value: money.format(rows.reduce((s, r) => s + num(r['Total Owed']), 0)) },
      { title: 'Most ordered', value: products[0]?.[0] ?? '', detail: list(products, 'orders') },
      { title: 'Busiest month', value: busiestMonth(rows.map((r) => r.at)) },
    ]
  },
}
