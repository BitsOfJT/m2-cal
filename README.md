# Income Debasement Calculator

Interactive calculator comparing a starting stake under COLA, U.S. M2 money supply, SPY, home prices, iPhone sticker prices, and Bitcoin (2006–2026).

## Python + HTMX (primary)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
uvicorn app.main:app --reload
```

Open http://127.0.0.1:8000 — control changes update the chart/stats via HTMX and push shareable query URLs.

```bash
pytest
```

## React SPA (legacy, until follow-up removal)

```bash
npm install
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Vite React app |
| `npm test` | Vitest unit tests |
| `npm run build` | Typecheck + production build |

## Controls

- Starting amount ($0–$10M)
- Start / end year (2006–2026)
- Toggle series (COLA / M2 / SPY / Home / iPhone / Bitcoin)
- USD or BTC denomination
- Linear or log Y-axis
- Gap callout updates from visible end-year values
