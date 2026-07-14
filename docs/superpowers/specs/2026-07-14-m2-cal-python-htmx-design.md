# Income Debasement Calculator — Python + HTMX Conversion Design

**Date:** 2026-07-14  
**Status:** Draft for review (no implementation until approved)  
**Location:** repo root (`m2-cal`)  
**Supersedes runtime:** Vite + React SPA in `src/` (calculation semantics unchanged)

## Goal

Replace the React SPA with a **Python server + HTMX** app that preserves current calculator behavior: starting stake, year window, series toggles, USD/BTC denomination, linear/log scale, growth chart, CAGR stats, gap callout, series glossary, and light/dark theme.

## Non-goals (v1 conversion)

- Live Fed / BTC APIs
- Auth, persistence, or databases
- Pixel-perfect reimplementation of every React micro-interaction if HTMX equivalents are clearer
- Keeping the Node/React toolchain after cutover
- SSR chart without Chart.js (Chart.js stays for parity)

## Approach

**Server-rendered pages with HTMX partial updates.** All compounding, denomination, CAGR, and gap copy run in Python. Controls submit as a form; HTMX swaps the results region. Chart.js remains a thin client layer that redraws from JSON embedded in the swapped partial.

## Stack

| Role | Choice | Notes |
| --- | --- | --- |
| Server | **FastAPI** | Small surface, typed query params, easy static files |
| Templates | **Jinja2** | Via `jinja2` + FastAPI templates |
| Interactivity | **HTMX** (CDN) | Form-driven `hx-get` on control changes |
| Charts | **Chart.js** (CDN) | Redraw on `htmx:afterSwap` |
| Styling | **Existing CSS tokens + Tailwind utilities** | Port `src/index.css` theme; build Tailwind with standalone CLI or keep a checked-in CSS build |
| Tests | **pytest** | Port Vitest cases from `src/lib/*.test.ts` |
| Packaging | **`pyproject.toml` + uv/pip** | `uvicorn` for local/dev |

**Rejected for v1:** Django (heavier than needed), server-only SVG charts (behavior/visual regression risk), Alpine-heavy state (duplicates what the form already holds).

## Layout (unchanged)

```
┌─────────────────────────────────────────┐
│  [m2-cal]                    [theme]    │
├─────────────────────────────────────────┤
│  Title + short blurb                    │
├─────────────────────────────────────────┤
│  Controls                               │
│  • Starting amount (slider + $ input)   │
│  • Year range: start / end              │
│  • Series toggles                       │
│  • Denomination: USD | BTC              │
│  • Scale: linear | log                  │
├─────────────────────────────────────────┤
│  Chart (Chart.js)                       │
├─────────────────────────────────────────┤
│  CAGR stats                             │
│  Gap callout                            │
│  Series glossary                        │
└─────────────────────────────────────────┘
```

## Proposed file structure

```
app/
  __init__.py
  main.py                 # FastAPI app, routes, static mount
  calc/
    __init__.py
    rates.py              # port of src/data/rates.ts
    compound.py
    gap.py
    cagr.py
    format.py
    btc_price.py
    view_model.py         # assemble series/cagr/gap for templates
  templates/
    base.html             # shell, fonts, CSS/JS includes, theme bootstrap
    index.html            # full page (extends base)
    partials/
      results.html        # chart canvas + JSON + CAGR + gap
  static/
    css/app.css           # ported theme + utilities (or Tailwind build output)
    js/chart.js           # Chart.js bootstrap + htmx:afterSwap redraw
    js/theme.js           # cookie + data-theme toggle (from ThemeToggle)
tests/
  test_compound.py
  test_gap.py
  test_cagr.py
  test_btc_price.py
  test_view_model.py      # optional: param parsing / defaults
pyproject.toml
README.md                 # Python run instructions
```

After parity: remove Vite/React app (`src/`, `index.html` Vite entry, `vite.config.ts`, `tsconfig*`, `package.json`, `package-lock.json`, oxlint config) in a dedicated cleanup task so review can compare side-by-side if desired.

## State model

State lives in **query/form parameters**, not client component state.

| Param | Type | Default | Constraints |
| --- | --- | --- | --- |
| `amount` | int | `100000` | clamp `0`–`10_000_000` |
| `start_year` | int | `2006` | `2006`–`2026`; swap with end if inverted |
| `end_year` | int | `2026` | same |
| `series` | multi | `cola,m2,btc` | at least one; unknown keys ignored |
| `scale` | enum | `log` | `linear` \| `log` |
| `denomination` | enum | `usd` | `usd` \| `btc` |

Theme stays **cookie + `data-theme`** (same as today), client-only; not part of the results request.

Optional: `hx-push-url="true"` on the controls form so refreshed/shared URLs restore the same window. Recommended for v1.

## Routes

| Method | Path | Response |
| --- | --- | --- |
| `GET` | `/` | Full page with controls + initial results for defaults (or query params if present) |
| `GET` | `/results` | HTML partial: chart payload + CAGR + gap callout |

No JSON API required for v1. Chart data is embedded in the partial:

```html
<script type="application/json" id="chart-data">
  { "years": [...], "scale": "log", "denomination": "usd", "datasets": [...] }
</script>
<canvas id="growth-chart"></canvas>
```

