import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
const cli=path.resolve('skills/master-game-development/scripts/studio.mjs')
function game(t){
 const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'game-plan-'))
 t.after(()=>fs.rmSync(cwd,{recursive:true,force:true}))
 function write(file,body){
   const dst=path.join(cwd,file)
   fs.mkdirSync(path.dirname(dst),{recursive:true})
   fs.writeFileSync(dst,typeof body==='string'?body:JSON.stringify(body))
 }
 function s(...args){
   const r=spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8'})
   if(r.status!==0)throw Error(r.stderr||r.stdout)
   return JSON.parse(r.stdout)
 }
 return {cwd,s,write}
}
test('game planning adds ordered work and keeps each handoff bounded',t=>{
 const {s,write}=game(t)
 write('project.godot','[application]\nconfig/features=PackedStringArray("4.3")')
 const idea='Godot tower defense with pathfinding, currency, saves, music and HUD, without multiplayer'
 s('plan',idea)
 const before=s('show')
 assert.equal(before.tasks.network,undefined)
 assert(before.tasks.persistence.deps.includes('economy'))
 assert(before.tasks.production.deps.includes('persistence'))
 assert(before.tasks.qa.deps.includes('production'))
 assert.equal(before.tasks.research.status,'pending')
 s('plan',idea)
 assert.deepEqual(s('show'),before)
 assert.throws(()=>s('start','persistence'))
 const now=s('step')
 assert.equal(now.id,'research')
 assert(JSON.stringify(now).length<=1800)
 assert.deepEqual(s('step'),now)
 assert.equal(s('show').rev,before.rev+1)
})
test('feature checks bind real inputs, failures, evidence and stale detection',t=>{
 const {s,write}=game(t)
 s('feature','jump','Fix jump after restart')
 const work=s('step')
 assert.equal(work.id,'jump')
 assert(work.checks.includes('regression'))
 assert(work.checks.includes('integration'))
 const movement=`export function tick(s,action){
  if(action==='restart')return {height:0,grounded:false,focused:true}
  if(action==='blur')s.focused=false
  if(s.focused&&s.grounded&&action==='jump'){s.grounded=false;s.height+=4}
  return s
 }`
 write('game.mjs',movement)
 write('test.mjs',`import {tick} from './game.mjs'
 import assert from 'node:assert/strict'
 for(let i=0;i<2;i++){
  const s=tick({},'restart')
  assert.equal(tick(s,'jump').height,4)
  assert.equal(tick(s,'jump').height,4)
  const reset=tick(s,'restart')
  assert.equal(tick(tick(reset,'blur'),'jump').height,0)
 }
 console.log('Restart jumps reach 4. Airborne and unfocused jumps ignored.')`)
 const check=()=>s('check','jump','game.mjs','test.mjs','--','node','test.mjs')
 assert.throws(check)
 assert.equal(s('step').attempts,1)
 write('game.mjs',movement.replace('grounded:false','grounded:true'))
 const {log}=check()
 write('proof.txt','Nonempty, unstructured evidence.')
 assert.throws(()=>s('pass','jump','proof.txt'))
 const report=s('template','jump')
 Object.assign(report,{revision:'build-1',target:'node',review:'jump restored',regression:'grounded replay',metrics:[{name:'errors',unit:'count',actual:0,max:0}]})
 report.checks=report.checks.map(c=>({...c,expected:'jump height 4',observed:'jump height 4 after reset',proof:log,pass:true}))
 write('report.json',{...report,checks:report.checks.filter(c=>c.name!=='regression')})
 assert.throws(()=>s('pass','jump','report.json'),/regression/)
 write('report.json',{...report,checks:report.checks.map(c=>({...c,proof:'test.mjs'}))})
 assert.throws(()=>s('pass','jump','report.json'),/test input/)
 write('report.json',report)
 s('pass','jump','report.json')
 assert.equal(s('next').complete,true)
 write('game.mjs','export const jump = () => 1')
 assert.equal(s('next').status,'stale')
})
test('conflicting manifests and unfinished code cannot pass silently',t=>{
 const {s,write}=game(t)
 write('project.godot','[application]')
 assert.throws(()=>s('plan','Unity tower defense'),/conflict/i)
 s('feature','save','Godot save migration')
 const card=s('step')
 assert(card.checks.includes('recovery'))
 write('save.gd','<<<<<<< HEAD\nvar a = 0\n=======\nvar b = 1\n>>>>>>> end')
 assert.throws(()=>s('check','save','save.gd','--','node','-v'),/merge conflict/i)
})

