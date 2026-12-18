
from backend.app.distance import calculate_distance_km


def find_nearest_station(ground, stations):
    """
    Find the nearest monitoring station for a ground.
    """

    if not stations:
        return None

    ground_lat = float(ground["latitude"])
    ground_lon = float(ground["longitude"])

    nearest_station = None
    minimum_distance = float("inf")

    for station in stations:
        try:
            station_lat = float(station["latitude"])
            station_lon = float(station["longitude"])

            distance = calculate_distance_km(
                ground_lat,
                ground_lon,
                station_lat,
                station_lon
            )

            if distance < minimum_distance:
                minimum_distance = distance

                nearest_station = {
                    "station_name": station["station"],
                    "city": station.get("city"),
                    "latitude": station_lat,
                    "longitude": station_lon,
                    "distance_km": round(distance, 2)
                }

        except (KeyError, TypeError, ValueError):
            continue

    return nearest_station
