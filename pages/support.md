# Feature support

This matrix describes the Dart implementation targeted by these guides. Similar names in Laravel PHP do not imply identical APIs or complete feature parity.

## Core and data

| Area | Implemented scope | Deliberate boundary |
| --- | --- | --- |
| HTTP | Routing, groups, middleware, JSON, request attributes, responses | No general multipart/streaming parser or universal proxy policy |
| Container | Explicit transient/singleton/instance bindings | No runtime reflection or automatic constructor discovery |
| Providers | Ordered register/boot/reverse shutdown | Resources must be bounded and explicitly owned |
| Console | Project commands, generators, pinned `laravel new`, opt-in Flutter scaffold and explicit contract generator | No PHP command compatibility, arbitrary templates or overwrite mode |
| SQL | PostgreSQL, SQLite, MySQL drivers, named connections, transactions | Portable subset; driver type and DDL differences remain |
| Query builder | Bound filters, projection, order, pagination, aggregates, explicit joins/exists | Trusted identifiers; no arbitrary raw user SQL |
| Models | Typed decoding, fillable fields, scopes, timestamps, soft delete, observers | No full dynamic Eloquent clone or optimistic locking |
| Relations | Batched four relation types, two-level nested collections | No arbitrary graphs, polymorphism, automatic pivot writes, or lazy I/O |
| Migrations | Registered names/batches, driver locks, MySQL dirty state | No schema diff engine or content checksums |

## Identity and application services

| Area | Implemented scope | Deliberate boundary |
| --- | --- | --- |
| Identity | Argon2id, hashed credentials/proofs, registration/recovery, current account checks | No MFA/passkeys/full IAM UI or independent certification |
| Sessions | Separate cookie credentials, exact origin, CSRF | No idle timeout or remember-me |
| Authorization | Abilities, explicit policies, model scopes | Tenancy must be implemented by the application |
| Cache | Bounded memory LRU, Redis TLS, JSON repository | Memory is local; no cache tags/distributed locks/cluster |
| Queues | SQL/Redis, leases, retries, failures, terminal dedup | At-least-once; no hard future cancellation or general outbox |
| Workflows | Versioned sequential checkpoints | No DAG/compensation/distributed transaction engine |
| Scheduler | UTC whole-minute intervals and slot IDs | No cron parser or missed-slot catch-up |
| Storage | Private bounded local and S3 CRUD | No multipart streaming or presigned URL API |
| Mail | SMTP TLS and bounded test transport | No durable outbox or delivery guarantee |
| Notifications | Recipient-scoped SQL inbox and mail channel | No cross-channel transaction or push/SMS provider |
| WebSockets | Authorized receive-only local hub | No distributed fan-out, replay, Echo/Pusher/Reverb compatibility |

## Inertia v3

| Capability | Support |
| --- | --- |
| HTML bootstrap and JSON visits | Implemented with escaped page data |
| Asset versioning and local redirects | Implemented; stale version reload and 303 mutation redirect |
| Shared/lazy/optional/always props | Implemented with request-aware callbacks |
| Partial only/except and plain-map dot paths | Implemented within selector bounds |
| Deferred/merge/once metadata | Implemented in the documented adapter subset |
| Errors/error bags and flash | Protocol fields supported; server persistence is application-owned |
| Client history flags / large integers | Supported flags and explicit `$bigint` option |
| React browser example | Local loopback opt-in, navigation and JSON form |
| SSR / multipart / Precognition | Not supplied |
| Production authenticated scaffold | Application work required; demo does not provide it |

## Phase 6 runtime

| Capability | Support |
| --- | --- |
| Admission caps and JSON deadlines | Per-worker bounded controls |
| Request IDs and HTTP metrics | Fixed categories without credential/path labels |
| Multi-isolate HTTP | AOT-compatible explicit factory and shared socket |
| Startup and worker failure | Bounded startup cleanup, fail-fast group exit |
| Graceful shutdown | Drain deadline, provider order, WebSocket close, isolate/process fallback |
| Prometheus/readiness/liveness | Separate loopback listener, optional bearer authentication |
| Benchmarks | Reproducible microbenchmarks with raw reports and explicit limitations |
| Deployment | Native/container/systemd/proxy templates; environment-specific verification still required |

## Optional client integration

| Capability | Implemented scope | Boundary |
| --- | --- | --- |
| Backend independence | Standalone Dart HTTP/backend, Inertia and API-only workflows | No Flutter dependency in the core or global launcher |
| Shared contracts | Explicit starter DTOs and strict bounded decoding | No generated ORM models or inferred API fields |
| HTTP client | Native Dio, browser Fetch, bearer lifecycle and typed endpoints | No cookie login, token refresh or automatic write retries |
| CORS | Exact configured API origins, bounded preflight, no cookies | Disabled by default; never replaces authorization |
| Flutter adapter | Bloc/Cubit auth, native OS secure store, lifecycle expiry | Linux/Windows/Fuchsia need an explicit store |
| Catalog app | Login, paginated products, create/rename/delete, English/Arabic | No money model, offline database, push service or production app guarantee |
| Credential persistence | Android/iOS/macOS secure storage; browser memory only | Real signing and device secure-store behavior need platform verification |
| Notifications | Native receive-only bounded bearer WebSocket; HTTP inbox on web | No browser bearer socket, replay, reconnect, distributed fan-out or background push |
| CLI scaffolding | New destinations, pinned starter, embedded optional source snapshot | Existing backend/client files are never intentionally replaced |
| Client generation | Version 1 bounded JSON contract, typed DTOs and endpoints | No generic OpenAPI import, unions, recursive models or `make:dto` command |

Read [Flutter](optional-flutter.md), [client](dart-client.md) and [generation](contracts-codegen.md) for the exact commands and lifecycle rules. Optional package version is `0.1.0-dev.1`; CLI version is `0.2.0`.

## What passing verification means

CI covers defined test cases and fixtures. It does not imply that every platform, external provider, outage mode, production traffic pattern, or downstream application has been tested. Read the workflow logs for the exact revision, including skipped integrations and platform jobs.

The project's source/security review is an internal review. Runtime controls do not make arbitrary application code bounded, transactions do not span external effects, and multiple workers do not share memory automatically.
