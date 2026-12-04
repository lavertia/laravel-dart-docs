# macOS setup

Set up a reproducible local Dart application on either an Intel Mac or Apple silicon. SQLite is the shortest path to a persistent application without Docker or a database server.

## Check your machine and tools

```bash
uname -m
sw_vers
xcode-select -p
command -v brew
```

`arm64` identifies a native Apple silicon shell; `x86_64` identifies Intel or a translated shell. Use native architecture tooling for your machine when possible. If command-line developer tools are missing, run `xcode-select --install` and complete the macOS installer.

Install Homebrew from its [official installation page](https://brew.sh) if it is not already present. Review the installer's prompts and follow its shell setup instructions.

Typical Homebrew locations are `/opt/homebrew` on Apple silicon and `/usr/local` on Intel. For the current terminal, use the matching command:

```bash
# Apple silicon, if Homebrew is installed here:
eval "$(/opt/homebrew/bin/brew shellenv)"
```

```bash
# Intel, if Homebrew is installed here:
eval "$(/usr/local/bin/brew shellenv)"
```

Add the matching command once to your shell profile only if the installer has not already done so. Do not run both indiscriminately.

## Install the SDK and frontend tools

The [official Dart Homebrew instructions](https://dart.dev/get-dart) use the Dart tap:

```bash
brew tap dart-lang/dart
brew trust dart-lang/dart
brew install dart node git
```

If your existing Homebrew version does not recognize `trust`, update Homebrew and consult the current official instructions. The framework needs Dart 3.13 or later within Dart 3. Node 22 or later is the supported documentation tooling baseline.

```bash
which -a dart
which -a node
dart --version
node --version
npm --version
git --version
```

A Flutter SDK may supply a different Dart first on PATH. Choose a compatible Dart intentionally. The project does not require Flutter or PHP to run its Dart backend.

## Clone a new application

Choose a new directory name that does not already contain a project:

```bash
mkdir -p ~/Developer
cd ~/Developer
git clone https://github.com/lavertia/laravel-dart.git my-dart-app
cd my-dart-app
cp .env.example .env
dart pub get --enforce-lockfile
```

Record the exact starter commit for reproducibility:

```bash
git rev-parse HEAD
```

The framework revision is pinned in `pubspec.yaml`. Keep the application lockfiles in version control.

## Configure local SQLite

Open `.env` in your editor and change the existing values:

```dotenv
APP_ENV=local
HOST=127.0.0.1
PORT=8080
DB_CONNECTION=sqlite
DB_SQLITE_PATH=database.sqlite
HTTP_WORKERS=1
```

Do not append duplicate keys, and do not replace the entire file when it already contains configuration you need.

```bash
dart run bin/artisan.dart migrate
dart run bin/artisan.dart migrate:status
dart run bin/artisan.dart auth:create-user admin@example.test admin
```

Enter a password of at least 15 characters at the protected prompt. This creates a verified local administrator for the shared sample catalog. The application is not a multi-tenant business system by default.

## Start the API

Terminal one:

```bash
cd ~/Developer/my-dart-app
dart run bin/artisan.dart serve
```

Terminal two:

```bash
curl --fail http://127.0.0.1:8080/up
open http://127.0.0.1:8080/up
```

Press `Control-C` in terminal one to stop gracefully. If the port is occupied, choose another through the environment:

```bash
PORT=8090 dart run bin/artisan.dart serve
```

## Start Inertia and React

With the server stopped:

```bash
npm ci
npm run build
INERTIA_DEMO=true dart run bin/artisan.dart serve
```

Then open the example in another terminal:

```bash
open http://127.0.0.1:8080/inertia
```

The example includes navigation, deferred and partial props, and a JSON form. It validates without storing submitted records. For frontend editing, run `npm run dev` in another terminal and restart Dart after rebuilds. See [Inertia](inertia.md).

## Install the short laravel command

```bash
which -a laravel
dart install https://github.com/lavertia/laravel-dart-framework.git \
  --git-path packages/laravel_cli
laravel --cli-version
```

A missing `laravel` from the first command is normal before installation. Follow Dart's PATH instructions and reopen Terminal if needed. Herd and the PHP installer may already use the name; use `dart run bin/artisan.dart` until you deliberately select the intended executable.

For a pinned installation, choose a reviewed framework commit and pass it as `--git-ref`. Do not paste a placeholder SHA unchanged.

```bash
laravel help
laravel route:list
laravel migrate
laravel serve
```

Run commands only inside a trusted application containing `.laravel-dart`. The launcher executes that project's Dart code.

## Check the application

```bash
dart format --output=none --set-exit-if-changed .
dart analyze
dart test --concurrency=1
npm ci
npm run build
npx playwright install chromium
npm run test:e2e
```

Use `dart format .` first if formatting needs to be applied. External integration tests need their own configured fixtures; inspect skipped tests. These commands do not automatically create production-like PostgreSQL/MySQL/Redis/SMTP/S3 services.

## Build a native Mac executable

```bash
dart build cli --target=bin/artisan.dart --output=build/artisan
./build/artisan/bundle/bin/artisan about
./build/artisan/bundle/bin/artisan migrate:status
HTTP_WORKERS=2 METRICS_PORT=9090 ./build/artisan/bundle/bin/artisan serve
```

Keep the whole `build/artisan/bundle` directory. The bundle is specific to the operating system and CPU architecture used to build it. Build a Linux deployment in its Linux container or CI environment.

In another terminal:

```bash
curl --fail http://127.0.0.1:9090/ready
curl --fail http://127.0.0.1:9090/metrics
```

The default local metrics example has no token; set one when needed on a shared machine and supply it through a protected configuration method.

## Work on the framework and docs

Use sibling checkouts:

```bash
cd ~/Developer
git clone https://github.com/lavertia/laravel-dart-framework.git framework
git clone https://github.com/lavertia/laravel-dart-docs.git docs
cd docs
npm ci
npm run check
npm test
npm run dev
```

Open `http://127.0.0.1:4173`. The [command cookbook](commands.md) includes runtime probes, generators, queues, native tests, and benchmarks. The [prompt library](prompts.md) supplies complete requests for your coding assistant.
