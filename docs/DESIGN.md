# System Design

## Architecture

BharatShield is a modular Python monolith: FastAPI routes validate and redact input, services coordinate rules and retrieval, repositories access SQLite/FTS5, and providers isolate Param 2 HTTP calls. The application does not retain private analysis inputs.

```mermaid
flowchart LR
  Client --> API[FastAPI API]
  API --> Redaction[Validation and redaction]
  Redaction --> Rules[Deterministic indicators]
  Redaction --> Retrieval[Semantic or keyword retrieval]
  Retrieval --> Provider[Param 2 provider]
  Retrieval --> DB[(SQLite + FTS5 knowledge)]
  Rules --> Response[Source-linked safe response]
  Retrieval --> Response
```

## Request lifecycle

Each request receives a request ID, size/schema validation, redaction and rate-limit checks. The service attempts compatible semantic retrieval only when the provider and index metadata are valid. Otherwise it uses keyword fallback. Safe exceptions return a consistent error envelope without inputs or secrets.

## Data model

```mermaid
erDiagram
  SOURCE_REGISTRY ||--o{ KNOWLEDGE_RECORD : supports
  FRAUD_CATEGORY ||--o{ KNOWLEDGE_RECORD : classifies
  KNOWLEDGE_RECORD }o--o{ REPORTING_RESOURCE : links
  EMBEDDING_METADATA ||--o{ KNOWLEDGE_RECORD : indexes
```

Knowledge records retain source/provenance metadata; analysis history is intentionally absent. Guardian events are deduplicated by client event ID without storing raw notification content.

## Boundaries and fallback

The Android client obtains explicit notification permission, performs local redaction and controls cloud opt-in. The backend never bypasses OS restrictions. Fallback responses are labelled `keyword_fallback`; client-only content is labelled `offline_client`; unavailable dependencies are labelled `service_unavailable`.

## Errors and accessibility

Responses use stable machine codes and concise user-safe messages. Content is structured for translation and screen readers; warning severity is never communicated by color alone.
