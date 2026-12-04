# Events & workflows

Events make explicit in-process or queued fan-out possible. Workflows arrange a small versioned sequence of idempotent steps with persisted checkpoints.

## Local events

```dart
final events = EventBus({
  'order-created': [
    (payload) async {
      // Perform bounded local application work.
    },
  ],
});
await events.emit('order-created', {'order_id': 7});
```

Listeners execute in registration order and failures propagate. Each receives bounded decoded data. A local event bus is not durable or shared between isolates.

## Queued events

```dart
final events = QueuedEventBus(queue, {
  'order-created': ['send-order-email', 'build-order-report'],
});
await events.emit('order-created', {'order_id': 7}, eventId: 'order7created');
```

The event ID and listener name produce stable dispatch IDs. Fan-out is not atomic across all listeners. If one dispatch fails, retry with the same event ID while deduplication records are retained.

Keep event payloads free of reusable credentials. Handlers should load current records and recheck relevant authorization or business state before a sensitive effect.

## Define a workflow

```dart
final report = Workflow('build-report', [
  WorkflowStep('collect', (context, input, key) async {
    context.ensureActive();
    // Save the collected result using key as the idempotency key.
  }),
  WorkflowStep('publish', (context, input, key) async {
    context.ensureActive();
    // Publish the already-collected result idempotently.
  }),
], version: 1);

await queue.dispatch(report.job({'report_id': 7}, id: 'report:7'));
```

Register `report.name: report.handle` in the worker handler map. After each successful step, the workflow checkpoints the next index through the lease-fenced context.

## Design for retries

A crash after an external effect but before its checkpoint can repeat the step. Use the provided stable idempotency key to make repetition safe. A checkpoint does not make an external side effect exactly once.

Preserve workflow definitions for versions that still have pending jobs. Changing the sequence without a compatible version plan can make a stored checkpoint mean something different.

The workflow engine is sequential and bounded. It does not provide an arbitrary DAG, compensation engine, distributed transaction, per-step scheduling, or automatic business rollback.
