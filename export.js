import fs from 'node:fs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {Basin} from './hydro.js'
import {build} from './scenery.js'
global.FileReader=class{
 async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}
}
const m=new Basin;m.reset()
const a=build(m)
a.water.geometry.setIndex([...a.water.geometry.index.array.slice(0,a.water.userData.length)])
let data=await new GLTFExporter().parseAsync(a.root,{binary:true,onlyVisible:true})
fs.writeFileSync('models/Skybrook.glb',Buffer.from(data))
console.log(data.byteLength,a.trees.length,a.flowers.length,a.source.position,a.falls.filter(x=>x.visible).map(o=>o.position))
