from app.calc.btc_price import (
    BTC_USD_ANCHOR_PRICE,
    build_btc_usd_prices,
    denominate_in_btc,
)
from app.calc.rates import BTC_RATES, YEARS


def test_anchors_2010_at_thirty_cents():
    prices = build_btc_usd_prices()
    assert prices[YEARS.index(2010)] == BTC_USD_ANCHOR_PRICE


def test_applies_2010_to_2011_return():
    prices = build_btc_usd_prices()
    idx_2011 = YEARS.index(2011)
    expected = 0.3 * (1 + BTC_RATES[4] / 100)
    assert abs(prices[idx_2011] - expected) < 1e-5


def test_stays_flat_through_pre_market_zero_return_years():
    prices = build_btc_usd_prices()
    assert abs(prices[YEARS.index(2006)] - 0.3) < 1e-10
    assert abs(prices[YEARS.index(2009)] - 0.3) < 1e-10


def test_denominate_divides_dollars_by_btc_usd_price():
    assert denominate_in_btc([100, 200], [50, 100]) == [2, 2]
