'use strict'
// Only explicit map / activity jumps use a curtain. Crossing a cell during
// normal play must never hide the scene or stall a moving vehicle.
window.CityArrival=function(k,nav,reveal=false){
 const box=document.createElement('section')
 box.id='arrival'
 box.setAttribute('role','status')
 box.setAttribute('aria-live','polite')
 box.hidden=true
 box.innerHTML='<div><canvas width="1000" height="324" aria-hidden="true"></canvas><small></small><h2></h2><div class="arrival-track"><i></i></div><p></p></div>'
 document.body.append(box)
 const title=box.querySelector('h2'),region=box.querySelector('small')
 const ink=box.querySelector('canvas'),bar=box.querySelector('i'),stage=box.querySelector('p')
 let trip=null,peak=0
 function paint(x0,z0,x,z){
   const c=ink.getContext('2d',{willReadFrequently:true})
   if(!c)return
   const u=(x,z)=>250-(z+6500)*.0179,v=(x,z)=>82+(x+800)*.0179
   c.setTransform(2,0,0,2,0,0)
   c.clearRect(0,0,500,162)
   c.beginPath()
   for(const ring of k.survey.city.shore){
     let move=true
     for(const a of ring){
       const px=u(a[0],a[1]),py=v(a[0],a[1])
       if(move)c.moveTo(px,py);else c.lineTo(px,py)
       move=false
     }
     c.closePath()
   }
   c.save()
   c.lineWidth=.75;c.strokeStyle='#99b0a0';c.fillStyle='#3b554d'
   c.fill();c.stroke();c.clip()
   const streets=k.directory.streets?.()
   if(streets){
     c.transform(0,.0179,-.0179,0,u(0,0),v(0,0))
     c.lineWidth=22;c.strokeStyle='#84a69388';c.stroke(streets)
   }
   c.restore()
   const x1=u(x0,z0),y1=v(x0,z0),x2=u(x,z),y2=v(x,z)
   const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill()}
   if(Math.hypot(x2-x1,y2-y1)>14){
     c.beginPath();c.moveTo(x1,y1)
     c.quadraticCurveTo((x1+x2)*.5,Math.min(y1,y2)-Math.min(36,Math.abs(x1-x2)*.19),x2,y2)
     c.setLineDash([2,3]);c.lineWidth=1.35;c.strokeStyle='#f3d695';c.stroke();c.setLineDash([])
     dot(x1,y1,3.2,'#13231d');dot(x1,y1,1.95,'#faf3d9')
   }
   dot(x2,y2,12,'#ffd68829');dot(x2,y2,6.3,'#13231d');dot(x2,y2,4.55,'#ffdc8e')
 }
 function take(label,area,go,force=false){
   const {x,y,z}=k.eye,previous=trip
   const ok=go()
   if(!ok)return ok
   // A second jump can replace a destination before we ever built
   // anything there. In that case the old eye is not warm ground.
   const distance=Math.hypot(k.eye.x-x,k.eye.z-z)
   const vertical=Math.abs(k.eye.y-y)
   const redirect=!!previous&&!previous.settled
   if(!trip&&!force&&distance<105&&vertical<96)return ok
   trip?.driverViews?.(null)
   trip?.gate?.dispose?.()
   trip?.panels?.(null)
   k.pipeline?.abort?.()
   box.classList.remove('preview')
   trip={start:performance.now(),previous:0,worked:0,steps:0,steady:0,n:0,settled:false,preparing:false,force}
   // A free-flight landing can have travelled kilometres but measures
   // zero horizontal jump from the aircraft. Warm the sidewalk too.
   if((force||distance>310||vertical>162||redirect||k.pipeline?.stats?.scope==='city')&&k.pipeline?.arrive){
     k.pipeline.arrive(k.eye.x,k.eye.z,force)
     trip.preparing=k.pipeline.busy
   }
   peak=1
   nav.keys.clear()
   region.textContent=area&&area!==label?area:'Manhattan'
   title.textContent=label||'New York City'
   stage.textContent='Loading streets'
   bar.style.transform='scaleX(0)'
   paint(x,z,k.eye.x,k.eye.z)
   window.CityHome?.arrival(box,title.textContent+' '+region.textContent)
   box.hidden=false
   return ok
 }
 function finish(){
   if(!trip)return
   if(trip.preparing)k.pipeline?.abort?.()
   trip.driverViews?.(null)
   trip.gate?.dispose?.()
   trip.panels?.(null)
   trip=null
   box.classList.remove('preview')
   nav.keys.clear()
   nav.snap()
   box.hidden=true
 }
 function frame(){
   const t=trip
   if(!t)return
   if(t.preparing){
     if(k.pipeline?.busy&&performance.now()-t.start<55000){
       // Reuse the normal six tile readers while the shader bank warms.
       // The old scene stays live until its first regular update.
       if(!t.reading){
         t.reading=true
         k.world.prefetch?.(k.eye.x,k.eye.z)
       }
       const pct=Math.min(1,k.pipeline.fraction||0)
       t.n=Math.max(t.n,.03+.31*pct)
       bar.style.transform='scaleX('+t.n.toFixed(3)+')'
       if(stage.textContent!=='Preparing the view')stage.textContent='Preparing the view'
       return
     }
     if(k.pipeline?.busy)k.pipeline.abort()
     t.start=performance.now();t.preparing=false
     return
   }
   const now=performance.now(),elapsed=now-t.start,interval=now-(t.previous||t.start)
   t.worked+=Math.min(interval,85);t.previous=now
   const work=k.world.pending(),gpu=k.prepare?.busy||0
   const nearby=k.world.nearReady(k.flying?460:225)&&(!k.playerCar||k.playerCar.active)&&
     (!t.force||!k.ensureDistrict||k.districtReady||!nav.inDistrict(k.eye.x,k.eye.z))
   peak=Math.max(work+gpu,peak)
   ++t.steps
   if(nearby&&!t.settled){
     t.settled=true
     nav.snap()
     k.shadowDirty=true
   }
   // A GPU pause may consume the entire old wall-clock allowance while
   // only a handful of frames have actually serviced the destination.
   // Require both a nearby city and a short run of delivered frames.
   const clear=nearby&&(!gpu||t.worked>5200)&&interval<92
   t.steady=clear?t.steady+1:0
   if(t.worked>=58000){finish();return}
   if(t.preview){
     t.display+=Math.min(34,interval)
     t.clearTime=interval<92?t.clearTime+interval:0
     const ok=!t.gate||t.gate()
     if(ok&&(nearby&&t.clearTime>660&&t.display>1280&&(!gpu&&work<7||t.display>3560)||t.display>7100&&t.clearTime>315)){finish();return}
     bar.style.transform='scaleX('+Math.min(.997,.934+.062*t.display/1850).toFixed(3)+')'
     return
   }
   // The plain walking/flight HUD does not depend on the landing tile.
   // Start its same 53 samples with the covered render, never during the
   // program transfer. An activity's controls still wait for placement.
   const plain=t.reading&&!t.force&&!k.playerCar&&!k.fares?.active&&
     (k.flying&&!k.passenger||nav.onFoot?.())
   if(reveal&&(nearby||plain)&&k.warmPanels){
     t.panels??=k.warmPanels()
     t.panelFrame=(t.panelFrame||0)+1
     // The car can be selected from a walk or a ride. Draw its cockpit,
     // mirrors and hood under the destination card. The car's own helper
     // protects boarding and passenger cameras and restores the saved view.
     if(t.panelFrame===4&&k.playerCar?.active)t.driverViews=nav.motor?.()?.audition?.()
     if(t.panelFrame===4)t.driverViews?.(1)
     if(t.panelFrame===17)t.driverViews?.(2)
     if(t.panelFrame===28){t.driverViews?.(null);t.driverViews=null}
     t.panels(Math.sin(Math.PI*Math.min(t.panelFrame/53,1)))
   }
   if(t.steady>=15&&t.steps>=24&&(!t.panels||t.panelFrame>=53)||t.worked>=12000){
     t.driverViews?.(null);t.driverViews=null
     t.panels?.(null);t.panels=null
     if(!reveal||t.force&&!t.settled){finish();return}
     t.preview=true;t.clearTime=0;t.display=0;t.warm=true;t.gate=(k.pipeline||k.directPrograms)?.gate?.()
     stage.textContent='Finishing the view'
     box.classList.add('preview')
     return
   }
   const left=(work+gpu)/peak
   t.n=Math.max(t.n,Math.min(nearby ? .907 : .83,.08+.8*(1-left)),nearby ? .87 : 0,t.steady ? Math.min(.929,.863+.0044*t.steady) : 0)
   bar.style.transform='scaleX('+t.n.toFixed(3)+')'
   const s=nearby?'Finishing the view':left<.45?'Preparing the neighborhood':'Loading streets'
   if(stage.textContent!==s)stage.textContent=s
 }
 // Hidden tabs and menus can suspend rAF for minutes. Require fresh
 // visible frames on return, even if a graphics probe timed out.
 let away=0
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){away=performance.now();return}
   if(away&&trip){
     const t=performance.now()
     trip.start+=t-Math.max(away,trip.start)
     trip.previous=t
     trip.clearTime=trip.steady=0
     if(trip.preview){trip.gate?.dispose?.();trip.display=0;trip.gate=(k.pipeline||k.directPrograms)?.gate?.()}
   }
   away=0
 })
 return {take,frame,finish,
   get holdPrograms(){return !!trip&&(trip.preparing||trip.worked<950)},
   get preview(){return !!trip?.preview},
   prime(){if(trip?.warm){trip.warm=false;return k.prepare?.touch?.()}},
   get preparing(){return !!trip?.preparing},get active(){return trip!==null}}
}
