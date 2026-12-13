# High-tier traceability

Applies only to the high risk tier. The goal is a chain a tool or reviewer can check, not more documents.

**Chain:** requirement (`REQ-n`/`NFR-n`) → decision or view (`ADR-nnnn`, diagram) → slice (`SLICE-n`) → test → evidence (command, CI run or commit).

**Every artifact in the chain carries:**
- stable ID;
- `Implements:` the upstream IDs it satisfies (requirements carry `Source:` instead);
- its own acceptance criteria and how each is checked: `deterministic` (test, contract, lint, CI), `independent review`, or `human judgment`;
- status: `proposed`, `accepted` (with approval link or owner), `superseded`, or `suspect`;
- the upstream revision it was verified against (commit or content hash) where practical.

Tests reference IDs in their name or tag, e.g. `test("[REQ-3] rejects duplicate payout")`. Code does not need IDs.

**Coverage table** (in the requirements file, updated by delivery):

| ID | Source | Status | Design | Slice | Test | Evidence |
|---|---|---|---|---|---|---|
| REQ-3 | stated: issue #12 | accepted | ADR-0004 | SLICE-1 | payout.test.ts `[REQ-3]` | CI run / `npm test` @abc123 |
| NFR-1 | assumed | proposed | — | — | — | not verified: awaiting acceptance |

**Done means:** no high-tier requirement without design (or explicit "none needed"), slice and passing test evidence; no orphan ADR, slice or test; no `suspect` link; no `assumed` item silently treated as accepted; every unrun check reported as unrun.

**Change propagation:** when an upstream artifact changes, mark direct downstream links `suspect` and re-verify them before claiming done. Report the suspect set as the delta for human attention.
