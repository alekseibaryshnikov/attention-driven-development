---
name: add-architecture
description: Establish or evolve minimum viable architecture for a new product or a change affecting system boundaries, data ownership, contracts, security, consistency, or deployment. Avoid for routine local changes.
---
# Architecture

Read the installed ADD protocol and existing architecture/intent artifacts. Determine actual vs proposed state from evidence. Identify business goals, quality attributes and hard constraints; infer only reversible defaults. Rank material uncertainties by impact, reversibility and evidence. Apply the attention policy before asking; do not conduct a comprehensive interview.

Use the smallest useful representation: C4 context and container views for a new system; component, dynamic, deployment, domain or state views only when they explain a material concern. Read `references/views.md` when producing diagrams. Reuse existing diagrams rather than duplicating. Separate current and proposed state; mark unverified claims.

For each unresolved material decision present a compact decision brief (see `references/decision.md`), request explicit approval if required, then persist the accepted choice in a lightweight ADR. Keep rejected options and accepted consequences. Do not mark proposed choices accepted without evidence of approval.

Choose a walking skeleton that exercises a real end-to-end scenario, deployment path and the riskiest assumption. Propose before implementing if a required decision is unresolved. Encode architectural constraints in independent tests, contracts or policy checks where feasible. Report what is not yet verified. Stop initial design when enough is known to deliver a safe vertical slice; defer speculative details with triggers. Update existing architecture views as implementation changes them. No document-count gate.
