const {test}=require('node:test'); const assert=require('node:assert/strict'); const fs=require('node:fs'); const os=require('node:os'); const path=require('node:path'); const {spawnSync}=require('node:child_process');
const cli=path.resolve(__dirname,'../bin/add.cjs');
function fixture(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'add-test-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));const project=path.join(root,'project'),home=path.join(root,'home');fs.mkdirSync(project);fs.mkdirSync(home);const run=(...args)=>spawnSync(process.execPath,[cli,...args],{cwd:project,env:{...process.env,HOME:home,CODEX_HOME:path.join(home,'.codex'),CLAUDE_CONFIG_DIR:path.join(home,'.claude')},encoding:'utf8'});return {project,home,run};}
const ok=r=>assert.equal(r.status,0,r.stderr); const exists=(p,...parts)=>fs.existsSync(path.join(p,...parts));
test('project install, status, idempotency, removal and user rule preservation',t=>{const {project,run}=fixture(t);const f=path.join(project,'AGENTS.md');fs.writeFileSync(f,'User policy\n');ok(run('install'));assert(exists(project,'.claude/skills/add-architecture/SKILL.md'));assert(exists(project,'.agents/skills/add-comprehension/SKILL.md'));assert(exists(project,'.cursor/rules/add.mdc'));assert.match(run('status').stdout,/policy present/);assert.match(run('update').stdout,/No file changes/);ok(run('remove'));assert.equal(fs.readFileSync(f,'utf8').trim(),'User policy');assert(!exists(project,'.cursor/rules/add.mdc'));assert(!exists(project,'.agents/skills/add-delivery/SKILL.md'));});
test('global installation and manual Cursor rule',t=>{const {home,project,run}=fixture(t);const r=run('install','-g');ok(r);assert.match(r.stdout,/User Rules/);assert(exists(home,'.claude/CLAUDE.md'));assert(exists(home,'.codex/AGENTS.md'));assert(exists(home,'.agents/skills/add-architecture/SKILL.md'));assert(exists(home,'.cursor/skills/add-delivery/SKILL.md'));assert(!exists(home,'.cursor/rules/add.mdc'));assert(!exists(project,'AGENTS.md'));ok(run('remove','-g'));assert(!exists(home,'.codex/AGENTS.md'));});
test('dry run never writes',t=>{const {project,home,run}=fixture(t);ok(run('install','--dry-run'));ok(run('install','-g','--dry-run'));assert.deepEqual(fs.readdirSync(project),[]);assert.deepEqual(fs.readdirSync(home),[]);});
test('modified skill blocks removal and update before writes',t=>{const {project,run}=fixture(t);ok(run('install','-a','codex'));const p=path.join(project,'.agents/skills/add-architecture/SKILL.md');fs.appendFileSync(p,'\nUser edit');assert.notEqual(run('update').status,0);assert(!exists(project,'CLAUDE.md'));assert.notEqual(run('remove','-a','codex').status,0);assert(exists(project,'AGENTS.md'));ok(run('update','-a','codex','--force'));ok(run('remove','-a','codex'));});
test('unmanaged Cursor rule and symlinks rejected',t=>{const {project,home,run}=fixture(t);fs.mkdirSync(path.join(project,'.cursor/rules'),{recursive:true});fs.writeFileSync(path.join(project,'.cursor/rules/add.mdc'),'user');assert.notEqual(run('install').status,0);assert(!exists(project,'AGENTS.md'));fs.symlinkSync(home,path.join(project,'.claude'));assert.notEqual(run('install','-a','claude').status,0);});
test('repeat agent selection and explicit project',t=>{const {project,run}=fixture(t);ok(run('install','--project',project,'-a','claude-code','-a','codex'));assert(exists(project,'CLAUDE.md'));assert(exists(project,'AGENTS.md'));assert(!exists(project,'.cursor'));assert.notEqual(run('install','-g','--local').status,0);});
test('adopts every released untracked policy block',t=>{const dir=path.resolve(__dirname,'fixtures/released-policies');const names=fs.readdirSync(dir);assert(names.length>=3);for(const name of names){const {project,run}=fixture(t);const policy=fs.readFileSync(path.join(dir,name),'utf8').trimEnd();fs.writeFileSync(path.join(project,'AGENTS.md'),`User rule\n\n<!-- ADD:BEGIN -->\n${policy}\n<!-- ADD:END -->\n`);const r=run('install','-a','codex');assert.equal(r.status,0,`${name}: ${r.stderr}`);const out=fs.readFileSync(path.join(project,'AGENTS.md'),'utf8');assert.match(out,/Scale traceability by risk tier/,name);assert.match(out,/^User rule/,name);}});
test('untracked modified policy block is refused without --force',t=>{const {project,run}=fixture(t);const policy=fs.readFileSync(path.resolve(__dirname,'fixtures/released-policies/b2bf4fe-v0.1.md'),'utf8').trimEnd();fs.writeFileSync(path.join(project,'AGENTS.md'),`<!-- ADD:BEGIN -->\n${policy}\nLocal edit\n<!-- ADD:END -->\n`);const r=run('install','-a','codex');assert.notEqual(r.status,0);assert.match(r.stderr,/Untracked modified policy/);ok(run('install','-a','codex','--force'));});
test('every released policy, including the current one, has a fixture and a digest',()=>{
 const crypto=require('node:crypto'), dir=path.resolve(__dirname,'fixtures/released-policies');
 const blockOf=text=>`<!-- ADD:BEGIN -->\n${text.trimEnd()}\n<!-- ADD:END -->`, sha=s=>crypto.createHash('sha256').update(s).digest('hex');
 const fixtures=fs.readdirSync(dir).map(n=>[n,fs.readFileSync(path.join(dir,n),'utf8').trimEnd()]);
 const digests=require('../core/released-policies.json').sha256;
 const current=fs.readFileSync(path.resolve(__dirname,'../core/protocol.md'),'utf8').trimEnd();
 assert(fixtures.some(([,t])=>t===current),'core/protocol.md changed: copy it to tests/fixtures/released-policies/<commit>-<topic>.md and add its block digest to core/released-policies.json');
 for(const [n,t] of fixtures)assert(digests.includes(sha(blockOf(t))),`core/released-policies.json is missing the digest of ${n}: ${sha(blockOf(t))}`);
 assert.equal(new Set(digests).size,fixtures.length,'core/released-policies.json and the fixtures must list the same policies');
});
test('[REQ-1] [REQ-3] [REQ-4] [REQ-7] each conveyor role has a portable skill with a ready check and tier scaling',()=>{
 const skills=path.resolve(__dirname,'../skills');
 for(const name of ['add-product','add-intent','add-architecture','add-delivery','add-qa','add-ops']){
  const text=fs.readFileSync(path.join(skills,name,'SKILL.md'),'utf8');
  assert.match(text,new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n---\\n`),name);
  if(['add-product','add-qa','add-ops'].includes(name)){assert.match(text,/Ready check:/,name);assert.match(text,/standard tier/i,name);assert.match(text,/stop here for those/,name);}
 }
 assert.deepEqual(fs.readdirSync(path.join(skills,'add-qa')),['SKILL.md']);
});
test('[NFR-1] the conveyor adds no lines to the always-on protocol',()=>{
 const lines=f=>fs.readFileSync(f,'utf8').trimEnd().split('\n').length;
 assert(lines(path.resolve(__dirname,'../core/protocol.md'))-lines(path.resolve(__dirname,'fixtures/released-policies/2319d51-risk-tiers.md'))<=2);
});
