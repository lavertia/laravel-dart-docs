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
