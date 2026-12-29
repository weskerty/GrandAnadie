'use strict'
// Pier 55. The custom ground layers straddle a channel above the south bridge.
// Both crossings remain part of the shared city water plane.
;(()=>{
const lon=-74.01061269561434,lat=40.74199560869038
const sin=Math.sin,cos=Math.cos,pi=Math.PI,rot=.062746573139162
window.LittleIslandWater=(X,Z)=>{
 X+=1817.076292746;Z+=1389.134915905
 if(X< -65||X>115||Z< -94||Z>60)return false
 const x=X*cos(rot)-Z*sin(rot),z=X*sin(rot)+Z*cos(rot)
 // Match the proxy land discard in skyline.js. The Hudson flows between
 // the two gangways all the way to the diagonal mainland bulkhead.
 if(Math.abs(x)<53&&Math.abs(z)<53)return true
 const shore=z< -63.5?82.17:z<5.82?110.22+.351*z:107.72
 return x>3&&x<shore&&z> -78&&z<22
}

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const mix=(x,y,t)=>x+(y-x)*t
const ramp=(a,b,t)=>{let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const bell=(x,z)=>Math.exp(-x*x-z*z)
const plaza=4.44
// The Hudson River Greenway pad rises with relief. Keep the island's own
// upper walk and the water at their surveyed datums, including in flat mode.
let landing=.08
function init(k){
 landing=(k.height?.(-1706.23,-1379.07)||0)+.08
 attachPlay(k)
}
const south=x=>mix(landing,plaza,clamp((110-x)/84))
const north=x=>mix(landing,3.28,clamp((84-x)/72))
const northArm=z=>mix(3.28,plaza,clamp((z+69)/20))
// The Amph's straight wings flank a thrust stage. Radius measures a
// horseshoe centreline, with the straight aisles sharing its row index.
const ax=-37.638,az=-17.841,rFirst=5.372,rowPitch=.952,rows=10,rLast=rFirst+rows*rowPitch,rise=.409
const fan=(x,z)=>Math.hypot(Math.max(0,x-ax),z-az)
const bowl=r=>plaza+clamp((r-rFirst)/rowPitch,0,rows)*rise
const wingAisle=-1.252,wingEdge=-7.843
const aisleAngles=[.752,pi*.5,pi-.752]
function aisleDistance(x,z,r){
 if(x<=ax)return Math.min(Math.abs(x-ax-wingAisle),x-ax-wingEdge)
 const a=Math.atan2(x-ax,az-z)
 return Math.min(Math.abs(a-.752),Math.abs(a-1.570796),Math.abs(a-2.38959))*r
}
function amphFloor(x,z,r){
 if(r<rFirst)return plaza
 if(r>=rLast)return bowl(rLast)
 const row=(r-rFirst)/rowPitch
 const stair=aisleDistance(x,z,r)<.781
 return plaza+rise*(stair?(1+Math.floor(2*row))*.5:1+Math.floor(row))
}
// Glade. Compact faceted stage and a fan of three log-topped tiers.
const gx=16.612,gz=43.009,gy=5.261,gr=5.01,gPitch=.986,gRise=.356
function gladeDistance(x,z){
 const u=x-gx,v=z-gz
 return Math.hypot(u,v)
}
function gladeStage(x,z){
 const X=Math.abs(x-gx),Z=Math.abs(z-gz)
 return X<2.742&&Z<3.128&&X+Z<4.671
}
function gladeHeight(x,z,g){
 if(gladeStage(x,z))return gy+.157
 const span=Math.abs(Math.atan2(z-gz,x-gx))
 return gy+gRise*clamp(1+Math.floor((g-gr)/gPitch),0,3)*ramp(1.386,.805,span)
}
function height(x,z){
 const r=fan(x,z)
 if(r<rLast+.134)return bowl(r)
 let h=plaza+
   13.98*bell((x+45)/35,(z-45)/30)+
   8.85*bell((x+44)/28,(z+46)/20)+
   3.84*bell((x-47)/17,(z+45)/16)+
   5.6*bell((x-45)/19,(z-38)/17)+
   3.09*bell((x+16)/21,(z+3)/32)*ramp(14,-2,x)
 // Grade the Play Ground and Glade before the hillside terraces meet it.
 const play=ramp(1,9,x)*ramp(43,34,x)*ramp(-46,-33,z)*ramp(-6,-14,z)
 h=mix(h,4.495+(x-17)*.0021,play)
 h=mix(h,padY,ramp(2.361,1.433,Math.max(Math.abs(x-padX),Math.abs(z-padZ))))
 const g=gladeDistance(x,z),terrace=gy+clamp((g-gr)/gPitch,0,3)*gRise*ramp(1.386,.805,Math.abs(Math.atan2(z-gz,x-gx)))
 if(g<10.38)h=mix(h,terrace,ramp(10.38,7.97,g))
 let park=ramp(22,35,x)*ramp(-16,8,z)*ramp(44,23,z)
 h=mix(h,Math.max(h,9.67+.028*(x-31)+.28*sin(.18*z)),park)
 if(x>=31&&z>8&&z<26)h=mix(h,Math.max(h,9.78+.025*(x-31)),ramp(8,13,z)*ramp(26,21,z))
 let ne=ramp(9,3,Math.abs(x-8))*ramp(-28,-47,z)
 h=mix(h,plaza,ne)
 if(x<30&&z>=12&&z<=22)h=mix(h,plaza,ramp(14,24,x))
 if(x>=26&&x<31&&z>=13&&z<=21)h=plaza
 if(x>29&&x<31)h=mix(h,9.79,ramp(9,13,z)*ramp(25,21,z)*(x-29)*.5)
 // Flat top apron leaves a clear public walk behind the lighting booth.
 h=mix(bowl(r),h,ramp(rLast+3.963,rLast+8.627,r))
 return h
}
function gradeLevel(x,z){
 const r=fan(x,z),g=gladeDistance(x,z)
 return terraceHeight(x,z)-.408*ramp(rLast+1.785,rLast-.198,r)-.388*ramp(7.901,6.742,g)
}
function surface(x,z){
 const r=fan(x,z)
 if(r<rLast+1.664)return amphFloor(x,z,r)
 const g=gladeDistance(x,z)
 if(g<7.978&&z<48.931)return gladeHeight(x,z,g)
 const X=Math.floor(x),Z=Math.floor(z),u=x-X,v=z-Z
 let y
 if(u+v<=1)y=gradeLevel(X,Z)*(1-u-v)+gradeLevel(X+1,Z)*u+gradeLevel(X,Z+1)*v
 else y=gradeLevel(X+1,Z+1)*(u+v-1)+gradeLevel(X+1,Z)*(1-v)+gradeLevel(X,Z+1)*(1-u)
 const lane=stepLane(x,z)
 if(lane&&Math.abs(lane[1])<eastSteps[7]+.039){
   const s=lane[0],H=mix(eastSteps[4],eastSteps[5],clamp(Math.floor(s/eastLength*eastSteps[6]+.5)/eastSteps[6]))
   if(s>=0&&s<eastLength)return H
   return mix(y,H,ramp(-.772,0,s)*ramp(eastLength+.878,eastLength,s))
 }
 return y
}
function walk(x,z,eye){
 if(x< -49||x>110.25||z< -76.82||z>48.71)return null
 if(x>=25.97&&x<=110.25&&z>13.26&&z<20.74&&(x>48.7||x<30.99||eye<8.1))return south(x)
 if(x>4.26&&z< -48.7){
   if(x<=84.2&&z<=-69.26)return north(x)
   if(x<=11.74&&z<=-48.7)return northArm(z)
 }
 if(x< -48.71||x>48.71||z< -48.71)return null
 if(x>26&&x<31&&z>13&&z<21)return null
 return surface(x,z)
}
function block(x,z,eye){
 if(x< -49.5||x>112.52||z< -77.3||z>49.6)return false
 if(x>49&&x<109.941&&z>12.89&&z<21.11)return Math.abs(z-17)>3.703
 if(x>=30.947&&x<=49&&z>=12.88&&z<=21.12&&eye<8.1)return Math.abs(z-17)>3.704
 if(x>=30.7&&x<=31.155&&z>=12.766&&z<=21.271&&eye>=8.1)return true
 if(x>2.441&&x<42&&z> -42.636&&z< -14){
   for(const [u,v,a] of carts){
      const px=(x-u)*cos(a)-(z-v)*sin(a),pz=(x-u)*sin(a)+(z-v)*cos(a)
      if(Math.abs(px)<2.587&&pz> -1.143&&pz<1.402)return true
   }
   for(const [u,v,a,w] of shades){
      const px=(x-u)*cos(a)-(z-v)*sin(a),pz=(x-u)*sin(a)+(z-v)*cos(a)+w
      if(Math.abs(px)<.654&&Math.abs(pz)<.654)return true
   }
   for(let j=0;j<tablesOnPlaza.length;j++){
      const [u,v]=tablesOnPlaza[j]
      if((x-u)**2+(z-v)**2<.317)return true
   }
 }
 if((z>21||z<13||eye>=8.1)&&Math.abs(x)<49&&Math.abs(z)<49)for(let i=0;i<lookoutSeats.length;i++){
    const [a,b,t]=lookoutSeats[i]
    if(Math.abs(a-x)>1.42||Math.abs(b-z)>1.42)continue
    if(Math.abs((x-a)*cos(t)-(z-b)*sin(t))<1.278&&Math.abs((x-a)*sin(t)+(z-b)*cos(t))<.459)return true
 }
 const stair=stepLane(x,z)
 if(stair&&stair[0]>=-.491&&stair[0]<=eastLength+.481&&Math.abs(Math.abs(stair[1])-.936)<.183)return true
 if(x>keyX-.391&&x<keyX+.473&&Math.abs(z-keyZ)<1.284)return true
 if(x>32&&x<=48&&z> -1&&z<6.71)for(let i=0;i<discs.length;i++){
   const [u,v,a]=discs[i]
   if(Math.abs((x-u)*cos(a)-(z-v)*sin(a))<.743&&Math.abs((x-u)*sin(a)+(z-v)*cos(a))<.286)return true
 }
 if(x< -19&&z> -37&&z<2){
   const r=fan(x,z)
   if(r>=rFirst&&r<rLast){
     const row=(r-rFirst)/rowPitch
     if(aisleDistance(x,z,r)>.724&&row%1>.358)return true
   }
   if(x> -21.314&&x< -19.211&&Math.abs(z-az)<2.937)return true
 }
 return false
}
// Richter play installations. Stored pitch and mechanical travel are
// independent of the optional audio context. No update runs off site.
const carts=[[5.847,-26.787,1.437],[26.689,-38.429,-0.224],[38.736,-27.088,-1.336]]
const shades=[
 [12,-20.589,-1.188,3.068,0x75beb8],
 [18.553,-23.475,0.329,3.076,0xd34c57],
 [25.023,-20.57,2.272,3.172,0xf1c534],
 [31.297,-24.121,1.633,3.171,0x75b7a5],
 [18.372,-30.859,0.414,3.137,0xe9be37],
 [24.863,-29.331,-0.573,3.216,0x9ccabb],
 [31.565,-31.544,-0.215,2.967,0xd34953]
]
const tablesOnPlaza=[
 [11.018,-19.943],[13.155,-21.353],[11.394,-23.048],[16.117,-22.739],[18.834,-21.757],
 [18.213,-24.339],[23.214,-16.858],[25.671,-20.368],[23.831,-22.725],[28.81,-21.965],
 [31.697,-23.027],[32.421,-25.286],[17.745,-31.658],[19.991,-29.563],[20.614,-32.099],
 [23.056,-30.384],[25.464,-29.018],[24.752,-31.733],[30.791,-30.155],[33.724,-31.718],
 [30.077,-32.512],[28.416,-27.789],[21.447,-27.061],[11.231,-26.373],[8.485,-21.989],
 [15.547,-18.514],[18.021,-18.482],[21.939,-33.943],[30.031,-25.514],[14.268,-25.607]
]
const lookoutSeats=[
 [-46.122,43.584,1.577],
 [-45.109,-42.463,-3.035],
 [-37.893,-37.158,3.093],
 [-21.104,25.464,-0.682],
 [-16.92,38.842,-1.38],
 [-0.495,37.387,-1.512],
 [36.213,8.154,2.847],
 [42.878,16.881,1.577],
 [-10.126,-30.915,-1.32],
 [-42.117,8.528,0.827],
 [34.799,22.911,0.134]
]
const padX=17.151,padZ=10.825,padY=4.651,padPitch=.467
const keyX=6.154,keyZ=-74.173,keyPitch=.149
const discs=[[34.151,4.106,1.372],[46.619,.914,-1.523]]
function attachPlay(k){
 if(!k.animate||!k.shared||k.shared.pier55Ready)return
 k.shared.pier55Ready=true
 let m
 k.animate(function littleIslandPlay(time,dt){
   if(!m)m=k.world?.marks?.places.find(o=>o.name==='littleisland')
   const play=m?.group?.userData?.instruments
   if(!play)return
   if(k.flying||!m.group.visible||k.eye.y>16||Math.abs(k.eye.x-m.b.x)>71||Math.abs(k.eye.z-m.b.z)>83){
     play.release();return
   }
   const X=k.eye.x-m.b.x,Z=k.eye.z-m.b.z
   play.update(X*cos(rot)-Z*sin(rot),X*sin(rot)+Z*cos(rot),k.eye.y-1.655,dt)
 })
}
function playState(k,strike,spin){
 const scales=[0,2,4,7,9,12,14,16,19]
 const q={notes:0,padHits:0,keyHits:0,last:-1,speed:[0,0],angle:[0,0]}
 const force=new Float32Array(22)
 let active=-1,lastX,lastZ,releaseTime=0,lastDisc=-1
 function hit(id,octave,pan){
   if(active===id)return
   active=id
   if(force[id]>.542)return
   force[id]=1;strike(id,1)
   q.notes++;q.last=id
   if(id<9)q.padHits++;else q.keyHits++
   k.hitChime?.(octave,pan)
   releaseTime=.65
 }
 function release(){
   lastX=lastZ=undefined;active=lastDisc=-1
 }
 function update(u,v,y,dt){
   if(!Number.isFinite(dt)||dt<=0||dt>.27){release();return}
   const dx=u-lastX,dz=v-lastZ
   lastX=u;lastZ=v
   if(releaseTime>0){
     releaseTime-=dt
     for(let j=0;j<force.length;j++)if(force[j]>0){
       force[j]=Math.max(0,force[j]-dt*2.673)
       strike(j,force[j])
     }
   }
   for(let i=0;i<2;i++)if(Math.abs(q.speed[i])>.005){
      q.angle[i]+=q.speed[i]*dt
      q.speed[i]*=Math.exp(-1.082*dt)
      spin(i,q.angle[i])
   }
   if(!Number.isFinite(dx)||Math.abs(dx)+Math.abs(dz)>1.062){active=lastDisc=-1;return}
   if(Math.abs(dx)+Math.abs(dz)<.00043)return
   const a=Math.round((u-padX)/padPitch),b=Math.round((v-padZ)/padPitch)
   if(Math.abs(a)<=1&&Math.abs(b)<=1&&Math.abs(y-padY)<.287){
     const id=(1-b)*3+1+a
     hit(id,.5*2**(scales[id]/12),a*.22)
   }else if(Math.abs(u-keyX-.822)<.487&&Math.abs(v-keyZ)<keyPitch*6.48&&Math.abs(y-3.28)<.287){
     const key=6-Math.round((v-keyZ)/keyPitch)
     hit(9+key,.691*2**(key/12),(key-6)*.068)
   }else active=-1
   let touch=-1
   if(u>=32&&u<=48&&v>=-1.147&&v<=6.2&&y>8.2)for(let i=0;i<discs.length;i++){
     const [x,z,t]=discs[i],side=(u-x)*cos(t)-(v-z)*sin(t),reach=(u-x)*sin(t)+(v-z)*cos(t)
     if(Math.abs(side)>.951||reach<-.157||reach>1.283)continue
     touch=i
     const velocity=(dx*cos(t)-dz*sin(t))/dt
     if(lastDisc!==i)q.speed[i]=(velocity<-.12?-1:1)*2.77
     else q.speed[i]=clamp(q.speed[i]+velocity*dt*2.724,-4.218,4.218)
     break
   }
   lastDisc=touch
 }
 return Object.assign(q,{update,release})
}
const tulips=[

 [-41.96,-44.94],[-34.51,-45.78],[-24.92,-44.94],[-17.68,-45.78],[-7.99,-44.94],[-0.75,-45.78],
 [16.19,-45.78],[25.88,-44.94],[33.12,-45.78],[42.81,-44.94],[47.18,-43.99],[-45.8,-40.53],
 [-36.42,-42],[-30.46,-42.84],[-19.49,-41.89],[-13.63,-42.84],[-2.66,-41.89],[3.41,-42.84],
 [14.27,-41.89],[20.23,-42.84],[31.2,-41.89],[37.17,-42.84],[43.77,-39.06],[-41.85,-38.85],
 [-24.92,-38.85],[34.29,-36.54],[39.72,-33.49],[45.9,-33.49],[42.81,-28.24],[46.75,-26.36],
 [43.77,-22.36],[39.72,-16.8],[45.9,-16.8],[34.29,-13.75],[42.81,-11.55],[46.75,-9.66],
 [31.2,-8.5],[37.49,-8.5],[25.88,-5.46],[43.77,-5.67],[34.29,-3.15],[28.97,-0.1],
 [39.72,-0.1],[45.9,-0.1],[34.29,2.94],[-45.69,-0.1],[-42.81,5.35],[-45.8,9.34],
 [-41.85,11.23],[25.88,5.14],[42.81,5.14],[46.75,7.04],[31.2,8.19],[37.38,8.19],
 [34.93,11.76],[42.28,11.23],[46.97,11.55],[34.51,21.31],[41.85,22.26],[47.29,21.73],
 [-44.94,16.59],[-38.77,16.59],[-33.33,13.54],[-33.33,19.63],[-42.81,22.05],[-24.92,21.84],
 [-45.8,26.04],[-36.42,24.88],[-30.25,24.88],[-19.49,24.88],[-41.85,28.04],[-24.92,27.93],
 [-33.33,30.13],[-16.4,30.13],[-44.94,33.28],[-38.77,33.28],[-28.01,33.28],[-21.83,33.28],
 [-11.08,33.28],[-4.9,33.28],[31.2,24.88],[37.49,24.88],[25.88,27.93],[34.29,30.13],
 [22.79,33.28],[28.97,33.28],[39.72,33.28],[45.9,33.28],[-42.81,38.74],[-33.33,36.23],
 [-24.92,38.53],[-16.4,36.23],[-7.99,38.53],[0.43,36.23],[8.95,38.53],[25.88,38.53],
 [34.29,36.23],[42.81,38.53],[46.75,40.42],[-46.22,43.78],[-41.85,44.63],[-36.21,42.52],
 [-30.25,41.58],[-24.92,44.63],[-19.38,42.52],[-13.31,41.58],[-7.99,44.63],[-2.34,42.52],
 [3.62,41.58],[8.95,44.63],[25.88,44.63],[31.52,42.52],[37.49,41.58],[42.81,44.63],
 [47.29,43.78],[-32.16,45.46],[-15.23,45.46],[1.7,45.46],[35.57,45.46],[-45.16,47.6],
 [-38.55,47.6],[-33.23,47.6],[-27.58,47.6],[-21.19,47.6],[-10.76,47.6],[-4.47,47.6],
 [5.96,47.6],[14.38,47.6],[18.74,47.6],[29.29,47.6],[39.94,47.6],[46.11,47.6]
]
// Spline centerlines in the same coordinate frame as the amphitheater,
// plaza and tulip positions. Width is the full clear walking surface.
const paths=[
 [2.45,[[-46,-45],[-41,-46],[-32,-43],[-25,-44],[-20,-40],[-14,-37],[-16,-33],[-20,-34],[-24,-39],[-31,-37],[-40,-40],[-42,-36]]],
 [2.18,[[-41,-36],[-31,-36],[-23,-35],[-20,-30],[-15,-29],[-9,-29],[-6,-32],[2,-33],[5,-38],[0,-41],[-5,-41]]],
 [2.45,[[-16,-25],[-16,-15],[-20,-6],[-26,-.2],[-36,1],[-42,4],[-41,8],[-33,5],[-29,5],[-17,13],[-7,17],[-2,21],[1,30],[2,39],[-5,41],[-10,37],[-13,30],[-18,25],[-27,20],[-33,17],[-39,18],[-44,23],[-41,30],[-32,29],[-26,29],[-23,36],[-27,43],[-35,41],[-42,38],[-45,45]]],
 [1.72,[[-2,21],[-7,28],[-10,32],[-13,33],[-16,30],[-20,31],[-14,34],[-13,38],[-10,40],[-5,41]]],
 [2.6,[[-28,1],[-20,2],[-10,3],[-5,2],[-4,-4],[-6,-12],[-3,-16],[1,-15],[6,-8],[11,-7],[15,-9]]],
 [2.25,[[-19,11],[-11,16],[-3,20],[5,17],[12,15],[18,18]]],
 [2.32,[[11,16],[9,25],[2,32],[1,38]]],
 [3.12,[[20,20],[18,28],[16,34],[17,39],[20,43]]],
 [2.02,[[17,35],[24,32],[25.376,29.294],[33.763,25.431],[41,26],[45,22],[46,13],[44,7],[37,7],[35,3],[40,1],[44,1],[45,-3],[42,-5],[36,-4],[34,-8],[38,-11],[44,-11],[45,-15],[42,-17],[35,-14],[31,-11],[27,-8],[26,-3],[28,2],[26,4],[23,4],[21,-2]]],
 [3.48,[[8,-48],[8,-40],[14,-36],[20,-36],[26,-41],[31,-40],[37,-35],[41,-27],[40,-22],[30,-17],[25,-12],[20,-6],[17,1],[20,7],[26,12],[26,17],[20,21],[14,12],[12,4],[12,-4],[10,-11],[5,-18],[2,-25],[3,-34],[8,-40]]],
 [2.32,[[16,-6],[20,-14],[25,-19],[32,-24],[35,-28],[31,-33],[26,-35],[19,-34],[14,-31],[9,-29],[8,-24],[12,-18],[15,-14],[16,-6]]]
]
function traceTrail([width,path]){
 const points=[],t=[]
 let [x,z]=path[0],s=0
 function push(a,b){
   if(points.length){
     const e=points[points.length-1]
     const d=Math.hypot(e.x-a,e.z-b)
     if(d<.001)return
     s+=d
   }
   points.push({x:a,z:b,s})
 }
 push(x,z)
 for(let i=1;i<path.length;i++){
   const [X,Z]=path[i],[U,V]=path[Math.min(path.length-1,i+1)]
   const u=(X+U)/2,v=(Z+V)/2
   const n=Math.max(2,Math.ceil((Math.hypot(x-X,z-Z)+Math.hypot(X-u,Z-v))*3.7))
   for(let j=1;j<=n;j++){
     const a=j/n,b=1-a
     push(b*b*x+2*a*b*X+a*a*u,b*b*z+2*a*b*Z+a*a*v)
   }
   x=u;z=v;t.push(s)
 }
 for(let i=0;i<points.length;i++){
   const left=points[Math.max(0,i-1)],right=points[Math.min(points.length-1,i+1)]
   const dx=right.x-left.x,dz=right.z-left.z,d=Math.hypot(dx,dz)||1
   Object.assign(points[i],{dx:dx/d,dz:dz/d})
 }
 function at(d,w=0){
   let lo=0,hi=points.length-1
   while(hi-lo>1){
     const m=(lo+hi)>>1
     if(points[m].s<d)lo=m;else hi=m
   }
   const a=points[lo],b=points[hi],t=clamp((d-a.s)/(b.s-a.s))
   return [mix(a.x,b.x,t)-mix(a.dz,b.dz,t)*w,mix(a.z,b.z,t)+mix(a.dx,b.dx,t)*w]
 }
 return {points,t,at,width,length:s}
}
const eastSteps=[25.376,29.294,33.763,25.431,6.265,9.29,18,1.056]
const eastAngle=Math.atan2(eastSteps[1]-eastSteps[3],eastSteps[2]-eastSteps[0])
const eastLength=Math.hypot(eastSteps[1]-eastSteps[3],eastSteps[2]-eastSteps[0])
function stepLane(x,z){
 if(x<24||x>35||z<23||z>31)return
 const X=x-eastSteps[0],Z=z-eastSteps[1]
 return [X*cos(eastAngle)-Z*sin(eastAngle),X*sin(eastAngle)+Z*cos(eastAngle)]
}
let trails,gradeGrid
// Paths are lifted from the same quadratic curves that paint their
// footprints. Each shelf has a short level landing on the hairpin bend.
// Keep the walk query constant-time even for a large group of visitors.
function terraces(){
 if(gradeGrid)return
 trails=paths.map(traceTrail)
 gradeGrid=new Float32Array(99*99*2)
 const priority=new Float32Array(99*99)
 const profiles=[
  [8,[[0,5.397],[6,5.944],[10.307,6.265],[19.631,9.29],[24,9.521],[34,10.137],[43,10.247],[50,10.127],[56,9.78],[64,9.253],[76,8.382],[86,7.56],[96,6.87],[106,6.102],[119,5.202],[133,4.685],[137.3,4.504]]],
  [2,[[0,7.857],[10,8.133],[25,8.364],[43,8.335],[55,8.434],[69,9.005],[76,8.851],[87,7.841],[101,7.36],[109,7.407],[116,8.226],[126,9.231],[140,10.662],[154,11.991],[166,13.106],[178,14.15],[190,15.31],[203,16.876],[216,18.163],[221,18.443]]],
  [0,[[0,13.311],[6,12.804],[12,12.174],[22,11.195],[32,10.165],[38,9.641],[54,8.971],[64,8.657],[67,8.538]]],
  [1,[[0,8.58],[10,8.78],[14,8.837],[19,8.642],[29,7.551],[40,6.148],[48,4.945],[52,4.8],[62,6.213]]],
  [4,[[0,8.33],[8,8.39],[15,8.141],[23,7.38],[35,6.85],[42,6.23],[51,5.02],[57,4.58],[63,4.495]]]
 ]
 for(const [id,knots] of profiles){
   const {width,points}=trails[id],range=width*.5+2.075
   let j=0
   for(const {x,z,s} of points){
     while(j<knots.length-2&&knots[j+1][0]<s)j++
     const [a,y]=knots[j],[b,H]=knots[j+1],top=mix(y,H,clamp((s-a)/(b-a)))
     const X=Math.floor(x),Z=Math.floor(z)
     for(let v=Math.max(-49,Z-3);v<=Math.min(49,Z+4);v++){
       for(let u=Math.max(-49,X-3);u<=Math.min(49,X+4);u++){
         const d2=(x-u)**2+(z-v)**2
         if(d2>range*range)continue
         const i=(v+49)*99+u+49,h=range*range-d2
         if(priority[i]>=h)continue
         const c=fan(u,v)
         if(c<rLast+1.988||gladeDistance(u,v)<7.985)continue
         priority[i]=h
         gradeGrid[i*2]=top
         gradeGrid[i*2+1]=ramp(range,width*.5+.293,Math.sqrt(d2))*ramp(rLast+1.988,rLast+3.237,c)
       }
     }
   }
 }
}
function terraceHeight(x,z){
 let y=height(x,z)
 if(!gradeGrid)terraces()
 const n=((z+49)*99+x+49)*2
 if(n>=0&&n<gradeGrid.length&&gradeGrid[n+1])y=mix(y,gradeGrid[n],gradeGrid[n+1])
 if(x>31&&z>=13&&z<=21)y=Math.max(y,9.73+.021*(x-31))
 const a=stepLane(x,z)
 if(a){
   const [u,v]=a
   const level=mix(eastSteps[4],eastSteps[5],clamp(u/eastLength))
   const c=ramp(-.95,.177,u)*ramp(eastLength+.971,eastLength-.34,u)*ramp(2.194,1.316,Math.abs(v))
   y=mix(y,level-.258,c)
 }
 return y
}
const cache=new WeakMap()
function resources(k){
 if(cache.has(k.shared))return cache.get(k.shared)
 const T=k.T,r=k.rng(4789),pick=a=>a[Math.floor(r()*a.length)]
 const marks=new Uint8Array(392*392)
 // Avoid a synchronous GPU readback when sampling planting regions.
 const canvas=document.createElement('canvas')
 const W=canvas.width=1024,H=canvas.height=W
 const g=canvas.getContext('2d',{willReadFrequently:true})
 function paintHill(){
   const S=W/98
   g.save();g.translate(W/2,H/2);g.scale(S,S)
   function disk(x,z,rx,rz,color){g.fillStyle=color;g.beginPath();g.ellipse(x,z,rx,rz,0,0,pi*2);g.fill()}
   g.fillStyle='#617138';g.fillRect(-49,-49,98,98)
   for(let i=0;i<1400;i+=200)k.phases(function groundTones(){
     for(let n=0;n<200;n++)disk(r()*98-49,r()*98-49,r()*2+.35,r()*1.9+.3,pick(['#2d421822','#d9d37a14','#27321238','#16391c19']))
   })
   k.phases(function pathsAndLawns(){
   const lawn='#849546'
   disk(-4,1,17,18,lawn);disk(-11,-9,11,18,lawn);disk(28,42,9,7,lawn)
   g.lineJoin=g.lineCap='round'
   function shape(pts,loop=false){
    let p=new Path2D()
    p.moveTo(...pts[0])
    for(let j=1;j+1<pts.length;j++){
      let [x,z]=pts[j],[u,v]=pts[j+1]
      p.quadraticCurveTo(x,z,(x+u)*.5,(z+v)*.5)
    }
    p.lineTo(...pts.at(-1));if(loop)p.closePath()
    return p
   }
   const fill=(p,col)=>{g.fillStyle=col;g.fill(p)}
   const pen=(p,w,col)=>{g.lineWidth=w;g.strokeStyle=col;g.stroke(p)}
   let roads=paths.map(([w,p])=>[w,shape(p)])
   const plaza=shape([[4,-49],[12,-49],[12,-37],[18,-37],[25,-44],[33,-43],[40,-38],[45,-23],[33,-18],[25,-13],[18,-4],[19,2],[24,8],[29,12],[28,21],[24,24],[19,24],[14,17],[11,8],[11,-4],[10,-13],[3,-18],[1,-26],[2,-37],[6,-41],[4,-49]],true)
   const rim='#aa997d',concrete='#c3b8a0'
   for(let [w,p] of roads){pen(p,w+.64,'#30282070');pen(p,w+.28,rim)}
   for(let [w,p] of roads)pen(p,w,concrete)
   pen(plaza,.36,rim);fill(plaza,'#c9b79c')
   g.save();g.clip(plaza)
   for(let i=1;i<24;i++){
     g.save();g.translate(21,-26);g.scale(i*.15,i*.15)
     let ring=shape([[-.27,-5],[2,-5],[5,-1],[4,2],[1,4],[-.8,8],[-3,3],[-5,.5],[-5,-2],[-2,-3.8],[-.27,-5]],true)
     pen(ring,.079/i*8,'#c6b59a7c');g.restore()
   }
   g.restore()
   g.fillStyle=concrete;g.fillRect(4,-49,8,9)
   disk(-36,-17,20,20,'#b2afa6');g.fillRect(-49,-36,14,38)
   disk(-36,-17,17.4,17.4,'#957355');g.fillStyle='#957355';g.fillRect(-49,-34,14,34)
   disk(-44,-45,3.75,3.25,concrete);disk(-44,45,3.76,3.4,concrete)
   disk(16.6,43,8.21,8.11,'#ab9b81')
   for(let [x,z,w,d] of [[45.7,17.128,2.867,3.442],[44.646,1.074,2.239,2.108],[35.588,4.206,1.827,2.13],[34.607,6.956,1.928,1.497]])disk(x,z,w,d,concrete)
   for(let [x,z] of lookoutSeats)disk(x,z,1.447,1.314,concrete)
   g.restore()
   })
   // Read narrow stripes from CPU-backed paint, retaining a monotonic
   // random stream and sampling the planting mask before adding grain.
   // The close material supplies metric grain on the GPU, so the CPU
   // reads just the planting mask and avoids a second full raster upload.
   for(let y=0;y<H;y+=32)k.phases(function sampleHill(){
     const data=g.getImageData(0,y,W,32).data
     const first=v=>Math.ceil(v*392/H-.5)
     for(let v=first(y);v<first(y+32);v++)for(let u=0;u<392;u++){
       const j=((Math.floor((v+.5)*W/392)-y)*W+Math.floor((u+.5)*W/392))*4
       marks[v*392+u]=data[j+1]>data[j]?data[j]===132?1:2:0
     }
   })
 }
 k.phases(paintHill)
 const top=new T.CanvasTexture(canvas);top.colorSpace=T.SRGBColorSpace;top.anisotropy=4
 const atlas=k.tex(1024,512,(g)=>{
   function tile(n,draw){
     k.phases(function paintTile(){
     g.save();g.translate(n%4*256,Math.floor(n/4)*256)
     g.beginPath();g.rect(0,0,256,256);g.clip();draw();g.restore()
     })
   }
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   function stroke(x,y,a,b,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
   function leaf(x,y,w,h,a,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,pi*2);g.fill()}
   tile(0,()=>{
     box(0,0,256,256,'#ffffff')
     // Reserve just the lower half of this tile for the incised markers.
     box(0,128,256,128,'#494a48')
     for(let i=0;i<2700;i++)box(r()*256,128+r()*128,1.5,1.1,r()<.5?'#2d2d2c52':'#ebeddb33')
     g.font='bold 34px Georgia';g.fillStyle='#f0e7d4';g.textAlign='center'
     g.fillText('Little Island',128,190,227)
     g.font='12px Arial';g.fillText('H U D S O N   R I V E R   P A R K',128,219,219)
   })
   tile(1,()=>{
     box(0,0,256,256,'#edeae3')
   })
   for(let j=0;j<5;j++)tile(1,()=>{
     for(let i=0;i<1700;i++)box(256*r(),256*r(),1,1,r()>.4?'#655e5216':'#fffffc2a')
   })
   tile(1,()=>{
     for(let i=0;i<28;i++)box(r()*256,0,3*r(),100*r(),'#4731140d')
     for(let x of [4,251]){box(x,0,1.4,256,'#9f978e');box(x+1.4,0,1.4,256,'#f1f0e9')}
   })
   tile(2,()=>{
     // Clear metal tension-cable infill. Each panel shares one post.
     for(let y=26;y<240;y+=23){
       box(0,y,256,3.6,'#555651')
       box(0,y,256,1.8,'#a4a59e')
     }
     for(let x of [0,252])box(x,7,4.4,248,'#494741')
     for(let y of [4,248]){
       box(0,y,256,6,'#5a5b55')
       box(0,y,256,1.8,'#9c9b95')
     }
   })
   for(let j of [3,4])for(let first=0;first<62;first+=8)tile(j,()=>{
     for(let i=first;i<Math.min(62,first+8);i++){
       let t=i*2.4,R=94*Math.sqrt(r()),x=128+R*Math.cos(t)*.92,y=128+R*Math.sin(t)
       stroke(128,184,x,y,1.3,'#665242')
       const tones=j===3?['#283f23','#3e5620','#57702a','#789434','#a0ad4b']:['#2a3d28','#384e30','#4f6537','#637e44','#9da755']
       for(let l=0;l<115;l++){
         let h=r()*26
         leaf(x+sin(l)*h,y+cos(l)*h,1.6+r(),3+3*r(),r()*6,tones[clamp(Math.floor((1-y/256)*2+3*r()+l*.006),0,4)])
       }
     }
   })
   for(let j of [5,6])tile(j,()=>{
     let petals=j===6?['#f2c33e','#fabf48','#ffd579']:['#a096d1','#ceb0d9','#d6c8e2']
     for(let a=0;a<87;a++){
       let x=37+r()*182,h=(75+132*r())*(1-.43*Math.abs(x-128)/90),dx=(r()-.5)*46
       stroke(x,256,x+dx,246-h,1.7,'#798053')
       for(let i=0;i<16;i++){
         let side=i%2?1:-1,u=1-r()*.97
         const leafColor=pick(['#33481e','#536529','#859639','#415e36','#7b8a46','#587226'])
         leaf(x+u*dx+side*8,252-h*u,3+r()*3,9+r()*13,.65*side,leafColor)
       }
       if(a%4===0)for(let t=0;t<12;t++)leaf(x+dx+r()*7-3.5,246-h+t*(j===5?1.89:.45),1.6+r()*2.65,3.08,r()*pi, pick(petals))
     }
   })
   tile(7,()=>{
     box(0,0,256,256,'#503c2f')
     for(let y=0;y<256;y+=22){
       box(0,y,256,20,pick(['#a37249','#a36c49','#bd8959','#9b704e']))
       for(let t=0;t<25;t++)box(224*r(),y+r()*19,73,.7,'#221c141e')
       for(let x of [8,246])box(x,y+8,2,2,'#d6c5a0')
     }
   })
 })
 function mat(texture,name,a=0){
    const m=new T.MeshStandardMaterial({map:texture,roughness:.87,vertexColors:true,alphaTest:a,side:T.DoubleSide})
    m.name=name;return m
 }
 // One repeatable grain field drives brushed boards, exposed aggregate,
 // stained concrete, the bronze sockets, and turf. No large tiling maps.
 const noise=new Uint8Array(192*192*4),rng=k.rng(305283)
 for(let i=0;i<noise.length;i+=4){
    noise[i]=rng()*255;noise[i+1]=rng()*255;noise[i+2]=rng()*255;noise[i+3]=255
 }
 const grain=new T.DataTexture(noise,192,192)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter;grain.generateMipmaps=true
 grain.needsUpdate=true
 const finish=new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:.812,side:T.DoubleSide})
 finish.name='Little Island · boardwalk, exposed aggregate and precast concrete'
 finish.customProgramCacheKey=()=>'pier55.sections.4'
 finish.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 liP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nliP=position;')
   s.fragmentShader='varying vec3 liP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec2 xy=vec2(mod(vMapUv.x,128.),vMapUv.y);
     float kind=floor((vMapUv.x+.002)/128.);
     vec2 mPos=vec2(dot(liP,vec3(.85,.14365,.54)),dot(liP,vec3(.415,-.6224,-.816)));
     vec3 variation=texture2D(map,mPos*.00377).rgb;
     vec3 grit=texture2D(map,mPos*.756).rgb;
     float soft=dot(variation-.5,vec3(.168,.093,.057));
     float fleck=dot(grit-.5,vec3(.36,.186,.108));
     float nearby=1.-smoothstep(23.,93.,length(vViewPosition));
     vec3 coat=vec3(1.);
     if(kind<.5){
        // Brushed, salt-washed concrete. The column collar and the joints
        // between adjacent formwork sections track each petal separately.
        float edge=min(fract(xy.x),1.-fract(xy.x));
        float collar=abs(xy.y);
        float form=1.-smoothstep(.001,.006+fwidth(edge),edge);
        float seam=1.-smoothstep(.008,.021+fwidth(collar),collar);
        float algal=1.-smoothstep(.083,.513,liP.y-.257*variation.x);
        float streak=texture2D(map,vec2(mPos.x*.103,liP.y*.003)).r-.5;
        float tide=1.-smoothstep(-.172,.664,liP.y);
        coat*=1.+soft+.408*fleck+.101*streak;
        coat*=vec3(.963,1.017,1.097);
        coat*=1.-(.478*form+.495*seam)*max(.145,nearby);
        coat*=1.-.061*smoothstep(.43,.93,fract((xy.y+.021)*.5))*abs(streak);
        coat*=mix(vec3(1.),vec3(.236,.274,.195),algal);
        coat*=1.-.286*tide;
     }else if(kind<1.5){
        // Transverse planks and staggered access panels on both gangways.
        float span=.2026,t=xy.x/span,i=floor(t);
        float seam=abs(fract(t+.5)-.5)*span;
        float offset=mod(i,4.)*.187;
        float joint=abs(fract((xy.y+offset)/3.926+.5)-.5)*3.926;
        float weather=texture2D(map,vec2((i+.5)/192.,xy.y*.002)).r-.5;
        float grain=texture2D(map,vec2(xy.x*.419,xy.y*.0185)).g-.5;
        float g=1.-smoothstep(.0015,.0043+fwidth(xy.x)*.63,seam);
        g=max(g,.872*(1.-smoothstep(.001,.004+fwidth(xy.y)*.84,joint)));
        coat*=1.+soft+.19*weather+.211*grain+.31*fleck;
        float clearLine=1.-smoothstep(.021,.165,fwidth(xy.x));
        coat*=1.-.642*g*nearby*clearLine;
        coat*=.68+.32*smoothstep(.021,.32,4.-abs(xy.y));
        float peg=length(vec2(fract(t+.5)*span-.094,joint-.027));
        coat*=1.-.52*(1.-smoothstep(.002,.009,peg))*nearby;
     }else if(kind<2.5){
        // Deck planking for the thrust stage. UVs follow the long boards.
        float t=xy.y/.132;
        float gap=min(fract(t),1.-fract(t))*.132;
        float board=texture2D(map,vec2(xy.x*.003,(floor(t)+.5)/192.)).r-.5;
        float grain=texture2D(map,xy*vec2(.019,.449)).g-.5;
        coat*=1.+.728*soft+.29*board+.21*grain+.341*fleck;
        float clearLine=1.-smoothstep(.019,.128,fwidth(xy.y));
        coat*=1.-.527*(1.-smoothstep(.001,.004+fwidth(xy.y)*.697,gap))*nearby*clearLine;
     }else if(kind<3.5){
        // Pale sandblasted stone steps, black nosings and shadow at riser.
        float edge=min(xy.y,1.-xy.y);
        coat*=1.+soft+.586*fleck;
        coat*=.761+.239*smoothstep(.024,.183,1.-xy.y);
        coat+=.114*(1.-smoothstep(.012,.024,xy.y));
        coat*=1.-.462*(1.-smoothstep(.001,.004+fwidth(xy.y),edge))*nearby;
     }else if(kind>4.5){
        float stain=texture2D(map,vec2(xy.x*.23,xy.y*.0151)).x-.5;
        float edge=abs(fract(xy.x*2.526+.5)-.5);
        coat*=1.+.337*stain+.441*fleck+soft;
        coat*=.73+.27*smoothstep(.043,.298,xy.y);
        coat*=1.-.168*(1.-smoothstep(.009,.033+fwidth(edge),edge));
     }else{
        // White-oak backrests and seats have narrow gaps and dark screw
        // pairs. Model the bent silhouette, shade the small laminae.
        float t=xy.y*5.;
        float gap=min(fract(t),1.-fract(t));
        float board=texture2D(map,vec2(xy.x*.015,(floor(t)+.5)/192.)).r-.5;
        float grain=texture2D(map,xy*vec2(.013,.227)).g-.5;
        float outer=min(xy.x,1.-xy.x);
        coat*=1.+soft+.28*board+.212*grain+.34*fleck;
        float clearLine=1.-smoothstep(.069,.723,fwidth(t));
        coat*=1.-.678*(1.-smoothstep(.01,.045+fwidth(t)*.527,gap))*nearby*clearLine;
        coat*=1.-.448*(1.-smoothstep(.002,.009+fwidth(outer),outer))*nearby;
        coat*=1.-.432*(1.-smoothstep(.009,.026,length(vec2((outer-.052)*1.81,(gap-.37)*.187))))*nearby*clearLine;
     }
     diffuseColor.rgb*=coat;
   `)
 }
 const deck=mat(top,'Little Island · lawns, granite and unit pavers')
 const lawnScan=k.shared?.grassScan
 deck.customProgramCacheKey=()=>'pier55.turf.7.'+Number(!!lawnScan)
 deck.onBeforeCompile=s=>{
   s.uniforms.liSpeck={value:grain}
   if(lawnScan){
     Object.assign(s.uniforms,{liLawn:{value:lawnScan.color},liNF:{value:lawnScan.normal},liN:{value:lawnScan.noise}})
     s.fragmentShader='uniform sampler2D liLawn,liNF,liN;\n'+(window.CityLawnNap||'')+s.fragmentShader
   }
   s.vertexShader='varying vec3 liLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nliLocal=position;')
   s.fragmentShader='uniform sampler2D liSpeck;\nvarying vec3 liLocal;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 yard=(vec2(vMapUv.x,1.-vMapUv.y)-.5)*98.;
     vec3 n1=texture2D(liSpeck,yard*.00296).rgb;
     vec3 n2=texture2D(liSpeck,yard*.0721).rgb;
     vec3 n3=texture2D(liSpeck,yard*.678).rgb;
     float crown=dot(n1-.5,vec3(.114,.098,.062));
     float grit=dot(n3-.5,vec3(.39,.327,.21));
     float lawn=smoothstep(.008,.051,diffuseColor.g-diffuseColor.r);
     float paver=smoothstep(.07,.104,diffuseColor.r-diffuseColor.g);
     float fine=1.-smoothstep(15.,48.,length(vViewPosition));
     vec3 stone=diffuseColor.rgb*(1.+crown+grit*.63+.156*(n2.r-.5));
     // The individual small stone setts follow concentric, slightly
     // asymmetric contours radiating outwards from the Play Ground.
     vec2 p=yard-vec2(21.,-26.);
     float a=atan(p.x,p.y),r=length(p)*(.99+.042*cos(3.*a)+.029*sin(a)+.014*cos(5.*a));
     float band=r/.103;
     float ink=(1.+mod(floor(band),7.))*.003;
     float col=a*floor(max(.01,band)*5.16)/6.283185+ink+.521*mod(floor(band),2.);
     vec2 joint=abs(fract(vec2(col,band)+.5)-.5);
     float gap=min(joint.x,joint.y);
     float seam=1.-smoothstep(.008,.048+fwidth(gap)*.81,gap);
     float shade=texture2D(liSpeck,(floor(vec2(col,band))+.5)/192.).x-.5;
     stone*=1.+fine*(shade*.322-seam*.531)*paver;
     float saw=abs(fract((yard.x+yard.y*.472)/3.911+.5)-.5);
     stone*=1.-.442*(1.-smoothstep(.00063,.0016+fwidth(saw),saw))*fine*(1.-paver);
     float stripe=.042*sin(yard.y*1.893+yard.x*.26);
     float shrub=1.-smoothstep(.139,.214,diffuseColor.r);
     vec3 grass=diffuseColor.rgb*(1.+stripe+2.47*crown+.57*(n2.x-.5)+grit*.979);
     grass=mix(grass,grass*vec3(.783,.66,.52),shrub);
     vec2 plantSlope=(n3.xy-.5)*.136;
     ${lawnScan?`
     if(lawn>.003){
       vec2 u=yard*.337+n1.xy*.207;
       vec2 v=mat2(.799,.601,-.601,.799)*yard*.47+n2.yz*.041;
       vec3 cut=mix(texture2D(liLawn,u).rgb,texture2D(liLawn,v).rgb,.248+.458*n1.r);
       vec2 cutSlope=texture2D(liNF,u).xy-.5+(texture2D(liNF,v).xy-.5)*.597;
       cut*=mix(vec3(.524,1.079,.813),vec3(.859,1.163,.863),n1.z);
       ${window.CityLawnNap?`ctNap(liN,yard,cameraPosition.xz-liLocal.xz,vec2(length(dFdx(yard)),
             length(dFdy(yard))),vec2(.966,.259),.7,.81,cut,cutSlope);`:''}
       grass=mix(cut*(1.+stripe),grass*.81,.113+.659*shrub);
       plantSlope=mix(plantSlope,cutSlope*.57,lawn);
     }`:''}
     diffuseColor.rgb=mix(stone,grass,lawn);
   `).replace('#include <normal_fragment_maps>',`
      normal=normalize(normal+mat3(viewMatrix)*vec3(plantSlope.x,0.,plantSlope.y));
   `)
 }
 const zinc=new T.MeshStandardMaterial({map:grain,color:0x898e91,roughness:.476,metalness:.183})
 zinc.name='Little Island · brushed stainless steel'
 zinc.customProgramCacheKey=()=>'pier55.zinc.2'
 zinc.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 lWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlWorld=position;')
   s.fragmentShader='varying vec3 lWorld;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     float liEdge=abs(fract(lWorld.y*5.011+.5)-.5);
     float liScore=(1.-smoothstep(.008,.015+fwidth(lWorld.y)*3.6,liEdge));
     vec2 liCoord=vec2((lWorld.x+lWorld.z)*.019,lWorld.y*1.827);
     vec3 liWipe=texture2D(map,liCoord).rgb;
     vec3 liTint=texture2D(map,vec2(liCoord.y*.006,liCoord.x*.316)).rgb;
     diffuseColor.rgb*=1.+.425*(liWipe.r-.5)+.194*(liTint.r-.5)-.169*liScore;
   `).replace('#include <opaque_fragment>',`
     vec3 dir=inverseTransformDirection(reflect(normalize(-vViewPosition),normal),viewMatrix);
     float sky=smoothstep(-.12,.372,dir.y+.043*liTint.z);
     vec3 band=mix(vec3(.18,.13,.11),vec3(.743,.889,.978),sky);
     float horizon=max(0.,1.-abs(dir.y-.079)*4.);
     outgoingLight=outgoingLight*.681+band*.456+.083*horizon*liWipe;
     #include <opaque_fragment>
   `)
 }
 const optical=[0,1].map(id=>{
   const map=k.tex(384,384,g=>{
     g.fillStyle='#eaece9';g.fillRect(0,0,384,384)
     g.translate(192,192)
     if(!id){
       for(let i=0;i<14;i++){
         const t=i/13
         g.fillStyle=i%2?'#f9f8f3':'#141719'
         g.beginPath();g.arc(0,55-101*t,129-119*t,0,2*pi);g.fill()
       }
     }else{
       g.fillStyle='#101315'
       for(let j=0;j<13;j++){
         g.beginPath();g.moveTo(0,0)
         for(let h=0;h<2;h++)for(let i=0;i<=36;i++){
           const l=h?1-i/36:i/36,r=l*185,t=(j+h*.5)*pi*2/13+1.966*Math.sqrt(l)
           g.lineTo(r*cos(t),r*sin(t))
         }
         g.closePath();g.fill()
       }
     }
   })
   const m=new T.MeshStandardMaterial({map,roughness:.59,side:T.FrontSide})
   m.name='Little Island · rotating disc'
   return m
 })
 // Kiosk wraps, menus and timber wayfinding boards share one atlas.
 const letterSheet=k.tex(1024,1024,g=>{
   const c=['#356d3d','#25565c','#324d78']
   const paint=k.rng(14121)
   const letters=(label,x,y,size,color,align='left',w=480,font='Arial')=>{
      g.font='bold '+size+'px '+font;g.fillStyle=color;g.textAlign=align;g.fillText(label,x,y,w)
   }
   const stall=[
     ['BITES & SIPS','PARK FAVORITES','Hot Dog','Grilled Cheese','Garden Sandwich','Harvest Salad','Fruit Cup','Fresh Lemonade','Iced Coffee','Sparkling Water'],
     ['LITTLE TREATS','ICE CREAM','Vanilla Bean','Dark Chocolate','Strawberry','Rainbow Ice','Soft Pretzel','Coffee & Tea','Lemon Ice','Cold Brew'],
     ['THE BAR','ON THE HUDSON','Brooklyn Lager','Pale Ale','Cider','Rosé','Sparkling White','Lemon Spritz','Ginger Soda','Mineral Water']
   ]
   for(let n=0;n<3;n++)k.phases(function concessions(){
     const a=stall[n],base=n*256
     g.save();g.translate(0,base)
     g.fillStyle=c[n];g.fillRect(0,0,512,256)
     g.fillStyle='#ede9e0';g.fillRect(512,0,512,256)
     const tones=['#6d94b9','#68b298','#456984','#a4ca7c','#dcaf45','#a784b4','#d67e80']
     for(let i=0;i<26;i++){
       const x=535+56*(i%9)+(i>=9&&i<18?23:0),y=34+79*Math.floor(i/9)+paint()*13
       g.save();g.translate(x,y);g.rotate(paint()*1.3-.65)
       g.fillStyle=tones[(i*3+n)%7];g.beginPath()
       g.moveTo(0,-31);g.bezierCurveTo(17,-24,37,-13,19,5)
       g.bezierCurveTo(14,18,11,24,4,27);g.bezierCurveTo(-7,28,-27,16,-24,2)
       g.bezierCurveTo(-24,-11,-16,-29,0,-31);g.fill()
       g.fillStyle='#f3edd8';g.fillRect(-17,0,37,2);g.fillRect(-3,0,1.8,9)
       letters('LI',0,-5,13,'#fffbef','center',28,'Georgia')
       g.restore()
     }
     letters(a[0],21,39,31,'#fffce8')
     letters(a[1],497,36,13,'#f3df8b','right')
     g.fillStyle='#eeedd9';g.fillRect(21,54,476,1.3)
     for(let i=0;i<8;i++){
       const x=21+246*Math.floor(i/4),y=86+39*(i%4)
       letters(a[i+2],x,y,14.4,'#fffbea','left',181)
       letters(String(4+(i*n+7-i)%9),x+214,y,14,'#e4e1a3','right')
       g.fillStyle='#edf7db77';g.fillRect(x,y+11,215,.8)
     }
     letters('Little Island',22,244,18,'#f9efcf','left',121,'Georgia')
     letters('HUDSON RIVER PARK',497,244,12,'#ece7cd','right')
     g.restore()
   })
   k.phases(function wayfinding(){
     const labels=[['THE AMPH','MAIN LAWN'],['THE GLADE','SOUTH BRIDGE'],['NORTH BRIDGE','THE PLAY GROUND'],['OVERLOOK','HUDSON RIVER'],['LITTLE ISLAND','HUDSON RIVER PARK'],['WATER','REFILL STATION'],['COMPOST','FOOD SCRAPS'],['RECYCLING','PAPER & CANS']]
     for(let i=0;i<labels.length;i++){
       const x=(i%4)*256,y=768+128*Math.floor(i/4)
       g.fillStyle=i<4?'#522c1c':i===4?'#46423b':'#424845'
       g.fillRect(x,y,256,128)
       for(let j=0;j<467;j++){
         g.fillStyle=j%2?'#e3b08a0e':'#20190e12'
         g.fillRect(x+paint()*252,y+paint()*111,1.7,14)
       }
       letters(labels[i][0],x+128,y+56,i===4?26:22,'#fffbea','center',211)
       letters(labels[i][1],x+128,y+88,16,'#f1eee2','center',206)
       if(i<4){
          g.fillStyle='#ffe8c7';g.fillRect(x+24,y+18,21,2.6)
          g.beginPath();g.moveTo(x+20,y+19);g.lineTo(x+29,y+13);g.lineTo(x+29,y+26);g.fill()
       }
     }
   })
 })
 const graphics=new T.MeshStandardMaterial({map:letterSheet,roughness:.69})
 graphics.name='Little Island · wayfinding and concessions'
 const data={graphics,zinc,optical,finish,deck,arch:mat(atlas,'Pier 55 · portals and plantings',.37),
   plant(x,z){return marks[Math.floor((z+49)*4)*392+Math.floor((x+49)*4)]||0}}
 // Retain only completed textures if a rapid jump cancels this build.
 k.phases(()=>cache.set(k.shared,data))
 return data
}
function build(k,b,lod=0){
 const T=k.T,near=lod===0,far=lod===2,rand=k.rng(57186)
 const {deck,arch,plant,finish,optical,zinc,graphics}=resources(k),put=k.box,white=0xffffff,steel=0x4b4641,bronze=0x744b34
 let pos=[],uv=[],idx=[],colors=[],tints=new Map()
 const coord=(x,z,h=0)=>[x,surface(x,z)+h,z]
 function quad(a,b,c,d,i=0,tone=white,u=1,y0=0,y1=1){
   let j=pos.length/3,C=tints.get(tone)
   if(!C){C=new T.Color(tone);tints.set(tone,C)}
   pos.push(...a,...b,...c,...d)
   for(let q=0;q<4;q++)colors.push(C.r,C.g,C.b)
   if(i<0)for(let p of [a,b,c,d])uv.push((p[0]+49)/98,(49-p[2])/98)
   else{
    if(i===0){y0=.09;y1=.36}
    if(i===8){i=0;y0=.51;y1=1}
    const U=(i%4+.01)/4,V=1-(Math.floor(i/4)+.01)/2
    uv.push(U,V-y1*.49,U+u*.245,V-y1*.49,U+u*.245,V-y0*.49,U,V-y0*.49)
   }
   if((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0)idx.push(j+2,j+1,j,j+3,j+2,j)
   else idx.push(j,j+1,j+2,j+2,j+3,j)
 }
 function panel(a,b,h,i=0,tone=white,u=1){
  quad(a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],i,tone,u)
 }
 function submit(m){
   const geo=new T.BufferGeometry()
   for(let [n,a,d] of [['position',pos,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(n,new T.Float32BufferAttribute(a,d))
   geo.setIndex(idx);k.add(geo,m);geo.dispose()
   pos=[];colors=[];idx=[];uv=[]
 }
 function beam(a,b,w,h,tone){
   let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
   put(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,w,h,Math.hypot(x,y,z),tone,Math.atan2(x,z),-Math.atan2(y,Math.hypot(x,z)))
 }
 const shift=(p,n)=>[p[0],p[1]+n,p[2]]
 function rail(a,b,hand=true){
   panel(a,b,1.14,2,white,clamp(Math.hypot(b[2]-a[2],b[0]-a[0])/6,.16,1))
   if(near&&hand)beam(shift(a,1.14),shift(b,1.14),.094,.062,0x825835)
 }
 const signPlane=new T.PlaneGeometry(),placement=new T.Matrix4(),scale=new T.Vector3()
 function print(n,x,y,z,w,h,a=0){
   const sx=n<6?512:256,sy=n<6?256:128
   const u=n<6?n%2*512:(n-6)%4*256,v=n<6?Math.floor(n/2)*256:768+Math.floor((n-6)/4)*128
   for(let i=0;i<4;i++){
      signPlane.attributes.uv.setXY(i,(u+2+(i%2)*(sx-4))/1024,1-(v+2+(i<2?0:sy-4))/1024)
   }
   k.add(signPlane,graphics,placement.makeRotationY(a).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 function loadSkin(geo,material,pos,uv,colors,idx){
   for(const [name,buffer,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(name,new T.Float32BufferAttribute(buffer,n))
   geo.setIndex(idx);k.add(geo,material);geo.dispose()
 }
 // Procedural materials have metric UVs. Positive bands encode the
 // finish, leaving the deck maps local and independent of the city origin.
 const data=[],suv=[],rgb=[],ix=[],tint=new T.Color()
 function skin(a,b,c,d,kind,col,u=0,v=0,U=1,V=1){
   const n=data.length/3
   tint.set(col)
   for(const p of [a,b,c,d]){
     data.push(...p)
     rgb.push(tint.r,tint.g,tint.b)
   }
   const t=kind*128
   suv.push(t+u,v,t+U,v,t+U,V,t+u,V)
   if((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0)ix.push(n+2,n+1,n,n+3,n+2,n)
   else ix.push(n,n+1,n+2,n+2,n+3,n)
 }
 function finishSkin(){
   if(!data.length)return
   loadSkin(new T.BufferGeometry(),finish,data,suv,rgb,ix)
   data.length=suv.length=rgb.length=ix.length=0
 }
 function guest(x,z,yaw,y,seat=.453,role='view',turn=0){
   const s=k.frame().elements
   ;(k.parent.userData.diners??=[]).push([s[12]+s[0]*x+s[8]*z,s[14]+s[2]*x+s[10]*z,Math.atan2(s[8],s[10])+yaw,s[13]+y,seat,false,turn,false,role])
 }
 function pipe(a,b,r,c=0x292a2a,n=6){k.rod(...a,...b,r,c,n)}
 function wire(a,b,sag,r,c,lanes=11){
   const point=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-4*t*(1-t)*sag,mix(a[2],b[2],t)]
   for(let j=0;j<lanes;j++)beam(point(j/lanes),point((j+1)/lanes),r,r,c)
   return point
 }
 function detailRail(a,b,dia=.019){
   pipe(shift(a,.941),shift(b,.941),dia*1.4)
   for(const p of [a,b]){
     pipe(shift(p,-.055),shift(p,.944),dia)
     pipe(p,shift(p,.056),dia*2.35,0x3e3e37)
   }
 }
 function hill(){
   const n=near?1:far?5:2.8,xs=[],zs=[]
   for(let x=-49;x<48.6;x+=n){xs.push(x);zs.push(x)}
   xs.push(49);zs.push(49)
   if(!near){
    for(let [A,q] of [[xs,26],[xs,31],[zs,13],[zs,21]])if(!A.some(v=>Math.abs(v-q)<1e-3))A.push(q)
    xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b)
   }
   // Reuse the shared edge of successive profile columns. Four calls
   // to height() per quad otherwise dominate the island's close pass.
   const column=x=>zs.map(z=>[x,gradeLevel(x,z),z])
   let left=column(xs[0])
   const step=near?7:18
   for(let a=0;a<xs.length-1;a+=step)k.phases(function grade(){
     for(let j=a;j<Math.min(xs.length-1,a+step);j++){
       const right=column(xs[j+1]),u=(xs[j]+xs[j+1])/2
       for(let i=0;i<zs.length-1;i++){
         let v=(zs[i]+zs[i+1])/2
         if(u>26&&u<31&&v>13&&v<21)continue
         // The mesh diagonal is (x+1,z) to (x,z+1) as in surface().
         quad(right[i],left[i],left[i+1],right[i+1],-1)
       }
       left=right
     }
     submit(deck)
   })
   k.phases(rim)
 }
 function rim(){
   for(let d=0;d<4;d++){
    const edge=t=>d===0?[t,-49]:d===1?[49,t]:d===2?[t,49]:[-49,t]
    const steps=far?28:near?98:49
    const values=Array.from({length:steps+1},(_,j)=>mix(-49,49,j/steps))
    if(!d)for(const t of [4,12])if(!values.includes(t))values.push(t)
    values.sort((a,b)=>a-b)
    for(let i=0;i<values.length-1;i++){
     const l=values[i],r=values[i+1],c=(l+r)/2
     if(!d&&c>=4&&c<=12)continue
     const a=coord(...edge(l)),b=coord(...edge(r))
     const wing=d===3&&c> -35.66&&c<.03
     panel(a,b,wing?-1.525:-.761,1,0xbfb6a8)
     if(far)continue
     const normal=d===0?[0,-1]:d===1?[1,0]:d===2?[0,1]:[-1,0]
     // Weathering-steel pickets rise and fall a little above the rim.
     // Closer spacing at each overlook, low enough for an open view.
     if(near){
       const n=wing?5:4
       for(let j=0;j<n;j++){
          const t=mix(l,r,(j+.5)/n),[x,z]=edge(t)
          const y=surface(x,z)
          const h=wing?1.085:1.169+.164*sin(.91*t)+.121*rand()
          const X=x-normal[0]*.099,Z=z-normal[1]*.099
          const tone=[0x7f4932,0x945039,0x713d28,0x82452c][Math.floor(rand()*4)]
          if(j%2||k.eco)put(X,y+h*.5-.071,Z,.079,h+.193,.082,tone,d*.5*pi)
          else pipe([X,y-.131,Z],[X,y+h,Z],.047,tone,5)
       }
       if(!wing)beam(shift(a,.337),shift(b,.337),.03,.067,0x463632)
     }else rail(a,b,false)
     if(!near||wing||d===1&&c>11&&c<23||d===2&&c>9&&c<23)continue
     for(let t=0;t<2;t++){
       const [x,z]=edge(l+rand()*(r-l)),Y=surface(x,z)
       const size=.63+.68*rand(),X=x-normal[0]*.471,Z=z-normal[1]*.471
       const f=(h,y,v)=>[X+normal[0]*v+h*normal[1],Y+y,Z+normal[1]*v-h*normal[0]]
       panel(f(-.64,-.17,0),f(.64,-.17,0),size,rand()>.6?5:6)
       if(rand()>.32)panel(f(-.766,-.427-size*.357,.968),f(.766,-.427-size*.357,.968),1.19,4,0xbac587)
     }
    }
   }
   if(far)return
   // Only the ends are capped. The visitor can look out at the river
   // between columns all the way through the undercroft.
   for(let z of [13,21])for(let x=26;x<31;x++){
     const h=height(x,z),H=height(x+1,z)
     quad([x,south(x)-.31,z],[x+1,south(x+1)-.31,z],[x+1,H,z],[x,h,z],1,0x998b73)
   }
   for(let z=13;z<21;z++){
     const a=coord(31,z),b=coord(31,z+1)
     panel(a,b,-.766,1,0xd7d4c8)
     if(near)for(let j=0;j<5;j++){
       const Y=surface(31,z+j/5)
       pipe([31.067,Y-.087,z+j/5],[31.067,Y+1.166,z+j/5],.046,0x7c4225,5)
     }
   }
   // Shadowed joints of the structural slab behind the tulips.
   for(let i=0;i<4;i++){
     const x=31+i*4.5,y=height(x,17)-.514,Y=height(x+4.5,17)-.514
     quad([x,y,12.86],[x+4.5,Y,12.86],[x+4.5,Y,21.14],[x,y,21.14],1,0x736f66)
   }
 }
 // Nearest-site partition of surveyed planter centers, trimmed at the edges
 // of the undercroft, bridge cut and amphitheater. Each seam is a petal.
 function cell(x,z){
   let a=Math.max(x-5.12,-49.88),b=Math.min(x+5.12,49.88),c=Math.max(z-5.12,-49.88),d=Math.min(z+5.12,49.88)
   if(x>30&&z>9.6&&z<24)a=Math.max(a,31.033)
   if(x>30&&z<13)d=Math.min(d,16.992)
   if(x>30&&z>21)c=Math.max(c,17.008)
   let poly=[[a,c],[b,c],[b,d],[a,d]]
   for(const [u,v] of tulips){
     let dx=u-x,dz=v-z,q=(dx*dx+dz*dz)*.5
     if(q===0||q>108)continue
     let out=[]
     for(let i=0,j=poly.length-1;i<poly.length;j=i++){
       let A=poly[j],B=poly[i],f=(A[0]-x)*dx+(A[1]-z)*dz-q,g=(B[0]-x)*dx+(B[1]-z)*dz-q
       if((f<0)!==(g<0))out.push([mix(A[0],B[0],f/(f-g)),mix(A[1],B[1],f/(f-g))])
       if(g<0)out.push(B)
     }
     poly=out
   }
   return poly
 }
 function tulip(x,z){
   const poly=cell(x,z)
   const opening=x>30&&z>9.6&&z<24
   const crown=surface(x,z)
   let base=Math.max(.705,(opening?9.71:crown)-5.036)
   const boundary=Math.min(49-Math.abs(x),49-Math.abs(z))
   const dark=opening?.959:mix(1.01,.61,ramp(1.478,11.76,boundary))
   // Build one smooth shell through the pile, radial flared surface and
   // vertical end band. At the south passage the six pots reach inward
   // almost to the centreline. Their stems stand clear of the railing.
   const profile=near?[
    [-1.37,0,.46,.677],[-.232,0,.453,.943],[-.041,0,.453,.999],
    [0,0,.468,.709],[.063,.003,.465,.981],[.179,.045,.47,.931],
    [.318,.199,.465,.872],[.468,.511,.466,.856],[.591,.811,.464,.904],
    [.666,.947,.461,.974],[.721,.991,.455,1.024],[.78,.999,.453,1.018],
    [.985,.999,.45,.947],[1,.992,.45,.875]
   ]:[[-1.37,0,.457,.772],[0,0,.457,.942],[.303,.168,.457,.826],[.66,.961,.454,.941],[1,.997,.45,.989]]
   const knots=[],split=near?3:1
   for(let j=0;j<poly.length;j++){
     const [u,v]=poly[j],[U,V]=poly[(j+1)%poly.length]
     const d=Math.hypot(u-U,v-V)
     if(d<.002)continue
     for(let a=0;a<split;a++){
       const t=a/split,p=mix(u,U,t),q=mix(v,V,t)
       const dx=p-x,dz=q-z,len=Math.hypot(dx,dz)||1
       const edge=Math.max(Math.abs(p),Math.abs(q))
       const h=surface(clamp(p,-48.967,48.967),clamp(q,-48.967,48.967))
       // A path landing may be appreciably below the original hill.
       // Fit the concrete to that final cut, including the bottom of
       // the stair and the low return around the west abutment.
       const drop=opening?.372:mix(near?1.078:1.247,.121,ramp(47.103,49,edge))
       const top=h-drop-(p< -33&&q< -37&&q> -46?.829:0)
       base=Math.min(base,Math.max(.679,top-.996))
       knots.push([p,q,dx/len,dz/len,top,j+t])
     }
   }
   if(knots.length<3)return
   tint.set(rand()<.45?0xe8e5dc:0xe2dfd6)
   const offset=data.length/3,n=knots.length+1
   for(let i=0;i<profile.length;i++){
     const [t,f,r,c]=profile[i]
     for(let j=0;j<n;j++){
       const [p,q,dx,dz,top,u]=knots[j%knots.length]
       const X=mix(x+dx*r,p,f),Z=mix(z+dz*r,q,f)
       const y=t===-1.37?-1.37:t<0?base+t:mix(base,top,t)
       const light=c*dark*(.77+.23*ramp(.128,.851,t))*(.973+.041*sin(x+z*1.037))
       data.push(X,y,Z)
       suv.push(j===n-1?poly.length:u,y-base)
       rgb.push(tint.r*light,tint.g*light,tint.b*light)
       if(i>0&&j>0){
         const l=offset+n*i+j
         ix.push(l-n-1,l-1,l,l-n-1,l,l-n)
       }
     }
   }
 }
 function substructure(){
   const stride=far?35:near?10:23
   for(let i=0;i<tulips.length;i+=stride)k.phases(function pods(){
     for(const [x,z] of tulips.slice(i,i+stride)){
       if(far&&Math.abs(x)<41&&Math.abs(z)<41)continue
       tulip(x,z)
     }
     finishSkin()
   })
   if(!far)k.phases(piles)
 }
 function piles(){
   // Cylinder piles and shared deck beneath the central piazza and theater.
   for(let [x,z,w,d] of [[-32.4,-17.4,32.8,36.9],[3,-14,39,40],[20,-23,24,29],[13,11,25,13]]){
     put(x,3.61,z,w,.92,d,0x8b8279)
     for(let a=x-w*.5+1;a<x+w*.5;a+=7.4)for(let b=z-d*.5+1;b<z+d*.5;b+=7.4)
       put(a,1.11,b,.85,5.02,.84,0x858078)
   }
   // Old pier timber remnants in the Hudson.
   const group=(x,z,n,u,v)=>{
     for(let i=0;i<n;i++){
       let a=x+rnd(.48)+i*u,b=z+rnd(.48)+i*v
       if(rand()>.71)continue
       let h=.92+.88*rand(),d=.26+.16*rand()
       put(a,-1+h*.5,b,d,h,d,0x55483a,.46*rand())
       if(near)put(a,h-1,b,d,.061,d,0x91836b)
     }
   }
   const rnd=d=>(rand()-.5)*d
   for(let t=0;t<(near?6:2);t++)group(-46,55+t*2.24,63,2.32,-.42)
   for(let t=0;t<(near?3:1);t++)group(-54,-61+t*1.82,31,2.23,.16)
 }
 function crossing(x,z,X,Z,w,Y,n,left=1,right=1){
   const d=Math.hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d
   const point=(s,a,h=0)=>[mix(x,X,s)-v*a,mix(Y,n,s)+h,mix(z,Z,s)+u*a]
   const count=Math.ceil(d/(near?2.184:far?80:7.802))
   for(let i=0;i<count;i++){
     const a=i/count,b=(i+1)/count,dark=x===110?ramp(32.1,35.7,X+(1-b)*d)*ramp(49.2,46.15,X+(1-b)*d):0
     const tone=dark>.87?0x716e6b:dark>.45?0x7e7973:dark>.115?0x8a837a:0x918b82
     skin(point(a,-w),point(b,-w),point(b,w),point(a,w),1,tone,a*d,-w,b*d,w)
     quad(point(a,-w,-.647),point(b,-w,-.647),point(b,w,-.647),point(a,w,-.647),0,0x605d5b)
     for(const j of [-w,w]){
       const A=point(a,j),B=point(b,j)
       panel(A,B,-.663,0,0x807e77)
       if(far)continue
       if(j<0?left:right){
         rail(shift(A,.036),shift(B,.036),false)
         if(near){
           beam(shift(A,1.137),shift(B,1.137),.106,.082,0x868680)
           beam(shift(A,1.18),shift(B,1.18),.087,.011,0xb6b5aa)
           beam(shift(A,.052),shift(B,.052),.097,.081,0x565b5c)
           for(const j0 of [-.047,.047])put(...point(a+j0/d,j,.569),.035,.994,.112,0x686a67,Math.atan2(-v,u))
           put(...point(a,j,.042),.207,.093,.141,0x4a4945,Math.atan2(-v,u))
           put(...point(a,j,1.064),.156,.074,.127,0x484b46,Math.atan2(-v,u))
           if(i%2===0){
             const t=j*.986
             put(...point(a,t,1.066),.11,.039,.062,0xd0ccb8,Math.atan2(-v,u))
           }
         }
       }
       quad(A,B,point(b,j*.965,.019),point(a,j*.965,.019),0,0x6d6a63)
       if(near)beam(shift(A,-.089),shift(B,-.089),.109,.137,0xa8a6a1)
     }
     if(near&&i%4===1){
       const p=a+.581/d,h=.359/d,q=2.426
       // Flush access cover, consistent with the deck expansion spacing.
       quad(point(p-h,q-.334,.009),point(p+h,q-.334,.009),point(p+h,q+.334,.009),point(p-h,q+.334,.009),0,0x595852)
       quad(point(p-.332/d,q-.31,.013),point(p+.332/d,q-.31,.013),point(p+.332/d,q+.31,.013),point(p-.332/d,q+.31,.013),0,0x837f79)
       for(const t of [-1,1])for(const s of [-1,1])put(...point(p+t*.294/d,q+s*.272,.019),.026,.012,.026,0xb8b9b4)
     }
   }
   if(!far)for(let i=6.25;i<d;i+=11.8){
     for(let n of [-1,1]){
       const A=point(i/d,w*.65*n,-1.035)
       pipe([A[0],-1.127,A[2]],A,.456,0xaaa89e,near?11:5)
     }
     put(...point(i/d,0,-.899),v?7.8:1,.531,u?7.8:1,0x776f67)
   }
   finishSkin()
 }
 function entries(){
   crossing(110,17,26,17,4.03,landing,plaza)
   crossing(84,-73,12,-73,4,landing,3.28)
   panel([110,landing-.17,12.97],[110,landing-.17,21.03],.17)
   panel([84,landing-.17,-77],[84,landing-.17,-69],.17)
   crossing(8,-69,8,-49,4,3.28,plaza)
   put(8,2.898,-73,8,.738,8,0x756f69)
   skin([4,3.28,-77],[12,3.28,-77],[12,3.28,-69],[4,3.28,-69],1,0x928a7e,0,-4,8,4)
   finishSkin()
   if(!far){
     rail([4,3.28,-69],[4,3.28,-77])
     rail([4,3.28,-77],[12,3.28,-77])
   }
   // The Cunard arch sits on the esplanade, oblique to this gangway.
   const base=landing-.08
   if(far)return
   if(near){
     for(let z of [13.5,20.5]){
      put(102.6,south(102.6)+.77,z,.23,1.54,.23,steel)
      put(102.6,south(102.6)+1.59,z,.27,.13,.27,0xd4b588)
     }
     // Granite entrance markers and low bronze handrails.
     for(let z of [13.54,20.46]){
       put(109.82,base+.87,z,.44,1.62,.99,0x565754)
       panel([110.052,base+.91,z+.49],[110.052,base+.91,z-.49],.57,8)
       put(75.83,south(75.83)+.47,z,.28,.94,.88,0x4f4d4a)
       panel([75.99,south(75.83)+.51,z+.428],[75.99,south(75.83)+.51,z-.428],.41,8)
     }
     for(let z of [13.52,20.48]){
       for(let x=32.4;x<49;x+=4.147){
         const y=height(x,z)-.575
         put(x,y,z,.702,.124,.233,0x494648)
         put(x,y-.068,z,.613,.038,.188,0xe5e2d4)
       }
     }
   }
 }
 // Radial risers, stair nosings, and laminated white-oak backrests.
 // Each curved aisle edge stays 78 cm from the centre of the climb.
 const wingStart=-49-ax,stepHalf=.781
 function pointArc(t,r,y){
   if(t<0)return [ax+t,y,az-r]
   if(t>pi)return [ax+pi-t,y,az+r]
   return [ax+sin(t)*r,y,az-cos(t)*r]
 }
 function riserPoint(r,n){
   if(n===0)return wingStart
   if(n===1)return wingEdge
   if(n===2)return wingAisle-stepHalf
   if(n===3)return wingAisle+stepHalf
   if(n===4)return 0
   if(n<=7)return n<7?.752+(n===5?-1:1)*stepHalf/r:pi*.5-stepHalf/r
   if(n===8)return pi*.5+stepHalf/r
   if(n===9)return pi-.752-stepHalf/r
   if(n===10)return pi-.752+stepHalf/r
   return pi-riserPoint(r,15-n)
 }
 const sideAisles=new Set([0,2,5,7,9,12,14])
 function deckPoint(n,t,r,y){
   return pointArc(mix(riserPoint(r,n),riserPoint(r,n+1),t),r,y)
 }
 function theaterStep(i){
   const r=rFirst+i*rowPitch,h=plaza+i*rise
   for(let n=0;n<15;n++){
     const stair=sideAisles.has(n),rail=n===0||n===14
     const width=(riserPoint(r+.5,n+1)-riserPoint(r+.5,n))*(n>=4&&n<=10?r+.5:1)
     const count=Math.max(1,Math.ceil(width/(near?1.141:2.971)))
     const side=stair?2:1
     for(let j=0;j<count;j++){
       const q=(f,u,y)=>deckPoint(n,(j+f)/count,r+u,h+y)
       const col=[0xcabfac,0xc8c1b4,0xcdc6ba,0xcfc7bd][(j+i+n)%4]
       for(let b=0;b<side;b++){
         const u=rowPitch*b/side,v=rowPitch*(b+1)/side,y=rise*(b+1)/side
         const A=q(0,u,y),B=q(1,u,y),C=q(1,v,y),D=q(0,v,y)
         skin(A,B,C,D,3,col,0,0,1,1)
         skin(shift(A,-rise/side),shift(B,-rise/side),B,A,3,0x948a79)
         if(near&&stair){
           const E=q(0,u+.046,y+.0045),F=q(1,u+.046,y+.0045)
           quad(q(0,u+.021,y+.0045),q(1,u+.021,y+.0045),F,E,0,0xe1d8c6)
           if(b===0&&j===0&&n>0)quad(q(0,u,y),q(0,v,y),q(0,v,rise),q(0,u,rise),0,0x8c847b)
           if(b===0&&j===count-1&&n<14)quad(q(1,u,y),q(1,v,y),q(1,v,rise),q(1,u,rise),0,0x8c847b)
         }
       }
       if(stair)continue
       const y=rise+.443,tone=[0xc5aa87,0xcbb797,0xc1a883,0xcbb398,0xb89e80][(n*3+i+j)%5]
       const face=(a,Y,b,H,t,c=tone)=>skin(q(0,a,Y),q(1,a,Y),q(1,b,H),q(0,b,H),t,c)
       face(.403,y,.784,y-.031,4)
       face(.407,y-.062,.403,y,3,0x8b6e50)
       face(.788,y-.025,.858,y+.392,4)
       if(!near)continue
       face(.835,y+.386,.907,y+.393,3,0xd2bda1)
       face(.84,y-.042,.907,y+.393,4,0xa28a6b)
       face(.787,y-.028,.843,y-.054,3,0x704d37)
       face(.407,y-.062,.818,y-.075,3,0x654932)
       if(!k.eco||j%2===0||count===1){
         const f=j===0?.084:1-.117
         const A=q(f,.686,rise-.009),B=q(f,.703,y-.057),C=q(f,.923,y+.377)
         beam(A,B,.045,.058,0x48372d)
         beam(q(f,.432,y-.085),q(f,.879,y-.104),.039,.038,0x4e392b)
         beam(q(f,.87,y-.084),C,.033,.041,0x443930)
       }
       // Each row has an open passage along the fronts of the seats.
       if((n*53+j*17+i*31)%23===6||n===1&&j===1&&i===4){
         const [x,Y,z]=q(.5,.61,rise)
         const a=clamp(mix(riserPoint(r,n),riserPoint(r,n+1),(j+.5)/count),0,pi)
         guest(x,z,-a,Y,.436,'view',.136*cos(n+j))
       }
     }
     if(!stair||!near)continue
     const sides=rail?[n===0?.949:.051]:[.058,.942]
     for(const t of sides){
       const at=(r,y)=>deckPoint(n,t,r,y)
       const A=at(r,h+1.083),B=at(r+rowPitch,h+rise+1.083)
       pipe(A,B,.029,0x36322d)
       if(i%2===0)pipe(at(r+.12,h+.137),at(r+.12,h+1.135),.018)
       if(i===0||i===rows-1){
         const low=i===0,s=low?-1:1,H=low?h:h+rise,u=low?r:r+rowPitch
         const D=at(u+s*.258,H+1.083),E=at(u+s*.346,H+.996)
         pipe(low?A:B,D,.029)
         pipe(D,E,.029)
         pipe(E,at(u+s*.346,H+.002),.022)
       }
     }
   }
   finishSkin()
 }
 function theaterFloor(){
   // The full stage width extends to the Hudson. The planks run along
   // the thrust, with the three banks of seats enclosing a low apron.
   const L=az-rFirst,R=az+rFirst
   skin([-49,plaza,L],[ax,plaza,L],[ax,plaza,R],[-49,plaza,R],2,0xb09f8d,0,0,49+ax,2*rFirst)
   const count=near?54:24
   for(let i=0;i<count;i++){
     const A=pointArc(i*pi/count,rFirst+.011,plaza),B=pointArc((i+1)*pi/count,rFirst+.011,plaza)
     const C=[ax,plaza,B[2]],D=[ax,plaza,A[2]]
     skin(D,A,B,C,2,0xae9c87,49+ax,A[2]-L,49+(A[0]+B[0])*.5,B[2]-L)
   }
   for(let n=0;n<15;n++){
     const count=n<4||n>10?2:near?10:4
     for(let j=0;j<count;j++){
       const q=(t,r)=>deckPoint(n,(j+t)/count,r,bowl(rLast)+.006)
       const A=q(0,rLast),B=q(1,rLast),C=q(1,rLast+1.928),D=q(0,rLast+1.928)
       skin(A,B,C,D,3,0xc1b7a3)
       panel(D,C,-.309,0,0x817669)
       if(n===0||n===14)continue
       const t=(j+.215)/count
       if(near&&n%2===0&&j%4===1){
         const p=deckPoint(n,t,rLast+.102,bowl(rLast))
         pipe(p,shift(p,1.062),.023)
       }
     }
   }
   if(near){
     for(const z of [L+.297,R-.297])for(let i=0;i<5;i++){
       const x=-47.535+i*2.246
       put(x,plaza+.005,z,.441,.007,.317,0x51483e)
       put(x,plaza+.012,z,.408,.009,.284,0x716658)
       for(const j of [-1,1])put(x+j*.159,plaza+.019,z,.039,.013,.055,0x363432)
     }
     // The stage terminates in a removable guard and recessed light wells.
     for(let i=0;i<7;i++){
       const z=mix(L+.566,R-.566,i/6)
       put(-48.583,plaza+.127,z,.367,.226,.511,0x2c2927,-.119)
       put(-48.397,plaza+.133,z,.017,.167,.413,0x1e1e1f,-.119)
     }
   }
   finishSkin()
 }
 function lightHead(x,y,z,a,small){
   k.group(x,y,z,a,()=>{
     const l=small?.148:.227,w=small?.193:.304
     put(0,-.147,0,w,.044,l*.967,0x373431)
     for(const j of [-1,1])put(j*w*.477,-.267,0,.031,.268,.086,0x322f2d)
     k.rod(0,-.249,-l*.61,0,-.374,l*.569,w*.44,0x242428,6)
     k.rod(0,-.374,l*.571,0,-.389,l*.662,w*.355,0x827b6b,6)
   })
 }
 function theaterBooth(){
   const y=bowl(rLast),x=-20.241
   put(x,y+1.432,az,1.689,3.061,5.372,0x663a26)
   put(x,y+2.941,az,1.793,.099,5.439,0x492f1e)
   put(x-.872,y+1.613,az,.081,1.083,4.28,0x24292a)
   if(!near)return
   for(let s of [-1,1]){
     for(let i=0;i<44;i++){
       const z=az-2.599+i*.121
       const cut=s<0&&Math.abs(z-az)<2.161
       for(const [u,h] of cut?[[.486,1.076],[2.541,.78]]:[[1.41,3.022]])
         put(x+s*.871,y+u,z,.065,h,.095,i%3?0x884b30:0x995e40)
     }
     for(let i=0;i<14;i++)put(x-.81+i*.122,y+1.412,az+s*2.711,.107,3.03,.059,i%2?0x8e5834:0x9c5e34)
     put(x-.914,y+1.627,az+s*.998,.021,.981,1.923,0x31393e)
     if(s>0)put(x-.949,y+1.098,az,.194,.043,4.269,0x493c31)
   }
   const posts=[]
   for(const angle of [-6.238,0,.683,pi-.683,pi,pi+6.238]){
     const p=pointArc(angle,rLast+2.229,0),[u,,v]=p,Y=surface(u,v),H=y+5.871
     posts.push([u,H-.328,v])
     pipe([u,Y-.062,v],[u,H,v],.128,0x82412a,8)
     pipe([u,Y-.032,v],[u,Y+.684,v],.164,0x5d514a,8)
     for(let j=0;j<2;j++){
       const a=clamp(angle,0,pi),h=H-.715-j*1.004
       const at=d=>[u+cos(a)*d,h,v+sin(a)*d]
       pipe(at(-.935),at(.935),.041)
       for(let s of [-1,1]){
         const q=at(s*.779)
         pipe(q,[u,h+.459,v],.013)
         lightHead(...q,-a,false)
       }
     }
   }
   for(let [l,r] of [[0,5],[1,4],[2,3]]){
     const point=wire(posts[l],posts[r],.999,.014,0x303132,16)
     for(let i=1;i<6;i++){
       const p=point(i/6)
       lightHead(...p,Math.atan2(ax-p[0],az-p[2]),true)
     }
   }
   // The off-centre stage access leaves the camera line to the river open.
   for(let s of [-1,1]){
     const z=az+s*(rLast+2.683),X=-41.12
     for(let j of [-1,1])pipe([X+j*2.28,y-.183,z],[X+j*2.28,y+2.611,z],.077,0x784026)
     for(let j=0;j<15;j++)put(X+(j-7)*.333,y+2.627,z,.281,.155,1.816,j%3?0x914926:0x7a4026)
   }
 }
 function amphitheater(){
   if(far)return
   k.phases(theaterFloor)
   for(let i=0;i<rows;i+=2)k.phases(function galleryRows(){theaterStep(i);theaterStep(i+1)})
   k.phases(theaterBooth,glade)
 }
 function glade(){
   const end=7.972,N=near?54:32
   const polar=(a,r,y)=>[gx+cos(a)*r,y,gz+sin(a)*r]
   const pad=(a,r,y)=>{const p=polar(a,r,y);p[2]=Math.min(48.928,p[2]);return p}
   const ranges=[[-pi,-1.386,9],[-1.386,-.805,6],[-.805,.805,near?17:9],[.805,1.386,6],[1.386,pi,9]]
   for(const [a,b,m] of ranges)for(let j=0;j<m;j++){
     const t=mix(a,b,j/m),T=mix(a,b,(j+1)/m)
     const A=polar(t,gr,gy),B=polar(T,gr,gy)
     skin([gx,gy,gz],A,B,[gx,gy,gz],3,0xbfb29b)
     for(let i=0;i<3;i++){
       const r=gr+i*gPitch,R=i===2?end:r+gPitch
       const c=ramp(1.386,.805,Math.abs(t)),C=ramp(1.386,.805,Math.abs(T))
       const h=gy+gRise*(i+1)
       const y=mix(gy,h,c),Y=mix(gy,h,C)
       const l=pad(t,r,y),L=pad(T,r,Y),q=pad(t,R,y),Q=pad(T,R,Y)
       skin(l,L,Q,q,3,0xb9b09e)
       if(c+C<.002)continue
       skin(shift(l,-gRise*c),shift(L,-gRise*C),L,l,3,0x908476)
       if(a!==-.805)continue
       // Chunky hand-shaped log seats sit directly on the stone tiers.
       const P=(u,v,e)=>pad(mix(t,T,u),r+v,h+e)
       const alpha=(j+2*i)%4,col=[0xb28b63,0xac865c,0xbf9668,0xaa764b][alpha]
       skin(P(.009,-.028,.063),P(.991,-.028,.063),P(.991,.396,.063),P(.009,.396,.063),2,col,0,.027,.562,.114)
       skin(P(.009,-.041,-.071),P(.991,-.041,-.071),P(.991,-.028,.063),P(.009,-.028,.063),2,0x986640,0,.012,.622,.094)
       if(near&&j%4===2)beam(P(.051,.398,.036),P(.051,.508,.036),.029,.082,0x433a36)
       if(near&&j===(i===0?4:11)){
         const [x,y,z]=P(.5,.173,0),angle=(t+T)*.5
         guest(x,z,-pi/2-angle,h-gRise,.417)
       }
     }
   }
   const shape=[[-1.543,-3.128],[1.543,-3.128],[2.742,-1.929],[2.742,1.929],[1.543,3.128],[-1.543,3.128],[-2.742,1.929],[-2.742,-1.929]]
   const y=gy+.157
   for(let i=0;i<8;i++){
     const [x,z]=shape[i],[X,Z]=shape[(i+1)%8]
     const A=[gx+x,y,gz+z],B=[gx+X,y,gz+Z]
     const n=data.length/3
     skin([gx,y,gz],A,B,[gx,y,gz],2,0xad926f)
     for(let [j,[a,b]] of [[0,0],[x,z],[X,Z],[0,0]].entries()){
        suv[(n+j)*2]=260+a;suv[(n+j)*2+1]=b
     }
     panel(A,B,-.221,0,0x835937)
   }
   if(near){
     const lamps=[]
     for(let s of [-1,1])for(let j of [-1,1]){
       const u=gx+s*2.452,v=gz+j*2.119
       const h=gy+4.716
       pipe([u,y,v],[u,h,v],.071,0x976139,7)
       pipe([u,y-.021,v],[u,y+.913,v],.098,0x595651,7)
       pipe([u,h-.28,v-.616],[u,h-.28,v+.616],.032,0x5c5146)
       for(let t of [-1,1])lightHead(u,h-.28,v+t*.484,s>0?-pi/2:pi/2,false)
       lamps.push([u,h-.073,v])
     }
     for(let i=0;i<2;i++){
       const fn=wire(lamps[i],lamps[3-i],.344,.016,0x473e39)
       for(let j=1;j<12;j++)put(...shift(fn(j/12),-.047),.064,.095,.064,0xe6d3a7)
     }
   }
   finishSkin()
 }
 function switchback(){
   if(far)return
   terraces()
   const [x,z,X,Z,base,end,count,d]=eastSteps
   const L=eastLength,delta=(end-base)/count,c=cos(eastAngle),s=sin(eastAngle)
   const point=(u,v,y)=>[x+u*c+v*s,y,z-u*s+v*c]
   for(let i=0;i<=count;i++){
     const l=i===0?-.662:(i-.5)*L/count,r=i===count?L+.763:(i+.5)*L/count,y=base+i*delta
     const A=point(l,-d,y),B=point(l,d,y),C=point(r,d,y),D=point(r,-d,y)
     skin(A,B,C,D,3,i%3?0xc2b299:0xcabca8)
     panel(A,B,-(i===0?.316:delta),0,0x988870)
     panel(A,D,-.507,0,0x8d6244)
     panel(B,C,-.507,0,0x8d6244)
     if(near){
       for(const side of [-1,1]){
         const offset=d*side
         beam(point(l,offset,y+.063),point(r,offset,y+.063),.087,.134,0x74472d)
         if(i%3===0){
           const u=i/count*L
           pipe(point(u,side*(d-.153),y-.035),point(u,side*(d-.153),y+.947),.023)
           pipe(point(u,side*(d-.153),y+.015),point(u,side*(d-.153),y+.062),.043)
         }
       }
       if(i>0)beam(point(l+.039,-d,y+.004),point(l+.039,d,y+.004),.025,.008,0x69563d)
     }
   }
   for(let side of [-1,1]){
     const v=side*(d-.153)
     pipe(point(0,v,base+.947),point(L,v,end+.947),.031)
     for(let [l,y,h] of [[0,base,-1],[L,end,1]]){
       pipe(point(l,v,y+.947),point(l+h*.429,v,y+.947),.03)
       pipe(point(l+h*.429,v,y+.947),point(l+h*.486,v,y+.899),.03)
       pipe(point(l+h*.486,v,y+.899),point(l+h*.486,v,y-.075),.026)
     }
   }
   finishSkin()
 }
 function instruments(){
   if(far)return
   const steel=zinc,gold=0xc4a16b,coal=0x484842
   // Perforated zinc frame and bronze pressure pads on the Play Ground.
   put(padX,padY+.009,padZ,1.683,.031,1.683,coal)
   for(let d=0;d<4;d++)k.group(padX,padY,padZ,d*pi*.5,()=>{
     put(.068,.023,.771,1.537,.023,.132,steel)
     if(near){
       for(let j=0;j<53;j++)put(-.667+j*.0287,.036,.77,.016,.007,.075,0x434c50)
       for(const x of [-.65,-.293,.288,.66])put(x,.036,.825,.014,.011,.024,0x786759)
     }
   })
   // North Bridge instrument, hinged brass levers in front of the
   // stainless disk. Preserve the inside line of the L-shaped walk.
   k.group(keyX,3.28,keyZ,pi/2,()=>{
     k.rod(0,1.178,-.068,0,1.178,.061,1.144,steel,near?44:14)
     for(let s of [-1,1]){
       const x=1.198*s
       k.rod(x,.063,-.647,x,1.512,0,.046,steel,7)
       k.rod(x,.063,.465,x,1.534,0,.041,steel,7)
       put(x,.061,-.157,.103,.105,1.242,steel)
       for(const z of [-.623,.471])put(x,.036,z,.142,.059,.127,coal)
     }
     if(!near)return
     for(let i=0;i<13;i++){
       const t=i*keyPitch-6*keyPitch,H=.975+.036*i
       k.rod(t,.663,.149,t,H,.149,.055,0x696f6e,9)
       k.rod(t,H,.149,t,H+.014,.149,.057,steel,9)
       k.rod(t,H+.014,.149,t,H+.018,.149,.044,0x252b2b,9)
       put(t,.792,.158,.122,.046,.161,coal)
       put(t,.723,.113,.072,.12,.102,0x827968)
       for(let j of [-1,1])put(t+j*.066,.84,.146,.013,.094,.128,steel)
     }
   })
   if(!near)return
   const frame=k.frame().clone(),M=new T.Matrix4(),N=new T.Matrix4(),color=new T.Color(),size=new T.Vector3()
   const mechanisms=new T.InstancedMesh(new T.BoxGeometry(1,1,1),k.mat(0xffffff,.448,.196),22)
   mechanisms.name='Little Island · chime keys'
   mechanisms.matrixAutoUpdate=false;mechanisms.receiveShadow=true
   mechanisms.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mechanisms.geometry.addEventListener('dispose',()=>mechanisms.dispose())
   function strike(id,t){
     if(id<9){
       const x=padX+(id%3-1)*padPitch,z=padZ+(1-Math.floor(id/3))*padPitch
       M.makeScale(.453,.033,.453).setPosition(x,padY+.027-.017*Math.sqrt(t),z)
       color.setHex(id%2?0xb4996c:0xb99c68)
     }else{
       const a=t*.226-.041
       M.makeRotationZ(-a).scale(size.set(.323,.048,.126))
       M.setPosition(keyX+.332,.863+3.28-sin(a)*.18,keyZ-(id-15)*keyPitch)
       color.setHex(gold)
     }
     color.multiplyScalar(1.+.349*t)
     mechanisms.setMatrixAt(id,M.premultiply(frame))
     mechanisms.setColorAt(id,color)
     mechanisms.instanceMatrix.needsUpdate=mechanisms.instanceColor.needsUpdate=true
   }
   for(let i=0;i<22;i++)strike(i,0)
   mechanisms.computeBoundingSphere();k.parent.add(mechanisms)
   const parts=[]
   function spin(i,a){
     const [o,base]=parts[i]
     o.matrix.multiplyMatrices(base,N.makeRotationZ(a));o.matrixWorldNeedsUpdate=true
   }
   for(const [i,[x,z,t]] of discs.entries()){
     const y=surface(x,z)
     k.group(x,y,z,t,()=>{
       k.rod(0,-.157,0,0,1.626,0,.089,steel,10)
       k.rod(0,-.045,0,0,.114,0,.107,0x83888a,10)
       k.rod(0,1.258,-.049,0,1.258,.112,.711,0xa3a6a2,52)
       const o=new T.Mesh(new T.CircleGeometry(.698,52),optical[i])
       const base=k.frame().clone().multiply(new T.Matrix4().makeTranslation(0,1.258,.12))
       o.name='Little Island · rotating disc '+(i+1)
       o.matrixAutoUpdate=false;o.receiveShadow=true
       parts.push([o,base]);spin(i,i*1.861+.26);k.parent.add(o)
     })
   }
   const state=playState(k,strike,spin)
   state.angle[0]=.26;state.angle[1]=2.121
   k.parent.userData.instruments=state
 }
 // Each run samples the exact path used by the landscape mask. Leave
 // gaps at path junctions, bench aprons, and the open side of the lawn.
 function gardens(){
   if(far)return
   terraces()
   const rails=[
     [0,4,65,0],[1,2,31,1],[1,31,49,0],
     [2,0,27,1],[2,33,66,0],[2,65,90,1],[2,95,119,0],
     [2,123,156,0],[2,155,191,0],[2,190,217,0],
     [3,1,29,1],[4,.5,30,1],[4,31,56,1],
     [5,2,27,1],[6,.6,21,0],[7,.9,14,1],
     [8,1,9,0],[8,21,52,0],[8,52,72,0],[8,72,96,0],[8,96,121,0],[8,121,135,0]
   ]
   for(let k0=0;k0<rails.length;k0+=3)k.phases(function gardenRails(){
    for(let [id,start,stop,low] of rails.slice(k0,k0+3)){
     const t=trails[id],end=Math.min(stop,t.length),n=Math.ceil((end-start)/(low?2.646:near?1.264:2.897))
     if(!near&&low)continue
     for(let side of [-1,1]){
       const w=(t.width*.5+.025)*side
       const p=(s,extra=0)=>{
         const [x,z]=t.at(s,w+extra*side)
         return [x,surface(x,z),z]
       }
       let active=false
       const up=low?.462:.962
       for(let j=0;j<n;j++){
         const a=mix(start,end,j/n),b=mix(start,end,(j+1)/n)
         const [x,z]=t.at((a+b)*.5,w+.274*side)
         if(!plant(x,z)||x>23&&z>=13&&z<=22&&x<32||fan(x,z)<16.996||gladeDistance(x,z)<8.084){
            active=false;continue
         }
         const A=p(a),B=p(b)
         if(Math.abs(A[1]-B[1])>.957||Math.hypot(A[0]-B[0],A[2]-B[2])<.297){
           active=false;continue
         }
         const iron=low?0x74503a:0x373638
         const startPost=()=>{
           pipe(shift(A,-.161),shift(A,up+.051),low?.029:.024,iron,5)
           if(near&&!low)pipe(shift(A,-.049),shift(A,.087),.043,0x4b4741,6)
         }
         if(!active||low||j%2===0)startPost()
         const last=j===n-1||!plant(...t.at((a+b)*.5+(b-a),w+.25*side))
         if(last)pipe(shift(B,-.126),shift(B,up+.018),.025,iron,5)
         if(!low){
           if(near)pipe(shift(A,up),shift(B,up),.026,0x353436,6)
           else beam(shift(A,up),shift(B,up),.049,.053,0x423c35)
         }else{
           const C=p((a+b)*.5)
           C[1]=(A[1]+B[1])*.5+up-.099
           beam(shift(A,up),C,.017,.021,0x645347)
           beam(C,shift(B,up),.017,.021,0x645347)
         }
         const [X,y,Z]=p((a+b)*.5,.927)
         const shore=y-(A[1]+B[1])*.5
         const h=low?.048:Math.max(.119,.114+.814*shore)
         if(low&&shore<.13){active=true;continue}
         const c=shore>.226?0x97572f:0x865139
         const U=shift(A,-.188),V=shift(B,-.188)
         skin(U,V,shift(B,h),shift(A,h),5,c,.008,0,b-a,h+.188)
         if(near){
           beam(shift(A,h),shift(B,h),.074,.025,0x87492b)
           if(h>.236)for(let r of [.026,.509]){
             const P=p(mix(a,b,r),-.033)
             P[1]=mix(A[1],B[1],r)
             put(...shift(P,h*.5),.059,h+.124,.064,r>.44?0x793b24:0x68361d)
           }
           if(!low&&j%6===2){
             const p0=shift(A,.768)
             put(...p0,.084,.163,.089,0x302f2e)
             put(...shift(p0,-.082),.076,.014,.081,0xdac198)
           }
         }
         active=true
       }
     }
    }
    finishSkin()
   })
 }
 function seatsAndLookouts(){
   if(far)return
   // Chunky split-timber benches. Alternating lengths and rounded ends
   // reproduce the deep coved profiles on the site-fabricated furniture.
   for(const [n,[x,z,a]] of lookoutSeats.entries()){
     const y=surface(x,z),full=near&&!k.eco
     if(!near){
       put(x,y+.426,z,2.2,.137,.564,0x977257,a)
       continue
     }
     k.group(x,y,z,a,()=>{
       for(const j of [-1,1]){
         const u=j*.794
         put(u,.235,0,.068,.619,.103,0x302b28)
         put(u,.371,.076,.06,.071,.625,0x34302d)
         put(u,.662,-.253,.059,.589,.074,0x38332e,0,-.132)
       }
       if(n===2||n===6||n===8)guest(0,.078,0,0,.469,'view',.087)
     })
     const X=cos(a),Z=sin(a)
     const point=(u,h,v)=>[x+u*X+v*Z,y+h,z-u*Z+v*X]
     for(let [i,[u,v,t]] of [[.293,.456,.073],[.134,.446,-.045],[-.013,.447,.025],
           [-.154,.481,.511],[-.217,.615,1.288],[-.252,.759,1.411],[-.281,.904,1.562]].entries()){
       const l=1.117+.056*cos(n*3.46+i),h=.078
       const sample=(s,x,y)=>point(s*(l-.031*Math.abs(x)),v+h*(sin(t)*x+cos(t)*y),u+h*(cos(t)*x-sin(t)*y))
       const profile=[[.821,-.783],[1,-.561],[1,.612],[.769,.868],[-.805,.868],[-.937,.619],[-.931,-.717],[.821,-.783]]
       const col=[0xbb986b,0xc6a579,0xab835e,0xc5a176,0xb38e65][(n+i)%5]
       for(let j=1;j<profile.length;j++){
         const A=profile[j-1],B=profile[j]
         skin(sample(-1,...A),sample(1,...A),sample(1,...B),sample(-1,...B),2,j===profile.length-1?0x72543d:col,
             .007,.006+j*.132,2*l,.113+j*.132)
         if(full)for(let s of [-1,1])quad(sample(s,...A),sample(s,...B),sample(s,0,0),sample(s,0,0),0,0x916749)
       }
     }
   }
   finishSkin()
   // Flared timber overlook rail, rounded corners and the iron sockets
   // supporting the cap. Keep the near side open to the trail.
   for(const [x,z,side] of [[-44.36,44.21,1],[-44.37,-44.36,-1]]){
     const line=side>0?[[-3.17,-2.621],[-3.21,2.631],[-2.742,3.128],[2.774,3.137]]:[[-3.17,2.681],[-3.176,-2.711],[-2.756,-3.188],[2.521,-3.211]]
     for(let i=1;i<line.length;i++){
        const [u,v]=line[i-1],[U,V]=line[i],n=Math.ceil(Math.hypot(U-u,V-v)/.743)
        for(let j=0;j<n;j++){
          const point=t=>coord(x+mix(u,U,t/n),z+mix(v,V,t/n))
          const A=point(j),B=point(j+1)
          pipe(shift(A,1.041),shift(B,1.041),.091,0x966237,8)
          for(let a=0;a<4;a++){
            const p=point(j+a*.25)
            pipe(shift(p,-.04),shift(p,1.017),a===0?.036:.021,0x453b2d,5)
          }
        }
     }
   }
   // A second rail above the south arch and the raised east-turn bay.
   for(const [x,z,X,Z] of [[47.28,14.02,47.28,20.761],[46.21,-1.338,46.21,-.023],[46.21,1.935,46.21,3.972]]){
      const n=Math.ceil(Math.hypot(x-X,z-Z)/1.19)
      for(let j=0;j<n;j++){
        const point=s=>coord(mix(x,X,s/n),mix(z,Z,s/n))
        const A=point(j),B=point(j+1)
        pipe(shift(A,1.046),shift(B,1.046),.088,0x91522d,8)
        pipe(shift(A,-.061),shift(A,1.024),.031,0x332c2b,6)
        if(j===n-1)pipe(shift(B,-.061),shift(B,1.024),.031,0x332c2b,6)
      }
   }
 }
 function foliage(){
   if(far)return
   const root=[],planted=k.world?.motion?.t?.planted,grove=[],cones=[]
   const f=k.rng(1833)
   // Keep broadleaf crowns on the ridges, pin oaks at the edges of the
   // lawn and thinner spires where the sight lines open to the islands.
   const reserved=(x,z,t)=>fan(x,z)<17.609+t||gladeDistance(x,z)<8.019+t||
      x>25-t&&z>12.73-t&&z<21.235+t||
      discs.some(([u,v])=>(x-u)**2+(z-v)**2<(t+.729)**2)||
      lookoutSeats.some(([u,v])=>(x-u)**2+(z-v)**2<(t+1.164)**2)
   const post=(x,z,w,y,h,angle,tile,tint)=>{
     const X=w*.5*cos(angle),Z=w*.5*sin(angle)
     panel([x-X,y,z-Z],[x+X,y,z+Z],h,tile,tint)
   }
   const plantTree=(x,z,h,r,t=2)=>{
     const y=surface(x,z)
     root.push([x,z])
     if(near&&planted&&t!==-1){
       grove.push([x,y-.071,z,h,r,.084+.117*f(),t,f()*pi*2]);return
     }
     beam([x,y-.31,z],[x+.075,y+h*.835,z-.077],.144,.158,0x665743)
     if(near&&t===-1){
       cones.push([x,y,z,h,r]);return
     }
     const n=near?4:2
     for(let j=0;j<n;j++){
        const a=x*z+j*pi/n
        post(x,z,r*2.18,y+h*.167,h*.893,a,t===1?4:3,0xbcc6a7)
     }
   }
   const fixed=[
    [-44.261,-38.922,5.021,1.284,-1],[-40.92,-40.885,6.476,1.754,3],
    [-18.678,-24.994,6.841,1.704,3],[-18.473,-11.496,4.781,1.397,2],
    [-13.847,-5.997,8.193,2.556,1],[6.49,33.544,5.648,1.825,6],
    [10.014,39.697,6.51,1.721,3],[26.721,43.463,6.652,2.126,4],
    [25.832,35.671,6.939,1.663,29],[38.032,9.494,5.441,1.288,1],
    [37.972,20.686,6.451,1.296,3],[43.193,28.352,6.424,1.497,-1],
    [21.884,10.886,4.538,1.236,2],[9.161,10.291,4.772,1.359,1],
    [9.912,-15.329,5.721,1.699,1],[-9.719,-21.538,7.197,1.888,4],
    [42.081,-37.675,6.97,1.979,6],[-31.41,47.011,5.826,1.733,3]
   ]
   for(const [x,z,h,r,t] of fixed)if(!reserved(x,z,.526)&&plant(x,z))plantTree(x,z,h,r,t)
   // The crowns over the two flanks of the entrance are prominent
   // from both bridges. Leave the rail and the overlook itself open.
   for(const [x,z,h,r,t] of [
     [46.272,24.547,6.761,2.479,4],[47.142,9.535,5.679,2.275,6],
     [47.581,-6.677,7.857,2.063,1],[45.739,-22.913,5.849,2.381,3],
     [45.612,36.952,6.751,2.544,6],[40.233,31.782,7.225,2.312,1],
     [34.662,11.027,6.61,2.173,4],[37.326,44.718,6.536,2.173,1],
     [37.926,-41.438,7.768,2.307,4],[12.086,-45.817,6.032,1.999,3],
     [3.176,-46.731,8.207,2.448,6],[29.362,-46.137,8.869,2.413,4],
     [7.316,42.108,7.728,2.485,1],[27.339,32.655,6.32,2.044,6],
     [-41.978,-40.951,6.657,2.081,4],[-6.513,32.447,6.921,2.469,2],
     [-31.872,33.962,7.643,2.598,4],[-36.142,22.683,7.274,2.331,6]
   ])if(!reserved(x,z,.21)&&plant(x,z))plantTree(x,z,h,r,t)
   for(let i=0;i<1350&&root.length<(near?77:54);i++){
     const x=f()*94-47,z=f()*94-47
     if(plant(x,z)!==2||reserved(x,z,.996)||x> -41&&x< -23&&z>36&&z<42)continue
     if(root.some(([X,Z])=>(X-x)**2+(Z-z)**2<14.8))continue
     if(!plant(x+1.381,z)||!plant(x-1.381,z)||!plant(x,z+1.381)||!plant(x,z-1.381))continue
     const h=4.353+f()*4.039+(x< -9?.723:0),r=h*(.221+.179*f())
     const t=f()<.141?-1:[1,2,3,4,6,19][Math.floor(f()*6)]
     plantTree(x,z,h,r,t)
   }
   if(grove.length)k.phases(function woodland(){planted(grove,{name:'Little Island · oaks and serviceberries'})})
   if(!near)return
   for(let i=0;i<cones.length;i++){
     const [x,y,z,h,r]=cones[i],N=k.eco?16:28
     for(let j=0;j<N;j++){
       const q=(j+.5)/N,a=j*2.39996+i,u=cos(a),v=sin(a),R=(1.16-.826*q)*r
       const U=x+u*R*.54,V=z+v*R*.54,H=y+h*(.149+.828*q)
       if(j%3===0)beam([x,H-.286,z],[U,H,V],.043,.052,0x534c3a)
       for(let l=0;l<2;l++){
         const A=a+(l?1.57:0)
         post(U,V,R*1.437,H-R*.301,R*1.088+.32,A,4,l?0x71936a:0x839a75)
       }
     }
   }
   const garden=window.CityBotanical?.(k,{name:'Little Island',seed:41877,fine:!k.eco})
   const palette=[0xf3dfb7,0xcf97ac,0x9f8ac6,0xe0c251,0xde937e,0xd9dbec]
   const count=k.eco?6:8
   for(let p=0;p<count;p++)k.phases(function swath(){
     for(let j=0;j<724;j++){
       const x=f()*96-48,z=f()*96-48
       if(plant(x,z)!==2||reserved(x,z,.183))continue
       const edge=!plant(x-.69,z)||!plant(x+.69,z)||!plant(x,z-.69)||!plant(x,z+.69)
       const v=.513+.163*sin(x*.359)+.189*cos(z*.321+x*.283)
       const y=surface(x,z),h=.587+.526*f(),w=.846+.781*f()
       if(garden&&f()<(k.eco?.191:.281)){
         const tone=palette[Math.floor((v+.236)*5)%palette.length]
         const type=edge?f()<.492?'annual':'grass':v>.713?'hydrangea':v>.539?'perennial':v>.327?'laurel':'grass'
         garden.add(type,x,y-.033,z,edge?w*.707:w,edge?h*.57:h,tone,{yaw:f()*pi*2})
       }else if(!edge){
         const color=v<.54?0xa8b79b:0xe2d3ad
         for(let i=0;i<2;i++)post(x,z,w,y-.076,h*.854,x*z+i*pi*.5,v<.581?5:6,color)
       }
     }
   })
   if(garden)k.phases(function floweringBanks(){
     // Low borders frame the Glade and the open corners of the lawn.
     for(const [x,z,X,Z,n] of [
       [10.206,37.641,8.226,46.083,10],[15.669,48.043,19.737,48.031,6],
       [24.591,37.413,25.328,46.26,12],[31.774,46.419,46.184,46.521,11],
       [-46.772,-38.732,-43.519,-41.382,5],[-14.575,-25.348,-17.61,-20.839,7],
       [31.692,12.379,31.391,8.062,5],[31.697,21.74,41.471,22.261,11],
       [31.911,11.852,40.944,12.14,9],[-34.015,11.517,-43.248,12.61,12]
     ])for(let i=0;i<n;i++){
       const t=i/n,u=mix(x,X,t)+.34*(f()-.5),v=mix(z,Z,t)+.344*(f()-.5)
       if(!plant(u,v)||fan(u,v)<16.9)continue
       garden.add(i%3===1?'grass':'hydrangea',u,surface(u,v)-.081,v,1.308,.724+.396*f(),0xf5e7d9)
     }
     garden.flush()
   })
 }
 function shadesAndHardware(){
   if(far)return
   // Square sails on single cantilevered aluminium arms. The valleys
   // crossing the two diagonals keep a real trough in the fabric.
   for(let [id,[x,z,yaw,w,color]] of shades.entries()){
     const height=surface(x,z),anchorX=x-w*sin(yaw),anchorZ=z-w*cos(yaw),floor=surface(anchorX,anchorZ)
     const arm=(u,h,v)=>[x+u*cos(yaw)+v*sin(yaw),height+h,z-u*sin(yaw)+v*cos(yaw)]
     const A=arm(0,.419,-w),B=arm(0,3.63,-w*.861),C=arm(0,4.36,-w*.811)
     const post=0x898a84
     put(anchorX,floor+.244,anchorZ,1.057,.525,1.059,0xbeb6a4,yaw)
     put(anchorX,floor+.521,anchorZ,.609,.059,.602,post,yaw)
     pipe(A,B,.069,post)
     pipe(B,C,.046,post)
     const sample=(u,v)=>{
        const l=u*(1.-.067*(1.-v*v)),m=v*(1.-.057*(1.-u*u))
        return arm((l-m)*w*.469,3.134+.378*u*v+.371*(m*m+l*l)*.5,(l+m)*w*.469)
     }
     const count=near?7:3
     for(let i=0;i<count;i++)for(let j=0;j<count;j++){
       const x=2*i/count-1,y=2*j/count-1,q=2/count
       quad(sample(x,y),sample(x+q,y),sample(x+q,y+q),sample(x,y+q),0,color)
     }
     const head=sample(-1,-1),tail=sample(1,1)
     pipe(B,head,.071,0x8a8a81)
     pipe(shift(head,.029),shift(tail,.029),.028,0xa6a89f)
     if(!near)continue
     for(let s of [-1,1]){
       for(let i=0;i<count;i++){
         const f=2*i/count-1,g=2*(i+1)/count-1
         beam(sample(s,f),sample(s,g),.022,.019,color)
         beam(sample(f,s),sample(g,s),.022,.019,color)
       }
       const P=sample(s,-s)
       pipe(shift(P,.061),arm(0,3.641,0),.021,0xacaaa4)
       beam(C,P,.013,.013,0x625e57)
       pipe(shift(P,-.037),shift(P,.072),.056,post)
       pipe(arm(s*.073,3.414,-w*.869),arm(s*.073,3.694,-w*.836),.028,post)
     }
     beam(C,shift(tail,.058),.016,.016,0x666054)
     for(let s of [-1,1])for(let d of [-1,1])put(...arm(s*.243,.571,-w+d*.247),.041,.037,.051,0x5c5c59)
   }
 }
 function concession(id){
   const [x,z,a]=carts[id],y=surface(x,z)
   k.group(x,y,z,a,()=>{
     const frame=0xe9e7dc,iron=0x363737,bar=0x615b56,dark=0x393736
     // Keep the serving opening and its dark recess in middle distance.
     put(0,.231,0,4.695,.183,1.897,iron)
     put(0,1.596,-.958,4.873,2.658,.147,frame)
     put(0,1.597,.084,4.813,2.649,.053,dark)
     put(0,.639,.846,4.894,.782,.43,frame)
     put(0,2.675,.762,4.881,.539,.554,frame)
     put(0,2.886,0,4.99,.171,2.186,frame)
     for(let s of [-1,1])put(2.284*s,1.603,0,.324,2.664,2.104,frame)
     if(!near)return
     for(let s of [-1,1]){
       for(let j of [-1,1]){
         const X=s*1.736,Z=j*.891
         k.rod(X,.241,Z-.061,X,.241,Z+.061,.227,0x272727,9)
         k.rod(X,.241,Z-.071,X,.241,Z+.071,.101,0x98928a,8)
         put(s*2.151,.159,j*.81,.061,.464,.064,bar)
         put(s*2.15,.029,j*.811,.253,.059,.235,bar)
       }
       print(id*2+1,s*2.454,1.634,0,2.094,2.577,s*pi/2)
       print(id*2+1,s*2.291,1.659,1.063,.294,1.452)
       put(s*2.123,1.697,1.07,.039,1.424,.039,bar)
       pipe([s*2.072,1.943,1.108],[s*2.072,2.588,1.839],.019,0x87837c)
       put(s*2.119,1.191,1.116,.051,.194,.118,bar)
     }
     for(let j=0;j<3;j++)print(id*2+1,1.622*(j-1),.649,1.072,1.622,.738)
     for(let j=0;j<4;j++)print(id*2+1,1.222*(j-1.5),2.703,1.047,1.219,.493)
     print(id*2+1,0,1.599,-1.043,4.828,2.577,pi)
     put(-.908,1.733,.969,2.421,1.333,.121,0x30483e)
     print(id*2,-.908,1.733,1.039,2.391,1.29)
     put(0,1.049,1.185,4.31,.079,.55,zinc)
     put(0,2.535,1.476,4.243,.068,.919,0x807c74,0,-.202)
     put(0,2.623,1.929,4.282,.039,.036,0x544f4b)
     put(0,2.466,1.648,3.79,.025,.019,0xffe8b5)
     // Miniature cash terminal, stocked cooler and cup dispensers.
     put(.526,1.211,1.289,.133,.242,.092,iron)
     put(.526,1.386,1.31,.428,.286,.069,iron,0,-.197)
     put(.526,1.399,1.351,.385,.229,.016,0x5a7580,0,-.197)
     put(1.123,1.477,.22,.802,1.449,.138,0x182122)
     for(let j=0;j<4;j++){
       const Y=1.363+.193*j
       put(1.616,Y-.053,.517,.917,.033,.488,zinc)
       for(let i=0;i<5;i++){
         const X=1.274+i*.171,Z=.653
         const paint=[0xeae6df,0xb6503c,0x698093,0x87784f,0xdbb953][(j+i)%5]
         k.rod(X,Y-.032,Z,X,Y+.128,Z,.057,paint,7)
         k.rod(X,Y+.127,Z,X,Y+.147,Z,.048,0xddd8cd,6)
       }
     }
     for(let j=0;j<3;j++){
       const X=1.467+j*.2
       k.rod(X,1.095,1.21,X,1.339+.065*j,1.21,.071,j%2?0xf2eee2:0xaa8d69,8)
       for(let i=0;i<4;i++)k.rod(X,1.288+i*.018+.065*j,1.21,X,1.297+i*.018+.065*j,1.21,.081,0xe1d9cc,8)
     }
     put(-1.151,3.14,-.087,1.459,.334,1.138,0xcac8bd)
     for(let i=0;i<9;i++)put(-1.662+.122*i,3.139,.486,.058,.227,.025,0x676763)
     guest(.961,.549,.039,.196,0,'clerk')
     guest(.718,1.994,pi,y===0?0:.019,0,'order')
     if(id===1)guest(-.557,2.231,2.909,.047,0,'order')
     // Illustrated board propped just outside the serving window.
     k.group(-2.103,.024,2.167,-.237,()=>{
       put(0,.642,0,.882,1.237,.087,0x353730,0,-.154)
       for(let s of [-1,1])put(s*.358,.543,-.274,.044,1.121,.059,0x292b27,0,.316)
       print(6+id,0,.779,.077,.774,.36)
       for(let j=0;j<4;j++)put(0,.551-.071*j,.068+.012*j,.656-.092*(j%2),.019,.011,0xd9c899)
     })
   })
 }
 function patio(begin,end){
   const colors=[0x81abb3,0xc47779,0xc4ab63,0x608f8b,0x985972,0xa3bdb6,0x638a97]
   for(let i=begin;i<Math.min(end,tablesOnPlaza.length);i++){
      const [x,z]=tablesOnPlaza[i],h=surface(x,z),turn=i*2.38+.161
      const tone=colors[(i*3)%colors.length]
      k.group(x,h,z,turn,()=>{
         k.rod(0,.723,0,0,.761,0,.387,tone,near?14:8)
         if(!near){put(0,.367,0,.066,.735,.066,0x555e5c);return}
         for(let s of [-1,1]){
           beam([s*.304,.023,0],[-s*.237,.722,0],.026,.026,tone)
           put(s*.284,.026,0,.034,.033,.426,tone)
         }
         if(i%3!==0){
           k.rod(.155,.766,.147,.155,.923,.147,.051,0xd2bf97,7)
           k.rod(.155,.918,.147,.155,.938,.147,.056,0xf4f0df,7)
           put(-.093,.774,-.091,.243,.029,.169,0xc8ae89)
           put(-.105,.806,-.095,.201,.043,.104,0xe4d6bf)
         }
      })
      if(!near)continue
      const count=i%3===0?3:2
      for(let j=0;j<count;j++){
         const a=turn+j*2*pi/count+.135*sin(i+j),r=.731+.09*sin(j+3*i)
         const u=x+sin(a)*r,v=z+cos(a)*r,y=surface(u,v),c=colors[(i+j*2)%colors.length]
         k.group(u,y,v,a,()=>{
           for(let s of [-1,1]){
             beam([s*.177,.012,.207],[s*.177,.464,-.171],.021,.027,c)
             beam([s*.181,.011,-.198],[s*.181,.825,.289],.022,.025,c)
             put(0,.096,s*.149,.362,.033,.023,c)
           }
           for(let b=0;b<5;b++)put(0,.451,(b-2)*.079,.417,.029,.069,c)
           for(let b=0;b<3;b++)put(0,.657+b*.084,.205+b*.044,.414,.073,.022,c,0,.457)
           if((i*3+j*7)%9<3)guest(0,-.016,pi,0,.449,'diner',.081*sin(i))
         })
      }
   }
 }
 function conveniences(){
   if(!near)return
   for(const [x,z,a,id] of [[24.176,14.868,1.738,6],[16.108,-3.567,2.822,6],[11.142,-38.547,-2.68,9],[-15.25,-25.872,.557,6],[-17.433,10.379,-2.232,7],[3.174,30.864,1.809,7],[9.196,17.164,1.506,7],[42.583,23.361,-.728,9],[37.684,-12.952,-2.367,9],[5.28,-43.75,3.136,8]]){
     const y=surface(x,z)
     k.group(x,y,z,a,()=>{
       put(0,.629,0,.492,1.662,.221,0x5f321f)
       put(-.263,.651,0,.088,1.68,.344,0x784628)
       print(id,0,1.133,.119,.456,.227)
       print(id,0,.963,-.119,.455,.229,pi)
     })
   }
   for(const [i,[x,z,a]] of [[5.28,-16.853,1.433],[33.734,-19.871,-2.828],[17.179,-35.917,2.858],[12.681,9.674,1.151],[31.819,3.392,.469]].entries()){
     const y=surface(x,z)
     k.group(x,y,z,a,()=>{
       for(let s of [-1,1]){
         const X=s*.331
         k.rod(X,.036,0,X,.936,0,.289,0x424845,12)
         k.rod(X,.916,0,X,.961,0,.31,zinc,14)
         k.rod(X,.951,0,X,.972,0,.229,0x242425,14)
         if(!k.eco)for(let j=0;j<15;j++){
           const v=2*pi*j/15
           put(X+.285*sin(v),.469,.285*cos(v),.029,.804,.067,0x57625c,v)
         }
         print(s<0?12:13,X,.673,.317,.287,.128)
       }
     })
   }
   for(const [x,z,a] of [[15.668,-11.727,.438],[23.728,23.017,-2.27]]){
     const y=surface(x,z)
     k.group(x,y,z,a,()=>{
        put(0,.629,0,.212,1.364,.217,zinc)
        print(11,0,1.106,.117,.213,.092)
        for(const s of [-1,1]){
          const X=s*.23,y=s<0?.733:.942
          k.rod(X,y,0,X,y+.079,0,.164,zinc,12)
          k.rod(X,y+.079,0,X,y+.087,0,.117,0x555e60,12)
          pipe([X,y+.074,-.084],[X,y+.151,-.061],.018,zinc)
        }
     })
   }
 }
 function tables(){
   if(far)return
   k.phases(shadesAndHardware)
   for(let i=0;i<3;i++)k.phases(function kiosk(){concession(i)})
   for(let i=0;i<tablesOnPlaza.length;i+=6)k.phases(function cafe(){patio(i,i+6)})
   k.phases(conveniences,()=>signPlane.dispose())
 }
 k.group(b.x,0,b.z,b.ry,()=>{
    k.phases(hill,substructure,entries,amphitheater,switchback,instruments,gardens,seatsAndLookouts,foliage,tables,function plantLayer(){submit(arch)})
 })
}
window.Landmarks ||= {}
window.Landmarks.littleisland={label:'Little Island',lon,lat,north:29,w:220,depth:162,h:23,bins:[],absoluteY:true,init,walk,block,build,phased:true,phaseMid:true,phaseFar:true,nearRange:144,midRange:476}
// The 2015 tree pit lands inside the completed South Bridge median cut.
window.Landmarks.littleisland.maskTree=(x,z)=>Math.abs(x+1672.23)<.01&&Math.abs(z+1417.72)<.01
// At the two mainland landings the promenade turns 19 degrees relative
// to the island grid. The survey supplies the floor. The small landmark
// streams independently of the planted deck and the high-detail trees.
const promenadeOffset=48,anchorage=-4.19,portalFront=4.53,portalRear=.242,outer=15.348,inside=9.133
const promenadeAngle=.331753,epc=cos(promenadeAngle),eps=sin(promenadeAngle)
function quay(x,z){
 const a=x-120.163,b=z-11.492
 return [a*epc-b*eps,a*eps+b*epc]
}
// V increases toward the Battery. The same smooth centreline supplies
// the two painted lanes, wayfinding marks, contact height and bicycles.
const bx54=-1696.4291534238828,bz54=-1385.2004011458948,bc54=cos(rot+promenadeAngle),bs54=sin(rot+promenadeAngle)
const cycle54=[
 [-275,11.321],[-255,11.979],[-238,12.539],[-220,13.025],[-208,13.419],[-192,13.921],
 [-178,14.375],[-148,15.318],[-132,15.959],[-125,16.243],[-120,16.198],[-114,15.836],[-106,15.173],
 [-97,14.318],[-86,13.389],[-75,12.765],[-63,12.534],[-56,12.586],[-34,12.988],[-17,13.326],
 [1,13.462],[23,13.75],[50,14.244],[56,14.254],[67,13.85],[77,12.998],[84,11.982],[91,10.657],[98,9.045],
 [104,7.06],[109,5.137],[117,1.31],[124,-2.319],[132,-5.8],[139,-8.187],[148,-10.546],
 [156,-12.442],[164,-14.357],[172,-15.806],[182,-17.779],[192,-19.971],[202,-21.44],[212,-22.609],
 [222,-23.014],[230,-23.111],[244,-22.67],[256,-22.579],[268,-22.102],[284,-20.573],
 [300,-18.131],[316,-14.782],[332,-10.733],[346,-7.163],[360,-3.486],[378,1.211],
 [394,5.42],[414,10.336],[440,15.136],[450,16.594],[476,19.858],[504,22.825],
 [552,28.395],[584,31.927],[618,35.611],[626,36.171],[640,36.407],[660,37.203],
 [692,40.643],[722,43.588],[732,44.987],[760,51.003],[770,52.718],[800,56.011],
 [838,60.245],[880,64.723],[908,67.279],[936,69.863],[942,70.159],[972,70.893],
 [1012,74.739],[1030,76.575],[1054,79.398],[1066,81.283],[1084,84.993],[1094,86.402],
 [1136,90.489],[1170,94.13],[1206,97.745],[1236,100.799],[1266,103.708],[1302,107.366],
 [1308,107.611],[1324,106.862],[1328,107.069],[1340,108.169],[1388,113.437],[1394,114.66],
 [1406,117.857],[1414,118.95],[1444,121.916],[1474,124.727],[1498,126.76],[1530,129.466],
 [1560,131.889],[1592,134.358],[1632,136.899],[1672,139.451],[1704,141.366],[1736,143.272],
 [1772,144.964],[1816,146.905],[1836,147.736],[1868,148.688],[1904,149.795],[1942,150.4],
 [1974,151.024],[2006,151.674],[2038,152.201],[2070,152.943],[2096,153.53],[2148,154.594],
 [2174,155.201],[2212,155.793],[2252,156.451],[2256,156.256],[2260,155.792],[2270,153.429],
 [2272,153.096],[2278,152.769],[2306,153.116],[2326,153.715],[2368,153.805],[2384,153.868],
 [2414,153.976],[2432,154.807],[2452,156.841],[2458,157.244],[2488,157.366],[2506,157.249],
 [2518,157.364],[2526,157.269],[2530,156.928],[2540,154.883],[2544,154.372],[2578,153.856],
 [2580,153.852],[2602,153.632],[2624,153.4119],[2646,153.1856],[2668,152.9427],[2698,151.9776],
 [2728,151.679],[2764,150.3086],[2772,150.3411],[2792,150.7256],[2798,150.7389],[2830,149.8992],
 [2848,149.3636],[2868,148.7697],[2902,148.3784],[2910,148.1462],[2924,147.4624],[2932,146.9603],
 [2936,146.6297],[2940,146.0702],[2944,145.1459],[2946,144.5032],[2948,143.7221],[2950,142.8147],
 [2956,139.8458],[2958,139.0505],[2960,138.4549],[2962,138.0449],[2964,137.7741],[2968,137.4772],
 [2972,137.3289],[2978,137.2354],[3004,137.1641],[3012,137.234],[3018,137.3893],[3022,137.6946],
 [3026,138.3025],[3028,138.7535],[3034,140.4031],[3038,141.4051],[3040,141.8067],[3044,142.3636],
 [3046,142.5318],[3050,142.6821],[3068,142.5587],[3094,141.8677],[3120,140.5315],[3124,140.1492],
 [3126,139.8407],[3130,139.0439],[3142,136.4016],[3148,135.2773],[3152,134.7022],[3160,133.8573],
 [3164,133.493],[3168,133.2525],[3198,132.5641],[3204,132.1802],[3212,131.4601],[3216,131.2713],
 [3234,130.9793],[3250,131.0105],[3264,130.895],[3298,130.179],[3302,130.3307],[3304,130.5435],
 [3314,132.3061],[3318,132.7503],[3322,132.9507],[3328,133.0263],[3356,132.993],[3372,133.4252],
 [3392,133.3421],[3396,133.1984],[3400,132.912],[3410,132.0315],[3414,131.5374],[3418,130.7731],
 [3430,128.0551],[3434,127.3401],[3438,126.8135],[3442,126.4606],[3458,125.5962],[3484,123.7882],
 [3490,123.4622],[3496,123.431],[3500,123.6168],[3504,124.1117],[3510,125.2959],[3514,125.9699],
 [3518,126.3832],[3520,126.4782],[3534,126.4234],[3558,126.0449],[3584,125.7057],[3590,125.586],
 [3596,125.3542],[3608,124.5339],[3628,122.8592],[3662,119.6465],[3696,116.3525],[3720,113.853],
 [3744,111.3131],[3768,108.9055],[3786,106.9541],[3806,104.6933],[3818,103.195],[3826,101.945],
 [3834,100.2852],[3850,96.6481],[3856,95.5406],[3862,94.7334],[3888,91.6598],[3900,90.6656],
 [3936,89.3275],[3942,88.9389],[3950,88.2438],[3968,86.3077],[4000,82.577],[4034,78.6339],
 [4060,75.6599],[4088,72.4613],[4104,70.4912],[4108,70.1458],[4112,69.9558],[4120,69.91]
]
function center54(s){
 let i=0,j=cycle54.length-1
 if(s<=cycle54[0][0])return cycle54[0][1]
 if(s>=cycle54[j][0])return cycle54[j][1]
 while(j-i>1){
   const n=(i+j)>>1
   if(cycle54[n][0]>s)j=n
   else i=n
 }
 const [a,u]=cycle54[i],[b,v]=cycle54[j],t=(s-a)/(b-a),m=1-t
 const [p,x]=cycle54[i>0?i-1:i],[q,y]=cycle54[j+1]||cycle54[j]
 const left=(v-x)*(b-a)/(b-p),right=(y-u)*(b-a)/(q-a)
 return u+t*t*(3-2*t)*(v-u)+t*m*(m*left-t*right)
}
// The signed route bends almost at right angles through the shadow
// of Pier 62. Station by chord length through this section. Each lane,
// path edge and control point uses the normal of the same cubic.
const northKnots54=[
 [11.321,-275],[11.286,-281.22],[11.675,-286.18],[11.762,-290.081],[11.363,-293.247],
 [10.172,-296.529],[8.279,-299.432],[5.589,-302.687],[3.058,-305.623],[1.334,-309.183],
 [0.674,-313.187],[0.585,-318.661],[1.235,-334.913],[2.544,-347.228],[4.223,-354.434],
 [5.776,-359.41],[6.43,-362.53],[6.515,-367.867],[6.454,-375.321],[6.985,-387.227],
 [7.266,-396.578],[7.423,-401.533],[7.328,-411.345],[6.24,-439.165],[5.333,-465.631],
 [4.021,-506.266],[1.958,-561.219],[-0.255,-621.715],[-1.749,-661.583],[-3.13,-696.111],
 [-4.623,-736.446],[-5.164,-751.527],[-5.957,-766.451],[-6.824,-775.521],[-7.871,-782.231],
 [-8.619,-785.319],[-9.867,-788.067],[-11.672,-790.382],[-14.118,-792.587],[-16.949,-794.24],
 [-20.146,-795.36],[-23.65,-795.948],[-27.134,-796.403],[-30.283,-797.068],[-33.56,-798.052],
 [-36.551,-799.582],[-39.327,-801.562],[-41.639,-803.969],[-43.683,-806.639],[-45.701,-809.673],
 [-47.783,-813.346],[-51.322,-820.226],[-54.893,-826.321],[-59.048,-832.297],[-63.29,-837.641],
 [-68.747,-844.05],[-72.132,-848.139],[-75.018,-852.798],[-77.306,-857.688],[-78.805,-861.461],
 [-79.929,-867.625],[-79.371,-874.194],[-78.267,-881.581],[-77.19,-888.65],[-77.182,-895.76],
 [-77.933,-902.414],[-80.467,-909.198],[-85.398,-919.082],[-87.195,-922.567],[-88.877,-926.109],
 [-91.89,-933.348],[-94.422,-940.77],[-99.322,-960.539],[-101.309,-970.322],[-103.045,-980.152],
 [-104.53,-990.024],[-106.765,-1006.138],[-107.686,-1022.381],[-107.287,-1038.646],[-98.434,-1119.754],
 [-94.054,-1164.478],[-87.966,-1228.051],[-80.488,-1294.787],[-76.643,-1329.368],[-69.423,-1397.442],
 [-67.064,-1416.69],[-66.487,-1420.782],[-65.81,-1424.86],[-65.032,-1428.919],[-64.156,-1432.958],
 [-63.18,-1436.974],[-62.106,-1440.965],[-60.934,-1444.929],
 // Continue along Twelfth Avenue to Pier 94. The two opposing curves
 // at the cruise terminal pass beneath its raised arrival ramp.
 [-53.531,-1469.567],[-51.384,-1476.596],[-50.282,-1480.102],[-48,-1487.088],[-45.646,-1494.05],
 [-40.894,-1507.962],[-30.198,-1539.261],[-19.501,-1570.56],[-8.805,-1601.859],[-0.485,-1626.203],
 [1.913,-1633.151],[3.143,-1636.614],[8.182,-1650.424],[10.62,-1657.358],[13.016,-1664.306],
 [23.785,-1695.581],[34.554,-1726.855],[45.322,-1758.13],[56.067,-1789.413],[66.796,-1820.701],
 [77.525,-1851.989],[88.254,-1883.277],[99.025,-1914.551],[109.808,-1945.82],[120.591,-1977.09],
 [131.374,-2008.359],[136.16,-2022.259],[142.061,-2039.662],[152.655,-2070.996],[159.719,-2091.884],
 [163.28,-2102.319],[174.067,-2133.587],[178.874,-2147.48],[184.964,-2164.817],[188.598,-2175.226],
 [192.348,-2185.592],[193.57,-2189.057],[195.961,-2196.005],[197.086,-2199.497],[198.046,-2203.031],
 [198.777,-2206.616],[199.325,-2210.24],[199.84,-2213.873],[200.472,-2217.484],[201.304,-2221.052],
 [202.316,-2224.578],[203.431,-2228.078],[206.925,-2238.534],[214.048,-2259.403],[224.736,-2290.706],
 [227.126,-2297.656],[228.437,-2301.082],[230.012,-2304.38],[231.968,-2307.461],[234.136,-2310.41],
 [236.1,-2313.479],[237.641,-2316.786],[238.893,-2320.234],[240.032,-2323.728],[241.113,-2327.24],
 [243.187,-2334.29],[244.272,-2337.8],[245.414,-2341.292],[246.616,-2344.764],[247.88,-2348.213],
 [249.205,-2351.64],[250.591,-2355.042],[252.038,-2358.42],[253.544,-2361.771],[255.11,-2365.094],
 [256.734,-2368.389],[258.417,-2371.655],[260.156,-2374.892],[261.942,-2378.103],[263.758,-2381.298],
 [269.245,-2390.86],[271.097,-2394.034],[272.987,-2397.185],[274.924,-2400.307],[276.892,-2403.41],
 [280.867,-2409.592],[282.891,-2412.659],[284.968,-2415.688],[287.102,-2418.679],[302.357,-2439.393],
 [308.899,-2448.268],[313.233,-2454.204],[315.362,-2457.195],[319.493,-2463.247],[321.616,-2466.228],
 [323.855,-2469.13],[326.173,-2471.978],[333.179,-2480.49],[342.457,-2491.893],[363.328,-2517.553],
 [372.632,-2528.935],[374.947,-2531.789],[377.233,-2534.665],[379.471,-2537.578],[383.848,-2543.479],
 [385.983,-2546.462],[388.012,-2549.514],[389.9,-2552.657],[391.668,-2555.873],[393.345,-2559.141],
 [394.941,-2562.449],[396.458,-2565.795],[397.89,-2569.177],[399.241,-2572.593],[400.53,-2576.034],
 [401.785,-2579.487],[410.486,-2603.697],[416.69,-2620.994],[421.563,-2634.864],[426.422,-2648.738],
 [427.664,-2652.196],[428.951,-2655.637],[430.293,-2659.057],[431.698,-2662.449],[433.206,-2665.79],
 [434.871,-2669.051],[436.678,-2672.24],[440.416,-2678.563],[442.23,-2681.753],[443.917,-2685.003],
 [445.409,-2688.344],[446.724,-2691.764],[447.944,-2695.228],[451.465,-2705.676],[458.435,-2726.596],
 [464.256,-2744.025],[469.003,-2757.938],[479.726,-2789.228],[490.464,-2820.514],[499.024,-2844.774],
 [501.44,-2851.716],[512.239,-2882.98],[519.443,-2903.821],[523.067,-2914.234],[533.954,-2945.467],
 [544.837,-2976.702],[555.654,-3007.96],[566.467,-3039.219],[573.673,-3060.059],[577.223,-3070.498],
 [587.744,-3101.856],[591.248,-3112.31],[593.55,-3119.29],[594.674,-3122.789],[597.989,-3133.305],
 [601.286,-3143.825],[602.345,-3147.341],[603.299,-3150.878],[604.045,-3154.453],[604.553,-3158.069],
 [604.961,-3161.705],[605.481,-3165.323],[606.239,-3168.899],[607.223,-3172.427],[608.35,-3175.92],
 [609.541,-3179.395],[615.604,-3196.742],[626.4,-3228.007],[628.841,-3234.94],[637.496,-3259.166],
 [638.759,-3262.617],[640.053,-3266.054],[641.251,-3269.5],[641.92,-3272.994],[641.545,-3276.457],
 [640.081,-3279.675],[637.943,-3282.605],[635.655,-3285.45],[633.742,-3288.477],[632.737,-3291.832],
 [632.787,-3295.379],[633.519,-3298.941],[636.402,-3309.578],[637.317,-3313.137],[638.145,-3316.714],
 [638.851,-3320.319],[640.733,-3331.181],[641.297,-3334.811],[641.719,-3338.454],[641.908,-3342.114],
 [641.912,-3345.786],[641.746,-3353.134],[641.448,-3364.155],[641.287,-3367.825],[641.041,-3371.491],
 [639.814,-3386.14],[636.717,-3422.761]
]
const northStart54=-275
let northEnd54=northStart54
for(let j=0;j<northKnots54.length;j++){
 const p=northKnots54[j],a=northKnots54[j-1]||p,b=northKnots54[j+1]||p
 northEnd54-=Math.hypot(p[0]-a[0],p[1]-a[1])
 const r=Math.hypot(a[0]-b[0],a[1]-b[1])
 p.push(northEnd54,j?(a[0]-b[0])/r:0,j?(a[1]-b[1])/r:1)
}
function northFrame54(s){
 const first=northKnots54[0],last=northKnots54[northKnots54.length-1]
 if(s>=northStart54)return [first[0],s,0,1]
 if(s<=northEnd54)return [last[0]+last[3]*(s-northEnd54),last[1]+last[4]*(s-northEnd54),last[3],last[4]]
 let i=0,j=northKnots54.length-1
 while(j-i>1){
   const n=(i+j)>>1
   if(northKnots54[n][2]>s)i=n
   else j=n
 }
 const a=northKnots54[j],b=northKnots54[i],len=b[2]-a[2],t=(s-a[2])/len,m=1-t
 const dx=b[0]-a[0],dz=b[1]-a[1],f=t*t*(3-2*t),u=t*m*m*len,v=-m*t*t*len
 const x=a[0]+f*dx+a[3]*u+b[3]*v,z=a[1]+f*dz+a[4]*u+b[4]*v
 const h=6*t*m/len,r=m*(1-3*t),q=t*(3*t-2)
 const U=h*dx+a[3]*r+b[3]*q,V=h*dz+a[4]*r+b[4]*q,N=Math.hypot(U,V)
 const k=6*(1-2*t)/(len*len),l=(6*t-4)/len,g=(6*t-2)/len
 const X=k*dx+a[3]*l+b[3]*g,Z=k*dz+a[4]*l+b[4]*g
 return [x,z,U/N,V/N,N,(X*V-Z*U)/(N*N)]
}
function northPoint54(x,z){
 let i=0,j=northKnots54.length-1
 while(j-i>1){
   const n=(i+j)>>1,b=northKnots54[n]
   if((x-b[0])*b[3]+(z-b[1])*b[4]<0)i=n
   else j=n
 }
 const a=northKnots54[i],b=northKnots54[j]
 let s=a[2]+((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(b[2]-a[2]),off=0
 for(let t=0;t<7;t++){
   const [X,Z,u,v,speed=1,k=0]=northFrame54(s),du=x-X,dv=z-Z
   off=du*v-dv*u
   const err=du*u+dv*v
   if(Math.abs(err)<1e-7)break
   s+=err/Math.max(.389,speed-k*off)
 }
 return [s,off]
}
function groundPoint54(u,s){
 return [bx54+bc54*u+bs54*s,bz54-bs54*u+bc54*s]
}
// At the park the signed greenway turns east through a quarter arc.
// Give that bend its own stationing so riders remain on a true normal
// even as the forward tangent becomes perpendicular to West Street.
const plaza54=4120,end54=4164.6,r54=8.903,alpha54=pi*.5+.163
const along54=r54*alpha54,cx54=center54(plaza54)+r54
const ex54=cx54-r54*cos(alpha54),ez54=plaza54+r54*sin(alpha54)
function band54(s,off=0){
 if(s<northStart54){
   const [x,z,u,v]=northFrame54(s)
   return [x+off*v,z-off*u]
 }
 if(s<=plaza54)return [center54(s)+off,s]
 const t=s-plaza54
 if(t<along54){
    const a=t/r54
    return [cx54-(r54-off)*cos(a),plaza54+(r54-off)*sin(a)]
 }
 return [ex54+(t-along54)*sin(alpha54)+off*cos(alpha54),ez54+(t-along54)*cos(alpha54)-off*sin(alpha54)]
}
function plazaPoint54(u,v){
 const dx=u-ex54,dz=v-ez54,run=dx*sin(alpha54)+dz*cos(alpha54)
 if(run>0)return [plaza54+along54+run,dx*cos(alpha54)-dz*sin(alpha54)]
 const a=cx54-u,b=v-plaza54
 return [plaza54+r54*Math.atan2(b,a),r54-Math.hypot(a,b)]
}
function lane54(x,z){
 const a=x-bx54,b=z-bz54,s=a*bs54+b*bc54,u=a*bc54-b*bs54
 if(s<northStart54)return northPoint54(u,s)
 if(s>=plaza54&&u>cx54-150)return plazaPoint54(u,s)
 return [s,u-center54(s)]
}
const crossings54=[[-118.66,-117.24,-109.24,-107.8],[150.92,152.18,155.082,156.276],[229.839,231.276,236.883,238.134]]
// The two lanes drop together to the carriageway surface inside
// each curb. A grade with traffic supplies the road IDs for city actors.
const grade54=[
 [2680.49,2692.042,1902,14391],[2766.091,2776.105,12251,171],
 [2906.816,2922.287,2437,14527],[3073.743,3084.805,6230,14726],
 [3218.975,3234.621],[3374.086,3391.722,13839],
 [3527.42,3541.05,13342,14849],[3762.46,3774.741,14702,14563],
 [4102.124,4114.298,14743,11155]
]
for(const [a,b] of grade54)crossings54.push([a,a+1.45,b-1.45,b])
// With the path running parallel to West Street, bike traffic waits
// before the pedestrian crossing at each end of the vehicle approach.
const stop54=[
 [2677.722,2699.301],[2756.67,2785.265],[2897.033,2930.718],
 [3064.77,3095.283],[3216.207,3237.389],[3360.97,3394.49],
 [3518.801,3547.89],[3759.692,3777.509],[4099.356,4117.066]
]
const stem54=[
 [2675.759,2700.257],[2762.7,2779.228],[2903.425,2924.338],
 [3070.62,3087.638],[3215.048,3239.352],[3369.355,3396.453],
 [3519.473,3548.486],[3757.729,3779.472],[4097.393,4119.029]
]
function path54(s,offset=0){
 if(s<northStart54){
    // At the Pier 57 turn-in the cars cross obliquely. Pitch the
    // entire crossing to meet the survey on each side of the curve.
    if(s< -382&&s> -400)return .029-.145*ramp(-398.49,-396.947,s)*ramp(-383.637,-385.233,s)
    if(s< -295&&s> -313){
       const v=s+offset*.543
       return .029-.145*ramp(-307.137,-305.681,v)*ramp(-301.041,-302.548,v)
    }
    return .029
 }
 if(s< -119||s>4115||s>239&&s<2680||s> -107&&s<150)return .029
 for(let i=0;i<crossings54.length;i++){
   const row=crossings54[i]
   if(s>row[0]&&s<row[3])return .029-.145*ramp(row[0],row[1],s)*ramp(row[3],row[2],s)
 }
 return .029
}
function laneContact54(x,z){
 const raw=(x-bx54)*bs54+(z-bz54)*bc54
 if(raw<northStart54&&raw> -405)return path54(...northPoint54((x-bx54)*bc54-(z-bz54)*bs54,raw))
 return path54(raw)
}
const way54=window.HudsonGreenway={
 min:northEnd54,max:end54,local:lane54,center:s=>s>=northStart54&&s<=plaza54?center54(s):band54(s)[0],
 spot:(s,side=0)=>s>=northStart54&&s<=plaza54?groundPoint54(center54(s)-side*1.081,s):groundPoint54(...band54(s,-side*1.081)),
 height:laneContact54,grades:grade54,stops:stop54
}
let coastRelief=()=>0
// Three shallow survey slots cross a foot approach between the asphalt
// shoulder and the refuge ramp. These footings are also walk surfaces.
const aprons54=[436.685,2329.401,2498.359]
function walk54(x,s){
 if(s<northStart54){
   if(s<way54.min||x< -128||x>658)return null
   const [v,u]=northPoint54(x,s)
   if(v<way54.min-.001||v>northStart54+.001||Math.abs(u)>10.393)return null
   const y=Math.abs(u)<=2.282?path54(v,u):soil54(u,v,0)
   return y===null?null:coastRelief(...groundPoint54(x,s))+y
 }
 if(s>plaza54+12||x< -41.622||x>206.111)return null
 if(s>plaza54){
    const [v,d]=plazaPoint54(x,s)
    return Math.abs(d)<=2.282&&v<end54+.001?coastRelief(...groundPoint54(x,s))+.029:null
 }
 const c=center54(s),delta=Math.abs(x-c)
 if(delta>10.392)return null
 if(x>c+2.282&&x<c+3.772&&aprons54.some(v=>Math.abs(v-s)<1.991)){
   return coastRelief(...groundPoint54(x,s))+.021
 }
 const y=delta<=2.282?path54(s):soil54(x,s,c)
 return y===null?null:coastRelief(...groundPoint54(x,s))+y
}
const poles54=[[9.814,-25.289],[16.925,-13.654],[9.303,-75.371],[18.023,-100.769],[8.195,42.256],[11.7,-134.221]]
const river54=[
 // Follow the measured waterline, with a gap the width of each deck.
 [[59.89,-144.62],[73.476,-110.343],[82.759,-85.952],[81.65,-84.11],[81.494,-77.04]],
 [[81.51,-68.98],[81.5,-62.347],[87.926,-62.426],[109.849,.27],[111.187,3.891],[107.333,3.94],[107.24,12.94]],
 [[107.24,21.067],[107.302,28.542],[120.044,28.453],[140.376,87.51]]
].map(p=>p.map(([x,z])=>quay(x,z)))
const esplanade54=[
 [1.83,-136.139,.046],[-.326,-78.013,.013],[.919,-51.995,.015],
 [1.151,-32.122,-.013],[1.272,28.254,.015],[1.563,42.467,.023]
]
const dock54=[...[-outer,-inside,inside,outer].flatMap(z=>[[portalRear,z+anchorage],[portalFront,z+anchorage]]),[portalFront,anchorage]]
function block54(x,z,eye){
 z-=promenadeOffset
 if(z< -160||z>77||x< -19||x>18||eye>4.199)return false
 if(z> -20.75&&z<12.15&&x>-.687&&x<5.324){
   for(const [u,v] of dock54)if(Math.abs(u-x)<.584&&Math.abs(v-z)<.579)return true
 }
 if(x>7.85)for(const [u,v] of poles54)if((x-u)**2+(z-v)**2<.073)return true
 for(const [u,v,a] of esplanade54){
   if(Math.abs(z-v)>1.351)continue
   const A=x-u,B=z-v
   if(Math.abs(A*cos(a)-B*sin(a))<.469&&Math.abs(A*sin(a)+B*cos(a))<1.284)return true
 }
 if(x> -3&&x< -1.422&&Math.abs(z+21.45)<.847)return true
 if(x>=-.847)return false
 for(const chain of river54)for(let i=1;i<chain.length;i++){
   const [xa,za]=chain[i-1],[xb,zb]=chain[i]
   if(z<Math.min(za,zb)-.387||z>Math.max(za,zb)+.387)continue
   const a=xb-xa,b=zb-za,l=Math.hypot(a,b)
   // Match the inner rail, leaving the full bridge mouth clear.
   const r=clamp(((x-xa)*a+(z-za)*b)/(l*l))
   if((x-xa-r*a-.439*b/l)**2+(z-za-r*b+.439*a/l)**2<.076)return true
 }
 return false
}
const finish54=new WeakMap()
function metals54(k){
 if(finish54.has(k))return finish54.get(k)
 const T=k.T,r=k.rng(548992),C='#ead8bc',D='#313b3d',G='#216989'
 const atlas=k.tex(1024,512,g=>{
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const word=(s,x,y,h,w,c,align='left',f='Arial')=>{
     g.fillStyle=c;g.font='bold '+h+'px '+f;g.textAlign=align;g.fillText(s,x,y,w)
   }
   function stroke(points,w,c){
     g.beginPath();g.moveTo(...points[0])
     for(let i=1;i<points.length;i++)g.lineTo(...points[i])
     g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   function dot(x,y,w,h,c,t=0){
     g.beginPath();g.ellipse(x,y,w,h,t,0,2*pi);g.fillStyle=c;g.fill()
   }
   k.phases(function fadedLetters(){
     const d=g.createLinearGradient(0,0,0,96)
     ;['#422d22','#583829','#774e39','#533124','#452d20'].forEach((c,i)=>d.addColorStop(i*.25,c))
     rect(0,0,1024,96,d)
     word('C U N A R D   W H I T E   S T A R',512,74,71,910,'#9b776042','center','Georgia')
     for(let i=0;i<860;i++){
       const x=r()*1024,y=r()*91,w=.36+1.36*r()
       rect(x,y,w,r()*48,r()>.33?'#33251a29':'#b3654639')
     }
     for(let i=1;i<=6;i++){rect(i*146.28,0,1.4,95,'#301d14');rect(i*146.28+1.6,0,.92,92,'#8d5c44')}
     for(let x=4;x<1024;x+=9.8)for(let y of [8,89]){
        dot(x,y,1.36,1.31,'#352319');dot(x-.31,y-.5,.84,.72,'#bb8962')
     }
   })
   k.phases(function riverWalk(){
     rect(0,96,384,416,D)
     word('PIER 54',24,148,37,318,C)
     word('HUDSON RIVER PARK',26,175,14,331,'#8cb9c5')
     rect(26,192,331,120,'#a3b8b5')
     // Hand-drawn transatlantic steamer with two mast stays, boat deck,
     // funnels, passenger windows and the tide at the former quay.
     rect(26,281,331,31,'#568097')
     rect(117,242,142,29,'#f3e4c8')
     for(let i=0;i<4;i++){
       const x=142+26*i
       rect(x,223,15,21,'#a34930');rect(x,222,15,5,D)
     }
     for(let x of [94,282]){
       stroke([[x,204],[x,270]],2,D)
       stroke([[x-40,264],[x,205],[x+40,264]],1,D)
     }
     stroke([[59,258],[324,258],[310,284],[78,284],[59,258]],1,D)
     g.fillStyle='#273636';g.fill()
     for(let i=0;i<22;i++){
       rect(122+i*6.12,248,3,4,D)
       dot(93+i*9.23,270,1.6,1.6,C)
     }
     for(let i=0;i<51;i++)rect(27+r()*301,288+r()*22,4+r()*21,.53,'#a2babc')
     word('The ocean liners',26,353,30,332,'#fff3db','left','Georgia')
     ;['Cunard steamships once berthed at Pier 54.','In 1912 the Carpathia brought survivors','of the Titanic here. The headhouse arch','still frames the Hudson River waterfront.'].forEach((s,i)=>word(s,26,385+i*24,16,331,'#e8efea'))
     rect(30,479,322,1,C)
     rect(384,96,336,416,'#375d63')
     word('LITTLE ISLAND',409,152,33,280,'#eee6ca')
     word('SOUTH BRIDGE',409,184,18,281,'#afded5')
     rect(409,204,281,253,'#7aa0b1')
     rect(449,239,174,172,'#a7c586')
     rect(664,204,26,253,'#e0d6bf')
     stroke([[668,238],[554,238],[554,277]],9,'#efe0d5')
     stroke([[682,354],[548,354],[491,318],[536,270],[595,285],[579,319],[534,348],[499,387],[552,398],[580,363]],7,'#efe0d5')
     for(let i=0;i<20;i++)dot(455+r()*158,247+r()*153,4+r()*10,4+r()*10,'#639457a6')
     dot(678,352,8,8,'#cb592d')
     word('North Bridge',418,233,12,181,D)
     word('The Glade',504,429,14,169,D)
     word('The Amph',454,309,15,82,D)
     word('P I E R   5 5',409,490,13,273,C)
     rect(720,96,304,416,G)
     rect(740,112,265,377,'#fff0dc')
     word('HUDSON',771,178,55,201,G)
     word('RIVER',773,231,51,195,G)
     word('PARK',771,282,51,188,G)
     word('←   Pier 57',768,354,34,207,D)
     word('Little Island',768,397,29,206,D)
     word('Gansevoort   →',768,448,26,207,D)
   })
 })
 const graphics=new T.MeshStandardMaterial({map:atlas,roughness:.843})
 graphics.name='Pier 54 · the transatlantic liners'
 const iron=k.tex(256,256,g=>{
    g.fillStyle='#63432f';g.fillRect(0,0,256,256)
    for(let section=0;section<4;section++)k.phases(function weatheredIron(){
      for(let i=0;i<518;i++){
        const a=r()*256,b=r()*256
        const w=i>316?.64+r()*2.5:2.9+r()*11.6,h=i<65?27+r()*92:.6+r()*4.7
        g.fillStyle=r()<.55?'#22171524':r()<.61?'#b15b3120':'#cc916421'
        g.fillRect(a,b,w,h)
        if(a+w>256)g.fillRect(a-256,b,w,h)
        if(b+h>256)g.fillRect(a,b-256,w,h)
      }
    })
 })
 iron.wrapS=iron.wrapT=T.RepeatWrapping
 iron.repeat.set(.441,.521)
 const metal=new T.MeshStandardMaterial({map:iron,roughness:.768,metalness:.364})
 metal.name='Pier 54 · oxide and riveted plate steel'
 // A blockwork elevation repeats along the quay, once vertically.
 const facing=k.tex(512,256,g=>{
   const colors=['#827c73','#857b6e','#756e64','#716f69','#8d897f','#a29b8e']
   g.fillStyle='#494540';g.fillRect(0,0,512,256)
   for(let i=0;i<8;i++){
      const shift=(i%2)*-44
      for(let j=0;j<7;j++){
         const x=shift+j*86,y=i*32
         g.fillStyle=colors[Math.floor(r()*6)];g.fillRect(x+.8,y+.97,84.4,30.2)
         g.fillStyle='#d8c6a670';g.fillRect(x+1.1,y+.9,83.6,.94)
         g.fillStyle='#3d2f2034';g.fillRect(x+4*r(),y+28.2,82,1.7)
      }
   }
   for(let i=0;i<3;i++)k.phases(function freezeThaw(){
     for(let n=0;n<1854;n++){
        const x=r()*512,y=r()*256
        g.fillStyle=r()>.65?'#32261b1f':'#e8e3c622'
        g.fillRect(x,y,1+2.5*r(),n%7===0?6+9*r():2.31*r())
     }
   })
   k.phases(function tideMark(){
     for(let i=0;i<512;i++){
        const h=161+6*sin(i*.31)+4.8*r()
        const v=g.createLinearGradient(0,h,0,h+64)
        v.addColorStop(0,'#49382b08');v.addColorStop(.22,'#40422cab')
        v.addColorStop(.71,'#24362bd0');v.addColorStop(1,'#192426f7')
        g.fillStyle=v;g.fillRect(i,h,1,256-h)
     }
   })
 })
 facing.wrapS=facing.wrapT=T.RepeatWrapping
 facing.repeat.set(1/9.047,1/5.163)
 const wall=new T.MeshStandardMaterial({map:facing,roughness:.923})
 wall.name='Pier 54 · tidal bulkhead'
 const r54={graphics,metal,wall}
 finish54.set(k,r54)
 return r54
}
function build54(k,b,lod=0){
 const {T,box,rod}=k,close=lod===0,far=lod===2,rand=k.rng(140054)
 const {metal,graphics}=far?{metal:0x583526}:metals54(k)
 const card=new T.PlaneGeometry(),m=new T.Matrix4(),sz=new T.Vector3()
 function plate(id,x,y,z,w,h,yaw){
   const [u,v,U,V]=[[3,3,1021,93],[3,99,381,509],[387,99,717,509],[724,99,1021,509]][id]
   for(let i=0;i<4;i++)card.attributes.uv.setXY(i,(i%2?U:u)/1024,1-(i<2?v:V)/512)
   k.add(card,graphics,m.makeRotationY(yaw).scale(sz.set(w,h,1)).setPosition(x,y,z))
 }
 function strut(a,c,w,h,col){
   const dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2]
   box(a[0]+dx*.5,a[1]+dy*.5,a[2]+dz*.5,w,h,Math.hypot(dx,dy,dz),col,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)))
 }
 const plinth=0x868077,rust=0x70452f,light=0x985f41,soot=0x3b271e,flange=0x4b3024
 const lower=4.586,crown=7.793,F=portalFront,B=portalRear,half=7.662
 function frames(){
   for(const [x,z] of dock54){
     const full=x===F&&Math.abs(z-anchorage)<.5,h=full?lower:crown
     // The repaired steel feet bolt to individual cast stone collars.
     box(x,1.021,z,.877,2.158,.821,plinth)
     box(x,2.093,z,.912,.079,.856,0xb7af9d)
     box(x,2.184,z,.698,.108,.652,flange)
     if(far){box(x,(h+2.083)*.5,z,.337,h-2.126,.371,metal);continue}
     box(x,(h+2.145)*.5,z,.423,h-2.164,.104,metal)
     for(let side of [-1,1])box(x+.207*side,(h+2.152)*.5,z,.049,h-2.16,.352,metal)
     if(!close)continue
     box(x,.047,z,1.004,.108,.948,0x716657)
     box(x,.197,z,.914,.217,.857,0x938a79)
     box(x,2.229,z,.619,.073,.526,light)
     for(let a of [-1,1])for(let b of [-1,1]){
       const u=x+.271*a,v=z+.213*b
       rod(u,2.244,v,u,2.352,v,.046,0x452d21,6)
       box(u,2.361,v,.033,.017,.033,light,.5)
     }
     for(const j of [-1,1]){
        const v=z+j*.144
        strut([x,2.86,z],[x,2.205,v+j*.131],.114,.062,rust)
        for(let n=0;n<5;n++)box(x+j*.233,2.347+n*.086,z,.034,.027,.034,soot)
     }
   }
   // The river elevation is a simple girder. Only the roadway side
   // has the arch and suspended transom over the two entrance portals.
   for(const [x,w,h] of [[B,outer,1.104],[F,inside,1.09]]){
     box(x,crown-h*.5,anchorage,.15,h,w*2,metal)
     if(far)continue
     for(const t of [-1,1]){
       box(x,crown+((t-1)*.5)*h,anchorage,.412,.081,2*w+.109,metal)
       for(let i=-4;i<=4;i++){
         const z=anchorage+i*(w-.15)/4
         box(x+.079*t,crown-h*.5,z,.099,h-.111,.092,metal)
       }
     }
   }
   for(const j of [-1,1]){
     const z=anchorage+j*(outer+inside)*.5
     box(F,7.539,z,.188,.468,outer-inside+.023,metal)
     if(!far)box(F,7.788,z,.289,.036,outer-inside+.042,light)
   }
   for(let n=0;n<=8;n++){
      const x=.5*(B+F),z=anchorage+[-outer,-12.343,-inside,-4.814,0,4.814,inside,12.343,outer][n]
      if(far&&n%2)continue
      const t=n===2||n===6||n===4
      box(x,7.519,z,F-B+.012,t?.529:.379,t?.211:.125,metal)
      if(close){
         box(x,7.794,z,F-B+.147,.041,t?.431:.291,0x4c3425)
         if(t)box(x,7.247,z,F-B-.046,.066,.41,rust)
      }
   }
   box(F,lower,anchorage,.126,.347,inside*2+.123,metal)
   if(far)return
   for(let j of [-1,1])box(F,lower+.158*j,anchorage,.344,.043,inside*2+.15,flange)
   for(let i=-5;i<=5;i++)if(i){
     const z=anchorage+i*1.484
     box(F,5.735,z,.183,2.018,.175,metal)
     if(close)for(const j of [-1,1])box(F+.093*j,5.738,z,.04,2.027,.244,metal)
   }
   for(let i=-1;i<=1;i++){
      const z=anchorage+i*inside
      for(const j of [-1,1])if(i*j<1){
        strut([F,6.169,z],[F,6.738,z+.623*j],.189,.122,metal)
      }
      box(F+.104,5.73,z,.132,1.817,.283,metal)
   }
   // A faint surviving inscription lies under the tide marks and rust.
   plate(0,F+.145,crown-.552,anchorage,inside*2-.315,.924,pi*.5)
   for(const j of [-1,1]){
      box(F+.209,7.251,anchorage+j*8.761,.165,1.117,.416,metal)
      box(F+.206,7.246,anchorage+j*7.947,.164,1.109,.092,rust)
   }
   if(!close)return
   for(let d of [-1,1])for(let n=0;n<3;n++){
      const x=F+.237*d,z=anchorage+(n-1)*inside
      box(x,6.37,z,.069,.612,.513,rust)
      for(let i=0;i<8;i++){
         const u=x+d*.039,v=z+.143*(i%2?1:-1)
         rod(u,6.192+Math.floor(i/2)*.116,v,u+d*.029,6.192+Math.floor(i/2)*.116,v,.033,soot,5)
      }
   }
   // Park lamps are suspended from the inner lip facing the Hudson.
   for(let i=-7;i<=7;i++){
      const v=anchorage+i*1.947
      box(B,6.642,v,.266,.093,.301,soot)
      rod(B,6.596,v,B,6.54,v,.113,0xe7d7af,8)
   }
   for(const i of [-8,-4,0,4,8]){
      const z=anchorage+i
      box(F+.11,6.618,z,.229,.104,.127,soot)
      box(F+.232,6.591,z,.066,.221,.242,0x3c3a32,0,0,.41)
      box(F+.274,6.601,z,.029,.179,.191,0xdbd2ba,0,0,.41)
   }
 }
 function curve(){
   const h=crown-.027,cz=anchorage,arc=(angle,r)=>[h+r*sin(angle),cz+r*cos(angle)]
   const R=half-.149,d=far?14:close?48:29
   // Rolled flanges follow concentric circular sections. Shared angular
   // samples produce tight intersections without overlapping box ends.
   const ring=(x,w,r,t,col)=>{
     const positions=[],tri=[]
     for(let i=0;i<=d;i++){
       const a=i*pi/d,[y,z]=arc(a,r-t/2),[Y,Z]=arc(a,r+t/2)
       const j=positions.length/3
       positions.push(x+w/2,y,z,x+w/2,Y,Z,x-w/2,Y,Z,x-w/2,y,z)
       if(i<d)for(let k=0;k<4;k++){
          const u=j+k,v=j+(k+1)%4
          tri.push(u,v+4,v,v+4,u,u+4)
       }
     }
     const shape=new T.BufferGeometry()
     shape.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     shape.setIndex(tri);k.add(shape,col);shape.dispose()
   }
   ring(F,far?.28:.149,R,.543,0x714431)
   if(!far){
     ring(F,.414,R-.269,.045,0x453126)
     ring(F,.433,R+.263,.065,0x4b3225)
   }
   box(F-.038,h+.589,cz,.092,1.18,14.71,metal)
   const pitch=1.416
   for(let i=-5;i<=5;i++){
     const v=i*pitch,L=Math.sqrt(Math.max(.11,(R-.255)**2-v*v))+.095
     if(far&&i%2)continue
     box(F+.018,h+.5*L,cz+v,.211,L,.111,metal)
     if(!far)for(let j of [-1,1])box(F+.014+j*.109,h+.5*L,cz+v,.036,L+.009,.197,metal)
   }
   if(far)return
   for(const z of [-1,1]){
     strut([F-.069,h+1.097,cz+z*pitch*4],[F-.069,h+2.171,cz+z*pitch*5],.095,.094,rust)
     strut([F-.047,h+1.17,cz+z*.039],[F-.047,h+3.934,cz+z*pitch],.089,.082,metal)
     strut([B,7.617,cz+z*10.929],[F-.047,h+2.878,cz+z*6.819],.164,.172,metal)
   }
   for(let [y,w,t] of [[1.174,14.303,.091],[3.842,12.441,.197]]){
     box(F+.06,h+y,cz,.155,t,w,metal)
     if(close)box(F+.151,h+y-t*.437,cz,.043,.031,w+.047,light)
   }
   if(!close)return
   for(let n=1;n<89;n++){
      const a=n*pi/89,[y,z]=arc(a,R+.138)
      box(F+.079,y,z,.067,.039,.037,soot,0,-a)
      if(n%15===0){
         const [Y,Z]=arc(a,R)
         box(F+.114,Y,Z,.065,.435,.247,metal,0,pi/2-a)
      }
   }
 }
 function waterfront(index){
   const chain=river54[index]
   const wall=far?0x665f56:finish54.get(k).wall
   const dark=0x303334,rail=0x757c79
   for(let i=1;i<chain.length;i++){
     const [x,z]=chain[i-1],[X,Z]=chain[i],dx=X-x,dz=Z-z
     const a=Math.atan2(dx,dz),L=Math.hypot(dx,dz)
     const p=(s,t)=>[x+dx*s+dz*t/L,z+dz*s-dx*t/L]
     const [u,v]=p(.5,.056),[g,h]=p(.5,.289),[A,B]=p(.5,.439)
     box(u,-2.565,v,.573,5.163,L+.038,wall,a)
     if(far)continue
     box(g,.048+i*.0007,h,.899,.094,L+.221,0x908d83,a)
     box(g,.112+i*.0007,h,.871,.047,L+.163,0xbdb5a3,a)
     box(A,1.199+i*.0006,B,.088,.084,L+.103,rail,a)
     box(A,.202+i*.0008,B,.077,.068,L+.099,dark,a)
     if(close){
        box(A,1.248+i*.0007,B,.079,.025,L+.095,0xbfc0b7,a)
        for(let j=1;j<9;j++)box(A,.2+j*.1035+i*.0007,B,.021,.018,L+.048,0x858989,a)
     }else box(A,.667+i*.0008,B,.033,.033,L+.061,rail,a)
     const n=Math.ceil(L/(close?1.971:4.052))
     for(let q=0;q<=n;q++){
        if(q===n&&i<chain.length-1)break
        const [m,y]=p(q/n,.439)
        box(m,.679,y,.087,1.061,.086,rail,a)
        if(!close)continue
        box(m,.169,y,.201,.073,.199,0x646760,a)
        box(m,.231,y,.149,.107,.122,0x555858,a)
        box(m,1.128,y,.11,.094,.14,dark,a)
        if(q>0&&q<n){
           const [s,t]=p(q/n,.285)
           box(s,.14,t,.866,.009,.027,0x615f58,a)
        }
     }
     const gap=L/Math.max(1,Math.floor(L/7.419))
     for(let d=1.377;d<L-.52;d+=gap){
        const [U,V]=p(d/L,-.364),[j,l]=p(d/L,-.58)
        const top=-.415-rand()*.84
        box(U,(top-5.17)*.5,V,.436,top+5.17,.49,0x43382e,a)
        if(close){
           box(U,top-.111,V,.474,.116,.539,0x54544a,a)
           for(let j0 of [-.519,-2.033,-2.291]){
               box(j,top+j0,l,.05,.122,.506,0x706657,a)
           }
        }
     }
   }
 }
 function streetFixtures(){
   const inky=0x222828,trim=0x48504b
   for(const [u,v] of poles54){
     rod(u,-.319,v,u,8.477,v,.087,inky,7)
     rod(u,0,v,u,1.119,v,.153,inky,7)
     if(!close)continue
     for(let [y,r,h] of [[.211,.231,.446],[.537,.198,.088],[1.118,.193,.172],[1.28,.159,.102],[5.51,.138,.126],[7.842,.128,.146],[8.521,.109,.171]]){
        rod(u,y-h*.5,v,u,y+h*.5,v,r,trim,7)
     }
     box(u,6.018,v,1.226,.066,.078,inky)
     const pts=[[0,7.31],[-.294,7.947],[-.654,8.337],[-1.243,8.668],[-1.442,8.641],[-1.544,8.486]]
     for(let i=1;i<pts.length;i++)rod(u+pts[i-1][0],pts[i-1][1],v,u+pts[i][0],pts[i][1],v,.044,inky,5)
     rod(u,7.916,v,u-1.097,8.657,v,.028,trim,5)
     rod(u,8.128,v,u-.277,8.403,v,.026,trim,5)
     for(let [y,h,r,c] of [[8.401,.22,.057,inky],[8.259,.163,.172,inky],[8.058,.295,.22,inky],[7.881,.077,.274,trim],[7.818,.062,.214,0xe8e4cd],[7.768,.044,.143,0xebe4c7]]){
        rod(u-1.544,y-h*.5,v,u-1.544,y+h*.5,v,r,c,8)
     }
   }
   for(const [u,v,t] of esplanade54){
     k.group(u,0,v,t,()=>{
       box(0,.101,0,.542,.202,2.232,0x9a9084)
       for(let i of [-1,1]){
          const z=i*.947
          box(0,.291,z,.618,.31,.102,trim)
          if(close){
            box(.193,.688,z,.081,.662,.079,inky,0,0,-.203)
            box(-.062,.663,z,.546,.058,.067,trim)
            box(-.293,.531,z,.051,.233,.063,trim)
          }
       }
       const W=0x815236
       box(0,.398,0,.644,.077,2.188,inky)
       for(let n=0;n<5;n++)box((n-2)*.122,.451,0,.112,.051,2.211,n%2?W:0x986147)
       for(let n=0;n<4;n++)box(.245+n*.026,.568+n*.113,0,.076,.104,2.198,n%2?0x845636:0x995e3c,0,0,-.232)
       if(close){
         const s=k.frame().elements
         ;(k.parent.userData.diners??=[]).push([s[12]-.038*s[0],s[14]-.038*s[2],Math.atan2(s[8],s[10])-pi/2,s[13],.476,false,.043,false,'view'])
       }
     })
   }
   if(!close)return
   box(-2.211,.056,-21.45,1.121,.122,1.328,0x988a72)
   for(const d of [-1,1])box(-2.211,1.12,-21.45+d*.524,.117,2.171,.079,trim)
   box(-2.211,1.487,-21.45,.141,1.228,1.037,inky)
   box(-2.211,2.191,-21.45,.31,.087,1.216,0x686961)
   plate(1,-2.136,1.483,-21.45,1.012,1.187,pi/2)
   plate(2,-2.286,1.483,-21.45,1.018,1.191,-pi/2)
   box(8.14,.861,-31.64,.144,1.809,.077,trim)
   box(8.14,1.925,-31.64,.091,1.044,.762,0x444945)
   for(let t of [-1,1])plate(3,8.14+.051*t,1.925,-31.64,.743,1.026,t*pi/2)
 }
 function architecture(){
   k.phases(frames,curve)
   for(let i=0;i<3;i++)k.phases(function bulkhead(){waterfront(i)})
   if(!far)k.phases(streetFixtures)
   k.phases(()=>card.dispose())
 }
 k.group(b.x,0,b.z,b.ry,()=>k.group(0,0,promenadeOffset,0,architecture))
}
window.Landmarks.pier54={
 label:'Pier 54 · Cunard arch',lon:-74.0093362564988,lat:40.74180628711018,north:9.991953259196402,
 w:44,depth:259,h:16.54,bins:[],block:block54,build:build54,
 nearRange:91,midRange:362,phased:true,phaseMid:true,phaseFar:true
}
const zebra54=[[-197.488,4.63],[-100.511,4.877],[-19.246,4.219],[96.361,4.222],[240.501,4.574],[324.156,4.765]]
// Each row measures the side, longitudinal limits, and distance from
// the bicycle center to each outer lip. Curves leave access to the
// service roads, the two bridge aprons and the field entrances.
const islands54=[
 [1,-274,-203.21,5.014,4.989,0],
 [1,-191.33,-124.47,4.874,4.008,0],
 [-1,-94.248,-23.572,9.371,8.581,1],
 [1,-94.321,-68.511,6.689,8.251,1],
 [1,-64.986,-28.829,5.337,5.361,0],
 [1,-13.231,3.447,8.713,8.934,1],
 [1,18.025,84.49,8.492,5.841,1],
 [-1,22.094,84.314,8.571,8.496,1],
 [1,100.028,146.325,5.462,6.019,0],
 [1,161.623,222.011,7.167,6.986,0],
 [1,244.628,317.127,5.738,5.697,0],
 [-1,253.436,317.439,7.761,6.085,2],
 [1,331.109,376.767,5.997,5.862,0],
 [-1,331.117,377.415,9.114,9.912,2]
]
const medianStart=2.579
function bed54(row,s){
 const [sign,start,end,a,b,form]=row,t=(s-start)/(end-start)
 const f=Math.min(1,Math.sqrt(Math.max(0,Math.min(s-start,end-s))*.596))
 const w=mix(a,b,clamp(t))-(form===1&&sign<0?1.439*(1-cos(.392*s))*.76:0)
 return medianStart+.314+(w-medianStart-.314)*f
}
// These routes continue across West Street. The first two values
// give the western ramp centre, the next two its far side. The fifth
// is the median station across the road. Positive and negative ends are
// opposite corners of a pair, zero is a single crossing. Final three
// values place the west footing and avoid utilities at the east post.
const pathCrossings=[
 // Chelsea Piers, the skatepark and the W 29 Street heliport.
 [-62.33,-1408.171,-30.29,-1403.09,-48,32,1,0,1.422,-3.51,3.51,3.51,1.098],
 [-64.98,-1383.53,-33.01,-1380.24,-51.4,32,-1,0,1.151,3.51,3.51,-3.51,1.098],
 [-90.81,-957.79,-64.238,-966.17,-77.601,33,0,0,1.151,3.51,3.51,3.51,1.098],
 [4.19,-623.812,31.834,-624.012,16.314,34,0,0,1.151,-3.51,3.51,3.51,1.098],
 [10.94,-441.749,37.066,-442.462,24.426,35,0,0,1.151,-3.51,-3.89,-3.88,1.098],
 [12.72,-367.865,39.804,-367.335,27.018,36,0,-0.19,1.964,-3.51,-3.51,-3.88,1.098],
 [17.88,418.33,48.92,412.48,31.04,8,1,-0.19,1.407,-4.903],[21.28,435.92,52.64,432.35,34.46,8,-1,-0.19,1.407,3.04],
 [47.58,663.8,79.02,660.18,60.51,9,1,-0.19,1.407,-3.661],[49.76,682.94,81.36,679.6,62.68,9,-1,-0.19,1.08,3.661],
 [64.98,823.69,95.54,820.27,78.38,10,1,-0.19,1.08,-3.661],[66.82,840.66,99.46,837.13,80.29,10,-1,-0.19,1.08,3.661],
 [80.36,976.49,112.68,973.94,94.19,11,1,0,1.407,-3.661],[84.12,1007.83,115.72,1005.3,97.49,11,-1,0,1.08,3.661],
 [93.88,1108.82,125.56,1105.93,107.62,12,1,0,1.734,-3.04],[95.88,1129.95,128.28,1127.26,109.91,12,-1,-0.19,1.08,3.661],
 [113.08,1292.85,143.96,1290.2,126.34,13,0,-0.19,1.08,-3.661],[114.84,1347.6,149.88,1346.17,131.63,14,0,-0.19,1.08,-3.04],
 [131.44,1485.45,165.36,1483.21,145.35,15,0,-0.19,1.08,-3.661],[152.6,1808.48,187.08,1807.86,166.88,16,0,-0.19,1.407,3.868],
 [155.12,1887.1,187.36,1886.61,169.16,17,1,-0.19,1.08,-3.661],[155.8,1908.38,187.96,1908,169.61,17,-1,-0.19,1.08,3.661],
 [158.88,2055.47,191.12,2054.92,172.52,18,0,-0.19,1.407,-3.247],[159.64,2107.08,191.88,2106.73,173.38,19,1,-0.19,1.08,-3.661],
 [160.36,2128.16,192.28,2128.03,173.96,19,-1,-0.19,1.407,3.868],[163.56,2329.38,195.88,2329.31,177.29,20,1,0,1.734,-3.661],
 [163.72,2355.66,196.6,2355.46,177.95,20,-1,0,1.08,3.661],[163.32,2473.23,197.24,2472.52,178.76,21,1,0,1.407,-3.661],
 [163.24,2498.34,197.96,2498.23,178.88,21,-1,-0.19,1.08,3.661],
 // The final three columns shift each post to fit the irregular
 // corners from Chambers Street to the Albany Street bridgehead.
 [157.98,2698.09,199.39,2714.1,174.21,22,0,0,1.151,3.51,3.51,5.257,1.098],
 [156.84,2761.76,198.8,2772.1,176.56,23,1,0,1.151,3.51,3.51,3.51,1.098],
 [156.35,2783.21,199.02,2793.89,175.02,23,-1,0,1.151,3.51,3.51,3.51,1.098],
 [153.73,2900.79,197.84,2902.82,178.97,24,1,0,1.422,-3.51,3.52,3.51,1.992],
 [153.47,2927.41,197.85,2928.87,172.1,24,-1,0,1.151,3.51,-3.51,3.51,1.098],
 [148,3069.68,187.92,3079.93,167.43,25,1,0,1.693,-3.51,-3.51,3.51,1.098],
 [146.64,3093.18,183.84,3104.36,165.24,25,-1,0,1.151,3.51,-3.51,-3.51,1.098],
 [139.3,3366.44,181.22,3379.95,163.13,26,0,0,1.151,-3.51,-3.51,3.51,1.098],
 [133.92,3521.47,176.36,3516.66,155.85,27,1,0,1.151,3.51,3.51,3.51,1.098],
 [131.68,3543.75,173.62,3538.88,153.93,27,-1,0,1.151,4.073,3.51,3.51,0.5],
 // Twelfth Avenue. Only ramps that connect the full crossing to the
 // Greenway are included. West 42nd has both an N and a S crossing.
 [-48.14,-1468.66,-14.21,-1459.5,-34.417,37,0,0,0.211,3.693,-3.693,3.693,0.211],
 [209.174,-2227.877,246.05,-2212.607,225.048,38,0,0,-0.542,4.622,4.011,3.859,2.509],
 [265.787,-2373.927,301.92,-2358.63,279.81,39,-1,0,-0.302,3.871,4.024,3.871,2.532],
 [281.385,-2399.364,318.33,-2385.956,299.187,39,1,0,2.82,-4.092,4.242,3.793,2.603],
 [330.11,-2470.094,365.704,-2454.049,349.656,40,0,0,2.6,-4.065,3.601,3.91,2.683],
 [371.113,-2516.199,402.827,-2505.135,385.274,41,0,-0.19,-0.199,4.224,-3.776,3.776,-0.059],
 [441.308,-2660.273,474.52,-2649.508,456.092,42,0,0,-0.106,4.192,4.34,3.748,2.397],
 [492.649,-2810.152,526.438,-2799.496,507.625,43,0,-0.19,-0.243,4.773,4.477,3.738,2.411],
 [544.68,-2961,578.32,-2949.5,559.08,44,0,0,-0.081,3.917,-3.768,3.768,-0.036],
 [596.651,-3112.375,629.967,-3100.258,611.302,45,0,0,-0.109,3.793,-3.793,3.793,-0.109],
 [644.57,-3263.56,682.21,-3251.13,663.096,46,0,0,-0.218,4.497,3.754,3.754,2.239]
]
const pier66End54=northKnots54.find(p=>p[1]===-1444.929)[2]
const cycleRegions=[
 [378,853,35,615.5,-74.0102899618884,40.73586746545942],
 [853,1324,85,1088.5,-74.01067783222621,40.731594640236644],
 [1324,1781,130,1552.5,-74.01110545149587,40.72740943332269],
 [1781,2218,152,1999.5,-74.01176614286418,40.72341089648963],
 [2218,2578,154,2398,-74.0125602996659,40.71987369879178],
 [2578,2957,153,2767.5,-74.0133298468283,40.71659836289091],
 [2957,3324,136,3140.5,-74.01429290394786,40.71331695799594],
 [3324,3700,122,3512,-74.01521784063975,40.710044162522834],
 [3700,end54,90,3910,-74.01640670893518,40.70656443788705],
 [pier66End54,-1041,-88,-1222.1817867944974,-74.00795188825305,40.75235675969628],
 [-1041,-659,-40,-827.2513500186317,-74.00820306398194,40.74877942505133],
 [-659,northStart54,6,-465.03406322413446,-74.00841037838325,40.745495321912],
 [-1842,pier66End54,-4.26,-1611.85,-74.00617570234793,40.75568166887346,140,360],
 [-2182,-1842,107.52,-1939.592,-74.00419961393735,40.758413570681334,137,348],
 [-2423,-2182,201.915,-2213.979,-74.0025356287312,40.76069943506841,105,254],
 [-2564,-2423,276.267,-2388.589,-74.00131015500607,40.762131748141144,97,149],
 [-2732,-2564,357.211,-2518.365,-74.00009987285279,40.763156152928126,121,164],
 [-3046,-2732,461.98,-2734.457,-73.99843444484623,40.7649087772863,141,321],
 [-3351,-3046,567.402,-3026.576,-73.99660509616034,40.76733457074738,138,316],
 [northEnd54,-3351,641.055,-3297.048,-73.99519052279156,40.76961802281841,95,278]
]
const placeLabels=['Hudson River Park · West Village','Christopher Street · Pier 45','Pier 40 · Hudson River Park','Hudson River Park · Tribeca','Piers 25 and 26',
 'Chambers Street · Battery Park City','Vesey Street · Brookfield Place','Liberty Street · Hudson Greenway','Battery Place · Greenway',
 'Chelsea Waterside · West 29th','Pier 62 · Chelsea Waterside','Chelsea Piers · West 18th',
 'West 30th · Hudson Yards','Javits Center · West 34th','West Midtown · Ferry landing','Circle Line · West 42nd','Pier 84 · West 44th','Intrepid · West 46th','Cruise Terminal · Pier 88','Cruise Terminal · Pier 94']
const gardenZones=[
 // Planting, the low rail and paved tree pits between the heliport,
 // the ferry loop, the aircraft carrier and the cruise terminal.
 [1,-1510.163,-1489.714,4.901,4.813,3],
 [-1,-1510.397,-1489.72,5.596,5.879,4],
 [1,-1525.441,-1520.229,5.3,5.228,5],
 [1,-1632.162,-1543.574,5.371,5.421,3],
 [1,-1697.043,-1633.047,5.469,5.365,3],
 [1,-1755.303,-1697.991,5.128,5.337,5],
 [1,-1818.006,-1756.429,4.878,4.963,3],
 [1,-1841.833,-1829.772,5.086,5.048,5],
 [1,-1908.224,-1842.119,5.188,5.151,3],
 [1,-1994.529,-1909.181,5.347,5.178,5],
 [1,-2078.016,-2015.939,5.019,5.248,3],
 [1,-2116.303,-2079.181,4.791,5.008,5],
 [1,-2181.809,-2139.116,4.898,5.131,3],
 [1,-2223.061,-2182.227,4.998,4.999,3],
 [1,-2283.554,-2253.214,5.123,4.981,3],
 [1,-2390.935,-2323.136,5.327,5.388,3],
 [-1,-2390.439,-2323.087,5.106,5.289,4],
 [1,-2422.764,-2411.667,4.965,4.831,6],
 [1,-2468.366,-2423.119,5.72,5.195,6],
 [-1,-2468.189,-2423.671,4.379,4.672,5],
 [1,-2563.481,-2510.126,5.679,5.317,6],
 [-1,-2558.142,-2510.483,4.796,5.407,5],
 [1,-2570.142,-2564.132,5.991,6.043,6],
 [1,-2634.781,-2597.541,3.303,3.155,6],
 [1,-2700.219,-2658.624,5.001,5.651,6],
 [-1,-2695.339,-2657.483,3.818,4.73,4],
 [1,-2731.836,-2721.56,5.124,4.64,6],
 [1,-2791.445,-2732.271,5.901,5.346,6],
 [1,-2864.253,-2836.118,4.32,4.266,5],
 [1,-2966.322,-2865.947,4.758,4.707,3],
 [1,-3045.781,-2992.817,4.455,4.576,5],
 [1,-3127.248,-3046.16,4.517,4.605,5],
 [1,-3221.167,-3136.509,4.358,4.215,3],
 [1,-3286.309,-3222.146,4.515,4.261,5],
 [1,-3324.071,-3297.535,5.265,4.925,3],
 [1,-3350.789,-3325.117,7.701,5.406,3],
 [1,-3409.316,-3351.247,5.985,8.235,3],
 [1,-3445.424,-3410.162,4.794,6,3],
 [1,-3525.117,-3486.372,5.34,5.557,6],
 [1,-3611.71,-3547.329,5.728,5.924,6],
 [-1,-3611.71,-3547.179,5.838,5.774,4],
 // The Chelsea cycling lanes run alongside the pier entrance road.
 // Keep the loading curb clear and leave the public approaches open.
 [1,-1488.75,-1457.821,5.681,5.511,3],[-1,-1488.152,-1457.817,6.994,6.881,4],
 [1,-1447.247,-1433.129,5.471,5.336,5],
 [1,-1422.162,-1327.922,5.622,5.738,3],[-1,-1421.17,-1354.832,6.243,6.635,4],
 [1,-1319.634,-1218.393,5.458,5.376,3],[-1,-1347.341,-1237.116,5.854,6.769,4],
 [1,-1208.193,-1072.119,5.172,5.278,3],[-1,-1228.047,-1180.432,6.419,6.139,4],
 [-1,-1175.119,-1071.704,7.048,6.175,4],
 [1,-1063.417,-1041.115,4.969,4.935,5],[-1,-1062.04,-1041.207,5.15,5.559,4],
 [1,-1040.895,-1001.975,5.257,4.601,3],[-1,-1040.94,-1001.878,5.072,4.089,4],
 [1,-990.587,-941.209,5.468,7.441,3],[-1,-990.692,-941.224,4.48,5.265,4],
 [1,-930.257,-905.662,7.131,7.893,3],[-1,-930.252,-906.891,6.457,7.921,4],
 [1,-894.024,-836.46,6.697,4.953,3],[-1,-892.814,-839.48,7.824,5.191,4],
 [1,-821.239,-807.278,5.465,4.468,5],
 [1,-782.429,-659.251,4.105,4.049,5],
 [1,-658.765,-633.811,4.017,3.962,5],
 [1,-621.271,-523.741,4.031,4.271,5],
 [1,-517.193,-451.463,4.272,4.572,5],
 [1,-439.689,-406.583,4.368,4.533,5],
 [-1,-364.458,-338.64,4.68,6.231,5],[-1,-335.668,-316.521,5.665,4.124,3],
 [1,-293.418,-275.218,4.297,4.788,5],
 // New abutments respect the measured asphalt width and each gap at
 // a promenade entrance. An open verge on the river side is wider.
 [1,378.49,414.18,5.897,5.931,3],[-1,378.391,415.16,7.947,7.969,4],
 [1,440.511,478.87,5.911,6.055,3],[-1,440.422,530.743,7.543,6.802,4],
 [1,479.27,571.63,6.011,5.694,5],[-1,531.22,633.44,6.717,8.136,4],
 [1,572.33,630.67,5.614,5.651,3],[1,644.021,660.038,7.543,8.013,3],
 [-1,643.645,660.147,7.229,7.852,4],
 [1,669.533,678.611,8.207,8.88,3],
 [1,688.444,731.401,8.884,7.098,5],[-1,688.11,761.7,4.61,6.773,4],
 [1,735.38,818.971,6.054,5.611,3],[-1,762.07,819.76,6.414,6.938,4],
 [1,829.497,836.72,5.782,5.681,3],
 [1,846.09,852.833,5.67,5.712,3],[-1,846.414,852.772,6.212,6.97,4],
 [1,853.136,934.066,5.661,5.846,5],[-1,853.189,928.261,6.24,6.511,4],
 [1,941.287,972.423,7.364,8.161,3],[-1,941.009,972.831,6.084,6.435,4],
 [1,1012.78,1104.85,7.211,5.439,5],[-1,1013.53,1104.32,5.022,4.472,4],
 [1,1114.68,1125.024,5.34,5.531,3],
 [1,1134.493,1194.657,5.469,5.521,3],[-1,1135.023,1194.912,4.673,4.511,4],
 [1,1202.58,1288.303,5.537,5.811,3],[-1,1202.78,1288.111,4.842,5.007,4],
 [1,1298.34,1323.78,5.551,6.259,5],[-1,1298.78,1323.56,6.178,6.228,4],
 [1,1324.279,1343.29,6.219,5.823,3],[-1,1324.337,1343.362,6.429,7.063,4],
 [1,1375.021,1481.382,5.646,5.128,5],[-1,1375.326,1481.223,6.26,5.909,4],
 [1,1491.871,1519.234,5.391,5.44,3],[-1,1491.993,1518.914,5.633,5.617,4],
 [1,1526.101,1611.12,5.257,5.611,3],[-1,1526.551,1611.047,4.982,5.073,5],
 [1,1611.716,1711.32,5.432,5.954,3],[-1,1611.528,1711.46,6.103,6.288,4],
 [1,1728.372,1780.81,5.711,5.493,5],[-1,1728.663,1780.73,4.689,5.391,4],
 [1,1781.343,1804.236,5.506,5.593,5],[-1,1781.291,1804.103,5.401,6.341,4],
 [1,1813.618,1882.169,5.409,5.449,3],[-1,1814.236,1882.223,6.476,6.886,4],
 [1,1893.491,1902.399,5.503,5.514,3],
 [1,1913.461,1970.342,5.61,5.76,5],[-1,1913.231,1970.476,5.191,6.24,4],
 [1,1970.766,2050.877,5.82,5.617,3],[-1,1970.887,2050.712,6.291,6.218,4],
 [1,2060.624,2102.319,5.633,5.441,5],[-1,2060.521,2102.281,7.249,7.486,4],
 [1,2133.838,2217.79,5.669,5.923,3],[-1,2133.393,2217.71,6.923,7.102,4],
 [1,2218.178,2281.597,6.072,7.843,3],[-1,2218.22,2281.693,6.637,6.308,4],
 [1,2291.336,2325.217,7.832,8.104,5],[-1,2291.426,2325.273,6.293,6.201,4],
 [1,2361.33,2393.41,3.684,3.624,5],[-1,2361.57,2402.672,5.931,5.223,4],
 [1,2416.957,2468.519,4.471,5.411,5],[-1,2417.198,2468.33,6.027,6.793,4],
 [1,2478.977,2493.362,5.274,5.421,3],
 [1,2503.375,2577.736,5.552,5.886,3],[-1,2503.241,2577.616,6.157,6.201,4],
 // Chambers Street to the Battery. The interruptions follow the
 // transverse crossings, bridge landings and the Brookfield apron.
 [1,2578.34,2648.817,5.875,5.773,3],[-1,2578.378,2642.528,4.009,4.102,5],
 [1,2651.632,2667.717,5.807,5.776,3],[1,2704.922,2754.584,5.463,5.821,5],
 [-1,2704.449,2754.819,3.929,3.312,4],[1,2786.905,2897.19,5.501,5.392,5],
 [-1,2786.591,2896.485,4.94,3.829,4],[1,2934.119,2945.173,6.396,6.689,3],
 [-1,2934.838,2945.489,5.893,5.41,4],[1,2946.472,2956.724,6.956,5.746,5],
 [-1,2946.372,2956.708,5.246,4.114,4],[1,2957.36,2970.219,5.643,4.398,5],
 [-1,2957.298,2970.047,4.157,4.824,4],[1,2976.992,3023.668,4.565,3.773,3],
 [-1,2976.732,3024.141,3.728,4.418,4],[1,3024.033,3036.652,3.885,5.376,5],
 [1,3037.096,3059.863,5.485,6.067,3],[-1,3036.447,3059.728,5.811,5.045,4],
 [1,3098.922,3150.336,4.388,6.105,5],[-1,3099.186,3150.847,6.906,5.637,4],
 [1,3165.511,3215.184,5.051,4.473,5],[-1,3165.886,3214.877,4.735,4.172,4],
 [1,3240.715,3265.142,7.873,8.169,3],[-1,3240.703,3264.861,4.118,4.233,5],
 [1,3265.657,3323.782,5.095,5.186,5],[-1,3265.622,3323.71,4.446,6.429,4],
 [1,3324.34,3357.791,5.338,5.517,3],[-1,3324.251,3357.833,6.373,6.694,4],
 [1,3409.545,3439.876,6.847,9.92,3],[-1,3412.545,3439.944,6.013,6.887,4],
 [1,3440.24,3499.43,9.943,9.127,3],[-1,3440.226,3471.599,6.908,6.651,4],
 [-1,3472.21,3512.41,4.472,4.682,5],[1,3500.019,3514.188,8.961,6.176,3],
 [1,3551.895,3610.114,5.117,5.179,3],[-1,3552.035,3610.061,5.188,5.87,4],
 [1,3610.459,3699.673,5.262,5.639,5],[-1,3610.569,3699.768,5.907,5.425,4],
 [1,3700.23,3750.409,5.556,5.871,3],[-1,3700.316,3749.919,5.404,5.477,4],
 [1,3787.365,3830.882,5.911,6.189,5],[-1,3792.883,3829.924,8.662,8.933,4],
 [1,3831.348,3910.437,6.161,5.981,3],[-1,3830.384,3909.733,8.632,4.644,4],
 [1,3926.644,3994.983,6.28,5.925,3],[-1,3926.24,3994.878,5.483,8.128,4],
 [1,3995.413,4089.188,5.969,6.04,5],[-1,4026.613,4088.59,8.496,8.349,4]
]
const portage=[
 [-1323.844,4.27],[-1213.64,4.41],[-1067.826,4.727],
 [-935.568,5.267],[-900.188,4.977],[-828.341,4.221],[-520.459,3.336],
 [637.395,4.14],[1198.944,3.563],[1522.318,3.881],
 [1719.805,5.182],[2286.744,4.341],[2411.739,3.553],
 [2973.807,3.444],[3158.879,4.788],[3917.124,4.643]
]
function axisCross(row){
 const [a,s,b,t]=row,m=(t-s)/(b-a)
 if(s<northStart54){
    let r=northPoint54(a,s)[0]
    for(let j=0;j<5;j++){
       const [x,z,u,v]=northFrame54(r)
       r-=(z-s-(x-a)*m)/(v-u*m)
    }
    return r
 }
 let v=s
 for(let i=0;i<4;i++)v=s+(center54(v)-a)*m
 return v
}
function headsFor(row){
 const [a,s,b,t,m,id,end,foot,dx,dz]=row,slope=(t-s)/(b-a)
 // Keep clear of the active refuge surface. The two vehicle heads at
 // a paired junction are mounted at opposite ends of the intersection.
 const d=end||1,shift=d*3.586
 const off=row[12]??1.098
 const w=[a-off,s+(row[10]??shift)-off*slope,foot+.003]
 const mid=[m,s+slope*(m-a)+(row[11]??-shift),.016]
 const e=[b+dx,t+dx*slope+dz,0]
 const arm=Math.max(6.159,(m-a-3.276)*.527+1)
 const second=Math.max(6.147,(b-m-3.249)*.517+1)
 return [w,mid,e,Math.atan(slope),arm,second,end,id]
}
function soil54(x,s,center){
 const u=x-center,a=Math.abs(u)
 if(a<medianStart-.058||a>10.391)return null
 const selection=s>=northStart54&&s<=378?islands54:links54.find(o=>s>=o.start&&s<=o.end)?.group
 if(!selection)return null
 for(const row of selection){
   if(row[0]*u>0&&s>=row[1]&&s<=row[2]&&a<=bed54(row,s)+.062)return row[5]===6?.021:.128
 }
 return null
}
function makeGreenway(zone){
 const [start,end,u,s,lon,lat,w,depth]=zone
 // Stations follow the curved route. Use the local survey envelope to
 // reject distant foot tests, especially north of the ferry terminal.
 const first=depth?s-depth*.5:start-.12,last=depth?s+depth*.5:end+(start<northStart54?54:.12)
 const group=gardenZones.filter(q=>q[1]>start&&q[1]<end)
 const north=start<northStart54
 const rows=pathCrossings.filter(q=>{
   const v=north?axisCross(q):q[1]
   return v>start&&v<end
 })
 const cross=rows.map((q,i)=>[axisCross(q),4.317,i])
 for(const [v,d] of portage)if(v>start&&v<end)cross.push([v,d])
 const heads=rows.map(headsFor),arrows=[],trees=[],poles=[]
 const rail=group.filter(q=>q[5]===6&&q[1]> -3000&&q[2]-q[1]>14)
 const grades=grade54.filter(([v])=>v>start&&v<end)
 for(const q of grades){
    const [,,id,reverse]=q
    if(!id)continue
    const blade=[22,23,24,25,-1,26,27,28,29][grade54.indexOf(q)]
    // The west pole is at the north end of each crossing. At Liberty
    // only eastbound motor traffic crosses the two-way bicycle path.
    for(const d of [-1,1]){
       const v=stem54[grade54.indexOf(q)][d<0?0:1]
       const x=center54(v)+d*3.132
       const slope=Math.atan((center54(v+1)-center54(v-1))*.5)
       poles.push([x,v,d,blade,d>0||!!reverse,slope])
    }
 }
 for(let v=start+14.359;v<end-5.873;v+=34.254){
   if(cross.some(([x])=>Math.abs(v-x)<8.729)||grade54.some(([a,b])=>v>a-8.814&&v<b+8.814))continue
   if(north&&(v> -406&&v< -371||v> -317&&v< -291))continue
   arrows.push(v)
 }
 for(let i=0;i<group.length;i++){
   const row=group[i],[side,a,d,x,y,form]=row
   const west=side<0
   const offset=west?3.898:6.164
   const spacing=west?10.64:9.292
   let j=0
   for(let v=a+offset;v<d-3.612;v+=spacing+1.453*sin(j+i*.449)){
     const width=bed54(row,v),[x,z]=band54(v,side*mix(2.577,width,.52+.075*sin(j)))
     if(width<4.164||!west&&form===5&&j%2===0){j++;continue}
     const h=(west?8.912:7.449)+1.028*sin(i+j*.364)+.735*cos(v*.061),w=Math.min(west?3.946:3.277,h*.396)
     const type=[1,3,4,6,19][(j++ +i)%5]
     if(v>3410&&v<3430)continue
     trees.push([x,v>2656&&v<2659?v-1.116:z,h,w,type,form===6?v:null])
   }
 }
 // The same local coordinates drive shadows, deck contact, posts and
 // rider clearance. Restrict the collision search to each road section.
 function block(x,z,eye){
    const a=x+u,v=z+s
    if(v<first||v>last||a<u-83||a>u+93||eye>10.611)return false
    if(rail.length){
      const [station,offset]=northPoint54(a,v)
      if(Math.abs(offset-2.499)<.19&&rail.some(q=>station>q[1]+2.54&&station<q[2]-2.76))return true
    }
    for(const row of heads)for(let j=0;j<3;j++){
      if(Math.abs(v-row[j][1])<.304&&(a-row[j][0])**2+(v-row[j][1])**2<.087)return true
    }
    for(const [p,t] of poles)if(Math.abs(t-v)<.34&&(a-p)**2+(v-t)**2<.09)return true
    for(const [p,t] of trees)if(Math.abs(t-v)<.401&&(a-p)**2+(v-t)**2<.083)return true
    return false
 }
 const walk=(x,z,eye)=>{
   const v=z+s
   if(north){
      if(eye>8.168||v<first||v>last||x< -91||x>97)return null
      const [t]=northPoint54(x+u,v)
      return t<start-.0002||t>end+.0002?null:walk54(x+u,v)
   }
   if(start>=2578&&eye>8.168)return null
   return v<start-.0002||v>end+.0002?null:walk54(x+u,v)
 }
 return {u,s,lon,lat,w,depth,start,end,group,cross,heads,arrows,trees,poles,grades,walk,block,north}
}
const links54=cycleRegions.map(makeGreenway)
let keys54=['westVillage','christopher','houston','watts','tribeca','chambers','vesey','brookfield','battery','heliport','chelseaBend','chelseaPiers',
 'westThirty','javits','ferry39','circleLine','pier84','intrepid','pier88','pier94']
way54.regions=links54.map(({start,end,u,s},i)=>({start,end,u,s,name:'greenway_'+keys54[i]}))
way54.crossings=pathCrossings
way54.crossingStation=axisCross
way54.riverEntries=links54.filter(o=>o.start>=378&&o.end<=2578).flatMap(o=>o.cross.map(q=>q[0]))
const alleys54=[]
for(let i=0;i<islands54.length;i++){
 const row=islands54[i],[side,a,b,u,v,form]=row
 if(form===0&&i!==4&&i!==10)continue
 const spacing=form===2?7.679:form===1?9.471:12.361
 let j=0
 for(let s=a+4.44;s<b-4.222;s+=spacing+.678*sin(j+i)){
   const q=mix(medianStart,bed54(row,s),.481+.093*sin(2*i+j*19.41))
   const h=(form===2?8.144:5.987)+1.214*sin(i+j*.653)+.746*cos(.674*s)
   const x=center54(s)+side*q
   alleys54.push([x,s,h,Math.min((form===2?3.431:2.317),.365*h),[1,3,4,6,19][(i+j)%5]])
   j++
 }
}
function laneFurnishings54(x,s,eye){
 if(x< -36||x>62||s< -108||s>378||eye>10.112)return false
 for(const row of signal54)for(let i=0;i<3;i++){
    const [u,v]=row[i]
    if((x-u)**2+(s-v)**2<.087)return true
 }
 for(const row of alleys54){
   if(Math.abs(s-row[1])<.396&&(x-row[0])**2+(s-row[1])**2<.081)return true
 }
 return false
}
const routePaving=new WeakMap()
function stripe54(k){
 if(routePaving.has(k))return routePaving.get(k)
 const T=k.T,r=k.rng(54281)
 const asphalt=k.tex(384,1024,g=>{
    const base=g.createLinearGradient(0,0,384,0)
    for(let [x,c] of [[0,'#787571'],[.02,'#676461'],[.071,'#64615f'],[.27,'#535356'],[.51,'#5e5d5f'],[.71,'#555556'],[.936,'#5d5e60'],[.983,'#6a696b'],[1,'#807c75']])base.addColorStop(x,c)
    g.fillStyle=base;g.fillRect(0,0,384,1024)
    g.fillStyle='#c9c8ba'
    g.fillRect(8,0,6,1024);g.fillRect(370,0,6,1024)
    g.fillStyle='#dfbc69'
    for(let i=0;i<4;i++)g.fillRect(188,34+256*i,8.5,108)
    for(let i=0;i<8;i++)k.phases(function cycleGrit(){
      for(let j=0;j<2771;j++){
         let x=384*r(),y=1024*r()
         g.fillStyle=r()<.42?'#12131835':'#e4e7dd2d'
         const a=j%22===0?2+r()*2.48:r()*1.29+.471
         g.fillRect(x,y,a,a*(.39+r()*.837))
      }
      for(let j=0;j<96;j++){
         g.fillStyle=r()<.64?'#25272a2f':'#d0c4ad33'
         const X=r()<.5?11:373
         g.fillRect(X+(r()-.5)*11,r()*1024,2.11,1+.57*r())
      }
    })
    k.phases(function repairs(){
      for(let i=0;i<5;i++){
         let x=r()*390,y=94+r()*856
         g.beginPath();g.moveTo(x,y)
         for(let j=0;j<13;j++)g.lineTo(x+=(r()-.5)*8.9,y+=r()*8.41)
         g.lineWidth=.61+r()*.84;g.strokeStyle='#18192067';g.stroke()
      }
      for(let i=0;i<65;i++){
         const x=r()*384,y=r()*1024
         g.fillStyle=r()<.54?'#27252a15':'#a89e8c0d'
         g.beginPath();g.ellipse(x,y,2.1+r()*7,4+r()*31,.047*r(),0,2*pi);g.fill()
      }
    })
 })
 asphalt.wrapT=T.RepeatWrapping
 const road=new T.MeshStandardMaterial({map:asphalt,roughness:.918})
 road.name='Hudson River Greenway · binder and edge stripe'
 const paint=k.tex(512,512,g=>{
   const cream='#efede0'
   const line=(points,w,c=cream)=>{
      g.strokeStyle=c;g.lineCap='round';g.lineWidth=w
      g.beginPath();g.moveTo(...points[0])
      for(let i=1;i<points.length;i++)g.lineTo(...points[i])
      g.stroke()
   }
   const polygon=(points,c=cream)=>{
     g.fillStyle=c;g.beginPath();g.moveTo(...points[0])
     for(let i=1;i<points.length;i++)g.lineTo(...points[i])
     g.fill()
   }
   const circle=(x,y,r)=>{
      g.strokeStyle=cream;g.beginPath();g.ellipse(x,y,r,r*1.14,0,0,pi*2);g.lineWidth=8.13;g.stroke()
   }
   k.phases(function symbols(){
      polygon([[95,152],[95,103],[37,103],[113,16],[189,103],[130,103],[130,152]])
      circle(53,259,36.6);circle(175,259,36.6)
      line([[53,259],[109,259],[151,213],[175,259]],9)
      line([[53,259],[89,214],[151,214],[144,193],[167,191]],9)
      line([[109,259],[83,196]],9)
      line([[68,196],[97,196]],10)
      polygon([[113,454],[25,329],[201,329]])
      g.fillStyle=cream
      for(let j=0;j<9;j++)g.fillRect(247+29*j,12,13.35,483)
      line([[157,382],[171,382]],1)
      g.globalCompositeOperation='destination-out'
      for(let i=0;i<2800;i++){
         const x=r()*512,y=r()*512
         g.fillStyle='#121926da'
         g.fillRect(x,y,1+r()*2.25,1+r()*1.073)
      }
      g.globalCompositeOperation='source-over'
   })
 })
 const stencil=new T.MeshStandardMaterial({map:paint,alphaTest:.5,roughness:.889})
 stencil.name='Hudson River Greenway · yield and bicycle stencils'
 const m={road,stencil}
 routePaving.set(k,m)
 return m
}
// The four 9A crossings use the city controller. Atlantic shipbuilding
// details on the old arch give way to the black ornamental poles of the
// Greenway. Coordinates here follow the path stationing, in metres.
const signal54=[
 [[21.546,-16.417,.002],[34.029,-23.018,.014],[51.921,-22.967,.002],.00362,6.489,8.11],
 [[20.248,-97.452,.002],[33.854,-103.915,.014],[55.811,-103.608,.002],.01535,6.463,9.711],
 [[-16.529,244.537,.002],[-4.317,237.178,.017],[11.683,236.191,-.189],-.06072,6.381,7.291],
 [[-6.992,327.741,-.189],[5.917,318.103,.017],[24.943,313.943,.002],-.20525,7.337,8.973]
]
const signalStock=new WeakMap()
function intersectionSigns(k){
 if(signalStock.has(k))return signalStock.get(k)
 const names=['W 13 ST','W 14 ST','GANSEVOORT ST','HORATIO ST','WEST ST','9A','ONE WAY','HUDSON RIVER PARK',
 'W 12 ST','W 11 ST','CHARLES ST','CHRISTOPHER ST','MORTON ST','CLARKSON ST','W HOUSTON ST','PIER 40',
 'CANAL ST','WATTS ST','VESTRY ST','LAIGHT ST','N MOORE ST','HARRISON ST','CHAMBERS ST','WARREN ST',
 'MURRAY ST','VESEY ST','LIBERTY ST','ALBANY ST','W THAMES ST','BATTERY PL','PIER A','HRP',
 'W 29 ST','W 23 ST','W 18 ST','W 16 ST','W 15 ST','W 30 ST','W 40 ST','W 42 ST',
 'W 43 ST','W 44 ST','W 46 ST','W 48 ST','W 50 ST','W 52 ST','W 54 ST','12 AV']
 const texture=k.tex(1024,1536,g=>{
   for(let j=0;j<names.length;j++){
      const x=4+512*(j%2),y=2+64*Math.floor(j/2)
      g.fillStyle=j===6?'#303637':j===7?'#285771':'#30684c'
      g.fillRect(x,y,504,60)
      g.strokeStyle='#cddad4';g.lineWidth=1.36
      g.strokeRect(x+3,y+2,498,56)
      g.font='700 52px Arial';g.textAlign='center';g.fillStyle='#f0f1ea'
      g.save();g.translate(x+252,y+49);g.scale(j===7?.872:1.364,1)
      g.fillText(names[j],0,0,j===7?483:333);g.restore()
   }
 })
 const type=new k.T.MeshStandardMaterial({map:texture,roughness:.577,metalness:.087})
 type.name='West Street · blade signs'
 signalStock.set(k,type)
 return type
}
function mast54(k,row,id,near,cycle=false){
 const [r,median,l,slope,westSpan,eastSpan]=row,T=k.T,ink=0x222724,trim=0x373d39,castIron=0x444842,brass=0x86714b
 const blade=near&&intersectionSigns(k),head=k.shared?.signalHeads
 const {box,rod}=k,plane=new T.PlaneGeometry(),round=new T.CircleGeometry(1,12),scale=new T.Vector3(),m=new T.Matrix4()
 function light(axis,n,x,y,z,w,h){
    if(!head)return
    const [a,b,u,v]=head.slot(axis,n)
    const g=n<3?round:plane,attr=g.attributes.uv
    for(let i=0;i<attr.count;i++){
       let r=n<3?.5+.499*g.attributes.position.getX(i):i%2
       let t=n<3?.5+.499*g.attributes.position.getY(i):i<2?1:0
       attr.setXY(i,a+r*u,b+t*v)
    }
    k.add(g,head.material,m.makeScale(w,h,1).setPosition(x,y,z))
 }
 function nameplate(n,y,length,angle){
   k.group(0,y,0,angle,()=>{
     box(length*.5,0,0,length,.328,.029,castIron)
     box(.081,.076,0,.196,.041,.141,ink)
     for(let side of [1,-1]){
       const x=4+512*(n%2),z=3+64*Math.floor(n/2)
       for(let j=0;j<4;j++)plane.attributes.uv.setXY(j,(x+2+j%2*500)/1024,1-(z+1+(j<2?0:57))/1536)
       k.add(plane,blade,m.makeRotationY(side===1?0:pi).scale(scale.set(length-.031,.312,1)).setPosition(length*.5,.001,side*.019))
     }
   })
 }
 function walkHead(yaw,height){
    k.group(0,height,0,yaw,()=>{
      for(let a of [-1,1])rod(a*.189,a*.198,.245,0,a*.228,0,.029,trim,5)
      box(0,0,.221,.732,.521,.19,ink)
      box(0,.019,.307,.653,.438,.033,0x101613)
      for(let j of [0,1])light(0,j+3,(j-.5)*.308,.007,.337,.308,.404)
      box(0,.246,.363,.728,.038,.19,castIron)
      if(near)for(let t of [-1,1])box(t*.339,.013,.374,.027,.43,.153,ink)
    })
 }
 function heads(d,span){
    const x=d*span
    k.group(x,5.723,0,d===1?pi:0,()=>{
      box(0,0,0,.404,1.137,.256,ink)
      box(0,0,.123,.366,1.089,.032,0x151917)
      for(let j=0;j<3;j++){
         const y=.347-j*.347
         rod(0,y,.128,0,y,.17,.153,trim,near?10:6)
         light(1,j,0,y,.179,.136,.136)
         box(0,y+.164,.25,.326,.023,.256,ink)
         if(near)for(let a of [-1,1])box(a*.162,y+.042,.201,.023,.252,.162,ink)
      }
      if(near){
        for(let a of [-1,1]){
          rod(0,a*.55,-.071,0,a*.676,-.071,.041,ink,7)
          box(a*.205,0,-.011,.017,1.047,.17,trim)
        }
      }
    })
 }
 function pole(pair,d){
    const [u,s,foot]=pair,median=!d
    const y=coastRelief(...groundPoint54(u,s))+foot
    const top=median||row[6]&&d!==row[6]?4.11:8.217,span=d===1?westSpan:eastSpan
    k.group(u,y,s,-slope,()=>{
      rod(0,-.184,0,0,top,0,.107,ink,near?10:6)
      rod(0,0,0,0,.537,0,.197,trim,8)
      if(near){
         for(let [H,R,h] of [[.091,.241,.183],[.267,.212,.049],[.511,.208,.087],[.61,.174,.109],[.69,.145,.073],[1.771,.137,.042],[2.104,.132,.039],[2.72,.137,.051],[3.48,.15,.068],[top-.086,.142,.064],[top+.028,.117,.141]]){
           rod(0,H-h*.5,0,0,H+h*.5,0,R,castIron,8)
         }
         box(0,.303,-.182,.179,.277,.061,0x151c18)
         if(d){
           box(0,1.224,.116,.163,.414,.153,0xd4a341)
           box(0,1.298,.192,.141,.21,.017,0xf0eadd)
           rod(0,1.127,.191,0,1.127,.226,.047,0x343733,9)
         }
      }
      if(median||d===1)walkHead(pi*.5,2.493)
      if(median||d===-1)walkHead(-pi*.5,2.493)
      if(!d)return
      if(row[6]&&d!==row[6]){
         if(near)nameplate(id>=37?47:4,3.824,1.579,d*pi*.5)
         return
      }
      const point=(f,h)=>[span*d*f,h,0]
      const chain=[[0,4.637],[.244,5.573],[.558,6.119],[.866,6.419],[1,6.441]]
      for(let i=1;i<chain.length;i++)rod(...point(...chain[i-1]),...point(...chain[i]),.071,trim,7)
      rod(span*d,6.43,0,span*d,6.182,0,.047,ink,6)
      box(0,6.912,0,.137,.093,2.04,ink)
      for(let a of [-1,1])rod(0,6.917,a*.967,...point(.966,6.439),.015,ink,4)
      heads(d,span)
      if(near){
         for(let a of [-1,1]){
           rod(0,6.682,0,0,6.912,a*.548,.029,ink,5)
           rod(0,6.921,a*.993,0,7.072,a*.993,.039,brass,6)
         }
         nameplate(id,3.82,id===2||id===11?2.415:id===3||id>=10?2.095:1.562,d===1?0:pi)
         nameplate(id>=37?47:4,4.186,1.455,d*pi*.5)
         const lamp=[[0,7.364],[-.362,7.896],[-.847,8.248],[-1.301,8.413],[-1.584,8.41]]
         for(let i=1;i<lamp.length;i++){
           const [a,b]=lamp[i-1],[x,y]=lamp[i]
           rod(d*a,b,0,d*x,y,0,.041,trim,5)
         }
         rod(0,7.923,0,-d*1.319,8.427,0,.022,ink,5)
         for(let [H,R,h,col] of [[8.381,.081,.178,ink],[8.273,.131,.123,trim],[8.151,.19,.193,ink],[7.997,.231,.136,trim],[7.916,.272,.049,ink],[7.862,.217,.06,0xf1ebcf],[7.809,.147,.059,0xf6edd0]]){
           rod(-d*1.584,H-h*.5,0,-d*1.584,H+h*.5,0,R,col,7)
         }
      }
    })
 }
 function cycleSignal(){
   const [x,s,d,sign,motor,slope]=row
   const floor=coastRelief(...groundPoint54(x,s)),top=5.262
   k.group(x,floor,s,slope,()=>{
      rod(0,-.203,0,0,top,0,.093,ink,near?10:6)
      rod(0,.012,0,0,.682,0,.181,trim,near?12:6)
      if(near){
         for(const [y,r,h,c] of [[.072,.24,.163,castIron],[.219,.203,.113,trim],[.564,.186,.085,castIron],[.711,.151,.106,trim],[.793,.127,.094,ink],[1.374,.121,.063,castIron],[2.004,.113,.063,castIron],[2.728,.118,.061,trim],[3.454,.128,.076,trim],[4.064,.121,.066,trim],[4.981,.132,.072,trim],[5.255,.153,.084,castIron],[5.337,.122,.102,ink],[5.401,.077,.076,brass]]){
            rod(0,y-h*.5,0,0,y+h*.5,0,r,c,10)
         }
         for(let j=0;j<10;j++){
            const a=j*pi*.2,X=.18*cos(a),Z=.18*sin(a)
            rod(X,.232,Z,X,.56,Z,.016,castIron,5)
         }
         nameplate(sign,4.697,sign===22?2.114:1.812,d<0?0:pi)
         nameplate(4,5.074,1.493,d*pi*.5)
      }
      function face(axis,h){
         const bike=axis===1,paint=bike?0x283c33:0xc99236,diameter=bike?.101:.133
         const gap=bike?.258:.318,w=gap+.074
         const side=bike?pi*(d>0?1:0):-.5*pi*d
         k.group(0,h,0,side,()=>{
            rod(0,0,.014,0,0,.198,.068,ink,6)
            for(let j of [-1,1])rod(0,j*gap*1.238,0,0,j*gap*1.238,.178,.034,trim,5)
            k.box(0,0,.234,w,gap*3.143,.218,paint)
            k.box(0,0,.343,w-.021,gap*3.003,.019,ink)
            for(let j=0;j<3;j++){
               const y=gap*(1-j)
               if(near)rod(0,y,.35,0,y,.389,diameter+.011,castIron,10)
               light(axis,j,0,y,near?.397:.37,diameter,diameter)
               k.box(0,y+gap*.463,.439,w-.043,.022,.186,paint)
               if(near)for(let sign of [-1,1]){
                  k.box(sign*(w*.5-.034),y+.046,.429,.016,gap*.627,.133,paint)
               }
            }
         })
      }
      face(1,2.748)
      if(motor)face(0,3.768)
   })
 }
 if(cycle){
   cycleSignal()
   plane.dispose();round.dispose()
   return
 }
 pole(r,1);pole(l,-1);pole(median,0)
 plane.dispose();round.dispose()
}
function route54(k,b,lod,section=null){
 if(lod===2)return
 const {T}=k,{road,stencil}=stripe54(k)
 function sheet(p,w,I,m){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(w,2))
   g.setIndex(I)
   k.add(g,m);g.dispose()
 }
 const point=(s,offset=0,depth=0)=>{
   const [x,t]=band54(s,offset)
   return [x,coastRelief(...groundPoint54(x,t))+path54(s,offset)+depth,t]
 }
 function meadows(){
   const near=!lod,r=k.rng(541273+(section?.start||0)),rows=[]
   const at=(x,s)=>coastRelief(...groundPoint54(x,s))
   // Narrow cast stone edges meet the surveyed curb. The crown of each
   // bed is separate, avoiding strips of untextured original fill between
   // the path and the median as the riverbank turns inland.
   const earth=k.mat(0x594634,.947)
   // Give the garden renderer four bounded sections for distance culling.
   const beds=Array.from({length:section?2:4},(_,i)=>near&&window.CityBotanical?.(k,{name:'Hudson River Greenway',seed:442117+i*8+(section?.start||0),fine:false}))
   const foliage=[0xeee5c6,0xdce3cb,0xa78cc5,0xd8a858,0xa69776,0xc6aa62]
   // The part of Twelfth Avenue alongside Piers 83 and 84 has
   // a paved curb strip, young trees in individual pits and a low fence.
   // A separate surface follows the grade at the same stations as the path.
   function pavers(row){
      const [,a,d]=row,N=Math.ceil((d-a)/1.881)
      const pos=[],indices=[],back=[],sides=[],edges=[]
      const atPoint=(s,u,h)=>{
         const [x,z]=band54(s,u)
         return [x,at(x,z)+h,z]
      }
      function finish(u,v,w,c,h=.021){
         const X=v[0]-u[0],Z=v[2]-u[2],Y=v[1]-u[1],l=Math.hypot(X,Z)
         if(l<.015)return
         k.box((u[0]+v[0])*.5,(u[1]+v[1])*.5,(u[2]+v[2])*.5,w,h,Math.hypot(l,Y),c,Math.atan2(X,Z),-Math.atan2(Y,l))
      }
      for(let i=0;i<=N;i++){
         const s=mix(a,d,i/N),width=bed54(row,s)
         const A=atPoint(s,2.282,.021),B=atPoint(s,width,.021)
         const j=pos.length/3,t=back.length/3
         pos.push(...A,...B);back.push(...B,B[0],B[1]-.283,B[2])
         if(i){
            indices.push(j-2,j,j+1,j-2,j+1,j-1)
            sides.push(t-2,t,t+1,t-2,t+1,t-1)
         }
         edges.push(B)
         if(near&&i>0&&i<N){
           const W=atPoint(s,2.326,.03),E=atPoint(s,width-.154,.03)
           finish(W,E,.014,0x635e59,.017)
         }
      }
      sheet(pos,new Float32Array(pos.length/3*2),indices,0xa69b8b)
      sheet(back,new Float32Array(back.length/3*2),sides,0x776f65)
      for(let n=1;n<edges.length;n++){
         const A=edges[n-1],B=edges[n]
         finish(A,B,.164,0xc7bdae,.113)
      }
      if(near&&d-a>14&&a> -3000){
         const k0=a+2.674,k1=d-2.894,count=Math.ceil((k1-k0)/2.182)
         let U,V
         for(let j=0;j<=count;j++){
            const s=mix(k0,k1,j/count),W=atPoint(s,2.499,.035),A=[W[0],W[1]+.319,W[2]],B=[W[0],W[1]+.807,W[2]]
            k.rod(...W,...B,.026,0x313a37,6)
            if(j){
               k.rod(...U,...A,.023,0x3c4440,5)
               k.rod(...V,...B,.029,0x343b38,6)
               for(let m=1;m<=9;m++){
                  const f=m*.1,X=mix(A[0],U[0],f),Z=mix(A[2],U[2],f)
                  k.box(X,mix(A[1],U[1],f)+.236,Z,.018,.47,.018,m%2?0x424d46:0x343c38)
               }
            }
            U=A;V=B
         }
      }
   }
   for(const row of section?.group||islands54)k.phases(function rainGarden(){
      if(row[5]===6){pavers(row);return}
      const [dir,a,d,A,B,form]=row,count=Math.ceil((d-a)/(near?1.321:3.1))
      const p=[],I=[],w=[],sidePos=[],edge=[]
      const t=dir>0?1:-1
      function U(x,z,h){
         if(section?.north)[x,z]=band54(z,x)
         return [x,at(x,z)+h,z]
      }
      let last
      for(let i=0;i<=count;i++){
         const s=mix(a,d,i/count),q=section?.north?0:center54(s),width=bed54(row,s),j=p.length/3
         const x=q+t*medianStart,X=q+t*width,left=Math.min(x,X),right=Math.max(x,X)
         const u=U(left,s,.126),v=U(right,s,.126),M=U((left+right)*.5,s,.1935)
         p.push(...u,...M,...v)
         w.push(left,s,M[0],s,right,s)
         const anchor=sidePos.length/3
         for(const e of [u,v])sidePos.push(...e,e[0],e[1]-.483,e[2])
         if(i){
           I.push(j-3,j,j+1,j-3,j+1,j-2,j-2,j+1,j+2,j-2,j+2,j-1)
           const m=anchor
           edge.push(m-4,m,m+1,m-4,m+1,m-3,m-2,m+3,m+2,m-2,m-1,m+3)
         }
         if(last||!i||i===count){
            const curb=(r,c,n)=>{
              const dx=c[0]-r[0],dy=c[1]-r[1],dz=c[2]-r[2],l=Math.hypot(dx,dz)
              if(l<.012)return
              k.box((r[0]+c[0])*.5,(r[1]+c[1])*.5-.131,(r[2]+c[2])*.5,.152,.357,Math.hypot(l,dy)+(n?.039:-.009),n?0xaaa298:i%4===1?0xaca69a:0xbbb4a4,Math.atan2(dx,dz),-Math.atan2(dy,l))
            }
            if(last)for(let n of [0,1])curb(last[n],[u,v][n],0)
            if(i===0||i===count)curb(u,v,1)
         }
         last=[u,v]
      }
      sheet(p,w,I,earth)
      sheet(sidePos,new Float32Array(sidePos.length/3*2),edge,0x888076)
      const plants=beds[section?+(a>=section.s):a< -116?0:a<94?1:a<230?2:3]
      if(!plants)return
      for(let s=a+.913;s<d-.902;s+=(section?1.146:.732)+r()*.449){
         const outer=bed54(row,s),span=outer-medianStart
         const n=Math.max(1,Math.floor(span/(section?1.344:k.eco?1.192:1.031)))
         const shade=sin(s*.164)*.43+.5
         for(let j=0;j<n;j++){
            const margin=.689,atS=s+.313*(r()-.51)
            const offset=medianStart+margin+Math.max(0,span-2*margin)*(j+r()*.624+.159)/n
            const [x,z]=band54(atS,dir*offset)
            let mode
            if(form===4&&j===0)mode=r()>.61?'grass':'laurel'
            else if(j===n-1&&form===1)mode=r()>.34?'laurel':'hydrangea'
            else mode=r()>.76?'perennial':shade>.709?'annual':r()>.47?'grass':'laurel'
            const h=(mode==='laurel'?.888:mode==='hydrangea'?1.045:mode==='grass'?.741:.559)*(.641+.591*r())*(form===2?1:.796)
            const width=Math.min(1.973,span*.868,(span/n)*(.867+.473*r()))
            const hue=foliage[Math.floor(r()*foliage.length)]
            plants.add(mode,x,at(x,z)+.119,z,width,h,hue,{yaw:r()*pi*2})
         }
      }
   })
   const grove=k.world?.motion?.t?.planted
   if(grove)for(let [x,s,h,w,type,v] of section?.trees||alleys54){
      const y=at(x,s)
      if(near&&v!=null){
         const [,,du,dv]=northFrame54(v)
         k.box(x,y+.042,s,1.223,.037,1.754,0x453e31,Math.atan2(du,dv))
         k.box(x,y+.063,s,.988,.029,1.498,0x524537,Math.atan2(du,dv))
      }
      rows.push([x,y+(v==null?.091:.043),s,h,w,.197+.124*r(),type,r()*2*pi])
   }
   if(rows.length)k.phases(function planeTrees(){
      grove(rows,{name:'Hudson River Greenway · elms and locusts',far:!near})
   })
   for(const plants of beds)if(plants)k.phases(function medianFlowers(){plants.flush()})
 }
 function stretch(a,d){
   const p=[],w=[],I=[],sides=[],joints=[]
   const offsets=lod?[-2.28,2.28]:[-2.28,-1.081,0,1.081,2.28],stride=offsets.length
   const n=Math.ceil((d-a)/(section?.north?(lod?.654:.297):lod?1:.486))
   for(let i=0;i<=n;i++){
      const s=mix(a,d,i/n)
      for(let j=0;j<stride;j++){
         const h=offsets[j],u=point(s,h)
         p.push(...u)
         w.push(.5+h/4.56,s/12.276)
         if(i&&j){
            const t=i*stride+j
            I.push(t-1-stride,t-1,t,t-1-stride,t,t-stride)
         }
         if(j===0||j===stride-1){
            const v=sides.length/3
            sides.push(...u,u[0],u[1]-.282,u[2])
            if(i){
               if(j)joints.push(v-4,v,v+1,v-4,v+1,v-3)
               else joints.push(v-4,v+1,v,v-4,v-3,v+1)
            }
         }
      }
   }
   sheet(p,w,I,road)
   sheet(sides,new Float32Array(sides.length/3*2),joints,0x73746f)
 }
 function arrows(){
   const p=[],w=[],I=[]
   function symbol(id,s,lateral,width,depth,side){
     const [u,v,U,V]=[[6,5,220,311],[239,7,509,504],[13,319,210,465]][id]
     const n=Math.ceil(depth/.365),across=id===1?4:1
     for(let i=0;i<=n;i++){
        const t=i/n,sv=s+(t-.5)*depth
        for(let q=0;q<=across;q++){
           const r=q/across,l=lateral+(r-.5)*width,k=p.length/3
           p.push(...point(sv,l,.012))
           w.push(mix(u,U,side<0?r:1-r)/512,1-mix(v,V,side<0?t:1-t)/512)
           if(i&&q)I.push(k-2-across,k-1,k,k-2-across,k,k-1-across)
        }
     }
   }
   for(let s0 of section?.arrows||[-252.89,-212.678,-181.338,-131.641,-82.243,-44.918,-7.16,25.34,70.33,110.108,138.16,176.33,215.07,253.66,280.12,308.979,349.915,367.956]){
      for(let side of [-1,1])symbol(0,s0-1.546*side,-1.081*side,1.09,3.019,side)
   }
   for(let [v,width] of section?.cross||zebra54){
      symbol(1,v,0,4.417,width,-1)
      if(v>2578&&grade54.some(([a,b])=>v>a-11.76&&v<b+11.76))continue
      for(let side of [-1,1])for(let i=0;i<3;i++)symbol(2,v-side*(width*.5+1.232),-side*1.107+(i-1)*.652,.585,.723,side)
   }
   if(!section)for(const [s,t] of [[-123.269,1],[-103.923,-1],[147.722,1],[159.814,-1]]){
      for(let i=0;i<3;i++)symbol(2,s,-t*1.077+(i-1)*.675,.602,.768,t)
   }
   if(section?.end===northStart54){
      for(let [s,t] of [[-401.28,1],[-380.61,-1],[-310.257,1],[-297.883,-1]]){
         for(let i=0;i<3;i++)symbol(2,s,-t*1.077+(i-1)*.675,.602,.768,t)
      }
   }
   if(section)for(let [a,d,id] of section.grades){
      const c=(a+d)*.5
      for(let side of [-1,1]){
         symbol(0,c-.888*side,-1.081*side,1.028,2.792,side)
         const v=stop54[grade54.findIndex(row=>row[0]===a)][side>0?0:1]-2.569*side
         if(id&&v>=section.start+1.525&&v<section.end-1.525)symbol(0,v,-1.081*side,1.05,2.853,side)
         if(!id)for(let i=0;i<3;i++)symbol(2,v,-side*1.086+(i-1)*.688,.58,.74,side)
      }
   }
   sheet(p,w,I,stencil)
 }
 function approaches(){
   const p=[],I=[]
   const patch=(c,d,lo,hi,y)=>{
      const n=Math.ceil((d-c)/.319)
      for(let i=0;i<=n;i++){
         const v=mix(c,d,i/n),j=p.length/3
         for(const side of [lo,hi])p.push(...point(v,side,y))
         if(i)I.push(j-2,j,j+1,j-2,j+1,j-1)
      }
   }
   for(let v of aprons54)if(v>=section.start&&v<section.end){
      patch(v-1.991,v+1.991,2.25,3.775,-.008)
      sheet(p,new Float32Array(p.length/3*2),I,0xb7b0a6)
      I.length=p.length=0
   }
   for(const [a,b,id] of section.grades){
      if(!id)continue
      for(let side of [-1,1]){
         const v=stop54[grade54.findIndex(row=>row[0]===a)][side>0?0:1]
         const x=-side*1.083
         patch(v-.164,v+.164,x-1.009,x+1.009,.011)
      }
   }
   if(p.length)sheet(p,new Float32Array(p.length/3*2),I,0xe5e2cf)
 }
 function yieldMarkings(){
   // Drivers leave the pier under a separate give-way line. The direction
   // of those teeth is perpendicular to those in the bicycle lanes.
   const rect=new T.PlaneGeometry(),m=new T.Matrix4(),size=new T.Vector3()
   for(let j=0;j<4;j++)rect.attributes.uv.setXY(j,(j%2?210:13)/512,1-(j<2?319:465)/512)
   for(let [s,side] of [[-116.373,1],[153.361,1],[234.127,1],[234.127,-1]]){
      const u=center54(s)-3.323*side
      for(let n=-2;n<=2;n++){
         const v=s+n*.574,x=u-.097*(v-s)
         const y=coastRelief(...groundPoint54(x,v))-.126
         m.makeRotationY(-pi*.5*side).multiply(new T.Matrix4().makeRotationX(-pi*.5)).scale(size.set(.56,.714,1)).setPosition(x,y,v)
         k.add(rect,stencil,m)
      }
   }
   rect.dispose()
 }
 function route(){
   const start=section?.start??-275,end=section?.end??378
   for(let s=start;s<end;s+=54)k.phases(function greenway(){stretch(s,Math.min(end,s+54))})
   if(!lod)k.phases(arrows)
   if(!lod&&!section)k.phases(yieldMarkings)
   if(section){
      k.phases(approaches)
      for(let pole of section.poles)k.phases(function bikeSignal(){mast54(k,pole,0,!lod,true)})
   }
   k.phases(meadows)
   const heads=section?.heads||signal54
   for(let i=0;i<heads.length;i++)k.phases(function parkwaySignal(){mast54(k,heads[i],heads[i][7]??i,!lod)})
 }
 k.group(b.x,0,b.z,b.ry,()=>section?k.group(-section.u,0,-section.s,0,route):route())
}
window.Landmarks.hudsonGreenway={
 label:'Hudson River Greenway · Chelsea',lon:-74.00943476812017,lat:40.74138060562511,
 north:9.991953259196402,w:63,depth:760,h:6.19,bins:[],absoluteY:true,
 init(k){coastRelief=k.height||(()=>0)},walk:walk54,block:laneFurnishings54,build:route54,
 nearRange:90,midRange:384,phased:true,phaseMid:true
}
for(const [i,q] of links54.entries()){
 window.Landmarks[way54.regions[i].name]={
   label:placeLabels[i],lon:q.lon,lat:q.lat,north:9.991953259196402,
   w:q.w||(q.north?154:108),depth:q.depth||q.end-q.start+(q.north?18:0),h:8.42,bins:[],absoluteY:true,
   walk:q.walk,block:q.block,build:(k,b,lod)=>route54(k,b,lod,q),
   nearRange:83,midRange:263,phased:true,phaseMid:true
 }
}
// Gansevoort Landing sits on a reclaimed piece of the old West Street
// apron. Its curved footprint clips the artwork and the walked surface.
// Positions share the Greenway's stationing. This group streams separately
// to avoid loading its garden from Chelsea Piers.
const landingU=28,landingS=254
const landingEdge=[
 [225.43,29.312,29.47],[226.11,25.18,30.865],[226.93,23.023,31.513],
 [228.342,20.569,31.889],[230.293,19.237,31.722],[232.185,19.023,31.684],
 [235.18,19.596,31.994],[238.942,20.771,32.369],[242.794,22.011,32.87],
 [249.076,24.645,33.621],[255.789,27.067,34.471],[262.331,28.353,35.256],
 [267.732,28.591,35.713],[272.743,28.35,35.471],[276.211,26.847,34.812],
 [279.043,25.409,33.615],[282.128,23.812,31.943],[283.011,26.734,31.39],[283.838,30.13,30.998]
]
function landingSpan(v){
 if(v<landingEdge[0][0]||v>landingEdge[landingEdge.length-1][0])return null
 let j=1
 while(landingEdge[j][0]<v)j++
 const [a,l,r]=landingEdge[j-1],[d,L,R]=landingEdge[j],t=(v-a)/(d-a)
 return [mix(l,L,t),mix(r,R,t)]
}
function onLanding(x,z){
 const u=x+landingU,s=z+landingS
 if(x< -9.155||x>8.116||z< -29||z>30)return null
 const span=landingSpan(s)
 return span&&u>=span[0]&&u<=span[1]?landingY(u,s):null
}
function landingY(u,s){
 return coastRelief(...groundPoint54(u,s))-.123
}
// Corten planters, paired chaises and the granite perimeter boulders.
// Keep the path between the crib and the active West Street zebra clear.
const tubs54=[
 [21.444,230.353,1.285,-.299,1],[25.932,227.73,.952,-.201,0],
 [29.141,227.438,1.29,-.168,1],[23.513,234.019,1.058,.316,0],
 [30.373,231.828,.954,.134,0],[22.978,240.79,1.294,.397,1],
 [30.964,239.121,1.076,.226,0],[27.198,243.953,1.083,.301,1],
 [25.056,247.012,1.052,.303,0],[31.755,249.332,1.322,.155,1],
 [27.561,253.135,1.169,.372,1],[33.245,256.211,.849,.156,0],
 [29.428,260.453,1.152,.115,0],[34.131,263.653,1.193,.107,1],
 [29.939,268.733,1.311,-.075,1],[34.197,273.541,.971,-.139,0],
 [28.092,276.436,1.117,-.391,1],[30.16,280.538,1.211,-.08,0]
]
const seats54=[
 [26.722,231.318,.393,1],[30.497,244.373,-1.376,0],
 [28.289,249.277,2.704,0],[30.245,256.149,1.982,1],
 [33.876,267.255,-1.06,0],[31.453,273.074,.273,1],[31.032,278.157,1.351,0]
]
const blocks54=[
 [20.491,233.379,.264],[22.091,238.733,.273],[23.934,244.015,.36],
 [26.133,249.889,.318],[28.155,255.304,.213],[28.837,258.086,.124],
 [29.591,263.478,.06],[29.822,266.017,-.03],[29.142,272.076,-.207],
 [26.997,278.86,-.476],[25.823,281.091,-.411]
]
function landingBlock(x,z,eye){
 if(x< -9.779||x>8.231||Math.abs(z)>30.028||eye>9.001)return false
 const u=x+landingU,s=z+landingS
 function box(a,b,t,w,d){
   const A=u-a,B=s-b
   if(Math.abs(B)>1.888||Math.abs(A)>1.888)return false
   return Math.abs(A*cos(t)-B*sin(t))<w*.5+.17&&Math.abs(A*sin(t)+B*cos(t))<d*.5+.17
 }
 for(const [a,b,w,t] of tubs54)if(box(a,b,t,w,w))return true
 for(const [a,b,t] of seats54)if(box(a,b,t,1.437,1.814))return true
 for(const [a,b,t] of blocks54)if(box(a,b,t,.729,1.554))return true
 return false
}
const landingPaint54=new WeakMap()
function landingMaterials(k){
 if(landingPaint54.has(k))return landingPaint54.get(k)
 const {T}=k,r=k.rng(935613)
 // Original motif of the river, wake and daisies. The colour sequence
 // follows the 2024 aerial. No imagery is read at runtime.
 const art=k.tex(384,1280,g=>{
   const navy='#44535b',rose='#d15f78',salmon='#ed8c84',water='#62abc9',jade='#a5c36e',pale='#e7c5a2'
   const wave=(tint,a,path)=>{
      g.beginPath();g.moveTo(...a)
      for(const p of path){if(p.length===2)g.lineTo(...p);else g.bezierCurveTo(...p)}
      g.fillStyle=tint;g.fill()
   }
   const disc=(x,y,r,c)=>{
      g.beginPath();g.arc(x,y,r,0,pi*2);g.fillStyle=c;g.fill()
   }
   const daisy=(x,y,r,a,c)=>{
      g.save();g.translate(x,y);g.rotate(a)
      for(let i=0;i<7;i++){
        g.rotate(2*pi/7)
        wave(c,[0,0],[[r*.21,-r*.51,r*1.09,-r*.541,r*.96,-r*.093],[r*.894,r*.263,r*.318,r*.331,0,0]])
      }
      disc(0,0,.262*r,navy);disc(-.054*r,-.044*r,.214*r,'#ead693')
      g.restore()
   }
   g.fillStyle=navy;g.fillRect(0,0,384,1280)
   wave(rose,[0,0],[[384,0],[384,457],[292,495,263,559,305,671],[349,748,384,723,384,861],[221,966,167,764,201,618],[199,511,86,453,0,516]])
   wave(water,[0,0],[[345,0],[309,114,217,231,153,262],[82,311,71,395,0,416]])
   wave(jade,[331,-1],[[225,145,161,33,128,164],[95,254,293,268,240,364],[359,324,294,177,384,81],[384,-1]])
   wave('#ca738d',[78,325],[[41,409,113,487,225,528],[274,561,269,637,181,687],[113,735,110,907,258,936],[354,951,322,1141,266,1157],[348,1147,407,1108,390,908],[350,812,186,828,228,759],[280,681,423,607,341,500],[271,402,169,412,78,325]])
   wave(salmon,[37,299],[[88,415,184,304,245,393],[294,442,310,514,392,482],[392,393],[340,394,282,297,244,301],[184,325,103,288,37,299]])
   wave('#b85669',[84,1288],[[77,1225,207,1170,225,1101],[253,1012,188,956,233,921],[270,878,350,949,390,925],[392,1288]])
   for(let [x,y,s,c] of [[57,183,42,pale],[176,166,52,'#eab257'],[237,124,19,jade],[108,287,17,water],[110,360,21,rose],[202,430,19,pale],[251,627,43,salmon],[303,866,32,pale],[164,1136,22,salmon],[280,1210,37,rose]])disc(x,y,s,c)
   for(let [x,y,s,a,c] of [[94,109,23,.24,'#d7dacb'],[172,220,20,.14,'#d17f61'],[231,298,32,.41,'#d4d4ac'],[144,403,41,.632,'#e5d8c8'],[258,666,74,.266,'#eb9162'],[291,975,37,.176,'#ed9572'],[200,1201,61,.412,'#e89365']])daisy(x,y,s,a,c)
   for(let j=0;j<37;j++){
      const x=81+r()*273,y=164+r()*1131
      disc(x,y,.892+5.407*r(),r()>.5?'#c76067':'#dec4a7')
   }
   const shadow=(x,s,width)=>{
      const x0=384*(x-18.324)/18.531,y=1280*(s-224.337)/60.781
      const grad=g.createRadialGradient(x0,y,width*8.223,x0,y,width*17.469)
      grad.addColorStop(0,'rgba(42,31,28,.51)');grad.addColorStop(.451,'rgba(36,33,29,.157)');grad.addColorStop(1,'rgba(30,24,22,0)')
      g.fillStyle=grad;g.fillRect(x0-width*18,y-width*18,width*36,width*36)
   }
   for(let [x,s,w] of tubs54)shadow(x,s,w)
   for(let [x,s] of seats54)shadow(x,s,1.682)
   for(let [x,s] of blocks54)shadow(x,s,1.19)
   for(let pass=0;pass<6;pass++)k.phases(function wornPaint(){
      for(let j=0;j<2900;j++){
         const x=r()*384,y=r()*1280
         const a=j%25?1+r()*.813:1.187+r()*2.865
         g.fillStyle=r()<.64?'#30302f36':'#ebebd329'
         g.fillRect(x,y,a,a*(.359+r()*.879))
      }
      for(let j=0;j<4;j++){
         let x=60+r()*240,y=r()*1256
         g.beginPath();g.moveTo(x,y);g.strokeStyle='#3c39362f';g.lineWidth=.684
         for(let i=0;i<20;i++)g.lineTo(x+=(r()-.512)*11,y+=1.76+r()*8.632)
         g.stroke()
      }
   })
 })
 const paint=new T.MeshStandardMaterial({map:art,roughness:.879})
 paint.name='Gansevoort Landing · Hudson wake'
 const grain=k.tex(128,128,g=>{
    const image=g.createImageData(128,128),d=image.data
    for(let i=0;i<d.length;i+=4){
      const v=r()<.056?20+r()*81:78+r()*132
      d[i]=d[i+1]=d[i+2]=v;d[i+3]=255
    }
    g.putImageData(image,0,0)
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.repeat?.set(13.39,44.637)
 grain.colorSpace=T.NoColorSpace
 paint.bumpMap=grain;paint.bumpScale=.00091
 paint.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb *= .597 + .662*texture2D(bumpMap,vBumpMapUv).r;')
 }
 const q={paint}
 landingPaint54.set(k,q)
 return q
}
function landingBuild(k,b,lod){
 if(lod===2)return
 const {T,box,rod}=k,near=!lod,m=landingMaterials(k),r=k.rng(82398)
 const rust=[0x774836,0x70402e,0x633828,0x6e4230,0x805343]
 function mural(){
   const p=[],q=[],I=[],n=near?19:9
   function row(s){
     const [a,b]=landingSpan(s)
     for(let j=0;j<=n;j++){
       const x=mix(a,b,j/n),i=p.length/3
       p.push(x,landingY(x,s),s)
       q.push((x-18.324)/18.531,1-(s-224.337)/60.781)
       if(j&&i>n)I.push(i-n-2,i-1,i,i-n-2,i,i-n-1)
     }
   }
   row(landingEdge[0][0])
   for(let i=1;i<landingEdge.length;i++){
     const a=landingEdge[i-1][0],d=landingEdge[i][0]
     const count=Math.ceil((d-a)/(near?.49:.948))
     for(let j=1;j<=count;j++)row(mix(a,d,j/count))
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(q,2))
   g.setIndex(I);k.add(g,m.paint);g.dispose()
 }
 function granite(){
   for(let i=0;i<blocks54.length;i++){
     const [x,s,yaw]=blocks54[i],h=landingY(x,s)
     k.group(x,h,s,yaw,()=>{
       const top=i%3===0?0xb6b1a8:0xa9a59a
       box(0,.158,0,.716,.48,1.542,top)
       box(0,.424,0,.675,.052,1.499,0xc0bbb1)
       if(near){
         for(let a of [-1,1]){
           box(.343,.405,a*.58,.023,.041,.176,0x746f66)
           box(-.358,.164,a*.491,.014,.113,.239,0x808075)
         }
         if(i===4||i===8)lounger(0,0,0,.45,-pi/2)
       }
     })
   }
 }
 function lounger(x,y,z,h,dir){
   const e=k.frame().elements
   ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,Math.atan2(e[8],e[10])+dir,e[13]+y,h,false,r()*.212-.107,false,'view'])
 }
 function chairs(){
   const slats=[0xb0845d,0xc29670,0xb68963,0xbf9464,0xa97b55]
   let n=0
   for(const [x,s,t,occupied] of seats54){
     const y=landingY(x,s)
     k.group(x,y,s,t,()=>{
       const metal=0x392e29,dark=0x513b32,angle=.583
       for(let sign of [-1,1]){
          const a=sign*.681
          box(a,.191,.264,.066,.516,.934,metal)
          box(a,.616,-.46,.064,.188,1.031,metal,0,angle)
          box(a,.421,-.527,.066,.088,1.166,dark,0,1.073)
          box(a,.14,-.332,.062,.438,.411,dark)
       }
       box(0,.393,.284,1.37,.072,.891,dark)
       box(0,.67,-.477,1.383,.059,.923,dark,0,angle)
       if(near){
         for(let i=0;i<8;i++){
           const a=i*.111-.389
           box(0,.446,.284+a,1.408,.043,.102,slats[(i+n)%5])
           box(0,.719-sin(angle)*a,-.443+cos(angle)*a,1.408,.043,.102,slats[(i+2*n+1)%5],0,angle)
         }
         for(const d of [-1,1]){
           const a=.712*d
           for(const [v,z] of [[.351,.608],[.233,-.24],[.752,-.661]]){
             rod(a-d*.027,v,z,a+d*.005,v,z,.016,0x906e55,6)
           }
         }
         if(occupied)lounger(n%2?.312:-.312,0,.229,.466,0)
       }
     })
     n++
   }
 }
 function garden(){
   const grove=k.world?.motion?.t?.planted,trees=[]
   const flora=near&&window.CityBotanical?.(k,{name:'Gansevoort Landing · planters',seed:294883})
   for(let j=0;j<tubs54.length;j++){
     const [x,s,w,t,tree]=tubs54[j],y=landingY(x,s),h=tree?.883:.748
     const shell=rust[(3*j+1)%rust.length]
     k.group(x,y,s,t,()=>{
       box(0,h*.42,0,w,h*1.073,w,shell)
       box(0,h*.976,0,w-.064,h*.048,w-.064,0x504033)
       if(near){
         for(let d of [-1,1]){
           const z=d*(w*.5-.013)
           box(0,h-.009,z,w,.055,.048,0x8b6250)
           box(z,h-.009,0,.049,.055,w-.051,0x7b513d)
           for(let i=0;i<4;i++){
             const p=(i-1.5)*.211
             const H=h*(.145+.701*r())
             box(p,h-H*.5-.04,d*(w*.5+.002),.028+.038*r(),H,.008,rust[(j+i+1)%rust.length])
           }
           box(0,.032,d*w*.5,w-.086,.051,.019,0x583023)
         }
       }
     })
     if(tree&&grove)trees.push([x,y+h-.038,s,3.389+1.299*r(),1.191+.458*r(),.083+.043*r(),[1,3,4,6,19][j%5],pi*r()])
     if(!flora)continue
     for(let i=0;i<6;i++){
       const a=2*pi*i/6+t,X=x+.298*w*sin(a),Z=s+.298*w*cos(a)
       const mode=(j+i)%4===1?'perennial':i%2===0?'grass':tree?'annual':'laurel'
       flora.add(mode,X,y+h-.033,Z,w*(.41+.139*r()),(.497+.449*r())*(tree?.78:1),i%3?0xd5ae6c:0x9c7fc8,{yaw:a})
     }
     if(!tree)flora.add(j%2?'hydrangea':'grass',x,y+h-.066,s,w,1.036,0xf0e4db)
   }
   if(trees.length)k.phases(function orchard(){grove(trees,{name:'Gansevoort Landing · crabapples',far:!near})})
   if(flora)k.phases(function potting(){flora.flush()})
 }
 k.group(b.x,0,b.z,b.ry,()=>k.group(-landingU,0,-landingS,0,()=>{
   k.phases(mural,granite,chairs,garden)
 }))
}
window.Landmarks.gansevoortLanding={
 label:'Gansevoort Landing',lon:-74.00962970184061,lat:40.73908431580988,north:9.991953259196402,
 w:22,depth:64,h:5.65,bins:[],absoluteY:true,walk:onLanding,block:landingBlock,
 path:[
    [-3.87,-25.76],[-2.86,-20.387],[-2.36,-17.77],[0.25,-14.88],
    [0.793,-9.183],[2.104,-4.609],[3.692,-1.557],[4.084,3.652],
    [3.468,9.117],[3.618,13.871],[4.495,16.574],[4.98,18.437],
    [5.019,21.024],[2.058,21.911],[1.127,24.46],[0.277,27.377],
 ],
 build:landingBuild,nearRange:69,midRange:183,phased:true,phaseMid:true
}
})()
