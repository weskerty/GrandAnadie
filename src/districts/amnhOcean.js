'use strict'
// Milstein Family Hall of Ocean Life, Floor 1 and Lower Level. The
// visitor guide and educator floor plans are linked in research/amnh.md.
// X north, Z toward Central Park West, in the AMNH museum frame.
;(()=>{
const {PI,abs,sqrt,sin,cos,tan,atan2,hypot,min,max,floor,ceil,round,pow}=Math
const tau=2*PI,half=PI*.5,D=[-1,1],sat=x=>max(0,min(1,x)),mix=(x,y,t)=>x+t*(y-x)
const CX=-28.741,CZ=41.018,B=-2.976,M=2.807,H=M-B
const X=11.772,Z=16.307,U=17.274,V=20.934,W=14.762,E=17.173
const relayX=31.614,relayZ=63.67,whaleX=10.104,whaleZ=15.541
const WET=1,REEF=2,BEACH=4,BIODIVERSITY=8,MEMORIAL=16,LOBBY=32,WEST=64,SOUTH=128
const ARCH=1,GRID=2,IRON=3,RAIL=4,BRASS=5,WOOD=6,TILE=7,DECK=8,
 CARPET=9,PLASTER=10,GLOW=11,GLASS=12,CANVAS=13,CASE=14,BRICK=15,LED=16,LINER=17
const cove=0x0b1723,teal=0x183d46,blue=0x113254,ink=0x1d2022,black=0x111216,
 paper=0xf1ebdc,milk=0xfffcf8,stone=0xcfc0ad,tanStone=0xa19782,grey=0xb5b1a7,
 rail=0x2f3336,copper=0x937453,gilt=0xc49554,oak=0x70482d,maple=0xa57646,
 chrome=0xafb4ac,navy=0x192536,bark=0x392e25
// Only the enclosed lower room intersects the relief sheet. The wall
// perimeter and every surface street outside the building stay intact.
window.AmnhOceanOpening=world=>'{vec2 aoHall=mat2(-.062705408,.99803208,-.99803208,-.062705408)*(('+world+
  ')-vec2(-1569.021268,-6715.050644))-vec2(-28.741,41.018);if(abs(aoHall.x)<19.631&&abs(aoHall.y)<21.382)discard;}'
const lifts=[]
function pair(x,z,up,lo,F,f,top,bottom,yaw=PI){
 for(let u of [false,true]){
   const X=u?up:lo,Y=u?lo:up
   lifts.push({building:'American Museum of Natural History',x,z,y:X,fromFloor:u?F:f,toFloor:u?f:F,
    name:u?bottom:top,duration:2.971,r:1.266,
    to:{x,z:z+(F===2?.513:.295),y:Y,yaw:F===2?-1.478:yaw,pitch:-.025,fov:69}})
 }
}
pair(relayX,relayZ,8.55,M,2,1,'Roosevelt Rotunda','Ocean Life')
pair(CX+whaleX,CZ+whaleZ,M,B,1,0,'Ocean Life mezzanine','Blue Whale floor',-1.486)
const rect=(x,z,l,t,r,b,p=0)=>x>=l-p&&z>=t-p&&x<=r+p&&z<=b+p
const ocean=(x,z,p=0)=>rect(x-CX,z-CZ,-19.818,-21.416,19.818,V,p)
const bio=(x,z,p=0)=>rect(x,z,-50.238,73.415,-6.82,92.742,p)
const memorial=(x,z,p=0)=>rect(x,z,1.811,75.79,38.389,96.21,p)
const lobby=(x,z,p=0)=>rect(x,z,24.15,62.1,37.64,67.85,p)
const west=(x,z,p=0)=>rect(x,z,CX-2.279,CZ+V,CX+2.279,73.415,p)
const south=(x,z,p=0)=>rect(x,z,-6.82,80.274,1.811,85.484,p)
const east=(x,z,p=0)=>rect(x,z,24.15,67.85,27.25,75.79,p)
function region(x,z,p=0){
 if(ocean(x,z,p))return 1
 if(west(x,z,p))return 2
 if(bio(x,z,p))return 3
 if(south(x,z,p))return 4
 if(memorial(x,z,p))return 5
 if(east(x,z,p))return 6
 if(lobby(x,z,p))return 7
 return 0
}
function owns(x,z,h){
 if(x< -50.584||x>38.71||z<19.19||z>96.471||h>7.243||h< -4.916)return false
 return !!region(x,z,.187)
}
function title(x,z,h){
 if(!owns(x,z,h))return null
 const r=region(x,z,.091)
 return r>=6?'East elevators · Floor 1':r===5?'Theodore Roosevelt Memorial Hall':r>=3?'Hall of Biodiversity':
   h>1.78?'Milstein Hall of Ocean Life':'Blue whale · Lower Level'
}
// All stair treads, landings, rail sweeps and collision clearances use
// these station lines. Distance u grows in the direction of descent.
const flights=[],landings=[]
function flight(x,z,X,Z,y,Y,width,n){
 const d=hypot(X-x,Z-z),a=atan2(X-x,Z-z)
 flights.push({x,z,d,a,s:sin(a),c:cos(a),y,Y,w:width*.5,n})
}
function landing(x,z,w,d,y){landings.push({x,z,w:w*.5,d:d*.5,y})}
const y1=H*22/33,y2=H*11/33
flight(0,Z,0,13.117,H,y1,5.024,11)
landing(0,12.021,5.024,2.192,y1)
for(let s of D){
   flight(2.512*s,12.021,5.744*s,12.021,y1,y2,2.192,11)
   landing(6.84*s,12.021,2.192,2.192,y2)
   flight(6.84*s,10.925,6.84*s,7.733,y2,0,2.192,11)
}
flight(-10.411,-Z,-10.411,-11.443,H,17*H/33,2.116,16)
landing(-10.411,-10.642,2.116,1.602,17*H/33)
flight(-10.411,-9.841,-10.411,-4.863,17*H/33,0,2.116,17)
function steps(x,z,margin=0){
 for(let q of flights){
    const u=(x-q.x)*q.s+(z-q.z)*q.c
    if(u<-margin-.0001||u>q.d+margin+.0001)continue
    const v=(x-q.x)*q.c-(z-q.z)*q.s
    if(abs(v)<=q.w+margin+.0001)return mix(q.y,q.Y,sat(u/q.d))
 }
 for(let q of landings)if(abs(x-q.x)<=q.w+margin+.0001&&abs(z-q.z)<=q.d+margin+.0001)return q.y
 return null
}
const upper=(x,z)=>abs(x)>=X||abs(z)>=Z||abs(x-whaleX)<1.329&&z>=14.308
const railings=[]
function barrier(x,z,a,b,y=H,Y=y,glass=true){railings.push({x,z,a,b,y,Y,glass})}
for(let s of D){
 barrier(s*X,-Z,s*X,Z)
 barrier(s*2.512,Z,s*2.512,13.117,H,y1,false)
 barrier(s*2.512,13.117,s*5.744,13.117,y1,y2,false)
 barrier(s*2.512,10.925,s*5.744,10.925,y1,y2,false)
 barrier(s*5.744,10.925,s*5.744,7.733,y2,0,false)
 barrier(s*7.936,10.925,s*7.936,7.733,y2,0,false)
 barrier(s*7.936,10.925,s*7.936,13.117,y2,y2,false)
 barrier(s*7.936,13.117,s*5.744,13.117,y2,y2,false)
 const x=-10.411+s*1.058
 barrier(x,-Z,x,-11.443,H,H*17/33,false)
 barrier(x,-11.443,x,-9.841,H*17/33,H*17/33,false)
 barrier(x,-9.841,x,-4.863,H*17/33,0,false)
}
barrier(-2.512,10.925,2.512,10.925,y1,y1,false)
barrier(-X,Z,-2.512,Z);barrier(2.512,Z,whaleX-1.329,Z);barrier(whaleX+1.329,Z,X,Z)
barrier(-X,-Z,-11.469,-Z);barrier(-9.353,-Z,-2.636,-Z)
barrier(2.636,-Z,X,-Z);barrier(-2.636,-Z,-1.862,-14.807)
barrier(-1.862,-14.807,1.862,-14.807);barrier(1.862,-14.807,2.636,-Z)
for(let s of D)barrier(whaleX+s*1.329,Z,whaleX+s*1.329,14.31)
const lip=(x,z)=>abs(x)<2.636&&z< -14.807&&z>=-Z&&abs(x)<1.862-(z+14.807)*.516
const signs=[[-11.873,-6.742,0],[11.873,-6.742,1],[-11.873,6.751,2],[11.873,6.751,3],[.0,-14.998,4]]
function stepAt(x,z,h){
 const y=steps(x,z),tall=h-B>H*.5+1.655
 if(y!==null)return B+y
 if(tall&&(upper(x,z)||lip(x,z)))return M
 return B
}
function walk(x,z,h=0){
 const mode=region(x,z,.006)
 if(!mode)return null
 if(mode!==1)return M
 return stepAt(x-CX,z-CZ,h)
}
function crossing(x,z,y,r,margin){
 if(x<min(r.x,r.a)-margin||z<min(r.z,r.b)-margin||x>max(r.x,r.a)+margin||z>max(r.z,r.b)+margin)return false
 const u=r.a-r.x,v=r.b-r.z,t=sat(((x-r.x)*u+(z-r.z)*v)/(u*u+v*v))
 return abs(mix(r.y,r.Y,t)-y)<1.254&&hypot(x-r.x-t*u,z-r.z-t*v)<margin
}
const columns=[]
for(let s of D){
   for(let j=-2;j<=2;j++)columns.push([X*s,j*Z*.5])
   for(let j of [-1,1])columns.push([X*.5*j*s,Z*s])
}
// Central pier carries the stair exhibit and every branch bears its own
// enclosed skirting. Lower and upper route choices remain disjoint.
function wetBlock(x,z,h){
 const y=stepAt(x,z,h)-B,high=y>H-.035
 if(abs(x-whaleX)<1.445&&z>=11.671&&z<14.511)return true
 if(high){
    if(abs(x)>U-.731||z< -20.113||z>V-.202&&abs(x)>2.043)return true
    for(const [X,Z] of signs)if(hypot(x-X,z-Z)<.849)return true
 }else if(y<.097){
    if(abs(x)>W-.592||abs(z)>E-.535)return true
    if(abs(x)<3.975&&z>10.712)return true
    if(abs(abs(x)-10.831)<.496&&(abs(z-3.295)<1.443||x>0&&abs(z+7.516)<1.443))return true
    if(abs(x)<4.157&&z< -15.517)return true
    if(steps(x,z,.163)!==null&&steps(x,z)===null){
       const height=steps(x,z,.163)
       if(height>.338)return true
    }
    for(let [a,b] of columns)if(hypot(x-a,z-b)<.357)return true
 }
 for(const row of railings)if(crossing(x,z,y,row,.168))return true
 if(high&&abs(x)<X&&abs(z)<Z&&!upper(x,z)&&!lip(x,z)&&steps(x,z)===null)return true
 return false
}

function block(x,z,h){
 const id=region(x,z,.0003)
 if(!id)return true
 if(id===1)return wetBlock(x-CX,z-CZ,h)
 if(id===2)return abs(x-CX)>2.061
 if(id===4)return abs(z-82.879)>2.311
 if(id===6)return abs(x-25.7)>1.326
 return !!window.AmnhFirst?.block(id,x,z)
}
// A line has to cross both rectangular ends of a corridor to reach
// the adjacent room. Extend the outer diagonals and keep a small margin
// for the door returns and near clip. The corridor itself always draws.
function sight(id,x,z){
 if(!id)return 0
 const wet=id===1||id===2||id===3&&abs(x-CX)<2.617+.419*max(.0,z-73.415)
 const bio=id===1?abs(x-CX)<2.617+.419*max(.0,CZ+V-z):id!==7&&
   (id<5||abs(z-82.879)<2.903+.635*max(.0,x-1.811))
 const mem=id===2&&z>69.551||id>=3&&(id!==3||abs(z-82.879)<2.903+.635*max(.0,-6.82-x))
 return (wet?WET|REEF|BEACH:0)|(bio?BIODIVERSITY:0)|(mem?MEMORIAL|LOBBY:0)|
   (id<=3||bio?WEST:0)|(bio||id>=3&&id<7?SOUTH:0)
}
function prepareView(group,eye,site){
 let cache=group.userData.amnhOcean
 if(!cache){
   const rows=[],other=[]
   for(let m of group.children)if(m.material?.userData?.amnhOcean)rows.push(m);else other.push(m)
   cache=group.userData.amnhOcean={rows,other,last:-1,restore:null}
 }
 if(!cache.rows.length)return false
 const [x,z]=site.toLocal(eye.x,eye.z)
 const id=owns(x,z,eye.y-site.Y)?region(x,z,.14):0
 const bits=sight(id,x,z)
 if(cache.last===bits)return !!id
 if(!id&&cache.restore){
    cache.other.forEach((m,j)=>m.visible=cache.restore[j])
    cache.restore=null
 }else if(id&&!cache.restore){
    cache.restore=cache.other.map(m=>m.visible)
    for(let m of cache.other)m.visible=false
 }
 for(let m of cache.rows)m.visible=!!(m.material.userData.amnhOcean&bits)
 cache.last=bits
 return !!id
}
const highRoutes=[
 [[-14.007,-18.658],[-14.531,-11.579],[-13.73,-3.215],[-14.461,4.472],[-14.218,13.912],[-13.661,18.451],[-8.347,18.688],[-2.702,18.452]],
 [[-4.211,18.357],[1.389,18.431],[8.482,18.672],[13.591,18.329],[14.373,14.416],[14.447,8.114],[14.021,-5.087],[14.477,-13.819],[13.861,-18.418]],
 [[-13.721,-18.751],[-10.379,-18.286],[-2.31,-18.069],[4.301,-18.241],[11.972,-18.832]]
]
const lowRoutes=[
 [[-11.938,14.787],[-9.744,9.38],[-9.345,4.012],[-7.992,-4.523],[-7.553,-11.955],[-5.241,-13.883],[5.877,-14.138],[9.231,-11.802]],
 [[12.883,15.487],[13.175,9.096],[13.257,1.444],[13.46,-7.689],[13.132,-12.821],[11.173,-14.296],[6.307,-14.176]],
 [[7.054,6.251],[3.304,3.293],[-.541,1.162],[-5.344,1.672],[-8.788,6.183],[-11.808,6.644],[-13.324,5.062],[-13.172,-9.37],[-13.375,-14.78]],
 [[-4.917,-10.413],[-2.341,-6.402],[2.066,-4.411],[5.738,-4.059],[8.756,-1.203],[9.477,3.371],[9.533,7.841]]
]
const local=q=>q.map(([x,z])=>[x+CX,z+CZ])
const visitor=(path,height,spacing=12.791,speed=.772)=>[path,spacing,'walk',speed,.14,height+1.655]
const routes=[...highRoutes.map(p=>visitor(local(p),M,10.494)),...lowRoutes.map(p=>visitor(local(p),B)),
 visitor([[-29.348,59.394],[-29.37,65.07],[-29.453,70.764],[-29.681,74.971],[-28.391,78.643]],M,11.376),
 ...(window.AmnhFirst?.routes||[]).map(p=>visitor(p,M))]
const ecosystem=['Mangrove Forests','Coral Reefs','Sea Floor','Kelp Forests','Continental Shelf','Polar Seas','Estuaries','Deep Sea']
const animals=['Northern Sea Lion','Diving Birds','Harbor Seal','Dolphin and Tuna','Sea Otter','Tiger Shark','Sperm Whale and Giant Squid','Coral Reef','Diving for Pearls','Polar Bear','Sargasso Sea','Walrus','West Indian Manatee','Northern Elephant Seal']
const labels=[...animals,...ecosystem,'Above the Reef','Life in Ancient Oceans','Whales of the World','Vertebrate Groups','Invertebrate Groups','Drifters','Migrants','Food Web','Ocean Exploration','Blue Whale',
   'Lower Level','Ocean Life','Hall of Biodiversity','Roosevelt Memorial Hall','East elevators','The Spectrum of Life','Rainforest','Ocean Life mezzanine','Roosevelt Rotunda','Milstein Hall of Ocean Life',
   'Memorial Hall','Forest Canopy','Old New York','North Dakota Badlands','Conservation','River of Doubt']
const labelRect=i=>[i%4*320,96*floor(i/4),320,96]
const artwork=new WeakMap()
function lettering(k){
 const cached=artwork.get(k.shared)
 if(cached)return cached
 const map=k.tex(1280,1152,()=>{})
 const c=map.image.getContext('2d')
 map.anisotropy=8
 const draw=i=>{
   const [x,y,w,h]=labelRect(i)
   c.save();c.translate(x,y)
   const dark=i>31
   c.fillStyle=dark?'#133e53':'#153043'
   c.fillRect(0,0,w,h)
   c.textBaseline='middle';c.textAlign='left'
   c.fillStyle=dark?'#f1be7a':'#81c6d7'
   c.font='bold 13px Arial'
   const tag=i<14?'MARINE LIFE':i<22?'OCEAN ECOSYSTEMS':i<32?'MILSTEIN HALL':i===32?'ELEVATOR':i===38||i===43?'HALL OF BIODIVERSITY':i===40?'FLOOR 2':'FLOOR 1'
   c.fillText(tag,15,22,w-28)
   c.fillStyle='#fbf6ed';c.font=dark?'bold 26px Arial':'26px Georgia';c.fillText(labels[i],14,57,w-28)
   c.fillStyle='#76afb9';c.fillRect(14,80,w-28,1.1)
   c.restore()
 }
 const jobs=[]
 for(let i=0;i<labels.length;i+=12)jobs.push(function printLabels(){
    for(let j=i;j<min(labels.length,i+12);j++)draw(j)
 })
 k.phases(...jobs,function oceanLettering(){map.needsUpdate=true;artwork.set(k.shared,map)})
 return map
}

// The upper and lower levels share one field of light. The window grid
// follows the actual arched roof and the parquet reflects the ring of
// cases analytically to avoid a second camera or a frame-dependent copy.
const uniforms='uniform mat4 ocLocal; varying vec3 ocP,ocN; varying vec2 ocUV;\n'
const commons=`
 float ocH(vec2 q){
    vec3 a=fract(q.xyx*vec3(.1937,.1621,.1741));
    a+=dot(a,a.zxy+31.371);return fract((a.x+a.y)*a.z);
 }
 float ocN2(vec2 q){
    vec2 a=floor(q),v=fract(q);v=v*v*(3.-2.*v);
    return mix(mix(ocH(a),ocH(a+vec2(1.,0.)),v.x),
       mix(ocH(a+vec2(.0,1.)),ocH(a+vec2(1.)),v.x),v.y);
 }
 float ocBand(float x,float a,float b){return 1.-smoothstep(a,b,abs(x));}
 float ocLine(float p,float width){
    float f=clamp(fwidth(p)*.579,.0001,.138);
    float seam=1.-smoothstep(width-f,width+f,abs(fract(p+.5)-.5));
    return seam*(1.-smoothstep(.168,.74,f));
 }
 float ocMod(float q,float stepSize){return mod(q+.5*stepSize,stepSize)-.5*stepSize;}
 vec3 ocCanopy(vec3 p){
    vec2 q=(p.xz+vec2(17.274,20.934))/vec2(1.4395,1.308375);
    float mullion=max(ocLine(q.x,.014),ocLine(q.y,.016));
    float spine=ocBand(p.x-2.87,4.211,4.264)*ocBand(p.z+7.668,3.807,3.842);
    float caustic=ocN2(q*.361+.231*ocN2(p.xz));
    float curl=ocN2(q*1.294+vec2(.564,1.162)*caustic+.317*ocN2(q*3.226));
    float streak=ocBand(curl-.473,.016,.134);
    float cloud=ocN2(q*.146);
    float panel=ocH(floor(q));
    vec3 blue=mix(vec3(.004,.083,.277),vec3(.023,.341,1.448),.634*caustic+.447*cloud);
    blue*=.491+.481*caustic+.252*panel+.348*streak;
    blue*=.618+.382*ocBand(p.x,1.511,17.92);
    blue=mix(blue,vec3(.008,.018,.047),.975*mullion);
    return mix(blue,vec3(.051,.048,.093),spine);
 }
 vec3 ocMirror(vec3 p,vec3 refl){
    vec2 halfSize=vec2(14.792,17.118);
    vec2 depths=(halfSize-p.xz*sign(refl.xz))/max(vec2(.0001),abs(refl.xz));
    float t=min(depths.x,depths.y);
    vec3 hit=p+refl*t;
    bool end=depths.x>depths.y;
    float u=end?hit.x:hit.z;
    float width=end?9.839:8.326;
    float a=ocMod(u+(end?.0:4.163),width);
    float edge=ocBand(a,width*.267,width*.397)*smoothstep(.477,1.087,hit.y);
    float outer=ocBand(hit.y-2.566,1.347,2.264);
    float cut=ocBand(hit.y-8.349,2.045,3.619);
    float luminous=step(.0,hit.x);
    vec3 lamp=mix(vec3(.654,.819,.563),vec3(.26,.624,.812),luminous);
    vec3 glow=mix(vec3(.037,.064,.074),lamp,edge*(.187+.571*outer+.175*cut));
    if(end&&hit.z>.0&&abs(u)<4.295)glow*=.173;
    float over=smoothstep(10.679,13.743,hit.y);
    return mix(glow,vec3(.036,.224,.627),over);
 }
 vec3 ocTimber(vec2 uv,vec3 materialColor,float detail){
    vec2 q=vec2(uv.x/.148,uv.y/.974);
    q.y+=ocH(vec2(floor(q.x),.164))*3.63;
    float variation=ocH(floor(q));
    float cracks=max(ocLine(q.x,.007),ocLine(q.y,.001));
    float grain=ocN2(q*vec2(7.342,.35));
    float mark=ocBand(grain-.378,.029,.114);
    return materialColor*(.654+.376*variation+.251*grain-.287*cracks-.124*detail*mark);
 }
 #ifdef OC_BIO
    float ocFoot(vec2 p,vec2 halfBox,float blur){
       vec2 q=abs(p)-halfBox;
       return 1.-smoothstep(-.069,blur,length(max(q,vec2(.0)))+min(max(q.x,q.y),.0));
    }
    float ocWild(vec2 p,float r){
       return max(ocFoot(p+vec2(43.124,-85.742),vec2(3.38,.966),r),
        max(ocFoot(p+vec2(17.812,-85.819),vec2(3.63,.913),r),
           ocFoot(p+vec2(16.883,-77.201),vec2(3.962,1.11),r)));
    }
    float ocTrack(vec2 p,vec2 sizes){
       return 1.-smoothstep(.016,1.,length(p/sizes));
    }
    float ocPaws(vec2 p){
       vec2 q=p+vec2(41.75,-85.63);
       float tiger=ocTrack(q,vec2(1.685,.538));
       tiger+=.651*ocTrack(abs(q)-vec2(.67,.24),vec2(.36,.166));
       float panda=ocTrack(p+vec2(44.93,-85.5),vec2(.786,.725));
       vec2 e=p+vec2(18.232,-85.819);
       float elephant=ocTrack(e,vec2(2.162,1.11));
       elephant+=.621*ocTrack(abs(e+vec2(.151,0.))-vec2(.86,.451),vec2(.42,.353));
       float bear=ocTrack(p+vec2(15.56,-77.044),vec2(1.531,.58));
       float sea=ocTrack(p+vec2(18.62,-77.118),vec2(1.14,.465));
       return clamp(.697*(tiger+panda+elephant+bear+sea),.0,.903);
    }
 #endif
 vec3 ocLighting(vec3 p,vec3 n,vec3 eye,vec3 color,vec2 param){
   float kind=param.x;
   vec3 v=normalize(eye),refl=reflect(-v,n),spec=vec3(.0),self=vec3(.0);
   float emissive=.0;
   float facing=clamp(dot(v,n),.0,1.),grazing=pow(1.-facing,3.);
   vec2 uv=abs(n.y)>.637?p.xz:vec2(abs(n.x)>.687?p.z:p.x,p.y);
   float detail=1.-smoothstep(.009,.091,length(fwidth(uv)));
   float noise=ocN2(uv*3.29),grit=(ocH(floor(uv*392.))-.5)*detail;
   float dapple=ocN2(uv*16.);
   vec3 warm=vec3(1.183,.686,.341),cool=vec3(.314,.632,1.847);
   vec3 light=vec3(.238,.231,.227);
   float contact=1.;
   #ifdef OC_GALLERY
     float w=abs(p.x),z=abs(p.z),h=p.y;
     float down=1.-smoothstep(4.582,6.351,h);
     float above=smoothstep(6.432,12.741,h);
     vec3 ceiling=normalize(vec3(1.842,14.9,.011)-p);
     float inner=ocBand(p.x,6.14,14.163)*ocBand(p.z,7.42,17.128);
     float dx=17.274-w,dz=20.934-z;
     float X=ocMod(p.z,8.326),Z=ocMod(p.x,8.779);
     bool end=dz<dx;
     float u=end?Z:X;
     float radial=min(dx,dz);
     float lamps=ocBand(u,.037,.924+max(.0,11.31-h)*.283);
     float cove=lamps*ocBand(radial,.083,4.341)*ocBand(h-8.264,.328,4.541);
     float nearGlow=ocBand(radial,1.023,4.19)*above;
     float direction=max(.0,dot(n,ceiling));
     float stage=ocBand(w,7.725,7.733)*ocBand(p.z+.636,8.529,8.538);
     vec2 footprint=vec2(p.x+2.948,p.z-9.729);
     float across=dot(footprint,vec2(.9421,.33537));
     float along=dot(footprint,vec2(.33537,-.9421));
     float silhouette=ocBand(across,.274,4.922)*ocBand(along-10.61,6.028,14.84)*(1.-above);
     vec3 blue=vec3(.079,.119,.213);
     float edge=ocBand(w-13.267,.493,3.51)+ocBand(z-16.14,.347,3.482);
     float lights=.509+.419*sin(1.319*uv.x)+.19*noise;
     float welled=ocBand(h-2.407,.586,3.437);
     light=blue+cool*(.098+.142*direction+.081*above);
     light+=vec3(.201,.324,.287)*edge*(.086+.419*lights)*down;
     light+=warm*(.073+.254*nearGlow+.54*cove);
     light*=1.-.548*silhouette;
     light*=1.-.314*down*(1.-inner);
     contact=.569+.431*smoothstep(.013,1.059,min(abs(h-H0),h)+abs(n.y)*.841);
     contact*=1.-.243*ocBand(h-5.38,.022,.451);
     if(kind<1.5){
        color*=.863+.084*dapple+.174*noise+.132*grit;
        light+=warm*(.366*cove+.077*nearGlow);
     }else if(kind<2.5){
        self=ocCanopy(p);
        emissive=1.;
     }else if(kind>7.5&&kind<9.5){
        vec3 surface=ocTimber(p.xz,color,detail);
        vec3 rug=vec3(.038,.039,.066)*(.849+.324*noise+.089*dapple+.23*grit);
        float cut=kind>8.5?stage:1.;
        color=mix(rug,surface,cut);
        vec3 r=normalize(refl+vec3(.042*dapple-.021,.0,.053*noise-.027));
        spec=ocMirror(p,r)*(.012+.142*grazing)*cut*(1.-.561*silhouette);
        float shade=ocBand(w-11.772,.002,.419)*ocBand(ocMod(p.z,8.1535),.062,.469);
        shade+=ocBand(w-5.886,.002,.413)*ocBand(z-16.307,.018,.416);
        contact*=1.-.639*shade*down;
        if(kind<8.5){
           light+=vec3(.14,.136,.158);
           spec*=.572;
        }
     }
   #else
     float tile=abs(n.y);
     float falloff=ocBand(p.y,.101,6.974);
     float u=ocMod(uv.x,5.167),v0=ocMod(p.z,5.171);
     vec2 grid=vec2(ocMod(p.x,5.167),v0);
     float lamp=ocBand(length(grid),.081,1.929+falloff)*(.271+.582*abs(n.y));
     float wall=ocBand(u,.071,1.729)*ocBand(p.y-1.977,.227,2.926);
     light=vec3(.292,.303,.311)+warm*(.211+lamp+.713*wall);
     contact=.511+.489*smoothstep(.019,.972,p.y+abs(n.y));
     #ifdef OC_BIO
        vec2 p2=p.xz;
        float stand=ocWild(p2,1.013);
        float small=ocWild(p2,.184);
        float floorLevel=1.-smoothstep(.037,.129,p.y);
        float floorFace=smoothstep(.815,.95,abs(n.y));
        float display=ocBand(p.y-.561,.026,.062)*floorFace;
        float caseLight=stand*ocBand(p.y-1.392,.572,1.682);
        float leaves=ocBand(p.x+40.03,7.614,8.825)*ocBand(p.z-78.312,2.527,4.541);
        float canopy=ocN2(p2*1.474+noise*.52);
        float dappled=smoothstep(.374,.863,canopy+.204*dapple);
        float path=ocBand(p.z-78.29,.79,1.578);
        light*=vec3(.39,.501,.536);
        light+=vec3(.061,.17,.066)*leaves*(.381+1.239*dappled);
        light+=vec3(1.06,.65,.293)*caseLight*(.392+.688*display);
        light+=vec3(.229,.249,.441)*smoothstep(87.351,92.361,p.z);
        light*=1.-leaves*(.487-.418*dappled+.194*(1.-path));
        light+=leaves*path*vec3(.501,.493,.253)*dappled;
        contact*=1.-ocPaws(p2)*display;
        contact*=1.-(.532*stand+.397*small)*floorLevel;
        contact*=1.-.499*smoothstep(90.612,91.612,p.z)*floorLevel;
        if(floorFace>.01&&p.y<.623){
           vec3 r=normalize(refl+vec3(.063*dapple-.028,.0,.071*noise-.034));
           float t=(92.1-p.z)/max(.03,r.z);
           vec3 hit=p+r*t;
           float panel=ocBand(hit.x+28.529,18.806,19.651)*ocBand(hit.y-2.862,2.019,2.776);
           float grid=ocBand(ocMod(hit.x+28.529,2.454),.056,.227);
           vec3 white=vec3(.851,.755,.591)*panel*(1.-grid*.778);
           vec2 horizontal=p2+r.xz*max(.0,3.795-p.y)/max(.04,r.y);
           float ceiling=ocWild(horizontal,.513);
           vec3 top=vec3(1.,.783,.512)*ceiling;
           spec+=(white+top)*(.021+.174*grazing)*(.712+.413*noise)*floorFace*contact;
        }
     #endif
     if(kind<1.5){
        color*=.893+.178*noise+.129*grit;
     }else if(kind>7.5&&kind<9.5){
        color=ocTimber(p.xz,color,detail);
        spec+=vec3(.041,.037,.031)*grazing;
     }
   #endif
   if(kind>2.5&&kind<5.5){
      float gold=step(4.5,kind);
      vec3 highlight=mix(vec3(.671,.777,.931),vec3(.931,.568,.342),gold);
      color*=.748+.161*noise+.162*grit+.257*abs(refl.y);
      spec+=highlight*(.094*grazing+.111*pow(abs(refl.y),12.)+.076*ocBand(refl.y-.37,.01,.064));
   }else if(kind>5.5&&kind<6.5){
      color=ocTimber(uv,color,detail);
   }else if(kind>6.5&&kind<7.5){
      float line=max(ocLine(uv.x/.712,.0027),ocLine(uv.y/.712,.0034));
      color*=.841+.20*noise+.113*grit-.381*line;
      spec+=vec3(.041,.053,.056)*grazing;
   }else if(kind>9.5&&kind<10.5){
      color*=.914+.166*noise+.122*grit;
   }else if(kind>10.5&&kind<11.5){
      self=color;emissive=1.;
   }else if(kind>11.5&&kind<12.5){
      spec+=vec3(.09,.124,.167)*grazing+vec3(.016,.031,.062)*pow(abs(refl.y),11.);
   }else if(kind>12.5&&kind<13.5){
      light+=vec3(.29,.323,.391);
   }else if(kind>13.5&&kind<14.5){
      light+=vec3(.169,.272,.275)*max(.0,n.y);
   }else if(kind>14.5&&kind<15.5){
      vec2 tile=uv/vec2(.43,.184);tile.x+=floor(tile.y)*.5;
      float grout=max(ocLine(tile.x,.018),ocLine(tile.y,.023));
      color*=.774+.337*ocH(floor(tile))+.118*noise+.164*grit;
      color=mix(color,vec3(.23,.21,.19),.529*grout);
   }else if(kind>15.5&&kind<16.5){
      self=color*(.918+.179*noise);emissive=1.;
   }else if(kind>16.5)light*=.543+.116*dapple;
   float depthFade=1.-exp(-.0043*length(eye));
   vec3 c=mix(light*color*contact+spec,self,emissive)*param.y;
   return mix(c,vec3(.073,.112,.184),depthFade);
 }
`.replace('H0','5.783')
function wallFinish(k,frame,level,plate){
 const T=k.T,all=k.shared.amnhPelagic||={},id=level+(plate?' plate':' material')
 if(all[id])return all[id]
 const m=new T.MeshBasicMaterial({vertexColors:!plate,side:T.DoubleSide,map:plate||null,fog:false})
 m.name='Ocean Life · '+id
 m.userData={noShadow:true,localOrigin:true,amnhOcean:level}
 if(plate){
    m.color.setRGB(.947,.959,1.118)
    return all[id]=m
 }
 const local=frame.clone().invert(),macro=level===WET?'#define OC_GALLERY\n':level===BIODIVERSITY?'#define OC_BIO\n':''
 m.customProgramCacheKey=()=>'AMNH Ocean 4 '+macro
 m.onBeforeCompile=s=>{
   s.uniforms.ocLocal={value:local}
   s.vertexShader=uniforms+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ocP=(ocLocal*modelMatrix*vec4(position,1.)).xyz;
      ocN=normalize(mat3(ocLocal*modelMatrix)*normal);
      ocUV=uv;
   `)
   s.fragmentShader=uniforms+macro+commons+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 worldEye=(ocLocal*vec4(cameraPosition,1.)).xyz-ocP;
      vec3 faceNormal=normalize(ocN)*(gl_FrontFacing?1.:-1.);
      diffuseColor.rgb=ocLighting(ocP,faceNormal,worldEye,diffuseColor.rgb,ocUV);
   `)
 }
 return all[id]=m
}

// A single transparent, depth-tested batch per hall. The reflections
// follow the physical chamber and become visible only at grazing angles.
// Keep the near model readable from a normal standing position.
function casePane(k,level){
 const frame=k.frame().clone().invert()
 const {T}=k,key='amnhCaseGlass'+level
 let m=k.shared[key]
 if(!m){
    m=k.shared[key]=new T.MeshBasicMaterial({transparent:true,opacity:.061,side:T.DoubleSide,fog:false,depthWrite:false})
    m.name='AMNH · conservation glass '+level
    m.userData={amnhOcean:level,localOrigin:true,noShadow:true}
    m.forceSinglePass=true
    m.customProgramCacheKey=()=>'AMNH conservation glass 1 '+level
    m.onBeforeCompile=s=>{
       s.uniforms.glassLocal={value:frame}
       const U='uniform mat4 glassLocal; varying vec3 amP,amN;\n'
       s.vertexShader=U+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          amP=(glassLocal*modelMatrix*vec4(position,1.)).xyz;
          amN=normalize(mat3(glassLocal*modelMatrix)*normal);
       `)
       s.fragmentShader=U+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 n=normalize(amN);
          vec3 V=normalize((glassLocal*vec4(cameraPosition,1.)).xyz-amP);
          vec3 ray=reflect(-V,n);
          float fres=pow(max(.0,1.-abs(dot(n,V))),3.18);
          float lamp=.0,plate=.0;
          vec3 hue=vec3(.384,.587,.73);
          ${level===BIODIVERSITY?`
          float t=(5.629-amP.y)/max(.001,ray.y);
          vec2 p=(amP+ray*t).xz;
          vec2 q=mod(p-vec2(-28.529,75.93)+vec2(2.042,1.8065),vec2(4.084,3.613))-vec2(2.042,1.8065);
          lamp=1.-smoothstep(.065,.161,length(q));
          lamp*=smoothstep(.083,.197,ray.y);
          vec3 wall=amP+ray*((92.215-amP.z)/max(.001,ray.z));
          float frameX=abs(mod(wall.x+28.529+1.227,2.454)-1.227);
          float frameY=abs(mod(wall.y-.977+.239,.478)-.239);
          plate=(1.-smoothstep(1.881,2.341,abs(wall.y-2.931)))*(1.-smoothstep(18.511,19.641,abs(wall.x+28.529)));
          plate*=smoothstep(.08,.16,ray.z)*(.394+.513*smoothstep(.012,.093,frameX)+.083*smoothstep(.015,.073,frameY));
          hue=mix(hue,vec3(1.,.864,.663),plate);
          `:`
          float t=(13.71-amP.y)/max(.001,ray.y);
          vec2 p=(amP+ray*t).xz;
          float hit=(1.-smoothstep(15.611,17.221,abs(p.x)))*(1.-smoothstep(17.31,20.513,abs(p.y)));
          vec2 beam=abs(fract(p/vec2(5.758,5.2335)+.5)-.5);
          plate=hit*(.36+.557*smoothstep(.023,.051,min(beam.x,beam.y)));
          hue=mix(hue,vec3(.084,.29,.874),plate);
          vec2 q=mod(p+vec2(2.879,2.61675),vec2(5.758,5.2335))-vec2(2.879,2.61675);
          lamp=(1.-smoothstep(.097,.217,length(q)))*hit;
          `}
          diffuseColor=vec4(hue+lamp*vec3(1.356,1.048,.737),.007+.081*fres+.164*lamp+.036*plate);
       `)
    }
 }
 const geom=new T.PlaneGeometry(),pose=new T.Matrix4(),q=new T.Quaternion()
 return function pane(x,y,z,w,h,a=0){
    q.setFromAxisAngle(new T.Vector3(0,1,0),a)
    k.add(geom,m,pose.compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,1)))
 }
}
function room(k,level,map){
 const frame=k.frame().clone(),wall=wallFinish(k,frame,level),plate=wallFinish(k,frame,level,map)
 const g=window.ApolloHouse.tools(k,frame,0,{paint:wall})
 const {T}=k,p=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),pose=new T.Matrix4()
 g.panel=(id,x,y,z,w,h,a=0,b=0)=>{
   const [u,v,W,D]=labelRect(id),geo=new T.PlaneGeometry()
   for(let n=0;n<4;n++)geo.attributes.uv.setXY(n,(u+2+(W-4)*(n%2))/1280,1-(v+2+(D-4)*(n>>1))/1152)
   k.add(geo,plate,pose.compose(p.set(x,y,z),q.setFromEuler(e.set(b,a,0,'YXZ')),s.set(w,h,1)))
 }
 if(!k.eco&&(level===WET||level===BIODIVERSITY))g.pane=casePane(k,level)
 g.level=level;g.wall=wall;return g
}

