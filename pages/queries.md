# Query builder

`QueryBuilder` is immutable and binds values separately from SQL. Identifiers are validated, and application code chooses the tables and columns.

## Select and filter

```dart
final products = await QueryBuilder(connection, 'products')
    .select(['id', 'name', 'sku'])
    .where('category_id', 4)
    .orderBy('id')
    .limit(50)
    .get();
```

`where` joins predicates with `AND`. Its optional `comparison` uses the `Comparison` enum. `null` with equality becomes `IS NULL`; inequality becomes `IS NOT NULL`.

```dart
final rows = await QueryBuilder(connection, 'products')
    .where('id', 100, comparison: Comparison.greater)
    .whereIn('category_id', [2, 3])
    .whereBetween('id', 101, 200)
    .orderBy('id')
    .get();
```

`whereIn` accepts at most 1,000 values per predicate; an empty list matches nothing. A query's `first()` returns a nullable row.

## Pagination and aggregates

```dart
final page = await QueryBuilder(connection, 'products')
    .orderBy('id')
    .paginate(page: 1, perPage: 25);

final total = await QueryBuilder(connection, 'products').count();
```

Pagination requires explicit ordering, accepts `perPage` between 1 and 1,000, and cannot be combined with a prior limit or offset. The returned `Page` has `items`, `total`, `page`, `perPage`, and `lastPage`.

The count and page rows are separate reads. Use a deliberate transaction isolation strategy when a consistent snapshot matters.

`aggregate(Aggregate.sum, 'column')` and `average`, `min`, or `max` return driver-native values. Do not coerce exact financial decimals into floating point without an explicit domain decision.

## Insert, update, and delete

```dart
final row = await QueryBuilder(connection, 'products').insert({
  'name': 'Desk',
  'sku': 'DESK-001',
});

await QueryBuilder(connection, 'products')
    .where('id', row['id'])
    .update({'name': 'Standing desk'});
```

`insert` returns the row. On MySQL, it uses a supplied or generated unique key to read the inserted row in the same transaction. Keyless/pivot tables should use `insertOnly`.

Updates and deletes require a filter. They reject projection, ordering, pagination, and relationship predicates. Select the authorized identifiers first when a complex read should drive a mutation, then mutate explicitly within an appropriate transaction.

## Advanced reads

The portable layer includes correlated `whereHas` and explicit two-table `JoinQuery`. Model `whereHas` reapplies the related model's scopes and soft-delete visibility. Raw joins are trusted lower-level operations and do not inherit model authorization or scope automatically.

For user-selectable sorting, map an external token through an allowlist such as `{'name': 'name', 'newest': 'id'}`. Parameter binding cannot make an arbitrary SQL identifier safe or authorized.
