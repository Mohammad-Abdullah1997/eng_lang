# Architecture decision records

Each file records one decision: the context, what was decided, what was rejected and why, and what follows from it. A decision not covered here is proposed as a new ADR before code depends on it (see `PLAN.md`, section 0.1).

Status values: `Proposed` (open for review in a pull request), `Accepted` (merged to `main`), `Superseded by NNNN`.

| ADR                               | Decision                                                            | Status   |
| --------------------------------- | ------------------------------------------------------------------- | -------- |
| [0001](0001-test-runners.md)      | Vitest for Node and web packages; jest-expo for the mobile app      | Proposed |
| [0002](0002-mobile-e2e.md)        | Maestro for mobile end-to-end tests                                 | Proposed |
| [0003](0003-api-framework.md)     | Fastify 5 for the API                                               | Proposed |
| [0004](0004-database-and-auth.md) | Supabase (Postgres, Auth, Storage)                                  | Proposed |
| [0005](0005-queue.md)             | BullMQ on Redis-compatible storage                                  | Proposed |
| [0006](0006-hosting.md)           | Fly.io in Mumbai for production; the owner's OCI server for staging | Proposed |
| [0007](0007-error-tracking.md)    | Sentry for errors in every app and service                          | Proposed |
| [0008](0008-product-analytics.md) | PostHog for product analytics                                       | Proposed |
| [0009](0009-i18n.md)              | i18next with expo-localization; Urdu right-to-left                  | Proposed |

Merging the pull request that adds an ADR accepts it; the merge commit is the record of acceptance.

Versions are the latest on npm on the ADR's date. The lockfile pins the exact version when a package is first installed; Dependabot proposes updates.

Template: [`template.md`](template.md).
