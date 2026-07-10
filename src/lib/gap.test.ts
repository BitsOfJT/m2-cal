import { describe, it, expect } from 'vitest'
import { buildGapCallout } from './gap'

describe('buildGapCallout', () => {
  it('prefers COLA vs M2 when both visible', () => {
    const r = buildGapCallout(
      { cola: true, m2: true, btc: true },
      { cola: 100000, m2: 200000, btc: 999999 },
    )
    expect(r.headline).toMatch(/COLA/i)
    expect(r.headline).toMatch(/M2/i)
    expect(r.detail).toMatch(/2/)
  })

  it('falls back to COLA vs BTC', () => {
    const r = buildGapCallout(
      { cola: true, m2: false, btc: true },
      { cola: 100000, btc: 500000 },
    )
    expect(r.headline).toMatch(/Bitcoin/i)
  })

  it('single series has no gap language', () => {
    const r = buildGapCallout(
      { cola: true, m2: false, btc: false },
      { cola: 150000 },
    )
    expect(r.detail.toLowerCase()).not.toMatch(/gap|×|x /)
  })
})
