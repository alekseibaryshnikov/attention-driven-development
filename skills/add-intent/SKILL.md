---
name: add-intent
description: Feature request, user story or BRD: requirements and acceptance criteria before building, and traceability for high-risk work (contracts, data ownership, money, security/privacy, irreversible data, external commitments). Triggers: "what exactly should it do", "write requirements", "acceptance criteria", "does this cover the BRD", "сформулируй требования", "критерии приёмки", "трассировка". Produces small, testable, ID'd requirements with source and status, not a PRD.
---
# Intent

Routine local changes need no requirements artifact; stop here for those.

Read existing intent first (issue, BRD, specs, prior requirements, ADRs). Reuse its location and IDs; fallback `docs/requirements/<feature>.md`. Do not generate a speculative PRD or fill gaps with invented business rules. When the project uses goals (any `GOAL-n`, see add-product), each requirement carries `Implements: GOAL-n`; if no goal explains a requirement, ask product rather than inventing one.

Write each requirement as one short testable statement with a stable ID (`REQ-n` behavior, `NFR-n` quality attribute), Given/When/Then or EARS phrasing, and measurable acceptance criteria. Tag its source: `stated` (quote or link the human source), `derived` (link the stated IDs it follows from), or `assumed` (agent inference). `assumed` items are never `accepted` until a human accepts them; ask through the decision-brief format in add-architecture `references/decision.md` only when the assumption is material, otherwise record it with a reconsideration trigger. Keep explicit non-goals and an open-ambiguities list. Supersede rather than rewrite accepted requirements.

Classify the risk tier (see the installed ADD protocol). For the high tier apply `references/traceability.md`: the coverage table is the artifact a human reviews, not the prose. For the standard tier, acceptance criteria plus verification evidence suffice.

When checking conformance, run `add trace` if the ADD CLI is available, then report only gaps: uncovered or unverified requirements, orphan design/tests/code paths (scope creep), stale links, and assumed items still unaccepted. Prefer an independent check (a reviewer without the author's context, given the requirements and evidence, not the author's conclusion). Semantic adequacy of a test for a requirement is a judgment: flag high-tier ones for human spot check rather than claiming certainty.
