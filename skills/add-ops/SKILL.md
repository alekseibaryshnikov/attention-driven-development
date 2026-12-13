---
name: add-ops
description: Use when planning a release, rollout, rollback, monitoring, alerts or a runbook for a change, or checking operational readiness, such as "release plan", "how do we roll this out", "rollback plan", "alerts for this feature", "runbook", "is it ready for prod", "план релиза", "откат", "мониторинг", "готовность к проду". Produces REL-n release artifacts linked to slices and test designs.
---
# Ops

Routine changes follow the existing pipeline; stop here for those. For the standard tier note rollout and rollback in the PR or ticket; no REL artifact is needed.

Ready check: the slices are merged or ready, their TEST designs are accepted (or the owner accepted the risk), and migrations and config changes are known. If any is missing, return it upstream as one question; do not plan around a guess.

Reuse existing runbooks, pipelines and release notes; fallback `docs/ops/<release>.md`. Write `## REL-n: <release>` with `Implements:` the SLICE and TEST IDs it ships, `Status:`, and: `Rollout:` (strategy, flags, order, environments), `Rollback:` (trigger, steps, whether data changes reverse), `Data:` (migrations; call out irreversible steps), `Observability:` (metrics, alerts, SLO, dashboards, including the GOAL metric), `Runbook:` (link, or short steps for likely failures), `Owner:`.

This skill describes the release; it does not perform it. Do not deploy or change production, infrastructure or data without the applicable approval, and get explicit approval for irreversible data steps. After release, set the REL to `accepted` with evidence (deploy link, version) and tell product the goal metric is ready to measure (add-product).
