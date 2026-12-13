# High-tier traceability

Applies only to the high risk tier. The goal is a chain a tool or reviewer can check, not more documents.

**Chain:** requirement (`REQ-n`/`NFR-n`) → decision or view (`ADR-nnnn`, diagram) → slice (`SLICE-n`) → test → evidence (command, CI run or commit).

**Every artifact in the chain carries:**
- stable ID;
- `Implements:` the upstream IDs it satisfies (requirements carry `Source:` instead);
- its own acceptance criteria and how each is checked: `deterministic` (test, contract, lint, CI), `independent review`, or `human judgment`;
- status: `proposed`, `accepted` (with approval link or owner), `superseded`, or `suspect`.

Tests reference IDs in brackets in their name or tag, e.g. `test("[REQ-3] rejects duplicate payout")`. Code does not need IDs.

**Machine-checkable format** (read by `add trace`):
- Define each artifact in Markdown with a heading that starts with its ID: `## REQ-3: Reject duplicate payouts`, `# ADR-0004: Idempotency keys`, `### SLICE-1: Payout happy path`. Fenced code blocks are ignored.
- Put fields on their own lines under the heading: `Source: stated — issue #12`, `Status: accepted`, `Approved: @owner 2026-12-01`, `Implements: REQ-3, NFR-1`, `Design: none — no boundary change`.
- Test files (path contains `test`, `tests`, `spec` or `__tests__`) cite IDs as `[REQ-3]`.
- ADRs without `Implements:` are outside the traced chain; slices without it are orphans.

**Coverage table:** `add trace` prints it from the artifacts; paste its output (or keep a hand-written table like this one when the CLI is unavailable):

| ID | Source | Status | Design | Slice | Test | Evidence |
|---|---|---|---|---|---|---|
| REQ-3 | stated: issue #12 | accepted | ADR-0004 | SLICE-1 | payout.test.ts `[REQ-3]` | CI run / `npm test` @abc123 |
| NFR-1 | assumed | proposed | — | — | — | not verified: awaiting acceptance |

**Done means:** no high-tier requirement without design (or explicit "none needed"), slice and passing test evidence; no orphan ADR, slice or test; no `suspect` link; no `assumed` item silently treated as accepted; every unrun check reported as unrun.

**Change propagation:** when an upstream artifact changes, mark direct downstream links `suspect` and re-verify them before claiming done. Report the suspect set as the delta for human attention. `add trace` does this from a committed baseline (`.add/trace-lock.json`): after re-verifying, run `add trace --update` and commit the lock, so the reviewer sees what was re-baselined. `add trace` checks structure only; passing tests come from CI evidence.
