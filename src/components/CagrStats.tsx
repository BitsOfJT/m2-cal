import type { Denomination, SeriesKey } from '../data/rates'
import { formatCagr } from '../lib/cagr'

export type CagrRow = {
  key: SeriesKey
  label: string
  color: string
  rate: number | null
}

export type CagrStatsProps = {
  rows: CagrRow[]
  startYear: number
  endYear: number
  denomination: Denomination
}

export function CagrStats({
  rows,
  startYear,
  endYear,
  denomination,
}: CagrStatsProps) {
  const periods = endYear - startYear

  if (rows.length === 0) return null

  const cols =
    rows.length >= 5
      ? 'sm:grid-cols-3 lg:grid-cols-6'
      : rows.length === 4
        ? 'sm:grid-cols-2 lg:grid-cols-4'
        : rows.length === 3
          ? 'sm:grid-cols-3'
          : rows.length === 2
            ? 'sm:grid-cols-2'
            : 'sm:grid-cols-1'

  return (
    <section className="panel bg-surface-journal mb-8 p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-5">
        <p className="bracket-label">
          [CAGR]
          {denomination === 'btc' ? ' Priced in BTC' : ' Average annual growth'}
        </p>
        <p className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
          {periods === 0
            ? `${startYear} only — need a multi-year window`
            : `${startYear} → ${endYear} · ${periods} year${periods === 1 ? '' : 's'}`}
        </p>
      </div>
      <div className={`grid grid-cols-1 gap-4 ${cols}`}>
        {rows.map((row, index) => (
          <div
            key={row.key}
            className="border border-theme bg-theme p-4 hover:border-accent transition-colors"
          >
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted mb-2">
              [{String(index + 1).padStart(2, '0')}]
            </p>
            <p className={`text-sm font-medium ${row.color}`}>{row.label}</p>
            <p className="mt-1 font-serif text-2xl tracking-tight tabular-nums text-theme">
              {formatCagr(row.rate)}
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-muted">
              {denomination === 'btc'
                ? 'per year in BTC'
                : 'per year, compounded'}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
