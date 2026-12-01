import type { Vendor } from '../domain'

export function ExportGuide({ vendors }: { vendors: Vendor[] }) {
  return (
    <section id="how">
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
