// Eleven Madison Park. The two vestibule walls and three window bays
// opened for this room live in the North Building in chelseaWest.js.
;(()=>{
'use strict'
const {PI,sin,cos,atan2,abs,min,max,hypot,floor,round,ceil,sqrt}=Math,H=PI/2,Tau=2*PI,S=[-1,1]
const clamp=t=>max(0,min(1,t)),soft=t=>(t=clamp(t),t*t*(3-2*t))
const base=12.646,west=-5.683,back=-27.374,side=10.573,east=19.302,pitch=8.24525,bays=[-6.594625,-14.839875,-23.085125]
const tableX=-1.379,tableZ=-9.673,plateX=tableX,plateZ=tableZ+.323
const x0=-57.9495,z0=18.9625
const ink=0x191817,dusk=0x3d3028,walnut=0x773d1a,burl=0xaa6036,saddle=0xbd6832,coffee=0x57331c,
   bronze=0x87623c,brass=0xcba158,gold=0xecc681,steel=0xb8b5a8,linen=0xfaf6ee,plaster=0xeee5d9,
   pure=0xfffdfa,milk=0xf9e8c5,navy=0x122635,grass=0x41621d,pea=0x71923a,grape=0x663277
const plain=0,timber=1,metal=2,velvet=3,light=4,marble=5,stone=6,cloth=7,art=8,liquid=9,
   door=10,glass=11,ceiling=12,plate=13,leaf=14,solar=15,cloche=16,toast=17,cocoa=18
const groupData=new WeakMap(),people=[],blocks=[],tables=[],lights=[],seats=[]
const actor=(x,z,a,h=0,role='clerk')=>people.push([x,z,base,a,h,role])
const mark=(x,z,w,d,p=.169,a=0)=>blocks.push([x,z,w*.5+p,d*.5+p,cos(a),sin(a),p])
const lamp=(x,z,r,gain,c=1)=>lights.push([x,z,r,gain,c])

// The arcades are measured in the North Building's frame. Transfer the
// floor and the matching collision test together as soon as you enter.
function shell(x,z){
   if(z>-.328)return z<.861&&abs(x)<1.247
   if(z> -2.626)return abs(x)<3.538
   if(z<back-.146||x<west-.171)return false
   return x<side+.208||x<east+.243&&z> -14.793
}
function inside(u,v){return shell(u-x0,v-z0)}
function walk(x,z){if(shell(x,z))return base}
function block(x,z){
   if(!shell(x,z))return false
   if(z> -2.626)return abs(x)>.912
   if(z> -2.862&&abs(x)>.966||z<back+.217||x<west+.19)return true
   if(z< -14.417&&x>side-.217||z< -14.387&&x>side-.031)return true
   if(x>east-.37)return true
   for(const [u,v,w,d,c,s] of blocks){
      const X=x-u,Z=z-v
      if(abs(X*c-Z*s)<w&&abs(Z*c+X*s)<d)return true
   }
   return false
}
const seat={site:'madisonDining',name:'Eleven Madison Park',x:tableX,z:tableZ+.879,
   gate:[tableX+1.196,tableZ+.813,base],eye:base+1.234,pitch:-.596,yaw:0,fov:62}
const dishes=['Romanesco · masa & coriander','Truffle bread · morel butter','Maitake · seitan & spinach','Chocolate pretzels · vermouth']
const service=new WeakMap()
function tray(k){
   const owner=k.shared||k
   if(!service.has(owner)){
      const data={prev:-1,course:-1,stamp:-10}
      const action={label:'',trigger(){
         const t=k.time?.value||0
         if(t-data.stamp<1.21)return false
         data.prev=data.course
         data.course=(data.course+1)%(dishes.length+1)
         if(data.course===dishes.length)data.course=-1
         data.stamp=t
         return true
      }}
      service.set(owner,{data,action})
   }
   return service.get(owner)
}
function stop(k,x,z,eye,yaw,pitch){
   // The seated camera looks down -Z. A glance away from the plate
   // immediately restores the standard stand-up action, including mid-pour.
   if(cos(yaw+.063435)<.862||pitch>-.224||pitch< -1.124)return null
   const {data,action}=tray(k)
   const i=data.course
   action.label=i<0?'Serve · '+dishes[0]:i===3?'Chocolate pretzels · cover the plate':dishes[i]+' · next course'
   return action
}
function monitor(group,eye,site){
   const d=groupData.get(group)
   if(!d)return
   const [x,z]=site.toLocal(eye.x,eye.z),h=eye.y-base
   const a=soft((3.841-abs(z+.179))/1.908)*soft((2.68-abs(x))/1.457)*soft((1.992-abs(h-1.555))/.843)
   const {course,prev,stamp}=d.data,t=d.k.time?.value||0,elapsed=t-stamp
   // Shield each change of plate. The covered course switches only
   // after the polished dome has touched the table.
   const old=elapsed<.547
   const rise=old?(prev<0?0:1-soft(elapsed/.547)):(course<0?0:soft((elapsed-.62)/.611))
   d.motion.value.set(a,rise,old?prev:course,elapsed)
   const active=h>-.28&&h<6&&abs(x-tableX)<5.728&&abs(z-tableZ)<6.272
   const which=old?prev:course
   if(d.visible!==active||d.dish!==which){
      d.visible=active;d.dish=which
      for(const o of group.children){
         const id=o.userData.koreaShop
         if(id===622)o.visible=active
         else if(id>622&&id<627)o.visible=active&&(id-623===which)
      }
   }
}
function plan(){
   // Two top rows flank the tall blossom vase. Leave the central axis
   // uninterrupted all the way to the large green painting.
   function table(x,z,a,n,kind,linen=true,guests=[]){
      tables.push({x,z,a,n,kind,linen})
      const r=kind===1?.712:kind===2?.784:.84
      mark(x,z,kind===1?1.038:1.112,1.127,.188,a)
      for(let j=0;j<n;j++){
         const b=a+j*Tau/n,u=x+r*sin(b),v=z+r*cos(b)
         const fixed=j===0&&(kind===1||kind===2)
         if(!fixed){
            seats.push([u,v,b,kind===3?.688:.474,kind===3?saddle:kind===2?0xac7659:0x84614b])
            mark(u,v,.532,.53,.187,b)
         }
         if(guests.includes(j))actor(u,v,b+PI,.465,'diner')
      }
      lamp(x,z,1.28,.38)
   }
   for(let i=0;i<8;i++)table(-4.345,-7.019-2.331*i,-H,2,1,true,[[],[0,1],[],[0],[],[0,1],[],[0]][i])
   for(let t of S){
      const x=t<0?tableX:4.349
      for(let j=0;j<3;j++){
         const z=tableZ-j*3.351
         table(x,z,0,j===0&&t<0?2:4,0,true,t>0&&j===0?[1,2]:t<0&&j===1?[0,2]:[])
      }
      table(x,-20.094,PI,2,2,true,t<0?[0,1]:[])
      table(x,-23.244,0,2,2,true,t>0?[0]:[])
      mark(x,-21.669,3.367,1.962)
      for(let z of [-20.895,-22.426])lamp(x,z,1.672,.52)
   }
   for(let j=0;j<3;j++)table(8.431,-17.378-3.532*j,H,2,1,true,j===0?[0,1]:[])
   mark(-5.107,-15.006,.942,18.044)
   mark(9.264,-20.977,1.162,10.659)
   mark(1.484,-26.344,4.913,1.942)
   mark(-3.834,-26.858,3.506,.836)
   mark(7.293,-26.792,5.491,.799)
   mark(5.916,-13.617,4.122,.938)
   mark(9.052,-14.098,3.055,.914)
   mark(-3.249,-4.253,3.714,1.217)
   mark(3.841,-4.048,3.177,1.068)
   mark(14.379,-3.964,7.282,1.342)
   mark(18.379,-9.287,1.63,9.107)
   mark(15.79,-9.398,.913,7.233)
   mark(16.644,-13.056,2.392,.419)
   for(let i=0;i<7;i++){
      const z=-6.215-i*1.042
      seats.push([14.823,z,-H,.717,saddle])
      mark(14.823,z,.539,.548)
      if(i===1||i===2||i===5)actor(14.823,z,H,.718,'diner')
   }
   for(let z of [-6.438,-8.522,-10.606,-12.69])lamp(17.1,z,2.947,.925)
   for(let i=0;i<2;i++){
      const x=8.411+3.059*i
      table(x,-8.153,.258,2,0,false,i?[0]:[])
      table(x,-11.887,-.173,2,0,false,[])
   }
   actor(3.225,-3.148,PI+.779,0,'register')
   actor(16.943,-10.427,-H)
   actor(17.079,-7.822,-H+.237)
   actor(5.032,-12.659,H+.62)
   actor(-2.868,-25.218,.479)
   actor(7.069,-20.299,1.866)
   for(let [x,z] of [[1.48,-25.93],[3.542,-4.211],[-3.691,-4.226],[6.545,-13.495]])lamp(x,z,2.39,.851)
   for(let i=0;i<3;i++)for(let x of [-3.64,1.47,6.62])lamp(x,bays[i],4.268,.917,2)
}
plan()

// Four compact channels hold ground contact, lamps, cool skylight and
// the table shadows cast by the west windows. No captured scene textures.
function floorLight(k,phase){
   const {T}=k,S=k.eco?9:15,W=S*26,H=S*29
   const bytes=new Uint8Array(W*H*4),map=new T.DataTexture(bytes,W,H,T.RGBAFormat)
   map.name='Madison · light fields'
   map.minFilter=map.magFilter=T.LinearFilter
   function stamp(x,z,w,d,r,gain,c){
      const X=(6+x)*S,Z=(28+z)*S
      const lo=max(0,floor(X-S*(w+r))),hi=min(W,ceil(X+S*(w+r)))
      const bottom=max(0,floor(Z-S*(d+r))),top=min(H,ceil(Z+S*(d+r)))
      for(let j=bottom;j<top;j++){
         const b=max(0,abs(j+.5-Z)/S-d)
         for(let i=lo;i<hi;i++){
            const a=max(0,abs(i+.5-X)/S-w),h=4*(W*j+i)+c
            const v=1-clamp(hypot(a,b)/r)
            bytes[h]=max(bytes[h],round(255*gain*(c&&c!==3?v*(1.58-.58*v):v*v)))
         }
      }
   }
   for(let j=0;j<blocks.length;j+=37)phase(function tableShadow(){
      for(const [x,z,w,d,c,s,p] of blocks.slice(j,j+37)){
         const a=max(.034,w*abs(c)+d*abs(s)-p-.041),b=max(.034,d*abs(c)+w*abs(s)-p-.041)
         stamp(x,z,a,b,.671,.89,0)
         stamp(x+1.183,z-.536,a,b,.277,.92,3)
      }
   })
   for(let j=0;j<lights.length;j+=6)phase(function reflected(){
      for(const [x,z,r,g,c] of lights.slice(j,j+6))stamp(x,z,.034,.052,r,g,c)
   })
   phase(function edges(){
      for(let [x,z,w,d] of [[-5.62,-14.815,.144,12.213],[1.94,-27.162,7.277,.12],
        [10.362,-21.021,.17,6.425],[6.77,-2.766,9,.162],[14.597,-14.468,5,.179]]){
         stamp(x,z,w,d,1.131,.917,0)
      }
      map.needsUpdate=true
   })
   return map
}
function shader(k,b,motion,map){
   const {T}=k,m=new T.MeshBasicMaterial({fog:false,toneMapped:false})
   m.userData.noShadow=true
   m.name='Eleven Madison Park · Deco dining room'
   const room=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,base,b.z).invert()
   m.customProgramCacheKey=()=> 'madison-dining-1'
   m.onBeforeCompile=g=>{
      g.uniforms.empRoom={value:room}
      g.uniforms.empLight={value:map}
      g.uniforms.empPose=motion
      const common=`
         varying vec3 eX,eN;
         varying vec2 eUV,eType;
         varying float ePhase;
         uniform mat4 empRoom;
         uniform vec4 empPose;
         uniform sampler2D empLight;
      `
      g.vertexShader=common+'attribute vec2 kwItem;\n'+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 B=empRoom*modelMatrix*instanceMatrix;
         mat3 R=mat3(B);
         vec3 L=max(vec3(.0000001),vec3(dot(R[0],R[0]),dot(R[1],R[1]),dot(R[2],R[2])));
         eX=(B*vec4(position,1.)).xyz;
         eN=normalize(R*(normal/L));
         eUV=uv;eType=kwItem;
         ePhase=fract(dot(B[3].xyz,vec3(.447,.801,.317)));
         if(kwItem.x==10.){
            float side=kwItem.y;
            vec2 hinge=vec2(1.017*side,.011);
            float a=side*empPose.x*1.54;
            mat2 T=mat2(cos(a),sin(a),-sin(a),cos(a));
            eX.xz=hinge+T*(eX.xz-hinge);
            eN.xz=T*eN.xz;
            transformed=transpose(R)*(eX-B[3].xyz)/L;
         }
         if(kwItem.x==16.){
            float t=empPose.y;
            eX+=vec3(.537*t*t,.351*t+.102*sin(3.1416*t),-.326*t*t);
            transformed=transpose(R)*(eX-B[3].xyz)/L;
            if(t>.814)transformed=vec3(0.);
         }
         if(kwItem.y>=99.5&&abs(kwItem.y-100.-empPose.z)>.1)transformed=vec3(0.);
      `)
      g.fragmentShader=common+`
         float empRand(vec2 p){
            vec3 n=fract(p.xyx*vec3(.137,.3821,.252));
            n+=dot(n,n.zxy+36.863);
            return fract((n.x+n.y)*n.z);
         }
         float empWeft(vec2 p){
            vec2 a=floor(p),s=fract(p);s=s*s*(3.-2.*s);
            return mix(mix(empRand(a),empRand(a+vec2(1,0)),s.x),
                       mix(empRand(a+vec2(0,1)),empRand(a+vec2(1)),s.x),s.y);
         }
         float empWindow(vec2 p,float r){
            float q=p.x+14.839875;
            float x=abs(mod(q+4.122625,8.24525)-4.122625);
            float jamb=min(3.21-x,11.49-abs(q));
            float frame=min(jamb,min(p.y-1.623,5.838-p.y));
            float vertical=abs(mod(x+.55,1.1)-.55)-.035;
            float horizontal=abs(p.y-4.317)-.044;
            return smoothstep(-r,r,frame)*(.17+.83*smoothstep(-r,r,min(vertical,horizontal)));
         }
      `+g.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 x=eX,n=normalize(eN),c=diffuseColor.rgb;
         vec3 eye=(empRoom*vec4(cameraPosition,1.)).xyz;
         vec3 v=normalize(eye-x),r=reflect(-v,n);
         float a=pow(max(0.,1.-abs(dot(n,v))),4.);
         vec4 l=texture2D(empLight,(x.xz+vec2(6.,28.))/vec2(26.,29.));
         float grain=empRand(floor(eUV*vec2(189.,243.)+.13*ePhase));
         float style=floor(eType.x+.5);
         float bar=smoothstep(7.32,11.743,x.x);
         float cover=smoothstep(-6.75,-3.42,x.z);
         float day=(1.-.935*bar)*(1.-.699*cover);
         float u=x.x+5.917;
         float beamLevel=empWindow(x.zy+u*vec2(.464,.514),.018+abs(u)*.0062);
         float dir=max(.12,dot(n,normalize(vec3(-1.,.514,.464))));
         float sun=beamLevel*(1.-l.a*(1.-smoothstep(.083,.64,x.y)))*day*dir;
         float wall=.82+.18*smoothstep(.03,.674,min(x.z+27.42,abs(x.x-10.56)));
         float glow=exp(-1.573*abs(x.y-7.8));
         float edge=1.-.827*l.r*(1.-smoothstep(.043,.67,x.y));
         float face=.685+.154*n.y-.17*n.x-.068*n.z;
         vec3 room=vec3(1.,.752,.488)*(.467+.515*l.g+.116*bar+.08*glow)*face;
         room+=vec3(.621,.755,.866)*day*(.276+.413*l.b+.396*exp(-.144*max(.1,u)))*face;
         room+=vec3(1.,.883,.631)*(1.334*sun);
         // Tone the bright north-facing linen and the light bouncing from
         // the dish into the setting. Approximate contact under the plate.
         if(style==7.||style==13.)room*=.778;
         if(style==7.&&abs(x.y-.766)<.011){
            float dst=length(x.xz-vec2(-1.379,-9.35));
            float rim=smoothstep(.149,.217,dst);
            room*=.72+.28*rim;
         }
         float polish=.004;
         float surface=.897+.103*grain;
         float bright=pow(max(0.,dot(r,normalize(vec3(-.391,.912,.14)))),25.);
         float enamel=pow(max(0.,dot(r,normalize(vec3(-.341,.813,-.265)))),61.);
         float reflectSun=0.;
         if(r.x<-.036&&u>0.)reflectSun=empWindow(x.zy-r.zy*(u/r.x),.26)*day;
         if(style==0.){
            c*=.962+.072*empWeft(vec2(x.x+x.z,x.y)*5.37);
         }else if(style==1.){
            vec2 p=vec2(x.x+x.z,x.y);
            float fine=sin(216.*p.x+.9*sin(21.*p.y)+2.1*sin(17.*p.x+3.33*p.y+ePhase));
            float knot=empWeft(vec2(p.x*23.,p.y*1.64));
            c*=.762+.086*fine+.352*knot;
            polish=.147;
         }else if(style==2.||style==10.||style==16.){
            float f=.612+.369*cos(r.y*4.11+r.z*3.)+.073*grain;
            c*=f+.437*reflectSun;
            polish=style==16.?.897:.522;
         }else if(style==3.){
            c*=.812+.184*grain+.28*a;
            polish=.05;
         }else if(style==4.){
            c*=1.458;
         }else if(style==5.||style==6.){
            vec2 p=abs(n.y)>.61?x.xz:vec2(x.x+x.z,x.y);
            float f=empWeft(p*2.36)+.274*empWeft(p*17.3)+.081*grain;
            float vein=1.-smoothstep(.0,.038,abs(f-.614));
            if(style==5.)c*=.681+.461*f+.396*vein;
            else {
               vec2 uv=fract(p*vec2(.718,.871));
               vec2 joint=min(uv,1.-uv);
               c*=.916+.113*f+.032*vein-.141*(1.-smoothstep(.001,.006,min(joint.x,joint.y)));
               c+=.061*reflectSun;
            }
            polish=style==6.?.179:.213;
         }else if(style==7.){
            c*=.977+.056*grain;
            polish=.009;
         }else if(style==8.){
            vec2 uv=eUV;
            float f=empWeft(uv*vec2(4.6,2.681))+.35*empWeft(uv*vec2(11.,37.));
            float g=empWeft(vec2(uv.x*17.,uv.y*131.+f*1.81));
            c=mix(vec3(.028,.076,.051),vec3(.144,.344,.298),smoothstep(.0,1.27,f));
            c=mix(c,vec3(.094,.163,.207),.81*smoothstep(.294,1.,uv.y));
            c+=vec3(.198,.169,.13)*pow(g,3.);
            c*=.691+.354*grain+.23*empWeft(uv*vec2(73.,14.));
         }else if(style==9.||style==11.){
            float shelf=exp(-16.*abs(mod(x.y-1.196+.281,.561)-.281));
            c*=.624+.462*abs(r.y)+.226*grain;
            if(x.x>18.44)c+=vec3(.742,.377,.083)*shelf;
            polish=style==11.?.714:.315;
         }else if(style==12.){
            float fall=min(3.3-abs(x.x-14.914),4.234-abs(x.z+8.826));
            c*=.891+.102*grain+1.84*exp(-4.*abs(fall))+.733*step(.993,grain);
         }else if(style==13.){
            c*=.968+.053*grain;
            polish=.175;
         }else if(style==14.){
            c*=.756+.321*grain+.15*abs(n.y);
            polish=.011;
         }else if(style==15.){
            c*=.45+.3*grain;
            polish=.251;
         }else if(style==17.||style==18.){
            float crumb=empWeft(x.xz*466.+x.y*174.);
            c*=.734+.199*grain+.382*crumb;
            polish=style==17.?.032:.057;
         }
         vec3 gloss=vec3(.034,.023,.012)+vec3(1.,.886,.681)*(.483*bright+.878*enamel+.369*a+.49*reflectSun);
         outgoingLight=(c*room*surface+gloss*polish)*wall*edge;
         if(style==4.||style==12.)outgoingLight=c*(.957+.196*surface);
         if(x.z>-.409){
            float high=pow(max(0.,dot(r,normalize(vec3(-.444,.719,.753)))),6.);
            float green=clamp(1.-abs(x.y-1.558)*.613,0.,1.);
            vec3 outside=vec3(.104,.172,.133)*green+vec3(.161,.148,.117)*high;
            outgoingLight=mix(outgoingLight,c*.616+(gloss+outside)*polish,.618);
            if(style==5.){
               vec2 p=vec2(x.x+1.213*x.y,x.y)*vec2(1.13,3.387);
               float f=empWeft(p+1.61*empWeft(p*1.13))+.252*empWeft(p*4.61)+.028*grain;
               float vein=1.-smoothstep(.0,.064,abs(f-.459));
               outgoingLight+=vec3(.108,.118,.138)*(vein+.142*f);
            }
         }
         if(style==11.&&x.z< -3.){
            float crest=abs(n.y)>.682?.233:.0;
            outgoingLight=.543*c+gloss*.829+vec3(.212,.167,.093)*crest;
            diffuseColor.a=min(.896,.23+.419*reflectSun+.602*a+.425*bright+crest);
         }
         #include <opaque_fragment>
      `)
   }
   k.inMotion?.(m,'(eType.x==10.&&empPose.x>.001&&empPose.x<.999)||(eType.x==16.&&empPose.y>.001&&empPose.y<.832)')
   return m
}

