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
dart format --output=none --set-exit-if-changed .
dart analyze
dart test --concurrency=1
npm ci
npm run build
```

Run browser tests and configured integration services as described in [testing](testing.md). Build and exercise the native bundle on the target operating system and CPU architecture.

## Upgrade migrations

Append new migrations in order. Never edit a migration that has been applied to a shared database. `migrate:status` is useful before deployment, but may initialize the migration ledger.

Back up the database and rehearse restoration before applying a schema change. Do not use a destructive rollback as a generic release rollback. Design schema changes to tolerate both application revisions during a rollout where possible.

## Version 0.14 scope

This documentation release covers the Phase 6 runtime work, expanded Inertia adapter, deployment guidance, and verification tooling. It does not turn experimental APIs into a compatibility guarantee.

Read the current `CHANGELOG.md` in both code repositories for exact changes and their test evidence. The [feature matrix](support.md) lists deferred features instead of silently treating them as available.

## Roll back code deliberately

Keep the previous complete native bundle, its matching frontend assets, and configuration snapshot. Redeploy the prior artifact only when it remains compatible with the database schema and queued payload versions. Reverting a Git commit does not undo external side effects, migrations, or messages already delivered.
