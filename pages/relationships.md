# Relationships

Relations describe how explicitly typed models are loaded together. Eager loading batches identifiers to avoid hidden queries for every parent row.

## Declare mappings

```dart
final productsForCategory = HasMany<Category, Product>(
  Product.model,
  parentKey: (category) => category.id,
  foreignKey: 'category_id',
);

final categoryForProduct = BelongsTo<Product, Category>(
  Category.model,
  foreignKey: (product) => product.categoryId,
);
```

The framework also supports `HasOne` and `BelongsToMany`. To-one mappings return nullable values and reject ambiguous related keys. Collection mappings return lists, including empty lists.

## Load through one session

```dart
final result = await Category.model
    .query(tx)
    .orderBy('id')
    .withRelation(tx, productsForCategory);
```

Import the public database library so its relation extensions are available. The parent query and relation must use the same session; the API rejects incompatible sessions before issuing queries.

Eager loading batches up to 500 distinct keys. A has-one/has-many or belongs-to batch generally needs one related query; many-to-many can need a pivot query plus the related query. Larger result sets produce more batches. Paginate parents and bound the related cardinality in the application.

## Keep scope consistent

Related models retain their equality scopes and soft-delete visibility. A pivot scope must be supplied deliberately when a many-to-many relationship uses tenant-specific pivot rows. The framework cannot infer a tenant rule for an unrelated model definition.

Add foreign keys, indexes, unique constraints for to-one keys, and appropriate unique constraints on pivot mappings. These constraints protect integrity and make query plans predictable.

## Filter parents by a relationship

```dart
final categories = await Category.model.query(connection)
    .whereHas(
      Product.model,
      localKey: 'id',
      foreignKey: 'category_id',
      constraints: (query) => query.where('sku', 'DESK-001'),
    )
    .orderBy('id')
    .get();
```

Relationship filters are read-only. Do not feed them directly into mutation APIs. Select and authorize the target identifiers, then perform explicit writes in an appropriate transaction.

## Nested loading and boundaries

`withNestedMany` supports two levels when the first relation returns a collection. The nested relation can return one or many records. It is not an arbitrary recursive graph loader.

There is no lazy I/O, identity map, automatic pivot mutation, polymorphic relation discovery, or complete Eloquent relationship API. Parent and child queries are separate statements; transaction isolation determines whether they observe a consistent snapshot.
