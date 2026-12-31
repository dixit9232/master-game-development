import fs from 'node:fs'
import {route,detect,positive,mentioned,instructions,leads,has} from './router.mjs'
import {registry,projectFile} from './registry.mjs'
import {stages,systems} from './strategies.mjs'

const unique=a=>[...new Set(a)]
const names=Object.keys(stages)
const ids=a=>[...a.selected,...a.deferred]
const words=s=>s.split(' ').filter(Boolean)
function project(prompt){
 const explicit=mentioned(positive(prompt))
 const manifest=detect()
 if(manifest&&explicit&&explicit!=='web'&&manifest!==explicit)throw Error('Engine conflict: '+manifest+' project, '+explicit+' requested. Check the project root and migration scope.')
 return manifest||explicit||null
}
function matches(text){
 const query=positive(text)
 return systems.filter(([,pattern])=>pattern.test(query))
}
const special={
 controls:{unity:'unity-input-system',unreal:'unreal-enhanced-input',roblox:'roblox-input'},
 movement:{roblox:'roblox-physics',threejs:'threejs-physics',unity:'unity-physics',godot:'godot-physics-jolt',bevy:'bevy-physics-3d',phaser:'phaser-arcade-physics'},
 network:{roblox:'roblox-networking-datastores',unity:'unity-multiplayer-networking',godot:'godot-multiplayer',unreal:'ue-networking-and-replication'},
 persistence:{godot:'godot-save-load-systems',bevy:'bevy-save-load',roblox:'roblox-data',unreal:'ue58-sequencer-world-save'},
 interface:{godot:'godot-ui-control',unity:'unity-ui',roblox:'roblox-ui',threejs:'threejs-game-ui-designer'},
 ai:{unity:'unity-navmesh',roblox:'roblox-npc-ai'},
 audio:{godot:'godot-audio',roblox:'roblox-audio',threejs:'threejs-audio'},
 animation:{roblox:'roblox-animation-vfx',godot:'godot-animation',unity:'unity-animation',threejs:'threejs-animation'},
 performance:{pixijs:'pixijs-performance',roblox:'roblox-performance',godot:'godot-debugging-profiling',threejs:'threejs-performance'}
}
function specialist(key,fallback,engine,context){
 const query=positive(context)
 if(key==='movement'){
  const flat=/\b(2d|pixel art|side scrolling|platformer)\b/.test(query)&&!has(query,'3d')
  if(flat&&engine==='godot')return 'godot-2d-movement'
  if(flat&&engine==='bevy')return 'physics-engine'
 }
 if(key==='persistence'&&engine==='unreal'&&!has(query,'5 8'))return 'save-systems'
 if(key==='purchases'){
  if(engine==='roblox')return 'roblox-monetization'
  if(engine==='unity')return 'unity-implement-in-app-purchases'
  if(!/\b(android|google play|revenuecat)\b/.test(query))return 'game-economy-designer'
 }
 return special[key]?.[engine]||fallback
}
function phaser3(idea){
 const query=positive(idea)
 if(has(query,'phaser 3'))return true
 if(has(query,'phaser 4'))return false
 try{
  const pkg=JSON.parse(fs.readFileSync(projectFile('package.json'),'utf8'))
  return /^[~^]?3(?:\.|$)/.test(pkg.dependencies?.phaser||pkg.devDependencies?.phaser)
 }catch{return false}
}

