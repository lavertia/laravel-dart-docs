# Laravel Dart documentation

Original, community-maintained documentation for the independent Laravel-inspired Dart framework and application starter. Target release: **0.15.0-dev.1**, experimental.

This repository contains 46 guides, a static documentation website, an end-to-end macOS command guide, 15 reusable AI prompts, and executable Dart API samples. It is not affiliated with the Laravel organization and does not claim full Laravel feature parity.

The framework source pin is [`ba0c70f41d3f1ba7a4b01ad888f051d36a402a35`](https://github.com/lavertia/laravel-dart-framework/commit/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35). The [release verification record](pages/testing.md#recorded-phase-7-verification) separates the tested runtime/starter pair from the subsequent CLI template pin and documentation changes.

## Read the guides

- [Introduction](pages/introduction.md)
- [Install on macOS: Intel and Apple silicon](pages/macos.md)
- [Full command cookbook](pages/commands.md)
- [AI prompt library](pages/prompts.md)
- [Inertia and React](pages/inertia.md)
- [Forms and validation](pages/forms.md)
- [Optional Flutter frontend](pages/optional-flutter.md)
- [Pure Dart API client](pages/dart-client.md)
- [Contracts and typed client generation](pages/contracts-codegen.md)
- [Workers, draining, and failure behavior](pages/runtime.md)
- [Prometheus, readiness, and logs](pages/observability.md)
- [Deployment](pages/deployment.md)
- [Feature support and deferred work](pages/support.md)

Browse the remaining chapters in `pages/`. The framework source is [lavertia/laravel-dart-framework](https://github.com/lavertia/laravel-dart-framework) and the starter is [lavertia/laravel-dart](https://github.com/lavertia/laravel-dart).

## Run locally

Requires Node 22 or later.

```bash
npm ci
npm run check
npm test
npm run dev
```

Open <http://127.0.0.1:4173>. `npm run dev` builds once and starts a loopback preview. Rebuild/restart after editing docs. `npm run preview` serves an existing `dist/` build.

The site includes a responsive sidebar, local full-text search with Command/Control-K, heading navigation, dark mode, code-copy buttons, and print styles. It uses local assets and no analytics or external fonts.

For browser verification:

```bash
npx playwright install chromium
npm run test:browser
```

This exercises a `/dart/docs/` mount, search/keyboard navigation, theme persistence, code copying, and mobile navigation/overflow. CI uploads desktop/mobile screenshots. `PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select an existing local Chromium.

## Build for a mount path

GitHub project path:

```bash
DOCS_BASE_PATH=/laravel-dart-docs/ npm run build
DOCS_BASE_PATH=/laravel-dart-docs/ npm run preview
```

Future path on an authorized host:

```bash
DOCS_BASE_PATH=/dart/docs/ npm run build
```

Upload the contents of `dist/` to the matching mount. Configuring `/dart/docs/` does **not** publish to or grant control over `laravel.com`; that website's owner must authorize and implement the integration. No `CNAME` claiming that domain is included.

## GitHub Pages

The manually triggered `pages.yml` workflow builds and uploads a Pages artifact for `/laravel-dart-docs/`. Its deploy job requires GitHub Pages to be configured with **GitHub Actions** as the source. Repository publication alone does not activate the website. The `ci.yml` workflow validates the docs independently of Pages settings.

## Verify executable examples

Check out the framework next to this repository, at the revision recorded in `framework-ref.txt`:

```text
workspace/
  framework/
  docs/
    examples/
```

Then:

```bash
cd examples
dart pub get --enforce-lockfile
dart format --output=none --set-exit-if-changed .
dart analyze
dart run bin/examples.dart
dart build cli --target=bin/examples.dart --output=build/examples
./build/examples/bundle/bin/examples
```

These samples exercise routing/JSON validation, SQLite schema/typed model queries/transactions, cache, Inertia, and a two-worker supervisor. They run against temporary/ephemeral resources. Prose fragments using application-defined classes remain illustrative; the tests do not claim every fragment is standalone.

## Contribute

Read [AGENTS.md](AGENTS.md) and [the contributing guide](pages/contributing.md). Keep original documentation aligned with tested source. Include exact verification evidence and acknowledge skipped or deferred capabilities.

Original prose, site code, and samples are MIT licensed. Referenced projects retain their own licenses and trademarks.
