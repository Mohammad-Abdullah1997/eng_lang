# 0003. API framework: Fastify 5

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, P3.1, NFR-01, NFR-10

## Context

The API serves the mobile and web apps from one OpenAPI contract (`packages/contracts/openapi.yaml`). Requests must be validated against the contract, logs must be structured without personal data, and p95 latency for non-AI routes must stay under 300 ms (NFR-01).

## Decision

Use **Fastify 5** (5.12.9 today) on Node 22. Route schemas are JSON Schema taken from the contract, so request validation and response shapes come from one source. Logging uses Fastify's built-in pino logger with a redaction list for tokens, phone numbers and audio URLs.

## Alternatives considered

| Option                             | Why not                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Express                            | No built-in schema validation or typed routes; slower                                                   |
| NestJS                             | Heavier framework; decorators add concepts the project does not need                                    |
| Next.js route handlers for the API | Couples the API to the web app's deploys and runtime; workers and mobile need a separate service anyway |

## Consequences

- Fastify 5 supports Node 20 and later; our Node 22 baseline is inside that range.
- Fastify 5 requires full JSON Schema (with `type`) for querystring, params, body and responses, which matches generating schemas from OpenAPI.
- The tool that turns the contract into route schemas and TypeScript types is chosen in P1.3 and recorded in a new ADR.

## References

- Fastify V5 migration guide (Node.js v20+, full JSON Schema requirement): https://fastify.dev/docs/latest/Guides/Migration-Guide-V5/ (read 2026-12-11)
- Fastify LTS policy: https://fastify.dev/docs/latest/Reference/LTS/ (read 2026-12-11)
