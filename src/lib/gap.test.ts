import { describe, it, expect } from 'vitest'
import { buildGapCallout } from './gap'
import { defaultVisible } from '../data/rates'

describe('buildGapCallout', () => {
  it('compares lowest vs highest visible series', () => {
    const visible = {
      ...defaultVisible(),
      cola: true,
      m2: true,
      btc: true,
      spy: false,
      house: false,
      iphone: false,
    }
    const r = buildGapCallout(visible, {
      cola: 100000,
      m2: 200000,
      btc: 999999,
    })
    expect(r.headline).toMatch(/COLA/i)
    expect(r.headline).toMatch(/Bitcoin/i)
    expect(r.detail).toMatch(/×/)
  })

  it('falls back when only COLA and SPY are on', () => {
    const visible = {
      ...defaultVisible(),
      cola: true,
      m2: false,
      btc: false,
      spy: true,
      house: false,
      iphone: false,
    }
    const r = buildGapCallout(visible, { cola: 100000, spy: 500000 })
    expect(r.headline).toMatch(/SPY/i)
  })

  it('single series has no gap language', () => {
    const visible = {
      ...defaultVisible(),
      cola: true,
      m2: false,
      btc: false,
      spy: false,
      house: false,
      iphone: false,
    }
    const r = buildGapCallout(visible, { cola: 150000 })
    expect(r.detail.toLowerCase()).not.toMatch(/gap|×|x /)
  })
})
