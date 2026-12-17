# GitHub Actions Plan

`backend-ci.yml` installs pinned dependencies, runs Ruff, Pytest, verified-dataset validation and multilingual-review-queue validation. `security.yml` runs Bandit and pip-audit; secret scanning with Gitleaks remains planned before public release. `build-validation.yml` builds the non-root Docker image and imports the backend app. Workflows use least-privilege read permissions; untrusted PRs use test mocks only and never receive secrets. Deployment is manual and approval-gated.

`frontend-ci.yml` installs the locked Node dependencies, audits high-severity vulnerabilities and runs the production frontend build. Browser journey checks currently remain manual and should be automated in a future iteration.
