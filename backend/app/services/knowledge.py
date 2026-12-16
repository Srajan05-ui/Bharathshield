import json
from datetime import date
from pathlib import Path

from sqlalchemy import Engine

from backend.app.database import session_factory
from backend.app.repositories.knowledge import initialize_schema, seed_records

DATASET_PATH = Path(__file__).resolve().parents[3] / "datasets" / "processed" / "knowledge_seed.json"


def initialize_knowledge(engine: Engine) -> None:
    initialize_schema(engine)
    records = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    for record in records:
        record["last_verified"] = date.fromisoformat(record["last_verified"])
    with session_factory(engine)() as session:
        seed_records(session, records)
