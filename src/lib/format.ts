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
