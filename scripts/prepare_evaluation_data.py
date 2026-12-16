"""Prepare mixed-origin SMS datasets for local evaluation only; never model training."""

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "data files"
OUTPUT_PATH = ROOT / "data" / "evaluation" / "message_evaluation.jsonl"


def normalized_row(text: str, label: object, origin: str) -> dict[str, object]:
    return {
        "text": text.strip(),
        "label": "scam" if str(label).strip().casefold() in {"1", "spam", "scam"} else "benign",
        "data_origin": origin,
        "review_status": "evaluation_only",
        "training_permitted": False,
    }


def main() -> int:
    data = json.loads((SOURCE_DIR / "data.json").read_text(encoding="utf-8"))
    json_rows = [normalized_row(row["text"], row["label"], "mixed_origin_cc_by_4") for row in data["rows"]]
    with (SOURCE_DIR / "scam_hum_india.csv").open(encoding="utf-8-sig", newline="") as stream:
        csv_rows = [normalized_row(row["text"], row["label"], "mixed_origin_apache_2") for row in csv.DictReader(stream)]
    records = [row for row in [*json_rows, *csv_rows] if row["text"]]
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8") as stream:
        for record in records:
            stream.write(json.dumps(record, ensure_ascii=False) + "\n")
    print({"output": str(OUTPUT_PATH.relative_to(ROOT)), "records": len(records), "purpose": "evaluation_only"})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
