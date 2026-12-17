
from collections import defaultdict
from datetime import datetime


def aggregate_station_records(records):
    """
    Group pollutant records by monitoring station.

    Missing pollutant values remain None.
    Different observation timestamps are preserved.
    """

    if not isinstance(records, list):
        raise ValueError("Records must be a list.")

    stations = defaultdict(lambda: {
        "country": None,
        "state": None,
        "city": None,
        "station": None,
        "latitude": None,
        "longitude": None,
        "pollutants": {},
        "observation_times": set(),
        "reasons": []
    })

    for record in records:

        if not isinstance(record, dict):
            continue

        station_name = record.get("station")
        city = record.get("city")
        state = record.get("state")

        if not station_name or not city or not state:
            continue

        # Station identity
        key = (
            str(state).strip().lower(),
            str(city).strip().lower(),
            str(station_name).strip().lower()
        )

        station = stations[key]

        station["country"] = record.get("country")
        station["state"] = state
        station["city"] = city
        station["station"] = station_name

        # Coordinates
        if station["latitude"] is None:
            station["latitude"] = record.get("latitude")

        if station["longitude"] is None:
            station["longitude"] = record.get("longitude")

        # Observation timestamp
        timestamp = record.get("last_update")

        if timestamp:
            try:
                parsed_time = datetime.strptime(
                    timestamp,
                    "%d-%m-%Y %H:%M:%S"
                )
                station["observation_times"].add(parsed_time)

            except (ValueError, TypeError):
                station["reasons"].append(
                    "Invalid observation timestamp."
                )

        # Pollutant data
        pollutant_id = record.get("pollutant_id")

        if not pollutant_id:
            station["reasons"].append(
                "Pollutant identifier missing."
            )
            continue

        try:
            avg_value = (
                float(record["avg_value"])
                if record.get("avg_value") not in (None, "")
                else None
            )

            min_value = (
                float(record["min_value"])
                if record.get("min_value") not in (None, "")
                else None
            )

            max_value = (
                float(record["max_value"])
                if record.get("max_value") not in (None, "")
                else None
            )

        except (ValueError, TypeError):
            station["reasons"].append(
                f"Invalid numeric value for {pollutant_id}."
            )
            continue

        # Do not overwrite a duplicate pollutant silently
        if pollutant_id in station["pollutants"]:
            station["reasons"].append(
                f"Duplicate pollutant record: {pollutant_id}."
            )
            continue

        station["pollutants"][pollutant_id] = {
            "min_value": min_value,
            "max_value": max_value,
            "avg_value": avg_value
        }

    # Prepare final output
    results = []

    for station in stations.values():

        observation_times = sorted(
            station.pop("observation_times")
        )

        station["observation_times"] = [
            value.strftime("%d-%m-%Y %H:%M:%S")
            for value in observation_times
        ]

        station["timestamp_consistent"] = (
            len(observation_times) == 1
        )

        if not observation_times:
            station["reasons"].append(
                "Observation timestamp unavailable."
            )
        elif len(observation_times) > 1:
            station["reasons"].append(
                "Pollutant records have different observation times."
            )

        station["reasons"] = list(
            dict.fromkeys(station["reasons"])
        )

        results.append(station)

    return results
