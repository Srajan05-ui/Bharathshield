# Security and Privacy

## Threat model

Threats include malicious/oversized input, prompt-like content, injection, XSS in downstream UI, provider failure, credential leakage, abusive automation, unauthorized administration and sensitive notification leakage.

## Controls

- Strict Pydantic schemas, length limits, parameterized SQLAlchemy queries, timeouts, request IDs, rate limits and restricted CORS.
- Security headers, HTTPS in deployment, generic client errors and structured logs that exclude message text and secrets.
- Best-effort redaction of phone/email, Aadhaar/PAN-like identifiers, card/account numbers, OTPs, credentials and sensitive URL parameters before provider calls.
- Secrets use environment variables only; `.env` is ignored; rotation and incident actions are documented.
- No private analysis persistence or caching by default. Community reports, if added, require consent, sanitization, moderation and separation from verified records.

## Incident response

Contain exposure, rotate affected secrets, preserve minimal audit data, restore verified data/indexes from snapshots, assess impact, fix and record the incident. Backups are encrypted where hosted and restoration is tested.
