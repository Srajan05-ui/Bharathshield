# 🛡️ BharatShield × NyayaSetu

> Privacy-conscious fraud awareness and source-linked legal information for Indian citizens.

## ✨ What works today

- 🔎 Scam analysis with Param 2 semantic retrieval and keyword fallback
- ⚖️ Source-linked legal-information search
- 📱 Guardian notification-preview analysis with privacy-preserving deduplication
- 📦 Versioned offline knowledge export
- 🔐 Validation, redaction, security headers, rate limits and safe errors
- 🧪 Tests, dataset validation, multilingual review controls and CI workflows

## 🚀 Quick start

```powershell
Copy-Item .env.example .env
python -m pip install -r backend/requirements.txt
python scripts/validate_datasets.py
python scripts/validate_multilingual_queue.py
python -m pytest backend/tests -q
```

Set these local `.env` values; never commit the file:

```env
BHARATGEN_API_URL=https://api-3cf4b59f.bharatgen.com/v1/embeddings
BHARATGEN_API_KEY=your-local-key
BHARATGEN_MODEL_NAME=param2-embedding
SEMANTIC_RETRIEVAL_ENABLED=true
SEMANTIC_SIMILARITY_THRESHOLD=0.65
```

Build the reviewed index and start the API:

```powershell
python -m scripts.build_reference_index
python -m uvicorn backend.app.main:app --reload
```

Open **http://127.0.0.1:8000/api/v1/docs** for interactive API documentation.

## 🔌 Core endpoints

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/health` | Safe dependency and fallback status |
| `POST /api/v1/scam/analyze` | Suspicious-message analysis |
| `POST /api/v1/legal/search` | Source-linked legal-information search |
| `POST /api/v1/guardian/analyze` | Opt-in sanitized notification-preview analysis |
| `GET /api/v1/offline/knowledge` | Versioned offline knowledge package |

## 🧪 Evaluation snapshot

The initial independent controls cover English, Hindi, Hinglish, Marathi and Kannada. They are encouraging but not a production benchmark.

- ✅ Top-1 accuracy: 100% on four initial scam controls
- ✅ Top-3 recall: 100% on the same controls
- ✅ Benign false positives: 0 on two initial controls
- ⚠️ Live embedding latency can be high, so explicit fallback remains essential

```powershell
python -m scripts.evaluate_retrieval
```

## 🔒 Privacy commitments

- No private analysis history is stored by default.
- Guardian deduplication retains only short-lived event IDs, never notification content.
- Offline exports exclude raw messages, embeddings, API keys and private data.
- Similarity is retrieval relevance, **not** a probability of fraud.
- Mixed-origin SMS datasets are evaluation-only, not authoritative knowledge or training data.

## 🛠️ Operations

```powershell
python -m scripts.export_offline_knowledge
python -m scripts.backup_database
python -m scripts.export_openapi
docker compose up --build
```

## 📚 Documentation and collaboration

Detailed product, security, data, model, testing and deployment decisions live in [`docs/`](docs/). Track work in [`PROGRESS.md`](PROGRESS.md) and follow [`AGENTS.md`](AGENTS.md).

- **Member 1:** backend, Param 2, retrieval, data, security, CI and deployment
- **Member 2:** frontend, PWA, Android/Capacitor and client-side offline experience
