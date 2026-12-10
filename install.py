#!/usr/bin/env python3
"""Install ADD project-local instructions and Agent Skills; no dependencies."""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
START = '<!-- ADD:BEGIN -->'
END = '<!-- ADD:END -->'
TARGETS = {'claude': ('CLAUDE.md', '.claude/skills'), 'codex': ('AGENTS.md', '.agents/skills'), 'cursor': ('.cursor/rules/add.mdc', '.cursor/skills')}

def merge(old, block):
    if START in old or END in old:
        if old.count(START) != 1 or old.count(END) != 1 or old.index(START) > old.index(END):
            raise ValueError('Invalid ADD managed markers')
        a, rest = old.split(START, 1)
        _, b = rest.split(END, 1)
        return a + block + b
    return old + ('\n\n' if old and not old.endswith('\n\n') else '') + block + '\n'

def install(project, agents, dry=False, force=False):
    project = project.resolve()
    if not project.is_dir():
        raise ValueError('Project must be an existing directory')
    policy = (ROOT / 'core/protocol.md').read_text()
    block = START + '\n' + policy.rstrip() + '\n' + END
    writes = {}
    def safe(path):
        if not path.resolve().is_relative_to(project) or any(p.is_symlink() for p in [path, *path.parents] if p != project and p.is_relative_to(project)):
            raise ValueError(f'Unsafe symlink: {path}')
        return path
    for agent in agents:
        instruction, skillroot = TARGETS[agent]
        p = safe(project / instruction)
        old = p.read_text() if p.exists() else ''
        if agent == 'cursor' and old and START not in old:
            raise ValueError(f'Existing unmanaged Cursor rule: {p}')
        if agent == 'cursor' and not old:
            old = '---\ndescription: ADD attention and engineering policy\nalwaysApply: true\n---\n\n'
        writes[p] = merge(old, block)
        for source in sorted((ROOT / 'skills').rglob('*')):
            if not source.is_file():
                continue
            target = safe(project / skillroot / source.relative_to(ROOT / 'skills'))
            content = source.read_text()
            if target.exists() and target.read_text() != content and not force:
                raise ValueError(f'Conflicting skill file: {target}; review and use --force if intended')
            writes[target] = content
    for path, content in writes.items():
        if path.exists() and path.read_text() == content:
            continue
        print(('Would write ' if dry else 'Write ') + str(path.relative_to(project)))
        if not dry:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content)
    return writes

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--project', type=Path, default=Path.cwd())
    p.add_argument('--agent', choices=[*TARGETS, 'all'], default='all')
    p.add_argument('--dry-run', action='store_true')
    p.add_argument('--force', action='store_true')
    args = p.parse_args()
    try:
        install(args.project, list(TARGETS) if args.agent == 'all' else [args.agent], args.dry_run, args.force)
    except (ValueError, OSError) as e:
        p.exit(1, f'ADD: {e}\n')

if __name__ == '__main__':
    main()
