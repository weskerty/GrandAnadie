// Close pedestrian detail. Project only onto confirmed sidewalk and curb
// strips and the Central Park perimeter, sharing the active tile lifetime.
;(()=>{
'use strict'
const {abs,sin,cos,round,max,min,hypot,PI,ceil,floor}=Math
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const seed=(x,z)=>Math.imul(round(x*100),73856093)^Math.imul(round(z*100),19349663)
const near=(x,z,b,pad)=>x>=b[0]-pad&&x<=b[2]+pad&&z>=b[1]-pad&&z<=b[3]+pad
// NYC Parks observations are optional. A tile must still contain the same
// ordered roots (including girth, taxon and health) as the joined survey.
// A damaged or outdated survey leaves existing seeded placements intact.
const tables=new WeakMap()
function digest(rows,moves){
 let h=2166136261
 for(let [x,z,d,s,health] of rows){
  if(moves)for(const [a,b,X,Z] of moves)if(x===X&&z===Z){x=a;z=b;break}
  h=Math.imul(h^round(x*100),16777619)
  h=Math.imul(h^round(z*100),16777619)
  h=Math.imul(h^round(d*1e3),16777619)
  h=Math.imul(h^(s*16+health),16777619)
 }
 return h>>>0
}
function checksum(bytes){
 let h=2166136261
 for(let i=12;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619)
 return h>>>0
}
function decode(input){
 if(!(input instanceof ArrayBuffer)&&!(input instanceof Uint8Array))return null
 const a=input instanceof Uint8Array?input:new Uint8Array(input)
 if(a.byteLength<12)return null
 const v=new DataView(a.buffer,a.byteOffset,a.byteLength),items=new Map()
 if(v.getUint32(0)!==0x4e544331||v.getUint32(8,true)!==checksum(a))return null
 const cells=v.getUint32(4,true)
 let pos=12
 for(let i=0;i<cells;i++){
  if(pos+10>a.length)return null
  const id=v.getInt8(pos)*4096+v.getInt8(pos+1)
  const count=v.getUint16(pos+2,true),length=v.getUint16(pos+4,true),hash=v.getUint32(pos+6,true)
  pos+=10
  if(!length||length>count||pos+length>a.length||items.has(id))return null
  const bytes=a.subarray(pos,pos+length)
  for(const b of bytes)if(b&&((b&7)===0||(b&7)>4))return null
  items.set(id,{count,hash,bytes})
  pos+=length
 }
 return pos===a.length?items:null
}
function reports(input,x,z,trees){
 if(!input||!trees.length||typeof input!=='object')return null
 let tiles=tables.get(input)
 if(tiles===undefined)tables.set(input,tiles=decode(input))
 const q=tiles?.get(floor(x/160)*4096+floor(z/160))
 // Verify the inventory at each trunk's source coordinate, even where
 // a hand-built sidewalk has moved it away from a doorway or railing.
 const moves=x===-160&&z===-480?window.SohoStreet?.westBroadwayTrees:treeMoves(x,z)
 return q&&q.count===trees.length&&q.hash===digest(trees,moves)?q.bytes:null
}
// Cache handcrafted scene exclusions once. Ordinary survey rows have
// occupied footprints and a separate live door index. Their block-sized
// envelopes should not erase all curb details across an entire sidewalk.
const maskCache=new WeakMap(),empty={masks:[],cells:new Map()}
function index(marks){
 if(!marks)return empty
 if(maskCache.has(marks))return maskCache.get(marks)
 const masks=[],cells=new Map()
 function put(box){
   const [x,z,X,Z]=box
   for(let i=floor((x-9)/160);i<=floor((X+9)/160);i++)
   for(let j=floor((z-9)/160);j<=floor((Z+9)/160);j++){
     const id=i*4096+j
     let rows=cells.get(id)
     if(!rows)cells.set(id,rows=[])
     rows.push(box)
   }
 }
 for(const o of marks.places){
   if(o.p.maskTree)masks.push(o.p)
   if(o.p.survey)continue
   // Addresses often share one large streaming envelope. For these
   // ordinary rows, test individual building bounds plus stoop clearance
   // instead of treating every sidewalk within that envelope as occupied.
   // Preserve full exclusions for plazas, authored parks and entrances.
   const row=/^(?:chelseaRows|kipsBay|gramercy|westEnd|eastSide|lenoxHill|yorkville|carnegie|ls|fortGeorge|marbleHill|inwoodNorth|midtownSouth)\d*[A-Z]?$/.test(o.name)&&o.cover.length>1
   for(const q of o.cover)put([...q.box,row?3.4:8])
   const b=o.b,a=.5*abs(cos(b.ry)),r=.5*abs(sin(b.ry))
   const w=a*b.w+r*b.depth,z=a*b.depth+r*b.w
   put([b.x-w,b.z-z,b.x+w,b.z+z,row?null:8])
 }
 const canopy=window.CityCanopyMasks?.(Object.fromEntries(marks.places.map(o=>[o.name,o.p])))
 const entry={masks,cells,canopy}
 maskCache.set(marks,entry)
 return entry
}
function plan(k,marks,c){
 const {x:X,z:Z,data}=c,side=data.g?.find(a=>a[0]===1),d=data.d
 if(!side?.[3]?.length||!d||!data.g.some(a=>a[0]===0))return []
 const {zone,closest}=CityGeo
 const [_,p,,edges]=side,segments=[],occupied=[],sites=[]
 const additions=k.world?.motion?.f?.edgeRows?.(c.detail)
 for(const [x,z,type,rot] of additions||[])if(type==='garden'){
   sites.push({x,z,kind:'urn',a:cos(rot),b:-sin(rot),base:k.height?.(x,z)||0,seed:seed(x,z)})
 }
 const trees=d.t||[],fixture=additions?(d.f||[]).concat(additions):d.f||[],lines=(d.m||[]).filter(q=>q[2]===0)
 const {masks:treeMasks,cells,canopy}=index(marks),care=reports(k.treeCare,X,Z,trees)
 const hidden=canopy?canopy.forTile(X,Z):((x,z)=>treeMasks.some(p=>p.maskTree(x,z))||window.HighLineTrees?.(x,z))
 const avoid=cells.get(floor(X/160)*4096+floor(Z/160))||[]
 const stop=k.busStops?.active?.get(c.detail),taxi=[]
 for(const t of k.world?.motion?.v?.taxiPoles||[])if(abs(t.x-X-80)<83&&abs(t.z-Z-80)<83)taxi.push(t)
 const doors=k.portals?.near?.(X+80,Z+80,121)||[]
 for(const row of data.b||[]){
  const q=row[10]
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(let i=0;i<q.length;i+=2){
    x0=min(x0,q[i]);z0=min(z0,q[i+1]);x1=max(x1,q[i]);z1=max(z1,q[i+1])
  }
  occupied.push([x0*.01,z0*.01,x1*.01,z1*.01,row[7],row[1]*.01,row[0],q])
 }
 const inside=(x,z)=>abs(x-X-80)<75.9&&abs(z-Z-80)<75.9
 const lookup=CityGeometry.surfaceGrid(data.g)
 const terrain=(x,z)=>lookup((x-X)*100,(z-Z)*100)
 const walk=(x,z)=>terrain(x,z)===0&&!k.shared?.cityRamp?.(x,z,0)
 // Inside wide district envelopes a surviving measured trunk can still
 // take a small, flush soil square. All passage masks are kept. No raised
 // guard, rim or loose props are allowed under this fallback.
 function bespoke(x,z,flush=false,trunk=false){
   return zone(x,z,24)||!flush&&avoid.some(b=>trunk?b[4]!=null&&near(x,z,b,b[4]):near(x,z,b,8))||
    k.shared?.vendorAt?.(x,z,1.87)||k.shared?.shedAt?.(x,z,1.67)||
    taxi.some(t=>hypot(x-t.x,z-t.z)<2.08)||
    doors.some(p=>abs(x-p.x)<3.3&&abs(z-p.z)<3.3)||
    stop?.blocks.some(([u,v,C,S,w,d])=>abs((x-u)*C-(z-v)*S)<w+1.65&&abs((x-u)*S+(z-v)*C)<d+1.65)||
    stop?.poles?.some(([u,v])=>abs(u*.01-x)<1.95&&abs(v*.01-z)<1.95)||
    stop?.stops?.some(([u,v])=>abs(u-x)<3.68&&abs(v-z)<3.68)||
    window.ReservoirMask?.(x,z)||window.Landmarks?.riverside?.maskFurniture?.(x,z,'bin')||
    window.Landmarks?.harlemEast?.maskFurniture?.(x,z,'bin')||
    window.Landmarks?.viaduct?.maskFurniture?.(x,z,'bin')
 }
 for(let j=0;j<edges.length;j+=2){
   const i=edges[j]*2,l=edges[j+1]*2,x=X+p[i]*.01,z=Z+p[i+1]*.01
   const u=(p[l]-p[i])*.01,v=(p[l+1]-p[i+1])*.01,L=hypot(u,v)
   if(L<1.84)continue
   segments.push({x,z,a:u/L,b:v/L,L})
 }
 if(!segments.length)return sites
 // Find the real perimeter line closest to a trunk. A sidewalk edge
 // against a building fails the asphalt-side probe below.
 function curb(x,z){
   let best=2.17,t
   for(const s of segments){
    const dx=x-s.x,dz=z-s.z,u=dx*s.a+dz*s.b
    if(u<.19||u>s.L-.19)continue
    const v=-dx*s.b+dz*s.a
    if(abs(v)>=best||abs(v)<.31)continue
    const flip=v<0?-1:1
    t={x:s.x+s.a*u,z:s.z+s.b*u,a:s.a*flip,b:s.b*flip,v:abs(v)}
    best=t.v
   }
   return t
 }
 const along=(s,u,v)=>walk(s.x+s.a*u-s.b*v,s.z+s.b*u+s.a*v)
 const within=(t,x,z,r)=>abs(t[0]-x)<r&&abs(t[1]-z)<r&&hypot(t[0]-x,t[1]-z)<r
 function strips(s,w,d,end){
   for(const u of [-w,0,w]){
     if(terrain(s.x+s.a*u+s.b*.24,s.z+s.b*u-s.a*.24)!==-.145)return false
     if(!along(s,u,.105)||!along(s,u,.22)||!along(s,u,d))return false
     if(end&&!along(s,u,end))return false
   }
   return true
 }
 // Skip rigid ironwork and set-outs over abrupt changes in the grade.
 function even(s,w,d){
   if(!k.height)return true
   const y=(u,v)=>k.height(s.x+s.a*u-s.b*v,s.z+s.b*u+s.a*v),c=y(0,d*.5)
   const a=y(-w,d*.5),b=y(w,d*.5),p=y(0,0),q=y(0,d)
   return abs(a+b-2*c)<.027&&abs(p+q-2*c)<.027&&hypot((a-b)/(w*2),(q-p)/d)<.126
 }
 function clear(s,w,d,margin,tree,route){
   const x=s.x-s.b*(d*.5),z=s.z+s.a*(d*.5),radius=hypot(w,d*.5)
   if(!inside(x,z)||bespoke(x,z,false,!!tree)||k.docks?.blocked(x,z,radius+.32))return false
   if(occupied.some(b=>near(x,z,b,radius+margin)))return false
   for(const [u,v,type] of fixture){
     if(abs(x-u)>7||abs(z-v)>7)continue
     const h=type==='signal'?5:type==='hydrant'?2.35:type==='subway'||type==='shelter'||type==='stand'?2.54:
       type==='bench'||type==='lift'?1.5:type==='rack'?1.03:.57
     if(abs(x-u)<h+2&&abs(z-v)<h+2&&hypot(x-u,z-v)<h+radius+.18)return false
   }
   for(const t of trees)if(t!==tree&&within(t,x,z,tree?radius+1.55:w+1.21))return false
   for(const t of lines)if(within(t,x,z,max(t[4],t[5])*.005+5))return false
   if(route)for(const row of paths){
    for(let i=5;i+3<row.length;i+=2){
      const x0=row[0]+row[i]*.1,z0=row[1]+row[i+1]*.1,x1=row[0]+row[i+2]*.1,z1=row[1]+row[i+3]*.1
      const margin=tree?2.82:2
      if(x<min(x0,x1)-margin||x>max(x0,x1)+margin||z<min(z0,z1)-margin||z>max(z0,z1)+margin)continue
      const [U,V]=closest([x0,z0],[x1,z1],x,z)
      if(abs((U-x)*s.a+(V-z)*s.b)<w+.59&&abs((V-z)*s.a-(U-x)*s.b)<d*.5+.57)return false
    }
   }
   return true
 }
 // The narrow strips are sampled in curb space. Do not span a sharp
 // terrain hinge with a rigid rim, even where both ends are flagstone.
 function level(s,w,front,end){
   if(!k.height)return true
   const y=(u,v)=>k.height(s.x+s.a*u-s.b*v,s.z+s.b*u+s.a*v)
   const v=(front+end)/2,c=y(0,v),a=y(-w,v),b=y(w,v),d=y(0,front),e=y(0,end)
   if(max(abs(a+b-c*2),abs(d+e-c*2))>.012||hypot((b-a)/(2*w),(e-d)/(end-front))>.17)return false
   return max(abs(y(-w,end)+c-a-e),abs(y(w,end)+c-b-e),abs(y(-w,front)+c-a-d),abs(y(w,front)+c-b-d))<.013
 }
 // Guard presence comes from the linked survey when available. Keep
 // design and planting inferred, reusing iron patterns along a frontage.
 function install(s,id,w,front,end,guard,small,flag){
   if(!level(s,w,front,end))return
   const x=s.x-s.b*s.v,z=s.z+s.a*s.v
   let builder=id,office=false,dist=12
   for(const b of occupied){
     const dx=max(0,b[0]-x,x-b[2]),dz=max(0,b[1]-z,z-b[3])
     if(dx>=dist||dz>=dist)continue
     const d=hypot(dx,dz)
     if(d<dist){dist=d;builder=b[6];office=b[4]===5||b[4]===4&&b[5]>36}
   }
   // Park perimeters characteristically use granite block margins, e.g.
   // https://www.centralparknyc.org/restoration/park-perimeter
   const stone=office||terrain(s.x-s.b*(s.v+2.95),s.z+s.a*(s.v+2.95))===-.173
   const pattern=Math.imul(builder,2654435761)>>>9,style=stone?3:pattern%3
   const band=stone?2:pattern%7<3?1:0
   // Signs of care raise the chance of flowers. A blank field is not
   // evidence of bare earth. Retain natural variation within each block.
   const signs=(flag>>3)&3
   const chance=signs?min(94,(guard?55:28)+signs*14):guard?68:office?28:17
   const planting=!k.eco&&!small&&((id>>>10)%100<chance)
   sites.push({...s,kind:'bed',w,front,end,guard,small,seed:id,style,band,planting})
 }
 // A surveyed trunk can sit exactly at the join of two collinear curb
 // segments (e.g. the pin oak at 151 Central Park West, Parks 107699).
 // Never extrapolate the rail layout across a corner. For a flush opening,
 // accept a projected normal at either endpoint if it crosses an actual
 // asphalt/flagstone boundary. Recheck the entire small footprint below.
 function lip(x,z){
   let best=3.46,t
   for(const s of segments){
     const dx=x-s.x,dz=z-s.z,u=dx*s.a+dz*s.b
     if(u<-.054||u>s.L+.054)continue
     const v=-dx*s.b+dz*s.a
     if(abs(v)>=best||abs(v)<.253)continue
     const sign=v<0?-1:1,a=s.a*sign,b=s.b*sign
     const X=s.x+s.a*u,Z=s.z+s.b*u
     if(terrain(X+b*.24,Z-a*.24)!==-.145||!walk(X-b*.204,Z+a*.204))continue
     best=abs(v);t={x:X,z:Z,a,b,v:best}
   }
   return t
 }
 // Large diagonal lots have street trees inside the projected bounding
 // box but well away from any wall. Use the underlying building contour
 // (absolute centimetres), retaining a separate buffer for stoops.
 function touches(b,x,z,r){
   if(!near(x,z,b,r))return false
   const q=b[7]
   x*=100;z*=100
   const limit=r*r*1e4
   let inside=false
   for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){
     const u=q[j],v=q[j+1],a=q[i]-u,d=q[i+1]-v
     if((v>z)!==(q[i+1]>z)&&x<u+a*(z-v)/d)inside=!inside
     const t=min(1,max(0,((x-u)*a+(z-v)*d)/(a*a+d*d||1)))
     if((x-u-a*t)**2+(z-v-d*t)**2<limit)return true
   }
   return inside
 }
 function reduced(tree){
   const [x,z,d]=tree,s=lip(x,z)
   if(!s||bespoke(x,z,true))return
   // Keep a halo on both sides of a tile seam. Adjacent tiles can have
   // another trunk, a protected entrance or a piece of street furniture.
   const gap=80-max(abs(x-X-80),abs(z-Z-80))
   const girth=min(.94,d||.17)
   let w=min(.707,.395+.56*girth,(gap-.51)*.7)
   const need=.233+.263*girth
   for(const t of trees)if(t!==tree&&abs(x-t[0])<2.4&&abs(z-t[1])<2.4)
     w=min(w,(hypot(x-t[0],z-t[1])-.07)*.35)
   for(const [u,v,type] of fixture){
     if(abs(x-u)>4||abs(z-v)>4)continue
     const r=type==='subway'||type==='shelter'?2.52:type==='stand'?2.1:
       type==='lift'?1.85:type==='bench'||type==='hydrant'?1.32:type==='rack'?1.06:.58
     w=min(w,(hypot(u-x,v-z)-r-.13)*.7)
   }
   for(;w>=need;w-=.116){
     const front=max(.158,s.v-w),end=s.v+w,pad=1.42*w+.081
     if(k.docks?.blocked(x,z,pad)||occupied.some(b=>touches(b,x,z,pad+.61)))continue
     if(!level(s,w,front,end))continue
     let clear=true
     for(let i=-2;i<=2&&clear;i++){
       const u=.5*w*i
       for(let j=0;j<=4;j++){
         const v=front+(end-front)*j*.25
         if(!walk(s.x+s.a*u-s.b*v,s.z+s.b*u+s.a*v)){clear=false;break}
       }
     }
     if(!clear)continue
     const perimeter=terrain(s.x-s.b*(s.v+2.95),s.z+s.a*(s.v+2.95))===-.173
     sites.push({...s,kind:'bed',w,front,end,guard:false,small:true,reduced:true,seed:seed(x,z),
       style:perimeter?3:0,band:perimeter?2:0,planting:false})
     return
   }
 }
 // A tree can be standing on a broad sidewalk, or at a broken kerb
 // segment where a full rectangular bed has no valid front. Match the
 // slab axis using the nearest local edge, then fit a completely flush
 // opening around the existing bole. No rails, plants or new obstacles.
 function collar(tree){
   const [x,z,d]=tree
   if(bespoke(x,z,true))return
   const D=max(.036,min(.94,d||.17))
   const need=.055+.236*(.11+.89*(D/.238)**.62)
   const gap=80-max(abs(x-X-80),abs(z-Z-80))
   let extent=min(.607,.402+.462*D,(gap-.37)*.704)
   if(extent<need)return
   for(const t of trees)if(t!==tree&&abs(x-t[0])<2.3&&abs(z-t[1])<2.3){
     extent=min(extent,(hypot(x-t[0],z-t[1])-.994)*.704)
   }
   for(const [u,v,type] of fixture){
     if(abs(x-u)>4||abs(z-v)>4)continue
     const r=type==='subway'||type==='shelter'?2.54:type==='stand'?2.12:
       type==='lift'?1.87:type==='bench'||type==='hydrant'?1.34:type==='rack'?1.12:.62
     extent=min(extent,(hypot(u-x,v-z)-r-.13)*.704)
   }
   if(extent<need)return
   let best=74,T
   for(const q of segments){
     const dx=x-q.x,dz=z-q.z,u=min(q.L,max(0,dx*q.a+dz*q.b))
     const t=(dx-q.a*u)**2+(dz-q.b*u)**2
     if(t<best){T=q;best=t}
   }
   if(!T)return
   // Close to the street, the end of the slot follows the granite
   // line. Preserve room for the bole and extend the free ends into
   // the walk. This avoids tiny square holes straddling a curb stone.
   const v=-(x-T.x)*T.b+(z-T.z)*T.a
   const sign=v<0?-1:1,a=T.a*sign,b=T.b*sign
   const dist=abs(v),s={x,z,v:0,a,b}
   const inset=dist<extent+.14&&dist>.12&&
     abs(best-v*v)<.001&&terrain(x+b*(dist+.24),z-a*(dist+.24))===-.145?
     max(.119,need-.034,dist-.142):extent
   // Nonuniform curb returns need the final check near the smallest
   // opening, even when the regular decrement would skip over it.
   for(let w=extent;;w=max(need,w-.088)){
      const R=w*1.42+.069
      let ok=!k.docks?.blocked(x,z,R)&&!occupied.some(t=>touches(t,x,z,R+.46))
      const front=-min(w,inset)
      if(ok)ok=level(s,w,front,w)
      for(let i=-2;ok&&i<=2;i++)for(let j=-2;j<=2;j++){
        const u=.5*w*i,v=front+(w-front)*.25*(j+2)
        if(!walk(x+a*u-b*v,z+b*u+a*v)){ok=false;break}
      }
      if(ok){
        sites.push({...s,kind:'bed',w,front,end:w,small:true,reduced:true,collar:true,
          guard:false,planting:false,style:0,band:0,seed:seed(x,z)})
        return
      }
      if(w===need)return
   }
 }
 const paths=d.p||[]
 // Sidewalk openings are often longer along the kerb than across the
 // walking lane. Try extending only the two ends of an existing flush
 // cutout. Retain its exact depth and the narrow fallback on busy sites.
 function lengthen(s,tree){
   const [x,z]=tree,h=s.seed>>>0
   if(!s.small||(h>>>8)%6===0)return
   const w=min(1.21,s.w*(1.36+((h>>>4)%33)*.018)+.19*s.caliper)
   const R=hypot(w,max(s.end-s.v,s.v-s.front))
   if(w-s.w<.16||max(abs(x-X-80),abs(z-Z-80))+R>79.47||
     k.docks?.blocked(x,z,R+.15)||!level(s,w,s.front,s.end))return
   for(const t of trees)if(t!==tree&&within(t,x,z,R+1.62))return
   for(const [u,v,type] of fixture){
     const r=type==='subway'||type==='shelter'||type==='stand'?2.57:
       type==='lift'||type==='bench'||type==='hydrant'||type==='rack'?1.86:.83
     if(abs(x-u)<r+R&&abs(z-v)<r+R&&hypot(x-u,z-v)<r+R)return
   }
   if(occupied.some(b=>touches(b,x,z,R+.61)))return
   for(const side of [-1,1]){
     const a=x+s.a*side*w,b=z+s.b*side*w
     if(bespoke(a,b,true))return
   }
   for(let i=-2;i<=2;i++){
     const x=s.x+s.a*.5*i*w,z=s.z+s.b*.5*i*w
     if(terrain(x+s.b*.24,z-s.a*.24)!==-.145)return
     for(let j=0;j<=4;j++){
       const v=s.front+(s.end-s.front)*j*.25
       if(!walk(x-s.b*v,z+s.a*v))return
     }
   }
   s.w=w
 }
 function standard(tree,x,z,diameter,flag){
   const s=curb(x,z)
   if(!s)return
   const r=random(seed(x,z)),q=max(.255,min(.63,.15+diameter*.59))
   const w=.82+r()*.382,front=max(.238,s.v-q-.276),end=s.v+q+.214
   if(!inside(x,z)||s.v<max(.51,front+diameter*.5+.07)||s.v>1.86||!clear(s,w,end,.35,tree,false)||!strips(s,w+.032,end+.032)){
     // At busy corners and constrained widths only add a narrow flush pit.
     // Do not place a raised rim or guard here or touch a curb ramp.
     const w=min(.786,.421+.55*diameter),front=max(.161,s.v-w),end=s.v+w
     const rad=w*1.42+.13
     if(s.v-front<.09||bespoke(x,z,true)||k.docks?.blocked(x,z,rad)||terrain(s.x+s.b*.24,s.z-s.a*.24)!==-.145)return
     if(occupied.some(b=>near(x,z,b,rad*.78)))return
     if(trees.some(t=>t!==tree&&within(t,x,z,rad+1.45)))return
     if(fixture.some(t=>within(t,x,z,rad+(['shelter','stand','subway','bench','lift'].includes(t[2])?2.2:.4))))return
     if(![-w,0,w].every(u=>[front,s.v,end].every(v=>along(s,u,v))))return
     install(s,seed(x,z),w,front,end,false,true,flag)
     return
   }
   const guard=!k.eco&&(flag?(flag&7)>1:r()<.54)&&front+.3<s.v&&even(s,w,end)&&clear(s,w,end,1.45,tree,true)&&strips(s,w,end,end+1.88)&&[-w,0,w].every(u=>along(s,u,end+.94))
   install(s,seed(x,z),w,front,end,guard,false,flag)
 }
 for(let i=0;i<trees.length;i++){
   const tree=trees[i],flag=care?.[i]||0
   const [x,z,diameter]=tree
   if(abs(x-X-80)>79.02||abs(z-Z-80)>79.02||hidden?.(x,z)||!walk(x,z))continue
   const n=sites.length
   if(abs(x-X-80)<=78.1&&abs(z-Z-80)<=78.1)standard(tree,x,z,diameter,flag)
   if(n===sites.length)reduced(tree)
   if(n===sites.length)collar(tree)
   if(n<sites.length){
     sites[n].caliper=diameter||.17
     if(!sites[n].collar)lengthen(sites[n],tree)
     const bed=sites[n]
     bed.flag=flag
     if(flag&32)bed.band=2
     if(flag&64){
       // A positive obstruction report is evidence for an old horizontal
       // grille. Preserve generous room for the entire root flare and cut
       // the front of the grate back where the trunk is close to the curb.
       const D=min(.94,bed.caliper),q=.215*(.11+.89*(D/.238)**.62)+.052
       if(min(bed.w,bed.end-bed.v)>q+.084&&bed.v-bed.front>.101){
         bed.grate=q
         bed.planting=false
         // 45 Rockefeller Plaza, W 51st and the opposite W 50th frontage.
         const axis=z+.065*(x+536)
         if(x> -547&&x< -448&&(abs(axis+4523.85)<.8||abs(axis+4456.25)<.8)){
           bed.brass=true
           bed.w=min(bed.w,(bed.end-bed.v)*1.36)
         }
       }
     }
   }
 }
 // Only occasional ordinary, inhabited blocks receive a collection set.
 // The rest of the walk stays open, with gutter-scale traces at a few edges.
 let sets=0,scraps=0
 for(const line of segments){
   if(line.L<6.72)continue
   const r=random(seed(line.x,line.z)),count=ceil(line.L/19)
   for(let i=0;i<count;i++){
    const u=(i+.24+r()*.52)*line.L/count,x=line.x+line.a*u,z=line.z+line.b*u
    const roll=r()
    if(roll>.45||!inside(x,z))continue
    const flip=terrain(x+line.b*.25,z-line.a*.25)===-.145?1:-1
    const s={x,z,a:line.a*flip,b:line.b*flip,seed:seed(x,z)}
    if(sets<2&&roll<.234&&!k.eco&&occupied.some(b=>b[4]>0&&b[4]<=4&&b[5]<68&&near(x,z,b,16))&&
       even(s,.92,.895)&&clear(s,.956,.895,2.13,null,true)&&strips(s,.973,.9,3.22)&&
       sites.every(t=>t.kind!=='set'||hypot(t.x-x,t.z-z)>59)){
      sites.push({...s,kind:'set'})
      sets++
    }else if(scraps<5&&!k.eco&&roll<.45&&clear(s,.94,.31,.62,null,false)&&strips(s,1.03,.35)&&
       sites.every(t=>hypot(t.x-x,t.z-z)>5)){
      sites.push({...s,kind:'drift'})
      scraps++
    }
   }
 }
 return sites
}
// Central Park perimeter. Use the same 29-degree frame as Grand Army
// Plaza. The wall follows the inner edge of the surveyed sidewalk,
// with its entire depth in the lawn. Keep all named gates, side paths,
// transverses, plazas and purpose-built landmark frontages open.
const borders=[
 // Side, normal coordinate, start, end, outward sign, reserved gaps.
 // On Fifth the first wall meets the separate Grand Army Plaza piers.
 ['east',13.45,-4110,-315.98,1,[[-453,17],[-532,15],[-611,13],[-691,9],[-850,8],[-929,26],[-1096,18],[-1424,10],[-1673,25],[-1939,215],[-2162,13],[-2248,23],[-2572,30],[-3058,14],[-3143,16],[-3542,9],[-3762,175],[-4114,13]]],
 ['west',-820.47,-4100,-185,-1,[[-294,10],[-532,15],[-611,22],[-691,17],[-850,13],[-1096,20],[-1424,9],[-1510,10],[-1833,28],[-2161,13],[-2248,22],[-2575,11],[-2812,9],[-3057,13],[-3146,15],[-3383,12],[-3585,25],[-3867,15]]],
 ['south',-75.8,-753,-79,1,[[-278,70],[-587,39]]],
 ['north',-4183,-776,-48,-1,[[-139.2,9.68],[-283,26],[-559,30],[-646,37]]]
]
const directoryCache=new WeakMap()
function directoryPoints(k){
 const directory=k.directory?.places
 if(!directory)return []
 if(!directoryCache.has(directory)){
   const points=Object.values(directory).filter(q=>q&&!(q[3]>0)&&q[1]> -1610&&q[1]< -465&&q[2]< -5100&&q[2]> -9340)
   directoryCache.set(directory,points)
 }
 return directoryCache.get(directory)
}
function perimeter(k,c,sites){
 const {x:X,z:Z,data}=c
 if(X> -468||X< -1760||Z> -5110||Z< -9500)return []
 const side=data.g?.find(q=>q[0]===1)
 if(!side?.[3]?.length||!data.g.some(q=>q[0]===3))return []
 const out=[],d=data.d||{},p=side[1],edges=side[3]
 const sample=CityGeometry.surfaceGrid(data.g),grade=(x,z)=>sample((x-X)*100,(z-Z)*100)
 // Across a nearly perpendicular tile joint, a sample 87 cm from the
 // wall may leave the survey by a few cm. Use only this tile's final
 // strip there, so an unloaded neighbour cannot leave a half-metre slot.
 const edgeGrade=(x,z)=>{
   const u=x-X,v=z-Z
   if(u<-.093||u>160.093||v<-.093||v>160.093)return -1
   return sample(min(159.998,max(.002,u))*100,min(159.998,max(.002,v))*100)
 }
 const [ox,oz]=CityGeo.project(-73.9736,40.76395)
 const A=CityGeo.theta-29*CityGeo.radians,C=cos(A),S=sin(A)
 const U=(X+80-ox)*C-(Z+80-oz)*S,V=(X+80-ox)*S+(Z+80-oz)*C
 const starts=directoryPoints(k)
 for(const [section,line,minSta,maxSta,sign,gates] of borders){
   const cross=section==='south'||section==='north'
   if(abs((cross?V:U)-line)>89||(cross?U:V)<minSta-87||(cross?U:V)>maxSta+87)continue
   const nx=sign*(cross?S:C),nz=sign*(cross?C:-S)
   for(let i=0;i<edges.length;i+=2){
     const f=2*edges[i],t=2*edges[i+1]
     const dx=(p[t]-p[f])*.01,dz=(p[t+1]-p[f+1])*.01,L=hypot(dx,dz)
     if(L<1.62||abs(dx*nx+dz*nz)>.105*L)continue
     const x=X+p[f]*.01+dx*.5,z=Z+p[f+1]*.01+dz*.5
     if(abs((x-ox)*nx+(z-oz)*nz-sign*line)>2.78)continue
     const station=cross?(x-ox)*C-(z-oz)*S:(x-ox)*S+(z-oz)*C
     if(station+L*.5<minSta||station-L*.5>maxSta)continue
     const orient=(dx*nz-dz*nx)>0?1:-1,a=orient*dx/L,b=orient*dz/L
     const slope=cross?a*C-b*S:a*S+b*C
     const seatSide=!cross,noWall=[],noSeat=[]
     const guard=(x1,z1,r,wide=r)=>{
       const v=(z1-z)*a-(x1-x)*b
       if(v< -r-.654||v>wide+.72)return
       const u=(x1-x)*a+(z1-z)*b
       if(abs(u)>L*.5+wide)return
       if(v<=r+.097&&v>=-r-.654)noWall.push([u-r-.14,u+r+.14])
       if(v<=wide+.725&&v>=-wide+.07)noSeat.push([u-wide-.11,u+wide+.11])
     }
     for(const [u,v,diameter] of d.t||[])guard(u,v,.17+.5*(diameter||.26),.33+.58*(diameter||.26))
     for(const [u,v,type] of d.f||[])guard(u,v,type==='bench'?1.32:type==='signal'?1.18:type==='subway'||type==='shelter'?3.62:.73)
     for(const s of sites){
       if(s.kind==='bed')guard(s.x-s.b*s.v,s.z+s.a*s.v,max(s.w,s.v-s.front,s.end-s.v)+.06)
       if(s.kind==='set')guard(s.x-s.b*.45,s.z+s.a*.45,1.04)
     }
     for(const [,u,v] of starts)guard(u,v,.89,1.22)
     for(const row of d.p||[]){
       for(let j=5;j+3<row.length;j+=2){
         const u=row[0]+row[j]*.1-x,v=row[1]+row[j+1]*.1-z
         const w=row[0]+row[j+2]*.1-x,h=row[1]+row[j+3]*.1-z
         const y1=v*a-u*b,y2=h*a-w*b
         if(min(y1,y2)>2.01||max(y1,y2)< -1.95)continue
         const x1=u*a+v*b,x2=w*a+h*b
         const list=[min(x1,x2)-1.22,max(x1,x2)+1.22]
         noSeat.push(list)
         if(min(y1,y2)<1.37)noWall.push(list)
       }
     }
     const blocked=(list,l,r)=>list.some(q=>q[0]<r&&q[1]>l)
     function open(u,at=grade){
       const D=station+slope*u
       if(D<minSta||D>maxSta)return false
       for(const [gate,r] of gates)if(abs(D-gate)<r)return false
       if(blocked(noWall,u-.23,u+.23))return false
       const x0=x+a*u,z0=z+b*u
       if(window.CityTransverse?.mask?.(x0,z0))return false
       if(at(x0-b*.23,z0+a*.23)!==0||at(x0-b*.76,z0+a*.76)!==0)return false
       const inner=at(x0+b*.225,z0-a*.225)
       return (inner===-.173||inner===-.19)&&at(x0+b*.87,z0-a*.87)===-.173
     }
     function add(l,r,left,right){
       if(r-l<1.64)return
       const m=(l+r)*.5,span=r-l,W=span*.5,x0=x+m*a,z0=z+m*b
       const id=seed(x0,z0)>>>0,rng=random(id),seats=[]
       // Long rows of Chrystie–Forsythe benches. Backless on Fifth,
       // with both forms on CPW. Keep a passage on the street side.
       if(seatSide&&span>5.8){
         const backed=section==='west'&&rng()<.59
         let first=-W+1.31+5*rng()
         while(first+2.24<W-.72){
           const n=min(2+floor(4*rng()),floor((W-.72-first)/2.24))
           let left=null
           for(let j=0;j<=n;j++){
             const u=first+j*2.24
             const ok=j<n&&!blocked(noSeat,m+u,m+u+2.24)&&
              grade(x0+a*u-b*4.39,z0+b*u+a*4.39)===0&&
              grade(x0+a*(u+2.24)-b*4.39,z0+b*(u+2.24)+a*4.39)===0
             if(ok&&left===null)left=u
             if(!ok&&left!==null){seats.push([left,u,backed]);left=null}
           }
           first+=n*2.24+6.3+rng()*12
         }
       }
       // Only the masonry continues to the joint. Keep each bench and
       // its checked pedestrian setback on the original inner interval.
       const shift=(left+right)*.5-m
       if(shift)for(const row of seats){row[0]-=shift;row[1]-=shift}
       out.push({kind:'perimeter',section,x:x0+a*shift,z:z0+b*shift,a,b,w:(right-left)*.5,seats,seed:id})
     }
     const n=ceil(L/.455),step=L/n
     const margin=t=>{
       const X1=x+a*t-X,Z1=z+b*t-Z
       return min(X1,Z1,160-X1,160-Z1)<.01?.009:.084
     }
     // Trim the inside corner by the lateral offset of the stone face.
     // Straight adjoining runs need only the narrow expansion joint.
     const edge=(t,dir)=>{
       if(abs(t-dir*(L*.5-step))<.001&&open(t+dir*step*.1,edgeGrade)&&open(t+dir*step*.9,edgeGrade))t+=dir*step
       const pad=abs(t-dir*L*.5)<.002?min(margin(t),.009+.615*abs(a*nx+b*nz)):margin(t)
       return t-dir*pad
     }
     let start=null
     for(let j=0;j<=n;j++){
       const u=-L*.5+j*step,ok=j<n&&open(u+step*.1)&&open(u+step*.9)
       if(ok&&start===null)start=u
       if(!ok&&start!==null){
         add(start+margin(start),u-margin(u),edge(start,-1),edge(u,1));start=null
       }
     }
   }
 }
 return out
}
// Shared colour/alpha sheet. No external images. The guard
// pickets are cut through on both faces, with solid posts and handrails.
function material(T){
 const mallPlants=window.CityCrownLayout?.malls?.swatches
 const c=document.createElement('canvas');c.width=768;c.height=mallPlants?1132:1012
 const g=c.getContext('2d'),r=random(334613),cells={}
 function cell(key,x,y,w,h,draw){
  cells[key]=[(x+1.5)/768,1-(y+h-1.5)/c.height,(w-3)/768,(h-3)/c.height]
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);draw(w,h);g.restore()
 }
 const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 cell('white',0,0,24,24,()=>fill(0,0,24,24,'#ffffff'))
 // Curl and vein three fallen-leaf silhouettes in spare atlas space.
 for(let j=0;j<3;j++)cell('leaf'+j,1,28+66*j,24,62,(w,h)=>{
   g.translate(w*.5,0)
   const path=(points,fill)=>{
     g.beginPath()
     for(const [x,y] of points)g.lineTo(x,y)
     g.closePath();g.fillStyle=fill;g.fill()
   }
   for(const a of [-1,1]){
     const edge=[[0,3]]
     for(let n=1;n<=13;n++){
       const w=(j===1?8.5:10.8)*sin(n*PI/14)**.76
       edge.push([(.15*j+a*w)*(n%2===0?1:j===2?.59:j===0?.95:.84),3+3.59*n])
     }
     edge.push([0,53])
     path(edge,a===1?'#fff2dc':'#e5c486')
     g.lineWidth=.83;g.strokeStyle='#926537'
     for(let n=0;n<4;n++){
       g.beginPath();g.moveTo(0,18+8*n);g.lineTo(a*(n===0?5:7),11+n*8);g.stroke()
     }
   }
   fill(-.91,4,1.7,55,'#9d7141');fill(.4,8,.82,42,'#ffedd6')
 })
 cell('soil',28,2,360,226,(w,h)=>{
   fill(0,0,w,h,'#867564')
   // Settled grey fines between warmer chips and a few wet clods.
   const m=random(231482)
   for(let i=0;i<516;i++){
     const x=m()*w,y=m()*h
     g.fillStyle=['#241c151b','#64584d34','#dab78030','#393b1821'][i%4]
     g.beginPath();g.ellipse(x,y,2+m()*28,1+m()*11,m()*2,0,PI*2);g.fill()
   }
   for(let i=0;i<4700;i++){
    g.save();g.translate(r()*w,r()*h);g.rotate(r()*6.28)
    const l=r()*8+1,b=1+r()*3
    fill(.6,1,l,b,'#150e0956')
    fill(0,0,l,b,['#221c19a4','#372d2284','#b19273aa','#966c4bb7','#b59f8488'][i%5])
    if(i%4===1)fill(0,0,l*.88,.75,'#f7dfbe85')
    g.restore()
   }
   for(let i=0;i<280;i++){
     const x=m()*w,y=m()*h
     g.fillStyle=['#453b2c','#ccc5ad','#827564','#958e80','#c2ac88'][i%5]
     g.beginPath();g.ellipse(x,y,.85+m()*2.2,.65+m()*1.62,m()*2,0,PI*2);g.fill()
   }
   const shade=g.createRadialGradient(w/2,h/2,19,w/2,h/2,178)
   shade.addColorStop(0,'#180d0586');shade.addColorStop(.42,'#33200f00');shade.addColorStop(1,'#1f191768')
   fill(0,0,w,h,shade)
   g.strokeStyle='#211c1970';g.lineWidth=16;g.strokeRect(0,0,w,h)
   g.strokeStyle='#151310b8';g.lineWidth=7;g.strokeRect(0,0,w,h)
 })
 cell('root',272,323,111,54,(w,h)=>{
   const m=random(185312)
   const roll=g.createLinearGradient(0,0,0,h)
   for(const [t,c] of [[0,'#251e1c'],[.22,'#4c4237'],[.56,'#897c63'],[.77,'#554734'],[1,'#271d16']])roll.addColorStop(t,c)
   fill(0,0,w,h,roll)
   for(let i=0;i<220;i++){
     const x=m()*w-12,y=m()*h
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+8,y+3*m(),x+29*m(),y+3*m())
     g.lineWidth=.55+m()*1.34;g.strokeStyle=i%2?'#f3ebc548':'#1a14116d';g.stroke()
   }
 })
 for(let style=0;style<2;style++)cell('iron'+style,396,4+style*104,364,96,(w,h)=>{
   g.lineWidth=4.4;g.strokeStyle='#949992';g.lineCap='round'
   for(let j=0;j<10;j++){
     const x=4+j*36
     fill(x,0,4.8,h,'#a1a39e')
     fill(x+3.1,0,1.55,h,'#555851')
     if(style){
       // A rolled foot and two rows of linked roundels.
       for(const y of [18.5,77.5])for(const u of [11.5,29.5]){
         g.lineWidth=3.25;g.beginPath();g.arc(x+u,y,8.2,0,Math.PI*2);g.stroke()
         g.strokeStyle='#d0b898';g.lineWidth=1.14
         g.beginPath();g.arc(x+u,y,8.8,3.6,5.6);g.stroke()
         g.strokeStyle='#949992'
       }
       fill(x,26.5,36,4,'#d0c7b0');fill(x,66,36,4,'#757972')
       fill(x+18.5,30,3.2,36,'#9ba4a0')
       fill(x+18.5,30,1.2,36,'#e5d8bd')
     }else{
       g.beginPath();g.moveTo(x+2,h);g.lineTo(x+2,30);g.arc(x+20,30,17.8,Math.PI,Math.PI*2)
       g.lineTo(x+38,h);g.stroke()
       fill(x+18,32,3.7,64,'#999f99')
     }
   }
   fill(0,6,w,4,'#a4aba4');fill(0,h-10,w,4,'#8e9691')
 })
 cell('paper',8,238,116,139,(w,h)=>{
   fill(0,0,w,h,'#e1dac5');fill(13,11,82,9,'#473d38')
   for(let i=0;i<10;i++)fill(11,31+i*8,54+r()*43,3,'#887e73')
   for(let i=0;i<26;i++)fill(13+i*3,116,1+r()*1.5,16,'#3d3b30')
 })
 // Neighbourhood plaques tied to a minority of the guards. Reuse the
 // carton cell's spare width rather than allocating another sign texture.
 cell('tree',272,238,111,78,(w,h)=>{
   fill(0,0,w,h,'#ede8d5');fill(4,4,w-8,h-8,'#1e523e');fill(6,6,w-12,h-12,'#eae7d7')
   g.fillStyle='#174839';g.font='bold 16px Arial';g.textAlign='center'
   g.fillText('PLEASE',w/2,25,91)
   g.fillText('CURB YOUR',w/2,45,89)
   g.fillText('DOG',w/2,64,87)
   for(let x of [11,w-11])fill(x-2,h/2-2,4,4,'#585c54')
 })
 cell('parcel',132,239,134,137,(w,h)=>{
    g.scale(134/249,1);w=249
    fill(0,0,w,h,'#b38b5e')
    fill(111,0,27,h,'#c9a47a');fill(123,0,2,h,'#936e44')
    fill(140,14,72,59,'#ece6d9')
    fill(145,18,22,22,'#483e30')
    for(let i=0;i<18;i++)fill(148+i*3.18,54,.87+r(),13,'#181711')
    for(let i=0;i<4;i++)fill(172,20+i*6,22+r()*11,2,'#433a2c')
    fill(16,62,78,5,'#44332c');fill(14,69,35,6,'#44332c')
    for(let i=0;i<340;i++)fill(r()*w,r()*h,r()*5,2,'#41220c15')
 })
 for(let j=0;j<3;j++)cell('label'+j,393+j*124,219,120,154,(w,h)=>{
   fill(0,0,w,h,['#202427','#185e49','#29567d'][j])
   g.fillStyle='#e7e7dd';g.font='900 51px Arial';g.textAlign='center';g.fillText('NYC',60,59,102)
   fill(9,71,102,2,'#eceadf');g.font='bold 21px Arial'
   g.fillText(['TRASH','PAPER','RECYCLING'][j],60,101,102)
   g.font='bold 12px Arial';g.fillText('SANITATION',60,122)
   for(let i=0;i<20;i++)fill(26+i*3,130,r()*1.25+.41,13,'#ffffff99')
 })
 cell('serial',408,375,220,8,(w,h)=>{
   fill(0,0,w,h,'#b8b8b1')
   for(let i=0;i<103;i++)fill(4+i*2,0,.52+r(),6,'#2c2e2e')
 })
 // Diamond muntins / cast centre bosses on older rows. The modern
 // downtown variant uses a plain bronze shoe and closely spaced uprights.
 for(let style=2;style<4;style++)cell('iron'+style,4,388+(style-2)*104,364,96,(w,h)=>{
   const steel='#a4a9a5'
   g.lineCap='round';g.lineJoin='round'
   for(let i=0;i<10;i++){
     const x=2+i*36
     if(style===2){
       g.strokeStyle=steel;g.lineWidth=4.5
       g.beginPath();g.moveTo(x,48);g.lineTo(x+18,10);g.lineTo(x+36,48);g.lineTo(x+18,86);g.closePath();g.stroke()
       fill(x+16,0,4,h,'#868b87');fill(x-3,0,6,h,steel)
       g.fillStyle='#bdb1a4';g.beginPath();g.arc(x+18,48,6,0,2*PI);g.fill()
     }else{
       for(const dx of [0,18]){
         fill(x+dx,0,5,h,steel);fill(x+dx,0,2,h,'#dbd8ca')
         fill(x+dx+4,0,2,h,'#737673')
       }
       fill(x,h-20,36,18,'#555f5d');fill(x,h-23,36,4,'#c6d1bf')
       fill(x+15,h-13,5,5,'#b2ad98')
     }
   }
   fill(0,5,w,4,'#868c88');fill(0,h-10,w,5,steel)
 })
 // Flush porous unit borders. Keep the weathering in the shared sheet,
 // including eroded arrises and a dark joint where the soil begins.
 for(let j=0;j<2;j++)cell('band'+(j+1),4,594+j*32,366,28,(w,h)=>{
   fill(0,0,w,h,'#413d38')
   for(let i=0;i<10;i++){
     const x=i*36+2
     fill(x,1,34,h-3,(j?['#8d8c83','#827d74','#918d83','#77756e']:['#875343','#916449','#985f47','#774336'])[floor(r()*4)])
     fill(x,1,34,2,'#f1e4cc65');fill(x,2,2,h-5,'#f4ebcc39')
     fill(x+31,2,3,h-3,'#30252170');fill(x,21,34,6,'#1c181849')
     for(let k=0;k<53;k++)fill(x+r()*32,r()*24,1+r()*3,r()*2.4,k%2?'#2217124f':'#efe2c13a')
   }
 })
 // Individually veined hosta rosettes and late-summer blooms within
 // tended pits. A few crossed sprays per clump, no extra blend pass.
 for(let j=0;j<4;j++)cell('clump'+j,376+(j%2)*192,388+(j>>1)*134,186,128,(w,h)=>{
   const pastel=j===0?'#abc277':j===1?'#c5c680':'#a0be89'
   for(let i=0;i<21;i++){
     const side=i%2?1:-1,reach=(.21+.77*r())*side,px=w*.5+reach*85,py=14+74*abs(reach)+r()*25-12
     const x=w*.5+reach*21,y=h,dx=(px-x),dy=(py-y),len=hypot(dx,dy)
     const a=Math.atan2(dy,dx)+PI*.5,W=j===1?4+r()*4:9+r()*7
     g.save();g.translate(x,y);g.rotate(a)
     const tone=g.createLinearGradient(0,0,0,-len)
     tone.addColorStop(0,'#263620');tone.addColorStop(.65,i%3?'#58753d':'#76884a');tone.addColorStop(1,pastel)
     g.fillStyle=tone;g.strokeStyle=i%3?pastel:'#6a8747';g.lineWidth=1.6
     g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-W,-len*.32,-W,-len*.78,0,-len);g.bezierCurveTo(W,-len*.67,W*.68,-len*.29,0,0);g.fill();g.stroke()
     g.strokeStyle='#17261578';g.beginPath();g.moveTo(0,0);g.lineTo(0,-len*.97);g.stroke()
     g.restore()
   }
   if(j>=2)for(let i=0;i<8;i++){
     const x=42+r()*103,y=19+r()*65
     g.lineWidth=2;g.strokeStyle='#6b823e';g.beginPath();g.moveTo(x,y);g.lineTo((x+93)*.5,h);g.stroke()
     for(let p=0;p<6;p++){
       g.fillStyle=p===5?'#d7a236':j===3?'#ede4cc':i%2?'#cc5861':'#e18984'
       g.beginPath();g.arc(x+(p<5?cos(1.257*p)*5:0),y+(p<5?sin(1.257*p)*5:0),p<5?5:3.3,0,PI*2);g.fill()
     }
   }
 })
 // Top layer for the small garden beds. A broken edge lets the under-
 // planting show through. Independent random stream keeps the curb atlas
 // stable when seasonal variants change.
 for(let j=0;j<2;j++)cell('nurse'+j,516+125*j,664,121,130,(w,h)=>{
   const m=random(7949+j)
   g.translate(w/2,h/2)
   function leaf(x,y,A,L,W,c){
     g.save();g.translate(x,y);g.rotate(A)
     const grad=g.createLinearGradient(-W,0,W,0)
     grad.addColorStop(0,'#304525')
     grad.addColorStop(.45,c);grad.addColorStop(.54,'#95aa6a')
     grad.addColorStop(.63,'#627c42');grad.addColorStop(1,c)
     g.fillStyle=grad;g.beginPath();g.moveTo(0,0)
     g.bezierCurveTo(-W*1.22,-L*.26,-W,-L*.82,0,-L)
     g.bezierCurveTo(W,-L*.78,W*1.24,-L*.19,0,0);g.fill()
     g.strokeStyle='#b7c17c';g.lineWidth=.73
     g.beginPath();g.moveTo(0,0);g.lineTo(0,-L);g.stroke()
     g.restore()
   }
   for(let i=0;i<29;i++){
     const a=2.39996*i,L=33+m()*23-i*.54
     leaf((m()-.5)*10,(m()-.5)*9,a,L,(.20+m()*.12)*L,['#9db063','#749745','#5a7d39','#91ad70'][i%4])
   }
   for(let i=0;i<12;i++){
     const a=i*2.39996,d=8+m()*33,x=d*cos(a),y=d*sin(a),r=4.5+m()*4
     const col=(j?['#f6c353','#f6f3d7','#c7b3dc','#d7b748']:['#eaa8b5','#b8456b','#f59794','#dc6270'])[i%4]
     g.fillStyle='#2420188f';g.beginPath();g.arc(x+2,y+3,r,0,2*PI);g.fill()
     for(let n=0;n<6;n++){
       const b=2*PI*n/6+a
       g.fillStyle=col;g.beginPath()
       g.ellipse(x+r*.55*cos(b),y+r*.55*sin(b),r*.6,r*.42,b,0,2*PI);g.fill()
       g.strokeStyle='#fff6d776';g.lineWidth=.85;g.stroke()
     }
     g.beginPath();g.arc(x,y,r*.36,0,2*PI);g.fillStyle='#9d5526';g.fill()
     g.beginPath();g.arc(x-1,y-1,r*.22,0,2*PI);g.fillStyle='#ffd86e';g.fill()
   }
 })
 // One quarter mirrored around the surveyed stem. The brass treatment
 // follows the stepped silhouettes and diagonal joints at Rockefeller
 // Center. Recesses are shaded in the casting, the collar is geometry.
 for(let j=0;j<2;j++)cell(j?'brass':'grid',4+256*j,664,250,130,(w,h)=>{
   const noise=random(15409+j)
   g.scale(w/200,h/200)
   function stroke(x,z,X,Z,color,d){
     g.strokeStyle=color;g.lineWidth=d
     g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke()
   }
   fill(0,0,200,200,j?'#d9b566':'#6f6a61')
   if(j){
     for(let i=-210;i<=210;i+=16){
       stroke(i,0,i+215,215,'#ffefb9',5.8)
       stroke(i-2,0,i+213,215,'#504334',3.35)
       stroke(i-3,0,i+212,215,'#332b26',1.3)
     }
     for(const d of [164,194]){
       stroke(0,d,d,0,'#ffe3a0',5)
       stroke(0,d+2,d+2,0,'#8d622f',3.4)
       stroke(0,d+4,d+4,0,'#3e3028',1.45)
     }
     fill(0,0,2.8,200,'#59492f')
     fill(2.8,0,2.3,200,'#f7d595')
     // A gilded skyline on the long split between the two castings.
     for(const [a,b,r] of [[0,92,34],[92,126,25],[126,156,17]]){
       const f=g.createLinearGradient(0,0,0,r)
       for(const [t,c] of [[0,'#edc990'],[.42,'#fff0b2'],[.77,'#ecc377'],[.9,'#e5b35e'],[1,'#955e31']])f.addColorStop(t,c)
       fill(a,0,b-a,r+3,'#694a2e')
       fill(a+1,0,b-a-2,r,f)
       fill(a+1,0,1.5,r,'#ffec98')
       g.beginPath();g.arc(b-7,r-.34*r,2.4,0,2*PI)
       g.fillStyle='#5f513b';g.fill()
       fill(b-7,r-.34*r,1.85,1.66,'#f5de9e')
     }
     for(const [z,l] of [[0,197],[4,151],[8,121]]){
       fill(0,z,l,2.6,'#755732');fill(0,z+2.6,l,1.3,'#fff3aa')
     }
   }else{
     // Radiused drains, a split seam and recessed bolts. Bake the fine
     // voids rather than alpha-testing subpixel slots along the sidewalk.
     for(let i=0;i<15;i++)for(let j=0;j<3;j++){
       const x=9+i*12.5,z=7+j*63
       g.lineCap='round'
       stroke(x,z+2,x,z+52,'#3f3b37',7.8)
       stroke(x+1,z+2,x+1,z+51,'#aba193',7.2)
       stroke(x,z+2,x,z+50,'#1d1c1a',5.3)
       stroke(x-2,z+2,x-2,z+49,'#171917',1.65)
     }
     for(const x of [0,193]){
       fill(x,0,5,200,'#474036');fill(x+4,0,2.8,200,'#a9a295')
     }
     for(const z of [0,193]){
       fill(0,z,200,6,'#403e39');fill(0,z+4,200,2.1,'#b4a591')
     }
     for(const x of [102,180])for(const z of [13,181]){
       g.beginPath();g.arc(x,z,7,0,2*PI);g.fillStyle='#48443d';g.fill()
       g.beginPath();g.arc(x+.8,z-1,4.3,0,2*PI);g.fillStyle='#afa58f';g.fill()
       stroke(x-2,z+1,x+2,z-2,'#1b1e1c',1.4)
     }
   }
   for(let i=0;i<1350;i++)fill(noise()*200,noise()*200,noise()*2.8,noise()*4.1,i%2?'#47352247':'#e5deca3f')
 })
 // Cut schist, coping, green-painted timber and a dedication plate in
 // one extended atlas strip. These surfaces stay in the curb material.
 const weather=random(12454599)
 const pores=(w,h,n)=>{
   for(let i=0;i<n;i++)fill(weather()*w,weather()*h,.45+2.6*weather(),.41+1.7*weather(),
     ['#18151151','#faf3dc39','#99938955','#3f4a292d','#cfb4825a'][i%5])
 }
 cell('schist',4,802,504,204,(w,h)=>{
   fill(0,0,w,h,'#393934')
   for(let j=0;j<5;j++){
     const y=1+j*40.4
     for(let x=j%2?-39:0;x<w;){
       const L=min(w-x,61+92*weather())
       const roll=g.createLinearGradient(x,y,x+12,y+41)
       const base=['#837f77','#837d73','#928c80','#787875','#877f71','#756f66','#777674'][floor(weather()*7)]
       for(const [t,c] of [[0,'#4d493e'],[.058,'#b3b0a3'],[.108,base],[.93,base],[1,'#4f4b45']])roll.addColorStop(t,c)
       fill(x+1,y,L-2,39.2,roll)
       fill(x+1,y+1,1.22,36.2,'#eae3cc7c')
       fill(x+L-3.14,y+1,2.04,38,'#1d1c1576')
       g.save();g.beginPath();g.rect(x+1,y,L-2,39.2);g.clip()
       for(let i=0;i<32;i++){
         const X=x+L*weather(),Y=y+40*weather(),a=1+weather()*12
         g.fillStyle=i%3?'#e4daba22':'#16191b37'
         g.beginPath();g.ellipse(X,Y,a,1+weather()*3.7,-.35+.49*weather(),0,PI*2);g.fill()
       }
       for(let i=0;i<24;i++){
         const X=x+L*weather(),Y=y+40*weather(),A=3+weather()*16
         g.beginPath();g.moveTo(X,Y);g.lineTo(X+A*.59,Y+.47);g.lineTo(X+A,Y-1.6)
         g.lineWidth=.43+weather()*.88;g.strokeStyle=i%3?'#ebe3cd35':'#181a1644';g.stroke()
       }
       g.restore()
       for(let i=0;i<15;i++)fill(x+weather()*L,y+weather()*4-1,1.15+5*weather(),1+2.3*weather(),i%2?'#2c2c2875':'#e9e5cb62')
       x+=L
     }
   }
   for(let i=0;i<34;i++){
     const x=weather()*w,l=18+weather()*112,F=g.createLinearGradient(0,0,0,l)
     F.addColorStop(0,'#231c1043');F.addColorStop(1,'#231b1200')
     fill(x,0,1.6+weather()*9,l,F)
   }
   pores(w,h,4050)
   const runoff=g.createLinearGradient(0,0,0,h)
   for(const [t,c] of [[0,'#1c1812a8'],[.1,'#29222416'],[.44,'#282a2102'],[.68,'#222b1d28'],[.81,'#1616119d'],[1,'#171914c4']])runoff.addColorStop(t,c)
   fill(0,0,w,h,runoff)
 })
 cell('coping',516,802,248,116,(w,h)=>{
   fill(0,0,w,h,'#a5a195')
   for(let i=0;i<270;i++){
     const x=weather()*w,y=weather()*h
     g.fillStyle=i%3?'#e7dbcb21':'#332c2125'
     g.beginPath();g.ellipse(x,y,1+weather()*17,.5+weather()*6,weather(),0,PI*2);g.fill()
   }
   pores(w,h,2030)
   for(const x of [0,w-3]){
     fill(x,0,3,h,'#2d2a269b');fill(x?x-2:3,0,1.64,h,'#e9ddbb74')
   }
   fill(0,0,w,3,'#3f35296a');fill(0,h-4,w,2,'#d9d2c5ab')
 })
 cell('timber',516,925,248,38,(w,h)=>{
   fill(0,0,w,h,'#e8e4d7')
   for(let i=0;i<186;i++){
     const x=weather()*310-60,y=weather()*h
     fill(x,y,4+weather()*104,.38+weather(),i%3?'#ffffff96':'#1c180e52')
   }
   for(const x of [10,w-10]){
     g.beginPath();g.arc(x,19,2.7,0,PI*2);g.fillStyle='#2c352f';g.fill()
     fill(x-2,17,3,2,'#e4c998')
   }
   fill(0,0,w,2.8,'#fffefa');fill(0,h-4,w,3.8,'#252a2c77')
 })
 cell('plate',516,970,248,36,(w,h)=>{
   fill(0,0,w,h,'#544f44');fill(2,2,w-4,h-4,'#c8ba95')
   for(let j=0;j<3;j++)for(let i=0;i<18-j*2;i++)
     fill(39+9*(i+j),7+j*8,3+weather()*4,4,'#655e4a')
   for(const x of [10,w-15])fill(x,15,5,5,'#37362b')
 })
 mallPlants?.(g,cell)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 // A second, tiny, feathered contact mask avoids a rectangular guard shadow
 // when the natural directional light is occluded by nearby buildings.
 const a=document.createElement('canvas');a.width=a.height=64
 const b=a.getContext('2d'),g0=b.createRadialGradient(32,32,4,32,32,32)
 g0.addColorStop(0,'#000000c4');g0.addColorStop(.48,'#0000009c');g0.addColorStop(.7,'#0000004e');g0.addColorStop(1,'#00000000')
 b.fillStyle=g0;b.fillRect(0,0,64,64)
 const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(a),transparent:true,depthWrite:false})
 const depth=new T.MeshDepthMaterial({map,depthPacking:T.RGBADepthPacking,alphaTest:.46,side:T.DoubleSide})
 return {cells,contact,depth,palette:new Map(),mat:new T.MeshStandardMaterial({map,vertexColors:true,roughness:.67,metalness:.06,side:T.DoubleSide,alphaTest:.46})}
}
// Same indexed, area-weighted normals as computeVertexNormals, for
// tightly packed Float32 positions. Keep the rounding on each face.
function normals(p,indices){
 const n=new Float32Array(p.length)
 for(let i=0;i<indices.length;i+=3){
   const a=3*indices[i],b=3*indices[i+1],c=3*indices[i+2]
   const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
   const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2]
   const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u
   n[a]+=X;n[a+1]+=Y;n[a+2]+=Z
   n[b]+=X;n[b+1]+=Y;n[b+2]+=Z
   n[c]+=X;n[c+1]+=Y;n[c+2]+=Z
 }
 for(let i=0;i<n.length;i+=3){
   const x=n[i],y=n[i+1],z=n[i+2],s=1/(Math.sqrt(x*x+y*y+z*z)||1)
   n[i]=s*x;n[i+1]=s*y;n[i+2]=s*z
 }
 return n
}
// A single reusable staging area for the curb batches. Every retained
// geometry owns a copy sized to its actual vertices.
let work
function reserve(size){
 return {xyz:new Float32Array(3*size),uv:new Float32Array(2*size),colors:new Uint8Array(3*size)}
}
function build(T,k,sites,atlas,capacity=4096){
 const {mat,cells,palette=new Map()}=atlas,index=[]
 let {xyz,uv,colors}=work&&work.xyz.length>=3*capacity?work:reserve(capacity),vertexCount=0
 work=null
 const height=k.height||(()=>0)
 let s,r
 const ao=[],au=[],ai=[]
 function shadow(x,z,w,d,y=.015){
   const i=ao.length/3
   for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]]){
     const xx=x+w*(u-.5),zz=z+d*(v-.5),X=s.x+s.a*xx-s.b*zz,Z=s.z+s.b*xx+s.a*zz
     ao.push(X,height(X,Z)+y,Z);au.push(u,v)
   }
   ai.push(i,i+1,i+2,i,i+2,i+3)
 }
 function point(p,color,u,v){
   const x=s.x+s.a*p[0]-s.b*p[2],z=s.z+s.b*p[0]+s.a*p[2]
   const y=p[1]+(s.base??height(x,z))
   const j=3*vertexCount,h=2*vertexCount
   if(j===xyz.length){
     const next=reserve(vertexCount*2)
     next.xyz.set(xyz);next.uv.set(uv);next.colors.set(colors)
     xyz=next.xyz;uv=next.uv;colors=next.colors
   }
   xyz[j]=x;xyz[j+1]=y;xyz[j+2]=z
   uv[h]=u;uv[h+1]=v;vertexCount++
   let q=palette.get(color)
   if(!q){
    const c=new T.Color(color)
    q=[round(c.r*255),round(c.g*255),round(c.b*255)];palette.set(color,q)
   }
   colors[j]=q[0];colors[j+1]=q[1];colors[j+2]=q[2]
 }
 function face(a,b,c,d,col,id='white',fu=0,tu=1,fv=0,tv=1,flip=false){
   const i=vertexCount,[x,y,w,h]=cells[id]||cells.white
   point(a,col,x+w*fu,y+h*fv);point(b,col,x+w*tu,y+h*fv)
   point(c,col,x+w*tu,y+h*tv);point(d,col,x+w*fu,y+h*tv)
   if(flip)index.push(i,i+1,i+3,i+1,i+2,i+3)
   else index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function top(x,y,z,w,d,col,id='white'){
   const u=w*.5,v=d*.5
   face([x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],col,id)
 }
 // Open base. Lower edges meet actual grade independently.
 function body(x,z,w,d,h,H,color,W=w,D=d,cap=true,id='white'){
   const row=(u,v,y)=>[[x-u,y,z-v],[x+u,y,z-v],[x+u,y,z+v],[x-u,y,z+v]]
   const a=row(w*.5,d*.5,h),b=row(W*.5,D*.5,H)
   for(let i=0;i<4;i++){const j=(i+1)%4;face(a[j],a[i],b[i],b[j],color,id)}
   if(cap)face(b[3],b[2],b[1],b[0],color,id)
 }
 function leaf(x,z,y=.013){
   const t=6.28*r(),a=sin(t),b=cos(t),w=.024+r()*.029,d=w*(1.68+r()*.73)
   const color=[0xb49248,0x8d793c,0x846742,0x927c47,0xa18352,0xa7793c,0xb69249][floor(r()*7)]
   const v=(u,t,h)=>[x+a*u-b*t,y+h,z+b*u+a*t]
   face(v(-w*.62,-.62*d,.003),v(w*.59,-.62*d,.002),v(w*.62,d,.011),v(-w*.62,d,.004),color,'leaf'+((floor(t*11))%3))
 }
 // Fit around the measured root. The opening stays level with the dark
 // soil beneath, with a shallow metal return and a visible joint. Only
 // the far edge of street-side plates may need clipping against the curb.
 function plate(){
   const {w,v,front,end,brass,grate:q}=s
   const [u,t,du,dt]=cells[brass?'brass':'grid']||cells.white
   const r=brass?min(q,min(w,end-v)*.47):q,d=end-v
   const bronze=brass?0xffedbc:0xbab4a9,lip=brass?0xc1984d:0x4d4c45
   const edge=brass?0x705433:0x36322d
   const y=.021,h=.033,lo=.007
   const back=v+r,beg=max(front,v-r)
   top(0,.01,(back+beg)*.5,r*2,back-beg,0xada397,'soil')
   if(!k.eco)shadow(0,v,min(2*r,.65),min(2*r,.65),.014)
   // Render each quadrant as two trapezoids. Mirrored UVs give a pair
   // of continuous stepped towers at the plaza. Clip in curb space.
   for(const sx of [-1,1])for(const sz of [-1,1]){
     const Z=sz<0?min(brass?d:v-front,v-front):d
     const D=sz>0||brass?d:max(v-front,r+.11)
     const X=sx*w
     function quad(a,b,c,e){
       const list=[a,b,c,e],clip=[]
       let p=e
       for(const q of list){
         if((p[1]>Z)!==(q[1]>Z))clip.push([p[0]+(q[0]-p[0])*(Z-p[1])/(q[1]-p[1]),Z])
         if(q[1]<=Z)clip.push(q)
         p=q
       }
       if(clip.length<3)return
       const i=vertexCount
       for(const [x,z] of clip)point([x*sx,y,v+z*sz],bronze,u+du*x/w,t+dt*(1-z/D))
       for(let n=2;n<clip.length;n++)
        if(sx*sz<0)index.push(i,i+n-1,i+n)
        else index.push(i,i+n,i+n-1)
     }
     const middle=brass?[w*.5,D*.5]:[w,D]
     quad([r,0],[w,0],middle,[r,r])
     quad([r,r],middle,[0,D],[0,r])
     if(brass){
       const xm=X*(1-Z/D)
       face([X,lo,v],[xm,lo,v+sz*Z],[xm,y,v+sz*Z],[X,y,v],edge)
       if(Z<D)face([xm,lo,front],[0,lo,front],[0,y,front],[xm,y,front],edge)
     }else{
       face([X,lo,v],[X,lo,v+sz*Z],[X,y,v+sz*Z],[X,y,v],edge)
       face([X,lo,v+sz*Z],[0,lo,v+sz*Z],[0,y,v+sz*Z],[X,y,v+sz*Z],edge)
     }
   }
   const rail=.023
   for(const sign of [-1,1]){
     const X=sign*r,U=sign*(r-rail),z=v+sign*r
     face([X,y,back],[X,y,beg],[U,h,beg],[U,h,back],lip)
     face([U,h,back],[U,h,beg],[U,lo,beg],[U,lo,back],edge)
     if(z>=front){
       const a=z-sign*rail
       face([rail-r,h,a],[r-rail,h,a],[r-rail,y,z],[rail-r,y,z],lip)
       face([rail-r,h,a],[r-rail,h,a],[r-rail,lo,a],[rail-r,lo,a],edge)
     }
   }
 }
 function mulch(){
   const {w,front,end,small,style,band,seed:id}=s,L=end-front,z=front+L/2
   // Crown around the surveyed root, above the small radial disc from
   // trees.js. Grade each point separately. Leave a shallow channel at
   // the outside so soil and the flush borders never share a surface.
   const earth=[0xd7c7b8,0xc1b9ac,0xf9e5cb,0xd9d7db,0xe9dfc2,0xf6dfc7][(id>>>9)%6]
   const v=max(front+.11,min(end-.11,s.v)),mid=(end-v)/L
   const H=.042,lo=.0085
   for(let i=0;i<2;i++)for(let j=0;j<2;j++){
     const u0=w*(i-1),u1=w*i,v0=j?v:front,v1=j?end:v
     face([u0,i&&!j?H:lo,v1],[u1,!i&&!j?H:lo,v1],[u1,!i&&j?H:lo,v0],[u0,i&&j?H:lo,v0],
       earth,'soil',id&4?1-i*.5:i*.5,id&4?.5-i*.5:(i+1)*.5,j?0:mid,j?mid:1,i===j)
   }
   // Flush, ungrated borders. Keep the curb end open on asymmetrical
   // beds, where a surveyed trunk can sit very close to the granite.
   const confirmedStone=(s.flag&32)&&s.v-front>.24&&w>.48
   const edge=s.collar?0:small?(confirmedStone?2:s.v-front>.27&&w>.606&&(style===3||(id>>>16)%4===0)?band||((id>>>4)%3===0?1:2):0):band
   if(s.collar){
     // A narrow black joint separates the soil from the sawn edge.
     // The corner return and leaf litter share the existing curb atlas.
     const lip=.017+.008*((id>>>6)&1),tone=confirmedStone?0x796f62:0x423a31
     for(const q of [-1,1]){
       top(q*(w-.5*lip),.018,z,lip,L-lip*2,tone)
       top(0,.018,z+q*(.5*L-.5*lip),2*w,lip,tone)
     }
   }else if(!small||edge){
     const trim=edge?'band'+edge:'white',rim=edge?0xffffff:style===3?0x514c44:0x454744
     const b=edge?(small&&w<.605?.067:.091):.031,y=.019
     for(const side of [-1,1]){
       const x0=side*w,x1=x0-side*b
       face([x0,y,end-b],[x0,y,front+b],[x1,y,front+b],[x1,y,end-b],rim,trim,0,.5)
       const z0=z+side*L*.5,z1=z0-side*b
       face([-w,y,z0],[w,y,z0],[w,y,z1],[-w,y,z1],rim,trim,0,small?.6:1)
       // Return the cut edge into the concrete on slopes and low views.
       face([x0,-.004,end],[x0,-.004,front],[x0,y,front],[x0,y,end],0x403d36)
       face([-w,-.004,z0],[w,-.004,z0],[w,y,z0],[-w,y,z0],0x383630)
     }
   }
   const D=min(.94,s.caliper||.17)
   const flare=.18*(.11+.89*(D/.238)**.62)
   if(!k.eco)shadow(0,s.v,min(1.32,w*1.8,.47+2.42*flare),min(.51+1.6*flare,1.9*min(s.v-front,end-s.v)),.044)
   // Sidewalk tree collars are truncated at the kerb in trees.js.
   // Expose just the shallow run of older woody roots in the available
   // soil. Each rib leaves the buried shaft and dives back under mulch,
   // with dark flanks, worn crests and a slight kink between the two.
   const margin=edge?.107:.043,rand=random(id^79791)
   if(D>.105&&w>flare+.134){
     const count=k.eco?2:D>.296?4:D>.169?3:2
     const first=rand()*1.1-.55
     const [u,t,du,dt]=cells.root||cells.white
     for(let j=0;j<count;j++){
       const a=first+j*(PI*2/count)+.41*(rand()-.5)
       const A=cos(a),B=sin(a)
       const room=min((w-margin)/max(.001,abs(A)),((B>0?end-s.v:s.v-front)-margin)/max(.001,abs(B)))
       const reach=min(room,.21+flare*(1.33+1.54*rand()))
       if(reach<1.22*flare+.05)continue
       const bend=(rand()-.5)*.143,radius=min(.128,.037+.282*flare)*(.75+.42*rand())
       const lift=min(.158,.031+flare*.378)*(.81+.34*rand())
       let prev=-1
       for(let section=0;section<4;section++){
         const f=section===0?0:section===1?.354:section===2?.67:1
         const r=flare*.36*(1-f)+reach*f
         const ridge=section===0?lift:section===1?.46*lift:section===2?.171*lift:-.004
         const i=vertexCount
         const span=section===3?0:1
         for(let side=-span;side<=span;side++){
           const o=(section===1?bend:section===2?bend*.36:0)+side*radius*(1-f*.788)
           const x=max(margin-w,min(w-margin,A*r-B*o))
           const Z=max(front+margin,min(end-margin,s.v+B*r+A*o))
           const y=H-(H-lo)*max(abs(x)/w,abs(Z-v)/(Z>v?end-v:v-front))
           const tone=side?0x827872:section===0?0x959181:section===1?0xbcb6a5:0xb2a390
           point([x,y+(side?-.005:ridge),Z],tone,u+f*du,t+(side+1)*.5*dt)
         }
         if(!span)index.push(prev,prev+1,i,i,prev+1,prev+2)
         else if(prev!==-1)for(let l=0;l<2;l++)index.push(prev+l,prev+l+1,i+l,i+l,prev+l+1,i+l+1)
         prev=i
       }
     }
   }
   if(k.eco)return
   // Sporadic chips and last season's leaves sit inside the pit only.
   for(let i=0;i<(small?(w>.39?1+(id>>>9)%5:0):4);i++){
     const x=(2*r()-1)*(w-.18),Z=front+.16+r()*(L-.32)
     if(L<.38||abs(x)<flare&&abs(Z-v)<flare)continue
     const u=abs(x)/w,d=abs(Z-v)/(Z>v?end-v:v-front)
     leaf(x,Z,.045-.033*max(u,d))
   }
 }
 function bed(){
   const {w,front,end,guard,style,seed:id}=s
   if(s.grate)plate()
   else mulch()
   if(k.eco)return
   if(guard){
    // https://www.nycstreetdesign.info/node/1880
    // NYC Street Design Manual • Tree Guards. Three sides, open to
    // the curb. Set the first post back from the lip. Bottom rail under
    // 3 inches, top rail over 18 inches. No spikes or projecting feet.
    const p=max(front+.025,.52),q=end-.032,reach=q-p
    const steel=[0x394543,0x32383b,0x414641,0x394042,0x39413e][(id>>>15)%5]
    const paint=style===3?0x6b6e68:0x626b64,pat='iron'+style
    const h=[.486,.529,.499,.565][style],W=w-.032
    for(const m of [-1,1]){
      const x=W*m
      for(const v of [p,q]){
        shadow(x,v,.212,.204,.026)
        body(x,v,.046,.046,-.006,h+.028,steel,.046,.046,false)
        body(x,v,.063,.063,h+.028,h+.058,0x525753,.035,.035)
      }
      // Stop rails inside posts, without overlapping visible endcaps.
      face([x,.057,p],[x,.057,q],[x,h,q],[x,h,p],paint,pat,0,max(.3,min(.9,round(reach*5)*.1)))
      for(const y of [.033,h-.022])body(x,(q+p)*.5,.038,reach-.039,y,y+.033,steel)
    }
    face([-W,.057,q],[W,.057,q],[W,h,q],[-W,h,q],paint,pat)
    for(const y of [.033,h-.022])body(0,q,2*W-.039,.038,y,y+.033,steel)
    if((id>>>3)%6===0){
      const x=(id&1)?.18:-.18
      face([x-.144,.194,q+.012],[x+.144,.194,q+.012],[x+.144,.396,q+.012],[x-.144,.396,q+.012],0xffffff,'tree')
    }
   }
   if(s.planting){
     const tended=!!(s.flag&24),full=s.guard&&(s.flag&24)>=16
     const blooms=2+((id>>>7)&1),grass=(id>>>4)&1
     const count=full?10:tended?4+((id>>>6)%3)+(s.guard?1:0):2+(id>>>6)%3
     for(let i=0;i<count;i++){
       let x=(i%2?1:-1)*(w-.24-r()*.061),Z=i<2?end-.221-r()*.079:front+.232+r()*.068
       if(tended){x*=1-.037/abs(x);Z+=i<2?-.054:.051}
       if(i>=4){
         x=(i%2?1:-1)*w*(i>7?.69:.306)
         Z=i>7?s.v:i>=6?front+.280:end-.286
         const reach=hypot(x,Z-s.v)
         if(reach<.23+.56*min(.94,s.caliper))continue
       }
       const a=r()*3.14,h=.173+.122*r()+(full?.137:tended?.082:0),R=.164+r()*.044+(tended?.028:0)
       const species='clump'+(i<2&&(id>>>4)%3||full&&i%3===2?blooms:grass)
       for(const angle of [a,a+1.49]){
         const u=R*cos(angle),v=R*sin(angle)
         face([x-u,.014,Z-v],[x+u,.014,Z+v],[x+u-v*.25,h,Z+v+u*.25],[x-u-v*.25,h,Z-v+u*.25],0xffffff,species)
       }
       // Bed-level flowers are tilted over the basal leaf fans. Crown,
       // side leaves and mulch shadows remain in the existing batches.
       if(tended){
         const A=a+.37,U=.88*R*cos(A),V=.88*R*sin(A)
         const p=(u,v,y)=>[x+U*u-.9*V*v,h*y,Z+V*u+.9*U*v]
         const shade=((id>>>12)+(full&&i%3===2?1:0))%2
         const [u,v,du,dv]=cells['nurse'+shade]||cells.white,j=vertexCount
         const lean=.092*sin(5*a),crown=.85+.092*cos(3*a)
         point(p(-1,1,.58+lean),0xcfdab9,u,v)
         point(p(1,1,.65-lean),0xdde4cb,u+du,v)
         point(p(1,-1,.72-lean),0xf0f5db,u+du,v+dv)
         point(p(-1,-1,.42+lean),0xbacdab,u,v+dv)
         point(p(.093,-.125,crown),0xffffff,u+.51*du,v+.48*dv)
         for(let n=0;n<4;n++)index.push(j+n,j+(n+1)%4,j+4)
       }
       shadow(x,Z,.526,.429,.043)
     }
   }
   window.CityCrownLayout?.pit?.(s,point,index,vertexCount,cells,shadow)
 }

 // Sloping schist panels with a deeper park face, overhanging coping
 // and a narrow bevel. Both sides use the same survey and grade.
 function boundary(){
   const {w,seats}=s,L=2*w
   const strips=(l,t,v,y,V,Y,tone,id='coping',u=0,U=1,h=0,H=1)=>
     face([l,y,v],[t,y,v],[t,Y,V],[l,Y,V],tone,id,u,U,h,H)
   const count=max(1,round(L/1.431))
   const tones=[0xffffff,0xf2f4fa,0xf8f2e4,0xe6e2df,0xedece6]
   for(let i=0;i<count;i++){
     const l=-w+L*i/count,t=-w+L*(i+1)/count,col=tones[floor(r()*5)]
     const u=r()*.485,U=u+.512,flip=r()<.5
     strips(l,t,.006,-.288,.006,.872,col,'schist',flip?U:u,flip?u:U)
     strips(t,l,-.554,-.288,-.554,.872,col,'schist',flip?u:U,flip?U:u)
     strips(l,t,.006,.872,.057,.872,0x6f7169)
     strips(t,l,-.554,.872,-.605,.872,0x64685e)
     strips(l,t,.057,.872,.057,.983,col,'coping',0,1,.23,.44)
     strips(t,l,-.605,.872,-.605,.983,col,'coping',1,0,.63,.85)
     strips(l,t,.057,.983,.027,1.011,0xfff7e7,'coping',0,1,.86,.993)
     strips(t,l,-.605,.983,-.575,1.011,0xf4f2e9,'coping',1,0,.01,.102)
     strips(l,t,.027,1.011,-.575,1.011,col)
   }
   for(const l of [-w,w]){
     face([l,-.288,-.554],[l,-.288,.006],[l,.872,.006],[l,.872,-.554],0xe2dcd1,'schist',.01,.189)
     face([l,.872,-.605],[l,.872,.057],[l,.983,.057],[l,.983,-.605],0xe0e0d8,'coping',0,.54,.49,.76)
     face([l,.983,-.605],[l,.983,.057],[l,1.011,.027],[l,1.011,-.575],0xf4f1df,'coping',0,.54,.76,.85)
   }
   for(const [l,t,backed] of seats){
     // Interconnected wood-and-concrete benches on the wall side only.
     // The backless version faces Fifth Avenue. Recover the exact grade
     // under each concrete foot to avoid a floating downhill end.
     const N=round((t-l)/2.24),tone=[0x215240,0x184734,0x285b48,0x265644][floor(r()*4)]
     for(let i=0;i<=N;i++){
       const x=l+.119+(t-l-.238)*i/N
       body(x,.399,.146,.418,-.015,.343,0xd3d0c9,.132,.478,false,'coping')
       body(x,.4,.146,.493,.343,.406,0xf3efe8,.146,.538,false,'coping')
       if(backed){
         face([x-.045,.39,.174],[x+.045,.39,.174],[x+.045,.867,.109],[x-.045,.867,.109],0x84847b)
         for(const side of [-.045,.045]){
           face([x+side,.39,.174],[x+side,.39,.103],[x+side,.867,.038],[x+side,.867,.109],0x6b695f)
         }
       }
     }
     function slat(x,X,y,z,Y,Z,dy,dz){
       // Keep the slots clear through to the grade and the stone.
       strips(x,X,z,y,Z,Y,tone,'timber')
       strips(x,X,z+dz,y+dy,z,y,0x193c30,'timber')
       strips(x,X,Z,Y,Z+dz,Y+dy,0x17372a,'timber')
       if(!k.eco)strips(X,x,z+dz,y+dy,Z+dz,Y+dy,0x1d392b,'timber')
       for(const u of [x,X])face([u,y,z],[u,Y,Z],[u,Y+dy,Z+dz],[u,y+dy,z+dz],tone)
     }
     for(let i=0;i<N;i++){
       const x=l+2.24*i+.005,X=x+2.23
       if(!k.eco&&ai.length)shadow(x+1.115,.438,2.97,.792,.005)
       for(let j=0;j<5;j++){
         const z=.642-.101*j
         slat(x,X,.454,z,.454,z-.089,-.048,0)
       }
       if(backed)for(const h of [.60,.755]){
         const v=.205-(h-.57)*.136
         slat(x,X,h,v,h+.118,v-.016,0,-.049)
       }
       if(!k.eco&&(s.seed+i)%3){
         if(backed)strips(x+.968,x+1.262,.179,.79,.173,.838,0xffffff,'plate')
         else strips(x+.968,x+1.262,.421,.458,.379,.458,0xffffff,'plate')
       }
     }
   }
 }
 function bin(x,z,style){
   const H=.884+r()*.057
   const panel=[0x303435,0x263e35,0x263942][style],lid=[0x23282a,0x1a5747,0x2c5579][style]
   shadow(x,z,.93,.88,.008)
   body(x,z,.416,.464,.066,H-.056,panel,.521,.55,false)
   body(x,z,.545,.583,H-.061,H-.023,0x1b2021,.559,.593,false)
   body(x,z,.551,.59,H-.023,H,lid,.485,.519)
   for(const sign of [-1,1]){
     body(x+.16*sign,z,.021,.448,H,H+.01,lid)
     body(x+.204*sign,z+.277,.044,.08,H-.093,H+.014,0x222424)
     const u=x+sign*.207,v=z+.206
     const p=(d,t,R=.094)=>[u+sign*d,R*(1+sin(t))+.002,v+R*cos(t)]
     for(let i=0;i<8;i++){
       const a=i*PI/4,b=(i+1)*PI/4
       face(p(-.032,a),p(-.032,b),p(.034,b),p(.034,a),0x181c1d)
       face(p(.034,a),p(.034,b),p(.034,b,.033),p(.034,a,.033),0x222426)
       face(p(.034,a,.033),p(.034,b,.033),p(.043,b,.001),p(.043,a,.001),0x525457)
     }
   }
   body(x,z+.303,.394,.036,H-.019,H+.012,0x272d2c)
   top(x,H+.002,z+.178,.153,.017,0xffffff,'serial')
   // Recessed side moulding, reinforced lip and handle gussets.
   for(const f of [-1,1]){
     for(const v of [-.17,.17]){
       const p=(y,a,w)=>[x+f*(.209+.052*(y-.066)/(H-.122)+w),y,z+v+a]
       face(p(.144,-.008,.001),p(.144,.008,.001),p(H-.061,.013,.01),p(H-.061,-.013,.01),panel)
       face(p(.144,.008,.001),p(.144,.01,0),p(H-.061,.017,0),p(H-.061,.013,.01),0x1c2324)
     }
     for(let j=0;j<5;j++){
       const v=z-.205+.1*j,u=x+f*.271,t=x+f*.255
       face([u,H-.061,v-.008],[u,H-.061,v+.008],[t,H-.124,v+.008],[t,H-.124,v-.008],0x272d30)
     }
   }
   // Outward label on the collection side and embossed ribs on the handle side.
   const y0=H-.413,y1=H-.166
   const vz=y=>z-.235-.043*(y-.066)/(H-.122)
   face([x+.1,y0,vz(y0)],[x-.1,y0,vz(y0)],[x-.1,y1,vz(y1)],[x+.1,y1,vz(y1)],0xffffff,'label'+style)
   for(const sign of [-1,1]){
     const u=x+.14*sign
     face([u-.017,.18,z+.231],[u+.017,.18,z+.231],[u+.017,H-.062,z+.284],[u-.017,H-.062,z+.284],0x242a29)
     face([u+.017,.18,z+.231],[u+.025,.18,z+.23],[u+.025,H-.062,z+.271],[u+.017,H-.062,z+.284],panel)
   }
 }
 function bag(x,z){
   shadow(x,z,.77,.751,.009)
   const n=18,H=.9+.3*r(),t0=r()*PI
   let prev
   // Ring folds gather into a twisted shoulder and two handle ends.
   for(const [h,radius,cx] of [[-.01,.16,0],[.067,.225,.01],[.168,.24,-.007],[.248,.242,0],[.352,.191,-.023],[.407,.117,-.022],[.466,.04,-.034],[.51,.069,-.044],[.54,.008,-.066]]){
     const ring=[]
     for(let i=0;i<n;i++){
       const t=t0+i*2*PI/n+h*.28,R=radius*(.84+.161*r()+(i%2)*(h>.31?.153:.053))
       ring.push([x+cx+R*cos(t),H*h+.019*r(),z+R*sin(t)])
     }
     if(prev)for(let i=0;i<n;i++){
       const j=(i+1)%n
       face(prev[j],prev[i],ring[i],ring[j],i%2?0x212427:0x171b1e)
     }
     prev=ring
   }
   body(x-.045,z,.045,.047,H*.506,H*.54,0x343439,.03,.03)
   for(const f of [-1,1])face(prev[1],prev[9],[x+f*.088,H*.603,z+.031],[x+f*.121,H*.581,z-.016],0x25292b)
 }
 function bundle(x,z){
   shadow(x,z,1,.756,.01)
   let y=.008
   const n=4+floor(r()*5)
   for(let i=0;i<n;i++){
     const h=y+.018+r()*.013
     body(x+r()*.042,z+r()*.034,.518+r()*.135,.381+r()*.127,y,h,i%2?0x98734d:0xb69369)
     y=h
   }
   body(x,z,.628,.412,y,y+.029,0x956b4c,.628,.412,false)
   y+=.029;top(x,y,z,.628,.412,0xffffff,'parcel')
   for(const dx of [-.176,.156]){
    top(x+dx,y+.003,z,.011,.536,0xe0cca2)
    for(const f of [-1,1]){
     const v=z+f*.268
     face([x+dx-.005,.008,v],[x+dx+.005,.008,v],[x+dx+.005,y+.003,v],[x+dx-.005,y+.003,v],0xcbbb89)
    }
   }
 }
 // Late-summer curb containers. Rooted clumps surround arched canna
 // leaves. Lift the flowers off the leaf mat and droop the outer sprays
 // over the rim so this reads at pavement height and from a bus window.
 function urn(){
   const crop=(s.seed>>>3)&1,tall=.956+r()*.213,base=.682
   for(let j=0;j<3;j++){
      const x=(j-1)*.362,z=(r()-.5)*.276
      for(let i=0;i<(k.eco?4:8);i++){
         const a=i*2.399963+r()*.59,u=cos(a),v=sin(a)
         const L=(.249+.153*r())*(j===1?1.16:.731),H=tall*(.361+.219*r())*(j===1?1.162:1)
         const W=.032+.026*r(),col=[0x47642e,0x537732,0x819241,0x57742e,0x628636,0x998135][(s.seed>>>(6+i))%6]
         const p=(t,y,w)=>[x+L*u*t-W*v*w,base+H*y,z+L*v*t+W*u*w]
         const tip=.731+.427*r(),right=i%2?0x78944a:0x657c34
         const leaf=(t,w,a)=>p(t*(.12+.88*t),-.051+(tip+.051)*t+.29*sin(PI*t)-.053*abs(w),w+a*t*t)
         const n=k.eco?2:4
         for(let k=0;k<n;k++){
            const t=k/n,T=(k+1)/n,a=.31*sin(i*2.41)
            const R=.024+.96*sin(PI*t),r=.024+.96*sin(PI*T)
            const A=leaf(t,0,a),B=leaf(T,0,a)
            face(A,leaf(t,R,a),leaf(T,r,a),B,col)
            face(leaf(t,-R,a),A,B,leaf(T,-r,a),right)
         }
      }
   }
   const n=k.eco?9:18
   for(let j=0;j<n;j++){
      const a=j*2*PI/n+r()*.18,x=.503*cos(a),z=.289*sin(a)
      const h=.224+r()*.157,R=.176+r()*.098
      for(let i=0;i<2;i++){
         const angle=a+i*1.36+.284*r(),U=R*cos(angle),V=R*sin(angle)
         const b=.775+1.241*r(),u=x*(1+b*.211),v=z*(1+b*.304)
         const type=i===0?'clump1':'clump'+(2+crop)
         face([x-U,base,z-V],[x+U,base,z+V],[u+U,base+h,v+V],[u-U,base+h,v-V],i===0?0xc7d595:0xffffff,type)
      }
      if(k.eco&&j%2)continue
      const dx=cos(a),dz=sin(a),M=.141+r()*.086
      const p=(u,v,H)=>[x+M*(u*dz+v*dx),base+h*H,z+M*(-u*dx+v*dz)]
      face(p(-1,1,.328),p(1,1,.471),p(1,-1,.96),p(-1,-1,.86),0xffffff,'nurse'+(j%3?crop:1-crop))
      if(j%3===1&&!k.eco){
         const o=x*1.132,v=z*1.187,w=.189*dz,d=-.189*dx
         face([o-w,base+.108,v-d],[o+w,base+.142,v+d],
            [1.29*o+w,base-.153,1.38*v+d],[1.29*o-w,base-.229,1.38*v-d],0xa2bd79,'clump0')
      }
   }
 }
 function drift(){
   const n=3+floor(r()*8)
   for(let i=0;i<n;i++)leaf(.85*(r()+r()-1),.155+r()*.122)
   if(r()<.28){
     const x=r()-.5,z=.164+.06*r()
     face([x-.04,.017,z+.056],[x+.045,.012,z+.044],[x+.039,.02,z-.019],[x-.046,.027,z-.007],0xdddacf,'paper',0,1,0,.63)
     face([x-.046,.027,z-.007],[x+.039,.02,z-.019],[x+.029,.012,z-.073],[x-.054,.016,z-.061],0xcac7bb,'paper',0,1,.63,1)
   }
 }
 for(s of sites){
   r=random(s.seed^0x62a42b)
   if(s.kind==='urn')urn()
   else if(s.kind==='bed')bed()
   else if(s.kind==='mall'){
     s={...s} // Per-plant stem heights belong to this build only.
     window.CityCrownLayout.malls.draw(s,point,index,vertexCount,cells,k.eco,height)
   }
   else if(s.kind==='island'){
     // Raised islands use the same curb batch, relative to layer 11.
     const start=3*vertexCount+1,shade=ao.length+1
     bed()
     for(let i=start;i<3*vertexCount;i+=3)xyz[i]+=.014
     for(let i=shade;i<ao.length;i+=3)ao[i]+=.014
   }
   else if(s.kind==='perimeter')boundary()
   else if(s.kind==='drift')drift()
   else{
     const t=r(),side=r()<.5?1:-1
     if(t<.84)bin(-.356*side,.464,0)
     if(t<.27)bin(side*.351,.49,r()<.5?1:2)
     else if(t<.5)bag(side*.323,.489)
     else if(t<.75||t>=.84)bundle(t>=.84?0:side*.348,.463)
   }
 }
 const g=new T.BufferGeometry()
 const p=xyz.slice(0,3*vertexCount)
 const ids=vertexCount>65535?new Uint32Array(index):new Uint16Array(index)
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('uv',new T.BufferAttribute(uv.slice(0,2*vertexCount),2))
 g.setAttribute('color',new T.BufferAttribute(colors.slice(0,3*vertexCount),3,true))
 g.setIndex(new T.BufferAttribute(ids,1))
 g.setAttribute('normal',new T.BufferAttribute(normals(p,ids),3))
 g.computeBoundingSphere()
 if(xyz.length<=3*16384)work={xyz,uv,colors}
 const mesh=new T.Mesh(g,mat)
 mesh.name='Curb · beds and collection'
 mesh.matrixAutoUpdate=false;mesh.castShadow=!k.eco;mesh.receiveShadow=true
 mesh.customDepthMaterial=atlas.depth
 if(ai.length){
   const shade=new T.BufferGeometry()
   shade.setAttribute('position',new T.Float32BufferAttribute(ao,3))
   shade.setAttribute('uv',new T.Float32BufferAttribute(au,2))
   shade.setIndex(ai)
   const a=new T.Mesh(shade,atlas.contact)
   a.matrixAutoUpdate=false
   mesh.add(a)
 }
 return mesh
}
const atlases=new WeakMap()
function sheet(T){
 if(!atlases.has(T))atlases.set(T,material(T))
 return atlases.get(T)
}
// A perimeter contact belongs to one visible close-detail mesh. Both
// group retirement and direct geometry disposal invalidate it. Limiting
// the check to the depth of the stone and seat keeps the gates open.
function onBoundary(runs,x,z){
 for(const s of runs){
   const X=x-s.x,Z=z-s.z,v=Z*s.a-X*s.b
   if(v<-.714||v>.767)continue
   const u=X*s.a+Z*s.b
   if(abs(u)>s.w+.105)continue
   if(v<=.156||s.seats.some(([l,r])=>u>=l-.10&&u<=r+.10))return true
 }
 return false
}
window.CityCurbside=function(k,marks){
 const boundaries=new Map()
 function blocked(x,z){
   if(k.world?.motion?.f?.atEdge?.(x,z))return true
   if(!boundaries.size||x< -1892||x> -464||z> -5080||z< -9325)return false
   for(const [mesh,b] of boundaries){
     if(abs(x-b.x)>b.reach||abs(z-b.z)>b.reach)continue
     let q=mesh
     while(q&&q.visible&&q!==k.scene)q=q.parent
     if(q===k.scene&&q?.visible&&(onBoundary(b.runs,x,z)||
         b.malls&&window.CityCrownLayout.malls.contains(b.malls,x,z)))return true
   }
   return false
 }
 return {blocked,tile(c,branch){
   const sites=plan(k,marks,c),runs=perimeter(k,c,sites)
   window.CityCrownLayout?.islands?.(k,c,sites,index(marks).canopy)
   const malls=window.CityCrownLayout?.malls?.get(c.x,c.z)
   if(malls)sites.push(...malls)
   if(!sites.length&&!runs.length)return
   // On Broadway, avoid repeated copies as the paired gardens join
   // the curb buffer. The short split bed at West 64th needs less space.
   const capacity=malls&&!k.eco&&malls[0].n!==64?12288*malls.length:4096
   const mesh=build(k.T,k,runs.length?sites.concat(runs):sites,sheet(k.T),capacity)
   branch.add(mesh)
   if(runs.length||malls){
     boundaries.set(mesh,{runs,malls,x:c.x+80,z:c.z+80,reach:malls?118:81})
     const forget=()=>{
       boundaries.delete(mesh)
       branch.removeEventListener('removed',forget)
       mesh.geometry.removeEventListener('dispose',forget)
     }
     branch.addEventListener('removed',forget)
     mesh.geometry.addEventListener('dispose',forget)
   }
 }}
}
// Curated furniture strip behind the Fifth and 42nd curb. These
// positions describe a streetscape treatment, not an official survey.
// Leave the north grating, crossing, ramp, newsstand and walk lanes open.
// Rows are consumed as one group by the collision and foliage layers.
const gardens={}
for(const [x,z,type,t] of [
  [-382.234,-3862.377,'garden',-1.5068],
  [-381.938,-3857.754,'securityPost',-1.5068],
  [-381.809,-3855.741,'securityPost',-1.5068],
  [-381.68,-3853.728,'securityPost',-1.5068],
  [-381.551,-3851.715,'securityPost',-1.5068],
  [-381.421,-3849.683,'garden',-1.5068],
  [-380.758,-3842.152,'garden',-1.5068],
  [-380.401,-3836.573,'securityPost',-1.5068],
  [-380.188,-3833.242,'garden',-1.5068],
  [-365.889,-3827.275,'garden',.0642],
  [-355.91,-3827.917,'garden',.0642],
  [-347.926,-3828.43,'garden',.0642],
  // Lexington, flanking the Chrysler Building's surveyed vents,
  // hydrants and taxi approach. First and last portal stay clear.
  [81.73,-3920,'garden',-1.5007],
  [85.18,-3868,'garden',-1.5007]
]){
   const key=floor(x/160)+'_'+floor(z/160)
   ;(gardens[key]||=[]).push([x,z,type,t])
}
window.CityCurbside.gardens=gardens
// Optional plate batch for a level landmark plaza, in the current frame.
// Width, depth and square aperture are full dimensions. Positive Y rotation
// matches k.group. Grade is the local support surface below the casting.
window.CityCurbside.grates=function(k,rows,{name='Plaza',group=k.parent}={}){
 const sites=[]
 for(const [x,y,z,width,depth,hole,angle=0] of rows){
   if(!Number.isFinite(x+y+z+width+depth+hole+angle)||min(width,depth)<hole+.09||hole<.14)continue
   sites.push({kind:'bed',base:y-.005,w:width*.5,front:-depth*.5,end:depth*.5,v:0,
    x,z,a:cos(angle),b:-sin(angle),grate:hole*.5})
 }
 if(!sites.length)return null
 const m=build(k.T,{eco:true},sites,sheet(k.T))
 m.name=name+' · iron grates'
 m.matrix.copy(k.frame());m.matrixWorldNeedsUpdate=true
 group.add(m)
 return m
}
// Address-specific corrections where the survey cuts through the built
// pier, railing or stoop. Copy the affected fixture once at tile load so
// seats, contact shadows, neighboring set-outs and impacts stay together.
// Keep the original row order and leave any revised source untouched.
// Recheck nearby walls and curb returns with qa/streetSlots25.cjs --check.
const vergeFits=new Map()
for(const row of [
 ['bin',-1659.52,-1742.49,-1659.257,-1741.567],  // High Line pier
 ['bin',-243.94,-6751.53,-243.775,-6752.011],     // Madison storefront
 ['hydrant',419.08,2044.62,422.174,2042.092],        // Delmonico's steps
 ['lamp',-1080.24,-2412.55,-1080.931,-2412.311],
 ['bench',-2610.25,-18336.19,-2611.511,-18333.667], // Marble Hill El
 ['rack',325.76,-4339.71,325.785,-4339.321],
 ['hydrant',-1637.21,-1160.28,-1633.148,-1163.09], // Gansevoort approach
 ['lamp',-2375.76,-7088.57,-2375.291,-7088.599],
 ['lamp',-1791.55,-4285.08,-1789.68,-4285.357],
 ['lamp',-1521.22,-5829.43,-1521.232,-5829.625],
 ['lamp',-1782.63,-9002.1,-1782.656,-9002.489],
 ['lamp',355.21,2230.69,355.119,2230.535],  // Lower Manhattan awning
 ['signal',-77.94,-3744.81,-78.54,-3743.99], // Park Ave viaduct
 ['stand',280.6,1934.8,280.935,1936.838], // NYSE plaza light
 ['hydrant',-972.6,-1053.19,-968.746,-1056.642], // Perry Street ironwork
 ['signal',-82.44,-3824.25,-83.46,-3822.88], // E 42nd west
 ['signal',-72.79,-3825.39,-71.92,-3825.3], // E 42nd east
 ['lamp',472.5,-5875.54,472.747,-5875.36], // lenoxHill12
 ['lamp',-93.28,-8045.29,-93.502,-8045.081], // yorkville30
 ['lamp',-930.79,-5150.01,-929.136,-5149.919], // hampshire
 ['lamp',-983.24,-1246.92,-983.374,-1247.061], // villageWest12
 ['lamp',-1773.44,-7207.16,-1773.453,-7207.355], // mw85B
 ['lamp',-2674.71,-17651.42,-2674.65,-17651.719], // inwoodEl
 ['signal',-741.99,-633.68,-741.77,-634.002], // villageWest20
 ['lamp',-1782.72,-9641.71,-1784.584,-9641.396], // mw115A
 ['lamp',673.61,-5898.79,678.751,-5899.373], // lenoxHill17
 ['lamp',-940.79,-4736.62,-936.791,-4736.673], // garmentWest48
 ['lamp',441.2,1961.03,435.935,1961.856], // 20 Exchange Place revolving doors
]){
 const key=floor(row[1]/160)+'_'+floor(row[2]/160)
 let rows=vergeFits.get(key)
 if(!rows)vergeFits.set(key,rows=[])
 rows.push(row)
}
// Use the same per-tile lookup as the aerial crown inventory. These stems
// intersect built entrances, fences and stoops. Preserve the same surface,
// tile, species and condition. Verify with qa/streetTreeFit25.cjs.
const stemFits=new Map()
for(const row of [
 [164.06,-4345.59,164.16,-4344.01],
 [167.78,-4346.15,167.88,-4344.57],
 [172.15,-4346.04,172.25,-4344.46],
 [176.41,-4346.4,176.51,-4344.82],
 [-2656.6,-11454.07,-2657.1,-11453.74], // uptownLots489
 [-968.25,-11071.7,-967.75,-11072.03], // uptownLots66
 [-1896.38,-10365.22,-1896.05,-10365.44], // wbStreets153
 [-1296.95,-10242.8,-1296.45,-10243.13], // lenoxGreco
 [-1313.08,-10241.75,-1313.41,-10242.25], // lenoxGreco
 [-1325.49,-10240.94,-1325.41,-10241.33], // lenoxGreco
 [-1114.51,-9522.9,-1114.73,-9523.23], // uptownLots103
 [-1653.56,-9009.35,-1653.59,-9009.75], // mw107A
 [-305.74,-8362.85,-306.13,-8362.93], // elBarrioblock1_9
 [69.56,-8054.88,69.72,-8055.66], // yorkville31
 [324.34,-7177.35,323.77,-7177.16], // yorkville33
 [-2354.01,-6845.92,-2354.56,-6846.75], // ls81D
 [122.32,-6667.98,122.54,-6667.65], // lenoxHill30
 [-1369.58,-6182.45,-1369.55,-6182.05], // dakota
 [415.26,-5711.95,414.69,-5711.76], // lenoxHill7
 [138.43,-4407.2,138.39,-4407.8], // eastSide28
 [-1472.84,-4225.56,-1472.51,-4225.78], // hk48A
 [-1704.14,-3170.17,-1704.47,-3170.67], // chelseaWest25
 [558.37,-1878.99,558.87,-1879.32], // stuyvesantSquare
 [503.87,-1874.45,504.67,-1874.5], // stuyvesantSquare
 [507.85,-1812.99,508.18,-1813.21], // stuyvesantSquare
 [-1269.03,-1224.11,-1269.36,-1224.61], // christopherStreet-16_-15
 [-281.44,-1192.22,-281.63,-1192.79], // greenwich28
 [-948.13,-1158.79,-948.37,-1157.61], // villageWest9
 [1180.22,-1057.65,1180.72,-1057.98], // eastRiverSouth76
 [-1376.1,-1000.46,-1376.43,-1000.96], // christopherStreetbell
 [-721.83,-986.55,-722.38,-987.38], // christopher
 [-1056.81,-971.43,-1057.14,-971.93], // villageWest8
 [450.16,768.09,449.83,767.59], // countyCourt
 [404.41,1145.65,404.57,1144.87], // brooklyn
 // Storefront awnings and marquees. Each comment gives the adjacent
 // building's local BIN. See qa/bayCanopies.cjs --street.
 [-2944.76,-14821.24,-2944.8,-14821.84], // 1063918
 [-2953.95,-14820.65,-2954.28,-14821.15], // 1063918
 [-2750.23,-14104.67,-2750.42,-14105.24], // 1063459
 [-2763.29,-14103.79,-2763.13,-14104.57], // 1063459
 [-2770.57,-14103.15,-2770.37,-14104.13], // 1063459
 [-2834.38,-14098.98,-2834.22,-14099.76], // 1063475
 [-2840.46,-14098.61,-2840.65,-14099.18], // 1063475
 [-2687.32,-13062.49,-2687.54,-13062.82], // 1076745
 [-2700.9,-13061.25,-2700.74,-13062.03], // 1076745
 [-2710.24,-13061.01,-2710.57,-13061.51], // 1076745
 [-2169.84,-8164.36,-2170.03,-8164.93], // 1056064
 [-2178.05,-8163.77,-2178.6,-8164.6], // 1056064
 [-1618.29,-4853.55,-1618.51,-4853.88], // 1026849
 [-944.35,-4816.18,-944.68,-4816.68], // 1023386
 [-957.76,-4815.33,-957.95,-4815.9], // 1023386
 [-1787.04,-3966.49,-1787.09,-3967.29], // 1026428
 [-1453.22,-3578.73,-1453.3,-3579.93], // 1013695
 [-544.62,-3557.2,-544.05,-3557.39], // 1016012
 [-548.81,-3556.96,-551.8,-3556.77], // 1016012
 [-1454.86,-3342.74,-1455.08,-3343.07], // 1013607
 [-1471.9,-3341.62,-1471.93,-3342.02], // 1013609
 [-1524.83,-3337.67,-1525.15,-3338.62], // 1087624
 [-1296.75,-3274.15,-1296.35,-3274.6], // 1013578
 [-1955.66,-2127.3,-1956.23,-2127.11], // 1012320
 [-1655.03,-1749.11,-1655.42,-1749.19], // 1012544
 [1175.03,-1597.9,1174.7,-1598.4], // 1005212
 [1180.49,-1597.66,1180.11,-1598.8], // 1005212
 [-1116.93,-1312.84,-1117.01,-1312.45], // 1011449
 [-766.71,-1147.2,-767.31,-1147.73], // 1010830
 [-668.57,-1137.96,-668.45,-1138.55], // 1010683
 [-698.84,-1108.8,-701.68,-1107.84], // 1010679
 [-594.57,-1095.75,-594.38,-1095.18], // 1078092
 [-606.34,-872.28,-606.67,-872.78], // 1080167
 [-693.46,-866.25,-692.99,-868.6], // 1010162
 [-697.32,-860.25,-697.87,-861.08], // 1010162
 [-533.94,-850.62,-534.54,-851.15], // 1010086
 [-543.33,-835.92,-544.11,-836.08], // 1010086
 [-547.53,-829.35,-547.86,-829.85], // 1010086
 [-904.35,-813.41,-904.85,-813.08], // 1010038
 [-1170.16,-761.2,-1172.25,-760.5], // 1011761
 [-1177.82,-753.81,-1178.26,-754.48], // 1011761
 [-607.63,-735.17,-608.53,-735.96], // 1010067
 [-611.12,-729.7,-612.19,-730.23], // 1010067
 [-1070.55,-632.46,-1071.09,-632.73], // 1010421
 [-1084.83,-618.28,-1085.38,-619.11], // 1010421
 [-1094.68,-608.5,-1095.58,-609.29], // 1010421
 [804.51,-572.9,804.29,-573.23], // 1005620
 [-643.68,-568.15,-643.73,-568.95], // 1009768
 [1771.33,27.69,1770.73,27.16], // 1003220
 [894.08,1290.61,894.58,1290.28], // 1088490
 // Custom storefronts. Leave the sidewalk and grade intact while
 // clearing projecting shop lettering, hoods and upper metalwork.
 [-369.59,-7867.19,-369.63,-7867.79], // lexington92
 [-2035.47,-7108.36,-2035.5,-7108.76], // mw83C
 [-315.45,-5983.99,-315.49,-5984.59], // madisonNorth34
 [146.69,-5933.79,146.66,-5934.19], // lenoxHill14
 [-1836.44,-5808.37,-1836.47,-5808.77], // wbStreets23
 [-1501.8,-5430.86,-1501.85,-5431.66], // wbStreets6
 [-1606.04,-5327.14,-1606.44,-5327.11], // wbStreets5
 [-1863.64,-5325.18,-1863.68,-5325.78], // wbStreets43
 [-1605.86,-5324.41,-1606.46,-5324.37], // wbStreets5
 [187.43,-4091.12,187.39,-4091.72], // eastSide47
 [-210.8,-2937.85,-211.4,-2938.38], // chelseaWest106
 [-1220.15,-2000.62,-1220.18,-2001.02], // chelseaRows6
 [1446.35,-1908.26,1446.75,-1908.29], // gramercy28
 [-535.54,-1820.55,-535.57,-1820.95], // chelseaWest63
 [-1091.92,-1785.34,-1091.96,-1785.94], // chelseaWest50
 [-903.91,-1319.01,-904.24,-1319.51], // villageWest19
 [-1020.69,-1106.79,-1021.02,-1107.29], // villageWest10
 [-995.36,-1029.6,-997.07,-1029.03], // perry
 [-853.61,-961.77,-854.06,-962.17], // villageWest16
 [-818.58,-806.66,-818.98,-806.21], // villageWest14
 [-2811.59,-18565.34,-2812.18,-18565.46], // marbleHill122
 [-2446.91,-16255.39,-2446.41,-16255.72], // marbleHill118
 [-3376.75,-15311.21,-3376.78,-15311.61], // fortGeorge49
 [-3519.53,-15193.95,-3519.56,-15194.35], // fortGeorge30
 [-1684.23,-9725.66,-1684.27,-9726.26], // mw115A
 [-2393.94,-9521.62,-2393.35,-9521.5], // morningsideWest
 [-1013.85,-9369.12,-1012.52,-9369.57], // uptownLots1
 [464.53,-9141.42,464.73,-9142.4], // harlemRiverSector7x16
 [-2209.94,-9133.94,-2208.76,-9133.7], // mw109C
 [-2157.31,-9057.81,-2158.64,-9057.36], // mw107C
 [-2326.39,-8967.24,-2327.99,-8967.14], // mw107C
 [-1677.4,-8755.63,-1679.56,-8756.07], // mw103A
 [-2149.78,-8566.34,-2150.37,-8566.46], // mw101C
 [169.37,-8524.3,168.78,-8524.42], // elBarrioblock4_8
 [-2384.02,-8391.52,-2385.98,-8391.92], // mw99D
 [-621.77,-8010.78,-621.81,-8011.38], // carnegie94
 [282.13,-7988.26,282.29,-7989.04], // yorkville27
 [-1846.49,-7933.06,-1846.99,-7932.73], // mw93B
 [327.42,-7830.81,327.04,-7831.95], // yorkville24
 [-307.16,-7779.67,-307.48,-7778.1], // lexington90
 [764.55,-7778.43,765.05,-7778.76], // yorkville25
 [-2246.4,-7748.45,-2246.24,-7749.23], // westEnd91
 [784.89,-7700.16,784.81,-7701.36], // yorkville21
 [490.79,-7681.48,488.83,-7681.88], // yorkville20
 [-1520.27,-7634.82,-1521.64,-7635.1], // mw89A
 [-566.28,-7615.41,-567.65,-7615.69], // carnegie86
 [816.37,-7542.83,816.32,-7543.63], // yorkville13
 [-2352.18,-7342.86,-2352.21,-7343.26], // westEnd
 [-178.51,-7307.06,-180.6,-7306.36], // lexington84
 [-276.38,-7280.74,-276.71,-7281.24], // lexington84
 [442.67,-7265.24,442.64,-7265.64], // yorkville11
 [-1773.27,-7206.37,-1771.27,-7206.5], // mw85B
 [-527.04,-7203.71,-525.33,-7204.28], // carnegie82
 [-2230.14,-7177.23,-2230.74,-7177.19], // westEnd
 [-2344.47,-7170.49,-2345.37,-7170.93], // westEnd
 [850.92,-7129.76,851.16,-7130.94], // yorkville8
 [817.2,-7127.83,817.4,-7128.81], // yorkville7
 [-1943.44,-7115.08,-1944.62,-7115.32], // mw83B
 [-194.45,-6983.16,-194.85,-6983.13], // lexington79
 [-2025.6,-6947.95,-2027.36,-6948.31], // ls81C
 [364.82,-6763.63,365.26,-6764.53], // lenoxHill35
 [341.13,-6762.37,340.69,-6763.04], // lenoxHill35
 [233.52,-6755.56,231.95,-6755.88], // lenoxHill35
 [-15.08,-6740.19,-15.27,-6740.76], // lenoxHill34
 [177.3,-6670.99,176.85,-6672.32], // lenoxHill31
 [404.44,-6523.9,404.97,-6524.97], // lenoxHill27
 [-228.82,-6518.26,-229.46,-6520.16], // madisonNorth14
 [-476.4,-6468.42,-478,-6468.32], // madisonNorth10
 [-484.88,-6467.86,-484.12,-6468.12], // madisonNorth10
 [-2323.46,-6432.61,-2324.05,-6432.73], // ls75D
 [-422.38,-6311.12,-420.22,-6310.68], // madisonNorth18
 [-1640.19,-6234.12,-1640.23,-6234.72], // ls73A
 [247.13,-6179.48,247.1,-6179.88], // lenoxHill19
 [-147.52,-6154.34,-146.74,-6154.18], // madisonNorth28
 [-55.04,-6108.88,-55.61,-6108.69], // lenoxHill18
 [576.33,-6040.53,576.14,-6041.1], // lenoxHill16
 [-277.84,-5986.49,-277.87,-5986.89], // madisonNorth40
 [-278.99,-5906.66,-281.19,-5906.52], // madisonNorth40
 [-421.13,-5897.88,-422.03,-5898.32], // madisonNorth33
 [469.74,-5874.49,468.56,-5874.73], // lenoxHill12
 [303.71,-5771.02,304.18,-5773.37], // lenoxHill11
 [-1546.16,-5747.3,-1544.83,-5747.75], // ls67A
 [-174.27,-5654.92,-175.03,-5654.66], // madisonNorth45
 [-436.39,-5498.59,-436.42,-5498.99], // madisonNorth52
 [475.73,-5476.22,474.4,-5475.77], // lenoxHill5
 [800.71,-5006.68,800.65,-5007.68], // eastSide19
 [798.58,-4926.82,799.02,-4927.72], // eastSide20
 [-1323.73,-4553.3,-1323.99,-4554.06], // garmentWest79
 [376.22,-4437.16,376.41,-4436.59], // eastSide32
 [-1604.33,-4296.38,-1604.06,-4296.92], // hk48B
 [357.37,-4262.25,357.34,-4262.65], // eastSide33
 [198.95,-4012.49,198.51,-4013.16], // eastSide47
 [484.3,-3511.48,482.97,-3511.03], // eastSide69
 [618.15,-3316.81,617.7,-3318.14], // eastSide90
 [-21.43,-3235.44,-22.57,-3235.06], // eastSide72
 [-1108.37,-2566.52,-1109.37,-2566.46], // midtownSouth16
 [-705.7,-2435.22,-704.5,-2435.3], // midtownSouth19
 [-713.06,-2434.73,-713.1,-2435.33], // midtownSouth19
 [-1038.38,-2334.67,-1037.6,-2334.51], // midtownSouth15
 [-692.79,-1735.75,-692.82,-1736.15], // chelseaWest58
 [-1371.22,-1241.09,-1371.48,-1241.85], // christopherStreet-17_-15
 [-1385.27,-1232.13,-1386.05,-1232.29], // christopherStreet-17_-15
 [-1396.22,-1225.16,-1396.62,-1224.71], // christopherStreet-17_-15
 [-588.49,-1114.62,-588.82,-1115.12], // christopherStreet-8_-14
 [-319.15,-1113.28,-318.75,-1113.73], // greenwich26
 [-1204.33,-1109.07,-1203.73,-1109.11], // christopherStreet-15_-14
 [-840.69,-1075.74,-841.83,-1075.36], // villageWest18
 [-1269.53,-1069.2,-1270.08,-1070.03], // christopherStreet-16_-13
 [-991.5,-1033.32,-991.95,-1033.72], // perry
 [-817.4,-896.61,-818,-897.14], // christopherWest
 [-857.81,-858.26,-859.06,-858.88], // christopherWest
 [-984.82,-836.77,-985.27,-837.17], // villageWest6
 [-924.68,-793.81,-925.13,-795.14], // villageWest7
 [-433.3,-671.75,-433.84,-672.02], // hudsonSquare8
 [792.17,-570.49,792.12,-571.29], // essex2
 [972.55,-557.35,971.98,-557.16], // essex4
 [-713.23,-535.54,-713.83,-536.07], // christopherStreet-9_-7
 [1797.26,5.55,1797.04,5.22], // eastRiverSouth4
 [812.38,763.87,812.78,763.42], // twoBridges44
 [-2693.95,-18498.16,-2694.39,-18498.83], // marbleHill14
 [-2724.69,-18440.47,-2724.9,-18443.86], // marbleHill40
 [-1689.65,-4291.04,-1689.53,-4291.63], // hk48B
 [-1803.62,-4283.92,-1803.66,-4284.52], // hk48B
 [-823.42,-991.08,-823.87,-991.48], // villageWest16
 [-879.24,-936.87,-880.14,-937.66], // villageWest16
 [1051.77,-75.11,1051.58,-75.68], // essex20
 [1044.19,-73.52,1043.87,-74.47], // essex20
 [-2729.76,-18420.48,-2730.48,-18420.84], // marbleHill89
 [-2444.12,-17079.37,-2444.52,-17079.34], // marbleHill127
 [-3345.66,-16293.53,-3346.16,-16293.2], // marbleHill97
 [-3397.28,-16046.52,-3397.68,-16046.49], // marbleHill117
 [-1431.27,-11690.19,-1429.44,-11691.41], // uptownLots296
 [343.2,-10026.85,343.07,-10027.23], // harlemRiverSector7x11x
 [-1043.56,-9859.04,-1043.6,-9859.64], // uptownLots9
 [-1724.61,-9484.55,-1722.9,-9485.12], // mw113A
 [-2184.62,-9135.5,-2184.22,-9135.53], // mw109C
 [-2200.35,-9134.53,-2200.74,-9134.61], // mw109C
 [-2189.62,-9055.76,-2189.81,-9056.33], // mw107C
 [-2430.26,-8960.22,-2430.3,-8960.82], // mw107D
 [-2536.87,-8927.25,-2537.46,-8927.37], // mw107D
 [-1983.96,-8576.37,-1985.96,-8576.24], // mw101B
 [168.93,-8543.17,167.75,-8543.41], // elBarrioblock4_8
 [-2526.02,-8445.25,-2527.42,-8445.16], // mw101D
 [-2326,-8314.95,-2325.2,-8315], // mw99C
 [-2150.07,-8165.76,-2149.57,-8166.09], // mw97C
 [-556.65,-7855.27,-557.05,-7855.24], // carnegie92
 [-1867.58,-7852.29,-1866.8,-7852.13], // mw93B
 [-2031.38,-7842.1,-2031.95,-7841.91], // mw93B
 [491.07,-7841.71,491.19,-7842.3], // yorkville24
 [-2074.63,-7839.59,-2072.87,-7839.23], // mw93C
 [-1556.22,-7792.18,-1555.72,-7792.51], // mw91A
 [179.5,-7662.39,179.46,-7662.99], // yorkville19
 [-1501.43,-7476.53,-1501.75,-7477.48], // mw87A
 [-521.39,-7458.23,-521.58,-7458.8], // carnegie86
 [-1962.67,-7367.42,-1962.99,-7368.37], // mw87B
 [220.52,-7274.11,221.09,-7274.3], // yorkville35
 [-1492.33,-7224.06,-1491.73,-7224.1], // mw85A
 [-2498.68,-7160.62,-2498.44,-7161.8], // westEndR
 [-16.17,-6994.42,-16.36,-6994.99], // yorkville
 [-1809.8,-6961.63,-1810.8,-6961.57], // ls81B
 [638.69,-6955.25,638.89,-6956.23], // yorkville3
 [-2307.5,-6930.64,-2307.76,-6931.4], // ls81D
 [-1870.94,-6876.56,-1870.35,-6876.44], // ls81B
 [-2229.98,-6774.9,-2230.28,-6775.16], // ls79C
 [639.35,-6700.12,639.09,-6700.88], // lenoxHill33
 [-1734.25,-6631.33,-1734.05,-6632.31], // ls77B
 [-233.41,-6596.81,-234.19,-6596.97], // madisonNorth14
 [-332.1,-6557.98,-332.18,-6559.18], // madisonNorth12
 [-2265.92,-6516.95,-2265.68,-6518.13], // ls77D
 [-2270.09,-6435.96,-2270.68,-6436.08], // ls75D
 [-387.42,-6433.27,-387.99,-6433.08], // madisonNorth11
 [-2326.01,-6351.25,-2324.3,-6351.82], // ls75D
 [-2353.69,-6349.43,-2352.51,-6349.19], // ls75D
 [-61.98,-6223,-62.76,-6223.16], // lenoxHill22
 [-208.87,-6214.92,-209.06,-6215.49], // madisonNorth26
 [-2259.96,-6194.38,-2260.34,-6195.52], // ls73D
 [-2343.31,-6095.63,-2342.11,-6095.71], // ls71D
 [-1626.18,-5901.43,-1624.47,-5902], // ls69A
 [-445.34,-5896.34,-444.75,-5896.22], // madisonNorth33
 [-1543.1,-5827.12,-1542.6,-5827.45], // ls67A
 [-1570.32,-5745.76,-1570.87,-5746.59], // ls67A
 [630.95,-5725.39,630.51,-5726.06], // lenoxHill8
 [-27.87,-5674.36,-28.66,-5673.46], // lenoxHill6
 [-1450,-5514.58,-1450.57,-5514.39], // ls63A
 [-244.61,-5431.53,-244.94,-5432.03], // madisonNorth58
 [-1868.13,-5324.83,-1868.32,-5325.4], // wbStreets43
 [314.85,-5306.31,314.72,-5306.69], // lenoxHill1
 [178.91,-5298.14,179.07,-5298.92], // lenoxHill
 [558.34,-5242.94,558.21,-5243.32], // eastSide12
 [536.69,-4990.06,536.5,-4990.63], // eastSide16
 [547.27,-4672.84,547.23,-4673.44], // eastSide35
 [478.3,-4507.74,475.31,-4507.55], // eastSide40
 [-1318.91,-4474.12,-1318.75,-4474.9], // garmentWest77
 [444.43,-4346.46,444.4,-4346.86], // eastSide41
 [276.52,-4336.17,278.61,-4336.87], // eastSide31
 [322.25,-4179.74,321.07,-4179.98], // eastSide33
 [72.89,-4070.06,72.56,-4070.56], // eastSide46
 [-2242.17,-3777.48,-2242.25,-3778.68], // garmentWest115
 [99.28,-3650.76,98.52,-3650.5], // eastSide50
 [214.52,-3606.08,214.26,-3606.84], // eastSide51
 [596.42,-3550.82,599.61,-3551.02], // eastSide70
 [112.87,-3433.91,112.15,-3434.27], // eastSide53
 [325.66,-3376.22,325.63,-3376.62], // eastSide68
 [176.14,-3367.62,175.48,-3368.62], // eastSide55
 [-763.46,-2981.68,-763.06,-2981.71], // midtownSouth24
 [-1866.99,-2675.3,-1867.89,-2675.74], // midtownSouth5
 [-1046.69,-2491.85,-1047.35,-2492.85], // midtownSouth16
 [-728.68,-1957.26,-730.11,-1957.97], // chelseaWest66
 [-1649.05,-1898.61,-1650.9,-1898.98], // chelseaWest10
 [1449.82,-1850.63,1450.22,-1850.66], // gramercy32
 [1188.02,-1598.76,1188.46,-1599.66], // eastRiverSouth79
 [478.34,-1553.89,478.31,-1554.29], // secondAve1
 [-158.1,-1432.43,-157.66,-1433.33], // greenwich9
 [-1044.49,-1367.43,-1044.75,-1368.19], // christopherStreet-13_-17
 [-1281.21,-1298.45,-1281.96,-1299.11], // christopherStreet-16_-16
 [-1120.67,-1290.1,-1121.27,-1290.63], // christopherStreet-14_-16
 [-1263.59,-1227.72,-1263.92,-1228.22], // christopherStreet-16_-15
 [-998.79,-1127.12,-999.09,-1127.38], // villageWest10
 [-1182.31,-1120.38,-1181.31,-1121.04], // christopherStreet-15_-14
 [-1205.21,-1082.43,-1205.98,-1084.7], // christopherStreet-15_-14
 [-986.85,-1037.82,-987.62,-1038.99], // perry
 [-936.97,-983.87,-937.42,-984.27], // villageWest8
 [-944.91,-976.12,-945.36,-976.52], // bleeckerNorth
 [-978.84,-842.5,-979.28,-843.17], // villageWest6
 [-881.96,-834.99,-883.21,-835.61], // villageWest14
 [-928.46,-790.17,-929.36,-790.96], // villageWest7
 [542.2,-784.9,541.9,-785.16], // secondAve31
 [-1204.74,-624,-1205.99,-624.62], // christopherStreet-15_-8
 [1337.61,-612.22,1336.94,-611.78], // essex42
 [-1010.55,-593.61,-1010.59,-594.21], // christopherStreet-13_-8
 [-579.14,-536.49,-579.54,-536.46], // christopherStreet-7_-7
 [1328.36,-534.31,1329.12,-534.57], // essex43
 [1311.05,-530.99,1311.21,-531.77], // essex43
 [1296.86,-528.26,1296.53,-528.76], // essex32
 [1109,-352.14,1108.81,-352.71], // essex33
 [1297.25,-135.13,1297.51,-134.37], // essex38
 [846.39,-101.36,846.06,-101.14], // essex9
 [1790.71,11.13,1790.11,10.6], // eastRiverSouth4
 [993.56,50.88,993.52,50.28], // essex21
 [968.46,54.53,968.43,54.13], // essex21
 [461.61,277.15,461.69,276.76], // twoBridges13
 [-639.81,311.01,-639.65,310.23], // hudsonSquare67
 [909.11,545.59,908.16,545.91], // twoBridges37
 [-506.24,1422.69,-505.44,1422.64], // veseyPlaza, bronze canopy
 [-401.15,-3753.22,-400.52,-3753.26], // library, terrace wall
]){
 const key=160*(floor(row[0]/160)*2048+floor(row[1]/160))
 let rows=stemFits.get(key)
 if(!rows)stemFits.set(key,rows=[])
 rows.push(row)
}
function treeMoves(x,z){return stemFits.get(x*2048+z)}
window.CityCurbside.treeMoves=treeMoves
// The playground overlay is joined against the original survey. Retain
// provenance for the few fitted rows, and only while their fit is intact.
const sources=new WeakMap()
function setOut(row,x,z){
 const fitted=[x,z,...row.slice(2)]
 sources.set(fitted,{row,x,z})
 return fitted
}
window.CityCurbside.surveyRow=function(row){
 const fit=sources.get(row)
 return fit&&row[0]===fit.x&&row[1]===fit.z?fit.row:row
}
window.CityCurbside.fitSurvey=function(c){
 // MTA 2024, station 411. The stair in Municipal Plaza South falls
 // inside the paved island and was dropped by the roadside filter.
 // Preserve a future survey row in preference to this measured point.
 if(c.id==='2_6'){
   const d=c.data.d,x=399.05,z=1097.30
   if(d?.f&&!d.f.some(row=>row[2]==='subway'&&Math.hypot(row[0]-x,row[1]-z)<3.5)){
     const stair=[x,z,'subway',.758,['Brooklyn Bridge-City Hall/Chambers St','4 5 6 J Z',1]]
     c.data={...c.data,d:{...d,f:[...d.f,stair]}}
   }
 }
 const moves=treeMoves(c.x,c.z)
 if(moves&&c.data.d?.t){
   const d=c.data.d
   let t
   for(const [x,z,X,Z] of moves){
     const i=d.t.findIndex(row=>row[0]===x&&row[1]===z)
     if(i<0)continue
     t??=d.t.slice()
     t[i]=setOut(d.t[i],X,Z)
   }
   if(t)c.data={...c.data,d:{...d,t}}
 }
 const fixtures=vergeFits.get(c.id),d=c.data.d
 if(!fixtures||!d?.f)return
 let f
 for(const [type,x,z,X,Z] of fixtures){
   const i=d.f.findIndex(row=>row[0]===x&&row[1]===z&&row[2]===type)
   if(i<0)continue
   f??=d.f.slice()
   f[i]=setOut(d.f[i],X,Z)
 }
 if(f)c.data={...c.data,d:{...d,f}}
}
if(typeof module!=='undefined'&&module.exports)module.exports={plan,build,material,decode,reports,perimeter,onBoundary}
})()

