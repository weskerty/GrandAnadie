'use strict'
// Vector input readers for the distant city. Adapted from the original
// Manhattan roads and parks builders. No land-cover raster is used here.
// The optional online refresh requires a new external folder. Imported
// data stays outside both the checkout and the finished game.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')
const assert=require('node:assert/strict')
const hash=s=>require('node:crypto').createHash('sha256').update(s).digest('hex')
function streetLayers(dir){
const layers=Object.freeze({
  roadbed:'i36f-5ih7',sidewalk:'52n9-sdep',median:'ees7-4ufv',
  plaza:'ue2e-9jm2',dotplaza:'k5k6-6jex'
})
const kinds={
  '350000':'roadbed','350010':'intersection','350020':'shoulder','350030':'driveway',
  '380000':'sidewalk','380010':'interior',
  '360000':'median','360010':'painted','360020':'curb','360030':'rail',
  '360040':'fence','360050':'grass','360060':'barrier','360070':'other','360080':'island',
  '600000':'plaza','600010':'plaza','DOT':'dotplaza'
}
const raised=new Set(['360000','360020','360030','360040','360050','360060','360070','360080','380000','380010','600000','600010','DOT'])
const boundaryID='wh2p-dxnf'
const scale=1e8,origin=[-74,40.7],fmt=1
const file=name=>{
  if(!Object.hasOwn(layers,name))throw Error('Unknown pavement layer: '+name)
  return path.join(dir,name+'.json.gz')
}
function decode(name){
  const db=JSON.parse(zlib.gunzipSync(fs.readFileSync(file(name))))
  if(db.format!==fmt||db.id!==layers[name])throw Error('Wrong format for '+name)
  return db
}
function info(name){return decode(name).summary}
function *iterate(name,project=(lon,lat)=>[lon,lat]){
  const {rows}=decode(name)
  for(const [code,label,deltas] of rows){
    const rings=deltas.map(a=>{
      let x=0,y=0
      const points=[]
      for(let i=0;i<a.length;i+=2){
        x+=a[i];y+=a[i+1]
        points.push(project(origin[0]+x/scale,origin[1]+y/scale))
      }
      return points
    })
    yield {code,kind:kinds[code]||name,name:label,raised:raised.has(code),rings}
  }
}
function load(name,project){return Array.from(iterate(name,project))}

async function query(id,where,select,count,offset=0,order=''){
  const q=new URLSearchParams({'$where':where,'$select':select,'$limit':count,'$offset':offset})
  if(order)q.set('$order',order)
  const url='https://data.cityofnewyork.us/resource/'+id+'.json?'+q
  for(let i=0;;i++){
    try{
      const r=await fetch(url,{signal:AbortSignal.timeout(60000)})
      if(!r.ok)throw Error(r.status+' '+(await r.text()).slice(0,260))
      return await r.json()
    }catch(e){
      if(i>=4||/^(400|403|404|414)/.test(e.message))throw e
      await new Promise(done=>setTimeout(done,(i+1)*1300))
    }
  }
}
async function domain(){
  const [b]=await query(boundaryID,"borocode='1'",'the_geom',1)
  const bounds=b.the_geom.coordinates
  if(!bounds.length||bounds.some(p=>p.length!==1))throw Error('Borough boundary topology changed')
  const rings=bounds.map(p=>p[0])
  const isInside=(ring,x,y)=>{
    let hit=false
    for(let i=1;i<ring.length;i++){
      const a=ring[i-1],b=ring[i]
      if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit
    }
    return hit
  }
  const inside=(x,y)=>rings.some(r=>isInside(r,x,y))
  // Conservative stair-step spatial envelope: each latitude strip includes
  // the complete x extent of all boundary segments that intersect it.
  // Minimises transfer and stays under the request URL limit.
  const left=[],right=[]
  const y0=Math.floor(Math.min(...rings.flat().map(q=>q[1]))*1000)-1
  const y1=Math.ceil(Math.max(...rings.flat().map(q=>q[1]))*1000)+1
  for(let i=y0;i<y1;i+=6){
    const lo=i/1000,hi=(i+6)/1000
    let west=Infinity,east=-Infinity
    for(const ring of rings)for(let j=1;j<ring.length;j++){
      const a=ring[j-1],b=ring[j]
      if(Math.min(a[1],b[1])>hi||Math.max(a[1],b[1])<lo)continue
      west=Math.min(west,a[0],b[0]);east=Math.max(east,a[0],b[0])
    }
    if(!Number.isFinite(west))throw Error('Gap in borough envelope')
    const w=(Math.floor(west*1e5)-2)/1e5,e=(Math.ceil(east*1e5)+2)/1e5
    left.push([w,lo],[w,hi]);right.push([e,lo],[e,hi])
  }
  const envelope=[...right,...left.reverse(),right[0]].filter((a,i,arr)=>!i||a[0]!==arr[i-1][0]||a[1]!==arr[i-1][1])
  const wkt="POLYGON (("+envelope.map(q=>q.join(' ')).join(',')+"))"
  // Exact second-stage borough test on full-precision coordinates. Keep
  // touching features intact for bridge continuity, never cut interior holes.
  function intersects(p){
    if(inside(...p[0]))return true
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
    for(let q of p){l=Math.min(l,q[0]);r=Math.max(r,q[0]);b=Math.min(b,q[1]);t=Math.max(t,q[1])}
    const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    for(const ring of rings)for(let i=1;i<ring.length;i++){
      const u=ring[i-1],v=ring[i]
      if(Math.max(u[0],v[0])<l||Math.min(u[0],v[0])>r||Math.max(u[1],v[1])<b||Math.min(u[1],v[1])>t)continue
      if(isInside(p,...u))return true
      for(let j=1;j<p.length;j++){
        const h=p[j-1],k=p[j]
        if(Math.max(u[0],v[0])<Math.min(h[0],k[0])||Math.min(u[0],v[0])>Math.max(h[0],k[0])||
           Math.max(u[1],v[1])<Math.min(h[1],k[1])||Math.min(u[1],v[1])>Math.max(h[1],k[1]))continue
        if(orient(h,k,u)*orient(h,k,v)<=0&&orient(u,v,h)*orient(u,v,k)<=0)return true
      }
    }
    return false
  }
  return {intersects,where:"intersects(the_geom,'"+wkt+"')"}
}
function encode(points,cleanSeam=false){
  const a=[]
  let firstX,firstY,x=0,y=0,area=0
  for(const [lon,lat] of points){
    const X=Math.round((lon-origin[0])*scale),Y=Math.round((lat-origin[1])*scale)
    if(a.length&&X===x&&Y===y)continue
    if(!a.length){firstX=X;firstY=Y}
    area+=(x-firstX)*(Y-firstY)-(X-firstX)*(y-firstY)
    a.push(X-x,Y-y);x=X;y=Y
  }
  if(x===firstX&&y===firstY){x-=a[a.length-2];y-=a[a.length-1];a.length-=2}
  // A nearly coincident opening/closing pair at Pershing Square creates
  // a tiny self-intersection. Collapse sub-5 mm closing edges in DOT only.
  if(cleanSeam&&a.length>=8&&Math.hypot((firstX-x)*84415,(firstY-y)*111063)<.005*scale)a.length-=2
  return a.length>=6&&area!==0?a:null
}
async function fetchLayer(name,borough){
  const id=layers[name],filename=file(name)
  const isDOT=name==='dotplaza',where=isDOT?"borocode='1'":borough.where
  const fields=':id as uid,the_geom,'+(isDOT?'plazaname':'sub_code')
  const [{n}]=await query(id,where,'count(*) as n',1)
  if(!(+n>0))throw Error('No data for '+name)
  console.log(name,'envelope rows',n)
  const rows=[],seen=new Set()
  const summary={id,candidates:+n,features:0,polygons:0,holes:0,vertices:0,degenerate:0,codes:{}}
  const perPage=name==='sidewalk'?450:1000
  for(let offset=0;offset<+n;offset+=perPage){
    const page=await query(id,where,fields,perPage,offset,':id')
    if(page.length!==Math.min(perPage,n-offset))throw Error('Unexpected page size '+name+' '+offset+' '+page.length)
    for(const record of page){
      const {uid,the_geom:g}=record
      if(!uid||seen.has(uid))throw Error('Duplicate or missing ID '+uid)
      seen.add(uid)
      const code=isDOT?'DOT':record.sub_code
      if(!Object.hasOwn(kinds,code))throw Error('Unknown subtype '+code)
      let added=false
      for(const poly of g.type==='Polygon'?[g.coordinates]:g.coordinates){
        if(!isDOT&&!borough.intersects(poly[0]))continue
        const packed=poly.map(ring=>encode(ring,isDOT))
        if(!packed[0]){summary.degenerate++;continue}
        const rings=packed.filter(Boolean)
        summary.degenerate+=packed.length-rings.length
        summary.holes+=rings.length-1
        for(const a of rings)summary.vertices+=a.length/2
        rows.push([code,record.plazaname||'',rings])
        summary.codes[code]=(summary.codes[code]||0)+1
        added=true
      }
      if(added)summary.features++
    }
    if(n>1000)console.log(name,seen.size,'/',n,'kept',rows.length)
  }
  if(!rows.length||seen.size!==+n)throw Error('Incomplete '+name)
  summary.polygons=rows.length
  const g=zlib.gzipSync(JSON.stringify({format:fmt,id,summary,rows}),{level:7})
  fs.mkdirSync(dir,{recursive:true})
  fs.writeFileSync(filename,g,{flag:'wx'})
  console.log(name,g.length,'bytes',summary)
}

return {layers,info,iterate,async collect(){
  const borough=await domain()
  for(const name of Object.keys(layers))await fetchLayer(name,borough)
}}
}
function greenLayers(dir,roads){
const source='y6ja-fw4f'
const layers=Object.freeze({park:source,sport:source,greenstreet:source,water:'pjs3-c3z5',play:'j55h-3upk',turf:'weh8-3ujf',trail:'vjbm-hsyr',path:'52n9-sdep'})
const kinds={
 '490000':'baseball','490010':'baseballHard','490020':'baseballGrass','491000':'court',
 '491010':'basketball','491020':'basketballHalf','491030':'handball','491040':'hockey',
 '491050':'multipurpose','491060':'tennis','491070':'volleyball','492000':'football',
 '493000':'soccer','494000':'golf','495000':'pool','496000':'track','497000':'rink',
 '498000':'park','498500':'greenstreet',
 '260000':'lake','261000':'pond','263000':'stream','264000':'wetland',
 'DCA':'playground','TURF':'turf','DPR':'trail'
}
const identity=(x,y)=>[x,y]
function file(name){
 if(!Object.hasOwn(layers,name))throw Error('Unknown park layer '+name)
 return path.join(dir,name+'.json.gz')
}
function save(dst,bytes){
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dst,bytes,{flag:'wx'})
}
function pack(points,line){
 let x=0,y=0,a=[]
 for(const [lon,lat] of points){
  const X=Math.round((lon+74)*1e8),Y=Math.round((lat-40.7)*1e8)
  if(a.length&&X===x&&Y===y)continue
  a.push(X-x,Y-y);x=X;y=Y
 }
 if(!line&&a[0]===x&&a[1]===y)a.length-=2
 return a
}
function *iterate(name,project=identity){
 if(name==='path'){
   for(const row of roads.iterate('sidewalk',project))if(row.kind==='interior')yield row
   return
 }
 const db=JSON.parse(zlib.gunzipSync(fs.readFileSync(file(name))))
 if(db.version!==1||db.id!==layers[name])throw Error('Wrong layer or format '+name)
 for(const [code,label,parkId,geometry,extras] of db.rows){
   const rings=geometry.map(a=>{
     let x=0,y=0,points=[]
     for(let j=0;j<a.length;j+=2){
       x+=a[j];y+=a[j+1]
       points.push(project(-74+x/1e8,40.7+y/1e8))
     }
     return points
   })
   const row={code,kind:kinds[code],name:label,parkId,raised:false,...extras}
   if(name==='trail')yield {...row,points:rings[0]}
   else yield {...row,rings}
 }
}
function load(name,project){return Array.from(iterate(name,project))}
function info(name){
 if(name!=='path')return JSON.parse(zlib.gunzipSync(fs.readFileSync(file(name)))).summary
 let count=0,holes=0,vertices=0
 for(const {rings} of iterate(name)){count++;holes+=rings.length-1;for(const r of rings)vertices+=r.length}
 return {id:layers[name],count,holes,vertices}
}
const fetchQ=(...params)=>require('./sample.cjs').query(...params)
async function borough(){
 const [b]=await fetchQ('wh2p-dxnf',"borocode='1'",'the_geom',1)
 const bins=new Map()
 for(const [ring] of b.the_geom.coordinates)for(let i=1;i<ring.length;i++){
   const u=ring[i-1],v=ring[i]
   for(let yi=Math.floor(Math.min(u[1],v[1])*1e3);yi<=Math.floor(Math.max(u[1],v[1])*1e3);yi++){
    if(!bins.has(yi))bins.set(yi,[])
    bins.get(yi).push([u,v])
   }
 }
 return function inside(x,y){
   let result=false
   for(const [u,v] of bins.get(Math.floor(y*1e3))||[])if((u[1]>y)!==(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])result=!result
   return result
 }
}
const bounds="intersects(the_geom,'POLYGON ((-74.05 40.678,-73.905 40.678,-73.905 40.885,-74.05 40.885,-74.05 40.678))')"
const filters={
 park:["sub_code='498000' AND (parknum like 'M%' OR (parknum IS NULL AND "+bounds+"))",'the_geom,park_name,sub_code,parknum'],
 sport:["sub_code not in ('498000','498500') AND (parknum like 'M%' OR (parknum IS NULL AND "+bounds+"))",'the_geom,park_name,sub_code,parknum'],
 greenstreet:["sub_code='498500' AND (parknum like 'M%' OR (parknum IS NULL AND "+bounds+"))",'the_geom,park_name,sub_code,parknum'],
 water:["sub_code in ('260000','261000','263000','264000') AND "+bounds,'the_geom,sub_code,name'],
 play:["borough='M'",'shape,gispropnum,publicname'],
 turf:["borough='M' AND featurestatus='Active'",'shape,parentid,description,system_type'],
 trail:["parkid like 'M%'",'shape,parkid,park_name,trail_name,width_ft,surface']
}
async function vector(name,inside){
 const [where,select]=filters[name],id=layers[name]
 const count=Number((await fetchQ(id,where,'count(*) as n',1))[0].n)
 if(!(count>0))throw Error('Empty layer '+name)
 const items=[],seen=new Set()
 for(let offset=0;offset<count;offset+=350){
   const rows=await fetchQ(id,where,select+',:id as uid',350,'&$order=:id&$offset='+offset)
   for(const row of rows){
     if(!row.uid||seen.has(row.uid))throw Error('Duplicate row '+row.uid)
     seen.add(row.uid)
     const g=row.the_geom||row.shape
     if(!g)continue
     const code=row.sub_code||({trail:'DPR',play:'DCA',turf:'TURF'})[name]
     if(!kinds[code])throw Error('Unknown code '+code)
     const label=row.trail_name||row.publicname||row.description||row.park_name||row.name||''
     const parkId=row.parknum||row.parkid||row.parentid||row.gispropnum||''
     const line=name==='trail'
     for(const part of g.type.startsWith('Multi')?g.coordinates:[g.coordinates]){
       const geo=line?[part]:part
       if(!parkId&&!geo[0].some(([x,y])=>inside(x,y)))continue
       const packed=geo.map(r=>pack(r,line))
       if(packed[0].length<(line?4:6))continue
       const attrs={}
       if(line){
         const feet={'Less than 2 feet':1.65,'2 feet to less than 4 feet':3,'4 feet to less than 6 feet':5,'6 feet to less than 8 feet':7,'Over 8 feet':10}[row.width_ft]||5
         Object.assign(attrs,{surface:row.surface||'',width:feet*.3048,park:row.park_name||''})
       }
       if(name==='turf')attrs.use=row.system_type||''
       items.push([code,label.toLowerCase()==='unset'?'':label,parkId,packed.filter(r=>r.length>=(line?4:6)),attrs])
     }
   }
 }
 if(seen.size!==count||!items.length)throw Error('Incomplete layer '+name)
 let summary={id,count:items.length,centralPark:0,holes:0,vertices:0,types:{}}
 for(const [code,,parkId,rings] of items){
   if(parkId==='M010')summary.centralPark++
   summary.holes+=rings.length-1
   for(const r of rings)summary.vertices+=r.length/2
   summary.types[kinds[code]]=(summary.types[kinds[code]]||0)+1
 }
 const buf=zlib.gzipSync(JSON.stringify({version:1,id,summary,rows:items}),{level:7})
 save(file(name),buf)
 console.log(name,buf.length,summary)
}

