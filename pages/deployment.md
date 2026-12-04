# Deployment

Build a native application bundle for the target platform, supply explicit configuration, run migrations once, and let a process manager control the service lifecycle.

## Build native artifacts

From the starter:

```bash
dart pub get --enforce-lockfile
npm ci
npm run build
dart build cli --target=bin/artisan.dart --output=build/artisan
dart build cli --target=bin/server.dart --output=build/server
```

Distribute the complete bundle directories, including `lib` native assets. SQLite depends on its native library. Build on the target operating system and architecture: a macOS Intel binary is not a Linux or Apple silicon release artifact.

If the application serves frontend assets, deploy the matching asset build and version identifier together. The local `INERTIA_DEMO` flag is not the production frontend configuration; register your authorized application routes explicitly.

## Configuration and state

Bind the application behind a trusted TLS proxy. Keep database credentials, session origin, SMTP/S3 credentials, and metrics tokens outside the image and repository. Use writable paths owned by the service for private storage and a persistent SQLite database when selected.

Calculate pool and memory budgets for the number of workers. A database pool is per worker. Background queue and maintenance processes add their own resources.

## Container example

The starter supplies a multi-stage `Dockerfile` and `compose.yaml`:

```bash
docker compose up --build
```

The example runs a nonroot application with a read-only root filesystem, restricted capabilities, a private-storage volume, a temporary directory, and a 40-second stop window. It publishes HTTP only on host loopback and keeps the management listener inside the container network namespace.

The default compose example has the database disabled so its core HTTP route can start without provisioning a database. Configure a real database and migrations before expecting identity/catalog/queue functionality. It is a deployment template, not a complete production cluster.

```bash
docker compose stop
```

Do not add `-v` to cleanup unless you intend to delete persisted volumes.

## Systemd example

`deploy/laravel-dart.service` uses a dedicated account, explicit working directory, protected environment file, restricted writable state path, failure restart policy, and SIGTERM shutdown.

Adapt its absolute paths and ownership before installing it. The sample expects the Artisan bundle at `/opt/laravel-dart/current/artisan`, configuration at `/etc/laravel-dart/app.env`, and writable state under `/var/lib/laravel-dart`.

Run the release's native migration command once with the intended environment:

```bash
./build/artisan/bundle/bin/artisan migrate --force
```

Only run this after reviewing the migrations and backup plan. Do not invoke it automatically in every HTTP worker.

## Reverse proxy

The supplied `deploy/Caddyfile` is a template for a domain you control. It forwards to loopback HTTP, bounds request bodies, applies upstream timeouts, and sets basic response headers. Supply `APP_DOMAIN`, configure DNS and TLS, and test WebSocket behavior if used.

If you configure `TRUSTED_PROXIES`, list only exact immediate proxy addresses whose forwarding headers you control. The middleware walks a bounded `X-Forwarded-For` chain from right to left and rejects malformed trusted chains. A container peer can differ from host loopback; inspect the real network topology rather than trusting a whole private subnet. Leave the setting empty when there is no trusted proxy.

The project does not control `laravel.com`. A future documentation mount at `/dart/docs/` is a separate authorized website integration. Building that path does not publish to the domain.

## Rollout and verification

Use a stop deadline longer than `HTTP_SHUTDOWN_TIMEOUT_MS`. Verify `/ready` from the same network namespace as the management listener, exercise key application requests, and observe errors during restart.

Keep the prior complete artifact for code rollback. Check schema and queued workflow compatibility before restoring an earlier binary. Test database and private-storage restoration independently of application deployment.
