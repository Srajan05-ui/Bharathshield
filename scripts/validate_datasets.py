import json
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

REQUIRED_FIELDS = {"id", "module", "category", "title", "search_text", "description", "warning_signs", "recommended_actions", "source_title", "source_url", "language", "data_origin", "review_status", "last_verified"}


def main() -> int:
    records = json.loads((Path(__file__).resolve().parents[1] / "datasets" / "processed" / "knowledge_seed.json").read_text(encoding="utf-8"))
    identifiers: set[str] = set()
    errors: list[str] = []
    for record in records:
        missing = REQUIRED_FIELDS - record.keys()
        if missing:
            errors.append(f"{record.get('id', '<unknown>')}: missing {sorted(missing)}")
        if record.get("id") in identifiers:
            errors.append(f"duplicate id: {record['id']}")
        identifiers.add(record.get("id", ""))
        if urlparse(record.get("source_url", "")).scheme != "https":
            errors.append(f"{record.get('id', '<unknown>')}: source_url must use https")
        try:
            date.fromisoformat(record["last_verified"])
        except (KeyError, TypeError, ValueError):
            errors.append(f"{record.get('id', '<unknown>')}: invalid last_verified")
    if errors:
        print("Dataset validation failed:\n" + "\n".join(errors))
        return 1
    print(f"Dataset validation passed: {len(records)} records")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
