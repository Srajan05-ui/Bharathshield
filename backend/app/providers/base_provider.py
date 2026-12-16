from abc import ABC, abstractmethod
from dataclasses import dataclass


class ProviderUnavailableError(RuntimeError):
    """Raised when an embedding provider cannot be used safely."""


@dataclass(frozen=True)
class EmbeddingResult:
    vector: tuple[float, ...]
    model_id: str
    dimensions: int


class EmbeddingProvider(ABC):
    """Provider contract that keeps retrieval independent from a vendor protocol."""

    @abstractmethod
    async def embed(self, text: str) -> EmbeddingResult:
        """Create one embedding from already-redacted text."""
