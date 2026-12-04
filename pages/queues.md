# Queues & jobs

Queues move bounded, explicitly registered work out of HTTP requests. SQL and Redis backends use leases and stable identifiers to support at-least-once processing.

## Choose a backend

```dotenv
QUEUE_CONNECTION=auto
QUEUE_NAME=default
```

`auto` uses SQL when a database is configured. `database` selects SQL explicitly. `redis` uses a dedicated Redis client configured with `QUEUE_REDIS_*` variables, separate from cache configuration.

Register `CreateQueueJobs` for SQL and use `QueueServiceProvider` for lifecycle. The starter's migration list includes the queue table.

## Dispatch a job

```dart
await queue.dispatch(Job(
  'invoice-export',
  {'invoice_id': 7},
  id: 'export:7',
));
```

Job names resolve only to handlers registered by trusted application code. Payloads are bounded JSON objects, not serialized Dart closures or shell commands. The payload limit is 60 KiB.

A stable job ID deduplicates dispatch while its record or terminal tombstone remains. Pruning removes that protection for the old ID. Choose a business-specific idempotency key and retention period.

## Register and run a handler

```dart
final worker = QueueWorker(queue, {
  'invoice-export': (context) async {
    context.ensureActive();
    final invoiceId = context.data['invoice_id'];
    // Load current data, authorize the operation, and write idempotently.
  },
});
await worker.runOnce();
```

Run the application's registered worker:

```bash
dart run bin/artisan.dart queue:work
```

`--once` processes a single polling attempt. Continuous workers belong under a process manager. `SIGINT` and `SIGTERM` stop new polling and allow the current attempt to finish or time out.

## Delivery and failures

Jobs transition between pending, leased, completed, and failed states. Lease tokens fence stale completion, failure, and checkpoint writes. An expired lease can be retried until the configured attempt limit.

A timeout invalidates the job context and stops the worker with failure. Dart future timeout cannot stop underlying I/O or CPU work by itself. Use bounded clients, cooperative checks, idempotent side effects, and an external hard stop deadline.

```bash
dart run bin/artisan.dart queue:failed
dart run bin/artisan.dart queue:retry FAILED_JOB_ID
dart run bin/artisan.dart queue:prune
```

Review a failure before retrying it. No exactly-once delivery, global FIFO ordering with multiple workers, extended lease heartbeat, or cross-resource transaction outbox is promised.

## Redis durability

Use a dedicated non-evicting Redis deployment with the required ACL commands, namespace restrictions, trusted TLS, persistence, and backups. Atomic Lua transitions are not rollback transactions or proof of crash durability. Exercise restart and restoration in the real deployment.
