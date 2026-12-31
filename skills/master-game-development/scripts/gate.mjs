import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
export function validate(task,file){
const report=JSON.parse(fs.readFileSync(file,'utf8'))
const meaningful=s=>typeof s==='string'&&s.trim()&&!/^(tbd|todo|unknown|placeholder)$/i.test(s.trim())
assert.ok(meaningful(task))
assert.equal(report.task,task)
for(const key of ['revision','target','command','regression','review'])
  assert.ok(meaningful(report[key]),'Missing '+key)
assert.equal(report.blockers?.length,0,'Resolve blockers')
assert.ok(Array.isArray(report.blockers))
assert.ok(Array.isArray(report.checks)&&report.checks.length)
for(const c of report.checks){
  assert.ok(meaningful(c.name)&&meaningful(c.observed)&&meaningful(c.expected))
  assert.equal(c.pass,true,c.name)
  assert.ok(fs.statSync(c.proof).isFile()&&fs.statSync(c.proof).size>0,'Missing evidence')
}
assert.ok(Array.isArray(report.metrics)&&report.metrics.length)
for(const m of report.metrics){
  assert.ok(meaningful(m.name)&&meaningful(m.unit)&&Number.isFinite(m.actual))
  assert.ok(Number.isFinite(m.max)||Number.isFinite(m.min))
  if('max' in m)assert.ok(Number.isFinite(m.max)&&m.actual<=m.max,m.name)
  if('min' in m)assert.ok(Number.isFinite(m.min)&&m.actual>=m.min,m.name)
}
return report.checks.map(c=>c.proof)
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
validate(...process.argv.slice(2))
console.log('Report meets declared checks and thresholds for '+process.argv[2])
}
