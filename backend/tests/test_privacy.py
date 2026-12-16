from backend.app.services.privacy import redact_sensitive_text


def test_redaction_removes_common_sensitive_identifiers() -> None:
    result = redact_sensitive_text("Call +91 9876543210, use OTP 123456, PAN ABCDE1234F")
    assert "9876543210" not in result
    assert "123456" not in result
    assert "ABCDE1234F" not in result
