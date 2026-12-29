// East 54th Street, Fifth Avenue to Madison Avenue.
// X increases east towards Madison. Z increases south to 53rd.
// Plan axes shared with the University Club across Fifth. Floor heights
// relative to the E54 site origin. Offsets U,V change axes at the registry.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,ceil,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2,S=[-1,1]
const avg=(a,b)=>(a+b)*.5,fit=(x,a=0,b=1)=>min(max(x,a),b)
const x0=-452.697024641,z0=-4814.912552031,turn=.06274657313916199,U=99.3,V=53.162
let height,base=17.29961685
function init(k,b){height=k.height;base=height(b.x,b.z)}
function grade(x,z){
 return height(x0+x*cos(turn)+z*sin(turn),z0-x*sin(turn)+z*cos(turn))-base
}
const eye=1.655,P=-.044,M=-.067,F=[P,P+3.984,M]
const stairs=[112.428,113.712,52.025,58.985],count=24,rise=.166,tread=.29
const door=115.188,towerDoor=78.226
const heights=[3.804,3.895,5.651]
const ends=['Papillon Bistro','Papillon balcony','520 Madison']
const shell=[[69.892,88.42,53.571,79.176],[79.899,88.462,79.124,81.56],[88.408,112.252,51.734,106.859],
 [112.248,119.164,48.99,106.694],[119.15,141.786,52.373,106.515]]
const court=[80.109,88.653,81.499,109.905]
const front=[112.248,119.166,48.962,65.806],upper=[104.113,115.463,51.733,66.487]
const lobby=[121.574,141.819,70.052,86.4]
const cross=[88.639,121.991,81.69,89.408],gate=85.549,level=M+6*.158
const bridge=x=>M+.158*fit(ceil((116.292-x)/.37),0,6)
const blank=()=>[[],[],[]],decor=blank(),walls=blank(),blocks=blank(),outside=[]
const diners=[],hosts=[],stools=[]
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function solid(arr,x,z,w,d,rot=0,n=.153){
 const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+n
 const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+n
 arr.push([x-dx,x+dx,z-dz,z+dz])
}
function wall(f,x,u,z,v,m=0,y=0,h=heights[f]){
 walls[f].push([x,u,z,v,m,y,h])
 blocks[f].push([x-.157,u+.157,z-.157,v+.157])
}
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.119,y=F[f]){
 decor[f].push({kind,x,z,w,d,rot,n,y})
 if(clear!==false)solid(blocks[f],x,z,w,d,rot,clear)
}
const seated=(f,x,z,rot,h)=>diners.push([x-U,z-V,rot,F[f],h])
const host=(f,x,z,rot)=>hosts.push([x-U,z-V,rot,F[f]])
// Raised granite entrance thresholds and connecting paving follow the edge
// of the existing sidewalk mesh. Interior floors stay above local terrain.
function street(x,z){
 if(x>=53.88&&x<=144.119&&z>=29.738&&z<=32.341)return grade(x,z)+.028
 if(x>=69.853&&x<141.992&&z>=48.37&&z<53.635)return grade(x,z)+.033
 if(x>=141.664&&x<=144.121&&z>=52.217&&z<=106.591)return grade(x,z)+.028
 if(inside(court,x,z))return grade(x,z)+.041
 if(x>=88.592&&x<=141.929&&z>=106.403&&z<=109.914)return grade(x,z)+.038
}
function stairHeight(z){
 return P+rise*fit(ceil((z-stairs[2])/tread),0,count)
}
function walk(u,v,h=eye+P){
 const x=u+U,z=v+V,y=h-eye
 if(x<53.68||x>144.338||z<29.621||z>110.004)return
 if(x>112.116&&x<119.3&&z>48.431&&z<66.612){
    if(inside(stairs,x,z,.084))return stairHeight(z)
    if(abs(x-door)<1.023&&z<=48.965)return P
 }
 if(inside(upper,x,z)&&y>1.874)return F[1]
 if(inside(front,x,z))return P
 if(inside(cross,x,z))return bridge(x)
 if(inside(lobby,x,z)||x>=141.751&&x<142.907&&abs(z-towerDoor)<7.999)return M
 return street(x,z)
}
function block(u,v,h=eye+P){
 const x=u+U,z=v+V,y=h-eye
 if(x<53.37||x>145.671||z<27.42||z>111.71)return false
 if(inside(stairs,x,z,.09)){
    if(x<112.594||x>113.548)return true
    if(z>52.005&&z<58.998&&abs(y-stairHeight(z))>.584)return true
    return false
 }
 if(y>1.874&&inside(upper,x,z,.311)){
    if(!inside(upper,x,z,-.282))return true
    for(let p of blocks[1])if(inside(p,x,z))return true
    return false
 }
 if(inside(front,x,z,.264)){
    if(abs(x-door)<.648&&z<49.461)return false
    if(!inside(front,x,z,-.292))return true
    for(let p of blocks[0])if(inside(p,x,z))return true
    return false
 }
 if(x>88.145&&x<=89.036&&abs(z-gate)<1.372)return false
 if(inside(cross,x,z,.27)){
    if(x<=89.034)return abs(z-gate)>1.372
    if(x>121.046)return z<82.086||z>85.785
    if(z<82.055||z>89.031)return true
    for(let p of blocks[2])if(inside(p,x,z))return true
    return false
 }
 if(inside(lobby,x,z,.237)){
    if(x>140.868&&abs(abs(z-towerDoor)-3.891)<1.162)return false
    if(!inside(lobby,x,z,-.294))return true
    for(let p of blocks[2])if(inside(p,x,z))return true
    return false
 }
 for(let r of shell)if(inside(r,x,z,.179))return true
 for(let r of outside)if(inside(r,x,z))return true
 return false
}
// Papillon's two connected levels and narrow gallery, based on its 2026
// event diagrams. Guard the entire stair opening except the landings.
function places(){
 const bistro=(f,x,z,rot=0,high=false,n=0,w=1.012,diam=.691)=>{
   const A=high?1:.755,r=high?.749:.463
   item(f,n===1?'round':'table',x,z,w,diam,rot,high?1:0)
   const dx=.5*diam+.222
   for(let t of S){
      const X=x+sin(rot)*dx*t,Z=z+cos(rot)*dx*t
      item(f,high?'stool':'chair',X,Z,.417,.433,rot+(t>0?PI:0))
      if(t===1)seated(f,X,Z,rot+PI,r)
   }
 }
 item(0,'host',113.792,50.105,1.093,.651,PI)
 host(0,113.804,50.8,PI)
 for(let z of [49.938,51.381])bistro(0,117.726,z,0,true,0,.953,.59)
 for(let z of [53.564,55.795,58.118])bistro(0,115.742,z,0,true,1,.79,.79)
 item(0,'bar',118.013,56.041,7.336,.553,-H)
 for(let i=0;i<11;i++){
    const z=52.889+i*.631
    item(0,'stool',117.423,z,.421,.458,H)
    if(i%3===1)seated(0,117.423,z,H,.749)
 }
 host(0,118.579,55.559,-H)
 wall(0,112.271,114.141,60.343,60.534)
 wall(0,116.237,119.156,60.343,60.534)
 item(0,'bar',115.591,64.613,4.279,.623,PI)
 for(let i=0;i<6;i++)item(0,'stool',113.974+i*.641,63.938,.42,.461,0)
 item(0,'sofa',112.872,62.674,3.644,.772,H)
 item(0,'sofa',118.478,62.691,3.721,.765,-H)
 for(let x of [113.761,117.576])for(let z of [61.552,63.009])item(0,'table',x,z,.701,.618)
 for(let z of [53.478,56.514,59.231])item(0,'pendant',116.256,z,0,0,0,z===56.514?2:0,false,P+4.89)
 for(let [x,z]of [[117.636,50.458],[115.464,62.603]])item(0,'pendant',x,z,0,0,0,1,false,P+2.954)
 wall(1,104.118,108.155,59.908,60.042)
 wall(1,109.698,111.958,59.908,60.042)
 wall(1,107.69,107.884,60.051,61.154)
 wall(1,107.69,107.884,62.801,66.462)
 item(1,'bar',106.023,65.37,3.151,.613,PI)
 item(1,'bar',111.512,65.207,6.55,.607,PI)
 for(let i=0;i<10;i++){
    item(1,'stool',108.623+i*.628,64.563,.422,.452,0)
    if(i%3===0)seated(1,108.623+i*.628,64.563,0,.749)
 }
 host(1,111.864,65.788,PI)
 for(let i=0;i<4;i++)item(1,'stool',105.058+i*.648,64.681,.422,.458,0)
 for(let x of [105.216,108.106,110.695])for(let z of [53.433,56.754])bistro(1,x,z,0,false,x===105.216?0:1,.925,.81)
 for(let z of [61.523,63.347])bistro(1,106.019,z,H,false,0,.85,.772)
 for(let x of [110.71,112.814])bistro(1,x,62.284,0,false,0,.897,.712)
 for(let z of [53.021,55.265,57.527])item(1,'stool',114.372,z,.427,.463,H)
 for(let [x,z]of [[106.249,54.966],[109.259,54.966],[108.636,58.407],[106.146,62.021],[111.187,62.074]]){
    item(1,'pendant',x,z,0,0,0,1,false,F[1]+3.158)
 }
 // Benches and turnstiles retain a clear path through 520 Madison.
 for(let z of [74.746,76.195,77.644,79.093])item(2,'gate',124.158,z,1.343,.243,0,0,.168)
 wall(2,121.722,124.812,72.921,73.419)
 wall(2,121.722,124.812,80.299,80.686)
 for(let z of [72.635,79.915])item(2,'urn',125.882,z,.711,.71)
 item(2,'desk',130.413,71.932,6.319,1.108,0)
 host(2,130.46,70.936,0)
 for(let e of S){
    const z=towerDoor+e*3.891
    for(let t of S)solid(blocks[2],137.562,z+t*2.031,.093,1.617,0,.185)
 }
 for(let z of [82.751,88.329])solid(blocks[2],115.181,z,3.061,.04)
 for(let z of [83.045,88.053])solid(blocks[2],88.832,z,.204,2.073)
 solid(blocks[2],141.445,towerDoor,.814,.795)
 for(let x of [113.51,117.551,118.618])solid(outside,x,47.772,.875,1.295)
 for(let x of [59.882])solid(outside,x,47.939,9.917,.938)
 solid(outside,116.566,30.246,4.201,.831)
 solid(outside,144.988,66.692,.554,.541)
 solid(outside,67.712,59.262,4.438,.243)
 for(let i=0;i<3;i++)for(let t of S)solid(outside,72.992+6.166*i+t*2.564,52.53,.442,.126)
 for(let z of [90.703,98.236,105.538])solid(outside,81.672,z,2.294,4.394)
 for(let z of [93.535,102.481])solid(outside,87.439,z,1.784,4.677)
}
places()
const ivory=0xe2d6b9,bone=0xc3b398,white=0xede4cc,ink=0x171211,coal=0x312824,cream=0xd1bea1
const bronze=[0x96714e,1],gilt=[0xe2b771,1],silver=[0xc6c5bb,1],black=[0x3b322c,1]
const luminous=[0xffe3b3,2],flame=[0xffd18a,3],green=[0x224e40,4],ice=[0x9ba9ad,4]
const marble=[0xd9ceaf,5],verde=[0x647463,5],rosso=[0x7a4737,5],onyx=[0x433631,5]
const cotton=[0xd5b996,7],blue=[0x223047,7],red=[0x892726,7],leather=[0x673324,7]
const ebony=[0x301b16,8],oak=[0xa27046,8],walnut=[0x643e27,8],timber=[0x43271b,8],pine=[0x29543c,7]
const ceiling=[0xe6cb9a,6],parquet=[0x805139,10],brocade=[0xa9252d,13],taupe=[0xdcd0bf,9],travertine=[0xe5d0ad,14]
const portland=[0xcfc1b6,5],sand=[0xd6cdc3,5],rose=[0x80574e,6],polished=[0x764b40,6],grit=[0x83776b,9]
const claret=0x943236,sign=0xffe4ac,steel=[0x424340,1],blackout=0x141419,opaque=0xffffff
const labels=['INTERAUDI BANK','19','Kiton','4','K','K I T O N','3 EAST 54TH','SKORPIOS','KOUZINA','15','PARK','EXIT',
  'PAPILLON','BISTRO & BAR','22','P A P I L L O N','DINNER','532 MADISON','SMILER’S','DELICATESSEN','FINE FOODS','COFFEE',
  'SAN PIETRO','S A N T I','520 Madison Avenue','520','EREDI PISANÒ','ROMA','VELASCA','RHONE','SEPHORA','BARBERINO’S',
  'MADISON AVENUE','EAST 53RD','RECEPTION','PROHIBITION','BURGUNDY','PARLOR','BAR','MENU DU JOUR','WINE','COCKTAILS',
  'BISTRO','LUNCH','CAFE','ATM','OPEN','LIFT','GALLERY','SALON','EAST 54TH','FIRE EXIT','24 HRS','HANDMADE IN ITALY',
  'FOOD MARKET','SILVERSMITH','BREW','FLOWERS','TRATTORIA','P I Z Z A','S E R V I C E','NO PARKING','5','GUESTS','MILANO',
  '534','536','538','DELIVERY','MADISON','15 EAST 54TH','5 EAST 54TH','10','9','8','7','6','2','1','11','12','3','G/FORE','BOMBER','CAVIAR RUSSE','RESTAURANT','M','A','D','N','ROLEX']
