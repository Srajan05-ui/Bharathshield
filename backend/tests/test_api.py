from fastapi.testclient import TestClient

import backend.app.main as main_module
from backend.app.main import app

client = TestClient(app)


def test_health_does_not_expose_secrets() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["semantic_provider"] in {"blocked", "configured"}
    assert response.json()["semantic_index"] in {"missing", "ready", "model_mismatch", "invalid", "stale"}
    assert "key" not in response.text.casefold()


def test_health_reports_unavailable_database(monkeypatch) -> None:
    from sqlalchemy.exc import OperationalError

    class BrokenEngine:
        def connect(self):
            raise OperationalError("database unavailable", {}, Exception("private detail"))

    monkeypatch.setattr(main_module, "engine", BrokenEngine())
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "degraded"
    assert response.json()["database"] == "unavailable"
    assert "private detail" not in response.text


def test_legal_search_returns_source_linked_record() -> None:
    response = client.post("/api/v1/legal/search", json={"query": "bank complaint rbi cms"})
    body = response.json()
    assert response.status_code == 200
    assert body["status"] == "potential_match"
    assert body["records"][0]["source"]["url"].startswith("https://")


def test_scam_analysis_flags_otp_without_a_safety_guarantee() -> None:
    response = client.post("/api/v1/scam/analyze", json={"text": "Share your OTP now to unblock your bank account."})
    body = response.json()
    assert response.status_code == 200
    assert body["status"] == "potential_match"
    assert body["analysis_mode"] == "keyword_fallback"
    assert body["potential_category"] == "otp_credential_request"
    assert any(item["indicator"] == "credential_request" for item in body["found_indicators"])


def test_scam_analysis_detects_upi_qr_and_impersonation_indicators() -> None:
    response = client.post(
        "/api/v1/scam/analyze",
        json={"text": "RBI KYC officer says scan QR and enter UPI PIN to receive refund immediately."},
    )
    body = response.json()
    assert response.status_code == 200
    indicator_ids = {item["indicator"] for item in body["found_indicators"]}
    assert {"credential_request", "impersonation", "upi_qr_trap", "urgency"}.issubset(indicator_ids)

    neutral = client.post("/api/v1/scam/analyze", json={"text": "Meeting tomorrow at noon"})
    assert neutral.status_code == 200
    assert neutral.json()["found_indicators"] == []


def test_blank_text_returns_safe_error_envelope() -> None:
    response = client.post("/api/v1/scam/analyze", json={"text": "   "})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "invalid_request"


def test_guardian_requires_event_identifier() -> None:
    response = client.post("/api/v1/guardian/analyze", json={"text": "Pay advance fee", "event_id": "short"})
    assert response.status_code == 422


def test_guardian_deduplicates_event_without_retaining_text() -> None:
    payload = {"text": "Share your OTP immediately", "event_id": "guardian-event-123"}
    assert client.post("/api/v1/guardian/analyze", json=payload).status_code == 200
    duplicate = client.post("/api/v1/guardian/analyze", json=payload)
    assert duplicate.json()["status"] == "duplicate_event"
    assert "OTP" not in duplicate.text


def test_guardian_fallback_exposes_privacy_disclaimer() -> None:
    response = client.post("/api/v1/guardian/analyze", json={"text": "Pay advance fee now", "event_id": "guardian-event-456"})
    assert response.status_code == 200
    assert "no content is retained" in response.json()["disclaimer"]


def test_offline_package_excludes_private_analysis_data() -> None:
    response = client.get("/api/v1/offline/knowledge")
    body = response.json()
    assert response.status_code == 200
    assert body["record_count"] >= 9
    assert "embedding" not in response.text.casefold()
    assert "api_key" not in response.text.casefold()


def test_openapi_contract_exposes_core_routes() -> None:
    schema = client.get("/api/v1/openapi.json").json()
    assert "/api/v1/scam/analyze" in schema["paths"]
    assert "/api/v1/legal/search" in schema["paths"]
    assert "/api/v1/guardian/analyze" in schema["paths"]
