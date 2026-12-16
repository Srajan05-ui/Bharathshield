"""Evaluate Param 2 retrieval using independent multilingual controls only."""

import asyncio
import json
import time
from pathlib import Path

from backend.app.config import get_settings
from backend.app.providers.bharatgen_provider import BharatgenProvider
from backend.app.services.semantic import SemanticIndex

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "data" / "embeddings" / "reference_index.json"
QUERIES = ROOT / "datasets" / "evaluation" / "multilingual_queries.json"
RECORDS = ROOT / "datasets" / "processed" / "knowledge_seed.json"
REPORT = ROOT / "reports" / "evaluation" / "multilingual_retrieval.json"


async def main() -> int:
    index = SemanticIndex.load(INDEX)
    categories = {record["id"]: record["category"] for record in json.loads(RECORDS.read_text(encoding="utf-8"))}
    queries = json.loads(QUERIES.read_text(encoding="utf-8"))
    provider = BharatgenProvider(get_settings())
    results = []
    for query in queries:
        started = time.perf_counter()
        embedding = await provider.embed(query["text"])
        hits = index.search(embedding.vector, embedding.model_id, limit=3, threshold=0.65)
        actual = categories[hits[0].record_id] if hits else None
        top_3 = [categories[hit.record_id] for hit in hits]
        results.append({"id": query["id"], "language": query["language"], "expected": query["expected_category"], "actual": actual, "top_3": top_3, "latency_ms": round((time.perf_counter() - started) * 1000, 1)})
    scams = [item for item in results if item["expected"]]
    benign = [item for item in results if not item["expected"]]
    latencies = sorted(item["latency_ms"] for item in results)
    p95_index = max(0, int(len(latencies) * 0.95) - 1)
    report = {"top_1_accuracy": sum(item["expected"] == item["actual"] for item in scams) / len(scams), "top_3_recall": sum(item["expected"] in item["top_3"] for item in scams) / len(scams), "benign_false_positives": sum(item["actual"] is not None for item in benign), "average_latency_ms": round(sum(latencies) / len(latencies), 1), "p95_latency_ms": latencies[p95_index], "results": results}
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print({"report": str(REPORT.relative_to(ROOT)), **report})
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
