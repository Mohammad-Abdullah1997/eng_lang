# 0006. Hosting: Fly.io in Mumbai for production, OCI server for staging

- Status: Proposed
- Date: 2026-12-11
- Refs: PLAN.md P0.4, P0.5, NFR-01, NFR-03, NFR-06, NFR-07

## Context

The API must answer in under 300 ms p95 for non-AI routes and the AI tutor must start speaking within 2.5 s (NFR-01, NFR-03). Learners are in Pakistan and India, so the servers should be in or near Mumbai, next to the database (ADR 0004). Workers are always-on processes (ADR 0005). The owner already has an Oracle Cloud (OCI) server.

## Decision

- **Production: Fly.io**, primary region **Mumbai (`bom`)**, with Singapore (`sin`) as the second region if Mumbai has capacity or routing problems. The API and the workers run as separate Fly apps from the same Docker images. Redis for BullMQ runs next to them in the same region.
- **Staging: the owner's OCI server**, running the same Docker images with Docker Compose, deployed from `main` by CI.

## Alternatives considered

| Option                                   | Cost to start                                                                                         | Why not chosen                                                                                                                                                              |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fly.io (chosen)                          | Small VM about $6.69 per month (1 shared vCPU, 1 GB) per process                                      | —                                                                                                                                                                           |
| Google Cloud Run, Mumbai (`asia-south1`) | Monthly free tier, then per-second billing (Tier 1: $0.000024 per vCPU-second while serving requests) | Very good for the request-driven API. Weaker fit for always-on BullMQ workers, which need instance-based billing; more Google Cloud setup. Kept as the fallback for the API |
| Only the OCI server for production       | Already paid for                                                                                      | One machine is a single point of failure for NFR-06 (99.5% uptime) and does not scale                                                                                       |
| Kubernetes                               | Highest                                                                                               | Too much operations work for a one-person team at this stage                                                                                                                |

## Consequences

- Risk: Fly.io users in South Asia have reported routing and capacity problems in `bom` at times. Mitigation: measure latency from Karachi in P0.5 before committing, keep the Docker images portable, and keep Cloud Run as the tested fallback for the API.
- Everything ships as Docker images, so the same image runs in staging (OCI) and production (Fly.io).
- Costs are tracked in the cost sheet; re-check prices before launch.

## References

- Fly.io regions (`bom` Mumbai, `sin` Singapore): https://fly.io/docs/reference/regions/ (read 2026-12-11)
- Fly.io small VM price, third-party summary (verify on fly.io/pricing before buying): https://getdeploying.com/flyio (read 2026-12-11)
- Fly.io community, routing from India, Sri Lanka and Pakistan: https://community.fly.io/t/anyone-using-fly-io-from-india-sri-lanka-pakistan-regions-beware-of-poor-routing/18072 (read 2026-12-11)
- Google Cloud Run pricing and locations (asia-south1 Mumbai, Tier 1): https://cloud.google.com/run/pricing and https://cloud.google.com/run/docs/locations (read 2026-12-11)
