# Routing

Routes map an HTTP method and a path to a Dart handler. Static paths, named path parameters, groups, and middleware are registered explicitly.

## Register routes

```dart
void registerRoutes(Router router) {
  router.get('/up', (request) => Response.json({'status': 'ok'}));
  router.post('/messages', (request) async {
    final data = await request.json();
    return Response.json({'received': data}, status: 201);
  });
}
```

The convenience methods are `get`, `post`, `put`, `patch`, and `delete`. `add` accepts an explicit method. Route handlers return `Response` or `Future<Response>`.

## Path parameters

```dart
router.get('/products/{id}', (request) async {
  final id = int.tryParse(request.params['id'] ?? '');
  if (id == null || id < 1) {
    throw const HttpFailure(404, 'Product not found.');
  }
  return Response.json({'id': id});
});
```

Validate and authorize an identifier before querying. A matched parameter is a string, not proof that a resource exists or is accessible. Encoded slashes inside parameters are rejected by route matching.

## Groups and middleware

```dart
router.group('/api', (api) {
  api.get('/products', controller.index);
  api.post('/products', controller.store);
}, middleware: [guard.middleware]);
```

Nested group prefixes and middleware accumulate. Route middleware runs after the enclosing group middleware. The same route shape and method cannot be registered twice; `/items/{id}` and `/items/{name}` conflict.

Static segments take precedence over parameter segments. Route paths must start with `/`, have no query or fragment, and avoid duplicate or trailing slashes except for `/` itself.

## HTTP behavior

`HEAD` uses a matching explicit route or falls back to `GET` while suppressing the response body. Known paths with unsupported methods return `405` and an `Allow` header. Unmatched paths return `404`.

There is no implicit route-model binding, named-route URL generator, controller discovery, or PHP-style facade. Use explicit registration and trusted URL construction in application code.

## Inspect routes

```bash
dart run bin/artisan.dart route:list
```

The list comes from the configured router. Optional services and local-only routes appear only when their configuration enables them.
