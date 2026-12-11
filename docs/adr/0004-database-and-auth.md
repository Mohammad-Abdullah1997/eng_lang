# 0004. Database, auth and file storage: Supabase

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, Phase 2, FR-01, NFR-09, NFR-10, NFR-11

## Context

The app needs Postgres with row-level security (every table has RLS and an RLS test), phone OTP, Google and email sign-in (FR-01), private storage for audio with short-lived signed URLs (NFR-11), and daily backups (NFR-09). Learners are mostly in Pakistan and India.

## Decision

Use **Supabase** for Postgres, Auth and Storage, with `@supabase/supabase-js` 2 (2.120.0 today).

- Region: **South Asia (Mumbai), `ap-south-1`**, the closest region to Pakistan and India. Fallback: Southeast Asia (Singapore), `ap-southeast-1`.
- Plans: Free for local and staging work; **Pro** for production before the closed beta (P19), because Free projects pause after one week of inactivity and Pro adds daily backups.
- Local development uses the Supabase CLI's local stack, so tests never touch a hosted project.

## Alternatives considered

| Option                                             | Why not                                                                                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Neon (Postgres) + separate auth + separate storage | Three providers to integrate and secure instead of one; Supabase Auth already issues the JWTs that RLS checks |
| Self-hosted Postgres on the OCI server             | Backups, point-in-time recovery and patching become our job; no managed auth                                  |
| Firebase                                           | No relational model or SQL row-level security; the build guide's data model is relational                     |

## Consequences

- Pricing at the time of writing: Pro is $25 per month and includes 100,000 monthly active users, then $0.00325 per MAU; compute is billed per project (Micro $10 per month) with $10 of credits on Pro. Re-check before upgrading.
- Risk: Supabase has at times disabled creating and restoring projects in `ap-south-1` while adding capacity. Mitigation: create the production project early, keep backups exportable, and fall back to Singapore if Mumbai cannot provision.
- SMS for phone OTP comes from a separate provider configured in Supabase Auth; it is chosen in P1.4.

## References

- Supabase available regions: https://supabase.com/docs/guides/platform/regions (read 2026-12-11)
- Supabase pricing: https://supabase.com/pricing (read 2026-12-11)
- Supabase status, project lifecycle workflows disabled in some regions: https://status.supabase.com/incidents/5hq69pvqdzmm (read 2026-12-11)
