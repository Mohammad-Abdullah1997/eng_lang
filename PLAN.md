# Loop English — Implementation Plan (PLAN.md)

This file is the build plan for the whole product: the MVP (Phases 0–19) and the full app after it (Phases 20–30).
It is written for Claude Code to execute **one small task at a time**, and for the owner (Abdullah) to review and approve each task.

No application code is written from this file directly. Each task produces code only when it is started with the
per-task prompt in Appendix A.

---

## 0. How to use this file

### 0.1 Sources of truth (read before any task)

| What          | Where                                                                                           | Rule                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Requirements  | `docs/PRD.md` (FR-xx, NFR-xx IDs)                                                               | A task may only build what its FR/NFR says.                                          |
| API contract  | `packages/contracts/openapi.yaml`                                                               | No endpoint, field or status code outside it. Changes need owner approval.           |
| Database      | `packages/db/migrations/`                                                                       | Never edit an applied migration. Add a new one. Changes need owner approval.         |
| External APIs | `docs/EXTERNAL_APIS.md`                                                                         | Only methods, fields and versions listed there, checked against installed SDK types. |
| Decisions     | `docs/adr/`                                                                                     | A choice not covered by an ADR is proposed as a new ADR first.                       |
| Design        | `docs/design/` (exported from the "English practice app screens" canvas) + `packages/ui` tokens | Screens follow tokens and components. No one-off colours or sizes.                   |
| Content       | `docs/CONTENT.md`                                                                               | Lesson formats and level ladder.                                                     |

If a source does not answer a question, the answer is **"OPEN QUESTION"**, never a guess.

### 0.2 Execution protocol (rules for Claude)

1. Work on exactly **one task**: the first unchecked task whose `Depends` are all checked.
2. Start in plan mode. Restate the task, list the files you will touch, the tests you will add, and every external call with its `EXTERNAL_APIS.md` entry. Wait for approval.
3. Write the tests first. Run them and show they fail for the right reason.
4. Implement only what the task says. Anything else you discover goes under **Discovered work** at the end of this file, not into the code.
5. Never invent a library API, field, package or version. If it is not in the installed types or `EXTERNAL_APIS.md`, stop and write `BLOCKED: <question>`.
6. Do not edit tests to make them pass without owner approval.
7. Run the task's **Verify** commands and paste the exact commands and output.
8. Keep the diff under ~400 changed lines (generated files excluded). If the task needs more, propose a split before coding.
9. When Verify passes: tick the task box, add one line to the **Progress log**, open a PR named `<task-id>: <title>`.
10. Stop. Do not start the next task.

### 0.3 Global Definition of Done (applies to every task)

- [ ] Typecheck, lint and all tests pass locally and in CI.
- [ ] Every acceptance criterion of the referenced FR has a test that failed before the code and passes after it.
- [ ] Contract and migrations unchanged, or changed with owner approval in this PR.
- [ ] No secrets in code, logs or the mobile bundle. Server-only keys stay on the server.
- [ ] Every new route has auth and input validation. Every new table has RLS and an RLS test.
- [ ] Every new screen has loading, empty, error, offline and success states, accessibility labels, 48dp touch targets, and works at large system font size.
- [ ] Every user-visible string is in the i18n files (English and Urdu). Urdu renders right-to-left correctly.
- [ ] Analytics events listed in the task are emitted and visible in the dev analytics project.
- [ ] Docs touched by the change (`PRD`, `ARCHITECTURE`, `EXTERNAL_APIS`, ADRs) are updated in the same PR.

### 0.4 Test layers

| Layer               | Tool (fixed by ADR in P0.4)                                     | Runs                                 |
| ------------------- | --------------------------------------------------------------- | ------------------------------------ |
| Unit                | test runner chosen in ADR                                       | every commit, Stop hook optional, CI |
| API integration     | same runner against local Postgres                              | CI                                   |
| Contract            | generated client vs `openapi.yaml`, recorded external responses | CI                                   |
| DB                  | all migrations on empty Postgres, RLS tests                     | CI                                   |
| Mobile component    | React Native testing library                                    | CI                                   |
| End-to-end (mobile) | E2E tool chosen in ADR (for example Maestro)                    | before each phase gate               |
| Manual              | owner on a low-end Android phone (2 GB RAM)                     | each phase gate                      |

### 0.5 Task format

```
### Pn.m Title   [ ]
- Refs: FR/NFR IDs · Depends: task IDs
- Build: what to create or change
- Tests: what must be proven
- Verify: commands to run (output pasted in the PR)
- Done when: the observable result
```

---

## 1. Phase map

