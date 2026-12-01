import type { Vendor } from '../domain'

/** Per-vendor steps for requesting a data export. */
export function ExportGuide({ vendors }: { vendors: Vendor[] }) {
  return (
    <section>
      <h2>How to get your exports</h2>
      <dl>
        {vendors.map((v) => (
          <div key={v.name}>
            <dt>{v.name}</dt>
            <dd>{v.how}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
