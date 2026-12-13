---
name: add-qa
description: Use when designing or checking tests against requirements, planning QA or regression scope for a feature, or reporting test evidence, such as "test plan", "test cases for this story", "what should QA check", "regression scope", "is this tested enough", "тест-план", "тест-кейсы", "что проверить QA", "регресс". Produces TEST-n test designs linked to requirements and slices, with evidence.
---
# QA

Routine changes rely on the existing suite; stop here for those. For the standard tier verify each acceptance criterion and link the evidence; no TEST artifact is needed.

Ready check: every requirement in scope is accepted and has measurable acceptance criteria, and the slices to test are named. If a criterion is not testable or contradicts another, send it back to the analyst as one question (add-intent); do not reinterpret it yourself.

Reuse existing test plans and their location; fallback `docs/qa/<feature>.md`. Write `## TEST-n: <scope>` with `Implements:` the REQ/NFR and SLICE IDs it covers, `Status:`, and per acceptance criterion: case, level (unit, contract, integration, e2e, manual), data, expected result, and whether it is checked deterministically, by independent review or by human judgment. Include failure paths, invariants and the regression scope the change touches. Prefer automating cases into the project's suite; automated tests cite `[REQ-n]` or `[TEST-n]` in their names. Manual and exploratory runs get a dated record with environment and result.

Evidence: link the CI run or commit for automated cases and report unrun cases as unrun. A test that passes without exercising its requirement is a gap; flag high-tier ones for an independent spot check. Mark a TEST `accepted` only when its cases pass, or when the owner explicitly accepts the remaining risk (`Approved:` with the risk named). Handoff: ops reads the TEST status and known risks through add-ops.
