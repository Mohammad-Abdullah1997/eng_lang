# 0001. Test runners: Vitest for Node and web, jest-expo for mobile

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, test layers in section 0.4

## Context

The repo has Node packages (`api`, `workers`, `contracts`, `db`, `shared`), a Next.js app (`web`) and an Expo app (`mobile`). P0.1 placeholder tests use Node's built-in `node --test` so that no runner was chosen before this ADR. Expo documents one supported setup for React Native unit tests: the `jest-expo` preset, which from SDK 58 requires Jest 30.

## Decision

- **Vitest 5** (5.1.2 today) for every package except `apps/mobile`. It runs TypeScript and ES modules directly, supports Node `^22.12.0 || ^24.0.0 || >=26.0.0` (our engines field allows 22.13+), and has watch mode, coverage and mocking built in.
- **jest-expo 58** (58.0.16) with **Jest 30** (30.5.2) and `@testing-library/react-native` for `apps/mobile`, because that is the setup Expo documents and supports.
- Hook and repo tests under `.claude/hooks` and `tests/repo` stay on `node --test`: they are small, dependency-free scripts.

## Alternatives considered

| Option                   | Why not                                                                                                          |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `node --test` everywhere | No coverage thresholds or mocking helpers worth having; cannot run React Native components                       |
| Jest everywhere          | Works, but slower and more configuration for TypeScript ESM in the Node packages; Vitest is the better fit there |
| Vitest for mobile too    | Expo's unit-testing guide documents jest-expo only; an unsupported setup risks breakage on SDK upgrades          |

## Consequences

- Two runners in one repo. Each package's `test` script hides which one it uses, so `pnpm -r test` and CI do not change.
- A follow-up task moves the P0.1 placeholder tests from `node --test` to Vitest (added to Discovered work).
- Mobile component tests use `@testing-library/react-native`; `react-test-renderer` is deprecated and not used.

## References

- Expo, Unit testing with Jest: https://docs.expo.dev/develop/unit-testing/ (read 2026-12-11)
- Vitest: https://vitest.dev (npm `vitest@5.1.2`, engines checked 2026-12-11)
