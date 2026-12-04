# Transactions & concurrency

A transaction passes an explicit `DatabaseSession` to the work that must commit together. Await every operation and let failures propagate so the transaction can roll back.

## Use the transaction session

```dart
await connection.transaction((tx) async {
  final customers = Customer.model.using(tx);
  final customer = await customers.create({'name': 'Mira'});
  await QueryBuilder(tx, 'orders').insert({
    'customer_id': customer.id,
    'reference': 'ORDER-001',
  });
});
```

Do not call the root connection inside its own transaction callback, nest a transaction, or retain `tx` after the callback completes. Savepoints are not part of the public portable transaction API.

## Serialize the invariant

An application-level check followed by a later write can race. Use database constraints and an appropriate lock or conditional update to protect the actual invariant.

PostgreSQL and MySQL expose `firstForUpdate()` inside an explicit server transaction. It is not available on the root connection or SQLite. SQLite uses a serialized write transaction instead.

```dart
await connection.transaction((tx) async {
  final row = await QueryBuilder(tx, 'orders')
      .where('id', orderId)
      .firstForUpdate();
  if (row == null) throw const HttpFailure(404, 'Order not found.');
  // Validate the transition and write through tx.
});
```

This locking example applies to PostgreSQL/MySQL. Keep lock duration short and acquire related locks in a consistent order.

## External effects

A SQL transaction cannot atomically cover SMTP, S3, a payment gateway, or a separate Redis queue. A process can fail after an external effect but before a database checkpoint. Use stable idempotency keys and an application-specific transaction outbox where the business requirement demands it.

Observers run inside the transaction. Their `after` hook means after the database operation, not after commit. Treat an observer failure as a transaction failure.

## Multiple workers

Workers do not share in-memory locks or caches. Coordinate persistent invariants in the database or the explicitly configured shared service. Increasing HTTP workers increases pool usage and password-hash concurrency; it does not increase SQLite write parallelism.

Tests that share integration database tables run serially with `dart test --concurrency=1`. Add concurrent operations inside a dedicated test when validating a race, so test isolation remains deliberate.
