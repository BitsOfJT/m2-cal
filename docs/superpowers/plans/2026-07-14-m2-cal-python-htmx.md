# Python + HTMX Conversion Implementation Plan

> **For agentic workers:** Implement only after the design spec is approved. Steps use checkbox (`- [ ]`) syntax for tracking.  
> **Design spec:** `docs/superpowers/specs/2026-07-14-m2-cal-python-htmx-design.md`

**Goal:** Replace the React SPA with FastAPI + Jinja2 + HTMX + Chart.js while preserving calculator semantics and visual language.

**Architecture:** Python `calc/` ports of pure TS libs; form/query state; `GET /` full page; `GET /results` HTMX partial with embedded chart JSON; tiny static JS for Chart.js redraw + theme toggle.

**Tech Stack:** FastAPI, Jinja2, HTMX, Chart.js, pytest, uvicorn, Tailwind (standalone build of existing theme)

## Global Constraints

- Port rates and series metadata verbatim from `src/data/rates.ts`
- Amount range: `$0`–`$10,000,000` (default `$100,000`)
- Year window: 2006–2026; auto-swap if start > end
- Default scale: `log`; default denomination: `usd`
- Default visible series: COLA, M2, BTC (others off)
- At least one series always visible
- No live APIs
- Do not start coding until design review answers are settled (see Open Questions in the design spec)

## Defaults assumed if review is silent

Use these unless the review says otherwise:

1. FastAPI  
2. Delete React in the same conversion PR after pytest parity  
3. `hx-push-url=true`  
4. Tailwind standalone → checked-in `app/static/css/app.css`  
5. `uv` + `pyproject.toml`

---

## File Structure (target)

```
app/
  __init__.py
  main.py
  calc/
    __init__.py
    rates.py
    compound.py
    gap.py
    cagr.py
    format.py
    btc_price.py
    view_model.py
  templates/
    base.html
    index.html
    partials/results.html
  static/
    css/app.css
    js/chart.js
    js/theme.js
tests/
  test_compound.py
  test_gap.py
  test_cagr.py
  test_btc_price.py
  test_routes.py
pyproject.toml
README.md
```

---

### Task 1: Scaffold Python project

**Files:**
- Create: `pyproject.toml`, `app/__init__.py`, `app/main.py` (hello route ok), `tests/`
- Modify: `.gitignore` for `.venv/`, `__pycache__/`, `.pytest_cache/`

**Interfaces:**
- Produces: `uv sync` (or pip install) + `uvicorn app.main:app` serves 200 on `/`

- [ ] **Step 1: Add `pyproject.toml`**

Dependencies: `fastapi`, `uvicorn[standard]`, `jinja2`, `python-multipart`  
Dev: `pytest`, `httpx` (for `TestClient`)

- [ ] **Step 2: Minimal FastAPI app**

```python
# app/main.py
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI(title="m2-cal")
templates = Jinja2Templates(directory="app/templates")
app.mount("/static", StaticFiles(directory="app/static"), name="static")

@app.get("/health")
def health():
    return {"ok": True}
```

- [ ] **Step 3: Verify**

```bash
uv sync
uv run pytest -q  # empty ok / collect 0
uv run uvicorn app.main:app --reload
curl -s localhost:8000/health
```

- [ ] **Step 4: Commit**

```bash
git add pyproject.toml app tests .gitignore
git commit -m "chore: scaffold FastAPI app for HTMX conversion"
```

---

### Task 2: Port calculation modules + pytest

**Files:**
- Create: `app/calc/{rates,compound,gap,cagr,format,btc_price}.py`
- Create: `tests/test_{compound,gap,cagr,btc_price}.py` from Vitest counterparts

**Interfaces:**
- `compound_series(amount, rates, years, start_year, end_year) -> {years, values}`
- `build_gap_callout(visible, ends, denomination) -> {headline, detail}`
- `cagr(start, end, years) -> float | None`
- `build_btc_usd_prices(...)`, `denominate_in_btc(...)`, `slice_prices_for_window(...)`
- Format helpers match TS output for shared fixtures

- [ ] **Step 1: Port `rates.py`** — constants + `SERIES` list + `default_visible()`
- [ ] **Step 2: Port pure libs** — keep rounding (`round` per year in compound) identical
- [ ] **Step 3: Port tests** — translate `src/lib/*.test.ts` expectations literally
- [ ] **Step 4: Run `uv run pytest`** — all green
- [ ] **Step 5: Commit**

```bash
git commit -m "feat: port calculator libs from TypeScript to Python"
```

---

### Task 3: View model + query parsing

**Files:**
- Create: `app/calc/view_model.py`

**Interfaces:**

```python
@dataclass
class Controls:
    amount: int
    start_year: int
    end_year: int
    visible: dict[str, bool]
    scale: Literal["linear", "log"]
    denomination: Literal["usd", "btc"]

@dataclass
class ResultsVM:
    controls: Controls
    years: list[int]
    datasets: list[dict]          # Chart.js-ready
    cagr_rows: list[dict]
    gap: dict                     # headline, detail

def parse_controls(params: Mapping[str, Any]) -> Controls: ...
def build_results(controls: Controls) -> ResultsVM: ...
```

Rules to encode (from current React):

