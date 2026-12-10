# Loop English

An English-learning app for Urdu and Hindi speakers, focused on speaking practice: pronunciation scoring, an AI conversation tutor, spaced review and short daily lessons, in American or British English.

> Status: early development. The repository holds the workspace skeleton (plan task P0.1). Features are built task by task from [`PLAN.md`](PLAN.md).

## Repository layout

```text
apps/
  mobile      Expo app (Android and iOS)
  web         Next.js site and content admin
  api         Fastify API, generated from the OpenAPI contract
  workers     Background jobs: scoring, text-to-speech, marking
packages/
  contracts   OpenAPI contract and generated types
  db          SQL migrations and seed data
  shared      Shared schemas and utilities
  ui          Design tokens and components
docs/         Requirements, architecture, decisions
```

## Requirements

- Node.js 22.13 or later (see `.nvmrc`)
- pnpm 10.28.0 (pinned in `package.json`; `corepack enable` installs it)

## Getting started

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
```

## How this project is built

Work follows [`PLAN.md`](PLAN.md): one small task per pull request, tests written before code, and every task verified by commands whose output is attached to the PR. `main` only receives reviewed pull requests with green CI.

## License

All rights reserved. No license is granted to use, copy or distribute this code.
