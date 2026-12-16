import json
from pathlib import Path

QUEUE = Path("datasets/processed/multilingual_review_queue.json")


def main() -> int:
    tasks = json.loads(QUEUE.read_text(encoding="utf-8"))
    invalid = [task["task_id"] for task in tasks if task["review_status"] == "verified" and (not task["reviewer"] or not task["review_date"] or not task["translated_title"])]
    if invalid:
        raise ValueError(f"Verified translations missing review evidence: {invalid}")
    print({"tasks": len(tasks), "pending": sum(task["review_status"] == "pending_human_review" for task in tasks), "verified": sum(task["review_status"] == "verified" for task in tasks)})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
