# Models & repositories

A model describes typed row decoding, writable fields, and query scope. A repository performs writes through a supplied database session.

## Define a typed model

```dart
final class Customer {
  const Customer(this.id, this.name);
  final int id;
  final String name;

  factory Customer.fromRow(Row row) => Customer(
    Casts.integer(row['id']),
    Casts.string(row['name']),
  );

  static final model = Model<Customer>(
    table: 'customers',
    decode: Customer.fromRow,
    fillable: ['name'],
  );
}
```

Import `package:laravel_dart_framework/database.dart`. Use explicit casts where driver result types differ. The decoder owns its domain representation.

## Read and write

```dart
final customers = Customer.model.using(connection);
final customer = await customers.create({'name': 'Mira'});
final found = await customers.find(customer.id);
final page = await customers.query().orderBy('id').paginate();
```

Unknown writable attributes are rejected. Primary keys, timestamp columns, soft-delete fields, and scope fields are protected. Build the attribute map from validated input.

Repository updates/deletes include the primary key and model scope. Raw `QueryBuilder`, model `rows()`, and raw SQL remain lower-level trusted interfaces; they do not provide all repository safeguards.

## Timestamps and soft deletes

Set `timestamps: true` when the schema has `created_at` and `updated_at`. Values follow the application UTC convention. Set `softDeletes: true` when the schema has nullable `deleted_at`.

```dart
await customers.delete(customer.id);
await customers.restore(customer.id);
```

These methods' semantics depend on the model's soft-delete setting. `forceDelete` is allowed only after a soft delete. Query with `withTrashed: true` explicitly when archived rows are needed.

## Scoped data access

A model can bind equality constraints using `scope: {'company_id': authorizedCompanyId}`. The scope constrains reads, writes, and inserted values. Obtain the scope value from authenticated server-side context.

Do not store a request-specific scoped model in a global singleton. Each request or operation must receive the correct authorized context. Scopes are not automatic tenancy, database row-level security, or a replacement for policies.

## Observers and casts

Observers receive operation metadata and a transaction session. They run before commit, not after commit. Use them for transactional audit writes; do not send email, charge a card, or publish an external message in an observer.

Casts cover integers, strings, booleans, nullable values, exact decimal strings, and UTC timestamps. Test the type boundaries against every selected driver. The ORM does not implement dynamic Active Record methods, lazy relationships, polymorphism, arbitrary graph hydration, or automatic optimistic locking.
