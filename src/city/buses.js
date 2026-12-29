'use strict'
// Dwell and routing are secondary controllers on the *same* drivers that
// CityTraffic reserves junctions and calculates headways for. No ghost lanes.
;(()=>{
 const workerSide=typeof window==='undefined'&&typeof importScripts==='function'
 if(workerSide)self.window=self
 let shared
 // The Greene Street district uses its own slab and curb collision data.
 // On Broadway its ground sits inside the city terrain hole. Consult
 // those slabs only for a bus door, keeping other sidewalk tests intact.
 const pavement=(k,x,z)=>window.SohoTraffic?.surface(x,z)??k.world.measure(x,z)
 // The west sidewalk at 80th Street is part of the museum forecourt.
 const paved=(h,x,z)=>h===0||h===.007&&x> -615&&x< -581&&z> -6935&&z< -6881
 function openCurb(k,x,z,landing=false){
  const local=window.SohoTraffic?.surface(x,z)
  if(local==null){
   const w=k.world
   return paved(w.measure(x,z),x,z)&&(landing?w.landingSite(x,z):!w.valid||w.valid(x,z,true))
  }
  if(local!==0||k.docks?.blocked(x,z,.32))return false
  for(const b of k.blocks||[])if((x-b[0])**2+(z-b[1])**2<(.32+b[2])**2)return false
  return true
 }
 const longService=/^(?:M(?:14[AD]|15|34A?|60)\+|M10[1-3]|M15)$/
 // Bridge the three former overhang exclusions below the museum.
 // The two MTA flags are 400120 and 400121. Preserve the archive's
 // route indices, and never mutate its tables or its hazard list.
 function museumStops(data){
   const [routes,stops,rows,hazards]=data
   const source=rows.find(row=>row[0]===12292&&row[1]===41762)
   if(!source||rows.some(r=>r[0]===12296))return data
   const paths=source[2],calls=source.slice(3).map(q=>[q[0],246,stops.length])
   return [routes,stops.concat('5 AV/E 79 ST'),rows.concat([
     [12453,44491,paths],[12386,46863,paths],[12296,47226,paths,...calls]
   ]),hazards]
 }
 // Public directory rows stop at field 7. The remaining fields bind a
 // timed departure to a particular surveyed stop and trip pattern.
 const seats=[
   {name:'Front aisle',x:.11,y:1.83,z:-2.81,yaw:0},
   {name:'Curb window',x:.927,y:1.59,z:-2.392,yaw:1.068},
   {name:'Access bay',x:-.678,y:1.524,z:-1.831,yaw:-1.028},
   {name:'Back seat',x:.038,y:1.927,z:4.98,yaw:0,rear:true}
 ]
 const starts=[
   ['bus-m55-houston','M55 · West Houston to Barclay','SoHo',151.118,-421.45,.557,.062,70,93612,'M55'],
   ['bus-m55','M55 · Broadway through SoHo','Prince Street',149.514,-275.46,.581,.066,72,93601,'M55'],
   ['bus-m42','M42 · East to Grand Central','Times Square',-1040.3,-3763.6,-.86,.03,67,-339984,'M42'],
   ['bus-m4','M4 · South on Fifth Avenue','Rockefeller Center',-435.4,-4390.5,.48,.015,66,-330802,'M4'],
   ['bus-m14','M14A · East to Union Square','Chelsea',-785.7,-1557.1,-1.09,.03,67,-329315,'M14A+',true],
   ['bus-m15','M15 · South on Second Avenue','Upper East Side',209.7,-7483.1,.49,.01,65,-341466,'M15',true],
   ['bus-m101','M101 · South on Lexington','Midtown East',81,-3630.8,.49,.012,65,-329767,'M101'],
   ['bus-m34','M34 · East on 34th Street','Empire State Building',-302.1,-3170.1,-1.1,.02,67,-334466,'M34+'],
   ['bus-m23','M23 · West to Chelsea Piers','Chelsea',-933.524,-2273.963,2.025,-0.028,67,11965,'M23+'],
   ['bus-m14d','M14D · West to the High Line','Union Square',-287.095,-1610.097,2.027,-0.028,67,3992,'M14D+'],
   ['bus-m50','M50 · West to Rockefeller Center','Midtown East',370.587,-4435.453,2.028,-0.028,67,7912,'M50'],
   ['bus-m79','M79 · West to the Met','Upper East Side',650.208,-6885.994,2.029,-0.028,67,6284,'M79+'],
   ['bus-m22','M22 · West on Chambers Street','Tribeca',7.816,1013.641,2.073,-0.028,67,12222,'M22'],
   ['bus-m7','M7 · South past Central Park','Harlem',-1768.851,-9693.561,0.459,-0.028,67,6436,'M7'],
   ['bus-m125','M125 · West on 125th Street','East Harlem',-19.846,-10588.231,2.03,-0.028,67,1965,'M125'],
   ['bus-m98','M98 · North on Fort Washington','Washington Heights',-3193.053,-14906.513,-2.909,-0.028,67,12890,'M98'],
   ['bus-m21','M21 · West on Houston Street','Hudson Square',-584.664,-411.545,1.649,-0.028,67,2452,'M21'],
   ['bus-m86','M86 · West to Broadway','Upper West Side',-1550.689,-7325.035,2.028,-0.028,67,4135,'M86+'],
   ['bus-m22-east','M22 · East on Madison Street','Chinatown',1137.39,640.54,-1.48,-0.054,67,8245,'M22'],
   ['bus-m12','M12 · West to Little Island','Chelsea',-1155.754,-1555.398,2.027,-0.028,67,15124,'M12'],
   ['bus-m10','M10 · South along Central Park West','Upper West Side',-1550.861,-8409.822,0.45,-0.028,67,12376,'M10'],
   ['bus-m57','M57 · West on 57th Street','Sutton Place',559.181,-5095.021,2.03,-0.028,67,11536,'M57'],
   ['bus-m42-west','M42 · West to Eleventh Avenue','Turtle Bay',405.616,-3878.409,2.028,-0.028,67,9328,'M42'],
   ['bus-m8','M8 · West to Christopher Street','East Village',572.063,-1259.656,2.042,-0.028,67,12103,'M8'],
   ['bus-m5','M5 · Fifth Avenue from the Plaza','Midtown',-476.87,-5053.818,0.458,-0.028,67,-343644,'M5'],
   ['bus-m1','M1 · North on Madison Avenue','East 46th Street',-242.09,-4138.877,-2.521,.02,69,-74218,'M1'],
   ['bus-m72','M72 · West to Central Park','Upper East Side',484.867,-6297.935,2.03,-0.028,67,7862,'M72'],
   ['bus-m34-west','M34 · West past Penn Station','Murray Hill',446.923,-3237.447,2.031,-0.028,67,613,'M34+'],
   ['bus-m101-south','M101 · South on Amsterdam Avenue','Washington Heights',-2442.838,-13861.773,0.461,-0.028,67,1770,'M101'],
   ['bus-m11','M11 · South to Cathedral Parkway','West Harlem',-2277.322,-11226.442,0.458,-0.028,67,13631,'M11'],
   ['bus-m3','M3 · South on St Nicholas Avenue','Hamilton Heights',-2114.665,-12471.33,0.245,-0.028,67,5232,'M3'],
   ['bus-m106','M106 · West to Fifth Avenue','East Harlem',306.976,-9064.868,2.03,-0.028,67,14651,'M106'],
   ['bus-m14a-south','M14A · Avenue A to Delancey Street','East Village',1037.642,-1400.393,0.46,-0.028,67,3498,'M14A+'],
   ['bus-m79-park-west','M79 · West to Natural History','Central Park',-1056.997,-6762.5,1.873,-0.026,69,79002,'M79+'],
   ['bus-m79-park-east','M79 · East to the Met','Central Park',-1024.873,-6754.288,-1.269,-0.026,69,79012,'M79+'],
   ['bus-m86-park-west','M86 · West to Broadway','Central Park',-968.026,-7380.862,2.096,-0.026,69,86002,'M86+'],
   ['bus-m86-west','M86 · West across Central Park','Upper East Side',-13.474,-7418.579,1.877,-0.028,67,7834,'M86+'],
   ['bus-m86-east','M86 · East across Central Park','Upper West Side',-2187.831,-7263.424,-1.273,-0.028,67,1459,'M86+'],
   ['bus-m86-park-east','M86 · East to Fifth Avenue','Central Park',-966.8,-7370.007,-1.023,-0.026,69,86012,'M86+'],
   ['bus-met','M4 · The Met to Midtown','Fifth Avenue',-589.551,-6896.95,.538,.042,67,-77828,'M4']
 ]
 window.CityBusStarts=starts.map(a=>a.slice(0,8))
 // Short, measured deviations toward an actual curb. The analytic
 // derivative keeps the steered front axle tangent to the approach.
 // This same function is used by the offline trailer sweep.
 function pullIn(q,offset,span,d){
  if(Math.abs(d)>=span)return
  const a=1-Math.abs(d)/span,u=1-a
  const right=offset*a*a*a*(10+a*(-15+6*a))
  const slope=Math.sign(d)*offset*30*a*a*u*u/span,f=1/Math.sqrt(1+slope*slope)
  const dx=q.dx,dz=q.dz
  q.x-=dz*right;q.z+=dx*right
  q.dx=f*(dx-dz*slope);q.dz=f*(dz+dx*slope)
 }
 async function fetchRoutes(){
  const response=await fetch('data/bus.bin')
  if(!response.ok)throw Error('bus.bin '+response.status)
  const plain=response.body.pipeThrough(new DecompressionStream('gzip'))
  return new Response(plain).json()
 }
 // One sheet is shared by the front, curb and rear displays. Where the
 // timetable has both local and limited runs, our street simulation calls
 // at every fitted stop on that route. Only the M98 always runs limited.
 function headsign(line){
  if(!line)return {route:'',destination:'NOT IN SERVICE',detail:'',rear:'NIS'}
  const [route,place,direction]=line,south=direction==='S'
  let detail=''
  if(route.endsWith('+'))detail='LIMITED STOPS'
  else if(route==='M98')detail='LIMITED'
  else if(route==='M15')detail=south?'LOCAL VIA 2 AV':'LOCAL VIA 1 AV'
  else if(route==='M5')detail=south?'LOCAL VIA 5 AV':'LOCAL VIA 6 AV'
  else if(route==='M101')detail=south?'LOCAL VIA LEX AV':'LOCAL VIA 3 AV'
  else if(/^M[1-4]$/.test(route))detail=(route==='M3'?'':'LOCAL ')+(south?'VIA 5 AV':'VIA MADISON AV')
  else if(route==='M11')detail=south?'VIA 9 AV':'VIA 10 AV'
  else if(route==='M10')detail='VIA 8 AV'
  else if(route==='M102'||route==='M103')detail=south?'VIA LEXINGTON AV':'VIA 3 AV'
  else if(/^M(42|50|57|66|72|96)$/.test(route))detail='CROSSTOWN'
  return {route,destination:place.replace(/ LTD$/,''),detail,rear:route}
 }
 window.CityBuses=function CityBuses(k){
  const {T,scene,eye}=k,{min,max,abs,hypot,sqrt,round}=Math
  const table=new Map(),pool=[],artPool=[],visible=[],templates=[],panels=new Map(),boards=[]
  const bays=new Map(),termini=new Map(),connections=new Map()
  function setBays(rows,ends,links){
   bays.clear();termini.clear();connections.clear()
   if(k.height)window.CityTransverse?.setBays(bays)
   if(k.height)window.SohoTraffic?.setBays(bays)
   for(const item of links||[])connections.set(item[0],item)
   for(const key of ends||[])termini.set(Math.floor(key*.25),key&3)
   for(const [id,hash,station,cm,dm,shift=0] of rows||[]){
    let stops=bays.get(id)
    if(!stops)bays.set(id,stops=new Map())
    stops.set(station,{hash,offset:cm*.01,span:dm*.1,shift:shift*.01})
   }
  }
  let lines=[],names=[],destroyed=false,high,low,door,wheel,lights,flash,flashHead,flashTail,shade,artShade,glass,occupants
  let cabin,tailPeople,operator,approved,commuter
  let risky=new Set()
  const configure=data=>{
   const [routes,stops,rows,hazards]=k.routeZipper===false?data:museumStops(data)
   risky=new Set(hazards)
   if(destroyed)return
   lines=routes;names=stops
   for(const [id,hash,paths,...calls] of rows)table.set(id,{hash,paths,calls})
   // The 43rd and 50th Street survey points refer to the stop flag.
   // Stand beyond the first zebra and before the second one. A 12 m
   // vehicle queued there must leave room for the full-width stripe.
   for(const [id,hash,station,center] of [[2158,24214,150,246],[15137,23915,644,555]]){
    const row=table.get(id)
    if(row?.hash===hash)row.calls=row.calls.map(c=>c[1]===station?[c[0],center,c[2]]:c)
   }
   if(k.height&&window.CityTransverse)names=window.CityTransverse.schedules(lines,names,table)
   if(k.height&&window.SohoTraffic)names=window.SohoTraffic.schedules(lines,names,table)
  }
  if(k.busData)configure(k.busData)
  const ready=k.busData?Promise.resolve():(shared??=fetchRoutes()).then(configure).catch(error=>console.warn('Bus service unavailable',error))
  const lane=r=>{
   r=r.transit||r.museumLane||r
   const entry=table.get(r.id)
   return entry&&entry.hash===((round(r.x*10)*37+round(r.z*10))&65535)?entry:null
  }
  let seed=53
  function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
  // A directory jump to a stop finds a service at its berth. Install the
  // vehicle with the initial local traffic, before seeding random drivers.
  // Do not replace traffic at an already occupied part of the curb.
  const dispatched=new WeakSet()
  let requested,reserved,due=0
  function release(){
   if(reserved)reserved.requestedBay=null
   reserved=requested=null
  }
  function depart(id){
   // An explicit return to a directory stop may not change a single
   // traffic tile. Allow one new dispatch even in that case.
   release();requested=starts.find(s=>s[0]===id)
   due=0
  }
  function dispatch(roads,spawn,clock=0){
   if(k.flying||k.rider){release();return}
   if(!k.world||!table.size||!bays.size)return
   const start=starts.find(s=>abs(eye.x-s[3])+abs(eye.z-s[4])<.12)
   if(requested&&requested!==start)release()
   if(!start)return
   const r=roads.get(start[8])
   if(!r||r.service||!r.target||(!requested&&dispatched.has(r)))return
   if(requested&&due>clock)return
   const row=lane(r),call=row?.calls.find(c=>lines[c[0]][0]===start[9])
   const bay=call&&bays.get(r.id)?.get(call[1])
   if(!bay||bay.hash!==row.hash)return
   const long=!!(start[10]&&r.longOK)
   const s=call[1]*.1+bay.shift-(long?3.065:0)
   if(s<.5*(long?18.29:12.16)||s>r.length-r.stop-(long?9.2:6.1))return
   if(requested){
    // If the same bus is still boarding, extend that open door rather
    // than spawning another vehicle on top of its passengers.
    for(const q of r.vehicles){
     const b=q.bus
     if(b?.stop&&b.seen===call&&b.release>clock+.81){
      b.release=max(b.release,clock+14.5)
      release();return
     }
    }
   }
   if(spawn(r,s,{call,bay,long})){
    dispatched.add(r);release()
   }else if(requested){
    // Only reserve a gap at an explicit stop, with room for the
    // following car to stand outside the previous intersection.
    if(s>28&&reserved!==r){
     if(reserved)reserved.requestedBay=null
     reserved=r;r.requestedBay=s-(long?11.65:10.4)
    }
    due=clock+.44
   }
  }
  function assign(q,time,drivers,trip){
   const r=q.r
   if(r.id<0&&!r.transit&&!(trip&&r.museumLane)||r.service||q.s>r.length-r.stop-(trip?6.1:6.5))return
   let first=r,row=lane(first)
   // A route may begin one or two segments beyond a streaming edge.
   // Run empty to that point, retaining the destination and stop list
   // only once the vehicle actually reaches a matching service segment.
   if(!row&&r.midtown&&r.speed>=9.15){
    let approach=r.length-q.s-(r.entry||0)
    for(let a=r.target;a&&approach<187;a=a.target){
      if(a.service||a.axis!==r.axis||a.speed<9.15)break
      if((row=lane(a))){first=a;break}
      approach+=a.length-(a.entry||0)
    }
   }
   if(!row||!trip&&(!r.transit&&rand()>.26||hypot(eye.x-q.x,eye.z-q.z)<8))return
   let next=r
   for(let i=0;next&&i<24;i++,next=next.target){
    const id=next.transit?.id||next.id
    if(!risky.has(id))continue
    // Only the verified, corrected tangents at this crossing qualify.
    // The old curved route and articulated bodies retain the exclusion.
    if(next.metTangent&&k.routeZipper!==false&&!trip?.long&&!r.longOK)continue
    // The source overhang survey predates the runtime turns and
    // shared locks. These two M8 pairs are single, guarded crossings.
    // Keep the exclusion everywhere else, even for a requested trip.
    if(trip&&r.id===12103&&(
      id===9006&&next.node===1020||id===6478&&next.node===2088||
      id===13608&&next.node===5569||id===13339&&next.node===5570))continue
    // The three eastbound M14A links now use their own bus lane.
    if(trip&&r.id===-329315&&(id===4426||id===149||id===8687))continue
    return
   }
   // Prefer long unbroken runs over routes which turn off the lane soon.
   let best=-1,id=-1
   for(const i of row.paths){
    if(trip&&i!==trip.call[0])continue
    let dist=first===r?-q.s:0,score=0
    for(let e=first;e&&dist<500;e=e.target){
     const part=lane(e)
     if(!part?.paths.includes(i))break
     if(part.calls.some(c=>c[0]===i))score+=52
     dist+=e.length-(e.entry||0)
    }
    if(!trip&&dist<103)continue
    score+=dist+rand()*114
    for(const other of drivers){
     const dx=q.x-other.x,dz=q.z-other.z,d2=dx*dx+dz*dz
     if(d2<(other.bus?15:12)**2){
      const side=(2.55+other.width)*.5+.32
      if(abs(q.dx*other.dx+q.dz*other.dz)<.991||
         abs(dx*q.dz-dz*q.dx)<side||abs(dx*other.dz-dz*other.dx)<side)return
     }
     if(!other.bus||trip)continue
     if(other.bus.id===i&&d2<350**2){score=-1;break}
     if(d2<94**2&&other.dx*q.dx+other.dz*q.dz>.95&&abs(dx*q.dz-dz*q.dx)<8)return
    }
    if(score>best){best=score;id=i}
   }
   if(id<0)return
   // Keep a vehicle's service number, destination and paint through
   // every LOD transition, including temporary out-of-service running.
   const roll=Math.floor(q.spin*1061.4+id*457),slot=roll%194
   const route=lines[id][0],select=route.endsWith('+')
   let long=trip?trip.long:!!(r.longOK&&longService.test(route)&&roll%10<(select?9:6)&&
     q.s<=r.length-r.stop-9.65&&hypot(eye.x-q.x,eye.z-q.z)>10.8)
   if(long)for(const other of drivers){
    const dx=q.x-other.x,dz=q.z-other.z,side=(2.55+other.width)*.5+.37
    if(dx*dx+dz*dz<(11.32+other.len*.5)**2&&(abs(q.dx*other.dx+q.dz*other.dz)<.99||
       abs(dx*q.dz-dz*q.dx)<side||abs(dx*other.dz-dz*other.dx)<side)){long=false;break}
   }
   if(trip&&long!==trip.long)return
   q.len=long?18.29:12.16;q.width=2.55;q.height=3.28;q.radius=.495
   q.v=min(q.v,long?8.2:8.7);q.speed=min(q.speed,q.v)
   const classic=!long&&roll%10<3&&!select
   const unit=long?6067+slot:classic?7300+slot:9416+slot+(slot>=84?10:0)
   q.bus={id,unit,classic,route,long,select:select&&long,destination:lines[id][1],direction:lines[id][2],open:0,stop:null,release:0,until:0,
    seen:null,road:null,next:null,express:false,steer:0,dx:q.dx,dz:q.dz,x:q.x,z:q.z}
   if(trip){
    const b=q.bus
    b.road=r;b.callRoad=r;b.fromStop=r.id;b.seen=trip.call;b.stop=names[trip.call[2]]
    b.berth={...trip.bay,d:0,road:r,call:trip.call}
    b.until=time+.14;b.release=time+14.5
    q.want=q.speed=0;q.brake=1
   }
   if(long){
    q.bus.head={bus:true,width:2.55,len:12.16}
    q.bus.rear={bus:true,width:2.55,len:12.16,dx:q.dx,dz:q.dz}
   }
   if(long||trip)track(q)
  }
  // Follow the hinge with an unsteered 4.40 m trailer axle. The centre
  // used by the signal controller remains halfway between the bumpers.
  // Update on movement, even if neither part is in the current frustum.
  function track(q,move=0){
   const b=q.bus,at=b.berth
   if(at){
    at.d-=move
    if(at.d<=-at.span)b.berth=null
    else pullIn(q,at.offset,at.span,at.d)
   }
   if(b.long)articulate(q,b.head,b.rear)
  }
  // The approaching traffic solver uses the same hinge and axle as
  // the live bus. The caller supplies its own mutable prediction state.
  function articulate(q,head,rear){
   const x=q.x-1.385*q.dx,z=q.z-1.385*q.dz
   head.x=q.x+3.065*q.dx;head.z=q.z+3.065*q.dz;head.dx=q.dx;head.dz=q.dz
   if(rear.x!=null){
    const u=x-rear.x+2.72*rear.dx,v=z-rear.z+2.72*rear.dz,s=1/hypot(u,v)
    rear.dx=u*s;rear.dz=v*s
   }
   rear.x=x-1.68*rear.dx;rear.z=z-1.68*rear.dz
  }
  function limit(q,time,dt){
   const b=q.bus
   // The controller owns traffic motion. Measure curvature here where it
   // is independent of frustum culling and keep wheel lock at rest.
   const travel=hypot(q.x-b.x,q.z-b.z)
   if(travel>.005){
    if(b.seen)b.sinceStop=(b.sinceStop||0)+travel
    const yaw=(b.dx*q.dz-b.dz*q.dx)*6.35/travel
    b.steer+=(min(.41,max(-.41,yaw))-b.steer)*min(1,dt*9)
    b.dx=q.dx;b.dz=q.dz;b.x=q.x;b.z=q.z
   }
   q.want=min(q.want,q.speed+1.32*dt)
   if(b.release){
    b.open=max(0,min(1,(time-b.until)*1.95,(b.release-time-.48)*1.95))
    if(time<b.release){q.want=q.limit=0;return}
    b.release=0;b.stop=null
   }
   if(b.road!==q.r||!b.next||b.next[1]*.1+b.offset<q.s-.1){
    b.road=q.r;b.next=null
    b.express=!lane(q.r)?.paths.includes(b.id)
    let d=b.long?-3.065:0
    for(let r=q.r;r&&d-q.s<95;r=r.target){
     const row=lane(r)
     if(row)for(const c of row.calls){
      // An intersection stop may project onto two consecutive street
      // records. Do not close and reopen at the same named stop.
      if(c[2]!==b.seen?.[2]&&c[0]===b.id){
       const stop=bays.get(r.id)?.get(c[1])
       const bay=stop?.hash===row.hash?stop:null
       const start=d+(bay?.shift||0)
       if(start+c[1]*.1<q.s-.1)continue
       b.next=c;b.offset=start;b.bay=bay;b.callRoad=r
       break
      }
     }
     if(b.next)break
     // A turn already covers part of the next street. Count that
     // length once so approaching a stop across the tangent is smooth.
     d+=r.length-(r.entry||0)
    }
   }
   if(!b.next)return
   const dist=b.next[1]*.1+b.offset-q.s
   // A new vehicle already too close to complete the approach stays
   // on its original line. Streaming a block cannot slide it sideways.
   if(b.bay&&!b.berth&&dist>=b.bay.span&&dist<b.bay.span+7)b.berth={...b.bay,d:dist,road:b.callRoad,call:b.next}
   if(dist<.08){
    b.stop=names[b.next[2]];b.fromStop=b.callRoad.id;b.sinceStop=0;b.seen=b.next;b.next=null
    b.until=time+.35;b.release=time+6.5+rand()*5.5
    q.want=q.limit=0
   }else{
    q.limit=min(q.limit,dist/dt)
    q.want=min(q.want,q.limit,sqrt(3.36*dist))
   }
  }
  // Keep passenger coordinates attached to the same pitched, banked
  // transform as the kneeling cab. Local X points toward the curb and
  // the front fare reader sits behind the windscreen at Z = −4.922.
  const ease=(lo,hi,t)=>{const a=max(0,min(1,(t-lo)/(hi-lo)));return a*a*(3-2*a)}
  function placeRider(at,b){
   const {road:r,call,offset}=at,p=r.legs[0],v=call[1]*.1+at.shift
   const x=p.x+v*p.dx-offset*p.dz,z=p.z+v*p.dz+offset*p.dx
   const bed=window.parts.carBed(k,{x,z,dx:p.dx,dz:p.dz,bus:true,len:12.16,width:2.55})
   if(!bed?.valid)return null
   const m=bed.matrix.elements,w=k.world
   const atX=(a,c)=>m[12]+m[0]*a+m[8]*c
   const atZ=(a,c)=>m[14]+m[2]*a+m[10]*c
   let curb=1.27
   while(curb<1.81&&pavement(k,atX(curb,-5.08),atZ(curb,-5.08))===-.145)curb+=.025
   if(curb<1.415||curb>1.752)return null
   const clear=(a,c)=>{
    const x=atX(a,c),z=atZ(a,c)
    if(!openCurb(k,x,z))return false
    if(w.collide){
     const free=w.collide(x,z,.304)
     if(abs(free[0]-x)+abs(free[1]-z)>.002)return false
    }
    return true
   }
   const seed=Math.imul(b.unit*769+call[2],0x45d9f3b)>>>0
   const u=seed&16?-1:1
   for(const wait of [2.822,3.074,2.623]){
    let valid=true
    for(let a=curb+.117;a<wait+.193&&valid;a+=.255)
     for(const z of [-5.26,-5.08,-4.9])if(!clear(a,z)){valid=false;break}
    if(!valid)continue
    for(const side of [u,-u]){
     for(let j=0;j<7;j++)if(!clear(wait,-5.08+j*.261*side)){valid=false;break}
     if(valid){
      const o=k.walkers.create(seed,[0,2,3,5][(seed>>>9)&3])
      o.aisle='boarding';o.fixedFloor=o.putAway=true
      o.scale=.958+.063*o.relax;o.width=.964+.047*o.poise
      o.stride=2*(curb+.188-1.123);o.look&=~256
      o.boarding={tap:0,left:0,right:0}
      return {o,curb,side,wait,m}
     }
     valid=true
    }
   }
   return null
  }
  // Alighting uses the second plug door. Keep the curb transform fixed
  // when the bus leaves so the passenger continues down the sidewalk.
  const exits=new Set()
  function departure(q,at,b){
   const seed=Math.imul(b.unit*761+at.call[2],0x6a09e667)>>>0
   if((seed>>>5)%10>=7)return null
   const bed=window.parts.carBed(k,b.head||q)
   if(!bed?.valid)return null
   const m=bed.matrix.elements.slice(),w=k.world
   const X=(a,c)=>m[12]+m[0]*a+m[8]*c,Z=(a,c)=>m[14]+m[2]*a+m[10]*c
   let curb=1.27
   while(curb<1.81&&pavement(k,X(curb,.537),Z(curb,.537))===-.145)curb+=.025
   if(curb<1.415||curb>1.752)return null
   const clear=(a,c)=>{
    const x=X(a,c),z=Z(a,c)
    if(!openCurb(k,x,z))return false
    if(w.collide){
     const p=w.collide(x,z,.322)
     if(abs(p[0]-x)+abs(p[1]-z)>.002)return false
    }
    return true
   }
   // Require a clear step, turning circle and several full strides.
   // Reversing the walking direction avoids the pole and shelter.
   const turn=.818,sign=seed&16?1:-1
   for(const wait of [2.862,3.166,2.61]){
    let valid=true
    for(let a=curb+.125;a<=wait-turn+.02;a+=.175)
      for(const c of [.367,.537,.707])if(!clear(a,c)){valid=false;break}
    if(!valid)continue
    for(const side of [sign,-sign]){
     let ok=true
     for(let j=0;j<=7;j++){
       const theta=j*Math.PI/14
       if(!clear(wait-turn+turn*Math.sin(theta),.537+side*turn*(1-Math.cos(theta)))){ok=false;break}
     }
     if(!ok)continue
     let walk=0
     while(walk<9.707&&clear(wait,.537+side*(turn+walk+.23)))walk+=.23
     if(walk<3.72)continue
     const o=k.walkers.create(seed,[0,2,3,5][(seed>>>17)&3])
     o.aisle='boarding';o.fixedFloor=o.putAway=true;o.look&=~256
     o.scale=.954+.069*o.relax;o.width=.958+.05*o.poise
     o.stride=2*(curb+.199-1.101)
     o.boarding={tap:0,left:0,right:0,exit:true}
     return {o,curb,side,wait,turn,walk,m,start:b.until-.35}
    }
   }
   return null
  }
  function alight(p,time,far,offer){
   const {o,m,curb,wait,side,turn,walk,start}=p
   const age=time-start
   const t=max(0,age-.23),speed=1.053+.178*o.poise
   const s=speed*(t<.47?t*t/.94:t-.235)
   const first=wait-turn-.29,theta=min(Math.PI*.5,max(0,(s-first)/turn))
   const along=max(0,s-first-Math.PI*.5*turn)
   if(age<0||along>=walk||hypot(m[12]-eye.x,m[14]-eye.z)>far+23){exits.delete(p);return}
   const a=.29+min(first,s)+turn*Math.sin(theta)
   const c=.537+side*(turn*(1-Math.cos(theta))+along)
   const dx=Math.cos(theta),dz=side*Math.sin(theta)
   o.dir=Math.atan2(m[0]*dx+m[8]*dz,m[2]*dx+m[10]*dz)
   o.x=m[12]+m[0]*a+m[8]*c;o.z=m[14]+m[2]*a+m[10]*c
   const phase=(a-1.101)/o.stride,transfer=ease(.052,.279,phase)
   const tx=max(a,curb+.162)
   const pavement=k.height(m[12]+m[0]*tx+m[8]*c,m[14]+m[2]*tx+m[10]*c)
   const floor=m[13]+a*m[1]+(.269+.005*c)*m[5]+(c-.0015)*m[9]
   const step=pavement-floor
   o.platform=transfer===1?0:floor+transfer*step-k.height(o.x,o.z)
   o.boarding.left=(ease(.451,.671,phase)-transfer)*step
   o.boarding.right=(ease(.073,.239,phase)-transfer)*step
   o.gait=(.252+(s+.29-1.101)/o.stride+8)%1
   o.pace=speed*min(1,t/.47);o.walkWeight=ease(.027,.824,o.pace)
   o.boarding.threshold=a>.944&&a<1.812
   o.enclosed=a<1.57;o.fixedFloor=a<2.2
   o.shopFade=ease(0,.704,age)*(1-ease(walk-1.116,walk,along))
   o.fadeFar=far
   if(o.shopFade>.001)offer(o)
  }
  let lastBoard=0
  function passengers(time,offer,range,drivers){
   if(!k.world?.measure||!k.walkers?.create||!window.parts?.carBed)return
   if(time<lastBoard)exits.clear()
   lastBoard=time
   const far=min(range,k.eco?30:53)
   for(const q of drivers){
    const b=q.bus,at=b?.berth
    if(!at||!b.release&&(at.d<.082||b.seen===at.call))continue
    const dist=(q.x-eye.x)**2+(q.z-eye.z)**2
    if(dist>(far+8)**2||abs((q.y||0)-eye.y)>28)continue
    if(b.release&&at.exiting===undefined){
     at.exiting=time-b.until<.356?departure(q,at,b):null
     if(at.exiting)exits.add(at.exiting)
    }
    if(at.passenger===undefined)at.passenger=placeRider(at,b)
    if(!at.passenger)continue
    const {o,curb,side,wait}=at.passenger
    const age=b.release?time-b.until+.35:-sqrt(max(0,at.d)/.84)
    if(age>4.68)continue
    const arrived=b.release>0
    const m=arrived?window.parts.carBed(k,b.head||q).matrix.elements:at.passenger.m
    const stride=o.stride
    // Approach along the sidewalk, turn to the reader and wait for both
    // leaves to be clear. Gait is measured in metres throughout.
    const before=1-ease(-4.51,-1.43,age)
    const u=max(0,min(1,(age-.152)/2.167)),inward=u*u*(3-2*u)
    const after=max(0,min(1,(age-2.906)/1.778))
    const across=ease(.037,.752,after),along=after*after*(3-2*after)
    const a=wait+(.721-wait)*inward-.637*across
    const c=-5.082+side*1.536*before+1.543*along
    const angle=-side*1.571*(1-ease(-2.1,-.989,age))+1.571*ease(2.835,3.881,age)
    const forward=-Math.cos(angle),tangent=Math.sin(angle)
    o.dir=Math.atan2(m[0]*forward+m[8]*tangent,m[2]*forward+m[10]*tangent)
    o.x=m[12]+m[0]*a+m[8]*c;o.z=m[14]+m[2]*a+m[10]*c
    // The leading heel lands wholly on the bus before the trailing
    // toe leaves the concrete. Raise the pelvis on the push-off.
    const phase=(1.123-a)/stride,transfer=ease(-.171,.168,phase)
    const tx=max(a,curb+.172)
    const pavement=k.height(m[12]+m[0]*tx+m[8]*c,m[14]+m[2]*tx+m[10]*c)
    const floor=m[13]+a*m[1]+(.303-.034+.005*c)*m[5]+(c-.0015)*m[9]
    const step=floor-pavement,ground=pavement+transfer*step
    o.platform=ground-k.height(o.x,o.z)
    o.boarding.left=(ease(-.666,-.422,phase)-transfer)*step
    o.boarding.right=(ease(-.174,.053,phase)-transfer)*step
    o.boarding.tap=ease(1.919,2.441,age)*(1-ease(2.63,3.016,age))
    if(o.boarding.tap>.892&&age<2.64)b.tapped=b.until+2.047
    if(o.boarding.tap){
     // Offset from the face of the reader to the wrist, with a
     // 94 mm reach across the palm at the actual passenger's scale.
     const a=.306+o.scale*.083216,y=1.338+o.scale*.043731-.034-.005*4.922,c=-4.922-.005*1.338
     o.boarding.x=m[12]+a*m[0]+y*m[4]+c*m[8]
     o.boarding.y=m[13]+a*m[1]+y*m[5]+c*m[9]
     o.boarding.z=m[14]+a*m[2]+y*m[6]+c*m[10]
    }
    o.enclosed=phase>-.2
    o.gait=(phase+.252+(-.413*across+1.477*along-1.536*before)/stride+8)%1
    const pace=(wait-.721)*6*u*(1-u)/2.167+1.612*6*after*(1-after)/1.778
    const walk=max(0,min(1,(age+4.51)/3.08))
    o.pace=pace+1.536*6*walk*(1-walk)/3.08
    o.walkWeight=ease(.047,.814,o.pace)
    o.shopFade=ease(-4.86,-3.952,age)*(1-ease(4.11,4.63,age))
    o.fadeFar=far
    if(o.shopFade>.001)offer(o)
   }
   for(const p of exits)alight(p,time,far,offer)
  }
  const under=0x161c25,ink=0x09131b,royal=0x064b9a,navy=0x042959,lemon=0xffb829,silver=0xbec7c9
  const assets=new Set(),geometries=new Set()
  function own(asset){assets.add(asset);return asset}
  let busPaint,shellPaint,whitePaint,selectPaint
  // Generate only immutable mesh data in the worker. The renderer owns
  // the shared paint, glass, animated destination signs and cabin uniforms.
  // Geometry pages are transferred once, including each articulated cut.
  let pages,thread,stopWorker
  const cuts=new WeakMap(),packedGroups=new WeakSet()
  const generation={state:'local',bytes:0,ms:0,used:0}
  function packTemplates(){
   const start=performance.now(),lookup=new Map(),mesh=[],transfer=new Set(),list={}
   function save(g){
    if(!g)return -1
    if(lookup.has(g))return lookup.get(g)
    const attrs=[],id=mesh.length
    for(const [name,a] of Object.entries(g.attributes)){
     attrs.push([name,a.array,a.itemSize,a.normalized])
     transfer.add(a.array.buffer)
    }
    const index=g.index.array,b=g.boundingSphere
    transfer.add(index.buffer)
    mesh.push({attrs,index,sphere:[b.center.x,b.center.y,b.center.z,b.radius]})
    lookup.set(g,id)
    return id
   }
   low=shape('Crosstown',()=>body(false))
   details()
   cabin=shape('Inside',inside)
   standingRider();trailerRiders()
   for(const [key,group] of Object.entries({Crosstown:low,'Low floor':high,Operator:operator,
       Seats:occupants,'Alloy rim':wheel,'Pneumatic door':door,Inside:cabin,Standing:commuter,Trailer:tailPeople})){
    list[key]=group.children.map(o=>{
     const src=o.geometry,id=save(src)
     if(group===high||group===low||group===cabin||group===door){
      mesh[id].halves=[save(trimBody(src,false)),save(trimBody(src,true))]
     }
     return [id,o.material===glass]
    })
   }
   const buffers=[...transfer]
   return [{mesh,list,bytes:buffers.reduce((n,b)=>n+b.byteLength,0),ms:performance.now()-start},buffers]
  }
  function unpack(id){
   if(id<0)return
   const q=pages.mesh[id]
   if(q.geometry)return q.geometry
   const g=q.geometry=new T.BufferGeometry()
   for(const [name,values,n,normalized] of q.attrs)g.setAttribute(name,new T.BufferAttribute(values,n,normalized))
   g.setIndex(new T.BufferAttribute(q.index,1))
   const [x,y,z,r]=q.sphere
   g.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),r)
   if(q.halves)cuts.set(g,q.halves)
   geometries.add(g)
   return g
  }
  function prebuild(){
   if(!k.inGroup||!scene||typeof Worker==='undefined'||k.syncBusTemplates)return Promise.resolve(generation)
   return new Promise(resolve=>{
    let timer
    stopWorker=state=>{
      generation.state=state
      clearTimeout(timer)
      thread?.terminate();thread=stopWorker=null
      resolve(generation)
    }
    try{
     thread=new Worker('city/buses.js',{name:'Transit bodies'})
     generation.state='pending'
     thread.onmessage=({data})=>{
      if(destroyed||!stopWorker)return
      pages=data
      generation.ms=data.ms;generation.bytes=data.bytes
      stopWorker('ready')
     }
     thread.onerror=e=>{e.preventDefault();stopWorker?.('local')}
     timer=setTimeout(()=>stopWorker?.('local'),20000)
     thread.postMessage({eco:!!k.eco})
    }catch{stopWorker('local')}
   })
  }
  function shape(name,build,slot=name){
   const stored=pages?.list[slot]
   let g
   if(stored){
    g=new T.Group()
    g.name='Transit · '+name
    for(const [id,pane] of stored){
     const o=new T.Mesh(unpack(id),pane?glass:k.pigments)
     o.matrixAutoUpdate=false;o.receiveShadow=true
     g.add(o)
    }
    packedGroups.add(g);generation.used++
   }else{
    g=k.inGroup('Transit · '+name,build)
    g.removeFromParent()
   }
   for(const o of g.children){
    o.castShadow=false;geometries.add(o.geometry)
    // Keep the temporal mask off the shared city pigment material.
    if(o.material===k.pigments&&(name==='Crosstown'||name==='Low floor'||name==='Inside')){
     o.material=shellPaint??=finish()
    }else if(k.inMotion&&o.material===k.pigments&&name!=='Passengers'){
     if(!busPaint){busPaint=own(k.pigments.clone());k.inMotion(busPaint)}
     o.material=busPaint
    }
   }
   templates.push(g)
   return g
  }
  // Folded aluminum, urethane paint and polymer rub rail. Pigment geometry
  // already has local coordinates, so reuse that one batch and shade the
  // exterior only. Keep the ceiling and seats out of the street reflection.
  const runningLights={value:0}
  function finish(style=0){
   const m=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.68}))
   m.customProgramCacheKey=()=>'city-transit-6'
   m.onBeforeCompile=sh=>{
    sh.uniforms.mtaClassic={value:style}
     sh.uniforms.mtaRunning=runningLights
    const vars='varying vec3 mtaLocal,mtaWorld;\n'
    sh.vertexShader=vars+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     mtaLocal=position;
     mtaWorld=(modelMatrix*vec4(transformed,1.)).xyz;`)
    sh.fragmentShader=vars+'uniform float mtaClassic,mtaRunning;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     vec3 lp=abs(mtaLocal);
     vec3 marker=diffuseColor.rgb;
     float skin=max(step(1.26,lp.x),step(5.89,lp.z));
     // Repaint only the exterior panels. Keep wheelchair rails, seats,
     // marker lenses, rubber jambs and the reflected glass unchanged.
     if(mtaClassic>.5&&(lp.x>1.226||lp.z>5.62)){
       vec3 c=diffuseColor.rgb;
       bool yellow=c.r>.95&&c.g>.4&&c.g<.58&&c.b<.06;
       bool blue=c.b>.29&&c.b>.96*c.g&&c.r<.15;
       bool lower=lp.y<.625&&lp.z>5.91&&c.b>.09&&c.r<.01;
       if((yellow||blue||lower)&&!(lp.y>1.16&&lp.y<2.45&&lp.x<1.24&&lp.z<5.82)){
        float belt=smoothstep(.674,.69,lp.y)*(1.-smoothstep(1.101,1.113,lp.y));
        if(mtaClassic>1.5){
         bool tail=mtaLocal.z>3.28&&yellow;
         if(!tail)diffuseColor.rgb=lp.y<1.11?vec3(.068,.414,.723):vec3(.005,.063,.212);
        }else diffuseColor.rgb=mix(vec3(.778,.806,.791),vec3(.005,.058,.232),belt);
       }
     }
     float paint=skin*step(.054,max(diffuseColor.r,diffuseColor.b));
     roughnessFactor=mix(.71,.343,paint);
     float dust=skin*smoothstep(.0,.58,.68-lp.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.116,.092,.078),dust*.248);
     diffuseColor.rgb*=mix(.72,1.,smoothstep(0.,.32,mtaLocal.y));
     if(skin<.5&&lp.x<1.233&&lp.z<5.847&&lp.y<2.47){
       vec3 c=diffuseColor.rgb;
       bool vinyl=c.b>.095&&c.b>1.52*c.g&&c.r<.082;
       if(vinyl){
         // Molded seat ridges pick up light from the window. Deepen
         // the join to the cushion and give the shell a satin finish.
         float roll=cos((lp.x-.751)*16.53);
         float rise=smoothstep(.819,1.35,lp.y);
         diffuseColor.rgb*=.691+.181*rise+.11*roll+.1*lp.x;
         roughnessFactor=.411;
       }
       if(lp.y<.905&&abs(lp.x)<1.131){
         // Flecks in the nonslip floor. Suppress subpixel frequencies
         // before they can create a crawling pattern from the back row.
         vec2 tile=mtaLocal.xz*125.;
         float visible=1.-smoothstep(.49,1.46,length(fwidth(tile)));
         vec3 p=fract(floor(tile).xyx*.1031);
         p+=dot(p,p.yzx+33.33);
         float speck=fract((p.x+p.y)*p.z);
         diffuseColor.rgb+=visible*(.018*speck+.079*step(.94,speck));
       }
       diffuseColor.rgb*=1.-.218*smoothstep(1.032,1.23,lp.x);
       if(lp.y>2.43){
         float pane=abs(fract((mtaLocal.z+.72)/1.449)-.5);
         diffuseColor.rgb*=.838+.118*smoothstep(.013,.252,pane);
       }
     }
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 unitView=normalize(vViewPosition);
     vec3 ray=normalize(reflect(-unitView,normal)*mat3(viewMatrix));
     float incidence=1.-abs(dot(unitView,normal));
     float gloss=.023+.137*incidence*incidence;
     // The smaller shell has opaque blue glazing. Preserve the reflection
     // and the driver's silhouette without a second transparency pass.
     if(skin>.0){
       bool pane=lp.y>1.107&&lp.y<2.49&&(mtaLocal.z< -5.89||lp.x>1.26)
        &&diffuseColor.b>.029&&diffuseColor.b<.06;
       if(pane){
         vec2 seat=(mtaLocal.xy-vec2(-.669,1.737))*vec2(6.2,5.);
         float driver=(mtaLocal.z< -5.89&&((lp.y<1.63&&abs(mtaLocal.x+.669)<.293)||dot(seat,seat)<1.))?.46:1.;
         diffuseColor.rgb*=driver;
         gloss+=.113*driver;
       }
       totalEmissiveRadiance+=gaReflectDistrict(mtaWorld,ray,pane?.62:1.98)*(gloss*(pane?1.:.35+.65*paint));
     }
     else {
       float inside=step(.282,lp.y)*(1.-step(2.463,lp.y));
       float dome=smoothstep(1.769,2.46,mtaLocal.y);
       totalEmissiveRadiance+=diffuseColor.rgb*(.082+.189*dome+.061*inside);
       if(lp.y>2.421&&lp.y<2.454&&abs(lp.x-.51)<.074&&lp.z<5.04&&diffuseColor.g>.53){
         float edge=1.-smoothstep(.047,.074,abs(lp.x-.51));
         totalEmissiveRadiance+=vec3(1.34,1.405,1.463)*(.462+.538*edge);
       }
       if(lp.y>.94&&lp.y<2.43&&lp.x<1.159){
         float hard=smoothstep(.131,.461,max(diffuseColor.g,diffuseColor.b));
         float line=pow(max(0.,1.-abs(ray.y-.317)),16.);
         totalEmissiveRadiance+=vec3(.086,.108,.132)*line*hard;
       }
     }
     // Pair the dipped beams with dimmer red tail lamps. The actual
     // brake and turn lenses are separate switched surfaces.
     if(mtaLocal.z<-5.99&&lp.y>.68&&lp.y<.88&&lp.x>.76&&diffuseColor.b>.75)
       totalEmissiveRadiance+=vec3(.79,.88,.99)+mtaRunning*vec3(1.75,1.8,1.89);
     if(mtaRunning>.001&&lp.z>5.89){
       if(mtaLocal.z>6.041&&lp.x>.997&&lp.x<1.172&&lp.y>.417&&lp.y<.80&&marker.r>.33)
         totalEmissiveRadiance+=mtaRunning*vec3(.557,.003,.002);
       if(lp.y>2.964&&lp.y<3.054&&marker.r>.32){
         if(mtaLocal.z>5.995&&marker.g<.06)
           totalEmissiveRadiance+=mtaRunning*vec3(1.35,.003,.001);
         if(mtaLocal.z< -5.969&&marker.b<.52&&marker.g>.115)
           totalEmissiveRadiance+=mtaRunning*vec3(1.83,.336,.005);
       }
     }
    `)
    if(k.probes?.install)k.probes.install(sh)
    else sh.fragmentShader='vec3 gaReflectDistrict(vec3 p,vec3 ray,float b){return mix(vec3(.05),vec3(.44,.64,.91),smoothstep(.04,.73,ray.y));}\n'+sh.fragmentShader
   }
   k.inMotion?.(m)
   return m
  }
  function glazing(){
   const m=own(new T.MeshStandardMaterial({color:0x1b3038,roughness:.17,metalness:.11,transparent:true,opacity:.54,depthWrite:false}))
   m.onBeforeCompile=sh=>{
    const vars='varying vec3 busWorld;varying float inBus;\n'
    sh.vertexShader=vars+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     busWorld=(modelMatrix*vec4(transformed,1.)).xyz;
     vec3 localEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
     // The sliding leaves have their own frame on the curb side. A person
     // standing at the outside handle should still see the reflective face.
     if(abs(position.x)<.025 && position.z>-5.45)localEye.x+=1.337;
     inBus=float(abs(localEye.x)<1.29&&abs(localEye.z)<5.91&&localEye.y<2.52&&localEye.y>.2);`)
    sh.fragmentShader=vars+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 ray=normalize(reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix));
     float fres=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);
     diffuseColor.a=mix(.439,.066,inBus)+.417*fres;
     totalEmissiveRadiance+=gaReflectDistrict(busWorld,ray,.36)*vec3(.143,.179,.183)*(.772+fres);
    `)
    if(k.probes?.install)k.probes.install(sh)
    else sh.fragmentShader='vec3 gaReflectDistrict(vec3 p,vec3 ray,float b){return mix(vec3(.065),vec3(.46,.66,.93),smoothstep(.01,.72,ray.y));}\n'+sh.fragmentShader
    k.weather?.glazing?.(sh,'bus')
   }
   return m
  }
  // A surface on one flank, with explicit vertices for the swept colour break.
  function band(side,z,y,w,h,dy,color,d=1.271){
   const g=new T.BufferGeometry(),x=d*side
   g.setAttribute('position',new T.Float32BufferAttribute([x,y,z,x,y+dy,z+w,x,y+dy+h,z+w,x,y+h,z],3))
   g.setIndex(side>0?[0,2,1,0,3,2]:[0,1,2,0,2,3])
   k.add(g,color)
  }
  // Sweep the nose section around the front corners. The same section is
  // sampled by the windshield reveal, rub rail and projecting bumper.
  function fascia(material,profile,n=14){
   const g=new T.BufferGeometry(),vertices=[],indices=[]
   for(let j=0;j<profile.length;j++){
    const [y,z,w,turn]=profile[j]
    for(let i=0;i<=n;i++){
     const t=2*i/n-1,b=vertices.length/3
     vertices.push(w*t,y,z+turn*(.146*t*t+.854*t**6))
     if(i&&j)indices.push(b-n-2,b-1,b,b-n-2,b,b-n-1)
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   g.setIndex(indices)
   g.computeVertexNormals()
   k.add(g,material)
  }
  // Continuous radiused return between the skirt and the engine hatch.
  // The same arc appears on the low tier with two chords per corner.
  function rearCorner(side,detail){
   const P=[],I=[],g=new T.BufferGeometry(),n=detail?6:2
   for(let i=0;i<=n;i++){
    const a=i*Math.PI/(2*n),x=side*(1.098+.186*Math.cos(a)),z=5.82+.165*Math.sin(a)
    P.push(x,.405,z,x,3.137,z)
    const j=i*2
    if(i)I.push(...(side>0?[j-2,j-1,j,j,j-1,j+1]:[j-2,j,j-1,j,j+1,j-1]))
   }
   // Close the return where the flat bands step out from the shell.
   // Above, a shallow roof cap meets the top of the arc.
   const end=P.length/3
   P.push(side*1.186,.405,5.846,side*1.186,3.137,5.846,side*1.098,3.137,5.82)
   I.push(...(side>0?[0,1,end,1,end+1,end]:[0,end,1,1,end,end+1]))
   for(let i=0;i<n;i++){
    const a=i*2+1
    I.push(...(side>0?[end+2,a+2,a]:[end+2,a,a+2]))
   }
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)
   k.add(g,lemon)
  }
  // Tapered rings keep the seated silhouettes smooth in the aisle with
  // fewer faces than stacking spheres and cylinders on each joint.
  function cushion(x,z,sections,colour,n=10){
   const g=new T.BufferGeometry(),v=[],ix=[]
   for(const [y,w,d,offset=0] of sections){
    const base=v.length/3
    if(base&&!w&&!d){
     v.push(x,y,z+offset)
     for(let i=0;i<n;i++)ix.push(base-n+i,base-n+(i+1)%n,base)
     break
    }
    for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n
     v.push(x+w*Math.sin(a),y,z+offset+d*Math.cos(a))
     if(base){
      const p=base+i,u=base+(i+1)%n
      ix.push(p-n,u-n,u,p-n,u,p)
     }
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,colour)
  }
  // The rider batch carries torso sway and a vehicle-specific palette.
  // UVs carry a stable passenger index and head pivot.
  const riders=[]
  function riderMaterial(index){
   const mat=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.81}))
   mat.customProgramCacheKey=()=>'transit-riders-2'
   mat.onBeforeCompile=sh=>{
    sh.uniforms.rideTime=k.time||{value:0}
    sh.uniforms.rideVariant={value:index}
    sh.vertexShader='uniform float rideTime,rideVariant;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float seq=uv.x*3.51+rideVariant*1.244;
     bool holding=uv.x>15.;
     float upper=holding?smoothstep(.43,1.59,position.y):smoothstep(.945,1.62,position.y);
     if(holding&&position.x<-.26&&position.z>.745)upper*=1.-smoothstep(1.75,1.992,position.y);
     float glance=.113*sin(rideTime*.767+seq)+.102*sin(rideTime*.47+seq);
     float garment=step(5.,uv.y);
     vec2 pivot=vec2(holding?-.028:sign(position.x)*.824,uv.y-10.*garment);
     vec2 d=position.xz-pivot;
     float head=holding?(position.x<-.26?0.:smoothstep(1.788,1.89,position.y)):smoothstep(1.44,1.57,position.y);
     transformed.xz+=vec2(-d.y,d.x)*glance*head;
     transformed.x+=upper*(.019*sin(rideTime*1.31+seq)+.007*sin(rideTime*2.81));
     transformed.z+=upper*.014*sin(rideTime*1.15+seq);
     if(garment>.5){
      vColor.rgb=mix(vColor.rgb,vColor.brg,step(.42,fract(seq))*.75);
      if(rideVariant>2.5)vColor.rgb=mix(vColor.rgb,vColor.gbr,.77)*1.24;
     }`)
    sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=diffuseColor.rgb*.171;`)
   }
   k.inMotion?.(mat)
   return mat
  }
  // Hold the actual hanging strap at x=-.4,z=.89 with a bent elbow.
  // Feet straddle the low aisle. This stance keeps the door landing,
  // wheelchair space and both aisle cameras clear.
  function standing(){
   const {box:B,rod:R}=k
   const x=-.042,z=.47,h=1.952,coat=0x35516a,deep=0x1e3549,pants=0x494843,skin=0xb97750,hair=0x29201f
   for(const s of [-1,1]){
    const hip=x+s*.087,knee=x+s*.135,shoe=x+s*.168,w=z-s*.127
    R(hip,1.199,z,knee,.827,w+.037,.085,pants,8)
    R(knee,.846,w+.037,shoe,.425,w,.065,pants,8)
    cushion(shoe,w,[[.297,.067,.135,.036],[.315,.069,.141,.038],[.33,.067,.138,.037],[.335,.066,.133,.036]],0xc6c8c7,9)
    cushion(shoe,w,[[.328,.066,.134,.035],[.366,.064,.13,.037],[.419,.062,.077,.004],[.451,.06,.072]],0x39393c,9)
    R(shoe-.048,.397,w+.082,shoe+.049,.397,w+.082,.005,0xe3e2de,6)
    R(shoe-.042,.409,w+.066,shoe+.046,.409,w+.066,.005,0xe3e2de,6)
   }
   cushion(x,z,[[1.087,.165,.117],[1.122,.192,.137],[1.269,.181,.123],[1.495,.175,.121,.023],
    [1.688,.209,.138,.036],[1.731,.183,.114,.037],[1.776,.092,.075,.04]],coat,13)
   cushion(x,z,[[1.095,.182,.132],[1.125,.194,.14],[1.136,.193,.14]],deep,13)
   R(x,1.723,z+.042,x,1.891,z+.066,.063,skin,9)
   R(x,1.714,z+.044,x,1.787,z+.044,.102,deep,11)
   R(x,1.75,z+.131,x,1.121,z+.144,.006,0x8a9597,6)
   for(const s of [-1,1]){
    R(x+s*.1,1.762,z+.089,x,1.623,z+.164,.022,deep,7)
    R(x+s*.143,1.321,z+.084,x+s*.071,1.247,z+.123,.008,deep,6)
   }
   // A cross-body strap catches the front of the jacket. The bag hangs
   // behind the hip so that it cannot sweep into the boarding line.
   cushion(x+.039,z-.17,[[1.035,.154,.063],[1.063,.192,.084],[1.274,.178,.078],[1.315,.155,.059]],0x292a2d,10)
   R(x-.125,1.73,z+.113,x+.164,1.33,z+.137,.026,0x352e28,7)
   R(x+.164,1.33,z+.137,x+.196,1.226,z-.132,.025,0x352e28,7)
   R(x-.125,1.73,z+.113,x-.134,1.737,z-.101,.025,0x352e28,7)
   R(x-.134,1.737,z-.101,x-.122,1.25,z-.152,.025,0x352e28,7)
   B(x+.078,1.187,z-.248,.161,.008,.013,0x787573)
   // Raised left forearm, knit cuff and a wrap around the yellow grip.
   R(x-.17,1.693,z+.059,-.306,1.791,.776,.069,coat,8)
   R(-.306,1.775,.763,-.385,2.008,.86,.055,coat,8)
   R(-.374,1.978,.845,-.389,2.019,.86,.045,deep,8)
   R(-.389,2.006,.856,-.414,2.061,.889,.035,skin,8)
   for(let j=-1.5;j<=1.5;j++){
    const u=.886+j*.017
    R(-.417,2.062,u,-.401,2.085,u,.01,skin,5)
    R(-.401,2.084,u,-.381,2.065,u,.0095,skin,5)
   }
   R(-.391,2.03,.851,-.374,2.059,.86,.012,skin,6)
   // Other hand checks a phone, elbow behind the torso.
   R(x+.184,1.69,z+.043,x+.224,1.398,z+.017,.066,coat,8)
   R(x+.224,1.399,z+.017,x+.17,1.509,z+.287,.057,coat,8)
   R(x+.178,1.493,z+.26,x+.165,1.514,z+.3,.05,deep,8)
   R(x+.17,1.51,z+.294,x+.115,1.548,z+.347,.036,skin,8)
   R(x+.153,1.549,z+.33,x+.12,1.57,z+.324,.012,skin,6)
   B(x+.103,1.583,z+.343,.077,.15,.014,ink,-.19,.366)
   B(x+.104,1.587,z+.335,.066,.132,.003,0x6493a8,-.19,.366)
   face(x+.014,h,z+.077,-2.862,3,skin,hair,true)
  }
  function passenger(x,z,id){
   const {box:B,rod:R}=k,phone=id===1||id===3
   const skin=[0xbe8164,0x915137,0x935c45,0xddac8d,0x7e493a][id]
   const coat=[0x435061,0xa26a42,0x384c41,0x5c334a,0x1f303a][id]
   const hair=[0x32271e,0x161313,0x98958c,0x513125,0x221916][id]
   const trousers=id%2?0x252831:0x243747
   const h=[1.646,1.589,1.658,1.628,1.707][id],bow=phone?-.113:-.038
   cushion(x,z,[[.91,.163,.101],[1.06,.193,.158],[1.245,.167,.136,bow*.4],[h-.243,.206,.143,bow*.65],[h-.191,.184,.116,bow*.66],[h-.144,.076,.087,bow*.72]],coat)
   R(x,h-.245,z+bow*.65,x,h-.064,z+bow,.062,skin,7)
   for(const s of [-1,1]){
    const u=x+s*.099,knee=z-.393,shoe=z-.459+s*.068
    R(u,.982,z+.041,u,.967,knee,.088,trousers,7)
    R(u,.987,knee,u+s*.023,.528,shoe,.068,trousers,7)
    cushion(u+s*.023,shoe,[[.447,.064,.127,-.059],[.489,.066,.136,-.06],[.568,.056,.072]],id===3?0xc6bcb1:under,7)
    const wrist=x+s*(phone?.042:.124),wy=phone?1.252:1.085
    R(x+.183*s,h-.239,z+bow*.66,x+.213*s,1.129,z-.099,.068,coat,7)
    R(x+.213*s,1.129,z-.099,wrist,wy,z-.308,.054,coat,7)
    R(wrist,wy,z-.306,wrist,wy+.012,z-.389,.031,skin,7)
    R(wrist-.016*s,wy+.016,z-.336,wrist-.029*s,wy+.027,z-.366,.013,skin,5)
   }
   if(phone){
    B(x,1.288,z-.372,.084,.152,.014,ink,0,-.442)
    B(x,1.29,z-.363,.071,.136,.003,0x658995,0,-.442)
   }
   // Jacket placket, knit collar, contrasting seams and the raised
   // shoulder of the courier's bag. These move in the same pose as the
   // torso, so they remain attached during the seated sway.
   const zip=id%2?0xd2b784:0x778289
   R(x,h-.209,z+bow*.66-.128,x,1.099,z-.153,.004,zip,5)
   for(const side of [-1,1]){
    R(x+side*.157,h-.216,z+bow*.66+.074,x+side*.085,h-.161,z+bow*.63+.076,.012,coat,6)
    R(x+side*.081,h-.15,z+bow*.75-.059,x,h-.244,z+bow*.66-.141,.018,coat,6)
    const wx=x+side*(phone?.042:.124),wy=phone?1.252:1.085
    R(wx,wy,z-.291,wx,wy,z-.318,.042,under,7)
   }
   if(id===0||id===4)R(x-.132,h-.195,z+bow*.66+.083,x+.166,1.117,z+.096,.024,0x181b20,6)
   if(id===2||id===4)B(x+.104,h-.319,z+bow*.65-.122,.08,.017,.012,0x8b8f8b)
   face(x,h,z+bow,[.25,-.07,-.47,.18,.41][id],id,skin,hair,phone)
  }
  function face(x,h,z,yaw,id,skin,hair,phone){
   const {box:B,rod:R}=k,glasses=id===1||id===2||id===5
   k.group(x,h,z,yaw,()=>{
    // Lids, orbit, chin and nose are part of a single continuous
    // profile. Shade the socket and the underside of the chin in the
    // shared vertex paint pass, including where the roof blocks the sky.
    k.frame().multiply(new T.Matrix4().makeRotationX(phone?-.406:id===2?.032:-.089))
    const head=new T.BufferGeometry(),v=[],ix=[],colour=[],tint=new T.Color(skin)
    const rings=[
     [-.132,.028,.031,-.052,0,.52],[-.11,.057,.053,-.046,0,.8],
     [-.074,.075,.082,-.024,.003,.97],[-.049,.083,.093,-.015,.01,.8],
     [-.037,.087,.103,-.01,.025,1.03],[-.002,.087,.106,-.003,.011,.82],
     [.018,.088,.113,-.002,.002,.95],[.065,.087,.104,.001,0,.91],[.083,.078,.093,0,0,.78]
    ]
    const angles=[-3.14,-2.12,-1.52,-.99,-.71,-.461,-.213,-.125,0,.125,.213,.461,.71,.99,1.52,2.12],n=angles.length
    for(const [y,w,d,l,tip,light] of rings){
     const b=v.length/3
     for(let j=0;j<n;j++){
      const a=angles[j],u=b+j,t=b+(j+1)%n
      const side=Math.abs(a),front=Math.cos(a),socket=side<.75&&side>.213&&y===-.002
      const border=Math.max(0,1-side/.23),f=(socket?.42:light)*(.78+.22*front)
      v.push(-w*Math.sin(a),y,l-d*front-tip*border+(socket?.003:0))
      colour.push(tint.r*f,tint.g*f,tint.b*f)
      if(b)ix.push(u-n,t-n,t,u-n,t,u)
     }
    }
    head.setAttribute('position',new T.Float32BufferAttribute(v,3))
    head.setAttribute('color',new T.Float32BufferAttribute(colour,3))
    head.setIndex(ix);k.add(head,k.pigments)
    cushion(0,0,[[.045,.1,.122,.009],[.103,.096,.119,.011],[.14,.067,.084,.012],[.161,0,0]],hair,12)
    if(id===3||id===0)k.sphere(0,-.04,.078,.104,.187,.073,hair)
    else cushion(0,.066,[[-.065,.058,.019],[-.032,.078,.055],[.058,.081,.063]],hair,8)
    for(const s of [-1,1]){
     R(.088*s,-.043,.009,.091*s,-.005,.008,.016,skin,6)
     R(.023*s,-.004,-.108,.052*s,-.005,-.092,.004,under,5)
     R(.019*s,.012,-.113,.055*s,.014,-.092,.004,hair,5)
     if(glasses){
      B(.043*s,-.002,-.113,.068,.031,.008,0x252428,-s*.34)
      R(.074*s,.003,-.098,.091*s,.009,.015,.003,under,5)
      R(.021*s,.008,-.124,.06*s,.008,-.109,.0017,0x727879,5)
     }else{
      R(.023*s,-.005,-.108,.049*s,-.006,-.094,.0031,0xbc9d8e,5)
      B(.036*s,-.004,-.104,.006,.008,.005,0x372e29)
     }
     if(id===0||id===3)R(.079*s,.058,.017,.084*s,-.084,.015,.019,hair,5)
    }
    if(glasses)B(0,.002,-.122,.037,.006,.006,0x2a2525)
    if(id===5){
     cushion(0,.001,[[.037,.103,.125],[.072,.112,.138],[.118,.107,.119],[.15,.081,.09],[.171,0,0]],0x143058,15)
     cushion(0,.003,[[.031,.106,.132],[.051,.109,.134]],0x0d213d,16)
     B(0,.044,-.145,.181,.013,.122,navy,0,-.077)
     B(0,.036,-.203,.172,.008,.01,0x586c7f)
     R(0,.098,-.133,0,.098,-.14,.021,0xb6c7ce,10)
     R(0,.098,-.14,0,.098,-.142,.015,0x234875,10)
     B(0,.044,.137,.075,.024,.019,0x192431)
     B(.025,.045,.15,.019,.018,.009,silver)
     for(const sign of [-1,1])R(.043*sign,.148,.08,.048*sign,.068,.129,.0027,0x3b5474,5)
    }
    R(-.022,-.073,-.106,.022,-.073,-.106,.004,0x713e38,6)
   })
  }
  // Paired molded seat shells, dipped between each passenger position.
  function seatBack(side,z,y){
   const g=new T.BufferGeometry(),v=[],ix=[],n=9
   for(const [off,top] of [[-.048,0],[-.041,1],[.037,1],[.041,0]]){
    const b=v.length/3
    for(let i=0;i<n;i++){
     const x=i*.095-.38,lip=Math.cos(Math.PI*i*.5)
     v.push(side*.751+x,y+top*(.459-.034*lip)-.027,z+.256+top*.052+off-.024*lip)
     const j=b+i
     if(b&&i)ix.push(j-n-1,j-1,j,j-n-1,j,j-n)
    }
   }
   for(const i of [0,n-1]){
    const a=[i,i+n,i+2*n,i,i+2*n,i+3*n]
    ix.push(...(i?a.reverse():a))
   }
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,0x225790)
  }
  // Interior fittings switch on at the curb. One shared pigment batch
  // covers the ceiling, switches, step returns and driver's equipment.
  function inside(){
   const {box:B,rod:R}=k
   for(const z of [-3.46,1.5,3.61]){
    B(0,2.417,z,.446,.011,.421,0x454e57)
    for(let j=-5;j<=5;j++)B(0,2.406,z+j*.033,.413,.016,.018,0x929da3,0,-.18)
    for(const s of [-1,1])B(.218*s,2.405,z,.016,.023,.443,0x889494)
   }
   // Recessed translucent strips, inspection panels and round speakers.
   for(const s of [-1,1]){
    B(s*.595,2.434,0,.022,.042,10.208,0x8b9594)
    B(s*.428,2.433,0,.015,.043,10.208,0x757f86)
    for(let j=-3;j<=3;j++){
     const z=j*1.449
     B(s*.83,2.457,z,.445,.009,.024,0x717b82)
     B(s*.207,2.453,z,.414,.014,.017,0x869092)
     B(s*.814,2.446,z-.057,.084,.017,.029,0x566166)
     B(s*.814,2.436,z-.057,.06,.005,.011,silver)
    }
    for(const z of [-4.63,-1.362,2.775]){
     R(.786*s,2.457,z,.786*s,2.426,z,.115,0x879394,12)
     R(.786*s,2.425,z,.786*s,2.414,z,.089,0x2f383d,12)
     for(let i=-3;i<=3;i++)B(.786*s,2.411,z+.021*i,.163-.008*i*i,.006,.008,silver)
    }
    // Extruded rails, insulating couplings and a small red bell switch.
    for(let i=0;i<8;i++){
     const z=-3.052+i*.91
     if(s>0&&i>=4&&i<=5||s<0&&(i===1||i===2))continue
     for(const h of [2.329,2.391]){
      R(s*.395,h-.011,z,s*.395,h+.011,z,.03,0x546475,8)
     }
     R(s*.395,2.404,z,s*.395,2.454,z,.031,0x8c9ba5,8)
     R(s*.395,2.454,z,s*.395,2.46,z,.043,0x536677,8)
     if(i===0||i===3||i===6){
      B(s*.393,1.47,z,.064,.166,.062,0xefa91e)
      R(s*.391,1.49,z+.031,s*.391,1.49,z+.04,.024,0xa0261f,8)
      R(s*.391,1.49,z+.041,s*.391,1.49,z+.048,.019,0xe05427,8)
     }
     // Seat back details follow the shell's rear skin. The pole
     // origin z is already .308 m behind the cushion centre.
     const h=i===0||i>=6?1.161:.906
     for(const a of [-1,1]){
      const u=s*.751+a*.19
      B(u,h+.339,z+.047,.174,.069,.042,0x164370,0,.135)
      B(u,h+.351,z+.071,.133,.034,.011,0x597f9a,0,.135)
      for(const t of [-1,1])B(u+.109*t,h+.182,z+.009,.014,.299,.017,0x316898,0,.12)
     }
    }
    // Vaulted front partition, fasteners and the dash-mounted radio.
    B(-.678+s*.525,1.079,-4.037,.027,.619,.037,0x52626e)
    for(const y of [1.136,1.464])R(-.681+s*.467,y,-4.044,-.681+s*.467,y,-4.025,.01,silver,6)
    B(-.688+s*.369,2.394,-4.081,.037,.113,.057,0x59616b)
   }
   // Pleated rubber seals stay fixed. The door glass and handles run
   // outside the jamb when both leaves slide clear of the opening.
   for(const z of [-5.001,.537]){
    for(const s of [-1,1]){
     B(1.233,1.375,z+s*.652,.021,2.167,.043,0x1e282c)
     B(1.219,1.375,z+s*.64,.015,2.117,.009,0x4c5658)
     B(1.208,.407,z+s*.643,.041,.12,.091,0x394756)
     B(1.15,2.37,z+s*.491,.075,.076,.172,under)
     B(1.106,2.37,z+s*.491,.021,.044,.113,0x58666a)
     R(1.127,.326,z+s*.595,1.126,1.287,z+s*.595,.019,silver,9)
     R(1.126,1.285,z+s*.595,1.083,1.632,z+s*.578,.019,lemon,9)
     R(1.083,1.63,z+s*.578,1.083,2.432,z+s*.578,.019,lemon,9)
     R(1.127,.311,z+s*.595,1.127,.354,z+s*.595,.035,under,8)
     for(const h of [1.211,1.75])B(1.162,h,z+s*.591,.167,.031,.038,0x65757a)
    }
    B(1.182,2.353,z,.097,.177,1.182,0x35414b)
    B(1.128,2.337,z,.014,.107,.612,0x16232b)
    for(let j=-3;j<=3;j++)B(1.114,2.32,z+j*.061,.019,.017,.035,j===0?0x469664:0x36434a)
    B(1.197,.301,z,.023,.008,1.017,0xa5adb0)
   }
   B(-.196,2.173,-4.105,.394,.022,.081,0x8d9899)
   B(-.682,2.134,-4.066,1.068,.016,.023,0x586470)
   B(-.664,1.568,-4.061,1.048,.019,.029,0x65737c)
   B(-.662,1.843,-4.062,1.039,.546,.018,glass)
   B(-.054,1.387,-4.119,.066,.162,.145,under)
   B(-.012,1.393,-4.115,.024,.103,.073,0x404f56)
   // Operator mirror and front destination box with the fare reader below.
   R(.133,2.455,-5.039,.133,2.334,-5.052,.014,under,6)
   B(.143,2.285,-5.042,.274,.121,.04,under,-.207,-.042)
   B(.141,2.284,-5.018,.249,.106,.012,0x7f929b,-.207,-.042)
   B(.239,2.405,-5.638,.885,.11,.398,0x3b4a53)
   B(.032,1.169,-4.643,.269,.221,.029,0x222e34)
   B(.032,1.19,-4.625,.186,.018,.011,under)
   B(.051,.788,-4.642,.202,.354,.031,0x46535a)
   for(const h of [.704,.79,.873])B(.051,h,-4.622,.162,.006,.015,0x212d36)
   for(const s of [-1,1])B(.243+s*.04,1.411,-4.755,.017,.009,.016,s>0?0x67edb4:0x8dcac4)
  }
  // Single raised seats clear the front wheel box, with a low open
  // space beside the aisle. Buckles are stowed away from the floor.
  function accessBay(){
   const {box:B,rod:R}=k
   B(-1.183,.748,-2.012,.066,.898,1.667,0x485967)
   R(-1.157,1.311,-2.81,-1.157,1.311,-1.202,.022,lemon,8)
   for(const z of [-2.536,-2.014,-1.492]){
    B(-1.123,.991,z,.073,.369,.49,0x26619a)
    B(-1.066,.945,z,.079,.43,.468,0x165da3,0,0,-.076)
    B(-1.021,.949,z,.021,.337,.413,0x1b436d,0,0,-.076)
    for(const s of [-1,1]){
     B(-1.085,.574,z+s*.198,.101,.411,.049,0x788996)
     R(-1.081,.747,z+s*.18,-1.081,.747,z+s*.24,.045,under,8)
    }
    B(-1.043,.512,z,.078,.181,.207,0x1c232d)
    B(-.997,.517,z,.017,.059,.101,silver)
   }
   for(const z of [-2.817,-1.197]){
    R(-1.157,1.314,z,-1.157,.752,z,.022,lemon,8)
    B(-1.122,.683,z,.181,.145,.04,0x163d75)
    R(-.836,.314,z,-.836,.688,z,.022,silver,8)
    R(-1.151,.674,z,-.836,.688,z,.022,silver,8)
    for(const x of [-.889,-.422]){
     B(x,.298,z,.068,.011,.113,0x788998)
     B(x,.307,z,.044,.012,.071,under)
     B(x,.316,z,.051,.008,.017,silver)
    }
   }
   // Wheelchair stop request and a locked retractor with its tab.
   B(-1.131,1.216,-2.37,.091,.174,.113,0x204283)
   R(-1.079,1.239,-2.37,-1.067,1.239,-2.37,.04,0xd4e1e6,10)
   R(-1.066,1.239,-2.37,-1.047,1.239,-2.37,.025,0xcc3021,10)
   for(const z of [-2.783,-1.241]){
    B(-1.056,.456,z,.153,.221,.11,under)
    B(-.955,.729,z,.028,.491,.053,0x363238,0,0,-.088)
    B(-.93,.994,z,.069,.092,.064,silver)
    B(-.89,.99,z,.018,.041,.042,0xb72d16)
   }
  }
  function body(detail){
   const {box:B,plane:P}=k
   const R=(x,y,z,X,Y,Z,r,c,n=5)=>k.rod(x,y,z,X,Y,Z,r,c,n)
   B(0,.185,0,2.205,.209,11.8,under)
   B(0,.278,0,2.478,.026,11.79,0x555861)
   if(detail)B(-.667,.363,-5.036,1.131,.161,1.673,under)
   // A dropped vestibule at both thresholds. Raised seating platforms
   // support the feet and the aisle sits between them.
   if(detail){
    for(const [a,b] of [[-4.347,-2.889],[-1.141,4.355]])B(-.827,.366,(a+b)*.5,.792,.15,b-a,under)
    accessBay()
    for(const [a,b] of [[-4.177,-.179],[1.316,4.156]])B(.831,.366,(a+b)*.5,.79,.15,b-a,under)
   }
   // Longitudinal tread strips, a low centre aisle and two raised wheel boxes.
   if(detail){
    for(const x of [-.3,.3])B(x,.297,.6,.022,.004,8.74,lemon)
    for(const s of [-1,1])for(const z of [-3.63,2.72]){
     B(s*.905,.744,z,.618,.582,1.302,0x474c52)
     B(s*.905,1.044,z,.64,.034,1.35,0x3b5161)
    }
    B(0,2.481,0,2.428,.043,11.758,0xb0b8b4)
    B(0,.654,4.244,2.42,.415,2.505,under)
    B(0,.868,2.996,2.36,.018,.058,lemon)
    for(const x of [-.51,.51]){
     B(x,2.437,0,.145,.029,10.06,0xe6eee9)
     for(let i=-3;i<=3;i++)B(x,2.421,i*1.449,.151,.012,.043,silver)
    }
    for(const z of [-3.46,1.5,3.61])B(0,2.439,z,.495,.031,.483,0x828b90)
   }
   B(0,2.729,-.04,2.48,.437,11.778,ink)
   // Rolled header and full-length cooling fairing.
   fascia(royal,[[2.925,-5.967,1.246,.136],[3.043,-5.934,1.247,.128],[3.138,-5.816,1.216,.102],[3.168,-5.665,1.172,.062]],detail?14:6)
   B(0,3.062,.03,2.293,.178,11.517,0xbec6c9)
   B(0,3.174,.83,2.06,.041,8.01,silver)
   B(0,3.21,3.91,2.15,.105,2.31,0xd0d5d5)
   // A continuous rear skin avoids the two bright dotted seams formerly
   // produced by touching box caps at the top of the cooling pack.
   B(0,1.9145,5.72,2.196,2.569,.53,lemon)
   B(0,2.02,5.986,2.14,1.29,.018,ink)
   B(0,.63,5.94,2.304,.93,.15,lemon)
   B(0,.28,5.994,2.47,.25,.15,under)
   B(0,.645,-5.755,2.456,.927,.173,under)
   fascia(navy,[[.169,-5.94,1.23,.128],[.258,-5.973,1.25,.157],[.616,-5.983,1.25,.155]],detail?14:6)
   fascia(royal,[[.529,-5.994,1.25,.183],[.865,-6,1.251,.194],[1.141,-5.991,1.25,.176]],detail?14:6)
   fascia(under,[[.239,-5.994,1.26,.19],[.276,-6.067,1.267,.24],[.426,-6.067,1.267,.24],[.481,-5.992,1.26,.19]],detail?14:6)
   fascia(lemon,[[1.031,-6.011,1.251,.184],[1.119,-6.015,1.251,.184]],detail?14:6)
   fascia(ink,[[2.461,-5.988,1.237,.153],[2.798,-5.994,1.247,.157],[2.943,-5.975,1.249,.148]])
   const pane=[[1.1,-6,1.207,.148],[1.75,-6.001,1.197,.143],[2.521,-5.97,1.184,.124]]
   fascia(detail?glass:0x243340,pane,detail?14:6)
   if(detail)fascia(glass,pane.map(([y,z,w,c])=>[y,z+.007,w,c]).reverse())
   B(0,1.82,-6.004,.049,1.37,.039,ink,0,.023)
   for(const x of [-.997,-.25,0,.25,.997]){
     if(detail)B(x,3.01,5.988,.151,.069,.015,ink)
     P(x,3.01,5.998,.118,.043,0xb51f21)
     if(detail)for(let j=-2;j<=2;j++)P(x+j*.021,3.01,6.001,.011,.023,0xf53023)
   }
   if(detail){
    for(const x of [-.25,0,.25]){
     B(x,3.01,-5.959,.166,.071,.029,ink)
     B(x,3.011,-5.979,.129,.046,.017,0xff8d19)
     for(let j=-2;j<=2;j++)B(x+j*.021,3.011,-5.99,.008,.019,.007,0xffdda0)
    }
    for(const s of [-1,1]){
     B(s*1.061,2.767,-5.953,.123,.069,.04,ink,s*.55)
     B(s*1.074,2.765,-5.968,.103,.039,.014,0xff9b25,s*.55)
     B(s*.605,2.464,-5.753,1.094,.117,.034,under)
    }
   }
   for(const side of [-1,1]){
    const X=side*1.229
    B(X,1.74,-5.86,.127,2.34,.217,ink,side*.452)
    if(detail)B(side*1.25,.425,-5.817,.095,.462,.163,navy,side*.42)
    rearCorner(side,detail)
    B(side*1.21,1.8315,5.6045,.074,1.272,.431,lemon)
    const panels=side<0?[[-5.836,5.82]]:[[-5.856,-5.64],[-4.36,-.095],[1.17,5.82]]
    for(const [a,b] of panels){
     const z=(a+b)/2,end=min(5.389,b),center=(a+end)*.5
     // Share edges at the top of the .871 m skirt, the belt rail and
     // the window gasket. No stacked end faces when seen from a stop.
     B(X,.98775,z,.077,.2335,b-a,royal)
     B(X,1.8315,center,.065,1.272,end-a,detail?glass:0x1b2a33)
     B(X,1.15,z,.088,.091,b-a,ink)
     if(detail){
      B(X,2.28,center,.079,.034,end-a,ink)
      B(X,1.225,center,.079,.051,end-a,under)
     }
    }
    B(X,2.54,-.03,.08,.145,11.64,ink)
    B(X,2.831,-.03,.088,.342,11.7,royal)
    // Fairing returns at both ends, with a silver roof gutter.
    B(side*1.198,3.044,.005,.143,.129,11.588,royal)
    B(side*1.173,3.126,.036,.123,.079,11.431,royal,0,0,side*.54)
    if(detail)B(side*1.268,3.003,.005,.021,.019,11.587,0x6084a2)
    for(const z of [-4.25,-2.88,-1.51,-.15,1.25,2.67,4.07,5.4])B(X,1.82,z,.086,1.31,.086,ink)
    // Segmented skirts leave clearance at both axles.
    for(const [a,b] of [[-5.86,-4.22],[-3.04,2.13],[3.31,5.92]]){
     for(const [p,q] of panels){
      const l=max(p,a),r=min(q,b)
      if(r>l)B(X,.524,(l+r)/2,.074,.694,r-l,b>5?lemon:royal)
     }
    }
    for(const z of [-3.63,2.72]){
     if(!detail){
      R(side*1,.35,z,side*1.23,.35,z,.495,ink,12)
      R(side*1.22,.35,z,side*1.26,.35,z,.307,0x8d979b,10)
     }else{
      // The fixed arch is a hollow lip. Tire and rim follow independent
      // suspension including the inner sidewall on the uphill wheel.
      const v=[],ix=[],g=new T.BufferGeometry()
      for(let j=0;j<=15;j++){
       const a=-1.87+3.74*j/15
       for(const [r,x] of [[.566,1.156],[.566,1.283],[.603,1.28]]){
        const y=Math.min(.598,r*Math.cos(a))
        v.push(side*x,.35+y,z+r*Math.sin(a))
       }
       if(j)for(let i=0;i<2;i++){
        const u=3*j+i
        ix.push(...(side<0?[u-3,u,u+1,u-3,u+1,u-2]:[u-3,u+1,u,u-3,u-2,u+1]))
       }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);k.add(g,under)
      // The steel quarters close the space from wheel liner to sill.
      const shell=new T.BufferGeometry(),sp=[],si=[]
      for(let j=0;j<=16;j++){
       const a=Math.PI*(j/16-.5),l=z+.601*Math.sin(a),i=2*j
       sp.push(side*1.259,.35+min(.5,.582*Math.cos(a)),l,side*1.259,.866,l)
       if(j)si.push(...(side<0?[i-2,i,i+1,i-2,i+1,i-1]:[i-2,i+1,i,i-2,i-1,i+1]))
      }
      shell.setAttribute('position',new T.Float32BufferAttribute(sp,3));shell.setIndex(si)
      k.add(shell,royal)
      B(side*1.096,.19,z+.59,.244,.418,.029,ink)
     }
    }
    for(const [a,b,y,dy] of side<0?[[-5.82,.46,.994,0],[.46,2.127,.994,-.672]]:[[-4.355,-.095,.994,0],[1.181,2.127,.715,-.393]]){
     band(side,a,y,b-a,.106,dy,lemon,1.274)
     band(side,a,y-.062,b-a,.061,dy,0x4eabd6,1.275)
    }
    // New Flyer full-length roof fairing and rear yellow sweep.
    // The yellow rear panel ends at the underside of the black belt
    // rail. Before, both occupied x = ±1.273 for 19.5 mm of height.
    band(side,3.31,.176,2.51,.9285,0,lemon,1.273)
    band(side,3.3,.893,.847,.236,1.449,lemon,1.281)
    band(side,3.3,.891,.847,.094,1.449,0x57afdc,1.285)
    band(side,4.14,1.1045,1.249,.2505,0,lemon,1.284)
    band(side,4.135,2.475,1.685,.5,0,lemon,1.284)
    band(side,5.389,1.1045,.431,1.3705,0,lemon,1.284)
    band(side,-5.83,2.612,11.61,.066,0,0x62b9de,1.276)
    B(side*.941,.76,-5.956,.435,.26,.075,ink,-side*.294,0,side*.045)
    B(side*.934,.762,-5.993,.357,.186,.02,0x506478,-side*.294,0,side*.045)
    B(side*1.139,.78,-5.932,.061,.19,.022,0xd47a17,-side*.294)
    B(side*1.287,.961,-3.734,.022,.071,.148,0x4c3926)
    B(side*1.301,.961,-3.734,.009,.052,.128,0xdd7b17)
    if(!detail)B(side*.915,.78,-6.015,.257,.11,.018,0xe6f2fb,-side*.294)
    B(side*1.09,.717,6.026,.214,.67,.024,under)
    if(!detail){
     // Keep the head-on silhouette of the two stalks and the three
     // stacked rear lamps without the close tier's lens hardware.
     const mirror=side>0?-6.313:-5.87
     R(side*1.17,2.404,-5.918,side*1.542,2.36,mirror,.029,under)
     B(side*1.545,2.051,mirror,.191,.609,.161,ink,side*.21)
     for(const h of [.5,.715,.934])B(side*1.08,h,6.049,.138,.122,.015,h>.8?0xff991e:0xd3100a)
     if(side<0)R(-1.008,1.192,-6.019,-.336,1.427,-6.039,.016,under)
     else R(.073,1.192,-6.018,1.02,1.467,-6.026,.016,under)
     continue
    }
    // Reflector, rubber bumper caps, engine cover latch and wheel flaps.
    // Coplanar painted details are already in the shared decal atlas.
    B(side*1.12,.274,6.064,.281,.198,.051,0x22252b)
    P(side*1.12,.289,6.092,.185,.041,0xbb2921)
    P(side*.531,1.062,6.021,.157,.042,0x502e1e)
    P(side*.531,1.074,6.024,.123,.008,silver)
    for(const z of [-3.008,3.342])P(side*1.108,.102,z,.291,.188,under)
    // Thin catch lights on the long vertical rubber seal and skirt.
    P(side*1.289,.227,4.565,2.428,.022,0x8c5716,side*Math.PI/2)
    P(side*1.29,1.037,5.763,.061,.128,0x9c3116,side*Math.PI/2)
    P(side*1.294,1.041,5.763,.046,.084,0xf54d22,side*Math.PI/2)
    for(const [a,b] of side<0?[[-3.018,2.119]]:[[-3.018,-.11],[1.18,2.119]])B(side*1.264,.214,(a+b)/2,.042,.052,b-a,under)
    B(side*1.269,1.91,4.768,.039,1.163,1.228,ink)
    for(let i=0;i<22;i++)B(side*1.29,1.402+.046*i,4.747,.023,.021,1.128,0x364756)
    for(const z of [-4.35,-3,1.997,3.46,5.67]){
     B(side*1.275,.73,z,.024,.086,.135,lemon)
     if(z!==-3)B(side*1.275,2.803,z,.024,.082,.119,lemon)
    }
    // Passenger seating, stop-request rails, stainless stanchions.
    for(let i=0;i<8;i++){
     const z=-3.36+i*.91
     if(side===1&&z>-.46&&z<1.6||side===-1&&(i===1||i===2))continue
     const upper=i===0||i>=6,y=upper?1.161:.906
     B(side*.727,.686,z,.139,.46,.112,0x717e87)
     B(side*.751,y-.051,z,.767,.102,.57,0x224d78)
     seatBack(side,z,y)
     B(side*.751,y+.171,z+.296,.014,.376,.018,0x174376,0,.123)
     B(side*.566,y+.468,z+.305,.213,.031,.042,0x4f86ae)
     for(const x of [.476,.656])B(side*x,y+.419,z+.303,.033,.086,.044,0x4f86ae)
     R(side*.395,y+.381,z+.308,side*.395,2.46,z+.308,.019,silver,5)
    }
    R(side*.4,2.36,-3.865,side*.4,2.36,4,.023,lemon)
    R(side*.4,2.36,-3.865,side*.4,2.453,-3.865,.023,lemon)
    for(const z of [-2.14,-1.13,-.12,.89,1.91]){
     B(side*.4,2.26,z,.038,.212,.029,under)
     R(side*.4,2.162,z,side*.4,2.063,z+.065,.013,ink,6)
     R(side*.4,2.162,z,side*.4,2.063,z-.065,.013,ink,6)
     R(side*.4,2.063,z-.065,side*.4,2.063,z+.065,.014,lemon,6)
    }
    for(const z of [-4.15,side<0?-1.109:-1.56,1.45,3.86])R(side*.62,.431,z,side*.62,2.448,z,.024,lemon)
    // The curb-side mirror needs a forward dogleg. Its former stalk
    // passed through the sliding entry leaf on every full door stroke.
    const boom=side>0?.443:0
    if(side>0)B(1.221,2.39,-6.071,.06,.06,.458,ink)
    B(side*1.344,2.39,-5.848-boom,.33,.056,.07,ink)
    B(side*1.545,2.095,-5.87-boom,.19,.467,.162,ink,side*.21)
    if(side>0)R(1.198,2.521,-5.886,1.22,2.39,-6.21,.024,under,7)
    else R(-1.323,2.516,-5.745,-1.54,2.414,-5.875,.024,under,7)
    B(side*1.545,1.806,-5.853-boom,.195,.111,.145,under,side*.21)
    B(side*1.545,2.095,-5.774-boom,.154,.397,.023,0x859ba4,side*.21)
    R(side*.15,1.178,-6.035,side*.46,1.567,-6.023,.021,ink)
    R(side*.46,1.567,-6.026,side*.6,2.309,-6.002,.018,ink)
    B(side*.961,.578,-5.963,.21,.049,.038,lemon,-side*.294)
    B(side*.883,.511,-5.956,.57,.026,.042,ink,-side*.22)
    B(side*.879,.962,-5.952,.583,.012,.033,0x082e5a,-side*.242)
    for(const t of [-1,1]){
     const x=.934+.083*t,z=-6.016+.025*t
     R(side*x,.775,z+.022,side*x,.775,z,.076,silver,12)
     R(side*x,.775,z,side*x,.775,z-.008,.057,0xe0edf1,12)
    }
    B(side*.917,.704,-6.027,.303,.015,.01,0xe1f1fa,-side*.294)
    for(const v of [.31,.394])B(side*.833,v,-6.045,.383,.015,.02,0x373941,-side*.156)
    for(const h of [.5,.715,.93])R(side*1.08,h,6.035,side*1.08,h,6.06,.081,h===.93?0xff9c19:0xb42328,12)
    for(const z of [-2.843,-1.578,1.711,3.551,4.999]){
     B(side*1.274,.608,z,.011,.758,.011,z>3?0xc08620:0x082e5a)
     B(side*1.284,.815,z+.098,.014,.035,.101,z>3?0x684821:under)
    }
    B(side*1.282,.552,4.594,.015,.008,2.467,0xb26d16)
    for(let j=0;j<5;j++)B(side*1.286,.293+j*.046,5.582,.022,.017,.38,0x9a621b)
    for(const z of [-5.51,-4.2,3.57,5.55])B(side*1.043,3.056,z,.05,.065,.122,silver)
   }
   if(!detail){
    for(const z of [-5.001,.537]){
     B(1.271,1.376,z,.05,2.327,1.305,ink)
     for(const s of [-1,1])B(1.305,1.399,z+.312*s,.011,1.943,.477,0x1b2a33)
    }
    return
   }
   // Grey inner end panel, rear bench, the belt and pull cords.
   B(0,1.758,5.436,2.386,1.85,.055,0x94a2a4)
   B(0,1.192,5.038,2.224,.179,.665,0x22476f)
   for(let i=-2;i<=2;i++)B(i*.436,1.467,5.311,.42,.52,.108,0x1e5594,0,.073)
   B(0,2.139,5.393,1.646,.364,.073,under)
   B(0,1.859,5.38,.979,.066,.051,0x657176)
   for(const x of [-1,1]){
    B(x*1.162,2.336,.522,.07,.197,8.298,0x415564)
    B(x*1.131,2.248,.622,.068,.026,8.172,0xe4e7e8)
    R(x*1.123,1.424,-3.72,x*1.123,1.424,-.14,.006,lemon,7)
    R(x*1.123,1.424,1.28,x*1.123,1.424,3.98,.006,lemon,7)
    for(const z of [-3.72,-.14,1.28,3.98])B(x*1.162,1.424,z,.098,.069,.057,0x364358)
   }
   // Raised motor louvers, rooftop HVAC, driver and farebox.
   for(let i=0;i<17;i++)B(0,1.333+i*.044,6.009,1.91,.021,.031,0x394e5e)
   for(let i=0;i<10;i++)B(0,3.271,3+i*.191,1.71,.026,.074,0x78878c)
   for(const x of [-.687,.687])for(const z of [-1.821,-.816]){
    R(x,3.192,z,x,3.205,z,.405,under,16)
    R(x,3.204,z,x,3.222,z,.125,0xa3abad,12)
    for(let j=0;j<4;j++)B(x,3.219+j*.0006,z,.796,.017,.021,silver,j*.7854)
   }
   for(const x of [-.956,.956]){
    B(x,.747,6.022,.013,.716,.016,0xad670f)
    B(x*.844,.974,6.029,.139,.046,.024,0x5c4225)
   }
   B(0,1.117,6.021,1.945,.014,.016,0xb77516)
   B(0,.459,6.021,1.899,.019,.016,0xb77516)
   B(0,1.194,6.011,1.454,.154,.018,royal)
   B(0,2.822,5.988,.688,.091,.011,0xaa2322)
   B(0,.68,6.029,.339,.18,.018,0xffbb23)
   B(.32,.512,-6.036,.332,.175,.02,0xf5b31a)
   for(const side of [-1,1])B(.32+side*.098,.577,-6.048,.015,.015,.009,ink)
   B(-.815,2.349,-5.987,.381,.161,.013,ink)
   B(-.682,1.23,-4.357,.609,.823,.131,under)
   cushion(-.682,-4.646,[[1.088,.199,.146],[1.244,.208,.158],[1.442,.191,.131],[1.52,.242,.143],
    [1.553,.203,.136],[1.594,.094,.09]],0x203855,13)
   R(-.682,1.55,-4.646,-.682,1.724,-4.646,.066,0x9e6646)
   R(-.682,1.563,-4.646,-.682,1.606,-4.646,.094,0x162c49,10)
   B(-.778,1.447,-4.767,.089,.044,.019,0x69809a)
   B(-.778,1.455,-4.779,.074,.013,.009,silver)
   B(-.582,1.475,-4.757,.066,.096,.026,under)
   B(-.582,1.501,-4.781,.047,.026,.028,0x354c56)
   R(-.582,1.424,-4.771,-.58,1.244,-4.782,.007,ink,7)
   B(-.66,1.245,-5.623,1.01,.22,.511,under)
   for(const a of [-1,1]){
    B(-.682+a*.161,1.575,-4.649,.109,.017,.066,0x0e203b,0,0,-a*.353)
    R(-.682+a*.129,1.582,-4.654,-.682+a*.129,1.594,-4.654,.009,silver,6)
    R(-.682+a*.296,1.448,-4.733,-.682+a*.306,1.448,-4.733,.032,0x315c94,9)
    R(-.682+a*.306,1.448,-4.733,-.682+a*.308,1.448,-4.733,.022,silver,9)
    R(-.682+a*.206,1.347,-4.97,-.682+a*.196,1.366,-5.002,.05,a<0?under:0x9e6646,8)
    R(-.682+a*.223,1.53,-4.69,-.682+a*.25,1.263,-4.796,.074,0x203855)
    R(-.682+a*.25,1.263,-4.796,-.682+a*.18,1.394,-5.062,.053,0x9e6646)
    R(-.682+a*.111,1.114,-4.609,-.682+a*.119,1.062,-4.994,.099,navy)
    R(-.682+a*.119,1.062,-4.994,-.682+a*.141,.551,-5.106,.079,under)
    B(-.682+a*.141,.505,-5.158,.139,.121,.217,ink)
    R(-.682+a*.18,1.394,-5.062,-.682+a*.197,1.408,-5.001,.045,0xa66c4a)
    B(-.682+a*.176,1.286,-5.423,.239,.131,.082,0x293c40,0,-.253)
   }
   const rim=i=>[-.682+.204*Math.cos(i*Math.PI/8),1.328+.162*Math.sin(i*Math.PI/8),-5.069+.109*Math.sin(i*Math.PI/8)]
   for(let i=0;i<16;i++)R(...rim(i),...rim(i+1),.017,ink,5)
   R(...rim(0),...rim(8),.018,ink)
   R(-.682,1.328,-5.068,-.682,1.122,-5.217,.061,under)
   B(-.12,1.384,-4.074,.054,2.186,.062,silver)
   B(-.68525,1.2755,-4.065,1.0765,.462,.043,0x354551)
   B(-.683,1.523,-4.065,1.127,.033,.055,lemon)
   B(-.65,2.285,-4.089,1.155,.227,.167,0x293940)
   B(-.638,2.28,-3.992,.784,.145,.014,ink)
   B(.03,.838,-4.808,.31,.932,.312,0x526069)
   B(.03,.343,-4.808,.379,.117,.36,under)
   B(.03,1.325,-4.808,.334,.098,.343,ink)
   B(.03,1.392,-4.808,.235,.051,.147,0x2d6b8c,0,.221)
   R(.243,.283,-4.808,.243,1.417,-4.808,.032,lemon)
   B(.243,1.416,-4.808,.148,.192,.093,ink)
   B(.243,1.463,-4.758,.107,.06,.011,0x6ed8e2)
   R(.243,1.37,-4.76,.243,1.37,-4.75,.035,silver,12)
   // Low-floor, kneeling entry with folded front ramp and contactless
   // reader facing the doorway. The ramp remains stowed while in lane.
   // https://www.mta.info/document/165061#page=2
   B(.22,1.335,-4.922,.144,.252,.17,under)
   B(.291,1.338,-4.922,.03,.228,.155,ink)
   B(-.668,1.28,-4.034,.863,.274,.028,under)
   B(-.12,.35,-4.074,.071,.116,.083,under)
   for(const z of [-5.001,.537]){
    B(.823,.293,z,.812,.009,1.063,0x242b30)
    for(const s of [-1,1]){
     B(.822,.299,z+s*.516,.79,.008,.029,silver)
     B(1.173,.31,z+s*.369,.093,.019,.117,ink)
     B(1.174,.32,z+s*.369,.068,.006,.087,silver)
    }
    if(z<0)B(.825,.299,z,.791,.008,.041,lemon)
    B(.424,.301,z,.03,.007,1.04,lemon)
    B(1.276,.249,z,.074,.084,1.356,under)
    B(1.291,.278,z,.078,.039,1.319,lemon)
    for(const a of [-1,1])B(1.284,1.439,z+.666*a,.079,2.18,.062,ink)
   }
  }
  function preparePeople(group,holding=false){
   if(packedGroups.has(group))return
   for(const mesh of group.children){
    const {position,color}=mesh.geometry.attributes
    const uv=new T.BufferAttribute(new Float32Array(position.count*2),2)
    mesh.geometry.setAttribute('uv',uv)
    for(let j=0;j<position.count;j++){
     const z=position.getZ(j),slot=z>1.535?6:z>.647?5:z>-.435?4:z>-1.239?3:2
     const jacket=color.getX(j)<.413&&color.getX(j)*.63<color.getZ(j)
     if(holding)uv.setXY(j,16,.547+(jacket?10:0))
     else uv.setXY(j,slot+(position.getX(j)<0?0:7),-3.299+slot*.91+(jacket?10:0))
    }
   }
  }
  function standingRider(){
   commuter=shape('Passengers',standing,'Standing')
   preparePeople(commuter,true)
  }
  function trailerRiders(){
   tailPeople=shape('Passengers',()=>{
    passenger(-.824,.341,2)
    passenger(-.824,1.251,3)
    k.group(0,.255,0,0,()=>passenger(.824,2.161,0))
   },'Trailer')
   preparePeople(tailPeople)
  }
  function fittings(o,b,show){
   const variant=(b.unit+b.id*3)%5
   const busy=show&&(b.long||!k.eco&&variant!==0&&variant!==4)
   if(busy&&!o.commuter){
     if(!commuter)standingRider()
    o.near.add(o.commuter=commuter.clone())
   }
   if(o.commuter){
    o.commuter.visible=busy
    if(busy)for(const mesh of o.commuter.children)mesh.material=riders[variant]
   }
   if(show&&!o.cabin){
    cabin??=shape('Inside',inside)
    o.cabin=o.trailer?moduleOf(cabin):cabin.clone()
    o.near.add(o.cabin)
    if(o.trailer){
     o.tailNear.add(o.tailCabin=moduleOf(cabin,true))
      if(!tailPeople)trailerRiders()
     o.tailNear.add(o.rearRiders=tailPeople.clone())
    }
   }
   if(o.cabin)o.cabin.visible=show
   if(o.tailCabin){
    o.tailCabin.visible=o.rearRiders.visible=show
    if(show)for(const mesh of o.rearRiders.children)mesh.material=riders[(variant+1)%5]
   }
  }
  function details(){
   if(high)return
   glass=glazing()
   high=shape('Low floor',()=>body(true))
   operator=shape('Operator',()=>face(0,0,0,0,5,0x9e6646,0x312520,false))
   // A hard cap on interior detail outside the pedestrian range. Seats,
   // rails and aisle still read through the glass on the middle tier.
   occupants=shape('Passengers',()=>{
    for(const [id,side,index] of [[0,-1,4],[1,-1,3],[2,-1,5],[3,1,2],[4,1,3]])
     passenger(side*.824,-3.299+index*.91,id)
   },'Seats')
   preparePeople(occupants)
   for(let i=0;i<5;i++)riders.push(riderMaterial(i))
   wheel=shape('Alloy rim',()=>{
    const v=[],ix=[],g=new T.BufferGeometry()
    for(const [x,r] of [[-.249,.312],[-.253,.444],[-.216,.497],[-.032,.497],[.004,.458],[.015,.393],[.009,.324]]){
     const b=v.length/3
     for(let n=0;n<26;n++){
      const a=n*Math.PI/13,i=b+n,j=b+(n+1)%26
      v.push(x,r*Math.cos(a),r*Math.sin(a))
      if(b)ix.push(i-26,j-26,j,i-26,j,i)
     }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);k.add(g,0x1b1e23)
    // Concentric dishes share edges. Capped cylinders would hide five
    // entire faces here and add pairs of coincident discs at the joins.
    const hub=[],faces=[],shade=[],dish=new T.BufferGeometry(),tint=new T.Color()
    const n=20
    for(const [x,r,c] of [[-.246,.333,under],[.012,.332,0x383b3d],[.036,.312,0xc3c5c6],[.036,.288,0x9ba0a5],[.022,.271,0x777c80],[.035,.185,0x959ea1],[.054,.168,silver],[.054,.117,0xbac1c4],[.068,.101,0x4a565e]]){
     const b=hub.length/3;tint.set(c)
     for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,i=b+j,t=b+(j+1)%n
      hub.push(x,r*Math.cos(a),r*Math.sin(a));shade.push(tint.r,tint.g,tint.b)
      if(b)faces.push(i-n,t-n,t,i-n,t,i)
      if(x===.068&&j>1)faces.push(b,i-1,i)
     }
    }
    dish.setAttribute('position',new T.Float32BufferAttribute(hub,3))
    dish.setAttribute('color',new T.Float32BufferAttribute(shade,3))
    dish.setIndex(faces);dish.computeVertexNormals();k.add(dish,k.pigments)
    // Bolt head and rim perforation faces only, never cap a second
    // coincident cylinder behind the visible wheel detail.
    const discs=(d,r,rho,color)=>{
     const a=[],idx=[]
     for(let j=0;j<10;j++){
      const y=rho*Math.cos(j*.62832),z=rho*Math.sin(j*.62832),base=a.length/3
      for(let i=0;i<8;i++){
       const angle=i*Math.PI*.25
       a.push(d,y+r*Math.cos(angle),z+r*Math.sin(angle))
       if(i>1)idx.push(base,base+i-1,base+i)
      }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);k.add(g,color)
    }
    discs(.036,.037,.228,under);discs(.056,.015,.139,0x485357)
   })
   door=shape('Pneumatic door',()=>{
    const B=k.box
    // Leaves translate in pairs on one model transform. Two passes per
    // pair for the rubber frame and the same reflective glass as the body.
    for(const z of [-5.001,.537]){
     for(const sign of [-1,1])B(0,1.418,z+.272*sign,.049,2.175,.071,ink)
     B(0,2.446,z,.051,.128,.564,ink)
     B(0,.387,z,.053,.232,.557,ink)
     B(0,1.31,z,.051,.114,.552,ink)
     B(.033,1.311,z,.01,.024,.601,lemon)
     B(0,1.869,z,.019,1.018,.494,glass)
     B(0,.879,z,.019,.767,.494,glass)
     k.rod(-.046,1.301,z-.185,-.046,2.336,z-.185,.016,lemon,9)
     for(const s of [-1,1]){
      B(-.028,1.41,z+s*.232,.017,1.772,.016,0x31383c)
      B(.027,1.403,z+s*.301,.016,1.979,.008,0x34363b)
     }
     B(-.029,1.31,z,.013,.042,.492,lemon)
     B(-.022,.427,z,.024,.037,.511,0x35414a)
     for(const y of [1.31,2.32])B(-.024,y,z-.185,.072,.03,.041,under)
     B(.027,.355,z,.009,.021,.51,0x535e62)
     B(.035,2.433,z,.024,.071,.279,0x333d45)
    }
   })
  }
  function brakeLights(){
   const light=own(new T.MeshBasicMaterial({color:new T.Color(1.54,.005,.003),toneMapped:false}))
   light.onBeforeCompile=sh=>{
     const vars='varying vec2 mtaBrake;\n'
     sh.vertexShader=vars+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nmtaBrake=position.xy;')
     sh.fragmentShader=vars+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 p=vec2(abs(mtaBrake.x)-1.08,mtaBrake.y-(mtaBrake.y>.61?.715:.5));
       bool bar=mtaBrake.y>2.;
       vec2 grid=(bar?mtaBrake: p)/vec2(.022,.021);
       float area=length(fwidth(grid));
       float diode=1.-smoothstep(.18,.43,length(fract(grid+.5)-.5));
       float pattern=mix(.43+1.68*diode,1.,smoothstep(.32,.99,area));
       float edge=bar?abs(mtaBrake.y-2.822)/.031:length(p)/.065;
       diffuseColor.rgb*=pattern*(1.-.56*smoothstep(.72,1.,edge));`)
   }
   k.inMotion?.(light)
   lights=shape('Brakes',()=>{
    for(const s of [-1,1])for(const h of [.5,.715])k.rod(s*1.08,h,6.061,s*1.08,h,6.066,.065,light,14)
    k.box(0,2.822,5.994,.639,.062,.019,light)
   })
   const amber=own(new T.MeshBasicMaterial({color:new T.Color(4.36,.463,.012),toneMapped:false}))
   k.inMotion?.(amber)
   const front=()=>{
    k.box(1.139,.78,-5.951,.044,.151,.009,amber,-.294)
    k.box(1.309,.961,-3.734,.005,.045,.116,amber)
   }
   const rear=()=>k.rod(1.08,.93,6.061,1.08,.93,6.067,.063,amber,14)
   flash=shape('Turn',()=>{front();rear()})
   flashHead=shape('Turn cab',front)
   flashTail=shape('Turn trailer',rear)
  }
  // Original painted markings based on the MTA XD40 family. References
  // https://barp.ca/bus/usa/mta-ny/2021xd40/2021xd40.html
  // https://commons.wikimedia.org/wiki/File:MTA_New_Flyet_XD40_7610.jpg
  // Share one indexed sheet across all route directions. Only the display
  // and fleet lettering texture changes, never individual decal meshes.
  function markings(piece=0){
   if(boards[piece])return boards[piece]
   const xyz=[],uv=[],ix=[]
   function stamp(x,y,z,w,h,angle,u,v,W,H,floor=false){
    if(piece===1&&z>3.37||piece===2&&z<=0)return
    const i=xyz.length/3
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     if(floor)xyz.push(x+w*a*.5,y,z-h*b*.5)
     else xyz.push(x+Math.cos(angle)*w*a*.5,y+h*b*.5,z-Math.sin(angle)*w*a*.5)
     uv.push((u+(a+1)*W*.5)/512,1-(v+(1-b)*H*.5)/320)
    }
    ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   const pi=Math.PI
   stamp(0,.759,2.978,.839,.079,Math.PI,1,172,208,16)
   stamp(.503,2.395,-5.435,.25,.098,0,109,131,102,40)
   for(const side of [-1,1]){
    stamp(side*1.086,2.326,-2.469,1.013,.177,-side*pi*.5,2,194,312,59)
    stamp(side*1.086,2.326,2.494,1.133,.177,-side*pi*.5,2,194,312,59)
   }
   stamp(-.669,.294,-2.046,.389,.389,0,300,77,44,44,true)
   stamp(-.995,.955,-2.015,.158,.158,Math.PI*.5,300,77,44,44)
   stamp(0,2.717,-6.002,2.046,.369,pi,1,1,382,70)
   stamp(1.297,2.183,-3.552,1.212,.227,pi*.5,1,1,382,70)
   stamp(-.631,2.398,6.01,.797,.371,0,385,1,126,70)
   stamp(0,2.14,5.351,1.49,.278,pi,2,258,301,60)
   stamp(-.639,2.28,-3.976,.779,.145,0,2,258,301,60)
   stamp(-.668,1.28,-4.013,.833,.245,0,309,259,147,58)
   stamp(.313,1.338,-4.922,.142,.208,pi*.5,464,259,46,58)
   stamp(0,.823,-6.011,1.168,.165,pi,1,74,345,51)
   stamp(.323,.512,-6.052,.306,.159,pi,351,75,111,50)
   stamp(0,.68,6.043,.302,.149,0,351,75,111,50)
   stamp(-.814,2.346,-5.999,.328,.121,pi,1,131,102,40)
   stamp(.738,2.787,5.996,.407,.162,0,109,131,102,40)
   stamp(.42,2.394,6.017,1.131,.204,0,1,74,345,51)
   stamp(.648,.767,6.025,.589,.261,0,215,130,133,60)
   stamp(-.65,.78,6.025,.607,.28,0,351,130,111,60)
   for(const s of [-1,1]){
    stamp(s*1.282,2.81,-3.017,1.897,.262,s*pi*.5,1,74,345,51)
    stamp(s*1.282,2.816,-5.056,.419,.162,s*pi*.5,1,131,102,40)
    stamp(s*1.288,.931,4.933,.624,.232,s*pi*.5,109,131,102,40)
    stamp(s*1.295,2.824,3.644,.385,.226,s*pi*.5,465,76,46,29)
    stamp(s*1.29,.731,-2.724,.178,.178,s*pi*.5,296,73,51,51)
    stamp(s*1.287,2.827,-.631,2.208,.255,s*pi*.5,319,194,190,20)
    // Leave the amber clearance lamp at z=1.997 fully exposed. The
    // old lettering was coplanar with the lens on both body modules.
    stamp(s*1.287,2.817,1.432,.807,.25,s*pi*.5,319,217,127,36)
    const outer=s<0
    stamp(s*1.296,.631,outer?-1.141:-1.355,outer?2.85:2.296,outer?.576:.498,s*pi*.5,1,193,314,61)
   }
   stamp(0,1.195,6.03,1.352,.131,0,319,194,190,20)
   stamp(0,.953,6.023,.177,.201,0,465,131,46,58)
   const board=boards[piece]=new T.BufferGeometry()
   board.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   board.setAttribute('uv',new T.Float32BufferAttribute(uv,2));board.setIndex(ix)
   geometries.add(board)
   return board
  }
  function sign(b,near){
   const id=b.id,rider=k.rider?.bus===b?k.rider:null
   // The two inside displays share a single atlas entry. On a ride the
   // screen previews the next call before the braking controller sees it.
   const here=!!b.stop,ahead=rider&&!here&&!b.next?nextCall(rider)?.call:null
   const express=b.express&&!ahead,requested=!!(rider&&b.requested&&!here)
   const stop=near&&!express?(here?b.seen?.[2]:(b.next||ahead)?.[2]):null
   const key=b.unit+'/'+(id+(express?1000:0)+(stop!=null?(1+2*stop+Number(here))*2048:0))+(requested?'/S':'')
   const old=panels.get(key)
   if(old){panels.delete(key);panels.set(key,old);return old}
   const {route,destination:dest,detail,rear}=headsign(express?null:lines[id])
   const unit=b.unit
   const paint=c=>{
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    function type(str,x,y,size,color,w){
     c.fillStyle=color;c.font='900 '+size+'px Arial';c.fillText(str,x,y,w)
    }
    const white='#fff',gold='#ffb627',black='#071019',blue='#1353a7'
    c.clearRect(0,0,512,320)
    rect(0,0,512,72,'#141516')
    c.textAlign='center'
    const led='#ff9f1b'
    type(route,61,57,59,led,106)
    if(detail){
     type(dest,251,33,34,led,244)
     type(detail,251,63,detail==='LIMITED'?32:28,led,244)
    }else type(dest,express?192:251,51,43,led,express?349:244)
    // Keep the rear route large enough for the driver behind the bus.
    type(rear,448,57,59,led,114)
    c.textAlign='left'
    rect(5,78,44,42,white)
    type('BUS',9,106,20,blue,37)
    type('City Service',56,112,35,white,232)
    // Draw the access decal directly. A symbol font can trigger a long
    // fallback lookup on the first bus entering the scene.
    rect(299,76,46,46,blue)
    c.save();c.translate(299,76)
    c.fillStyle=c.strokeStyle=white
    c.beginPath();c.arc(15,7.3,4.6,0,Math.PI*2);c.fill()
    c.lineWidth=3.6;c.beginPath();c.arc(17.4,29.5,11,.32,4.31);c.stroke()
    c.lineWidth=4.1;c.lineJoin='round';c.beginPath()
    c.moveTo(15,13);c.lineTo(17.5,25.4);c.lineTo(29.8,25.4)
    c.lineTo(35.2,37.4);c.lineTo(41,34.9)
    c.moveTo(16,18.3);c.lineTo(28.4,18.3);c.stroke();c.restore()
    rect(350,74,113,52,'#fbb333')
    type('NEW YORK',382,86,11,black,56);type('B '+unit,359,118,31,black,97)
    for(let n=0;n<13;n++)rect(465,76+n*2.2,46,2.2,n%2?white:'#cb1828')
    rect(465,76,19,15,'#16347d')
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)rect(466+i*3.7,77+j*3.5,1.7,1.7,white)
    type(unit,3,166,43,white,99);type(unit,111,166,43,black,99)
    rect(0,171,210,18,gold);type('WATCH YOUR STEP',21,186,15,black,170)
    rect(215,130,133,60,black);type('CAUTION',223,157,26,gold,117);type('WIDE TURNS',222,182,21,white,118)
    type('Safety’s our goal.',354,153,22,black,105);type('Call 511',361,182,27,black,91)
    rect(465,131,46,58,black)
    rect(467,133,42,54,'#ffcf32')
    c.fillStyle=black;c.beginPath();c.moveTo(489,135);c.lineTo(477,158)
    c.lineTo(487,157);c.lineTo(484,170);c.lineTo(499,150);c.lineTo(489,151);c.lineTo(496,135);c.fill()
    type('HIGH VOLTAGE',469,183,11,black,38)
    // The shared vinyl region is also used by the narrow interior
    // cards. Alternate artwork within a route without changing a unit
    // every time a station update repaints this atlas.
    const primary={M125:0,'M79+':1,'M86+':1,M22:2,M12:3,'M14D+':3,M4:4,M5:4,M42:5,M50:5,M15:6,'M15+':6}[b.route]
    const theme=primary!=null&&unit%4!==0?primary:((id*3+unit*5)%7)
    const bg=['#0c192a','#281934','#a72226','#bde7e4','#f5c441','#073932','#f34f32'][theme]
    const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    c.save()
    c.translate(0,192)
    rect(0,0,316,64,black);rect(2,2,312,60,bg)
    c.beginPath();c.rect(2,2,312,60);c.clip()
    if(theme===0){
     // A record at the edge and blue offset type.
     const orange='#ffa947',cream='#ffe5c0'
     dot(44,56,48,'#3561a0');dot(44,56,43,'#10192b')
     c.strokeStyle='#6381a7';c.lineWidth=1
     for(let i=0;i<5;i++){c.beginPath();c.arc(44,56,23+i*4,3.56,6.61);c.stroke()}
     dot(44,56,19,orange);dot(44,56,4,bg)
     type('JAZZ',95,42,46,orange,102);type('NIGHTS',197,42,42,cream,111)
     rect(96,46,208,1,orange)
     type('LIVE ON 125TH     /     HARLEM',97,58,10,cream,204)
    }else if(theme===1){
     // A receding pair of gallery arches and a bright moon.
     for(let i=0;i<6;i++){
      c.beginPath();c.strokeStyle=i%2?'#e48282':'#815291';c.lineWidth=3
      c.arc(42,42,18+i*5,Math.PI,Math.PI*2);c.lineTo(60+i*5,64);c.stroke()
      rect(22.5-i*5,41,3,28,c.strokeStyle)
     }
     dot(42,39,13,'#ffd692');dot(47,36,11,bg)
     type('AFTER HOURS',91,36,36,'#ffcca2',213)
     type('M U S E U M   M I L E     /     F R I D A Y S',92,53,10,'#ffe0ec',209)
    }else if(theme===2){
     // Lanterns strung over the red field.
     const yellow='#ffca66'
     for(const [x,y,r] of [[20,14,19],[49,39,12],[294,25,19]]){
      rect(x-1,0,2,y,yellow);dot(x,y,r,'#ed562d')
      c.strokeStyle=yellow;c.lineWidth=1.3
      for(const m of [.3,.72,1]){c.beginPath();c.ellipse(x,y,r*m,r,0,0,Math.PI*2);c.stroke()}
      rect(x-5,y+r-1,10,4,yellow);rect(x-2,y+r,4,10,yellow)
     }
     c.fillStyle='#fff1cb';c.font='bold 28px Georgia';c.fillText('CHINATOWN',69,34,196)
     type('A NEIGHBORHOOD FOOD FESTIVAL',69,51,10,yellow,200)
    }else if(theme===3){
     dot(271,20,29,'#ff7a4a')
     for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(-5,51+i*6);c.bezierCurveTo(131,78,248,19+i*5,320,26+i*6)
      c.lineTo(320,70);c.lineTo(-5,70);c.closePath()
      c.fillStyle=['#167e80','#204979','#1d3e60','#112c46'][i];c.fill()
     }
     type('RIDES TO THE RIVER',11,29,28,'#11344e',216)
     type('VISIT THE WATERFRONT',12,45,11,'#184964',127)
    }else if(theme===4){
     const blue='#102c4d'
     rect(220,0,96,64,blue)
     for(let i=0;i<3;i++)for(let s of [-1,1]){
      c.beginPath();c.moveTo(267,18+i*7);c.lineTo(267+s*31,9+i*7)
      c.lineTo(267+s*31,20+i*7);c.lineTo(267,31+i*7);c.closePath()
      c.fillStyle=['#63a9ba','#e87957','#fff4cb'][i];c.fill()
     }
     rect(266,17,2,28,blue)
     type('READ NEW YORK',10,34,32,blue,199)
     type('FIND YOUR LOCAL LIBRARY',11,51,13,blue,186)
    }else if(theme===5){
     for(const x of [44,270]){
      for(let j=0;j<7;j++){
       c.save();c.translate(x,32);c.rotate(j*Math.PI*2/7)
       c.fillStyle=j%2?'#66976c':'#c1a657'
       c.beginPath();c.ellipse(0,-23,5,10,.35,0,Math.PI*2);c.fill();c.restore()
      }
      dot(x,32,14,'#bc4529');dot(x-4,27,4,'#e38249')
     }
     c.font='bold 30px Georgia';c.fillStyle='#ffdfad';c.fillText('The Orchard',81,35,155)
     type('A NEW MUSICAL ON BROADWAY',82,52,9,'#f8c274',151)
    }else{
     for(let i=0;i<6;i++)rect(7+i*11,5,5,54,i%2?'#f6c034':'#282329')
     rect(13,12,38,40,'#ffe7c6');rect(24,23,16,19,bg)
     type('OPEN STUDIOS',80,36,36,'#fff0db',224)
     type('DOWNTOWN   /   MEET THE ARTISTS',82,53,11,'#21192a',222)
    }
    c.restore()
    const script=b.classic?'#142340':white
    type(b.select?'+LIMITED STOPS':b.classic||b.long?'LOCAL SERVICE':'clean air HYBRID ELECTRIC BUS',319,211,18,script,189)
    type('USB',319,243,20,script,43);type('WiFi',395,243,21,script,49)
    c.lineWidth=3;c.strokeStyle=white
    for(let i=0;i<3;i++){c.beginPath();c.arc(379,243,6+5*i,-2.47,-.66);c.stroke()}
    rect(377,241,4,4,white)
    rect(0,256,512,64,black)
    const place=names[stop]
    rect(5,261,60,54,express?'#394757':blue)
    c.textAlign='center'
    type(route||'NIS',35,297,28,white,55)
    c.textAlign='left'
    if(requested){
     rect(72,259,223,24,'#b12b24')
     type('STOP REQUESTED',77,278,18,white,213)
    }else type(place?(here?'NOW AT':'NEXT STOP'):express?'CITY BUS':'TO',74,278,17,here?'#77f0bf':gold,218)
    type(place?place.replaceAll('/',' / '):dest,74,307,29,white,223)
    rect(308,258,149,60,'#ecefe9')
    rect(308,258,149,21,blue)
    type('Priority seating',314,274,16,white,134)
    type('Please offer your seat to',314,295,12,black,134)
    type('people who need it.',314,311,13,black,133)
    rect(464,259,46,58,'#15232c');rect(466,261,42,22,'#15a6bb')
    type('TAP',472,278,16,white,31)
    c.beginPath();c.arc(487,300,13,0,Math.PI*2);c.fillStyle=white;c.fill()
    c.lineWidth=2;c.strokeStyle=black
    for(let i=0;i<4;i++){c.beginPath();c.arc(478,300,4+i*3,-.57,.57);c.stroke()}
   }
   let mat
   if(panels.size>=max(11,visible.length)){
    const key=panels.keys().next().value
    mat=panels.get(key);panels.delete(key)
    paint(mat.map.image.getContext('2d'));mat.map.needsUpdate=true
   }else{
    const map=own(k.tex(512,320,paint,true))
    mat=own(new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.28}))
    mat.name='Bus route displays and vinyl'
    mat.onBeforeCompile=sh=>{
     sh.uniforms.mtaNight=k.daylight?.uniforms?.nyNight||{value:0}
     // At taxi distance the individual LEDs are visible. Blend to their
     // average at distance so a moving sign has no shimmering grid. Leave
     // both cabin monitors lit and let the printed vinyl darken at night.
     sh.fragmentShader='uniform float mtaNight;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
       vec2 texel=vec2(vMapUv.x*512.,(1.-vMapUv.y)*320.);
       if(texel.y<72.){
         vec2 grid=texel/2.5;
         float px=length(fwidth(grid));
         float nearGrid=1.-smoothstep(.39,1.12,px);
         float lit=1.-smoothstep(.23,.535,length(fract(grid)-.5));
         float energy=mix(1.29,1.74,mtaNight);
         diffuseColor.rgb*=energy*mix(1.,.25+1.51*lit,nearGrid);
       }else if(texel.y<256.){
         diffuseColor.rgb*=mix(vec3(.92,.95,1.),vec3(.14,.17,.23),mtaNight);
       }`)
    }
    k.inMotion?.(mat)
   }
   panels.set(key,mat)
   return mat
  }
  // The 60-foot units keep the cab, curb doors, axle modules, glazing
  // and suspension of the 40-foot family. Trim the shared indexed body
  // at the two real bulkheads once per detail level. Each half keeps its
  // own matrix, so neither windows nor wheels shear when the trailer yaws.
  const modules=new Map()
  function trimBody(src,tail){
   const prepared=cuts.get(src)
   if(prepared)return unpack(prepared[tail?1:0])
   const cut=tail?-1.036:3.9,pos=src.attributes.position.array,idx=src.index.array
   const count=pos.length/3,remap=new Int32Array(count).fill(-1)
   let size=0
   for(let i=0;i<count;i++)if(tail?pos[i*3+2]>=cut:pos[i*3+2]<=cut)remap[i]=size++
   if(!size)return
   if(size===count)return src
   const index=[],clips=[]
   function crossing(i,j){
    const z=pos[i*3+2],f=(cut-z)/(pos[j*3+2]-z)
    clips.push(i,j,f)
    return size+clips.length/3-1
   }
   for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2],x=remap[a],y=remap[b],z=remap[c]
    if(x>=0&&y>=0&&z>=0){index.push(x,y,z);continue}
    if(x<0&&y<0&&z<0)continue
    // Wind across the two newly cut edges in the same order as the
    // original triangle. Interpolate pigment, UVs and normals too.
    const polygon=[]
    if(x>=0)polygon.push(x)
    if((x<0)!==(y<0))polygon.push(crossing(a,b))
    if(y>=0)polygon.push(y)
    if((y<0)!==(z<0))polygon.push(crossing(b,c))
    if(z>=0)polygon.push(z)
    if((z<0)!==(x<0))polygon.push(crossing(c,a))
    index.push(polygon[0],polygon[1],polygon[2])
    if(polygon.length===4)index.push(polygon[0],polygon[2],polygon[3])
   }
   const g=new T.BufferGeometry()
   for(const [key,attr] of Object.entries(src.attributes)){
    const b=attr.array,n=attr.itemSize,out=new b.constructor((size+clips.length/3)*n)
    for(let j=0;j<count;j++)if(remap[j]>=0){
     const offset=remap[j]*n
     for(let h=0;h<n;h++)out[offset+h]=b[j*n+h]
    }
    for(let j=0;j<clips.length;j+=3){
     const offset=(size+j/3)*n,a=clips[j]*n,c=clips[j+1]*n,f=clips[j+2]
     for(let h=0;h<n;h++)out[offset+h]=b[a+h]+f*(b[c+h]-b[a+h])
     if(key==='normal'){
      const unit=1/(hypot(out[offset],out[offset+1],out[offset+2])||1)
      for(let h=0;h<3;h++)out[offset+h]*=unit
     }
    }
    g.setAttribute(key,new T.BufferAttribute(out,n,attr.normalized))
   }
   g.setIndex(index);g.computeBoundingSphere();geometries.add(g)
   return g
  }
  function moduleOf(original,tail=false){
   let parts=modules.get(original)
   if(!parts)modules.set(original,parts=[])
   const id=Number(tail)
   if(!parts[id]){
    const g=parts[id]=original.clone(false)
    for(const obj of original.children){
     const geo=trimBody(obj.geometry,tail)
     if(!geo)continue
     const piece=obj.clone()
     piece.geometry=geo;g.add(piece)
    }
   }
   return parts[id].clone()
  }
  // Alternating pleats of dark coated fabric around the articulated
  // gangway. A ring belongs to both body frames, weighted by its depth
  // between the metal flanges. The floor stays flat inside.
  let pleatPaint
  function bellows(){
   if(!pleatPaint){
    pleatPaint=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide}))
    k.inMotion?.(pleatPaint)
   }
   const xyz=[],rgb=[],ix=[],weight=[],rings=26
   for(let j=0;j<=rings;j++){
    const edge=j===0||j===rings,ridge=j%2,d=edge?0:ridge?.022:.079
    const w=1.291-d,top=3.18-d,bottom=.152+d
    const ring=[
     [w,bottom+.07],[w,top-.139],[w-.046,top-.049],[w-.131,top],
     [-w+.131,top],[-w+.046,top-.049],[-w,top-.139],[-w,bottom+.07],
     [-w+.078,bottom],[w-.078,bottom]
    ]
    const v=edge?.034:ridge?.246:.061
    for(let h=0;h<ring.length;h++){
     const a=xyz.length/3,b=h===ring.length-1?a+1-ring.length:a+1
     xyz.push(ring[h][0],ring[h][1],0)
     rgb.push(v*.961,v,v*1.082);weight.push(j/rings)
     if(j)ix.push(a-ring.length,b-ring.length,b,a-ring.length,b,a)
    }
   }
   // Inward liner, hinge plate and full-height rubber end gaskets.
   for(let j=0;j<2;j++){
    const a=xyz.length/3
    for(const [x,y] of [[.694,.299],[.694,2.408],[-.694,2.408],[-.694,.299]]){
     xyz.push(x,y,0);rgb.push(.043,.046,.052);weight.push(j)
    }
    if(j)for(let n=0;n<4;n++){
     const u=a+n,v=a+(n+1)%4
     ix.push(u-4,v,u,v,u-4,v-4)
    }
    const r=j?rings*10:0
    for(const [start,end,p,q] of [[0,2,0,1],[2,5,1,2],[5,7,2,3],[7,10,3,0]]){
     for(let h=start;h<end;h++)ix.push(a+p,r+h,r+(h+1)%10)
     ix.push(a+p,r+end%10,a+q)
    }
   }
   const g=new T.BufferGeometry()
   const p=new T.Float32BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
   g.setAttribute('position',p);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(ix)
   g.boundingSphere=new T.Sphere(new T.Vector3(0,1.62,4.45),2.39)
   geometries.add(g)
   const mesh=new T.Mesh(g,pleatPaint)
   mesh.receiveShadow=true
   mesh.align=(matrix,f)=>{
    const m=matrix.elements
    if(mesh.last===f&&matrix.equals(mesh.frame))return
    mesh.last=f;(mesh.frame??=new T.Matrix4()).copy(matrix)
    for(let i=0;i<p.count;i++){
     const w=weight[i],u=1-w,x=xyz[i*3],y=xyz[i*3+1]
     const a=m[0]*x+m[4]*y-m[8]*1.017+m[12],b=m[1]*x+m[5]*y-m[9]*1.017+m[13]
     const c=m[2]*x+m[6]*y-m[10]*1.017+m[14]
     p.setXYZ(i,u*x+w*a,u*(y-.0146*f)+w*b,u*(3.881-.005*f*y)+w*c)
    }
    p.needsUpdate=true;g.computeVertexNormals()
   }
   return mesh
  }
  function contact(long){
   const len=long?19.62:13.48
   const t=own(k.tex(96,256,c=>{
    for(let i=0;i<21;i++){
     c.fillStyle='rgba(6,9,14,.056)'
     c.fillRect(i*1.01,i*18.33/len,96-i*2.02,256-i*36.66/len)
    }
    // UVs of the -90° contact plane put the front axle above centre.
    for(const z of long?[-6.695,-.345,5.785]:[-3.63,2.72])for(const x of [-1.106,1.106]){
     c.save();c.translate(48+x*96/3.61,128+z*256/len);c.scale(15,134.8/len)
     const fall=c.createRadialGradient(0,0,.09,0,0,1)
     fall.addColorStop(0,'rgba(2,4,8,.94)');fall.addColorStop(1,'rgba(2,4,8,0)')
     c.fillStyle=fall;c.fillRect(-1,-1,2,2);c.restore()
    }
   }))
   return own(new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  }
  function make(long=false){
   if(!low){low=shape('Crosstown',()=>body(false));brakeLights()}
   const root=new T.Group(),far=long?moduleOf(low):low.clone()
   const g=new T.PlaneGeometry(3.61,long?19.62:13.48,4,long?18:12)
   geometries.add(g)
   const shadow=new T.Mesh(g,long?(artShade??=contact(true)):(shade??=contact(false)))
   shadow.rotation.x=-Math.PI*.5;shadow.position.y=-.112;shadow.renderOrder=-1
   root.name=long?'Bus · articulated':'Bus · bus';root.matrixAutoUpdate=false
   const labels=new T.Mesh(markings(long?1:0),null),brakes=lights.clone()
   root.add(far,shadow,labels)
   const o={root,far,shadow,labels,lights:brakes,indicator:(long?flashHead:flash).clone()}
   root.add(o.indicator)
   if(long){
    shadow.position.z=3.065
    const trailer=o.trailer=new T.Group()
    trailer.name='Bus · trailer';trailer.matrixAutoUpdate=false
    o.tailFar=moduleOf(low,true)
    o.tailLabels=new T.Mesh(markings(2),null)
    o.folds=bellows()
    o.repeater=flashTail.clone()
    trailer.add(o.tailFar,o.tailLabels,brakes,o.repeater)
    root.add(trailer,o.folds)
   }else root.add(brakes)
   scene.add(root)
   return o
  }
  function upgrade(o){
   details()
   const near=o.near=o.trailer?moduleOf(high):high.clone()
   o.root.add(near);o.wheels=[];o.doors=[]
   if(o.trailer)o.trailer.add(o.tailNear=moduleOf(high,true))
   function mount(s,z,tail){
    const w=wheel.clone();w.position.set(s*1.227,.35,z);w.scale.x=s
    w.rotation.order='YXZ';w.userData={tail}
    o.wheels.push(w);(tail?o.trailer:o.root).add(w)
   }
   for(const s of [-1,1]){
    mount(s,-3.63,false);mount(s,2.72,false)
    const d=door.clone();d.userData={s};o.doors.push(d);near.add(d)
    if(o.trailer){
     mount(s,2.72,true)
     const rearDoor=moduleOf(door,true);rearDoor.userData={s}
     o.doors.push(rearDoor);o.tailNear.add(rearDoor)
    }
   }
   o.occupants=occupants.clone();o.occupants.visible=false
   near.add(o.occupants)
   o.operator=operator.clone()
   o.operator.position.set(-.682,1.785,-4.652)
   near.add(o.operator)
  }
  function draw(q){visible.push(q)}
  function repaint(group,b){
   const style=b.classic?1:b.select?2:0
   if(group.userData.style===style)return
   group.userData.style=style
   const paint=b.select?(selectPaint??=finish(2)):b.classic?(whitePaint??=finish(1)):shellPaint
   for(const mesh of group.children)if(mesh.material===shellPaint||whitePaint&&mesh.material===whitePaint||
    selectPaint&&mesh.material===selectPaint)mesh.material=paint
  }
  function operatorPose(o,b,f,time){
   // Keep the gaze with the operator through the pooled vehicle slots.
   // A glance toward the reader as a rider taps yields to the road as
   // the doors close. Small steering corrections lead the body in a bend.
   const age=time-(b.tapped??-10)
   const tap=age>=0&&age<1.76
   const glance=f*(.655+.178*Math.sin(time*1.92+b.unit)+(tap?.227:0))
   const turn=.029-glance+max(-.29,min(.29,(b.steer||0)*.72))+.038*Math.sin(time*.835+b.unit)
   const dt=max(0,min(1,5.2*(time-(b.gazeAt??(time-1)))))
   b.gazeAt=time
   b.gaze=(b.gaze??turn)*(1-dt)+turn*dt
   o.operator.rotation.set(-.032-glance*.083-.014*Math.sin(time*1.514),b.gaze,.018*Math.sin(time*.883),'YXZ')
   if(tap&&!o.approved){
    if(!approved){
     approved=shape('Tap accepted',()=>{
      const {box:B,rod:R}=k
      const sea=0x08a769,white=0xf1ffff
      B(.243,1.463,-4.751,.107,.06,.002,sea)
      R(.22,1.466,-4.749,.235,1.449,-4.749,.004,white,6)
      R(.235,1.449,-4.749,.268,1.479,-4.749,.004,white,6)
      B(.315,1.406,-4.922,.002,.053,.125,sea)
      R(.318,1.41,-4.893,.318,1.393,-4.915,.004,white,6)
      R(.318,1.393,-4.915,.318,1.422,-4.951,.004,white,6)
     })
     const glow=own(new T.MeshBasicMaterial({vertexColors:true}))
     k.inMotion?.(glow)
     for(const part of approved.children)part.material=glow
    }
    o.near.add(o.approved=approved.clone())
   }
   if(o.approved)o.approved.visible=tap
  }
  function indicator(q,time){
   const b=q.bus,hazard=q.reaction?.hazard
   let side=q.signal||0
   if(b.berth)side=b.release?(b.release-time<1.7?-1:0):b.berth.d>0?1:-1
   else if(!side&&b.bay&&b.next&&!q.changing){
     const ahead=b.next[1]*.1+b.offset-q.s-b.bay.span
     if(ahead>=0&&ahead<32.2+q.len*.5+(b.unit%13)*.24)side=1
   }
   if(!side&&!hazard)return 0
   const rate=1.29+.018*((b.unit||0)%15)
   const t=hazard?(time-q.reaction.start)*rate:time*rate+(b.unit||0)*.429
   return t-Math.floor(t)<.51?(hazard?2:side):0
  }
  function commit(time=0){
   let small=0,large=0
   runningLights.value=min(1,max((k.weather?.rain??k.atmosphere?.rain??0)*1.8,
     (k.daylight?.night??0)*1.6,(1-(k.daylight?.day??1))*1.82))
   for(const q of visible){
    const b=q.bus,cache=b.long?artPool:pool,i=b.long?large++:small++
    const o=cache[i]??(cache[i]=make(b.long))
    o.root.visible=true
    const road=window.parts?.carBed?.(k,b.head||q)
    const rear=b.long&&window.parts?.carBed?.(k,b.rear)
    o.root.matrix.copy(road?.matrix||q.matrix);o.root.matrixWorldNeedsUpdate=true
    if(b.long&&!road){
     o.root.matrix.elements[12]=b.head.x;o.root.matrix.elements[14]=b.head.z
    }
    if(road&&(o.x!==q.x||o.z!==q.z||o.dx!==q.dx||o.dz!==q.dz)){
     const p=o.shadow.geometry.attributes.position,m=road.matrix.elements
     for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=-p.getY(j)+o.shadow.position.z
      const X=m[12]+m[0]*x+m[8]*z,Z=m[14]+m[2]*x+m[10]*z
      p.setZ(j,(k.height(X,Z)-.132-m[13]-m[1]*x-m[9]*z)/m[5]+.112)
     }
     p.needsUpdate=true;o.x=q.x;o.z=q.z;o.dx=q.dx;o.dz=q.dz
    }
    q.near=(q.x-eye.x)**2+(q.z-eye.z)**2<(k.eco?36:q.near?70:62)**2
    o.far.visible=!q.near
    if(o.far.visible)repaint(o.far,b)
    // Share the same atlas, decals and animated stop lamps across both
    // tiers. The route must still be visible a block before boarding.
    o.labels.material=sign(b,q.near)
    o.lights.visible=!!q.brake
    const f=q.near?b.open*b.open*(3-2*b.open):0
    // Follow the same manoeuvre as the driver, including the pull-in
    // and the departure signal during the final part of a stop.
    const turn=indicator(q,time),hazard=turn===2,side=hazard?1:turn,lit=turn!==0
    o.indicator.visible=lit
    if(o.repeater)o.repeater.visible=lit
    if(lit){
     o.indicator.scale.x=side
     o.indicator.position.y=-.034*f;o.indicator.rotation.x=-.005*f
     if(o.repeater)o.repeater.scale.x=side
    }
    // Reuse the amber lenses and their shared material. Create the
    // opposite bank only on the first flash after an actual impact.
    // Pool slots may be reassigned to another bus on the next frame.
    if(lit&&hazard){
     if(!o.hazard){
      o.hazard=o.indicator.clone();o.hazard.scale.x=-1;o.root.add(o.hazard)
      if(o.repeater){
       o.tailHazard=o.repeater.clone();o.tailHazard.scale.x=-1;o.trailer.add(o.tailHazard)
      }
     }
     o.hazard.visible=true
     o.hazard.position.y=o.indicator.position.y;o.hazard.rotation.x=o.indicator.rotation.x
     if(o.tailHazard)o.tailHazard.visible=true
    }else if(o.hazard){
     o.hazard.visible=false
     if(o.tailHazard)o.tailHazard.visible=false
    }
    o.labels.position.y=-.034*f;o.labels.rotation.x=-.005*f
    if(b.long){
     if(rear)o.trailer.matrix.copy(o.root.matrix).invert().multiply(rear.matrix)
     else o.trailer.matrix.makeTranslation(0,0,6.13)
     o.trailer.matrixWorldNeedsUpdate=true
     o.folds.align(o.trailer.matrix,f)
     o.tailLabels.material=o.labels.material
     o.tailFar.visible=!q.near
     if(!q.near)repaint(o.tailFar,b)
    }else{
     o.lights.position.y=-.034*f;o.lights.rotation.x=-.005*f
    }
    if(q.near){
     if(!o.near)upgrade(o)
     repaint(o.near,b)
     operatorPose(o,b,f,time)
     o.near.visible=true
     if(o.trailer){repaint(o.tailNear,b);o.tailNear.visible=true}
     const range=(k.eco?19:31)+(o.occupants.visible?3:0)
     o.occupants.visible=(q.x-eye.x)**2+(q.z-eye.z)**2+((eye.y??1.7)-o.root.matrix.elements[13]-1.4)**2<range*range
     if(o.occupants.visible)for(const rider of o.occupants.children)rider.material=riders[(b.unit+b.id*3)%5]
     fittings(o,b,k.rider===q||(q.x-eye.x)**2+(q.z-eye.z)**2<(o.cabin?.visible?14:11)**2)
     // Lower the front doorway on the air suspension. Tire contact and
     // the shadow follow the road, never the moving passenger floor.
     o.near.position.y=-.034*f;o.near.rotation.x=-.005*f
     for(const d of o.doors){
      const {s}=d.userData
      // Plug doors clear the rubber jamb before translating along the body.
      d.position.set(1.337+.112*min(1,5*f),0,s*(.315+.525*max(0,1.25*f-.25)))
     }
     for(const w of o.wheels){
      w.visible=true;w.rotation.x=-q.spin
      const turn=b.steer||0
      w.rotation.y=w.position.z<0?-turn/(1-w.position.x*turn/6.35):0
      const i=(w.position.z>0?2:0)+(w.position.x>0?1:0)
      w.position.y=.35+((w.userData.tail?rear:road)?.load[i]||0)
     }
    }else if(o.near){
     o.near.visible=false
     if(o.tailNear)o.tailNear.visible=false
     for(const w of o.wheels)w.visible=false
    }
   }
   for(let i=small;i<pool.length;i++)pool[i].root.visible=false
   for(let i=large;i<artPool.length;i++)artPool[i].root.visible=false
   visible.length=0
  }
  // Follow the same resident centreline chain and lane changes that
  // the driver will use. A stop is measured at the head, even on a
  // 60-foot bus. Never repeat the current call during the door dwell.
  function nextCall(q){
   const b=q.bus
   let r=q.r,d=-q.s-(b.long?3.065:0),gap=0
   for(let i=0;r&&i<32&&d<1800;i++){
    const row=lane(r),serves=row?.paths.includes(b.id)
    if(serves){
     gap=0
     for(const call of row.calls){
      if(call[0]!==b.id||call[2]===b.seen?.[2])continue
      const bay=bays.get(r.id)?.get(call[1])
      const at=call[1]*.1+(bay?.hash===row.hash?bay.shift:0)
      const distance=d+at
      if(distance>=-.1)return {call,name:names[call[2]],distance,road:r}
     }
    }else if((gap+=r.length)>222)return null
    const j=r.busLink
    if(j&&!b.long&&(r!==q.r||q.s<=j.start+.12)&&(j.side<0||serves)){
     d-=j.offset
     r=j.to
    }
    d+=r.length-(r.entry||0)
    if(!r.target){
     if(!r.next||r.terminal)return null
     // Transverse portals can be outside the active district. The
     // downstream curb is known even before its avenue streams in.
     if(r.crossPark){
      const call=table.get(r.next)?.calls.find(c=>c[0]===b.id)
      if(call)return {edge:true,call,name:names[call[2]],distance:d+call[1]*.1}
     }
     // The last stop can be several blocks before the end of the
     // carriageway. Decide from the complete route when its final
     // blocks are outside the current streaming radius.
     if(b.seen){
      const key=((b.fromStop??b.callRoad?.id??q.r.id)*256+b.id)*4096+b.seen[2]
      if((termini.get(key)||0)&(b.long?2:1))return null
      const origin=((b.fromStop??b.callRoad?.id??q.r.id)*256+b.id)*65536+b.seen[1]
      const hint=(b.long&&connections.get(origin*2+1))||connections.get(origin*2)
      if(hint){
       const call=table.get(hint[1])?.calls.find(c=>c[0]===b.id&&c[1]===hint[2])
       const distance=hint[3]*.1-(b.sinceStop||0)
       if(call&&distance>0)return {edge:true,call,name:names[call[2]],distance}
      }
     }
     return {edge:true,distance:d}
    }
    r=r.target
   }
   return null
  }
  // Eye pose in the front vestibule. Recompute directly from the current
  // driver, even if it was culled in the previous image.
  function camera(q){
   const b=q.bus,view=seats[b.seat||0]
   const rear=b.long&&view.rear,a=rear?b.rear:b.head||q
   const road=window.parts?.carBed?.(k,a)
   const f=rear?0:b.open*b.open*(3-2*b.open)
   const c=Math.cos(-.005*f),s=Math.sin(-.005*f)
   const u=view.x,h=view.y*c-view.z*s-.034*f,v=view.z*c+view.y*s
   const info={route:b.route,destination:b.destination,stop:b.stop}
   if(road){
    const m=road.matrix.elements
    const X=Math.sin(view.yaw),Z=-Math.cos(view.yaw)
    const dx=m[0]*X+(m[8]*c-m[4]*s)*Z,dy=m[1]*X+(m[9]*c-m[5]*s)*Z,dz=m[2]*X+(m[10]*c-m[6]*s)*Z
    return {x:m[12]+m[0]*u+m[4]*h+m[8]*v,y:m[13]+m[1]*u+m[5]*h+m[9]*v,z:m[14]+m[2]*u+m[6]*h+m[10]*v,
     yaw:Math.atan2(dx,-dz),pitch:Math.asin(max(-1,min(1,dy))),...info}
   }
   const ground=t=>k.height?k.height(a.x+t*a.dx,a.z+t*a.dz):0
   const pitch=max(-.18,min(.18,(ground(1.7)-ground(-1.7))/3.4))
   const d=-v*Math.cos(pitch)-h*Math.sin(pitch)
   return {x:a.x+d*a.dx-u*a.dz,y:ground(0)+h*Math.cos(pitch)-v*Math.sin(pitch),z:a.z+d*a.dz+u*a.dx,
    yaw:Math.atan2(a.dx,-a.dz)+view.yaw,pitch,...info}
  }
  function destroy(){
   destroyed=true
   stopWorker?.('cancelled');pages=null
   for(const o of pool)o.root.removeFromParent()
   for(const o of artPool)o.root.removeFromParent()
   for(const g of geometries)g.dispose()
   for(const a of assets)a.dispose()
   pool.length=artPool.length=templates.length=visible.length=0
   modules.clear();exits.clear()
   panels.clear();table.clear();geometries.clear();assets.clear()
  }
  if(workerSide)return packTemplates()
  const templatesReady=prebuild()
  return {ready,templatesReady,generation,available:()=>table.size>0,setBays,assign,depart,dispatch,get pending(){return requested?.[9]},
   track,pullIn,articulate,limit,passengers,draw,commit,camera,nextCall,destroy,indicator}
 }
 // The driver and passenger share a simulation clock. Riding a bus keeps
 // its actual steering, queueing, door, signal and crosswalk behaviour.
 window.CityBusRide=function CityBusRide(k){
  const {abs,min,max,atan2}=Math
  const places={
   'BROADWAY/PRINCE ST':'Prince Street · SoHo','BROADWAY/SPRING ST':'Spring Street',
   'BROADWAY/GRAND ST':'Grand Street','BROADWAY/WEST HOUSTON ST':'West Houston Street',
   'BROADWAY/WALKER ST':'Walker Street · TriBeCa',
   'E 79 ST TRANSVERSE/CENTRAL PARK':'Central Park · Belvedere',
   '86 ST TRANSVERSE /CENTRAL PARK':'Central Park · Reservoir',
   'W 42 ST/AV OF THE AMERICAS':'Bryant Park','W 42 ST/8 AV':'Port Authority',
   'W 57 ST/5 AV':'Bergdorf Goodman','E 57 ST/5 AV':'Tiffany & Co.',
   'E 57 ST/SUTTON PL':'Sutton Place','W 57 ST/7 AV':'Carnegie Hall',
   'W 34 ST/BROADWAY':'Herald Square','W 34 ST/11 AV':'Javits Center',
   'W 49 ST/AVENUE OF THE AMERICAS':'Radio City',
   'W 23 ST/7 AV':'Hotel Chelsea','E 23 ST/BROADWAY':'Flatiron',
   'CHRISTOPHER ST/WAVERLY PL':'Stonewall','CHRISTOPHER ST/7 AV SOUTH':'Christopher Park',
   'E 9 ST/AVENUE A':'Tompkins Square Park','E 9 ST/2 AV':'St Mark’s Church',
   'E 9 ST/4 AV':'Astor Place','W 8 ST/5 AV':'Washington Mews',
   'AVENUE A/EAST HOUSTON ST':'Houston · Katz’s','CENTRE ST/CHAMBERS ST':'Municipal Building',
   'CENTRAL PARK WEST/COLUMBUS CIRCLE':'Columbus Circle',
   'CENTRAL PARK WEST/W 72 ST':'Dakota · Strawberry Fields','W 72 ST/CENTRAL PARK WEST':'The Dakota',
   'CENTRAL PARK WEST/W 74 ST':'San Remo','CENTRAL PARK WEST/W 77 ST':'New York Historical',
   'CENTRAL PARK WEST/W 79 ST':'Natural History','CENTRAL PARK WEST/W 81 ST':'Hayden Planetarium',
   'W 81 ST/CENTRAL PARK WEST':'Hayden Planetarium','CENTRAL PARK WEST/W 90 ST':'El Dorado',
   '5 AV/W 59 ST':'Grand Army Plaza','5 AV/E 63 ST':'Central Park Zoo',
   '5 AV/E 66 ST':'Delacorte Clock','5 AV/E 69 ST':'Frick Collection',
   '5 AV/E 104 ST':'Museum of the City','5 AV/E 106 ST':'Conservatory Garden',
   'W 125 ST/FREDERICK DOUGLASS BLVD':'Apollo Theater','W 125 ST/BROADWAY':'Broadway Viaduct',
   'W 125 ST/ADAM C POWELL BLVD':'Hotel Theresa','W 125 ST/MALCOLM X  BLVD':'Lenox Avenue',
   'AMSTERDAM AV/W 112 ST':'St John the Divine','AMSTERDAM AV/W 114 ST':'Morningside Park',
   'AMSTERDAM AV/W 116 ST':'Columbia University','AMSTERDAM AV/W 118 ST':'Columbia University',
   'W 42 ST/7 AV':'Times Square','W 42 ST/BROADWAY':'Broadway',
   'W 42 ST/6 AV':'Bryant Park','W 42 ST/5 AV':'Public Library',
   'E 42 ST/MADISON AV':'Madison Avenue','E 42 ST/PARK AV':'Grand Central',
   'E 42 ST/1 AV':'United Nations','E 42 ST/2 AV':'Turtle Bay','5 AV/W 58 ST':'Grand Army Plaza',
   '5 AV/W 53 ST':'MoMA','5 AV/W 50 ST':'St Patrick’s',
   '5 AV/W 49 ST':'Rockefeller Center','5 AV/W 47 ST':'Diamond District',
   '5 AV/W 42 ST':'Public Library','5 AV/W 41 ST':'Public Library',
   '5 AV/W 33 ST':'Empire State','5 AV/W 26 ST':'Madison Square Park',
   'E 34 ST/5 AV':'Empire State','E 34 ST/PARK AV':'Park Avenue',
   'W 14 ST/8 AV':'Eighth Avenue','E 14 ST/UNIVERSITY PL':'Union Square',
   'E 14 ST/IRVING PL':'Irving Place','W 34 ST/7 AV':'Penn Station',
   'W 34 ST/8 AV':'Penn Station','W 34 ST/HUDSON BLVD E':'Hudson Yards',
   'W 23 ST/11 AV':'Chelsea Piers','W 23 ST/10 AV':'High Line',
   'W 14 ST/WASHINGTON ST':'High Line · Little Island','W 14 ST/9 AV':'Chelsea Market',
   'W 49 ST/5 AV':'Rockefeller Center','W 49 ST/7 AV':'Times Square',
   'E 79 ST/5 AV':'The Met · Central Park','W 86 ST/CENTRAL PK WEST':'Central Park West',
   '5 AV/E 80 ST':'The Met · East 80th Street','5 AV/E 79 ST':'Central Park · East 79th Street',
   'E 125 ST/PARK AV':'Harlem–125th Station','W 125 ST/MALCOLM X BLVD':'Lenox Avenue',
   'MANHATTAN AV/CATHEDRAL PKWY':'Cathedral Parkway','FORT WASHINGTON AV/W 181 ST':'181st Street'
  }
  function readable(raw){
   return places[raw]||raw.toLowerCase().replace(/\b[a-z]/g,a=>a.toUpperCase())
     .replace(/(\d)(Th|Nd|Rd|St)\b/g,(_,n,s)=>n+s.toLowerCase()).replaceAll('/',' / ')
  }
  const service=q=>q.bus.route.replace('+',' SBS')
  let ride,offer
  const floor=(x,z)=>window.CityTransverse&&k.height&&z> -7400&&z< -6700&&x< -570&&x> -1480?
     window.CityTransverse.ground(k.height,x,z):k.height(x,z)
  function sidewalk(x,z){
   const w=k.world
   if(!openCurb(k,x,z,true))return false
   const [u,v]=w.collide(x,z,.32)
   return abs(u-x)+abs(v-z)<.002&&abs(w.height(x,z)-floor(x,z))<.25
  }
  function landing(q){
   const a=q.bus.head||q
   // Try the sidewalk alongside the exit and front door first. Keep a
   // margin against curb poles, shelters, docks, parked cars and queues.
   for(const side of [2.86,3.46,2.32,4.21,5.13,6.18,7.43,8.75,10.2,11.8,13.4]){
    for(const along of [-.54,5.01,.39,-1.64,3.91,6.16,-2.83,2.5,-4.25,7.2,-5.61]){
     const x=a.x+q.dx*along-q.dz*side,z=a.z+q.dz*along+q.dx*side
     if(!sidewalk(x,z))continue
     // A small step back from the asphalt makes it possible to head
     // either way along the sidewalk without catching a wheel or bollard.
     if(!paved(pavement(k,x+.28*q.dz,z-.28*q.dx),x,z))continue
     return {exit:true,x,z,y:k.world.height(x,z)+1.655,yaw:atan2(q.dx,-q.dz)+.22,pitch:.024}
    }
   }
  }
  function near(x,y,z){
   const t=k.world?.motion?.v
   offer=null
   if(ride||k.flying||!t?.buses?.nextCall)return null
   let hint
   for(const q of t.drivers){
    const b=q.bus
    if(!b||b.express||abs(q.x-x)>20||abs(q.z-z)>20||!b.stop&&!b.next)continue
    // A requested departure may share a berth with other services.
    // Walking away clears the request and restores ordinary boarding.
    if(t.buses.pending&&b.route!==t.buses.pending)continue
    const a=b.head||q,u=x-a.x,v=z-a.z
    const along=u*q.dx+v*q.dz-5,side=v*q.dx-u*q.dz
    if(side<1.24||side>6.71||along< -4.4||along>11||abs(y-floor(x,z)-1.655)>.44)continue
    if(!b.stop&&b.next[1]*.1+b.offset-q.s>12.5)continue
    const next=t.buses.nextCall(q)
    if(!next||next.edge&&!b.stop)continue
    const label=service(q)+' · '+readable(b.destination)
    if(b.stop&&b.open>.84&&q.speed<.05&&abs(along)<4.4&&t.clock<b.release-.85){
     if(!next.call||!sidewalk(x,z))continue
     offer={q,x,y,z,seen:b.seen}
     return {enabled:true,label:'Board '+label}
    }
    if(!b.release||t.clock<b.release-1.5)hint={enabled:false,label}
   }
   if(!hint&&t.buses.pending)return {enabled:false,label:'Waiting for '+t.buses.pending.replace('+',' SBS')}
   return hint||null
  }
  function board(){
   if(!offer||ride||k.flying)return false
   const {q,x,y,z,seen}=offer,t=k.world.motion.v,b=q.bus
   if(!t.drivers.has(q)||!b.stop||b.open<.82||seen!==b.seen||t.clock>b.release-.8)return false
   const next=t.buses.nextCall(q)
   if(!next?.call)return false
   ride={q,origin:seen,seen,next:next.call,total:max(1,next.distance),requested:false,
      last:{exit:true,x,y,z,yaw:atan2(q.dx,-q.dz),pitch:0}}
   k.rider=q;b.tapped=t.clock
   offer=null
   return true
  }
  function changeSeat(){
   if(!ride)return false
   const b=ride.q.bus
   b.seat=((b.seat||0)+1)%seats.length
   return true
  }
  function request(){
   if(ride)ride.q.bus.requested=ride.requested=true
   return !!ride
  }
  function cancel(){
   if(ride){ride.q.bus.requested=false;ride.q.bus.seat=0}
   if(ride&&k.rider===ride.q)k.rider=null
   offer=ride=null
  }
  function step(){
   if(!ride)return null
   const {q}=ride,t=k.world.motion.v,b=q.bus
   if(!t.drivers.has(q)){
    const exit=landing(q)||ride.last
    cancel()
    return exit
   }
   const next=t.buses.nextCall(q),pose=t.buses.camera(q),route=service(q)+' · '
   if(b.seen!==ride.seen){
    ride.seen=b.seen;ride.here=null
   }
   if(next?.call&&next.call!==ride.next){
    ride.next=next.call;ride.total=max(1,next.distance)
   }
   if(b.stop&&b.seen!==ride.origin){
    const left=b.release-t.clock
    if(!ride.here&&b.open>.75&&(!ride.checked||t.clock>=ride.checked+.26)){
     ride.checked=t.clock;ride.here=landing(q)
     if(ride.here)ride.last=ride.here
    }
    if(ride.here&&b.open>.84&&(ride.requested||!next&&left<1.77)){
     const exit=ride.here
     cancel()
     return exit
    }
    pose.label=route+(!next?'Last stop · ':'Exit · ')+readable(b.stop)
    pose.progress=1
   }else{
    const name=next?.name?readable(next.name):'next stop'
    pose.label=route+(ride.requested?'Requested · ':'Request · ')+name
    pose.progress=next?.call?max(0,min(1,1-next.distance/ride.total)):0
   }
   return pose
  }
  return {near,board,request,cancel,step,changeSeat,
   get offeredVehicle(){return offer?.q},
   get riding(){return !!ride},get seat(){return ride?seats[ride.q.bus.seat||0].name:null}}
 }
 window.CityBuses.pullIn=pullIn
 window.CityBuses.headsign=headsign
 window.CityBuses.museumStops=museumStops
 window.CityBuses.longService=longService
 if(workerSide)self.onmessage=({data})=>{
   importScripts('../three.js','../kit.js')
   const k=makeKit(THREE,new THREE.Scene(),[])
   k.eco=data.eco;k.busData=[[],[],[],[]];k.routeZipper=false
   const [pages,buffers]=window.CityBuses(k)
   self.postMessage(pages,buffers)
 }
})()
