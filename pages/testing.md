# Testing

Verification combines static analysis, unit and integration tests, native bundles, and real browser behavior. Use a disposable database and retain the exact commit and command output.

## Baseline checks

From the starter repository:

```bash
dart pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed lib bin test tool
dart analyze
dart test --concurrency=1
```

Use `dart format lib bin test tool` to apply application formatting before the verification command. Serial test execution prevents unrelated tests from racing over shared integration tables. Concurrency behavior belongs inside controlled race tests.

From the framework repository, format its core directories explicitly:

```bash
dart pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed lib bin test tool example benchmarks
dart analyze
dart test --concurrency=1
```

Resolve and format each optional package in its own package directory. A fresh monorepo checkout has not resolved those packages, and root formatting must not infer their language context from the core package. Flutter packages use their own SDK and checks. The starter's explicit paths similarly keep an installed Flutter client out of backend formatting.

A passing local suite can skip external-service tests if their integration variables are unset. Inspect the test output and CI workflow; report skipped drivers rather than calling them tested.

## HTTP tests

```dart
import 'package:laravel_dart_framework/laravel.dart';
import 'package:laravel_dart_framework/testing.dart';
import 'package:test/test.dart';

void main() {
  test('health route responds', () async {
    final client = await TestClient.start(Application.configure(
      routes: (router) {
        router.get('/up', (_) => Response.json({'ok': true}));
      },
    ));
    addTearDown(client.close);
    final response = await client.request('GET', '/up');
    expect(response.status, 200);
    expect(response.json(), {'ok': true});
  });
}
```

`TestClient` uses a real ephemeral loopback HTTP server, disables redirect following, and exposes status, body, headers, and JSON decoding. Always close it.

## Database and service integration

CI configures PostgreSQL, SQLite, MySQL, Redis, SMTP, and S3-compatible fixtures as required by the suites. Reuse the workflow's documented fixture/configuration when reproducing a failure; never point destructive integration tests at a production database.

The PostgreSQL service currently runs plaintext on isolated loopback. MySQL, Redis, SMTP, and S3 fixtures verify trusted TLS. SQLite's native assets are checked through bundle execution.

Test policies with two distinct accounts/tenants, missing and expired credentials, role changes, foreign-resource IDs, and failed business transitions. Test queue lease expiration and idempotency through the real backend selected for deployment.

## Browser tests

From the starter:

```bash
npm ci
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite drives the actual Dart server. It covers initial hydration, Inertia links, browser history and refresh, deferred/partial props, form error/success redirects, and stale-asset reload.

To test a native server:

```bash
dart build cli --target=bin/server.dart --output=build/server
INERTIA_E2E_SERVER_COMMAND=./build/server/bundle/bin/server npm run test:e2e
```

An existing Chromium can be selected using `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Keep the frontend bundle and server configuration identical to the test scenario.

## Runtime and native checks

In the framework:

```bash
dart test test/supervisor_test.dart test/broadcast_runtime_test.dart --concurrency=1
dart build cli --target=tool/runtime_smoke.dart --output=build/runtime-smoke
./build/runtime-smoke/bundle/bin/runtime_smoke
```

These checks cover worker distribution, metrics/authentication, drain ordering, idle connections, WebSocket cleanup, startup failure, fatal worker failure, and stuck-handler deadlines. The native smoke includes SIGTERM during an accepted request.

## Documentation checks

From the documentation repository:

```bash
npm ci
npm run check
npm test
npm run build
DOCS_BASE_PATH=/dart/docs/ npm run build
```

The docs check internal links and headings; executable examples exercise public Dart APIs separately. The CI report, not a prose checklist, establishes what completed for a particular revision.

## Optional client verification

Resolve optional packages independently from the framework root. `laravel_contracts`, `laravel_client`, `laravel_codegen` and `laravel_cli` run with standalone Dart; the core analyzer excludes the separately resolved Flutter example and packages. Backend tests must continue passing in a job without a Flutter SDK.

The pure Dart client tests cover authenticated request/response parsing, token/storage races, origin isolation, redirect blocking, response/deadline bounds and real native/browser HTTP. Native notifications add handshake, frame/backlog, expiry/session-change and forced-teardown coverage. Browser HTTP and native WebSocket are separate capabilities; passing browser HTTP tests does not enable the native bearer socket in a browser.

From `packages/laravel_cli`:

```bash
dart pub get --enforce-lockfile
dart run tool/sync_embedded.dart --check
dart analyze
dart test
dart build cli --target=bin/laravel.dart --output=build/laravel
dart tool/native_smoke.dart build/laravel/bundle/bin/laravel
```

The native smoke runs offline help, dry-run and generation commands with no toolchain executable on its child PATH. CLI tests also cover failed scaffolds, existing targets, symlinks/traversal, argument forwarding, native permission patches and deterministic generation. A real generated Flutter project has its own analyzer and tests; file generation alone is not the integration gate.

From the generated client:

```bash
flutter pub get --enforce-lockfile
flutter analyze
flutter test
```

The Flutter bridge tests inject secure-storage and authentication boundaries. Catalog widget/Cubit tests cover login, keyboard validation, duplicate submissions, pagination, CRUD, forbidden actions, session changes, RTL and narrow layouts. They do not write to a physical Keychain or Keystore.

The framework example's `integration_test` and the starter's `tool/flutter_fixture.dart` supply an isolated real-API/browser flow. Follow their checked-out README/workflow for the matching Flutter SDK and browser driver. The fixture must be new and disposable; its temporary credential JSON is sensitive test material and must not be committed or used in a production build. The browser checks also verify memory-only token storage and refusal of native secure-storage construction. Use the checked-out workflow's matching SDK and browser commands when reproducing these checks.

For a Phase 7 release, record the framework and starter commits together with the successful starter `flutter-client.yml` run. Package tests, a web build, the documentation browser checks and earlier Inertia results are separate evidence; they do not establish that this complete Flutter flow passed. A pending, failed or skipped job remains an open release gate.

Before distributing a native app, verify the signed target's actual secure storage, entitlements, network policy, lifecycle resume and logout. CI source compilation and mock plugin tests do not establish those device properties. Consult CI for the exact revision and job result; this guide does not turn pending or skipped jobs into successful runs.
