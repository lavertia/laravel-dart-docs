# Sessions & CSRF

Browser sessions use a separate opaque credential and secure cookie policy. Unsafe session requests require the configured exact origin and a session-bound CSRF token.

## Configure the origin

```dotenv
AUTH_ORIGIN=https://app.example.com
```

Use an exact application origin, without a path or wildcard. Local loopback HTTP is allowed only through explicit local/testing configuration. Reverse proxies must preserve the intended origin boundary; the framework does not automatically trust forwarded headers.

## Session routes

| Method | Endpoint | Result |
| --- | --- | --- |
| POST | `/api/identity/session/login` | Set the session cookie and return CSRF context |
| GET | `/api/identity/session/me` | Return current account and CSRF token |
| POST | `/api/identity/session/logout` | Revoke the presented session |
| POST | `/api/identity/session/password/change` | Change password and invalidate prior credentials |

Login requires the trusted `Origin` header. Send JSON. For subsequent unsafe session operations, include `Origin` and `X-CSRF-Token`. Obtain the CSRF value from the session response, not from a guessed cookie name.

The session cookie is `HttpOnly`, `SameSite=Lax`, and has path `/`. HTTPS configuration uses `Secure` and a `__Host-` prefix with no `Domain`. Explicit local HTTP uses a different cookie. JavaScript should not read the session secret.

## Use with Inertia

Protect page and mutation routes with the session guard. Pass only the minimal public account data and CSRF context required by the browser. Do not include bearer tokens, session secrets, password hashes, or reset proofs in props.

The Inertia frontend's defaults may assume Laravel PHP's `XSRF-TOKEN` cookie and `X-XSRF-TOKEN` header. This framework's guard requires `X-CSRF-Token`; configure the request headers deliberately. The local form demo has its own bounded demonstration flow and is not a replacement for authenticated application sessions.

## Lifetime and revocation

Credentials have an absolute expiry. Logout revokes the presented credential; password and account-security changes invalidate earlier credentials through a security stamp. There is no automatic session idle timeout or remember-me implementation.

CSRF controls do not protect an application from malicious same-origin JavaScript. Keep frontend dependencies reviewed, escape page data, avoid unsafe HTML injection, and define the deployment's content-security policy based on its actual assets.
