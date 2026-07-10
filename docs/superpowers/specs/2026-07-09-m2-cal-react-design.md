# Income Debasement Calculator — React Design

**Date:** 2026-07-09  
**Status:** Approved for planning  
**Location:** `/Users/jordanthompson/Desktop/m2-cal`

## Goal

Turn the static `m2-cal.html` prototype into an interactive Vite + React + TypeScript app that lets a user compare a starting stake under COLA, M2 money supply, and Bitcoin over a selectable year window.

## Approach

**Lean Vite SPA** with local historical rate data (ported from the HTML prototype). No live APIs, no persistence, no shareable URLs in v1.

## Stack

- Vite + React + TypeScript
- Tailwind CSS (match existing dark slate look)
- Chart.js via `react-chartjs-2`
- Pure local modules for compounding and gap copy

## Layout

```
┌─────────────────────────────────────────┐
│  Title + short blurb                    │
├─────────────────────────────────────────┤
│  Controls                               │
│  • Starting amount: slider + $ input    │
│    ($10k–$1M, default $100k)            │
│  • Year range: start / end (2006–2026)  │
│  • Series toggles: COLA · M2 · BTC      │
│  • Scale: Linear | Log                  │
├─────────────────────────────────────────┤
│  Chart (react-chartjs-2)                │
├─────────────────────────────────────────┤
│  Gap callout (one sentence + numbers)   │
├─────────────────────────────────────────┤
│  Three explainer cards (COLA/M2/BTC)    │
└─────────────────────────────────────────┘
```

## Architecture

```
src/
  data/rates.ts          // years, colaRates, m2Rates, btcRates
  lib/compound.ts        // (amount, rates, start, end) → series points
  lib/gap.ts             // end values of visible series → callout copy
  components/
    Controls.tsx
    GrowthChart.tsx
    GapCallout.tsx
    TrackCards.tsx
  App.tsx                // state + composition
```

## State

Held in `App.tsx`:

| Key | Type | Default |
| --- | --- | --- |
| `amount` | number | `100000` |
| `startYear` | number | `2006` |
| `endYear` | number | `2026` |
| `visible` | `{ cola, m2, btc }` | all `true` |
| `scale` | `'linear' \| 'log'` | `'log'` |

## Data flow

1. Controls update App state.
2. `compound()` slices rates to `[startYear, endYear]` and compounds from `amount`.
3. Chart receives only visible series.
4. `gap()` reads end-year values of visible series and builds the callout.

## Gap callout rules

Priority when multiple series are visible:

1. COLA + M2 → COLA vs M2 gap (dollar gap and multiple).
2. Else COLA + BTC → COLA vs Bitcoin.
3. Else M2 + BTC → M2 vs Bitcoin.
4. Single series → end value only (no gap language).

## Edge cases

- Amount clamped to $10,000–$1,000,000; invalid input snaps back on blur.
- If start year > end year, auto-swap.
- At least one series must remain visible; blocking hide of the last series (or re-enable COLA).
- Year window limited to 2006–2026.
- BTC rates are 0% through 2009 (cash until liquid market); compounding still applies within the selected window.
- Log scale is safe because all values stay ≥ $10k.

## Visual / UX notes

- Preserve dark slate palette from the HTML prototype (amber COLA, cyan M2, orange BTC).
- Responsive: controls stack on small screens; chart height ~500px on desktop.
- Default scale is logarithmic so BTC does not flatten COLA/M2.

## Out of scope (v1)

- Live Fed / BTC APIs
- Saving presets or shareable query URLs
- Embedding as a library into other apps
- Dedicated mobile redesign beyond responsive layout

## Source data

Port annual rates from `/Users/jordanthompson/Desktop/m2-cal.html` into `src/data/rates.ts` without changing values in v1.

## Success criteria

- User can change amount, year range, series visibility, and scale and see the chart update immediately.
- Gap callout updates correctly for each visibility combination.
- App runs via `npm run dev` from `Desktop/m2-cal`.
