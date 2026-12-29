// Follow the shared street out of Worth Square, the Fifth Avenue
// bike lane and the 23rd Street crossing into the protected Broadway
// lane. The latter is the same survey used by the paint and city bikes.
;(()=>{
'use strict'
const {abs,max,min,ceil,hypot,atan2,sin,cos}=Math
const origin=[-330.40531,-2423.62297]
const approach=[
  origin,[-326.01,-2414.55],[-318.87,-2412.32],[-310.11,-2414.68],
  [-295.35,-2420.84],[-294.84,-2403.46,'Z'],[-293.08,-2378.05],
  [-292.04,-2352.51],[-289.33,-2321.66],[-288.76,-2312.64,'X'],
  [-254.24,-2315.98]
]
const edges=[],signals=[]
let end=0
function build(){
 if(end)return true
 const path=window.BroadwayCycles
 if(!path?.feed?.length||!path.lines?.[0]?.[2])return false
 const marks=approach.concat(path.feed,path.lines[0][2])
 let [x,z]=origin
 function add(X,Z){
   const length=hypot(X-x,Z-z)
   if(length<.002)return
   const fx=(X-x)/length,fz=(Z-z)/length
   edges.push({x,z,fx,fz,s:end,l:length,b:end+length})
   x=X;z=Z;end+=length
 }
 // Preserve the turn radii at the two wide crossings. Consecutive
 // tangents must never overlap, even on short signal approaches.
 const turns=new Map([[1,4.42],[4,11.95],[9,6.75],[10,6.011]])
 const trims=marks.map((_,i)=>i&&i<marks.length-1?(turns.get(i)||4.18):0)
 for(let i=1;i<marks.length;i++){
   const [X,Z]=marks[i],[px,pz]=marks[i-1],span=hypot(X-px,Z-pz)
   if(trims[i-1]+trims[i]<=span*.99)continue
   const left=turns.has(i-1)?i-1:turns.has(i)?i:-1
   if(left>=0){
     trims[left]=min(trims[left],span*.86)
     const right=left===i?i-1:i
     trims[right]=min(trims[right],span*.99-trims[left])
   }else{
     const ratio=span*.99/(trims[i]+trims[i-1])
     trims[i-1]*=ratio;trims[i]*=ratio
   }
 }
 for(let i=1;i<marks.length-1;i++){
   const [px,pz]=marks[i-1],[X,Z,gate]=marks[i],[nx,nz]=marks[i+1]
   const a=hypot(X-px,Z-pz),b=hypot(nx-X,nz-Z)
   const trim=trims[i]
   const ax=X+trim*(px-X)/a,az=Z+trim*(pz-Z)/a
   const bx=X+trim*(nx-X)/b,bz=Z+trim*(nz-Z)/b
   add(ax,az)
   const n=2*ceil(trim/.78)
   for(let j=1;j<=n;j++){
     const f=j/n,w=1-f
     add(w*w*ax+2*w*f*X+f*f*bx,w*w*az+2*w*f*Z+f*f*bz)
     if(gate&&j===n/2)signals.push({s:end,axis:gate})
   }
 }
 add(...marks[marks.length-1])
 // The two diagonal turns cross another signal axis before merging.
 // Register the painted conflict points along the rounded path, not
 // the extended corner points that were trimmed when rounding it.
 const extra=[[-299.46,-2417.36,'X'],[-252.95,-2312.49,'Z']]
 for(const [X,Z,axis] of extra){
   const [s]=local(X,Z)
   signals.push({s,axis})
 }
 signals.sort((a,b)=>a.s-b.s)
 return true
}
function segment(s){
 let a=0,b=edges.length-1
 while(a<b){
   const middle=(a+b)>>1
   if(edges[middle].b<s)a=middle+1;else b=middle
 }
 return edges[a]
}
function spot(s,side=0){
 if(!build())return origin.slice()
 const e=segment(s),t=max(0,min(s-e.s,e.l))
 return [e.x+e.fx*t-e.fz*side,e.z+e.fz*t+e.fx*side]
}
function local(x,z){
 if(!build()||x< -354||x> -62||z< -2441||z> -1850)return null
 let best=20*20,at,side
 for(let j=0;j<edges.length;j++){
    const e=edges[j],u=x-e.x,v=z-e.z
    if(v< -26||v>e.l+22||abs(u)>e.l+22)continue
    const p=max(0,min(e.l,u*e.fx+v*e.fz))
    const d=(u-p*e.fx)**2+(v-p*e.fz)**2
    if(d<best){
       best=d;at=e.s+p;side=(v*e.fx-u*e.fz<0?-1:1)*Math.sqrt(d)
    }
 }
 return at==null?null:[at,side]
}
// A short look ahead keeps the front tyre on curved paint. Steering
// with the keys always cancels guidance, including while stationary.
function assist(r,rate){
 const p=local(r.x,r.z)
 if(!p||abs(p[1])>.92||p[0]>end-.77)return rate
 const d=min(1.54,1.02+.054*r.speed),u=min(end,p[0]+d),e=segment(u)
 const a=atan2(e.x+e.fx*(u-e.s)-r.x,r.z-e.z-e.fz*(u-e.s))-r.yaw
 const turn=atan2(sin(a),cos(a))
 if(abs(turn)>.625)return rate
 const aim=max(-1.722,min(1.722,2*sin(turn)*r.speed/d))
 r.steer=-atan2(aim*1.066,max(2.31,r.speed))
 return aim
}
function light(r,phase){
 const q=local(r.x,r.z)
 if(!q||abs(q[1])>2.43)return ''
 const s=q[0],e=segment(s)
 if(sin(r.yaw)*e.fx-cos(r.yaw)*e.fz<.13)return ''
 for(let j=0;j<signals.length;j++){
   const gate=signals[j],distance=gate.s-s
   if(distance< -1.6)continue
   if(distance>max(15,r.speed*4.43))return ''
   return !phase||phase===gate.axis?'':phase===gate.axis.toLowerCase()?' · Amber ahead':' · Red ahead'
 }
 return ''
}
// A southbound shared-bike route crosses other lanes at two sharp
// angles. Predict its swept path once per simulation step. A driver
// already past the conflict or able to clear before the bike arrives
// keeps moving. Cars approaching it leave the full crosswalk open.
const samples=new Float64Array(33*5)
let count=0
function upcoming(r){
 count=0
 if(!r||r.manual>0||r.speed<-.01)return null
 const p=local(r.x,r.z)
 if(!p||abs(p[1])>.92)return null
 const s=p[0],cur=segment(s)
 if(sin(r.yaw)*cur.fx-cos(r.yaw)*cur.fz<.81)return null
 const look=min(end-s,max(5,r.speed*2.16+2))
 for(let i=0;i<signals.length;i++){
   const d=signals[i].s-s
   if(d< -12)continue
   if(d>look+6)return null
   break
 }
 for(let d=0;d<=look;d+=.69){
   const u=s+d,e=segment(u),f=u-e.s
   samples[count++]=e.x+f*e.fx
   samples[count++]=e.z+f*e.fz
   samples[count++]=e.fx
   samples[count++]=e.fz
   samples[count++]=d/max(1.7,r.speed)
 }
 return conflict
}
function conflict(car){
 const dx=car.dx,dz=car.dz,side=car.width*.5+.73
 let limit=Infinity
 for(let j=0;j<count;j+=5){
   const x=samples[j]-car.x,z=samples[j+1]-car.z
   if(abs(x*dz-z*dx)>side||abs(dx*samples[j+2]+dz*samples[j+3])>.948)continue
   const d=x*dx+z*dz,room=d-car.len*.5-1.58
   if(d<0||room>30)continue
   // A point already under the bonnet must clear before the next
   // driver stops. Keep a small time buffer for a bicycle accelerating.
   if(d+car.len*.5+1.3<car.speed*(samples[j+4]-.33))continue
   if(room<-.21){
     // A long nose spans multiple samples while the cyclist is turning.
     // Preserve a stop already reached by the leading tyre.
     if(limit<1.03||room> -1.49&&car.speed<1.03)return 0
     return Infinity
   }
   limit=min(limit,max(0,room))
 }
 return limit
}
window.BroadwayRide={origin,upcoming,spot,local,light,assist,get ready(){return build()},get max(){build();return end},get signals(){build();return signals}}
})()
