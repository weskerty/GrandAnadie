'use strict'
// See docs/people.md. Read a local MakeHuman pack or request individual
// members with HTTP ranges. A normal check never changes the game.
const zlib=require('node:zlib'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const io=require('./peopleInputs.cjs')
const external=io.dep
io.options({extra:['--relief']})
const address="https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip"
const archiveName=address.split('/').pop()
function read(start,end){
 const size=end-start+1
 assert(Number.isSafeInteger(start)&&start>=0&&size>0&&size<=28*1024*1024,'Invalid range')
 if(io.fetch){
   const b=io.remote(address,{range:start+'-'+end})
   assert(b.length===size,'Expected an HTTP range. Use the original local pack instead.')
   return b
 }
 const file=fs.openSync(io.input(archiveName),'r')
 try{
   const b=Buffer.alloc(size)
   assert.equal(fs.readSync(file,b,0,size,start),size)
   return b
 }finally{fs.closeSync(file)}
}
function directory(){
 const N=io.fetch?Number([...io.remote(address,{head:true}).toString().matchAll(/content-length:\s*(\d+)/ig)].at(-1)?.[1]):fs.statSync(io.input(archiveName)).size
 if(!Number.isSafeInteger(N)||N<65536)throw Error('Missing archive size. Use the original local pack instead.')
 const end=read(N-65536,N-1)
 const x=end.lastIndexOf(Buffer.from('504b0506','hex'))
 if(x<0)throw Error('asset pack directory not found')
 const C=end.readUInt32LE(x+16),n=end.readUInt16LE(x+10),archive=C>=N-end.length?end.subarray(C+end.length-N):read(C,N-1)
 let off=0,dict={}
 for(let j=0;j<n;j++){
   if(archive.readUInt32LE(off)!==0x02014b50)throw Error('bounds '+off)
   const len=archive.readUInt16LE(off+28),f=archive.subarray(off+46,off+46+len).toString()
   dict[f]={method:archive.readUInt16LE(off+10),bytes:archive.readUInt32LE(off+20),begin:archive.readUInt32LE(off+42)}
   off+=46+len+archive.readUInt16LE(off+30)+archive.readUInt16LE(off+32)
 }
 return dict
}
function member(f){
 const {method,bytes,begin}=f,a=read(begin,begin+bytes+512)
 if(a.readUInt32LE(0)!==0x04034b50)throw Error('archive header')
 const p=30+a.readUInt16LE(26)+a.readUInt16LE(28),data=a.subarray(p,p+bytes)
 return method===8?zlib.inflateRawSync(data,{maxOutputLength:32*1024*1024}):data
}
const template='https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj'
function baseModel(){
 const v=[],uv=[],f=[],groups={}
 let active=''
 const mesh=io.fetch?io.remote(template):fs.readFileSync(io.input('base.obj'))
 if(io.verify)console.log('base.obj',io.digest(mesh))
 for(const line of mesh.toString().split(/\r?\n/)){
   const [kind,...r]=line.trim().split(/\s+/)
   if(kind==='v')v.push(r.map(Number))
   if(kind==='vt')uv.push(r.map(Number))
   if(kind==='g')active=r[0]
   if(kind==='f'){
      groups[active]=(groups[active]||0)+1
      if(!active||active==='body'||active==='body2')f.push(r.map(k=>k.split('/').map(s=>Number(s)-1)))
   }
 }
 return {v,uv,f,groups}
}
function frontMesh({v,uv,f},width=480,height=600){
 const ab=[-.92,8.47,1.84,2.30],D=new Float32Array(width*height),UV=new Float32Array(width*height*2)
 let hits=0
 for(const face of f){
  if(face.some(([i])=>v[i][1]<5.93||v[i][2]<.18))continue
  for(let k=2;k<face.length;k++){
   const tri=[face[0],face[k-1],face[k]].map(([i,j])=>[(v[i][0]-ab[0])*width/ab[2],(ab[1]-v[i][1])*height/ab[3],v[i][2],...uv[j]])
   const [a,b,c]=tri,dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],area=dx*ey-dy*ex
   if(Math.abs(area)<.00001)continue
   const xs=tri.map(q=>q[0]),ys=tri.map(q=>q[1])
   const left=Math.max(0,Math.floor(Math.min(...xs))),right=Math.min(width-1,Math.ceil(Math.max(...xs)))
   const bottom=Math.min(height-1,Math.ceil(Math.max(...ys)))
   for(let y=Math.max(0,Math.floor(Math.min(...ys)));y<=bottom;y++)for(let x=left;x<=right;x++){
    const u=((x-a[0])*ey-(y-a[1])*ex)/area,t=(dx*(y-a[1])-dy*(x-a[0]))/area,l=1-u-t
    if(u<0||t<0||l<0)continue
    const j=x+y*width,d=a[2]*l+b[2]*u+c[2]*t
    if(d<D[j])continue
    D[j]=d
    UV[2*j]=a[3]*l+b[3]*u+c[3]*t
    UV[2*j+1]=1-a[4]*l-b[4]*u-c[4]*t
    hits++
   }
  }
 }
 return {width,height,D,UV}
}

