# Authentication

The identity foundation stores accounts, password hashes, opaque credentials, and single-use verification/reset proofs. Real account routes recheck account state and current roles.

## Enable accounts

Configure a database, run migrations, and provision a local account:

```bash
dart run bin/artisan.dart migrate
dart run bin/artisan.dart auth:create-user admin@example.test admin
```

The local provisioning command reads a password from standard input and is disabled outside local/testing loopback configuration. Public registration assigns the server-defined default role; callers cannot select an administrator role.

## Bearer endpoints

| Method | Starter endpoint | Behavior |
| --- | --- | --- |
| POST | `/api/identity/login` | Validate JSON email/password and issue an opaque bearer credential |
| GET | `/api/identity/me` | Return the authenticated account |
| POST | `/api/identity/logout` | Revoke the presented credential |
| POST | `/api/identity/password/change` | Verify current password and rotate security state |

Login credentials go in a JSON request body. Send the returned token as `Authorization: Bearer …`. Do not put it in a URL, query parameter, log, analytics event, or browser page props.

The credential database stores a digest, not the plaintext secret. Account security stamp changes invalidate older credentials after password/role/account-state changes. An already-authorized in-flight request cannot be retroactively revoked.

## Passwords

`PasswordHasher` uses Argon2id with bounded input and concurrent work. The identity layer requires at least 15 characters and caps the UTF-8 input length. A human password must not be hashed with a fast token digest function.

Password-hashing work is bounded per service instance. Total concurrency still depends on the worker and process count. Tune admission and identity rate limits together.

## Registration and recovery

Register, resend, and forgot routes are mounted only with a trusted delivery adapter. SMTP plus `AUTH_MAIL_URL` provides the starter integration. A proof is delivered through the trusted mail adapter, not returned to a public API response.

Verification and reset accept proofs in POST JSON. Proofs are hashed, expire, and can be consumed once. Verification requires a password chosen by the mailbox owner. Reset does not log the account in automatically.

## Rate limits and maintenance

SQL rate limits coordinate shared application instances. They use the immediate network peer by default. Explicit `TrustedProxies` middleware can resolve a validated forwarding chain from an allowlisted immediate proxy; arbitrary untrusted forwarded headers are ignored. Fixed windows allow boundary bursts, and account limits can themselves affect availability; add deployment-specific edge controls.

```bash
dart run bin/artisan.dart auth:prune
```

The pruning command removes expired credentials, proofs, and limiter rows. Schedule it intentionally and monitor failures.

The foundation does not include MFA, passkeys, a full identity administration UI, remember-me sessions, or an independent security certification. Use [authorization](authorization.md) for every protected resource after authentication succeeds.
