import { describe, it, expect } from 'vitest'
import { cagr, formatCagr } from './cagr'

describe('cagr', () => {
  it('returns null when years is 0', () => {
    expect(cagr(100000, 150000, 0)).toBeNull()
  })

  it('computes 100% CAGR over 1 year when value doubles', () => {
    expect(cagr(100, 200, 1)).toBeCloseTo(1, 10)
  })

  it('computes ~10% CAGR for 10% annual growth over 2 years', () => {
    expect(cagr(100, 121, 2)).toBeCloseTo(0.1, 10)
  })
})

describe('formatCagr', () => {
  it('formats positive rates with a plus sign', () => {
    expect(formatCagr(0.123)).toBe('+12.3%')
  })

  it('formats null as em dash', () => {
    expect(formatCagr(null)).toBe('—')
  })
})
