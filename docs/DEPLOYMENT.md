# Deployment

Windows development uses a Python 3.11 virtual environment, pinned backend dependencies, a local SQLite path and `.env` variables (`APP_ENV`, `APP_NAME`, `DATABASE_URL`, `BHARATGEN_*`, timeout/retry settings, `SECRET_KEY`, `ALLOWED_ORIGINS`). Never commit real values. Run dataset validation, initialize data/indexes, run tests, then start Uvicorn. Docker follows core functionality and uses a non-root user and health check. Hosting selection must verify HTTPS, persistent storage, RAM, cold starts, secret handling and free-tier limitations.
