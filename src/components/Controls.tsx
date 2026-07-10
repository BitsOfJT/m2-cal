import type { ScaleMode, VisibleSeries } from '../data/rates'
import {
  MAX_AMOUNT,
  MAX_YEAR,
  MIN_AMOUNT,
  MIN_YEAR,
} from '../data/rates'

export type ControlsProps = {
  amount: number
  startYear: number
  endYear: number
  visible: VisibleSeries
  scale: ScaleMode
  onAmountChange: (n: number) => void
  onStartYearChange: (y: number) => void
  onEndYearChange: (y: number) => void
  onVisibleChange: (v: VisibleSeries) => void
  onScaleChange: (s: ScaleMode) => void
}

const yearOptions = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, i) => MIN_YEAR + i,
)

function clampAmount(n: number): number {
  if (!Number.isFinite(n)) return MIN_AMOUNT
  return Math.min(MAX_AMOUNT, Math.max(MIN_AMOUNT, Math.round(n)))
}

export function Controls({
  amount,
  startYear,
  endYear,
  visible,
  scale,
  onAmountChange,
  onStartYearChange,
  onEndYearChange,
  onVisibleChange,
  onScaleChange,
}: ControlsProps) {
  const visibleCount =
    Number(visible.cola) + Number(visible.m2) + Number(visible.btc)

  function toggleSeries(key: keyof VisibleSeries) {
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
    <section className="bg-slate-800/50 p-5 rounded-2xl border border-slate-800 mb-8 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-300">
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
              className="flex-1 accent-cyan-400"
            />
            <input
              type="number"
              min={MIN_AMOUNT}
              max={MAX_AMOUNT}
              step={1000}
              value={amount}
              onChange={(e) => onAmountChange(Number(e.target.value))}
              onBlur={(e) => onAmountChange(clampAmount(Number(e.target.value)))}
              className="w-32 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
            />
          </div>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-300">
              Start year
            </span>
            <select
              value={startYear}
              onChange={(e) => handleStartYear(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-slate-300">
              End year
            </span>
            <select
              value={endYear}
              onChange={(e) => handleEndYear(Number(e.target.value))}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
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

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap gap-4">
          <span className="text-sm font-semibold text-slate-300 self-center">
            Series
          </span>
          {(
            [
              ['cola', 'COLA', 'text-amber-400'],
              ['m2', 'M2', 'text-cyan-400'],
              ['btc', 'Bitcoin', 'text-orange-400'],
            ] as const
          ).map(([key, label, color]) => (
            <label
              key={key}
              className={`inline-flex items-center gap-2 text-sm ${color} cursor-pointer`}
            >
              <input
                type="checkbox"
                checked={visible[key]}
                onChange={() => toggleSeries(key)}
                className="accent-slate-100"
              />
              {label}
            </label>
          ))}
        </div>

        <div className="inline-flex rounded-lg border border-slate-700 overflow-hidden">
          {(['linear', 'log'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onScaleChange(mode)}
              className={`px-4 py-2 text-sm font-semibold capitalize ${
                scale === mode
                  ? 'bg-slate-700 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
