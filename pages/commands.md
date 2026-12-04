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
dart format .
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
dart format --output=none --set-exit-if-changed .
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
dart analyze
dart test --concurrency=1
dart build cli --target=tool/runtime_smoke.dart --output=build/runtime-smoke
./build/runtime-smoke/bundle/bin/runtime_smoke
```

For the focused runtime suite:

```bash
dart test test/supervisor_test.dart test/broadcast_runtime_test.dart --concurrency=1
```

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
