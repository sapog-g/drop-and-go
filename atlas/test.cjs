const assert = require('node:assert/strict')
const fs = require('node:fs')
const Atlas = require('./model')
const pairs = Atlas.parse(fs.readFileSync(__dirname+'/data/pairs.csv','utf8'))
const fields = require('./data/checks.json')
const areas = require('./data/areas.json')
assert.equal(areas.length,18)
assert.equal(pairs.length,69820)
for (const pair of pairs) {
  assert.ok(areas[pair.district] && Object.values(pair).every(Number.isFinite))
  assert.ok(Math.max(pair.sa,pair.sb)<=250 && pair.walk<=500)
}
const result = Atlas.evaluate(pairs,Atlas.base)
assert.deepEqual(result.totals,[1284,177,0])
for (const [correction,count] of [[25,85],[50,34],[100,0]])
  assert.equal(Atlas.evaluate(pairs,{...Atlas.base,correction}).selected.length,count)
assert.equal(result.selected.filter(p=>p.walk>400).length,149)
assert.deepEqual(new Set(fields.map(f=>pairs[f.row])),new Set(result.selected))
assert.equal(fields.length,177)
assert.equal(new Set(fields.map(f=>f.bin)).size,79)
assert.equal(new Set(fields.flatMap(f=>f.buildings)).size,226)
assert.equal(fields.reduce((s,f)=>s+f.checks.length,0),533)
const complete = fields.filter(f=>Atlas.check(pairs[f.row],f)!==null)
assert.equal(complete.length,64)
const positive = complete.filter(f=>Atlas.check(pairs[f.row],f)>0)
assert.equal(positive.length,47)
const short = positive.filter(f=>f.management==='same')
assert.equal(short.length,15)
for (const f of fields) {
  assert.match(f.bin,/^(node|way)\/\d+$/)
  if(f.rank) assert.ok(short.includes(f) && f.task)
  for (const [home,id,box,bin,path] of f.checks) {
    assert.ok([0,1].includes(home) && id>0 && box>=0 && bin>=0 && path.length>0)
    const p=pairs[f.row]
    assert.deepEqual(path.at(-1),[p.x,p.y])
  }
}
assert.equal(short.filter(f=>f.rank).length,6)
console.log('OK · geography, sensitivity, entrance checks and shortlist')
