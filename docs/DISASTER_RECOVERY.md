# Disaster Recovery

SQLite data and vector/index metadata are snapshotted after validation with checksums and version labels. Restoration verifies checksums, schema compatibility, record counts and FTS integrity before use. Deployment rollback selects the prior immutable release; credential incidents require revocation/rotation and audit of access. Recovery tests must cover a database restore and a provider outage fallback.

For local SQLite backups, run `python -m scripts.backup_database`. The script uses SQLite's online backup API to create a consistent snapshot. Backups are written to ignored `data/backups/`; verify the backup size and test restoration against a separate local database before relying on it. Stop the application before applying a restore.
