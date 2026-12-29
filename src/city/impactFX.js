'use strict'
// Cosmetic effects only. All contact positions, speeds (m/s) and surface
// heights come from the vehicle solver. The two batches stay in world
// coordinates and never participate in collision, picking or shadow maps.
;(()=>{
const {sin,cos,abs,min,max,hypot,sqrt,floor}=Math
const clamp=v=>min(1,max(0,v))
const ramp=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const solid=new Set(['kerb','wall','car','bus','parked','trailer','lamp','bin'])
const GRIT=0,PAINT=1,GLASS=2,METAL=3,SPARK=4,PAPER=5
const hub=.354,track=.829,axle=1.46
function atlas(T,eco){
 // A single filtered alpha tile. Feathered tyre shoulders and three
 // grooves occupy the lower half. The upper half is suspended grit.
 const w=64,h=eco?64:128,p=new Uint8Array(4*w*h)
 p.fill(255)
 let r=2181821
 // The thin ribs are continuous along the tread. Compute their
 // cross-section once and vary the transfer of grit down each strip.
 const print=new Float32Array(64)
 for(let x=0;x<w;x++){
   const a=abs((x-31.5)/32)
   print[x]=255*(.402+.532*ramp(.018,.088,min(a,abs(a-.436))))*(1-ramp(.684,.967,a))
 }
 for(let i=0;i<4096;i++){
   r=(Math.imul(r,1664525)+1013904223)>>>0
   p[4*i+3]=print[i%64]*(.71+.29*(r/4294967296))
 }
 if(!eco)for(let y=0;y<64;y++)for(let x=0;x<w;x++){
   const u=(x-31.5)/32,v=(y-31.5)/32,d=u*u+v*v
   const j=(y+64)*w+x
   r=(Math.imul(r,1664525)+1013904223)>>>0
   p[4*j+3]=d>=.94?0:255*(.94-d)**2*(.764+.112*sin(11*u+5*v)+.13*cos(8*v-u*2)+.087*r/4294967296)
 }
 const m=new T.DataTexture(p,w,h,T.RGBAFormat)
 m.name='GT · scuffed tread and grit'
 m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter
 m.generateMipmaps=true;m.needsUpdate=true
 return m
}
window.CityImpactFX=function(k,s){
 const {T}=k,eco=!!k.eco
 const stats={calls:0,triangles:0,debris:0,glass:0,sparks:0,dust:0,marks:0,bursts:0}
 const pieces=eco?42:84,strips=eco?80:160,puffs=eco?0:24
 let group,hard,soft,map,ready=false,disposed=false
 let bits,marks,dust,colours,tires
 let born=0,trail=0,haze=0,clock=0,lastId,until=0
 const cooldown=new Map()
 let scuff=0,powder=0,sliding=false,seed=84731
 function random(){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   return seed/4294967296
 }
 function page(name,n,layer){
   const mat=layer?new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,
      depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.3,polygonOffsetUnits:-1}):
      new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   if(!layer)k.inMotion?.(mat)
   mat.forceSinglePass=true
   const g=new T.BufferGeometry(),index=new Uint16Array(n*6)
   for(let i=0;i<n;i++){
     const a=i*4,j=i*6
     index[j]=a;index[j+1]=a+1;index[j+2]=a+2
     index[j+3]=a;index[j+4]=a+2;index[j+5]=a+3
   }
   g.setIndex(new T.BufferAttribute(index,1))
   g.boundingSphere=new T.Sphere(new T.Vector3(),layer?72:34)
   const buffer=(id,width)=>{
     const a=new T.BufferAttribute(new Float32Array(n*4*width),width)
     a.setUsage(T.DynamicDrawUsage)
     g.setAttribute(id,a)
     return a
   }
   const xyz=buffer('position',3),rgb=buffer('color',layer?4:3),uv=layer&&buffer('uv',2)
   const mesh=new T.Mesh(g,mat)
   mesh.name='GT · '+name;mesh.matrixAutoUpdate=false
   mesh.visible=false;mesh.raycast=()=>{}
   group.add(mesh)
   return {mesh,xyz,rgb,uv}
 }
 function setup(){
   group=new T.Group()
   group.name='Touring / road contact effects'
   group.matrixAutoUpdate=false
   const rows=n=>Array.from({length:n},()=>({end:0}))
   bits=rows(pieces);marks=rows(strips);dust=rows(puffs);tires=rows(4)
   // Glass catches flashes of sky. Paint comes from the teal fastback.
   colours=[0x6f6557,0x0b5560,0xc7e3e6,0xabb1b3,0xffb457,
            0xac9881,0x175262,0x779e9e,0x5c6568,0xffd792,0xae2423,
            0xf5f0df,0xb1986b,0xe7e3cf,0x964534,0x8ca2b2].map(v=>new T.Color(v))
   map=atlas(T,eco)
   hard=page('lens, paint and stone',pieces,false)
   soft=page('tyre traces and dust',strips+puffs,true)
   if(k.prepare?.swap)k.prepare.swap(group,()=>{group.visible=true;ready=true},()=>!disposed)
   else ready=true
 }
 function commit(batch,count){
   const {mesh,xyz,rgb,uv}=batch
   mesh.visible=count>0
   mesh.geometry.setDrawRange(0,count*6)
   if(!count)return
   mesh.geometry.boundingSphere.center.set(s.x,s.y,s.z)
   xyz.needsUpdate=rgb.needsUpdate=true
   if(uv)uv.needsUpdate=true
   stats.calls++;stats.triangles+=2*count
 }
 function floorAt(x,z){
   const y=s.roadHeight(x,z)
   return Number.isFinite(y)?y:s.y
 }
 function cloud(x,y,z,vx,vz,r,strength){
   if(eco)return
   const p=dust[haze++%puffs]
   p.x=x;p.y=y;p.z=z;p.vx=vx;p.vz=vz;p.vy=.164+.394*random()
   p.r=r*(.74+.44*random());p.a=strength
   p.life=.55+.48*random();p.angle=random()*6.28;p.spin=random()-.5
   p.end=clock+p.life;until=max(until,p.end)
 }
 // Street hardware shares the fixed chip ring. A torn shoe sheds hot
 // flecks close to the pavement. Wrappers exit over a crumpling rim,
 // travel with the bin and flutter as they lose speed.
 function curbBits(e,strength){
   const bin=e.kind==='bin',nx=-e.nx,nz=-e.nz
   // A torn basket can spill wrappers. A closed compactor or an
   // intact recycle lid only sheds grit from the point of impact.
   const style=bin?k.world?.motion?.f?.binType?.(e.x,e.z):undefined
   const open=bin&&style!==4&&(style!==2&&style!==3||e.normalSpeed>=4.36)
   const amount=Math.round((!bin?10+strength*17:open?5+strength*6:3+strength*3)*(eco?.55:1))
   for(let i=0;i<amount;i++){
     const p=bits[born++%pieces]
     const spark=!bin&&i%3===0
     const paper=open&&style!==2&&(style===3||i%4!==2)
     const type=paper?PAPER:spark?SPARK:i%4===1?GRIT:METAL
     const side=(i%2?1:-1)*(.19+random())
     const across=side*(.69+random()*(bin?2.41:5.12))
     const forward=(bin?1.93:1.35)+strength*(bin?4.21:5.24)+random()*1.37
     p.x=e.x-nz*side*.17;p.z=e.z+nx*side*.17
     p.ground=floorAt(p.x,p.z);p.run=0
     p.y=p.ground+(open?.91+random()*.16:.149+random()*.24)
     p.vx=forward*nx-across*nz;p.vz=forward*nz+across*nx
     p.vy=.61+random()*(paper?3.15:spark?3.91:2.39)
     p.type=type;p.colour=colours[paper?11+i%5:type+(random()<.43?5:0)]
     p.size=(.65+.66*random())*(paper?.115:spark?.009:.039)
     p.facet=.58+.38*random();p.drag=paper?1.91:spark?2.28:.343
     p.angle=random()*6.28;p.spin=side*(6+random()*16)
     p.tilt=random()*3.14;p.tumble=6+random()*15
     p.life=spark?.106+.167*random():1.34+1.61*random()+strength
     p.end=clock+p.life;p.rest=false;until=max(until,p.end)
   }
   if(!eco)cloud(e.x,floorAt(e.x,e.z)+.134,e.z,nx*.401,nz*.401,.85,.12+.12*strength)
 }
 // Scatter primarily along the struck surface. The impulse normal
 // points back toward the car. Nothing is emitted behind the wall.
 function scatter(e,strength,scrape,secondary=false){
   const kerb=e.kind==='kerb'
   const nx=e.nx,nz=e.nz,tx=-nz,tz=nx
   const travel=min(32,e.speed||0)*(s.speed<0?-1:1)
   const tangent=secondary?0:travel*(s.fx*tx+s.fz*tz)+(s.drift||0)*(s.fx*tz-s.fz*tx)
   const along=e.along||0,side=e.side||0
   const damage=secondary?strength:s.damage?.[(along>.45?0:along<-.45?4:2)+(side>0?1:0)]||0
   const severe=!kerb&&!scrape&&(secondary||abs(along)>.48)&&e.normalSpeed>=10.5
   const amount=scrape?1:Math.round((kerb?3+8*strength:5+30*strength+damage*5)*(eco?.5:1))
   for(let i=0;i<amount;i++){
     const p=bits[born++%pieces],f=random()
     const spark=scrape&&!kerb&&abs(tangent)>7&&random()<.376
     const type=kerb?GRIT:spark?SPARK:f<.19?GRIT:severe&&f<.43?GLASS:f<.74?PAINT:METAL
     const sign=random()<.5?-1:1
     const shift=sign*random()*(scrape?.087:kerb?.2:.358)
     const inset=scrape?.007:.029
     p.x=e.x+tx*shift+nx*inset;p.z=e.z+tz*shift+nz*inset
     p.ground=floorAt(p.x,p.z);p.run=0
     p.y=p.ground+(kerb?.046:max(.058,min(1.05,e.y-p.ground+(random()-.5)*.16)))
     const out=(.19+random()*.88)*(scrape?.23:1+strength*1.51)
     const across=sign*(.55+random()*(kerb?1.79:2.26+5.11*strength))+tangent*(scrape?.114:.26)
     p.vx=out*nx+across*tx;p.vz=out*nz+across*tz
     p.vy=.43+random()*(kerb?.83+strength:.71+strength*3.834)
     p.type=type;p.colour=colours[type===GLASS&&along<-.52&&i%3?10:type+(random()<.43?5:0)]
     p.size=(.59+.86*random())*(type===GRIT?.023:type===GLASS?.035:type===SPARK?.0097:.041)
     p.facet=.43+.439*random();p.drag=type===PAINT?1.16:type===SPARK?2.26:.281
     p.angle=random()*6.28;p.spin=sign*(8+random()*18)
     p.tilt=random()*3.14;p.tumble=9+random()*21
     p.life=spark?.096+.103*random():.87+1.36*random()+strength*.82
     p.end=clock+p.life;p.rest=false;until=max(until,p.end)
   }
   if(!eco&&scrape&&born%3===0)cloud(e.x,e.y-.106,e.z,nx*.217,nz*.217,.353,.183)
   if(!eco&&!scrape){
     const n=1+floor(strength*4)
     const y=floorAt(e.x,e.z)+.13
     for(let i=0;i<n;i++){
       const d=(random()-.5)*1.72
       cloud(e.x+tx*d+nx*.13,y,e.z+tz*d+nz*.13,nx*.56+tx*d*1.77,nz*.56+tz*d*1.77,
           .53+strength*.68,.16+.176*strength)
     }
   }
 }
 // A second crash further along the row has its own world-space point.
 // Read the shared history without consuming events needed by audio.
 let lastOther=0
 function secondaryHits(){
   const rows=k.world?.motion?.v?.collisionHistory
   if(!rows?.length||rows[0].id===lastOther)return
   const before=lastOther
   lastOther=rows[0].id
   for(let i=0;i<rows.length;i++){
     const e=rows[i]
     if(e.id===before)break
     if(e.age>.22||e.normalSpeed<2.6||(e.x-s.x)**2+(e.z-s.z)**2>48*48||
         !Number.isFinite(e.x+e.y+e.z+e.nx+e.nz+e.normalSpeed))continue
     const strength=.88*ramp(1.8,15,e.normalSpeed)
     if(e.kind==='lamp'||e.kind==='bin')curbBits(e,strength)
     else scatter(e,strength,false,true)
     stats.bursts++
   }
 }
 function contact(dt){
   const e=s.impact
   if(!e||!solid.has(e.kind)||!Number.isFinite(e.x+e.y+e.z+e.nx+e.nz+e.normalSpeed)){
     scuff=0
     return
   }
   const v=e.normalSpeed,kerb=e.kind==='kerb'
   if(e.id!==lastId){
     lastId=e.id
     // A kerb strike followed by a separate parked car impact within
     // the same tenth of a second should still shed both materials.
     if((e.age||0)<=.24&&v>(kerb?1.76:2.6)&&clock>=(cooldown.get(e.kind)||0)){
       const level=ramp(kerb?1.2:2.1,kerb?8:17.5,v)
       if(e.kind==='lamp'||e.kind==='bin')curbBits(e,level)
       else scatter(e,level,false)
       cooldown.set(e.kind,clock+(kerb?.18:.136))
       stats.bursts++
     }
   }
   if(s.scrape>.07&&abs(s.speed)>1.39&&(e.x-s.x)**2+(e.z-s.z)**2<12.25){
     scuff+=dt*(4+25*s.scrape)*(eco?.5:1)
     while(scuff>=1){
       scatter(e,.17+.26*s.scrape,true)
       scuff--
     }
   }else scuff=0
 }
 // Project each tyre centre with the same YXZ chassis rotation as the
 // suspension. Conform both strip edges separately, including uphill.
 function rubber(dt){
   // A broadside slide can have almost no forward velocity.
   const speed=hypot(s.speed,s.drift||0),slip=ramp(.17,.95,s.slip||0)*ramp(2.6,9,speed)
   if(slip<.013){
     if(sliding)for(const t of tires)t.active=false
     sliding=false;powder=0
     return
   }
   sliding=true
   const cp=cos(s.pitch||0),sp=sin(s.pitch||0),cr=cos(s.roll||0),sr=sin(s.roll||0)
   if(!eco)powder+=dt*(1+slip*12)
   for(let i=0;i<4;i++){
     const front=i<2,t=tires[i]
     if(front&&(eco||slip<.48)){t.active=false;continue}
     const lateral=i%2?track:-track,height=hub+(s.suspension?.[i]||0)
     const r=lateral*cr-height*sr,b=(front?-axle:axle)*cp+(lateral*sr+height*cr)*sp
     const x=s.x-s.fz*r-s.fx*b,z=s.z+s.fx*r-s.fz*b
     if(!front&&powder>=1){
       const lead=-s.speed*.091,side=r*.415-((s.drift||0)-axle*(s.spin||0))*.109
       cloud(x,floorAt(x,z)+.102,z,s.fx*lead-s.fz*side,s.fz*lead+s.fx*side,
         .317+slip*.393,.139+slip*.246)
     }
     const dx=x-t.x,dz=z-t.z,d2=dx*dx+dz*dz
     if(t.active&&d2<(eco?.16:.0784))continue
     const width=(front?.106:.127)*(.94+.094*random())
     const continued=t.active&&d2<4.1
     const l=continued?width/sqrt(d2):0
     let u=continued?-dz*l:-s.fz*width,v=continued?dx*l:s.fx*width
     if(u*s.fz-v*s.fx>0){u=-u;v=-v}
     const ly=floorAt(x-u,z-v)+.009,ry=floorAt(x+u,z+v)+.009
     const a=slip*(front?.284:.558)*(.826+.174*random())
     if(continued&&abs(ly-t.ly)<.33&&abs(ry-t.ry)<.33&&t.u*u+t.v*v>0){
       const m=marks[trail++%strips]
       m.lx=t.x-t.u;m.ly=t.ly;m.lz=t.z-t.v;m.rx=t.x+t.u;m.ry=t.ry;m.rz=t.z+t.v
       m.x=x;m.z=z;m.u=u;m.v=v;m.h=ly;m.k=ry
       m.start=t.a;m.a=a;m.end=clock+11;until=max(until,m.end)
     }
     t.x=x;t.z=z;t.u=u;t.v=v;t.ly=ly;t.ry=ry;t.active=true;t.a=continued?a:0
   }
   if(powder>=1)powder--
 }
 function tickChip(p,dt){
   // Split only the ballistic part. A long display frame must not
   // bury a fast fleck below the asphalt or launch it up a grade.
   const steps=dt>.042?3:dt>.022?2:1,h=dt/steps
   for(let j=0;j<steps;j++){
     const drag=1/(1+h*p.drag)
     p.vx*=drag;p.vz*=drag
     if(p.type===PAPER){
       const w=sin(p.tilt)*h*2.8
       p.vx+=w*cos(p.angle);p.vz+=w*sin(p.angle)
       p.vy=max(-2.13-.62*cos(p.tilt),p.vy)
     }
     p.x+=p.vx*h;p.z+=p.vz*h;p.y+=p.vy*h-4.905*h*h;p.vy-=9.81*h
     p.angle+=p.spin*h;p.tilt+=p.tumble*h
     p.run+=h*(abs(p.vx)+abs(p.vz))
     if(p.y>p.ground+.244&&p.run<.632)continue
     p.ground=floorAt(p.x,p.z);p.run=0
     const y=p.ground+p.size*.32+.006
     if(p.y>=y)continue
     p.y=y
     if(p.type===SPARK){p.end=clock;break}
     p.vx*=.561;p.vz*=.561;p.vy=abs(p.vy)*(p.type===GLASS?.334:.238)
     p.spin*=.35;p.tumble*=.34
     if(p.vy<.386){
       p.rest=true;p.tilt=.02;p.y=p.ground+.008
       break
     }
   }
 }
 function debris(dt,day){
   const {xyz,rgb}=hard
   const eye=k.camera?.position||k.eye||s
   const dir=k.sun?.position,target=k.sun?.target?.position
   const a=dir&&target?dir.x-target.x:.36,b=dir&&target?dir.y-target.y:.76,c=dir&&target?dir.z-target.z:-.55
   const sun=1/max(.001,hypot(a,b,c)),sx=a*sun,sy=b*sun,sz=c*sun
   let count=0
   stats.glass=stats.sparks=0
   for(let i=0;i<pieces;i++){
     const p=bits[i]
     if(p.end<=clock)continue
     if(!p.rest)tickChip(p,dt)
     if(p.end<=clock)continue
     const {x,y,z,colour,type}=p
     const spark=type===SPARK
     if(type===GLASS)stats.glass++
     if(spark)stats.sparks++
     const f=clamp((p.end-clock)/(spark?p.life:.384))
     const r=p.size*(spark?1:f)
     const co=cos(p.angle),si=sin(p.angle),ct=cos(p.tilt),st=sin(p.tilt)
     const length=spark?.016*f:r,span=spark?r:r*p.facet
     const u=spark?p.vx*length:co*r,v=spark?p.vy*length:0,w=spark?p.vz*length:si*r
     const du=-si*ct*span,dv=st*span,dw=co*ct*span
     const j=count++*4
     xyz.setXYZ(j,x-.66*u-.39*du,y-.66*v-.39*dv,z-.66*w-.39*dw)
     xyz.setXYZ(j+1,x+.63*u-.23*du,y+.63*v-.23*dv,z+.63*w-.23*dw)
     xyz.setXYZ(j+2,x+.34*u+.33*du,y+.34*v+.33*dv,z+.34*w+.33*dw)
     xyz.setXYZ(j+3,x-.32*u+.42*du,y-.32*v+.42*dv,z-.32*w+.42*dw)
     const nx=si*st,ny=ct,nz=-co*st
     const lambert=abs(nx*sx+ny*sy+nz*sz)
     let light=spark?4.14*f:(.115+.885*day)*(.481+lambert*.843)
     if(type===GLASS||type===METAL||type===PAINT){
       // A tight glint follows the rotating facet and the camera.
       const dx=eye.x-x,dy=eye.y-y,dz=eye.z-z
       const r=1/max(.01,hypot(dx,dy,dz))
       const h=abs(nx*(sx+dx*r)+ny*(sy+dy*r)+nz*(sz+dz*r))
       const h2=h*h/max(.01,2+2*(sx*dx+sy*dy+sz*dz)*r)
       light+=day*ramp(.921,.998,h2)*(type===GLASS?4.72:2.67)
     }
     const R=colour.r*light,G=colour.g*light,B=colour.b*light
     rgb.setXYZ(j,R*.41,G*.41,B*.41);rgb.setXYZ(j+1,R,G,B)
     rgb.setXYZ(j+2,R*1.17,G*1.17,B*1.17);rgb.setXYZ(j+3,R*.726,G*.726,B*.726)
   }
   stats.debris=count;commit(hard,count)
 }
 function overlay(dt,day){
   const {xyz,rgb,uv}=soft
   const high=eco?.958:.479
   let count=0
   for(let i=0;i<strips;i++){
     const m=marks[i]
     if(m.end<=clock)continue
     const d=(m.x-s.x)**2+(m.z-s.z)**2
     const f=ramp(0,2.65,m.end-clock)*(1-ramp(1296,4624,d))
     if(f<.006)continue
     const j=count++*4
     xyz.setXYZ(j,m.lx,m.ly,m.lz);xyz.setXYZ(j+1,m.rx,m.ry,m.rz)
     xyz.setXYZ(j+2,m.x+m.u,m.k,m.z+m.v);xyz.setXYZ(j+3,m.x-m.u,m.h,m.z-m.v)
     uv.setXY(j,0,.012);uv.setXY(j+1,1,.012);uv.setXY(j+2,1,high);uv.setXY(j+3,0,high)
     const a=m.start*f,b=m.a*f
     rgb.setXYZW(j,.004,.004,.005,a);rgb.setXYZW(j+1,.004,.004,.005,a)
     rgb.setXYZW(j+2,.004,.004,.005,b);rgb.setXYZW(j+3,.004,.004,.005,b)
   }
   stats.marks=count
   if(!eco){
     const q=k.camera?.matrixWorld?.elements,L=.128+.872*day
     for(let i=0;i<puffs;i++){
       const p=dust[i]
       if(p.end<=clock)continue
       const f=clamp(1-(p.end-clock)/p.life)
       p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt
       p.vx*=1-dt*1.12;p.vz*=1-dt*1.12
       const a=p.a*ramp(0,.078,f)*(1-f)**1.85
       if(a<.003)continue
       const r=p.r*(.33+.93*f),u=r*cos(p.angle),v=r*sin(p.angle)
       const j=count++*4
       for(let l=0;l<4;l++){
         const left=l===0||l===3?-1:1,up=l<2?-1:1
         const dx=u*left-.73*v*up,dy=v*left+.73*u*up
         const x=q?dx*q[0]+dy*q[4]:dx,y=q?dx*q[1]+dy*q[5]:dy,z=q?dx*q[2]+dy*q[6]:0
         xyz.setXYZ(j+l,p.x+x,p.y+y,p.z+z)
         uv.setXY(j+l,left<0?0:1,up<0?.51:.994)
         rgb.setXYZW(j+l,.514*L,.469*L,.406*L,a)
       }
     }
   }
   stats.dust=count-stats.marks;commit(soft,count)
 }
 function hide(){
   if(group?.parent)group.removeFromParent()
   if(stats.calls){
     stats.calls=stats.triangles=stats.marks=stats.dust=stats.glass=stats.sparks=stats.debris=0
     hard.mesh.visible=soft.mesh.visible=false
   }
 }
 function update(dt){
   if(disposed)return
   if(!Number.isFinite(dt)||dt<=0)return
   if(!group)setup()
   dt=min(.1,dt);clock+=dt
   secondaryHits()
   if(s.impact)contact(dt)
   else scuff=0
   if(sliding||s.slip>.17)rubber(dt)
   if(clock>=until){hide();return}
   const day=clamp(k.lens?.day?.value??1)
   stats.calls=stats.triangles=0
   debris(dt,day)
   overlay(dt,day)
   if(stats.calls&&ready){
     if(!group.parent)k.scene.add(group)
   }else if(group.parent)group.removeFromParent()
 }
 function reset(){
   hide()
   clock=until=born=trail=haze=powder=scuff=0
   lastOther=k.world?.motion?.v?.collisionHistory?.[0]?.id||0
   cooldown.clear()
   stats.bursts=0;lastId=s.impact?.id;sliding=false
   if(!group)return
   for(const list of [bits,marks,dust])for(const item of list)item.end=0
   for(const t of tires)t.active=false
 }
 function dispose(){
   if(disposed)return
   reset()
   disposed=true
   if(!group)return
   for(const b of [hard,soft]){
     b.mesh.geometry.dispose();b.mesh.material.dispose()
   }
   map.dispose()
 }
 return {update,reset,dispose,stats,prime(){if(!group&&!disposed)setup()}}
}
})()
