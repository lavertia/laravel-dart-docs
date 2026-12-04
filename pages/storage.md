# File storage

Storage disks expose bounded private object operations through logical keys. The framework includes local storage and path-style S3-compatible storage.

## Configure a disk

```dart
final manager = StorageManager({
  'private': LocalDisk('/srv/app/private'),
});
final disk = manager.disk();
```

Register `StorageServiceProvider(manager)` in the application. The starter uses `STORAGE_DRIVER=local`, `STORAGE_PRIVATE_PATH`, and `STORAGE_MAX_BYTES`.

```dart
await disk.put('reports/report-7.json', utf8.encode('{"ok":true}'));
final bytes = await disk.get('reports/report-7.json');
final exists = await disk.exists('reports/report-7.json');
await disk.delete('reports/report-7.json');
```

Import `dart:convert` and `package:laravel_dart_framework/storage.dart`. A missing read returns `null`.

## Keys and ownership

Keys are relative logical paths with bounded ASCII components. The validator rejects traversal, absolute paths, hidden components, encoded separators, Windows device names, and existing symlinks.

Derive a key from an authorized resource. Do not accept an arbitrary client-provided disk name or expose raw filesystem paths. Tenant authorization must happen before storage access.

The root directory and its ancestors must be owned and controlled by the service/deployment. Keep it outside web document roots and use restrictive permissions. Symlink checks are not a sandbox against another process that can mutate the filesystem concurrently.

## Local writes

Local writes use a same-parent temporary location, flush file data, and rename to replace the object. Atomic replacement is tested on local POSIX filesystems. Last writer wins.

The default object limit is 8 MiB, configurable up to 64 MiB. There is no streaming or multipart API. Atomic replacement does not guarantee directory-fsync crash durability, network-filesystem semantics, or cross-file transactions.

## S3-compatible storage

```dotenv
STORAGE_DRIVER=s3
S3_ENDPOINT=https://s3.example.com
S3_BUCKET=private-bucket
S3_REGION=us-east-1
```

Supply access/secret credentials and optional session token/CA through protected environment configuration. The bucket must already exist and be private. The client uses the AWS signing library, verified TLS, no redirects, bounded bytes, concurrency limits, and operation deadlines.

Supported operations are signed `PUT`, `GET`, `HEAD`, and `DELETE`. Deletion checks existence first and is not an atomic check-and-delete operation. A forbidden response is an error, not a missing object.

Presigned browser downloads remain deferred after an integration failure. There is no `temporaryUrl` API, public ACL management, multipart streaming, automatic credential-refresh daemon, or automatic encryption/backup policy.

## Verify configuration

```bash
dart run bin/artisan.dart storage:probe
```

The probe creates, reads, and deletes a temporary private object. It validates that path's behavior, not every operational permission or durability guarantee.
