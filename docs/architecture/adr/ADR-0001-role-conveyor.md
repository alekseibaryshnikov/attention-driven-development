# ADR-0001: Tier-scaled role conveyor

Status: accepted
Approved: user 2026-12-13 — rollout option A (on with first GOAL)
Implements: REQ-1, REQ-2, REQ-3, REQ-4, REQ-5, REQ-6, REQ-7, NFR-1

## Context
ADD today serves coding agents only: `add-intent` (requirements), `add-architecture`, `add-delivery`, `add-comprehension`, `add-plantuml`. Product, QA and ops have no artifact of their own, and the high-tier chain stops at test evidence. The team wants one conveyor across roles, scaled by risk tier (REQ-3).

## Decision
**Artifacts, owners and skills.** Same Markdown heading format `add trace` already reads (`## GOAL-1: ...`, fields on their own lines).

| Step | ID | Owner | Skill | Contains | Consumes |
|---|---|---|---|---|---|
| 1 | `GOAL-n` | Product | `add-product` (new) | problem, outcome, success metric, non-goals | — |
| 2 | `REQ-n` / `NFR-n` | Analyst | `add-intent` (extended) | testable requirement, acceptance criteria | GOAL |
| 3 | `ADR-n` | Architect | `add-architecture` | decision, views | REQ/NFR |
| 4 | `SLICE-n` | Dev | `add-delivery` | vertical slice, code, unit tests | REQ/NFR (+ ADR) |
| 5 | `TEST-n` | QA | `add-qa` (new) | test design per requirement, types, evidence | REQ/NFR, SLICE |
| 6 | `REL-n` | Ops | `add-ops` (new) | rollout, rollback, alerts/SLO, runbook link | SLICE, TEST |
| 7 | `Outcome:` field on GOAL | Product | `add-product` | metric result after release | REL |

**Handoff contract (REQ-4).** Each skill opens with a ready list for its inputs (e.g. QA: every REQ has measurable acceptance criteria and a delivered SLICE). Missing input is escalated as one decision brief to the upstream owner. No approval step is added.

**Tiers (REQ-3).**

| Tier | Required |
|---|---|
| High | Full chain GOAL → REL, `add trace` in CI, Outcome recorded |
| Standard | GOAL (one line is enough) → acceptance criteria → verification evidence; other steps only if useful |
| Routine | Nothing |

**`add trace` (REQ-5, REQ-6).** Add kinds GOAL, TEST, REL. Conveyor checks switch on only when the repository defines at least one GOAL: then each high-tier REQ needs a GOAL, each REQ needs a TEST, each GOAL needs a REL and, once its REL is accepted, an `Outcome:`. Repositories without GOAL get today's checks unchanged. Tests may cite `[TEST-n]` as well as `[REQ-n]`.

**Protocol (NFR-1).** Extend the traceability bullet's chain and the skill list in `core/protocol.md`; manifesto unchanged, since consumer checks are not gates.

**Non-dev entry (REQ-7).** Role skills are plain Agent Skill folders, uploadable to Claude chat; artifacts are Markdown that pastes into Jira or Confluence. Installer support for non-coding clients is deferred.

## Consequences
- Three new skills, extended `add-intent`, `add-delivery`, `trace.cjs`, protocol text and README; new released-policy fixture for adoption.
- Policy text changes, so every installed project sees a managed-block update on `add update`.
- Teams that keep goals in Jira must mirror the GOAL ID into the repo to get trace coverage.

## Alternatives
- **Mandatory conveyor checks for all high-tier repos** (no GOAL opt-in): stricter, but breaks every existing traced project on update (violates REQ-6).
- **Config flag `.add/conveyor.json`** instead of GOAL detection: explicit, but one more file to maintain; revisit if GOAL detection misfires.
- **One `add-role` skill with per-role sections**: fewer folders, but loads everything for every role and triggers poorly.

## Validation
`npm test` covers new kinds, opt-in switch and backward compatibility (fixture repo without GOAL keeps its output). `evals/cases.json` gains one scenario per new skill.

## Revisit if
GOAL detection proves too implicit, or the team wants artifacts stored outside the repo.
