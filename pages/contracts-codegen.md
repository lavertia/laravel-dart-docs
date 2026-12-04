# Contracts and code generation

Share explicit JSON contracts between the Dart API and its consumers. The optional `laravel_contracts` package supplies DTOs for the existing starter; `laravel_codegen` generates application-specific DTOs and endpoint methods from a small, versioned JSON format. Neither package depends on Flutter, the server framework or ORM at runtime.

The [contracts source](https://github.com/lavertia/laravel-dart-framework/tree/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35/packages/laravel_contracts) and [generator source/tests](https://github.com/lavertia/laravel-dart-framework/tree/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35/packages/laravel_codegen) are the reference. These are repository packages at `0.1.0-dev.1`, not published pub.dev releases.

## Existing starter DTOs

| Contract | Wire meaning |
| --- | --- |
| `UserDto` | User ID, email, role and verified status |
| `ProductDto` | ID, name, SKU, optional category ID and nested category |
| `CategoryDto` | ID and name |
| `PageDto<T>` | Immutable items and validated pagination metadata |
| `NotificationDto` | ID, title, body, created/read epoch-millisecond times |
| `NotificationInboxDto` | Bounded notification items and unread count |

The client reexports these types. Import `package:laravel_client/laravel_client.dart` when using that client; import `package:laravel_contracts/laravel_contracts.dart` in a contracts-only consumer.

```dart
final product = ProductDto.fromJson({
  'id': 1,
  'name': 'Coffee',
  'sku': 'COF-1',
  'category_id': null,
});
final json = product.toJson();
```

`fromJson` validates untrusted wire input. It rejects missing required fields, wrong types, excessive bounds, inconsistent pagination/category relationships and integers outside JavaScript's exact safe range. Unknown server fields are ignored for forward compatibility. Constructors are trusted-code convenience constructors; they do not make arbitrary supplied values valid wire data.

A product has no price or currency field. An inbox has no cursor that the server did not return. Add real API fields and compatible contracts together, with migration and authorization work when needed.

## Define an explicit generation contract

Save this as a new `contracts/catalog.json` in a trusted backend. It describes a projection of actual catalog responses:

```json
{
  "version": 1,
  "client": "GeneratedCatalogApi",
  "models": [
    {
      "name": "CatalogProductDto",
      "fields": [
        {"name": "id", "type": "int"},
        {"name": "name", "type": "string"},
        {"name": "sku", "type": "string"},
        {"name": "categoryId", "wire": "category_id", "type": "int", "required": false}
      ]
    },
    {
      "name": "CreateCatalogProductDto",
      "fields": [
        {"name": "name", "type": "string"},
        {"name": "sku", "type": "string"}
      ]
    }
  ],
  "endpoints": [
    {
      "name": "product",
      "method": "GET",
      "path": "/api/products/{id}",
      "pathParameters": [{"name": "id", "type": "int"}],
      "response": "CatalogProductDto"
    },
    {
      "name": "createProduct",
      "method": "POST",
      "path": "/api/products",
      "request": "CreateCatalogProductDto",
      "response": "CatalogProductDto"
    },
    {
      "name": "deleteProduct",
      "method": "DELETE",
      "path": "/api/products/{id}",
      "pathParameters": [{"name": "id", "type": "int"}],
      "response": "void"
    }
  ]
}
```

The schema contains no server credentials, network imports or executable callbacks. A response must describe the actual JSON shape: if the server returns an envelope, define that envelope explicitly. A method returning a product does not automatically unwrap a `data` property.

## Generate into the consuming app

After [installing the optional Flutter app](optional-flutter.md), run these commands from the backend root:

```bash
laravel generate:client \
  --schema contracts/catalog.json \
  --output flutter_app/lib/generated_api \
  --dry-run

laravel generate:client \
  --schema contracts/catalog.json \
  --output flutter_app/lib/generated_api
```

Both paths are relative to the backend root, even when the command is invoked in a nested directory. `flutter_app/lib` must already exist; `generated_api` must be new. For another Dart consumer, choose an existing parent directory in that project's source tree. Generation itself is offline and requires neither Flutter nor the server runtime.

Output consists of `models.dart`, `api_client.dart` and a README. The DTO module uses Dart core libraries. The API module imports only `LaravelClient` from the optional client package, avoiding accidental conflicts with its built-in DTO names.

```dart
import 'package:laravel_client/laravel_client.dart' show LaravelClient;
import 'generated_api/api_client.dart';

final client = LaravelClient(baseUrl: Uri.parse('https://api.example.com'));
final catalog = GeneratedCatalogApi(client);

// Sign in through client.auth first.
final product = await catalog.product(id: 1);
```

The consuming application must declare `laravel_client`; the generated Flutter scaffold already supplies it through its adapter. Explicitly declaring directly imported packages is preferable when extending the app. Generated code does not add dependencies, establish a session, create routes or grant abilities for you.

## Version 1 grammar

| Item | Supported values |
| --- | --- |
| Root | `version: 1`, optional `client`, `models`, `endpoints` |
| Model | UpperCamelCase `name`, nonempty `fields` |
| Field | lowerCamelCase `name`, `type`, optional `required` and `wire` |
| Scalar types | `string`, `int`, `double`, `bool` |
| Composite types | A declared model, or one-level `list<T>` of a scalar/model |
| Method | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |
| Endpoint | `name`, `method`, root-relative `path`, `response`; optional request/path/query/authentication properties |
| Request | A declared model on a non-GET endpoint |
| Response | Any supported field type, or `void` for an empty response |
| Path parameter | Required string/int matching one whole `{name}` path segment |
| Query parameter | Primitive field; optional by default; `wire` can rename its encoded key |

Model fields are required by default. Optional fields become nullable and are omitted from JSON when null. This does **not** distinguish an omitted PATCH property from an explicit JSON null; design a separate contract if your API requires that distinction. Generated integer decoding rejects values outside ±9,007,199,254,740,991. Use strings for larger identifiers.

Authentication defaults to true per endpoint. An explicit `authenticated: false` is suitable only for a public server route. Parameters are encoded as URI components, and unsafe segments are rejected. Arbitrary URL targets and token-bearing custom headers cannot be declared in this format.

## Bounds and repeatability

| Limit | Value |
| --- | --- |
| UTF-8 schema | 256 KiB |
| JSON nesting | 32 levels |
| Models / fields per model / endpoints | 64 / 64 / 128 |
| Acyclic model graph | At most 16 levels |
| Decoded list | 10,000 elements |
| Total generated output | 2 MiB |

Unknown properties, reserved names, duplicate model/member names, unbound parameters, unknown models and recursive graphs fail with sanitized diagnostics. The generator validates the whole contract before returning output. It is deterministic and has no network or filesystem side effects.

The CLI stages files and refuses to replace existing content. Repeating the identical contract against byte-identical output is a no-op. Changed output, extra files, symlinks or a changed schema require a new output directory. Formatting the generated Dart changes its bytes, so review a fresh output directory for subsequent generation.

## Use the generator as a library

```dart
import 'package:laravel_codegen/laravel_codegen.dart';

final generated = DartClientGenerator().generate(schemaJson);
for (final entry in generated.files.entries) {
  // The caller decides where and whether to save entry.key / entry.value.
}
```

The CLI contains a generated snapshot of this same engine to remain independent of source-checkout layout and package resolution. `tool/sync_embedded.dart --check` checks equality in CI.

This is not an OpenAPI importer. It provides no unions, enums, recursive models, multipart/file upload, arbitrary schema references, naming inference, automatic backend registration or `make:dto` command. Those features are not silently approximated.

## Check contract changes

Run the generator package's analysis and tests, then analyze the generated consuming application. The generator tests execute both generated DTOs and generated endpoint methods against the real client with an injected transport. They verify wire keys, query/path encoding, authentication opt-out, JSON bodies, empty responses and invalid data.

```bash
cd packages/laravel_codegen
dart pub get --enforce-lockfile
dart analyze
dart test
```

An application-specific schema still needs API integration tests. A compiler can verify a method's type, but it cannot prove that a deployed server returns the JSON envelope you declared.
