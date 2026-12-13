---
name: add-product
description: Use when framing a product goal, outcome or success metric before requirements, or checking after release whether a change met its goal, such as "what problem are we solving", "define the success metric", "product brief", "did it work after release", "сформулируй цель", "метрика успеха", "продуктовая гипотеза", "сработало ли после релиза". Produces a small GOAL-n with problem, metric and non-goals, and records its Outcome after release.
---
# Product

Routine changes need no goal; stop here for those. For the standard tier one goal line with its metric is enough.

Ready check: a problem from a human source (issue, research, OKR, customer evidence) and an owner. If either is unclear, escalate one decision brief (add-architecture `references/decision.md`); do not invent a business case or a target.

Reuse the location and IDs of existing goals; fallback `docs/goals/<feature>.md`. Write each goal as `## GOAL-n: <outcome>` with fields on their own lines: `Source:` (`stated`, `derived` or `assumed`, as in add-intent), `Status:`, `Owner:`, `Problem:` (who, what pain, evidence), `Metric:` (baseline, target, how and when measured), `Non-goals:`. Assumed goals stay `proposed` until a human accepts them. Keep it plain Markdown that pastes into Jira or Confluence; when the goal lives there, keep the ID in the repo with `Source:` linking to it.

Handoff: analysts turn the goal into requirements with add-intent; each REQ/NFR carries `Implements: GOAL-n`.

After release (an accepted REL, see add-ops), measure the metric and record `Outcome:` on the goal with the value, date and evidence link. If the target is missed, say so and give the owner the choice: iterate, roll back or stop. Do not move the target afterwards; supersede the goal instead.
