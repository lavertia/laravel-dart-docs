# Dart API client

`laravel_client` is an optional pure Dart package for the starter's identity, catalog and notification routes. It imports neither Flutter nor the server framework, database drivers or ORM. Its [source and tests](https://github.com/lavertia/laravel-dart-framework/tree/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35/packages/laravel_client) define the supported wire API. Version `0.1.0-dev.1` requires Dart 3.13 or later.

Use this package in a Dart consumer or through the [Flutter adapter](optional-flutter.md). The backend remains independent of both.

## Add the package

A Flutter scaffold already vendors `laravel_client` and `laravel_contracts`. An external Dart application can use a reviewed framework Git revision:

```yaml
dependencies:
  laravel_client:
    git:
      url: https://github.com/lavertia/laravel-dart-framework.git
      ref: ba0c70f41d3f1ba7a4b01ad888f051d36a402a35
      path: packages/laravel_client
```

This descriptor pins the documented release. Pub resolves the client's sibling `../laravel_contracts` dependency at that same Git revision. Keep the resulting lockfile. There is no published pub.dev release or automatic update service for these experimental repository packages.

## Construct one owned client

```dart
import 'package:laravel_client/laravel_client.dart';

final client = LaravelClient(
  baseUrl: Uri.parse('https://api.example.com'),
);

Future<PageDto<ProductDto>> signInAndLoad(
  String email,
  String password,
) async {
  await client.auth.login(email: email, password: password);
  return client.products.list(page: 1, perPage: 25);
}
```

Supply the API origin only. A base URL containing `/api`, credentials, query parameters or a fragment is rejected. HTTPS is the default requirement. Local development must opt in:

```dart
final local = LaravelClient(
  baseUrl: Uri.parse('http://127.0.0.1:8080'),
  allowInsecureLoopback: true,
);
```

That flag permits exactly `localhost`, `127.0.0.1` and `::1`. Android's emulator alias `10.0.2.2` needs the separate `allowInsecureAndroidEmulator` option. These are development exceptions, not certificate-verification bypasses.

The composition root owns client disposal:

```dart
await client.close();
```

Closing cancels active client work and notification streams. It does not revoke a server credential or erase a persistent token store; use the authentication operations for those effects.

## Typed operations

| API | Operations | Current backend contract |
| --- | --- | --- |
| `client.auth` | Login, restore, profile, logout, password change and supported recovery commands | Opaque expiring bearer tokens; no refresh-token protocol |
| `client.products` | `list`, `find`, `create`, `update`, `delete` | Update changes the name only; no price/currency field |
| `client.categories` | `list`, `create` | List returns the bounded first 100 categories; no category paging parameter |
| `client.notifications` | `inbox`, `markRead`, native `watch` | Inbox is a bounded first page; no invented cursor API |

Product pages accept page 1–1,000,000 and per-page size 1–100. `PageDto<T>` exposes immutable items and validated totals, page numbers and navigation flags. Typed wire parsing rejects invalid types and unsafe integers. See [contracts and generation](contracts-codegen.md).

```dart
final page = await client.products.list(page: 1, perPage: 20);
final product = await client.products.create(name: 'Coffee', sku: 'COF-1');
await client.products.update(product.id, name: 'Coffee beans');
await client.products.delete(product.id);
```

These calls require an authenticated account with the server-defined abilities. Hiding an action based on a cached role is presentation behavior; it cannot grant authority. An absent or already-read notification produces 404 when marked read.

## Authentication and storage

`auth.login(email:, password:)` stores the issued token and publishes a session. `AuthSession` contains only the user and expiry; passwords and bearer values are not exposed through that session object.

`auth.restoreSession()` loads a matching-origin, unexpired credential and verifies `/api/identity/me`. A revoked token is cleared. A network error remains an error and preserves the saved credential for an explicit retry. `auth.session` and `auth.sessionChanges` let an application observe the current state.

The client coordinates credential revisions and serialized storage writes. If account A's request completes after account B signs in, old authenticated data is rejected with `ApiSessionChangedException`. A late 401 from A cannot remove B's credential. Expiry callbacks can use `auth.clearSession(expectedSession: capturedSession)` to avoid clearing a newer session.

`MemoryTokenStore` is the default on every platform. For persistence, inject a trusted store or use the Flutter adapter's native store:

```dart
abstract interface class TokenStore {
  Future<StoredToken?> read();
  Future<void> write(StoredToken token);
  Future<void> clear();
}
```

A stored record contains the bearer value, UTC expiry and issuing origin. Keep one logical writer per namespace, isolate origins, and never log the record. Browser applications should retain the supplied memory-only behavior unless they deliberately implement and review another design.

Storage has a separate deadline. Failed or timed-out storage disables further authentication on that client. A Dart future cannot be forcibly cancelled, so a late write is serialized and cleared when the store responds. UI must distinguish local clearing from confirmed server revocation and persistent-store deletion.

