# Task scheduling

The scheduler dispatches jobs at explicit UTC whole-minute intervals. An external timer invokes the application once per minute.

## Register a schedule

```dart
final scheduler = Scheduler(queue, [
  ScheduledJob(
    'catalog-refresh',
    const Duration(minutes: 5),
    'refresh-catalog',
    const {},
  ),
]);
final dispatched = await scheduler.tick();
```

Schedules require distinct names and intervals from one minute to thirty days, in whole minutes. At most one hundred tasks can be configured.

## Run a tick

The starter exposes schedules through queue commands:

```bash
dart run bin/artisan.dart schedule:run
```

Register your actual task handlers and schedules in application code. The sample `QUEUE_DEMO_SCHEDULE=true` workflow is restricted to local/testing and is disabled by default.

Use a service timer or cron to run the native command once per minute. Set a working directory and explicit environment so the same configuration is used every time. Multiple concurrent ticks deduplicate through stable queue IDs while their records remain.

## Understand interval semantics

Intervals align with the Unix epoch in UTC. A five-minute task is eligible in the first minute of each five-minute slot. This is interval scheduling, not a calendar cron parser or an interpretation of local wall-clock time.

Missed slots are not replayed automatically. Different slots can overlap if earlier jobs are still running. Implement domain-specific catch-up and overlap rules when required.

Retain deduplication records for at least the eligible window plus clock skew and the retry window. Synchronize worker clocks. Pruning a terminal record too early can allow an old ID to be dispatched again.

## Keep scheduling out of HTTP boot

Do not run a schedule tick in every application's provider boot. A multi-worker server boots multiple application instances. Schedule maintenance as an explicit process with a clear lifecycle, logs, and failure handling.
