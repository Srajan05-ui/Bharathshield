# 🛡️ JanSuraksha

### Digital safety awareness, grounded in trustworthy sources

JanSuraksha helps people in India examine suspicious messages and find source-linked information about cyber fraud, complaints and next steps. It combines a web interface, a FastAPI backend and BharatGen's **Param 2 embedding model** to retrieve documented patterns—not to declare whether a message is fraudulent or safe.

🌐 **[Open the live website](https://bharathshield-frontend.vercel.app/)** · 🔌 **[API documentation](https://bharathshield-pp3p.onrender.com/api/v1/docs)** · 📗 **[API contract](docs/API_CONTRACT.md)**

> **Project status:** Functional web demo and backend under active development. Legal content is general information, not legal advice. JanSuraksha is an independent project, not an official government or police website.

## 📸 The experience

### A clear starting point

![JanSuraksha homepage with cyber-safety navigation and shield illustration](docs/assets/home.png)

### Check a suspicious message

![Message-check page with privacy guidance and analysis form](docs/assets/message-check.png)

## 🎯 The problem

Fraudulent messages can create urgency, impersonate institutions or ask for sensitive information. People need an accessible way to pause, understand possible warning signs and locate official information—especially when a message does not fit an exact keyword.

## 💡 How JanSuraksha helps

1. **🔎 Check a message:** submit a suspicious text and receive potential documented matches, warning signs, recommended actions and source links.
2. **⚖️ Find guidance:** search a small set of source-linked cybercrime, banking and consumer-information records.
3. **📚 Explore resources:** find official reporting and support channels.
4. **📦 Save guidance offline:** store public knowledge on the device and search it locally after disconnecting. Submitted messages are not included.
5. **📱 Guardian API:** an endpoint accepts an opted-in, sanitized notification preview. The Android notification-listener companion is **not yet implemented or real-device tested**.

The web interface has English and **partial** Hindi/Marathi controls. Source-linked guidance and detailed analysis results are currently in English. Other-language messages can be submitted, but coverage varies and has not been comprehensively evaluated.

## 🧠 How it works

```mermaid
flowchart LR
    U[Web interface / Guardian client] --> A[FastAPI v1]
    A --> V[Validate and redact input]
    V --> P[Param 2 query embedding]
    P --> I[Local reference index + cosine search]
    I --> R[Source-linked results and limitations]
    V --> F[Keyword fallback]
    F --> R
    A --> K[(SQLite knowledge records)]
    K --> O[Public offline package]
    O --> U
```

The backend embeds a redacted query and compares it with reviewed reference embeddings when semantic mode and the index are available. A configured timeout or provider/index failure uses a labelled keyword fallback. **Similarity is retrieval relevance, not a fraud probability.** An unmatched message is not automatically safe.

Only the permitted Param 2 embedding model is used as a runtime AI model; no generative legal answer or classifier is used. See [model usage](docs/MODEL_USAGE.md) and [data provenance](docs/DATA_SOURCES.md).

## 🧰 Technology

| Layer | Technology |
| --- | --- |
| Web frontend | Vite, JavaScript, responsive CSS, service worker |
| Backend | Python, FastAPI, Pydantic, HTTPX |
| Retrieval | BharatGen Param 2 embeddings, NumPy cosine similarity, keyword fallback |
| Knowledge storage | SQLite and FTS5; source-attributed records |
| Testing & delivery | Pytest, Ruff, Node tests, GitHub Actions, Docker configuration |
| Current demo hosting | Vercel frontend and Render backend |

## 🚀 Run locally

**Requirements:** Python 3.11, Node.js 22 and npm. Run commands from the repository root unless noted.

### 1. Configure the backend

```powershell
Copy-Item .env.example .env
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
```

For semantic mode, set these values in `.env` using your own authorized key. **Never commit or share the key.** Omit these settings or leave semantic mode disabled to use keyword fallback.

```env
BHARATGEN_API_URL=https://api-3cf4b59f.bharatgen.com/v1/embeddings
BHARATGEN_API_KEY=your-private-key
BHARATGEN_MODEL_NAME=param2-embedding
SEMANTIC_RETRIEVAL_ENABLED=true
SEMANTIC_SIMILARITY_THRESHOLD=0.65
```

Generate the local reference index from reviewed records; this makes external Param 2 calls:

```powershell
python -m scripts.build_reference_index
```

### 2. Start backend and frontend

```powershell
# Terminal 1, repository root
python -m uvicorn backend.app.main:app --reload
```

```powershell
# Terminal 2
cd frontend
npm ci
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173`. The backend API docs are at `http://127.0.0.1:8000/api/v1/docs`. If using a different frontend origin, add that exact origin to backend `ALLOWED_ORIGINS`. For deployment, configure the public `VITE_API_BASE_URL` at frontend build time; it must not contain secrets.

## 🔌 API at a glance

| Endpoint | Purpose |
| --- | --- |
| `GET /api/v1/health` | Database, provider, index and fallback status |
| `POST /api/v1/scam/analyze` | Suspicious-message retrieval and warnings |
| `POST /api/v1/legal/search` | Source-linked legal-information search |
| `POST /api/v1/guardian/analyze` | Opt-in sanitized notification-preview analysis |
| `GET /api/v1/resources` | Reporting and support resources |
| `GET /api/v1/offline/knowledge` | Versioned public offline knowledge package |

Schemas, examples and limitations: [API contract](docs/API_CONTRACT.md). Interactive OpenAPI: `/api/v1/docs`.

## 🧪 Testing and evaluation

```powershell
python scripts/validate_datasets.py
python scripts/validate_multilingual_queue.py
python -m pytest backend/tests -q
python -m ruff check backend scripts
cd frontend
npm test
npm run build
```

The initial multilingual control run reported **4/4 top-1 and top-3 scam matches** and **0/2 benign false positives**. This six-query sample is too small to establish real-world accuracy. A subsequent live latency run averaged about 11.5 seconds across six queries; provider performance varies, and the API has a shorter semantic time budget with fallback. Broader independent testing, calibration and measured reports remain necessary. See [testing strategy](docs/TESTING.md).

## 🔐 Privacy and safety

- No private analysis history is stored by default; best-effort redaction is **not a guarantee** that all sensitive information is removed.
- Users should remove OTPs, passwords, personal identifiers and financial details before submitting text. Semantic analysis may send the redacted text to the configured embedding provider.
- Guardian deduplication retains short-lived event IDs in memory. Notification previews must be sanitized locally and sent only with informed opt-in.
- The offline package contains public knowledge, not private messages, API keys or embeddings.
- Mixed-origin SMS datasets are isolated for evaluation; they are not presented as verified incidents or used for model training.

## 🗺️ Current scope and next steps

The current seed dataset contains **12 source-linked English records**. Priorities include expanding reviewed fraud/legal coverage, human-reviewing multilingual content, larger independent evaluation, stronger deployed storage/index reliability, accessibility testing, and Android Guardian integration. See [progress](PROGRESS.md), [security](docs/SECURITY.md), and [deployment](docs/DEPLOYMENT.md).

## 🤝 Team responsibilities

Member 1 owns backend, data, Param 2 integration, retrieval, security, CI and deployment. Member 2 owns frontend, PWA, Android integration and client testing. Contributions follow [AGENTS.md](AGENTS.md).
