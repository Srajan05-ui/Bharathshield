"""Measure independent semantic controls and recommend a conservative threshold."""

import asyncio
import json
from pathlib import Path

from backend.app.config import get_settings
from backend.app.providers.bharatgen_provider import BharatgenProvider
from backend.app.services.semantic import SemanticIndex

ROOT = Path(__file__).resolve().parents[1]
INDEX_PATH = ROOT / "data" / "embeddings" / "reference_index.json"
QUERY_PATH = ROOT / "datasets" / "evaluation" / "semantic_queries.json"
RECORD_PATH = ROOT / "datasets" / "processed" / "knowledge_seed.json"
REPORT_PATH = ROOT / "reports" / "evaluation" / "semantic_calibration.json"
THRESHOLDS = (0.5, 0.55, 0.6, 0.65, 0.7, 0.75)


async def main() -> int:
    index = SemanticIndex.load(INDEX_PATH)
    categories = {record["id"]: record["category"] for record in json.loads(RECORD_PATH.read_text(encoding="utf-8"))}
    queries = json.loads(QUERY_PATH.read_text(encoding="utf-8"))
    provider = BharatgenProvider(get_settings())
    results = []
    for query in queries:
        embedding = await provider.embed(query["text"])
        hits = index.search(embedding.vector, embedding.model_id, limit=1, threshold=-1.0)
        top = hits[0]
        results.append({"id": query["id"], "expected_category": query["expected_category"], "actual_category": categories[top.record_id], "score": round(top.score, 4)})
    metrics = []
    for threshold in THRESHOLDS:
        false_positives = sum(item["expected_category"] is None and item["score"] >= threshold for item in results)
        correct_scams = sum(item["expected_category"] == item["actual_category"] and item["score"] >= threshold for item in results if item["expected_category"])
        total_scams = sum(item["expected_category"] is not None for item in results)
        metrics.append({"threshold": threshold, "benign_false_positives": false_positives, "correct_scam_matches": correct_scams, "scam_recall": round(correct_scams / total_scams, 3)})
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(json.dumps({"queries": results, "threshold_metrics": metrics}, indent=2), encoding="utf-8")
    print({"report": str(REPORT_PATH.relative_to(ROOT)), "threshold_metrics": metrics})
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
