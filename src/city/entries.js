'use strict'
// Bind the address-matched shops to their true building edge. A distant
// block has a closed facade. Its two removable triangles are retired only
// after an entire near street section has been successfully built.
window.CityEntries=function(k,plan,bytes,signs,omit){
 if(!k.height||!window.CityShopRooms||!window.CityPortals||!bytes||!signs)return
 const candidates=CityPortals(k,bytes,signs)
 if(!candidates.count&&!k.landmarkRetail?.length&&!k.retainPortals?.size)return
 const live=new Set(),stats={faces:0,open:0,close:0,near:0,miss:0}
 const custom=new Map()
 if(k.retainPortals?.size){
   k.landmarkRetail??=[]
   const assigned=new Set(k.landmarkRetail.map(p=>String(p.id)))
   for(const id of k.retainPortals){
     const p=k.originalPortals?.byBin(id)||candidates.byBin(id)
     if(p&&!assigned.has(p.id)){k.landmarkRetail.push(p);assigned.add(p.id)}
   }
 }
 for(const p of k.landmarkRetail||[]){
   p.id=String(p.id);p.landmark=true
   p.active={}
   p.c??=Math.cos(p.ry);p.s??=Math.sin(p.ry)
   p.label??=p.name||p.title;p.name??=p.label
   p.gap??=0
   // These older storefronts meet the mapped land behind the curb.
   // Split the full rise from the -19 cm land level across two stone treads.
   if(p.manual&&['1004167','1005382','1007181','1002620','1079264','1043540'].includes(p.id))p.sill=true
   p.walls??=p.manual?[]:CityShopRooms.walls(p)
   custom.set(p.id,p)
   live.add(p)
 }
 const enabled=p=>!omit.has(p.id)&&!custom.has(p.id)
 const list=candidates.list.filter(enabled).concat([...custom.values()])
 const words=new Set(['BBQ','NYC','NY','USA','II','III','IV','CVS','UPS','LLC','B&H','ATM'])
 const ordinal=(_,n,s)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th')+' '+s
 const title=s=>s.replace(/[A-Z][A-Z0-9]*/g,v=>words.has(v)?v:v[0]+v.slice(1).toLowerCase()).replace(/(['’])S\b/g,"$1s")
 for(const p of list){
    p.title??=p.id==='1029658'?'Croissant et Café':title(p.label)
    p.title=p.title.replace(/\bAt&T\b/g,'AT&T')
    p.address??=((p.num?p.num+' ':'')+p.street).replace(/\s+/g,' ').replace(/\b(\d+) (Street|Avenue)\b/g,ordinal)
    p.address=CityGeo.streetLabel(p.address)
    // Long halls and wide shops can extend well beyond one door tile.
    const span=Math.max(p.depth,p.gap+.18,p.stairs?.run||0,.49)
    p.hitX=Math.abs(p.c)*p.w*.5+Math.abs(p.s)*span+.003
    p.hitZ=Math.abs(p.s)*p.w*.5+Math.abs(p.c)*span+.003
 }
 // Door checks run on each movement sample. Keep the full rotated shop
 // envelope, stairs and approach in the index. A long store may cross
 // several 32m cells even when the doorway is in the next street.
 const cells=new Map(),detailed=new Set(),noDoors=[]
 // Some surveyed doors sit near the edge of the public room. Keep these
 // label-only limits separate from the shop's physical cut and door frame.
 // References belong to this registry only and carry no streamed geometry.
 const rooms=new WeakMap()
 const tile=(a,b)=>a*65536+b
 const local=(x,z)=>cells.get(tile(Math.floor(x/32),Math.floor(z/32)))||noDoors
 for(const p of [...custom.values(),...candidates.list.filter(enabled)]){
    let a=Math.max(24,p.hitX),b=Math.max(24,p.hitZ)
    if(p.manual){
      // Chelsea and Christopher Street measure from the frontage origin.
      // Other authored ranges already use the centre of the threshold.
      const left=p.lo??(p.left-(p.u??0)),right=p.hi??(p.right-(p.u??0))
      if(left<0&&right>0&&Number.isFinite(right-left)&&
           (Math.abs(left+p.w*.5)>.001||Math.abs(right-p.w*.5)>.001)){
        rooms.set(p,{left,right})
        const reach=Math.max(-left,right)
        a=Math.max(a,Math.abs(p.c)*reach+Math.abs(p.s)*p.depth)
        b=Math.max(b,Math.abs(p.s)*reach+Math.abs(p.c)*p.depth)
      }
    }
    if(!Number.isFinite(a+b+p.x+p.z))throw Error('Invalid door bounds '+p.id)
    for(let i=Math.floor((p.x-a)/32);i<=Math.floor((p.x+a)/32);i++)
    for(let j=Math.floor((p.z-b)/32);j<=Math.floor((p.z+b)/32);j++){
       const key=tile(i,j)
       let group=cells.get(key)
       if(!group)cells.set(key,group=[])
       group.push(p)
    }
 }
 const byBin=id=>{const p=custom.get(String(id))||candidates.byBin(id);return p&&(p.landmark||enabled(p))?p:null}
 const near=(x,z,d=16)=>{
   const places=candidates.near(x,z,d).filter(enabled)
   for(const p of d<=24?local(x,z):custom.values())if(p.landmark&&(p.x-x)**2+(p.z-z)**2<=d*d)places.push(p)
   return places
 }
 function face(id,x,z,w,y,rise){
   const p=candidates.face(id,x,z)
   if(!p||!enabled(p)||Math.abs(p.edgeW-w)>.022||Math.abs(y-p.base)>.006||p.y+p.head>y+rise-.05)return
   stats.faces++
   return p
 }
 function build(b){
    const p=b.room
    if(!p)return
    CityShopRooms(k,p,false)
    if(p.stairs)return CityPortals.stepMesh(k,p)
    // Stone doorstep where a row is set back slightly from the flag line.
    // Keep the top 8mm under the metal threshold, including on slopes.
    const d=Math.max(.25,p.gap+.145)
    k.group(p.x,p.y,p.z,p.ry,()=>{
      k.box(0,-.225,d*.5+.035,1.708,.435,d,0x928979)
      k.box(0,-.027,d+.033,1.708,.042,.029,0xbcb3a6)
      for(const side of [-1,1])k.box(side*.804,-.005,d*.5,.032,.007,d,0x4f473f)
      if(d>.58)k.box(0,-.006,d*.6,1.671,.006,.012,0x625f55)
    })
 }
 function switchRow(row,on){
   if(!row.cutouts)return
   for(const rec of row.cutouts){
     const {p,index,off,closed}=rec
     if(on){
       index.array.fill(closed[0],off,off+6)
       p.active=rec;live.add(p);stats.open++
       p.walls??=CityShopRooms.walls(p)
     }else{
       index.array.set(closed,off)
       if(p.active===rec){clear(p);live.delete(p);p.active=null;stats.close++}
     }
     index.needsUpdate=true
   }
 }
 function clear(p){
   if(!p.detail)return
   p.detail.removeFromParent()
   p.detail.traverse(o=>o.geometry?.dispose())
   p.detail=null;detailed.delete(p);stats.near--
 }
 function update(x,z,force=false){
   let best=null,range=k.eco?12.5:24
   for(const p of detailed){
     if(Math.hypot(x-p.x,z-p.z,k.eye.y-p.y-1.655)>(k.eco?19:31))clear(p)
   }
   for(const p of local(x,z)){
     if(p.detail||!live.has(p))continue
     const d=Math.hypot(x-p.x,z-p.z,k.eye.y-p.y-1.655)
     if(d<range){best=p;range=d}
   }
   if(best){
     best.detail=k.inGroup('Shop · '+best.label,()=>{
       if(!best.manual)CityShopRooms(k,best,true)
       if(best.sill)k.group(best.x,best.y,best.z,best.ry,()=>{
          k.box(0,-.216,.326,1.716,.177,.282,0x8f8575)
          k.box(0,-.120,.328,1.723,.030,.293,0xb7ab96)
          k.box(0,-.163,.125,1.684,.294,.235,0x918778)
          k.box(0,-.014,.155,1.688,.019,.206,0xbba990)
       })
     })
     detailed.add(best);stats.near++
     if(force)update(x,z,true)
   }
 }
 // Local frame at the centre of the doorway. u=right, v=out to the street.
 function site(x,z){
   for(const p of local(x,z)){
     if(!live.has(p))continue
     const a=x-p.x,b=z-p.z
     if(Math.abs(a)>p.hitX||Math.abs(b)>p.hitZ)continue
     const v=p.s*a+p.c*b
     if(v< -p.depth||v>Math.max(.49,p.gap+.18,p.stairs?.run||0))continue
     const u=p.c*a-p.s*b
     if(Math.abs(u)>p.w*.5)continue
     return {u,v,p}
   }
 }
 function floor(x,z){
   const hit=site(x,z)
   if(!hit)return
   const {p,u,v}=hit
   if(v<=.04)return p.y
   if(p.sill&&Math.abs(u)<.858&&v>.252&&v<.475)return p.y-.105
   if(p.stairs&&Math.abs(u)<.848)return CityPortals.stepHeight(p,v)
   if(Math.abs(u)<.848&&v<Math.max(.25,p.gap+.145)+.04)return p.y-.007
 }
 function valid({p,u,v}){
    if(v>0)return v>.18||Math.abs(u)<.56
    if(v>-.22&&Math.abs(u)>.535)return false
    if(Math.abs(u)>p.w*.5-.21||v<.21-p.depth)return false
    for(const [a,b,c,d] of p.walls)if(u>a-.163&&u<c+.163&&v>b-.163&&v<d+.163)return false
    return true
 }
 // Follow the actual line of sight in the local frame of each active
 // door. This avoids assigning the address of a different corner lot.
 function facing(x,z,yaw){
    const dx=Math.sin(yaw),dz=-Math.cos(yaw)
    let best=7.2,front
    if(k.flying)return
    for(const p of local(x,z)){
      if(!live.has(p))continue
      const a=x-p.x,b=z-p.z
      if(Math.abs(a)>13||Math.abs(b)>13||Math.abs(k.eye.y-p.y-1.655)>1.18)continue
      const v=p.s*a+p.c*b,den=p.s*dx+p.c*dz
      if(v<.02||den>-.42||v>best)continue
      const t=-v/den
      const u=p.c*(a+dx*t)-p.s*(b+dz*t)
      if(t>=best||Math.abs(u)>p.w*.5-.12)continue
      const room=rooms.get(p)
      if(room&&(u<room.left+.12||u>room.right-.12))continue
      best=t;front=p
    }
    if(front)return [front.title,front.address]
 }
 function atEntrance(p,x,z){
    if(!rooms.has(p))return true
    // Opening a shop bookmark should not pin its name to a neighbouring
    // building after stepping sideways, or to the air above the door.
    const a=x-p.x,b=z-p.z
    return !k.flying&&p.s*a+p.c*b>=-.12&&Math.abs(p.c*a-p.s*b)<1.18&&
       Math.abs(k.eye.y-p.y-1.655)<1.25
 }
 function address(x,z){
    const q=site(x,z)
    if(q&&q.v<-.12&&!rooms.has(q.p)&&Math.abs(k.eye.y-q.p.y-1.655)<1.25){
       return [q.p.title,q.p.address]
    }
    if(k.flying)return
    for(const p of local(x,z)){
      const room=rooms.get(p)
      if(!room||!live.has(p))continue
      const a=x-p.x,b=z-p.z,u=a*p.c-b*p.s,v=a*p.s+b*p.c
      if(v>=-.12||v<=-p.depth||u<=room.left||u>=room.right)continue
      // Follow the museum stairs and balconies, but never a flight or
      // an unrelated floor above the registered room.
      const y=k.world?.marks?.step(x,z,k.eye.y)??p.y
      if(y>=p.y-.23&&y<p.y+p.h&&Math.abs(k.eye.y-y-1.655)<.64)return [p.title,p.address]
    }
 }
 return {face,list,count:list.length,byBin,near,switchRow,build,site,valid,update,floor,address,atEntrance,facing,stats,get active(){return live.size}}
}

