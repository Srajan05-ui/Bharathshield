import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.config import get_settings
from backend.app.middleware import InMemoryRateLimitMiddleware, RequestContextMiddleware
from backend.app.schemas import AnalyzeRequest, GuardianRequest, LegalSearchRequest
from backend.app.services.analysis import analyze

settings = get_settings()
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
app = FastAPI(title=settings.app_name, version="0.1.0", openapi_url="/api/v1/openapi.json", docs_url="/api/v1/docs")
app.add_middleware(CORSMiddleware, allow_origins=settings.origins, allow_credentials=False, allow_methods=["GET", "POST"], allow_headers=["Content-Type", "X-Request-ID"])
app.add_middleware(RequestContextMiddleware)
app.add_middleware(InMemoryRateLimitMiddleware, limit=settings.rate_limit_per_minute)


def error(request: Request, status: int, code: str, message: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"request_id": getattr(request.state, "request_id", None), "error": {"code": code, "message": message}})


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, _: RequestValidationError) -> JSONResponse:
    return error(request, 422, "invalid_request", "Request data is invalid.")


@app.get("/api/v1/health")
async def health() -> dict:
    return {"status": "ok", "database": "not_initialized", "semantic": "configured" if settings.semantic_configured else "blocked", "fallback": "available"}


@app.get("/api/v1/categories")
async def categories() -> dict:
    return {"categories": ["otp_credential_request", "upi_payment_pressure", "impersonation", "phishing"]}


@app.post("/api/v1/scam/analyze")
async def scam_analyze(payload: AnalyzeRequest, request: Request):
    return analyze(payload.text, request.state.request_id, payload.result_limit)


@app.post("/api/v1/guardian/analyze")
async def guardian_analyze(payload: GuardianRequest, request: Request):
    result = analyze(payload.text, request.state.request_id, payload.result_limit)
    return {**result.model_dump(), "alert_title": "Review this notification carefully", "disclaimer": "Only analyze previews you explicitly opted to share; no content is retained by this endpoint."}


@app.post("/api/v1/legal/search")
async def legal_search(payload: LegalSearchRequest, request: Request) -> dict:
    return {"request_id": request.state.request_id, "status": "insufficient_information", "records": [], "disclaimer": "This service provides source-linked legal information, not legal advice.", "limitations": ["Verified legal records have not yet been loaded."]}


@app.get("/api/v1/resources")
async def resources() -> dict:
    return {"resources": [{"title": "National Cybercrime Reporting Portal", "url": "https://cybercrime.gov.in/"}]}


@app.get("/api/v1/awareness")
async def awareness() -> dict:
    return {"items": ["Do not share OTPs, passwords, PINs or CVVs.", "Verify requests through an official contact you find independently."]}


@app.get("/api/v1/offline/version")
async def offline_version() -> dict:
    return {"version": None, "status": "not_generated"}


@app.get("/api/v1/offline/knowledge")
async def offline_knowledge() -> dict:
    return {"status": "not_generated", "records": []}
