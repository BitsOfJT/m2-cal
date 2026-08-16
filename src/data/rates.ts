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

/** SPY total return approx (price + dividends), calendar year. */
export const SPY_RATES = [
  15.85, 5.14, -36.81, 26.37, 15.05, 1.9, 15.99, 32.3, 13.46, 1.25, 12.0,
  21.7, -4.56, 31.22, 18.37, 28.75, -18.17, 26.19, 24.89, 17.72, 10.82,
]

/** NAR U.S. median existing-home price YoY; 2025–26 from Case-Shiller trend. */
export const HOUSE_RATES = [
  1.3, -1.8, -9.8, -12.3, 0.3, -4.0, 6.4, 11.5, 6.0, 6.5, 5.9, 5.6, 5.1, 3.9,
  8.6, 20.9, 8.2, 0.9, 4.5, 2.2, 2.0,
]

/**
 * Base (non-Pro) iPhone U.S. launch starting MSRP path.
 * 2006 held flat pre-launch; 2008–2015 reflect common $199 contract pricing;
 * 2016+ are unsubsidized retail starting prices.
 */
export const IPHONE_RATES = [
  0, -60.12, 0, 0, 0, 0, 0, 0, 0, 226.13, 7.7, 7.15, -6.68, 14.31, 0, 0, 0, 0,
  0, 0, 0,
]

export const MIN_YEAR = 2006
export const MAX_YEAR = 2026
export const MIN_AMOUNT = 0
export const MAX_AMOUNT = 10_000_000
export const DEFAULT_AMOUNT = 100_000

export const SERIES_KEYS = [
  'cola',
  'm2',
  'spy',
  'house',
  'iphone',
  'btc',
] as const

export type SeriesKey = (typeof SERIES_KEYS)[number]

export type VisibleSeries = Record<SeriesKey, boolean>

export type SeriesMeta = {
  key: SeriesKey
  label: string
  shortLabel: string
  colorClass: string
  borderColor: string
  chartLabelM2: string
  chartLabelBtc: string
  rates: number[]
  defaultVisible: boolean
  blurb: string
}

export const SERIES: SeriesMeta[] = [
  {
    key: 'cola',
    label: 'COLA',
    shortLabel: 'COLA',
    colorClass: 'text-[color:var(--series-cola)]',
    borderColor: 'var(--series-cola)',
    chartLabelM2: 'COLA income in M2 units',
    chartLabelBtc: 'COLA purchasing power (BTC)',
    rates: COLA_RATES,
    defaultVisible: false,
    blurb:
      'Official Cost-of-Living Adjustments. A dollar wage that only tracks CPI still loses ground to money-supply expansion.',
  },
  {
    key: 'm2',
    label: 'M2',
    shortLabel: 'M2',
    colorClass: 'text-[color:var(--series-m2)]',
    borderColor: 'var(--series-m2)',
    chartLabelM2: 'M2-indexed stake (flat baseline)',
    chartLabelBtc: 'M2 purchasing power (BTC)',
    rates: M2_RATES,
    defaultVisible: true,
    blurb:
      'U.S. broad money supply. The baseline for “priced in M2” — keeping pace with M2 holds lifestyle steady; falling behind shrinks it.',
  },
  {
    key: 'spy',
    label: 'SPY',
    shortLabel: 'SPY',
    colorClass: 'text-[color:var(--series-spy)]',
    borderColor: 'var(--series-spy)',
    chartLabelM2: 'SPY in M2 units',
    chartLabelBtc: 'SPY in BTC terms',
    rates: SPY_RATES,
    defaultVisible: false,
    blurb:
      'S&P 500 via SPY, approximate total return (price + dividends). The default equity benchmark for U.S. savers.',
  },
  {
    key: 'house',
    label: 'U.S. home',
    shortLabel: 'Home',
    colorClass: 'text-[color:var(--series-house)]',
    borderColor: 'var(--series-house)',
    chartLabelM2: 'Home price in M2 units',
    chartLabelBtc: 'Home price in BTC',
    rates: HOUSE_RATES,
    defaultVisible: true,
    blurb:
      'NAR median existing-home price — a lifestyle anchor. Compare how many homes a dollar stake vs a bitcoin stake can reach.',
  },
  {
    key: 'iphone',
    label: 'iPhone',
    shortLabel: 'iPhone',
    colorClass: 'text-[color:var(--series-iphone)]',
    borderColor: 'var(--series-iphone)',
    chartLabelM2: 'iPhone price in M2 units',
    chartLabelBtc: 'iPhone price in BTC',
    rates: IPHONE_RATES,
    defaultVisible: true,
    blurb:
      'Base iPhone launch sticker. Everyday lifestyle goods: harder when priced in expanding M2, cheaper when priced in bitcoin.',
  },
  {
    key: 'btc',
    label: 'Bitcoin',
    shortLabel: 'BTC',
    colorClass: 'text-[color:var(--series-btc)]',
    borderColor: 'var(--series-btc)',
    chartLabelM2: 'Bitcoin stake in M2 units',
    chartLabelBtc: 'Bitcoin stack (BTC)',
    rates: BTC_RATES,
    defaultVisible: true,
    blurb:
      'Cash through 2009, then year-end BTC returns from 2010. Saving here is the lifestyle counterfactual to holding dollars.',
  },
]

export function defaultVisible(): VisibleSeries {
  return Object.fromEntries(
    SERIES.map((s) => [s.key, s.defaultVisible]),
  ) as VisibleSeries
}

export type ScaleMode = 'linear' | 'log'

export type Denomination = 'm2' | 'btc'
