const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {model,route,simulation}=require('./engine')
const p={price:150,minute:10,take:90,scan:60,speed:1,coord:1500,service:3000,capex:30000,life:24,pay:30,bag:10,hygiene:10,empty:10,show:40,buy:5,orders:100,spread:25}
const r={extra:90,alt:0},a=model(p,r)
assert.deepEqual(a.rows.map(v=>Math.round(v.value)),[1434,834,-2816])
assert.equal(a.cross,426)
assert.equal(model(p,{extra:210,alt:0}).cross,142)
assert.equal(model({...p,minute:0},r).cross,Infinity)
assert.deepEqual(simulation(p,r),simulation(p,r))
let count=0
for(let g of vm.runInNewContext(fs.readFileSync('districts.js','utf8')+';districts')){
 for(let [i,h] of g.homes.entries()){
 for(let j=0;j<h[1].length;j++){const path=route(g,i,j)
 assert.ok(isFinite(path.extra+path.alt+path.base+path.mean)&&path.extra>=0&&path.alt>=0)
 count++}
 }
}
console.log(count,'routes valid')
