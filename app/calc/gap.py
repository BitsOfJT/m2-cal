from __future__ import annotations

from typing import TypedDict

from .format import format_full_value
from .rates import SERIES, Denomination, SeriesKey, VisibleSeries


class GapCallout(TypedDict):
    headline: str
    detail: str


GapEnds = dict[str, float]


def _gap_pair(
    left_label: str,
    left_value: float,
    right_label: str,
    right_value: float,
    denomination: Denomination,
) -> GapCallout:
    gap = abs(right_value - left_value)
    if left_value > 0:
        multiple = right_value / left_value
    elif right_value > 0:
        multiple = float("inf")
    else:
        multiple = 1.0
    multiple_text = f"{multiple:.1f}×" if multiple != float("inf") else "—"
    fmt = lambda n: format_full_value(n, denomination)

    return {
        "headline": (
            f"{left_label} ends at {fmt(left_value)}; "
            f"{right_label} would need {fmt(right_value)}."
        ),
        "detail": f"A {fmt(gap)} gap ({multiple_text}).",
    }


def build_gap_callout(
    visible: VisibleSeries,
    ends: GapEnds,
    denomination: Denomination = "usd",
) -> GapCallout:
    entries = [
        {"label": s["label"], "value": ends[s["key"]]}
        for s in SERIES
        if visible.get(s["key"]) and s["key"] in ends and ends[s["key"]] is not None
    ]

    if len(entries) == 0:
        return {
            "headline": "No series selected.",
            "detail": "Turn on at least one track to see results.",
        }

    if len(entries) == 1:
        return {
            "headline": (
                f"{entries[0]['label']} track ends at "
                f"{format_full_value(entries[0]['value'], denomination)}."
            ),
            "detail": "Toggle another series to compare outcomes.",
        }

    sorted_entries = sorted(entries, key=lambda e: e["value"])
    low = sorted_entries[0]
    high = sorted_entries[-1]
    return _gap_pair(
        low["label"],
        low["value"],
        high["label"],
        high["value"],
        denomination,
    )
