'use strict'
// Adapted from the original Manhattan birdseye builder. This version
// reconstructs buildings, trees, road paint and stationary vehicles from
// the world actually supplied in the source checkout. It never rewrites
// the packaged game or needs the development .pak intermediates.
const fs=require('node:fs'),path=require('node:path'),zip=require('node:zlib'),assert=require('node:assert/strict')
const input=require('./panelSurveys.cjs')
const hash=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const dep=id=>require(require.resolve(id,{paths:[__dirname,path.resolve(path.dirname(process.execPath),'..')]}))
const units=require('../city/birdseye.js'),{project,bbox,bounds}=require('../city/geo.js')
const reference=path.join(__dirname,'..','data')
async function render(folder,liveRail=false,root=reference){
 const {tiles,px,pad,unit}=units
 const {roads,parks,shore:geo,rail,record}=await input.open(folder,liveRail)
 const {createCanvas}=dep('@napi-rs/canvas'),sharp=dep('sharp')
 const panelsOut=new Map()
 const index=JSON.parse(fs.readFileSync(path.join(root,'world-index.json')))
 const pack=fs.readFileSync(path.join(root,'world.pak'))
 function cell(id){
    const [off,n]=index[id]
    assert(off>=0&&n>0&&off+n<=pack.length,'Check the world index at '+id)
    return JSON.parse(zip.gunzipSync(pack.subarray(off,off+n)))
 }
 const fields={trees:0,lanes:0,paint:0,buildings:0,parking:0}
 const {min,max,abs,floor,ceil,sin,cos,round,sqrt}=Math
const rand=(x,y)=>{
 let n=Math.imul(x,195847)+Math.imul(y,879101)
 n=Math.imul(n^(n>>>15),0x85ebca6b)
 return ((n^(n>>>14))>>>0)/4294967296
}
sharp.cache(false)
const panels=tiles.map(([i,j,u,v],id)=>({
 id,x0:i*unit-pad*unit/px,z0:j*unit-pad*unit/px,x1:u*unit+pad*unit/px,z1:v*unit+pad*unit/px,
 w:(u-i)*px+2*pad,h:(v-j)*px+2*pad,coast:[],areas:[],rail:[],paint:[],trees:[],b:[],cars:[]
}))
function add(name,val,[x,z,X,Z],m=0){
 for(let p of panels)if(x<=p.x1+m&&X>=p.x0-m&&z<=p.z1+m&&Z>=p.z0-m)p[name].push(val)
}
const flora=['#66743a','#526835','#48603b','#475838','#5a6b31','#6e7a37','#688442','#5b6b36','#475930','#415934','#64723a','#475929']
const color={
 park:'#7f904b',greenstreet:'#61733d',trail:'#b7a68a',roadbed:'#545456',intersection:'#5e5d5b',driveway:'#696864',shoulder:'#63605a',
 sidewalk:'#b4aca1',interior:'#b5aa94',median:'#b5aca1',painted:'#afa69b',curb:'#b3aba0',rail:'#7c7772',fence:'#595858',
 grass:'#748945',barrier:'#938e83',other:'#99948a',island:'#a39b90',plaza:'#b8aa9c',dotplaza:'#9f958c',wetland:'#677753',
 stream:'#505f59',lake:'#354f52',pond:'#455d54',baseball:'#819648',baseballHard:'#a07651',baseballGrass:'#769446',
 tennis:'#506f66',court:'#8a7867',basketball:'#755847',basketballHalf:'#856b56',handball:'#717772',playground:'#897d68',
 pool:'#439299',rink:'#7a8987',track:'#9b5942',turf:'#578345',soccer:'#689049',football:'#608946',volleyball:'#ae9770'
}
async function load(){
 for(const region of geo.filter(t=>t.borocode==='1'))for(const p of region.the_geom.coordinates){
  const rings=p.map(r=>r.map(c=>project(...c)))
  add('coast',rings,bbox(rings[0]))
 }
 // Rasterize original paths rather than their clipped 160 m pieces to keep
 // curbs continuous and retain the central SoHo area omitted in ground.pak.
 for(const name of ['park','greenstreet','trail','water','roadbed','sidewalk','median','plaza','dotplaza','play','turf','sport']){
  const vector=roads.layers[name]?roads:parks
  for(const row of vector.iterate(name,project)){
   const {kind}=row,rings=row.rings||[row.points]
   if(!rings[0]?.length)continue
   const box=bbox(rings[0])
   add('areas',{rings,kind,w:row.width||2.4,tint:color[kind]||color[name]||'#78845b'},box,4)
  }
 }
 for(const {the_geom} of rail)for(const line of the_geom.coordinates){
  const p=line.map(c=>project(...c))
  add('rail',p,bbox(p),6)
 }

 const ids=Object.keys(index).sort()
 for(const id of ids){
   const {t=[],v=[],m=[]}=cell(id).d||{}
   fields.trees+=t.length;fields.lanes+=v.length;fields.paint+=m.length
   for(const r of v)fields.parking+=r[8].length/3
    for(const rec of t){const [x,z]=rec;add('trees',rec,[x,z,x,z],36)}
   for(const rec of m){const [x,z]=rec;add('paint',rec,[x,z,x,z],80)}
   for(const [x,z,,,,,,,a] of v)for(let i=0;i<a.length;i+=3){
    const u=x+a[i]*.1,v=z+a[i+1]*.1
    add('cars',[u,v,a[i+2]*.001],[u,v,u,v],6)
   }
 }
 const decode=q=>{let p=[];for(let i=0;i<q.length;i+=2)p.push([q[i]*.01,q[i+1]*.01]);return p}

 for(const id of ids){
   const rows=cell(id).b||[]
   fields.buildings+=rows.length
   for(const row of rows){
   const [bin,h]=row,p=decode(row[10])
   add('b',{bin,h:h*.01,rings:[p,...row[12].map(decode)]},bbox(p),h*.008+4)
  }
 }
 console.log('Rail lines',rail.length,' · panels',panels.map(p=>p.w+'x'+p.h).join(', '))
}
const roofs=['#666463','#7b7877','#887e73','#8e8e88','#52555a','#a7a79f','#897f78','#807e7f']
function ring(c,p,dx=0,dz=0,close=true){
 if(!p.length)return
 c.moveTo(p[0][0]+dx,p[0][1]+dz)
 for(let i=1;i<p.length;i++)c.lineTo(p[i][0]+dx,p[i][1]+dz)
 if(close)c.closePath()
}
function pathRings(c,r){c.beginPath();for(const p of r)ring(c,p)}
function field(c,row){
 const {rings,kind}=row
 if(!['soccer','tennis','football','basketball','baseball','baseballGrass'].includes(kind))return
 let p=rings[0],a=0,L=0
 for(let i=0;i<p.length;i++){
  let [x,z]=p[i],[X,Z]=p[(i+1)%p.length],w=Math.hypot(X-x,Z-z)
  if(w>L){L=w;a=Math.atan2(Z-z,X-x)}
 }
 const C=cos(a),S=sin(a),[u,v,U,V]=bbox(p.map(([x,z])=>[x*C+z*S,z*C-x*S])),w=U-u,d=V-v
 c.save();pathRings(c,rings);c.clip('evenodd');c.rotate(a);c.translate((u+U)/2,(v+V)/2)
 c.strokeStyle='rgba(236,228,204,.8)';c.lineWidth=.44
 if(kind.startsWith('baseball')){
  c.fillStyle='#a78056';c.beginPath();c.arc(-w*.38,0,min(w,d)*.45,-.81,.81);c.lineTo(-w*.38,0);c.fill()
 }else{
  if(kind==='soccer'||kind==='football'){
   c.fillStyle='rgba(195,214,110,.1)'
   for(let i=0;i<10;i+=2)c.fillRect(-w*.5+i*w*.1,-d*.5,w*.1,d)
   c.strokeRect(-w*.47,-d*.45,w*.94,d*.9)
   c.beginPath();c.arc(0,0,min(w,d)*.14,0,6.284);c.stroke()
   for(let k of [-1,1])c.strokeRect(k*w*.47,-d*.28,-k*w*.15,.56*d)
  }else{
   c.fillStyle=kind==='tennis'?'#4d7186':'#97664c'
   c.fillRect(-w*.39,-d*.37,w*.78,d*.74)
   c.strokeRect(-w*.39,-d*.37,w*.78,d*.74)
  }
  c.fillStyle='rgba(232,228,203,.78)';c.fillRect(-.21,-d*.45,.42,d*.9)
 }
 c.restore()
}
function ground(c,p){
 c.fillStyle='#898379';c.fillRect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0)
 for(const row of p.areas){
  const {rings,tint,kind,w}=row
  if(kind==='trail'){
   c.beginPath();ring(c,rings[0],0,0,false);c.strokeStyle=tint;c.lineWidth=max(1,min(w,7));c.stroke();continue
  }
  pathRings(c,rings);c.fillStyle=tint;c.fill('evenodd')
  if(['roadbed','sidewalk','interior','lake','pond','track'].includes(kind)){
   c.strokeStyle=kind==='sidewalk'?'#827e77':'rgba(37,37,32,.45)'
   c.lineWidth=kind==='roadbed'?.65:kind==='lake'?3.1:.46;c.stroke()
  }
  field(c,row)
 }
 for(const [x,z,type,angle,length,width] of p.paint){
  const w=width*.01,l=length*.01
  c.save();c.translate(x,z);c.rotate(angle*.0001)
  c.fillStyle=type===2?'#d4ae49':type===4?'#4a8273':type===7?'#934b39':'#dddacf'
  if(type===0){for(let u=-w*.5;u<w*.5;u+=1.24)c.fillRect(u,-l*.5,.58,l)}
  else if(type===3){for(let j=-l*.5;j<l*.5;j+=10.4)c.fillRect(-.1,j,.2,min(3,l))}
  else if(type===5||type===6){for(let u of [-w*.5,w*.5])c.fillRect(u,-l*.5,.16,l)}
  else c.fillRect(-w*.5,-l*.5,type===2?.32:max(.2,w),l)
  c.restore()
 }
 for(const [x,z,a] of p.cars){
  c.save();c.translate(x,z);c.rotate(a)
  c.fillStyle='#383937';c.fillRect(-.66,-2.8,1.92,4.8)
  c.fillStyle=['#b7b6aa','#767574','#f5f1eb','#262b31','#404850','#81524a'][floor(rand(x*9,z*5)*6)]
  c.fillRect(-.88,-2.21,1.76,4.42);c.fillStyle='#394046';c.fillRect(-.72,-1.44,1.44,.69)
  c.restore()
 }
 c.lineCap='round'
 for(const [w,color] of [[3.5,'#534e48'],[2.2,'#aaa18e'],[1.4,'#524c44']]){
  c.strokeStyle=color;c.lineWidth=w
  for(let pnt of p.rail){c.beginPath();ring(c,pnt,0,0,false);c.stroke()}
 }
 for(const {rings,bin,h} of p.b){
  pathRings(c,rings);c.fillStyle=roofs[bin%8];c.fill('evenodd')
  c.lineWidth=.7;c.strokeStyle=h<14?'#635d58':'#454441';c.stroke()
 }
}
function shadows(c,p){
 // Project each mass onto the pavement using the same solar angle as
 // main.js. Draw the silhouette, corner sweeps and top plate into one mask.
 c.fillStyle='white'
 for(const {rings,h} of p.b){
  const dx=h*.395/1.18,dz=-h*.84/1.18
  const base=rings[0]
  c.beginPath();ring(c,base,dx,dz);c.fill()
  for(let i=0,j=base.length-1;i<base.length;j=i++){
   const [u,v]=base[j],[x,z]=base[i]
   if((x-u)*dz-(z-v)*dx<0)continue
   c.beginPath();c.moveTo(u,v);c.lineTo(x,z);c.lineTo(x+dx,z+dz);c.lineTo(u+dx,v+dz);c.closePath();c.fill()
  }
 }
}
const ss=1.5,f=ss*px/unit
function raster(p,w,h,fn){
 const canvas=createCanvas(w,h),c=canvas.getContext('2d')
 c.setTransform(f,0,0,f,-p.x0*f,-p.z0*f)
 fn(c,p)
 const d=c.getImageData(0,0,w,h).data
 canvas.width=1;canvas.height=1
 return d
}
function mask(p,w,h,fn){
 const d=raster(p,w,h,fn),a=new Uint8Array(w*h)
 for(let i=0;i<a.length;i++)a[i]=d[4*i+3]
 return a
}
function trees(p,w,h,d){
 const forest=p.trees.map(([x,z,dbh,s])=>{
   const a=rand(x*29,z*17),radius=min(8.8,max(1.8,1.48+8.5*(dbh||.25)))*(.85+.36*a)
   const rgb=Number.parseInt(flora[(s+floor(a*4))%flora.length].slice(1),16)
   return [(x-p.x0)*f,(z-p.z0)*f,radius*f,rgb>>>16,(rgb>>>8)&255,rgb&255]
 })
 function sweep(shadow){
  for(const [x,z,r,R,G,B] of forest){
   const u=shadow?x+.55*r:x,v=shadow?z-1.02*r:z
   for(let j=max(0,floor(v-r));j<min(h,v+r);j++)for(let i=max(0,floor(u-r));i<min(w,u+r);i++){
    const a=(i+.5-u)/r,b=(j+.5-v)/r,t=a*a+b*b
    if(t>1.1)continue
    const n=rand((i+p.x0*f)*2,(j+p.z0*f)*3)
    if(t>.78+.32*n)continue
    const idx=4*(j*w+i)
    if(shadow){
     const m=.66+t*.18
     d[idx]*=m;d[idx+1]*=m;d[idx+2]*=m+.052
    }else{
     const m=.48+.42*sqrt(max(0,1-t))+.35*n-.151*a+.267*b
     d[idx]=R*m;d[idx+1]=G*m;d[idx+2]=B*m
    }
   }
  }
 }
 sweep(true);sweep(false)
}
async function generate(p){
 const w=p.w*ss,h=p.h*ss
 const rgba=raster(p,w,h,ground)
 const alpha=mask(p,w,h,(c,p)=>{
  c.fillStyle='white';for(const rings of p.coast){pathRings(c,rings);c.fill('evenodd')}
 })
 const shade=mask(p,w,h,shadows)
 trees(p,w,h,rgba)
 const row=round(p.z0*f),col=round(p.x0*f)
 // The Parks layer includes the elevated garden and bridges. At river
 // height the surface visible between the concrete piers must stay water.

 // Compressed spans from ten locally fitted deck and stair openings,
 // intersected with panel 5 by the original builder. Raster units are
 // 1.5 times the final WebP resolution. Review them if the grid changes.
 if(p.id===5){
    assert.deepEqual([w,h,row,col],[5088,2928,-2904,-2472],'Refit the coastal cutouts')
    const cuts=[[8034851,7],[8039923,23],[8044996,38],[8050068,54],[8055140,70],[8060227,71],[8065315,71],[8070403,71],
     [8075491,71],[8080579,71],[8085667,71],[8090755,71],[8095843,71],[8100931,72],[8106020,71],[8111108,71],
     [8116196,71],[8121284,71],[8126372,71],[8131460,71],[8136548,71],[8141636,71],[8146724,71],[8151812,71],
     [8156900,71],[8161988,71],[8167076,71],[8172156,72],[8177229,71],[8182301,85],[8187378,96],[8192466,96],
     [8197554,96],[8202642,96],[8207730,96],[8212818,96],[8217906,96],[8222994,96],[8228083,95],[8233171,95],
     [8238259,95],[8243347,95],[8248435,95],[8253523,95],[8258611,96],[8263699,96],[8268787,96],[8273875,96],
     [8278963,96],[8284051,96],[8289139,96],[8294227,96],[8299315,96],[8304404,95],[8309492,95],[8314580,95],
     [8319668,95],[8324756,95],[8329844,95],[8334932,95],[8340020,96],[8345108,96],[8350196,96],[8355284,96],
     [8360372,96],[8365460,96],[8370548,96],[8375636,96],[8380724,96],[8385813,95],[8390901,95],[8395989,95],
     [8401077,95],[8406165,95],[8411253,95],[8416341,95],[8421429,96],[8426517,96],[8431605,96],[8436693,96],
     [8441781,96],[8441910,16],[8446869,96],[8446982,32],[8451957,96],[8452054,48],[8457045,145],[8462133,145],
     [8467222,144],[8472310,144],[8477398,144],[8482486,144],[8487574,128],[8492662,112],[8497750,96],[8502838,96],
     [8507926,96],[8513014,96],[8518102,96],[8523190,96],[8528278,96],[8533366,96],[8538454,96],[8543542,96],
     [8548631,95],[8553719,95],[8558807,95],[8563895,95],[8568983,95],[8574071,95],[8579159,95],[8584247,96],
     [8589335,96],[8594423,96],[8599511,96],[8604599,96],[8609687,96],[8614775,96],[8619863,96],[8624951,96],
     [8630040,95],[8635128,95],[8640216,94],[8645304,78],[8650392,62],[8655480,46],[8660568,30],[8665656,14],
     [11358534,5],[11363622,5],[11414501,6],[11419589,6]]
    for(const [start,count] of cuts)alpha.fill(0,start,start+count)
 }
  for(let j=0,n=0;j<h;j++)for(let i=0;i<w;i++,n++){
  const a=alpha[n],k=n*4
  rgba[k+3]=a
  if(!a)continue
  const q=n>w&&n<w*(h-1)?(shade[n]*5+shade[n-1]+shade[n+1]+shade[n-w]+shade[n+w])/2295:shade[n]/255
  const x=i+col,z=j+row,grain=(rand(x,z)-.5)*11
  const m=1+.033*sin(x*.183+sin(z*.045)*3)*sin(z*.118)+.045*sin(z*.037+x*.011)*cos(x*.051)+.012*cos(z*.55+x*.031)
  const shore=n>w&&n<w*(h-1)&&min(alpha[n+1],alpha[n-1],alpha[n+w],alpha[n-w])<100?.74:1
  rgba[k]=(rgba[k]*m+grain)*(1-.459*q)*shore
  rgba[k+1]=(rgba[k+1]*m+grain)*(1-.39*q)*shore
  rgba[k+2]=(rgba[k+2]*m+grain)*(1-.286*q)*shore+q*2.8
 }
 const data=await sharp(Buffer.from(rgba.buffer,rgba.byteOffset,rgba.byteLength),{raw:{width:w,height:h,channels:4}})
  .resize(p.w,p.h,{kernel:'lanczos3'}).webp({quality:80,alphaQuality:78,effort:4}).toBuffer()

 assert(data.toString('ascii',8,12)==='WEBP'&&data.length>10000)
 panelsOut.set('aerial-'+p.id+'.webp',data)
 console.log('Panel',p.id,data.length,'bytes')
}
 await load()
 for(const p of panels)await generate(p)
 assert.equal(panelsOut.size,8)
 return {files:panelsOut,inputs:{surveys:record,features:fields,world:hash(pack)}}
}