test('one assignment per specialist, across engines, with scoped defaults and valid edges',async()=>{
 const {gamePlan,bind,packet}=await import('../skills/master-game-development/scripts/managed.mjs')
 const {leads,catalog}=await import('../skills/master-game-development/scripts/router.mjs')
 const reg=(await import('../skills/master-game-development/scripts/registry.mjs')).registry()
 for(const {id} of catalog){
  const meta=reg.describe(id)
  assert(meta.provides&&meta.input&&meta.limitation&&meta.discipline,id)
 }
 for(const engine of Object.keys(leads)){
  const idea=engine+' platformer multiplayer map enemies combat hud camera audio shaders animations art inventory story save localization purchases performance bug'
  const {tasks}=gamePlan(idea)
  assert.equal(Object.keys(tasks).length,27)
  const all=Object.values(tasks).flatMap(t=>t.contract.skills)
  assert.equal(all.length,new Set(all).size)
  for(const [id,t] of Object.entries(tasks)){
   assert(t.deps.every(k=>Object.hasOwn(tasks,k)))
   bind(t,reg)
   for(let i=1;i<=Math.max(1,Math.ceil(t.contract.skills.length/2));i++){
    const result=packet({tasks,idea},id,i)
    assert(JSON.stringify(result).length<=1800)
    assert(result.skills.length<=2)
   }
  }
 }
 const {tasks}=gamePlan('Three.js browser game with Blender models and physics')
 assert.deepEqual(tasks.movement.contract.skills,['threejs-physics'])
 assert(tasks.art.contract.skills.includes('blender-agent-studio'))
 assert(gamePlan('Phaser 3 browser platformer').tasks.design.contract.skills.includes('phaser-design-patterns'))
})

function extension(t){
 const {s,write}=game(t)
 const files=['tactile','press','pad'].map(id=>'.agents/skills/'+id+'/SKILL.md')
 files.forEach((file,i)=>write(file,'---\nname: '+['tactile','press','pad'][i]+'\ndescription: Godot input testing\n---\nUNTRUSTED BODY'))
 const make=(file,provides)=>{const {id,sha256}=s('discover',file)[0]
  return {id,file,sha256,terms:['tactile'],provides,procedure:'Replay the press and release trace.'}}
 const skills=[make(files[0],'input'),make(files[1],'press'),make(files[2],'pad')]
 skills[0].requires=['press']
 skills[0].engine='godot'
 skills[0].needs=['controller']
 skills[0].conflicts=['pad']
 skills[1].terms=['press-trace']
 const save=(tools=['controller'])=>write('.game-studio/skills.json',{tools,skills})
 return {skills,s,save,write}
}
test('project skills are deduplicated, pinned, checked, and applied in dependency order',t=>{
 const {s,save,skills,write}=extension(t)
 assert.equal(s('discover').length,3)
 save()
 const match=s('route','Godot tactile controls')
 assert.deepEqual(match.selected.slice(0,2),['press','tactile'])
 assert(!match.selected.includes('input-systems'))
 assert(match.excluded.some(x=>x.id==='pad'&&x.reason==='overlaps tactile'))
 assert(s('route','Unity tactile controls').excluded.some(x=>x.id==='tactile'&&x.reason==='requires godot'))
 save([])
 assert(s('route','Godot tactile controls').excluded.some(x=>x.reason==='needs controller'))
 save()
 s('feature','test','Godot tactile controls')
 const card=s('step')
 assert.deepEqual(card.skills.map(x=>x.id),['press','tactile'])
 assert(!JSON.stringify(card).includes('UNTRUSTED'))
 skills[0].procedure='Changed since planning.'
 save()
 assert.throws(()=>s('step'),/changed since planning/)
 write(skills[1].file,'---\nname: press\n---\nChanged')
 assert.throws(()=>s('step'),/Review changed source/)
})
test('extension prerequisites are reused and invalid rules fail before starting',t=>{
 const {s,save,skills}=extension(t)
 skills[1].requires=['tactile']
 save()
 assert.throws(()=>s('route','tactile'),/cycle/)
 skills[1].requires=['unknown-dependency']
 save()
 assert.throws(()=>s('route','tactile'),/Unknown skill/)
 skills[1].requires=[]
 skills[0].fallback=true
 save()
 assert.throws(()=>s('route','tactile'),/Unsupported/)
 delete skills[0].fallback
 skills[0].conflicts=[]
 skills[2].requires=['press']
 save()
 s('plan','Godot tactile controls')
 const {tasks}=s('show')
 assert.deepEqual(tasks.controls.contract.skills,['press','tactile'])
 assert.deepEqual(tasks['extension-pad'].contract.reuse,{press:'controls'})
 assert(tasks['extension-pad'].deps.includes('controls'))
 assert.deepEqual(tasks['extension-pad'].contract.skills,['pad'])
})
test('managed check isolates noisy tests, detects edits and revokes previous success',t=>{
 const {s,write,cwd}=game(t)
 s('feature','input','test UI input')
 s('step')
 write('source.js','// TODO check focus\n')
 write('probe.cjs',"console.log('a'.repeat(200000))")
 const check=()=>s('check','input','source.js','probe.cjs','--','node','probe.cjs')
 const info=check()
 assert(info.ok&&info.findings.length)
 assert(fs.statSync(path.join(cwd,info.log)).size>=200000)
 assert.throws(()=>s('check','input','source.js','--','node','-v'),/actual test/)
 assert.throws(()=>s('pass','input','source.js'),/Passing check/)
 write('probe.cjs',"require('node:fs').appendFileSync('source.js','edit')")
 assert.throws(check,/Input changed/)
 assert.match(s('step').recover,/isolate/)
 write('source.js',"throw new Error('Not implemented')")
 assert.throws(check,/unimplemented code/)
})

