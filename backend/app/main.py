
from fastapi import FastAPI, HTTPException

from backend.app.aqi_provider import fetch_aqi_records
from backend.app.aggregation import aggregate_station_records
from backend.app.cache import get_cached_data, set_cached_data
from backend.app.grounds import get_all_grounds, get_ground_by_id
from backend.app.station_matcher import find_nearest_station
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from backend.app.auth.router import router as auth_router
app = FastAPI(
    title="VayuVision API",
    description="Air Quality Intelligence and Ground Comparison Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://vayuvision.amplify.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to VayuVision",
        "platform": "Air Quality Intelligence Platform",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "VayuVision Backend"
    }


def get_data_page(limit: int, offset: int):
    """Fetch a page, using cache whenever possible."""

    cache_key = f"aqi_page_{limit}_{offset}"

    cached_data = get_cached_data(cache_key)

    if cached_data is not None:
        return cached_data

    data = fetch_aqi_records(
        limit=limit,
        offset=offset
    )

    if not isinstance(data.get("records"), list):
        raise RuntimeError("Invalid records received from provider.")

    set_cached_data(cache_key, data)

    return data


def fetch_all_records(limit: int, offset: int = 0):
    """Fetch all available pages from the requested offset."""

    all_records = []
    current_offset = offset
    total_records = 0

    while True:
        data = get_data_page(
            limit=limit,
            offset=current_offset
        )

        records = data.get("records", [])

        if not records:
            break

        all_records.extend(records)

        total_records = int(data.get("total") or 0)

        current_offset += len(records)

        if current_offset >= total_records:
            break

    return all_records, total_records


def get_all_stations_cached():
    """Return aggregated stations from cache or fetch and aggregate once."""

    cache_key = "all_aggregated_stations"

    cached_data = get_cached_data(cache_key)

    if cached_data is not None:
        return cached_data

    records, total_records = fetch_all_records(limit=100)

    stations = aggregate_station_records(records)

    result = {
        "stations": stations,
        "total_records": total_records,
        "fetched_records": len(records)
    }

    set_cached_data(cache_key, result)

    return result


@app.get("/api/v1/stations")
def get_stations(
    limit: int = 100,
    offset: int = 0,
    city: str | None = None
):
    if not 1 <= limit <= 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100."
        )

    if offset < 0:
        raise HTTPException(
            status_code=400,
            detail="Offset cannot be negative."
        )

    try:
        if city and city.strip():

            records, total_records = fetch_all_records(
                limit=limit,
                offset=offset
            )

            stations = aggregate_station_records(records)

            requested_city = city.strip().casefold()

            stations = [
                station for station in stations
                if str(station.get("city", "")).strip().casefold()
                == requested_city
            ]

            return {
                "source": "data.gov.in",
                "total_records": total_records,
                "fetched_records": len(records),
                "matched_stations": len(stations),
                "city_filter": city.strip(),
                "cache_ttl_seconds": 300,
                "stations": stations,
                "important_note": (
                    "Values represent pollutant concentrations, "
                    "not official AQI scores. Station readings may "
                    "not represent exact ground-level air quality."
                )
            }

        data = get_data_page(
            limit=limit,
            offset=offset
        )

        records = data.get("records", [])
        stations = aggregate_station_records(records)

        return {
            "source": "data.gov.in",
            "total_records": data.get("total"),
            "fetched_records": len(records),
            "matched_stations": len(stations),
            "city_filter": None,
            "cache_ttl_seconds": 300,
            "stations": stations,
            "important_note": (
                "Values represent pollutant concentrations, "
                "not official AQI scores. Station readings may "
                "not represent exact ground-level air quality."
            )
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve or process air-quality data."
        )


@app.get("/api/v1/grounds")
def get_grounds():
    grounds = get_all_grounds()

    return {
        "total_grounds": len(grounds),
        "grounds": grounds
    }


@app.get("/api/v1/grounds/{ground_id}/nearest-station")
def get_ground_nearest_station(ground_id: str):

    ground = get_ground_by_id(ground_id)

    if ground is None:
        raise HTTPException(
            status_code=404,
            detail="Ground not found."
        )

    try:
        cached_data = get_all_stations_cached()

        stations = cached_data["stations"]
        total_records = cached_data["total_records"]
        records_count = cached_data["fetched_records"]

        city_stations = [
            station for station in stations
            if str(station.get("city", "")).strip().casefold()
            == ground["city"].casefold()
        ]

        nearest = find_nearest_station(
            ground,
            city_stations
        )

        if nearest is None:
            raise HTTPException(
                status_code=404,
                detail="No valid monitoring station found."
            )

        return {
            "ground": ground["name"],
            "nearest_station": nearest,
            "stations_considered": len(city_stations),
            "source_records_scanned": records_count,
            "total_source_records": total_records,
            "cache_ttl_seconds": 300,
            "important_note": (
                "Nearest station distance does not guarantee "
                "that its reading represents ground-level air quality."
            )
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Unable to calculate nearest monitoring station."
        )
