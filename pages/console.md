# Console & generators

Artisan is the application's Dart console entrypoint. The optional `laravel` launcher delegates normal project commands to that entrypoint from the project or a nested directory. CLI 0.2.0 also supplies explicit project creation, optional Flutter scaffolding and contract generation.

## Run a command

```bash
dart run bin/artisan.dart help
dart run bin/artisan.dart about
dart run bin/artisan.dart route:list
dart run bin/artisan.dart serve
```

Commands are not interchangeable with PHP Artisan. Built-in commands reject extra arguments. Use environment configuration for server settings.

```bash
PORT=8090 HTTP_WORKERS=2 dart run bin/artisan.dart serve
```

## Generate application code

```bash
dart run bin/artisan.dart make:model Customer customers
dart run bin/artisan.dart make:migration CreateCustomers
dart run bin/artisan.dart make:controller CustomerController
dart run bin/artisan.dart make:middleware AuditRequest
dart run bin/artisan.dart make:job GenerateReport
dart run bin/artisan.dart make:listener RecordActivity
dart run bin/artisan.dart make:provider BillingServiceProvider
```

Generators validate names, create files exclusively, and refuse overwrites. Implement the generated code and register it explicitly. Migration stubs must be filled in and added to the ordered migration list before `migrate` can execute them.

## Register a custom command

```dart
final console = Console(app, commands: [
  ConsoleCommand('app:hello', 'Print a greeting.', (context) {
    if (context.arguments.isNotEmpty) return 2;
    context.write('Hello from the application.');
    return 0;
  }),
]);
```

Custom commands boot the application and shut it down in a `finally` path. Return `0` on success, `2` for usage errors, and a nonzero failure code when the operation fails. Keep console error messages free of secrets and raw exception payloads.

## Global launcher

```bash
dart install 'laravel_dart_cli@{git: {url: https://github.com/lavertia/laravel-dart-framework.git, path: packages/laravel_cli, ref: ba0c70f41d3f1ba7a4b01ad888f051d36a402a35}}'
laravel --cli-version
laravel route:list
laravel migrate
laravel serve
```

The descriptor uses the immutable documentation release pin. Its CLI creates starter `62811b47c5ba595a626059bd773e216355e2b4c5`, whose framework dependency is the verified runtime revision recorded in [testing](testing.md#recorded-phase-7-verification). The current SDK's `dart install --help` describes package descriptors; the [official install guide](https://dart.dev/tools/dart-install) also documents legacy Git flags. Check the installed SDK's syntax.

From a reviewed framework checkout, an absolute local path works without a Git template fetch:

```bash
dart install "laravel_dart_cli@{path: '$PWD/packages/laravel_cli'}"
```

Run that command from the framework root. A relative local descriptor is resolved from Dart's temporary installer package, so do not substitute a relative path.

The marker `.laravel-dart` must contain `laravel-dart-v1`. The launcher validates the marker and the project's entrypoint, then invokes Dart with an argument list rather than a shell command. It forwards the child's exit code.

The global executable is AOT-compiled, while project dispatch uses `dart run`. A deployed server should use the complete [native application bundle](deployment.md).

## Explicit optional commands

Run project creation from a user-owned parent directory with a new destination:

```bash
laravel new shop --dry-run
laravel new shop --api
laravel new mobile_shop --flutter
laravel new full_shop --inertia --flutter
```

API-only is the default; `--api` is explicit but optional. The starter revision is immutable inside the CLI release and printed by the dry run. It creates `.env` from the template without installing Dart/Node dependencies or migrating a database. Inertia enables the loopback demo only. Flutter requires its SDK only when that flag is chosen.

Within an existing trusted backend:

```bash
laravel install:flutter --dry-run
laravel install:flutter
laravel generate:client --schema contracts/catalog.json --output lib/generated --dry-run
laravel generate:client --schema contracts/catalog.json --output lib/generated
```

The Flutter target must be absent. Generated output is new or byte-identical; changed existing content is never overwritten. Schema/output parents must exist and be ordinary directories. Generation uses an explicit bounded JSON contract and does not import arbitrary OpenAPI documents. See [Flutter](optional-flutter.md) and [generation](contracts-codegen.md).

These are global CLI commands, not application Artisan commands. `dart run bin/artisan.dart install:flutter` is not an implemented substitute. `laravel --cli-help` lists launcher-owned commands; `laravel help` still delegates to the backend.

## Available service commands

Database commands appear when database configuration is available. Queue commands depend on a configured queue. `help` and `route:list` are the authoritative view for the current application configuration. The [command cookbook](commands.md) groups day-to-day operations and destructive maintenance separately.