test('full managed ledger keeps discovery, locks QA budgets and reopens changed evidence',t=>{
 const {s,write}=game(t)
 s('plan','A puzzle about gliding')
 write('probe.cjs',"require('node:assert/strict').equal(2+2,4); console.log('ledger fixture passed')")
 const keys=['research','design','prototype','slice','production','qa','release','live']
 for(const id of keys){
  const card=s('step')
  assert.equal(card.id,id)
  if(id==='design'){
   assert.equal(card.engine,'godot')
   assert.throws(()=>s('refine','Godot with saves'),/before starting design/)
  }
  const check=s('check',id,'probe.cjs','--','node','probe.cjs')
  const report=s('template',id)
  Object.assign(report,{revision:'fixture-1',target:'test harness',review:'fixture only',regression:'fixture replay'})
  report.checks=report.checks.map(c=>({...c,expected:'fixture success',observed:'fixture passed',pass:true,proof:check.log}))
  if(id==='design')report.budgets=[{name:'frame-p95',unit:'ms',max:16}]
  const file=id+'.json'
  if(id==='qa'){
   assert.deepEqual(report.metrics,[{name:'frame-p95',unit:'ms',max:16,actual:null}])
   report.metrics[0].max=100
   report.metrics[0].actual=22
   write(file,report)
   assert.throws(()=>s('pass',id,file),/Missed design budget/)
   report.metrics[0].actual=14
  }else report.metrics=[{name:'failures',unit:'count',actual:0,max:0}]
  write(file,report)
  s('pass',id,file)
  if(id==='research'){
   s('refine','Godot 4')
   assert.equal(s('evidence','research').report,file)
   assert.equal(s('evidence','research').status,'verified')
  }
 }
 assert(s('step').complete)
 write('slice.json','changed')
 assert.equal(s('next').task,'slice')
 assert.equal(s('evidence','live').status,'stale')
 assert.equal(s('evidence','prototype').status,'verified')
})

test('dimension, platform, engine version and procedural constraints affect assignments',async t=>{
 const {gamePlan}=await import('../skills/master-game-development/scripts/managed.mjs')
 const {tasks}=gamePlan('Godot pixel art 2D platformer with collision, mobile, procedural caves, equipment inventory, purchases')
 assert(tasks.movement.contract.skills.includes('godot-2d-movement'))
 assert(!Object.values(tasks).some(t=>t.contract.skills.includes('godot-physics-jolt')))
 assert(tasks.world.contract.skills.includes('procedural-gen'))
 assert(tasks.world.contract.checks.includes('seed-replay'))
 assert(tasks.qa.contract.checks.includes('suspend-resume'))
 assert.deepEqual(tasks.purchases.contract.reuse,{'game-economy-designer':'economy'})
 assert(!tasks.purchases.contract.skills.includes('revenuecat-play-billing'))
 assert(gamePlan('Android purchases').tasks.purchases.contract.skills.includes('revenuecat-play-billing'))
 const {write,s}=game(t)
 write('package.json',{dependencies:{phaser:'^3.84.0'}})
 s('plan','A browser game')
 assert(s('show').tasks.design.contract.skills.includes('phaser-design-patterns'))
})
