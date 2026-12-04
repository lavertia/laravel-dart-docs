# Authorization

Authentication identifies an account. Authorization decides whether that account may perform the requested operation on the particular resource.

## Require an ability

```dart
router.get('/products', controller.index, middleware: [
  guard.middleware,
  Gate.ability('products:read'),
]);
```

The guard sets a principal on the current request. `Gate.ability` requires a named ability. Missing authentication is `401`; a denied ability or policy is `403`.

The starter defines `member` and `admin` roles on the server. Members can read the sample catalog; administrators can read and write it. The sample catalog is shared and is not a tenant-isolated billing or inventory system.

## Authorize a resource

```dart
await Gate.authorize<Order>(
  request,
  'orders:read',
  order,
  (principal, resource) => resource.ownerSubject == principal.subject,
);
```

This example assumes an application-defined `Order` with `ownerSubject`. Use the authoritative ownership/tenant relationship in your application rather than trusting a client-supplied owner identifier.

A token's abilities form a ceiling. They are not proof of current account status, role membership, ownership, or tenancy. Identity-backed guards recheck the canonical account; application policies handle the resource boundary.

## Scope every data path

Apply the same authorization rule to list, show, create, update, delete, export, relation loading, notifications, storage downloads, and background work. A filtered list endpoint does not protect an unfiltered show endpoint.

Build model scopes from trusted server context and pass them explicitly. Related models and pivot rows may need their own tenant constraints. Raw queries and joins do not automatically inherit a model's policy.

## Background jobs

Queue payloads can contain identifiers; they should not contain reusable credentials. A job that acts for an account should revalidate the current policy before the sensitive operation. Revocation after dispatch must not leave an old payload as permanent authority.

Never cache authorization decisions in the general cache. Test cross-user and cross-tenant access failures, disabled-account behavior, and role changes as first-class regression cases.
