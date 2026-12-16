import json
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.config import get_settings
from backend.app.database import create_database_engine, session_factory
from backend.app.middleware import InMemoryRateLimitMiddleware, RequestContextMiddleware
from backend.app.repositories.knowledge import (
    list_categories,
    records_for_module,
    search_records,
)
from backend.app.schemas import AnalyzeRequest, GuardianRequest, LegalSearchRequest
from backend.app.services.analysis import analyze
from backend.app.services.knowledge import initialize_knowledge

settings = get_settings()
engine = create_database_engine(settings)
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


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, _: RequestValidationError) -> JSONResponse:
    return error(request, 422, "invalid_request", "Request data is invalid.")


@app.get("/api/v1/health")
async def health() -> dict:
    return {"status": "ok", "database": "ready", "semantic": "configured" if settings.semantic_configured else "blocked", "fallback": "available"}


@app.get("/api/v1/categories")
async def categories() -> dict:
    with session_factory(engine)() as session:
        return {"categories": list_categories(session)}


@app.post("/api/v1/scam/analyze")
async def scam_analyze(payload: AnalyzeRequest, request: Request):
    return analyze(payload.text, request.state.request_id, payload.result_limit)


@app.post("/api/v1/guardian/analyze")
async def guardian_analyze(payload: GuardianRequest, request: Request):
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
    return {"version": None, "status": "not_generated"}


@app.get("/api/v1/offline/knowledge")
async def offline_knowledge() -> dict:
    return {"status": "not_generated", "records": []}
