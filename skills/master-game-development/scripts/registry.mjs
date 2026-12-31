// Read metadata only. Project extensions are reviewed, pinned summaries, never plugins.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {catalog,engineFor,has,leads,norm,positive,mentioned} from './router.mjs'

const builtins=new Map(catalog.map(x=>[x.id,x]))
const rules='.game-studio/skills.json'
const sha=b=>createHash('sha256').update(b).digest('hex')
const kinds=['','design','story','architecture','engine','art','motion','interface','audio','simulation','network','validation','delivery']
const limits=['','Prove assumptions with evidence','Check state continuity','Respect existing ownership','Verify installed API and target build','Clear rights and import settings','Check timing and interruption','Exercise all input paths','Use cleared audio and test mute','Pin seed, clock and hardware','Use authorized sandbox and validate authority','Name the build and baseline','Prepare locally until publication is authorized']
const inputs=['','player goal','world state','interface contract','engine version','asset brief','rig or frame timing','input matrix','cue sheet','simulation or render budget','authority model','reproducible fixture','verified candidate']
const families=[
 ['engine',new Set([...Object.values(leads),'phaser-design-patterns'])],
 ['physics',/^(physics-engine|unity-physics|bevy-physics-3d|godot-physics-jolt|godot-physics-3d-jolt|godot-2d-movement|phaser-arcade-physics|threejs-physics|roblox-physics)$/],
 ['shading',/^(shader-programming|godot-shaders|threejs-shaders|shader-graph-best-practices)$/],
 ['profiling',/^(performance-optimization|godot-debugging-profiling|threejs-performance|pixijs-performance|roblox-performance)$/],
 ['dialogue',/^dialogue-systems-/],['save',/^(save-systems|godot-save-load-systems|bevy-save-load|roblox-data|ue58-sequencer-world-save)$/],
 ['input',/^(input-systems|unity-input-system|unreal-enhanced-input|roblox-input)$/],
 ['camera',/^(camera-systems|roblox-camera)$/],['react-scene',/^(react-three-fiber|threejs-react-three-fiber)$/],
 ['network',/^(multiplayer-netcode|game-multiplayer-netcode-basics|godot-multiplayer(-networking)?|unity-multiplayer-networking|ue-networking-and-replication|roblox-networking(-datastores)?)$/],
 ['navigation',/^(game-ai|unity-navmesh|roblox-npc-ai|game-ai-unity63)$/],
 ['ui',/^(game-ui-ux|game-ui-design|unity-ui|godot-ui-control|roblox-ui|threejs-game-ui-designer)$/],
 ['sound',/^(audio-design|godot-audio|threejs-audio|roblox-audio)$/],
 ['ui-stack',/^unity-ui-(ugui|uitk|imgui)$/]
]
function capability(id){
 return families.find(([,rule])=>rule instanceof Set?rule.has(id):rule.test(id))?.[0]||id
}
export function projectFile(file){
 if(typeof file!=='string'||path.isAbsolute(file)||!fs.realpathSync(file).startsWith(fs.realpathSync('.')+path.sep)||!fs.statSync(file).isFile())throw Error('Expected a project file')
 return file
}
function localSource(file){
 if(path.basename(file)!=='SKILL.md'||fs.statSync(projectFile(file)).size>512000)throw Error('Expected a local SKILL.md of at most 500 KiB')
 const body=fs.readFileSync(file)
 const header=body.toString('utf8',0,8192).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1]||''
 const field=k=>header.match(new RegExp('^'+k+': *(.+)$','m'))?.[1]?.trim().replace(/^["']|["']$/g,'')
 const id=field('name')
 if(!id||!valid(id))throw Error('Expected a lowercase name in skill frontmatter')
 return {id,file,sha256:sha(body),description:field('description')?.slice(0,160)}
}
const valid=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(x)
const list=(a,test=valid)=>Array.isArray(a)&&a.every(test)
const summary=s=>typeof s==='string'&&s.trim().length>0&&s.length<=260
export function discover(files){
 const paths=files.length?files:['.agents','.claude','.cursor','.github','.gemini'].flatMap(base=>{
   const dir=base+'/skills'
   if(!fs.existsSync(dir)||!fs.realpathSync(dir).startsWith(fs.realpathSync('.')+path.sep))return []
   return fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isDirectory()&&e.name!=='master-game-development').map(e=>dir+'/'+e.name+'/SKILL.md').filter(f=>fs.existsSync(f))
 })
 const result=[],seen=new Set()
 for(const file of paths){
  try{
   const row=localSource(file)
   if(!seen.has(row.sha256)){
    const hint=positive(row.id+' '+(row.description||''))
    const engine=mentioned(hint)
    const provides=capability(row.id)
    if(engine)row.suggestedEngine=engine
    if(provides!==row.id)row.suggestedCapability=provides
    result.push(row)
   }
   seen.add(row.sha256)
  }catch(e){result.push({file,error:e.message})}
 }
 return result
}
export function registry(){
 const extra=new Map(), tools=new Set()
 if(fs.existsSync(rules)){
  const data=JSON.parse(fs.readFileSync(projectFile(rules),'utf8'))
  if(!data||!list(data.tools??[])||!Array.isArray(data.skills))throw Error('Invalid skills.json structure')
  for(const tool of data.tools??[])tools.add(tool)
  for(const row of data.skills){
   const allowed=['id','file','sha256','terms','procedure','provides','engine','requires','conflicts','needs','limitation','input']
   if(!row||Object.keys(row).some(k=>!allowed.includes(k)))throw Error('Unsupported skills.json field')
   const {id,terms,procedure,provides,engine,requires=[],conflicts=[],needs=[]}=row
   if(!valid(id)||builtins.has(id)||extra.has(id)||!list(terms,t=>summary(t)&&!!norm(t))||!terms.length||!summary(procedure)||!valid(provides)||
      (row.input!==undefined&&!summary(row.input))||(row.limitation!==undefined&&!summary(row.limitation))||
      (engine!==undefined&&(!valid(engine)||!Object.hasOwn(leads,engine)))||!list(requires)||!list(conflicts)||!list(needs)||conflicts.includes(id))throw Error('Invalid or duplicate skill '+id)
   const source=localSource(row.file)
   if(id!==source.id||row.sha256!==source.sha256)throw Error('Review changed source before activation: '+id)
   extra.set(id,{...row,requires,conflicts,needs})
  }
 }
 function describe(id){
  if(extra.has(id))return extra.get(id)
  const x=builtins.get(id)
  if(!x)throw Error('Unknown skill '+id)
  const provides=capability(id)
  return {id,provides,engine:engineFor(id),use:x.category,terms:x.terms,discipline:kinds[x.stage],input:inputs[x.stage],
   limitation:limits[x.stage],needs:x.bridge?[id]:[],fallback:x.bridge?'native workflow only, bridge unverified':undefined,
   requires:[],conflicts:[],guides:x.guides}
 }
 // Require a complete, acyclic dependency graph even for presently inactive skills.
 const visiting=new Set(),done=new Set()
 function check(id){
  if(done.has(id))return
  if(visiting.has(id))throw Error('Skill dependency cycle at '+id)
  visiting.add(id)
  const x=describe(id)
  x.conflicts.forEach(describe)
  x.requires.forEach(check)
  visiting.delete(id);done.add(id)
 }
 for(const id of extra.keys())check(id)
 function resolve(assignment,request){
  const text=positive(request)
  const matches=[...extra.values()].filter(x=>x.id===request||x.terms.some(t=>has(text,t)))
  const selected=[],excluded=[],reasons={}
  const preferred=matches.sort((a,b)=>Number(b.id===request)-Number(a.id===request)||Number(!!b.engine)-Number(!!a.engine))
  const candidates=[...preferred.map(x=>x.id),...assignment.selected,...assignment.deferred]
  function visit(id,dependency=false){
   if(selected.includes(id))return
   const x=describe(id)
   if(x.engine&&x.engine!==assignment.engine&&(x.engine!=='web'||extra.has(id)))throw Error('requires '+x.engine)
   const unavailable=x.needs.filter(tool=>!tools.has(tool))
   if(unavailable.length&&(!x.fallback||dependency))throw Error('needs '+unavailable.join(','))
   for(const dep of x.requires)visit(dep,true)
   const other=selected.find(key=>{
    const y=describe(key)
    return x.provides===y.provides||x.conflicts.includes(key)||y.conflicts.includes(id)
   })
   if(other)throw Error('overlaps '+other)
   selected.push(id)
   reasons[id]=dependency?'prerequisite':assignment.reasons[id]||'topic match'
  }
  for(const id of candidates){
   const start=selected.length
   try{visit(id)}catch(e){
    for(const key of selected.splice(start))delete reasons[key]
    excluded.push({id,reason:e.message})
   }
  }
  return {engine:assignment.engine,selected:selected.slice(0,5),deferred:selected.slice(5),reasons,excluded}
 }
 return {describe,resolve,extra,tools}
}
