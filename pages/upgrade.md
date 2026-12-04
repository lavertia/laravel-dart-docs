# Release & upgrade guide

The starter pins its framework dependency to a Git commit. Upgrade that pin deliberately, then verify the application and its native artifacts.

## Record the current state

```bash
git status --short
git rev-parse HEAD
dart --version
node --version
npm --version
```

Commit or safely retain application work before changing dependencies. Record the starter SHA, framework SHA from `pubspec.yaml`, and lockfiles alongside a release artifact.

## Upgrade the starter or framework

Review the relevant changelogs and compare the old and new Git commits. Update the framework `ref` in `pubspec.yaml` to a reviewed commit. Resolve dependencies, inspect the lockfile diff, and run the project's checks:

```bash
dart pub get
dart format --output=none --set-exit-if-changed lib bin test tool
dart analyze
dart test --concurrency=1
npm ci
npm run build
```

Run browser tests and configured integration services as described in [testing](testing.md). Build and exercise the native bundle on the target operating system and CPU architecture.

## Upgrade migrations

Append new migrations in order. Never edit a migration that has been applied to a shared database. `migrate:status` is useful before deployment, but may initialize the migration ledger.

Back up the database and rehearse restoration before applying a schema change. Do not use a destructive rollback as a generic release rollback. Design schema changes to tolerate both application revisions during a rollout where possible.

## Version 0.15 scope

This release adds optional Flutter/client/contracts/codegen packages, exact-origin API CORS, native bearer notification streaming and CLI 0.2.0. The Phase 6 runtime, Inertia and deployment features remain available independently. These experimental APIs do not carry a Laravel PHP compatibility guarantee.

Existing backends do not need Flutter or a client migration to continue running. CORS and the bearer broadcast route are disabled until explicitly configured. Keep client package revisions and lockfiles aligned with the API version actually deployed. A CLI update never modifies an existing vendored Flutter client: create a separate scaffold, compare the changes, and integrate them deliberately. Code generation similarly refuses to overwrite changed output.

CLI `new` uses the immutable starter commit compiled into that CLI release. Updating the installed launcher does not change an existing application framework pin. Verify `laravel --cli-version` and inspect `laravel new NAME --dry-run` before selecting a new-project template.

Read the current `CHANGELOG.md` in both code repositories for exact changes and their test evidence. The [feature matrix](support.md) lists deferred features instead of silently treating them as available.

## Align a release's source references

Record the application commit and its resolved framework commit, the installed CLI version and embedded starter revision, and the client package source revisions. A CLI template may intentionally point to an earlier verified starter; these references need to be compatible and explicit, not numerically identical.

Documentation maintainers also update `framework-ref.txt`, the executable examples' lockfile and immutable source links together. Re-run the examples against that exact framework checkout. Record the real API/browser workflow result for the selected starter and framework pair; an earlier successful package or backend run is not evidence for a later pair.

## Roll back code deliberately

Keep the previous complete native bundle, its matching frontend assets, and configuration snapshot. Redeploy the prior artifact only when it remains compatible with the database schema and queued payload versions. Reverting a Git commit does not undo external side effects, migrations, or messages already delivered.
