---
name: add-comprehension
description: Use when explaining what changed or how a system works (PR or diff walkthrough, generated code, runtime flow, handover, onboarding), such as "explain the changes", "how does this work now", "walk me through", "объясни изменения", "как это работает", and after any change to boundaries, data flow or failure behavior. Keeps the human mental model with concise evidence-linked views.
---
# Comprehension

Identify what the reader needs to understand to own, change, review or operate this system. Inspect actual diff, code, tests and existing architecture views. Do not repeat the entire codebase or give a line-by-line summary.

Explain the before/after mental model, the reason, what is unchanged, failure behavior and accepted trade-offs. Provide a minimal C4/dynamic/state/domain view if clearer than text. Link relevant paths and ADRs. Distinguish implemented behavior from proposals and verified behavior. If the change violates an accepted boundary or requires material approval, escalate before proceeding; comprehension is not retroactive approval. For high-tier changes, also state which requirement IDs the change implements, which links it made `suspect`, and any behavior no requirement asked for.

Update existing architecture documentation in the same change when it materially diverges. If absent and useful, create one compact view under docs/architecture. Avoid duplicating existing sources. Use progressive disclosure: summary first, details on demand. Offer a concrete walkthrough of one critical scenario, not a quiz or mandatory acknowledgment. Ask for clarification only if it changes the explanation or action materially.
