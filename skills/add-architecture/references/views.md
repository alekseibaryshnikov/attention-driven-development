# Architecture views — choose by question

Use Mermaid fenced blocks in Markdown by default (portable GitHub rendering); reuse Structurizr/PlantUML if already present (for PlantUML use `add-plantuml`). Mermaid flowcharts can express C4 semantics without relying on experimental C4 syntax. Every view has a title, scope, current/proposed status, legend where needed, named nodes, responsibilities and labeled directional relationships. Link code/config evidence. Never present a guessed diagram as current fact.

| View | When useful |
|---|---|
| C4 L1 context | Who uses the system, external systems, scope and trust boundaries |
| C4 L2 containers | Applications/processes/data stores, responsibilities and communication; not Docker containers by definition |
| C4 L3 components | A container has complex internals or a changed module boundary |
| C4 L4 code | Rarely; a localized mechanism needs explanation |
| Dynamic / sequence | Ordering, retries, transactions, failure or async behavior matter |
| Deployment | Runtime topology, scaling, failure domains, network or trust boundaries matter |
| Domain / ER | Entities, ownership, cardinality, tenancy or invariants matter |
| State machine | Lifecycle, illegal transitions, retries or money movement matter |
| Data-flow / threat view | Sensitive data, authorization or trust boundaries change |
| Before/after delta | Existing system changes; often more useful than a full architecture redraw |

Use consistent names across views, show protocol and intent on significant arrows, distinguish external/internal and data ownership. No secrets or real customer data. Keep diagrams readable and check against implementation. Prefer one canonical model/view per concern. Record ADR links for significant decisions. A diagram is explanatory, not proof; tests/config are evidence.

Example (illustrative C4 L2):
```mermaid
flowchart LR
  person["Operator (person)"] -->|HTTPS| api
  subgraph system["Financial monitor (system)"]
    api["API (application): validates and serves reports"]
    db[("PostgreSQL (data store): owns ledger data")]
    api -->|SQL transactions| db
  end
  api -->|HTTPS import| bank["External bank system"]
```
