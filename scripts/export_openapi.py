import json
from pathlib import Path

from backend.app.main import app

if __name__ == "__main__":
    output = Path("reports/openapi.json")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(app.openapi(), indent=2), encoding="utf-8")
    print({"output": str(output), "version": app.version})
