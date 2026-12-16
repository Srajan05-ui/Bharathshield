"""Create translation-review tasks without generating or publishing translated guidance."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "datasets" / "processed" / "knowledge_seed.json"
OUTPUT = ROOT / "datasets" / "processed" / "multilingual_review_queue.json"
LANGUAGES = ("hi", "mr", "kn", "hi-Latn")


def main() -> int:
    records = json.loads(SOURCE.read_text(encoding="utf-8"))
    queue = [
        {
            "task_id": f"{record['id']}-{language}",
            "source_record_id": record["id"],
            "target_language": language,
            "source_title": record["title"],
            "source_url": record["source_url"],
            "translated_title": None,
            "translated_description": None,
            "translated_warning_signs": [],
            "translated_recommended_actions": [],
            "review_status": "pending_human_review",
            "reviewer": None,
            "review_date": None,
        }
        for record in records
        if record["review_status"] == "verified"
        for language in LANGUAGES
    ]
    OUTPUT.write_text(json.dumps(queue, ensure_ascii=False, indent=2), encoding="utf-8")
    print({"output": str(OUTPUT.relative_to(ROOT)), "tasks": len(queue), "status": "pending_human_review"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
