"""Create a timestamped local SQLite backup without copying secrets or indexes."""

import shutil
from datetime import UTC, datetime
from pathlib import Path

from backend.app.config import get_settings


def main() -> int:
    settings = get_settings()
    if not settings.database_url.startswith("sqlite:///" ):
        raise ValueError("This backup utility currently supports local SQLite only.")
    source = Path(settings.database_url.removeprefix("sqlite:///"))
    if not source.exists():
        raise FileNotFoundError("Database does not exist; start the API once before creating a backup.")
    destination_dir = Path("data/backups")
    destination_dir.mkdir(parents=True, exist_ok=True)
    destination = destination_dir / f"bharatshield-{datetime.now(UTC).strftime('%Y%m%dT%H%M%SZ')}.db"
    shutil.copy2(source, destination)
    print({"backup": str(destination), "bytes": destination.stat().st_size})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
