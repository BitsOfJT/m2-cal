from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.calc.rates import (
    MAX_AMOUNT,
    MAX_YEAR,
    MIN_AMOUNT,
    MIN_YEAR,
    SERIES,
)
from app.calc.view_model import (
    build_results,
    cagr_grid_class,
    parse_controls,
)

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(title="m2-cal")
templates = Jinja2Templates(directory=str(BASE_DIR / "templates"))
templates.env.globals["cagr_grid_class"] = cagr_grid_class

app.mount("/static", StaticFiles(directory=str(BASE_DIR / "static")), name="static")


def _params_from_request(request: Request) -> dict[str, Any]:
    params: dict[str, Any] = {}
    for key, value in request.query_params.multi_items():
        if key in params:
            existing = params[key]
            if isinstance(existing, list):
                existing.append(value)
            else:
                params[key] = [existing, value]
        else:
            params[key] = value
    return params


def _template_context(request: Request) -> dict[str, Any]:
    controls = parse_controls(_params_from_request(request))
    results = build_results(controls)
    chart_payload = {
        "years": results.years,
        "scale": controls.scale,
        "denomination": controls.denomination,
        "datasets": results.datasets,
    }
    return {
        "request": request,
        "results": results,
        "series": SERIES,
        "min_year": MIN_YEAR,
        "max_year": MAX_YEAR,
        "min_amount": MIN_AMOUNT,
        "max_amount": MAX_AMOUNT,
        "chart_json": json.dumps(chart_payload),
    }


@app.get("/health")
def health() -> dict[str, bool]:
    return {"ok": True}


@app.get("/", response_class=HTMLResponse)
async def index(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request,
        "index.html",
        _template_context(request),
    )


@app.get("/results", response_class=HTMLResponse)
async def results(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request,
        "partials/results.html",
        _template_context(request),
    )
