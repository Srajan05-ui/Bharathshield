from backend.app.schemas import AnalysisMode, AnalyzeResponse
from backend.app.services.privacy import redact_sensitive_text
from backend.app.services.rules import detect_indicators, find_documented_matches


def analyze(text: str, request_id: str, result_limit: int) -> AnalyzeResponse:
    """Run non-persistent deterministic fallback. Input is redacted before any future provider use."""
    sanitized = redact_sensitive_text(text)
    indicators = detect_indicators(sanitized)
    matches = find_documented_matches(sanitized, result_limit)
    category = matches[0].category if matches else None
    return AnalyzeResponse(
        request_id=request_id,
        analysis_mode=AnalysisMode.keyword_fallback,
        status="potential_match" if matches else "insufficient_information",
        potential_category=category,
        found_indicators=indicators,
        documented_matches=matches,
        limitations=[
            "This fallback checks limited documented indicators and is not a determination that a message is safe.",
            "Live Param 2 semantic retrieval is not configured.",
        ],
    )