function sample(model,tex,x,y){
 const i=x+y*model.width
 if(!model.D[i])return null
 const u=model.UV[i*2]*tex.width,v=model.UV[i*2+1]*tex.height,j=4*(Math.floor(v)*tex.width+Math.floor(u))
 return [tex.data[j],tex.data[j+1],tex.data[j+2]]
}
const looks=[
 'young_caucasian_male','young_caucasian_female','middleage_african_male','middleage_african_female',
 'young_asian_male','young_asian_female','middleage_caucasian_male','middleage_caucasian_female',
 'middleage_asian_male','middleage_asian_female','young_african_male','young_african_female',
 'young_caucasian_male2','young_caucasian_female2','old_caucasian_male','old_caucasian_female'
]
function source(list,key){
 const match=Object.entries(list).find(([k,e])=>k.startsWith('skins/'+key+'/')&&k.endsWith('.png')&&e.bytes>300000)
 if(!match)throw Error('Missing skin '+key)
 return match
}
// The object and UVs come from a single CC0 head surface. Rasterize the
// forward-facing part only. Align the measured eye, nose, mouth and chin
// rows to the existing animated orbit and lip coordinates. Never project
// the inside of the eye socket. Brows, iris, gaze and lids remain live.
const clamp01=x=>Math.max(0,Math.min(1,x))
function ramp(a,b,x){const t=clamp01((x-a)/(b-a));return t*t*(3-2*t)}
function frontRow(y){
 const controls=[[0,-18],[58,98],[90,188],[134,309],[171,423],[194,486],[220,549],[244,595],[256,614]]
 let j=1
 while(j<controls.length-1&&y>controls[j][0])j++
 const [a,u]=controls[j-1],[b,v]=controls[j]
 return u+(y-a)*(v-u)/(b-a)
}
function paint(grid,png,buf,slot){
 const [W,H]=[grid.width,grid.height]
 const avg=[0,0,0],zone=[.174,.61,.216]
 let n=0
 // The ambient tone belongs to the actor's palette. Retain local
 // variations in pigmentation without stamping any complexion onto it.
 for(let y=150;y<=441;y+=3)for(let x=85;x<=395;x+=3){
   const a=Math.abs(x-240)
   if(!(y<245&&a<97||a>92&&y>365&&y<415))continue
   const c=sample(grid,png,x,y)
   if(!c)continue
   for(let i=0;i<3;i++)avg[i]+=c[i]
   n++
 }
 if(n<520)throw Error('Insufficient head samples')
 for(let i=0;i<3;i++)avg[i]/=n
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const a=Math.abs(x+.5-128),r=(slot>>2)*256+y,k=(slot%4)*256+x,z=3*(r*1024+k)
   // The head's cylindrical UVs stretch toward the ears. Match the
   // positions of the eye corners in projected frontal coordinates.
   const dx=Math.sin((x+.5-128)*.01227)*206
   const u=240+dx,v=frontRow(y+.5)
   const mask=ramp(109,75,a)*ramp(39,83,y)*ramp(246,216,y)
   if(!mask)continue
   const U=Math.round(Math.max(1,Math.min(W-2,u))),V=Math.round(Math.max(1,Math.min(H-2,v)))
   const du=Math.abs(U-240),orbit=Math.hypot((du-84)/37,(V-310)/14)
   const weight=mask*ramp(.91,1.52,orbit)
   if(weight<=0)continue
   const c=[0,0,0]
   let total=0
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
     const src=sample(grid,png,U+i,V+j)
     if(!src)continue
     const w=(i?1:2)*(j?1:2)
     for(let h=0;h<3;h++)c[h]+=w*src[h]
     total+=w
   }
   if(total<9)continue
   const dif=c.map((q,i)=>q/(avg[i]*total)-1)
   const shade=dif.reduce((s,d,i)=>s+zone[i]*d,0)
   for(let j=0;j<3;j++){
     const v=shade+.68*(dif[j]-shade)
     buf[z+j]=Math.round(Math.min(248,Math.max(28,156+weight*v*196)))
   }
 }
}
// Inverse-map the same face grid onto the animated head rings. Units
// are tenths of a millimetre relative to the local head joint. Reject
// holes through open eyes, along the midline seam and past the jaw.
function contourSamples({width,D}){
 const ys=[1541,1546,1551,1557,1562,1567,1571,1577,1582,1587,1593,1598,1602,1606,1611,1616,1623,1631,1635,1638,1641,1645,1648,1651,1654,1661,1669,1684,1695]
 const xs=[0,5,10,15,20,25,30,35,40,45,50,55,60,65] // mm in projection
 const rows=[]
 for(const y of ys){
   const t=Math.round(frontRow(256-(y-1520)*1.024))
   const cells=xs.map(x=>{
     const z=[],u=x*480/184
     for(let sign of [-1,1])for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
       const d=100*D[width*(t+j)+Math.round(239.5+sign*u)+i]
       if(d>91)z.push(d)
     }
     if(z.length<26)return 0
     z.sort((a,b)=>a-b)
     const v=z[z.length>>1]
     return Math.round(10*(v-38.8))
   })
   // Supply a convex corneal surface in the open socket. The animated
   // lid, lashes and tear line are overlaid independently of this mesh.
   if(y>=1635&&y<=1645)for(let j=4;j<10;j++){
     const dx=xs[j]-32
     const sphere=102.2-.028*dx*dx-.028*(y-1639)*(y-1639)
     if(cells[j]<946)cells[j]=Math.round(10*sphere)
   }
   rows.push([y,...cells])
 }
 return rows
}
function ringTable(grid){
 return ' const orbitDepth=[\n'+contourSamples(grid).map(q=>'   '+JSON.stringify(q)).join(',\n')+']'
}
async function build(){
 if(io.list){
   console.log(JSON.stringify({title:'MakeHuman Community',urls:[template,address],
    rights:'https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html',files:['base.obj',archiveName],skins:looks},null,2))
   return
 }
 const grid=frontMesh(baseModel())
 if(io.verify){
    const rings=contourSamples(grid)
    assert.deepEqual(rings,io.table('orbitDepth'),'Mesh differs from orbitDepth')
    console.log('Head relief matches all',rings.length,'rows')
 }
 if(io.has('relief')){
   if(!io.verify)console.log(ringTable(grid))
   return
 }
 const {PNG}=external('pngjs')
 const index=directory(),sources=[]
 const raw=Buffer.alloc(1024*1024*3,156)
 for(const [i,key] of looks.entries()){
   const [name,entry]=source(index,key)
   const bytes=member(entry)
   sources.push([name,io.digest(bytes)])
   const im=PNG.sync.read(bytes)
   paint(grid,im,raw,i)
   if(i%4===3)console.log('Completed head row',1+(i>>2))
 }
 const webp=await external('sharp')(raw,{raw:{width:1024,height:1024,channels:3}})
   .webp({quality:93,effort:6,smartSubsample:true}).toBuffer()
 const filename=path.join(__dirname,'..','data','head-tone.webp')
 if(io.verify){
    console.log('Skin table',io.digest(JSON.stringify(sources)))
    assert(webp.equals(fs.readFileSync(filename)),'Encoded head sheet differs. Check material versions and encoder.')
    console.log('Head sheet matches',io.digest(webp))
 }else{
    fs.writeFileSync(filename,webp,{flag:'wx'})
    console.log('Actor detail atlas',webp.length,'bytes')
 }
}
build().catch(e=>{console.error(e.message);process.exitCode=1})