// The glazed roof rises over the central volume. Its cell mullions are
// continuous across the curve. The deep beams and transverse ribs are
// separate solids so a walk around the model shifts their silhouettes.
const roofAt=x=>14.979-.00923*x*x
function ceiling(g){
 const {X:box,face,R,mesh}=g,sections=36
 const p=[],indices=[]
 for(let i=0;i<=sections;i++){
    const x=-U+2*U*i/sections,h=roofAt(x)
    p.push(x,h,-V,x,h,V)
    const n=i*2
    if(i)indices.push(n-2,n,n-1,n-1,n,n+1)
 }
 mesh(p,indices,0xace4ef,GRID)
 for(let i=0;i<=6;i++){
    const x=-U+2*U*i/6,h=roofAt(x)
    box(x,h-.216,0,.459,.503,2*V,paper,ARCH)
    box(x,h-.499,0,.558,.087,2*V,grey,ARCH)
    for(let j=-3;j<=3;j++)R(x,h-.55,j*V/4,x,h-.615,j*V/4,.074,0xffe2aa,GLOW,7,3.132)
 }
 for(let j=-4;j<=4;j++){
    const z=j*V/4
    for(let i=0;i<18;i++){
       const x=-U+2*U*i/18,u=x+2*U/18,h=roofAt(x),v=roofAt(u)
       const d=hypot(u-x,v-h),a=atan2(v-h,u-x)
       box((x+u)*.5,(h+v)*.5-.193,z,d+.019,.439,.356,paper,ARCH,1,0,0,a)
       box((x+u)*.5,(h+v)*.5-.443,z,d+.017,.094,.411,grey,ARCH,1,0,0,a)
    }
 }
 for(let s of D){
    const z=s*V
    for(let i=0;i<24;i++){
       const x=-U+2*U*i/24,u=x+2*U/24
       face([x,11.81,z],[u,11.81,z],[u,roofAt(u)+.074,z],[x,roofAt(x)+.074,z],stone,ARCH)
    }
    box(0,11.916,s*(V-.344),U*2,.282,.878,stone,ARCH)
 }
 // The whale's arched back hangs from a short rod under a transverse
 // ceiling bridge. Its attachment is visible from the side galleries.
 box(2.87,13.934,-7.668,8.431,.827,7.548,grey,ARCH)
 for(let x of [-1.348,7.097])box(x,13.542,-7.668,.121,.118,7.61,stone,ARCH)
 for(let z of [-3.856,-11.473])box(2.87,13.548,z,8.628,.113,.142,stone,ARCH)
 for(let j=0;j<4;j++)box(2.847,13.521,-5.385-j*1.529,7.689,.079,.083,tanStone,IRON)
}
function gallery(g){
 const {X:box,R}=g
 box(0,-.167,0,39.36,.334,42.94,0x764e37,CARPET)
 const deck=(a,b,c,d)=>{
    const w=c-a,q=d-b,x=(a+c)*.5,z=(b+d)*.5
    box(x,H-.213,z,w,.411,q,grey,PLASTER)
    box(x,H-.033,z,w,.066,q,0x936e4f,DECK)
 }
 for(let s of D){
    const x=(U+X)*.5*s
    deck(x-(U-X)*.5,-V,x+(U-X)*.5,V)
    box(s*(X+.031),H-.296,0,.197,.576,Z*2,stone,PLASTER)
    box(s*(X+.019),H-.334,0,.214,.063,Z*2.001,copper,BRASS)
    box(s*X,H-.049,0,.257,.077,Z*2.003,black,IRON)
    box(0,H-.297,s*(Z+.033),X*2,.577,.131,stone,PLASTER)
    box(0,H-.311,s*(Z+.001),X*2,.072,.152,copper,BRASS)
    box(0,H-.036,s*(Z+.017),X*2,.067,.174,rail,IRON)
    box(s*19.776,6.486,0,.234,13.283,V*2.06,navy,LINER)
 }
 deck(-X,-V,X,-Z);deck(-X,Z,X,V)
 deck(whaleX-1.329,14.308,whaleX+1.329,Z)
 const p=[[-2.636,-Z],[-1.862,-14.807],[1.862,-14.807],[2.636,-Z]]
 g.face(...p.map(([x,z])=>[x,H,z]),oak,DECK)
 g.face(...p.map(([x,z])=>[x,H-.382,z]),stone,PLASTER)
 for(let j=0;j<3;j++){
   const [x,z]=p[j],[u,v]=p[j+1]
   g.face([x,H,z],[u,H,v],[u,H-.382,v],[x,H-.382,z],grey,PLASTER)
 }
 for(let [a,b] of columns){
    R(a,0,b,a,H-.347,b,.174,paper,PLASTER,12)
    R(a,.011,b,a,.263,b,.214,tanStone,BRASS,12)
    R(a,H-.947,b,a,H-.561,b,.216,paper,PLASTER,12)
    R(a,H-.713,b,a,H-.655,b,.237,grey,IRON,12)
 }
 // The mezzanine supports terminate behind the exhibit glass.
 for(let z of [-21.227,21.227]){
   if(z<0)box(0,2.706,z,39.48,5.817,.141,navy,LINER)
   else for(let a of D)box(a*11.141,2.706,z,17.687,5.817,.141,navy,LINER)
 }
}
function treads(g){
 const {X:box,R,group}=g
 for(let {x,z,y,Y,a,w,n,d} of flights){
    group(x,0,z,a,()=>{
      for(let j=0;j<n;j++){
        const h=mix(y,Y,(j+.5)/n),u=(j+.5)*d/n,l=d/n
        box(0,(h-.036)*.5,u,2*w,h-.039,l-.001,cove,PLASTER)
        box(0,h-.027,u+.01,2*w+.017,.054,l+.02,0x826046,WOOD)
        box(0,h-.006,u+.5*l+.012,2*w+.027,.023,.038,chrome,BRASS)
        if(j%3===1)for(let s of D)box(s*(w-.207),h-.088,u+.5*l+.002,.223,.024,.017,0xffcd88,GLOW,1.236)
      }
    })
 }
 for(let {x,z,w,d,y} of landings){
    box(x,(y-.047)*.5,z,2*w,y-.047,2*d,cove,PLASTER)
    box(x,y-.024,z,2*w-.007,.048,2*d-.005,0x865b42,WOOD)
 }
 // The lowest central stair volume carries a luminous ocean panel.
 box(0,1.153,13.721,5.069,2.293,5.648,0x24394a,PLASTER)
 box(0,1.584,10.871,4.73,1.967,.104,ink,IRON)
 g.panel(31,0,1.608,10.811,4.493,1.362,PI)
 for(let s of D){
   box(3.246*s,.816,14.892,1.338,1.617,3.444,cove,PLASTER)
   box(3.233*s,.991,13.119,1.164,1.96,.134,0x495157,IRON)
 }
}
function handrail(g,row){
 const {X:box,R,group}=g,{x,z,a,b,y,Y,glass}=row
 const n=max(1,ceil(hypot(x-a,z-b)/(glass?1.601:1.374)))
 const at=t=>[mix(x,a,t),mix(y,Y,t),mix(z,b,t)]
 for(let j=0;j<n;j++){
   const [u,v,w]=at(j/n),[f,e,h]=at((j+1)/n)
   if(glass){
      const L=hypot(f-u,h-w),t=atan2(f-u,h-w)
      box((u+f)*.5,v+.064,(w+h)*.5,.071,.117,L+.002,cove,RAIL,1,t)
      for(let i=1;i<9;i++)R(mix(u,f,i/9),v+.09,mix(w,h,i/9),mix(u,f,i/9),e+.99,mix(w,h,i/9),.012,0x514738,RAIL,4)
   }
   R(u,v+.014,w,u,v+1.039,w,.033,0x313535,RAIL)
   R(u,v+.023,w,u,v+.094,w,.067,black,IRON)
   R(u,v+.978,w,f,e+.978,h,.022,rail,RAIL,6)
   R(u,v+1.062,w,f,e+1.062,h,.042,gilt,BRASS,8)
   if(!glass){
      R(u,v+.217,w,f,e+.217,h,.024,rail,IRON)
      R(u,v+.596,w,f,e+.596,h,.017,copper,BRASS,6)
   }
   if(j===n-1)R(f,e+.014,h,f,e+1.039,h,.032,0x313535,RAIL)
 }
}
function liftDoors(g,x,y,z,n=40,up=true){
 const {X:box,group}=g
 group(x,y,z,0,()=>{
    box(0,1.374,.027,2.396,2.743,.116,black,IRON)
    for(let s of D){
      box(s*.493,1.22,.098,.967,2.428,.09,0x80848a,IRON)
      box(s*1.074,1.278,.105,.138,2.574,.221,chrome,IRON)
      box(s*.966,1.211,.151,.028,2.418,.021,rail,RAIL)
    }
    box(0,2.539,.127,2.137,.171,.183,0xabb1b2,IRON)
    box(0,2.566,.218,.318,.113,.058,black,IRON)
    box(0,2.563,.256,.097,.041,.022,up?0xa0ffc2:0xffc07c,GLOW,1.843)
    box(0,2.998,.089,2.369,.587,.143,rail,IRON)
    g.panel(n,0,2.996,.166,2.213,.487)
    box(1.227,1.203,.101,.156,.33,.061,chrome,BRASS)
    box(1.222,1.216,.145,.061,.065,.031,0xffdda4,GLOW,1.374)
    box(0,.009,.173,2.129,.019,.174,grey,IRON)
 })
}
function stations(g){
 const {X:box,R,group}=g
 box(whaleX,4.632,13.017,2.764,9.264,2.529,0x72818b,IRON)
 box(whaleX,9.264,13.016,2.879,.094,2.671,0x222932,IRON)
 for(let s of D)box(whaleX+s*1.368,4.636,13.061,.053,9.242,2.562,0x354649,IRON)
 liftDoors(g,whaleX,0,14.283,39,true)
 liftDoors(g,whaleX,H,14.283,32,false)
 for(let [x,z,i] of signs){
   group(x,H,z,i===4?PI:x<0?-half:half,()=>{
     const w=i===4?2.609:1.581
     for(let s of D)R(w*.351*s,.047,.041,w*.351*s,1.004,.041,.036,black,RAIL,6)
     box(0,.955,.076,w,.584,.093,ink,RAIL,1,0,-.815)
     g.panel(i===4?24:i+27,0,.997,.119,w-.056,.518,0,-.815)
   })
 }
 // The broad landing between flights overlooks the descending rostrum.
 group(0,y1,11.067,PI,()=>{
    for(let s of D)R(1.391*s,0,0,1.391*s,.948,0,.049,rail,IRON)
    box(0,1.027,0,3.694,.973,.119,0x344249,RAIL,1,0,.914)
    g.panel(31,0,1.081,-.044,3.541,.892,PI,-.914)
 })
 for(let s of D)for(let z of [-7.516,3.295]){
    const x=s*10.831
    if(s<0&&z<0)continue
    group(x,0,z,0,()=>{
       for(let a of D)box(0,.192,a*.816,.414,.384,.101,cove,IRON)
       box(0,.437,0,.628,.113,2.507,tanStone,WOOD)
    })
 }
}

