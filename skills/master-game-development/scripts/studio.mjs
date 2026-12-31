import {route,instructions,catalog,brief,guides} from './router.mjs'
import {validate} from './gate.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
const [cmd,id,...args]=process.argv.slice(2)
const root='.game-studio', dir=root+'/history'
const hash=x=>createHash('sha256').update(x).digest('hex')
function requireThat(value,message){if(!value)throw Error(message)}
const routes={
 network:/co-?op|online|multi.?player|mmo|pvp|server/i,
 mobile:/mobile|android|ios\b|touch|phone/i,
 web:/web|browser|html|wasm/i,
 xr:/\b(vr|ar|xr)\b|immersive/i,
 world:/open.world|procedural|sandbox|simulation|strategy|rpg|rogue/i,
 pixel:/pixel|sprite|retro/i,
 spatial:/3d|2\.5d|isometric|realistic|low.poly|stylized/i,
 console:/console|xbox|playstation|switch/i,
 economy:/mobile|casual|monet|shop|purchase|free.to.play|mmo/i,
 large:/aaa|\baa\b|mmo|open.world/i
}
const phases=[
 ['research','Validate audience, comparables, risks and opportunity'],
 ['design','Approve brief, design, architecture, budgets and plan'],
 ['prototype','Prove the riskiest playable loop'],
 ['slice','Validate one representative end-to-end experience'],
 ['production','Complete scoped content and systems'],
 ['qa','Qualify a reproducible release candidate'],
 ['release','Prepare distribution, rollback and support'],
 ['live','Verify authorized rollout and operational health']
]
function digest(file){
 const real=fs.realpathSync(file)
 requireThat(!path.isAbsolute(file)&&real.startsWith(fs.realpathSync('.')+path.sep)&&fs.statSync(real).isFile(),'Expected a project file')
 return hash(fs.readFileSync(real))
}
function main(){
 const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(x=>/^\d{10}\.json$/.test(x)).sort().reverse():[]
 const rev=Number(files[0]?.split('.')[0]||0)
 let state
 for(const file of files){
  try{
   const {data,sum}=JSON.parse(fs.readFileSync(dir+'/'+file))
   if(data.version===1 && data.rev===Number(file.split('.')[0]) && hash(JSON.stringify(data))===sum){state=data;break}
  }catch{}
 }
 const recovered=!!state&&state.rev!==rev
 if(cmd==='init'){
  requireThat(!rev && id,'Supply a concept for a new workspace only')
  const idea=[id,...args].join(' ')
  state={version:1,idea,profiles:Object.keys(routes).filter(k=>routes[k].test(idea)),tasks:{},notes:[]}
  phases.forEach(([key,title],i)=>state.tasks[key]={title,deps:i?[phases[i-1][0]]:[],status:'pending'})
 }
 if(cmd==='guides'){console.log(JSON.stringify(guides(id,args.join(' '))));return}
 if(cmd==='catalog'){
  const search=[id,...args].filter(Boolean).join(' ').toLowerCase()
  console.log(JSON.stringify(catalog.filter(x=>!search||[x.id,x.name,x.category,...x.terms].join(' ').toLowerCase().includes(search)).map(x=>x.id)))
  return
 }
 if(cmd==='read'){console.log(instructions(id));return}
 if(cmd==='route'){
  console.log(JSON.stringify(route([id,...args].filter(Boolean).join(' '),state?.idea),null,2))
  return
 }
 requireThat(state,'Run init first or restore history from backup')
 const tasks=state.tasks, has=k=>Object.hasOwn(tasks,k)
 function invalidate(key){
  const t=tasks[key]
  if(t.status==='stale')return
  t.status='stale'
  delete t.check
  for(const [k,v] of Object.entries(tasks))if(v.deps.includes(key)&&v.status!=='pending')invalidate(k)
 }
 for(const [key,t] of Object.entries(tasks)){
  if(t.status==='verified'||t.check?.ok){
   for(const [file,sum] of Object.entries(t.inputs||{})){
    try{if(digest(file)===sum)continue}catch{}
    invalidate(key);break
   }
  }
 }
 const ready=t=>t.deps.every(k=>tasks[k].status==='verified')
 // Read-only handoff. Resume interrupted work before starting another task.
 function assign(key,focus=''){
  const phase=phases.some(([name])=>name===key)?key:''
  return route(focus||(phase?'':tasks[key].title),state.idea,phase)
 }
 if(cmd==='next'){
  const available=Object.keys(tasks).filter(k=>ready(tasks[k])&&['running','pending','stale'].includes(tasks[k].status))
  const downstream=new Map(Object.keys(tasks).map(k=>[k,[]]))
  for(const [key,task] of Object.entries(tasks))for(const dep of task.deps)downstream.get(dep).push(key)
  function reach(key){
   const visited=new Set(downstream.get(key))
   for(const k of visited)for(const child of downstream.get(k))visited.add(child)
   return visited.size
  }
  const priority={running:0,stale:1,pending:2}
  const rank=available.map(key=>({key,unlocks:reach(key),priority:priority[tasks[key].status]}))
   .sort((a,b)=>a.priority-b.priority||b.unlocks-a.unlocks)
  const key=rank[0]?.key
  const blocked=Object.keys(tasks).filter(k=>tasks[k].status==='blocked')
  const result={rev:state.rev,recovered,blocked,complete:Object.values(tasks).every(v=>v.status==='verified')}
  if(key){
   const task=tasks[key],resume=task.status==='running'
   Object.assign(result,{task:key,status:task.status,title:task.title,downstream:rank[0].unlocks,
    action:(resume?'brief ':'start ')+key,assignment:resume&&task.assignment||assign(key)})
  }
  console.log(JSON.stringify(result,null,2))
  return
 }
 const t=tasks[id]
 if(cmd==='brief'){
  requireThat(has(id)&&t.status==='running','Expected a running task')
  const assignment=t.assignment||assign(id)
  console.log(JSON.stringify({assignment,procedures:brief(assignment,Number(args[0]??1))},null,2))
  return
 }
 let failed=false
 if(cmd==='add'){
  const [gate,deplist,...title]=args
  requireThat(/^[a-z][a-z0-9_-]*$/.test(id)&&!has(id)&&has(gate)&&title.length,'add ID GATE DEPS|- TITLE')
  const deps=deplist==='-'?[]:deplist.split(',')
  function reaches(k){return k===gate||tasks[k].deps.some(reaches)}
  requireThat(deps.every(k=>has(k)&&!reaches(k)),'Unknown or cyclic dependency')
  tasks[id]={title:title.join(' '),deps,status:'pending'}
  tasks[gate].deps.push(id)
  if(tasks[gate].status!=='pending')invalidate(gate)
 }else if(cmd==='note'){
  requireThat(id&&args.length,'note CATEGORY TEXT')
  state.notes.push({at:new Date().toISOString(),category:id,text:args.join(' ')})
 }else if(!['init','status','show'].includes(cmd)){
  requireThat(has(id),'Unknown task')
  if(cmd==='reopen')invalidate(id)
  else if(cmd==='block'){
   requireThat(args.length,'Give blocker and recovery step')
   invalidate(id);t.status='blocked';t.reason=args.join(' ')
  }else{
   requireThat(ready(t),'Prerequisites incomplete')
   if(cmd==='start'){
    requireThat(t.status!=='verified','Reopen first')
    t.assignment=assign(id,args.join(' '))
    t.status='running';delete t.reason;delete t.check;delete t.inputs
   }else{
    requireThat(t.status==='running','Start task first')
    if(cmd==='check'){
     const split=args.indexOf('--')
     const inputs=split<0?[]:args.slice(0,split)
     const command=args.slice(split+1)
     requireThat(command.length,'check ID [FILES --] EXECUTABLE ARGS...')
     t.inputs=Object.fromEntries(inputs.map(f=>[f,digest(f)]))
     const result=spawnSync(command[0],command.slice(1),{stdio:'inherit',timeout:1800000})
     failed=result.status!==0
     t.check={command,ok:!failed,exit:result.status,error:result.error?.message,at:new Date().toISOString()}
    }else if(cmd==='pass'){
     requireThat(t.check?.ok&&args.length,'Passing check and evidence files required')
     if(phases.some(([key])=>key===id))args.push(...validate(id,args[0]))
     for(const f of args){
      requireThat(fs.statSync(f).size>0,'Empty evidence')
      t.inputs[f]=digest(f)
     }
     t.status='verified'
    }else throw Error('Unknown action')
   }
  }
 }
 if(!['status','show'].includes(cmd)){
  fs.mkdirSync(dir,{recursive:true})
  Object.assign(state,{rev:rev+1,updated:new Date().toISOString(),action:cmd,previous:state.rev??0})
  const temp=dir+'/'+randomUUID()+'.tmp'
  const fd=fs.openSync(temp,'wx',0o600)
  try{
   fs.writeFileSync(fd,JSON.stringify({data:state,sum:hash(JSON.stringify(state))},null,2))
   fs.fsyncSync(fd)
  }finally{fs.closeSync(fd)}
  try{fs.linkSync(temp,dir+'/'+String(state.rev).padStart(10,'0')+'.json')}
  catch(e){if(e.code==='EEXIST')throw Error('Concurrent update. Reload status and reconcile.');throw e}
  finally{fs.unlinkSync(temp)}
 }
 const entries=Object.entries(tasks)
 console.log(JSON.stringify(cmd==='show'?state:{
  rev:state.rev,recovered,profiles:state.profiles,
  procedures:cmd==='start'?brief(t.assignment):undefined,
  assignments:Object.fromEntries(entries.filter(([,v])=>v.status==='running'&&v.assignment).map(([k,v])=>[k,v.assignment])),
  active:entries.filter(([,v])=>!['pending','verified'].includes(v.status)).map(([k,v])=>[k,v.status,v.reason||v.check?.ok]),
  ready:entries.filter(([,v])=>ready(v)&&['pending','stale'].includes(v.status)).map(([k])=>k),
  verified:entries.filter(([,v])=>v.status==='verified').map(([k])=>k),latest:state.notes.slice(-2)
 },null,2))
 if(failed)process.exitCode=1
}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
