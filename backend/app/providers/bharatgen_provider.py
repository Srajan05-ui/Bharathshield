import asyncio
import math

import httpx

from backend.app.config import Settings
from backend.app.providers.base_provider import (
    EmbeddingProvider,
    EmbeddingResult,
    ProviderUnavailableError,
)


class BharatgenProvider(EmbeddingProvider):
    """Official Param 2 embedding adapter."""

    def __init__(self, settings: Settings, transport: httpx.AsyncBaseTransport | None = None) -> None:
        self._settings = settings
        self._transport = transport

    async def embed(self, text: str) -> EmbeddingResult:
        if not self._settings.semantic_configured:
            raise ProviderUnavailableError("Param 2 provider credentials or configuration are unavailable.")
        headers = {"Authorization": f"Bearer {self._settings.bharatgen_api_key}", "Content-Type": "application/json"}
        payload = {"model": self._settings.bharatgen_model_name, "input": text}
        attempts = self._settings.embedding_max_retries + 1
        for attempt in range(attempts):
            try:
                async with httpx.AsyncClient(
                    timeout=self._settings.embedding_timeout_seconds,
                    transport=self._transport,
                ) as client:
                    response = await client.post(self._settings.bharatgen_api_url, headers=headers, json=payload)
                if response.status_code == 429 or response.status_code >= 500:
                    if attempt < attempts - 1:
                        await asyncio.sleep(0.25 * (attempt + 1))
                        continue
                    raise ProviderUnavailableError("Param 2 embedding service is temporarily unavailable.")
                response.raise_for_status()
                return self._parse_response(response.json())
            except (httpx.HTTPError, TypeError, ValueError) as error:
                if attempt < attempts - 1:
                    await asyncio.sleep(0.25 * (attempt + 1))
                    continue
                raise ProviderUnavailableError("Param 2 embedding request failed.") from error
        raise ProviderUnavailableError("Param 2 embedding service is unavailable.")

    def _parse_response(self, payload: object) -> EmbeddingResult:
        if not isinstance(payload, dict):
            raise TypeError("Embedding response must be an object.")
        model_id = payload.get("model")
        records = payload.get("data")
        if model_id != self._settings.bharatgen_model_name or not isinstance(records, list) or len(records) != 1:
            raise ValueError("Embedding response metadata is invalid.")
        record = records[0]
        if not isinstance(record, dict) or not isinstance(record.get("embedding"), list):
            raise TypeError("Embedding vector is missing.")
        vector = tuple(float(value) for value in record["embedding"])
        if not vector or not all(math.isfinite(value) for value in vector):
            raise ValueError("Embedding vector contains invalid values.")
        return EmbeddingResult(vector=vector, model_id=model_id, dimensions=len(vector))
