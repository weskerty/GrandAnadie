// A bicycle follows the painted lane, not the general traffic centreline.
// Coordinates are metres, terrain-relative. The cyclist shares the visible
// crowd budget and the pose texture used by parts/walkers.js.
;(()=>{
'use strict'
const {min,max,abs,hypot,sin,cos,atan2,sqrt,PI,floor}=Math,TAU=2*PI
const clamp=(v,a,b)=>min(b,max(a,v))
function smooth(lo,hi,t){const f=clamp((t-lo)/(hi-lo),0,1);return f*f*(3-2*f)}
function hash(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0}
const ground=-.145
// Northbound First Avenue, southbound Second and the westbound link on
// 39th. One chain locates both paint and riders. A third ordinate names
// the signal axis and reserves the next span as an unpainted crossing.
// The ramps at the UN and 41st Street need separate curb tangents.
const east=window.EastCycles=(()=>{
 const first=[
   [691.47,-3498.72],[688.29,-3550.86,'Z'],[686.63,-3576.9],[683.17,-3630.16,'Z'],
   [681.45,-3652.72],[678.65,-3699],[678.46,-3709.42,'Z'],[672.69,-3732.37],
   [669.79,-3787,'Z'],[663.87,-3805],[659.92,-3865,'Z'],[662.64,-3898.85],
   [665.08,-3916],[664.97,-3930],[664.15,-3954],[663.32,-3966],
   [661.8,-3990],[659.46,-4035,'Z'],[657.54,-4059],[653.99,-4116,'Z'],
   [652.67,-4140.65],[648.98,-4194]
 ]
 const second=[
   [432.72,-4259.83],[436.06,-4206.46,'Z'],[437.56,-4182.48],[441.09,-4126.24,'Z'],
   [442.4,-4105.31],[446.05,-4046.95,'Z'],[447.5,-4023.81],[451.05,-3967.18,'Z'],
   [452.39,-3945.81],[455.74,-3886.12,'Z'],[458.18,-3854.92],[461.73,-3798.16,'Z'],
   [463.13,-3775.92],[466.67,-3719.4,'Z'],[468.84,-3696.58],[472.31,-3641.07,'Z'],
   [473.67,-3619.45],[477.18,-3563.34,'Z'],[479.28,-3539.24],[481.73,-3485.42,'Z'],
   [482.65,-3460.16],[485.8,-3409.88,'Z'],[487.4,-3384.37],[490.68,-3332]
 ]
 const connector=[
   [671.23,-3637.88],[613.52,-3634.31],[548.73,-3630.28],[481.9,-3626.08,'X'],
   [444.1,-3623.55],[427.39,-3622.51]
 ]
 const cells=new Map(),segments=[]
 const id=(x,z)=>floor(x/160)*4096+floor(z/160)
 for(const line of [first,second,connector]){
   let last
   for(let i=1;i<line.length;i++){
      const [x,z,stop]=line[i-1],[u,v]=line[i]
      if(stop){last=null;continue}
      const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
      const midX=(x+u)*.5,midZ=(z+v)*.5,key=id(midX,midZ)
      const miter=[0,0],width=line===first?1.62:1.7
      if(last){
        const m=(dz*last.dx-dx*last.dz)/(1+dx*last.dx+dz*last.dz)
        miter[0]=m;last.miter[1]=-m
      }
      const row=[midX,midZ,4,atan2(dx,-dz)*1e4,L*100,width*100,0,{miter}]
      segments.push(last={x,z,u,v,dx,dz,L,row,miter})
      let rows=cells.get(key)
      if(!rows)cells.set(key,rows=[])
      rows.push(row)
   }
 }
 // CPW from Columbus Circle to 109th. Stations run north in the same
 // survey frame as the avenue lanes. The breaks clear the actual
 // skewed crosswalks and stop bars. An optional third coordinate
 // locates a shared M10 boarding area in the 13 ft curb channel.
 // A fourth is the midpoint of a bicycle rack in the buffer.
 // Consecutive spans without a break are one continuous midblock.
 const parkWest=[
   [1358,1439.5],[1463,1520],
   [1543,1599],[1621,1678,1629],[1701,1760],[1780,1838],
   [1865,1918,1911],[1939,1996,0,1976.5],[2018,2077],[2098,2156,2118],
   [2177,2236],[2257,2319,0,2282.8],[2348,2409,2373],[2430,2490],
   [2510,2570],[2591,2651,2626],[2672,2733,0,2692.4],[2762,2835,2792],
   [2835,2908],[2908,2981,2960],[2981,3054],[3085,3146,3095],
   [3168,3227],[3248,3308],[3329,3387,3335],[3411,3469],
   [3502,3561,3534],[3582,3640],[3662,3720,3685],[3742,3799],
   [3825,3879,3839],[3901,3959,0,3925.3],[3981,4037,3999],[4060,4119],
   [4141,4198,4154],[4220,4280],[4310,4365,4359],[4402,4470],
   [4470,4538],[4538,4606],[4637,4688,4658],[4710,4767],
   [4790,4848,4815],[4870,4928],[4950,5008,4978],[5030,5088],
   [5122,5180,5138],[5201,5259],[5282,5340,5315]
 ]
 const west=[],westPosts=new Map(),C=.99803207957,S=.06270540765
 const point=(v,u=-1162.335)=>[-83.56285855+C*u-S*v,-3912.32478862-S*u-C*v]
 for(let i=0;i<parkWest.length;i++){
   const span=parkWest[i],[a,b]=span
   if(parkWest[i-1]?.[1]!==a)west.push(point(a))
   const end=point(b)
   if(parkWest[i+1]?.[0]!==b)end.push('Z')
   west.push(end)
   const [x,z]=point((a+b)*.5),key=id(x,z)
   let rows=cells.get(key)
   if(!rows)cells.set(key,rows=[])
   rows.push([x,z,13,-627.4657314,(b-a)*100,183,span])
   // Leave entire M10 stop blocks and transverse turn pockets free
   // of vertical separators. The spacing is an approximation.
   if(a<1533||span[2]||span[3])continue
   const last=b-(b===1760||b===3054||b===3469?11:0)
   const count=Math.round((last-a)/9.144)
   for(let j=0;j<count;j++){
     const v=a+(j+.5)*(last-a)/count,p=point(v,-1164.13+.041*sin(v))
     const index=id(p[0],p[1])
     let posts=westPosts.get(index)
     if(!posts)westPosts.set(index,posts=[])
     posts.push(p)
   }
 }
 function replaces(m){
   const [x,z,type,a,l]=m
   if(type<3||type>6)return false
   if(x< -1327&&x> -1590&&z< -5182&&z> -9200&&a> -2350&&a<900){
     const u=(x+83.56285855)*C-(z+3912.32478862)*S
     const v=-(x+83.56285855)*S-(z+3912.32478862)*C
     if(v>1357&&v<1521)return u> -1181&&u< -1160.7
     return u> -1169.13&&u< -1160.7&&v>1533&&v<5352
   }
   if(x<420||x>712||z< -4279||z> -3311)return false
   const dx=sin(a*.0001),dz=-cos(a*.0001)
   for(const q of segments){
      const u=x-q.x,v=z-q.z
      if(abs(u)>125||abs(v)>125||abs(dx*q.dx+dz*q.dz)<.917)continue
      const s=u*q.dx+v*q.dz
      if(s<-.3||s>q.L+.3)continue
      if(abs(u*q.dz-v*q.dx)<(type===3?1:7.44))return true
   }
   return false
 }
 function markings(key,rows){
   const add=cells.get(key)
   if(!add){
     const i=Math.round(key/4096),j=key-i*4096
     if((i<2||i>4||j< -27||j> -21)&&(i< -10||i> -9||j< -58||j> -33))return rows
     return rows.some(replaces)?rows.filter(m=>!replaces(m)):rows
   }
   return rows.filter(m=>!replaces(m)).concat(add)
 }
 return {first,second,connector,segments,replaces,markings,west,parkWest,point,westPosts}
})()
function network(k,create){
 const {eye,eco}=k,range=eco?67:101,radius=range+86
 const lanes=new Set(),riders=new Set()
 let cached=new WeakMap()
 const stats={segments:0,connected:0,crossings:0,simulated:0,riding:0,waiting:0}
 let next=-1,cx=Infinity,cz=Infinity,serial=0,stamp=0
 const district=window.SohoTraffic
 const staged=district?.cycleMarks?.map(m=>Object.assign(strip(m),{slab:true}))
 // Control points are at the painted bars and curb returns. An axis
 // on a point reserves the following straight chord across the whole
 // intersection, including both halves of divided Park Avenue.
 const guides=[]
 function guide(name,type,points,list=guides){
   let last
   for(let j=1;j<points.length;j++){
     const [x,z,cross]=points[j-1],[u,v,stop]=points[j]
     if(cross)continue
     const l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
     const r=strip([x,z,type,Math.round(atan2(dx,-dz)*1e4),l*100])
     Object.assign(r,{x,z,u,v,dx,dz,l,stop,guide:name})
     list.push(r)
     if(last)last.follow=r
     last=r
   }
 }
 const east52=[]
 if(window.East52?.points)guide('E52',4,window.East52.points,east52)
 guide('E26',4,[
   [-295.14,-2542.98],[-168.53,-2550.915]
 ])
 guide('Fifth',4,[
   [-298.52,-2456.97],[-294.84,-2403.46,'Z'],[-293.08,-2378.05],
   [-292.04,-2352.51],[-289.33,-2321.66]
 ])
 guide('Worth',5,[
   [-306,-2410.7],[-312,-2410.7],[-320,-2411.1],
   [-326,-2413.25],[-330.26,-2416.38],[-333.24,-2421.83],
   [-338.94,-2433.617],[-345.009,-2446.07],[-349.18,-2456.88]
 ])
 guide('E43',5,[
   [-169.56,-3915.42],[-224.2,-3911.91,'X'],[-252.96,-3909.78],
   [-317,-3905.53],[-379.55,-3901.38,'X'],[-408.01,-3899.17],
   [-478.27,-3894.75],[-548.53,-3890.32],[-618.78,-3885.89],
   [-689.03,-3881.46]
 ])
 guide('First',4,east.first)
 guide('Second',4,east.second)
 const broadway=[]
 for(const [name,type,points] of window.BroadwayCycles?.riders||[])guide(name,type,points,broadway)
 const parkWest=[]
 guide('CPW',4,east.west,parkWest)
 guide('E39',4,[
   ...east.connector,[370,-3618.95],[331.22,-3616.56],
   [263.98,-3613.34,'X'],[228.98,-3610.81],[168.4,-3606.29],
   [138,-3604.02],[134.1,-3604.59],[130.6,-3605.44],
   [127.3,-3605.73],[110,-3604.58,'X'],[79.98,-3600.62],
   [20,-3597.06],[-40.12,-3593.63,'X'],[-86.91,-3590.88],
   [-129.53,-3588.14],[-169.86,-3585.7],[-184.11,-3584.84],
   [-206.46,-3582.8,'X'],[-231.3,-3580.61],[-293.48,-3576.57],
   [-355.66,-3572.52,'X'],[-390.33,-3570.126],[-457.27,-3565.8],
   [-527.12,-3561.45],[-586.22,-3557.78],[-666.81,-3552.77,'X'],
   [-699.74,-3551.4],[-760.06,-3547.48],[-820.38,-3543.55,'X'],
   [-853.76,-3541.04],[-898.45,-3537.87],[-942.61,-3535.02,'X'],
   [-974.81,-3532.94],[-1034.69,-3529.2],[-1094.58,-3525.46],
   [-1154.46,-3521.72]
 ])
 function guided(x,z){
   return (x> -1163&&x<435&&z> -3931&&z< -3502)||
          (x> -364&&x< -154&&z> -2575&&z< -2339)
 }
 function archived(m){
   if(east.replaces(m)||window.BroadwayCycles?.replaces(m)||window.East52?.replaces(m))return false
   const [x,z]=m
   if(window.ParkDrive&&x> -1640&&x< -560&&z> -9318&&z< -5160){
     const v=window.ParkDrive.local(x,z)
     if(v&&abs(v[1])<8){
       const p=window.ParkDrive.frame(v[0])
       if(abs(sin(m[3]*.0001)*p.dx-cos(m[3]*.0001)*p.dz)>.81)return false
     }
   }
   if(!guided(x,z))return true
   const dx=sin(m[3]*.0001),dz=-cos(m[3]*.0001)
   // Keep perpendicular and adjacent roads, including both avenues.
   for(const r of guides){
     if(abs(x-r.x)>138||abs(z-r.z)>138||abs(dx*r.dx+dz*r.dz)<.913)continue
     const u=x-r.x,v=z-r.z,s=u*r.dx+v*r.dz
     if(s>=-3&&s<=r.l+4&&abs(u*r.dz-v*r.dx)<2.81)return false
   }
   return true
 }
 const asphalt=(x,z)=>(district?.surface(x,z)??k.world.measure(x,z))===ground
 const roadHeight=(x,z)=>((z< -18100?window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z):undefined)??k.height(x,z))
 // Recheck clearances when new fixture tiles arrive across a seam.
 const fences=new Map(),obstacles=new Map()
 const sizes={subway:1.984,shelter:1.69,stand:1.48,lift:1.55,bench:.9,hydrant:.262,bin:.368,rack:.721,link:.418}
 const key=(i,j)=>i*4096+j
 function refreshObjects(){
   let dirty=false
   for(const c of k.world.live.values()){
     if(!c.detail||c.dist>radius+63)continue
     let o=fences.get(c)
     const d=c.data.d
     // A first-stage water or pier tile can have terrain but no street
     // inventory. Skip until detail arrives, retiring old obstacles below.
     if(!d)continue
     if(!o||o.f!==d.f||o.t!==d.t){
      o={f:d.f,t:d.t};fences.set(c,o);dirty=true
     }
     o.stamp=stamp
   }
   for(const [c,o] of fences)if(o.stamp!==stamp){fences.delete(c);dirty=true}
   if(!dirty)return false
   obstacles.clear()
   function add(x,z,r){
    const k=key(floor(x/12),floor(z/12))
    let rows=obstacles.get(k)
    if(!rows)obstacles.set(k,rows=[])
    rows.push(x,z,r+.392)
   }
   for(const c of fences.values()){
    for(const a of c.f||[])add(a[0],a[1],sizes[a[2]]||.158)
    for(const a of c.t||[])add(a[0],a[1],.234)
   }
   return true
 }
 function openStrip(x,z,dx,dz,len){
   // Test a capsule against actual post offsets. Include both wheels.
   const u=x+dx*len,v=z+dz*len
   for(let i=floor((min(x,u)-3)/12);i<=floor((max(x,u)+3)/12);i++)
    for(let j=floor((min(z,v)-3)/12);j<=floor((max(z,v)+3)/12);j++){
     const set=obstacles.get(key(i,j))
     if(!set)continue
     for(let n=0;n<set.length;n+=3){
      const a=set[n]-x,b=set[n+1]-z,s=clamp(dx*a+dz*b,-.56,len+.56)
      if((a-dx*s)**2+(b-dz*s)**2<set[n+2]**2)return false
     }
    }
   return true
 }
 function strip([x,z,type,a,L]){
   const dx=sin(a*.0001),dz=-cos(a*.0001),l=L*.01
   const seed=hash(Math.imul(Math.round(x*100),41411)^Math.round(z*100)^a)
   return {x:x-.5*l*dx,z:z-.5*l*dz,u:x+.5*l*dx,v:z+.5*l*dz,dx,dz,l,seed,type,
     next:null,from:null,gap:0,check:null,at:0,busy:0}
 }
 // Exclude rows with a parallel vehicle lane too close to a handlebar.
 // Parking is checked on each new strip and at every stitched gap.
 function safe(r,traffic){
   if(!openStrip(r.x,r.z,r.dx,r.dz,r.l))return false
   if(k.docks)for(let t=0;t<r.l;t+=1.28)if(k.docks.blocked(r.x+r.dx*t,r.z+r.dz*t,.553))return false
   for(const q of traffic.parked){
     if(!q.valid)continue
     let a=q.x-r.x,b=q.z-r.z
     if(abs(a*r.dz-b*r.dx)>q.width*.5+.61)continue
     const s=a*r.dx+b*r.dz
     if(s> -q.len*.5-.5&&s<r.l+q.len*.5+.5)return false
   }
   for(const lane of traffic.roads.values()){
     // This surveyed service slip is now the Worth Square shared path.
     if(lane.id===9047&&r.guide==='Worth'&&!lane.target&&!lane.from.length)continue
     for(const p of lane.legs){
       if(abs(p.dx*r.dx+p.dz*r.dz)<.978)continue
       let a=p.x-r.x,b=p.z-r.z
       const t=a*r.dx+b*r.dz,u=t+(p.dx*r.dx+p.dz*r.dz)*p.length
       if(max(t,u)<.18||min(t,u)>r.l-.18)continue
       const A=a*r.dz-b*r.dx,B=(a+p.dx*p.length)*r.dz-(b+p.dz*p.length)*r.dx
       const d=s=>A+(B-A)*clamp((s-t)/(u-t),0,1)
       const left=d(.18),right=d(r.l-.18)
       if(left*right<=0||min(abs(left),abs(right))<1.78)return false
     }
   }
   return true
 }
 function validGap(r,n,d){
   if(d<.18)return true
   const dx=(n.x-r.u)/d,dz=(n.z-r.v)/d
   if(!openStrip(r.u,r.v,dx,dz,d))return false
   const steps=Math.ceil(d/.94)
   for(let i=0;i<=steps;i++){
     const x=r.u+dx*d*i/steps,z=r.v+dz*d*i/steps
     if(k.docks?.blocked(x,z,.55)||!asphalt(x,z)||!asphalt(x+.31*dz,z-.31*dx)||!asphalt(x-.31*dz,z+.31*dx))return false
   }
   for(const q of k.world.motion.v.parked){
     if(!q.valid)continue
     const a=q.x-r.u,b=q.z-r.v,s=a*dx+b*dz
     if(s> -q.len*.5&&s<d+q.len*.5&&abs(a*dz-b*dx)<q.width*.5+.62)return false
   }
   return true
 }
 function link(r){
   if(r.guide){
     const n=r.follow
     if(!n||!lanes.has(n))return
     const d=hypot(n.x-r.u,n.z-r.v)
     if(d>.18&&!validGap(r,n,d))return
     r.next=n;n.from=r;r.gap=d;r.axis=r.stop||null
     r.gx=d>.05?(n.x-r.u)/d:r.dx;r.gz=d>.05?(n.z-r.v)/d:r.dz
     return
   }
   let best=null,cost=Infinity,dist=0
   for(const n of lanes.values()){
     if(n.guide||n.slab!==r.slab||n===r||r.dx*n.dx+r.dz*n.dz<.974)continue
     const a=n.x-r.u,b=n.z-r.v
     if(abs(a)>43||abs(b)>43)continue
     const along=a*r.dx+b*r.dz,side=abs(a*r.dz-b*r.dx),d=hypot(a,b)
     if(along<-.021||d>43||side>min(3.16,.052+d*.136)||abs(a*n.dz-b*n.dx)>.052+d*.146)continue
     const score=d+side*4
     if(score<cost){best=n;cost=score;dist=d}
   }
   if(!best||best.from&&best.from.gap<=dist)return
   if(!r.check||r.check.n!==best){
     r.check={n:best,ok:validGap(r,best,dist)}
   }
   if(!r.check.ok)return
   if(best.from){best.from.next=null;best.from.gap=0}
   r.next=best;best.from=r;r.gap=dist
   r.gx=dist>.05?(best.x-r.u)/dist:r.dx;r.gz=dist>.05?(best.z-r.v)/dist:r.dz
   // Gaps between the stop lines are usually 20–35 m. Treat an
   // ambiguous gap conservatively, including unsignalized intersections.
   r.axis=dist>=10?(abs(r.dx)>abs(r.dz)?'X':'Z'):null
 }
 function place(q){
   const {r,s}=q,f=r.from,n=r.next
   let dx=r.dx,dz=r.dz
   const look=1.06,j=s-r.l
   // Blend heading on both sides of each joint. Tiny quantization gaps
   // between neighboring paint rectangles must never reverse the bicycle.
   if(j>0&&n){
     q.x=r.u+r.gx*j;q.z=r.v+r.gz*j
     const a=.5*max(0,1-j/look),b=.5*max(0,1-(r.gap-j)/look)
     dx=r.gx*(1-a-b)+r.dx*a+n.dx*b
     dz=r.gz*(1-a-b)+r.dz*a+n.dz*b
   }else{
     q.x=r.x+dx*s;q.z=r.z+dz*s
     let a=s<look&&f ? .5*(1-s/look):0,b=j>-look&&n ? .5*(1+j/look):0
     if(a){dx+=((f.gap>.1?f.gx:f.dx)-r.dx)*a;dz+=((f.gap>.1?f.gz:f.dz)-r.dz)*a}
     if(b){dx+=((r.gap>.1?r.gx:n.dx)-r.dx)*b;dz+=((r.gap>.1?r.gz:n.dz)-r.dz)*b}
   }
   const d=hypot(dx,dz)
   q.dir=atan2(dx,dz);q.dx=dx/d;q.dz=dz/d
 }
 function free(q,other,pad=0){
   const a=q.x-other.x,b=q.z-other.z
   return abs(a*other.dx+b*other.dz)>other.len*.5+.93+pad||
     abs(a*other.dz-b*other.dx)>other.width*.5+.45+pad
 }
 function walled(x,z){return k.world.marks?.free?.(x,z)===false}
 function inVehicle(q,car){
   const x=car.x-q.x,z=car.z-q.z
   return abs(x*car.fx+z*car.fz)<car.halfLength+1.72&&abs(z*car.fx-x*car.fz)<car.halfWidth+1.13&&
     abs(car.y-roadHeight(q.x,q.z))<2.55
 }
 function launch(r,s,t,initial){
   const seed=hash(r.seed+serial++),mode=seed%5
   const type=mode===1||mode===3?0:mode===0?7:6
   const o=create(seed,type)
   const v=mode===3||mode===4?5.24+(seed%101)*.009:3.54+((seed>>>8)%117)*.0097
   o.look|=256
   o.scale=clamp(o.scale,.953,1.039)
   const q=Object.assign(o,{r,s,v,speed:v,mode,bike:true,pilot:!!(r.guide||r.slab),fadeFar:range,platform:ground,age:initial?2:0,
     phase:o.delay,spin:0,brake:0,wait:0,stopped:0,tilt:0,foot:0,len:1.753,steer:0,grade:0,checkAt:0})
   place(q)
   const d=(q.x-eye.x)**2+(q.z-eye.z)**2
   if(d<(initial?5:r.guide?17:25)**2||!asphalt(q.x,q.z)||k.crossings?.occupied(q)||walled(q.x,q.z))return
   const car=k.playerCar||k.parkedCar
   if(car?.active&&(inVehicle(q,car)||car.guardDoor&&inVehicle(q,car.guardDoor)))return
   for(const other of riders)if((other.x-q.x)**2+(other.z-q.z)**2<91)return
   for(const other of k.world.motion.v.drivers)if(!other.elevated&&!free(q,other,.37))return
   riders.add(q)
 }
 function refresh(t){
   cx=eye.x;cz=eye.z;next=t+.61;stamp++
   const w=k.world,traffic=w.motion.v
   const retest=refreshObjects()
   let changed=retest
   function accept(rows){
     for(const r of rows){
       const d=(r.x+.5*r.dx*r.l-cx)**2+(r.z+.5*r.dz*r.l-cz)**2
       if(d>radius**2)continue
       if(!lanes.has(r)||retest){
         r.check=null
         if(!safe(r,traffic))continue
         lanes.add(r);changed=true
       }
       r.stamp=stamp
     }
   }
   // The authored district replaces an entire row of survey tiles.
   // Keep its five cycle channels available across those seam lines.
   if(staged&&cx> -386&&cx<386&&cz> -549&&cz<356)accept(staged)
   if(cx> -1460&&cx<902&&cz> -4493&&cz< -2033)accept(guides)
   if(cx> -2040&&cx<374&&cz> -4861&&cz< -4311)accept(east52)
   if(cx> -435&&cx<110&&cz> -2478&&cz< -1660)accept(broadway)
   if(cx> -1792&&cx< -1120&&cz> -9420&&cz< -5150)accept(parkWest)
   for(const c of w.live.values()){
     if(!c.detail||c.dist>radius||!c.used.has('m'))continue
     const marks=c.data.d?.m
     if(!marks?.length)continue
     let rows=cached.get(marks)
     if(!rows){
       rows=[]
       for(const m of marks)if((m[2]===4||m[2]===5)&&m[4]>196&&archived(m))rows.push(strip(m))
       cached.set(marks,rows)
     }
     accept(rows)
   }
   for(const r of lanes.keys())if(r.stamp!==stamp){r.check=r.next=r.from=null;r.busy=0;lanes.delete(r);changed=true}
   if(changed){
     for(const r of lanes.keys()){r.next=r.from=r.axis=null;r.gap=0}
     for(const r of lanes.keys())link(r)
     stats.segments=lanes.size;stats.connected=stats.crossings=0
     for(const q of riders)if(!q.park&&(!lanes.has(q.r)||!q.r.next&&q.s>q.r.l))riders.delete(q)
     for(const r of lanes.keys()){
       if(r.next)stats.connected++
       if(r.axis)stats.crossings++
       let d=r.l,n=r.next
       for(let j=0;n&&j<24&&d<110;j++){d+=n.l;n=n.next}
       r.ahead=d
       if(r.busy||d<40||r.l<14)continue
       r.busy=1
       if((r.seed%103)<r.l*(eco?.74:1.37))launch(r,4+((r.seed>>>12)%573)/573*(r.l-10),t,true)
       r.at=t+3+r.seed%9
     }
   }
 }
 const phaseAt=t=>k.signalPhase?.(t)||((t%88)<38?'X':(t%88)<42?'x':(t%88)<44?'-':(t%88)<82?'Z':(t%88)<86?'z':'-')
 function step(t,dt){
   const phase=phaseAt(t)
   const drivers=k.world.motion.v.drivers
   for(const r of lanes.keys()){
     if(r.from||r.ahead<54||r.at>t)continue
     let a=r
     if(!r.guide)for(let j=0;j<8&&a&&a.l<15;j++)a=a.next
     if(a)launch(a,1.5,t,false)
     r.at=t+(eco?18:11)+(r.seed+serial)%6
   }
   for(const q of riders){
     if(q.park)continue
     const {r,dx,dz}=q
     let limit=20,why=''
     function yieldAt(s,what){if(s<limit){limit=max(0,s);why=what}}
     let n=r,stop=r.l-q.s
     for(let j=0;n&&stop<17&&j<7;j++){
       if(n.axis&&stop>1.29){
         // A rider already slowing toward a red light should never
         // re-accelerate just because the approach distance shrank
         // below the braking estimate. Give the back wheel time to
         // clear the far walk, also when a generic strip crosses one
         // of the surveyed crosstown lanes.
         const run=(stop+(q.v-q.speed)**2/3.86)/q.v
         const extra=max(0,(n.gap+2.41)/q.v-5.4)
         const hold=phase!==n.axis||phaseAt(t+run+extra)!==n.axis
         if(hold){yieldAt(stop-1.31,'signal');break}
       }
       const len=n.gap;n=n.next
       if(n)stop+=len+n.l
     }
     if(k.crossings)yieldAt(k.crossings.limit(q),'pedestrian')
     // Re-evaluate the slope independently of visual culling.
     if(t>=q.checkAt||t<q.checkAt-.32){
       q.grade=(roadHeight(q.x+dx,q.z+dz)-roadHeight(q.x-dx,q.z-dz))*.5
       q.checkAt=t+.273
       if(walled(q.x,q.z)||walled(q.x+1.48*dx,q.z+1.48*dz)){
         riders.delete(q);continue
       }
     }
     for(const other of riders){
       if(other===q)continue
       const a=other.x-q.x,b=other.z-q.z,d=dx*a+dz*b
       if(d>0&&d<12&&abs(a*dz-b*dx)<1.14&&other.dx*dx+other.dz*dz>.75)
         yieldAt(d-2.15+other.speed*other.speed/6.1,'rider')
     }
     for(const car of drivers){
       if(car.elevated)continue
       const a=car.x-q.x,b=car.z-q.z
       if(abs(a)>22||abs(b)>22)continue
       const d=a*dx+b*dz,off=a*dz-b*dx,along=car.dx*dx+car.dz*dz
       if(abs(along)>.84){
         if(d>0&&abs(off)<car.width*.5+.46)yieldAt(d-.5*car.len-1.48+(along>0?car.speed**2/6:0),'traffic')
       }else if(d>0&&d<15){
         const w=car.dx*dz-car.dz*dx
         const predicted=off+w*car.speed*d/max(1.66,q.speed)
         if(abs(off)<.5*car.len+.43||abs(predicted)<.5*car.len+1.31)
           yieldAt(d-.5*car.width-1.61,'crossing')
       }
     }
     if(k.playerCar?.active||k.parkedCar?.active){
       const d=k.world.motion.v.playerDistance(q)
       if(d!==Infinity)yieldAt(d-.77,'vehicle')
     }
     if(!k.playerCar?.active&&!k.flying){
       const a=eye.x-q.x,b=eye.z-q.z,d=a*dx+b*dz
       if(d>0&&d<16&&abs(a*dz-b*dx)<1.14&&abs(eye.y-k.height(q.x,q.z))<3.1)yieldAt(d-1.56,'visitor')
     }
     const speed=min(r.guide==='Worth'?4.58:9.5,q.v*clamp(1-q.grade*(q.mode===1||q.mode>=3?1.36:3.68),.54,1.224),sqrt(5.61*limit))
     q.speed=min(limit/dt,clamp(speed,max(0,q.speed-4.6*dt),q.speed+1.93*dt))
     q.wait=why;q.age+=dt
     q.foot=clamp(q.foot+dt*(q.speed<.33?2.86:-3.94),0,1)
     const move=q.speed*dt
     q.s+=move
     const run=move*sqrt(1+q.grade*q.grade)
     // Freewheel on a descent. Use a lower gear when climbing.
     if(q.grade>-.029||q.speed<3.32)
       q.phase=(q.phase+run*(q.mode>=3?1.27:1.583)*clamp(1+q.grade*2.15,.92,1.32))%TAU
     q.spin=(q.spin+run/.337)%TAU
     while(q.s>=q.r.l+q.r.gap){
       q.s-=q.r.l+q.r.gap
       if(!q.r.next){riders.delete(q);break}
       q.r=q.r.next
     }
     if(!riders.has(q))continue
     place(q)
     const turn=dz*q.dx-dx*q.dz
     if(move>.002)q.steer+=(clamp(turn*1.066/move,-.23,.23)-q.steer)*min(1,dt*11)
     q.tilt+=(clamp(-turn*q.speed*.054/dt,-.127,.127)-q.tilt)*min(1,dt*5)
   }
 }
 // The protected esplanade follows the surveyed FDR alignment. Sample
 // distance along each lane so the wheel speed stays constant through
 // the bend between the bridges. Use the same people and bikes as on
 // street routes. Both streams take slots from the same visible limit.
 let paths=null,west=null,westSource
 function esplanade(a,b,spot,hudson){
   const n=Math.ceil((b-a)/(hudson?.94:3.2))
   return [-1,1].map(side=>{
     const points=[]
     let length=0,last
     for(let j=0;j<=n;j++){
       const u=a+(b-a)*j/n
       const [x,z]=spot(u,side)
       if(last)length+=hypot(x-last.x,z-last.z)
       const pt={x,z,start:length}
       if(last){
         last.l=length-last.start
         last.dx=(x-last.x)/last.l
         last.dz=(z-last.z)/last.l
         const prev=points[j-2]||last
         last.ax=.5*(prev.dx+last.dx)
         last.az=.5*(prev.dz+last.dz)
       }
       last=pt;points.push(pt)
     }
     last.ax=points[n-1].dx;last.az=points[n-1].dz
     const actors=[],count=hudson?max(2,Math.round(length/(eco?71:47))):eco?24:36
     for(let i=0;i<count;i++){
       const seed=hash((side>0?1537803:2896121)+i*727+(hudson?6783827:0))
       actors.push({seed,offset:length*(i+.17+.66*(seed%1021)/1021)/count})
     }
     return {points,side,actors,length,v:hudson?(side>0?4.673:4.383):(side>0?4.471:4.135)}
   })
 }
 function promenade(t){
   const river=window.SeaportDrive
   if(!river||eye.x<503||eye.x>2278||eye.z<104||eye.z>2306)return
   const [u,v]=river.local(eye.x,eye.z)
   if(u< -587-range||u>1439+range||abs(v-river.axis(u).z)>range*1.41+5)return
   paths??=esplanade(-587,1439,(s,side)=>{
    const p=river.axis(s)
    return river.spot(s,p.z+(2.282+side*.746)*p.f)
   })
   riverRiders(t,paths)
 }
 // A vehicle crossing the Hudson lanes waits for a gap before its
 // bumper leaves the access road. The same arc lengths and phase offsets
 // drive the forecast and the visible wheels, even behind the camera.
 function hudsonClear(s,from,until,onlyPlayer=false){
   const g=window.HudsonGreenway
   if(!g||s<g.min||s>g.max)return true
   initWest(g)
   const player=k.bikeRide?.bike
   if(player){
     const [u,v]=g.local(player.x,player.z)
     if(abs(v)<3.72&&abs(u-s)<max(58,(until-from)*9.5)){
       const [U]=g.local(player.x+sin(player.yaw),player.z-cos(player.yaw))
       const to=u+(U-u)*player.speed*(until-from)
       if(min(u,to)<s+3.18&&max(u,to)>s-3.18)return false
     }
   }
   if(onlyPlayer)return true
   for(const lane of west){
     if(lane.queue&&lane.now==null)advanceFlow(lane,from)
     const {points,actors,side,length,v}=lane
    const t=(s-g.min)/(g.max-g.min)*(points.length-1),i=min(points.length-2,floor(t))
    const gate=points[i].start+points[i].l*(t-i),windowLength=(until-from)*v+5.41
    for(const a of actors){
       const delta=lane.queue?(side>0?gate:length-gate)-a.u-(from-lane.now)*a.speed+2.705:
         side*(gate-a.offset)-from*v+2.705
     if(delta-length*floor(delta/length)<windowLength)return false
    }
   }
   return true
 }
 // The Battery Park route crosses several live roadways. Keep the
 // whole queue in metres of travel, including riders just off camera.
 // A northbound run increases its distance from the southern end.
 function prepareFlow(lane,g){
   const {points,length,side}=lane
   lane.gates=[]
   for(const [n,[a,b]] of g.grades.entries()){
     const u=g.stops?.[n]?.[side>0?0:1]??(side>0?a-2.768:b+2.768)
     if(u<g.min||u>g.max)continue
     const f=(u-g.min)/(g.max-g.min)*(points.length-1),i=min(points.length-2,floor(f))
     const s=points[i].start+points[i].l*(f-i)
     lane.gates.push(side>0?s:length-s)
   }
   if(side<0)lane.gates.reverse()
   lane.queue=side>0?lane.actors:[...lane.actors].reverse()
 }
 function advanceFlow(lane,t,g,customer){
   const {gates,length,queue,side,v:pace}=lane
   if(!queue)return
   // Re-establish the queue on a fresh visit. One cycle is sufficient
   // to clear any rider initially placed in a red-light intersection.
   const reset=lane.now==null||t<lane.now-.11||t-lane.now>8
   if(reset){
     lane.now=t-96
     for(const a of queue){
       a.trip=pace*lane.now
       const u=(side>0?a.offset:length-a.offset)+a.trip
       a.u=u-length*floor(u/length)
       a.speed=pace;a.foot=0;a.clearing=-1
     }
   }
   const duration=t-lane.now
   if(duration<.00001)return
   // A courier can pull up several metres either side of the pin. Only
   // hold the queue if the customer will actually walk through its lane.
   let stop=Infinity
   if(customer){
     const [u,v]=g.local(customer.home.x,customer.home.z)
     const [end,offset]=g.local(customer.deliveryTarget.x,customer.deliveryTarget.z)
     const line=-1.081*side
     if(min(v,offset)<line+.86&&max(v,offset)>line-.86){
       const at=side>0?min(u,end):max(u,end),points=lane.points
       const f=clamp((at-g.min)/(g.max-g.min),0,1)*(points.length-1)
       const i=min(points.length-2,floor(f)),s=points[i].start+points[i].l*(f-i)
       stop=(side>0?s:length-s)-1.94
     }
   }
   const steps=Math.ceil(duration/(reset?.23:.145)),h=duration/steps,n=queue.length
   for(const a of queue)a.prev=a.trip
   for(let k=0;k<steps;k++){
     const time=lane.now+k*h,phase=time-88*floor(time/88)
     // Some bars include two zebra extensions as well as the
     // roadway. Leave enough time for a rider to clear all three.
     const red=phase<44||phase>=74
     for(let i=0;i<n;i++){
       const a=queue[i],b=queue[(i+1)%n]
       const space=b.u-a.u+(b.u<a.u?length:0),gap=max(0,space-2.54)
       let room=gap
       const desired=pace*(.824+.176*smooth(4,36,space))
       let speed=min(desired,sqrt(max(0,b.speed*b.speed+4.75*(gap-.81*b.speed))))
       if(a.u<=stop&&stop-a.u<16){
         room=min(room,stop-a.u)
         speed=min(speed,sqrt(5.24*room))
       }
       if(!red)a.clearing=-1
       else for(let j=0;j<gates.length;j++){
         let s=gates[j]-a.u
         if(s<-.005)continue
         if(s<14){
           // Once the wheel is beyond braking distance the rider
           // clears the road, even if the indication just changed.
           if(phase>=74&&phase<74+h&&s+.145<a.speed*a.speed/5.85)a.clearing=j
           if(a.clearing!==j){
             room=min(room,max(0,s))
             speed=min(speed,sqrt(max(0,5.24*s)))
           }
         }
         break
       }
       a.next=min(room/h,clamp(speed,max(0,a.speed-3.46*h),a.speed+1.67*h))
     }
     for(const a of queue){
       const d=a.next*h
       a.trip+=d;a.u+=d
       if(a.u>=length)a.u-=length
       a.speed=a.next
       a.foot=clamp(a.foot+h*(a.speed<.31?2.7:-3.93),0,1)
     }
   }
   for(const a of queue)a.actual=reset?a.speed:(a.trip-a.prev)/duration
   lane.now=t
 }
 function initWest(g){
   if(westSource===g)return
   west=esplanade(g.min,g.max,(s,side)=>g.spot(s,side),true)
   if(g.grades?.length)for(const lane of west)prepareFlow(lane,g)
   westSource=g
 }
 function hudson(t){
   const g=window.HudsonGreenway
   if(!g||eye.x>520||!(g.max>g.min+18))return
   const [u,v]=g.local(eye.x,eye.z)
   if(u<g.min-range-8||u>g.max+range+8||abs(v)>range+12)return
   initWest(g)
   riverRiders(t,west,g)
 }
 // Both deck directions follow the same surface as the player. Keep
 // these riders separate from bike lanes at the same street coordinates.
 const viaducts=new WeakMap()
 function bridgeRiders(t,g){
   if(!g||!(g.max>g.min+40))return
   const [u,v]=g.local(eye.x,eye.z)
   if(u<g.min-range-3||u>g.max+range+3||abs(v)>range+5)return
   if(!viaducts.has(g))viaducts.set(g,esplanade(g.min,g.max,g.spot,true))
   riverRiders(t,viaducts.get(g),g,true)
 }
 function enteringPath(customer,q){
   if(customer.waitBike||customer.home===customer.deliveryTarget)return
   const a=customer.home,b=customer.deliveryTarget
   const ax=a.x-q.x,az=a.z-q.z,bx=b.x-q.x,bz=b.z-q.z
   const first=ax*q.dx+az*q.dz,last=bx*q.dx+bz*q.dz
   if(max(first,last)<-1.52||min(first,last)>1.56)return
   const left=az*q.dx-ax*q.dz,right=bz*q.dx-bx*q.dz
   if(min(left,right)<.79&&max(left,right)>-.79)customer.waitBike=true
 }
 function riverRiders(t,lanes,g,bridge=false){
   const hired=g&&k.bikeRide?.bike
   const player=hired&&(!bridge||hired.bridge===g)&&g.local(hired.x,hired.z)
   const customer=!bridge&&player&&k.farePassenger?.deliveryTarget?k.farePassenger:null
   for(const lane of lanes){
     const {points,side,v:pace,length}=lane
     if(lane.queue)advanceFlow(lane,t,g,customer)
     for(const token of lane.actors){
       const travel=lane.queue?token.trip:pace*t,s=token.offset+side*travel,d=s-length*floor(s/length)
       const reach=min(d,length-d)
       if(reach<.025)continue
       let i=0,j=points.length-1
       while(j>i+1){const mid=(i+j)>>1;if(points[mid].start<=d)i=mid;else j=mid}
       const p=points[i],to=points[i+1],along=d-p.start
       let x=p.x+p.dx*along,z=p.z+p.dz*along
       // Restore the arc between close tangents at the tight turn
       // into the Battery. Linear interpolation cuts inside the line.
       if(g){
         const sag=.5*along*(1-along/p.l)
         x+=(p.ax-to.ax)*sag;z+=(p.az-to.az)*sag
       }
       // Anticipate an overtake in either direction. Use arc position
       // for timing, and shift the faster/slower rider toward the dashed
       // line through a smooth passing arc. Taking the wheel off its
       // normal line never changes the driveway-crossing forecast.
       let pass=0
       if(player){
         const [at,lateral]=player
         const alongS=g.min+(i+along/p.l)*(g.max-g.min)/(points.length-1)
         const diff=alongS-at,near=abs(diff)
         if(bridge&&near<13){
           // The protected track is 2.42 m across. Give the opposing
           // bicycle room near its outer rail when somebody passes
           // beside the centre stripe. Keep each tire on the deck.
           const outside=side*lateral<.318
           const change=outside?.267:-min(.855,max(.731,1.285-abs(lateral)))
           const a=clamp((13-near)/10.56,0,1)
           const delta=change*a*a*(3-2*a)
           pass=Math.sign(diff)*change*6*a*(1-a)/10.56
           ;[x,z]=g.spot(alongS,side*(1+delta/.61))
         }else if(!bridge&&near<12&&abs(lateral+1.081*side)<1.04){
           if(!token.give)token.give=side*lateral<-.883?1:-1
           const a=clamp((12-near)/9.44,0,1)
           const bias=token.give===1?.976:-.793
           const left=bias*a*a*(3-2*a)
           pass=-Math.sign(diff)*bias*6*a*(1-a)/9.44
           ;[x,z]=g.spot(alongS,side*(1-left/1.081))
         }else token.give=0
       }else token.give=0
       const distance=(x-eye.x)**2+(z-eye.z)**2
       if(distance>=range*range)continue
       const base=k.height(x,z)
       const platform=g?g.height(x,z)-(bridge?base:0):.066,height=base+platform
       if(abs(eye.y-height)>range)continue
       let q=token.q
       if(!q){
         const seed=token.seed,mode=seed%5
         const o=create(seed,mode===1||mode===3?0:mode===0?7:6)
         o.look|=256;o.scale=clamp(o.scale,.953,1.039)
         q=token.q=Object.assign(o,{bike:true,greenway:true,river:g,bridge,mode,fadeFar:range,platform,
             len:1.753,foot:0,brake:0,age:2,wait:0,speed:pace,v:pace})
       }
       const f=along/p.l,a=p.ax+(to.ax-p.ax)*f,b=p.az+(to.az-p.az)*f
       const dx=a+pass*b*side,dz=b-pass*a*side
       const norm=side/hypot(dx,dz)
       q.dx=dx*norm;q.dz=dz*norm;q.dir=atan2(q.dx,q.dz)
       const bend=(p.az*to.ax-p.ax*to.az)*side/p.l
       q.steer=clamp(1.065*bend,-.218,.218)
       if(lane.queue){
         q.speed=token.speed;q.v=token.actual;q.foot=token.foot
         q.wait=q.speed<.22?1:0
       }
       q.tilt=clamp(-bend*q.speed*q.speed/9.81,-.114,.114)
       q.x=x;q.z=z;q.distance=distance;q.platform=platform
       if(customer)enteringPath(customer,q)
       q.phase=(q.delay+travel*(q.mode>=3?1.27:1.544))%TAU
       q.spin=(travel/.337)%TAU
       q.visibility=smooth(0,10,reach)
       const x1=x+q.dx*.53,z1=z+q.dz*.53,x0=x-q.dx*.53,z0=z-q.dz*.53
       const rise=g?g.height(x1,z1)-g.height(x0,z0):0
       q.grade=(bridge?rise:k.height(x1,z1)-k.height(x0,z0)+rise)/1.06
       if(bridge)stats.brooklyn++
       else if(g)stats.hudson++
       stats.greenway++;stats.simulated++
       if(q.speed<.18)stats.waiting++;else stats.riding++
       select.push(q)
     }
   }
 }
 // On the park loop, the inner margin is reserved for people on foot.
 // Commuters ride in the middle and faster riders use the outside of
 // the road, sharing the southern arc with the carriage circuit.
 let park
 function circuit(g,t){
   const L=g.length,gates=new Map()
   for(const q of window.CityDrivePaint?.arms||[]){
     for(let j=floor((q.s-24)/12);j<=floor((q.s+12)/12);j++){
       if(!gates.has(j))gates.set(j,[])
       gates.get(j).push(q)
     }
   }
   const lanes=[0,1].map(fast=>{
     const size=Math.round(L/(eco?(fast?113:72):(fast?74:44))),list=[]
     const stride=L/size
     for(let i=0;i<size;i++){
       const seed=hash(716392+i*617+fast*872347)
       const mode=fast?2:seed%5<3?0:1
       const speed=fast?5.65+(seed%91)*.024:3.82+(seed%121)*.0107
       const slot=(seed>>>11)%647/647
       const delta=i%11===3?-.425:i%11===2?.446:(slot-.5)*.673
       const u=(i+.5+delta)*stride+t*(fast?6.13:4.61)
       list.push({seed,mode,u:u-L*floor(u/L),speed,cruise:speed,travel:seed%79,slot,foot:0})
     }
     return {list,fast}
   })
   return {g,lanes,gates,at:t}
 }
 // Both Terrace Drive turns cut across the cycling streams before the
 // carriage reaches its outside lane. The approach claims the junction,
 // but a rider already over the hold line must finish crossing first.
 const carriageTurns=[
   {p:3734,hold:3721.14,clear:3734.85,before:31,after:3},
   {p:5996,hold:5994.18,clear:6012.79,before:25,after:23}
 ]
 function carriageClear(t){
   if(!park)return true
   const arm=carriageTurns[t<window.CherryCarriage.route.length*.5?0:1]
   for(const {list} of park.lanes)for(const token of list)
     if(token.u>arm.hold+.001&&token.u<arm.clear)return false
   return true
 }
 function carriageOccupancy(){
   const line=window.CherryCarriage
   const active=line?.current
   for(const arm of carriageTurns){
      arm.busy=false
      if(!active)continue
      const s=line.route.drive(arm.p)
      for(const q of active)if(q.s>s-arm.before&&q.s<s+arm.after){
         arm.busy=true
         break
      }
   }
 }
 function parkFlow(t,dt){
   const g=window.ParkDrive
   if(!g)return
   if(eye.x< -1770||eye.x> -380||eye.z< -9460||eye.z> -5060){
     if(park){for(const q of riders)if(q.park)riders.delete(q);park=null}
     return
   }
   if(!park||park.g!==g||abs(t-park.at)>43){
     if(park)for(const q of riders)if(q.park)riders.delete(q)
     park=circuit(g,t)
   }
   park.at=t
   carriageOccupancy()
   const L=g.length,h=min(.146,max(0,dt))
   const nearby=range+29,limit=nearby*nearby
   const focus=k.bikeRide?.bike||eye,visitor=!k.playerCar?.active&&!k.flying&&g.local(focus.x,focus.z)
   const customer=visitor&&k.farePassenger?.deliveryTarget?k.farePassenger:null
   const f={},a={},b={}
   for(const {list,fast}of park.lanes){
     for(let i=0;i<list.length;i++){
       const token=list[i],next=list[(i+1)%list.length]
       const u=token.u,speed=token.speed
       let gap=next.u-u
       if(gap<0)gap+=L
       let room=max(0,gap-2.83),pace=token.cruise
       const outside=fast?1-smooth(3490,3550,u)+smooth(6150,6210,u):0
       let offset=(fast?.489+1.828*outside:-.734)+(token.slot-.5)*.127
       if(u>3699&&u<3722||u>5972&&u<5995){
         const arm=carriageTurns[u<4000?0:1]
         if(arm.busy&&u<=arm.hold+.001)room=min(room,max(0,arm.hold-u))
       }
       const gates=park.gates.get(floor(u/12))
       // The Drives use yield crossings. Slow before every stripe and
       // hold behind the approach line while a pedestrian is committed.
       if(gates)for(const gate of gates){
         let ahead=gate.s-u
         if(ahead< -L*.5)ahead+=L
         if(ahead>21||ahead< -10)continue
         const half=gate.width*.5,d=ahead+offset*(gate.skew||0)
         if(d>=-half-1.7)pace=min(pace,3.65+.26*max(0,d-half-1.25))
         if(gate.active&&d>half+1.32)room=min(room,max(0,d-half-4.12))
       }
       g.frame(u,f)
       let q=token.q
       if((f.x-eye.x)**2+(f.z-eye.z)**2>limit){
         if(q)riders.delete(q)
         // An unseen rider retains its place in the same circular queue.
         // Recover natural headways between visits to either hill.
         const speed=min(pace,room/max(h,.001),sqrt(5.34*room),sqrt(max(0,next.speed**2+3.2*(gap-5.74))))
         token.speed=speed
         token.u=(u+speed*h)%L;token.travel+=speed*h
         continue
       }
       if(!q){
         const {seed,mode}=token,o=create(seed,fast?6:mode?7:0)
         o.look|=256;o.scale=clamp(o.scale,.953,1.039)
         q=token.q=Object.assign(o,{bike:true,park:true,pilot:true,mode,fadeFar:range,platform:ground,age:2,
           len:1.753,v:pace,speed,spin:0,foot:0,brake:0,steer:0,tilt:0,wait:'',r:{park:true}})
       }
       riders.add(q)
       let lead=1e4,visitorOffset=0
       if(visitor){
         lead=visitor[0]-u
         if(lead<-.5*L)lead+=L
         if(lead>.5*L)lead-=L
         visitorOffset=visitor[1]
       }
       let pass=0
       if(abs(lead)<14&&abs(visitorOffset-offset)<1.21&&abs(focus.y==null?0:k.height(f.x,f.z)-focus.y)<3.4){
         const side=visitorOffset>offset?-1:1
         const pinch=1-smooth(28,48,abs(u-4884.12))
         const dodge=clamp(visitorOffset+side*1.01,fast?.325:-1.19,fast?1.045+outside*1.62-.184*pinch:-.592)
         const amount=1-smooth(2.88,12.6,abs(lead))
         pass=amount*(dodge-offset)
         if(abs(dodge-visitorOffset)<.841&&lead>0)room=min(room,max(0,lead-2.51))
       }
       offset+=pass
       if(customer){
         const p=customer.home,e=customer.deliveryTarget
         const px=p.x-f.x,pz=p.z-f.z,ex=e.x-f.x,ez=e.z-f.z
         const first=px*f.dx+pz*f.dz,last=ex*f.dx+ez*f.dz
         const left=pz*f.dx-px*f.dz,right=ez*f.dx-ex*f.dz
         if(min(first,last)<18&&min(first,last)>1.61&&
            min(left,right)<offset+.89&&max(left,right)>offset-.89)
           room=min(room,max(0,min(first,last)-2.14))
       }
       const prior=q.offset??offset
       q.offset=offset;q.u=u
       q.x=f.x-f.dz*offset;q.z=f.z+f.dx*offset
       q.dx=f.dx;q.dz=f.dz;q.speed=speed
       if(k.crossings)room=min(room,k.crossings.limit(q))
       if(k.playerCar?.active||k.parkedCar?.active)room=min(room,max(0,k.world.motion.v.playerDistance(q)-.77))
       const short=min(room,max(0,gap-3.145+next.speed**2*.129))
       const front=heightAt(q,.533),back=heightAt(q,-.533)
       q.grade=(front-back)/1.066
       if(q.grade>0)pace*=max(.47,1-q.grade*(q.mode===1?1.18:3.24))
       const target=min(pace,sqrt(5.34*max(0,short)))
       const v=token.speed=min(clamp(target,max(0,speed-h*4.9),speed+1.89*h),room/max(h,.001))
       const move=v*h
       token.u=(u+move)%L;token.travel+=move
       q.u=token.u;q.speed=v;q.wait=v<.11?'crossing':''
       g.frame(q.u,f)
       g.frame(q.u-.65,a);g.frame(q.u+.65,b)
       const bend=(a.dx*b.dz-a.dz*b.dx)/1.3
       const slip=move>.003?clamp((offset-prior)/move,-.193,.193):0
       const norm=1/sqrt(1+slip*slip)
       q.dx=(f.dx-f.dz*slip)*norm;q.dz=(f.dz+f.dx*slip)*norm
       q.x=f.x-f.dz*offset;q.z=f.z+f.dx*offset;q.dir=atan2(q.dx,q.dz)
       // A cyclist already straddling the approach clears it first.
       // The courier keeps steering and braking authority throughout.
       if(customer)enteringPath(customer,q)
       q.tilt=clamp(bend*v*v/9.81,-.214,.214)
       q.steer=clamp(-1.065*bend,-.19,.19)
       q.spin=(token.travel/.337)%TAU
       q.phase=(q.delay+token.travel*(fast?1.11:1.42))%TAU
       q.foot=clamp(q.foot+h*(v<.28?2.9:-3.87),0,1)
       stats.park++
     }
   }
   function heightAt(q,d){return g.height(k,q.x+d*q.dx,q.z+d*q.dz)}
 }
 const select=[]
 function collect(t,dt,offer){
   stats.greenway=stats.hudson=stats.brooklyn=stats.park=0
   if(k.farePassenger?.deliveryTarget)k.farePassenger.waitBike=false
   if(!k.world?.motion?.v||!Number.isFinite(t))return
   if(k.flying&&eye.y-k.height(eye.x,eye.z)>range){
     if(lanes.size){
       cached=new WeakMap();lanes.clear();riders.clear();obstacles.clear();fences.clear();next=-1
       stats.segments=stats.connected=stats.crossings=stats.riding=stats.waiting=stats.simulated=0
     }
     return
   }
   if(t>=next||t<next-1||(cx-eye.x)**2+(cz-eye.z)**2>81)refresh(t)
   if(dt>0)step(t,dt)
   parkFlow(t,dt)
   select.length=0;stats.waiting=stats.riding=0;stats.simulated=riders.size
   for(const q of riders){
     if(q.speed<.18)stats.waiting++;else stats.riding++
     q.distance=(eye.x-q.x)**2+(eye.z-q.z)**2
     if(q.distance>=range*range)continue
     q.visibility=min(smooth(0,.72,q.age),q.park||q.r.next?1:smooth(0,7,q.r.l-q.s))
     select.push(q)
   }
   promenade(t);hudson(t)
   if(eye.x>215&&eye.x<2270&&eye.z>865&&eye.z<1722)bridgeRiders(t,window.BrooklynApproach?.cycle)
   if(eye.x>721&&eye.x<2540&&eye.z>205&&eye.z<1561)bridgeRiders(t,window.Landmarks?.manhattanBridge?.cycle)
   select.sort((a,b)=>a.distance-b.distance)
   for(let j=0;j<min(eco?5:10,select.length);j++)offer(select[j])
 }
 return {collect,riders,lanes,stats,hudsonClear,carriageClear}
}

// Motion tags: 1/2 wheels, 3 crank, 4/5 level pedals, 6 helmet,
// 7 delivery pack, 8 front basket. The rider and frame are one rig.
function model(T,near,distant=false,pilot=false,moving=false){
 let pivot=false,body=0
 const controlMarks=pilot?[]:null
 const xyz=[],normal=[],tint=[],tags=[],indices=[],tone=new T.Color()
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const rubber=0x19191a,black=0x202025,alloy=0xb6b4aa,dark=0x3e4446,steel=0x777f83,white=0xe3e4df,amber=0xea9e23,red=0xdd3728
 const wheel=near?32:distant?12:18,round=near?7:distant?3:4
 function vertex(p,n,t,animation,hue){
   xyz.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
   tint.push(tone.r*t,tone.g*t,tone.b*t);tags.push((pivot&&animation===0?(pilot?12:moving?17:0):animation)+body,hue)
 }
 function quad(i,j,b,a){indices.push(i,j,b,i,b,a)}
 function line(a,b,r,color=black,anim=0,dye=0,end=r,m=round){
   const A=V(...a),B=V(...b),f=B.clone().sub(A).normalize()
   const p=V(0,1,0);if(abs(f.y)>.8)p.set(0,0,1)
   p.cross(f).normalize();const q=f.clone().cross(p)
   tone.setHex(color)
   const base=xyz.length/3
   for(let j=0;j<m;j++){
     const t=TAU*j/m,n=p.clone().multiplyScalar(cos(t)).addScaledVector(q,sin(t))
     vertex(A.clone().addScaledVector(n,r),n,.91,anim,dye)
     vertex(B.clone().addScaledVector(n,end),n,1,anim,dye)
     const i=base+j*2,w=base+((j+1)%m)*2
     quad(i,w,w+1,i+1)
   }
 }
 function box(x,y,z,w,h,d,color,anim=0,dye=0){
   tone.setHex(color)
   for(let s of [-1,1])for(let j=0;j<3;j++){
     const start=xyz.length/3,n=[0,0,0];n[j]=s
     for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const pos=[0,0,0];pos[j]=s;pos[(j+1)%3]=u*s;pos[(j+2)%3]=v
       vertex(V(x+w*.5*pos[0],y+h*.5*pos[1],z+d*.5*pos[2]),V(...n),1,anim,dye)
     }
     quad(start,start+1,start+2,start+3)
   }
 }
 function ring(x,y,z,R,r,c,tag,n=wheel,m=near?7:4,from=0,to=TAU){
   tone.setHex(c)
   let base=xyz.length/3
   for(let i=0;i<=n;i++){
     const a=from+(to-from)*i/n
     for(let j=0;j<m;j++){
       const b=TAU*j/m,s=cos(b),v=sin(b),k=base+i*m+j,h=base+i*m+(j+1)%m
       vertex(V(x+r*v,y+(R+r*s)*cos(a),z+(R+r*s)*sin(a)),V(v,s*cos(a),s*sin(a)),1,tag,0)
       if(i)quad(k-m,k,h,h-m)
     }
   }
 }
 function oval(x,y,z,w,h,d,col,anim,dye=0,n=near?13:8,l=near?7:4,from=-1.57,to=1.57){
   tone.setHex(col)
   let base=xyz.length/3
   for(let i=0;i<=l;i++){
     const a=from+(to-from)*i/l
     for(let j=0;j<n;j++){
       const b=TAU*j/n,u=cos(a)*sin(b),v=sin(a),q=cos(a)*cos(b),k=base+i*n+j,r=base+i*n+(j+1)%n
       vertex(V(x+u*w,y+v*h,z+q*d),V(u,v,q),.85+.15*v,anim,dye)
       if(i)quad(k-n,r-n,r,k)
     }
   }
 }
 for(const [z,tag] of [[-.533,1],[.533,2]]){
   ring(0,.337,z,.312,distant?.027:.025,rubber,tag,wheel,near?6:distant?3:4)
   if(!distant)ring(0,.337,z,.283,.011,alloy,tag,wheel,4)
   line([-.076,.337,z],[.076,.337,z],tag===1?.063:.031,dark,tag)
   const spokes=near?18:distant?4:9
   for(let j=0;j<spokes;j++){
     const a=j*TAU/spokes,b=[0,.337+.282*cos(a),z+.282*sin(a)]
     line([j%2?.042:-.042,.337,z],b,near?.0021:.0038,steel,tag,0,near?.0016:.0028,3)
     if(near&&j%9===0)box(0,.337+.232*cos(a),z+.232*sin(a),.012,.029,.048,amber,tag)
   }
   for(let s of [-1,1]){
     const x=.055*s
     line([x,.337,z],tag===1?[s*.026,.723,-.209]:[s*.017,.727,.368],.014,white,(moving||pilot)&&tag===2?12:0,1,.021)
     if(tag===1)line([x,.337,z],[x,.3,-.047],.015,white,0,1)
     if(near){
       ring(s*.02,.337,z,.319,.0034,alloy,tag,24,3)
       box(s*.077,.337,z,.018,.027,.029,steel,(moving||pilot)&&tag===2?12:0)
     }
   }
   if(near){
     ring(0,.337,z,.362,.018,dark,moving?(tag===2?17:15):pilot&&tag===2?12:0,16,4,tag===1?-1.61:-1.35,tag===1?1.16:.414)
     ring(-.048,.337,z,.069,.009,steel,tag,12,3)
     for(let j=0;j<4;j++){
       const a=j*PI*.5
       line([-.048,.337,z],[-.048,.337+.061*cos(a),z+.061*sin(a)],.005,alloy,tag,0,.004,3)
     }
   }
 }
 // Step-through aluminium frame, fork, crankset and drivetrain.
 // Tags 14 / 16 for a road bike, 15 / 17 for the utility frame.
 // The latter pair in each case is steered with the front fork.
 const utility=moving?15:0
 line([0,.3,-.049],[0,.701,.38],.043,white,utility,1,.038)
 line([0,.3,-.049],[0,.787,-.229],.031,white,utility,1,.025)
 line([0,.532,-.136],[0,.812,.339],.024,white,utility,1)
 line([0,.691,.391],[0,.914,.312],.033,white,utility,1)
 if(moving){
   // Sloping diamond frame, oversized down tube, stem and wrapped drops.
   line([0,.306,-.049],[0,.734,.37],.03,white,14,1,.023)
   line([0,.306,-.049],[0,.788,-.229],.023,white,14,1,.017)
   line([0,.756,-.216],[0,.86,.332],.015,white,14,1,.021)
   line([0,.708,.386],[0,.921,.309],.025,white,14,1,.022)
   line([0,.919,.311],[0,.988,.3],.018,dark,16)
   line([0,.973,.3],[0,1.009,.386],.021,black,16,0,.017)
   line([-.192,1.009,.386],[.192,1.009,.386],.014,black,16)
   for(const s of [-1,1]){
     const x=s*.215
     const bar=near?[[.174,1.009,.386],[.202,1.008,.399],[.215,1.008,.432],[.215,1.001,.472],[.215,.968,.49],[.216,.929,.489],[.22,.906,.466],[.223,.891,.419],[.228,.881,.356]]:
       [[.181,1.009,.386],[.215,1.003,.452],[.215,.975,.483],[.216,.91,.469],[.228,.881,.356]]
     for(let i=1;i<bar.length;i++){
       const u=bar[i-1],v=bar[i]
       line([u[0]*s,u[1],u[2]],[v[0]*s,v[1],v[2]],.016,0x27272a,16,0,.016,near?6:4)
     }
     line([x,1.003,.463],[x,1.042,.49],.021,dark,16,0,.014)
     if(near){
       line([x,1.04,.495],[x,.978,.518],.008,black,16,0,.005)
       line([x,.978,.518],[x,.93,.507],.005,steel,16)
       line([x,1.044,.49],[x,1.039,.49],.014,dark,16,0,.022)
       line([.228*s,.881,.356],[.228*s,.88,.348],.0161,alloy,16,0,.015)
       line([s*.184,.995,.394],[s*.12,.919,.449],.0025,black,16,0,.0023,4)
       line([s*.12,.919,.449],[s*.019,.837,.35],.0023,black,16,0,.0024,4)
     }
   }
   if(near){
     // Bottle cage and contrasting cap tucked into the seat tube angle.
     line([0,.412,-.025],[0,.598,-.095],.035,0xbec9d0,14,0,.034,9)
     line([0,.598,-.095],[0,.62,-.103],.034,black,14,0,.022,9)
     line([0,.62,-.103],[0,.632,-.107],.023,white,14,1,.018,9)
     line([0,.629,-.106],[0,.65,-.114],.009,black,14)
     for(let s of [-1,1]){
       line([0,.512,-.126],[s*.039,.491,.001],.004,black,14)
       line([s*.039,.491,.001],[s*.029,.552,-.02],.004,black,14)
       line([s*.026,.449,.093],[s*.025,.601,.242],.004,alloy,14)
     }
     line([0,.668,.305],[0,.682,.319],.0246,dark,14)
     line([0,.687,.324],[0,.696,.333],.0246,alloy,14)
     for(let n=0;n<4;n++){
       const r=.067-.011*n
       ring(.052+n*.007,.337,-.533,r,.004,steel,1,14,3)
     }
   }
 }
 line([0,.735,-.215],[0,.896,-.258],.017,steel)
 if(distant)box(0,.899,-.247,.177,.073,.267,black,10)
 else oval(0,.899,-.247,.097,.037,.141,black,10,0,near?11:7,near?5:4)
 if(near){
   // Saddle nose, rails and quick release. A continuous post meets the
   // adjustable saddle in the parked and moving variants.
   oval(0,.91,-.175,.058,.023,.094,black,10,0,8,4)
   for(const s of [-1,1])line([s*.041,.873,-.343],[s*.021,.866,-.186],.005,steel,10)
   line([-.033,.795,-.227],[.034,.795,-.227],.016,dark)
 }
 pivot=true
 line([0,.893,.318],[0,1.125,.359],.018,alloy)
 const extension=pilot?.176:.279
 line([-extension,1.125,.356],[extension,1.125,.356],.014,steel)
 for(let s of [-1,1]){
   const x=.259*s
   if(!pilot)line([x*.83,1.125,.355],[x,1.119,.252],.019,black)
   const a=[.09*s,.306,-.05],b=[.09*s,.306+s*.163,-.05]
   line(a,b,.017,dark,3)
   const tag=s>0?4:5
   box(.108*s,b[1],b[2],.115,.022,.091,black,tag)
   if(near){
     for(let d of [-1,1])box(.121*s,b[1],b[2]+d*.047,.074,.012,.005,amber,tag)
     if(!pilot)line([x*.85,1.106,.359],[x,1.085,.288],.006,alloy)
     line([x*.85,1.112,.364],[s*.063,.915,.441],.004,black)
     line([s*.063,.915,.441],[.023*s,.635,.414],.004,black)
     pivot=false
     line([.067,.306+s*.091,-.05],[.067,.337+s*.055,-.533],.007,dark)
     pivot=true
   }
 }
 pivot=false
 line([-.081,.306,-.05],[.081,.306,-.05],.032,dark)
 if(!distant)ring(.067,.306,-.05,.087,.013,steel,3,near?15:8,4)
 line([0,.728,-.203],[0,.741,-.366],.017,black)
 box(0,.742,-.375,.076,.056,.038,dark)
 box(0,.748,-.396,.066,.038,.015,red)
 box(0,.924,.444,.074,.051,.051,black)
 line([0,.934,.316],[0,.914,.454],.011,black)
 box(0,.924,.479,.057,.037,.014,white)
 line([0,.361,-.052],[0,.621,.227],.058,black,9,0,.063)
 if(near){
   line([0,.451,.045],[0,.482,.077],.061,dark,9,0,.063)
   line([0,.612,.216],[0,.635,.239],.065,dark,9)
   box(0,.762,-.596,.138,.027,.374,dark,9)
   for(const s of [-1,1]){
     line([s*.06,.755,-.729],[s*.065,.337,-.534],.009,black,9)
     line([s*.06,.755,-.451],[s*.065,.337,-.534],.009,black,9)
     line([s*.058,.755,-.448],[s*.013,.757,-.226],.009,black,9)
   }
   if(!pilot){
     box(.037,1.159,.352,.074,.034,.107,dark,moving?17:0)
     box(.037,1.178,.352,.061,.006,.089,0x849a97,moving?17:0)
     box(.037,1.181,.352,.045,.003,.056,0x2a4553,moving?17:0)
     box(.037,1.183,.352,.034,.002,.006,0x6ddde5,moving?17:0)
   }else{
     // Enclosed stem and handlebar hinge with paired stainless bolts.
     line([0,.925,.325],[0,1.102,.355],.0265,0x263240,12,0,.025,20)
     line([0,1.016,.342],[0,1.024,.343],.0268,0x647581,12,0,.0268,18)
     line([0,1.083,.354],[0,1.096,.356],.0273,0x282c30,12,0,.0283,18)
     for(const s of [-1,1]){
       line([s*.02,1.109,.341],[s*.02,1.11,.333],.004,alloy,12,0,.004,6)
       line([s*.018,1.125,.356],[s*.042,1.125,.356],.0217,0x262c31,12,0,.0224,12)
       line([s*.023,1.13,.337],[s*.023,1.131,.331],.0044,steel,12,0,.0048,6)
       line([s*.085,1.136,.351],[s*.085,1.139,.351],.0077,0x585d61,12,0,.0075,12)
     }
     // Cast stem bracket with captive screws, overmoulded case and a
     // flush display. Geometry lives in dial land until it is pitched
     // toward the eye. Along +X is left, along +Z is forward.
     const x=.021,z=.351,y=1.179
     line([x,1.111,z],[x,1.153,z],.031,0x23292f,12,0,.035,18)
     const start=xyz.length,tilt=.377,c=cos(tilt),s=sin(tilt)
     function bezel(Y,w,h,d,r,col,mode=12){
       tone.setHex(col)
       const N=20,i=xyz.length/3
       for(const t of [0,1,2]){
         const offset=t===2?.0013:0
         for(let j=0;j<N;j++){
           const side=floor(j/5),a=(side+(j%5)/4)*PI*.5
           const dx=cos(a),dz=sin(a)
           const X=x+(side===1||side===2?-1:1)*(w*.5-r)+(r-offset)*dx
           const Z=z+(side<2?1:-1)*(d*.5-r)+(r-offset)*dz
           const n=t===2?V(0,1,0):V(dx,t===1?.28:0,dz).normalize()
           vertex(V(X,Y+(t===0?-h:t===1?-min(.0015,h*.49):0),Z),n,t?.99:.74,mode,0)
         }
       }
       for(let j=0;j<N;j++){
         const k=(j+1)%N
         for(let row=0;row<2;row++){
           const b=i+row*N
           quad(b+j,b+j+N,b+k+N,b+k)
         }
         if(j>0&&j<N-1)indices.push(i+2*N,i+2*N+k,i+2*N+j)
       }
     }
     bezel(y-.0047,.087,.028,.111,.014,0x21252a)
     bezel(y-.0024,.086,.0023,.110,.013,0x64717a,20)
     bezel(y,.083,.0024,.106,.012,0x191e21)
     box(x,y+.00071,z+.007,.068,.0013,.065,0x0b1016,12)
     // Screen goes through the same steering transform as the bezel.
     const face=xyz.length/3
     for(const [u,v] of [[1,-1],[-1,-1],[-1,1],[1,1]]){
       vertex(V(x+u*.032,y+.00159,z+.007+v*.030),V(0,1,0),1,19,0)
     }
     quad(face,face+1,face+2,face+3)
     for(const side of [-1,1]){
       const U=x+side*.016
       oval(U,y+.0008,z-.039,.0105,.0039,.0077,0x393e42,12,0,14,5)
       box(U,y+.0046,z-.039,.008,.0005,.0016,0xcbd3cc,12)
       if(side===1)box(U,y+.0046,z-.039,.0016,.0005,.008,0xcbd3cc,12)
       line([x+side*.032,y+.0005,z+.043],[x+side*.032,y+.001,z+.043],.002,0x222727,20,0,.0022,7)
     }
     for(let i=start;i<xyz.length;i+=3){
       const Y=xyz[i+1]-y,Z=xyz[i+2]-z,ny=normal[i+1],nz=normal[i+2]
       xyz[i+1]=y+c*Y+s*Z;xyz[i+2]=z+c*Z-s*Y
       normal[i+1]=c*ny+s*nz;normal[i+2]=c*nz-s*ny
     }
     for(const side of [-1,1]){
       // Tensioned straps, loops and hardware across the basket.
       const a=side*.117
       line([a,.93,.449],[a,.909,.61],.0046,0x454240,8,0,.0043,7)
       line([a,.909,.61],[a,.939,.731],.0044,0x4c4a46,8,0,.0045,7)
       line([a,.916,.436],[a,.931,.45],.006,steel,8)
       box(a,.944,.73,.017,.012,.014,0x494749,8)
       box(side*.141,.845,.713,.011,.011,.006,alloy,8)
     }
     for(let j=1;j<=4;j++)box(-.015,.784,.45+.056*j,.26,.005,.009,0x323639,8)
   }
   for(const s of [-1,1])for(let j=0;j<3;j++)
     line([s*.042,.56+j*.029,.203+j*.031],[s*.042,.59+j*.029,.19+j*.031],.006,white,utility)
 }
 // The share bike has an open steel rack with elastic on the front
 // and a plain, curved rear skirt.
 box(0,.769,.588,.333,.026,.296,black,8)
 box(0,.85,.729,.331,.153,.022,white,8,1)
 if(near){
   // The next-generation share bike uses a wider battery downtube,
   // reflective frame, ring light and a silver front fork.
   line([0,.307,-.047],[0,.69,.368],.074,white,11,1,.054,8)
   line([0,.325,-.03],[0,.373,.019],.075,black,11,0,.073,8)
   box(0,.931,.744,.254,.047,.023,dark,11)
   box(0,.931,.761,.218,.027,.016,0xecfbff,11)
   for(const x of [-.131,.131])line([x,.792,.719],[x,.919,.464],.007,dark,8,0,.007,4)
   line([-.164,.939,.733],[.164,.939,.733],.008,dark,8)
   line([-.15,.923,.437],[.15,.923,.437],.008,dark,8)
 }
 for(const s of [-1,1]){
   if(near){
     line([s*.163,.934,.728],[s*.163,.921,.439],.008,dark,8)
     line([s*.146,.774,.706],[s*.145,.926,.44],.006,black,8)
     line([s*.146,.777,.456],[s*.145,.929,.731],.006,black,8)
     for(let j=0;j<=3;j++){
      const z=.442+.093*j
      line([s*.159,.767,z],[s*.163,.929,z],.006,dark,8)
     }
     line([s*.06,.337,.533],[s*.141,.765,.673],.007,dark,8)
     line([s*.056,.337,-.533],[s*.04,.586,-.704],.007,steel,8)
     tone.setHex(white)
     for(let i=0;i<=13;i++){
      const a=-1.38+2.22*i/13,y=cos(a),z=sin(a),b=xyz.length/3
      for(const r of [.148,.359]){
       const x=.046+r*.03
       vertex(V(s*x,.337+y*r,-.533+z*r),V(s,0,0),r<.2?.74:1,8,1)
      }
      if(i)s>0?quad(b-2,b-1,b+1,b):quad(b-2,b,b+1,b-1)
     }
     for(let i=0;i<3;i++)line([s*.059,.461+i*.014,-.619],[s*.059,.461+i*.014,-.544+i*.009],.003,white,8,0,.003,3)
     line([s*.031,.76,.411],[s*.159,.887,.629],.006,black,8,0,.006,4)
     // Reflective rim tape, a rear LED and a busier handlebar.
     pivot=true
     box(.083*s,1.129,.35,.043,.027,.038,black)
     box(.133*s,1.14,.343,.043,.034,.029,dark)
     line([.145*s,1.125,.356],[.216*s,1.125,.356],.021,black)
     pivot=false
     line([.055*s,.337,-.532],[.058*s,.436,-.282],.006,dark)
   }else{
     box(s*.161,.852,.588,.014,.143,.294,dark,8)
     box(s*.049,.556,-.521,.013,.136,.375,white,8,1)
   }
 }
 // The first-person bike shares the curbside frame, plus two sleeves,
 // gripped hands, moving knees, shoes and a bell. The latter only exist
 // in the single geometry allocated when a rider actually mounts.
 if(pilot){
   const glove=0x30343a,weave=0x3a414b,soft=0x252830
   // Frame of the swept grips in millimetres. The same stations locate
   // the rubber, brake, finger pads, thumb and the edges of the glove.
   const C=cos(.368),S=sin(.368),D=cos(.035),P=sin(.035)
   function bar(s,a,h=0,f=0){
     const t=D*a+P*h
     return [s*(.258+(C*t+S*f)*.001),1.122+(D*h-P*a)*.001,.312+(C*f-S*t)*.001]
   }
   function cyclingGrip(s){
     // One continuous glove. Winding is mirrored with the arm, including
     // the shared web between fingers and the gusset under the thumb.
     const start=xyz.length/3,first=indices.length,rows=[]
     function node(a,h,f,color,light=1){
       tone.setHex(color)
       vertex(V(...bar(s,a,h,f)),V(0,0,0),light,12,0)
       return xyz.length/3-1
     }
     function face(a,b,c){s>0?indices.push(a,b,c):indices.push(c,b,a)}
     function panel(a,b,c,d){face(a,b,c);face(a,c,d)}
     function join(A,B){
       for(let i=0;i<A.length;i++){
         const j=(i+1)%A.length
         panel(A[i],B[i],B[j],A[j])
       }
     }
     function close(A){
       for(let i=2;i<A.length;i++)face(A[0],A[i],A[i-1])
     }
     const hide=0x2b323b,under=0x181d26,leather=0x444a51
     const roots=[-44,-21.6,.4,21.4,40.5],head=[42,44,42,39.3]
     // A section runs from the index across all four knuckles, then
     // back along the palm. Leave a saddle for the opposing thumb.
     const open=(i,k)=>i>1&&i<5&&(k>32||k<2)
     let binding
     for(let i=0;i<=10;i++){
       const next=[],last=rows.at(-1)
       for(let k=0;k<36;k++){
         if(open(i,k))continue
         const r=(k-8)*PI/18,u=sin(r),v=cos(r),top=k<=16
         const j=k===35?0:k<18?min(k,16):34-k
         const n=min(3,floor(j*.25)),d=j*.25-n,t=2*d-1
         const A=roots[n]+(roots[n+1]-roots[n])*d
         const dome=head[n]-(j===0||j===16?6:4.8)*t*t
         let a=A,h,f,light=1,color=top?hide:under
         if(!i){
           const mid=k===17||k===35
           const radius=mid?27.3:top?dome:19.9+t*t*2
           h=radius*cos(.45);f=-radius*sin(.45)
           if(mid)a+=k===17?2.3:-2.3
           light=top?1.18-.61*t*t:.67
           color=top?leather:under
         }else{
           const w=min(1,i*.25),bend=max(0,(i-4)/6)
           const taper=w*(2-w)
           // Express the actual elliptical cuff in the grip frame.
           const U=244+39.5*u-258,W=218-312
           const H=1119.5+32.5*v-1122
           const x=U*C-W*S,y=S*U+C*W
           const wristA=D*x-P*H,wristH=P*x+D*H
           a=A+(45*u+1.5-A)*taper
           h=top?[0,36.5,37.8,37.4,34.2][min(4,i)]-(8+15*w)*u*u+(dome-42)*(1-w):
             k===17||k===35?25-19*taper:[0,11.4,1.2,-10.8,-18.9][min(4,i)]+(2+10*w)*u*u
           f=top?-15-7.36*min(i,4):[0,-16.7,-20,-23.6,-28.6][min(i,4)]
           if(k===17||k===35)f-=5.9
           a+=(wristA-a)*bend
           h+=(wristH-h)*bend
           f+=(y-f)*bend
           light=top?1-.096*u*u-.15*t*t*(1-w):.81
         }
         if(k>27&&k<32)a+=1.97*(k-27)*max(0,1-abs(i-3)/3)
         if(k<6||k>30)a-=max(0,1-abs(i-6)/3)*max(0,1-min(k,36-k)/6)*6
         if(top&&i){
           const crease=(1-t*t)*max(0,1-i*.21)
           h+=4.8*crease+.53*sin(k*1.935+i*3.42)+.36*cos(k*2.88+i*1.3)
           light*=.86+.63*crease+.039*sin(k*1.55+i*2.89)
           color=i<3?i===1?0x393f45:0x252c34:
             i<6?k>3&&k<13?0x505962:hide:i===6?0x1c232c:i<9?0x323842:0x151c24
           if(k<4&&i<6)color=glove
         }
         next[k]=node(a,h,f,color,light)
       }
       if(last)for(let k=0;k<36;k++){
         const j=(k+1)%36
         if(i===5&&k===2)binding=indices.length
         if(last[k]&&last[j]&&next[j]&&next[k])panel(last[k],last[j],next[j],next[k])
       }
       rows.push(next)
     }
     const cuffEnd=node(14,-2,-94,under)
     for(let k=0;k<36;k++)face(cuffEnd,rows[10][k],rows[10][(k+1)%36])
     // Fingertips curve onto the underside of the grip, with the middle
     // finger reaching furthest and the little finger stopping earlier.
     const E=rows[0],web=[1,2,3].map(i=>node(roots[i],24.9,-11.3,under,.74))
     for(let j=0;j<4;j++){
       const k=4*j,crown=[1.02,3.5,1.34,-.66][j]
       let prior=[E[k+2],E[k+3],E[k+4],j<3?web[j]:E[17],
         E[30-k],E[31-k],E[32-k],E[33-k],E[34-k],j?web[j-1]:E[35],E[k],E[k+1]]
       const center=(roots[j]+roots[j+1])*.5,r=[10.7,10.7,10.2,9.2][j]
       const finish=[2.955,3.04,2.93,2.63][j]
       controlMarks.push({start:xyz.length/3,s,j})
       for(const [p,size,tone] of [[.078,1.031,1.02],[.172,1.055,1.11],[.263,.989,.89],
        [.391,.969,1],[.465,1.024,1.08],[.531,.943,.86],[.701,.894,.94],[.839,.859,.84],[.915,.783,.95],[.974,.548,.86],[1,.19,.73]]){
         const ring=[],theta=-.45+p*(finish+.45)
         for(let i=0;i<12;i++){
           const t=TAU*i/12,l=sin(t),back=cos(t)
           const a=center+.968*r*size*l+(j-1.5)*.8*p
           const ridge=max(0,back)*max(0,1-p*2.75)
           const R=19.86+r*(1+size*back)+crown*ridge
           ring.push(node(a,R*cos(theta),R*sin(theta),
             back>.36?p<.1?0x272c32:p<.2?0x58616a:p<.3?0x171f27:p<.46?0x393f44:hide:
             back>-.25?glove:under,tone*(1-.49*l*l)))
         }
         join(prior,ring)
         prior=ring
       }
       close(prior)
     }
     const hole=[]
     for(let k=32;k<38;k++)hole.push(rows[1][k%36])
     for(let i=1;i<5;i++)hole.push(rows[i][2])
     for(let k=38;k>32;k--)hole.push(rows[5][k%36])
     for(let i=5;i>1;i--)hole.push(rows[i][32])
     // Perimeter of the thenar panel. Its upper edge turns across the
     // index web. Its lower edge flares into the heel of the palm.
     const saddle=[
       [-31,10,-17.2],[-36,12,-17.6],[-40,15,-18.4],[-43,18,-19],[-45,21,-20.7],
       [-43,24,-22.4],[-39,27,-24.3],[-38.5,27,-30.4],[-37,24,-36.5],[-35,20,-43],
       [-35,17,-50],[-37,13,-52],[-38,7,-53],[-37,1,-52],[-34.5,-6,-47],
       [-30.2,-11,-43.3],[-25,-13,-37.8],[-26,-9,-29],[-27,-3,-23.5],[-29,4,-19]
     ]
     hole.forEach((id,i)=>{
       const pt=bar(s,...saddle[i])
       for(let k=0;k<3;k++)xyz[id*3+k]=pt[k]
     })
     const thumb=[
       [-35,15,-34],[-45,8,-36,14.8],[-45,-5,-34,13.5],[-44,-15,-30,12.8],
       [-42,-22,-27,12.3],[-41,-25,-20,11.8],[-38,-28,-13,11.1],
       [-35,-29,-7,9],[-32,-28.5,-1.8,6.2],[-30,-27.5,2.25,2.3]
     ]
     const thumbStart=xyz.length/3
     controlMarks.push({start:thumbStart,s,j:5})
     let prior=hole,X=V(0,0,1)
     for(let i=1;i<thumb.length;i++){
       const prev=thumb[i-1],next=thumb[min(i+1,thumb.length-1)]
       // Transport the cross section around the thumb without a
       // half-turn at the point where it points along the grip.
       const along=(i===1?V(-.36,-1,0):i===2?V(-.06,-1,.124):
         i===3?V(.234,-1,.31):V(...next).sub(V(...prev))).normalize()
       X.addScaledVector(along,-X.dot(along)).normalize()
       const Y=V().crossVectors(along,X)
       const [a,h,f,r]=thumb[i],ring=[]
       for(let k=0;k<20;k++){
         const t=-.42+k*TAU/20
         const q=V(a,h,f).addScaledVector(X,r*cos(t)).addScaledVector(Y,r*sin(t))
         ring.push(node(q.x,q.y,q.z,sin(t)>.2?hide:under,i===4?.69:i<=2?.91:1.11))
       }
       join(ring,prior)
       prior=ring
     }
     close(prior.slice().reverse())
     // Each oriented edge of the closed glove contributes to one
     // neighbour. Ease the gusset, leaving the pads and cuff fixed.
     const count=xyz.length/3-start,avg=new Float32Array(count*3),weight=new Uint8Array(count)
     for(let j=first;j<indices.length;j++)weight[indices[j]-start]++
     for(let i=0;i<3;i++){
       avg.fill(0)
       for(let j=first;j<indices.length;j+=3)for(let k=0;k<3;k++){
         const id=3*(indices[j+k]-start),next=3*indices[j+(k+1)%3]
         avg[id]+=xyz[next];avg[id+1]+=xyz[next+1];avg[id+2]+=xyz[next+2]
       }
       for(let j=rows[1][0];j<=thumbStart+99;j++){
         if(j>rows[7][0]&&j<thumbStart)continue
         if(j>rows[1][18]&&j<rows[1][30]||j>rows[2][18]&&j<rows[2][30])continue
         for(let k=0;k<3;k++)
           xyz[3*j+k]=.49*xyz[3*j+k]+.51*avg[3*(j-start)+k]/weight[j-start]
       }
     }
     // An inset strip of reflective tape. Split the parent quads so
     // the narrow binding is part of the leather, even at grazing angles.
     indices.splice(binding,72)
     const top=rows[4],bottom=rows[5]
     let last=[top[2],bottom[2]]
     for(let k=3;k<=14;k++){
       const next=[top[k]]
       if(k<14){
         const mid=.31+.053*abs(8-k)
         for(let m=0;m<4;m++){
           const u=mid+(m-1.5)*.176
           const p=V().fromArray(xyz,3*top[k]).lerp(V().fromArray(xyz,3*bottom[k]),u)
           p.y+=m===0||m===3?.00013:.00071
           tone.setHex(m===0||m===3?under:k===8?0xcacaab:0x939fa4)
           next.push(xyz.length/3)
           vertex(p,V(0,0,0),1,12,0)
         }
       }
       next.push(bottom[k])
       for(let j=0;j<max(last.length,next.length)-1;j++){
         if(last.length===2)face(last[0],next[j],next[j+1])
         else if(next.length===2)face(last[j],next[0],last[j+1])
         else panel(last[j],next[j],next[j+1],last[j+1])
       }
       if(last.length===2)face(last[0],next.at(-1),last[1])
       if(next.length===2)face(last.at(-1),next[0],next[1])
       last=next
     }
     // Area-weighted continuous normals through each stitched seam.
     const a=V(),b=V(),c=V()
     for(let i=first;i<indices.length;i+=3){
       a.fromArray(xyz,indices[i]*3)
       b.fromArray(xyz,indices[i+1]*3).sub(a)
       c.fromArray(xyz,indices[i+2]*3).sub(a)
       b.cross(c)
       for(let k=i;k<i+3;k++){
         const id=indices[k]*3
         normal[id]+=b.x;normal[id+1]+=b.y;normal[id+2]+=b.z
       }
     }
     for(let j=start*3;j<xyz.length;j+=3)a.fromArray(normal,j).normalize().toArray(normal,j)
   }
   // A continuous sleeve from shoulder through the crook of the elbow.
   // Sample the fabric before computing normals, so the folds catch
   // daylight along their own ridges instead of reading as bands.
   function sweep(pts,part,side,n=18,axis=0,cloth=false,fit=null){
     const start=xyz.length/3,shape=[]
     const centers=pts.map(p=>V(p[0]*side,p[1],p[2]))
     // Blend the cuff and elbow frames over a hand's breadth of arc.
     // Turning the full ring on a single sample would fold its inside
     // through itself at the bend in the arm.
     const span=[0]
     if(cloth)for(let i=1;i<centers.length;i++)
       span.push(span[i-1]+centers[i].distanceTo(centers[i-1]))
     function station(u){
       if(u<=0)return centers[0].clone()
       let j=1
       while(j<span.length-1&&span[j]<u)j++
       return centers[j-1].clone().lerp(centers[j],min(1,(u-span[j-1])/(span[j]-span[j-1])))
     }
     const reference=cloth?V(1,side*.24,-side*.38):axis===0?V(1,0,0):axis===1?V(0,1,0):V(0,0,1)
     for(let i=0;i<pts.length;i++){
       const center=centers[i]
       const tangent=cloth?station(span[i]+.11).sub(station(span[i]-.11)).normalize():
         centers[Math.min(pts.length-1,i+1)].clone().sub(centers[Math.max(0,i-1)]).normalize()
       const A=reference.clone().addScaledVector(tangent,-reference.dot(tangent)).normalize()
       const B=fit?V(0,0,-1):tangent.clone().cross(A)
       const p=pts[i],row=[]
       for(let j=0;j<n;j++){
         const a=TAU*j/n,c=cos(a),s=sin(a)
         let radius=1,shade=1
         if(cloth){
           const u=p[2],v=a+side*.41
           const elbow=Math.exp(-((u+.011)**2)/.0026)
           const wrist=Math.exp(-((u-.167)**2)/.0024)
           const cross=sin(2*v+side*1.7)+.48*cos(5*v)
           // Bias the gathered cloth towards the flexor side. Offset
           // creases across the top of the wrist on the two sleeves.
           const f=sin(u*127+1.9*cross+side*2.413)+.46*sin(u*218-2.6*cross+side*1.77)
           const crease=sin(u*151+2.43*cos(v*2+u*12)+side)+.35*cos(u*285-1.96*cos(3*v))
           radius+=.031*sin(v*4+u*6.74)+.013*cos(v*7-u*5.26)
           radius+=(.029+.024*elbow)*f+(.037*wrist+.01)*crease
           shade=.926+.044*f+.056*crease*wrist+.024*cos(v*7+1.3)
         }else if(fit==='torso'){
           const loose=sin(PI*clamp((p[1]-.975)/.336,0,1))
           const fold=sin(69*p[1]+2.33*sin(3*a)+1.34*cos(4*a+1.88))
           const crease=sin(144*p[1]+4.97*sin(2*a)-.89*cos(5*a))
           radius+=loose*(.021*fold+.012*crease+.013*cos(4*a))
           shade=.966+loose*(.065*fold+.035*crease)+.015*sin(7*a)
         }
         const point=center.clone().addScaledVector(A,p[3]*c*radius).addScaledVector(B,p[4]*s*radius)
         if(fit==='seat'&&s>0){
           const pad=s*s*(1-clamp((p[1]-.901)/.088,0,1))
           point.z+=.017*pad*cos(6*a+PI)
           point.y+=.007*pad*cos(6*a+PI)
         }
         if(fit==='sling'){
           // Fit the waxed canvas across the sloping back. Both ends
           // wrap around the ribs, keeping the straps in contact.
           const x=point.x
           point.y+=.291*x
           point.z+=1.78*x*x-.197*(point.y-1.158)
         }
         row.push({point,shade})
       }
       shape.push(row)
     }
     for(let i=0;i<shape.length;i++){
       const row=shape[i],a=shape[Math.max(0,i-1)],b=shape[Math.min(shape.length-1,i+1)]
       tone.setHex(pts[i][5])
       for(let j=0;j<n;j++){
         const next=(j+1)%n,prev=(j+n-1)%n
         const around=row[next].point.clone().sub(row[prev].point),along=b[j].point.clone().sub(a[j].point)
         const normal=around.cross(along).normalize()
         if(cloth||fit)row[j].normal=normal
         vertex(row[j].point,normal,row[j].shade,part,0)
         if(i){
           const from=start+(i-1)*n
           quad(from+j,from+next,from+n+next,from+n+j)
         }
       }
     }
     return shape
   }
   // Surface patches use the garment's own sampled points. Keep zip
   // tape, the yoke and a reflective sleeve welt on the same folds
   // and the same steering weights in the first-person view.
   function facing(shape,part,cols,rows,at){
     const n=shape[0].length,start=xyz.length/3,p=V(0,0,0),q=V(0,0,0)
     for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
       const [u,v,col,d]=at(i/cols,j/rows,i,j)
       const a=floor(u),b=floor(v),x=u-a,y=v-b
       const k=(a+n)%n,l=(k+1)%n
       const A=shape[b],B=shape[min(b+1,shape.length-1)]
       const e=A[k],f=A[l],g=B[k],h=B[l]
       const w=(1-x)*(1-y),r=x*(1-y),s=(1-x)*y,t=x*y
       p.set(0,0,0).addScaledVector(e.point,w).addScaledVector(f.point,r)
         .addScaledVector(g.point,s).addScaledVector(h.point,t)
       q.set(0,0,0).addScaledVector(e.normal,w).addScaledVector(f.normal,r)
         .addScaledVector(g.normal,s).addScaledVector(h.normal,t).normalize()
       tone.setHex(col)
       vertex(p.addScaledVector(q,d),q,e.shade*w+f.shade*r+g.shade*s+h.shade*t,part,0)
       if(i&&j){
         const id=start+j*(cols+1)+i
         quad(id-cols-2,id-cols-1,id,id-1)
       }
     }
   }
   // Close the view all the way to the saddle. The shoulder caps sit
   // inside the yoke, and the lower jacket overlaps the moving thighs.
   body=32
   // The hips bridge the moving thighs and tuck into the saddle at
   // centre. A pair of rounded gussets meets under the jacket hem.
   const breeches=sweep([
     [0,.864,-.266,.072,.071,0x1c242d],[0,.879,-.268,.118,.104,0x222c35],
     [0,.897,-.263,.152,.124,0x273441],[0,.924,-.253,.175,.135,0x303b49],
     [0,.949,-.249,.181,.137,0x303c4b],[0,.967,-.25,.178,.126,0x2d3747],
     [0,1.005,-.251,.159,.114,0x252d39],[0,1.011,-.254,.091,.089,0x253144]
   ],0,1,36,0,false,'seat')
   facing(breeches,0,4,6,(u,v,i,j)=>[
      9+(u-.5)*.592,j,[0x293543,0x35414f,0x1e2432,0x35414f,0x293543][i],.0014])
   const bodyShape=[
     [0,.969,-.251,.152,.115,0x192338],[0,.976,-.252,.174,.128,0x212e40],
     [0,.991,-.253,.17,.124,0x27354a],[0,1.001,-.253,.174,.124,0x1c2533],
     [0,1.023,-.259,.181,.136,0x2e4358],[0,1.044,-.262,.173,.131,0x2b3d53],
     [0,1.074,-.268,.164,.13,0x283b52],[0,1.128,-.276,.164,.126,0x2b3e58],
     [0,1.164,-.281,.168,.128,0x364861],[0,1.199,-.287,.176,.133,0x334966],
     [0,1.245,-.298,.183,.132,0x2c4059],[0,1.283,-.306,.193,.13,0x2f435f],
     [0,1.311,-.308,.194,.126,0x344c68],[0,1.333,-.31,.19,.119,0x354d69],
     [0,1.354,-.314,.173,.106,0x2d425e],[0,1.371,-.318,.146,.09,0x293b52],
     [0,1.377,-.322,.104,.076,0x233149],[0,1.377,-.323,.052,.044,0x172436]
   ]
   const shell=sweep(bodyShape,0,1,52,0,false,'torso')
   const storm=0x16263b,tape=0x37465a,trim=0xbc9058,reflector=0xcbcbb9,edge=0x576c81
   // The front closure tucks into the stand collar at the top.
   facing(shell,0,8,16,(u,v,i,j)=>[
      39+(u-.5)*1.32,j,[storm,edge,storm,tape,0x9a997e,tape,storm,edge,storm][i],
      .0021+.0038*sin(u*PI)])
   facing(shell,0,2,4,(u,v)=>[38.79+.41*u+.22*v,11.92+1.81*v,trim,.008])
   // Front pocket with a bound edge and a tiny leather pull tab.
   facing(shell,0,4,5,(u,v,i)=>[34.51+1.22*(v-.5)+.82*(u-.5),9.44+2.66*v,
     [tape,storm,0x71808e,storm,edge][i],.003+.002*sin(u*PI)])
   facing(shell,0,2,4,(u,v)=>[34.53+.52*u+.29*v,11.07+.94*v,trim,.007])
   // The rear yoke rolls over both sleeves with reflective binding.
   const binding=[storm,storm,reflector,reflector,storm,trim,storm]
   facing(shell,0,22,6,(u,v,i,j)=>[2+22*u,11.49+.69*abs(2*u-1)+.67*v,
     binding[j],.0023+.0035*sin(v*PI)])
   for(const s of [-1,1])facing(shell,0,3,7,(u,v,i)=>[
      13+s*(8.03-.922*v)+.32*(u-.5),5+6.89*v,[storm,storm,edge,tape][i],.0026])
   // A narrow commuter sling sits below the yoke. Its external pocket
   // and latch are cut on the same bias as the canvas.
   const hide=0x523c2b,thread=0x947657,web=0x49392e,wax=0x736450
   const sling=sweep([
     [0,1.061,-.436,.081,.012,hide],[0,1.067,-.433,.125,.039,0x45382a],
     [0,1.082,-.433,.151,.057,0x594735],[0,1.111,-.432,.161,.063,0x725c41],
     [0,1.157,-.431,.165,.067,wax],[0,1.193,-.433,.162,.064,0x7d6c54],
     [0,1.215,-.433,.148,.059,0x6d5b43],[0,1.225,-.433,.141,.055,hide],
     [0,1.23,-.433,.136,.052,thread],[0,1.237,-.433,.136,.051,0x5e513d],
     [0,1.249,-.433,.102,.044,0x77634c],[0,1.257,-.428,.076,.02,hide],
     [0,1.256,-.425,.009,.005,hide]
   ],0,1,32,0,false,'sling')
   facing(sling,0,12,5,(u,v,i,j)=>[2.1+11.8*u,2.84+.56*v+.15*sin(u*PI),
     [hide,web,0xad9b76,0x3b312b,thread,hide][j],.002+.003*sin(v*PI)])
   facing(sling,0,12,5,(u,v,i,j)=>[1.7+12.6*u,4.5+1.32*v,
     [0x372e26,hide,thread,hide,0x66503d,0x6c5946][j],.004+.005*sin(v*PI)])
   for(let i=0;i<2;i++)facing(sling,0,2,3,(u,v)=>[8.14+i*.47+.22*u,3.72+.63*v,reflector,.0035])
   // Shoulder strap rises from the back of the bag over the wearer's
   // left shoulder, then descends diagonally across the chest.
   const strap=(u,v,col,d)=>[27.34+16.81*(.451*v+.549*sqrt(v))+(u-.5)*2.74,
      6.14+6.5*v,col,d+.005*sin(u*PI)]
   facing(shell,0,6,28,(u,v,i)=>
      strap(u,v,[hide,thread,web,web,web,thread,hide][i],.007))
   facing(shell,0,10,6,(u,v,i,j)=>
      strap(u,.401+.126*v-.093*(u-.5),!i||i===10||j%3===0?trim:web,.011))
   sweep([
     [.087,1.299,-.187,.021,.006,web],[.115,1.328,-.195,.024,.009,web],
     [.126,1.366,-.211,.025,.009,hide],[.13,1.391,-.234,.025,.009,0x67513d],
     [.132,1.405,-.269,.025,.008,0x624731],[.133,1.405,-.298,.025,.01,0x6d5039],
     [.136,1.391,-.335,.025,.009,0x664e36],[.14,1.361,-.376,.025,.008,web],
     [.143,1.314,-.395,.025,.008,hide],[.14,1.249,-.407,.025,.011,web]
   ],0,1,12)
   sweep([
     [.107,1.075,-.412,.023,.009,web],[.15,1.077,-.365,.026,.01,hide],
     [.169,1.083,-.345,.024,.012,web],[.172,1.083,-.308,.024,.008,hide],
     [.172,1.08,-.262,.025,.009,web],[.164,1.076,-.229,.022,.007,web]
   ],0,-1,10,1)

   body=0
   for(let side of [-1,1]){
     const s=side
     // Revolved rubber grip, inboard alloy ferrule, closed outer stop.
     // Continuous sections keep the end plug joined through a steering lock.
     const grip=xyz.length/3
     const slices=[
       [-89,14,steel],[-74,18,steel],[-69,18,dark],[-68,21,black],[-63,21,weave],
       [-62,19,black],[-57,19,weave],[-55,19,black],[49,19,black],
       [51,19,weave],[53,19,black],[60,19,black],[61,21,soft],
       [64,21,black],[65,18,black],[65,0,black]
     ]
     for(let j=0;j<slices.length;j++){
       const [a,r,c]=slices[j],cap=j>=14
       tone.setHex(c)
       for(let n=0;n<12;n++){
         const t=TAU*n/12,h=cos(t),f=sin(t),p=V(...bar(s,a,r*h,r*f))
         const N=cap?V(...bar(s,1)).sub(V(...bar(s,0))):p.clone().sub(V(...bar(s,a)))
         vertex(p,N.normalize(),.91+.09*h,12,0)
         if(!j)continue
         const l=grip+12*(j-1)+n,m=grip+12*(j-1)+(n+1)%12
         if(r)s>0?quad(l,m,m+12,l+12):quad(m,l,l+12,m+12)
         else s>0?indices.push(l,m,m+12):indices.push(m,l,m+12)
       }
     }
     // A continuous elbow in the brake lever beyond the finger pads.
     const lever=[
       [-94,-1,11,10,9,dark],[-87,-2,30,10,9,dark],[-82,-4,42,9,8,dark],
       [-73,-7,48,8,7,steel],[-60,-9,50,6.2,7.1,alloy],[-9,-10.2,52.6,5.4,6.1,alloy],
       [26,-11,62,4.9,5.4,alloy],[42,-12,66,5.9,6.4,alloy],[45,-12,66,.9,.9,alloy]
     ]
     controlMarks.push({start:xyz.length/3,s,j:4})
     sweep(lever.map(([a,h,f,w,r,c])=>[...bar(1,a,h,f),w*.001,r*.001,c]),12,s,8,1)
     line([s*.165,1.135,.354],[s*.165,1.147,.354],.025,dark,12,0,.023,13)
     oval(s*.165,1.146,.354,.023,.011,.023,black,12)
     line([s*.151,1.156,.354],[s*.164,1.156,.354],.0015,white,12)
     // The forearm, knit cuff and glove rotate around the stem. The
     // upper sleeve remains attached to the shoulder throughout the turn.
     body=32
     const profile=[
       [.072,1.301,-.331,.009,.012],[.098,1.323,-.312,.057,.056],
       [.144,1.324,-.289,.076,.072],[.18,1.305,-.254,.08,.075],
       [.202,1.279,-.219,.082,.077],
       [.247,1.173,-.158,.077,.078],[.273,1.093,-.093,.071,.071],
       [.281,1.066,-.064,.068,.069],[.285,1.054,-.031,.070,.067],
       [.286,1.052,.003,.071,.065],[.284,1.065,.035,.069,.065],
       [.278,1.079,.066,.063,.061],[.27,1.092,.104,.059,.055],
       [.263,1.102,.131,.054,.049],[.257,1.106,.151,.052,.047],
       [.254,1.111,.168,.053,.047],[.252,1.112,.179,.049,.043],
       [.251,1.113,.187,.047,.041],[.251,1.113,.192,.041,.037]
     ]
     const cloth=[]
     for(let j=0;j<profile.length-1;j++){
       const a=profile[j],b=profile[j+1],count=j<2?2:Math.max(1,Math.round((b[2]-a[2])/.0073))
       for(let n=0;n<count;n++){
         const p=a.map((v,i)=>v+(b[i]-v)*n/count)
         p.push(j<5?0x2c4059:j>16?0x243449:0x334762)
         cloth.push(p)
       }
     }
     cloth.push([...profile.at(-1),0x202e43])
     const jacket=sweep(cloth,13,s,32,0,true)
     // The outer welt tracks each gathered fold right to the cuff. A
     // narrow reflective band rises on top where it catches headlights.
     const seam=s>0?3.5:12.5
     facing(jacket,13,6,cloth.length-3,(u,v,i,j)=>[
       seam+1.06*(u-.5),j+.125,[storm,edge,tape,storm,storm,edge,tape][i],.0015])
     const cuff=cloth.findIndex(p=>p[2]>=.118)
     facing(jacket,13,32,6,(u,v,i,j)=>[
       32*u,cuff+.986*sin(TAU*u)+v*2.34,binding[j],.002+.0013*sin(v*PI)])
     const upper=cloth.findIndex(p=>p[2]>=-.184)
     facing(jacket,13,32,5,(u,v,i,j)=>[
       32*u,upper-1.28*s*cos(TAU*u)+v*1.55,
       [storm,tape,edge,tape,storm,storm][j],.0016+.0013*sin(v*PI)])
     const rib=0x202932
     sweep([
       [.252,1.112,.165,.037,.034,rib],[.25,1.113,.181,.047,.042,rib],
       [.249,1.114,.188,.048,.041,0x424c59],[.249,1.114,.194,.047,.04,rib],
       [.248,1.115,.205,.045,.038,0x353f4c],[.246,1.117,.217,.044,.037,0x2c3541],
       [.245,1.119,.226,.043,.037,0x3a4250],[.244,1.12,.231,.04,.034,rib]
     ],13,s,34)
     cyclingGrip(s)
     // Matte strap, brushed bezel and an inset field watch on the left.
     if(s>0){
       // A common strap axis keeps the bevels from folding back into
       // the leather band at the outside edge of the wrist.
       const strap=(z,w,h,c)=>{
         const u=(z-.189)/.033
         return [.25-.005*u,1.114+.004*u,z,w,h,c]
       }
       sweep([
         strap(.189,.048,.041,soft),strap(.193,.049,.042,0x332f2c),
         strap(.219,.047,.041,0x393631),strap(.222,.046,.04,soft)
       ],12,s,26)
       const X=.244,Y=1.163,Z=.206
       line([X,Y-.012,Z],[X,Y-.003,Z],.0242,steel,20,0,.0247,30)
       line([X,Y-.004,Z],[X,Y,Z],.0249,0x242527,20,0,.0246,34)
       oval(X,Y,Z,.0233,.00098,.0233,0x101d22,20,0,28,5)
       for(let i=0;i<12;i++){
         const dx=sin(i*TAU/12),dz=cos(i*TAU/12),a=i%3?.018:.016
         line([X+a*dx,Y+.001,Z+a*dz],[X+.021*dx,Y+.001,Z+.021*dz],i%3?.00057:.0011,0xd6d7c7,20,0,.00064,5)
       }
       // All three hands start at twelve. The two brass hands use
       // scene solar time, the red sweep uses the simulation second.
       line([X,Y+.00145,Z-.002],[X,Y+.00145,Z+.0117],.00145,0xe9e1bb,21,0,.00124,6)
       line([X,Y+.00196,Z-.002],[X,Y+.00196,Z+.0166],.00108,white,22,0,.00081,6)
       line([X,Y+.00256,Z-.005],[X,Y+.00256,Z+.0173],.00066,0xff6243,18,0,.00051,5)
       oval(X,Y+.00293,Z,.0024,.0017,.0024,0xc69551,20)
       line([X+.022,Y-.006,Z],[X+.028,Y-.006,Z],.0031,steel,20)
     }
     const t=side>0?14:15,tag=side>0?4:5
     const knee=[s*.126,.61,.1]
     const pants=0x334253
     const thigh=[
       [.109,.997,-.269,.026,.028,0x242d39],[.11,.968,-.25,.073,.075,0x263443],
       [.111,.946,-.221,.088,.091,0x273441],[.113,.927,-.203,.091,.09,0x313c49],
       [.114,.904,-.182,.086,.092,pants],[.115,.89,-.166,.088,.095,0x2a3747],
       [.116,.862,-.146,.09,.093,pants],[.118,.823,-.108,.084,.088,pants],
       [.119,.781,-.065,.082,.081,0x303e4f],[.12,.731,-.018,.077,.079,pants],
       [.123,.688,.023,.073,.076,0x303d4e],[.124,.668,.041,.074,.073,0x354354],
       [.125,.655,.053,.068,.069,0x263444],[.126,.642,.067,.071,.071,0x304052],
       [.126,.62,.09,.07,.074,pants],[.126,.605,.104,.065,.068,0x2c3946]
     ]
     const stripe=sweep(thigh,t,s,24)
     const at=s>0?2:10
     for(let i=1;i<stripe.length-1;i++)line(stripe[i-1][at].point.toArray(),stripe[i][at].point.toArray(),.00155,0x222d39,t,0,.00155,4)
     oval(...knee,.069,.076,.073,0x2f3e4f,t)
     sweep([
       [.126,.61,.1,.056,.059,pants],[.124,.573,.078,.063,.066,0x334355],
       [.123,.545,.063,.064,.067,0x2b3845],[.122,.528,.05,.061,.064,0x243342],
       [.121,.499,.034,.062,.065,0x303c4c],[.121,.467,.015,.065,.067,pants],
       [.119,.41,-.018,.061,.063,0x2a3746],[.117,.338,-.061,.053,.058,pants],
       [.116,.285,-.091,.051,.052,0x2b3745],[.115,.256,-.112,.052,.049,pants],
       [.114,.241,-.121,.046,.047,0x25303e],[.113,.225,-.13,.043,.043,0x22303c]
     ],t+2,s,17)
     const footY=.306+.163*s
     oval(s*.113,footY+.071,-.08,.056,.065,.141,glove,tag)
     oval(s*.113,footY+.044,-.007,.061,.039,.09,soft,tag)
     oval(s*.113,footY+.021,-.058,.061,.017,.148,0xa9a59d,tag)
     for(let j=0;j<4;j++)line([s*.078,footY+.116-.013*j,-.036+.017*j],[s*.145,footY+.116-.013*j,-.036+.017*j],.003,alloy,tag)
     body=0
   }
   // Lever-operated bell, bronze end cap, separate striker and return.
   const x=-.095,z=.356
   line([x,1.136,z],[x,1.151,z],.019,black,12,0,.021,16)
   line([x,1.15,z],[x,1.154,z],.0264,0x141a1c,12,0,.027,24)
   line([x,1.155,z],[x,1.157,z],.027,0xe2c989,20,0,.0265,28)
   oval(x,1.156,z,.0264,.019,.0264,0xd8a754,20,0,28,10,-.027)
   oval(x,1.174,z,.0053,.0036,.0053,0x383633,20)
   line([x,1.151,z],[-.126,1.149,.323],.0042,0x222831,23,0,.0029,8)
   oval(-.127,1.153,.324,.008,.009,.008,0x33353a,23)
   line([-.124,1.146,.324],[-.144,1.137,.3],.004,0x212629,23,0,.006,8)
   oval(-.145,1.137,.3,.014,.006,.007,0x282b2e,23)
   for(let i=0;i<4;i++)box(-.152+i*.0047,1.142,.3,.0012,.0014,.008,0x52575d,23)
 }
 // Helmet and straps are authored in head-bone coordinates. Backpack
 // follows the thorax, never the crank, even as the rider stops.
 oval(0,1.667,.004,.113,.115,.148,black,6,0,near?16:8,near?4:3,0)
 oval(0,1.682,.004,.118,.117,.155,white,6,2,near?20:10,near?6:3,-.015)
 if(near){
   oval(0,1.688,.116,.093,.012,.061,black,6,0,10,3)
   line([-.074,1.541,.059],[-.011,1.505,.048],.006,black,6)
   line([.074,1.541,.059],[-.011,1.505,.048],.006,black,6)
   box(-.026,1.514,.051,.019,.015,.015,dark,6)
   box(0,1.695,-.15,.053,.016,.013,red,6)
   box(0,1.705,-.152,.041,.009,.011,0xffaf96,6)
 }
 for(const s of [-1,1]){
   line([.087*s,1.677,-.058],[.072*s,1.538,.058],.007,black,6)
   line([.089*s,1.678,.076],[.072*s,1.538,.058],.006,black,6)
   if(near)for(const q of [.196,.589,1.042]){
     // Narrow air intakes follow the ellipsoid instead of floating discs.
     tone.setHex(black)
     for(let j=0;j<=7;j++){
       const a=-.971+j*.243,r=cos(a),i=xyz.length/3
       for(const b of [q-.075,q+.075]){
        const x=s*r*sin(b),y=r*cos(b),z=sin(a)
        vertex(V(.122*x,1.682+.121*y,.004+.161*z),V(x,y,z),1,6,0)
       }
       if(j)s>0?quad(i-2,i,i+1,i-1):quad(i-2,i-1,i+1,i)
     }
   }
 }
 // Reinforced foil-lined delivery bag. A soft corner radius, tapered
 // floor and zip seam keep it visually separate from the rider's jacket.
 if(near){
   function bag(rows,c,dye=0){
     tone.setHex(c)
     const pts=[[-.82,1],[-1,.845],[-1,-.845],[-.82,-1],[.82,-1],[1,-.845],[1,.845],[.82,1]]
     for(const [j,[y,w,d]] of rows.entries()){
       const base=xyz.length/3
       for(let i=0;i<8;i++){
        const [x,z]=pts[i],q=base+i,t=base+(i+1)%8
        vertex(V(x*w,y,-.295+z*d),V(abs(x)===1?x:x*.39,w?.038:y<1.2?-1:1,abs(z)===1?z:z*.39).normalize(),j?.971:.73,7,dye)
        if(j)quad(q-8,q,t,t-8)
       }
     }
   }
   bag([[1.068,.191,.158],[1.164,.206,.177],[1.321,.202,.173],[1.494,.208,.175],[1.52,.197,.167]],white,3)
   bag([[1.465,.211,.178],[1.479,.211,.178]],dark)
   bag([[1.507,.209,.178],[1.533,.214,.183],[1.552,.201,.172],[1.558,0,0]],black)
   bag([[1.051,0,0],[1.052,.185,.154],[1.068,.208,.173],[1.087,.208,.173]],dark)
   box(0,1.54,-.398,.12,.021,.037,black,7)
   for(const s of [-1,1]){
    box(s*.146,1.304,-.476,.018,.409,.014,dark,7)
    box(s*.097,1.471,-.483,.011,.037,.013,alloy,7)
   }
 }else{
   box(0,1.302,-.295,.414,.486,.348,white,7,3)
   box(0,1.536,-.295,.428,.048,.366,black,7)
   box(0,1.069,-.295,.424,.045,.355,dark,7)
 }
 box(0,1.228,-.478,.409,.044,.018,white,7)
 box(0,1.373,-.478,.156,.113,.019,white,7)
 for(let s of [-1,1]){
   line([s*.14,1.485,-.177],[s*.14,1.459,.092],.019,black,7)
   line([s*.14,1.459,.092],[s*.161,1.239,.099],.018,black,7)
   line([s*.161,1.239,.099],[s*.172,1.138,-.146],.02,black,7)
   box(s*.211,1.228,-.295,.012,.044,.334,white,7)
   if(near){
     box(s*.208,1.299,-.455,.026,.444,.023,dark,7)
     box(s*.208,1.299,-.135,.026,.444,.023,dark,7)
     for(let j=0;j<3;j++)box(s*(.041-.013*j),1.405-.029*j,-.491,.018,.023,.008,black,7)
   }
 }
 const g=new T.InstancedBufferGeometry()
 for(let [name,data,n] of [['position',xyz,3],['normal',normal,3],['color',tint,3],['cycle',tags,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
 g.setIndex(indices);g.instanceCount=0
 if(pilot)g.userData.controlMarks=controlMarks
 return g
}

// The two inboard fingers cover the levers. The outer pair supports
// the heel of each hand on the rubber. Work entirely in the swept bar
// frame, upstream of steering, without a new attribute or skinning pass.
function gripControls(T,g,seen,marks){
 const {position,normal}=g.attributes
 const C=cos(.368),S=sin(.368),D=cos(.035),P=sin(.035)
 const frame=new T.Matrix4(),inv=new T.Matrix4()
 const vec=()=>new T.Vector3(),A=vec(),H=vec(),F=vec(),v=vec(),n=vec(),scale=vec().setScalar(.001)
 const base=[.078,.172,.263,.391,.465,.531,.701,.839,.915,.974,1]
 // Centres of the eleven knitted courses in millimetres, measured from
 // the grip axis. Derive each section normal from its two neighbours.
 const ready=[30,-5.3,32.7,4.1,34.7,13,35.3,25.8,33.8,33.2,31.2,39.3,20.7,53.1,9,61.5,1.5,64.5,-4.5,65.4,-7.2,65.7]
 const pull=[30,-5.3,33,4,34.8,13,34.4,25,32.4,32,29.4,38,18,49.6,4.6,55.9,-3.5,57.21,-9.4,57.21,-12,56.5]
 const touch=[30,-5.3,33,4,34.8,13,34.9,25.75,33,33.2,30.3,39.5,19.5,53.34,6.45,60.62,-1.83,62.62,-7.15,62.77,-9.74,61.97]
 const loosen=[30,-5,31,2,30,12,25,22,20,27,15,29,.5,31,-14,30,-20,26,-25,22,-27,20]
 const lift=[30,-5,33,4,35,12,34,23,31,29,27,33,15,39,3,40,-4,39,-9,38,-11,37]
 const free=[30,-5.3,32,4.6,33.6,13.7,34.4,26.7,34.6,34.5,34.3,41.3,32.8,58.4,31.3,72.7,30.2,80.5,29.7,86.5,29.2,89]
 // Two broad arcs bring the right thumb round the inside of the bar
 // to the sprung paddle. Keep ring orientation through opposition,
 // particularly at the tip where the original tangent reverses.
 const reach=[
   [-207,1128,295,-205,1119,294,-204,1110,292,-202,1102,291,-199,1096,291,-196,1089,292,-192,1084,294,-188,1079,296,-185,1077,298],
   [-206,1128,295,-202,1118,294,-197,1111,292,-191,1105,290,-185,1101,288,-178,1097,287,-171,1094,286,-166,1093,286,-162,1093,285],
   [-205,1129,295,-199,1124,294,-190,1124,293,-182,1126,292,-175,1128,292,-167,1131,290.3,-159,1134,288.7,-154,1135,288.2,-151,1136,288.3],
   [-205,1129,295,-199,1123,295,-192,1119,296,-184,1118,298,-177,1119,301,-170,1122,304,-164,1127,306.3,-160,1132.25,308.7,-159,1135.6,310.1]
 ]
 const axis=vec(),x=vec(),y=vec(),radius=[13.1,12.6,12.2,11.8,11.2,10.4,8.9,6.1,2.3]
 function oppose(ids,p){
   const a=new Float32Array(ids.length*6)
   x.set(-S,0,C)
   for(let j=0;j<9;j++){
     axis.fromArray(p,3*min(8,j+1)).sub(v.fromArray(p,3*max(0,j-1))).normalize()
     x.addScaledVector(axis,-x.dot(axis)).normalize()
     y.crossVectors(x,axis)
     for(let u=0;u<20;u++){
       const theta=-.42+u*TAU/20,i=j*20+u,w=j===0?.26:j===1?.72:1
       n.copy(x).multiplyScalar(cos(theta)).addScaledVector(y,sin(theta))
       v.fromArray(p,j*3).addScaledVector(n,radius[j]).multiplyScalar(.001)
       if(j>=7)n.addScaledVector(axis,j===8?1.164:.354).normalize()
       if(w<1){
         v.lerp(A.fromBufferAttribute(position,ids[i]),1-w)
         n.lerp(A.fromBufferAttribute(normal,ids[i]),1-w).normalize()
       }
       v.toArray(a,i*6);n.toArray(a,i*6+3)
     }
   }
   return a
 }
 function shape(id,j,p,out,i){
   v.fromBufferAttribute(position,id).applyMatrix4(inv)
   n.fromBufferAttribute(normal,id).transformDirection(inv)
   const f=j===5?20:j===4?8:12,ring=floor(i/f)
   if(j<4){
     const u=ring*2,l=ring?u-2:0,r=ring===10?u:u+2
     const R=19.86+[10.7,10.7,10.2,9.2][j]
     const old=-.45+base[ring]*([2.955,3.04,2.93,2.63][j]+.45)
     const h=v.y-R*cos(old),z=v.z-R*sin(old)
     const turn=atan2(p[l]-p[r],p[r+1]-p[l+1])-old,c=cos(turn),s=sin(turn)
     const dy=n.y,dz=n.z
     const extra=p===ready||p===pull||p===touch?j*base[ring]:0
     v.y=p[u]+c*h-s*z-extra*.43
     v.z=p[u+1]+s*h+c*z+extra*(p===ready?1.23:p===touch?.67:-1.935)
     n.y=c*dy-s*dz;n.z=s*dy+c*dz
   }else if(j===4){
     const a=v.x+94,z=v.z-11,c=cos(.112),s=sin(.112),x=n.x
     v.x=c*a+s*z-94;v.z=c*z-s*a+11
     n.x=c*x+s*n.z;n.z=c*n.z-s*x
   }else{
     const t=smooth(-.68,3.2,ring)
     const turn=t*.988,c=cos(turn),s=sin(turn)
     const y=v.y-8,z=v.z+36,ny=n.y
     v.y=8+c*y-s*z;v.z=-36+c*z+s*y
     n.y=c*ny-s*n.z;n.z=c*n.z+s*ny
   }
   v.applyMatrix4(frame).toArray(out,6*i)
   n.transformDirection(frame).toArray(out,6*i+3)
 }
 const sections=marks.map(({s,j,start})=>{
   frame.makeBasis(A.set(s*C*D,-P,-S*D),H.set(s*C*P,D,-S*P),F.set(s*S,0,C))
   frame.scale(scale).setPosition(s*.258,1.122,.312)
   inv.copy(frame).invert()
   const size=j===5?180:j===4?72:132,ids=new Uint16Array(size)
   let low=Infinity,high=0
   for(let i=0;i<size;i++){
     const id=ids[i]=seen.get(start+i)
     low=min(low,id);high=max(high,id)
   }
   function key(p){
     const a=new Float32Array(size*6)
     for(let i=0;i<size;i++){
       if(!p){
         v.fromBufferAttribute(position,ids[i]).toArray(a,6*i)
         n.fromBufferAttribute(normal,ids[i]).toArray(a,6*i+3)
       }else shape(ids[i],j,p,a,i)
     }
     return a
   }
   const idle=key(j<2?ready:null),squeeze=j<2||j===4?key(pull):idle
   return {s,j,ids,idle,squeeze,touch:j<2?key(touch):idle,bell:j===5&&s<0?[idle,...reach.map(p=>oppose(ids,p))]:null,range:{start:3*low,count:3*(high-low+1)},
     part:j===2||j===3?key(loosen):null,rise:j===2||j===3?key(lift):null,
     open:j!==4?key(free):idle}
 })
 return linkControls(T,position,normal,sections)
}
// Preserve any pending updates if the game advances more than once
// between draws. Only the moving sections upload. A wheel turn alone
// still uses the original shader and doesn't write a vertex.
function linkControls(T,position,normal,sections){
 const pa=position.array,na=normal.array
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage)
 let brake0=-1,bell0=-1,left0=-1,right0=-1
 function dirty(attr,range){
   const list=attr.updateRanges
   if(list[0]?.count!==attr.array.length&&!list.includes(range))list.push(range)
 }
 return function controls(pressure,age,mounted,hands){
   const left=hands?.leftOpen||0,right=hands?.rightOpen||0
   const brake=mounted?clamp(pressure||0,0,1):0
   // First reach the thumb paddle, then trip it. A dismount releases
   // either control before lifting that hand away from the steering.
   const bell=mounted&&age<.254?(1-smooth(0,.108,right))*(
     3*smooth(0,.065,age)*(1-smooth(.142,.254,age))+
     smooth(.065,.094,age)*(1-smooth(.105,.142,age))):0
   const angle=bell>3?-.335*(bell-3):0
   if(left===left0&&right===right0&&brake===brake0&&bell===bell0)return angle
   let changed=false
   for(let j=0;j<sections.length;j++){
     const q=sections[j],release=q.s>0?left:right
     const opening=q.part?release:max(0,(release-.108)/.892)
     const applied=brake*(1-smooth(0,.108,release))
     let first=q.idle,last=q.idle,v=0
     if(opening){
       if(q.part&&opening<.26){last=q.part;v=opening/.26}
       else if(q.part&&opening<.538){first=q.part;last=q.rise;v=(opening-.26)/.278}
       else{first=q.rise||first;last=q.open;v=q.rise?(opening-.538)/.462:opening}
     }else if(q.j<2||q.j===4){
       if(applied<.21){last=q.touch;v=q.j===4?0:applied/.21}
       else{first=q.touch;last=q.squeeze;v=(applied-.21)/.79}
     }else if(q.bell){
       const key=min(3,floor(bell));first=q.bell[key];last=q.bell[key+1];v=bell-key
     }
     if(q.a===first&&q.b===last&&q.at===v)continue
     q.a=first;q.b=last;q.at=v
     for(let i=0;i<q.ids.length;i++){
       const dst=3*q.ids[i],u=6*i
       for(let h=0;h<3;h++){
         const l=u+h,m=l+3
         pa[dst+h]=first[l]+(last[l]-first[l])*v
         na[dst+h]=first[m]+(last[m]-first[m])*v
       }
       const x=na[dst],y=na[dst+1],z=na[dst+2],f=1/sqrt(x*x+y*y+z*z)
       na[dst]=x*f;na[dst+1]=y*f;na[dst+2]=z*f
     }
     dirty(position,q.range);dirty(normal,q.range);changed=true
   }
   if(changed)position.needsUpdate=normal.needsUpdate=true
   brake0=brake;bell0=bell;left0=left;right0=right
   return angle
 }
}

function rider(T,data,k){
 const e=new T.Euler(),twist=new T.Matrix4(),sc=new T.Vector3(),v=new T.Vector3(),root=new T.Matrix4()
 const m=Array.from({length:17},()=>new T.Matrix4())
 // Fast road riders keep close-fitting contrast jerseys over dark bibs.
 const jerseys=[[.008,.294,.336],[.762,.072,.044],[.804,.607,.014],[.03,.053,.149],[.754,.739,.711],[.305,.032,.101]]
 return function pose(o,time,slot,alpha){
   const base=slot*72*4,h=o.scale,w=o.width,P=o.phase,spin=o.spin
   const grade=s=>{
     const x=o.x+o.dx*s,z=o.z+o.dz*s
     if(o.bridge)return o.river.height(x,z)
     return ((z< -18100?window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z):undefined)??k.height(x,z))+(o.river?o.river.height(x,z):o.platform??ground)
   }
   const back=grade(-.533),front=grade(.533),mid=(back+front)*.5
   const pitch=atan2(back-front,1.066),phase=sin(P)
   const lean=o.tilt-.038*o.foot+.013*phase*(1-o.foot)
   root.makeRotationFromEuler(e.set(pitch,o.dir,lean,'YXZ'))
   root.setPosition(o.x,mid+.0016,o.z)
   function put(id){
     const a=m[id].elements,j=base+id*12
     data[j]=a[0];data[j+1]=a[4];data[j+2]=a[8];data[j+3]=a[12]
     data[j+4]=a[1];data[j+5]=a[5];data[j+6]=a[9];data[j+7]=a[13]
     data[j+8]=a[2];data[j+9]=a[6];data[j+10]=a[10];data[j+11]=a[14]
   }
   function joint(id,parent,x,y,z,a,b=0,c=0,len=1,roll=0){
     if(parent>=0)v.set(x,y,z).applyMatrix4(m[parent])
     const q=m[id]
     q.makeRotationFromEuler(e.set(a,b,c,'YXZ'))
     if(roll)q.multiply(twist.makeRotationY(roll))
     q.scale(sc.set(w,h*len,h))
     const u=q.elements
     u[12]=v.x-x*u[0]-y*u[4]-z*u[8]
     u[13]=v.y-x*u[1]-y*u[5]-z*u[9]
     u[14]=v.z-x*u[2]-y*u[6]-z*u[10]
   }
   const pulse=sin(o.delay+time*1.14),shift=o.foot
   v.set(.043*shift,1.005-.059*shift+.004*pulse,(o.mode===2?-.232:-.254)+.112*shift)
   joint(0,-1,0,.924,0,.133,.041*phase)
   const race=o.mode===2,steer=o.steer||0
   const tilt=(o.mode<2?.441:race?.816+.8*(1-h)+.17*abs(steer):.488)+.041*o.relax+.016*pulse-.102*shift
   joint(1,0,0,1.076,0,tilt,-.023*phase,.019*phase)
   joint(2,1,0,1.506,.022,.108+.036*pulse,.094*pulse+.47*shift*sin(time*1.4+o.delay))
   for(let s of [-1,1]){
     const b=s>0?10:3,x=.094*s,drop=s>0?shift:0
     v.set(x,.924,0).applyMatrix4(m[0])
     const forward=-.129+s*.163*phase+drop*.075-v.z
     const down=v.y-(.389+s*.163*cos(P))*(1-drop)-drop*.068
     const len=hypot(forward,down),bend=Math.acos(min(.998,len/(.86*h))),angle=atan2(-forward,down)
     const stretch=max(1,len/(.85828*h))
     joint(b,0,x,.924,0,angle-bend,0,s*(.022+drop*.106),stretch)
     joint(b+1,b,x,.494,0,angle+bend,0,s*(-.022+drop*.061),stretch)
     joint(b+2,b+1,x,.064,0,.086*s*phase*(1-drop),s*.061)
     // Solve the elbow from the wrist at the grip, not a walking swing.
     const shoulder=.19*s*(o.type===0?1:.933),hand=shoulder+.026*s
     v.set(shoulder,1.43,0).applyMatrix4(m[1])
     // Let the elbow track a little outside the moving grip. Project the
     // two limb lengths into its vertical plane before solving the bend.
     const grip=s*(race?.215:.245),reach=(race?.442:.288)-.35-.066*h
     const wristX=grip*cos(steer)+reach*sin(steer)
     const dz=.35+reach*cos(steer)-grip*sin(steer)-v.z
     const dy=v.y-(race?1.018:1.132),l=hypot(dy,dz),ang=atan2(-dz,dy)
     const ex=s*(race?.231:.253)+.26*(wristX-grip),dx=ex-v.x,fx=wristX-ex
     const upper=.253*h,lower=.271*h,spread=.026*w
     const a2=spread*spread-dx*dx,b2=fx*fx
     let A=sqrt(upper*upper+a2),B=sqrt(lower*lower-b2)
     const scale=max(1,l/(A+B))
     if(scale>1){
       A=sqrt((upper*scale)**2+a2);B=sqrt((lower*scale)**2-b2)
     }
     const arm=ang+Math.acos(clamp((l*l+A*A-B*B)/(2*l*A),-1,1))
     const fore=ang-Math.acos(clamp((l*l+B*B-A*A)/(2*l*B),-1,1))
     joint(b+3,1,shoulder,1.43,0,arm,0,atan2(dx,A)-atan2(s*spread,upper*scale),scale)
     joint(b+4,b+3,hand,1.177,0,fore,0,atan2(fx,B),scale)
     joint(b+5,b+4,hand,.906,0,-1.548,steer-s*.061,0,1,-1.319*s)
   }
   for(let j=0;j<16;j++){
     if(j===9)m[j].copy(root)
     else m[j].premultiply(root)
     put(j)
   }
   // No hanging totes when riding. Use the two accessory matrices as the
   // bike-to-world frame and its rotary parameters for the equipment draw.
   data[base+192]=spin;data[base+193]=P;data[base+194]=o.mode;data[base+195]=o.id%3+.5+(o.steer||0)
   data.set(o.colors,base+204)
   if(race){
     data.set(jerseys[(o.id>>>8)%jerseys.length],base+212)
     data[base+216]=.014;data[base+217]=.017;data[base+218]=.025
   }
   data[base+207]=1.063 // curled fingers around the swept grip
   const i=base+252
   data[i]=o.x;data[i+1]=h;data[i+2]=o.z;data[i+3]=alpha
   function mark(n,pt){
     data[i+4*n]=pt.x-o.x;data[i+4*n+1]=pt.y-mid;data[i+4*n+2]=pt.z-o.z
   }
   mark(1,v.set(0,1.65,.02).applyMatrix4(m[2]));data[i+7]=0
   for(let s of [-1,1]){
     mark(s<0?2:3,v.set(0,.062,s*.533).applyMatrix4(root))
     mark(s<0?4:5,v.set(0,.348,s*.533).applyMatrix4(root))
   }
   // A rear contact can request the first pose before the visible crowd
   // pass has computed crossfall. The wheel grade above is still valid.
   data[i+24]=mid;data[i+25]=o.slopeX??0;data[i+26]=o.slopeZ??0;data[i+27]=pulse*.36
   data[i+28]=o.build;data[i+29]=o.shoulder;data[i+30]=1;data[i+31]=3+4*(o.id%8)
   data[i+32]=(o.type%2)+2*(o.id%7);data[i+33]=.988;data[i+34]=1
   data[i+35]=1-smooth(.012,.104,abs((time+o.delay)%3.93-1))
 }
}
function equipment(k,texture){
 const T=k.T
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.13})
 mat.name='Cycle fleet / enamel and canvas'
 mat.customProgramCacheKey=()=>'cityCycles.3'
 mat.onBeforeCompile=sh=>{
   sh.uniforms.bikeRig={value:texture}
   sh.vertexShader=`
     uniform highp sampler2D bikeRig;
     attribute float poseRow;
     attribute vec2 cycle;
     varying float fadeBike;
     vec4 fetchPart(int q){return texelFetch(bikeRig,ivec2(q,int(poseRow)),0);}
     mat4 mount(int p){return transpose(mat4(fetchPart(p),fetchPart(p+1),fetchPart(p+2),vec4(0.,0.,0.,1.)));}
   `+sh.vertexShader.replace('#include <color_vertex>',`
     #include <color_vertex>
     vec4 spec=fetchPart(48);
     fadeBike=fetchPart(63).w;
     if(cycle.y==1.){
       vec3 enamel=spec.w<1.?vec3(.014,.436,.466):spec.w<2.?vec3(.918,.045,.024):vec3(.745,.746,.726);
       vColor.rgb*=(spec.z<1. || cycle.x==8.)?vec3(.013,.265,.196):spec.z<2.?vec3(.793,.806,.822):spec.z<3.?enamel:vec3(.043,.052,.064);
     }else if(cycle.y==2.){
       vColor.rgb*=spec.w<1.?vec3(.013,.012,.022):spec.w<2.?vec3(.979,.44,.007):vec3(.815);
     }else if(cycle.y==3.)vColor.rgb*=spec.z>3.?vec3(.038,.221,.133):vec3(.532,.024,.012);
   `).replace('#include <beginnormal_vertex>',`
     float part=cycle.x;
     mat4 root=mount(part==6.?6:part==7.?3:27);
     vec3 p=position,n=normal;
     if(part>=1.&&part<=5.){
       float a=part<3.?spec.x:spec.y;
       float si=sin(a),co=cos(a);
       mat2 spin=mat2(co,si,-si,co);
       if(part<=3.){
         vec2 hub=part==3.?vec2(.306,-.05):vec2(.337,part==1.?-.533:.533);
         if(part<3. && spec.z==2. && length(p.yz-hub)>.265)p.x*=.67;
         p.yz=hub+spin*(p.yz-hub);
         n.yz=spin*n.yz;
         // Compression flattens the tire at the road tangent instead
         // of rolling the wheel up onto each vertex of a polygon.
         if(part<3. && p.y<.029)p.y=max(-.0022,p.y-.007*(1.-smoothstep(.005,.029,p.y)));
       }else p.yz+=(part==4.?.163:-.163)*vec2(co-1.,si);
     }
     if(part==2. || part==12. || part==16. || part==17. || (part==8. && position.z>0.) || (part==11. && position.z>.7)){
       float a=fract(spec.w)-.5,si=sin(a),co=cos(a);
       mat2 steer=mat2(co,-si,si,co);
       p.xz=vec2(0.,.35)+steer*(p.xz-vec2(0.,.35));
       n.xz=steer*n.xz;
     }
     if((part==11. && spec.z!=1.) || (part==7. && spec.z<3.) || (part==9. && spec.z<3. && spec.z!=1.) || (part==8. && spec.z>1.)
        || (spec.z==2.?(part==15. || part==17.):(part==14. || part==16.)))p=vec3(0.);
     vec3 objectNormal=mat3(root)*n;
   `).replace('#include <begin_vertex>','vec3 transformed=(root*vec4(p,1.)).xyz;')
   sh.fragmentShader='varying float fadeBike;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
     #include <clipping_planes_fragment>
     if(fadeBike<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>fadeBike)discard;
   `)
 }
 k.inMotion?.(mat)
 const batches=[]
 for(const detail of [true,false]){
   const g=model(T,detail,false,false,true)
   const row=new T.InstancedBufferAttribute(new Float32Array(18),1)
   row.setUsage(T.DynamicDrawUsage);g.setAttribute('poseRow',row)
   const mesh=new T.Mesh(g,mat)
   mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.visible=false
   mesh.name=detail?'Cycles / street':'Cycles / distant'
   k.scene.add(mesh);batches.push({g,row,mesh})
 }
 return batches
}
window.CityBikes=function CityBikes(k,create,texture,data){
 const graph=network(k,create),solve=rider(k.T,data,k)
 // Keep the same nearest riders in the collision pass when the driver
 // turns away or backs up. Tokens outside the draw budget stay excluded.
 const visibleRiders=new Array(k.eco?5:10).fill(null),roadRiders=[]
 function roadOffer(o){
   if(o.visibility>.18&&Number.isFinite(o.len)&&!k.roadActors?.hidden(o)){
     o.ground=(k.height?.(o.x,o.z)||0)+(o.platform??ground)
     roadRiders.push(o)
   }
   offerDriver(o)
 }
 let offerDriver
 let count=0
 // Register with the same shader warmup as the pedestrian mesh. Waiting
 // until the first nearby rider lets CityPrepare hide only the bicycle.
 const batches=equipment(k,texture)
 function collect(t,dt,offer){
   if(count)visibleRiders.fill(null,0,count)
   count=0
   for(const b of batches)b.g.instanceCount=0
   roadRiders.length=0
   if(k.playerCar?.active){
     offerDriver=offer
     graph.collect(t,dt,roadOffer)
   }else graph.collect(t,dt,offer)
 }
 function submit(o,j){
   const b=batches[o.d<(k.eco?15:24)?0:1]
   b.row.array[b.g.instanceCount++]=j
 }
 function pose(o,t,j,alpha){
   if((!o.greenway||k.playerCar?.active&&Number.isFinite(o.len))&&alpha*o.visibility>.18){
     visibleRiders[count++]=o
     // District-specific riders can also be submitted outside graph.collect.
     if(k.playerCar?.active&&!roadRiders.includes(o))roadRiders.push(o)
   }
   solve(o,t,j,alpha*o.visibility)
   submit(o,j)
 }
 function commit(stats){
   graph.stats.visible=0
   for(const b of batches){
     const n=b.g.instanceCount
     b.mesh.visible=!!n
     if(n){
       b.row.needsUpdate=true;stats.triangles+=n*b.g.index.count/3;stats.batches++
       graph.stats.visible+=n
     }
   }
 }
 return {...graph,collect,pose,commit,visibleRiders,roadRiders,submit,seed:solve}
}
// Bake the shared-bike variant for stationary instances. Omit the
// helmet and courier gear, leaving a mask for enamel vs. silver frames.
window.CityBikes.parked=(T,close,distant=false,pilot=false)=>{
 const g=model(T,close,distant,pilot)
 const out=new T.BufferGeometry(),seen=new Map(),position=[],normal=[],color=[],paint=[],component=[],ids=[]
 const {position:p,normal:n,color:c,cycle:t}=g.attributes
 for(const j of g.index.array){
   const part=t.getX(j)
   if(part===6||part===7||part===9)continue
   if(!seen.has(j)){
     seen.set(j,paint.length)
     position.push(p.getX(j),p.getY(j),p.getZ(j));normal.push(n.getX(j),n.getY(j),n.getZ(j))
     color.push(c.getX(j),c.getY(j),c.getZ(j));paint.push(t.getY(j)===1?1:0);component.push(part)
   }
   ids.push(seen.get(j))
 }
 for(const [name,a,n] of [['position',position,3],['normal',normal,3],['color',color,3],['paint',paint,1]])
   out.setAttribute(name,new T.Float32BufferAttribute(a,n))
 out.setAttribute('rackPart',new T.Uint8BufferAttribute(component,1))
 if(pilot)out.userData.controls=gripControls(T,out,seen,g.userData.controlMarks)
 out.setIndex(ids);g.dispose()
 return out
}
})()