return {layers,info,iterate,async collect(){
  const inside=await borough()
  for(const name of Object.keys(filters))await vector(name,inside)
}}
}
const railFilter="feat_code not in ('2450','2465') AND intersects(the_geom,'POLYGON((-74.053 40.683,-74.019 40.702,-74.013 40.723,-74.010 40.760,-73.971 40.809,-73.953 40.836,-73.949 40.854,-73.916 40.885,-73.900 40.870,-73.933 40.815,-73.903 40.800,-73.951 40.756,-73.973 40.735,-74.041 40.675,-74.053 40.683))')"
const dataRoot=path.resolve(__dirname,'..')
function destination(arg){
 assert(typeof arg==='string'&&arg.trim(),'Name a new folder outside the source tree')
 const folder=path.resolve(arg)
 assert(!fs.existsSync(folder),'Choose a new folder')
 const rel=path.relative(fs.realpathSync(dataRoot),fs.realpathSync(path.dirname(folder)))
 assert(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Use a new folder outside the source tree')
 return folder
}
function railRows(rows){
 assert(Array.isArray(rows)&&rows.length&&rows.length<6000,'Incomplete rail survey')
 // Socrata may change the row order on repeated calls.
 return rows.map(x=>JSON.stringify(x.the_geom.coordinates)).sort().map(q=>({the_geom:{coordinates:JSON.parse(q)}}))
}
const railway=()=>require('./sample.cjs').query('anc7-97cy',railFilter,'the_geom',6000).then(railRows)
function inputs(folder){
 const roads=streetLayers(path.join(folder,'roads')),parks=greenLayers(path.join(folder,'parks'),roads)
 return {roads,parks}
}
function list(){
 const {roads,parks}=inputs('.')
 const out={'shore.json.gz':'gthc-hcne','rail.json.gz':'anc7-97cy'}
 for(const [key,group] of Object.entries({roads,parks}))
   for(const [name,id] of Object.entries(group.layers))if(name!=='path')out[key+'/'+name+'.json.gz']=id
 return out
}
async function collect(arg){
 const folder=destination(arg)
 fs.mkdirSync(folder)
 const {roads,parks}=inputs(folder)
 const save=(name,x)=>fs.writeFileSync(path.join(folder,name+'.json.gz'),zlib.gzipSync(JSON.stringify(x)),{flag:'wx'})
 const shore=await require('./sample.cjs').query('gthc-hcne',"borocode='1'",'borocode,the_geom',10)
 assert(shore.length===1&&shore[0].the_geom?.coordinates?.length,'Check Manhattan shoreline')
 save('shore',shore)
 save('rail',await railway())
 await roads.collect()
 await parks.collect()
 console.log('Created local surveys. Check their terms and retain them outside the project.')
}
async function open(folder,liveRail=false){
 const {roads,parks}=inputs(folder)
 const read=name=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(folder,name+'.json.gz'))))
 const shore=read('shore').filter(x=>x.borocode==='1')
 assert(shore.length===1,'Review the shoreline edition')
 const rail=liveRail?await railway():railRows(read('rail'))
 const record={}
 for(const [n,id] of Object.entries(list())){
   let lines
   if(n==='rail.json.gz')lines=rail
   else if(n==='shore.json.gz')lines=shore[0].the_geom.coordinates
   else lines=read(n.slice(0,-8)).rows
   assert(Array.isArray(lines)&&lines.length,'Empty '+n)
   record[n]={id,rows:lines.length,sha256:hash(JSON.stringify(lines))}
 }
 return {roads,parks,shore,rail,record}
}
module.exports={list,inputs,open,destination,collect}
