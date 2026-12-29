'use strict'
// Build the player's helmet-free facial surface from the local Nocturne
// figure. See research/cyclePortrait.md. No network or model import at run time.
const fs=require('node:fs'),path=require('node:path'),T=require('../three.js')
const {abs,max,min,hypot,round}=Math,clip=x=>max(0,min(1,x))
const sharp=require(require.resolve('sharp',{paths:[path.resolve(path.dirname(process.execPath),'..'),__dirname]}))
const file=name=>path.resolve(__dirname,'../data/'+name+'.bin')
const driver=fs.readFileSync(require.resolve('../city/tourerDriver.js'),'utf8')
// Reuse the same brim and eyebrow separation as the taxi driver.
const wnd={}
new Function('window',driver.replace('window.CityTourerDriver=CityTourerDriver',
 'window.extract={wardrobe,cabOutfit}'))(wnd)
const fit=wnd.extract.wardrobe(T,fs.readFileSync(file('tourerWardrobe')))
const cab=wnd.extract.cabOutfit(T,fit.g)
let step
do step=cab.next();while(!step.done)
const g=step.value,I=g.index.array,N=fit.g.attributes.position.count
const {position:p,normal:n,uv:U}=g.attributes
const links=[],map=new Map(),pts=[]
// Keep the underside of the chin, meeting a new neck behind the jaw.
function keep(i){
 const z=p.getZ(i)
 return p.getY(i)>1.596-.025*clip((z-.049)/.054)+.018*clip((-z-.015)/.035)
}
for(let j=0;j<I.length;j+=3){
 if(I[j]>=N)continue
 const a=[I[j],I[j+1],I[j+2]]
 if(!a.some(keep))continue
 // Merge duplicated seams. Average normals and linear colour at each
 // seam only after sampling the separate UV islands.
 for(const i of a){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>round(32768*x)).join()
  if(!map.has(key)){map.set(key,pts.length);pts.push([])}
  const id=map.get(key);links.push(id)
  if(!pts[id].includes(i))pts[id].push(i)
 }
}
async function build(){
 const {data,info:{width:w,height:h,channels:c}}=await sharp(fit.images[0]).raw().toBuffer({resolveWithObject:true})
 function channel(x,y,j){
   const a=min(h-1,max(0,y)),b=min(w-1,max(0,x))
   return data[(a*w+b)*c+j]**2
 }
 function sample(i,j){
   const x=U.getX(i)*w-.5,y=U.getY(i)*h-.5,X=Math.floor(x),Y=Math.floor(y)
   const a=x-X,b=y-Y
   return (channel(X,Y,j)*(1-a)+channel(X+1,Y,j)*a)*(1-b)+
      (channel(X,Y+1,j)*(1-a)+channel(X+1,Y+1,j)*a)*b
 }
 const bytes=Buffer.alloc(8+12*pts.length+2*links.length)
 bytes.write('NYC1')
 bytes.writeUInt16LE(pts.length,4)
 bytes.writeUInt16LE(links.length,6)
 let cursor=8
 for(const ids of pts){
   const i=ids[0],m=[0,0,0],t=[0,0,0]
   for(const k of ids){
     m[0]+=n.getX(k);m[1]+=n.getY(k);m[2]+=n.getZ(k)
     for(let j=0;j<3;j++)t[j]+=sample(k,j)
   }
   const R=127/(hypot(...m)||1)
   for(const x of [p.getX(i),p.getY(i)-1.697,p.getZ(i)]){
     bytes.writeInt16LE(round(x*65536),cursor)
     cursor+=2
   }
   for(const x of m)bytes.writeInt8(round(x*R),cursor++)
   for(const x of t)bytes[cursor++]=round(Math.sqrt(x/ids.length))
 }
 // Triangle runs have small signed deltas even at UV seams.
 let last=0
 for(const i of links){
   const d=i-last,u=(d<<1)^(d>>31)
   if(u>=32768)throw Error('Cycle face index range')
   bytes[cursor++]=(u&127)|(u>=128?128:0)
   if(u>=128)bytes[cursor++]=u>>7
   last=i
 }
 if(cursor>65536)throw Error('Cycle face byte budget')
 const dataOut=bytes.subarray(0,cursor)
 if(process.argv.includes('--check')){
   if(!dataOut.equals(fs.readFileSync(file('cycle-head'))))throw Error('Cycle face is out of date')
 }else fs.writeFileSync(file('cycle-head'),dataOut)
 console.log({vertices:pts.length,triangles:links.length/3,bytes:cursor})
}
build().catch(e=>{console.error(e.stack);process.exitCode=1})
