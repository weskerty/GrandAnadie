'use strict'
// Shrub beds on West Street. The measured medians define the edges.
// The station line only selects an island and orients its rows.
// See research/westCrossings.md for the planting references.
;(()=>{
const {abs,max,min,hypot,floor,sin,cos,PI}=Math
// North of 30th the avenue bends inland by the ferry entrance. The
// 54th Street island ends just before the steel northern sign truss.
const spine=[[-2335.4,-4656],[-2332.4,-4610],[-2328,-4565],[-2325,-4520],[-2323.9,-4475],[-2321,-4430],
 [-2316.5,-4385],[-2315,-4330],[-2312.75,-4295],[-2309.75,-4250],[-2305.13,-4205],[-2305,-4155],
 [-2301.63,-4115],[-2296.75,-4070],[-2294.6,-4015],[-2292.63,-3980],[-2290.13,-3935],[-2294.5,-3890],
 [-2304.6,-3850],[-2316,-3800],[-2325.13,-3770],[-2334.13,-3735],[-2339.3,-3705],[-2346.13,-3680],
 [-2348,-3645],[-2347.5,-3630],[-2344,-3575],[-2341,-3525],[-2341,-3495],[-2338.75,-3465],
 [-2337.13,-3435],[-2334.1,-3390],[-2330.5,-3360],[-2329.63,-3345],[-2325.25,-3315],[-2329.88,-3305],
 [-2325.5,-3260],[-2320.88,-3215],[-2317.63,-3170],[-2312.25,-3125],[-2309.25,-3080],[-2310.25,-3040],
 [-2307,-2990],[-2298.25,-2855],[-2293.88,-2810],[-2291.1,-2765],[-2289.88,-2720],[-2283.88,-2675],
 [-2278,-2651],[-2240,-2525],[-2220,-2461],[-2188,-2350],[-2161,-2280],[-2143,-2250],[-2114.9,-2220],[-2089,-2200],[-2060,-2180],[-2032,-2160],[-2011,-2140],[-1987.9,-2110],[-1953.4,-2040],[-1879.5,-1880],[-1810.4,-1730],[-1769.3,-1640],[-1736,-1575],[-1718,-1522],[-1601,-1147],[-1585.9,-1120],[-1535.2,-1050],
 [-1499.4,-1000],[-1470.1,-950],[-1304.4,-650],[-1169.2,-400],[-1113.3,-300],
 [-1036,-150],[-980.7,-50],[-924.7,50],[-900.1,100],[-833.8,250],[-765.5,400],
 [-745.4,450],[-657.6,650],[-550.7,900],[-537,930],[-507,1000],[-490,1050],[-463.5,1120],[-425.9,1200],[-412,1237],[-181,1856],[-173.2,1880],[-166.9,1904],[-158.7,1936],[-146.6,1976],[-141.9,1992],[-130.1,2032],[-126.1,2048],[-98,2150],[-92,2170]]
const project=z=>{
 let i=1
 while(i<spine.length-1&&spine[i][1]<z)i++
 const [x,Z]=spine[i-1],[X,W]=spine[i],m=(X-x)/(W-Z)
 return x+m*(z-Z)
}
function corridor(x,z){
 return z>=-4656&&z<=2174.25&&(z<=-1514.82||z>=-1175)&&(z<=1237||z>=1854.4)&&abs(x-project(z))<8.12
}
function tile(c){
 if(c.z>2174.25||c.z+160< -4656)return false
 const a=project(c.z),b=project(c.z+160),m=project(c.z+80)
 return max(a,b,m)>c.x-9.15&&min(a,b,m)<c.x+169.15
}
function paint(c,geometry){
 if(!tile(c))return
 const p=geometry.attributes.position.array,s=geometry.attributes.surface.array
 for(let i=0;i<s.length;i++)if(s[i]===8&&corridor(p[3*i],p[3*i+2]))s[i]=8.12
}
// A narrow granite upstand follows only genuine perimeter edges of
// the planted median. Use a common bisector at corners and shorten
// into the stone at each crossing, keeping every landing open.
function edging(k,c,branch,layer,soil,cuts){
 const {T}=k,[,p,,S]=layer,edges=[],joints=new Map(),P=[],I=[]
 const point=i=>[c.x+.01*p[i*2],c.z+.01*p[i*2+1]]
 const token=([x,z])=>Math.round(x*1000)*1e8+Math.round(z*1000)
 function joint(pt,i,j){
   const key=token(pt)
   let v=joints.get(key)
   if(!v)joints.set(key,v={x:0,z:0,n:0})
   v.x+=i;v.z+=j;v.n++
   return v
 }
 for(let j=0;j<S.length;j+=2){
   let A=point(S[j]),B=point(S[j+1])
   let [x,z]=A,[X,Z]=B,u=(x+X)*.5,v=(z+Z)*.5
   if(!corridor(u,v))continue
   const d=hypot(X-x,Z-z)
   if(d<.034||abs(u-c.x-80)>79.996||abs(v-c.z-80)>79.996)continue
   let i=(z-Z)/d,h=(X-x)/d
   const inward=soil(u+i*.052,v+h*.052)
   if(inward===soil(u-i*.052,v-h*.052))continue
   if(!inward){const t=A;A=B;B=t;i=-i;h=-h}
   edges.push({A,B,d,i,h,left:joint(A,i,h),right:joint(B,i,h)})
 }
 function miter(t,i,h){
   const dot=t.x*i+t.z*h
   return t.n===2&&dot>.54?[t.x/dot,t.z/dot]:[i,h]
 }
 const face=(a,b,c,d)=>I.push(a,b,c,a,c,d)
 for(const {A,B,d,i,h,left,right} of edges){
   const a=miter(left,i,h),b=miter(right,i,h),n=max(1,Math.round(d/1.524))
   function section(t){
     const x=A[0]+t*(B[0]-A[0]),z=A[1]+t*(B[1]-A[1])
     const u=(1-t)*a[0]+t*b[0],v=(1-t)*a[1]+t*b[1]
     let clear=4.5
     for(const q of cuts){
       const [L,W]=q.local(x+.09*u,z+.09*v)
       if(L<q.lo-2||L>q.hi+2)continue
       clear=min(clear,abs(W))
     }
     const H=.185*min(1,max(0,(clear-2.99)*.973))
     return {x,z,u,v,H}
   }
   function ring({x,z,u,v,H}){
     const at=P.length/3
     for(let [d,f] of [[.014,.005],[.014,.92],[.028,1],[.178,1],[.191,.92],[.191,.005]]){
       const X=x+d*u,Z=z+d*v
       P.push(X,k.height(X,Z)+.015+f*H,Z)
     }
     return at
   }
   for(let j=0;j<n;j++){
     const L=section((j+.0024)/n),R=section((j+.9976)/n)
     if(!L.H&&!R.H)continue
     // Trim the entire first visible stone to the clear envelope.
     if(!L.H||!R.H){
       let lo=j/n,hi=(j+1)/n
       for(let step=0;step<8;step++){
         const m=(lo+hi)*.5
         if(!!section(m).H===!!L.H)lo=m;else hi=m
       }
       if(!L.H)Object.assign(L,section(hi))
       else Object.assign(R,section(lo))
       if(hypot(L.x-R.x,L.z-R.z)<.072)continue
     }
     if(!corridor(L.x,L.z)||!corridor(R.x,R.z))continue
     if(!soil(L.x+.014*L.u,L.z+.014*L.v)||!soil(R.x+.014*R.u,R.z+.014*R.v))continue
     if(!soil(L.x+.191*L.u,L.z+.191*L.v)||!soil(R.x+.191*R.u,R.z+.191*R.v))continue
     const l=ring(L),r=ring(R)
     for(let j=0;j<5;j++)face(l+j,l+j+1,r+j+1,r+j)
     face(l,l+5,l+4,l+1);face(l+1,l+4,l+3,l+2)
     face(r,r+1,r+4,r+5);face(r+1,r+2,r+3,r+4)
   }
 }
 if(!I.length)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 g.setIndex(I);g.computeVertexNormals()
 const m=new T.Mesh(g,k.finish('granite'))
 m.name='West Street median granite';m.receiveShadow=true;m.matrixAutoUpdate=false
 branch.add(m)
}
// The survey resolves the northern half crossings. Only the short
// remaining approach to the Battery still needs a provisional reserve.
const pending=[[-153.776,1966.515,2.85]].map(([x,z,r])=>{
 const a=cos(r),b=sin(r)
 return {x,z,lo:-8,hi:8,local:(X,Z)=>[(X-x)*a+(Z-z)*b,(Z-z)*a-(X-x)*b]}
})
function plant(k,c,branch){
 if(!tile(c)||!window.CityBotanical)return
 const layer=c.data?.g?.find(g=>g[0]===8)
 if(!layer||!layer[2]?.length)return
 const area=CityGeometry.surfaceGrid(c.data.g.some(g=>g[0]===9)?c.data.g:[layer])
 const soil=(x,z)=>area(100*(x-c.x),100*(z-c.z))===.017
 const id=floor(c.x/160)*4096+floor(c.z/160)
 const cuts=k.shared?.westCrossings?.get(id)||[]
 const guards=cuts.concat(pending.filter(q=>abs(q.x-c.x-80)<91&&abs(q.z-c.z-80)<91))
 const fixtures=[...c.data.d?.f||[],...c.data.d?.t||[]].filter(([x,z])=>abs(x-project(z))<9.11)
 if(k.finish&&branch.add)edging(k,c,branch,layer,soil,guards)
 const seed=(p,r)=>Math.imul(p+71453,196613)^Math.imul(r+1127,16777619)
 const bed=CityBotanical(k,{world:true,name:'West Street',seed:129719+id,group:branch,fine:false})
 const pale=[0xfdb8b7,0xf79aaa,0xf7c5d7],crimson=[0xd61132,0xe9354b,0xeb2143,0xe04567]
 const flowers=(y,n)=>y>0?pale[n%3]:crimson[n%4]
 const roots=[]
 function fit(x,z,w){
   const radius=.819*w
   // The split refuge at the Battery comes to a sharp point.
   const count=z>1981&&z<1996?32:8
   for(let j=0;j<count;j++){
     const a=j*PI*(2/count),X=x+cos(a)*radius,Z=z+sin(a)*radius
     if(X<c.x||X>c.x+160||Z<c.z||Z>c.z+160||!soil(X,Z))return false
   }
   return true
 }
 const pitch=1.286,spacing=1.258
 for(let p=floor((c.z-4)/pitch);p<(c.z+164)/pitch;p++){
   const t=p*pitch
   if(t< -4660||t>2174||t> -1514&&t< -1180||t>1241&&t<1856)continue
   const x0=project(t),m=project(t+.5)-project(t-.5),a=1/hypot(1,m),b=-m*a
   const garden=sin(t*.038)+.52*cos(.079*t)
   const side=t>1040&&t<1241||t>1855||t< -2658&&t> -3692?5:3
   for(let r=-side;r<=side;r++){
     const rand=k.rng(seed(p,r))
     const u=(r+.194*(rand()-.5))*spacing,v=(.51*(r&1)+.241*(rand()-.5))*pitch
     const x=x0+a*u-b*v,z=t+b*u+a*v
     if(x<c.x||x>=c.x+160||z<c.z||z>=c.z+160||!corridor(x,z)||!soil(x,z))continue
     // Thin the outer row in place. The measured boundary and the
     // clipped passage supersede the reference line at turns and tapers.
     let width=1.823+.204*(rand()-.5),gap=9
     for(const q of guards){
       const [u,v]=q.local(x,z)
       if(u>q.lo-2&&u<q.hi+2)gap=min(gap,abs(v)-2.214)
     }
     width=min(width,(gap-.63)/.84)
     // Keep the W46 overpass pier dry and visible. The two W54 sign
     // supports stand north of the last planted island.
     if(z> -4001&&z< -3993)
       width=min(width,(hypot(x+2293.894,z+3997.13)-1.17)/.84)
     if(width<.55)continue
     for(const [X,Z,kind] of fixtures){
       if(abs(X-x)>1.64||abs(Z-z)>1.64)continue
       width=min(width,(hypot(X-x,Z-z)-(typeof kind==='number'?.14:.28))*2.49)
     }
     if(width<.55)continue
     // A root belongs to one streamed tile. A missing neighbour must
     // never introduce a different row of plants on a later walk.

     if(!fit(x,z,width)){
       width=min(1.22,width*.77)
       if(!fit(x,z,width))width=min(.832,width*.67)
       if(width<.53||!fit(x,z,width))continue
     }
     const fringe=width<1||abs(r)>=2&&sin(t*.137+1.19*r)>.22
     const rose=!fringe&&garden>-.99&&rand()<.72+.17*sin(.062*t+r)
     const height=(fringe?.548:1.29)*(.76+.26*rand())*(.86+.193*sin(.65*r+.31*t))
     const shade=sin(.034*t+1.33)+.39*cos(.097*t)+.178*rand()
     const n=floor(rand()*12)
     const kind=rose?'rose':fringe?'grass':'laurel'
     const color=rose?flowers(shade,n):fringe?[0xd9cb95,0xd5be7b,0xb79576][n%3]:0xe3d8bb
     if(cuts.length)roots.push([x,z])
     bed.add(kind,x,k.height(x,z)+.019,z,width,min(height,.94*width),color,
       {yaw:rand()*2*PI,phase:rand()*3.6,aspect:.89+.11*rand(),foliage:!fringe&&!rose&&rand()<.117?'gold':null})
   }
 }
 // A lower right-of-way planting wraps each refuge. Stop at the
 // first clear row instead of scattering into the pedestrian route.
 for(const q of cuts){
   const gardenSeed=Math.round(q.x*31+q.z*131)
   for(const side of [-1,1]){
     const count=floor((q.hi-q.lo-1.51)/.927)+1
     const rand=k.rng(gardenSeed+side*59)
     for(let j=0;j<count;j++){
       const u=(q.lo+q.hi)*.5+(j-(count-1)*.5)*.921+(rand()-.5)*.141
       const v=side*(3.672+.177*rand())
       const [x,z]=q.point(u,v)
       if(x<c.x||x>=c.x+160||z<c.z||z>=c.z+160||!corridor(x,z)||!soil(x,z))continue
       if(fixtures.some(([X,Z])=>hypot(x-X,z-Z)<.658)||roots.some(([X,Z])=>hypot(x-X,z-Z)<.607))continue
       const width=.823+.112*rand()
       if(!fit(x,z,width))continue
       const sedge=rand()<.28
       bed.add(sedge?'grass':'laurel',x,k.height(x,z)+.018,z,width,.24+rand()*.249,sedge?0xc3ac78:0xd6d7a1,
         {yaw:rand()*PI*2,aspect:.89,phase:rand()*2.83,foliage:!sedge&&rand()<.14?'gold':null})
     }
   }
 }
 bed.flush()
}
plant.paint=paint
window.CityWestMedians=plant
})()
