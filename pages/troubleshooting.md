# Troubleshooting

Start with the exact command, checked-out commit, toolchain versions, and sanitized error category. Reproduce with the smallest affected route or command.

## The wrong laravel command runs

```bash
which -a laravel
laravel --cli-version
dart run bin/artisan.dart about
```

Herd or the PHP installer may own the command name. Use the project-local Dart invocation while you decide the intended PATH ordering. Do not overwrite another installation blindly.

## Dart SDK constraint fails

```bash
which -a dart
dart --version
```

The framework requires Dart 3.13 or later within Dart 3. A Flutter SDK can place its bundled Dart first on PATH. Select a compatible SDK intentionally and rerun dependency resolution. The standalone launcher's lower requirement does not lower the application's requirement.

## Duplicate environment key

Edit the existing key in `.env` instead of appending another definition. The parser rejects duplicates and does not implement shell expansion. Process environment values override file values.

## Database commands are missing or disabled

Set `DB_CONNECTION` to a supported configured driver, then run `migrate`. The default example starts with the database disabled. Use SQLite for a local persistent setup without a server.

An empty `:memory:` database is not shared with another process or worker. Use a file for local persistence. On MySQL, a dirty migration marker requires inspecting and recovering the actual schema before another attempt.

## Native SQLite fails to load

Build with `dart build cli`, preserve the entire bundle, and run the matching architecture. Copying only `bundle/bin/artisan` omits required native assets. A macOS binary cannot be deployed to Linux.

## Inertia returns 404 or missing assets

Build with `npm ci && npm run build`, enable `INERTIA_DEMO=true`, and use local/testing with loopback binding. Restart the server after an esbuild rebuild. The server loads the fixed asset bundle at startup.

Check the browser network response and console. A stale version should cause a full reload. A JSON response from an API validation path is not automatically an Inertia page response. A multipart form cannot be parsed by `request.json()`.

## Login or unsafe browser request fails

Check the configured exact `AUTH_ORIGIN`, request `Origin`, session cookie security attributes, and `X-CSRF-Token`. Bearer credentials and browser sessions are distinct. Do not disable CSRF or certificate checks to hide a configuration mismatch.

## Requests return 503

Look at readiness and overload counters. A worker admission cap may be reached, the group may be draining, or a worker snapshot may have stalled. Increase limits only after measuring database, memory, hashing, and external-service capacity.

## Metrics cannot be scraped

The listener is loopback-only and may require the configured bearer token. A host and a container do not share loopback. Use the intended local scraper, trusted proxy, or tunnel; do not change it to a public wildcard listener.

## Queue work repeats

At-least-once processing permits repetition after a crash or lease expiration. Inspect lease duration, handler timeout, retry state, and business idempotency. A queue checkpoint does not undo a remote side effect. Avoid pruning deduplication records before the retry window is over.

## S3 temporary URL is unavailable

Presigned browser downloads are deferred and no `temporaryUrl` API is exposed. Use an authorized server-side object read. A `403` is an authorization/signature error, not an absent object.
