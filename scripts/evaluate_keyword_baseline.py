"""Evaluate the deterministic scam fallback on the public multilingual controls."""

import json
from pathlib import Path

from backend.app.services.analysis import analyze

ROOT = Path(__file__).resolve().parents[1]
QUERIES = ROOT / "datasets" / "evaluation" / "multilingual_queries.json"


def main() -> None:
    queries = json.loads(QUERIES.read_text(encoding="utf-8"))
    results = []
    for query in queries:
        response = analyze(query["text"], "evaluation", 3)
        results.append({
            "id": query["id"],
            "expected": query["expected_category"],
            "actual": response.potential_category,
            "top_3": [match.category for match in response.documented_matches],
        })
    print(json.dumps(results, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
