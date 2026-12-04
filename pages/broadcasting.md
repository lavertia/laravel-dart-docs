# WebSocket broadcasting

`BroadcastHub` provides a small receive-only WebSocket channel with explicit origin and authorization checks. Connections and broadcasts are local to an application isolate.

## Create a hub

```dart
final hub = BroadcastHub(
  'https://app.example.com',
  maxClients: 128,
  lifetime: const Duration(minutes: 15),
);
```

The configured origin must be a trusted application origin. Explicit loopback development is available through the local option. Register the hub's service provider so shutdown closes active sockets.

## Authorize subscriptions

A join needs both an exact browser origin match and an application-supplied authorization callback. The callback runs before joining and again for publication to that peer.

Capture the credential and stable account identifier needed to reauthenticate; avoid retaining the entire request. A role change, logout, or disabled account should cause the next authorization check to fail.

The starter exposes `/api/broadcast/notifications` through a browser session guard. Its authorization callback rechecks the session and account. There is no public publish endpoint.

## Bounded behavior

The native socket has a 16 KiB inbound payload limit, compression is disabled, and clients cannot send application messages. Sending data to this receive-only protocol closes the connection. The hub applies client count limits, a maximum lifetime, ping behavior, publication limits, and slow-client eviction.

WebSocket connections consume resources after the HTTP upgrade. Configure reverse-proxy limits and timeouts for the actual traffic and account for them in graceful shutdown.

## Multi-worker applications

A publish in one isolate only reaches peers in that isolate. Starting four HTTP workers does not create a shared broadcast bus. If the application needs deployment-wide fan-out, add and verify a broker-backed design before relying on it.

The implementation is not a Pusher, Laravel Echo, or Reverb protocol adapter. It does not provide replay, presence, client subscription negotiation, distributed fan-out, or a full realtime authorization service.
