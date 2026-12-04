# Migrations & schema

Migrations are ordered Dart classes registered in the application. They describe database changes and their deliberate reverse operation.

## Create a migration

```bash
dart run bin/artisan.dart make:migration CreateCustomers
```

Implement the generated class, then add it to `lib/database/migrations.dart`. Its name must be unique and sort after all existing registered names.

```dart
final class CreateCustomers extends Migration {
  const CreateCustomers();

  @override
  String get name => '0009_create_customers';

  @override
  Future<void> up(DatabaseSession tx) async {
    final schema = Schema(tx);
    await schema.create('customers', (table) {
      table.id();
      table.string('name', length: 200);
      table.string('email', length: 191, unique: true);
      table.timestamps();
    });
  }

  @override
  Future<void> down(DatabaseSession tx) => Schema(tx).drop('customers');
}
```

Choose a name appropriate to the current migration list; `0009` is an illustration, not a reserved application slot.

## Define constraints and indexes

`Blueprint` provides `id`, `text`, `string`, `integer`, `bigInteger`, `boolean`, `timestamp`, `timestamps`, `foreignId`, and composite `unique` constraints.

```dart
table.foreignId('customer_id', referencesTable: 'customers');
table.unique(['customer_id', 'reference']);
```

`foreignId` supports `restrict`, `cascade`, `setNull`, and `noAction`. `setNull` requires a nullable column. Create indexes for the actual query patterns:

```dart
await Schema(tx).index(
  'orders_customer_created_idx',
  'orders',
  ['customer_id', 'created_at'],
);
```

Indexing and authorization solve different problems. A foreign key does not prove that the current user may access the referenced row.

## Apply and inspect

```bash
dart run bin/artisan.dart migrate:status
dart run bin/artisan.dart migrate
```

Outside `local` and `testing`, migrations require `--force`. Run migrations once as a deployment step, not in every HTTP worker.

The migration ledger tracks names and batches and rejects divergent history. It does not store content checksums. Do not edit applied migrations.

## Transaction differences

PostgreSQL and SQLite run batches transactionally. PostgreSQL uses a transaction-scoped advisory lock. MySQL DDL implicitly commits, so its migration session uses a lock and durable dirty markers. A failed MySQL migration requires inspecting the actual schema and recovering it deliberately before retrying.

Avoid nontransactional PostgreSQL DDL such as `CREATE INDEX CONCURRENTLY` inside this migration mechanism. Plan such operations as separate reviewed maintenance.

## Roll back cautiously

```bash
dart run bin/artisan.dart migrate:rollback --force
```

This reverses the latest batch and may delete data. Use it on a disposable development database while testing a migration. For a deployed database, use a backup/restore plan and schema-compatible release strategy instead of assuming rollback is harmless.
