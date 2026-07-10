import { BTC_RATES, YEARS } from '../data/rates'

/** Year-end BTC USD price at the anchor year (historical close). */
export const BTC_USD_ANCHOR_YEAR = 2010
export const BTC_USD_ANCHOR_PRICE = 0.3

/**
 * Build a year-end BTC/USD price path from annual returns,
 * anchored to a known historical close.
 */
export function buildBtcUsdPrices(
  rates: number[] = BTC_RATES,
  years: readonly number[] = YEARS,
  anchorYear: number = BTC_USD_ANCHOR_YEAR,
  anchorPrice: number = BTC_USD_ANCHOR_PRICE,
): number[] {
  const anchorIdx = years.indexOf(anchorYear)
  if (anchorIdx < 0) throw new Error('Anchor year not in series')

  const prices = new Array<number>(years.length)
  prices[anchorIdx] = anchorPrice

  for (let i = anchorIdx; i < years.length - 1; i++) {
    prices[i + 1] = prices[i] * (1 + rates[i] / 100)
  }
  for (let i = anchorIdx; i > 0; i--) {
    const divisor = 1 + rates[i - 1] / 100
    prices[i - 1] = divisor === 0 ? prices[i] : prices[i] / divisor
  }

  return prices
}

/** Convert dollar values to BTC using aligned year-end BTC/USD prices. */
export function denominateInBtc(
  dollarValues: number[],
  btcUsdPrices: number[],
): number[] {
  if (dollarValues.length !== btcUsdPrices.length) {
    throw new Error('Series length mismatch')
  }
  return dollarValues.map((dollars, i) => dollars / btcUsdPrices[i])
}

export function slicePricesForWindow(
  fullPrices: number[],
  years: readonly number[],
  startYear: number,
  endYear: number,
): number[] {
  const startIdx = years.indexOf(startYear)
  const endIdx = years.indexOf(endYear)
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    throw new Error('Invalid year range')
  }
  return fullPrices.slice(startIdx, endIdx + 1)
}
