from __future__ import annotations

from .rates import Denomination


def format_dollars(value: float) -> str:
    if value >= 1e12:
        return "$" + f"{value / 1e12:.1f}" + "T"
    if value >= 1e9:
        return "$" + f"{value / 1e9:.1f}" + "B"
    if value >= 1e6:
        return "$" + f"{value / 1e6:.1f}" + "M"
    if value >= 1e3:
        return "$" + str(round(value / 1e3)) + "k"
    return "$" + f"{value:,.0f}"


def format_full_dollars(value: float) -> str:
    return "$" + f"{round(value):,}"


def format_btc(value: float) -> str:
    if value != value or value in (float("inf"), float("-inf")):  # NaN/inf
        return "—"
    abs_v = abs(value)
    if abs_v >= 1000:
        return f"{value:.0f} BTC"
    if abs_v >= 1:
        return f"{value:.2f} BTC"
    if abs_v >= 0.01:
        return f"{value:.4f} BTC"
    if abs_v >= 0.0001:
        return f"{value:.6f} BTC"
    return f"{round(value * 1e8):,} sats"


def format_full_btc(value: float) -> str:
    if value != value or value in (float("inf"), float("-inf")):
        return "—"
    abs_v = abs(value)
    if abs_v >= 1:
        return f"{value:,.4f}".rstrip("0").rstrip(".") + " BTC"
    if abs_v >= 0.0001:
        return f"{value:,.6f}".rstrip("0").rstrip(".") + " BTC"
    return f"{round(value * 1e8):,} sats"


def format_axis_value(value: float, denomination: Denomination) -> str:
    return format_btc(value) if denomination == "btc" else format_dollars(value)


def format_full_value(value: float, denomination: Denomination) -> str:
    return (
        format_full_btc(value) if denomination == "btc" else format_full_dollars(value)
    )
