// The Metropolitan Opera House at Lincoln Center. Measured shell, adapted
// interior and access paths are recorded in research/lincoln.md. The
// aperture line is z zero. The audience looks west along positive z.
;(()=>{
'use strict'
const {PI,abs,max,min,hypot,sqrt,sin,cos,pow,atan2,round,floor,ceil}=Math
const half=PI/2,tau=2*PI,sides=[-1,1],clamp=(t,a=0,b=1)=>max(a,min(b,t))
const mix=(a,b,t)=>a+(b-a)*t
const GRADE=1.57,EYE=1.655,FACADE=55.9,glassZ=7.01,back=31.75
const doors=5.468,wall=23.834,houseW=16.72,houseZ=54.38,stage=houseZ+13.7
const ORCHESTRA=0,PARTERRE=1,GRAND=2
const H=8.026,landing=3.784,sideRise=23,upperRise=25
const runWidth=1.495,upperWidth=2.112
const x0=7.237,xc=3.691,zc=13.327,radius=x0-xc,z0=11.745
const runA=zc-z0,runB=runA+radius*half,runMax=runB+xc-upperWidth
const meetZ=zc+radius,topZ=meetZ+runWidth,upperZ=25.731
const lightCourt=10.441,lightZ=12.231
const upperSlope=(z)=>mix(landing,H,clamp((z-topZ)/(upperZ-topZ)))
const toSite=(x,z)=>[-FACADE-z,x]
const tiers=[
 {name:'Parterre',front:40.12,edge:3.359,bend:.013,rows:3,rise:.19,depth:.901,step:1.283,boxes:9},
 {name:'Grand Tier',front:42.259,edge:6.698,bend:.013,rows:8,rise:.166,depth:.887,step:1.31,boxes:8},
 {name:'Dress Circle',front:44.473,edge:10.53,bend:.013,rows:9,rise:.184,depth:.821,step:1.268,boxes:8},
 {name:'Balcony',front:46.27,edge:14.306,bend:.013,rows:10,rise:.234,depth:.816,step:1.206,boxes:7},
 {name:'Family Circle',front:47.744,edge:18.214,bend:.013,rows:15,rise:.306,depth:.788,step:1.187,boxes:6}
]
const bend=x=>.0116*x*x
const pit=x=>62.621+.00957*x*x
const parquet=(x,z)=>-1.374*clamp((z-bend(x)-34.41)/26.17)
const upperRake=(q,x,z)=>q.edge+q.rise*clamp((q.front+q.bend*x*x-z-.302)/q.depth,0,q.rows)
const grand=(x,z)=>min(H,upperRake(tiers[1],x,z))
const lobbyLevels=[0,...tiers.map(q=>q.edge+q.rows*q.rise)]
const gallery=[null,
 {reach:14.393,ledge:24.901,start:19.018,r:2.72},
 null,
 {reach:11.806,ledge:24.277,start:16.112,r:3.1},
 {reach:12.018,ledge:24.731,start:16.112,r:3.1},
 {reach:12.23,ledge:25.185,start:16.112,r:3.1}
]
const names=['Orchestra',...tiers.map(q=>q.name)],signIds=[4,8,5,9,10,11]
const liftX=21.835,liftZ=24.711
const [callX,callZ]=toSite(liftX,liftZ)
const lifts=lobbyLevels.flatMap((h,i)=>lobbyLevels.map((level,j)=>i===j?null:{
 building:'Metropolitan Opera House',bank:'Opera House',cabin:'opera',
 x:callX,z:callZ,y:h+GRADE,r:1.406,
 fromFloor:i+1,toFloor:j+1,name:names[j],duration:2.407+.391*abs(i-j),
 to:{x:callX,z:callZ,y:level+GRADE,yaw:-.199,pitch:.067,fov:68}
}).filter(Boolean))
function houseLevel(x,z,feet,inside){
 let index=0,h=inside?parquet(x,z):0
 if(feet>1.51)for(let i=0;i<tiers.length;i++){
  const floor=inside?upperRake(tiers[i],x,z):lobbyLevels[i+1]
  if(abs(feet-floor)<abs(feet-h)){index=i+1;h=floor}
 }
 return [index,h]
}
const rails=[[-4.663,19.248],[4.663,19.248],[-11.908,20.374],[11.908,20.374]]
const counters=[[19.173,14.028,7.49,1.119],[-19.375,14.291,7.62,1.47],
 [-19.062,29.762,6.813,1.565],[19.062,29.762,6.813,1.565]]
const islands=[[17.789,22.548,3.065,1.57],[-17.789,22.548,3.065,1.57]]
const drapes=[[16.115,20.88],[-16.115,20.88]]
const seated=[[16.484,10.179],[20.441,10.179],[-16.484,10.179],[-20.441,10.179]]
// Distances on the three tangent pieces of each flight are measured at
// the center of the carpet. The curved treads, walking height and rail
// tubes all reuse these coordinates, including the two tangent joins.
function stair(t,d=0,s=1){
 const l=t*runMax
 if(l<runA)return [s*(x0+d),z0+l]
 if(l>runB)return [s*(xc-l+runB),meetZ+d]
 const a=(l-runA)/radius
 return [s*(xc+(radius+d)*cos(a)),zc+(radius+d)*sin(a)]
}
function sideStair(x,z){
 const u=abs(x)-xc,v=z-zc
 if(abs(x)<upperWidth||z<z0)return
 if(v<0)return [(z-z0)/runMax,u-radius]
 if(u<0)return [(runB-u)/runMax,v-radius]
 if(u>radius+runWidth+.292||v>radius+runWidth+.292)return
 return [(runA+radius*atan2(v,u))/runMax,hypot(u,v)-radius]
}
const furniture=(x,z,list,pad=.232)=>list.some(([u,v,w,d])=>abs(x-u)<w/2+pad&&abs(z-v)<d/2+pad)
function locate(x,z,y,wallTest){
 const u=abs(x),feet=(Number.isFinite(y)?y:EYE)-EYE
 if(z<6.29||z>136.97||u>25.87)return
 const result=(h,inside)=>wallTest?!inside:h
 if(z<7.315)return result(0,z<6.57||u<1.388)
 if(u>wall-.321||z>68.364)return wallTest?true:undefined
 const upper=feet>5.934
 // Each pair of doors faces the same two longitudinal aisles. At a
 // steep rake, resolve the floor at this seat bank before picking a
 // level. A single height threshold would jump to the balcony below.
 if(z>=back-.419){
  const [level,h]=houseLevel(x,z,feet,true)
  if(z<back+.646)return result(h,abs(u-doors)<1.032)
  if(u>houseW-.891)return wallTest?true:undefined
  if(level){
    const q=tiers[level-1],p=z-q.bend*x*x
    const rear=q.front-1.507-(q.rows-1)*q.depth-.557
    return result(h,u<12.53&&p<q.front-.241&&
      (p<rear||p>q.front-.906||abs(u-doors)<.529))
  }
  const v=z-bend(x)
  const free=v<34.305||v>60.194||abs(u-doors)<.552||u>13.484
  return result(h,z<pit(x)-.314&&u<15.093&&free)
 }
 if(u<upperWidth+.253&&z>=topZ&&z<=upperZ){
  const h=upperSlope(z)
  if(abs(feet-h)<.871)return result(h,u<upperWidth-.243)
 }
 if(u<upperWidth&&z>=meetZ-runWidth-.222&&z<=topZ&&abs(feet-landing)<1.03){
  return result(landing,z>=meetZ-runWidth+.281)
 }
 if(z>=z0&&z<topZ+.327&&u<9.061){
  const t=sideStair(x,z)
  if(t&&abs(t[1])<runWidth+.251){
    const h=landing*t[0]
    if(abs(h-feet)<.829)return result(h,abs(t[1])<runWidth-.226)
    if(!upper&&h<2.523)return result(0,false)
  }
 }
 const [level,loft]=houseLevel(x,z,feet,false)
 if(abs(loft-feet)>1.184&&feet>.94)return wallTest?true:undefined
 if(x>23.229&&abs(z-liftZ)<2.383)return result(loft,false)
 if(rails.some(([a,b])=>hypot(x-a,z-b)<.794))return result(loft,false)
 if(level&&level!==GRAND){
  const {reach,ledge,start,r}=gallery[level]
  const dx=max(0,u-reach+r),dz=max(0,z-ledge+r)
  return result(loft,z>start+.289&&hypot(dx,dz)>r+.296)
 }
 if(level===GRAND){
  if(z<glassZ+.564)return result(H,false)
  const dx=u-7.031,dz=abs(z-18.981)-3.34
  if(hypot(max(0,dx),max(0,dz))<3.706){
   return result(H,u<upperWidth-.246&&z>=upperZ-.034)
  }
  if(seated.some(([a,b])=>hypot(x-a,z-b)<1.481))return result(H,false)
  if(z>15.117&&z<16.368&&u>14.182)return result(H,false)
  return result(H,!furniture(x,z,islands))
 }
 const scroll=x0-runWidth-.933
 if(z<=z0&&abs(hypot(u-scroll,z-z0)-.933)<.329||z0<z&&z<14.611&&abs(u-scroll+.933)<.341)return result(0,false)
 if(z>14.831&&z<15.821&&u>14.019)return result(0,false)
 if(z<8.814&&u>1.332&&u<2.392)return result(0,false)
 if(drapes.some(([a,b])=>hypot(x-a,z-b)<.798))return result(0,false)
 return result(0,!furniture(x,z,counters))
}
// The stair route uses its own elevation hint. A fixed floor hint cannot
// disambiguate the ramp above the path from the entrance to the stalls.
const TOUR=-37.784
const routes=[]
function path(points,spacing,pace,lane,hint=GRADE+EYE){
 routes.push([points.map(q=>toSite(...q)),spacing,'walk',pace,lane,hint])
}
for(const s of sides){
 path([[s*.311,9.849],[s*6.763,9.957],[s*x0,z0],
   ...Array.from({length:14},(_,i)=>stair((i+1)/14,0,s)),
   [s*.662,meetZ],[s*.531,topZ],[s*.531,26.314],[s*2.117,27.889]],8.83,.768,.132,TOUR)
 path([[s*4.663,9.11],[s*10.071,9.53],[s*13.178,11.363],
   [s*13.178,18.178],[s*13.274,23.198],[s*12.47,26.83],[s*6.869,26.93]],
   7.41,1.054,.261)
 path([[s*12.87,9.531],[s*13.251,14.492],[s*13.178,27.96],
   [s*7.996,28.698],[s*doors,29.642],[s*doors,34.419],[s*doors,41.252]],11.666,.918,.149,GRADE+EYE+H)
 path([[s*doors,27.752],[s*doors,34.044],[s*doors,60.351]],
   16.042,.863,.122)
}
path([[-12.722,10.419],[-5.211,10.232],[5.217,10.381],[12.671,10.209]],6.727,.993,.221,GRADE+EYE+H)
path([[-.491,9.453],[-.44,19.324],[.311,24.388],[2.611,25.33],[10.291,25.33]],8.89,.971,.282)
for(let level of [1,3,4,5]){
 const h=lobbyLevels[level]+GRADE+EYE
 const s=level%2===1?1:-1
 path([[s*20.79,23.576],[s*18.617,27.951],[s*9.482,28.068],
   [s*doors,29.193],[s*doors,34.04],[s*doors,tiers[level-1].front-.438]],
   12.621,.903,.122,h)
 path([[-18.478,23.894],[-17.271,27.107],[-12.702,27.107],[-2.179,27.107],[.315,27.584],[5.14,27.592]],
   13.151,.946,.183,h)
}
const walk=(X,Z,eye)=>{
 if(eye===TOUR){
  const z=-X-FACADE
  if(z<z0)return GRADE
  if(z>=topZ)return GRADE+upperSlope(z)
  const q=sideStair(Z,z)
  return GRADE+landing*(q?clamp(q[0]):1)
 }
 const h=locate(Z,-X-FACADE,eye-GRADE,false)
 if(h!=null)return GRADE+h
}
const block=(X,Z,eye)=>!!locate(Z,-X-FACADE,eye-GRADE,true)

const WHITE=0xf5ecde,SHADOW=0xb7a698,BRASS=0xd7a252,RED=0x8a1729,WINE=0x54111d,ONYX=0x281923,WOOD=0x783619,GLINT=0xffedae
const STONE=1,WOOL=2,ROSE=3,BRONZE=4,GLOW=5,PRISM=6,GOLD=7,VELVET=8,DAMASK=9,REED=10,GILT=11,PEARL=12
const add=(p,v,t=1)=>[p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t]
const sub=(p,v)=>[p[0]-v[0],p[1]-v[1],p[2]-v[2]]
const unit=v=>{
 const l=hypot(...v)||1
 return [v[0]/l,v[1]/l,v[2]/l]
}
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const normal=(p,q,r)=>unit(cross(sub(q,p),sub(r,p)))
// Merge by room and finish. The UV pair on opaque batches holds finish
// code and local occlusion, leaving world-space grain continuous on curves.
const tubeAngles=new Map()
// k.add copies each submitted page into the current landmark immediately.
// Reuse one scratch page for the theatre instead of growing thousands of
// JS arrays. The standalone chair generator keeps its own geometry.
const operaPages=new WeakMap()
function batch(k,m){
 const T=k.T,colors=new Map()
 let page=m?operaPages.get(k):null
 if(!page){
   const reserve=m?8192:128
   page={P:new Float32Array(3*reserve),N:new Float32Array(3*reserve),C:new Float32Array(3*reserve),
     U:new Float32Array(2*reserve),I:new Uint16Array(5*reserve)}
   if(m)operaPages.set(k,page)
 }
 let {P,N,C,U,I}=page,nv=0,ni=0
 function grow(a,Type=a.constructor){
   const b=new Type(a.length*2);b.set(a);return b
 }
 function point(p,n,c,finish=0,occlusion=1){
  const j=nv++,i=j*3
  if(i>=P.length){
     P=page.P=grow(P);N=page.N=grow(N);C=page.C=grow(C);U=page.U=grow(U)
     if(P.length>=65535*3&&I.BYTES_PER_ELEMENT===2)I=page.I=grow(I,Uint32Array)
  }
  let t=colors.get(c)
  if(t===undefined)colors.set(c,t=new T.Color(c))
  P[i]=p[0];P[i+1]=p[1];P[i+2]=p[2]
  N[i]=n[0];N[i+1]=n[1];N[i+2]=n[2]
  C[i]=t.r;C[i+1]=t.g;C[i+2]=t.b
  U[2*j]=finish;U[2*j+1]=occlusion;return j
 }
 function idx(a,b,c,d){
    if(ni+6>I.length)I=page.I=grow(I)
    I[ni++]=a;I[ni++]=b;I[ni++]=c
    if(d!=null){I[ni++]=c;I[ni++]=d;I[ni++]=a}
 }
 function patch(a,b,c,d,color,f=0,t=1,vectors){
  const n=vectors?.[0]||normal(a,b,c)
  const j=point(a,n,color,f,t[0]??t)
  point(b,vectors?.[1]||n,color,f,t[1]??t);point(c,vectors?.[2]||n,color,f,t[2]??t)
  if(d)point(d,vectors?.[3]||n,color,f,t[3]??t)
  idx(j,j+1,j+2,d?j+3:null)
 }
 function box(x,y,z,w,h,d,c,f=0,ry=0,occ=1,rx=0){
  const S=sin(ry),A=cos(ry),B=sin(rx),D=cos(rx)
  const p=(i,j,k)=>{
   const u=j*h*.5,v=k*d*.5,r=i*w*.5,t=u*B+v*D
   return [x+r*A+t*S,y+u*D-v*B,z-r*S+t*A]
  }
  const a=p(-1,-1,-1),b=p(1,-1,-1),g=p(1,-1,1),e=p(-1,-1,1)
  const A1=p(-1,1,-1),B1=p(1,1,-1),G1=p(1,1,1),E1=p(-1,1,1)
  patch(a,b,g,e,c,f,occ);patch(E1,G1,B1,A1,c,f,occ)
  patch(a,A1,B1,b,c,f,occ);patch(e,g,G1,E1,c,f,occ)
  patch(e,E1,A1,a,c,f,occ);patch(g,b,B1,G1,c,f,occ)
 }
 function pipe(p,q,r,c,f=0,n=6,R=r,t=1,caps=true){
  const l=unit(sub(q,p)),u=unit(cross(l,abs(l[1])>.92?[0,0,1]:[0,1,0])),v=cross(l,u)
  const i=nv
  let angles=tubeAngles.get(n)
  if(!angles){
    angles=new Float64Array(n*2)
    for(let j=0;j<n;j++){
      const a=tau*j/n
      angles[2*j]=cos(a);angles[2*j+1]=sin(a)
    }
    tubeAngles.set(n,angles)
  }
  for(let j=0;j<n;j++){
   const a=angles[j*2],b=angles[j*2+1]
   const d=[u[0]*a+v[0]*b,u[1]*a+v[1]*b,u[2]*a+v[2]*b]
   const a0=point(add(p,d,r),d,c,f,t)
   point(add(q,d,R),d,c,f,t)
   const a1=i+((j+1)%n)*2
   idx(a0,a1,a1+1,a0+1)
  }
  if(caps)for(let j=1;j<n-1;j++){
   idx(i,i+2*j+2,i+2*j);idx(i+1,i+2*j+1,i+2*j+3)
  }
 }
 function post(x,z,l,h,r,c,f=0,n=9,R=r){
   pipe([x,l,z],[x,h,z],r,c,f,n,R)
 }
 function band(a,b,h,H,d,c,f=0){
  const [x,z]=a,[u,v]=b
  const a0=atan2(-(v-z),u-x)
  box((x+u)/2,(h+H)/2,(z+v)/2,hypot(u-x,v-z)+.003,H-h,d,c,f,a0)
 }
 function done(){
   if(!ni)return
   const g=new T.BufferGeometry()
   for(const [key,val,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]]){
     g.setAttribute(key,new T.BufferAttribute(val.subarray(0,nv*n),n))
   }
   g.setIndex(new T.BufferAttribute(I.subarray(0,ni),1))
   k.add(g,m)
   nv=ni=0
 }
 return {point,idx,patch,box,pipe,post,band,done}
}

const caches=new WeakMap()
function finishes(k){
 const prev=caches.get(k.shared)
 if(prev)return prev
 const T=k.T,inv=k.frame().clone().invert()
 function surface(id){
  const hall=id===2
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
  m.userData.lincolnOpera=id;m.userData.noShadow=true
  m.name=hall?'Met Opera · Auditorium':'Met Opera · Grand Stair'
  m.customProgramCacheKey=()=>'Lincoln Opera '+id
  m.onBeforeCompile=q=>{
   q.uniforms.oInv={value:inv}
   const vary='uniform mat4 oInv;varying vec3 oPoint,oNormal; varying vec2 oTrim;\n'
   q.vertexShader=vary+q.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    oPoint=(oInv*vec4(position,1.)).xyz;
    oNormal=(oInv*vec4(normal,0.)).xyz;
    oTrim=uv;
   `)
   q.fragmentShader=vary+`
    float opHash(vec2 v){
     vec3 a=fract(v.xyx*vec3(.1231,.1021,.1331));
     a+=dot(a,a.yxz+31.31);
     return fract((a.x+a.y)*a.z);
    }
    float opNoise(vec2 p){
     vec2 u=floor(p),a=fract(p);
     a=a*a*(3.-2.*a);
     return mix(mix(opHash(u),opHash(u+vec2(1,0)),a.x),
                mix(opHash(u+vec2(0,1)),opHash(u+1.),a.x),a.y);
    }
    float rim(vec2 p,vec2 r){
     vec2 v=abs(p)-r;
     return length(max(v,0.))+min(0.,max(v.x,v.y));
    }
    vec3 operaFinish(vec3 tint){
     vec3 P=oPoint,N=normalize(oNormal)*(gl_FrontFacing?1.:-1.);
     vec3 eye=(oInv*vec4(cameraPosition,1.)).xyz,view=normalize(P-eye);
     float f=floor(oTrim.x+.5),ao=oTrim.y;
     vec3 R=reflect(view,N);
     float grazing=pow(clamp(1.-abs(dot(view,N)),.0,1.),3.);
     float w=length(fwidth(P));
     float near=1.-smoothstep(.012,.062,w);
     vec2 U=abs(N.y)>.59?P.xz:vec2(abs(N.x)>.618?P.z:P.x,P.y);
     float g=opHash(floor(U*113.));
     float cloud=opNoise(U*2.431);
     vec3 key=vec3(1.,.737,.427);
     float down=max(0.,dot(N,normalize(vec3(-.255,.893,.106))));
     float spot=pow(max(dot(R,normalize(vec3(-.37,.93,.221))),0.),28.);
     float rimLight=pow(max(dot(R,normalize(vec3(.55,.671,-.434))),0.),28.);
     float shine=spot+rimLight;
     vec3 lit=vec3(1.);
     float side=abs(P.x),r=length(P.xz-vec2(0.,16.2));
     ${hall?`
      float bay=abs(fract((P.z-38.)*.306)-.5);
      float sideLight=smoothstep(9.,14.3,side);
      float coves=1.-smoothstep(.053,.55,bay);
      float balcony=smoothstep(1.,7.,P.y);
      float stageGlow=smoothstep(55.,69.,P.z);
      float house=1.-smoothstep(6.,18.,length(P.xz-vec2(0.,47.)));
      float center=length(P.xz-vec2(0.,53.24));
      float crown=smoothstep(19.44,23.26,P.y)*(1.-smoothstep(10.,19.5,center));
      float recess=1.-smoothstep(12.,16.6,side);
      float amber=.181+.088*down+.26*stageGlow+.33*house+.132*balcony;
      amber+=sideLight*(.033+.537*coves)*(.791+.209*cloud);
      amber*=.628+.372*smoothstep(.1,3.5,abs(P.z-31.88));
      amber*=mix(.496,1.,recess);
      lit=key*amber+vec3(.041,.032,.064);
      float leaf=.34+.66*smoothstep(.5,5.7,mod(P.z+3.,7.47));
      lit+=vec3(1.,.574,.246)*(.122*smoothstep(15.,22.,P.y)+crown*(.323+.968*leaf));
      float height=abs(P.y-9.34);
      float flare=1./(1.+.311*(side-12.6)*(side-12.6)+.166*height*height+.512*(P.z-65.)*(P.z-65.));
      lit+=vec3(1.,.687,.262)*.983*flare;
      if(P.y<.04)lit*=vec3(.757,.722,.848);
     `:`
      float sky=1.-smoothstep(7.,21.,P.z);
      float window=max(0.,dot(N,normalize(vec3(.35,.58,-.9))));
      float atrium=1.-smoothstep(3.91,13.,r);
      float bands=1.-smoothstep(.02,.53,abs(fract(P.x*.197)-.5));
      float inside=smoothstep(7.04,13.34,P.z);
      float dark=1.-smoothstep(3.,8.4,P.y);
      float court=1.-smoothstep(9.,14.,side);
      float wing=smoothstep(18.,26.,P.z);
      float vault=1.-smoothstep(2.83,6.34,abs(P.y-7.71));
      float cornice=1.-smoothstep(.361,2.687,abs(P.z-25.49));
      float wallGlow=1.-smoothstep(.14,2.4,abs(fract((P.x+4.65)/4.67)-.5)*4.67);
      vec3 copper=vec3(1.,.466,.181);
      lit=vec3(.224,.146,.118)+key*(.211+.21*down+.242*atrium);
      lit+=sky*(.152+.366*window+.085*bands)*vec3(.812,.947,1.124);
      lit*=1.-inside*dark*(.269+.237*wing);
      lit*=.798+.202*smoothstep(.14,1.41,abs(P.z-31.74));
      lit+=copper*(.553*cornice*vault+.287*wing*wallGlow);
      float ra=min(abs(side-4.663),abs(side-11.908));
      float edge=1.-smoothstep(.11,1.744,ra);
      float lamp=1./(1.+.57*(P.z-29.412)*(P.z-29.412)+.499*(P.y-2.5)*(P.y-2.5));
      lit+=key*(.388+edge*1.023)*lamp;
      if(P.y<3.8&&P.z>10.&&side<12.){
        float stairD=abs(length(vec2(max(0.,side-3.691),max(0.,P.z-13.327)))-3.546);
        float stairShade=1.-smoothstep(1.14,4.12,stairD);
        float throat=1.-smoothstep(-1.,2.9,rim(vec2(side,P.z-20.779),vec2(2.16,4.412)));
        float cover=max(stairShade*smoothstep(10.,12.2,P.z),throat);
        float floor=1.-smoothstep(.178,3.47,P.y);
        lit*=1.-floor*(.512*cover+.217*inside*court);
        lit+=copper*.213*floor*pow(1.-min(abs(stairD-1.1),1.),3.);
      }
      vec3 q=P-vec3(.0,6.864,16.714);
      lit+=vec3(.641,.466,.328)/(1.+.141*dot(q,q));
     `}
     if(f==1.){
      float vein=opNoise(U*vec2(6.71,.878)+.381*cloud);
      float dust=opNoise(U*17.6);
      tint*=.77+.146*vein+.114*dust+.101*near*g;
      tint+=vec3(.324,.225,.156)*(shine+.477*grazing);
      if(N.y>.894){
       vec2 image=P.xz+view.xz/max(.11,abs(view.y))*6.71;
       float l=1.-smoothstep(.4,3.19,length(image-vec2(0.,16.499)));
       float lamp=1.-smoothstep(.113,1.15,length(vec2(mod(image.x+1.58,3.16)-1.58,image.y-7.54)));
       float occlusion=min(abs(P.z-31.704),abs(23.878-side));
       occlusion=min(occlusion,length(vec2(side-4.663,P.z-19.248))-.552);
       occlusion=min(occlusion,length(vec2(side-11.908,P.z-20.374))-.531);
       float stairs=rim(vec2(side-7.24,P.z-12.99),vec2(1.541,1.391));
       if(P.y<.3)occlusion=min(occlusion,stairs);
       tint=(tint+.424*l*key+.284*lamp*vec3(.896,.944,1.))*mix(.57,1.,smoothstep(-.062,.83,occlusion));
      }
     }else if(f==2.||f==8.){
      float velour=.874+.109*cloud+near*.173*(g-.48);
      tint*=velour;
      if(f==8.)tint+=grazing*vec3(.072,.011,.006);
      ${hall?`
       float depth=P.z-.0116*P.x*P.x;
       if(f==2.&&P.y<.12){
        float seats=(1.-smoothstep(.623,.884,abs(side-5.468)));
        float ends=1.-smoothstep(.026,.264,side-12.799);
        float chairs=smoothstep(34.021,35.062,depth)*(1.-smoothstep(59.574,60.583,depth));
        tint*=1.-.712*ends*(1.-seats)*chairs;
       }
      `:`
       if(f==2.){
        float border=min(abs(P.z-31.624),abs(23.761-side));
        border=min(border,length(vec2(side-4.663,P.z-19.248))-.552);
        border=min(border,length(vec2(side-11.908,P.z-20.374))-.531);
        if(abs(P.y-8.026)<.291){
          border=min(border,length(vec2(side-16.484,P.z-10.179))-.36);
          border=min(border,length(vec2(side-20.441,P.z-10.179))-.36);
          border=min(border,rim(vec2(side-17.789,P.z-22.548),vec2(1.533,.785)));
          border=min(border,abs(rim(vec2(side,P.z-18.981),vec2(7.031,3.34))-3.41));
          if(P.z>7.&&P.z<14.1){
            float edge=mod(P.x+P.z*.551+1.187,2.379);
            float open=smoothstep(.032,.442,edge)*(1.-smoothstep(2.,2.377,edge));
            lit+=vec3(.32,.319,.427)*open*(1.-smoothstep(8.1,14.,P.z));
          }
        }
        if(P.y<.2){
          border=min(border,rim(vec2(side-19.062,P.z-29.762),vec2(3.406,.783)));
          border=min(border,length(vec2(side-16.115,P.z-20.88))-.438);
        }
        tint*=.411+.589*smoothstep(.002,.839,border);
        tint+=grazing*vec3(.024,.003,.001);
       }
      `}
     }else if(f==3.){
      float streaks=opNoise(U*vec2(18.443,.41)+vec2(.689*cloud,0.));
      tint*=.73+.49*streaks+.13*near*g;
      tint+=vec3(.159,.073,.024)*(.222*grazing+.621*shine+.149*cloud);
     }else if(f==4.||f==7.){
      float spec=1.-smoothstep(.034,.38,abs(sin(R.x*7.82+R.z*3.22)));
      float sand=f==7.?.627+.162*cloud+.079*near*g:.94;
      tint=sand*(.727+down*.237+grazing*.398)*tint;
      tint+=vec3(1.,.754,.467)*((.023+.111*spec)*(.27+grazing)+shine*.672);
     }else if(f==5.){lit=vec3(1.95);ao=max(1.,ao);}
     else if(f==6.){
      float flash=pow(abs(sin(R.x*15.+R.y*17.+R.z*13.)),7.);
      lit=vec3(.482+flash*1.311+shine*2.41+grazing*.812);
     }else if(f==9.){
      vec2 cloth=U*vec2(6.74,5.823);
      float pattern=sin(cloth.x+1.68*cos(cloth.y))*cos(cloth.y+.899*sin(cloth.x));
      float weave=.811+.076*pattern+.114*cloud+.12*near*g;
      float fall=pow(max(0.,dot(N,normalize(vec3(.64,.213,-.776)))),1.8);
      tint*=weave*(.347+.796*fall+.213*pow(max(0.,-N.z),7.));
      tint+=key*(.227*shine+.039*grazing);
      float reach=smoothstep(.011,4.018,P.y)*(1.-smoothstep(10.084,16.824,P.y));
      float edgeLight=1.-smoothstep(6.232,8.51,side);
      lit*=vec3(1.23,.94,.854)*(.674+.884*reach)*(.467+.533*edgeLight);
     }else if(f==10.){
      tint*=.627+.332*cloud+.16*near*g;
      tint+=vec3(.212,.069,.013)*grazing;
     }else if(f==11.){
      float foil=.845+.167*cloud+.079*(near*g-.33);
      vec2 radial=P.xz-vec2(0.,52.627);
      float radius=length(radial);
      float ring=pow(max(0.,.5+.5*cos(radius*1.72-1.23)),4.);
      float flash=pow(max(.0,1.-abs(dot(normalize(radial),R.xz))),4.);
      float section=mod(atan(radial.y,radial.x)+9.424778,.628318);
      float spread=pow(max(0.,cos(section*10.)),6.);
      tint=foil*tint*(.661+.221*ring)+vec3(1.,.695,.36)*(.14*flash+.278*shine);
      vec3 bounce=vec3(1.,.707,.374)*(.286+.593*ring+.381*spread);
      lit=.327*lit+bounce;
      tint*=vec3(.821,.728,.592);
     }else if(f==12.){
      float radial=length(P.xz-vec2(0.,52.627));
      lit=vec3(1.229,1.039,.812)*(.859+.047*cloud+.051*near*g);
      lit+=vec3(.458,.432,.347)*(1.-smoothstep(2.4,5.,radial));
     }
     return tint*lit*ao;
    }
   `+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=operaFinish(diffuseColor.rgb);')
  }
  return m
 }
 const m={foyer:surface(1),house:surface(2),inv}
 caches.set(k.shared,m)
 return m
}

function* stairs(b){
 const {box,pipe,patch,post}=b
 function flight(count,path,width,lo,hi){
  const at=(t,d,h)=>{const [x,z]=path(t,d);return [x,h,z]}
  for(let i=0;i<count;i++){
   const t=i/count,u=(i+1)/count,h=mix(lo,hi,t),H=mix(lo,hi,u)
   const w=width-.124
   // Put each walking sample halfway between consecutive risers. This
   // bounds the difference between a smooth eye and a real tread.
   const low=(i+.5)/count,high=min(1,(i+1.5)/count)
   if(!i){
     const v=lo+.033
     patch(at(0,-w,v),at(0,w,v),at(low,w,v),at(low,-w,v),0x941a32,WOOL)
   }
   const a=at(low,-w,H),p=at(low,w,H),q=at(high,w,H),r=at(high,-w,H)
   patch(a,p,q,r,0x9b1834,WOOL,[1.15,1.15,.74,.74])
   patch(at(low,-w,h),at(low,w,h),p,a,WINE,WOOL,.849)
   pipe(add(a,[0,.014,.002]),add(p,[0,.014,.002]),.012,0xbc6352,BRONZE,5)
   patch(at(t,-width,h-.288),at(t,width,h-.288),at(u,width,H-.288),at(u,-width,H-.288),WHITE,STONE)
   for(const s of sides){
    const d=width*s,f=w*s
    patch(at(t,d,h-.304),at(u,d,H-.304),at(u,d,H+.736),at(t,d,h+.736),WHITE,STONE)
    patch(at(t,f,h-.304),at(u,f,H-.304),at(u,f,H+.736),at(t,f,h+.736),0xf9edde,STONE)
    patch(at(t,d,h+.736),at(t,f,h+.736),at(u,f,H+.736),at(u,d,H+.736),0xfff5e8,STONE)
    patch(at(t,d,h-.303),at(t,f,h-.303),at(u,f,H-.303),at(u,d,H-.303),0xf7e6d0,STONE)
    const mid=(d+f)/2
    pipe(at(t,mid,h+1.036),at(u,mid,H+1.036),.032,BRASS,BRONZE,8)
    pipe(at(t,d+s*.003,h-.203),at(u,d+s*.003,H-.203),.017,0xe8bb6b,GLOW,5)
    if(i%2===0)pipe(at(t,mid,h+.733),at(t,mid,h+1.036),.016,0xa78150,BRONZE,6)
    if(!i){
      patch(at(t,d,h-.288),at(t,f,h-.288),at(t,f,h+.736),at(t,d,h+.736),WHITE,STONE)
      pipe(at(t,mid,h+.046),at(t,mid,h+1.039),.033,BRASS,BRONZE,8)
    }
   }
  }
 }
 // Curl the bottom of the parapet into the central passage. Its path
 // leaves the painted edge of the carpet and the brass cap continuous.
 const wrapR=.933,center=x0-runWidth-wrapR
 for(const s of sides){
   const sweep=(i,d,h)=>{
     const t=PI*min(i,18)/18
     return [s*(center+(wrapR+d)*cos(t)),h,z0-(wrapR+d)*sin(t)+max(0,i-18)*.426]
   }
   for(let i=0;i<24;i++){
    const j=i+1
    for(const t of sides){
      const a=t*.083
      patch(sweep(i,a,.01),sweep(j,a,.01),sweep(j,a,.743),sweep(i,a,.743),WHITE,STONE,[.721,.721,1,1])
      pipe(sweep(i,a,.063),sweep(j,a,.063),.017,0xae7553,BRONZE,6)
    }
    patch(sweep(i,-.083,.749),sweep(i,.083,.749),sweep(j,.083,.749),sweep(j,-.083,.749),0xfeeacf,STONE)
    pipe(sweep(i,0,.771),sweep(j,0,.771),.042,0xb78049,BRONZE,8)
   }
   patch(sweep(24,-.083,0),sweep(24,.083,0),sweep(24,.083,.75),sweep(24,-.083,.75),WHITE,STONE)
   const X=s*(center-wrapR),z=14.083
   post(X,z,.711,1.271,.032,BRASS,BRONZE,10)
   box(X,1.433,z,.711,.482,.117,BRASS,BRONZE)
   box(X,1.433,z-.063,.683,.452,.019,0x3c2729)
   for(let j=0;j<5;j++)box(X,1.506-j*.034,z-.082,.487+.063*sin(j*.743),.009,.019,0xe4c795,GLOW)
 }
 for(const s of sides){
   yield
   flight(sideRise,(t,d)=>stair(t,d,s),runWidth,0,landing)
 }
 yield
 flight(upperRise,(t,d)=>[d,mix(topZ,upperZ,t)],upperWidth,landing,H)
 box(0,landing-.153,meetZ,2*upperWidth,.306,2*runWidth,WHITE,STONE)
 box(0,landing+.009,meetZ,2*upperWidth,.018,2*runWidth-.064,RED,WOOL)
 const front=meetZ-runWidth
 box(0,landing+.229,front+.061,2*upperWidth,1.028,.122,WHITE,STONE)
 box(0,landing-.189,front,2*upperWidth,.031,.03,0xefce92,GLOW)
 box(0,landing+1.034,front+.062,2*upperWidth,.057,.043,BRASS,BRONZE)
 for(let j=-2;j<=2;j++)post(j*.832,front+.067,landing+.734,landing+1.038,.017,BRASS,BRONZE,6)
}
function balconyRail(b,path,n,y,height=.983){
 const {pipe,patch}=b
 const pt=(j,h)=>{const [x,z]=path(j/n);return [x,y+h,z]}
 for(let j=0;j<n;j++){
  const a=pt(j,0),q=pt(j+1,0)
  pipe(pt(j,height),pt(j+1,height),.046,BRASS,BRONZE,8)
  pipe(pt(j,.139),pt(j+1,.139),.023,BRASS,BRONZE,5)
  patch(pt(j,.021),pt(j+1,.021),pt(j+1,.089),pt(j,.089),WHITE,STONE)
  pipe(pt(j,-.406),pt(j+1,-.406),.026,0xffd497,GLOW,5,.026,1,false)
  pipe(a,pt(j,height),.021,j%5?0xb0936e:BRASS,BRONZE,6)
  if(j===n-1)pipe(q,pt(j+1,height),.021,BRASS,BRONZE,6)
 }
}
function tierRail(b,A,B,n,y,h){
 balconyRail(b,t=>[mix(A[0],B[0],t),mix(A[1],B[1],t)],n,y,h)
}
function merchGala(b){
 const {box,post,pipe}=b
 for(const [x,z,w,d] of counters){
  const rear=z>20
  box(x,.086,z,w-.21,.172,d-.072,ONYX,ROSE)
  box(x,.562,z,w,.968,d,WOOD,ROSE)
  box(x,1.088,z,w+.077,.1,d+.095,WHITE,STONE)
  box(x,1.005,z-d/2-.041,w,.021,.018,0xffc786,GLOW)
  for(let j=0;j<36;j++)box(x+w*((j+.5)/36-.5),.573,z-d/2-.014,.038,.818,.035,0xaf7141,BRONZE)
  for(let s of sides){
    const X=x+w*.278*s
    if(!rear){
     box(X,1.187,z,.452,.073,.303,ONYX)
     box(X,1.349,z,.159,.345,.048,ONYX)
     box(X,1.547,z,.598,.374,.054,0x29292b,4,0,1,-.112)
     box(X,1.541,z-.028,.531,.316,.019,0x4f4947,4,0,1,-.112)
     for(let j=0;j<5;j++)box(X,1.673-j*.05,z-.059-j*.005,.386-.032*j,.009,.007,0xb1b893)
    }else{
     post(X,z,1.134,1.197,.253,BRASS,BRONZE,12)
     for(let j=0;j<9;j++){
      const a=j*tau/9,U=X+.179*cos(a),V=z+.179*sin(a)
      post(U,V,1.201,1.307,.006,WHITE,PRISM,4)
      post(U,V,1.308,1.405,.027,0xf9ca83,PRISM,6,.036)
     }
    }
   }
 }
 for(const [x,z] of drapes){
   post(x,z,0,.211,.446,0xd3b793,STONE,14)
   post(x,z,.211,.774,.327,0xb69b75,STONE,16,.464)
   for(let i=0;i<29;i++){
    const a=i*2.399,u=.124+(i%7)*.046,y=1.26+.032*(i%11),f=[x,y,z],v=[x+u*cos(a),y+.234,z+u*sin(a)]
    pipe([x,.737,z],v,.009,0x3f5020,0,4)
    pipe(v,add(v,[.018,.089,.027]),.068,i%4?0xc22c44:0xefa1a2,8,6,.034)
    const A=[x+.048*cos(a),.883,z+.049*sin(a)]
    b.patch(A,[x+.384*cos(a),1.27,z+.384*sin(a)],[x+.571*cos(a+.16),1.214,z+.571*sin(a+.16)],
     [x+.186*cos(a+.814),.94,z+.186*sin(a+.814)],0x4e6026,0)
   }
 }
 for(const [x,z,w,d] of islands){
   box(x,H+.115,z,w-.17,.23,d-.18,0x442320,ROSE)
   box(x,H+.366,z,w,.438,d,0x9f2a30,VELVET)
   box(x,H+.588,z,w-.082,.038,d-.086,0xb73639,VELVET)
   for(let j=-3;j<=3;j++)for(let t=-1;t<=1;t++)post(x+j*.397,z+t*.374,H+.603,H+.621,.021,WINE,8,5)
 }
 for(const [x,z] of seated){
  post(x,z,H,H+.111,.38,BRASS,BRONZE,14)
  post(x,z,H+.106,H+.728,.071,BRASS,BRONZE,10)
  post(x,z,H+.727,H+.791,.561,WHITE,STONE,24)
  for(let s of sides){
    const X=x+s*.956
    post(X,z,H+.379,H+.469,.276,0x993339,VELVET,10)
    for(let t of sides){
     post(X+s*.165,z+t*.174,H,H+.812,.02,BRASS,BRONZE,5)
     post(X-s*.165,z+t*.174,H,H+.399,.02,BRASS,BRONZE,5)
    }
    box(X+s*.224,H+.717,z,.092,.277,.473,0xa93231,VELVET)
  }
 }
}

const captions=['THE METROPOLITAN OPERA','TICKET HOLDERS','BOX OFFICE','THE MET OPERA SHOP','ORCHESTRA','GRAND TIER','EXIT','THE GRAND TIER',
 'PARTERRE','DRESS CIRCLE','BALCONY','FAMILY CIRCLE','ELEVATOR','ELEVATOR     ←','→     ELEVATOR','INFORMATION']
function type(k,m){
 if(m.letter)return
 const map=k.tex(1024,512,c=>{
  c.fillStyle='#261819';c.fillRect(0,0,1024,512)
  c.textAlign='center';c.textBaseline='middle'
  for(let i=0;i<captions.length;i++){
    const x=i%2*512,y=floor(i/2)*64
    c.fillStyle=i===6?'#81201f':'#241517';c.fillRect(x,y,512,64)
    c.fillStyle='#ffedbb'
    c.font=(i===0||i===7||i===3?'40px Georgia':'bold 37px Arial')
    c.fillText(captions[i],x+256,y+33,467)
  }
 },true)
 const plate=new k.T.MeshBasicMaterial({map,fog:false})
 plate.userData.noShadow=true;plate.userData.lincolnOpera=1
 m.letter=plate
}
function plaque(k,m,id,x,y,z,w,h,a=PI){
 const T=k.T,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
 for(let j=0;j<4;j++){
   const u=(512*(id%2)+2+uv.getX(j)*508)/1024,v=1-(floor(id/2)*64+2+(1-uv.getY(j))*60)/512
   uv.setXY(j,u,v)
 }
 k.add(g,m.letter,new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
}
function entrance(b,k,m,stock){
 const {box,pipe,post}=b
 // Bronze frames of the exterior vestibule. Two narrow leaves fold back
 // beside an opening that continues from the plaza's last slab.
 const z=glassZ
 // Glazing has a single optical surface. The deeper bronze returns
 // alternate at the shoulders of each of the five arched openings.
 k.plane(0,17.01,z,48.16,24.971,stock.glass,PI)
 for(let j=-10;j<=10;j++){
   const X=2.379*j
   box(X,4.308,z-.13,.071,.379,.081,BRASS,BRONZE)
   if(abs(j)<10)box(X,4.457,z-.161,1.864,.033,.088,0xffdfaf,GLOW)
 }
 const frame=0x433833
 for(let n=-2;n<=2;n++){
   const x=10.1*n
   box(x,16.97,z-.037,.048,24.96,.06,frame,BRONZE)
   for(const side of sides){
      const U=x+2.46*side,D=abs(x)>20&&x*side>0?1.304:2.59
      box(U,16.97,z-.126,.172,24.96,.252,frame,BRONZE)
      for(let j=0;j<6;j++)box(U+side*D*.5,6.613+4.122*j,z-.103,D,.191,.203,frame,BRONZE)
   }
   for(let j=0;j<7;j++)box(x,4.552+4.122*j,z-.104,4.917,.208,.206,frame,BRONZE)
   if(n<2)box(x+5.05,16.97,z-.123,.113,24.96,.236,frame,BRONZE)
 }
 box(0,3.766,z,48.19,1.37,.297,0x453525,ROSE)
 for(let x of [-20.2,-10.1,0,10.1,20.2]){
  const w=x===0?5.982:5.792
  box(x,3.113,z-.044,w+.122,.149,.295,BRASS,BRONZE)
  box(x,4.142,z-.247,w+.276,.086,.572,0xab8357,BRONZE)
  box(x,4.092,z-.402,w-.033,.031,.058,0xffdf9b,GLOW)
  plaque(k,m,x===20.2?2:x===-20.2?3:x===0?0:1,x,3.687,z-.167,x===0?4.9:3.257,.389)
  for(let i=-2;i<=2;i++){
   const X=x+i*w/4
   if(i!==0||x!==0)box(X,1.501,z-.076,.071,3.024,.118,BRASS,BRONZE)
   if(i===2||x===0&&(i===0||i===-1))continue
   const u=X+w/8
   k.plane(u,1.558,z,w*.25-.059,2.943,stock.glass,PI)
   box(u,1.384,z-.061,w*.25-.079,.097,.081,0x976c46,BRONZE)
   box(u,.121,z-.048,w*.25-.093,.242,.109,0x8c6842,BRONZE)
   const off=u+.523*(i%2?-1:1)
   post(off,z-.146,.746,1.867,.025,BRASS,BRONZE,7)
   for(let s of [.766,1.839])box(off,s,z-.054,.038,.044,.172,BRASS,BRONZE)
  }
 }
 for(const s of sides){
  const X=1.553*s
  k.plane(X,1.593,z+.676,1.339,2.951,stock.glass,PI*.5)
  box(X,1.406,z+.676,.084,.112,1.339,BRASS,BRONZE)
  box(X,1.551,z+1.33,.082,3.012,.071,BRASS,BRONZE)
  box(X,.143,z+.667,.077,.239,1.341,BRASS,BRONZE)
  post(X-s*.097,z+1.136,.776,1.89,.027,BRASS,BRONZE,7)
 }
 for(const x of [-15.15,-5.05,5.05,15.15]){
  k.box(x,1.589,z,4.225,3.109,.051,stock.bronzeGlass)
  box(x,1.601,z-.081,.066,3.201,.115,BRASS,BRONZE)
  box(x,1.244,z-.082,4.172,.064,.097,BRASS,BRONZE)
  box(x,1.55,z+.142,4.103,2.904,.084,0x553630,ROSE)
  poster(k,stock,x,1.648,z+.194,1.41,2.28,x>0?2:1,0)
 }
 for(let x of [-23.758,23.758])box(x,1.834,z,.947,3.721,.217,0x62432e,ROSE)
}
// Two original compositions for the projecting canvases. Keep the
// warm and cool fields visible through the glazing at both detail levels.
// The images are painted once, in independent stages, into a shared atlas.
function concertPosters(k,done){
 const map=k.tex(1024,640,()=>{},true),c=map.image.getContext('2d')
 const r=k.rng(108102203)
 const phases=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 const colors=[
   ['#b22b2f','#f25639','#831b3e','#f3c45f','#0e4579','#171c42','#f3cc9b','#e75551','#99b5b1','#3f7879'],
   ['#f3cf67','#fcd993','#ba712e','#fff4c6','#29608e','#245962','#508764','#eb865b','#7092a4','#e8ecdf']
 ]
 function paint(i,fn){
   c.save()
   c.translate(512*i,0)
   c.beginPath();c.rect(0,0,512,640);c.clip()
   c.lineJoin=c.lineCap='round'
   fn(colors[i],i)
   c.restore()
 }
 function line(xy,w,color,alpha=1,fill){
  c.globalAlpha=alpha
  c.strokeStyle=color;c.lineWidth=w
  c.beginPath()
  for(let j=0;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
  if(fill){c.fillStyle=fill;c.fill()}
  c.stroke()
 }
 function sweep(x,y,a,b,start,reach,turn,w,col,alpha=1,fill){
  c.save();c.translate(x,y);c.rotate(turn)
  const p=[],n=ceil(9*abs(reach))+2
  for(let j=0;j<=n;j++){
    const t=start+reach*j/n
    p.push(a*cos(t)+(r()-.5)*2.7,b*sin(t)+(r()-.5)*2.3)
  }
  line(p,w,col,alpha,fill)
  c.restore()
 }
 function wash(p,side){
  const g=c.createLinearGradient(36,513,479,66)
  for(let j of [0,1,2,3])g.addColorStop(j/3,p[[2,0,1,3][j]])
  c.fillStyle=g;c.fillRect(0,0,512,640)
  for(let j=0;j<122;j++){
    const x=r()*632-60,y=r()*700-30
    const col=p[j%9],d=sin(x*.007-y*.011)
    sweep(x,y,22+r()*117,10+r()*46,0,PI*1.08,d,7+r()*13,col,.076+.267*r(),col)
  }
  for(let j=0;j<3;j++){
    const y=87+j*236
    for(let n=0;n<21;n++){
      const x=r()*91-12+199*j,t=y+r()*72
      sweep(x,t,23+r()*66,8+r()*36,1.911,PI*1.44,n*.972,1+r()*6,p[5],.296,p[4+n%6])
    }
  }
 }
 function bands(p,side){
  const color=p[side?4:3]
  for(let s of sides){
   for(let j=0;j<14;j++){
    const path=[]
    for(let u=0;u<56;u++){
     const x=u*10-24
     let y=317+136*s+103*sin(PI*x/313+side*.47)+47*cos(x*.019+.4)
     y+=j*(4.3+1.38*sin(x*.023))+r()*1.42
     path.push(x,y)
     if(j===8&&u%4===0){
       sweep(x,y,8,5.6,0,tau,-.7,1.2,p[5],.872,p[5])
       line([x+6,y-2,x+4,y-34,x+16,y-28],1.8,p[5],.896)
     }
    }
    line(path,j<3?12:1+r(),j<7?color:p[5],j<3?.397:.717)
   }
  }
  for(let i=0;i<4;i++){
    const x=73+164*(i%2),y=137+274*floor(i/2)
    for(let a=0;a<17;a++){
      const u=a*2.399
      const X=x+54*cos(u),Y=y+47*sin(u)
      sweep(X,Y,27,11,0,6.161,u,1+r()*3,p[(5+a)%8],.437,p[(3+a)%9])
      sweep(X,Y,4,6,.76,4.36,u,2,p[5],.791,p[3])
    }
  }
 }
 function solo(p,side){
   c.save()
   c.translate(side?291:269,316);c.rotate(side?-.637:.527)
   const ink=p[5],gold=p[3]
   if(side){
     // Harp, fan of strings, and the turned brass head.
     for(let j=0;j<13;j++){
       const x=-96+j*17
       line([x,-144+62*sin(x*.014),x+6,13+j*14],2.3,j%2?ink:gold,.913)
     }
     for(let n=0;n<4;n++){
       const path=[]
       for(let j=0;j<=21;j++)path.push(j*11-117,-147+64*sin((j*11-113)*.014)+n*6)
       line(path,5,p[(n+4)%10],.927)
       line([-116-n*4,-197,-97,9,121,216],n===1?17:4,n===1?p[7]:ink,.743)
       line([112+n*4,-109,121+n*3,219,51,182],5,p[n+4],.917)
     }
     sweep(-119,-191,27,29,0,tau,0,4,p[5],.926,p[3])
     sweep(-121,-192,12,12,0,tau,0,4,p[5],.926,p[6])
   }else{
     // A bowed string instrument, with layered washes of varnish.
     for(let s of sides){
       const contour=[0,-93,s*43,-103,s*70,-94,s*96,-73,s*89,-33,s*61,-9,s*49,32,
         s*61,59,s*87,72,s*107,109,s*105,146,s*78,177,s*31,197,0,193]
       line(contour,6,ink,.723,p[1])
       line(contour.map(v=>.939*v+r()*5),3,gold,.934,p[2])
       sweep(63*s,44,14,42,1.388,4.562,s*.524,4,ink,.938)
     }
     line([-13,96,-12,-246,13,-246,21,96],5,ink,.83,p[5])
     for(let j=-2;j<=2;j++)line([3*j,-237,6*j,133],1.4,gold,.869)
     sweep(0,-249,16,22,0,tau,0,6,ink,.861,p[3])
     line([-46,93,46,96],6,gold,.972)
     line([-135,44,179,-43],4,ink,.952)
     line([-137,58,179,-42],2.3,p[8],.852)
   }
   c.restore()
   for(let n=0;n<28;n++){
    const q=n*.38
    sweep(323+46*sin(q),193+51*cos(q),111+n*2.106,87+n*.68,q,q%4+.423,-.592,n%2?1.8:6,
     n%3?gold:ink,.178+.382*r())
   }
 }
 function flecks(p){
   for(let j=0;j<839;j++){
    const x=r()*512,y=r()*640,a=2.734*sin(.01*x+.009*y)
    const u=cos(a)*r()*15,v=sin(a)*r()*16
    line([x,y,x+u,y+v,x+u+r()*4,y+v-r()*2],r()*2.3+.31,p[j%10],.113+.469*r())
   }
 }
 const jobs=[]
 for(let i of [0,1])for(let draw of [wash,bands,solo,flecks])jobs.push(function music(){
   paint(i,draw)
 })
 phases(...jobs,function pair(){
   const m=new k.T.MeshBasicMaterial({map,side:k.T.DoubleSide,fog:false})
   m.userData.lincolnOpera=1;m.userData.noShadow=true
   map.needsUpdate=true
   done(m)
 })
}
function poster(k,stock,x,y,z,w,h,index,a,large=false){
 const T=k.T,geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv
 const art=large&&stock.canvases
 const u=large?(index?.5:0):index%4*.25,v=art?0:large?.624:index<4?.5:0
 for(let j=0;j<4;j++)uv.setXY(j,u+.004+(art?.492:.242)*uv.getX(j),v+.004+(art?.992:large?.368:.492)*uv.getY(j))
 k.add(geo,art||stock.screen,new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
}
function* balconies(b,k,m,stock){
 const {box,post,pipe}=b
 const z=glassZ
 const between=(a,c,u,v,y,tone,finish=WOOL)=>{
  box((a+c)/2,y-.213,(u+v)/2,c-a,.426,v-u,0xefddbf,STONE)
  box((a+c)/2,y+.009,(u+v)/2,c-a,.018,v-u,tone,finish)
  box((a+c)/2,y-.441,(u+v)/2,c-a-.013,.039,v-u-.019,0xa76029,GOLD)
 }
 // Splayed soffits turn the inside corners of the promenade into long
 // sweeps. Generate a fan from each box joint to the circular nosing.
 const corner=(sign,reach,edge,r,toward,y,c)=>{
   const arc=t=>[sign*(reach-r+r*cos(t*half)),edge+toward*r*(1-sin(t*half))]
   const joint=[sign*reach,y+.018,edge]
   const point=(t,h)=>{const [x,z]=arc(t);return [x,h,z]}
   const n=ceil(r*5.6)
   for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n,A=point(u,y+.018),B=point(v,y+.018)
    b.patch(joint,A,B,null,c,WOOL)
    b.patch([joint[0],y-.46,edge],point(v,y-.46),point(u,y-.46),null,0xa76029,GOLD)
    b.patch(A,B,point(v,y-.461),point(u,y-.461),0xf1dcb9,STONE)
   }
   balconyRail(b,arc,n,y)
 }
 // Upper walk around the atrium and the two original prospect paintings.
 between(-wall,wall,z+.09,lightZ,H,0x9f1930)
 between(-wall,wall,upperZ,back+.006,H,0x9b152c)
 for(let s of sides){
  between(min(s*wall,s*lightCourt),max(s*wall,s*lightCourt),lightZ,upperZ,H,0x9a182f)
  box(s*19.236,15.89,15.779,9.567,15.56,.431,0xf3e8d6,STONE)
  for(let t of sides)for(let j=0;j<7;j++){
    const x=s*(19.236+t*(4.289+.057*j)),z=15.279+.047*sin(j*1.23)
    post(x,z,9.611+.018*cos(j*1.691),23.162,.057,j%2?0xe4d3bf:0xf1e3d0,STONE,7,.046)
  }
  box(s*19.249,23.284,15.372,9.469,.229,.534,0xe7d5bf,STONE)
  box(s*19.249,9.659,15.367,9.418,.106,.456,0xc79d62,BRONZE)
  box(s*19.263,15.471,15.516,9.029,11.236,.147,0x906234,BRONZE)
  poster(k,stock,s*19.263,15.471,15.424,8.926,11.089,s<0?1:0,PI,true)
  for(let j=0;j<6;j++)box(s*19.263,10.63+j*1.973,16.06,8.931,.026,.051,0x753a22,ROSE)
  corner(s,lightCourt,lightZ,3.41,1,H,0x9c182a)
  corner(s,lightCourt,upperZ,3.41,-1,H,0x9c182a)
  tierRail(b,[s*lightCourt,lightZ+3.41],[s*lightCourt,upperZ-3.41],28,H)
  tierRail(b,[s*7.031,upperZ],[s*upperWidth,upperZ],21,H)
  yield
 }
 tierRail(b,[-7.031,lightZ],[7.031,lightZ],53,H)
 for(let i of [1,3,4,5]){
  yield
  const y=lobbyLevels[i],{reach,ledge:Y,start,r}=gallery[i]
  between(-wall,wall,Y,back-.073,y,WINE)
  tierRail(b,[r-reach,Y],[reach-r,Y],55,y)
  for(let s of sides){
   yield
   between(min(s*wall,s*reach),max(s*wall,s*reach),start,Y,y,WINE)
   corner(s,reach,Y,r,-1,y,WINE)
   tierRail(b,[s*reach,start],[s*reach,Y-r],21,y)
   tierRail(b,[s*reach,start],[s*wall,start],35,y)
   for(let n=0;n<5;n++){
    const x=s*(1.457+n*2.7)
    post(x,Y+1.143,y-.503,y-.453,.116,GLINT,GLOW,9)
   }
   for(let v=0;v<2;v++)post(s*19.612,start+1.368+v*3.109,y-.512,y-.451,.106,0xffcf88,GLOW,9)
  }
 }
 for(const [x,z] of rails){
  const w=abs(x)<8?1.034:.845
  box(x,14.231,z,w,28.5,w+.163,WHITE,STONE)
  for(let s of sides){
   box(x+s*w*.375,14.231,z-w*.5-.088,.041,28.461,.028,0xa78d75,BRONZE)
   box(x,14.231,z+s*(w*.5+.102),w*.577,28.464,.036,0xfff5e2,STONE)
  }
 }
}
function access(b,k,m){
 const {box,pipe,post}=b
 const X=23.756
 for(let i=0;i<lobbyLevels.length;i++){
   const h=lobbyLevels[i],z=liftZ
   box(X,h+1.542,z,.123,3.09,4.361,0x492519,ROSE)
   box(X-.077,h+1.468,z,.124,2.931,3.919,0xbd9259,BRONZE)
   box(X-.141,h+1.261,z,.043,2.55,2.783,0x311a17,ROSE)
   for(const s of sides){
     box(X-.19,h+1.241,z+s*.669,.082,2.49,1.322,0xb7955b,BRONZE)
     box(X-.231,h+1.242,z+s*1.209,.03,2.49,.031,0x75472a,BRONZE)
     box(X-.178,h+1.289,z+s*1.417,.221,2.597,.114,0xe2b970,BRONZE)
     box(X-.236,h+1.048,z+s*1.726,.126,.553,.282,0x422718,ROSE)
     box(X-.312,h+1.048,z+s*1.726,.042,.498,.236,BRASS,BRONZE)
     for(let n of sides){
       pipe([X-.331,h+1.051+n*.096,z+s*1.726],[X-.381,h+1.051+n*.096,z+s*1.726],.061,0x663417,BRONZE,10)
       pipe([X-.373,h+1.051+n*.096,z+s*1.726],[X-.388,h+1.051+n*.096,z+s*1.726],.043,0xffcc85,GLOW,10)
     }
   }
   box(X-.229,h+.026,z,.241,.047,2.856,0xc19550,BRONZE)
   box(X-.198,h+2.578,z,.232,.118,2.937,BRASS,BRONZE)
   box(X-.34,h+2.616,z,.042,.071,.531,GLINT,GLOW)
   plaque(k,m,12,X-.174,h+2.823,z,2.269,.251,-half)
   box(X-.176,h+1.752,z-1.743,.087,.432,.375,0x2f1917,ROSE)
   for(let n=0;n<6;n++){
     const y=h+1.846-.092*floor(n/2)
     box(X-.231,y,z-1.797+n%2*.11,.026,.052,.061,n===i?0xffe39a:0x955735,n===i?GLOW:BRONZE)
   }
   // An overhead sign at the turn is distinct from the floor lettering.
   box(18.271,h+2.831,26.179,3.38,.533,.129,0x95663e,BRONZE)
   plaque(k,m,13,18.271,h+2.821,26.104,3.282,.431)
   plaque(k,m,14,18.271,h+2.821,26.254,3.282,.431,0)
   for(const s of sides)post(18.271+s*1.382,26.179,h+3.073,(lobbyLevels[i+1]??28.93)-.422,.023,BRASS,BRONZE,5)
 }
}
function ticketWall(b,k,m){
 const {box,band,post}=b
 for(const s of sides){
  box(s*(wall+.111),14.37,19.639,.221,28.991,24.851,0x793126,ROSE)
  for(let i=0;i<12;i++){
   const z=8.04+2.047*i
   box(s*(wall-.011),14.36,z,.036,28.702,.055,0x4b241c,ROSE)
   if(i%2===1)for(let j=0;j<5;j++){
     const y=j<2?2.46+4.347*j:10.33+4.409*(j-2)
     box(s*(wall-.124),y,z,.162,.751,.172,0xffd396,GLOW)
   }
  }
 }
 box(0,28.671,19.323,wall*2+.03,.555,24.861,0xc28843,GOLD)
 for(const [index,h] of lobbyLevels.entries()){
  const lobby=h===0
  for(let s of sides){
   const p=s*(doors+1.356),w=wall-abs(p)
   box(p+s*w/2,h+1.831,back,w,3.661,.394,0x64251b,ROSE)
   box(s*doors,h+3.129,back,2.722,1.072,.394,0x712d21,ROSE)
   for(let t of sides){
    const x=s*doors+t*1.366
    box(x,h+1.354,back-.103,.131,2.71,.474,BRASS,BRONZE)
    box(x,h+1.334,back+.321,.132,2.666,1.174,0x641828,VELVET)
    box(x,h+1.259,back+.004,.143,.089,.987,BRASS,BRONZE)
   }
   box(s*doors,h+2.619,back-.289,2.787,.089,.116,BRASS,BRONZE)
   plaque(k,m,signIds[index],s*doors,h+3.092,back-.222,2.477,.404)
   plaque(k,m,6,-s*doors,h+3.018,back+.227,1.048,.303,0)
   const u=s*14.514
   for(let j=0;j<3;j++){
     const x=u+s*(j-1)*3.139
     box(x,h+1.362,back-.235,2.619,2.723,.161,0x441b18,ROSE)
     box(x,h+1.342,back-.343,.021,2.666,.041,BRASS,BRONZE)
     for(let t of sides)post(x+.113*t,back-.396,.867+h,1.494+h,.019,BRASS,BRONZE,6)
     box(x,h+2.895,back-.309,.293,.154,.045,0xfce3a8,GLOW)
   }
  }
  box(0,h+1.831,back,2*(doors-1.356),3.661,.394,0x6b251d,ROSE)
  box(0,h+1.762,back-.234,6.389,1.148,.123,0x471c19,ROSE)
  plaque(k,m,lobby?0:index===GRAND?7:signIds[index],0,h+1.77,back-.321,5.869,.669)
  const next=lobbyLevels[index+1]??28.441
  box(0,(h+3.661+next)/2,back,wall*2,next-h-3.661,.396,0x64251b,ROSE)
  // Slip plates bridge the carpet, jamb and first centimetres of the
  // auditorium deck. There is no gap across either door at any level.
  for(const s of sides){
    box(s*doors,h-.061,31.866,2.733,.124,.731,0x93132d,WOOL)
    box(s*doors,h+.013,31.86,2.634,.015,.424,0xab6e32,BRONZE)
    for(let j=0;j<3;j++)box(s*doors,h+.023,31.723+.143*j,2.627,.008,.028,0x6e4a29,BRONZE)
  }
 }
 for(let x of [-19.12,-9.163,9.163,19.12]){
  box(x,15.02,back-.283,.048,26.44,.058,BRASS,BRONZE)
 }
}

function glints(k,m,id,points){
 if(!points.length)return
 const T=k.T,key='halo'+id
 if(!m[key]){
   const lamp=m[key]=new T.MeshBasicMaterial({vertexColors:true,fog:false,depthWrite:false,
    transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending})
   lamp.forceSinglePass=true;lamp.userData.lincolnOpera=id;lamp.userData.noShadow=true
   lamp.customProgramCacheKey=()=>'Lincoln crystal flare'
   lamp.onBeforeCompile=q=>{
    q.vertexShader='varying vec2 rayUV;\n'+q.vertexShader.replace('#include <project_vertex>',`
     vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);
     mvPosition.xy+=uv*color.r;
     rayUV=uv;
     gl_Position=projectionMatrix*mvPosition;
    `)
    q.fragmentShader='varying vec2 rayUV;\n'+q.fragmentShader.replace('#include <color_fragment>',`
     float rr=length(rayUV);
     float axes=min(abs(rayUV.x),abs(rayUV.y));
     float sparkle=pow(max(0.,1.-rr),3.)*.426+.053*(1.-smoothstep(0.,.047,axes))*(1.-smoothstep(0.,1.,rr));
     diffuseColor=vec4(1.,.657,.313,sparkle);
    `)
   }
 }
 const g=new T.BufferGeometry(),P=[],N=[],U=[],C=[],I=[]
 for(const [x,y,z,r] of points){
  const i=P.length/3
  for(let j=0;j<4;j++){
   P.push(x,y,z);N.push(0,0,1);C.push(r,r,r)
   U.push(j===0||j===3?-1:1,j<2?-1:1)
  }
  I.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(let [name,val,n] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(name,new T.Float32BufferAttribute(val,n))
 g.setIndex(I);k.add(g,m[key])
}
function chandelier(b,lights,x,y,z,r,top,eco,seed=0){
 const {pipe,post,patch}=b
 const n=r>1.5?eco?32:54:eco?21:34
 const p=[x,y,z]
 post(x,z,y,top,.014+r*.006,0xd0b798,BRONZE,5)
 post(x,z,y-.21*r,y+.16*r,.14*r,0xffe7b7,GLOW,8,.193*r)
 lights.push([x,y,z,r*1.362],[x,y,z,r*.655])
 for(let j=0;j<n;j++){
  const a=j*2.39996+seed,q=1-(j+.5)/n*2,w=sqrt(1-q*q)
  const dir=[w*cos(a),q*.926,w*sin(a)]
  const l=r*(.51+.133*(j%5))
  const X=add(p,dir,l),v=unit(cross(dir,[0,1,0]))
  pipe(p,X,.013*r,0xe8bd7c,BRONZE,4,.01*r,1,false)
  const size=r*(.038+.013*(j%3))
  const d=[X[0],X[1]+size*1.14,X[2]],e=[X[0],X[1]-size*1.41,X[2]]
  const t=j%3?PRISM:GLOW
  for(let i=0;i<4;i++){
   const u=i*half,v=u+half
   const A=add(X,[cos(u),0,sin(u)],size),B=add(X,[cos(v),0,sin(v)],size)
   patch(d,A,B,null,0xfff7e7,t);patch(e,B,A,null,0xffdb9a,t)
  }
  if(j%2===1){
   const q=add(p,dir,l*.614)
   pipe(add(q,v,-size*1.544),add(q,v,size*1.544),.021*r,0xfff1de,PRISM,4,.017*r,1,false)
   lights.push([...X,.371*r])
  }
 }
}
const lobbyLights=[
 [0,7.253,16.351,1.382],[0,14.767,16.349,1.574],[0,21.043,16.38,1.928],
 [-6.835,12.22,15.791,1.338],[6.835,12.22,15.791,1.338],
 [-7.311,19.055,16.031,1.521],[7.311,19.055,16.031,1.521],
 [-12.783,15.934,11.102,1.416],[12.783,15.934,11.102,1.416],
 [-18.996,20.184,10.817,1.034],[18.996,20.184,10.817,1.034]
]
function groundwork(b,k,m,stock){
 const {box,post,pipe,patch}=b
 box(0,-.201,19.281,wall*2,.402,24.96,WHITE,STONE)
 box(0,.013,8.923,5.816,.026,3.183,0x7f1829,WOOL)
 box(0,.012,21.787,31.946,.024,19.734,0x991c2e,WOOL)
 for(const s of sides){
   for(let i=0;i<3;i++){
     const x=s*(3.495+3.202*i),y=2.131
     box(x,y,31.376,.189,.91,.197,0x8e4637,BRONZE)
     post(x,31.208,y-.389,y+.368,.109,0xffcc87,GLOW,8,.145)
     for(let q of sides)post(x,31.208,y+.378*q-.022,y+.378*q+.022,.177,BRASS,BRONZE,10)
   }
 }
 for(let i=0;i<4;i++)for(let s of sides){
    const z=12.891+4.721*i
    const x=s*20.62
    post(x,z,H-.521,H-.443,.128,0xffdb90,GLOW,10)
    post(x-s*5.677,z,H-.519,H-.442,.096,0xffdf91,GLOW,9)
 }
 for(let j=-5;j<=5;j++){
   const x=j*3.74
   post(x,9.711,H-.523,H-.413,.113,GLINT,GLOW,10)
   if(abs(j)>0)post(x,27.991,H-.523,H-.422,.11,GLINT,GLOW,10)
 }
 plaque(k,m,2,19.211,3.512,14.938,4.916,.615)
 plaque(k,m,3,-19.211,3.481,15.106,5.927,.573)
 for(const s of sides){
  box(s*19.033,2.423,15.363,9.496,4.841,.331,0x4d281e,ROSE)
  for(let j=-2;j<=2;j++){
   const X=s*19.033+j*1.734
   if(s===1){
     box(X,2.253,15.174,1.537,2.386,.126,0x815039,ROSE)
     box(X,1.82,15.098,1.459,1.517,.068,0x2f2522,BRONZE)
     box(X,2.683,15.041,1.531,.048,.091,BRASS,GLOW)
   }else{
     box(X,2.19,15.18,1.389,2.084,.139,BRASS,BRONZE)
     poster(k,stock,X,2.19,15.087,1.291,2.01,j+2,PI)
   }
  }
 }
}


function rowSeats(q,row){
 const main=!q,bend=main?.0116:q.bend
 const center=main?35.051+row*.846:q.front-1.507-row*q.depth
 const list=[],wide=main?12:11
 for(let s of sides){
   for(let j=0;j<8+wide;j++){
     const x=(j<8?(j+.5)*.569:6.584+(j-8)*.569)*s,z=center+bend*x*x
     if(main&&row>26&&abs(x)>12.619-.321*(row-27))continue
     const y=main?parquet(x,z):upperRake(q,x,z)
     list.push([x,y,z-houseZ,-atan2(2*x*bend,1)])
   }
 }
 return list
}
function sideSeats(q){
 const entries=[]
 for(const s of sides){
   const start=q.front+q.bend*12.97**2
   for(let j=0;j<q.boxes;j++){
     const z=mix(start,62.837,(j+.5)/q.boxes)
     for(let i=0;i<3;i++)for(let n=0;n<(i<2?4:3);n++){
       const u=13.731+.872*i,v=z+.529*(n-(i<2?1.5:1))
       entries.push([s*u,q.edge+i*.224,v-houseZ,-s*(half-.226)])
     }
   }
 }
 return entries
}
function chairModel(k,m,close){
 let model
 const T=k.T
 const cut=batch({T,add:g=>model=g},null)
 const {box,patch}=cut
 const broad=close&&!k.eco
 const a=.243,w=.224
 // Positive Z faces the curtain. Moulded back, copper seat tag, arm,
 // turned-under velvet, and a personal title display on the seat ahead.
 const rings=[
   [[-a,.313,-.139],[-a,.876,-.219],[-.189,.946,-.236],[.189,.946,-.236],[a,.876,-.219],[a,.313,-.139]],
   [[-a,.411,-.057],[-a,.869,-.116],[-.187,.937,-.133],[.187,.937,-.133],[a,.869,-.116],[a,.411,-.057]]
 ]
 const [A,B]=rings
 for(let j=0;j<5;j++)patch(A[j],B[j],B[j+1],A[j+1],j===2?0xb9363a:0x941c26)
 for(const [points,c] of [[A,0x77131e],[B,0xb72631]]){
   patch(points[0],points[1],points[4],points[5],c)
   patch(points[1],points[2],points[3],points[4],c)
 }
 patch([-w,.48,-.096],[w,.48,-.096],[w,.461,.254],[-w,.461,.254],0xb72d3b)
 patch([-w,.461,.254],[w,.461,.254],[w,.382,.253],[-w,.382,.253],0x762124)
 if(close){
   box(0,.194,.023,.077,.409,.134,0x331719)
   box(0,.037,-.043,.422,.059,.081,0x2c181a)
   box(.274,.346,.051,.037,.581,.043,0x372025)
   box(.273,.621,.052,.061,.063,.397,0xaa2b2b)
   patch([-.207,.518,-.171],[-.207,.839,-.222],[.207,.839,-.222],[.207,.518,-.171],0x4f2421)
   patch([-.168,.663,-.204],[-.168,.775,-.223],[.168,.775,-.223],[.168,.663,-.204],0x1b1317)
   patch([-.061,.825,-.227],[-.061,.861,-.234],[.061,.861,-.234],[.061,.825,-.227],0xd9a152)
   if(broad){
    box(.266,.61,-.108,.032,.057,.094,BRASS)
    box(.273,.614,.242,.051,.034,.049,BRASS)
    box(-.184,.694,-.215,.018,.029,.011,0xd2af6f)
    box(0,.419,.237,.456,.048,.031,0xab1c29)
   }
 }else{
   patch([-.211,.336,-.131],[-.211,.048,-.12],[.211,.048,-.12],[.211,.336,-.131],0x341517)
   patch([-.16,.658,-.203],[-.16,.762,-.221],[.16,.762,-.221],[.16,.658,-.203],0x3c171a)
 }
 cut.done()
 if(!m.seat){
   const t=m.seat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
   t.userData.lincolnOpera=2;t.userData.noShadow=true
   t.customProgramCacheKey=()=>'Metropolitan velvet seats'
   t.onBeforeCompile=q=>{
     q.vertexShader='varying vec3 fabric;\n'+q.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        fabric=vec3(position.x,position.y,position.z);
     `)
     q.fragmentShader='varying vec3 fabric;\n'+q.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float light=.436+.689*smoothstep(.03,.943,fabric.y);
       float back=smoothstep(.411,.493,fabric.y)*(1.-smoothstep(.812,.932,fabric.y));
       light*=1.-.284*back*smoothstep(.164,.251,abs(fabric.x));
       light+=.107*(1.-smoothstep(.0,.007,abs(fabric.y-.912)));
       diffuseColor.rgb*=light*vec3(.817,.669,.581);
     `)
   }
 }
 return model
}
function furnish(k,m,chairs,name,seed,close){
 const T=k.T,frame=k.frame(),group=k.parent
 const geo=chairModel(k,m,close)
 const set=new T.InstancedMesh(geo,m.seat,chairs.length)
 const mat=new T.Matrix4(),color=new T.Color(),r=k.rng(seed)
 set.name='Metropolitan Opera • '+name;set.matrixAutoUpdate=false;set.matrix.copy(frame)
 for(let i=0;i<chairs.length;i++){
  const [x,y,z,a]=chairs[i]
  mat.makeRotationY(a);mat.setPosition(x,y,z)
  set.setMatrixAt(i,mat)
  const fade=.762+.312*r()
  color.setRGB(fade,fade*(.95+.092*r()),fade*(.932+.128*r()))
  set.setColorAt(i,color)
 }
 set.computeBoundingSphere()
 set.castShadow=false;set.receiveShadow=false
 set.userData.lincolnSeats=name
 const b={x0:Infinity,x1:-Infinity,y0:Infinity,y1:-Infinity,z0:Infinity,z1:-Infinity}
 for(const [x,y,z] of chairs){
   b.x0=min(b.x0,x-.674);b.x1=max(b.x1,x+.674)
   b.y0=min(b.y0,y-.173);b.y1=max(b.y1,y+1.712)
   b.z0=min(b.z0,z+houseZ-.672);b.z1=max(b.z1,z+houseZ+.672)
 }
 b.near=geo
 if(close)b.far=chairModel(k,m,false)
 // Either version can be active when a tile is retired.
 let released=false
 const release=event=>{
   if(released)return
   released=true
   if(event.target!==b.near)b.near.dispose()
   if(b.far&&event.target!==b.far)b.far.dispose()
   set.dispose()
 }
 geo.addEventListener('dispose',release)
 b.far?.addEventListener('dispose',release)
 const start=group.children.length
 group.add(set)
 const main=name==='Orchestra',grand=name==='Grand Tier',upper=!main&&!grand
 const occupancy=k.eco?(upper?.211:.316):upper?.295:main?.404:.386
 const keepOut=(x,y,z)=>main&&(z< -17.211||z>4.07&&abs(x)>6.1)||
   grand&&abs(x)<4.39&&z> -14.65
 window.CityHouseSeats?.install(k,chairs,close?'Parquet':name,{h:.485,room:2,seed,occupancy,keepOut})
 for(let i=start;i<group.children.length;i++)sections.set(group.children[i],b)
}
function deckRows(k,m,stages){
 const jobs=[]
 const rows=Array.from({length:30},(_,i)=>rowSeats(null,i))
 for(let j=0;j<3;j++)jobs.push(function parquetSeats(){
   furnish(k,m,rows.slice(j*10,j*10+10).flat(),'Orchestra',958431+j,true)
 })
 for(const [j,q] of tiers.entries())jobs.push(function boxes(){
   const rear=Array.from({length:q.rows},(_,i)=>rowSeats(q,i)).flat()
   const wing=sideSeats(q)
   if(q===tiers[1]){
    furnish(k,m,rear,q.name,954781,true)
    furnish(k,m,wing,q.name+' boxes',954782,false)
   }else furnish(k,m,rear.concat(wing),q.name,956214+j,false)
 })
 k.group(0,0,houseZ,0,()=>stages(...jobs))
}

function rake(b,x0,x1,n,near,far,floorY,c,finish,ao=1){
 for(let j=0;j<n;j++){
  const p=mix(x0,x1,j/n),q=mix(x0,x1,(j+1)/n)
  const F=(x,f)=>[x,floorY(x,f(x)),f(x)]
  b.patch(F(p,near),F(p,far),F(q,far),F(q,near),c,finish,ao)
 }
}
function stageFloor(b){
 const {box,pipe,post,patch}=b
 const w=16.794
 const rows=[()=>back+.11,x=>34.41+bend(x),x=>60.58+bend(x),pit]
 for(let j=0;j<3;j++)rake(b,-w,w,63,rows[j],rows[j+1],parquet,
   j===1?0x5d1524:0x95242b,WOOL,[.622,.951,.941,.644])
 for(const s of sides){
   rake(b,s*doors-.831,s*doors+.831,5,rows[1],rows[2],(x,z)=>parquet(x,z)+.018,0xa72431,WOOL)
   for(let j=0;j<30;j++){
    const X=s*4.676,x=s*6.257,z=35.051+.846*j
    for(let u of [X,x]){
     const v=z+bend(u),h=parquet(u,v)
     box(u,h+.131,v,.067,.263,.133,0x503321,BRONZE)
     box(u-.003*s,h+.198,v,.077,.044,.098,0xf9a65f,GLOW)
    }
   }
 }
 for(let i=0;i<42;i++){
  const x=mix(-16.5,16.5,i/42),X=x+33/42
  const p=[x,-1.374,pit(x)],q=[X,-1.374,pit(X)]
  patch(add(p,[0,-.525,0]),add(q,[0,-.525,0]),add(q,[0,.56,0]),add(p,[0,.56,0]),0x331922,ROSE)
  pipe(add(p,[0,.564,0]),add(q,[0,.564,0]),.052,BRASS,BRONZE,6)
  pipe(add(p,[0,.788,0]),add(q,[0,.788,0]),.023,0x97673c,BRONZE,5)
  if(i%2===0)post(x,p[2],-1.348,-.589,.016,BRASS,BRONZE,5)
 }
 // Oblique bronze strips frame the curved walnut sidelights.
 for(let s of sides){
  box(s*16.923,13.58,50.11,.254,30.254,37.259,0x5f2418,ROSE)
  b.band([s*16.829,62.638],[s*15.831,61.837],-1.81,26.804,.17,0x94502b,ROSE)
  for(let i=0;i<19;i++){
   const z=32.443+i*1.685
   box(s*16.785,13.01,z,.045,29.66,.027,0xd2854a,BRONZE)
   if(i%2===0){
     box(s*16.712,1.114,z,.09,.106,.344,0xffc37c,GLOW)
     box(s*16.692,1.334,z,.132,.362,.248,BRASS,BRONZE)
   }
  }
  for(let [n,[x,z,X,Z]] of [[15.864,61.822,14.641,64.815],[14.641,64.815,12.056,66.772],[12.056,66.772,8.378,67.714]].entries()){
    b.band([s*x,z],[s*X,Z],-1.838,26.411,.267,n===2?0xc39145:0x995731,GOLD)
    for(let j=0;j<15;j++){
      const p=j/15,q=(j+1)/15,w=.239+.16*cos(p*PI*5)
      b.band([s*(mix(x,X,p)-w),mix(z,Z,p)],[s*(mix(x,X,q)-w+.059),mix(z,Z,q)],
        -.623,21.19,.031,j%4===1?0xba7b36:0xc08440,GOLD)
    }
    post(s*(x-.243),z,.01,21.135,.063,BRASS,BRONZE,9)
  }
  for(let j=0;j<5;j++)box(s*16.623,2.263,36.671+j*5.813,.164,.123,1.23,0xffce8d,GLOW)
 }
}
function lip(b,path,cells,h){
 const {patch,pipe,post}=b,S=8
 for(let j=0;j<cells;j++){
  const P=(a,d,y)=>{
   const [x,z]=path((j+a)/cells,d)
   return [x,h+y,z]
  }
  for(let i=0;i<S;i++){
   const a=i/S,t=(i+1)/S,U=sin(a*PI),V=sin(t*PI)
   const band=(l,r,g,f,c,finish,ao)=>{
    patch(P(a,l[0],l[1]),P(t,r[0],r[1]),P(t,g[0],g[1]),P(a,f[0],f[1]),c,finish,ao)
   }
   const x=.094*U,y=.094*V
   band([x,-.349],[y,-.349],[.134+y,.789],[.134+x,.789],0x7c1b28,VELVET,[.62,.62,1,.966])
   band([x+.14,-.279],[y+.14,-.279],[y+.146,-.136+.547*V],[x+.146,-.136+.547*U],
    0xe4a54e,GOLD,[.54,.54,1.247,1.247])
   band([x+.154,-.149+.548*U],[y+.154,-.149+.548*V],[y+.141,-.097+.547*V],[x+.141,-.097+.547*U],
     0xffc862,GOLD)
   band([x+.168,.662],[y+.168,.662],[y+.17,.769],[x+.17,.769],0x9c2232,VELVET)
   band([x+.176,.769],[y+.176,.769],[y+.176,.813],[x+.176,.813],BRASS,BRONZE)
   band([x+.17,.813],[y+.17,.813],[-.073,.813],[-.073,.813],0x842434,VELVET)
   band([x+.139,-.351],[y+.139,-.351],[-.051,-.472],[-.051,-.472],0xa86224,GOLD)
  }
  const A=P(.5,.187,-.267)
  pipe(A,add(A,[0,.067,0]),.147,0xffcb81,GLOW,10,.174)
  pipe(P(.01,.168,-.308),P(.01,.168,.764),.017,0xd6a963,BRONZE,5)
 }
}
function tier(b,q,index){
 const {box,patch,post,pipe}=b
 const h=q.edge,B=12.97,F=q.front,Z=F+q.bend*B*B,depth=F-32.014
 const floor=(x,z)=>upperRake(q,x,z)
 const span=[()=>32.012,x=>max(32.013,F+q.bend*x*x-q.rows*q.depth-.302),
    x=>F+q.bend*x*x-.302,x=>F+q.bend*x*x]
 for(let j=0;j<3;j++){
   rake(b,-B,B,45,span[j],span[j+1],floor,0x78202b,WOOL)
   rake(b,-B,B,45,span[j],span[j+1],(x,z)=>floor(x,z)-.457,0xbf7c32,GOLD,[.583,.717,.717,.583])
 }
 lip(b,(t,d)=>{const x=(2*t-1)*B;return [x,F+q.bend*x*x+d]},9,h)
 for(const s of sides){
   // A thick side return connects the upper fan to the boxes.
   const X=s*B,W=16.711-B
   box(s*(B+W/2),h+.166,32.008+(Z-32.008)/2,W,1.074,Z-32.008,0x6b1b20,ROSE)
   const E=x=>upperRake(q,X,x)
   for(let j=0;j<7;j++){
     const z=mix(32.014,Z,j/7),v=mix(32.014,Z,(j+1)/7)
     patch([X,E(z)-.437,z],[X,E(v)-.436,v],[X,h-.367,v],[X,h-.367,z],0x8a4926,ROSE)
   }
   lip(b,(t,d)=>[s*(B-d),mix(Z,62.837,t)],q.boxes,h)
   const L=62.837-Z
   for(let j=0;j<3;j++){
    const x=s*(B+.557+j*1.251)
    box(x,h-.179+.112*j,Z+L/2,1.264,.362+j*.224,L,0x8c3f1d,ROSE)
   }
   for(let j=0;j<=q.boxes;j++){
    const z=Z+L*j/q.boxes
    box(s*14.91,h+.485,z,3.72,1.681,.058,0x6f2118,ROSE)
    box(s*14.91,h+1.348,z,3.722,.052,.074,BRASS,BRONZE)
    if(j===q.boxes)break
    const v=z+.5*L/q.boxes
    box(s*16.726,h+1.378,v,.082,2.718,L/q.boxes-.189,0x452018,ROSE)
    post(s*16.537,v,h+1.717,h+2.141,.08,0xffc084,GLOW,8)
    post(s*16.537,v,h+1.574,h+1.716,.123,0xbc7433,BRONZE,8)
    post(s*14.061,v,h-.436,h-.351,.155,0xffcd7d,GLOW,9)
   }
   for(let j=0;j<7;j++){
    const x=s*(1.018+j*1.935),z=F-1.014+q.bend*x*x,y=floor(x,z)
    post(x,z,y-.482,y-.446,.106,0xffd78f,GLOW,8)
   }
 }
}

function* curtain(b){
 const {box,pipe,patch,post}=b
 // The visible opening is roughly fifty-four feet square. The gold
 // drapery hangs behind the bowed border, across the dark deck.
 const w=8.23,h=16.46,y=.167
 box(0,-.171,68.293,32.71,.681,3.586,0x37201c,ROSE)
 box(0,y+8.177,68.574,18.316,17.944,.38,0x4e2018,ROSE)
 box(0,21.983,67.899,31.864,11.537,1.968,0xb37935,GOLD)
 box(0,12.49,68.964,33.659,29.043,.183,0x47251d,ROSE)
 for(let i=0;i<24;i++){
  const x=(i-11.5)*1.002
  box(x,y+h+1.944,66.819,1.001,3.879,.209,0xad7236,GOLD)
 }
 box(0,y+h+.153,66.684,17.321,.287,.371,0x7e471d,ROSE)
 box(0,y+h+.019,66.466,17.166,.074,.128,BRASS,BRONZE)
 for(let s of sides){
  box(s*(w+.227),y+h/2,67.27,.455,h,1.568,0xc4914b,GOLD)
  box(s*(w+.061),y+h/2,66.463,.092,h,.061,BRASS,BRONZE)
  box(s*(w+.219),y+h/2,66.464,.155,h,.09,0x674525,ROSE)
 }
 const f=(x,t)=>{
  const X=x+.013*sin(t*17+x*3.16)
  const d=.112*cos(16.18*X)+.041*sin(34.82*X+.887)+.038*sin(8.174*X)
  const z=stage+d*(1.074-.29*t)+.038*sin(t*11.77+x*4.28)
  return [X,y+.059+t*h+.036*sin(16.1*x)*pow(1-t,14),z]
 }
 const W=304,H=9
 for(let j=0;j<H;j++){
   if(j%3===0)yield
   let prev
   for(let i=0;i<=W;i++){
    const x=mix(-w-.127,w+.127,i/W),row=[]
    for(let t of [j/H,(j+1)/H]){
     const p=f(x,t),n=unit(cross(sub(f(x,t+.01),p),sub(f(x+.005,t),p)))
     row.push(b.point(p,n,0xffbd58,DAMASK,.647+.353*sin(.846*PI*t+.063)))
    }
    if(prev)b.idx(prev[0],prev[1],row[1],row[0])
    prev=row
   }
 }
 const swag=(offset,width,drop,depth)=>{
   const fold=(t,q)=>{
    const x=offset+t*width*(1+.074*q)
    const d=drop*(1-t*t)
    return [x,y+h+.12-d*(1-q),depth-.09*q-.046*sin(47*q+3.271*t)]
   }
   for(let j=0;j<22;j++){
    const q=j/22,Q=(j+1)/22,c=j<2?0xdf943e:0xf9b754
    for(let i=0;i<34;i++){
      const a=i/17-1,t=(i+1)/17-1
      patch(fold(a,q),fold(a,Q),fold(t,Q),fold(t,q),c,DAMASK,
        .82+.192*sin(47*q+3.271*t))
      if(!j)pipe(fold(a,q),fold(t,q),.032,0xf7c676,BRONZE,4,.032,1,false)
    }
   }
 }
 yield
 swag(-6.31,3.317,3.002,67.67)
 swag(6.31,3.317,3.002,67.67)
 yield
 swag(0,5.86,3.283,67.461)
 for(let i=0;i<37;i++)box((i-18)*.445,y+.029,67.863,.382,.026,.041,0xffc582,GLOW)
 // The lyre and leaves above the curtain read in silhouette from the boxes.
 const g=18.319
 box(0,g,66.551,4.197,2.514,.474,0x462514,ROSE)
 for(let s of sides){
  let prev
  for(let j=0;j<14;j++){
   const t=j/13,q=[s*(.164+.914*t+.427*sin(1.628*PI*t)),g-.641+t*1.471,66.081]
   if(prev)pipe(prev,q,.067,0xeac685,BRONZE,7)
   prev=q
   const u=[s*(.633+t*1.904),g-.842+t*1.051,66.177]
   pipe(u,add(u,[s*.399,.016,.069]),.127,0xddad64,GOLD,6,.011)
   if(j%2===0)pipe(u,add(u,[-s*.197,.336,.031]),.082,BRASS,GOLD,5,.012)
  }
 }
 for(let j=-3;j<=3;j++)post(j*.106,66.085,g-.539,g+.566,.016,BRASS,GOLD,5)
 box(0,g+.577,66.081,1.286,.067,.116,BRASS,GOLD)
 box(0,g-.58,66.081,.876,.086,.116,BRASS,GOLD)
}
// Suspended dome with a luminous centre and three overlapping series of
// scallops. Each petal sweeps to a curved return and a real shadow joint.
// The outside ring is clipped just inside the four roof trusses.
const crownZ=52.627,crownW=16.747
const leaves=[
 [12,4.55,6.397,1.618,22.938,.695,0],
 [10,6.138,9.594,2.209,23.626,.909,PI/10],
 [10,9.379,13.611,3.027,24.817,1.187,0]
]
function canopy(b,j,eco){
 const {box,patch,pipe,post}=b
 if(j===0){
   box(0,26.598,50.142,33.579,1.278,36.534,0x985f22,GOLD)
   for(let i=0;i<7;i++){
    const x=(i-3)*4.53
    const length=18.94+.061*x*x
    b.band([x,32.745],[x,32.745+length*.5],25.752,25.941,.048,0x9d5f2a,BRONZE)
   }
 }
 const [n,inner,shoulder,bow,y,rise,offset]=leaves[j]
 const nc=eco?9:15,nr=eco?3:4
 for(let i=0;i<n;i++){
   const angle=i*tau/n+offset
   const profile=(u,r)=>{
     const t=2*u-1,a=angle+t*PI/n
     const w=sqrt(max(0,1.-t*t))
     const reach=min(shoulder+bow*w,crownW/max(.001,abs(cos(a))),
      (sin(a)>0?14.4:20.272)/max(.001,abs(sin(a))))
     const s=mix(inner,reach,r)
     return [s*cos(a),y+rise*(.21+.531*w*w-.401*r*r),crownZ+s*sin(a)]
   }
   for(let q=0;q<nc;q++){
    const u=q/nc,v=(q+1)/nc
    for(let l=0;l<nr;l++){
      const s=l/nr,t=(l+1)/nr
      const a=profile(u,s),p=profile(v,s),d=profile(u,t),e=profile(v,t)
      const shade=(u,r)=>.441+.636*r+.18*sin(PI*u)
      const vector=(u,r)=>{
        const Du=sub(profile(min(1,u+.009),r),profile(max(0,u-.009),r))
        const Dr=sub(profile(u,r+.012),profile(u,r-.012))
        return unit(cross(Du,Dr))
      }
      patch(a,p,e,d,j===0?0xe49b4b:j===1?0xebaa50:0xf0aa47,GILT,
       [shade(u,s),shade(v,s),shade(v,t),shade(u,t)],
       [vector(u,s),vector(v,s),vector(v,t),vector(u,t)])
    }
    const A=profile(u,1),B=profile(v,1)
    patch(A,B,add(B,[0,1.223,0]),add(A,[0,1.223,0]),0x794216,GOLD,[.751,.751,.145,.145])
    pipe(A,B,.031,0xffc864,BRONZE,4,.031,1,false)
   }
   const [x,h,z]=profile(.5,.829)
   post(x,z,h-.089,h,.132,0x563520,BRONZE,6)
   post(x,z,h-.109,h-.082,.091,0xffd597,GLOW,9)
 }
}
function centerDome(b){
 const {post,patch,pipe}=b,n=64
 const p=(t,w)=>[w*5.042*cos(t),22.229-.474*w*w,crownZ+w*5.042*sin(t)]
 for(let j=0;j<n;j++){
   const a=tau*j/n,f=tau*(j+1)/n
   for(let i=0;i<5;i++){
     const q=i/5,Q=(i+1)/5
     patch(p(a,Q),p(f,Q),p(f,q),i?p(a,q):null,0xfff5df,PEARL)
   }
   const A=p(a,1),B=p(f,1)
   patch(A,B,add(B,[0,1.514,0]),add(A,[0,1.514,0]),0xc78441,GOLD)
   pipe(A,B,.061,0xe6a553,BRONZE,5,.061,1,false)
   pipe(add(A,[0,-.054,0]),add(B,[0,-.054,0]),.023,0xffdfa8,GLOW,4,.023,1,false)
 }
 post(0,crownZ,21.944,22.377,.501,0xd4a558,GOLD,24)
}
function pitBand(b){
 const {box,patch,pipe,post}=b
 box(0,-1.884,64.831,32.1,.155,5.34,0x241d1c,ROSE)
 box(0,-1.018,66.437,32.1,1.656,.163,0x211c21,ROSE)
 const low=-1.791
 for(let j=0;j<3;j++){
   const n=16-j*3
   for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*1.282,z=63.233+.96*j+.011*x*x
    if(z>65.521)continue
    const t=-x*.036
    box(x,low+.414,z,.403,.071,.392,0x19151c,0,t)
    box(x+.186*sin(t),low+.697,z+.19,.392,.471,.039,0x221719,0,t)
    post(x,z,low,low+.424,.024,0x94887a,BRONZE,5)
    const X=x-.133,Z=z+.318
    post(X,Z,low+.011,low+.987,.014,0x855b35,BRONZE,5)
    box(X,low+1.034,Z,.548,.36,.032,0x251714,0,t,1,-.56)
    box(X,low+1.046,Z-.027,.484,.315,.013,0xf9e9bd,0,t,1,-.56)
    for(let m=-2;m<3;m++)box(X,low+1.051+m*.043,Z-.036-m*.026,.394,.01,.008,0x684c44,0,t,1,-.56)
   }
 }
 for(let j=0;j<4;j++){
  const x=8.869+.873*j,z=65.571-.097*j
  post(x,z,low,low+.367,.061,0x3f281c,BRONZE,6)
  post(x,z,low+.327,low+.95,.172,0xc47b35,BRONZE,12,.369)
  post(x,z,low+.946,low+1,.392,0x352019,BRONZE,12)
  post(x,z,low+1,low+1.024,.372,0xf1dbc1,STONE,12)
 }
 for(let j=0;j<5;j++){
  const x=-8.134-.892*j,z=65.229-.061*j
  post(x,z,low,low+.278,.027,BRASS,BRONZE,6)
  post(x,z,low+.281,low+.749,.29,0x9e5326,ROSE,10,.336)
  post(x,z,low+.749,low+1.092,.289,0xb16b27,ROSE,10,.145)
  pipe([x,low+.849,z],[x-.217,low+1.771,z+.024],.079,0x372419,ROSE,7,.025)
 }
 box(0,low+.153,65.761,1.517,.33,.91,0x4e3324,ROSE)
 box(0,low+1.451,65.406,.986,.533,.089,0x1e1921,0,0,1,.631)
 box(0,low+1.47,65.359,.783,.49,.034,0xe4d2a5,0,0,1,.631)
}
// The continuous lobby balustrades alone have over 84k triangles.
// Yield after complete flights, rails and rows of gold fabric, always
// preserving triangle order. k.add appends each slice to the same material
// page. A canceled stage never publishes a partial theatre.
function stageSlices(k,stages,material,draw,m,stock){
 return function startSections(){
    const b=batch(k,material),parts=draw(b,k,m,stock)
    function operaSection(){
      const part=parts.next()
      b.done()
      if(!part.done)stages(operaSection)
    }
    operaSection()
 }
}
function auditorium(k,m,stages){
 const fixed=fn=>function architecture(){
  const b=batch(k,m.house);fn(b);b.done()
 }
 stages(fixed(stageFloor),fixed(pitBand),stageSlices(k,stages,m.house,curtain),
  ...tiers.map((q,i)=>fixed(b=>tier(b,q,i))),
  ...leaves.map((q,j)=>fixed(b=>canopy(b,j,k.eco))),fixed(centerDome),
  ...Array.from({length:12},(_,j)=>function pendants(){
    const b=batch(k,m.house),a=j*PI/6,r=j%3?1.016:1.269,lamps=[]
    chandelier(b,lamps,9.71*cos(a),16.887-1.313*sin(a),crownZ+7.854*sin(a),r,24.406,k.eco,j*1.493)
    if(j===0)chandelier(b,lamps,0,21.204,crownZ,1.929,22.175,k.eco)
    if(j%3===2)chandelier(b,lamps,3.732*cos(a),21.257,crownZ+3.732*sin(a),.817,22.24,k.eco,j*1.331)
    b.done();glints(k,m,2,lamps)
  }),function audience(){deckRows(k,m,stages)})
}

function ensemble(k,m,stock){
 const stages=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 const foyer=fn=>function operaLobby(){
   const b=batch(k,m.foyer);fn(b,k,m,stock);b.done()
 }
 stages(
   function captions(){type(k,m)},
   foyer(groundwork),foyer(entrance),foyer(ticketWall),foyer(access),
   stageSlices(k,stages,m.foyer,balconies,m,stock),stageSlices(k,stages,m.foyer,stairs),foyer(merchGala),
   ...lobbyLights.map(([x,y,z,r],j)=>function starbursts(){
     const b=batch(k,m.foyer),spots=[]
     chandelier(b,spots,x,y,z,r,28.391,k.eco,j*1.73)
     b.done();glints(k,m,1,spots)
   }),
   function house(){auditorium(k,m,stages)}
 )
}
function build(k,stock){
 k.group(0,0,0,PI,()=>{
   const m=finishes(k)
   views.set(k.parent,viewState(k))
   ensemble(k,m,stock)
 })
}
// The four apertures project to two pairs of frustum gates. Test each
// bank of chairs and its audience together against the aperture, including
// a generous margin for heads, arms, screen jitter and the thickness of
// the bronze jambs. The resulting test costs no additional scene draws.
const views=new WeakMap(),sections=new WeakMap()
function viewState(k){
 const T=k.T,cam=k.camera,proj=new T.Matrix4(),frame=k.frame().clone()
 const frustum=new T.Frustum(),gates=[]
 const volume=(x,y,z,X,Y,Z)=>new T.Box3(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z))
 for(const s of sides)for(const level of lobbyLevels){
  const x=doors*s
  gates.push(volume(x-1.493,level-.172,back-.491,x+1.493,level+2.802,back+.523))
 }
 return {cam,frame,proj,gates,frustum,rooms:null,foyer:volume(-24,-1,5,24,31,33)}
}
function through(b,x,h,z,gates){
 if(z>back-.747)return true
 const t0=(back-z)/(b.z1-z),t1=(back-z)/(b.z0-z)
 const a=min(mix(x,b.x0,t0),mix(x,b.x0,t1)),c=max(mix(x,b.x1,t0),mix(x,b.x1,t1))
 const y=min(mix(h,b.y0,t0),mix(h,b.y0,t1)),v=max(mix(h,b.y1,t0),mix(h,b.y1,t1))
 for(const gate of gates){
  if(gate.pass&&a<=gate.max.x&&c>=gate.min.x&&y<=gate.max.y&&v>=gate.min.y)return true
 }
 return false
}
function prepareView(group,eye,site){
 const state=views.get(group)
 if(!state)return
 if(!state.rooms){
   const rooms=state.rooms=[[],[],[]]
   for(const mesh of group.children){
     const code=mesh.material?.userData?.lincolnOpera||mesh.userData.carnegie||0
     if(code>0)rooms[code].push(mesh)
   }
 }
 const [u,x]=site.toLocal(eye.x,eye.z),z=-u-FACADE,h=eye.y-site.Y-GRADE
 const {cam,frame,proj,gates,frustum}=state
 const active=cam?.isPerspectiveCamera
 let foyer=z<70&&h<34.3&&abs(x)<153
 let hall=(z>16.062&&z<69.762&&abs(x)<23.86&&h<27.5)||
  (z>6.987&&z<31.8&&abs(x)<23.83&&h<17.862)
 if(hall&&active){
  cam.updateMatrixWorld()
  proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(frame)
  frustum.setFromProjectionMatrix(proj)
  if(z<back-.747){
    let seen=false
    for(const gate of gates){
     gate.pass=frustum.intersectsBox(gate)
     if(gate.pass)seen=true
    }
    hall=seen
  }else if(z>back+1.3)foyer=frustum.intersectsBox(state.foyer)
 }
 for(const mesh of state.rooms[1])mesh.visible=foyer
 for(const mesh of state.rooms[2]){
   const seats=sections.get(mesh)
   mesh.visible=hall&&(!seats||!active||through(seats,x,h,z,gates))
   if(mesh.visible&&seats&&seats.far&&mesh.isInstancedMesh&&mesh.userData.lincolnSeats){
    const d=max(0,seats.x0-x,x-seats.x1,seats.y0-h,h-seats.y1,seats.z0-z,z-seats.z1)
    if(d>16.5)mesh.geometry=seats.far
    else if(d<14.8)mesh.geometry=seats.near
   }
 }
}
// The central stretch of the front Grand Tier row is kept clear above.
// Derive the chair from the actual row and share the curved tier height.
const [rowX,rowY,rowZ]=rowSeats(tiers[1],0)[0]
const [seatX,seatZ]=toSite(rowX,rowZ+houseZ)
const gateZ=rowZ+houseZ+.921
const seat={site:'lincoln',name:'Metropolitan Opera House',x:seatX,z:seatZ,eye:GRADE+rowY+1.214,
 yaw:-half+rowX/(stage-rowZ-houseZ),pitch:-.044,fov:62,
 gate:[...toSite(rowX,gateZ),GRADE+upperRake(tiers[1],rowX,gateZ)]}
window.LincolnOpera={seat,walk,block,build,prepareView,stair,toSite,routes,lifts,lobbyLevels,tiers,concertPosters}
})()
