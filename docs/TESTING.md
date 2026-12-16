# Testing Strategy

Unit tests cover validation, redaction, rules, provider parsing, dimensions, cosine similarity and fallback. Integration tests cover startup, health, SQLite/FTS, error envelopes and API schemas. Security tests cover rate-limit responses, security headers, injection, XSS-safe output, auth boundaries, secret/raw-log absence, malicious URLs and abuse. Evaluation uses independent English, Hindi, Marathi, Kannada and Hinglish queries including legitimate, ambiguous, misspelled and mixed-language inputs. Report measured quality, latency and outage-recovery results separately from goals.

Run `python -m scripts.evaluate_retrieval` only after building the local reference index. It sends the independent control queries to Param 2 and reports observed top-1 accuracy and benign false positives; results are evidence, not a production-quality claim.
