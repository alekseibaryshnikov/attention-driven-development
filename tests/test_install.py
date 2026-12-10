import tempfile
import unittest
from pathlib import Path
from install import install, TARGETS, START

class InstallTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.project = Path(self.tmp.name)
    def test_all_and_idempotence(self):
        p = self.project / 'AGENTS.md'
        p.write_text('Existing rules\n')
        paths = install(self.project, list(TARGETS))
        before = {x:x.read_bytes() for x in paths}
        install(self.project, list(TARGETS))
        self.assertEqual(before, {x:x.read_bytes() for x in paths})
        self.assertTrue(p.read_text().startswith('Existing rules'))
        self.assertEqual(p.read_text().count(START), 1)
        for _, root in TARGETS.values():
            self.assertTrue((self.project/root/'add-architecture/SKILL.md').is_file())
    def test_dry_run(self):
        install(self.project, list(TARGETS), dry=True)
        self.assertEqual(list(self.project.iterdir()), [])
    def test_conflict_preflight(self):
        p = self.project/'.agents/skills/add-delivery/SKILL.md'
        p.parent.mkdir(parents=True)
        p.write_text('custom')
        with self.assertRaises(ValueError): install(self.project, ['claude','codex'])
        self.assertFalse((self.project/'CLAUDE.md').exists())
        self.assertEqual(p.read_text(), 'custom')
    def test_symlink(self):
        p = self.project/'AGENTS.md'
        p.symlink_to('/tmp/add-outside')
        with self.assertRaises(ValueError): install(self.project, ['codex'])
    def test_bad_markers(self):
        (self.project/'AGENTS.md').write_text(START)
        with self.assertRaises(ValueError): install(self.project, ['codex'])
