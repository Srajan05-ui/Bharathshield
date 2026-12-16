from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.middleware import InMemoryRateLimitMiddleware


def test_security_headers_are_present() -> None:
    response = TestClient(app).get("/api/v1/health")
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["x-frame-options"] == "DENY"
    assert response.headers["referrer-policy"] == "no-referrer"
    assert "x-request-id" in response.headers


def test_rate_limit_returns_safe_error() -> None:
    limited_app = FastAPI()

    @limited_app.get("/ping")
    async def ping() -> dict[str, str]:
        return {"status": "ok"}

    limited_app.add_middleware(InMemoryRateLimitMiddleware, limit=1)
    client = TestClient(limited_app)
    assert client.get("/ping").status_code == 200
    response = client.get("/ping")
    assert response.status_code == 429
    assert response.json()["error"]["code"] == "rate_limited"
