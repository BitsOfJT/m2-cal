from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"ok": True}


def test_index_renders_defaults():
    response = client.get("/")
    assert response.status_code == 200
    assert "Income debasement calculator" in response.text
    assert 'id="chart-data"' in response.text
    assert "[GAP]" in response.text


def test_results_partial_with_query():
    response = client.get(
        "/results",
        params={
            "amount": 50000,
            "start_year": 2010,
            "end_year": 2020,
            "series": ["cola", "m2"],
            "scale": "linear",
            "denomination": "usd",
        },
    )
    assert response.status_code == 200
    assert 'id="growth-chart"' in response.text
    assert "chart-data" in response.text
    assert "COLA" in response.text
