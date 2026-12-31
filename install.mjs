#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
const name='master-game-development'
const src=fileURLToPath(new URL('./skills/'+name,import.meta.url))
const roots={codex:'.agents',claude:'.claude',cursor:'.cursor',copilot:'.github',gemini:'.gemini'}
const [cmd,...args]=process.argv.slice(2)
function fail(message){ console.error(message); process.exit(1) }
if(!cmd || cmd==='--help'){
  console.log('game-studio init [--ai codex|claude|cursor|copilot|gemini|all]\ngame-studio studio <command>')
}else if(cmd==='init'){
  const ai=args[1]??'codex'
  if(args.length && (args.length!==2 || args[0]!=='--ai' || !(ai==='all'||Object.hasOwn(roots,ai)))) fail('Invalid --ai')
  for(const root of ai==='all'?Object.values(roots):[roots[ai]]){
    const base=path.join(root,'skills'), dst=path.join(base,name)
    for(const p of [root,base,dst]) if(fs.lstatSync(p,{throwIfNoEntry:false})?.isSymbolicLink()) fail('Refusing symlink '+p)
    if(fs.existsSync(dst)){console.log('Preserved existing '+dst);continue}
    fs.mkdirSync(base,{recursive:true})
    const tmp=fs.mkdtempSync(path.join(base,'.install-'))
    try{
      fs.cpSync(src,tmp,{recursive:true})
      fs.renameSync(tmp,dst)
      console.log('Installed '+dst)
    }finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }
}else if(cmd==='studio'){
  const result=spawnSync(process.execPath,[path.join(src,'scripts/studio.mjs'),...args],{stdio:'inherit'})
  process.exitCode=result.status??1
}else fail('Run game-studio --help')
