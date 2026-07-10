import { describe, it, expect } from 'vitest'
import {
  buildBtcUsdPrices,
  denominateInBtc,
  BTC_USD_ANCHOR_PRICE,
} from './btcPrice'
import { BTC_RATES, YEARS } from '../data/rates'

describe('buildBtcUsdPrices', () => {
  it('anchors 2010 at $0.30', () => {
    const prices = buildBtcUsdPrices()
    expect(prices[YEARS.indexOf(2010)]).toBe(BTC_USD_ANCHOR_PRICE)
  })

  it('applies 2010→2011 return to reach ~$4.61', () => {
    const prices = buildBtcUsdPrices()
    const idx2011 = YEARS.indexOf(2011)
    expect(prices[idx2011]).toBeCloseTo(0.3 * (1 + BTC_RATES[4] / 100), 5)
  })

  it('stays flat through pre-market zero-return years', () => {
    const prices = buildBtcUsdPrices()
    expect(prices[YEARS.indexOf(2006)]).toBeCloseTo(0.3, 10)
    expect(prices[YEARS.indexOf(2009)]).toBeCloseTo(0.3, 10)
  })
})

describe('denominateInBtc', () => {
  it('divides dollars by BTC USD price', () => {
    expect(denominateInBtc([100, 200], [50, 100])).toEqual([2, 2])
  })
})
