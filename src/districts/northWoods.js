// Central Park, the Ravine. The two Drives and the trail along the Loch
// occupy separate floors. Survey, reference views and assumptions are
// recorded in research/north-woods.md. All elevations are in metres.
;((host)=>{
'use strict'
const {cos,sin,atan2,sqrt,abs,hypot,floor,min,max,ceil,PI}=Math,TAU=2*PI
const clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+t*(b-a)
const step=(a,b,t)=>{const v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
const {inverse,theta,radians}=CityGeo
const signs=[-1,1]
const glen={
 name:'Glen Span',id:'northWoods',glen:true,
 X:-1309.201,Z:-8658.308,A:2.037,half:7.587,W:8.74,v0:-21.2,v1:22.62,
 axis:-.386,r:2.438,deck:18.814,ground:11.297,stream:10.824,
 spring:3.594,vault:1.947,
 // Stations along the lower passage. Left and right trail edges, then
 // the rocky stream divider and the wet edge on the opposite bank.
 track:[[-21.2,-6.021,-3.364,1.38,6.71],[-18,-4.84,-2.45,.78,5.51],
  [-15,-3.84,-1.65,.18,4.39],[-12,-3.43,-1.21,-.078,3.118],[-9,-2.78,-.571,-.089,2.43],
  [-7.62,-2.501,-.41,-.148,1.778],[-3,-2.442,-.461,-.137,1.758],
  [3,-2.486,-.483,-.186,1.721],[7.62,-2.537,-.568,-.237,1.755],
  [9,-3.158,-.989,-.482,1.923],[12,-4.162,-1.757,-.586,2.13],
  [15,-5.31,-2.889,-1.088,2.524],[18,-6.16,-3.672,-1.51,3.185],
  [20,-6.546,-4.055,-1.944,4.122],[22.62,-7.375,-4.973,-2.418,4.384]]
}
const hud={
 name:'Huddlestone',id:'northHuddlestone',glen:false,
 X:-1129.852,Z:-8922.488,A:2.54,half:7.631,W:9.371,v0:-15.61,v1:17.23,
 axis:-2.165,r:3.352,deck:10.657,ground:5.413,stream:4.542,
 spring:1.308,vault:1.968,
 track:[[-15.61,-8.099,-5.726,-3.626,-1.212],[-13,-7.174,-4.429,-2.688,-.14],
  [-10,-6.136,-3.118,-1.942,.715],[-7.63,-5.023,-1.927,-1.52,.827],
  [-3.15,-5.008,-1.964,-1.493,.823],[3.1,-4.994,-1.962,-1.411,.824],
  [7.63,-4.973,-1.906,-1.472,.839],[9,-4.811,-1.603,-1.316,1.627],
  [12,-4.689,-1.578,-1.161,1.669],[15,-4.052,-1.082,-.063,3.592],
  [17.23,-3.724,-.586,1.461,6.528]]
}
const spans=[glen,hud]
function trace(q,v){
 const a=q.track
 let j=1
 while(j<a.length-1&&v>a[j][0])j++
 const l=a[j-1],h=a[j],t=clamp((v-l[0])/(h[0]-l[0]))
 return [mix(l[1],h[1],t),mix(l[2],h[2],t),mix(l[3],h[3],t),mix(l[4],h[4],t)]
}
function head(q,u,v){
 return q.deck+(q.glen?-.004*u+.004*v:.0096*u-.029*v)
}
function drive(q,u){
 // Centre of the surveyed carriageway. Both bends widen beyond the
 // abutments. Keep the junctions and garden approaches on the old grid.
 const r=abs(u)
 if(q.glen)return .134+.203*u+.0047*u*max(0,r-19)+.0013*u*u
 return -.342+.074*u+.0139*u*u+.0037*max(0,r-29)**2
}
function spanFrame(q){
 const C=cos(q.A),S=sin(q.A),{X,Z,W,v0,v1}=q
 q.world=(u,v)=>[X+u*C+v*S,Z+v*C-u*S]
 q.local=(x,z)=>[(x-X)*C-(z-Z)*S,(z-Z)*C+(x-X)*S]
 q.inside=(u,v,r=0)=>abs(u)<W+r&&v>v0-r&&v<v1+r
 q.bound=[[-W,v0],[W,v0],[W,v1],[-W,v1]].map(t=>q.world(...t))
}
for(const q of spans)spanFrame(q)
// The public hydrography takes one broad median along much of the Loch.
// The channel is level in three reaches separated by falls. The path and
// foreground boulders in the 2017 returns resolve the missing steps.
// Rows are longitudinal station, wet edges, water + 135 mm, bank and
// blending width. The first two reaches use the Glen Span frame.
const headwater=[
 [-34,.73,7.51,15.296,15.33,6.8],[-29.49,2.16,7.36,15.296,14.76,6.8],
 [-27.26,2.24,7.32,11.014,12.776,9.4],[-25.32,2.45,7.46,11.01,12.297,10.4],
 [-21.2,.99,7.06,11.008,12.085,10.4],[-17,.43,5.41,11.004,11.809,9.83],
 [-12,-.05,3.58,10.987,11.661,10.15]]
const upperLoch=[
 [11,-1.53,3.13,10.938,11.363,9.16],[16,-2.31,4.31,10.933,11.547,10.4],
 [23,-3.68,4.81,10.932,11.701,10.6],[27,-4.14,3.21,10.931,11.746,10.6],
 [33,-7.18,.31,10.93,11.775,12.3],[42,-8.91,-.21,10.928,11.903,13.4],
 [49,-8.74,.89,10.927,11.983,13.4],[55,-6.66,2.41,10.926,11.882,13.5],
 [60,-5.62,4.66,10.925,11.773,13.1],[67,-2.31,7.38,10.923,11.833,13.1],
 [72,.41,6.743,10.922,11.839,13.4],[76.88,2.21,5.23,10.921,11.92,13.3],
 [81.4,3.88,7.52,10.92,11.982,13.1],[82.57,3.42,8.21,10.79,12.011,12.8],
 [84.21,3.36,8.57,9.826,11.816,12.1],[85.97,3.38,8.67,8.46,11.295,11.8],
 [88,1.84,9.41,8.36,10.373,11.3],[96,-3.63,13.74,8.36,8.59,10.2]]
// At the third falls the river turns due north. Use projected X and Z
// directly rather than letting the bank turn back through the footway.
const lowerLoch=[
 [-8914,-1137,-1134.2,4.736,5.676,5.2],[-8908,-1139.1,-1135.1,4.846,5.859,6.8],
 [-8901,-1140.1,-1135.24,4.95,5.93,6.8],[-8896,-1140.1,-1134.89,5.007,5.976,6.9],
 [-8891,-1139.5,-1134.91,5.009,6.072,6.83],[-8888,-1138.36,-1135.11,5.011,6.213,6.54],
 [-8884,-1138.25,-1135.31,5.013,6.301,6.92],[-8881,-1138.14,-1132.93,5.014,6.674,6.78],
 [-8875,-1138.32,-1132.81,5.015,7.338,6.78],[-8870.09,-1139.2,-1132.73,5.016,8.13,6.1],
 [-8868.21,-1140.66,-1132.73,8.048,8.263,6.1],[-8863,-1143.8,-1135.24,8.217,8.419,6.76],
 [-8856,-1149.49,-1136.62,8.36,8.501,7.31],[-8847,-1157.92,-1151.11,8.36,8.527,7.12]]
function ravineGrade(q,u,v,x,z,y){
 let run
 if(q.glen)run=v<0?headwater:upperLoch
 else{
   if(v> -10.314)return y
   run=lowerLoch;u=x;v=z
 }
 if(v<=run[0][0]||v>=run.at(-1)[0])return y
 let j=1
 while(v>run[j][0])j++
 const a=run[j-1],b=run[j],f=(v-a[0])/(b[0]-a[0])
 const lo=mix(a[1],b[1],f),hi=mix(a[2],b[2],f),d=max(0,lo-u,u-hi)
 const radius=mix(a[5],b[5],f)
 if(d>=radius)return y
 const top=mix(a[4],b[4],f),water=mix(a[3],b[3],f)
 const side=step(.13,q.glen?1.987:2.66,d)
 const skin=mix(water,top,side)
 const mask=1-step(radius*.616,radius,d)
 const fade=q.glen?v<0?step(-34,-30.83,v)*(1-step(-17,-12.12,v)):
    step(11.04,14.71,v)*(1-step(89.3,95.41,v)):
    step(-8914,-8909.6,z)*(1-step(-8855,-8848,z))
 return mix(y,skin,mask*fade)
}
// A 2 m correction over the shared triangular field. The interpolation
// and triangle boundaries match CityElevation so the original traffic,
// markings and trunk bases follow each Drive on both approaches.
function relief(base){
 const active=new Set(),key=(x,z)=>floor(x/16)*4096+floor(z/16)
 const patches=[]
 for(const q of spans){
   const reach=q.glen?72:56
   const X=floor((q.X-reach-14)/16)*16,Z=floor((q.Z-reach-14)/16)*16
   const n=(reach+30)|0,E=X+2*(n-1),B=Z+2*(n-1),grid=new Float32Array(n*n)
   for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
      const x=X+2*i,z=Z+2*j,[u,v]=q.local(x,z),r=abs(u)
      const course=q.glen?u> -24&&u<28&&v> -36&&v<97:x> -1166&&x< -1124&&z> -8915&&z< -8846
      const dam=q.glen&&x> -1365&&x< -1324&&z> -8658&&z< -8622
      if(r>=reach&&!course&&!dam)continue
      const t=step(10,24,r)
      const off=abs(v-drive(q,u)*t)
      const mask=(1-step(8.26,13.094+8.36*t,off))*(1-step(14,reach,r))
      const marsh=!q.glen&&v>8&&v<35
      if(!mask&&!marsh&&!course&&!dam)continue
      const y=base(x,z)
      const target=head(q,u,v)+.145
      let rise=max(0,target-y)*mask
      if(marsh){
        // The pre-pool elevation grid crossed the outlet at path grade.
        // Match the lower marsh to the stream through Huddlestone.
        const left=1.8+min(7,(v-17)*.447)
        const band=step(8.3,13,v)*(1-step(28,34.5,v))*step(-.875,1.212,u)*
          (1-step(3.9,6.94,abs(u-left)))
        rise=mix(rise,4.692-.0056*(v-8)-y,band)
      }
      if(course)rise=ravineGrade(q,u,v,x,z,y+rise)-y
      if(dam)rise=poolGrade(x,z,y+rise)-y
       grid[i+j*n]=rise
       if(rise){
         active.add(key(x-1,z-1));active.add(key(x+1,z-1))
         active.add(key(x-1,z+1));active.add(key(x+1,z+1))
       }
   }
   patches.push({X,Z,E,B,n,grid})
 }
 const hits=(l,t,r,b)=>patches.some(q=>l<q.E&&r>q.X&&t<q.B&&b>q.Z)
 return {
   sample(x,z,y){
     for(let j=0;j<patches.length;j++){
       const p=patches[j]
       if(x<=p.X||z<=p.Z||x>=p.E||z>=p.B)continue
       const u=(x-p.X)*.5,v=(z-p.Z)*.5,i=floor(u),k=floor(v),s=u-i,t=v-k
       const n=p.n,g=p.grid,a=i+k*n
       return y+(s+t<=1?g[a]*(1-s-t)+g[a+1]*s+g[a+n]*t:
           g[a+n+1]*(s+t-1)+g[a+n]*(1-s)+g[a+1]*(1-t))
     }
     return y
   },
   over:(x,z,d,poly)=>{
     if(!hits(x-d-.001,z-d-.001,x+d+.001,z+d+.001))return false
     if(!poly)return true
     // The base subdivision has already clipped this convex face to a
     // single 16 m cell. Test an interior point, so vertices on a cell
     // boundary cannot trigger refinement throughout the entire tile.
     let u=0,v=0,L=x,R=x,B=z,U=z
     for(const [X,Z] of poly){
       u+=X;v+=Z
       L=min(L,X);R=max(R,X);U=min(U,Z);B=max(B,Z)
     }
     if(!active.has(key(u/poly.length,v/poly.length)))return false
     for(const p of patches){
       if(L>=p.E||R<=p.X||U>=p.B||B<=p.Z)continue
       // Flat or unmodified subareas stay on their survey triangles.
       const i0=max(0,floor((L-p.X)*.5)),i1=min(p.n-1,ceil((R-p.X)*.5))
       const j0=max(0,floor((U-p.Z)*.5)),j1=min(p.n-1,ceil((B-p.Z)*.5))
       for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(p.grid[i+j*p.n])return true
     }
     return false
   },
   line:(a,b)=>hits(min(a[0],b[0]),min(a[1],b[1]),max(a[0],b[0]),max(a[1],b[1]))
 }
}
function endpoint(q,v){
 return v<0?q.v0:q.v1
}
function tie(q,h,u,v,level){
 return h(...q.world(u,v))+level
}
function path(q,h,v){
 const end=endpoint(q,v),p=abs(end),d=abs(v)
 // Existing upper paths rejoin the trail on outward-sloping shoulders.
 // Blend their surveyed surface elevation before leaving the cut.
 const a=trace(q,end),target=tie(q,h,(a[0]+a[1])*.5,end,q.glen||v<0?-.007:-.062)
 const slope=q.glen?-.003:.006
 const run=clamp((d-6.971)/(p-6.971))
 const t=run*(.73+.27*run*(3-2*run))
 return mix(q.ground+v*slope,target,t)
}
function wet(q,h,v){
 const end=endpoint(q,v),a=trace(q,end),target=tie(q,h,(a[2]+a[3])*.5,end,-.135)
 const up=v<0,d=abs(v)
 let t
 if(q.glen)t=up?.12*step(10.2,19.4,d)+.88*step(12.68,16.31,d):
   .127*step(8.1,17.4,d)+.54*step(8.74,11.37,d)+.333*step(13.62,16.28,d)
 else t=step(9.46,abs(end)-.81,d)
 return min(path(q,h,v)-.124,mix(q.stream-.003*v,target,t))
}
function bed(q,h,v){
 const [a,b,c,d]=trace(q,v),p=path(q,h,v),w=wet(q,h,v)
 const {W}=q
 const l=tie(q,h,-W,v,-.173),r=tie(q,h,W,v,-.173)
 const inner=mix(-W,a,.8),outer=mix(d,W,.26)
 return [[-W,l],[inner,mix(p,l,.143)+.087],[a,p],[b,p],
   [c,w-.091],[d,w-.126],[outer,mix(w,r,.188)+.161],[W,r]]
}

// Split an arbitrary convex input at one plane. The four outside strips
// are disjoint. Preserve all interpolants including lower trail elevation.
const E=1e-6
function halve(poly,dist){
 const inside=[],outside=[]
 let a=poly.at(-1),u=dist(a)
 for(let i=0;i<poly.length;i++){
   const b=poly[i],v=dist(b)
   if(u< -E&&v>E||u>E&&v< -E){
     const t=u/(u-v),p=[mix(a[0],b[0],t),mix(a[1],b[1],t)]
     if(a.length>2)p.push(mix(a[2],b[2],t))
     inside.push(p);outside.push(p)
   }
   if(v< E)inside.push(b)
   if(v> -E)outside.push(b)
   a=b;u=v
 }
 return [inside,outside]
}
function fits(q,x,z,d){
 for(let n=0;n<2;n++){
   const lo=n?z:x
   if(q.bound.every(v=>v[n]<lo-E)||q.bound.every(v=>v[n]>lo+d+E))return false
 }
 return true
}
function surface(k,q,c,vertex,ix,count){
 const h=k.height,W=q.W,T=q.half,x=c.x,z=c.z
 const planes=[p=>x-p[0],p=>p[0]-x-160,p=>z-p[1],p=>p[1]-z-160]
 function submit(s,poly){
   for(const cut of planes){
     const [p]=halve(poly,cut)
     if(p.length<3)return
     poly=p
   }
   let i=count(),a=poly[0]
   for(let j=2;j<poly.length;j++){
     let b=poly[j-1],c=poly[j]
     const u=b[0]-a[0],v=b[1]-a[1],w=c[0]-a[0],r=c[1]-a[1]
     let ny=v*w-u*r
     if(abs(ny)<1e-8)continue
     const H=b[2]-a[2],J=c[2]-a[2]
     let nx=H*r-v*J,nz=u*J-w*H
     const f=Math.sign(ny)/hypot(nx,ny,nz)
     if(ny<0){const temp=b;b=c;c=temp}
     for(const [x,z,y] of [a,b,c])vertex(x,y,z,nx*f,ny*f,nz*f,s)
     ix.push(i,i+1,i+2);i+=3
   }
 }
 const p=(u,v,y)=>[...q.world(u,v),y]
 const span=(A,B,C,D,s)=>{submit(s,[A,B,C]);submit(s,[A,C,D])}
 // Separate the surveyed path running below the Drive from the deck.
 // Continuous strips use the same stations as the site walk and stream.
 let prior
 for(let v of q.stations){
   const row=bed(q,h,v).map(([u,y])=>p(u,v,y))
   if(prior)for(let j=1;j<row.length;j++){
     span(prior[j-1],row[j-1],row[j],prior[j],j===3?1:j===5?2:3)
   }
   prior=row
 }
 // The Drive continues at the measured high level. Shoulder width
 // varies on the bends. Its outer boundary coincides with the parapets.
 function edges(u){
   if(q.glen)return [-T,-4.947+u*.213,5.175+u*.209,T]
   const v=-.192+.071*u+.0144*u*u
   return [-T,v-5.82,min(T-.053,v+5.87),T]
 }
 for(const s of signs)for(let j=0;j<3;j++){
   const a=edges(0),b=edges(W*s)
   const poly=[q.world(0,a[j]),q.world(0,a[j+1]),q.world(s*W,b[j+1]),q.world(s*W,b[j])]
   h.polygon(poly,p=>submit(j===1?0:4,p.map(([x,z])=>[x,z,h(x,z)-.145])))
 }
}
function terrain(k,c){
 if(!k.height?.woods||c.x> -1040||c.x< -1600||c.z> -8512||c.z< -9120)return null
 const q=spans.find(b=>fits(b,c.x,c.z,160))
 if(!q)return null
 const {W,v0,v1}=q
 const planes=[p=>-q.local(p[0],p[1])[0]-W,p=>q.local(p[0],p[1])[0]-W,
    p=>v0-q.local(p[0],p[1])[1],p=>q.local(p[0],p[1])[1]-v1]
 const x0=min(...q.bound.map(v=>v[0])),x1=max(...q.bound.map(v=>v[0]))
 const z0=min(...q.bound.map(v=>v[1])),z1=max(...q.bound.map(v=>v[1]))
 function cut(poly,draw){
   if(poly.every(v=>v[0]<=x0)||poly.every(v=>v[0]>=x1)||
       poly.every(v=>v[1]<=z0)||poly.every(v=>v[1]>=z1))return draw(poly)
   for(const plane of planes){
     const [inside,outside]=halve(poly,plane)
     if(outside.length>=3)draw(outside)
     if(inside.length<3)return
     poly=inside
   }
 }
 function edge(a,b,draw){
   let l=0,r=1
   for(const plane of planes){
     const p=plane(a),t=plane(b)
     if(p>=0&&t>=0)return draw(a,b)
     if(p>0)l=max(l,p/(p-t))
     else if(t>0)r=min(r,p/(p-t))
   }
   if(r<=l)return draw(a,b)
   const pt=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
   if(l>E)draw(a,pt(l))
   if(r<1-E)draw(pt(r),b)
 }
 function water(points,index,level,inland){
   const a=[],p=[],I=[]
   for(let i=0;i<points.length;i+=2)a.push([c.x+points[i]*.01,c.z+points[i+1]*.01])
   for(let j=0;j<index.length;j+=3)cut([a[index[j]],a[index[j+1]],a[index[j+2]]],poly=>{
     const n=p.length/2
     for(let i=0;i<poly.length;i++){
       p.push((poly[i][0]-c.x)*100,(poly[i][1]-c.z)*100)
       if(i>=2)I.push(n,n+i-1,n+i)
     }
   })
   if(I.length)inland.tile(c,p,I,level)
 }
 return {cut,edge,water,append:(...args)=>surface(k,q,c,...args)}
}
for(const q of spans){
 q.stations=[q.v0]
 for(let j=1;j<q.track.length;j++){
   const a=q.track[j-1][0],b=q.track[j][0],n=ceil((b-a)/.71)
   for(let i=1;i<=n;i++)q.stations.push(mix(a,b,i/n))
 }
}

const spur=[
// Connect the north portal to the public Davis Center circuit, weaving
// between the two surveyed groups of mature stems on the way uphill.
 [hud.v1,-2.155,1.569],[21,-2.68,1.485],[26,-3.697,1.4],[30,-3.572,1.346],
 [34,-3.191,1.273],[38,-2.784,1.195],[40,-2.703,1.186],[43,-3.392,1.245],
 [46,-4.174,1.282],[49,-4.511,1.334],[52,-4.586,1.389],[53.752,-4.444,1.414]
]
function connector(v){
 let i=1
 while(i<spur.length-1&&v>spur[i][0])i++
 const a=spur[i-1],b=spur[i],t=clamp((v-a[0])/(b[0]-a[0]))
 return [mix(a[1],b[1],t),mix(a[2],b[2],t)]
}
function ramp(q,h,u,v){
 if(!q.glen&&v>q.v1&&v<=53.752){
   const [axis,r]=connector(v)
   if(abs(u-axis)<r)return tie(q,h,u,v,-.0615)
 }
 return null
}
// The strip triangulation in surface() is A-B-C and A-C-D. Using the
// same diagonal keeps brush, surveyed roots and both traveller feet
// anchored even where the rock shoulders rise sharply beside the path.
const grades=new WeakMap()
function station(q,h,u,v){
 let row=grades.get(h)
 if(!row){row=new Map();grades.set(h,row)}
 let list=row.get(q)
 if(!list){list=q.stations.map(t=>bed(q,h,t));row.set(q,list)}
 let a=0,b=q.stations.length-1
 while(b-a>1){
   const k=(a+b)>>1
   if(v<q.stations[k])b=k
   else a=k
 }
 const t=clamp((v-q.stations[a])/(q.stations[b]-q.stations[a]))
 const low=list[a],high=list[b]
 for(let j=1;j<low.length;j++){
   const A=low[j-1],B=high[j-1],C=high[j],D=low[j]
   if(u>mix(D[0],C[0],t))continue
   const diagonal=mix(A[0],C[0],t)
   if(u<=diagonal){
     const p=clamp((u-mix(A[0],B[0],t))/max(.0001,C[0]-B[0]))
     return mix(A[1],B[1],t)+p*(C[1]-B[1])
   }
   const p=clamp((u-diagonal)/max(.0001,D[0]-A[0]))
   return mix(A[1],C[1],t)+p*(D[1]-A[1])
 }
 return mix(low.at(-1)[1],high.at(-1)[1],t)
}
function terrainDelta(h,x,z){
 for(let q of spans){
   if(abs(x-q.X)>31||abs(z-q.Z)>31)continue
   const [u,v]=q.local(x,z)
   if(q.inside(u,v)&&abs(v)>q.half)return station(q,h,u,v)+.173-tie(q,h,u,v,0)
 }
 return 0
}
function trim(q,clear){
 const [x,z]=q.world(0,(q.v0+q.v1)*.5)
 clear(x,z,q.W+.39,.5*(q.v1-q.v0)+.35,q.A)
 if(!q.glen)for(let i=1;i<spur.length;i++){
   const a=spur[i-1],b=spur[i]
   const [x,z]=q.world((a[1]+b[1])*.5,(a[0]+b[0])*.5)
   clear(x,z,max(a[2],b[2])+.21,.5*hypot(b[0]-a[0],b[1]-a[1])+.193,q.A+atan2(b[1]-a[1],b[0]-a[0]))
 }
}
function makeSite(q){
 const [lon,lat]=inverse(q.X,q.Z)
 let h=()=>0
 function upper(u,v,y){
    if(abs(v)>q.half)return false
    return y==null||y>head(q,u,v)-1.057
 }
 function walk(u,v,y){
   if(!h.woods)return null
   if(!q.inside(u,v))return ramp(q,h,u,v)
   if(upper(u,v,y))return tie(q,h,u,v,-.145)
   return station(q,h,u,v)
 }
 function block(u,v,y){
   if(!h.woods||!q.inside(u,v))return false
   if(upper(u,v,y))return abs(v)>q.half-(q.glen?.617:.733)
   const [a,b,c,d]=trace(q,v)
   // The two real portals have separate clearances. The approach opens
   // out again to the regular park ground on the far side of the stones.
   if(abs(v)<q.half+.528)return u<a+.089||u>b-.075
   return u>b+.093&&u<d+.239
 }
 function maskTree(x,z){
   if(abs(x-q.X)>26||abs(z-q.Z)>26)return false
   const [u,v]=q.local(x,z)
   // The survey row at the west parapet and the one at the restored
   // pedestrian exit overlap stonework and paving respectively.
   return q.glen?abs(u+4.38)<.531&&abs(v+7.532)<.532:
     abs(u+2.019)<.542&&abs(v-9.078)<.544
 }
 return {
   label:q.name,bins:[],lon,lat,north:(theta-q.A)/radians,
   w:38,depth:q.glen?59:112,h:q.deck+4,nearRange:126,midRange:420,
   absoluteY:true,phased:true,phaseMid:true,
   init(k){h=k.height||h},walk,block,maskTree,
   clearPlanting:clear=>trim(q,clear),
   world:q.world,local:q.local,section:q,
   build(k,b,lod=0){if(k.height?.woods)build(k,q,lod)}
 }
}

// One small repeating noise field drives the gneiss, moss and water.
// No photographs, secondary scene render or simulation target.
function materials(k){
 if(k.shared.northWood)return k.shared.northWood
 const {T}=k,r=k.rng(4246),n=128
 const data=new Uint8Array(n*n*4)
 for(let i=0;i<data.length;i++)data[i]=r()*256
 const grain=new T.DataTexture(data,n,n,T.RGBAFormat)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
 grain.generateMipmaps=true;grain.needsUpdate=true
 grain.name='North Woods · mineral variation'
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.882,side:T.DoubleSide})
 stone.name='North Woods · split gneiss'
 stone.onBeforeCompile=s=>{
   s.uniforms.nwGrain={value:grain}
   s.vertexShader='varying vec3 nwP; varying vec2 nwWet;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     nwP=position-vec3(-1232.,0.,-8800.);
     nwWet=uv;
   `)
   s.fragmentShader='varying vec3 nwP; varying vec2 nwWet; uniform sampler2D nwGrain;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      // Two nonparallel projections keep mineral grain visible even on
      // edges nearly parallel to one of them. Mica flecks, fractured grey
      // quartz veins and dark wet seams have different spatial scales.
      vec2 p=vec2(dot(nwP,vec3(.716,.306,.614)),dot(nwP,vec3(-.271,.891,.468)));
      vec2 q=vec2(dot(nwP,vec3(-.635,.382,.765)),dot(nwP,vec3(.719,.579,-.459)));
      // Positive values above four carry the short Huddlestone paving
      // transition. Below it keep the ordinary dry-masonry moss weight.
      float mossBias=nwWet.y>4. ? .29 : nwWet.y;
      vec4 weather=texture2D(nwGrain,p*.0146+mossBias*.028);
      vec4 mineral=texture2D(nwGrain,q*.0391+.007*(weather.ra-.5));
      vec4 chips=texture2D(nwGrain,p*.158+.016*mineral.rb);
      vec4 grit=texture2D(nwGrain,q*1.197+.016*chips.ba);
      vec4 dust=texture2D(nwGrain,p*4.78);
      float f=dot(nwP,vec3(-.201,.876,.241))+.336*(weather.g-.5)+.142*(mineral.g-.5)+.047*(chips.r-.5);
      float grainLimit=1.-smoothstep(.021,.117,fwidth(f));
      float crack=(1.-smoothstep(.017,.061+min(.2,fwidth(f)),abs(fract(f*2.21)-.5)))*smoothstep(.259,.689,mineral.r);
      // Bedding follows the large fracture. Quartz runs in a different
      // direction and terminates at the dark split.
      vec4 seam=texture2D(nwGrain,vec2(.081*q.x,.386*f)+.0042*chips.ab);
      float quartz=q.x*.762-.486*f+.307*weather.r+.151*mineral.b+.029*chips.r;
      float vein=(1.-smoothstep(.004,.017+min(.072,fwidth(quartz)),abs(fract(quartz)-.5)))
        *smoothstep(.39,.623,weather.b)*grainLimit*(.37+.77*grit.g);
      float moss=smoothstep(.482,.674,.417*weather.a+.243*mineral.b+.172*chips.g+.149*grit.a+.064*seam.a);
      float wet=1.-smoothstep(.023,.272,nwWet.x-.153*(chips.g-.5)-.18*(weather.b-.5));
      float speck=.621*grit.r+.379*dust.b;
      float strength=.926+.523*(chips.b-.5)+.72*(weather.r-.5)+.869*(speck-.5)
           +.546*(mineral.r-.5)+.42*(seam.b-.5)+grainLimit*(.042*sin(f*57.3)-.54*crack);
      vec3 stone=diffuseColor.rgb*max(.17,strength)*vec3(1.019,1.022,1.06);
      stone+=diffuseColor.rgb*vec3(.724,.719,.606)*vein;
      vec3 lichen=vec3(.486,.592,.165)*diffuseColor.rgb*(.461+.794*grit.a+.267*mineral.g);
      stone=mix(stone,lichen,moss*clamp(.298+.682*mossBias,0.,1.));
      stone*=mix(vec3(1.),vec3(.311,.384,.387),wet);
      if(nwWet.y<-.75){
         vec2 grainUV=vec2(nwWet.x*.037,nwWet.y*.216);
         vec4 lines=texture2D(nwGrain,grainUV+mineral.rg*.008);
         float split=smoothstep(.538,.837,.664*lines.r+.336*chips.r);
         float worn=.948+.832*(lines.g-.5)+.46*(grit.g-.5)+.378*(chips.r-.5)-.43*split;
         stone=diffuseColor.rgb*max(.242,worn);
         wet=0.;vein=.0;
      }
      if(nwWet.y>4.){
        // Match the Davis path's warm aggregate and neutral shoulder.
        float join=clamp(nwWet.y-5.,0.,1.);
        float pebbles=texture2D(nwGrain,nwP.xz*.626,-.42).r;
        vec3 landing=vec3(.205,.192,.171)*(.995+.928*(pebbles-.5)+.393*(grit.g-.5)+.219*(dust.b-.5));
        stone=mix(stone,landing,join);
        vein*=1.-join;wet*=1.-join;
      }
      diffuseColor.rgb=stone;
    `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor-=.442*wet+.126*vein;
    `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       vec2 detail=.171*(grit.rg-.5)+.236*(chips.ag-.5)+.132*(seam.rg-.5);
       // Keep ridges fixed to the stone as the observer turns.
       normal=normalize(normal+mat3(viewMatrix)*vec3(detail.x,.121*(grit.b-.5),detail.y));
    `)
 }
 stone.customProgramCacheKey=()=> 'north-mica-5'
 const water=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.291,metalness:.034})
 water.name='The Loch · under the Drives';water.userData.noShadow=true
 water.onBeforeCompile=s=>{
   s.uniforms.nwGrain={value:grain};s.uniforms.nwClock=k.time||{value:0}
   s.vertexShader='varying vec2 nwFlow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     nwFlow=uv;
   `)
   s.fragmentShader='varying vec2 nwFlow; uniform sampler2D nwGrain; uniform float nwClock;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      float sun=diffuseColor.r,drop=diffuseColor.g,edge=diffuseColor.b;
      float plunge=step(1.5,sun),impact=step(2.5,sun),spray=step(3.5,sun);
      sun=min(1.,sun);
      vec2 p=nwFlow;
      vec2 drift=vec2(0.,nwClock*.41);
      vec4 slow=texture2D(nwGrain,p*.0273-drift*.0091);
      vec4 swell=texture2D(nwGrain,p*vec2(.049,.121)-drift*.067+.009*(slow.bg-.5));
      vec4 light=texture2D(nwGrain,p*.0082+vec2(-.012,.018)*(swell.bg-.5));
      vec4 wash=texture2D(nwGrain,p*vec2(.317,.183)-drift*.32+.022*(slow.rg-.5));
      float sky=smoothstep(.371,.823,.43*slow.r+.223*swell.g+.347*light.b);
      float fleck=smoothstep(.38,.83,.519*wash.g+.481*swell.b);
      float ripple=sin(22.57*p.y-3.43*nwClock+3.7*swell.g+6.21*slow.a+.777*p.x);
      float foam=clamp(fleck*drop*(.862+.459*wash.b)+edge*fleck*.259,0.,1.);
      vec3 stream=mix(vec3(.012,.022,.012),vec3(.061,.067,.037),light.g)*(.226+.774*sun);
      diffuseColor.rgb=mix(stream,vec3(.364,.421,.392),foam);
      if(plunge>.5){
        // Y is flight time along each nappe. Motion accelerates down
        // the rock face, changing to a short surface wake on impact.
        float t=p.y-nwClock;
        vec4 seams=texture2D(nwGrain,vec2(p.x*.205,p.y*.039)+slow.rb*.017);
        vec4 curtain=texture2D(nwGrain,vec2(p.x*.387,t*.104)+seams.gb*.009);
        vec4 mist=texture2D(nwGrain,vec2(p.x*.976,t*.518)+seams.rg*.028);
        float streak=.34*seams.b+.478*curtain.a+.182*mist.r;
        float broad=clamp(.31+.542*edge+.136*drop,0.,1.);
        float fill=smoothstep(.184,.848,streak);
        float gap=streak+.174*(edge-.731)-.084*drop+.02;
        if(impact<.5){
          if(gap<.441)discard;
          foam=clamp(.717*smoothstep(.511,.896,streak)+.122*edge+.147*drop*mist.g,0.,1.);
        }else if(spray<.5){
          if(1.148-edge>.516*wash.a+.246*swell.b+.371*mist.g)discard;
          foam=clamp(.511*fill+.422*edge,0.,1.);
        }else{
          if(mist.a+.2*seams.r<.6)discard;
          foam=.842;
        }
        diffuseColor.rgb=mix(vec3(.04,.054,.044),vec3(.794,.84,.832),foam*broad);
      }
    `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal=normalize(normal+vec3((.122+.325*drop)*(swell.rg-.5)+.105*(wash.gb-.5),
                    .044*ripple+.119*(wash.r-.5)));
       float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.)*(1.-plunge);
       vec3 wood=mix(vec3(.022,.041,.021),vec3(.428,.68,.777),sky);
       totalEmissiveRadiance+=wood*(.081+.46*glint)*(.127+.853*sun)*(1.-foam*.8)*(1.-plunge);
       totalEmissiveRadiance+=vec3(.116,.139,.129)*foam+plunge*foam*vec3(.109,.119,.138);
    `)
 }
 water.customProgramCacheKey=()=> 'north-loch-4'
 return k.shared.northWood={stone,water}
}
// Flat facets retain the sharp edges of the split faces. Slightly
// lighter tops and a deepening gradient below the spring line.
function batch(k,q,m,water=false){
 const {T}=k
 // These triangles have no shared vertices. Grow one scratch page and
 // reuse it across phases. k.add copies the attributes before returning.
 let p,c,uv,normal,capacity=0,count=0
 function grow(){
   capacity=capacity?capacity*2:384
   const copy=(a,n)=>{
     const dst=new Float32Array(capacity*n)
     if(a)dst.set(a)
     return dst
   }
   p=copy(p,3);normal=copy(normal,3);c=copy(c,3);uv=copy(uv,2)
 }
 function write(i,v,col){
   const n=i*3,j=i*2
   p[n]=v[0];p[n+1]=v[1];p[n+2]=v[2]
   if(water){
     uv[j]=v[6]??v[0];uv[j+1]=v[7]??v[2]
     c[n]=v[3];c[n+1]=v[4];c[n+2]=v[5]
   }else{
     const rim=step(q.half-6,q.half+.78,abs(v[2]))
     const shade=(.213+.787*rim)*(.668+.332*step(q.ground-.4,q.ground+3.4,v[1]))
     c[n]=col[0]*shade;c[n+1]=col[1]*shade;c[n+2]=col[2]*shade
     uv[j]=v[1]-(v[3]??q.stream);uv[j+1]=v[4]??.29
   }
 }
 function emit(a,b,d,col){
   // Three flips a double-sided normal only after shadow coordinates
   // are computed. A downward normal on a dry walkway otherwise offsets
   // its own shadow into the wood, leaving regular dark bands.
   if(!water){
     const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
     const X=d[0]-a[0],Y=d[1]-a[1],Z=d[2]-a[2]
     const ny=z*X-x*Z
     if(ny<0&&ny*ny>2*((y*Z-z*Y)**2+(x*Y-y*X)**2)){const t=b;b=d;d=t}
   }
   if(count>=capacity)grow()
   const n=count*3
   write(count++,a,col);write(count++,b,col);write(count++,d,col)
   // Match computeVertexNormals exactly. The original indexed normals
   // were accumulated as Float32 before Three normalised the result.
   const x=p[n+6]-p[n+3],y=p[n+7]-p[n+4],z=p[n+8]-p[n+5]
   const X=p[n]-p[n+3],Y=p[n+1]-p[n+4],Z=p[n+2]-p[n+5]
   const nx=Math.fround(0+(y*Z-z*Y)),ny=Math.fround(0+(z*X-x*Z)),nz=Math.fround(0+(x*Y-y*X))
   const inv=1/(sqrt(nx*nx+ny*ny+nz*nz)||1)
   for(let j=n;j<n+9;j+=3){
     normal[j]=nx*inv;normal[j+1]=ny*inv;normal[j+2]=nz*inv
   }
 }
 const quad=(a,b,d,e,col)=>{emit(a,b,d,col);emit(a,d,e,col)}
 function flush(){
   if(!count)return
   const g=new T.BufferGeometry()
   for(const [name,a,n] of [['position',p,3],['normal',normal,3],['color',c,3],['uv',uv,2]])
     g.setAttribute(name,new T.BufferAttribute(a.subarray(0,count*n),n))
   k.add(g,m);g.dispose()
   count=0
 }
 return {tri:emit,quad,flush}
}
const brighten=(c,t)=>[c[0]*t,c[1]*t,c[2]*t]
function tint(r,q,t=1){
 const warm=r()-.49,v=(.154+.148*r())*t*(q.glen?1.081:.907)
 return [v*(1.083+.238*warm),v*(1.016+.129*warm),v*(.805-.279*warm)]
}

// A ledge tied to the surveyed cut on either side of Glen Span. Two
// weathered steps run obliquely into the bank, broken by steep joints.
// The rock dies below grade along all three exposed edges. Keep this
// profile shared with the brush growing through the fissures.
function glenLedge(q,h,u,v,edge){
 const foot=station(q,h,u,v),run=abs(v)-q.half
 const t=(u-edge)/(Math.sign(u)*(q.W-.11)-edge),f=(run+.16)/3.93
 const seed=1.17*Math.sign(u)+2.3*Math.sign(v)
 const skew=f+.084*sin(5.46*t+seed)+.047*cos(13.71*t+seed)+.042*sin(2.72*u-.76*v)
 const low=1-step(.538,.717,skew),high=1-step(.218,.328,skew+.172*(t-.5))
 const line=t-.079*f+.013*sin(v*3.1+seed)
 const joint=1-step(.007,.074,min(abs(line-.237-.114*sin(seed)),abs(line-.558+.083*cos(seed))))
 const brow=.527+.354*low+.347*high-.258*joint+.089*sin(11.68*t+v)
 const face=step(0,.172,t)*(1-step(.692,1,t))*(1-step(.832,1,f))
 const rim=(.688+.315*low)*(.769+.252*high)
 const shade=(.148*rim+.021*sin(3.08*u+v*.34))*(1-.527*joint)*(.585+.415*face)
 const y=min(head(q,u,v)-.214,foot-.143+face*brow*(1.201+.237*cos(seed+4*t)))
 return [y,shade,.374+.445*joint+.27*(1-face)]
}

// The rockwork uses real returns at the jambs and recessed joints. The
// corners of an individual face are offset independently of the volume.
function mason(k,q,lod){
 const r=k.rng(q.glen?9913:10212),m=materials(k),out=batch(k,q,m.stone)
 const {quad,tri}=out,{axis:X,r:R,vault:V,half:T,W}=q
 const near=!lod,detail=near&&!k.eco
 const y=q.ground+q.spring,bed=q.stream-.43
 const mortar=q.glen?[.056,.052,.043]:[.037,.031,.023]
 const color=t=>tint(r,q,t)
 const shift=(p,d,t)=>[p[0]+t*d[0],p[1]+t*d[1],p[2]+t*d[2]]
 function bearing(s,d){
   const p=[],c=[],uv=[],ix=[],nx=detail?17:near?13:lod===1?10:6,nz=detail?12:near?9:lod===1?8:5
   for(let j=0;j<=nz;j++){
     const v=s*(T-.16+3.93*j/nz),[a,,,b]=trace(q,v)
     const edge=d<0?a-.251:b+.184
     for(let i=0;i<=nx;i++){
       const t=(i+.23*sin(i*13.13+j*1.02+d*s)*sin(PI*i/nx))/nx
       const u=mix(edge,d*(W-.11),t),[y,light,moss]=glenLedge(q,k.height,u,v,edge)
       p.push(u,y,v);uv.push(y-q.stream,moss)
       c.push(light*1.096,light*1.054,light*.779)
       if(!i||!j)continue
       const r=i+j*(nx+1),l=r-nx-2
       if(d*s<0)ix.push(l,l+1,r,l,r,r-1)
       else ix.push(l,r,l+1,l,r-1,r)
     }
   }
   const g=new k.T.BufferGeometry()
   for(const [name,a,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new k.T.Float32BufferAttribute(a,n))
   g.setIndex(ix);g.computeVertexNormals()
   k.add(g,m.stone);g.dispose()
   if(lod===2)return
   // Short, split faces exposed along the cut. Bury their lower edge
   // in the survey itself, so the projecting lips stay joined even
   // where a hollow cuts across the bedding. Leave gaps for scrub.
   const rand=k.rng(7268+s*143+d*81)
   for(const [f,centres] of [[.123,[.214,.441,.707,.862]],[.362,[.133,.362,.637]],
            [.62,[.219,.495,.738]],[.836,[.106,.351,.659]]]){
     for(const t of centres){
       const v=s*(T+3.71*f+.311*(rand()-.5)),[a,,,b]=trace(q,v)
       const edge=d<0?a-.251:b+.184
       const u=mix(edge,d*(W-.34),t+.079*(rand()-.5))
       const y=glenLedge(q,k.height,u,v,edge)[0]+.269+rand()*.413
       const rx=.531+.506*rand(),rz=.318+.321*rand()
       const slope=(rand()-.44)*.647,tilt=.113+.372*rand()
       const rot=.214+rand()*.74,n=detail?7:5,moss=.689+.346*rand()
       const A=[],B=[],C=[],stone=tint(rand,q,.693+.263*rand())
       const high=(x,z)=>min(head(q,x,z)-.193,y+slope*(x-u)-tilt*s*(z-v))
       const top=[u,high(u,v),v,null,moss]
       for(let j=0;j<n;j++){
         const angle=rot+TAU*(j+.173*rand())/n,dx=cos(angle),dz=sin(angle)
         const span=(.802+.227*rand())/max(.767,abs(dx),abs(dz))
         const z=s*max(T+.019,s*v+rz*span*dz),[l,,,r]=trace(q,z)
         const x=d*min(W-.149,max(d<0?.239-l:r+.172,d*u+rx*span*dx))
         const X=mix(x,u,.183+.302*rand()),Z=mix(z,v,.195+.281*rand())
         // Partially follow the bank under each projecting lip. A
         // vertical extrusion on these slopes would read as a column.
         const bank=glenLedge(q,k.height,x,z,d<0?l-.251:r+.184)[0]
         const cap=mix(high(X,Z),bank+.31,.37)-.153*rand()
         const lip=min(cap-.136,bank+.072+.241*rand())
         const U=mix(x,u,.184+.321*rand()),V=mix(z,v,.278+.239*rand())
         A.push([X,cap,Z,null,moss])
         B.push([x,lip,z,null,moss])
         C.push([U,min(lip-.316,station(q,k.height,U,V)-.279),V,null,moss])
       }
       for(let i=0;i<n;i++){
         const j=(i+1)%n
         tri(top,A[i],A[j],brighten(stone,1.032+.149*rand()))
         quad(A[i],B[i],B[j],A[j],brighten(stone,.721+.351*rand()))
         quad(B[i],C[i],C[j],B[j],brighten(stone,.423+.319*rand()))
       }
     }
   }
 }
 function block(face,delta,c,f=.115,rough=.064){
   const p=[],b=[],n=face.length
   if(lod>1){quad(...face,c);return}
   for(let j=0;j<n;j++){
     const u=face[j],prev=face[(j+n-1)%n],next=face[(j+1)%n]
     const rad=.21*r()+.764
     for(let k=0;k<(detail?2:1);k++){
       const v=k?next:prev
       const t=f*(detail?1:.37)*rad*(.337+r())
       const h=rough*(r()-.337)
       const P=u.map((x,i)=>mix(x,v[i],t)-h*delta[i])
       p.push(P);b.push(shift(u,delta,.79+.32*r()))
     }
   }
   const a=face.map((_,i)=>0)
   for(const v of p)for(let i=0;i<3;i++)a[i]+=v[i]/p.length
   const d=shift(a,delta,-rough*(.3+r()))
   for(let j=0;j<p.length;j++){
     const k=(j+1)%p.length
     tri(d,p[j],p[k],brighten(c,.849+.23*r()))
     quad(p[j],b[j],b[k],p[k],brighten(c,.454+.277*r()))
   }
 }
 // Fractured boulders, from the portal's supporting stone down to
 // smaller wet rocks at the toe. Irregular interlocking shoulder rings.
 function rock(u,a,v,rx,ry,rz,base=null,rise=.2,slope=.12){
   const top=q.glen?.702:.856,n=detail?8:near?7:5,rot=r()*TAU
   const c=color(.751+.328*r()),moss=.401+.573*r()
   const rings=[],dx=rx*(r()-.5)*.58,dz=rz*(r()-.5)*.64
   const large=max(rx,ry,rz)>.831
   const joint=large&&detail&&sin(3.91*u+1.712*v+.51*a)>.037
   const bevel=large?.73:.37,lean=.293*sin(u*2.62+v)+.148
   const split=.489+.205*cos(a+v*3.24)
   const profile=lod>1?[[.816,-.71],[.979,.23],[.52,.711]]:
     [[.718,-.818],[1,-.229],[.932,.473],[large?.728:.585,top]]
   for(let i=0;i<profile.length;i++){
     const [w,t]=profile[i],p=[]
     for(let j=0;j<n;j++){
       const angle=rot+TAU*(j+.118*r())/n,X=cos(angle),Z=sin(angle)
       const arch=1+bevel*(.941/max(abs(X),abs(Z))-.98)
       const facet=arch*(.965+.091*sin(4.3*angle+u*.176))
       const x=u+w*rx*(.863+.222*r())*X*facet+dx*t
       const z=v+w*rz*(.839+.247*r())*Z*facet+dz*t
       const pitch=Z*lean+X*slope
       const h=a+ry*(t+(r()-.5)*rise+pitch*w)
       p.push([x,h,z,base,moss])
     }
     // Some of the larger bearings split into two plates. The inset
     // catches a real shadow even at grazing angles. Preserve the same
     // random stream for the neighbouring ground and portal stones.
     let lower,upper
     if(joint&&i===2){
       lower=[];upper=[]
       for(let j=0;j<n;j++){
         const b=rings[i-1][j],d=p[j],t=split+.067*sin(j*4.11)
         const X=mix(b[0],d[0],t),Z=mix(b[2],d[2],t),Y=mix(b[1],d[1],t)
         const shelf=.94+.041*sin(2.21*j+u)
         lower.push([X,Y-.051*ry,Z,base,moss])
         upper.push([mix(u,X,shelf),Y+.018*ry,mix(v,Z,shelf),base,moss])
       }
     }
     if(i)for(let j=0;j<n;j++){
       const last=rings[i-1],k=(j+1)%n,gain=.5+.173*i
       if(lower){
         quad(last[j],lower[j],lower[k],last[k],brighten(c,.655+.094*sin(j+rot)))
         quad(lower[j],upper[j],upper[k],lower[k],brighten(c,.251))
       }
       const edge=upper||last
       tri(edge[j],p[j],p[k],brighten(c,gain*(.884+.197*r())))
       tri(edge[j],p[k],edge[k],brighten(c,gain*(.878+.189*r())))
     }
     rings.push(p)
   }
   const cap=[u+dx,a+(top+.071)*ry,v+dz,base,moss],last=rings.at(-1)
   for(let j=0;j<n;j++)tri(last[j],cap,last[(j+1)%n],brighten(c,1.01+.17*r()))
 }
 const roof=(t,z,b=.0)=>[X+(R+b)*cos(t),y+(V+b)*sin(t),z]
 // A continuous dark core behind the cut stones shields the lower path,
 // including gaps between voussoirs and the edge of the road plate.
 function core(){
   const n=lod===2?9:24
   for(let i=0;i<n;i++){
     const a=PI*i/n,b=PI*(i+1)/n
     quad(roof(a,-T,.063),roof(a,T,.063),roof(b,T,.063),roof(b,-T,.063),mortar)
     for(const s of signs){
       const v=s*(T-.066),A=roof(a,v,.063),B=roof(b,v,.063)
       quad(A,B,[B[0],head(q,B[0],v)-.004,v],[A[0],head(q,A[0],v)-.004,v],mortar)
     }
   }
   for(const d of signs){
     const u=X+d*(R+.063),low=bed-.13
     quad([u,low,-T],[u,low,T],[u,y,T],[u,y,-T],mortar)
     for(const s of signs){
       const v=s*(T-.066)
       quad([u,low,v],[d*W,low,v],[d*W,head(q,d*W,v)-.004,v],[u,head(q,u,v)-.004,v],mortar)
     }
   }
   out.flush()
 }
 function barrel(){
   if(lod>0)return
   const nc=q.glen?17:11,irregular=q.glen?.023:.128
   for(let i=0;i<nc;i++){
     const t=i*PI/nc+.003,T1=(i+1)*PI/nc-.003
     const dv=q.glen?1.614:2.31
     let v=-T+.327
     while(v<T-.328){
       const v1=min(T-.327,v+dv*(.714+r()*.742))
       const recess=-.013-r()*irregular
       const corner=(angle,z)=>{
         if(q.glen)return roof(angle,z,recess)
         const j=Math.round(nc*angle/PI)
         const skew=j===0||j===nc?0:.045*sin(2.969*j+.731*z)
         const rough=.081*sin(12.67*angle-1.187*z)-.028
         return roof(angle+skew,z,recess+rough)
       }
       const face=[corner(t,v),corner(t,v1-.018),corner(T1,v1-.018),corner(T1,v)]
       block(face,[.216*cos((t+T1)/2),.216*sin((t+T1)/2),0],color(.809),q.glen?.032:.179,q.glen?.057:.311)
       v=v1
     }
   }
   out.flush()
 }
 function lining(s){
   if(lod>0)return
   const rows=q.glen?11:5
   for(let j=0;j<rows;j++){
     const l=mix(bed,y,j/rows),h=mix(bed,y,(j+1)/rows)-.017
     let a=-T+.32
     while(a<T-.321){
       const b=min(T-.32,a+(q.glen?.787:1.37)+1.067*r())
       const x=X+s*(R-.018-(q.glen?.043:.157)*r())
       block([[x,l,a],[x,h,a],[x,h,b-.019],[x,l,b-.019]],[s*.165,0,0],
             color(.884),q.glen?.067:.17,q.glen?.108:.31)
       a=b
     }
   }
   out.flush()
 }
 // The two outer uprights either side of Glen Span's central crown
 // have round openings above the coping. Both faces and the bore are
 // stone. A flared return keeps the opening visible from the lower path.
 function pierced(A,B,C,D,s,c){
   const x=(C[0]+D[0])*.5,y=D[1]-.166,z=A[2],back=z-s*.191
   const n=detail?16:8,lower=y-.228
   const L=[C[0]-.018,lower+.029,z],R=[D[0]+.013,lower+.028,z]
   block([A,B,L,R],[0,0,-s*.713],c,.032,.073)
   const outer=[],inner=[],rear=[],ring=[]
   for(let i=0;i<n;i++){
     const a=PI/4+TAU*i/n,U=cos(a),V=sin(a),h=1/max(abs(U),abs(V))
     const maxY=y+.166+.023*(1-U*h)
     const X=x+.218*U*h,Y=y+V*h*(V>0?maxY-y:.228)
     const r=.102+.006*sin(a*3+.86*s),u=x+r*U,v=y+r*V
     outer.push([X,Y,z+.008*s*sin(2*a)])
     inner.push([u,v,z-.014*s])
     rear.push([X,Y,back])
     ring.push([x+1.231*r*U,y+.032+1.201*r*V,back])
   }
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     quad(outer[i],outer[j],inner[j],inner[i],brighten(c,.924+.067*sin(i)))
     quad(ring[i],ring[j],rear[j],rear[i],brighten(c,.742))
     quad(inner[i],inner[j],ring[j],ring[i],brighten(c,.219+.11*cos(i*TAU/n)))
     quad(outer[i],outer[j],rear[j],rear[i],brighten(c,.628))
   }
 }
 function portal(s){
   const n=q.glen?19:9
   const step=PI/n
   const cone=q.glen?.685:1.221
   const variance=q.glen?.119:.489
   for(let i=0;i<n;i++){
     const angle=j=>step*(j+(q.glen||!j||j===n?0:.171*sin(j*3.61+s)))
     const t=angle(i)+.003,e=angle(i+1)-.003
     const centre=i-(n-1)/2
     const v=s*(T+(q.glen?.221:.492)+r()*(q.glen?.081:.313))
     const key=q.glen&&abs(centre)<=1
     const thick=key?1+cone:cone*(.917+variance*(r()-.47))
     const intrados=j=>q.glen?-.023:-.041+.096*sin(2.418*j+s*1.924)
     const A=roof(t,v,intrados(i)),B=roof(e,v,intrados(i+1)),C=roof(e,v,thick),D=roof(t,v,thick)
     if(key){
       const cap=q.deck+(centre===0?1.271:1.136)
       C[1]=cap;D[1]=cap-.046
       C[0]=X+(A[0]+B[0]-2*X)*.609-.224
       D[0]=C[0]+.437
     }
     const shade=color(key?1.023:1.12)
     if(key&&centre!==0&&lod!==2)pierced(A,B,C,D,s,shade)
     else block([A,B,C,D],[0,0,-s*(q.glen?.78:1.172)],shade,q.glen?.037:.241,q.glen?.091:.226)
   }
   const hTop=head(q,0,s*T),rows=q.glen?18:7
   for(let j=0;j<rows;j++){
     const y0=mix(bed,hTop,j/rows),y1=mix(bed,hTop,(j+1)/rows)
     const t=(y0-y)/(V+cone)
     const start=t<0?R-.007:t<1?(R+cone*.942)*sqrt(1-t*t):q.glen?.681:.046
     for(let d of signs){
       let u=X+start*d
       const end=d*(W+.22)
       while(d*(end-u)>.079){
         const next=u+d*(q.glen?.877+1.353*r():1.677+1.615*r())
         const b=d*min(d*end,d*next)-d*.009
         const v=s*(T+(q.glen?.163*r():.074+.375*r()))
         const a1=j===rows-1?head(q,u,v):y1-.017,b1=j===rows-1?head(q,b,v):y1-.017
         block([[u,y0,v],[b,y0,v],[b,b1,v],[u,a1,v]],[0,0,-s*(q.glen?.391:1.22)],
               color(.964),q.glen?.074:.261,q.glen?.109:.312)
         u=b+d*.018
       }
     }
   }
   // Split stones key into the gaps above the middle voussoirs.
   // The smaller stones hold the face behind the larger headers.
   if(!q.glen&&lod!==2){
     for(let i=0;i<10;i++){
       const m=(i+.57)*PI/10
       const [u,a,b]=roof(m,s*(T+.11),1.086+.237*r())
       if(abs(u)>W-.197)continue
       rock(u,a,b,.682+.357*r(),.409+.265*r(),.373+.206*r(),null,.214,.13)
     }
     for(let j=0;j<11;j++){
       const u=mix(-W+.31,W-.31,(j+.411)/11)
       const a=head(q,u,s*T)-.31
       rock(u,a,s*(T+.047),.793+.457*r(),.516+.261*r(),.437+.252*r(),null,.21,.17)
     }
   }
   // Emit the two banks in small batches. Cold builds otherwise pay
   // for both ledges and the full cut-stone face in one frame.
   if(q.glen){
     out.flush()
     k.phases(...signs.map(d=>function abutment(){
       const b=X+d*R,cap=s*(T+.216),x1=b+d*1.28
       block([[b,y-.422,cap],[x1,y-.422,cap],[x1,y+.02,cap],[b,y+.02,cap]],
             [0,0,-.977*s],color(1.155),.047,.067)
       bearing(s,d)
       out.flush()
     }))
     return
   }
   for(const d of signs){
     const b=X+d*R
     for(let i=0;i<2;i++){
       rock(b+d*(.945+.457*i),q.ground+.917+i*1.19,s*(T+.167),
            .996+.311*i,1.041,.977+.39*r(),null,.256,.278)
     }
     const start=4.842,count=lod===2?3:8
     for(let i=0;i<count;i++){
       const f=(i+.39)/count,u=X+d*(start+(W-start-d*X)*f)
       const v=s*(T+.817+1.187*r()),a=station(q,k.height,u,v)
       const rise=max(.47,head(q,u,v)-a)
       rock(u,a+rise*(.09+.232*r()),v,.852+.81*r(),rise*(.345+.229*r()),.72+1.38*r(),null,.289,.22)
     }
   }
   out.flush()
 }
 function parapet(s){
   const n=lod===2?6:q.glen?13:10,N=q.glen?2:1
   for(let i=0;i<n;i++){
     const a=W*(2*i/n-1),b=W*(2*(i+1)/n-1)-.017,m=(a+b)*.5
     const z=s*(T-.165)
     const high=head(q,m,z)
     if(!q.glen){
       rock(m,high+.27,z,(b-a)*.823,.596+.362*r(),.611+.477*r(),null,.296,.29)
       continue
     }
     for(let j=0;j<N;j++){
       const y0=high+j*.346-.089,y1=y0+.339
       for(let d of signs){
         const v=s*(T-.237)+d*.278
         block([[a,y0,v],[b,y0,v],[b,y1,v],[a,y1,v]],[0,0,-d*.499],color(.745),.075,.074)
       }
     }
     const y0=high+.598,y1=y0+.176+r()*.083
     const u=s*(T-.233)
     block([[a,y1,u-.345],[b,y1,u-.345],[b,y1,u+.345],[a,y1,u+.345]],
           [0,-(y1-y0+.018),0],color(1.083),.083,.137)
   }
   out.flush()
 }
 return {rock,color,block,quad,tri,flush:out.flush,core,barrel,lining,portal,parapet}
}

function stream(k,q,lod){
 const m=materials(k),out=batch(k,q,m.water,true),h=k.height
 let previous
 // Split the chutes into smaller bands around the changes in grade.
 for(let j=1;j<q.stations.length;j++){
   const a=q.stations[j-1],b=q.stations[j]
   const n=!lod&&abs(a)>q.half?3:1
   for(let i=previous?1:0;i<=n;i++){
     const z=mix(a,b,i/n),row=[],[, ,u,v]=trace(q,z)
     const y=wet(q,h,z),sun=.134+.866*step(q.half-5,q.half+1.11,abs(z))
     const slope=clamp((wet(q,h,z-.381)-wet(q,h,z+.381))*1.72)
     const count=lod?3:8
     for(let r=0;r<=count;r++){
       const f=r/count,x=mix(u-.082,v+.103,f)
       const edge=step(.29,.5,abs(f-.5))
       const wave=.008*sin(z*6.21+4.63*x)+slope*.096*cos(5.2*z+sin(x*7.1))
       const fall=clamp(slope+.328*slope*sin(14.7*f+v*.727))
       row.push([x,y+wave,z,sun,fall,edge])
     }
     if(previous)for(let r=1;r<row.length;r++)out.quad(previous[r-1],row[r-1],row[r],previous[r])
     previous=row
   }
 }
 out.flush()
}
function channel(k,q,lod,art,side){
 const r=k.rng(q.glen?9017+side:931+side),h=k.height
 const {rock}=art
 const left=side<0
 // Facing blocks between the dry path and the stream. Add dry shoulders
 // and irregular ledges where the lower path turns around the arch.
 let v=q.v0+.134
 function tier(limit){
   while(v<limit){
     const [,b,c,d]=trace(q,v),water=wet(q,h,v),p=path(q,h,v)
     const inside=abs(v)<=q.half
     const span=lod===2?1.6:.39+.533*r()
     const u=left?b+.141+(c-b)*.286:d+.184
     const width=left?max(.253,min(.746,(c-b)*.476)):.439+.534*r()
     // A dry-stacked bank holds up the path through the opening. Wider
     // blocks at the Huddlestone outlet interrupt the waterline as it
     // passes the iron edging.
     if(left&&lod<2&&inside){
       const z=max(-q.half,v-span*.613)
       const Z=min(q.half,v+span*.621)
       const [,x]=trace(q,z),[,X]=trace(q,Z)
       const h0=path(q,h,z),h1=path(q,h,Z)
       const off=q.glen?.156:.24
       const Y0=h0+.034+.047*r(),Y1=h1+.053+.023*r()
       const lo=water-.161
       art.block([[x+off,lo,z],[X+off,lo,Z],[X+off,Y1,Z],[x+off,Y0,z]],
         [-off-.04,0,0],art.color(.803),.049,.109)
       art.block([[x+.044,Y0,z],[X+.023,Y1,Z],[X+off+.027,Y1,Z],[x+off+.027,Y0,z]],
         [0,-.128,0],art.color(.931),.062,.076)
     }
     if(!inside||r()>.56){
       const rise=left?max(.186,(p-water)*(inside?.736:.967)):.285+.446*r()
       rock(u,water+.183*rise,v,width,rise,span*.844,water,.284,.216)
       if(!inside&&left&&c-b>.687){
         rock(c,water+.038,v+.25,width*.61,.279+.417*r(),span*.562,water)
       }
     }
     if(!inside&&lod===0){
       for(let i=0;i<(k.eco?1:2);i++){
         const x=mix(c,d,r()),z=min(q.v1-.046,v+.51*r()),w=.084+.227*r()**2
         const y=wet(q,h,z)
         if(w>.184&&!k.eco)rock(x,y-.027,z,w,.056+.61*w*r(),w*(.81+.43*r()),y,.286)
         else{
           // Most submerged pebbles have only a low, chipped face in view.
           const u=[x+.19*w,y+.442*w,z-.136*w,y],c=art.color(.789),a=r()*TAU
           let last
           for(let t=0;t<=6;t++){
             const l=a+t*PI/3
             const p=[x+w*cos(l),y-.299*w,z+w*.748*sin(l),y]
             if(last)art.tri(last,p,u,c)
             last=p
           }
         }
       }
     }
     v+=span
   }
   art.flush()
 }
 function shoulders(){
   if(lod!==2){
     if(!q.glen&&left){
       for(const [z,w,t] of [[7.92,.51,.79],[8.87,.47,1.108],[9.61,.518,1.028],[10.67,.716,.946]]){
         const [,b]=trace(q,z),water=wet(q,h,z)
         rock(b+w*.872,path(q,h,z)-.152,z,w,t,.912,water,.219,.17)
       }
     }
     for(let s of signs){
       const end=endpoint(q,s),count=lod?7:k.eco?10:18
       for(let i=0;i<count;i++){
         const z=mix(s*(q.half+(q.glen?3.293:.966)),end*.945,r())
         const [a,,,d]=trace(q,z)
         const x=left?mix(-q.W,a,.12+.455*r()):mix(d,q.W,.32+.458*r())
         const y=station(q,h,x,z),w=min(max(.276,left?(a-x)*.691:(x-d)*.573),q.glen?.24+.52*r()**2:.46+1.45*r()**2)
         rock(x,y-(q.glen?.182*w:.082),z,w,w*(q.glen?.497+.249*r():.496+.598*r()),w*(.717+.91*r()),wet(q,h,z),.339,.23)
       }
     }
   }
   art.flush()
 }
 return [function inlet(){tier(-q.half)},function lowWall(){tier(q.half)},
   function outlet(){tier(q.v1-.093)},shoulders]
}
function footwork(k,q,lod,art){
 const h=k.height,r=k.rng(q.glen?893:121)
 if(!q.glen){
   // Cut each section on the same grid as the soil below. The last
   // section lands on the Davis Center loop, above its trail by 9.5 mm.
   const points=spur.map(([v,x,w])=>[q.world(x-w,v),q.world(x+w,v)])
   const paving=[.197,.17,.137]
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i]
     h.polygon([a[0],a[1],b[1],b[0]],poly=>{
       const row=poly.map(([x,z])=>{
         const [u,v]=q.local(x,z)
         // The final approach changes from rough stone to the finer
         // aggregate on the Davis loop. Keep the survey seam intact.
         return [u,h(x,z)-.0615,v,null,5+step(37.8,50.,v)]
       })
       for(let j=2;j<row.length;j++)art.tri(row[0],row[j-1],row[j],paving)
     })
   }
 }
 if(lod===2){art.flush();return}
 // The dark seam at the foot of each wall is a sloping strip and stays
 // attached to the trodden surface as the trail falls to the outlet.
 let last
 for(let z of q.stations){
   const [a,b]=trace(q,z),y=path(q,h,z)
   const off=.037+step(q.half-2,q.half+.43,abs(z))*.062
   const t=[[a-.05,y+.044,z],[a+off,y+.012,z],[b-off*.461,y+.011,z],[b+.064,y+.083,z]]
   if(last){
     art.quad(last[0],last[1],t[1],t[0],[.185,.141,.082])
     art.quad(last[3],last[2],t[2],t[3],[.184,.146,.081])
   }
   last=t
 }
 if(!lod)for(let i=0;i<(k.eco?47:133);i++){
   const z=mix(q.v0+.31,q.v1-.31,r())
   if(abs(z)<q.half-.21)continue
   const [a,b]=trace(q,z),x=mix(a,b,r()<.5?.116+r()**2*.352:.942-r()**2*.373)
   const y=path(q,h,z)+.013,dx=.021+r()*.044,dz=(r()-.5)*.081
   const c=r()>.61?[.117,.066,.026]:[.31,.17,.056]
   art.quad([x-dx,y,z-dz],[x+.36*dz,y+.004,z-.57*dx],[x+dx,y+.003,z+dz],[x-.34*dz,y+.009,z+.41*dx],c)
 }
 art.flush()
}
// The shaded banks and marsh share the park's sedges, fern, broad-leaf
// canes, saplings and flowering sprays. The small standalone landmark
// harness can also run without the streamed park.
const sprays=k=>k.world?.parkland?.bankPlants?.()||host.CityIvyAtlas?.(k)
// All banks use the same two temporary pages, one for sprays and one
// for stems. A spray or a stem references at most three indices per
// vertex. The kit copies the filled ranges before the next bank starts.
function plantPage(start){
 let cap=0,v=0,i=0,p,c,uv,ix,normal
 function grow(){
   cap=cap?cap*2:start
   const resize=(a,n)=>{
     const next=new Float32Array(n*cap)
     if(a)next.set(a)
     return next
   }
   p=resize(p,3);c=resize(c,3);uv=resize(uv,2);normal=new Float32Array(3*cap)
   const next=cap>65535?new Uint32Array(cap*3):new Uint16Array(cap*3)
   if(ix)next.set(ix)
   ix=next
 }
 function vertex(x,y,z,r,g,b,s,t){
   if(v===cap)grow()
   const j=v*3,u=v*2
   p[j]=x;p[j+1]=y;p[j+2]=z
   c[j]=r;c[j+1]=g;c[j+2]=b
   uv[u]=s;uv[u+1]=t
   v++
 }
 function tri(a,b,c){ix[i++]=a;ix[i++]=b;ix[i++]=c}
 function flush(k,m){
   if(!v)return
   const {T}=k
   const g=new T.BufferGeometry()
   for(const [name,a,n]of [['position',p,3],['color',c,3],['uv',uv,2]])
     g.setAttribute(name,new T.BufferAttribute(a.subarray(0,v*n),n))
   g.setIndex(new T.BufferAttribute(ix.subarray(0,i),1))
   // Accumulate the same area-weighted normals as the indexed mesh.
   const N=normal.subarray(0,v*3);N.fill(0)
   for(let j=0;j<i;j+=3){
     const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3
     const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
     const X=p[a]-p[b],Y=p[a+1]-p[b+1],Z=p[a+2]-p[b+2]
     const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X
     for(let l=j;l<j+3;l++){
       const base=ix[l]*3
       N[base]+=nx;N[base+1]+=ny;N[base+2]+=nz
     }
   }
   for(let j=0;j<N.length;j+=3){
     const x=N[j],y=N[j+1],z=N[j+2],inv=1/(sqrt(x*x+y*y+z*z)||1)
     N[j]=x*inv;N[j+1]=y*inv;N[j+2]=z*inv
   }
   g.setAttribute('normal',new T.BufferAttribute(N,3))
   k.add(g,m);g.dispose()
 }
 return {vertex,tri,flush,get count(){return v},reset(){v=i=0}}
}
function margins(k,q,lod,atlas,s,cover){
 if(lod===2||!atlas)return
 const h=k.height,detail=!lod&&!k.eco,near=!lod
 const [leaves,wood]=k.shared.northSprayPages??=[plantPage(k.eco?1024:1280),plantPage(384)]
 leaves.reset();wood.reset()
 const field=!!atlas.userData.parkPlantSheet
 let r=k.rng((q.glen?2333:4298)+floor((q.X||0)*113+(q.Z||0)*11))
 function tuft(x,y,z,w,h,heading,lean,slot=5,sun=.836,roll=0){
   const c=cos(heading),s=sin(heading),v=cos(lean),b=sin(lean)
   const low=sin(roll),hi=cos(roll),n=leaves.count
   const t=slot>=4?.25:.75
   const hue=.535*r()+.192*sin(.161*x+z*.238)
   const u=(.746+.478*hue)*sun,j=(.883+.176*r())*sun,l=(.955-.396*hue)*sun
   const mirror=r()>.5?1:-1
   function vert(i,hx,bow,bright){
     const g=i*w*.5,e=hx*h*.5
     const side=g*hi+e*low,up=e*hi-g*low
     const d=bow*v+b*up
     const U=field?.125+.25*(slot%4)+mirror*i*.124:.25+.5*(slot%2)+mirror*i*.244
     const V=field?t+hx*.249:.75+hx*.245
     leaves.vertex(x+c*side+s*d,y+up*v-bow*b,z-s*side+c*d,u*bright,j*bright,l*bright,U,V)
   }
   const edge=(r()-.5)*.11*w
   vert(-1,-1,-edge,.68);vert(1,-1,.3*edge,.742)
   vert(1,1,edge,1.14);vert(-1,1,-.59*edge,1.084)
   if(detail&&w>.32){
     vert(0,.027,.129*w+edge,1.)
     for(let i=0;i<4;i++)leaves.tri(n+i,n+(i+1)%4,n+4)
   }else{leaves.tri(n,n+1,n+2);leaves.tri(n,n+2,n+3)}
 }
 // Root the centreline at the stem before arching and rolling the spray.
 function fan(x,y,z,w,h,a,lean,kind,sun,roll){
   const l=.5*h,u=l*sin(roll),t=l*cos(roll),v=t*sin(lean)
   tuft(x+u*cos(a)+v*sin(a),y+t*cos(lean),z-u*sin(a)+v*cos(a),w,h,a,lean,kind,sun,roll)
 }
 function stem(a,b,r0,r1){
   if(!near)return
   // Thin three-sided branches. Separate silhouette from the leaf map.
   const angle=r()*TAU,n=wood.count
   for(let j=0;j<3;j++){
     const t=angle+j*TAU/3,c=cos(t),s=sin(t)
     const light=.079+.049*r()
     // The UV band below -1 selects dry wood in the shared material.
     wood.vertex(a[0]+r0*c,a[1],a[2]+r0*s,light,light*.729,light*.462,a[1],-1.116-j*.153)
     wood.vertex(b[0]+r1*c,b[1],b[2]+r1*s,light*1.24,light*.896,light*.619,b[1],-1.084-j*.145)
   }
   for(let j=0;j<3;j++){
     const a=n+j*2,b=n+(j+1)%3*2
     wood.tri(a,a+1,b+1);wood.tri(a,b+1,b)
   }
 }
 function brush(x,y,z,w,t,heading,sun=1){
   const habit=r()+.16*sin(.617*x+.372*z),low=t<.507||habit<.154
   const kind=low?3:habit<.456?5:habit<.701?4:habit<.853?7:habit<.952?0:6
   const n=lod?3:detail?7:5
   const root=[x,y-.046,z],neck=[x+.033*w,y+(low?.053:.194)*t,z-.028*w]
   if(!low)stem(root,neck,max(.006,w*.011),max(.004,w*.008))
   for(let j=0;j<n;j++){
     const a=heading+j*2.396+r()*.37
     const rho=w*(j===0?.014:.074+.107*r())
     const u=x+sin(a)*rho,v=z+cos(a)*rho,H=y+t*(low?.017:.213+.131*r())
     const height=(j===0?1.109:.689+.274*r())*t
     const b=[u,H,v],l=sun*(.966+.152*sin(a)+.097*r())
     const lean=j===0?.091:min(.786,w/t*.39)*(.483+.836*r())
     if(!low)stem(neck,b,w*.006,w*.003)
     const role=j>2&&kind===6?4:j>1&&kind===0?5:kind
     const spread=w*((low?.572:.449)+.192*r())
     const blade=low?min(.674*w,height):height*.831
     fan(u,H,v,spread,blade,a,lean,role,l,.193*sin(a*2.14))
     if(detail&&j%2===0)fan(u,H,v,w*.548,blade*.833,a+1.173,.18,role,l*1.079,-.114)
     if(near&&j>0){
       const U=x+sin(a)*w*.247,V=z+cos(a)*w*.247
       const lower=low?1:j===1&&habit>.985?2:j%2?3:7
       const length=lower===3?min(.421,w*.432,t*.481):min(.531,t*.536)
       fan(U,y-.039,V,w*(.328+.116*r()),length,a+.35,.383,lower,l*.911,.124)
     }
   }
 }
 if(cover)cover(brush,tuft,stem,fan)
 else
 // The cap itself catches the rooted plants. Loose runners cross the
 // exterior face, with a longer curtain at the downstream Glen portal.
 {
   r=k.rng(q.glen?7504+s:6771+s)
   const T=q.half,peak=q.glen?.811:.667
   const count=lod?20:k.eco?32:43
   for(let j=0;j<=count;j++){
     const u=q.W*(2*j/count-1),d=abs(u-q.axis)
     const y=head(q,u,s*T)+peak
     const cover=clamp(.567+.31*sin(u*.79+s)+.282*sin(u*2.3-s)+.086*r())
     let growth=(q.glen?s>0?1:.275:s>0?.668:.321)*cover
     if(q.glen&&d<.92)continue
     if(growth<.14)continue
     const reach=(q.glen?1.88:1.23)*growth+.387*growth*r()
     const width=.45+.79*growth
     const f=s*(T-(q.glen?.069:.213))
     tuft(u,y-.047,f,width,.764+growth*.43,.211*sin(u),s*1.46,j%2?7:4,1.14,.39*cos(3*u))
     const z=s*(T+(q.glen?.132:.476))
     const n=max(1,ceil(reach/(lod?.76:.334)))
     let last=[u,y-.064,f]
     for(let i=0;i<=n;i++){
       const v=i/n,x=u+.155*sin(u+v*4.1),l=y-v*reach-.113
       const off=z+s*(q.glen?.05:.038)+.073*r()
       const b=[x,l,off]
       if(i>0)stem(last,b,.014,.011)
       last=b
       const wide=width*(1.129-v*.422)
       tuft(x,l,off,wide,wide*(.831+.31*r()),.385*sin(u*3.17),s*(.104-.565*(1-v)),i%2?5:7,1.026-.19*v,PI+.189*sin(l))
       if(near)tuft(x+.12*cos(j),l-.13,off+.093*s,wide*.773,wide*.733,.91*cos(l),-.41,4,1.079,-.047)
     }
     if(detail&&growth>.391){
       let a=last
       const count=3+floor(r()*6)
       for(let i=1;i<count;i++){
         const t=i/count
         const b=[last[0]+.079*sin(3*t+u),last[1]-.736*t,last[2]-.034*t*s]
         stem(a,b,.006,.004)
         tuft(b[0]+.061*(i%2?1:-1),b[1],b[2],.193-t*.074,.204-.07*t,.36*sin(u),-.07,3,1.315,i%2?.64:-.61)
         a=b
       }
     }
   }
   // Limb clusters planted into both graded shoulders. Their positions
   // follow short, uneven groups rather than regular rows or a hedge.
   for(const side of signs){
     const n=lod?8:k.eco?14:21
     r=k.rng((q.glen?8667:428)+11*side+s)
     for(let j=0;j<n;j++){
       const f=(j+.234*r())/n
       const v=mix(s*(T+.896),endpoint(q,s)-s*.237,f)
       const [a,b,c,d]=trace(q,v),left=side<0
       const space=left?a+q.W:q.W-d
       if(space<.553)continue
       const dist=.434+(space-.552)*(.017+.875*r()**1.56)
       const u=left?a-dist:d+dist
       const root=x=>{
         const y=station(q,h,x,v)
         if(!q.glen||abs(v)>T+3.77)return y
         return max(y,glenLedge(q,h,x,v,left?a-.251:d+.184)[0]-.097)
       }
       const y=root(u)
       const w=min(.733+1.85*r(),1.682*dist)
       const height=.812*w*(.705+.49*r())+.211
       brush(u,y-.169,v,w,height,s*PI/2,.779+.46*r())
       if(!lod&&w>1){
         const m=left?a-dist*.627:d+dist*.628
         brush(m,root(m)-.086,v,w*.579,.552*height,.41,1.17)
       }
     }
   }
   for(let j=0;j<(near?7:4);j++){
     const v=mix(s*(T+2.188),endpoint(q,s)-s*.153,j/(near?7:4))
     const [,b,c]=trace(q,v)
     if(c-b<.611||!q.glen&&s>0)continue
     const u=mix(b,c,.578),y=station(q,h,u,v)
     const w=min(1.67,c-b)
     brush(u,y-.066,v,w,.61*w+.238*(1+cos(j)),s,1.176)
   }
   // Slender, crooked saplings above the springing stones. Their lower
   // limbs stay on the bank. Only the highest twigs reach over the path.
   // Each portal has a different opening in the overhanging canopy.
   const grove=q.glen?s>0?[[-1,4.91,1.79,5.17],[1,3.31,1.394,4.69],[1,6.45,.946,4.32]]:
     [[-1,3.65,1.368,4.36],[1,5.475,1.48,5.713]]:s>0?[[1,2.889,1.617,4.33],[-1,5.053,1.771,3.914]]:
     [[-1,3.031,1.271,4.19],[1,3.921,1.792,3.815],[1,6.79,2.03,5.07]]
   if(near)for(const [side,run,offset,rise] of grove){
     const v=s*(T+max(4.721,run)),[a,,,d]=trace(q,v)
     const u=side<0?a-offset:d+offset
     if(abs(u)>q.W-.28)continue
     const y=station(q,h,u,v)-.123
     const rand=k.rng(Math.round((v+u)*4729))
     let p=[u,y,v]
     for(let j=1;j<=7;j++){
       const f=j/7,z=v-.19*s*f+.179*sin(5.*f)
       const x=u+side*(.213*sin(6.41*f)-.613*f)
       const next=[x,y+rise*f,z]
       stem(p,next,.068*(1.13-f),.063*(1.127-f))
       if(j>=3){
         const m=detail&&j>4?3:2
         for(let i=0;i<m;i++){
           const heading=i*TAU/m+j*3.847+rand()*.314
           const thrust=(j>4?.618:.321)+.32*rand()
           const tip=[x+sin(heading)*thrust,next[1]+.217+rand()*.436,z+cos(heading)*thrust]
           stem(p,tip,.023-.012*f,.007)
           const role=j%2?5:4
           const span=.72+.799*rand()
           fan(...tip,span,span*.866,heading,.571,role,1.085+.166*rand(),.321)
           if(detail)fan(...tip,span*.927,span*.769,heading+1.391,.474,role,1.034,-.137)
         }
       }
       p=next
     }
   }
 }
 leaves.flush(k,atlas)
 if(wood.count)wood.flush(k,materials(k).stone)
}
// The open iron edging and taller lamp are visible at the outlet.
// Posts and the trail are evaluated at identical longitudinal stations.
function iron(k,q,lod,art){
 if(lod===2||q.glen)return
 const H=k.height
 const foot=(u,z)=>station(q,H,u,z)
 function rim(z,s){
   const [a,b]=trace(q,z)
   const u=s<0?a-.132:b+.092
   return [u,foot(u,z),z]
 }
 const ink=0x1c2d26
 const v=12.272,[a]=trace(q,v)
 const u=a-.349,y=foot(u,v)
 host.BryantPark?.standard?.(k,u,y-.012,v)
 if(host.BryantPark?.standard){
   // The Central Park lamp flares more broadly around the glass and
   // stands on a rounded plinth. Keep the existing fluted bronze shaft.
   k.rod(u,y-.231,v,u,y+.193,v,.244,ink,10)
   k.rod(u,y+.194,v,u,y+.259,v,.214,0x364439,10)
   k.rod(u,y+3.438,v,u,y+3.506,v,.284,ink,8)
   if(!lod){
     k.rod(u,y+3.419,v,u,y+3.446,v,.266,0x495449,8)
     for(let i=0;i<6;i++){
       const f=i*PI/3
       k.rod(u+.128*cos(f),y+2.943,v+.128*sin(f),
           u+.259*cos(f),y+3.441,v+.259*sin(f),.018,ink,4)
     }
   }
 }
 if(lod)return
 const post=[.029,.041,.033],shade=[.039,.051,.044]
 function span(s,start,end,n){
   for(let j=0;j<=n;j++){
     const A=rim(mix(start,end,j/n),s)
     const [x,y,z]=A
     k.rod(x,y-.164,z,x,y+.681,z,.022,ink,5)
     if(!k.eco)k.rod(x,y+.665,z,x,y+.719,z,.028,0x415247,5)
     if(j===n)continue
     const B=rim(mix(start,end,(j+1)/n),s)
     const [X,Y,Z]=B
     k.rod(x,y+.626,z,X,Y+.626,Z,.012,ink,4)
     k.rod(x,y+.102,z,X,Y+.102,Z,.009,ink,4)
     const n1=ceil((Z-z)/(k.eco?.133:.071))
     const at=(f,t=0,o=0)=>[mix(x,X,f)+o,mix(y,Y,f)+t,mix(z,Z,f)]
     for(let i=0;i<n1;i++){
       const f=(i+.5)/n1,w=.005/(Z-z)
       art.quad(at(f-w,.04),at(f+w,.04),at(f+w,.661),at(f-w,.661),post)
     }
     for(let i=0;i<(k.eco?2:4);i++){
       const l=.104+.512*(i+1)/(k.eco?3:5)
       art.quad(at(0,l,.003),at(1,l,.003),at(1,l+.009,.003),at(0,l+.009,.003),shade)
     }
   }
 }
 span(-1,8.713,17.02,6)
 span(1,10.494,17.023,4)
 span(1,-15.535,-10.168,4)
 art.flush()
}
function build(k,q,lod){
 k.group(q.X,0,q.Z,q.A,()=>{
   const art=mason(k,q,lod),atlas=lod!==2&&sprays(k)
   k.phases(art.core,art.barrel,
     function westWall(){art.lining(-1)},function eastWall(){art.lining(1)},
     function upstream(){art.portal(-1)},function downstream(){art.portal(1)},
     function coping(){art.parapet(-1);art.parapet(1)},
     function water(){stream(k,q,lod)},
     ...channel(k,q,lod,art,-1),...channel(k,q,lod,art,1),
     function path(){footwork(k,q,lod,art)},
     function gate(){iron(k,q,lod,art)},function ivyWest(){margins(k,q,lod,atlas,-1)},
     function ivyEast(){margins(k,q,lod,atlas,1)})
 })
}
// Two smaller crossings, surveyed separately from the road arches.
// Class 17 returns resolve the crown of the timber deck, and the rail
// returns at either side give its width. The eastern crossing has no
// tall returns over its walking surface, so keep the stone sides low.
function frame(x,z,A){
 const C=cos(A),S=sin(A)
 return {X:x,Z:z,A,world:(u,v)=>[x+C*u+S*v,z-S*u+C*v],
   local:(X,Z)=>[C*(X-x)-S*(Z-z),C*(Z-z)+S*(X-x)]}
}
// A stream passes beneath a short timber walk at the eastern tip of
// the Pool. Elevations along the dam are well above the stored terrain
// here. Lift the public path and put the shorter descent into its bank.
const poolBridge={...frame(-1349.284,-8649.323,1.071),half:-2,W:1.929,
  a:-4.384,b:4.173,level:15.906,stream:15.153,ground:14.381,glen:false}
const stair={...frame(-1340.548,-8642.185,1.797),W:1.132,half:-2,
  ground:11.543,stream:10.874,glen:false,run:[-.187,1.136,2.673]}
for(let i=1;i<=9;i++)stair.run.push(2.673+i*.364)
stair.run.push(6.881)
for(let i=1;i<=10;i++)stair.run.push(6.881+i*.386)
stair.run.push(11.639,12.48)
function toe(u){return 13.947+1.212*u+.532*max(0,u-.347)+.424*max(0,-u-.453)}
function toeY(v){return 12.231-.0542*(v-12.48)}
function stairLevel(v){
 if(v>12.48)return toeY(v)
 let k=0
 for(let i=1;i<stair.run.length;i++)if(v>=stair.run[i])k=i
 const n=max(0,min(10,k-1))+max(0,min(10,k-12))
 return 15.816-.181*n
}
const damRoute=[
 [-1361.887,-8652.89],[-1353.181,-8651.329],[-1347.419,-8648.22],
 [-1344.197,-8646.112],[-1341.339,-8643.427],[-1340.12,-8641.31],
 [-1339.795,-8638.09],[-1339.793,-8634.779],[-1340.266,-8629.783],[-1340.229,-8625.477]
]
const outlet=[[-2.85,-.089],[-.36,-.101],[1.76,.247],[3.612,1.452],
   [4.927,3.699],[5.643,6.158],[5.099,8.78],[5.08,10.079],[5.428,10.634]]
function poolGrade(x,z,y){
 if(x<=-1365||x>=-1324||z<=-8658||z>=-8622)return y
 const q=poolBridge
 const [u,v]=q.local(x,z),[s,t]=stair.local(x,z)
 let a=y
 // The Pool ties into the culvert at 15.16 m in the survey.
 if(u<-.5&&v<4.4&&v> -5.463){
   const wet=step(-7,-4.131,u)*(1-step(-2.67,-.597,u))*(1-step(2.735,4.346,abs(v)))
   a=mix(a,15.292,wet)
 }
 let d=1e3
 for(let i=1;i<damRoute.length;i++){
   const [X,Z]=damRoute[i-1],dx=damRoute[i][0]-X,dz=damRoute[i][1]-Z
   const b=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz))
   d=min(d,(x-X-b*dx)**2+(z-Z-b*dz)**2)
 }
 const blend=(1-step(2.09,5.18,sqrt(d)))*step(-1365,-1358,x)*(1-step(-8633,-8624,z))
 const culvert=(1-step(1.513,3.64,abs(v)))*(1-step(.848,3.011,abs(u)))
 a=mix(a,mix(15.862,14.948,culvert),blend)
 if(u>-3.46&&u<6.933&&v> -3.7&&v<10.697){
   // Scour below the timber, then turn southeast into the cascade.
   let d=Infinity
   for(let i=1;i<outlet.length;i++){
      const [X,Z]=outlet[i-1],dx=outlet[i][0]-X,dz=outlet[i][1]-Z
      const f=clamp(((u-X)*dx+(v-Z)*dz)/(dx*dx+dz*dz))
      d=min(d,(u-X-f*dx)**2+(v-Z-f*dz)**2)
   }
   const w=(1-step(2.624,4.123,sqrt(d)))*step(-3.461,-1.021,u)*(1-step(7.179,10.639,v))*(1-step(5.766,6.914,u))
   a=mix(a,mix(14.789,15.708,step(.995,2.782,sqrt(d))),w)
 }
 // Retaining boulders sit on this shoulder beneath the stone stairs.
 if(t>-2&&t<14&&abs(s)<4.21){
   const f=clamp((t-2.393)/8.521)
   const pad=15.539-3.507*f
   const w=(1-step(1.062,3.867,abs(s)))*step(-1.48,1.147,t)*(1-step(10.187,13.116,t))
   a=mix(a,pad,w)
 }
 return a
}
function graniteSteps(k,lod){
 const q=stair,m=mason(k,q,lod),r=k.rng(71548)
 const top=q.run,half=q.W
 for(let i=0;i<top.length-1;i++){
   const a=top[i],b=top[i+1],H=stairLevel(a+.012)
   const offset=.18*(r()-.5),parts=lod?1:i%3===0?3:2
   for(let j=0;j<parts;j++){
     const l=j===0?-half:mix(-half,half,j/parts)+offset
     const h=j===parts-1?half:mix(-half,half,(j+1)/parts)+offset
     const y=H-.0021*j-.0017*r(),q0=a+(i?.002:0)
     const col=brighten([.179,.174,.162],.727+.439*r())
     const A=[l,y,q0],B=[h-.003,y,q0],C=[h-.008,y,b-.007],D=[l+.004,y,b-.007]
     m.quad(A,B,C,D,col)
     if(lod===2)continue
     const down=t=>[t[0],y-.257,t[2]]
     m.quad(D,C,down(C),down(D),brighten(col,.537))
     m.quad(A,D,down(D),down(A),brighten(col,.639))
     m.quad(B,C,down(C),down(B),brighten(col,.61))
   }
   if(lod!==2){
     // A continuous recessed base connects narrow tread seams, from
     // the first worn slab to the shallow last step by the path.
     m.quad([-half,H-.023,a],[half,H-.023,a],[half,H-.023,b],[-half,H-.023,b],[.039,.029,.019])
     for(let s of signs){
       const u=s*(half-.02)
       m.quad([u,H-.077,a],[u,H-.077,b],[u,H-.826,b],[u,H-.871,a],[.103,.079,.056])
       if(i%2===0&&i>0&&i<top.length-3){
         const w=.441+.291*r()
         m.rock(s*(half+w*.63),H-.228,(a+b)*.5,w,.47+.518*r(),w*1.287)
       }
     }
   }
 }
 // Fit the last flags to the curve of the path instead of leaving a
 // strip of soil between path and stair.
 const cuts=[-half,-.723,-.453,-.112,.347,.783,half]
 for(let i=1;i<cuts.length;i++){
   const u=cuts[i-1],x=cuts[i]-.002
   const start=top.at(-1),a=toe(u),b=toe(x)
   const A=[u,toeY(start),start],B=[x,toeY(start),start],C=[x,toeY(b),b],D=[u,toeY(a),a]
   const c=brighten([.143,.131,.129],.872+.228*r())
   m.quad(A,B,C,D,c)
   const under=v=>[v[0],v[1]-.294,v[2]]
   if(lod<2)for(let [p,t]of[[A,B],[B,C],[C,D],[D,A]])m.quad(p,t,under(t),under(p),brighten(c,.616))
 }
 if(lod<2){
   const t=top[0]
   const y=stairLevel(t+.001)
   m.quad([-half,y,t],[half,y,t],[half,y-.487,t],[-half,y-.487,t],m.color(.593))
 }
 m.flush()
}
function poolWalk(k,lod){
 const q=poolBridge,m=mason(k,q,lod),r=k.rng(46285)
 const near=!lod,detail=near&&!k.eco,w=q.W,y=q.level,s=2.226
 const p=(x,v,h=0,g=0)=>[x,y+h,v,y+h-x,-1.227-g*.648]
 for(let j=-1;j<=1;j++){
   const c=j===0,d=c?detail?24:near?18:lod===1?8:2:lod?1:4
   const lo=j<0?q.a:j===0?-s:s,hi=j<0?-s:j===0?s:q.b
   if(lod!==2)m.quad([-w,y-.018,lo],[w,y-.018,lo],[w,y-.018,hi],[-w,y-.018,hi],[.056,.041,.034])
   for(let i=0;i<d;i++){
     const a=mix(lo,hi,i/d),b=mix(lo,hi,(i+1)/d)-(lod?.001:.004)
     const p0=c?p:(x,v)=>[x,y,v]
     const A=p0(-w,a,0,0),B=p0(w,a,0,0),C=p0(w,b,0,1),D=p0(-w,b,0,1)
     const color=brighten(c?[.247,.202,.153]:[.155,.145,.128],.918+.211*r())
     m.quad(A,B,C,D,color)
     if(lod===2)continue
     const low=([x,h,z])=>[x,h-(c?.158:.396),z]
     for(let [t,u]of [[A,D],[B,C]])m.quad(t,u,low(u),low(t),brighten(color,.523))
     if(!near||!c)continue
     for(let side of signs)for(let d of [.47,1.68]){
       const x=side*d,v=(a+b)/2
       m.quad([x-.013,y+.004,v],[x,y+.004,v+.011],[x+.013,y+.004,v],[x,y+.004,v-.012],[.031,.026,.024])
     }
   }
 }
 if(lod<2){
   const log=joinery(k,m,r,detail)
   for(let side of signs){
     for(let u of [.63,w-.183])k.box(side*u,y-.207,0,.204,.212,5.173,0x493427)
     for(let t of signs){
       const v=t*2.29
       if(side<0)m.block([[-w,y-.04,v],[w,y-.04,v],[w,y-1.362,v],[-w,y-1.362,v]],[0,0,.383*t],m.color(.733))
       for(let i=0;i<3;i++)m.rock(side*(w+.134+.203*r()),y-.618,v+t*i*.829,.492,.758,.839)
     }
     // Woven fork and diagonal braces. Lower ends buried in stone.
     const point=(v,h)=>[side*(w-.039)+.019*sin(v*2.377),y+h,v]
     const cap=v=>point(v,.917+.041*cos(v*2.47+side)-.68*step(1.96,3.157,abs(v)))
     const rails=[-3.157,-1.986,-.286,1.774,3.157]
     for(let i=0;i<rails.length;i++){
       const v=rails[i],edge=cap(v)
       edge[1]+=.147
       log(point(v,-.119),edge,.076,.061,.064)
       if(!i)continue
       const a=rails[i-1]
       log(cap(a),cap(v),.071,.069,.043,1.263)
       log(point(a,.14),point(v,.147),.058,.05,.057)
       if(!near)continue
       const n=i===1||i===4?2:i===2?5:6
       for(let j=0;j<n;j++){
         const h=mix(a+.057,v-.047,(j+.2)/n)
         const b=mix(a+.057,v-.047,(j+(j%2===1?-.293:1.06))/n)
         log(point(h,.137),cap(b),.043,.027,.116,.953+.257*r())
         if(detail&&n>3&&j%2===1)log(point(h+.064,.407),cap(h+.183),.024,.017,.067)
       }
     }
   }
 }
 m.flush()
}
function joinPool(k,lod){
 const q=poolBridge,m=mason(k,q,lod),r=k.rng(8871)
 const water=batch(k,q,materials(k).water,true)
 let last
 for(let i=0;i<outlet.length;i++){
   const [u,v]=outlet[i],[a,b]=outlet[max(0,i-1)],[c,d]=outlet[min(i+1,outlet.length-1)]
   const h=i?15.157+.0037*i:15.032,dir=atan2(d-b,c-a),w=i<4?1.367:i===5?.766:.832
   const row=signs.map(side=>{
     const x=u-side*w*sin(dir),z=v+side*w*cos(dir)
     if(lod!==2&&i>=3&&i<outlet.length-1){
       const width=.716+.721*r()
       m.rock(x,h+.145,z,.915*width,.613+.289*r(),width,q.stream,.22,.28)
       if(!lod)m.rock(x-.333*side*sin(dir),h-.18,z+.333*side*cos(dir),.694,.618,.79,q.stream,.247,.192)
     }
     const light=.146+.798*step(1.66,3.475,abs(u))
     return [x,h,z,light,.341,.58]
   })
   if(last)water.quad(last[0],last[1],row[1],row[0])
   last=row
 }
 water.flush()
 m.flush()
}
function poolPlant(k,lod,q,stairSide){
 const atlas=lod!==2&&sprays(k)
 if(!atlas)return
 const r=k.rng(stairSide?186267:21013)
 margins(k,q,lod,atlas,0,brush=>{
   for(const s of signs){
     if(!stairSide&&s<0)continue
     const n=lod?6:k.eco?9:13
     for(let i=0;i<n;i++){
       const v=stairSide?.764+(i+r())*10.48/n:-3.384+(i+r())*7.943/n
       const offset=.632+.836*r(),x=s*(q.W+offset)
       const w=min(.875+1.378*r(),1.154*offset)
       const h=k.height(...q.world(x,v))-.211
       if(!stairSide&&abs(v)<1.842)continue
       brush(x,h,v,w,.38+w*(.541+.298*r()),r()*TAU,.864+.164*r())
     }
   }
 })
}
function damWork(k,q,lod,garden,work){
 k.group(q.X,0,q.Z,q.A,()=>garden?poolPlant(k,lod,q,q===stair):work(k,lod))
}
const crossings=[
 {...frame(-1242.58,-8696.18,.724),name:'Head of the Loch',wood:true,
    W:1.021,a:-5.342,b:4.529,level:11.886,stream:10.799,half:-2,ground:9.45,glen:true},
 {...frame(-1136.707,-8887.828,2.102),name:'Huddlestone Cascade',
    W:1.137,a:-5.032,b:5.769,level:5.967,stream:4.859,half:-2,ground:3.76,glen:false}
]
// The western fan bridge ends at the foot of a living tree. Recess the
// stone margin around the tree's soil rather than moving the survey.
function eastEdge(q,v){
 return q.W-(q.wood?.746*step(3.716,4.534,-v):0)
}
function deck(q,v){
 const side=v<0?step(1.96,-q.a,-v):step(2.03,q.b,v)
 return q.level+(q.wood?v<0?.051:.082:v<0?.136:.163)*side
}
// Rebuild each piece of timber with end grain, a displaced branch axis
// and bark running lengthwise down the stick. Radius can taper to a cut.
function joinery(k,art,r,detail){
 const {Vector3:V}=k.T
 function log(a,b,w,t=w,bend=.052,tone=.91){
   const A=new V(...a),B=new V(...b),N=B.clone().sub(A),length=N.length()
   if(length<.002)return
   N.normalize()
   const U=(abs(N.y)<.91?new V(0,1,0):new V(1,0,0)).cross(N).normalize()
   const D=N.clone().cross(U)
   const n=w>.062?detail?8:6:detail?6:4
   const segments=detail?min(7,max(2,ceil(length/.368))):2
   const c=[.157*tone,.1*tone,.063*tone],angle=r()*TAU
   const stripe=Array.from({length:n},()=>.631+.732*r())
   let last
   for(let i=0;i<=segments;i++){
     const f=i/segments,L=sin(f*PI)
     const P=A.clone().lerp(B,f).addScaledVector(U,L*bend*(.814*cos(f*4.6+angle)+.244*r()))
      .addScaledVector(D,L*bend*(.772*sin(7.35*f+angle)+.237*r()))
     const radius=mix(w,t,f)*(.941+.121*r())
     const row=[]
     for(let j=0;j<=n;j++){
       const a=TAU*j/n+angle+.116*sin(i*.711)
       const h=radius*(.923+.138*stripe[j%n])
       const p=P.clone().addScaledVector(U,h*cos(a)).addScaledVector(D,h*sin(a))
       row.push([p.x,p.y,p.z,p.y-f*length,-1.02-j/n])
       if(!j)continue
       if(i)art.quad(last[j-1],row[j-1],row[j],last[j],brighten(c,stripe[j-1]))
       if(i===0||i===segments)art.tri(P.toArray(),row[j],row[j-1],[.206,.131,.066])
     }
     last=row
   }
 }
 return log
}
function causeway(k,q,lod,art){
 const wood=q.wood,r=k.rng(wood?41908:5137)
 const inset=wood?2.816:2.557
 const w=q.W
 // Dry sill runs underneath all the plank ends and the abutments.
 const x=w+.019
 function block(v,z,w,c,woodwork=false){
   const a=deck(q,v),b=deck(q,z)
   const p=(u,y,t)=>woodwork?[u,y,t,y-u,-1.022-.843*((t-v)/max(.001,z-v))]:[u,y,t]
   const A=p(-w,a,v),B=p(eastEdge(q,v),a,v),C=p(eastEdge(q,z),b,z),D=p(-w,b,z)
   art.quad(A,B,C,D,c)
   if(lod===2)return
   const down=t=>[t[0],t[1]-(woodwork?.082:.225),t[2]]
   for(let [p,t] of [[A,D],[B,C],[A,B],[C,D]]){
     art.quad(p,t,down(t),down(p),brighten(c,.498))
   }
 }
 const points=[q.a,-inset,inset,q.b]
 for(let j=0;j<3;j++){
   const v0=points[j],v1=points[j+1],timber=wood&&j===1
   const n=lod===2?2:timber?34:j===1?7:wood&&j===0?12:4
   if(lod!==2){
     const N=max(5,ceil((v1-v0)/.57))
     for(let i=0;i<N;i++){
       const v=mix(v0,v1,i/N),z=mix(v0,v1,(i+1)/N)
       const lo=deck(q,v)-.021,hi=deck(q,z)-.021
       art.quad([-w,lo,v],[eastEdge(q,v),lo,v],[eastEdge(q,z),hi,z],[-w,hi,z],[.038,.028,.019])
     }
   }
   for(let i=0;i<n;i++){
     const a=mix(v0,v1,i/n),b=mix(v0,v1,(i+1)/n)
     const shade=timber?brighten([.166,.115,.081],.802+.414*r()):brighten([.18,.174,.155],.825+.295*r())
     block(a,b-.0061,w+.013*r(),shade,timber)
     if(timber&&!lod&&!k.eco){
       // Two iron heads per bearer. Embedded, no coplanar labels.
       for(const u of [-.814,-.71,.706,.811]){
         const v=.5*(a+b),y=deck(q,v)+.0033
         art.quad([u-.012,y,v],[u,y,v+.011],[u+.011,y,v],[u,y,v-.013],[.073,.052,.037])
       }
     }
   }
 }
 if(!lod){
   const y=q.level
   for(let side of signs){
     k.box(.86*side,y-.146,0,.211,.182,5.71,0x35271d)
     k.box(.33*side,y-.143,0,.153,.181,5.634,0x463828)
   }
 }
 // Stream connections below the dry slabs. The original water is
 // retained beneath the short western span. Only bridge shadow is added.
 if(!wood){
   const water=batch(k,q,materials(k).water,true)
   const w=.978
   const p=(u,v,t)=>[u,4.897,v,t,.07,.07]
   water.quad(p(-3.11,-w,.911),p(-3.11,w,.926),p(-.67,w,.17),p(-.67,-w,.184))
   water.quad(p(-.67,-w,.184),p(-.67,w,.17),p(.65,w,.21),p(.65,-w,.207))
   water.quad(p(.65,-w,.207),p(.65,w,.21),p(3.11,w,.93),p(3.11,-w,.92))
   water.flush()
 }
 for(let side of signs){
   const v=side<0?-inset:inset
   const dry=deck(q,v)
   for(let i=0;i<3;i++){
     const a=side*(1.66+1.022*i),b=side*(2.85+1.022*i)
     const y=deck(q,a)-.051
     const low=q.stream-.141
     for(let d of signs){
       const ua=d<0?-x:eastEdge(q,a),ub=d<0?-x:eastEdge(q,b)
       art.block([[ua,y,a],[ub,y,b],[ub,low,b],[ua,low,a]],[-.5*d,0,0],art.color(.793),.082,.19)
     }
   }
   for(let d of signs){
     const u=d*(x+.237),z=v+.154*r()
     art.rock(u,dry-.286,z,.53,.675,.79,q.stream,.214,.124)
   }
 }
 if(!wood&&lod<2){
   for(const s of signs){
     let z=-3.92
     while(z<4.56){
       const dx=.44+.528*r()
       const h=deck(q,z)+.027+.057*r()
       const u=s*(w+.054+.051*r())
       art.rock(u,h-.087,z,.238+.162*r(),.237+.22*r(),dx*.789,q.stream,.147,.136)
       z+=dx
     }
   }
 }
 art.flush()
}
function rails(k,q,lod,art){
 if(!q.wood||lod===2)return
 const detail=!lod&&!k.eco
 const r=k.rng(84325),log=joinery(k,art,r,detail)
 for(const d of signs){
   const x=d*.964
   function upper(v){return .973-.093*(v/2.86)**2-.471*step(1.54,2.87,abs(v))}
   const p=(v,h,b=.0)=>[x+b,deck(q,v)+h,v]
   const top=v=>p(v,upper(v),.037*sin(v*1.71+d))
   const a=[-2.873,-1.291,1.296,2.873]
   for(let i=0;i<4;i++){
     const v=a[i],b=top(v)
     b[1]+=.151
     log(p(v,-.175),b,.077,.072,.034,1.271)
     if(i>0){
       const lo=a[i-1],hi=a[i]
       log(p(lo,.157),p(hi,.176),.067,.057,.081)
       let c=top(lo),n=i===2?4:3
       for(let j=1;j<=n;j++){
         const next=top(mix(lo,hi,j/n))
         log(c,next,.075,.071,.032,1.237)
         c=next
       }
     }
   }
   if(lod===1){
     for(const m of [-1,0,1])log(p(0,.17),p(1.22*m,.96),.046,.032,.01)
     continue
   }
   // Fan of peeled, forked branches under a gently bowed rail.
   for(let i=-4;i<=4;i++){
     const arm=i*.293+.044*r()
     const start=p(i*.053,.155+.03*r(),.027*d*r())
     log(start,top(arm),.039+.011*r(),.028+.008*r(),.139)
     if(i&&i%2===0){
       const a=p(i*.181,.534+.041*r())
       log(a,top(arm-Math.sign(i)*.193),.029,.019,.049)
     }
   }
   for(const s of signs){
     log(p(s*1.298,.24),top(s*2.324),.054,.031,.084)
     log(p(s*2.351,.172),top(s*1.469),.041,.022,.083)
   }
 }
 art.flush()
}
// The Loch drops in three steps along its route east. Local v follows
// the flow here. The uppermost lip sits just below the Pool, the
// western end of the next reach has a twin sill and the last waterfall
// faces the low bank downstream. Each record is a crest and the plunge
// below it, followed by the spans of flowing water on that ledge.
function chute(x,z,a,level,id,steps){
 return {...frame(x,z,a),stream:level,ground:level-.7,half:-3,glen:false,id,steps}
}
const falls=[
 chute(-1336.61,-8649.76,2.037,10.874,1,[
   [15.178,13.814,-.213,.171,[[-.831,-.65],[-.564,-.454]]],
   [13.814,12.286,.528,1.372,[[-.754,-.407],[-.389,.067],[.103,.192]]],
   [12.286,10.874,1.791,3.061,[[-.737,-.534],[-.503,-.207],[-.136,.361],[.398,.584],[.65,.768]]]
 ]),
 chute(-1237.72,-8700.94,1.738,8.259,2,[
   [10.819,9.611,.811,1.918,[[-.76,-.57],[-.548,.046],[.288,.92]]],
   [9.611,8.259,2.271,3.974,[[-1.112,-.811],[-.63,-.272],[-.214,.492],[.552,.93]]]
 ]),
 chute(-1135.06,-8869.54,3.061,4.927,3,[
   [7.96,4.927,-.305,1.149,[[-.901,-.603],[-.565,-.271],[-.167,-.034],[.216,.293],[.623,.897],[.93,1.116]]]
 ])
]
function tumbling(k,q,lod){
 const out=batch(k,q,materials(k).water,true)
 const r=k.rng(13078+q.id),detail=!lod&&!k.eco,n=lod===2?3:lod?5:detail?12:8
 let start=q.steps[0][2]-2.66,top=q.steps[0][0]
 for(const [high,low,a,b,spans] of q.steps){
   // Rill entering over the crest, joining the static water upstream.
   const d=q.id===1?-.374:q.id===2?-1.461:1.364
   const l=spans[0][0]-.047,h=spans.at(-1)[1]+.064
   const w=(h-l)*.481,y=high+.009
   const dx=high===top?d:0
   out.quad([dx-w,y-.025,start,.73,.016,.607],[dx+w,y-.025,start,.864,.089,.697],
      [h,y,a,.821,.538,.036],[l,y,a,.792,.527,.063])
   start=b-.19
   const duration=sqrt(2*(high-low)/9.81)
   for(const [x1,x2]of spans){
     const strips=lod===2?1:max(2,ceil((x2-x1)/(lod?.327:detail?.095:.159)))
     for(let i=0;i<strips;i++){
       const left=mix(x1,x2,i/strips),right=mix(x1,x2,(i+1)/strips)
       const drift=.387*(r()-.5),offset=.274*(r()-.55)
       const weight=.351+.654*r(),phase=r()
       const tip=y+.0042+.007*r()
       const vertex=(x,j,side)=>{
         const t=j/n,fall=duration*t
         const pos=x+t*(drift+.063*sin(t*7+x*9)+side*.026)
         return [pos,tip-.5*9.81*fall*fall-.038*t,a+t*(b-a+offset),
           2,t,weight,pos+.007*side,fall+phase*.054]
       }
       let P=vertex(left,0,-1),Q=vertex(right,0,1)
       for(let j=1;j<=n;j++){
         const R=vertex(left,j,-1),S=vertex(right,j,1)
         out.quad(P,Q,S,R)
         P=R;Q=S
       }
     }
   }
   const dmax=low===q.stream?1.229:.458
   // Thin, curling wedges of aerated water over the receiving basin.
   // A wake rotates independently around each jet's point of impact.
   const count=lod===2?2:lod?5:9
   for(let i=0;i<count;i++){
     const x=mix(l,h,i/(count-1)),w=(h-l)/(count-1)*(.637+.514*r())
     const z=b-.142+.229*r(),len=dmax*(.547+.657*r())
     const y=low+.074+.043*r(),slope=.079*r()
     const point=(t,f)=>{
       const u=x+t*w*(.98+f)+f*.262*sin(x*4)
       const v=z+f*len
       return [u,y+.028*(1-abs(t))-slope*f,v,3,.698,.993-.821*abs(f)-.419*abs(t),u,v*.249]
     }
     for(let j=0;j<2;j++){
       const u=j-1
       for(let f of [-.472,1])out.quad(point(u,0),point(u+1,0),point(u+1,f),point(u,f))
     }
   }
   if(!lod){
     // Divergent spray just above the white water. No separate update loop.
     for(let j=0;j<(detail?73:32);j++){
       const x=mix(l-.227,h+.246,r()),y=low+.082+.351*r()**2,z=b-.191+.573*r()
       const p=(u,t,v)=>[x+u,y+t,z+v,4,.917,.834,x+5*u,y+t]
       out.tri(p(-.013,.014,-.008),p(.011,-.015,.01),p(.018,.028,-.012))
     }
   }
 }
 out.flush()
}
function outcrop(k,q,lod){
 const art=mason(k,q,lod),r=k.rng(7711+q.id),detail=!lod&&!k.eco
 const high=q.steps[0][0],end=q.steps.at(-1)[3],base=q.stream
 const ground=(u,v)=>k.height(...q.world(u,v))-.172
 let last=-2.32
 for(let [y,h,z,b,spans]of q.steps){
   const a=spans[0][0]-.414,t=spans.at(-1)[1]+.536
   const br=y-.065
   const c=art.color(.375),left=a-.069,right=t+.213
   const wall=z-.103
   // Backset face at each wet sill. Embed the uphill edge in the
   // uneven ground, including a continuous shadow behind the rocks.
   art.quad([left,br,wall],[right,br,wall],[right,h-.319,wall],[left,h-.319,wall],c)
   art.quad([left,br,wall],[right,br,wall],[right,br,last],[left,br,last],c)
   for(let x of [left,right])art.quad([x,br,wall],[x,base-.23,wall],[x,base-.23,last],[x,br,last],art.color(.63))
   const n=max(2,ceil((y-h)/.853))
   for(let i=0;i<n;i++){
     const top=mix(y-.016,h,i/n),bottom=mix(y-.016,h,(i+1)/n)-.043
     const depth=z+(i===0?-.041:.116*r())
     const slices=lod?2:2+floor(3*r())
     for(let j=0;j<slices;j++){
       const l=mix(a,t,j/slices)-.07,u=mix(a,t,(j+1)/slices)
       art.block([[l,top,depth],[u,top,depth+.151*r()],[u+.071,bottom,depth-.079],[l-.051,bottom,depth+.1]],
         [0,-.184,-.688],art.color(.388+.312*r()),.092,.192)
     }
   }
   // Edges of each pot hole rise to uneven heights above the sill.
   for(let s of signs){
     const x=s<0?a:t
     const height=y-h
     art.rock(x+s*.273,h+height*.537,z+.212,.674+.244*r(),height*.826,.666+.332*r(),h)
     if(lod!==2)art.rock(x+s*.164,h+.056,b-.042,.569,.396,.638,h)
   }
   if(!lod){
     for(let j=0;j<5;j++){
       const x=mix(a,t,r())
       art.rock(x,y-.167+.026*r(),z-.021,.218+.318*r(),.177,.365,y+.027)
     }
   }
   // The westerly fall bends towards the centre of the pool.
   last=b-.288
 }
 // Asymmetrical granite shelves butt against the dam and step down into
 // the wet banks. Large hand-shaped ledges separate each profile.
 const group=q.id===3?[
   [-2.64,7.24,-.292,2.01,.91,1.29],[-2.35,5.86,.075,1.27,1.196,1.667],
   [-2.986,6.46,1.243,1.06,.823,1.065],[-2.34,5.179,1.928,.711,.646,1.204],
   [2.466,6.595,-.416,1.248,1.784,1.663],[3.017,5.27,1.078,1.221,1.115,1.24]
 ]:q.id===2?[
   [-2.181,10.093,1.169,1.162,.994,1.987],[-2.64,9.204,3.258,1.347,1.614,1.465],
   [2.22,10.416,.426,1.191,1.479,1.66],[2.359,9.039,2.776,1.386,1.32,1.392],
   [1.647,8.772,4.078,.642,.603,.883]
 ]:[
   [-2.538,14.193,.208,1.478,1.632,1.712],[-2.449,12.565,1.156,1.379,1.494,1.516],
   [-1.839,11.733,1.678,1.016,1.336,.988],[.943,13.728,.08,1.533,1.747,1.516],
   [2.189,12.71,.932,1.644,2.071,2.201],[1.843,11.375,2.125,.773,1.037,.946]
 ]
 for(const [x,y,z,w,h,d] of group)art.rock(x,y,z,w,h,d,base,.343,.26)
 if(lod!==2){
   // Rough rim stones partially sunk into the actual slope, down to
   // pebbles whose bottom is just under the visible pool elevation.
   for(const s of signs){
     const n=lod?7:detail?21:13
     for(let j=0;j<n;j++){
       const v=mix(-1.538,end+3.026,j/n),x=s*(2.282+1.357*r())+.367*sin(v)
       const w=.399+1.143*(r()**1.542)
       const y=ground(x,v)
       art.rock(x,y-.153*w,v,w,.629*w,w*.897,max(base,y-.625),.297,.274)
     }
   }
 }
 if(q.id===3){
   // Table Rock overhangs the western edge of Huddlestone Cascade.
   // A rough iron tether ring remains after the old spring and cup.
   const slab=[[-3.899,8.713,-1.871],[-1.356,8.716,-1.932],[-.938,8.642,.298],[-3.234,8.671,.837]]
   art.block(slab,[-.064,-.834,.042],art.color(1.042),.106,.132)
   if(!lod){
     const base=[-1.579,8.148,.487],n=detail?14:8
     const p=(a,t)=>[base[0]+.067*cos(a)+.011*t,base[1]+.066*sin(a),base[2]+.095*cos(a)+.012*t]
     for(let j=0;j<n;j++){
       const a=TAU*j/n,b=TAU*(j+1)/n
       art.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),[.042,.027,.019])
     }
   }
 }
 art.flush()
}
function fallGreen(k,q,lod){
 const atlas=lod!==2&&sprays(k)
 if(!atlas)return
 const r=k.rng(71894+q.id)
 const high=q.steps[0][0],end=q.steps.at(-1)[3],base=q.stream
 margins(k,q,lod,atlas,0,(brush,tuft,stem)=>{
   for(const s of signs){
     const d=q.id===3&&s<0?1:0
     for(let i=0;i<(lod?6:15);i++){
       const x=s*(2.536+r()*1.659)
       const v=mix(-1.841,end+3.055,r())
       if(d&&v<.993)continue
       let y=k.height(...q.world(x,v))-.218
       const w=.979+1.797*r()
       brush(x,y,v,w,w*(.69+.382*r()),r()*TAU,.741+.321*r())
     }
     if(d)continue
     for(let j=0;j<4;j++){
       const t=j/4,u=s*(1.921+.199*r()+t*.272)
       const y=mix(high-.19,base+.43,t),v=t*end+.521
       const w=.697+.596*r()
       brush(u,y,v,w,.321+w*.67,0,.883)
       let last=[u,y,v]
       for(let i=0;i<(lod?2:5);i++){
         const p=[last[0]-.116*s*sin(i+j),last[1]-.161,last[2]+.108]
         stem(last,p,.012,.008)
         tuft(...p,.526,.532,1.79*sin(u+i),-.183,i%2?3:7,.924,.31*cos(y+i))
         last=p
       }
     }
   }
 })
}
function fallWork(k,q,lod,work){
 k.group(q.X,0,q.Z,q.A,()=>work(k,q,lod))
}
// Eastern wetland boardwalk. The paving archive gives the 5 ft wide
// branch and its endpoints. The curve between them follows returns on
// the low timber deck (8.54 to 8.62 m) just west of the mapped centre.
function marshPath(points){
 const pts=[]
 for(let i=0;i<points.length-1;i++){
   const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(i+2,points.length-1)]
   const length=hypot(b[0]-c[0],b[1]-c[1]),n=max(3,ceil(length/.423))
   for(let j=0;j<n;j++){
     const t=j/n
     function axis(i){
       const p=b[i],q=c[i],s=(q-a[i])*.375,e=(d[i]-p)*.375
       return p+(s+((3*(q-p)-2*s-e)+(2*(p-q)+s+e)*t)*t)*t
     }
     pts.push([axis(0),axis(1)])
   }
 }
 pts.push(points.at(-1))
 let length=0
 const slices=[]
 for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],[X,Z]=pts[i]
   const dx=X-x,dz=Z-z,d=hypot(dx,dz)
   slices.push({x,z,c:dx/d,s:dz/d,d,a:length})
   length+=d
 }
 const level=t=>8.569+.047*(1-step(0,1.591,t))-.024*sin(.947*t)+.016*sin(t*.384)
 function frame(t,u=0,rise=0){
   let j=0
   while(j<slices.length-1&&t>slices[j+1].a)j++
   const p=slices[j],f=(t-p.a)/p.d
   const next=slices[min(slices.length-1,j+1)],prev=slices[max(0,j-1)]
   const C=mix(prev.c,next.c,f)+p.c,S=mix(prev.s,next.s,f)+p.s,w=u/hypot(C,S)
   return [p.x+p.c*(t-p.a)-S*w,level(t)+rise,p.z+p.s*(t-p.a)+C*w]
 }
 function locate(x,z){
   if(x< -1156||x> -1139||z< -8838||z> -8823)return
   let u=2,t=0
   for(const p of slices){
     const dx=x-p.x,dz=z-p.z
     if(abs(dx)>2||abs(dz)>2)continue
     const value=dx*p.c+dz*p.s
     const f=min(p.d,max(0,value)),r=hypot(dx-f*p.c,dz-f*p.s)
     if(r>=u)continue
     u=r;t=p.a+f
     if(!p.a&&value<-.006||p===slices.at(-1)&&value>p.d+.006)t=-1
   }
   if(t>=0&&u<1.026)return [u,t]
 }
 return {length,level,frame,locate,points}
}
const board=marshPath([
 [-1140.79,-8824.966],[-1142.992,-8825.454],[-1144.532,-8826.633],
 [-1145.406,-8828.693],[-1145.764,-8830.624],[-1146.147,-8832.92],
 [-1146.692,-8834.016],[-1147.698,-8834.707],[-1149.448,-8835.234],
 [-1151.24,-8835.712],[-1152.013,-8835.612],[-1153.158,-8834.461],
 [-1153.846,-8832.612]
])
const swamp={ground:7.39,stream:8.213,half:-2,glen:true}
function planks(k,lod){
 const r=k.rng(276317),m=mason(k,swamp,lod),detail=!lod&&!k.eco
 const {frame:F,length:L}=board,n=ceil(L/(lod===2?1.68:lod?.758:.214))
 // Narrow gaps and low bearers. Place end grain and iron heads slightly
 // below the walking face to avoid a second coplanar layer.
 const timber=(t,u,h=0,grain=0)=>{
   const a=F(t,u,h)
   a.push(a[1]-u,-1.039-grain)
   return a
 }
 const edge=.782
 for(let j=0;j<n;j++){
   const a=j*L/n,b=(j+1)*L/n,d=lod?0:.003
   const color=brighten([.197,.15,.109],.834+.344*r())
   const p=(f,g)=>timber(mix(a+d,b-d,f),g*edge,0,f*.72+.47*r())
   const A=p(0,-1),B=p(1,-1),C=p(1,1),D=p(0,1)
   m.quad(A,B,C,D,color)
   if(lod===2)continue
   const low=(f,g)=>F(mix(a,b,f),edge*g,-.119)
   m.quad(low(0,-1),low(0,1),low(1,1),low(1,-1),[.052,.031,.023])
   for(const s of signs){
     m.quad(s<0?A:D,s<0?B:C,low(1,s),low(0,s),brighten(color,.57))
     if(!lod){
       // Weathered sides of three parallel joists and a line of nails.
       const u=.638*s
       m.quad(F(a,u,-.113),F(b,u,-.113),F(b,u,-.217),F(a,u,-.217),[.095,.069,.049])
       if(detail){
         const x=mix(a,b,.129+r()*.277),c=[.053,.042,.032]
         m.quad(F(x-.012,u,.0041),F(x,u-.012,.0041),F(x+.012,u,.0041),F(x,u+.012,.0041),c)
       }
     }
   }
   if(!lod)for(const f of [0,1])m.quad(f===0?A:B,f===0?D:C,low(f,1),low(f,-1),brighten(color,.346))
   if(!lod&&r()<.746){
     // Gather fallen leaves near the edges, leaving the tread worn.
     const u=(r()>.53?-1:1)*(.427+r()*.282),z=mix(a,b,.56)
     const w=.026+.035*r(),h=.013+.014*r(),y=.007
     const c=brighten(r()<.6?[.203,.12,.033]:[.122,.131,.037],.865+.617*r())
     m.tri(F(z-w,u-h,y),F(z,u+w*.533,y+.012),F(z+w,u+h,y),c)
     m.tri(F(z-w,u-h,y),F(z,u-w*.491,y+.017),F(z+w,u+h,y),brighten(c,.824))
   }
 }
 m.flush()
}
function footrail(k,lod){
 if(lod===2)return
 const m=mason(k,swamp,lod),r=k.rng(98227),detail=!lod&&!k.eco
 const log=joinery(k,m,r,detail),{frame:F,length:L}=board
 for(const s of signs){
   const n=ceil(L/1.728)
   // A single curving limb at knee height on irregular split stakes.
   const rail=t=>F(t,.794*s+.024*sin(3.17*t),.69+.051*sin(2.917*t+s))
   for(let j=0;j<=n;j++){
     const t=.137+j*(L-.296)/n
     const u=s*.794,y=rail(t)
     const x=F(t,u,-.471)
     log(x,[y[0],y[1]+.095,y[2]],.059,.052,.062,1.296)
     if(j===n)continue
     const d=(L-.296)/n,m=lod?1:2
     for(let i=0;i<m;i++)log(rail(t+i*d/m),rail(t+(i+1)*d/m),.062,.056,.047,1.187)
     if(detail&&r()<.413){
       const a=t+r()*.98
       log(rail(a),F(a+.316,s*.83,.759),.034,.019,.067)
     }
   }
 }
 const a=F(L,-.801,.671),b=F(L,.793,.632)
 log(a,b,.065,.066,.061,1.299)
 m.flush()
}
function boardEdge(k,lod){
 const atlas=lod!==2&&sprays(k)
 if(!atlas)return
 const {frame:F,length:L}=board
 const m=mason(k,swamp,lod),r=k.rng(79941)
 margins(k,swamp,lod,atlas,0,(brush,tuft,stem,fan)=>{
   for(const s of signs)for(let i=0,n=lod?9:k.eco?15:25;i<n;i++){
     const t=.863+(i+r())*(L-1.024)/n
     const w=.659+1.321*r(),u=s*(.876+.503*w)
     const [x,y,z]=F(t,u),h=k.height(x,z)-.19
     const H=w*(.463+.284*r())+.396
     if(x< -1154.9)continue
     brush(x,h,z,w,H,r()*TAU,.821+.353*r())
     if(!lod){
       const [a,,b]=F(t,s*1.241)
       const bottom=k.height(a,b)-.191
       if(i%4===2)m.rock(a,bottom,b,.384,.23,.36)
       const cluster=.5+.5*sin(t*1.677+s*1.631)
       const count=k.eco?2:3+floor(3*cluster)
       const seed=k.rng(17873+i+59*s)
       for(let j=0;j<count;j++){
         const z=t+(seed()-.5)*.665
         const [X,,Z]=F(z,s*(1.201+.312*seed()))
         const level=k.height(X,Z)-.217
         const height=.261+.284*seed()+.328*cluster
         const kind=cluster>.777&&!j&&s>0?2:j%3===2?3:1
         fan(X,level,Z,.342+.243*seed(),height,seed()*TAU,.111+.106*seed(),kind,.891+.318*seed(),.105*(seed()-.5))
       }
     }
   }
 })
 m.flush()
}
const ravX=-1221,ravZ=-8782
function crossDeck(x,z,blocked){
 for(const q of crossings){
   if(abs(x-q.X)>9||abs(z-q.Z)>9)continue
   const [u,v]=q.local(x,z)
   if(v<q.a||v>q.b)continue
   if(blocked){
     if(q.wood&&abs(v)<3.018&&abs(u)>.814&&abs(u)<1.13)return true
     if(!q.wood&&v> -4.37&&v<4.78&&abs(u)>1.058&&abs(u)<1.249)return true
   }else if(u> -q.W&&u<eastEdge(q,v))return deck(q,v)
 }
 if(x> -1357&&x< -1324&&z> -8658&&z< -8632){
   for(const q of [poolBridge,stair]){
     const [u,v]=q.local(x,z)
     if(q===poolBridge){
       if(!blocked&&v>=q.a&&v<=q.b&&abs(u)<q.W)return q.level
       if(blocked&&abs(v)<3.446&&abs(u)>q.W-.224&&abs(u)<q.W+.171)return true
     }else if(v>=q.run[0]&&v<=toe(u)){
       if(!blocked&&abs(u)<q.W)return stairLevel(v)
       if(blocked&&abs(u)>q.W-.171&&abs(u)<q.W+.246&&v>1.262&&v<10.923)return true
     }
   }
 }
 const point=board.locate(x,z)
 if(point){
   const [d,t]=point
   if(blocked)return d>.626&&d<.944&&t>.089||d<.919&&t>board.length-.145
   if(d<.781)return board.level(t)
 }
 return blocked?false:null
}
function landing(k,q,lod){
 if(lod===2)return
 k.group(q.X,0,q.Z,q.A,()=>{
   const m=mason(k,q,lod),r=k.rng(q.wood?31931:80274)
   const atlas=sprays(k),ground=(x,z)=>k.height(...q.world(x,z))-.173
   // Clusters of fronded shrubs follow the high side of the damp margin.
   // Keep the narrow crossing clear, as well as each joining path.
   const bands=q.wood?[
      [-1.812,-3.407,-2.081,-6.035],[-1.64,-2.025,-4.993,-4.197],
      [-1.76,2.118,-5.812,2.244],[1.667,2.588,5.111,3.323],
      [1.646,-3.848,3.854,-3.446],[1.706,-1.92,4.921,-2.351],
      [1.51,3.78,2.17,5.219],[.813,-4.787,1.251,-5.654]
   ]:[
      [-1.891,-3.151,-6.798,-5.532],[-1.886,1.567,-6.711,1.193],
      [1.902,3.871,2.946,4.719],[1.902,-2.588,4.62,-2.104]
   ]
   margins(k,q,lod,atlas,0,(brush,tuft)=>{
     for(const [x1,z1,x2,z2] of bands){
       const n=lod?3:k.eco?4:6
       for(let i=0;i<n;i++){
         const t=(i+r())/n,x=mix(x1,x2,t)+(r()-.5)*.513,z=mix(z1,z2,t)+.518*(r()-.5)
         const y=ground(x,z),dist=x>0?x-eastEdge(q,z):-x-q.W
         const w=min(1.944*dist,.823+1.226*r())
         if(w<.254||y<q.stream-.129)continue
         const H=w*(.529+.256*r())
         brush(x,y-.082,z,w,H,r()*TAU,.833+.348*r())
         if(!lod&&i%2===1){
           const w=.573+.516*r()
           m.rock(x,y-.093,z,w,w*.529,w*.829,q.stream)
         }
       }
     }
   })
   m.flush()
 })
}
function crossingWork(k,q,lod,railsOnly){
 k.group(q.X,0,q.Z,q.A,()=>{
   const art=mason(k,q,lod)
   if(railsOnly)rails(k,q,lod,art)
   else causeway(k,q,lod,art)
 })
}
function ravine(){
 const [lon,lat]=inverse(ravX,ravZ)
 let active=false
 return {
   label:'The Ravine',bins:[],lon,lat,north:theta/radians,absoluteY:true,
   w:254,depth:284,h:21,nearRange:134,midRange:359,phased:true,phaseMid:true,
   init(k){active=!!k.height?.woods},
   walk(u,v){return active?crossDeck(ravX+u,ravZ+v,false):null},
   block(u,v){return active&&crossDeck(ravX+u,ravZ+v,true)},
   clearPlanting(clear){
     if(!active)return
     for(const q of crossings)clear(q.X,q.Z,q.W+.444,5.98,q.A)
     for(const q of falls)clear(q.X,q.Z,3.478,4.246,q.A)
     clear(poolBridge.X,poolBridge.Z,3.121,5.052,poolBridge.A)
     clear(...stair.world(0,6),1.937,6.832,stair.A)
     for(let j=1;j<board.points.length;j++){
       const [x,z]=board.points[j-1],[X,Z]=board.points[j]
       clear((x+X)/2,(z+Z)/2,1.213,hypot(x-X,z-Z)/2+.614,atan2(X-x,Z-z))
     }
   },
   build(k,b,lod=0){
     if(!k.height?.woods)return
     k.phases(function timber(){crossingWork(k,crossings[0],lod)},
       function rustic(){crossingWork(k,crossings[0],lod,true)},
       function stepping(){crossingWork(k,crossings[1],lod)},
       function sill(){damWork(k,poolBridge,lod,false,poolWalk)},
       function outlet(){damWork(k,poolBridge,lod,false,joinPool)},
       function steps(){damWork(k,stair,lod,false,graniteSteps)},
       function garden(){damWork(k,stair,lod,true)},
       function meadow(){damWork(k,poolBridge,lod,true)},
       function boardwalk(){planks(k,lod)},
       function handrail(){footrail(k,lod)},
       function marsh(){boardEdge(k,lod)},
       ...crossings.map(q=>function undergrowth(){landing(k,q,lod)}),
       ...falls.flatMap(q=>[
         function granite(){fallWork(k,q,lod,outcrop)},
         function cascade(){fallWork(k,q,lod,tumbling)},
         function moss(){fallWork(k,q,lod,fallGreen)}
       ]))
   }
 }
}
host.Landmarks||={}
host.Landmarks.northRavine=ravine()
// The Pool. Let the over-water crown follow the 2017 first-return
// envelope. Camera work in spring shows the trailing, sunlit sprays much
// more clearly than the July view. Both use the same permanent branches.
const willow={...frame(-1410.97,-8578.05,0),half:-3,ground:-.84,stream:.038}
const seats=[
 [-1362.811,-8600.947,-2.215,0],[-1364.283,-8598.986,-2.215,0],
 [-1365.756,-8597.025,-2.215,0],[-1367.228,-8595.065,-2.215,0],
 [-1389.489,-8648.415,.568,.038],[-1387.422,-8649.734,.568,.038]
].map(([x,z,a,y])=>[x,z,a,y,cos(a),sin(a)])
// Narrow leaves grow alternately from pale yellow-green stems. Varying
// their length, twist, phyllotaxy and gaps keeps the shadows imperfect.
// Each vertical panel has its own clip. Keep one random stream across
// the four drawing phases and publish only after the last panel.
function willowAtlas(k,ready){
 const r=k.rng(83008)
 let ctx
 const t=k.tex(512,512,g=>{ctx=g})
 t.name='Salix · hanging shoots'
 t.wrapS=t.wrapT=k.T.ClampToEdgeWrapping;t.anisotropy=k.eco?1:2
 k.phases(...[0,1,2,3].map(j=>function willowSprays(){
   ctx.save();ctx.translate(128*j,0);ctx.beginPath();ctx.rect(5,2,118,507);ctx.clip()
   const n=[8,10,7,5][j]
   for(let i=0;i<n;i++){
     const h=482-(i===0?0:r()*(j===3?258:147))
     const off=38+58*r(),end=13+(i+.269)*98/n
     const dx=(r()-.5)*21,phase=TAU*r(),tone=.801+.272*r()+.088*i/n
     const x=t=>mix(off,end,1-(1-t)**3.18)+dx*sin(t*PI)+4.9*sin(phase+6*t)+1.732*sin(10.76*t+phase)
     ctx.beginPath()
     for(let m=0;m<=24;m++){
       const v=m/24,a=x(v)
       if(m)ctx.lineTo(a,v*h);else ctx.moveTo(a,0)
     }
     ctx.lineWidth=.77+.68*r()
     ctx.strokeStyle=i<n*.47?'#5a5623':'#898040';ctx.stroke()
     let side=r()<.5?-1:1
     for(let y=1+r()*9;y<h-4;y+=4.1+4.252*r()){
       if(r()<(j===3?.238:.076))continue
       const t=y/h,X=x(t),w=(1.737+2.867*r())*(.789+.211*sin(PI*t))
       const a=side*(.19+.742*r())*(.514+.67*(1-t))
       const d=10+r()*17-.81*t,ex=sin(a)*d,ey=cos(a)*d
       const b=(4.6*r()-2.3)*side
       const l=tone*(.66+.431*r()+.099*t),yellow=r()*14-8
       ctx.fillStyle='rgb('+floor((125+yellow)*l)+','+floor(164*l)+','+floor((58+yellow)*l)+')'
       ctx.beginPath();ctx.moveTo(X,y)
       ctx.bezierCurveTo(X+ex*.41+b+w,y+.283*ey-w*sin(a),X+ex*.8+b*.81+.47*w,y+.69*ey,X+ex,y+ey)
       ctx.bezierCurveTo(X+.68*ex+b*.48-.72*w,y+.572*ey,X+ex*.339+b-w*.73,y+.245*ey+.514*w*sin(a),X,y)
       ctx.fill();side*=-1
     }
   }
   ctx.restore()
   if(j===3)ready(t)
 }))
}
function willowMaterials(k,map){
 if(k.shared.northSalix)return k.shared.northSalix
 const {T}=k,scan=k.world?.motion?.t?.bark
 const timber=new T.MeshStandardMaterial({vertexColors:true,roughness:.917,color:0x766651})
 timber.name='The Pool · willow bark'
 if(scan?.shader){
   timber.customProgramCacheKey=()=> 'salix-bark-v1'+!!k.eco
   timber.onBeforeCompile=s=>{
     s.uniforms.barkScan={value:scan.map};s.uniforms.hasScan=scan.ready
     s.vertexShader='varying vec2 barkST;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       barkST=uv;
     `)
     s.fragmentShader='varying vec2 barkST;uniform bool hasScan;uniform sampler2D barkScan;\n'+
       s.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        vec2 dx=dFdx(barkST),dy=dFdy(barkST);
        vec3 dp=-dFdx(vViewPosition),dq=-dFdy(vViewPosition);
        if(hasScan&&vViewPosition.z<32.){
          float plane=0.;
          ${scan.shader}
        }
      `)
   }
 }
 const leaves=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,
   alphaTest:.268,alphaToCoverage:!k.eco})
 leaves.name='The Pool · willow sprays'
 leaves.customProgramCacheKey=()=> 'salix-spring-v1'
 leaves.onBeforeCompile=s=>{
   s.uniforms.pondTime=k.time||{value:0}
   s.vertexShader='uniform float pondTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     // Upper ends remain attached. Waves propagate down the supple tips.
     float freeEnd=(1.-uv.y)*(1.-uv.y);
     float phase=.528*position.x+.733*position.z-.557*position.y;
     float gust=.583*sin(pondTime*1.371+phase)+.417*sin(pondTime*2.417-.501*phase);
     transformed.xz+=freeEnd*vec2(.137*gust,.046*gust+.031*sin(pondTime*2.+phase));
   `)
   const backlit=T.ShaderChunk.lights_lambert_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;',`
     float face=dot(geometryNormal,directLight.direction);
     float back=saturate(-dot(geometryViewDir,directLight.direction));
     float wrap=.181+.654*saturate(.19+.782*face);
     vec3 irradiance=directLight.color*(vec3(wrap)+
        vec3(1.,1.04,.51)*(.147*saturate(-face)+.376*back*back));
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',backlit)
     .replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
     `).replace('#include <alphatest_fragment>',`
       diffuseColor.rgb*=1./max(.467,diffuseColor.a);
       diffuseColor.a=min(1.,diffuseColor.a*(1.+.31*smoothstep(9.,76.,length(vViewPosition))));
       #include <alphatest_fragment>
     `)
 }
 // The reflection probe omits hidden and transparent objects. Mark the
 // two retained batches explicitly, preserving gaps between the branches.
 leaves.userData.poolMirror=new T.MeshBasicMaterial({map,side:T.DoubleSide,
   vertexColors:true,alphaTest:.219,color:0xb5ca9b,toneMapped:false})
 timber.userData.poolMirror=new T.MeshBasicMaterial({vertexColors:true,color:0x544337,toneMapped:false})
 return k.shared.northSalix={timber,leaves}
}
function willowMesh(k,m){
 const {T}=k,p=[],c=[],uv=[],ix=[],n=[]
 function flush(){
   if(!p.length)return
   const g=new T.BufferGeometry()
   for(const [name,a,d] of [['position',p,3],['color',c,3],['normal',n,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,d))
   g.setIndex(ix)
   k.add(g,m);g.dispose()
 }
 return {p,c,uv,ix,n,flush}
}
// Each bough is a sequence of x,y,z,radius in metres. Keep both the
// drape origins and the silhouettes at every level of detail.
function salixPlan(){
 const r=(()=>{let s=8715;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})()
 const branches=[],tips=[]
 const trunk=[[.044,-.277,.072,.473],[0,.058,0,.412],[-.105,.462,-.04,.356],
    [-.284,1.101,-.026,.293],[-.628,2.132,-.152,.278],[-1.057,2.887,-.248,.249],
    [-1.813,3.742,-.393,.232],[-2.492,4.918,-.234,.211],[-2.621,5.827,-.171,.165],
    [-3.226,6.843,-.172,.149],[-3.389,7.843,-.38,.111],[-4.153,8.934,-.504,.092],
    [-4.072,9.833,-.708,.052],[-4.352,10.552,-.843,.039],[-4.342,11.648,-.645,.023]]
 branches.push([trunk,0,7])
 // A fluted base and low spreading buttresses ground the old trunk.
 for(let i=0;i<8;i++){
   const a=i*2.448,s=sin(a),c=cos(a),reach=.954+.762*r()
   const x=(d,v=0)=>d*c+v*s,z=(d,v=0)=>d*s-v*c
   branches.push([[[-.118+x(.21),.832,z(.192),.088],
     [-.102+x(.319),.408,z(.317),.136],[x(.345),.164,z(.34),.177],
     [x(.57),.047,z(.57,.058),.154],[x(.847,.113),.073,z(.85,.113),.092],
     [x(reach),-.104,z(reach),.036]],3,8])
 }
 // At the waterside a long fork turns nearly horizontal. Keep that
 // opening between the bole and the drooping crown visible from below.
 const fork=[
   [6,[-2.921,4.238,-.464,.159],[-4.762,5.046,.02,.122],[-6.552,5.342,.117,.081],[-7.841,6.694,-.476,.034]],
   [5,[-1.114,3.881,-1.294,.155],[-1.21,4.871,-2.872,.122],[-1.98,6.663,-3.811,.081],[-2.692,7.512,-5.474,.04]],
   [5,[-1.359,3.326,.817,.161],[-1.198,4.231,2.197,.142],[-1.644,5.747,3.578,.077],[-2.341,6.626,4.727,.031]],
   [7,[-3.62,5.242,1.201,.122],[-5.777,6.516,1.587,.097],[-6.544,7.27,2.917,.061],[-7.704,8.029,3.447,.029]],
   [8,[-4.116,6.01,-1.409,.113],[-5.127,7.621,-2.339,.092],[-6.483,8.049,-3.451,.065],[-7.115,8.464,-4.36,.039]],
   [6,[-2.573,4.647,1.281,.133],[-3.018,6.337,2.963,.098],[-3.919,7.498,4.175,.045],[-4.38,8.667,5.258,.021]],
   [10,[-4.535,8.505,-1.066,.073],[-5.252,9.483,-1.958,.068],[-5.639,10.324,-2.342,.042],[-5.994,10.745,-3.482,.023]],
   [8,[-1.753,6.971,-.863,.121],[-1.239,8.087,-1.882,.083],[-1.478,9.581,-2.507,.052],[-1.157,10.41,-3.414,.019]],
   [9,[-4.511,7.771,-.109,.093],[-5.967,8.946,.833,.082],[-6.401,9.245,1.497,.055],[-6.978,10.412,1.284,.021]],
   [11,[-4.349,9.323,.485,.061],[-4.222,10.818,1.536,.046],[-4.864,11.519,2.812,.023]],
   [7,[-2.532,6.106,1.144,.113],[-2.061,7.293,2.017,.084],[-2.377,8.112,2.391,.053],[-1.948,9.668,2.737,.031]],
   [8,[-2.071,6.379,.32,.071],[-.888,7.256,.756,.045],[.048,7.584,.657,.02]],
   [12,[-3.467,10.641,-.995,.049],[-2.969,11.753,-.109,.022]]
 ]
 for(let i=-1;i<fork.length;i++){
   const src=i<0?trunk:[trunk[fork[i][0]],...fork[i].slice(1)]
   if(i>=0){
     const a=src[0];src[0]=[a[0],a[1],a[2],src[1][3]*1.28]
     branches.push([src,1,i])
   }
   const tip=src.at(-1),a=atan2(tip[0]+4.5,tip[2]),len=i<6?5:4
   for(let j=0;j<len;j++){
     const t=a+(j%2?1:-1)*(.088+j*.41)+.309*r()
     const p=src.at(j===2||j===3?-2:-1)
     const bx=p[0],by=p[1],bz=p[2],d=.69+r()*(j>1?1.61:1.124)
     const x=bx+sin(t)*d,y=by+.149+.843*r(),z=bz+cos(t)*d
     const mid=[mix(bx,x,.382)+.25*r()-.125,mix(by,y,.689)+.373*r(),mix(bz,z,.349)+.26*r()-.13,.018]
     branches.push([[[bx,by,bz,.028],mid,[x,y,z,.006]],2,i*5+j])
     const reach=clamp((hypot(x+4.28,z*.853)-1.49)*.318)
     const depth=i===0?y-.56-r()*1.776:i>=0&&i<=5?y-1.21-r()*2.9:1.59+1.822*reach+1.672*r()
     tips.push({x,y,z,t,depth:max(1.713,depth),reach,j,i})
   }
 }
 return {branches,tips}
}
const boughs=salixPlan()
function salixWood(k,lod){
 const {T}=k,{p,c,uv,ix,n,flush}=willowMesh(k,k.shared.northSalix.timber)
 const V=T.Vector3,a=new V(),b=new V(),axis=new V(),e=new V(),g=new V()
 const r=k.rng(773137),fine=!lod&&!k.eco
 for(const [path,order,seed] of boughs.branches){
   if(order>=2&&(lod===2||lod===1&&seed%2))continue
   const N=order===0?fine?18:lod===2?5:11:order===1?fine?9:lod===2?3:6:order===2?3:fine?7:4
   const period=order===0?2:1,phase=seed*.975+.532
   let y=r()*.22
   a.set(0,0,1)
   for(let i=0;i<path.length;i++){
     const [x,h,z,w]=path[i]
     const prev=path[max(0,i-1)],next=path[min(path.length-1,i+1)]
     axis.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
     if(i===0&&abs(axis.dot(a))>.96)a.set(1,0,0)
     // Parallel transport avoids a sudden twist when a limb turns
     // through horizontal or its tangent points back towards the trunk.
     a.addScaledVector(axis,-a.dot(axis)).normalize()
     b.crossVectors(axis,a)
     y+=hypot(x-prev[0],h-prev[1],z-prev[2])*.542
     const base=p.length/3
     for(let j=0;j<=N;j++){
       const angle=TAU*j/N,s=sin(angle),q=cos(angle)
       const rib=sin(angle*5.0+phase+.317*h)+.57*sin(angle*7.-phase)
       const lobe=(.064+.132*(1-step(0,.912,h)))*rib
       e.copy(a).multiplyScalar(q).addScaledVector(b,s)
       g.copy(e).multiplyScalar(w*(1+lobe));p.push(x+g.x,h+g.y,z+g.z)
       const shade=(.246+.664*step(-.09,.762,h))*(.88+.289*e.y+.13*rib)*(.794+.221*r())
       const green=(.5+.5*sin(angle*3.1))*(1-step(.13,1.36,h))
       c.push(shade*(.993-.28*green),shade*(.945+.26*green),shade*(.794-.29*green))
       n.push(e.x,e.y,e.z);uv.push(j*period/N+.131*sin(h*.42+j*TAU/N),y)
       if(i&&j){
         const o=base+j,d=o-N-1
         ix.push(d-1,d,o,o,o-1,d-1)
       }
     }
   }
 }
 flush()
}
function salixSprays(k,lod,low){
 const {p,c,uv,ix,n,flush}=willowMesh(k,k.shared.northSalix.leaves)
 const fine=!k.eco&&!lod,N=lod===2?3:lod?4:fine?7:5
 for(const {x,y,z,t,depth,reach,j,i} of boughs.tips){
   if((i>=0&&i<=5)!==low)continue
   if(lod===2&&j===3)continue
   const r=k.rng(364357+12327*i+982*j)
   const count=lod===2?2:lod?3:fine?6:4
   for(let f=0;f<count;f++){
     const angle=t+2.284*f+.91*r(),a=sin(angle),b=cos(angle),tip=r()>.5?.994:1.044
     let len=depth*(f===0?1:f===1?.773:.148+.736*r())
     const run=.47+.921*r(),rise=(f===0?.314:.186)+.731*r(),weight=run*.18
     const twist=(.41+.84*r())*(j%2?1:-1),az=angle+.364+.51*r()
     const phase=r()*TAU,swatch=f===5?3:floor(r()*3)
     // The longest pendula trail just above water. Retain head room
     // along the dry bank and a few open vistas beneath the boughs.
     if(low&&x< -3.1&&f<2){
       const gap=.42+.19*(j%3)+.932*sin(phase)**2+1.171*f
       len=max(len,y+rise-gap)
     }
     const lowLimit=x> -1.88&&z>-4.4?2.22:.264
     len=min(len,rise+(y-lowLimit)/max(1,tip))
     const wide=(.971+r()*.693)*max(.626,min(1.085,.5*len))*(lod===2?1.98:lod?1.42:1.)
     const warm=.84+.472*r(),sun=(.744+.464*r())*(.796+.312*reach)
     let offset=p.length/3
     for(let q=0;q<=N;q++){
       // An arch and a pendent tip. Additional curvature in plan splits
       // the curtain into distinct strands when viewed nearly edge on.
       const d=q/N,tau=(1-(1-d)**3.73),y0=rise*tau-len*d**1.59
       const swing=.127*sin(d*6.02+phase)*d
       const X=x+a*(run*tau+weight*d)+b*swing,Z=z+b*run*tau-a*swing
       const w=.5*wide*(.302+.698*step(0,.179,d))*(1.-.281*d*d)
       const roll=az+twist*d,dirX=cos(roll),dirZ=sin(roll)
       for(const side of signs){
         const u=X+side*dirX*w,h=y+y0*(side>0?tip:1),v=Z+side*dirZ*w
         const deep=step(.912,5.61,hypot(u+4.49,.773*v))
         const bright=sun*(.59+.353*deep+.197*step(1.45,12.6,h))*(.759+.25*d+.033*side)
         p.push(u,h,v);uv.push((swatch+.5+side*.48)/4,.991-.982*d)
         c.push(1.236*bright*warm,bright*1.081,.739*bright)
         let nx=.203*(u+4.514)+.359*cos(phase+side+d*1.108)
         let nz=.142*v+.236*sin(phase+side+d*3.)
         let ny=.63+step(4,12.17,h)*.681-.32*d,k=1/hypot(nx,ny,nz)
         n.push(k*nx,k*ny,k*nz)
       }
       if(q)ix.push(offset-2,offset-1,offset,offset,offset-1,offset+1)
       offset+=2
     }
   }
 }
 flush()
}
// Short runs of surveyed shoreline. Preserve the open turf between
// them and the view across the Pool from beside the willow.
const shoreRuns=[
 [[22.34,-5.48],[21.12,-2.01],[19.97,.44],[18.78,2.26]],
 [[14.64,1.64],[9.75,-3.71],[7.39,-5.95],[6.45,-6.27],[-.37,-4.43],[-1.48,-3.53],[-1.56,-2.58],[-.29,2.74],[-.24,5.33],[-1.6,10.07]],
 [[-86.78,1.35],[-84.41,-.48],[-82.6,-1.49],[-80.38,-2.29],[-65.89,1.5]],
 [[-54.54,5.52],[-52.64,4.75],[-49.05,.3],[-44.3,-4.31],[-42.1,-7.39]],
 [[-23.04,-35.21],[-19.41,-36.04],[-16.96,-35.91],[-10.79,-38.44]],
 [[20.1,-55.7],[23.39,-57.84],[26.33,-59.41],[28.86,-60.23]],
 [[65.08,-53.45],[65.62,-51.91],[65.69,-51.13],[65.58,-49.37],[64.91,-47.59],[61.1,-42.45]]
]
function shore(k,lod,run){
 if(lod===2)return
 const r=k.rng(85133+run),trace=shoreRuns[run],atlas=sprays(k),near=!lod,fine=near&&!k.eco
 const art=mason(k,willow,lod),q=willow
 const soil=(x,z)=>k.height(...q.world(x,z))-k.height(q.X,q.Z)
 let pos=0
 margins(k,q,lod,atlas,0,(brush,tuft)=>{
   for(let j=1;j<trace.length;j++){
     const [x,z]=trace[j-1],[u,v]=trace[j],d=hypot(x-u,z-v),n=ceil(d/(run===1?.845:1.203))
     const nx=(v-z)/d,nz=(x-u)/d
     for(let i=0;i<n;i++){
       const t=(i+.271+.447*r())/n
       const X=mix(x,u,t),Z=mix(z,v,t),nearRoot=run===1&&hypot(X,Z)<2.651
       const h=soil(X,Z),gap=abs(sin(.328*pos+.551*run)),broad=gap>.642||run===1
       const size=.32+r()*.529,back=r()*.688
       if(broad||r()<.39)art.rock(X-.061*nx,h-.065,Z-.061*nz,size,size*(.337+.428*r()),size*(.621+.613*r()),.038,.366,.25)
       if(fine&&r()>.341)art.rock(X-.293*nx,h-.126,Z-.283*nz,size*.57,size*.424,size*.51,.038)
       if(!nearRoot&&!(run===0&&Z> -2)){
         const height=.491+.672*gap+.467*r()
         if(broad&&back>.27){
           const a=X+nx*(.571+back),b=Z+nz*(.571+back)
           const scale=run===1||run===0?.562:.877
           brush(a,soil(a,b)-.058,b,scale*(1.019+.895*r()),scale*height,r()*TAU,.762+.38*r())
           if(near&&run!==6&&r()>.476){
             const c=X+nx*2.33,d=Z+nz*2.33
             brush(c,soil(c,d)-.083,d,(2.141+1.33*r())*scale,1.622*height*scale,r()*TAU,.66+.272*r())
           }
         }
         if(near)for(let m=0;m<(fine?7:3);m++){
           const a=.266+.424*r(),b=(r()-.5)*.724
           const tx=X+nx*a+nz*b,tz=Z+nz*a-nx*b
           const height=.167+.327*r()+.185*gap,w=.183+.361*r()
           tuft(tx,soil(tx,tz)+.386*height,tz,w,height,TAU*r(),-.14-r()*.64,m===0&&i%5===2?2:m%3?1:3,.873+.328*r(),.51*sin(m))
         }
       }
       pos+=d/n
     }
   }
 })
 art.flush()
}
function shoreSeats(k,lod){
 if(lod===2)return
 const r=k.rng(33661),detail=!lod&&!k.eco
 for(const [x,z,a,base] of seats){
   k.group(x,k.height(x,z)+base,z,a,()=>{
     const w=2.431,paint=base?0x275643:0x315943,foot=0x24322c
     if(base)k.box(0,-.217,.06,w+.011,.433,1.024,0x716d5f)
     if(lod===1){
       k.box(0,.416,0,w,.073,.471,paint)
       k.box(0,.736,-.278,w,.289,.047,paint,0,-.181)
       for(const s of signs)k.box(s*1.107,.171,0,.07,.438,.364,foot)
       return
     }
     for(const s of signs){
       const u=s*1.105
       for(const t of signs){
         k.box(u,.032,.188*t,.103,.069,.173,0x2e3933)
         k.rod(u,.021,.192*t,u,.375,.114*t,.033,foot,6)
       }
       k.box(u,.361,-.004,.072,.074,.479,foot)
       k.rod(u,.219,-.099,u,.419,-.268,.034,foot,6)
       k.rod(u,.423,-.268,u,.914,-.363,.034,foot,6)
       k.rod(u,.409,.147,u,.66,.15,.025,foot,6)
       k.rod(u,.666,.15,u,.666,-.29,.027,foot,7)
       k.rod(u,.65,.161,u,.595,.193,.019,foot,5)
       if(detail)k.rod(u,.242,-.076,u*.71,.353,0,.014,foot,5)
     }
     for(let i=0;i<5;i++){
       const z=(i-2)*.098
       k.box(0,.427,z,w,.05,.089,r()>.72?0x335d48:paint)
       if(detail)for(const s of signs)k.box(1.103*s,.454,z,.014,.005,.017,foot)
     }
     for(let j=0;j<3;j++){
       const h=.617+.118*j,z=-.237-.0215*j
       k.box(0,h,z,w,.104,.048,paint,0,-.181)
       if(detail)for(const s of signs){
         k.box(1.104*s,h,z+.026,.012,.014,.006,0x57806a,0,-.181)
         if(r()>.35)k.box(s*(.14+r()*.88),h+.044,z+.017,.033+r()*.118,.005,.002,0x898564,0,-.181)
       }
     }
     k.box(0,.851,-.253,.204,.076,.006,0xaa9462,0,-.18)
     if(detail)for(const j of [-1,0,1])k.box(0,.85+.013*j,-.249-.00235*j,j?.105:.149,.004,.002,0x574833,0,-.18)
   })
 }
}
function northPool(){
 const {X,Z}=willow,[lon,lat]=inverse(X,Z)
 let active=false
 return {
   label:'The Pool',bins:[],lon,lat,north:theta/radians,absoluteY:true,
   w:202,depth:177,h:21,nearRange:105,midRange:345,phased:true,phaseMid:true,
   seats:seats.map(a=>a.slice(0,4)),
   init(k){active=!!k.height?.woods},
   maskTree(x,z){return abs(x-X)<.16&&abs(z-Z)<.16},
   block(u,v){
     if(!active)return false
     if((u+.168)**2+(v+.051)**2<.54**2)return true
     if(u<17||v> -14)return false
     for(const [x,z,a,b,C,S] of seats){
       const dx=u+X-x,dz=v+Z-z
       if(abs(C*dx-S*dz)<1.331&&abs(S*dx+C*dz+.027)<.431)return true
     }
     return false
   },
   clearPlanting(clear){
     if(!active)return
     for(const [x,z,a] of seats)clear(x,z,1.446,.882,a)
     clear(X,Z,.859,.859,0)
   },
   build(k,b,lod=0){
     if(!k.height?.woods)return
     k.group(X,k.height(X,Z)-.173,Z,0,()=>{
       k.phases(function shoots(){if(!k.shared.northSalix)willowAtlas(k,map=>willowMaterials(k,map))},
         function trunk(){salixWood(k,lod)},
         function pendant(){salixSprays(k,lod,true)},
         function high(){salixSprays(k,lod,false)},
         ...shoreRuns.map((_,i)=>function edge(){shore(k,lod,i)}))
     })
     k.phases(function benches(){shoreSeats(k,lod)})
   }
 }
}
host.Landmarks.northPool=northPool()

// Centimetre edges from the same NYC hydrography as the streamed cells.
// The rendered triangles remain the ones clipped against the openings.
// Keep one shoreline field for all three elevations and share the city's
// existing reflection camera between them and the larger lakes.
const loch={
 box:[-1337,-8916,-1132,-8648],
 data:'rgDREyxjnwOJ/6ABy/8bBQP+SwQd/BQCIf3dAUL+KAG6/msArP+jAML/pADj/6IDVgAOAQEAEwFY/9EApv9oBNP+NwGQ//EAYP87Ab7+ugFV/XoAd//QAFT/YABi/wcAkv+k/+D+9P+S/yAAAf9RADP/dgBg/38Anf9PAN3/3QDd/2UArP9eAfv9tAB6/ioAcv8AALD/AP8n/vL/f/8VAC7/UgDQ/nYABf/YAJ7+DAG4/jsAfP+gAP/6DADw/WoAr/8BAR8AsgB2/1wAZP+1ABn+ZQA6/3oATP92AJf/pwBs/1gAZ/9GAEr/HwA2//D/w/0kAAT+vP97/eT/9/x4/y/9BgA4/ycAef+jAOP+xgBD/58E+fwpAV3/UgAy/1YAdf4fANj++f/S/j4Apf+OAM7/ZgCV/xQAZv/e/zP93P+o/0P/+f7k/7b/+/+M/7f/+v+u/0kA1/+cAAAApgAtAKAB+v8tAdL/OwGr/94AyP9LAF3/jQDQ/mQCc/1dA2L/kACC/aABm/9cAMX/YgDK/+4ABQDeAGQASgHWABoCHQCjALX/hgPx/9gBq/9fAZn/yAA+/8wAgf8/AFL+kgBM/1YAcv94AH//rQDX/+EAuv9+AXUAgv4n/8MC6P+dAAwATwA9AJEAzgBIAQsAOwDo/2AArv6RApL9cwZa/2sBYf8ZAR7/LAH6/MYCSf7HAYT/uADq/1MA/v87AV3/oAHp/74Aj/6ZAaL/jgDK/4gA+f+PABwA7ACjAJ8C/P9BANb/RQB6/3gAI/9OAGT67wAN/jgADf91AO3+ZgAM/wAAbP8gAEH/kADH/pwBef95AJr/HgCU/wMANf+j/87//P+2/rMACf+kAIH/igBo/zIBMf8dAQj+4gFg/SkCnvwFAZ//HQAM/YP/i/5oAM/+pAGu/sIAD/83AfMBrf8IAPgH1WfgAMD+q/4xAIX+ggB/+5gA4wDwAbkClP/EAov+DACXThkM4gCt/4sAjv9cAET/jf/k/oL/cf70/8L+nQCM/c0A//3Z/mf/GP/KA6r/tQM=',
 levels:[10.802,8.225,4.866],
 index(x,z){return x< -1238&&z> -8706?0:z< -8869?2:1},
 shoreCut(x,z){
   return x< -1287||z< -8882||x< -1232&&z< -8691
 },
 nearest(eye,ring){
   if(eye.x< -1450||eye.x> -1020||eye.z< -9030||eye.z> -8534)return Infinity
   let d=Infinity
   for(const [x,z] of ring)d=min(d,(eye.x-x)**2+(eye.z-z)**2)
   return d
 }
}
host.CityNorthWoods={loch,crossings,falls,board,poolBridge,stair,stairLevel,spans,relief,terrain,terrainDelta,wet,path,trace,connector,drive,bed,station,head}
for(const q of spans)host.Landmarks[q.id]=makeSite(q)
})(window)
