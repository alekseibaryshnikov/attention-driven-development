# Role conveyor: requirements

Feature: extend ADD from a developer framework to a tier-scaled conveyor shared by product, analysts, developers, QA and ops.
Risk tier: high (changes the ADD policy and the `add trace` artifact format other projects depend on).

## REQ-1: ADD covers every delivery role
Source: stated — user, 2026-12-13: "one in one framework for all team members, incl products, analysts, devs, ops, qa"
Status: accepted
Approved: user 2026-12-13
Acceptance: each of product, analyst, architect/dev, QA and ops owns at least one artifact type and has a skill that produces it.

## REQ-2: Each step produces an artifact the next step consumes
Source: stated — user, 2026-12-13: "each step should produce and artifact which should be used in the next step"
Status: accepted
Approved: user 2026-12-13
Acceptance: every artifact type except the first declares `Implements:` its upstream IDs; the chain is GOAL → REQ/NFR → ADR → SLICE → TEST → REL → outcome check on the GOAL.

## REQ-3: The conveyor scales by risk tier
Source: stated — user chose "Tier-scaled conveyor", 2026-12-13
Status: accepted
Approved: user 2026-12-13
Acceptance: high tier runs the full chain and `add trace` enforces it; standard tier needs only goal, acceptance criteria and verification evidence; routine work needs no conveyor artifact.

## REQ-4: Handoffs are checked by the consumer, not approved in a meeting
Source: derived — REQ-2, manifesto "No artificial gates"
Status: accepted
Approved: user 2026-12-13
Acceptance: each skill starts by checking its inputs against a short ready list; a missing or ambiguous input is escalated as one decision brief, not silently filled in.

## REQ-5: `add trace` checks the extended chain
Source: derived — REQ-2, REQ-3
Status: accepted
Approved: user 2026-12-13
Acceptance: `add trace` recognizes GOAL, TEST and REL artifacts, reports uncovered, orphan and suspect links across them, and exits 1 on gaps; tested in `tests/trace.test.cjs`.

## REQ-6: Existing traced projects keep passing
Source: assumed — agent inference; existing installs use REQ → ADR → SLICE → test only
Status: accepted
Approved: user 2026-12-13 — chose option A, conveyor checks switch on with the first GOAL
Acceptance: a repository with no GOAL, TEST or REL artifacts gets the same `add trace` result as before this change.
Reconsider if: the user wants the full conveyor mandatory for every high-tier project immediately.

## REQ-7: Non-developers can use the skills outside a coding agent
Source: assumed — product, analysts and QA rarely work in Claude Code, Codex or Cursor
Status: accepted
Approved: user 2026-12-13
Acceptance: each role skill is a plain Agent Skill folder that can be uploaded to Claude chat as-is, and its artifact is plain Markdown that can be pasted into Jira or Confluence.
Reconsider if: the team keeps these artifacts in a tool with its own format.

## NFR-1: The protocol stays short
Source: derived — manifesto "Attention is scarce"; current `core/protocol.md`
Status: accepted
Approved: user 2026-12-13
Acceptance: `core/protocol.md` grows by at most two lines; role detail lives in skills.

## SLICE-1: Conveyor checks in `add trace`
Implements: REQ-2, REQ-5, REQ-6
Status: accepted
Scope: GOAL, TEST and REL kinds, `Outcome:` field, `[TEST-n]` citations, conveyor gaps switched on by the first GOAL, both coverage tables. `bin/trace.cjs`, `tests/trace.test.cjs`.
Evidence: `npm test`; old and new checker produce identical text and JSON on a repository without GOAL (manual diff, 2026-12-13).

## SLICE-2: Role skills and policy
Implements: REQ-1, REQ-3, REQ-4, REQ-7, NFR-1
Status: accepted
Scope: `add-product`, `add-qa`, `add-ops`; ready checks and conveyor handoffs in `add-intent`, `add-architecture`, `add-delivery`; traceability reference, protocol, released-policy fixture, README, eval seeds.
Evidence: `npm test`, `python3 -m unittest`. Tier behavior and handoff quality are checked only structurally; agent behavior needs the eval seeds run in real sessions.

## Non-goals
- Replacing Jira or the team's task workflow.
- Approval gates between roles; ownership and checks only.
- Deployment automation; REL describes rollout, it does not perform it.

## Open ambiguities
- Where non-dev artifacts live when they are not in the repo (Jira, Confluence). Default: repo Markdown; link out with `Source:`.
- Whether TEST is one artifact per requirement or per test plan. Default: per test design covering one or more REQ.
