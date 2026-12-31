import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
const cli=path.resolve('install.mjs')
function fixture(t){
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'studio-'))
 t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
 function run(...args){
  const r=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8'})
  if(r.status!==0) throw Error(r.stderr)
  return r.stdout
 }
 return {cwd,run,s:(...args)=>run('studio',...args)}
}
test('install preserves edits',t=>{
 const {run,cwd}=fixture(t)
 run('init','--ai','all')
 const file=path.join(cwd,'.agents/skills/master-game-development/SKILL.md')
 assert.ok(fs.readFileSync(file,'utf8').includes('name: master-game-development'))
 fs.writeFileSync(file,'custom')
 run('init')
 assert.equal(fs.readFileSync(file,'utf8'),'custom')
 assert.throws(()=>run('init','--ai','unknown'))
})
test('gates, failures, dependencies, stale evidence',t=>{
 const {s,cwd}=fixture(t)
 assert.match(s('init','mobile co-op pixel RPG'),/network/)
 assert.throws(()=>s('start','design'))
 s('start','research')
 assert.throws(()=>s('check','research','node','-e','process.exit(1)'))
 assert.throws(()=>s('pass','research','proof.md'))
 const file=path.join(cwd,'proof.md')
 fs.writeFileSync(file,'audience study')
 s('check','research','node','-v')
 assert.throws(()=>s('pass','research','proof.md'))
 const report={task:'research',revision:'a',target:'PC',command:'audit',regression:'scope',review:'compared sources',blockers:[],
 checks:[{name:'sources',expected:'three',observed:'three',pass:true,proof:'proof.md'}],
 metrics:[{name:'sources',unit:'titles',actual:2,min:3}]}
 const write=()=>fs.writeFileSync(path.join(cwd,'report.json'),JSON.stringify(report))
 write()
 assert.throws(()=>s('pass','research','report.json'),/sources/)
 report.metrics[0].actual=3
 write()
 s('pass','research','report.json')
 s('start','design')
 fs.appendFileSync(file,'change')
 assert.match(s('status'),/stale/)
 assert.throws(()=>s('check','design','node','-v'))
})
test('corrupt newest revision falls back and permits continuation',t=>{
 const {s,cwd}=fixture(t)
 s('init','browser puzzle')
 s('start','research')
 const dir=path.join(cwd,'.game-studio/history')
 fs.writeFileSync(path.join(dir,fs.readdirSync(dir).sort().pop()),'broken')
 assert.match(s('status'),/recovered/)
 s('start','research')
 assert.match(s('status'),/running/)
})
test('parallel work, cycle protection, blocked handoff',t=>{
 const {s}=fixture(t)
 s('init','puzzle')
 s('add','audit','research','-','audit sources')
 s('add','scope','research','-','cost scope')
 assert.throws(()=>s('add','bad','research','qa','loop'),/cyclic/)
 s('start','scope')
 s('block','scope','need device')
 s('start','audit')
 s('note','handoff','collect costs')
 const state=JSON.parse(s('show'))
 assert.equal(state.tasks.scope.reason,'need device')
 assert.equal(state.tasks.audit.status,'running')
 assert.equal(state.notes[0].text,'collect costs')
})
test('all eight gates and cascading invalidation',t=>{
 const {s,cwd}=fixture(t)
 const validator=path.resolve('skills/master-game-development/scripts/gate.mjs')
 s('init','browser puzzle')
 const phases=['research','design','prototype','slice','production','qa','release','live']
 for(const task of phases){
  const proof=task+'.log', report=task+'.json'
  fs.writeFileSync(path.join(cwd,proof),'fixture')
  fs.writeFileSync(path.join(cwd,report),JSON.stringify({
   task,revision:'fixture',target:'test',command:'fixture',regression:'test',review:'synthetic',
   blockers:[],checks:[{name:'fixture',observed:'ok',expected:'ok',pass:true,proof}],
   metrics:[{name:'errors',unit:'count',actual:0,max:0}]
  }))
  s('start',task)
  s('check',task,report,proof,'--',process.execPath,validator,task,report)
  s('pass',task,report)
 }
 assert.deepEqual(JSON.parse(s('status')).verified,phases)
 fs.appendFileSync(path.join(cwd,'design.log'),'change')
 const status=JSON.parse(s('status'))
 assert.deepEqual(status.verified,['research'])
 assert.deepEqual(status.ready,['design'])
 assert.equal(status.active.length,7)
})