function shape(form,T,fine){
   if(form==='floret'){
      // Small two-sided petals rise around the snap of each stem.
      const n=fine?19:13,xyz=[],uv=[],ix=[]
      for(let j=0;j<n;j++){
         const a=2.39996*j,f=j/n,b=.347-.157*f
         const X=cos(a),Z=sin(a),h=-.418+.861*f
         const u=X*b,v=Z*b,i=j*4
         xyz.push(u*.27,h-.128,v*.27,u-.186*Z,h+.158,v+.186*X,
            1.379*u,h+.168+.081*sin(j*.793),1.379*v,u+.186*Z,h+.158,v-.186*X)
         uv.push(.5,0,1,.68,.5,1,0,.68)
         ix.push(i,i+1,i+2,i,i+2,i+3)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ix);g.computeVertexNormals()
      g.setIndex(ix.concat(ix.slice().reverse()))
      return g
   }
   if(form==='soft'){
      const n=fine?4:3,g=new T.BoxGeometry(1,1,1,n,n,n)
      const p=g.attributes.position,a=new T.Vector3(),b=new T.Vector3()
      for(let j=0;j<p.count;j++){
         a.fromBufferAttribute(p,j);b.copy(a).clampScalar(-.294,.294)
         a.sub(b).setLength(.206).add(b)
         p.setXYZ(j,a.x,a.y,a.z)
      }
      g.computeVertexNormals()
      return g
   }
   if(form==='fold'){
      // Folded linen with a catenary along each free edge and
      // a longer drop at the four gathered corners.
      const n=fine?9:6,g=new T.BoxGeometry(1,1,1,n,2,n)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++){
         let x=p.getX(j),y=p.getY(j),z=p.getZ(j)
         const f=.5-y,r=(abs(x*z)*4)**3,q=f*(.025+.024*sin(33*(x+z)))
         x*=1+q+.109*r*f
         z*=1+q+.107*r*f
         y-=f*(.294*r+.037*cos(12.63*(x+z)))
         p.setXYZ(j,x,y,z)
      }
      g.computeVertexNormals()
      return g
   }
   if(form==='clove'){
      const g=new T.CylinderGeometry(.512,.467,1,fine?15:9,1,true,-1.819,3.638)
      const p=g.attributes.position
      for(let j=0;j<p.count;j++){
         const f=.5+p.getY(j),z=p.getZ(j)
         p.setY(j,p.getY(j)-f*.571*(1.-max(0,z*1.81))**1.47)
      }
      const ix=Array.from(g.index.array)
      for(let j=0,n=ix.length;j<n;j+=3)ix.push(ix[j+1],ix[j],ix[j+2])
      g.computeVertexNormals();g.setIndex(ix)
      return g
   }
   if(form==='plate')return new T.LatheGeometry([[.001,-.074],[.341,-.074],[.411,.154],[.475,.361],[.5,.404],[.498,.5],[.456,.487],[.406,.28],[.341,.08],[.001,.07]].map(q=>new T.Vector2(...q)),fine?23:15)
   if(form==='dome')return new T.SphereGeometry(.5,fine?26:17,fine?11:7,0,Tau,0,H)
   if(form==='urn')return new T.LatheGeometry([[.09,-.5],[.477,-.417],[.5,-.276],[.291,-.133],[.144,.174],[.203,.422],[.25,.5]].map(q=>new T.Vector2(...q)),fine?14:9)
   if(form==='halo')return new T.TorusGeometry(.467,.033,5,fine?22:14)
   if(form==='oval')return new T.SphereGeometry(.5,fine?14:10,fine?8:5)
   if(form==='tumbler')return new T.LatheGeometry([[.013,-.5],[.5,-.5],[.483,-.427],[.194,-.414],[.05,-.267],[.046,-.078],[.388,.011],[.471,.223],[.39,.493],[.34,.493],[.351,.352]].map(q=>new T.Vector2(...q)),fine?13:8)
   if(form==='drip')return new T.CylinderGeometry(.169,.5,1,fine?11:7)
   if(form==='heart'){
      const points=[]
      for(let i=0;i<=28;i++){
         const t=Tau*i/28
         points.push(new T.Vector3(.41*sin(t),.16*sin(t*3),.269*cos(t)-.147*cos(t*2)))
      }
      return new T.TubeGeometry(new T.CatmullRomCurve3(points.slice(0,-1),true),fine?48:34,.051,6,true)
   }
   return null
}
function kit(k,b){
   const {T}=k,phase=k.phases||((...steps)=>steps.forEach(fn=>fn()))
   const map=floorLight(k,phase),motion={value:new T.Vector4(0,0,-1,19)}
   const m=shader(k,b,motion,map)
   const clear=new T.MeshBasicMaterial({color:0xb4cfca,opacity:.105,depthWrite:false,transparent:true,side:T.DoubleSide})
   clear.userData.noShadow=true
   clear.name='Madison · west glazing'
   const p=window.CityKoreaWay.fixtures(k,{id:620,name:'Madison dining room',geometry:shape},m)
   const stem=m.clone()
   stem.name='Madison · stemware'
   stem.transparent=true;stem.depthWrite=false
   stem.customProgramCacheKey=()=> 'madison-stemware-1'
   stem.onBeforeCompile=m.onBeforeCompile
   const wine=window.CityKoreaWay.fixtures(k,{id:621,name:'Madison · blown glass',geometry:shape},stem)
   const solid=p.item
   p.item=(...args)=>((args[0]==='tumbler'||args[0]==='cup')&&args[8]===glass?wine.item:solid)(...args)
   const kitchen=Array.from({length:5},(_,i)=>window.CityKoreaWay.fixtures(k,{id:622+i,name:'Eleven · '+(i?dishes[i-1]:'dome'),geometry:shape},m))
   const meal={near:p.near,item:(...args)=>kitchen[args[9]>=100?args[9]-99:0].item(...args)}
   p.phase=phase;p.clear=clear;p.meal=meal
   p.soft=(x,y,z,w,h,d,c,t=velvet,a=0,v=0,l=0)=>p.item('soft',x,y,z,w,h,d,c,t,-1,a,v,l)
   p.halo=(x,y,z,w,h,c,t=metal)=>p.item('halo',x,y,z,w,w,h,c,t,-1,0,H)
   p.finish=()=>phase(p.deliver,wine.deliver,...kitchen.map(q=>q.deliver))
   groupData.set(k.parent,{k,data:tray(k).data,motion})
   return p
}
function entry(p){
   const {k,box:B,rod:R,pill:P,item:I,phase,G}=p
   const serp=0x25423f,print=0xc6b998
   phase(function vestibule(){
      B(0,-.104,-1.721,6.899,.212,2.841,0xd0c3ae,stone)
      B(0,.006,-.161,2.244,.023,.681,steel,metal)
      B(0,5.819,-.291,6.942,3.158,.396,0x202b29,glass)
      B(0,3.316,-.212,6.876,1.856,.455,serp,marble)
      B(0,2.604,.036,6.923,.148,.284,0x648078,marble)
      B(0,3.715,.048,6.994,.16,.317,serp,marble)
      B(0,2.422,.152,2.104,.164,.347,print,metal)
      B(0,3.343,.116,3.037,.395,.231,0x42625f,marble)
      for(let j=-4;j<=4;j++)B(.758*j,5.808,-.078,.076,3.121,.207,bronze,metal)
      for(let y of [4.295,5.622,7.343])B(0,y,-.033,6.855,.083,.164,bronze,metal)
      for(let t of S){
         const a=1.447*t,u=2.681*t
         B(3.325*t,1.186,-.219,.262,2.479,.419,serp,marble)
         B(t*2.332,1.202,-.27,2.24,2.412,.296,0x253029,glass)
         B(t*2.329,1.26,-1.322,2.183,2.618,2.337,dusk,timber)
         B(u,1.229,.013,1.23,2.468,.183,print,metal)
         B(u,1.353,.083,1.076,2.027,.084,0x1d2526,glass)
         B(u,1.104,.168,1.137,.037,.034,steel,metal)
         B(t*1.149,1.248,-1.227,.271,2.494,2.571,bronze,metal)
         P(a,1.862,.141,.731,3.76,.658,serp,marble)
         P(a,.153,.151,.778,.302,.729,bronze,metal)
         P(a,3.807,.153,.571,.278,.532,serp,marble)
         P(a,3.972,.164,.371,.17,.345,0x54746c,marble)
         for(let y of [.88,1.496,2.211,3.077,3.662])P(a,y,.139,.752,.018,.666,0x819389,marble)
         for(let j=-2;j<=2;j++)B(a+j*.134,2.058,.431-.036*j*j,.047,3.351,.079,0x46635c,marble)
         // Bronze stile doors rotate toward the recess, with inset smoked glass.
         const D=(x,y,z,w,h,d,c)=>I('box',t*x,y,z,w,h,d,c,door,t)
         D(.514,.248,.021,.992,.486,.138,print)
         D(.513,1.244,.012,.817,1.633,.063,0x243430)
         D(.512,2.213,.022,.992,.242,.134,print)
         D(.508,1.053,.098,.88,.041,.055,steel)
         D(.513,1.067,-.071,.861,.043,.073,steel)
         for(let l of [.058,.958])D(l,1.288,.006,.096,1.722,.147,print)
         for(let l of S)D(.141,1.133,l*.151,.048,.43,.046,steel)
      }
      B(0,2.584,-1.476,2.267,.23,2.836,walnut,timber)
      B(0,2.457,-1.553,1.603,.067,1.332,milk,light)
      // Street plaques and a botanical frieze incised in marine-green stone.
      for(let y of [1.457,1.869,2.293])B(-3.853,y,.227,.448,.307,.084,brass,metal)
      for(let j=0;j<3;j++)P(-3.853+j*.119-.121,1.869,.287,.085,.052,.085,gold,metal,0,H)
      for(let j=0;j<4;j++){
         const x=(j-1.5)*.584
         for(let s of S){
            let u=x,v=3.202
            for(let i=1;i<=6;i++){
               const a=i/6,dx=.193*sin(3.01*a)
               R(u,v,.236,x+s*dx,3.201+a*.27,.236,.009,plaster,metal)
               u=x+s*dx;v=3.201+a*.27
            }
            R(x,3.201,.238,x+s*.22,3.281+.044*(j%2),.238,.008,pure,metal)
         }
         R(x,3.201,.236,x,3.477,.236,.009,milk,metal)
      }
   })
}

