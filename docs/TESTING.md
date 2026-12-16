# Testing Strategy

Unit tests cover validation, redaction, rules, provider parsing, dimensions, cosine similarity and fallback. Integration tests cover startup, health, SQLite/FTS, error envelopes and API schemas. Security tests cover injection, XSS-safe output, auth boundaries, secret/raw-log absence, malicious URLs and abuse. Evaluation uses independent English, Hindi, Marathi, Kannada and Hinglish queries including legitimate, ambiguous, misspelled and mixed-language inputs. Report measured quality, latency and outage-recovery results separately from goals.
