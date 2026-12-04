# Documentation contributor instructions

Read the matching framework/starter implementation and tests before describing an API. This is an independent experimental Dart project, not official Laravel documentation. Write original prose; do not copy upstream documentation or invent Laravel PHP API compatibility.

Keep examples explicit, AOT-compatible, parameterized, and scoped to authenticated identity. Document unsupported features and security/lifecycle limits accurately. Never publish secrets, default production credentials, fabricated test results, or capacity claims from smoke benchmarks.

Pages live in `pages/`; navigation is `site.config.mjs`. Update both when adding a guide. Run `npm ci`, `npm run check`, `npm test`, and builds with both `/laravel-dart-docs/` and `/dart/docs/` base paths. Maintain keyboard/mobile behavior, escaped page content, internal links, and search.

Executable samples live in `examples/` and use a sibling `framework/` checkout. CI checks out the revision in `framework-ref.txt`. Format, analyze, run, and native-build changed examples. A compilation check covers the executable examples, not every illustrative fragment in the prose.

No domain ownership or publication is implied by a configured base path. `laravel.com/dart/docs` requires authorized integration with that website. Repository publication and site deployment are separate actions.
