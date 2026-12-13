# High-tier traceability

Applies only to the high risk tier. The goal is a chain a tool or reviewer can check, not more documents.

**Chain:** requirement (`REQ-n`/`NFR-n`) → decision or view (`ADR-nnnn`, diagram) → slice (`SLICE-n`) → test → evidence (command, CI run or commit).

**Role conveyor:** once a project defines any goal, the chain runs across roles: goal (`GOAL-n`, product, add-product) → requirement (analyst, add-intent) → decision (architect) → slice (dev) → test design (`TEST-n`, QA, add-qa) → release (`REL-n`, ops, add-ops) → `Outcome:` recorded on the goal. Each step checks its inputs before starting and sends gaps upstream as one question; there are no approval gates between roles. Standard tier: goal, acceptance criteria and evidence only. Routine: nothing.

**Every artifact in the chain carries:**
- stable ID;
- `Implements:` the upstream IDs it satisfies (requirements carry `Source:` instead);
- its own acceptance criteria and how each is checked: `deterministic` (test, contract, lint, CI), `independent review`, or `human judgment`;
- status: `proposed`, `accepted` (with approval link or owner), `superseded`, or `suspect`.

Tests reference IDs in brackets in their name or tag, e.g. `test("[REQ-3] rejects duplicate payout")`. Code does not need IDs.

**Machine-checkable format** (read by `add trace`):
- Define each artifact in Markdown with a heading that starts with its ID: `## REQ-3: Reject duplicate payouts`, `# ADR-0004: Idempotency keys`, `### SLICE-1: Payout happy path`, and with the conveyor `## GOAL-1: ...`, `## TEST-2: ...`, `## REL-1: ...`. Fenced code blocks are ignored.
- Put fields on their own lines under the heading: `Source: stated — issue #12`, `Status: accepted`, `Approved: @owner 2026-12-01`, `Implements: REQ-3, NFR-1`, `Design: none — no boundary change`.
- Test files (path contains `test`, `tests`, `spec` or `__tests__`) cite IDs as `[REQ-3]` (or `[TEST-2]`).
- Conveyor links: REQ/NFR `Implements: GOAL-n`; TEST `Implements:` REQ/NFR and SLICE IDs; REL `Implements:` SLICE and TEST IDs; the goal gets `Outcome:` after release.
- ADRs without `Implements:` are outside the traced chain; slices without it are orphans.

**Coverage table:** `add trace` prints it from the artifacts; paste its output (or keep a hand-written table like this one when the CLI is unavailable):

| ID | Source | Status | Design | Slice | Test | Evidence |
|---|---|---|---|---|---|---|
| REQ-3 | stated: issue #12 | accepted | ADR-0004 | SLICE-1 | payout.test.ts `[REQ-3]` | CI run / `npm test` @abc123 |
| NFR-1 | assumed | proposed | — | — | — | not verified: awaiting acceptance |

**Done means:** no high-tier requirement without design (or explicit "none needed"), slice and passing test evidence; no orphan ADR, slice or test; no `suspect` link; no `assumed` item silently treated as accepted; every unrun check reported as unrun. With the conveyor also: every requirement implements a goal and has a test design, every goal has requirements and a release, and every accepted release has its goal's `Outcome:` recorded. Without any goal these checks stay off.

**Change propagation:** when an upstream artifact changes, mark direct downstream links `suspect` and re-verify them before claiming done. Report the suspect set as the delta for human attention. `add trace` does this from a committed baseline (`.add/trace-lock.json`): after re-verifying, run `add trace --update` and commit the lock, so the reviewer sees what was re-baselined. `add trace` checks structure only; passing tests come from CI evidence.
