'use strict'
// 233 West 125th Street. Feet are in metres from the center of the
// restored Victoria street facade. The lobby wing and the stage and
// residential wing occupy the same T-shaped lot. See research/victoria.md.
;(()=>{
const A=window.ApolloHouse,old=window.Landmarks?.harlem125
if(!A?.chairModel||!old?.claimVictoria)return
const {min,max,abs,sin,cos,PI,round,floor,ceil,hypot,atan2,sqrt}=Math,D=[-1,1],tau=2*PI
const sat=a=>max(0,min(1,a)),lerp=(a,b,t)=>a+(b-a)*t
const ivory=0xf1e9d9,cream=0xe6d7c3,limestone=0xd8c6aa,travertine=0xdfd4c4,bronze=0x916339,gold=0xcb9a56,
      brass=0xffcf80,edge=0x9d8d7b,ink=0x11151a,iron=0x2a272b,black=0x111016,plum=0x4f324c,violet=0x70586d,
      trim=0x65452c,pale=0xf8edcb,wood=0x855139,amber=0xffb357,slate=0x3a4950,blue=0x265b85
const STONE=1,TILE=2,METAL=3,LIGHT=4,WOOD=5,GLASS=6,VELVET=7,GRID=8,MURAL=9,DOOR=10,STAGE=12
const street=.058,landing=5.084,studios=10.456
const elevator=[1.668,-26.264],levels=[street,landing,studios],stops=['Gallery','Grand stair','Apollo Stages']
const lifts=levels.flatMap((h,i)=>levels.map((end,j)=>i===j?null:{
 building:'Victoria Theater',bank:'Victoria',cabin:'victoria',x:elevator[0],z:elevator[1],y:h,r:1.429,
 fromFloor:i+1,toFloor:j+1,name:stops[j],duration:2.447+.388*abs(i-j),
 to:{x:elevator[0],z:elevator[1],y:end,yaw:-PI/2,pitch:.061,fov:68}
}).filter(Boolean))
const stair={x:-5.521,z:-16.804,bend:-21.157,top:-.215,bx:-4.436,bz:-23.381}
const turn=(stair.bend+stair.bz)*.5,half=1.087,middle=(street+landing)*.5
const first=z=>street+(middle-street)*sat((stair.z-z)/(stair.z-stair.bend))
const last=x=>middle+(landing-middle)*sat((x-stair.bx)/(stair.top-stair.bx))
const ticket=-2.257,door=-2.551,exit=-13.347,arch=-30.372
const cases=[[-7.526,-35.41],[-3.496,-39.555]]
// Room x is across the stage, z increases toward the screen. The
// retractable banks keep opposite profiles and aisle arrangements.
const rooms=[
 {id:3,title:'Theater 1',x:-12.623,z:-44.118,half:6.785,back:-10.086,front:10.448,
    rows:11,start:-.237,pitch:.889,rise:.342,step:.521,door:2.019,sign:1},
 {id:4,title:'Jonelle Procope Theater',x:11.124,z:-42.667,half:6.877,back:-5.794,front:9.921,
    rows:6,start:-.322,pitch:.879,rise:.331,step:.518,door:2.109,sign:-1}
]
for(const r of rooms){
 r.bank=[]
 for(let j=0;j<r.rows;j++){
   const spans=r.id===3?[[0,j===0?17:j===10?20:18]]:
      [[-4.494,8],[4.494+(j<3?-.518:0),j<3?6:8],...(j>0&&j<4?[[0,3]]:[])]
   r.bank.push({spans,z:r.start-j*r.pitch,y:j*r.rise})
 }
}
function roomAt(x,z){
 for(let q of rooms)if(abs(x-q.x)<q.half+.254&&z>q.z+q.back-.098&&z<q.z+q.front+.112)return q
}
function deck(q,x,z){
 const j=(q.start-z)/q.pitch
 if(q.id===4&&abs(x)<.918&&j>3.423)return 3*q.rise
 return q.rise*min(q.rows-1,max(0,j))
}
function full(q,x,z){
 const u=x-q.x,t=z-q.z
 if(t<q.back+.141||t>q.front-.298)return true
 if(abs(t-q.door)<.951&&u*q.sign>q.half-.498)return false
 if(abs(u)>q.half-.437)return true
 if(t>q.front-1.578||t<q.back+.487)return true
 if(q.id===3){
   if(hypot(u,t-5.534)<.338||hypot(u+2.116,t-6.529)<.491)return true
   if(abs(abs(u)-4.189)<.729&&t>q.front-2.028)return true
 }else if(abs(t-6.038)<.682&&(abs(abs(u)-1.107)<.671||abs(u)<.492))return true
 const n=(q.start-t)/q.pitch
 if(n<-.527)return false
 if(q.id===3)return abs(u)<5.438
 return abs(u)>2.169||abs(u)<1.034
}
function inside(x,z){
 if(z>.098||z< -60.529)return false
 if(z>= -20.513)return x>=-7.438&&x<=7.314
 if(z>= -30.231)return x>=-7.48&&x<=3.472
 return x>=-22.878&&x<=22.505
}
const lower=(x,z)=>x<stair.bx&&x>stair.x-half-.088&&z>=stair.bend&&z<=stair.z
const upper=(x,z)=>z<=stair.bend&&z>=stair.bz&&x>=stair.bx&&x<=stair.top
const along=(x,z)=>z<=stair.bend&&z>=stair.bz&&x<stair.bx
const stairs=(x,z)=>lower(x,z)||upper(x,z)||along(x,z)
const visitor=-38.225
function walk(x,z,y=1.655){
 if(!inside(x,z))return null
 const h=y===visitor?(z<stair.bz||x>stair.top&&z<stair.bend?landing:street):y-1.655
 if(h>7.561){
   const q=roomAt(x,z)
   return studios+(q?deck(q,x-q.x,z-q.z):0)
 }
 if(lower(x,z))return first(z)
 if(upper(x,z))return last(x)
 if(along(x,z))return middle
 return h>2.826?landing:street
}
function blockedStair(x,z){
 if(x<stair.x-half+.186||z<stair.bz+.213)return true
 if(z>stair.bend-.241&&x>stair.bx-.222&&z<stair.z)return true
 return false
}
function block(x,z,y=1.655){
 if(!inside(x,z))return false
 const h=y-1.655
 const narrow=x<-6.694||x>2.784
 if(x>2.646&&z>-28.836&&z<-24.604)return true
 if(h>7.561){
   const q=roomAt(x,z)
   if(q)return full(q,x,z)
   if(z>-23.872||z< -44.764)return true
   if(z>arch-.132)return narrow
   for(let r of rooms)if(abs(z-r.z-r.door)<.948&&abs(x-r.x-r.sign*r.half)<.532)return false
   return x< -5.386||x>3.882
 }
 if(stairs(x,z))return blockedStair(x,z)
 if(h>2.826){
   if(z<-29.588||z>stair.bend-.18||narrow)return true
   if(abs(z-stair.bz)<.315&&x<.103)return true
   if(z>stair.bz+.029&&x<stair.top)return true
   if(z>stair.bz-.229&&x<stair.top-.103)return true
   return false
 }
 if(z>exit+.531){
   if(abs(x)>3.039)return true
   if(z>door-1.432&&z<door+.393&&abs(x)>1.019)return true
   if(z>door&&x< -1.413)return true
   return false
 }
 if(z>exit-.343)return abs(x)>2.896
 if(z>arch+.167){
   if(x< -6.338||x>6.076)return true
   if(x>2.964&&z< -20.284)return true
   if(z<stair.z&&z>stair.bend&&x<stair.bx+.222)return true
   if(z<stair.bend+.171&&z>stair.bz-.429&&x<stair.top+.258)return true
   if(z>-20.884&&z< -19.772&&abs(x+2.048)<1.863)return true
   return false
 }
 if(z>arch-.161)return abs(x+1.718)>1.371
 if(x< -8.537||x>2.636||z< -40.709)return true
 for(let [a,b] of cases)if(abs(a-x)<.539&&abs(b-z)<1.523)return true
 return false
}

// Each interior keeps the appropriate local illumination independently
// of time-of-day. The two stages share a program and retain their own
// transform. Daylight and brass on the exterior use normal city light.
function finish(k,frame,id){
 const library=k.shared.victoria||={},key='room'+id
 if(library[key])return library[key]
 const T=k.T,inv=frame.clone().invert(),mat=library[key]=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 mat.name='Victoria · '+id;mat.userData.victoria=id;mat.userData.noShadow=true
 mat.customProgramCacheKey=()=>'Victoria lights 2'
 mat.onBeforeCompile=s=>{
   const start='uniform mat4 vctSpace;uniform float vctRoom;varying vec3 vctP;varying vec3 vctN;varying vec2 vctS;\n'
   s.uniforms.vctSpace={value:inv};s.uniforms.vctRoom={value:id}
   s.vertexShader=start+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec4 p0=vec4(position,1.);
     vec3 n0=normal;
     #ifdef USE_INSTANCING
       p0=instanceMatrix*p0;
       n0=mat3(instanceMatrix)*n0;
     #endif
     vctP=(vctSpace*modelMatrix*p0).xyz;
     vctN=normalize(mat3(vctSpace*modelMatrix)*n0);
     vctS=uv;
   `)
   s.fragmentShader=start+`
     float vtRand(vec2 a){
       vec3 q=fract(a.xyx*vec3(.1031,.1123,.1191));
       q+=dot(q,q.yxz+33.33);
       return fract((q.x+q.y)*q.z);
     }
     float vtNoise(vec2 a){
       vec2 x=fract(a),p=floor(a);
       x=x*x*(3.-2.*x);
       return mix(mix(vtRand(p),vtRand(p+vec2(1.,0.)),x.x),
                  mix(vtRand(p+vec2(0.,1.)),vtRand(p+vec2(1.)),x.x),x.y);
     }
     float vtLight(vec3 n,vec3 d,float r){
       return (.381+.619*max(0.,dot(n,normalize(d))))/(1.+dot(d,d)/r);
     }
     float vtEdge(float d,float w){
       float a=clamp(.78*fwidth(d),.001,.041);
       return 1.-smoothstep(w-a,w+a,abs(d));
     }
     vec3 vtShade(vec3 c){
       vec3 p=vctP,n=normalize(vctN);
       if(!gl_FrontFacing)n=-n;
       vec3 view=normalize((vctSpace*vec4(cameraPosition,1.)).xyz-p);
       vec3 r=reflect(-view,n);
       float f=vctS.x,g=vctS.y,wire=pow(1.-clamp(dot(view,n),0.,1.),2.);
       vec2 uv=abs(n.y)>.715?p.xz:vec2(abs(n.x)>.712?p.z:p.x,p.y);
       float grain=vtRand(floor(uv*414.)),fine=1.-smoothstep(.008,.053,length(fwidth(uv)));
       float cloud=vtNoise(uv*1.92),gain=.76;
       vec3 shade=vec3(1.012,.941,.852),glow=vec3(0.);
       if(vctRoom<.5){
         // Tower windows read the pitch of each occupied floor. The
         // reflected horizon turns with the viewer on both street faces.
         vec2 pane=uv*vec2(.748, .282);
         float s=vtRand(floor(pane));
         float dark=step(.5,s);
         float tangent=abs(n.x)>.512?r.z:r.x;
         float edge=abs(tangent)*4.71+uv.x*.035;
         float roof=.191*vtRand(vec2(floor(edge*2.28),.518));
         float y=r.y+.0016*p.y+.059;
         float sky=smoothstep(roof-.025,roof+.026,y);
         float blind=step(fract(pane.y),s*.687)*(.112+.052*dark);
         vec3 building=vec3(.212,.174,.141)*(.354+.51*vtRand(floor(vec2(edge*5.,y*18.))));
         vec3 horizon=mix(building,vec3(.494,.671,.806)*(.718-.5*r.y),sky);
         c=c*(.34+.88*s)+(.19+.44*wire)*horizon+vec3(.64,.58,.5)*blind;
         gain=.607+wire*.327;
         shade=vec3(.954,.988,1.03);
       }else if(vctRoom==3.||vctRoom==4.){
         float q=vctRoom==3.?1.:0.;
         vec3 d=vec3(mod(1.42-p.x,2.708)-1.354,6.741-p.y,mod(.417-p.z,2.891)-1.446);
         float reflection=vtLight(n,d,14.42);
         float wing=abs(p.x);
         float strip=.5+.5*cos((p.z+.446)*1.7776);
         float panel=smoothstep(3.64,6.636,wing)*(.231+.769*strip);
         vec2 spot=vec2(wing-2.207,p.z-4.741);
         float floorSpot=(1.-smoothstep(.697,2.914,dot(spot,spot)))*(1.-smoothstep(.073,.23,p.y));
         float spill=1.-smoothstep(.514,8.431,dot(spot,spot));
         float falloff=1.-smoothstep(.1,18.53,dot(p.xz-vec2(.0,3.58),p.xz-vec2(.0,3.58)));
         gain=.29+1.06*reflection+.669*panel;
         shade=vec3(.92,.87,1.121);
         glow+=vec3(.195,.134,.193)*panel*(.41+.534*max(.0,-n.x*sign(p.x)));
         if(f>7.5&&f<8.5)glow+=vec3(.239,.194,.101)*panel;
         glow+=vec3(.151,.131,.176)*spill*(.92+.08*grain);
         if(f>11.5&&f<12.5){
           gain*=.683;
           glow=glow*.424+vec3(.058,.051,.066)*falloff;
           glow+=vec3(.238,.259,.284)*floorSpot*(.86+.14*cloud)*max(0.,n.y);
           vec2 prop=p.xz-vec2(.0,q>.5?5.534:6.144);
           float shadow=q>.5?min(length(prop),length(prop-vec2(-2.127,.986))):min(length(prop),length(vec2(abs(prop.x)-1.107,prop.y)));
           glow*=.296+.704*smoothstep(.146,.731,shadow);
           c*=.769+.38*cloud+.151*grain*fine;
         }
         if(p.y>.1&&p.y<1.15+q*2.49)gain*=.84+.16*max(0.,n.y);
       }else{
         vec3 d=vec3(mod(1.939-p.x,4.184)-2.092,3.514-p.y,mod(2.137-p.z,4.417)-2.208);
         float warm=vtLight(n,d,6.218);
         
         if(vctRoom==1.){
           float d=abs(p.x);
           float shim=vtLight(n,vec3(3.17-d,.325-p.y+3.137,mod(1.818-p.z,4.016)-2.008),5.436);
           gain=.327+.654*warm+.723*shim+.25*smoothstep(2.873,4.123,p.y);
           gain*=1.-.225*smoothstep(2.795,3.464,d)*max(0.,n.y);
           shade=vec3(1.072,.859,.691);
         }else if(vctRoom==2.){
           float h=length(vec3(p.x*.859,p.y-9.382,(p.z+18.621)*.867));
           gain=.36+.369*warm+1.081/(1.+h*h/37.);
           gain+=.276*smoothstep(6.,9.57,p.y);
           gain*=.734+.266*smoothstep(.087,.679,p.y);
           vec2 furniture=max(abs(p.xz-vec2(-2.047,-20.37))-vec2(1.676,.421),vec2(0.));
           gain*=1.-.663*max(n.y,0.)*(1.-smoothstep(.071,1.236,length(furniture)))*(1.-smoothstep(.07,.38,p.y));
           gain*=.801+.199*smoothstep(-6.69,-4.,p.x);
           float corner=abs(p.z+23.38);
           gain*=.799+.201*smoothstep(.0,.931,corner);
           float oak=vtNoise(uv*vec2(1.135,39.01));
           gain*=.948+.084*oak;
         }else if(vctRoom==5.){
           gain=.413+1.132*warm;
           shade=vec3(.991,.981,.956);
         }else gain=.552+.896*warm+.134*cloud;
         if(f>1.5&&f<2.5&&n.y>.73&&p.y<1.206){
           vec2 at=p.xz+(r.xz*(3.843-p.y))/max(.081,r.y);
           float light=1.-smoothstep(.184,.817,length(vec2(at.x,mod(at.y+2.75,3.425)-1.7125)));
           float rail=1.-smoothstep(.01,.642,abs(abs(at.x)-2.78));
           glow+=vec3(.996,.724,.342)*(.047+.21*wire)*max(light,rail*.669);
           gain+=.052*wire;
         }
       }
       if(f<1.5)c*=.881+.173*cloud+.092*fine*grain;
       else if(f<2.5){
         vec2 line=fract(uv/.911)-.5;
         float s=max(vtEdge(line.x,.002),vtEdge(line.y,.002));
         c*=.842+.212*grain*fine+.118*cloud;
         c*=1.-.281*s;
       }else if(f<3.5){
         float e=dot(r,normalize(vec3(.388,.627,-.606)));
         gain*=.767+.522*wire+.626*abs(n.y);
         c*=1.+2.931*pow(abs(e),17.);
       }else if(f<4.5)gain=1.;
       else if(f<5.5)c*=.659+.524*vtNoise(uv*vec2(1.63,57.21))+.092*grain*fine;
       else if(f<6.5){
         float y=vtNoise(uv*vec2(2.681,.315));
         c*=.783+.336*y;
         glow+=vec3(.738,.701,.501)*(.157+.512*wire)*max(.0,.252+r.y*.563);
       }else if(f<7.5)gain*=.772+.219*wire+.183*fine*grain;
       else if(f<8.5){
         vec2 o=fract(uv*vec2(3.1,1.881))-.5;
         float a=vtEdge(o.x+.57*o.y,.038)+vtEdge(o.x-.57*o.y,.027);
         c=mix(c,vec3(.081,.046,.034),clamp(.71*a,0.,1.));
       }else if(f<9.5){
         float t=(sin(34.*uv.x+2.28*cos(23.41*uv.y))+cos(34.61*uv.y));
         c*=.838+.242*abs(t)*fine;
       }else if(f<10.5){
         // Brushed bronze reflects bright skylights and a broad darker band
         // across the seams. The scratch term fades with pixel footprint.
         float sw=vtNoise(uv*vec2(9.103,158.92));
         float x=mod(uv.x+26.264,.906);
         float border=1.-smoothstep(.013,.033,min(x,.906-x));
         float wash=.5+.5*sin(3.14159*(r.y*.72+uv.y*.59-.616));
         vec3 env=mix(vec3(.337,.262,.168),vec3(1.,.894,.801),wash);
         float lamp=pow(max(0.,cos((r.x+r.z*.876)*4.317)),13.);
         c*=.713+.226*fine*sw+.16*cloud;
         c*=mix(env+vec3(.204,.193,.139),vec3(.157,.131,.088),border*.397);
         glow+=vec3(.418,.305,.219)*(.61+.37*wire)*lamp*wash;
       }else if(f>10.5&&f<11.5)c*=.82+.28*sin(uv.x*68.52)*fine;
       vec3 result=c*shade*(gain*g)+glow*g+vec3(.0015,.0011,.0011);
       if(f>3.5&&f<4.5)result=c*g;
       return result;
     }
   `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=vtShade(diffuseColor.rgb);')
 }
 return mat
}

const captions=['VICTORIA','TICKETS','RENAISSANCE','THE APOLLO STAGES','AT THE VICTORIA',
 'THE APOLLO STAGES AT THE VICTORIA','LOCATED ON THE 3RD FLOOR',
 'V','I','C','T','O','R','A','233','LOEWS','THEATER 1','JONELLE PROCOPE THEATER',
 'APOLLO','ELEVATORS','LAURA & FRANK BAKER GALLERY','1','2','3','GALLERY',
 'GRAND STAIR','APOLLO STAGES','BNY MELLON LOBBY','HARLEM','EXIT','W 125 STREET',
 'RECEPTION','THE VICTORIA','VICTORIA THEATER','NYC','IN CONCERT',
 'HARLEM IN FOCUS','PHOTOGRAPHS','LIGHTS ON 125TH','IN THE WINGS','GORDON PARKS','NEW YORK 1943']
function printing(k,id){
 const cache=k.shared.victoria||={},T=k.T
 if(!cache.letters){
   const entries=cache.entries={}
   cache.letters=k.tex(1024,1024,(c,W,H)=>{
     c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
     for(let i=0;i<captions.length;i++){
       const s=captions[i],x=i%2*512,y=floor(i/2)*47
       const serif=i<3||i>=7&&i<14||i===32
       c.font=(i===2?'500 ':'bold ')+'41px '+(serif?'Georgia':'Arial')
       c.save();c.translate(x+256,y+25)
       const w=min(498,ceil(c.measureText(s).width))
       c.scale(w/c.measureText(s).width,1.103)
       c.fillText(s,0,0);c.restore()
       entries[s]=[x+256-w*.5-4,y+1,w+8,45]
     }
     c.beginPath();c.arc(20,1012,10,0,tau);c.fill()
     entries.lamp=[9.5,1001.5,21,21]
   })
 }
 const key='name'+id
 if(!cache[key]){
   const mat=cache[key]=new T.MeshBasicMaterial({map:cache.letters,alphaTest:.477,vertexColors:true})
   mat.name='Victoria · lettering '+id
   mat.userData.victoria=id;mat.userData.noShadow=true
 }
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),p=new T.Vector3(),tint=new T.Color()
 const plane=new T.PlaneGeometry()
 plane.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 return (text,x,y,z,w,h,c=ivory,a=0,rx=0,gain=1,rz=0)=>{
   const entry=cache.entries[text]
   if(!entry)throw Error('Missing Victoria caption '+text)
   const [u,v,du,dv]=entry
   tint.set(c).multiplyScalar(gain)
   for(let i=0;i<4;i++){
     plane.attributes.uv.setXY(i,(u+(i%2)*du)/1024,1-(v+(i>>1)*dv)/1024)
     plane.attributes.color.setXYZ(i,tint.r,tint.g,tint.b)
   }
   k.add(plane,cache[key],m.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,a,rz,'YXZ')),s.set(w,h,1)))
 }
}
function kit(k,id){
 const frame=k.frame().clone()
 return A.tools(k,frame,id,{paint:finish(k,frame,id),print:printing(k,id)})
}
function shell(k,lod){
 const {box:B}=k,close=!lod
 const material=lod>=2?0xc2b49d:k.finish('limestone')
 if(close){
   // The T widens behind the shops. Preserve the street and West 126th
   // grafts of the original outline, leaving both studio volumes open.
   B(-7.326,7.373,-15.145,.276,16.39,30.33,material)
   B(7.202,7.387,-10.289,.238,16.428,20.517,material)
   B(5.398,7.375,-20.364,3.883,16.409,.258,material)
   B(3.324,7.361,-25.414,.235,16.402,9.864,material)
   B(-.106,15.492,-10.213,14.688,.264,20.412,material)
   B(-2.001,15.497,-25.354,10.993,.275,9.842,material)
   B(-.194,10.986,-60.254,45.329,23.742,.291,material)
   B(-22.691,10.981,-45.207,.368,23.775,30.305,material)
   B(22.317,10.977,-45.217,.373,23.76,30.314,material)
   B(-15.132,10.991,-30.319,15.432,23.691,.249,material)
   B(12.861,10.983,-30.496,19.251,23.706,.267,material)
   B(-.196,22.938,-45.314,45.371,.348,29.916,material)
   B(-.008,10.186,-.117,14.527,10.317,.211,material)
 }else{
   B(-.061,7.334,-10.292,14.664,16.485,20.493,material)
   B(-2,7.362,-25.421,10.944,16.477,9.829,material)
   B(-.212,10.977,-45.358,45.391,24.282,30.028,material)
   B(.003,2.477,.034,14.353,5.018,.115,iron)
 }
 B(-.233,59.612,-49.771,45.143,73.083,20.788,0xb7a882)
 // Behind the neck the hotel spans both black boxes. Its core and
 // curtain wall must clear the ironwork above the stage, not just the
 // sightline from the seats (top of the stage roof = 18.795 m).
 B(-.041,58.431,-23.534,14.206,78.672,31.594,0x2d4658)
 B(-.041,17.324,-18.976,14.194,3.598,22.478,0x2d4658)
 B(-.203,98.527,-39.145,15.762,5.932,19.997,slate)
 B(-.265,96.437,-49.811,45.149,.63,20.866,0xa79a84)
 if(lod>=2)B(0,5.178,2.018,11.297,.966,4.116,0x725544)
}
function towers(g,lod){
 const {k,group,X}=g,{box:B,rod:R}=k,close=!lod
 function glass(width,base,height,n,f,stone){
   const dx=width/n,dy=height/f
   const h=base+height*.5
   const metal=stone?0xc0b08e:0x263644
   X(0,h,.038,width,height,.066,stone?0x37424a:0x26475a,GLASS)
   for(let i=0;i<=n;i++){
     const x=-width*.5+dx*i
     B(x,h,.098,stone?.542:.062,height,.159,metal)
     if(!stone&&i%5===0)B(x,h,.181,.115,height,.183,iron)
   }
   for(let j=0;j<=f;j++){
     const y=base+j*dy
     B(0,y,.103,width,stone?.798:.159,.15,metal)
     if(!stone){
       B(0,y+.227,.101,width,.363,.105,0x263441)
       if(close)B(0,y+dy-.313,.116,width,.056,.121,0x15222d)
     }else if(close)B(0,y+.375,.124,width,.094,.189,0xd3c5a6)
   }
   if(!stone&&close)for(let i=1;i<n;i+=2)B(i*dx-width*.5+.043,h,.146,.029,height,.053,0x718490)
 }
 for(let t of D){
   group(-.233,0,-49.771+t*10.393,t===1?0:PI,()=>glass(44.988,23.499,72.013,18,21,true))
   group(-.233+t*22.563,0,-49.771,t*PI/2,()=>glass(20.436,23.495,72.03,8,21,true))
   group(-.041+t*7.099,0,-23.534,t*PI/2,()=>glass(31.508,19.799,77.882,22,22,false))
   group(-.041+t*7.099,0,-18.976,t*PI/2,()=>glass(22.397,16.259,3.51,16,1,false))
 }
 group(-.041,0,-7.737,0,()=>glass(14.108,16.264,81.386,10,23,false))
 for(let t of D){
   B(t*6.994,56.763,-7.494,.316,81.941,.436,0x31465a)
   B(t*4.632,56.771,-7.571,.142,81.943,.298,0x243240)
 }
 if(!close)return
 // Stepped mechanical penthouse and setback terrace above the marquee.
 for(let j=-5;j<=5;j++){
   if(abs(j)<2)continue
   const x=j*3.327,z=-52.399+sin(j*2.81)*2.08
   B(x,97.446,z,2.711,1.537,5.618,0x8c9090)
   B(x,98.241,z,2.662,.103,5.513,0xb2b4ae)
   for(let s of D)R(x,98.261,z+s*1.531,x,98.413,z+s*1.531,.898,0x343838,12)
   R(x-1.262,97.217,z,x-1.437,97.217,z,.194,slate)
 }
 for(let j=-3;j<=3;j++)B(j*2.06,15.952,-6.506,1.44,.684,1.043,0x535251)
 B(0,15.791,-3.629,14.312,.157,7.294,0xb5b1a6)
 for(let t of D)B(t*7.174,16.091,-3.877,.148,.899,7.443,cream)
 for(let j=-13;j<=13;j++)B(j*.535,16.279,-1.219,.042,.854,.041,iron)
 B(0,16.691,-1.218,13.941,.036,.047,iron)
}

function facade(g,lod){
 const {k,X,group,print}=g,{box:B,rod:R}=k,near=!lod
 const glaze=0xf0e8d6,shadow=0xa29482,frame=0x403d37
 for(let j of [-1,0,1]){
   const x=j*4.197
   B(x,8.829,.033,3.437,7.943,.311,shadow)
   for(let y of [6.871,10.834]){
     X(x,y,.272,3.322,3.362,.157,0x2a4656,GLASS)
     for(let t of D){
       B(x+t*1.693,y,.335,.153,3.591,.267,frame)
       B(x,y+t*1.716,.342,3.42,.107,.268,frame)
       B(x+t*.554,y,.373,.092,3.451,.178,frame)
       if(near)B(x+t*.646,y,.438,.029,3.435,.094,0x9c8b71)
     }
     B(x,y+.793,.339,3.388,.107,.222,frame)
   }
   B(x,8.846,.359,3.591,.597,.321,cream)
   if(near)for(let i=-5;i<=5;i++){
     const p=x+i*.283
     B(p,8.838,.536,.205,.348,.112,0xc2ad92)
     B(p,8.862,.606,.142,.24,.042,glaze)
   }
 }
 for(let t of D){
   const x=t*2.113
   B(t*6.774,9.486,.152,1.188,9.451,.844,cream)
   B(t*6.836,9.289,.606,.822,8.663,.198,ivory)
   B(t*6.112,9.573,.431,.233,9.636,.511,glaze)
   B(x,9.726,.193,.731,9.802,.88,cream)
   B(x,8.791,.489,.731,7.756,.418,glaze)
   B(x,5.087,.381,.884,.413,.848,limestone)
   for(let [y,s,w] of [[5.339,.128,.921],[5.417,.054,.88],[12.436,.131,.924],[12.963,.117,1.178],[13.113,.197,1.303]])
     B(x,y,.521,w,s,.631,glaze)
   if(near){
     for(let j=-3;j<=3;j++){
       R(x+j*.103,5.446,.684,x+j*.103,12.414,.684,.038,0xd4cbb8,7)
       R(x+j*.103-.034,5.446,.708,x+j*.103-.034,12.414,.708,.011,ivory,5)
     }
     for(let j of D){
       const c=x+j*.368
       R(c,12.729,.482,c,12.729,.767,.251,glaze,14)
       R(c,12.729,.771,c,12.729,.786,.198,shadow,13)
       R(c,12.729,.789,c,12.729,.824,.153,glaze,12)
       R(c,12.729,.825,c,12.729,.889,.074,limestone,9)
     }
     for(let j=0;j<=13;j++){
       B(t*6.842,5.106+j*.591,.713,.848,.021,.023,shadow)
       if(j%3===2)B(t*6.851,5.381+j*.587,.732,.211,.211,.097,glaze,0,0,PI/4)
     }
   }
 }
 B(0,13.763,.206,14.538,1.359,.642,glaze)
 for(let [y,h,d,c] of [[13.262,.14,.757,limestone],[13.446,.107,.881,glaze],[14.042,.131,.812,limestone],
   [14.271,.198,1.112,ivory],[14.435,.108,1.218,limestone],[14.616,.192,1.125,glaze],
   [15.537,.178,.829,ivory],[15.702,.163,.89,glaze]])B(0,y,d*.5-.067,14.838,h,d,c)
 B(0,15.096,.039,14.539,.826,.399,shadow)
 for(let i=-9;i<=9;i++)B(i*.755,15.108,.178,.116,.719,.527,ivory)
 if(near){
   for(let i=-23;i<=23;i++){
     const x=i*.312
     B(x,14.174,.623,.135,.197,.374,glaze)
     if(i%2)B(x,13.767,.539,.275,.272,.136,limestone,0,0,PI/4)
   }
   for(let i=-7;i<=7;i++){
     const x=i*.965
     B(x,15.003,.093,.091,.653,.613,glaze)
     B(x,15.217,.199,.144,.216,.503,limestone)
   }
   for(let t of D){
     B(t*6.881,15.397,.123,.789,1.289,.699,cream)
     B(t*6.891,16.113,.179,.861,.161,.824,glaze)
     R(t*6.889,16.168,.219,t*6.889,16.413,.219,.189,gold,11)
     k.sphere(t*6.889,16.488,.217,.144,.227,.153,ivory)
   }
 }
 // Retail returns flank the central bank of glazed bronze doors.
 for(let t of D){
   const x=t*5.524
   B(x,2.397,-.327,3.741,5.131,.268,iron)
   X(x,1.917,-.132,3.436,3.815,.102,0x2e393b,GLASS)
   for(let i of [-1,0,1])B(x+i*1.148,1.946,-.014,.075,3.869,.133,iron)
   B(x,3.522,.031,3.612,.089,.167,bronze)
   B(x,4.171,-.018,3.738,.718,.207,iron)
   B(x,4.617,.083,3.731,.176,.236,gold)
   print(t<0?'TICKETS':'RENAISSANCE',x,4.17,.106,t<0?1.618:2.751,.347,brass)
   X(x,1.806,-.029,1.721,2.694,.061,0x513141,MURAL)
   X(x,1.827,.047,1.444,2.489,.111,0x322326)
   print(t<0?'IN CONCERT':'HARLEM',x,2.414,.129,1.374,.274,ivory)
   print('VICTORIA',x,1.064,.125,1.217,.212,brass)
   for(let j=-7;j<=7;j++){
     const y=1.625+sin(j*1.716)*.092
     B(x+j*.081,y,.137,.059,.276+.71*abs(cos(j*.611)),.051,j%3?0xa44635:0xd69e61)
   }
 }
}
function blade(g,lod){
 const {k,group,print,X,arc}=g,{box:B,rod:R}=k,near=!lod
 const lamp=(x,y,z,r=.062,a=0)=>print('lamp',x,y,z,r,r,0xffd996,a,0,3.744)
 const z=3.236,h=10.419
 B(0,h,z,.367,10.749,1.824,bronze)
 for(let t of D){
   B(0,h,z+t*.881,.411,10.798,.077,gold)
   B(0,h,z+t*.704,.387,10.733,.061,ink)
   R(t*.132,5.153,z+t*.798,t*.132,15.822,z+t*.798,.043,brass,7)
 }
 for(let y of [6.812,9.891,12.992]){
   B(.001,y,1.312,.488,.143,2.338,iron)
   R(0,y-.134,2.389,0,y-1.1,.503,.062,iron,6)
 }
 for(let t of D)group(t*.21,0,z,t*PI/2,()=>{
   B(0,10.558,0,1.762,10.624,.063,iron)
   for(let u of D){
     B(u*.834,10.572,.061,.073,10.679,.092,gold)
     B(u*.744,10.551,.044,.037,10.668,.092,bronze)
     if(near)for(let i=0;i<59;i++)lamp(u*.834,5.421+i*.177,.129,.067)
   }
   for(let [j,ch] of [...'VICTORIA'].entries()){
     const y=14.402-j*1.121
     arc(0,y,.088,.579,.497,.064,.021,0xcf8e39,METAL,23,0,tau)
     if(near)for(let i=0;i<18;i++)lamp(.613*cos(i*tau/18),y+.531*sin(i*tau/18),.121,.066)
     print(ch,0,y,.149,ch==='I'?.278:.641,.907,0xffebad,0,0,1.742)
   }
   for(let y of [5.771,15.476]){
     B(0,y,.026,1.766,1.06,.098,bronze)
     B(0,y,.104,1.605,.911,.092,iron)
     if(near)for(let u of D)for(let j=-5;j<=5;j++)lamp(j*.145,y+u*.453,.168)
   }
   for(let j=-3;j<=3;j++){
     const H=.994-.172*abs(j)
     B(j*.196,15.943+H*.5,.095,.189,H,.155,bronze)
     if(near)for(let i=0;i<H/.159;i++)lamp(j*.196,15.976+i*.146,.189)
   }
 })
 R(0,15.865,z,0,17.121,z,.133,gold,10)
 k.sphere(0,17.14,z,.157,.238,.169,brass)
}
function marquee(g,lod){
 const {k,group,print,X,face}=g,{box:B,rod:R}=k,near=!lod
 const lamp=(x,y,z,r=.061,tilt=0)=>print('lamp',x,y,z,r,r,0xffda9e,0,tilt,3.591)
 const end=6.136
 B(0,4.117,2.027,12.267,.211,4.214,bronze)
 B(0,4.771,2.171,12.158,.921,4.063,ink)
 for(let i=0;i<20;i++){
   const at=j=>[6.123*(j/10-1),4.177+.913*(1-(j/10-1)**2)]
   const [x,z]=at(i),[X,Z]=at(i+1)
   const a=atan2(z-Z,X-x),w=hypot(x-X,z-Z)
   group((x+X)*.5,0,(z+Z)*.5,a,()=>{
      B(0,4.669,0,w+.014,1.349,.146,bronze)
      B(0,4.686,.089,w+.01,.986,.063,ink)
      for(let t of D){
        B(0,4.672+t*.603,.127,w+.018,.077,.069,brass)
        if(near)for(let j=-2;j<=2;j++)lamp(w*j/5,4.679+t*.512,.171,.072)
      }
   })
   for(let y of [4.018,5.293])face([x,y,z],[X,y,Z],[X,y,3.796],[x,y,3.796],0x9e7854,METAL)
 }
 for(let t of D){
   group(end*t,0,2.117,t*PI/2,()=>{
     B(0,4.662,0,4.307,1.336,.187,bronze)
     X(0,4.684,.101,4.016,1.046,.067,0xffecc1,LIGHT,1.173)
     for(let i of D){
       B(0,4.661+i*.587,.124,4.332,.157,.091,gold)
       B(i*2.054,4.681,.16,.169,1.167,.046,gold)
       if(near){
         for(let j=-15;j<=15;j++)lamp(j*.133,4.662+i*.585,.195,.076)
         for(let j=-3;j<=3;j++)lamp(2.06*i,4.684+j*.136,.195,.069)
       }
     }
     print('THE APOLLO STAGES AT THE VICTORIA',0,4.857,.162,3.641,.359,ink)
     print('LOCATED ON THE 3RD FLOOR',0,4.484,.163,2.842,.359,ink)
   })
   if(near){
     R(t*4.827,5.233,3.758,t*4.827,8.143,.389,.042,iron,6)
     R(t*4.827,5.287,3.765,t*4.827,8.139,.389,.016,bronze,5)
     R(t*6.119,3.822,4.183,t*6.119,5.592,4.183,.101,gold,9)
     k.sphere(t*6.119,5.625,4.183,.091,.131,.091,brass)
   }
 }
 if(!near)return
 B(0,3.989,1.977,12.067,.089,3.891,iron)
 for(let j=-9;j<=9;j++)B(j*.644,3.907,2.03,.079,.159,3.917,bronze)
 for(let j=0;j<=6;j++){
   const z=.273+j*.603
   B(0,3.917,z,11.791,.147,.093,gold)
   for(let i=-26;i<=26;i++)lamp(i*.219,3.815,z,.077,PI/2)
 }
 for(let j=-3;j<=3;j++)for(let i=-2;i<=2;i++){
   const x=j*1.28+.034,z=2.104+i*.612
   X(x,3.857,z,.156,.068,.155,0xffdda3,LIGHT,2.57)
 }
 print('THE APOLLO STAGES',0,4.768,5.269,4.009,.573,ivory,0,0,1.277)
}

// Restored white-and-gold vestibule. The four ornamental mirrors carry
// arched ironwork. Their lower panes show the warm opposite wall.
function coffer(g,x,y,z,r,light){
 const {ring,R,X,L,group}=g
 group(x,y,z,0,()=>{
   for(let [d,h,w,c,f] of [[1,.021,.039,limestone,STONE],[.932,.035,.017,gold,METAL],
     [.73,.052,.027,cream,STONE],[.65,.041,.063,limestone,STONE],[.51,.067,.034,bronze,METAL]])
     ring(0,-h,0,r*d,w,c,f,8)
   for(let j=0;j<8;j++){
     const a=j*PI/4
     group(0,0,0,a,()=>{
       X(0,-.033,r*.829,r*.701,.034,r*.196,cream,MURAL)
       X(0,-.059,r*.784,r*.297,.054,r*.058,ivory)
       X(0,-.077,r*.593,r*.173,.083,r*.127,ivory,MURAL)
     })
   }
   if(light){
     R(0,-.068,0,0,-.183,0,r*.393,bronze,METAL,20)
     ring(0,-.164,0,r*.429,.027,gold,METAL,24)
     ring(0,-.203,0,r*.341,.019,iron,METAL,24)
     R(0,-.186,0,0,-.205,0,r*.385,0xf6d996,LIGHT,15,2.644)
     for(let j=0;j<12;j++){
       const a=tau*j/12
       R(0,-.224,0,cos(a)*r*.362,-.219,sin(a)*r*.362,.021,trim,METAL,5)
       L(r*.271*cos(a),-.223,r*.271*sin(a),.058,.025,.058,j%2?0xd27638:0x438074,GLASS)
     }
     L(0,-.236,0,r*.15,.073,r*.15,0xffe29d,LIGHT,3.247)
   }
 })
}
function entry(g){
 const {X,R,print,group,arc,lathe}=g
 // A broad public threshold under the sign. Admit the player between
 // the open leaves, leaving the narrow side pair glazed and shut.
 X(0,-.046,-1.337,7.474,.209,2.971,travertine,TILE)
 X(0,3.843,-1.291,7.349,.213,2.877,limestone,STONE)
 X(0,4.39,-.603,7.393,.988,1.367,limestone)
 X(0,4.345,.176,6.778,.543,.181,0x253041)
 print('THE APOLLO STAGES',0,4.367,.299,3.381,.333,ivory)
 for(let t of D){
   X(t*3.557,2.008,-1.321,.314,4.228,2.898,0x4b4238,METAL)
   X(t*3.547,1.855,.063,.149,3.925,.104,gold,METAL)
   X(t*2.27,1.405,door,2.211,2.831,.128,bronze,METAL)
   for(let i=0;i<2;i++){
     const x=t*(1.697+i*1.079)
     X(x,1.478,door+.004,.935,2.342,.167,0x867769,GLASS)
     for(let j=0;j<=4;j++)X(x,.354+j*.575,door,.983,.036,.226,trim,METAL)
     X(x,1.47,door,.037,2.306,.225,trim,METAL)
     X(x,1.085,door,.989,.097,.254,gold,METAL)
     X(x,.235,door,1.034,.336,.224,bronze,METAL)
     R(x+t*.326,.885,door+.153,x+t*.326,1.665,door+.153,.026,brass)
   }
   X(t*1.136,1.413,door,.117,2.852,.287,trim,METAL)
   group(t*1.121,0,door-.603,-t*PI/2,()=>{
     for(let s of D)X(s*.547,1.448,.003,.084,2.699,.091,bronze,METAL)
     for(let y of [.314,1.061,2.739])X(0,y,.004,1.115,y===.314?.481:.096,.145,bronze,METAL)
     R(.424,.92,.123,.424,1.688,.123,.031,gold,METAL,7)
   })
 }
 X(0,3.316,door,6.913,1.026,.403,limestone)
 X(0,2.847,door,6.952,.11,.526,bronze,METAL)
 print('VICTORIA THEATER',0,3.222,door+.22,2.974,.315,trim)
 print('233',0,3.296,door-.221,.534,.318,trim,PI)
 for(let j=-3;j<=3;j++){
   R(j*.92,3.743,-1.254,j*.92,3.676,-1.254,.154,trim,METAL,10)
   R(j*.92,3.676,-1.254,j*.92,3.653,-1.254,.113,0xffdc8d,LIGHT,10,2.985)
 }
 // Rounded historic ticket kiosk on the western jamb.
 group(ticket-.321,0,-.817,0,()=>{
   lathe(0,0,0,[[.961,.023],[.957,.164],[.902,.211],[.897,1.089],[.994,1.114],[.992,1.188],[.877,1.256]],bronze,METAL,20)
   R(0,1.182,0,0,2.93,0,.883,0x3b4145,GLASS,20)
   for(let j=0;j<20;j++){
     const a=j*PI/10,x=.879*sin(a),z=.879*cos(a)
     R(x,1.153,z,x,3.108,z,.026,brass,METAL,5)
     R(x,.111,z,x,1.124,z,.024,edge,METAL,5)
   }
   lathe(0,0,0,[[.933,2.775],[1.03,2.849],[1.039,3.089],[.948,3.258],[.958,3.347],[.876,3.414]],gold,METAL,18)
   R(0,3.348,0,0,3.427,0,.911,iron,METAL,18)
   X(0,2.942,1.024,1.18,.294,.179,iron)
   print('TICKETS',0,2.935,1.135,1.043,.193,brass)
   arc(0,1.949,.884,.118,.136,.016,.056,gold,METAL,18,0,tau)
 })
}
function mirrors(g){
 const {X,R,L,arc,lathe,group}=g
 for(let t of D)group(t*3.538,0,-7.939,-t*PI/2,()=>{
   X(0,2.199,-.065,10.957,4.574,.253,ivory)
   X(0,.178,.089,10.962,.291,.199,limestone)
   for(let z of [-4.127,0,4.127]){
     lathe(z,0,.143,[[.358,.056],[.367,.219],[.322,.241],[.317,.341],[.277,.373],[.239,3.485],[.269,3.519],[.267,3.589],[.354,3.681],[.352,3.763]],ivory,STONE,18)
     for(let j=0;j<=14;j++){
       const a=j*PI/14
       R(z+.264*cos(a),.379,.142+.264*sin(a),z+.228*cos(a),3.532,.142+.228*sin(a),.017,cream,STONE,5)
     }
     X(z,3.716,.154,.733,.129,.724,bronze,METAL)
     X(z,3.803,.212,.802,.071,.814,cream)
   }
   for(let s of D){
     const x=2.036*s,y=2.496,w=1.069
     X(x,1.425,.113,w*2,2.145,.081,0x716454,GLASS)
     X(x,1.452,.164,.042,2.159,.072,iron,METAL)
     const color=t<0&&s<0?0x34251b:0x837261
     const p=[x,y,.145],I=[]
     for(let j=0;j<=16;j++){
       const a=PI*j/16
       p.push(x+cos(a)*w,y+.753*sin(a),.145)
       if(j)I.push(0,j,j+1)
       if(j%4===0)R(x,y,.206,x+w*cos(a),y+.753*sin(a),.196,.014,iron,METAL,5)
     }
     g.mesh(p,I,color,GLASS)
     arc(x,y,.174,w,.754,.045,.064,iron,METAL,21)
     arc(x,y,.174,.416,.379,.025,.046,trim,METAL,14)
     for(let j=-2;j<=2;j++)X(x+j*w*.5,1.437,.187,.028,2.113,.044,iron,METAL)
     for(let j=0;j<=4;j++)X(x,.372+j*.531,.189,w*2+.02,.028,.044,iron,METAL)
     X(x,3.477,.119,2.709,.196,.115,0x5c462e,MURAL)
     for(let h of [.382,3.618])X(x,h,.227,2.467,.064,.195,bronze,METAL)
   }
 })
}
function lobby(g){
 const {X,R,ring,group,print}=g,cz=-7.949
 X(0,-.079,cz,7.156,.274,10.913,travertine,TILE)
 X(0,4.496,cz,7.183,.244,11.046,cream)
 for(let [w,d,h,y,c,f] of [[6.201,9.627,.054,.066,bronze,METAL],[6.02,9.481,.035,.069,limestone,STONE],
   [6.754,10.643,.377,3.872,ivory,STONE],[6.79,10.651,.146,3.829,gold,METAL],
   [6.353,10.246,.152,4.11,cream,STONE],[6.146,10.019,.067,4.206,0xffdf9e,LIGHT],
   [5.998,9.863,.057,4.287,ivory,STONE]]){
   const t=y<1?.013:h,b=y<1?h:.188
   for(let s of D){
     X(s*w*.5,y,cz,b,t,d+b,c,f,f===LIGHT?2.818:1)
     X(0,y+.003,cz+s*d*.5,w,t,b,c,f,f===LIGHT?2.776:1)
   }
 }
 for(let j=-1;j<=1;j++)coffer(g,0,4.381,cz+j*3.296,1.419,true)
 for(let t of D)for(let s of D){
   coffer(g,t*1.876,4.369,cz+s*1.666,.926,false)
   for(let u of [0,1]){
     if(!u&&s<0)continue
     const x=t*1.989,z=cz+s*(u?3.189:0)
     X(x,4.336,z,1.047,.099,1.079,limestone,MURAL)
     X(x,4.264,z,.938,.053,.969,cream)
     ring(x,4.221,z,.326,.021,bronze,METAL,16)
   }
 }
 for(let t of D){
   X(t*4.958,2.41,exit,3.781,5.071,.322,cream)
   X(t*3.037,1.787,exit,.172,3.509,.487,ivory)
   X(t*3.063,.441,exit,.248,.832,.493,limestone)
 }
 X(0,3.858,exit,6.217,1.418,.364,cream)
 X(0,3.13,exit,6.249,.154,.519,bronze,METAL)
 X(0,3.261,exit,6.349,.108,.538,ivory)
 print('THE APOLLO STAGES',0,3.497,exit+.211,2.236,.242,trim)
}

function rail(g,x,y,z,X,Y,Z,count){
 const {R,lathe}=g
 R(x,y+.945,z,X,Y+.945,Z,.075,limestone,STONE,9)
 R(x,y+.134,z,X,Y+.134,Z,.099,cream,STONE,8)
 for(let i=0;i<=count;i++){
   const t=i/count,u=lerp(x,X,t),h=lerp(y,Y,t),v=lerp(z,Z,t)
   if(!i||i===count){
     lathe(u,h,v,[[.151,-.091],[.148,.243],[.113,.269],[.106,.873],[.149,.909],[.158,1.019],[.113,1.048]],cream,STONE,8)
     R(u,h+1.042,v,u,h+1.072,v,.117,bronze,METAL,9)
   }else lathe(u,h,v,[[.084,.139],[.081,.265],[.043,.316],[.076,.457],[.078,.557],[.047,.661],[.042,.828],[.083,.867],[.091,.976]],ivory,STONE,7)
 }
}
function stairway(g){
 const {X,R,group,print}=g,{x,z,bend,bx,bz,top}=stair
 const dz=(z-bend)/14,dx=(top-bx)/15
 for(let j=0;j<14;j++){
   const v=z-(j+.5)*dz,h=first(v)
   X(x,h*.5,v,2*half,h,dz+.003,0xb8a993,TILE)
   X(x,h-.014,v+.451*dz,2*half+.016,.043,.061,ivory,STONE)
 }
 X(x,middle*.5,turn,2*half,middle,bend-bz,travertine,TILE)
 for(let j=0;j<15;j++){
   const u=bx+(j+.5)*dx,h=last(u)
   X(u,h*.5,turn,dx+.002,h,bend-bz,travertine,TILE)
   X(u-dx*.436,h-.014,turn,.054,.044,bend-bz+.011,ivory,STONE)
 }
 for(let t of D){
   const p=x+t*1.012,q=turn+t*1.018
   rail(g,p,street,z,p,middle,bend,16)
   rail(g,bx,middle,q,top,landing,q,15)
 }
 rail(g,x-1.012,middle,bend,x-1.012,middle,bz+.093,7)
 rail(g,x-1.012,middle,bz+.093,bx,middle,bz+.093,7)
 // The grand landing overlooks the lower hotel reception desk.
 X(-1.771,landing-.134,-26.893,10.183,.268,7.024,travertine,TILE)
 X(1.503,landing-.126,turn,3.436,.252,bend-bz,travertine,TILE)
 X(-3.518,landing-.314,bz,6.606,.414,.198,cream)
 X(1.516,landing-.312,bend,3.461,.424,.207,cream)
 rail(g,-6.613,landing,bz-.126,-.273,landing,bz-.126,22)
 rail(g,-.122,landing,bend+.016,3.281,landing,bend+.016,12)
 for(let j=-3;j<=3;j++){
   const x=-3.59+j*.936
   X(x,landing-.478,bz+.116,.196,.321,.443,ivory)
   X(x,landing-.693,bz-.002,.214,.147,.334,limestone)
 }
 // Backlit reception and tall globe lamps in front of the staircase.
 group(-2.052,street,-20.373,0,()=>{
   X(0,.479,0,3.344,.951,.789,gold,METAL)
   X(0,.984,0,3.379,.056,.816,bronze,METAL)
   X(0,.135,.396,3.316,.061,.072,0xffc97b,LIGHT,2.17)
   print('RENAISSANCE',0,.549,.42,1.679,.198,trim)
   print('HARLEM',0,.344,.417,.659,.119,trim)
   for(let d of D){
     R(d*1.457,1.009,.162,d*1.457,1.726,.162,.023,bronze)
     g.L(d*1.457,1.808,.162,.147,.147,.147,0xffebc9,LIGHT,2.799)
     X(d*.785,1.168,.016,.564,.397,.064,ink,METAL,1,0,-.097)
     R(d*.783,.977,0,d*.783,1.119,0,.063,iron)
   }
 })
}
function atrium(g){
 const {X,R,group,print}=g
 X(0,-.084,-16.873,13.872,.284,7.173,travertine,TILE)
 X(-1.805,-.093,-25.432,10.298,.302,9.961,travertine,TILE)
 X(-6.978,5.262,-21.847,.225,10.848,17.076,cream)
 for(let y of [4.201,4.373,7.955,8.457]){
   X(-6.793,y,-25.388,.116,.117,9.781,limestone,STONE)
   X(-6.814,y-.112,-25.392,.074,.066,9.782,ivory,STONE)
 }
 X(-6.834,.517,-25.392,.093,.917,9.781,edge,STONE)
 X(-6.798,1.035,-25.392,.148,.122,9.718,limestone,STONE)
 X(-6.758,8.808,-25.392,.173,.231,9.682,bronze,METAL)
 X(6.793,5.211,-16.893,.188,10.718,7.245,cream)
 X(4.945,5.216,-20.492,3.818,10.699,.359,ivory)
 X(3.182,5.121,-25.457,.255,10.683,9.977,ivory)
 X(-.018,7.153,exit,14.003,5.891,.249,cream)
 X(-.03,10.199,-16.873,13.932,.342,7.255,trim)
 X(-1.799,10.195,-25.452,10.292,.354,10.062,trim)
 X(-1.774,6.563,arch,10.338,7.244,.236,ivory)
 // Leave the ground-floor gallery door open in the north wall.
 for(let t of D){
   X(-1.721+t*3.318,1.541,arch+.158,3.621,3.152,.457,cream)
   X(-1.721+t*1.512,1.432,arch+.451,.123,2.864,.163,bronze,METAL)
   X(-1.721+t*1.534,1.401,arch+.066,.072,2.765,.869,iron,METAL)
 }
 X(-1.722,2.949,arch+.364,3.229,.336,.276,trim,METAL)
 print('LAURA & FRANK BAKER GALLERY',-1.726,2.958,arch+.514,2.941,.166,ivory)
 for(let t of D){
   group(t*6.658,0,-16.873,-t*PI/2,()=>{
     for(let y of [3.921,4.278,7.929,8.522])X(0,y,.082,7.008,.098,.134,limestone,STONE)
     X(0,.236,.024,7.132,.397,.113,edge)
     if(t>0)for(let j of [-1,0,1]){
       const x=j*2.225
       X(x,1.389,.091,1.609,2.714,.222,bronze,METAL)
       for(let t of D)X(x+t*.339,1.333,.212,.672,2.561,.106,0xb8997d,METAL)
       X(x,2.594,.283,.73,.133,.122,0xffead4,LIGHT,2.131)
       X(x-.856,1.106,.235,.116,.342,.09,trim,METAL)
     }
   })
   for(let z of [-13.567,-20.146]){
     X(t*6.457,4.542,z,.581,9.433,.388,ivory)
     X(t*6.463,4.922,z,.658,.222,.594,limestone)
   }
 }
 X(4.938,1.087,-20.225,3.329,2.069,.176,0x71695f,MURAL)
 for(let a of [-1,1]){
   print(a<0?'VICTORIA':'RENAISSANCE',4.935,1.224+a*.384,-20.098,2.117,.275,ivory)
 }
 for(let y of [4.461,4.593,9.048,9.221])X(0,y,exit-.206,13.552,.077,.185,limestone)
 // Restored timber skylight in the double-height room.
 for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){
   const x=i*1.145,z=-16.749+j*.765
   const center=abs(i)<=2&&abs(j)<4
   X(x,9.944,z,1.116,.144,.748,center?0xfff1db:0x6a716c,center?LIGHT:GLASS,center?2.945:1)
   X(x,9.842,z+.358,1.149,.169,.079,trim,WOOD)
   if(!center)X(x,9.861,z,.831,.096,.464,0x807871)
 }
 for(let j=-5;j<=6;j++){
   const x=(j-.5)*1.145
   X(x,9.813,-16.752,j===-2||j===3?.211:.081,.189,6.884,trim,WOOD)
   if(j===-2||j===3)X(x,9.669,-16.763,.081,.067,6.899,brass,METAL)
 }
 for(let i=0;i<5;i++){
   const z=-21.451-1.764*i
   X(-1.802,9.902,z,10.089,.169,.184,wood,WOOD)
   for(let j of [-1,0,1]){
     const x=-1.822+j*3.127
     X(x,9.834,z-.691,2.643,.163,1.208,bronze,METAL)
     X(x,9.729,z-.715,2.429,.054,1.016,0xffead4,LIGHT,2.734)
     for(let t of D)X(x+t*.451,9.667,z-.714,.049,.069,1.044,gold,METAL)
   }
 }
 X(-1.948,landing+1.627,arch+.317,6.279,2.858,.117,0x746456,MURAL)
 X(-1.951,landing+1.603,arch+.391,5.971,2.493,.121,trim,WOOD)
 print('VICTORIA',-1.951,landing+1.691,arch+.492,3.741,.464,brass)
 print('HARLEM',-1.951,landing+1.241,arch+.484,1.609,.184,pale)
}
function liftDoors(g){
 const {X,group,R,print}=g
 for(let [i,y] of levels.entries())group(3.006,y,elevator[1],-PI/2,()=>{
   X(0,1.321,.036,2.388,2.674,.117,0x765039,METAL)
   X(0,1.176,.128,2.019,2.318,.115,trim,WOOD)
   for(let t of D){
     X(t*.453,1.138,.195,.892,2.256,.082,0xc8a983,DOOR)
     X(t*.989,1.169,.143,.132,2.328,.211,gold,METAL)
     X(t*.907,1.157,.254,.031,2.317,.031,0xffcf84,LIGHT,1.438)
     X(t*.868,1.164,.245,.018,2.259,.026,bronze,METAL)
     X(t*.024,1.164,.245,.019,2.259,.021,bronze,METAL)
     X(t*.469,.128,.246,.846,.053,.025,bronze,METAL)
     X(t*.471,2.183,.244,.828,.061,.024,gold,METAL)
     X(t*.453,2.136,.244,.814,.018,.018,trim,METAL)
   }
   X(0,.023,.263,2.176,.039,.531,bronze,METAL)
   for(let j=0;j<3;j++)X(0,.048,.32+j*.073,2.096,.018,.017,ink,METAL)
   X(0,2.348,.164,2.127,.134,.169,ivory)
   X(0,2.378,.254,2.197,.027,.067,bronze,METAL)
   X(0,2.328,.251,2.071,.018,.058,brass,METAL)
   X(0,2.546,.185,1.716,.249,.194,ink)
   print(i===0?'GALLERY':i===1?'GRAND STAIR':'APOLLO STAGES',0,2.552,.297,1.535,.158,ivory)
   R(1.428,.957,.066,1.428,1.427,.066,.045,bronze)
   X(1.423,1.214,.056,.177,.493,.077,trim,METAL)
   X(1.431,1.862,.118,.432,.562,.111,trim,METAL)
   print(String(i+1),1.426,1.872,.193,.285,.397,pale)
   X(-1.872,1.567,.055,1.127,1.426,.151,trim,METAL)
   X(-1.872,1.567,.142,1.092,1.396,.043,ink,METAL)
   print('VICTORIA',-1.863,2.088,.185,.864,.139,brass)
   for(let j=0;j<3;j++){
     const h=1.174+.313*j
     X(-1.879,h-.133,.162,1.014,.016,.024,j===i?brass:bronze,METAL)
     print(String(j+1),-2.287,h,.196,.092,.144,j===i?amber:ivory)
     print(j===0?'GALLERY':j===1?'GRAND STAIR':'APOLLO STAGES',-1.764,h,.197,j===0?.454:.766,.091,j===i?brass:ivory)
   }
   for(let s of D)R(1.424,1.211+s*.091,.142,1.424,1.211+s*.091,.181,.051,0xffca6c,LIGHT,8,1.99)
 })
}

const photos=[['08',980,1024],['10',979,1024],['11',989,1024],['14',979,1024],
 ['17',1024,1021],['20',965,1024],['69',975,1024],['71',983,1024]]
function projection(k){
 const {T}=k,c=k.shared.victoria
 if(!c.archive){
   const map=k.tex(4,4,(ctx,w,h)=>{ctx.fillStyle='#715c51';ctx.fillRect(0,0,w,h)})
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=4
   const m=c.archive=new T.MeshBasicMaterial({map,color:0xf9f5ee})
   m.name='Victoria · Gordon Parks, Harlem 1943'
   m.userData.victoria=5;m.userData.noShadow=true
   if(typeof Image!=='undefined'){
     const image=new Image()
     image.decoding='async'
     image.onload=()=>{map.image=image;map.needsUpdate=true}
     image.src='./data/victoria-parks.webp'
   }
 }
 const plane=new T.PlaneGeometry(),m=new T.Matrix4()
 return (i,x,y,z,h)=>{
   const [,w,H]=photos[i],u=(i%4)*384,v=(i>>2)*336
   for(let j=0;j<4;j++)plane.attributes.uv.setXY(j,(u+6+(j%2)*372)/1536,1-(v+6+(j>>1)*324)/672)
   k.add(plane,c.archive,m.makeScale(h*w/H,h,1).setPosition(x,y,z))
 }
}
function gallery(g){
 const {X,R,k,group,print}=g,plate=projection(k)
 const cx=-2.949,cz=-35.607
 X(cx,-.076,cz,11.968,.268,10.697,0xb5a18e,TILE)
 X(cx,4.904,cz,11.958,.244,10.688,ivory)
 X(cx,2.329,-40.993,11.893,4.966,.317,ivory)
 for(let t of D){
   const x=cx+t*5.832
   X(x,2.41,cz,.219,4.852,10.841,ivory)
   X(x-t*.109,.202,cz,.115,.326,10.779,edge)
   X(x-t*1.384,4.485,cz,.061,.085,9.585,iron,METAL)
   for(let j=0;j<5;j++){
     R(x-t*1.387,4.471,cz-3.927+j*1.975,x-t*1.514,4.196,cz-3.927+j*1.975,.067,ink,METAL)
     R(x-t*1.516,4.195,cz-3.927+j*1.975,x-t*1.538,4.174,cz-3.927+j*1.975,.05,0xfff1d9,LIGHT,8,2.788)
   }
 }
 X(-7.762,2.376,-30.441,2.204,4.947,.129,ivory)
 X(-1.779,3.782,-30.471,10.233,1.709,.183,ivory)
 print('HARLEM IN FOCUS',cx,3.787,-40.791,5.983,.577,ink)
 print('GORDON PARKS',cx,3.243,-40.79,2.661,.262,iron)
 function panel(j,x,y,h){
   const w=h*photos[j][1]/photos[j][2]
   X(x,y,.04,w+.204,h+.217,.079,iron,METAL)
   X(x,y,.093,w+.143,h+.148,.032,0xfffcf3,STONE)
   plate(j,x,y,.122,h)
   X(x-w*.389,y-h*.5-.251,.081,w*.243,.137,.042,cream)
   for(let i of [-1,0,1])X(x-w*.389,y-h*.5-.244+i*.018,.104,w*.173+(i+1)*.014,.011,.014,iron)
 }
 group(cx,0,-40.829,0,()=>{
   panel(1,-3.514,1.948,1.934)
   panel(5,-.986,1.948,1.932)
   panel(2,1.615,1.949,1.943)
   print('NEW YORK 1943',3.751,2.746,.089,1.401,.201,iron)
   for(let j=0;j<16;j++)X(3.751,2.499-j*.048,.093,1.213+.12*sin(j*3.471),.016,.018,0x665946)
 })
 group(-8.658,0,cz,PI/2,()=>{
    panel(4,-2.979,1.761,1.913)
    panel(3,1.712,1.976,2.017)
 })
 group(2.771,0,cz,-PI/2,()=>{
    panel(7,-3.293,1.796,1.871)
    panel(6,-.146,1.914,1.953)
    panel(0,3.276,1.831,1.779)
 })
 for(let [x,z] of cases){
   X(x,.294,z,.784,.446,2.67,0x513b2d,WOOD)
   X(x,.542,z,.819,.113,2.716,0x76523c,WOOD)
   X(x,.102,z,.707,.088,2.517,iron,METAL)
   for(let t of D)X(x,.598,z+t*1.207,.788,.037,.119,trim,WOOD)
 }
}
function gathering(g){
 const {X,R,group,print}=g,y=studios
 X(-1.69,y-.123,-27.089,10.295,.246,6.781,0xb7a99d,TILE)
 X(-.796,y-.118,-37.989,10.045,.236,15.334,0xa39285,TILE)
 X(-1.839,y+1.912,-23.652,10.315,4.122,.216,cream)
 X(-1.848,y+3.989,-27.072,10.268,.267,6.866,ivory)
 X(-.794,y+4.159,-37.93,10.198,.248,15.49,cream)
 for(let t of D)X(-1.843+t*5.013,y+1.927,-27.121,.268,4.007,6.671,cream)
 X(-6.182,y+1.927,arch,.909,4.111,.21,wood,WOOD)
 X(3.648,y+1.934,arch,1.091,4.103,.207,wood,WOOD)
 X(-1.267,y+3.574,arch,9.471,.876,.427,0x30272c,WOOD)
 print('BNY MELLON LOBBY',-1.209,y+3.535,arch+.239,4.395,.429,ivory)
 X(-.836,y+2.169,-45.634,10.153,4.375,.272,plum,VELVET)
 for(let r of rooms){
   const x=r.x+r.half*r.sign,z=r.z+r.door
   group(x,y,z,r.sign*PI/2,()=>{
     for(let s of D)X(s*1.18,1.591,.168,.156,3.328,.281,bronze,METAL)
     X(0,3.269,.184,3.173,.562,.213,ink)
     print(r.id===3?'THEATER 1':'JONELLE PROCOPE THEATER',0,3.289,.318,r.id===3?1.699:2.932,.236,ivory)
     X(0,2.984,.183,2.393,.062,.199,amber,LIGHT,2.526)
   })
 }
 for(let j=0;j<8;j++){
   const z=-31.692-1.848*j
   for(let t of D){
     const x=-.827+t*4.704
     if(z> -32.206){
       X(x,y+2.042,-31.361,.329,4.084,1.993,0x602a31,VELVET)
       X(x-t*.261,y+2.036,-31.374,.137,3.987,1.866,0xbe925f,GRID)
     }
     X(t*2.498-.73,y+3.951,z,1.153,.148,.788,bronze,METAL)
     X(t*2.495-.731,y+3.862,z,1.044,.058,.687,pale,LIGHT,2.668)
   }
   X(-.826,y+3.921,z+.597,9.821,.204,.104,trim,WOOD)
 }
 for(let x of [-5.423,-2.863,-.323,2.147])X(x,y+3.722,-26.81,.216,.18,4.742,pale,LIGHT,2.029)
 X(-.802,y+2.146,-45.376,6.97,2.804,.327,iron)
 print('APOLLO',-.816,y+2.476,-45.186,4.76,.974,0xff4524,0,0,2.783)
 print('VICTORIA THEATER',-.816,y+1.595,-45.187,3.922,.391,pale)
 for(let x of [-3.765,2.116]){
   R(x,y,-45.022,x,y+3.905,-45.022,.092,bronze,METAL)
   R(x,y+.138,-44.927,x,y+3.707,-44.927,.021,brass,LIGHT,6,2.551)
 }
}

function room(g,q){
 const {X,R,group,print}=g,{front,back,half,door}=q,d=front-back,z=(front+back)*.5
 X(0,-.146,z,2*half+.122,.292,d+.167,0x2c2c30,STAGE)
 X(0,8.231,z,2*half+.172,.216,d+.294,ink,METAL)
 X(0,4.013,back,2*half+.107,8.391,.211,violet,VELVET)
 X(0,4.141,front,2*half+.115,8.491,.221,black,VELVET)
 for(let t of D){
   const x=half*t
   if(t===q.sign){
     X(x,4.117,(back+door-1.099)*.5,.221,8.414,door-1.099-back,plum,VELVET)
     X(x,4.117,(front+door+1.099)*.5,.221,8.414,front-door-1.099,plum,VELVET)
     X(x,5.612,door,.218,5.293,2.199,plum,VELVET)
     group(x,0,door,-t*PI/2,()=>{
       X(0,3.131,.25,2.642,.261,.169,iron)
       X(0,3.489,.263,.633,.337,.189,0xac2723,LIGHT,2.019)
       print('EXIT',0,3.486,.383,.489,.184,pale)
       for(let s of D)X(s*1.131,1.588,.093,.104,3.191,.345,ink)
     })
   }else X(x,4.077,z,.214,8.369,d,violet,VELVET)
   const n=q.id===3?6:5
   for(let j=0;j<n;j++){
     const v=back+1.659+j*(d-3.259)/(n-1),y=4.496
     if(t===q.sign&&abs(v-door)<1.661)continue
     X(x-t*.137,y,v,.108,4.108,1.483,0xb9896c,GRID)
     for(let s of D){
       X(x-t*.224,y,v+s*.735,.067,4.291,.052,bronze,METAL)
       X(x-t*.24,y+s*2.081,v,.094,.064,1.518,brass,METAL)
       for(let i=0;i<2;i++){
         R(x-t*.22,2.514+i*1.964,v+s*.709,x-t*.224,4.469+i*1.976,v-s*.709,.026,wood,METAL,5)
       }
     }
     if(j%2===1)X(x-t*.247,4.433,v-.727,.026,3.891,.041,0xe7904d,LIGHT,.91)
   }
   if(q.id===3){
     X(t*4.189,4.526,front-.92,1.018,8.874,1.542,black,VELVET)
     for(let j=0;j<6;j++){
       X(t*4.186,6.737-.226*j,front-2.123,.493,.216,.328,iron,METAL,1,.07*t,-.014*j)
       X(t*4.192,6.702-.226*j,front-2.297,.411,.154,.031,black,GRID,1,.07*t,-.014*j)
     }
   }
 }
 // Fly grid, yokes, cables and light bodies. Local warm/cool pools are
 // evaluated on the unraised black floor, with a shadow line at the drape.
 for(let x=-5;x<=5;x+=2){
   X(x,7.683,z,.119,.153,d-.176,ink,METAL)
   for(let i=-2;i<=2;i++)R(x,7.76,z+i*2.11,x,8.163,z+i*2.11,.027,iron,METAL,5)
 }
 for(let j=0;j<9;j++){
   const v=back+(j+.5)*d/9
   X(0,7.425,v,2*half-.116,.158,.126,ink,METAL)
   if(j%2)continue
   for(let i=-2;i<=2;i++){
     const x=i*2.329
     X(x,7.18,v,.436,.381,.073,iron,METAL)
     R(x,7.224,v-.041,x*.99,6.853,v+.228,.152,black,METAL,9)
     R(x*.99,6.85,v+.236,x*.989,6.818,v+.257,.116,abs(i+j)%3?0xffdea2:0x8279ff,LIGHT,10,4.463)
   }
 }
 X(0,6.037,back+.131,2*half-.779,.237,.863,iron,METAL)
 for(let x=-4;x<=4;x++)R(x*1.376,6.153,back+.437,x*1.376,7.074,back+.437,.022,ink)
 R(-5.997,7.059,back+.453,5.997,7.059,back+.453,.044,black)
 for(let x of [-3.633,0,3.633]){
   X(x,6.698,back+.029,3.284,1.059,.221,0x152335,GLASS)
   X(x,6.196,back+.158,3.494,.073,.311,iron)
 }
}
function blackbox(g,q){
 const {X,R,L,print,group}=g,{front,half}=q
 const w=q.id===3?7.376:6.446
 for(let j=-28;j<=28;j++){
   const x=j*.221,z=front-.321+.053*sin(j*1.385)
   R(x,.011,z,x,7.781,z,.144,0x321b35,VELVET,5)
 }
 X(0,3.78,front-.684,w,4.828,.144,black)
 X(0,3.782,front-.764,w-.146,4.705,.043,0x211f27,STAGE)
 print('APOLLO',0,3.945,front-.81,w*.757,1.528,0xff391e,PI,0,1.634)
 print(q.id===3?'THEATER 1':'JONELLE PROCOPE THEATER',0,2.901,front-.82,w*.643,.316,0xdaad90,PI)
 for(let s of D){
   X(s*4.093,.218,front-1.037,.511,.436,.661,black,METAL)
   R(s*4.117,.233,front-1.394,s*4.117,.238,front-1.333,.156,iron,METAL,12)
 }
 if(q.id===4){
   X(0,.009,5.854,4.347,.018,2.892,0x813440,MURAL)
   for(let t of D){
     X(0,.02,5.854+t*1.356,4.257,.016,.116,bronze,GRID)
     X(t*2.068,.021,5.854,.134,.014,2.797,cream,MURAL)
   }
   for(let s of [-1,1])group(s*1.107,0,6.144,PI-s*.322,()=>{
     X(0,.392,.042,.742,.19,.617,0x9d6c54,VELVET)
     X(0,.722,-.268,.744,.628,.109,0x865946,VELVET)
     for(let t of D){
       X(t*.357,.581,-.039,.104,.114,.664,0x814a3b,WOOD)
       for(let r of D)R(t*.286,.412,r*.246,t*.339,.025,r*.298,.033,trim,WOOD)
     }
   })
   R(0,.028,5.908,0,.669,5.908,.035,gold)
   R(0,.681,5.908,0,.726,5.908,.366,wood,WOOD,18)
   for(let x of [-.16,.156])R(x,.73,5.883,x,.934,5.883,.066,0x8ba7aa,GLASS,10)
 }else{
   R(0,.017,5.534,0,.082,5.534,.198,ink,METAL,16)
   R(0,.071,5.534,0,1.612,5.534,.017,iron,METAL)
   R(0,1.614,5.558,0,1.682,5.315,.034,ink,METAL,8)
   L(0,1.684,5.304,.051,.051,.064,0x959595,METAL)
   for(let i=0;i<3;i++)R(-2.127,.023,6.519,-2.079+.226*cos(i*tau/3),.666,6.534+.23*sin(i*tau/3),.026,iron,METAL,7)
   R(-2.122,.669,6.522,-2.122,.759,6.522,.249,wood,WOOD,15)
 }
}
function seating(g,q){
 const {X,R,k,T,frame}=g,tall=q.id===3
 const w=tall?10.734:13.302,rows=q.bank
 const chairs=[]
 for(let j=0;j<rows.length;j++){
   const {spans,z,y}=rows[j]
   if(j){
     const span=tall?[[0,w]]:[[-4.399,4.621],[4.399,4.621],...(j<4?[[0,1.808]]:[])]
     for(let [x,W] of span){
       X(x,y*.5,z,W,y,q.pitch+.002,0x26222b,VELVET)
       X(x,y-.019,z+q.pitch*.468,W,.037,.069,0x635762,METAL)
     }
   }
   for(let [cx,n] of spans)for(let m=0;m<n;m++){
     const x=cx+(m+.5-n*.5)*q.step
     const a=(m===0||m===n-1)&&n>4?-Math.sign(x)*.129:0
     chairs.push([x,y+.009,z,a])
   }
 }
 for(let t of D){
   const center=t*(tall?5.961:1.489),w=tall?1.185:1.177
   for(let j=1;j<=2*(q.rows-1);j++){
     const y=j*q.rise*.5,z=q.start-j*q.pitch*.5
     X(center,y*.5,z,w,y,q.pitch*.5+.001,0x302c32,STAGE)
     X(center,y-.023,z+.211,w,.044,.051,0xe1dbcf,LIGHT,1.538)
     if(j%2===0){
       const x=t*(tall?6.478:2.113)
       R(x,y-.088,z,x,y+.988,z,.019,iron,METAL,6)
       R(x,y+.984,z,x,y+.983,z+.569,.025,ink,METAL,6)
       R(x,y+.983,z+.569,x,y+.558,z+.569,.018,iron,METAL,5)
     }
   }
   const y=(q.rows-1)*q.rise
   X(center,y*.5,rows.at(-1).z-.41,w,y,.381,iron,VELVET)
 }
 if(!k.parent?.isObject3D)return
 const geometry=A.chairModel(T,true,true),mat=finish(k,frame,q.id)
 const bank=new T.InstancedMesh(geometry,mat,chairs.length),m=new T.Matrix4(),rand=k.rng(233125+q.id),color=new T.Color()
 for(let [i,[x,y,z,a]] of chairs.entries()){
   m.makeRotationY(a);m.setPosition(x,y,z);bank.setMatrixAt(i,m)
   let r=rand()
   color.set(r<.32?0xd71f39:r<.569?0x944353:r<.761?0xeb8a6c:0x402d43)
   bank.setColorAt(i,color)
 }
 bank.matrixAutoUpdate=false;bank.matrix.copy(frame)
 bank.name='Victoria · '+q.title;bank.userData.victoriaSeats=q.id
 bank.computeBoundingSphere();bank.raycast=()=>{}
 geometry.addEventListener('dispose',()=>bank.dispose())
 k.parent.add(bank)
 window.CityHouseSeats?.install?.(k,chairs,'Parquet',{h:.467,seed:125233+q.id,occupancy:k.eco?.261:.423,
   keepOut:(x,y,z)=>abs(x)>4.719&&y<.06,room:q.id,
   dress:[0xdfce90,0x382c40,0xb45941,0x8f5557,0x181925,0x4b545d,0xcfb090,0xf5cab9,0x432119,0x475983]})
}

const routes=[]
function route(p,space,pace,lane,hint=street+1.655){
 routes.push([p,space,'walk',pace,lane,hint])
}
route([[.031,.001],[.019,-3.941],[-.007,-8.017],[.064,-13.811],[.479,-17.259],
 [1.329,-20.214],[1.397,-24.857]],9.456,1.015,.257)
route([[-4.817,-14.722],[-5.521,-16.804],[-5.521,-21.157],[-5.52,turn],
 [-4.436,turn],[-.215,turn],[.926,turn],[1.06,-24.666],[.876,-27.997]],12.712,.721,.143,visitor)
route([[.844,-26.177],[-1.689,-28.288],[-1.691,-31.479],[-1.581,-33.439],[-4.934,-33.746],
 [-5.539,-36.461],[-5.603,-38.281]],9.997,.882,.195)
route([[-1.622,-38.6],[.796,-38.081],[.836,-34.752],[.789,-32.864]],9.98,.722,.153)
route([[1.023,-26.574],[-.798,-26.726],[-1.487,-30.841],[-1.422,-34.166],
 [-1.517,-39.336],[-1.687,-42.266]],8.813,.953,.192,studios+1.655)
route([[-.79,-33.661],[1.951,-34.817],[2.164,-38.618],[1.998,-41.94],[.22,-43.306]],11.722,.946,.202,studios+1.655)
const layers=new WeakMap()
function prepareView(group,eye,o){
 let list=layers.get(group)
 if(!list){
   list=[[],[],[],[],[],[],[]]
   for(let m of group.children){
     const id=m.material?.userData?.victoria||m.userData.carnegie
     if(id&&list[id])list[id].push(m)
   }
   layers.set(group,list)
 }
 const [x,z]=o.toLocal(eye.x,eye.z),y=eye.y-o.Y
 const interior=z<2.417&&z> -60.763&&abs(x)<22.827&&y<19.747
 const high=y>9.367&&interior
 const active=[true,z> -33.624&&z<57.594&&abs(x)<32.311&&y<12.145,
   interior||z<25.731&&z>0&&abs(x)<9.693&&y<5.942,
   high&&z< -28.874&&x<3.631,high&&z< -29.208&&x> -5.257,
   interior&&z< -10.389&&y<6.146,high]
 for(let r=1;r<=6;r++)for(let m of list[r])m.visible=active[r]
}
function build(k,b,lod=0){
 k.group(b.x,0,b.z,b.ry,()=>{
   shell(k,lod)
   if(lod>=2)return
   const phases=(...jobs)=>{if(k.phases)k.phases(...jobs);else for(let fn of jobs)fn()}
   const exterior=kit(k,0)
   const jobs=[towers,facade,marquee,blade].map(fn=>Object.defineProperty(()=>fn(exterior,lod),'name',{value:fn.name}))
   if(!lod){
     const foyer=kit(k,1),hall=kit(k,2),show=kit(k,5),commons=kit(k,6)
     const items=[[entry,foyer],[lobby,foyer],[mirrors,foyer],[atrium,hall],[stairway,hall],
       [liftDoors,hall],[gallery,show],[gathering,commons]]
     for(let [fn,g] of items)jobs.push(Object.defineProperty(()=>fn(g),'name',{value:fn.name}))
     for(let q of rooms)jobs.push(function theater(){
       k.group(q.x,studios,q.z,0,()=>{
         const salon=kit(k,q.id)
         phases(function walls(){room(salon,q)},function platform(){blackbox(salon,q)},function tribune(){seating(salon,q)})
       })
     })
   }
   phases(...jobs)
 })
}
if(!old.claimVictoria())return
window.Landmarks.victoria={label:'Victoria Theater',bins:['1058657'],ignoreBins:['1058657'],
 lon:-73.94957998309687,lat:40.80966685148578,north:29,w:46,depth:122,h:101.498,
 walk,block,build,prepareView,lifts,phased:true,phaseMid:true,nearRange:138,midRange:641}
window.Victoria={rooms,levels,street,landing,studios,stair,turn,elevator,routes,visitor,inside,deck}
})()