async function command(args){
 const help='Use --list, --fetch=NEW_SURVEY_FOLDER or --input=SURVEYS [--live-rail] (--verify | --output=NEW_FOLDER)'
 if(!args.length||args[0]==='--help'){console.log(help);return}
 if(args.length===1&&args[0]==='--list'){
   console.log(JSON.stringify({feeds:input.list(),reviewed:require('./panelSources.json')},null,2))
   return
 }
 if(args.length===1&&args[0].startsWith('--fetch=')){
   await input.collect(args[0].slice(8))
   return
 }
 let folder,out,verify=false,rail=false
 for(const a of args){
   if(!folder&&a.startsWith('--input=')&&a.length>8)folder=path.resolve(a.slice(8))
   else if(!out&&a.startsWith('--output='))out=input.destination(a.slice(9))
   else if(!verify&&a==='--verify')verify=true
   else if(!rail&&a==='--live-rail')rail=true
   else throw Error(help)
 }
 assert(folder&&verify!==!!out,help)
 const {files,inputs}=await render(folder,rail)
 const ref=require('./panelSources.json')
 const diffs=Object.keys(inputs.surveys).filter(n=>inputs.surveys[n].sha256!==ref.surveys[n]?.sha256)
 if(inputs.world!==ref.world)diffs.push('world.pak')
 if(diffs.length)console.warn('Different inputs',diffs.join(', '))
 if(verify){
   const bad=[]
   for(const [name,b] of files)if(!fs.readFileSync(path.join(reference,name)).equals(b)||hash(b)!==ref.panels[name])bad.push(name)
   if(bad.length)console.error('Rebuilt panels differ',bad.join(', '))
   if(diffs.length||bad.length)throw Error('Review input revisions and the local encoder. No files written.')
   console.log('Verified all eight WebP panels, fourteen surveys and the supplied world. No files written.')
   return
 }
 fs.mkdirSync(input.destination(out))
 for(const [name,b] of files)fs.writeFileSync(path.join(out,name),b,{flag:'wx'})
 const panels=Object.fromEntries([...files].map(([name,b])=>[name,hash(b)]))
 fs.writeFileSync(path.join(out,'panelSources.json'),JSON.stringify({...inputs,panels},null,2)+'\n',{flag:'wx'})
 console.log('Review the eight outputs. Preserve the input receipt separately.')
}
if(require.main===module)command(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={render,command}
