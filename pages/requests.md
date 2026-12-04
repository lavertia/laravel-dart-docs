# Requests & responses

A `Request` exposes the method, URI, path parameters, headers, JSON body, and typed request attributes. A `Response` holds a status, headers, and a string body, with a separate WebSocket upgrade facility.

## Read request data

```dart
router.get('/search', (request) {
  final term = request.uri.queryParameters['q'] ?? '';
  return Response.json({'query': term});
});
```

`request.params` contains route parameters. `request.query` preserves repeated values as `Map<String, List<String>>`; `request.uri.queryParameters` selects one value per key. `request.header(name)` reads a header. `request.socketPeerAddress` is the immediate TCP peer. `request.peerAddress` uses that peer unless explicit trusted-proxy middleware resolves a validated forwarding chain.

Avoid returning query terms or headers in diagnostics when they may contain secrets. Use the runtime's generated request ID for correlation.

## Parse JSON

```dart
router.post('/notes', (request) async {
  final data = await request.json();
  final input = Input(data);
  final title = input.string('title', min: 1, max: 120);
  input.validate();
  return Response.json({'title': title}, status: 201);
});
```

The body must use JSON content type (`application/json` or a JSON-compatible `+json` type), valid UTF-8, and an object at the top level. Parsing is cached for the request. Malformed input is a client error; unsupported media types return `415`.

`MAX_JSON_BODY_BYTES` bounds bytes, and `HTTP_BODY_TIMEOUT_MS` is an absolute body-read deadline. An oversized body yields `413`; an elapsed deadline is handled as `408`. A client sending an incomplete body may observe a closed connection instead of a readable error response.

There is no multipart upload or arbitrary streaming-body parser. Do not assume URL-encoded browser forms are JSON. The Inertia example submits JSON explicitly.

## Create responses

```dart
Response.json({'ok': true});
Response.json({'id': 42}, status: 201);
Response.text('ready');
Response.html('<h1>Application</h1>');
Response.text('', status: 204);
```

Use `withHeader` to produce a response with an additional header:

```dart
return Response.json({'ok': true})
    .withHeader('cache-control', 'no-store');
```

HTML response strings require context-appropriate escaping when you include untrusted values. The Inertia adapter handles its page JSON bootstrap escaping; it does not sanitize arbitrary HTML that your application creates.

## Raise an HTTP failure

```dart
throw const HttpFailure(404, 'Resource not found.');
```

Use explicit, non-sensitive messages. Unexpected server failures must remain generic. Authentication routes should not reveal whether an account exists through detailed error text.

The transport suppresses bodies for `HEAD`, `204`, and `304`. Proxy-level header timeouts, connection quotas, and TLS remain part of the deployment boundary.