function room(p){
   const {k,box:B,rod:R,pill:P,item:I,phase,G}=p
   const trim=0xd7c8b4,greige=0x968578
   function rill(x,z,y,d,w){
      for(let t of S){
         B(x+t*.5*w,y,z,.133,.157,d,plaster)
         B(x+t*.5*w,y-.085,z,.168,.054,d,trim)
         B(x,y+.011,z+t*.5*d,w,.157,.133,plaster)
         B(x,y-.074,z+t*.5*d,w,.054,.168,trim)
      }
   }
   phase(function ballroom(){
      B(2.391,-.111,-14.978,16.72,.222,24.887,0xc2b4a0,stone)
      B(15.0585,-.117,-8.625,8.615,.234,11.994,0x785639,stone)
      B(2.371,8.52,-14.968,16.905,.297,24.886,plaster)
      B(2.38,4.165,-27.48,16.718,8.519,.238,plaster)
      B(10.723,4.232,-21.07,.337,8.635,13.119,plaster)
      B(10.737,6.189,-8.526,.321,4.54,12.118,trim)
      B(2.493,5.37,-2.534,16.506,6.182,.195,trim)
      B(-3.636,1.161,-2.499,5.183,2.335,.218,0x8e7560,timber)
      B(5.955,1.196,-2.51,9.833,2.425,.197,0x8a654f,timber)
      B(0,2.417,-2.658,2.327,.116,.115,bronze,metal)
      for(let t of S){
         B(t*1.126,1.184,-2.671,.115,2.393,.122,bronze,metal)
         B(t*1.064,1.211,-2.219,.082,2.415,1.063,bronze,metal)
         B(t*1.582,1.269,-2.615,.708,2.58,.094,walnut,timber)
         B(t*1.623,1.515,-2.683,.27,.298,.089,brass,metal)
      }
      // Transom from the vestibule. Mahogany frames continue around
      // the host desk and across the dark east and west reveals.
      B(.038,4.831,-2.678,6.973,4.922,.143,walnut,timber)
      B(.049,4.847,-2.799,6.807,4.727,.106,0x665843,glass)
      B(.047,4.829,-2.867,6.698,4.623,.037,0x3e3932,glass)
      for(let j=-4;j<=4;j++){
         B(.055+j*.809,4.864,-2.937,.07,4.667,.114,bronze,metal)
         for(let y of [3.437,5.916])B(.055+j*.809,y,-3.002,.079,.031,.08,brass,metal)
      }
      for(let y of [2.601,3.436,5.916,7.192])B(.05,y,-2.91,6.955,.094,.113,walnut,timber)
      for(let x of [-4.018,4.029,9.757]){
         B(x,4.392,-2.658,.66,7.823,.319,plaster)
         for(let j=0;j<4;j++)B(x+(j-1.5)*.194,4.248,-2.831,.133,8.181,.078,trim)
         B(x,2.112,-2.942,.312,.887,.217,bronze,metal)
         B(x,2.134,-3.061,.273,.743,.117,0xffda8e,light)
      }
      for(let j=0;j<3;j++){
         const z=bays[j]
         for(let x of [-4.431,1.485,7.394]){
            rill(x,z-.148,8.313,7.335,x===1.485?6.246:4.782)
            rill(x,z-.148,8.269,6.962,x===1.485?5.922:4.462)
            for(let t of S)P(x,8.339,z+2.866*t,.151,.081,.151,0xffe1b0,light)
         }
      }
      for(let t of S){
         const x=1.479+t*3.391
         for(let j=0;j<4;j++)B(x+t*.119*j,8.227-.106*j,-14.994,.176,.243,24.707-.03*j,j%2?trim:plaster)
         B(x+t*.191,4.559,-27.196,.627,7.777,.371,plaster)
         for(let j=0;j<4;j++)B(x+t*.117*j,4.534,-27.047+.07*j,.124,7.733,.257,trim)
         for(let j=0;j<3;j++){
            B(1.482+t*(2.873+.112*j),5.642,-27.201-.037*j,.115,4.817+.21*j,.332,plaster)
            if(t===1)for(let s of S)B(1.475,5.687+s*(2.334+.109*j),-27.183-.047*j,5.691+.215*j,.145,.336,plaster)
         }
      }
      B(1.484,5.767,-27.133,4.623,4.341,.229,dusk,timber)
      B(1.484,5.769,-26.979,4.571,4.303,.135,0x456866,art)
      for(let j=0;j<3;j++){
         B(1.479,.071+j*.082,-27.318,13.941,.092,.131+.047*j,greige,stone)
         B(10.554,.089+j*.082,-20.967,.193+.051*j,.094,12.671,greige,stone)
      }
      for(let j=0;j<3;j++){
         const z=bays[j]+.02
         B(10.445,6.13,z,.379,4.337,7.247,dusk,timber)
         B(10.185,5.987,z,.163,3.842,6.973,0x534639,glass)
         for(let v=-4;v<=4;v++)B(10.085,6.11,z+v*.743,.104,3.906,.062,walnut,timber)
         for(let y of [4.162,5.353,7.88])B(10.061,y,z,.098,.089,7.038,bronze,metal)
      }
   })
   for(let j=0;j<3;j++)phase(function westWindow(){
      const z=bays[j],rim=0xe2d6bd,metallic=0x665140
      // Leave the central four metres of each window open to Madison.
      B(-5.788,.574,z,.851,2.074,6.733,trim)
      B(-5.8,1.58,z,1.115,.19,6.777,rim)
      B(-5.839,7.282,z,.986,2.913,6.865,plaster)
      B(-5.511,5.923,z,.674,.228,6.917,trim)
      B(-5.612,6.131,z,.561,.14,6.96,rim)
      for(let t of S){
         const u=z+t*3.721
         B(-5.74,4.165,u,1.176,8.583,.80325,plaster)
         for(let n=0;n<3;n++)B(-5.353+n*.105,4.856,u-t*(.491-n*.109),.154,5.851,.167,n%2?trim:plaster)
      }
      for(let i=-3;i<=3;i++){
         B(-5.96,3.742,z+1.1*i,.121,4.285,.052,metallic,metal)
         B(-5.869,3.742,z+1.1*i,.069,4.27,.039,bronze,metal)
      }
      B(-5.881,4.317,z,.146,.108,6.64,metallic,metal)
      k.plane(-5.975,3.755,z,6.598,4.266,p.clear,H)
      // Folded sunblinds leave the middle pane entirely transparent.
      for(let t of S){
         for(let i=0;i<7;i++){
            const a=z+t*(3.218-.063*i)
            P(-5.403+.083*(i%2),3.816,a,.183,4.551,.099,rim,cloth)
         }
      }
   })
   phase(function barRoom(){
      B(14.955,4.204,-8.688,9.498,.284,12.229,0x99704a,timber)
      B(19.414,2.027,-8.601,.247,4.247,12.128,0x96745c,timber)
      for(let t of S){
         B(14.998,2.034,-8.588+t*6.075,8.976,4.313,.322,t>0?greige:0x79543d,timber)
         B(14.954,3.983,-8.826+t*4.334,7.011,.241,.354,coffee,timber)
         B(14.914+t*3.392,3.972,-8.83,.287,.238,8.851,coffee,timber)
         for(let j=0;j<3;j++){
            B(14.953,3.931-j*.05,-8.829+t*(4.402+.11*j),7.276+j*.178,.069,.133,j===1?brass:walnut,timber)
            B(14.918+t*(3.491+.109*j),3.925-j*.05,-8.816,.137,.069,8.953+j*.112,j===1?brass:walnut,timber)
         }
      }
      B(14.914,4.048,-8.826,6.683,.106,8.567,0xd89655,ceiling)
      B(14.108,.448,-3.761,7.248,.844,1.242,walnut,timber)
      B(14.113,.649,-3.433,7.219,.914,.756,coffee,velvet)
      B(14.109,.52,-4.346,7.185,.155,.856,saddle,velvet)
      for(let j=-5;j<=5;j++)B(14.127+j*.646,.759,-3.779,.081,.681,.178,brass,metal)
   })
   function lantern(x,y,z,w){
      P(x,(8.312+y)/2+.26,z,.027,8.336-y-.503,.027,bronze,metal)
      B(x,y,z,w,1.257,w,0xffcc87,light)
      for(let t of S){
         B(x,y+t*.612,z,w+.134,.076,w+.134,bronze,metal)
         B(x,y+t*.433,z,w+.063,.033,w+.063,bronze,metal)
         for(let s of S)B(x+(w+.032)/2*t,y,z+s*(w+.032)/2,.041,1.392,.041,dusk,metal)
      }
   }
   phase(function pendants(){
      for(let x of [-2.231,5.194])for(let z of [-24.917,-16.16,-7.904])lantern(x,5.759,z,.388)
      for(let x of [-3.944,8.753])for(let z of [-20.489,-10.82])lantern(x,5.847,z,.29)
   })
}

