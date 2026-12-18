
import pytest

from backend.app.station_matcher import find_nearest_station


def test_finds_nearest_station():
    ground = {
        "latitude": 0.0,
        "longitude": 0.0
    }

    stations = [
        {
            "station": "Station A",
            "city": "Test City",
            "latitude": 0.0,
            "longitude": 2.0
        },
        {
            "station": "Station B",
            "city": "Test City",
            "latitude": 0.0,
            "longitude": 1.0
        }
    ]

    result = find_nearest_station(ground, stations)

    assert result["station_name"] == "Station B"
    assert result["distance_km"] == pytest.approx(111.19, abs=0.1)


def test_returns_none_when_no_stations():
    ground = {
        "latitude": 0.0,
        "longitude": 0.0
    }

    assert find_nearest_station(ground, []) is None


def test_skips_invalid_station():
    ground = {
        "latitude": 0.0,
        "longitude": 0.0
    }

    stations = [
        {
            "station": "Invalid Station",
            "latitude": "invalid",
            "longitude": "invalid"
        },
        {
            "station": "Valid Station",
            "latitude": 0.0,
            "longitude": 1.0
        }
    ]

    result = find_nearest_station(ground, stations)

    assert result["station_name"] == "Valid Station"
