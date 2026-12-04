# Database connections

The database layer supports PostgreSQL, SQLite, and MySQL through an explicit connection/session boundary. Query and model code receives the session it should use.

## Configure the starter

Choose the driver in `.env`:

```dotenv
DB_CONNECTION=sqlite
DB_SQLITE_PATH=database.sqlite
DB_SQLITE_BUSY_TIMEOUT_MS=5000
```

For a server database, configure the driver-specific connection values. Keep credentials out of Git:

```dotenv
DB_CONNECTION=postgres
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=laravel_dart
DB_USERNAME=laravel
DB_POOL_SIZE=10
DB_SSL_MODE=verify-full
```

MySQL uses `DB_CONNECTION=mysql`, normally port `3306`, and a trusted CA path through `DB_SSL_CA`. Test integrations target PostgreSQL 18 and MySQL 8.4. Local plaintext is an explicit loopback development choice, not a production TLS strategy.

## Create a manager

```dart
import 'package:laravel_dart_framework/database.dart';

final database = DatabaseManager({
  'default': () => SqliteConnection(SqliteConfig(path: 'database.sqlite')),
});

final connection = database.connection();
```

Factories are lazy. Named connections use `database.connection('name')`; the constructor's `defaultConnection` selects the default. Register `DatabaseServiceProvider(database)` to close resources during application shutdown.

There is one manager and pool per worker isolate. With four workers and a pool size of ten, the application may use up to forty connections for that pool before accounting for queue processes and maintenance. Size the database and application together.

## SQLite behavior

SQLite runs in a dedicated isolate. File databases use WAL and enable foreign keys. A single `SqliteConnection` serializes operations; transactions use a write reservation and a configured busy timeout. `:memory:` is local to that connection and disappears when it closes.

Do not select `:memory:` for shared state across HTTP workers. File-backed SQLite is useful for a small local application, but competing writes remain serialized. Measure the actual workload before choosing it for a deployment.

## Transactions and native assets

```dart
await connection.transaction((tx) async {
  await QueryBuilder(tx, 'products').where('id', 7).update({'name': 'Desk'});
});
```

Pass `tx` to every operation in the transaction. Do not mix in the root connection, hold a transaction across unrelated network calls, or start unawaited database operations.

SQLite's native assets require `dart build cli`. Distribute the entire generated bundle. Copying only the binary can break the driver at runtime.

## Dialect boundaries

The optional local PostgreSQL fixture is in the starter's `compose.database.yaml`, separate from the application container in `compose.yaml`. Inspect its credentials and ports before starting it.

The portable APIs cover a deliberate subset. PostgreSQL types, SQLite affinity, and MySQL decimal/datetime results differ. Use explicit [casts](models.md) and test against the actual driver. Raw SQL belongs to trusted code and must respect the driver's parameter and transaction conventions.
