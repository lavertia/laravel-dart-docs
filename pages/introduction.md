# Introduction

Build a Dart backend with familiar routing, migrations, typed models, queues, and Inertia conventions. Laravel Dart is an independent, experimental framework maintained by Lavertia.

## Start with a working application

The application starter connects the framework's services and supplies a small authenticated catalog. Use SQLite for a first run, then select PostgreSQL or MySQL when your application's requirements call for a server database.

```bash
git clone https://github.com/lavertia/laravel-dart.git
cd laravel-dart
cp .env.example .env
dart pub get
```

Set `DB_CONNECTION=sqlite` in `.env`, run the migrations, and start the application:

```bash
dart run bin/artisan.dart migrate
dart run bin/artisan.dart serve
```

Open `http://127.0.0.1:8080/up`. The [installation guide](installation.md) covers the complete setup, and the [macOS guide](macos.md) includes both Intel and Apple silicon instructions.

## Familiar ideas, explicit Dart APIs

The framework uses Dart functions, immutable query builders, typed repositories, and service providers. Dependencies and handlers are registered explicitly. There is no runtime reflection and no hidden model relationship I/O.

```dart
import 'package:laravel_dart_framework/laravel.dart';

final app = Application.configure(
  routes: (router) {
    router.get('/hello', (request) {
      return Response.json({'message': 'Hello from Dart'});
    });
  },
);
```

The [core concepts](lifecycle.md) explain how a request passes through middleware, routing, and response handling. [Inertia and React](inertia.md) describes server-driven frontend pages. [Workers and shutdown](runtime.md) explains the runtime used by Phase 6.

## Choose the right repository

| Repository | Purpose |
| --- | --- |
| [laravel-dart](https://github.com/lavertia/laravel-dart) | Application starter, configuration, sample controllers, frontend, deployment files |
| [laravel-dart-framework](https://github.com/lavertia/laravel-dart-framework) | Reusable Dart framework and standalone launcher |
| [laravel-dart-docs](https://github.com/lavertia/laravel-dart-docs) | These guides, site source, commands, and prompts |

Start an application in the starter. Change reusable infrastructure in the framework. The starter pins its framework dependency to a Git commit so a framework branch update does not silently change a deployed application.

## Release scope

This documentation targets `0.15.0-dev.1`. It describes the implemented feature set and the boundaries that remain relevant when building an application. The [feature support matrix](support.md) is the reference for available and deferred capabilities.

> Laravel Dart is not an official Laravel product, a PHP runtime, or complete Laravel feature parity. Experimental status remains in effect after Phase 6. Passing CI demonstrates the tested cases; it does not certify an application's security, reliability, or production capacity.

## Find your next step

- New to the project: follow [installation](installation.md) and [directory structure](structure.md).
- Building an API: read [routing](routing.md), [validation](validation.md), and [authorization](authorization.md).
- Building a browser application: read [Inertia](inertia.md), [forms](forms.md), and [sessions](sessions.md).
- Operating a service: read [testing](testing.md), [deployment](deployment.md), and [observability](observability.md).
- Working with an AI coding assistant: use the [prompt library](prompts.md) and supply the actual repository context.

## Optional native and browser clients

The [Flutter frontend](optional-flutter.md), [pure Dart API client](dart-client.md), and [contracts/generator](contracts-codegen.md) are independent optional packages. The backend needs neither Flutter nor those packages. CLI 0.2.0 adds explicit new-project, Flutter-scaffold and typed-client generation commands; existing project commands retain their normal Dart entrypoint.

The catalog demonstrates authenticated product CRUD, native secure token storage, memory-only browser credentials and English/Arabic UI. It does not add refresh tokens, offline synchronization or full OpenAPI compatibility. The [support matrix](support.md#optional-client-integration) records the precise boundaries.
