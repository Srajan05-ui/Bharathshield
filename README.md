# BharatShield x NyayaSetu

Privacy-conscious fraud-awareness and verified legal-information backend for Indian citizens.

## Current state

The FastAPI foundation provides versioned health, category, awareness, resource, scam-analysis, legal-search and Guardian endpoints. Deterministic signals and keyword fallback are implemented without making a safety guarantee. Live Param 2 embeddings are deliberately blocked pending official provider documentation and credentials.

## Local start

```powershell
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.app.main:app --reload
python -m pytest backend/tests
```

Copy `.env.example` to `.env` and replace values only through local environment configuration. See `docs/` and `PROGRESS.md` for scope and current limitations.
