"""Validate a SQLite backup and restore it only with explicit --apply."""

import argparse
import shutil
import sqlite3
from pathlib import Path

from backend.app.config import get_settings


def validate(path: Path) -> None:
    if not path.is_file():
        raise FileNotFoundError(f"Backup not found: {path}")
    with sqlite3.connect(path) as connection:
        integrity = connection.execute("PRAGMA integrity_check").fetchone()[0]
        table = connection.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='knowledge_records'").fetchone()
    if integrity != "ok" or table is None:
        raise ValueError("Backup failed SQLite integrity or schema validation.")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("backup", type=Path)
    parser.add_argument("--apply", action="store_true", help="Replace the active local SQLite database after validation.")
    args = parser.parse_args()
    validate(args.backup)
    if not args.apply:
        print({"valid": True, "restored": False, "message": "Use --apply to restore after validation."})
        return 0
    database_url = get_settings().database_url
    if not database_url.startswith("sqlite:///"):
        raise ValueError("This restore utility currently supports local SQLite only.")
    target = Path(database_url.removeprefix("sqlite:///"))
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(args.backup, target)
    print({"valid": True, "restored": True, "target": str(target)})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
