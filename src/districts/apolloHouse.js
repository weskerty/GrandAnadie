'use strict'
// Apollo Theater. House coordinates u across the rows, v toward the stage.
// The center aisle pair, side aisles and balconies share the same arcs as
// the seat rows. Adapted dimensions are in research/apollo.md.
;(()=>{
const site=window.Landmarks?.apollo
if(!site)return
const {PI,min,max,abs,sin,cos,round,floor,ceil,hypot,sqrt,atan2}=Math,D=[-1,1],tau=PI*2
const sat=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t
const center=-17.31,stage=1.445,back=-16.554,wall=12.392
const levels=[1.158,7.383,9.873,12.296]
const [front,mez,sound,bal]=levels
const apron=u=>5.948+.0469*u*u
const centerCount=[10,14,13,14,13,14,14,14,14,13,14,13,14,13,14,13,14,13,12,9,8]
const wingCount=[2,3,5,6,7,8,9,10,11,11,11,11,11,11,10,10,10,10,10,10,8]
const tiers=[
 {title:'Orchestra',y:.119,level:front,pitch:.8215,row:4.008,n:21,lip:4.886,curve:.01721,rate:.00081,step:.506,edge:4.944,
  count:j=>[wingCount[j],centerCount[j],wingCount[j]]},
 {title:'Mezzanine',y:4.31,level:mez,pitch:.824,row:-2.522,n:13,lip:-1.21,curve:.03155,rate:.001727,step:.51,edge:4.681,
  count:j=>j===12?[10,11,10]:[12,13,12]},
 {title:'Balcony',y:8.616,level:bal,pitch:.789,row:-5.384,n:10,lip:-4.031,curve:.03247,rate:.001763,step:.481,edge:4.65,
  count:j=>[13,j===9?11:13,j===8||j===7?12:13]}
]
for(const q of tiers){
 q.rise=(q.level-q.y)/(q.n-1)
 q.last=q.row-q.pitch*(q.n-1)
 q.rows=Array.from({length:q.n},(_,j)=>{
   const [L,C,R]=q.count(j),a=q.edge,b=q.step
   return [[-a-b*L,-a,L],[-C*b*.5,C*b*.5,C],[a,a+b*R,R]]
 })
}
const curve=(q,v,u)=>v+u*u*(q.curve+q.rate*v)
const linear=(q,x,u)=>(x-u*u*q.curve)/(1+q.rate*u*u)
const rowAt=(q,x,u)=>(q.row-linear(q,x,u))/q.pitch
const rowY=(q,j)=>q.y+(q.level-q.y)*sat(j/(q.n-1))
const orchestra=x=>front-(front-.119)*sat((x+11.94)/16.015)
// The two upper side aisles rise on split treads while the seats sit on
// wide landings. The center line interpolates at the same tread centers.
function floorAt(i,x,u){
 if(!i)return orchestra(x)
 const q=tiers[i]
 return rowY(q,rowAt(q,x,u))
}
function nearest(x,u,y){
 if(y<2.26)return 0
 let level=0,delta=abs(y-orchestra(x))
 for(let i=1;i<=2;i++){
   const q=tiers[i]
   if(linear(q,x,u)>q.lip+.084)continue
   const h=floorAt(i,x,u),d=abs(y-h)
   if(d<delta){delta=d;level=i}
 }
 return level
}
const topStair={x:-15.676,u:3.521,end:11.254,half:.664,n:27}
const topY=u=>lerp(mez,bal,sat((u-topStair.u)/(topStair.end-topStair.u)))
function top(x,u,y){
 return y>4.953&&abs(x-topStair.x)<=topStair.half+.147&&u>=topStair.u&&u<=topStair.end
}
function houseWalk(x,u,y){
 if(top(x,u,y))return topY(u)
 const i=nearest(x,u,y)
 if(i)return floorAt(i,x,u)
 if(x>apron(u)&&abs(u)<6.34)return stage
 return orchestra(x)
}
function seated(i,x,u){
 const q=tiers[i],j=rowAt(q,x,u),k=round(j)
 if(k<0||k>=q.n||abs(k-j)>.499)return false
 for(let [a,b] of q.rows[k])if(u>a-.066&&u<b+.066)return true
 return false
}
// The renewed rear seating leaves support pockets beside the last row.
const poles=[[3.311,-12.483],[-3.311,-12.483],[9.981,-12.221],[-9.981,-12.221]]
function blocked(x,u,y){
 const a=abs(u)
 if(x<back+.368||a>wall-.387)return true
 if(x>5.501&&x>apron(u)-.235||x>7.55)return true
 if(a>7.49&&x>1.574||a>8.569&&x>.716&&y<2.86||a>6.28&&x>5.417)return true
 if(y>4.953&&abs(abs(x-topStair.x)-topStair.half)<.176&&u>topStair.u-.116&&u<topStair.end+.116)return true
 if(top(x,u,y))return abs(x-topStair.x)>topStair.half-.091
 const i=nearest(x,u,y)
 if(i&&x<-14.733&&u>topStair.u+.045&&u<topStair.end-.045)return true
 if(i){
   if(linear(tiers[i],x,u)>tiers[i].lip-.248)return true
   if(x< -14.781&&a<2.941)return true
 }else{
   if(x< -15.03&&a<2.889||abs(x+12.74)<.197&&abs(a-6.91)<1.763)return true
 }
 if(i<2)for(let [U,X] of poles)if(abs(x-X)<.317&&abs(u-U)<.334)return true
 return seated(i,x,u)
}
const mv=(u,v)=>[v,center-u]
const stairTour=-20.317
// The group on the public staircase reaches its mezzanine landing from
// the orchestra lobby. Its plan overlaps both landings near the top.
function walk(x,z,y=1.655){
 if(y===stairTour)y=z<6.011?mez+1.655:2.196
 if(x< -17.197||z< -30.486||z>30.538)return null
 if(z<= -4.772){
   if(x>17.135)return null
   return houseWalk(x,center-z,y-1.655)
 }
 if(x> -2.279)return null
 return window.ApolloLobby?.walk(x,z,y-1.655)??null
}
function block(x,z,y=1.655){
 if(x< -17.076||z< -30.241||z>30.273)return false
 if(z<= -4.772){
   if(x>17.092)return false
   const u=center-z
   if(u<-11.988&&x> -16.114&&x< -13.585)return false
   return blocked(x,u,y-1.655)
 }
 if(x> -2.262)return false
 return !!window.ApolloLobby?.block(x,z,y-1.655)
}
const RUBY=0x9e192b,WINE=0x591421,ROSE=0x8f2231,CRIMSON=0xbb1930,OAK=0x62372b,
 DARK=0x211e24,BRONZE=0xa47145,GOLD=0xd6a961,IVORY=0xe1c9a0,WHITE=0xf5e7cb,
 PLUM=0x3a1125,BLACK=0x11131b,CORAL=0xac5944
const M={PLASTER:1,WOOL:2,METAL:3,LIGHT:4,WOOD:5,DRAPE:6,FELT:7,FRET:8,DAMASK:9,TILE:10,MURAL:11,PLANK:12,DIFFUSER:13}
const {PLASTER,WOOL,METAL,LIGHT,WOOD,DRAPE,FELT,FRET,DAMASK,TILE,MURAL,PLANK,DIFFUSER}=M

// A single local finish shader per room. Distances are evaluated in the
// actual house or lobby frame so door reveals, broad pools of house light,
// aisle shadows, gilt relief and velvet sheen survive camera movement.
function finish(k,frame,room,chairs=false){
 const T=k.T,key=room+(chairs?' chairs':' walls')
 const cache=k.shared.apolloInside||={}
 if(cache[key])return cache[key]
 const mat=cache[key]=new T.MeshBasicMaterial({vertexColors:true,side:chairs?T.FrontSide:T.DoubleSide})
 mat.name='Apollo · '+key
 mat.customProgramCacheKey=()=>'Apollo / '+key
 mat.userData.noShadow=true;mat.userData.apollo=room
 const inv=frame.clone().invert()
 mat.onBeforeCompile=shader=>{
   shader.uniforms.apInv={value:inv}
   const pre='uniform mat4 apInv; varying vec3 apP; varying vec3 apN; varying vec2 apK;\n'
   shader.vertexShader=pre+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec4 pt=vec4(position,1.);
     vec3 n0=normal;
     #ifdef USE_INSTANCING
       pt=instanceMatrix*pt;
       n0=mat3(instanceMatrix)*n0;
     #endif
     apP=(apInv*modelMatrix*pt).xyz;
     apN=normalize(mat3(apInv*modelMatrix)*n0);
     apK=uv;
   `)
   const fragment=`
     float apHash(vec2 p){
       vec3 h=fract(p.xyx*vec3(.1031,.1177,.1087));
       h+=dot(h,h.zyx+33.33);
       return fract((h.x+h.z)*h.y);
     }
     float apNoise(vec2 p){
       vec2 i=floor(p),d=fract(p),q=d*d*(3.-2.*d);
       return mix(mix(apHash(i),apHash(i+vec2(1.,0.)),q.x),
                  mix(apHash(i+vec2(0.,1.)),apHash(i+vec2(1.)),q.x),q.y);
     }
     float apLight(vec3 n,vec3 d,float r){
       return (.41+.59*max(0.,dot(n,normalize(d))))/(1.+dot(d,d)/r);
     }
     float apLine(float d,float w){
       float aa=clamp(fwidth(d)*.67,.0005,.026);
       return 1.-smoothstep(w-aa,w+aa,abs(d));
     }
     vec3 apInterior(vec3 color){
       vec3 p=apP,n=normalize(apN);
       if(!gl_FrontFacing)n=-n;
       vec3 view=normalize((apInv*vec4(cameraPosition,1.)).xyz-p);
       float f=apK.x,ao=apK.y;
       float edge=pow(1.-clamp(dot(n,view),0.,1.),3.);
       vec2 q=abs(n.y)>.68?p.xz:vec2(abs(n.z)>.64?p.x:p.z,p.y);
       float noise=apHash(floor(q*272.));
       float fine=1.-smoothstep(.012,.047,length(fwidth(q)));
       float dapple=apNoise(q*6.2),grain=.87+.13*dapple+.17*noise*fine;
       float gain=.28;
       vec3 cold=vec3(0.);
       #if AP_ROOM==2
         float wing=abs(p.x);
         float front=smoothstep(-6.,4.,p.z);
         float house=apLight(n,vec3(0.,12.,.35)-p,32.);
         float hang=apLight(n,vec3(10.91-wing,8.12-p.y,1.724-p.z),5.5);
         float aisle=apLight(n,vec3(11.92-wing,mod(1.06-p.y,4.51)-2.06,mod(4.-p.z,5.93)-2.97),.88);
         float row=apLight(n,vec3(5.61-wing,mod(1.32-p.y,4.)-1.88,mod(.31-p.z,5.15)-2.577),2.95);
         float pair=apLight(n,vec3(6.09-wing,13.08-p.y,3.817-p.z),14.);
         // The side boxes glow under the house pendants. Under the two
         // balcony slabs there is a lower, amber light level.
         float strip=.5+.5*cos((p.z+13.751)*1.9039);
         float cove=smoothstep(11.86,14.733,p.y);
         gain=.124+.137*front+.731*house+1.59*hang+1.227*aisle+.274*pair;
         if(p.z<-1.43+.023*p.x*p.x){
           gain+=.453*row+.132*max(0.,n.y);
           if(p.y<7.94)gain*=.74;
           gain+=.126*strip*max(-n.y,0.)*smoothstep(3.8,5.2,p.y);
         }
         if(p.z>5.16){
           vec3 d=vec3(3.589-wing,7.514-p.y,9.34-p.z);
           gain+=.315+.86*apLight(n,d,7.49);
           cold+=vec3(.052,.099,.224)*max(0.,.87-dot(d,d)/62.);
           // Pools below the three pairs of fixed PAR heads. The apron
           // has a shallow sheen from the footlights and the sign.
           if(f>11.5&&f<12.5){
             float t=abs(wing-3.51);
             vec2 bright=vec2(t,p.z-11.194),blue=vec2(wing-4.782,p.z-9.357);
             float key=1.-smoothstep(.2,10.6,dot(bright,bright));
             float fill=1.-smoothstep(1.,11.,dot(blue,blue));
             gain*=.488+.219*key;
             gain+=.462*(1.-smoothstep(.5,3.35,length(vec2(wing,p.z-7.691))));
             gain*=1.-.67*smoothstep(4.813,6.49,wing);
             gain*=1.-.81*smoothstep(12.478,14.682,p.z);
             cold+=vec3(.29,.422,.845)*fill+vec3(.345,.164,.069)*key;
             vec3 ray=reflect(-view,n);
             vec2 lit=p.xy+ray.xy*(14.18-p.z)/max(.1,ray.z);
             vec2 halo=lit-vec2(0.,6.624);
             cold+=vec3(.433,.067,.035)*(1.-smoothstep(1.49,4.99,abs(halo.y)))*
               (1.-smoothstep(3.,5.41,abs(halo.x)))*(.27+.73*edge);
           }else if(f>5.5&&f<6.5&&p.z>13.56){
             float y=p.y-5.381;
             float wash=1.-smoothstep(2.634,6.773,wing);
             float lit=.2+.8*max(0.,.53+.59*n.z*n.z-.28*n.x);
             gain*=.322+.327*wash;
             cold+=vec3(.117,.065,.866)*wash*lit*(1.-smoothstep(1.869,4.541,abs(y)));
             cold+=vec3(.564,.071,.034)*(1.-smoothstep(1.009,2.34,abs(y-1.25)))*
                (1.-smoothstep(3.33,5.131,wing))*lit;
           }
         }
         gain*=.727+.273*smoothstep(.0,.53,p.y);
         gain+=.117*cove+.314*smoothstep(14.57,16.27,p.y)*(1.-smoothstep(2.2,8.5,length(p.xz)));
         // Broad contact at wall returns, below the boxes and above
         // balcony ornament. World-space masks avoid screen-door halos.
         gain*=1.-.338*smoothstep(11.25,12.44,wing)*max(0.,n.y);
         gain*=1.-.264*smoothstep(14.28,16.48,-p.z)*abs(n.y);
         if(f>1.5&&f<2.5&&abs(n.y)>.71){
           float aisles=min(abs(wing-4.112),abs(wing-11.67));
           float area=smoothstep(.36,.92,aisles)*smoothstep(-13.3,-12.,p.z)*(1.-smoothstep(2.8,4.36,p.z));
           gain*=1.-.613*area;
         }
       #elif AP_ROOM==1
         float high=step(3.82,p.y),pitch=3.21+.107*high;
         float plane=mod(6.247-p.z,pitch)-pitch*.5;
         vec3 d=vec3(-13.471-p.x,3.443-p.y,plane);
         float portal=apLight(n,vec3(-13.241,1.865,27.892)-p,17.);
         float bar=apLight(n,vec3(-5.846-p.x,3.789-p.y,plane),3.84);
         float cornice=apLight(n,vec3(-9.68-p.x,mod(.632-p.y,2.647)-.85,plane),6.46);
         gain=.373+1.124*portal+1.348*bar+1.163*apLight(n,d,3.67)+.44*cornice;
         gain+=.197*smoothstep(14.,22.,p.z);
         if(abs(n.y)>.75&&p.y<1.42)gain+=.147*apLine(abs(p.x+13.292)-2.13,.04);
         if(f>9.5&&f<10.5){
           float band=abs(p.x+13.234)+.74*mod(11.5+p.z,4.74);
           float marks=apLine(fract(band*.619)-.5,.017);
           float seam=apLine(fract(q.x*.733)-.5,.003)+apLine(fract(q.y*.733)-.5,.003);
           float cafe=step(-10.599,p.x)*step(5.436,p.z);
           color=mix(color,vec3(.562,.455,.335),cafe);
           color=mix(color*grain,vec3(.601,.412,.12),marks*(1.-smoothstep(0.,.357,fwidth(band)))*(1.-cafe));
           color*=1.-.36*seam;
           if(n.y>.71&&p.y<1.322){
             vec3 r=reflect(-view,n);
             vec2 lit=p.xz+r.xz*(4.013-p.y)/max(r.y,.11);
             vec2 d=vec2(min(abs(lit.x+14.971),abs(lit.x+9.145)),abs(mod(lit.y-2.206,3.211)-1.606));
             float a=max(d.x,d.y);
             cold+=vec3(1.073,.822,.387)*(.55+.45*edge)*(1.-smoothstep(.12,.906,a));
             float wall=min(abs(p.x+16.479),abs(p.x+13.317));
             gain*=1.-.35*(1.-smoothstep(.0,.517,wall));
             gain*=1.-.413*cafe*smoothstep(-6.321,-5.139,p.x);
             cold+=vec3(.521,.172,.055)*cafe*(1.-smoothstep(.1,1.612,abs(p.x+5.591)));
             vec2 legs=vec2(abs(p.x+8.456),abs(mod(11.831-p.z,3.055)-.944));
             float table=1.-smoothstep(.231,.894,length(legs));
             float stool=1.-smoothstep(.079,.449,length(legs-vec2(.806,0.)));
             gain*=1.-.57*cafe*max(table,stool);
           }
         }
         if(f>12.5&&p.x> -5.646&&p.z>6.5&&p.z<17.72){
           float local=p.y-(.041+1.117*clamp((17.091-p.z)/13.437,0.,1.));
           gain+=1.665*smoothstep(.021,1.334,local);
           cold+=vec3(.395,.046,.014)*smoothstep(.576,1.227,local);
         }
       #else
         vec3 d=vec3(mod(-p.x,2.891)-1.44,14.119-p.y,mod(-p.z,3.406)-1.68);
         float bar=apLight(n,vec3(-8.9,13.162,23.598)-p,6.742);
         gain=.308+1.42*apLight(n,d,3.71)+.873*bar;
         cold+=vec3(.068,.042,.185)*smoothstep(16.,25.01,p.z);
       #endif
       if(f<1.5)color*=.924+.089*dapple+.041*noise*fine;
       else if(f<2.5)color*=.83+.19*apNoise(q*47.)+noise*fine*.29;
       else if(f<3.5){
         float glint=dot(reflect(-view,n),normalize(vec3(.44,.77,-.463)));
         gain*=.654+.742*edge+.47*abs(n.y);
         color*=1.+1.472*pow(abs(glint),16.)+.196*sin(51.*n.y);
       }else if(f<4.5)gain=1.;
       else if(f<5.5)color*=.715+.31*apNoise(vec2(q.x*7.,q.y*76.))+.114*noise*fine;
       else if(f<6.5){
         gain+=.41*edge;
         color*=.753+.21*dapple+.194*noise*fine;
       }else if(f<7.5){
         color*=.89+.265*noise*fine;
         gain+=.19*edge+.173*max(0.,n.y);
       }else if(f<8.5){
         vec2 r=fract(q*vec2(3.737,4.07))-.5;
         float leaf=apLine(abs(r.x)+abs(r.y)-.384,.066)+apLine(length(r)-.202,.046);
         color=mix(color,vec3(.25,.143,.073),.41*clamp(leaf,0.,1.)*(1.-smoothstep(.041,.137,length(fwidth(q)))));
       }else if(f<9.5){
         float v=sin(17.76*q.y)+cos(17.76*q.x+.325*sin(37.*q.y));
         color*=.87+.123*abs(v)*fine+.073*noise*fine;
       }else if(f>11.5&&f<12.5){
         float u=floor(q.x*5.54),d=abs(fract(q.x*5.54)-.5);
         color*=.883+.219*apHash(vec2(u,floor(q.y*.4+u*.13)))+.041*noise*fine;
         color*=1.-.291*apLine(d-.49,.018);
         color*=.915+.109*apNoise(vec2(q.x*38.,q.y*.444));
         color*=1.-.198*apLine(fract(q.y*.4+u*.13)-.5,.003);
       }else if(f>12.5){
         float e=sin(29.*q.x)+.443*sin(33.*q.x+4.731*floor(q.y));
         color*=.68+.21*e+.29*edge;
       }
       gain*=ao;
       vec3 shaded=color*(vec3(1.086,.917,.773)*gain+cold)+cold*.124+vec3(.0017,.0012,.0011);
       return f>3.5&&f<4.5?color*min(6.8,ao):shaded;
     }
   `
   shader.fragmentShader=pre+'#define AP_ROOM '+room+'\n'+fragment+shader.fragmentShader.replace(
     '#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=apInterior(diffuseColor.rgb);')
 }
 return mat
}

function tools(k,frame,room,options){
 const {T,group}=k,paint=options?.paint||finish(k,frame,room)
 const tr=new T.Matrix4(),s=new T.Vector3(),p=new T.Vector3(),u=new T.Vector3(),up=new T.Vector3(0,1,0)
 const rot=new T.Quaternion(),e=new T.Euler(),color=new T.Color()
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,7,5),cylinders={}
 const pose=(x,y,z,w,h,d,a=0,b=0,t=0)=>tr.compose(p.set(x,y,z),rot.setFromEuler(e.set(b,a,t,'YXZ')),s.set(w,h,d))
 function add(g,c,f=PLASTER,ao=1,mat){
   const a=g.attributes,n=a.position.count
   if(!a.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3))
   if(!a.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
   color.set(c)
   for(let i=0;i<n;i++){
     a.color.setXYZ(i,color.r,color.g,color.b)
     a.uv.setXY(i,f,ao)
   }
   k.add(g,paint,mat)
 }
 const X=(x,y,z,w,h,d,c,f,ao,a,b,t)=>add(cube,c,f,ao,pose(x,y,z,w,h,d,a,b,t))
 const L=(x,y,z,w,h,d,c,f,ao,a,b,t)=>add(ball,c,f,ao,pose(x,y,z,w,h,d,a,b,t))
 function R(x,y,z,X,Y,Z,r,c,f=METAL,n=7,ao=1){
   const h=u.set(X-x,Y-y,Z-z).length()
   if(h<1e-5)return
   rot.setFromUnitVectors(up,u.normalize())
   add(cylinders[n]||=new T.CylinderGeometry(1,1,1,n),c,f,ao,tr.compose(p.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5),rot,s.set(r,h,r)))
 }
 function mesh(points,cells,c,f,ao){
   const a=new T.BufferGeometry()
   a.setAttribute('position',new T.Float32BufferAttribute(points,3))
   a.setIndex(cells);add(a,c,f,ao)
 }
 function face(a,b,c,d,col,f,ao){mesh([...a,...b,...c,...d],[0,1,2,0,2,3],col,f,ao)}
 function lathe(x,y,z,pts,c,f=METAL,n=16,ao=1,a=0,b=0){
   const geo=new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r,h)),n)
   add(geo,c,f,ao,pose(x,y,z,1,1,1,a,b))
 }
 function arc(x,y,z,r,h,w,d,c,f=PLASTER,n=21,lo=0,hi=PI){
   const p=[],q=[]
   for(let i=0;i<=n;i++){
     const t=lerp(lo,hi,i/n),C=cos(t),S=sin(t)
     for(let [u,v] of [[0,0],[w,0],[w,d],[0,d]])p.push(x+C*(r+u),y+S*(h+u),z+v)
     if(i)for(let j=0;j<4;j++){
       const a=i*4+j,b=i*4+(j+1)%4
       q.push(a-4,a,b,b,b-4,a-4)
     }
   }
   mesh(p,q,c,f)
 }
 const ring=(x,y,z,r,h,c,f,n=28)=>lathe(x,y,z,[[r-h,-h],[r+h,-h],[r+h,h],[r-h,h],[r-h,-h]],c,f,n)
 // Atlas and canvas labels are cached per world, not per streamed row.
 function print(text,x,y,z,w,h,c='#fff3cd',a=0,bg='',style='bold 68px Georgia'){
   const cache=k.shared.apolloInside
   const key=[room,text,c,bg,style].join('_')
   let m=cache[key]
   if(!m){
     const width=min(1024,max(120,Math.ceil(w/h*101)))
     const tex=k.tex(width,104,(ctx,W,H)=>{
       if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
       ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=style;ctx.fillStyle=c
       ctx.translate(.5*W,.523*H);ctx.scale(min((W-7)/ctx.measureText(text).width,3.9),1.213)
       ctx.fillText(text,0,0)
     })
     m=cache[key]=new T.MeshBasicMaterial({map:tex,alphaTest:.42})
     m.userData.noShadow=true;m.userData.apollo=room
   }
   k.plane(x,y,z,w,h,m,a)
 }
 return {k,T,group,X,L,R,face,lathe,arc,mesh,ring,print:options?.print||print,room,frame}
}
function ceilingLight(g,x,y,z,size=1){
 const {R,L,ring}=g
 R(x,y+.141*size,z,x,y+.041*size,z,.171*size,BRONZE,METAL,10)
 ring(x,y+.041*size,z,.126*size,.019*size,GOLD,METAL,10)
 L(x,y+.024*size,z,.115*size,.055*size,.115*size,0xffe8b7,LIGHT,3.41)
}
function chandelier(g,x,y,z,h,size=1,grand=false){
 const {group,R,L,ring,lathe}=g
 group(x,y,z,0,()=>{
   R(0,0,0,0,h,0,.023*size,GOLD,METAL,8)
   lathe(0,h,0,[[.273*size,0],[.218*size,-.058],[.212*size,-.077],[.092*size,-.136]],BRONZE,METAL,13)
   const tiers=grand?[[-1.257,.275,10],[-.992,.556,16],[-.623,.923,24],[-.201,1.348,32],[.407,1.017,28],[.878,.731,21],[1.23,.431,16]]:[[-.444,.143,6],[-.243,.281,10],[.052,.493,14],[.298,.283,9]]
   for(let [p,r,n] of tiers){
     p*=size;r*=size
     ring(0,p,0,r,.029*size,GOLD,METAL,grand?32:16)
     ring(0,p+.066*size,0,r-.008,.014*size,0xffdb89,LIGHT,grand?36:16)
     for(let j=0;j<n;j++){
       const a=(j+.5)*tau/n,x=cos(a)*r,z=sin(a)*r
       R(x,p+.032*size,z,x,p-.219*size,z,.027*size,j%3?0xedb95f:0xffecb5,LIGHT,5,j%3?1.47:2.38)
       if(grand||j%2)L(x,p-.241*size,z,.046*size,.082*size,.046*size,0xffdf9c,LIGHT,j%4?1.489:3.6)
       if(j%4===0)R(x,p,z,0,p+.084*size,0,.016*size,BRONZE)
     }
   }
   for(let j=0;j<8;j++){
     const a=j*tau/8,s=grand?.965:.453
     R(0,(grand?1.521:.716)*size,0,cos(a)*s*size,.098*size,sin(a)*s*size,.017*size,GOLD)
   }
 })
}

function parquet(g){
 const {X,R,L,lathe,face}=g
 for(let [a,b] of [[-16.899,-11.94],[-11.94,4.075],[4.075,8.456]]){
   const c=orchestra(a),d=orchestra(b)
   face([-12.532,c,a],[-12.532,d,b],[12.53,d,b],[12.53,c,a],RUBY,WOOL)
   for(const s of D){
     for(const u of [3.779,4.704,11.286,12.154])R(s*u,c+.006,a,s*u,d+.006,b,.011,BRONZE,METAL,4)
   }
 }
 // Front and rear lobby aisle columns. Cast scagliola standing rail.
 for(let [x,z] of poles){
   const y=orchestra(z),H=floorAt(1,z,x)-.23
   R(x,y,z,x,H,z,.181,IVORY,PLASTER,15)
   lathe(x,y,z,[[.279,0],[.28,.124],[.238,.164],[.238,1.017],[.271,1.078],[.216,1.13],[.179,1.199]],BRONZE,METAL)
   lathe(x,H,z,[[.188,-.569],[.226,-.519],[.193,-.484],[.31,-.32],[.318,-.161],[.352,-.128],[.348,0]],GOLD,METAL)
   for(let j=0;j<12;j++){
     const a=j*PI/6,u=x+.174*cos(a),v=z+.174*sin(a)
     R(u,y+1.15,v,u,H-.474,v,.019,0xffe9cb,PLASTER,4)
   }
   const b=floorAt(1,z,x),h=floorAt(2,z,x)
   X(x,(b+h)*.5,z,.298,h-b,.299,BRONZE,METAL)
   X(x,h-.416,z,.383,.476,.384,GOLD,FRET)
 }
 for(let i of D){
   const x=i*6.913
   X(x,front+.581,-12.736,3.223,.994,.177,ROSE,DAMASK)
   X(x,front+1.106,-12.737,3.39,.116,.278,IVORY,FRET)
   R(x-1.618,front+1.202,-12.731,x+1.617,front+1.202,-12.731,.034,BRONZE)
 }
 // Technical position displaced to the rear of the orchestra.
 X(0,front+.72,-15.909,5.384,1.447,1.318,PLUM,DAMASK)
 X(0,front+1.486,-15.907,5.51,.112,1.376,0x7e5553,WOOD)
 for(let i=-1;i<=1;i++){
   const x=i*1.293
   X(x,front+1.779,-15.748,1.059,.531,.142,DARK,PLASTER,1,0,-.247)
   X(x,front+1.798,-15.666,.995,.457,.016,0x15253a,LIGHT,1.223,0,-.247)
   for(let j=0;j<15;j++){
     const h=.035+.21*abs(sin(i*.6+j*.79))
     X(x-.429+.061*j,front+1.619+h*.5,-15.682+h*.126,.041,h,.013,0x58be83,LIGHT,.858,0,-.247)
   }
 }
}
function terrace(g,i){
 const {X,R,L,mesh,face,arc}=g,q=tiers[i],n=31
 const y=q.y,h=q.level
 // Smooth eye motion follows the mean through visible half-risers.
 const bins=[-12.54,-11.254,-8.1,-5.349,-4.577,-3.521,0,3.521,4.577,5.349,8.1,11.254,12.54]
 for(let k=1;k<bins.length;k++){
   const a=bins[k-1],b=bins[k],mid=abs(a+b)*.5
   const steps=mid>11.18||mid>3.53&&mid<4.59?2:1
   const v=[a,(a*2+b)/3,(a+2*b)/3,b]
   const limit=(u,r)=>curve(q,q.row-q.pitch*r,u)
   for(let j=0;j<=(q.n-1)*steps;j++){
     const center=j/steps,Y=rowY(q,center),lo=center-.5/steps,hi=center+.5/steps
     const top=u=>j===0?curve(q,q.lip,u):limit(u,lo)
     const rear=u=>j===(q.n-1)*steps?back-.245:limit(u,hi)
     const end=j===(q.n-1)*steps
     const z0=u=>i===2&&end&&a>=3.521&&a<11.254?-14.902:rear(u)
     for(let l=1;l<v.length;l++){
       const u=v[l-1],x=v[l],a=top(u),b=top(x),A=z0(u),B=z0(x)
       face([u,Y,a],[x,Y,b],[x,Y,B],[u,Y,A],i===1?RUBY:0x801d2a,WOOL)
       if(j){
         const H=rowY(q,center-1/steps)
         face([u,H,a],[x,H,b],[x,Y,b],[u,Y,a],WINE,WOOL,.764)
       }
       if(j===0||end||steps===2){
         R(u,Y+.009,a-.012,x,Y+.009,b-.012,.013,BRONZE,METAL,5)
         if(steps===2&&j%3===0&&l===2)R(u,Y+.013,a-.018,x,Y+.013,b-.018,.014,0xffc861,LIGHT,4,1.451)
       }
       const H0=j===0?y-.463:rowY(q,lo)-.52,H1=end?h-.53:rowY(q,hi)-.52
       face([u,H0,a],[x,H0,b],[x,H1,B],[u,H1,A],IVORY,PLASTER,.711)
     }
   }
 }
 // Plasterwork along the curved balcony front.
 for(let j=0;j<n;j++){
   const u=lerp(-12.391,12.391,j/n),v=lerp(-12.391,12.391,(j+1)/n)
   const a=curve(q,q.lip,u),b=curve(q,q.lip,v)
   const w=hypot(v-u,b-a),d=atan2(a-b,v-u)
   g.group((u+v)*.5,y,(a+b)*.5,d,()=>{
     X(0,.019,-.08,w+.009,1.047,.18,0xd3b184,FRET,.93)
     for(let [h,t,b,c] of [[-.476,.196,.167,GOLD],[-.357,.07,.143,BRONZE],[.402,.067,.103,IVORY],[.552,.126,.154,GOLD]]){
       X(0,h,b*.5,w+.017,t,b,c,METAL)
     }
     R(-w*.51,.698,.042,w*.51,.698,.042,.033,BRONZE)
     R(0,.523,.04,0,.698,.04,.022,GOLD,METAL,5)
     X(0,.004,.047,.283,.283,.094,BRONZE,METAL,1,0,0,.7854)
     L(0,.006,.111,.117,.133,.061,0xcb6041,METAL,1.173)
     for(let s of D){
       L(s*.234,-.004,.059,.09,.143,.042,IVORY,PLASTER,1,0,0,-s*.514)
       L(s*.313,-.126,.076,.052,.084,.052,GOLD,METAL,1,0,0,-s*.711)
     }
   })
 }
 for(let side of D){
   for(let j=0;j<q.n;j++){
     const u=side*11.573,v=curve(q,q.row-j*q.pitch,u),h=rowY(q,j)
     if(j%3===1)R(u,h+.022,v,u,h+.071,v,.058,0xffa951,LIGHT,6,1.362)
   }
 }
}
function stair(g){
 const {X,R}=g,{x,u,end,half,n}=topStair
 const a=(end-u)/n,r=(bal-mez)/n
 for(let j=1;j<=n;j++){
   const v=u+a*(j-.5),h=mez+(j-.5)*r
   X(v,h-.134,x,a+.004,.268,half*2,0x8e2b2e,WOOL)
   X(v-a*.449,h+.005,x,.038,.018,half*2,BRONZE,METAL)
 }
 for(let s of D){
   const t=x+s*(half+.057)
   R(u,mez+.941,t,end,bal+.941,t,.041,BRONZE,METAL,8)
   for(let j=0;j<=n;j+=3)R(u+a*j,mez+r*j-.103,t,u+a*j,mez+r*j+.92,t,.027,GOLD)
   X((u+end)*.5,(bal+mez)*.5+.296,t,hypot(end-u,bal-mez),.647,.135,WINE,DAMASK,1,0,0,atan2(bal-mez,end-u))
 }
}

// The seat back uses a curved splat with a rolled upholstered edge. Near
// and far geometry share the same seat and arm positions.
function chairModel(T,close,varied=false){
 const xyz=[],tint=[],surface=[],indices=[],color=new T.Color()
 function quad(a,b,c,d,h,f=FELT,ao=1){
   const n=xyz.length/3
   if(varied&&f===FELT&&h!==0x311821){
     const v=h===RUBY?.621:h===WINE?.443:h===CRIMSON?.887:1.214
     color.setRGB(v,v*.956,v*.946)
   }else color.set(h)
   for(let p of [a,b,c,d]){
     xyz.push(...p);tint.push(color.r,color.g,color.b);surface.push(f,ao)
   }
   indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 function block(x,y,z,h,w,d,c,f){
   const a=x-w*.5,b=x+w*.5,v=y-h*.5,u=y+h*.5,q=z-d*.5,r=z+d*.5
   quad([a,u,q],[a,u,r],[b,u,r],[b,u,q],c,f)
   quad([a,v,r],[b,v,r],[b,u,r],[a,u,r],c,f,.92)
   quad([a,v,q],[a,u,q],[b,u,q],[b,v,q],c,f,.756)
   if(close){
     quad([a,v,q],[a,v,r],[a,u,r],[a,u,q],c,f,.777)
     quad([b,v,q],[b,u,q],[b,u,r],[b,v,r],c,f,.73)
   }
 }
 const steps=close?5:3
 const point=(i,t,z)=>{
   const u=i/steps*2-1
   return [.219*u,.329+t*(.604-.073*u**4),-.133+z-.086*t+.043*u*u]
 }
 for(let j=0;j<steps;j++){
   const v=point(j,1,0),w=point(j+1,1,0)
   quad(point(j,0,0),point(j+1,0,0),w,v,CRIMSON,FELT,1.18)
   quad(point(j,0,-.078),point(j,1,-.078),point(j+1,1,-.078),point(j+1,0,-.078),RUBY,FELT,.846)
   quad(v,w,point(j+1,1,-.078),point(j,1,-.078),0xe74e54,FELT,1.063)
   if(close)quad(point(j,.972,-.081),point(j,.993,-.081),point(j+1,.993,-.081),point(j+1,.972,-.081),0xd96355,FELT)
 }
 quad(point(0,0,-.078),point(0,0,0),point(0,1,0),point(0,1,-.078),WINE)
 quad(point(steps,0,0),point(steps,0,-.078),point(steps,1,-.078),point(steps,1,0),WINE)
 block(0,.394,.062,.136,.411,.407,CRIMSON,FELT)
 block(0,.17,-.064,.335,.126,.112,BLACK,METAL)
 if(close){
   block(0,.034,-.036,.052,.213,.352,BLACK,METAL)
   block(0,.742,-.244,.045,.119,.011,GOLD,METAL)
   quad([-.176,.081,-.133],[-.176,.456,-.226],[.176,.456,-.226],[.176,.081,-.133],0x311821)
 }
 for(let s of D){
   block(s*.223,.603,.043,.048,.036,.419,0x734233,WOOD)
   if(close)block(s*.223,.437,.038,.308,.031,.077,0x48342e,METAL)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(surface,2));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
 return geo
}
const sections=new WeakMap()
function bank(g,chairs,title,seed,occupancy,room=2){
 const {k,T}=g
 if(!k.parent?.isObject3D||!chairs.length)return
 const frame=k.frame(),mat=finish(k,g.frame,room,true)
 const far=chairModel(T,false,room===3),near=chairModel(T,true,room===3)
 const set=new T.InstancedMesh(far,mat,chairs.length)
 const m=new T.Matrix4(),color=new T.Color(),rand=k.rng(seed)
 const region={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity,y0:Infinity,y1:-Infinity,near,far}
 for(let j=0;j<chairs.length;j++){
   const [x,y,z,a]=chairs[j]
   m.makeRotationY(a);m.setPosition(x,y,z);set.setMatrixAt(j,m)
   const c=.817+.317*rand(),v=room===3?rand():1
   if(v<.293)color.setRGB(.048,.044,.046)
   else if(v<.546)color.setRGB(.942,.701,.51)
   else if(v<.931)color.setRGB(.866,.041,.062)
   else if(v<1)color.setRGB(.338,.092,.08)
   else color.setRGB(c,c*(.9+.171*rand()),c*(.87+.19*rand()))
   set.setColorAt(j,color)
   region.x0=min(region.x0,x-.51);region.x1=max(region.x1,x+.49)
   region.y0=min(region.y0,y-.11);region.y1=max(region.y1,y+1.512)
   region.z0=min(region.z0,z-.567);region.z1=max(region.z1,z+.66)
 }
 let disposed=false
 const drop=e=>{
   if(disposed)return
   disposed=true
   if(e.target!==near)near.dispose()
   if(e.target!==far)far.dispose()
   set.dispose()
 }
 near.addEventListener('dispose',drop);far.addEventListener('dispose',drop)
 set.name='Apollo • '+title
 set.matrixAutoUpdate=false;set.matrix.copy(frame);set.computeBoundingSphere()
 set.castShadow=false;set.receiveShadow=false
 set.userData.apolloChairs=title;set.raycast=()=>{}
 sections.set(set,region)
 k.parent.add(set)
 window.CityHouseSeats?.install(k,chairs,title==='Orchestra'?'Parquet':title,{
   h:.469,room,seed,occupancy:k.eco?occupancy*.74:occupancy,
   dress:[0x161925,0x38393c,0xc79849,0xa86231,0xf1ded1,0x50574e,0x646c8c,0x111415,0x353963,0xa46778,0xa19379],
   keepOut:(x,y,z)=>room===2&&(title==='Orchestra'&&z< -10.106||title==='Balcony'&&z< -11.789||title==='Mezzanine'&&
     (abs(x)<2.11&&z<-9||abs(x)<.31&&abs(z-tiers[1].row)<.11))
 })
}
function seats(g,i){
 const rows=tiers[i],chairs=[]
 for(let j=0;j<rows.n;j++){
   const v=rows.row-j*rows.pitch
   const step=rows.step
   for(let [a,b,count] of rows.rows[j]){
     for(let k=0;k<count;k++){
       let u=a+(k+.5)*step
       if(i===0&&j>17&&abs(u)>5.37)u+=u>0?.092:-.092
       const x=curve(rows,v,u),angle=-atan2(2*u*(rows.curve+rows.rate*v),1)
       const h=i===0?orchestra(x):rowY(rows,j)
       chairs.push([u,h+.008,x,angle])
     }
   }
 }
 bank(g,chairs,rows.title,253125+i*419,[.577,.539,.427][i])
}

function architrave(g){
 const {X,R,L,arc,ring,lathe,group,face}=g
 // Apollo's flat proscenium is framed by a raised classic entablature
 // and gilded leaf brackets. The curved arch above belongs to the cove.
 X(0,11.541,8.514,16.741,2.375,.571,IVORY,FRET,.829)
 for(let [y,h,w,c,d] of [[10.184,.167,13.019,WHITE,.372],[10.381,.139,14.533,GOLD,.436],
    [10.528,.111,14.472,IVORY,.448],[10.802,.342,14.671,IVORY,.287],
    [11.08,.128,14.971,GOLD,.594],[11.252,.12,15.31,IVORY,.671],[12.18,.252,15.878,GOLD,.581],
    [12.414,.213,16.21,WHITE,.719],[12.677,.225,16.871,GOLD,.933]]){
   X(0,y,8.325-d*.5,w,h,d,c,c===GOLD?METAL:PLASTER)
 }
 for(let i=-26;i<=26;i++){
   const x=i*.279
   X(x,12.053,7.915,.17,.218,.261,GOLD,METAL)
   X(x,10.849,7.953,.092,.273,.179,WHITE)
   if(i%2===0){
     X(x,11.661,8.131,.36,.36,.241,GOLD,METAL,1,0,0,.7854)
     L(x,11.665,7.947,.148,.143,.087,IVORY)
   }else L(x,11.674,8.081,.053,.054,.106,BRONZE,METAL)
 }
 for(let s of D){
   X(s*7.293,5.931,8.397,1.929,11.951,.651,IVORY,FRET)
   for(let [x,r,c] of [[6.409,.096,GOLD],[6.571,.059,WHITE],[6.77,.126,IVORY],[7.005,.072,GOLD],[7.259,.089,IVORY],[7.396,.051,BRONZE]]){
     R(s*x,1.442,8.031,s*x,10.521,8.031,r,c,c===IVORY?PLASTER:METAL,10)
     lathe(s*x,10.134,8.031,[[r,-.279],[r*1.234,-.076],[r*1.17,0],[r*1.673,.137],[r*1.579,.213]],GOLD,METAL,9)
   }
   for(let j=0;j<=8;j++){
     const y=1.806+j*.976
     L(7.647*s,y,7.999,.216,.221,.194,GOLD,METAL)
     L(7.647*s,y,7.847,.136,.141,.098,IVORY)
     for(let t of D)L(7.647*s+t*.148,y+.363,8.041,.084,.183,.122,IVORY,PLASTER,1,0,0,t*.496)
   }
   for(let j=0;j<4;j++)X(s*7.244,9.947+j*.261,7.934-j*.089,1.171+j*.114,.304,.349+j*.194,IVORY,FRET)
   for(let j=-3;j<=3;j++){
     L(7.24*s+j*.122,10.071,7.481,.113,.442,.116,GOLD,METAL,1,0,0,-j*.171)
     L(7.24*s+j*.111,10.464,7.35,.094,.307,.109,WHITE,PLASTER,1,0,0,-j*.213)
   }
   X(s*6.207,5.782,8.666,.217,8.872,.603,PLUM,DRAPE)
   for(let i=0;i<8;i++)X(s*6.489,9.282-i*.351,7.412,.824,.328,.572,BLACK,METAL,.573,s*.147,-.037-i*.049)
 }
}
function festival(g){
 const {group,X,L,R,mesh,face,print}=g
 // The stage lip and its oak nosing share the same plan as the barrier.
 for(let i=0;i<32;i++){
   const x=lerp(-6.374,6.374,i/32),u=lerp(-6.374,6.374,(i+1)/32),a=apron(x),b=apron(u)
   face([x,stage,a],[u,stage,b],[u,stage,15.86],[x,stage,15.86],0x745345,PLANK,.84)
   face([x,.028,a],[u,.028,b],[u,stage,b],[x,stage,a],0x382629,WOOD)
   R(x,stage-.049,a,u,stage-.049,b,.047,BRONZE,METAL,7)
   R(x,stage-.111,a,u,stage-.111,b,.021,0xe98442,LIGHT,6,1.4)
   R(x,.166,a,u,.166,b,.057,DARK)
 }
 X(0,5.941,15.116,18.822,11.863,.483,BLACK,FELT)
 X(0,10.183,11.941,14.392,.511,7.518,BLACK,FELT)
 for(let s of D){
   X(s*7.382,5.333,11.779,1.796,10.977,7.629,0x241624,DRAPE)
   for(let j=0;j<8;j++){
     const x=s*(5.968+j*.081),z=8.488+sin(j*.966)*.1
     R(x,stage,z,x,10.189,z,.096,0x671335,DRAPE,8)
   }
   X(s*3.782,stage+.214,7.672,.881,.443,.645,BLACK,METAL,.618,s*-.245,.32)
   X(s*3.786,stage+.281,7.519,.741,.261,.437,DARK,DIFFUSER,.669,s*-.245,.32)
 }
 // Scalloped aubergine velvet, lit with a blue wash behind the band.
 const P=[],I=[]
 for(let j=0;j<=8;j++)for(let i=0;i<=169;i++){
   const t=i/169,x=lerp(-6.911,6.911,t),y=stage-.092+j*1.146
   const z=14.682+.106*sin(x*12.164)+.067*sin(x*6.249+j*.21)+.029*cos(x*21.27)
   P.push(x,y,z)
   if(i&&j){const n=j*170+i;I.push(n-171,n-1,n,n-171,n,n-170)}
 }
 mesh(P,I,0x412066,DRAPE)
 // Neon tubing on the suspended theater name. Three widths of strokes
 // yield dark falloff, colored glass and an incandescent center.
 const k=g.k,T=g.T,cache=k.shared.apolloInside
 if(!cache.backdrop){
   const name=k.tex(1024,286,(c,w,h)=>{
     c.font='bold 214px Arial';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
     c.translate(w*.5,h*.552);c.scale(911/c.measureText('APOLLO').width,1.268)
     for(let [u,col] of [[28,'#33101c'],[21,'#7b0d1a'],[14,'#d2120c'],[8,'#ff3623'],[4,'#ffd2a6']]){
       c.lineWidth=u;c.strokeStyle=col;c.strokeText('APOLLO',0,0)
     }
   })
   const m=cache.backdrop=new T.MeshBasicMaterial({map:name,color:new T.Color(3.32,1.661,.826),alphaTest:.332})
   m.userData.noShadow=true;m.userData.apollo=2
 }
 k.plane(0,6.665,14.269,8.55,2.447,cache.backdrop,PI)
 R(-6.061,9.636,9.33,6.061,9.636,9.33,.076,BLACK)
 R(-6.041,9.933,10.21,6.041,9.933,10.21,.054,DARK)
 for(let i=-8;i<=8;i++){
   const x=i*.698
   R(x,9.67,9.331,x+.093,9.126,9.107,.168,BLACK,METAL,10)
   R(x+.093,9.119,9.104,x+.103,9.092,9.066,.133,i%3?0xffb176:0x789fea,LIGHT,10,3.77)
   R(x,9.73,9.381,x+.286,9.934,10.211,.026,BLACK,METAL,5)
 }
}
function loges(g,s){
 const {group,X,R,L,arc,lathe}=g
 // Paired, stepped boxes sit in the arches either side of the stage.
 const x=s*9.413,z=5.643,a=s*.94,seats=[]
 group(x,0,z,a,()=>{
   const h=7.832,r=2.743
   X(0,5.824,1.038,6.361,11.417,.253,0x561f26,DAMASK,.827)
   X(0,11.446,-.151,6.482,2.192,2.556,IVORY,FRET,.944)
   X(0,10.718,-.873,6.43,.232,1.476,GOLD,METAL)
   X(0,12.209,-.674,6.725,.462,1.809,WHITE)
   for(let t of D){
     X(t*2.999,5.647,-.178,.533,10.212,2.448,IVORY,FRET)
     X(t*2.942,7.682,-.675,.653,.296,1.673,WHITE)
     R(t*2.819,.217,-1.091,t*2.819,7.874,-1.091,.115,GOLD,METAL,9)
   }
   arc(0,h,-1.344,r,2.609,.282,2.251,IVORY,PLASTER,24)
   arc(0,h,-1.407,r+.047,2.649,.14,.097,GOLD,METAL)
   for(let j=0;j<=12;j++){
     const b=PI*j/12,u=cos(b)*3.084,y=h+sin(b)*2.927
     L(u,y,-1.397,.166,.113,.118,GOLD,METAL,1,0,0,b-.491)
   }
   // Broad plaster cheeks conceal the masonry outside the arch. A fan
   // of acanthus and a lockstone carry the upper cornice.
   for(let j=0;j<22;j++){
     const a=PI*j/22,b=PI*(j+1)/22
     const p=[cos(a)*2.991,h+sin(a)*2.81,-1.321]
     const q=[cos(b)*2.991,h+sin(b)*2.81,-1.321]
     g.face(p,q,[q[0],10.671,-1.321],[p[0],10.671,-1.321],IVORY)
   }
   for(let t of D){
     for(let j=0;j<7;j++){
       const b=PI*(j-3)/11,x=t*(2.482+.236*sin(b))
       L(x,9.963+.081*cos(b),-1.359,.059,.249,.065,WHITE,PLASTER,1,0,0,-t*b)
     }
     L(t*2.498,9.842,-1.427,.143,.163,.106,GOLD,METAL)
     X(t*2.942,7.925,-1.197,.671,.146,.617,GOLD,METAL)
     X(t*2.927,7.811,-1.171,.592,.106,.604,IVORY)
   }
   // Outboard pilasters meet the raised plaque above the arch.
   for(let t of D){
     X(t*3.119,5.671,-.296,.174,10.491,2.227,IVORY)
     X(t*3.187,5.671,-1.384,.076,10.483,.061,BRONZE,METAL)
     for(let l=0;l<4;l++)R(t*(2.717+l*.067),.931,-1.455,t*(2.717+l*.067),7.652,-1.455,.028,WHITE,PLASTER,6)
   }
   X(0,10.46,-1.312,.446,.497,.417,GOLD,METAL)
   L(0,10.448,-1.519,.126,.211,.139,WHITE)
   // Inset paneling and brass candelabra on the two occupied floors.
   for(let [y,height] of [[.833,2.373],[3.665,2.922],[7.039,3.647]]){
     X(0,y+height*.5,.914,5.466,height,.092,0xe7c8a0,PLASTER,.804)
     X(0,y+.318,.823,5.392,.632,.127,0xc89665,WOOD,.878)
     X(0,y+.714,.793,5.412,.146,.152,BRONZE,FRET)
     if(y<7)for(let t of D){
       X(t*1.886,y+1.037,.749,1.187,2.039,.239,0x5b1225,DAMASK,.723)
       X(t*1.886,y+2.047,.731,1.374,.156,.382,GOLD,METAL)
       for(let s of D)X(t*1.886+s*.611,y+1.031,.638,.085,2.017,.184,WHITE)
     }
     X(0,y+1.772,.651,.141,.573,.168,BRONZE,METAL)
     L(0,y+1.967,.528,.136,.177,.132,0xffdba2,LIGHT,3.157)
     if(y<7){
       X(0,y+height-.077,-.217,5.557,.102,2.337,IVORY)
       for(let u of [-1.337,1.33])ceilingLight(g,u,y+height-.24,-.18,.51)
     }
   }
   for(let tier=0;tier<3;tier++){
     const y=[.842,3.672,7.026][tier],width=tier?4.78:3.227
     const depth=tier?2.204:1.774
     X(0,y-.224,-.216,width,.422,depth,0x92603c,FRET)
     X(0,y-.367,-.217,width+.29,.211,depth+.192,GOLD,METAL)
     X(0,y+.271,-1.334,width,.738,.115,IVORY,FRET)
     R(-width*.5,y+.784,-1.332,width*.5,y+.784,-1.332,.041,GOLD)
     for(let k=-3;k<=3;k++){
       const u=k*width/6.51
       R(u,y+.412,-1.33,u,y+.785,-1.33,.021,GOLD)
       X(u,y+.258,-1.437,.231,.234,.147,BRONZE,METAL,1,0,0,.785)
       L(u,y+.26,-1.532,.107,.117,.069,WHITE)
     }
     if(tier===2){
       for(let k=-1;k<=1;k++){
         X(k*1.621,8.106,.682,1.047,2.307,.187,0x531d24,WOOD)
         arc(k*1.621,9.228,.491,.531,.431,.089,.281,GOLD)
       }
     }
     for(let j=0;j<=1;j++){
       const n=tier===0?3:5
       if(tier===2)continue
       for(let i=0;i<n;i++){
         const u=(i-(n-1)*.5)*.592,v=j*.732-.645
         seats.push([x+u*cos(a)+v*sin(a),y+.019,z-u*sin(a)+v*cos(a),a+PI])
       }
     }
   }
 })
 bank(g,seats,'Boxes',955+s,.532)
}

function walls(g){
 const {group,X,R,L,print}=g
 for(let [y,u,z,h] of [[front,0,0,mez-front],[mez,0,0,bal-mez],[bal,0,0,5.33]]){
   X(0,y+h*.5,-16.713,24.922,h,.209,0x6f1622,DAMASK)
   X(0,y+.494,-16.521,24.818,.955,.184,WINE,WOOD)
   X(0,y+1.015,-16.451,24.826,.094,.122,GOLD,METAL)
   for(let s of D){
     X(s*12.53,y+h*.5,-5.554,.243,h,15.633,0x6e1621,DAMASK)
     X(s*12.465,y+.106,-5.56,.177,.243,15.634,0x482329,WOOD)
     if(s>0)X(12.529,y+h*.5,-15.176,.223,h,3.661,ROSE,DAMASK)
     if(!y)continue
     const i=y===front?0:y===mez?1:2
     const exits=i===0?[-9.31,-1.366]:i===1?[-9.622,-2.163]:[-10.971,-4.521]
     for(let x of exits){
       const v=i>0?min(x,curve(tiers[i],tiers[i].lip,12)-.41):x
       const f=floorAt(i,v,12.011)
       group(s*12.399,f,v,-s*PI/2,()=>{
         X(0,1.067,.026,1.84,2.325,.123,0x491526,WOOD)
         X(0,1.071,.114,.037,2.077,.083,BRONZE)
         X(0,1.022,.151,1.759,.073,.109,GOLD,METAL)
         for(let t of D)X(t*.982,1.176,.064,.174,2.548,.218,IVORY)
         X(0,2.402,.073,2.244,.222,.294,WHITE)
         X(0,2.606,.115,1.514,.243,.342,IVORY)
         print('EXIT',0,2.619,.304,.611,.153,'#fff9eb',0,'#a31525','bold 62px Arial')
       })
     }
     for(let x=-10.64;x<3.09;x+=4.769){
       const h=floorAt(i,min(x,0),11.988)+2.451
       X(s*12.342,h,x,.244,.663,.237,GOLD,METAL)
       X(s*12.181,h,x,.159,.498,.19,0xffc98d,LIGHT,2.684)
     }
   }
   // Three open double doors along the left sidewall align with the
   // cross passage in the lobby. The lit transoms remain at every level.
   const t=-14.859
   X(-12.491,y+2.731+(h-2.731)*.5,t,.316,h-2.731,3.33,ROSE,DAMASK)
   for(let j=-1;j<=1;j+=2){
     const z=t+j*1.539
     X(-12.477,y+1.344,z,.466,2.746,.21,GOLD,METAL)
     X(-12.151,y+1.094,z,.579,2.118,.081,0x52202b,WOOD)
     X(-11.845,y+1.143,z,.119,.676,.116,BRONZE,METAL)
   }
   X(-12.388,y+2.429,t,.468,.591,3.269,IVORY)
   print('APOLLO',-12.133,y+2.464,t,1.066,.234,'#533129',PI/2)
   X(-12.646,y-.112,t,.749,.226,3.423,WINE,WOOL)
 }
 X(0,.371,-16.731,24.977,1.597,.198,ROSE,DAMASK)
 for(let s of D){
   X(s*12.533,.398,-5.461,.248,2.897,15.817,ROSE,DAMASK)
   X(s*12.48,7.166,5.244,.417,15.751,6.109,WINE,WOOD)
   X(s*10.446,7.166,8.557,4.265,15.744,.631,WINE,WOOD)
 }
 for(let h of [mez,bal]){
   const low=h===mez?front:mez,side=h===mez?1:2
   for(let s of D){
     group(s*8.414,low,-16.423,0,()=>{
       X(0,1.208,.087,1.575,2.41,.117,PLUM,WOOD)
       for(let t of D)X(t*.811,1.212,.099,.132,2.473,.252,GOLD,METAL)
       X(0,2.412,.137,1.928,.179,.343,IVORY)
       X(0,1.043,.202,1.466,.063,.094,BRONZE,METAL)
     })
     for(let z of [-13.75,-10.36,-7.15]){
       const v=floorAt(side,z,6.838)
       ceilingLight(g,s*6.838,v-.624,z,.888)
     }
   }
   X(0,h+.623,-15.811,5.404,1.293,1.443,WINE,DAMASK)
   X(0,h+1.286,-15.769,5.572,.117,1.584,0x32262c,WOOD)
   X(0,h+1.817,-16.292,5.233,.957,.295,BRONZE,FRET)
   for(let j=-9;j<=9;j++){
     const x=j*.241,k=abs(j%4)
     R(x,h+1.344,-16.081,x,h+1.499+k*.061,-16.081,.065,[0x785524,0x764531,0x295148,0x452d28][k],METAL)
     R(x,h+1.483+k*.061,-16.081,x,h+1.565+k*.061,-16.081,.033,0x86491d,METAL,5)
   }
 }
}
function crown(g){
 const {X,R,L,face,lathe,ring,arc}=g
 // Shallow cove around the medallion. Its curved ribs terminate in a
 // broad horizontal fascia over the proscenium.
 X(0,17.328,-8.044,25.294,.321,17.497,0xe2c5a4)
 X(0,16.923,3.231,25.267,.254,6.534,IVORY)
 X(0,16.874,7.885,25.216,.341,3.666,IVORY)
 const vault=(u,t)=>[u,12.763+4.03*sin(t),5.598+2.571*cos(t)]
 for(let j=0;j<12;j++){
   const a=j*PI/24,b=(j+1)*PI/24
   face(vault(-8.727,a),vault(-8.727,b),vault(8.727,b),vault(8.727,a),IVORY)
   for(let x of [-8.446,0,8.446])R(...vault(x,a),...vault(x,b),.059,GOLD)
 }
 // Fill the two curved spandrels where the barrel vault turns above
 // the box seats. Their quadrant sweeps join both cove cross sections.
 for(let s of D){
   const spot=(a,t)=>[s*(8.712+3.558*cos(t)*cos(a)),
     12.763+4.03*sin(t)+cos(a)*(.48-.508*sin(t)),5.598+2.571*cos(t)*sin(a)]
   const V=[],I=[]
   for(let j=0;j<=12;j++)for(let l=0;l<=14;l++){
     const a=l*PI/28,t=j*PI/24,k=j*15+l,q=spot(a,t)
     V.push(...q)
     if(j&&l)I.push(k-16,k-15,k,k-16,k,k-1)
     if(j&&(l===0||l===7||l===14))R(...spot(a,t-PI/24),...q,.064,GOLD)
     if(l&&!j){
       const p=spot(a-PI/28,t)
       face([p[0],12.206,p[2]],p,q,[q[0],12.206,q[2]],IVORY,FRET)
       R(...p,...q,.116,BRONZE,METAL)
       R(p[0],12.569,p[2],q[0],12.569,q[2],.072,WHITE,PLASTER)
     }
   }
   g.mesh(V,I,IVORY)
   // Interrupt the cornice at the cross passage on the upper tier.
   const rear=s<0?-13.046:-16.446
   X(s*12.27,13.022,(6.272+rear)*.5,.431,.305,6.272-rear,GOLD,METAL)
   for(let j=s<0?5:0;j<=32;j++)X(s*12.207,12.812,j*.654-15.84,.366,.173,.334,IVORY)
   for(let j=0;j<12;j++){
     const t=j*PI/24,u=(j+1)*PI/24
     const v=spot(0,t),w=spot(0,u)
     face(v,[v[0],v[1],-7.878],[w[0],w[1],-7.878],w,IVORY)
     face([v[0],v[1],-7.878],[v[0],17.182,-7.878],[w[0],17.182,-7.878],[w[0],w[1],-7.878],IVORY)
     for(let z of [-7.852,-1.93,5.324])R(v[0],v[1],z,w[0],w[1],z,.079,GOLD)
   }
   X(s*8.714,16.992,-3.911,.151,.472,7.829,BRONZE,METAL)
   X(s*8.714,16.757,2.819,.144,.102,5.717,GOLD,METAL)
   for(let u of [8.233,6.889])X(s*u,16.753,3.038,.064,.119,5.889,BRONZE,METAL)
   // Three high-level rectangular coffers above each balcony wing.
   for(let j=0;j<3;j++){
      const z=-3.021-j*5.419,x=s*6.619
      for(let k of D){
        X(x+k*1.739,17.139,z,.087,.14,4.474,GOLD,METAL)
        X(x,17.153,z+k*2.221,3.541,.147,.091,BRONZE,METAL)
      }
      ring(x,17.091,z,.466,.045,GOLD,METAL,13)
      ceilingLight(g,x,16.996,z,.861)
   }
 }
 X(0,16.986,-.071,17.391,.416,.198,IVORY,FRET)
 X(0,16.743,-.069,17.421,.127,.192,GOLD,METAL)
 X(0,17.154,-7.846,17.571,.133,.179,GOLD,METAL)
 const cx=.526,h=16.79
 ring(0,h,cx,3.148,.163,BRONZE,METAL,48)
 ring(0,h-.073,cx,2.96,.077,GOLD,METAL,48)
 ring(0,h,cx,1.633,.117,BRONZE,METAL,48)
 R(0,h+.072,cx,0,h-.049,cx,3.034,IVORY,FRET,48)
 for(let j=0;j<32;j++){
   const a=j*tau/32,c=cos(a),s=sin(a)
   R(c*1.671,h-.108,cx+s*1.671,c*2.873,h-.108,cx+s*2.873,.068,BRONZE,METAL,7)
   if(j%4===0)R(c*3.138,h-.034,cx+s*3.138,c*7.381,h+.013,cx+s*7.381,.052,GOLD)
 }
 // Raised fixtures along the balcony and two under-balcony pendants.
 for(let j=-2;j<=2;j++)ceilingLight(g,j*4.081,17.081,-12.988,1.211)
 chandelier(g,0,13.939,cx,2.891,1.085,true)
 for(let i of [-1,1])chandelier(g,i*7.728,4.2,-14.211,2.647,.887)
}

const views=new WeakMap()
function prepareView(group,eye,o){
 let rooms=views.get(group)
 if(!rooms){
   rooms=[[],[],[],[]]
   for(let m of group.children){
     const r=m.material?.userData?.apollo||m.userData.carnegie
     if(r&&rooms[r])rooms[r].push(m)
   }
   views.set(group,rooms)
 }
 const [x,z]=o.toLocal(eye.x,eye.z),h=eye.y-o.Y
 const inHouse=z<=-4.299&&z> -30.43&&x> -17.26&&x<17.36&&h<20.12
 const nearLobby=x> -17.21&&x< -2.011&&z> -5.434&&z<31.223&&h<15.58
 const active=[false,nearLobby||inHouse||z>25&&z<77.4&&x>-37&&x<16&&h<8.31,
   inHouse||nearLobby&&z<24.742,nearLobby&&h>7.11]
 for(let r=1;r<=3;r++)for(let mesh of rooms[r]){
   const sec=sections.get(mesh)
   mesh.visible=!!active[r]
   if(sec&&mesh.visible){
     const a=r===2?center-z:x+9.602,b=r===2?x:z-18.512
     const dist=max(0,sec.x0-a,a-sec.x1,sec.y0-h,h-sec.y1,sec.z0-b,b-sec.z1)
     if(dist<6.34)mesh.geometry=sec.near
     else if(dist>7.157)mesh.geometry=sec.far
   }
 }
}
function build(k,b,lod){
 if(lod)return
 const phases=(...jobs)=>{if(k.phases)k.phases(...jobs);else for(let job of jobs)job()}
 const frame=k.frame().clone()
 function house(){
   k.group(0,0,center,PI/2,()=>{
     const g=tools(k,k.frame().clone(),2)
     const jobs=[parquet,stair,walls,architrave,festival,crown].map(fn=>Object.defineProperty(()=>fn(g),'name',{value:fn.name}))
     for(let i of [1,2])jobs.push(function balcony(){terrace(g,i)})
     for(let s of D)jobs.push(function boxes(){loges(g,s)})
     for(let i=0;i<3;i++)jobs.push(function audience(){seats(g,i)})
     phases(...jobs)
   })
 }
 phases(house,function foyer(){window.ApolloLobby.build(k,b,frame)},function performance(){window.ApolloAct?.build?.(k,b,lod)})
}
const lift={x:-5.556,z:3.078}
const floors=['Orchestra','Mezzanine','Soundstage','Balcony']
const lifts=levels.flatMap((h,i)=>levels.map((end,j)=>i===j?null:{
 building:'Apollo Theater',bank:'Apollo',cabin:'apollo',...lift,y:h,r:1.361,
 fromFloor:i+1,toFloor:j+1,name:floors[j],duration:2.181+.413*abs(i-j),
 to:{...lift,y:end,yaw:-PI/2,pitch:.063,fov:67}
}).filter(Boolean))
const original=site.init
site.init=function(k,b){
 if(window.ApolloLobby)Object.assign(this,{walk,block,prepareView,lifts,walls:[],label:'Apollo Theater',phased:true,phaseMid:true})
 original?.call(this,k,b)
}
const routes=[]
function route(points,spacing,pace,lane,hint){
 routes.push([points,spacing,'walk',pace,lane,hint])
}
route([[-13.216,30.289],[-13.201,26.262],[-13.205,24.42],[-13.324,19.233],
 [-14.384,16.833],[-14.643,14.894],[-14.721,3.654],[-14.819,.52],[-14.832,-5.422]],11.721,1.065,.173,2.12)
route([[-13.557,19.231],[-9.785,19.231],[-6.373,19.231],[-6.451,16.789],
 [-6.33,6.143],[-6.287,3.168]],9.566,.941,.168,2.12)
route([[-12.252,17.259],[-12.25,14.531],[-12.256,2.619],[-12.27,1.001],
 [-14.767,.947],[-14.862,-4.613]],11.481,.674,.162,stairTour)
for(let i of [0,1,3])route([[-14.677,-6.432],[-13.733,-8.421],[-13.73,-13.326],
 [-13.731,-21.216],[-13.718,-28.606]],13.173,.998,.127,levels[i]+1.655)
route([[-13.74,-13.075],[-9.42,-13.075],[-4.12,-13.069],[.73,-13.023],[3.944,-13.069]],15.711,.914,.129,2.599)
route([[-5.708,3.084],[-9.596,3.081],[-9.624,7.424],[-9.617,12.25],[-9.59,13.592]],12.911,.912,.152,sound+1.655)
// Keep the centermost front mezzanine chair unoccupied and enter it
// from the unobstructed cross aisle between that row and the balcony lip.
const seat={site:'apollo',name:'Apollo Theater',x:tiers[1].row,z:center,eye:tiers[1].y+1.217,
 yaw:PI/2,pitch:-.109,fov:62,gate:[tiers[1].row+.747,center,tiers[1].y]}
window.ApolloHouse={seat,routes,chairModel,center,stage,apron,tiers,curve,linear,orchestra,rowY,floorAt,topY,topStair,levels,lift,tools,bank,ceilingLight,chandelier,M,
 walk,block,prepareView,build,lifts,mv,front,sound,bal,mez}
})()
