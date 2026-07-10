/** Compound annual growth rate between start and end values over `years` periods. */
export function cagr(
  startValue: number,
  endValue: number,
  years: number,
): number | null {
  if (years <= 0) return null
  if (startValue <= 0 || endValue <= 0) return null
  return Math.pow(endValue / startValue, 1 / years) - 1
}

export function formatCagr(rate: number | null): string {
  if (rate == null) return '—'
  const pct = rate * 100
  const sign = pct > 0 ? '+' : ''
  return `${sign}${pct.toFixed(1)}%`
}
