# Loop English

English-learning app for Urdu and Hindi speakers. pnpm monorepo: `apps/{mobile,web,api,workers}`, `packages/{contracts,db,shared,ui}`.

# Before any task

Read `PLAN.md` section 0 and follow its execution protocol: one task at a time, plan first, tests first, stop after the task.

# Sources of truth

- Requirements: `docs/PRD.md` (FR-xx, NFR-xx). Build only what the task's refs say.
- API: `packages/contracts/openapi.yaml`. Never add an endpoint, field or status code outside it.
- Database: `packages/db/migrations/`. Never edit an applied migration; add a new one.
- External APIs: `docs/EXTERNAL_APIS.md`. Use only calls and fields listed there and present in the installed SDK types.
- Decisions: `docs/adr/`. A choice not covered by an ADR is proposed as a new ADR first.
- If a source does not answer a question, write `OPEN QUESTION` or `BLOCKED: <question>`. Never guess.

# Commands

- Install: `pnpm install --frozen-lockfile`
- Typecheck: `pnpm -r typecheck`
- Lint: `pnpm lint`
- Test: `pnpm test`
- Format: `pnpm format`

# Rules

- Write a failing test first, show it failing, then write the code.
- Do not change a test to make it pass without the owner's approval.
- Keep a task's diff under about 400 changed lines; propose a split if it needs more.
- Secrets only from environment variables. Azure and Claude keys never in the mobile app or logs.
- Every new route has auth and input validation. Every new table has RLS and an RLS test.
- When done, paste the exact commands you ran and their output.
- Work you discover outside the task goes under "Discovered work" in `PLAN.md`, not into the code.

# Environment

- Owner's machine is Windows. Use Node scripts, not Bash-only syntax, in hooks and package scripts.
- Personal preferences go in `CLAUDE.local.md` (git-ignored).
