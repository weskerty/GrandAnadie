'use strict'
// Highlight real footprints selected by the active landmark registry. Unused
// BINs in scripts and the polygons for parks or bridges do not count. The
// SoHo core and surrounding loft blocks have separate surveyed shells.
window.CityCoverage=(k,meta,redraw)=>{
 const toggle=document.getElementById('coverage'),legend=document.getElementById('detailKey')
 if(!toggle||!legend||!meta.buildingCount)return
 let enabled=false,index,areas,request,pointer,outline
 const number=n=>n.toLocaleString('en-US')
 const chart=document.getElementById('paper')
 const texts=document.createElement('span'),name=document.createElement('strong'),counts=document.createElement('span')
 const percent=document.createElement('b')
 texts.className='coverageText';percent.className='coverageShare'
 const shops=document.createElement('span')
 texts.append(name,counts,shops)
 legend.replaceChildren(texts,percent)
 legend.title='Counts unique city buildings with district models or SoHo lofts. Detail varies. Areas follow NYC’s 2020 statistical areas and the borough outline for Marble Hill.'
 function label(row){
   if(outline===row&&name.textContent)return
   outline=row
   const q=row||index
   name.textContent=row?row.label:'Manhattan'
   counts.textContent=number(q.count)+' of '+number(q.total)+' buildings use district models'
   shops.textContent=q.doors?number(q.doors)+' mapped walk-in'+(q.doors===1?'':'s'):'No mapped walk-ins'
   percent.textContent=(100*q.count/q.total).toFixed(1)+'%'
 }
 async function boundaries(entries){
   const res=await fetch('data/areas.bin')
   if(!res.ok)return
   const all=await new Response(res.body.pipeThrough(new DecompressionStream('deflate'))).json()
   const data=all.filter(r=>r.rings.length&&r.ids.length).map(({label,ids,rings,code})=>{
     const path=new Path2D()
     const shapes=rings.map(part=>{
       for(const loop of part){
         path.moveTo(...loop[0]);for(let i=1;i<loop.length;i++)path.lineTo(...loop[i])
         path.closePath()
       }
       return {part,box:CityGeo.bbox(part[0])}
     })
     const count=ids.reduce((s,id)=>s+Number(entries.has(String(id))),0)
     return {code,label:label.replace(/-/g,' · ').replace(/ \(Central\)$/,' · Central'),count,total:ids.length,doors:0,shapes,path}
   })
   if(all.reduce((s,r)=>s+r.ids.length,0)!==meta.buildingCount)return
   areas=data
   const assigned=new Map()
   for(let i=0;i<all.length;i++){
     const area=areas.find(d=>d.code===all[i].code)
     if(area)for(const id of all[i].ids)assigned.set(String(id),area)
   }
   for(const p of k.portals?.list||[]){
     const a=assigned.get(String(p.id))||areaAt(p.x,p.z)
     if(a)a.doors++
   }
   if(enabled)redraw()
 }
 function areaAt(x,z){
   if(!areas)return null
   for(let a of areas)for(let {part,box:[l,t,r,b]}of a.shapes){
     if(x<l||x>r||z<t||z>b||!CityGeo.contains(part[0],x,z))continue
     if(!part.slice(1).some(q=>CityGeo.contains(q,x,z)))return a
   }
   return null
 }
 let focus
 function point(u,v){
   if(!enabled)return
   const before=focus
   pointer=u==null?null:[u,v]
   focus=pointer?areaAt(u,v):null
   if(focus!==before&&areas)redraw()
 }
 chart?.addEventListener('pointerleave',()=>point())

 function prepare(){
  const entries=new Map(),cells=new Map(),ids=k.world.marks.skip
  for(const id of ids){
    const record=meta.places[id]
    if(record?.p?.length>=3&&!record.outside)entries.set(''+id,record.p)
  }
  for(const b of k.survey.hero.concat(k.survey.lots)){
    const r=meta.shell[b.id]
    if(r?.length>=3)entries.set(''+b.id,r)
  }
  for(const ring of entries.values()){
    const [x,z]=ring[0],id=Math.floor(x/400)*65536+Math.floor(z/400)
    if(!cells.has(id))cells.set(id,{p:new Path2D(),l:x,r:x,t:z,b:z,n:0})
    const s=cells.get(id),p=s.p
    p.moveTo(x,z)
    for(let i=1;i<ring.length;i++){
      const [a,b]=ring[i]
      p.lineTo(a,b);s.l=Math.min(s.l,a);s.r=Math.max(s.r,a);s.b=Math.max(s.b,b);s.t=Math.min(s.t,b)
    }
    p.closePath();s.n++
  }
  const count=entries.size,total=meta.buildingCount
  request??=boundaries(entries).catch(()=>{})
  return {count,total,doors:k.portals?.list?.length||0,parts:[...cells.values()]}
 }
 function paint(ctx,x,z,scale,w,h){
   if(!enabled)return
   const hw=w*.5/scale,hh=h*.5/scale
   ctx.save()
   ctx.fillStyle=scale>.17?'#b1461bb8':'#a83c0de8'
   ctx.strokeStyle=scale>.17?'#94401e':'#ac420f'
   ctx.lineWidth=(scale>.17?.47:scale>.079?.63:1.12)/scale
   ctx.lineJoin='round'
   for(const s of index.parts){
      if(s.r<x-hw||s.l>x+hw||s.b<z-hh||s.t>z+hh)continue
      ctx.fill(s.p);ctx.stroke(s.p)
   }
   const row=pointer?areaAt(...pointer):scale>.08?areaAt(x,z):null
   label(row)
   if(row){
     ctx.fillStyle='#f6ba571d';ctx.fill(row.path,'evenodd')
     ctx.lineWidth=2.6/scale;ctx.strokeStyle='#fff8eae3';ctx.stroke(row.path)
     ctx.lineWidth=1.1/scale;ctx.strokeStyle='#214036dd';ctx.stroke(row.path)
   }
   ctx.restore()
 }
 const areasLabels={
   'INWOOD':-1,'WASHINGTON HEIGHTS':1,'HARLEM':-1,'EAST HARLEM':1,'UPPER WEST SIDE':-1,'UPPER EAST SIDE':1,
   'MIDTOWN':1,'CHELSEA':-1,'WEST VILLAGE':-1,'SOHO':1,'LOWER EAST SIDE':1,'FINANCIAL DISTRICT':-1
 }
 function regions(ctx,districts,coord,W,H,scale){
   const last={1:-100,'-1':-100}
   const small=H<450||W<475
   ctx.save()
   ctx.font='600 '+(small?'9':'10')+'px Segoe UI, sans-serif'
   ctx.lineWidth=.8
   for(const [name,x,z] of districts){
     const side=areasLabels[name]
     if(!side)continue
     const [u,v]=coord(x,z)
     if(u<2||v<57||u>W-2||v>H-57)continue
     if(small&&['EAST HARLEM','WEST VILLAGE','LOWER EAST SIDE','CHELSEA'].includes(name))continue
     const w=ctx.measureText(name).width
     const x2=side<0?Math.max(8+w,W*.5-Math.min(.27*W,scale*3440+24)):Math.min(W-w-8,W*.5+Math.min(.27*W,scale*3210+10))
     let y2=Math.max(v,last[side]+(small?14:25))
     if((x2-u)*side<16||y2>H-50||side>0&&y2>H-142&&x2+w>W-62)continue
     ctx.strokeStyle='#4264649c'
     ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x2-side*15,v);ctx.lineTo(x2-side*5,y2);ctx.stroke()
     ctx.textAlign=side<0?'right':'left'
     ctx.fillStyle='#233c3e';ctx.fillText(name,x2,y2)
     last[side]=y2
   }
   ctx.restore()
 }
 function change(){
   pointer=null;focus=null
   enabled=!enabled
   if(enabled)index??=prepare()
   toggle.setAttribute('aria-pressed',String(enabled));legend.hidden=!enabled
   redraw()
 }
 toggle.hidden=false;toggle.onclick=change
 return {paint,regions,change,point,areaAt,get region(){return outline?.code},get visible(){return enabled},get count(){return (index??=prepare()).count},total:meta.buildingCount}
}

