import test from 'node:test'
import assert from 'node:assert/strict'
import {route,catalog} from '../skills/master-game-development/scripts/router.mjs'
const ids=new Set(catalog.map(x=>x.id))
test('specific gameplay, engine context, and ambiguous words',()=>{
 for(const [query,include,exclude] of [
  ['Build a Godot tower defense game with pathfinding',['tower-defense','game-ai'],['unity-navmesh']],
  ['Unity input actions and rebinding',['unity-input-system'],['unreal-enhanced-input']],
  ['Build a Three.js scene with bloom and materials',['threejs-postprocessing','threejs-materials'],['pixijs-filters']],
  ['Optimize R3F performance',['threejs-r3f'],[]],
  ['PixiJS pointer events and accessibility',['pixijs-events','pixijs-accessibility'],[]],
  ['Save a screenshot of my quest log',['skill-sentry-visual-qa'],['meta-quest-agentic-tools','save-systems']],
  ['Make an RPG quest with branching dialogue',['dialogue-systems-gamedev'],['meta-quest-agentic-tools']],
  ['Make a puzzle without multiplayer or voice chat',['puzzle'],['multiplayer-netcode','unity-setup-vivox-voice-chat']],
  ['Use Godot instead of Unity for my card game',['card-game','godotprompter'],['unity-agent-plugin']],
  ['I need a first-person shooter with a follow camera',['fps-shooter','camera-systems'],[]],
  ['Build a survival crafting game with save slots',['survival-crafting','save-systems'],[]],
  ['Make a single player game, no multiplayer, with a tower defense mode',['tower-defense'],['multiplayer-netcode']],
  ['Unity 2D without shaders, add a sprite atlas',['unity-manage-sprite-atlas'],['shader-graph-best-practices']],
  ['Unreal Enhanced Input',['unreal-enhanced-input'],['unity-input-system']],
  ['Blender sprite stacking',['sprite-stacking'],[]],
  ['Roblox shop with player analytics',['roblox-analytics'],[]],
 ]){
  const {selected}=route(query)
  for(const id of include)assert(selected.includes(id),query+' missing '+id+' in '+selected)
  for(const id of exclude)assert(!selected.includes(id),query+' must exclude '+id)
  assert(selected.length<=5&&selected.every(id=>ids.has(id)))
 }
})
test('overflow stays reachable and assignment explains the decision',()=>{
 const a=route('Godot platformer with camera, movement, dialogue, inventory, multiplayer, audio, save migration, puzzles and shaders')
 assert.equal(a.selected.length,5)
 assert(a.deferred.length>0)
 assert.equal(new Set([...a.selected,...a.deferred]).size,5+a.deferred.length)
 assert(a.selected.every(id=>a.reasons[id]))
})
test('a Unity-specific route makes room for a separate persistence task',()=>{
 const {selected}=route('Unity co-op tower defense with save slots and navmesh')
 assert(selected.includes('save-systems'))
 assert(selected.includes('unity-multiplayer-networking'))
 assert(!selected.includes('multiplayer-netcode'))
})
