# 0007. Error tracking: Sentry

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, P3.5, NFR-15

## Context

Every service must report errors, and alerts must fire within 5 minutes (NFR-15). Errors in the mobile app need readable stack traces, which means uploading source maps from EAS builds.

## Decision

Use **Sentry** everywhere:

- Mobile: `@sentry/react-native` 8 (8.39.0 today) with its Expo config plugin (`@sentry/react-native/expo`) and `getSentryExpoConfig` in Metro. The old `sentry-expo` package is deprecated and is not used.
- API and workers: `@sentry/node` 11 (11.27.0 today).
- Web: Sentry's Next.js SDK, version pinned when the web app is built.
- `SENTRY_AUTH_TOKEN` is stored as an EAS environment variable and a GitHub Actions secret, never in a committed file.

## Alternatives considered

| Option                     | Why not                                                 |
| -------------------------- | ------------------------------------------------------- |
| Self-hosted error tracking | Another service to run and secure on a one-person team  |
| Platform logs only         | No grouping, release tracking or alerting on new errors |

## Consequences

- Every release is tagged so errors map to a version.
- Personal data is scrubbed before sending (`beforeSend` removes phone numbers, tokens and audio URLs); the security reviewer checks this.

## References

- Sentry, Expo setup (`@sentry/react-native`, config plugin, EAS source maps, sentry-expo deprecation): https://docs.sentry.io/platforms/react-native/manual-setup/expo/ (read 2026-12-11)
