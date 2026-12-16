"""Build a local Param 2 index from reviewed knowledge records only."""

import asyncio
import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path

from backend.app.config import get_settings
from backend.app.providers.bharatgen_provider import BharatgenProvider

ROOT = Path(__file__).resolve().parents[1]
DATASET_PATH = ROOT / "datasets" / "processed" / "knowledge_seed.json"
INDEX_PATH = ROOT / "data" / "embeddings" / "reference_index.json"


async def build() -> dict[str, object]:
    records = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    eligible = [record for record in records if record["review_status"] == "verified"]
    provider = BharatgenProvider(get_settings())
    embedded = []
    dimensions: int | None = None
    for record in eligible:
        result = await provider.embed(record["search_text"])
        if dimensions is None:
            dimensions = result.dimensions
        if result.dimensions != dimensions:
            raise ValueError("Provider returned inconsistent vector dimensions.")
        embedded.append({"record_id": record["id"], "module": record["module"], "vector": list(result.vector)})
    checksum = hashlib.sha256(DATASET_PATH.read_bytes()).hexdigest()
    output = {
        "metadata": {
            "model_id": get_settings().bharatgen_model_name,
            "dimensions": dimensions,
            "dataset_sha256": checksum,
            "generated_at": datetime.now(UTC).isoformat(),
            "record_count": len(embedded),
        },
        "records": embedded,
    }
    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    INDEX_PATH.write_text(json.dumps(output, ensure_ascii=False), encoding="utf-8")
    return {"output": str(INDEX_PATH.relative_to(ROOT)), "records": len(embedded), "dimensions": dimensions}


if __name__ == "__main__":
    print(asyncio.run(build()))
