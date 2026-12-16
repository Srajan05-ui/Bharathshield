import time


class GuardianDeduplicator:
    """Short-lived event-ID deduplication; notification text is never retained."""

    def __init__(self, ttl_seconds: int = 300) -> None:
        self._ttl_seconds = ttl_seconds
        self._events: dict[str, float] = {}

    def first_seen(self, event_id: str) -> bool:
        now = time.monotonic()
        self._events = {key: timestamp for key, timestamp in self._events.items() if timestamp > now - self._ttl_seconds}
        if event_id in self._events:
            return False
        self._events[event_id] = now
        return True
