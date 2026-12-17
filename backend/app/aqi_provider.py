
import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("DATA_GOV_API_KEY")

RESOURCE_ID = "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
API_URL = f"https://api.data.gov.in/resource/{RESOURCE_ID}"

MAX_LIMIT = 100


def fetch_aqi_records(limit=10, offset=0):
    """
    Fetch AQI pollutant records from data.gov.in.
    Supports pagination using limit and offset.
    """

    if not API_KEY:
        raise RuntimeError(
            "DATA_GOV_API_KEY is missing. Check your .env file."
        )

    if not isinstance(limit, int) or isinstance(limit, bool):
        raise ValueError("Limit must be an integer.")

    if not 1 <= limit <= MAX_LIMIT:
        raise ValueError("Limit must be between 1 and 100.")

    if not isinstance(offset, int) or isinstance(offset, bool):
        raise ValueError("Offset must be an integer.")

    if offset < 0:
        raise ValueError("Offset cannot be negative.")

    params = {
        "api-key": API_KEY,
        "format": "json",
        "offset": offset,
        "limit": limit
    }

    try:
        print(f"Fetching records: offset={offset}, limit={limit}")

        response = requests.get(
            API_URL,
            params=params,
            headers={
                "User-Agent": "curl/8.23.0",
                "Connection": "close"
            },
            timeout=(10, 30)
        )

        response.raise_for_status()

        data = response.json()

        if not isinstance(data, dict):
            raise RuntimeError("Unexpected API response format.")

        records = data.get("records")

        if not isinstance(records, list):
            raise RuntimeError("Invalid records format.")

        return data

    except requests.exceptions.Timeout:
        raise RuntimeError("API request timed out.")

    except requests.exceptions.HTTPError as error:
        raise RuntimeError(
            f"API returned HTTP {error.response.status_code}."
        )

    except requests.exceptions.RequestException:
        raise RuntimeError("Unable to connect to data.gov.in.")

    except ValueError:
        raise RuntimeError("API returned invalid JSON data.")


if __name__ == "__main__":

    try:
        result = fetch_aqi_records(limit=100, offset=0)

        records = result.get("records", [])

        print("\nAPI connection successful!")
        print("Total available:", result.get("total"))
        print("Offset:", result.get("offset"))
        print("Records received:", len(records))

        if records:
            print("\nFirst record:")
            print(records[0])

    except (RuntimeError, ValueError) as error:
        print("\nERROR:", error)