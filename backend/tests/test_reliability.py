
from datetime import datetime, timedelta, timezone

import pytest

from backend.app.reliability import evaluate_reliability


NOW = datetime(2026, 12, 17, 10, 0, tzinfo=timezone.utc)


def test_high_reliability():
    result = evaluate_reliability(
        station_distance_km=0.5,
        observed_at=NOW - timedelta(minutes=10),
        now=NOW
    )

    assert result["classification"] == "HIGH"


def test_medium_reliability():
    result = evaluate_reliability(
        station_distance_km=3,
        observed_at=NOW - timedelta(minutes=20),
        now=NOW
    )

    assert result["classification"] == "MEDIUM"


def test_low_reliability():
    result = evaluate_reliability(
        station_distance_km=8,
        observed_at=NOW - timedelta(hours=4),
        now=NOW
    )

    assert result["classification"] == "LOW"


def test_unavailable_reading():
    result = evaluate_reliability(
        station_distance_km=None,
        observed_at=None,
        now=NOW,
        is_available=False
    )

    assert result["classification"] == "UNAVAILABLE"


def test_future_timestamp_rejected():
    with pytest.raises(ValueError):
        evaluate_reliability(
            station_distance_km=1,
            observed_at=NOW + timedelta(minutes=10),
            now=NOW
        )


def test_negative_distance_rejected():
    with pytest.raises(ValueError):
        evaluate_reliability(
            station_distance_km=-2,
            observed_at=NOW,
            now=NOW
        )
