import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SEED_PATH = ROOT / "datasets" / "processed" / "knowledge_seed.json"
PACKAGE_PATH = ROOT / "data" / "offline" / "knowledge.json"


def build_package() -> dict[str, object]:
    records = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    verified = [
        {
            key: record[key]
            for key in ("id", "module", "category", "title", "search_text", "description", "warning_signs", "recommended_actions", "source_title", "source_url", "language", "last_verified")
        }
        for record in records
        if record["review_status"] == "verified"
    ]
    checksum = hashlib.sha256(SEED_PATH.read_bytes()).hexdigest()
    return {"version": f"v1-{checksum[:12]}", "checksum": checksum, "record_count": len(verified), "records": verified}


def export_package() -> dict[str, object]:
    package = build_package()
    PACKAGE_PATH.parent.mkdir(parents=True, exist_ok=True)
    PACKAGE_PATH.write_text(json.dumps(package, ensure_ascii=False), encoding="utf-8")
    return package
