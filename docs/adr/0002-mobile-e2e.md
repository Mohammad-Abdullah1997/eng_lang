# 0002. Mobile end-to-end tests: Maestro

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, phase gates, NFR-04, NFR-14

## Context

Each phase gate runs end-to-end flows on a real build (sign-up, placement, a daily session). The app is built with Expo and EAS.

## Decision

Use **Maestro** flows (YAML) stored in `apps/mobile/e2e/`. Run them on EAS Workflows with a `build` job using an `e2e-test` build profile and a `maestro` job that takes the build's ID, as Expo documents. Locally, run the same flows against an Android emulator or a USB-connected phone.

## Alternatives considered

| Option              | Why not                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Detox               | Not covered by Expo's E2E guide; needs native test setup and more maintenance per SDK upgrade |
| Manual testing only | Does not catch regressions between phase gates                                                |

## Consequences

- E2E needs a built app file (.apk or .app); flows cannot run in Expo Go.
- EAS build minutes are a cost; E2E runs on phase gates and release branches, not on every PR.
- Screens get stable `testID`s so flows do not depend on text that changes with the support language.

## References

- Expo, Run E2E tests on EAS Workflows and Maestro: https://docs.expo.dev/build-reference/e2e-tests/ (read 2026-12-11)
