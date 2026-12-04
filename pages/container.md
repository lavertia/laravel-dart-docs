# Service container

The service container resolves explicitly registered Dart types. It supports transient bindings, lazy singletons, and existing instances without runtime reflection.

## Register bindings

```dart
final app = Application.configure(
  services: (container) {
    container.bind<ReportService>((c) => ReportService());
    container.singleton<Clock>((c) => Clock());
    container.instance<AppLabel>(const AppLabel('Inventory'));
  },
  routes: registerRoutes,
);
```

`bind` calls its factory for each resolution. `singleton` constructs once per container. `instance` always returns the supplied object. Every application worker has its own container.

## Resolve dependencies

```dart
final service = app.container.make<ReportService>();
```

Check optional registrations with `container.has<Type>()`. Missing bindings, duplicate registrations, and circular resolution fail explicitly. Register dependencies before the application seals the container.

Factories receive the container so a service can resolve its dependencies:

```dart
container.singleton<CatalogService>(
  (c) => CatalogService(c.make<DatabaseManager>()),
);
```

This example assumes your application defines `CatalogService` with that constructor. The framework does not synthesize constructors or invoke arbitrary classes automatically.

## Scope services correctly

Long-lived clients, immutable configuration, and repositories with an explicit session can be application services. Authenticated identity and tenant context belong to a request or a passed method argument.

A singleton is per worker, not per deployment. A memory cache singleton is not shared with another isolate. A database manager singleton owns a pool for that worker; total connections multiply with worker and process counts.

Resource creation and cleanup belong in [service providers](providers.md). Registration functions should describe dependencies without opening sockets.
