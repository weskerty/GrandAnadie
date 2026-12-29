// Central Park's sunken crosstown streets. Control points follow CSCL,
// roadbeds, the 2017 NYC bare-earth model and 2024 MTA paths. See
// research/transverses.md for measured portions and interpolated grades.
;((host)=>{
'use strict'
const {abs,hypot,min,max,floor,ceil,sqrt,sin,cos,PI,atan2}=Math
const clamp=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>clamp(t)**2*(3-2*clamp(t))
// Center, lane height datum, and optional vector to the westbound
// carriageway where the two sides diverge around an island.
const rows79=[
 [-576.02,-6799.31,23.70,-.2,-3.43],
 [-592,-6798.89,23.87,.12,-4.38],
 [-608,-6799.16,23.75,.36,-4.94],
 [-626,-6800.60,23.47,.59,-4.54],
 [-645,-6803.29,22.84,.75,-4.02],
 [-665,-6807.85,21.95,.77,-3.40],
 [-685,-6813.52,20.99,.55,-2.16],
 [-704,-6818.02,20.44],[-720,-6819.92,20.49],
 [-737,-6820.07,21.22],[-754,-6818.29,22.28],
 [-774,-6813.42,23.37],[-796,-6804.41,24.03],
 [-818,-6794.98,24.88],[-841,-6784.06,25.68],
 [-864,-6776.98,26.74],[-889,-6770.8,27.84],
 [-912,-6768.03,28.92],[-941,-6765.03,29.95],
 [-966,-6763.39,30.37],[-995,-6761.58,30.52],
 [-1025,-6759.46,30.28],[-1054,-6757.52,29.61],
 [-1079,-6755.88,28.79],[-1100,-6754.88,27.85],
 [-1125,-6752.77,26.64],[-1142,-6750.73,26.03],
 [-1163,-6747.37,25.06],[-1187,-6742.91,24.01],
 [-1208,-6739.09,22.89],[-1228,-6737.47,21.65],
 [-1248,-6737.98,20.30],[-1264,-6740.11,19.78],
 [-1282,-6743.46,19.83],[-1299,-6746.69,20.43],
 [-1314,-6749.7,21.41],[-1326,-6754.03,22.06,1.26,-1.86],
 [-1337.87,-6762.58,22.47,2.77,-2.91],
 [-1347.4,-6773.43,22.85,3.64,-3.04],
 [-1356.61,-6786.87,23.35,4.46,-2.74],
 [-1364.23,-6800.81,23.88,5.36,-2.09],
 [-1370.86,-6817.24,24.56,5.27,-1.90],
 [-1375.55,-6832.57,25.17,5.03,-1.58],
 [-1379.91,-6848.43,25.82,4.9,-1.64],
 [-1384.7,-6863.68,26.44,4.86,-2.11],
 [-1390.84,-6877.75,27.04,4.67,-2.67],
 [-1399.92,-6888.83,27.57,3.99,-3.95],
 [-1410.93,-6896.99,28.04,2.48,-5.17],
 [-1423.61,-6901.75,28.44,1.11,-5.61],
 [-1434.45,-6903.6,28.57,.35,-4.91],
 [-1445.085,-6904.425,28.6,-.185,-3.435]
]
const rows86=[
 [-603.795,-7246.865,27.6,-2.265,-39.125],
 [-622.64,-7248.87,27.51,-2.04,-36.1],
 [-645.08,-7251.22,27.05,-1.82,-30.44],
 [-669.23,-7253.78,26.64,-1.28,-24.57],
 [-695.62,-7256.57,26.24,-.94,-17.93],
 [-720.86,-7259.2,25.88,-.57,-11.43],
 [-739.86,-7261.26,25.53,-.24,-6.61],
 [-752.73,-7262.96,25.36,-.03,-3.61],
 [-762.21,-7264.74,25.24,.26,-2.29],
 [-778.71,-7266.8,25.15],[-796.51,-7268.9,25.21],
 [-817.91,-7275.34,25.79],[-839.15,-7283.48,26.87],
 [-856.14,-7292.16,27.71],[-874.2,-7305.08,28.66],
 [-890.79,-7320.29,29.49],[-905.52,-7335.4,30.05],
 [-920.67,-7350.85,30.74],[-936.29,-7364.04,31.24],
 [-952.84,-7371.83,31.69],[-970.94,-7375.95,32.18],
 [-989.48,-7376.32,32.69],[-1012,-7375.73,33.21],
 [-1035,-7371.61,33.49],[-1059,-7366.79,33.67],
 [-1082,-7362.59,33.65],[-1104,-7358.28,33.54],
 [-1127,-7353.31,33.29],[-1151,-7348.24,32.9],
 [-1175,-7343.44,32.43],[-1196,-7339.60,31.99],
 [-1216,-7336.92,31.64],[-1238,-7336.26,31.21],
 [-1254,-7336.77,30.91],[-1276,-7339,30.86],
 [-1294,-7341.03,30.98],[-1312,-7342.17,31.33],
 [-1334,-7342.04,31.54],[-1350,-7340.01,31.82],
 [-1363,-7337.55,31.94],[-1375.6,-7334.93,32.16,-.67,-2.68],
 [-1390.87,-7330.38,32.4,-1.18,-4.09],
 [-1407.18,-7325.79,32.67,-1.02,-4.31],
 [-1423.48,-7322.5,32.94,-.71,-4.52],
 [-1441.82,-7320.32,33.21,-.39,-4.65],
 [-1458.4,-7319.76,33.63,-.24,-4.18],
 [-1471.155,-7319.135,33.76,-.225,-3.935]
]
// Interpolate east and west centerlines in the same span. Vehicle
// placement, retaining walls, wheel contact and clipping share samples.
const streets=[],meshGrid=new Map(),groups=new Map()
const hash=(x,z)=>x*4096+z
function add(grid,key,p){
 let list=grid.get(key)
 if(!list)grid.set(key,list=[])
 list.push(p)
}
function point(p,u=0){
 return [p.x+p.nx*u,p.z+p.nz*u]
}
function make(id,rows,gates,d){
 let stations=0
 const knots=rows.map(([x,z,y,ox,oz],i)=>{
  const a=rows[max(i-1,0)],b=rows[min(i+1,rows.length-1)]
  const L=hypot(b[0]-a[0],b[1]-a[1])
  if(ox==null){ox=-(b[1]-a[1])*d/L;oz=(b[0]-a[0])*d/L}
  if(i)stations+=hypot(x-a[0],z-a[1])
  return [x,z,y,ox,oz,stations]
 })
 const path={id,gates,rows:[],segments:[],L:stations}
 const cat=(a,b,c,e,u,r,s)=>{
  const w=1-u
  return b+w*w*u*(c-a)*r+u*u*((1+2*w)*(c-b)-w*(e-b)*s)
 }
 let cumulative=0
 for(let i=1;i<knots.length;i++){
  const a=knots[max(i-2,0)],b=knots[i-1],c=knots[i],e=knots[min(i+1,knots.length-1)]
  const len=c[5]-b[5],r=len/(c[5]-a[5]),s=len/(e[5]-b[5]),steps=ceil(len/2.16)
  for(let j=i===1?0:1;j<=steps;j++){
   const [x,z,y,ox,oz]=b.map((v,k)=>cat(a[k],v,c[k],e[k],j/steps,r,s))
   const dist=hypot(ox,oz),nx=ox/dist,nz=oz/dist
   const before=path.rows.at(-1)
   if(before)cumulative+=hypot(x-before.x,z-before.z)
   const half=min(dist,2.725)
   path.rows.push({x,z,y,d:dist,nx,nz,s:cumulative,
     inner:max(0,dist-half-.46),median:max(0,dist-half),curb:dist+half,
     edge:dist+half+1.781,lip:dist+half+2.137})
  }
 }
 path.L=cumulative
 if(id===79){
  // At the eastern park wall the north lane is narrower than the
  // three lanes arriving at Fifth. Match the measured shoulders and
  // granite island independently, then ease into the even split.
  // Keep each lane's surveyed centre line and bus reference untouched.
  for(const row of path.rows){
   if(row.s<53.5)continue
   if(row.s>103)break
   row.inner=0
   if(row.s>=79.5)continue
   const t=smooth((row.s-54.32)/25.18)
   const section=(curb,median)=>({
     curb:mix(curb,row.curb,t),median:mix(median,row.median,t),
     edge:mix(curb+1.781,row.edge,t),lip:mix(curb+2.137,row.lip,t)
   })
   row.south={...row,...section(10.246,.844)}
   Object.assign(row,section(7.166,1.177))
  }
 }else if(id===86){
  // The north and south approaches at Fifth are a block apart. Both
  // remain on survey grade through the zebras and the full M86 queue
  // lane. Each approach narrows to the through lane in its own taper.
  for(const row of path.rows){
   if(row.s<97.6)continue
   if(row.s>136)break
   const t=smooth((row.s-98.68)/37.32)
   const median=mix(row.d-5.37,row.median,t)
   const section=outside=>{
    const curb=mix(row.d+outside,row.curb,t)
    return {curb,median,inner:median-.46,edge:curb+1.781,lip:curb+2.137}
   }
   row.south={...row,...section(6.54)}
   Object.assign(row,section(2.98))
  }
 }
 for(let i=1;i<path.rows.length;i++){
  const a=path.rows[i-1],b=path.rows[i],x=.5*(a.x+b.x),z=.5*(a.z+b.z)
  const deck=gates.find(q=>-x>=q[0]&&-x<=q[1])
  // Fifth and 79th has a wide split crossing at the western curb.
  // Leave the surveyed refuge and eastbound stop line on city grade.
  const cut=path.L-b.s>11.3&&a.s>(id===79?53.5:97.6)
  const nx=.5*(a.nx+b.nx),nz=.5*(a.nz+b.nz)
  const seg={a,b,x,z,cut,path,i:i-1,deck,nx,nz,dx:b.x-a.x,dz:b.z-a.z}
  const A=point(a,a.lip),B=point(b,b.lip),C=point(b,-(b.south||b).lip),D=point(a,-(a.south||a).lip)
  seg.minX=min(A[0],B[0],C[0],D[0]);seg.maxX=max(A[0],B[0],C[0],D[0])
  seg.minZ=min(A[1],B[1],C[1],D[1]);seg.maxZ=max(A[1],B[1],C[1],D[1])
  path.segments.push(seg)
  for(let i=floor(seg.minX/16);i<=floor(seg.maxX/16);i++)
   for(let j=floor(seg.minZ/16);j<=floor(seg.maxZ/16);j++)add(meshGrid,hash(i,j),seg)
  for(let i=floor(seg.minX/160);i<=floor(seg.maxX/160);i++)
   for(let j=floor(seg.minZ/160);j<=floor(seg.maxZ/160);j++)add(groups,hash(i,j),seg)
 }
 streets.push(path)
 return path
}
const avenue79=make(79,rows79,[
 [704.9,722.7,'walk'],[832.8,863.4,'drive'],[1070.3,1109.9,'rock'],[1258.4,1300.6,'drive']
],2.015)
const avenue86=make(86,rows86,[[774.4,804.8,'drive'],[1248.2,1287.4,'drive']],2.061)
// Start the descent beyond the new pavement joint. Both the triangles
// and vehicle/walking contact reach the surveyed grade before the arch.
function gradeWeight(path,s){
 if(path.id===79&&s<103)return smooth((s-55.5)/47.5)
 if(path.id===86&&s<164)return smooth((s-100.8)/63.2)
 return smooth((min(s,path.L-s)-15)/44)
}
// Invert a ruled section at a world position. Cross-section directions
// change around the dividing islands, so a nearest point test alone
// would leave cusps in the vehicle floor and on pedestrian landings.
function locate(x,z){
 if(x< -1480||x> -570||z< -7400||z> -6700)return null
 const list=meshGrid.get(hash(floor(x/16),floor(z/16)))
 if(!list)return null
 for(const seg of list){
  if(x<seg.minX-.0001||x>seg.maxX+.0001||z<seg.minZ-.0001||z>seg.maxZ+.0001)continue
  const {a,b,dx,dz}=seg
  const q=x-a.x,r=z-a.z
  if(q*a.nz-r*a.nx<-.00001||(q-dx)*b.nz-(r-dz)*b.nx>.00001)continue
  let f=clamp((q*seg.nz-r*seg.nx)/(dx*seg.nz-dz*seg.nx))
  const u=b.nx-a.nx,v=b.nz-a.nz
  for(let j=0;j<3;j++){
   const X=q-dx*f,Z=r-dz*f,nx=a.nx+f*u,nz=a.nz+f*v
   f=clamp(f+(X*nz-Z*nx)/(dx*nz-dz*nx-X*v+Z*u))
  }
  const nx=a.nx+f*u,nz=a.nz+f*v
  const l=((q-dx*f)*nx+(r-dz*f)*nz)/(nx*nx+nz*nz)
  const d=abs(l),A=l<0&&a.south||a,B=l<0&&b.south||b
  if(d>mix(A.lip,B.lip,f)+.002||d<mix(A.inner,B.inner,f)-.002)continue
  const s=mix(a.s,b.s,f)
  return {seg,s,f,l,d,curb:mix(A.curb,B.curb,f),edge:mix(A.edge,B.edge,f),
    median:mix(A.median,B.median,f),y:mix(a.y,b.y,f),blend:gradeWeight(seg.path,s)}
 }
 return null
}

// Only the missing grade-separated links are local. The city handles
// upstream traffic, release at each avenue, dwell times and passengers.
const replace=new Set([11807,3632,3633,5458,5459,7663,7664,3455,
  3113,3114,6199,6200,9368,10399,10400])
const entries=new Map(),records=[],runs=[]
function route(path,west,base,from,to,node,hold,signX,signZ,stopId){
 const side=west?1:-1
 const list=west?path.rows:[...path.rows].reverse()
 const states=list.map(row=>{
  const [x,z]=point(row,side*row.d)
  return {x,z,row}
 })
 const leg=path.segments.length
 let run={side,base,from,to,stopId,path,parts:[],heading:west?'W':'E',route:'M'+path.id+'+'}
 runs.push(run)
 entries.set(from,base)
 const limits=[0,floor(.25*leg),floor(.72*leg),leg]
 for(let i=0;i<3;i++){
  const id=base+i,start=states[limits[i]],end=i===2
  let points=[],len=0,best=Infinity,match
  for(let j=limits[i]+1;j<=limits[i+1];j++){
   const a=states[j-1],b=states[j]
   const X=b.x-a.x,Z=b.z-a.z,L=hypot(X,Z),dx=X/L,dz=Z/L
   if(i===1){
    const distance=clamp(((signX-a.x)*X+(signZ-a.z)*Z)/(L*L))
    const x=mix(a.x,b.x,distance),z=mix(a.z,b.z,distance),err=hypot(x-signX,z-signZ)
    if(err<best){
     best=err
     const right=a.row.curb-a.row.d
     match={x,z,dx,dz,offset:right-1.421,sidewalk:right+1.05,
      s:mix(a.row.s,b.row.s,distance),at:len+distance*L-5.001}
    }
   }
   len+=L
   points.push(10*(b.x-start.x),10*(b.z-start.z))
  }
  const {x,z}=start
  const h=(Math.round(x*10)*37+Math.round(z*10))&65535
  const part={x,z,len,id,h}
  if(match){
   run.stop={...match,id,dm:Math.round(match.at*10),hash:h}
   run.station=part
  }
  run.parts.push(part)
  records.push([x,z,id,end?to:id+1,end?3:1,end?hold:0,84,points,[],end?node:0])
 }
}
// Surface endpoints are the existing loaded CSCL lanes. MTA stop
// reference coordinates are projected onto the corresponding curb.
route(avenue79,true,79001,2412,3060,2781,158,-1057.13,-6764.33,401889)
route(avenue79,false,79011,3065,2409,2336,194,-1024.17,-6743.36,401869)
route(avenue86,true,86001,3709,4135,3420,184,-968.36,-7378.85,401926)
route(avenue86,false,86011,4140,5989,4286,246,-967.03,-7368.63,401900)
// The eastbound M86 queue lane divides the two general lanes at
// East 84th. Measure station from the stop line back into the park.
// Both the paint and the vehicle's swept path use this same curve.
const east84={
 x:-624.7058886,z:-7214.7210474,yaw:1.875645684,
 centre:s=>1.055-.00069*(s+21)**2,
 slope:s=>-.00138*(s+21)
}
const ex=sin(east84.yaw),ez=-cos(east84.yaw)
// The original last and first two-metre chords at Fifth disagree by
// 28 degrees. Use a tangent-matched cubic through the intersection,
// from the stop line to 7.52 m along the receiving one-way street.
const stop84=24.22743974
function join84(p,d){
 const span=stop84+7.52,t=d/span,w=1-t
 const h=east84.centre(0)-(p.len>10?0:3.10)
 const x=east84.x-ez*h,z=east84.z+ex*h
 const a=ex-ez*east84.slope(0),b=ez+ex*east84.slope(0)
 const u=-594.0677966-x,v=-7208.5894332-z
 const c=.9986250604,e=-.052421263
 const k=t*t*(3-2*t),l=t*w*w*span,r=-w*t*t*span
 p.x=x+k*u+l*a+r*c;p.z=z+k*v+l*b+r*e
 const g=6*t*w/span,m=w*(1-3*t),n=t*(3*t-2)
 const dx=g*u+m*a+n*c,dz=g*v+m*b+n*e,len=1/sqrt(dx*dx+dz*dz)
 p.dx=dx*len;p.dz=dz*len
}
east84.align=(p,distance)=>{
 if(distance>=-stop84)return join84(p,distance+stop84)
 const x=p.x-east84.x,z=p.z-east84.z
 const s=x*ex+z*ez
 if(s<=-97)return
 const u=clamp((s+97)/26)
 const f=smooth(u),rate=6*u*(1-u)/26
 const shift=east84.centre(s)-(p.len>10?0:3.10)-(z*ex-x*ez)
 // Use the projected tangent of this offset, including the derivative
 // of the taper. Keep the original lane arclength and signal key.
 const turn=(p.dz*ex-p.dx*ez)/(p.dx*ex+p.dz*ez)
 const slope=mix(turn,east84.slope(s),f)+shift*rate
 const scale=1/sqrt(1+slope*slope)
 p.x-=ez*f*shift;p.z+=ex*f*shift
 p.dx=(ex-slope*ez)*scale;p.dz=(ez+slope*ex)*scale
}
// The westbound M86 SBS doglegs south for one block at Fifth before
// entering the transverse at 85th. Use the outside through channel.
// Chords are centimetres relative to the original survey endpoints.
const bends=new Map([
 [7099,[7099,33499,-77939,1400,-1,1389,-95,1284,-81,1182,-61,1082,-34,985,-2,
   891,37,800,81,712,131,628,186,547,246,471,311,399,380,331,453,268,530,
   210,611,157,696,109,784,67,875,30,968,0,1065,-25,1163,-43,1264,-54,1366,-59,1470,-57,1576]],
 [-77939,[-77939,11293,86001,1600,1,-337,-6102,-323,-5802,-312,-5502,-303,-5202,-297,-4902,-293,-4602,-290,
   -4302,-287,-4001,-285,-3701,-282,-3401,-277,-3100,-271,-2800,-263,-2500,-252,-2200,-237,-1901,-221,
   -1601,-204,-1302,-201,-1191,-203,-1093,-210,-997,-223,-902,-241,-811,-263,-721,-291,-634,-323,
   -550,-360,-469,-401,-390,-447,-317,-498,-246,-553,-179,-613,-116,-676,-58,-744,-4,-816,
   45,-892,90,-972,129,-1056,163,-1143,191,-1235,214,-1330,231,-1428,242]]
])
// South kerb at Broadway, Amsterdam, Columbus and CPW. The two westbound
// stops on the East Side sit before the crosswalk on each approach.
const streetBays=[
 [1459,19511,390,4.21,29.4,-1.6],
 [12020,7973,303,4.21,30.1,0],
 [3371,34820,680,4.08,29.3,-5],
 [4140,5139,659,4.24,30.3,-5.4],
 [5989,33048,719,5.18,33.5,-7.8],
 [4039,45371,472,3.95,27.8,0],
 [7099,55786,451,4.87,32.1,0]
]
function schedules(lines,names,table){
 const local=[...names]
 for(const run of runs){
  const route=lines.findIndex(t=>t[0]===run.route&&t[2]===run.heading)
  if(route<0)continue
  const name=run.path.id===79?'E 79 ST TRANSVERSE/CENTRAL PARK':'86 ST TRANSVERSE /CENTRAL PARK'
  let index=local.indexOf(name)
  if(index<0){index=local.length;local.push(name)}
  for(const p of run.parts){
   const calls=p===run.station?[[route,run.stop.dm,index]]:[]
   table.set(p.id,{hash:p.h,paths:[route],calls})
  }
 }
 const west=lines.findIndex(t=>t[0]==='M86+'&&t[2]==='W')
 if(west>=0)for(const [id,hash,at,name] of [
  [4039,45371,472,'E 86 ST/MADISON AV'],[7098,19009],
  [7099,55786,451,'E 86 ST/5 AV']
 ]){
  let idx=at&&local.indexOf(name)
  if(idx<0){idx=local.length;local.push(name)}
  table.set(id,{hash,paths:[west],calls:at?[[west,at,idx]]:[]})
 }
 return local
}
function setBays(bays){
 for(const [id,hash,dm,offset,span,shift] of streetBays)bays.set(id,new Map([[dm,{hash,offset,span,shift}]]))
 for(const {stop} of runs){
  const {id,hash,dm,offset}=stop
  bays.set(id,new Map([[dm,{hash,offset,span:25.8,shift:0}]]))
 }
}
function ground(h,x,z){
 const q=locate(x,z)
 if(!q?.seg.cut||!q.blend)return h(x,z)
 return q.blend>=1?q.y:mix(h(x,z),q.y,q.blend)
}

// Reconstructed walks from the four in-park boarding pads to the existing
// upper trail network. Use the *same* oblique section as both lips of the
// retaining wall. A perpendicular cut across a bend would leave slivers.
const stairs=[],stairTiles=new Map()
function steps(path,X,side,length,n,landing){
 const seg=path.segments.reduce((a,b)=>abs(a.x-X)<abs(b.x-X)?a:b)
 if(seg.deck||!seg.cut)throw Error('Invalid transverse landing')
 const A=point(seg.a,side*seg.a.edge),B=point(seg.b,side*seg.b.edge)
 const dx=B[0]-A[0],dz=B[1]-A[1],nx=side*seg.nx,nz=side*seg.nz
 const cross=dx*nz-dz*nx,w=hypot(dx,dz),margin=.249/w
 const xy=(f,d)=>[A[0]+f*dx+d*nx,A[1]+f*dz+d*nz]
 const lo=point(seg.a,side*seg.a.lip),hi=point(seg.b,side*seg.b.lip)
 const cut=polygon(lo,hi,xy(1,length),xy(0,length))
 const half=n/2,base=.75,len=(length-base-landing-.89)/2,pace=len/half
 const flight=d=>.5*(clamp((d-base)/len)+clamp((d-base-len-landing)/len))
 // Smooth movement on the pitch of the treads. Individual risers are
 // placed half a tread either side of this slope, including going down.
 const y=(H,f,d,r=flight(d))=>{
   const a=mix(seg.a.y,seg.b.y,f)
   if(r<=0)return a
   return mix(a,mix(H(...xy(0,length)),H(...xy(1,length)),f),r)
 }
 const stair=seg.stair={xy,y,n,half,base,len,pace,landing,length,w,side,cut,margin,
  project(x,z){
   const u=x-A[0],v=z-A[1],f=(u*nz-v*nx)/cross,d=(dx*v-dz*u)/cross
   return [f,d]
  }}
 stairs.push(stair)
 for(let i=floor(cut.minX/160);i<=floor(cut.maxX/160);i++)
  for(let j=floor(cut.minZ/160);j<=floor(cut.maxZ/160);j++){
   const id=hash(i,j)
   if(!groups.has(id))groups.set(id,[])
   add(stairTiles,id,cut)
  }
}
steps(avenue79,-1050.9,1,13.62,20,1.42)
steps(avenue79,-1065.5,-1,13.79,36,1.35)
steps(avenue86,-953.8,1,13.83,20,1.43)
function stairAt(x,z){
 if(x< -1069||x> -944||z< -7398||z> -6733)return
 for(const stair of stairs){
  const {cut}=stair
  if(x<cut.minX-1||x>cut.maxX+1||z<cut.minZ-1||z>cut.maxZ+1)continue
  const [f,d]=stair.project(x,z)
  if(f>=0&&f<=1&&d>=-.32&&d<=stair.length+.00001)return {stair,f,d}
 }
}

// A bridge and its transverse have distinct walking heights. An eye
// approaching the stone parapet from above stays on the park path.
// Someone arriving by bus stays on the sidewalk below the arch.
function floorAt(k,x,z,eye){
 const step=stairAt(x,z)
 if(step)return {step,y:step.stair.y(k.height,step.f,step.d),path:true}
 const q=locate(x,z)
 if(!q?.seg.cut)return
 if(q.seg.deck&&eye>q.y+4.55)return
 const y=q.blend>=1?q.y:mix(k.height(x,z),q.y,q.blend)
 const path=q.d>=q.curb||q.d<q.median
 return {q,y:path?y:y-.145,path}
}
function pass(k,x,z,landing){
 const eye=k.eye.y,p=floorAt(k,x,z,eye)
 if(!p){
  if(!landing&&!k.flying){
   const a=floorAt(k,k.eye.x,k.eye.z,eye)
   if(a&&abs(k.height(x,z)-a.y)>.45)return false
  }
  return
 }
 if(p.step){
  const {stair,f,d}=p.step
  if(d>-.11&&d<stair.length-.11&&min(f,1-f)<stair.margin)return false
  return landing||abs(eye-1.655-p.y)<.52
 }
 const {q}=p
 if(q.d>q.edge-.225||q.median>.34&&q.d<q.median+.095)return false
 if(!landing&&abs(eye-1.655-p.y)>.49)return false
 return true
}

function stopCells(routes,source){
 const ids=new Set(runs.map(r=>r.stopId)),out={...source}
 for(const id of Object.keys(out)){
  const [i,j]=id.split('_').map(Number)
  if(i>=-10&&i<=-4&&j>=-47&&j<=-42)out[id]=out[id].filter(r=>!ids.has(r[4]))
 }
 for(const r of runs){
  const dir=r.side>0?'WEST SIDE':'YORKVILLE'
  const route=routes.findIndex(q=>q[0]===r.route&&q[1]===dir)
  if(route<0)continue
  const o=r.stop,v=o.sidewalk-.48
  // Sign ahead of the boarding door, clear of the swing and ramp.
  const x=o.x+o.dx*1.36-o.dz*v,z=o.z+o.dz*1.36+o.dx*v
  const key=floor(x/160)+'_'+floor(z/160)
  const name=r.path.id===79?'E 79 ST TRANSVERSE/CENTRAL PARK':'86 ST TRANSVERSE /CENTRAL PARK'
  const row=[Math.round(x*100),Math.round(z*100),Math.round(atan2(o.dz,-o.dx)*10000),name,r.stopId,[route]]
  out[key]=(out[key]||[]).concat([row])
 }
 return out
}

// Subtract only the sunken strips. Above each arch the existing
// ground and drive meshes continue unchanged, carrying through paths.
function mask(x,z){
 if(stairAt(x,z))return true
 const q=locate(x,z)
 return !!(q?.seg.cut&&!q.seg.deck)
}
function polygon(a,b,c,d){
 const points=[a,b,c,d],lines=[]
 const sign=(b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0])?1:-1
 for(let i=0;i<4;i++){
  const [x,z]=points[i],[u,v]=points[(i+1)%4]
  const A=(z-v)*sign,B=(u-x)*sign
  lines.push([A,B,-A*x-B*z])
 }
 return {points,lines,minX:min(a[0],b[0],c[0],d[0]),maxX:max(a[0],b[0],c[0],d[0]),
   minZ:min(a[1],b[1],c[1],d[1]),maxZ:max(a[1],b[1],c[1],d[1])}
}
function planes(seg){
 if(seg.clip)return seg.clip
 const {a,b}=seg
 const l=point(a,-(a.south||a).lip),r=point(b,-(b.south||b).lip),s=point(b,b.lip),t=point(a,a.lip)
 return seg.clip=a.inner+b.inner<1e-6?[polygon(l,r,s,t)]:
  [polygon(l,r,point(b,-b.inner),point(a,-a.inner)),
   polygon(point(a,a.inner),point(b,b.inner),s,t)]
}
function split(points,line,inside,outside){
 const [a,b,c]=line
 let p=points.at(-1),v=a*p[0]+b*p[1]+c
 for(const q of points){
  const w=a*q[0]+b*q[1]+c
  if(v*w< -1e-16){
   const t=v/(v-w),join=[mix(p[0],q[0],t),mix(p[1],q[1],t)]
   inside.push(join);outside.push(join)
  }
  if(w>=-1e-9)inside.push(q)
  if(w<=1e-9)outside.push(q)
  p=q;v=w
 }
}
function carve(poly,holes,i,draw){
 let l=Infinity,r=-Infinity,top=Infinity,btm=-Infinity
 for(const [x,z] of poly){l=min(l,x);r=max(r,x);top=min(top,z);btm=max(btm,z)}
 if(r-l<1e-7||btm-top<1e-7)return
 outer:for(;i<holes.length;i++){
  const hole=holes[i]
  if(hole.maxX<=l||hole.minX>=r||hole.maxZ<=top||hole.minZ>=btm)continue
  const p=hole.lines
  for(const [a,b,c] of p){
   let hit=false
   for(const [x,z] of poly)if(a*x+b*z+c>1e-8){hit=true;break}
   if(!hit)continue outer
  }
  for(const line of p){
   const inside=[],outside=[]
   split(poly,line,inside,outside)
   if(outside.length>=3)carve(outside,holes,i+1,draw)
   if(inside.length<3)return
   poly=inside
  }
  return
 }
 draw(poly)
}
function trim(a,b,holes,i,edge){
 const l=min(a[0],b[0]),r=max(a[0],b[0]),t=min(a[1],b[1]),d=max(a[1],b[1])
 if(r-l+d-t<1e-6)return
 for(;i<holes.length;i++){
  const hole=holes[i]
  if(hole.maxX<=l||hole.minX>=r||hole.maxZ<=t||hole.minZ>=d)continue
  let lo=0,hi=1
  for(const [x,z,c] of hole.lines){
   const v=a[0]*x+a[1]*z+c,w=b[0]*x+b[1]*z+c
   if(v<=0&&w<=0){lo=2;break}
   if(v<0)lo=max(lo,v/(v-w))
   if(w<0)hi=min(hi,v/(v-w))
  }
  if(lo>=hi-1e-8)continue
  if(lo>1e-8)trim(a,[mix(a[0],b[0],lo),mix(a[1],b[1],lo)],holes,i+1,edge)
  if(hi<1-1e-8)trim([mix(a[0],b[0],hi),mix(a[1],b[1],hi)],b,holes,i+1,edge)
  return
 }
 edge(a,b)
}
function forPlantCuts(c,emit){
 const id=hash(c.x/160,c.z/160)
 for(const seg of groups.get(id)||[]){
  if(!seg.cut||seg.deck)continue
  for(const p of planes(seg))emit(p.points)
 }
 for(const p of stairTiles.get(id)||[])emit(p.points)
}
function terrain(k,c){
 const segments=groups.get(hash(c.x/160,c.z/160))
 if(!segments||!k.height?.polygon)return
 // Ground polys are already split on 16 m elevation boundaries. Index
 // only the handful of ribbon chords touching each such square.
 const grid=[],walls=[]
 function index(s,clips){
  walls.push(...clips)
  if(s.deck)return
  const i0=max(0,floor((s.minX-c.x)/16)),i1=min(9,floor((s.maxX-c.x)/16))
  const j0=max(0,floor((s.minZ-c.z)/16)),j1=min(9,floor((s.maxZ-c.z)/16))
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)(grid[i+10*j]??=[]).push(...clips)
 }
 for(const s of segments)if(s.cut)index(s,planes(s))
 for(const poly of stairTiles.get(hash(c.x/160,c.z/160))||[])index(poly,[poly])
 return {
  cut(poly,draw){
   let x=0,z=0
   for(const p of poly){x+=p[0];z+=p[1]}
   const i=floor((x/poly.length-c.x)/16),j=floor((z/poly.length-c.z)/16)
   const cutters=grid[i+j*10]
   if(cutters)carve(poly,cutters,0,draw)
   else draw(poly)
  },
  edge(a,b,draw){trim(a,b,walls,0,draw)},
  append(vertex,indices,count){surface(k,c,segments,vertex,indices,count)}
 }
}