## HTMX interaction

Controls wrap a single form:

```html
<form id="controls"
      hx-get="/results"
      hx-target="#results"
      hx-swap="innerHTML"
      hx-trigger="change, input delay:200ms from:input[type='range'], input delay:300ms from:input[type='number']"
      hx-push-url="true">
  ...
</form>
<div id="results">{% include "partials/results.html" %}</div>
```

Notes:

- Series checkboxes use `name="series" value="cola"` etc. Server rebuilds visibility map; if none checked, force default `cola` (or last-known) so “at least one visible” holds.
- Denomination/scale segmented controls are radio inputs styled like today’s buttons (or buttons that set hidden inputs + `htmx.trigger`). Prefer **radios** for progressive enhancement without extra JS.
- Amount number input: clamp on server; optional small `blur` handler can snap the field locally before submit.
- Year swap logic moves to Python request parsing (same behavior as `Controls.tsx`).

## Data flow

```
form/query params
    → parse + clamp/swap/validate
    → compound each series in USD
    → optional BTC denomination via btc_price helpers
    → filter visible series for chart
    → build CAGR rows + gap callout
    → render results partial (+ JSON for Chart.js)
    → client redraws chart after swap
```

## Calculation ports (verbatim semantics)

Port these modules 1:1; keep golden values identical to current Vitest coverage:

| TypeScript | Python |
| --- | --- |
| `src/data/rates.ts` | `app/calc/rates.py` |
| `src/lib/compound.ts` | `app/calc/compound.py` |
| `src/lib/gap.ts` | `app/calc/gap.py` |
| `src/lib/cagr.ts` | `app/calc/cagr.py` |
| `src/lib/format.ts` | `app/calc/format.py` |
| `src/lib/btcPrice.ts` | `app/calc/btc_price.py` |

Rates arrays, series metadata (labels, blurbs, default visibility, chart colors via CSS vars), and edge cases must match current React app — including amount range **$0–$10M** from the latest main.

## UI component mapping

| React | HTMX / templates |
| --- | --- |
| `App.tsx` | `index.html` + request parsing in `main.py` / `view_model.py` |
| `Controls.tsx` | form markup in `index.html` (or `partials/controls.html` if needed) |
| `GrowthChart.tsx` | canvas in `partials/results.html` + `static/js/chart.js` |
| `CagrStats.tsx` | Jinja block in `partials/results.html` |
| `GapCallout.tsx` | Jinja block in `partials/results.html` |
| `TrackCards.tsx` | static section in `index.html` (no HTMX; data from `rates.SERIES`) |
| `ThemeToggle.tsx` | `static/js/theme.js` + button in `base.html` |

## Styling

- Preserve CSS variables and journal aesthetic from `src/index.css` (light/dark, series colors, fonts: IBM Plex Sans / Source Serif 4 / JetBrains Mono).
- Prefer porting the existing utility classes via Tailwind so templates can reuse class names already in components.
- Practical v1 path: **Tailwind standalone CLI** → `app/static/css/app.css`, checked in or built in CI; templates do not depend on Node at runtime.

## Chart client script

`static/js/chart.js` responsibilities:

1. Register Chart.js scales used today (linear, log, line).
2. On load and on `htmx:afterSwap` (when `#chart-data` exists), destroy previous chart instance and create a new one from JSON.
3. Read series colors from CSS variables (same `getComputedStyle` approach as `GrowthChart.tsx`).
4. Re-render when `data-theme` changes (MutationObserver), matching current theme-aware chart colors.

Keep this file small; no framework.

## Testing strategy

- Port unit tests from `src/lib/*.test.ts` to pytest with identical fixtures/expectations.
- Add a thin FastAPI `TestClient` test: `GET /` → 200; `GET /results?...` → 200 and contains expected end-value markers / chart-data keys.
- Manual check: amount slider, year swap, last-series-visible guard, USD↔BTC, linear↔log, theme toggle, mobile layout.

## Cutover plan

1. Land Python app alongside React (both runnable) **or** replace in one PR if preferred after review — default recommendation: **replace in one sequenced PR** once parity tests pass, to avoid two sources of truth.
2. Update `README.md` to Python (`uv run` / `pip install` + `uvicorn app.main:app --reload`).
3. Delete Node/React scaffold in the same PR or an immediate follow-up.
4. Keep `docs/superpowers/specs/m2-cal.html` and prior React design docs as historical references.

## Success criteria

- Same defaults and clamp/swap rules as current main.
- Changing any control updates chart, CAGR, and gap callout without a full page reload (HTMX).
- URL reflects current controls when `hx-push-url` is enabled; reload restores state.
- pytest covers former Vitest lib cases.
- Visual language (theme tokens, typography, series colors) remains recognizably the same.
- No React/Vite required to run the app.

## Open questions for review

1. **Framework:** FastAPI (proposed) vs Flask — any preference?
2. **Cutover:** delete React in the conversion PR, or keep it until a second cleanup PR?
3. **Shareable URLs:** enable `hx-push-url` in v1 (proposed yes)?
4. **Tailwind:** standalone CLI build checked into `static/css`, vs CDN for prototypes only?
5. **Package manager:** `uv` + `pyproject.toml` (proposed) vs plain `requirements.txt`?
