
from datetime import datetime, timedelta, timezone

import pytest

from backend.app.comparison import compare_grounds


NOW = datetime(2026, 12, 17, 10, 0, tzinfo=timezone.utc)


def test_compare_multiple_grounds():
    grounds = [
        {
            "name": "Ground A",
            "aqi": 85,
            "station_distance_km": 0.3,
            "observed_at": NOW - timedelta(minutes=5)
        },
        {
            "name": "Ground B",
            "aqi": 65,
            "station_distance_km": 8,
            "observed_at": NOW - timedelta(hours=4)
        }
    ]

    results = compare_grounds(grounds, now=NOW)

    assert len(results) == 2
    assert results[0]["reliability"] == "HIGH"
    assert results[1]["reliability"] == "LOW"


def test_missing_aqi_does_not_mean_zero():
    grounds = [
        {
            "name": "Ground C",
            "aqi": None,
            "station_distance_km": None,
            "observed_at": None,
            "is_available": False
        }
    ]

    results = compare_grounds(grounds, now=NOW)

    assert results[0]["aqi"] is None
    assert results[0]["reliability"] == "UNAVAILABLE"


def test_invalid_aqi_rejected():
    grounds = [
        {
            "name": "Ground A",
            "aqi": 600,
            "station_distance_km": 1,
            "observed_at": NOW
        }
    ]

    with pytest.raises(ValueError):
        compare_grounds(grounds, now=NOW)
