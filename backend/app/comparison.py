
from backend.app.reliability import evaluate_reliability


def compare_grounds(grounds: list[dict], now=None) -> list[dict]:
    """
    Compare AQI readings across multiple cricket grounds.

    AQI and data reliability are displayed separately.
    """

    results = []

    for ground in grounds:
        name = ground.get("name")

        if not isinstance(name, str) or not name.strip():
            raise ValueError("Every ground must have a valid name.")

        aqi = ground.get("aqi")

        if aqi is not None:
            if isinstance(aqi, bool) or not isinstance(aqi, (int, float)):
                raise ValueError("AQI must be a number or None.")

            if not 0 <= aqi <= 500:
                raise ValueError("AQI must be between 0 and 500.")

        reliability = evaluate_reliability(
            station_distance_km=ground.get("station_distance_km"),
            observed_at=ground.get("observed_at"),
            now=now,
            is_available=ground.get("is_available", True)
        )

        results.append({
            "ground_name": name,
            "aqi": aqi,
            "reliability": reliability["classification"],
            "freshness": reliability["freshness"],
            "distance_category": reliability["distance_category"],
            "age_minutes": reliability["age_minutes"],
            "station_distance_km": ground.get("station_distance_km"),
            "reasons": reliability["reasons"]
        })

    return results
