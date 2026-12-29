'use strict'
// At flight altitude, the 35-foot survey cutoff leaves Hunters Point and
// the Queens Plaza approach almost empty. Add only lower buildings here.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const {query}=require('./sample.cjs')
const g=require('../city/geo.js')
const dest=path.join(__dirname,'horizon-low.json.gz')
const where="bin>='4000000' AND bin<'5000000' AND height_roof>=10 AND height_roof<=35 AND within_box(the_geom,40.757,-73.965,40.739,-73.933)"
async function collect(){
 const n=+(await query('5zhs-2jue',where,'count(*) as n',1))[0].n
 assert(n>=750&&n<=1950)
 const seen=new Map()
 for(let i=0;i<n;i+=600){
   const rows=await query('5zhs-2jue',where,'bin,height_roof,ground_elevation,simplify_preserve_topology(the_geom,0.000021) as p,:id as uid',600,'&$order=:id&$offset='+i)
   for(const q of rows)seen.set(q.uid,[+q.bin,+q.height_roof,+q.ground_elevation||0,q.p.coordinates])
 }
 assert.equal(seen.size,n)
 fs.writeFileSync(dest,zlib.gzipSync(JSON.stringify([...seen.values()]),{level:9}))
}
const read=file=>JSON.parse(zlib.gunzipSync(fs.readFileSync(file)))
const area=p=>Math.abs(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))*.5
function lowRise(rows){
 // Use only the largest exterior footprint per record. Oriented bounding
 // boxes are reduced toward the true plan area and checked against land.
 const shore=read(path.join(__dirname,'shore.json.gz')).find(f=>f.borocode==='4').the_geom.coordinates
 const bank=shore.map(p=>p[0].map(([lng,lat])=>g.project(lng,lat))).map(p=>[g.bbox(p),p]).filter(([[x,z,u,v]])=>x<4400&&u>1150&&z< -3000&&v> -6200)
 const inQueens=(x,z)=>bank.some(([[a,b,c,d],p])=>x>=a&&x<=c&&z>=b&&z<=d&&g.contains(p,x,z))
 const known=new Set(read(path.join(__dirname,'horizon-waterfront','east.json.gz')).map(row=>+row[0]))
 const result=[]
 for(let [id,h,ground,rings] of rows){
   if(known.has(id))continue
   const p=rings.map(r=>r[0].slice(0,-1).map(([lon,lat])=>g.project(lon,lat))).sort((a,b)=>area(b)-area(a))[0]
   const footprint=area(p)
   if(footprint<72)continue
   let best=Infinity,site=null
   for(let i=0;i<p.length;i++){
     const [u,v]=p[i],[a,b]=p[(i+1)%p.length]
     if(Math.hypot(a-u,b-v)<2)continue
     const yaw=-Math.atan2(b-v,a-u)/g.radians
     const box=g.bounds(p,g.theta/g.radians-yaw)
     if(box.w*box.depth<best){site=box;best=box.w*box.depth}
   }
   if(!site||footprint<best*.39)continue
   const s=Math.sqrt(footprint/best)*.978
   const [x,z,w,d,a,H]=[site.x,site.z,site.w*s,site.depth*s,site.ry/g.radians,h*.3048+Math.max(1,Math.min(16,ground*.3048))].map(Math.round)
   if(Math.min(w,d)<4||Math.max(w,d)>209||!inQueens(x,z))continue
   if([[-1,-1],[-1,1],[1,-1],[1,1]].some(([u,v])=>{const [dx,dz]=g.rotate(w*.5*u,d*.5*v,a*g.radians);return !inQueens(x+dx,z+dz)}))continue
   result.push(x,z,w,d,a+0,H)
 }
 assert(result.length>=510*6&&result.every(Number.isFinite))
 return result
}
function load(){return lowRise(read(dest))}
if(require.main===module)(async()=>{
 if(!fs.existsSync(dest)||process.argv.includes('--refresh'))await collect()
 const data=load()
 console.log({selected:data.length/6,source:fs.statSync(dest).size,bytes:JSON.stringify(data).length,compressed:zlib.gzipSync(JSON.stringify(data)).length})
})().catch(e=>{console.error(e);process.exitCode=1})
module.exports={load}
