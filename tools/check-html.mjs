// Compare the original directory as data only. Never evaluate the uploaded page.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const input=fs.readFileSync(process.argv[2])
const match=input.toString('utf8').match(/const\s+SKILLS\s*=\s*(\[[\s\S]*?\])\s*;/)
assert(match,'Missing SKILLS array')
const rows=JSON.parse(match[1].replace(/^(\s*)(\w+): /gm,'$1"$2": '))
assert.deepEqual(rows,JSON.parse(fs.readFileSync('tools/directory.json')))
const home='skills/master-game-development'
const catalog=JSON.parse(fs.readFileSync(home+'/catalog.json'))
assert.deepEqual(catalog.slice(0,rows.length).map(x=>x.id),rows.map(x=>x.id))
for(const [i,x] of rows.entries()){
 assert.equal(catalog[i].name,x.name)
 assert.equal(catalog[i].stage,parseInt(x.stage))
 assert(fs.readFileSync(home+'/'+catalog[i].file,'utf8').includes(x.url))
}
console.log(rows.length+' entries match the input. HTML SHA-256 '+createHash('sha256').update(input).digest('hex'))