// Each range belongs to one named habitat in the educator's plan.
// Case coordinates face the public aisle, so the longest return follows
// the dolphin group and the deep east landing fits around two seal coves.
const habitats=[]
function bay(id,x,z,a,w,depth=3.158,upper=false){
 const h=upper?2.816:id===7?4.124:id===6?3.558:3.337
 habitats.push({id,x,z,a,w,h,d:depth,y:upper?H+.643:.597,upper})
}
for(let s of D){
   const rows=s<0?[[1,13.483,6.909],[2,8.286,3.281],[3,.784,11.437],[4,-6.764,3.393],[5,-12.807,8.277]]:
     [[12,13.492,6.866],[11,1.651,16.485],[10,-8.386,3.107],[9,-13.631,6.516]]
   for(let [id,z,w] of rows)bay(id,s*W,z,-s*half,w)
   for(let j=0;j<4;j++)bay(s<0?17-j:j+18,s*U,(j-1.5)*8.326,-s*half,6.674,2.196,true)
   bay(s<0?0:13,s*9.153,E,PI,10.889,3.827)
   bay(s<0?25:26,s*8.836,V,PI,7.135,2.171,true)
}
for(let i=-1;i<=1;i++)bay(i+7,i*9.771,-E,0,9.51,3.823)
bay(22,0,-V,0,7.921,2.334,true);bay(23,9.369,-V,0,7.119,2.184,true)
function aperture(g,row,eco){
 const {X:box,R,group}=g
 const {x,y,z,w,h,a,id,upper}=row
 group(x,y,z,a,()=>{
    const sill=upper?.648:.611,height=upper?3.493:5.162-h
    g.pane?.(0,h*.5,.046,w-.169,h-.088)
    box(0,-sill*.5,-.082,w+.129,sill,.311,cove,LINER)
    box(0,-.009,.061,w+.033,.092,.207,grey,IRON)
    box(0,h+.5*height,-.116,w+.398,height,.286,upper?0x17222b:cove,LINER)
    box(0,h,.092,w+.237,.111,.216,0x202f32,IRON)
    box(0,h-.041,-.119,w-.12,.047,.136,upper?0xffdfbc:0x9bcbd2,GLOW,.816)
    for(let s of D){
       box(.5*w*s,h*.5,-.016,.176,h+.119,.273,rail,IRON)
       box((w-.19)*.5*s,h*.5,.071,.039,h+.039,.09,chrome,IRON)
    }
    if(!upper){
       // Low broad arches in the full-width coastal cases. The smaller
       // openings, such as Harbor Seal, rise much more steeply.
       const rise=id===6?.316:w>13?.549:w>9?.682:id===2?.937:.752
       const N=eco?12:22
       for(let j=0;j<N;j++){
          const a=j*2/N-1,b=(j+1)*2/N-1,x=a*w*.497,u=b*w*.497
          const y=h-.038-rise*a*a,v=h-.038-rise*b*b
          const A=[x,y,.146],B=[u,v,.146]
          g.face(A,B,[u,h+.103,.147],[x,h+.103,.147],cove,LINER)
          g.face(A,B,[u,v-.038,-.039],[x,y-.038,-.039],rail,IRON)
          R(...A,...B,.028,rail,IRON,5)
       }
       const width=min(w-1.032,2.264),x=id===3?-.773:id===11?.624:(w-width)*.237
       group(x,.361,.357,0,()=>{
          box(0,.004,.031,width,.672,.082,0x17242f,IRON,1,0,-.817)
          g.panel(id,0,.047,.071,width-.059,.611,0,-.817)
          for(let s of D)R(width*.432*s,-.19,-.213,width*.432*s,.071,.01,.026,chrome,IRON,5)
       })
       const count=ceil(w/1.043)
       for(let i=0;i<count;i++)box(w*((i+.5)/count-.5),-.316,.079,w/count-.046,.313,.026,0x111b21,RAIL)
       for(let j=0;j<ceil(w/2.389);j++){
          const a=w*(j/ceil(w/2.389)-.5),b=w*((j+1)/ceil(w/2.389)-.5)
          R(a,-.546,.382,a,.105,.382,.026,rail,IRON,6)
          R(a,.106,.382,b,.106,.382,.031,chrome,IRON,7)
       }
    }else{
       const X=id<22?0:.321*w
       box(X,.164,.286,1.63,.514,.101,rail,RAIL,1,0,-.551)
       g.panel(id,X,.197,.342,1.522,.459,0,-.551)
       R(X,-.629,.216,X,.127,.236,.091,rail,IRON,9)
    }
 })
}
function drum(g,eco){
 const {X:box,R,group,arc}=g
 for(let s of D){
   // Paired stone piers between the upper ecosystems support the
   // catenary while long pools of amber light fall on each spandrel.
   for(let j=-2;j<=2;j++){
     const x=(U-.156)*s,z=8.326*j
     box(x,H+3.056,z,.668,6.133,1.893,stone,ARCH)
     box(s*(U-.111),H+5.789,z,.806,1.361,2.912,stone,ARCH)
     box(s*(U-.103),H+6.167,z,.817,.685,5.702,stone,ARCH)
     box(s*(U-.496),H+3.523,z,.124,.343,1.367,grey,ARCH)
     if(abs(j)===2)box(x,H+3.043,z+Math.sign(j)*2.627,.669,6.081,3.441,stone,ARCH)
   }
   for(let j=0;j<4;j++){
     const z=(j-1.5)*8.326
     group(U*s,H,z,-s*half,()=>{
        arc(0,3.039,.062,3.27,3.041,.246,.304,stone,ARCH,eco?13:22)
        arc(0,3.039,.298,3.233,3.008,.091,.146,grey,PLASTER,eco?11:19)
        for(let t of D){
           box(t*3.362,1.512,.302,.299,3.088,.259,stone,ARCH)
           for(let i=0;i<13;i++){
              const u=i*half/13,v=(i+1)*half/13
              const x=t*3.292*cos(u),z=t*3.292*cos(v)
              g.face([x,3.04+3.051*sin(u),.132],[z,3.04+3.051*sin(v),.132],[z,6.149,.132],[x,6.149,.132],stone,ARCH)
           }
        }
        box(0,4.531,.061,4.779,1.721,.103,ink,IRON)
        for(let t of D)box(t*2.338,4.528,.136,.046,1.681,.081,rail,IRON)
     })
   }
   box(s*(U-.293),H+6.137,0,.581,.56,2*V,stone,PLASTER)
   box(s*(U-.486),H+5.969,0,.861,.128,2*V,grey,ARCH)
   for(let j=-32;j<=32;j++)box(s*(U-.613),H+5.817,.631*j,.049,.11,.334,rail,IRON)
   const x=s*(U-1.393)
   R(x,11.491,-V,x,11.491,V,.064,grey,IRON,6)
   for(let j=-12;j<=12;j++){
      const z=j*1.627
      R(x,11.491,z,x,11.199,z,.027,rail,IRON,5)
      R(x,11.266,z,x+.173*s,11.132,z,.122,ink,IRON,7)
      R(x+.176*s,11.128,z,x+.19*s,11.116,z,.097,0xffeab5,GLOW,7,3.126)
   }
   for(let u of D){
      box(u*8.883,H+4.874,V*s,8.928,3.018,.317,stone,ARCH)
      box(u*14.812,H+3.138,V*s,4.826,6.278,.394,stone,ARCH)
      box(u*4.102,H+3.062,V*s,1.046,6.128,.431,stone,ARCH)
   }
 }
 box(-9.011,H+2.032,-V,8.691,4.071,.251,tanStone,ARCH)
 box(0,H+6.13,-V,8.273,.638,.335,stone,ARCH)
 for(let s of D){
   for(let i=0;i<14;i++){
      const a=i*half/14,b=(i+1)*half/14,x=s*3.973*cos(a),u=s*3.973*cos(b)
      g.face([x,H+2.61+3.711*sin(a),-V+.109],[u,H+2.61+3.711*sin(b),-V+.109],[u,H+6.48,-V+.109],[x,H+6.48,-V+.109],stone,ARCH)
   }
 }
 g.arc(0,H+2.588,-V+.091,3.919,3.679,.276,.331,stone,ARCH,21)
 box(0,H+5.161,V,7.957,2.42,.453,stone,ARCH)
 for(let u of D)box(u*3.019,H+2.138,V,1.486,4.26,.399,stone,ARCH)
 box(0,H+3.716,V-.121,4.751,.945,.462,rail,PLASTER)
 g.panel(34,0,H+3.736,V-.357,4.32,.843,PI)
 for(let side of D){
    box(0,5.119,17.082*side,29.67,.469,.44,cove,IRON)
    box(W*side,5.178,0,.417,.382,E*2,cove,IRON)
 }
 for(let side of D){
    box(2.841*side,2.347,E,3.52,5.164,.298,cove,PLASTER)
    box(side*2.822,1.596,E-.199,1.991,3.33,.168,grey,IRON)
    box(side*1.773,1.252,E-.328,.271,2.503,.096,rail,RAIL)
 }
 box(0,2.37,E,2.749,5.079,.257,cove,LINER)
}
function fixtures(g,eco){
 for(let [u,z] of [[-10.831,3.295],[10.831,-7.516],[10.831,3.295]]){
   const {X:box}=g
   for(let s of D)box(u,.101,z+s*.873,.579,.076,.236,rail,RAIL)
 }
}

