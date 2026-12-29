'use strict'
// Retrofit approved PRT1 room(s) into a district's closed ground floor.
// Call once at the end of its init(k,b). Supply BINs or {id, ...adjustments}.
// The facade is cut at build time in the kit's final world coordinates, so
// the existing upper stories, ornaments, views from afar and materials survive.
;(()=>{
const {min,max,abs,sin,cos}=Math
const installed=new WeakMap(),signs=new WeakMap()
// All retained names use one small alpha-tested lettering sheet.
function lettering(k,p){
 const T=k.T,rows=signs.get(k.shared)
 if(!rows.material){
   const n=2**Math.ceil(Math.log2(Math.max(4,Math.ceil(rows.length/3)*48)))
   const map=k.tex(1024,n,g=>{
     g.fillStyle='#fff4da';g.textAlign='center';g.textBaseline='middle'
     rows.forEach((q,i)=>{
       const text=(typeof q.fascia==='string'?q.fascia:q.label||'').toUpperCase()
       if(!text)return
       const y=Math.floor(i/3)*48+24,x=(i%3+.5)*340
       g.save();g.translate(x,y+1)
       g.font=q.seed%3?'bold 37px Arial':'bold 37px Georgia'
       g.scale(324/g.measureText(text).width,1)
       g.fillText(text,0,0)
       g.restore()
     })
   })
   rows.n=n;rows.material=new T.MeshBasicMaterial({map,alphaTest:.34})
   rows.material.userData.noShadow=true
 }
 const idx=p.cutSign,y=Math.floor(idx/3)*48,x=idx%3*340
 const g=new T.PlaneGeometry(),height=max(.205,min(.642,p.h-p.head+.054))
 const w=min(p.w-.255,max(1.61,(p.fascia||p.label||'').length*height*.655))
 for(let i=0;i<4;i++)g.attributes.uv.setXY(i,(x+(i%2?338:2))/1024,1-(y+(i>1?46:2))/rows.n)
 k.add(g,rows.material,new T.Matrix4().makeScale(w,height,1).setPosition(0,(p.h+p.head)*.5,.321))
}
// Most of each block face is well above the doors. Keep conservative
// bounds for contiguous batches of triangles across all room cuts. As a
// triangle is clipped, every remaining fragment is still inside its bounds.
function chunks(g){
 const idx=g?.index?.array,P=g?.attributes.position?.array
 if(!P||!idx||idx.length<3072)return
 const list=[]
 for(let i=0;i<idx.length;){
   const end=min(i+384,idx.length)
   let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
   for(;i<end;i++){
     const j=3*idx[i],x=P[j],y=P[j+1],z=P[j+2]
     x0=min(x0,x);x1=max(x1,x)
     y0=min(y0,y);y1=max(y1,y)
     z0=min(z0,z);z1=max(z1,z)
   }
   list.push({end,x0,x1,y0,y1,z0,z1})
 }
 return list
}
function cut(T,mesh,p,blocks){
 const g=mesh.geometry,idx=g?.index?.array,P=g?.attributes.position?.array
 if(!idx||!P||!idx.length)return
 if(mesh.userData?.localOrigin){
   const {x,y,z}=mesh.position
   p={...p,x:p.x-x,y:p.y-y,z:p.z-z}
 }
 const w=p.w*.5-.026,L=p.y-.054,H=p.y+p.h-.053,D=p.depth-.03,d=p.cutReach??1.37
 const X=abs(p.c)*w+abs(p.s)*max(D,d),Z=abs(p.s)*w+abs(p.c)*max(D,d)
 const xl=p.x-X,xh=p.x+X,zl=p.z-Z,zh=p.z+Z,r=g.boundingSphere
 if(r&&(r.center.x+r.radius<xl||r.center.x-r.radius>xh||r.center.z+r.radius<zl||r.center.z-r.radius>zh||r.center.y-r.radius>H||r.center.y+r.radius<L))return
 let out,attrs,extra,next=g.attributes.position.count,prev=0,removed=0,spans
 const distances=[v=>v[0]+w,v=>w-v[0],v=>v[1]-L,v=>H-v[1],v=>v[2]+D,v=>d-v[2]]
 function split(a,b,t){
   let pt=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,-1]
   for(let k=0;k<attrs.length;k++){
     const {array,itemSize:n}=attrs[k][1]
     for(let j=0;j<n;j++){
       const l=pt.length
       const v=a.length>4?a[l]:array[a[3]*n+j],q=b.length>4?b[l]:array[b[3]*n+j]
       pt.push(v+(q-v)*t)
     }
   }
   return pt
 }
 function emit(v){
   if(v[3]>=0)return v[3]
   let o=4
   for(let k=0;k<attrs.length;k++)for(let j=0;j<attrs[k][1].itemSize;j++)extra[k].push(v[o++])
   return v[3]=next++
 }
 // Subtract a doorway-sized cuboid from individual triangles. Keep any
 // pieces that leave the box, then discard the last polygon still inside.
 function subtract(start,end){
   for(let i=start;i<end;i+=3){
     const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
     // A portal typically crosses only a few of the facade triangles.
     // Reject separated triples before allocating vertices or a ring.
     const ay=P[a+1],by=P[b+1],cy=P[c+1]
     if(ay>=H&&by>=H&&cy>=H||ay<=L&&by<=L&&cy<=L)continue
     const ax=P[a],bx=P[b],cx=P[c]
     if(ax>=xh&&bx>=xh&&cx>=xh||ax<=xl&&bx<=xl&&cx<=xl)continue
     const az=P[a+2],bz=P[b+2],cz=P[c+2]
     if(az>=zh&&bz>=zh&&cz>=zh||az<=zl&&bz<=zl&&cz<=zl)continue
     const x0=ax-p.x,z0=az-p.z,x1=bx-p.x,z1=bz-p.z,x2=cx-p.x,z2=cz-p.z
     const u0=p.c*x0-p.s*z0,u1=p.c*x1-p.s*z1,u2=p.c*x2-p.s*z2
     if(u0>=w&&u1>=w&&u2>=w||u0<=-w&&u1<=-w&&u2<=-w)continue
     const v0=p.s*x0+p.c*z0,v1=p.s*x1+p.c*z1,v2=p.s*x2+p.c*z2
     if(v0>=d&&v1>=d&&v2>=d||v0<=-D&&v1<=-D&&v2<=-D)continue
     let ring=[[u0,ay,v0,idx[i]],[u1,by,v1,idx[i+1]],[u2,cy,v2,idx[i+2]]]
     if(!out){out=[];spans=[];attrs=Object.entries(g.attributes);extra=attrs.map(()=>[])}
     if(prev<i)spans.push(prev,i,out.length)
     removed+=3
     prev=i+3
     for(const fn of distances){
       if(!ring.length)break
       let inside=true
       for(let t=0;t<ring.length;t++)if(fn(ring[t])<0){inside=false;break}
       if(inside)continue
       const keep=[],rest=[]
       let last=ring[ring.length-1],before=fn(last)
       for(const v of ring){
         let now=fn(v)
         if((now<0)!==(before<0)){
           const pt=split(last,v,before/(before-now))
           keep.push(pt);rest.push(pt)
         }
         ;(now<0?keep:rest).push(v)
         before=now;last=v
       }
       for(let j=2;j<keep.length;j++)out.push(emit(keep[0]),emit(keep[j-1]),emit(keep[j]))
       ring=rest
     }
   }
 }
 if(blocks){
   let start=0
   for(const q of blocks){
     const end=q.end
     if(q.y0<H&&q.y1>L&&q.x0<xh&&q.x1>xl&&q.z0<zh&&q.z1>zl)subtract(start,end)
     if(out)q.end=end-removed+out.length
     start=end
   }
 }else subtract(0,idx.length)
 if(!out)return
 // Copy untouched index spans directly. The original ordering matters
 // for transparent storefronts and any later cut through the same wall.
 const Index=next>=65535?Uint32Array:Uint16Array
 const result=new Index(idx.length-removed+out.length)
 spans.push(prev,idx.length,out.length)
 let at=0,src=0
 for(let j=0;j<spans.length;j+=3){
   const from=spans[j],to=spans[j+1],stop=spans[j+2]
   while(src<stop)result[at++]=out[src++]
   result.set(idx.subarray(from,to),at)
   at+=to-from
 }
 for(let k=0;k<attrs.length;k++){
   const [name,attr]=attrs[k]
   if(!extra[k].length)continue
   const vals=new attr.array.constructor(attr.array.length+extra[k].length)
   vals.set(attr.array);vals.set(extra[k],attr.array.length)
   g.setAttribute(name,new T.BufferAttribute(vals,attr.itemSize,attr.normalized))
 }
 g.setIndex(new T.BufferAttribute(result,1))
}
window.CityDoorCut=function(k,b,site,requests){
 if(!k.originalPortals?.byBin||!window.CityShopRooms||!requests?.length)return []
 const prev=installed.get(site)||{build:site.build,walk:site.walk,block:site.block}
 installed.set(site,prev)
 const rooms=[],dy=site.absoluteY?0:k.height(b.x,b.z),c=cos(b.ry),s=sin(b.ry)
 const ignore=new Set((site.ignoreBins||[]).map(String))
 for(let v of requests){
   const q=typeof v==='object'?v:{id:v},id=String(q.id)
   const source=k.originalPortals.byBin(id),poly=b.members[id]
   if(!source||!poly)continue
   const p={...source,...q,id,landmark:true}
   p.c=cos(p.ry);p.s=sin(p.ry)
   p.walls=CityShopRooms.walls(p)
   p.label=q.label||q.name||p.label
   p.name=q.name||q.label||p.name
   p.floorOffset=p.y-dy
   p.outerRing=poly
   if(!signs.has(k.shared))signs.set(k.shared,[])
   if(p.fascia!==false)p.cutSign=signs.get(k.shared).push(p)-1
   ignore.add(id)
   rooms.push(p)
   ;(k.landmarkRetail??=[]).push(p)
 }
 if(!rooms.length)return []
 site.ignoreBins=[...ignore]
 function hit(u,v,blocking){
   const x=b.x+c*u+s*v,z=b.z-s*u+c*v
   for(const p of rooms){
     const a=x-p.x,d=z-p.z
     if(abs(a)<p.depth+p.w&&abs(d)<p.depth+p.w){
       const X=p.c*a-p.s*d,V=p.s*a+p.c*d
       if(abs(X)<p.w*.5&&V>=-p.depth&&V<=.04){
         if(!blocking)return p.floorOffset
         if(V>-.221)return abs(X)>.535
         return abs(X)>p.w*.5-.19||V<.21-p.depth||p.walls.some(([l,t,r,b])=>X>l-.164&&X<r+.164&&V>t-.164&&V<b+.164)
       }
       if(V>.04&&V<max(.28,p.gap+.167,p.stairs?.run||0)&&abs(X)<.845){
         if(blocking)return V<.18&&abs(X)>.551
         const y=p.stairs?CityPortals.stepHeight(p,V):p.y-.007
         return y===undefined?null:y-dy
       }
     }
   }
   if(blocking)for(let p of rooms)if(CityGeo.contains(p.outerRing,x,z))return true
   return null
 }
 site.walk=function(u,v,y){return hit(u,v,false)??prev.walk?.call(this,u,v,y)??null}
 site.block=function(u,v,y){return hit(u,v,true)??prev.block?.call(this,u,v,y)??false}
 site.build=function(k,b,lod=0){
   if(lod!==0||!k.portals?.build)return prev.build.call(this,k,b,lod)
   k.flush()
   const index=k.parent.children.length
   prev.build.call(this,k,b,lod)
   // All of a façade's children have to finish before the first opening.
   // Door meshes join the batch only after the last cut.
   const phases=site.phased&&k.phases
   function fit(p){
     k.portals.build({room:p})
     const tint=p.trim||[0x29382e,0x58362a,0x29333c,0x732a22][p.seed%4]
     k.group(p.x,p.y,p.z,p.ry,()=>{
       const H=p.h
       if(p.fascia!==false)lettering(k,p)
       k.box(0,(p.head+H)*.5,.127,p.w+.043,H-p.head+.111,.33,tint)
       for(let s of [-1,1])k.box(s*(p.w*.5-.041),H*.5-.047,.083,.135,H+.148,.287,tint)
     })
   }
   function openFacades(){
     k.flush()
     const pieces=k.parent.children.slice(index).filter(o=>o.isMesh)
     if(!phases){
       for(const obj of pieces)for(const p of rooms)cut(k.T,obj,p)
       return k.group(0,-dy,0,0,()=>rooms.forEach(fit))
     }
     // The larger two-door blocks also benefit from a shared rejection
     // table. Divide the cold scan and individual cuts into small chunks
     // of work, leaving index/attribute replacement atomic on each mesh.
     const bounds=[],batches=[]
     let total=0,first=0,n=0
     for(let i=0;i<pieces.length;i++){
       const count=pieces[i].geometry?.index?.count||0
       if(n&&n+count>66000){batches.push([first,i]);n=0;first=i}
       n+=count;total+=count
     }
     if(first<pieces.length)batches.push([first,pieces.length])
     if(rooms.length>=3||rooms.length>1&&total>=180000){
       phases(...batches.map(([a,b])=>function facadeBounds(){
         for(let i=a;i<b;i++)bounds[i]=chunks(pieces[i].geometry)
       }))
     }
     // Visit rooms in exactly the same order for every mesh, including
     // neighbouring openings cut through a common piece of frontage.
     for(const p of rooms)phases(...batches.map(([a,b])=>function cutEntrance(){
       for(let i=a;i<b;i++)cut(k.T,pieces[i],p,bounds[i])
     }))
     k.group(0,-dy,0,0,()=>phases(...rooms.map(p=>function fitShop(){fit(p)})))
   }
   if(phases)phases(openFacades)
   else openFacades()
 }
 return rooms
}
})()
