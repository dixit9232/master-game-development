import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const home=new URL('../',import.meta.url)
export const catalog=JSON.parse(fs.readFileSync(new URL('catalog.json',home)))
const byId=new Map(catalog.map(x=>[x.id,x]))
const norm=s=>s.toLowerCase().replace(/c#/g,'csharp').replace(/c\+\+/g,'cpp').replace(/[^a-z0-9]+/g,' ').trim()
const has=(s,t)=>(' '+s+' ').includes(' '+norm(t)+' ')
const leads={
 godot:'godotprompter',unity:'unity-agent-plugin',unreal:'unreal-engine-skills',bevy:'bevy-ecs-gamedev',
 phaser:'phaser-official',pixijs:'pixijs-skills',threejs:'threejs-game-skills',playcanvas:'playcanvas-skills',
 roblox:'roblox-luau',pygame:'pygame-core',ebitengine:'ebitengineer',love2d:'love2d-mcp',defold:'defold-mcp-fulviuus',
 babylonjs:'babylon-mcp',renpy:'renpy-standalone-skill',excalibur:'create-excalibur-mcp',gamemaker:'gamemaker-mcp-server',
 cocos:'cocos-mcp-romarogov',panda3d:'panda3d-cli-skill',cryengine:'cryengine-skill',o3de:'o3de-mcp',
 msw:'msw-scripting',spritekit:'spritekit-tabletopkit',web:'game-engine-copilot'
}
const aliases={unreal:['ue5','ue4','uproject','ue 5'],godot:['gdscript','godot 4'],pixijs:['pixi js','pixi'],threejs:['three js','r3f','react three fiber','react 3 fiber'],msw:['maplestory worlds'],love2d:['love 2d'],renpy:['ren py'],babylonjs:['babylon js'],ebitengine:['ebiten'],roblox:['luau'],web:['html5','browser','canvas']}
const engines=Object.keys(leads)
function mentioned(text){
 return engines.find(e=>[e,...(aliases[e]||[])].some(a=>has(text,a)))
}
function detect(){
 const names=fs.readdirSync('.')
 const read=file=>{
  try{if(fs.lstatSync(file).isFile()&&fs.statSync(file).size<1e6)return fs.readFileSync(file,'utf8')}catch{}
  return ''
 }
 if(names.includes('project.godot'))return 'godot'
 if(fs.existsSync('ProjectSettings/ProjectVersion.txt'))return 'unity'
 if(names.some(f=>f.endsWith('.uproject')))return 'unreal'
 if(names.includes('game.project'))return 'defold'
 if(names.some(f=>f.endsWith('.yyp')))return 'gamemaker'
 if(names.some(f=>f.endsWith('.project.json')&&/"\$className"|"\$path"/.test(read(f))))return 'roblox'
 if(names.some(f=>f.endsWith('.mlua')))return 'msw'
 if(/^bevy\s*[.=]/m.test(read('Cargo.toml')))return 'bevy'
 if(read('go.mod').includes('ebiten'))return 'ebitengine'
 if(/pygame/.test(read('requirements.txt')+read('pyproject.toml')))return 'pygame'
 if(/love\./.test(read('main.lua')))return 'love2d'
 try{
  const pkg=JSON.parse(read('package.json'))
  const deps={...pkg.dependencies,...pkg.devDependencies}
  for(const [dep,engine] of Object.entries({'phaser':'phaser','pixi.js':'pixijs','playcanvas':'playcanvas','@babylonjs/core':'babylonjs','@react-three/fiber':'threejs',three:'threejs',excalibur:'excalibur'}))
    if(Object.hasOwn(deps,dep))return engine
 }catch{}
 return null
}
const phases={
 research:['indie-game-marketing-skills','game-design-hub','game-development-orchestrator'],
 design:['game-docs','game-engine-architecture','claude-code-game-studios'],
 prototype:['game-loop','hybrid-prototype'],slice:['game-feel-gamedev','game-visuals'],
 production:['level-design-gamedev','create-game-assets'],qa:['game-testing-pranesh','performance-optimization','game-testing-polish'],
 release:['launch-checklist','game-ci-pipeline'],live:['sentry-mcp','game-testing-polish']
}
const topic=[
 [/\b(procedural (?:levels?|maps?|worlds?|dungeons?))\b/,{default:'procedural-gen'}],
 [/\b(deckbuilder|deckbuilding)\b/,{default:'card-game'}],
 [/\b(screenshot|screenshots|screen capture|visual snapshot)\b/,{unity:'unity-cli-loop',default:'skill-sentry-visual-qa'}],
 [/\b(camera|cameras|follow cam|screen shake)\b/,{roblox:'roblox-camera',default:'camera-systems'}],
 [/\b(controls?|input|rebind|rebinding|controller|controllers|gamepad)\b/,{unity:'unity-input-system',unreal:'unreal-enhanced-input',roblox:'roblox-input',default:'input-systems'}],
 [/\b(quest log|quests|questline|quest tracker|side quest|rpg quest)\b/,{default:'rpg-genre-gamedev'}],
 [/\b(tower defen[cs]e|tower defen[cs]es)\b/,{default:'tower-defense'}],
 [/\b(puzzles?|sokoban|match three)\b/,{default:'puzzle'}],
 [/\b(cards? game|deck ?builder|deck building)\b/,{default:'card-game'}],
 [/\b(web game|browser game|html5 game)\b/,{default:'develop-web-game'}],
 [/\b(level editor|tile ?maps?|tile set)\b/,{godot:'godot-tilemap',unity:'unity-tilemap-2d'}],
 [/\b(audio|sfx|sound)\b/,{godot:'godot-audio',threejs:'threejs-audio',roblox:'roblox-audio'}],
 [/\b(navmesh|pathfinding|navigation ai)\b/,{unity:'unity-navmesh',roblox:'roblox-npc-ai',default:'game-ai'}],
 [/\b(behavior trees?|behaviour trees?|utility ai)\b/,{unreal:'unreal-behavior-trees',default:'ai-behavior-trees-utility-ai'}],
 [/\b(steam|steamworks)\b/,{default:'steam-publish'}],
 [/\b(itch|itchio)\b/,{default:'dcc-itchio'}],
 [/\b(meta quest|oculus quest|quest (?:2|3|pro|headset|vr)|openxr)\b/,{default:'meta-quest-agentic-tools'}],
 [/\b(dialog|dialogues|conversations)\b/,{default:'dialogue-systems-gamedev'}],
 [/\b(jumps?|jumping|platforming)\b/,{default:'platformer'}],
 [/\b(lag|stutters?|hitches|profiling|profiler)\b/,{godot:'godot-debugging-profiling',unity:'unity-profiler-mcp',unreal:'cli-anything-unrealinsights',default:'performance-optimization'}],
 [/\b(3d|shooter|fps game)\b/,{godot:'godot-3d-essentials',default:'game-visuals'}],
 [/\b(2d|isometric|mobile|touch)\b/,{default:'game-ui-ux'}],
 [/\b(multiplayer|co op|reconnect|networking|netcode)\b/,{godot:'godot-multiplayer',unity:'unity-multiplayer-networking',unreal:'ue-networking-and-replication',roblox:'roblox-networking-datastores',default:'multiplayer-netcode'}],
 [/\b(save|saves|saving|persistence)\b/,{godot:'godot-save-load-systems',bevy:'bevy-save-load',unreal:'ue58-sequencer-world-save',roblox:'roblox-data',default:'save-systems'}],
 [/\b(animation|animate|animator|animations)\b/,{unity:'unity-animation',godot:'godot-animation',threejs:'threejs-animation',roblox:'roblox-animation-vfx',unreal:'ue59-metahuman-animation'}],
 [/\b(physics|collision|rigidbody)\b/,{godot:'godot-physics-jolt',unity:'unity-physics',bevy:'bevy-physics-3d',default:'physics-engine'}],
 [/\b(hud|ui|menus?)\b/,{godot:'godot-ui-control',unity:'unity-ui',threejs:'threejs-game-ui-designer',roblox:'roblox-ui',default:'game-ui-ux'}],
 [/\b(qa|tests?|testing|playtest)\b/,{godot:'godot-gdscript-headless-testing',unity:'unity-test-framework',pygame:'pygame-headless-test-and-release',web:'web-game-playtest',phaser:'web-game-playtest',threejs:'web-game-playtest',default:'game-testing-pranesh'}],
 [/\b(shaders?|shading)\b/,{godot:'godot-shaders',unity:'shader-graph-best-practices',threejs:'threejs-shaders',default:'shader-programming'}],
 [/\b(story|dialogue|narrative)\b/,{default:'dialogue-systems-gamedev'}],
 [/\b(sfx|audio|music|sound)\b/,{default:'audio-design'}],
 [/\b(pixel art|pixel game|sprites?)\b/,{default:'pixel-art-studio'}],
 [/\b(steam|itch|itchio|google play)\b/,{default:'launch-checklist'}]
]
// Drop bounded negative clauses before engine detection and keyword scoring.
// Keep the positive clause following a comma, conjunction or change of direction.
function positive(text){
 return norm(text.toLowerCase()
   .replace(/\b(?:instead of|rather than|without|except|avoid|exclude|no|not(?! only)|do not use|don't use)\s+[^,.;!?\n]*?(?=[,.;!?\n]|\s+(?:but|with|for|use|add|include|instead|and then)\b|$)/g,' ')
   .replace(/\bsave (?:a |the )?(?=screenshot|screen capture|image|video|frame|file as)/g,'')
   .replace(/\b(?:meta|oculus) quest\b/g,'openxr'))
}
// Alternatives stay reachable by ID. Avoid spending two slots on the same job.
const alternatives=[
 ['threejs-react-three-fiber','react-three-fiber'],
 ['godot-save-load-systems','save-systems'],
 ['roblox-networking-datastores','roblox-networking'],
 ['godot-audio','audio-design'],['roblox-audio','audio-design'],['threejs-audio','audio-design'],
 ['unity-navmesh','game-ai'],['roblox-npc-ai','game-ai']
]
const leadSet=new Set(Object.values(leads))
const index=catalog.map(row=>({
 row,
 target:Object.hasOwn(row,'engine')?row.engine:mentioned(norm(row.id)),
 words:[...new Set([row.id,...row.terms].map(norm))].filter(w=>w&&!engines.includes(w))
}))
export function route(prompt='',idea='',phase=''){
 const query=positive(prompt)
 const concept=positive(idea)
 const project=detect()
 const request=mentioned(query)
 const engine=(request==='web'?null:request)||project||mentioned(concept)||request||null
 const exact=byId.get(prompt.trim())
 if(exact)return {engine:exact.engine||mentioned(norm(exact.id))||engine,selected:[exact.id],deferred:[],reasons:{[exact.id]:'exact ID'}}
 const focus=prompt.trim()?query:concept
 const lead=leads[engine]
 const scores=new Map(),reasons={}
 const stageScope={research:[1,12],design:[1,2,3,7,10],qa:[7,10,11],release:[11,12],live:[10,11,12]}
 const scope=!query && Object.hasOwn(stageScope,phase)?stageScope[phase]:null
 function add(id,weight,reason){
   if(!id||!byId.has(id)||(scope&&!scope.includes(byId.get(id).stage)))return
   if(weight>(scores.get(id)||0)){scores.set(id,weight);reasons[id]=reason}
 }
 const defaults=Object.hasOwn(phases,phase)?phases[phase]:[]
 defaults.forEach((id,i)=>add(id,query?35-i:105-i,'phase '+phase))
 const phaser3=engine==='phaser'&&(has(focus,'phaser 3')||(!has(focus,'phaser 4')&&has(concept,'phaser 3')))
 for(const [pattern,mapping] of topic){
   const match=focus.match(pattern)
   if(match)add(mapping[engine]||mapping.default,mapping[engine]?85:70,'intent '+match[0])
 }
 const standalone=engine===null
 for(const {row,target,words} of index){
   if(target&&target!==engine&&target!=='web')continue
   if(leadSet.has(row.id)&&row.id!==lead)continue
   if(row.id==='phaser-official'&&phaser3)continue
   if(row.id==='phaser-design-patterns'&&!phaser3&&has(focus,'phaser 4'))continue
   if(row.id==='msw-scripting'&&engine!=='msw')continue
   for(const word of words){
     if(!has(focus,word))continue
     const specific=target===engine&&!standalone
     const weight=44+Math.min(word.length,22)+(word.includes(' ')?24:0)+(specific?18:0)
     add(row.id,Math.min(weight,102),'match '+word)
   }
 }
 if(lead&&!['research','design','release','live'].includes(phase)){
   add(phaser3?'phaser-design-patterns':lead,72,'engine '+engine)
 }
 for(const [,mapping] of topic){
   if(scores.has(mapping[engine])&&mapping.default&&mapping.default!==mapping[engine])scores.delete(mapping.default)
 }
 for(const [first,second] of alternatives)if(scores.has(first))scores.delete(second)
 if(!scores.size)add('game-loop',1,'fallback')
 const ranked=[...scores].sort((a,b)=>b[1]-a[1]).map(([id])=>id)
 const selected=ranked.slice(0,5)
 return {engine,selected,deferred:ranked.slice(5),reasons:Object.fromEntries(selected.map(id=>[id,reasons[id]]))}
}
export function instructions(id){
 const row=byId.get(id)
 if(!row)throw Error('Unknown specialist '+id)
 return fs.readFileSync(fileURLToPath(new URL(row.file,home)),'utf8')
}

// Return only the task's local procedures. Large suites and upstream text stay on disk.
export function brief(assignment,page=1){
 const ids=[...assignment.selected,...(assignment.deferred||[])]
 if(!Number.isInteger(page)||page<1||page>Math.ceil(ids.length/5))throw Error('Invalid assignment page')
 return ids.slice(5*(page-1),5*page).map(id=>{
   const body=instructions(id)
   const procedure=body.split('## Procedure\n')[1]?.split('## Handoff')[0]?.trim()
   if(!procedure)throw Error('Review modified specialist '+id)
   const count=byId.get(id).guides
   return {id,procedure,guides:count,...(count===1?{reference:guides(id,'')[0]}:{})}
 })
}
let library
export function guides(id,query){
 if(!byId.has(id))throw Error('Unknown specialist '+id)
 const lock=library??=JSON.parse(fs.readFileSync(new URL('library/lock.json',home)))
 return lock.filter(x=>x.entries.includes(id)&&norm(x.source).includes(norm(query))).map(x=>'library/'+x.path)
}

// Shared by the managed planner and the compatibility CLI.
export {detect,mentioned,positive,norm,has,leads}
export function engineFor(id){
 return index.find(x=>x.row.id===id)?.target??engines.find(e=>leads[e]===id)??null
}
