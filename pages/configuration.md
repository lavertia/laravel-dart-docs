# Configuration

Configuration enters the application explicitly through `Environment` and `AppConfig`. The starter supplies service-specific configuration under `lib/config`.

## Load environment values

```dart
final environment = Environment.load();
final config = AppConfig.fromEnvironment(environment);
```

Values are resolved in this order, with the last source taking precedence:

1. Optional `.env` file.
2. Process environment.
3. Explicit `overrides` passed to `Environment.load`.

```dart
final environment = Environment.load(
  path: null,
  process: const {},
  overrides: {'APP_ENV': 'testing', 'PORT': '8088'},
);
```

`path: null` disables file loading. This is useful for deterministic tests.

## Environment file syntax

The parser supports `KEY=value`, literal single- or double-quoted values, blank lines, and whole-line comments. It rejects malformed lines and duplicate keys without printing their values. It does not perform interpolation, shell execution, escape decoding, inline-comment parsing, or multiline value processing.

```dotenv
APP_NAME="Inventory service"
APP_ENV=local
HOST=127.0.0.1
PORT=8080
MAX_JSON_BODY_BYTES=1048576
```

Change existing entries rather than appending another definition. Keep `.env` outside version control. `.env.example` documents names and nonsecret defaults.

## HTTP and worker configuration

| Setting | Purpose |
| --- | --- |
| `HOST`, `PORT` | Numeric bind address and HTTP port |
| `HTTP_WORKERS` | Number of application isolates |
| `HTTP_MAX_CONCURRENT` | Admission limit for each worker |
| `HTTP_BODY_TIMEOUT_MS` | Absolute JSON body read deadline |
| `HTTP_STARTUP_TIMEOUT_MS` | Bound on supervisor startup |
| `HTTP_SHUTDOWN_TIMEOUT_MS` | Bound on draining and stopping |
| `HTTP_REQUEST_LOG` | Sanitized request-event output |
| `METRICS_PORT` | Optional separate loopback management listener |
| `METRICS_TOKEN` | Optional bearer token for management access |
| `TRUSTED_PROXIES` | Optional comma-separated exact immediate proxy IP addresses |

See [workers](runtime.md) for resource sizing and [metrics](observability.md) for endpoint behavior. `APP_ENV` is configuration, not permission to trust an incoming request.

## Service configuration

Database, cache, queue, storage, identity, and mail settings are described in their respective guides. Service choices are explicit:

```dotenv
DB_CONNECTION=sqlite
CACHE_STORE=memory
QUEUE_CONNECTION=auto
STORAGE_DRIVER=local
MAIL_MAILER=disabled
```

`QUEUE_CONNECTION=auto` chooses SQL when a database is configured and disables queue commands otherwise. Memory cache is isolate-local. A production service should choose and size its stores intentionally.

## Test configuration safely

Supply process values only for the command that needs them:

```bash
HTTP_WORKERS=2 HTTP_REQUEST_LOG=true dart run bin/artisan.dart serve
```

Do not pass passwords or tokens as shell arguments in operational scripts. Use environment secret injection or protected files as appropriate. Do not source `.env` into a shell: its grammar is deliberately independent of shell syntax.