function furniture(p){
   const {box:B,rod:R,pill:P,item:I,phase,G,ball:C,near,soft:U}=p
   const pine=0x355033
   function bouquet(x,y,z,h,count,seed){
      I('urn',x,y+h*.146,z,h*.227,h*.283,h*.216,0x5a524e,metal)
      const r=p.k.rng(seed)
      for(let j=0;j<count;j++){
         const a=Tau*j/count+.28*r(),d=(.089+.287*r())*h
         const u=x+d*cos(a),v=z+d*sin(a),H=y+h*(.686+r()*.302)-.392*d
         R(x,y+.206*h,z,u,H,v,.0047*h,pine,leaf)
         const q=r()>.5?0x60365d:0xa25b8c
         for(let i=0;i<4;i++){
            const w=u+.049*h*cos(i*2+a),b=v+.056*h*sin(i*2+a)
            if(!i){
               C(w,H-.129*h,b,.051*h,.182*h,.023*h,pine,leaf,a,.664)
               C(w+.038*h*cos(a),H-.155*h,b+.038*h*sin(a),.046*h,.193*h,.04*h,grass,leaf,a,-.549)
            }else I('floret',w,H+.063*h*(i-1.5),b,.076*h,.165*h,.081*h,i===1?q:0x945589,leaf,-1,a,.11*sin(j)+.2*cos(a),-.219*sin(a))
         }
         if(j%3===0){
            R(u,H-.095*h,v,u+.038*h*cos(a),H+.173*h,v+.038*h*sin(a),.0025*h,coffee,timber)
            for(let q=0;q<4;q++)C(u+.038*h*cos(a),H+(.166-.021*q)*h,v+.038*h*sin(a),.019*h,.038*h,.026*h,0xb45379,leaf,a)

         }
      }
   }
   function flower(x,y,z,kind){
      I('urn',x,y+.089,z,.079,.165,.079,0x88a287,glass)
      R(x,y+.076,z,x+.014,y+.226,z+.068,.004,grass,leaf)
      if(kind){
         for(let j=0;j<5;j++){
            const b=j*2.394
            const u=x+.036*cos(b),v=z+.023+.031*sin(b),h=y+.225+.04*sin(5.8*b)
            R(x,y+.104,z,u,h,v,.0018,grass,leaf)
            I('floret',u,h,v,.051,.095,.059,j%2?0x7a4584:0xb5619f,leaf,-1,b,.574)
         }
      }else{
         for(let j=0;j<(near?12:7);j++){
            const a=j*Tau/(near?12:7)
            C(x+.014+.049*sin(a),y+.234,z+.058+.049*cos(a),.023,.016,.058,0xffad08,leaf,a,.147)
         }
         C(x+.014,y+.24,z+.058,.077,.027,.074,0x753c0e,velvet)
      }
   }
   function standard(x,y,z){
      P(x,y+.248,z,.031,.496,.031,brass,metal)
      P(x,y+.061,z,.129,.122,.129,bronze,metal)
      P(x,y+.457,z,.22,.218,.22,0xd7ba88,metal)
      P(x,y+.348,z,.212,.018,.212,milk,light)
      P(x,y+.585,z,.034,.044,.034,brass,metal)
   }
   function chair(x,z,a,h,c){
      G(x,0,z,a,()=>{
         U(0,h-.054,0,.552,.108,.513,c)
         P(0,h-.115,0,.518,.058,.471,walnut,timber)
         I('clove',0,h+.157,.008,.598,.454,.58,c,velvet)
         for(let t of S){
            R(.243*t,h-.143,.141,.287*t,h+.096,-.078,.019,walnut,timber)
            R(.298*t,h+.088,-.072,.203*t,h+.289,.197,.017,walnut,timber)
            for(let s of S){
               const u=s*.205
               R(t*.243,.022,s*.233,.184*t,h-.086,u,.021,coffee,timber)
               P(t*.243,.031,s*.233,.043,.062,.043,brass,metal)
            }
         }
         if(h>.6)p.halo(0,.238,0,.626,.441,brass)
      })
   }
   function setting(special,clothTable,angle){
      G(0,.764,0,angle,()=>{
         if(!special){
            P(0,.009,.318,.272,.016,.272,clothTable?plaster:0x936649,plate)
            B(.002,.026,.311,.114,.029,.204,pure,cloth)
            B(.007,.041,.276,.113,.007,.029,brass,metal)
         }
         const x=special?.248:.183,z=special?.143:.169
         I('tumbler',x,.102,z,.09,.197,.09,0xd9c49e,glass)
         P(x,.118,z,.061,.023,.061,0x8a3b1d,liquid)
         if(near||special){
            I('cup',x+.107,.061,z+.041,.076,.118,.076,0xc7c9b6,glass)
            P(x+.107,.08,z+.041,.059,.048,.059,0x837852,liquid)
         }
         for(let t of S){
            const u=(special?.219:.168)*t
            B(u,.013,.391,.015,.014,.123,steel,metal)
            B(u,.017,.295,t>0?.021:.028,.01,.069,t>0?0xb4b5ae:steel,metal)
            if(t<0&&(near||special))for(let i=-1;i<=1;i++)B(u+i*.012,.021,.251,.003,.006,.044,steel,metal)
         }
      })
   }
   function party(t,i){
      const {x,z,a,kind,n,linen:covered}=t
      const hero=x===tableX&&z===tableZ
      G(x,0,z,0,()=>{
         const size=kind===1?.937:1.105
         P(0,.339,0,.145,.648,.145,coffee,timber)
         P(0,.057,0,.517,.099,.517,bronze,metal)
         B(0,.693,0,size,.113,size,walnut,timber)
         if(covered){
            I('fold',0,.647,0,size+.039,.238,size+.039,linen,cloth)
         }else B(0,.748,0,size+.019,.031,size+.019,0xad7559,timber)
         for(let j=0;j<n;j++)setting(hero&&!j,covered,a+Tau*j/n)
         flower(hero?-.206:0,.777,hero?.064:-.024,kind!==1)
      })
   }
   for(let i=0;i<seats.length;i+=9)phase(function walnutSeats(){
      for(let chairData of seats.slice(i,i+9))chair(...chairData)
   })
   for(let i=0;i<tables.length;i+=4)phase(function linenTables(){
      for(let j=i;j<min(i+4,tables.length);j++)party(tables[j],j)
   })
   // Running window banquettes. Walnut chair backs are separated by
   // individual reading lamps and finished with a continuous brass line.
   for(let m of [0,1])phase(function windowBenches(){
      const a=m?H:-H,w=m?3.499:2.29,n=m?3:8
      for(let i=0;i<n;i++){
         const x=m?9.167:-5.086,z=m?-17.378-3.532*i:-7.019-2.331*i
         G(x,0,z,a,()=>{
            B(0,.236,.036,w,.431,.638,coffee,timber)
            B(0,.696,.393,w-.027,1.266,.17,burl,timber)
            for(let j of S){
               U(j*(w*.25),.824,.253,w*.5-.051,.684,.184,navy,velvet,0,.063)
               U(j*(w*.25),.411,-.006,w*.5-.028,.146,.59,navy)
            }
            B(0,1.217,.292,w-.034,.055,.224,burl,timber)
            B(0,1.243,.207,w-.047,.019,.08,brass,metal)
            standard(-.484*w,1.251,.299)
         })
      }
   })
   for(let x of [tableX,4.349])phase(function islands(){
      G(x,0,-21.669,0,()=>{
         B(0,.713,0,2.879,1.364,.722,burl,timber)
         for(let t of S){
            U(0,.434,.706*t,2.717,.112,.697,0x885536)
            U(0,.764,.37*t,2.763,.71,.297,0xc39373)
            U(0,.261,.661*t,2.786,.342,.749,coffee,timber)
            P(t*1.332,.704,0,.721,1.38,.732,burl,timber)
            P(t*1.331,.116,0,.748,.143,.742,bronze,metal)
            R(t*1.356,1.311,-.477,t*1.358,1.311,.492,.023,brass,metal)
         }
         B(0,1.374,0,3.323,.087,.791,walnut,timber)
         B(0,1.426,0,3.301,.043,.77,brass,metal)
         for(let t of S){
            B(0,1.447,.313*t,3.147,.041,.048,bronze,metal)
            B(0,2.162,.313*t,3.141,.038,.047,brass,metal)
            for(let j=-8;j<=8;j++){
               const u=.18*j
               R(u-.098,1.454,.31*t,u+.093,2.149,.31*t,.011,bronze,metal)
               R(u+.093,1.454,.31*t,u-.098,2.149,.31*t,.011,brass,metal)
            }
         }
      })
   })
   function cabinet(x,z,w,d,h,back=false){
      G(x,0,z,0,()=>{
         B(0,h*.5,0,w-.24,h-.014,d-.046,walnut,timber)
         for(let t of S){
            P(t*(w*.5-.165),h*.507,0,.391,h,d-.023,burl,timber)
            P(t*(w*.5-.165),h-.045,0,.402,.069,d+.017,bronze,metal)
         }
         const n=round(w/.563)
         for(let j=0;j<n;j++){
            const a=(j+.5-n*.5)*(w-.394)/n,s=back?-1:1
            B(a,h*.538,s*(d*.5-.021),(w-.408)/n-.012,h-.192,.093,burl,timber)
            B(a,h-.172,s*(d*.5+.035),.104,.024,.038,brass,metal)
         }
         U(0,h+.017,0,w+.022,.079,d+.033,0x987866,marble)
      })
   }
   phase(function hostStand(){
      cabinet(-3.249,-4.253,3.714,1.217,1.051,true)
      cabinet(3.841,-4.048,3.177,1.068,1.127,true)
      cabinet(5.916,-13.617,4.122,.938,1.065)
      cabinet(9.322,-14.098,2.464,.914,1.04)
      for(let u of [3.126,-2.577,5.527]){
         const h=u<0?1.129:u>5?1.143:1.202,z=u<0?-4.222:u>5?-13.606:-4.101
         for(let j=0;j<4;j++)B(u,h+j*.023,z,.248,.018,.324,j%2?linen:dusk,timber,j*.086)
      }
      bouquet(-3.761,1.101,-4.233,1.187,7,816)
      bouquet(4.866,1.183,-4.101,.896,6,183)
      bouquet(7.142,1.112,-13.603,.919,8,911)
   })
   phase(function blossoms(){
      B(1.484,.52,-26.892,4.758,1.032,.822,walnut,timber)
      cabinet(1.484,-25.949,4.913,1.145,1.095)
      cabinet(-3.834,-26.858,3.476,.836,1.017)
      cabinet(7.293,-26.792,5.491,.799,1.095)
      bouquet(1.484,1.151,-25.946,2.467,near?23:14,214)
      bouquet(-3.242,1.083,-26.771,1.074,8,809)
      bouquet(6.241,1.146,-26.676,1.018,7,29)
      for(let j of S){
         standard(1.477+1.862*j,1.154,-25.907)
         for(let i=0;i<3;i++)P(1.477+1.353*j,1.17+.048*i,-25.942,.295,.044,.295,pure,plate)
      }
   })
}

