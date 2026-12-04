# Inertia & React

Use Dart routes to return React page components and props through the Inertia v3 protocol. The adapter handles HTML bootstrapping and later page visits; your application owns authentication, assets, and persistence.

## Run the example

From the starter:

```bash
npm ci
npm run build
INERTIA_DEMO=true dart run bin/artisan.dart serve
```

Open `http://127.0.0.1:8080/inertia`. Explore `/inertia/about` and `/inertia/form`. The fixed JavaScript and CSS routes serve the built assets. The example is intentionally limited to local/testing loopback configuration.

`npm run dev` watches frontend source and rebuilds with esbuild. Restart the Dart process after a rebuild because the demo loads bounded asset contents at startup. This is a watch-and-restart workflow, not Vite HMR.

## Render a page

```dart
import 'package:laravel_dart_framework/inertia.dart';

final inertia = Inertia(
  version: 'asset-build-hash',
  asset: '/assets/app.js',
  stylesheets: ['/assets/app.css'],
  shared: {'app': {'name': 'Inventory'}},
);

router.get('/dashboard', (request) => inertia.render(
  request,
  'Dashboard',
  {'projects': Inertia.lazy((request) async {
    return loadAuthorizedProjects(request);
  })},
));
```

`render` returns `Future<Response>`: return it from the route or await it. `loadAuthorizedProjects` is an application function; authenticate and authorize before loading those records.

A first visit gets escaped bootstrap JSON, an `#app` root, and the explicitly configured assets. Inertia visits get the page object with `X-Inertia: true`. Both use `Vary: X-Inertia` and `Cache-Control: no-store`.

The adapter does not discover or serve arbitrary assets. Define the corresponding application routes or deploy the exact built assets through a trusted static asset server.

## Props and selective loading

| Prop API | Full visit | Partial visit to the same component |
| --- | --- | --- |
| JSON value | Included | Included when selected |
| `Inertia.lazy(callback)` | Resolved | Resolved only when selected |
| `Inertia.optional(callback)` | Omitted | Resolved when selected |
| `Inertia.always(value)` | Included | Included despite filters |
| `Inertia.defer(callback, group: 'reports')` | Advertised for deferred loading | Resolved when selected |
| `Inertia.once(value, key: 'plans-v1')` | Sent unless remembered | Explicit selected reload resolves it |
| `Inertia.merge(value, matchOn: 'id')` | Included with merge metadata | Client appends; reset header replaces |

Callbacks receive the current `Request`. Do not capture a prior user, tenant, or request in a singleton callback. Shared data must be immutable public data or resolved for each request.

`merge` also accepts `InertiaMerge.prepend` and `InertiaMerge.deep`. `once` accepts `expiresAt` and `refresh`. Avoid once props for authorization decisions or values requiring immediate invalidation.

## Partial reloads

The adapter supports `X-Inertia-Partial-Data` and `X-Inertia-Partial-Except`, including except-only requests. Exclusion wins when both select the same field. A component mismatch returns a full page.

Dot paths select nested plain maps. A resolved callback object is returned whole after selecting its parent prop; use a callback's top-level prop for predictable filtering. Selectors are bounded in length and count.

Partial selection saves work. It is not an access-control mechanism. Every resolver must still obey the current request's authorization boundary.

## Asset versions and redirects

Change `version` whenever deployed assets change. A stale version on an Inertia GET/HEAD returns `409`, `X-Inertia-Location`, and the current version before evaluating props. The client can then reload the correct assets.

Use `inertia.redirect('/destination')` after a mutation; it returns `303` for a subsequent GET. Use `inertia.location(request, trustedDestination)` for a full browser visit. External destinations must be server-controlled or checked against a strict allowlist.

## History, integers, and limits

`clearHistory` and `encryptHistory` emit the corresponding client flags. Browser history encryption is a client feature requiring a secure browser context; it does not replace server authorization or session revocation.

Dart integers outside JavaScript's safe range should usually be serialized as strings. `preserveBigIntegers: true` emits the v3 `$bigint` representation when that integration is intended. Unsafe integers without a supported representation are rejected.

Pages default to an 8 MiB bound. Prop names and values are validated; reserved prototype-manipulation names are rejected. Never include password hashes, credentials, reset proofs, or unfiltered database rows.

## Verify the browser flow

```bash
npx playwright install chromium
npm run test:e2e
```

The starter suite covers hydration, same-document navigation, back/refresh, deferred props, partial reloads, form redirects, and asset-version reload. See [testing](testing.md) for native-server testing.

SSR process management, multipart uploads, automatic session flash storage, rescued deferred props, live/scroll metadata, and Precognition are not supplied. See the [official protocol reference](https://inertiajs.com/docs/v3/core-concepts/the-protocol) for protocol concepts; use this guide for the Dart adapter's actual API.
