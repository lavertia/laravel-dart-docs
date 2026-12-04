# Workers & shutdown

The Phase 6 supervisor starts one application per isolate, shares the HTTP listening port, and coordinates bounded shutdown. Resource ownership remains explicit inside each worker.

## Run multiple workers

From the starter:

```bash
HTTP_WORKERS=2 dart run bin/artisan.dart serve
```

The default is one worker. More workers can use additional CPU cores, but they also multiply memory, database pools, hashing capacity, and other resources. Measure the real workload before selecting a count.

Connections are distributed across shared listeners. Requests on a reused keep-alive connection can continue reaching the same worker; this is not per-request round-robin balancing.

## Create a supervisor directly

```dart
import 'dart:io';
import 'package:laravel_dart_framework/laravel.dart';

Application createWorkerApp() => Application.configure(
  routes: (router) {
    router.get('/up', (_) => Response.json({'status': 'ok'}));
  },
);

Future<void> main() async {
  final server = await ServerSupervisor.start(
    factory: createWorkerApp,
    config: SupervisorConfig(
      host: '127.0.0.1',
      port: 8080,
      workers: 2,
      startupTimeout: const Duration(seconds: 30),
      shutdownTimeout: const Duration(seconds: 30),
    ),
    metrics: MetricsConfig(port: 9090),
  );
  exit(await server.runUntilSignal());
}
```

Use a top-level or static factory. Construct a fresh application, database manager, cache, and service graph inside that factory. Do not capture open sockets, a live application, or request identity in a closure.

`SupervisorConfig` permits 1–64 workers and a numeric IP address. Port `0` is supported for ephemeral test servers. Startup uses a total bounded deadline and cleans up already-started workers when a later worker fails.

## Startup and failure semantics

`isReady` becomes true after every configured worker and the optional metrics listener are ready. An unhandled worker error stops the whole group and resolves `done` with `1`. There is no unbounded internal restart loop; a process manager owns restarts.

The supervisor exposes `port`, `workerCount`, `metricsPort`, `isReady`, `snapshot()`, `shutdown()`, `done`, and `runUntilSignal()`. `done` resolves to `0` only after clean shutdown and worker exit.

## Admission and body limits

```dotenv
HTTP_MAX_CONCURRENT=256
HTTP_BODY_TIMEOUT_MS=15000
HTTP_STARTUP_TIMEOUT_MS=30000
HTTP_SHUTDOWN_TIMEOUT_MS=30000
```

Admission applies per worker. Two workers with a cap of 256 can admit up to 512 HTTP handlers. Excess requests receive `503` and `Retry-After: 1` without consuming their bodies.

The JSON deadline covers the entire read, not the idle time between chunks. These settings do not bound every TCP connection, HTTP header read, arbitrary handler, or external side effect. The proxy and application clients need appropriate limits too.

## Graceful shutdown

`SIGINT` or `SIGTERM` begins draining. Readiness fails, new work stops, idle connections close, accepted handlers finish, WebSockets receive a going-away close, and providers shut down in reverse order.

`Application.shutdown(timeout: ...)` force-closes connections and throws when its deadline expires. It does not forcibly cancel arbitrary Dart futures. The ongoing drain can finish cleanup if a handler later returns.

The supervisor gives workers the configured drain deadline plus one second for exit reporting, then kills surviving HTTP isolates and reports failure. The process entrypoint must exit after `runUntilSignal()`; subordinate resource isolates are not recursively killed by Dart's isolate API. An external process manager's hard deadline remains the final boundary.

Set its stop timeout above the drain deadline. A 30-second drain with a 40-second systemd/container stop window is the supplied deployment example.

## Shared state

Memory caches, local events, and WebSocket peers are worker-local. Use SQL/Redis when application state must be shared. Budget pools as worker count times pool size plus background processes. Do not execute migrations, scheduler ticks, or one-off seeding in every HTTP worker factory.
