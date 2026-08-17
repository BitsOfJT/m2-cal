from __future__ import annotations

from .rates import BTC_RATES, YEARS

BTC_USD_ANCHOR_YEAR = 2010
BTC_USD_ANCHOR_PRICE = 0.3


def build_btc_usd_prices(
    rates: list[float] | None = None,
    years: list[int] | None = None,
    anchor_year: int = BTC_USD_ANCHOR_YEAR,
    anchor_price: float = BTC_USD_ANCHOR_PRICE,
) -> list[float]:
    rates = BTC_RATES if rates is None else rates
    years = YEARS if years is None else years
    try:
        anchor_idx = years.index(anchor_year)
    except ValueError as exc:
        raise ValueError("Anchor year not in series") from exc

    prices = [0.0] * len(years)
    prices[anchor_idx] = anchor_price

    for i in range(anchor_idx, len(years) - 1):
        prices[i + 1] = prices[i] * (1 + rates[i] / 100)

    for i in range(anchor_idx, 0, -1):
        divisor = 1 + rates[i - 1] / 100
        prices[i - 1] = prices[i] if divisor == 0 else prices[i] / divisor

    return prices


def denominate_in_btc(
    dollar_values: list[float],
    btc_usd_prices: list[float],
) -> list[float]:
    if len(dollar_values) != len(btc_usd_prices):
        raise ValueError("Series length mismatch")
    return [dollars / price for dollars, price in zip(dollar_values, btc_usd_prices)]


def slice_prices_for_window(
    full_prices: list[float],
    years: list[int],
    start_year: int,
    end_year: int,
) -> list[float]:
    try:
        start_idx = years.index(start_year)
        end_idx = years.index(end_year)
    except ValueError as exc:
        raise ValueError("Invalid year range") from exc
    if end_idx < start_idx:
        raise ValueError("Invalid year range")
    return full_prices[start_idx : end_idx + 1]
