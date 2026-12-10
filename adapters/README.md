# Adapters

`install.py` generates project-local always-on instructions and copies portable Agent Skills. Claude: CLAUDE.md + .claude/skills; Codex: AGENTS.md + .agents/skills; Cursor: .cursor/rules/add.mdc (alwaysApply) + .cursor/skills. No proprietary tool calls are required. Other tools can use the same Markdown policy and standard SKILL.md directories. Agent behavior and discovery vary by version; test in a fresh session. Native permission prompts are not controlled by ADD.
