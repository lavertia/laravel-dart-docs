# Benchmarks

The benchmark lab measures small HTTP/JSON and CPU tasks with reproducible inputs. It is a diagnostic tool, not evidence that one language or framework is universally faster.

## What is compared

| Variant | Server model |
| --- | --- |
| Dart | Native AOT framework with one or two HTTP isolates |
| Go | `net/http`, `GOMAXPROCS=2` |
| Rust | Axum/Tokio with two runtime threads |
| PHP | Development HTTP server with two configured fork workers plus master |

The PHP reference does not load Laravel, PHP-FPM, Octane, or RoadRunner. Do not label the result a Laravel-versus-Dart production comparison.

Each implementation returns the same decoded `/json` object and counts primes through 20,000 for `/cpu`. The harness verifies outputs before timing. All variants use the same client and run sequentially.

## Reproduce on a Mac

From the framework checkout, after installing the required tools:

```bash
brew install dart go rust php python
dart pub get --enforce-lockfile
dart build cli --target=bin/benchmark_server.dart --output=build/benchmark-server
dart compile exe tool/benchmark.dart -o build/benchmark-client
go build -o build/benchmark-go benchmarks/go/main.go
cargo build --release --locked --manifest-path benchmarks/rust/Cargo.toml
python3 benchmarks/run.py --requests 5000 --concurrency 8,32 --repeats 3
```

For a short verification workload:

```bash
python3 benchmarks/run.py --requests 300 --concurrency 8 --repeats 1
```

The output directory is `benchmarks/results/`. Preserve its raw JSON and server logs alongside the Git revision, toolchain versions, and machine details. `--output` changes the report destination and `--port` changes the loopback port.

## Understand the columns

The harness records 50 warmups per cell, request counts, concurrency, repetitions, successful throughput, p50/p95/p99 latency, and errors. Any nonzero error count fails the run.

Linux server process groups provide sampled CPU and RSS; those fields are `null` on macOS. The Dart load generator's RSS is separately identified. Do not relabel client memory as server memory.

CPU percentages use one core as 100%; a multithreaded process can exceed 100%. Summed RSS can count shared pages multiple times. Sampling can miss short peaks. The resource window and timed request window are different.

## Measurement boundaries

Client and servers share a host. Closed-loop, fixed-count traffic can conceal queuing under open-loop overload. Keep-alive behavior, thread/process models, and middleware differ. A shared CI runner adds noise.

The lab excludes database work, authentication hashing, queues, TLS termination, real payload distributions, external calls, and long-duration stability. Repeat with the actual application and proxy before sizing a deployment.

Compare medians and dispersion across repeated runs. Report failures and environment details, not only the fastest number. The latest framework benchmark artifacts and `docs/benchmarks.md` contain the recorded evidence; this documentation avoids freezing a transient benchmark into a product guarantee.

## Recorded Phase 6 smoke

A clean framework revision `291a36d95c4fecb562a2448ea42190340d3779bc` produced [CI run 47307797189](https://github.com/lavertia/laravel-dart-framework/actions/runs/47307797189). Its 40 cells cover five variants, two routes, concurrency 8 and 32, and two repetitions. Each cell uses 50 warmups and 1,000 measured requests; all cells reported zero errors.

| Variant | Median JSON requests/s | Median CPU-task requests/s |
| --- | ---: | ---: |
| Dart, one isolate | 8,677.1 | 1,138.5 |
| Dart, two isolates | 9,657.0 | 1,971.6 |
| Go, two processors | 10,874.7 | 2,298.0 |
| Rust, two runtime threads | 12,349.2 | 2,702.3 |
| PHP development server | 4,682.3 | 497.5 |

These medians combine the four measured cells per route/variant. The runner had four logical CPUs; toolchains were Dart 3.14.2, Go 1.27.4, Rust 1.100.1, and PHP 8.5.4. Inspect the [raw report archived in the release](https://github.com/lavertia/laravel-dart-framework/blob/ba0c70f41d3f1ba7a4b01ad888f051d36a402a35/docs/benchmark-results/phase6-ci.json) for individual samples and metadata. Its measured source remains `291a36d95c4fecb562a2448ea42190340d3779bc`; this is not a new measurement of the documentation's release pin. This short shared-runner result supports the microbenchmark comparison only; it is not a Laravel production benchmark or a capacity guarantee for a later commit.
