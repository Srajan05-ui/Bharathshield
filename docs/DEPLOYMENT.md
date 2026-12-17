# Deployment

Windows development uses a Python 3.11 virtual environment, pinned backend dependencies, a local SQLite path and `.env` variables (`APP_ENV`, `APP_NAME`, `DATABASE_URL`, `BHARATGEN_*`, timeout/retry settings, `SECRET_KEY`, `ALLOWED_ORIGINS`). Never commit real values. Run dataset validation, initialize data/indexes, run tests, then start Uvicorn. Docker follows core functionality and uses a non-root user and health check. Hosting selection must verify HTTPS, persistent storage, RAM, cold starts, secret handling and free-tier limitations.

For Cloudflare Pages frontend setup and the backend Workers compatibility decision, see [CLOUDFLARE_DEPLOYMENT.md](CLOUDFLARE_DEPLOYMENT.md).

## Docker

After creating a local `.env`, run `docker compose up --build`. The named volume persists `/app/data`; do not expose the service directly to the internet without a trusted HTTPS reverse proxy and restricted origins.

## Recovery

Validate a backup with `python -m scripts.restore_database data/backups/<file>.db`. Restore only after review with the explicit `--apply` flag. Stop the API before an actual restore.
