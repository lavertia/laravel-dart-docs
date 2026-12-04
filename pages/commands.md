# Command cookbook

Copy commands from the section that matches your working directory and task. Commands using application data require the corresponding services and migrations to be configured.

## Check tools and revision

```bash
pwd
git status --short
git rev-parse HEAD
dart --version
node --version
npm --version
which -a dart
which -a laravel
```

A missing optional executable is not a failure of the application. The [macOS guide](macos.md) covers installation and PATH collisions.

## Application setup

Run in a new application checkout:

```bash
cp .env.example .env
dart pub get --enforce-lockfile
```

Edit `.env` once and choose `DB_CONNECTION=sqlite` for local persistence. Avoid overwriting an existing `.env` that contains configuration.

```bash
dart run bin/artisan.dart help
dart run bin/artisan.dart about
dart run bin/artisan.dart route:list
dart run bin/artisan.dart migrate
dart run bin/artisan.dart migrate:status
```

## HTTP and worker modes

```bash
dart run bin/artisan.dart serve
```

Stop it before selecting another mode on the same port:

```bash
HTTP_WORKERS=2 HTTP_REQUEST_LOG=true METRICS_PORT=9090 \
  dart run bin/artisan.dart serve
```

Probe from another terminal:

```bash
curl --fail http://127.0.0.1:8080/up
curl --fail http://127.0.0.1:9090/ready
curl --fail http://127.0.0.1:9090/metrics
```

Use `Control-C` to begin graceful shutdown. A configured `METRICS_TOKEN` requires authentication; do not paste the token into shared logs or screenshots.

## Inertia frontend

```bash
npm ci
npm run build
INERTIA_DEMO=true dart run bin/artisan.dart serve
```

Open `http://127.0.0.1:8080/inertia`. In a separate terminal, `npm run dev` watches and rebuilds source; restart Dart after rebuilding.

```bash
npx playwright install chromium
npm run test:e2e
```

## New projects and optional Flutter

Install CLI 0.2.0 from the documented release revision and follow the installer's PATH instructions:

```bash
dart install 'laravel_dart_cli@{git: {url: https://github.com/lavertia/laravel-dart-framework.git, path: packages/laravel_cli, ref: ba0c70f41d3f1ba7a4b01ad888f051d36a402a35}}'
```

