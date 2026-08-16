import { describe, it, expect } from 'vitest'
import { buildM2Index, denominateInM2 } from './m2Index'
import { compoundSeries } from './compound'
import { M2_RATES, YEARS } from '../data/rates'
import { slicePricesForWindow } from './btcPrice'

describe('buildM2Index', () => {
  it('anchors the first year at 1.0', () => {
    const index = buildM2Index()
    expect(index[0]).toBe(1)
  })

  it('compounds annual M2 growth', () => {
    const index = buildM2Index([10, 20, 0], [2006, 2007, 2008])
    expect(index[0]).toBe(1)
    expect(index[1]).toBeCloseTo(1.1, 10)
    expect(index[2]).toBeCloseTo(1.1 * 1.2, 10)
  })

  it('throws when rates and years lengths differ', () => {
    expect(() => buildM2Index([1, 2], [2006])).toThrow(/mismatch/i)
  })
})

describe('denominateInM2', () => {
  it('divides dollars by the M2 index', () => {
    expect(denominateInM2([100, 200], [1, 2])).toEqual([100, 100])
  })

  it('throws on length mismatch', () => {
    expect(() => denominateInM2([100], [1, 2])).toThrow(/mismatch/i)
  })

  it('keeps an M2-indexed stake roughly flat in M2 units', () => {
    const amount = 100_000
    const usd = compoundSeries(amount, M2_RATES, YEARS, 2006, 2026)
    const fullIndex = buildM2Index()
    const windowIndex = slicePricesForWindow(fullIndex, YEARS, 2006, 2026)
    const m2Units = denominateInM2(usd.values, windowIndex)

    for (const value of m2Units) {
      // Rounding in compoundSeries introduces small drift.
      expect(value).toBeCloseTo(amount, -2)
    }
  })
})
