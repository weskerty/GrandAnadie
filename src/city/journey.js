'use strict'
// Carry one map destination from the street into the GT and back onto
// the sidewalk. The existing worker and turn card still own the drive.
;(()=>{
const {abs,atan2,sin,cos,min,max,hypot,PI}=Math
const feet=d=>d>=160.9344?(d/1609.344).toFixed(1)+' mi':max(10,Math.round(d*3.28084/10)*10)+' ft'
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const transfer={
 liberty:'Liberty ferry',ellis:'Liberty ferry','ellis-basin':'Liberty ferry',
 'ellis-slip':'Liberty ferry','ellis-landing':'Liberty ferry',
 'st-george-ferry':'Staten Island Ferry','st-george-air':'Staten Island Ferry',
 roosevelt:'Roosevelt Island Tram',icahn:'RFK footpath',
 'bike-brooklyn-return':'Brooklyn Bridge bike path',
 'bike-manhattan-return':'Manhattan Bridge bike path'
}
// These island stops have neither an in-game ferry nor a walking link.
const jumpOnly=new Set(['soissons','outlook-hill','williams','fort-jay','liggett'])
// Some directory cameras are upstairs or on the other side of the water.
// Reuse the public ground-level entrances in the local district models.
function entrances(k,places,regions,inside){
 const byName=new Map(k.world?.marks?.places?.map(s=>[s.name,s])||[])
 const here=(id,fallback)=>places[id]?.slice(1,3)||fallback
 const local=(id,x,z,fallback)=>byName.get(id)?.toWorld(x,z)||fallback
 const entries=new Map()
 function add(ids,p,door,access=null){
   if(!p)return
   const entry={x:p[0],z:p[1],door,access}
   for(const id of ids.split(' '))entries.set(id,entry)
 }
 add('met met-steps great-hall',here('met-steps',[-605.495,-7044.708]),'Fifth Avenue steps')
 add('guggenheim spiral',local('guggenheim',-1.1,18.2,[-609,-7565]),'Museum entrance')
 add('amnh rotunda',local('amnh',20.1,123,[-1447,-6743]),'Museum steps')
 add('library rose',local('library',0,71.8,[-414,-3732]),'Fifth Avenue steps')
 add('central concourse',local('central',0,68.5,[-82,-3849]),'42nd Street entrance')
 add('moma sculpture-garden moma-shop',here('moma'),'53rd Street entrance')
 add('whitney whitney-lobby whitney-terrace whitney-stairs',here('whitney'),'Museum plaza')
 add('empire empire86 empire102 empire-viewer empire-entrance',here('empire-entrance',here('empire')),'34th Street entrance')
 add('empire-lobby',here('empire'),'Fifth Avenue lobby')
 add('topoftherock rocknorth rock69 rock67 rocklift',here('30rock-50'),'50th Street entrance')
 add('30rock-lobby',here('30rock-plaza'),'Rockefeller Plaza')
 add('oneworld oneworld-entry oneworld100',here('oneworld-entry',here('oneworld')),'Observatory entrance')
 add('edge edge-glass',here('edge-entrance'),'The Shops entrance')
 add('oculus oculus-hall',here('oculus-steps'),'West entrance')
 add('whitehall whitehall-hall whitehall-slip whitehall-stairs whitehall-departures whitehall-skyline st-george-ferry st-george-air',
     local('whitehall',-33.8,-12.2,[427,2515]),'Whitehall entrance',[348,2488])
 add('liberty ellis ellis-basin ellis-landing ellis-slip liberty-boarding',here('liberty-boarding',[30,2528]),'Ferry pavilion',[-22,2365])
 add('roosevelt tram',local('tram',0,461.7,here('tram')),'Tram station stairs')
 add('icahn rfk-harlem',local('rfkHarlem',-13.22,191.35,[344.2,-10614.2]),'Randall’s Island footpath')
 add('henry-hudson henry-upper',here('henry-path'),'Inwood Hill path')
 add('manhattan-promenade',here('manhattan-walk'),'Manhattan footpath')
 add('bike-manhattan bike-manhattan-return',local('manhattanBridge',-44.31,901,[887.1,357.1]),'Canal Street bike path')
 add('bike-brooklyn bike-brooklyn-return',here('bike-brooklyn'),'Centre Street bike path')
 add('pier88-escalator pier88-departures gate88d pier88-roof',here('pier88'),'Pier 88 entrance')
 // The public end of Terrace Drive shortens the walk to the fountain
 // without directing a car onto the disconnected paths around the lake.
 add('bethesda',here('bethesda'),'Bethesda Fountain',[-708.3,-6207.3])
 add('bow',here('bow'),'Bow Bridge',[-1404,-6255])
 add('bridge bridge-brooklyn bridge-lookout bridge-lantern bridge-arches bridge-plaques bridge-manhattan',here('bridge'),'Manhattan approach')
 add('vanguard-club',here('vanguard'),'Club entrance')
 add('diner-room',here('empire-diner'),'Diner entrance')
 add('stonewall-bar',here('stonewall'),'Bar entrance')
 add('federal-rotunda federal-dome',here('federal'),'Federal Hall steps')
 add('nave rose-window',here('stjohn'),'Cathedral entrance')
 const landings={'pier-11':[728.45,2011.68],'east-34-ferry':[818.44,-3416.26],
   'stuyvesant-ferry':[1394.02,-2089.11],'east-90-ferry':[875.1,-7792.6]}
 for(const stop of globalThis.CityEastLandings?.stops||[]){
   const ids=stop.id==='pier-11'?'pier-11 slip-d island-pond':stop.id
   add(ids,stop.entry||here(stop.id),'Ferry landing',landings[stop.id])
 }
 const islands={...entries.get('liberty'),transfer:'Liberty ferry'}
 const tram={...entries.get('tram'),transfer:'Roosevelt Island Tram'}
 const pier86=here('intrepid-lift',here('pier86'))
 for(const id in places){
   if(regions[id]==='Liberty Island'||regions[id]==='Ellis Island')entries.set(id,islands)
   if(regions[id]==='Roosevelt Island')entries.set(id,tram)
   if(regions[id]==='Intrepid Museum'||/^(Intrepid|Concorde|Submarine Growler)( ·|$)/.test(places[id][0]))
     add(id,pier86,'Pier 86 museum entrance')
 }
 const grouped={'The Met':'met','New York Public Library':'library','Guggenheim Museum':'guggenheim',
   'Metropolitan Museum of Art':'met','American Museum of Natural History':'amnh','Museum of Natural History':'amnh',
   'Museum of Modern Art':'moma','The Museum of Modern Art':'moma',
   'One World Observatory':'oneworld','Empire State Building':'empire',
   'Grand Central':'central','Whitney Museum':'whitney'}
 for(const id of inside){
   if(entries.has(id)||!places[id])continue
   const group=entries.get(grouped[regions[id]])
   if(group){entries.set(id,group);continue}
   // Prefer an explicit door to the middle of a room. Only match an
   // outdoor stop belonging to the same site and close to the room.
   const stem=id.split('-')[0],[,x,z]=places[id]
   for(const suffix of ['entry','entrance','steps','street','outside','front','']){
     const key=suffix?stem+'-'+suffix:stem,place=places[key]
     if(!place||place[3]||inside.has(key)||abs(place[7]||0)>2.2)continue
     if(hypot(x-place[1],z-place[2])>65)continue
     add(id,[place[1],place[2]],'Street entrance');break
   }
 }
 return entries
}
function landmarks(k,places){
 const marks=[]
 for(const route of window.CityTours?.routes||[])for(const p of route.stations)marks.push(p)
 for(const id of ['times','flatiron','washington','bridge','empire','central','chrysler','oneworld','oculus','vessel',
    'library','bryant','herald','penn','apollo','littleisland','bull','nyse','federal','trinity','whitehall','moma','whitney']){
   const p=places[id]
   if(!p)continue
   const site=k.world?.marks?.places?.find(q=>q.name===id)
   const label=({library:'Public Library',amnh:'Natural History',moma:'MoMA',central:'Grand Central',
     whitehall:'Whitehall',washington:'Washington Sq.',empire:'Empire State'})[id]||p[0].split(' · ')[0]
   marks.push({label,x:site?.b?.x??p[1],z:site?.b?.z??p[2]})
 }
 return marks
}
// Look only at streamed ground near the pedestrian. Plan incrementally
// so a difficult waterfront or station forecourt cannot stall a frame.
// Coordinates are on an entrance-oriented grid. Validate intermediate
// points too, so the arrow can take the long way around the parked GT.
function *walkPath(k,nav,from,to,curb=from){
 let length=dist(from,to)
 if(!k.world?.valid||length>225||length<5.2)return null
 let districtBlocks
 function clear(x,z){
   const parked=k.parkedCar
   if(parked){
     const a=x-parked.x,b=z-parked.z
     if(abs(a*parked.fx+b*parked.fz)<2.69&&abs(a*parked.fz-b*parked.fx)<1.24)return false
   }
   let moved
   if(nav.inDistrict?.(x,z)){
     if(!nav.valid(x,z))return false
     // SoHo uses its own cast-iron frontages and pavement fixtures.
     // Match walk.translate instead of sampling the ordinary tile here.
     districtBlocks??=(k.blocks||[]).filter(b=>b[0]>=min(from.x,to.x)-69&&b[0]<=max(from.x,to.x)+69&&
       b[1]>=min(from.z,to.z)-69&&b[1]<=max(from.z,to.z)+69)
     for(const b of districtBlocks){
       const r=b[2]+.36,dx=x-b[0]
       if(abs(dx)<r&&dx*dx+(z-b[1])**2<r*r)return false
     }
     moved=k.world.motion?.v?.collide?.(x,z,.27)
   }else{
     if(!k.world.valid(x,z,true))return false
     moved=k.world.collide?.(x,z,.27)
   }
   return !moved||abs(moved[0]-x)+abs(moved[1]-z)<.012
 }
 // A free pin can be placed in the middle of a solid lot. Once that
 // block is loaded, move it to the first open frontage toward the road.
 // Preserve surveyed doors and named destinations exactly.
 if(to.id===null&&length<112&&to.door==='Map pin'&&!clear(to.x,to.z)){
   const span=dist(curb,to),dx=(curb.x-to.x)/(span||1),dz=(curb.z-to.z)/(span||1)
   for(let d=1.2;d<min(68,span);d+=1.2){
     const x=to.x+dx*d,z=to.z+dz*d
     if(clear(x,z)&&clear(x+dx*.75,z+dz*.75)){
       to.x=x;to.z=z;to.door='Street side'
       length=dist(from,to)
       break
     }
     yield
   }
   if(length<5.2)return [to]
 }
 const n=Math.ceil(length/1.5),u=(to.x-from.x)/n,v=(to.z-from.z)/n
 const step=length/n,seen=new Map(),front=[],space=new Map()
 function open(i,j){
   const key=i*512+j
   if(!space.has(key))space.set(key,clear(from.x+(i*u-j*v)/2,from.z+(i*v+j*u)/2))
   return space.get(key)
 }
 function push(i,j,prev=null){
   if(i< -14||i>n+14||abs(j)>28)return
   const key=i*256+j,old=seen.get(key)
   if(old?.closed)return
   const x=from.x+i*u-j*v,z=from.z+i*v+j*u
   let cost=0
   if(prev){
     const di=i-prev.i,dj=j-prev.j
     const road=k.world.measure?.(x,z)===-.145
     const turn=prev.prev&&(prev.i-prev.prev.i!==di||prev.j-prev.prev.j!==dj)
     cost=prev.cost+step*(di&&dj?Math.SQRT2:1)*(road?1.38:1)+(turn?.84:0)
     if(old&&cost>=old.cost||!open(2*i,2*j)||!open(2*i-di,2*j-dj))return
     if(di&&dj&&(!open(2*i-di,2*j)||!open(2*i,2*j-dj)))return
   }
   const h=hypot(i-n,j)*step
   const a=old||{x,z,i,j}
   a.cost=cost;a.score=cost+1.27*h;a.prev=prev;a.distance=h
   if(old)return
   seen.set(key,a);front.push(a)
 }
 push(0,0)
 for(let count=0;front.length&&count<800;count++){
   let best=0
   for(let i=1;i<front.length;i++)if(front[i].score<front[best].score)best=i
   let a=front[best]
   front[best]=front.at(-1);front.pop();a.closed=true
   // The target may sit on a door sill or just inside a ferry gate.
   if(a.distance<3.1){
     const route=[to]
     let di=0,dj=0
     while(a.prev){
       const dx=a.i-a.prev.i,dz=a.j-a.prev.j
       if(dx!==di||dz!==dj)route.push({x:a.x,z:a.z})
       di=dx;dj=dz;a=a.prev
     }
     if(route.length===2)return [to]
     return route.reverse()
   }
   for(const j of [0,-1,1]){
     push(a.i+1,a.j+j,a)
     if(j)push(a.i,a.j+j,a)
     push(a.i-1,a.j+j,a)
     yield
   }
 }
 return null
}
// One view per controller. Consumers borrow references for the current
// draw and never change the active route or copy it into another array.
const noLegs=Object.freeze([])
function guidance(out,mode,phase,goal,g,remaining,pilot){
 if(!goal||phase==='notice'||phase==='leaving'||phase==='stopping')return null
 const legs=g?.legs||pilot?.spec?.legs||noLegs
 out.mode=mode;out.phase=phase;out.goal=goal
 out.legs=legs;out.index=g?.index??0;out.end=legs.length-1
 out.total=g?.total??pilot?.spec?.length??remaining
 out.progress=g?.progress??(pilot?max(0,min(out.total,pilot.here)):0)
 out.remaining=g?.remaining??remaining;out.distance=g?.distance??out.remaining
 out.arrived=!!g?.arrived||phase==='done'||phase==='complete'
 out.nextTurn=g?.nextTurn??3;out.nextStreet=g?.nextStreet||goal.label
 out.sight=pilot?.sight||null
 // Find the leg ending at the next instructed bend. The road guide
 // stores distances to turn events, not indices in its polyline.
 let turn=-1
 if(out.end>=out.index&&abs(out.nextTurn)===1&&out.distance>.5&&!out.arrived){
   turn=out.index
   if(g.along){
     const at=out.progress+out.distance-.5
     let last=out.end
     while(turn<last){
       const mid=(turn+last)>>1
       if(g.along[mid]+legs[mid][5]<at)turn=mid+1
       else last=mid
     }
   }
 }
 out.turnIndex=turn
 return out
}
function walkingGuide(a,path){
 const legs=[]
 let total=0
 for(const b of path){
   const d=dist(a,b)
   legs.push([a.x,a.z,b.x,b.z,0,d])
   total+=d;a=b
 }
 return {legs,total,index:0}
}
function walkLeg(k,nav,q,pos){
 const t=q.target,walk=q.walk??={next:0}
 if(walk.route){
   const route=walk.route
   while(route.length>1&&dist(route[0],pos)<1.02){
     walk.from=route.shift();walk.guide.index++
   }
   const leg=route[0]
   if(dist(walk.from,pos)+dist(pos,leg)-dist(walk.from,leg)>1.55)walk.route=walk.guide=null
   else return route
 }
 if(!walk.solve&&q.clock>=walk.next&&dist(pos,t)<225){
   walk.from=pos;walk.solve=walkPath(k,nav,pos,t,q.curb)
 }
 if(!walk.solve)return null
 const until=performance.now()+.45
 for(let i=0;i<30;i++){
   const state=walk.solve.next()
   if(state.done){
     walk.solve=null;walk.next=q.clock+2.5
     if(!state.value||dist(pos,walk.from)>4.6)return null
     walk.guide=walkingGuide(walk.from,state.value)
     return walk.route=state.value
   }
   if(performance.now()>=until)break
 }
 return null
}
function Journey(k,nav,places,regions,groups,businessIds){
 const $=id=>document.getElementById(id)
 const panel=$('turn-card'),arrow=$('turn-symbol'),heading=$('turn-distance')
 const street=$('turn-street'),sub=$('turn-destination'),pin=$('journey-pin')
 const entries=entrances(k,places,regions,groups.inside)
 const sights=landmarks(k,places)
 const view={}
 let q=null
 function read(){
   if(k.fares?.active)return k.fares.guidance||null
   if(!q||q.phase==='notice')return null
   const foot=q.phase==='walk'||q.phase==='done'
   const guide=foot?q.walk?.guide:q.phase==='drive'&&q.driver.guide.goal===q.token?q.car.guide:null
   const left=q.phase==='done'?0:dist(q.prior,q.target)
   return guidance(view,foot?'walk':'drive',q.phase,q.target,guide,left)
 }
 const position=()=>{const [x,z,yaw]=nav.state();return {x,z,yaw}}
 const allowed=()=>!k.fares?.active&&!!window.CityMotor&&!!window.CityDriveGuide&&
   !!(nav.onFoot?.()||k.playerCar?.active||q?.phase==='joining')
 const transport=id=>transfer[id]||entries.get(id)?.transfer
 const offered=id=>!jumpOnly.has(id)&&(!groups.air.has(id)||!!transport(id))
 const caption=id=>transport(id)?'Via '+transport(id):entries.get(id)?.door
 function destination(id,p){
   const shop=businessIds.get(id)?.p
   let [,x,z]=p
   const entry=entries.get(id)
   let door=entry?.door
   if(shop){
     const d=max(2.1,(shop.gap||0)+.5)
     x=shop.x+shop.s*d;z=shop.z+shop.c*d;door='Shop entrance'
   }else if(entry){x=entry.x;z=entry.z}
   const [roadX,roadZ]=entry?.access||[x,z]
   const label=transport(id)||p[0].split(' · ')[0]
   return {id,label,x,z,door:door||'Map pin',roadX,roadZ,cue:''}
 }
 function hide(){
   pin.hidden=true
   arrow.style.removeProperty('transform')
   if(panel.dataset.journey){
     delete panel.dataset.journey
     panel.hidden=true
   }
 }
 function end(){
   if(!q)return false
   const old=q;q=null
   if(old.token&&old.driver?.guide?.goal===old.token)old.driver.guide.finish()
   hide()
   return true
 }
 function card(top,title,line,icon,angle=0){
   panel.dataset.journey=icon;panel.hidden=false
   arrow.dataset.turn=icon
   if(icon==='walk')arrow.style.transform='rotate('+Math.round(angle*180/PI)+'deg)'
   else arrow.style.removeProperty('transform')
   if(top!==heading.textContent)heading.textContent=top
   if(title!==street.textContent)street.textContent=title
   if(line!==sub.textContent)sub.textContent=line
 }
 function notice(top,line){
   q.phase='notice';q.until=q.clock+6
   pin.hidden=true
   card(top,q.target.label,line,'none')
 }
 function waitForCar(){
   const driver=nav.motor?.(),s=k.playerCar
   if(!s||!driver?.driving||s!==driver.state||s.parked||!driver.guide){
     notice('No nearby car','Try again beside a street')
     return
   }
   q.phase='joining';q.driver=driver;q.car=s;q.count=s.startCount
   pin.hidden=true
   card('Starting drive',q.target.label,'Finding a clear lane','straight')
 }
 function start(id,p){
   if(!allowed()||!p||!offered(id))return false
   const target=destination(id,p)
   if(!Number.isFinite(target.x+target.z+target.roadX+target.roadZ))return false
   end()
   const origin=position()
   q={phase:'start',target,clock:0,origin,prior:origin,seen:new Set(),cueUntil:0,sample:0}
   // A destination already on this corner needs no drive around the block.
   if(!k.playerCar&&dist(target,origin)<38){onPark();return true}
   if(!k.playerCar&&!nav.drive(null,48)){notice('Start at street level','Try again near a road');return true}
   waitForCar()
   return true
 }
 function onPark(s=null){
   if(!q||s&&q.car!==s)return
   if(s&&q.phase!=='drive'){end();return}
   q.phase='walk';q.walk=null;q.prior=position();q.token=null;q.target.cue=''
   q.point??=new k.T.Vector3()
   foot(q.prior)
 }
 function cue(s,g){
   const t=q.target
   if(!g||g.arrived||g.remaining<95||g.distance<85||abs(s.speed)<1.4){t.cue='';return}
   if(q.cueUntil>q.clock)return
   t.cue=''
   if(q.sample>q.clock)return
   q.sample=q.clock+.4
   let best=Infinity,name='',side=''
   for(const p of sights){
     if(t.label===p.label||q.seen.has(p.label))continue
     const dx=p.x-s.x,dz=p.z-s.z
     const along=dx*s.fx+dz*s.fz,across=dz*s.fx-dx*s.fz
     if(along<12||along>68||abs(across)<8||abs(across)>84)continue
     const score=abs(across)+.4*along
     if(score>=best)continue
     best=score;name=p.label;side=across>0?'right':'left'
   }
   if(name){
     q.seen.add(name);t.cue=name+' on the '+side
     q.cueUntil=q.clock+4.25;q.sample=q.clock+13
   }
 }
 function foot(pos){
   const t=q.target,d=dist(t,pos)
   if(d<5.2){
     pin.hidden=true
     q.phase='done';q.walk=null;q.until=q.clock+5.2
     card('Arrived',t.label,t.door,'done');return
   }
   const route=walkLeg(k,nav,q,pos),next=route?.[0]||t
   let left=dist(pos,next)
   if(route)for(let j=1;j<route.length;j++)left+=dist(route[j-1],route[j])
   const g=q.walk.guide
   if(g){
     g.distance=dist(pos,next);g.remaining=left;g.progress=max(0,g.total-left)
     const a=g.legs[g.index],b=g.legs[g.index+1]
     g.nextTurn=b?Math.sign((a[2]-a[0])*(b[3]-b[1])-(a[3]-a[1])*(b[2]-b[0])):3
     g.nextStreet=t.door
   }
   const angle=atan2(next.x-pos.x,pos.z-next.z)-pos.yaw
   const turn=atan2(sin(angle),cos(angle))
   const side=abs(turn)<.32?'Ahead':abs(turn)>2.58?'Behind':turn<0?'Left':'Right'
   const line=next===t?t.door+'  ·  '+side:side+' for '+feet(dist(pos,next))+'  ·  '+t.door
   card(feet(left)+' on foot',t.label,line,'walk',turn)
   const cam=k.camera
   // The arrow may point around a parked car while the door itself is
   // in view. Project the destination independently of the next turn.
   if(d>260||!cam){pin.hidden=true;return}
   const point=q.point.set(t.x,(k.height?.(t.x,t.z)||0)+1.91,t.z)
   cam.updateMatrixWorld()
   point.project(cam)
   const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2
   pin.hidden=point.z>1||point.z<0||!Number.isFinite(x+y)||x<23||x>innerWidth-23||y<100||y>innerHeight-54
   if(!pin.hidden)pin.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0)'
 }
 function update(dt){
   if(!q)return
   if(k.fares?.active||k.flying||k.passenger||k.bikeRide?.riding||k.busRide?.riding||k.railRide?.riding||k.tram?.riding||k.skiff)return end()
   q.clock+=dt
   if(q.phase==='notice'||q.phase==='done'){
     if(q.clock>q.until||k.playerCar&&(k.playerCar!==q.car||k.playerCar.startCount!==q.count))end()
     return
   }
   if(q.phase==='walk'){
     if(k.playerCar){waitForCar();return}
     const p=position()
     if(dist(p,q.prior)>14)return end()
     q.prior=p
     foot(p)
     return
   }
   const s=q.car,driver=q.driver
   if(!driver.driving||s!==k.playerCar||s.startCount!==q.count||s.parked){
     if(q.phase==='joining'&&!k.playerCar&&nav.onFoot?.()&&dist(position(),q.origin)<2.2)
       notice('No nearby car','Try again beside a street')
     else end()
     return
   }
   if(q.phase==='joining'){
     if(!s.active||s.boarding)return
     const t=q.target
     hide()
     if(!driver.guide.start(t.roadX,t.roadZ,t.label,t))return end()
     q.phase='drive';q.token=driver.guide.goal
     if(nav.driveCode)history.replaceState(null,'','#'+nav.driveCode())
   }
   if(!q.token||driver.guide.goal!==q.token)return end()
   const last=s.guide?.legs?.at(-1)
   if(last&&(last[2]!==q.curb?.x||last[3]!==q.curb?.z))q.curb={x:last[2],z:last[3]}
   cue(s,s.guide)
 }
 $('end-route').onclick=end
 return {start,end,update,onPark,allowed,offered,caption,entrance:id=>entries.get(id),
   get guidance(){return read()},
   get walk(){return q?.phase==='walk'?q.walk?.route:null},
   get target(){return q&&q.phase!=='notice'?q.target:null},
   get phase(){return q?.phase||null}}
}
Journey.guidance=guidance
if(typeof module==='object'&&module.exports)module.exports={Journey,entrances,walkPath}
if(typeof window!=='undefined')window.CityJourney=Journey
})()

