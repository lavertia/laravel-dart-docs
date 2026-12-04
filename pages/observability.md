# Metrics & logs

HTTP observability uses bounded categories and generated request IDs. A separate loopback listener exports Prometheus metrics and readiness without adding a public application route.

## Enable management endpoints

```bash
METRICS_PORT=9090 HTTP_WORKERS=2 dart run bin/artisan.dart serve
```

From the same host/network namespace:

```bash
curl --fail http://127.0.0.1:9090/live
curl --fail http://127.0.0.1:9090/ready
curl --fail http://127.0.0.1:9090/metrics
```

| Endpoint | Behavior |
| --- | --- |
| `/live` | Management listener is alive |
| `/ready` | `200` after a bounded worker probe; `503` for stalled workers, failure, or drain |
| `/metrics` | Aggregated Prometheus text for the worker group |

The listener accepts GET/HEAD and rejects public/wildcard bind addresses. Optional `METRICS_TOKEN` requires bearer authentication on every endpoint. Use a protected environment value of at least 32 printable nonspace characters.

Loopback is host-local, not user-isolated. Protect metrics on shared machines. For remote scraping, use a trusted authenticated TLS proxy or tunnel. Container loopback belongs to the container; the supplied compose file does not publish port 9090 to the host.

## Metrics reference

| Metric | Type | Meaning |
| --- | --- | --- |
| `laravel_dart_workers` | Gauge | Configured worker count |
| `laravel_dart_workers_ready` | Gauge | Ready workers, zero while stopping |
| `laravel_dart_http_requests_total` | Counter | Completed requests |
| `laravel_dart_http_requests_active` | Gauge | Admitted handlers currently active |
| `laravel_dart_http_requests_peak` | Gauge | Sum of worker historical peaks |
| `laravel_dart_http_overloaded_total` | Counter | Rejected admission/drain requests |
| `laravel_dart_http_responses_total` | Counter | Fixed status-class labels |
| `laravel_dart_http_request_duration_seconds` | Histogram | Cumulative buckets, count, and sum |

A sum of historical peaks is not a simultaneous process peak. Status labels are fixed: aborted and 1xx–5xx. Status `0` in request events represents an aborted response, and `101` represents an upgraded WebSocket handshake.

Metrics reset with the worker group. Scrapes do not increment application request counters. A stalled worker produces `503` for readiness/metrics rather than a fabricated zero snapshot; liveness can remain `200` while the supervisor listener is alive. The management listener bounds concurrent scrapes and snapshot requests.

## Request logs

```bash
HTTP_REQUEST_LOG=true dart run bin/artisan.dart serve
```

Events contain the generated ID, categorized method, response status, elapsed microseconds, and overload flag. They omit URLs, query strings, headers, bodies, credentials, and raw stack traces.

Retrieve the request ID in application code through `request.attribute<RequestId>()`. An incoming client ID is not trusted as the framework's ID. Keep custom log callbacks fast and nonblocking.

## Operational interpretation

Monitor readiness changes, error classes, overloaded responses, active requests, and latency distributions together. CPU/memory/process measurements belong to the host/container instrumentation or benchmark harness, not these HTTP counters.

Choose alerts from the real service objectives and traffic. A successful `/live` response does not prove database or external-service health; add application-specific checks through a bounded, nonpublic mechanism when needed.
