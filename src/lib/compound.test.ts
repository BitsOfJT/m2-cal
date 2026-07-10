import { describe, it, expect } from 'vitest'
import { compoundSeries } from './compound'
import { YEARS, COLA_RATES } from '../data/rates'

describe('compoundSeries', () => {
  it('returns start amount at start year', () => {
    const r = compoundSeries(100000, COLA_RATES, YEARS, 2006, 2006)
    expect(r.years).toEqual([2006])
    expect(r.values).toEqual([100000])
  })

  it('compounds one year of COLA 3.3%', () => {
    const r = compoundSeries(100000, COLA_RATES, YEARS, 2006, 2007)
    expect(r.values[0]).toBe(100000)
    expect(r.values[1]).toBe(Math.round(100000 * 1.033))
  })
})
