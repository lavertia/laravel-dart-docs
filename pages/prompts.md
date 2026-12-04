# AI prompt library

Use these complete prompts with the actual repositories open. Replace bracketed domain details, preserve the project's constraints, and require test evidence for the changed behavior.

## Start a task with repository context

```text
You are working on my Laravel-inspired Dart backend, not PHP Laravel.
Read AGENTS.md, pubspec.yaml, the current changelog, and the relevant source
before proposing changes. The framework is lavertia/laravel-dart-framework,
the application starter is lavertia/laravel-dart, and the documentation is
lavertia/laravel-dart-docs.

Preserve Dart AOT compatibility, explicit registration, parameterized SQL,
request-local identity, bounded I/O, and existing migration history.
Do not invent PHP facade methods or claim unsupported Laravel parity.
Inspect my working tree and preserve unrelated edits. Implement the requested
change, add meaningful regression coverage, format and analyze changed Dart,
run the affected tests, and verify the native bundle when runtime behavior
changes. Report exactly what ran, skipped checks, and remaining limitations.

Task: [describe one concrete outcome and acceptance criteria].
```

## Set up my Mac

```text
Set up this Laravel Dart application on my Mac using the checked-out project.
First inspect uname -m, existing Dart/Flutter/Node/Homebrew paths, SDK
constraints, lockfiles, and .env.example. Preserve existing projects and .env.
Use SQLite for local persistence, configure loopback only, run migrations,
and start /up. Build the Inertia React assets and verify /inertia.
If a PHP laravel command already exists, keep it intact and use the explicit
Dart Artisan command until PATH is deliberately resolved. Never put my
password in shell arguments. Give me the exact commands that succeeded,
ports, stop instructions, and any setup that needs my manual action.
```

## Add an authenticated CRUD feature

```text
Implement [customers/orders/etc.] CRUD in the Dart starter.
Read the existing product/category flow and use the actual framework APIs.
Create an append-only migration with suitable foreign keys, uniqueness, and
query indexes. Define a typed Model and a validated fillable allowlist.
Use explicit services/repositories and thin controllers. Require the real
IdentityGuard and server-defined abilities. Apply ownership or tenant scope
from trusted identity to list, show, create, update, delete, and relationships.

Fields and invariants: [list them].
Ownership policy: [describe it].
Pagination/filter/sort requirements: [describe them].

Add success, invalid-input, forbidden cross-owner access, and concurrent
invariant tests. Use PostgreSQL, SQLite, and MySQL integration when the change
is portable database behavior. Register routes and migrations explicitly.
Update the API documentation with real example requests and no default
credentials. Do not expose new public administrator registration.
```

## Build an Inertia page

```text
Implement a React/Inertia v3 page for [workflow] on the Dart backend.
Read the installed Inertia adapter and the existing browser tests.
Use async inertia.render, explicit asset paths, and an asset version that
changes with the build. Protect page and mutation routes with real sessions,
exact Origin checks, CSRF, abilities, and resource ownership policies.
Use JSON forms. Validate an allowlist on the server. Persist/consume errors
and flash in the authenticated session if the workflow redirects; do not put
submitted secrets or validation values in query parameters.

Include loading, empty, validation-error, forbidden, and success states.
Use shared/lazy/deferred props only where they avoid real work. Partial
reload selection must never act as authorization. Do not capture a request
or tenant in a singleton. Add browser tests for hydration, same-document
navigation, failed and successful submission, refresh/back, and stale assets.
Document any feature that the adapter does not implement.
```

## Add a relationship without N+1 queries

```text
Implement [parent -> child relationship] using the Dart typed model layer.
Read the relationship implementations and existing tests first. Preserve the
same DatabaseSession across parent and related queries. Apply the correct
model and pivot scopes, soft-delete visibility, foreign keys, and indexes.
Use batched eager loading and paginate parent results. Do not introduce lazy
I/O or a raw join that accidentally drops authorization scope.
Test empty relations, ambiguous to-one data where applicable, cross-tenant
rejection, query bounds, and all selected SQL drivers. Explain query count
and consistency boundaries from measured test evidence.
```

