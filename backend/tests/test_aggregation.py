
import pytest

from backend.app.aggregation import aggregate_station_records


def make_record(
    pollutant="PM2.5",
    avg="50",
    station="Station A",
    city="Bhopal",
    timestamp="17-12-2026 13:00:00"
):
    return {
        "country": "India",
        "state": "Madhya Pradesh",
        "city": city,
        "station": station,
        "latitude": "23.2599",
        "longitude": "77.4126",
        "pollutant_id": pollutant,
        "min_value": "40",
        "max_value": "60",
        "avg_value": avg,
        "last_update": timestamp
    }


def test_groups_multiple_pollutants():
    records = [
        make_record("PM2.5", "50"),
        make_record("PM10", "80")
    ]

    result = aggregate_station_records(records)

    assert len(result) == 1
    assert "PM2.5" in result[0]["pollutants"]
    assert "PM10" in result[0]["pollutants"]


def test_separates_different_stations():
    records = [
        make_record(station="Station A"),
        make_record(station="Station B")
    ]

    result = aggregate_station_records(records)

    assert len(result) == 2


def test_missing_value_remains_none():
    records = [
        make_record(avg="")
    ]

    result = aggregate_station_records(records)

    assert result[0]["pollutants"]["PM2.5"]["avg_value"] is None


def test_different_timestamps_are_flagged():
    records = [
        make_record("PM2.5", timestamp="17-12-2026 13:00:00"),
        make_record("PM10", timestamp="17-12-2026 12:00:00")
    ]

    result = aggregate_station_records(records)

    assert result[0]["timestamp_consistent"] is False
    assert len(result[0]["observation_times"]) == 2


def test_invalid_numeric_value_is_flagged():
    records = [
        make_record(avg="invalid")
    ]

    result = aggregate_station_records(records)

    assert "PM2.5" not in result[0]["pollutants"]
    assert any("Invalid numeric value" in reason
               for reason in result[0]["reasons"])


def test_duplicate_pollutant_is_flagged():
    records = [
        make_record("PM2.5", "50"),
        make_record("PM2.5", "55")
    ]

    result = aggregate_station_records(records)

    assert result[0]["pollutants"]["PM2.5"]["avg_value"] == 50.0
    assert any("Duplicate pollutant" in reason
               for reason in result[0]["reasons"])


def test_invalid_input_is_rejected():
    with pytest.raises(ValueError):
        aggregate_station_records("invalid")


def test_empty_records_return_empty_list():
    assert aggregate_station_records([]) == []

