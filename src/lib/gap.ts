import {
  SERIES,
  type Denomination,
  type SeriesKey,
  type VisibleSeries,
} from '../data/rates'
import { formatFullValue } from './format'

export type GapEnds = Partial<Record<SeriesKey, number>>

export type GapCallout = {
  headline: string
  detail: string
}

function gapPair(
  leftLabel: string,
  leftValue: number,
  rightLabel: string,
  rightValue: number,
  denomination: Denomination,
): GapCallout {
  const gap = Math.abs(rightValue - leftValue)
  const multiple =
    leftValue > 0 ? rightValue / leftValue : rightValue > 0 ? Infinity : 1
  const multipleText =
    Number.isFinite(multiple) ? `${multiple.toFixed(1)}×` : '—'
  const fmt = (n: number) => formatFullValue(n, denomination)

  return {
    headline: `${leftLabel} ends at ${fmt(leftValue)}; ${rightLabel} would need ${fmt(rightValue)}.`,
    detail: `A ${fmt(gap)} gap (${multipleText}).`,
  }
}

export function buildGapCallout(
  visible: VisibleSeries,
  ends: GapEnds,
  denomination: Denomination = 'usd',
): GapCallout {
  const entries = SERIES.filter(
    (s) => visible[s.key] && ends[s.key] != null,
  ).map((s) => ({
    label: s.label,
    value: ends[s.key] as number,
  }))

  if (entries.length === 0) {
    return {
      headline: 'No series selected.',
      detail: 'Turn on at least one track to see results.',
    }
  }

  if (entries.length === 1) {
    return {
      headline: `${entries[0].label} track ends at ${formatFullValue(entries[0].value, denomination)}.`,
      detail: 'Toggle another series to compare outcomes.',
    }
  }

  const sorted = [...entries].sort((a, b) => a.value - b.value)
  const low = sorted[0]
  const high = sorted[sorted.length - 1]
  return gapPair(low.label, low.value, high.label, high.value, denomination)
}
