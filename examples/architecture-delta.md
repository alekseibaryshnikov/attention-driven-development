# Example: architecture delta (illustrative, not implementation evidence)

**Status:** proposed. Analytics currently reads the finance module synchronously. A proposed event-based projection would remove that dependency, but introduce lag. Do not implement until the consistency trade-off is accepted.

```mermaid
flowchart LR
  subgraph Before
    A[Analytics] -->|Synchronous read| F[Finance]
  end
  subgraph Proposed
    F2[Finance] -->|Committed events| P[Analytics projection]
    A2[Analytics] -->|Read| P
  end
```

**Decision:** Can reports tolerate stale data? Recommend retaining synchronous reads until a business latency bound is agreed. Evidence needed: existing report SLA and a failure/replay test. No approval inferred.

If accepted, link the ADR and test out-of-order events, duplicate delivery and reconciliation. Update the actual C4 component and dynamic views only when they differ materially.
