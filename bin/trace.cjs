'use strict';
// `add trace`: deterministic check of the high-tier chain requirement → design → slice → test.
// Once a GOAL is defined, the role conveyor is checked too: GOAL → REQ/NFR → … → TEST → REL → Outcome.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const KINDS = 'REQ|NFR|ADR|SLICE|GOAL|TEST|REL';
const ID = new RegExp(`\\b(?:${KINDS})-\\d+\\b`, 'g');
const HEADING = new RegExp(`^#{1,6}\\s+((?:${KINDS})-\\d+)\\b\\s*[:.—-]?\\s*(.*)$`);
const FIELD = /^\s*(?:[-*]\s*)?\**(Implements|Status|Source|Approved|Design|Outcome)\**\s*:\**\s*(.*)$/i;
const TEST_REF = /\[((?:REQ|NFR|SLICE|TEST)-\d+)\]/g;
const TEST_PATH = /(^|[\/._-])(tests?|specs?|__tests__)([\/._-]|$)/i;
const SKIP = new Set(['.git', 'node_modules', '.add', '.claude', '.agents', '.cursor', 'dist', 'build', 'coverage', 'vendor', '.venv', '__pycache__']);
const LOCK = path.join('.add', 'trace-lock.json');
const kind = id => id.split('-')[0];
const lineAt = (text, i) => text.slice(0, i).split('\n').length;
const word = v => (v || '').trim().split(/[\s—:,;(]/)[0].toLowerCase();

function walk(dir, rel = '', out = []) {
  for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
    const r = path.join(rel, e.name), p = path.join(dir, e.name);
    if (e.isDirectory() && !SKIP.has(e.name)) walk(p, r, out);
    else if (e.isFile() && fs.statSync(p).size <= 1 << 20) out.push(r);
  }
  return out;
}

function parseMarkdown(file, text, defs, gaps) {
  let cur = null, fenced = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return; }
    if (fenced) return;
    if (/^#{1,6}\s/.test(line)) {
      cur = null;
      const m = line.match(HEADING);
      if (!m) return;
      if (defs.has(m[1])) { const d = defs.get(m[1]); gaps.push({id: m[1], file, line: i + 1, type: 'duplicate', message: `also defined at ${d.file}:${d.line}`}); return; }
      cur = {id: m[1], file, line: i + 1, title: m[2].trim(), fields: {}, hashed: [m[2].trim()]};
      defs.set(m[1], cur);
      return;
    }
    if (!cur) return;
    const f = line.match(FIELD);
    if (f) cur.fields[f[1].toLowerCase()] = f[2].trim();
    // Status/approval edits do not change what downstream artifacts implement.
    if (!f || !/^(status|approved)$/i.test(f[1])) cur.hashed.push(line.trimEnd());
  });
}

function collect(base) {
  const defs = new Map(), tests = [], gaps = [];
  for (const file of walk(base).sort()) {
    const text = fs.readFileSync(path.join(base, file), 'utf8');
    if (text.includes('\0')) continue;
    if (/\.md$/i.test(file)) parseMarkdown(file, text, defs, gaps);
    else if (TEST_PATH.test(file)) for (const m of text.matchAll(TEST_REF)) tests.push({id: m[1], file, line: lineAt(text, m.index)});
  }
  for (const d of defs.values()) {
    d.status = word(d.fields.status);
    d.source = word(d.fields.source);
    d.implements = [...new Set(d.fields.implements?.match(ID) || [])];
    d.hash = crypto.createHash('sha256').update(d.hashed.join('\n').trim()).digest('hex').slice(0, 16);
  }
  return {defs, tests, gaps};
}

