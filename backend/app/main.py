import asyncio
import json
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from backend.app.config import get_settings
from backend.app.database import create_database_engine, session_factory
from backend.app.middleware import InMemoryRateLimitMiddleware, RequestContextMiddleware
from backend.app.providers.bharatgen_provider import BharatgenProvider
from backend.app.repositories.knowledge import (
    list_categories,
    records_by_ids,
    records_for_module,
    search_records,
)
from backend.app.schemas import (
    AnalyzeRequest,
    Citation,
    DocumentedMatch,
    GuardianRequest,
    LegalSearchRequest,
)
from backend.app.services.analysis import analyze
from backend.app.services.guardian import GuardianDeduplicator
from backend.app.services.knowledge import DATASET_PATH, initialize_knowledge
from backend.app.services.offline import build_package
from backend.app.services.privacy import redact_sensitive_text
from backend.app.services.rules import detect_indicators
from backend.app.services.semantic import (
    SemanticIndex,
    SemanticIndexError,
    StaleSemanticIndexError,
)

settings = get_settings()
engine = create_database_engine(settings)
INDEX_PATH = Path(__file__).resolve().parents[2] / "data" / "embeddings" / "reference_index.json"
guardian_deduplicator = GuardianDeduplicator()
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_knowledge(engine)
    yield


app = FastAPI(title=settings.app_name, version="0.1.0", openapi_url="/api/v1/openapi.json", docs_url="/api/v1/docs", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type", "X-Request-ID"])
app.add_middleware(RequestContextMiddleware)
app.add_middleware(InMemoryRateLimitMiddleware, limit=settings.rate_limit_per_minute)


def error(request: Request, status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"request_id": getattr(request.state, "request_id", None), "error": {"code": code, "message": message}})


def record_response(record) -> dict:
    return {
        "record_id": record.id,
        "category": record.category,
        "title": record.title,
        "description": record.description,
        "recommended_actions": json.loads(record.recommended_actions_json),
        "source": {"title": record.source_title, "url": record.source_url},
        "last_verified": record.last_verified.isoformat(),
    }


async def semantic_matches(text: str, limit: int) -> list[DocumentedMatch]:
    if not settings.semantic_retrieval_enabled or not INDEX_PATH.exists():
        return []
    try:
        index = SemanticIndex.load_verified(INDEX_PATH, DATASET_PATH, settings.bharatgen_model_name)
        embedding = await asyncio.wait_for(
            BharatgenProvider(settings).embed(redact_sensitive_text(text)),
            timeout=settings.semantic_request_timeout_seconds,
        )
        hits = index.search(embedding.vector, embedding.model_id, limit, threshold=settings.semantic_similarity_threshold, module="fraud")
    except (SemanticIndexError, RuntimeError, TimeoutError):
        return []
    with session_factory(engine)() as session:
        records = records_by_ids(session, [hit.record_id for hit in hits])
    return [
        DocumentedMatch(
            record_id=hit.record_id,
            category=records[hit.record_id].category,
            title=records[hit.record_id].title,
            warning_signs=json.loads(records[hit.record_id].warning_signs_json),
            recommended_actions=json.loads(records[hit.record_id].recommended_actions_json),
            citations=[Citation(title=records[hit.record_id].source_title, url=records[hit.record_id].source_url)],
            similarity=round(hit.score, 4),
        )
        for hit in hits
        if hit.record_id in records
    ]


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, _: RequestValidationError) -> JSONResponse:
    return error(request, 422, "invalid_request", "Request data is invalid.")


