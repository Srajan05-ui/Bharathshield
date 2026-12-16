# Disaster Recovery

SQLite data and vector/index metadata are snapshotted after validation with checksums and version labels. Restoration verifies checksums, schema compatibility, record counts and FTS integrity before use. Deployment rollback selects the prior immutable release; credential incidents require revocation/rotation and audit of access. Recovery tests must cover a database restore and a provider outage fallback.
