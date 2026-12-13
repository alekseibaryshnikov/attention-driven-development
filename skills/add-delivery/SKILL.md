---
name: add-delivery
description: Use when building a multi-step feature, the first end-to-end slice or walking skeleton of a service, or work spanning several components, such as "implement this feature", "build the MVP", "first working slice", "реализуй фичу", "сделай MVP". Delivers verifiable vertical slices with acceptance tests, architecture checks and meaningful change summaries.
---
# Delivery

Routine fixes can use the native agent workflow; stop here for those.

Read existing intent, acceptance criteria, relevant ADRs and project instructions. Establish the smallest independently verifiable vertical slice. Use native planning when useful; do not create a separate plan document by default. Escalate unresolved material requirements before depending on them. If acceptance criteria are missing or ambiguous, use add-intent. For the high risk tier, each slice names the requirement IDs it delivers and tests carry those IDs (add-intent `references/traceability.md`). When the project uses goals, QA designs TEST artifacts from your slices (add-qa) and ops plans the REL (add-ops): name the slices and the migrations or config changes they need. Keep work within authorized scope.

Implement and test incrementally; use existing build/lint/test commands. For greenfield, exercise a real request through relevant boundaries, persistence and deployment/test environment; stub external systems explicitly when needed. Include failure paths and critical invariants. Do not weaken tests, branch protection, or security controls to achieve green status. Independent CI and human review remain authoritative.

Use architecture fitness functions for boundary rules, contracts, tenancy, idempotency and other applicable invariants. Add tests where they pay for their upkeep, not a universal checklist. Verify against acceptance criteria. For the high tier, run `add trace` when available (else update the coverage table by hand) and report only gaps (uncovered, orphan, suspect, unrun, still-assumed); have an independent reviewer check that each test actually exercises its requirement. If checks cannot run, say why and what remains uncertain. Report only meaningful deltas, evidence and residual risks; use add-comprehension if the mental model changed. Do not deploy or merge without applicable authorization.