function plate(i){
 return i<8?[i%4*256+5,floor(i/4)*313+5,246,303]:[(i-8)%3*342+5,626+floor((i-8)/3)*199+5,330,189]
}
const pipe='varying vec3 vE54,vE54N;varying vec2 vE54U;uniform mat3 e54Basis;uniform vec3 e54Origin;\n'
const exteriorPipe=`
vec4 e54Position=vec4(position,1.);
vec3 e54Normal=normal;
#ifdef USE_INSTANCING
 e54Position=instanceMatrix*e54Position;
 e54Normal=mat3(instanceMatrix)*e54Normal;
#endif
vE54=e54Basis*((modelMatrix*e54Position).xyz-e54Origin);
vE54N=e54Basis*mat3(modelMatrix)*e54Normal;
vE54U=uv;
#include <project_vertex>`
const surfaces=`
float e54Line(vec2 pos,vec2 weight){
 vec2 gap=abs(fract(pos+.5)-.5),dx=fwidth(pos)+.00001;
 vec2 seam=(1.-smoothstep(weight,weight+dx*.694,gap))*(1.-smoothstep(vec2(.148),vec2(.51),dx));
 return max(seam.x,seam.y);
}
float e54Hash(vec2 n){return fract(sin(dot(mod(n,vec2(64.)),vec2(52.071,12.443)))*3872.261);}
vec3 e54Mirror(vec3 v,vec3 n){
 vec3 r=reflect(-v,n);
 bool side=abs(n.x)>.6;
 vec2 pos=vec2(side?vE54.z:vE54.x,vE54.y);
 float d=1./(.12+abs(dot(r,n)));
 vec2 a=vec2(side?r.z:r.x,r.y);
 float h=side?24.3:18.8;
 vec2 q=pos+a*h*d;
 // Heterogeneous neighboring floor heights and setbacks in the shop glass.
 float tower=floor((q.x+14.)/26.);
 float H=20.+92.*e54Hash(vec2(tower,1.));
 float style=step(.585,e54Hash(vec2(tower,9.)));
 vec2 bays=mix(vec2(3.19,3.998),vec2(1.601,3.351),style);
 vec2 s=q/bays;
 vec2 gap=abs(fract(s+.5)-.5);
 float masked=max(gap.y*1.394,gap.x*mix(1.55,1.102,style));
 float tol=min(.236,fwidth(masked)*.637);
 float glass=1.-smoothstep(.346-tol,.384+tol,masked);
 float shade=e54Hash(floor(s));
 vec3 tint=mix(vec3(.153,.128,.112),vec3(.116,.108,.099),style);
 vec3 wall=mix(tint,vec3(.034,.049,.076)*(.742+.403*shade),glass);
 wall*=.65+.4*smoothstep(1.,17.,q.y);
 float sky=smoothstep(H-1.821,H+.973,q.y);
 vec3 cloud=mix(vec3(.305,.421,.577),vec3(.534,.622,.729),1.-abs(n.y-r.y));
 wall=mix(wall,cloud,sky);
 return mix(vec3(.054,.061,.068),wall,smoothstep(-5.,.276,q.y));
}
`
function hook(s,a){
 Object.assign(s.uniforms,{e54Basis:{value:a.basis},e54Origin:{value:a.origin}})
 s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',exteriorPipe)
}
function exterior(d){
 const {T,a}=d
 if(a.ready)return
 a.ready=true
 a.basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 a.origin=new T.Vector3(x0,base,z0)
 function coat(kind){
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.043,side:T.DoubleSide})
   m.customProgramCacheKey=()=>'E54.fronts.1'
   if(kind)m.userData.e54Close=kind
   m.onBeforeCompile=s=>{
      hook(s,a)
      s.fragmentShader=pipe+surfaces+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float mat=floor(diffuseColor.r*.5);
        diffuseColor.r-=mat*2.;
        vec3 N=normalize(vE54N+vec3(.00001));
        vec2 q=abs(N.y)>.53?vE54.xz:vec2(abs(N.x)>.55?vE54.z:vE54.x,vE54.y);
        if(mat>4.5){
          vec2 cell=q/(mat<5.5?vec2(1.483,.477):mat<6.5?vec2(1.588,1.149):mat<8.5?vec2(.291,.099):mat<9.5?vec2(1.629,1.626):vec2(.231,.162));
          if(mat<5.5||mat>6.5&&mat<8.5||mat>9.5)cell.x+=mod(floor(cell.y),2.)*.5;
          vec2 rib=mat>9.5?vec2(.019,.022):mat>6.5&&mat<8.5?vec2(.019,.041):vec2(.003,.004);
          float cut=e54Line(cell,rib);
          float grain=e54Hash(floor(cell));
          float patina=sin(2.331*q.y+cos(q.x*1.113)+.117*cos(q.x*18.49));
          float light=.954+.098*grain+.021*patina;
          float det=1.-smoothstep(.008,.065,length(fwidth(q)));
          float fleck=e54Hash(floor(q*191.))-.5;
          float aggregate=mat>9.5?.38:.49;
          float veins=mat>9.5?.873+.19*grain+.074*patina:1.;
          diffuseColor.rgb*=light*veins*(1.-cut*aggregate)*(1.+det*fleck*.34);
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(abs(mat-1.)<.5)roughnessFactor=.358;
        if(abs(mat-6.)<.5)roughnessFactor=.306;
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(abs(mat-1.)<.5)metalnessFactor=.525;
      `).replace('#include <opaque_fragment>',`
        vec3 V=normalize(e54Basis*(cameraPosition-e54Origin)-vE54);
        if(mat>1.5&&mat<3.5)outgoingLight=diffuseColor.rgb*(mat<2.5?1.34:2.432);
        if(abs(mat-6.)<.5||abs(mat-1.)<.5){
           float edge=pow(clamp(1.-abs(dot(V,N)),0.,1.),3.);
           vec3 r=reflect(-V,N);
           float shine=pow(abs(cos(r.x*6.294+r.z*8.91+q.y*.299)),19.);
           float brass=1.-step(2.,mat);
           outgoingLight+=e54Mirror(V,N)*(.114+.49*edge+.074*brass);
           outgoingLight+=shine*diffuseColor.rgb*(.182*brass+.087);
        }
        #include <opaque_fragment>`)
   }
   return m
 }
 a.outside=coat(0);a.carved=coat(1);a.fine=coat(2)
 function glass(show){
   const m=new T.MeshBasicMaterial({transparent:show,depthWrite:!show,side:T.FrontSide,vertexColors:true})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'E54.glass.'+show
   m.onBeforeCompile=s=>{
      hook(s,a)
      s.fragmentShader=pipe+surfaces+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 N=normalize(vE54N+vec3(.00001));
        vec3 V=normalize(e54Basis*(cameraPosition-e54Origin)-vE54);
        vec3 ref=e54Mirror(V,N);
        float rim=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.75);
        if(${show?'true':'false'}){
           outgoingLight=ref*(1.106+.293*rim);
           diffuseColor.a=.226+.271*rim;
        }else{
           vec2 uv=fract(vE54U);
           vec2 ID=floor(vE54U);
           float seed=e54Hash(ID);
           float hot=step(.79,seed);
           vec3 r=reflect(-V,N);
           vec2 dir=vec2(abs(N.x)>.6?r.z:r.x,r.y);
           vec2 pt=uv+dir*vec2(.149,.39);
           vec3 room=mix(vec3(.019,.027,.043),vec3(.117,.097,.071),hot);
           float blind=smoothstep(.55,.557,uv.y-seed*.46);
           float pleat=cos(163.*uv.y)*(1.-smoothstep(.003,.027,fwidth(uv.y)));
           float lamp=smoothstep(.959,.987,cos(13.413*pt.x+.719*seed))*smoothstep(.894,.933,pt.y);
           room+=vec3(.114,.108,.106)*blind*(.716+.281*pleat);
           room+=vec3(.522,.475,.379)*lamp*(hot*.646+.069);
           float line=e54Line(vE54U,vec2(.015,.016));
           outgoingLight=(1.-.701*line)*mix(room,ref*1.021,.392+.448*rim)*diffuseColor.rgb;
        }
        #include <opaque_fragment>`)
   }
   return m
 }
 a.windows=glass(false);a.shop=glass(true)
 a.clear=new T.MeshBasicMaterial({color:0x738e94,transparent:true,opacity:.127,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
}
const interior=`
uniform sampler2D e54Noise,e54Art,e54AO;
uniform vec3 e54Level;
float spot(vec2 p){return exp(-dot(p,p));}
vec3 e54Paint(vec3 col){
  float m=floor(col.r*.5);
  col.r-=m*2.;
  vec3 n=normalize(vE54N+vec3(.00001));
  if(!gl_FrontFacing)n=-n;
  vec3 p=vE54;
  vec3 eye=normalize(e54Basis*(cameraPosition-e54Origin)-p),r=reflect(-eye,n);
  vec2 q=abs(n.y)>.55?p.xz:vec2(abs(n.x)>.55?p.z:p.x,p.y);
  float f=e54Level.x,y=p.y-e54Level.y,h=e54Level.z;
  bool office=f>1.5;
  vec2 A=office?(p.xz-vec2(88.,68.))/56.:(p.xz-vec2(101.,48.))/20.;
  A=clamp(A,vec2(.001),vec2(.999));
  vec3 shade=texture2D(e54AO,vec2((f+A.x)/3.,1.-A.y)).rgb;
  float ao=1.-.31*exp(-2.32*min(abs(y),abs(h-y)))*(1.-abs(n.y));
  ao*=mix(.128+.861*shade.g,1.,smoothstep(.059,.721,y));
  float fres=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  float gloss=pow(max(0.,dot(r,vec3(.155,.924,.345))),24.);
  float shine=pow(abs(cos(8.*r.x+5.948*r.z+1.3*q.x)),13.);
  vec3 noise=texture2D(e54Noise,q*.658).rgb-.5;
  vec3 cloud=texture2D(e54Noise,q*.136).rgb-.5;
  float grain=noise.x;
  vec2 pitch=abs(fract((p.xz-vec2(106.249,54.966))/vec2(3.01,3.441)+.5)-.5);
  float pools=spot(pitch*3.212);
  float front=1.-smoothstep(1.478,5.254,p.z-48.832);
  if(f<1.5&&y>2.972)ao=max(.932,ao);
  float ledge=exp(-.87*abs(p.x-118.413))*exp(-.822*abs(y-2.243));
  float salon=(.515+.146*shade.r+.287*pools+.328*ledge+.319*front);
  float lamp=exp(-.894*abs(y-1.733))*exp(-.749*abs(p.z-64.732));
  vec3 light=vec3(1.072,.766,.53)*(salon+.361*lamp)+front*vec3(.14,.172,.223);
  float hall=spot((p.xz-vec2(132.,78.))/vec2(6.831,6.677));
  float stairs=1.-smoothstep(1.7,4.581,abs(p.z-85.496));
  float glass=exp(-.367*abs(88.531-p.x))+exp(-.322*abs(136.578-p.x));
  vec2 ceiling=abs(fract(p.xz/vec2(2.377,2.027)+.5)-.5);
  float points=spot(ceiling*7.418);
  float cove=exp(-2.473*abs(y-4.926))*(1.-abs(n.y));
  if(office){
     light=vec3(1.031,.942,.819)*(.708+.147*hall+.149*stairs+.211*points+.224*cove)+glass*vec3(.105,.142,.193);
     if(p.x>137.594)light*=vec3(.692,.749,.821);
  }
  vec3 value=col*light*(.811+.177*n.y+.057*n.x+.051*n.z)*ao;
  vec3 color=value;
  if(m<.5)color=value*(.978+.083*grain+.084*cloud.z);
  else if(m<1.5){
     float stripe=step(.536,sin(r.x*4.061+r.z*6.238+2.542*p.y));
     color=col*light*(.426+.387*stripe+.643*shine+.943*gloss+.34*fres+.08*grain)+.128*shine;
  }else if(m<2.5)color=col*(1.412+.071*grain);
  else if(m<3.5)color=col*(2.814+.224*sin(r.x*3.43));
  else if(m<4.5)color=value*(.828+.21*fres+.578*shine)+gloss*.377;
  else if(m<5.5){
     vec2 v=vec2(q.x+q.y*.639-.24*noise.z,q.y*.612-q.x*.364);
     float veining=texture2D(e54Noise,v*.277).z-.5;
     float vein=exp(-128.*abs(veining+.095*cloud.z+.024*noise.z));
     color=value*(.964+.205*cloud.z+.147*veining-.307*vein)+.081*fres+.018*shine;
  }else if(m<6.5){
     vec2 cell=abs(fract(q/vec2(1.74,1.512)+.5)-.5);
     float trim=exp(-77.*abs(.391-max(cell.x,cell.y)));
     color=col*light*(.743+.071*grain+.091*cloud.z+.144*trim);
  }else if(m<7.5){
     vec2 pu=q*vec2(63.41,103.538);
     float textile=(cos(pu.x+pu.y)+.721*cos(pu.x-pu.y))*(1.-smoothstep(.212,3.62,length(fwidth(pu))));
     color=value*(.952+.198*grain+.197*cloud.z+.091*textile)+.114*fres*sqrt(col);
  }else if(m<8.5){
     color=value*(.946+.381*noise.y+.184*cloud.z)+sqrt(col)*(.031+.071*fres+.092*shine);
  }else if(m<9.5){
     vec2 u=q/vec2(1.729,.883);
     float wall=.891+.078*grain+.122*cloud.z-.202*e54Line(u,vec2(.0025,.004));
     color=value*wall+vec3(.084,.077,.071)*fres+.027*shine;
  }else if(m<10.5){
     vec2 u=q*vec2(7.231,.562);
     u.y+=floor(u.x)*.619;
     float wood=.914+.208*noise.y+.151*cloud.z+.134*cos(floor(u.x)*15.427)-.267*e54Line(u,vec2(.014,.002));
     color=value*wood+.063*fres+.021*shine;
  }else if(m<13.5){
     vec2 v=abs(fract(vec2(q.x*2.813,q.y*1.983)+.5)-.5);
     float rose=abs(length(v)-.213-.113*cos(8.*atan(v.y,v.x)));
     float flower=1.-smoothstep(.008,.038+min(.04,fwidth(rose)*.13),rose);
     color=value*(.911+.141*grain+.171*cloud.x)+vec3(.229,.097,.042)*flower;
  }else if(m<14.5){
     vec2 v=q*vec2(.242,1.213);
     vec3 vein=texture2D(e54Noise,v+.012*cloud.z).rgb-.5;
     float cleft=exp(-56.*abs(.18+vein.z+.081*cloud.x));
     float tile=1.-e54Line(q/vec2(4.131,.879),vec2(.0014,.003))*.318;
     color=col*light*(.928+.111*grain+.317*vein.z+.211*cloud.z-.197*cleft)*tile*(ao+.046*n.x);
  }else{
     vec3 art=texture2D(e54Art,vE54U).rgb;
     color=art*vec3(1.137,1.052,.976)*(1.048+.107*grain)+.014*shine;
  }
  return color;
}
`
function palette(d){
 const {a,T}=d
 if(a.tiles)return
 function layer(f,part){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   m.userData.noShadow=true;m.userData.e54Room=[f,part]
   m.e54Noise=a.noise;m.e54Art=a.salon;m.e54AO=a.shade
   m.customProgramCacheKey=()=>'E54.rooms.1'
   m.onBeforeCompile=s=>{
      hook(s,a)
      Object.assign(s.uniforms,{e54Noise:{value:a.noise},e54AO:{value:a.shade},e54Art:{value:a.salon},
          e54Level:{value:new T.Vector3(f,F[f],heights[f])}})
      s.fragmentShader=pipe+surfaces+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=e54Paint(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return m
 }
 a.tiles=ends.map((_,f)=>{
    const letter=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.288})
    letter.userData.e54Room=[f,3];letter.userData.noShadow=true
    return {frame:layer(f,0),objects:layer(f,1),feature:layer(f,2),letter}
 })
}
function labelsAt(d){
 const {k,a}=d
 if(a.prints)return
 const coords=new Map()
 const board=k.tex(1024,1024,c=>{
   for(let j=0;j<labels.length;j+=3)k.phases(function type(){
     c.fillStyle='#fff';c.textBaseline='middle'
     for(let i=j;i<min(j+3,labels.length);i++){
       const x=i%4*256,y=floor(i/4)*48,t=labels[i]
       c.font=i===2?'italic bold 45px Times New Roman':(i<6||i===15||i>20&&i<29?'bold 38px Times New Roman':'bold 35px Arial')
       const w=min(242,c.measureText(t).width)
       c.fillText(t,x+7,y+24,242)
       coords.set(t,[x+3,y+1,w+9,46])
     }
   })
 })
 board.anisotropy=8
 k.phases(function typeface(){
   board.needsUpdate=true
   a.prints=board;a.locations=coords
   a.titles=new k.T.MeshBasicMaterial({map:board,vertexColors:true,alphaTest:.387,side:k.T.FrontSide})
   a.titles.userData.noShadow=true;a.titles.userData.e54Close=true
 })
}
function assets(d){
 const {k,a,T}=d,rng=k.rng(19821913)
 if(a.noise)return
 const noise=k.tex(192,192,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   const lattice=[5,11,23,57].map(n=>{
      const a=Float32Array.from({length:n*n},()=>rng()-.5)
      const cell=new Uint16Array(192),next=new Uint16Array(192),mix=new Float32Array(192)
      for(let j=0;j<192;j++){
         const x=j*n/192,i=floor(x),t=x-i
         cell[j]=i;next[j]=(i+1)%n;mix[j]=t*t*(3-2*t)
      }
      return (x,z)=>{
         const i=cell[x],j=next[x],r=cell[z]*n,b=next[z]*n,u=mix[x],v=mix[z]
         return (1-v)*(a[r+i]+u*(a[r+j]-a[r+i]))+v*(a[b+i]+u*(a[b+j]-a[b+i]))
      }
   })
   for(let j=0;j<192;j+=4)k.phases(function satinGrain(){
     for(let i=j;i<j+4;i++)for(let u=0;u<192;u++){
        const at=(i*192+u)*4,x=u*PI/96,z=i*PI/96
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*87))+13*sin(x*27)
        buf[at+2]=126+135*lattice[0](u,i)+81*lattice[1](u,i)+56*lattice[2](u,i)+36*lattice[3](u,i)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace

 const light=k.tex(768,256,c=>{
   for(let f=0;f<3;f++)k.phases(function pool(){
      c.save();c.translate(f*256,0)
      c.fillStyle='#efefef';c.fillRect(0,0,256,256)
      c.beginPath();c.rect(0,0,256,256);c.clip()
      const s=f<2?12.8:256/56
      const mark=(x,z,w,d,dark)=>{
        c.save();c.translate((x-(f<2?101:88))*s,(z-(f<2?48:68))*s);c.scale(w*s,d*s)
        const halo=c.createRadialGradient(0,0,.01,0,0,1)
        halo.addColorStop(0,dark?'rgba(0,0,0,.93)':'rgba(255,236,185,.71)')
        halo.addColorStop(.39,dark?'rgba(0,0,0,.73)':'rgba(255,237,192,.47)')
        halo.addColorStop(1,dark?'rgba(0,0,0,0)':'rgba(255,237,192,0)')
        c.fillStyle=halo;c.fillRect(-1,-2,2,4);c.restore()
      }
      for(let {x,z,w,d,rot,kind}of decor[f]){
        if(kind==='pendant'){mark(x,z,2.774,2.774,false);continue}
        const r=abs(sin(rot))>.5
        mark(x,z,.284+(r?d:w)*.733,.284+(r?w:d)*.733,true)
      }
      for(let [x,u,z,v]of walls[f])mark(avg(x,u),avg(z,v),.72+(u-x)*.709,.72+(v-z)*.709,true)
      c.restore()
   })
 })
 light.colorSpace=T.NoColorSpace
 // CC0 panels shared by URL with the University Club.
 const salon=k.tex(96,96,c=>{c.fillStyle='#947043';c.fillRect(0,0,96,96)})
 salon.anisotropy=8
 k.phases(function publish(){
   a.salon=salon
   if(typeof Image!=='undefined'){
      const img=new Image()
      img.decoding='async'
      img.onload=()=>{salon.image=img;salon.needsUpdate=true}
      img.src='./data/university-art.webp'
   }
   light.needsUpdate=noise.needsUpdate=true
   a.noise=noise;a.shade=light
 })
}
function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,7,4)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint,letter
 function use(f,detail=true){
    if(f<0){paint=f===-2?a.carved:f===-3?a.fine:a.outside;letter=a.titles;return}
    layer=a.tiles[f];paint=detail===2?layer.feature:detail?layer.objects:layer.frame
    letter=layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.e54Color===col&&g.e54Finish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.e54Color=col;g.e54Finish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    let m=r<.043&&n<=8?-n:n
    if(!cylinders.has(m))cylinders.set(m,new T.CylinderGeometry(1,1,1,n,1,m<0))
    mat.compose(at.set(avg(x,X),avg(y,Y),avg(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(m),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function pane(x,y,z,w,h,s=0xfff9ee,ry=0,n=1){
    const i=round(x*2+y*.19+z*.383),j=round(y*.526+z*.18)
    image(x,y,z,w,h,i,-j,i+n,1-j,s,ry,0,a.windows)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)||(()=>{throw Error('E54 label '+t)})()
    image(x,y,z,w,h,u/1024,v/1024,(u+L)/1024,(v+H)/1024,s,ry,rx,letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(avg(x,u),y,avg(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(avg(x,X),avg(y,Y),avg(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 const gem=new T.OctahedronGeometry(),drop=new T.SphereGeometry(1,6,4)
 function jewel(x,y,z,r,h,d,s,cut=true){
    add(cut?gem:drop,s,mat.makeScale(r,h,d).setPosition(x,y,z))
 }
 function band(x,y,z,r,h,s,n=14){
    rod(x,y-.5*h,z,x,y+.5*h,z,r,s,n)
 }
 // Thin arc with a true inner radius, plus a matching curved soffit.
 function arc(x,y,z,r,R,h,s,n=19,a0=0,a1=PI){
    const p=[],idx=[],uv=[]
    for(let j=0;j<=n;j++){
       let a=a0+(a1-a0)*j/n
       for(let v of [r,R])for(let end of S){
          p.push(x+v*cos(a),y+v*sin(a),z+end*h*.5)
          uv.push(j/n,(end+1)*.5)
       }
       if(!j)continue
       const q=(j-1)*4
       for(let [A,B]of [[0,1],[1,3],[3,2],[2,0]])idx.push(q+A,q+B,q+B+4,q+A,q+B+4,q+A+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,s,mat.identity())
 }
 function fan(x,y,z,r,s,n=16,base=0){
    const p=[x,y-base,z],uv=[.5,0],index=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n
       p.push(x+r*cos(a),y+r*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
       if(i)index.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function print(x,y,z,w,h,i,ry=0,rx=0){
    const [u,v,a,b]=plate(i)
    image(x,y,z,w,h,u/1024,v/1024,(u+a)/1024,(v+b)/1024,[0xffffff,16],ry,rx)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,pane,panel,slab,add,form,mat,incline}
}
// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items,draw,name=''){
 const item=items[0]
 d.k.instanceSet('East 54 · '+(name||ends[f]+' · '+item.kind),items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.c.use(f)
   if(draw)draw(model)
   else furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['stool','chair','table','round','pendant','gate'])
function fillRoom(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=[it.kind,it.n,it.w,it.d,it.y].join('.')
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())if(items.length>=3)k.phases(function copiesAt(){copies(d,f,items)})
 else others.push(...items)
 for(let j=0;j<others.length;j++)k.phases(function tableSetting(){furniture(d,others[j],f)})
}
// Raglan flag geometry shares perimeter vertices along the sagging field.
function flag(c,x,y,z,s,near){
 const {R,O,slab}=c,L=3.957
 const point=(q,v)=>[x+s*(q*.394+.13*sin(5.6*q+v*1.7)),y+q*2.713-v*2.191-.211*sin(q*4.31),z+q*L-.344*v]
 const p=point(1.07,0)
 R(x,y,z,...p,.053,black,8);O(...p,.087,.096,.087,gilt)
 const cell=(u,v,U,V,t)=>slab(point(u,v),point(U,v),point(U,V),point(u,V),t)
 const us=s<0
 for(let i=0;i<8;i++){
    const x=.339+i*.0813
    if(us){
       const canton=i<4
       if(canton)cell(x,0,x+.0813,7/13,0x233553)
       for(let j=canton?7:0;j<13;j++)cell(x,j/13,x+.0813,(j+1)/13,j%2?0xebe6d7:0x992733)
    }else{
       cell(x,0,x+.0813,1,0x252736)
       if(near&&i>0&&i<7){
          const a=point(x,.552),b=point(x+.049,.552)
          R(...a,...b,.029,gilt,6)
       }
    }
 }
 if(us&&near)for(let j=0;j<7;j++)for(let i=0;i<5+(j%2);i++){
    const [x,y,z]=point(.37+.055*i-(j%2)*.021,.054+j*.069)
    c.jewel(x,y,z,.032,.031,.029,0xf1e3c3)
 }
}
function pediment(c,x,y,z,w,curved,near,stone){
 const {B,G,slab,arc}=c,D=w*.5
 if(curved){
    const r=D*1.621,a=Math.acos(D/r),v=y-sqrt(r*r-D*D)
    arc(x,v,z,r-.431,r+.026,.317,stone,near?14:7,a,PI-a)
    if(near){
       arc(x,v,z+.059,r-.117,r+.084,.399,stone,16,a,PI-a)
       arc(x,v,z+.082,r-.137,r-.089,.371,0x88796a,16,a,PI-a)
    }
 }else{
    const h=w*.184
    slab([x-D,y,z],[x+D,y,z],[x,y+h,z],[x-D,y,z],stone)
    for(let t of S){
       B(x+t*D*.5,y+h*.5,z,D*1.127,.139,.358,stone,0,0,-t*.353)
       if(near)B(x+t*D*.5,y+h*.5-.107,z-.027,D*1.067,.061,.342,0xa19384,0,0,-t*.353)
    }
 }
 B(x,y,z-.013,w*1.012,.131,.417,stone)
}
const houses=[
  {x:59.882,z:48.442,y:1.056,w:10.81,h:22.52,rows:[[6.201,9.479,1.527],[10.614,13.892,1.527],[15.411,17.743,1.482],[19.052,20.813,1.369]]},
  {x:116.566,z:29.841,y:.096,w:12.526,h:19.796,rows:[[6.638,9.964,1.657],[12.027,14.354,1.604],[16.033,18.151,1.466]]}
]
function house(d,j,part){
 const {c,G,a,near,far}=d,{B,R,O,band,pane,text,image,arc,fan}=c
 const {x,z,y,w,h,rows}=houses[j],ed=w*.5,dist=j?3.759:2.795,stone=j?sand:portland
 const clear=j?0xc6b9ab:0xbcac9d,trim=j?0xdfd9cd:0xd8ccba,shade=0x9b9189
 const frame=j?0x363333:0x312d29,voidColor=0x291e1a
 const pier=j?5.971:5.388
 G(x,y,z,j?0:PI,()=>{
    c.use(-1)
    if(part===0){
       const depth=j?21.407:27.994
       B(0,h*.5-.226,-(depth+.295)*.5,w,h+.452,depth-.295,stone)
       if(j){
          B(.943,11.229,-24.731,10.534,23.417,6.641,stone)
          B(.768,25.5,-16.042,10.75,10.901,20.414,0xa59585)
          B(-.544,23.328,-4.689,11.184,7.361,3.217,0xbeafa2)
          if(!far){
             for(let i=-2;i<=2;i++)for(let n=0;n<2;n++){
               pane(i*1.987,21.612+n*3.379,-3.063,1.172,1.855,0xd0c3ba)
               pane(.368+i*1.967,28.461,-5.812,1.199,1.944,0xd7cebb)
             }
          }
       }else{
          B(0,14.16,-18.377,8.757,17.432,14.672,stone)
          B(3.181,23.342,-20.243,3.674,1.927,4.498,0x8c7c72)
          B(0,h-.044,-14.112,w+.022,.136,27.804,0x8f7765)
          if(!far)for(let i=0;i<2;i++){
             pane(-ed-.012,1.834+4.753*i,-2.97,1.227,2.711,0x857977,-H)
             for(let t of S)B(-ed-.046,1.834+4.753*i,-2.97+.634*t,.061,2.842,.067,frame)
          }
       }
       // Rusticated quoins and the recessed sash plane.
       for(let t of S){
          B(t*(ed-.31),h*.5,-.14,.674,h,.407,stone)
          if(near){
             c.use(-2)
             for(let i=0;i<floor((h-.452)/.513);i++)B(t*(ed-.351),.387+i*.513,.053,i%2?.641:.794,.453,.137,trim)
          }
       }
       c.use(-1)
       B(0,pier-.681,-.091,w-.023,1.222,.488,stone)
       B(0,pier-.426,.082,w+.119,.221,.584,trim)
       B(0,pier+.173,.115,w+.338,.249,.745,trim)
       B(0,h-.575,.091,w+.494,.281,.931,trim)
       B(0,h-.977,.034,w+.212,.339,.646,stone)
       B(0,h-.131,.132,w+.372,.261,.978,trim)
       if(far)return
       for(let u of [pier-.298,pier+.337,h-1.273,h-.756,h-.333])B(0,u,.103,w+.133,.056,.593,shade)
       const n=j?21:27
       c.use(-2)
       for(let i=0;i<n;i++){
          let u=(i-(n-1)*.5)*(w/n)
          B(u,h-.943,.23,.239,.447,.492,trim)
          if(near){
             B(u,h-.809,.289,.276,.151,.526,stone)
             for(let t of S)B(u+t*.052,h-.963,.462,.026,.256,.064,shade)
          }
       }
       if(!j)for(let i=-3;i<=3;i++){
          B(i*1.589,h+.126,-.019,.846,.336,.452,stone)
          B(i*1.589,h+.311,-.021,.921,.074,.544,trim)
       }
       return
    }
    if(part===1){
       B(0,2.341,-.192,w-.224,5.282,.287,stone)
       for(let i=-1;i<=1;i++){
          const u=i*dist,W=!i?1.848:j?3.647:1.777,Y=!i?3.636:j?3.857:3.183
          const bottom=i?(j?.355:.819):.453
          B(u,bottom+Y*.5,-.007,W+.267,Y+.227,.196,voidColor)
          pane(u,bottom+Y*.5,.094,W-.043,Y-.071,i?0x8c8a7d:0x777466,0,i?2:1)
          for(let t of S)B(u+t*W*.5,bottom+Y*.5,.105,.092,Y+.133,.117,frame)
          if(!i){
             for(let t of S){
                const v=t*(j?1.553:1.328)
                B(v,2.574,.113,.473,4.553,.612,trim)
                B(v,.378,.149,.608,.741,.719,stone)
                B(v,4.588,.128,.703,.244,.772,trim)
                if(!far){
                   band(v,2.565,.417,.184,3.632,trim,10)
                   for(let y of [.688,.814,4.193,4.301])band(v,y,.431,.211,.071,stone,10)
                }
             }
             if(!far)for(let m=0;m<3;m++)B(u,.071+m*.149,.276+(2-m)*.287,2.255,.149,.658,stone)
             if(near){
                B(0,2.221,.164,.083,3.451,.116,frame)
                for(let t of S)R(t*.113,1.281,.285,t*.113,1.963,.285,.028,gilt)
                B(0,4.273,.169,1.969,.296,.246,trim)
                text(j?'19':'4',0,4.257,.297,.297,.232,0,ink)
             }
          }else if(near){
             B(u,3.691,.132,W,.057,.088,bronze)
             B(u,bottom-.064,.113,W+.288,.104,.361,stone)
             if(j)for(let t of S)B(u+t*1.068,2.232,.153,.079,3.781,.112,frame)
             else{
                text('Kiton',u,2.556,.184,1.14,.406,0,sign)
                B(u,4.202,.096,W+.121,.211,.342,stone)
             }
          }
       }
       if(far)return
       const cw=j?4.157:3.713
       B(0,pier-.629,.401,cw,.466,.414,trim)
       B(0,pier-.327,.449,cw+.428,.134,.574,stone)
       if(near)text(j?'INTERAUDI BANK':'K I T O N',0,pier-.631,.614,j?2.912:1.748,.341,0,ink)
       if(!j){
          for(let i of [-1,1]){
             const X=i*3.292
             for(let t of S){
                const v=X+t*1.687
                B(v,1.268,.724,.337,2.601,.442,stone)
                B(v,2.496,.719,.477,.169,.592,trim)
                B(v,.138,.718,.458,.256,.571,stone)
                if(t!==i){
                   band(v,2.866,.714,.068,.641,steel)
                   band(v,3.296,.718,.167,.466,luminous,6)
                   band(v,3.598,.717,.233,.119,steel)
                   O(v,3.727,.719,.146,.114,.146,black)
                   if(near)for(let r of S)R(v+r*.146,3.086,.853,v+r*.194,3.514,.863,.022,steel,6)
                }
             }
             for(let y of [.226,1.997,2.237])B(X,y,.739,3.219,.072,.093,frame)
             for(let n=0;n<17;n++){
                const v=X+(n-8)*.174
                B(v,1.196,.737,.037,2.272,.047,0x1a1a1f)
                if(near)c.jewel(v,2.424,.741,.054,.146,.041,gilt)
             }
          }
       }
       return
    }
    if(part===2){
       for(let l=0;l<rows.length;l++){
          const [low,hi,W]=rows[l],Y=hi-low,C=avg(low,hi)
          const prev=pier+.238
          if(!l)B(0,avg(low,prev),-.143,w-1.096,low-prev,.363,stone)
          let mid=l+1===rows.length?h-1.036:rows[l+1][0]
          B(0,avg(hi,mid),-.193,w-1.226,mid-hi,.272,stone)
          for(let t of S){
             B(t*(dist*.5),C,-.151,dist-W-.105,Y,.319,stone)
             const L=dist+W*.5+.064,T=ed-.548
             B(t*avg(L,T),C,-.169,T-L,Y,.383,stone)
          }
          for(let i=-1;i<=1;i++){
             const u=i*dist,fancy=j?l===0:l===1
             B(u,C,-.233,W+.23,Y+.094,.152,voidColor)
             pane(u,C,-.141,W-.073,Y-.065,j?0xd3d5cf:0xd8cba9)
             B(u,low-.058,.042,W+.44,.148,.337,trim)
             B(u,hi+.136,.057,W+.587,.169,.443,trim)
             if(far)continue
             B(u,C,-.097,.053,Y,.078,frame)
             B(u,hi-.543,-.088,W,.058,.078,frame)
             for(let t of S){
                B(u+t*(W*.5+.109),C,.037,.211,Y+.182,.277,stone)
                B(u+t*(W*.5+.047),C,.093,.047,Y+.042,.229,trim)
                if(near)B(u+t*(W*.5+.177),C,.159,.039,Y+.061,.072,shade)
             }
             if(near){
                B(u,hi+.281,.093,W+.667,.099,.469,trim)
                B(u,hi+.221,.138,W+.573,.063,.397,shade)
                if(l<2)for(let t of S){
                   B(u+t*(W*.5+.185),hi-.191,.193,.233,.346,.288,clear)
                   O(u+t*(W*.5+.181),hi-.096,.323,.103,.116,.061,trim)
                }
                if(fancy&&(j||!i))pediment(c,u,hi+.414,.117,W+.908,!i,near,trim)
             }
          }
          if(l===rows.length-2)B(0,hi+.64,.063,w+.069,.123,.484,trim)
       }
       return
    }
    if(far)return
    c.use(-2)
    const base=j?pier+.176:pier+.126
    for(let i=-1;i<=1;i++){
       const u=i*dist,W=j?2.454:3.404
       const start=j?u-W*.5:i*3.404-W*.5
       const v=start+W*.5,D=j&&!i?.811:.426
       B(v,base+.762,D,W+.119,.134,.221,trim)
       B(v,base+.214,D,W+.162,.118,.247,stone)
       const n=j?9:12
       for(let b=0;b<n;b++){
          const p=start+(b+.5)*W/n
          B(p,base+.497,D,.085,.544,.127,trim)
          if(near){
             O(p,base+.486,D,.096,.129,.088,stone)
             if(!j)for(let s of S)B(p+s*.064,base+.513,D+.029,.076,.322,.078,stone,0,0,s*.718)
          }
       }
       if(!j){
          B(v,base-.244,.247,.416,.658,.617,trim)
          B(v,base-.646,.152,.311,.547,.392,stone)
          O(v,base-.428,.517,.151,.193,.111,clear)
       }
    }
    if(!j){
       for(let t of S)B(0,10.661+t*.434,.427,3.225,.044,.067,steel)
       for(let i=-8;i<=8;i++){
          B(i*.183,10.66,.432,.027,.873,.022,black)
          if(near)O(i*.183,10.672,.426,.068,.086,.044,steel)
       }
    }
    for(let t of S)flag(c,t*(j?1.846:1.387),j?7.116:10.882,.297,t,near)
 })
}
// Ground floor shopfront with dimensional mullions and window interiors.
// Local +Z looks out to the sidewalk, the baseline is the surveyed grade.
function shop(d,x,y,z,ry,w,h,title,style=0,n=3,fabric){
 const {G,c,a,far,near}=d,{B,R,O,pane,text,image,band,slab}=c
 const suit=style===2,light=style===3,food=style===4,door=style===1
 const cosmetics=title==='SEPHORA',tailor=suit||light
 const post=door?0x48545e:light?0xac9e82:suit?0x19181c:food?0x3c3243:0x292e2c
 const frame=suit?bronze:door?silver:steel,sep=w/n,cap=min(h*.269,1.271)
 const opening=h-cap-.303
 G(x,y,z,ry,()=>{
   c.use(-1)
   B(0,h*.5-.223,-.803,w-.011,h+.452,.187,post)
   B(0,-.083,-.288,w-.014,.646,.758,post)
   B(0,h-cap*.5,-.239,w-.013,cap,.661,post)
   const entry=door?floor((n-1)*.5):style===4?0:n-1
   for(let k=0;k<n;k++){
      const X=sep*(k-(n-1)*.5),E=k===entry,middle=.263+opening*.5
      B(X-sep*.5+.058,middle,-.228,.114,opening+.061,.584,post)
      if(k===n-1)B(X+sep*.5-.054,middle,-.228,.105,opening+.061,.582,post)
      if(!near||E){
         pane(X,middle,-.023,sep-.156,opening,E?0xb1ada7:0xd3bba1,0,E?2:1)
         if(E&&!far){
            B(X,middle,.046,.047,opening,.069,frame)
            B(X,2.431,.047,sep-.102,.092,.133,frame)
            for(let s of S)R(X+s*.103,.912,.164,X+s*.103,1.735,.164,.019,bronze,6)
         }
         continue
      }
      c.use(-2)
      B(X,middle,-.681,sep-.117,opening,.023,light?0xb79d72:food?0x735039:suit?0xb68149:0x745744)
      for(let t of S)B(X+t*(sep*.5-.074),middle,-.293,.042,opening,.756,frame)
      B(X,h-cap-.122,-.339,sep-.183,.067,.557,luminous)
      B(X,h-cap-.081,-.331,sep-.182,.046,.626,0x664627)
      B(X,.273,-.305,sep-.119,.051,.637,light?white:0x473936)
      if(cosmetics){
         for(let i=0;i<7;i++){
            const u=X+(i-3)*(sep-.419)/7,v=.988+.179*cos(k+i*.918)
            B(u,v*.5+.154,-.411,.203,v-.299,.347,0x292027)
            B(u,v+.033,-.415,.224,.057,.365,silver)
            B(u,v+.118,-.245,.119,.058,.016,white)
            const paint=[0xc34e37,0x81223a,0xc3917b,0xa46d53][(i+k)%4]
            band(u,v+.283,-.408,.077,.431,paint,8)
            band(u,v+.589,-.408,.066,.181,black,8)
            band(u,v+.425,-.408,.087,.045,gilt,8)
         }
         for(let j=0;j<4;j++)B(X,2.672+j*.33,-.556,sep-.181,.194,.081,j%2?0xf1e3d3:0x25222a)
      }else if(tailor){
         let count=sep>2.45?2:1
         for(let i=0;i<count;i++){
            let U=X+(i-(count-1)*.5)*.834
            const coat=[0x253349,0x92422d,0xbfa482,0x565d66,0x2a3731][(k+i+floor(abs(x)))%5]
            const dark=[0x212733,0x633f32,0x615142,0x353e45,0x28342b][(k+i+floor(abs(x)))%5]
            const tone=light?0xebe0c9:0xb9a78e
            B(U,.351,-.357,.723,.132,.523,light?0xd8cbb2:0x473125)
            B(U,.433,-.358,.667,.043,.496,bronze)
            for(let s of S){
               const u=U+s*.113
               R(u,.531,-.344,u-s*.036,1.414,-.353,.089,dark,7)
               O(u,.501,-.302,.088,.071,.146,0x241918)
               R(U+s*.217,1.885,-.34,U+s*.298,1.314,-.278,.072,coat,7)
               R(U+s*.301,1.364,-.281,U+s*.303,1.311,-.268,.074,white,7)
               O(U+s*.297,1.239,-.27,.044,.099,.047,tone)
               O(U+s*.182,1.841,-.341,.105,.108,.087,coat)
            }
            O(U,1.577,-.347,.246,.405,.154,coat)
            O(U,1.428,-.341,.238,.278,.156,coat)
            O(U,1.782,-.349,.273,.194,.151,coat)
            slab([U-.125,1.963,-.209],[U,1.584,-.175],[U+.126,1.963,-.209],[U,1.983,-.211],white)
            for(let t of S){
               slab([U+t*.108,1.989,-.179],[U+t*.154,1.797,-.17],[U+t*.013,1.49,-.163],[U+t*.053,1.792,-.164],dark)
               B(U+t*.126,1.428,-.184,.131,.018,.039,dark,0,0,t*.149)
            }
            B(U,1.808,-.174,.037,.189,.02,dark,0,.111)
            O(U,2.09,-.336,.101,.138,.102,tone)
            band(U,1.963,-.352,.061,.142,tone)
            for(let j=0;j<3;j++)c.jewel(U,1.563-j*.088,-.161,.012,.016,.014,gilt)
            B(U+.244,.559,-.111,.166,.131,.023,0xe8d6ae,0,-.237)
         }
      }else if(food){
         for(let tier=0;tier<3;tier++){
            const v=.674+tier*.596
            B(X,v,-.393,sep-.165,.068,.497,0x965035)
            B(X,v+.051,-.117,sep-.156,.073,.046,0xcbb086)
            B(X,v+.506,-.283,sep-.233,.033,.288,luminous)
            for(let i=0;i<9;i++){
               const u=X+(i-4)*(sep-.409)/9,l=.161+.055*((i+k+tier)%4)
               const b=[0x4a4931,0xb85729,0x947548,0xc19761,0x784032][(i+k+tier)%5]
               B(u,v+.044+l*.5,-.278,.128,l,.161,b)
               B(u,v+.077,-.181,.087,.059,.016,white)
            }
         }
      }else{
         // A warm restaurant backdrop behind a reflective transom.
         for(let i=0;i<7;i++)B(X+(i-3)*(sep-.348)/7,middle,-.519,.076,opening,.05,0x5d3928)
         B(X,.849,-.344,sep-.213,.087,.468,0xaa815c)
         B(X,2.738,-.308,.041,.896,.041,bronze)
         O(X,2.237,-.311,.147,.193,.146,luminous)
         for(let s of S){
            band(X+s*.258,1.086,-.255,.039,.281,green,6)
            band(X+s*.258,1.238,-.255,.024,.07,green,6)
         }
      }
      image(X,middle,.013,sep-.158,opening-.043,0,0,1,1,opaque,0,0,a.shop)
      B(X,2.547,.087,sep-.127,.042,.047,frame)
      c.use(-1)
   }
   if(far)return
   c.use(-2)
   if(near&&title)text(title,0,h-cap*.49,.109,min(w*.764,title.length*.335),min(cap*.579,.663),0,suit?sign:0xf2ead5)
   if(!fabric)return
   B(0,3.289,.666,w-.041,.115,1.512,fabric,0,.361)
   B(0,2.921,1.367,w-.043,.282,.103,fabric)
   B(0,2.774,1.383,w-.056,.022,.098,gilt)
   for(let t of S){
      R(t*(w*.5-.189),3.489,.078,t*(w*.5-.189),2.816,1.443,.033,black)
      R(t*(w*.5-.189),2.854,.078,t*(w*.5-.189),2.816,1.443,.027,steel)
   }
   if(near)text(title,0,3.389,.725,min(w*.651,3.019),.729,0,white,-1.209)
 })
}
function garage(d,x,y,z,ry,w,h){
 const {c,G,near,far}=d,{B,text}=c
 G(x,y,z,ry,()=>{
    c.use(-1)
    B(0,h*.5-.141,-.166,w,h+.282,.286,0x343334)
    for(let t of S)B(t*(w*.5-.218),h*.5-.136,-.023,.429,h+.272,.295,0x736861)
    B(0,h-.396,-.019,w-.153,.76,.319,rose)
    if(far)return
    c.use(-2)
    for(let i=0;i<(h-.95)/.132;i++)B(0,.087+.132*i,-.007,w-.866,.094,.053,0x696a67)
    for(let t of S){
       B(t*(w*.5-.42),.416,.131,.097,.953,.11,0xe9b348)
       B(t*(w*.5-.42),.766,.142,.104,.136,.126,0x292b2a)
    }
    if(near)text('NO PARKING',0,h-.423,.143,1.885,.302,0,white)
 })
}
// Emery Roth & Sons' long ribbons and receding 3 East 54, alongside the
// deeply bevelled punched-white grid of 15 East 54.
function offices(d,id){
 const {G,c,near,far}=d,{B,R,pane,slab,text}=c
 c.use(-1)
 const tan=[0xbca083,7],brick=[0x896453,7],white=0xd6d4cc
 if(!id){
    const Z=[29.819,27.412,25.026,22.618,20.171,17.779,15.387]
    const f=[0,6,8,10,12,14,16,18]
    const W=37.065,X=72.451,y=5.619,rise=3.167
    B(X,2.636,14.087,W,6.176,28.057,tan)
    for(let l=0;l<7;l++){
       const z=Z[l],h=(f[l+1]-f[l])*rise,p=y+rise*f[l]
       B(X,p+h*.5,(z-.051)*.5+.046,W-.068,h,z-.159,tan)
       B(X,p+h-.026,z-.132,W,.221,.342,0xc9b8a1)
       for(let j=f[l];j<f[l+1];j++){
          const height=y+(j+.469)*rise
          pane(X,height,z-.035,W-2.213,1.791,0xddcab8,0,22)
          if(!far){
             B(X,height-.957,z-.001,W-2.142,.124,.154,0x997c65)
             B(X,height+.979,z-.02,W-2.173,.169,.163,0xc5aa8a)
             if(near&&j<8){
                B(X,height+.417,z+.012,W-2.249,.067,.116,0x433830)
                for(let i=-5;i<=5;i++)B(X+i*(W-2.219)/11,height,z-.014,.077,1.793,.131,0x392e2b)
             }
             if(j>5){
                const D=z-3.225
                for(let t of S){
                   pane(X+t*(W*.5-.006),height,z*.5,D,1.746,0xd0bbaf,H*t,max(5,round(D/1.643)))
                }
             }
          }
       }
       if(l&&!far){
          const u=avg(z,Z[l-1]),D=Z[l-1]-z
          B(X,p+.038,u,W-.834,.109,D-.331,0x887c71)
          B(X,p+.343,Z[l-1]-.197,W-.111,.284,.254,tan)
          for(let t of S)B(X+t*(W*.5-.189),p+.191,u,.237,.381,D-.216,0xbba084)
          if(l%2)for(let i=-1;i<=1;i++){
             B(X+i*8.537,p+.338,z+.931,3.037,.571,.771,0x987763)
             for(let m=-2;m<=2;m++)c.O(X+i*8.537+m*.487,p+.783,z+.921,.413,.478,.371,0x4b5130)
          }
       }
    }
    B(X,62.79,7.026,22.951,1.193,10.83,0xa4876b)
    if(!far){
       for(let j=-2;j<3;j++){
          B(X+j*3.922,63.539,5.771,3.52,.552,6.557,0x6f6662)
          for(let m of S)c.band(X+j*3.922,63.911,5.77+m*1.543,1.162,.234,0x3f403e,10)
       }
       c.use(-2)
       for(let t of S)B(X+t*(W*.5-.559),14.994,29.808,1.139,18.754,.223,tan)
    }
    return
 }
 const x=100.651,z=29.847
 B(x,10.721,17.066,19.163,22.379,22.117,white)
 B(x,27.619,13.87,18.667,13.373,15.837,0xbeb7a9)
 for(let k=0;k<4;k++){
    pane(x,23.226+k*3.036,21.824,16.607,1.832,0x968f82,0,9)
    if(!far)for(let t of S)pane(x+t*9.358,23.226+k*3.036,13.872,14.268,1.788,0xb8b0a2,H*t,7)
 }
 B(x,34.638,13.377,8.016,.681,9.666,0x727574)
 B(x,4.585,29.159,19.183,.383,1.407,white)
 B(x,21.927,28.995,19.211,.273,1.766,white)
 const dx=2.651,dy=2.84
 for(let j=0;j<6;j++){
    const v=6.087+j*dy
    for(let i=-3;i<=3;i++){
       const q=x+i*dx
       pane(q,v,z-.343,1.997,1.941,0x948f8a)
       for(let t of S){
          const A=q+t*1.002,C=q+t*dx*.5,o=z-.31
          const high=v+t*.976,end=v+t*dy*.5
          slab([A,v-.976,o],[C,v-dy*.5,z],[C,v+dy*.5,z],[A,v+.976,o],white)
          slab([q-1.002,high,o],[q+1.002,high,o],[q+dx*.5,end,z],[q-dx*.5,end,z],t>0?0xd2d1cb:0xbbb9b4)
       }
       if(near)B(q,v+.769,z-.288,1.98,.087,.136,0x27282d)
    }
 }
 for(let t of S)B(x+t*9.373,13.188,29.171,.431,17.311,1.504,0xceccc6)
}
function northStores(d,id){
 const {c,near}=d,{B,text,R}=c
 let z=29.83
 if(id===0){
    shop(d,57.555,1.073,z,0,7.289,4.787,'3 EAST 54TH',1,3)
    shop(d,69.832,.738,z,0,17.192,5.132,'SKORPIOS',0,7,0x304443)
    shop(d,84.731,.636,z,0,12.534,5.292,'5 EAST 54TH',1,5)
    if(near){
       c.use(-2)
       B(57.553,3.413,30.626,5.792,.112,1.788,steel)
       for(let t of S)R(57.553+t*2.373,4.58,z+.083,57.553+t*2.373,3.398,31.353,.027,silver)
       text('3',57.553,3.409,31.531,.207,.119,0,sign)
    }
 }else{
    shop(d,94.153,.36,z,0,6.135,4.331,'15 EAST 54TH',1,3)
    garage(d,100.711,.233,z,0,6.943,4.457)
    shop(d,107.243,.147,z,0,6.044,4.576,'15',1,3)
    if(near){
       c.use(-2)
       B(103.835,3.478,30.267,.143,1.472,1.293,0x314457)
       for(let t of S)text('PARK',103.835+t*.076,3.514,30.276,.962,.391,t*H,white)
       B(100.673,3.263,29.964,5.921,.353,.124,0x164674)
       text('24 HRS',100.651,3.263,30.034,1.177,.279,0,white)
    }
 }
}
const produce=[127.405,129.689,137.914,140.198]
for(let x of produce)solid(outside,x,30.559,1.985,.711)
function corner(d,side){
 const {c,G,a,near,far}=d,{B,R,O,text,pane}=c
 const bay=side?3.479:3.015,n=side?2:7,w=bay*n
 const X=side?144.048:133.442,Z=side?26.37:29.873
 const stone=0x38434c,metal=0x989f97,Awning=0xaf1c2c
 c.use(-1)
 if(!side){
    B(133.139,11.418,25.893,20.532,23.922,6.019,stone)
    B(133.405,23.437,26.327,21.183,.256,6.901,0x52545a)
    B(130.956,23.955,25.672,5.472,.913,2.945,0x646365)
    if(!far)for(let i=0;i<4;i++)c.band(135.18+1.831*i,23.814,26.689,.722,.493,0x444a4b,10)
 }
 G(X,side?-.237:-.196,Z,side?H:0,()=>{
   const dx=side?.058:0
   B(0,13.422,-.416,w-.055,20.358,.551,stone)
   for(let j=0;j<6;j++){
      const v=5.432+j*3.247
      for(let i=0;i<n;i++){
         const u=bay*(i-(n-1)*.5)
         B(u,v,-.192,bay-.354,2.868,.226,metal)
         pane(u,v+.327,-.059,bay-.527,1.918,j===1?0xbfdbc8:0xb7ccc0,0,2)
         if(far)continue
         B(u,v-.685,-.021,bay-.521,.083,.173,0x535c62)
         B(u,v-.972,-.023,.049,.591,.129,0x637070)
         B(u,v-.966,-.063,bay-.513,.502,.044,0xadb6a3)
         B(u,v+.287,-.015,.066,1.92,.145,0xb0b8ac)
         if(j<2){
            B(u,v+1.277,.038,bay-.018,.108,.233,stone)
            if(near)B(u,v+.311,.08,bay-.444,.065,.054,metal)
         }
      }
   }
   if(far)return
   c.use(-2)
   B(0,7.625,.169,w-.077,.588,.612,Awning,0,.175)
   if(near)for(let t of side?[0]:[-1,1])text('SMILER’S',t*4.219,7.647,.527,2.632,.439,0,white,-.175)
   if(!side&&near){
      B(-10.272,10.54,.363,.229,4.831,.841,0x202938)
      for(let t of S)for(let j=0;j<7;j++){
         const letter=['5','3','2','M','A','D','N'][j]
         text(letter,-10.272+t*.118,12.252-.523*j,.346,.364,.428,t*H,white)
      }
   }
 })
 if(side)shop(d,X,-.229,Z,H,w-.035,4.156,'SMILER’S',4,3,Awning)
 else{
    shop(d,124.262,-.061,Z,0,2.773,4.012,'532 MADISON',1,1)
    shop(d,134.827,-.156,Z,0,18.297,4.121,'SMILER’S',4,8,Awning)
    if(near){
       c.use(-2)
       for(let s of S)text('SMILER’S',134.827+s*5.909,3.243,30.612,3.113,.731,0,white,-1.209)
       const fruit=[0xe8b840,0x8caa3f,0xb13e2d,0xca722e,0xa08f3b]
       for(let j=0;j<produce.length;j++){
          const x=produce[j],y=grade(x,30.558)+.027
          B(x,y+.318,30.522,2.007,.583,.611,0x5a4430)
          for(let t of S)B(x+t*.963,y+.569,30.574,.075,.947,.631,0x9c784f)
          for(let level=0;level<2;level++){
             let v=y+.584+level*.314,z=30.722-level*.236
             B(x,v,z,1.893,.208,.323,0x8b5e34)
             B(x,v+.059,z+.177,1.898,.051,.05,0xbc8148)
             for(let i=0;i<13;i++){
                let tint=fruit[(j+level+floor(i/6))%5]
                c.jewel(x+(i-6)*.141,v+.126,z,.099,.108,.101,tint,false)
             }
             B(x,v-.016,z+.179,.442,.112,.019,0xf8e9bb)
          }
       }
    }
 }
}
function brownstone(d,j){
 const {G,near,far,c}=d,{B,pane,text}=c
 const edges=[22.803,14.522,6.811,-.592],z=avg(edges[j],edges[j+1])
 const w=edges[j]-edges[j+1]-.039,h=j?18.474:18.73
 const light=j===1,stone=light?0x757678:j?0xd8cabc:0xb8a08a
 const trim=light?0x414346:j?0xc1b5a2:0x957d6b
 const y=grade(144.078,z)+.052
 c.use(-1)
 G(144.056,y,z,H,()=>{
    B(0,h*.5-.017,-8.437,w,h+.696,14.988,stone)
    B(0,h*.5+2.136,-.589,w,h-3.963,.847,stone)
    B(0,h-.212,-.037,w+.021,.381,.831,trim)
    for(let level=0;level<4;level++){
       const q=5.38+3.523*level
       if(!level&&j){
          pane(0,q,-.131,w-.952,2.349,0xb0a799,0,light?3:1)
          continue
       }
       for(let i=-1;i<=1;i++){
          const x=i*(w-.585)/3
          let ww=light?1.801:1.191,hh=light?2.524:2.233
          pane(x,q,-.132,ww,hh,light?0xc5cbca:0xb1a59c)
          if(far)continue
          for(let t of S){
             B(x+t*(ww*.5+.066),q,-.083,.111,hh+.319,.327,trim)
             B(x,q+t*(hh*.5+.037),.009,ww+.281,.146,.453,trim)
          }
          B(x,q+.445,-.057,ww,.076,.161,trim)
          if(!light)B(x,q+hh*.5+.173,.071,ww+.516,.173,.522,stone)
       }
    }
    if(!far){
       B(0,h+.199,.101,w-.014,.153,1.011,trim)
       if(!light)for(let i=-3;i<=3;i++)B(i*w/7,h-.488,.163,.399,.674,.541,stone)
    }
 })
 if(j===1){
    shop(d,144.094,y,z,H,w,4.207,'',2,3)
    if(near){
       c.use(-2)
       B(144.226,y+3.57,z,.169,.911,w-.872,0xf3efe5)
       text('G/FORE',144.321,y+3.568,z,2.981,.671,H,ink)
    }
 }else{
    shop(d,144.063,y,z,H,w,4.166,j?'BOMBER':'534',j?3:2,3,j?0x16213a:null)
    if(j&&!far){
       c.use(-2)
       B(144.316,y+6.652,z,.825,.452,w-.411,0x131b2d,0,0,-.241)
       if(near)text('CAVIAR RUSSE',144.776,y+6.598,z,2.867,.26,H,white)
    }
 }
}
// Tapered red-granite lower storeys, flat upper tower and recessed
// service roofs. Keep every ribbon on its own sloping facade plane.
const towerSteps=[8.358,...Array.from({length:39},(_,i)=>8.358+(161.9-8.358)*(i+1)/39),165.804,169.721,173.257,176.712]
function outline(y){
 const t=fit((53.6-y)/(53.6-8.358))
 const swell=t*t*(1.436-.436*t)
 return [88.594,135.911+5.913*swell,60.358-8.607*swell,97.858+8.778*swell]
}
function curtain(d,i,j){
 const {G,c,far,near,a}=d,{B,image,slab}=c
 c.use(-1)
 const y=towerSteps[i],h=towerSteps[i+1]-y,top=i>=39
 const rect=u=>top?[88.594,i>=41?112.613:119.91,i>=41?60.669:60.548,97.858]:outline(u)
 const [x,X,z,Z]=rect(y),[u,U,v,V]=rect(y+h)
 const A=[ [x,z,X,z], [X,z,X,Z], [X,Z,x,Z], [x,Z,x,z] ][j]
 const C=[ [u,v,U,v], [U,v,U,V], [U,V,u,V], [u,V,u,v] ][j]
 const flip=j===0||j===3?-1:1
 const ry=[PI,H,0,-H][j]
 const W=hypot(A[2]-A[0],A[3]-A[1]),D=hypot(C[2]-C[0],C[3]-C[1]),w=min(W,D)
 const x1=avg(A[0],A[2]),z1=avg(A[1],A[3]),x2=avg(C[0],C[2]),z2=avg(C[1],C[3])
 const n=j%2?4:5
 const slope=flip*(j%2?x2-x1:z2-z1)
 const angle=atan2(slope,h),q=hypot(slope,h)
 const cx=avg(x1,x2),cz=avg(z1,z2)
 slab([A[0],y,A[1]],[A[2],y,A[3]],[C[2],y+h,C[3]],[C[0],y+h,C[1]],top?[0x785049,6]:polished)
 G(cx,y+h*.5,cz,ry,()=>{
   const count=top?max(2,floor(w/8.852)):n
   const dx=(w-1.064)/count
   const glazing=top?1.868:2.433
   const frame=top?0x46342f:0x342b2a
   for(let k=0;k<count;k++){
      const X=(k-(count-1)*.5)*dx
      const l=dx-(top?.497:.819),id=i*3+k*7+j
      image(X,.011,.043,l,glazing,id,-i,id+5,1-i,top?0x8f8483:0xe1e5e4,0,angle,a.windows)
      if(far||i>9)continue
      B(X,.004,.013,l+.17,glazing+.144,.029,frame,0,angle)
      if(near&&i<5){
         for(let t of S){
            B(X,t*.5*glazing*cos(angle),.059+t*.5*glazing*sin(angle),l+.107,.094,.121,frame,0,angle)
            B(X+t*(l*.5+.011),.003,.052,.094,glazing+.046,.089,frame,0,angle)
         }
      }
   }
   if(far)return
   B(0,-.466*h,.028-slope*.466,w-.247,.042,.027,0x593931,0,angle)
   if(i<11&&near){
      for(let k=1;k<count;k++)B((k-count*.5)*dx,.011,.021,.036,q-.044,.026,0x412420,0,angle)
   }
 })
}
function crown(d){
 const {c,near,far}=d,{B,R,panel,band}=c
 c.use(-1)
 panel([88.594,135.91,60.369,97.858],161.838,.112,0x7d7370)
 panel([88.596,119.911,60.553,97.859],169.664,.104,0x857976)
 panel([88.596,112.612,60.667,97.858],176.668,.094,0x625c56)
 for(let [x,X,z,Z,y]of [[88.637,135.83,60.416,97.795,161.882],[88.661,119.813,60.614,97.799,169.685],
    [88.671,112.514,60.734,97.791,176.68]]){
    for(let t of S){
       B(avg(x,X),y+.186,t<0?z:Z,X-x+.022,.413,.136,rose)
       B(t<0?x:X,y+.186,avg(z,Z),.159,.413,Z-z,rose)
    }
 }
 for(let i=0;i<4;i++){
    const z=66.791+8.151*i
    B(126.719,162.946,z,8.149,2.106,6.639,0x635d58)
    B(126.73,164.213,z,8.397,.469,6.854,0x827c72)
    band(126.717,164.671,z,2.697,.514,0x454444,far?8:18)
    if(!far){
       band(126.716,164.941,z,2.413,.063,0x2c2926,18)
       for(let a=0;a<8;a++){
          const t=a*PI/4
          B(126.717+cos(t)*1.249,165.071,z-sin(t)*1.249,1.941,.081,.453,0x68605d,t,.282)
       }
       for(let s of S)R(120.123,163.14,z+1.671*s,122.873,163.14,z+1.671*s,.292,0x706d6b,8)
    }
    B(116.325,170.294,z,3.478,1.204,5.446,0x66615d)
 }
 if(far)return
 B(98.434,177.231,80.856,10.645,.984,19.822,0x77716a)
 for(let j=0;j<5;j++){
    B(105.323,177.401,65.38+6.799*j,4.421,1.324,4.318,0xb1a8a0)
    B(105.323,178.192,65.38+6.799*j,4.621,.253,4.553,0x78726e)
 }
 for(let i=0;i<3;i++)R(91.452+i*1.372,176.973,65.506,91.452+i*1.372,176.973,93.311,.113,0x676663,8)
 band(100.364,180.673,81.551,.123,6.219,0x8d8980)
 for(let z of [61.422,96.892])for(let x of [89.314,111.793])band(x,177.465,z,.116,.322,[0xd84335,2])
}
function courtDeck(d){
 const {c,G,far,near,a}=d,{B,R,pane,text}=c
 c.use(-1)
 B(79.257,5.762,66.738,18.798,5.341,25.151,rose)
 B(79.212,2.829,67.41,18.527,5.573,23.313,rose)
 B(84.222,4.224,79.868,8.677,8.469,3.373,polished)
 B(79.281,8.502,66.514,18.784,.179,25.592,0x6a5b51)
 if(far)return
 const X=79.243,Y=8.614,Z=66.931
 B(X,Y,Z,13.8,.084,22.324,0x725045)
 B(X,Y+.059,Z,9.643,.039,18.181,0x3e675b)
 for(let t of S){
    B(X+t*4.554,Y+.09,Z,.069,.015,17.916,white)
    for(let m of [3.381,8.938])B(X,Y+.092,Z+t*m,9.168,.017,.064,white)
    B(X+t*6.233,Y+.792,Z,.109,1.528,22.521,0x4b4141)
    B(X,Y+.836,Z+t*11.205,12.566,1.602,.075,0x5b493d)
 }
 B(X,Y+.091,Z,.071,.016,6.757,white)
 B(X,Y+.566,Z,9.912,.957,.034,0x343735)
 B(X,Y+1.056,Z,9.911,.044,.046,white)
 if(!near)return
 c.use(-2)
 for(let t of S){
    for(let i=0;i<=9;i++){
       const z=Z+(i-4.5)*2.477
       B(X+t*6.242,Y+2.261,z,.057,4.442,.045,steel)
       if(i%3===0)B(X+t*6.248,Y+4.734,z,.515,.214,1.048,0x776f69)
    }
    for(let i=0;i<12;i++)B(X+t*6.239,Y+1.492+i*.262,Z,.016,.013,22.549,steel)
 }
 for(let i=0;i<4;i++){
    const z=Z+(i-1.5)*7.433
    for(let y of [4.461,5.107])B(X,Y+y,z,12.594,.049,.052,steel)
    for(let j=0;j<8;j++)R(X-6.239+j*1.566,Y+4.461+(j%2)*.641,z,X-6.239+(j+1)*1.566,Y+5.107-(j%2)*.641,z,.028,steel,6)
 }
}
function podium(d,i){
 const {c,G,a,near,far}=d,{B,R,band,text,pane,panel}=c
 c.use(-1)
 if(!i){
    B(67.712,1.932,59.262,4.419,2.784,.241,0x6e5d58)
    for(let j=0;j<3;j++){
       const x=72.992+6.166*j,y=grade(x,53.5)+.055
       garage(d,x,y,53.526,PI,6.156,4.858-y)
       if(near)for(let s of S){
          const z=52.53,u=x+2.375*s,h=grade(u,z)
          R(u,h,z,u,h+.898,z,.068,0xe9b347)
          R(u,h+.899,z,u+.379*s,h+.887,z,.068,0xe9b347)
          R(u+.379*s,h+.886,z,u+.379*s,h,z,.068,0xe9b347)
       }
    }
    B(79.213,6.602,53.884,18.518,3.526,.933,polished)
    B(79.179,2.057,54.746,18.513,4.234,1.522,rose)
    B(79.178,3.61,66.472,18.428,7.957,22.618,rose)
    if(!far){
       for(let j=0;j<3;j++)for(let t of S)solidLine(d,71.169+j*6.158+1.92*(1+t),52.529)
       for(let z of [50.238,52.53,54.846])B(67.692,1.644,z,4.243,.048,.076,0x61615e)
    }
    return
 }
 if(i===1){
    // Retain the garage setback, wider sidewalk and inset restaurants.
    B(96.291,4.124,57.176,15.602,8.634,8.538,polished)
    B(96.279,6.567,52.161,15.557,3.551,1.118,polished)
    B(108.148,1.962,52.795,8.125,3.842,.573,rose)
    B(108.167,5.94,51.803,8.129,4.226,.175,polished)
    B(108.143,8.104,53.412,8.177,.481,3.342,polished)
    shop(d,96.295,.094,51.686,PI,15.534,4.771,'SAN PIETRO',0,6,0x624639)
    shop(d,108.132,.023,51.761,PI,8.174,3.716,'BARBERINO’S',2,3)
    if(!far)for(let i=-1;i<=1;i++){
       pane(108.163+i*2.47,5.903,51.656,2.024,2.46,0xd1c8bb,PI,2)
    }
    return
 }
 if(i===2){
    B(129.645,4.131,61.761,21.039,8.423,16.243,rose)
    B(130.451,6.735,52.879,22.693,3.236,1.115,polished)
    B(130.005,2.223,53.403,21.694,5.702,.509,rose)
    shop(d,125.867,-.342,52.364,PI,13.316,5.458,'VELASCA',2,5)
    shop(d,137.165,-.336,52.36,PI,9.179,5.458,'RHONE',2,3)
    return
 }
 if(i===3){
    B(141.173,6.901,61.245,1.249,2.96,17.634,polished)
    B(141.153,6.926,96.484,1.287,2.927,20.132,polished)
    B(141.136,6.979,towerDoor,1.318,2.796,16.341,rose)
    B(140.352,2.246,61.248,1.307,6.047,15.785,rose)
    B(140.369,2.247,96.442,1.273,6.021,18.259,rose)
    shop(d,141.807,-.309,56.664,H,8.32,5.757,'RHONE',2,3)
    shop(d,141.813,-.234,65.392,H,9.055,5.681,'VELASCA',3,4)
    shop(d,141.818,-.064,92.168,H,11.464,5.538,'EREDI PISANÒ',2,5)
    shop(d,141.814,.136,102.204,H,8.514,5.327,'SEPHORA',3,3)
    return
 }
 if(i===4){
    B(115.136,6.903,105.831,53.215,2.926,1.561,polished)
    B(115.219,2.542,100.055,49.413,6.348,11.521,rose)
    shop(d,102.125,.559,106.595,0,26.813,4.913,'S A N T I',0,8,0x47615c)
    shop(d,121.131,.197,106.585,0,11.079,5.281,'BARBERINO’S',2,4)
    shop(d,134.236,.172,106.532,0,14.967,5.291,'SEPHORA',3,5)
    if(near){
       c.use(-2)
       for(let t of S)for(let j=0;j<6;j++)B(103.93+t*(2.133+j*.214),2.73,106.732,.103,4.391,.356,bronze)
       B(103.93,4.091,107.466,4.451,.212,2.021,0x233938)
       text('S A N T I',103.93,4.089,108.492,1.79,.167,0,sign)
    }
    return
 }
 B(88.698,6.998,98.127,1.021,2.719,16.798,polished)
 B(89.896,2.944,98.11,.932,5.519,15.191,rose)
 shop(d,88.594,1.037,98.075,-H,16.81,4.656,'S A N T I',0,6)
 B(89.128,7.313,85.53,1.189,2.121,8.329,polished)
 B(88.938,4.168,66.529,.85,8.391,29.967,rose)
 for(let j=0;j<4;j++)pane(88.497,6.395,55.08+j*6.978,5.452,2.244,0xaf9991,-H,3)
}
function solidLine(d,x,z){
 const {c}=d,y=grade(x,z)
 c.use(-2);c.B(x,y+.037,z,1.149,.019,.097,0xe3cf95)
}
function sidewalk(d,rect,offset){
 const {c,near,far}=d,{slab}=c
 c.use(-1)
 const [a,b,c1,d1]=rect,step=near?1.737:4.416
 const N=ceil((b-a)/step),L=ceil((d1-c1)/step)
 const point=(x,z)=>[x,grade(x,z)+offset,z]
 for(let i=0;i<N;i++)for(let j=0;j<L;j++){
    const x=a+(b-a)*i/N,X=a+(b-a)*(i+1)/N,z=c1+(d1-c1)*j/L,Z=c1+(d1-c1)*(j+1)/L
    slab(point(x,z),point(x,Z),point(X,Z),point(X,z),offset===.041?[0xa39386,10]:grit)
 }
}
const aprons=[
 [[53.88,144.119,29.738,32.341],.028],[[69.853,141.664,48.37,53.635],.033],
 [[141.664,144.121,52.217,106.403],.028],[court,.041],[[88.653,141.929,106.403,109.914],.038]
]
const grove=[90.703,98.236,105.538]
for(let z of grove)solid(outside,82.923,z,.317,.318)
solid(outside,80.767,95.117,1.266,26.49)
function plaza(d,i){
 const {k,c,G,near,far,T,a}=d,{B,R,band,O,slab}=c
 c.use(-1)
 const granite=[0x604b48,6]
 if(i===0){
    // Fountain edge, low basin seats and six flat spillways.
    B(80.348,3.648,95.267,.473,6.168,27.202,granite)
    B(80.934,1.165,95.255,.861,.872,26.771,polished)
    B(80.374,6.351,95.277,.698,.491,27.251,granite)
    if(!a.water&&!far){
       const m=new T.MeshBasicMaterial({side:T.DoubleSide})
       m.userData.noShadow=true
       m.customProgramCacheKey=()=>'E54.spill'
       m.onBeforeCompile=s=>{
         hook(s,a)
         s.uniforms.e54Time=k.time||{value:0}
         s.fragmentShader=pipe+'uniform float e54Time;\n'+surfaces+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec2 p=vE54.zy;
            float channel=sin(42.612*p.x+cos(8.133*p.x+.79*p.y+e54Time*1.113));
            float spray=cos(157.141*p.x+4.733*channel+1.134*p.y+e54Time*.983);
            float bead=pow(abs(sin(p.y*8.373+channel+e54Time*6.318)),7.18);
            float ripple=.128*channel+.127*spray+.166*bead;
            vec3 n=normalize(vec3(1.,.119*ripple,ripple));
            vec3 V=normalize(e54Basis*(cameraPosition-e54Origin)-vE54);
            vec3 glass=e54Mirror(V,n);
            float stream=cos(11.812*p.x+.279*sin(8.974*p.x+1.941*p.y+e54Time*1.773));
            float weight=1.-smoothstep(.007,.139,length(fwidth(p)));
            outgoingLight=glass*.337+vec3(.063,.077,.087)*(.984+.312*stream+1.994*ripple*weight)
              +vec3(.378,.398,.413)*pow(.503+.481*spray,7.)*(.263+.616*bead)*weight;
            #include <opaque_fragment>`)
       }
       a.water=m
    }
    if(!far)for(let j=0;j<6;j++){
       const z=84.256+j*4.388
       B(80.583,3.75,z,.061,4.739,3.959,a.water)
       B(80.673,3.683,z-2.147,.394,5.172,.39,granite)
       B(81.021,1.637,z,.697,.037,4.336,0x3a403e)
    }
    for(let z of grove){
       let y=grade(81.476,z)
       B(81.408,y+.213,z,.353,.61,4.219,0x5b4b42)
       B(81.611,y+.469,z,.612,.138,4.24,polished)
       if(near)for(let j=-4;j<=4;j++)B(81.616,y+.545,z+j*.438,.61,.012,.016,0x3f2b21)
    }
    return
 }
 if(i===1){
    const x=82.923,rows=[]
    for(let z of grove){
       const y=grade(x,z)+.041
       rows.push([x,y,z,8.468+.482*sin(z),2.239+.195*cos(z),.189,1,z*.574])
       B(x,y+.019,z,1.331,.084,1.332,0x52473d)
       if(near){
          c.use(-2)
          for(let n=-7;n<=7;n++)for(let t of S){
             const r=abs(n)<3?.422:.618
             B(x+n*.081,y+.068,z+t*(.641-r*.5),.031,.031,r,0x2d322d)
          }
          band(x,y+.081,z,.251,.029,0x453b34,12)
          c.use(-1)
       }
    }
    k.world?.motion?.t?.planted?.(rows,{name:'520 Madison courtyard',far:!near})
    return
 }
 for(let z of [93.535,102.481])for(let t of S){
    const x=87.23,v=z+t*1.041,y=grade(x,v)+.051
    band(x,y+.382,v,.058,.726,steel)
    band(x,y+.022,v,.297,.049,0x5b5d54)
    band(x,y+.764,v,.421,.047,0xe4ddd0,16)
    if(far)return
    for(let s of S)G(x,y,v+s*.652,s>0?0:PI,()=>{
       B(0,.444,0,.439,.047,.418,0xe3dbcf)
       for(let j of S){
          for(let u of S)R(.18*j,.036,.194*u,.149*j,.431,.147*u,.019,0xd5d3c7,6)
          R(.174*j,.438,.193,.201*j,.848,.268,.017,white,6)
       }
       for(let i=0;i<5;i++)R(-.211,.631+i*.048,.261,.211,.631+i*.048,.261,.016,white,6)
    })
 }
}
function avenueClock(d){
 const {c,G,near,far}=d,{B,O,R,band,arc,text}=c
 const x=144.988,z=66.692,y=grade(x,z)
 c.use(-1)
 const patina=[0x714f3c,1],face=0xe5d4ab
 band(x,y+.517,z,.267,1.141,patina,12)
 band(x,y+2.036,z,.173,2.146,patina,14)
 for(let v of [.14,1.038,1.136,1.211,2.821,2.946,3.046])band(x,y+v,z,v>1.14?.208:.29,.067,bronze,14)
 R(x,y+3.573,z-.228,x,y+3.573,z+.228,.604,patina,near?36:14)
 if(far)return
 c.use(-2)
 for(let t of S)G(x,y+3.573,z+t*.234,t>0?0:PI,()=>{
    R(0,0,-.003,0,0,.026,.507,face,36)
    arc(0,0,.023,.51,.545,.041,gilt,36,0,tau)
    if(!near)return
    for(let i=0;i<60;i++){
       const a=i*PI/30,m=i%5===0
       const r=m?.427:.458
       B(r*sin(a),r*cos(a),.062,m?.023:.008,m?.088:.028,.016,ink,0,0,-a)
    }
    R(0,0,.093,.277,.165,.093,.016,ink)
    R(0,0,.102,-.193,.127,.102,.022,ink)
    O(0,0,.116,.041,.041,.019,gilt)
    text('ROLEX',0,.238,.081,.266,.082,0,ink)
    for(let i=-2;i<3;i++)R(i*.009,.303,.07,i*.021,.337-.005*abs(i),.07,.006,gilt,6)
 })
}
function bistroFront(d){
 const {c,G,a,near,far}=d,{B,band,slab,pane,R,O,fan,arc,text,image}=c
 const center=115.707,offset=center-door,bay=.856
 const g=0xd4a654,r=0x8a2427,rust=0x772023,stone=0xb9aea1
 G(center,P,48.992,PI,()=>{
   c.use(-1)
   const breaks=[-3.086,-1.406,-.355,1.399,2.118,3.094]
   for(let t of S){
      const x=t*3.233
      B(x,4.087,-.164,.422,8.528,.501,portland)
      B(x,.516,.079,.627,1.228,.491,stone)
      B(x,1.18,.077,.648,.132,.571,portland)
      B(x,6.823,.089,.681,.219,.637,portland)
      B(x,7.088,.041,.787,.328,.573,stone)
      band(x,3.993,.113,.224,5.566,stone,12)
      for(let y of [1.313,6.575,6.747])band(x,y,.096,.286,.112,sand,12)
      B(x*1.048,3.557,-1.523,.126,7.791,2.827,r)
      if(near){
         c.use(-2)
         for(let j=0;j<9;j++)band(x,1.482+j*.597,.087,.244,.027,0x8b7767,14)
         B(x,2.187,.368,.54,.698,.108,rust)
         B(x,2.183,.429,.465,.599,.027,0xf1d9bc)
         for(let j=0;j<6;j++)B(x,2.357-j*.059,.448,.344-.041*(j%3),.012,.014,0x543126)
         text('MENU DU JOUR',x,2.418,.451,.398,.081,0,ink)
         O(x,3.626,.416,.157,.164,.154,luminous)
         R(x,3.783,.49,x,4.057,.146,.023,bronze)
         for(let y of [4.73,7.294])R(x, y,.216, x, y,1.389,.033,black)
         B(x,5.971,.904,.086,2.543,.881,0xb48b4e)
         for(let s of S)text('PAPILLON',x+s*.049,5.992,.904,1.923,.392,s*H,ink)
         c.use(-1)
      }
   }
   B(0,7.811,-.544,6.879,1.161,1.508,portland)
   B(0,8.349,-.431,6.981,.174,1.664,stone)
   B(0,3.857,-.037,6.148,.744,.239,rust)
   for(let x of breaks)B(x,3.573,-.034,.147,7.191,.253,r)
   for(let j=0;j<5;j++){
      const u=breaks[j]+.063,v=breaks[j+1]-.062,w=v-u,x=avg(u,v)
      for(let level=0;level<2;level++){
         const y=level?5.723:1.792,h=level?2.937:3.259
         if(j===2&&!level)continue
         if(near)image(x,y,-.013,w,h,0,0,1,1,opaque,0,0,a.shop)
         else pane(x,y,-.014,w,h,0x92715b,0,w>1.1?2:1)
         B(x,y-h*.5,-.031,w+.048,.163,.216,r)
         if(far)continue
         const n=w>1.109?2:1
         if(n>1)B(x,y,.037,.093,h,.178,rust)
         for(let t of S)B(x+t*(w*.5-.044),y,.104,.036,h,.029,g)
         if(near){
            for(let i=0;i<n;i++)B(x+(i-(n-1)*.5)*w/n,y,.034,.023,h,.043,g)
            for(let i=1;i<7;i++)B(x,y+h*(i/7-.5),.038,w-.023,.026,.066,g)
            for(let t of S)B(x,y+t*(h*.5-.095),.107,w-.024,.032,.037,g)
         }
      }
      if(j!==2&&!far)for(let y of [3.661,3.977]){
         B(x,y,.103,w-.042,.116,.042,g)
         B(x,y,.131,w-.161,.049,.026,r)
      }
   }
   B(offset,3.252,-.032,1.713,.526,.241,r)
   for(let t of S)B(offset+t*.799,1.449,-.031,.082,3.081,.217,r)
   if(far)return
   c.use(-2)
   B(offset,3.223,.102,1.508,.164,.041,g)
   B(offset,3.235,.13,1.435,.117,.04,0x4f2925)
   B(offset,3.005,.105,1.639,.076,.064,g)
   if(near){
      text('PAPILLON',0,7.721,.224,2.593,.631,0,0x982832)
      for(let i=-2;i<=2;i++){
         band(i*.924,7.18,.223,.052,.099,steel)
         band(i*.924,7.119,.221,.062,.061,luminous)
      }
      B(offset,3.749,.115,1.648,.383,.079,g)
      text('PAPILLON',offset,3.791,.161,1.234,.201,0,0x801a16)
      text('BISTRO & BAR',offset,3.658,.161,.613,.071,0,0x69391c)
      text('22',offset,2.938,.162,.209,.141,0,sign)
      for(let t of S)G(offset+t*.804,.018,.018,t*1.442,()=>{
         let x=-t*.361
         B(x,.566,0,.714,1.051,.072,r)
         B(x,2.844,0,.713,.141,.06,r)
         for(let v of S){
            B(x+v*.317,1.471,0,.083,2.816,.079,r)
            B(x+v*.243,.589,.046,.024,.744,.023,g)
            B(x,.576+v*.367,.046,.501,.026,.022,g)
         }
         B(x,1.937,.009,.021,1.711,.043,g)
         for(let j=0;j<3;j++)B(x,1.399+.439*j,.012,.555,.027,.042,g)
         B(x,1.937,0,.617,1.743,.029,a.clear)
         R(x-t*.214,.841,.118,x-t*.214,1.368,.118,.025,bronze)
      })
   }
 })
 if(!near)return
 c.use(-2)
 for(let x of [113.51,117.551,118.618]){
    const z=47.776,y=grade(x,z)+.019
    B(x,y+.745,z,.576,.067,.527,0xe9d7bc)
    band(x,y+.375,z,.042,.736,black)
    for(let t of S){
       B(x,y+.033,z+t*.183,.47,.038,.048,black)
       G(x,y,z+t*.481,t>0?0:PI,()=>{
          B(0,.44,0,.386,.068,.404,0xaa8654)
          for(let s of S){
             for(let u of S)R(s*.148,.438,u*.144,s*.186,.024,u*.186,.02,0xd1ae81,6)
             R(s*.158,.417,.158,s*.173,.814,.231,.019,0xdaba86,6)
          }
          for(let u=0;u<3;u++)R(-.183,.676+u*.061,.224,.183,.676+u*.061,.224,.022,0xb39a79,6)
       })
    }
    band(x,y+.856,z,.043,.171,0xe5d3b3)
    O(x,y+.977,z,.082,.087,.071,0xc35138)
 }
}
function floorboards(d,f){
 const {c}=d,{B,panel}=c
 c.use(f,false)
 if(!f){
    panel(front,P-.063,.126,parquet)
    panel([door-.996,door+.996,48.431,48.962],P-.072,.144,marble)
    panel([115.463,119.173,60.378,65.837],P+3.826,.119,ceiling)
    B(112.312,P+1.928,57.373,.128,3.906,16.784,0xd4a872)
    B(119.086,P+3.927,57.377,.161,7.887,16.763,0xdeb681)
    B(115.703,P+1.935,65.729,6.879,3.907,.143,0xe2ba82)
    B(117.318,P+5.854,60.459,3.718,4.088,.193,0xd3a76e)
    B(115.704,P+7.939,50.354,6.961,.127,2.74,ceiling)
    B(117.294,P+7.943,56.084,3.708,.138,8.714,ceiling)
    panel([112.371,119.041,49.175,51.223],P+.008,.014,[0x674139,13])
    B(115.148,P+2.989,60.421,2.09,1.692,.18,0xd8a268)
 }else{
    const top=F[1],slab=(r)=>panel(r,top-.091,.182,parquet)
    slab([104.113,112.428,51.733,66.487])
    slab([112.428,115.463,51.733,52.025])
    slab([113.712,115.463,52.025,58.985])
    slab([112.428,115.463,58.985,66.487])
    panel(upper,top+3.965,.146,ceiling)
    B(104.193,top+1.946,59.121,.16,3.902,14.753,0xdcb487)
    B(108.183,top+1.945,51.956,8.149,3.9,.193,0xdbb489)
    B(109.79,top+1.945,66.398,11.349,3.9,.179,0xe0af6f)
    B(115.382,top+1.953,63.422,.167,3.901,6.036,0xd0a46f)
    B(108.956,top+2.993,59.978,1.628,1.832,.128,0xd8a268)
    B(107.786,top+2.989,61.977,.117,1.786,1.655,0xd8a268)
 }
 for(let [x,u,z,v]of walls[f])panel([x,u,z,v],F[f]+heights[f]*.5,heights[f],0xd4aa72)
}
function stair(d){
 const {c}=d,{B,R,O,band}=c
 c.use(0,false)
 const [a,b,z,Z]=stairs,x=avg(a,b)
 for(let i=0;i<24;i++){
    const y=P+(i+1)*rise,v=z+tread*(i+.5)
    B(x,y-.093,v,b-a,.186,tread,walnut)
    B(x,y-.018,v-.146,b-a+.017,.039,.034,gilt)
    B(x,y+.008,v,.755,.017,.273,brocade)
    B(x,y-.08,v-.144,.747,.147,.016,red)
    for(let t of S)B(x+t*.363,y+.018,v,.023,.009,.277,gilt)
    if(i%2===0){
       band(b-.034,y+.504,v,.023,1.007,black)
       O(b-.034,y+.384,v,.049,.077,.046,bronze)
    }
 }
 for(let t of S){
    const u=t<0?a+.04:b-.034
    R(u,P+.975,z,u,F[1]+.93,Z,.052,walnut,10)
    R(u,P-.031,z,u,F[1]-.056,Z,.062,ebony)
    for(let j=0;j<2;j++){
       const v=j?Z:z,y=F[j]
       B(u,y+.513,v,.082,1.026,.083,walnut)
       O(u,y+1.073,v,.079,.077,.076,gilt)
    }
 }
 c.use(1,false)
 for(let t of S){
    const X=t<0?a-.038:b+.036
    B(X,F[1]+.979,55.507,.089,.084,6.979,walnut)
    B(X,F[1]+.083,55.505,.118,.173,6.993,ebony)
    for(let j=0;j<=24;j++){
       const v=z+(Z-z)*j/24
       B(X,F[1]+.514,v,.032,.897,.047,black)
       if(j%4===0)O(X,F[1]+.793,v,.061,.061,.066,gilt)
    }
 }
}
function paneling(d,f,x,z,ry,w,h,t=0){
 const {G,c}=d,{B,R,text,image,print}=c
 c.use(f)
 G(x,F[f],z,ry,()=>{
    B(0,.481,.043,w,.942,.096,t===2?brocade:walnut)
    const n=max(1,round(w/1.171)),D=w/n
    for(let j=0;j<n;j++){
       const q=(j+.5)*D-w*.5
       B(q,.533,.102,D-.186,.566,.033,t===1?leather:t===2?red:ebony)
       for(let s of S)B(q+s*(D*.5-.068),.532,.116,.036,.667,.068,timber)
    }
    for(let y of [.127,.188,.895,.974,h-.283,h-.077])B(0,y,.091,w,.074,.151,walnut)
    B(0,h-.162,.146,w,.073,.224,ebony)
    B(0,1.039,.108,w,.028,.086,gilt)
    B(0,h-.331,.121,w,.033,.116,gilt)
 })
}
function interiorWood(d,f){
 const {c,G}=d,{B,R,O,text}=c
 if(!f){
    paneling(d,0,112.379,50.533,H,2.869,3.804,2)
    paneling(d,0,118.999,50.682,-H,3.268,3.803,2)
    paneling(d,0,112.381,63.108,H,5.072,3.784)
    paneling(d,0,118.992,63.013,-H,4.944,3.794)
    paneling(d,0,115.724,65.651,PI,6.566,3.821,2)
    for(let t of S){
       const x=115.19+t*1.064
       B(x,P+1.236,60.357,.116,2.466,.337,ebony)
       B(x,P+2.291,60.33,.264,.151,.374,walnut)
    }
    B(115.194,P+2.42,60.332,2.378,.196,.337,walnut)
    B(115.192,P+2.791,60.263,1.748,.353,.102,ebony)
    text('PROHIBITION',115.191,P+2.792,60.201,1.402,.203,PI,sign)
    B(118.959,P+4.316,56.393,.115,.369,7.793,walnut)
    for(let n=0;n<6;n++){
       let z=50.831+n*1.749
       B(118.968,P+5.971,z,.124,3.401,.11,ebony)
       B(118.929,P+6.488,z,.116,.18,.188,gilt)
    }
 }else{
    paneling(d,1,104.282,59.131,H,14.092,3.881)
    paneling(d,1,108.195,52.06,0,7.938,3.885,2)
    paneling(d,1,115.291,63.48,-H,5.895,3.871)
    paneling(d,1,105.922,60.053,0,3.266,3.887,2)
    paneling(d,1,106.079,59.891,PI,3.629,3.874,2)
    paneling(d,1,107.679,64.557,-H,3.25,3.911,2)
    for(let x of [104.381,107.616,110.869,113.957]){
       B(x,F[1]+3.776,59.08,.193,.222,14.343,ebony)
       B(x,F[1]+3.673,59.08,.132,.064,14.316,gilt)
    }
    for(let z of [52.392,55.833,59.896,63.662,66.071])B(109.774,F[1]+3.748,z,11.089,.217,.137,walnut)
    for(let [x,z,rot,name]of [[107.892,61.974,H,'BURGUNDY'],[108.891,60.062,0,'PARLOR']])G(x,F[1],z,rot,()=>{
       B(0,2.326,.032,1.967,.219,.283,walnut)
       B(0,2.719,.069,1.351,.385,.09,ebony)
       text(name,0,2.701,.121,1.116,.221,0,sign)
       for(let t of S)B(t*.761,1.123,0,.105,2.248,.283,ebony)
    })
 }
 // Double-height bistro room and gallery over the principal bar.
 const strip=(x,z,ry,w,n)=>{
    G(x,F[1],z,ry,()=>{
       B(0,.571,0,w,.874,.102,brocade)
       for(let y of [-.11,.076,1.027])B(0,y,0,w+.049,.164,.207,walnut)
       B(0,1.154,-.078,w+.071,.108,.363,ebony)
       B(0,1.04,.118,w+.049,.026,.058,gilt)
       for(let i=0;i<=n;i++){
          const u=-w*.5+i*w/n
          B(u,1.863,0,.133,4.102,.176,timber)
          for(let v of [.117,1.111,3.577])B(u,v,.016,.218,.088,.236,bronze)
       }
    })
 }
 if(f){
    strip(115.351,56.06,H,8.632,4)
    strip(113.733,51.856,PI,3.271,2)
    // The underside is paneled independently of the upper lounge.
    B(114.55,F[1]-.236,56.163,1.684,.083,8.339,timber)
    for(let x of [113.794,115.308])B(x,F[1]-.309,56.151,.19,.178,8.353,ebony)
    for(let j=0;j<5;j++){
       const z=52.819+j*1.627
       B(114.549,F[1]-.293,z,1.239,.062,1.256,walnut)
       for(let t of S){
          B(114.548+t*.546,F[1]-.329,z,.043,.048,1.057,gilt)
          B(114.548,F[1]-.327,z+t*.52,1.104,.049,.047,gilt)
       }
       c.band(114.549,F[1]-.344,z,.103,.063,bronze)
       c.band(114.549,F[1]-.389,z,.08,.029,luminous)
    }
 }
}
function furniture(d,it,f){
 const {c,G}=d,{B,R,O,band,jewel,text}=c
 const {kind,x,z,y,w,d:l,rot,n}=it
 c.use(f)
 G(x,y,z,rot,()=>{
   if(kind==='chair'||kind==='stool'){
      const high=kind==='stool',v=high?.749:.463,D=high?.139:.168
      for(let t of S){
         for(let s of S){
            R(t*D,.012,s*D,t*D*.83,v-.057,s*D*.821,.026,ebony,6)
            if(high)R(t*D,.017,s*D,t*D,.089,s*D,.027,bronze,6)
         }
         B(0,v*.411,t*D*.91,2*D,.026,.029,high?bronze:timber)
         B(t*D*.91,v*.424,0,.027,.037,2*D,high?bronze:walnut)
      }
      if(high){
         band(0,v-.104,0,.205,.056,walnut,12)
         band(0,v-.06,0,.218,.049,gilt,12)
         band(0,v-.032,0,.211,.064,pine,12)
      }else{
         B(0,v-.109,0,.411,.083,.382,ebony)
         B(0,v-.043,0,.427,.083,.401,leather)
         for(let t of S)R(t*.167,v-.087,-.168,t*.187,v+.386,-.243,.023,walnut)
         B(0,v+.274,-.228,.398,.169,.039,walnut,0,-.209)
         B(0,v+.283,-.201,.327,.124,.032,leather,0,-.211)
         B(0,v+.378,-.251,.433,.039,.059,ebony)
      }
      return
   }
   if(kind==='table'||kind==='round'){
      const v=n?1.045:.746,round=kind==='round'
      band(0,.026,0,.218,.051,ebony,10)
      band(0,v*.493,0,.052,v-.093,ebony,8)
      for(let u of [.101,v-.097])band(0,u,0,.084,.053,bronze)
      if(round){
         band(0,v-.056,0,w*.5,.078,walnut,16)
         band(0,v-.021,0,w*.507,.019,bronze,16)
         band(0,v-.009,0,w*.482,.019,n?oak:marble,16)
      }else{
         B(0,v-.059,0,w,.081,l,walnut)
         B(0,v-.023,0,w+.011,.018,l+.008,bronze)
         B(0,v-.009,0,w-.018,.017,l-.016,marble)
      }
      for(let t of S){
         const u=.198*t
         if(!n){
            band(0,v+.011,u,.101,.021,ivory,10)
            band(0,v+.023,u,.073,.007,white,10)
            B(.156*t,v+.017,u,.078,.031,.173,cotton)
            B(-.159*t,v+.017,u,.012,.013,.163,silver)
         }
         band(-t*.222,v+.068,-t*.078,.027,.126,0xe2d8bd)
         band(-t*.219,v+.141,-t*.079,.052,.035,flame)
      }
      B(0,v+.051,0,.111,.105,.049,ebony)
      B(0,v+.087,.029,.089,.108,.012,white)
      return
   }
   if(kind==='sofa'){
      B(0,.177,0,w,.362,l,ebony)
      B(0,.394,.064,w-.031,.146,l-.179,red)
      B(0,.749,-.279,w,.683,.169,brocade,0,-.119)
      B(0,1.111,-.337,w+.043,.06,.177,walnut)
      const N=round(w/.312)
      for(let i=0;i<N;i++)for(let j=0;j<3;j++){
         const x=(i-(N-1)*.5)*w/N+(j%2)*.113
         O(x,.588+j*.171,-.164-j*.023,.017,.016,.021,bronze)
      }
      return
   }
   if(kind==='host'||kind==='desk'){
      const club=kind==='host'
      B(0,.513,0,w,.998,l,club?walnut:travertine)
      B(0,1.046,0,w+.076,.071,l+.053,club?ebony:marble)
      B(0,.579,l*.5+.01,w-.179,.601,.04,club?ebony:onyx)
      text(club?'PAPILLON':'RECEPTION',0,.596,l*.5+.039,club?.741:1.473,.173,0,sign)
      for(let y of [.107,.942])B(0,y,l*.5+.041,w,.032,.038,club?bronze:silver)
      for(let x of club?[0]:[-1.73,.063,1.877]){
         B(x,1.17,0,.054,.241,.051,steel)
         B(x,1.334,-.013,.376,.263,.047,ink,0,-.09)
         B(x,1.336,-.047,.322,.221,.017,0x58798a,0,-.09)
         B(x,1.092,-.19,.392,.016,.115,0x2e2e33)
      }
      return
   }
   if(kind==='bar'){
      B(0,.497,0,w,.994,l,ebony)
      B(0,1.033,.029,w+.059,.103,l+.173,walnut)
      B(0,1.092,.046,w+.065,.025,l+.193,bronze)
      B(0,1.117,.05,w+.032,.03,l+.169,onyx)
      const N=round(w/.789)
      for(let i=0;i<N;i++){
         const u=(i-(N-1)*.5)*w/N
         B(u,.558,l*.5+.036,w/N-.118,.651,.078,brocade)
         B(u,.886,l*.5+.107,w/N-.126,.028,.046,gilt)
         B(u,.208,l*.5+.107,w/N-.116,.027,.045,bronze)
         B(u,.171,l*.5+.096,.028,.032,.246,bronze)
         if(i%2){
            B(u,1.154,.183,.126,.04,.112,white)
            band(u+.08,1.236,-.051,.036,.205,0x9f5536)
         }
      }
      R(-w*.5,.17,l*.5+.204,w*.5,.17,l*.5+.204,.029,gilt)
      return
   }
   if(kind==='gate'){
      B(0,.47,0,w,.941,l,onyx)
      B(0,.984,0,w+.057,.081,l+.018,steel)
      B(.473,1.043,0,.219,.015,.178,green)
      B(.472,1.053,0,.072,.012,.071,[0x29ccba,2])
      return
   }
   if(kind==='urn'){
      band(0,.378,0,.316,.718,onyx,12)
      band(0,.733,0,.347,.052,bronze,12)
      band(0,.764,0,.306,.029,ink,10)
      for(let j=0;j<19;j++){
         const a=j*2.399,v=.787+.417*sin(j*2.911)+.41
         const x=.304*cos(a),z=.304*sin(a)
         R(.017,.64,.023,x,v,z,.018,0x4d5a31,6)
         jewel(x,v,z,.104,.227,.107,j%2?0x5a6b39:0x39553c)
      }
      return
   }
   if(kind==='pendant'){
      const grand=n===2,r=grand?.608:n?.357:.433
      const h=grand?.761:.457,N=grand?16:9
      const crown=f?F[1]+3.799:F[1]+(z>60?-.321:3.804)
      band(0,(crown-y)*.5,0,.018,crown-y,gilt)
      band(0,.249,0,.063,.976,bronze)
      band(0,.028,0,r,.043,gilt,24)
      band(0,-h*.328,0,r*.738,.042,bronze,20)
      band(0,h*.906,0,r*.327,.057,gilt,16)
      for(let i=0;i<N;i++){
         const a=i*tau/N,u=r*cos(a),v=r*sin(a)
         R(u*.266,h*.913,v*.266,u,0,v,.012,bronze,6)
         R(u,0,v,u*.716,-h*.341,v*.716,.016,silver,6)
         jewel(u*.823,.01,v*.823,.046,h*.37,.044,luminous)
         jewel(u*.715,-h*.419,v*.715,.039,h*.211,.04,flame)
         jewel(u*.447,h*.634,v*.447,.026,h*.212,.026,ivory)
      }
      O(0,-h*.133,0,r*.498,h*.413,r*.498,luminous)
      O(0,-h*.566,0,.061,.081,.063,gilt)
   }
 })
}
const bars=[
 [0,118.946,56.114,-H,7.281],
 [0,115.565,65.39,PI,4.638],
 [1,111.494,66.239,PI,6.546],
 [1,106.016,66.256,PI,3.255]
]
function bottles(d,index,row){
 const {c,G}=d,{B,R,band,jewel,O,print,text}=c
 const [f,x,z,ry,w]=bars[index],r=d.k.rng(192426+index*1321+row*1221)
 c.use(f,2)
 G(x,F[f],z,ry,()=>{
    const N=max(2,round(w/1.574)),D=w/N
    if(!row){
       B(0,1.727,.015,w,3.386,.067,ebony)
       B(0,2.003,.057,w-.118,2.195,.039,ice)
       B(0,1.024,.057,w-.113,.144,.398,walnut)
       for(let i=0;i<=N;i++){
          const u=(i-N*.5)*D
          B(u,1.681,.142,.107,3.287,.221,walnut)
          B(u,2.051,.265,.039,2.171,.071,gilt)
          for(let v of [1.036,1.211,2.896,3.133])B(u,v,.191,.179,.081,.23,bronze)
       }
       B(0,3.226,.156,w+.197,.214,.337,walnut)
       B(0,3.391,.168,w+.246,.07,.361,gilt)
       B(0,3.444,.15,w+.293,.061,.462,ebony)
       for(let i=0;i<N;i++){
          let u=(i-(N-1)*.5)*D
          B(u,3.086,.193,D-.126,.045,.209,luminous)
          B(u,2.513,.105,D-.193,.291,.064,0x66452e)
          B(u,2.725,.137,D-.191,.043,.075,gilt)
          B(u,2.265,.106,D-.197,.052,.083,bronze)
       }
       if(f===0&&!index){
          B(0,3.818,.182,2.471,.657,.132,ebony)
          B(0,4.112,.192,2.519,.051,.173,gilt)
          text('PAPILLON',0,3.916,.258,1.94,.294,0,sign)
          text('BISTRO & BAR',0,3.638,.257,.933,.132,0,white)
       }
    }
    const v=1.227+row*.442
    B(0,v,.198,w-.094,.044,.247,walnut)
    B(0,v+.017,.314,w-.099,.022,.027,bronze)
    for(let i=0;i<N;i++){
       let n=7
       B((i-(N-1)*.5)*D,v-.033,.205,D-.128,.022,.113,[0xf1a848,2])
       for(let j=0;j<n;j++){
          if(r()<.083)continue
          const u=(i-(N-1)*.5)*D+(j-(n-1)*.5)*(D-.274)/n
          const tone=[green,0x674229,0x8c4625,0x473524,0x445533,0x754c20,0x88603e,0x343a34][floor(r()*8)]
          const label=[white,0xbb9868,0xad5734,0xe2ca9b,0xc0cab6][floor(r()*5)]
          const h=.141+r()*.061,e=.037+r()*.012
          B(u,v+.026+h*.5,.205,e*1.983,h,e*1.923,tone)
          B(u,v+.063+h,.202,e*.899,.089,e*.866,tone)
          B(u,v+.113+h,.201,e,.024,e*1.114,bronze)
          B(u,v+.095,.209+e,e*1.893,.073,.011,label)
          if(j%2===1)B(u,v+.101,.219+e,e,.014,.008,ink)
       }
    }
 })
}
function painting(c,x,y,z,ry,w,h,i){
 const {G,B,print,O}=c
 G(x,y,z,ry,()=>{
    B(0,0,.043,w+.172,h+.171,.09,ebony)
    B(0,0,.112,w+.11,h+.11,.083,gilt)
    B(0,0,.159,w+.044,h+.05,.037,timber)
    print(0,0,.187,w,h,i)
    for(let t of S){
       B(0,t*(h+.121)*.5,.146,w+.192,.033,.081,bronze)
       B(t*(w+.117)*.5,0,.144,.035,h+.117,.083,gilt)
    }
 })
}
function sconces(c,x,y,z,ry=0){
 const {B,G,band,O,R}=c
 G(x,y,z,ry,()=>{
    B(0,0,0,.148,.359,.063,ebony)
    R(0,0,.027,0,.013,.216,.021,bronze)
    band(0,.089,.209,.051,.171,gilt)
    O(0,.263,.211,.131,.161,.134,luminous)
    band(0,.373,.212,.093,.042,gilt)
 })
}
function salon(d,f){
 const {c}=d,{B,print,O}=c
 c.use(f)
 if(!f){
    painting(c,118.997,P+2.376,50.598,-H,1.642,1.014,10)
    painting(c,112.381,P+2.226,49.992,H,.931,1.316,2)
    for(let i=0;i<5;i++){
       painting(c,118.997,P+5.557,51.681+i*1.748,-H,1.223,1.512,(i+1)%7)
       sconces(c,118.828,4.771,50.814+i*1.748,-H)
    }
    for(let t of S){
       let x=t<0?112.378:118.993
       for(let i=0;i<3;i++)painting(c,x,P+2.177,61.469+i*1.484,-t*H,1.016,1.181,(i+3+t)%7)
       for(let z of [62.22,63.778])sconces(c,x,P+1.664,z,-t*H)
    }
    painting(c,117.394,P+5.792,60.359,PI,2.218,1.277,12)
    painting(c,117.691,P+1.983,60.332,PI,1.87,1.121,9)
    sconces(c,116.55,P+1.927,60.316,PI)
    sconces(c,118.784,P+1.927,60.316,PI)
    for(let x of [114.008,115.928,117.846]){
       B(x,P+3.814,60.339,1.936,.152,.156,walnut)
       B(x,P+3.697,60.304,1.94,.062,.144,gilt)
    }
    // Keep portraits below the guard at the open upper landing.
    for(let i=0;i<3;i++){
       const v=52.483+i*1.347
       painting(c,112.386,stairHeight(v)+1.673,v,H,.661,.877,(i+3)%7)
    }
 }else{
    for(let i=0;i<5;i++){
       painting(c,104.291,F[1]+2.247,53.431+i*2.702,H,1.959,1.212,8+i)
       if(i<4)sconces(c,104.376,F[1]+1.979,54.785+i*2.703,H)
    }
    for(let i=0;i<3;i++){
       painting(c,105.533+i*2.547,F[1]+2.291,52.061,0,1.299,1.594,i)
       if(i<2)sconces(c,106.746+i*2.546,F[1]+1.917,52.101)
    }
    painting(c,105.897,F[1]+2.107,60.061,0,2.636,1.557,13)
    painting(c,106.091,F[1]+2.194,59.895,PI,2.527,1.474,11)
    painting(c,115.284,F[1]+2.051,62.742,-H,2.611,1.578,9)
 }
}
function portico(d){
 const {c,a,near,far,G}=d,{B,pane,text,image}=c
 c.use(-1)
 G(141.792,M,towerDoor,H,()=>{
    for(let s of S)B(s*7.892,2.787,-2.204,.64,5.798,4.67,polished)
    B(0,2.757,-.316,.831,5.72,.942,polished)
    B(0,6.904,-.578,16.475,2.774,1.544,polished)
    B(0,5.754,-2.527,15.642,.369,4.315,0x403434)
    if(!near){
       pane(0,2.639,-4.181,15.484,5.589,0xc8b9a3,0,9)
       B(0,1.42,-4.561,15.789,3.434,.413,0x554337)
       return
    }
    c.use(-1)
    text('520 Madison Avenue',0,6.672,.204,6.854,.661,0,0xe6b978)
    for(let t of S){
       let X=3.891*t
       for(let s of S){
          const x=X+s*2.469
          B(x,1.887,-4.227,2.551,3.774,.046,a.clear)
          B(x,3.617,-4.224,2.578,.131,.143,blackout)
          for(let i of S)B(x+i*1.187,2.741,-4.214,.071,5.528,.158,0x22201f)
          B(X+s*1.271,1.693,-4.244,.132,3.367,.216,steel)
          B(X+s*1.207,.037,-4.324,.243,.079,.379,steel)
          // Two opened leaves stand flush with their matching jambs.
          B(X+s*1.22,1.601,-3.596,.059,3.132,1.201,a.clear)
          B(X+s*1.223,1.6,-3.004,.069,3.121,.09,blackout)
          B(X+s*1.116,1.223,-3.087,.038,.727,.049,bronze)
       }
       B(X,3.219,-4.219,2.512,.115,.236,0x24211e)
       B(X,4.188,-4.264,7.583,2.529,.059,a.clear)
       B(X,4.302,-4.212,.071,2.298,.146,0x292524)
    }
    B(0,.099,-4.206,2.346,.194,.204,steel)
    for(let i=-2;i<=2;i++){
       B(i*2.813,5.56,-2.164,.788,.061,.103,luminous)
       B(i*2.813,5.56,-3.133,.788,.061,.103,luminous)
    }
 })
 if(!near){
    pane(88.563,3.505,gate,7.184,5.188,0xc5b7aa,-H,4)
    return
 }
 c.use(-1)
 G(88.656,level,gate,-H,()=>{
    for(let t of S){
       B(t*2.674,2.543,-.062,2.076,5.079,.082,a.clear)
       for(let i of S)B(t*2.639+i*.989,2.512,0,.117,5.08,.12,0x302a28)
       B(t*1.619,1.581,-.657,.087,3.158,1.479,a.clear)
       B(t*1.619,1.581,-1.362,.119,3.145,.068,steel)
    }
    B(0,4.154,0,3.191,1.934,.071,a.clear)
    B(0,3.192,0,7.423,.121,.162,steel)
    text('520 Madison Avenue',0,6.124,.194,4.154,.431,0,0xe1b47d)
 })
}
function lobbyHall(d){
 const {c,a,G}=d,{B,panel,R,band,O,image,text}=c
 c.use(2,false)
 const end=F[2]+5.651
 panel([lobby[0],142.907,lobby[2],lobby[3]],M-.113,.226,taupe)
 panel(lobby,end+.087,.174,white)
 // Cross-passage down to the Madison entrance.
 panel([88.639,114.072,81.69,89.408],level-.104,.208,taupe)
 panel([116.292,121.574,81.69,89.408],M-.113,.226,taupe)
 panel([121.574,121.971,86.4,89.406],M-.116,.232,taupe)
 panel([88.634,121.574,81.69,89.408],end+.39,.153,white)
 panel([121.574,121.951,86.4,89.411],end+.39,.153,white)
 B(121.781,5.799,84.079,.231,.549,4.566,0x735c40)
 for(let j=0;j<6;j++){
    const X=116.292-(j+.5)*.37
    B(X,M+.158*(j+1)-.087,gate,.37,.174,7.719,marble)
    B(X+.182,M+.158*(j+1)-.013,gate,.029,.027,7.372,bronze)
 }
 for(let z of [82.751,88.329]){
    R(113.857,level+.934,z,116.617,M+.913,z,.037,steel)
    for(let x of [113.857,116.617]){
       const y=bridge(x)
       R(x,y,z,x,y+.927,z,.032,black)
       band(x,y+.027,z,.107,.054,steel)
    }
 }
 B(105.144,3.007,81.809,32.892,5.937,.233,travertine)
 B(105.213,3.017,89.291,33.281,5.941,.244,travertine)
 B(121.706,2.838,87.756,.247,5.828,3.082,travertine)
 B(131.664,2.765,70.164,20.084,5.758,.229,travertine)
 B(131.652,2.767,86.284,19.737,5.754,.234,travertine)
 B(121.684,2.757,75.979,.224,5.819,11.901,travertine)
 for(let [x,u,z,v]of walls[2])panel([x,u,z,v],M+2.828,5.656,travertine)
 for(let r of [[88.651,121.479,81.922,81.976],[88.682,121.527,89.142,89.191]]){
    const [x,X,z,Z]=r
    B(avg(x,X),5.855,avg(z,Z),X-x,.127,Z-z,0x44382a)
    B(101.324,level+.045,avg(z,Z),25.349,.093,Z-z,bronze)
 }
 for(let t of S){
    const z=78.224+t*7.899
    B(129.731,M+.058,z,15.471,.107,.089,0x846343)
    B(129.841,end-.041,z,15.846,.089,.182,0x372d22)
    for(let i=-1;i<=1;i++){
       let u=77.035+i*2.133
       if(t>0)continue
       B(121.827,1.366,u,.074,2.861,1.886,0x534d40)
       for(let s of S)B(121.878,1.357,u+s*.411,.048,2.782,.801,bronze)
       B(121.922,2.941,u,.057,.114,.518,luminous)
       text('LIFT',121.941,3.251,u,.384,.146,H,0x635447)
    }
 }
 c.use(2,true)
 for(let j=0;j<10;j++)for(let i=0;i<5;i++){
    const x=122.675+j*1.54,z=71.929+i*3.09
    B(x,end-.029,z,.614,.053,.154,0x7b766c)
    for(let t of S)B(x+t*.134,end-.061,z,.223,.028,.106,luminous)
 }
 for(let j=0;j<13;j++)for(let i=0;i<3;i++){
    const x=89.874+j*2.553,z=83.222+i*2.34
    B(x,end+.283,z,.613,.059,.153,0x817969)
    for(let t of S)B(x+t*.136,end+.245,z,.211,.031,.083,luminous)
 }
 text('520 Madison Avenue',130.404,3.619,70.304,4.672,.489,0,0x493c26)
 text('EAST 53RD',123.043,2.569,86.151,1.561,.231,PI,0x514635)
 // Original atrium studies. The gallery does not reproduce the old wall sections.
 B(131.362,2.637,86.073,3.988,3.802,.148,0x8d7559)
 B(131.356,2.642,85.979,3.907,3.727,.06,0xeeeadd)
 G(131.381,2.64,85.933,PI,()=>{
    c.arc(0,0,0,.971,1.638,.047,0xb59c32,51,0,tau)
    c.arc(.097,.03,.023,1.365,1.495,.019,0xd2bb40,42,.341,5.131)
 })
 for(let j=0;j<4;j++){
    const X=93.273+j*6.039,t=j%2?1:-1,z=t>0?81.995:89.093
    B(X,3.155,z,4.264,2.779,.079,0x926f51)
    B(X,3.162,z+t*.057,4.19,2.712,.079,0xe1d3b9)
    for(let i=-4;i<=4;i++){
       let v=3.137+.414*sin(i*3.149+j*2.133+.781)
       let clr=[0x203845,0x6f2925,0xc29442,0x3c6254,0x803c2c][(j+i+5)%5]
       B(X+i*.403,v,z+t*(.103+i*.002),.233,1.561+.14*cos(i),.014,clr,0,0,sin(i*2.14+j*.57)*.344)
    }
 }
}
function prepareView(group,view,site){
 if(site.current!==0)return
 const [u,v]=site.toLocal(view.x,view.z),x=u+U,z=v+V,y=view.y-site.Y
 const bistro=inside(front,x,z,.266)||inside(upper,x,z,.307)&&y>3.019
 const passage=inside(lobby,x,z,.411)||inside(cross,x,z,.507)
 let mask=0,detail=0
 if(y<20.457){
    if(bistro||x>73.539&&x<153.859&&z>-.78&&z<54.048){
       mask|=3
       if(bistro||x>89.064&&x<146.915&&z>20.764&&z<51.743&&y<12.066)detail|=3
    }
    if(passage||z>54.251&&z<105.474&&x>132.404||z>68.672&&z<114.548&&x>67.374&&x<99.077){
       mask|=4
       if(passage||x>132.404&&x<175.347||x<96.661&&x>75.5)detail|=4
    }
 }
 const street=y<44.6&&x>24&&x<184&&z>-14&&z<139&&(!passage||x>132.65||x<96.751)&&(!bistro||z<56.612)
 const flags=mask+8*detail+64*street
 if(group.e54Visible===flags)return
 group.e54Visible=flags
 for(let child of group.children){
    const tag=child.material?.userData
    if(tag?.e54Close){child.visible=street;continue}
    const room=tag?.e54Room
    if(!room)continue
    child.visible=!!((room[1]===0?mask:detail)&(1<<room[0]))
 }
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.fifthEast54||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 exterior(d)
 k.group(x0,0,z0,b.ry,()=>{
    if(d.near)k.phases(function signs(){labelsAt(d)},function grain(){assets(d)},function color(){palette(d)})
    for(let i=0;i<2;i++){
       for(let j=0;j<4;j++)k.phases(function mansion(){house(d,i,j)})
       k.phases(function officesAt(){offices(d,i)},function shopsAt(){northStores(d,i)},function smilers(){corner(d,i)})
    }
    for(let i=0;i<3;i++)k.phases(function sideShop(){brownstone(d,i)})
    for(let i=0;i<towerSteps.length-1;i+=3)k.phases(function strips(){
       for(let j=i;j<min(i+3,towerSteps.length-1);j++)for(let side=0;side<4;side++)curtain(d,j,side)
    })
    k.phases(function towerRoof(){crown(d)},function tennis(){courtDeck(d)})
    for(let i=0;i<6;i++)k.phases(function corridor(){podium(d,i)})
    for(let [r,q]of aprons)k.phases(function paving(){sidewalk(d,r,q)})
    for(let i=0;i<3;i++)k.phases(function fountain(){plaza(d,i)})
    k.phases(function bistro(){bistroFront(d)},function colonnade(){portico(d)},function time(){avenueClock(d)})
    if(!d.near)return
    for(let f=0;f<2;f++){
       k.phases(function bistroFloor(){floorboards(d,f)},function bistroTrim(){interiorWood(d,f)},function salonAt(){salon(d,f)})
       if(!f)k.phases(function galleryStair(){stair(d)})
    }
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)k.phases(function stocking(){bottles(d,j,i)})
    k.phases(function hall(){lobbyHall(d)})
    for(let f=0;f<3;f++)fillRoom(d,f)
 })
}
const bins=['1035736','1035743','1035727','1035744','1081153','1081154','1035745','1035746','1035764']
;(window.Landmarks||={}).fifthEast54={
 bins,ignoreBins:['1035727'],north:29,lon:-73.97443824157993,lat:40.760512010415106,w:93,depth:110,h:176.74,
 label:'East 54th Street',nearRange:44,midRange:372,phased:true,phaseMid:true,phaseFar:true,
 init,build,block,walk,prepareView,diners,hosts
}
})()