## Add an idempotent queued workflow

```text
Implement [report/export/etc.] as a trusted registered queue handler or
versioned sequential Workflow in this Dart application.
Use bounded JSON payloads containing identifiers, not credentials or code.
Choose stable job and step idempotency keys. Recheck current business state
and relevant authorization before sensitive work. Preserve atomic leases,
fencing, retry semantics, and checkpoint compatibility.

Define what happens if the process dies after an external effect but before
the checkpoint. Use an application outbox if the requirement needs atomic
SQL write + dispatch. Do not claim exactly-once delivery or hard cancellation
of a Dart Future. Test lease expiry, repeated dispatch, stale completion,
retry, partial failure, and native execution with the actual selected backend.
Update command registration and operational documentation.
```

## Review security and tenancy

```text
Perform a source-backed security and tenancy review of [feature/revision].
Trace input from each route through guards, validation, model scope, queries,
relationship loads, jobs, notifications, and storage. Check cross-account
access, role changes, mass assignment, token/proof leakage, CSRF, origin,
redirect targets, SQL identifiers, bounded I/O, and error logging.
Review dependency lockfiles and current primary advisory sources.

Report concrete findings with file references, severity, exploit conditions,
and a focused fix. Implement fixes authorized by this task and add regression
tests. Separate verified findings from hypotheses. Do not describe skipped
integrations as passing or an internal review as an independent audit.
```

## Tune Phase 6 workers with evidence

```text
Evaluate worker count and admission settings for this Dart application.
Read the supervisor, runtime, database pool configuration, and benchmark
harness. Record the exact Git revision, SDK, hardware, worker count, process
model, warmup, workload, concurrency, repetitions, throughput, latency,
errors, and server resource measurements. Keep load-generator memory
separate from server memory.

Run a small correctness check before the measured workloads. Compare one
and multiple isolates under equivalent requests and CPU work. Do not raise
limits without accounting for pool multiplication, password-hash memory,
SQLite writes, and external I/O. Report noise and limitations, not language
superiority. Recommend settings only for the measured workload.
```

## Prepare a deployment

```text
Prepare a reviewable deployment of this Dart application for [target host].
Inspect the existing Dockerfile/systemd/Caddy templates, entrypoints,
lockfiles, migrations, asset build, and runtime configuration.
Build native bundles for the target OS/architecture and preserve all native
assets. Use a dedicated nonroot user, protected secrets, explicit writable
state, TLS proxy, loopback management listener, and resource budgets.
Run migrations once as a deployment step with a backup/restore plan.

Verify readiness, representative authenticated requests, graceful SIGTERM
during active work, hard-stop deadline, worker failure exit, and rollback
compatibility. Produce the exact configuration and commands. Do not claim
that a successful local build proves a remote deployment happened. Do not
publish to a domain without actual access and authorization.
```

## Investigate a failure

```text
Diagnose this failure in the Dart framework/application:
[Paste the command, sanitized error, commit SHA, and relevant configuration.]

Reproduce the smallest failing case before changing code. Inspect the source
and dependency versions. Preserve existing security checks and boundedness;
do not disable TLS, CSRF, validation, or tests to make the symptom disappear.
Explain the root cause, implement the smallest robust correction, and add a
regression test that fails before the fix and passes after it. Run the affected
integration/native/browser checks and report remaining uncertainty honestly.
```

## Update this documentation

```text
Update laravel-dart-docs for the exact behavior of [feature/commit].
Read the public source API and tests. Write original Dart-specific examples
with the same terminology as the code. Explain configuration, lifecycle,
security boundaries, error behavior, runnable commands, and unsupported
features. Preserve the site navigation and both /laravel-dart-docs/ and
/dart/docs/ base-path builds. Check internal links/headings and compile the
relevant executable example. Do not copy Laravel prose or imply official
affiliation or control over laravel.com.
```

