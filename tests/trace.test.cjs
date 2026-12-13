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
// Fixture citations are built at runtime so `add trace` on this repo does not count them as evidence.
const c = id => '[' + id + ']';
const types = gaps => gaps.map(g => `${g.id} ${g.type}`).sort();

const complete = {
  'docs/requirements/payout.md': '# Payout\n\n## REQ-1: Reject duplicate payouts\nSource: stated — issue #12\nStatus: accepted\n\nGiven a paid key, when retried, then no second payout.\n\n## NFR-1: Payout p99 under 300 ms\n**Source:** assumed\n**Status:** accepted\n**Approved:** @owner 2026-12-01\nDesign: none — existing service meets it\n\n### SLICE-1: Idempotent payout\nImplements: REQ-1, NFR-1\n',
  'docs/architecture/adr/0001.md': '# ADR-0001: Idempotency keys\nStatus: accepted\nImplements: REQ-1\n',
  'src/payout.test.js': `test("${c('REQ-1')} rejects duplicate", () => {});\ntest("${c('NFR-1')} p99", () => {});\n`,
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
    'test/a.spec.ts': `// ${c('REQ-1')} ${c('REQ-7')}\n`,
    'src/main.js': `// ${c('REQ-2')} code citations are not tests\n`,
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
    'node_modules/pkg/test/x.test.js': `${c('REQ-9')}\n`,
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

const conveyor = {
  'docs/goals.md': '## GOAL-1: Fewer payout complaints\nSource: stated — Q1 OKR\nStatus: accepted\nMetric: complaints per 1k payouts below 2\nOutcome: 1.4 per 1k after 30 days\n',
  'docs/requirements/payout.md': '## REQ-1: Reject duplicate payouts\nSource: derived — GOAL-1\nStatus: accepted\nImplements: GOAL-1\n\n### SLICE-1: Idempotent payout\nImplements: REQ-1\n',
  'docs/architecture/adr/0001.md': '# ADR-0001: Idempotency keys\nStatus: accepted\nImplements: REQ-1\n',
  'docs/qa/payout.md': '## TEST-1: Duplicate payout cases\nStatus: accepted\nImplements: REQ-1, SLICE-1\n',
  'docs/ops/release.md': '## REL-1: Payout v2 rollout\nStatus: accepted\nImplements: SLICE-1, TEST-1\nRollback: feature flag payout_v2\n',
  'src/payout.test.js': `test("${c('REQ-1')} ${c('TEST-1')} rejects duplicate", () => {});\n`,
};

test('[REQ-2] [REQ-5] full conveyor GOAL to REL with outcome passes and prints both tables', t => {
  const p = project(t, conveyor);
  const r = p.run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /Conveyor: 1 goals, 1 test designs, 1 releases\./);
  assert.match(r.stdout, /GOAL-1\s+accepted\s+REQ-1\s+REL-1\s+recorded/);
  assert.match(r.stdout, /REQ-1\s+accepted\s+derived\s+GOAL-1\s+ADR-0001\s+SLICE-1\s+TEST-1\s+1/);
  const j = p.json();
  assert.deepEqual(j.goals.map(g => [g.id, g.releases]), [['GOAL-1', ['REL-1']]]);
});

test('[REQ-5] conveyor gaps: missing goal, test design, release, outcome and orphans', t => {
  const p = project(t, {
    ...conveyor,
    'docs/goals.md': conveyor['docs/goals.md'].replace(/Outcome:.*\n/, '') + '\n## GOAL-2: Unused goal\nSource: stated\nStatus: accepted\n',
    'docs/requirements/extra.md': '## REQ-2: No goal, no test design\nSource: stated\nStatus: accepted\nDesign: none\n\n### SLICE-2: s\nImplements: REQ-2\n',
    'docs/qa/orphan.md': '## TEST-2: floating\n',
    'docs/ops/orphan.md': '## REL-2: floating\n',
    'src/extra.test.js': `${c('REQ-2')}\n`,
  });
  const r = p.json();
  assert.equal(r.status, 1);
  assert.deepEqual(types(r.gaps), [
    'GOAL-1 outcome-missing', 'GOAL-2 uncovered', 'GOAL-2 uncovered',
    'REL-2 orphan', 'REQ-2 uncovered', 'REQ-2 uncovered', 'TEST-2 orphan',
  ]);
});

test('[REQ-5] a changed goal makes its requirements suspect', t => {
  const p = project(t, conveyor);
  p.run('--update');
  const f = path.join(p.dir, 'docs/goals.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('below 2', 'below 1'));
  assert.deepEqual(types(p.json().gaps), ['REQ-1 suspect']);
});

test('[REQ-6] without a GOAL the output and JSON keep the pre-conveyor shape', t => {
  const p = project(t, {...complete, 'docs/qa/x.md': '## TEST-1: design without goal\nImplements: REQ-1\n'});
  const r = p.run();
  assert.equal(r.status, 0, r.stdout);
  assert.doesNotMatch(r.stdout, /Conveyor|Goal|Test designs/);
  assert.match(r.stdout, /^ID\s+Status\s+Source\s+Design\s+Slices\s+Tests$/m);
  const j = p.json();
  assert.equal(j.goals, undefined);
  assert.deepEqual(Object.keys(j.requirements[0]), ['id', 'file', 'line', 'status', 'source', 'design', 'slices', 'tests']);
});
