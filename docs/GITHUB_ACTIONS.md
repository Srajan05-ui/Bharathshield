# GitHub Actions Plan

`backend-ci.yml` will install pinned dependencies, run Ruff, Pytest and dataset validation. `security.yml` will run Bandit, pip-audit and Gitleaks. `build-validation.yml` will verify backend startup, Docker when introduced and frontend build when present. Workflows use least-privilege read permissions; untrusted PRs use test mocks only and never receive secrets. Deployment is manual and approval-gated.
