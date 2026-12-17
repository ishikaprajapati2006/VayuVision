
from datetime import datetime, timezone
import math


def evaluate_reliability(
    station_distance_km: float | None,
    observed_at: datetime | None,
    now: datetime | None = None,
    is_available: bool = True,
) -> dict:

    if not is_available or observed_at is None:
        return {
            "classification": "UNAVAILABLE",
            "freshness": "UNKNOWN",
            "distance_category": "UNKNOWN",
            "age_minutes": None,
            "reasons": ["No valid reading available."]
        }

    if station_distance_km is None:
        raise ValueError("Station distance is required.")

    if not math.isfinite(station_distance_km):
        raise ValueError("Distance must be finite.")

    if station_distance_km < 0:
        raise ValueError("Distance cannot be negative.")

    if observed_at.tzinfo is None:
        raise ValueError("Observation timestamp must include timezone.")

    if now is None:
        now = datetime.now(timezone.utc)

    if now.tzinfo is None:
        raise ValueError("Current timestamp must include timezone.")

    age_seconds = (now - observed_at).total_seconds()

    if age_seconds < 0:
        raise ValueError("Observation timestamp cannot be in the future.")

    age_minutes = age_seconds / 60

    # Evaluate distance
    if station_distance_km <= 1:
        distance_category = "NEARBY"
    elif station_distance_km <= 5:
        distance_category = "MODERATE"
    else:
        distance_category = "DISTANT"

    # Evaluate freshness
    if age_minutes <= 30:
        freshness = "FRESH"
    elif age_minutes <= 120:
        freshness = "AGING"
    else:
        freshness = "STALE"

    # Combine distance and freshness
    if distance_category == "NEARBY" and freshness == "FRESH":
        classification = "HIGH"

    elif (
        distance_category in ("NEARBY", "MODERATE")
        and freshness in ("FRESH", "AGING")
    ):
        classification = "MEDIUM"

    else:
        classification = "LOW"

    reasons = [
        f"Station distance: {distance_category}",
        f"Reading freshness: {freshness}"
    ]

    if classification == "LOW":
        reasons.append(
            "Distance or reading age limits confidence."
        )

    return {
        "classification": classification,
        "freshness": freshness,
        "distance_category": distance_category,
        "age_minutes": round(age_minutes, 2),
        "reasons": reasons
    }
