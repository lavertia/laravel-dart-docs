# Cache & Redis

Cache is an explicit store for bounded, expiring application data. The default memory store is local to one isolate; Redis provides shared storage when configured.

## Use the repository

```dart
import 'package:laravel_dart_framework/cache.dart';

final cache = CacheRepository(MemoryCacheStore());
await cache.put('catalog:count', 42, const Duration(minutes: 5));
final count = await cache.get('catalog:count');
await cache.forget('catalog:count');
```

Values are JSON-encodable, nonnull data. Keys use a bounded safe format; UTF-8 values are capped at 256 KiB. TTLs range from 1 millisecond to 30 days.

## Remember a computed value

```dart
final page = await cache.remember(
  'catalog:page:1',
  const Duration(minutes: 5),
  loadPublicCatalog,
);
```

Concurrent loaders coalesce only within the same repository instance. This is not a distributed lock. A concurrent invalidate/load can repopulate an old value; choose a domain-specific invalidation or versioning strategy.

Do not cache authorization decisions, passwords, raw tokens, or session credentials. Authenticate and authorize a request before serving private data, regardless of cache state.

## Configure Redis

```dotenv
CACHE_STORE=redis
REDIS_HOST=redis.internal.example
REDIS_PORT=6379
REDIS_TLS=true
REDIS_NAMESPACE=inventory
```

Supply `REDIS_PASSWORD`, optional ACL `REDIS_USERNAME`, and `REDIS_SSL_CA` through protected configuration. Certificate validation remains enabled. Plaintext loopback is an explicit development option only.

The client uses a serialized connection with bounded pending work and deadlines. It is not a connection pool, Redis Cluster client, pub/sub implementation, or automatic failover system. Ambiguous writes are not silently replayed.

## Lifecycle and probe

`CacheServiceProvider` registers the store and repository and closes the store at application shutdown. One provider instance belongs to each application worker.

```bash
dart run bin/artisan.dart cache:probe
```

The probe creates and deletes a unique short-lived test key. It does not flush the cache. Backend failures surface as failures rather than silently becoming cache misses.

## Memory and durability

The memory cache uses bounded LRU eviction and lazy expiry. Its byte accounting is payload/key size, not total VM heap. Multi-worker servers have separate memory caches.

A Redis cache with eviction is not a durable job queue. Use a separately configured durable queue backend and an appropriate persistence/backup policy for jobs.
