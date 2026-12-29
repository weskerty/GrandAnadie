'use strict'
function controls(k){
 const {camera:cam,renderer,survey:map}=k,el=renderer.domElement,clamp=THREE.MathUtils.clamp
 const stops=[
 ['Greene',-.15,-73.2,.172,.242,68],['Prince',-2.03,-283.3,2.93,.165,67],['Spring',-2.8,-151.7,.14,.24,64],['Broome',2.75,6.32,-.67,.195,66],['Grand',-.81,122.6,.145,.192,65],
 ['Gallery',8.45,-64.05,Math.PI/2,-.025,70],['Mercer',80.55,-125.44,-.34,.195,65],['Wooster',-80.49,-240.1,2.85,.165,65]
 ]
 const bounding=[map.X[0]-map.W[0],map.X.at(-1)+map.W.at(-1),map.Z[0]-map.H[0],map.Z.at(-1)+map.H.at(-1)]
 let x=0,z=0,yaw=0,pitch=0,eye=1.65,walk=0,keys=new Set(),free=false,touch=null,active=-1
 // Read the current frame for each travel service. An open menu, a
 // disconnected pad or a switch back to keys must not retain a stick.
 function motionPad(){
   const p=window.__CS?.pal||window.CityPad
   return p?.motion?p:null
 }
 function onShift(){return keys.has('ShiftLeft')||keys.has('ShiftRight')}
 function leaned(p){return !!p&&Math.hypot(p.lx,p.ly)>.2}
 const rink=k.rink=window.CityRinkRide?.(k)
 const hoops=k.hoops=window.CityHoops?.(k)
 const rally=k.rally=window.CityRally?.(k)
 const right=Math.PI*.495,sound=citySound(k)
 let flight=false,rise=null,boost=0,landRequest=0,restoreHelp,touchdown=null
 const altitudeHint=$('alt-help'),usualHint=altitudeHint.innerHTML
 const flyButton=$('fly'),help=$('alt'),alt=$('height')
 let routeTime=0,lastStop=-1,insideCar=false
 const ride=$('ride')
 // Call buttons and landings are expressed in each building's local
 // frame. The same horizontal location can serve several different decks.
 const liftButton=$('elevator'),liftName=$('elevator-name')
 let lift=null,waiting=null,cabin=null,stopsSource,landings=[]
 // A viewer has a real standing position on the deck and an outboard
 // lens. Only move the camera to the lens. Navigation and collisions use
 // the standing point so stepping back cannot put anyone beyond the rail.
 const scopeButton=$('viewfinder'),scopeTitle=$('scope-name'),scopePower=$('scope-power')
 let scope=null,nearScope=null,viewers=[],opticsSource=null
 const consoleButton=$('karaoke'),consoleLabel=$('karaoke-name')
 let atBooth=false,boothWorld
 function offerBooth(){
   if(!consoleButton)return
   if(window.KoreaKaraoke&&k.world?.marks?.places&&k.world.marks.places!==boothWorld){
     boothWorld=k.world.marks.places
     k.karaoke?.silence?.()
     k.karaoke=window.KoreaKaraoke(k)
   }
   const box=k.karaoke
   const inside=!!box&&!coach&&!skiff&&!cycle&&!flight&&!lift&&!chooser&&!waiting&&!scope&&!nearScope&&!passenger&&!wheel&&!insideCar&&
       !k.directory?.open&&Math.abs(eye-box.y-1.655)<.48&&
       (x-box.x)**2+(z-box.z)**2<=(box.radius??1.55)**2
   if(atBooth!==inside){consoleButton.hidden=!inside;atBooth=inside}
   if(inside){
     const caption=box.label()
     if(consoleLabel.textContent!==caption)consoleLabel.textContent=caption
   }
 }
 function sing(){
   if(!atBooth||!k.karaoke||k.directory?.open)return
   k.karaoke.trigger()
   offerBooth()
 }
 if(consoleButton)consoleButton.onclick=()=>{sing();consoleButton.blur()}
 const stairButton=$('climb'),marketButton=$('market-offer'),marketText=marketButton?.querySelector('span')
 // Each house keeps an empty chair next to a checked aisle landing.
 // The seat can be solid. Movement returns to its aisle before the
 // ordinary collision step rather than nudging through the adjacent row.
 let seated=null,seatStops,seatWorld
 function chairs(){
   const list=k.world?.marks?.places
   if(!list)return []
   if(list!==seatWorld){
     seatWorld=list
     seatStops=[]
     function chair(id,owner,area='Times Square'){
       if(!owner?.seat)return
       const r=owner.seat,s=list.find(o=>o.name===r.site)
       if(!s)return
       const [u,v,h]=r.gate,[x,z]=s.toWorld(u,v),[X,Z]=s.toWorld(r.x,r.z)
       const item={id,x,z,y:s.Y+h+1.655,X,Z,Y:s.Y+r.eye,yaw:r.yaw-s.b.ry,pitch:r.pitch||0,
         name:r.name,area,fov:r.fov||71,gate:'aisle/'+id,code:'seat/'+id}
       item.button={label:'Take a seat · '+r.name,trigger:()=>sit(id)}
       seatStops.push(item)
     }
     chair('lyceum',window.LyceumPlay)
     chair('palace',window.DuffyPalace)
     chair('embassy',window.EmbassyMatch)
     chair('rise',window.RiseNY)
     chair('paramount',window.ParamountClub)
     chair('minskoff',window.MinskoffHouse)
     chair('scholastic',window.SohoScholastic,'SoHo')
     chair('scholastic-theatre',window.SohoScholastic?.theatre,'SoHo')
     chair('capital-cafe',window.SohoCapital,'SoHo')
     chair('balthazar',window.SohoBalthazar,'SoHo')
     chair('balthazar-crosby',window.SohoBalthazar?.crosby,'SoHo')
     chair('apollo',window.ApolloHouse,'Harlem')
     chair('opera',window.LincolnOpera,'Lincoln Center')
     chair('carnegie',window.CarnegieHall,'Midtown')
     chair('shack',window.MadisonOrder,'Madison Square Park')
     const playground=list.find(s=>s.name==='heckscher')
     if(playground)chair('heckscher',{seat:{
       site:'heckscher',name:'Heckscher · Pergola bench',x:30.299,z:19.636,eye:18.919,
       yaw:-1.087+playground.b.ry,pitch:.08,fov:61,gate:[29.666,19.052,17.563]
     }},'Central Park')
     chair('eleven',window.MadisonDining,'Eleven Madison Park')
     chair('rose',window.RoseBooks,'Midtown')
     chair('hayden',window.AmnhHayden,'Museum of Natural History')
     chair('tavern',{seat:window.TavernSeat},'Central Park')
     chair('brougham',window.CherryHill,'Central Park')
     chair('wagner',window.WagnerSeat,'Central Park')
     chair('hutchins',window.PilgrimHill,'Central Park')
     chair('regal',window.RegalCinema,'Union Square')
     for(const item of window.ConcordeSeats||[])chair(item.id,item,'Intrepid Museum')
     chair('garden',window.GardenBowl,'Madison Square Garden')
     chair('garden-west',window.GardenBowl?.west,'Madison Square Garden')
     chair('garden-suite',window.GardenBowl?.club,'Madison Square Garden')
   }
   return seatStops
 }
 function seatOffer(){
   for(const q of chairs())if(Math.abs(x-q.x)<1.08&&Math.abs(eye-q.y)<.277&&(q.x-x)**2+(q.z-z)**2<1.08**2){
     if(q.id==='shack'&&window.MadisonOrder?.carrying?.(k))continue
     return q.button
   }
   return null
 }
 function leaveSeat(){
   if(!seated)return
   const {q,back}=seated
   go(q.x,q.z,back.yaw,back.pitch,back.fov,q.y-1.655-(k.height?.(q.x,q.z)||0))
   history.replaceState(null,'','#'+q.gate)
 }
 const stand={label:'Stand up',trigger:leaveSeat}
 function sit(id,direct=false,atGate=false){
   const q=chairs().find(item=>item.id===id)
   if(!q)return false
   if(direct||atGate){
     go(q.x,q.z,q.yaw,q.pitch,69,q.y-1.655-(k.height?.(q.x,q.z)||0))
     if(atGate)return true
   }
   const back={x,z,eye,yaw,pitch,fov:cam.fov}
   clearSelection()
   // Sitting clears held keys. Likewise, ignore the stick used to
   // approach the chair until it returns to rest once.
   seated={q,back,waitStick:leaned(motionPad()),t:direct||matchMedia('(prefers-reduced-motion: reduce)').matches?1:0}
   k.seated=id
   x=q.X;z=q.Z;eye=q.Y;yaw=q.yaw;pitch=q.pitch;walk=0
   cam.fov=q.id==='rose'?readingFov(q.fov):q.fov;cam.updateProjectionMatrix()
   keys.clear();lastLabel='';k.shadowDirty=true;pose()
   if(!direct)history.replaceState(null,'','#'+q.code)
   return true
 }
 function seatPose(){
   // Preserve look input during the short lean down. Translate the eye
   // after resolving the floor, so the stair solver cannot raise a guest.
   const {t,back,q}=seated
   const u=1-t*t*(3-2*t)
   const turn=Math.atan2(Math.sin(back.yaw-q.yaw),Math.cos(back.yaw-q.yaw))
   cam.position.set(x+(back.x-x)*u,eye+(back.eye-eye)*u+.057*Math.sin(Math.PI*t),z+(back.z-z)*u)
   cam.rotation.set(pitch+(back.pitch-q.pitch)*u,-yaw-turn*u,0,'YXZ')
 }
 // Controls stay usable on touch devices and during pointer lock. Keep
 // the reading position independent of looking around the room.
 const reading=$('reading'),backPage=$('back-page'),nextPage=$('next-page'),newBook=$('new-book')
 function readingFov(base){
   return Math.min(109,Math.max(base,Math.atan(.527/Math.max(.01,innerWidth/innerHeight))*360/Math.PI))
 }
 addEventListener('resize',()=>{
   if(seated?.q.id==='rose'){
     cam.fov=readingFov(seated.q.fov);cam.updateProjectionMatrix()
   }
 })
 let bookCaption=''
 function bookHUD(){
   if(!reading)return
   const current=seated?.q.id==='rose'&&window.RoseBooks?.state?.(k)
   if(!current){
     if(!reading.hidden){reading.hidden=true;document.body.classList.remove('reading')}
     return
   }
   if(reading.hidden){reading.hidden=false;document.body.classList.add('reading')}
   const {title,author,spread,count,previous,next,busy}=current
   const text=title+' · '+author+' · '+spread+' / '+count
   if(bookCaption!==text){
     bookCaption=text
     $('book-title').textContent=title
     $('book-title').title=title+' · '+author
     $('book-author').textContent=author
     $('book-page').textContent=spread+' / '+count
   }
   if(backPage.disabled!==!!(busy||!previous))backPage.disabled=!!(busy||!previous)
   if(nextPage.disabled!==!!(busy||!next))nextPage.disabled=!!(busy||!next)
   if(newBook.disabled!==!!busy)newBook.disabled=!!busy
 }
 function pageAction(code){
   if(seated?.q.id!=='rose'||k.directory?.open)return
   const books=window.RoseBooks,info=books?.state?.(k)
   if(!info||info.busy)return
   if(code==='KeyB')books.change(k)
   else if(code==='ArrowLeft'?info.previous:info.next)books.turn(k,code==='ArrowLeft'?-1:1)
   bookHUD()
 }
 if(reading){
   // prepareView can complete a turn after this frame's controls pass.
   k.bookTurned=bookHUD
   for(const [button,code] of [[backPage,'ArrowLeft'],[nextPage,'ArrowRight'],[newBook,'KeyB']]){
     button.onclick=()=>{pageAction(code);button.blur()}
   }
   $('shelve').onclick=()=>{leaveSeat();bookHUD()}
 }
 let stairWay,stall
 function useStairs(){
   if(!stairWay||k.directory?.open||flight||scope||lift||passenger||wheel||insideCar)return false
   const active=stairWay.toggle(x,z,eye,yaw)
   if(active)lastLabel=''
   return active
 }
 function localActivities(){
   if(seated?.q.id==='rose'||reading&&!reading.hidden)bookHUD()
   const can=!rally?.active&&!hoops?.active&&!rink?.active&&!coach&&!skiff&&!cycle&&!flight&&!passenger&&!wheel&&!insideCar&&!lift&&!scope&&!nearScope&&!waiting&&!chooser&&!atBooth&&!k.directory?.open
   if(!stairWay&&window.CityStairGuide&&z>5000&&z<5200)stairWay=CityStairGuide(k,stairButton)
   stairWay?.update(x,z,eye,can)
   if(!marketButton)return
   const meal=seated?.q.id==='eleven'&&window.MadisonDining?.stop?.(k,x,z,eye,yaw,pitch)
   const next=seated?(meal||stand):can?(seatOffer()||(x> -162&&x<147&&z> -1957&&z< -1540&&window.UnionMarket?.stop?.(k,x,z,eye))||
      (x> -327&&x<466&&z> -1803&&z< -765&&window.StrandBooks?.stop?.(k,x,z,eye))||
     (x> -1974&&x< -1931&&z> -1797&&z< -1745&&window.ChelseaPiers?.stop?.(k,x,z,eye))||
     (x> -1077&&x< -880&&z> -3950&&z< -3720&&window.OneTimes?.stop?.(k,x,z,eye))||
     (x> -251&&x< -125&&z> -2460&&z< -2300&&window.MadisonOrder?.stop?.(k,x,z,eye))||
     (x> -603&&x< -300&&z> -3250&&z< -2910&&window.EmpireVisit?.stop?.(k,x,z,eye))||
     (x>296&&x<308&&z> -1155&&z< -1143&&window.AstorCube?.stop?.(k,x,z,eye))||
     (x>340&&x<681&&z> -1992&&z< -1625&&window.GeorgeNave?.stop?.(k,x,z,eye))||
     (x>493&&x<660&&z> -1899&&z< -1741&&window.StuyvesantSquare?.stop?.(k,x,z,eye))||
     (x> -326&&x<571&&z> -2854&&z< -1406&&window.GramercyHalls?.stop?.(k,x,z,eye))||
     k.vendorStop?.(x,z,eye,yaw,pitch)||null):null
   if(next){
     if(marketText.textContent!==next.label)marketText.textContent=next.label
     if(!stall)marketButton.hidden=false
   }else if(stall)marketButton.hidden=true
   stall=next
 }
 function shop(){
   if(!stall||k.directory?.open)return false
   stall.trigger();localActivities()
   return true
 }
 if(stairButton)stairButton.onclick=()=>{useStairs();stairButton.blur()}
 if(marketButton)marketButton.onclick=()=>{shop();marketButton.blur()}
 function scopeStops(){
   const places=k.world?.marks?.places
   if(places&&places!==opticsSource){
     opticsSource=places;viewers=[]
     for(const site of places)for(const [id,q] of (site.p.scopes||[]).entries()){
       const [X,Z]=site.toWorld(q.x,q.z),[U,V]=site.toWorld(q.aimX,q.aimZ)
       viewers.push({site,id,q,X,Z,Y:site.Y+q.y+1.655,U,V,H:site.Y+q.aimY,a:q.yaw-site.b.ry,b:q.pitch})
     }
   }
   return viewers
 }
 function offerScope(){
   if(scope)return
   let at=null
   if(!coach&&!skiff&&!cycle&&!flight&&!lift&&!chooser&&!waiting&&!passenger&&!wheel&&!insideCar&&!k.directory?.open&&eye>40){
     for(const s of scopeStops()){
       if(Math.abs(eye-s.Y)<.42&&(s.X-x)**2+(s.Z-z)**2<=(s.q.r??1.1)**2){at=s;break}
     }
   }
   if(nearScope===at)return
   nearScope=at;scopeButton.hidden=!at
   if(at)scopeTitle.textContent='Look toward '+at.q.title
 }
 function setPower(f){
   cam.fov=clamp(f,6.5,26);cam.updateProjectionMatrix()
   scopePower.textContent=(Math.tan(65*Math.PI/360)/Math.tan(cam.fov*Math.PI/360)).toFixed(1)+'×'
 }
 function scopeCode(){
   if(!scope)return ''
   return ['scope',scope.s.site.name,scope.s.id,Math.round(scope.pan*10000),Math.round(scope.tilt*10000),Math.round(cam.fov*10)].join('/')
 }
 function releaseScope(back=false){
   if(!scope)return
   const o=scope
   scope=k.scope=null;nearScope=null
   scopeButton.hidden=true;document.body.classList.remove('viewing')
   yaw=o.yaw;pitch=o.pitch;cam.fov=o.fov;cam.updateProjectionMatrix()
   walk=0;keys.clear();lastLabel='';k.shadowDirty=true
   if(back){
     pose()
     history.replaceState(null,'','#'+k.directory.viewCode())
   }
 }
 function sight(s,direct=false,pan=0,tilt=0,f=18){
   if(!s||!Number.isFinite(pan+tilt+f)||Math.abs(pan)>.735||Math.abs(tilt)>.41||f<6.5||f>26)return false
   if(direct)go(s.X,s.Z,s.a,-.126,65,s.Y-1.655-(k.height?.(s.X,s.Z)||0))
   scope=k.scope={s,yaw,pitch,fov:cam.fov,pan,tilt}
   setPower(f)
   document.body.classList.add('viewing')
   scopeButton.hidden=false;scopeTitle.textContent='Step back'
   $('scope-landmark').textContent=s.q.title
   keys.clear();walk=0;lastLabel='';k.shadowDirty=true;pose()
   if(!direct)history.replaceState(null,'','#'+scopeCode())
   return true
 }
 function aimScope(name,id,u=0,v=0,f=180){
   return sight(scopeStops().find(o=>o.site.name===name&&o.id===id),true,u*.0001,v*.0001,f*.1)
 }
 function toggleScope(){
   if(scope)releaseScope(true)
   else if(nearScope)sight(nearScope)
 }
 scopeButton.onclick=()=>{toggleScope();scopeButton.blur()}
 for(const [id,zoom] of [['scope-out',1.22],['scope-in',1/1.22]]){
   $(id).onclick=()=>{if(scope)setPower(cam.fov*zoom);$(id).blur()}
 }
 const floorPanel=$('lift-menu'),floorList=$('lift-choices'),floorCancel=$('lift-cancel')
 let chooser=null
 function closeChooser(){
   if(!chooser)return
   chooser=null;keys.clear()
   floorPanel.close()
   document.body.classList.remove('choosing')
   liftButton.hidden=!waiting
 }
 function highlight(index){
   const n=chooser.rows.length
   chooser.index=(index+n)%n
   floorList.children[chooser.index].focus({preventScroll:true})
   floorList.children[chooser.index].scrollIntoView({block:'nearest'})
 }
 function chooseFloor(row){
   if(!chooser||k.directory?.open||!chooser.rows.includes(row))return
   const valid=nearestLift()===waiting
   closeChooser()
   if(valid)boardLift(row)
   else offerLift()
 }
 function openChooser(){
   const {site,X,Z,Y,call:{bank,fromFloor}}=waiting
   const rows=liftStops().filter(s=>s.site===site&&s.call.bank===bank&&s.call.fromFloor===fromFloor&&Math.hypot(X-s.X,Z-s.Z,Y-s.Y)<.2)
     .sort((a,b)=>b.call.toFloor-a.call.toFloor)
   if(!rows.length)return
   keys.clear();touch=null;walk=0
   chooser={rows,index:0}
   $('lift-bank').textContent=bank
   $('lift-floor').textContent='Elevator  ·  Floor '+(fromFloor<0?'B'+(-fromFloor):fromFloor)
   floorList.replaceChildren()
   for(const [i,row] of rows.entries()){
     const item=document.createElement('button'),floor=document.createElement('kbd'),label=document.createElement('span')
     floor.textContent=row.call.toFloor<0?'B'+(-row.call.toFloor):row.call.toFloor;label.textContent=row.call.name
     item.type='button';item.dataset.floor=row.call.toFloor;item.append(floor,label)
     item.onfocus=()=>{if(chooser)chooser.index=i}
     item.onclick=()=>chooseFloor(row)
     floorList.append(item)
   }
   liftButton.hidden=true;document.body.classList.add('choosing')
   floorPanel.showModal()
   highlight(0)
 }
 floorCancel.onclick=closeChooser
 floorPanel.oncancel=e=>{e.preventDefault();closeChooser()}
 floorPanel.onclick=e=>{
   if(e.target!==floorPanel||document.pointerLockElement)return
   const b=floorPanel.getBoundingClientRect()
   if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)closeChooser()
 }
 function floorKey(e){
   if(!chooser)return false
   const {index,rows}=chooser,c=e.code
   if(c==='KeyG'||c==='KeyF'){closeChooser();return false}
   if(c==='Tab')return true
   e.preventDefault()
   if(c==='ArrowUp'||c==='ArrowDown'){highlight(index+(c==='ArrowUp'?-1:1));return true}
   if(e.repeat||e.altKey)return true
   if(c==='Escape'){
     closeChooser();free=false;update()
     if(document.pointerLockElement)document.exitPointerLock()
   }
   else if(c==='KeyE'||c==='Enter'||c==='NumpadEnter'||c==='Space'){
     if(document.activeElement===floorCancel)closeChooser()
     else chooseFloor(rows[index])
   }
   else if(/^(Digit|Numpad)[0-9]$/.test(c)){
     const s=rows.find(s=>String(s.call.toFloor)===c.slice(-1))
     if(s)chooseFloor(s)
   }
   return true
 }
 function liftStops(){
   const places=k.world?.marks?.places
   if(!places)return []
   if(stopsSource!==places){
     stopsSource=places;landings=[]
     for(const site of places)for(const call of site.p.lifts||[]){
       const [X,Z]=site.toWorld(call.x,call.z)
       landings.push({site,call,X,Z,Y:site.Y+call.y+1.655})
     }
   }
   return landings
 }
 function nearestLift(){
   if(rink?.active||scope||flight||insideCar||coach||skiff||cycle||k.carousel||k.tram?.riding||!k.world||k.directory?.open)return null
   let found=null,best=Infinity
   for(const s of liftStops()){
     const r=s.call.r??1.55
     if(Math.abs(eye-s.Y)>.55||Math.abs(s.X-x)>r)continue
     const d=(s.X-x)**2+(s.Z-z)**2
     if(d<=r*r&&d<best){found=s;best=d}
   }
   return found
 }
 function offerLift(){
   if(lift||!liftButton)return
   const candidate=nearestLift()
   if(waiting===candidate)return
   closeChooser()
   waiting=candidate
   liftButton.hidden=!waiting
   if(!waiting)return
   const {call}=waiting
   liftName.textContent=call.bank?'Elevator · '+call.bank:(call.openAir?'Ride ':'Elevator to ')+call.name
   if(!call.openAir&&!cabin&&window.CityLiftCabin){
     cabin=window.CityLiftCabin(k)
     cabin.prepare?.()
   }
 }
 function endLift(arrived=false){
   releaseScope()
   closeChooser()
   const q=lift
   if(!q)return
   lift=null
   if(!arrived&&q.call.openAir)q.call.progress?.(q.call.bank||q.call.glassCabin||q.call.toFloor>q.call.fromFloor?0:1)
   q.call.leave?.(arrived)
   document.body.classList.remove('in-lift')
   flyButton.disabled=false
   liftButton.hidden=true
   liftButton.style.removeProperty('--travel')
   waiting=null;lastLabel='';walk=0;keys.clear()
   k.shadowDirty=true
 }
 function useLift(){
   if(k.directory?.open||flight||insideCar||scope)return
   if(lift){
     // Finish with a short motion and an actual door opening on skip.
     if(lift.express)return
     lift.express=true
     if(lift.call.openAir){
       // Never compress a complete 360-degree turn into a fraction of a
       // second. Finish on the nearest equivalent heading without a jump.
       const remaining=(lift.turn+lift.angle)*(1-lift.progress)
       lift.skipYaw=yaw-lift.pan
       lift.skipTurn=Math.atan2(Math.sin(remaining),Math.cos(remaining))
       lift.skipAt=lift.progress
     }
     return
   }
   offerLift()
   if(!waiting)return
   if(chooser){chooseFloor(chooser.rows[chooser.index]);return}
   if(waiting.call.bank){openChooser();return}
   boardLift(waiting)
 }
 function boardLift({site,call,X,Z}){
   const to=call.to
   const [u,v]=site.toWorld(to.x,to.z),turns=call.openAir?(call.turns??0):0
   const delta=(to.yaw??(yaw+site.b.ry))-site.b.ry-yaw
   lift={site,call,x,z,eye,yaw,pitch,fov:cam.fov,X,Z,u,v,height:site.Y+1.655+to.y,
      angle:Math.atan2(Math.sin(delta),Math.cos(delta)),turn:turns*2*Math.PI,
      clock:0,seconds:Math.max(1.8,call.duration||5),progress:0,opening:1,pan:0,tilt:0}
   keys.clear();clearSelection();walk=0;lastLabel=''
   liftButton.hidden=false
   liftButton.style.setProperty('--travel','0')
   liftName.textContent=call.skipLabel||(call.openAir&&!call.bank&&!call.glassCabin?'Skip Skylift ride':'Skip elevator ride')
   flyButton.disabled=true
   document.body.classList.add('in-lift')
   call.progress?.(0)
 }
 if(liftButton)liftButton.onclick=()=>{useLift();liftButton.blur()}
 function liftStep(dt){
   const q=lift,{call}=q,to=call.to
   // Keep departure and arrival stationary while the doors move. The
   // SkyLift instead centres the visitor inside the circular rail first.
   const open=call.openAir,close=open ? .62:.64,reveal=open?0:.76
   const travel=q.seconds-close-reveal
   const phase=q.clock<close?close:q.clock<q.seconds-reveal?travel:reveal
   const rate=q.express?Math.max(1,phase/(phase===travel?(open ? .97:.59):.31)):1
   q.clock=Math.min(q.seconds,q.clock+dt*rate)
   const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
   const board=smooth(q.clock/close)
   const t=q.progress=smooth((q.clock-close)/travel)
   q.opening=open?1:1-board+smooth((q.clock-close-travel)/reveal)
   const startX=open?q.x+(q.X-q.x)*board:q.x
   const startZ=open?q.z+(q.Z-q.z)*board:q.z
   x=startX+(q.u-startX)*t;z=startZ+(q.v-startZ)*t
   eye=q.eye+(q.height-q.eye)*t
   yaw=q.yaw+(q.angle+q.turn)*t+(open?q.pan:0)
   if(open&&q.express)yaw=q.skipYaw+q.skipTurn*(t-q.skipAt)/Math.max(1e-8,1-q.skipAt)+q.pan
   pitch=clamp(q.pitch+((to.pitch??0)-q.pitch)*t+(open?q.tilt:0),-right,right)
   cam.fov=q.fov+((to.fov??q.fov)-q.fov)*t;cam.updateProjectionMatrix()
   call.progress?.(t)
   liftButton.style.setProperty('--travel',String(q.clock/q.seconds))
   if(q.clock<q.seconds)return
   // Retain the actual landing point. A directory jump can have its own
   // camera and would pull a visitor away from the door they just used.
   endLift(true)
   pose()
   if(k.directory?.viewCode)history.replaceState(null,'','#'+k.directory.viewCode())
 }
 function drawLift(){
   const q=lift
   if(!q||q.call.openAir)return
   const f=1-q.opening
   cabin?.draw(q.site.name,q.call,q.progress,q.opening,q.pan*f,q.tilt*f)
 }
 function deckLabel(){
   if(flight)return null
   if(stairWay?.active)return ['Statue of Liberty',stairWay.state().up?'Crown ascent':'Pedestal descent']
   if(lift)return [lift.call.name,lift.call.building||(lift.site.name==='empire'?'Empire State Building':'Rockefeller Center')]
   for(const s of landings){
     if(s.call.landingLabel&&Math.abs(s.Y-eye)<.34&&Math.abs(s.X-x)<11&&Math.abs(s.Z-z)<11){
       const dx=x-s.X,dz=z-s.Z,a=s.call.to.yaw-s.site.b.ry
       if(Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<3.5&&dx*Math.sin(a)-dz*Math.cos(a)<9.31)
         return [s.call.building,s.call.landingLabel]
     }
     if(Math.abs(s.Y-eye)>.68||s.call.fromFloor<60||Math.abs(s.X-x)>86||Math.abs(s.Z-z)>50)continue
     const [u,v]=s.site.toLocal(x,z)
     if(!Number.isFinite(s.site.p.walk?.(u,v,eye-s.site.Y)))continue
     const n=s.call.fromFloor,empire=s.site.name==='empire'
     if(s.call.deckLabel)return [s.call.building||s.call.name,s.call.deckLabel]
     return [s.call.openAir&&n>70?'Skylift':empire?'Empire State Building':'Top of the Rock',
       s.call.openAir&&n>70?'Rockefeller Center':n+(n===102?'nd':'th')+' floor · '+(empire?'Midtown South':'Rockefeller Center')]
   }
   return null
 }
 function syncPlatform(){
   // Copy-view links may start on a raised pod. Position the physical
   // platform before asking the normal walking solver for ground height.
   for(const {site,call:c} of liftStops()){
     if(!c.openAir||c.bank||c.glassCabin||c.to.y<=c.y)continue
     const [u,v]=site.toWorld(c.to.x,c.to.z)
     const top=Math.abs(cam.position.y-site.Y-1.655-c.to.y)<.45
     c.progress?.(top&&Math.hypot(x-u,z-v)<1.52?1:0)
   }
 }
 function exitCar(dest){
  if(!dest)return
  const deck=dest.y-1.58-(k.height?.(dest.x,dest.z)||0)
  insideCar=false
  go(dest.x,dest.z,dest.yaw,dest.pitch,67,deck)
  const code=dest.station?'roosevelt':'tram'
  if(k.directory)k.directory.select(code)
 }
 function useTram(){
  const t=k.tram
  if(!t||flight||lift||rink?.active)return
  if(t.riding){exitCar(t.exit());return}
  const index=t.near(x,z)
  if(index===-1||!t.board(index,routeTime))return
  keys.clear();lastLabel='';insideCar=false
 }
 // The regular passenger camera uses the very same sampled transform
 // as the vessel. W and S never send a rider out into the harbor.
 const transitIcon=ride.querySelector('path'),tramIcon=transitIcon.getAttribute('d')
 const boatIcon='M3 12l8-3 8 3-2 5-6 2-6-2-2-5zM5 11V6h12v5M8 6V3h6v3M11 10v8M2 19q2 2 5 0 4 2 8 0 3 2 5 0'
 let passenger=null,routeAt=0,riverStop=null
 // Le Carrousel shares the same simulation clock as the moving horses.
 // Preserve the rider's look offset, including through the wrap between
 // revolutions. The camera stays attached when the map pauses the clock.
 const wheelIcon='M2 8l9-5 9 5H2zm9-5V1M3 19h16M5 8v7m5-7v7m6-7v7M3 12l4 1m1-1 4 1m2 0 4-1M3 16h16'
 let wheel=null,wheelHosts=null,wheelPlaces=null
 // Gate, saddle and camera all use the host's local frame. The pier
 // includes the deck in the ride height. Bryant's height is site-local.
 function carousel(key){
   const places=k.world?.marks?.places
   if(!places)return null
   if(wheelPlaces!==places){
     wheelPlaces=places
     wheelHosts=Object.create(null)
     function add(id,landmark,ride,count,row,title,area,h){
       if(!ride?.rideAt)return
       const site=places.find(o=>o.name===landmark)
       if(!site)return
       wheelHosts[id]={id,site,ride,count,row,title,area,h}
     }
     add('carousel','library',window.BryantCarousel,window.BryantCarousel?.count??14,2,'Le Carrousel','Bryant Park',1.749)
     add('friedsam','friedsam',window.FriedsamCarousel,61,4,'Central Park Carousel','Central Park',2.213)
     add('pier62','chelseaCarousel',window.Pier62Carousel,33,3,'Pier 62 Carousel','Hudson River Park',5.452)
   }
   return wheelHosts[key]||null
 }
 function boarding(){
   if(lift||passenger||flight||insideCar||k.tram?.riding)return null
   const key=z< -5500?'friedsam':x< -1600?'pier62':'carousel'
   if(key==='friedsam'?(x+972.37538)**2+(z+5613.141824)**2>289:key==='pier62'?(Math.abs(x+2184)>7||Math.abs(z+2041)>7):(Math.abs(x+598)>7||Math.abs(z+3680)>7))return null
   const host=carousel(key)
   if(!host||Math.abs(eye-host.site.Y-host.h)>1.25)return null
   const [u,v]=host.site.toLocal(x,z),[a,b]=host.ride.gate
   if(key==='friedsam')return v<11.163&&(u-a)**2+(v-b)**2<3.36**2?host:null
   if(key==='pier62')return u>a-.726&&(u-a)**2+(v-b)**2<3.47**2?host:null
   return u>a-.773&&(u-a)**2+(v-b)**2<5.26**2?host:null
 }
 function wheelView(t,first=false){
   const r=wheel.ride.rideAt(t,wheel.seat)
   const a=r.yaw-wheel.site.b.ry
   ;[x,z]=wheel.site.toWorld(r.x,r.z)
   eye=wheel.site.Y+r.eye
   if(first){yaw=a;pitch=-.18;walk=0}
   else yaw+=Math.atan2(Math.sin(a-wheel.angle),Math.cos(a-wheel.angle))
   wheel.angle=a
 }
 function leaveWheel(){
   if(!wheel)return
   wheel=null;k.carousel=null
   document.body.classList.remove('on-carousel')
   transitHint(-1,'')
 }
 function rideWheel(seat=0,direct=false,key='carousel'){
   const host=direct?carousel(key):boarding()
   if(!host||!Number.isInteger(seat)||seat<0||seat>=host.count)return false
   motor?.cancel()
   leaveBike();leaveLake();leaveBus();leaveFerry();endLift();leaveWheel()
   if(k.tram?.riding){k.tram.exit();insideCar=false}
   if(flight)mode(false)
   if(!direct){
     // Board the outside animal nearest the open gate.
     const [u,v]=host.ride.gate
     let distance=Infinity
     for(let i=0;i<host.count;i+=host.row){
       const r=host.ride.rideAt(routeAt,i),d=(r.x-u)**2+(r.z-v)**2
       if(d<distance){distance=d;seat=i}
     }
   }
   wheel={...host,seat};k.carousel={seat,id:host.id}
   keys.clear();clearSelection();lastLabel=''
   document.body.classList.add('on-carousel')
   cam.fov=72;cam.updateProjectionMatrix()
   wheelView(routeAt,true);transitHint('horse','Step off '+host.title)
   k.shadowDirty=true;pose()
   if(!direct)history.replaceState(null,'','#'+rideCode())
   return true
 }
 function exitWheel(){
   if(!wheel)return
   const gate=wheel.id+'-gate'
   leaveWheel()
   k.directory.select(gate)
 }
 function landingBoat(){
   riverStop=null
   if(!k.world?.ferries?.deck||lift||k.tram?.riding||eye>35||flight&&eye>12)return ''
   if(!flight&&window.CityRiverDeck){
     const passage=k.world.ferries.boarding?.(x,z,routeAt)
     if(passage&&Math.abs(eye-1.655-passage.stop.y)<1.45){
       riverStop=passage
       return passage.id
     }
   }
   if(Math.hypot(x-410.126,z-2496.858)<71||Math.hypot(x-483.149,z-2585.704)<9)return 'whitehall:0'
   if(Math.hypot(x-67.384,z-2466.22)<47||Math.hypot(x-49.19,z-2496.12)<46||Math.hypot(x-239,z-2610)<37)return 'liberty:0'
   if(Math.hypot(x+1056,z-5109)<126)return 'liberty:1'
   if(Math.hypot(x+1325.111,z-4001.054)<46||flight&&Math.hypot(x+1241,z-4053)<82)return 'liberty:2'
   if(flight&&Math.hypot(x+339.925,z-3439.36)<69)return 'liberty:3'
   return ''
 }
 function transitHint(code,label,ferry=false){
   if(lastStop===code)return
   lastStop=code
   ride.hidden=code===-1
   ride.toggleAttribute('data-ferry',ferry)
   transitIcon.setAttribute('d',code==='cab-gate'||code==='cab-ride'?'M2 18a3 3 0 1 1 6 0 3 3 0 1 1-6 0m12 0a3 3 0 1 1 6 0 3 3 0 1 1-6 0M5 15l-2-4V5q5-4 11 0v6h4l2-3m-6 3-1 4H5m3 2h6M3 7h11M9 7v4':ferry?boatIcon:code==='horse'||code==='board-wheel'?wheelIcon:tramIcon)
   $('ride-name').textContent=label
   if(code!==2)ride.style.setProperty('--progress','0')
 }
 function leaveFerry(){
   if(!passenger)return
   const data=passenger
   data.river?.dispose()
   passenger=null;k.passenger=null;k.aboard=null
   document.body.classList.remove('on-boat','deck-walk','deck-moved')
   transitHint(-1,'')
   return data
 }
 function rideCode(){
   if(skiff?.carriage){
     const s=Math.round((skiff.state?.progress||0)*window.CherryCarriage.route.length)
     return 'ride/carriage/'+s+'/'+carriage.view
   }
   return skiff?(skiff.radio?'ride/sailboat':'ride/lake'):wheel?'ride/'+wheel.id+'/'+wheel.seat:passenger?'ride/'+passenger.id.replace(':','/'):''
 }
 function setBoatView(deck,initial=false){
   k.aboard=deck
   // On a scenic passage follow the tower in world space until the
   // player moves the mouse or steers, then leave their aim entirely
   // alone relative to the deck. Wrap through north without a jump.
   if(initial){
     const city=deck.id==='liberty:3',island=deck.id==='liberty:1'
     const site=deck.river?deck.sight:city?[37,1860,102]:deck.id==='liberty:2'?[-1336,3933,28]:
       deck.id==='whitehall:1'?null:[-1080,5088,48]
     const facing=site&&Math.atan2(site[0]-deck.x,deck.z-site[1])
     passenger.target=site&&Math.cos(facing-deck.yaw)>.24?site:null
     yaw=passenger.target?facing:deck.yaw
     pitch=deck.pitch||0;walk=0
     cam.fov=deck.river?64:city?48:island?57:deck.id==='liberty:2'?58:66
     cam.updateProjectionMatrix()
   }
   const target=passenger.target
   if(target){
     const dx=target[0]-deck.x,dz=deck.z-target[1]
     const dir=Math.atan2(dx,dz)
     if(Math.cos(dir-deck.yaw)<(deck.river?.167:-.355))passenger.target=null
     else{
       yaw+=Math.atan2(Math.sin(dir-yaw),Math.cos(dir-yaw))
       pitch=Math.min(.316,Math.atan2(target[2]-deck.y,Math.hypot(dx,dz)))
     }
   }else if(!initial){
     const d=deck.yaw-passenger.heading
     // A double-ended ferry changes helm at the dock. Do not snap the
     // viewer through half a turn when the route reverses.
     const step=Math.atan2(Math.sin(d),Math.cos(d))
     if(Math.abs(step)<.35)yaw+=step
   }
   passenger.heading=deck.yaw
   x=deck.x;z=deck.z;eye=deck.y
 }
 function sail(id,direct=false){
   const at=k.world?.ferries?.deck?.(id,routeAt,id==='liberty:1'?-1:1)
   if(!at||!Number.isFinite(at.x+at.z+at.y+at.yaw)||lift&&!direct||at.river&&!window.CityRiverDeck)return false
   leaveBike();leaveLake();leaveBus();leaveFerry();endLift();leaveWheel()
   if(k.tram?.riding){k.tram.exit();insideCar=false}
   const origin=direct?null:{x,z,eye,yaw,pitch,flight,fov:cam.fov,deck:eye-1.655-(k.height?.(x,z)||0),hash:location.hash}
   const staten=id.startsWith('whitehall:')
   const walker=at.river?null:k.world.ferries.walker?.(id,id==='liberty:1'?-1:1)
   passenger={id,origin,staten,walker,moved:false};k.passenger=id
   mode(true);clearSelection();lastLabel=''
   document.body.classList.add('on-boat')
   document.body.classList.toggle('deck-walk',!!k.world.ferries.walker&&!!window.CityDeckWalk)
   transitHint('sailing',origin?.flight?'Return to view':'Return to shore',true)
   if(at.river){
     passenger.river=window.CityRiverDeck(k,routeAt,at,riverLanding,(frame,reset)=>{
       if(!frame||!passenger)return
       setBoatView(frame,reset);pose()
     })
   }
   setBoatView(passenger.river?.initial||walker?.frame(routeAt,0,at.yaw)||at,true)
   $('fly-name').textContent='Fly'
   flyButton.setAttribute('aria-pressed','false')
   k.shadowDirty=true;pose()
   if(!direct)history.replaceState(null,'','#'+rideCode())
   return true
 }
 function riverLanding(stop){
   if(!stop?.id||!k.directory){returnFromBoat();return}
   leaveFerry()
   k.directory.select(stop.id)
 }
 function returnFromBoat(){
   const data=leaveFerry()
   if(!data)return
   const {origin:o,staten}=data
   if(!o){k.directory?.select(data.river?'pier-11':staten?'whitehall-slip':'castle-clinton');return}
   if(o.flight)fly(o.x,o.z,o.eye,o.yaw,o.pitch,o.fov)
   else go(o.x,o.z,o.yaw,o.pitch,o.fov,o.deck)
   history.replaceState(null,'',location.pathname+location.search+o.hash)
 }
 const busButton=$('bus-offer'),busLabel=busButton?.querySelector('span')
 // Bike travel uses ordinary game controls and a second orientation
 // for the player's head. Steering and looking around stay independent.
 const cycleCall=$('bike-offer'),cycleLabel=cycleCall?.querySelector('span')
 let cycle=null,bike=null,dockOffer=null
 function showBike(q){
   if(!cycleCall)return
   if(cycleCall.hidden===!!q)cycleCall.hidden=!q
   if(!q)return
   const label=q.label+(cycle&&!/dock here|dismount|return bike/i.test(q.label)?' · Dismount':'')
   if(cycleLabel.textContent!==label)cycleLabel.textContent=label
   const off=q.enabled===false
   if(cycleCall.disabled!==off)cycleCall.disabled=off
   if(cycle){
      const value=Math.round(100*clamp(q.progress||0,0,1))
      if(value!==cycle.meter){cycle.meter=value;cycleCall.style.setProperty('--pedal',String(value*.01))}
   }
 }
 function leaveBike(dismounted=false){
   bike?.finish?.()
   if(cycle||bike?.riding){
     if(!dismounted||bike.riding)bike.cancel()
     if(cycle){cam.fov=cycle.fov;cam.updateProjectionMatrix()}
     cycle=null
     document.body.classList.remove('on-bike')
     lastLabel=''
   }
   dockOffer=null;showBike()
 }
 function useBike(){
   if(!bike||flight||k.directory?.open)return false
   if(cycle){bike.request(!third&&!cycle.chase);return true}
   if(!dockOffer?.enabled||!bike.board(!third&&!dockOffer.auto))return false
   cycle={fov:cam.fov,origin:[x,z,eye,yaw,pitch]}
   dockOffer=null;keys.clear();clearSelection()
   cam.fov=76;cam.updateProjectionMatrix();walk=0
   stairWay?.release();transitHint(-1,'');lastLabel=''
   document.body.classList.add('on-bike')
   bikeAfter(0)
   return true
 }
 function cycleView(){
   if(!cycle||!bike?.riding||!window.CityCycleCamera||!window.CityCyclePortrait)return false
   bike.finish?.()
   cycle.chase=!cycle.chase
   cycle.arm??=window.CityCycleCamera(k,valid)
   cycle.arm.reset()
   if(cycle.chase){
     cycle.firstFov=cam.fov;cam.fov=62
   }else cam.fov=cycle.firstFov||76
   cam.updateProjectionMatrix()
   k.lens?.smooth?.reset()
   pose()
   return true
 }
 function chaseBike(){
   const r=bike.bike
   const outside=!!(cycle.chase&&cycle.arm.pose(r,yaw,pitch,routeAt))
   if(!!r.external!==outside){
     r.external=outside
     bike.outside(outside)
   }
 }
 if(cycleCall)cycleCall.onclick=()=>{useBike();cycleCall.blur()}
 const bellButton=$('bike-bell')
 if(bellButton)bellButton.onclick=()=>{if(cycle)bike.ring?.();bellButton.blur()}
 function bikeAfter(dt){
   if(!bike&&k.world?.docks&&window.CityBikeRide)bike=k.bikeRide=window.CityBikeRide(k)
   if(!bike||k.directory?.open)return
   if(!cycle){
     if(bike.changing){bike.depart(dt);pose()}
     const clear=!rink?.active&&!flight&&!coach&&!skiff&&!lift&&!scope&&!nearScope&&!chooser&&!waiting&&!passenger&&
       !wheel&&!insideCar&&!atBooth&&!stall&&!stairWay?.active&&!busStop&&liftButton.hidden&&ride.hidden
     dockOffer=clear?bike.near(x,eye,z):null
     showBike(dockOffer)
     if(dockOffer?.auto)useBike()
     return
   }
   const p=motionPad()
   // Trigger and stick are alternative pedal controls. Braking takes
   // priority even if the rider is still pushing the stick forward.
   const forward=p?(p.lt?-p.lt:p.rt?Math.max(p.rt,-p.ly):-p.ly):
     +(keys.has('KeyW')||keys.has('ArrowUp'))- +(keys.has('KeyS')||keys.has('ArrowDown'))
   const steer=p?p.lx:+keys.has('KeyD')- +keys.has('KeyA')
   const q=bike.step(dt,forward,steer,p?p.down(0):onShift())
   const valid=q&&Number.isFinite(q.x+q.y+q.z+q.yaw)
   if(!valid||q.exit){
     const [X,Z,Y,A,B]=valid?[q.x,q.z,q.y,q.yaw,q.pitch||0]:cycle.origin
     const f=cycle.fov
     leaveBike(valid&&q.exit);go(X,Z,A,B,f,Y-1.655-(k.height?.(X,Z)||0))
     if(valid&&q.stepOff&&!third){q.stepOff();pose()}
     if(k.directory)history.replaceState(null,'','#'+k.directory.viewCode())
     return
   }
   if(cycle.heading==null){yaw=q.yaw;pitch=q.pitch??-.17}
   else{
     const d=q.yaw-cycle.heading
     yaw+=Math.atan2(Math.sin(d),Math.cos(d))
     pitch=clamp(pitch+(q.pitch??-.17)-cycle.tilt,-right,right)
   }
   cycle.heading=q.yaw;cycle.tilt=q.pitch??-.17
   x=q.x;eye=q.y;z=q.z
   showBike(q);pose()
 }
 const busPanel=$('bus-panel'),busSeat=$('bus-seat')
 let bus=null,streetBus=null,rail=null,coach=null,busStop=null
 const coachIcon=busButton?.querySelector('svg path'),roadSymbol=coachIcon?.getAttribute('d')
 const trainSymbol='M5 16V6Q5 3 12 3T19 6V16Q19 19 16 19H8Q5 19 5 16ZM5 6H19M5 13H19M12 6V13M8 16H9M15 16H16M9 19L6 22M15 19L18 22'
 function offerTransit(vehicle,option){
   if(vehicle!==bus){
     bus=vehicle
     const onRails=!!rail&&bus===rail
     if(roadSymbol)coachIcon.setAttribute('d',onRails?trainSymbol:roadSymbol)
     busButton?.setAttribute('aria-keyshortcuts',onRails?'E T':'E')
   }
   busStop=option
   showBus(busStop)
 }
 function changeBusSeat(){
   if(!coach||!bus?.changeSeat||k.directory?.open)return
   bus.changeSeat()
   coach.heading=null
   lastLabel=''
 }
 if(busSeat)busSeat.onclick=()=>{changeBusSeat();busSeat.blur()}
 function showBus(option){
   if(!busButton)return
   const visible=!!option
   if(busButton.hidden===visible)busButton.hidden=!visible
   if(busPanel&&busPanel.hidden===visible)busPanel.hidden=!visible
   if(busSeat){
     const change=!!(visible&&coach&&bus?.changeSeat)
     if(busSeat.hidden===change)busSeat.hidden=!change
     if(change&&coach.seat!==bus.seat){
       coach.seat=bus.seat
       busSeat.title=(coach.seat?coach.seat+' · ':'')+'Change seat'
       busSeat.setAttribute('aria-label',busSeat.title)
     }
   }
   if(!visible)return
   const label=option.label||'Request the next stop'
   if(busLabel.textContent!==label)busLabel.textContent=label
   const disabled=option.enabled===false
   if(busButton.disabled!==disabled)busButton.disabled=disabled
   if(coach){
     const u=clamp(option.progress||0,0,1)
     if(!Number.isFinite(coach.progress)||Math.abs(u-coach.progress)>.002){
       busButton.style.setProperty('--travel',Math.round(1000*u)*.1+'%');coach.progress=u
     }
   }
 }
 function leaveBus(){
   if(coach||bus?.riding){
     bus?.cancel()
     if(coach){cam.fov=coach.fov;cam.updateProjectionMatrix()}
     coach=null
     busButton?.removeAttribute('data-riding')
     lastLabel=''
   }
   busStop=null;showBus()
 }
 function useBus(){
   if(!bus||flight||k.directory?.open)return false
   if(coach){bus.request();return true}
   if(!busStop?.enabled)return false
   if(!bus.board())return false
   coach={fov:cam.fov,origin:[x,z,eye,yaw,pitch],byRail:bus===rail}
   busButton?.setAttribute('data-riding','')
   busStop=null;keys.clear();clearSelection()
   cam.fov=coach.byRail?(rail.cameraFov||72):77;cam.updateProjectionMatrix();walk=0
   stairWay?.release();transitHint(-1,'');lastLabel=''
   busAfter()
   return true
 }
 // Sample once, after vehicle motion, so the passenger never sees a frame
 // of relative slip through a seat or backrest when the bus turns.
 function busAfter(){
   if(!streetBus&&k.world?.motion&&window.CityBusRide)streetBus=k.busRide=window.CityBusRide(k)
   if(!rail&&k.world?.motion&&window.CityMetroNorth){
     const commuter=window.CityMetroNorth(k)
     rail=k.railRide=k.subTrain&&window.CityRailRide?window.CityRailRide(k,commuter):commuter
   }
   if((!streetBus&&!rail)||k.directory?.open)return
   if(!coach){
     const clear=!rink?.active&&!cycle&&!skiff&&!flight&&!lift&&!scope&&!nearScope&&!chooser&&!waiting&&!passenger&&!wheel&&!insideCar&&!atBooth&&!stall&&!stairWay?.active
     const train=clear&&rail?rail.near(x,eye,z):null
     if(train)offerTransit(rail,train)
     else offerTransit(streetBus,clear&&streetBus?streetBus.near(x,eye,z):null)
     return
   }
   const q=bus.step()
   if(!q||!Number.isFinite(q.x+q.y+q.z+q.yaw)||q.exit){
     const [X,Z,Y,A,B]=q&&q.exit&&Number.isFinite(q.x+q.y+q.z+q.yaw)?[q.x,q.z,q.y,q.yaw,q.pitch||0]:coach.origin
     const f=coach.fov
     leaveBus();go(X,Z,A,B,f,Y-1.655-(k.height?.(X,Z)||0))
     if(k.directory)history.replaceState(null,'','#'+k.directory.viewCode())
     return
   }
   if(coach.heading==null){
     yaw=q.yaw;pitch=q.pitch||0
   }else{
     const d=q.yaw-coach.heading
     yaw+=Math.atan2(Math.sin(d),Math.cos(d))
   }
   coach.heading=q.yaw
   if(coach.label!==q.label){coach.label=q.label;lastLabel=''}
   x=q.x;eye=q.y;z=q.z
   showBus(q);pose()
 }
 if(busButton)busButton.onclick=()=>{useBus();busButton.blur()}
 // The dock and seat share the same world coordinates. The camera
 // inherits the hull's turn after motion, preserving manual look offsets.
 let lake=null,radio=null,skiff=null

 // The cab and boats each have one driver, a moving frame and a fixed
 // place to step off. Share input, free look and exit handling. The cab
 // is also visible before boarding. Defer its rig until the first visit.
 let carriage=null
 const coachViews=['Passenger seat','Coach box','Alongside','Following']
 const cabButton=$('carriage-view'),cabSpeed=$('carriage-trot')
 function approachCab(){
   if(!window.CherryCarriage||!k.world)return
   if(!carriage&&Math.abs(x+1079.45)<143&&Math.abs(z+6182.77)<143)
     carriage=k.cherryCarriage=window.CherryCarriage(k)
   return carriage?.near(x,eye,z)
 }
 function showCab(q){
   const mode=carriage.view
   if(cabButton&&skiff.cam!==mode){
     cabButton.querySelector('span').textContent=coachViews[mode]
     cabButton.title='Switch to '+coachViews[(mode+1)%coachViews.length].toLowerCase()+' (C)'
     skiff.cam=mode
   }
   const fast=!!skiff.trot||onShift()||!!motionPad()?.rt
   if(cabSpeed&&fast!==skiff.pace){
     cabSpeed.setAttribute('aria-pressed',String(fast))
     skiff.pace=fast
   }
   if(!q)return
   const pos=Math.floor(q.progress*1000)
   if(skiff.marker!==pos){
     ride.style.setProperty('--progress',(pos*.1).toFixed(1)+'%')
     skiff.marker=pos
   }
   skiff.state=q
 }
 function boardCab(u=0,view=0,direct=false){
   if(!window.CherryCarriage||!k.world||!direct&&!approachCab())return false
   if(!carriage)carriage=k.cherryCarriage=window.CherryCarriage(k)
   if(!carriage)return false
   const home=carriage.returnPose
   if(direct)go(home.x,home.z,home.yaw,home.pitch,home.fov,home.y-1.655-k.height(home.x,home.z))
   if(!carriage.board(u))return false
   for(let j=0;j<view;j++)carriage.changeView()
   k.skiff=skiff={fov:cam.fov,controller:carriage,carriage:true,at:u,trot:false}
   clearSelection();keys.clear();stairWay?.release();walk=0;lastLabel=''
   document.body.classList.add('on-carriage')
   transitHint('cab-ride','Return')
   k.shadowDirty=true
   lakeAfter(0)
   if(!direct)history.replaceState(null,'','#ride/carriage')
   return true
 }
 if(cabButton)cabButton.onclick=()=>{rideCamera();cabButton.blur()}
 if(cabSpeed)cabSpeed.onclick=()=>{
   if(skiff?.carriage&&!k.directory?.open){
     skiff.trot=!skiff.trot
     showCab()
   }
   cabSpeed.blur()
 }
 function cabTick(t){
   if(!carriage&&window.CherryCarriage)approachCab()
   carriage?.update(k.eye,t)
 }
 function modelDock(){
   if(!window.KerbsRadio||Math.abs(x+622.5)>8||Math.abs(z+6385.5)>6)return null
   if(!radio)radio=k.kerbsRadio=window.KerbsRadio(k)
   return radio.near(x,eye,z)
 }
 function boatAtPier(){
   if(skiff||cycle||flight||coach||lift||scope||passenger||wheel||insideCar||
      k.tram?.riding||!k.world)return null
   if(approachCab())return 'Ride the carriage'
   const landing=modelDock()
   if(landing)return landing
   if(!window.LoebRide||Math.abs(x+848)>7||Math.abs(z+6344)>7)return null
   return (lake??=window.LoebRide(k)).near(x,eye,z)
 }
 function leaveLake(){
   if(!skiff)return
   const point=skiff.controller.cancel()||skiff.controller.returnPose
   document.body.classList.remove('on-sailboat','on-carriage')
   cam.fov=skiff.fov;cam.updateProjectionMatrix()
   k.skiff=skiff=null
   document.body.classList.remove('on-boat')
   transitHint(-1,'')
   return point
 }
 function dockLake(){
   const model=skiff?.radio,cab=skiff?.carriage,q=leaveLake()
   if(!q)return
   go(q.x,q.z,q.yaw,q.pitch,cam.fov,q.y-1.655-(k.height?.(q.x,q.z)||0))
   history.replaceState(null,'',cab?'#carriage':model?'#kerbs-landing':'#rowboat')
 }
 function rideLake(direct=false,model=false){
   if(!k.world||!direct&&!boatAtPier())return false
   if(!direct&&approachCab())return boardCab()
   if(!direct)model=!!modelDock()
   if(model){
     if(!window.KerbsRadio)return false
     if(!radio)radio=k.kerbsRadio=window.KerbsRadio(k)
   }else{
     if(!window.LoebRide)return false
     lake??=window.LoebRide(k)
   }
   const controller=model?radio:lake
   if(direct){
     const q=controller.returnPose
     go(q.x,q.z,q.yaw,q.pitch,q.fov||64,q.y-1.655-(k.height?.(q.x,q.z)||0))
   }
   if(!controller.board())return false
   k.skiff=skiff={fov:cam.fov,controller,radio:model}
   document.body.classList.toggle('on-sailboat',model)
   clearSelection();keys.clear();stairWay?.release();walk=0;lastLabel=''
   cam.fov=75;cam.updateProjectionMatrix()
   document.body.classList.add('on-boat')
   if(model)transitHint('model-ride','Return',true)
   else transitHint('loeb-ride','Return to dock · Shift to speed up',true)
   k.shadowDirty=true
   lakeAfter(0)
   if(!direct)history.replaceState(null,'','#'+rideCode())
   return true
 }
 function lakeAfter(dt){
   if(!skiff||k.directory?.open)return
   const p=motionPad(),pace=onShift()?1:p?.rt||0
   const q=skiff.carriage?carriage.step(dt,skiff.trot?2.24:1+pace*1.24):
     skiff.radio?radio.step(dt,{rudder:p?p.lx:+keys.has('KeyD')-keys.has('KeyA'),
     sheet:p?-p.ly:+keys.has('KeyW')-keys.has('KeyS')}):lake.step(dt,1+pace*1.4)
   if(!q||q.exit||!Number.isFinite(q.x+q.y+q.z+q.yaw+q.pitch))return dockLake()
   if(skiff.heading==null){yaw=q.yaw;pitch=q.pitch}
   else{
     const d=q.yaw-skiff.heading
     yaw+=Math.atan2(Math.sin(d),Math.cos(d))
     pitch=clamp(pitch+q.pitch-skiff.tilt,-right,right)
   }
   skiff.heading=q.yaw;skiff.tilt=q.pitch
   if(skiff.carriage)showCab(q)
   if((skiff.radio||skiff.carriage)&&Number.isFinite(q.fov)&&Math.abs(q.fov-cam.fov)>.002){
     cam.fov=clamp(q.fov,10,95);cam.updateProjectionMatrix()
   }
   if(skiff.label!==q.label){skiff.label=q.label;lastLabel=''}
   x=q.x;z=q.z;eye=q.y
   pose()
 }
 function useTransit(){
   if(cycle||rink?.active)return
   if(skiff){dockLake();return}
   if(boatAtPier()){rideLake();return}
   if(coach){bus.request();return}
   if(rail&&bus===rail&&busStop?.enabled){useBus();return}
   if(wheel){exitWheel();return}
   if(boarding()){rideWheel();return}
   if(passenger?.river){passenger.river.act('KeyT',routeAt);return}
   if(passenger){returnFromBoat();return}
   const ship=landingBoat()
   if(ship){sail(ship);return}
   useTram()
 }
 function rideCamera(){
   if((skiff?.radio||skiff?.carriage)&&!k.directory?.open){
     skiff.controller.changeView();skiff.heading=null;lakeAfter(0);k.shadowDirty=true
   }
 }
 if($('yacht-view'))$('yacht-view').onclick=e=>{rideCamera();e.currentTarget.blur()}
 ride.onclick=()=>{useTransit();ride.blur()}
 function transport(dt,f,r,fast){
  const t=k.tram
  routeTime+=dt
  const seat=t?.update(routeTime)
  if(coach||skiff||cycle)return true
  if(wheel){wheelView(routeAt);return true}
  if(passenger){
    // Step in ship space, then carry the feet with this frame's hull.
    // Use the same input when walking out of a bench. No shore collision,
    // flight or camera rail can move the player away from the deck.
    if(f||r)passenger.target=null
    const at=passenger.river?passenger.river.view(routeAt,dt,yaw,f,r,fast):
      passenger.walker?passenger.walker.frame(routeAt,dt,yaw,f,r,fast):
      k.world?.ferries?.deck?.(passenger.id,routeAt,passenger.id==='liberty:1'?-1:1)
    if(!passenger.moved&&at?.distance>.18){
      document.body.classList.add('deck-moved')
      passenger.moved=true
    }
    if(at&&Number.isFinite(at.x+at.y+at.z+at.yaw))setBoatView(at)
    else returnFromBoat()
    return true
  }
  if(seat?.arrived)exitCar(seat)
  else if(seat){
   if(!insideCar){
    insideCar=true;yaw=seat.yaw;pitch=seat.pitch;walk=0
    cam.fov=79;cam.updateProjectionMatrix()
   }
   x=seat.x;z=seat.z;eye=seat.y
   ride.style.setProperty('--progress',seat.progress*100+'%')
  }
  const ship=landingBoat()
  const stop=t?.riding?2:flight||!t?-1:t.near(x,z)
  const pier=boatAtPier()
     if(pier&&approachCab())transitHint('cab-gate',pier)
   else if(pier)transitHint('loeb-dock',pier,true)
  else if(boarding())transitHint('board-wheel','Ride '+boarding().title)
  else if(riverStop)transitHint(ship+(riverStop.open?':dock':':join'),riverStop.label,true)
  else if(ship)transitHint(ship,ship.startsWith('whitehall')?'Ride Staten Island Ferry':'Ride Liberty ferry',true)
  else transitHint(stop,stop===2?'Exit at nearest station':stop===1?'Ride to Manhattan':'Ride to Roosevelt Island')
  return insideCar
 }
 let motor=null,reserve=null,follow=null
 let third=new URLSearchParams(location.search).has('third')
 k.exitCamera=(x,z,y,a,distance)=>{
   if(third)return window.CityOnFoot?.landing?.(cam,x,z,y,a)
   const pitch=-Math.atan2(.94,distance)
   return {first:true,position:cam.position.clone().set(x,y+1.655,z),fov:67,
     rotation:cam.quaternion.clone().setFromEuler(cam.rotation.clone().set(pitch,-a,0,'YXZ'))}
 }
 function onFoot(){
   return (!touchdown||!!touchdown.walking)&&!rally?.active&&!hoops?.active&&!rink?.active&&!motor?.driving&&!flight&&!lift&&!coach&&!skiff&&!cycle&&!wheel&&!seated&&!scope&&
     !insideCar&&!passenger&&!k.tram?.riding&&!stairWay?.active&&!chooser
 }
 // The floor solver always sees a grounded walker. A jump exists in
 // world space above that floor, independently of camera bob and stairs.
 const stride=k.footMotion={air:false,height:0,vy:0,t:0,land:0,footY:0,
   vx:0,vz:0,launch:0,landing:0,speed:0,landingSpeed:0,steps:0}
 let requestJump=false,heldJump=false,airX=0,airZ=0
 function grounded(){
   requestJump=heldJump=false
   stride.air=false
   stride.height=stride.t=stride.vy=stride.land=stride.speed=0
   stride.vx=stride.vz=airX=airZ=0
   stride.footY=eye-1.655
 }
 // Entry is opt-in from the walkable ice or the two actual gates. Keep
 // the on-foot camera preference while the blades own the first-person view.
 let steadyIce=false
 function icePaused(){
   return document.hidden||k.directory?.open||driveHelp?.open||k.menu?.open||k.photo?.active||k.arrival?.active
 }
 function skatePrompt(){
   if(!rink||icePaused())return ''
   if(rink.active)return 'Take off skates'
   return onFoot()&&!stride.air&&!waiting&&!nearScope&&!atBooth&&rink.near(x,eye,z)?'Put on skates':''
 }
 function toggleSkates(){
   if(!skatePrompt())return false
   if(rink.active){
     rink.stop();eye=level();keys.clear()
   }else{
     if(!rink.start(x,eye,z,yaw))return false
     steadyIce=!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
     keys.delete('Space');follow?.hide()
   }
   grounded();walk=0;lastLabel='';k.shadowDirty=true
   k.lens?.smooth?.reset?.();pose()
   return true
 }
 if(rink){rink.prompt=skatePrompt;rink.toggle=toggleSkates}
 // The shooter uses the regular walking camera, position and map. Leave
 // the player's viewing and zoom preferences alone when the game ends.
 let beforeCourt=65
 function courtPrompt(){
   if(!hoops||icePaused())return ''
   if(hoops.active)return 'Leave game'
   return onFoot()&&!stride.air&&!waiting&&!nearScope&&!atBooth&&!k.fares?.active&&hoops.near(x,eye,z)?'Shoot hoops':''
 }
 function placeShooter(q){
   x=q.x;z=q.z;eye=q.eye;yaw=q.yaw;pitch=q.pitch
 }
 function toggleCourt(){
   if(!courtPrompt())return false
   if(hoops.active){
     hoops.stop();eye=level();cam.fov=beforeCourt
   }else{
     const q=hoops.start(x,z,yaw,pitch)
     if(!q)return false
     beforeCourt=cam.fov;cam.fov=65
     follow?.hide();placeShooter(q)
   }
   cam.updateProjectionMatrix()
   keys.clear();grounded();walk=0;lastLabel='';k.shadowDirty=true
   k.lens?.smooth?.reset?.();pose()
   return true
 }
 if(hoops){hoops.prompt=courtPrompt;hoops.toggle=toggleCourt}
 let rallyFov=70
 function rallyPrompt(){
   if(!rally||icePaused())return ''
   if(rally.active)return 'Leave match'
   return onFoot()&&!stride.air&&!waiting&&!nearScope&&!atBooth&&!k.fares?.active&&rally.near(x,eye,z)?'Play pickleball':''
 }
 function placePaddle(q){
   placeShooter(q)
   if(q.fov!==cam.fov){cam.fov=q.fov;cam.updateProjectionMatrix()}
 }
 function toggleRally(){
   if(!rallyPrompt())return false
   if(rally.active){
     rally.stop();eye=level();cam.fov=rallyFov;cam.updateProjectionMatrix()
   }else{
     rallyFov=cam.fov
     const q=rally.start(x,z,yaw,pitch,eye)
     if(!q)return false
     follow?.hide();placePaddle(q)
   }
   keys.clear();requestJump=heldJump=false;grounded();walk=0;lastLabel='';k.shadowDirty=true
   k.lens?.smooth?.reset?.();pose()
   return true
 }
 if(rally){rally.prompt=rallyPrompt;rally.toggle=toggleRally}
 function footStep(dt,f,r,run){
   const q=stride,down=keys.has('Space'),len=Math.hypot(f,r)
   // Clamp diagonals, but keep a short stick deflection at walking pace.
   // Full run is still 5.9 m/s and full walk is still 2.25 m/s.
   const v=(2.25+3.65*run)/Math.max(1,len)
   const vx=v*(Math.sin(yaw)*f+Math.cos(yaw)*r),vz=v*(-Math.cos(yaw)*f+Math.sin(yaw)*r)
   const start=requestJump||down&&!heldJump
   heldJump=down;requestJump=false
   if(!q.air){
     q.footY=eye-1.655
     q.land=Math.max(0,q.land-dt/.18)
     if(start&&dt>0){
       q.air=true;q.t=0;q.land=0;q.launch++
       q.vy=4.36
       airX=vx;airZ=vz
     }
   }
   if(!dt)return
   const X=x,Z=z
   if(q.air){
     // Conserve take-off momentum and allow limited course correction.
     const diff=Math.hypot(vx-airX,vz-airZ)
     const mix=len?Math.min(1,dt*9.6/Math.max(.01,diff)):1-Math.exp(-dt*.75)
     airX+=(vx-airX)*mix;airZ+=(vz-airZ)*mix
     q.t+=dt;q.footY+=dt*(q.vy-7.2*dt);q.vy-=14.4*dt
   }
   const dx=(q.air?airX:vx)*dt,dz=(q.air?airZ:vz)*dt
   if(dx||dz){
     // Limit a single collision test to about half the walker radius.
     const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.104)),people=k.roadActors?.foot
     for(let j=0;j<n;j++){
       const oldX=x,oldZ=z,prior=walk
       translate(dx/n,dz/n)
       if((people?.info?.near||people?.weight)&&people.step(oldX,oldZ,x,z,q.footY,dt/n)){
         // Slide the accepted stride around the body, then recheck the
         // adjusted step against curbs, vehicles and door apertures.
         x=oldX;z=oldZ;walk=prior
         if(people.dx||people.dz)translate(people.dx,people.dz)
       }
       if(k.hoops?.awake||rally?.awake){
         const step=k.hoops?.avoid(x,z,q.footY)||rally?.avoid(x,z,q.footY)
         if(step){
           x=oldX;z=oldZ;walk=prior
           translate(step[0]-x,step[1]-z)
         }
       }
       if(n>1)cam.position.set(x,eye,z)
     }
     if(active!==-1)clearSelection()
   }
   q.vx=(x-X)/dt;q.vz=(z-Z)/dt;q.speed=Math.hypot(q.vx,q.vz)
   if(!q.air)q.steps+=Math.hypot(x-X,z-Z)
   const floor=level()
   if(q.air){
     eye=floor
     const h=q.footY-floor+1.655
     if(h<=0||q.t>1.32){
       q.landingSpeed=Math.max(0,-q.vy);q.landing++
       q.air=false;q.vy=0;q.land=1
     }else q.height=h
   }else eye+=(floor-eye)*(1-Math.exp(-dt*18))
   if(!q.air){q.height=0;q.footY=eye-1.655}
   k.roadActors?.foot?.locate(x,z,q.footY,valid)
 }
 function changeView(on=!third){
   if(!window.CityOnFoot||!window.CityTourerDriver||!onFoot())return false
   third=!!on
   if(!third)follow?.hide()
   k.lens?.smooth?.reset?.()
   pose()
   return true
 }
 function syncDrive(){
   const state=motor.state
   if(state.active){
     x=state.x;z=state.z;yaw=-cam.rotation.y;pitch=cam.rotation.x;eye=cam.position.y
   }
 }
 function drive(id,local=0,fromAir=false){
   if(!window.CityMotor||!k.world)return false
   let seed
   if(fromAir){
     // Find a nearby lane with clear tyres and no overlapping traffic.
     // Never let an unloaded river or park fall back to a distant preset.
     motor??=reserve||CityMotor(k,inDistrict)
     reserve=null
     const slot=motor.find(x,z,yaw,false,196)
     if(!slot)return false
     seed=[...slot,0,true]
   }else seed=id?CityMotor.parse(id):motor?.nearby(x,z)||[x,z,yaw]
   if(!seed)return false
   const walking=!fromAir&&!id&&!flight&&!coach&&!cycle&&!skiff&&!lift&&!wheel&&!seated&&!rink?.active
   const foot=walking?{x,z,yaw,pitch,eye,local}:id||fromAir?null:{}
   if(walking)foot.frame={
     position:cam.position.clone(),rotation:cam.quaternion.clone(),fov:cam.fov,
     face:follow?.shown?follow.state.yaw:yaw,first:!follow?.shown
   }
   motor??=reserve||CityMotor(k,inDistrict)
   reserve=null
   if(local&&(!onFoot()||!motor.canPickup(foot)))return false
   // Use the normal travel teardown for elevators, bikes, boats, flights
   // and seats. World streaming must see the target before a lane resolves.
   if(local)go(foot.x,foot.z,foot.yaw,foot.pitch,foot.frame.fov,foot.eye-1.655-(k.height?.(foot.x,foot.z)||0))
   else go(seed[0],seed[1],seed[2],.015,65)
   // Hold the last view while a lane resolves and the first car streams in.
   // A direct drive link still opens at the wheel.
   if(foot?.frame){
     cam.position.copy(foot.frame.position);cam.quaternion.copy(foot.frame.rotation)
     cam.fov=foot.frame.fov;cam.updateProjectionMatrix()
   }
   motor.start(seed,foot)
   lastLabel='';pose()
   return true
 }
 function exitDrive(){
   const slot=motor.exitPoint()
   if(!slot)return
   const car=motor.state,dx=car.x-slot[0],dz=car.z-slot[1],distance=Math.hypot(dx,dz)
   if(car.active&&distance>1.35){
     const view=third&&slot.view
     go(slot[0],slot[1],Math.atan2(dx,-dz),view?view.pitch:-Math.atan2(.94,distance),67)
     motor.park()
     if(view)follow?.face(slot.face)
   }else go(...slot,.025,67)
   k.directory?.onPark?.(car)
   if(k.directory)history.replaceState(null,'','#'+k.directory.viewCode())
 }
 function leaveTour(){
   if(!motor?.driving||!motor.state.tour)return true
   const next=k.cabView?.handoff(motor)
   if(!next)return false
   go(...next);motor.park()
   if(k.directory)history.replaceState(null,'','#'+k.directory.viewCode())
   return true
 }
 function toggleDrive(){
   if(k.arrival?.active)return
   if(motor?.state.tour){k.fares?.action('K');$('drive').blur();return}
   if(motor?.driving)exitDrive()
   else if(flight&&!passenger){
     if(!flightTransfer(true)&&!roadFromFlight())altitudeNote('Fly closer to a street to drive')
   }else if(drive())history.replaceState(null,'','#'+motor.code())
   $('drive').blur()
 }
 const driveHelp=k.driveHelp=$('drive-help')
 function helpDriving(){
    if(!driveHelp||!motor?.driving||motor.state.tour)return
    if(driveHelp.open){driveHelp.close();return}
    document.exitPointerLock?.()
    free=false;touch=null;update()
    driveHelp.showModal()
    driveHelp.scrollTop=0
 }
 if(driveHelp){
   $('motor-controls').onclick=helpDriving
   $('manual-x').onclick=$('manual-resume').onclick=()=>driveHelp.close()
   $('manual-route').onclick=()=>{
     driveHelp.close()
     k.directory.show()
     $('route-mode').click()
   }
   driveHelp.onclose=()=>{keys.clear();$('motor-controls').blur()}
   driveHelp.onclick=e=>{
     if(e.target!==driveHelp)return
     const r=driveHelp.getBoundingClientRect()
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)driveHelp.close()
   }
 }
 function openWater(car){
   if(!flight||passenger||k.arrival?.active||k.world?.emptyApproach?.(x,z,bounding)!==true)return false
   altitudeNote(car?'Fly closer to a street to drive':'Fly closer to a street or path to land')
   return true
 }
 function requestDrive(){
   if(openWater(true))$('drive').blur()
   else toggleDrive()
 }
 function driveAction(key){
   if(motor?.driving&&motor.state.tour){
     if(key==='KeyC')motor.camera()
     else if(key==='KeyV'||key==='KeyE')k.fares?.action('K')
     return true
   }
   if(key==='KeyV')requestDrive()
   else if(!motor?.driving)return false
   else if(key==='KeyE')exitDrive()
   else if(key==='KeyC')motor.camera()
   else if(key==='KeyL')motor.headlights()
   else if(key==='KeyB'){
     const s=motor.state
     if(!s.active||s.boarding)return true
     if(s.hornStart===s.startCount&&s.time-s.hornAt<.58)return true
     s.hornStart=s.startCount
     s.hornAt=s.time
     s.hornSerial=(s.hornSerial||0)+1
     // Use the same simulation clock as the fingers. Exterior cameras
     // have no delay. A muted listener can still press the wheel.
     s.hornPending=s.cockpit
     if(!s.hornPending)k.driveHorn?.()
   }
   else if(key==='Comma'||key==='Period'||key==='Slash')motor.signal(key==='Comma'?-1:key==='Period'?1:2)
   else if(key==='KeyR')motor.reset()
   else if(key!=='KeyT')return false
   return true
 }
 if($('drive')){
   $('drive').onclick=requestDrive
   for(const [id,key] of [['motor-camera','KeyC'],['motor-lights','KeyL'],['motor-exit','KeyV']]){
     $(id).onclick=()=>{driveAction(key);$(id).blur()}
   }
 }
 async function prepareDrive(warm=false){
   if(window.CityMotor&&$('drive'))$('drive').hidden=false
   if(motor?.driving){await motor.prepare();return {vehicle:motor}}
   else if(follow&&third&&onFoot()){
     await follow.driver.loaded
     follow.warm()
   }else if(warm&&window.CityMotor&&onFoot()&&!motor&&!k.prepare){
     reserve??=CityMotor(k,inDistrict)
     return {standby:await reserve.prepare(true),vehicle:reserve}
   }
 }
 function mode(on){
  grounded();motor?.cancel()
  stairWay?.release()
  flight=k.flying=on;k.cruising=false;rise=null;boost=0;keys.clear()
  landRequest++;clearTimeout(restoreHelp);altitudeHint.innerHTML=usualHint
  document.body.classList.toggle('flying',on)
  flyButton.setAttribute('aria-pressed',String(on))
  $('fly-name').textContent=on?'Land':'Fly'
  help.hidden=!on
 }
 function fly(x1,z1,altitude=146,direction=0,tilt=-.45,fov=74){
   if(driveHelp?.open)driveHelp.close()
  leaveBike();leaveLake();leaveBus();endLift();leaveWheel();leaveFerry()
  if(k.tram?.riding){k.tram.exit();insideCar=false}
  mode(true);x=x1;z=z1;eye=altitude;yaw=direction;pitch=tilt;walk=0
  cam.fov=fov;cam.updateProjectionMatrix()
  clearSelection();k.shadowDirty=true;pose()
 }
 function takeOff(){
  const station=k.world?.marks?.stationPoint?.(x,z)?.site
  if(station){
    const east=station.name==='bowery'
    ;[x,z]=east?station.toWorld(29.95,-12.07):station.toWorld(0,5.7)
    eye=(k.height?.(x,z)??station.Y)+1.655
    yaw=(east?Math.PI/2:0)-station.b.ry;pitch=.08
  }
  if(interior(x,z)){x=5.7;z=-64.05;yaw=-.24}
  const library=k.world?.marks.places.find(o=>o.name==='library')
  if(library){let [u,v]=library.toLocal(x,z);if(Math.abs(u)<61&&v> -45&&v<39){x=-390.24;z=-3733.916;yaw=-1.634}}
  if(k.world?.marks.places.some(o=>o.name==='central'&&o.dist<10&&Math.abs(o.toLocal(x,z)[0])<44&&Math.abs(o.toLocal(x,z)[1])<47)){
   x=-70;z=-3834;yaw=-.15
  }
  if(k.world&&(k.world.marks.roofed(x,z)||eye<(k.height?.(x,z)||0)+.92)){
    const safe=landing()
    if(safe){x=safe[0];z=safe[1]}
  }
  const from=Math.max(eye,(k.height?.(x,z)||0)+1.655)
  fly(x,z,from,yaw,pitch,Math.max(69,cam.fov))
  rise={t:0,y:from,h:Math.max(from+2,(k.height?.(x,z)||0)+112),pitch,goal:Math.min(pitch,-.46)}
 }
 function clearSelection(){
  touchdown=null
  if(rink?.active)rink.stop()
  if(hoops?.active)hoops.stop()
  if(rally?.active)rally.stop()
  if(seated){seated=null;k.seated=null}
  if(active!==-1){$('spots').children[active].classList.remove('on');active=-1}
 }
 function landing(){
  const okay=(X,Z)=>inDistrict(X,Z)?valid(X,Z)&&!interior(X,Z)&&!k.blocks.some(([a,b,r])=>(X-a)**2+(Z-b)**2<(r+.25)**2):k.world?.landingSite(X,Z)
  if(okay(x,z))return [x,z,yaw]
  for(let i=1;i<=72;i++){
   let rad=i<=25?i*.58:14.5+(i-25)*1.86
   for(let m=0;m<30;m++){
    const a=(m/30)*Math.PI*2+yaw+rad*.14,X=x+Math.sin(a)*rad,Z=z-Math.cos(a)*rad
    if(okay(X,Z))return [X,Z,yaw]
   }
  }
  return null
 }
 function altitudeNote(text){
   clearTimeout(restoreHelp)
   altitudeHint.textContent=text
   restoreHelp=setTimeout(()=>altitudeHint.innerHTML=usualHint,3700)
 }
 // Only explicit F / V from free flight use this path. The card owns
 // the usual world updates while the lower camera brings in the sidewalks.
 // A provisional eye cannot move, follow a character, or start a car.
 function flightTransfer(car){
   if(!window.walk||!flight||passenger||!k.arrival?.take||!k.world)return false
   const ground=k.height?.(x,z)||0,high=eye-ground>=96
   if(!high){
     const inside=inDistrict(x,z)
     const unit=window.CityGeo?.unit||160
     const tile=inside?null:k.world.live?.get(Math.floor(x/unit)+'_'+Math.floor(z/unit))
     const cold=inside?!!k.ensureDistrict&&!k.districtReady:
       k.world.nearReady?.(96)===false||k.cruising&&!tile?.group||
       tile&&(!tile.group||tile.dead||tile.lod!=null&&tile.lod!==0)
     if(!cold)return false
   }
   const source=[x,z,eye,yaw,pitch,cam.fov]
   return k.arrival.take(car?'Finding a clear lane':'Landing on foot','Manhattan',()=>{
     mode(false);clearSelection()
     touchdown={source,car,walking:false}
     eye=ground+1.655;pitch=.093;walk=0
     cam.position.set(x,eye,z);cam.rotation.set(pitch,-yaw,0,'YXZ')
     return true
   },true)
 }
 function roadFromFlight(){
   if(!drive(null,0,true))return false
   history.replaceState(null,'','#'+motor.code())
   return true
 }
 function confirmGround(){
   const task=touchdown
   if(task.note){
     if(!k.arrival?.active){touchdown=null;altitudeNote(task.note)}
     return
   }
   if(!task.walking&&k.arrival?.active&&(k.arrival.preparing||k.world.nearReady?.(96)===false))return
   touchdown=null
   // Arrival snaps once with the neighborhood built and again on release.
   // Escape or a timeout before the first snap returns to the original
   // view. The second check also catches cars moving during the preview.
   if(k.arrival?.active||task.walking){
     if(task.car){
       if(roadFromFlight())return
     }else{
       const p=landing()
       if(p){
         go(...p,.093,67)
         if(valid(x,z)){
           if(k.arrival?.active){task.walking=true;touchdown=task}
           return
         }
       }
     }
   }
   fly(...task.source)
   const note=task.car?'Fly closer to a street to drive':'Fly closer to a street or path to land'
   if(k.arrival?.active)touchdown={note}
   else if(task.walking)altitudeNote(note)
 }
 async function descend(){
   if(flightTransfer(false))return
   const seq=++landRequest,X=x,Z=z
   let p=landing()
   if(!p&&k.world?.pending()&&k.world.nearReady?.(121)!==true){
     altitudeNote('Looking for a landing spot…')
     await k.world.arrive(x,z,121)
     if(!flight||landRequest!==seq||Math.hypot(X-x,Z-z)>6)return
     p=landing()
   }
   if(p)go(...p,.093,67)
   else altitudeNote('Fly closer to a street or path to land')
 }
 function toggleFlight(){
  if(k.arrival?.active)return
  if(motor?.driving){
    fly(x,z,Math.max(eye+8,(k.height?.(x,z)||0)+11),yaw,-.38,70)
    history.replaceState(null,'','#'+k.directory.viewCode());flyButton.blur();return
  }
  if(seated)leaveSeat()
  const outlook=coach?.byRail&&rail?.flightView?.()
  if(outlook){
    fly(...outlook)
    history.replaceState(null,'','#'+k.directory.viewCode());flyButton.blur();return
  }
  if(coach||skiff||cycle){
    fly(x,z,Math.max(eye+8,(k.height?.(x,z)||0)+11),yaw,-.43,Math.max(71,cam.fov))
    history.replaceState(null,'','#'+k.directory.viewCode());flyButton.blur();return
  }
  if(lift)return
  if(scope)releaseScope(true)
  if(wheel){
    fly(x,z,Math.max(eye+8,wheel.site.Y+11.94),yaw,-.78,Math.max(69,cam.fov))
    history.replaceState(null,'','#'+k.directory.viewCode());flyButton.blur();return
  }
  if(passenger){
    fly(x,z,eye+2.3,yaw,pitch,cam.fov)
    history.replaceState(null,'','#'+k.directory.viewCode());flyButton.blur();return
  }
  if(!flight)takeOff()
  else if(!openWater(false))void descend()
  flyButton.blur()
 }
 flyButton.onclick=toggleFlight
 const near=(a,q)=>{let j=0;for(let i=1;i<a.length;i++)if(Math.abs(a[i]-q)<Math.abs(a[j]-q))j=i;return j}
 function corridor(a,b){
  let i=near(map.X,a),j=near(map.Z,b),dx=Math.abs(a-map.X[i]),dz=Math.abs(b-map.Z[j])
  return {i,j,dx,dz,vertical:dx-map.W[i]<=dz-map.H[j]}
 }
 function interior(a,b){
  for(const o of k.rooms){
   let dx=a-o.b.x,dz=b-o.b.z,ry=o.b.ry,depth=-Math.sin(ry)*dx-Math.cos(ry)*dz,lateral=Math.cos(ry)*dx-Math.sin(ry)*dz
   if(o.accept){
     if(o.accept(lateral,-depth))return o
     continue
   }
   if(depth>-.62&&depth<o.d-.4&&Math.abs(lateral)<o.b.w/2-.37&&
    (depth>1.12||Math.abs(o.x-lateral)<o.w*.5-.2))return o
  }
 }
 function inDistrict(a,b){return a>=bounding[0]-.003&&a<=bounding[1]+.003&&b>=bounding[2]-.003&&b<=bounding[3]+.003}
 function valid(a,b){
  if(k.parkedCar&&motor.blocks(a,b,eye))return false
  if(!inDistrict(a,b))return k.world?.valid(a,b,false,stride.air?stride.footY:eye-1.655)??false
  const room=window.SohoRooms?.pilot?.(a,b,eye-(k.sohoGrade||0))
  if(room)return !!room.valid
  const q=corridor(a,b)
  return q.dx<map.W[q.i]-.43||q.dz<map.H[q.j]-.43||!!interior(a,b)
 }
 const addressBook=[...map.hero,...map.lots]
 function address(){
  if(motor?.driving&&motor.state.active)return motor.labels
  if(seated)return [seated.q.name,'Seated · Manhattan']
  if(coach?.byRail)return [coach.label||'Regional Rail','Aboard · Manhattan']
  if(coach)return [(coach.label||'City bus').split(' · ')[0],'Aboard · Manhattan']
  if(cycle)return ['Bike share','Cycling · Manhattan']
  if(skiff?.carriage)return [skiff.label||'Cherry Hill','Horse carriage · Central Park']
  if(skiff?.radio)return [skiff.label||'Conservatory Water','Model yacht · Central Park']
  if(skiff)return [skiff.label||'The Lake','Rowboat · Central Park']
  if(wheel)return [wheel.title,wheel.area]
  if(passenger?.river)return [k.aboard.title+' ferry','East River · River ferry']
  if(passenger)return [passenger.staten?'Staten Island Ferry':'Liberty ferry','New York Harbor']
  if(insideCar)return ['Roosevelt Island Tram','East River']
  if(!flight&&window.MinskoffHouse&&eye>16&&eye<51&&x> -1160&&x< -866&&z> -4180&&z< -3780){
    const s=k.world?.marks?.places?.find(site=>site.name==='astor')
    if(s){
      const [u,v]=s.toLocal(x,z),h=eye-s.Y-1.655
      if(h>=8.21&&h<21&&u>=-16&&u<46&&Math.abs(v)<23)return ['Minskoff Theatre','One Astor Plaza']
    }
  }
  const deck=deckLabel()
  if(deck)return deck
  if(!flight&&inDistrict(x,z)){
    const q=window.SohoRooms?.pilot?.(x,z,eye-(k.sohoGrade||0))
    if(q?.label)return q.label
  }
  if(!flight&&x>82.82&&x<147.71&&z< -324.87&&z> -351.59){
    if(z> -338.10)return ['Prada Epicenter',eye<k.sohoGrade?'The Wave · 575 Broadway':'575 Broadway']
    if(z< -339.42)return ['Massimo Dutti','575 Broadway']
  }
  if(!flight&&x>172.3&&x<212.2&&z> -305.46&&z< -276.6){
    if(eye<11.465&&z>= -293.54)return ['Converse (2024)','560 Broadway']
    return [eye>=11.465&&x>196.2&&z> -293.6?'A-OK Café':'Aritzia','560 Broadway']
  }
  if(!flight&&x>172.25&&x<201.22&&z> -198.2&&z< -162.979&&window.Landmarks?.sohoShvo){
    if(z< -186.49)return ['Armani Exchange','536 Broadway']
    if(z< -183.3&&x<179.5)return ['530 Broadway','Office lobby · SoHo']
    if(z>= -183.3&&x<197.67)return [z< -169.407?'Calvin Klein':'Skechers','530 Broadway']
  }
  if(!flight&&x>118.88&&x<147.85&&z> -303.94&&z< -292.23)return ['Madewell','565 Broadway']
  if(!flight&&x>129.8&&x<147.86&&z> -516.6&&z< -489.02)return ['Nike SoHo','611 Broadway']
  if(!flight&&x>172.90&&x<198.5&&z< -1.3&&z> -16.7)return ['MINISO','490 Broadway']
  const title=k.portals?.address(x,z)||k.directory?.near(x,z,yaw)
  if(title)return title
  let room=interior(x,z)
  if(room)return room.label||['Sill 66','66 Greene Street · Gallery']
  if(!inDistrict(x,z)&&k.world)return k.world.address(x,z,yaw)
  let {i,j,dx,dz,vertical}=corridor(x,z)
  const street=vertical?map.streets[i]:map.avenues[j],cross=vertical?map.avenues[j]:map.streets[i]
  if(dx<=map.W[i]&&dz<=map.H[j])return [street,'at '+cross]
  const sx=Math.sin(yaw),sz=-Math.cos(yaw)
  let d=32,hit
  for(const b of addressBook){
   if(b.street!==street)continue
   let h=vertical?(b.x-x)/sx:(b.z-z)/sz
   if(h<=0||h>=d||!Number.isFinite(h))continue
   if(Math.abs(vertical?b.z-z-sz*h:b.x-x-sx*h)<=b.w*.5+.01){d=h;hit=b}
  }
  let axis=vertical?map.Z:map.X,labels=vertical?map.avenues:map.streets,n=axis.findIndex(q=>q>(vertical?z:x))
  const label=n>0?labels[n-1].replace(/ Street$/,'')+' to '+labels[n].replace(/ Street$/,''):'near '+cross
  return [street,hit?.address?.split(' (')[0]||label]
 }
 function level(){
  if(!inDistrict(x,z)&&k.world)return 1.655+k.world.height(x,z)
  const room=window.SohoRooms?.pilot?.(x,z,eye-(k.sohoGrade||0))
  if(room?.valid&&Number.isFinite(room.feet))return 1.655+(k.sohoGrade||0)+room.feet
  const {i,j,dx,dz}=corridor(x,z)
  return 1.655+(k.sohoGrade||0)+(k.crossingHeight?.(x,z)??(dx<map.W[i]-3.34||dz<map.H[j]-3.3?-.145:0))
 }
 let lastLabel=''
 function pose(){
  if(motor?.driving)syncDrive()
  else if(scope){
    const {s,pan,tilt}=scope
    yaw=s.a+pan;pitch=clamp(s.b+tilt,-right,right)
    cam.position.set(s.U,s.H,s.V)
  }else{
    if((stride.air||stride.land)&&!onFoot())grounded()
    const settle=stride.land?-.043*Math.sin(Math.PI*stride.land)*stride.land:0
    cam.position.set(x,eye+stride.height+settle+(stride.air?0:Math.sin(walk*4.7)*.011),z)
  }
  if(!motor?.driving){offerLift();offerScope();offerBooth();localActivities()}
  if(flight){
    let info=Math.round(eye-(k.height?.(x,z)||0)).toLocaleString('en-US')+' m'
    if(alt.textContent!==info)alt.textContent=info
  }
  if(rink?.active&&!steadyIce)cam.rotation.set(clamp(pitch+rink.state.pitch,-right,right),-yaw,rink.state.roll,'YXZ')
  else if(!motor?.driving)cam.rotation.set(pitch,-yaw,0,'YXZ')
  if(seated&&seated.t<1)seatPose()
  if(cycle&&bike?.riding)chaseBike()
  if(third&&onFoot()&&k.world&&window.CityOnFoot&&window.CityTourerDriver){
    follow??=CityOnFoot(k,valid)
    // Keep camera clearance and deck queries referenced to the floor.
    cam.position.set(x,eye,z)
    follow.pose(x,z,eye+stride.height,yaw,pitch,walk,routeAt,stride.air||stride.land?stride:null)
    if(!follow.shown)cam.position.y=eye+stride.height
  }else if(follow?.active)follow.hide()
  if(hoops&&(hoops.awake||Math.abs(x+487)<66&&Math.abs(z+816)<66))hoops.watch(x,eye,z,onFoot())
  if(rally&&(rally.awake||Math.abs(x+789)<56&&Math.abs(z+5447)<56))rally.watch(x,eye,z,onFoot())
  if(bike?.changing){
    if(third||cycle?.chase||!cycle&&(!onFoot()||stride.air))bike.finish()
    else bike.view()
  }
  $('north').style.transform='rotate('+(-(yaw+.56889))+'rad)'
  let label=[Math.round(x*4),Math.round(z*4),Math.round(yaw*26),Math.round(eye*2),k.world?.stats.cells,k.world?.stats.loads,k.portals?.stats.open,k.districtReady].join('.')
  if(lastLabel!==label){
    lastLabel=label;let [s,l]=address()
    if($('name').textContent!==s)$('name').textContent=s
    if($('loc').textContent!==l)$('loc').textContent=l
    const edge=$('edge'),hidden=!!k.world||x>bounding[0]+.4&&x<bounding[1]-.4&&z>bounding[2]+.4&&z<bounding[3]-.4
    if(edge.hidden!==hidden)edge.hidden=hidden
  }
 }
 function go(X,Z,Y=0,P=.1,F=65,deck=0){
  grounded();follow?.hide()
   if(driveHelp?.open)driveHelp.close()
  // A nearby dismount, seat or sidewalk visit should keep a parked car
  // present. A teleport onto it must still give the walker a clear landing.
  const parked=k.parkedCar
  if(!parked||(parked.x-X)**2+(parked.z-Z)**2>86*86||motor.blocks(X,Z,parked.y+1.655))motor?.cancel()
  stairWay?.release()
  leaveBike();leaveLake();leaveBus();endLift();leaveWheel();leaveFerry()
  if(k.tram?.riding){k.tram.exit();insideCar=false}
  if(flight)mode(false)
  clearSelection()
  x=X;z=Z;yaw=Y;pitch=P;cam.position.set(x,1.655+(k.height?.(x,z)||0)+deck,z)
  syncPlatform()
  if(window.SohoRooms?.pilot&&inDistrict(x,z))eye=1.655+(k.sohoGrade||0)+deck
  eye=level();keys.clear();walk=0;cam.fov=F;cam.updateProjectionMatrix()
  lastLabel='';pose();k.shadowDirty=true
 }
 function place(i){
  if(!stops[i])i=0
  const [,x,z,y,p,f]=stops[i];go(x,z,y,p,f)
  ;[...$('spots').children].forEach((b,j)=>b.classList.toggle('on',i===j));active=i
 }
 stops.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.title=name+' ('+(i+1)+')';b.onclick=()=>{place(i);b.blur()};$('spots').append(b)})
 const update=(reset=true)=>{if(reset)keys.clear();document.body.classList.toggle('active',!!document.pointerLockElement||free)}
 document.onpointerlockchange=()=>{if(!document.pointerLockElement)closeChooser();free=false;update(!document.pointerLockElement)};document.onpointerlockerror=()=>{free=true;update(false)}
 el.onclick=e=>{if(chooser||e.pointerType==='touch'||document.pointerLockElement||free)return;try{el.requestPointerLock()?.catch(()=>{free=true;update(false)})}catch{free=true;update(false)}}
 function look(dx,dy){
  if(chooser||k.arrival?.active)return
  const scale=cam.fov*.000039
  if(hoops?.active){if(!icePaused())hoops.look(dx*scale,dy*scale);return}
  if(rally?.active){if(!icePaused())rally.look(dx*scale,dy*scale);return}
  if(motor?.driving){motor.look(dx*scale,dy*scale);return}
  if(scope){
   scope.pan=clamp(scope.pan+dx*scale,-.735,.735)
   scope.tilt=clamp(scope.tilt-dy*scale,-.41,.41)
   return
  }
  if(lift){
   const air=lift.call.openAir
   lift.pan=air?lift.pan+dx*scale:clamp(lift.pan+dx*scale,-1.08,1.08)
   lift.tilt=clamp(lift.tilt-dy*scale,air?-right:-.68,air?right:.86)
   return
  }
  if(passenger&&(dx||dy))passenger.target=null
  if(rise&&(dx||dy))rise.manual=true
  yaw+=dx*scale;pitch=clamp(pitch-dy*scale,-right,right)
 }
 document.onmousemove=e=>{if(document.pointerLockElement||free)look(e.movementX,e.movementY)}
 el.onwheel=e=>{if(hoops?.active||rally?.active)return;if(motor?.driving){if(motor.state.tour)k.cabView?.magnify(e.deltaY);else motor.zoom(e.deltaY);return}if(scope){setPower(cam.fov*Math.exp(e.deltaY*.00135));return}if(chooser){if(e.deltaY)highlight(chooser.index+Math.sign(e.deltaY));return}if(!lift){cam.fov=clamp(cam.fov+e.deltaY*.032,22,85);cam.updateProjectionMatrix()}}
 el.onpointerdown=e=>{
   if(rally?.active&&e.button===0&&e.pointerType!=='touch'&&!icePaused()){rally.press();return}
   if(hoops?.active&&e.button===0&&!icePaused()){
     if(!document.pointerLockElement)el.setPointerCapture?.(e.pointerId)
     hoops.press('pointer')
     return
   }
   if(e.pointerType==='touch'){touch=e;el.setPointerCapture(e.pointerId)}
 }
 if(hoops){
   document.addEventListener('pointerup',e=>{
     if(hoops.active&&e.button===0)hoops.release('pointer',icePaused())
   })
   document.addEventListener('pointercancel',()=>hoops.cancel())
   document.addEventListener('visibilitychange',()=>{if(document.hidden)hoops.cancel()})
 }
 el.onpointermove=e=>{if(touch){const sign=rally?.active?-1:1;look(sign*(touch.clientX-e.clientX),sign*(touch.clientY-e.clientY));touch=e}}
 el.onlostpointercapture=()=>touch=null
 function releaseCursor(){
  free=false;touch=null;requestJump=heldJump=false
  closeChooser();update()
  if(document.pointerLockElement)document.exitPointerLock()
 }
 onkeydown=e=>{
  // Trusted audio activation is handled separately in document capture.
  if(!window.walk){
    if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target?.tagName!=='INPUT')$('sound').click()
    return
  }
  if(k.arrival?.active){if(e.code==='Escape')k.arrival.finish();return}
  if(k.photo?.active){k.photo.key(e);return}
  if(!driveHelp?.open&&!k.directory?.open&&k.menu?.key(e)){hoops?.cancel();return}
  if(k.fares?.key(e))return
  if(motor?.driving&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!k.directory?.open&&
     (e.key==='?'||e.code==='Slash'&&e.shiftKey||e.code==='KeyI')){
    e.preventDefault()
    if(!e.repeat)helpDriving()
    return
  }
  if(driveHelp?.open){
    if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();driveHelp.close();k.directory.show()
    }
    return
  }
  if((e.code==='ControlLeft'||e.code==='ControlRight')&&flight){e.preventDefault();keys.add(e.code);return}
  if(e.metaKey||!flight&&e.ctrlKey||e.target?.tagName==='INPUT'||k.directory?.open)return
  if(floorKey(e))return
  if(!e.altKey&&e.code==='KeyE'&&!e.repeat&&(toggleCourt()||toggleRally())){e.preventDefault();return}
  if(rally?.active&&!e.altKey&&rally.key(e,keys)){e.preventDefault();return}
  if(hoops?.active&&!e.altKey&&hoops.key(e,keys)){e.preventDefault();return}
  if(e.code==='KeyE'&&!e.altKey&&!e.repeat&&toggleSkates()){e.preventDefault();return}
  if(e.code==='Space'&&!e.altKey&&(onFoot()||rink?.active)){
    // A short tap may begin and end between two animation frames.
    if(e.target?.tagName==='BUTTON'&&!document.pointerLockElement&&!free)return
    e.preventDefault()
    if(!e.repeat){requestJump=!rink?.active;keys.add(e.code)}
    return
  }
  if(passenger?.river&&!e.altKey&&(e.code==='KeyC'||e.code==='KeyE'||e.code==='KeyX')){
    e.preventDefault()
    if(!e.repeat)passenger.river.act(e.code,routeAt)
    return
  }
  if(cycle&&!e.altKey&&e.code==='KeyC'){
    e.preventDefault()
    if(!e.repeat)cycleView()
    return
  }
  if(cycle&&!e.altKey&&e.code==='KeyB'){
    e.preventDefault()
    if(!e.repeat)bike.ring?.()
    return
  }
  if(!e.altKey&&(e.code==='KeyV'||motor?.driving&&['KeyC','KeyL','KeyR','KeyE','KeyT','KeyB','Comma','Period','Slash'].includes(e.code))){
    e.preventDefault()
    if(!e.repeat)driveAction(e.code)
    return
  }
  if(motor?.driving&&(e.code==='Space'||e.code.startsWith('Arrow')))e.preventDefault()
  if(seated?.q.id==='rose'&&['ArrowLeft','ArrowRight','KeyB'].includes(e.code)&&!e.altKey){
    e.preventDefault()
    if(!e.repeat)pageAction(e.code)
    return
  }
  if(scope&&e.code==='Escape'){releaseScope(true);return}
  if(e.code==='Escape'&&!e.repeat&&!free&&!document.pointerLockElement&&!document.body.classList.contains('clear')&&
    !e.defaultPrevented&&window.CityHome?.pause()){
    e.preventDefault();hoops?.cancel();return
  }
  if(scope&&(e.code==='Equal'||e.code==='Minus')){setPower(cam.fov*(e.code==='Equal'?.9:1/.9));return}
  if(e.code==='KeyH'&&!e.repeat)document.body.classList.toggle('clear')
  if(e.code==='KeyG'&&!e.repeat){e.preventDefault();free=false;update();k.directory?.show();return}
  if(e.code==='KeyE'&&!flight){
    if(!e.repeat&&!e.altKey){e.preventDefault();if(scope||nearScope)toggleScope();else if(atBooth)sing();else if(!useBus()&&!useBike()&&!shop()&&!useStairs())useLift()}
    return
  }
  if(e.code==='KeyC'&&(skiff?.radio||skiff?.carriage)&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    e.preventDefault()
    rideCamera()
    return
  }
  if(e.code==='KeyC'&&coach&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();changeBusSeat();return}
  if(e.code==='KeyC'&&!e.altKey&&!e.repeat&&changeView()){e.preventDefault();return}
  if(e.code==='KeyT'&&!e.repeat){e.preventDefault();useTransit();return}
  if(e.code==='KeyF'&&!e.repeat){e.preventDefault();toggleFlight();return}
  if(flight&&(e.code==='Space'||e.ctrlKey))e.preventDefault()
  keys.add(e.code)
  if(e.code==='Escape'){
    if(lift&&document.pointerLockElement)document.exitPointerLock()
    free=false;document.body.classList.remove("clear");update()
  }
  if(/^Digit[1-8]$/.test(e.code)&&!e.repeat)k.directory?.select(e.code.slice(-1))
  if(e.code==='KeyR'&&!e.repeat)k.directory?.select('1');if(e.code==='KeyM'&&!e.repeat)$('sound').click()
 }
 onkeyup=e=>{
   keys.delete(e.code)
   if(hoops?.active&&e.code==='Space')hoops.release('Space',icePaused())
 }
 onblur=()=>{hoops?.cancel();free=false;requestJump=heldJump=false;update()}
 for(const btn of document.querySelectorAll('[data-key]')){
   btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);keys.add(btn.dataset.key)}
   btn.onlostpointercapture=()=>keys.delete(btn.dataset.key)
 }
 function translate(dx,dz){
  if(lift||chooser||scope||k.rink?.active||k.hoops?.active||rally?.active)return
  let X=x+dx,Z=z+dz
  if(inDistrict(X,Z)){
   for(const [a,b,radius] of k.blocks){
    let r=radius+.19,u=X-a;if(u>r||u< -r)continue
    let v=Z-b,d=Math.sqrt(u*u+v*v)
    if(d>0&&d<r){X=a+u*r/d;Z=b+v*r/d}
   }
   if(window.SohoTraffic&&k.world?.motion?.v)[X,Z]=k.world.motion.v.collide(X,Z,.19)
  }else if(k.world){[X,Z]=k.world.collide(X,Z,.19)}
  if(!valid(X,Z)){
   // Prefer the axis which preserves most of this step. On a diagonal
   // edge a pure X or Z fallback can be the same point forever. Try
   // projecting the motion on a nearby tangent, never across the wall.
   const u=X-x,v=Z-z,first=Math.abs(u)>Math.abs(v)
   if(first&&u&&valid(X,z))Z=z
   else if(v&&valid(x,Z))X=x
   else if(!first&&u&&valid(X,z))Z=z
   else{
     let okay=false
     for(const d of [.5,-.5,.8660254,-.8660254]){
       const c=Math.abs(d)===.5?.8660254:.5
       const a=x+c*(c*u-d*v),b=z+c*(d*u+c*v)
       if(!valid(a,b))continue
       X=a;Z=b;okay=true;break
     }
     if(!okay)return
   }
  }
  walk+=Math.hypot(X-x,Z-z);x=X;z=Z
 }
 function move(dt,seconds){
  if(rally?.active){
    if(!icePaused())placePaddle(rally.move(dt,keys))
    return
  }
  if(rally?.awake&&!icePaused())rally.idle(dt)
  if(hoops?.active){
    if(!icePaused())placeShooter(hoops.move(dt,keys))
    return
  }
  if(hoops?.awake&&!icePaused())hoops.idle(dt,x,z)
  if(rink?.active&&icePaused())return
  // Street heights, stairs and door tests use the walker, even with the
  // camera behind a nearby wall or above a lower road.
  if(!motor?.driving&&(window.__CS||cycle?.chase||bike?.changing||follow?.active||stride.air||stride.land))cam.position.set(x,eye,z)
  if(!onFoot()&&(requestJump||heldJump||stride.air||stride.land))grounded()
  if(chooser){if(k.directory?.open)closeChooser();return}
  if(Number.isFinite(seconds))routeAt=seconds
  if(k.parkedCar&&(k.parkedCar.x-x)**2+(k.parkedCar.z-z)**2>86*86)motor.cancel()
  if(motor?.driving){
    if(motor.step(dt,k.fares?.driveKeys?.(keys,seconds)??keys))exitDrive()
    else{
      const s=motor.state
      if(s.hornPending){
        const age=s.time-s.hornAt
        if(!s.active||s.hornStart!==s.startCount||age>.42)s.hornPending=false
        else if(s.hornStroke!==s.hornSerial||!s.cockpit||age>=.175){
          s.hornPending=false
          k.driveHorn?.()
        }
      }
      syncDrive()
    }
    return
  }
  const on=key=>+keys.has(key)
  const p=motionPad()
  if(seated){
    const standStick=leaned(p)
    if(!standStick)seated.waitStick=false
    if(on('KeyW')||on('KeyA')||on('KeyS')||on('KeyD')||on('ArrowUp')||on('ArrowDown')||standStick&&!seated.waitStick){leaveSeat();return}
    seated.t=Math.min(1,seated.t+dt*2.5)
    yaw+=(on('ArrowRight')-on('ArrowLeft'))*dt*1.58
    return
  }
  if(scope){
   const v=dt*598
   look((on('ArrowRight')+on('KeyD')-on('ArrowLeft')-on('KeyA'))*v,
        (on('ArrowDown')+on('KeyS')-on('ArrowUp')-on('KeyW'))*v)
   return
  }
  const f=p?-p.ly:on('KeyW')-on('KeyS')+on('ArrowUp')-on('ArrowDown')
  const r=p?p.lx:on('KeyD')-on('KeyA')
  const run=onShift()||p?.down(10)?1:p?.rt||0
  if(lift){
   if(transport(dt,f,r,run>=.5))return
   if(on('ArrowRight')||on('ArrowLeft'))look((on('ArrowRight')-on('ArrowLeft'))*dt*554,0)
   liftStep(dt);return
  }
  if(passenger&&(on('ArrowRight')||on('ArrowLeft')))passenger.target=null
  if(!rink?.active)yaw+=(on('ArrowRight')-on('ArrowLeft'))*dt*1.58
  // Keep movement on the moving floor. The service owns aisle and seat
  // clearances and hands back a platform position when the train stops.
  if(coach?.byRail&&dt>0&&!icePaused())rail?.walk?.(dt,Math.max(-1,Math.min(1,f)),r,yaw)
  if(transport(dt,f,r,run>=.5))return
  if(rink?.active){
    // A tap is a single skate stroke. Allow a little vertical leeway
    // while carving sideways so an almost-level stick can still coast.
    const brake=p?p.down(6)||f<-.18:on('Space')||on('KeyS')||on('ArrowDown')
    const push=p?(p.down(7)||f>.18?1:0):f
    const q=rink.step(dt,push,r+on('ArrowRight')-on('ArrowLeft'),brake,yaw,seconds)
    x=q.x;z=q.z;eye=q.eye;yaw=q.yaw
    return
  }
  if(flight){
   const up=p?p.rt-p.lt:on('Space')+on('KeyE')-on('KeyQ')-on('ControlLeft')-on('ControlRight')
   const full=p?p.down(10)||p.down(4):onShift()
   if(rise){
    rise.t=Math.min(1,rise.t+dt/.94)
    const t=rise.t*rise.t*(3-2*rise.t)
    eye=rise.y+(rise.h-rise.y)*t
    if(!rise.manual)pitch=rise.pitch+(rise.goal-rise.pitch)*t
    if(t===1||up<0)rise=null
   }
   const h=k.height?.(x,z)||0
   boost+=((full?1:0)-boost)*(1-Math.exp(-dt*12))
   const rate=clamp(11+Math.max(0,eye-h)*.19,11,93)+boost*146
   const speed=rate*dt
   // A teleport, vertical takeoff or a stationary Shift key should never
   // defer local geometry. Restore the normal plan on the first still frame.
   const reach=Math.hypot(r,f)
   k.cruising=rate*Math.min(1,reach)>(k.cruising?96:115)
   if(reach){
    const forward=f,norm=speed/Math.max(1,reach)
    x+=norm*(Math.sin(yaw)*forward+Math.cos(yaw)*r)
    z+=norm*(-Math.cos(yaw)*forward+Math.sin(yaw)*r)
    
   }
   eye=clamp(eye+clamp(up,-1,1)*speed,(k.height?.(x,z)||0)+1.4,2300)
   x=clamp(x,-6400,5500);z=clamp(z,-22400,11100)
   return
  }
  if(stairWay?.active){
    // Keep small off-axis corrections on the guided stair. Its mover
    // reads only the sign of f, so scale the walking time for the stick.
    if(p?Math.abs(r)>.32&&Math.abs(r)>.68*Math.abs(f):r)stairWay.release()
    else if(!k.directory?.open){
      const step=stairWay.move(p&&f?dt*Math.abs(f):dt,f,run>=.5,yaw,valid)
      if(step){x=step.x;z=step.z;eye=step.y;yaw=step.yaw;walk+=step.moved;return}
    }else return
  }
  // The View carries its visitors in the same rotating frame as the
  // lounge. Apply the turn before walking, leaving the stride at rest.
  if(dt>0&&window.MarquisTurntable&&!k.directory?.open){
    const rot=MarquisTurntable(x,z,eye,dt)
    if(rot){x=rot.x;z=rot.z;yaw+=rot.angle}
  }
  // Standing still on a moving tread must not bob like walking.
  // Compose the tread displacement with keyboard travel through the
  // same collision and grade checks. Flight and rides exit above.
  if(dt>0&&!stride.air&&k.escalators&&!k.directory?.open){
    const before=walk
    for(const carry of k.escalators)if(carry(x,z,eye,dt,translate))break
    walk=before
  }
  footStep(dt,f,r,run)
 }
 const fromHash=()=>{if(!(k.directory?.travel||k.directory?.jump)?.(location.hash.slice(1)))place(+(location.hash.slice(1)||1)-1)}
 // main.js reads the current hash once the directory and initial area
 // exist. A later history change must wait until the live frame loop owns
 // travel, including game launches and landing validation.
 addEventListener('hashchange',e=>{
   if(e.newURL&&e.newURL!==location.href)return
   if(window.walk)return fromHash()
   if(!k.directory)return
   const hash=location.hash
   const resume=()=>{
     if(!window.walk||k.resumeBootHash!==resume)return
     k.resumeBootHash=null
     if(location.hash===hash)fromHash()
   }
   k.resumeBootHash=hash===k.bootHash?null:resume
 })
 fromHash()
 return {pon(Y,P){yaw=Y;pitch=P},sitio(X,Z,E){x=X;z=Z;if(E!=null)eye=E;cam.position.set(x,eye,z)},salta(){requestJump=true},pies:()=>eye+stride.height-1.655,ojo:()=>eye,motorYa(){motor??=reserve||CityMotor(k,inDistrict);reserve=null;return motor},releaseCursor,changeView,follow:()=>follow,getThird:()=>third&&!rink?.active&&!hoops?.active&&!rally?.active,onFoot,drive,leaveTour,prepareDrive,driveCode:()=>motor?.code(),motor:()=>motor,fly,toggleFlight,landing,sit,chairs,useTram,useTransit,sail,rideWheel,rideCode,useLift,drawLift,
  bikeAfter,useBike,busAfter,useBus,lakeAfter,rideLake,boardCab,cabTick,aimScope,scopeCode,stairState:()=>stairWay?.state()??null,
  liftChoices:()=>chooser?.rows.map(s=>s.call.toFloor)??[],
  liftState:()=>lift?{site:lift.site.name,ride:lift.call,progress:lift.progress,opening:lift.opening,express:!!lift.express}:null,
  snap(){
    if(touchdown)return confirmGround()
    if(!rally?.active&&!hoops?.active&&!rink?.active&&!motor?.driving&&!seated&&!coach&&!skiff&&!cycle&&!flight&&!lift&&!wheel&&!scope)eye=level()
    lastLabel="";pose()
  },
  place,look,move,pose,go,translate,stops,valid,level,address,keys,inDistrict,tickSound:()=>sound(x,z,yaw,walk),state:()=>[x,z,yaw,pitch,eye+stride.height,cam.fov]}
}