If another `laravel` executable already exists, resolve that name deliberately as described in [console](console.md#global-launcher). Creation runs from a parent directory and each target must be new:

```bash
laravel --cli-version
laravel --cli-help
laravel new shop --dry-run
laravel new shop --api
laravel new mobile_shop --flutter
laravel new full_shop --inertia --flutter
```

Within an existing backend:

```bash
laravel install:flutter --dry-run
laravel install:flutter
cd flutter_app
flutter pub get --enforce-lockfile
flutter analyze
flutter test
```

Keep the API running separately. For web, configure its exact CORS origin first:

```bash
flutter run -d chrome \
  --web-hostname=127.0.0.1 \
  --web-port=7357 \
  --dart-define=API_BASE_URL=http://127.0.0.1:8080
```

The backend `.env` needs `API_CORS_ORIGINS=http://127.0.0.1:7357`. macOS signing and device address details are in the [Mac guide](macos.md#optional-flutter-toolchain) and [Flutter guide](optional-flutter.md).

## Explicit contract generation

With a valid version 1 schema saved under the backend root and `flutter_app/lib` already present:

```bash
laravel generate:client --schema contracts/catalog.json --output flutter_app/lib/generated_api --dry-run
laravel generate:client --schema contracts/catalog.json --output flutter_app/lib/generated_api
```

These are global CLI commands. Do not append them to `dart run bin/artisan.dart`. Generation is offline and refuses to overwrite changed existing output. See the [schema grammar](contracts-codegen.md); no OpenAPI importer or `make:dto` command is supplied.

## Generators

Choose new class/table names; existing files are not overwritten:

```bash
dart run bin/artisan.dart make:model Customer customers
dart run bin/artisan.dart make:migration CreateCustomers
dart run bin/artisan.dart make:controller CustomerController
dart run bin/artisan.dart make:middleware AuditRequest
dart run bin/artisan.dart make:job GenerateReport
dart run bin/artisan.dart make:listener RecordActivity
dart run bin/artisan.dart make:provider BillingServiceProvider
dart format lib bin test tool
```

Implement and explicitly register generated classes before expecting them to run. Do not edit migrations already applied to a shared database.

## Identity maintenance

```bash
dart run bin/artisan.dart auth:create-user admin@example.test admin
dart run bin/artisan.dart auth:prune
```

Provisioning is local/testing loopback only. Enter the password at the prompt. Public registration/recovery requires a trusted mail delivery adapter.

## Service probes

```bash
dart run bin/artisan.dart app:ping
dart run bin/artisan.dart cache:probe
dart run bin/artisan.dart storage:probe
```

Cache/storage probes create and remove isolated temporary data. They do not flush the configured backend.

## Queue demo and worker

Use a disposable local/testing application with a configured SQL or Redis queue:

```bash
dart run bin/artisan.dart queue:demo report-1
dart run bin/artisan.dart queue:work --once
dart run bin/artisan.dart queue:status report-1
dart run bin/artisan.dart queue:failed
```

Continuous worker:

```bash
dart run bin/artisan.dart queue:work
```

Review failures before retrying. Replace `FAILED_JOB_ID` with the intended record:

```bash
dart run bin/artisan.dart queue:retry FAILED_JOB_ID
dart run bin/artisan.dart queue:prune
```

Pruning removes terminal/deduplication state within the configured policy. It can permit an old ID to be dispatched again.

## Scheduler

```bash
dart run bin/artisan.dart schedule:run
```

Register real schedules and handlers first. A local example is available with `QUEUE_DEMO_SCHEDULE=true`. An external timer invokes the command once per minute; it is not a forever-running cron process.

## Full local verification

```bash
dart pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed lib bin test tool
dart analyze
dart test --concurrency=1
npm ci
npm run build
npm run test:e2e
```

Set up the browser first. External integrations may skip when unconfigured. Record what ran rather than treating skipped tests as passes.

## Native application and browser checks

```bash
dart build cli --target=bin/artisan.dart --output=build/artisan
dart build cli --target=bin/server.dart --output=build/server
./build/artisan/bundle/bin/artisan about
./build/artisan/bundle/bin/artisan migrate:status
INERTIA_E2E_SERVER_COMMAND=./build/server/bundle/bin/server npm run test:e2e
```

Run the native service:

```bash
HTTP_WORKERS=2 ./build/artisan/bundle/bin/artisan serve
```

Keep both bundle directories complete. Native assets are not optional.

## Framework runtime checks

Run in the framework repository:

```bash
dart pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed lib bin test tool example benchmarks
dart analyze
dart test --concurrency=1
dart build cli --target=tool/runtime_smoke.dart --output=build/runtime-smoke
./build/runtime-smoke/bundle/bin/runtime_smoke
```

For the focused runtime suite:

```bash
dart test test/supervisor_test.dart test/broadcast_runtime_test.dart --concurrency=1
```

## Optional package verification

From the corresponding framework package directory, run `dart pub get --enforce-lockfile`, `dart analyze`, and `dart test` for `laravel_contracts`, `laravel_client`, `laravel_codegen` and `laravel_cli`. Flutter is not required by those package test commands. Browser-target client tests additionally need Chrome/Chromium.

From `packages/laravel_cli`:

```bash
dart run tool/sync_embedded.dart --check
dart build cli --target=bin/laravel.dart --output=build/laravel
dart tool/native_smoke.dart build/laravel/bundle/bin/laravel
```

The smoke exercises compiled offline commands without Dart, Git or Flutter on its child PATH. Scaffold/platform tests remain a separate check. From `packages/laravel_flutter` or the generated Flutter app:

```bash
flutter pub get --enforce-lockfile
flutter analyze
flutter test
```

After translation edits, run `dart tool/generate_translations.dart` from the Flutter app. Native notification streaming is tested separately from browser HTTP; web consumers use the inbox. Read [testing](testing.md#optional-client-verification) for coverage boundaries.

## Framework benchmarks

After installing Go, Rust, PHP, Python, and Dart:

```bash
dart build cli --target=bin/benchmark_server.dart --output=build/benchmark-server
dart compile exe tool/benchmark.dart -o build/benchmark-client
go build -o build/benchmark-go benchmarks/go/main.go
cargo build --release --locked --manifest-path benchmarks/rust/Cargo.toml
python3 benchmarks/run.py --requests 5000 --concurrency 8,32 --repeats 3
```

Read [benchmark boundaries](performance.md) before interpreting results. The PHP reference is a development-server microbenchmark, not Laravel/PHP-FPM.

## Documentation site

Run in `laravel-dart-docs`:

```bash
npm ci
npm run check
npm test
npm run dev
```

Build for GitHub Pages' project path:

```bash
DOCS_BASE_PATH=/laravel-dart-docs/ npm run build
DOCS_BASE_PATH=/laravel-dart-docs/ npm run preview
```

Build for the future authorized path:

```bash
DOCS_BASE_PATH=/dart/docs/ npm run build
```

This creates static output in `dist`; it does not grant access to or publish on `laravel.com`.

## Destructive database operation

Use only after reviewing the migration and selecting the intended disposable database or recovery procedure:

```bash
dart run bin/artisan.dart migrate:rollback --force
```

Rollback can drop tables and data. It is not a routine application stop command. Do not combine it with the normal startup or verification sequence.
