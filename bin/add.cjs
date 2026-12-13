#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const {parseArgs} = require('node:util');
const root = path.resolve(__dirname, '..');
const policy = fs.readFileSync(path.join(root, 'core/protocol.md'), 'utf8').trimEnd();
const START = '<!-- ADD:BEGIN -->', END = '<!-- ADD:END -->';
const block = `${START}\n${policy}\n${END}`;
const header = '---\ndescription: ADD attention and engineering policy\nalwaysApply: true\n---\n\n';
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
// sha256 of policy blocks written by released versions (v0.1 b2bf4fe, v0.2 79f5ae2, e52e431).
// When core/protocol.md changes, add the previous block's digest here and its text to tests/fixtures/released-policies/.
const released = new Set(['fba37d482d87d9f89212daee75c4c02d51c4f4343fbbe74f583a52a4bb723819','77cd8ccf93e8639907b6b8772e7668644deb1c5e93156d2d71e05410c81e4781','cb99097d073dfb8244cb660472e9f3c8bb80fb414e708148018773d16e6d586c']);
const known = text => text === block || released.has(digest(text));
const read = p => fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
const help = `ADD — Attention-Driven Development\nUsage: add [install|update|remove|status|print-policy|trace] [options]\n  -g, --global       Install in user scope (default: project)\n  --local            Explicit project scope\n  -a, --agent NAME   claude, claude-code, codex, cursor, all (repeatable)\n  --project PATH     Project root (default: current directory)\n  --dry-run          Preview changes\n  --force            Replace conflicting managed ADD content (not unrelated rules)\n  trace              Check requirement → design → slice → test links (exit 1 on gaps)\n  --json             trace: machine-readable output\n  --update           trace: record re-verified baseline in .add/trace-lock.json\n  -h, --help         Show help\n  -v, --version      Show version`;
let trusted = [];
function safe(p) {
  p = path.resolve(p);
  for(let q = p; !trusted.includes(q); q = path.dirname(q)) {
    try { if(fs.lstatSync(q).isSymbolicLink()) throw Error(`Refusing symlink: ${q}`); }
    catch(e) { if(e.code !== 'ENOENT') throw e; }
    if(path.dirname(q) === q) break;
  }
  return p;
}
function files(dir, prefix='') {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => {
    const rel=path.join(prefix,e.name), p=path.join(dir,e.name);
    if(e.isSymbolicLink()) throw Error(`Unexpected package symlink: ${p}`);
    return e.isDirectory() ? files(p,rel) : e.isFile() ? [rel] : [];
  });
}
function bounds(text) {
  const a=text.indexOf(START), b=text.indexOf(END);
  if(a===-1 && b===-1) return null;
  if(a<0 || b<a || text.indexOf(START,a+START.length)!==-1 || text.indexOf(END,b+END.length)!==-1) throw Error('Invalid ADD markers');
  return [a,b+END.length];
}
function main(){
 const {values:o,positionals:p}=parseArgs({allowPositionals:true,options:{global:{type:'boolean',short:'g'},local:{type:'boolean'},agent:{type:'string',short:'a',multiple:true},project:{type:'string'},'dry-run':{type:'boolean'},force:{type:'boolean'},json:{type:'boolean'},update:{type:'boolean'},help:{type:'boolean',short:'h'},version:{type:'boolean',short:'v'}}});
 if(o.help){console.log(help);return;} if(o.version){console.log(require('../package.json').version);return;}
 const cmd=p[0]||'install'; if(p.length>1 || !['install','update','remove','status','print-policy','trace'].includes(cmd)) throw Error(help);
 if(cmd==='print-policy'){console.log(block);return;}
 if(cmd==='trace'){if(o.global||o.agent)throw Error('trace runs on a project; use --project');const base=path.resolve(o.project||process.cwd());if(!fs.statSync(base).isDirectory())throw Error('Project must be a directory');require('./trace.cjs').run(base,o);return;}
 if(o.global && (o.local||o.project)) throw Error('Choose global or project scope');
 let agents=[...new Set((o.agent||['all']).flatMap(a=>a==='all'?['claude','codex','cursor']:[a==='claude-code'?'claude':a]))];
 if(agents.some(a=>!['claude','codex','cursor'].includes(a))) throw Error('Unknown agent');
 const home=os.homedir(), base=path.resolve(o.project||process.cwd()), g=!!o.global;
 if(!g && !fs.statSync(base).isDirectory()) throw Error('Project must be a directory');
 trusted=[path.resolve(home),base];
 const targets={claude:g?[path.join(process.env.CLAUDE_CONFIG_DIR||path.join(home,'.claude'),'CLAUDE.md'),path.join(process.env.CLAUDE_CONFIG_DIR||path.join(home,'.claude'),'skills')]:[path.join(base,'CLAUDE.md'),path.join(base,'.claude/skills')],codex:g?[path.join(process.env.CODEX_HOME||path.join(home,'.codex'),'AGENTS.md'),path.join(home,'.agents/skills')]:[path.join(base,'AGENTS.md'),path.join(base,'.agents/skills')],cursor:g?[null,path.join(home,'.cursor/skills')]:[path.join(base,'.cursor/rules/add.mdc'),path.join(base,'.cursor/skills')]};
 const stateDir=g?path.join(home,'.attention-driven-development'):path.join(base,'.add');
 const manifest=safe(path.join(stateDir,'install-state.json'));
 const state=JSON.parse(read(manifest)||'{"agents":{}}');
 const ops=new Map(), notes=[];
 function change(p,next){p=safe(p); const old=read(p); if(old!==next)ops.set(p,next);}
 for(const a of agents){
  const [rule,skillroot]=targets[a], prev=state.agents[a]||{files:{}};
  const next={files:{}};
  const rels=files(path.join(root,'skills'));
  if(cmd==='status'){
   const ruleStatus=rule?(bounds(read(safe(rule))||'')?'present':'missing'):'manual User Rules (not verifiable)';
   const count=rels.filter(r=>read(safe(path.join(skillroot,r)))===read(path.join(root,'skills',r))).length;
   console.log(`${a}: policy ${ruleStatus}; ${count}/${rels.length} skill files match package; ${state.agents[a]?'tracked':'untracked'}`);continue;
  }
  const removing=cmd==='remove';
  if(rule){
   const old=read(safe(rule)), s=old||'', span=bounds(s), existing=span?s.slice(...span):null;
   if(existing && prev.ruleHash && digest(existing)!==prev.ruleHash && !known(existing) && !o.force) throw Error(`Modified ADD policy: ${rule}`);
   if(removing){
    if(span){if(!prev.ruleHash && !known(existing) && !o.force) throw Error(`Untracked modified policy: ${rule}`);
     let out=s.slice(0,span[0])+s.slice(span[1]);
     change(rule,(out.trim()===''||(a==='cursor'&&out.trim()===header.trim()))?null:out);
    }
   }else{
    if(a==='cursor'&&old!==null&&!span) throw Error(`Unmanaged Cursor rule: ${rule}`);
    if(existing&&!prev.ruleHash&&!known(existing)&&!o.force) throw Error(`Untracked modified policy: ${rule}`);
    const out=span?s.slice(0,span[0])+block+s.slice(span[1]):(old===null&&a==='cursor'?header:s+(s&&!s.endsWith('\n\n')?'\n\n':''))+block+'\n';
    change(rule,out);next.ruleHash=digest(block);
   }
  }else notes.push(removing?'Cursor global: remove the ADD managed block from Settings > Rules > User Rules manually.':'Cursor global: skills installed; paste the output of `add print-policy` into Settings > Rules > User Rules. Replace any previous ADD block on updates.');
  for(const r of new Set([...rels,...Object.keys(prev.files||{})])){
   if(path.isAbsolute(r)||r.split(/[\\/]/).includes('..')||!r.startsWith('add-'))throw Error('Invalid manifest skill path');
   const dest=safe(path.join(skillroot,r)), old=read(dest), src=rels.includes(r)?read(path.join(root,'skills',r)):null;
   if(removing||src===null){
    if(old!==null&&(prev.files[r]||old===src)){
     if(digest(old)!==prev.files[r]&&old!==src&&!o.force)throw Error(`Modified skill: ${dest}`);
     change(dest,null);
    }
   }else{
    if(old!==null&&old!==src&&digest(old)!==prev.files[r]&&!o.force)throw Error(`Conflicting skill: ${dest}`);
    change(dest,src);next.files[r]=digest(src);
   }
  }
  if(removing)delete state.agents[a];else state.agents[a]=next;
 }
 if(cmd==='status')return;
 if(Object.keys(state.agents).length)change(manifest,JSON.stringify(state,null,2)+'\n');else if(read(manifest)!==null)change(manifest,null);
 for(const [p,data] of ops){console.log(`${o['dry-run']?'Would ':''}${data===null?'remove':'write'} ${p}`);if(o['dry-run'])continue;
  if(data===null){fs.unlinkSync(p);continue;}
  fs.mkdirSync(path.dirname(p),{recursive:true});const temp=path.join(path.dirname(p),`.add-${crypto.randomUUID()}.tmp`);
  try {fs.writeFileSync(temp,data,{flag:'wx'});fs.renameSync(temp,p);} finally {if(fs.existsSync(temp))fs.unlinkSync(temp);}
 }
 for(const note of notes)console.log(note);
 if(!ops.size)console.log('No file changes.');
 if(!o['dry-run'])console.log('Restart the agent session; verify loaded instructions.');
}
try{main();}catch(e){console.error(`ADD: ${e.message}`);process.exitCode=1;}
