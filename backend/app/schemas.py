from enum import StrEnum

from pydantic import BaseModel, Field, field_validator


class SourceApp(StrEnum):
    manual = "manual"
    sms = "sms"
    whatsapp = "whatsapp"
    gmail = "gmail"


class AnalysisMode(StrEnum):
    keyword_fallback = "keyword_fallback"
    semantic = "semantic"
    service_unavailable = "service_unavailable"


class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=4_000)
    language: str | None = Field(default=None, max_length=16)
    source_app: SourceApp = SourceApp.manual
    result_limit: int = Field(default=3, ge=1, le=5)

    @field_validator("text")
    @classmethod
    def non_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("text must not be blank")
        return value.strip()


class GuardianRequest(AnalyzeRequest):
    event_id: str = Field(min_length=8, max_length=128, pattern=r"^[A-Za-z0-9_-]+$")


class LegalSearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=1_000)
    language: str | None = Field(default=None, max_length=16)
    result_limit: int = Field(default=3, ge=1, le=5)


class Citation(BaseModel):
    title: str
    url: str


class FoundIndicator(BaseModel):
    indicator: str
    label: str
    reason: str


class DocumentedMatch(BaseModel):
    record_id: str
    category: str
    title: str
    warning_signs: list[str]
    recommended_actions: list[str]
    citations: list[Citation]
    similarity: float | None = None


class AnalyzeResponse(BaseModel):
    request_id: str
    analysis_mode: AnalysisMode
    status: str
    potential_category: str | None = None
    found_indicators: list[FoundIndicator] = Field(default_factory=list)
    documented_matches: list[DocumentedMatch]
    limitations: list[str]


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    request_id: str
    error: ErrorDetail
