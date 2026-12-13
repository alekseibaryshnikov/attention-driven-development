# Attention-Driven Development (ADD)

**Maximize engineering outcomes per unit of human attention while preserving human understanding and control.**

ADD is a lightweight, model-independent interaction policy and optional Agent Skills for existing coding agents. It is an experimental framework, not a validated industry standard. No attention budget, fixed interview, mandatory document pipeline, runtime or model subscription is required.

## Installation (Node.js 18+)

No runtime dependencies. Install from GitHub (after the repository contains this release):

```sh
# Project scope (run at repository root)
npx --yes github:alekseibaryshnikov/attention-driven-development install
# Global user scope
npx --yes github:alekseibaryshnikov/attention-driven-development install --global
# Single agent or multiple agents
npx --yes github:alekseibaryshnikov/attention-driven-development install -a claude-code -a codex
```

After publishing to npm, the shorter equivalent will be `npx attention-driven-development install` (not published by this release). For reproducible installs pin a reviewed tag or commit, e.g. `npx --yes github:alekseibaryshnikov/attention-driven-development#v0.2.0 install` after creating that tag. For a private repository use an authenticated Git setup.

The default scope is the current project. `--project /path/to/project` selects another root. `--global` (or `-g`) selects user scope, not npm global installation. `--agent all` is the default. Use `--dry-run` to preview changes.

| Agent | Project policy / skills | Global policy / skills |
|---|---|---|
| Claude Code | `CLAUDE.md` / `.claude/skills` | `~/.claude/CLAUDE.md` / `~/.claude/skills` (respects `CLAUDE_CONFIG_DIR`) |
| Codex | `AGENTS.md` / `.agents/skills` | `~/.codex/AGENTS.md` (respects `CODEX_HOME`) / `~/.agents/skills` |
| Cursor | `.cursor/rules/add.mdc` / `.cursor/skills` | User Rules (manual) / `~/.cursor/skills` |

**Cursor global:** paste the output of `npx --yes github:alekseibaryshnikov/attention-driven-development print-policy` into Cursor Settings > Rules > User Rules. Preserve unrelated rules. Replace the managed ADD block when updating, and remove it when uninstalling. The CLI cannot verify or edit this setting. Global skills alone do not provide the always-on protocol. Restart sessions and verify loaded instructions.

### Lifecycle

Use the same package source and scope for each command:

```sh
npx --yes github:alekseibaryshnikov/attention-driven-development status -g
npx --yes github:alekseibaryshnikov/attention-driven-development update -g
npx --yes github:alekseibaryshnikov/attention-driven-development remove -g
```

The CLI tracks managed file hashes in `.add/install-state.json` (local) or `~/.attention-driven-development/install-state.json` (global). It preserves unrelated instructions outside ADD markers, refuses symlinks and modified managed content by default, and updates previously tracked files. `--force` permits replacing/removing modified managed content; review first. Identical pre-existing ADD skill files and unmodified policy blocks from any released version (including the Python installer) can be adopted. Removal leaves unrelated files and empty directories intact. The CLI does not modify Git, permissions, credentials or agent security settings. Avoid simultaneously installing global and local copies unless you need repository portability; identical rules may consume context twice. For clean experiments remove both scopes and any Cursor User Rules block. If Claude imports AGENTS.md, check for duplicated policy.

The legacy Python installer remains available for project-local compatibility; prefer the Node CLI for new installs and lifecycle management. Do not mix installers after migration.

## Use

Ask normally: “Design a minimal architecture for this service”; “Implement this feature”; “Explain the architectural changes.” Explicitly invoke `add-intent`, `add-architecture`, `add-delivery`, `add-comprehension`, `add-plantuml`, `add-product`, `add-qa` or `add-ops` if auto-discovery does not activate them. For routine tasks no skill is required.

The core filters interruptions: resolve from evidence, experiment, assume reversibly, defer, inform, or escalate. Policy-required approvals override attention optimization. Meaningful mental-model changes deserve explanation even without approval. See [protocol](core/protocol.md).

