import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Basin,I,N,X,Z,springs} from './hydro.js'
let m=new Basin()
m.reset()
assert.deepEqual(Buffer.from(m.v.buffer),fs.readFileSync('start.bin'))
assert.ok(m.rim.some(([i])=>Z(i)>6&&m.v[i]>.001))
let depth=m.h[I(-2,2)]
m.sculpt(-2,2,.72,-.48)
assert.ok(m.h[I(-2,2)]<depth-.47)
m.sculpt(-2,2,.72,.72)
assert.ok(m.h[I(-2,2)]>depth+.2)
for(let p of springs){
 m.v.fill(0);m.spring=I(...p);m.step(1000);m.grow(true)
 assert.ok(m.count>100);assert.ok(m.v.every(v=>Number.isFinite(v)&&v>=0))
 const total=()=>m.v.reduce((a,b)=>a+b,0)
 let start=total();m.rate=0;m.step(100);assert.ok(total()<start);m.rate=1
 console.log('Source',p,'wet cells',m.count)
}
