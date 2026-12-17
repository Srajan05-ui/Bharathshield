# 🛡️ JanSuraksha

### Digital safety awareness, grounded in trustworthy sources

JanSuraksha helps people in India examine suspicious messages and find source-linked information about cyber fraud, complaints and next steps. It combines a web interface, a FastAPI backend and BharatGen's **Param 2 embedding model** to retrieve documented patterns—not to declare whether a message is fraudulent or safe.

🌐 **[Open the live website](https://bharathshield-frontend.vercel.app/)** · 🔌 **[API documentation](https://bharathshield-pp3p.onrender.com/api/v1/docs)** · 📗 **[API contract](docs/API_CONTRACT.md)**

> **Project status:** Functional web demo and backend under active development. Legal content is general information, not legal advice. JanSuraksha is an independent project, not an official government or police website.

## 📸 The experience

### A clear starting point

![JanSuraksha homepage with animated shield hero and cyber-safety navigation](docs/assets/home.png)

### Explainable warning signs (`#check`)

See which literal indicators were actually found in your submitted message separately from general documented advice—without treating similarity as a fraud probability.

![Explainable warning signs separating found cues from general guidance](docs/assets/message-check.png)

### 🚨 "I've already been scammed" recovery guide (`#recovery`)

Choose what happened (*sent money*, *shared an OTP/PIN/password*, *clicked a link*, or *installed a remote-access app*) for a source-linked, checkable action checklist with direct `1930` helpline and [National Cybercrime Reporting Portal](https://cybercrime.gov.in/Webform/cyber_suspect.aspx) links.

![Recovery guide with 1930 emergency banner and interactive checklist](docs/assets/recovery-guide.png)

### 💳 Interactive UPI & QR safety check (`#upi`)

Verify PIN-to-receive, QR-refund, Collect-request, and screen-sharing claims with a 2-step payment check and [RBI BE(A)WARE](https://rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf) guidance.

![Interactive UPI and QR safety check showing Money IN vs Money OUT guidance](docs/assets/upi-check.png)

### 📱 Consent-first Guardian companion (`#guardian`)

Preview local-first notification checks with global pause, per-app toggles (`SMS`, `WhatsApp`, `Gmail`), and a separate off-by-default cloud analysis opt-in, alongside the Kotlin blueprint in `mobile/android-guardian/`.

![Consent-first Guardian companion controls and notification preview](docs/assets/guardian.png)

### 📴 Offline safety kit (`#offline`)

Access the bundled emergency checklist, `1930` helpline, `cybercrime.gov.in`, RBI CMS, and `1915` contacts with explicit **Last reviewed** labels even without internet, plus local search across saved knowledge records.

![Offline safety kit with bundled emergency checklist, official contacts, and review dates](docs/assets/offline-kit.png)

## 🎯 The problem

Fraudulent messages can create urgency, impersonate institutions or ask for sensitive information. People need an accessible way to pause, understand possible warning signs and locate official information—especially when a message does not fit an exact keyword.

**Example:** someone receives a message asking for an OTP to unblock a bank account. They can remove personal details, check the message, and review any identified warning signs and official reporting links. A result is informational and does not prove that a message is safe or fraudulent.

**Who it is for:** people in India seeking accessible first-step digital safety information, including people helping family members respond to a suspicious message.

## 💡 How JanSuraksha helps

1. **🔎 Explainable message check:** submit a suspicious text to see literal warning indicators found in your text separately from general documented warning signs, plus recommended actions and source links.
2. **⚖️ Find guidance:** search a small set of source-linked cybercrime, banking and consumer-information records.
3. **📚 Explore resources:** find official reporting and support channels.
4. **📦 Offline safety kit:** access the bundled emergency checklist, `1930` helpline, and official reporting contacts with last-reviewed dates even without internet, or save the full public knowledge package locally. Submitted messages are never included.
5. **📱 Consent-first Guardian companion:** interactive web consent console (global pause, per-app toggles, local-only inspection, and separate opt-in for `/api/v1/guardian/analyze`) plus a starter Kotlin blueprint in `mobile/android-guardian/`. Android Gradle builds and real-device notification-listener testing are **still pending**.
6. **🆘 "I've already been scammed" recovery guide & UPI/QR safety check:** interactive checklists for sent money, shared OTP/PIN, clicked link, or installed remote app with `1930` and `cybercrime.gov.in` links (never promises recovery or submits reports automatically), plus an interactive RBI-sourced UPI/QR check.

Navigation, warning-sign indicators, UPI/QR safety check, recovery checklists, Guardian controls, and the offline safety kit are available in **English, Hindi, and Marathi**. The interface and these languages have automated coverage; English, Hindi and Marathi home-page switching has also been checked in a browser. Backend source-linked knowledge records and some backend response text remain in English. Hindi and Marathi safety translations still require fluent human review.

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
| Web frontend | Vite, ES modules, animated responsive CSS, PWA service worker |
| Mobile blueprint | Kotlin `NotificationListenerService` starter (`mobile/android-guardian/`, real-device testing pending) |
| Backend | Python 3.11, FastAPI, Pydantic, HTTPX |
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

The recorded Param 2 control run reported **4/4 top-1 and top-3 scam matches** and **0/2 benign false positives**. The controls include English, Hindi, Romanized Hindi, Marathi and one benign Kannada query. The report records the expected and returned categories for each query: [queries](datasets/evaluation/multilingual_queries.json) · [results](reports/evaluation/multilingual_retrieval.json) · [evaluation script](scripts/evaluate_retrieval.py). This six-query sample is too small to establish real-world accuracy; it does not establish full Kannada interface support. A recorded live run averaged about 11.5 seconds across six queries; provider performance varies, and the API has a shorter semantic time budget with fallback. A comparable keyword baseline and broader independent testing remain future work. See [testing strategy](docs/TESTING.md).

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
