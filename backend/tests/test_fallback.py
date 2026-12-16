from fastapi.testclient import TestClient

from backend.app.main import app


def test_scam_analysis_uses_safe_keyword_fallback_when_semantic_is_disabled() -> None:
    response = TestClient(app).post("/api/v1/scam/analyze", json={"text": "Share your OTP now to unblock your account."})
    body = response.json()
    assert response.status_code == 200
    assert body["analysis_mode"] == "keyword_fallback"
    assert body["status"] == "potential_match"
