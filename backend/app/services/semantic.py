import hashlib
import json
import math
from dataclasses import dataclass
from pathlib import Path

import numpy as np


class SemanticIndexError(ValueError):
    """Raised when an embedding index is incompatible or unsafe to use."""


class StaleSemanticIndexError(SemanticIndexError):
    """The index no longer matches the reviewed dataset."""


@dataclass(frozen=True)
class SemanticHit:
    record_id: str
    score: float


class SemanticIndex:
    def __init__(self, model_id: str, dimensions: int, records: list[dict[str, object]]) -> None:
        if not model_id or dimensions < 1 or not records:
            raise SemanticIndexError("Index metadata is incomplete.")
        vectors = np.asarray([record.get("vector") for record in records], dtype=np.float64)
        if vectors.ndim != 2 or vectors.shape[1] != dimensions or not np.isfinite(vectors).all():
            raise SemanticIndexError("Index vectors are invalid or dimensionally incompatible.")
        norms = np.linalg.norm(vectors, axis=1)
        if np.any(norms == 0) or not np.isfinite(norms).all():
            raise SemanticIndexError("Index contains zero or invalid vectors.")
        self.model_id = model_id
        self.dimensions = dimensions
        self.record_ids = [str(record["record_id"]) for record in records]
        self.modules = [record.get("module") for record in records]
        self.vectors = vectors / norms[:, None]

    @classmethod
    def load(cls, path: Path) -> "SemanticIndex":
        try:
            payload = json.loads(path.read_text(encoding="utf-8"))
            metadata = payload["metadata"]
            return cls(str(metadata["model_id"]), int(metadata["dimensions"]), payload["records"])
        except (KeyError, OSError, TypeError, ValueError, json.JSONDecodeError) as error:
            raise SemanticIndexError("Reference index cannot be loaded.") from error

    @classmethod
    def load_verified(cls, path: Path, dataset_path: Path, model_id: str | None) -> "SemanticIndex":
        try:
            payload = json.loads(path.read_text(encoding="utf-8"))
            metadata = payload["metadata"]
            records = payload["records"]
            dataset_bytes = dataset_path.read_bytes()
            reviewed = {
                record["id"]: record["module"]
                for record in json.loads(dataset_bytes)
                if record["review_status"] == "verified"
            }
            indexed = {record["record_id"]: record["module"] for record in records}
            if (metadata["dataset_sha256"] != hashlib.sha256(dataset_bytes).hexdigest()
                    or metadata["record_count"] != len(records)
                    or len(indexed) != len(records) or indexed != reviewed):
                raise StaleSemanticIndexError("Reference index does not match the reviewed dataset.")
            if not model_id or metadata["model_id"] != model_id:
                raise SemanticIndexError("Reference index model does not match the configured provider.")
            return cls(metadata["model_id"], int(metadata["dimensions"]), records)
        except StaleSemanticIndexError:
            raise
        except (KeyError, OSError, TypeError, ValueError) as error:
            raise SemanticIndexError("Reference index cannot be validated.") from error

    def search(self, vector: tuple[float, ...], model_id: str, limit: int, threshold: float = 0.35, module: str | None = None) -> list[SemanticHit]:
        query = np.asarray(vector, dtype=np.float64)
        if model_id != self.model_id or query.ndim != 1 or query.size != self.dimensions or not np.isfinite(query).all():
            raise SemanticIndexError("Query embedding is incompatible with the reference index.")
        query_norm = np.linalg.norm(query)
        if query_norm == 0 or not math.isfinite(float(query_norm)):
            raise SemanticIndexError("Query embedding is invalid.")
        scores = self.vectors @ (query / query_norm)
        ranked = [index for index in np.argsort(-scores) if module is None or self.modules[index] == module][:limit]
        return [SemanticHit(record_id=self.record_ids[index], score=float(scores[index])) for index in ranked if scores[index] >= threshold]