// Narrow courses of rough dark gneiss, occasional cut granite blocks,
// pale edge wear and damp mineral deposits. Colour variations are
// deterministic so masonry continues across streamed tile boundaries.
function palette(k){
 if(k.shared.parkTransverse)return k.shared.parkTransverse
 const {T}=k
 const map=k.tex(768,512,(g,W,H)=>{
  const r=k.rng(790086)
  const rgb=v=>'rgb('+Math.round(v*1.018)+','+Math.round(v*.986)+','+Math.round(v*.94)+')'
  g.fillStyle='#574f45';g.fillRect(0,0,W,H)
  for(let j=0;j<13;j++){
   const a=Math.round(H*j/13),b=Math.round(H*(j+1)/13)
   const n=7+floor(r()*6),step=W/n,shift=r()*.7*step
   let prev=shift
   for(let i=0;i<n;i++){
    const u=prev,end=prev=(i+1===n?W+shift:shift+(i+1)*step+(r()-.5)*step*.43)
    const value=100+r()*52
    const tile=new Path2D(),left=u+1.07,right=end-1.12,bite=1.1+r()*2.78
    tile.moveTo(left+bite,a+1);tile.lineTo(right-bite,a+1.33)
    tile.lineTo(right,a+3.7);tile.lineTo(right-.36,b-bite-1)
    tile.lineTo(right-bite,b-.94);tile.lineTo(left+1.75,b-1.17)
    tile.lineTo(left,b-2.4);tile.lineTo(left,a+bite+.67);tile.closePath()
    for(let off of end>W?[0,-W]:[0]){
     g.save();g.translate(off,0)
     const wash=g.createLinearGradient(u,a,u+12,b)
     wash.addColorStop(0,rgb(value+14));wash.addColorStop(.128,rgb(value+3))
     wash.addColorStop(.79,rgb(value));wash.addColorStop(1,rgb(value-17))
     g.fillStyle=wash;g.fill(tile)
     g.clip(tile)
     for(let i=0;i<21;i++){
      g.fillStyle=i%2?'rgba(47,39,29,.097)':'rgba(244,239,222,.106)'
      g.beginPath();let x=u+r()*(end-u),z=a+r()*(b-a)
      g.moveTo(x,z);g.lineTo(x+2+r()*29,z-1-r()*9);g.lineTo(x-3-r()*15,z-3+r()*10);g.fill()
     }
     g.restore()
    }
   }
  }
  for(let i=0;i<119;i++){
   const x=r()*W,z=r()*H,d=1+r()*19
   g.fillStyle=i%2?'#53452d13':'#ece6d318';g.fillRect(x,z,d,14+r()*94)
  }
  const pixels=g.getImageData(0,0,W,H),data=pixels.data
  for(let i=0;i<data.length;i+=4){
   let n=((r()+r())-1)*43
   data[i]+=n;data[i+1]+=n;data[i+2]+=n
  }
  g.putImageData(pixels,0,0)
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 const make=map=>new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
 return k.shared.parkTransverse={stone:make(map),plain:make(null)}
}
// Rasterize once while the initial terrain shaders are linking. The
// clipped stonework is deterministic. Waiting until the first live
// transverse tile would force a full canvas flush, noise pass and
// mipmap upload in the same frame as the new overpasses.
function prepare(k){
 if(!k.height?.polygon||!k.tex||!k.shared||k.shared.parkTransverse)return
 const {stone}=palette(k)
 k.renderer?.initTexture?.(stone.map)
}
function buildBatch(k,c,name,mat){
 const {T}=k,xyz=[],uv=[],rgb=[],idx=[],colors=new Map()
 function corner(p,color,U=0,V=0){
  let tint=colors.get(color)
  if(!tint)colors.set(color,tint=new T.Color(color))
  const f=p[3]??1
  xyz.push(p[0],p[1],p[2]);uv.push(U,V);rgb.push(f*tint.r,f*tint.g,f*tint.b)
 }
 function quad(a,b,d,e,col=0xffffff,start,end,alt){
  const j=xyz.length/3
  if(start!=null){
   corner(a,col,start/5.72,(alt?.[0]??a[1])/3.31)
   corner(b,col,end/5.72,(alt?.[1]??b[1])/3.31)
   corner(d,col,end/5.72,(alt?.[2]??d[1])/3.31)
   corner(e,col,start/5.72,(alt?.[3]??e[1])/3.31)
  }else{corner(a,col);corner(b,col);corner(d,col);corner(e,col)}
  idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 function finish(){
  if(!idx.length)return
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geom.setIndex(idx);geom.computeVertexNormals();geom.computeBoundingSphere()
  const mesh=new T.Mesh(geom,mat)
  mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=name.endsWith('stone')
  mesh.matrixAutoUpdate=false;c.group.add(mesh)
 }
 return {quad,finish}
}

// Four-sided iron sections catch a narrow highlight even at low sun.
// The end vertices include a common bias so the handrail reads as one
// piece over both stair pitches and their shared landing.
function bar(batch,a,b,w,col=0x474940){
 const [x,y,z]=a,[X,Y,Z]=b,dx=X-x,dy=Y-y,dz=Z-z
 const d=hypot(dx,dz),L=hypot(d,dy)
 if(L<1e-5)return
 const u=d>1e-6?-dz/d:1,v=d>1e-6?dx/d:0
 const p=(A,r,s,k)=>[A[0]+w*(u*r+v*s*dy/L),A[1]-w*s*d/L,A[2]+w*(v*r-u*s*dy/L),k]
 const corners=[[1,1,.58],[-1,1,.72],[-1,-1,1.5],[1,-1,1.08]]
 const l=corners.map(t=>p(a,...t)),r=corners.map(t=>p(b,...t))
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  batch.quad(l[i],l[j],r[j],r[i],col)
 }
 batch.quad(...r,col)
}
function stairsMesh(S,H,plain,stone){
 const {xy,y,n,base,len,half,pace,landing,length,w}=S
 const P=(f,d,h,k=1)=>{const [x,z]=xy(f,d);return [x,h,z,k]}
 const T=(f,d,h=0,k=1)=>P(f,d,y(H,f,d)+h,k)
 const section=(d,t)=>f=>y(H,f,d,t)
 const tread=(u,v,t)=>{
  const h=section(u,t)
  plain.quad(P(0,u,h(0),.78),P(1,u,h(1),.78),P(1,v,h(1),.98),P(0,v,h(0),.98),0xb2aa9d)
 }
 tread(0,base+.5*pace,0)
 for(let i=1;i<=n;i++){
  const u=base+(i-.5)*pace+(i>half?landing:0)
  const v=i===n?length:u+pace+(i===half?landing:0)
  const lo=section(u,(i-1)/n),hi=section(u,i/n)
  plain.quad(P(0,u,lo(0),.52),P(1,u,lo(1),.52),P(1,u,hi(1)),P(0,u,hi(0)),0x766e63)
  // The front 42 mm of the nosing wears lighter than the tread.
  plain.quad(P(0,u,hi(0)),P(1,u,hi(1)),P(1,u+.042,hi(1)),P(0,u+.042,hi(0)),0xc2bbaa)
  tread(u+.042,v,i/n)
 }
 const points=[0,base,base+len,base+len+landing,base+len*2+landing,length]
 for(const f of [0,1]){
  const sign=f===0?1:-1,r=f+sign*.172/w
  let prev
  for(let j=1;j<points.length;j++){
   const u=points[j-1],v=points[j]
   const count=ceil((v-u)/1.49)
   for(let index=j===1?0:1;index<=count;index++){
    const d=mix(u,v,index/count),hidden=d<.05||d>=length-.05
    const h=max(H(...xy(f,d))+.124,y(H,f,d)+.173)
    const head=T(r,d,.909),under=T(r,d,.494)
    const edge=P(f,d,h),base=T(f,d,-.17,.45)
    const lip=P(f+sign*.096/w,d,h)
    if(prev){
     const p=prev
     stone.quad(p.base,base,edge,p.edge,0xeeeae3,p.d,d)
     plain.quad(p.edge,edge,lip,p.lip,0xa6a092)
     plain.quad(p.lip,lip,P(f+sign*.096/w,d,h-.108),P(f+sign*.096/w,p.d,p.h-.108),0x7c766b)
     bar(plain,p.head,head,.024,0x424740)
     bar(plain,p.under,under,.014)
    }
    bar(plain,T(r,d,hidden?-.023:-.086),head,.021)
    if(index%2===0||hidden)bar(plain,T(r,d,-.055),T(r,d,.075),.042,0x60594e)
    prev={d,edge,base,lip,h,head,under}
   }
  }
 }
}

// Insert the asphalt and sidewalks in the normal city material. The
// masonry and ironwork are two additional batches per affected tile.
function surface(k,c,segments,vertex,idx,count){
 const H=k.height
 const owned=segments.filter(s=>s.cut&&floor(s.x/160)===c.x/160&&floor(s.z/160)===c.z/160)
 if(!owned.length)return
 const mat=palette(k)
 const stone=buildBatch(k,c,'Transverse · stone',mat.stone)
 const plain=buildBatch(k,c,'Transverse · metal and markings',mat.plain)
 function strip(a,b,d,e,s){
  const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
  const x=e[0]-a[0],y=e[1]-a[1],z=e[2]-a[2]
  let nx=v*z-w*y,ny=w*x-u*z,nz=u*y-v*x
  if(ny<0){const swap=b;b=e;e=swap;nx=-nx;ny=-ny;nz=-nz}
  const f=1/(hypot(nx,ny,nz)||1),i=count()
  for(const p of [a,b,d,e])vertex(p[0],p[1],p[2],nx*f,ny*f,nz*f,s)
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(const seg of owned){
  const {a,b,path,deck}=seg
  const weight=p=>gradeWeight(path,p.s)
  function Y(p,v){
   const w=weight(p)
   return w>=1?p.y:mix(H(...point(p,v)),p.y,w)
  }
  const P=(p,v,h,shade=1)=>[p.x+v*p.nx,h,p.z+v*p.nz,shade]
  const road=(p,v,h=0,shade=1)=>P(p,v,Y(p,v)+h,shade)
  function cap(s,v,u,ya,yb,col,drop=.125){
   const a=s<0&&seg.a.south||seg.a,b=s<0&&seg.b.south||seg.b
   const top=[P(a,s*a[v],ya),P(b,s*b[v],yb)]
   const far=[P(a,s*(a[v]+u),ya),P(b,s*(b[v]+u),yb)]
   plain.quad(top[0],top[1],far[1],far[0],col)
   plain.quad(P(a,s*a[v],ya-drop),P(b,s*b[v],yb-drop),top[1],top[0],col)
  }
  for(const s of [-1,1]){
   const a=s<0&&seg.a.south||seg.a,b=s<0&&seg.b.south||seg.b
   const shadow=deck?.39:.87
   const v=s*a.curb,w=s*b.curb,t=s*a.edge,u=s*b.edge
   const m=s*a.median,n=s*b.median
   // Fit the camber of the 11.9 m turn-out where it joins the park
   // cutting. A single quad would bridge the crown by up to 85 mm.
   const bands=path.id===86&&a.s<164?5:1
   for(let j=0;j<bands;j++){
    const f=j/bands,g=(j+1)/bands
    strip(road(a,mix(m,v,f),-.145),road(b,mix(n,w,f),-.145),
      road(b,mix(n,w,g),-.145),road(a,mix(m,v,g),-.145),0)
   }
   strip(road(a,v),road(b,w),road(b,u),road(a,t),1)
   // Face, gutter and granite nosing. Keep the asphalt simple and
   // leave a slight slope in the lip rather than a painted white line.
   plain.quad(road(a,v,-.15,.51),road(b,w,-.15,.51),road(b,w,0,shadow),road(a,v,0,shadow),0xb6afa2)
   plain.quad(road(a,v,.006),road(b,w,.006),road(b,w+s*.194,.006),road(a,v+s*.194,.006),0xada89d)
   plain.quad(road(a,v,-.14),road(b,w,-.14),road(b,w-s*.12,-.14),road(a,v-s*.12,-.14),0x4c4943)
   // Twin center stripes on the two-way street. Transition into one
   // edge stripe on each side of the two islands.
   const l=m+s*.078,r=n+s*.078
   plain.quad(road(a,l,-.136,shadow),road(b,r,-.136,shadow),road(b,r+s*.103,-.136,shadow),
    road(a,l+s*.103,-.136,shadow),seg.i%29===3?0xc19746:0xeac164)
   if(a.median+b.median>.0001){
    const edge=(p,d)=>P(p,s*p.median,Y(p,s*p.median)+d)
    const center=p=>P(p,s*p.inner,Y(p,s*p.median)-.017)
    plain.quad(edge(a,-.15),edge(b,-.15),edge(b,-.017),edge(a,-.017),0x968f86)
    plain.quad(edge(a,-.017),edge(b,-.017),center(b),center(a),0xb6afa3)
    if(a.inner+b.inner>.0001){
     const F=p=>P(p,s*p.inner,H(...point(p,s*p.inner))-.037)
     stone.quad(center(a),center(b),F(b),F(a),0xcacacc,a.s,b.s)
    }
   }
   if(seg.stair?.side===s){
    stairsMesh(seg.stair,H,plain,stone)
    continue
   }
   const crest=(p,V)=>max(Y(p,V)+.108,H(...point(p,s*p.lip))-.002)
   const topA=crest(a,t),topB=crest(b,u)
   const top=[P(a,t,topA,.945),P(b,u,topB,.945)]
   stone.quad(road(a,t,-.026,.49),road(b,u,-.026,.49),top[1],top[0],deck?0xc3bdb7:0xf2f4ef,a.s,b.s)
   const upper=(p,h)=>P(p,s*p.lip,h)
   stone.quad(upper(a,min(topA-.14,H(...point(a,s*a.lip))-.32)),
    upper(b,min(topB-.14,H(...point(b,s*b.lip))-.32)),upper(b,topB),upper(a,topA),
    0xb5b1a8,a.s,b.s)
   if(!deck){
    cap(s,'edge',.364,topA+.018,topB+.018,0x9e988b,.132)
    // A coping on top of the retaining wall and a short parapet.
    if(topA-Y(a,t)>.78||topB-Y(b,u)>.78){
     const V=(p,h,side=0)=>P(p,s*(p.edge+.061+side),h)
     const A=topA+.058,B=topB+.058
     for(let off of [0,.244]){
      stone.quad(V(a,A-.04,off),V(b,B-.04,off),V(b,B+.53,off),V(a,A+.53,off),
        0xe4e2dc,a.s,b.s)
     }
     cap(s,'edge',.356,A+.603,B+.603,0xaca598,.116)
    }
   }
  }
  if(!deck)continue
  // Transverse bridges and the longer barrel vault below Vista Rock.
  // The spans follow the depressed road. Keep the original upper path
  // and the canopy rooted on the surveyed park datum above the ceiling.
  const rock=deck[2]==='rock',rings=16
  const arch=(p,x)=>{
   const crown=min(rock?4.58:4.12,H(p.x,p.z)-p.y-.531)
   return p.y+crown-(rock?1.31:1.025)*abs(x)**2.72
  }
  const A=(p,x,h=0,lit=.64)=>P(p,p.edge*x,arch(p,x)+h,lit)
  const first=path.segments[seg.i-1]?.deck!==deck
  const last=path.segments[seg.i+1]?.deck!==deck
  for(let i=0;i<rings;i++){
   const u=2*i/rings-1,v=2*(i+1)/rings-1
   const x=6.55*u,y=6.55*v
   stone.quad(A(a,u),A(b,u),A(b,v),A(a,v),rock?0xd8c1ad:0xd0ceca,a.s,b.s,[x,x,y,y])
   if(!first&&!last)continue
   const p=first?a:b
   const top=t=>P(p,t*p.edge,H(...point(p,t*p.edge))+.429)
   const U=A(p,u,.335,1),V=A(p,v,.335,1)
   stone.quad(U,V,top(v),top(u),0xe3e1d8,x,y)
   // Individual projecting voussoirs, keyed to the curve.
   const amt=first?-.091:.091
   const out=q=>[q[0]+amt*seg.nz,q[1],q[2]-amt*seg.nx,q[3]]
   for(const t of [0,.5]){
    const l=u+(v-u)*(t+.008),r=l+.483*(v-u)
    const L=out(A(p,l,-.019,1)),R=out(A(p,r,-.019,1))
    const K=out(A(p,l,.342,1)),M=out(A(p,r,.342,1))
    plain.quad(L,R,M,K,i%3===0?0x8a857c:0x948e84)
    plain.quad(A(p,l),A(p,r),R,L,0x645e56)
    plain.quad(A(p,l,.342),A(p,r,.342),M,K,0xb3aba2)
   }
  }
  // Linear luminaires and conduit tucked above the outer lanes.
  for(let side of [-1,1]){
   const u=side*.615,v=u+.0151
   plain.quad(A(a,u,-.056),A(b,u,-.056),A(b,v,-.056),A(a,v,-.056),0x413e39)
   if(seg.i%6===3){
    plain.quad(A(a,u-.024,-.089,2),A(b,u-.024,-.089,2),A(b,u+.026,-.089,2),A(a,u+.026,-.089,2),0xffdb94)
   }
  }
 }
 stone.finish();plain.finish()
}
host.CityTransverse={streets,stairs,stairAt,bends,east84,forPlantCuts,groups,point,locate,mask,terrain,stopCells,ground,entries,records,runs,replace,schedules,setBays,pass,floorAt,prepare}
if(typeof module==='object'&&module.exports)module.exports=host.CityTransverse
})(globalThis)
