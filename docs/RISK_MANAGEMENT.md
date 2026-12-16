# Risk Management

| Risk | Probability | Impact | Mitigation | Owner |
|---|---:|---:|---|---|
| Provider API unavailable | Medium | High | Isolated provider, keyword fallback, explicit mode | Member 1 |
| Unverified guidance | Medium | High | Official-source provenance and review dates | Both |
| Sensitive notification leakage | Medium | High | Local redaction, opt-in, no retention | Both |
| Retrieval mismatch | Medium | Medium | Index metadata validation and independent evaluation | Member 1 |
| Scope/time overrun | High | Medium | P0-first schedule, defer optional reports | Both |

Recover by switching to the documented fallback, recording the limitation and restoring verified artifacts where needed.
