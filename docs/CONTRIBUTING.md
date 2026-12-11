# Contributing

Work follows [`PLAN.md`](../PLAN.md): one task per pull request.

## Branches and pull requests

- Branch name: `<task-id>-<short-name>`, for example `p0-3-ci`.
- PR title: `<task-id>: <title>`, for example `P0.3: CI pipeline`.
- `main` is protected: changes arrive only through pull requests, and these checks must pass:
  - `checks (ubuntu-latest)` and `checks (windows-latest)`: install, typecheck, lint, format, tests
  - `secrets`: gitleaks scan of the full history
  - `audit`: `pnpm audit --audit-level high`

## Before opening a PR

```bash
pnpm install --frozen-lockfile
pnpm -r typecheck
pnpm lint
pnpm format:check
pnpm test
```

Paste the output in the PR description.

## Security

- Never commit secrets. `.env` files are git-ignored; use `.env.example` for variable names.
- GitHub Actions are pinned to full commit SHAs. Dependabot proposes updates weekly.
