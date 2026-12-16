import httpx
import pytest

from backend.app.config import Settings
from backend.app.providers.base_provider import ProviderUnavailableError
from backend.app.providers.bharatgen_provider import BharatgenProvider


@pytest.mark.asyncio
async def test_provider_fails_closed_without_official_configuration() -> None:
    provider = BharatgenProvider(Settings(bharatgen_api_url=None, bharatgen_api_key=None, bharatgen_model_name=None))
    with pytest.raises(ProviderUnavailableError, match="unavailable"):
        await provider.embed("already redacted input")


@pytest.mark.asyncio
async def test_provider_parses_official_embedding_response() -> None:
    async def handler(request: httpx.Request) -> httpx.Response:
        assert request.headers["Authorization"] == "Bearer test-key"
        return httpx.Response(200, json={"model": "param2-embedding", "data": [{"object": "embedding", "index": 0, "embedding": [0.1, -0.2, 0.3]}]})

    settings = Settings(
        bharatgen_api_url="https://api.example.test/v1/embeddings",
        bharatgen_api_key="test-key",
        bharatgen_model_name="param2-embedding",
    )
    result = await BharatgenProvider(settings, transport=httpx.MockTransport(handler)).embed("sanitized input")
    assert result.model_id == "param2-embedding"
    assert result.dimensions == 3
    assert result.vector == (0.1, -0.2, 0.3)
