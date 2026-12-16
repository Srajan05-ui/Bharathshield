# GitHub Actions Plan

`backend-ci.yml` installs pinned dependencies, runs Ruff, Pytest and dataset validation. `security.yml` runs Bandit and pip-audit; secret scanning with Gitleaks is added before public release. `build-validation.yml` will verify backend startup, Docker when introduced and frontend build when present. Workflows use least-privilege read permissions; untrusted PRs use test mocks only and never receive secrets. Deployment is manual and approval-gated.
