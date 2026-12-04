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
dart install 'laravel_dart_cli@{git: {url: https://github.com/lavertia/laravel-dart-framework.git, path: packages/laravel_cli, ref: ba0c70f41d3f1ba7a4b01ad888f051d36a402a35}}'
laravel --cli-version
```

A missing `laravel` from the first command is normal before installation. Follow Dart's PATH instructions and reopen Terminal if needed. Herd and the PHP installer may already use the name; use `dart run bin/artisan.dart` until you deliberately select the intended executable.

The descriptor pins the documented release revision. Change it only when deliberately upgrading to another reviewed commit; the [verification record](testing.md#recorded-phase-7-verification) identifies the tested framework/starter pair. The current `dart install --help` documents descriptors; legacy Git flags may also be supported by your SDK. For a checked-out framework, run `dart install "laravel_dart_cli@{path: '$PWD/packages/laravel_cli'}"` from its root; the local path must be absolute.

```bash
laravel help
laravel route:list
laravel migrate
laravel serve
```

Run these project commands only inside a trusted application containing `.laravel-dart`. The launcher executes that project's Dart code.

## Optional Flutter toolchain

Skip this section for an API-only or Inertia application. The optional catalog's verified toolchain is Flutter **3.50.0**; its minimum is Flutter 3.47 / Dart 3.13. Flutter provides its own Dart SDK, so inspect `which -a dart` again after changing PATH.

Use the [official SDK archive](https://docs.flutter.dev/install/archive) for your Mac's architecture and the [manual installation guide](https://docs.flutter.dev/install/manual), or clone the [3.50.0 release tag](https://github.com/flutter/flutter/releases/tag/3.50.0) into a new SDK directory:

```bash
cd ~/Developer
git clone --depth 1 --branch 3.50.0 \
  https://github.com/flutter/flutter.git flutter-3.50.0
export PATH="$HOME/Developer/flutter-3.50.0/bin:$PATH"
flutter --version
dart --version
flutter doctor -v
flutter devices
```

Keep the SDK directory separate from your application. Add its PATH line once to your shell profile if you want it in future terminals. Do not clone over an existing SDK or run an automatic upgrade when reproducing a tested release. Intel developers should check the archive's x64 support for the chosen release; Flutter's manual guide announces the planned retirement of Intel Mac support.

For macOS/iOS builds, install full Xcode first. If it is installed at the normal location, select it and complete its first-launch setup:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -runFirstLaunch
sudo xcodebuild -license
```

Review the license interactively. These steps follow [Flutter's macOS setup guide](https://docs.flutter.dev/platform-integration/macos/setup); a Command Line Tools-only installation is not the complete Xcode toolchain. If native plugin setup needs CocoaPods, [Homebrew supplies it](https://formulae.brew.sh/formula/cocoapods):

```bash
brew install cocoapods
pod --version
flutter doctor -v
```

A browser-only run needs Chrome and the Flutter SDK; it does not require Apple signing. Native Apple runs require your own signing team, app identifier and Keychain Sharing setup. The scaffold creates the entitlement files but cannot choose your provisioning identity.

## Add and run the Flutter catalog

From the existing backend:

```bash
cd ~/Developer/my-dart-app
laravel install:flutter --dry-run
laravel install:flutter
cd flutter_app
flutter pub get --enforce-lockfile
flutter analyze
flutter test
```

The command creates a new client and leaves the backend's files intact. The default `flutter_app` has its own package dependencies and vendored optional packages. For a new project instead, use `laravel new mobile_shop --api --flutter` from a parent directory, then configure that new backend as above.

For browser development, change the existing backend `.env` value to:

```dotenv
API_CORS_ORIGINS=http://127.0.0.1:7357
```

Start the API in terminal one:

```bash
cd ~/Developer/my-dart-app
dart run bin/artisan.dart serve
```

Start Flutter in terminal two:

```bash
cd ~/Developer/my-dart-app/flutter_app
flutter run -d chrome \
  --web-hostname=127.0.0.1 \
  --web-port=7357 \
  --dart-define=API_BASE_URL=http://127.0.0.1:8080
```

Sign in with your locally provisioned administrator. Create, rename and delete a disposable product; test a member account to verify read-only UI and server denial of writes. A browser refresh requires sign-in again because browser credentials are memory-only. Use `Control-C` in each terminal to stop its process.

For macOS, open the generated workspace and configure signing in Xcode:

```bash
open macos/Runner.xcworkspace
flutter run -d macos \
  --dart-define=API_BASE_URL=http://127.0.0.1:8080
```

Run these from `flutter_app`. Device addresses, native entitlement requirements and the isolated real-backend test flow are in [Flutter](optional-flutter.md). The catalog uses Material UI, Bloc/Cubit and Slang English/Arabic translations. Regenerate translations after editing their JSON files:

```bash
dart tool/generate_translations.dart
```

For a release web artifact, supply your actual HTTPS API origin and configure its exact deployed frontend CORS origin:

```bash
flutter build web --release \
  --dart-define=API_BASE_URL=https://api.example.com
```

Replace `api.example.com`. Do not put credentials in build arguments. A successful web build is not proof of a signed native application or physical-device secure-storage operation.

## Check the application

Return to the backend root after working inside the optional Flutter package:

```bash
cd ~/Developer/my-dart-app
dart format --output=none --set-exit-if-changed lib bin test tool
dart analyze
dart test --concurrency=1
npm ci
npm run build
npx playwright install chromium
npm run test:e2e
```

Use `dart format lib bin test tool` first if formatting needs to be applied. External integration tests need their own configured fixtures; inspect skipped tests. These commands do not automatically create production-like PostgreSQL/MySQL/Redis/SMTP/S3 services.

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
