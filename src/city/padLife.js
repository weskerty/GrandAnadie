// The current vehicle or walk.js prompt owns these presses. Movement
// tuples are hints only. The on-foot and ride solvers read the analog pad.
;((host)=>{
'use strict'
const look=[19,null,'Look'],move=[18,null,'Move'],run=[7,null,'Run'],sprint=[10,null,'Sprint']
const jump=[0,'Space','Jump'],camera=[5,'KeyC','Camera'],fly=[4,'KeyF','Fly'],drive=[3,'KeyV','Drive']
const stand=[1,'KeyE','Stand up'],interact=[2,'KeyE','Interact']

// Read only the existing controls. Do not run boarding/seat searches a
// second time, alter a live offer, inspect layout or include its <kbd>.
let doc,nodes,spans
function controls(){
   if(doc===host.document&&nodes)return
   doc=host.document
   nodes=Object.create(null);spans=Object.create(null)
   for(const id of ['elevator','viewfinder','climb','bus-offer','bike-offer','karaoke',
      'market-offer','ride','river-seat-label','back-page','next-page','new-book']){
      const node=nodes[id]=doc?.getElementById?.(id)
      spans[id]=node?.querySelector?.('span')||node
   }
}
function enabled(id){
   const el=nodes[id]
   return el&&!el.hidden&&!el.disabled
}
function label(id,fallback){
   return spans[id]?.textContent||fallback
}
function offer(id,fallback){
   return enabled(id)?label(id,fallback):''
}
function transit(list){
   const text=offer('ride','Board')
   if(text)list.push([13,'KeyT',text])
}
function foot(k){
   // Same E precedence as walk.js, including the sport invitation but
   // never the court controls. A disabled boarding prompt is informational.
   const text=k.hoops?.prompt?.()||k.rally?.prompt?.()||k.rink?.prompt?.()||
      offer('viewfinder','Use viewer')||offer('karaoke','Karaoke')||
      offer('bus-offer','Board')||offer('bike-offer','Ride a shared bike')||
      offer('market-offer','Interact')||offer('climb','Climb stairs')||
      offer('elevator','Elevator')
   const list=[]
   if(text)list.push([2,'KeyE',text])
   transit(list)
   list.push(jump)
   if(!text)list.push(interact)
   list.push(drive,fly,camera,move,look,run,sprint)
   return list
}
function chair(k){
   const list=[]
   if(k.seated==='rose'){
      if(!nodes['back-page']?.disabled)list.push([14,'ArrowLeft','Previous page'])
      if(!nodes['next-page']?.disabled)list.push([15,'ArrowRight','Next page'])
      if(!nodes['new-book']?.disabled)list.push([2,'KeyB','Change book'])
   }
   // At the tasting menu E may accept the next course. Moving the stick
   // still stands up there without also triggering the table interaction.
   const meal=k.seated==='eleven'&&offer('market-offer','')
   if(meal&&meal!=='Stand up')list.push([2,'KeyE',meal],[18,null,'Stand up'])
   else list.push(stand)
   list.push(look)
   return list
}
function ferry(k){
   if(!k.aboard?.river)return [[1,'KeyT',label('ride','Return to shore')],move,look,run,sprint,fly]
   // The East River vessel has independent nearest-pier and scheduled
   // disembarkation. The automatic approach deliberately disables skip.
   const list=[]
   if(k.aboard.stop)list.push([1,'KeyT','Step ashore'])
   else{
      if(!k.aboard.approaching&&!nodes.ride?.disabled)list.push([13,'KeyT','Skip to next pier'])
      list.push([2,'KeyE','Nearest pier'])
   }
   list.push([5,'KeyC',label('river-seat-label','Sit')],[4,'KeyX','Other side'],move,look,run,sprint)
   return list
}
function skiff(r){
   if(r.radio)return [[18,null,'Steer / trim'],camera,[1,'KeyT','Return to dock'],look,fly]
   if(r.carriage)return [camera,[7,null,'Trot'],[1,'KeyT','End ride'],look,fly]
   return [[7,null,'Speed up'],[1,'KeyT','Return to dock'],look,fly]
}
function coach(rail){
   const list=[]
   if(rail?.motion?.localSubway)list.push([18,null,'Walk aisle'])
   list.push([5,'KeyC','Change seat'],rail?[13,'KeyT','Skip to stop']:[2,'KeyE','Request stop'],look,fly)
   return list
}
function bike(){
   const text=label('bike-offer','')
   const action=/dock here|return bike/i.test(text)?'Dock bike':'Dismount'
   return [[2,'KeyE',action],[1,'KeyB','Bell'],camera,[7,null,'Pedal'],[6,null,'Brake'],
       [18,null,'Steer'],[0,null,'Sprint'],look,fly]
}
function flight(){
   const list=[]
   transit(list)
   list.push([1,'KeyF','Land'],[7,null,'Rise'],[6,null,'Descend'],[4,null,'Boost'],
       drive,move,look,[10,null,'Boost'])
   return list
}
host.CityPadLife=function(p){
   const w=p?.w,k=p?.k||w?.k
   if(!w||!k||k.photo?.active||w.motor?.()?.driving||k.hoops?.active||k.rally?.active)return []
   controls()
   // Some anchored views share the flying flag with free flight. A
   // carousel or deck must resolve before offering airborne controls.
   if(k.passenger)return ferry(k)
   if(k.carousel)return [[1,'KeyT','Leave carousel'],look,fly]
   if(k.skiff)return skiff(k.skiff)
   if(k.tram?.riding)return [[1,'KeyT','Nearest station'],look,fly]
   if(k.railRide?.riding)return coach(k.railRide)
   if(k.busRide?.riding)return coach(null)
   if(k.bikeRide?.riding)return bike()
   if(k.scope)return [[7,'Equal','Zoom in'],[6,'Minus','Zoom out'],[1,'KeyE','Step back'],[19,null,'Aim']]
   if(k.seated)return chair(k)
   if(k.rink?.active)return [[18,null,'Skate'],[7,null,'Push'],[6,null,'Brake'],[1,'KeyE','Take off skates'],look]
   if(k.flying)return flight()
   const ride=w.liftState?.()
   if(ride)return ride.express?[look]:[[2,'KeyE',label('elevator','Skip ride')],look]
   if(w.stairState?.())return [[18,null,'Climb'],[1,'KeyE','Release'],[7,null,'Faster'],sprint,look]
   if(w.onFoot?.()===false)return []
   return foot(k)
}
})(window)
