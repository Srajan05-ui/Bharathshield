# BharatShield x NyayaSetu - Product Requirements

## Problem and users

Indian citizens need a fast, privacy-conscious way to recognize common digital fraud and find verified reporting or legal-information resources. Primary users submit suspicious messages manually or, after explicit opt-in, a sanitized Android notification preview. Secondary users browse awareness material and offline safety resources.

## Core journeys

1. A user submits a suspicious SMS, WhatsApp, Gmail or manual message and receives documented fraud-pattern matches, warning signs, precautions, official reporting channels and limitations.
2. A user searches NyayaSetu for verified complaint, consumer, banking or legal-aid guidance and receives source-linked records, not generated legal advice.
3. An opted-in Android companion redacts a notification preview locally, sends only permitted text, and shows a non-invasive safety alert.
4. During provider or network failure, users receive explicitly labelled keyword/offline guidance.

## Modules

- Scam analysis and deterministic risk indicators
- Verified fraud, legal and reporting knowledge retrieval
- Guardian notification analysis API
- Offline knowledge export and keyword fallback
- Health, categories, awareness and resources APIs

## Requirements

Functional requirements are versioned endpoints, multilingual input handling, source attribution, provider isolation, semantic retrieval when Param 2 is available, FTS/keyword fallback, privacy redaction and safe health diagnostics. Non-functional requirements are no raw-message retention by default, bounded requests, reliable errors, accessibility-ready responses, testability and reproducible local setup.

## Priorities

- **Must:** backend foundation, verified seed data, Param 2 interface, retrieval/fallback, fraud and legal APIs, privacy controls, tests and documentation.
- **Should:** Guardian API, offline package, CI, security tests and deployment assets.
- **Could:** moderated community reports, aggregation and clustering.
- **Won't during event:** alternative runtime models, compulsory accounts, paid authentication, hidden monitoring.

## Acceptance criteria and metrics

A request never marks unmatched content safe; outputs include mode, limitations and sources; invalid/sensitive input is safely handled; fallback is explicit. Evaluation goals (not claimed results) are top-1 >=85%, top-3 >=90%, false positives <10%, and typical latency <3 seconds using independent multilingual queries.

## Constraints and future scope

Only the permitted Param 2 embedding model may run during the competition. Official provider documentation governs all live integration. Post-event work may evaluate a new provider only on a separate branch after authorization.
