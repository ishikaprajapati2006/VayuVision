import pytest
from datetime import datetime, timezone

from backend.app.history import create_snapshot


def test_snapshot_preserves_records():
    records = [{"station": "Station A", "avg_value": "50"}]

    result = create_snapshot(records)

    assert result["record_count"] == 1
    assert result["records"] == records


def test_snapshot_has_fetch_timestamp():
    result = create_snapshot([])

    assert "fetched_at" in result
    assert result["fetched_at"]


def test_snapshot_uses_utc_timestamp():
    result = create_snapshot([])

    timestamp = datetime.fromisoformat(result["fetched_at"])

    assert timestamp.tzinfo is not None


def test_snapshot_accepts_custom_timestamp():
    custom_time = datetime(2026, 12, 17, 17, 0, tzinfo=timezone.utc)

    result = create_snapshot([], fetched_at=custom_time)

    assert result["fetched_at"] == custom_time.isoformat()


def test_snapshot_rejects_invalid_records():
    with pytest.raises(ValueError):
        create_snapshot("invalid")


def test_snapshot_rejects_naive_timestamp():
    naive_time = datetime(2026, 12, 17, 17, 0)

    with pytest.raises(ValueError):
        create_snapshot([], fetched_at=naive_time)