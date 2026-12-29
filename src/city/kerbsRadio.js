// Conservatory Water · racing the pond model. Distances are metres, heading
// is camera yaw (north through east). One state feeds hull, wakes and lens.
;(()=>{
'use strict'
const {abs,atan2,cos,exp,hypot,min,max,PI,round,sin,sqrt}=Math
const A=.06274657313916,C=cos(A),S=sin(A),X=-496.387862262764,Z=-5127.843787827747
const call=new WeakMap(),clamp=(q,a=-1,b=1)=>max(a,min(b,q)),smooth=x=>(x=clamp(x,0),x*x*(3-2*x))
const turn=a=>atan2(sin(a),cos(a)),ease=(a,b,h)=>a+(b-a)*(1-exp(-h))
const xy=(u,v)=>({x:X+C*u+S*v,z:Z+C*v-S*u})
const deck=xy(-47,-1263.107),mooring=xy(-51.475,-1263.107)
const returnPose={...deck,y:15.467,yaw:-1.59726,pitch:-.181,fov:57,label:'Kerbs Boathouse'}
const course=[[-70,-1263.107],[-87,-1298],[-63,-1300],[-72,-1240],[-83,-1213],[-98,-1258]]
const gates=course.map(([u,v],i)=>{
   const a=xy(u,v),b=i?xy(...course[i-1]):mooring
   const r=hypot(a.x-b.x,a.z-b.z),dx=(a.x-b.x)/r,dz=(a.z-b.z)/r
   const bead=d=>({x:a.x-d*dz,z:a.z+d*dx})
   return {...a,dx,dz,marks:[bead(-4.275),bead(4.275)]}
})
// Separate practice courses so idle yachts can be drawn in a few instanced
// batches. Tangents drive the rudder, main sheet and heel on each ellipse.
const club=[
  [-58.85,-1290.25,5.94,12.85,.115,5.11,.851],[-92.1,-1288.4,8.91,17.58,-.093,1.33,.996],
  [-75.61,-1313.47,10.78,9.01,.109,2.75,.781],[-80.84,-1261.75,9.35,8.76,.106,3.34,.84],
  [-63.28,-1232.38,8.62,15.22,-.097,4.36,.911],[-92.62,-1236.12,7.63,14.02,.108,1.76,.74],
  [-75.69,-1208.83,9.96,8.1,.101,.44,.876]
]
const wind=t=>-2.568+.168*sin(.133*t)+.078*sin(.417*t+1.23)+.04*sin(1.18*t)
function plan(a){
   return clamp(.19+(PI-abs(a))*.451,.093,1.424)
}
function controls(k){
 if(call.has(k))return call.get(k)
 const fleet=Array.from({length:club.length+1},()=>({x:0,y:13.495,z:0,a:0,heel:0,boom:0,rudder:0,pitch:0,speed:0,scale:1}))
 const vessel=fleet[0],T=k.T
 const uniforms=T?{sailPos:{value:fleet.map(()=>new T.Vector4())},sailSet:{value:fleet.map(()=>new T.Vector4())},sailTrack:{value:Array.from({length:10},()=>new T.Vector4())}}:null
 const radio={board,step,cancel,ready,near,changeView,returnPose,vessel,uniforms,fleet,gates,present,active:false,station:0,laps:0}
 let edges=null,stamp=-1000,sight=-1.63,view=0,elapsed=0,omega=0,assist=0,courseA=0,trim=0,tack=1,won=-10
 let wakeNext=0
 function trail(reset=false){
   const t=uniforms?.sailTrack.value
   if(!t)return
   const b=vessel
   t[0].set(b.x+.257*sin(b.a),b.z-.257*cos(b.a),elapsed,b.speed)
   if(reset||elapsed>=wakeNext){
      for(let i=t.length-1;i>0;i--)t[i].copy(t[reset?0:i-1])
      wakeNext=elapsed+.354
   }
 }
 function ready(){
   if(edges)return true
   const ring=window.CityPonds?.kerbsRing?.()
   if(!ring?.length)return false
   edges=ring.map(([x,z],i)=>{
      const p=ring[(i+1)%ring.length]
      const dx=p[0]-x,dz=p[1]-z,len=1/(dx*dx+dz*dz)
      return {x,z,dx,dz,len}
   })
   return true
 }
 function near(x,y,z){
   if(radio.active||abs(y-returnPose.y)>.696||abs(x-deck.x)>6||abs(z-deck.z)>3)return null
   const u=(x-deck.x)*C-(z-deck.z)*S,v=(x-deck.x)*S+(z-deck.z)*C
   return u>=-2.65&&u<=4.41&&abs(v)<=1.53&&ready()?'Model yacht · Conservatory Water':null
 }
 function board(){
   if(!ready())return false
   elapsed=omega=assist=trim=view=0;tack=-1;won=-10
   radio.station=radio.laps=0
   radio.active=true
   Object.assign(vessel,mooring,{a:-PI*.5-A,speed:.44,heel:0,boom:-.943,rudder:0,scale:1})
   sight=vessel.a
   trail(true)
   stamp=-1000
   present()
   return true
 }
 function cancel(){
   radio.active=false;stamp=-1000;present()
   return returnPose
 }
 function changeView(){view=1-view;sight=vessel.a;return view}
 function present(){
   const t=k.time?.value||0,b=vessel
   if(stamp===t&&!radio.active)return
   stamp=t
   if(!radio.active){
      b.x=mooring.x+.16*cos(t*.91);b.z=mooring.z+.053*sin(1.15*t)
      b.a=-PI*.5-A+.048*sin(t*.77)
      b.boom=-.924+.068*sin(2.33*t);b.rudder=b.speed=0;b.heel=.026*cos(3.14*t)
   }
   const flow=wind(t)
   for(let i=0;i<fleet.length;i++){
      const p=fleet[i]
      if(i){
         const [u,v,rx,rz,w,start,scale]=club[i-1]
         const a=t*w+start,dx=-rx*w*sin(a),dz=rz*w*cos(a),x=u+rx*cos(a),z=v+rz*sin(a)
         p.x=X+C*x+S*z;p.z=Z+C*z-S*x
         p.a=atan2(dx,-dz)-A;p.speed=hypot(dx,dz);p.scale=scale
         const theta=turn(flow-p.a),push=sin(theta)
         p.boom=clamp(4*push)*plan(theta)
         p.rudder=.16*w/(.045+p.speed*p.speed)
         p.heel=.147*push+.02*cos(3.811*t+i)
      }
      p.y=13.495+(.007*sin(4.21*t+i)+.0032*cos(7.732*t+2.618*i))*p.scale
      p.pitch=.022*sin(2.96*t+i)+.012*cos(5.48*t+i)+.014*p.speed
      if(uniforms){
        uniforms.sailPos.value[i].set(p.x,p.z,sin(p.a),-cos(p.a))
        uniforms.sailSet.value[i].set(p.boom,p.scale,p.speed,p.heel)
      }
   }
 }
 // An inward impulse prevents the keel, not the eye, from ever crossing
 // the parapet. Deflect the bow so a release of both keys always frees it.
 function repel(dx,dz,r,other=false){
    const b=vessel,d2=dx*dx+dz*dz
    if(d2>=r*r)return
    const d=sqrt(max(1e-10,d2)),u=dx/d,v=dz/d
    b.x+=u*(r-d);b.z+=v*(r-d)
    const h=sin(b.a)*u-cos(b.a)*v
    if(h<(other?.31:.064)){
       const diff=turn(atan2(u,-v)-b.a)
       courseA=b.a+diff-clamp(diff*1.6)*.941
       if(assist<=0)b.speed*=.47
       assist=max(assist,other?.68:1.39)
    }
 }
 function fence(){
    const b=vessel
    for(let j=0;j<edges.length;j++){
       const w=edges[j],x=b.x-w.x,z=b.z-w.z
       const d=clamp((x*w.dx+z*w.dz)*w.len,0)
       repel(x-d*w.dx,z-d*w.dz,2.982)
    }
    const x=b.x-deck.x,z=b.z-deck.z
    const u=x*C-z*S,v=x*S+z*C
    if(abs(u)<6&&abs(v)<3){
       const dx=u-clamp(u,-2.615,4.42),dz=v-clamp(v,-1.19,1.19)
       repel(dx*C+dz*S,dz*C-dx*S,1.597)
    }
    for(let i=1;i<fleet.length;i++){
       const p=fleet[i]
       repel(b.x-p.x,b.z-p.z,.645+.622*p.scale,true)
    }
    for(const g of gates)for(const p of g.marks)repel(b.x-p.x,b.z-p.z,.696,true)
 }
 function sail(dt,r,s){
    const b=vessel,flow=wind(k.time?.value||0),speed=b.speed
    elapsed+=dt;assist=max(0,assist-dt)
    const turnA=turn(flow-b.a),theta=abs(turnA),push=sin(turnA)
    if(abs(push)>.14)tack=push<0?-1:1
    const noGo=smooth((theta-2.399)/.638)
    // The rudder retains a little authority at low speeds. As the model
    // loses way in irons a backed jib gently helps finish the tack.
    const tackAid=!r&&speed<.46?.643*noGo*tack:0
    const rescue=clamp(turn(courseA-b.a)*3.27,-1.66,1.66)
    const hand=r*(.87+.434*min(1.51,speed))+tackAid
    omega=ease(omega,assist>0?rescue+hand*.235:hand,dt*5.82)
    b.rudder=ease(b.rudder,-.5*r,dt*7.22)
    b.a+=omega*dt
    trim=ease(trim,s,dt*3.2)
    // Easing the stick sets the main and jib for the apparent wind.
    // Sheet in to point higher, ease out on a run. Spill excess pressure.
    const ideal=plan(turnA),sheet=clamp(ideal-.39*trim,.072,1.486)
    b.boom=ease(b.boom,tack*sheet,dt*4.57)
    const spill=abs(abs(b.boom)-ideal-.08*cos(theta))
    const lift=(1-noGo)*(.65+.44*abs(push))*(1-.816*spill)
    const pressure=lift*(1.624+.22*sin(elapsed*.594)+.085*cos(elapsed*1.132))
    b.heel=ease(b.heel,push*pressure*.15+.052*omega,dt*5.8)
    b.speed=ease(speed,max(.115,pressure*(1-.167*abs(omega))),dt*(speed<pressure?.64:1.06))
    const drift=.056*lift
    b.x+=dt*(b.speed*sin(b.a)+drift*sin(flow))
    b.z-=dt*(b.speed*cos(b.a)+drift*cos(flow))
    fence();trail()
    const g=gates[radio.station],u=b.x-g.x,v=b.z-g.z
    if(abs(u*g.dx+v*g.dz)<.755&&abs(v*g.dx-u*g.dz)<4.219){
       won=elapsed
       if(++radio.station===gates.length){radio.laps++;radio.station=0}
    }
    sight+=turn(b.a-sight)*(1-exp(-dt*4.14))
 }
 function step(dt,keys={}){
    if(!radio.active)return {...returnPose,exit:true}
    const b=vessel,t=clamp(+dt||0,0,.45),n=max(1,Math.ceil(t*45)),r=clamp(+keys.rudder||0),s=clamp(+keys.sheet||0)
    present()
    for(let i=0;i<n;i++)sail(t/n,r,s)
    present()
    const g=gates[radio.station],u=g.x-b.x,v=g.z-b.z
    const dir=turn(atan2(u,-v)-b.a),q=round(hypot(u,v))
    const target=(abs(dir)<.146?'Ahead':abs(dir)>2.75?'Astern':dir<0?'Port':'Starboard')+' '+q+' m'
    const tag=elapsed-won<1.65?(radio.station?'Clear · ':'Lap '+radio.laps+' · '):''
    const label=tag+'Gate '+(radio.station+1)+'/'+gates.length+' · '+target
    if(view){
       const dx=b.x-deck.x,dz=b.z-deck.z,d=hypot(dx,dz)
       return {...returnPose,yaw:atan2(dx,-dz),pitch:-atan2(1.358,d),fov:clamp(750/(d+6),12,52),label}
    }
    const x=b.x-sin(sight)*2.697,z=b.z+cos(sight)*2.697
    return {x,y:14.437+.009*sin(elapsed*2.6),z,yaw:sight,pitch:-.133,fov:53,label}
 }
 call.set(k,radio);present()
 return radio
}
 // Enough near detail to see the hull heel and the sails spill in their
 // own reflection. The scene-depth pass handles distant buildings and trees.
 controls.ripple=hdr=>`
 {
    bool useScreen=true;
    if(range<128.){
      for(int j=0;j<8;j++){
        vec4 ship=sailPos[j],rig=sailSet[j];
        vec2 q=(site-ship.xy)/rig.y;
        if(dot(q,q)>256.)continue;
        vec2 f=ship.zw,side=vec2(-f.y,f.x);
        float s=-dot(q,f),a=abs(dot(q,side)),v=rig.z;
        if(j==0&&v>.075&&dot(q,q)<55.){
           // The user can throw the helm over, so a straight painted wake
           // would sweep sideways over the pond. Interpolate pressure along
           // the curved, time-stamped path of the bow instead.
           float ripple=0.,bestD=96.;
           vec4 u=sailTrack[0];
           for(int sampleIndex=1;sampleIndex<10;sampleIndex++){
              vec4 b=sailTrack[sampleIndex];
              vec2 a0=site-u.xy,w0=b.xy-u.xy;
              float amount=clamp(dot(a0,w0)/max(dot(w0,w0),.000001),0.,1.);
              vec2 path=mix(u.zw,b.zw,amount);
              float age=max(0.,sailTrack[0].z-path.x);
              float rangeSq=dot(a0-w0*amount,a0-w0*amount);
              if(rangeSq>=bestD){u=b;continue;}
              bestD=rangeSq;
              float wave=smoothstep(.0,.245,age)*(1.-smoothstep(.43,2.991,age))*smoothstep(.14,1.49,path.y);
              float track=length(a0-w0*amount)-(.087+.281*path.y*age);
              float phase=108.*track+6.02*rough.r+9.67*fine.b+3.51*age;
              float crest=.5+.5*sin(phase);
              float edge=1.-smoothstep(.014,.092+.061*age,abs(track)+.061*fine.r);
              float rim=edge*(.19+.38*crest+.46*pow(crest,5.));
              ripple=wave*rim;
              u=b;
           }
           ripple*=clamp(.81+rough.a+fine.r*.991,.28,1.34);
           outRGB+=light*(vec3(.077,.095,.085)*ripple);
           if(ripple>.11)useScreen=false;
        }
        if(abs(s)<5.8&&a<2.3){
          float contact=1.-smoothstep(.058,.306,length(vec2(s*.376,a)));
          float age=max(0.,s+.4);
          float w=a-age*.291-.067;
          float crest=sin(58.*w+2.48*rough.r+3.31*fine.g+1.7*s-.34*t);
          float trace=(1.-smoothstep(.04,.197+.013*age,abs(w)))*smoothstep(0.,.58,age)
                      *(1.-smoothstep(.4,5.8,age))*min(1.,.73*v);
          float foam=trace*(.43+.57*crest)*(.79+.6*rough.g);
          outRGB=outRGB*(1.-.55*contact)+light*(.074*foam+trace*.013)*(j==0?.286:1.);
          if(contact>.1||trace>.16)useScreen=false;
        }
        vec2 loom=side*sin(rig.x)-f*cos(rig.x);
        vec2 n=vec2(-loom.y,loom.x);
        float slopeY=dot(n,side)*rig.w;
        float den=dot(D.xz,n)-D.y*slopeY;
        float l=-dot(q,n)/(abs(den)<.001?.001:den);
        if(abs(den)>.001&&l>0.&&l<16.){
          float h=l*D.y;
          float d=dot(q+l*D.xz-side*h*rig.w,loom);
          float cloth=max(.031,.59-.336*h);
          float uv=max(max(.191-h,h-1.559),max(-d,d-cloth));
          float mast=max(abs(d)-.009,max(.015-h,h-1.63));
          float feather=.011+.00057*range;
          float visible=1.-smoothstep(-feather,feather,min(uv,mast));
          if(visible>.01){
             vec3 dye=j==0?vec3(.671,.111,.034):vec3(.053,.095,.134);
             vec3 sail=h>1.22||h<.237||d<.014?dye:vec3(.97,.886,.727);
             outRGB=mix(outRGB,sail*(.135+.37*light),visible*(.37+.61*fresnel));
             useScreen=false;
          }
        }
      }
    }
    ${hdr?'if(useScreen)pondCoverage=12.+clamp((D.y-eye.y)*36.,-1.9,1.9);':''}
 }
 `
window.KerbsRadio=controls
})()
