# Testing

Verification combines static analysis, unit and integration tests, native bundles, and real browser behavior. Use a disposable database and retain the exact commit and command output.

## Baseline checks

From each Dart repository:

```bash
dart pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed .
dart analyze
dart test --concurrency=1
```

Use `dart format .` to apply formatting before the verification command. Serial test execution prevents unrelated tests from racing over shared integration tables. Concurrency behavior belongs inside controlled race tests.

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
