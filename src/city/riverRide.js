// Controls and deck motion for the four East River passenger services.
// The vessel owns every passenger pose and the clock, including after a
// skip. The camera only interpolates between real deck and seat locations.
;(()=>{
'use strict'
const clamp=x=>Math.min(1,Math.max(0,x))
const keyFor={KeyC:'river-seat',KeyX:'river-side',KeyE:'river-shore'}
const $=id=>document.getElementById(id)
function primarySide(deck){
 // Face the Manhattan shore by default on either leg, then respect X.
 return Math.cos(deck.heading-.19)<0?-1:1
}
// World-space look points above the waterfront. Use a visible skyline
// feature on the chosen side of the boat, never turn through the cabin
// or keep following it after manual look. Heights are framing targets.
const views=[
  [-147,1547,152,1.4],[463,1803,91,1.13], // trade centre, financial district
  [1290,1308,42,1.2],[1546,867,54,1.06],[2212,-411,56,1.34], // East River bridges
  [-370,-3146,142,1.04],[112,-3910,125,1.05],[801,-4036,61,1.16],
  [1082,-5308,53,1.29],[742,-4860,107,.89],[721,-6561,64,.76],
  [792,-7823,19,.83],[457,-8680,61,.71],[535,-10614,25,1.]
]
function frameCity(deck){
  if(!deck?.river)return deck
  let best=0,site=null
  for(const point of views){
    const dx=point[0]-deck.x,dz=deck.z-point[1],d=Math.hypot(dx,dz)
    if(d<95||d>4280)continue
    const along=Math.cos(Math.atan2(dx,dz)-deck.yaw)
    if(along<.42)continue
    const score=point[3]*(.57+.43*along)*Math.min(d/288,1)/(1+d/2200)
    if(score>best){best=score;site=point}
  }
  deck.sight=site
  return deck
}
function clock(s){
 const n=Math.max(0,Math.ceil(s))
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
window.CityRiverDeck=function(k,departure,deck,leave,instant){
 const fleet=k.world.ferries,id=deck.id,seat=$('river-seat'),ride=$('ride')
 const label=$('ride-name'),name=$('river-next'),progress=$('river-remaining')
 const veil=$('river-cut')
 let side=primarySide(deck),amount=0,sitting=false,pose=null,prior='',priorSecond=-1,priorProgress=-1
 const walker=fleet.walker?.(id,side)
 let veilAnimation,closed=false,switched=false
 function cut(short){
   if(!veil?.animate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
   veilAnimation?.cancel()
   veilAnimation=veil.animate([{opacity:short?.63:1},{opacity:short?.4:.94,offset:.32},{opacity:0}],
     {duration:short?239:720,easing:'ease-out'})
 }
 function attach(next){
   pose=next
   const stop=next.stop,target=stop||next.next
   const status=stop?'landed':next.approaching?'approach':'underway'
   const stamp=status+target.id
   if(prior!==stamp){
     prior=stamp;priorSecond=-1
     name.textContent=target.title
     ride.disabled=status==='approach'
     label.textContent=stop?'Step ashore':next.approaching?'Docking':'Skip to next pier'
     ride.classList.toggle('docking',!!next.approaching)
     $('river-shore').hidden=!!stop
   }
   const time=Math.ceil(next.eta)
   if(time!==priorSecond){
     priorSecond=time
     progress.textContent=stop?'At the pier':next.approaching?'Arriving in '+time+' s':(next.eta>=420?'Manhattan · ':'Next stop · ')+clock(time)
   }
   const value=stop?1000:Math.floor(1000*clamp(next.progress))
   if(value!==priorProgress){
     priorProgress=value
     ride.style.setProperty('--progress',(value*.1).toFixed(1)+'%')
   }
   return next
 }
 function seated(value){
   sitting=value
   seat.setAttribute('aria-pressed',String(sitting))
   $('river-seat-label').textContent=sitting?'Stand':'Sit'
 }
 function view(at,dt=0,yaw=deck.yaw,forward=0,right=0,fast=false){
   if(sitting&&(forward||right))seated(false)
   amount=clamp(amount+(sitting?1:-1)*dt*1.48)
   const t=amount*amount*(3-2*amount)
   const live=walker?walker.frame(at,dt,yaw,forward,right,fast,side,t):fleet.deck(id,at,side,t)
   return live?.river?attach(live):null
 }
 function act(code,time){
   if(closed||!pose||k.directory?.open||k.photo?.active||k.menu?.open)return
   if(code==='KeyC'){
     if(!sitting&&walker?.seatCut?.())cut(true)
     seated(!sitting)
   }else if(code==='KeyX'){
     switched=true;side=-side
     cut(true);instant(view(time),true)
   }else if(code==='KeyE')leave(pose.stop||pose.nearest)
   else if(code==='KeyT'){
     if(pose.stop){leave(pose.stop);return}
     if(pose.approaching)return
     const landing=fleet.approach(id,time,14)
     if(!landing)return
     if(!switched)side=primarySide(landing)
     cut(false);instant(frameCity(view(time)),true)
     k.shadowDirty=true
   }
 }
 for(const [code,key] of Object.entries(keyFor)){
   const control=$(key)
   control.onclick=()=>{control.blur();act(code,k.time.value)}
 }
 document.body.classList.add('river-deck')
 seat.setAttribute('aria-pressed','false')
 $('river-seat-label').textContent='Sit'
 function dispose(){
   closed=true
   for(const key of Object.values(keyFor))$(key).onclick=null
   document.body.classList.remove('river-deck')
   ride.classList.remove('docking')
   ride.disabled=false
   veilAnimation?.cancel()
 }
 return {initial:frameCity(view(departure)),view,act,dispose}
}
})()
