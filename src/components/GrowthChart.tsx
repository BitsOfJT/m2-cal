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
import type { ScaleMode } from '../data/rates'
import { formatDollars } from '../lib/format'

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
  cola?: SeriesPoints
  m2?: SeriesPoints
  btc?: SeriesPoints
  scale: ScaleMode
}

export function GrowthChart({ years, cola, m2, btc, scale }: GrowthChartProps) {
  const datasets = [
    cola && {
      label: 'COLA-indexed income',
      data: cola.values,
      borderColor: '#fbbf24',
      backgroundColor: 'rgba(251, 191, 36, 0.1)',
      borderWidth: 3,
      tension: 0.25,
      fill: false,
      pointRadius: 0,
    },
    m2 && {
      label: 'M2-indexed income',
      data: m2.values,
      borderColor: '#22d3ee',
      backgroundColor: 'rgba(34, 211, 238, 0.05)',
      borderWidth: 3,
      tension: 0.25,
      fill: false,
      pointRadius: 0,
    },
    btc && {
      label: 'Bitcoin stake',
      data: btc.values,
      borderColor: '#f7931a',
      backgroundColor: 'rgba(247, 147, 26, 0.08)',
      borderWidth: 3,
      tension: 0.25,
      fill: false,
      pointRadius: 0,
    },
  ].filter(Boolean)

  return (
    <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-md mb-8">
      <div className="relative w-full h-[500px]">
        <Line
          data={{
            labels: years,
            datasets: datasets as never,
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'top',
                labels: {
                  color: '#94a3b8',
                  font: { size: 13, weight: 'bold' },
                },
              },
              tooltip: {
                callbacks: {
                  label(context) {
                    const raw = context.raw as number
                    return ` ${context.dataset.label}: $${raw.toLocaleString()}`
                  },
                },
              },
            },
            scales: {
              x: {
                grid: { color: '#1e293b' },
                ticks: { color: '#94a3b8' },
              },
              y: {
                type: scale === 'log' ? 'logarithmic' : 'linear',
                grid: { color: '#1e293b' },
                ticks: {
                  color: '#94a3b8',
                  callback: (value) => formatDollars(Number(value)),
                },
              },
            },
          }}
        />
      </div>
    </div>
  )
}