function serviceBar(p){
   const {box:B,rod:R,pill:P,item:I,phase,G,ball:C,near,soft:U}=p
   const tobacco=0x49331e,tint=[0x722c11,0x5b1b11,0x76531c,0x402910,0x1e2519,0x15512d,0x89773c,0x34472c]
   phase(function barTop(){
      B(18.813,.511,-9.413,.966,1.028,8.432,coffee,timber)
      U(18.746,1.038,-9.419,1.196,.142,8.521,0x805b44,marble)
      B(15.807,.497,-9.398,.809,.994,7.329,0x2c2824,timber)
      B(15.373,.628,-9.394,.089,.636,7.199,0x0e1411,timber)
      for(let i=0;i<28;i++)B(15.32,.625,-12.921+i*.263,.061,.567,.032,bronze,metal)
      U(15.782,1.04,-9.396,1.009,.129,7.454,0x75573b,marble)
      B(15.285,1.048,-9.394,.073,.069,7.375,brass,metal)
      B(16.691,.515,-13.007,2.261,.939,.373,coffee,timber)
      U(16.719,1.008,-13.062,2.237,.163,.491,0x957964,marble)
      R(15.22,.227,-5.815,15.22,.227,-12.899,.027,brass,metal)
      B(19.124,2.267,-9.306,.111,2.553,6.781,0x694b32,glass)
      for(let s of S){
         B(18.904,2.213,-9.321+s*3.378,.782,2.497,.084,bronze,metal)
         B(18.984,2.235,-9.361+s*4.296,.122,.967,.331,0xfbc165,light)
         for(let t of S){
            B(18.942,2.234,-9.361+s*4.296+.174*t,.184,1.066,.034,brass,metal)
            B(18.959,2.234+t*.499,-9.361+s*4.296,.195,.043,.389,bronze,metal)
         }
      }
      for(let j=0;j<4;j++){
         const a=1.241+j*.561
         B(19.031,a,-9.334,.082,.097,6.596,0xfbb760,light)
         B(19.06,a+.167,-9.319,.041,.231,6.607,j%2?0x745633:0x7a704a,metal)
      }
      for(let j=-3;j<=3;j++)B(18.62,2.211,-9.321+j*1.114,.066,2.412,.044,brass,metal)
      for(let j=0;j<=4;j++){
         const y=1.13+j*.561
         B(18.825,y,-9.321,.548,.067,6.748,tobacco,timber)
         B(18.568,y+.025,-9.321,.056,.041,6.731,brass,metal)
         B(19.007,y+.069,-9.321,.053,.04,6.657,0xffdb81,light)
      }
   })
   for(let j=0;j<4;j++)phase(function decanters(){
      const r=p.k.rng(1831+j*17),n=near?44:31
      const y=1.171+j*.561
      for(let i=0;i<n;i++){
         const z=-9.286+(i+.5-n*.5)*(6.523/n)
         if(i>0&&i%12===0)continue
         const x=18.72+.081*r(),h=.284+.151*r(),w=.087+.033*r()
         I('bottle',x,y+h*.5,z,w,h,w,tint[floor(r()*8)],liquid)
         P(x,y+.393*h,z,w+.008,h*(.164+.162*r()),w+.008,r()<.68?0xf3d4ab:0x894126,cloth)
         P(x,y+.951*h,z,w*.406,h*.091,w*.406,r()<.582?brass:ink,metal)
      }
   })
   phase(function service(){
      for(let u of [18.127,15.638]){
         const n=u>17?12:7
         for(let j=0;j<n;j++){
            if(j===0||j===4)continue
            const z=-6.173-j*(u>17?.55:1.031)
            if(u<17)B(u,1.121,z,.262,.017,.353,linen,cloth)
            I('tumbler',u,1.238,z,.101,.216,.101,0xc8ac75,glass)
            P(u,1.262,z,.091,.044,.091,j%2?0x9c5e2b:0x612113,liquid)
            if(j%2===0)I('cup',u+.124,1.187,z+.153,.081,.114,.083,0xa1b2ac,glass)
         }
      }
      for(let j=-1;j<=1;j++){
         const z=-12.619+.148*j
         I('cup',15.873,1.221,z,.127,.239,.127,steel,metal)
         C(15.873,1.34,z,.115,.091,.115,steel,metal)
         P(15.873,1.381,z,.06,.063,.06,brass,metal)
      }
   })
}

