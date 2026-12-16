# BharatShield contributor guide

## Scope and ownership

- Member 1 owns `backend/`, backend datasets, retrieval, provider integration, security, CI, evaluation and deployment.
- Member 2 owns `frontend/` and `mobile/`. Do not change those areas without coordination.
- Work on `feature/backend`; integrate through `develop`; `main` is the stable release branch.

## Standards

- Use Python 3.11, type hints, FastAPI/Pydantic models, parameterized SQLAlchemy queries and Ruff formatting.
- Never log, persist, cache or expose raw analyzed messages, notification previews, credentials, secrets or unredacted identifiers.
- Runtime AI is restricted to the officially documented Param 2 embedding provider. Test mocks must be explicit and cannot be enabled in production.
- Knowledge claims need an attributable official/licensed source, provenance, review status and verification date.
- Preserve API compatibility and update `docs/API_CONTRACT.md` before endpoint changes shared with Member 2.

## Commands (once dependencies exist)

```powershell
python -m pytest backend/tests
python -m ruff check backend
python scripts/validate_datasets.py
```

## Prohibited operations

- No force pushes, branch deletion, unreviewed merges, secret commits, paid services or destructive data changes.
- Do not fetch or open suspicious URLs submitted for analysis.
- Do not bypass OS notification permissions, CAPTCHA, source licenses or access controls.

## Definition of done

An item is implemented, tested, documented, secure by default, has safe error handling, and is recorded in `PROGRESS.md` with any remaining limitations.
