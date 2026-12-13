const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const cli = path.resolve(__dirname, '../bin/add.cjs');

function project(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'add-trace-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const write = (rel, text) => { fs.mkdirSync(path.dirname(path.join(dir, rel)), {recursive: true}); fs.writeFileSync(path.join(dir, rel), text); };
  for (const [rel, text] of Object.entries(files)) write(rel, text);
  const run = (...args) => spawnSync(process.execPath, [cli, 'trace', ...args], {cwd: dir, encoding: 'utf8'});
  const json = () => { const r = run('--json'); return {status: r.status, ...JSON.parse(r.stdout)}; };
  return {dir, write, run, json};
}
const types = gaps => gaps.map(g => `${g.id} ${g.type}`).sort();

const complete = {
  'docs/requirements/payout.md': '# Payout\n\n## REQ-1: Reject duplicate payouts\nSource: stated — issue #12\nStatus: accepted\n\nGiven a paid key, when retried, then no second payout.\n\n## NFR-1: Payout p99 under 300 ms\n**Source:** assumed\n**Status:** accepted\n**Approved:** @owner 2026-12-01\nDesign: none — existing service meets it\n\n### SLICE-1: Idempotent payout\nImplements: REQ-1, NFR-1\n',
  'docs/architecture/adr/0001.md': '# ADR-0001: Idempotency keys\nStatus: accepted\nImplements: REQ-1\n',
  'src/payout.test.js': 'test("[REQ-1] rejects duplicate", () => {});\ntest("[NFR-1] p99", () => {});\n',
};

test('complete chain passes with a coverage table', t => {
  const p = project(t, complete);
  const r = p.run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /REQ-1\s+accepted\s+stated\s+ADR-0001\s+SLICE-1\s+1/);
  assert.match(r.stdout, /NFR-1\s+accepted\s+assumed\s+none\s+SLICE-1\s+1/);
  assert.match(r.stdout, /No gaps\./);
  assert.match(r.stdout, /No baseline/);
});

test('reports uncovered, unapproved assumptions, orphans and broken links', t => {
  const p = project(t, {
    'docs/req.md': '## REQ-1: A\nSource: stated\nStatus: accepted\n\n## REQ-2: B\nSource: assumed\nStatus: accepted\n\n## REQ-3: C\nStatus: proposed\n\n## SLICE-1: s\nImplements: REQ-1, REQ-9\n\n## SLICE-2: lonely\n',
    'docs/adr.md': '# ADR-0001: d\nImplements: REQ-1, REQ-2\n\n# ADR-0002: untraced decision\n',
    'test/a.spec.ts': '// [REQ-1] [REQ-7]\n',
    'src/main.js': '// [REQ-2] code citations are not tests\n',
  });
  const r = p.json();
  assert.equal(r.status, 1);
  assert.deepEqual(types(r.gaps), [
    'REQ-2 assumed-unapproved', 'REQ-2 uncovered', 'REQ-2 uncovered',
    'REQ-3 missing-source', 'REQ-3 not-accepted', 'REQ-3 uncovered', 'REQ-3 uncovered', 'REQ-3 uncovered',
    'REQ-7 orphan', 'SLICE-1 broken-link', 'SLICE-2 orphan',
  ]);
});

test('upstream change marks downstream suspect until re-baselined; status edits do not', t => {
  const p = project(t, complete);
  assert.match(p.run('--update').stdout, /Baseline recorded for 4 artifacts/);
  assert.ok(fs.existsSync(path.join(p.dir, '.add/trace-lock.json')));
  const req = path.join(p.dir, 'docs/requirements/payout.md');
  const text = fs.readFileSync(req, 'utf8');
  fs.writeFileSync(req, text.replace('Status: accepted\n\nGiven', 'Status: accepted (reconfirmed)\n\nGiven'));
  assert.equal(p.run().status, 0);
  fs.writeFileSync(req, text.replace('no second payout', 'no second payout within 24 h'));
  const r = p.json();
  assert.equal(r.status, 1);
  assert.deepEqual(types(r.gaps), ['ADR-0001 suspect', 'REQ-1 suspect', 'SLICE-1 suspect']);
  p.run('--update');
  assert.equal(p.run().status, 0);
});

test('ignores fenced examples and tool directories; flags duplicates', t => {
  const p = project(t, {
    'docs/req.md': '```md\n## REQ-5: example only\n```\n## REQ-1: real\nSource: stated\nStatus: proposed\n',
    'docs/other.md': '## REQ-1: again\n',
    '.claude/skills/x/SKILL.md': '## REQ-8: skill example\n',
    'node_modules/pkg/test/x.test.js': '[REQ-9]\n',
  });
  const r = p.json();
  assert.deepEqual(r.requirements.map(x => x.id), ['REQ-1']);
  assert.ok(types(r.gaps).includes('REQ-1 duplicate'));
  assert.ok(!types(r.gaps).some(g => /REQ-[589]/.test(g)));
});

test('no artifacts is a pass; global scope is rejected', t => {
  const p = project(t, {'README.md': 'nothing traced\n'});
  const r = p.run();
  assert.equal(r.status, 0);
  assert.match(r.stdout, /No traced artifacts/);
  assert.notEqual(p.run('-g').status, 0);
});
