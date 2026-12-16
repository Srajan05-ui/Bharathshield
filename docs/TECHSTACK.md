# Technology Stack

| Area | Selected | Rationale |
|---|---|---|
| Runtime | Python 3.11 | Available supported local runtime |
| API | FastAPI, Uvicorn, Pydantic Settings | Typed, documented ASGI service |
| HTTP | HTTPX | Timeouts and testable provider client |
| Storage | SQLite, SQLAlchemy, FTS5 | Portable local demo and future PostgreSQL path |
| Retrieval | NumPy cosine similarity plus FTS5 | Transparent, model-agnostic retrieval/fallback |
| Tests | Pytest, Ruff, Bandit, pip-audit | Focused quality/security checks |
| CI | GitHub Actions | PR checks with least privilege |

Dependencies will be pinned in backend requirements after the initial scaffold. Redis, Kafka, Kubernetes, paid APIs and alternative runtime AI models are out of scope.