| Phase | Name                                   | Main refs                              | Milestone | Gate (exit criteria)                                       |
| ----- | -------------------------------------- | -------------------------------------- | --------- | ---------------------------------------------------------- |
| 0     | Repo, tooling, guardrails              | —                                      | M0        | Empty apps build, CI green, staging deploys from `main`    |
| 1     | Spec pack and contracts                | all FR/NFR                             | M1        | PRD, OpenAPI v1, threat model, EXTERNAL_APIS merged        |
| 2     | Database and data layer                | FR-01–27 data                          | M1        | Migrations + RLS tests green on empty DB                   |
| 3     | API foundation + speech spike          | NFR-01, 10, 15                         | M1–M2     | Auth middleware, errors, rate limits, Azure spike measured |
| 4     | Design system and app shells           | NFR-04, 12, 13, 14                     | M2        | Tokens, components, navigation, EN/UR on device            |
| 5     | Accounts and onboarding                | FR-01, 02, 03                          | M2        | Sign-up to onboarding done on device                       |
| 6     | Placement test                         | FR-04, 05, 06                          | M2        | Guest and user get a level and error tags                  |
| 7     | Content model, admin, TTS              | FR-22, 23, 24                          | M3        | A unit is authored, reviewed, published with audio         |
| 8     | Lesson player and support language     | FR-08, 09, 15                          | M3        | Five Foundation units play end to end                      |
| 9     | Review cards (SRS)                     | FR-10                                  | M4        | Due cards scheduled and reviewed correctly                 |
| 10    | Speaking: shadowing and minimal pairs  | FR-11, 12, NFR-02, 08, 11              | M4        | Scores within 4 s p95; recordings deleted after scoring    |
| 11    | Today plan (daily loop)                | FR-07                                  | M4        | A full daily session runs from one screen                  |
| 12    | Offline and low-data                   | FR-18, NFR-05                          | M4        | Unit works in airplane mode; session under 5 MB            |
| 13    | AI tutor role-play                     | FR-13, 21, NFR-03, 16                  | M5        | Five A1 role-plays pass; budgets enforced; cost logged     |
| 14    | Writing corrections                    | FR-14, 21                              | M5        | Corrections returned as a list of changes and reasons      |
| 15    | Motivation and reminders               | FR-16, 17                              | M6        | Streak, freeze, XP, badges, push at chosen time            |
| 16    | Billing and entitlements               | FR-20                                  | M6        | Store and wallet payments update entitlements via webhooks |
| 17    | Analytics, feedback, support tools     | FR-25, 26, 27                          | M6        | Funnel dashboards; report button; support console          |
| 18    | Hardening                              | NFR-01, 04, 06, 09, 10, 12, 14, 15, 16 | M6        | Perf, VAPT highs fixed, a11y, backups restored once        |
| 19    | Store release and closed beta          | all Must                               | M6        | 50+ beta learners; MVP acceptance signed                   |
| 20    | Voice diary                            | FR-19                                  | v1.1      | Weekly recording timeline                                  |
| 21    | Levels 2–6 content scale-up            | new FR-28+                             | v1.1      | Content pipeline handles 6 levels                          |
| 22    | Battle mode                            | new FR                                 | v1.2      | Fair, cheat-resistant 1-vs-1 quiz                          |
| 23    | Story mode                             | new FR                                 | v1.2      | Branching story lessons                                    |
| 24    | Company seats, team and family plans   | new FR                                 | v1.2      | Org admin buys seats and sees progress                     |
| 25    | Certificates and level-gate exams      | new FR                                 | v1.3      | Proctored-lite exam issues a verifiable certificate        |
| 26    | Teacher, school and parent accounts    | new FR                                 | v1.3      | Class roster, assignments, parent view                     |
| 27    | Exam-prep track (IELTS-style)          | new FR                                 | v1.4      | Timed practice tests with band-style feedback              |
| 28    | Hindi UI and India payments            | NFR-13, new FR                         | v1.4      | Hindi UI; UPI payments live                                |
| 29    | Scale and cost optimisation            | NFR-07, 16                             | ongoing   | Load test at 50k MAU passes; cost per user tracked         |
| 30    | Learner-to-learner practice (optional) | new FR                                 | later     | Only after a safety and moderation review                  |

Post-MVP phases (20–30) start with a **spec-extension task**: new FR IDs are written into `docs/PRD.md` and approved before any code.

---

## Phase 0 — Repo, tooling, guardrails (M0)

### P0.1 Monorepo workspace [x]

- Refs: — · Depends: —
- Build: pnpm workspace with `apps/{mobile,web,api,workers}`, `packages/{contracts,db,shared,ui}`, `docs/`. Root scripts: `typecheck`, `lint`, `test`, `format`. TypeScript strict mode everywhere.
- Tests: one placeholder test per package that runs.
- Verify: `pnpm install --frozen-lockfile && pnpm -r typecheck && pnpm -r lint && pnpm -r test`
- Done when: all four commands pass on a clean clone.

### P0.2 Claude Code guardrails [x]

- Refs: — · Depends: P0.1
- Build: `CLAUDE.md` (under 200 lines, points to this file and sources of truth), `.claude/settings.json` (deny `.env*` and `secrets/**`; ask before editing `packages/contracts/**` and `packages/db/migrations/**`; PostToolUse formatter; Stop hook running typecheck and lint), `.claude/agents/{spec-reviewer,security-reviewer,api-verifier}.md`, `CLAUDE.local.md` in `.gitignore`.
- Tests: manual — ask Claude to read `.env` (must be blocked); `/hooks` lists both hooks.
- Verify: paste the blocked call and `/hooks` output in the PR.
- Done when: rules are enforced by Claude Code, not only written.

### P0.3 CI pipeline [x]

- Refs: — · Depends: P0.1
- Build: GitHub Actions on every PR: frozen install, typecheck, lint, unit tests, secret scan, dependency audit. Branch protection on `main` (PR only, CI required, one approval).
- Tests: open a PR with a deliberate type error; CI must fail.
- Verify: links to one red and one green CI run.
- Done when: `main` cannot receive unreviewed or failing code.

### P0.4 Tooling ADRs [x]

- Refs: — · Depends: P0.1
- Build: ADRs for test runner, E2E tool, API framework (Fastify), DB host (Supabase), queue (Redis + BullMQ), hosting (managed containers prod, OCI staging), error tracking (Sentry), analytics (PostHog), i18n library. Each ADR: context, decision, alternatives, consequences, docs link.
- Tests: —
- Verify: owner approves each ADR in the PR.
- Done when: no tool in later tasks is chosen ad hoc.

### P0.5 Environments and secrets [ ]

