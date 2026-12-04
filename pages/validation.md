# Validation

Validate an explicit allowlist of input fields before calling a model or service. The current validation API provides bounded string and integer checks.

## Validate JSON input

```dart
final input = Input(await request.json());
final name = input.string('name', min: 1, max: 200);
final quantity = input.integer('quantity', min: 1, max: 1000);
input.validate();
```

`string` returns a nullable string while collecting an error if the value is not a string, trimmed length is below `min`, or original length exceeds `max`. It does not automatically trim or normalize the accepted value. `integer` requires a JSON integer and applies its bounds.

`validate()` throws `ValidationFailure` when errors exist. This is an `HttpFailure` with status `422` and field-to-message-list details. After successful validation, use nonnull assertions or a typed construction step where needed.

## Keep validation and assignment separate

```dart
final input = Input(await request.json());
final name = input.string('name', max: 200);
final sku = input.string('sku', max: 64);
input.validate();

final product = await Product.model.using(database.connection()).create({
  'name': name!,
  'sku': sku!,
});
```

Do not pass the raw request map into a repository. Validation decides which input is acceptable; the model's `fillable` list adds a second boundary around writable columns. Neither replaces authorization.

## Business and database rules

Uniqueness, referential integrity, ownership, and transaction invariants are application or database concerns. Use unique indexes and foreign keys to make concurrent writes safe. A preliminary query that checks uniqueness cannot replace a database constraint.

Keep financial values as validated exact decimal strings or an intentional money representation. Do not convert prices to binary floating point merely to satisfy a convenience validator.

## Inertia validation

For a page visit, map validation failures to the Inertia error bag and render or redirect according to the application's form workflow. The adapter accepts field-to-string messages and scopes them using `X-Inertia-Error-Bag`. Read [forms](forms.md) for the supported workflow.

The API does not implement Laravel PHP's string rule syntax, file rules, automatic `FormRequest` discovery, or an exhaustive validation-rule catalog. Add typed validators in application services and test the business cases they protect.
