import type { ReactNode } from 'react'
import {
  MAX_AMOUNT,
  MAX_YEAR,
  MIN_AMOUNT,
  MIN_YEAR,
  SERIES,
  type Denomination,
  type ScaleMode,
  type SeriesKey,
  type VisibleSeries,
} from '../data/rates'

export type ControlsProps = {
  amount: number
  startYear: number
  endYear: number
  visible: VisibleSeries
  scale: ScaleMode
  denomination: Denomination
  onAmountChange: (n: number) => void
  onStartYearChange: (y: number) => void
  onEndYearChange: (y: number) => void
  onVisibleChange: (v: VisibleSeries) => void
  onScaleChange: (s: ScaleMode) => void
  onDenominationChange: (d: Denomination) => void
}

const yearOptions = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, i) => MIN_YEAR + i,
)

function clampAmount(n: number): number {
  if (!Number.isFinite(n)) return MIN_AMOUNT
  return Math.min(MAX_AMOUNT, Math.max(MIN_AMOUNT, Math.round(n)))
}

function SegmentedButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 font-mono text-xs tracking-[0.15em] uppercase transition-colors ${
        active
          ? 'bg-theme text-accent border border-accent'
          : 'bg-theme text-muted border border-theme hover:text-theme'
      }`}
    >
      {children}
    </button>
  )
}

export function Controls({
  amount,
  startYear,
  endYear,
  visible,
  scale,
  denomination,
  onAmountChange,
  onStartYearChange,
  onEndYearChange,
  onVisibleChange,
  onScaleChange,
  onDenominationChange,
}: ControlsProps) {
  const visibleCount = SERIES.reduce(
    (count, s) => count + Number(visible[s.key]),
    0,
  )

  function toggleSeries(key: SeriesKey) {
    if (visible[key] && visibleCount <= 1) return
    onVisibleChange({ ...visible, [key]: !visible[key] })
  }

  function handleStartYear(y: number) {
    if (y > endYear) {
      onStartYearChange(endYear)
      onEndYearChange(y)
    } else {
      onStartYearChange(y)
    }
  }

  function handleEndYear(y: number) {
    if (y < startYear) {
      onEndYearChange(startYear)
      onStartYearChange(y)
    } else {
      onEndYearChange(y)
    }
  }

  return (
    <section className="panel bg-surface-journal p-5 sm:p-6 mb-8 space-y-6">
      <p className="bracket-label">[01] Controls</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <label className="block space-y-2">
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
            Starting amount
          </span>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={MIN_AMOUNT}
              max={MAX_AMOUNT}
              step={1000}
              value={amount}
              onChange={(e) => onAmountChange(Number(e.target.value))}
              className="flex-1"
            />
            <div className="relative w-36">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted"
              >
                $
              </span>
              <input
                type="number"
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
                step={1000}
                value={amount}
                onChange={(e) => onAmountChange(Number(e.target.value))}
                onBlur={(e) =>
                  onAmountChange(clampAmount(Number(e.target.value)))
                }
                className="w-full py-2 pl-7 pr-3"
                aria-label="Starting amount in dollars"
              />
            </div>
          </div>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-2">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
              Start year
            </span>
            <select
              value={startYear}
              onChange={(e) => handleStartYear(Number(e.target.value))}
              className="w-full px-3 py-2"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-2">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
              End year
            </span>
            <select
              value={endYear}
              onChange={(e) => handleEndYear(Number(e.target.value))}
              className="w-full px-3 py-2"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="space-y-3">
        <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
          Series
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {SERIES.map((s) => (
            <label
              key={s.key}
              className={`inline-flex items-center gap-2 font-mono text-xs tracking-[0.1em] cursor-pointer transition-colors ${
                visible[s.key] ? s.colorClass : 'text-muted'
              }`}
            >
              <input
                type="checkbox"
                checked={visible[s.key]}
                onChange={() => toggleSeries(s.key)}
              />
              {s.shortLabel}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="space-y-2">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
            Denomination
          </p>
          <div className="inline-flex gap-1">
            <SegmentedButton
              active={denomination === 'usd'}
              onClick={() => onDenominationChange('usd')}
            >
              [USD]
            </SegmentedButton>
            <SegmentedButton
              active={denomination === 'btc'}
              onClick={() => onDenominationChange('btc')}
            >
              [BTC]
            </SegmentedButton>
          </div>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-muted">
            Scale
          </p>
          <div className="inline-flex gap-1">
            <SegmentedButton
              active={scale === 'linear'}
              onClick={() => onScaleChange('linear')}
            >
              [linear]
            </SegmentedButton>
            <SegmentedButton
              active={scale === 'log'}
              onClick={() => onScaleChange('log')}
            >
              [log]
            </SegmentedButton>
          </div>
        </div>
      </div>
    </section>
  )
}
