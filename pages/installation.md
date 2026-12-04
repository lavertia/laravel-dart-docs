# Installation

Install the Dart SDK, clone the application starter, and configure a local database. Node.js is required only for the React frontend and the documentation site.

## Requirements

| Tool | Requirement |
| --- | --- |
| Dart | Framework and starter require Dart 3.13 or later within Dart 3 |
| Git | Clone the starter and resolve the pinned framework dependency |
| Node.js | Use a supported Node 22 or later for the documented frontend and docs tooling |
| Database | SQLite for a local start; PostgreSQL and MySQL are also supported |

The standalone `laravel` launcher requires Dart 3.10 or later, but the application still needs the newer framework SDK requirement. Check the checked-out `pubspec.yaml` before choosing an SDK. See the [official Dart installation instructions](https://dart.dev/get-dart).

## Create your project

```bash
mkdir -p ~/Developer
cd ~/Developer
git clone https://github.com/lavertia/laravel-dart.git my-dart-app
cd my-dart-app
cp .env.example .env
dart pub get
```

Edit the existing values in `.env`; duplicate keys are rejected:

```dotenv
APP_ENV=local
HOST=127.0.0.1
PORT=8080
DB_CONNECTION=sqlite
DB_SQLITE_PATH=database.sqlite
```

Run the registered migrations and inspect the result:

```bash
dart run bin/artisan.dart migrate
dart run bin/artisan.dart migrate:status
dart run bin/artisan.dart route:list
```

Migrations are explicit Dart classes. Creating a file does not register it automatically. The starter registers its migrations in `lib/database/migrations.dart`.

## Start HTTP

```bash
dart run bin/artisan.dart serve
```

In another terminal:

```bash
curl --fail http://127.0.0.1:8080/up
```

Press `Control-C` in the server terminal to begin graceful shutdown. Use the environment for host and port settings; the console does not implement Laravel PHP's `serve --port` syntax.

## Enable the React example

```bash
npm ci
npm run build
INERTIA_DEMO=true dart run bin/artisan.dart serve
```

Open `http://127.0.0.1:8080/inertia`. The bundled demo is restricted to local/testing mode and loopback binding. It demonstrates the adapter and is a starting point for an application-owned frontend. Read [Inertia](inertia.md) before enabling your own routes in another environment.

## Provision a local account

Stop the running server or open another terminal in the same project:

```bash
dart run bin/artisan.dart auth:create-user admin@example.test admin
```

Enter a password of at least 15 characters when prompted. The command is restricted to local/testing on loopback. Password input does not echo in an interactive terminal. The sample catalog requires a real identity token; its endpoints are not public.

## Install the optional short command

```bash
dart install 'laravel_dart_cli@{git: {url: https://github.com/lavertia/laravel-dart-framework.git, path: packages/laravel_cli, ref: ba0c70f41d3f1ba7a4b01ad888f051d36a402a35}}'
laravel --cli-version
```

Follow the installer's PATH guidance. If PHP Laravel or Herd already provides `laravel`, inspect `which -a laravel` and keep using `dart run bin/artisan.dart` until you deliberately resolve the name collision. Do not use `--overwrite` as a routine setup step.

Normal commands search upward for `.laravel-dart`, then run the project's Artisan entrypoint. CLI 0.2.0 also implements `laravel new NAME` with a pinned starter, `install:flutter` and `generate:client`. These optional commands do not change an existing framework dependency pin. See [console](console.md) for pinned Git/local installation syntax and command boundaries.

## Optional Flutter consumer

After installing the CLI, an existing backend can receive a separate client:

```bash
laravel install:flutter --dry-run
laravel install:flutter
cd flutter_app
flutter pub get --enforce-lockfile
flutter analyze
flutter test
```

Flutter is required only for that optional client. Use the [Flutter guide](optional-flutter.md) for SDK, native permissions, exact-origin CORS, secure storage and real API setup. `laravel new NAME --flutter` creates both a new backend and client; omit the flag for an independent Dart backend. Pure Dart consumers can use [laravel_client](dart-client.md) without Flutter.
