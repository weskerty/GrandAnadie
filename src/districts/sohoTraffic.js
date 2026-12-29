'use strict'
// Join the hand-built SoHo streets to the through lanes on either side.
// CSCL traffic directions, 2024 OTI alignment and MTA stops. Positions
// inside the authored blocks are in the straightened Greene Street frame.
// Distances are metres except where encoded for the city lane format.
;((host)=>{
const x=[-225,-150,-75,0,75,160,238],z=[-315,-154,10,135]
const west=[[-225.19,-314.99],[-223.74,-152.41],[-224.55,6.01],[-224.83,131.35]]
const east=[[238.66,-316.75],[238.24,-156.07],[237.72,9.55],[237.27,138.53]]
const crosby=[1205,1204,1588,1587],thompson=[2770,1672,157,2022]
const records=[],entries=new Map(),layout=new Map()
const pointsAt=new Map(),berths=[]
const {round,PI,hypot,sin,cos}=Math
const node=(i,j)=>j===0?thompson[i]:j===6?crosby[i]:97000+i*10+j
const signature=(a,b)=>(round(a*10)*37+round(b*10))&65535
function road(id,next,axis,key,bar,speed,knots,stream){
 const [X,Z]=knots[0],points=[]
 for(const [u,v] of knots.slice(1))points.push((u-X)*10,(v-Z)*10)
 const flags=(axis==='X'?1:0)+(key?2:0)
 const record=[X,Z,id,next,flags,10*bar,speed*10,points,[],key]
 records.push(record)
 pointsAt.set(id,knots)
 const info={soho:true,midtown:true,clearTime:key?(bar>=13?7.41:6.32):0,
   stream,head:bar>=13?16.8:14.82,signature:signature(X,Z)}
 layout.set(id,info)
 return info
}
function park(id,x,z,heading,kind=0){
 const [X,Z,,,,,,,slots]=records.find(q=>q[2]===id)
 const cfg=layout.get(id),i=slots.length/3
 slots.push((x-X)*10,(z-Z)*10,heading*1e3)
 if(kind)(cfg.loads??=[]).push([i,kind])
}
// Side streets are continuous from Thompson to Crosby. The original
// archive made two automatic turns onto Crosby where its own survey
// stops short. These streets now lead on, retaining the signal key.
for(let i=0;i<4;i++){
 const dir=i%2?1:-1,a=93000+i*10,b=z[i]
 const Z=[-313.7,-152.5,11.1,140.15][i]
 const near=[-314.8,-153.75,9.7,139.6][i]
 const zh=[-314.61,-152.14,7.84,134.56][i]
 const seams=[
   [west[i],[-183,zh],[-161.8,b],[-150,b]],
   [[-150,b],[-75,b]], [[-75,b],[0,b]],[[0,b],[75,b]],[[75,b],[160,b]],
   [[160,b],[175.4,b],[180,b+(Z-b)*.21],[190,b+(Z-b)*.82],[195,Z],[218,near],east[i]]
 ]
 for(let j=0;j<6;j++){
   const k=dir>0?j+1:j,terminal=dir>0?j===5:!j
   const target=terminal?[4832,1819,5447,15435][i]:a+j+dir
   const bar=k===5||k===1?13.6:k===0||k===6?10.8:8.9
   const r=road(a+j,target,'X',node(i,k),bar,i===2?8.81:7.64,dir>0?seams[j]:seams[j].reverse())
   if(i===3&&j===5)r.head=20.5
 }
 entries.set([5975,3786,8167,10140][i],a+(dir>0?0:5))
 for(let side of [-1,1])for(let j of [1,4]){
  const edge=i===3&&side>0||i===0&&side<0?2.40:(i===2?6.7:5.7)-1.26
  const xs=j===4?[91.7,104.7,116.2,129.8,139.36]:[-130.6,-118.4,-105.7,-93.2]
  for(const [k,X] of xs.entries()){
   const seed=37*i+13*k+27*j+side
   if(seed%7<2||i===3&&side>0&&X>125)continue
   park(a+j,X+.91*sin(seed),b+side*(edge+.063*cos(seed*3)),dir*PI/2+.012*sin(seed),seed%12===2&&i!==3?5:0)
  }
 }
}
// Avenues use a short independent end piece beyond each last signal.
// Directed survey links pass through the block seams without wrapping.
function avenue(base,j,X,dir,entry,exit,lead,tail,v=6.63){
 const order=dir>0?[0,1,2,3]:[3,2,1,0]
 if(entry)entries.set(entry,base)
 for(const [k,i] of order.entries()){
   const A=k?[[X,z[order[k-1]]]]:lead
   const fork=base===93200&&i===2
   if(base===93200&&i===3)A[0][1]=-.64
   const path=[...A,[X,fork?-.64:z[i]]]
   const r=road(base+k,base+k+1,'Z',node(i,j),fork?.687:i===2?11.327:10.327,v,path,
       j===5?node(i,j)+1500:undefined)
   if(base===93600)r.busLane=true
 }
 if(tail)road(base+4,exit,'Z',0,0,v,tail)
}
avenue(93100,1,-148.4,-1,3615,447,[[-152.11,200.92],[-150.7,174],[-148.4,144]],
 [[-148.4,-315],[-148.4,-346],[-149.77,-387.74]],7.6)
avenue(93200,1,-151.6,1,448,0,[[-154.54,-387.5],[-151.6,-334]],null,7.5)
// Watts Street branches diagonally from Broome. The surveyed curb
// leaves a single right-turn channel. Decide at Spring and share the
// same approach queue through the stop line. An eased tangent reaches
// the refuge west of the crossing, then tracks Watts to Thompson.
{
 const path=[]
 for(let i=0;i<=14;i++){
  const a=i/14,b=1-a
  path.push([-151.6-3*b*a*a*5-10.6*a*a*a,
    -.64*b*b*b+3*a*b*b*5.626+3*b*a*a*11.05+13.55*a*a*a])
 }
 path.push([-166,15.28],[-172,17.74],[-176,19.52],[-190,24.26],[-206,30.47],[-218,35.23],[-223.90,38.19])
 const w=road(93205,5733,'X',158,12.12,7.6,path)
 w.head=31.4
 layout.get(93203).head=25.91
 layout.get(93202).clearTime=8.15
}
// Keep the turn on the receiving side of the Canal median.
{
 const path=[[-151.6,135],[-151.6,144],[-154.73,185],[-158.28,255.42],[-158.64,257.48],[-159.37,259.44],
  [-160.64,261.21],[-162.24,262.56],[-164.2,263.51],[-166.23,263.89],[-168.39076,263.48962]]
 const r=road(93204,15918,'Z',2598,21.4,7.5,path)
 r.corner=1;r.entry=11.9;r.bend=3;r.head=15
}
avenue(93300,2,-75,1,3963,4585,[[-74.59,-387.11],[-75,-336]],[[-75,135],[-75,145],[-76.64,210.51]])
avenue(93400,3,0,-1,8854,5368,[[-.93,215.36],[0,146]],[[0,-315],[0,-329],[.87,-386.76]])
avenue(93500,4,75,1,3005,10025,[[76.71,-386.33],[75,-334]],[[75,135],[75,145],[74.73,194.54]])
// Three regular southbound lanes and a fourth for the M55. Use the
// same reservation on all four ribbons, including the Houston median.
road(93710,93711,'Z',2414,12.7,9.2,[[157.46,-545.48],[158.10,-491],[158.10,-478.09]],5078)
road(93711,93712,'Z',1848,9.1,9.2,[[158.10,-478.09],[158.10,-459.08]],6771)
road(93712,93700,'Z',0,0,9.2,[[158.10,-459.08],[158.19,-385.28]])
entries.set(-70613,93710)
avenue(93700,5,158.415,1,0,-71687,[[158.19,-385.28],[158.63,-349],[158.63,-328]],
 [[158.415,135],[158.11,145],[157.14,166],[156.08,196.60]],9.35)
avenue(93800,5,161.585,1,3434,6151,[[161.32,-385.28],[161.8,-349],[161.8,-328]],
 [[161.585,135],[161.28,145],[160.31,166],[159.21,196.68]],9.35)
road(93910,93911,'Z',2414,12.7,9.2,[[163.905,-541.8],[164.41,-491],[164.41,-478.09]],5078)
road(93911,93912,'Z',1848,9.1,9.2,[[164.41,-478.09],[164.41,-459.08]],6771)
road(93912,93900,'Z',0,0,9.2,[[164.41,-459.08],[164.46,-385.28]])
for(let i=0;i<3;i++){
 const lead=i?[[164.755,z[i-1]]]:[[164.46,-385.28],[164.97,-349],[164.97,-328]]
 road(93900+i,93901+i,'Z',node(i,5),i===2?11.327:10.327,9.2,[...lead,[164.755,z[i]]],node(i,5)+1500)
}
// The eastern channel peels off onto Grand Street. Reserve the whole
// turn, then follow the same outgoing queue as eastbound Grand Street.
{
 const R=8.06,X=164.755,Z=135-R,path=[[X,10],[X,Z]]
 for(let i=1;i<=11;i++){
  const a=i*PI/22
  path.push([X+R*(1-cos(a)),Z+R*sin(a)])
 }
 const arc=22*R*sin(PI/44)
 const r=road(93903,93035,'Z',node(3,5),10.327-R+arc,9.15,path,node(3,5)+1500)
 r.corner=-1;r.entry=X+R-160;r.bend=1;r.clearTime=8.8
}
// Broadway buses begin in a separate dispatch channel. At the end
// of the painted treatment the driver waits for a genuine moving gap,
// rejoining the shared right lane before the narrowing at Grand.
for(const [id,next,key,bar,stream,path] of [
 [93608,93609,3910,10.4,9032,[[154.69,-705.04],[154.51,-614.85]]],
 [93609,93610,0,0,0,[[154.51,-614.85],[154.43,-545.48]]],
 [93610,93611,2414,12.7,5078,[[154.43,-545.48],[154.99,-478.09]]],
 [93611,93612,1848,9.1,6771,[[154.99,-478.09],[154.99,-459.08]]]
])road(id,next,'Z',key,bar,8.9,path,stream).busLane=true
for(const [id,next,path] of [
 [93612,93600,[[154.99,-459.08],[155.62,-385.28]]],
 [93600,93601,[[155.62,-385.28],[155.86,-349],[155.86,-328],[155.245,-315]]],
 [93601,93602,[[155.245,-315],[155.245,-154]]],
 [93602,93603,[[155.245,-154],[155.245,10]]],
 [93603,93704,[[155.245,10],[155.245,135]]]
]){
 const i=id-93600,key=i===12?0:node(i,5)
 const r=road(id,next,'Z',key,key?i===2?11.327:10.327:0,8.86,path,key?key+1500:0)
 r.busLane=true
}
// Leave the central pair of channels and the loading access by the
// cast-iron frontages clear on both sides of West Broadway.
for(const [i,side,stalls] of [
 [1,1,[-293,-280,-260,-238,-221,-208,-184]],
 [1,-1,[-281,-259,-245,-236,-207,-191,-176]],
 [2,1,[-126,-111,-99,-75,-42,-25,-13]],
 [2,-1,[-128,-115,-96,-73,-57,-28]],
 [3,1,[33,45,63,88,104]],
 [3,-1,[47,65,85,102,114]]
])for(const [n,Z]of stalls.entries()){
 const k=51*i+23*n+side
 park(side<0?93200+i:93104-i,-150+side*(7.441+.085*cos(k)),Z+.4*sin(k),
    (side<0?PI:0)+.017*cos(Z),k%21===1?12:k%11===7?5:0)
}
// Parking stays on the far side of the through channels. Keep enough
// space for a 40-foot bus to leave both curb bays without turning over
// parked cars or cutting across the crossing on the approach.
for(const [i,side,stalls] of [
 [1,1,[-294,-281,-265,-254,-232,-216,-202,-190,-176]],
 [1,-1,[-247,-231,-219,-205,-187,-174]],
 [2,1,[-133,-121,-106,-92,-81,-59,-43,-30,-12]],
 [2,-1,[-91,-74,-61,-44,-31,-14]],
 [3,1,[32,44,59,72,89,100,111]],
 [3,-1,[33,51,72,85,102,115]]
])for(const [k,Z]of stalls.entries()){
 const code=(i*3+side+7*k)%16
 park((side<0?93700:93800)+i,160+side*(7.494+.081*cos(Z)),Z+.6*sin(Z),PI+.012*sin(Z),
    Z===-231||Z===-92||Z===89?13:code===4?12:code===6||code===9?5:code===12?6:0)
}
function archiveArc(id,x,z){
 if(id===5078&&Math.abs(x-160.58)<.1)return [[x,z],[161.27,-491],[161.27,-478.09]]
 if(id===6771&&Math.abs(x-159.49)<.1)return [[161.27,-478.09],[161.27,-459.08]]
 if(id===3434&&Math.abs(x-159.42)<.1)return [[161.27,-459.08],[161.32,-385.28]]
}
function attach(r){
 const a=layout.get(r.id)
 if(!a)return
 r.soho=true;r.midtown=true;r.sohoClear=a.clearTime;r.sohoHead=a.head
 if(a.stream)r.stream=a.stream
 if(a.busLane)r.transit={id:r.id,x:r.x,z:r.z}
 if(r.id===93703||r.id===93704||r.id===93804)r.service=true
 if(a.corner){
  r.corner=a.corner;r.entry=a.entry;r.planned=r.arc=true
  r.bendAt=r.legs[a.bend].start
 }
}
function connect(roads){
 // The narrow approaches have more than six hundred metres of
 // storage and merge at Canal. Meter their upstream demand
 // from *that* junction, even if a player walks north to Houston.
 // Four one-way approaches feed the same eastbound exit along
 // Bleecker. Count the turning demand all the way back to each
 // visible source, including a Crosby entry south of Canal.
 const east=roads.get(13076)?.from.length===2
 for(const [id,factor] of [[93504,1.91],[93204,1.47],[93104,1.27],[93020,1.37],
   [10695,east?4.12:1],[2946,east?4.47:1],[7406,east?4.10:1],[9130,east?3.25:1]]){
  let r=roads.get(id)
  for(let i=0;i<22&&r;i++){
   r.sohoFeed=factor
   if(r.from.length!==1)break
   r=r.from[0]
  }
 }
 const approach=roads.get(93202),watts=roads.get(93205)
 if(approach&&watts){
  approach.branch=watts;approach.branchTurn=1;approach.split=.47
  approach.farEdge=23.4
  watts.from.push(approach)
  if(!approach.curve){
   const d=approach.length
   const turn=watts.legs.map(p=>({...p,start:p.start+d}))
   approach.curve={corner:true,legs:approach.legs.concat(turn),bendAt:d,length:d,stop:approach.stop}
   watts.curve={corner:true,legs:watts.legs,bendAt:0,length:0,stop:approach.stop}
   watts.arc=true
  }
 }
 const lane=roads.get(93603),to=roads.get(93703)
 if(lane&&to){
  lane.busLink=lane.join={to,start:31.1,end:73.3,offset:0,side:-1,bus:true}
  to.junctionSpace=24.8
  lane.seed=false
 }
 const from=roads.get(-71687),main=roads.get(6151)
 if(from&&main&&Math.abs(main.x-159.21)<.1){
  from.busLink={to:main,start:14.4,end:41.7,offset:0,side:-1,bus:true}
 }
}
// Additional Canal receiving channels. Eastbound Mercer turns and
// westbound West Broadway turns keep the outer through ribbon. Shift
// the approaching traffic midway through the preceding block to pass
// the turns. Each inner lane drops back into its carriageway at an
// uninterrupted straight, using a two-lane, gap-checked merge.
const canal=new Map([
 [ 4596,[ 73.58, 316.69,10622, 1]],
 [10622,[154.89, 331.17, 4929, 1]],
 [ 4929,[224.55, 343.89,10893, 1]],
 [10893,[309.07, 359.85, 3307, 1]],
 [ 3307,[374.78, 372.29,    0, 1]],
 [15918,[-156.61,265.17, 1065,-1]],
 [ 1065,[-221.86,255.86, 9754,-1]],
 [ 9754,[-232.50,252.33, 9755,-1]],
 [ 9755,[-289.95,241.70,11125,-1]],
 [11125,[-346.50,229.42,    0,-1]]
])
function feeder(r){
 const side=r.id===1269?1:-1
 const cfg=canal.get(r.next)
 if(!cfg||cfg[3]!==side||Math.abs((r.id===1269?-1.72:-76.4)-r.x)>.06)return
 const end=side===1?[73.58,316.7]:[-156.6,265.15]
 const points=[[r.x,r.z]]
 for(let i=0;i<=8;i++){
  const a=i/8,g=a*a*(3-2*a)*side,s=.15+.61*a
  points.push([r.x+(end[0]-r.x)*s+.56*g,r.z+(end[1]-r.z)*s-3.03*g])
 }
 points.push([cfg[0]+.56*side,cfg[1]-3.03*side])
 r.canal=true;r.next=-r.next
 return points
}
function inside(r){
 const row=canal.get(r.id)
 if(!row||r.closed||Math.abs(row[0]-r.x)+Math.abs(row[1]-r.z)>.07)return null
 const [, ,target,side]=row,x=r.x+.56*side,z=r.z-3.03*side
 return [x,z,-r.id,-target,1+(r.signal?2:0),r.stop*10,r.speed*10,
   [(r.endX-r.x)*10,(r.endZ-r.z)*10],[],r.node]
}
// Boardable M55 stops from MTA Bus Stops, ai5j-txmn. Orient each
// loading position from the respective front door, 5.08m ahead of
// a regular coach centre. The stage datum is exact inside SoHo.
for(const [id,ref,name,m,offset,span] of [
 [93609,400155,'BROADWAY/BLEECKER ST',35.2,.214,15.84],
 [93612,403311,'BROADWAY/WEST HOUSTON ST',29.8,.818,15.85],
 [93601,404916,'BROADWAY/PRINCE ST',31.6,2.535,32.2],
 [93602,400157,'BROADWAY/SPRING ST',25.5,2.535,32.2],
 [93704,405159,'BROADWAY/GRAND ST',42.8,.113,17.3]
])berths.push({id,ref,name,dm:round(m*10),offset,span,hash:layout.get(id).signature})
function schedules(lines,names,table){
 const route=lines.findIndex(q=>q[0]==='M55'&&q[2]==='S')
 if(route<0)return names
 const copy=[...names]
 for(const id of [93608,93609,93610,93611,93612,93600,93601,93602,93603,93703,93704]){
  const hash=layout.get(id).signature,bay=berths.find(p=>p.id===id)
  const calls=[]
  if(bay){
   let n=copy.indexOf(bay.name)
   if(n<0){n=copy.length;copy.push(bay.name)}
   calls.push([route,bay.dm,n])
  }
  table.set(id,{hash,paths:[route],calls})
 }
 return copy
}
function setBays(bays){
 for(const {id,dm,hash,offset,span} of berths)bays.set(id,new Map([[dm,{hash,offset,span,shift:0}]]))
}
// The city terrain has an intentional hole in the historic district.
// This is the same paved corridor as walk.js. A null value stays outside
// the slab and a negative infinity marks a solid block interior.
function surface(X,Z){
 if(X< -162.2||X>172.2||Z< -324||Z>144)return
 let s=-Infinity
 for(let i=1;i<6;i++){
  const d=Math.abs(X-x[i]),avenue=i===1||i===5
  if(d<(avenue?8.9:4.35))return -.145
  if(d<(avenue?11.77:7.27))s=0
 }
 for(let i=0;i<4;i++){
  const d=Math.abs(Z-z[i])
  if(d<(i===2?6.7:5.7))return -.145
  if(d<(i===2?9.57:8.57))s=0
 }
 return s
}
// Keep the cycle marks in metres until the same strip conversion
// used by the city bicycle network. A gap through each junction
// lets riders wait on the near side of the striped crossing.
const cycleMarks=[]
for(const [x,X] of [[-137.8,-82.7],[-67.3,-7.7],[7.7,67.3],[82.7,147.8]]){
 for(const [z,sign] of [[-319.38,-1],[-156.717,1],[139.38,1]]){
   cycleMarks.push([(x+X)/2,z,4,sign*PI*5000,(X-x)*100])
 }
}
for(const [z,Z] of [[-305.72,-164.52],[-143.57,-1.87],[20.86,124.11]]){
 for(const side of [-1,1])cycleMarks.push([-150+side*3.89,(z+Z)/2,5,side<0?PI*10000:0,(Z-z)*100])
}
function stopCells(routes,cells){
 const q=routes.findIndex(a=>a[0]==='M55'&&a[1]==='SOUTH FERRY')
 if(q<0)return cells
 const result={...cells}
 for(const {id,dm,name,ref} of berths){
  if(id!==93601&&id!==93602)continue
  const u=pointsAt.get(id)[0][1]+dm*.1+6.445
  // The terrain hole removes the x=0 cell here. Batch both poles
  // with the surviving Broadway tile, as for its signals.
  const key='1_'+Math.floor(u/160)
  const sign=[15055,Math.round(u*100),15708,name,ref,[q]]
  result[key]=(result[key]||[]).filter(a=>a[4]!==ref).concat([sign])
 }
 return result
}
host.SohoTraffic={records,entries,layout,pointsAt,berths,archiveArc,attach,connect,schedules,setBays,surface,stopCells,feeder,inside,cycleMarks}
if(typeof module!=='undefined')module.exports=host.SohoTraffic
})(typeof window!=='undefined'?window:globalThis)
