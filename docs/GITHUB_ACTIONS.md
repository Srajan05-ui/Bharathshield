# GitHub Actions Plan

`backend-ci.yml` installs pinned dependencies, runs Ruff, Pytest, verified-dataset validation and multilingual-review-queue validation. `security.yml` runs Bandit and pip-audit; secret scanning with Gitleaks is added before public release. `build-validation.yml` builds the non-root Docker image and imports the backend app; frontend build validation is added when Member 2's frontend exists. Workflows use least-privilege read permissions; untrusted PRs use test mocks only and never receive secrets. Deployment is manual and approval-gated.
