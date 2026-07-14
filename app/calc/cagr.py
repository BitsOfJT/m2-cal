from __future__ import annotations


def cagr(start_value: float, end_value: float, years: int) -> float | None:
    if years <= 0:
        return None
    if start_value <= 0 or end_value <= 0:
        return None
    return (end_value / start_value) ** (1 / years) - 1


def format_cagr(rate: float | None) -> str:
    if rate is None:
        return "—"
    pct = rate * 100
    sign = "+" if pct > 0 else ""
    return f"{sign}{pct:.1f}%"
