export const N=153,S=N*N,D=.125,mid=(N-1)/2, X=i=>(i%N-mid)*D,Z=i=>(Math.floor(i/N)-mid)*D,I=(x,z)=>Math.round(x/D)+mid+N*(Math.round(z/D)+mid)
export const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),bell=(x,z,r)=>Math.exp(-(x*x+z*z)/(r*r))
export function rand(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
export const river=z=>-.63+1.92*Math.sin(.467*z+.73)+.31*z+.238*Math.cos(z*1.37)
export const springs=[[river(-5.05),-5.05],[4.62,-2.55],[-4.8,1.02]]
export function edge(x,z){
 const a=Math.atan2(z,x)
 return 8.135+.427*Math.sin(3*a+.72)+.48*Math.cos(5*a+.319)+.231*Math.cos(8*a)+.11*Math.sin(13*a)-Math.hypot(x,z/.967)
}
export function landscape(x,z){
 let c=river(z),dx=x-c,d2=(x+4.67-.51*Math.sin(z*1.39)),u=smooth((-z-1.42)*1.2)
 let level=.31+1.84*smooth((-z+5.6)/12)+1.55*u+.71*smooth((-z+4.65)/1.16)
 let width=1.22+.936*bell(0,z+5.05,1.12)+.517*bell(0,z-.718,1.36)+.38*bell(0,z-6.23,.77)
 let main=Math.exp(-Math.pow(Math.abs(dx/width),2.43))*smooth((z+6.98)/1.29)
 let side=.85*Math.exp(-Math.pow(Math.abs(d2/(.69+.625*bell(0,z-1,1.2))),2.35))*smooth((z+3.2)/3.3)
 let b=bell(x-4.62,z+2.55,1.31)
 let h=level+.526+(.152*Math.sin(x*1.44+z*.29)+.169*Math.cos(x*.66-z*1.13)+.06*Math.sin(2.76*z+x*2.1)+.039*Math.cos(x*3.92-z*2.22))*(1-main)*(1-side)
 h+=1.61*bell(x-3.8,z+4.95,2.695)+.9*bell(x+5.6,z+3.48,1.93)+.57*bell(x+2.25,z-4.13,1.42)+.92*bell(x-5.81,z-1.97,1.982)
 h-=.634*main+.736*side+1.154*b+.33*bell(dx,z+5.05,1.14)+.233*bell(dx,z-1.07,1.46)
 let r=Math.abs(dx),floor=level-.126+.068*Math.pow(r,3)-.263*bell(dx,z-.69,1.36)-.164*bell(dx,z-5.64,1.12)
 h+=(floor-h)*smooth((z+3.41)/1.1)*smooth((1.76-r)/.963)
 h-=.31*smooth((.524-edge(x,z))/.746)
 h+=1.68*smooth((-z-5.115)/1.121)*smooth((-x-1.1)/1.6)
 return h
}
const arr=()=>new Float32Array(S),dirs=[1,-1,N,-N]
export class Basin{
 constructor(){
  this.h=arr();this.base=arr();this.v=arr();this.f=arr();this.dx=arr();this.dz=arr();this.active=new Uint8Array(S)
  this.indices=[];this.rim=[];this.cells=[];this.growth=arr();this.humidity=arr()
  let edges=new Map()
  const tri=(a,b,c)=>{
   this.indices.push(a,b,c)
   for(let [i,j] of [[a,b],[b,c],[c,a]]){this.active[i]=1;let r=j*S+i;if(edges.has(r))edges.delete(r);else edges.set(i*S+j,[i,j])}
  }
  for(let i=0;i<S;i++){
   let x=X(i),z=Z(i)
   this.h[i]=this.base[i]=landscape(x,z)
   if(edge(x+D/2,z+D/2)>=0){tri(i,i+N,i+1);tri(i+N,i+N+1,i+1)}
  }
  this.rim=[...edges.values()];this.lip=new Uint8Array(S)
  for(let [i] of this.rim)this.lip[i]=1
  for(let i=0;i<S;i++)if(this.active[i])this.cells.push(i)
  this.spring=I(...springs[0]);this.rate=1;this.count=0;this.clock=0
 }
 sample(x,z,a=this.h){
  let gx=x/D+mid,gz=z/D+mid,i=Math.floor(gx)+N*Math.floor(gz),u=gx%1,v=gz%1
  return (a[i]*(1-u)+a[i+1]*u)*(1-v)+(a[i+N]*(1-u)+a[i+N+1]*u)*v
 }
 step(steps=1){
  const {v,h,active,cells,f,dx,dz,lip,spring:s}=this
  for(let t=0;t<steps;t++){
   let inlet=this.rate*.279
   v[s]+=inlet*.32
   for(let j=0;j<4;j++)if(active[s+dirs[j]])v[s+dirs[j]]+=inlet*.17
   f.fill(0)
   for(let k=0;k<cells.length;k++){
    let i=cells[k],a=v[i];if(a<.0001)continue
    let y=h[i]+a,p=0,q=0,r=0,b=0
    if(active[i+1])p=Math.max(0,y-h[i+1]-v[i+1])
    if(active[i-1])q=Math.max(0,y-h[i-1]-v[i-1])
    if(active[i+N])r=Math.max(0,y-h[i+N]-v[i+N])
    if(active[i-N])b=Math.max(0,y-h[i-N]-v[i-N])
    let sum=p+q+r+b,m=Math.min(.205,.78*a/(sum+1e-7))
    f[i+1]+=p*m;f[i-1]+=q*m;f[i+N]+=r*m;f[i-N]+=b*m
    f[i]-=sum*m
    dx[i]+=(m*(p-q)-dx[i])*.31;dz[i]+=(m*(r-b)-dz[i])*.31
   }
   for(let k=0;k<cells.length;k++){
    let i=cells[k];v[i]=Math.max(0,(v[i]+f[i])*(lip[i]?.46:.99992)-.000014)
   }
   this.clock++
  }
 }
 grow(instant=false){
  let {cells,v,humidity:a,growth:g}=this,n=0
  for(let i of cells){a[i]=Math.min(1,v[i]*62);if(v[i]>.005)n++}
  for(let j=0;j<2;j++){
   for(let k=0;k<cells.length;k++){let i=cells[k];a[i]=Math.max(a[i],a[i-1]-.058,a[i-N]-.058,a[i-N-1]-.082,a[i-N+1]-.082)}
   for(let k=cells.length-1;k>=0;k--){let i=cells[k];a[i]=Math.max(a[i],a[i+1]-.058,a[i+N]-.058,a[i+N-1]-.082,a[i+N+1]-.082)}
  }
  for(let i of cells)g[i]+=(a[i]-g[i])*(instant?1:a[i]>g[i]?.181:.013)
  this.count=n
 }
 reset(){this.v.fill(0);this.h.set(this.base);this.spring=I(...springs[0]);this.rate=1;this.clock=0;this.dx.fill(0);this.dz.fill(0);this.step(4800);this.grow(true)}
 sculpt(x,z,r,sign){
  for(let i of this.cells){
   let w=(X(i)-x)**2+(Z(i)-z)**2
   if(w<r*r&&this.lip[i])this.edgeDirty=true
   if(w<r*r)this.h[i]=Math.max(-1.04,Math.min(this.base[i]+1.81,this.h[i]+sign*(1-w/(r*r))**2))
  }
 }
}
