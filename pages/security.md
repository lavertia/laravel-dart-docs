# Security model

Security relies on explicit trust boundaries in the application and deployment. The framework's tested safeguards reduce specific risks; they do not replace a threat model or independent review.

## Request and identity boundaries

Keep identity, tenant selection, and authorization context on the request or in explicit arguments. Never put a mutable current user in a singleton or global variable. Use supported guards, current account state, and resource-specific policies.

Bound body size and read time, validate an allowlist of fields, and apply authorization before database or storage access. Proxy limits must also cover connection counts, header timeouts, TLS, and long-lived connections. Trusted-proxy resolution is opt-in with exact literal immediate-peer addresses and bounded forwarding chains; do not trust client-supplied forwarding headers or an entire shared network.

## Database and secrets

Queries bind values. Tables, columns, sort keys, and relationship mappings remain trusted code. Use unique indexes and foreign keys for concurrent invariants, and explicit transactions for atomic database operations.

Passwords use a slow password hash; high-entropy credentials and one-time proofs are stored as digests. Never log or expose plaintext credentials, recovery proofs, SMTP/S3 secrets, database passwords, or queue payloads containing sensitive data.

The repository's environment examples are templates. Production secrets belong in a protected deployment mechanism. Do not commit `.env` or a local override with private credentials.

## Transport trust

| Service | Trust requirement |
| --- | --- |
| Public HTTP | TLS at a trusted reverse proxy |
| PostgreSQL | Verify-full outside explicit local development; system trust store |
| MySQL | Verified TLS with the configured trusted CA |
| Redis | Trusted TLS and authentication/ACLs outside explicit loopback development |
| SMTP | STARTTLS or implicit TLS with certificate validation |
| S3 | Trusted configured HTTPS endpoint; no redirect following |

The PostgreSQL CI service currently uses isolated loopback plaintext. Do not describe that run as PostgreSQL TLS verification. MySQL, Redis, SMTP, and S3 integrations exercise trusted TLS. `DB_SSL_CA` is the MySQL-specific custom CA setting in this implementation, not a PostgreSQL option.

## Browser and frontend

Enforce exact origins and session-bound CSRF for unsafe browser requests. Serialize only authorized data into Inertia props. Escaped bootstrap JSON does not make arbitrary application HTML safe.

The local Inertia demo is not an authenticated production scaffold. WebSocket publication remains isolate-local and rechecks authorization for peers. A browser can retain already-delivered data after a later revocation; policy design must account for that.

## Background work and storage

Queues provide at-least-once processing. Lease fencing protects queue state but cannot undo an external effect. Use stable idempotency keys and a business outbox where necessary.

Storage roots must be service-owned and outside web roots. Key validation does not prevent races with another process that can mutate the same directory. Keep private buckets private and enforce resource ownership before reads or writes.

## Review evidence and remaining work

The framework's `docs/security-review.md` records the Phase 6 source/dependency review and concrete findings. Review it with the current commit and lockfiles. Dependency advisory scans are point-in-time evidence and cannot guarantee the absence of unknown vulnerabilities.

Before exposing an application, test its own cross-account/tenant boundaries, backups/restoration, reverse proxy, rate limits, runtime sizing, secret handling, and failure behavior. MFA, full IAM, a general transaction outbox, distributed realtime delivery, and independent security certification remain outside the current release.