- Refs: NFR-10 · Depends: P0.3
- Build: local (Docker Postgres + Redis or local Supabase), staging (OCI), production (managed). `.env.example` per app with names only. Secrets in GitHub environments and the host's secret store.
- Tests: app boots on staging with staging secrets; missing env var fails fast with a clear message.
- Verify: staging health URL returns 200; `git grep` finds no secret values.
- Done when: `main` deploys to staging automatically.

### P0.G Phase gate [ ]

- Verify: clean clone → install → all checks pass; staging health 200; owner sign-off.

---

## Phase 1 — Spec pack and contracts (M1)

### P1.1 PRD from sources [ ]

- Refs: all · Depends: P0.G
- Build: `docs/PRD.md` from the scope doc and learning blueprint (exported to `docs/source/`). Each FR: user story, acceptance criteria (Given/When/Then), source citation. Unknowns marked `OPEN QUESTION`.
- Verify: owner review; every FR-01–27 and NFR-01–16 present.
- Done when: owner approves PRD v1.

### P1.2 Architecture and data flow [ ]

- Refs: all · Depends: P1.1
- Build: `docs/ARCHITECTURE.md`: components, trust zones, the three main flows (scoring, AI tutor, content publish), which service owns which table.
- Done when: owner approves.

### P1.3 OpenAPI v1 [ ]

- Refs: all M-priority FRs · Depends: P1.2
- Build: `packages/contracts/openapi.yaml`: every endpoint for Phases 5–19, shared error model, pagination, auth scheme, rate-limit headers. Generate TS types and a typed client.
- Tests: OpenAPI lint passes; generated client compiles.
- Verify: `pnpm --filter contracts lint && pnpm --filter contracts build`
- Done when: owner approves the contract.

### P1.4 External APIs register [ ]

- Refs: FR-01, 11, 13, 17, 20, 23 · Depends: P1.2
- Build: `docs/EXTERNAL_APIS.md`, **filled by the owner from official docs**: Azure Speech (pronunciation assessment, TTS), Claude API, Supabase Auth/Storage, SMS/OTP provider, Expo notifications and EAS, RevenueCat, JazzCash/Easypaisa, YouTube embed player, PostHog, Sentry. For each: docs URL, SDK package and pinned version, the exact calls used, one real request/response sample, limits and prices with date.
- Done when: every external call in later tasks has an entry.

### P1.5 Threat model [ ]

- Refs: NFR-10, 11 · Depends: P1.2
- Build: `docs/THREAT_MODEL.md` (STRIDE per trust zone): auth abuse, OTP pumping, AI cost abuse, prompt injection, audio privacy, payment webhook spoofing, content tampering, minors' data.
- Done when: each threat has a control mapped to a task ID in this plan.

### P1.G Phase gate [ ]

- Verify: PRD, ARCHITECTURE, OpenAPI, EXTERNAL_APIS, THREAT_MODEL merged and approved.

---

## Phase 2 — Database and data layer (M1)

### P2.1 Core identity tables [ ]

- Refs: FR-01, 02, 03 · Depends: P1.G
- Build: migrations for `profiles`, `settings` (accent, support language, goal, reminder time), `consents`. RLS: owner-only read/write.
- Tests: RLS — user A cannot read or update user B.
- Verify: `pnpm --filter db test`
- Done when: migrations apply to an empty DB; RLS tests pass.

### P2.2 Content tables [ ]

- Refs: FR-22, 23, 24 · Depends: P2.1
- Build: `levels`, `units`, `activities`, `items`, `media_assets`, `content_versions`, review status. RLS: learners read published only; editors write drafts; reviewers publish.
- Tests: learner cannot read drafts; editor cannot publish.
- Done when: role tests pass.

### P2.3 Learning progress tables [ ]

- Refs: FR-04–12, 16 · Depends: P2.2
- Build: `placement_sessions`, `placement_results`, `error_tags`, `attempts`, `scores`, `review_cards`, `review_logs`, `streaks`, `xp_events`, `badges`.
- Tests: RLS owner-only; indexes exist for "due cards by user" and "attempts by user and day".
- Done when: tests pass; query plans for the two hot queries use indexes.

### P2.4 AI, billing and ops tables [ ]

- Refs: FR-13, 14, 20, 21, 25, 27 · Depends: P2.3
- Build: `ai_sessions`, `ai_usage` (tokens, seconds, cost), `writing_submissions`, `entitlements`, `payments`, `webhook_events` (idempotency key), `reports`, `support_actions` (audit).
- Tests: `webhook_events` unique key prevents double processing; `support_actions` is append-only.
- Done when: tests pass.

### P2.5 Seed data [ ]

- Refs: — · Depends: P2.4
- Build: deterministic seed: 3 test users (learner, editor, admin), Foundation level skeleton, 1 sample unit.
- Verify: `pnpm --filter db seed` twice gives the same result.
- Done when: local and staging can be reset to a known state.

### P2.G Phase gate [ ]

- Verify: all migrations on empty Postgres in CI; RLS suite green; owner reviewed the schema diagram.

---

## Phase 3 — API foundation and speech spike (M1–M2)

### P3.1 Server skeleton [ ]

- Refs: NFR-01, 15 · Depends: P2.G
- Build: Fastify app, routes registered from the contract, request validation from the OpenAPI schemas, structured logging without PII, request IDs, health and readiness routes.
- Tests: an invalid body returns the contract's 400 error shape.
- Done when: contract tests pass for health routes.

### P3.2 Auth middleware [ ]

- Refs: FR-01, NFR-10 · Depends: P3.1
- Build: verify Supabase-issued JWT, load user and role, deny by default.
- Tests: no token → 401; wrong role → 403; expired token → 401.
- Done when: every route in the contract declares its auth requirement and tests cover it.