// Each course is a separate batch of small solids. The shader parks
// inactive pieces on a zero-area triangle. All of them disappear beyond
// a few metres of the tasting table.
function taste(p){
   const {phase,G}=p,{item:I,near}=p.meal
   const utensil=(form,x,y,z,w,h,d,c,t=metal,tag=-1,a=0,u=0,v=0)=>I(form,x,y,z,w,h,d,c,t,tag,a,u,v)
   const serve=fn=>G(plateX,.774,plateZ,0,fn)
   phase(function serviceDome(){
      serve(()=>{
         utensil('plate',0,.007,0,.371,.049,.371,0xefe3cc,plate)
         utensil('cyl',0,.006,0,.31,.021,.31,0xf4ebd9,plate)
         utensil('halo',0,.032,0,.369,.369,.104,0xd4b484,metal,-1,0,H)
         utensil('dome',0,.034,0,.342,.297,.342,0xcdbfa5,cloche)
         utensil('cyl',0,.038,0,.353,.014,.353,bronze,cloche)
         utensil('cyl',0,.191,0,.036,.031,.036,steel,cloche)
         utensil('oval',0,.216,0,.061,.027,.061,brass,cloche)
         utensil('oval',-.294,.014,.037,.038,.014,.061,steel)
         utensil('cyl',-.294,.017,.107,.011,.109,.011,steel,metal,-1,0,1.504)
         utensil('fold',-.389,.021,.093,.114,.034,.223,0xfdf8ed,cloth)
         utensil('box',-.389,.039,.095,.112,.009,.038,brass,metal)
      })
   })
   const load=course=>(form,x,y,z,w,h,d,color,style,a=0,u=0,v=0)=>utensil(form,x,y,z,w,h,d,color,style,100+course,a,u,v)
   phase(function romanesco(){
      const J=load(0)
      serve(()=>{
         J('cyl',0,.023,0,.249,.009,.249,0x40754a,liquid)
         J('oval',.04,.031,.01,.105,.014,.173,0xb1c321,liquid,.04)
         J('oval',-.036,.036,0,.104,.026,.173,0x85951e,leaf)
         const r=p.k.rng(2317)
         for(let j=0;j<(near?37:21);j++){
            const a=j*2.399,h=(.18+.81*r())**1.2
            const x=-.041+.037*sin(a)*h,z=.067*cos(a)*h
            const c=j%4===0?0x717512:j%3===0?0x576d15:0x8f9a1a
            J('drip',x,.044+.013*(1-h),z,.027,.026,.031,c,leaf,.4*a,.36*cos(a),-.398*sin(a))
            if(near)for(let i=0;i<3;i++){
               const u=i*2.099+.64*a
               J('oval',x+.009*sin(u),.052+.012*(1-h),z+.009*cos(u),.008,.012,.008,j%5?c:0x4b5518,leaf)
            }
         }
         for(let j=-2;j<=2;j++){
            const z=j*.029,x=-.038+.011*sin(j*2)
            J('oval',x,.068,z,.007,.008,.05,0x23672a,leaf,.967,-.15)
            J('oval',x+.011,.07,z+.006,.009,.007,.021,0xc98723,toast,-.626)
            for(let i=0;i<5;i++){
               const a=i*1.258
               J('oval',x-.009+.0034*cos(a),.071,z+.0034*sin(a),.008,.003,.004,pure,leaf,-a)
            }
         }
         for(let i=0;i<5;i++)J('oval',.075+i*.003,.039+i*.003,.009,.032,.009,.122,0x4e8424,leaf,.064*i,0,i*.498)
      })
   })
   phase(function laminatedBread(){
      const J=load(1)
      serve(()=>{
         J('fold',-.04,.034,.002,.144,.02,.189,0xe2cba5,cloth,.127)
         const r=p.k.rng(523)
         for(let t of S){
            const z=t*.039
            J('oval',-.039,.063,z,.114,.074,.077,0x93411b,toast)
            for(let j=-4;j<=4;j++){
               const x=-.037+j*.011,y=.036+.023*(1-abs(j)/4)
               J('oval',x,.078,z,.019,y,.07,0xeb9c42,toast,.027*j,-.16,.061*j)
               J('oval',x+.005,.079,z+.001,.012,y*.98,.071,0xc25e15,toast,.031*j,-.123,.062*j)
            }
            for(let j=0;j<17;j++){
               const x=-.04+.068*(r()-.5)
               J('oval',x,.095+.008*r(),z+.037*(r()-.5),.006,.004,.008,j%2?0x784018:0xfacc69,toast,.63*j)
            }
         }
         J('cup',.057,.058,-.041,.096,.078,.096,linen,plate)
         J('cyl',.057,.097,-.041,.084,.009,.084,0xad7439,liquid)
         J('plate',.068,.046,.051,.084,.042,.084,linen,plate)
         for(let j=-2;j<=2;j++)J('oval',.065+.003*j,.059,.05+.009*j,.03-.006*abs(j),.033-.005*abs(j),.02,0xe7bf7e,toast)
         J('oval',.065,.076,.051,.013,.003,.035,0x8a582a,toast,.278)
      })
   })
   phase(function maitake(){
      const J=load(2)
      serve(()=>{
         for(let t of S)J('cyl',t*.034,.022,0,.088,.008,.088,t<0?0xd57911:0xbfa178,liquid)
         J('cyl',-.008,.053,.003,.007,.233,.007,0xb6894e,timber,0,H)
         const r=p.k.rng(1726)
         for(let j=-8;j<=8;j++){
            const z=j*.0086
            J('soft',-.008,.049,z,.054,.046,.01,j%3?0x682d11:0x8e481d,toast,.052*sin(3*j),.14*cos(j),.113*sin(j))
            for(let i=0;i<5;i++){
               const x=-.035+r()*.058
               J('oval',x,.07+.009*r(),z,.012,.01,.007,i%2?0xb86020:0x37170a,cocoa,r())
            }
         }
         for(let j=0;j<10;j++){
            const x=.029+j*.002,z=.028*cos(j*2.33)
            J('oval',x,.041+j*.002,z,.014,.011,.063,j%2?0x295211:0x436d14,leaf,sin(j)*.35,.121*j)
         }
      })
   })
   phase(function pretzels(){
      const J=load(3)
      serve(()=>{
         for(let t of S){
            const z=.031*t,x=.026*t
            J('heart',x,.052+.009*t,z,.144,.052,.146,0x4b2411,cocoa,.413*t)
            J('heart',x,.059+.009*t,z,.13,.043,.133,0xb0783e,toast,.413*t)
            for(let s of S){
               J('oval',x+.006*s,.058+.006*t,z,.018,.014,.106,0x5f2b12,cocoa,.786*s+.426*t)
               J('oval',x+.006*s,.066+.006*t,z,.011,.009,.102,0xc58c4f,toast,.786*s+.426*t)
            }
         }
         J('cup',.391,.074,-.182,.107,.144,.107,0xab8062,glass)
         J('cyl',.391,.126,-.182,.097,.013,.097,0x984116,liquid)
         J('soft',.39,.133,-.177,.055,.043,.053,0xe7dfca,glass,.298,.137,.093)
         J('oval',.407,.149,-.197,.007,.009,.055,0xe68c18,leaf,.853)
      })
   })
}

