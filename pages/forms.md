# Forms & validation

Inertia forms submit to ordinary server routes. The application validates and authorizes the mutation, persists data, then returns a page or redirects to the next GET.

## Submit JSON

The Dart request parser expects JSON objects. Use React's Inertia form tools with a JSON payload and configure the session CSRF header for authenticated browser routes.

```jsx
import { useForm } from '@inertiajs/react';

export default function EditProfile({ csrfToken }) {
  const form = useForm({ name: '' });

  function submit(event) {
    event.preventDefault();
    form.post('/profile', {
      headers: { 'X-CSRF-Token': csrfToken },
    });
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="name">Name</label>
      <input id="name" value={form.data.name}
        onChange={event => form.setData('name', event.target.value)} />
      {form.errors.name && <p role="alert">{form.errors.name}</p>}
      <button disabled={form.processing}>Save profile</button>
    </form>
  );
}
```

This illustrative component assumes your application has registered an authenticated `/profile` route, supplies `csrfToken`, and persists validation state across its redirect. It is not an extra endpoint supplied by the starter.

## Handle the mutation

Authenticate the request, enforce CSRF and exact origin through the session guard, validate an allowlist of fields, and write through an authorized repository or service.

```dart
final input = Input(await request.json());
final name = input.string('name', max: 200);
input.validate();
await profiles.renameAuthorizedAccount(request, name!);
return inertia.redirect('/profile');
```

`profiles` is an application-owned service. Do not use a browser-supplied account ID as authority to select a different account.

## Render errors and flash

```dart
return inertia.render(
  request,
  'Profile/Edit',
  {'profile': publicProfile},
  errors: {'name': 'A name is required.'},
  flash: {'notice': 'Profile saved.'},
);
```

The `errors` argument maps fields to their first message. The adapter scopes nonempty errors under `X-Inertia-Error-Bag` when supplied and includes empty errors when there are no failures so old client errors can clear.

The v3 `flash` field lives at the page root, outside saved page history. These maps are not a server-side flash store. Your application must save, read, consume, and reflash validation/notification state in the authenticated session when redirecting.

Do not encode sensitive errors, submitted values, or tokens in query parameters. The starter's local example uses only fixed non-sensitive status flags to demonstrate a redirect.

## Explore the local example

`/inertia/form` validates a name and demonstrates failed and successful submission plus a `303` redirect. It checks its configured loopback origin. It does not create accounts, authenticate users, or persist submitted data.

Use it to learn protocol behavior, then implement the domain policy, session storage, and transaction semantics your application needs. Multipart uploads and Laravel Precognition are not part of this adapter.

## Test the behavior

Test server validation, rejected origins/CSRF, forbidden ownership changes, correct error bags, successful persistence, redirects, and double submission/idempotency where relevant. Browser tests should exercise both the error and success path and verify navigation without relying solely on response snapshots.
