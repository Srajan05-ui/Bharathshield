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

Analysis responses include `request_id`, `analysis_mode`, a non-probabilistic status, `found_indicators` (literal surface pattern cues detected in the redacted text, distinct from retrieved guidance), matched documented records, citations, recommended actions and limitations. Semantic scores never imply probability of fraud. `POST /legal/search` now returns a source-linked record with `record_id`, category, description, recommended actions, source title/URL and `last_verified`; it always includes a legal-information disclaimer. Detailed schemas and examples will be exported from OpenAPI as routes are implemented and shared with Member 2 before changes.

`GET /offline/knowledge` returns a versioned package containing only reviewed public knowledge records and source metadata. It excludes private analyses, raw message datasets, API keys and embedding vectors. `GET /offline/version` exposes the package version and record count for client cache validation.

`POST /guardian/analyze` accepts only an opted-in, sanitized notification preview and client-generated event ID. Repeated event IDs are deduplicated for a short period without retaining notification content. It uses calibrated semantic retrieval when enabled and labels keyword fallback otherwise.

Export the current versioned schema with `python -m scripts.export_openapi`. The generated report is local/ignored; the live schema is available at `/api/v1/openapi.json` and interactive documentation at `/api/v1/docs`.

## Integration examples

```json
POST /api/v1/scam/analyze
{"text":"Pay a registration fee now for a work-from-home job.","source_app":"sms","result_limit":3}
```

```json
POST /api/v1/legal/search
{"query":"bank complaint RBI CMS","language":"en","result_limit":3}
```

```json
POST /api/v1/guardian/analyze
{"text":"Sanitized notification preview only","source_app":"sms","event_id":"client-generated-unique-id"}
```

Clients must inspect `analysis_mode`, preserve `request_id` for support, show source links, and never interpret a no-match response as a message being safe.

When semantic retrieval is enabled, the provider call has a total time budget controlled by `SEMANTIC_REQUEST_TIMEOUT_SECONDS` (default 3 seconds). On timeout, scam and Guardian analysis use `keyword_fallback`; this is not a guarantee that the message is safe.

`GET /health` exposes safe dependency states only: database, semantic-provider configuration, semantic-index compatibility, semantic enablement and fallback availability. It never returns endpoint credentials or model vectors.

The `database` field reports `ready` after a basic knowledge-table query or `unavailable` on a database error. `status` becomes `degraded` when the database check fails. Provider `configured` and index `ready` do not prove a live provider call will succeed.

`semantic_index` reports `stale` when the reference index no longer matches the reviewed dataset or its record metadata. In that case semantic analysis falls back to keyword mode until the index is rebuilt. Scam and Guardian semantic searches filter to fraud records.
