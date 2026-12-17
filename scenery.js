import * as T from 'three'
import {N,S,X,Z,I,rand,edge,sat,smooth,river} from './hydro.js'
const {sin,cos,PI,abs,hypot,max,min}=Math,tau=2*PI,V=T.Vector3,C=T.Color
const geos=new Map()
function shape(type,n,q=1){
 let id=type+'-'+n+'-'+q
 if(!geos.has(id)){
  let g=type==='rock'?new T.DodecahedronGeometry(1,n):type==='box'?new T.BoxGeometry():type==='tube'?new T.CylinderGeometry(q,1,1,n):new T.IcosahedronGeometry(1,n)
  geos.set(id,g.index?g.toNonIndexed():g)
 }
 return geos.get(id)
}
function object(name,xyz,rgb,indices=null){
 let g=new T.BufferGeometry()
 for(let [k,a] of [['position',xyz],['color',rgb]])g.setAttribute(k,new T.BufferAttribute(a instanceof Float32Array?a:new Float32Array(a),3))
 if(indices)g.setIndex(indices)
 g.computeVertexNormals()
 let mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide}))
 mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;return mesh
}
class Batch{
 constructor(){this.p=[];this.c=[];this.v=new V();this.m=new T.Matrix4()}
 face(a,b,c,col){this.p.push(...a,...b,...c);let k=new C(col);for(let j=0;j<3;j++)this.c.push(k.r,k.g,k.b)}
 quad(a,b,c,d,col){this.face(a,b,c,col);this.face(c,d,a,col)}
 add(g,x,y,z,w,h,d,col,r=0){
  let k=new C(col),a=g.attributes.position
  let q=r?.isQuaternion?r:new T.Quaternion().setFromEuler(Array.isArray(r)?new T.Euler(...r):new T.Euler(0,r,0))
  this.m.compose(new V(x,y,z),q,new V(w,h,d))
  for(let j=0;j<a.count;j++){this.v.fromBufferAttribute(a,j).applyMatrix4(this.m);this.p.push(this.v.x,this.v.y,this.v.z);this.c.push(k.r,k.g,k.b)}
 }
 box(x,y,z,w,h,d,c,r=0){this.add(shape('box',0),x,y,z,w,h,d,c,r)}
 ball(x,y,z,w,h,d,c,r=0,n=0){this.add(shape('ball',n),x,y,z,w,h,d,c,r)}
 rock(x,y,z,w,h,d,c,r=0){this.add(shape('rock',0),x,y,z,w,h,d,c,r)}
 cyl(x,y,z,r,h,c,n=9,q=1,rot=0){this.add(shape('tube',n,q),x,y,z,r,h,r,c,rot)}
 beam(a,b,r,c,n=6,q=1){
  let d=new V(...b).sub(new V(...a)),p=new V(...a).lerp(new V(...b),.5)
  this.cyl(...p.toArray(),r,d.length(),c,n,q,new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()))
 }
 end(root,name,pos=[0,0,0]){let o=object(name,this.p,this.c);o.position.set(...pos);root.add(o);return o}
}
const oak=0x904833,wood=0x562f32,copper=0xdf7340,cream=0xffdda1,gold=0xffbc46,tile=0x2b535e,red=0xc64329
function house(root,b){
 const x=3.93,z=2.56,y=2.14,a=new Batch()
 for(let i of [-1,1])for(let j of [-1,1])a.box(x+i*.79,y-.58,z+j*.699,.22,1.44,.22,wood)
 a.box(x,y-.08,z,2.35,.19,2.07,oak);a.box(x,y+.76,z,1.98,1.54,1.62,0xf9d48c)
 for(let s of [-1,1]){
  a.face([x-.996,y+1.52,z+s*.81],[x+.996,y+1.52,z+s*.81],[x,y+2.39,z+s*.81],cream)
  for(let k of [-1,1])a.box(x+s*.965,y+.78,z+k*.794,.125,1.63,.121,wood)
  a.box(x,y+1.49,z+s*.82,2.12,.168,.11,oak)
  a.box(x+s*.67,y+1.908,z,1.761,.144,2.316,tile,[0,0,-s*.702])
  for(let j=0;j<7;j++){
   let l=(j+.57)*.195
   a.box(x+s*l,y+2.53-l*.85,z,.31,.11,2.41,j%2?0x356673:0x467680,[0,0,-s*.702])
  }
  a.box(x+s*.677,y+1.932,z+1.201,1.791,.101,.127,oak,[0,0,-s*.702])
  for(let j of [-1,1]){
   a.box(x+s*1.008,y+.888,z+j*.371,.05,.517,.502,wood)
   for(let k of [-1,1])a.box(x+s*1.041,y+.887,z+j*.371+k*.097,.037,.39,.152,gold)
  }
 }
 a.cyl(x,y+2.551,z,.118,2.57,0x31515a,8,1,[PI/2,0,0])
 a.box(x+.56,y+2.407,z-.33,.326,1.08,.348,0xb36150);a.box(x+.56,y+2.954,z-.33,.432,.129,.462,cream)
 a.box(x-.39,y+.502,z+.84,.612,1.06,.072,wood)
 for(let j=0;j<4;j++)a.box(x-.598+j*.14,y+.482,z+.881,.126,.89,.031,0x39756c)
 a.ball(x-.242,y+.479,z+.932,.047,.05,.046,gold)
 a.box(x+.401,y+.869,z+.847,.624,.58,.081,wood)
 for(let s of [-1,1])for(let j of [-1,1])a.box(x+.401+s*.121,y+.869+j*.116,z+.909,.19,.196,.064,gold)
 a.box(x+.41,y+.51,z+.937,.812,.19,.276,oak)
 for(let j=0;j<9;j++)a.ball(x+.068+.083*j,y+.68+sin(j)*.04,z+.946,.1,.093,.111,[0xb24d44,0x9aaf3d,0xff9b68][j%3])
 a.cyl(x,y+1.91,z+.84,.212,.118,wood,12,1,[PI/2,0,0]);a.cyl(x,y+1.91,z+.914,.148,.065,gold,12,1,[PI/2,0,0])
 for(let j=0;j<5;j++)a.box(x-.394,y-j*.125,z+1.105+j*.197,.864,.145,.25,oak)
 a.beam([2.13,1.963,z],[3.16,1.963,z],.121,wood)
 a.end(root,'Mill House')
 const w=new Batch()
 for(let j=0;j<16;j++){
  const t=tau*j/16
  for(let s of [-1,1]){
   const p=l=>[s*.201,.818*cos(l),.818*sin(l)]
   w.beam(p(t),p(t+tau/16),.069,oak)
   if(j%2===0)w.beam([s*.201,0,0],p(t),.041,wood)
  }
  w.box(0,.85*cos(t),.85*sin(t),.558,.126,.223,copper,[t,0,0])
 }
 w.cyl(0,0,0,.17,.646,oak,10,1,[0,0,PI/2]);w.cyl(-.333,0,0,.092,.083,gold,10,1,[0,0,PI/2])
 return w.end(root,'Mill Wheel',[2.369,1.963,z])
}
function bridges(root,m){
 let a=new Batch()
 let z=.59,x=.994
 function deck(d){return 2.224+.455*(1-d*d/3.61)}
 for(let j=-10;j<=10;j++){
  let d=j*.188
  a.box(x+d,deck(d),z,.187,.114,.957,j%2?0xb86640:0xd28453,[0,0,-d*.238])
 }
 for(let s of [-1,1]){
  let p=(j,f)=>[x+j*.47,deck(j*.47)+f,z+s*.464]
  for(let j=-4;j<=4;j++){
   a.box(...p(j,.263),.092,.622,.096,red)
   if(!(j%2))a.ball(...p(j,.584),.084,.097,.084,gold)
   if(j<4)for(let f of [-.097,.232,.508])a.beam(p(j,f),p(j+1,f),f===.508?.062:.045,f<0?wood:red,6)
  }
  for(let j of [-4,4])a.cyl(x+j*.47,1.852,z+s*.377,.107,.747,wood)
 }
 a.end(root,'Vermilion footbridge')
}
function smoothing(m){
 const prev={},next={}
 for(let [i,j] of m.rim){prev[j]=i;next[i]=j}
 let xx=new Float32Array(S),zz=xx.slice()
 for(let i of m.cells){xx[i]=X(i);zz[i]=Z(i)}
 for(let j=0;j<2;j++){
  let u=xx.slice(),v=zz.slice()
  for(let [i] of m.rim){
   xx[i]=u[i]*.54+.23*(u[prev[i]]+u[next[i]])
   zz[i]=v[i]*.54+.23*(v[prev[i]]+v[next[i]])
  }
 }
 m.xx=xx;m.zz=zz
}
function base(root,m){
 let a=new Batch(),f=rand(399),low=-3.16
 const p=(i,j)=>{
  let x=m.xx[i],z=m.zz[i],k=.5+.5*sin(4*x+z)*cos(z*4.35-x*.6),l=.5+.5*cos(1.51*z+x*2.55),v=m.h[i]
  let s=[1,1.001,.997,.968,.887+.048*l,.63+.096*k,.34,.038][j]
  return [x*s,[v,v-.123,v-.369-.176*k,v*.51-.679-.446*l,-1.61-k*.51,-2.86-l*.54,-3.641-k*.5,-3.951][j],z*s]
 }
 for(let [i,n] of m.rim)for(let j=0;j<7;j++){
  let tone=sin(X(i)*1.81+Z(i)*2.413)+.51*cos(Z(i)*6)
  a.quad(p(i,j),p(i,j+1),p(n,j+1),p(n,j),[0x929949,0xb37650,0x885352,tone>0?0x704b53:0x795059,tone>0?0x59435a:0x62495a,0x473856,0x483756][j])
  if(j===6)a.face(p(i,7),[0,-4,0],p(n,7),0x3f3454)
 }
 for(let j=0;j<91;j++){
  let [i]=m.rim[Math.floor(j*m.rim.length/91)],x=X(i),z=Z(i),h=m.h[i],k=.21+f()*.479
  a.rock(x*.919,(h-2)*.44,z*.919,k*1.38,(h+2)*.432,k*1.37,[0x745264,0x85645e,0x86605e,0x59455a][j%4],f())
  if(j%3===0)a.rock(x*.83,-2.13-f(),z*.83,k*.59,k*1.495,k*.65,0x564861,f())
 }
 for(let j=0;j<20;j++){
  let u=tau*j/20,r=7.45+1.8*f(),k=.081+f()*.23
  a.rock(r*cos(u),-2.57-f()*1.82,r*sin(u),k,k*1.66,k,0x706182,u)
 }
 return a.end(root,'Suspended basalt')
}
function ground(m){
 let xyz=new Float32Array(S*3),rgb=xyz.slice()
 for(let i=0;i<S;i++){xyz[i*3]=m.xx[i];xyz[i*3+2]=m.zz[i]}
 return object('Living earth',xyz,rgb,m.indices)
}
function details(root,m){
 const f=rand(39),a=new Batch(),trees=[],flowers=[]
 const pick=v=>v[Math.floor(f()*v.length)]
 const evergreen=[0x2f7663,0x3d8a65,0x518952,0x558947,0x67994b]
 const blossoms=[0xf88d8e,0xffb1a2,0xffcfb7,0xf8a6a3]
 const blocked=(x,z)=>hypot(x-3.88,z-2.63)<2.225||hypot(x-.9,z-.62)<2.261||hypot(x+3.97,z+5)<1.92
 for(let j=0;j<460;j++){
  let x=f()*17-8.5,z=f()*16-8,i=I(x,z),y=m.sample(x,z)
  if(edge(x,z)<.259||blocked(x,z)||m.v[i]>.003||hypot(x-4.61,z+2.61)<1.35||hypot(x+4.8,z-1)<1||trees.some(o=>hypot(x-o.x,z-o.z)<1.18)||trees.length>53)continue
  if(z>3.4&&abs(x)<4.2)continue
  let s=.662+f()*.63
  if(z>2)s*=.718
  let b=new Batch(),pink=j%6===0||x>3.3&&z<-.23&&j%2===0
  b.cyl(0,.47*s,0,.096*s,1.29*s,wood,7,.65)
  if(f()<.462&&!pink){
   for(let l=0;l<3;l++)b.cyl(0,(.83+.478*l)*s,0,(.646-.122*l)*s,1.177*s,[0x27665c,0x397e61,0x62a376][l],8,.014,.11*l)
  }else{
   for(let l=0;l<5;l++){
    let t=l*2.39,h=(1.04+l*.158)*s,r=(.488-.043*l)*s,X0=r*cos(t),Z0=r*sin(t)
    b.beam([0,.61*s,0],[X0,h,Z0],.054*s,wood,5,.65)
    b.rock(X0,h,Z0,.582*s,.554*s,.525*s,pick(pink?blossoms:evergreen),t)
   }
   b.rock(0,1.922*s,0,.515*s,.436*s,.518*s,pink?0xffc2af:0x89b74f,f())
  }
  let o=b.end(root,(pink?'Blossom ':'Cedar ')+trees.length,[x,y,z]);trees.push({o,x,z,i,y})
 }
 for(let n=0;n<720;n++){
  let x=f()*17-8.5,z=f()*16-8,i=I(x,z),y=m.sample(x,z)
  if(edge(x,z)<.14||blocked(x,z)||m.v[i]>.028)continue
  let s=(.078+f()**4*.392)
  if(f()<.45)continue
  a.rock(x,y-s*.25,z,s*1.33,s*.868,s,pick([0x887d71,0xb99d84,0xab9988,0x8a8287,0x6e7272]),f()*3)
 }
 a.end(root,'River stones')
 for(let n=0;n<128;n++){
  let x=f()*17-8.5,z=f()*16-8,i=I(x,z),y=m.sample(x,z)
  if(edge(x,z)<.474||blocked(x,z)||m.v[i]>.01)continue
  let b=new Batch(),c=pick([0xffcc4a,0xff7759,0xffecce,0xff99ae,0xd895ff])
  for(let j=0;j<9;j++){
   let u=(f()-.5)*.665,v=(f()-.5)*.585,h=.068+f()*.212
   b.face([u-.051,-.068,v],[u+.05,-.068,v],[u+.064,h,v+.027],pick([0x6a8a22,0xb5c93a,0x5c932d]))
   if(j<5)b.ball(u+.064,h,v,.054,.053,.051,c)
  }
  let o=b.end(root,'Wildflowers '+flowers.length,[x,y,z])
  flowers.push({o,x,z,i,y})
 }
 return {trees,flowers}
}
function runoff(m){
 let xyz=new Float32Array(S*3),rgb=xyz.slice()
 for(let i=0;i<S;i++){xyz[3*i]=m.xx[i];xyz[3*i+2]=m.zz[i]}
 let o=object('Running water',xyz,rgb,[]);o.castShadow=false;o.material.roughness=.265;o.material.metalness=.048
 return o
}
function flood(mesh,m){
 let g=mesh.geometry,p=g.attributes.position,c=g.attributes.color
 const col=new C(),aqua=new C(0x46dacb),deep=new C(0x047e9e),foam=new C(0xd6fff1),idx=[]
 let peaks=[],a=m.v,h=m.h
 for(let i of m.cells){
  let v=a[i],steep=Math.max(abs(h[i+1]-h[i-1]),abs(h[i+N]-h[i-N]))
  let near=Math.max(a[i+1],a[i-1],a[i+N],a[i-N])
  let wet=v>.0009||near>.00174
  let line=wet?max(.016,v+.013):-.095
  if(wet){
   let u=0,n=0
   for(let j of [i-1,i+1,i+N,i-N,i-N-1,i-N+1,i+N-1,i+N+1]){
    if(a[j]>.001){u+=h[j]+a[j];n++}
   }
   if(n){
    let surface=u/n-h[i]+.016
    line=v<.001?min(.011,surface):max(.009,line*.47+surface*.53)
   }
  }
  p.setY(i,h[i]+line)
  let froth=sat((steep-.186)*1.82)*.46+sat(.0013/(v+.0013))*.18
  col.copy(aqua).lerp(deep,sat(.163+v*1.787)).lerp(foam,froth)
  c.setXYZ(i,col.r,col.g,col.b)
 }
 for(let j=0;j<m.indices.length;j+=3){
  let i=m.indices[j],k=m.indices[j+1],l=m.indices[j+2]
  if(p.getY(i)>h[i]||p.getY(k)>h[k]||p.getY(l)>h[l])idx.push(i,k,l)
 }
 let list=m.rim.filter(([i])=>a[i]>.00042).map(([i])=>i)
 for(let i of list.sort((i,k)=>a[k]-a[i])){
  if(peaks.some(q=>hypot(X(i)-X(q),Z(i)-Z(q))<.92))continue
  peaks.push(i)
 }
 if(!g.index||g.index.count<m.indices.length){g.setIndex(new T.BufferAttribute(new Uint16Array(m.indices.length),1))}
 g.index.array.fill(0);g.index.array.set(idx);g.index.needsUpdate=true;g.setDrawRange(0,idx.length);mesh.userData.length=idx.length
 p.needsUpdate=c.needsUpdate=true;g.computeVertexNormals()
 return peaks
}
function spray(root){
 let a=new Batch()
 for(let j=0;j<5;j++){
  let x=(j-2)*.18
  for(let k=0;k<10;k++){
   let pt=(s,t)=>[x+s*.106*(1-.33*t),-t*t,.045+Math.sqrt(t)*.556+.06*sin(t*4+j)]
   a.quad(pt(-1,k/10),pt(1,k/10),pt(1,(k+1)/10),pt(-1,(k+1)/10),[0x89e1d6,0x48bdca,0x97eced,0x53cace,0xadedeb][j])
  }
 }
 let o=a.end(root,'Veil');o.material.transparent=true;o.material.opacity=.782;o.castShadow=false;return o
}
export function build(m){
 let root=new T.Group();root.name='Skybrook'
 smoothing(m);let terrain=ground(m);root.add(terrain)
 let bed=base(root,m),wheel=house(root,m)
 bridges(root,m)
 let {trees,flowers}=details(root,m),water=runoff(m);root.add(water)
 let falls=Array.from({length:10},(_,i)=>{let o=spray(root);o.name='Waterfall '+i;return o})
 let stone=new Batch()
 stone.cyl(0,.045,0,.276,.093,0x146579,12)
 stone.cyl(0,.116,0,.215,.076,gold,12)
 for(let j=0;j<6;j++)stone.ball(.205*cos(j*PI/3),.151,.205*sin(j*PI/3),.089,.083,.089,cream)
 stone.ball(0,.261,0,.151,.253,.151,0x39ebee,.15,1)
 stone.cyl(0,.504,0,.108,.201,0x7bfeef,8,0)
 const source=stone.end(root,'Spring jewel')
 const sand=new C(0xdeaf68),shade=new C(0x98724b),green=new C(0x7eb73d),leaf=new C(0xb6d75a),rock=new C(0xa27865),c=new C()
 let palette=new Float32Array(S)
 for(let i of m.cells){
  let x=X(i),z=Z(i)
  palette[i]=sat(.414+.173*sin(x*1.4-z*.6)+.178*cos(x*.651+z*1.722)+.096*sin(x*5.178+z*3.091)+.045*cos(x*8.2-z*11.4))
 }
 function update(changed=false){
  let g=terrain.geometry,p=g.attributes.position,colors=g.attributes.color
  if(changed){
   for(let i of m.cells)p.setY(i,m.h[i])
   p.needsUpdate=true;g.computeVertexNormals()
   if(bed&&m.edgeDirty){root.remove(bed);bed.geometry.dispose();bed.material.dispose();bed=base(root,m);m.edgeDirty=false}
  }
  let up=g.attributes.normal
  for(let i of m.cells){
   let a=palette[i],b=m.growth[i],wet=smooth(b*1.39+.053)
   c.copy(sand).lerp(shade,(1-a)*.26)
   c.lerp(leaf,sat((a-.27)*.91+wet*.96)).lerp(green,sat(.13+wet*(1.29-a)))
   c.lerp(rock,sat((.785-up.getY(i))*2.157)*.763)
   c.multiplyScalar(.79+a*.31)
   colors.setXYZ(i,c.r,c.g,c.b)
  }
  if(changed){
   let pos=root.getObjectByName('River stones').geometry.attributes.position
   if(!pos.rest)pos.rest=pos.array.slice()
   for(let i=0;i<pos.count;i+=108){
    let x=0,z=0
    for(let j=i;j<i+108;j++){x+=pos.getX(j);z+=pos.getZ(j)}
    x/=108;z/=108
    let rise=m.sample(x,z)-m.sample(x,z,m.base)
    for(let j=i;j<i+108;j++)pos.setY(j,pos.rest[j*3+1]+rise)
   }
   pos.needsUpdate=true
  }
  colors.needsUpdate=true
  const rim=flood(water,m)
  for(let j=0;j<falls.length;j++){
   let o=falls[j],i=rim[j]
   o.visible=i!=null
   if(o.visible){
    let x=X(i),z=Z(i);o.position.set(x,m.h[i]+.051,z);o.rotation.y=Math.atan2(x,z);o.scale.set(.52+sat(m.v[i]*66)*.68,4.95+m.h[i]+.33*sin(i),1.265)
   }
  }
  for(let group of [trees,flowers])for(let {o,i,y,x,z} of group){
   let s=group===trees?.706+.348*m.growth[i]:smooth((m.growth[i]+.092)*1.95)
   s*=sat(1-m.v[i]*14-sat((.51-terrain.geometry.attributes.normal.getY(i))*5))
   o.visible=s>.04;o.scale.setScalar(max(.001,s));o.position.y=m.sample(x,z)
  }
  let i=m.spring;source.position.set(X(i),m.h[i]+m.v[i]+.068,Z(i))
 }
 update(true)
 return {root,terrain,water,wheel,source,falls,update,trees,flowers}
}
