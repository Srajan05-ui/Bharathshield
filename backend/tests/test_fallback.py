import asyncio
from types import SimpleNamespace

from fastapi.testclient import TestClient

import backend.app.main as main_module
from backend.app.main import app
from backend.app.services.semantic import StaleSemanticIndexError


def test_scam_analysis_uses_safe_keyword_fallback_when_semantic_is_disabled() -> None:
    response = TestClient(app).post("/api/v1/scam/analyze", json={"text": "Share your OTP now to unblock your account."})
    body = response.json()
    assert response.status_code == 200
    assert body["analysis_mode"] == "keyword_fallback"
    assert body["status"] == "potential_match"


def test_slow_semantic_provider_falls_back_for_scam_and_guardian(monkeypatch, tmp_path) -> None:
    index = tmp_path / "index.json"
    index.write_text("{}", encoding="utf-8")
    monkeypatch.setattr(main_module, "INDEX_PATH", index)
    monkeypatch.setattr(main_module.settings, "semantic_retrieval_enabled", True)
    monkeypatch.setattr(main_module.settings, "semantic_request_timeout_seconds", 0.01)
    monkeypatch.setattr(main_module.SemanticIndex, "load_verified", lambda *_: SimpleNamespace())

    class SlowProvider:
        def __init__(self, _settings):
            pass

        async def embed(self, _text):
            await asyncio.sleep(1)

    monkeypatch.setattr(main_module, "BharatgenProvider", SlowProvider)
    client = TestClient(app)
    scam = client.post("/api/v1/scam/analyze", json={"text": "Please share your OTP"})
    guardian = client.post("/api/v1/guardian/analyze", json={"text": "Please share your OTP", "event_id": "timeout-test-unique"})
    assert scam.status_code == 200
    assert scam.json()["analysis_mode"] == "keyword_fallback"
    assert guardian.status_code == 200
    assert guardian.json()["analysis_mode"] == "keyword_fallback"


def test_stale_index_falls_back_without_calling_provider(monkeypatch, tmp_path) -> None:
    index = tmp_path / "stale.json"
    index.write_text("{}", encoding="utf-8")
    monkeypatch.setattr(main_module, "INDEX_PATH", index)
    monkeypatch.setattr(main_module.settings, "semantic_retrieval_enabled", True)

    def reject_stale(*_args):
        raise StaleSemanticIndexError("stale")

    def provider_must_not_run(_settings):
        raise AssertionError("Provider should not run with a stale index")

    monkeypatch.setattr(main_module.SemanticIndex, "load_verified", reject_stale)
    monkeypatch.setattr(main_module, "BharatgenProvider", provider_must_not_run)
    client = TestClient(app)
    assert client.get("/api/v1/health").json()["semantic_index"] == "stale"
    response = client.post("/api/v1/scam/analyze", json={"text": "Please share your OTP"})
    assert response.status_code == 200
    assert response.json()["analysis_mode"] == "keyword_fallback"
