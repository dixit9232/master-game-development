import {gamePlan,featurePlan,bind,packet,template,checkBudget,auditFiles} from './managed.mjs'
import {registry,discover,projectFile} from './registry.mjs'
import {positive,route,instructions,catalog,brief,guides} from './router.mjs'
import {validate} from './gate.mjs'
import fs from 'node:fs'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {spawnSync} from 'node:child_process'
let [cmd,id,...args]=process.argv.slice(2)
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
function ensurePrivateDir(name){
 fs.mkdirSync(name,{recursive:true,mode:0o700})
 requireThat(fs.realpathSync(name)===path.resolve(name),'Use a project-local ledger without directory links')
}
function digest(file){
 const fd=fs.openSync(projectFile(file),'r')
 try{
  const h=createHash('sha256')
  const chunk=Buffer.allocUnsafe(65536)
  let n
  while((n=fs.readSync(fd,chunk))>0)h.update(chunk.subarray(0,n))
  return h.digest('hex')
 }finally{fs.closeSync(fd)}
}
const out=value=>console.log(JSON.stringify(value))
function main(){
 const input=[id,...args].filter(Boolean)
 if(cmd==='discover')return out(discover(input))
 if(cmd==='describe')return out(registry().describe(id))
 if(cmd==='audit'){
  const findings=auditFiles(input)
  if(findings.some(f=>f.error))process.exitCode=1
  return out(findings)
 }
 const stepping=cmd==='step'
 let card

 for(const folder of [root,dir])if(fs.existsSync(folder))
  requireThat(fs.realpathSync(folder)===path.resolve(folder),'Project ledger paths must not be symbolic links')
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
 if(cmd==='plan'||cmd==='feature'){
  const idea=(cmd==='plan'?input:args).join(' ').trim()
  requireThat(idea,'Supply a project idea or feature objective')
  if(!state){
   requireThat(!rev,'Restore history before planning')
   state={version:1,idea,profiles:Object.keys(routes).filter(k=>routes[k].test(positive(idea))),tasks:{},notes:[]}
  }
  if(cmd==='plan'){
   if(state.mode==='game'&&state.idea===idea)return out({rev:state.rev,count:Object.keys(state.tasks).length,action:'step'})
   requireThat(!rev,'Existing plan protected. Use feature for new work.')
   const plan=gamePlan(idea)
   state.tasks=plan.tasks;state.engine=plan.engine;state.mode='game';state.excluded=plan.excluded
  }else{
   requireThat(/^[a-z][a-z0-9_-]{0,63}$/.test(id),'feature ID OBJECTIVE')
   if(Object.hasOwn(state.tasks,id)){
    requireThat(state.tasks[id].title===idea&&state.tasks[id].contract,'Task ID already used')
    return out({rev:state.rev,id,action:'step '+id})
   }
   if(!rev)state.mode='features'
  }
 }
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
  const prompt=input.join(' ')
  const assignment=route(prompt,[state?.idea,state?.scope].filter(Boolean).join(', '))
  const reg=registry()
  return out(assignment.reasons[prompt]==='exact ID'?assignment:reg.resolve(assignment,prompt))
 }
 requireThat(state,'Use plan or feature first, or restore history from backup')
 if(cmd==='refine'){
  const scope=input.join(' ').trim()
  requireThat(state.mode==='game'&&scope,'refine needs a managed game and scope details')
  if(state.scope===scope)return out({rev:state.rev,action:'step'})
  requireThat(state.tasks.design.status==='pending'&&!state.custom,'Refine before starting design or adding custom work')
  const text=state.idea+', '+scope
  const plan=gamePlan(text)
  requireThat(!state.engine||state.engine===plan.engine,'Engine conflict with current plan')
  requireThat(JSON.stringify(plan.tasks.research.contract.skills)===JSON.stringify(state.tasks.research.contract.skills),
   'Cannot replace an existing research assignment')
  plan.tasks.research=state.tasks.research
  state.tasks=plan.tasks
  state.engine=plan.engine
  state.excluded=plan.excluded
  state.scope=scope
  state.profiles=Object.keys(routes).filter(k=>routes[k].test(positive(text)))
 }
 const concept=[state.idea,state.scope].filter(Boolean).join(', ')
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
  if(tasks[key].contract)return bind(tasks[key])
  const phase=phases.some(([name])=>name===key)?key:''
  return route(focus||(phase?'':tasks[key].title),state.idea,phase)
 }
 if(cmd==='next'||(stepping&&!id)){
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
  if(key&&!stepping){
   const task=tasks[key],resume=task.status==='running'
   Object.assign(result,{task:key,status:task.status,title:task.title,downstream:rank[0].unlocks,
    action:(task.contract?'step ':resume?'brief ':'start ')+key,assignment:resume&&task.assignment||assign(key)})
  }
  if(!stepping||!key)return out(result)
  id=key
 }
 if(cmd==='feature'){
  state.custom=true
  tasks[id]=featurePlan(args.join(' '),concept)
  if(state.mode!=='features'&&has('production')){
   tasks[id].deps=['design']
   tasks.production.deps.push(id)
   if(tasks.production.status!=='pending')invalidate('production')
  }
 }
 const t=tasks[id]
 if(cmd==='evidence'){
  requireThat(has(id),'Unknown task')
  return out({id,status:t.status,report:t.report,log:t.check?.log,reason:t.reason,checks:t.contract?.checks,excluded:t.excluded})
 }
 if(cmd==='template'){
  requireThat(has(id)&&t.contract,'Expected a managed task')
  return out(template(id,t,tasks.design?.budgets))
 }
 if(stepping){
  requireThat(has(id)&&t.contract,'Use next and start for legacy tasks')
  requireThat(ready(t)&&['running','stale','pending'].includes(t.status),'Task is blocked, verified or waiting on a dependency')
  card=packet(state,id,Number(args[0]??1))
  if(t.status==='running')return out(card)
  cmd='start'
 }
 if(cmd==='brief'){
  if(t?.contract){
   requireThat(t.status==='running','Expected a running task')
   return out(packet(state,id,Number(args[0]??1)))
  }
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
  state.custom=true
  tasks[id]=state.mode?featurePlan(title.join(' '),concept):{title:title.join(' '),status:'pending'}
  tasks[id].deps=deps
  tasks[gate].deps.push(id)
  if(tasks[gate].status!=='pending')invalidate(gate)
 }else if(cmd==='note'){
  requireThat(id&&args.length,'note CATEGORY TEXT')
  state.notes.push({at:new Date().toISOString(),category:id,text:args.join(' ')})
 }else if(!['init','status','show','plan','feature','refine'].includes(cmd)){
  requireThat(has(id),'Unknown task')
  if(cmd==='reopen')invalidate(id)
  else if(cmd==='block'){
   requireThat(args.length,'Give blocker and recovery step')
   invalidate(id);t.status='blocked';t.reason=args.join(' ')
  }else{
   requireThat(ready(t),'Prerequisites incomplete')
   if(cmd==='start'){
    requireThat(t.status!=='verified','Reopen first')
    if(t.contract&&t.status==='running')return out(packet(state,id))
    if(t.contract){
     card??=packet(state,id)
     const {engine,skills}=t.contract
     t.assignment={engine,selected:skills.slice(0,5),deferred:skills.slice(5)}
    }else t.assignment=assign(id,args.join(' '))
    t.status='running';delete t.reason;delete t.check;delete t.inputs
   }else{
    requireThat(t.status==='running','Start task first')
    if(cmd==='check'){
     const split=args.indexOf('--')
     const inputs=split<0?[]:args.slice(0,split)
     const command=args.slice(split+1)
     let log,result,fd
     try{
      requireThat(command.length,'check ID [FILES --] EXECUTABLE ARGS...')
      if(t.contract){
       bind(t)
       requireThat(inputs.length,'Track the implementation and test files before --')
       t.findings=auditFiles(inputs)
       const errors=t.findings.filter(x=>x.error)
       requireThat(!errors.length,JSON.stringify(errors.slice(0,5)))
       requireThat(!['true','echo',':'].includes(path.basename(command[0]))&&
        !(command.length===2&&['--version','-v'].includes(command[1])),'Run an actual test')
       ensurePrivateDir(root+'/runs')
       log=root+'/runs/'+randomUUID()+'.log'
       fd=fs.openSync(log,'wx',0o600)
      }
      t.inputs=Object.fromEntries(inputs.map(f=>[f,digest(f)]))
      result=spawnSync(command[0],command.slice(1),{stdio:t.contract?['ignore',fd,fd]:'inherit',timeout:1800000})
      failed=result.status!==0
      if(t.contract){
       if(!failed)for(const [file,sum] of Object.entries(t.inputs)){
        requireThat(digest(file)===sum,'Input changed during check: '+file)
       }
       t.inputs[log]=digest(log)
       if(failed)t.error=result.error?.message||'Test exited '+(result.status??result.signal)
       else delete t.error
      }
     }catch(error){
      if(!t.contract)throw error
      failed=true
      t.error=error.message
     }finally{if(fd!==undefined)fs.closeSync(fd)}
     if(failed&&t.contract)t.attempts=(t.attempts||0)+1
     t.check={command,ok:!failed,log,exit:result?.status,error:t.error||result?.error?.message,at:new Date().toISOString()}
    }else if(cmd==='pass'){
     requireThat(t.check?.ok&&args.length,'Passing check and evidence files required')
     if(t.contract){
      bind(t)
      projectFile(args[0])
      const report=JSON.parse(fs.readFileSync(args[0],'utf8'))
      requireThat(report.command===t.check.command.join(' '),'Report command differs from checked command')
      for(const c of report.checks||[])projectFile(c.proof)
      const proofs=validate(id,args[0])
      checkBudget(t,report,tasks.design?.budgets)
      if(t.contract.stage==='design')t.budgets=report.budgets
      for(const check of t.contract.checks)
       requireThat(report.checks.some(c=>c.name===check),'Missing required check '+check)
      requireThat(proofs.every(f=>fs.realpathSync(f)!==fs.realpathSync(args[0])),'Report cannot prove itself')
      const inputs=Object.keys(t.inputs).filter(file=>file!==t.check.log).map(f=>fs.realpathSync(f))
      requireThat(proofs.every(f=>!inputs.includes(fs.realpathSync(f))),'Use observed output as evidence, not a test input')
      requireThat(!t.findings?.length||report.reviewedFindings===true,'Review findings before accepting the report')
      t.report=args[0];args.push(...proofs)
     }else if(phases.some(([key])=>key===id))args.push(...validate(id,args[0]))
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
  ensurePrivateDir(dir)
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
 if(card)return out(card)
 if(['plan','refine','feature'].includes(cmd))return out({rev:state.rev,count:Object.keys(tasks).length,excluded:cmd==='feature'?t.excluded:state.excluded,action:cmd==='feature'?'step '+id:'step'})
 if(t?.contract&&['pass','check','block','reopen'].includes(cmd)){
  const info={id,rev:state.rev,status:t.status}
  if(cmd==='check')Object.assign(info,{ok:t.check.ok,log:t.check.log,error:t.error,findings:t.findings?.slice(0,5),action:failed?'step '+id:'template '+id})
  if(failed){console.error(JSON.stringify(info));process.exitCode=1;return}
  return out(info)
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
