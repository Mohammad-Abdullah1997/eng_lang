# 0008. Product analytics: PostHog

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, P17.1, FR-26

## Context

The team needs funnel and retention dashboards and drop-off analysis (FR-26). Event properties must not contain personal data.

## Decision

Use **PostHog**: `posthog-react-native` 5 (5.2.1 today) in the mobile app, which supports Expo apps, and `posthog-node` 6 (6.9.0 today) on the server. Use the **EU cloud** (`https://eu.i.posthog.com`), so learner data sits under the stricter privacy regime. Every event is listed in `docs/EVENTS.md` before it is sent.

## Alternatives considered

| Option                      | Why not                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| Firebase / Google Analytics | Weaker funnel and retention tooling for product questions; ad-oriented data model           |
| Mixpanel or Amplitude       | Comparable analytics; PostHog also offers feature flags and session replay in the same tool |

## Consequences

- Session replay needs the separate `@posthog/react-native-plugin` and works only on iOS and Android; it stays off until privacy rules for recordings are written.
- Events are named and reviewed in `docs/EVENTS.md` (P17.1) so analytics never becomes a side channel for personal data.

## References

- PostHog React Native SDK (Expo support, hosts, session replay): https://posthog.com/docs/libraries/react-native (read 2026-12-11)
