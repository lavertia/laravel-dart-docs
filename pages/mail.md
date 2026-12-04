# Mail & notifications

Mail transports deliver bounded messages, while notification channels support a recipient-scoped database inbox and optional mail delivery.

## Configure SMTP

```dotenv
MAIL_MAILER=smtp
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_TLS=starttls
MAIL_FROM=notifications@example.com
```

Set `MAIL_USERNAME` and `MAIL_PASSWORD` through protected configuration. `MAIL_TLS=implicit` selects implicit TLS. Certificate validation remains enabled. Explicit unauthenticated plaintext loopback is a development-only choice.

```dart
await transport.send(MailMessage(
  to: 'customer@example.com',
  subject: 'Your report is ready',
  text: 'Open the application to view your report.',
));
```

The transport validates addresses and header-sensitive input, bounds message size and concurrent sends, and uses a transport timeout. Ambiguous SMTP results are not retried automatically. SMTP acceptance is not proof that the message reached the recipient's inbox.

## Identity delivery

Set `AUTH_MAIL_URL` to the fixed HTTPS application page where verification/reset proofs can be entered. `IdentityMailer` delivers the one-time proof through mail. It does not place the proof in the URL.

Do not log proofs or place them in ordinary plaintext queue payloads. Registration and recovery remain disabled unless trusted delivery is configured. The current transport does not include a durable outbox.

## Database notifications

Register the notification migration. The starter already includes it. Create a message in trusted server code:

```dart
await channel.send(NotificationMessage(
  recipient: 'user:7',
  id: 'report:42:ready',
  title: 'Report ready',
  body: 'Your requested report is available.',
));
```

Derive the recipient from authenticated/authorized application data. Database delivery deduplicates a stable ID per recipient. Inbox reads and mark-read operations must use that same trusted recipient scope.

The starter provides authenticated `GET /api/notifications` and `POST /api/notifications/{id}/read`. It does not provide a public send endpoint.

## Multiple channels

`NotificationService` invokes configured channels in order. A later failure can leave an earlier channel delivered. Database deduplication does not make SMTP exactly once, and there is no transaction spanning SQL and mail.

Use stable notification IDs, domain-specific retry rules, and a durable outbox when delivery is a business requirement. Push/SMS providers and a full notification administration UI are outside the current adapter scope.

Use `MemoryMailTransport` as a bounded test double. Integration tests should exercise the real selected SMTP mode and certificate trust path.
