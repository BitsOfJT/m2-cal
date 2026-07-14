from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Mapping

from .btc_price import (
    build_btc_usd_prices,
    denominate_in_btc,
    slice_prices_for_window,
)
from .cagr import cagr, format_cagr
from .compound import compound_series
from .gap import build_gap_callout
from .rates import (
    DEFAULT_AMOUNT,
    MAX_AMOUNT,
    MAX_YEAR,
    MIN_AMOUNT,
    MIN_YEAR,
    SERIES,
    SERIES_KEYS,
    YEARS,
    Denomination,
    ScaleMode,
    VisibleSeries,
    default_visible,
)

FULL_BTC_USD_PRICES = build_btc_usd_prices()


@dataclass
class Controls:
    amount: int
    start_year: int
    end_year: int
    visible: VisibleSeries
    scale: ScaleMode
    denomination: Denomination


@dataclass
class CagrRow:
    key: str
    label: str
    color_class: str
    rate: float | None
    rate_display: str


@dataclass
class ResultsVM:
    controls: Controls
    years: list[int]
    datasets: list[dict[str, Any]]
    cagr_rows: list[CagrRow]
    gap: dict[str, str]
    chart_unit: str


def _as_int(value: Any, default: int) -> int:
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


def _first(
    params: Mapping[str, Any],
    key: str,
    default: Any = None,
) -> Any:
    if key not in params:
        return default
    value = params.get(key)
    if isinstance(value, (list, tuple)):
        return value[0] if value else default
    return value


def _all_values(params: Mapping[str, Any], key: str) -> list[str]:
    if key not in params:
        return []
    value = params.get(key)
    if value is None:
        return []
    if isinstance(value, (list, tuple)):
        return [str(v) for v in value]
    return [str(value)]


def parse_controls(params: Mapping[str, Any]) -> Controls:
    amount = _as_int(_first(params, "amount", DEFAULT_AMOUNT), DEFAULT_AMOUNT)
    amount = max(MIN_AMOUNT, min(MAX_AMOUNT, amount))

    start_year = _as_int(_first(params, "start_year", MIN_YEAR), MIN_YEAR)
    end_year = _as_int(_first(params, "end_year", MAX_YEAR), MAX_YEAR)
    start_year = max(MIN_YEAR, min(MAX_YEAR, start_year))
    end_year = max(MIN_YEAR, min(MAX_YEAR, end_year))
    if start_year > end_year:
        start_year, end_year = end_year, start_year

    selected = {k for k in _all_values(params, "series") if k in SERIES_KEYS}
    if "series" not in params:
        visible = default_visible()
    else:
        visible = {key: key in selected for key in SERIES_KEYS}
        if not any(visible.values()):
            visible["cola"] = True

    scale_raw = str(_first(params, "scale", "log") or "log")
    scale: ScaleMode = "linear" if scale_raw == "linear" else "log"

    denom_raw = str(_first(params, "denomination", "usd") or "usd")
    denomination: Denomination = "btc" if denom_raw == "btc" else "usd"

    return Controls(
        amount=amount,
        start_year=start_year,
        end_year=end_year,
        visible=visible,
        scale=scale,
        denomination=denomination,
    )


def build_results(controls: Controls) -> ResultsVM:
    window_prices = slice_prices_for_window(
        FULL_BTC_USD_PRICES,
        YEARS,
        controls.start_year,
        controls.end_year,
    )

    display_by_key: dict[str, dict[str, list]] = {}
    years: list[int] = []
    for series in SERIES:
        usd = compound_series(
            controls.amount,
            series["rates"],
            YEARS,
            controls.start_year,
            controls.end_year,
        )
        years = usd["years"]
        if controls.denomination == "btc":
            display_by_key[series["key"]] = {
                "years": usd["years"],
                "values": denominate_in_btc(usd["values"], window_prices),
            }
        else:
            display_by_key[series["key"]] = usd

    datasets: list[dict[str, Any]] = []
    for series in SERIES:
        key = series["key"]
        if not controls.visible.get(key):
            continue
        points = display_by_key[key]
        datasets.append(
            {
                "key": key,
                "label": (
                    series["chart_label_btc"]
                    if controls.denomination == "btc"
                    else series["chart_label_usd"]
                ),
                "borderColorVar": f"--series-{key}",
                "data": points["values"],
            }
        )

    periods = controls.end_year - controls.start_year
    cagr_rows: list[CagrRow] = []
    ends: dict[str, float] = {}
    for series in SERIES:
        key = series["key"]
        if not controls.visible.get(key):
            continue
        values = display_by_key[key]["values"]
        ends[key] = values[-1]
        rate = cagr(values[0], values[-1], periods)
        cagr_rows.append(
            CagrRow(
                key=key,
                label=series["label"],
                color_class=series["color_class"],
                rate=rate,
                rate_display=format_cagr(rate),
            )
        )

    gap = build_gap_callout(controls.visible, ends, controls.denomination)

    return ResultsVM(
        controls=controls,
        years=years,
        datasets=datasets,
        cagr_rows=cagr_rows,
        gap=gap,
        chart_unit="BTC" if controls.denomination == "btc" else "USD",
    )


def controls_to_query(controls: Controls) -> dict[str, Any]:
    """Useful for tests / link building."""
    series = [k for k, on in controls.visible.items() if on]
    return {
        "amount": controls.amount,
        "start_year": controls.start_year,
        "end_year": controls.end_year,
        "series": series,
        "scale": controls.scale,
        "denomination": controls.denomination,
    }


def cagr_grid_class(count: int) -> str:
    if count >= 5:
        return "sm:grid-cols-3 lg:grid-cols-6"
    if count == 4:
        return "sm:grid-cols-2 lg:grid-cols-4"
    if count == 3:
        return "sm:grid-cols-3"
    if count == 2:
        return "sm:grid-cols-2"
    return "sm:grid-cols-1"
