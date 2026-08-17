from app.calc.view_model import parse_controls


def test_defaults():
    controls = parse_controls({})
    assert controls.amount == 100_000
    assert controls.start_year == 2006
    assert controls.end_year == 2026
    assert controls.scale == "log"
    assert controls.denomination == "usd"
    assert controls.visible["cola"] is True
    assert controls.visible["spy"] is False


def test_clamps_amount_and_swaps_years():
    controls = parse_controls(
        {"amount": "-50", "start_year": "2020", "end_year": "2010"}
    )
    assert controls.amount == 0
    assert controls.start_year == 2010
    assert controls.end_year == 2020


def test_empty_series_forces_cola():
    controls = parse_controls({"series": []})
    assert controls.visible["cola"] is True
    assert not any(v for k, v in controls.visible.items() if k != "cola")
