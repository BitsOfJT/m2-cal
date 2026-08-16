import { useMemo, useState } from 'react'
import { Controls } from './components/Controls'
import { GrowthChart } from './components/GrowthChart'
import { GapCallout } from './components/GapCallout'
import { CagrStats, type CagrRow } from './components/CagrStats'
import { TrackCards } from './components/TrackCards'
import { ThemeToggle } from './components/ThemeToggle'
import {
  SERIES,
  YEARS,
  DEFAULT_AMOUNT,
  MAX_YEAR,
  MIN_YEAR,
  defaultVisible,
  type Denomination,
  type ScaleMode,
  type SeriesKey,
  type VisibleSeries,
} from './data/rates'
import { compoundSeries } from './lib/compound'
import { buildGapCallout } from './lib/gap'
import { cagr } from './lib/cagr'
import {
  buildBtcUsdPrices,
  denominateInBtc,
  slicePricesForWindow,
} from './lib/btcPrice'
import { buildM2Index, denominateInM2 } from './lib/m2Index'

const FULL_BTC_USD_PRICES = buildBtcUsdPrices()
const FULL_M2_INDEX = buildM2Index()

function toDisplaySeries(
  dollarSeries: { years: number[]; values: number[] },
  denomination: Denomination,
  windowM2Index: number[],
  windowBtcPrices: number[],
) {
  if (denomination === 'm2') {
    return {
      years: dollarSeries.years,
      values: denominateInM2(dollarSeries.values, windowM2Index),
    }
  }
  return {
    years: dollarSeries.years,
    values: denominateInBtc(dollarSeries.values, windowBtcPrices),
  }
}

export default function App() {
  const [amount, setAmount] = useState(DEFAULT_AMOUNT)
  const [startYear, setStartYear] = useState(MIN_YEAR)
  const [endYear, setEndYear] = useState(MAX_YEAR)
  const [visible, setVisible] = useState<VisibleSeries>(defaultVisible)
  const [scale, setScale] = useState<ScaleMode>('log')
  const [denomination, setDenomination] = useState<Denomination>('m2')

  const usdByKey = useMemo(() => {
    const map = {} as Record<SeriesKey, { years: number[]; values: number[] }>
    for (const s of SERIES) {
      map[s.key] = compoundSeries(
        amount,
        s.rates,
        YEARS,
        startYear,
        endYear,
      )
    }
    return map
  }, [amount, startYear, endYear])

  const windowM2Index = useMemo(
    () => slicePricesForWindow(FULL_M2_INDEX, YEARS, startYear, endYear),
    [startYear, endYear],
  )

  const windowBtcPrices = useMemo(
    () => slicePricesForWindow(FULL_BTC_USD_PRICES, YEARS, startYear, endYear),
    [startYear, endYear],
  )

  const displayByKey = useMemo(() => {
    const map = {} as Record<SeriesKey, { years: number[]; values: number[] }>
    for (const s of SERIES) {
      map[s.key] = toDisplaySeries(
        usdByKey[s.key],
        denomination,
        windowM2Index,
        windowBtcPrices,
      )
    }
    return map
  }, [usdByKey, denomination, windowM2Index, windowBtcPrices])

  const chartSeries = useMemo(() => {
    const map: Partial<
      Record<SeriesKey, { years: number[]; values: number[] }>
    > = {}
    for (const s of SERIES) {
      if (visible[s.key]) map[s.key] = displayByKey[s.key]
    }
    return map
  }, [visible, displayByKey])

  const callout = useMemo(() => {
    const ends: Partial<Record<SeriesKey, number>> = {}
    for (const s of SERIES) {
      if (visible[s.key]) ends[s.key] = displayByKey[s.key].values.at(-1)
    }
    return buildGapCallout(visible, ends, denomination)
  }, [visible, displayByKey, denomination])

  const cagrRows = useMemo(() => {
    const periods = endYear - startYear
    const rows: CagrRow[] = []
    for (const s of SERIES) {
      if (!visible[s.key]) continue
      const series = displayByKey[s.key]
      rows.push({
        key: s.key,
        label: s.label,
        color: s.colorClass,
        rate: cagr(series.values[0], series.values.at(-1)!, periods),
      })
    }
    return rows
  }, [visible, displayByKey, startYear, endYear])

  const chartYears = displayByKey.cola.years

  return (
    <div className="bg-theme text-theme min-h-screen flex flex-col justify-between">
      <header className="sticky top-0 z-10 border-b border-theme bg-theme-alpha backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
          <p className="font-mono text-xs tracking-[0.2em] text-muted">
            [m2-cal]
          </p>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-12 flex-grow space-y-8">
        <header className="space-y-3">
          <p className="bracket-label">[00] Intro</p>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-tight text-theme">
            Lifestyle: dollars vs bitcoin
          </h1>
          <div className="desk-masthead-rule" />
          <p className="text-muted max-w-2xl leading-relaxed">
            Prices start relative to M2 money-supply expansion — the dollar
            saver&apos;s baseline. Flip to BTC to see the same home, phone, and
            stake in bitcoin terms, and how different the lifestyle looks.
          </p>
        </header>

        <Controls
          amount={amount}
          startYear={startYear}
          endYear={endYear}
          visible={visible}
          scale={scale}
          denomination={denomination}
          onAmountChange={setAmount}
          onStartYearChange={setStartYear}
          onEndYearChange={setEndYear}
          onVisibleChange={setVisible}
          onScaleChange={setScale}
          onDenominationChange={setDenomination}
        />

        <GrowthChart
          years={chartYears}
          series={chartSeries}
          scale={scale}
          denomination={denomination}
        />

        <CagrStats
          rows={cagrRows}
          startYear={startYear}
          endYear={endYear}
          denomination={denomination}
        />
        <GapCallout headline={callout.headline} detail={callout.detail} />
        <TrackCards />
      </main>

      <footer className="border-t border-theme py-4">
        <div className="mx-auto max-w-5xl px-4 text-center font-mono text-xs text-muted tracking-[0.1em]">
          numbers don&apos;t lie — they just compound &copy; 2026
        </div>
      </footer>
    </div>
  )
}
