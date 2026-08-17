from app.calc.gap import build_gap_callout
from app.calc.rates import default_visible


def test_compares_lowest_vs_highest_visible_series():
    visible = {
        **default_visible(),
        "cola": True,
        "m2": True,
        "btc": True,
        "spy": False,
        "house": False,
        "iphone": False,
    }
    result = build_gap_callout(
        visible,
        {"cola": 100000, "m2": 200000, "btc": 999999},
    )
    assert "COLA" in result["headline"]
    assert "Bitcoin" in result["headline"]
    assert "×" in result["detail"]


def test_falls_back_when_only_cola_and_spy_are_on():
    visible = {
        **default_visible(),
        "cola": True,
        "m2": False,
        "btc": False,
        "spy": True,
        "house": False,
        "iphone": False,
    }
    result = build_gap_callout(visible, {"cola": 100000, "spy": 500000})
    assert "SPY" in result["headline"]


def test_single_series_has_no_gap_language():
    visible = {
        **default_visible(),
        "cola": True,
        "m2": False,
        "btc": False,
        "spy": False,
        "house": False,
        "iphone": False,
    }
    result = build_gap_callout(visible, {"cola": 150000})
    detail = result["detail"].lower()
    assert "gap" not in detail
    assert "×" not in detail
    assert "x " not in detail
