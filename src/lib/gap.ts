import type { VisibleSeries } from '../data/rates'
import { formatFullDollars } from './format'

export type GapEnds = {
  cola?: number
  m2?: number
  btc?: number
}

export type GapCallout = {
  headline: string
  detail: string
}

function gapPair(
  leftLabel: string,
  leftValue: number,
  rightLabel: string,
  rightValue: number,
): GapCallout {
  const gap = Math.abs(rightValue - leftValue)
  const multiple =
    leftValue > 0 ? rightValue / leftValue : rightValue > 0 ? Infinity : 1
  const multipleText =
    Number.isFinite(multiple) ? `${multiple.toFixed(1)}×` : '—'

  return {
    headline: `${leftLabel} ends at ${formatFullDollars(leftValue)}; ${rightLabel} would need ${formatFullDollars(rightValue)}.`,
    detail: `A ${formatFullDollars(gap)} gap (${multipleText}).`,
  }
}

export function buildGapCallout(
  visible: VisibleSeries,
  ends: GapEnds,
): GapCallout {
  if (visible.cola && visible.m2 && ends.cola != null && ends.m2 != null) {
    return gapPair('COLA', ends.cola, 'M2', ends.m2)
  }
  if (visible.cola && visible.btc && ends.cola != null && ends.btc != null) {
    return gapPair('COLA', ends.cola, 'Bitcoin', ends.btc)
  }
  if (visible.m2 && visible.btc && ends.m2 != null && ends.btc != null) {
    return gapPair('M2', ends.m2, 'Bitcoin', ends.btc)
  }

  if (visible.cola && ends.cola != null) {
    return {
      headline: `COLA track ends at ${formatFullDollars(ends.cola)}.`,
      detail: 'Toggle another series to compare outcomes.',
    }
  }
  if (visible.m2 && ends.m2 != null) {
    return {
      headline: `M2 track ends at ${formatFullDollars(ends.m2)}.`,
      detail: 'Toggle another series to compare outcomes.',
    }
  }
  if (visible.btc && ends.btc != null) {
    return {
      headline: `Bitcoin track ends at ${formatFullDollars(ends.btc)}.`,
      detail: 'Toggle another series to compare outcomes.',
    }
  }

  return {
    headline: 'No series selected.',
    detail: 'Turn on at least one track to see results.',
  }
}
