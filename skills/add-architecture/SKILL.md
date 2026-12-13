---
name: add-architecture
description: Use when designing a new service or system, or changing boundaries, APIs/contracts, data ownership, storage, security or deployment, such as "design the architecture", "new service", "add a queue/DB", "change the API", "write an ADR", "спроектируй архитектуру", "новый сервис", "меняем контракт". Produces minimum viable architecture, C4 views, decision briefs and lightweight ADRs.
---
# Architecture

For a routine local change that touches no boundary, contract, data ownership, security or deployment concern, stop here and use the native workflow.

Read the installed ADD protocol and existing architecture/intent artifacts. Ready check: the requirements a decision depends on are accepted or explicitly assumed; otherwise clarify them with add-intent first. Determine actual vs proposed state from evidence. Identify business goals, quality attributes and hard constraints; infer only reversible defaults. Rank material uncertainties by impact, reversibility and evidence. Apply the attention policy before asking; do not conduct a comprehensive interview.

Use the smallest useful representation: C4 context and container views for a new system; component, dynamic, deployment, domain or state views only when they explain a material concern. Read `references/views.md` when producing diagrams. Reuse existing diagrams rather than duplicating. Separate current and proposed state; mark unverified claims.

For each unresolved material decision present a compact decision brief (see `references/decision.md`), request explicit approval if required, then persist the accepted choice in a lightweight ADR. Keep rejected options and accepted consequences. Do not mark proposed choices accepted without evidence of approval. For the high risk tier, each ADR and changed view lists `Implements:` requirement IDs, and every high-tier NFR is addressed by a decision or explicitly deferred (add-intent `references/traceability.md`).

Choose a walking skeleton that exercises a real end-to-end scenario, deployment path and the riskiest assumption. Propose before implementing if a required decision is unresolved. Encode architectural constraints in independent tests, contracts or policy checks where feasible. Report what is not yet verified. Stop initial design when enough is known to deliver a safe vertical slice; defer speculative details with triggers. Update existing architecture views as implementation changes them. No document-count gate.
