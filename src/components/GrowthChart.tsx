import { useEffect, useMemo, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import {
  SERIES,
  type Denomination,
  type ScaleMode,
  type SeriesKey,
} from '../data/rates'
import { formatAxisValue, formatFullValue } from '../lib/format'

ChartJS.register(
  CategoryScale,
  LinearScale,
  LogarithmicScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
)

export type SeriesPoints = {
  years: number[]
  values: number[]
}

export type GrowthChartProps = {
  years: number[]
  series: Partial<Record<SeriesKey, SeriesPoints>>
  scale: ScaleMode
  denomination: Denomination
}

function cssVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
  return value || fallback
}

export function GrowthChart({
  years,
  series,
  scale,
  denomination,
}: GrowthChartProps) {
  const unit = denomination === 'btc' ? 'BTC' : 'M2'
  const [themeTick, setThemeTick] = useState(0)

  useEffect(() => {
    const observer = new MutationObserver(() => setThemeTick((n) => n + 1))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => observer.disconnect()
  }, [])

  const themeColors = useMemo(
    () => ({
      muted: cssVar('--text-muted', '#6b6560'),
      border: cssVar('--border', '#e7e5e4'),
      text: cssVar('--text', '#1c1917'),
      series: {
        cola: cssVar('--series-cola', '#c2410c'),
        m2: cssVar('--series-m2', '#57534e'),
        spy: cssVar('--series-spy', '#a16207'),
        house: cssVar('--series-house', '#9f1239'),
        iphone: cssVar('--series-iphone', '#44403c'),
        btc: cssVar('--series-btc', '#ea580c'),
      } as Record<SeriesKey, string>,
    }),
    [themeTick],
  )

  const datasets = SERIES.filter((s) => series[s.key]).map((s) => {
    const points = series[s.key]!
    return {
      label: denomination === 'btc' ? s.chartLabelBtc : s.chartLabelM2,
      data: points.values,
      borderColor: themeColors.series[s.key],
      backgroundColor: 'transparent',
      borderWidth: 2.5,
      tension: 0.25,
      fill: false,
      pointRadius: 0,
    }
  })

  return (
    <section className="panel bg-surface-journal p-5 sm:p-6 mb-8">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="bracket-label">[CHART] Priced in {unit}</p>
        <p className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
          {denomination === 'btc'
            ? 'USD ÷ year-end BTC'
            : 'USD ÷ cumulative M2 index'}
        </p>
      </div>
      <div className="relative w-full h-[500px]">
        <Line
          data={{
            labels: years,
            datasets,
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top',
                labels: {
                  color: themeColors.muted,
                  font: {
                    size: 11,
                    family: 'JetBrains Mono, ui-monospace, monospace',
                  },
                  boxWidth: 12,
                  boxHeight: 2,
                },
              },
              tooltip: {
                backgroundColor: themeColors.text,
                titleColor: themeColors.border,
                bodyColor: themeColors.border,
                callbacks: {
                  label(context) {
                    const raw = context.raw as number
                    return ` ${context.dataset.label}: ${formatFullValue(raw, denomination)}`
                  },
                },
              },
            },
            scales: {
              x: {
                grid: { color: themeColors.border },
                ticks: {
                  color: themeColors.muted,
                  font: {
                    family: 'JetBrains Mono, ui-monospace, monospace',
                    size: 10,
                  },
                },
              },
              y: {
                type: scale === 'log' ? 'logarithmic' : 'linear',
                grid: { color: themeColors.border },
                ticks: {
                  color: themeColors.muted,
                  font: {
                    family: 'JetBrains Mono, ui-monospace, monospace',
                    size: 10,
                  },
                  callback: (value) =>
                    formatAxisValue(Number(value), denomination),
                },
              },
            },
          }}
        />
      </div>
    </section>
  )
}
