
import time
from threading import Lock


_cache = {}
_cache_lock = Lock()

CACHE_TTL_SECONDS = 300


def get_cached_data(key):
    """Return cached data if it has not expired."""
    with _cache_lock:
        entry = _cache.get(key)

        if entry is None:
            return None

        data, expires_at = entry

        if time.monotonic() >= expires_at:
            del _cache[key]
            return None

        return data


def set_cached_data(key, data):
    """Store data temporarily in memory."""
    with _cache_lock:
        _cache[key] = (
            data,
            time.monotonic() + CACHE_TTL_SECONDS
        )


def clear_cache():
    """Clear all cached entries."""
    with _cache_lock:
        _cache.clear()
