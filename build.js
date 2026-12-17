import {build} from 'esbuild'
import fs from 'node:fs'
let r=await build({entryPoints:['app.js'],bundle:true,minify:true,write:false})
let html=fs.readFileSync('shell.html','utf8').replace('SEEDDATA',fs.readFileSync('start.bin').toString('base64')).replace('APPJS',()=>r.outputFiles[0].text.replaceAll('</script','<\\/script'))
for(let file of ['Skybrook.html','public/index.html'])fs.writeFileSync(file,html)
