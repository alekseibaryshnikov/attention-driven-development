---
name: add-delivery
description: Deliver a complex feature or walking skeleton incrementally with executable acceptance evidence, architecture checks, and meaningful change summaries. Routine fixes can use native agent workflow.
---
# Delivery

Read existing intent, acceptance criteria, relevant ADRs and project instructions. Establish the smallest independently verifiable vertical slice. Use native planning when useful; do not create a separate plan document by default. Escalate unresolved material requirements before depending on them. Keep work within authorized scope.

Implement and test incrementally; use existing build/lint/test commands. For greenfield, exercise a real request through relevant boundaries, persistence and deployment/test environment; stub external systems explicitly when needed. Include failure paths and critical invariants. Do not weaken tests, branch protection, or security controls to achieve green status. Independent CI and human review remain authoritative.

Use architecture fitness functions for boundary rules, contracts, tenancy, idempotency and other applicable invariants. Add tests where they pay for their upkeep, not a universal checklist. Verify against acceptance criteria. If checks cannot run, say why and what remains uncertain. Report only meaningful deltas, evidence and residual risks; use add-comprehension if the mental model changed. Do not deploy or merge without applicable authorization.
