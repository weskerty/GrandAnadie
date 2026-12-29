'use strict'
// Read research/traffic.md for the packed lane format and assumptions.
// Each instance shares the same vehicle templates and materials with SoHo.
// All simulation coordinates are global, keeping lanes continuous at tile edges.
;(()=>{
let passengerRows,alarmSerial=0
// OTI leaf-off, CPW from Columbus Circle to W 62nd. These two
// perpendicular rows are the physical separator for the bikeway.
// The paint and vehicles use one pitch, start and count per block.
// Occupancy is illustrative and independent of the moving fleet.
const centuryBays=[
 [1380.33,19,3.048,'0100110100010100110'],
 [1464.04,18,3.048,'110111011111011011']
]
async function loadLanes(){
 const data=await fetch('data/avenue-lanes.bin')
 if(!data.ok)throw Error('avenue-lanes.bin '+data.status)
 const plain=data.body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(plain).json()
}
// Straighten tiny offset changes at surveyed joins. The offline compiler
// only selects chords checked against both edges of the current carriageway.
function chord(r){
 if(!r||r.arc||r.fork||r.legs.length<2)return
 const p=r.legs[0],u=r.endX-p.x,w=r.endZ-p.z,d=Math.hypot(u,w)
 if(d<.01)return
 for(const q of r.vehicles)q.s*=d/r.length
 r.length=d;r.legs=[{x:p.x,z:p.z,start:0,length:d,dx:u/d,dz:w/d}]
}
// The same swept trajectory is sampled in traffic-berths.cjs.
function blendLane(q,a,s,t,travel){
 const dx=a.x+a.dx*s-q.x,dz=a.z+a.dz*s-q.z
 // Quintic easing has zero lateral velocity and acceleration at each end.
 const f=1-t*t*t*(10+t*(-15+6*t)),slope=30*t*t*(1-t)*(1-t)/travel
 q.x+=f*dx;q.z+=f*dz
 const u=q.dx+(a.dx-q.dx)*f-dx*slope,v=q.dz+(a.dz-q.dz)*f-dz*slope
 const d=Math.sqrt(u*u+v*v)
 q.dx=u/d;q.dz=v/d
}
// Some divided junctions have several survey nodes between the
// approach and far curb. A lane waiting on the island can otherwise
// own the near junction indefinitely. Reserve the whole crossing,
// count committed vehicles and hold any new queue at its first bar.
// The first two ids label the two crossing streams. The coordinates
// guard against accidental reuse of ids on a regenerated survey.
const divided=new Map()
function junction(x,z,rx,rz,...ids){
 const q={x,z,rx,rz,xKey:ids[0],zKey:ids[1]}
 for(const id of ids)divided.set(id,q)
}
junction(1141,430,32,24,2204,147,148)          // East Broadway and Pike
junction(1104,383,22,17,3040,1113,2203)        // Division, Pike and Allen
junction(1020,449,13,10,2564,2715)             // Division and Forsyth
junction(-63,-3596,15,5,3726,2964)            // Park Avenue at E 39th
junction(-68,-3674,17,14,1817,1818,3743)      // Park Avenue at E 40th
junction(1543,-732,18,17,2300,5769)           // Houston, Pitt and Avenue C
junction(-1394,-10490,14,14,542,934)          // Lenox Avenue at W 125th
junction(-39,-3198,17,15,1946,4391)           // Park Avenue at E 34th
junction(-225,22,2,18,157,158)                // Thompson and Watts
junction(320,-509,10,14,1141,4130)            // Houston and Mulberry
junction(282,-503,10,14,1140,2653)            // Houston and Lafayette
junction(160,-469,9,14,2414,1848)             // Houston and Broadway
junction(388,-518,9,14,3619,3838)             // Houston and Mott
junction(455,-526,9,14,1116,1117)            // Houston and Elizabeth
junction(533,-537,14,15,3612,4643,5531,3085)  // Bowery, all four corners
junction(294,-614,18,6,1870,1871)             // Bleecker and Lafayette
junction(-2699,-13883,23,8,1971,2899,1744)    // W 168th, Broadway and St Nicholas
junction(-597,1118,16,6,1736,1801)            // Warren and North End Avenue
junction(-230,259,9,12,1907,1176)             // Sixth, Laight and Canal
function groupCrossing(r){
 // The center pieces at Pitt and E 34th have no signal of their own.
 const id=r.id===2372||r.id===15838?2300:r.id===14960||r.id===14784?1946:r.node
 const a=divided.get(id)
 if(!a||Math.abs(r.endX-a.x)>=a.rx||Math.abs(r.endZ-a.z)>=a.rz)return
 if(r.id===13058&&a.xKey===2564)r.axis='Z'
 if(a.xKey===1870)r.signal=true
 r.node=a.xKey;r.box=r.storage=true
 r.stream=r.axis==='X'?a.xKey:r.node===2414?5078:a.zKey
}
// Battery Park City. Eastbound signals use the approach side of
// the cycle path, which is sometimes before the final survey chord.
// [crossing station, stop setback beyond road start, approach time]
const cycleSignals={
 14391:[2688.5,4.89,3.2],171:[2771.8,6.73,3.2],
 14527:[2918.5,4.59,3.2],14726:[3081.9,3.83,3.2],
 13839:[3385.1,3.79,3.2],14849:[3536.4,4.96,3.2],
 14563:[3770.6,4.11,3.2],11155:[4110.2,3.95,3.2],
 // Westbound traffic approaches across the northbound carriageway
 // first. Keep it at the original intersection bar if it would reach
 // the cycle crossing as the X signal changes.
 14400:[2683.1,0,14.9],9399:[2911.8,0,14.4],
 14387:[2683.1,0,7.8],2731:[2766.8,0,7.7],
 3745:[2911.8,0,8.1],7593:[3077.2,0,7.2],
 9477:[4104.9,0,6.4]
}
// Signed fifth coordinate selects the near approach of a paired
// crossing. Single markings apply on both carriageways.
const hudsonCrossings=[
  [-1682.942,-1412.181,-1658.171,-1422.388],
  [-1715.6704,-1486.337,-1685.8884,-1498.203],
  [-1618.577,-1156.293,-1594.212,-1168.22],
  [-1577.8845,-1083.7011,-1552.0343,-1101.3762],
  // Paired zebras. Hold on approach and clear the far side.
  [-1519.139,-1005.8749,-1492.7316,-1023.2056,1],
  [-1509.2395,-990.9427,-1481.6604,-1006.2916,-1],
  [-1397.3748,-790.6747,-1369.7411,-806.1005,1],
  [-1388.0058,-773.8428,-1360.1168,-789.0716,-1],
  [-1319.8582,-649.7537,-1292.96,-664.6566,1],
  [-1311.6371,-634.7943,-1282.861,-650.5983,-1],
  [-1246.9314,-514.6016,-1218.074,-529.3778,1],
  [-1231.4148,-487.114,-1203.2144,-501.595,-1],
  [-1183.5894,-397.6324,-1155.4535,-412.4765,1],
  [-1173.6217,-378.8941,-1144.7443,-393.8303,-1],
  [-1095.1329,-235.1174,-1067.6433,-249.4324],
  [-1072.4651,-185.2492,-1040.6662,-200.0369],
  [-1004.1581,-64.3677,-973.7044,-79.4727],
  [-860.468,225.7172,-828.8747,211.8926],
  [-827.9243,297.3298,-798.349,284.4861,1],
  [-819.1176,316.7139,-789.5739,304.0025,-1],
  [-759.7407,451.322,-730.1885,438.4229],
  [-739.203,498.6757,-709.5739,485.9612,1],
  [-730.4363,517.8598,-701.018,505.4714,-1],
  [-650.1439,702.394,-620.3333,689.9073,1],
  [-639.8956,726.5939,-609.618,713.7719,-1],
  [-595.0773,835.2869,-564.0356,821.5945,1],
  [-585.5002,858.499,-553.4893,845.0529,-1],
  // Chambers Street through Albany Street.
  [-513.583,1044.9276,-469.2003,1043.7921],
  [-490.1641,1104.1452,-447.4529,1097.5638,1],
  [-482.3722,1124.136,-438.8749,1117.5956,-1],
  [-439.5996,1233.6915,-398.0975,1218.6121,1],
  [-429.6083,1258.3667,-388.076,1242.6573,-1],
  [-379.9772,1391.8112,-339.1839,1385.9308,1],
  [-372.2006,1414.0289,-333.561,1410.0524,-1],
  [-273.9503,1669.1206,-230.0577,1665.4811],
  [-219.3319,1814.3104,-182.0005,1793.5582,1],
  [-212.8366,1835.74,-175.9898,1815.1246,-1],
  // Chelsea Piers and the West Side Highway.
  [-2295.1968,-2661.2521,-2263.6649,-2668.8758,1],
  [-2288.1725,-2637.4853,-2257.3937,-2646.7355,-1],
  [-2148.3869,-2234.5191,-2127.0768,-2252.4683],
  [-1932.3208,-1962.7072,-1906.877,-1973.5167],
  [-1856.114,-1797.223,-1832.2688,-1807.9226],
  [-1826.0737,-1729.6982,-1800.8664,-1739.6186],
  // Hudson Yards, ferry terminals and Intrepid through West 54th.
  [-2305.3454,-2722.5488,-2270.501,-2727.1332],
  [-2359.5982,-3522.3472,-2319.6857,-3522.4233],
  [-2363.4675,-3678.938,-2324.2305,-3678.7035,-1],
  [-2358.8442,-3708.4162,-2319.5836,-3710.2377,1],
  [-2341.0466,-3792.4406,-2302.0198,-3791.3084],
  [-2320.9134,-3850.7636,-2287.3829,-3852.7386],
  [-2311.4844,-4010.7503,-2276.686,-4013.5771],
  [-2321.6924,-4168.8497,-2286.4032,-4171.9988],
  [-2331.6358,-4328.1088,-2296.1597,-4330.4215],
  [-2341.8372,-4487.8314,-2306.4231,-4489.45],
  [-2355.7063,-4645.8212,-2316.18,-4648.8128]
]
// Park Avenue Viaduct. These are through lanes connected to the
// survey on both ends. Central's axes are east and south. The deck,
// north tunnel and adjoining sidewalk each have independent grades.
function parkRoute(c,m,h,height){
 const {min,max,cos,sin,abs,atan2,hypot}=Math
 const join=170.83,foot=228.83,mid=50.52
 const south=min(height(...c.toWorld(-4.85,foot)),height(...c.toWorld(4.85,foot)))-.016
 const level=c.Y+6.011,west=(m?.Y??(c.Y-.083))+6.128
 const ramp=(z,a,b,lo,hi)=>a+(b-a)*max(0,min(1,(z-lo)/(hi-lo)))
 function elevation(a,b,x,z){
   const street=height(x,z)-.145
   if(b>=foot)return ramp(b,south,street,foot,foot+4)
   if(b>=join)return ramp(b,level,south,join,foot)
   if(b>=57.33)return level
   if(b>-178.8)return ramp(b,west,c.Y+6.036,42,48)
   const tunnel=h?h.Y+2.575+.0971*max(-30.081,min(30.081,h.toLocal(x,z)[1])):
     ramp(b,19.205,25.064,-239.09,-178.8)
   return ramp(b,tunnel,street,-239.06,-244.8)
 }
 const north=[[2.64,238.34],[2.64,232.83],[2.64,foot],[2.64,join],[2.64,66.1],[2.64,57.33]]
 const back=[[-1.9,57.33],[-1.9,66.1],[-1.9,join],[-1.9,foot],[-2.29,236.2],[-2.64,238.34]]
 for(let j=1;j<=8;j++){
   const a=Math.PI*j/16
   north.push([9.45-6.81*cos(a),57.33-6.81*sin(a)])
   back.unshift([-8.71+6.81*cos(a),57.33-6.81*sin(a)])
 }
 north.push([17,mid],[33,mid],[40.68,mid],[43.42,49.76],[45.1,47.97],[46.09,43.61],[46.44,37],[46.81,25.4],[46.82,16.5],[46.89,-35.26],[46.9,-43.37],[45.15,-64.04],[45.08,-72.9],[44.56,-145.1],[44.42,-154.78],[43.39,-159.36],[39.02,-163.3],[15.69,-171.28],[12.16,-175.25],[11.62,-178.97],[11.53,-185.69],[11.23,-231.74],[11.2,-239.17],[12.47804,-248.79237])
 back.unshift([-10.66622,-248.65337],[-11.89,-239.02],[-11.84,-231.82],[-11.5,-185.27],[-11.47,-178.81],[-11.96,-175.08],[-15.44,-171.07],[-38.88,-162.75],[-43.19,-158.75],[-44.16,-154.16],[-44.08,-145.57],[-43.7,-71.5],[-43.62,-63.42],[-46.75,-42.71],[-46.77,-34.68],[-46.81,17.17],[-46.83,26.06],[-46.59,37.17],[-46.12,44.25],[-44.93,48.69],[-42.58,50.27],[-39.7,mid],[-32.36,mid],[-16.52,mid])
 // Unit tangents at the measured controls. Short easing chords preserve
 // the tight terminal corners but never cut into the opposing lane.
 function sample(path,deck){
   function unit(a,b){
     const x=b[0]-a[0],z=b[1]-a[1],d=hypot(x,z)
     return [x/d,z/d,d]
   }
   const tangents=path.map((p,i)=>{
     const a=unit(path[max(0,i-1)],path[max(1,i)])
     const b=unit(path[min(path.length-2,i)],path[min(path.length-1,i+1)])
     return unit([0,0],[a[0]+b[0],a[1]+b[1]])
   })
   const legs=[]
   let length=0,last
   for(let i=0;i+1<path.length;i++){
     const a=path[i],b=path[i+1],A=tangents[i],B=tangents[i+1],d=unit(a,b)[2]
     const n=Math.ceil(d/.764)
     for(let j=i?1:0;j<=n;j++){
       const t=j/n,t1=1-t,g=d*t*t1*t1,f=-d*t*t*t1,v=t*t*(3-2*t)
       const u=a[0]+(b[0]-a[0])*v+g*A[0]+f*B[0]
       const w=a[1]+(b[1]-a[1])*v+g*A[1]+f*B[1]
       const [x,z]=c.toWorld(u,w),y=deck?elevation(u,w,x,z):height(x,z)-.145
       if(last){
         const l=hypot(x-last.x,z-last.z)
         Object.assign(last,{dx:(x-last.x)/l,dz:(z-last.z)/l,length:l,start:length,grade:(y-last.y)/l})
         length+=l;legs.push(last)
       }
       last={x,z,y,pace:10.82,over:deck&&y-height(x,z)>2.57}
     }
   }
   const tail=legs.length-1
   for(let i=0;i<=tail;i++){
     const q=legs[i],a=legs[max(0,i-2)],b=legs[min(i+2,tail)]
     q.pitch=(b.y-a.y)/(b.start-a.start)
     if(!deck)continue
     const bend=atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)/(b.start-a.start)
     if(abs(bend)>.015)q.pace=min(q.pace,max(3.71,Math.sqrt(2.82/abs(bend))))
     if(abs(bend)>.047)q.turn=bend<0?-1:1
   }
   for(let i=tail-1;i>=0;i--){
     const a=legs[i],b=legs[i+1]
     a.pace=min(a.pace,Math.sqrt(b.pace*b.pace+4.78*a.length))
     if(!a.turn&&b.turn&&(b.since||0)<14){a.turn=b.turn;a.since=(b.since||0)+a.length}
   }
   return {legs,length,x:legs[0].x,z:legs[0].z,endX:last.x,endZ:last.z,deck,viaduct:true}
 }
 return [
   sample([[8.17178,317.31165],[7.71,298.55],[7.03,268.17],[6.64,255.68],[5.84,249.25],[2.64,238.34]],false),
   sample(north,true),sample(back,true),
   sample([[-2.64,238.34],[-4.07,244.95],[-4.64,248.38]],false),
   sample([[-4.64,248.38],[-4.61,302.36]],false)
 ]
}
// Straight surface channels on the Second Avenue viaduct, from the
// end of the last archived four-lane section to the next two-lane one.
const secondSpan=new Map([
 [15671,[472.4,-3472.5,473.36,-3457.99,15666]],
 [15666,[473.36,-3457.99,473.78,-3451.42,15313]],
 [15313,[473.78,-3451.42,474.30,-3443.06,14068]],
 [14068,[474.30,-3443.06,475.24,-3426.93,14100]],
 [14100,[475.24,-3426.93,477.08,-3395.81,15801]],
 [15801,[477.08,-3395.81,483.02,-3315.68,15566]],
 [15566,[483.02,-3315.68,488.6,-3231.45,4762]]
])
// Madison has an uninterrupted parallel lane exactly where the M1–M4
// northbound service runs, but the archive categorises it as general-use.
// Retain the surveyed curves, signals and original approach IDs.
const madisonService=new Set([2794,3251,11261,8682,5041,7501,1961,8446,9493,
 9623,4806,12147,10750,1014,3784,11366,7428,11512])
// Standard-bus curb approaches from the inside lane. The route, GTFS
// hash, station, right displacement, transition length and along-stop
// correction have the same units as CityBuses.setBays. The 42nd Street
// entry taper and two loading conflicts retain their original stop line.
const madisonBays=[
 [-74218,63100,613,554,467,-90],[-73037,57887,249,559,469,-129],
 [-73037,57887,485,559,469,-126],[-73982,52673,227,570,473,-126],
 [-73982,52673,606,551,465,0],[-66550,36776,480,570,473,-127],
 [-66550,36776,611,561,469,0],[-76902,31281,496,548,464,0],
 [-76902,31281,510,548,464,-128]
]
// M42 at Fifth, Madison and Park. Preserve the stop ids and shorten the
// approach where a new zebra precedes the flag. The eastbound stops and
// westbound hotel berth use the offset red lanes at the terminal.
const terminalBays=[
 [4437,14649,150,389,360,895],[7800,2816,213,422,378,131],
 [2826,14394,150,236,305,850],[4439,5969,458,331,361,-100],
 [-73337,17998,344,247,312,-270]
]
// Museum Mile. At 80th the M1–4 have already changed to the outside
// through lane. The second stop follows the 79th Street transverse.
const museumBays=[[-77828,41762,636,338,367,-92],[12296,47226,246,638,477,0]]
const serviceBerths=(rows,zipper=true)=>zipper&&rows?
  rows.filter(r=>r[0]!==2826&&r[0]!==4439).concat(madisonBays,terminalBays,museumBays):rows
window.CityTraffic=function CityTraffic(k){
 const {T,eye}=k,{abs,min,max,sin,cos,atan2,sqrt,hypot}=Math
 const eco=!!k.eco,zipper=k.routeZipper!==false
 const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const roads=new Map(),owners=new Map(),drivers=new Set(),parked=new Set()
 const entries=new Map(),extensions=new Map(),controls=new Map(),corners=new Map()
 const longLanes=new Set(),parkways=new Set(),busMerges=new Map([
   [2794,[2794,5523,1,205,537]],[11512,[11512,25896,-1,205,537]],
   [11920,[11920,55632,1,216,586]],[14268,[14268,39281,-1,205,537]],
   [12342,[12342,39145,1,209,516]]
 ])
 const curbWork=new Map()
 let curbData=k.curbData||null
 const standData=new Map(),taxiPoles=new Set(),taxiRanks=new Set()
 let plates
 let destroyed=false
 const configure=rows=>{
  if(!rows||destroyed)return
  buses?.setBays?.(serviceBerths(rows.berths,zipper),rows.termini,rows.connections)
  for(const id of rows.parkways||[])parkways.add(id)
  for(const row of rows.busMerges||[])busMerges.set(row[0],row)
  for(const rule of rows.rules||[])controls.set(rule[0],rule)
  for(const row of rows.corners||[])corners.set(row[0],row)
  if(k.articulated!==false)for(const id of rows.articulated||[])longLanes.add(id)
  for(const row of rows.commerce||[]){
   if(!curbWork.has(row[0]))curbWork.set(row[0],[])
   curbWork.get(row[0]).push(row)
  }
  for(const row of rows.stands||[]){
   if(!standData.has(row[0]))standData.set(row[0],[])
   standData.get(row[0]).push(row)
  }
  for(const row of rows.links||rows){
   let list=entries.get(row[0])
   if(!list)entries.set(row[0],list=[])
   list.push(row)
   if(row[4])extensions.set(row[4],-row[0]-row[2]*65536)
  }
  // Carry the westbound service lane through the hotel block to
  // Depew Place. Start transfers west of Lexington's pedestrian arm.
  if(zipper&&rows.links&&entries.has(7801)&&!entries.has(11920))
   entries.set(11920,[[11920,32035,1,-73337,0,-1,-23,-10195,617]])
  if(zipper&&rows.links&&entries.has(12292)&&!entries.has(12453))
   entries.set(12453,[[12453,51697,1,0,0,-312,20,218,8555]])
  for(const group of owners.values())extend(group)
  changed=true
 }
 const yards=new Map(),transfers=new Map()
 let yardVersion=-1,yardX=Infinity,yardZ=Infinity
 const fr=new T.Frustum(),pv=new T.Matrix4(),sph=new T.Sphere(),tilt=new T.Matrix4()
 const paint=[0x11161b,0x343638,0xc8c8c7,0xdedbd5,0x26373f,0x13181f,0x14191c,0x28364b,0xe9e9e5,0x9d9fa2,0x414950,0x701814,0xe5e4df,0x7d837b,0x1b1b1d,0xd5d8db,
   0x244038,0x81332c,0xf1efea,0x132945,0x958578,0x151618,0xbec5c8,0x434548]
 const mixPark=[0,1,0,2,3,1,7,8,0,9,1,2,8,0]
 const mixBusy=[0,1,0,7,4,1,4,5,9,8,3,4,6,2,7,4,1,0]
 const mixLocal=[1,0,0,3,2,4,8,5,1,8,0,7,9,0,1,5]
 const passing=[4,1,9,4,0,8,1,7,4,2,3,8,9,1]
 const yellowIds=[8,14,15,27,28,29,30,31,32],hailIds=[24,25,26]
 const liveryIds=[16,17,18],regionalIds=[19,20,21],privateIds=[0,1,2,3,4,5,6,7,9,10,11,12,13,22,23]
 const electric=[0x151719,0xd8dce2,0xf1f2ef,0x252e3a,0x0c2956,0x6a1021,0x545860]
 let fleet=null,last=-1,current=0,docks,revision
 // Broadway Bridge runs above the river DEM. Keep the same surface for
 // driving, suspension, projected contact shadows and bus passengers.
 const soho=k.height&&window.SohoTraffic
 const transverse=k.height&&window.CityTransverse
 const ground=(x,z)=>transverse&&z> -7400&&z< -6700&&x< -570&&x> -1480?
   transverse.ground(k.height,x,z):(z< -18120&&z> -18339&&x> -2675&&x< -2575?
    window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z):undefined)??(k.height?k.height(x,z):0)
 const busKit=k.height?Object.assign(Object.create(k),{height:ground}):k
 const buses=window.CityBuses?.(busKit)
 function build(){
  if(!fleet)fleet=window.parts.cars({...k,height:k.height?ground:null,blocks:[],rng:random},true)
 }
 // A sliding-door family van and a low-roof hybrid are also sold as
 // private cars. Their render variants fit the existing vehicle envelopes,
 // including the wheel contact points, so dispatch and gaps stay stable.
 function privateShell(model,spin,nearby=0){
  if(model>1)return model
  const other=model===0?10:15
  if(!fleet.patterns[other])return model
  const seed=spin*17.318
  const alternate=(seed-Math.floor(seed))<(model===0?.246:.384)+.56*nearby
  return alternate?other:model
 }
 // Original stalls and later curb infill are separate surveys. Reconcile
 // their finishes once, in stable road/slot order. This does not touch
 // traffic seeds, registrations, dimensions, pivots or collision bodies.
 // All alternative bodies in a row use the same wheel radius and axle
 // fractions as the measured shell. The private utility and electric
 // crossovers reuse the hired fleet's meshes with the roof kit removed.
 const bodies=[
    [4,10,0], [15,1,7,9], null, [1,15,3], null,null,null,
    [9,1,7], [11,4,8], [7,1,9]
 ]
 const finishes=[0xe6e5df,0xaeb3b5,0x1b2129,0x4b5257,0xeeeee9,0x283741,
    0x9b9892,0x5e1c21,0x16364d,0x303b35,0xb9aa99,0x202124].map(n=>new T.Color(n))
 function paintGroup(c){
   if(c.r>2.6*c.g&&c.r>2*c.b)return 4
   const v=c.r*.28+c.g*.64+c.b*.08
   if(v<.064)return 0
   return v>.655?3:v>.277?2:1
 }
 const fits=[]
 function parkedLook(r,q){
   if(!q.fits||q.commercial||q.model===4||q.model===5||q.model===6)return
   const base=q.model,bank=bodies[base],key=Math.floor(q.spin*491.57)
   const group=paintGroup(q.tint)
   let body=q.shell,serial=q.serial,paint=q.tint,trim=q.package
   let shapes=0,plates=0,colors=0,twin=false,repeat=false,hatchRoof=0
   for(const p of r.parked){
     if(!p.fits||p.commercial||p.model===4||p.model===5||p.model===6)continue
     const x=p.x-q.x,z=p.z-q.z,d=x*x+z*z
     if(d>21*21)continue
     const look=p.parkLook
     plates|=1<<(look?.serial??p.serial)
     if(d>13*13||abs(q.dx*z-q.dz*x)>1.4||abs(q.dx*p.dx+q.dz*p.dz)<.96)continue
     const family=look?.body??p.shell,tone=paintGroup(look?.paint??p.tint)
     shapes|=1<<family;colors|=1<<tone
     // A hatch has its own short axle pair. Contrast the roof and
     // paint instead of squeezing a longer body onto that wheelbase.
     if(base===2&&p.model===2){
       hatchRoof|=(look?.trim??p.package)<-.45?2:1
       if(tone<2||tone===4){
         colors|=(1<<0)|(1<<1)|(1<<4)
         if(group<2||group===4)twin=true
       }
     }
     if(tone===group){
       if(family===body||p.model===base)twin=true
       if(d<8.4*8.4&&(key&3)!==0)repeat=true
     }
   }
   // The two utility platforms can also carry a three-row body, or
   // the short fastback with its glass canopy and recessed grille.
   if(base===0&&body===0&&key%11<2&&fleet.patterns[4])body=4
   if(base===8&&key%13<3&&fleet.patterns[11])body=11
   if(bank&&(shapes&(1<<body))){
     for(let i=0;i<bank.length;i++){
       const test=bank[(key+i)%bank.length]
       if(fleet.patterns[test]&&!(shapes&(1<<test))){body=test;break}
     }
   }
   if(twin||repeat){
     for(let i=0;i<finishes.length;i++){
       const other=finishes[(key+5*i)%finishes.length]
       if(!(colors&(1<<paintGroup(other)))){paint=other;break}
     }
   }
   if(plates&(1<<serial)){
     const ids=serial>=19&&serial<22?regionalIds:privateIds
     for(let i=0;i<ids.length;i++){
       const value=ids[(key+4*i)%ids.length]
       if(!(plates&(1<<value))){serial=value;break}
     }
   }
   if(hatchRoof===1)trim=-.55-.41*abs(trim)
   if(hatchRoof===2)trim=.45+.51*abs(trim)
   if(body===q.shell&&paint===q.tint&&serial===q.serial&&trim===q.package)return
   // Keep tyre bottoms and hub heights intact. Change the greenhouse
   // with the existing package deformation used by trim and glazing.
   const offset=base*32+body
   const shape=fleet.patterns[body]
   const fit=body===base||body===10?null:(fits[offset]??={
     x:q.width/shape[1],y:1,z:q.len/shape[0]
   })
   if(body===4)trim=(base===0?1:-1)*(.62+.35*abs(trim))
   if(body===11)trim*=.58
   q.parkLook={body,paint,serial,trim,fit}
 }
 function make(rand,active,busy,express=false,parallel=false){
  const types=express?[5,6,6]:parallel?passing:!active?mixPark:busy?mixBusy:mixLocal
  const pick=types[Math.floor(rand()*types.length)]
  // A cached previous generation of the fleet lacks the electric saloon.
  const model=fleet.patterns[pick]?pick:1
  const sample=model===4?0:rand()
  // Use the same single colour draw as before so changing the paint mix
  // cannot move any downstream parking position or bus departure.
  const livery=active&&(model===9?sample<(busy?.55:.35):(model===1||model===0||model===8)&&sample<(busy?.229:.107))
  const color=model===4?0xffb000:model===5||model===6?(sample<.09?0x203246:sample<.24?0xa6aaa8:sample<.37?0xd6d1bf:0xe7e7e3):
    model===9?electric[Math.floor(sample*211)%electric.length]:
    livery?[0x090d11,0x1c2228,0x141519][Math.floor(sample*98)%3]:paint[Math.floor(sample*paint.length)]
  let plate=Math.floor(rand()*13)
  if(plate>=8)plate++
  if(livery)plate=16+plate%3
  else if(model!==4&&model!==5&&model!==6&&Math.floor(sample*1901)%4===0)plate=19+plate%5
  // Bind trim, passengers and medallion to the original seed. Wheel
  // rotation at the first frame in view must not determine their identity.
  const spin=rand()*6.283,serial=model===4?yellowIds[Math.floor(spin*17.19)%9]:plate
  // Keep the medallion class independent from the physical body. The
  // extra shapes have their own length, wheelbase and contact envelope.
  const variant=Math.floor(spin*113.71)%19
  const shell=model===4&&fleet.patterns[11]?variant<5?10:variant<7?11:
    active&&variant>=13&&fleet.patterns[15]?15:4:
    active&&!express&&model===6&&fleet.patterns[14]&&variant>=16?14:
    model===6&&fleet.patterns[12]&&variant<10?12:model
  const spec=fleet.patterns[shell]
  const trim=sin(spin*13.87+(model===4?8:plate)*5.27)*(model===6?0:model===5?.194:model===4?.31:1)
  const finish=model===4?[0xffad01,0xffb814,0xffb000,0xfeb409,0xffae05][Math.floor(spin*91.51)%5]:
    shell===14?[0xffa304,0xfaa908,0xffb113][variant-16]:
    shell===12?variant<4?0x412f25:variant<6?0x203346:variant<9?0xe9e7e1:0xc7cac9:color
  const registration=shell===12?(variant<6?[4,9][plate%2]:[2,7,12][plate%3]):serial
  // Give the motion and rendering passes a consistent set of fields.
  // Adding each scalar lazily across different signal, bus and merge
  // states forced the engine to keep boxing updated positions and speeds.
  return {model,shell:!active&&model<2?privateShell(model,spin):shell,active,tint:new T.Color(finish),plate:model===4?8:registration,matrix:new T.Matrix4(),serial:registration,package:trim,
    dive:0,steer:0,holdBrake:0,
    flashRate:1.291+.251*(spin*.793%1),flashOffset:(spin*.318+registration*.113)%1,flash:0,flashAt:0,
    brake:0,spin,signal:0,len:spec[0],width:spec[1],height:spec[2],
    radius:model===5||model===6?.391:shell===15?.331:model===0||model===4||model===8?.362:model===2?.303:.331,
    x:0,z:0,dx:0,dz:0,y:0,dirty:true,near:false,
    r:undefined,fresh:false,waitSince:undefined,asked:undefined,bed:undefined,intendedLane:undefined,
    changing:undefined,takesBranch:undefined,yard:undefined,parkBay:false,
    s:0,v:0,speed:0,gap:Infinity,leader:0,limit:Infinity,want:0,indicating:undefined,
    ahead:null,waitAxis:null,waitCause:null,reaction:null,
    reserved:0,key:0,approach:undefined,tail:undefined,tailKey:undefined,tailApproach:undefined,
    bus:undefined,elevated:undefined}
 }
 function deckSurface(legs,s){
  let i=0,n=legs.length
  while(n-i>1){
    const m=(i+n)>>1
    if(legs[m].start<s)i=m;else n=m
  }
  const p=legs[i]
  return p.y+p.grade*(s-p.start)
 }
 function pose(q){
  if(q.r?.deck){
    // At a portal the centre of the floor and the line joining the two
    // tire patches can be many centimetres apart. Sample each actual
    // axle on the raised roadway, independent of the DEM far below.
    const half=q.len*.5,truck=q.model===5||q.model===6
    const front=truck?half-.88:half*(q.model===2?.641:q.shell===15?.598:q.model===0||q.model===4||q.model===8?.628:.598)
    const rear=truck?half-(q.shell===14?2.11:1.18):half*(q.model===2?.664:.591)
    const run=cos(q.roadGrade),start=q.s+.145*sin(q.roadGrade)
    const a=deckSurface(q.r.legs,start+front*run),h=deckSurface(q.r.legs,start-rear*run)
    const rise=max(-.42,min(.42,(a-h)/(front+rear)))
    const y=q.y=h+rear*rise+.145*sqrt(1-rise*rise)
    q.matrix.makeRotationY(-atan2(q.dx,-q.dz)).multiply(tilt.makeRotationX(Math.asin(rise))).setPosition(q.x,y,q.z)
    const b=q.bed??(q.bed={matrix:new T.Matrix4(),load:new Float32Array(4)})
    b.x=q.x;b.z=q.z;b.dx=q.dx;b.dz=q.dz;b.valid=true
    b.matrix.copy(q.matrix);b.load.fill(0);q.dirty=false
    return
  }

  const {x,z,dx,dz}=q,h=ground(x,z)
  q.y=h
  const m=q.matrix.makeRotationY(-atan2(dx,-dz))
  if(k.height){
   const a=ground(x+dx*1.7,z+dz*1.7),b=ground(x-dx*1.7,z-dz*1.7)
   const pitch=max(-.18,min(.18,(a-b)/3.4))
   if(abs(pitch)>.001)m.multiply(tilt.makeRotationX(pitch))
  }
  m.setPosition(x,h,z);q.dirty=false
 }
 // Keep the approaches to the M86 boarding platforms clear in the
 // offline compiler as well as the loaded city.
 function clearParkBay(id,x,z){
 if(id===12020&&abs(x+2054)<20&&abs(z+7274)<3)return true
 if(id===3371&&abs(x+1782)<6&&abs(z+7291)<4)return true
 if(id===5989&&abs(x+537)<6&&abs(z+7208)<4)return true
 // A single old parking bay now falls in the northbound CPW bike lane.
 if(id===13703&&abs(x+1407)<12&&abs(z+6435)<8)return true
 return false
}
 // The curb lane on CPW became a 13 ft cycle channel, with shared
 // approaches to northbound bus stops. Keep the surveyed origin on
 // r for route and parking checksums. The moving M10 uses the outside
 // through lane. Its shorter companion lanes join from the left.
 function parkWest(x,z,U){
   const d=U-(x+83.56285855)*.99803207957+(z+3912.32478862)*.06270540765
   return [x+.99803207957*d,z-.06270540765*d]
 }
 // Offset westbound bus and passenger lanes north of the yellow pair.
 // Leave the original anchors untouched for parking and route hashes.
 function terminalWest(x,z,points,id,bus){
   const C=.99803207957,S=.06270540765
   const at=(x,z,v)=>{
     const d=v-(x+83.56285855)*S-(z+3912.32478862)*C
     return [x+S*d,z+C*d]
   }
   const a=x+points.at(-2)*.1,b=z+points.at(-1)*.1
   const outer=bus?71.588:74.974
   const inner=bus?69.838:73.006
   const uv=(u,v)=>[-83.56285855+C*u+S*v,-3912.32478862-S*u+C*v]
   switch(id){
    case 16055:return [[x,z],at(a,b,outer)]
    case 11920:case 7801:case 7541:case 9581:return [at(x,z,outer),at(a,b,outer)]
    // Carry the weave through the full width of Vanderbilt Plaza.
    // The traffic archive splits this intersection halfway across it.
    case 14386:return [at(x,z,outer),uv(-50.382,outer),uv(-56.663,.84*outer+.16*inner),
        uv(-69.263,.16*outer+.84*inner),uv(-75.514,inner)]
    case 14268:return [uv(-75.514,inner),at(a,b,inner)]
    case 4439:return [at(x,z,inner),at(a,b,73.054)]
    case 4440:return [at(x,z,73.054),uv(-293.045,73.054),[a,b]]
   }
 }
 function centuryParking(r,south){
   const C=.99803207957,S=.06270540765
   const [start,count,pitch,occupied]=centuryBays[south?0:1]
   const rand=random(r.id*877+3810)
   function place(u,v,cross){
     const q=make(rand,false,false)
     const dir=(cross?(rand()<.17?1:-1)*1.57079633:3.14159265)-.06274657
     const heading=dir+(rand()-.5)*(cross?.093:.038)
     q.dx=sin(heading);q.dz=-cos(heading)
     q.x=-83.56285855+C*u-S*v;q.z=-3912.32478862-S*u-C*v
     q.yard=true;q.parkBay=cross
     q.fits=fleet.validParking?.(q)??true
     q.valid=q.fits&&!k.docks?.conflict(q)
     r.parked.push(q);parked.add(q)
   }
   for(let i=0;i<count;i++)if(occupied[i]==='1'){
     const v=start+(i+.5)*pitch+(rand()-.5)*.313
     place(-1165.789+(rand()-.5)*.189,v,true)
   }
   if(!south)for(const v of [1468.8,1475.5,1489.6,1496.3,1513.5])place(-1178.91+(rand()-.5)*.188,v,false)
 }
 function lane(record,owner,parent){
  const [x,z,id,next,flags,stop,v,original,stalls,node]=record
  if(transverse&&transverse.replace.has(id)&&z> -7400&&z< -6700&&x< -570&&x> -1480)return
  let points=original
  const r={id,next,owner,axis:flags&1?'X':'Z',signal:!!(flags&2),stop:stop*.1,speed:v*.1,node,
   length:0,legs:[],vehicles:[],parked:[],rand:random(id*711137+117),seed:true,source:false,at:0}
  // West Fourth at West Eleventh is within .001 radians of the
  // world diagonal. Keep the avenue in the same phase as its next
  // block and opposite the cross street on this one-way approach.
  if(id===7844&&node===3077)r.axis='Z'
  // This previously terminating passenger lane now crosses Houston.
  // Set the receiving street before the lane-drop finder scans it.
  if(soho&&id===-70613&&abs(x-157.56)<.1)r.next=93710
  if(soho&&(id===5077||id===9032)&&abs(x-160.64)<.2)r.service=true
  // CSCL switches from the outside channel to the inside channel on
  // the north abutment. Continue the outside channel to the surveyed
  // next bend instead of making a 4.7 m sideways hop at the joint.
  const bridge=id===8337&&abs(x+2606.9)<.04&&abs(z+18296.16)<.04
  if(id===13127&&!next&&abs(x+2605.01)<.04&&abs(z+18282.34)<.04)r.next=8337
  // At Penn Station the survey channel on W 34–35 is 3.75 m
  // east of the previous one and 6.24 m east of the following one.
  // Join the two measured tangents across the unobstructed roadbed.
  const off=id<0?3.26:0
  const penn=abs(id)===13982&&!next&&abs(x+1202.13-off)<.06&&abs(z+3124.45)<.32
  if(penn)r.next=id<0?-11118:11118
  if(abs(id)===14162&&!next&&abs(z+3039.71)<.32&&abs(x+1200.38-off)<.06)r.next=id<0?-13982:13982
  let a=bridge?-2602.31:x,b=bridge?-18295.04:z
  // Parking coordinates and MTA route checksums use the original origin.
  r.x=x;r.z=z
  let arc
  const terminal=x> -365&&x<155&&z> -3860&&z< -3815&&r.axis==='X'&&points.at(-2)<0
  if(terminal)arc=terminalWest(x,z,points,parent?.id||id,!!parent)
  const century=id===15396&&node===4230&&abs(x+1333.4)<.05||
    id===15537&&node===2614&&abs(x+1345.3)<.05
  if(century)arc=[parkWest(x,z,-1169.71),parkWest(x+points[0]*.1,z+points[1]*.1,-1169.71)]
  if(penn)arc=[[-1205.88+off,-3124.21-.064*off],[-1213.57+off,-3208.19-.064*off]]
  if(x< -1327&&x> -1590&&z< -5350&&z> -9140&&r.axis==='Z'&&v>100&&v<102&&
     points.at(-1)<-710&&points.at(-1)>-905&&abs(points.at(-2))<95){
    const u=(x+83.56285855)*.99803207957-(z+3912.32478862)*.06270540765
    if(u> -1168.9&&u< -1163.5){
      const U=parent?-1169.71:-1166.62,endX=x+points.at(-2)*.1,endZ=z+points.at(-1)*.1
      arc=[parkWest(x,z,U),id===12314?[endX,endZ]:parkWest(endX,endZ,U)]
    }
  }
  // Fifth at the 79th Street transverse. Three short CSCL chords
  // kicked toward the adjacent lane by almost two metres, then back.
  // Preserve the continuous avenue tangent through both crossings.
  if(id===12453&&next===12386&&abs(x+579.3)<.04){
    r.metTangent=true;r.stop=18.12
    arc=[[x,z],[-573.9941,-6799.4137]]
  }
  if(id===12386&&next===12296&&abs(x+575.21)<.04){
    r.metTangent=true
    arc=[[-573.9941,-6799.4137],[-573.5714,-6792.6869]]
  }
  if(id===12296&&next===12333&&abs(x+574.43)<.04)
    arc=[[-573.5714,-6792.6869],[-568.53,-6711.53]]
  // Short crossing chords can cut 30 degrees across the next lane.
  // Use the continuous tangent between surveyed junctions. Both lanes
  // passed a ground and clearance sweep on this specific corridor.
  const eighth=r.axis==='Z'&&v===101&&z< -1548&&z> -5052&&
      abs(x-off-.064*z+1007.5)<5.5&&points.at(-1)<-430&&points.at(-1)>-910&&abs(points.at(-2))<110
  if(eighth&&!penn){
    arc=[[x,z],[x+points.at(-2)*.1,z+points.at(-1)*.1]]
  }
  // The last 2.4 m at the Duffy Square channel kicks across the
  // adjoining lane. Hold the through tangent between its surveyed ends.
  if((id===849&&node===964&&abs(x+996.01)<.06)||
     (id===14169&&node===963&&abs(x+1004.34)<.06)){
   arc=[[x,z],[x+points.at(-2)*.1,z+points.at(-1)*.1]]
  }
  // Grand Army Plaza, eastbound between Sherman and Pulitzer. Align
  // the lane to the 2024 apron. Keep the city IDs for both signals
  // and carry the Central Park South arrivals through to East 59th.
  if(id===12444&&!next&&node===918&&abs(x+618.65)<.06){
   r.next=9984
   arc=[[x,z],[-536.4,-5181.64]]
  }
  if(id===9984&&next===14437&&node===5170&&abs(x+536.66)<.06){
   arc=[[-536.4,-5181.64],[-474.95,-5185.5]]
   r.stop=16.5
  }
  if(id===14437&&next===14438&&abs(x+475.06)<.06){
   arc=[[-474.95,-5185.5],[-396.16,-5191.14]]
  }
  // At Columbus Circle the survey stops at the roundabout mouths.
  // Follow the open arc onto the inner ring and the Broadway exit.
  if(abs(id)===13913&&!next&&node===5701&&abs(x+1326.05-off)<.06){
    r.next=id<0?-15757:15757
    arc=id>0?[[-1326.05,-5051.24],[-1326.88,-5060],[-1330.9,-5074],[-1334.11,-5084],
       [-1334.91,-5088.12],[-1334.88,-5090.43],[-1334.26,-5092.91],[-1333.17,-5094.98],[-1331.64,-5096.24],[-1329.7,-5096.91]]:
       [[-1322.79,-5051.45],[-1323.48,-5060.11],[-1327.49,-5074.38],[-1330.46,-5083.66],
       [-1330.83,-5086.41],[-1330.25,-5088.93],[-1328.79,-5090.79],[-1326.57,-5091.88],[-1323.9,-5092.5]]
    r.arc=true;r.stop=16.5
    if(id<0)r.node=-5701 // same phase, separate occupancy on the outer channel
  }
  if(id===-15757&&node===1918&&abs(x+1323.9)<.06){
    arc=[[-1323.9,-5092.5],[-1320.4,-5093.16],[-1316.86,-5094.41],[-1312.55,-5096.58],
         [-1309.45,-5098.14],[-1306.51,-5098.85],[-1304.34,-5098.88]]
    r.arc=true;r.next=1882
  }
  if(id===1882&&next===10388&&abs(x+1304.34)<.06){
    arc=[[-1304.34,-5098.88],[-1299.9,-5098.42],[-1294.84,-5097.05],[-1289.12,-5094.96],[-1285.12,-5092.96],[-1283.34,-5091.34]]
    r.arc=true
  }
  // The ring divides here without a crossing approach. Traffic in
  // the inside lane is next controlled at Central Park South and
  // the outside exit has no opposing leg or painted crossing.
  if(node===1918&&(id===15757&&next===15429&&abs(x+1329.7)<.06||id===-15757&&r.arc)){
    r.node=0;r.signal=false;r.stop=0
  }
  // Broadway's southbound tip shares a merge with the west arc.
  if(id===13707&&!next&&abs(x+1408.81)<.06){
    r.next=13655
    arc=[[-1408.81,-5205.8],[-1407.31,-5204.1],[-1379.51,-5166.4],[-1372.45,-5130.59]]
  }
  if((id===13707&&r.next===13655||id===13586&&next===13655)&&!node){r.node=-13707;r.stop=15.3}
  // Broadway meets the pedestrian plaza at W 47th. Turn west onto the
  // one-way cross street and enter the outgoing path 14 m along its
  // centreline. The 9.6 m inner steering radius clears both curb returns.
  if(zipper&&id===13964&&node===4778&&!next&&abs(x+1067.79)<.04){
   r.next=8866;r.corner=true;r.entry=14;r.arc=true;r.stop=17.64
   arc=[[x,z],[-1048.55,-4191.23],[-1048.18,-4189.06],[-1048.3,-4186.91],
     [-1048.88,-4184.86],[-1049.88,-4182.99],[-1051.27,-4181.37],
     [-1053.02,-4180.08],[-1055.1,-4179.18],[-1057.48,-4178.76]]
  }
  // The southeastern Canal fork finishes 2.5 m from the loaded through
  // path. Follow the same one-way stream through the shared reservation.
  if(zipper&&id===11697&&node===4174&&!next&&abs(x-452.99)<.04){
   r.next=7290;r.fork=true
   arc=[[x,z],[455.49,411.06],[492.3,402.41],[505.9,399.86],[516.8,398.37],[527.82,396.43]]
  }
  // The survey snaps to two different alignments along the short
  // island north of Canal. Ease Sixth into a common receiving tangent.
  if(zipper&&id===13690&&node===4126&&next===13788&&abs(x+233.93)<.04){
   arc=[[x,z],[-236.13,256.41],[-241.43,253.21],[-247.93,247.51],
        [-250.65,244.05],[-253.08,240.57],[-255.16,237],[-256.86,233.27],
        [-258.13,229.29],[-258.93,225.01]]
  }
  if(zipper&&id===13788&&next===13723&&abs(x+258.9)<.04){
   arc=[[x,z],[-260.01,215.33],[-283.10,136.29]]
  }
  // Thompson runs around the south end of its block, then turns
  // north onto Sixth. Two separate radii clear the inner curb returns.
  if(zipper&&id===5605&&node===4126&&!next&&abs(x+226.29)<.04){
   r.next=13788;r.corner=true;r.entry=9.72;r.arc=true;r.stop=21.96;r.planned=true
   arc=[[x,z],[-226.5,216.2],[-226.73,218.25],[-227.41,220.19],[-228.51,221.94],
        [-229.96,223.39],[-231.71,224.49],[-233.65,225.17],[-235.7,225.4],
        [-246.57,225.4],[-249.13,225.16],[-251.6,224.46],[-253.9,223.33],
        [-255.96,221.78],[-257.7,219.89],[-259.06,217.72],[-260.01,215.33]]
  }
  // Laight merges into eastbound Canal after crossing Sixth. This
  // path stays clear of westbound Canal all the way to the tangent.
  if(zipper&&id===1865&&node===1175&&!next&&abs(x+227.72)<.04){
   r.next=15919;r.planned=true;r.corner=true;r.entry=7;r.arc=true;r.stop=16.7
   r.stream=15918
   arc=[[x,z],[-225.9,264.29],[-224.1,264.16],[-222.32,264.19],
        [-220.53,264.35],[-218.71,264.59],[-216.86,264.87]]
  }
  // The next Mulberry block is pedestrian-only in the authored scene.
  // Bend through the shared signal onto eastbound Canal. The first
  // 11.5 m of Canal are already covered by this turn.
  if(zipper&&id===6794&&next===5708&&node===4174&&abs(x-536.9)<.04){
   r.next=7290;r.corner=true;r.entry=11.5;r.arc=true;r.stop=19.89
   arc=[[x,z],[529.64,407.07],[529.56,404.53],[529.97,402.26],
     [530.81,400.27],[532.02,398.57],[533.53,397.16],[535.28,396.07],
     [537.19,395.29],[539.21,394.84]]
  }
  // West 129th meets West 125th before the survey node. Hold a
  // common reservation on both approaches and turn with the diagonal.
  if(!node&&id===12283&&abs(x+2596.1)<.04){
   r.node=-12283;r.stop=24.5;r.entry=1.7;r.next=9459;r.corner=true;r.planned=true;r.arc=true
   arc=[[x,z],[-2647.1,-10735.69],[-2649.42,-10735.55],[-2651.65,-10735.46],
        [-2653.79,-10735.44],[-2655.87,-10735.5],[-2657.89,-10735.66],[-2659.88,-10735.92],
        [-2661.85,-10736.29],[-2663.81,-10736.79],[-2665.79,-10737.44],[-2667.8,-10738.23],
        [-2669.36,-10738.906]]
  }
  if(!node&&id===3069&&abs(x+2593.88)<.04){r.node=-12283;r.stop=22.8}
  // Two converging paths on the east side of Central Park end at
  // the same outbound stream. Take the shared lock before they touch.
  if(!node&&(id===14932||id===15713)&&abs(x+1323.6)<3){
   r.node=-14932;r.stop=21.4;r.next=15305
  }
  if(!node&&(id===15303||id===13972)&&abs(z+8465)<16){
   r.node=-15303;r.stop=14.8;r.next=15622
   // Follow the surveyed bend right to the centre of the receiving lane.
   if(id===15303)points=points.slice(0,-2).concat([(-1394.9-x)*10,(-8429.5-z)*10])
  }
  // Fort Washington ends at the split carriageway of Broadway.
  // Eastbound traffic joins the continuing southbound lane, away from
  // drivers arriving in the opposite direction on one-way W 159th.
  if(zipper&&id===12616&&node===4479&&next===12979){
   Object.assign(r,{next:14271,stop:20.13,corner:1,entry:14.15419,arc:true,planned:true,bendLeg:4})
   arc=[[x,z],[-2732.68,-13159.47],[-2720.58,-13153.07],[-2707.78,-13148.67],
        [-2694.88,-13146.47],[-2679.739,-13146.228],[-2677.742,-13146.008],[-2675.82,-13145.421],
        [-2674.041,-13144.487],[-2672.467,-13143.238],[-2671.152,-13141.719],[-2670.143,-13139.981],
        [-2669.475,-13138.086],[-2669.17,-13136.1]]
  }
  if(zipper&&id===12978&&node===4479)r.stream=12616
  // The two Riverside branches meet 20 metres before the next
  // through segment. Meter the faster outer branch at the gore.
  if(zipper&&id===6841&&!next&&abs(x+3032.15)<.04){
   Object.assign(r,{node:-94053,next:4097,stop:24.4,corner:1,entry:3.40325,arc:true,planned:true,bendLeg:1,bendSpeed2:60.84})
   arc=[[x,z],[-3033.05,-13241.46],[-3041.206,-13281.483],[-3041.982,-13285.568],
        [-3042.648,-13289.673],[-3043.203,-13293.795],[-3043.648,-13297.929],[-3043.981,-13302.075],
        [-3044.204,-13306.227],[-3044.314,-13310.384],[-3044.314,-13314.543]]
  }
  if(zipper&&id===11762&&next===4097){r.node=-94053;r.stop=20.6;r.farEdge=9.4}
  // The small loop on Randall's Island has a two-way access road.
  // Maintain separate inbound and outbound paths at both narrow ends.
  if(zipper&&id===14771&&node===5974&&!next){
   Object.assign(r,{next:15856,stop:9.18,corner:1,entry:4.25525,arc:true,planned:true,stream:5974})
   arc=[[x,z],[1551.792,-10269.951],[1552.295,-10270.581],[1552.866,-10271.15],
        [1553.497,-10271.65],[1554.181,-10272.076],[1554.909,-10272.423],[1555.672,-10272.684],
        [1556.459,-10272.858],[1557.26,-10272.942]]
  }
  if(zipper&&id===15856&&next===16033)arc=[[x,z],[1598.11,-10274.88],[1611.26,-10275.12],[1626.05,-10274.95]]
  if(zipper&&id===16033&&next===16083){
   r.z=-10274.95;r.arc=true
   arc=[[1626.05,-10274.95],[1630.26,-10274.95],[1633.22,-10274.48],[1637.65,-10273.15],[1641.35,-10272.85],[1643.85,-10273.15],[1646.25,-10273.95]]
  }
  if(zipper&&id===16083&&node===6083&&!next&&original.length>=34){
   Object.assign(r,{node:0,next:15857,stop:0,arc:true})
   arc=[[x,z]]
   for(let i=0;i<34;i+=2)arc.push([x+original[i]*.1,z+original[i+1]*.1])
   arc.push([1632.23,-10289.03],
            [1628.968,-10282.255],
            [1628.515,-10281.463],
            [1627.956,-10280.741],
            [1627.301,-10280.106],
            [1626.564,-10279.568],
            [1625.758,-10279.138],
            [1624.9,-10278.826],
            [1624.007,-10278.637],
            [1623.096,-10278.575],
            [1621.06,-10278.58])
  }
  if(zipper&&id===15857&&node===5974&&!next){
   Object.assign(r,{next:14772,z:-10278.58,stop:13.4,corner:-1,entry:4.33679,arc:true,planned:true,bendLeg:1,stream:5974})
   arc=[[x,r.z],[1608.2,-10278.61],[1557.253,-10276.235],[1556.057,-10276.111],
        [1554.882,-10275.852],[1553.744,-10275.462],[1552.658,-10274.945],[1551.637,-10274.309],
        [1550.695,-10273.561],[1549.844,-10272.711],[1549.095,-10271.77]]
  }
  // At the ferry plaza taxi loop, the survey joins the two opposing
  // channels with short, crossing doglegs. Preserve each side of the
  // median and follow the north tangent through the curbside turn.
  if(zipper&&id===11151&&next===4641)points=original.slice(0,10).concat([461.1,-77.2])
  if(zipper&&id===4641&&node===3697&&!next){
   Object.assign(r,{next:6529,corner:-1,entry:2.67373,arc:true,planned:true,bendLeg:5})
   arc=[[357.35,2596.47],[388.753,2586.553],[390.03,2586.096],[391.269,2585.545],
        [392.463,2584.901],[393.605,2584.169],[396.653,2582.051],[397.383,2581.474],
        [398.036,2580.812],[398.602,2580.075],[399.074,2579.274],[399.444,2578.421],
        [399.706,2577.529],[399.856,2576.611],[399.892,2575.682],[399.814,2574.755],
        [399.623,2573.845],[399.321,2572.966],[398.914,2572.13],[398.406,2571.351],
        [397.807,2570.64],[397.125,2570.008],[396.371,2569.465]]
  }
  if(zipper&&id===11350&&next===6529)r.next=0 // short return replaced by the continuous arc
  if(zipper&&id===6529&&next===3141){
   arc=[[398.86,2570.41],[396.76,2569.71],[387.56,2563.91],[369.088,2553.653],
        [367.744,2552.823],[366.483,2551.872],[365.315,2550.807],[364.252,2549.639],
        [363.301,2548.377]]
  }
  if(zipper&&id===3141&&next===3750){
   arc=[[363.301,2548.377]]
   for(let i=2;i<original.length;i+=2)arc.push([x+original[i]*.1,z+original[i+1]*.1])
  }
  if(zipper&&id===3142&&next===387)points=original.slice(0,-4).concat([307.7,732.1])
  if(zipper&&id===387&&next===7829){
   arc=[[361.03,2550.84],[365.51,2557.14],[368.18,2561.51],[369.58,2565.39],
        [370.47,2568.43],[370.27,2573.53],[369.47,2578.63],[368.07,2583.53]]
  }
  if(zipper&&id===7829&&next===11152){
   arc=[[368.09,2583.56],[366.35,2586.47],[364.19,2588.53],[361.26,2590.05],
        [356.26,2591.91]]
  }
  if(zipper&&id===11152&&!next&&abs(x-356.26)<.04)points=original.slice(2,-2).concat([-406,62])
  // W 91st ends at Riverside Park. Follow the right-hand curb
  // into the uptown lane, clear of opposing traffic and the path.
  if(zipper&&id===5370&&!next&&abs(x+2393.27)<.04){
   Object.assign(r,{node:-94052,next:14478,stop:18.47,corner:1,entry:8.09111,arc:true,planned:true,bendLeg:1})
   arc=[[x,z],[-2437.87,-7663.1],[-2454.584,-7662.209],[-2456.14,-7662.281],
        [-2457.65,-7662.66],[-2459.056,-7663.331],[-2460.3,-7664.268],[-2461.335,-7665.432],
        [-2462.118,-7666.778],[-2462.619,-7668.253],[-2462.817,-7669.798]]
  }
  if(zipper&&id===12244&&next===14478){r.node=-94052;r.stop=10.68}
  // The E 48th Street service spur returns under the FDR ramp
  // and joins E 49th westbound. Keep the tight loop separate from
  // the eastbound approach until the northern tangent is free.
  if(zipper&&id===14464&&node===5874&&!next&&abs(x-822.41)<.04){
   Object.assign(r,{next:14443,stop:17.36,corner:1,entry:6.80483,arc:true,planned:true,bendSpeed2:11.56})
   arc=[[x,z],[814.569,-4373.088],[813.797,-4372.656],[812.958,-4372.375],
        [812.081,-4372.255],[811.197,-4372.298],[810.337,-4372.506],[809.53,-4372.869],
        [808.804,-4373.375],[808.185,-4374.007],[807.694,-4374.743],[807.348,-4375.558],
        [807.159,-4376.422],[807.134,-4377.307],[807.273,-4378.181],[807.572,-4379.013],
        [808.02,-4379.776],[808.602,-4380.443],[809.297,-4380.99],[810.082,-4381.399]]
  }
  if(zipper&&id===14470&&next===14443){r.node=5874;r.stop=6.23}
  if(zipper&&id===14440&&node===5873&&!next&&abs(x-816.81)<.04){
   Object.assign(r,{next:14472,stop:6,corner:-1,entry:4.72732,arc:true,planned:true})
   arc=[[x,z],[820.477,-4389.957],[821.048,-4390.581],[821.563,-4391.252],
        [822.017,-4391.965],[822.408,-4392.716],[822.731,-4393.498],[822.984,-4394.305],
        [823.167,-4395.131],[823.276,-4395.97]]
  }
  if(zipper&&id===14472&&!next&&abs(x-822.87)<.04){
   Object.assign(r,{node:4668,next:7381,stop:27.86,corner:-1,entry:9.03085,arc:true,planned:true})
   arc=[[x,z],[826.528,-4433.673],[826.602,-4435.99],[826.427,-4438.3],
        [826.004,-4440.579],[825.338,-4442.799],[824.437,-4444.934],[823.311,-4446.96],
        [821.974,-4448.853],[820.441,-4450.591],[818.73,-4452.154],[816.86,-4453.524],
        [814.854,-4454.684],[812.734,-4455.622],[810.526,-4456.326],[808.255,-4456.789],
        [805.948,-4457.004],[803.63,-4456.97]]
  }
  if(zipper&&id===7381&&next===4975)arc=[[x,z],[782.14,-4455.49]]
  if(zipper&&id===13145&&node===4668)r.stop=17.41
  // At E 23rd the frontage road and the main street meet Avenue C
  // on opposite sides of the same refuge. A driver must clear the
  // second throat before either of the side approaches can set off.
  if(zipper&&id===113&&node===124&&!next&&abs(x-1012.96)<.04){
   Object.assign(r,{next:15035,stop:18.47,corner:1,entry:5.00507,arc:true,planned:true,farEdge:20.41})
   arc=[[x,z],[1100.726,-2388.676],[1101.671,-2388.682],[1102.613,-2388.592],
        [1103.54,-2388.404],[1104.443,-2388.122],[1105.312,-2387.748],[1106.137,-2387.286],
        [1106.911,-2386.741],[1107.624,-2386.12],[1108.269,-2385.428],[1108.839,-2384.674],
        [1109.329,-2383.864],[1109.732,-2383.009]]
  }
  if(zipper&&id===8893&&!next&&abs(x-1023.1)<.04){
   Object.assign(r,{node:124,axis:'X',signal:true,next:15035,stop:11.04,corner:1,entry:20.41351,arc:true,planned:true,bendLeg:1})
   arc=[[x,z],[1098.4,-2377.82],[1107.788,-2375.171],[1109.073,-2374.759],
        [1110.325,-2374.257],[1111.539,-2373.669],[1112.709,-2372.997],[1113.829,-2372.244],
        [1114.893,-2371.414],[1115.895,-2370.512],[1116.832,-2369.541]]
  }
  if(zipper&&id===4156&&node===124)r.farEdge=25.52
  // The two Fifth Avenue lanes divide in front of Worth Square.
  // Continue the east lane onto Broadway. A right turn from W 24th
  // joins the west lane beyond the island and southern zebra.
  if(zipper&&id===10461&&node===2337&&!next&&abs(x+314.76)<.04){
   Object.assign(r,{next:2413,stop:34.99,corner:1,entry:8.81496,arc:true,planned:true,farEdge:5.41,box:true})
   arc=[[x,z],[-307.204,-2387.955],[-305.511,-2387.928],[-303.857,-2387.562],
        [-302.31,-2386.872],[-300.934,-2385.885],[-299.783,-2384.642],[-298.905,-2383.194],
        [-298.335,-2381.599],[-298.097,-2379.922]]
  }
  if(zipper&&id===11011&&next===11012&&abs(x+299.76)<.04){
   Object.assign(r,{x:-292.71,z:-2410.94,arc:true,next:94051,node:2337,stream:3773,stop:21.0026,farEdge:6.94,box:true,signal:true})
   arc=[[-292.71,-2410.94],[-292.316,-2405.857],[-292.201,-2404.817],[-292.018,-2403.787],
        [-291.768,-2402.771],[-291.453,-2401.773],[-291.073,-2400.798],[-290.629,-2399.85],
        [-290.125,-2398.933],[-289.563,-2398.051],[-281.36,-2386.08]]
   lane([-281.36,-2386.08,94051,next,0,0,v,[37,54,69,110,96,169,110,209],[],0],owner)
  }
  if(zipper&&id===789&&node===901){r.node=0;r.signal=false;r.stop=0}
  // Leave the protected bicycle channel clear on both sides of
  // W 25th. The two eastern approaches merge before the far zebra.
  if(zipper&&id===-269628&&abs(x+303.18)<.04)arc=[[x,z],[-295.9,-2467]]
  if(zipper&&id===-138556&&abs(x+306.3)<.04)arc=[[x,z],[-297.05,-2466.88]]
  if(zipper&&id===-131861&&!next&&abs(x+299.51)<.05){
   Object.assign(r,{next:11011,x:-297.05,z:-2466.88})
   arc=[[-297.05,-2466.88],[-292.71,-2410.94]]
  }
  if(zipper&&id===3773&&node===2337){r.box=true;r.stop=13.95}
  // The two divider polygons under Second Avenue are on the Queens–
  // Midtown ramp. The surface lanes stay on the bridge between 37 and
  // 36. Carry the measured offsets to consecutive street centrelines.
  let deckSlot
  if(zipper&&x>460&&x<511&&z> -3486&&z< -3220){
    const index=id<0?Math.floor(-id/65536):0
    const major=id<0?-id-index*65536:id
    deckSlot=secondSpan.get(major)
    if(deckSlot){
      const [X,Z,U,V,following]=deckSlot
      const side=index===1?-1:index===2?1:index===4?2:0
      const at=(u,v)=>[u+side*3.11,v-side*.198]
      if(major===15666||major===15313)r.overTunnel=true
      if(index){
        const drop=major===15801&&index===4||major===15566&&index===2
        r.next=drop?0:-following-index*65536
      }
      arc=[major===15671?[x,z]:at(X,Z),
           major===15566&&index===1?[485.41,-3231.59]:at(U,V)]
      if(major===14100||major===15801)r.box=true
    }
  }
  if(zipper&&id===8338&&!next&&abs(x-554.79)<.06){
    r.next=7144;r.stop=18.46
    arc=[[x,z],[526.37,-3475.31],[519.18,-3475.10],[501.35,-3475.83],[487.92,-3476.14],[472.6,-3475.32]]
  }
  if(zipper&&id===7680&&!next&&abs(x-545.15)<.06){
    r.next=9229;r.stop=17.89
    arc=[[x,z],[518.45,-3317.3],[510.27,-3317.25],[497.63,-3318.3],[482.97,-3318.22]]
  }
  // One-way E 39th crosses both carriageways of Park. Continue the
  // westbound channel through the median, merging the second northbound
  // lane upstream of the crossing instead of ending it in the junction.
  if(zipper&&id===15209&&!next&&abs(x+53.3)<.04){
   Object.assign(r,{node:3726,signal:true,next:15203,axis:'X'})
   arc=[[x,z],[-72.26,-3595.14]]
  }
  if(zipper&&id===15462&&next===15209&&node===3726){
   arc=[[x,z],[-53.3,-3596.93]];r.stop=11.81
  }
  // Vanderbilt Plaza closes the south leg of E 43rd. Wait behind
  // the northern stripe before swinging west onto the one-way street.
  if(zipper&&id===987&&node===1090&&!next&&abs(x+159.77)<.04){
   Object.assign(r,{next:6213,stop:20.8644,corner:1,entry:9.99248,arc:true,planned:true,farEdge:7.21,dwell:1.5})
   arc=[[x,z],[-154.707,-3926.15],[-154.747,-3924.683],[-155.073,-3923.252],[-155.674,-3921.913],
        [-156.525,-3920.718],[-157.595,-3919.712],[-158.84,-3918.936],[-160.214,-3918.419],[-161.662,-3918.182]]
  }
  // W 162nd, between the two legs of St Nicholas. The original
  // survey ends at each diagonal. Feed the eastbound turn onto
  // the service road and cross Amsterdam on the next green.
  if(zipper&&id===7719&&!next&&abs(x+2505.58)<.04){
   Object.assign(r,{node:4752,next:14039,stop:14.23,corner:1,entry:4.99636,arc:true,planned:true})
   arc=[[x,z],[-2430.379,-13402.585],[-2429.332,-13402.597],[-2428.291,-13402.491],
       [-2427.269,-13402.267],[-2426.278,-13401.93],[-2425.332,-13401.482],[-2424.443,-13400.931],
       [-2423.622,-13400.282],[-2422.879,-13399.545]]
  }
  if(zipper&&id===14039&&node===268&&abs(x+2426.22)<.04){
   Object.assign(r,{axis:'X',next:239,stop:18.83,corner:-1,entry:1,arc:true,planned:true,farEdge:7.78})
   arc=[[x,z],[-2411.5,-13386.889],[-2410.824,-13386.218],[-2410.078,-13385.626],
       [-2409.27,-13385.121],[-2408.41,-13384.71],[-2407.51,-13384.398],[-2406.581,-13384.189],
       [-2405.634,-13384.085],[-2404.682,-13384.087],[-2400.392,-13384.339]]
  }
  if(zipper&&id===239&&next===240&&abs(x+2401.39)<.04){
   Object.assign(r,{node:-94050,stop:7.19,next:94050})
   arc=[[x,z],[-2376.0336,-13385.7672]]
   // The right turn from the other diagonal enters halfway down
   // the block. Keep a separate conflict point on the shared exit.
   const [X,Z]=arc[1]
   lane([X,Z,94050,next,1,0,v,[(-2333.15-X)*10,(-13388.24-Z)*10],[],0],owner)
  }
  if(zipper&&id===9234&&!next&&abs(x+2352.58)<.04){
   Object.assign(r,{node:-94050,next:94050,bendLeg:1,stop:13.96,corner:1,entry:5.22267,arc:true,planned:true})
   arc=[[x,z],[-2353.18,-13332.9],[-2379.187,-13365.959],[-2379.688,-13366.686],
       [-2380.094,-13367.47],[-2380.398,-13368.3],[-2380.595,-13369.161],[-2380.681,-13370.04],
       [-2380.657,-13370.922],[-2380.521,-13371.795],[-2380.277,-13372.644],[-2377.178,-13381.31],
       [-2376.753,-13382.271],[-2376.192,-13383.16],[-2375.508,-13383.958],[-2374.715,-13384.648],
       [-2373.83,-13385.215],[-2372.872,-13385.647],[-2371.862,-13385.935],[-2370.82,-13386.073]]
  }
  if(zipper&&soho&&(id===1269||id===3476))arc=soho.feeder?.(r)||arc
  if(soho&&(id===5078||id===6771||id===3434))arc=soho.archiveArc(id,x,z)||arc
  if(arc){
    a=arc[0][0];b=arc[0][1]
    for(let i=1;i<arc.length;i++)add(arc[i][0],arc[i][1])
  }else for(let i=0;i<points.length;i+=2){
   add(x+points[i]*.1,z+points[i+1]*.1)
  }
  function add(u,w){
   const d=hypot(u-a,w-b)
   if(d>.02){
    r.legs.push({x:a,z:b,dx:(u-a)/d,dz:(w-b)/d,length:d,start:r.length})
    r.length+=d
   }
   a=u;b=w
  }
  if(!r.length)return
  if(r.corner)r.bendAt=r.bendLeg!=null?r.legs[r.bendLeg].start+r.legs[r.bendLeg].length:r.legs[0].length
  r.endX=a;r.endZ=b
  if(zipper&&node===3726&&r.axis==='Z'&&abs(a+54)<3){chord(r);r.stop=12.05}
  if(zipper&&node===2964&&r.axis==='Z'&&abs(a+72)<3)r.stop=12.6
  // The authored street survey replaces the two turns onto Crosby.
  // The receiving corridor is 48 to 79 m long and streams as a unit.
  if(soho&&(id===5975||id===8167)&&abs(a-238)<1.3)r.sohoCrosby=true
  // At these oblique junctions the lane ribbons intersect before the
  // CSCL centreline node. Use the first shared asphalt as the conflict
  // limit, retaining the same road coordinates, route ids and signals.
  // The Canal fork converges at ~20°. At the original six-metre line a
  // stopped car was already in the path of the through lane.
  if(node===4174&&abs(a-527)<3&&abs(b-395)<4&&(id===9958||id===11697))r.stop=18.3
  // Broadway at the south end of Verdi Square. The through centreline
  // is split at both ends of the median, without a cross-street node
  // on the other approach. Share the existing lock in the south, and
  // a local merge reservation at the north tip of the median.
  if(id===1201&&!node&&next===13620&&abs(a+1938.18)<.3&&abs(b+6034.32)<.3){
   r.node=1313;r.stop=7.4
  }
  if((id===13734||id===7850)&&!node&&abs(a+1937.6)<2&&abs(b+6065)<2){
   r.node=-13734;r.stop=10.8
  }
  if(!node&&id===9313&&abs(a-501.5)<.1){r.node=3897;r.stop=11.2;r.signal=true}
  if(!node&&id===6982&&abs(a+637)<.1){r.node=1804;r.stop=12.1;r.signal=true}
  // Henry Street meets the middle of the Grand Street bus segment.
  // Retain its stop coordinates and give the through traffic priority.
  if(!node&&id===11641&&abs(a-1921.91)<.06){r.node=-11641;r.stop=12.6}
  if(node===3544&&(id===11953||id===12143))r.stop=13.5
  // The southbound Manhattan Avenue bar needs to precede the
  // convergence with Morningside Avenue, including a bus's nose.
  if(node===2416&&id===10643)r.stop=19.5
  // Daytime through traffic on the 14th and 181st Street busways.
  // Check the *directional* lane midpoint so cross traffic remains free.
  const X=(x+a)/2,Z=(z+b)/2
  r.midtown=Z< -2560&&Z> -5380&&X> -1290&&X<326
  r.approach=parent?.id??abs(id)
  // Several islands of a single light-controlled crossing have separate
  // survey nodes, some only 9 m apart. Reserve the whole crossing before
  // entering. Otherwise stopped drivers can each own one third of it.
  if((r.node===3151||r.node===1313||r.node===2788||r.node===386)&&
      abs(a+1935)<15&&abs(b+6047)<15){
   r.node=1313;r.box=true;r.signal=true
   if(r.axis==='Z')r.stream=node===386?331:b<z?1201:3624
  }
  if((r.node===4667||r.node===5063||r.node===4010||r.node===3107)&&
      abs(a+2352)<32&&abs(b+4733)<12){
   r.node=4667;r.box=true;r.signal=true
   if(r.axis==='Z')r.stream=b<z?7380:5307
  }
  // At paired one-way throats of the same median, allow the separated
  // through paths together. Queue on the outer approach bar instead of
  // trapping two opposing drivers between the short internal nodes.
  if((node===3355||node===2735)&&abs(a+875)<10&&abs(b+11580)<12){
   r.node=3355;r.box=true;r.stream=3355
  }
  if((node===253||node===1834)&&abs(a+2430)<7&&abs(b+13837)<15){
   r.node=253;r.box=true;r.signal=true
   if(r.axis==='Z')r.stream=253
  }
  if((node===808||node===809)&&abs(a+14)<17&&abs(b-293)<12){
   r.node=809;r.box=r.storage=true;r.signal=true
   if(r.axis==='X')r.stream=809
  }
  // St Nicholas and Frederick Douglass cross at a shallow angle 12 m
  // north of W 121st. Two mapped intersections and the unsplit diagonal
  // overlap form one junction. Reserve through to the far bar, allowing
  // both directions of the same avenue to move together.
  if(abs(a+1646)<24&&abs(b+10160)<22&&(node===216||node===3462||
     id===10234||id===7711||id===10726||id===3317)){
   r.node=3462;r.box=true;r.signal=true
   r.stream=id===5417||id===10234||id===3317||id===10235?5417:
     id===9777||id===7711||id===10726||id===7712?9777:10737
   if(!node)r.stop=id===3317||id===10726?22.7:.25
  }
  r.yielding=node===4174||node===4126||node===2833||node===5470||node===4683||r.node===-13734
  if(zipper&&(r.node===4752||r.node===-94050||r.node===-94052||r.node===-94053||r.node===4668||r.node===5874||r.node===124))r.yielding=true
  if(zipper&&r.node===268&&r.axis==='Z'&&abs(a+2401)<10)r.stream=4220
  if(node===5470)r.stream=id===12591?12591:13037
  if(node===4683)r.stream=id===10674?10674:11218
  r.busway=abs(a-x)>2.5*abs(b-z)&&(X> -1389&&X<371.3&&abs(Z+1620+.064*(X+18))<10||
    X> -2968.6&&X< -2499.7&&abs(Z+14927.9+.064*(X+2774))<8.5)
  // Surveyed West Street crossings to Little Island and the
  // greenway. Test each actual lane against the transverse, including
  // opposite carriageways and generated parallels. Some stop bars are
  // one short survey segment upstream of the pavement crossing.
  if(x>-2445&&x< -87&&z<2001&&(z> -2810||x< -2190&&z> -4950)){
   for(const [X,Z,U,V,direction] of hudsonCrossings)for(const p of r.legs){
     if(direction&&abs(p.dz)<.64)continue
     const cross=(U-X)*p.dz-(V-Z)*p.dx
     if(abs(cross)<17)continue
     const along=((p.x-X)*p.dz-(p.z-Z)*p.dx)/cross
     const s=((U-X)*(Z-p.z)-(V-Z)*(X-p.x))/cross
     if(along<0||along>1||s<0||s>=p.length)continue
     if(direction){
       if(p.dz*direction<0){
         ;(r.westExit??=[]).push(p.start+s)
         continue
       }
     }
     // North of the Yards and at the 30th Street promenade the
     // survey nodes can sit on the new zebra itself. Keep both the
     // reservation line and the tail clearance at the painted bar.
     if(direction||Z< -2700){
       r.westPair=true
       if(r.node&&r.axis==='Z'&&r.length-p.start-s<21){
         r.signal=true
         r.stop=max(r.stop,r.length-p.start-s+4.6)
       }
     }
     ;(r.westBars??=[]).push(p.start+s-4.6)
     break
   }
  }
  // The short access road runs diagonally against the avenue. Release
  // it across both carriageways on the crosstown phase.
  if(r.node===3878&&id===5006){
   r.signal=true;r.axis='X'
   // Gansevoort's short zebra across the slip lane is 53.1 m
   // upstream of that signal. Its sight line is with the other
   // West Street markings. Hold 4.60 m before the surveyed centre.
   r.westBars=[12.1434]
  }
  if((r.node===3878&&r.id!==5006)||r.node===907){r.signal=true;r.axis=id===8267?'X':'Z'}
  // A short crosstown approach sometimes continues from one
  // carriageway to the next. Release both directions as a single box.
  if(r.node===958||r.node===5302||r.node===2||r.node===3436||r.node===4315||r.node===2241){
   r.node=r.node===5302?958:r.node===3436?2:r.node===2241?4315:r.node
   r.box=true;r.signal=true;r.stream=r.axis==='X'?-r.node:r.node
   if(r.westBars)r.stop=max(r.stop,r.length-max(...r.westBars))
  }
  if(r.node===5862||r.node===5861||r.node===192||r.node===3698||
     r.node===3221||r.node===3220||r.node===1009||r.node===1683||r.node===4355||r.node===5193){
    r.node=r.node===5862?5861:r.node===3698?192:r.node===3221?3220:r.node===1683?1009:r.node===5193?4355:r.node
    r.box=true;r.signal=true;r.stream=r.axis==='X'?-r.node:r.node
    if(r.westBars&&r.length-max(...r.westBars)<29)r.stop=max(r.stop,r.length-max(...r.westBars))
  }
  // West 43rd and 12th Avenue. The crosstown lane crosses the
  // second carriageway within one clearance interval.
  if((r.node===2157||r.node===5232)&&abs(r.endX+2323)<17&&abs(r.endZ+3781)<4){
   r.node=2157;r.signal=r.storage=r.box=true;r.stream=r.axis==='X'?2157:5232
  }
  if(r.node===2457||r.node===4751){
   // Pike Slip meets the diagonal lanes under the Manhattan Bridge.
   // The short survey chords split the through street at both islands.
   r.node=2457;r.box=true;r.signal=true
   r.axis=id===15862?'Z':'X'
   r.stream=id===15862?15862:2457
  }
  if(r.node===3956){r.signal=true;r.axis=id===15882?'X':'Z'}
  // At the Gansevoort and Liberty crossings the next signal is
  // within a coach length of the stripe. Hold late entries back.
  if(r.node===5573&&r.axis==='Z'){
    r.signal=true
    if(r.westBars)r.stop=max(r.stop,r.length-max(...r.westBars))
  }
  if(r.approach===7027||id===15110)r.westLead=3.54
  const bike=cycleSignals[id]
  if(bike&&z>925&&z<2600){
   r.bikeSignal=bike;r.signal=true;r.axis='X'
   if(bike[1])r.stop=max(r.stop,r.length+bike[1])
  }
  r.from=[];r.target=null
  if(parent){
   r.parallel=true
   // Leave both through lanes open to other traffic at the Met.
   // Merge on the straight, then pull in one lane to the stop.
   if(zipper&&(id===-77878||id===-77828)&&x> -600&&x< -580&&z< -6960&&z> -7050){
     r.museumLane=parent;parent.service=true
     if(id===-77828)r.next=-77989
   }
   const madison=zipper&&id===-65536-parent.id&&x> -321&&x< -230&&z< -3825&&z> -5200&&madisonService.has(parent.id)
   if(madison||zipper&&terminal&&arc||id< -5*65536){r.transit=parent;r.speed=8.7;parent.service=true;r.longOK=longLanes.has(parent.id)}
   if(madison){
     // Retain the surveyed commercial calls in the outer loading lane.
     // Release ordinary parking on this side of the avenue.
     for(const q of parent.parked){
       if(!q.commercial&&(q.x-parent.x)*.99803208-(q.z-parent.z)*.06270541>5)q.valid=q.fits=false
     }
   }
  }
  // The arriving passenger lane gives way before the transit section.
  // Through buses enter the reserved channel after crossing 42nd.
  if(zipper&&id===-81583&&next===-68330&&abs(x+227.65)<.06)r.next=0
  // The second southbound lane from 60th to 34th on Fifth is reserved
  // for passing buses. Keep through cars out of that channel. The local
  // M services still use the outside channel with their surveyed berths.
  // With the merge planner active the incoming traffic moves one lane
  // left over the final 30 m of the approach at Grand Army Plaza.
  if(zipper&&id<0&&x> -487&&x< -350&&z> -5345&&z< -3260&&r.legs[0].dz>.98){
   if(id===-77921&&next===-81490&&abs(x+485.45)<.06)r.next=0
   else if((id===-81490||id> -65536)&&abs((x+83.56286)*.99803208-(z+3912.32479)*.06270541+313.25)<1.19)
     r.closed=true
  }
  // The outside lane turns into the Chelsea access road. A 9.10 m
  // radius tangent joins the southbound highway to the surveyed slip.
  // The give-way line belongs upstream of the two-way cycle path.
  if(id===-81421&&node===6093&&abs(r.endX+1802.44)<.08){
   bend(r,[id,0,15879,856,1,-116,-245,-82,-162,-56,-77,-38,10,-29,98,-29,187,-37,276,-54,363,-80,449,-114,531,-155,610])
  }
  if(id===15879&&next===15868&&abs(x+1799.63)<.08){r.node=-15879;r.stop=5.51;r.arc=true}
  // The wide midblock crossing links Bryant Park and the north side
  // of 42nd. Measure each approach along its own oblique centerline.
  const bryant=(id===2830||id===2827)&&x> -600&&x< -485&&abs(z+3808)<14
  const theatre=(id===12300||id===12303||id===-339983)&&x> -1158&&x< -1061&&abs(z+3771)<12
  // Grand Central has two exceptionally broad crossings. Stop each
  // direction at its actual upstream bar and reserve the whole arm,
  // including the two short Park Avenue chords under the deck.
  if(x> -235&&x< -22&&z> -3848&&z< -3821){
   const origin=r.approach
   if(origin===14267||origin===14386||origin===14385||origin===7801){
     const plaza=origin===14267||origin===14386,east=origin===14267||origin===14385
     const end=(r.endX+83.56285855)*.99803207957-(r.endZ+3912.32478862)*.06270540765
     const line=plaza?east?-80.04:-53.22:east?-12.67:14.14
     const exit=plaza?east?-54.8:-77.71:east?11.95:-9.04
     r.node=plaza?4200066:337;r.signal=true;r.axis='X'
     r.stop=Math.abs(end-line);r.markedEnd=Math.abs(end-exit)
   }
   if(origin===9581&&r.node===337){r.node=0;r.signal=false;r.stop=0}
  }
  if(bryant||theatre){
   const p=r.legs[0],X=bryant?-536.8234:-1114.7322,Z=bryant?-3807.3664:-3771.0308
   const crossing=(X-p.x)*p.dx+(Z-p.z)*p.dz
   const bar=bryant?(id===2830?8.79:15.43):(id===12300?8.94:9.11)
   r.node=bryant?4200536:4201115;r.signal=true;r.axis='X';r.stop=r.length-crossing+bar
   // A midblock stripe ends before the far limit of the survey lane.
   r.markedEnd=crossing-r.length+(bryant?6.67:5.11)
  }
  if(id===-77939&&transverse?.bends){
   const join=transverse.bends.get(id)
   if(join&&join[1]===((Math.round(x*100)*37+Math.round(z*100))&65535))bend(r,join)
  }
  roads.set(id,r);owner.push(r)
  for(let i=0;i<stalls.length;i+=3){
   const q=make(r.rand,false,false),heading=stalls[i+2]*.001
   q.x=x+stalls[i]*.1;q.z=z+stalls[i+1]*.1
   const stall=window.East52?.bay(id,q.x,q.z)
   if(stall){
    // Commercial dispatch is keyed to the archived centre, before
    // moving the actual body to the protected lane's floating bays.
    q.stallCode=(Math.round(q.x*100)*37+Math.round(q.z*100))&65535
    q.x=stall[2];q.z=stall[3]
   }
   q.dx=sin(heading);q.dz=-cos(heading)
   // Worth Square is a pedestrian surface. Keep the vehicle at the
   // old shared-street alignment out of the walk and cycle channels.
   const loadingZone=id===9047&&abs(q.x+317.56)<.04&&abs(q.z+2409.18)<.04||
      q.x>=-2173&&q.x<=-2164&&q.z>=-6834&&q.z<=-6791
   const busRed=q.z< -3781&&q.z> -3805&&(
    (id===12383||id===12384)&&q.x> -827&&q.x< -717||
    (id===2829||id===2830)&&q.x> -686&&q.x< -589||
    bryant&&abs(q.x+536.82)<12.27)||
    q.z> -3841&&q.z< -3816&&(id===14267||id===14385||id===7800||id===11919&&i!==6)
   const sohoLane=soho&&((id===3434||id===5078)&&q.x>163&&q.x<167&&q.z> -545&&q.z< -385||
     id===5077&&abs(q.x-153.69)<.4&&abs(q.z+584.55)<.4)
   const museumBay=zipper&&(id===12292&&i===3||id===12296&&i<6)&&q.x< -573&&q.x> -605
   q.fits=!loadingZone&&!busRed&&!sohoLane&&!museumBay&&!(century&&i===3)&&!clearParkBay(id,q.x,q.z)&&(fleet.validParking?.(q)??true)
   q.valid=q.fits&&!k.docks?.conflict(q)
   parkedLook(r,q)
   r.parked.push(q);parked.add(q)
  }
  if(century)centuryParking(r,id===15396)
  if(zipper&&soho&&id>0&&z>201&&z<392&&x> -360&&x<392){
   const row=soho.inside?.(r)
   if(row){
    lane(row,owner,r)
    const inner=roads.get(-id)
    if(inner)inner.canal=true
   }
  }
  // The rightmost lane folds into the middle after E 36th. One more
  // merges upstream of E 34th, using the same car-following reservations
  // on both channels as the wider sections of the avenue.
  if(deckSlot&&id>0&&id!==15671){
    for(const j of [1,2,4])if(j!==4||id!==15566){
      const shift=(j===1?-1:j===2?1:2)
      lane([deckSlot[0]+shift*3.11,deckSlot[1]-shift*.198,-id-j*65536,0,flags,stop,v,original,[],node],owner,r)
    }
  }
  // Negative IDs are passenger lanes, never new bus routes or curb space.
  if(id===15757&&node===1918&&next===15429&&abs(x+1329.7)<.06){
    lane([-1323.9,-5092.5,-id,1882,flags,stop,v,points,[],node],owner)
  }
  // Northbound Eighth has a clear second channel east of the survey
  // line, outside the protected cycle lane and the curbside bays.
  if(id>0&&eighth){
    lane([x+3.26,z-.20864,-id,-next,flags,stop,v,points,[],node],owner)
  }
  // Southbound Fifth and Seventh. Roadbed, cycle stripes, docks and
  // parked cars checked at 48 cm intervals. Stay east of Seventh's
  // west curb at 44th and west of Fifth's curbside bus stops.
  if(id>0&&r.axis==='Z'&&v===101&&b>z+65&&b<z+91&&abs(a-x)<10&&z< -2800){
   const u=x-.064*z
   const off=z> -5230&&abs(u+144)<3.5?-3.24:z> -4110&&abs(u+731)<6?2.95:0
   if(off)lane([x+off,z-.064*off,-id,-next,flags,stop,v,points,[],node],owner)
  }
 }
 // Compress positions relative to the archived lane's metre origin. A
 // stale lane table can never add traffic at an unrelated reused ID.
 function bend(r,row){
  const x=r.endX,z=r.endZ
  const X=x+row[5]*.01,Z=z+row[6]*.01
  let last=r.legs.length-1
  const p=r.legs[last-1]
  if(p&&r.legs[last].length<4.1){
   const u=X-p.x,v=Z-p.z
   if(abs(u*p.dz-v*p.dx)<.016&&u*p.dx+v*p.dz<p.length)last--
  }
  const a=r.legs[last]
  const cut=hypot(X-a.x,Z-a.z)
  // Delayed data must never shift a car already leaving the junction.
  if(cut<2||cut>a.length||r.vehicles.some(q=>q.s>a.start+cut))return
  const bar=r.length-r.stop
  r.legs.length=last+1
  r.length=a.start+cut;a.length=cut
  r.bendAt=r.length;r.arc=true;r.corner=row[4];r.planned=true
  r.entry=row[3]*.01;r.next=row[2];r.endX=X;r.endZ=Z
  // Two eastbound feeders end in the realigned CPW lane. Carry the
  // last few decimetres through the bend with matching tangents.
  const west=r.id===4776&&r.next===12393?.53518:r.id===2998&&r.next===12343?.24883:0
  for(let i=7;i<row.length;i+=2){
   let u=x+row[i]*.01,v=z+row[i+1]*.01
   if(west){
     const t=(i-5)/(row.length-7),d=west*t*t*(3-2*t)
     u+=.99803207957*d;v-=.06270540765*d
   }
   const dx=u-r.endX,dz=v-r.endZ,d=hypot(dx,dz)
   r.legs.push({x:r.endX,z:r.endZ,dx:dx/d,dz:dz/d,start:r.length,length:d})
   r.length+=d;r.endX=u;r.endZ=v
  }
  r.stop=r.length-bar
 }
 // A work truck replaces one legal-size curb footprint only after the
 // compiler has checked its entire extended envelope on the current map.
 // Preserve the road seed so moving traffic never changes with the trim.
 function commercial(q,row){
  if(!q?.valid||(q.stallCode??((Math.round(q.x*100)*37+Math.round(q.z*100))&65535))!==row[1])return
  const shell=row[3],spec=fleet.patterns[shell]
  if(!spec)return
  const seed=Math.floor(q.spin*223.4),van=shell===5,parcel=shell===12
  const candidate={...q,bed:null,shell,model:van?5:6,len:spec[0],width:spec[1],height:spec[2],radius:.391}
  // The hotel loading strip is on the *north* curb, behind the red
  // lane. Retain the same dispatch, livery and driver at that strip.
  if(row[0]===11919&&row[1]===22398){
   candidate.x=28.92601;candidate.z=-3850.72723
   candidate.dx=-.99803208;candidate.dz=.06270541
  }
  if(k.docks?.conflict(candidate)||fleet.validParking?.(candidate)===false)return
  const color=parcel?[0x402d24,0x26354c,0xe9e6d9,0xe2e4dd][seed%4]:
   [0xe7e7e3,0xe5e4de,0xcccdc7,0xeeeae1,0xe4e3d8,0xbabbbf,0xf3f2ed,0xeeeae9][seed%8]
  const plate=parcel?(seed%4<2?[4,9][seed%2]:[2,7,12][seed%3]):[0,1,2,3,4,5,6,7,9,10,11,12,13][seed%13]
  Object.assign(q,candidate)
  q.parkLook=undefined
  q.tint.setHex(color);q.plate=q.serial=plate;q.commercial=true
  q.package=van?Math.sin(q.spin*13.87+plate*5.27)*.194:0
  q.loading=shell===13||parcel&&seed%3===1||van&&seed%6===2
  if(shell===13&&(plate===1||seed%4===2))q.worker={id:0x5600000+row[0]*64+row[2]}
 }
 // Supplemental stalls have their own seed and real collision bodies. The
 // stored form and finish are part of the measurement, so changing a paint
 // mix can never turn the short hatch next to a hydrant into a long van.
 function fillCurb(r,x,z,a,shell,color,slot){
   // Exchange Place south curb, DOT PS-1G posts on both sides of the
   // bank entrance. Suppress only the four extra stalls on this strip.
   if(r.id===2693&&x>=416.68&&x<=460.45&&abs(z-1959.13+.146*(x-442.085))<.34)return
   const spec=fleet.patterns[shell]
   if(!spec)return
   const seed=Math.imul(r.id,7399031)^Math.imul(slot+9,19349663)^Math.round(x*89)^Math.round(z*971)
   const rand=random(seed),q=make(rand,false,false)
   const stall=window.East52?.bay(r.id,x,z)
   if(stall){x=stall[2];z=stall[3]}
   q.curb=true
   q.x=x;q.z=z;q.dx=sin(a);q.dz=-cos(a)
   q.model=shell>=12?6:shell;q.shell=privateShell(shell,q.spin)
   q.len=spec[0];q.width=spec[1];q.height=spec[2]
   q.radius=q.model===5||q.model===6?.391:q.model===0||q.model===4||q.model===8?.362:q.model===2?.303:.331
   if(shell===4){
     q.serial=yellowIds[Math.floor(rand()*yellowIds.length)];q.plate=8
     q.package*=.27
   }else if(q.model===5||q.model===6){
     q.plate=q.serial=shell===12?(color===0x413228||color===0x233c58?4:7):[0,2,5,6,9,10,12,13][Math.floor(rand()*8)]
     q.package*=q.model===5?.194:0
     q.commercial=true;q.loading=shell===13||shell===12&&rand()<.29||shell===5&&(seed&7)===3
     if(shell===13&&rand()<.71)q.worker={id:0x6600000+r.id*64+slot}
   }
   q.tint.setHex(color)
   q.fits=fleet.validParking?.(q)??true
   if(!q.fits)return
   // Very slow connections may deliver the overlay after a manual spawn.
   // Do not materialize a parked car around an occupied passenger seat.
   const car=k.playerCar||k.parkedCar
   if(car?.active&&abs(x-car.x)<9&&abs(z-car.z)<9&&playerOccupies(q,car))return
   q.valid=!k.docks?.conflict(q)
   parkedLook(r,q)
   r.parked.push(q);parked.add(q)
 }
 function fillCurbs(owner){
   if(!curbData||owner.curbs)return
   owner.curbs=true
   for(const r of owner){
     if(r.id<=0||r.closed||r.id>=93000&&(!r.soho||k.legacyGreene))continue
     curbData.each(r,fillCurb)
   }
 }
 function installCurbs(rows){
   if(destroyed||!rows)return
   curbData=rows
   invalidateNearby()
   for(const owner of owners.values())fillCurbs(owner)
 }
 // Use the very same suspension pose as the open box body. The handler's
 // feet are 84 cm inside the threshold on the unobstructed half of the
 // deck. Mirroring is keyed to the plate just like the cargo mesh.
 function loaders(time,emit,range){
  const radius=min(range,eco?55:88)
  for(const q of parked){
   const o=q.worker
   if(!o||!q.valid||(q.x-eye.x)**2+(q.z-eye.z)**2>(radius+3)**2)continue
   const m=q.bed?.matrix.elements
   if(!m)continue
   const x=(q.plate+1)%5<2.5?.432:-.406,y=.924,z=2.815
   o.x=m[12]+m[0]*x+m[4]*y+m[8]*z
   o.y=m[13]+m[1]*x+m[5]*y+m[9]*z
   o.z=m[14]+m[2]*x+m[6]*y+m[10]*z
   o.dir=atan2(m[8],m[10])
   if((o.x-eye.x)**2+(o.z-eye.z)**2<radius*radius)emit(o)
  }
 }
 function stand(r,row){
  const [id,checksum,index,offX,offZ,a,key,relief]=row
  if(key<0||key>=yellowIds.length)return
  if(((Math.round(r.x*100)*37+Math.round(r.z*100))&65535)!==checksum)return
  const x=r.x+offX*.01,z=r.z+offZ*.01,slot=r.parked[index]
  if(index>=0&&(!slot?.valid||hypot(slot.x-x,slot.z-z)>.04))return
  // Use a separate sequence. New curb spaces must never advance the
  // stream of moving vehicles belonging to their road.
  const rand=random(id*371711+key*371+offX-offZ)
  const q=make(rand,false,false),choice=rand()
  const rowSet=standData.get(id)
  // The stand survey reserves the largest van's footprint at every
  // stop. Each row is stored in curb order. Alternate the lower sedan
  // and crossover, with the van and EV in the longer queues.
  if(fleet.patterns[15]&&rowSet.length>1){
    const index=rowSet.indexOf(row)%4
    q.shell=index<2?((id&1)===index?4:15):((id>>1&1)===index-2?10:11)
  }else q.shell=!fleet.patterns[11]?4:choice<.27?10:choice<.43?11:choice<.73&&fleet.patterns[15]?15:4
  q.model=4;q.serial=yellowIds[key];q.plate=8
  const spec=fleet.patterns[q.shell]
  q.len=spec[0];q.width=spec[1];q.height=spec[2];q.radius=q.shell===15?.331:.362
  q.tint.setHex([0xffad01,0xffb814,0xffb000,0xfeb409,0xffae05][key%5])
  q.package=.04+.261*rand()
  q.x=x;q.z=z;q.dx=sin(a*.0001);q.dz=-cos(a*.0001)
  q.fits=fleet.validParking?.(q)??true
  if(!q.fits||k.docks?.conflict(q))return
  q.valid=true;q.stand=true;q.waiting=!relief
  if(row.length>=12){
   q.post={x:r.x+row[8]*.01,z:r.z+row[9]*.01,yaw:row[10]*.0001,arrow:row[11],relief}
   taxiPoles.add(q.post)
  }
  if(slot){parked.delete(slot);r.parked[index]=q}
  else r.parked.push(q)
  parked.add(q);taxiRanks.add(q)
 }
 function extend(owner){
  if(owner.extended||!entries.size)return
  owner.extended=true
  for(const r of owner){
   if(r.id<0)continue
   const list=entries.get(r.id),rule=controls.get(r.id),curve=transverse?.bends?.get(r.id)||corners.get(r.id),jobs=curbWork.get(r.id)
   const ranks=standData.get(r.id)
   if(!list&&!rule&&!curve&&!jobs&&!ranks)continue
   const check=(Math.round(r.x*100)*37+Math.round(r.z*100))&65535
   if(rule&&rule[1]===check){
    if(rule[2]&&!r.overTunnel){
     // Keep all independent curb slots, suppress moving traffic on an
     // overlapping survey duplicate or an obstructed ground surface.
     for(const q of [r,roads.get(-r.id)])if(q){
      q.closed=true
      while(q.vehicles.length)remove(q.vehicles.at(-1))
     }
    }
    if(rule[3]){r.node=rule[3];r.stop=rule[4]*.1}
    if(rule[5])r.next=rule[5]
    if(rule[7]){chord(r);chord(roads.get(-r.id))}
    if(rule[6])for(let i=0;i<r.parked.length;i++){
     if(rule[6]&(1<<i))r.parked[i].valid=r.parked[i].fits=false
    }
   }
   if(!r.closed&&jobs)for(const row of jobs)commercial(r.parked[row[2]],row)
   if(!r.closed&&ranks)for(const row of ranks)stand(r,row)
   if(!r.closed&&curve&&!r.sohoCrosby&&check===curve[1])bend(r,curve)
   if(!list||r.closed)continue
   for(const row of list){
    if(check!==row[1])continue
    const id=-r.id-row[2]*65536,x=r.x+row[5]*.01,z=r.z+row[6]*.01,points=[]
    for(let i=7;i<row.length;i+=2)points.push((row[i]-row[5])*.1,(row[i+1]-row[6])*.1)
    lane([x,z,id,row[3],(r.axis==='X'?1:0)+(r.signal?2:0),r.stop*10,r.speed*10,points,[],r.node],owner,r)
   }
  }
  if(zipper)for(const r of owner)planJoin(r)
 }
 // A lane drop on a long straight has room for a gradual shoulder check
 // and a lateral transfer. Both channels must share a survey record, owner
 // and signal. A tile unload is never interpreted as a change in roadway.
 function planJoin(r){
  if(r.transit||r.museumLane){
   const row=busMerges.get(r.approach),main=r.transit||r.museumLane
   if(!row||row[1]!==((Math.round(main.x*10)*37+Math.round(main.z*10))&65535))return
   const from=row[2]>0?main:r,to=from===r?main:r
   if(from.closed||to.closed||from.legs.length!==1||to.legs.length!==1)return
   const a=from.legs[0],b=to.legs[0],x=b.x-a.x,z=b.z-a.z
   from.busLink={to,start:row[3]*.1,end:row[4]*.1,offset:-x*b.dx-z*b.dz,side:row[2],bus:true}
   return
  }
  if(!r.parallel||r.transit||r.next||r.length<52||r.legs.length!==1||r.speed>12)return
  const slot=Math.floor(-r.id/65536),id=r.approach
  const to=slot<=2?roads.get(id):roads.get(-id-65536*(slot-2))||roads.get(-id)
  if(!to||to.owner!==r.owner||to.closed||!to.next||to.legs.length!==1||to.approach!==id)return
  const a=r.legs[0],b=to.legs[0],x=b.x-a.x,z=b.z-a.z
  if(a.dx*b.dx+a.dz*b.dz<.9996||abs(r.length-to.length)>.8||
     hypot(x,z)>3.48||hypot(r.endX-to.endX,r.endZ-to.endZ)>3.48)return
  const end=min(r.length,to.length)-max(r.stop,to.stop)-7
  const start=max(15,end-30)
  if(end-start<24)return
  r.join={to,start,end,offset:-x*b.dx-z*b.dz,side:b.dx*z-b.dz*x>0?1:-1}
  if(r.id===-77989&&to.metTangent)r.busLink={...r.join,bus:true}
  to.junctionSpace=min(to.junctionSpace||Infinity,start-6.8)
  to.feeds=(to.feeds||1)+1
 }
 // During a merge, the *one* vehicle reserves room in both car-following
 // lists. Only the actual driver is rendered or registered at crossings.
 const joinTargets=[]
 // A regular 40-foot bus can enter the red lane from general traffic
 // and rejoin it where the treatment ends. Preserve a longer vehicle's
 // screened route. Never initiate a transfer halfway through a berth.
 function laneChange(q){
  const r=q.r,j=r.busLink
  if(!j||!q.bus||q.bus.long||q.changing||q.bus.berth||q.s>j.start+.12||
     j.side>0&&q.bus.express)return r.join
  return j
 }
 // NY VTL 1163 specifies a continuous signal through the last 100 ft
 // before a turn. Measure from the bumper to the beginning of the arc,
 // with a small margin for the simulation step and individual drivers.
 function cue(q,side,span){
   if(q.signal!==side){
     q.flashAt=current-(q.fresh?q.flashOffset||0:0)
     q.signal=side
   }
   q.indicating=span
 }
 function turnLamp(q){
   if(q.bus&&typeof buses?.indicator==='function')return buses.indicator(q,current)
   const h=q.reaction
   if(h&&h.alarm!==undefined)return h.alarm?.intensity>0?2:0
   const hazard=h?.hazard,delivery=!q.active&&(q.loading||q.worker)
   const side=hazard||delivery?2:q.active?q.signal:0
   if(!side)return 0
   const now=hazard?current-q.reaction.start:delivery?current+(q.flashOffset||0):current-(q.flashAt||0)
   const cycle=now*(q.flashRate||1.35)
   return cycle-Math.floor(cycle)<.514?side:0
 }
 function finishJoin(q){
  const tr=q.changing
  if(!tr)return
  const a=tr.from.vehicles,i=a.indexOf(tr.proxy)
  if(i>=0)a.splice(i,1)
  q.changing=null
 }
 function prepareJoins(time){
  for(const to of joinTargets)to.request=null
  joinTargets.length=0
  for(let i=0;i<active.length;i++){
   const q=active[i],j=laneChange(q)
   if(!j||q.reaction?.motion||q.s<j.start-14)continue
   cue(q,j.side,j.end-q.s+1.6)
   q.asked??=time;q.intendedLane=j
   if(!j.to.request)joinTargets.push(j.to)
   if(!j.to.request||q.asked<j.to.request.asked)j.to.request=q
  }
  for(const to of joinTargets){
   const q=to.request,r=q.r,j=q.intendedLane
   if(!j||q.s<j.start-(j.bus?1.75:5))continue
   const s=q.s+j.offset
   let free=true
   for(const p of to.vehicles){
    const d=p.s-s,close=d>0?q.speed-p.speed:p.speed-q.speed
    const need=(p.len+q.len)*.5+2.06+max(0,close)*.92
    // A stopped queue may still leave a safe gap at the beginning of
    // the taper. The proxy continues to protect both lanes if the merge
    // pauses before its end. Waiting for all 30 m to clear can deadlock
    // the two drivers side by side at the back of a busy junction.
    if(abs(d)<need||d>=0&&p.speed<.4&&p.s<j.start+need+5){free=false;break}
   }
   // The player's lane is not in to.vehicles. Test the same bumper
   // gap before committing across it, while the merging vehicle can
   // still wait on its original tangent. This avoids a hard stop at
   // the side of a faster through car partway down the taper.
   const car=k.playerCar||k.parkedCar
   if(free&&car?.active){
     const p=to.legs[0],x=car.x-p.x-p.dx*s,z=car.z-p.z-p.dz*s
     const d=x*p.dx+z*p.dz,lateral=abs(x*p.dz-z*p.dx)
     const alignment=car.fx*p.dx+car.fz*p.dz
     if(abs(d)<48&&alignment>.91&&lateral<(car.halfWidth||1)+q.width*.5+.28&&
        abs(car.y-ground(q.x,q.z))<2.1){
       const speed=car.speed*alignment,close=d>0?q.speed-speed:speed-q.speed
       const need=(car.halfLength||2.465)+q.len*.5+2.06+max(0,close)*(d<0?1.38:.92)
       if(abs(d)<need||d>=0&&speed<.4&&s+d<j.start+need+5)free=false
     }
   }
   if(!free)continue
   const proxy={s:q.s,len:q.len,speed:q.speed,proxy:true}
   r.vehicles[r.vehicles.indexOf(q)]=proxy
   q.changing={from:r,proxy,start:s,travel:j.end-q.s,s0:q.s}
   q.r=to;q.s=s;q.asked=undefined
   to.vehicles.push(q);to.request=null
  }
 }
 function turning(q){
  const tr=q.changing,a=tr.from.legs[0]
  const l=q.s-tr.start,t=l/tr.travel
  if(t>=1){finishJoin(q);return}
  const s=tr.s0+l
  tr.proxy.s=s;tr.proxy.speed=q.speed
  blendLane(q,a,s,t,tr.travel)
 }
 function walk(r,s,out){
  const legs=r.legs
  let j=0
  if(legs.length>16){
    let n=legs.length
    while(n-j>1){const m=(j+n)>>1;if(legs[m].start<s)j=m;else n=m}
  }else while(j+1<legs.length&&legs[j+1].start<s)j++
  const p=legs[j],t=s-p.start
  out.x=p.x+p.dx*t;out.z=p.z+p.dz*t
  let dx=p.dx,dz=p.dz
  // Ease through surveyed bends, including the seam between two records.
  // Short rounded chords must share the same tangent at their common
  // endpoint. A fixed blend over several chords introduces a yaw jump.
  const width=r.planned||r.viaduct?min(2.36,p.length):2.36
  if(t<width){
   const previous=j?legs[j-1]:r.from[0]?.legs.at(-1)
   if(previous){
    const f=.5*(1-t/width)
    dx+=(previous.dx-p.dx)*f;dz+=(previous.dz-p.dz)*f
   }
  }
  if(p.length-t<width){
   const next=legs[j+1]||r.target?.legs[0]
   if(next){
    const f=.5*(1-(p.length-t)/width)
    dx+=(next.dx-p.dx)*f;dz+=(next.dz-p.dz)*f
   }
  }
  const d=sqrt(dx*dx+dz*dz)||1
  out.dx=dx/d;out.dz=dz/d;out.dirty=true
  if(r.id===86013&&s>r.length-123)transverse.east84.align(out,s-r.length)
  else if(r.id===5989&&s<7.52&&r.from[0]?.id===86013)transverse.east84.align(out,s)
  if(r.deck){
    out.roadY=p.y+p.grade*t+.145
    out.roadGrade=atan2(p.pitch+(p.rate||0)*t,1)
    out.roadLimit=p.pace;out.elevated=p.over
    cue(out,p.turn||0,0)
    return
  }
  if(out.elevated)out.elevated=false
  const notice=32.15+out.len*.5+(out.flashOffset||0)*4.24
  if(r.branch&&out.takesBranch){cue(out,r.length-s<notice?(r.branchTurn||-1):0,0);return}
  // Keep the selected side through a red light. A look ahead across a
  // short link changes only the lamps, never the time of a reservation.
  if(out.indicating>0)return
  let dist=r.length-s
  for(let i=0;i<5&&r;i++){
   const j=r.busLink&&r===out.r?laneChange(out):r.join
   if(j&&!out.changing&&dist-r.length+j.start<notice+(j.bus?1.75:5)){
     cue(out,j.side,dist-r.length+j.end+1.6)
     return
   }
   if(r.turn&&dist-(r.corner?r.length-r.bendAt:0)<notice){
     cue(out,r.turn,dist+out.len*.52)
     return
   }
   if(dist>notice)break
   dist-=r.entry||0;r=r.target;if(r)dist+=r.length
  }
  cue(out,0,0)
 }
 // A street with several taxi ranks can feed the same avenue from two
 // parallel lanes. Choose the body once, before the clearance tests, so
 // the wheelbase, bumper and simulated queue all use the selected car.
 const cabBodies=[4,15,10,11],cabCrowding=new Float32Array(16)
 function distributeCabs(q){
   if(!fleet.patterns[15])return
   cabCrowding.fill(0)
   let repeat=false
   for(const other of drivers){
     if(other.model!==4||other.bus||!!q.elevated!==!!other.elevated)continue
     const x=q.x-other.x,z=q.z-other.z,d=x*x+z*z
     if(d>156*156||abs(q.dx*z-q.dz*x)>13)continue
     const alignment=q.dx*other.dx+q.dz*other.dz
     if(alignment<.87&&d>33*33)continue
     const weight=(alignment<.87?.34:1)/(1+d/(53*53))
     cabCrowding[other.shell]+=weight
     if(q.shell===other.shell)repeat=true
   }
   if(!repeat)return
   // Retain the original fleet mix on quiet streets. Resolve ties with
   // the existing vehicle seed, preserving each source's random sequence.
   let body=q.shell,cost=cabCrowding[body]-.149
   for(const kind of cabBodies){
     const score=cabCrowding[kind]+.048*sin(q.spin*27.17+kind*13.29)+
       (kind===11?.178:kind===10?.063:0)
     if(score<cost){body=kind;cost=score}
   }
   if(q.shell===body)return
   const spec=fleet.patterns[body]
   if(q.indicating)q.indicating+=(spec[0]-q.len)*.52
   q.len=spec[0];q.width=spec[1];q.height=spec[2]
   q.shell=body;q.radius=body===15?.331:.362
 }
 function spawn(r,s,trip){
  let first=r,express=false,passenger=!!(r.branch||r.bridge)
  // Use passenger bodies from the start of a parkway trip. A van
  // turning onto the FDR should never change shape on the ramp.
  for(let i=0;first&&i<18;i++,first=first.target){
   if(first.busway)express=true
   if(parkways.has(first.approach)){passenger=true;break}
  }
  const q=make(r.rand,true,r.speed>=9.15||r.midtown,express&&!passenger,r.id<0||passenger)
  if(r.bridge&&r===brooklyn?.[0]&&s<31)return
  if(r.branch)q.takesBranch=r.rand()<(r.split||.68)||r.target===r.branch
  if(r.transit||trip){q.len=trip?.long?18.29:12.16;q.width=2.55;q.height=3.28}
  q.fresh=true;q.r=r;q.s=s;q.v=min(r.speed*(.876+.176*r.rand()),q.model===6?8.4:12)
  if(r.bridge)q.v=13.88+.97*r.rand()
  q.speed=q.v;q.gap=Infinity;q.reserved=0;q.key=0
  walk(r,s,q)
   if(q.model===4&&!trip&&!r.transit)distributeCabs(q)
  // A small, illustrative street-hail fleet originating uptown. This is
  // decided once at dispatch. Crossing a neighborhood never repaints a cab.
  if(q.model===4&&q.z+.063*q.x< -9550&&q.spin<1.18){
    q.serial=24+(q.serial===8?0:q.serial>=27?q.serial%3:q.serial-13)
    q.tint.setHex(0x86bc37)
  }
  if(r.westExit?.some(stop=>abs(s-stop)<q.len*.5+2.9))return
  if(r.westBars)for(const bar of r.westBars){
    // Do not introduce a vehicle on a pedestrian refuge when a tile
    // streams in, or immediately over a closed line at a short source.
    if(s>bar-q.len*.5-1&&s<bar+q.len*.5+8.19)return
  }
  if(!q.elevated&&k.crossings?.occupied(q))return
  if((q.x-eye.x)**2+(q.z-eye.z)**2<13)return
  // Dispatch visibly distinct medallions into a queue. Fold into
  // the existing spawn clearance pass, not the per-frame simulation.
  const car=!trip&&!r.transit&&q.model!==4&&q.model!==5&&q.model!==6
  let assigned=0,nearbyPlates=0,roofMix=0,bodyMix=0
  for(const other of drivers){
   const x=q.x-other.x,z=q.z-other.z,d=x*x+z*z
   const gap=2.17+(other.len+q.len)*.5
   // A directory bus is tested on its travel line. Assigning the trip
   // then pulls it several metres toward the curb. A bus at the same
   // station can be clear of the first position but occupy the second.
   if(trip&&other.r===r&&abs(other.s-s)<gap)return
   if(d<gap*gap&&!!q.elevated===!!other.elevated){
    // Parallel approaches queue side by side. A radial exclusion zone
    // around each car incorrectly empties all neighbouring lanes.
    const side=(other.width+q.width)*.5+.36
    if(abs(q.dx*other.dx+q.dz*other.dz)<.98||
       abs(q.dx*z-q.dz*x)<side||abs(other.dx*z-other.dz*x)<side)return
   }
   if(q.model===4&&other.model===4&&!other.bus&&d<120*120&&abs(q.dx*z-q.dz*x)<10)
    assigned|=1<<(other.serial-8)
   if(car&&d<86*86&&!other.bus&&abs(q.dx*z-q.dz*x)<13){
     if(q.model<2){
       const mass=1/(1+d*.001)
       if(other.shell===q.model){
         bodyMix+=mass
         if(q.model===0)roofMix+=(other.package<0?-mass:mass)
       }else if(other.shell===(q.model===0?10:15))bodyMix-=mass*1.19
     }
     if(other.model===4)continue
     nearbyPlates|=1<<other.serial
   }
  }
  if(car){
   // Preserve the issuing class when the same registration would be
   // visible twice in a queue. All changes here are appearance only.
   if(nearbyPlates&(1<<q.serial)){
    const ids=q.serial>=16&&q.serial<19?liveryIds:q.serial>=19&&q.serial<22?regionalIds:privateIds
    const start=ids.indexOf(q.serial)
    for(let i=1;i<ids.length;i++){
     const id=ids[(start+i*4)%ids.length]
     if(!(nearbyPlates&(1<<id))){q.serial=q.plate=id;break}
    }
   }
   // Vary the D-pillar rake and LED package of adjacent dark SUVs
   // without consuming a random draw or changing their wheelbases.
   if(q.model<2)q.shell=privateShell(q.model,q.spin,bodyMix)
   if(q.shell===0&&abs(roofMix)>.238)q.package=(roofMix>0?-1:1)*(.54+.46*abs(q.package))
  }
  if(q.model===4)for(const other of taxiRanks){
   if((q.x-other.x)**2+(q.z-other.z)**2<64*64)assigned|=1<<(other.serial-8)
  }
  if(assigned&(1<<(q.serial-8))){
   const ids=q.serial>=24&&q.serial<=26?hailIds:yellowIds
   const start=ids.indexOf(q.serial)
   for(let i=1;i<ids.length;i++){
    const id=ids[(start+i*4)%ids.length]
    if(!(assigned&(1<<(id-8)))){q.serial=id;break}
   }
  }
  buses?.assign(q,current,drivers,trip)
  if((r.transit||trip)&&!q.bus)return
  // A service can be assigned after the initial body was placed.
  // Fit its correct queue lane before testing overlap at a streaming
  // boundary. The articulated rear must start on the same tangent.
  if(q.bus&&(r.id===86013&&s>r.length-123||r.id===5989&&s<7.52&&r.from[0]?.id===86013)){
   walk(r,s,q)
   const b=q.bus
   b.x=q.x;b.z=q.z;b.dx=q.dx;b.dz=q.dz
   if(b.long){b.rear.x=null;b.rear.dx=q.dx;b.rear.dz=q.dz;buses.track(q)}
  }
  if(q.bus&&k.crossings?.occupied(q))return
  // The chase camera can be several metres behind the car. Test the
  // physical vehicle after a dispatched bus has pulled into its berth.
  const visitorCar=k.playerCar||k.parkedCar
  if(visitorCar?.active&&(playerOccupies(q,visitorCar)||
     visitorCar.guardDoor&&playerOccupies(q,visitorCar.guardDoor)))return
  if(k.fareWalk&&playerOccupies(q,k.fareWalk))return
  // A cycle may be committed to a crossing when its next road tile arrives.
  const riders=k.walkers?.bikes?.riders
  if(riders&&!q.elevated)for(const b of riders){
   const x=b.x-q.x,z=b.z-q.z
   if(abs(x*q.dx+z*q.dz)<.5*q.len+1.57&&abs(z*q.dx-x*q.dz)<.5*q.width+1.21)return
  }
  if(express&&!q.bus&&r.rand()<.41)return
  r.vehicles.push(q)
  drivers.add(q)
  return true
 }
 function remove(q){
  if(q.changing)finishJoin(q)
  drivers.delete(q)
  const a=q.r.vehicles,i=a.indexOf(q)
  if(i>=0)a.splice(i,1)
 }
 function quita(q){
  if(drivers.has(q))remove(q)
  parked.delete(q);deckLots.delete(q)
 }
 function clear(group){
  const list=owners.get(group)
  if(!list)return
  invalidateNearby()
  // setLOD replaces the whole detail group, but on a level change it
  // immediately reuses the exact same lane records. Hold those actors
  // until the next update so a 160m cell cannot reset a standing queue.
  if(list.rows)transfers.set(list.rows,list)
  for(const r of list){
   for(const q of r.vehicles)drivers.delete(q)
   for(const q of r.parked){
    parked.delete(q)
    if(q.stand)taxiRanks.delete(q)
    if(q.post)taxiPoles.delete(q.post)
   }
   if(roads.get(r.id)===r)roads.delete(r.id)
  }
  owners.delete(group)
  changed=true
 }
 let changed=false
 // A change of street detail leaves the road graph intact. Move the
 // owner before the previous meshes are disposed, even if the replacement
 // furniture will take several frames to build. Keep active drivers,
 // collision impulses, bus stops and the order of the traffic queues.
 function rebind(previous,group,records){
   const list=owners.get(previous)
   if(!list||list.rows!==records||owners.has(group))return false
   owners.delete(previous)
   owners.set(group,list)
   return true
 }
 function tile(records,group,detail){
  if(!records?.length){clear(group);return}
  invalidateNearby()
  build();clear(group)
  const old=transfers.get(records)
  if(old&&!old.some(r=>roads.has(r.id))){
   transfers.delete(records);owners.set(group,old)
   for(const r of old){
    roads.set(r.id,r)
    for(const q of r.vehicles)if(!q.proxy)drivers.add(q)
    for(const q of r.parked){
     parked.add(q)
     if(q.stand)taxiRanks.add(q)
     if(q.post)taxiPoles.add(q.post)
    }
   }
   extend(old);fillCurbs(old)
   changed=true
   return
  }
  const owner=[]
  owner.rows=records
  owners.set(group,owner)
  for(const row of records)if(!roads.has(row[2]))lane(row,owner)
  extend(owner);fillCurbs(owner)
  changed=true
 }
 // Keep the entire pair resident while either end is close. Arrival
 // tiles of Park Avenue join on demand, including the downstream taper.
 let park=null
 const bridgeId=-920001
 let brooklyn
 // Centre Street leads into the innermost Brooklyn-bound lane. Use
 // the same elevation profile and stationing as the promenade geometry.
 // Leave all other bridge lanes to the through traffic in SeaportDrive.
 function bridgeLinks(){
  const drive=window.SeaportDrive
  const active=eye.x> -120&&eye.x<2570&&abs(eye.z-(1038+.244*eye.x))<382&&
   drive?.bridgeLane&&drive?.bridgeLimit>180&&window.Landmarks?.brooklyn?.road
  if(!active){
   if(brooklyn){clear(brooklyn);brooklyn=null}
   return
  }
  if(brooklyn)return
  build()
  brooklyn=[]
  owners.set(brooklyn,brooklyn)
  const knots=[[357.9,1112.03,12.355],[357.862,1113.581,12.355],
   [358.166,1115.206,12.355],[359.445,1117.626,12.355],[361.297,1119.354,12.355],
   [363.975,1120.694,12.355],[368.607,1121.929,12.363],[379.507,1124.486,12.432],
   [388.707,1126.252,12.490],[395.278,1127.259,12.531],[404.32,1128.589,12.713]]
  // Chord endpoints every few metres on the straight deck are enough.
  // Refine the crests and abrupt changes of grade to keep tire contact.
  function sample(line,position,lane){
   const value=s=>[...lane(s),s]
   const add=(a,b)=>{
    if(a&&b[3]-a[3]>.12){
     const mid=value((a[3]+b[3])*.5)
     if(abs(a[2]+b[2]-2*mid[2])>.004||
        hypot(a[0]+b[0]-2*mid[0],a[1]+b[1]-2*mid[1])>.018){
      add(a,mid);add(mid,b)
      return
     }
    }
    line.push(b)
   }
   add(line.at(-1),value(position))
  }
  const first=77
  for(let i=0,n=Math.ceil(first/5.61);i<=n;i++)sample(knots,first*i/n,drive.bridgeLane)
  const cut=knots.length-1,rest=drive.bridgeLimit-first
  for(let i=1,n=Math.ceil(rest/6.34);i<=n;i++)sample(knots,first+rest*i/n,drive.bridgeLane)
  function part(knots,a,b,id,next,returning=false){
   const legs=[]
   let length=0
   for(let i=a;i<b;i++){
    const [x,z,y]=knots[i],[X,Z,Y]=knots[i+1]
    const L=hypot(X-x,Z-z),pitch=(Y-y)/L
    const remaining=returning?drive.centreLimit-knots[i][3]:Infinity
    const pace=returning?min(15.37,sqrt(37+3.76*max(0,remaining-93))):
     !a&&length<12?5.18:!a&&length<23?7.44:16.12
    legs.push({x,z,y,dx:(X-x)/L,dz:(Z-z)/L,grade:pitch,pitch,start:length,length:L,pace,
     over:returning?remaining>94:!!a||length>88,
     turn:returning?(remaining<109&&remaining>11?-1:0):i<6?-1:0})
    length+=L
   }
   // Smooth the axle pitch through the crest. Keep wheel heights
   // on the measured road while the body spans both sides of a kink.
   function pitchAt(s,i){
    const h=(u,j)=>{
     while(j&&legs[j].start>u)j--
     while(j+1<legs.length&&legs[j+1].start<u)j++
     const p=legs[j]
     return p.y+p.grade*(u-p.start)
    }
    return (h(s+1.44,i)-h(s-1.44,i))/2.88
   }
   let pitch=pitchAt(0,0)
   for(let i=0;i<legs.length;i++){
    const p=legs[i]
    p.pitch=pitch
    pitch=pitchAt(p.start+p.length,i)
    p.rate=(pitch-p.pitch)/p.length
   }
   for(let i=legs.length-2;i>=0;i--){
    const v=legs[i+1].pace
    legs[i].pace=min(legs[i].pace,sqrt(v*v+4.73*legs[i].length))
   }
   const r={x:knots[a][0],z:knots[a][1],endX:knots[b][0],endZ:knots[b][1],legs,length,
     id,next,owner:brooklyn,axis:'X',node:0,signal:false,approach:id,
     speed:15.2,deck:true,bridge:true,planned:true,parallel:true,
     from:[],vehicles:[],parked:[],stop:0,rand:random(824+id*711137),seed:true,source:false,at:0}
   roads.set(id,r);brooklyn.push(r)
  }
  part(knots,0,cut,bridgeId,bridgeId-1)
  part(knots,cut,knots.length-1,bridgeId-1,0)
  if(drive.centreLimit>180&&drive.centreLane){
   // On the return, the tight curve around the Municipal Building
   // straightens into the surveyed Centre Street approach. The source
   // is the Brooklyn end, even before the receiving block streams in.
   const limit=drive.centreLimit,line=[],trunk=limit-142
   for(let i=0,n=Math.ceil(trunk/5.98);i<=n;i++)sample(line,trunk*i/n,drive.centreLane)
   const seam=line.length-1
   for(let i=1;i<=130;i++)sample(line,trunk+142*i/130,drive.centreLane)
   part(line,0,seam,bridgeId-2,bridgeId-3,true)
   part(line,seam,line.length-1,bridgeId-3,15227,true)
  }
  changed=true
 }
 function viaduct(){
   if(!k.world?.marks?.places||!k.height)return
   if(abs(eye.x+84)>435||abs(eye.z+3912)>623){
     if(park){clear(park);park=null}
     return
   }
   if(park)return
   const sites=k.world.marks.places
   const c=sites.find(o=>o.name==='central')
   if(!c||!Number.isFinite(c.Y))return
   park=parkRoute(c,sites.find(o=>o.name==='metlife'),sites.find(o=>o.name==='helmsley'),ground)
   const next=[-910002,-72233,-910004,-910005,0]
   for(let i=0;i<park.length;i++){
     const r=park[i],id=-910001-i,node=[1817,73,1817,0,0][i]
     Object.assign(r,{id,next:next[i],owner:park,axis:'Z',signal:!!node,node,stream:node===1817?1818:73,
       speed:10.1,midtown:true,parallel:true,approach:id,stop:[10.6,12.45,11.28,0,0][i],vehicles:[],parked:[],
       from:[],target:null,rand:random(id*711137+117),seed:i<3,source:false,at:0})
     roads.set(id,r)
   }
   owners.set(park,park)
   changed=true
 }
 function connectPark(){
   // The parallel channels end at the ramp mouths in the street survey.
   // They are kept in the normal signal and following system. They never
   // generate buses or commercial vehicles on the restricted upper level.
   for(const [id,i] of [[-135785,0],[-79925,2]]){
     const r=roads.get(id)
     if(r&&!r.target&&hypot(r.endX-park[i].x,r.endZ-park[i].z)<.5)r.target=park[i]
   }
   const r=park[4],to=roads.get(-134455)
   r.join=null
   if(!to||to.legs[0].length<60)return
   const x=r.x-to.x,z=r.z-to.z,a=to.legs[0]
   r.join={to,start:18.8,end:48.66,offset:x*a.dx+z*a.dz,side:1}
   to.junctionSpace=15.6
   r.target=to
 }
 // Third-dimensional links occupy the old break between surface
 // approaches. Load all pieces together so the camera can ride a
 // complete corridor even when there are no middle-of-park lots.
 let underpasses=false
 function crossPark(){
  const near=eye.x> -1880&&eye.x< -184&&eye.z> -7850&&eye.z< -6280
  if(near===underpasses)return
  underpasses=near
  if(!near){clear(transverse);return}
  build()
  const owner=[]
  owners.set(transverse,owner)
  for(const record of transverse.records)lane(record,owner)
  for(const r of owner){r.crossPark=true;r.planned=true}
  changed=true
 }
 // Preserve one set of vehicles on the hand-built blocks regardless
 // of how the adjacent survey tiles are loaded or regenerated.
 let districtLoaded=false
 function sohoDistrict(){
   const near=eye.x> -675&&eye.x<690&&eye.z> -980&&eye.z<710
   if(near===districtLoaded)return
   districtLoaded=near
   if(!near){clear(soho);return}
   build()
   const owner=[]
   owners.set(soho,owner)
   for(const record of soho.records)lane(record,owner)
   for(const r of owner){
    soho.attach(r)
    for(const [index,model] of soho.layout.get(r.id).loads||[]){
     const q=r.parked[index]
     commercial(q,[r.id,(Math.round(q.x*100)*37+Math.round(q.z*100))&65535,index,model])
    }
   }
   fillCurbs(owner)
   changed=true
 }
 function connect(){
  changed=false
  for(const r of roads.values()){
   groupCrossing(r)
   if(districtLoaded&&r.node===2598&&r.axis==='Z')r.yielding=true
   if(underpasses&&transverse.entries.has(r.id))r.next=transverse.entries.get(r.id)
   if(districtLoaded&&soho.entries.has(r.id))r.next=soho.entries.get(r.id)
   r.from.length=0;r.target=roads.get(r.next)||roads.get(extensions.get(r.id))
   // Keep a mapped closure distinct from a road outside the streamed
   // area. A passenger must leave at the last operating stop.
   r.terminal=!!r.target?.closed
   // Pier 57 access road crosses the Hudson River Greenway before its
   // mapped signal on West Street. Keep a waiting vehicle on the pier.
   if(r.id===15882&&r.node===3956&&abs(r.endX+1719)<2)r.stop=17.7
   if(r.closed||r.terminal)r.target=null
  }
  if(park)connectPark()
  const centre=roads.get(15842)
  if(centre&&abs(centre.endX-357.9)<.14&&abs(centre.endZ-1112.03)<.14){
   centre.branch=brooklyn?.[0]
   if(centre.branch){
    centre.branch.from.push(centre)
    centre.node=-bridgeId;centre.signal=true;centre.axis='Z';centre.stop=5.94
    // If the receiving ground block is off screen, the slip is the
    // only open direction and can still feed the elevated deck.
    if(!centre.target){centre.target=centre.branch;centre.branch.from.length=0}
   }else {centre.node=0;centre.signal=false;centre.stop=0}
  }
  for(const r of roads.values()){
   r.turn=0
   if(!r.target)continue
   r.target.from.push(r)
   if(!r.node){
    if(r.arc&&r.id===-15757)r.turn=1
    continue
   }
   const a=r.legs.at(-1),b=r.target.legs[0]
   const dot=a.dx*b.dx+a.dz*b.dz
   if(r.corner||r.arc&&abs(r.id)===13913)r.turn=r.corner===-1?-1:1
   else if(dot<.942&&dot>.15)r.turn=a.dx*b.dz-a.dz*b.dx>0?1:-1
  }
  if(districtLoaded)soho.connect(roads)
  buses?.dispatch?.(roads,spawn,current)
  for(const r of roads.values()){
   let ahead=r.length,n=r.target
   for(let i=0;n&&ahead<184&&i<14;i++){ahead+=n.length;n=n.target}
   r.ahead=ahead
   r.turnIn=r.target?.from.find(p=>p!==r&&p.planned)
   if(r.box){
    r.beyond=0
    for(let p=r.target;p?.node===r.node;p=p.target)r.beyond+=p.length
   }
   // A two-to-one taper shares one downstream discharge rate. Meter
   // feeder demand before the queue can spread across the previous box.
   r.share=1;r.meter=1
   r.feeder=false
   if(zipper){
    let p=r,d=0,converging=0
    for(let i=0;p&&d<490&&i<12;i++){
     // Hold new arrivals before the two short storage lanes on East
     // 9th Street and at Sixth Avenue's junction with Canal.
     if(p.id===2705||p.id===2236){r.feeder=true;r.meter=max(r.meter,1.48)}
     if(p.id===14254||p.id===12104){r.feeder=true;r.meter=max(r.meter,1.44)}
     if(p.node===3462&&p.stream&&p.axis==='Z'){r.feeder=true;r.meter=max(r.meter,1.45)}
     if(p.node===253&&p.axis==='Z'||p.id===226&&p.node===252)r.feeder=true
     if(p.node===5701||p.node===4174){
      r.share=p.node===5701?(p.id===13913?2.25:1.85):p.id===7289?1:1.64
      if(p.node===5701)r.meter=2.2
      // Two angled feeders share the same downstream lane on Canal.
      if(p.node===4174&&p.id!==7289){r.feeder=true;r.share=1.83}
      break
     }
     // The Chelsea access drive ends at the signal beyond Pier 57.
     // The slow turn into this frontage road only carries pier traffic.
     if(p.id===-81421&&p.next===15879){r.feeder=true;r.share=3.74;break}
     if(p.planned||p.target?.from.some(o=>o!==p&&o.planned)){
      r.feeder=true
      // Multiple turns can feed a single outbound channel across two
      // or three consecutive blocks. Account for every receiving street.
      if(converging++)r.meter=min(3.8,r.meter*1.66)
      else r.share=p.planned?2.2:1.57
     }
     if(p.join||p.feeds){
      r.feeder=true
      r.share=(p.join?.to.feeds||p.feeds||2)*1.1
      if((p.join?.to||p).id===1121)r.meter=4.5
      break
     }
     d+=p.length;p=p.target
    }
   }
   if(districtLoaded&&r.sohoFeed){
    r.feeder=true
    r.meter=max(r.meter,r.sohoFeed/r.share)
   }
   const source=!r.from.length&&r.target&&ahead>=96
   if(source&&!r.source)r.at=current+1.8+r.rand()*6.9
   r.source=!!source
   if(r.transit&&!buses?.available?.())continue
   // Upper lanes extend beyond the streamed receiving tile. Seed the
   // visible deck immediately, even if its distant exit is still absent.
   if(r.seed&&(r.target||r.deck)&&ahead>71){
    r.seed=false
    const arterial=r.speed>=9.15
    const spacing=r.transit?152:r.midtown?(arterial?25:41):r.speed>12?53:arterial?42:69
    const demand=r.length/(spacing*r.share)*(eco?.53:1)
    if(r.length>26){
      const cap=min(r.length-max(10,r.stop+(r.transit?7:5)),ahead-45)
      const first=r.sohoHead??(r.transit||!r.from.length?16.4:10)
      if(cap>first+1){
       // Vary the number and spacing of arrivals by approach. A heavy
       // bus always has room to enter even when an adjacent lane is full.
       const count=min(1+Math.floor((cap-first)/13.3),Math.floor(demand+r.rand()))
       const slack=cap-first-13.3*(count-1)
       for(let i=count-1;i>=0;i--)spawn(r,first+13.3*i+slack*(i+r.rand())/count)
      }
    }
   }
  }
 }
 function headway(q){
  let nearest=Infinity,v=q.v,center=Infinity,ahead=null
  let r=q.r,offset=-q.s
  for(let i=0;r&&i<8&&offset<34;i++){
   const cars=r.vehicles
   for(let j=0;j<cars.length;j++){
    const other=cars[j],d=offset+other.s
    if(other!==q&&d>.001&&d<center){
     center=d
     nearest=d-(q.len+other.len)*.5-1.84
     v=other.speed;ahead=other
    }
   }
   if(r.requestedBay!=null){
    // Let vehicles already too close to brake clear the berth. Cars
    // behind them leave one usable bus length until the stop is served.
    const d=offset+r.requestedBay-.5*q.len
    // The speed still describes the last tick. Include the distance
    // just covered, otherwise a slowing bus can lose its reservation
    // within the final half-metre and accelerate back into the bay.
    if(d>=-.001&&q.speed*q.speed<=6.8*max(0,d+.1*q.speed)+.04&&d<nearest){
      v=0;nearest=d;center=min(center,d);ahead=null
    }
   }
   if(r.branch){
    // A through driver also sees the rear of a car that has just
    // peeled off across the pedestrian approach into the slip.
    for(const p of r.branch.vehicles)if(p.s<13){
     const d=offset+r.length+p.s
     if(d>0&&d<center){center=d;nearest=d-.5*(p.len+q.len)-1.86;v=p.speed;ahead=p}
    }
   }
   offset+=r.length-(r.entry||0)
   if(r.branch&&q.takesBranch){
    for(const p of r.target.vehicles)if(p.s<7.61){
     const d=offset+p.s
     if(d<center){center=d;nearest=d-.5*(p.len+q.len)-1.86;v=p.speed;ahead=p}
    }
    r=r.branch
   }else r=r.target
  }
  // While the rear of a bus is still in the original lane, the car
  // ahead there can brake even when the receiving lane is empty.
  if(q.bus&&q.changing){
   const {from,proxy}=q.changing
   for(const p of from.vehicles){
    const d=p.s-proxy.s
    if(p===proxy||d<=0)continue
    const gap=d-(p.len+q.len)*.5-2.32
    if(gap<nearest){nearest=gap;v=p.speed;ahead=p}
   }
  }
  q.gap=nearest;q.leader=v
  // Retain only the nearest slow leader. The HUD can then identify
  // a red-light queue even when the stop bar is several cars away.
  q.ahead=nearest<.9&&v<.85?ahead:null
  q.waitAxis=q.waitCause=null
 }
 const locks=new Map(),lockSlots=[]
 let lockCount=0
 function reserve(key,q,approach){
  const item=lockSlots[lockCount]??(lockSlots[lockCount]={})
  lockCount++
  item.q=q;item.approach=approach;item.next=locks.get(key)
  locks.set(key,item)
 }
 // Estimate the standing queue at the next stop bar. A moving leader
 // alone cannot guarantee a free exit. The last car in a platoon must
 // wait upstream if the next red would leave its rear in the crossing.
 const phaseAt=time=>k.signalPhase?k.signalPhase(time):((time%88)<38?'X':(time%88)<42?'x':(time%88)<44?'-':(time%88)<82?'Z':(time%88)<86?'z':'-')
 // A corner path already covers several metres of the receiving street.
 // For short islands the downstream conflict ends before the next bar.
 function beyond(r){
  if(r.farEdge)return r.farEdge
  if(r.markedEnd!=null)return r.markedEnd
  // The surveyed node is at the start of the bend onto Sixth. Its
  // tail still sweeps across Canal for another twelve metres.
  if(r.id===13629||r.id===1065)return 23.6
  if(r.corner)return 3.1
  if(r.bikeSignal?.[1])return 5.2
  if(r.id===7587&&r.node===2884)return 6.7
  if(r.node===5701)return 2.1
  if(r.id===15429)return 5.2
  if(r.node===1313&&r.stream)return 4.7
  if(r.node===252)return 6.5
  if(r.id===3627)return 5.4
  if(r.node===396||r.node===397)return 6.5
  return r.stop
 }
 // A bus boarding just beyond the crossing leaves only its rear bumper
 // as usable storage. Check its destination while it is still approaching
 // (the M42 at Fifth can stop with less than two metres to spare).
 function shortBerth(q,p,h,origin,needed){
  const b=p.bus
  if(b.road!==h)return false
  const end=b.release?p.s:b.next?b.next[1]*.1+b.offset:Infinity
  const ahead=origin+end
  // A bus may leave two spaces beyond the zebra, yet a platoon of
  // four cars can already be heading for them. Count the actual bodies
  // between this approach and its rear bumper, in either segment.
  if(ahead<0||ahead===Infinity)return false
  let spare=ahead-p.len*.5-needed
  if(spare<0)return true
  for(const other of h.vehicles){
    if(other===q||other.s>=p.s||h===q.r&&other.s<=q.s)continue
    spare-=other.len+1.84
    if(spare<0)return true
  }
  return false
 }
 function hasExit(q,r,time){
  if(r.id===15462&&r.node===3726&&phaseAt(time+6.28)!=='X')return false
  if(zipper&&r.node===2337&&phaseAt(time+(r.axis==='X'?7.2:6.1))!==r.axis)return false
  if(r.sohoClear&&phaseAt(time+r.sohoClear+(q.bus?1.92:0))!==r.axis)return false
  if(r.markedEnd!=null&&phaseAt(time+(q.bus?10.3:8.35))!=='X')return false
  if(r.branch){
   if(phaseAt(time+6.8)!=='Z')return false
   // The turn onto Watts crosses the west sharrow before reaching
   // the far curb. Leave the turn pocket clear for a rider approaching
   // from behind as well as one already beside the front axle.
   if(r.id===93202&&q.takesBranch){
    const riders=k.walkers?.bikes?.riders
    if(riders)for(const b of riders){
     if(b.dz>.95&&abs(b.x+153.89)<.91&&b.z> -26.7&&b.z<10.6)return false
    }
   }
   if(q.takesBranch)return !r.branch.vehicles.some(p=>p.s<(r.farEdge||13.8))&&
     !r.target.vehicles.some(p=>p.s<7.61)
  }
  if(r.bikeSignal){
   const [s,east,clear]=r.bikeSignal
   // At Warren and Vesey only the median fits between this crossing
   // and the following bar. Let a committed driver empty that pocket.
   if((r.id===171||r.id===14726)&&
      (r.vehicles.some(p=>p!==q)||r.from.some(h=>h.vehicles.some(p=>p!==q&&p.key===r.node))||
       r.target?.vehicles.length||r.target?.target?.vehicles.some(p=>p.s<23)))return false
   if(phaseAt(time+clear)!=='X')return false
   if(k.bikeRide?.riding&&k.walkers?.bikes?.hudsonClear?.(s,time,time+clear+1.15,true)===false)return false
  }
  // Chambers southbound has a single crossing after the turn.
  // Admit the lead car only when it can cross both controls together.
  if(r.node===5861&&r.axis==='Z'&&!r.westBars&&(phaseAt(time+6.78)!=='Z'||
     r.target?.vehicles.some(p=>p.s<24&&p.speed<4)))return false
  // The southbound landing is less than a car length beyond Pier 57.
  // Do not leave a late tail waiting there against the X phase.
  if(r.node===2157&&phaseAt(time+(r.axis==='X'?9.8:7.4))!==r.axis)return false
  if(r.node===3956&&r.axis==='Z'&&phaseAt(time+6.41)!=='Z')return false
  if(r.node===4355&&r.axis==='Z'&&phaseAt(time+7.8)!=='Z')return false
  if(r.id===3698&&r.node===3189){
   // A short slip road connects to the Gansevoort zebra. Keep
   // through traffic behind the previous side street until a
   // complete vehicle can clear the crossing on this same green.
   if(phaseAt(time+8.4)!=='Z'||r.vehicles.some(p=>p!==q&&p.key===r.node)||
      r.target?.vehicles.some(p=>p.s<33)||r.target?.vehicles.length>=4)return false
  }
  // On W 14th, three signal lines bracket the westbound stop. A bus
  // dwelling just past the last one leaves the intermediate island too
  // short to store a queue. Hold following drivers at the outside line
  // until boarding is over and there is time to clear all three.
  if(r.id===15126){
   if(phaseAt(time+9.8)!=='X')return false
   let s=-r.length,h=r
   for(let j=0;j<4&&h;j++,h=h.target){
    for(const p of h.vehicles)if(p!==q&&(q.r!==r||h!==r||p.s>q.s)&&p.bus){
     const b=p.bus,call=b.release?p.s:b.next&&b.road===h?b.next[1]*.1+b.offset:Infinity
     if(call+s>28.8&&call+s<54)return false
    }
    s+=h.length
   }
  }
  // The Laight Street cut-through has no storage between its signal
  // and Canal. Wait before the first line for both to be available.
  if(r.id===6174){
   if(phaseAt(time+6.1)!=='X')return false
   for(let p=locks.get(1175);p;p=p.next)if(p.approach!==15918&&p.approach!==1865)return false
  }
  if(r.id===1066&&roads.get(6174)?.vehicles.some(p=>p.key===1907))return false
  if(r.node===3462&&r.stream&&phaseAt(time+(r.stream===5417?16.5:r.stream===9777?-16.5:0))!==r.axis)return false
  // Leave enough time to clear the near lane at W 137th and all three
  // stop lines along Division. A late start can block another green.
  if(r.id===7587&&r.target?.id===10085&&(phaseAt(time+7.7)!=='X'||
    r.target.vehicles.some(p=>p.s<18.7&&(p.speed<1.6||p.key!==2921))))return false
  if(r.id===9632&&phaseAt(time+9.5)!=='X')return false
  // At Spring Street the first inbound stop bar north of West falls
  // inside a vehicle length of the exit. Release the last northbound
  // driver while both the box and the following crossing can clear.
  if(r.node===958&&r.axis==='Z'&&r.target?.westBars){
   if(phaseAt(time+8.52)!=='Z')return false
   if(r.target.vehicles.some(p=>p.s<21&&p.speed<2.6))return false
  }
  if(r.node===-15879){
   if(r.target?.vehicles.some(p=>p.s<18.7&&p.speed<3.8))return false
   const v=q.speed,a=q.model===5||q.model===6?1.83:2.3
   const clear=(sqrt(v*v+2*a*(12.52+q.len))-v)/a
   if(k.walkers?.bikes?.hudsonClear?.(-304.68,time-.22,time+clear+.51)===false)return false
  }
  if(r.id===15882&&r.node===3956){
   // One vehicle at a time across both directions of the cycleway.
   if(r.vehicles.some(p=>p!==q)||r.target?.vehicles.some(p=>p.s<9))return false
   const v=q.speed,a=q.model===5||q.model===6?1.83:2.3
   // From the stop line a driver has to round the corner before
   // reaching a rider. Protect the actual conflict window. Counting
   // riders who will already be clear when the bumper arrives can hold
   // this road indefinitely after two steady platoons form.
   const enter=max(0,(sqrt(v*v+2*a*3.51)-v)/a-.25)
   const clear=(sqrt(v*v+2*a*(12.42+q.len))-v)/a+.52
   if(phaseAt(time+5.7)!=='X'||k.walkers?.bikes?.hudsonClear?.(-117.15,time+enter,time+clear)===false)return false
   if(k.bikeRide?.riding&&k.walkers?.bikes?.hudsonClear?.(-117.15,time,time+clear,true)===false)return false
  }
  if(r.node===-11641){
   const through=roads.get(13778),before=roads.get(749)
   return !through?.vehicles.some(v=>v.s<40)&&!before?.vehicles.some(v=>v.s>before.length-35)
  }
  // Two oblique through streams cross one another at Verdi Square.
  // Discharge southbound first, then northbound after the merge clears.
  if(r.node===1313&&r.stream&&phaseAt(time+6.7)!=='Z')return false
  if(r.box&&r.node===1313&&r.stream&&r.stream!==331){
   if(r.stream===3624?phaseAt(time+20.8)!=='Z':phaseAt(time-17.2)!=='Z')return false
  }
  if(!r.target)return true
  // On Amsterdam at the diagonal crossings north of 165th the tapers
  // bracket a 22 m median. Leave room for a southbound bus to reach the
  // next synchronized bar, and let the northbound M2 clear its stop.
  if(r.node===253&&r.axis==='Z'&&r.target.node===r.node&&phaseAt(time+12.7)!=='Z')return false
  if(r.id===226&&r.node===252){
   if(phaseAt(time+12)!=='Z'||r.target.vehicles.some(p=>p.s<10.5||p.speed<1.8))return false
   // The refuge between signals stores just one car. Count a driver
   // already entering the box before it appears on the median record.
   if(r.vehicles.some(p=>p!==q&&p.key===r.node))return false
  }
  // The next signal on Columbus Circle turns red with the northbound
  // entry. Leave travel time around the ring so its west approach can
  // enter on the following phase.
  if(r.node===5701){
   if(r.id===13913&&phaseAt(time+13.8)!=='Z')return false
   // The following red can accommodate only a short platoon. Preserve
   // part of that storage for the next approach when both are queued.
   if(r.cycle===Math.floor(time/88)&&r.admitted>=2&&r.target.from.some(p=>p!==r&&p.vehicles.length))return false
  }
  let room=-beyond(r)-.4-(r.entry||0),used=q.len
  // Reserve a car length beyond the joining point if a driver at a
  // side street is waiting for the next green. Otherwise a continuous
  // through movement can occupy every available space each cycle.
  // The right turn at East Broadway enters 10.6 m past the node.
  // A queue admitted on the preceding short approach would otherwise
  // occupy the entire merge before the southbound M15 gets a green.
  if((r.id===2705||r.id===135)&&r.node===2204){
   const turn=roads.get(2236)
   if(turn&&turn.vehicles.some(p=>p.speed<.41&&p.s>turn.length-turn.stop-7.8))used+=16.5
  }
  // West Broadway has two turns onto the same westbound block
  // of Canal. Their exit discharges on east/west green only. Leave
  // space for turning drivers while the through traffic is moving.
  if(districtLoaded&&r.id===3476&&r.node===2598){
   let waiting=0
   for(const p of r.target?.from||[])if(p.corner&&p.vehicles.some(e=>e.s>p.length-p.stop-13))waiting++
   if(waiting)used+=waiting===2?27.62:18.42
  }
  const other=r.turnIn
  // St Johns Lane needs the whole short receiving block to make
  // its turn. Hold only while the block is occupied, then share it
  // with the earlier arrival on Laight.
  if(r.id===5992&&other?.vehicles.some(p=>p.speed<.5&&p.s>other.length-other.stop-7)&&r.target.vehicles.length)return false
  if(other&&r.id!==5992&&r.id!==93204&&r.id!==2778&&r.target.vehicles.length&&other.vehicles.some(e=>e.speed<.4&&e.s>other.length-other.stop-7)){
   used+=max(0,min(other.entry+beyond(other)+8-beyond(r),r.target.length-r.target.stop-11))
  }
  for(const p of r.vehicles)if(p!==q&&(r!==q.r||p.s>q.s)){
   if(p.bus&&shortBerth(q,p,r,-r.length,beyond(r)+q.len+2.04))return false
   used+=p.len+1.84
  }
  const entryLength=used
  let n=r.target
  for(let i=0;n&&i<6;i++,n=n.target){
   if(r.box&&n.node===r.node){
    if(r.node===253||r.storage)for(const p of n.vehicles)used+=p.len+1.84
    continue
   }
   const cutoff=n.join?.start||n.junctionSpace
   if(cutoff&&room+cutoff>0){
    for(const p of n.vehicles)if(p.s<cutoff+3.4)used+=p.len+1.84
    return used<=q.len||room+cutoff+q.len*.5>=used
   }
   const stop=n.length-n.stop
   // Ignore intermediate median nodes within a single crossing.
   const bar=n.node&&room+stop>(n.id===5312||n.id===6174||n.id===239||n.id===7381?7.5:13.5)
   if(!bar&&n.signal&&r.signal&&r.axis===n.axis){
    // Two synchronized signals separated by a short island have no
    // legal queue between them. Hold late arrivals at the outer bar.
    const travel=(r.stop+stop+q.len*.5)/max(5.2,q.speed)+1.83
    if(phaseAt(time+travel)!==n.axis)return false
   }
   for(const p of n.vehicles)if(p!==q&&(!bar||p.s+p.len*.5<stop+.25)){
    if(p.bus&&n===r.target&&shortBerth(q,p,n,-(r.entry||0),beyond(r)+entryLength+2.04))return false
    used+=p.len+1.84
   }
   if(bar)return room+stop>=used
   room+=n.length
   if(room>95)break
  }
  return true
 }
 // A turn can approach a crossing before its current tangent points at
 // the stripe. Sweep the changing footprint over the actual centreline,
 // including the first few metres after the receiving tangent.
 function curveLimit(q,lines){
  const r=q.r.curve||q.r
  if(!r.corner||!lines||r.bendAt-q.s>31)return Infinity
  let room=Infinity
  const bar=r.length-r.stop-q.len*.5-q.s
  for(const line of lines){
   if(!line.active||abs(line.x-q.x)>41||abs(line.z-q.z)>41)continue
   for(let j=0;j<r.legs.length+(r.target?.legs.length||0);j++){
    const next=j>=r.legs.length
    const p=next?r.target.legs[j-r.legs.length]:r.legs[j]
    // The receiver may start with a short chord before the tangent.
    const entry=next?r.entry-p.start:0
    if(entry<=-11)break
    const start=next?r.length-entry:p.start
    const end=next?min(p.length,entry+11):p.length
    let low=max(0,entry,q.s-start),high=end
    if(low>high||start+low-q.s>=room)continue
    const x=p.x-line.x,z=p.z-line.z
    const across=p.dx*line.dz-p.dz*line.dx,along=p.dx*line.dx+p.dz*line.dz
    const u=x*line.dz-z*line.dx,v=x*line.dx+z*line.dz
    const w=.5*(q.len*abs(across)+q.width*abs(along))+1.84
    const h=.5*(q.len*abs(along)+q.width*abs(across))+.82
    if(abs(across)<.0001){
     if(abs(u)>w)continue
    }else{
     const a=(-w-u)/across,b=(w-u)/across
     low=max(low,min(a,b));high=min(high,max(a,b))
    }
    if(low>high)continue
    if(abs(along)<.0001){
     if(v<line.left-h||v>line.right+h)continue
    }else{
     const a=(line.left-h-v)/along,b=(line.right+h-v)/along
     low=max(low,min(a,b));high=min(high,max(a,b))
    }
    if(low>high)continue
    room=min(room,max(0,start+low-q.s),bar>=-.03?max(0,bar):Infinity)
   }
  }
  return room
 }
 const claims=new Map()
 // Project both rectangles onto both sets of axes. This keeps the
 // neighbouring avenue lane moving when a player queues at a light.
 function intersectsPlayer(car,x,z,p,offset,L,W,margin){
  const dx=p.dx,dz=p.dz,fx=car.fx,fz=car.fz
  const X=x-p.x-offset*dx,Z=z-p.z-offset*dz
  const l=car.halfLength,w=car.halfWidth
  const c=abs(dx*fx+dz*fz),s=abs(dx*fz-dz*fx)
  return abs(X*dx+Z*dz)<L+c*l+s*w+margin&&abs(X*dz-Z*dx)<W+c*w+s*l+margin&&
    abs(X*fx+Z*fz)<l+c*L+s*W+margin&&abs(X*fz-Z*fx)<w+c*W+s*L+margin
 }
 function playerOccupies(q,car){
  const x=car.x,z=car.z
  if(abs(x-q.x)>15||abs(z-q.z)>15||abs(car.y-vehicleY(q))>2.55)return false
  const b=q.bus
  return b?.long?intersectsPlayer(car,x,z,b.head,.74,5.34,1.275,.71)||
    intersectsPlayer(car,x,z,b.rear,-2.125,3.955,1.275,.71):
    intersectsPlayer(car,x,z,q,0,q.len*.5,q.width*.5,.71)
 }
 // Normal and tangential impulses are in kg·m/s. The moving player,
 // a struck parked car and any subsequent cars share the same contact
 // point, including its contribution to yaw. Only an impact allocates
 // motion state. Undisturbed instances keep using the lane solver.
 const struck=[],collisionHistory=[],recentPairs=[],impA={},impB={}
 let collisionID=0
 const bound=(v,limit)=>max(-limit,min(limit,v))
 const knockMass=q=>q.bus?q.bus.long?17400:11800:q.model===6?4800:q.model===5?2890:q.height>1.65?1920:1490
 const liveBody=q=>q&&(q.active?drivers.has(q):q.valid&&(parked.has(q)||deckLots.has(q)))
 // Keep only ringing vehicles here. A second impulse may restart the
 // suspension but cannot extend the alarm or shift its phase. The id
 // survives a traffic-controller rebuild on the same page.
 const ringing=[],audible={}
 function trip(q,h){
   const type=q.height>1.65?0:1
   const a=h.alarm={id:++alarmSerial,type,cadence:type?.535:.61,count:10,
     start:current,age:0,slot:0,intensity:1}
   ringing.push({q,a})
 }
 function tickAlarms(){
   for(let i=ringing.length-1;i>=0;i--){
     const {q,a}=ringing[i],age=current-a.start
     if(age<0||age>=a.count*a.cadence||q.reaction?.alarm!==a||!liveBody(q)){
       if(q.reaction?.alarm===a){q.reaction.alarm=false;q.flash=0}
       ringing.splice(i,1)
       continue
     }
     // The same ten horn slots light both amber pairs. A short filament
     // decay feeds the existing optical halo, with two softer last pulses.
     a.age=age
     a.slot=Math.floor(age/a.cadence)
     const left=(a.slot+.52)*a.cadence-age,t=min(1,max(0,left/.074))
     a.intensity=t*t*(3-2*t)*(a.slot<8?1:a.slot===8?.76:.47)
   }
 }
 // Borrowed until the next query. Positions follow the displaced chassis,
 // including when it has left the frustum. Never expose a body to audio.
 function alarm(x=eye.x,z=eye.z,range=75){
   if(!ringing.length||range<0)return null
   let best=range*range,match
   for(let i=0;i<ringing.length;i++){
     const e=ringing[i],q=e.q,d=(q.x-x)**2+(q.z-z)**2
     if(d<=best&&q.reaction?.alarm===e.a&&liveBody(q)){best=d;match=e}
   }
   if(!match)return null
   const {q,a}=match
   audible.x=q.x;audible.y=vehicleY(q)+.55;audible.z=q.z
   audible.id=a.id;audible.type=a.type;audible.age=a.age;audible.cadence=a.cadence
   audible.slot=a.slot;audible.count=a.count;audible.intensity=a.intensity
   return audible
 }
 function contact(q,x,z,nx,nz,out){
   if(destroyed||!liveBody(q)||!Number.isFinite(x+z+nx+nz))return false
   const mass=knockMass(q),h=q.reaction?.motion,ax=x-q.x,az=z-q.z
   const yaw=h?.yaw||0,base=q.active?q.speed:0
   out.vx=(h?h.vx:q.dx*base)-yaw*az
   out.vz=(h?h.vz:q.dz*base)+yaw*ax
   out.mass=mass
   // Articulated coaches cannot turn about their trailer like a sedan.
   // A docked bus, open boarding bay or surveyed bridge is fixed. Moving
   // coaches can still absorb a shove along their lane.
   const fixed=q.elevated||q.r?.deck||q.bus&&(q.bus.stop||q.bus.open>.01||q.bus.release)
   if(fixed||q.bus||q.changing){
     const c=q.dx*nx+q.dz*nz,t=q.dx*nz-q.dz*nx
     out.invMass=fixed?0:c*c/mass
     out.invTangent=fixed?0:t*t/mass
     out.inverseYaw=0
   }else{
     const inv=12/(mass*(q.width*q.width+q.len*q.len))
     out.invMass=1/mass+(ax*nz-az*nx)**2*inv
     out.invTangent=1/mass+(ax*nx+az*nz)**2*inv
     out.inverseYaw=inv
   }
   return true
 }
 // Keep up to three separate pressure centres, in car coordinates. Close
 // contacts deepen one dent rather than moving the whole damaged panel.
 function dent(q,h,nx,nz,x,z,closing){
   if(q.bus||closing<1.34)return
   const dx=x-q.x,dz=z-q.z,ns=q.dx*nz-q.dz*nx,nf=q.dx*nx+q.dz*nz
   const along=bound(2*(dx*q.dx+dz*q.dz)/q.len,1),side=bound(2*(dz*q.dx-dx*q.dz)/q.width,1)
   const amount=min(1,(closing-1.28)*.075*(q.model===6?.63:q.model===5?.81:1))
   const dents=h.dents
   let least=0
   for(let i=0;i<dents.length;i++){
     const d=dents[i]
     if((d.side-side)**2+(d.along-along)**2*4<.44&&d.ns*ns+d.nf*nf>.62){
       d.amount+=amount*(1-d.amount)
       return
     }
     if(d.amount<dents[least].amount)least=i
   }
   const d={side,along,ns,nf,amount,age:0,start:current}
   if(dents.length<3)dents.push(d)
   else if(amount>dents[least].amount)dents[least]=d
 }
 function pulse(q,h,nx,nz,x,z,closing){
   if(closing<=.62||current>=h.start&&current-h.start<.36&&closing<h.closing+2.5)return false
   h.start=current;h.closing=closing
   h.front=q.dx*nx+q.dz*nz;h.side=q.dx*nz-q.dz*nx
   h.twist=bound(((z-q.z)*nx-(x-q.x)*nz)*2/q.len,1)
   h.strength=min(1,min(closing,19)*1860/(knockMass(q)+1860)*.184)
   h.brakes=.23+.63*h.strength
   h.until=current+(closing>1.84?2.34+2.1*h.strength:1.04)
   h.hazard=closing>1.84
   if(q.active){q.brake=1;q.holdBrake=.21}
   dent(q,h,nx,nz,x,z,closing)
   return true
 }
 function wake(q,nx,nz,closing,x,z,jx,jz,a,receiver=true){
   const h=q.reaction??(q.reaction={start:-Infinity,until:0,closing:0,front:0,side:0,twist:0,
     strength:0,brakes:0,hazard:false,chassis:null,dents:[],motion:null,
     alarm:!q.active&&!q.bus&&!q.stand&&!q.commercial&&!q.loading&&!q.worker&&
       q.model!==4&&q.model!==5&&q.model!==6?null:undefined})
   const fresh=pulse(q,h,nx,nz,x,z,closing)
   // Require real normal impulse as well as closing speed. A sideswipe,
   // solver correction or wall rebound cannot set off the whole row.
   if(fresh&&receiver&&h.alarm===null&&closing>=3.4&&jx*nx+jz*nz>=a.mass*.85)trip(q,h)
   if(!a.inverseYaw){
     if(a.invMass>0&&q.active)q.speed=max(0,min(q.speed+1.96,q.speed+(jx*q.dx+jz*q.dz)/a.mass))
     return
   }
   let m=h.motion
   if(!m){
     // An anchored lane coordinate remains live while the visible vehicle
     // slides. This keeps upstream cars, berth reservations and signals
     // aware of its actual progress even across a route seam.
     const anchor={x:q.x,z:q.z,dx:q.dx,dz:q.dz,len:q.len,indicating:1}
     const v=q.active?q.speed:0
     m=h.motion={q,anchor,vx:q.dx*v,vz:q.dz*v,yaw:0,age:0,rest:false,
       priorX:q.x,priorZ:q.z,priorU:q.dx,priorW:q.dz,
       shape:{x:q.x,z:q.z,y:vehicleY(q),fx:q.dx,fz:q.dz,halfLength:q.len*.5,halfWidth:q.width*.5},
       near:[],people:[],count:0}
     struck.push(m)
   }
   m.rest=false
   if(fresh)m.age=0
   m.vx+=jx/a.mass;m.vz+=jz/a.mass
   m.yaw=bound(m.yaw+((x-q.x)*jz-(z-q.z)*jx)*a.inverseYaw,2.86)
 }
 function impact(q,nx,nz,closing,x,z,jx,jz){
   const car=k.playerCar
   const explicit=jx!==undefined||jz!==undefined
   if(explicit&&!Number.isFinite(jx+jz))return false
   if(destroyed||!car?.active||!liveBody(q)||!Number.isFinite(closing+nx+nz)||
      closing<(explicit?0:.62)||!playerOccupies(q,car))return false
   const norm=hypot(nx,nz)
   if(norm<.001)return false
   nx/=norm;nz/=norm
   if(!Number.isFinite(x+z)){
     const r=.5*(abs(q.dx*nx+q.dz*nz)*q.len+abs(q.dx*nz-q.dz*nx)*q.width)
     x=q.x-r*nx;z=q.z-r*nz
   }
   if(!contact(q,x,z,nx,nz,impA))return false
   if(!explicit){
     const old=q.reaction
     if(old&&current>=old.start&&current-old.start<.36&&closing<old.closing+2.5)return false
     const j=closing*1.13/(1/1860+impA.invMass)
     jx=nx*j;jz=nz*j
   }
   if(jx*nx+jz*nz<-.0001)return false
   if(closing>.62||jx*jx+jz*jz>.01)wake(q,nx,nz,closing,x,z,jx,jz,impA)
   return true
 }
 function respond(q,dt,prior){
   const hit=q.reaction,age=current-hit.start
   if(age<0||age>=hit.brakes)return false
   const committed=q.key||q.bus||q.changing
   const decel=committed?1.67:3.2+hit.strength*2.3
   q.speed=min(q.speed,max(committed?1.32:0,prior-decel*dt))
   return true
 }
 const face={nx:0,nz:0,x:0,z:0}
 // Centre the manifold over the overlapping edge. At an oblique hit the
 // support of one rectangle lies on a corner; a square hit lies along
 // both edges and should produce little or no torque.
 function touchPoint(q,nx,nz,s,out){
   const u=q.dx*nx+q.dz*nz,v=q.dx*nz-q.dz*nx
   const a=q.len*.5,b=q.width*.5
   const x=q.x*nz-q.z*nx
   const c=x+s*((abs(u)>.067?Math.sign(u)*a*v:0)-(abs(v)>.067?Math.sign(v)*b*u:0))
   const w=(abs(u)<=.067?a*abs(v):0)+(abs(v)<=.067?b*abs(u):0)
   out.lo=c-w;out.hi=c+w
   return q.x*nx+q.z*nz+s*(abs(u)*a+abs(v)*b)
 }
 function overlap(q,x,z,fx,fz,l,w){
   const a=q.len*.5,b=q.width*.5,dx=x-q.x,dz=z-q.z
   if(abs(dx)>a+b+l+w||abs(dz)>a+b+l+w)return 0
   const c=abs(q.dx*fx+q.dz*fz),s=abs(q.dx*fz-q.dz*fx)
   const A=q.dx*dx+q.dz*dz,B=q.dx*dz-q.dz*dx,C=fx*dx+fz*dz,D=fx*dz-fz*dx
   const i=a+l*c+w*s-abs(A),j=b+l*s+w*c-abs(B),k=l+a*c+b*s-abs(C),h=w+a*s+b*c-abs(D)
   const d=min(i,j,k,h)
   if(d<=0)return 0
   if(d===i){face.nx=A<0?-q.dx:q.dx;face.nz=A<0?-q.dz:q.dz}
   else if(d===j){face.nx=B<0?q.dz:-q.dz;face.nz=B<0?-q.dx:q.dx}
   else if(d===k){face.nx=C<0?-fx:fx;face.nz=C<0?-fz:fz}
   else {face.nx=D<0?fz:-fz;face.nz=D<0?-fx:fx}
   return d
 }
 function cascade(a,b,nx,nz,x,z,speed,kind){
   if(speed<=1.2)return
   for(let i=0;i<recentPairs.length;i++){
     const p=recentPairs[i]
     if((p.a===a&&p.b===b||p.a===b&&p.b===a)&&current-p.time<.32)return
   }
   recentPairs.push({a,b,time:current})
   if(collisionHistory.length>=6)collisionHistory.pop()
   collisionHistory.unshift({id:++collisionID,x,y:vehicleY(a)+.48,z,nx:-nx,nz:-nz,kind,
      side:bound(((z-a.z)*a.dx-(x-a.x)*a.dz)*2/a.width,1),
      along:bound(((x-a.x)*a.dx+(z-a.z)*a.dz)*2/a.len,1),normalSpeed:speed,speed,age:0})
 }
 const halfBus={}
 function bump(m,b,body){
   const a=m.q
   if(a===b||abs(a.x-b.x)>15||abs(a.z-b.z)>15)return false
   let p=b
   if(body){
     p=halfBus
     p.dx=body.dx;p.dz=body.dz
     const front=body===b.bus.head
     p.x=body.x+p.dx*(front?.74:-2.125);p.z=body.z+p.dz*(front?.74:-2.125)
     p.len=front?10.68:7.91;p.width=2.55
   }
   const d=overlap(a,p.x,p.z,p.dx,p.dz,p.len*.5,p.width*.5)
   if(!d)return false
   const {nx,nz}=face
   const plane=.5*(touchPoint(a,nx,nz,1,impA)+touchPoint(p,nx,nz,-1,impB))
   const edge=.5*(max(impA.lo,impB.lo)+min(impA.hi,impB.hi))
   const x=plane*nx+edge*nz,z=plane*nz-edge*nx
   if(!contact(a,x,z,nx,nz,impA)||!contact(b,x,z,nx,nz,impB))return false
   const vx=impA.vx-impB.vx,vz=impA.vz-impB.vz
   const closing=vx*nx+vz*nz
   if(closing>.002){
     const j=closing*(1+min(.16,closing*.019))/(impA.invMass+impB.invMass)
     const t=bound((vx*nz-vz*nx)/(impA.invTangent+impB.invTangent),j*.23)
     const jx=j*nx+t*nz,jz=j*nz-t*nx
     wake(a,-nx,-nz,closing,x,z,-jx,-jz,impA,false)
     wake(b,nx,nz,closing,x,z,jx,jz,impB)
     cascade(a,b,nx,nz,x,z,closing,b.bus?'bus':b.active?'car':'parked')
   }
   // Split the overlap by inverse mass. A docked or kinematic coach
   // cannot be shifted sideways off its service path.
   const other=b.reaction?.motion
   const part=other&&!other.rest?(d+.00008)*impA.mass/(impA.mass+impB.mass):0
   a.x-=(d+.00008-part)*nx;a.z-=(d+.00008-part)*nz
   if(part){b.x+=part*nx;b.z+=part*nz;b.dirty=true}
   return true
 }
 let gathering
 function gatherCar(x,z,u,v,l,w,s,y,kind,phase,reason,q){
   const m=gathering
   if(abs(m.y-y)>2.13||q===m.q)return
   if(!q){gatherPerson(x,z,u,v,s,y,null,l,w);return}
   if(kind!=='trailer'||m.near[m.near.length-1]!==q)m.near.push(q)
 }
 function gatherPerson(x,z,dx,dz,s,y,actor,l=.345,w=.345){
   const m=gathering
   if(abs(y-m.y)>1.81)return
   const p=m.people[m.count]??(m.people[m.count]={})
   m.count++
   p.x=x;p.z=z;p.dx=dx;p.dz=dz;p.l=l;p.w=w
 }
 function gather(m){
   gathering=m;m.gathered=current;m.near.length=0;m.count=0
   const q=m.q,r=6.7+q.len*.5
   m.y=vehicleY(q)
   nearCars(q.x,q.z,r,gatherCar)
   k.world?.motion?.p?.nearPeds?.(q.x,q.z,r,gatherPerson)
   // Only free bodies in the first part of a crash may hit a fixture.
   // Never query it during route following or the lane recovery blend.
   m.fixtures=m.age<1.02?k.world?.motion?.f?.boxes?.(q.x,q.z,r):null
   if(!k.playerCar?.active&&!k.flying&&!k.rider)gatherPerson(eye.x,eye.z,0,1,0,eye.y-1.655)
   gathering=null
 }
 // The GT sweep runs before the traffic pass. Never integrate a second
 // time into that occupied pose; resolve remaining body rotation here.
 function shield(m,x,z,dx,dz,l,w){
   const q=m.q,d=overlap(q,x,z,dx,dz,l,w)
   if(!d)return false
   const {nx,nz}=face
   const speed=max(0,m.vx*nx+m.vz*nz)
   m.vx-=speed*nx;m.vz-=speed*nz
   if(abs(m.yaw)>.001)m.yaw*=.42
   q.x-=(d+.00005)*nx;q.z-=(d+.00005)*nz
   return true
 }
 function protect(m){
   let nudged=false
   for(let i=0;i<m.count;i++){
     const p=m.people[i]
     if(shield(m,p.x,p.z,p.dx,p.dz,p.l,p.w))nudged=true
   }
   const car=k.playerCar||k.parkedCar
   if(car?.active&&abs(car.y-m.y)<2.2){
     const g=car.guardDoor
     if(g&&shield(m,g.x,g.z,g.fx,g.fz,g.halfLength,g.halfWidth))nudged=true
     // Match CityMotor.occupied (35 mm beyond the physical shell).
     if(shield(m,car.x,car.z,car.fx,car.fz,car.halfLength+.035,car.halfWidth+.035))nudged=true
   }
   const walk=k.fareWalk
   if(walk&&abs(walk.y-m.y)<2.2&&shield(m,walk.x,walk.z,walk.fx,walk.fz,walk.halfLength,walk.halfWidth))nudged=true
   return nudged
 }
 const slow=(a,d)=>a-bound(a,d)
 function roll(m,dt){
   const q=m.q
   m.priorX=q.x;m.priorZ=q.z;m.priorU=q.dx;m.priorW=q.dz
   m.age+=dt
   if(q.active&&q.want>.06&&m.age>1.02&&abs(m.yaw)<.45){
     // Once tyres bite, regain the measured lane without a pose jump.
     // The same headway, crossing locks and signals still bound drive.
     const p=m.anchor,u=p.dx,w=p.dz,x=p.x-q.x,z=p.z-q.z
     const err=Math.atan2(q.dx*w-q.dz*u,q.dx*u+q.dz*w)
     const lateral=u*z-w*x
     const target=abs(err)>1.07?0:min(q.want,abs(lateral)>.7?3.6:Infinity)
     const v=u*m.vx+w*m.vz,r=u*m.vz-w*m.vx
     const side=r+bound(bound(lateral*2.9,1.86)-r,dt*7.25)
     const forward=v+bound(target-v,dt*(target>v?2.56:6.15))
     m.vx=u*forward-w*side;m.vz=w*forward+u*side
     // Turn into the correction so the wheels lead the merge. A rigid
     // forward heading during recovery would look like sideways skating.
     const aim=err+Math.atan2(side,max(3.6,forward))
     m.yaw+=bound(bound(aim*5.31,1.38)-m.yaw,dt*7)
   }else{
     // Separate tyre grip along each axle from sliding across it. The
     // brake response lags the initial crush on a moving vehicle.
     const heavy=q.model===6||q.model===5
     const brake=!q.active?6.92:m.age<.16?.62:heavy?4.03:5.1
     const v=slow(q.dx*m.vx+q.dz*m.vz,brake*dt)
     const r=slow(q.dx*m.vz-q.dz*m.vx,(heavy?6.25:7.42)*dt)
     m.vx=q.dx*v-q.dz*r;m.vz=q.dz*v+q.dx*r
     m.yaw=slow(m.yaw,dt*(1.24+abs(m.yaw)*1.42))
   }
   q.x+=dt*m.vx;q.z+=dt*m.vz
   const angle=m.yaw*dt
   if(angle){
      const u=q.dx,c=cos(angle),s=sin(angle)
      q.dx=c*u-s*q.dz;q.dz=s*u+c*q.dz
   }
   q.dirty=true
 }
 // Probe wheel paths against the resident road grid. A parking record may
 // already straddle a mask seam; constrain a patch as soon as it reaches
 // road instead of ejecting the car from its original pose.
 // Inside the hand-modelled SoHo block the archive leaves the road to
 // the local street mesh. Use exactly the same mask as the driven car.
 const pilotRoad=soho&&k.survey?.X&&window.CityGeo&&window.CityMotor?.roadProfile?.(k,window.CityGeo.zone).surface
 const pilotMask=(x,z)=>pilotRoad(x,z)?-.145:0
 function strikeFixture(m){
   const q=m.q,f=k.world?.motion?.f
   if(!f?.impact||m.age>=1.02)return
   for(const b of m.fixtures){
     if(b.down||!b.mass||abs(m.y-b.ground)>1.58||b.part!=='lamp'&&b.part!=='bin')continue
     if(!overlap(q,b.x,b.z,b.dx,b.dz,b.len*.5,b.width*.5))continue
     const {nx,nz}=face
     if(!contact(q,b.x,b.z,nx,nz,impA)||!impA.inverseYaw)continue
     const closing=impA.vx*nx+impA.vz*nz
     if(closing<1.34||f.locked?.(b,closing)||!f.impact(b,nx,nz,closing))continue
     // Resolve a single small recoil at the corner which sheared the
     // column. Do not separate against an obstacle that is now loose.
     const impulse=closing/(impA.invMass+1/b.mass)
     const lever=(b.x-q.x)*nz-(b.z-q.z)*nx
     m.vx-=nx*impulse/impA.mass;m.vz-=nz*impulse/impA.mass
     m.yaw=bound(m.yaw-impulse*lever*impA.inverseYaw,2.86)
     cascade(q,b,nx,nz,b.x,b.z,closing,b.part)
   }
 }
 function curbs(m){
   const measure=pilotRoad&&!m.q.yard&&window.CityGeo.zone(m.q.x,m.q.z,6)?pilotMask:k.world?.measure
   if(!measure)return false
   const q=m.q,L=q.len*.336,W=q.width*.389,target=q.yard?-.19:-.145
   for(let i=0;i<5;i++){
     const a=i===4?0:i<2?L:-L,b=i===4?0:i%2?W:-W
     const x=q.x+q.dx*a-q.dz*b,z=q.z+q.dz*a+q.dx*b
     if(measure(x,z,true)===target)continue
     const p=m.priorX+m.priorU*a-m.priorW*b,r=m.priorZ+m.priorW*a+m.priorU*b
     if(measure(p,r,true)!==target)continue
     let nx=+(measure(x-.24,z,true)===target)- +(measure(x+.24,z,true)===target)
     let nz=+(measure(x,z-.24,true)===target)- +(measure(x,z+.24,true)===target)
     if(!nx&&!nz){nx=x-p;nz=z-r}
     const len=hypot(nx,nz)||1
     nx/=len;nz/=len
     const vn=max(0,m.vx*nx+m.vz*nz)
     const lever=(x-q.x)*nz-(z-q.z)*nx,closing=vn+m.yaw*lever
     // Pivot back off the raised edge while retaining tangential carry.
     if(closing>2.15&&vn>1.5){
       cascade(q,null,nx,nz,x,z,closing,'kerb')
       const h=q.reaction
       pulse(q,h,-nx,-nz,x,z,closing*.49)
     }
     m.vx-=nx*vn*1.065;m.vz-=nz*vn*1.065
     m.yaw=bound(m.yaw*.33-lever*vn*.034,1.49)
     q.dx=m.priorU;q.dz=m.priorW
     const into=(q.x-m.priorX)*nx+(q.z-m.priorZ)*nz
     q.x-=max(0,into)*nx;q.z-=max(0,into)*nz
     if(measure(q.x+q.dx*a-q.dz*b,q.z+q.dz*a+q.dx*b,true)!==target){
       q.x=m.priorX;q.z=m.priorZ
     }
     return true
   }
   return false
 }
 function clearToRejoin(m){
   const p=m.anchor,car=k.playerCar||k.parkedCar
   p.width=m.q.width
   if(car?.active&&abs(car.y-m.y)<2.2){
     if(overlap(p,car.x,car.z,car.fx,car.fz,car.halfLength+.035,car.halfWidth+.035))return false
     const g=car.guardDoor
     if(g&&overlap(p,g.x,g.z,g.fx,g.fz,g.halfLength,g.halfWidth))return false
   }
   const walk=k.fareWalk
   if(walk&&abs(walk.y-m.y)<2.2&&overlap(p,walk.x,walk.z,walk.fx,walk.fz,walk.halfLength,walk.halfWidth))return false
   for(let i=0;i<m.near.length;i++){
     const q=m.near[i]
     if(overlap(p,q.x,q.z,q.dx,q.dz,q.len*.5,q.width*.5))return false
   }
   for(let i=0;i<m.count;i++){
     const v=m.people[i]
     if(overlap(p,v.x,v.z,v.dx,v.dz,v.l,v.w))return false
   }
   return true
 }
 function settle(m,dt){
   const q=m.q,hit=q.reaction
   const dx=q.x-m.priorX,dz=q.z-m.priorZ
   const along=dx*q.dx+dz*q.dz
   q.spin=(q.spin+along/q.radius)%6.283185307
   q.steer+=dt*7.2*(bound(m.yaw*.34,.346)-q.steer)
   q.dirty=true
   // A stopped car is also a short-range obstacle for other lanes.
   const box=m.shape
   box.x=q.x;box.z=q.z;box.y=m.y;box.fx=q.dx;box.fz=q.dz
   q.speed=max(0,m.vx*q.dx+m.vz*q.dz)
   if(!q.active){
     if(!m.vx&&!m.vz&&!m.yaw){
       m.rest=true;m.near.length=0;m.count=0;q.speed=0
     }
     return
   }
   const p=m.anchor,x=q.x,z=q.z,u=q.dx,w=q.dz
   const ds=bound((x-p.x)*p.dx+(z-p.z)*p.dz,1.2)
   if(ds&&ds+q.s>=0){
     // Reuse route transitions and reservations, cache only the nominal
     // centreline pose. Wheels have already advanced by actual travel.
     const spin=q.spin,steer=q.steer
     laneMove(q,ds,dt)
     if(!drivers.has(q))return
     q.spin=spin;q.steer=steer
     p.x=q.x;p.z=q.z;p.dx=q.dx;p.dz=q.dz
     q.x=x;q.z=z;q.dx=u;q.dz=w
   }
   q.holdBrake=.19
   q.brake=m.age<1.05||q.speed<.14||q.want<q.speed?1:0
   if(m.age>1.06&&abs(m.yaw)<.079&&abs(p.x-x)+abs(p.z-z)<.019&&abs(u-p.dx)+abs(w-p.dz)<.021&&clearToRejoin(m)){
     q.x=p.x;q.z=p.z;q.dx=p.dx;q.dz=p.dz
     hit.motion=null
   }else if(q.want<=.06&&m.age>.84&&!m.vx&&!m.vz&&!m.yaw){
     // Do not repeatedly force a stationary wreck back into the same
     // red-light queue. Wake it on a new push or when space opens up.
     m.rest=true;m.near.length=0;m.count=0;q.speed=0;q.brake=1
   }
 }
 function advanceCrash(dt){
   for(let i=collisionHistory.length-1;i>=0;i--)if((collisionHistory[i].age+=dt)>2)collisionHistory.length=i
   while(recentPairs.length&&current-recentPairs[0].time>.36)recentPairs.shift()
   let awake=0
   for(let i=struck.length-1;i>=0;i--){
     const m=struck[i]
     if(!liveBody(m.q)||m.q.reaction?.motion!==m){struck.splice(i,1);continue}
     if(m.rest&&m.q.active&&m.q.want>.22){m.rest=false;m.age=1.06}
     if(!m.rest){gather(m);awake++}
   }
   if(!awake)return
   const steps=Math.ceil(dt*90-1e-7)||1,h=dt/steps
   for(let j=0;j<steps;j++){
     for(let i=0;i<struck.length;i++){
       const m=struck[i]
       if(m.rest||!liveBody(m.q)||m.q.reaction?.motion!==m)continue
       if(m.gathered!==current)gather(m)
       roll(m,h)
     }
     // Bounded sequential contact iterations. New participants are
     // integrated on the next substep, without running traffic twice.
     for(let pass=0;pass<(struck.length>2?10:5);pass++){
       let any=false
       for(let i=struck.length-1;i>=0;i--){
         const m=struck[i]
         if(m.rest||m.gathered!==current||m.q.reaction?.motion!==m)continue
         for(let n=0;n<m.near.length;n++){
           const b=m.near[n]
           if(b.bus?.long){
             if(bump(m,b,b.bus.head)||bump(m,b,b.bus.rear))any=true
           }else if(bump(m,b))any=true
         }
         if(!pass&&m.fixtures?.length)strikeFixture(m)
         if(curbs(m))any=true
         if(protect(m))any=true
       }
       if(!any)break
     }
     for(let i=0;i<struck.length;i++){
       const m=struck[i]
       if(!m.rest&&m.gathered===current&&m.q.reaction?.motion===m&&liveBody(m.q))settle(m,h)
       if(j===steps-1)m.fixtures=null
     }
   }
   invalidateNearby()
 }
 function avoid(m,q,dt){
   if(m.q===q||abs(m.q.x-q.x)>54||abs(m.q.z-q.z)>54)return
   if(abs(vehicleY(m.q)-vehicleY(q))>2.1)return
   const gap=boxDistance(q,0,m.shape,0)
   if(gap!==Infinity){
     const available=max(0,gap-.85)
     q.limit=min(q.limit,available/max(.001,dt))
     q.want=min(q.want,q.limit,sqrt(5.2*available))
   }
 }
 // Damped suspension travel is visual. Keep the surveyed road matrix,
 // oriented contact box and four tyre patches fixed. A single scratch
 // frame is copied by the ordinary instancing pass and never retained.
 const bedFrame={T,height:ground}
 let shockBed
 function recoil(q){
   const hit=q.reaction,t=current-hit.start
   if(t>1.25||!window.parts.carBed)return
   const bed=window.parts.carBed(bedFrame,q)
   if(!bed)return
   const w=shockBed??(shockBed={matrix:new T.Matrix4(),load:new Float32Array(4),local:new T.Matrix4()})
   const heavy=q.model===5||q.model===6,L=.5*q.len
   const front=heavy?L-.88:L*(q.model===2?.641:q.shell===15?.598:q.model===0||q.model===4||q.model===8?.628:.598)
   const rear=heavy?L-(q.shell===14?2.11:1.18):L*(q.model===2?.664:.591)
   const track=q.width*.5-(heavy?.184:.133)
   const energy=hit.strength*Math.exp(-4.2*t)
   const pitch=hit.front*.034*energy*sin(17.1*t)*min(1,4.6/q.len)
   const roll=-hit.side*.079*energy*sin(14.4*t)
   const torque=hit.twist*.014*energy*sin(13.2*t)
   const lift=.017*energy*sin(24.8*t)
   const m=w.local.makeRotationX(pitch)
   m.multiply(tilt.makeRotationZ(roll)).multiply(tilt.makeRotationY(torque)).setPosition(0,lift,0)
   w.matrix.multiplyMatrices(bed.matrix,m)
   const e=m.elements
   for(let j=0;j<4;j++){
     const x=j%2?track:-track,z=j<2?-front:rear
     w.load[j]=.145+(bed.load[j]-.145-lift-e[1]*x-e[9]*z)/e[5]
   }
   hit.chassis=w
 }
 // Use the real upcoming path for a turn, merge or berth. A single
 // forward ray misses a turning bus's tail and can stop a whole lane
 // for a car parked around a bend on the opposite side of a divider.
 const aheadPose={},aheadHead={},aheadRear={}
 function playerDistance(q,minimum=0){
  const car=k.playerCar||k.parkedCar
  if(!car?.active)return Infinity
  let distance=boxDistance(q,minimum,car,car.speed)
  // During entry and exit the stationary open door and driver have a
  // second, short footprint. Keep it out of the impact solver. Shrinking
  // the reservation back to the car is immediate on closing the door.
  const door=car.guardDoor
  if(door&&distance>0)distance=min(distance,boxDistance(q,minimum,door,0))
  // A passenger crossing to the curb is a stationary reservation until
  // both feet reach the sidewalk, including while the door is closing.
  const walk=k.fareWalk
  if(walk&&distance>0)distance=min(distance,boxDistance(q,minimum,walk,0))
  return distance
 }
 function boxDistance(q,minimum,car,speed){
  const dx=car.x-q.x,dz=car.z-q.z
  if(abs(dx)>56||abs(dz)>56)return Infinity
  const bicycle=q.bike,reach=min(42,max(minimum,7+q.speed*.68+q.speed*q.speed/5.4))
  const L=q.len*.5,W=bicycle?.376:q.width*.5,along=dx*q.dx+dz*q.dz
  const side=q.dx*car.fz-q.dz*car.fx,closing=side*speed
  const crossing=abs(closing)>1.1&&(q.dx*dz-q.dz*dx)*closing<0&&along>0
  const range=reach+L+4+(crossing?min(12,abs(closing)):0)
  if(dx*dx+dz*dz>range*range)return Infinity
  // A bumper can come to rest beside an already passing vehicle.
  // At a tangent, drop the courtesy margin while still testing both
  // full bodies, including across small survey seams and lane bends.
  const lateral=abs(q.dx*dz-q.dz*dx)-W-abs(side)*car.halfLength-abs(q.dx*car.fx+q.dz*car.fz)*car.halfWidth
  const alongside=abs(speed)<.32&&abs(along)<L+3.6&&lateral>=-.023&&lateral<.18
  const margin=alongside?0:.095
  const b=q.bus,tr=q.changing,p=aheadPose
  if(b?.long){
   const rear=b.rear
   aheadRear.x=rear.x;aheadRear.z=rear.z;aheadRear.dx=rear.dx;aheadRear.dz=rear.dz
  }
  p.len=q.len;p.indicating=1;p.takesBranch=q.takesBranch
  let r=q.r,s=q.s,d=0,hops=0
  while(d<reach){
   const h=d<1.45?.213:d<6?.48:.81
   d+=h
   if(bicycle){
    p.dx=q.dx;p.dz=q.dz;p.x=q.x+d*q.dx;p.z=q.z+d*q.dz
   }else{
    s+=h
    while(s>=r.length){
     if(!r.target||++hops>20)return Infinity
     s+=(r.entry||0)-r.length
     r=q.takesBranch&&r.branch||r.target
    }
    walk(r,s,p)
    if(tr){
     const l=q.s+d-tr.start
     if(l<tr.travel)blendLane(p,tr.from.legs[0],tr.s0+l,l/tr.travel,tr.travel)
    }
    if(b?.berth){
     const at=b.berth
     buses.pullIn(p,at.offset,at.span,at.d-d)
    }
    if(b?.long)buses.articulate(p,aheadHead,aheadRear)
   }
   // A transverse cut and an avenue can occupy the same plan location.
   // Resolve height only on an actual horizontal conflict.
   for(let j=0;j<=(crossing?1:0);j++){
    const f=j?min(1.02,d/max(3,q.speed)):0
    const x=car.x+f*speed*car.fx,z=car.z+f*speed*car.fz
    const touches=b?.long?intersectsPlayer(car,x,z,aheadHead,.74,5.34,1.275,margin)||
     intersectsPlayer(car,x,z,aheadRear,-2.125,3.955,1.275,margin):
     intersectsPlayer(car,x,z,p,0,L,W,margin)
    if(!touches)continue
    const y=!bicycle&&r.deck?p.roadY:ground(p.x,p.z)
    if(abs(y-car.y)<2.55)return max(0,d-h)
   }
  }
  return Infinity
 }
 // A stopped car just beyond the far crosswalk can leave insufficient
 // space even though the intersection itself is empty. Check that the
 // whole vehicle can leave before claiming the shared intersection.
 function playerBlocksExit(q,r,offset){
  const car=k.playerCar||k.parkedCar
  if(!car?.active||abs(car.speed)>1.35)return false
  const need=offset+beyond(r)+(r.beyond||0)+q.len*.5+1.08
  return playerDistance(q,need)<need
 }
 // A street with more than one incoming stream can fill in several
 // cycles even when each feeder individually has plenty of space. When
 // the standing queue covers half a block, delay *new* dispatches beyond
 // the camera. Existing cars continue clearing under the normal signals.
 function backlogged(entry){
  if(!entry.feeder)return false
  let p=entry,d=0
  const horizon=entry.sohoFeed?1080:635
  for(let i=0;p&&i<19&&d<horizon;i++){
   if(p.vehicles.length>=3){
    let metres=0
    for(const q of p.vehicles)if(q.speed<1.2)metres+=q.len+1.84
    if(metres>max(18,(entry.sohoFeed?.71:.52)*(p.length-p.stop)))return true
   }
   d+=p.length;p=(p.join?.to||p).target
  }
  return false
 }
 // Dispatch finishes before any driver plans a move. Snapshot Set order
 // once so merging, yielding, braking and steering share the same actors.
 // New riders can arrive between ticks, never partway through a tick.
 const active=[],cycles=[]
 let nd=0
 const collect=q=>{active[nd++]=q}
 function step(time,dt){
  const phase=phaseAt(time)
  const riders=k.walkers?.bikes?.riders
  for(const r of roads.values()){
   if(!r.source||time<r.at)continue
   const d2=(eye.x-r.x)**2+(eye.z-r.z)**2
   // Begin beyond the junction itself. A short CSCL connector may run
   // from one median to the next within a single large intersection.
   let entry=r
   for(let i=0;entry&&i<9&&entry.length<entry.stop+32;i++)entry=entry.target
   if(!entry||entry.length<entry.stop+32||d2<48*48||
      (entry.x-eye.x)**2+(entry.z-eye.z)**2<48*48||entry.vehicles.some(q=>q.s<26.6)){
     r.at=time+1.1;continue
   }
   if(backlogged(entry)){r.at=time+4.4;continue}
   let start=max(entry.sohoHead||0,entry.transit||!entry.from.length?16.4:14)
   // When the streaming boundary falls at the downstream half of a
   // zebra, a fixed 16 m dispatch would be rejected on every attempt.
   // Start beyond the final stripe and still outside the player's view.
   if(entry.westExit||entry.westBars){
    let u=start
    if(entry.westExit)for(const s of entry.westExit)if(abs(u-s)<10.2)u=s+10.4
    if(entry.westBars)for(const s of entry.westBars)if(abs(u-s-4.6)<10.2)u=s+15
    if(u>start&&u<entry.length-entry.stop-9.4){
      const p=entry.legs.find(a=>u<a.start+a.length)||entry.legs.at(-1),d=u-p.start
      if((p.x+p.dx*d-eye.x)**2+(p.z+p.dz*d-eye.z)**2<48**2){r.at=time+1.1;continue}
      if(entry.vehicles.some(q=>q.s<u+10.2)){r.at=time+1.1;continue}
      start=u
    }
   }
   const dispatched=spawn(entry,start)
   const interval=entry.branch?5.62:entry.transit?(dispatched?23.6:6.5):entry.midtown?(entry.speed>=9.15?entry.id<0?5.56:5.21:7.44):r.speed>=9.15?7.17:10.8
   r.at=time+interval*entry.share*entry.meter*(eco?1.62:1)*(.71+.61*r.rand())
  }
  let nc=0
  if(riders)for(const b of riders)cycles[nc++]=b
  if(cycles.length>nc)cycles.length=nc
  nd=0
  drivers.forEach(collect)
  if(active.length>nd)active.length=nd
  locks.clear()
  for(let i=0;i<lockCount;i++)lockSlots[i].q=null
  lockCount=0
  if(zipper)prepareJoins(time)
  claims.clear()
  for(let i=0;i<nd;i++){
   const q=active[i]
   if(q.reserved>0)reserve(q.key,q,q.approach)
   if(q.tail>0)reserve(q.tailKey,q,q.tailApproach)
   // At an oblique fork, clear the oldest waiting stream first. Without
   // a gap a continuous through platoon can starve the merging approach.
   const r=q.r
   if(r.yielding&&(!r.signal||r.axis===phase)&&q.speed<.5&&q.gap>3&&
      q.s>r.length-r.stop-q.len*.5-.8&&q.key!==r.node&&hasExit(q,r,time)){
    q.waitSince??=time
    const first=claims.get(r.node)
    if(!first||first.waitSince>q.waitSince)claims.set(r.node,q)
   }else q.waitSince=undefined
  }
  const rider=k.bikeRide?.bike
  const approach=rider?.street?.upcoming?.(rider)
  for(let i=0;i<nd;i++)anticipate(active[i],time,dt,phase,nc,approach)
  for(let i=0;i<nd;i++)advance(active[i],dt)
  if(struck.length||collisionHistory.length||recentPairs.length)advanceCrash(dt)
 }
 function anticipate(q,time,dt,phase,nc,approach){
   headway(q)
   // Keep the original clearance at a standstill but allow a longer
   // following interval as a heavy delivery body picks up speed.
   const interval=q.model===6?.982:q.model===5?.903:.784
   let room=q.gap,v=min(q.v,sqrt(max(0,q.leader*q.leader+5*(room-q.leader*interval))))
   if(q.r.deck)v=min(v,q.roadLimit)
   else if(q.r.branch&&q.takesBranch)v=min(v,sqrt(26.83+5.1*max(0,q.r.length-q.s)))
   if(q.r.arc)v=min(v,q.r.corner?sqrt((q.r.bendSpeed2||24.01)+5.2*max(0,q.r.bendAt-q.s)):6.3)
   const join=laneChange(q),request=q.r.request
   if(join){
    room=min(room,join.start-q.s)
    v=min(v,sqrt(5.7*max(0,room)))
   }
   if(request&&!q.changing){
    const j=request.intendedLane
    const distance=j.start+j.offset-q.s-(request.len+q.len)*.5-2.66
    // Let a vehicle already abreast proceed. The following driver makes
    // the gap only if they can reach it without emergency braking.
    if(distance>=-.02&&distance+.2>=q.speed*q.speed/8){
     room=min(room,distance);v=min(v,sqrt(5.7*max(0,room)))
    }
   }
   // The pedestrian can walk through a stopped queue or cross a live lane.
   const yo=window.__CS?.yo||eye,ex=yo.x-q.x,ez=yo.z-q.z,s=ex*q.dx+ez*q.dz
   const walkerAhead=!k.playerCar?.active&&!k.flying&&k.rider!==q&&s>0&&s<23&&abs(q.dx*ez-q.dz*ex)<q.width*.5+1.08&&
      abs(yo.y-(q.r.deck?q.roadY:q.dirty?ground(q.x,q.z):q.y))<3.45
   if(approach&&!q.elevated&&abs(ex)<49&&abs(ez)<49){
    const crossing=approach(q)
    if(crossing<room){room=crossing;q.waitCause='crossing';v=min(v,sqrt(7*room))}
   }
   if(walkerAhead){
    const libre=s-.5*q.len-1.25
    q.mira=(q.mira||0)+dt
    if(window.__CS&&q.speed>.6){if(q.mira>.45)v=min(v,max(.02,sqrt(7*max(0,libre))))}
    else{room=min(room,libre);v=min(v,sqrt(7*max(0,room)))}
   }else q.mira=0
   if(window.__CS?.obs&&!q.elevated)for(const o of __CS.obs){
    const x=o.x-q.x,z=o.z-q.z,a=x*q.dx+z*q.dz
    const c=abs(q.dx*o.fx+q.dz*o.fz),e=sqrt(max(0,1-c*c))
    if(a<=0||a>40||abs(q.dx*z-q.dz*x)>q.width*.5+e*o.l+c*o.r)continue
    const libre=a-q.len*.5-c*o.l-e*o.r-1,w=max(0,o.vx*q.dx+o.vz*q.dz)
    if(q.speed>.6)v=min(v,max(.02,sqrt(w*w+7*max(0,libre))))
    else if(libre<1){room=min(room,max(0,libre));v=min(v,sqrt(7*room))}
   }
   // A rider already across the line may be held in the junction by
   // a queue in another lane. Protect that rider through a phase change.
   if(!q.elevated)for(let j=0;j<nc;j++){
    const b=cycles[j],x=b.x-q.x,z=b.z-q.z
    if(abs(x)>21||abs(z)>21)continue
    const ahead=x*q.dx+z*q.dz
    if(ahead<=0||ahead>21)continue
    const cross=q.dx*z-q.dz*x,closing=(q.dx*b.dz-q.dz*b.dx)*(b.speed||0)
    if(abs(cross)>q.width*.5+.84+(cross*closing<0?min(1.19,abs(closing)*.32):0))continue
    if(ahead-q.len*.5-1.43<=room)q.waitCause='crossing'
    room=min(room,ahead-q.len*.5-1.43)
    v=min(v,sqrt(7*max(0,room)))
   }
   let r=q.r,offset=r.length-q.s
   for(let i=0;r&&i<6&&(offset<50||r.westBars&&offset-r.length<50||r.markedEnd!=null&&offset-r.stop<50);i++){
    let westHold=false
    if(r.westBars)for(const bar of r.westBars){
     // A driver committed through Chambers has already reserved
     // this downstream zebra. Do not hold it inside the junction.
     if(bar<11&&q.key===5861&&r.node===192)continue
     const clear=offset-r.length+bar-q.len*.5
     if(clear<-.121||clear>48)continue
     const red=r.westPair||r.westLead?(phase!=='Z'||phaseAt(time+(r.westLead||4.8))!=='Z')&&
       !(phase==='Z'&&clear<q.speed*q.speed/7):phase!=='Z'&&!(phase==='z'&&clear<q.speed*q.speed/7)
     const tail=room<clear+q.len+(r.westPair?28:8.17)&&q.leader<5
     if((red||tail)&&(!r.node||q.key!==r.node)){
       westHold=true
       if(clear<=room){q.waitAxis='Z';q.waitCause=red&&phase!=='Z'?'signal':'queue'}
       room=min(room,clear);v=min(v,sqrt(max(0,5.7*clear)))
     }
    }
    if(r.node&&r.node!==q.key&&(r.markedEnd==null||offset>=r.stop-.2)){
     const clearance=offset-r.stop-.5*q.len
     // Vehicles following the same directed lane are separated by their
     // measured headway. Test every committed tail so an opposing car
     // cannot hide a slower parallel vehicle still clearing the junction.
     let occupied=false
     const stream=r.stream||r.approach
     if(r.yielding){
       const first=claims.get(r.node)
       if(first&&(first.r.stream||first.r.approach)!==stream)occupied=true
     }
     for(let slot=locks.get(r.node);slot;slot=slot.next){
      const holder=slot.q
      if(holder===q||slot.approach===stream)continue
      if(r.node===1313&&(stream===331&&(slot.approach===1201||slot.approach===3624)||
         slot.approach===331&&(stream===1201||stream===3624)))continue
      // The winding bend of Park Terrace East (4769) narrows after the
      // approach and two bodies cannot safely occupy it side by side.
      if(!r.box&&!r.corner&&!holder.r.corner&&r.node!==2915&&r.node!==946&&r.node!==3544&&r.node!==4769&&
         q.dx*holder.dx+q.dz*holder.dz<-.976&&
         abs((holder.x-q.x)*q.dz-(holder.z-q.z)*q.dx)>2.68)continue
      occupied=true;break
     }
     const red=r.signal&&phase!==r.axis&&!(phase===(r.axis==='X'?'x':'z')&&clearance<q.speed*q.speed/7)
     const tail=room<offset+beyond(r)+q.len*.5&&q.leader<2.6
     // A STOP sign needs a full stationary interval at the line. Time
     // spent further back in a queue never contributes. Hold a turning
     // driver before the first stripe while either arm has walkers.
     if(r.dwell&&clearance<20){
       q.signWait=clearance<.07&&q.speed<.04?(q.signWait||0)+dt:0
       if(q.signWait<r.dwell||k.crossings&&curveLimit(q,k.crossings.lines)!==Infinity)occupied=true
     }
     const blocked=westHold||red||occupied||tail||
      clearance<18&&(!hasExit(q,r,time)||clearance>=-.01&&playerBlocksExit(q,r,offset))
     if(clearance>-.36&&blocked){
      if(clearance<=room){
       q.waitAxis=r.signal?r.axis:null
       q.waitCause=red?'signal':r.dwell&&q.signWait<r.dwell?'stop':occupied?'crossing':'queue'
      }
      room=min(room,clearance);v=min(v,sqrt(max(0,5.7*clearance)))
     }else if(clearance<max(.35,q.speed*dt+.18)&&!occupied){
      // A median splits a broad crossing into two CSCL nodes. The rear
      // may still occupy the first when the front starts through the next.
      q.tailKey=q.key;q.tail=q.reserved;q.tailApproach=q.approach;q.approach=stream
      if(r.node===5701){
       const cycle=Math.floor(time/88)
       if(r.cycle!==cycle){r.cycle=cycle;r.admitted=0}
       r.admitted++
      }
      // The Columbus merge is clear once the rear wheels have joined
      // the ring. A full second stop-bar allowance would hold that
      // merge behind a car already queued at the next signal.
      q.reserved=offset+beyond(r)+(r.beyond||0)+q.len*.5-.86
      q.key=r.node;reserve(q.key,q,q.approach)
     }
     break
    }
    offset-=r.entry||0;r=r.target;if(r)offset+=r.length
   }
   if(k.crossings&&!q.elevated){
    const before=room
    room=min(room,k.crossings.limit(q,walkerAhead))
    if(q.r.corner||q.r.curve&&(!q.r.branch||q.takesBranch))room=min(room,curveLimit(q,k.crossings.lines))
    if(room<before){q.waitAxis=null;q.waitCause='crossing'}
    v=min(v,sqrt(7*max(0,room)))
   }
   q.limit=max(0,room/max(.001,dt))
   q.want=max(0,min(v,q.limit))
   if(q.bus)buses.limit(q,time,dt)
   if(struck.length&&!q.reaction?.motion)for(let i=0;i<struck.length;i++)avoid(struck[i],q,dt)
   const car=k.playerCar||k.parkedCar
   if(car?.active){
    const d=playerDistance(q)
    if(d!==Infinity){
     // A driver in line leaves sight of the lead car's back wheels.
     // Keep the shorter yield margin for crossing and turning traffic.
     const alignment=car.fx*q.dx+car.fz*q.dz
     const follow=alignment>.966&&!q.bike&&abs((q.x-car.x)*car.fz-(q.z-car.z)*car.fx)<1.34
     const available=max(0,d-(follow?(q.bus?2.44:2.12):.92))
     const pace=max(0,alignment*car.speed)
     q.limit=min(q.limit,available/max(.001,dt))
     q.want=min(q.want,q.limit,sqrt(max(0,pace*pace+5*(available-pace*interval))))
    }
   }
 }
 function advance(q,dt){
   if(q.reaction?.motion)return
   // The first sample can be inside the stopping distance for a red.
   // Initialize in the same braking envelope used by the rest of the queue.
   if(q.fresh){
    if(q.speed>q.want){q.speed=q.want;q.holdBrake=.19}
    q.fresh=false
   }
   const speed=q.speed,haul=!q.bus&&(q.model===5||q.model===6)
   q.speed=min(q.limit,speed+(haul?1.83:2.3)*dt,max(q.want,speed-7.3*dt))
   if(q.want<.001)q.speed=0
   const reacting=q.reaction&&respond(q,dt,speed)
   // Track deceleration in m/s², including gradual red-light approaches.
   // A fixed per-frame speed error suppressed almost every brake lamp at
   // 60 Hz. Keep the lights steady through tiny changes in queue speed.
   q.holdBrake=reacting||q.want<.24||speed-q.speed>.89*dt?.197:max(0,q.holdBrake-dt)
   q.brake=reacting||q.holdBrake>0&&q.speed-speed<.63*dt?1:0
   if(!q.bus){
     const pitch=max(-.005,min(.014,(speed-q.speed)*(haul?.00174:.00241)/dt))
     q.dive+=(pitch-q.dive)*min(1,dt*(pitch>q.dive?9.72:6.6))
   }
   const move=q.speed*dt
   if(move!==0)laneMove(q,move,dt)
 }
 function laneMove(q,move,dt){
   if(q.indicating>0)q.indicating-=move
   q.reserved-=move
   if(q.tail>0)q.tail-=move
   if(q.reserved<=0)q.key=0
   q.spin=(q.spin+move/q.radius)%6.283185307
   q.s+=move
   while(q.s>=q.r.length){
    const old=q.r
    if(!old.target||old.target.busway&&!q.bus&&q.model!==5&&q.model!==6){remove(q);break}
    old.vehicles.splice(old.vehicles.indexOf(q),1)
    q.r=(q.takesBranch&&old.branch)||old.target;q.s+=(old.entry||0)-old.length;q.r.vehicles.push(q)
    if(q.r.branch)q.takesBranch=q.r.rand()<(q.r.split||.68)||q.r.target===q.r.branch
    if(old.branchTurn&&q.r===old.branch)cue(q,old.branchTurn,21.3)
    if(q.r.bridge&&old.branch)q.v=13.88+.97*q.r.rand()
    else if(old.bridge&&!q.r.bridge)q.v=q.r.speed*(.89+.15*q.r.rand())
   }
   if(drivers.has(q)){
    const x=q.dx,z=q.dz
    walk(q.r,q.s,q)
    if(q.changing)turning(q)
    if(q.bus?.long||q.bus?.berth)buses.track(q,move)
    if(!q.bus){
      // Estimate front-wheel lock from the tangent change per metre.
      // Preserve the steering angle while stopped in a bend.
      const yaw=(x*q.dz-z*q.dx)*q.len*.614/max(.001,move)
      q.steer+=(min(.346,max(-.346,yaw))-q.steer)*min(1,dt*9.7)
    }
   }
 }
 // Surveyed off-street lots share the lane renderer and player collisions.
 // Candidate records belong to the surface tile, independently of road tiles.
 function syncYards(){
  const data=k.shared?.courtyards,slots=data?.parked
  if(!slots||!k.world)return
  if(yardVersion===data.version&&abs(eye.x-yardX)+abs(eye.z-yardZ)<25)return
  yardVersion=data.version;yardX=eye.x;yardZ=eye.z
  const reach=eco?142:183
  for(const [slot,q] of yards){
   if(slots.has(slot)&&(slot.x-yardX)**2+(slot.z-yardZ)**2<(reach+24)**2)continue
   if(q)parked.delete(q)
   yards.delete(slot)
  }
  for(const slot of slots){
   const {x,z,ry,width,depth}=slot
   if((x-yardX)**2+(z-yardZ)**2>reach*reach||yards.has(slot))continue
   // Stable even if neighboring cells load in a different order.
   const seed=Math.imul(Math.round(x*89),7399031)^Math.imul(Math.round(z*89),19349663)
   const rand=random(seed)
   yards.set(slot,null)
   if(rand()>(eco?.195:.308))continue
   const q=make(rand,false,false)
   if(q.len>depth-.08||q.width>width-.32)continue
   const a=ry+(rand()-.5)*.042
   q.dx=-sin(a);q.dz=-cos(a)
   const shift=(rand()-.5)*.15,along=(rand()-.5)*min(.22,depth-q.len-.08)
   q.x=x+q.dx*along-q.dz*shift;q.z=z+q.dz*along+q.dx*shift
   if(!lotFits(q)){continue}
   pose(q)
   // The shared wheel solver measures from the roadway (-.145 m).
   // Move the cached contact frame and its fallback together to the lot.
   if(q.bed)q.bed.matrix.elements[13]-=.0315
   q.matrix.elements[13]-=.0315;q.y-=.0315
   q.fits=true;q.valid=!k.docks?.conflict(q)
   q.yard=true;parked.add(q);yards.set(slot,q)
  }
 }
 function lotFits(q){
  const {x,z,dx,dz}=q,L=q.len*.5+.045,W=q.width*.5+.138
  if(!k.world.valid(x,z,true)||!fleet.validParking(q))return false
  // The orthophoto parking mask predates the reconstructed waterfront
  // paths, which cross several level terminal yards. Leave the full
  // path width and enough room for the rotated bumper corners.
  if(window.Midriver?.reserve?.(x,z))return false
  const path=window.HudsonGreenway
  if(path&&x<140&&x> -2770&&z> -6440&&z<2620){
   const [s,u]=path.local(x,z),r=hypot(L,W)+2.71
   if(s>=path.min-r&&s<=path.max+r&&abs(u)<r){
    const [a,b]=path.spot(max(path.min,min(path.max,s)),0)
    if(hypot(x-a,z-b)<r)return false
   }
  }
  // Keep all four corners and midpoints on the bare land beneath the lot
  // paint. This excludes sidewalks, bicycle paths and active roadbeds.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const X=x+dx*i*L-dz*j*W,Z=z+dz*i*L+dx*j*W
    if(k.world.measure(X,Z)!==-.19)return false
  }
  return parkClear(q,L,W)
 }
 // District lots use occupied, measured stalls rather than sampling
 // the courtyard mask. Both kinds share the same fleet, culling,
 // collision and displacement on a sloping surface.
 const deckLots=new Set()
 function lot(slots){
  const batch=[]
  if(!destroyed&&slots?.length){
   invalidateNearby()
   build()
   for(const {x,z,dir,width,depth,y,follow,elevated} of slots){
    if(!Number.isFinite(x+z+dir+width+depth+y))continue
    const rand=random(Math.imul(Math.round(x*89),7399031)^Math.imul(Math.round(z*89),19349663))
    let q
    for(let i=0;i<12;i++){
     const body=make(rand,false,false)
     if(body.len<=depth-.075&&body.width<=width-.2){q=body;break}
    }
    if(!q)continue
    q.x=x;q.z=z;q.dx=sin(dir);q.dz=cos(dir)
    if(elevated){q.elevated=true;q.y=y+.145}
    if(!parkClear(q,q.len*.5+.044,q.width*.5+.084))continue
    if(follow){
     if(fleet.validParking?.(q)===false)continue
     pose(q)
     const shift=y+.145-q.y
     q.matrix.elements[13]+=shift
     if(q.bed)q.bed.matrix.elements[13]+=shift
    }else{
     q.matrix.makeRotationY(dir+Math.PI).setPosition(x,y+.145,z)
     q.bed={x,z,dx:q.dx,dz:q.dz,matrix:q.matrix,load:new Float32Array(4),valid:true}
    }
    q.y=y+.145;q.dirty=false;q.yard=q.lot=q.fits=true
    q.valid=q.elevated||!k.docks?.conflict(q)
    const level=q.elevated?deckLots:parked
    level.add(q);batch.push(q)
   }
  }
  function dispose(){
   invalidateNearby()
   for(const q of batch)(q.elevated?deckLots:parked).delete(q)
   batch.length=0
  }
  k.onStageCancel?.(dispose)
  return dispose
 }
 function parkClear(q,L,W){
  const {x,z,dx,dz}=q
  for(const a of q.elevated?deckLots:parked){
   if(q.elevated&&abs(q.y-a.y)>2.86)continue
   const u=a.x-x,v=a.z-z
   if(abs(u)>6.8||abs(v)>6.8)continue
   const c=abs(a.dx*dx+a.dz*dz),d=abs(a.dx*dz-a.dz*dx)
   if(abs(dx*u+dz*v)<L+(c*a.len+d*a.width)*.5&&
      abs(dx*v-dz*u)<W+(c*a.width+d*a.len)*.5)return false
  }
  return true
 }
 // One instanced shell batch fills the extra one or two blocks visible down
 // a long avenue. It reuses actual traffic, light states and vehicle paint.
 // Only the much more distant lights use illustrative motion.
 const fullRange=eco?119:183,reach=eco?230:310
 // Dipped beams and rear combination lamps share a single surface pass.
 // Sample the road, including transverse grades, instead of projecting an
 // axis-aligned sprite across kerbs. Queue gaps clip each front pair.
 const projector={value:0}
 let lightPool
 // Source coordinates in the fitted wheel plane, measured from the
 // generated lens meshes. Each triple is (half-spacing, height, inset)
 // in millimetres. An opaque body still occludes the lamps on its far end.
 const lensCenters=[
   [760,591,72,865,611,84],[693,435,75,660,555,63],[596,421,16,681,659,81],
   [694,435,75,631,620,53],[615,571,50,687,667,67],[712,569,49,828,787,32],
   [751,604,43,922,519,-148],[714,435,89,658,568,68],[734,550,110,707,616,82],
   [667,429,65,655,599,66],[738,540,53,744,636,44],[669,451,67,656,620,69],
   [753,731,72,985,813,39],[751,604,43,922,519,-148],[743,681,10,792,631,-31],
   [695,488,68,654,592,51],[915,780,65,1080,715,16]
 ]
 const sweptLenses=[760,591,72,724,695,15]
 function lampsMaterial(name,uniforms,vertexShader,fragmentShader){
   return new T.ShaderMaterial({name,transparent:true,depthWrite:false,
     blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
     blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
     uniforms,vertexShader,fragmentShader})
 }
 function lampsObject(mesh){
   mesh.name=mesh.material.name;mesh.raycast=()=>{}
   mesh.matrixAutoUpdate=false;mesh.frustumCulled=false
   mesh.visible=false;mesh.renderOrder=7
   k.scene.add(mesh)
   return mesh
 }
 function vehicleLenses(){
   const capacity=eco?260:620,g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([
     -1,-1,-1, 1,-1,-1, 1,1,-1, -1,1,-1, -1,-1,1, 1,-1,1, 1,1,1, -1,1,1
   ],3));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
   const field=name=>{
     const a=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage)
     g.setAttribute(name,a);return a
   }
   const front=field('tcFront'),rear=field('tcRear'),orientation=field('tcAxis'),tail=field('tcTail')
   const climate={value:new T.Vector4()}
   const mat=lampsMaterial('Traffic / headlamps and stop lamps',{tcGain:climate},`
     #include <common>
     #include <logdepthbuf_pars_vertex>
     attribute vec4 tcFront,tcRear,tcAxis,tcTail;
     uniform vec4 tcGain;
     varying vec2 aperture;
     varying vec4 source;
     void main(){
       // Select the side of the vehicle from the active camera so mirrors
       // and storefront captures see the correct colour too.
       // The front and rear of an articulated bus face different streets
       // while rounding a corner. Use each body's own direction and bank.
       vec2 toEye=cameraPosition.xz-.5*(tcFront.xz+tcRear.xz);
       float fore=dot(toEye,tcAxis.xy),aft=-dot(toEye,tcTail.xy);
       bool white=fore>aft;
       float facing=max(fore,aft)/max(.01,length(toEye));
       vec2 axis=white?tcAxis.xy:tcTail.xy;
       vec4 center=white?tcFront:tcRear;
       center.xz+=position.z*vec2(-axis.y,axis.x)*center.w;
       center.y+=position.z*(white?tcTail.z:tcTail.w);
       vec4 view=viewMatrix*vec4(center.xyz,1.);
       float d=max(.001,-view.z);
       float extentY=d/max(.1,projectionMatrix[1][1]);
       float pixel=extentY*tcGain.z;
       float fade=smoothstep(.125,.622,facing)*smoothstep(.4,2.72,d);
       // A nearby lamp already fills the screen with its actual lit lens.
       // Hand over to that surface before the sprite cuts across the body.
       float resolve=smoothstep(1.16,4.62,extentY);
       fade*=white?.243+.757*resolve:resolve;
       fade*=exp(-d*d*tcGain.w*tcGain.w)*tcAxis.w;
       float spread=white?.716:.467;
       float extent=max(spread,3.44*pixel);
       aperture=position.xy*extent;
       float signal=floor(tcAxis.z*.5);
       bool amber=signal>1.5||signal*position.z>0.;
       source=vec4(white?1.:-1.,fade,amber?-1.:tcAxis.z-signal*2.,pixel);
       // Pull the glow just through its own polycarbonate front cover.
       view.xyz-=normalize(view.xyz)*min(.223,.079+.001*d);
       view.xy+=position.xy*extent;
       gl_Position=projectionMatrix*view;
       #include <logdepthbuf_vertex>
     }`,`
     #include <common>
     #include <logdepthbuf_pars_fragment>
     uniform vec4 tcGain;
     varying vec2 aperture;
     varying vec4 source;
     void main(){
       #include <logdepthbuf_fragment>
       bool white=source.x>0.;
       vec2 size=max(white?vec2(.083,.053):vec2(.138,.042),vec2(.873,.643)*source.w);
       vec2 p=aperture/size;
       float radius=dot(p,p);
       float focus=smoothstep(.009,.048,source.w);
       float core=exp2(-1.69*radius)*(.159+focus*.952);
       float haze=.122/(1.+radius*.369);
       float smear=exp2(-1.42*abs(p.y)-.676*abs(p.x));
       float edge=1.-smoothstep(.61,1.,length(aperture)/max(white?.716:.467,3.44*source.w));
       float beam=core+(.89+.65*tcGain.y)*haze+.126*smear;
       vec3 tint=source.z<-.5?vec3(3.33,.683,.009):
         white?vec3(2.91,2.754,2.47):vec3(2.93,.053,.018)*(.277+.723*source.z);
       gl_FragColor=vec4(tint*beam*source.y*tcGain.x*edge,0.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`)
   const mesh=lampsObject(new T.Mesh(g,mat))
   let count=0
   // Amber emitters sit outboard of the dipped beams. Measurements from
   // both coachwork LODs, in the same millimetre convention as lensCenters.
   const amber=[
    [884,570,174,755,640,30,847,627,138,830,674,102],
    [829,450,244,701,559,76,792,478,211,793,600,222],
    [788,421,189,728,685,116,756,475,160,757,615,172],
    [830,450,244,690,629,70,793,478,211,793,618,222],
    [835,589,197,723,681,74,797,568,154,790,638,160],null,null,
    [857,448,283,699,560,69,819,463,249,819,589,258],
    [841,574,242,743,621,93,794,599,197,798,639,195],
    [867,465,295,700,579,69,807,458,226,801,565,231],
    [882,544,151,809,661,69,846,586,117,831,656,101],
    [870,492,295,701,604,69,809,485,226,801,585,231],null,null,null,
    [821,514,218,700,605,65,787,488,180,788,611,192]
   ]
   function repeaters(q,gain){
     const body=q.parkLook?.body??q.shell,pt=amber[body]
     if(!pt)return false
     // Match the fitted private body and the same instantaneous suspension
     // transform used by the two actual lamp meshes, even mid-slide.
     const a=(q.reaction.chassis||window.parts.carBed?.(bedFrame,q))?.matrix.elements||q.matrix.elements
     const spec=fleet.patterns[body],base=q.near?0:6
     const sx=q.width/spec[1]*.001,sz=q.len/spec[0]*.001
     const sy=q.model===0&&body===10?q.height/spec[2]:1
     const fx=pt[base]*sx,fy=pt[base+1]*sy*.001,fz=pt[base+2]*sz-q.len*.5
     const rx=pt[base+3]*sx,ry=pt[base+4]*sy*.001,rz=q.len*.5-pt[base+5]*sz
     const y=a[13]+(sy-1)*.145
     front.setXYZW(count,a[12]+a[4]*fy+a[8]*fz,y+a[5]*fy+a[9]*fz,a[14]+a[6]*fy+a[10]*fz,fx)
     rear.setXYZW(count,a[12]+a[4]*ry+a[8]*rz,y+a[5]*ry+a[9]*rz,a[14]+a[6]*ry+a[10]*rz,rx)
     orientation.setXYZW(count,a[2],-a[0],4,gain)
     tail.setXYZW(count,a[2],-a[0],a[1]*fx,a[1]*rx)
     count++
     return true
   }
   function put(q,d2){
     if(count>=capacity||!lit)return
     const fade=max(0,min(1,(reach-sqrt(d2))/(eco?32:52)))
     if(!q.active&&q.reaction?.alarm&&d2<=fullRange*fullRange&&
        repeaters(q,fade*q.reaction.alarm.intensity))return
     const pt=q.pt||!q.bus&&q.shell===0&&q.package<0?sweptLenses:lensCenters[q.bus?16:q.shell??q.model]||lensCenters[1]
     const l=q.len*.5,b=q.bus?.long?q.bus.rear:q
     const d=l-pt[2]*.001,r=(b===q?l:6.08)-pt[5]*.001
     const m=q.matrix.elements,pitch=m[9]+(q.dive||0)
     const gain=fade*(.875+.125*sin((q.serial||0)*31.291+(q.shell??q.model)))
     const lampCode=(q.brake||0)+2*q.flash
     // Reuse the same cached planes as the cab and trailer meshes. The
     // much smaller distant shell is drawn at the traffic pose instead.
     const a=q.bus&&d2<=fullRange*fullRange&&window.parts?.carBed?.(busKit,q.bus.head||q)?.matrix.elements
     if(a){
       const t=b===q?a:window.parts.carBed(busKit,b).matrix.elements
       const fy=pt[1]*.001,fz=pt[2]*.001-6.08,ry=pt[4]*.001,rz=6.08-pt[5]*.001
       front.setXYZW(count,a[12]+a[4]*fy+a[8]*fz,a[13]+a[5]*fy+a[9]*fz,a[14]+a[6]*fy+a[10]*fz,pt[0]*.001)
       rear.setXYZW(count,t[12]+t[4]*ry+t[8]*rz,t[13]+t[5]*ry+t[9]*rz,t[14]+t[6]*ry+t[10]*rz,pt[3]*.001)
       orientation.setXYZW(count,a[2],-a[0],lampCode,gain)
       tail.setXYZW(count,t[2],-t[0],a[1]*pt[0]*.001,t[1]*pt[3]*.001)
     }else{
       const x=q.x+d*q.dx,z=q.z+d*q.dz,u=b.x-r*b.dx,v=b.z-r*b.dz
       const frontY=q.bus?ground(x,z):m[13]-pitch*d
       const rearY=q.bus?ground(u,v):m[13]+pitch*r
       front.setXYZW(count,x,frontY+pt[1]*.001,z,pt[0]*.001)
       rear.setXYZW(count,u,rearY+pt[4]*.001,v,pt[3]*.001)
       orientation.setXYZW(count,q.dx,q.dz,lampCode,gain)
       tail.setXYZW(count,b.dx,b.dz,m[1]*pt[0]*.001,m[1]*pt[3]*.001)
     }
     count++
   }
   return {put,commit(){
     mesh.visible=count>0;g.instanceCount=count
     if(count){
       climate.value.copy(lampAir)
       front.needsUpdate=rear.needsUpdate=orientation.needsUpdate=tail.needsUpdate=true
     }
     count=0
   },destroy(){mesh.removeFromParent();mat.dispose();g.dispose()}}
 }
 const lampAir=new T.Vector4()
 let lit=false,lenses,avenueLights,loadingLights=false
 // Only beyond the range of the traffic solver, one point represents a
 // pair of lights travelling down a surveyed approach. The stop-line
 // coordinate is carried in the track rather than guessed from block size.
 // Red phases assemble a short queue. Green starts each car progressively,
 // returning it to the same position after whole traversals of its route.
 function distantLights(tracks){
   const g=new T.BufferGeometry()
   const amount=(dx,dz,flags,i)=>{
     // Gaps are most common in the parallel channels. Vary the headway
     // per lane so cross-street views do not show a wall of paired lights.
     const sample=((i*1063+271)%2357)/2357
     if(flags&4&&sample<.204)return 0
     const density=.58+sample*.84
     return max(1,min(10,Math.floor(density*hypot(dx,dz)/(eco?57:43)+((i*179)%283)/283)))
   }
   let count=0
   tracks.each((x,z,u,v,f,i)=>{count+=amount(u,v,f,i)})
   const origin=new T.BufferAttribute(new Float32Array(count*3),3)
   const path=new T.BufferAttribute(new Float32Array(count*4),4)
   const motion=new T.BufferAttribute(new Float32Array(count*4),4)
   let index=0
   tracks.each((x,z,u,v,f,i)=>{
     const length=hypot(u,v),stop=f>>3,n=amount(u,v,f,i)
     if(!n)return
     const y=ground(x,z)+.61,dy=ground(x+u,z+v)+.61-y
     const crown=ground(x+.5*u,z+.5*v)+.61-y-.5*dy
     const seed=((i*797+59)%1423)/1423
     const speed=(f&2?12.5:8.14)+seed*1.47
     const loops=max(1,Math.round(speed*37.6/length))
     // Progress the signal through consecutive intersections at the
     // avenue speed. Nearby parallel approaches share their green phase.
     const progress=(f&1?(x+u)*Math.sign(u):(z+v)*Math.sign(v))/9.48
     const profile=stop?((f&1?0:44)-progress%88+88)%88:-1
     const spacing=min(length/n,6.65+1.67*seed)
     const setback=min(.116*length,((i*359+13)%629/629)**2*8)
     for(let j=0;j<n;j++){
       const start=stop?1-(stop+setback+j*spacing)/length:(seed+j/n)%1
       const delay=.151+seed+.89*j*(length/n-spacing)/(loops*length/37.6)
       origin.setXYZ(index,x,y,z)
       path.setXYZW(index,u,dy,v,crown)
       motion.setXYZW(index,start,stop?loops/37.6:speed/length,delay,profile)
       index++
     }
   })
   g.setAttribute('position',origin);g.setAttribute('tcLeg',path);g.setAttribute('tcMove',motion)
   const clock={value:0},gain={value:new T.Vector4()}
   const mat=lampsMaterial('Traffic / avenue lights',{tcClock:clock,tcGain:gain},`
     #include <common>
     #include <logdepthbuf_pars_vertex>
     attribute vec4 tcLeg,tcMove;
     varying vec4 light;
     uniform float tcClock;
     uniform vec4 tcGain;
     void main(){
       float brake=0.;
       float motion=tcClock;
       if(tcMove.w>=0.){
         float t=clamp(mod(tcClock+tcMove.w,88.)-tcMove.z,0.,39.);
         // 1.4 seconds to ease in and out. The integrated constant-speed
         // part and both ramps together cover 37.6 seconds of movement.
         float stop=39.-t;
         motion=t<1.4?t*t/2.8:stop<1.4?37.6-stop*stop/2.8:t-.7;
         brake=1.-smoothstep(0.,1.14,t)*smoothstep(.11,2.12,stop);
       }
       float f=fract(tcMove.x+motion*tcMove.y);
       vec3 p=position+tcLeg.xyz*f;
       p.y+=4.*f*(1.-f)*tcLeg.w;
       vec4 view=viewMatrix*vec4(p,1.);
       float z=max(.01,-view.z);
       float sep=1.33*projectionMatrix[1][1]/(tcGain.z*z);
       vec2 delta=cameraPosition.xz-p.xz;
       float facing=dot(delta,normalize(tcLeg.xz))/max(.01,length(delta));
       float dist=length(delta);
       float opacity=smoothstep(${(reach-23).toFixed(1)},${(reach+56).toFixed(1)},dist)
                     *(1.-smoothstep(980.,2430.,z));
       opacity*=smoothstep(.01,.063,f)*(1.-smoothstep(.941,.994,f));
       opacity*=exp(-z*z*tcGain.w*tcGain.w)*(.31+.69*abs(facing));
       float outputPower=.48+.52*fract(tcMove.z*14.16+tcMove.x*27.97);
       opacity*=tcGain.x*outputPower*(1.-.63*smoothstep(320.,1200.,z));
       gl_PointSize=clamp(3.39+sep*1.38,3.4,17.5);
       light=vec4(sign(facing)*opacity,min(sep*.5,6.5),gl_PointSize,brake);
       gl_Position=projectionMatrix*view;
       #include <logdepthbuf_vertex>
     }`,`
     #include <common>
     #include <logdepthbuf_pars_fragment>
     varying vec4 light;
     void main(){
       #include <logdepthbuf_fragment>
       vec2 offset=(gl_PointCoord-.5)*light.z;
       vec2 p=vec2(abs(offset.x)-light.y,offset.y*1.128);
       float d=dot(p,p);
       float lobe=exp2(-2.63*d)+.088*exp2(-.458*d);
       vec3 tint=light.x>0.?vec3(1.32,1.232,1.099):
          vec3(1.103,.028,.007)*(.42+.58*light.w);
       gl_FragColor=vec4(tint*abs(light.x)*lobe,0.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`)
   const mesh=lampsObject(new T.Points(g,mat))
   return {update(time){
     mesh.visible=lit
     clock.value=time;gain.value.copy(lampAir)
   },destroy(){mesh.removeFromParent();mat.dispose();g.dispose()}}
 }
 function nightFlow(time,wet,dark){
   lit=projector.value>.003&&!!k.scene
   if(lit){
     lampAir.set(projector.value*(.48+.52*dark),wet,
       2/max(1,k.renderer?.domElement?.height||840),k.scene.fog?.density??.00058)
     lenses??=vehicleLenses()
     if(!avenueLights&&!loadingLights){
       if(k.nightTracks)avenueLights=distantLights(k.nightTracks)
       else if(window.document&&window.CityParking?.avenues){
         loadingLights=true
         CityParking.avenues().then(data=>{if(!destroyed)avenueLights=distantLights(data)})
           .catch(error=>console.warn('Distant traffic lighting unavailable',error))
       }
     }
   }
   avenueLights?.update(time)
 }
 function mobileLights(){
  const limit=eco?24:52,range=eco?54:94
  const rows=[0,.079,.184,.338,.556,.79,1,0,.163,.416,.71,1],split=7
  const stride=rows.length*3,points=limit*stride
  const pos=new T.BufferAttribute(new Float32Array(points*3),3).setUsage(T.DynamicDrawUsage)
  const uv=new T.BufferAttribute(new Float32Array(points*4),4).setUsage(T.DynamicDrawUsage)
  const ix=[],geo=new T.BufferGeometry()
  for(let i=0;i<points;i+=3){
   const row=(i%stride)/3
   if(row===split-1||row===rows.length-1)continue
   ix.push(i,i+1,i+3,i+1,i+4,i+3,i+1,i+2,i+4,i+2,i+5,i+4)
  }
  geo.setIndex(ix);geo.setAttribute('position',pos);geo.setAttribute('field',uv)
  const intensity={value:0}
  const mat=new T.ShaderMaterial({name:'Traffic / road lighting',transparent:true,depthWrite:false,
   // Alpha carries the wet-surface mask for the reflection pass. Preserve
   // that channel under the entire beam, even where the light fades out.
   side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,toneMapped:false,uniforms:{intensity},
   vertexShader:`#include <common>
     #include <logdepthbuf_pars_vertex>
     attribute vec4 field;
     varying vec4 cone;
     varying vec2 roadPoint;
     void main(){
       cone=field;
       roadPoint=position.xz;
       gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
       #include <logdepthbuf_vertex>
     }`,
   fragmentShader:`#include <logdepthbuf_pars_fragment>
     varying vec4 cone;
     varying vec2 roadPoint;
     uniform float intensity;
     float chip(vec2 p){
       vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1099,.0951));
       h+=dot(h,h.yzx+31.74);
       return fract((h.x+h.y)*h.z);
     }
     void main(){
       #include <logdepthbuf_fragment>
       float x=abs(cone.x),d=abs(cone.y);
       vec3 tint;
       if(cone.y>=0.){
         float width=.323+.168*d;
         float center=cone.z+.04*d;
         vec2 q=(x+vec2(-center,center))/width;
         vec2 lobes=exp2(-1.91*q*q);
         // The luminous footprint ends inside the sampled ground strip.
         // Preserve a feathered unlit border, including on very wet roads.
         float side=1.-smoothstep(.563+.193*d,.954+.301*d,x-cone.z);
         float cut=(1.-smoothstep(.49,.965,cone.w))*side;
         float pool=smoothstep(.04,1.94,d)*cut/(1.+.022*d*d);
         tint=vec3(1.,.892,.711)*(.077*pool*(lobes.x+lobes.y));
       }else{
         float lateral=(x-cone.z)/(.357+.219*d);
         float side=1.-smoothstep(.513+.185*d,.97+.305*d,x-cone.z);
         float pool=smoothstep(.011,.357,d)*(1.-smoothstep(.416,2.69,d))*side;
         tint=vec3(1.,.017,.004)*(.066*pool*exp2(-1.94*lateral*lateral)*cone.w);
       }
       // Anchor aggregate and wear to the street, not the travelling beam.
       float grit=chip(floor(roadPoint*42.));
       float patina=chip(floor(roadPoint*vec2(9.1,7.7)));
       float fade=1.-smoothstep(.021,.22,length(fwidth(roadPoint)));
       gl_FragColor=vec4(tint*intensity*mix(.91,.698+.274*grit+.15*patina,fade),0.);
       #include <colorspace_fragment>
     }`})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat)
  mesh.name=mat.name;mesh.raycast=()=>{};mesh.frustumCulled=false
  mesh.visible=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=-1
  k.scene.add(mesh)
  let count=0
  function put(q){
    if(count>=limit||!q.active)return
    const dist=(q.x-eye.x)**2+(q.z-eye.z)**2
    if(dist>range*range)return
    const deck=q.r?.deck,h=deck?q.roadY:q.dirty?ground(q.x,q.z):q.y
    const length=q.len*.5,beam=min(q.lar||(q.bus?15.5:13.65),max(.55,q.gap+1.69))
    sph.center.set(q.x+q.dx*(beam-2.76)*.5,h,q.z+q.dz*(beam-2.76)*.5)
    sph.radius=length+beam*.5+3.61
    if(!fr.intersectsSphere(sph)&&!k.playerCar?.mirror?.intersectsSphere(sph))return
    const left=q.width*(q.bus?.394:.351),tail=q.bus?.long?q.bus.rear:q
    const attenuation=min(1,3.32*(1-dist/(range*range)))
    let index=count++*stride
    for(let row=0;row<rows.length;row++){
      const f=rows[row],front=row<split,b=front?q:tail
      const d=front?beam*f:-2.76*f-.001
      const along=front?length+d:d-(b===q?length:6.08)
      const span=left+(front?1.05+.32*d:1.01-.36*d)
      const X=b.x+b.dx*along,Z=b.z+b.dz*along
      const shade=front?f:.146+.854*(q.brake||0)
      for(let j=-1;j<=1;j++){
        const offset=span*j,x=X-b.dz*offset,z=Z+b.dx*offset
        const y=deck?h+along*q.roadGrade:ground(x,z)
        // Near a crest the actual road follows both sides of a survey
        // triangle. The straight chord between samples can dip under it.
        const clearance=.029+.025*min(1,abs(d)*.427)
        pos.setXYZ(index,x,y-.145+clearance,z)
        uv.setXYZW(index,offset,d,left,front?1.-(1.-shade)*attenuation:shade*attenuation)
        index++
      }
    }
  }
  return {update(power){
    count=0;intensity.value=power
    if(power>.003){window.__CS?.faros?.(put);drivers.forEach(put)}
    mesh.visible=count>0
    if(count){
      geo.setDrawRange(0,count*(rows.length-2)*12)
      pos.needsUpdate=uv.needsUpdate=true
    }
   },destroy(){mesh.removeFromParent();mat.dispose();geo.dispose()}}
 }
 let vista
 function distantFleet(){
  const size=eco?384:768,vertices=[],colors=[],indices=[],pieces=[]
  function quad(tag,a,b,c,d,col=[1,1,1]){
   const n=pieces.length
   for(const v of [a,b,c,d]){
    vertices.push(...v);pieces.push(tag);colors.push(...col)
   }
   indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  function band(tag,y0,y1,x0,x1,a,b,c,d,col){
   // Corners wind outwards. -Z is the front of the vehicle.
   quad(tag,[-x0,y0,a],[-x1,y1,c],[x1,y1,c],[x0,y0,a],col)
   quad(tag,[-x0,y0,b],[x0,y0,b],[x1,y1,d],[-x1,y1,d],col)
   for(let s of [-1,1]){
    const u=s>0?b:a,v=s>0?a:b,p=s>0?d:c,q=s>0?c:d
    quad(tag,[s*x0,y0,u],[s*x0,y0,v],[s*x1,y1,q],[s*x1,y1,p],col)
   }
  }
  function lid(tag,y,x,a,b,col){
   quad(tag,[-x,y,a],[-x,y,b],[x,y,b],[x,y,a],col)
  }
  // Normalized heights. Cabin rake and window sill vary with the body.
  band(0,.01,.135,.418,.445,-.42,.42,-.455,.455,[.008,.009,.012])
  band(1,.115,.35,.46,.498,-.466,.465,-.5,.5)
  band(1,.35,.58,.498,.48,-.5,.5,-.463,.469)
  lid(1,.58,.48,-.463,.469)
  band(2,.581,.942,.474,.404,-.273,.36,-.125,.239,[.037,.064,.087])
  band(1,.942,1,.404,.375,-.125,.239,-.104,.22)
  lid(1,1,.375,-.104,.22)
  function face(tag,s,y0,y1,x0,x1,a,b,col){
   quad(tag,[x0*s,y0,a*s],[x1*s,y0,a*s],[x1*s,y1,b*s],[x0*s,y1,b*s],col)
  }
  for(let s of [-1,1]){
   const x=s<0?-.446:.255,u=s<0?-.255:.446
   face(3,-1,.363,.456,x,u,.506,.494,[.63,.73,.77])
   face(4,1,.394,.508,x,u,.506,.493,[.37,.011,.008])
   // Tinted door pillar on each side of the greenhouse.
   quad(0,[s*.481,.59,s*.047],[s*.481,.59,s*.005],[s*.414,.932,s*.005],[s*.414,.932,s*.047],[.016,.019,.022])
   for(const z of [-.308,.308]){
    let X=s*.503
    for(let i=0;i<7;i++){
     const a=s*i*.897598,b=s*(i+1)*.897598
     quad(0,[X,.194,z],[X,.194+.194*cos(a),z+.081*sin(a)],[X,.194+.194*cos(b),z+.081*sin(b)],[X,.194,z],[.011,.012,.013])
    }
   }
  }
  face(0,-1,.235,.445,-.252,.252,.494,.495,[.019,.022,.027])
  face(0,1,.26,.363,-.107,.107,.494,.505,[.48,.5,.51])
  // Taxi roof box or MTA destination display, collapsed for private cars.
  band(5,.986,1.108,.248,.222,-.098,.084,-.098,.084,[.91,.88,.76])
  lid(5,1.108,.222,-.098,.084,[.36,.364,.358])
  for(const s of [-1,1]){
   const a=s>0?.108:.044,b=s>0?.044:.108
   quad(6,[s*.504,.094,a],[s*.504,.094,b],[s*.504,.974,b],[s*.504,.974,a],[.064,.069,.073])
  }
  const geo=new T.BufferGeometry()
  const paint=new T.InstancedBufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage)
  const trim=new T.InstancedBufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('zone',new T.Float32BufferAttribute(pieces,1))
  geo.setAttribute('pigment',paint);geo.setAttribute('style',trim)
  geo.setIndex(indices);geo.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.name='Traffic / avenue distance'
  mat.onBeforeCompile=s=>{
    const values='varying vec3 glow; varying float cover;\n'
    s.uniforms.projector=projector
    s.vertexShader=values+'uniform float projector; attribute vec4 pigment,style; attribute float zone;\n'+s.vertexShader
     .replace('#include <color_vertex>',`#include <color_vertex>
       float type=style.x;
       glow=vec3(0.);cover=pigment.a;
       if(zone==1.){
         vColor=type==4.?(position.y>.9||style.w==1.?vec3(.69,.725,.71):vec3(.018,.118,.345)):pigment.rgb;
         if(type==4.&&style.w==4.&&position.y<.6)vColor=vec3(.068,.414,.723);
       }else if(zone==2.){
         glow=position.z<0.?vec3(.033,.051,.069):vec3(.017,.025,.036);
         if(type==3.&&position.z>.13){vColor=pigment.rgb;glow=vec3(0.);}
       }else if(zone==3.)glow=mix(vec3(1.22,1.29,1.44),vec3(3.14,2.94,2.68),projector)*style.y;
       else if(zone==4.)glow=vec3(2.41,.056,.018)*max(style.z,.193*style.y*projector);
       else if(zone==5.&&type==4.){glow=vec3(.86,.414,.065);vColor=vec3(.016);}
     `)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
       if(type>1.5){
         float van=step(2.5,type),bus=step(3.5,type);
         if(position.y>.58&&zone<2.5){
           transformed.x=clamp(position.x*mix(1.084,1.171,van),-.48,.48);
           if(position.z>.1)transformed.z=mix(.446,.469,van);
           if(position.z<-.1)transformed.z=mix(position.z,-.463,bus);
           if(type==3.&&position.z<-.1)transformed.z-=position.y>.91?.17:.107;
         }
         if(position.y<.591)transformed.y*=mix(1.,.79,van);
       }
       if(zone==5.){
         if(type==4.)transformed=vec3(position.x*1.47,.88+(position.y-1.)*.54,-.481+.02*position.z);
         else if(type!=1.)transformed=vec3(0.);
         else if(style.w==2.)transformed=vec3(position.x*.76,.997+(position.y-1.)*.58,position.z*.48);
       }
       if(zone==6.&&(type!=4.||style.w<3.))transformed=vec3(0.);
     `)
    s.fragmentShader=values+s.fragmentShader
     .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
       if(cover<1.&&cover<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))discard;
     `)
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;')
  }
  k.inMotion?.(mat,'style.y>.5')
  const mesh=new T.InstancedMesh(geo,mat,size)
  mesh.name=mat.name;mesh.visible=false;mesh.count=0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.receiveShadow=true
  mesh.raycast=()=>{}
  k.scene.add(mesh)
  let count=0
  const frame=new T.Matrix4(),scale=new T.Vector3()
  return {put(q,d){
    if(count>=size)return
    const type=q.bus?4:q.model===5||q.model===6?3:q.model===4?1:q.model===0||q.model===8?2:0
    const fade=min(1,(reach-d)/(eco?28:41))
    const finish=q.parkLook?.paint??q.tint
    paint.setXYZW(count,finish.r,finish.g,finish.b,fade)
    trim.setXYZW(count,type,q.active?1:0,q.brake||0,q.bus?.long?q.bus.select?4:3:q.bus?.classic?1:q.shell>=10?2:0)
    frame.copy(q.matrix).scale(scale.set(q.width,q.height,q.len))
    frame.elements[13]-=.145
    mesh.setMatrixAt(count++,frame)
   },commit(){
    mesh.visible=count>0;mesh.count=count
    if(count)mesh.instanceMatrix.needsUpdate=paint.needsUpdate=trim.needsUpdate=true
    count=0
   },destroy(){
    mesh.removeFromParent();mesh.dispose();geo.dispose();mat.dispose()
   }}
 }
 // A parked vehicle has a fixed wheel plane. Bound the actual car
 // AND the projection of its roof along the light ray onto that
 // plane. The old eye-height test grew by 21 cm per metre of range,
 // submitting vehicles several lanes off screen even on level roads.
 // Keep both colour and shadow extents for mirror and light passes.
 function parkedSphere(q){
  const bed=q.bed
  const sun=k.daylight?.sunDir
  if(!bed.bound||sun&&(abs(sun.x-bed.sunX)+abs(sun.y-bed.sunY)+abs(sun.z-bed.sunZ)>.012)){
   const a=bed.matrix.elements,t=q.height*.5+.127
   const sx=bed.sunX=sun?.x??-.395,sy=bed.sunY=sun?.y??1.18,sz=bed.sunZ=sun?.z??.84
   const d=t/max(.39,sx*a[4]+sy*a[5]+sz*a[6])
   const x=t*a[4]-sx*d,y=t*a[5]-sy*d,z=t*a[6]-sz*d
   const lateral=q.width*.5+.39,along=q.len*.5+.424
   const r=sqrt(lateral*lateral+along*along)+sqrt(x*x+y*y+z*z)
   bed.bx=a[12]+x+(t-.145)*a[4]
   bed.by=a[13]+y+(t-.145)*a[5]
   bed.bz=a[14]+z+(t-.145)*a[6]
   bed.bound=sqrt(r*r+(t+.19)*(t+.19))+.083
  }
  sph.center.set(bed.bx,bed.by,bed.bz)
  sph.radius=bed.bound
 }
 function draw(q){
  if(q.ro)return
  const h=q.reaction
  if(h){
    if(current<h.start)q.reaction=null
    else if(current>=h.until){
      h.hazard=false
      if(!h.motion&&!h.dents.length)q.reaction=null
    }
    for(let j=0;j<h.dents.length;j++)h.dents[j].age=current-h.dents[j].start
  }
  let d2=(q.x-eye.x)**2+(q.z-eye.z)**2
  if(d2>(q.yard?eco?100:152:reach)**2)return
  if(d2>fullRange*fullRange){
   if(!k.camera||!k.scene)return
   const h=q.r?.deck?q.roadY:q.dirty?ground(q.x,q.z):q.y
   sph.center.set(q.x,h+.5*q.height-.145,q.z)
   sph.radius=q.len*.65+.42
   if(!fr.intersectsSphere(sph)&&!(d2<95*95&&k.playerCar?.mirror?.intersectsSphere(sph)))return
   if(q.dirty)pose(q)
   q.near=false
   if(!vista)vista=distantFleet()
   vista.put(q,sqrt(d2))
   q.flash=turnLamp(q)
   if(lit&&(q.active||q.flash===2))lenses.put(q,d2)
   return
  }
  // An observer directly above a row looks down past the eye-height
  // plane. Cull at the vehicle centre and switch LOD by slant range.
  if(k.flying&&q.dirty)pose(q)
  const y=k.flying?q.y+q.height*.5:eye.y
  if(k.flying)d2+=(eye.y-y)**2
  if(k.camera){
   // Parked culling bounds are baked in the original stall. During a
   // shunt the shared dynamic sphere must follow the displaced body.
   if(!q.active&&q.bed&&!q.reaction?.motion)parkedSphere(q)
   else {
    sph.center.set(q.x,y,q.z)
    sph.radius=q.len*.73+(k.height?max(2,sqrt(d2)*.21):1.6)
   }
   if(!fr.intersectsSphere(sph)&&!(d2<95*95&&k.playerCar?.mirror?.intersectsSphere(sph)))return
  }
  if(q.dirty)pose(q)
  q.flash=turnLamp(q)
  if(q.bus){
    if(lit&&(q.active||q.flash===2))lenses.put(q,d2)
    buses.draw(q);return
  }
  // Keep a roughly constant visible vertex budget as the finer wheel and
  // interior meshes arrive. The hysteresis prevents switching back at 37 m.
   const range=q.yard?eco?q.near?15:12:q.parkBay?q.near?19.4:16.25:q.near?24:20:
      q.curb&&!q.reaction?eco?q.near?18:15:q.near?32:28:
      eco?q.near?24:21:q.near?42:37
   q.near=d2<range*range
  if(q.reaction)recoil(q)
  if(lit&&(q.active||q.flash===2))lenses.put(q,d2)
  fleet.put(q,q.near)
  if(q.reaction)q.reaction.chassis=null
 }
 const drawParked=q=>{if(q.valid)draw(q)}
 function update(time,dt){
   invalidateNearby()
   if(transverse)crossPark()
   if(soho)sohoDistrict()
   if(brooklyn||eye.x> -120&&eye.x<2570&&eye.z>600&&eye.z<2050)bridgeLinks()
   if(!fleet&&k.shared?.courtyards?.parked.size)build()
  if(!fleet)return
   syncYards();viaduct()
  // Docks stream independently of traffic cells. Restore the original
  // curb eligibility when the nearby station is removed again.
  if(k.docks!==docks||k.docks?.version!==revision){
   docks=k.docks;revision=docks?.version
   for(const q of parked)q.valid=q.fits&&!docks?.conflict(q)
  }
  transfers.clear()
  current=time
  if(changed)connect()
  else if(buses?.pending)buses.dispatch(roads,spawn,current)
  const elapsed=max(0,min(.1,last<0?0:time-last))
  last=time
  if(elapsed)step(time,elapsed)
  if(ringing.length)tickAlarms()
  if(k.camera){
   k.camera.updateMatrixWorld(true)
   fr.setFromProjectionMatrix(pv.multiplyMatrices(k.camera.projectionMatrix,k.camera.matrixWorldInverse))
   const rain=k.weather?.rain??k.atmosphere?.rain??0,wet=k.weather?.wet??k.atmosphere?.wet??0
   const dark=1-(k.daylight?.day??1),night=k.daylight?.night??0
   projector.value=min(1,max(rain*1.8,night*1.6,dark*1.82))
   if(k.scene&&projector.value>.003&&!lightPool)lightPool=mobileLights()
   lightPool?.update(projector.value*(.26+.74*max(night,dark))*(1.+.26*wet))
   nightFlow(time,wet,max(night,dark))
  }
  drivers.forEach(draw)
  parked.forEach(drawParked)
  deckLots.forEach(draw)
  if(lit)window.__CS?.faros?.(q=>lenses.put(q,(q.x-eye.x)**2+(q.z-eye.z)**2))
  if(k.camera&&k.scene&&window.parts.taxiSigns)for(const p of taxiPoles){
   if((eye.x-p.x)**2+(eye.z-p.z)**2>(eco?66:117)**2)continue
   const h=ground(p.x,p.z)
   sph.center.set(p.x,h+1.26,p.z);sph.radius=1.52
   if(!fr.intersectsSphere(sph))continue
   plates??=window.parts.taxiSigns(k)
   plates.put(p,h)
  }
  plates?.commit()
  window.SeaportDrive?.drawTraffic?.(k,time,fr,make,fleet,draw)
  window.GansevoortDrive?.drawTraffic?.(k,time,fr,make,fleet,draw)
  fleet.commit(k);buses?.commit(time);vista?.commit()
  lenses?.commit()
 }
 // A sightseeing driver shares the ordinary signals, conflict holders
 // and downstream storage rules. This is a read-only query. The same
 // GT collision solver and throttle/brake inputs still move the cab.
 // Project every nearby stop bar onto the driver's tangent. Parallel
 // lanes share a signal, so choose the closest lane on the same bar.
 function approach(s,range=60){
  if(destroyed||!s)return null
  const {x,z,fx,fz}=s,half=2.465,axis=abs(fx)>abs(fz)?'X':'Z'
  let lane=null,distance=Infinity,lateral=Infinity
  for(const r of roads.values()){
   if(!r.signal||!r.node||r.axis!==axis||!r.legs.length||r.deck)continue
   const bar=r.length-r.stop
   let i=r.legs.length-1
   while(i&&r.legs[i].start>bar)i--
   const h=r.legs[i]
   if(h.dx*fx+h.dz*fz<.885)continue
   const dx=h.x-x+h.dx*(bar-h.start),dz=h.z-z+h.dz*(bar-h.start)
   const d=dx*fx+dz*fz-half
   if(d<-.36||d>range)continue
   const side=abs(dx*fz-dz*fx)
   if(side>6.8||((lane?.node===r.node||abs(d-distance)<1.2)?side>=lateral:d>=distance))continue
   lane=r;distance=d;lateral=side
  }
  if(!lane)return null
  const {id,node}=lane,phase=phaseAt(current)
  const signal=phase===axis?'green':phase===(axis==='X'?'x':'z')?'amber':'red'
  const speed=max(0,s.speed||0),stream=lane.stream||lane.approach
  let reason=signal==='red'||signal==='amber'&&distance>=speed*speed/7?'signal':null
  if(!reason){
   for(let slot=locks.get(node);slot;slot=slot.next){
    if(slot.approach===stream)continue
    const h=slot.q
    if(!lane.box&&!lane.corner&&!h.r.corner&&fx*h.dx+fz*h.dz<-.976&&abs((h.x-x)*fz-(h.z-z)*fx)>2.68)continue
    reason='crossing';break
   }
  }
  if(!reason&&distance<32){
   const q={x,z,dx:fx,dz:fz,speed,r:lane,s:lane.length-lane.stop-half-distance,len:2*half,width:2}
   if(!hasExit(q,lane,current))reason='queue'
   // Do not pull into the box behind a stopped car or active bus.
   if(!reason&&lane.target){
    for(const p of lane.target.vehicles){
     if(p.speed<1.2&&p.s-p.len*.5-(lane.entry||0)<beyond(lane)+q.len+1.12){reason='queue';break}
    }
   }
  }
  return {id,node,axis,signal,distance,clear:!reason,reason}
 }
 // A steering frame can query the same traffic set for several small
 // sweeps or exit candidates. Build the list on demand, once per tick,
 // without constructing boxes, vectors or Set iterators in each query.
 // Streaming or disposing a group immediately drops its references.
 const nearby=[],localCars=[]
 let nearbyCount=-1,localCount=0,localX,localZ,localRange
 const addNearby=q=>{
  nearby[nearbyCount++]=q
  // The longest body extends less than 10 m from its survey centre.
  if(abs(q.x-localX)<=localRange+10&&abs(q.z-localZ)<=localRange+10)localCars[localCount++]=q
 }
 function invalidateNearby(){
  if(nearbyCount>0)nearby.fill(null,0,nearbyCount)
  if(localCount)localCars.fill(null,0,localCount)
  nearbyCount=-1;localCount=0
 }
 function vehicleY(q){
  return q.r?.deck?q.roadY:q.dirty?ground(q.x,q.z):q.y
 }
 function visitBody(x,z,r,fn,q,p,shift,L,W,kind){
  const X=p.x+p.dx*shift,Z=p.z+p.dz*shift,u=x-X,v=z-Z
  if(abs(u)>r+L+W||abs(v)>r+L+W)return true
  if(u*u+v*v>(r+sqrt(L*L+W*W))**2)return true
  let phase=null,cause=null
  if(q.active&&q.speed<.85&&q.want<.85){
   let h=q
   for(let i=0;i<20&&h.ahead&&!h.waitCause&&!h.bus?.release&&h.ahead.speed<.85;i++)h=h.ahead
   if(h.bus?.release)cause='stop'
   else {
    cause=h.waitCause||(h!==q?'queue':null)
    if(h.waitAxis){
     const light=phaseAt(current)
     phase=light===h.waitAxis?'green':light===(h.waitAxis==='X'?'x':'z')?'amber':'red'
    }
   }
  }
  return fn(X,Z,p.dx,p.dz,L,W,q.active||q.reaction?.motion?q.speed:0,vehicleY(q),kind,phase,cause,q)!==false
 }
 // Coordinates and lengths are in metres. The nominal height is the
 // same datum as the vehicle solver, 0.145 m above ordinary asphalt.
 // Arguments 10 and 11 identify a stopped approach's relative light
 // and reason ('signal', 'stop', 'crossing' or 'queue'), else null.
 // Argument 12 is an opaque contact handle for impact() events only.
 // The two halves of an articulated bus share a single handle.
 // Argument 13 supplies a rider separately from rigid-body handles.
 // Only a strict false from the visitor short-circuits the query.
 function nearCars(x,z,r,fn){
  if(destroyed)return true
  if(nearbyCount<0){
   nearbyCount=0;localX=x;localZ=z;localRange=r+12
   drivers.forEach(addNearby)
   parked.forEach(addNearby)
   deckLots.forEach(addNearby)
  }
  // Keep both lists stable through nested queries or a distant spawn
  // search. Ordinary wheel sweeps need to inspect only the short list.
  const local=abs(x-localX)+r<=localRange&&abs(z-localZ)+r<=localRange
  const records=local?localCars:nearby,count=local?localCount:nearbyCount
  for(let j=0;j<count;j++){
   const q=records[j]
   if(q.ro||!q.active&&!q.valid)continue
   if(q.bus?.long){
    // Hinge 1.385 m behind the survey centre. The 10.53 m tractor
    // and 7.76 m rear body turn independently. Keep a small overlap
    // at the bellows so a tight turn cannot open a driveable gap.
    if(!visitBody(x,z,r,fn,q,q.bus.head,.74,5.34,1.275,'bus')||
       !visitBody(x,z,r,fn,q,q.bus.rear,-2.125,3.955,1.275,'trailer'))return false
   }else if(!visitBody(x,z,r,fn,q,q,0,q.len*.5,q.width*.5,q.bus?'bus':q.active?'car':'parked'))return false
  }
  const bikes=k.walkers?.bikes
  const visible=k.playerCar?.active&&bikes?.roadRiders||bikes?.visibleRiders
  if(visible)for(let j=0;j<visible.length;j++){
   const bike=visible[j]
   if(!bike)break
   if((bike.x-x)**2+(bike.z-z)**2>(r+.96)**2)continue
   if(k.roadActors?.hidden(bike))continue
   const base=Number.isFinite(bike.ground)?bike.ground:ground(bike.x,bike.z)
   if(fn(bike.x,bike.z,bike.dx,bike.dz,bike.len*.5,.376,bike.speed,base,'cycle',null,null,null,bike)===false)return false
  }
  if(window.__CS?.autos(x,z,r,fn)===false)return false
  return true
 }
 // Only parked vehicles are solid. A moving one yields to you instead.
 function clearance(x,z,r,items){
  for(const q of items){
   if(q.elevated&&abs(eye.y-q.y-1.51)>1.99)continue
   if(!q.valid)continue
   const a=x-q.x,b=z-q.z
   if(abs(a)>4||abs(b)>4)continue
   const s=a*q.dx+b*q.dz,t=b*q.dx-a*q.dz
   const l=q.len*.5+r-.11,w=q.width*.5+r-.06
   if(abs(s)>=l||abs(t)>=w)continue
   if(l-abs(s)<w-abs(t)){
    const gap=(s>=0?l:-l)-s;x+=q.dx*gap;z+=q.dz*gap
   }else{
    const gap=(t>=0?w:-w)-t;x-=q.dz*gap;z+=q.dx*gap
   }
  }
  return [x,z]
 }
 function collide(x,z,r=.19){
  // Roof stalls can share the plan-view footprint of a ground slot,
  // pedestrian path or rack. Only the visitor's deck is solid.
  if(deckLots.size){
    const [a,b]=clearance(x,z,r,deckLots)
    if(a!==x||b!==z)return [a,b]
  }
  return clearance(x,z,r,parked)
 }
 if(k.laneData)configure(k.laneData)
 buses?.ready?.then(()=>{if(!destroyed)changed=true})
 const lanesReady=k.laneData!==undefined||!window.document?Promise.resolve():
  (passengerRows??=loadLanes()).then(configure).catch(error=>console.warn('Additional lanes unavailable',error))
 const ready=k.curbData!==undefined||!window.CityParking||!window.document?lanesReady:
   Promise.all([lanesReady,CityParking.load()]).then(([,rows])=>installCurbs(rows))
     .catch(error=>console.warn('Supplemental curb survey unavailable',error))
 return {tile,rebind,dispose:clear,quita,update,collide,nearCars,approach,contact,impact,alarm,collisionHistory,playerDistance,loaders,lot,drivers,parked,roads,buses,ready,taxiPoles,get clock(){return current},
  get surveyedGreene(){return !!soho&&!!curbData?.has(93402)},
  warmImpact(){fleet?.warmImpact?.(k)},
  get viaduct(){return park},
  passengers:(time,offer,range)=>buses?.passengers?.(time,offer,range,drivers),
  destroy(){
   destroyed=true;entries.clear();extensions.clear();controls.clear();corners.clear();curbWork.clear();longLanes.clear();busMerges.clear();standData.clear()
   plates?.destroy();buses?.destroy();lightPool?.destroy();lightPool=null
   lenses?.destroy();lenses=null;avenueLights?.destroy();avenueLights=null
   for(const key of owners.keys())clear(key)
   fleet?.destroy();fleet=null;vista?.destroy();vista=null
   transfers.clear();locks.clear();claims.clear();yards.clear();deckLots.clear();parked.clear()
   nearby.length=localCars.length=active.length=cycles.length=joinTargets.length=lockSlots.length=0
   struck.length=collisionHistory.length=recentPairs.length=ringing.length=0
  }}
}
window.CityTraffic.hudsonCrossings=hudsonCrossings
window.CityTraffic.centuryBays=centuryBays
window.CityTraffic.chord=chord
window.CityTraffic.blendLane=blendLane
window.CityTraffic.serviceBerths=serviceBerths
})()
