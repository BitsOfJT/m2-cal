export function compoundSeries(
  amount: number,
  rates: number[],
  years: readonly number[],
  startYear: number,
  endYear: number,
): { years: number[]; values: number[] } {
  const startIdx = years.indexOf(startYear)
  const endIdx = years.indexOf(endYear)
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    throw new Error('Invalid year range')
  }

  const outYears = years.slice(startIdx, endIdx + 1)
  const values: number[] = [Math.round(amount)]
  let current = amount

  for (let i = startIdx; i < endIdx; i++) {
    current *= 1 + rates[i] / 100
    values.push(Math.round(current))
  }

  return { years: [...outYears], values }
}