function far(k){
   k.box(0,3.688,-.264,6.912,7.52,.462,0x25332f)
   for(let t of S){
      k.box(t*.566,1.117,.092,1.013,2.124,.252,bronze)
      k.box(t*.568,1.292,.219,.881,1.324,.108,0x404849)
      k.rod(t*1.444,0,.117,t*1.444,3.821,.117,.389,0x355850,8)
   }
   k.box(0,3.359,.066,3.051,.328,.213,0x888f78)
   for(let z of bays)k.box(-5.815,3.375,z,.173,5.336,6.678,0x554d43)
}
function build(k,b,lod=0){
   if(lod>1)return
   k.group(b.x,base,b.z,b.ry,()=>{
      if(lod){far(k);return}
      const p=kit(k,b)
      entry(p);room(p);furniture(p);serviceBar(p);taste(p)
      p.finish()
   })
}
window.MadisonDining={inside,seat,people,stop,tray,tables,bays,base}
const L=window.Landmarks||={}
L.madisonDining={label:'Eleven Madison Park',bins:[],lon:-73.98719358866624,lat:40.74162161064033,north:28.96055604637054,
   w:41,depth:57,h:22,nearRange:66,midRange:425,phased:true,absoluteY:true,
   block,walk,build,prepareView:monitor}
})()
