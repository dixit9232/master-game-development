// Reproducible handoff comparison. Measure compact JSON, including every page.
// These are CLI output sizes. No model, API, game engine or tokenizer is involved.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const script=fileURLToPath(new URL('../skills/master-game-development/scripts/studio.mjs',import.meta.url))
const cases=[
 ['Research','Godot tower defense with a shop and saves'],
 ['Movement','Godot 2D platformer','Fix jump after restart'],
 ['UI','Unity co-op game','Restore gamepad input and HUD focus after reconnect'],
 ['Rendering','Three.js puzzle','Optimize bloom and shader performance on mobile'],
 ['Saves','Bevy RPG','Fix save migration with inventory and dialogue']
]
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'studio-size-'))
function measure(index,managed){
 const [,pitch,focus]=cases[index]
 const cwd=path.join(dir,index+'-'+managed)
 fs.mkdirSync(cwd)
 const invoke=(...args)=>JSON.parse(execFileSync(process.execPath,[script,...args],{cwd,encoding:'utf8'}))
 const chars=result=>JSON.stringify(result).length
 invoke(managed?'plan':'init',pitch)
 const key=focus?'probe':'research'
 if(focus)invoke('add',key,'qa','-',focus)
 let card=invoke(managed?'step':'start',key)
 let count=chars(card)
 if(managed){
  while(card.more){
   card=invoke(...card.more.split(' '))
   count+=chars(card)
  }
 }else{
  const left=card.assignments[key].deferred.length
  for(let page=2;page<=1+Math.ceil(left/5);page++)count+=chars(invoke('brief',key,String(page)))
 }
 return count
}
try{
 const results=cases.map(([task],index)=>({task,legacy:measure(index,false),managed:measure(index,true)}))
 console.table(results)
 const sum=field=>results.reduce((total,row)=>total+row[field],0)
 console.log('Compact JSON characters across all handoff pages:',sum('legacy'),'legacy,',sum('managed'),'managed.')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
