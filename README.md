# Attention-Driven Development (ADD)

**Maximize engineering outcomes per unit of human attention while preserving human understanding and control.**

ADD is a lightweight, model-independent interaction policy and optional Agent Skills for existing coding agents. It is an experimental framework, not a validated industry standard. No attention budget, fixed interview, mandatory document pipeline, runtime or model subscription is required.

## Install into a project

Python 3.9+; no dependencies. From this checkout:

```sh
python3 install.py --project /path/to/project --agent all --dry-run
python3 install.py --project /path/to/project --agent all
```

Use `--agent claude`, `codex`, or `cursor` to target one tool. Re-run to update managed files; existing instructions are preserved outside managed markers. Conflicting skill files are rejected rather than overwritten. `--force` permits replacing differing skill files only (review first). Restart the agent session and inspect its loaded project rules. For other agents, install the core policy in their always-on instructions and copy the skills to their supported discovery path.

The installer writes the core policy into AGENTS.md, CLAUDE.md and/or a Cursor always-on rule, with agent-specific skill copies. No global settings, credentials, permissions, Git commits or network calls are changed. If Claude already imports AGENTS.md, it may receive duplicate rules; remove the redundant managed block or use the existing import. Inspect git diff before committing. The framework is advisory; enforce real security with native sandbox, approval settings, CI and branch protections.

## Use

Ask normally: “Design a minimal architecture for this service”; “Implement this feature”; “Explain the architectural changes.” Explicitly invoke `add-architecture`, `add-delivery`, `add-comprehension` or `add-plantuml` if auto-discovery does not activate them. For routine tasks no skill is required.

The core filters interruptions: resolve from evidence, experiment, assume reversibly, defer, inform, or escalate. Policy-required approvals override attention optimization. Meaningful mental-model changes deserve explanation even without approval. See [protocol](core/protocol.md).

Architecture uses minimum viable design, C4 context/container views, selective sequence/state/domain/deployment views, lightweight ADRs, walking skeletons and executable fitness functions. Existing artifacts take precedence; no universal document set. See [view guide](skills/add-architecture/references/views.md).

## Verification

```sh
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
