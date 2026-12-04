# Middleware

Middleware wraps a handler and can inspect a request, reject it, or modify the resulting response. Its contract is a function, not a reflection-based class convention.

## Define middleware

```dart
Future<Response> requestPolicy(Request request, Handler next) async {
  if (request.header('x-client-version') == null) {
    return Response.json({'message': 'Client version required.'}, status: 400);
  }
  final response = await next(request);
  return response.withHeader('cache-control', 'no-store');
}
```

Call and await `next` once when continuing. Returning early prevents subsequent middleware and the route handler from running.

## Apply middleware

```dart
final app = Application.configure(
  middleware: [requestPolicy],
  routes: (router) {
    router.get('/profile', profileController.show,
      middleware: [guard.middleware, Gate.ability('profile:read')]);
  },
);
```

Global, group, and route middleware allow a composition root to make security requirements visible. Authentication should run before policies that read the current principal.

## Keep context on the request

```dart
final class RequestLocale {
  const RequestLocale(this.value);
  final String value;
}

Response localized(Request request) {
  final locale = request.attribute<RequestLocale>()?.value ?? 'en';
  return Response.json({'locale': locale});
}
```

Set a typed attribute through `request.setAttribute<RequestLocale>(...)`. A type can be assigned only once. A container singleton or top-level mutable variable is the wrong place for request identity, tenant selection, locale, or CSRF state.

## Security boundaries

Do not use a browser-provided role header or tenant header as authority. Resolve identity from a supported guard and apply resource ownership policies. A cache hit must not bypass those checks.

Cross-origin policies and trusted proxy handling are application/deployment responsibilities. The framework does not automatically trust forwarded headers or make CORS decisions for every application. Keep allowed origins explicit, especially for browser sessions and WebSockets.

Use [console generators](console.md) to create a middleware file, then import and register it yourself.
