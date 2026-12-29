'use strict'
// Billings Arcade, C.K.G. carriage road and gatehouse, Fort Tryon Park.
// The upper lawn is a separate walkable surface over the lower driveway.
// Metric source plane and elevations are shared with the Heather Garden.
;(()=>{
const F=window.CityFortTryon
if(!F)return
const {world,local,frame,trace,curve,ramp,lerp,faces,surface,sample,skin,tools,yAt}=F
const {PI,cos,sin,min,max,abs,ceil,floor,hypot,atan2,round,sqrt}=Math
const {contains,inverse}=CityGeo
const half=PI*.5,tau=PI*2,both=[-1,1]
const arc=frame(40.98,73.64,.20515)
const span=23.46,west=-5.156,east=5.76
const xNorth=arc.to(west,-span),xSouth=arc.to(west,span)
const upper=[xNorth,arc.to(east,-span),[55.96,31.9],[61.69,25.171],[67.56,21.3],
 [75.66,33.51],[80.04,49.96],[86.96,69.38],[84.14,84.67],[79.54,90.51],[73.43,95.76],
 [70.71,96.95],[63,97.26],[57.39,96.85],[51.06,95.12],xSouth]
const crest=upper.slice(10)
const facing=upper.slice(1,5)
// Five street-facing bays beneath the west edge of the lawn.
const bays=[-17.12,-8.56,0,8.56,17.12]
const lowerY=v=>47.396-.07643*v
const southSteps=[
  [74.62,94.53,62.126],[73.32,99.612,60.187],[66.542,99.97,56.842],
  [60.43,100.154,54.116],[57.82,104.816,52.512],[57.933,111.357,52.266],
  [56.258,115.92,51.78],[53.921,112.879,50.524],[52.165,107.002,47.758],
  [49.68,102.073,45.697],[46.751,101.858,45.303]
]
const shortSteps=[
 [67.161,128.8,59.972],[61.772,126.167,57.226],[56.456,123.968,54.441],
 [56.333,119.722,52.374],[56.258,115.92,51.78]
]
// The survey sees the two carriageway levels as a single, continuous
// outline. Separate them at the crossover and follow both switchbacks.
const highRoad=[
 [80.054,89.56],[77.633,91.308],[73.919,93.015],[70.231,94.348],
 [65.07,94.663],[60.88,94.307],[56.386,93.465],[52.03,91.453],
 [49.331,88.864],[47.586,85.982],[45.702,81.278],[44.418,76.487],
 [43.604,71.732],[43.258,66.82],[43.456,61.626],[44.49,56.671],
 [46.467,51.867],[48.962,47.673],[52.35,42.667],[55.884,37.67],
 [59.185,33.437],[62.839,28.459],[65.951,23.284]
]
const turn=[
 [65.951,23.284,57.717],[68.189,18.979,57.302],[70.08,14.049,56.96],
 [71.279,9.668,56.648],[71.694,5.49,56.409],[71.507,1.244,56.127],
 [70.887,-2.34,55.913],[69.416,-5.315,55.737],[67.116,-8.947,55.494],
 [64.266,-12.786,55.229],[60.954,-16.454,54.964],[57.624,-19.951,54.73],
 [53.917,-22.018,54.482],[50.011,-22.906,54.274],[45.112,-22.343,54.092],
 [39.717,-20.606,53.854],[35.332,-18.68,53.607],[32.027,-15.74,53.345],
 [29.001,-11.697,53.036],[26.953,-7.157,52.749],[25.949,-2.884,52.542],
 [25.552,2.789,52.203],[25.91,8.93,51.784],[27.496,16.933,51.185],
 [29.997,26.6,50.503],[32.31,35.72,49.866],[34.418,43.68,49.531]
]
const straight=[-span,-17.12,-8.56,0,8.56,17.12,span].map(v=>[...arc.to(0,v),lowerY(v)])
const down=[
 [46.462,100.236,45.34],[46.832,105.771,44.981],[46.68,110.078,44.742],
 [45.921,115.348,44.427],[44.635,120.27,44.192],[42.301,124.978,44.113],
 [38.318,130.482,44.666],[32.621,136.432,46.672],[27.74,139.95,48.248],
 [23.09,142.762,48.841]
]
const lowRoad=[...turn,...straight,...down]
const gateRoad=[
 [77.981,91.203,62.168],[76.84,96.575,62.171],[75.144,103.128,61.949],
 [72.097,112.472,61.219],[69.71,120.102,60.586],[67.023,128.726,59.972],
 [64.184,138.191,58.711],[61.202,148.979,57.396]
]
function strip(points,w,stairs=false){
 const run=[],joints=[]
 for(let i=1;i<points.length;i++){
   const [x,z,y]=points[i-1],[a,b,h]=points[i],d=hypot(a-x,b-z),u=(a-x)/d,v=(b-z)/d
   const g=stairs?min(stairs,d*.208):0
   const at=(t)=>lerp(y,h,ramp(t,g,d-g))
   run.push({x,z,a,b,y,h,d,u,v,w,g,at})
 }
 for(let i=0;i<points.length;i++){
   const t=run[max(0,i-1)],s=run[min(i,run.length-1)],D=max(.331,1+t.v*s.v+t.u*s.u)
   joints.push([(t.v+s.v)/D,-(t.u+s.u)/D])
 }
 for(let i=0;i<run.length;i++){
   const p=run[i],[a,b]=joints[i],[c,d]=joints[i+1]
   p.joint=(t,r)=>[p.x+p.u*t+r*lerp(a,c,t/p.d),p.z+p.v*t+r*lerp(b,d,t/p.d)]
   p.rim=[p.joint(0,-w),p.joint(p.d,-w),p.joint(p.d,w),p.joint(0,w)]
 }
 return run
}
const low=strip(lowRoad,1.784),hill=strip(gateRoad,1.177),high=strip(highRoad,1.685)
const stair=[strip(southSteps,.889,.727),strip(shortSteps,.945,.651)]
const threshold=frame(80.054,89.56,atan2(high[0].u,high[0].v))
const driveMouth=[[-1.685,0],[1.685,0],[1.745,-2.83],[1.29,-4.33],[-1.318,-4.33],[-1.69,-2.88]].map(p=>threshold.to(...p))
const atMouth=(x,z)=>lerp(top(x,z)+.065,yAt(x,z)+.043,curve(threshold.at(x,z)[1],-.386,-4.031))
function close(line,x,z,r=9){
 let q=null,limit=r*r
 for(let j=0;j<line.length;j++){
   const p=line[j],a=x-p.x,b=z-p.z
   if(abs(a)>p.d+r||abs(b)>p.d+r)continue
   const t=a*p.u+b*p.v,w=a*p.v-b*p.u,s=min(p.d,max(0,t)),D=(t-s)**2+w*w
   if(D>=limit)continue
   q={p,t,w,j,d:s,r:sqrt(D),h:p.at(s)}
   limit=D
 }
 return q
}
function road(line,x,z){
 const q=close(line,x,z,line[0].w+.63)
 if(!q)return null
 if(q.r<=q.p.w&&q.t>=0&&q.t<=q.p.d||contains(q.p.rim,x,z))return q
 for(let i of [q.j-1,q.j+1])if(line[i]&&contains(line[i].rim,x,z))return q
 return null
}
const eastRidge=[[22,66],[31,69.76],[50,78.3],[70,84.74],[86,82.306],[90,79.44],[96,73.43]]
const slope=(x,z)=>59.896+.0213*(z-61)+.0561*max(-1,x-49)-1.66*curve(z,47,22)
const ideal=(x,z)=>lerp(slope(x,z),57.721+.0413*(z-23.284),curve(z,43,21))
function top(x,z){
 const w=curve(x,trace(eastRidge,z)-6.81,trace(eastRidge,z)+.09)
 const q=lerp(ideal(x,z),yAt(x,z)+.047,w*curve(z,91.482,84.03)*curve(z,21.35,29.419))
 return max(q,yAt(x,z)+.047)
}
const lips=[[-35,14.5],[0,14.5],[38,22.5],[76,27.9],[115,26.33],[140,20.49]]
function grade(x,z,h){
 if(x>92||x<14.21||z< -41||z>142)return h
 const edge=trace(lips,z),w=curve(x,edge,edge+7.71)*curve(x,92,78)*curve(z,-40,-26)*curve(z,147,135)
 if(!w)return h
 const [u,v]=arc.at(x,z)
 let y=h
 const road=close(low,x,z,17)
 if(road){
   const bank=curve(road.r,4.84,16.66)
   y=lerp(road.h-.361-.057*min(abs(road.w),5),h,bank)
 }
 if(z>3.67&&z<106&&x>31){
   const rest=ideal(x,z)-.16
   const back=curve(u,4.96,13.96)*curve(z,16,31)*curve(z,102,95)*curve(x,89,69)
   y=lerp(y,rest,back)
   if(z<46&&x>47){
     const p=close(high,x,z,10)
     if(p&&(!road||road.r>5.06))y=lerp(y,rest,curve(p.r,10,1.46)*curve(x,45,55))
   }
 }
 // The lower driveway extends beneath the west edge, not over the
 // steep bank beside the upper path. Keep the grade below its paving.
 if(abs(v)<26.87&&abs(u)<8.3){
    const g=curve(abs(v),26.87,23.32)*curve(abs(u),8.3,4.96)
    y=lerp(y,min(y,lowerY(v)-.646),g)
 }
 const t=close(hill,x,z,9.871)
 if(t)y=lerp(y,t.h-.29,curve(t.r,9.871,2.878))
 for(const line of stair){
   const r=close(line,x,z,6.92)
   if(!r)continue
   const limit=r.h-.839-.073*r.r
   y=lerp(y,min(y,limit),curve(r.r,5.268,2.321))
 }
 if(road&&road.r<4.86)y=min(y,road.h-.289)
 if(v> -32&&v<42&&u< -3.3){
   const f=curve(v,-32,-22)*curve(v,42,28)*curve(u,-3.3,-7.03)
   y=lerp(y,min(y,lowerY(v)-.517-.218*abs(u+3.3)),f)
 }
 return lerp(h,y,w)
}
const rails=[crest,[xSouth,xNorth],upper.slice(0,3)]
const avoid=[[40.87,73.667,7.79,25.43,arc.a],[66.377,65.56,19.73,29.81,0],[56.99,41.114,10,11.243,.629],
 [56.86,106.37,9.07,14.52,0],[67.52,99.223,8.937,2.228,0],[60.72,124.151,7.55,3.331,.244],[78.51,131.2,5.5,5.97,-.18],[90.477,146.885,2.65,2.63,0]]
const away=(x,z,p)=>abs(x-p[0])<p[2]&&abs(z-p[1])<p[3]
const place=avoid.map(([x,z,w,d,a])=>[frame(x,z,a),w,d])
function clearPlanting(clear){
 const a=CityGeo.theta-19*CityGeo.radians
 for(let [x,z,w,d,t] of avoid)clear(...world(x,z),w,d,t+a)
 for(let line of [low,hill])for(let p of line){
   clear(...world((p.x+p.a)*.5,(p.z+p.b)*.5),p.w+.976,p.d*.5+.413,a+atan2(p.u,p.v))
 }
}
function mask(x,z){
 if(x<16||x>94||z< -27||z>152.39)return false
 if(contains(upper,x,z))return true
 for(let [o,w,d] of place){
   const [a,b]=o.at(x,z)
   if(abs(a)<w&&abs(b)<d)return true
 }
 return !!close(low,x,z,2.227)||!!close(hill,x,z,1.72)
}
function near(p,x,z,r){
 for(let i=1;i<p.length;i++){
   let [a,b]=p[i-1],u=p[i][0]-a,v=p[i][1]-b,d=u*u+v*v
   if(d<1e-6)continue
   const s=max(0,min(1,((x-a)*u+(z-b)*v)/d))
   if((x-a-u*s)**2+(z-b-v*s)**2<r*r)return true
 }
 return false
}
function slab(x,z){
 return x>30.87&&x<87.099&&z>21.21&&z<97.96&&contains(upper,x,z)
}
function walk(x,z,y){
 if(x<18||x>90||z< -26||z>151)return null
 if(z>92.614&&z<130&&x>45&&x<76.18){
   for(let t of stair){
      const head=t[0]
      if((x-head.x)**2+(z-head.z)**2<.63)return head.y
      const a=road(t,x,z)
      if(a)return a.h
   }
 }
 if(z>88&&x>59.33&&x<80.1){
    const a=road(hill,x,z)
    if(a)return lerp(a.h,yAt(x,z)+.044,curve(z,147.302,148.62))
 }
 if(z>20&&x>36.5&&x<85&&z<98&&y>56.78){
   const q=road(high,x,z)
   if(q)return top(x,z)+.065
   if(x>78&&z<92&&contains(driveMouth,x,z))return atMouth(x,z)
 }
 if(slab(x,z)&&y>=top(x,z)-.859)return top(x,z)
 const p=road(low,x,z)
 if(!p){
   const [u,v]=arc.at(x,z)
   if(abs(u)<2.812&&abs(v)<=span+.013)return lowerY(v)-.053
   return null
 }
 if(z>133.47&&x<37.51)return lerp(p.h,yAt(x,z)+.037,curve(z,134.371,141.611))
 return p.h
}
const posts=[[37.05,44.829],[48.972,99.135],[56.98,110.194],[60.241,127.11],[68.684,98.84],[78.115,97.069]]
function block(x,z,y){
 if(x<15||x>94||z< -26||z>153)return false
 if(z>40&&z<101.44&&x<52.976){
   const [u,v]=arc.at(x,z)
   if(abs(v)<span+.367&&u>west-.341&&u<east+.169&&y<56.84){
     return abs(u)>2.422
   }
   if(y<56.96&&abs(u+2.797)<.437&&abs(v)<span+6.14)return true
 }
 if(z>21&&z<99){
    if(slab(x,z)&&y<top(x,z)-1.067)return true
    if(y>56.937)for(let p of rails)if(near(p,x,z,.491))return true
 }
 for(let [a,b] of posts)if((x-a)**2+(z-b)**2<.139)return true
 if(z>94.571&&z<132&&x>45.9&&x<76.41){
   for(let line of stair){
     const q=close(line,x,z,1.324)
     if(!q||q.t<.533||q.t>q.p.d-.546||q.j===0&&q.t<1.273||q.j===line.length-1&&q.t>q.p.d-2.058)continue
     if(abs(q.w)>q.p.w-.061&&abs(q.w)<q.p.w+.186&&abs(y-q.h-1.655)<1.906)return true
   }
 }
 return false
}

// Bevelled clay road pavers, thin herringbone soffit tiles, squared granite.
// A slightly different mortar, surface wear and hue for every unit.
function palette(k,lod,graniteOnly=false){
 const m=skin(k),cache=k.shared.BillingsStone??={},T=k.T
 function tile(name,unit,count,bank,background,grain,bump,chevron=false){
   if(cache[name])return cache[name]
   const r=k.rng(7513+count)
   const mat=k.paintedSurface(cache,name,384,384,(c,n)=>{
     c.fillStyle=background;c.fillRect(0,0,n,n)
     const w=n/count,gap=min(1.74,w*.078)
     for(let j=-2;j<count;j++)for(let i=-2;i<count;i++){
       const a=chevron?(i+j+count*3)%4:(i+j+count*3)%2
       if(a%2)continue
       const art=chevron&&a===2
       const x=i*w+gap*.5,y=j*w+gap*.5,W=w*(art?1:2)-gap,H=w*(art?2:1)-gap
       c.fillStyle=bank[floor(r()*bank.length)]
       c.fillRect(x,y,W,H)
       c.fillStyle='#fff2ce50';c.fillRect(x+.342,y,W-.932,.942);c.fillRect(x,y+1,.863,H-2.11)
       c.fillStyle='#1815115a';c.fillRect(x+.583,y+H-1.352,W-1.32,1.291);c.fillRect(x+W-1.141,y+1,1.072,H-1.872)
       for(let b=0;b<14;b++){
          c.fillStyle=b%2?'#22271c19':'#eee6c726'
          const u=r()*W,v=r()*H
          c.fillRect(x+u,y+v,min(W-u,1+r()*4),min(H-v,.7+1.4*r()))
       }
     }
   },data=>{
     for(let j=0;j<data.length;j+=4){
       const a=grain*(r()+r()-1)
       data[j]+=a;data[j+1]+=a;data[j+2]+=a
     }
   })
   const size=1/(unit*count)
   mat.name=name;mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping
   mat.map.repeat.set(size,size);mat.map.anisotropy=8
   mat.vertexColors=true;mat.side=T.DoubleSide;mat.userData.localOrigin=true
   if(!k.eco){mat.bumpMap=mat.map;mat.bumpScale=bump}
   return mat
 }
 if(lod>1)return {...m,block:m.stone,terracotta:m.gravel,paver:m.cap}
 const block=tile('Billings granite',.341,12,['#b2ae9e','#a7a696','#a7a394','#9da092','#98998f','#b7b4a6','#a4a59e','#949488'],'#585750',29,.061)
 if(graniteOnly)return {...m,block}
 const terracotta=tile('Guastavino soffits',.131,20,['#cfa968','#c09b61','#d5b477','#bb9457','#cfb67d','#cfaf6f','#b59762','#c2a567'],'#766749',26,.035,true)
 const paver=tile('Beveled carriage pavers',.102,18,['#ad6658','#ac6253','#af705e','#97584e','#995546','#b76b59','#935449'],'#634e49',34,.054)
 return {...m,block,terracotta,paver}
}
const spring=54.331,R=2.873,V=3.173,H=3.183,K=2.913,crown=59.238
function arcade(k,m,lod,T){
 k.group(arc.x,0,arc.z,arc.a,()=>{
   const facing={...m,stone:m.block}
   for(let b of bays)k.phases(function bay(){
      const rise={l:-4.28,r:4.28,base:41.15,spring,radius:V,rise:H,top:crown,lod}
      const w=(-R-west)*.5
      k.group(west+w,0,b,-half,()=>F.vault(k,facing,{...rise,d:w}))
      k.group(R+.325,0,b,-half,()=>F.vault(k,facing,{...rise,d:.325}))
      if(lod<2)ceiling(k,m,lod,b)
   })
   k.phases(function openings(){
      for(let s of both){
        const d=(span-21.4)*.5,v=s*(21.4+d)
        F.vault(k,{...m,stone:m.stone},{l:west,r:east,d,z:v,spring,radius:R,rise:K,base:41.19,top:crown,lod})
        k.box(west+.238,54.899,v,.616,8.833,2.226,m.block)
        k.box(west+.21,59.082,v,.758,.364,2.363,m.cap)
        k.box(east-.283,54.612,v,.812,9.26,2.174,m.block)
        for(let u of [west+.287,east-.321]){
          k.box(u,49.311,v,.865,5.572,2.274,m.block)
          k.box(u,52.198,v,.948,.258,2.416,m.cap)
        }
      }
      // The east side of the passage has five shallow, blind arches.
      T.band(m.stone,[[3.53,-21.52],[3.53,21.52]],()=>41.17,()=>crown,.258,.598)
      k.box(0,crown-.087,0,8.47,.187,45.783,m.stone)
      for(let j=0;j<6;j++){
         const mid=(j-2.5)*8.56
         if(lod<2)rib(k,m,lod,mid,j)
         for(let s of both){
            const x=2.891*s,y=lowerY(mid)
            k.box(x,y+.492,mid,.377,1.293,1.899,m.block)
            k.box(x,y+1.186,mid,.434,.126,1.963,m.cap)
            k.box(x,spring-.128,mid,.491,.254,2.159,m.cap)
         }
      }
   })
   k.phases(function curb(){
      const lo=([u,v])=>yAt(...arc.to(u,v)),path=[[0,-span],[0,span]]
      const a=(u,v)=>lowerY(v)-.053
      surface(k,m.cap,[[-2.981,-span],[3.081,-span],[3.081,span],[-2.981,span]],a,.685)
      for(let s of both){
         const x=1.961*s
         T.lip([[x,-span],[x,span]],(_,v)=>lowerY(v)+.06,.334,.158,m.cap,.018)
      }
      const ledge=[[-2.74,-span-5.615],[-2.74,-span],[-2.74,span],[-2.74,span+5.615]]
      const p=sample(ledge,1.691)
      T.band(m.block,p,(x,z)=>lo([x,z])-.51,(x,z)=>lowerY(z)+.793,.322,.759)
      T.band(m.block,p.map(([x,z])=>[x-.454,z]),(x,z)=>lo([x-.454,z])-.51,(x,z)=>lowerY(z)+.793,.386,.859)
      T.lip(ledge.map(([x,z])=>[x-.223,z]),(_,v)=>lowerY(v)+.926,.573,.157,m.cap,.009)
      for(let [x,z] of [p[0],p.at(-1)]){
         T.band(m.block,[[x,z],[x-.454,z]],(u,v)=>lo([u,v])-.331,()=>lowerY(z)+.793,.363,.723)
      }
   })
 })
}
function ceiling(k,m,lod,b){
 // A shallow sail vault spans the four springing arches. Angular
 // coordinates keep the tile joints equally spaced at the haunches.
 const n=lod?10:21
 faces(k,m.terracotta,q=>{
   const P=(i,j)=>{
     const a=PI*(i/n-.5),h=PI*(j/n-.5),ca=cos(a),cb=cos(h)
     const x=(R+.018)*sin(a),v=(V+.019)*sin(h),f=K*ca,g=H*cb
     const y=spring+sqrt(f*f+g*g)
     const shade=.401+.276*ca+.244*cb+.138*(x<0?1:.38)
     return [x,y,b+v,a*R,h*V+b,shade]
   }
   for(let i=0;i<n;i++)for(let j=0;j<n;j++)q(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1))
 })
}
function rib(k,m,lod,b,j){
 const n=lod?12:27,d=4.28-V
 faces(k,m.terracotta,q=>{
   const p=(i,h,g,t,v=0)=>{
     const a=PI*(i/n-.5)
     return [(R+v)*sin(a),spring+(K+v)*cos(a),b+h+g,a*R,b+h+g,t]
   }
   for(let i=0;i<n;i++){
     const a=p(i,-d,0,.587,.014),b=p(i+1,-d,0,.587,.014)
     q(a,b,p(i+1,d,0,.686,.014),p(i,d,0,.686,.014))
   }
 })
 if(lod)return
 faces(k,m.cap,q=>{
   const arc=(i,d,f,t)=>{
      const a=PI*(i/n-.5)
      return [(R+f)*sin(a),spring+(K+f)*cos(a),b+d,a*R,b+d,t]
   }
   for(let s of both)for(let i=0;i<n;i++){
      const a=d*s*.817,t=.704+.162*sin(11*i+1.27*j)
      q(arc(i,a,-.141,t),arc(i+1,a,-.141,t),arc(i+1,a,.489,t*.723),arc(i,a,.489,t*.723))
      q(arc(i,a,-.141,t*.59),arc(i+1,a,-.141,t*.59),arc(i+1,0,-.141,t*.487),arc(i,0,-.141,t*.487))
      q(arc(i+.039,a+s*.074,-.067,t),arc(i+.974,a+s*.074,-.067,t),arc(i+.974,a+s*.074,.286,t*.941),arc(i+.039,a+s*.074,.286,t*.941))
   }
 })
}

const lineEdge=(line,s)=>[...line.map(p=>p.joint(0,p.w*s)),line.at(-1).joint(line.at(-1).d,line.at(-1).w*s)]
const inner=lineEdge(high,-1),outside=lineEdge(high,1)
const lawn=[...inner,...upper.slice(5,9)]
const shoulder=[...outside,...upper.slice(0,4).reverse(),...upper.slice(10).reverse()]
const seats=[-15.04,-9.21,-2.14,4.84,13.07,18.568].map(v=>[...arc.to(west+1.266,v),arc.a+half])
function deck(k,m,lod,T){
 const {wall,band,bench,lantern,lip}=T
 const grass=window.CityLawnFinish?.(k,'Billings Lawn',65,58,50,78,top,(x,z)=>!contains(lawn,x,z))||m.soil
 k.phases(function lawnSurface(){
   surface(k,grass,lawn,top,.898,true)
 })
 k.phases(function driveLoop(){
   surface(k,m.gravel,shoulder,top,.882,true)
   for(let p of high)surface(k,m.cap,p.rim,(x,z)=>top(x,z)+.065,.583,true)
   surface(k,m.cap,driveMouth,atMouth,.587,true)
   // Thresholds sit below the joint between planes with different
   // crossfalls. They close a narrow seam at normal rendering precision.
   for(let [x,z,y,a] of [[80.054,89.56,top(80.054,89.56),threshold.a],
      [65.951,23.284,57.652,2.559],[...straight.at(-1),arc.a]]){
      k.box(x,y-.069,z,3.337,.064,.268,m.cap,a)
   }
   for(let rim of [inner,outside]){
     T.band(m.block,sample(rim,.837),(x,z)=>top(x,z)-.217,(x,z)=>top(x,z)+.055,.453,.78)
     if(!lod)lip(rim,(x,z)=>top(x,z)+.103,.159,.131,m.cap,.008)
   }
 })
 k.phases(function gardenRetaining(){
   const path=[...crest,xNorth,upper[1]]
   band(m.stone,sample(facing,.811),(x,z)=>yAt(x,z)-.973,top,.39,.802)
   band(m.stone,sample(crest.slice(0,-1),.811),(x,z)=>yAt(x,z)-.892,top,.493,.927)
   band(m.block,sample([xSouth,xNorth,upper[1]],1.013),()=>crown-.015,top,.62,.831)
   band(m.block,sample([crest.at(-2),xSouth],1.049),()=>crown-.057,top,.628,.869)
   lip([crest.at(-2),xSouth,xNorth,upper[1]],(x,z)=>top(x,z)-.114,.634,.321,m.cap,.015)
   wall(path,top,.49,.961)
   wall(facing.slice(0,3),top,.42,.913)
   if(!lod){
     const p=sample(path,7.483)
     for(let j=0;j<p.length;j++){
        const [x,z]=p[j],h=top(x,z)
        k.box(x,h+.426,z,.695,1.03,.713,m.block,arc.a)
        k.box(x,h+.992,z,.791,.123,.809,m.cap,arc.a)
     }
   }
 })
 if(lod<2)k.phases(function riverSeats(){
   for(let [x,z,a] of seats)bench(x,top(x,z),z,a,2.468)
   for(let v of [-19.016,.923,20.867]){
     const [x,z]=arc.to(west+.992,v)
     lantern(x,top(x,z),z,1.031)
   }
 })
}
function carriage(k,m,lod,T,line,level){
 let offset=0
 for(let j=0;j<line.length;j++){
   const p=line[j],arcade=line===low&&j>=turn.length&&j<turn.length+straight.length-1
   const floor=(u,t)=>{
     const [x,z]=p.joint(t,u),y=p.at(t)
     if(z>133.47&&x<37.51)return lerp(y,yAt(x,z)+.037,curve(z,134.371,141.611))
     if(z>147.302&&x>57)return lerp(y,yAt(x,z)+.044,curve(z,147.302,148.62))
     return y
   }
   const gravel=arcade?m.paver:m.cap,n=ceil(p.d/(lod?3.6:.903))
   faces(k,gravel,q=>{
      const h=(t,w,tone)=>{
         const [x,z]=p.joint(t,w)
         return [x,floor(w,t),z,w,offset+t,tone]
      }
      const tint=arcade?1.092:.573
      for(let a=0;a<n;a++){
        const t=a/n*p.d,s=(a+1)/n*p.d
        const w=p.w
        if(!arcade)q(h(t,-w,tint*.776),h(t,w,tint*.953),h(s,w,tint*.897),h(s,-w,tint*.764))
        else for(let c of both)q(h(t,0,tint),h(t,c*w,tint*(c===1?.516:.709)),h(s,c*w,tint*(c===1?.516:.709)),h(s,0,tint))
      }
   })
   if(!arcade)for(let s of both){
      const edge=sample([p.joint(0,s*p.w),p.joint(p.d,s*p.w)],1.001)
      const h=(x,z)=>floor(s*p.w,ramp((x-p.x)*p.u+(z-p.z)*p.v,0,p.d)*p.d)
      T.band(m.stone,edge,(x,z)=>yAt(x,z)-.37,h,.491,.774)
      T.lip(edge,(x,z)=>h(x,z)+.038,.153,.263,m.cap,.008)
   }
   offset+=p.d
 }
}
function stairway(k,m,lod,T,line){
 const bronze=0x263831
 for(let j=0;j<line.length;j++){
   const p=line[j],rises=max(1,round(abs(p.h-p.y)/.161)),d=p.d-2*p.g,w=p.w
   const run=d/rises,step=(p.h-p.y)/rises
   const at=(t,s,y,c=1)=>{
      const [x,z]=p.joint(t,s)
      return [x,y,z,t,s,c]
   }
   faces(k,m.cap,q=>{
      function tread(t,r,y,c){
        q(at(t,-w,y,c),at(t,w,y,c),at(r,w,y,c*.931),at(r,-w,y,c*.921))
      }
      tread(0,p.g,p.y,.821)
      for(let i=0;i<rises;i++){
         const t=p.g+i*run,y=p.y+step*i,tone=.719+.144*sin(11.642*i+.781*j)**2
         tread(t,t+run-(lod?0:.047),y,tone)
         q(at(t+run,-w,y,.639),at(t+run,w,y,.639),at(t+run,w,y+step,.397),at(t+run,-w,y+step,.397))
         if(!lod)q(at(t+run-.047,-w,y,.965),at(t+run-.047,w,y,.965),at(t+run,w,y+.008,.886),at(t+run,-w,y+.008,.886))
      }
      tread(p.d-p.g,p.d,p.h,.853)
   })
   for(let s of both){
      const low=(x,z)=>yAt(x,z)-.341
      const path=Array.from({length:8},(_,i)=>p.joint(s===1?p.d*i/7:p.d*(1-i/7),s*w))
      const h=(x,z)=>p.at((x-p.x)*p.u+(z-p.z)*p.v)
      T.band(m.stone,path,low,(x,z)=>h(x,z)+.134,.392,.94)
      const first=j===0,last=j===line.length-1
      if((first||last)&&s===1){
        for(let t of [first?0:p.d])T.band(m.stone,[p.joint(t,-w),p.joint(t,w)],low,()=>p.at(t))
      }
      const blocked=first&&s==-1||last&&s==1||line===stair[0]&&s===1&&j>4&&j<8
      if(!blocked){
        const n=ceil(p.d/1.416)
        let prev
        for(let i=0;i<=n;i++){
           const t=p.d*i/n,y=p.at(t),[x,z]=p.joint(t,s*(w-.037)),a=[x,y+.924,z]
           if(!lod)k.rod(x,y-.091,z,...a,.024,bronze,6)
           if(prev)k.rod(...prev,...a,.032,bronze,6)
           prev=a
        }
      }
      T.lip(path,(x,z)=>h(x,z)+.19,.137,.196,m.cap,.004)
   }
 }
}

const cottage=frame(79.88,131.28,-.181)
const walkIn=[[85.97,132.623,63.933],[87.841,132.968,63.891],[91.676,133.633,62.481],[96.098,134.434,62.481]]
const approach=strip(walkIn,1.277,.658)
const homeWall=[[3.02,-3.99],[6.16,-3.99],[6.16,-1.25],[6.18,1.78],[6.18,4.32],[3.11,4.33]].map(p=>cottage.to(...p))
const plaza=[[[92.44,146.664],[93.69,146.598],[93.69,138.306],[93.71,129.237],[95.63,125.139]],[[97.55,122.793],[111.897,110.092],[119.91,109.625],[124.89,109.646]],
 [[134.974,109.692],[141.291,109.684],[148.328,109.467],[151.781,108.126]],[[54.113,146.476],[58.601,147.812]],[[63.924,149.639],[67.483,150.344]]]
plaza.push([[93.69,132.384],[93.71,129.237],[95.63,125.139]])
plaza[0]=[plaza[0][0],plaza[0][1],[93.69,135.677]]
const gates=plaza.slice(1,3).flatMap((p,i)=>[p[i===0?p.length-1:0]])
const lions=[[58.601,147.812],[63.924,149.639]]
function patio(x,z){
 if(z>89.16&&z<114.616&&x>126.631&&x<132.217)return yAt(x,z)+.034
 if(z<124.12||z>141.27||x<81.67||x>97.539)return null
 const [u,v]=cottage.at(x,z)
 if(u>3.148&&u<=6.236&&v> -4.121&&v<4.412)return 63.933
 const q=road(approach,x,z)
 return q?.h??null
}
function frontBlock(x,z){
 if(z<107||x<49||x>154||z>152.7)return false
 if(z<111.7||x<98){
    for(let p of plaza)if(near(p,x,z,.415))return true
    for(let [a,b] of [...gates,...lions])if((x-a)**2+(z-b)**2<.884)return true
 }
 if(x>80&&x<88.52&&z>126&&z<138.35){
   return near(homeWall.slice(0,3),x,z,.392)||near(homeWall.slice(3),x,z,.394)
 }
 return false
}
function lodge(k,m,lod,T){
 const y=63.933,cream=0xded6c5,ochre=0xab8b62,oak=0x684937,glass=0x30413c,tile=0x904832
 const B=k.box,R=k.rod
 k.group(cottage.x,y,cottage.z,cottage.a,()=>{
   B(.29,-3.439,.181,5.779,6.889,8.125,m.stone)
   B(-3.52,-3.461,-1.152,2.642,6.983,4.433,m.stone)
   B(.264,1.417,.182,5.828,2.844,8.111,cream)
   B(-3.544,1.41,-1.154,2.584,2.834,4.421,cream)
   B(.264,.077,.184,5.984,.176,8.238,m.cap)
   function gable(x,z,w,h,d,a){
     const sl=hypot(w,h),angle=atan2(h,w)
     k.group(x,2.8,z,a,()=>{
       for(let s of both){
         B(s*w*.5,h*.5,0,sl+.203,.147,d+.496,tile,0,0,-angle*s)
         B(s*(w+.006),-.014,0,.159,.192,d+.438,ochre)
         B(s*w*.5,h*.5,(d*.5+.241),sl+.192,.151,.113,ochre,0,0,-angle*s)
         if(lod)continue
         const n=ceil(sl/.243)
         for(let i=1;i<n;i++){
           const t=i/n
           B(s*(w*t+.081*sin(angle)),h*(1-t)+.081*cos(angle),0,.05,.036,d+.477,i%2?0x9c5239:0xa15a41,0,0,-angle*s)
         }
         for(let v=-d*.465;v<d*.475;v+=.581)B(s*(w-.24),-.097,v,.486,.142,.123,ochre)
       }
       B(0,h+.049,0,.241,.176,d+.571,tile)
       faces(k,m.cap,q=>{
         for(let s of both){
           const v=d*.5*s
           q([-w+.167,-.024,v,0,0,1.38],[0,h-.033,v,w,h,1.438],[w-.167,-.024,v,w*2,0,1.238])
         }
       })
     })
   }
   gable(.264,.184,3.29,2.114,8.16,0)
   gable(-2.498,-1.145,2.464,1.923,4.72,-half)
   B(-.856,4.881,3.653,.912,2.315,.745,cream)
   B(-.856,6.073,3.653,1.054,.167,.827,m.cap)
   function pane(x,z,h,a,w=1.157,d=1.436){
     k.group(x,h,z,a,()=>{
       B(0,0,.028,w,d,.062,glass)
       for(let s of both){
         B(w*.499*s,0,.087,.094,d+.224,.117,ochre)
         B(0,d*.502*s,.087,w+.136,.096,.119,ochre)
       }
       B(0,-d*.527,.14,w+.257,.082,.27,m.cap)
       if(lod)return
       B(0,0,.089,.037,d,.041,ochre)
       for(let t of [-.229,.106,.297])B(0,t*d,.089,w,.041,.051,ochre)
       if(h<0)for(let t=-w*.397;t<w*.461;t+=.099)B(t,0,.224,.023,d+.165,.024,0x252b27)
     })
   }
   for(let s of both){
     pane(3.184,.217+2.364*s,1.406,half)
     pane(.229,.174+4.086*s,1.33,s>0?0:PI)
     pane(-4.85,-1.144+1.094*s,1.496,-half,.756,1.116)
   }
   pane(-4.85,-1.144,-1.378,-half,1.517,1.681)
   pane(-4.85,-1.144,-4.049,-half,.901,1.537)
   k.group(3.192,0,.186,half,()=>{
     B(0,1.193,.064,1.373,2.394,.151,oak)
     B(0,1.643,.151,1.098,1.241,.082,glass)
     for(let s of both){
       B(s*.763,1.251,.161,.164,2.512,.213,ochre)
       B(s*.629,3.071,.39,1.56,.151,1.157,tile,0,0,-.566*s)
       B(s*.627,3.015,.968,1.538,.114,.063,ochre,0,0,-.566*s)
       B(s*.815,2.332,.42,.15,.149,.813,ochre)
       B(s*.782,2.146,.371,.097,.683,.118,ochre,0,.707)
     }
     B(0,2.654,.441,2.486,.192,1.114,ochre)
     B(0,1.641,.193,.056,1.232,.055,ochre)
     B(0,1.291,.196,1.103,.058,.051,ochre)
     B(0,1.864,.196,1.103,.058,.051,ochre)
     B(.556,.989,.205,.063,.296,.086,0xbe965f)
     B(0,2.457,.578,.298,.203,.096,0x303734)
   })
   B(4.65,-.152,.181,3.155,.304,8.499,m.paver)
 })
 const rim=sample(homeWall,1.367)
 T.band(m.stone,rim,(x,z)=>yAt(x,z)-.367,()=>y-.079,.593,.938)
 for(let list of [homeWall.slice(0,3),homeWall.slice(3)])T.wall(list,()=>y,.253,.638)
 stairway(k,m,lod,T,approach)
}
function booth(k,m,lod){
 const x=90.42,z=146.795,y=yAt(x,z)-.053,r=2.044,h=3.191,u=cos(PI*.125)*r,w=sin(PI*.125)*r*2
 for(let i=0;i<8;i++){
   const t=tau*i/8
   k.group(x,y,z,t,()=>{
      k.box(0,h*.5-.376,u-.168,w+.106,h+.752,.32,m.stone)
      k.box(0,h-.081,u-.12,w+.231,.163,.53,m.cap)
      const b=i===2
      if(i%2)return
      const a=b?1.079:1.492,d=b?2.21:1.266
      k.box(0,a,u+.012,1.017,d,.064,b?0x37433b:0x1f332f)
      for(let s of both){
        k.box(.528*s,a,u+.066,.077,d+.162,.184,0x385247)
        k.box(0,a+d*.5*s,u+.076,1.194,.117,.214,m.cap)
      }
      if(!lod)for(let j=-3;j<=3;j++)k.box(j*.138,a,u+.079,.021,d,.024,0x263630)
   })
 }
 faces(k,m.cap,q=>{
   const p=(a,h,r,v)=>[x+cos(a)*r,y+h,z+sin(a)*r,cos(a)*r,sin(a)*r,v]
   for(let i=0;i<8;i++){
     const a=(i+.5)*PI/4,b=(i+1.5)*PI/4,c=[.147,.183,.202]
     q(p(a,h,2.323,c),p(b,h,2.323,c),p(a,4.478,0,c))
     q(p(a,h,2.323,c),p(b,h,2.323,c),p(b,h-.13,2.323,c),p(a,h-.13,2.323,c))
   }
 })
 k.rod(x,y+4.404,z,x,y+4.631,z,.113,0x314039,8)
}
function plazaStone(k,m,lod,T){
 for(let p of plaza)T.wall(p,(x,z)=>yAt(x,z)-.089,.461,1.028)
 for(let [x,z] of gates.concat(lions)){
    const y=yAt(x,z),limestone=x<75
    const h=limestone?3.724:3.494
    k.box(x,y+h*.5-.075,z,1.269,h+.25,1.301,limestone?m.block:m.stone)
    k.box(x,y+.067,z,1.477,.355,1.487,m.block)
    k.box(x,y+h-.171,z,1.366,.15,1.386,m.cap)
    k.box(x,y+h+.124,z,1.55,.223,1.566,m.cap)
    k.box(x,y+h+.296,z,1.32,.154,1.341,m.block)
    if(limestone){
      k.rod(x,y+h+.33,z,x,y+h+.594,z,.357,m.cap,8)
      k.sphere(x,y+h+.602,z,.308,.336,.309,m.cap)
    }
 }
 const p=[[126.631,89.16],[132.217,89.16],[132.217,114.616],[126.631,114.616]]
 surface(k,m.cap,p,(x,z)=>yAt(x,z)+.034,.829,true)
 for(let x of [126.58,132.259]){
   T.lip([[x,89.49],[x,114.614]],(x,z)=>yAt(x,z)+.073,.179,.271,m.cap,.01)
 }
 for(let [x,z] of posts)T.lantern(x,yAt(x,z),z)
 T.lantern(126.125,yAt(126.125,105.467),105.467)
 T.lantern(132.813,yAt(132.813,105.463),105.463)
}

const stems=[[68.49,29.25,0.457,0],[52.93,32.78,0.389,8],[63.61,36.21,0.203,0],[70.93,36.7,0.382,6],[80.15,39.52,0.385,3],[45.45,40.81,0.229,40],[67.19,43.86,0.193,3],[68.27,53.08,0.319,3],[33.03,64.16,0.375,9],[67.76,69.62,0.39,1],[84.4,75.62,0.66,56],[82.9,93.21,0.361,6],[56.69,103.17,0.297,8],[66.99,120.34,0.305,128],[66.61,122.2,0.432,128]]

// Tuck the service edges into the slope with low evergreen shrubbery.
// Keep every site clear of the two stair flights and the carriageway.
function banks(k,lod){
 const beds=window.CityFortTryonBeds
 if(!beds||lod>1)return
 let jobs=[]
 const m=beds.mat(k,jobs)
 const patches=[
   [35.261,37.041,43.921,48.991,79],[29.441,29.86,34.322,50.149,71],
   [46.07,96.24,56.713,111.434,93],[49.14,107.421,62.083,118.754,109],
   [55.524,97.01,76.131,115.425,79],[53.177,118.155,66.402,130.749,87],
   [31.331,66.42,39.986,91.63,77]
 ]
 for(let [x,z,a,b,n] of patches)jobs.push(function woodlandBorder(){
   const r=k.rng(7393+floor(x*476.89))
   faces(k,m.leaf,q=>{
    for(let i=0;i<n;i+=lod?3:1){
      const u=lerp(x,a,r()),v=lerp(z,b,r())
      if(slab(u,v)||close(hill,u,v,1.846)||close(low,u,v,2.428))continue
      if(stair.some(p=>close(p,u,v,1.469)))continue
      const [s,t]=arc.at(u,v)
      if(abs(t)<26&&s>west-.17&&s<east+.7)continue
      const y=yAt(u,v)-.209,h=.396+.621*r()
      beds.tuft(q,r,u,y,v,[12,15,12,13,14,15,9][i%7],(lod?1.43:1.106)+.877*r(),h,lod,.633+.254*r())
    }
   })
 })
 k.phases(...jobs)
}

function woodland(k,lod){
 const trees=[]
 for(let [x,z,d,s] of stems){
   let y=slab(x,z)?top(x,z)-.043:yAt(x,z)-.177
   trees.push([x,y,z,min(20,6.627+20.7*d),min(6.763,1.636+7.391*d),d,s,cos(x+z)*3.1])
 }
 k.world?.motion?.t?.planted?.(trees,{name:'Billings Lawn',far:!!lod})
}
const x0=72,z0=65
const [lon,lat]=inverse(...world(x0,z0))
const paths=[
 [lowRoad.slice(1,18),21.31,'walk',1.314,.188,54.766],
 [lowRoad.slice(19,37),23.77,'walk',1.148,.14,49.83],
 [highRoad,24.338,'walk',.976,.174,61.82],
 [gateRoad.slice(0,7),23.916,'walk',.984,.145,62.467],
 [southSteps.slice(0,4),19.571,'walk',.764,.041,60.87],
 [[[129.136,90.77],[129.285,99.17],[129.359,107.18],[129.397,113.62]],12.126,'walk',1.031,.293,67.334]
].map(([p,...a])=>[p.map(([x,z])=>[x-x0,z-z0]),...a])
const benchMasks=seats.map(([x,z,a])=>frame(x,z,a))
function collision(x,z,y){
 if(block(x,z,y)||frontBlock(x,z))return true
 if(y>58.961&&z>48&&z<98&&x<45)for(let b of benchMasks){
   if(abs(x-b.x)>1.91||abs(z-b.z)>1.91)continue
   const [u,v]=b.at(x,z)
   if(abs(u)<1.393&&abs(v)<.619)return true
 }
 return false
}
window.CityFortBillings={palette,grade,mask,paths,arc,lowRoad,highRoad,gateRoad,southSteps,shortSteps,walkIn,top,slab,lowerY}
window.Landmarks.fortTryonBillings={
 bins:[1090979,1089187,1091094],ignoreBins:[1090979],lon,lat,north:19,
 absoluteY:true,w:120,depth:189,h:74,phased:true,phaseMid:true,phaseFar:true,keepFar:true,nearRange:117,midRange:381,
 clearPlanting,walk(x,z,y){return patio(x+x0,z+z0)??walk(x+x0,z+z0,y)},
 block(x,z,y){return collision(x+x0,z+z0,y)},
 build(k,b,lod){
   const [a,d]=world(0,0)
   const m=palette(k,lod),T=tools(k,m,lod)
   k.group(a,0,d,b.ry,()=>{
     k.phases(function stoneArcade(){arcade(k,m,lod,T)},function upperLawn(){deck(k,m,lod,T)},
       function coachTrack(){carriage(k,m,lod,T,low)},function overlookWalk(){carriage(k,m,lod,T,hill)},
       function narrowStair(){stairway(k,m,lod,T,stair[0])},function sideStair(){stairway(k,m,lod,T,stair[1])},
       function gateLodge(){lodge(k,m,lod,T)},function policeBooth(){booth(k,m,lod)},
       function entrance(){plazaStone(k,m,lod,T)},function canopy(){woodland(k,lod);banks(k,lod)})
   })
 }
}
})()
