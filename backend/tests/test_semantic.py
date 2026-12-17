import hashlib
import json

import pytest

from backend.app.services.semantic import (
    SemanticIndex,
    SemanticIndexError,
    StaleSemanticIndexError,
)


def test_semantic_index_ranks_normalized_cosine_similarity() -> None:
    index = SemanticIndex(
        model_id="param2-embedding",
        dimensions=2,
        records=[{"record_id": "first", "vector": [1.0, 0.0]}, {"record_id": "second", "vector": [0.0, 1.0]}],
    )
    hits = index.search((0.9, 0.1), "param2-embedding", limit=2, threshold=0.0)
    assert [hit.record_id for hit in hits] == ["first", "second"]
    assert hits[0].score > hits[1].score


def test_semantic_index_rejects_model_mismatch() -> None:
    index = SemanticIndex("param2-embedding", 2, [{"record_id": "first", "vector": [1.0, 0.0]}])
    with pytest.raises(SemanticIndexError, match="incompatible"):
        index.search((1.0, 0.0), "other-model", limit=1)


def test_semantic_index_returns_no_match_below_threshold() -> None:
    index = SemanticIndex("param2-embedding", 2, [{"record_id": "first", "vector": [1.0, 0.0]}])
    assert index.search((0.5, 0.5), "param2-embedding", limit=1, threshold=0.8) == []


def test_search_filters_modules_before_limit() -> None:
    index = SemanticIndex("model", 2, [
        {"record_id": "legal", "module": "legal", "vector": [1.0, 0.0]},
        {"record_id": "fraud", "module": "fraud", "vector": [0.9, 0.1]},
    ])
    assert [hit.record_id for hit in index.search((1.0, 0.0), "model", 1, module="fraud")] == ["fraud"]


def test_index_rejects_stale_or_incomplete_dataset(tmp_path) -> None:
    dataset = tmp_path / "dataset.json"
    dataset.write_text(json.dumps([{"id": "one", "module": "fraud", "review_status": "verified"}]), encoding="utf-8")
    index = tmp_path / "index.json"
    payload = {"metadata": {"model_id": "model", "dimensions": 2, "record_count": 1, "dataset_sha256": hashlib.sha256(dataset.read_bytes()).hexdigest()}, "records": [{"record_id": "one", "module": "fraud", "vector": [1, 0]}]}
    index.write_text(json.dumps(payload), encoding="utf-8")
    assert SemanticIndex.load_verified(index, dataset, "model").record_ids == ["one"]
    payload["records"][0]["module"] = "legal"
    index.write_text(json.dumps(payload), encoding="utf-8")
    with pytest.raises(StaleSemanticIndexError):
        SemanticIndex.load_verified(index, dataset, "model")
    dataset.write_text("[]", encoding="utf-8")
    with pytest.raises(StaleSemanticIndexError):
        SemanticIndex.load_verified(index, dataset, "model")