function analyze(base) {
  const {defs, tests, gaps} = collect(base);
  const lockText = fs.existsSync(path.join(base, LOCK)) ? fs.readFileSync(path.join(base, LOCK), 'utf8') : null;
  const baseline = lockText ? JSON.parse(lockText).hashes || {} : null;
  const gap = (d, type, message) => gaps.push({id: d.id, file: d.file, line: d.line, type, message});
  const down = new Map([...defs.keys()].map(id => [id, []]));
  const changed = id => baseline && baseline[id] && defs.has(id) && baseline[id] !== defs.get(id).hash;

  for (const d of defs.values()) {
    if (d.status === 'superseded') continue;
    if (d.status === 'suspect') gap(d, 'suspect', 'marked suspect; re-verify');
    if (kind(d.id) === 'SLICE' && !d.implements.length) gap(d, 'orphan', 'slice implements no requirement');
    if (kind(d.id) === 'TEST' && !d.implements.length) gap(d, 'orphan', 'test design implements no requirement');
    if (kind(d.id) === 'REL' && !d.implements.length) gap(d, 'orphan', 'release implements no slice');
    for (const t of d.implements) {
      const target = defs.get(t);
      if (!target) gap(d, 'broken-link', `implements unknown ${t}`);
      else if (target.status === 'superseded') gap(d, 'broken-link', `implements superseded ${t}`);
      else down.get(t).push(d.id);
      if (changed(t)) gap(d, 'suspect', `${t} changed since last baseline; re-verify and run add trace --update`);
    }
  }
  const testsOf = new Map();
  for (const t of tests) {
    const target = defs.get(t.id);
    if (!target || target.status === 'superseded') { gaps.push({id: t.id, file: t.file, line: t.line, type: 'orphan', message: `test cites ${target ? 'superseded' : 'unknown'} ${t.id}`}); continue; }
    testsOf.set(t.id, [...(testsOf.get(t.id) || []), `${t.file}:${t.line}`]);
    if (changed(t.id)) gaps.push({id: t.id, file: t.file, line: t.line, type: 'suspect', message: `${t.id} changed since last baseline; re-verify test and run add trace --update`});
  }

  const active = k => [...defs.values()].filter(d => kind(d.id) === k && d.status !== 'superseded');
  const conveyor = active('GOAL').length > 0;
  const below = (ids, k) => [...new Set(ids.flatMap(id => down.get(id) || []).filter(id => kind(id) === k))];
  const requirements = [];
  for (const d of defs.values()) {
    if (!['REQ', 'NFR'].includes(kind(d.id)) || d.status === 'superseded') continue;
    const of = k => down.get(d.id).filter(id => kind(id) === k);
    const r = {id: d.id, file: d.file, line: d.line, status: d.status || '—', source: d.source || '—', design: of('ADR'), slices: of('SLICE'), tests: testsOf.get(d.id) || []};
    if (conveyor) {
      r.goals = d.implements.filter(id => kind(id) === 'GOAL');
      r.testDesigns = of('TEST');
      if (!r.goals.length) gap(d, 'uncovered', 'no goal (Implements: GOAL-n)');
      if (!r.testDesigns.length) gap(d, 'uncovered', 'no test design (TEST implementing it)');
    }
    const noDesign = /^none\b/i.test(d.fields.design || '');
    if (noDesign) r.design = ['none'];
    requirements.push(r);
    if (!d.source) gap(d, 'missing-source', 'no Source: stated, derived or assumed');
    if (d.status !== 'accepted') gap(d, 'not-accepted', `status ${d.status || 'missing'}`);
    else if (d.source === 'assumed' && !d.fields.approved) gap(d, 'assumed-unapproved', 'assumed requirement accepted without Approved:');
    if (!r.design.length) gap(d, 'uncovered', 'no design (ADR implementing it, or Design: none)');
    if (!r.slices.length) gap(d, 'uncovered', 'no slice implements it');
    if (!r.tests.length) gap(d, 'uncovered', 'no test cites it');
  }
  const goals = [];
  for (const d of conveyor ? active('GOAL') : []) {
    const reqs = below([d.id], 'REQ').concat(below([d.id], 'NFR'));
    const slices = below(reqs, 'SLICE');
    const releases = below(slices.concat(below(reqs, 'TEST')), 'REL');
    goals.push({id: d.id, file: d.file, line: d.line, status: d.status || '—', requirements: reqs, releases, outcome: d.fields.outcome || null});
    if (!d.source) gap(d, 'missing-source', 'no Source: stated, derived or assumed');
    if (d.status !== 'accepted') gap(d, 'not-accepted', `status ${d.status || 'missing'}`);
    if (!reqs.length) gap(d, 'uncovered', 'no requirement implements it');
    if (!releases.length) gap(d, 'uncovered', 'no release (REL implementing its slices or test designs)');
    else if (!d.fields.outcome && releases.some(id => defs.get(id).status === 'accepted')) gap(d, 'outcome-missing', 'released but no Outcome: recorded against its metric');
  }
  return {defs, requirements, gaps, baseline: !!baseline, tests: tests.length, ...(conveyor && {goals})};
}

