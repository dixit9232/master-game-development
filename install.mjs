#!/usr/bin/env node
import {createHash,randomUUID} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
const name='master-game-development'
const src=fileURLToPath(new URL('./skills/'+name,import.meta.url))
const roots={codex:'.agents',claude:'.claude',cursor:'.cursor',copilot:'.github',gemini:'.gemini'}
const [cmd,...args]=process.argv.slice(2)
function fail(message){ console.error(message); process.exit(1) }
const legacy={
  "SKILL.md": "bce2352a3e26deb67f32c575457c4921cfc5d9d9ab1ae521cb5347af86d247c3",
  "references/discovery.md": "62a7450bc0d2f9afe950775979f5ff9f81be09d4ddbfea5d729dd9ba2547913d",
  "references/experience.md": "99957b73df8dccf425e5fb48b79184b33c08f95931983b00c125c1fa68d8e084",
  "references/implementation.md": "69cc675730bfac09a232a201057aaba7a7213c3d68d2a9cca104c818e7d7698c",
  "references/profiles.md": "cfb9f0671721a9f977370e168d43ec583b917817898f76fb947cb2323318a9e6",
  "references/validation.md": "fc23818cb1e6f9cefe6d75443364cc3d72d53645332099fa0ca795d5d41e7a74",
  "references/workflow.md": "7260bece53c9a706146e9356ed7308851a341df18c26d00bd178a96fce165e8c",
  "scripts/gate.mjs": "834efe1c257c2a6a1f087d2d4e45c579832272216ffa05293d47bc9ff596498d",
  "scripts/studio.mjs": "a0ea16129e011a64649533335e797094e2d589059dbbfda9d1337c377c922ffe"
}
const checksum=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
function inventory(dir,base=''){
  const result=[]
  for(const e of fs.readdirSync(path.join(dir,base),{withFileTypes:true})){
    const file=base+e.name
    if(e.isDirectory()) result.push(...inventory(dir,file+'/'))
    else if(e.isFile()) result.push(file)
    else throw Error('Refusing linked or special file '+file)
  }
  return result
}
function install(root,hashes,count){
  const base=path.join(root,'skills'), dst=path.join(base,name)
  for(const p of [root,base,dst]) if(fs.lstatSync(p,{throwIfNoEntry:false})?.isSymbolicLink()) fail('Refusing symlink '+p)
  fs.mkdirSync(base,{recursive:true})
  const exists=fs.existsSync(dst)
  const previous=exists?inventory(dst):[]
  const index='installed-files.json'
  const known=previous.includes(index)?JSON.parse(fs.readFileSync(path.join(dst,index),'utf8')):legacy
  const tmp=fs.mkdtempSync(path.join(base,'.install-'))
  const saved=path.join(base,'.previous-'+randomUUID())
  const conflicts=[]
  try{
    if(exists)fs.cpSync(dst,tmp,{recursive:true})
    for(const [file,hash] of Object.entries(hashes)){
      const output=path.join(tmp,file)
      if(fs.existsSync(output)){
        const current=checksum(output)
        if(current===hash)continue
        if(current!==known[file]){
          conflicts.push(file)
          continue
        }
      }
      fs.mkdirSync(path.dirname(output),{recursive:true})
      fs.copyFileSync(path.join(src,file),output)
      if(checksum(output)!==hash)throw Error('Copy mismatch '+file)
    }
    fs.writeFileSync(path.join(tmp,index),JSON.stringify(hashes,null,2))
    if(exists)fs.renameSync(dst,saved)
    try{fs.renameSync(tmp,dst)}
    catch(e){if(exists)fs.renameSync(saved,dst);throw e}
    if(exists)fs.rmSync(saved,{recursive:true,force:true})
    console.log((exists?'Updated ':'Installed ')+dst+' with '+count+' specialists')
    if(conflicts.length)console.warn('Preserved local versions in '+dst+'. Review before use: '+conflicts.join(', '))
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}
if(!cmd || cmd==='--help'){
  console.log('game-studio init [--ai codex|claude|cursor|copilot|gemini|all]\ngame-studio studio <command>')
}else if(cmd==='init'){
  const ai=args[1]??'codex'
  if(args.length && (args.length!==2 || args[0]!=='--ai' || !(ai==='all'||Object.hasOwn(roots,ai)))) fail('Invalid --ai')
  const catalog=JSON.parse(fs.readFileSync(path.join(src,'catalog.json')))
  const hashes=Object.fromEntries(inventory(src).map(file=>[file,checksum(path.join(src,file))]))
  for(const row of catalog)if(!hashes[row.file])fail('Missing '+row.id)
  const lock=JSON.parse(fs.readFileSync(path.join(src,'library','lock.json')))
  for(const ref of lock)if(hashes['library/'+ref.path]!==ref.sha256)fail('Invalid source '+ref.path)
  for(const root of ai==='all'?Object.values(roots):[roots[ai]])install(root,hashes,catalog.length)
}else if(cmd==='studio'){
  const result=spawnSync(process.execPath,[path.join(src,'scripts/studio.mjs'),...args],{stdio:'inherit'})
  process.exitCode=result.status??1
}else fail('Run game-studio --help')
