import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {validateSession,verify,context,listSessions} from '../scripts/memorizer.mjs';

const id='2026-01-01--fixture';
const sample=['---','schema: memorizer.session/v1','id: '+id,'project: fixture','date: 2026-01-01','updated: 2026-01-01','status: resumable','---',...['goal','currentFocus','confirmed','unresolved','resumeState','nextSafeAction','checkpoints'].map(s=>'## '+s+'\nFixture')].join('\n');

function withFixture(run) {
  const base=mkdtempSync(join(tmpdir(),'memorizer-test-'));
  try {
    const files={
      ['memory/sessions/'+id+'.md']:sample,
      'projects/fixture/project.md':'---\nschema: memorizer.project/v1\nid: fixture\n---\nFixture',
      'AGENTS.md':'Fixture','VERSION':'1.0.0','charters/charter.md':'Fixture','profile/current.md':'Fixture'
    };
    for(const [path,content] of Object.entries(files)) {
      const target=join(base,path);
      mkdirSync(dirname(target),{recursive:true});
      writeFileSync(target,content);
    }
    run(base);
  } finally {rmSync(base,{recursive:true,force:true});}
}
test('session and project reference are valid',()=>withFixture(base=>assert.equal(verify(base),1)));
test('context contains resume point and authority',()=>withFixture(base=>{
  const result=context(id,base);
  assert.match(result,/charters\/charter.md/);
  assert.match(result,/nextSafeAction/);
  assert.match(result,/LOCAL SNAPSHOT ONLY/);
}));
test('invalid date and traversal rejected',()=>{
  assert.throws(()=>validateSession(id,sample.replace('updated: 2026-01-01','updated: 2026-02-30')));
  assert.throws(()=>context('../example-notes'));
});
test('missing and duplicate sections rejected',()=>{
  assert.throws(()=>validateSession(id,sample.replace('## nextSafeAction','## other')));
  assert.throws(()=>validateSession(id,sample+'\n## goal\nDuplicate\n'));
});
test('invalid project and duplicate frontmatter rejected',()=>{
  assert.throws(()=>validateSession(id,sample.replace('project: fixture','project: ../private')));
  assert.throws(()=>validateSession(id,sample.replace('status: resumable','status: resumable\nstatus: active')));
});
test('missing project reference rejected',()=>withFixture(base=>{
  rmSync(join(base,'projects','fixture','project.md'));
  assert.throws(()=>verify(base));
}));
test('empty session directory is supported',()=>withFixture(base=>{
  rmSync(join(base,'memory','sessions',id+'.md'));
  assert.equal(verify(base),0);
}));

test('fenced examples do not become sections',()=>{
  assert.doesNotThrow(()=>validateSession(id,sample+'\n```md\n## goal\nexample\n```\n'));
});
test('fenced required heading cannot satisfy validation',()=>{
  assert.throws(()=>validateSession(id,sample.replace('## nextSafeAction\nFixture','```\n## nextSafeAction\nFixture\n```')));
});
test('list filters completed sessions',()=>withFixture(base=>{
  assert.equal(listSessions(base).length,1);
  writeFileSync(join(base,'memory','sessions',id+'.md'),sample.replace('status: resumable','status: complete'));
  assert.equal(listSessions(base).length,0);
  assert.equal(listSessions(base,true).length,1);
}));
test('missing bootstrap fails verify',()=>withFixture(base=>{
  rmSync(join(base,'AGENTS.md'));
  assert.throws(()=>verify(base));
}));
