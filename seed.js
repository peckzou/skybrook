import fs from 'node:fs'
import {Basin} from './hydro.js'
let m=new Basin;m.reset()
fs.writeFileSync('start.bin',Buffer.from(m.v.buffer))
console.log('cells',m.count)
