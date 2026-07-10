import type { Denomination } from '../data/rates'

export function formatDollars(value: number): string {
  if (value >= 1e12) return '$' + (value / 1e12).toFixed(1) + 'T'
  if (value >= 1e9) return '$' + (value / 1e9).toFixed(1) + 'B'
  if (value >= 1e6) return '$' + (value / 1e6).toFixed(1) + 'M'
  if (value >= 1e3) return '$' + Math.round(value / 1e3) + 'k'
  return '$' + value.toLocaleString()
}

export function formatFullDollars(value: number): string {
  return '$' + Math.round(value).toLocaleString()
}

export function formatBtc(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value)
  if (abs >= 1000) return value.toFixed(0) + ' BTC'
  if (abs >= 1) return value.toFixed(2) + ' BTC'
  if (abs >= 0.01) return value.toFixed(4) + ' BTC'
  if (abs >= 0.0001) return value.toFixed(6) + ' BTC'
  return Math.round(value * 1e8).toLocaleString() + ' sats'
}

export function formatFullBtc(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value)
  if (abs >= 1) {
    return (
      value.toLocaleString(undefined, {
        maximumFractionDigits: 4,
      }) + ' BTC'
    )
  }
  if (abs >= 0.0001) {
    return (
      value.toLocaleString(undefined, {
        maximumFractionDigits: 6,
      }) + ' BTC'
    )
  }
  return Math.round(value * 1e8).toLocaleString() + ' sats'
}

export function formatAxisValue(value: number, denomination: Denomination): string {
  return denomination === 'btc' ? formatBtc(value) : formatDollars(value)
}

export function formatFullValue(value: number, denomination: Denomination): string {
  return denomination === 'btc' ? formatFullBtc(value) : formatFullDollars(value)
}
