import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {Basin,X,Z,N,S,I,rand,sat,edge,springs} from './hydro.js'
import {build} from './scenery.js'
const $=s=>document.querySelector(s),V=T.Vector3,clamp=T.MathUtils.clamp,pi=Math.PI
const m=new Basin(),init=new Float32Array(Uint8Array.from(atob(initial),c=>c.charCodeAt(0)).buffer)
m.v.set(init);m.grow(true)
let {root,terrain,water,wheel,source,falls,update}=build(m)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.085,155)
scene.add(root)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),soft=ext&&/SwiftShader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
renderer.setPixelRatio(soft?.74:Math.min(devicePixelRatio,1.72))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=soft?T.BasicShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
let canvas=renderer.domElement;document.body.prepend(canvas)
const light=new T.DirectionalLight(0xffe2ae,2.23)
light.castShadow=true;light.position.set(-10,17,8);Object.assign(light.shadow.camera,{left:-11,right:11,top:12,bottom:-10,near:1,far:48})
light.shadow.mapSize.setScalar(soft?1024:2048);light.shadow.bias=-.00048;light.shadow.normalBias=.029
const rim=new T.DirectionalLight(0xffc6a1,.69);rim.position.set(4,4,-9)
scene.add(light,rim,new T.HemisphereLight(0xe3f7ff,0xf9d0d6,1.66))
const ctl=new OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.126;ctl.maxPolarAngle=pi*.632;ctl.minDistance=3.7;ctl.zoomToCursor=true;ctl.screenSpacePanning=true
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();home()}
function home(){
 ctl.target.set(0,.375,0)
 let d=Math.max(34.85,32.71/cam.aspect)
 ctl.maxDistance=d*1.8
 cam.far=Math.max(160,ctl.maxDistance+60);cam.updateProjectionMatrix()
 cam.position.set(.39,.777,1.06).normalize().multiplyScalar(d).add(ctl.target)
 ctl.update()
}
window.onresize=resize;resize()
for(let svg of document.querySelectorAll('svg:not([viewBox])'))svg.setAttribute('viewBox','0 0 24 24')
const clock={value:0}
function shader(o,veil=false){
 let mat=o.material
 mat.onBeforeCompile=s=>{
  s.uniforms.stime=clock
  s.vertexShader='varying vec3 pos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pos=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 pos;uniform float stime;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float t=stime;
  vec3 v=pos;
  float f=sin(v.x*14.+v.z*5.+t*1.65+sin(v.z*14.-t*2.));
  float q=sin(v.z*25.-t*5.3+v.y*11.+f*1.27);
  float p=sin(v.z*42.-t*4.+v.x*7.+cos(v.x*14.+t*2.3)*2.);
  ${veil?`float cascade=sin(v.y*6.+t*15.+f)*.5+.5;
   diffuseColor.rgb+=vec3(.11,.12,.13)*cascade+smoothstep(.8,1.,f)*.33;
   diffuseColor.a*=smoothstep(-4.86,-1.8,v.y)*(.87+.13*cascade);`:`diffuseColor.rgb*=.94+.084*q+.052*f;
   diffuseColor.rgb+=vec3(.62,.85,.88)*smoothstep(.812,1.,p*q)*.41;
   float slope=length(vec2(dFdx(v.y),dFdy(v.y)))/(length(dFdx(v))+length(dFdy(v))+.001);
   diffuseColor.rgb+=smoothstep(.28,.53,slope)*max(0.,sin(t*7.+v.y*13.+2.*q))*.168;`}
  `)
 }
 mat.customProgramCacheKey=()=>veil?'mist':'flow'
}
shader(water);falls.forEach(o=>shader(o,true))
const rng=rand(752)
let clouds=new T.Group();scene.add(clouds)
let puff=new T.SphereGeometry(1,14,9),cotton=new T.MeshLambertMaterial({color:0xfff9ef,transparent:true,opacity:.648,depthWrite:false})
for(let i=0;i<18;i++){
 let group=new T.Group(),t=i*2.4,v=14+rng()*13
 for(let j=0;j<6;j++){
  let o=new T.Mesh(puff,cotton),r=1.26+rng()*2.85
  o.scale.set(r*1.36,r*.51,r*.959);o.position.set(j*1.86-4.55,rng()*.86,rng()*1.84-1);group.add(o)
 }
 group.position.set(v*Math.sin(t),-7.52-rng()*8.26,v*Math.cos(t));clouds.add(group)
}
const flock=[]
for(let i=0;i<5;i++){
 let o=new T.Group()
 for(let s of [-1,1]){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.082,0,0,.119,s*.246,.061,-.062,s*.246,.061,-.062,0,0,.119,s*.421,.008,-.146],3))
  o.add(new T.Mesh(g,new T.MeshBasicMaterial({color:0xfffbdf,side:T.DoubleSide})))
 }
 flock.push(o);scene.add(o)
}
const ripple=[]
for(let i=0;i<3;i++){
 const o=new T.Mesh(new T.RingGeometry(.961,1,56),new T.MeshBasicMaterial({color:0xfff4b3,depthWrite:false,side:T.DoubleSide,transparent:true}))
 o.rotation.x=-pi/2;scene.add(o);ripple.push(o)
}
const cap=new T.Mesh(new T.TorusGeometry(.462,.024,6,48),new T.MeshBasicMaterial({color:0xffffad}));scene.add(cap);cap.rotation.x=pi/2
const pointer=new T.Mesh(new T.RingGeometry(.959,1,64),new T.MeshBasicMaterial({color:0xfff0c0,transparent:true,depthTest:false,side:T.DoubleSide}))
pointer.renderOrder=9;pointer.rotation.x=-pi/2;pointer.visible=false;scene.add(pointer)
let points=new Float32Array(350*3),fizz=new T.BufferGeometry();fizz.setAttribute('position',new T.BufferAttribute(points,3))
const drops=new T.Points(fizz,new T.PointsMaterial({color:0xffffff,size:.055,transparent:true,opacity:.787,depthWrite:false}));drops.frustumCulled=false;scene.add(drops)
let seeds=Array.from({length:350},()=>[rng(),rng(),rng()])
function animate(t,dt){
 let active=falls.filter(f=>f.visible)
 for(let i=0;i<350;i++){
  let [k,s,p]=seeds[i],x,y,z
  if(i<65){
   let a=t*1.894+6.28*s,r=.146+k*.546
   x=source.position.x+Math.cos(a)*r;z=source.position.z+Math.sin(a)*r;y=source.position.y+((s+t*.522)%1)*(.483+k*.835)
   if(!m.rate)y=-120
  }else if(i<220&&active.length){
   let f=active[i%active.length],v=(k+t*.654)%1,a=f.rotation.y,w=.87*(s-.5)*f.scale.x
   x=f.position.x+Math.cos(a)*w+Math.sin(a)*v*.967;z=f.position.z-Math.sin(a)*w+Math.cos(a)*v*.967;y=f.position.y-v*v*f.scale.y+p*.198
  }else{
   let u=(t*.912+k)%1;x=-1.96+u*.769+(s-.5)*.947;z=-1.775+u*.825+p*.518
   y=m.sample(x,z)+m.sample(x,z,m.v)+.037+.34*Math.sin(u*pi)*s
   if(m.v[I(x,z)]<.003)y=-120
  }
  points[3*i]=x;points[3*i+1]=y;points[3*i+2]=z
 }
 fizz.attributes.position.needsUpdate=true
 let power=m.v[I(1.875,2.75)]+m.v[I(2,2.375)]
 wheel.rotation.x-=dt*clamp(power*16,0,1.688)
 clouds.rotation.y=t*.006
 flock.forEach((b,i)=>{
  let a=t*.203+i*.127;b.position.set(8.626*Math.sin(a),5.13+Math.cos(a*2)*.854+i*.176,6.923*Math.cos(a)+.481*i)
  b.rotation.y=a+pi*.5;b.rotation.z=-.213
  b.children.forEach((w,j)=>w.rotation.z=(j?1:-1)*.398*Math.cos(t*5+i))
 })
 cap.position.copy(source.position);cap.position.y+=.157+.044*Math.cos(t*2)
 source.rotation.y=t*.473
 ripple.forEach((r,i)=>{
  let a=(i/3+t*.512)%1;r.scale.setScalar(.226+a*.998);r.position.copy(source.position);r.position.y-=.006;r.material.opacity=(1-a)*.776;r.visible=!!m.rate
 })
}
let mode=0,paused=false,drag=null,undo=[],modified=false,tipid,brush=.8,now=0
const tag=$('#tag'),tools=[...document.querySelectorAll('nav button')],help=['拖动环视 · 滚轮或双指缩放 · 拖动泉眼改变水路','在岛上轻点或拖动，重新放置泉眼','按住拖动挖出河床 · 水会沿低处流动','按住拖动抬高地面，拦水或改变流向']
function tip(s){clearTimeout(tipid);$('#tip').textContent=s;$('#tip').hidden=false;tipid=setTimeout(()=>$('#tip').hidden=true,2250)}
function setMode(i){
 mode=i;drag=null;pointer.visible=false;ctl.enabled=true;canvas.style.cursor=i?'crosshair':'grab'
 tools.forEach((b,j)=>{b.classList.toggle('active',j===i);b.setAttribute('aria-pressed',j===i)})
 $('#size').hidden=i<2;$('#hint').textContent=help[i]
}
function ui(){
 $('#jet').value=Math.round(m.rate*100);$('#rate').textContent=$('#jet').value+'%';$('#undo').disabled=!undo.length
 $('#pause svg path').setAttribute('d',paused?'M7 5L19 12L7 19Z':'M7 5v14M16 5v14')
 $('#pause').title=paused?'继续水流':'暂停水流';$('#pause').setAttribute('aria-label',$('#pause').title);$('#pause').classList.toggle('active',paused)
 let p=springs.findIndex(q=>I(...q)===m.spring)
 document.querySelectorAll('#presets button').forEach((b,i)=>b.classList.toggle('active',p===i))
}
function remember(){undo.push([m.h.slice(),m.v.slice(),m.growth.slice(),m.spring,m.rate]);if(undo.length>18)undo.shift();ui()}
function refresh(){m.edgeDirty=true;m.grow(false);update(true);renderer.shadowMap.needsUpdate=true;modified=false;ui()}
function reset(){
 remember();m.h.set(m.base);m.v.set(init);m.spring=I(...springs[0]);m.rate=1;m.grow(true);paused=false;setMode(0);refresh();home();tip('已恢复山巅泉池')
}
function revert(){
 let a=undo.pop();if(!a)return
 m.h.set(a[0]);m.v.set(a[1]);m.growth.set(a[2]);m.spring=a[3];m.rate=a[4];refresh();tip('已撤销上一步')
}
function moveTo(i){m.spring=i;source.position.set(X(i),m.h[i]+m.v[i]+.068,Z(i));if(m.rate===0)m.rate=1;ui()}
$('#jet').onpointerdown=remember
$('#jet').oninput=e=>{m.rate=+e.target.value/100;ui()}
$('#brush').oninput=e=>{brush=+e.target.value*.1;$('#radius').textContent=brush.toFixed(1)}
tools.slice(0,4).forEach((b,i)=>b.onclick=()=>setMode(i))
$('#reset').onclick=reset;$('#undo').onclick=revert;$('#home').onclick=home
$('#in').onclick=()=>{cam.position.sub(ctl.target).multiplyScalar(.794).add(ctl.target)}
$('#out').onclick=()=>{cam.position.sub(ctl.target).multiplyScalar(1.26).add(ctl.target)}
$('#pause').onclick=()=>{paused=!paused;ui()}
document.querySelectorAll('#presets button').forEach((b,j)=>b.onclick=()=>{
 remember();moveTo(I(...springs[j]));let q=source.position.clone()
 if(cam.position.distanceTo(ctl.target)<14){cam.position.add(q.clone().sub(ctl.target));ctl.target.copy(q)}
 paused=false;ui();tip('泉眼已移至'+b.textContent+' · 观察新水路')
})
const ray=new T.Raycaster()
function pick(e,gem=false){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 if(gem)return ray.ray.distanceToPoint(source.position.clone().add(new V(0,.27,0)))<.556
 let hit=ray.intersectObject(terrain,false)[0]
 if(!hit)return
 let {x,z}=hit.point,i=I(x,z)
 if(!m.active[i]||m.lip[i])return
 return {x,z,i}
}
function cursor(q){
 pointer.visible=!!q
 if(q){let {i}=q;pointer.position.set(X(i),m.h[i]+m.v[i]+.072,Z(i));pointer.scale.setScalar(mode<2?.49:brush)}
}
function stroke(q,first=false){
 if(!drag||!q)return
 if(drag.tool===1){moveTo(q.i);return}
 if(Math.hypot(q.x-3.94,q.z-2.56)<1.49||Math.abs(q.z-.59)<.68&&Math.abs(q.x-.994)<2.16){if(first)tip('这里有建筑，请在旁边开挖');return}
 let d=drag.q?Math.hypot(q.x-drag.q.x,q.z-drag.q.z):0
 if(!first&&d<.075)return
 let n=Math.min(16,Math.max(1,Math.ceil(d/(brush*.38)))),a=drag.q||q
 for(let j=1;j<=n;j++)m.sculpt(a.x+(q.x-a.x)*j/n,a.z+(q.z-a.z)*j/n,brush,(drag.tool===2?-1:1)*(first?.27:Math.min(.224,.148*d/n/brush)))
 drag.q=q;modified=true
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag||e.shiftKey||!mode&&!pick(e,true))return
 let q=pick(e)
 if(!q)return
 if(!mode){q={x:X(m.spring),z:Z(m.spring),i:m.spring}}
 ctl.enabled=false;canvas.setPointerCapture(e.pointerId);drag={tool:mode||1,id:e.pointerId,q:null}
 remember();cursor(q);stroke(q,true);e.stopImmediatePropagation()
},true)
canvas.addEventListener('pointermove',e=>{
 if(!drag&&!mode)return
 if(drag&&drag.id!==e.pointerId)return
 let q=pick(e);cursor(q);stroke(q)
})
function end(e){if(!drag||e.pointerId!==drag.id)return;drag=null;ctl.enabled=true;pointer.visible=false;if(modified)refresh()}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
canvas.onpointerleave=()=>{if(!drag)pointer.visible=false}
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();$('#pause').click()}if(e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();revert()}if(e.key==='Escape')setMode(0);if(['1','2','3','4'].includes(e.key))setMode(+e.key-1)}
$('#save').onclick=async()=>{
 let state=paused;paused=true;$('#save').disabled=true;tip('正在生成当前岛屿的 GLB')
 try{
  const copy=root.clone(),w=copy.getObjectByName('Running water')
  w.geometry=water.geometry.clone();w.geometry.setIndex([...w.geometry.index.array.slice(0,water.userData.length)])
  let data=await new GLTFExporter().parseAsync(copy,{binary:true,onlyVisible:true})
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'model/gltf-binary'}));a.download='Skybrook-'+Date.now()+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
  tip('已导出当前岛屿')
 }catch(e){console.error(e);tip('导出失败，请在新版浏览器中重试')}
 finally{paused=state;$('#save').disabled=false;ui()}
}
let last=performance.now(),acc=0,since=0,lighting=0
function frame(time){
 requestAnimationFrame(frame)
 if(soft&&time-last<80)return
 let dt=Math.min(.125,(time-last)*.001);last=time
 if(!paused){now+=dt;acc+=dt*(soft?174:226);since+=dt;lighting+=dt}
 if(modified||since>.067){
  let steps=Math.floor(acc);acc-=steps;if(steps>0)m.step(steps)
  m.grow();update(modified);if(modified||lighting>.535){renderer.shadowMap.needsUpdate=true;lighting=0}
  modified=false;since=0
 }
 clock.value=now;animate(now,paused?0:dt)
 ctl.update();cam.updateMatrixWorld()
 let q=source.position.clone();q.y+=.91;q.project(cam)
 let x=(1+q.x)*innerWidth/2,y=(1-q.y)*innerHeight/2
 tag.hidden=(x<225&&y<231)||drag!==null||q.z>1||y<45||x<35||x>innerWidth-35||y>innerHeight-112
 if(!tag.hidden){tag.style.left=x+'px';tag.style.top=y+'px'}
 renderer.render(scene,cam)
}
setMode(0);ui();$('#loading').hidden=true;frame(performance.now())
