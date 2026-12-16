# Authentication

Core safety and legal-information endpoints permit anonymous access with rate limiting; login is not mandatory. Administrative moderation, if implemented, uses local admin accounts with Argon2id password hashing, secure HTTP-only SameSite cookies, CSRF protection, short expiry, session invalidation and login throttling. Passwords are never plaintext or logged. No external paid authentication service is required.
