import httpx

from backend.app.config import Settings
from backend.app.providers.base_provider import (
    EmbeddingProvider,
    EmbeddingResult,
    ProviderUnavailableError,
)


class BharatgenProvider(EmbeddingProvider):
    """Param 2 adapter placeholder; request protocol awaits official documentation."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    async def embed(self, text: str) -> EmbeddingResult:
        del text
        if not self._settings.semantic_configured:
            raise ProviderUnavailableError("Param 2 provider credentials or configuration are unavailable.")
        raise ProviderUnavailableError(
            "Param 2 request/response schema is not implemented until official documentation is available."
        )

    def client(self) -> httpx.AsyncClient:
        """Return a bounded client once the official request protocol is authorized."""
        return httpx.AsyncClient(timeout=self._settings.embedding_timeout_seconds)
