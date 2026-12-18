from datetime import datetime, timezone


def create_snapshot(records, fetched_at=None):
    """
    Preserve one API fetch as a timestamped snapshot.
    """

    if not isinstance(records, list):
        raise ValueError("Records must be a list.")

    if fetched_at is None:
        fetched_at = datetime.now(timezone.utc)

    if fetched_at.tzinfo is None:
        raise ValueError("fetched_at must be timezone-aware.")

    return {
        "fetched_at": fetched_at.isoformat(),
        "record_count": len(records),
        "records": records.copy()
    }