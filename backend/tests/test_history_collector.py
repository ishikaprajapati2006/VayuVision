import pytest

from backend.app import history_collector


def test_collect_creates_snapshot(monkeypatch):
    fake_data = {
        "records": [
            {"station": "Station A", "pollutant_id": "PM2.5",
             "avg_value": "50"}
        ],
        "total": 100,
        "offset": 0
    }

    monkeypatch.setattr(
        history_collector,
        "fetch_aqi_records",
        lambda limit, offset: fake_data
    )

    result = history_collector.collect_aqi_snapshot()

    assert result["record_count"] == 1
    assert result["source"] == "data.gov.in"
    assert result["api_total"] == 100
    assert result["records"] == fake_data["records"]


def test_collect_passes_pagination(monkeypatch):
    captured = {}

    def fake_fetch(limit, offset):
        captured["limit"] = limit
        captured["offset"] = offset
        return {"records": [], "total": 200, "offset": offset}

    monkeypatch.setattr(
        history_collector,
        "fetch_aqi_records",
        fake_fetch
    )

    history_collector.collect_aqi_snapshot(
        limit=50,
        offset=100
    )

    assert captured["limit"] == 50
    assert captured["offset"] == 100


def test_collect_rejects_invalid_records(monkeypatch):
    monkeypatch.setattr(
        history_collector,
        "fetch_aqi_records",
        lambda limit, offset: {"records": "invalid"}
    )

    with pytest.raises(RuntimeError):
        history_collector.collect_aqi_snapshot()