@app.get("/api/v1/health")
async def health() -> dict:
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT id FROM knowledge_records LIMIT 1"))
        database_status = "ready"
    except SQLAlchemyError:
        database_status = "unavailable"
    index_status = "missing"
    if INDEX_PATH.exists():
        try:
            SemanticIndex.load_verified(INDEX_PATH, DATASET_PATH, settings.bharatgen_model_name)
            index_status = "ready"
        except StaleSemanticIndexError:
            index_status = "stale"
        except SemanticIndexError:
            index_status = "invalid"
    return {
        "status": "ok" if database_status == "ready" else "degraded",
        "database": database_status,
        "semantic_provider": "configured" if settings.semantic_configured else "blocked",
        "semantic_index": index_status,
        "semantic_enabled": settings.semantic_retrieval_enabled,
        "fallback": "available",
    }


@app.get("/api/v1/categories")
async def categories() -> dict:
    with session_factory(engine)() as session:
        return {"categories": list_categories(session)}


@app.post("/api/v1/scam/analyze")
async def scam_analyze(payload: AnalyzeRequest, request: Request):
    matches = await semantic_matches(payload.text, payload.result_limit)
    if matches:
        indicators = detect_indicators(redact_sensitive_text(payload.text))
        return {
            "request_id": request.state.request_id,
            "analysis_mode": "semantic",
            "status": "potential_match",
            "potential_category": matches[0].category,
            "found_indicators": [item.model_dump() for item in indicators],
            "documented_matches": [match.model_dump() for match in matches],
            "limitations": ["Similarity is retrieval relevance, not a probability or safety determination."],
        }
    return analyze(payload.text, request.state.request_id, payload.result_limit)


@app.post("/api/v1/guardian/analyze")
async def guardian_analyze(payload: GuardianRequest, request: Request):
    if not guardian_deduplicator.first_seen(payload.event_id):
        return {"request_id": request.state.request_id, "status": "duplicate_event", "analysis_mode": "keyword_fallback", "alert_title": "Already processed", "found_indicators": [], "recommended_actions": [], "related_legal_record_ids": [], "sources": [], "disclaimer": "This event ID was recently processed; notification content is not retained."}
    matches = await semantic_matches(payload.text, payload.result_limit)
    if matches:
        indicators = detect_indicators(redact_sensitive_text(payload.text))
        return {
            "request_id": request.state.request_id,
            "status": "potential_match",
            "category": matches[0].category,
            "analysis_mode": "semantic",
            "alert_title": "Review this notification carefully",
            "found_indicators": [item.model_dump() for item in indicators],
            "recommended_actions": matches[0].recommended_actions,
            "related_legal_record_ids": [],
            "sources": [citation.model_dump() for match in matches for citation in match.citations],
            "disclaimer": "Only analyze previews you explicitly opted to share; no content is retained by this endpoint.",
        }
    result = analyze(payload.text, request.state.request_id, payload.result_limit)
    return {**result.model_dump(), "alert_title": "Review this notification carefully", "disclaimer": "Only analyze previews you explicitly opted to share; no content is retained by this endpoint."}


@app.post("/api/v1/legal/search")
async def legal_search(payload: LegalSearchRequest, request: Request) -> dict:
    with session_factory(engine)() as session:
        records = search_records(session, "legal", payload.query, payload.result_limit)
    return {
        "request_id": request.state.request_id,
        "status": "potential_match" if records else "insufficient_information",
        "records": [record_response(record) for record in records],
        "disclaimer": "This service provides source-linked legal information, not legal advice.",
        "limitations": ["Results are limited to the reviewed knowledge records currently loaded."],
    }


@app.get("/api/v1/resources")
async def resources() -> dict:
    with session_factory(engine)() as session:
        return {"resources": [record_response(record) for record in records_for_module(session, "legal")]}


@app.get("/api/v1/awareness")
async def awareness() -> dict:
    return {"items": ["Do not share OTPs, passwords, PINs or CVVs.", "Verify requests through an official contact you find independently."]}


@app.get("/api/v1/offline/version")
async def offline_version() -> dict:
    package = build_package()
    return {"version": package["version"], "record_count": package["record_count"], "status": "available"}


@app.get("/api/v1/offline/knowledge")
async def offline_knowledge() -> dict:
    return build_package()
