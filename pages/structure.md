# Directory structure

The starter keeps application code separate from reusable framework infrastructure. Directory names are conventions; registration remains explicit.

## Application directories

| Path | Responsibility |
| --- | --- |
| `bin/artisan.dart` | Configure and execute application console commands |
| `bin/server.dart` | Native server entrypoint |
| `lib/app.dart` | Compose providers, services, middleware, and routes |
| `lib/config/` | Environment-to-service configuration |
| `lib/routes/` | Route registration functions |
| `lib/app/http/controllers/` | HTTP orchestration and response mapping |
| `lib/app/models/` | Typed model data and model definitions |
| `lib/app/providers/` | Application service bindings and lifecycle |
| `lib/app/jobs/` | Trusted queued work and workflow handlers |
| `lib/database/migrations/` | Migration implementations |
| `lib/database/migrations.dart` | Ordered migration registration |
| `resources/js/` | React/Inertia source |
| `public/assets/` | Generated frontend bundle |
| `storage/private/` | Service-owned private storage |
| `test/` | Application and integration tests |

The runtime serves the configured routes and fixed assets. A directory named `public` does not automatically create a public file server. Never expose the repository root through a reverse proxy.

## Keep controllers small

A controller should authenticate, validate input, invoke a service or repository, and map the result to a response. Business rules that also apply to jobs or commands belong in a shared application service.

Models define serialization, mass-assignment fields, scopes, casts, and relationship mappings. They do not automatically open database connections.

## Register new code

After generating a class:

1. Implement its behavior.
2. Import it from the composition location.
3. Register the route, provider, job handler, or migration explicitly.
4. Add a test for its user-visible behavior and authorization boundary.

An AOT build cannot depend on runtime discovery through `dart:mirrors`.

## Repository responsibilities

Reusable database drivers, HTTP semantics, runtime supervision, and framework adapters belong in `laravel-dart-framework`. Domain-specific entities, policies, routes, and frontend pages belong in your application. This documentation repository contains guides and executable documentation examples only.

When developing framework and application together, a local `pubspec_overrides.yaml` can use a path dependency. Keep that override out of application commits and restore the pinned Git dependency before release. See [contributing](contributing.md).

## Optional client directories

`laravel install:flutter` creates `flutter_app/` only when requested. Its `lib/core/` contains configuration, composition and localization; `lib/features/` contains startup, authentication and catalog state/presentation. The app has its own `pubspec.yaml`, lockfile, tests and platform projects.

Its `packages/` directory vendors `laravel_contracts`, `laravel_client` and `laravel_flutter` source snapshots. The backend does not import these directories. In the framework repository, these packages and `laravel_codegen` live as independently resolved packages under `packages/`; `examples/flutter_catalog` is the canonical client template. Keep Dart-only and Flutter validation in their respective package roots. See [the package boundary table](optional-flutter.md#package-boundaries).
