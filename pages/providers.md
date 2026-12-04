# Service providers

A service provider registers dependencies, boots resources in a predictable order, and releases them during shutdown.

## Define a provider

```dart
final class CatalogProvider extends ServiceProvider {
  const CatalogProvider();

  @override
  void register(Container container, AppConfig config) {
    container.singleton<CatalogService>((c) => CatalogService());
  }

  @override
  Future<void> boot(Application app) async {
    await app.container.make<CatalogService>().open();
  }

  @override
  Future<void> shutdown(Application app) async {
    await app.container.make<CatalogService>().close();
  }
}
```

`CatalogService` is an application-defined example. Its operations must be bounded and its close operation should tolerate partial startup.

## Register in order

```dart
Application.configure(
  providers: [
    DatabaseServiceProvider(database),
    const CatalogProvider(),
  ],
  routes: registerRoutes,
);
```

Provider `register` runs synchronously during configuration. `boot` runs asynchronously in the declared order. `shutdown` runs in reverse order, including after a partially failed boot sequence.

Do not call application lifecycle methods recursively from a provider. Do not start unawaited tasks without an explicit owner and stop protocol. Once the application has failed or shut down, create a fresh instance to start again.

## Use the built-in providers

Database, cache, queues, storage, mail, and broadcasting expose providers or lifecycle integration for their resources. Prefer those hooks to manual global clients. In a multi-isolate server, construct a fresh provider graph inside each worker factory.

Schema migrations, scheduled ticks, and one-off provisioning must run as deployment or console operations. They should not run automatically in every worker's boot method.

## Test lifecycle behavior

Test registration without opening resources, successful boot/shutdown, and a failed startup that releases already-started resources. For a dependency chain, verify cleanup happens in the order that keeps dependencies available until their consumers close.