function envelope(g){
 const {X:box}=g
 for(let s of D){
    box(s*20.149,6.511,0,.194,16.752,47.361,navy,LINER)
    box(s*11.264,6.511,23.491,17.958,16.752,.162,navy,LINER)
 }
 box(0,6.538,-23.698,40.592,16.744,.219,navy,LINER)
 box(0,12.831,23.51,4.749,4.519,.149,navy,LINER)
 box(0,15.157,0,40.551,.192,47.726,cove,LINER)
}
const shared={CX,CZ,B,M,H,X,Z,U,V,W,E,WET,REEF,BEACH,BIODIVERSITY,MEMORIAL,LOBBY,WEST,SOUTH,
 ARCH,GRID,IRON,RAIL,BRASS,WOOD,TILE,DECK,CARPET,PLASTER,GLOW,GLASS,CANVAS,CASE,BRICK,LED,LINER,
 cove,teal,blue,ink,black,paper,milk,stone,tanStone,grey,rail,copper,gilt,oak,maple,chrome,navy,bark,
 labels,habitats,room,liftDoors,memorial,lobby,bio,region}
function build(k){
 const eco=!!k.eco,map=lettering(k)
 room(k,0,map).panel(33,relayX,8.55+2.998,62.248,2.198,.466)
 k.group(CX,B,CZ,0,()=>{
   const g=room(k,WET,map)
   k.phases(function oceanShell(){envelope(g);gallery(g)},function skylight(){ceiling(g)},
      function landingStair(){treads(g);stations(g);fixtures(g,eco)},
      ...Array.from({length:ceil(railings.length/6)},(_,i)=>function mezzanine(){
          for(let row of railings.slice(i*6,i*6+6))handrail(g,row)
      }),
      function galleryArches(){drum(g,eco)},
      ...Array.from({length:ceil(habitats.length/4)},(_,i)=>function dioramaOpenings(){
         for(let row of habitats.slice(i*4,i*4+4))aperture(g,row,eco)
      }),
      function whale(){window.AmnhWhale?.build(k,BEACH)},
      function animals(){window.AmnhReefs?.build(k,g,shared)}
   )
 })
 if(window.AmnhFirst)k.phases(function firstFloor(){window.AmnhFirst.build(k,map,shared)})
}
window.AmnhOcean={build,block,walk,owns,region,prepareView,title,lifts,routes,shared,flights,landings,railings}
})()
