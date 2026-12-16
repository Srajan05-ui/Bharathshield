import pytest

from backend.app.services.semantic import SemanticIndex, SemanticIndexError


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
