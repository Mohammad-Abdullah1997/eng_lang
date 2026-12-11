# 0005. Background jobs: BullMQ on Redis-compatible storage

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, P3.4, NFR-08

## Context

Pronunciation scoring, text-to-speech on publish and writing marking run as background jobs. Failed jobs must retry automatically and fewer than 0.5% may be lost (NFR-08).

## Decision

Use **BullMQ 6** (6.7.13 today) with **ioredis 6** (6.1.1 today) in `apps/workers`.

- The Redis connection is created with `maxRetriesPerRequest: null`, which BullMQ requires for workers.
- The Redis server runs with `maxmemory-policy noeviction`, because other eviction policies can delete BullMQ keys.
- Production: a Redis-compatible server (Redis or Valkey) in the same region as the workers (see ADR 0006). Staging and local: a Redis container.

## Alternatives considered

| Option                                     | Why not                                                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Upstash Redis, pay-as-you-go               | BullMQ polls Redis even when idle, which adds command charges; Upstash recommends a Fixed plan for BullMQ. A Fixed plan stays an option if a managed service is preferred |
| Postgres-based queue (for example pg-boss) | Puts queue load on the same database as user requests; BullMQ has the retry, backoff and dead-letter features the plan needs                                              |
| Cloud provider queues (Pub/Sub, SQS)       | Ties the code to one cloud; harder to run the same setup locally                                                                                                          |

## Consequences

- Workers are long-running processes that keep a connection to Redis, so the hosting choice must support always-on processes.
- Redis memory and persistence settings are part of the deploy config and are checked in P18.5.

## References

- BullMQ, Connections (maxRetriesPerRequest, noeviction, compatible servers): https://docs.bullmq.io/guide/connections (read 2026-12-11)
- Upstash, BullMQ integration (polling cost, Fixed plan recommendation): https://upstash.com/docs/redis/integrations/bullmq (read 2026-12-11)