Traceability scales by risk tier. High-tier work (contracts, data ownership, money, security/privacy, irreversible data, external commitments) keeps a checkable chain from requirement to design, slice, test and evidence; standard work verifies acceptance criteria; routine work needs neither. See [traceability](skills/add-intent/references/traceability.md).

`add trace` checks that chain deterministically and exits 1 on gaps, so it can run in CI:

```sh
npx --yes github:alekseibaryshnikov/attention-driven-development trace          # coverage table + gaps
npx --yes github:alekseibaryshnikov/attention-driven-development trace --json   # for tooling
npx --yes github:alekseibaryshnikov/attention-driven-development trace --update # after re-verifying: record baseline in .add/trace-lock.json
```

**Role conveyor.** For teams, ADD extends the chain across roles: product writes `GOAL-n` (`add-product`), analysts `REQ/NFR-n` (`add-intent`), architects `ADR-n`, developers `SLICE-n`, QA `TEST-n` (`add-qa`), ops `REL-n` (`add-ops`), and product records the goal's `Outcome:` after release. Each step checks its inputs and sends gaps upstream as one question; there are no approval gates. It scales by tier: high runs the whole chain, standard needs only goal, acceptance criteria and evidence, routine needs nothing. `add trace` checks the conveyor once the repository defines its first `GOAL`; projects without goals keep the previous checks. Role skills are plain Agent Skill folders and Markdown artifacts, so non-developers can use them in Claude chat and paste artifacts into Jira or Confluence.

```mermaid
flowchart TD
  R[User request] --> P["Always-on protocol<br/>investigate, assume, defer or escalate"]
  P -. escalate .-> H["Human<br/>one decision brief"]
  H -. decision .-> P
  P --> T1["Routine<br/>no artifacts"]
  P --> T2["Standard<br/>goal, criteria, evidence"]
  P --> T3["High<br/>full conveyor"]
  subgraph C["Role conveyor: each step checks its inputs"]
    direction LR
    G["GOAL<br/>Product · add-product"] --> Q["REQ / NFR<br/>Analyst · add-intent"]
    Q --> A["ADR<br/>Architect · add-architecture"]
    A --> S["SLICE<br/>Developer · add-delivery"]
    S --> TE["TEST<br/>QA · add-qa"]
    TE --> RL["REL<br/>Ops · add-ops"]
    RL --> O["Outcome<br/>Product · metric vs target"]
    O -. next goal .-> G
  end
  T2 --> C
  T3 --> C
  C --> TR["add trace in CI<br/>exit 1 on gaps, on with first GOAL"]
  T1 --> D["Report deltas and evidence<br/>proposed vs implemented vs verified"]
  C --> D
  TR --> D
  classDef policy fill:#EEEDFE,stroke:#534AB7,color:#26215C
  classDef artifact fill:#E1F5EE,stroke:#0F6E56,color:#04342C
  classDef high fill:#FAECE7,stroke:#993C1D,color:#4A1B0C
  class P policy
  class G,Q,A,S,TE,RL,O artifact
  class T3,TR high
```

It reports uncovered requirements, assumed requirements accepted without `Approved:`, orphan slices and tests, broken links and links made stale by upstream edits since the committed baseline. It checks structure, not whether tests pass.

Architecture uses minimum viable design, C4 context/container views, selective sequence/state/domain/deployment views, lightweight ADRs, walking skeletons and executable fitness functions. Existing artifacts take precedence; no universal document set. See [view guide](skills/add-architecture/references/views.md).

## Verification

```sh
npm test
python3 -m unittest discover -s tests -v
```

Installer tests are deterministic. Behavioral evaluation scenarios in `evals/cases.json` are a starting point for actual agent runs, not measured results. See [evaluation guide](evals/README.md).

## Design references

- [Agent Skills specification](https://agentskills.io/specification)
- [C4 model](https://c4model.com/)
- [Architecture Decision Records](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html)
- [OpenAI Harness Engineering](https://openai.com/index/harness-engineering/)
- [Claude Code customization](https://code.claude.com/docs/en/skills)
- [Codex skills](https://developers.openai.com/codex/skills)
- [Cursor rules](https://cursor.com/docs/context/rules)

ADD combines these practices with an attention-first escalation policy; no claim of affiliation or comparative superiority.