`auth.logout()` attempts both local clearing and revocation of the captured server token. If the network is unavailable, local credentials may be cleared while revocation remains unconfirmed. If storage deletion fails, `ApiStorageException` remains meaningful even if the server revoke succeeds. Password change clears the current credential after the server revokes it. Registration, email verification and password recovery require the corresponding backend mail configuration.

## Custom and generated endpoints

```dart
final value = await client.requestJson(
  'GET',
  '/api/custom',
  query: {'filter': 'active'},
);
```

`requestJson` accepts an HTTP method, root-relative path, optional JSON object body, string query parameters and `authenticated` (default true). It rejects absolute URLs, dot segments, embedded query/fragment text and encoded path separators. Query encoding is separate from path interpolation. It does not accept arbitrary headers or allow a token to be sent to another origin.

Use `authenticated: false` only for an explicitly public route. Decode the result with a bounded application contract. The [generator](contracts-codegen.md) emits methods over this same API; it does not create server routes or infer their authorization.

## Transport and errors

Native HTTP uses Dio with redirects disabled. Browser HTTP uses streaming Fetch with cookies omitted, redirects rejected and an AbortController. The browser may report CORS, redirect or network failures through the same sanitized network category because it does not expose their full details.

| Default bound | Value |
| --- | --- |
| Absolute HTTP deadline | 30 seconds |
| Response body | 1 MiB |
| Request body | 64 KiB |
| Active HTTP requests | 8 |
| Credential storage operation | 10 seconds |

A response that keeps delivering small chunks does not extend the absolute deadline. Configurable limits remain bounded. Transports do not retry writes automatically or log request payloads. An injected `ApiTransport` is a trusted boundary because it receives credentials; it must respect cancellation, byte limits and redirect policy.

Handle typed failures without rendering raw transport exceptions:

```dart
try {
  await client.products.create(name: name, sku: sku);
} on ApiValidationException catch (error) {
  final messages = error.fields['name'] ?? const <String>[];
  // Present bounded field feedback beside the input.
} on ApiUnauthorizedException {
  // Return to sign-in.
} on ApiForbiddenException {
  // Keep the operation unavailable and explain the permission failure.
} on ApiConflictException {
  // The catalog reports a duplicate SKU as conflict.
} on ApiRateLimitException catch (error) {
  final delay = error.retryAfterSeconds;
  // Offer a user-initiated retry after the indicated delay.
} on ApiStorageException {
  // Explain that credential storage needs attention.
} on ApiTransportException {
  // Present a safe connectivity or deadline message.
}
```

Error values omit raw responses, bearer tokens, passwords and URLs. A validated request ID supports correlation. Validation field feedback is bounded and redacts submitted authentication secrets; `toString()` does not include that field payload.

## Native notification stream

The optional starter setting `API_BEARER_BROADCAST=true` enables a separate bearer-authenticated notification route. It requires a configured database and trusted `AUTH_ORIGIN` (or the local loopback session configuration). Leave it disabled when HTTP inbox access is sufficient.

After signing in on a native Dart platform:

```dart
final connection = await client.notifications.watch();
final subscription = connection.events.listen((event) {
  // event.event is the validated name; event.data is immutable JSON.
  // Decode any application-specific event payload before using it.
});

// When this feature is disposed:
await subscription.cancel();
await connection.close();
```

`NotificationConnection` exposes `events`, `done` and `close()`. The client allows one pending/active stream, bounds handshake time (10 seconds by default, at most 30), caps frames at 16 KiB and pending events at 32, and tears down the connection on expiry, session change, logout or disposal. The bearer token stays in the native handshake header; it is not put in a URL or subprotocol.

The browser implementation does not expose this native bearer socket; an authenticated browser `watch()` call raises `UnsupportedError`. Use `notifications.inbox()` on Flutter web. There is no fallback that puts a bearer token in a browser WebSocket URL.

The server hub is still process/isolate local. There is no distributed fan-out, durable replay, automatic reconnect, bidirectional chat protocol, background push service, Echo, Pusher or Reverb compatibility. Read [broadcasting](broadcasting.md) before designing delivery guarantees.

## Verify the package

From `packages/laravel_client` in the framework checkout:

```bash
dart pub get --enforce-lockfile
dart analyze
dart test
dart test -p chrome test/client_test.dart test/auth_races_test.dart test/web_transport_test.dart
dart build cli --target=example/native_smoke.dart --output=build/native-smoke
./build/native-smoke/bundle/bin/native_smoke
```

Browser tests need Chrome/Chromium; set `CHROME_EXECUTABLE` if necessary. The native smoke creates its own loopback fixture. Package tests and native execution do not replace the full starter/database integration gate or real device secure-storage tests.
