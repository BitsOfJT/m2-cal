import { M2_RATES, YEARS } from '../data/rates'

/**
 * Build a cumulative M2 index from annual growth rates.
 * First year is anchored at 1.0; each subsequent year compounds.
 */
export function buildM2Index(
  rates: number[] = M2_RATES,
  years: readonly number[] = YEARS,
): number[] {
  if (rates.length !== years.length) {
    throw new Error('Rates and years length mismatch')
  }
  if (years.length === 0) return []

  const index = new Array<number>(years.length)
  index[0] = 1
  for (let i = 0; i < years.length - 1; i++) {
    index[i + 1] = index[i] * (1 + rates[i] / 100)
  }
  return index
}

/** Convert dollar values to M2 units using an aligned cumulative M2 index. */
export function denominateInM2(
  dollarValues: number[],
  m2Index: number[],
): number[] {
  if (dollarValues.length !== m2Index.length) {
    throw new Error('Series length mismatch')
  }
  return dollarValues.map((dollars, i) => dollars / m2Index[i])
}