## Review before merging

```text
Review the complete diff for [branch/commit] against its parent.
Focus on correctness, authorization, data loss, concurrency, lifecycle,
dependency changes, compatibility, and tests that protect actual behavior.
Verify that docs and commands match the implementation. Check that no local
path override or secret is committed. Run the required gates using the exact
revision, retain the evidence, and report blockers before merging.
Do not hide skipped tests, flaky retries, or unsupported platform claims.
```

## Add the optional Flutter client

```text
Add the optional Flutter catalog to this trusted Laravel Dart backend.
Inspect the actual CLI version, backend marker, project instructions, SDK
constraints and working tree first. Keep the backend independent of Flutter.
Use the implemented laravel install:flutter command with a new target; run its
dry-run first. Preserve all existing backend files and do not overwrite a
client that already exists. Inspect the embedded package versions and use the
verified Flutter toolchain rather than inventing setup commands.

Configure the real API origin, database, migrations and a prompted local test
account. For web, allow only the explicit development origin through the
existing API_CORS_ORIGINS setting. Keep browser tokens in memory. Use native
OS secure storage with correct signing/entitlements on supported platforms;
never fall back to plaintext or place passwords in ordinary dart-defines.

Verify login, loading/empty/error states, pagination, create/rename/delete,
server validation, duplicate SKU, forbidden member writes, session expiry and
logout while editing. Check English/Arabic RTL, narrow layouts, keyboard focus
and password clearing. Run analyzer, widget/Cubit tests and the isolated real
API flow. Report native/device/signing checks separately from mocked storage
coverage. Do not claim refresh tokens, offline sync or a browser bearer socket.
```

## Extend a typed API contract

```text
Extend [feature] across this Dart backend and its optional consumer.
Read the server route/controller, authorization, DTOs and requestJson client
before changing the contract. State the exact request and response envelopes.
Add backend fields through an append-only migration when needed, preserve
ownership checks and indexes, and verify server validation independently of UI.

For generated code, use the implemented version 1 laravel_codegen JSON grammar.
Declare models, safe scalar/list types, wire keys, same-origin paths, typed
parameters and authentication explicitly. Do not call it an OpenAPI importer
or invent make:dto. Represent identifiers larger than JavaScript's safe integer
range as strings. Explain omitted-versus-null limitations for PATCH contracts.

Run laravel generate:client --dry-run with an existing parent and a new output
directory, generate deterministically, and review the diff without overwriting
changed output. Analyze the consuming app and test actual wire responses,
malformed data, forbidden access, typed errors and native/browser integer
behavior. Keep Flutter and server dependencies out of pure DTOs and codegen.
Update docs, example JSON and lockfiles with exact verification evidence.
```

## Review optional client security and lifecycle

```text
Review the optional Dart/Flutter client for [revision/workflow] against the
actual backend. Trace token issuance, origin binding, storage, restoration,
concurrent login/logout, expiry, late 401 responses and disposal. Verify that
old account data cannot be shown after a new account signs in, and distinguish
local clearing, persistent-store failure and confirmed server revocation.

Inspect native Dio and browser Fetch separately. Confirm exact origin/URL
validation, no redirect replay of passwords, browser credentials omitted,
absolute deadlines, streamed byte bounds, cancellation and no automatic write
retries. Test preflight and error CORS headers against configured origins.
Do not disable TLS, origin checks or bounds to make integration pass.

For notifications, keep native bearer tokens in handshake headers, bound
frames/backlog/teardown and close on session changes. Browser consumers use the
HTTP inbox; do not leak a token in a URL or subprotocol. Account for the server
hub's isolate-local delivery without claiming replay or distributed fan-out.
Report concrete findings, implement authorized fixes with regression coverage,
and list physical-device secure-storage/signing checks that remain unverified.
```