function job(title,deps,objective,checks,engine){
 return {title,deps:unique(deps),status:'pending',contract:{objective,checks:unique(checks),skills:[],engine}}
}
function resolve(reg,engine,text,defaults){
 const scoped=route(text,engine||'')
 const candidates=unique([...defaults,...ids(scoped)]).filter(id=>{
  if(id==='revenuecat-play-billing'&&!defaults.includes(id)&&!/\b(android|google play|revenuecat)\b/.test(positive(text)))return false
  return true
 })
 const result=reg.resolve({engine,selected:candidates,deferred:[],reasons:scoped.reasons},text)
 // Losing a required role to a conflict with a different responsibility requires review.
 for(const id of defaults){
  if(!ids(result).some(k=>reg.describe(k).provides===reg.describe(id).provides))
   throw Error('Unresolved required role '+id+' '+JSON.stringify(result.excluded))
 }
 return result
}
function assign(reg,task,list,scheduled=new Map(),key){
 const reuse={}
 const visited=new Set()
 function include(id){
  if(visited.has(id))return
  visited.add(id)
  const meta=reg.describe(id)
  if(scheduled.has(id)){
   reuse[id]=scheduled.get(id)
   task.deps=unique([...task.deps,scheduled.get(id)])
   return
  }
  meta.requires.forEach(include)
  task.contract.skills.push(id)
  if(reg.extra.has(id))(task.contract.pins??={})[id]=JSON.stringify(meta)
  scheduled.set(id,key)
 }
 list.forEach(include)
 if(Object.keys(reuse).length)task.contract.reuse=reuse
}
const destinations={
 design:'prototype',story:'production',architecture:'design',engine:'prototype',art:'art',motion:'animation',
 interface:'interface',audio:'audio',simulation:'slice',network:'network',validation:'qa',delivery:'release'
}
export function gamePlan(idea){
 const engine=project(idea),reg=registry(),chosen=matches(idea)
 const tasks={},scheduled=new Map(),defaults=[],owners=new Map()
 const role=(id,key)=>{
  defaults.push(id)
  const name=reg.describe(id).provides
  if(!owners.has(name))owners.set(name,new Set())
  owners.get(name).add(key)
 }
 for(const [index,key] of names.entries()){
  const previous=index?[names[index-1]]:[]
  const deps=[...previous]
  for(const [system,,requires,gate,fallback,action,checks] of chosen){
   if(gate!==key)continue
   const prereqs=words(requires).filter(k=>chosen.some(x=>x[0]===k))
   tasks[system]=job('Implement '+system,[...previous,...prereqs],action,
     [...words(checks),'integration','regression'],engine)
   role(specialist(system,fallback,engine,idea),system)
   if(system==='world'&&has(positive(idea),'procedural')){
    role('procedural-gen',system)
    tasks[system].contract.checks.push('seed-replay')
   }
   deps.push(system)
  }
  const [title,action,checks,defaultSkill]=stages[key]
  tasks[key]=job(title,deps,action,words(checks),engine)
  tasks[key].contract.stage=key
  if(key==='qa')for(const [pattern,check] of [
   [/\b(android|ios|mobile|phone|touch)\b/,'suspend-resume'],
   [/\b(web|browser|html5|wasm)\b/,'browser-lifecycle'],
   [/\b(vr|ar|xr|openxr)\b/,'tracking-comfort'],
   [/\b(console|switch|xbox|playstation)\b/,'controller-recovery']
  ])if(pattern.test(positive(idea)))tasks[key].contract.checks.push(check)
  role(defaultSkill,key)
  if(key==='design'&&engine)role(engine==='phaser'&&phaser3(idea)?'phaser-design-patterns':leads[engine],key)
 }
 const matched=resolve(reg,engine,idea,defaults)
 const units=new Map()
 for(const id of ids(matched)){
  const meta=reg.describe(id)
  const consumers=owners.get(meta.provides)
  if(consumers){
   for(const task of consumers){
    if(!units.has(task))units.set(task,[])
    units.get(task).push(id)
   }
   continue
  }
  if(matched.reasons[id]==='prerequisite')continue
  let key
  if(!key&&reg.extra.has(id)){
   key='extension-'+id
   tasks[key]=job('Integrate '+id,['slice'],'Apply the reviewed procedure to the existing loop and verify its consumer. Preserve project contracts.',
    ['integration','regression'],engine)
   tasks.production.deps.push(key)
  }
  if(!key){
   key=destinations[meta.discipline]
   if(!Object.hasOwn(tasks,key))key=meta.discipline==='network'?'prototype':'slice'
  }
  if(!units.has(key))units.set(key,[])
  units.get(key).push(id)
 }
 // Walk the graph, not insertion order. Prerequisites run once and later users reference their evidence.
 function schedule(key){
  if(!Object.hasOwn(tasks,key))throw Error('Missing task '+key)
  if(finished.has(key))return
  if(visiting.has(key))throw Error('Task cycle at '+key)
  visiting.add(key)
  const t=tasks[key]
  t.deps.forEach(schedule)
  assign(reg,t,units.get(key)||[],scheduled,key)
  visiting.delete(key)
  finished.add(key)
 }
 const visiting=new Set(),finished=new Set()
 schedule('live')
 return {tasks,engine,excluded:matched.excluded}
}
export function featurePlan(title,idea){
 const reg=registry()
 const base=project(idea),explicit=project(title)
 if(base&&explicit&&base!==explicit&&explicit!=='web'&&base!=='web')throw Error('Engine conflict with current plan')
 const engine=explicit==='web'&&base?base:explicit||base
 const relevant=matches(title)
 const checks=unique(['integration','regression',...relevant.flatMap(x=>words(x[6]))])
 const defaults=relevant.map(x=>specialist(x[0],x[4],engine,title+' '+idea))
 if(has(positive(title),'procedural')&&relevant.some(x=>x[0]==='world')){
  defaults.push('procedural-gen')
  checks.push('seed-replay')
 }
 const matched=resolve(reg,engine,title,defaults)
 const required=new Set(ids(matched).flatMap(key=>reg.describe(key).requires))
 const useful=ids(matched).filter(id=>required.has(id)||(id!==leads[engine]&&id!=='game-loop'))
 const skills=useful.length?useful:ids(matched)
 if(!skills.length)throw Error('No compatible implementation. Inspect skill requirements.')
 const focus=relevant.find(x=>x[0]==='debug')||relevant[0]
 const objective=focus?.[5]||'Trace the caller, modify one contract, exercise the changed path in context and replay the adjacent flow.'
 const task=job(title,[],objective,checks,engine)
 assign(reg,task,skills)
 if(matched.excluded.length)task.excluded=matched.excluded
 return task
}
export function bind(task,reg=registry()){
 const {skills,engine,reuse={},pins={}}=task.contract
 const manifest=detect()
 if(manifest&&engine&&manifest!==engine&&engine!=='web')throw Error('Engine conflict since planning. Inspect the project root.')
 const all=[...Object.keys(reuse),...skills]
 const selected=ids(reg.resolve({engine,selected:all,deferred:[],reasons:{}},''))
 for(const [key,pin] of Object.entries(pins)){
  if(JSON.stringify(reg.extra.get(key))!==pin)throw Error('Reviewed skill changed since planning: '+key)
 }
 // Reused prerequisites already include their transitive chain in an earlier verified task.
 if(!all.every(id=>selected.includes(id))||(!Object.keys(reuse).length&&selected.length!==all.length))
  throw Error('Skill dependencies changed. Reconcile the plan.')
 return {engine,selected:skills.slice(0,5),deferred:skills.slice(5)}
}
function directive(id,reg){
 const meta=reg.describe(id)
 const instruction=reg.extra.has(id)?meta.procedure:instructions(id).split('## Procedure\n')[1]?.split('## Handoff')[0].trim().split('\n\n').at(-1)
 if(!instruction)throw Error('Review modified specialist '+id)
 const fallback=meta.fallback&&!reg.tools.has(id)?' Use native tools. Bridge unverified.':''
 return {id,do:instruction+fallback}
}
export function packet(state,id,page=1){
 const task=state.tasks[id]
 const {objective,checks,skills,engine}=task.contract
 const reg=registry()
 bind(task,reg)
 const pages=Math.max(1,Math.ceil(skills.length/2))
 if(!Number.isInteger(page)||page<1||page>pages)throw Error('Invalid step page')
 const calls=skills.slice(2*page-2,2*page).map(key=>directive(key,reg))
 const card={id,skills:calls}
 // Continuation pages only transmit the new procedures.
 if(page===1){
  Object.assign(card,{engine,goal:task.title.slice(0,160),do:objective,checks,
    attempts:task.attempts||0,action:task.check?.ok?'Review evidence, then template '+id+' and pass '+id+' REPORT':
     'check '+id+' INPUTS -- TEST ARGS'})
  if(task.title!==state.idea)card.project=state.idea.slice(0,180)
  if(state.scope)card.scope=state.scope.slice(0,120)
  if(task.deps.length)card.after=task.deps
  if(task.contract.reuse)card.reuse=task.contract.reuse
  if(task.check?.log)card.log=task.check.log
  if(task.error)card.failure=task.error.slice(0,160)
  if(card.attempts>=2)card.recover='Stop repeating. Minimize the failing case and isolate one changed subsystem before retry.'
 }
 if(pages>1)card.page=page+'/'+pages
 if(page<pages)card.more='step '+id+' '+(page+1)
 // Prefer a smaller page to cutting an instruction mid-sentence.
 if(JSON.stringify(card).length>1800)card.skills=calls.map(({id})=>({id,load:(reg.extra.has(id)?'describe ':'read ')+id}))
 if(JSON.stringify(card).length>1800)throw Error('Split this feature into smaller tasks')
 return card
}
export function template(id,t,budgets){
 const form={task:id,revision:'',target:'',command:t.check?.command.join(' ')||'',regression:'',review:'',blockers:[],
  checks:t.contract.checks.map(name=>({name,expected:'',observed:'',proof:'',pass:false})),
  metrics:[{name:'',unit:'',actual:null,max:null}]}
 if(t.findings?.length)form.reviewedFindings=false
 if(t.contract.stage==='design')form.budgets=[{name:'',unit:'',max:null}]
 if(t.contract.stage==='qa'&&budgets)form.metrics=budgets.map(limit=>({...limit,actual:null}))
 return form
}
export function checkBudget(task,report,budgets){
 if(task.contract.stage==='design'){
  const list=report.budgets
  if(!Array.isArray(list)||!list.length||new Set(list.map(x=>x.name)).size!==list.length)
   throw Error('Declare unique measured QA budgets at design')
  for(const b of list){
   if(typeof b.name!=='string'||!b.name.trim()||typeof b.unit!=='string'||!b.unit.trim()||
      !('max' in b||'min' in b)||('min' in b&&!Number.isFinite(b.min))||('max' in b&&!Number.isFinite(b.max))||
      b.min>b.max||Object.keys(b).some(k=>!['name','unit','max','min'].includes(k)))throw Error('Invalid design budget')
  }
 }
 if(task.contract.stage==='qa'){
  if(!budgets?.length)throw Error('Design budgets missing')
  for(const b of budgets){
   const rows=report.metrics.filter(m=>m.name===b.name)
   if(rows.length!==1||rows[0].unit!==b.unit||rows[0].actual>b.max||rows[0].actual<b.min)
    throw Error('Missed design budget '+b.name+' in '+b.unit)
  }
 }
}
export function auditFiles(files){
 const findings=[]
 for(const file of files){
  projectFile(file)
  if(!/\.(ts|tsx|js|mjs|jsx|gd|cs|cpp|hpp|c|h|lua|rs|py|shader|glsl|json|tscn)$/i.test(file))continue
  if(fs.statSync(file).size>2000000){findings.push({file,review:'Large file skipped'});continue}
  const data=fs.readFileSync(file,'utf8')
  if(/^(<{7} |>{7} |={7}$)/m.test(data))findings.push({file,error:'unresolved merge conflict'})
  if(/throw\s+new\s+NotImplementedException|raise\s+NotImplementedError|\bunimplemented!\s*\(|throw\s+new\s+Error\(['"](?:not implemented|todo)['"]/i.test(data))
   findings.push({file,error:'unimplemented code marker'})
  if(/\b(TODO|FIXME|HACK|placeholder)\b/i.test(data))findings.push({file,review:'Check placeholder or TODO'})
  if(/\.json$/i.test(file))try{JSON.parse(data)}catch{findings.push({file,review:'Verify JSON dialect'})}
 }
 return findings
}
