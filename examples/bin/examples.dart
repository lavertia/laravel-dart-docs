import 'dart:convert';
import 'dart:io';

import 'package:laravel_dart_framework/cache.dart';
import 'package:laravel_dart_framework/database.dart';
import 'package:laravel_dart_framework/inertia.dart';
import 'package:laravel_dart_framework/laravel.dart';
import 'package:laravel_dart_framework/testing.dart';

void check(bool condition, String message) {
  if (!condition) throw StateError(message);
}

final class Customer {
  const Customer(this.id, this.name);
  final int id;
  final String name;

  factory Customer.fromRow(Row row) =>
      Customer(Casts.integer(row['id']), Casts.string(row['name']));

  static final model = Model<Customer>(
    table: 'customers',
    decode: Customer.fromRow,
    fillable: ['name'],
  );
}

Application createWorkerApp() => Application.configure(
  routes: (router) {
    router.get('/up', (_) => Response.json({'status': 'ok'}));
  },
);

Future<void> main() async {
  final client = await TestClient.start(
    Application.configure(
      routes: (router) {
        router.post('/notes', (request) async {
          final input = Input(await request.json());
          final title = input.string('title', min: 1, max: 120);
          input.validate();
          return Response.json({'title': title}, status: 201);
        });
      },
    ),
  );
  try {
    final created = await client.request(
      'POST',
      '/notes',
      json: {'title': 'Dart'},
    );
    check(created.status == 201, 'Validated route should create a note.');
    final invalid = await client.request('POST', '/notes', json: {'title': ''});
    check(invalid.status == 422, 'Invalid input should be rejected.');
  } finally {
    await client.close();
  }

  final connection = SqliteConnection(SqliteConfig(path: ':memory:'));
  try {
    await Schema(connection).create('customers', (table) {
      table.id();
      table.string('name', length: 200);
    });
    await connection.transaction((tx) async {
      await Customer.model.using(tx).create({'name': 'Mira'});
    });
    final customers = Customer.model.using(connection);
    final page = await customers.query().orderBy('id').paginate();
    check(
      page.total == 1 && page.items.single.name == 'Mira',
      'Typed model query failed.',
    );
  } finally {
    await connection.close();
  }

  final store = MemoryCacheStore();
  try {
    final cache = CacheRepository(store);
    await cache.put('catalog:count', 42, const Duration(minutes: 5));
    check(
      await cache.get('catalog:count') == 42,
      'Cache should return saved data.',
    );
    await cache.forget('catalog:count');
    check(
      await cache.get('catalog:count') == null,
      'Cache invalidation failed.',
    );
  } finally {
    await store.close();
  }

  final inertia = Inertia(
    version: 'example-build',
    asset: '/assets/app.js',
    shared: {
      'app': {'name': 'Inventory'},
    },
  );
  final pageClient = await TestClient.start(
    Application.configure(
      routes: (router) {
        router.get(
          '/dashboard',
          (request) => inertia.render(request, 'Dashboard', {
            'projects': Inertia.lazy((_) async => ['Example']),
          }),
        );
      },
    ),
  );
  try {
    final response = await pageClient.request(
      'GET',
      '/dashboard',
      headers: {'X-Inertia': 'true'},
    );
    final page = response.json() as Map<String, dynamic>;
    check(
      response.status == 200 && page['component'] == 'Dashboard',
      'Inertia page failed.',
    );
    check(
      (page['props'] as Map)['projects'][0] == 'Example',
      'Inertia lazy props failed.',
    );
  } finally {
    await pageClient.close();
  }

  final server = await ServerSupervisor.start(
    factory: createWorkerApp,
    config: SupervisorConfig(host: '127.0.0.1', port: 0, workers: 2),
    metrics: MetricsConfig(port: 0),
  );
  final http = HttpClient();
  try {
    final request = await http.getUrl(
      Uri.parse('http://127.0.0.1:${server.port}/up'),
    );
    final response = await request.close();
    final body = jsonDecode(await utf8.decoder.bind(response).join()) as Map;
    check(
      response.statusCode == 200 && body['status'] == 'ok',
      'Worker response failed.',
    );
    check(
      server.workerCount == 2 && server.isReady,
      'Workers did not become ready.',
    );
  } finally {
    http.close(force: true);
    await server.shutdown();
  }
  check(await server.done == 0, 'Workers should shut down cleanly.');
  stdout.writeln(
    'Documentation examples passed: HTTP, validation, SQLite, model, cache, Inertia, supervisor.',
  );
}
