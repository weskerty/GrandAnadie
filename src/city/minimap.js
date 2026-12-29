// Moving map for the free camera, foot, rides and journeys. The street
// atlas owns geography; only one small overscan plate is kept on the HUD.
;(()=>{
'use strict'
const {min,max,abs,cos,sin,atan2,hypot,round,floor,ceil,PI}=Math,TAU=2*PI
const clamp=(n,a,b)=>max(a,min(n,b))
const wrap=a=>atan2(sin(a),cos(a))
const styles={
  place:['#ffd992','M-5 -2L0 -5 5 -2M-5 4H5M-4 -1H4M-3 0V2.5 M0 0V2.5 M3 0V2.5'],
  garden:['#a7edb9','M0 -5L-3 -1H-2L-4 2.5H4L2 -1H3Z M0 2V5'],
  train:['#b6dafa','M-3 3H3Q4 3 4 1V-3Q4 -5 2 -5H-2Q-4 -5 -4 -3V1Q-4 3 -3 3 M-4 -1H4 M-2 1H-1.8M2 1H1.8 M-2 3L-3.5 5 M2 3L3.5 5'],
  bike:['#9be2ff','M-3.7 .2a2.35 2.35 0 1 0 .1 0 M3.8 .2a2.35 2.35 0 1 0 .1 0 M-3.8 2.4L-1.6 -1.8 1 2.4H-3.7M1 2.4L2.5 -2M2 -4H3L4 2M-2.8 -2H2.6'],
  pier:['#9be8ef','M0 -5V-3 M-3 -1V-3H3V-1 M-3 3L-5 0L0 -1L5 0L3 3 M-5 4Q-3 5 -1 4Q1 3 3 4L5 4'],
  tower:['#ffd992','M-4 5H4 M-3 5V-1H-1.5V-3H1.5V-1H3V5 M0 -3V-6 M0 1V3'],
  camera:['#ffcf9a','M-5 4V-3H-2L-1 -4H1L2 -3H5V4Z M0 -1.7a2.4 2.4 0 1 0 .1 0']
}
const groups={
 place:'met amnh guggenheim whitney rockefeller oculus moma library radio-city flatiron trinity cooper plaza carnegie federalHall stockexchange federal-hall nyse stpatrick lincoln lincoln-center apollo columbia cloisters',
 garden:'bethesda washington bryant columbus highline mall littleisland pier25 pier26 rowboat sheep-meadow strawberry-fields bow bow-bridge kerbs-landing conservatory-garden battery madison-square madison-park hudson-yards',
 train:'central penn moynihan subway tram roosevelt union-square grand-central cortlandt columbus-circle',
 pier:'pier-11 east-90-ferry east-34-ferry stuyvesant-ferry whitehall liberty-boarding ellis-landing',
 tower:'oneworld empire chrysler vanderbilt woolworth flatiron-building hearst seagram metlife un',
 camera:'times bridge vessel mott bleecker stone brooklyn-esplanade greenwich seaport canal duffy wall-street'
}
function make(k,nav){
 const root=document.createElement('aside')
 root.id='minimap';root.setAttribute('aria-label','Street map')
 root.innerHTML=`<button id="mini-open" type="button" aria-label="Explore this area on the full map" title="Explore map (G)" aria-keyshortcuts="G">
  <canvas aria-hidden="true"></canvas>
 </button>
 <button id="mini-north" type="button" aria-label="Keep north up" title="Keep north up (Y)" aria-keyshortcuts="Y"><svg viewBox="0 0 28 28"><path d="M14 2.7 9.5 14 14 12.5 18.5 14Z" fill="#f98970"/><path d="M14 25 9.5 14 14 15.6 18.5 14Z" fill="#f8f5df"/></svg><b>N</b></button>
 <button id="mini-size" type="button" aria-label="Expand minimap" aria-keyshortcuts="O" title="Expand map (O)"><svg viewBox="0 0 18 18"><path d="M2 7V2H7 M11 2H16V7 M16 11V16H11 M7 16H2V11"/></svg></button>
 <div id="mini-zoom"><button type="button" aria-label="Zoom out" aria-keyshortcuts="-" title="Zoom out (−)">−</button><button type="button" aria-label="Zoom in" aria-keyshortcuts="+" title="Zoom in (+)">+</button></div>`
 document.body.appendChild(root)
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false})
 const open=root.querySelector('#mini-open'),compass=root.querySelector('#mini-north'),size=root.querySelector('#mini-size')
 let width=0,height=0,ratio=1,large=false,scale=0,bearing=0,zoom=0
 let current=null,seq=0,working=false,busyId=0,worker=null,sync=null,survey=null,ready=false
 let redraw=true,cleared=false,changed=0,lastSent=0,turn=0,lastTime=-999,lastX=1e6,lastZ=1e6,lastAngle=0,shift=0
 let previous=null,prevGoal=null,prevLeg=-1,prevScale=0,sun=true,prevMode='',prevHeading=0
 let disposed=false
 const stats={frames:0,paints:0,atlas:0,worker:false,lastCost:0,issues:0,drawCost:0,labels:0,pois:0,journey:'',zoom:0,north:null,requests:0}
 const saved=new Map(),anchors=[],paths={},texts=new Map(),occupied=[],rivers=[]
 let orientSetting='auto'
 for(const key in styles)paths[key]=new Path2D(styles[key][1])
 const font='600 11px "Segoe UI", sans-serif',small='600 10.5px "Segoe UI", sans-serif'
 // Keep the street view uncluttered. Curated entrances and real bike
 // racks sit above the small local street labels, below the active trip.
 const places=k.directory.places
 for(const key of Object.keys(groups))for(const id of groups[key].split(' ')){
   const p=places[id]
   if(!p)continue
   anchors.push({x:p[1],z:p[2],type:key,label:p[0].split(' · ')[0],id})
 }
 const docks=k.world?.docks?.list||[]
 for(let rt of [...(k.world?.ferries?.routes||[]),...(k.world?.ferries?.riverRoutes||[])]){
    const a=[]
    for(const p of rt.path||[])if(Number.isFinite(p.x+p.z))a.push(p.x,p.z)
    if(a.length)rivers.push([rt.name,a])
 }
 function resized(w,h){
   if(w<2||h<2)return
   width=round(w);height=round(h)
   ratio=max(1.25,min(2,window.devicePixelRatio*(k.eco?1.25:1.6)))
   canvas.width=round(width*ratio);canvas.height=round(height*ratio)
   redraw=true
 }
 const observer=new ResizeObserver(entries=>{const a=entries[0].contentRect;resized(a.width,a.height)})
 observer.observe(open)
 function accept(img){
   if(disposed){img.image?.close?.();return}
   working=false
   if(img.error){stats.issues++;return}
   if(img.id!==busyId){img.image?.close?.();return}
   current?.image?.close?.()
   current=img;redraw=true;stats.paints++;stats.lastCost=img.elapsed||0
   stats.lots=img.used;stats.atlas=img.scale;stats.id=img.id
 }
 function send(packet){
   if(worker)worker.postMessage(packet)
   else if(packet.kind!=='render')sync?.feed(packet)
   else setTimeout(()=>{
     if(disposed)return
     try{accept(sync.render(packet))}catch(e){working=false;stats.issues++}
   },0)
 }
 function fallback(){
   worker?.terminate();worker=null;stats.worker=false;working=false
   if(!window.CityMiniAtlas)return
   sync=CityMiniAtlas()
   if(survey){sync.feed(survey);saved.clear();redraw=true}
 }
 try{
   if(!window.OffscreenCanvas||!window.Worker)fallback()
   else{
     worker=new Worker('city/miniAtlas.js')
     worker.onmessage=e=>e.data?.error?fallback():accept(e.data)
     worker.onerror=e=>{e.preventDefault();fallback()}
     stats.worker=true
   }
 }catch{fallback()}
 function load(r,shapes,meta){
   const roads=new Float32Array(r),q=new Float32Array(shapes)
   survey={kind:'survey',roads,shapes:q,names:meta.streets,shore:meta.shore}
   send(survey);ready=true;redraw=true
 }
 function lots(x,z,scale){
   if(!(scale>.19))return
   const live=k.world?.live
   if(!live)return
   let pack=null
   for(const cell of live.values()){
     if(!cell.data?.b||cell.dead||abs(cell.x-x)>534||abs(cell.z-z)>534)continue
     const key=floor(cell.x/160)*1024+floor(cell.z/160)
     if(saved.has(key))continue
     let b=[]
     for(const r of cell.data.b)if(r[10]?.length)b.push([r[1],r[10],r[12]])
     ;(pack||=[]).push([key,b])
     saved.set(key,1)
     if(pack.length>=3)break
   }
   if(pack){
     send({kind:'lots',lots:pack});changed++
     while(saved.size>166)saved.delete(saved.keys().next().value)
   }
 }
 function refresh(x,z,n,now,angle){
   if(!ready||working||!width||!height)return
   const dia=hypot(width,height),plate=ceil(dia*1.59/4)*4
   const old=current
   if(old&&old.night===n&&old.size===plate&&abs(Math.log(scale/old.scale))<.047){
     const dist=max(abs(x-old.x),abs(z-old.z))*scale
     if(dist<.171*dia&&(!changed||now-lastSent<300))return
   }
   if(now-lastSent<57&&old)return
   busyId=++seq
   const gain=k.eco?1.25:1.63
   const p={kind:'render',x,z,size:plate,scale,gain,night:n,id:busyId}
   working=true;changed=0;lastSent=now;stats.requests++
   send(p)
 }
 function toggleSize(){
   large=!large
   root.classList.toggle('big',large)
   size.setAttribute('aria-label',large?'Reduce minimap':'Expand minimap')
   size.setAttribute('aria-pressed',String(large))
   size.title=large?'Reduce map (O)':'Expand map (O)'
   redraw=true
 }
 function toggleNorth(){
   orientSetting=stats.north?'follow':'north'
   redraw=true
 }
 function magnify(direction){
   zoom=clamp(zoom+direction,-3,3)
   stats.zoom=zoom
   redraw=true
 }
 function command(e){
   if(e.defaultPrevented||e.repeat||e.altKey||e.metaKey||e.ctrlKey||k.driveHelp?.open||k.directory?.open||k.photo?.active||k.menu?.open||
      document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName)||document.body.matches('.choosing,.viewing,.reading,.clear'))return
   switch(e.code){
    case 'KeyY':toggleNorth();break
    case 'KeyO':toggleSize();break
    case 'Minus':case 'NumpadSubtract':magnify(-1);break
    case 'Equal':case 'NumpadAdd':magnify(1);break
    default:return
   }
   e.preventDefault()
 }
 window.addEventListener('keydown',command)
 const zoomButtons=root.querySelectorAll('#mini-zoom button')
 for(const [b,f] of [[open,()=>{nav.releaseCursor?.();k.directory.show()}],[compass,toggleNorth],[size,toggleSize],
        [zoomButtons[0],()=>magnify(-1)],[zoomButtons[1],()=>magnify(1)]]){
   b.onclick=e=>{e.preventDefault();b.blur();f()}
 }
 root.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();magnify(-Math.sign(e.deltaY))},{passive:false})
 function dot(x,y,r,fill,stroke,line=1){
   c.beginPath();c.arc(x,y,r,0,TAU)
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
 }
 function textw(s){
   let w=texts.get(s)
   if(w===undefined){if(texts.size>320)texts.clear();w=c.measureText(s).width;texts.set(s,w)}
   return w
 }
 function free(x,y,w,h,mark=true){
   if(x-w<2||x+w>width-2||y-h<2||y+h>height-2)return false
   for(const box of occupied)if(abs(box[0]-x)<w+box[2]&&abs(box[1]-y)<h+box[3])return false
   if(mark)occupied.push([x,y,w,h])
   return true
 }
 function label(s,x,y,a,col='#f4f5ee',edge='#102228ee'){
   c.save();c.translate(x,y);c.rotate(a)
   c.strokeStyle=edge;c.lineWidth=3.55;c.strokeText(s,0,0)
   c.fillStyle=col;c.fillText(s,0,0);c.restore()
 }
 function display(x,z,a,n,scale,guide,heading,cam,journey,sea){
   const d=current,follow=!n
   const lookAhead=follow?(journey==='drive'?.156:.092):0
   const X=width*.5,Y=height*(.5+lookAhead)
   const cs=cos(a),sn=sin(a),sx=scale*cs,sz=scale*sn
   // Same affine projection for streets, the route, field of view and
   // destination. The chase camera may be well behind the vehicle.
   const u=(A,B)=>X+sx*(A-x)-sz*(B-z)
   const v=(A,B)=>Y+sz*(A-x)+sx*(B-z)
   c.setTransform(ratio,0,0,ratio,0,0);c.globalAlpha=1;c.setLineDash([])
   c.lineCap='round';c.lineJoin='round'
   c.fillStyle=sea?'#143a4a':'#253a40';c.fillRect(0,0,width,height)
   const visible=d&&max(abs(d.x-x),abs(d.z-z))*d.scale<d.size*.38&&d.scale/scale<1.5
   if(visible){
      c.save();c.translate(X,Y);c.rotate(a)
      const w=d.size*scale/d.scale
      c.drawImage(d.image,(d.x-x)*scale-w*.5,(d.z-z)*scale-w*.5,w,w)
      c.restore()
   }
   c.font=font;c.textAlign='center';c.textBaseline='middle'
   occupied.length=0
   occupied.push([X,Y,17,17],[18,18,20,21],[width-16,16,16,16],[35,height-12,36,12])
   if(large)occupied.push([width-16,height-33,16,35])
   const stamp=guide&&guide.goal
   const tone=guide?.mode==='courier'?'#87f6c2':guide?.mode==='taxi'?'#ffca54':'#54deff'
   if(guide&&guide.legs&&stamp){
     const legs=guide.legs
     let length=0,limit=hypot(width,height)*1.53/scale,ax=X,ay=Y
     c.beginPath();c.moveTo(X,Y)
     let dotX=0,dotY=0,mark=false
     for(let i=guide.index;i<=guide.end&&i<legs.length&&length<limit;i++){
       const l=legs[i]
       if(!l)break
       ax=u(l[2],l[3]);ay=v(l[2],l[3])
       c.lineTo(ax,ay);length+=l[5]||0
       if(i===guide.turnIndex){dotX=ax;dotY=ay;mark=true}
     }
     c.strokeStyle='#061e33';c.lineWidth=6.8;c.stroke()
     c.strokeStyle=tone;c.lineWidth=4.25
     if(guide.mode==='walk')c.setLineDash([1,5.2])
     c.stroke();c.setLineDash([])
     if(mark&&hypot(dotX-X,dotY-Y)>13){
       dot(dotX,dotY,4.1,'#f2fbff','#077799',1.45)
       occupied.push([dotX,dotY,6,6])
     }
     if(length<limit){
       const px=u(stamp.x,stamp.z),py=v(stamp.x,stamp.z)
       if(hypot(ax-px,ay-py)>5){
         c.beginPath();c.moveTo(ax,ay);c.lineTo(px,py)
         c.strokeStyle='#081a2c';c.lineWidth=4;c.stroke()
         c.setLineDash([.8,4]);c.lineWidth=2.55;c.strokeStyle=tone;c.stroke();c.setLineDash([])
       }
     }
   }else if(sea&&rivers.length){
     let key=k.aboard?.route
     for(const [name,track] of rivers){
       if(key!==name)continue
       c.beginPath()
       for(let i=0;i<track.length;i+=2)c.lineTo(u(track[i],track[i+1]),v(track[i],track[i+1]))
       c.setLineDash([3.4,4.1]);c.lineWidth=1.74;c.strokeStyle='#b2e7fdab';c.stroke();c.setLineDash([])
     }
   }
   if(stamp||sea&&k.aboard?.next){
      const goal=stamp||k.aboard.stop||k.aboard.next
      const px=u(goal.x,goal.z),py=v(goal.x,goal.z),rx=px-X,ry=py-Y
      const mx=rx<0?X-11:width-X-11,my=ry<0?Y-19:height-Y-10
      let edge=min(1,mx/(abs(rx)+.01),my/(abs(ry)+.01))
      let tx=X+edge*rx,ty=Y+edge*ry
      if(ty<32&&(tx<34||tx>width-32)){edge*=.70;tx=X+rx*edge;ty=Y+ry*edge}
      if(large&&ty>height-65&&tx>width-33){edge*=.82;tx=X+rx*edge;ty=Y+ry*edge}
      if(hypot(rx,ry)>9){
        occupied.push([tx,ty-4,13,14])
        if(edge<.996){
          c.save();c.translate(tx,ty);c.rotate(atan2(rx,-ry))
          c.beginPath();c.moveTo(0,-9);c.lineTo(6.5,2);c.lineTo(-6.5,2);c.closePath()
          c.lineWidth=2.4;c.strokeStyle='#102a35';c.stroke();c.fillStyle=tone;c.fill();c.restore()
        }else{
          dot(tx,ty,3,tone,'#1a2e31',1.45)
          c.strokeStyle='#122425';c.lineWidth=2.75;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx,ty-10);c.stroke()
          dot(tx,ty-9,7.27,tone,'#13262f',1.91);dot(tx,ty-9,3.19,'#173642')
        }
      }
   }
   let points=0,labeled=false,cap=large?10:width<156?2:5
   function pin(x,z,type,title,small=false){
     const px=u(x,z),py=v(x,z),r=small?7.45:9.32
     if(!free(px,py,r+2,r+2))return
     const color=styles[type][0]
     dot(px,py,r+1.32,'#15232ad9')
     dot(px,py,r,color,'#071c2c',1.52)
     c.save();c.translate(px,py)
     c.lineWidth=1.32;c.strokeStyle='#132d37';c.stroke(paths[type])
     c.restore()
     points++
     if(title&&(!labeled||large)&&width>175){
        const w=textw(title),lx=px>width*.54?px-r-w*.5-4:px+r+w*.5+4
        if(free(lx,py,w*.5+1,8)){
          label(title,lx,py,0,color);labeled=true
        }
     }
   }
   if(visible){
     if(guide?.sight?.x)pin(guide.sight.x,guide.sight.z,'camera',guide.sight.label)
     if(sea)for(let s of k.world?.ferries?.landings||[])pin(s.x,s.z,'pier',s.title)
     for(const p of anchors){
       if(points===cap)break
       pin(p.x,p.z,p.type,p.label)
     }
     if(!sea&&scale>.31&&!guide?.goal&&points<cap){
       let best=null,minDist=Infinity
       for(const dock of docks){
         let dist=(dock.x-x)**2+(dock.z-z)**2
         if(dist<minDist&&dist>400&&dock.fill>0){
           best=dock;minDist=dist
         }
       }
       if(best)pin(best.x,best.z,'bike','',true)
     }
   }
   stats.pois=points
   const used=new Set()
   let count=0
   if(visible&&height>85&&scale>.1){
     c.font=large?font:small
     for(const row of d.labels){
       const id=row[4]
       if(used.has(id))continue
       let angle=wrap(row[6]+a)
       if(abs(angle)>PI*.5)angle+=PI
       const along=abs(cos(angle)),across=abs(sin(angle))
       // Favor labels that face the player, leaving one vertical avenue
       // label when it helps orient a mostly horizontal street network.
       if(!large&&along<.26&&height<133)continue
       const s=row[8],w=textw(s)
       if(w>row[7]*scale*(row[5]>64?3.9:2.6))continue
       const nx=along*(w/2+3)+across*7.7,ny=across*(w/2+3)+along*7.7
       const px=(row[0]+row[2])*.5,py=(row[1]+row[3])*.5
       const tx=u(px,py),ty=v(px,py)
       if(!free(tx,ty,nx,ny))continue
       used.add(id);count++
       label(s,tx,ty,angle,row[5]>70?'#f9f4d9':'#ebf2ef','#18292cea')
       if(count>=(large?13:width<165?2:5))break
     }
   }
   stats.labels=count
   // Field of view is independent of the direction of travel. An orbit
   // or rear-facing check keeps the arrow pointing down the road.
   c.save();c.translate(X,Y)
   c.rotate(cam+a)
   const spread=clamp(k.camera.fov*.0095,.32,.86),radius=clamp(width*.256,31,74)
   const g=c.createRadialGradient(0,0,3,0,0,radius)
   g.addColorStop(0,'#b1ffff94');g.addColorStop(1,'#7cffff00')
   c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,radius,-PI*.5-spread,-PI*.5+spread);c.fill();c.restore()
   c.save();c.translate(X,Y);c.rotate(heading+a)
   const halo=c.createRadialGradient(0,0,7,0,0,20)
   halo.addColorStop(0,'#102a3ccc');halo.addColorStop(1,'#102a3c00');dot(0,0,20,halo)
   c.beginPath();c.moveTo(0,-11);c.lineTo(7.6,7);c.lineTo(0,4);c.lineTo(-7.6,7);c.closePath()
   c.lineWidth=5;c.strokeStyle='#10212a';c.stroke();c.lineWidth=2.29;c.strokeStyle='#fffef4';c.stroke()
   c.fillStyle='#16c8cc';c.fill()
   c.beginPath();c.moveTo(0,-10.2);c.lineTo(0,4);c.lineTo(7.32,6.51);c.closePath();c.fillStyle='#038693';c.fill()
   c.restore()
   // Plotted scale in local units, true north from the rotated city grid.
   if(width>152){
     const n=[50,100,200,300,500,1000,1320,2640,5280,10560].findLast(m=>m*.3048*scale<=50)||50
     let dist=n>=5280?(n/5280)+' mi':n===1320?'¼ mi':n===2640?'½ mi':n+' ft'
     c.save();c.font='600 9.5px "Segoe UI", sans-serif'
     const w=round(n*.3048*scale),pad=c.measureText(dist).width
     c.beginPath();c.roundRect(6,height-20,13+w+pad,15,6)
     c.fillStyle='#102124cf';c.fill()
     c.fillStyle=c.strokeStyle='#e3edeb';c.textAlign='left';c.lineWidth=1.3
     c.fillText(dist,10,height-12.2);c.beginPath()
     c.moveTo(14+pad,height-14);c.lineTo(14+pad,height-11);c.lineTo(14+pad+w,height-11)
     c.lineTo(14+pad+w,height-14);c.stroke();c.restore()
   }
   const spin=round((a-CityGeo.theta)*1800/PI)/10
   if(spin!==turn){turn=spin;compass.style.setProperty('--needle',spin+'deg')}
   if(stats.north!==n){
     compass.title=n?'Follow direction (Y)':'Keep north up (Y)'
     compass.setAttribute('aria-label',n?'Follow direction':'Keep north up')
     compass.setAttribute('aria-pressed',String(n));stats.north=n
   }
 }
 function update(now){
   if(disposed||!width||!height||k.photo?.active||k.menu?.open||k.directory.open||k.driveHelp?.open)return
   if(document.body.classList.contains('clear')){cleared=true;return}
   if(cleared){redraw=true;cleared=false}
   const car=k.playerCar?.active?k.playerCar:null
   const bike=k.bikeRide?.riding?k.bikeRide.bike:null
   const transport=car||bike
   const ship=k.aboard,sea=!!ship,fly=!transport&&k.flying&&!sea
   const x=transport?.x??k.eye.x,z=transport?.z??k.eye.z
   const m=k.camera.matrixWorld.elements,cam=atan2(-m[8],m[10])
   const heading=Number.isFinite(transport?.yaw)?transport.yaw:cam
   if(!Number.isFinite(x+z+heading))return
   const guide=k.directory.guidance,mode=car?'drive':bike?'bike':sea?'water':fly?'fly':'walk'
   const n=orientSetting==='north'||orientSetting==='auto'&&!transport
   const angle=n?CityGeo.theta:-heading
   const delta=now-lastTime
   const raw=k.atmosphere?.hour??14.5
   const night=raw<6.12||raw>19.22
   const altitude=fly?max(0,k.eye.y-(k.height?.(x,z)||0)):0
     const normal=sea?.121:fly?clamp(126/(altitude+230),.049,.54):car?.434:bike?.539:.724
   const target=clamp(normal*1.46**zoom,.021,1.94)
   const teleport=abs(lastX-x)+abs(lastZ-z)>105||delta>644
   const force=redraw||teleport||prevMode!==mode||sun===night||n!==stats.north
   const moved=abs(lastX-x)+abs(lastZ-z)>.124/max(.04,scale)||
      abs(cam-lastAngle)>.0027||abs(heading-prevHeading)>.0011
   if(!force&&delta<(moved?23:144))return
   const s=performance.now()
   scale=force&&teleport||!scale?target:scale+(target-scale)*(1-Math.exp(-delta/143))
   if(abs(scale-target)<.00045)scale=target
   if(!teleport&&prevMode===mode)bearing+=wrap(angle-bearing)
   else bearing=angle
   if(!ready||changed||scale>=.206&&now-shift>105){
     if(ready&&scale>.19){lots(x,z,scale);shift=now}
   }
   refresh(x,z,night,now,bearing)
   const goal=guide?.goal,leg=guide?.index
   if(!force&&!moved&&abs(scale-prevScale)<.00033&&goal===prevGoal&&leg===prevLeg&&current===previous)return
   redraw=false
   display(x,z,bearing,n,scale,guide,heading,cam,mode,sea)
   if(!root.classList.contains('drawn')&&current)root.classList.add('drawn')
   lastX=x;lastZ=z;lastAngle=cam;prevHeading=heading;lastTime=now
   prevGoal=goal;prevLeg=leg;prevMode=mode;sun=!night;prevScale=scale;previous=current
   stats.frames++;stats.journey=guide?.mode||'';stats.drawCost=performance.now()-s
   stats.x=x;stats.z=z;stats.angle=bearing;stats.scale=scale;stats.mode=mode
 }
 const dispose=()=>{
   disposed=true;observer.disconnect()
   window.removeEventListener('keydown',command);worker?.terminate()
   current?.image?.close?.();root.remove();saved.clear()
 }
 return {load,update,dispose,stats,toggleSize,toggleNorth,magnify}
}
window.CityMinimap=make
})()
