// The game has its own directed street model. Solve once per destination in
// a worker, then reuse the reverse distances if the driver misses a turn.
// This is in-game guidance only. No live road, lane or restriction data.
;(()=>{
'use strict'
const {abs,max,min,sqrt,hypot,atan2,sin,cos,PI}=Math
const clamp=(x,l,h)=>min(h,max(l,x))
function network(buffer){
 const a=new Int32Array(buffer)
 if(a[0]!==0x31594443||a[1]<1||a.length!==a[1]*5+2)throw Error('Invalid road data')
 const count=a[1]*2
 const endpoints=new Map(),edge=[],incoming=new Int32Array(count).fill(-1)
 const head=new Int32Array(count).fill(-1),outHead=new Int32Array(count).fill(-1),outgoing=new Int32Array(count).fill(-1)
 const node=(x,z)=>{
   const key=x*1048576+z
   if(!endpoints.has(key))endpoints.set(key,endpoints.size)
   return endpoints.get(key)
 }
 function add(x,z,X,Z,flags){
   const from=node(x,z),to=node(X,Z),e=edge.length
   const dx=(X-x)*.1,dz=(Z-z)*.1,d=hypot(dx,dz)
   if(d<.05)return
   const w=((flags>>12)&255)*.1
   edge.push({x:x*.1,z:z*.1,X:X*.1,Z:Z*.1,dx:dx/d,dz:dz/d,d,w,id:flags&4095,from,to,
     scale:1+.11*max(0,4.28-w)+.029*max(0,6.5-w)})
   incoming[e]=head[to];head[to]=e
   outgoing[e]=outHead[from];outHead[from]=e
 }
 for(let i=2;i<a.length;i+=5){
   add(a[i],a[i+1],a[i+2],a[i+3],a[i+4])
   if(a[i+4]&1048576)add(a[i+2],a[i+3],a[i],a[i+1],a[i+4])
 }
 const n=edge.length,link=new Int32Array(n),cost=new Float64Array(n),end=new Float64Array(n)
 const heap=new Int32Array(n),pos=new Int32Array(n)
 let size=0,targetX,targetZ,targetRange
 function push(e,value,next,finish){
   if(value>=cost[e])return
   cost[e]=value;link[e]=next;end[e]=finish
   let i=pos[e]
   if(i<0)i=size++
   while(i>0){
     const j=(i-1)>>1,p=heap[j]
     if(cost[p]<=value)break
     pos[p]=i;heap[i]=p;i=j
   }
   heap[i]=e;pos[e]=i
 }
 function pop(){
   const answer=heap[0],e=heap[--size]
   pos[answer]=-1
   if(size===0)return answer
   let i=0
   while(2*i+1<size){
     let j=2*i+1
     if(j+1<size&&cost[heap[j+1]]<cost[heap[j]])j++
     if(cost[heap[j]]>=cost[e])break
     heap[i]=heap[j];pos[heap[i]]=i;i=j
   }
   heap[i]=e;pos[e]=i
   return answer
 }
 function bend(a,b){
   const dot=a.dx*b.dx+a.dz*b.dz
   if(a.from===b.to||dot<-.88)return Infinity
   if(dot>.933)return a.id===b.id?.01:1
   const left=a.dx*b.dz-a.dz*b.dx<0
   return (a.id===b.id?6:18)*(1-dot)+(left?7:0)
 }
 function nearby(x,z,radius,extra=38){
   const q=[]
   let nearest=radius
   for(let j=0;j<n;j++){
     const e=edge[j],a=x-e.x,b=z-e.z
     if(abs(a)>nearest+e.d+extra||abs(b)>nearest+e.d+extra)continue
     const t=clamp(a*e.dx+b*e.dz,0,e.d),h=a-e.dx*t,k=b-e.dz*t
     const gap=sqrt(h*h+k*k)
     if(gap>min(radius,nearest+extra))continue
     q.push({j,t,gap});nearest=min(nearest,gap)
   }
   return q.filter(p=>p.gap<=nearest+extra)
 }
 function destination(x,z,extra){
   if(targetX===x&&targetZ===z&&targetRange===extra)return
   targetX=x;targetZ=z;targetRange=extra
   pos.fill(-1);cost.fill(Infinity);link.fill(-2)
   for(const p of nearby(x,z,720,extra)){
     const e=edge[p.j]
     // Minimise the walk from the final road to the selected building.
     push(p.j,p.t*e.scale+p.gap*6,-1,p.t)
   }
   while(size){
     const i=pop(),b=edge[i]
     for(let j=head[b.from];j!==-1;j=incoming[j]){
       const e=edge[j],value=cost[i]+e.d*e.scale
       if(value<cost[j])push(j,value+bend(e,b),i,e.d)
     }
   }
 }
 function path(x,z,yaw,X,Z,walk=false,extra=38){
   if(![x,z,yaw,X,Z].every(Number.isFinite))return null
   destination(X,Z,extra)
   const dx=sin(yaw),dz=-cos(yaw)
   let best=Infinity,begin=-1,leave=-1,first=0,back=false
   const starts=nearby(x,z,43)
   for(const p of starts){
     const {j,t,gap}=p,e=edge[j]
     if(!Number.isFinite(cost[j]))continue
     const dot=clamp(e.dx*dx+e.dz*dz,-1,1)
     // Pick the street already under the car. An apparently cheaper
     // parallel street or a passing crossing must not steal the route.
     const score=gap*gap*14+gap*20+(1-dot)*100+(dot<-.32?4000:0)
     let next=link[j],fare=cost[j]-t*e.scale
     if(t>end[j]+5.5){
       // Destination behind us on a one-way street. Re-enter the goal
       // edge through a legal chain instead of reversing in place.
       fare=Infinity
       for(let i=outHead[e.to];i!==-1;i=outgoing[i]){
         const v=(e.d-t)*e.scale+bend(e,edge[i])+cost[i]
         if(v<fare){fare=v;next=i}
       }
     }
     if(score+fare<best){begin=j;leave=next;first=t;back=dot<-.32;best=score+fare}
   }
   // The nearest road can be an isolated park drive or a restricted
   // forecourt. A walking finish permits using a connected perimeter
   // street. Never relax the origin or the taxi dispatch calculation.
   if(begin<0)return walk&&extra===38?path(x,z,yaw,X,Z,true,440):null
   const legs=[],changes=[]
   const append=(e,t,u)=>{
     const x=e.x+t*e.dx,z=e.z+t*e.dz,X=e.x+u*e.dx,Z=e.z+u*e.dz
     legs.push([x,z,X,Z,e.id,max(0,u-t)])
   }
   const a=edge[begin]
   if(leave<0||a.d>first+.02)append(a,first,leave<0?max(first,end[begin]):a.d)
   let previous=a,total=legs[0]?.[5]||0
   if(back)changes.push([0,2,a.id])
   for(let j=leave;j!==-1;j=link[j]){
     if(j<0||legs.length>n)throw Error('Broken road link')
     const b=edge[j],angle=atan2(previous.dx*b.dz-previous.dz*b.dx,previous.dx*b.dx+previous.dz*b.dz)
     if(abs(angle)>(b.id!==previous.id?.43:1.03)&&end[j]>.2)changes.push([total,angle<0?-1:1,b.id])
     append(b,0,end[j])
     total+=end[j]
     previous=b
   }
   const goal=legs.at(-1)
   changes.push([total,3,goal[4]])
   return {legs,changes,total,offset:hypot(goal[2]-X,goal[3]-Z)}
 }
 return {path,edge,vertices:endpoints.size}
}
function initialise(route,destination){
  const g={legs:route.legs,changes:route.changes,index:0,turn:0,progress:0,remaining:route.total,total:route.total,
    distance:0,nextTurn:0,nextStreet:'',destination,offset:route.offset,arrived:false,off:0,along:new Float32Array(route.legs.length)}
  for(let n=1;n<g.legs.length;n++)g.along[n]=g.along[n-1]+g.legs[n-1][5]
  return g
}
function track(g,s,names,dt){
  if(!g||g.arrived)return false
  let best=Infinity,leg=g.index,moved=g.progress,gap=Infinity,facing=1
  for(let i=max(0,g.index-2);i<g.legs.length&&g.along[i]<g.progress+88;i++){
    const [x,z,X,Z,id,L]=g.legs[i]
    const u=(X-x)/(L||1),w=(Z-z)/(L||1)
    const t=clamp((s.x-x)*u+(s.z-z)*w,0,L)
    const r=(x+t*u-s.x)**2+(z+t*w-s.z)**2,dot=u*s.fx+w*s.fz
    const score=r+8*(1-dot)
    if(score<best){
      best=score;leg=i;moved=t+g.along[i];gap=r
      facing=dot
    }
  }
  // Keep the initial turn-around prompt while the driver is reading it.
  // Recalculate only for a moving departure, not while turning on the spot.
  const returning=g.changes[0][1]===2&&moved<=3&&facing<.18
  g.off=gap>13.3**2||!returning&&facing<-.53&&s.speed>1.4?g.off+dt:0
  if(g.off>.65)return true
  g.index=leg;g.progress=moved
  g.remaining=max(0,g.total-moved)
  if(g.remaining<10.5&&gap<14*14){
    g.arrived=true;g.distance=g.remaining=0;g.nextStreet=g.destination;g.nextTurn=3
    return false
  }
  const turns=g.changes
  let i=g.turn
  while(i>0&&turns[i-1][0]>moved+4)i--
  while(i<turns.length-1){
     const v=turns[i]
     if(v[1]===2&&returning)break
     if(v[1]!==2&&v[0]>=moved-.55)break
     i++
  }
  const [at,turn,id]=turns[i]
  g.distance=max(0,at-moved)
  if(i!==g.turn||!g.nextStreet){
    g.turn=i;g.nextTurn=turn;g.nextStreet=turn===3?g.destination:turn===2?'Turn around':names(id)
  }
  return false
}
const feet=v=>v>=160.9344?(v/1609.344).toFixed(1)+' mi':max(10,Math.round(v*3.28084/10)*10)+' ft'
if(typeof module==='object'&&module.exports){module.exports={network,initialise,track,feet};return}
if(typeof document==='undefined'){
 let pending
 self.onmessage=async({data})=>{
   const {id,query}=data
   try{
     pending??=fetch('../data/directions.bin').then(r=>{if(!r.ok)throw Error('No road data');return r.arrayBuffer()}).then(network)
     const graph=await pending
     self.postMessage({id,route:graph.path(...query,!!data.walk)})
   }catch(error){pending=null;self.postMessage({id,error:String(error)})}
 }
 return
}
// Only materialise the worker and HUD once the driver asks for directions.
// Searching the 19,000 directed links never blocks input or the renderer.
window.CityDriveGuide=function(k,s,format){
 const $=id=>document.getElementById(id)
 const exitHint=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?'Tap Exit':'V to get out'
 const panel=$('turn-card'),number=$('turn-distance'),street=$('turn-street'),routeName=$('turn-destination'),arrow=$('turn-symbol')
 let worker=null,lastId=0,goal=null,busy=false,pending=0,turn=-1,notice=0
 let planId=0
 const requests=new Map()
 function finish(){
    s.guide=null;goal=null;busy=false;notice=0;turn=-1;pending=0;lastId++
    panel.hidden=true
    if(worker){worker.terminate();worker=null}
    for(const done of requests.values())done(null)
    requests.clear()
 }
 function note(line,dest,icon='straight'){
    panel.hidden=false
    if(number.textContent!==line)number.textContent=line
    street.textContent=''
    routeName.textContent=dest
    arrow.dataset.turn=icon
    turn=-1
 }
 function fault(msg){
   const name=goal?.label||'Directions'
   finish()
   note(msg,name,'none')
   notice=4
 }
 // Negative IDs are read-only route estimates. Dispatch can ask about
 // several upcoming rides without replacing the driver's visible route
 // or allocating a second copy of the street graph.
 function solver(){
    if(worker)return worker
    const w=worker=new Worker('city/directions.js')
    w.onmessage=({data})=>{
      if(w!==worker)return
      if(data.id<0){
        const done=requests.get(data.id)
        requests.delete(data.id)
        done?.(data.route||null)
        return
      }
      if(!goal||data.id!==lastId)return
      busy=false
      if(!data.route){fault(data.error?'Directions unavailable':'No connected road');return}
      s.guide=initialise(data.route,goal.label)
      update(0)
    }
    w.onerror=()=>{if(w===worker)goal?fault('Directions unavailable'):finish()}
    return w
 }
 function plan(query){
    if(!Array.isArray(query)||query.length!==5||!query.every(Number.isFinite))return Promise.resolve(null)
    return new Promise(resolve=>{
      const id=--planId
      requests.set(id,resolve)
      try{solver().postMessage({id,query})}
      catch{requests.delete(id);resolve(null)}
    })
 }
 function request(){
    if(!goal||busy)return
    const {x,z,label}=goal
    // It is easy to be just past an entrance on a one-way avenue. A
    // short walk from this standstill beats a circuit of several blocks.
    const gap=goal.trip&&hypot(s.x-goal.trip.x,s.z-goal.trip.z)
    if(goal.trip&&gap<38&&abs(s.speed)<1.4){
      s.guide=initialise({legs:[[s.x,s.z,s.x,s.z,0,0]],changes:[[0,3,0]],total:0,offset:gap},label)
      panel.hidden=false;update(0);return
    }
    busy=true;pending=0
    note(s.guide?'Rerouting…':'Finding a route…',label)
    s.guide=null
    try{
      solver().postMessage({id:++lastId,query:[s.x,s.z,s.yaw,x,z],walk:!!goal.trip})
    }catch{fault('Directions unavailable')}
 }
 function start(x,z,label,trip=null){
    if(!s.active||s.parked||!Number.isFinite(x+z))return false
    lastId++;busy=false;notice=0;s.guide=null
    goal={x,z,label:String(label||'Map pin').split(' · ')[0],trip}
    request()
    return true
 }
 const names=id=>format(k.world.plan.streets[id])
 function update(dt){
    if(notice){notice-=dt;if(notice<=0)finish();return}
    if(busy){pending+=dt;if(pending>10)fault('Directions unavailable');return}
    const g=s.guide
    if(!g)return
    if(track(g,s,names,dt)){request();return}
    if(g.arrived){
      if(goal?.trip){
        // A route chosen on the map belongs to the person as well as
        // the car. Keep it available until they park or go past the stop.
        const last=g.legs.at(-1),trip=goal.trip
        if(hypot(s.x-last[2],s.z-last[3])>40){request();return}
        const left=hypot(s.x-trip.x,s.z-trip.z)
        const title=abs(s.speed)>.28?'Park nearby':'At the stop'
        const sub=exitHint+(left>6?'  ·  '+feet(left)+' on foot':'')
        if(number.textContent!==title)number.textContent=title
        if(street.textContent!==g.destination)street.textContent=g.destination
        if(routeName.textContent!==sub)routeName.textContent=sub
        if(arrow.dataset.turn!=='3')arrow.dataset.turn='3'
        return
      }
      note(g.offset>39?'Closest road':'Arrived',g.destination,'done')
      if(g.offset>39)street.textContent=feet(g.offset)+' away'
      notice=6;return
    }
    const mi=feet(g.distance)
    const value=g.nextTurn===2||g.distance<9&&g.nextTurn!==3?'Now':mi
    if(g.turn!==turn){
       turn=g.turn
       street.textContent=g.nextStreet
       arrow.dataset.turn=String(g.nextTurn)
    }
    if(number.textContent!==value)number.textContent=value
    const cue=goal?.trip?.cue
    const subtitle=cue&&g.distance>78?cue:
       g.nextTurn===3?'Destination':feet(g.remaining)+' to '+g.destination
    if(routeName.textContent!==subtitle)routeName.textContent=subtitle
 }
 if($('end-route'))$('end-route').onclick=()=>{if(!k.directory?.endJourney?.())finish();$('end-route').blur()}
 return {start,finish,plan,update,get active(){return !!goal},get goal(){return goal}}
}
})()
