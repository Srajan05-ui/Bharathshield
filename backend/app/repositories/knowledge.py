import json
from collections.abc import Sequence

from sqlalchemy import Engine, Select, select
from sqlalchemy.orm import Session

from backend.app.models import KnowledgeRecord


def initialize_schema(engine: Engine) -> None:
    from backend.app.database import Base

    Base.metadata.create_all(engine)
    with engine.begin() as connection:
        connection.exec_driver_sql(
            "CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_records_fts USING fts5(record_id UNINDEXED, title, search_text)"
        )


def seed_records(session: Session, records: Sequence[dict[str, object]]) -> None:
    existing_ids = set(session.scalars(select(KnowledgeRecord.id)).all())
    for record in records:
        if record["id"] in existing_ids:
            continue
        session.add(KnowledgeRecord(
            id=str(record["id"]), module=str(record["module"]), category=str(record["category"]),
            title=str(record["title"]), search_text=str(record["search_text"]), description=str(record["description"]),
            warning_signs_json=json.dumps(record["warning_signs"], ensure_ascii=False),
            recommended_actions_json=json.dumps(record["recommended_actions"], ensure_ascii=False),
            source_title=str(record["source_title"]), source_url=str(record["source_url"]), language=str(record["language"]),
            data_origin=str(record["data_origin"]), review_status=str(record["review_status"]), last_verified=record["last_verified"],
        ))
    session.flush()
    connection = session.connection()
    connection.exec_driver_sql("DELETE FROM knowledge_records_fts")
    for record in session.scalars(select(KnowledgeRecord)).all():
        connection.exec_driver_sql(
            "INSERT INTO knowledge_records_fts (record_id, title, search_text) VALUES (?, ?, ?)",
            (record.id, record.title, record.search_text),
        )
    session.commit()


def list_categories(session: Session) -> list[str]:
    return sorted(set(session.scalars(select(KnowledgeRecord.category)).all()))


def records_for_module(session: Session, module: str) -> list[KnowledgeRecord]:
    return list(session.scalars(select(KnowledgeRecord).where(KnowledgeRecord.module == module, KnowledgeRecord.review_status == "verified")))


def search_records(session: Session, module: str, query: str, limit: int) -> list[KnowledgeRecord]:
    tokens = [token for token in query.casefold().split() if len(token) > 2]
    if not tokens:
        return []
    statement: Select[tuple[KnowledgeRecord]] = select(KnowledgeRecord).where(
        KnowledgeRecord.module == module,
        KnowledgeRecord.review_status == "verified",
    )
    for token in tokens[:6]:
        statement = statement.where(KnowledgeRecord.search_text.ilike(f"%{token}%"))
    return list(session.scalars(statement.limit(limit)))


def records_by_ids(session: Session, record_ids: list[str]) -> dict[str, KnowledgeRecord]:
    if not record_ids:
        return {}
    records = session.scalars(select(KnowledgeRecord).where(KnowledgeRecord.id.in_(record_ids))).all()
    return {record.id: record for record in records}
