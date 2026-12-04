# Request lifecycle

An application is configured once, boots its providers, serves requests, and shuts down its resources. Every worker owns a separate application instance.

## Configuration

`Application.configure` creates a container and a router, registers `AppConfig` and the HTTP runtime, invokes provider registrations, and applies the application service and route callbacks. It then seals registrations.

```dart
final app = Application.configure(
  config: AppConfig(name: 'Inventory'),
  providers: [InventoryProvider()],
  routes: registerRoutes,
);
```

Do not mutate the container or route list after configuration. Bind all dependencies before serving. Service registration must not open network connections or start background tasks.

## Startup

`app.boot()` calls providers' asynchronous `boot` methods in declared order. It executes once for an application instance. Partial startup failures trigger cleanup of the providers that started. A failed or closed application cannot be reused.

`app.serve()` boots the application if necessary, binds the HTTP socket, and starts handling requests. Use the supervisor for a process with multiple workers and management endpoints.

## Request handling

The HTTP runtime assigns an unpredictable request ID and checks the worker admission limit. Accepted requests resolve a route, run global and route middleware, and invoke the handler. A handler returns a `Response` synchronously or asynchronously.

Typed request attributes hold authenticated identity and other request-specific values. The container is application-scoped and must not hold a mutable current user or tenant.

Framework HTTP failures become bounded client responses. Unexpected exceptions produce a generic server response; implementation details must not be exposed to a client. Request metrics use bounded categories instead of untrusted paths and query strings.

## Shutdown

The supervisor stops accepting new work, marks readiness unavailable, and drains active HTTP work within the configured deadline. Resource providers close in reverse order. Deadline expiry can force sockets closed and the worker isolate terminated.

Await all work that belongs to a request. An unawaited future is outside reliable request completion tracking. Dart does not provide hard cancellation of arbitrary asynchronous work; the isolate/process boundary is the termination boundary.

Read [workers and shutdown](runtime.md) before placing long-lived streams, WebSockets, or slow external calls behind a deployment's stop deadline.
