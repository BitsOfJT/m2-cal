import { useMemo, useState } from 'react'
import { Controls } from './components/Controls'
import { GrowthChart } from './components/GrowthChart'
import { GapCallout } from './components/GapCallout'
import { TrackCards } from './components/TrackCards'
import {
  BTC_RATES,
  COLA_RATES,
  DEFAULT_AMOUNT,
  M2_RATES,
  MAX_YEAR,
  MIN_YEAR,
  YEARS,
  type ScaleMode,
  type VisibleSeries,
} from './data/rates'
import { compoundSeries } from './lib/compound'
import { buildGapCallout } from './lib/gap'

export default function App() {
  const [amount, setAmount] = useState(DEFAULT_AMOUNT)
  const [startYear, setStartYear] = useState(MIN_YEAR)
  const [endYear, setEndYear] = useState(MAX_YEAR)
  const [visible, setVisible] = useState<VisibleSeries>({
    cola: true,
    m2: true,
    btc: true,
  })
  const [scale, setScale] = useState<ScaleMode>('log')

  const cola = useMemo(
    () => compoundSeries(amount, COLA_RATES, YEARS, startYear, endYear),
    [amount, startYear, endYear],
  )
  const m2 = useMemo(
    () => compoundSeries(amount, M2_RATES, YEARS, startYear, endYear),
    [amount, startYear, endYear],
  )
  const btc = useMemo(
    () => compoundSeries(amount, BTC_RATES, YEARS, startYear, endYear),
    [amount, startYear, endYear],
  )

  const callout = useMemo(
    () =>
      buildGapCallout(visible, {
        cola: visible.cola ? cola.values.at(-1) : undefined,
        m2: visible.m2 ? m2.values.at(-1) : undefined,
        btc: visible.btc ? btc.values.at(-1) : undefined,
      }),
    [visible, cola, m2, btc],
  )

  return (
    <div className="bg-slate-900 text-slate-100 min-h-screen flex flex-col justify-between font-sans">
      <main className="container mx-auto px-4 py-8 max-w-5xl flex-grow">
        <header className="mb-8 border-b border-slate-800 pb-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
            Income debasement calculator
          </h1>
          <p className="text-slate-400 max-w-2xl">
            Compare a starting stake indexed to official COLA, U.S. M2 money
            supply, and Bitcoin over a selectable window. Adjust the amount,
            years, series, and scale to see how the gap changes.
          </p>
        </header>

        <Controls
          amount={amount}
          startYear={startYear}
          endYear={endYear}
          visible={visible}
          scale={scale}
          onAmountChange={setAmount}
          onStartYearChange={setStartYear}
          onEndYearChange={setEndYear}
          onVisibleChange={setVisible}
          onScaleChange={setScale}
        />

        <GrowthChart
          years={cola.years}
          cola={visible.cola ? cola : undefined}
          m2={visible.m2 ? m2 : undefined}
          btc={visible.btc ? btc : undefined}
          scale={scale}
        />

        <GapCallout headline={callout.headline} detail={callout.detail} />
        <TrackCards />
      </main>

      <footer className="text-center py-6 text-xs text-slate-500 border-t border-slate-800 bg-slate-950/40">
        Built for localized fast calculations &copy; 2026
      </footer>
    </div>
  )
}
