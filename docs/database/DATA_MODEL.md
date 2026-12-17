
# VayuVision Data Model

## 1. Ground
- ground_id
- ground_name
- latitude
- longitude
- campus_id

## 2. Monitoring Station
- station_id
- station_name
- latitude
- longitude
- city
- state
- data_source

## 3. AQI Reading
- reading_id
- station_id
- aqi_value
- observed_at
- fetched_at
- pollutant_details
- source

## 4. Ground Comparison
- ground_id
- nearest_station_id
- station_distance_km
- aqi_value
- reading_age_minutes
- reliability
- freshness
- comparison_generated_at

## Data Integrity Rules
- Never replace missing AQI with zero.
- Store observation time separately from fetch time.
- Never present station AQI as exact ground-level AQI.
- Clearly label stale or distant readings.
- Keep data reliability separate from actual air-quality safety.
- Preserve the original data source.
