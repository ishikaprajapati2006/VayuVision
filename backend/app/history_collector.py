
from backend.app.aqi_provider import fetch_aqi_records
from backend.app.history import create_snapshot


def collect_aqi_snapshot(limit=100, offset=0):
    """
    Fetch AQI pollutant records and create a timestamped snapshot.
    """

    data = fetch_aqi_records(
        limit=limit,
        offset=offset
    )

    records = data.get("records")

    if not isinstance(records, list):
        raise RuntimeError("Invalid records received from AQI provider.")

    snapshot = create_snapshot(records)

    snapshot["source"] = "data.gov.in"
    snapshot["api_total"] = data.get("total")
    snapshot["offset"] = data.get("offset", offset)

    return snapshot