### P3.3 Error model and rate limits [ ]

- Refs: NFR-10, 16 · Depends: P3.2
- Build: one error format; per-user and per-IP rate limits (Redis); stricter limits on OTP and AI routes.
- Tests: the limit triggers 429 with headers from the contract.
- Done when: tests pass.

### P3.4 Worker and queue base [ ]

- Refs: NFR-08 · Depends: P3.1
- Build: BullMQ worker app, retry with backoff, dead-letter queue, job metrics.
- Tests: a job that fails twice then succeeds is retried; a job that always fails lands in the DLQ.
- Done when: tests pass.

### P3.5 Observability base [ ]

- Refs: NFR-15 · Depends: P3.1
- Build: Sentry in api, workers, web, mobile; alert rule within 5 minutes; release tagging.
- Verify: a deliberate test error appears in Sentry with the release tag.
- Done when: alert fires on staging.

### P3.6 Speech spike (throwaway branch) [ ]

- Refs: FR-11, NFR-02 · Depends: P1.4
- Build: script that sends 20 recorded lines (owner's voice, Pakistani-accented) to Azure pronunciation assessment for en-US and en-GB, and records latency, scores and fields returned.
- Tests: none (spike). Results in `docs/spikes/speech.md`.
- Done when: owner knows real p95 latency, which fields exist per accent (prosody is en-US only), and the cost per line. Plan updated if anything differs.

### P3.G Phase gate [ ]

- Verify: contract test suite green; spike report approved; security-reviewer pass on auth and rate limits.

---

## Phase 4 — Design system and app shells (M2)

### P4.1 Design tokens [ ]

- Refs: NFR-12 · Depends: P0.G
- Build: `packages/ui/tokens` from the design canvas: colours (green #1E6B52, charcoal #15171C and the neutral scale), type (Space Grotesk headings, Inter body, plus an Urdu font), spacing, radius, elevation. Light and dark.
- Tests: contrast check script — all text/background pairs meet WCAG 2.1 AA.
- Done when: tokens are the only source of colours and sizes.

### P4.2 Core components [ ]

- Refs: NFR-12 · Depends: P4.1
- Build: Button, Text, Card, ProgressRing, ListItem, Sheet, Toast, EmptyState, ErrorState, Skeleton, RecordButton (visual only). Each with accessibility labels and large-font support.
- Tests: component tests for states and accessibility props.
- Done when: a component gallery screen shows every component and state.

### P4.3 Mobile shell [ ]

- Refs: NFR-04, 14 · Depends: P4.2
- Build: Expo app, navigation (Today, Learn, Speak, Profile), API client from contracts, auth session storage in secure storage, offline banner, error boundary.
- Tests: navigation smoke test; cold start measured on a 2 GB RAM Android phone.
- Verify: cold start time pasted in PR (target under 3 s).
- Done when: shell runs on Android 9+ device.

### P4.4 Web shell and admin shell [ ]

- Refs: FR-22 · Depends: P4.2
- Build: Next.js app with public pages and an `/admin` area behind role check.
- Tests: non-admin cannot open `/admin`.
- Done when: deployed to staging.

### P4.5 Internationalisation [ ]

- Refs: NFR-13, FR-15 · Depends: P4.3
- Build: i18n setup; English and Urdu string files; RTL layout for Urdu; Hindi file prepared (empty keys allowed).
- Tests: a check fails CI if a key exists in English but not Urdu.
- Done when: switching language on device updates every shell screen.

### P4.G Phase gate [ ]

- Verify: owner checks the shell on a low-end phone in English and Urdu, large font on.

---

## Phase 5 — Accounts and onboarding (M2)

### P5.1 Phone OTP sign-in [ ]

- Refs: FR-01, NFR-10 · Depends: P3.G, P4.G
- Build: phone OTP via Supabase Auth and the provider in EXTERNAL_APIS; OTP rate limit per number and per IP; country allowlist.
- Tests: valid code signs in; wrong code 5 times locks for a period; OTP route is rate-limited.
- Done when: owner signs in on device with a real number.

### P5.2 Google and email sign-in [ ]

- Refs: FR-01 · Depends: P5.1
- Build: Google sign-in and email magic link; account linking when the same email exists.
- Tests: duplicate-account cases.
- Done when: all three methods reach the same profile.

### P5.3 Onboarding flow [ ]

- Refs: FR-02 · Depends: P5.2
- Build: screens for accent (US/UK with sample audio), support language (Urdu, Hindi, Roman Urdu), goal, daily reminder time; saved to `settings`.
- Tests: settings persist; skipping a step uses documented defaults.
- Analytics: `onboarding_started`, `onboarding_step_completed`, `onboarding_completed`.
- Done when: a new user finishes onboarding in under 2 minutes on device.

### P5.4 Data export and account deletion [ ]

- Refs: FR-03, NFR-11 · Depends: P5.3
- Build: export job (JSON zip by email link, expiring) and deletion with a grace period; deletes audio and AI logs.
- Tests: after deletion, no row for the user remains outside legally required records.
- Done when: owner deletes a test account end to end.

### P5.G Phase gate [ ]

- Verify: E2E: install → sign up (each method) → onboarding → delete account. security-reviewer on OTP abuse and account linking.

---

## Phase 6 — Placement test (M2)

### P6.1 Item bank and scoring model [ ]

- Refs: FR-04, 05 · Depends: P2.G
- Build: placement item schema (skill, level, difficulty, error tag), 60+ seed items from `docs/CONTENT.md`, adaptive rule documented in PRD (start level, step up/down, stop rule).
- Tests: unit tests of the adaptive rule with fixed answer sequences.
- Done when: the same answers always give the same level.

### P6.2 Placement session API [ ]

- Refs: FR-04 · Depends: P6.1, P3.G
- Build: start, next item, answer, finish. Signed stateless session token; answers checked on the server; correct answers never sent to the client.
- Tests: tampered token rejected; replayed answer rejected; response never contains the answer key.
- Done when: contract tests pass.

### P6.3 Placement UI [ ]

- Refs: FR-04 · Depends: P6.2, P4.G
- Build: one item at a time, progress, audio items, resume after app kill.
- Tests: component tests; E2E full test.
- Done when: completes on device in 10–15 minutes.

### P6.4 Results and drill packs [ ]

- Refs: FR-05 · Depends: P6.3
- Build: level per skill, detected error tags, which drill packs switch on, explained in the support language.
- Tests: error tags map to the right drill packs.
- Done when: results screen matches the design.

### P6.5 Guest placement [ ]

- Refs: FR-06 · Depends: P6.4, P5.G
- Build: guest can take the test; result attached to the account after sign-up.
- Tests: result survives sign-up; a guest result cannot be claimed by another user.
- Done when: E2E passes.

### P6.G Phase gate [ ]

- Verify: M2 acceptance — a new user on a low-end Android phone signs up and gets a level (FR-01–06).

---

## Phase 7 — Content model, admin and TTS (M3)

### P7.1 Admin: units and activities CRUD [ ]

- Refs: FR-22 · Depends: P4.4, P2.2
- Build: create, edit, preview units and activities; draft state; versioning.
- Tests: editor role permissions; a published version is immutable.
- Done when: an editor builds a unit on staging.

### P7.2 Review and publish workflow [ ]

- Refs: FR-22 · Depends: P7.1
- Build: submit for review, comment, approve, publish, roll back to a previous version.
- Tests: an editor cannot publish their own unit; rollback restores content exactly.
- Done when: workflow works with two accounts.

### P7.3 TTS pipeline [ ]

- Refs: FR-23 · Depends: P7.2, P3.4
- Build: on publish, a job generates en-US and en-GB audio for every line, stores it in object storage, links it to items; cached by text hash so unchanged lines are not regenerated.
- Tests: republishing unchanged text creates no new TTS calls; a failed job retries.
- Done when: every line of a published unit has two audio files.

### P7.4 Bulk import [ ]

- Refs: FR-24 · Depends: P7.1
- Build: JSON/CSV import with schema validation and a dry-run report.
- Tests: an invalid row is reported with line number; nothing is written on dry run.
- Done when: 100 items import in one go.

### P7.5 Foundation units 1–5 content [ ]

- Refs: FR-22 · Depends: P7.3
- Build: owner and AI draft units 1–5 from `docs/CONTENT.md`; owner reviews every line; published with audio.
- Done when: five units are reviewed and published.

### P7.G Phase gate [ ]

- Verify: M3 partial — five reviewed units exist with audio in both accents.

---

## Phase 8 — Lesson player and support language (M3)

### P8.1 Player engine [ ]

- Refs: FR-08 · Depends: P7.G, P4.G
- Build: plays activities in order (listen, notice, practise, speak, write); saves progress; resumes.
- Tests: order and resume logic unit-tested.
- Done when: a unit plays start to finish.

### P8.2 Activity types (non-speech) [ ]

- Refs: FR-08 · Depends: P8.1
- Build: listen-and-choose, fill the gap, reorder words, match pairs, dictation. Instant feedback with the reason.
- Tests: each type's answer check; feedback text comes from content, not code.
- Done when: every type works offline-capable (no AI).

### P8.3 YouTube clips [ ]

- Refs: FR-09 · Depends: P8.2
- Build: official YouTube embed player; timestamped questions; graceful fallback when a video is unavailable.
- Tests: an unavailable video shows the fallback, not a crash.
- Done when: one listening lesson with a clip works.

### P8.4 Support language layer [ ]

- Refs: FR-15 · Depends: P8.2, P4.5
- Build: explanations in Urdu/Hindi/Roman shown by level (more at Foundation, fading later); learner toggle.
- Tests: rules for which level shows what.
- Done when: toggle works on every activity type.

### P8.G Phase gate [ ]

- Verify: M3 acceptance — five reviewed units play end to end (FR-22–24, FR-08).

---

## Phase 9 — Review cards (M4)

### P9.1 FSRS scheduling [ ]

- Refs: FR-10 · Depends: P2.3
- Build: an FSRS implementation (library and version recorded in EXTERNAL_APIS/ADR), server-side scheduling, card creation from words and from mistakes.
- Tests: scheduling matches the library's reference outputs for fixed review histories.
- Done when: tests pass.

### P9.2 Review UI [ ]

- Refs: FR-10 · Depends: P9.1, P4.G
- Build: card front/back with audio in chosen accent, grade buttons, session summary.
- Tests: component tests; due count updates after a session.
- Done when: a session of 20 cards works on device.

### P9.G Phase gate [ ]

- Verify: due cards appear on the right days in a time-travel test.

---

## Phase 10 — Speaking: shadowing and minimal pairs (M4)

### P10.1 Recording module [ ]

- Refs: FR-11 · Depends: P4.G, P3.6
- Build: record with the Expo audio module recorded in EXTERNAL_APIS for the pinned SDK; permission flow; level meter; max length; upload to a private bucket with a short-lived signed URL.
- Tests: permission denied state; upload retries on poor network.
- Done when: recording uploads on a low-end phone.

### P10.2 Scoring job [ ]

- Refs: FR-11, NFR-02, NFR-08, NFR-11 · Depends: P10.1, P3.4
- Build: worker calls Azure pronunciation assessment (fields exactly as in the spike report), stores phoneme/word/sentence scores, deletes raw audio after scoring unless saved to diary.
- Tests: contract test against the recorded Azure response; audio deleted after success; retry on failure; lost jobs under 0.5% in a fault-injection test.
- Done when: p95 from stop-recording to score under 4 s on staging (measured, pasted).

### P10.3 Score feedback UI [ ]

- Refs: FR-11 · Depends: P10.2
- Build: word highlights, weak sounds, one tip from the sound-pack content, retry.
- Tests: tip selection rule unit-tested.
- Done when: matches the Speaking design artboard.

### P10.4 Minimal-pair drills [ ]

- Refs: FR-12 · Depends: P10.3, P7.G
- Build: listening discrimination and speaking drills for the 6 MVP sound packs.
- Tests: pack unlock by error tags from placement.
- Done when: all 6 packs playable.

### P10.G Phase gate [ ]

- Verify: NFR-02 measured; NFR-11 audio deletion verified in storage; security-reviewer on upload path.

---

## Phase 11 — Today plan (M4)

### P11.1 Plan builder [ ]

- Refs: FR-07 · Depends: P8.G, P9.G, P10.G
- Build: server builds today's plan from due cards, next unit activity and active drill packs, sized to the learner's goal.
- Tests: deterministic plan for fixed inputs; timezone edge cases (Asia/Karachi, Asia/Kolkata, day boundary).
- Done when: tests pass.

### P11.2 Today screen [ ]

- Refs: FR-07 · Depends: P11.1
- Build: Today screen from the design (Main artboard); progress; continue where left.
- Done when: a full daily session runs from this screen on device.

### P11.G Phase gate [ ]

- Verify: M4 acceptance — a full daily session works; scores within NFR-02.

---

## Phase 12 — Offline and low-data (M4)

### P12.1 Unit download [ ]

- Refs: FR-18 · Depends: P11.G
- Build: download a unit (content + audio) to device storage (SQLite + files); storage limit and cleanup.
- Tests: download resumes after network loss.
- Done when: airplane mode plays a downloaded unit.

### P12.2 Offline attempts sync [ ]

- Refs: FR-18 · Depends: P12.1
- Build: queue non-AI attempts offline; sync with idempotency keys; conflict rule documented.
- Tests: duplicate sync does not double XP.
- Done when: sync works after a day offline.

### P12.3 Low-data mode [ ]

- Refs: NFR-05 · Depends: P12.1
- Build: lower audio bitrate, no video autoplay, prefetch on Wi-Fi only.
- Verify: measured data per daily session pasted (target under 5 MB).
- Done when: target met.

### P12.G Phase gate [ ]

- Verify: owner uses the app offline for a day.

---

## Phase 13 — AI tutor role-play (M5)

### P13.1 Budget service [ ]

- Refs: FR-21, NFR-16 · Depends: P3.G
- Build: per-plan daily limits on AI minutes and marked texts; checked before every AI call; usage written to `ai_usage`.
- Tests: the call is refused at the limit; counters reset at local midnight.
- Done when: tests pass.

### P13.2 Role-play engine (text) [ ]

- Refs: FR-13 · Depends: P13.1
- Build: scenario definitions (goal, persona, level, allowed vocabulary) in content; server-side prompt assembly; Claude API call via SDK as in EXTERNAL_APIS; prompt caching; no tools with side effects; user text never placed in the system prompt.
- Tests: prompt-injection test set (for example "ignore your instructions") keeps the tutor in role; output is plain text only.
- Done when: 5 A1 scenarios pass a scripted conversation test.

### P13.3 Voice in and out [ ]

- Refs: FR-13, NFR-03 · Depends: P13.2, P10.1
- Build: speech-to-text for the learner, TTS for the tutor in the chosen accent, streaming where the providers support it.
- Verify: p95 first tutor words under 2.5 s on staging (measured, pasted).
- Done when: target met or an ADR records the accepted gap.

### P13.4 Hints and end-of-chat report [ ]

- Refs: FR-13 · Depends: P13.3
- Build: hint button; report with goal met, 3 mistakes with corrections, new words added to review cards.
- Tests: report format validated against a schema.
- Done when: report appears after every session.

### P13.5 Cost logging [ ]

- Refs: FR-21, NFR-16 · Depends: P13.4
- Build: cost per session (tokens, audio seconds, price table from EXTERNAL_APIS) and a weekly spend view.
- Done when: owner sees cost per session for 5 test sessions.

### P13.G Phase gate [ ]

- Verify: M5 partial — five A1 role-plays pass; budgets enforced; security-reviewer on prompt injection and cost abuse.

---

## Phase 14 — Writing corrections (M5)

### P14.1 Writing tasks and marking [ ]

- Refs: FR-14, FR-21 · Depends: P13.1
- Build: short writing prompts from content; Claude returns a structured list of changes (original, corrected, reason, error tag) validated by a schema; budget checked.
- Tests: invalid model output is rejected and retried once, then a friendly error.
- Done when: corrections show as a diff with reasons in the support language.

### P14.G Phase gate [ ]

- Verify: M5 acceptance (FR-13–14, 21).

---

## Phase 15 — Motivation and reminders (M6)

### P15.1 Streaks, freeze, XP, badges [ ]

- Refs: FR-16 · Depends: P11.G
- Build: server-side rules; weekly freeze; XP from attempts; skill badges.
- Tests: timezone and freeze edge cases; offline sync does not double count.
- Done when: rules match PRD.

### P15.2 Push reminders [ ]

- Refs: FR-17 · Depends: P5.3
- Build: Expo push tokens; scheduled reminder at the chosen local time; quiet if today's plan is done.
- Tests: scheduler unit tests across timezones.
- Done when: owner receives a reminder at the set time.

### P15.G Phase gate [ ]

---

## Phase 16 — Billing and entitlements (M6)

### P16.1 Plans and entitlements [ ]

- Refs: FR-20, FR-21 · Depends: P13.1
- Build: Free and Pro definitions in one config; entitlement check used by budgets and features.
- Tests: entitlement matrix tests.
- Done when: switching a test user's plan changes limits immediately.

### P16.2 App-store billing [ ]

- Refs: FR-20 · Depends: P16.1
- Build: RevenueCat purchase flow; webhook to API; signature verification; idempotency.
- Tests: replayed webhook ignored; spoofed signature rejected.
- Done when: sandbox purchase upgrades the account.

### P16.3 Local wallet gateway [ ]

- Refs: FR-20 · Depends: P16.1
- Build: JazzCash/Easypaisa payment via the gateway in EXTERNAL_APIS; server-to-server confirmation; never trust the client redirect alone.
- Tests: success, failure, pending, duplicate callback.
- Done when: sandbox wallet payment upgrades the account.

### P16.G Phase gate [ ]

- Verify: security-reviewer on webhooks; refunds and downgrades tested.

---

## Phase 17 — Analytics, feedback, support (M6)

### P17.1 Event plan and tracking [ ]

- Refs: FR-26 · Depends: P11.G
- Build: `docs/EVENTS.md` (name, properties, owner); events in app and API; no PII in properties.
- Done when: funnel and retention dashboards show staging data.

### P17.2 Report a problem [ ]

- Refs: FR-27 · Depends: P8.G
- Build: report button on items and scores; queue in admin.
- Done when: a report reaches the admin queue with item and version.

### P17.3 Support console [ ]

- Refs: FR-25 · Depends: P4.4, P16.G
- Build: look up a learner, view progress, reset a streak, refund; every action audited.
- Tests: support role cannot read audio or AI transcripts.
- Done when: owner performs each action on staging.

### P17.G Phase gate [ ]

---

## Phase 18 — Hardening (M6)

### P18.1 Performance [ ]

- Refs: NFR-01, 04 · Depends: P17.G
- Build: load test API reads/writes; fix slow queries; app start and list rendering on low-end phone.
- Verify: p95 under 300 ms (pasted); cold start under 3 s (pasted).

### P18.2 Security verification (VAPT) [ ]

- Refs: NFR-10 · Depends: P17.G
- Build: owner runs VAPT against OWASP ASVS L2 and MASVS-L1; findings as issues; highs fixed.
- Done when: no open high findings.

### P18.3 Accessibility audit [ ]

- Refs: NFR-12 · Depends: P17.G
- Build: screen reader pass, contrast, large font, touch targets on every screen.
- Done when: audit list closed.

### P18.4 Backups and restore drill [ ]

- Refs: NFR-09 · Depends: P17.G
- Build: daily backups and PITR on; restore to a scratch database once.
- Verify: restore time recorded (target RTO 4 h).

### P18.5 Availability and alerts [ ]

- Refs: NFR-06, 15, 16 · Depends: P17.G
- Build: uptime checks, alert routing, spend alerts, runbook in `docs/RUNBOOK.md`.

### P18.G Phase gate [ ]

---

## Phase 19 — Store release and closed beta (M6, MVP done)

### P19.1 Store listings and policies [ ]

- Build: privacy policy, terms, data-safety forms, age rating, screenshots, listings for Play and App Store.

### P19.2 Release pipeline [ ]

- Build: EAS build profiles (dev, preview, production), internal track, over-the-air update channel, version tagging.

### P19.3 Closed beta [ ]

- Build: invite 50+ learners; feedback form; weekly metrics review.
- Done when: MVP acceptance in the scope doc is signed by the owner.

---

## Phases 20–30 — Full app after MVP

Each phase below starts with task `Pn.0 Spec extension`: write new FR IDs (FR-28 onward), acceptance criteria, contract and schema changes, and a threat-model update. Owner approves before any other task in the phase.

### Phase 20 — Voice diary (FR-19)

- P20.0 Spec extension · P20.1 Diary recording and opt-in retention · P20.2 Timeline UI with before/after playback · P20.3 Deletion and export coverage · P20.G

### Phase 21 — Levels 2–6 content scale-up

- P21.0 Spec extension · P21.1 Level ladder and unit templates per level · P21.2 Content QA checks (reading level, vocabulary list, audio present) · P21.3 Batch authoring workflow with review quotas · P21.4 Placement item bank for all levels · P21.G

### Phase 22 — Battle mode

- P22.0 Spec extension (fairness, matchmaking, cheating) · P22.1 ADR for realtime transport · P22.2 Match service with server-side timing and answer checks · P22.3 Battle UI from the Battle artboard · P22.4 Bot opponent when no match · P22.5 Abuse controls (no chat, report, rate limits) · P22.G

### Phase 23 — Story mode

- P23.0 Spec extension · P23.1 Branching story content model · P23.2 Story player reusing activity types · P23.3 Admin story editor · P23.G

### Phase 24 — Company seats, team and family plans

- P24.0 Spec extension · P24.1 Organisation, seats and invites schema with RLS · P24.2 Org admin dashboard (progress, usage, export) · P24.3 Seat billing and invoices · P24.4 Family plan sharing · P24.G

### Phase 25 — Certificates and level-gate exams

- P25.0 Spec extension · P25.1 Exam blueprint and item security · P25.2 Exam session with integrity checks · P25.3 Signed certificate with public verify page · P25.G

### Phase 26 — Teacher, school and parent accounts

- P26.0 Spec extension (minors' data rules first) · P26.1 Class roster and join codes · P26.2 Assignments and due dates · P26.3 Teacher progress views · P26.4 Parent view and consent · P26.G

### Phase 27 — Exam-prep track (IELTS-style)

- P27.0 Spec extension (no copyrighted test material) · P27.1 Timed practice test engine · P27.2 Speaking and writing band-style feedback with rubric · P27.3 Progress report · P27.G

### Phase 28 — Hindi UI and India payments

- P28.0 Spec extension · P28.1 Hindi strings and font · P28.2 Indian content examples · P28.3 UPI payments via the chosen gateway · P28.4 Pricing per region · P28.G

### Phase 29 — Scale and cost optimisation (ongoing)

- P29.1 Load test at 50k MAU (NFR-07) · P29.2 Caching and CDN tuning · P29.3 AI and speech cost per user dashboard, linked to the cost sheet · P29.4 Free-tier cost controls (scored lines, AI minutes) · P29.5 Database scaling plan

### Phase 30 — Learner-to-learner practice (optional)

- P30.0 Safety review: moderation, reporting, blocking, minors excluded or separated. No code until the owner approves it.

---

## Appendix A — Prompts for driving Claude

### A.1 Session start (every new task)

```
Read CLAUDE.md and PLAN.md section 0. Find the first unchecked task whose
Depends are all checked. Tell me its ID and title, then follow the
execution protocol: plan mode, files, tests, external calls with their
EXTERNAL_APIS.md entries. Do not write code until I approve the plan.
```

### A.2 After plan approval

```
Approved. Write the tests first and show them failing. Then implement
within the task scope only. Run the task's Verify commands and paste the
exact output. If anything needed is outside the task, add it to
Discovered work and stop.
```

### A.3 Finish the task

```
Use the spec-reviewer and security-reviewer subagents on this diff
against the task and its FR refs. Report correctness gaps only, skip
style. Fix the gaps, rerun Verify, tick the task in PLAN.md, add a
Progress log line, and open the PR. Then stop.
```

### A.4 Phase gate

```
Run the phase gate for Phase <n>: full test suite, migrations on an
empty database, the E2E flows listed for this phase, and a security
review of everything merged in this phase. List anything that does not
meet the gate. Do not fix in this step.
```

### A.5 Replan (when reality differs from the plan)

```
Task <id> cannot be done as written because <reason>. Propose the
smallest change to PLAN.md: split, reorder, or add a task. Show the diff
to PLAN.md only. Do not change code.
```

---

## Discovered work

(Claude adds items here instead of expanding a task. Owner moves them into a phase.)

- P0.1 placeholder tests use the built-in `node --test` because the test-runner ADR is P0.4, which depends on P0.1. After P0.4, add a small task to move tests to the chosen runner.
- TypeScript is pinned to 6.0.3, not the latest 7.x: typescript-eslint 8.75.0 supports `>=4.8.4 <6.1.0`. Revisit when typescript-eslint supports TypeScript 7.
- The owner's global `~/.claude/settings.json` had `CLAUDE_CODE_USE_BEDROCK` set, which overrode the Pro login. It was removed (backup kept as `settings.json.bak`).
- Branch protection on `main` needs 0 approvals: GitHub does not let an owner approve their own PR. PR + required checks still apply.
- Repository: github.com/Mohammad-Abdullah1997/eng_lang. Test branches `ci-red-test` and `ci-secret-test` remain on GitHub and can be deleted.
- After ADR 0001 is accepted: move the P0.1 placeholder tests from `node --test` to Vitest (one small task before Phase 1 code).
- P0.5: measure latency from Karachi to Fly.io `bom` and `sin` and to Supabase `ap-south-1` before creating production resources (ADR 0004 and 0006 risks).
- Workflow syntax was checked by tests and a YAML parse, not by actionlint (downloading its binary was not allowed in this session). Consider adding actionlint as a pinned CI step later.
- Hooks are Node scripts run in exec form (`command: "node"` + `args`), because the owner's machine is Windows and shell-form hooks there depend on Git Bash or PowerShell.

## Progress log

| Date       | Task                        | PR                                   | Notes                                                                                                                                                                                                                                                                                                                  |
| ---------- | --------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-11 | P0.1 Monorepo workspace     | initial commit (no PR: repo created) | 8 packages, strict TS 6.0.3, ESLint 10, Prettier, node --test placeholders; verify passed on a clean clone                                                                                                                                                                                                             |
| 2026-12-11 | P0.2 Claude Code guardrails | —                                    | Automated tests 8/8 on Linux and Windows. Owner checked in Claude Code v2.1.341 on Windows: `/hooks` shows PostToolUse (Edit\|Write) and Stop at project level; reading `.env` is blocked by the deny rule.                                                                                                            |
| 2026-12-11 | P0.3 CI pipeline            | #1, #2, #3                           | Green: PR #1 passed all 4 checks and was merged. Red: PR #2 (deliberate TS2322) failed `checks` on Ubuntu and Windows. Secret: PR #3 (fake key) failed `secrets`, gitleaks rule generic-api-key. #2 and #3 closed unmerged. Branch protection on `main`: PR required, 4 checks required, 0 approvals, no admin bypass. |
| 2026-12-11 | P0.4 Tooling ADRs           | —                                    | Nine ADRs (0001-0009) in `docs/adr/`, each with versions from npm and official docs read on 2026-12-11. Accepted when the owner merges the PR.                                                                                                                                                                         |
