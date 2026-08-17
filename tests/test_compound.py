from app.calc.compound import compound_series
from app.calc.rates import COLA_RATES, YEARS


def test_returns_start_amount_at_start_year():
    result = compound_series(100000, COLA_RATES, YEARS, 2006, 2006)
    assert result["years"] == [2006]
    assert result["values"] == [100000]


def test_compounds_one_year_of_cola():
    result = compound_series(100000, COLA_RATES, YEARS, 2006, 2007)
    assert result["values"][0] == 100000
    assert result["values"][1] == round(100000 * 1.033)
