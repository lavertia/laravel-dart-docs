# Contributing

Contribute changes with explicit scope, runnable evidence, and documentation that matches the actual Dart API.

## Read the repository instructions

Start with `AGENTS.md`, `pubspec.yaml`, the relevant changelog, and the implementation/tests. Keep reusable framework code in the framework and application domain code in the starter.

Preserve AOT compatibility and explicit registration. Do not add `dart:mirrors`, global current-user state, unsafe identifier interpolation, silently unbounded I/O, or unsupported parity claims.

## Develop with sibling repositories

```bash
mkdir -p ~/Developer/laravel-dart-work
cd ~/Developer/laravel-dart-work
git clone https://github.com/lavertia/laravel-dart-framework.git framework
git clone https://github.com/lavertia/laravel-dart.git starter
git clone https://github.com/lavertia/laravel-dart-docs.git docs
```

For local starter development, a temporary untracked `pubspec_overrides.yaml` can point to `../framework`. Do not commit that local override or release an application whose dependency pin differs from the tested framework revision.

## Verify a code change

Run dependency resolution, formatting, analysis, affected regression tests, and native asset-aware builds. Database behavior changes require the supported drivers; shared integration databases run serially. Runtime changes need signal/failure/drain checks. Inertia changes need browser behavior, not only an asset build.

Tests should protect a real invariant or user-visible behavior. Keep fixes focused. Report the exact checks and any limitation that prevents a required gate from running.

## Update documentation

Pages live under `pages/`; navigation is in `site.config.mjs`. Keep code samples compatible with the public imports. Mark illustrative application types/functions clearly. Add an executable example when it materially protects an API contract.

```bash
npm ci
npm run check
npm test
npm run build
DOCS_BASE_PATH=/dart/docs/ npm run build
```

The site supports root, GitHub project, and future `/dart/docs/` mounts. Build paths do not change domain ownership or deployment permissions.

## Write a useful change description

Explain the problem, the resulting behavior, the compatibility impact, and the evidence. Link relevant tests or CI runs. Separate known limitations from fixed defects.

Never call an internal review an independent audit, a smoke benchmark a capacity result, or a deferred feature implemented. The project remains experimental until its maintainers deliberately change that status with supporting evidence.

## Documentation license

This repository's original prose, site code, and samples use the MIT license in the repository. Referenced upstream projects retain their own licenses and trademarks. The guides are organized for familiarity but are not a copy of Laravel's documentation or an official Laravel publication.
