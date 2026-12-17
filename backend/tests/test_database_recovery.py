import sqlite3
from types import SimpleNamespace

import pytest

from scripts import backup_database
from scripts.restore_database import validate


def test_restore_validator_accepts_valid_database(tmp_path):
    backup = tmp_path / "valid.db"
    with sqlite3.connect(backup) as connection:
        connection.execute("CREATE TABLE knowledge_records (id TEXT PRIMARY KEY)")
    validate(backup)


def test_restore_validator_rejects_missing_schema(tmp_path):
    backup = tmp_path / "wrong.db"
    with sqlite3.connect(backup) as connection:
        connection.execute("CREATE TABLE other (id TEXT)")
    with pytest.raises(ValueError, match="schema"):
        validate(backup)


def test_backup_creates_valid_snapshot(tmp_path, monkeypatch):
    source = tmp_path / "source.db"
    with sqlite3.connect(source) as connection:
        connection.execute("CREATE TABLE knowledge_records (id TEXT PRIMARY KEY)")
        connection.execute("INSERT INTO knowledge_records VALUES ('record-1')")
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(backup_database, "get_settings", lambda: SimpleNamespace(database_url=f"sqlite:///{source.as_posix()}"))
    assert backup_database.main() == 0
    backup = next((tmp_path / "data" / "backups").glob("*.db"))
    validate(backup)
    with sqlite3.connect(backup) as connection:
        assert connection.execute("SELECT id FROM knowledge_records").fetchone() == ("record-1",)