- Clamp amount to `[MIN_AMOUNT, MAX_AMOUNT]`
- Swap years if start > end
- Parse repeated `series` values; if empty, enable `cola`
- Compound all series in USD, then denominate if `btc`
- Chart datasets only for visible series
- CAGR over `end_year - start_year` periods
- Gap via `build_gap_callout`

- [ ] **Step 1: Implement parse + build**
- [ ] **Step 2: Unit-test defaults and edge cases** (empty series, year swap, clamp)
- [ ] **Step 3: Commit**

```bash
git commit -m "feat: add controls parsing and results view model"
```

---

### Task 4: Templates + CSS port

**Files:**
- Create: `app/templates/base.html`, `index.html`, `partials/results.html`
- Create: `app/static/css/app.css` (port theme from `src/index.css`)

**Interfaces:**
- `index.html` renders intro, controls form, `#results`, glossary, footer
- `partials/results.html` renders chart JSON + canvas, CAGR, gap
- Fonts loaded as in current `index.html` (Google fonts or equivalent)

- [ ] **Step 1: Port CSS variables + component classes** (`panel`, `bracket-label`, theme helpers)
- [ ] **Step 2: Build Tailwind input from existing class usage** (or hand-port critical utilities if faster)
- [ ] **Step 3: Markup controls as progressive-enhancement form** (checkboxes + radios)
- [ ] **Step 4: Wire Jinja to `ResultsVM` / `SERIES` for glossary
- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add Jinja templates and ported theme CSS"
```

---

### Task 5: Routes + HTMX wiring

**Files:**
- Modify: `app/main.py`
- Create/modify templates with `hx-*` attributes

**Interfaces:**
- `GET /` → full page (`TemplateResponse`)
- `GET /results` → `partials/results.html` only
- Both accept the same query params

- [ ] **Step 1: Implement routes using `parse_controls` + `build_results`**
- [ ] **Step 2: Add HTMX attrs on form** (`hx-get="/results"`, target `#results`, debounced input triggers, `hx-push-url="true"`)
- [ ] **Step 3: Include HTMX from CDN in `base.html`**
- [ ] **Step 4: `TestClient` tests for `/` and `/results`**
- [ ] **Step 5: Manual browser pass on controls
- [ ] **Step 6: Commit**

```bash
git commit -m "feat: serve calculator via FastAPI and HTMX partials"
```

---

### Task 6: Chart.js + theme JS

**Files:**
- Create: `app/static/js/chart.js`, `app/static/js/theme.js`
- Modify: `partials/results.html` (`#chart-data`, canvas)
- Modify: `base.html` script tags (Chart.js CDN + local scripts)

**Interfaces:**
- `chart.js`: parse `#chart-data`, render line chart, handle `htmx:afterSwap` + theme MutationObserver
- `theme.js`: read/write `theme` cookie + `data-theme`, toggle button

- [ ] **Step 1: Port chart options from `GrowthChart.tsx`** (log/linear, tooltips, no points, tension 0.25)
- [ ] **Step 2: Destroy/recreate chart on swap to avoid leaks**
- [ ] **Step 3: Port theme toggle behavior from `ThemeToggle.tsx`**
- [ ] **Step 4: Verify BTC denomination axis labels / formatters
- [ ] **Step 5: Commit**

```bash
git commit -m "feat: add Chart.js redraw hook and theme toggle"
```

---

### Task 7: README + React removal

**Files:**
- Modify: `README.md`
- Delete: `src/`, Vite entry `index.html` (root), `vite.config.ts`, `tsconfig*.json`, `package.json`, `package-lock.json`, `.oxlintrc.json`, and other Node-only artifacts once parity is signed off
- Keep: `docs/`, `public/` assets only if still referenced (re-home or drop)

- [ ] **Step 1: Document setup**

```bash
uv sync
uv run uvicorn app.main:app --reload
uv run pytest
```

- [ ] **Step 2: Remove React/Vite tree**
- [ ] **Step 3: Final pytest + manual regression checklist**
  - Amount slider + number clamp
  - Year swap
  - Cannot hide last series
  - USD/BTC + linear/log
  - Gap copy for 1 / 2+ series
  - Theme toggle + chart colors
  - URL share/reload restores controls
- [ ] **Step 4: Commit**

```bash
git commit -m "refactor: replace React SPA with Python HTMX app"
```

---

### Task 8: PR polish

- [ ] Ensure design/plan docs remain accurate post-implementation
- [ ] Confirm no `node_modules` / lockfile left behind unless intentionally kept
- [ ] Push branch and update PR description with run instructions + screenshots if available

---

## Manual test matrix

| Action | Expected |
| --- | --- |
| Load `/` | Defaults: $100k, 2006–2026, COLA/M2/BTC, log, USD |
| Move amount slider | Results refresh; chart/CAGR/gap update |
| Set start > end | Years swap server-side |
| Uncheck all but one, try to uncheck last | Last remains (or cola forced) |
| Switch to BTC | Values/labels in BTC; gap uses BTC formatting |
| Switch to linear | Y-axis linear |
| Toggle theme | Page + chart colors update |
| Copy URL after changes | Reload restores same controls |

## Out of scope (defer)

- Live data feeds
- Saving named presets
- Auth / multi-user
- Removing Chart.js in favor of server SVG
