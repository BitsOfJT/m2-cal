export const YEARS = [
  2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017,
  2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026,
] as const

export const COLA_RATES = [
  3.3, 2.3, 5.8, 0.0, 0.0, 3.6, 1.7, 1.5, 1.7, 0.0, 0.3, 2.0, 2.8, 1.6, 1.3,
  5.9, 8.7, 3.2, 2.5, 2.8, 2.5,
]

export const M2_RATES = [
  4.5, 5.7, 7.1, 7.9, 2.5, 9.8, 7.5, 4.9, 6.0, 5.6, 7.1, 4.3, 3.5, 5.5, 24.8,
  12.5, 0.5, -3.5, 1.5, 4.0, 5.5,
]

export const BTC_RATES = [
  0, 0, 0, 0, 385.4, 1437.4, 193.3, 5463.0, -57.6, 34.4, 123.8, 1369.0, -73.5,
  92.0, 303.1, 59.7, -64.3, 155.4, 121.0, -6.3, -27.0,
]

export const MIN_YEAR = 2006
export const MAX_YEAR = 2026
export const MIN_AMOUNT = 10_000
export const MAX_AMOUNT = 1_000_000
export const DEFAULT_AMOUNT = 100_000

export type VisibleSeries = {
  cola: boolean
  m2: boolean
  btc: boolean
}

export type ScaleMode = 'linear' | 'log'
