
import pytest

from backend.app.distance import calculate_distance_km


def test_same_location():
    distance = calculate_distance_km(
        26.2183, 78.1828,
        26.2183, 78.1828
    )

    assert distance == pytest.approx(0.0)


def test_distance_is_positive():
    distance = calculate_distance_km(
        26.2183, 78.1828,
        26.2200, 78.1850
    )

    assert distance > 0


def test_invalid_latitude():
    with pytest.raises(ValueError):
        calculate_distance_km(
            95, 78.1828,
            26.2200, 78.1850
        )
