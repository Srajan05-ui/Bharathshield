# API Contract v1

Base path: `/api/v1`. Errors use `{ "request_id", "error": {"code", "message"} }` and never echo sensitive input.

| Endpoint | Purpose |
|---|---|
| `GET /health` | Dependency-safe availability statuses |
| `GET /categories` | Documented fraud/legal categories |
| `POST /scam/analyze` | Analyze text with optional `language`, `source_app`, `result_limit` |
| `POST /legal/search` | Retrieve verified legal-information records |
| `POST /guardian/analyze` | Analyze an opt-in sanitized preview with `event_id` |
| `GET /resources`, `/awareness` | Verified educational content |
| `GET /offline/knowledge`, `/offline/version` | Versioned non-private offline package |

Analysis responses include `request_id`, `analysis_mode`, a non-probabilistic status, matched documented records, citations, recommended actions and limitations. Semantic scores never imply probability of fraud. `POST /legal/search` now returns a source-linked record with `record_id`, category, description, recommended actions, source title/URL and `last_verified`; it always includes a legal-information disclaimer. Detailed schemas and examples will be exported from OpenAPI as routes are implemented and shared with Member 2 before changes.

`GET /offline/knowledge` returns a versioned package containing only reviewed public knowledge records and source metadata. It excludes private analyses, raw message datasets, API keys and embedding vectors. `GET /offline/version` exposes the package version and record count for client cache validation.

`POST /guardian/analyze` accepts only an opted-in, sanitized notification preview and client-generated event ID. Repeated event IDs are deduplicated for a short period without retaining notification content. It uses calibrated semantic retrieval when enabled and labels keyword fallback otherwise.
