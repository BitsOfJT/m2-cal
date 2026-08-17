from __future__ import annotations

from typing import Literal, TypedDict

YEARS: list[int] = [
    2006,
    2007,
    2008,
    2009,
    2010,
    2011,
    2012,
    2013,
    2014,
    2015,
    2016,
    2017,
    2018,
    2019,
    2020,
    2021,
    2022,
    2023,
    2024,
    2025,
    2026,
]

COLA_RATES = [
    3.3,
    2.3,
    5.8,
    0.0,
    0.0,
    3.6,
    1.7,
    1.5,
    1.7,
    0.0,
    0.3,
    2.0,
    2.8,
    1.6,
    1.3,
    5.9,
    8.7,
    3.2,
    2.5,
    2.8,
    2.5,
]

M2_RATES = [
    4.5,
    5.7,
    7.1,
    7.9,
    2.5,
    9.8,
    7.5,
    4.9,
    6.0,
    5.6,
    7.1,
    4.3,
    3.5,
    5.5,
    24.8,
    12.5,
    0.5,
    -3.5,
    1.5,
    4.0,
    5.5,
]

BTC_RATES = [
    0,
    0,
    0,
    0,
    385.4,
    1437.4,
    193.3,
    5463.0,
    -57.6,
    34.4,
    123.8,
    1369.0,
    -73.5,
    92.0,
    303.1,
    59.7,
    -64.3,
    155.4,
    121.0,
    -6.3,
    -27.0,
]

# SPY total return approx (price + dividends), calendar year.
SPY_RATES = [
    15.85,
    5.14,
    -36.81,
    26.37,
    15.05,
    1.9,
    15.99,
    32.3,
    13.46,
    1.25,
    12.0,
    21.7,
    -4.56,
    31.22,
    18.37,
    28.75,
    -18.17,
    26.19,
    24.89,
    17.72,
    10.82,
]

# NAR U.S. median existing-home price YoY; 2025–26 from Case-Shiller trend.
HOUSE_RATES = [
    1.3,
    -1.8,
    -9.8,
    -12.3,
    0.3,
    -4.0,
    6.4,
    11.5,
    6.0,
    6.5,
    5.9,
    5.6,
    5.1,
    3.9,
    8.6,
    20.9,
    8.2,
    0.9,
    4.5,
    2.2,
    2.0,
]

# Base (non-Pro) iPhone U.S. launch starting MSRP path.
IPHONE_RATES = [
    0,
    -60.12,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    226.13,
    7.7,
    7.15,
    -6.68,
    14.31,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
]

MIN_YEAR = 2006
MAX_YEAR = 2026
MIN_AMOUNT = 0
MAX_AMOUNT = 10_000_000
DEFAULT_AMOUNT = 100_000

SERIES_KEYS = ("cola", "m2", "spy", "house", "iphone", "btc")

SeriesKey = Literal["cola", "m2", "spy", "house", "iphone", "btc"]
ScaleMode = Literal["linear", "log"]
Denomination = Literal["usd", "btc"]
VisibleSeries = dict[str, bool]


class SeriesMeta(TypedDict):
    key: SeriesKey
    label: str
    short_label: str
    color_class: str
    border_color: str
    chart_label_usd: str
    chart_label_btc: str
    rates: list[float]
    default_visible: bool
    blurb: str


SERIES: list[SeriesMeta] = [
    {
        "key": "cola",
        "label": "COLA",
        "short_label": "COLA",
        "color_class": "text-[color:var(--series-cola)]",
        "border_color": "var(--series-cola)",
        "chart_label_usd": "COLA-indexed income",
        "chart_label_btc": "COLA purchasing power (BTC)",
        "rates": COLA_RATES,
        "default_visible": True,
        "blurb": (
            "Tracks official Cost-of-Living Adjustments. Patches retail CPI, "
            "but misses broader capital expansion."
        ),
    },
    {
        "key": "m2",
        "label": "M2",
        "short_label": "M2",
        "color_class": "text-[color:var(--series-m2)]",
        "border_color": "var(--series-m2)",
        "chart_label_usd": "M2-indexed income",
        "chart_label_btc": "M2 purchasing power (BTC)",
        "rates": M2_RATES,
        "default_visible": True,
        "blurb": (
            "U.S. broad money supply growth. If earnings do not keep pace, "
            "your slice of the macro pie shrinks."
        ),
    },
    {
        "key": "spy",
        "label": "SPY",
        "short_label": "SPY",
        "color_class": "text-[color:var(--series-spy)]",
        "border_color": "var(--series-spy)",
        "chart_label_usd": "SPY total return",
        "chart_label_btc": "SPY in BTC terms",
        "rates": SPY_RATES,
        "default_visible": False,
        "blurb": (
            "S&P 500 via SPY, approximate total return (price + dividends). "
            "The default equity benchmark for U.S. savers."
        ),
    },
    {
        "key": "house",
        "label": "U.S. home",
        "short_label": "Home",
        "color_class": "text-[color:var(--series-house)]",
        "border_color": "var(--series-house)",
        "chart_label_usd": "U.S. median home",
        "chart_label_btc": "Home price in BTC",
        "rates": HOUSE_RATES,
        "default_visible": False,
        "blurb": (
            "NAR median existing-home price path — the average American house "
            "as an asset class."
        ),
    },
    {
        "key": "iphone",
        "label": "iPhone",
        "short_label": "iPhone",
        "color_class": "text-[color:var(--series-iphone)]",
        "border_color": "var(--series-iphone)",
        "chart_label_usd": "iPhone sticker price",
        "chart_label_btc": "iPhone price in BTC",
        "rates": IPHONE_RATES,
        "default_visible": False,
        "blurb": (
            "Base iPhone launch starting price. Contract-era $199 stickers, "
            "then unsubsidized retail from the iPhone 7 onward."
        ),
    },
    {
        "key": "btc",
        "label": "Bitcoin",
        "short_label": "BTC",
        "color_class": "text-[color:var(--series-btc)]",
        "border_color": "var(--series-btc)",
        "chart_label_usd": "Bitcoin stake",
        "chart_label_btc": "Bitcoin stack (BTC)",
        "rates": BTC_RATES,
        "default_visible": True,
        "blurb": (
            "Cash through 2009, then year-end BTC returns from 2010. "
            "A fixed monetary unit versus wages, money supply, and goods."
        ),
    },
]


def default_visible() -> VisibleSeries:
    return {s["key"]: s["default_visible"] for s in SERIES}
