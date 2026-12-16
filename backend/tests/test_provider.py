import pytest

from backend.app.config import Settings
from backend.app.providers.base_provider import ProviderUnavailableError
from backend.app.providers.bharatgen_provider import BharatgenProvider


@pytest.mark.asyncio
async def test_provider_fails_closed_without_official_configuration() -> None:
    provider = BharatgenProvider(Settings(bharatgen_api_url=None, bharatgen_api_key=None, bharatgen_model_name=None))
    with pytest.raises(ProviderUnavailableError, match="unavailable"):
        await provider.embed("already redacted input")
