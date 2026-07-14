from app.calc.cagr import cagr, format_cagr


def test_returns_null_when_years_is_zero():
    assert cagr(100000, 150000, 0) is None


def test_computes_100_percent_cagr_over_one_year():
    assert cagr(100, 200, 1) == 1


def test_computes_10_percent_cagr_over_two_years():
    assert abs(cagr(100, 121, 2) - 0.1) < 1e-10


def test_formats_positive_rates_with_plus_sign():
    assert format_cagr(0.123) == "+12.3%"


def test_formats_null_as_em_dash():
    assert format_cagr(None) == "—"
