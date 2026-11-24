import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const idPattern = /^\d{4}-\d{2}-\d{2}--[a-z0-9]+(?:-[a-z0-9]+)*$/;
const projectPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const sections = ['goal','currentFocus','confirmed','unresolved','resumeState','nextSafeAction','checkpoints'];
const statuses = ['active','resumable','complete','superseded'];
const limit = 64 * 1024;

// Simple frontmatter only: never execute or interpret arbitrary YAML.
export function parse(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error('frontmatter is missing');
  const meta = Object.create(null);
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([a-zA-Z][a-zA-Z0-9]*):\s*(.+)$/);
    if (!pair || Object.hasOwn(meta,pair[1])) throw new Error('invalid or duplicate frontmatter: '+line);
    meta[pair[1]] = pair[2].trim();
  }
  return {meta, body:text.slice(match[0].length)};
}
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false;
  const date = new Date(value+'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10)===value;
}
// Ignore ATX headings inside fenced Markdown code examples.
function sectionHeadings(body) {
  const headings=[];
  let fence=null;
  let offset=0;
  for(const line of body.split(/(?<=\n)/)) {
    const clean=line.replace(/\r?\n$/,'');
    const marker=clean.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if(fence) {
      if(marker && marker[1][0]===fence[0] && marker[1].length>=fence.length && !marker[2].trim()) fence=null;
    } else if(marker) {
      fence=marker[1];
    } else {
      const h=clean.match(/^## ([^\r\n]+)$/);
      if(h) headings.push({name:h[1],start:offset,end:offset+line.length});
    }
    offset+=line.length;
  }
  return headings;
}
export function validateSession(id,text) {
  const {meta,body}=parse(text);
  if (!idPattern.test(id) || meta.id!==id || meta.schema!=='memorizer.session/v1') throw new Error('invalid id/schema');
  if (!validDate(meta.date) || !validDate(meta.updated) || !id.startsWith(meta.date+'--') || meta.updated<meta.date) throw new Error('invalid dates');
  if (!statuses.includes(meta.status)) throw new Error('invalid status');
  if (!projectPattern.test(meta.project ?? '')) throw new Error('invalid project');
  const headings = sectionHeadings(body);
  for (const section of sections) {
    const indexes = headings.map((h,i)=>h.name===section?i:-1).filter(i=>i>=0);
    if (indexes.length!==1) throw new Error('missing or duplicate section: '+section);
    const i=indexes[0];
    if (!body.slice(headings[i].end,headings[i+1]?.start ?? body.length).trim()) throw new Error('empty section: '+section);
  }
  return meta;
}
function safePath(path, base=root) {
  // Reject symlink components and oversized inputs before reading.
  let current=base;
  for (const part of path.split('/')) {
    if (!part || part==='.' || part==='..' || part.includes('\\')) throw new Error('invalid path');
    current=join(current,part);
    const stat=lstatSync(current);
    if (stat.isSymbolicLink()) throw new Error('symlink is not supported: '+path);
  }
  return current;
}
function read(path, base=root) {
  const current=safePath(path,base);
  const stat=lstatSync(current);
  if (!stat.isFile() || stat.size>limit) throw new Error('invalid or oversized file: '+path);
  return readFileSync(current,'utf8');
}
function getSession(id,base) {
  if (!idPattern.test(id)) throw new Error('invalid session id');
  const path='memory/sessions/'+id+'.md';
  const text=read(path,base);
  const meta=validateSession(id,text);
  let project=null;
  if (meta.project!=='none') {
    const path='projects/'+meta.project+'/project.md';
    const text=read(path,base);
    const p=parse(text).meta;
    if (p.id!==meta.project || p.schema!=='memorizer.project/v1') throw new Error('invalid project reference: '+meta.project);
    project={path,text};
  }
  return {path,text,project,meta};
}
const coreDocs=['AGENTS.md','VERSION','charters/charter.md','profile/current.md'];
export function listSessions(base=root,all=false) {
  const entries=readdirSync(safePath('memory/sessions',base),{withFileTypes:true});
  const sessions=[];
  for(const entry of entries) {
    if(!entry.name.endsWith('.md') || entry.name==='README.md') continue;
    const {meta}=getSession(entry.name.slice(0,-3),base);
    if(all || ['active','resumable'].includes(meta.status)) sessions.push(meta);
  }
  return sessions.sort((a,b)=>b.updated.localeCompare(a.updated)||a.id.localeCompare(b.id));
}
export function verify(base=root) {
  for(const path of coreDocs) if(!read(path,base).trim()) throw new Error('empty core document: '+path);
  return listSessions(base,true).length;
}
export function context(id,base=root) {
  const s=getSession(id,base);
  const docs=[...coreDocs.map(path=>({path,text:read(path,base)})),s];
  if(s.project) docs.push(s.project);
  const output=docs.map(d=>'--- FILE: '+d.path+' ---\n'+d.text).join('\n\n');
  if(Buffer.byteLength(output,'utf8')>limit) throw new Error('context exceeds 64 KiB; read selected files individually');
  return 'LOCAL SNAPSHOT ONLY — reconcile remote HEAD and actual state before action.\n\n'+output;
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const [cmd,id,...extra]=process.argv.slice(2);
    if(cmd==='verify' && !id) console.log('Verified '+verify()+' session(s)');
    else if(cmd==='sessions' && (!id || id==='--all') && !extra.length) {
      for(const m of listSessions(root,id==='--all')) console.log([m.id,m.project,m.status,m.updated].join('\t'));
    }
    else if(cmd==='context' && id && !extra.length) console.log(context(id));
    else throw new Error('Usage: memorizer.mjs verify | sessions [--all] | context <session-id>');
  } catch(error) { console.error(error.message); process.exitCode=1; }
}
