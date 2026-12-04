# Optional Flutter frontend

A Flutter application can consume the Dart backend through its authenticated JSON API. Flutter, Inertia/React and API-only consumers remain separate choices. Installing or running the backend does not require Flutter, and adding the optional client does not change the backend's authorization rules.

The implementation is in the framework repository's [optional packages](https://github.com/lavertia/laravel-dart-framework/tree/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35/packages) and [catalog example](https://github.com/lavertia/laravel-dart-framework/tree/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35/examples/flutter_catalog). These are independently resolved repository packages, currently `0.1.0-dev.1`, with `publish_to: none`; they are not separate published pub.dev packages.

## Package boundaries

| Component | Responsibility | Requires Flutter? |
| --- | --- | --- |
| Backend framework and starter | HTTP, identity, authorization, SQL and server services | No |
| `laravel_contracts` | Explicit, validated JSON DTOs | No |
| `laravel_client` | Typed HTTP endpoints, bearer lifecycle, bounded transports and native notification socket | No |
| `laravel_flutter` | Secure token storage, authentication Cubit and app lifecycle | Yes |
| `laravel_codegen` | Deterministic DTO/client generation from a bounded contract | No |
| `laravel_dart_cli` | Project commands, pinned new-project setup and explicit optional scaffolding | Only when running Flutter scaffolding |

