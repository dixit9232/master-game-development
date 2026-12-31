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
 spritekit:'spritekit-tabletopkit',web:'game-engine-copilot'
}
const aliases={unreal:['ue5','ue4','uproject','ue 5'],godot:['gdscript','godot 4'],pixijs:['pixi js','pixi'],threejs:['three js'],love2d:['love 2d'],renpy:['ren py'],babylonjs:['babylon js'],ebitengine:['ebiten'],roblox:['luau'],web:['html5','browser','canvas']}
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
 if(names.some(f=>f.endsWith('.project.json')))return 'roblox'
 if(/^bevy\s*[.=]/m.test(read('Cargo.toml')))return 'bevy'
 if(read('go.mod').includes('ebiten'))return 'ebitengine'
 if(/pygame/.test(read('requirements.txt')+read('pyproject.toml')))return 'pygame'
 if(/love\./.test(read('main.lua')))return 'love2d'
 try{
  const pkg=JSON.parse(read('package.json'))
  const deps={...pkg.dependencies,...pkg.devDependencies}
  for(const [dep,engine] of Object.entries({'phaser':'phaser','pixi.js':'pixijs','playcanvas':'playcanvas','@babylonjs/core':'babylonjs',three:'threejs',excalibur:'excalibur'}))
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
 [/\b(behavior trees?|behaviour trees?|utility ai)\b/,{unreal:'unreal-behavior-trees',default:'ai-behavior-trees-utility-ai'}],
 [/\b(steam|steamworks)\b/,{default:'steam-publish'}],
 [/\b(itch|itchio)\b/,{default:'dcc-itchio'}],
 [/\b(quest|openxr)\b/,{default:'meta-quest-agentic-tools'}],
 [/\b(dialog|dialogues|conversations)\b/,{default:'dialogue-systems-gamedev'}],
 [/\b(jumps?|jumping|platforming)\b/,{default:'platformer'}],
 [/\b(lag|stutters?|hitches|profiling|profiler)\b/,{godot:'godot-debugging-profiling',unity:'unity-profiler-mcp',unreal:'cli-anything-unrealinsights',default:'performance-optimization'}],
 [/\b(3d|shooter|fps game)\b/,{godot:'godot-3d-essentials',default:'game-visuals'}],
 [/\b(2d|isometric|mobile|touch)\b/,{default:'game-ui-ux'}],
 [/\b(multiplayer|co op|reconnect|networking|netcode)\b/,{godot:'godot-multiplayer',unity:'unity-multiplayer-networking',unreal:'ue-networking-and-replication',roblox:'roblox-networking-datastores',default:'multiplayer-netcode'}],
 [/\b(save|saves|saving|persistence)\b/,{godot:'godot-save-load-systems',bevy:'bevy-save-load',unreal:'ue58-sequencer-world-save',default:'game-engine-architecture'}],
 [/\b(animation|animate|animator|animations)\b/,{unity:'unity-animation',godot:'godot-animation',threejs:'threejs-animation',unreal:'ue59-metahuman-animation'}],
 [/\b(physics|collision|rigidbody)\b/,{godot:'godot-physics-jolt',unity:'unity-physics',bevy:'bevy-physics-3d',default:'physics-engine'}],
 [/\b(hud|ui|menus?)\b/,{godot:'godot-ui-control',unity:'unity-mcp-ui-layout',default:'game-ui-ux'}],
 [/\b(qa|tests?|testing|playtest)\b/,{godot:'godot-gdscript-headless-testing',unity:'unity-test-framework',pygame:'pygame-headless-test-and-release',web:'web-game-playtest',phaser:'web-game-playtest',threejs:'web-game-playtest',default:'game-testing-pranesh'}],
 [/\b(shaders?|shading)\b/,{godot:'godot-shaders',unity:'shader-graph-best-practices',default:'shader-programming'}],
 [/\b(story|dialogue|narrative)\b/,{default:'dialogue-systems-gamedev'}],
 [/\b(sfx|audio|music|sound)\b/,{default:'audio-design'}],
 [/\b(pixel art|pixel game|sprites?)\b/,{default:'pixel-art-studio'}],
 [/\b(steam|itch|itchio|google play)\b/,{default:'launch-checklist'}]
]
export function route(prompt='',idea='',phase=''){
 const query=norm(prompt)
 const concept=norm(idea)
 const project=detect()
 const request=mentioned(query)
 const engine=(request==='web'?null:request)||project||mentioned(concept)||request||null
 const exact=byId.get(prompt.trim())
 if(exact)return {engine:mentioned(norm(exact.id))||engine,selected:[exact.id]}
 const focus=query||concept
 const lead=leads[engine]
 const scores=new Map()
 const stageScope={research:[1,12],design:[1,2,3,7,10],qa:[7,10,11],release:[11,12],live:[10,11,12]}
 const scope=!query && Object.hasOwn(stageScope,phase)?stageScope[phase]:null
 function add(id,weight){
   if(!id||!byId.has(id)||(scope&&!scope.includes(byId.get(id).stage)))return
   scores.set(id,Math.max(scores.get(id)||0,weight))
 }
 const defaults=Object.hasOwn(phases,phase)?phases[phase]:[]
 defaults.forEach((id,i)=>add(id,query?35-i:100-i))
 for(const [pattern,mapping] of topic){
   if(pattern.test(focus))add(mapping[engine]||mapping.default,68)
 }
 for(const row of catalog){
   const id=norm(row.id)
   const target=mentioned(id)
   if(target && engine && target!==engine && target!=='web')continue
   if(!engine && target && target!=='web' && !has(focus,id))continue
   if(Object.values(leads).includes(row.id)&&row.id!==lead)continue
   for(const term of [id,...row.terms]){
     const word=norm(term)
     if(!word||!has(focus,word)||engines.includes(word))continue
     add(row.id,40+Math.min(word.length,32)+(word.includes(' ')?22:0)+(target===engine&&engine?8:0))
   }
 }
 if(engine==='phaser' && has(focus,'phaser 3'))scores.delete('phaser-official')
 if(lead && !(engine==='phaser'&&has(focus,'phaser 3')) && !['research','design','release','live'].includes(phase))add(lead,60)
 if(!scores.size)add('game-loop',1)
 return {engine,selected:[...scores].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id])=>id)}
}
export function instructions(id){
 const row=byId.get(id)
 if(!row)throw Error('Unknown specialist '+id)
 return fs.readFileSync(fileURLToPath(new URL(row.file,home)),'utf8')
}

// Return only the task's local procedures. Large suites and upstream text stay on disk.
export function brief(assignment){
 return assignment.selected.map(id=>{
   const body=instructions(id)
   const procedure=body.split('## Procedure\n')[1]?.split('## Handoff')[0]?.trim()
   if(!procedure)throw Error('Review modified specialist '+id)
   return {id,procedure,guides:byId.get(id).guides}
 })
}
export function guides(id,query){
 if(!byId.has(id))throw Error('Unknown specialist '+id)
 const lock=JSON.parse(fs.readFileSync(new URL('library/lock.json',home)))
 return lock.filter(x=>x.entries.includes(id)&&norm(x.source).includes(norm(query))).map(x=>'library/'+x.path)
}