function run(base, o) {
  const res = analyze(base);
  if (o.update) {
    const hashes = Object.fromEntries([...res.defs.values()].map(d => [d.id, d.hash]).sort());
    const p = path.join(base, LOCK);
    fs.mkdirSync(path.dirname(p), {recursive: true});
    fs.writeFileSync(p, JSON.stringify({version: 1, hashes}, null, 2) + '\n');
    console.log(`Baseline recorded for ${Object.keys(hashes).length} artifacts in ${LOCK}. Commit it with the re-verified changes.`);
    return;
  }
  const gaps = res.gaps.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  if (o.json) console.log(JSON.stringify({...(res.goals && {goals: res.goals}), requirements: res.requirements, gaps, baseline: res.baseline}, null, 2));
  else if (!res.defs.size) console.log('No traced artifacts found (headings starting with REQ-/NFR-/ADR-/SLICE-, or GOAL-/TEST-/REL-).');
  else {
    const count = k => [...res.defs.keys()].filter(id => kind(id) === k).length;
    console.log(`Trace: ${res.requirements.length} active requirements, ${count('ADR')} decisions, ${count('SLICE')} slices, ${res.tests} test citations.`);
    const table = rows => { const w = rows[0].map((_, i) => Math.max(...rows.map(r => r[i].length))); for (const r of rows) console.log(r.map((c, i) => c.padEnd(w[i])).join('  ').trimEnd()); };
    const list = a => a.join(',') || '—';
    if (res.goals) {
      console.log(`Conveyor: ${res.goals.length} goals, ${count('TEST')} test designs, ${count('REL')} releases.`);
      table([['Goal', 'Status', 'Requirements', 'Releases', 'Outcome'], ...res.goals.map(g => [g.id, g.status, list(g.requirements), list(g.releases), g.outcome ? 'recorded' : '—'])]);
      console.log('');
      table([['ID', 'Status', 'Source', 'Goal', 'Design', 'Slices', 'Test designs', 'Tests'], ...res.requirements.map(r => [r.id, r.status, r.source, list(r.goals), list(r.design), list(r.slices), list(r.testDesigns), String(r.tests.length)])]);
    } else table([['ID', 'Status', 'Source', 'Design', 'Slices', 'Tests'], ...res.requirements.map(r => [r.id, r.status, r.source, list(r.design), list(r.slices), String(r.tests.length)])]);
    console.log(gaps.length ? `\nGaps (${gaps.length}):` : '\nNo gaps.');
    for (const g of gaps) console.log(`  ${g.file}:${g.line}  ${g.id}  ${g.type}: ${g.message}`);
    if (!res.baseline) console.log('\nNo baseline: stale-link detection is off. Run `add trace --update` after verification and commit .add/trace-lock.json.');
    console.log('Structure only: passing tests must come from CI evidence.');
  }
  if (gaps.length) process.exitCode = 1;
}

module.exports = {analyze, run};