Use Flutter **3.50.0** for the verified catalog setup. The example and Flutter bridge require Dart 3.13 or later and Flutter 3.47 or later. The example uses `material_ui` 1.12.0, Bloc/Cubit and Slang-generated English/Arabic translations. The [macOS guide](macos.md#optional-flutter-toolchain) covers SDK, Xcode, device and signing setup.

## Install beside an existing backend

Install CLI 0.2.0 as described in [console](console.md#global-launcher). From the trusted backend root:

```bash
laravel install:flutter --dry-run
laravel install:flutter
cd flutter_app
flutter pub get --enforce-lockfile
flutter analyze
flutter test
```

The command creates a new `flutter_app` directory. It runs `flutter create --no-pub` for Android, iOS, macOS and web, supplies the catalog source and tests, configures native permissions, and vendors the three optional runtime packages under `flutter_app/packages/`. It also embeds the verified app lockfile and adjusts only its local package paths. The global executable embeds these sources, so it does not need the framework checkout at runtime or fetch a mutable template branch.

Existing backend files are preserved. The target must be absent; parent directories must already exist and cannot be symlinks. `--dry-run` validates the planned paths without invoking Flutter or fetching dependencies. A failed SDK-template validation discards the staged client. Review the reported incompatibility instead of forcing the installer over customized files.

For a different new location:

```bash
mkdir -p clients
laravel install:flutter --directory clients/mobile_app
```

The directory basename becomes the Dart package name. Add a backend analyzer exclusion for a custom client location if needed; the installer never edits the existing backend configuration. Work in a directory you control: portable Dart filesystem checks cannot prevent a hostile local process from changing parent paths between checks and the final rename.

## Create a new project

`laravel new` creates an API backend by default. Flutter is an explicit option:

```bash
laravel new catalog_api --api
laravel new mobile_catalog --api --flutter
laravel new full_catalog --inertia --flutter
```

Choose a different destination for each command. The CLI prints the immutable starter revision compiled into it. `--inertia` enables only the starter's loopback demonstration; it does not create a production session/authentication application. Neither option runs migrations or provisions an account automatically.

In the new backend, resolve its locked Dart dependencies, configure SQLite or another supported database, run migrations, and create a local administrator through the password prompt. See [installation](installation.md) for the full sequence. The Flutter client uses those real server credentials; no default administrator password is embedded.

## Run the API and the client

Start the backend in one terminal after its database and account are configured:

```bash
dart run bin/artisan.dart serve
```

The frontend accepts `API_BASE_URL` as an **origin**, without `/api`, a query, fragment or credentials. The HTTP client supplies endpoint paths. For macOS, configure your own Xcode signing team and Keychain Sharing, then run from `flutter_app`:

```bash
flutter run -d macos \
  --dart-define=API_BASE_URL=http://127.0.0.1:8080
```

Debug builds allow explicit loopback development. Release builds need an explicit origin and should use HTTPS:

```bash
flutter build web --release \
  --dart-define=API_BASE_URL=https://api.example.com
```

Replace the example host with your API. `API_BASE_URL` is public client configuration, not a secret. Never place passwords or server secrets in ordinary app build definitions.

### Flutter web and CORS

Before starting the backend, set the existing `.env` key:

```dotenv
API_CORS_ORIGINS=http://127.0.0.1:7357
```

Restart the API, then run:

```bash
flutter run -d chrome \
  --web-hostname=127.0.0.1 \
  --web-port=7357 \
  --dart-define=API_BASE_URL=http://127.0.0.1:8080
```

The origin must match scheme, host and port exactly. `localhost` and `127.0.0.1` are different origins. CORS is off by default; native clients do not require it. Production CORS entries must use HTTPS, and the API policy does not enable wildcard origins or cookie credentials. CORS permits browser access; identity and resource authorization still run on every protected request.

Browser credentials live only in memory. Refreshing the page starts a new store and requires sign-in again. The browser HTTP transport omits cookies and rejects redirects. See [the Dart client](dart-client.md#transport-and-errors).

### Device addresses

| Target | Development address and setup |
| --- | --- |
| Chrome or macOS on the API's Mac | `http://127.0.0.1:8080` |
| Android through USB/emulator port reversal | Run `adb reverse tcp:8080 tcp:8080`, then use loopback |
| Android emulator host bridge | `http://10.0.2.2:8080` with `ALLOW_ANDROID_EMULATOR_HTTP=true` in a debug build |
| iOS simulator | Use a development endpoint compatible with the platform's network policy; no broad ATS exception is installed |
| Physical device | Use a reachable HTTPS API; device loopback does not refer to the development Mac |

For the emulator bridge:

```bash
flutter run -d YOUR_ANDROID_EMULATOR_ID \
  --dart-define=API_BASE_URL=http://10.0.2.2:8080 \
  --dart-define=ALLOW_ANDROID_EMULATOR_HTTP=true
```

Select an actual ID from `flutter devices`. The bridge flag is ignored in release builds. Generated Android debug policy limits cleartext exceptions to the documented local development hosts.

## Storage and session lifecycle

The Flutter adapter chooses OS secure storage on Android, iOS and macOS. It stores the token, expiry and issuing API origin together. Native records are namespaced by origin, and malformed or mismatched records are discarded. Apple storage uses a device-bound, unlocked accessibility policy with synchronization disabled. Linux, Windows and Fuchsia require an explicitly supplied `TokenStore`.

`LaravelAuthCubit` exposes user/expiry state and safe failure categories. It keeps passwords and bearer credentials out of Cubit state. `LaravelAuthLifecycle` rechecks expiry when the app resumes. The HTTP layer verifies restored credentials with the server and prevents a late response from an older session from becoming data for a newer account.

An offline logout can clear usable local credentials while failing to confirm server revocation. A secure-store deletion failure is different: `sessionStorageUncertain` indicates that persistent credentials may remain. Present the appropriate recovery message; do not label either condition as confirmed server and device logout.

The platform script adds Android Internet permission and disables app backup, connects the iOS Runner entitlements in all three build configurations, and adds macOS outbound networking and keychain entitlements. Signing, provisioning and real Keychain/Keystore operation still need verification on the intended devices. See [flutter_secure_storage's package documentation](https://pub.dev/packages/flutter_secure_storage) for the native requirements.

## Catalog behavior

The supplied app signs in, pages through products, creates a product, renames it, confirms deletion, and signs out. Admin users can write; members have read-only controls, with server abilities deciding the actual authorization. A product contains an ID, name, SKU, nullable category ID and optional category. No price, currency or inventory model is implied.

The composition root creates and disposes the client and Cubits through constructor injection. Widgets receive state and gateway interfaces. Authentication end discards protected navigation, including an open editor. The catalog supplies loading, empty, failure, read-only and mutation states, avoids automatic write retries, and retains the last page if a refresh fails.

English and Arabic JSON translations generate committed Dart files. Arabic uses RTL layout. Keyboard submission, field focus, translated failures and narrow layouts are tested. These checks are useful coverage, not a complete assistive-technology or physical-device audit.

Roboto and Noto Naskh Arabic are bundled with their original licenses and provenance for the sample's Latin/Arabic text. The font files are local assets; this does not provide offline API access or coverage of every possible Unicode character.

After editing translations:

```bash
dart tool/generate_translations.dart
```

The supplied helper handles a fresh build graph with committed Slang output. It temporarily removes only the three known generated files and restores their prior bytes if generation fails. Do not use the removed `--delete-conflicting-outputs` flag as a substitute.

## Verification and limits

Run `flutter analyze` and `flutter test` from the generated app. The framework's optional-client workflow verifies the pure Dart packages, Flutter bridge and CLI. The starter's `flutter-client.yml` workflow owns the real API/browser flow against its isolated backend fixture. The catalog README describes its isolated integration fixture and `flutter drive` command. The fixture writes temporary test-only credentials; do not commit its JSON file or distribute a build containing them.

A successful scaffold proves source and platform configuration generation. It does not prove Apple distribution signing, a native secure-store write, Android packaging, or a physical-device run. Complete those platform gates before distribution.

This integration supplies no refresh-token protocol, OAuth, offline database/synchronization, push service, or automatic OpenAPI import. Native notification streaming is optional and receive-only; Flutter web uses the HTTP inbox. The backend remains fully usable when all Flutter packages and examples are absent.
