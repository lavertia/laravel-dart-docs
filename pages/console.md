# Console & generators

Artisan is the application's Dart console entrypoint. The optional `laravel` launcher delegates to that entrypoint from the project or a nested directory.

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
dart install https://github.com/lavertia/laravel-dart-framework.git \
  --git-path packages/laravel_cli
laravel --cli-version
laravel route:list
laravel migrate
laravel serve
```

For a reproducible installation, add `--git-ref` with a reviewed framework commit SHA. See the [official Dart install command](https://dart.dev/tools/dart-install).

The marker `.laravel-dart` must contain `laravel-dart-v1`. The launcher validates the marker and the project's entrypoint, then invokes Dart with an argument list rather than a shell command. It forwards the child's exit code.

The global executable is AOT-compiled, while project dispatch uses `dart run`. A deployed server should use the complete [native application bundle](deployment.md).

## Available service commands

Database commands appear when database configuration is available. Queue commands depend on a configured queue. `help` and `route:list` are the authoritative view for the current application configuration. The [command cookbook](commands.md) groups day-to-day operations and destructive maintenance separately.
