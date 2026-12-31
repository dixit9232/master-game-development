import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const home='skills/master-game-development'
const read=file=>JSON.parse(fs.readFileSync(file))
const catalog=read(home+'/catalog.json')
function sandbox(t){
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'game-library-'))
 t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
 const run=(...args)=>{
  const r=spawnSync(process.execPath,[path.resolve('install.mjs'),...args],{cwd,encoding:'utf8'})
  assert.equal(r.status,0,r.stderr)
  return r.stdout
 }
 return {cwd,run,s:(...args)=>JSON.parse(run('studio',...args))}
}
test('all directory rows have distinct runnable instructions and traceable local references',()=>{
 const source=read('tools/directory.json')
 assert.equal(source.length,294)
 const additions=read('tools/expansion.json')
 assert.equal(additions.length,200)
 assert.deepEqual(catalog.map(x=>x.id),[...source,...additions].map(x=>x.id))
 assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length)
 assert.equal(new Set(catalog.map(x=>x.stage)).size,12)
 const unique=new Set()
 for(const x of catalog){
  const file=home+'/'+x.file
  const body=fs.readFileSync(file,'utf8')
  assert(body.includes('name: '+x.id+'\n'))
  assert(body.includes('## Handoff'))
  unique.add(body.split('## Handoff')[0].trim().split('\n').pop())
  for(const [,link] of body.matchAll(/\]\((\.\.\/[^)]+)\)/g))assert(fs.existsSync(path.resolve(path.dirname(file),link)),link)
 }
 assert.equal(unique.size,catalog.length)
 const lock=read(home+'/library/lock.json')
 for(const x of lock){
  assert.equal(createHash('sha256').update(fs.readFileSync(home+'/library/'+x.path)).digest('hex'),x.sha256)
  assert.match(x.commit,/^[0-9a-f]{40}$/)
 }
})
test('all hosts get the library, including upgrades from v1',t=>{
 const {cwd,run}=sandbox(t)
 const old=path.join(cwd,'.agents',home)
 fs.mkdirSync(old,{recursive:true})
 fs.writeFileSync(old+'/local.txt','keep')
 run('init','--ai','all')
 assert.equal(fs.readFileSync(old+'/local.txt','utf8'),'keep')
 for(const root of ['.agents','.cursor','.github','.claude','.gemini']){
  const target=path.join(cwd,root,home)
  for(const x of catalog) assert(fs.existsSync(path.join(target,x.file)),x.id)
  assert.equal(read(target+'/catalog.json').length,catalog.length)
 }
})
test('router resolves every ID, limits context and respects engine and task',t=>{
 const {cwd,s}=sandbox(t)
 fs.writeFileSync(path.join(cwd,'project.godot'),'[application]')
 const plan=s('route','fix save migration and multiplayer reconnect')
 assert.equal(plan.engine,'godot')
 assert(plan.selected.includes('godot-save-load-systems'))
 assert(plan.selected.includes('godot-multiplayer'))
 assert(plan.selected.length<=5)
 assert.deepEqual(s('route','fmod-studio-mcp').selected,['fmod-studio-mcp'])
 assert(s('route','Unity Animator blend tree').selected.includes('unity-animation'))
 assert(s('route','shader graph on Unity').selected.includes('shader-graph-best-practices'))
 s('init','mobile co-op RPG')
 const a=s('start','research')
 assert(a.assignments.research.selected.includes('indie-game-marketing-skills'))
 assert.deepEqual(s('show').tasks.research.assignment,a.assignments.research)
 s('add','jump','prototype','-','platformer jump')
 assert(s('start','jump').assignments.jump.selected.includes('platformer'))
})
test('every ID is addressable and every manifest resolves to instructions',async()=>{
 const {route,brief}=await import('../skills/master-game-development/scripts/router.mjs')
 for(const item of catalog){
   const result=route(item.id)
   assert.deepEqual(result.selected,[item.id])
   assert.ok(brief(result)[0].procedure.length>100)
 }
})
test('brief uses the saved assignment and source lookup stays scoped',t=>{
 const {cwd,s}=sandbox(t)
 fs.writeFileSync(path.join(cwd,'package.json'),JSON.stringify({dependencies:{phaser:'4'}}))
 s('init','Browser game')
 s('add','scene','prototype','-','Animate the first scene')
 const first=s('start','scene')
 assert.equal(first.assignments.scene.engine,'phaser')
 fs.writeFileSync(path.join(cwd,'project.godot'),'[application]')
 assert.deepEqual(s('brief','scene').procedures,first.procedures)
 assert(s('guides','godotprompter','animation').some(p=>p.includes('animation-system')))
 assert.deepEqual(s('guides','godotprompter','billing'),[])
 assert.throws(()=>s('read','../../package.json'))
})
test('next resumes safely, handles blocked work and exposes overflow procedures',t=>{
 const {s}=sandbox(t)
 s('init','Build a Godot tower defense game')
 s('add','map','design','-','Level design')
 s('add','controls','research','-','Godot movement, camera, gamepad, dialogue, physics, shaders, audio, co-op, save migration and quests')
 const next=s('next')
 assert.equal(next.task,'controls')
 assert.equal(s('show').rev,next.rev)
 const start=s('start',next.task)
 const running=s('next')
 assert.equal(running.action,'brief controls')
 assert.deepEqual(start.assignments.controls,running.assignment)
 const second=s('brief','controls','2')
 assert.deepEqual(second.procedures.map(x=>x.id),running.assignment.deferred.slice(0,5))
 assert.throws(()=>s('brief','controls','999'))
 s('block','controls','device offline')
 assert.equal(s('next').task,'map')
 s('block','map','editor unavailable')
 assert.equal(s('next').complete,false)
 assert.equal(s('next').task,undefined)
})
